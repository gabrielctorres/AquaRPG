// Confere os dados neutros de data/ contra o plano da Fase 1 e o inventário (docs/referencias/aqua-pdf.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { criarRegistro, slug } from "../scripts/ids.js";

const ler = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const pistoleiro = ler("data/classes/pistoleiro.json");
const arqueologo = ler("data/classes/arqueologo.json");
const cartografo = ler("data/classes/cartografo.json");
const flagelo = ler("data/dominios/flagelo.json");
const inovacao = ler("data/dominios/inovacao.json");
const { ancestralidades } = ler("data/ancestralidades.json");
const { comunidades } = ler("data/comunidades.json");
const inventario = fs.readFileSync(new URL("../docs/referencias/aqua-pdf.md", import.meta.url), "utf8");

// Toda entrada com "chave", em qualquer profundidade.
function entradas(obj, out = []) {
  if (Array.isArray(obj)) obj.forEach((o) => entradas(o, out));
  else if (obj && typeof obj === "object") {
    if (typeof obj.chave === "string") out.push(obj);
    Object.values(obj).forEach((v) => entradas(v, out));
  }
  return out;
}
const todas = [pistoleiro, arqueologo, cartografo, flagelo, inovacao, ancestralidades, comunidades].flatMap((d) => entradas(d));

const S = "[a-z0-9]+(?:-[a-z0-9]+)*";
const FORMATOS = [
  `classe:${S}`, `classe:${S}:esperanca`, `classe:${S}:recurso:${S}`, `classe:${S}:item:${S}`,
  `subclasse:${S}`, `subclasse:${S}:(?:fundacao|especializacao|maestria):${S}`,
  `carta:${S}:${S}`, `ancestralidade:${S}`, `ancestralidade:${S}:${S}`, `comunidade:${S}`, `comunidade:${S}:${S}`,
].map((f) => new RegExp(`^${f}(?::acao:${S}|:efeito:${S})?$`));

test("toda chave segue um formato do plano", () => {
  for (const { chave } of todas) assert.ok(FORMATOS.some((r) => r.test(chave)), `chave fora do formato: ${chave}`);
});

test("chaves únicas e sem colisão de stableId", () => {
  const chaves = todas.map((e) => e.chave);
  assert.equal(new Set(chaves).size, chaves.length, "chave repetida");
  const reg = criarRegistro();
  for (const c of chaves) reg.stableId(c);
});

test("a última parte da chave é o slug do nome", () => {
  for (const e of todas) {
    if (!e.nome || /:esperanca$/.test(e.chave)) continue;
    assert.equal(e.chave.split(":").at(-1), slug(e.nome), e.chave);
  }
});

test("cartas: mecanica = chave só nas de categoria C ou E", () => {
  for (const c of flagelo.cartas) {
    if (/[CE]/.test(c.categoria)) assert.equal(c.mecanica, c.chave, c.nome);
    else assert.equal(c.mecanica, undefined, c.nome);
  }
});

test("todo id de mecânica existe no inventário", () => {
  const ids = todas.filter((e) => !e.chave.startsWith("carta:")).map((e) => e.mecanica).filter(Boolean);
  ids.push(pistoleiro.itensDeClasse.mecanica, arqueologo.itensDeClasse.mecanica, cartografo.itensDeClasse.mecanica, ...comunidades.map((c) => c.adjetivosMecanica));
  for (const id of ids) assert.match(inventario, new RegExp(`^\\| ${id} \\|`, "m"), `mecânica ${id} não está no inventário`);
});

test("Pistoleiro: números e decisões 0.4", () => {
  assert.equal(pistoleiro.evasao, 13);
  assert.equal(pistoleiro.pontosDeVida, 4);
  assert.deepEqual(pistoleiro.dominios.map((d) => d.dominio), ["bone", "flagelo"]);
  assert.deepEqual(pistoleiro.esperanca.custo, { esperanca: 3 }, "Q34");
  const carga = pistoleiro.recursos.find((r) => r.mecanica === "PI4");
  assert.equal(carga.fichas.quantidade, 3);
  assert.deepEqual([...carga.fichas.recargas].sort(), ["longRest", "session", "shortRest"], "Q10: as duas recargas valem");
  assert.deepEqual(carga.opcoes.map((o) => o.nome), ["Alto Calibre", "Cano Longo", "Força Concussiva"]);
  assert.deepEqual(pistoleiro.subclasses.map((s) => s.nome), ["Duelista", "Atirador de Elite"]);
  for (const s of pistoleiro.subclasses) {
    for (const nivel of ["fundacao", "especializacao", "maestria"]) assert.ok(s[nivel].length >= 1, `${s.nome} sem ${nivel}`);
  }
  assert.equal(pistoleiro.perguntasDeOrigem.perguntas.length, 3);
  assert.equal(pistoleiro.vinculos.perguntas.length, 3);
});

test("Mira Paciente mantém Esperança = Medo − 1 (Q15)", () => {
  const mira = pistoleiro.subclasses[1].fundacao[0];
  assert.match(mira.texto, /exatamente um valor a menos que o dado de Medo/);
});

test("Flagelo: 21 cartas, níveis 1–10, todas Talento, custo de troca 0–3", () => {
  assert.equal(flagelo.cartas.length, 21);
  for (const c of flagelo.cartas) {
    assert.ok(c.nivel >= 1 && c.nivel <= 10, c.nome);
    assert.equal(c.tipo, "ability", c.nome);
    assert.ok(c.custoTroca >= 0 && c.custoTroca <= 3, c.nome);
    assert.ok(c.texto.length > 40, `${c.nome} sem texto`);
    assert.doesNotMatch(c.texto, /­|\s{2}|- -/, `${c.nome}: resto de quebra do PDF`);
  }
  const porNivel = flagelo.cartas.reduce((m, c) => ((m[c.nivel] = (m[c.nivel] ?? 0) + 1), m), {});
  assert.deepEqual(porNivel, { 1: 3, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2 });
});

test("Impacto Destruidor usa o Limiar Maior (decisão 0.4) e guarda o texto do PDF", () => {
  const c = flagelo.cartas.find((x) => x.nome === "Impacto Destruidor");
  assert.match(c.texto, /Limiar Maior/);
  assert.doesNotMatch(c.texto, /Limiar Grave/);
  assert.match(c.textoPdf, /Limiar Grave/);
});

test("ancestralidades: Mer, Nous, Brinquedos, Rati, Trog com 2 habilidades e descrição", () => {
  assert.deepEqual(ancestralidades.map((a) => a.nome), ["Mer", "Nous", "Brinquedos", "Rati", "Trog"]);
  for (const a of ancestralidades) {
    assert.equal(a.habilidades.length, 2, a.nome);
    assert.ok(a.descricao.length >= 1, a.nome);
  }
});

test("comunidades: Além do Véu e Cria de Piratas com 6 adjetivos e 1 habilidade", () => {
  assert.deepEqual(comunidades.map((c) => c.nome), ["Além do Véu", "Cria de Piratas"]);
  for (const c of comunidades) {
    assert.equal(c.adjetivos.length, 6, c.nome);
    assert.ok(c.habilidade.texto.length > 40, c.nome);
  }
  assert.deepEqual(comunidades[0].habilidade.custo, { esperanca: 2 });
});

test("nenhum texto tem resto de quebra de linha do PDF", () => {
  const textos = JSON.stringify([pistoleiro, arqueologo, cartografo, inovacao, ancestralidades, comunidades]);
  assert.doesNotMatch(textos, /­/);
  assert.doesNotMatch(textos, /[a-zà-ú]- [a-zà-ú]/, "hífen de quebra sobrando");
});

test("Arqueólogo: números, domínios Códice + Sabedoria (Q3) e decisões 0.4", () => {
  assert.equal(arqueologo.evasao, 10);
  assert.equal(arqueologo.pontosDeVida, 6);
  assert.deepEqual(arqueologo.dominios.map((x) => x.dominio), ["codex", "sage"]);
  assert.deepEqual(arqueologo.esperanca.custo, { esperanca: 3 });
  assert.deepEqual(arqueologo.subclasses.map((s) => s.nome), ["Caçador de Relíquias", "Escriba Silvestre"]);
  const [cacador, escriba] = arqueologo.subclasses;
  assert.equal(cacador.conjuracao.atributo, "finesse", "0.4: Caçador conjura com Acuidade");
  assert.equal(cacador.conjuracao.atributoPdf, "instinct");
  assert.equal(escriba.conjuracao.atributo, "knowledge");
  const busca = cacador.maestria.find((h) => h.nome === "Busca Afortunada");
  assert.equal(busca.ganhoEsperanca, 2);
  assert.match(busca.texto, /ganhe 2 Esperanças/);
  assert.match(busca.textoPdf, /ganhe 1 Esperança/);
  const superiores = escriba.maestria.find((h) => h.nome === "Runas Superiores");
  assert.match(superiores.texto, /\(Proficiência\)d8/, "0.4: Estrela soma (Proficiência)d8");
  assert.match(superiores.textoPdf, /adicionar 1d8/);
  const inscricao = escriba.fundacao[0];
  assert.match(inscricao.texto, /Agilidade, Acuidade ou Força/, "Q6: Astúcia = Acuidade");
  assert.match(inscricao.textoPdf, /Astúcia/);
  assert.equal(arqueologo.perguntasDeOrigem.perguntas.length, 3);
  assert.equal(arqueologo.vinculos.perguntas.length, 3);
});

test("Arqueólogo: limite de runas 1, 2 (Escrita Viva), 3 (Runas Superiores); Lua e Estrela só nas Superiores", () => {
  const escriba = arqueologo.subclasses[1];
  const [inscricao] = escriba.fundacao;
  const escrita = escriba.especializacao.find((h) => h.nome === "Escrita Viva");
  const superiores = escriba.maestria.find((h) => h.nome === "Runas Superiores");
  assert.deepEqual([inscricao.limiteDeRunas, escrita.limiteDeRunas, superiores.limiteDeRunas], [1, 2, 3]);
  assert.deepEqual(inscricao.runas.map((r) => r.slug), ["fera", "elemental", "natureza", "celestial"]);
  assert.deepEqual(superiores.runas.map((r) => r.slug), ["lua", "estrela"]);
});
