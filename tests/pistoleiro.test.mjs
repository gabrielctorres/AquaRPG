// Pistoleiro na 0.2.0: Mira Paciente (Q15), Brio e Glória, Valsa de Balas, recargas da Carga Personalizada.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import {
  CAMINHO_DESCANSO,
  CHAVES,
  CHAVE_EFEITO_VALSA,
  ID_DESCANSO,
  acrescentarDescanso,
  dadosEfeitoValsa,
  destinoDaValsa,
  esperancaUmAbaixoDoMedo,
  levouAZeroPV,
  moveDescanso,
  pediuRecarga,
  pvMarcados,
  registrarDescanso,
  tornarCritico,
} from "../scripts/pistoleiro.js";
import { registrarSettings } from "../scripts/settings.js";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";

const pistoleiro = JSON.parse(fs.readFileSync(new URL("../data/classes/pistoleiro.json", import.meta.url), "utf8"));

test("as chaves usadas pela automação existem nos dados do Pistoleiro", () => {
  const texto = JSON.stringify(pistoleiro);
  for (const chave of Object.values(CHAVES)) assert.ok(texto.includes(`"chave":"${chave}"`), chave);
});

test("Mira Paciente: crítico só quando Esperança = Medo − 1 (Q15: o original diz one value lower)", () => {
  assert.equal(esperancaUmAbaixoDoMedo(5, 6), true);
  assert.equal(esperancaUmAbaixoDoMedo(1, 2), true);
  assert.equal(esperancaUmAbaixoDoMedo(6, 5), false, "Medo − 1 não é Esperança + 1 (Magnum Opus é o contrário)");
  assert.equal(esperancaUmAbaixoDoMedo(4, 4), false, "dados iguais já são crítico pelo sistema");
  assert.equal(esperancaUmAbaixoDoMedo(3, 6), false);
  assert.equal(esperancaUmAbaixoDoMedo(undefined, 2), false);
});

test("tornarCritico liga o crítico garantido e refaz acerto e sucesso como o D20Roll.buildEvaluate", () => {
  const comAlvos = { evaluated: { guaranteedCritical: undefined }, roll: { type: "attack", success: false }, targets: [{ hit: false }, { hit: false }] };
  tornarCritico(comAlvos);
  assert.equal(comAlvos.evaluated.guaranteedCritical, true, "rolagem: isCritical lê guaranteedCritical");
  assert.equal(comAlvos.guaranteedCritical, true, "config: vai salva na rolagem da mensagem");
  assert.deepEqual(comAlvos.targets.map((t) => t.hit), [true, true]);
  assert.equal(comAlvos.roll.success, true);
  assert.equal(comAlvos.successConsumed, true);

  const semAlvo = { evaluated: {}, roll: { type: "attack", difficulty: 15, success: false } };
  tornarCritico(semAlvo);
  assert.equal(semAlvo.roll.success, true);

  const semNada = { evaluated: {}, roll: { type: "attack" } };
  tornarCritico(semNada);
  assert.equal(semNada.roll.success, undefined, "sem alvo nem dificuldade o sistema também não define sucesso");
});

test("Brio e Glória: só conta quando o dano leva o adversário de PV restante a 0 PV", () => {
  assert.equal(levouAZeroPV(4, 2, 6), true);
  assert.equal(levouAZeroPV(4, 3, 6), true, "dano além do máximo também conta");
  assert.equal(levouAZeroPV(3, 2, 6), false);
  assert.equal(levouAZeroPV(6, 1, 6), false, "já estava a 0 PV");
  assert.equal(levouAZeroPV(0, 0, 0), false, "sem PV");
  assert.equal(pvMarcados([{ key: "hitPoints", value: 2 }, { key: "armor", value: -1 }, { key: "stress", value: 1 }]), 2);
  assert.equal(pvMarcados(undefined), 0);
});

test("Valsa de Balas: +2d8 físico em ataques, no molde do Grindletooth Venom, com _id estável", () => {
  const e = dadosEfeitoValsa("Valsa de Balas", "icons/x.webp", idDaChave);
  assert.equal(e._id, idDaChave(CHAVE_EFEITO_VALSA));
  assert.equal(e.flags["aqua-rpg"].chave, CHAVE_EFEITO_VALSA);
  assert.equal(e.type, "base");
  assert.equal(e.disabled, false);
  assert.deepEqual(e.system.changes, [{ key: "system.bonuses.damage.dice", type: "add", value: "2d8", priority: null, phase: "initial" }]);
  assert.deepEqual(e.system.conditionals, [
    { type: "damageType", damageType: "physical" },
    { type: "actionType", actionTypes: ["attack"] },
  ]);
});

test("Valsa de Balas: o próximo ataque consome o bônus, acerte ou erre; o dano de um acerto ainda leva o +2d8", () => {
  assert.equal(destinoDaValsa({ ehAtaque: false, sucesso: true, ataqueFeito: false }), null, "teste que não é ataque não consome");
  assert.equal(destinoDaValsa({ ehAtaque: true, sucesso: false, ataqueFeito: false }), "apagar", "errou: consumido já");
  assert.equal(destinoDaValsa({ ehAtaque: true, sucesso: true, ataqueFeito: false }), "aguardarDano", "acertou: fica para o dano");
  assert.equal(destinoDaValsa({ ehAtaque: true, sucesso: undefined, ataqueFeito: false }), "aguardarDano", "sem alvo nem dificuldade");
  assert.equal(destinoDaValsa({ ehAtaque: true, sucesso: true, ataqueFeito: true }), "apagar", "ataque seguinte sem o dano do anterior");
  assert.equal(destinoDaValsa({ ehAtaque: false, sucesso: false, ataqueFeito: true }), null);
});

test("ação de descanso: entra no Homebrew sem apagar as ações do mestre e sem sobrescrever a própria", () => {
  const homebrew = { domains: { x: {} }, restMoves: { shortRest: { nrChoices: 2, moves: { prepare: { name: "Prepare" }, doMestre: { name: "Do mestre" } } } } };
  const move = moveDescanso({ nome: "Recarregar", descricao: "<p>x</p>", img: "icons/y.webp" });
  assert.equal(acrescentarDescanso(homebrew, move), true);
  assert.deepEqual(Object.keys(homebrew.restMoves.shortRest.moves), ["prepare", "doMestre", ID_DESCANSO]);
  assert.equal(homebrew.restMoves.shortRest.nrChoices, 2);
  assert.ok(homebrew.domains.x);
  assert.deepEqual(move.actions, {});
  assert.deepEqual(move.effects, []);
  assert.match(move.icon, /^fa-/);

  homebrew.restMoves.shortRest.moves[ID_DESCANSO].name = "Editado pelo mestre";
  assert.equal(acrescentarDescanso(homebrew, move), false);
  assert.equal(homebrew.restMoves.shortRest.moves[ID_DESCANSO].name, "Editado pelo mestre");
});

test("a mensagem de descanso que pediu a ação do módulo é reconhecida pelo movePath", () => {
  assert.equal(CAMINHO_DESCANSO, `shortRest.moves.${ID_DESCANSO}`);
  assert.equal(pediuRecarga({ moves: [{ movePath: "shortRest.moves.prepare" }, { movePath: CAMINHO_DESCANSO }] }), true);
  assert.equal(pediuRecarga({ moves: [{ movePath: "shortRest.moves.prepare" }] }), false);
  assert.equal(pediuRecarga({}), false);
  assert.equal(pediuRecarga(undefined), false);
});

test("registrarDescanso (mestre): grava uma vez, mantém o Homebrew do mestre e não volta se o mestre apagar", async () => {
  const homebrew = { domains: { arcana: { id: "arcana" } }, restMoves: { shortRest: { nrChoices: 2, moves: { doMestre: { name: "Do mestre" } } } } };
  const stub = instalarFoundryStub({ homebrew });
  try {
    registrarSettings();
    assert.equal(await registrarDescanso("icons/z.webp"), true);
    let hb = stub.settings.get("daggerheart.Homebrew");
    assert.deepEqual(Object.keys(hb.restMoves.shortRest.moves).sort(), [ID_DESCANSO, "doMestre"].sort());
    assert.ok(hb.domains.arcana);
    assert.equal(stub.settings.get("aqua-rpg.descansoRegistrado"), true);

    // O mestre apaga a ação: o módulo não põe de volta.
    delete hb.restMoves.shortRest.moves[ID_DESCANSO];
    stub.settings.set("daggerheart.Homebrew", hb);
    stub.eventos.length = 0;
    assert.equal(await registrarDescanso("icons/z.webp"), false);
    assert.deepEqual(stub.eventos, []);
    hb = stub.settings.get("daggerheart.Homebrew");
    assert.deepEqual(Object.keys(hb.restMoves.shortRest.moves), ["doMestre"]);
  } finally {
    stub.remover();
  }
});

test("registrarDescanso: jogador não grava", async () => {
  const stub = instalarFoundryStub({ isGM: false });
  try {
    registrarSettings();
    assert.equal(await registrarDescanso("icons/z.webp"), false);
    assert.deepEqual(stub.eventos, []);
  } finally {
    stub.remover();
  }
});

test("Brio e Glória e Valsa de Balas perdem a marcação mecanica; Carga e Mira continuam marcadas", () => {
  const todas = [...pistoleiro.recursos, ...pistoleiro.subclasses.flatMap((s) => [...s.fundacao, ...s.especializacao, ...s.maestria])];
  const por = Object.fromEntries(todas.map((e) => [e.chave, e]));
  assert.equal(por[CHAVES.brio].automatizadoEm, "0.2.0");
  assert.equal(por[CHAVES.valsa].automatizadoEm, "0.2.0");
  for (const c of [CHAVES.carga, CHAVES.cargaAmpliada, CHAVES.mira]) assert.equal(por[c].automatizadoEm, undefined, c);
});
