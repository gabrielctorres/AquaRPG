// Lista única do que entra no zip da release e na instalação local (tools/versao.mjs, tools/instalar.mjs).
// Nunca a raiz inteira: os PDFs e .fonte/ ficam fora (regra 3).
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const RELEASE = ["module.json", "scripts", "lang", "data", "packs", "assets", "styles", "templates", "CHANGELOG.md", "README.md"];

export const presentes = () => RELEASE.filter(p => existsSync(join(ROOT, p)));

export function arquivos(dir = ROOT, base = "") {
  const out = [];
  for (const nome of base ? readdirSync(dir) : presentes()) {
    const full = join(dir, nome);
    const rel = base ? `${base}/${nome}` : nome;
    if (statSync(full).isDirectory()) out.push(...arquivos(full, rel));
    else out.push(rel);
  }
  return out;
}

// Barra a release se algum PDF ou fonte escapou para uma pasta do zip.
export function proibidos() {
  return arquivos().filter(f => /\.pdf$/i.test(f) || f.split("/").includes(".fonte"));
}

export const versao = () => JSON.parse(readFileSync(join(ROOT, "module.json"), "utf8")).version;

// Roda um comando e para tudo se falhar.
export function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { cwd: ROOT, stdio: opts.capture ? "pipe" : "inherit", encoding: "utf8", shell: false });
  if (r.status !== 0) {
    if (opts.capture) process.stderr.write(r.stderr ?? "");
    throw new Error(`Falhou: ${cmd} ${args.join(" ")}`);
  }
  return r.stdout ?? "";
}

export function verificar() {
  run(process.execPath, ["tools/check.mjs"]);
  run(process.execPath, ["--test"]);
}
