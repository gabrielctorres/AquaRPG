// Instala o módulo no Foundry local copiando SÓ os arquivos da release (nunca os PDFs: o Foundry
// serve tudo de Data/ para quem está conectado). Feche o mundo antes (os packs LevelDB ficam travados).
// Uso:
//   npm run instalar        projeto -> Data/modules/aqua-rpg
//   npm run puxar-packs     Data/modules/aqua-rpg/packs -> projeto (depois de rodar buildPacks no Foundry)
// Pasta Data: variável FOUNDRY_DATA, ou %LOCALAPPDATA%/FoundryVTT/Data.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT, presentes, proibidos } from "./lib/release.mjs";

const data = process.env.FOUNDRY_DATA ?? join(process.env.LOCALAPPDATA ?? "", "FoundryVTT", "Data");
const destino = join(data, "modules", "aqua-rpg");
const temArquivos = dir => existsSync(dir) && readdirSync(dir, { recursive: true }).some(f => !String(f).endsWith(".gitkeep"));

try {
  if (!existsSync(join(data, "modules"))) throw new Error(`Pasta de módulos do Foundry não encontrada: ${join(data, "modules")}. Defina FOUNDRY_DATA.`);

  if (process.argv.includes("--puxar-packs")) {
    const origem = join(destino, "packs");
    if (!temArquivos(origem)) throw new Error(`Nada em ${origem}. Rode buildPacks() no Foundry antes.`);
    rmSync(join(ROOT, "packs"), { recursive: true, force: true });
    cpSync(origem, join(ROOT, "packs"), { recursive: true, filter: src => !/[\\/]LOCK$/.test(src) });
    console.log(`Packs copiados de ${origem} para o projeto.`);
    process.exit(0);
  }

  const ruins = proibidos();
  if (ruins.length) throw new Error(`Arquivos proibidos em pasta da release: ${ruins.join(", ")}`);
  // Não apaga packs gerados no Foundry se o projeto ainda não os tem (rode puxar-packs antes).
  const manterPacks = !temArquivos(join(ROOT, "packs")) && temArquivos(join(destino, "packs"));
  mkdirSync(destino, { recursive: true });
  for (const item of presentes()) {
    if (item === "packs" && manterPacks) continue;
    rmSync(join(destino, item), { recursive: true, force: true });
    cpSync(join(ROOT, item), join(destino, item), { recursive: true });
  }
  console.log(`Instalado em ${destino}${manterPacks ? " (packs do Foundry mantidos; rode npm run puxar-packs)" : ""}.`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
