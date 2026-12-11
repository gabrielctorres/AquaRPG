// Fecha uma versão: confere, exige entrada no CHANGELOG, gera o zip só com os arquivos da release,
// cria a tag vX.Y.Z e uma release no GitHub com module.zip e module.json.
// Uso: npm run versao            (--sem-release para só gerar o zip e a tag local)
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { ROOT, presentes, proibidos, run, verificar, versao } from "./lib/release.mjs";

const semRelease = process.argv.includes("--sem-release");
const v = versao();
const tag = `v${v}`;

try {
  // Aceita "## 0.1.0" e "## [0.1.0] - data"; recusa a seção ainda marcada "em andamento".
  const secao = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8").split("\n").find(l => new RegExp(`^## \\[?${v.replaceAll(".", "\\.")}\\]?(\\s|$)`).test(l));
  if (!secao) throw new Error(`CHANGELOG.md sem a seção da versão ${v}.`);
  if (/em andamento/i.test(secao)) throw new Error(`CHANGELOG.md: a seção ${v} ainda está "em andamento"; ponha a data.`);
  // O zip leva os compêndios gerados (rode buildPacks no Foundry e npm run puxar-packs).
  const semPacks = JSON.parse(readFileSync(join(ROOT, "module.json"), "utf8")).packs
    .filter(p => !existsSync(join(ROOT, p.path)) || !readdirSync(join(ROOT, p.path)).length).map(p => p.path);
  if (semPacks.length) throw new Error(`Packs não gerados: ${semPacks.join(", ")}. Rode buildPacks() no Foundry e npm run puxar-packs.`);
  const ruins = proibidos();
  if (ruins.length) throw new Error(`Arquivos proibidos em pasta da release: ${ruins.join(", ")}`);
  if (run("git", ["status", "--porcelain"], { capture: true }).trim()) throw new Error("Há mudanças não commitadas. Rode npm run tarefa antes.");
  if (run("git", ["tag", "--list", tag], { capture: true }).trim()) throw new Error(`A tag ${tag} já existe. Suba a versão no module.json.`);
  verificar();

  const dist = join(ROOT, "dist");
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  const zip = join(dist, "module.zip");
  // tar do Windows (bsdtar) gera zip com -a; o tar do Git Bash (GNU) não.
  const tar = process.platform === "win32" ? "C:\\Windows\\System32\\tar.exe" : "bsdtar";
  run(tar, ["-a", "-c", "-f", zip, ...presentes()]);

  run("git", ["tag", "-a", tag, "-m", `Aqua RPG ${v}`]);
  if (!semRelease) {
    run("git", ["push", "origin", tag]);
    run("gh", ["release", "create", tag, zip, join(ROOT, "module.json"), "--title", `Aqua RPG ${v}`, "--notes", `Veja CHANGELOG.md, seção ${v}.`]);
  }
  console.log(`Versão ${v} pronta: ${zip}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
