// build-packs.js com o stub do Foundry: ordem (domínio antes das cartas), trava, idempotência.
import { test } from "node:test";
import assert from "node:assert/strict";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";
import { buildPacks, registrarDominios } from "../scripts/build-packs.js";
import { PACKS } from "../scripts/content.js";

const NOMES = Object.values(PACKS);

test("buildPacks (mestre) recria os 6 compêndios, registra Flagelo e Inovação antes das cartas e trava de novo", async () => {
  const stub = instalarFoundryStub({ packs: NOMES });
  try {
    assert.equal(await buildPacks(), true, JSON.stringify(stub.notificacoes));
    const contagem = Object.fromEntries(NOMES.map((n) => [n, stub.game.packs.get(`aqua-rpg.${n}`).itens.size]));
    // Classes: classe, Esperança, recursos (2, 2, 1) e 2 itens. Subclasses: Pistoleiro 2 + 6 habilidades, Arqueólogo 2 + 12,
    // Cartógrafo 2 + 12. Cartas: Flagelo 21 + Inovação 21.
    assert.deepEqual(contagem, { "aqua-classes": 17, "aqua-subclasses": 36, "aqua-dominios": 42, "aqua-ancestralidades": 15, "aqua-comunidades": 4, "aqua-tabelas": 3 });
    // O pack de tabelas é criado como RollTable, com a pasta do tipo RollTable.
    assert.ok(stub.eventos.includes("RollTable.create:aqua-rpg.aqua-tabelas:3"));
    const pastaTabelas = [...stub.game.packs.get("aqua-rpg.aqua-tabelas").pastas.values()];
    assert.deepEqual(pastaTabelas.map((p) => p.type), ["RollTable"]);
    for (const n of NOMES) assert.equal(stub.game.packs.get(`aqua-rpg.${n}`).locked, true, `${n} destravado`);
    const iSetting = stub.eventos.indexOf("settings.set:daggerheart.Homebrew");
    const iCartas = stub.eventos.indexOf("Item.create:aqua-rpg.aqua-dominios:42");
    assert.ok(iSetting >= 0 && iSetting < iCartas, "Homebrew antes das cartas");
    const hb = stub.settings.get("daggerheart.Homebrew");
    assert.ok(hb.domains["aqua-flagelo"], "Flagelo no Homebrew");
    assert.ok(hb.domains["aqua-inovacao"], "Inovação no Homebrew");
    assert.ok(hb.domains.arcana, "não apaga o que já estava no Homebrew");
  } finally {
    stub.remover();
  }
});

test("rodar de novo apaga e recria com os mesmos _id", async () => {
  const stub = instalarFoundryStub({ packs: NOMES });
  try {
    await buildPacks();
    const antes = [...stub.game.packs.get("aqua-rpg.aqua-dominios").itens.keys()].sort();
    stub.eventos.length = 0;
    assert.equal(await buildPacks(), true);
    assert.ok(stub.eventos.includes("Item.delete:aqua-rpg.aqua-dominios:42"));
    assert.ok(!stub.eventos.includes("settings.set:daggerheart.Homebrew"), "Homebrew já estava certo");
    assert.deepEqual([...stub.game.packs.get("aqua-rpg.aqua-dominios").itens.keys()].sort(), antes);
  } finally {
    stub.remover();
  }
});

test("jogador não recria nem registra nada", async () => {
  const stub = instalarFoundryStub({ packs: NOMES, isGM: false });
  try {
    assert.equal(await buildPacks(), false);
    assert.deepEqual(stub.eventos, []);
    assert.deepEqual(await registrarDominios([{ id: "aqua-flagelo" }]), []);
    assert.equal(stub.notificacoes[0][0], "error");
  } finally {
    stub.remover();
  }
});

test("compêndio ausente: falha com aviso antes de apagar qualquer coisa", async () => {
  const stub = instalarFoundryStub({ packs: NOMES.filter((n) => n !== "aqua-comunidades") });
  try {
    assert.equal(await buildPacks(), false);
    assert.match(stub.notificacoes.at(-1)[1], /AQUA\.Build\.Falhou/);
    // Farol B7: o motivo chega traduzido pela chave, não como texto fixo.
    assert.match(stub.notificacoes.at(-1)[1], /AQUA\.Build\.PackAusente/);
    assert.deepEqual(stub.eventos, [], "nada apagado, criado ou gravado");
    for (const n of NOMES.filter((n) => n !== "aqua-comunidades")) assert.equal(stub.game.packs.get(`aqua-rpg.${n}`).locked, true);
  } finally {
    stub.remover();
  }
});
