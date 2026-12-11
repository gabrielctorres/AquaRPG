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
// O servidor do Foundry redireciona "/" para /join ou /game quando há um mundo aberto, e para /setup sem mundo.
// Porta: FOUNDRY_PORT ou 30000. Servidor desligado = nenhum mundo aberto.
async function mundoEmExecucao() {
  try {
    const r = await fetch(`http://localhost:${process.env.FOUNDRY_PORT ?? 30000}/`, { redirect: "manual", signal: AbortSignal.timeout(2000) });
    return /\/(join|game)$/.test(r.headers.get("location") ?? "");
  } catch { return false; }
}
const temArquivos = dir => existsSync(dir) && readdirSync(dir, { recursive: true }).some(f => !String(f).endsWith(".gitkeep"));

try {
  if (!existsSync(join(data, "modules"))) throw new Error(`Pasta de módulos do Foundry não encontrada: ${join(data, "modules")}. Defina FOUNDRY_DATA.`);

  if (process.argv.includes("--puxar-packs")) {
    if (await mundoEmExecucao()) throw new Error("Há um mundo aberto no Foundry; feche-o antes de puxar os packs.");
    const origem = join(destino, "packs");
    if (!temArquivos(origem)) throw new Error(`Nada em ${origem}. Rode buildPacks() no Foundry antes.`);
    rmSync(join(ROOT, "packs"), { recursive: true, force: true });
    cpSync(origem, join(ROOT, "packs"), { recursive: true, filter: src => !/[\\/]LOCK$/.test(src) });
    console.log(`Packs copiados de ${origem} para o projeto.`);
    process.exit(0);
  }

  const ruins = proibidos();
  if (ruins.length) throw new Error(`Arquivos proibidos em pasta da release: ${ruins.join(", ")}`);
  // Com um mundo aberto, os packs LevelDB instalados estão em uso: não sobrescreve (o resto é copiado).
  const mundoAberto = await mundoEmExecucao();
  // Não apaga packs gerados no Foundry se o projeto ainda não os tem (rode puxar-packs antes).
  const manterPacks = mundoAberto || (!temArquivos(join(ROOT, "packs")) && temArquivos(join(destino, "packs")));
  mkdirSync(destino, { recursive: true });
  for (const item of presentes()) {
    if (item === "packs" && manterPacks) continue;
    rmSync(join(destino, item), { recursive: true, force: true });
    cpSync(join(ROOT, item), join(destino, item), { recursive: true });
  }
  const nota = mundoAberto ? " (mundo aberto: packs não copiados; feche o mundo e rode de novo)" : manterPacks ? " (packs do Foundry mantidos; rode npm run puxar-packs)" : "";
  console.log(`Instalado em ${destino}${nota}.`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
