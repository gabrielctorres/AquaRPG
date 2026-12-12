// Arqueólogo na 0.3.0: Artigos de Pesquisa (AQ4), runas do Escriba Silvestre (ES2, ES4, ES6, ES7), formas da seção 11.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import {
  ACAO_REINSCREVER,
  ACOES_DE_RUNA,
  CHAVES,
  CHAVE_EFEITO_ELEMENTAL,
  CHAVE_EFEITO_ESTRELA,
  CHAVE_EFEITO_FERA,
  RUNAS,
  alternarRuna,
  dadosEfeitoElemental,
  dadosEfeitoEstrela,
  ehDescanso,
  escreverTema,
  limiteDeRunas,
  numeroDeArtigos,
  reinscricaoAoLigar,
  runaDaAcao,
  runaSemFadiga,
  runasDisponiveis,
  runasValidas,
  semFadiga,
  vantagemDaFera,
} from "../scripts/arqueologo.js";
import { dadosEfeitoDeDano, destinoDoBonus, ehAtaque } from "../scripts/bonus-de-ataque.js";

const ler = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const arqueologo = ler("data/classes/arqueologo.json");
const foundry = ler("data/foundry.json");

const BASE = [CHAVES.inscricao];
const ESCRITA = [CHAVES.inscricao, CHAVES.escritaViva];
const SUPERIORES = [CHAVES.inscricao, CHAVES.escritaViva, CHAVES.runasSuperiores];

test("as chaves usadas pela automação existem nos dados do Arqueólogo e em data/foundry.json", () => {
  const texto = JSON.stringify(arqueologo);
  for (const chave of Object.values(CHAVES)) assert.ok(texto.includes(`"chave":"${chave}"`), chave);
  // Ações de runa e Reinscrever: <chave do item>:acao:<slug> com o slug declarado na automação.
  for (const chave of [...Object.keys(ACOES_DE_RUNA), ACAO_REINSCREVER]) {
    const [item, slug] = chave.split(":acao:");
    assert.ok(foundry.automacao[item]?.acoes?.some((a) => a.slug === slug), chave);
  }
  const [item, slug] = CHAVE_EFEITO_FERA.split(":efeito:");
  assert.ok(foundry.automacao[item].efeitos.some((e) => e.slug === slug), CHAVE_EFEITO_FERA);
});

test("runas do script = runas dos dados, na ordem do livro", () => {
  const escriba = arqueologo.subclasses.find((s) => s.chave === "subclasse:escriba-silvestre");
  const dosDados = [...escriba.fundacao[0].runas, ...escriba.maestria.find((h) => h.chave === CHAVES.runasSuperiores).runas];
  assert.deepEqual(Object.keys(RUNAS), dosDados.map((r) => r.slug));
});

test("Artigos de Pesquisa: um por patamar, de 1 a 4", () => {
  assert.deepEqual([1, 2, 3, 4].map(numeroDeArtigos), [1, 2, 3, 4]);
  assert.equal(numeroDeArtigos(0), 1);
  assert.equal(numeroDeArtigos(undefined), 1);
  assert.equal(numeroDeArtigos(7), 4);
});

test("Artigos de Pesquisa: escrever artigo novo é livre; trocar um tema escrito vale 1×/sessão", () => {
  let r = escreverTema({}, 0, "  Arquitetura Anã ", 1);
  assert.equal(r.troca, false);
  assert.deepEqual(r.artigos, { temas: ["Arquitetura Anã", "", "", ""], trocaUsadaNaSessao: false });
  // Novo patamar: o segundo artigo também é livre, mesmo depois de usar a troca.
  r = escreverTema({ temas: ["Elementais"], trocaUsadaNaSessao: true }, 1, "Civilizações Perdidas", 2);
  assert.equal(r.troca, false);
  assert.deepEqual(r.artigos.temas.slice(0, 2), ["Elementais", "Civilizações Perdidas"]);
  assert.equal(r.artigos.trocaUsadaNaSessao, true);
  // Troca: a primeira passa e marca; a segunda na mesma sessão é recusada.
  r = escreverTema({ temas: ["Elementais", "Ruínas"] }, 0, "Mortos-vivos Antigos", 2);
  assert.equal(r.troca, true);
  assert.equal(r.artigos.trocaUsadaNaSessao, true);
  assert.deepEqual(escreverTema(r.artigos, 1, "Outro", 2), { erro: "AQUA.Artigos.TrocaUsada" });
  // Gravar o mesmo tema não gasta a troca.
  assert.deepEqual(escreverTema({ temas: ["Elementais"] }, 0, "Elementais", 1).troca, false);
});

test("Artigos de Pesquisa: tema vazio e artigo de patamar ainda não alcançado são recusados", () => {
  assert.deepEqual(escreverTema({}, 0, "   ", 1), { erro: "AQUA.Artigos.Vazio" });
  assert.deepEqual(escreverTema({}, 1, "Elementais", 1), { erro: "AQUA.Artigos.Indice" });
  assert.deepEqual(escreverTema({}, -1, "Elementais", 4), { erro: "AQUA.Artigos.Indice" });
});

test("runas: limite 1; 2 com Escrita Viva; 3 com Runas Superiores; sem Inscrição Rúnica, nenhuma", () => {
  assert.equal(limiteDeRunas([]), 0);
  assert.equal(limiteDeRunas([CHAVES.escritaViva]), 0);
  assert.equal(limiteDeRunas(BASE), 1);
  assert.equal(limiteDeRunas(ESCRITA), 2);
  assert.equal(limiteDeRunas(SUPERIORES), 3);
  assert.equal(limiteDeRunas([CHAVES.inscricao, CHAVES.runasSuperiores]), 3);
});

test("runas: Lua e Estrela só com Runas Superiores", () => {
  assert.deepEqual(runasDisponiveis(BASE), ["fera", "elemental", "natureza", "celestial"]);
  assert.deepEqual(runasDisponiveis(ESCRITA), ["fera", "elemental", "natureza", "celestial"]);
  assert.deepEqual(runasDisponiveis(SUPERIORES), ["fera", "elemental", "natureza", "celestial", "lua", "estrela"]);
  assert.deepEqual(alternarRuna([], "lua", ESCRITA), { erro: "AQUA.Runas.Indisponivel" });
  assert.deepEqual(alternarRuna([], "estrela", SUPERIORES), { runas: ["estrela"] });
});

test("runas: liga até o limite, runas diferentes, desliga ao clicar de novo", () => {
  assert.deepEqual(alternarRuna([], "fera", BASE), { runas: ["fera"] });
  assert.deepEqual(alternarRuna(["fera"], "elemental", BASE), { erro: "AQUA.Runas.Limite" });
  assert.deepEqual(alternarRuna(["fera"], "fera", BASE), { runas: [] });
  assert.deepEqual(alternarRuna(["fera"], "elemental", ESCRITA), { runas: ["fera", "elemental"] });
  assert.deepEqual(alternarRuna(["fera", "elemental"], "natureza", ESCRITA), { erro: "AQUA.Runas.Limite" });
  assert.deepEqual(alternarRuna(["fera", "elemental"], "natureza", SUPERIORES), { runas: ["fera", "elemental", "natureza"] });
});

test("runas válidas: sem repetição, só as conhecidas e dentro do limite (o que sobrou de antes não conta)", () => {
  assert.deepEqual(runasValidas(["fera", "fera", "lua", "elemental"], BASE), ["fera"]);
  assert.deepEqual(runasValidas(["lua", "estrela", "fera", "natureza"], SUPERIORES), ["lua", "estrela", "fera"]);
  assert.deepEqual(runasValidas(["fera"], []), []);
  assert.deepEqual(runasValidas(undefined, BASE), []);
});

test("ação de runa achada pelo _id estável; outras ações não são de runa", () => {
  for (const [chave, runa] of Object.entries(ACOES_DE_RUNA)) assert.equal(runaDaAcao(idDaChave(chave), idDaChave), runa, chave);
  assert.equal(runaDaAcao(idDaChave(ACAO_REINSCREVER), idDaChave), null);
  assert.equal(runaDaAcao(undefined, idDaChave), null);
  assert.deepEqual(new Set(Object.values(ACOES_DE_RUNA)), new Set(["elemental", "natureza", "celestial", "estrela"]), "Fera e Lua sem ação");
});

test("Fera: um passo de Vantagem em Agilidade, Acuidade (Q6) e Força; os outros atributos não mudam", () => {
  for (const t of ["agility", "finesse", "strength"]) {
    assert.equal(vantagemDaFera(0, t), 1, t);
    assert.equal(vantagemDaFera(-1, t), 0, `${t}: Desvantagem + Vantagem = normal`);
    assert.equal(vantagemDaFera(1, t), 1, `${t}: não passa de Vantagem`);
  }
  for (const t of ["instinct", "presence", "knowledge", undefined]) assert.equal(vantagemDaFera(0, t), 0, String(t));
  assert.equal(vantagemDaFera(undefined, "agility"), 1);
});

test("Reinscrição: desliga só o custo de PF desta vez (checkbox enabled do diálogo, 11.5)", () => {
  const custos = [{ key: "stress", value: 1, enabled: true }, { key: "hope", value: 1, enabled: true }];
  assert.equal(semFadiga(custos), true);
  assert.deepEqual(custos.map((c) => c.enabled), [false, true]);
  assert.equal(semFadiga(custos), false, "já desligado");
  assert.equal(semFadiga(undefined), false);
});

test("Elemental: +1d8 no dano de ataques com arma ou de magia (molde Red Ooze Oil), _id estável; espera o próximo acerto", () => {
  const e = dadosEfeitoElemental("Runa Elemental", "icons/x.webp", idDaChave);
  assert.equal(e._id, idDaChave(CHAVE_EFEITO_ELEMENTAL));
  assert.equal(e.flags["aqua-rpg"].chave, CHAVE_EFEITO_ELEMENTAL);
  assert.equal(e.transfer, false);
  assert.deepEqual(e.system.changes, [{ key: "system.bonuses.damage.dice", type: "add", value: "1d8", priority: null, phase: "initial" }]);
  assert.deepEqual(e.system.conditionals, [{ type: "actionType", actionTypes: ["attack", "spellcast"] }], "ataque de magia usa roll.type spellcast; sem filtro de tipo de dano");
  const elemental = (o) => destinoDoBonus({ ...o, mantemSeErrar: true });
  assert.equal(elemental({ ehAtaque: true, sucesso: false, ataqueFeito: false }), null, "errou: continua armado");
  assert.equal(elemental({ ehAtaque: true, sucesso: true, ataqueFeito: false }), "aguardarDano");
  assert.equal(elemental({ ehAtaque: true, sucesso: false, ataqueFeito: true }), "apagar", "o acerto anterior ficou sem dano");
  assert.equal(elemental({ ehAtaque: false, sucesso: true, ataqueFeito: false }), null);
});

test("Estrela: +(Proficiência)d8 gravado ao armar, só em teste de Conjuração (molde Arcana-Touched)", () => {
  const e = dadosEfeitoEstrela("Runa Estrela", "icons/x.webp", 3, idDaChave);
  assert.equal(e._id, idDaChave(CHAVE_EFEITO_ESTRELA));
  assert.deepEqual(e.system.changes, [{ key: "system.bonuses.roll.dice", type: "add", value: "3d8", priority: null, phase: "initial" }]);
  assert.deepEqual(e.system.conditionals, [{ type: "actionType", actionTypes: ["spellcast"], traits: [] }]);
  assert.equal(e.flags["aqua-rpg"].dados, 3);
  assert.equal(dadosEfeitoEstrela("x", "y", undefined, idDaChave).system.changes[0].value, "1d8", "Proficiência ausente vale 1");
});

test("ataque para o bônus: rolagem attack sempre; Conjuração só de ação de ataque e só com comMagia (Elemental)", () => {
  assert.equal(ehAtaque({ tipoRolagem: "attack", tipoAcao: "attack" }), true);
  assert.equal(ehAtaque({ tipoRolagem: "spellcast", tipoAcao: "attack" }), false, "Valsa: só ataque com arma");
  assert.equal(ehAtaque({ tipoRolagem: "spellcast", tipoAcao: "attack", comMagia: true }), true, "Elemental: ataque de magia");
  assert.equal(ehAtaque({ tipoRolagem: "spellcast", tipoAcao: "effect", comMagia: true }), false, "Conjuração sem ataque não consome");
  assert.equal(ehAtaque({ tipoRolagem: "trait", tipoAcao: undefined, comMagia: true }), false);
  const valsa = dadosEfeitoDeDano({ chave: "x", nome: "x", img: "x", dados: "2d8" }, idDaChave);
  assert.deepEqual(valsa.system.conditionals, [{ type: "actionType", actionTypes: ["attack"] }], "padrão continua só attack");
});

test("Reinscrição: só a runa ligada depois da ação fica sem PF; sem troca, cobra normalmente", () => {
  assert.equal(reinscricaoAoLigar(null, "fera"), null, "sem usar a ação, ligar runa não muda nada");
  assert.deepEqual(reinscricaoAoLigar({ runa: null }, "natureza"), { runa: "natureza" });
  assert.deepEqual(reinscricaoAoLigar({ runa: "natureza" }, "celestial"), { runa: "natureza" }, "só a primeira troca conta");
  assert.equal(runaSemFadiga(null, "natureza"), false);
  assert.equal(runaSemFadiga({ runa: null }, "natureza"), false, "ação usada mas nenhuma runa trocada");
  assert.equal(runaSemFadiga({ runa: "natureza" }, "natureza"), true);
  assert.equal(runaSemFadiga({ runa: "natureza" }, "elemental"), false, "outra runa cobra");
});

test("descanso: a mensagem do sistema (curto ou longo) é reconhecida pelo movePath", () => {
  assert.equal(ehDescanso({ actor: "Actor.x", moves: [{ movePath: "shortRest.moves.prepare" }] }), true);
  assert.equal(ehDescanso({ actor: "Actor.x", moves: [{ movePath: "longRest.moves.tendToWounds" }] }), true);
  assert.equal(ehDescanso({ actor: "Actor.x", moves: [] }), false);
  assert.equal(ehDescanso({ moves: [{ movePath: "shortRest.moves.prepare" }] }), false, "sem ator");
  assert.equal(ehDescanso(undefined), false);
});
