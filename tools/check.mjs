// npm run check: sintaxe dos scripts, JSON válido, chaves de lang usadas existem,
// caminhos citados existem e nenhum PDF em pasta que vai para o zip.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MODULE_ID = "aqua-rpg";
const PASTAS_DO_ZIP = ["scripts", "lang", "data", "packs", "assets", "styles", "templates"];
const IGNORAR = new Set(["node_modules", ".fonte", ".git", ".maestri"]);

const erros = [];
const avisos = [];
const rel = (f) => path.relative(RAIZ, f).replace(/\\/g, "/");

function listar(dir, filtro = () => true) {
  const abs = path.join(RAIZ, dir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
    if (IGNORAR.has(e.name)) continue;
    const f = path.join(abs, e.name);
    if (e.isDirectory()) out.push(...listar(rel(f), filtro));
    else if (filtro(f)) out.push(f);
  }
  return out;
}

// 1. Sintaxe dos scripts.
const scripts = ["scripts", "tools", "tests"].flatMap((d) => listar(d, (f) => /\.(m?js)$/.test(f)));
for (const f of scripts) {
  const r = spawnSync(process.execPath, ["--check", f], { encoding: "utf8" });
  if (r.status !== 0) erros.push(`sintaxe: ${rel(f)}\n${r.stderr.trim()}`);
}

// 2. JSON válido.
const jsons = [path.join(RAIZ, "module.json"), path.join(RAIZ, "package.json"),
  ...["lang", "data", "styles", "templates"].flatMap((d) => listar(d, (f) => f.endsWith(".json")))];
const lidos = new Map();
for (const f of jsons) {
  try {
    lidos.set(f, JSON.parse(fs.readFileSync(f, "utf8")));
  } catch (e) {
    erros.push(`JSON inválido: ${rel(f)}: ${e.message}`);
  }
}
const manifesto = lidos.get(path.join(RAIZ, "module.json"));

// 3. Chaves AQUA.* usadas em scripts/templates existem em lang/pt-BR.json.
function achatar(obj, prefixo = "", out = new Set()) {
  for (const [k, v] of Object.entries(obj ?? {})) {
    const chave = prefixo ? `${prefixo}.${k}` : k;
    if (v && typeof v === "object") achatar(v, chave, out);
    else out.add(chave);
  }
  return out;
}
const lang = lidos.get(path.join(RAIZ, "lang/pt-BR.json"));
if (!lang) erros.push("lang/pt-BR.json ausente ou inválido");
const chavesLang = achatar(lang);
const fontesTexto = [...listar("scripts", (f) => /\.(m?js)$/.test(f)), ...listar("templates", (f) => /\.(hbs|html)$/.test(f))];
const chavesUsadas = new Set();
for (const f of fontesTexto) {
  const txt = fs.readFileSync(f, "utf8");
  for (const m of txt.matchAll(/\bAQUA\.[A-Za-z0-9_.]*[A-Za-z0-9_]/g)) {
    chavesUsadas.add(m[0]);
    if (!chavesLang.has(m[0])) erros.push(`chave de lang inexistente: ${m[0]} (em ${rel(f)})`);
  }
}
// Chave sem uso é texto morto que ninguém revisa.
for (const k of chavesLang) if (!chavesUsadas.has(k)) erros.push(`chave de lang sem uso em scripts/templates: ${k}`);

// 4. Caminhos do module.json e caminhos modules/aqua-rpg/... citados em código e dados.
function exigir(caminho, origem) {
  if (!fs.existsSync(path.join(RAIZ, caminho))) erros.push(`caminho inexistente: ${caminho} (em ${origem})`);
}
if (manifesto) {
  if (manifesto.id !== MODULE_ID) erros.push(`module.json: id deve ser ${MODULE_ID}`);
  for (const campo of ["esmodules", "scripts", "styles"]) for (const p of manifesto[campo] ?? []) exigir(p, `module.json ${campo}`);
  for (const l of manifesto.languages ?? []) exigir(l.path, "module.json languages");
  for (const p of manifesto.packs ?? []) {
    // packs/ é gerado no Foundry pelo buildPacks: ausência é aviso, não erro.
    if (!fs.existsSync(path.join(RAIZ, p.path))) avisos.push(`pack ainda não gerado: ${p.path}`);
  }
  const nomesPacks = new Set((manifesto.packs ?? []).map((p) => p.name));
  const nasPastas = (pastas) => (pastas ?? []).flatMap((p) => [...(p.packs ?? []), ...nasPastas(p.folders)]);
  for (const n of nasPastas(manifesto.packFolders)) if (!nomesPacks.has(n)) erros.push(`packFolders cita pack inexistente: ${n}`);
}
const citam = ["scripts", "data", "lang", "templates", "styles"].flatMap((d) => listar(d, (f) => /\.(m?js|json|hbs|html|css)$/.test(f)));
for (const f of citam) {
  const txt = fs.readFileSync(f, "utf8");
  for (const m of txt.matchAll(/modules\/aqua-rpg\/([^"'`)\s]+)/g)) exigir(m[1], rel(f));
}

// 4b. Ícones do core do Foundry (icons/...) citados em código e dados existem na instalação local.
// Pasta public do Foundry: variável FOUNDRY_APP_PUBLIC, ou a instalação padrão no Windows. Sem ela, só aviso.
const publicFoundry = process.env.FOUNDRY_APP_PUBLIC ??
  path.join(process.env.LOCALAPPDATA ?? "", "Programs", "Foundry Virtual Tabletop", "resources", "app", "public");
const iconesCitados = new Map();
for (const f of citam) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/["'`](icons\/[^"'`\s]+)["'`]/g)) iconesCitados.set(m[1], rel(f));
}
if (!fs.existsSync(path.join(publicFoundry, "icons"))) {
  avisos.push(`pasta de ícones do Foundry não encontrada (${publicFoundry}); ${iconesCitados.size} ícone(s) icons/... não conferido(s). Defina FOUNDRY_APP_PUBLIC.`);
} else {
  for (const [icone, origem] of iconesCitados) {
    if (!fs.existsSync(path.join(publicFoundry, icone))) erros.push(`ícone do Foundry inexistente: ${icone} (em ${origem})`);
  }
}

// 5. Nenhum PDF no que vai para o zip.
if (fs.existsSync(path.join(RAIZ, "module.json")) && /\.pdf\b/i.test(fs.readFileSync(path.join(RAIZ, "module.json"), "utf8"))) {
  erros.push("module.json cita um .pdf");
}
for (const d of PASTAS_DO_ZIP) for (const f of listar(d, (f) => /\.pdf$/i.test(f))) erros.push(`PDF em pasta do zip: ${rel(f)}`);

// 6. Nomes de arquivo só em ASCII no que vai para o zip: o tar.exe do Windows grava acentos fora de UTF-8 e o nome
// chega corrompido no servidor.
for (const d of PASTAS_DO_ZIP) {
  for (const f of listar(d)) if (/[^\x20-\x7e]/.test(rel(f))) erros.push(`nome de arquivo fora de ASCII em pasta do zip: ${rel(f)}`);
}

for (const a of avisos) console.warn(`aviso: ${a}`);
if (erros.length) {
  for (const e of erros) console.error(`ERRO: ${e}`);
  console.error(`\ncheck: ${erros.length} erro(s)`);
  process.exit(1);
}
console.log(`check: ok (${scripts.length} scripts, ${jsons.length} JSON, ${fontesTexto.length} arquivos com texto de interface, ${avisos.length} aviso(s))`);
