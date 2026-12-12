// Cartógrafo (0.4.0): dados da classe, decisões 0.4, forma das ações (sistema-formatos.md 13.1, 13.2) e as partes puras
// de scripts/cartografo.js (Mapas Arcanos, portadores, dado do Redesenho).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import { ARQUIVOS_DE_DADOS, PACKS, construirPacotes, uuidNoPack } from "../scripts/content.js";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";
import {
  ACAO_CRIAR_ZONAS,
  CHAVES,
  CHAVE_SENTINELA_MAPAS,
  criarMapas,
  FORMULA_MAPAS,
  FORMULA_ZONAS,
  FORMULA_ZONAS_MAIOR,
  adicionarPortador,
  ehCriarZonas,
  formulaDoRedesenho,
  mapasValidos,
  novosMapas,
  removerPortador,
} from "../scripts/cartografo.js";

const ler = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const dados = Object.fromEntries(Object.entries(ARQUIVOS_DE_DADOS).map(([k, f]) => [k, ler(f)]));
const { cartografo } = dados;
const { pacotes } = construirPacotes(dados);
const itens = Object.values(pacotes).flatMap((p) => p.itens);
const porChave = (chave) => itens.find((i) => i.flags?.["aqua-rpg"]?.chave === chave);
const porUuid = new Map(Object.entries(pacotes).flatMap(([pack, p]) => p.itens.map((i) => [uuidNoPack(pack, i._id), i])));
const FONTE = new URL("../.fonte/aqua-cols.txt", import.meta.url);

// ---------- Dados ----------

test("Cartógrafo: Valor + Inovação, Evasão 9, PV 6, Esperança de 3, Mapas Arcanos e 2 itens de classe", () => {
  assert.equal(cartografo.evasao, 9);
  assert.equal(cartografo.pontosDeVida, 6);
  const classe = porChave("classe:cartografo");
  assert.equal(classe.system.evasion, 9);
  assert.equal(classe.system.hitPoints, 6);
  assert.deepEqual(classe.system.domains, ["valor", "aqua-inovacao"]);
  assert.deepEqual(classe.system.features.map((f) => [f.type, porUuid.get(f.item).name]), [["hope", "Deslocamento Coordenado"], ["class", "Mapas Arcanos"]]);
  assert.deepEqual(classe.system.inventory.choiceB.map((u) => porUuid.get(u).name), [
    "Estojo reforçado com cartas encantadas, diagramas mutáveis e ferramentas espaciais",
    "Bússolas magitécnicas, giz, marcadores e instrumentos de medição",
  ]);
  assert.equal(classe.flags["aqua-rpg"].sugestaoDoModulo, true);
  assert.equal(classe.system.characterGuide.suggestedTraits.instinct, 2, "molde: conjuração Instinto");
  assert.match(classe.system.description, /Escolha como suas cartas alteram o campo de batalha\./);
  assert.equal(classe.system.backgroundQuestions.length, 3);
  assert.equal(classe.system.connections.length, 3);
  const [acao] = Object.values(porChave("classe:cartografo:esperanca").system.actions);
  assert.deepEqual(acao.cost.map((c) => [c.key, c.value]), [["hope", 3]]);
  assert.equal(porChave(CHAVES.mapas).flags["aqua-rpg"].mecanica, "CA3");
});

test("0.4 Cartógrafo: as duas subclasses conjuram com Instinto; o PDF imprime Acuidade e Conhecimento", () => {
  const [corredor, construtor] = cartografo.subclasses;
  assert.deepEqual([corredor.conjuracao.atributo, corredor.conjuracao.atributoPdf], ["instinct", "finesse"]);
  assert.deepEqual([construtor.conjuracao.atributo, construtor.conjuracao.atributoPdf], ["instinct", "knowledge"]);
  for (const s of cartografo.subclasses) assert.equal(porChave(s.chave).system.spellcastingTrait, "instinct", s.nome);
});

test("Rastro de Tinta: Reação (13) do alvo e status Marcado por Tinta até o fim da cena (R1, molde Night Terror)", () => {
  const item = porChave("subclasse:corredor-de-linhas-ley:especializacao:rastro-de-tinta");
  const [acao] = Object.values(item.system.actions);
  assert.equal(acao.type, "attack");
  assert.equal(acao.roll.type, null, "quem rola é o alvo");
  assert.deepEqual(acao.save, { trait: null, difficulty: 13, damageMod: "none" });
  assert.deepEqual(acao.damage, { main: null, resources: {} });
  assert.deepEqual(acao.target, { type: "any", amount: 1 });
  const [efeito] = item.effects;
  assert.deepEqual(acao.effects, [{ _id: efeito._id, onSave: false }]);
  assert.deepEqual(efeito.statuses, ["aqua-marcado-por-tinta"]);
  assert.equal(efeito.system.duration.type, "scene");
  assert.equal(efeito.transfer, false);
  assert.match(item.system.description, /HUD/, "ressalva do HUD no texto");
  const status = ler("data/condicoes.json").condicoes.map((c) => `aqua-${c.slug}`);
  assert.ok(status.includes("aqua-marcado-por-tinta"), "status registrado pela 0.2.0");
});

test("Cascata de Tinta: a mesma ação para vários alvos", () => {
  const rastro = porChave("subclasse:corredor-de-linhas-ley:especializacao:rastro-de-tinta");
  const cascata = porChave("subclasse:corredor-de-linhas-ley:maestria:cascata-de-tinta");
  const [a] = Object.values(cascata.system.actions);
  const [b] = Object.values(rastro.system.actions);
  assert.deepEqual(a.target, { type: "any", amount: null });
  assert.deepEqual(a.save, b.save);
  assert.deepEqual(cascata.effects[0].statuses, rastro.effects[0].statuses);
  assert.equal(cascata.effects[0].system.duration.type, "scene");
});

test("Redesenho Topográfico: ação sem custo que o módulo acha pelo _id; texto e fórmula do livro", () => {
  const item = porChave(CHAVES.redesenho);
  const [acao] = Object.values(item.system.actions);
  assert.equal(acao._id, idDaChave(ACAO_CRIAR_ZONAS));
  assert.equal(acao.type, "effect");
  assert.deepEqual(acao.cost, []);
  const redesenho = cartografo.subclasses[1].fundacao[1];
  assert.deepEqual([redesenho.zonas.formula, redesenho.zonas.formulaMaior], [FORMULA_ZONAS, FORMULA_ZONAS_MAIOR]);
  assert.equal(cartografo.recursos[0].mapas.formula, FORMULA_MAPAS);
  assert.match(cartografo.subclasses[1].maestria[1].texto, /cria 1d12 zonas em vez de 1d6/);
});

test("Salvaguarda Ley e as habilidades de teleporte ficam no texto com mecanica", () => {
  for (const chave of [
    "subclasse:corredor-de-linhas-ley:maestria:salvaguarda-ley",
    "subclasse:corredor-de-linhas-ley:fundacao:vetor-de-emboscada",
    "subclasse:construtor-de-mundos:maestria:redesenho-zonal",
  ]) {
    const item = porChave(chave);
    assert.deepEqual(item.system.actions, {}, chave);
    assert.ok(item.flags["aqua-rpg"].mecanica, chave);
  }
});

test("texto da classe copiado do livro (.fonte/aqua-cols.txt, quando existe)", { skip: !fs.existsSync(FONTE) && "sem .fonte/" }, () => {
  const livro = fs.readFileSync(FONTE, "utf8").replace(/­\s*/g, "").replace(/\s+/g, " ");
  const textos = [
    cartografo.descricao,
    cartografo.esperanca.texto.replace("Gaste 3 Esperanças", "Deslocamento Coordenado: Gaste 3 Esperanças"),
    ...cartografo.recursos.flatMap((r) => r.texto.split("\n")),
    ...cartografo.subclasses.flatMap((s) => [s.descricao, ...["fundacao", "especializacao", "maestria"].flatMap((n) => s[n].map((h) => `${h.nome}. ${h.texto}`))]),
    ...cartografo.perguntasDeOrigem.perguntas,
    ...cartografo.vinculos.perguntas,
  ];
  for (const t of textos) assert.ok(livro.includes(t), t.slice(0, 60));
});

// ---------- Partes puras ----------

test("dado do Redesenho: d6; d12 com Redesenho Maior (achado pela chave)", () => {
  assert.equal(formulaDoRedesenho([]), "1d6 + @cast");
  assert.equal(formulaDoRedesenho([CHAVES.redesenho]), "1d6 + @cast");
  assert.equal(formulaDoRedesenho([CHAVES.redesenho, CHAVES.redesenhoMaior]), "1d12 + @cast");
  assert.equal(formulaDoRedesenho([null, "Redesenho Maior"]), "1d6 + @cast", "pela chave, nunca pelo nome");
  assert.equal(ehCriarZonas(idDaChave(ACAO_CRIAR_ZONAS), idDaChave), true);
  assert.equal(ehCriarZonas(idDaChave("subclasse:construtor-de-mundos:fundacao:redesenho-topografico"), idDaChave), false);
  assert.equal(ehCriarZonas(undefined, idDaChave), false);
});

test("mapas novos: total rolado (nunca negativo) e nenhum portador; criar de novo apaga os anteriores", () => {
  assert.deepEqual(novosMapas(4), { total: 4, portadores: [] });
  assert.deepEqual(novosMapas(-1), { total: 0, portadores: [] }, "1d4 + Conjuração negativa");
  assert.deepEqual(novosMapas("x"), { total: 0, portadores: [] });
  let mapas = novosMapas(2);
  mapas = adicionarPortador(mapas, "a").mapas;
  assert.deepEqual(novosMapas(3), { total: 3, portadores: [] }, "portadores antigos não passam para os mapas novos");
  assert.deepEqual(mapas.portadores, ["a"]);
});

test("portadores: um mapa por ator, até o total; tirar libera o mapa", () => {
  let mapas = novosMapas(2);
  assert.equal(adicionarPortador(novosMapas(0), "a").erro, "AQUA.Mapas.SemMapas");
  assert.equal(adicionarPortador(mapas, "").erro, "AQUA.Mapas.SemAtor");
  mapas = adicionarPortador(mapas, "a").mapas;
  assert.equal(adicionarPortador(mapas, "a").erro, "AQUA.Mapas.JaPortador");
  mapas = adicionarPortador(mapas, "b").mapas;
  assert.deepEqual(mapas, { total: 2, portadores: ["a", "b"] });
  assert.equal(adicionarPortador(mapas, "c").erro, "AQUA.Mapas.Limite");
  mapas = removerPortador(mapas, "a");
  assert.deepEqual(mapas, { total: 2, portadores: ["b"] });
  assert.deepEqual(adicionarPortador(mapas, "c").mapas.portadores, ["b", "c"]);
});

test("flag de mapas inválida ou antiga é lida com segurança", () => {
  assert.deepEqual(mapasValidos(undefined), { total: 0, portadores: [] });
  assert.deepEqual(mapasValidos({ total: 2.7, portadores: ["a", "a", null, "b", "c"] }), { total: 2, portadores: ["a", "b"] });
  assert.deepEqual(removerPortador(null, "a"), { total: 0, portadores: [] });
});

// ---------- Criar mapas (Foundry falso) ----------

// Ator com Mapas Arcanos: efeitos em Map, escrita assíncrona (como no servidor) e registro do que foi feito.
function atorComMapas({ falharRolagem = false } = {}) {
  const efeitos = new Map();
  const flags = {};
  const log = { rolagens: 0, mensagens: 0, setFlag: 0 };
  const espera = () => new Promise((r) => setTimeout(r, 5));
  const ator = {
    id: "cart1",
    uuid: "Actor.cart1",
    items: [{ flags: { "aqua-rpg": { chave: CHAVES.mapas } } }],
    effects: {
      get: (id) => efeitos.get(id),
      some: (fn) => [...efeitos.values()].some(fn),
    },
    getRollData: () => ({ cast: 2 }),
    getFlag: (m, k) => flags[k],
    async setFlag(m, k, v) {
      await espera();
      log.setFlag++;
      flags[k] = v;
    },
    async createEmbeddedDocuments(_tipo, docs) {
      await espera();
      for (const d of docs) efeitos.set(d._id, { ...d, getFlag: (m, k) => d.flags?.[m]?.[k] });
    },
    async deleteEmbeddedDocuments(_tipo, ids) {
      await espera();
      ids.forEach((id) => efeitos.delete(id));
    },
  };
  globalThis.Roll = class {
    constructor(formula) {
      this.formula = formula;
    }
    async evaluate() {
      await espera();
      if (falharRolagem) throw new Error("rolagem falhou");
      log.rolagens++;
      this.total = 3;
      return this;
    }
    async toMessage() {
      log.mensagens++;
    }
  };
  globalThis.ChatMessage = { getSpeaker: () => ({}) };
  return { ator, efeitos, flags, log };
}

test("Criar mapas: dois cliques rápidos rolam e gravam uma vez só; a sentinela trava antes da rolagem", async () => {
  const stub = instalarFoundryStub();
  try {
    const { ator, efeitos, flags, log } = atorComMapas();
    const [a, b] = await Promise.all([criarMapas(ator), criarMapas(ator)]);
    assert.deepEqual([a, b], [true, false]);
    assert.deepEqual([log.rolagens, log.mensagens, log.setFlag], [1, 1, 1]);
    assert.deepEqual(flags.mapas, { total: 3, portadores: [] });
    assert.ok(efeitos.has(idDaChave(CHAVE_SENTINELA_MAPAS)), "sentinela longRest no ator");
    assert.deepEqual(stub.notificacoes, [["warn", "AQUA.Mapas.JaCriados"]]);
    // Depois de terminar, a sentinela continua travando (até o descanso longo).
    assert.equal(await criarMapas(ator), false);
    assert.equal(log.rolagens, 1);
  } finally {
    stub.remover();
    delete globalThis.Roll;
    delete globalThis.ChatMessage;
  }
});

test("Criar mapas: se a rolagem falhar, a sentinela sai e o botão volta a valer", async () => {
  const stub = instalarFoundryStub();
  const erroOriginal = console.error;
  console.error = () => {};
  try {
    const { ator, efeitos, flags } = atorComMapas({ falharRolagem: true });
    assert.equal(await criarMapas(ator), false);
    assert.equal(efeitos.size, 0, "sentinela apagada");
    assert.equal(flags.mapas, undefined, "mapas antigos intactos");
    const segunda = atorComMapas();
    assert.equal(await criarMapas(segunda.ator), true, "a trava em memória foi liberada");
  } finally {
    console.error = erroOriginal;
    stub.remover();
    delete globalThis.Roll;
    delete globalThis.ChatMessage;
  }
});
