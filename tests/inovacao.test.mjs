// Domínio Inovação (0.4.0): dados contra o inventário (docs/referencias/aqua-pdf.md) e o livro, e a forma das cartas
// automatizadas (sistema-formatos.md 13.3, 13.4, 13.6).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import { ARQUIVOS_DE_DADOS, PACKS, construirPacotes } from "../scripts/content.js";

const ler = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const dados = Object.fromEntries(Object.entries(ARQUIVOS_DE_DADOS).map(([k, f]) => [k, ler(f)]));
const { inovacao } = dados;
const { pacotes } = construirPacotes(dados);
const cartas = pacotes[PACKS.dominios].itens.filter((c) => c.flags["aqua-rpg"].chave.startsWith("carta:inovacao:"));
const carta = (nome) => cartas.find((c) => c.name === nome);
const acoes = (nome) => Object.values(carta(nome).system.actions);
const custos = (a) => a.cost.map((c) => [c.key, c.value]);
const FONTE = new URL("../.fonte/aqua-cols.txt", import.meta.url);

// Tabela "Domínio Inovação" do inventário: | Carta | Nív. | Tipo | Subtipo | Troca | Cat. | Risco | Obs. |
function tabelaDoInventario() {
  const md = fs.readFileSync(new URL("../docs/referencias/aqua-pdf.md", import.meta.url), "utf8");
  const secao = md.slice(md.indexOf("### Domínio Inovação"), md.indexOf("### Configuração (A)"));
  return secao
    .split("\n")
    .filter((l) => /^\| [A-ZÀ-Ú]/.test(l) && !l.startsWith("| Carta"))
    .map((l) => l.split("|").slice(1, -1).map((c) => c.trim()))
    .map(([nome, nivel, tipo, subtipo, troca, cat]) => ({ nome, nivel: Number(nivel), tipo, subtipo, troca: Number(troca), cat }));
}

test("Inovação: 21 cartas, 3 no nível 1 e 2 nos outros, chaves no formato e mecanica só em C/E", () => {
  assert.equal(inovacao.cartas.length, 21);
  const porNivel = inovacao.cartas.reduce((m, c) => ((m[c.nivel] = (m[c.nivel] ?? 0) + 1), m), {});
  assert.deepEqual(porNivel, { 1: 3, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2 });
  for (const c of inovacao.cartas) {
    assert.match(c.chave, /^carta:inovacao:[a-z0-9-]+$/);
    assert.equal(c.tipo, { Talento: "ability", Feitiço: "spell" }[c.tipoPdf], c.nome);
    if (/[CE]/.test(c.categoria)) assert.equal(c.mecanica, c.chave, c.nome);
    else assert.equal(c.mecanica, undefined, c.nome);
    assert.doesNotMatch(c.texto, /­|\s{2}|[a-zà-ú]- [a-zà-ú]/, `${c.nome}: resto de quebra do PDF`);
  }
});

test("Inovação: nível, tipo, subtipo, custo de troca e categoria iguais ao inventário", () => {
  const inventario = tabelaDoInventario();
  assert.equal(inventario.length, 21);
  assert.deepEqual(inovacao.cartas.map((c) => c.nome), inventario.map((l) => l.nome), "mesma ordem do livro");
  for (const l of inventario) {
    const c = inovacao.cartas.find((x) => x.nome === l.nome);
    assert.equal(c.nivel, l.nivel, l.nome);
    assert.equal(c.tipoPdf, l.tipo, l.nome);
    assert.equal(c.custoTroca, l.troca, l.nome);
    assert.equal(c.categoria, l.cat, l.nome);
    assert.equal(c.subtipo ?? "—", { Engenhoca: "engenhoca", Manuscrito: "manuscrito", "—": "—" }[l.subtipo], l.nome);
  }
  assert.equal(inovacao.cartas.find((c) => c.nome === "Recordação Cerebral").custoTroca, 3, "Recordação Cerebral custa 3 (o PDF)");
});

test("subtipo (CF2) só em flag, com a nota da regra geral no texto; o tipo continua Talento/Feitiço", () => {
  const comSubtipo = cartas.filter((c) => c.flags["aqua-rpg"].subtipo);
  assert.deepEqual(comSubtipo.filter((c) => c.flags["aqua-rpg"].subtipo === "engenhoca").map((c) => c.name),
    ["Conjunto Modular de Ferramentas", "Vestimenta Adaptativa", "Emissor Reativo", "Singularidade Magitecnológica"]);
  assert.equal(comSubtipo.filter((c) => c.flags["aqua-rpg"].subtipo === "manuscrito").length, 7);
  for (const c of cartas) {
    assert.ok(["ability", "spell"].includes(c.system.type), c.name);
    const subtipo = c.flags["aqua-rpg"].subtipo;
    if (subtipo) assert.ok(c.system.description.includes(`<p><em>${inovacao.notasSubtipo[subtipo]}</em></p>`), c.name);
    else assert.doesNotMatch(c.system.description, /Nota do módulo: (Engenhoca|Manuscrito)\./, c.name);
  }
});

test("cartas usam o ícone do domínio e só têm ação onde há parte B (mesmo nível do Flagelo)", () => {
  for (const c of cartas) {
    assert.equal(c.img, "modules/aqua-rpg/assets/dominios/invencaoicon.png");
    assert.equal(c.system.domain, "aqua-inovacao");
    const cat = inovacao.cartas.find((x) => x.chave === c.flags["aqua-rpg"].chave).categoria;
    if (!/B/.test(cat)) assert.deepEqual(c.system.actions, {}, `${c.name} (${cat}) fica no texto`);
  }
});

test("Aprimoramento Magitecnológico: uma ação e um efeito por atributo e duração (R3)", () => {
  const a = acoes("Aprimoramento Magitecnológico");
  assert.equal(a.length, 6);
  const efeitos = new Map(carta("Aprimoramento Magitecnológico").effects.map((e) => [e._id, e]));
  const vistos = [];
  for (const acao of a) {
    assert.equal(acao.effects.length, 1, "um atributo por ação");
    const e = efeitos.get(acao.effects[0]._id);
    const [mudanca] = e.system.changes;
    assert.equal(mudanca.type, "add");
    assert.equal(mudanca.value, 2);
    const pf = acao.cost[0].value;
    assert.deepEqual(custos(acao), [["stress", pf]]);
    assert.equal(e.system.duration.type, pf === 1 ? "temporary" : "scene", acao.name);
    assert.equal(acao.range, "close");
    vistos.push(`${mudanca.key}:${pf}`);
  }
  assert.deepEqual(vistos.sort(), ["agility", "finesse", "knowledge"].flatMap((t) => [1, 2].map((n) => `system.traits.${t}.value:${n}`)).sort());
});

test("Toque da Inovação: domainTouched 4, recupera PF = Proficiência 1× por descanso longo (Q14)", () => {
  const toque = carta("Toque da Inovação");
  assert.equal(toque.system.domainTouched, 4);
  const [recuperar, atenuar] = acoes("Toque da Inovação");
  assert.equal(recuperar.type, "healing");
  assert.equal(recuperar.damage.resources.stress.value.custom.formula, "@prof");
  assert.deepEqual([recuperar.uses.max, recuperar.uses.recovery], ["1", "longRest"]);
  assert.deepEqual(custos(atenuar), [["hope", 1]]);
  assert.match(toque.system.description, /descanso longo \(decisão Q14\)/);
});

test("Conjunto Modular: cargas = Conjuração, recuperadas no descanso; cada módulo gasta 1 carga e o próprio custo", () => {
  const c = carta("Conjunto Modular de Ferramentas");
  assert.deepEqual([c.system.resource.max, c.system.resource.recovery], ["@cast", "shortRest"]);
  assert.deepEqual(acoes("Conjunto Modular de Ferramentas").map(custos), [
    [["resource", 1], ["stress", 1]],
    [["resource", 1], ["stress", 1]],
    [["resource", 1], ["hope", 1]],
  ]);
  const escudo = c.effects.find((e) => e._id === idDaChave("carta:inovacao:conjunto-modular-de-ferramentas:efeito:escudo"));
  assert.equal(escudo.system.duration.type, "act", "até a próxima vez em foco");
  assert.deepEqual(escudo.system.changes.map((m) => [m.key, m.value]), [["system.evasion", 2]]);
});

test("Vestimenta Adaptativa: reação com Conjuração, −1d10 por damageReduction (Rune Ward) e Camuflado do módulo", () => {
  const [teste, reduzir, camuflar] = acoes("Vestimenta Adaptativa");
  assert.deepEqual([teste.type, teste.actionType, teste.roll.type, teste.roll.trait, teste.roll.difficulty], ["attack", "reaction", "reaction", "spellcast", null]);
  const efeitos = new Map(carta("Vestimenta Adaptativa").effects.map((e) => [e._id, e]));
  const reducao = efeitos.get(reduzir.effects[0]._id);
  assert.deepEqual(reducao.system.changes, [
    { type: "damageReduction", phase: "initial", priority: 0, value: { label: "Vestimenta Adaptativa", value: "1d10", costs: [] } },
  ]);
  assert.deepEqual(efeitos.get(camuflar.effects[0]._id).statuses, ["aqua-camuflado"]);
});

test("Emissor Reativo: três reações; resistência física e mágica; reflexo 1d10 fixo", () => {
  const [adaptativo, luminoso, espelhado] = acoes("Emissor Reativo");
  for (const a of [adaptativo, luminoso, espelhado]) assert.equal(a.actionType, "reaction");
  const [res] = carta("Emissor Reativo").effects;
  assert.deepEqual(res.system.changes.map((m) => [m.key, m.type, m.value]), [
    ["system.resistance.magical.resistance", "override", 1],
    ["system.resistance.physical.resistance", "override", 1],
  ]);
  assert.deepEqual(adaptativo.effects, [{ _id: res._id, onSave: false }]);
  assert.deepEqual(luminoso.effects, []);
  const v = espelhado.damage.main.value;
  assert.deepEqual([v.multiplier, v.flatMultiplier, v.dice], ["flat", 1, "d10"]);
});

test("Poder Arcano: 3 Esperanças, Reação de Agilidade (13) do alvo, 3d10 mágico direto; esquemas de 2 PF", () => {
  const [exigir, ...esquemas] = acoes("Poder Arcano");
  assert.deepEqual(custos(exigir), [["hope", 3]]);
  assert.deepEqual(exigir.save, { trait: "agility", difficulty: 13, damageMod: "none" });
  assert.equal(exigir.roll.type, null, "quem rola é o alvo");
  const m = exigir.damage.main;
  assert.deepEqual([m.value.multiplier, m.value.flatMultiplier, m.value.dice, m.type, m.direct], ["flat", 3, "d10", ["magical"], true]);
  assert.deepEqual(esquemas.map((a) => a.name), ["Esquema: Divisão Vetorial", "Esquema: Contenção", "Esquema: Sobrecarga"]);
  for (const a of esquemas) assert.deepEqual(custos(a), [["stress", 2]]);
});

test("Malha Cognitiva: PF escalável 1× por cena; Posicionamento Calculado 1× por cena e de novo por 2 PF", () => {
  const [marcar, esquema] = acoes("Malha Cognitiva");
  assert.deepEqual(marcar.cost.map((c) => [c.key, c.value, c.scalable, c.step]), [["stress", 1, true, 1]]);
  assert.deepEqual([marcar.uses.max, marcar.uses.recovery], ["1", "scene"]);
  assert.deepEqual(custos(esquema), [["hope", 2]]);
  const [mover, deNovo] = acoes("Posicionamento Calculado");
  assert.deepEqual([mover.uses.max, mover.uses.recovery], ["1", "scene"]);
  assert.deepEqual(custos(deNovo), [["stress", 2]]);
  const [escondido] = carta("Posicionamento Calculado").effects;
  assert.deepEqual(escondido.statuses, ["hidden"]);
});

test("testes de Conjuração com Dificuldade do livro: Varredura (13) e Singularidade (18)", () => {
  assert.deepEqual([acoes("Varredura de Análise de Campo")[0].roll.type, acoes("Varredura de Análise de Campo")[0].roll.difficulty], ["spellcast", 13]);
  assert.deepEqual(custos(acoes("Varredura de Análise de Campo")[1]), [["hope", 1]]);
  assert.deepEqual([acoes("Singularidade Magitecnológica")[0].roll.type, acoes("Singularidade Magitecnológica")[0].roll.difficulty], ["spellcast", 18]);
});

test("texto das cartas copiado do livro (.fonte/aqua-cols.txt, quando existe)", { skip: !fs.existsSync(FONTE) && "sem .fonte/" }, () => {
  const livro = fs.readFileSync(FONTE, "utf8").replace(/­\s*/g, "").replace(/\s+/g, " ");
  for (const c of inovacao.cartas) {
    for (const linha of c.texto.split("\n")) assert.ok(livro.includes(linha.trim()), `${c.nome}: ${linha}`);
  }
  for (const p of inovacao.descricao) assert.ok(livro.includes(p), p.slice(0, 40));
});
