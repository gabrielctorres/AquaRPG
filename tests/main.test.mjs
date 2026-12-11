import { test } from "node:test";
import assert from "node:assert/strict";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";

test("init expõe a API, registra settings, a Ficha Aqua como padrão e os status; jogador não grava nada no ready", async () => {
  const stub = instalarFoundryStub({ isGM: false });
  try {
    await import("../scripts/main.js");
    assert.equal(stub.game.modules.get("aqua-rpg").api, undefined, "nada antes do init");
    stub.Hooks.callAll("init");
    const api = stub.game.modules.get("aqua-rpg").api;
    assert.equal(typeof api.buildPacks, "function");
    assert.equal(typeof api.stableId, "function");
    assert.match(api.stableId("classe:pistoleiro"), /^[A-Za-z0-9]{16}$/);
    assert.equal(api.slug("Além do Véu"), "alem-do-veu");

    // C6: setting de mundo, desligada por padrão (D1).
    const resolvido = stub.registradas.get("aqua-rpg.impulsoResolvido");
    assert.equal(resolvido.scope, "world");
    assert.equal(resolvido.config, true);
    assert.equal(resolvido.default, false);

    // D2: ficha herdada registrada como padrão de personagem.
    assert.equal(stub.fichas.length, 1);
    const { scope, classe, opcoes } = stub.fichas[0];
    assert.equal(scope, "aqua-rpg");
    assert.deepEqual(opcoes.types, ["character"]);
    assert.equal(opcoes.makeDefault, true);
    assert.equal(classe.name, "AquaCharacterSheet", "o id da ficha depende do nome da classe");

    // D4: os 7 status chegam a CONFIG.statusEffects (o JSON é lido de forma assíncrona).
    await new Promise((r) => setTimeout(r, 20));
    assert.equal(stub.CONFIG.statusEffects.filter((s) => s.id.startsWith("aqua-")).length, 7);

    // Jogador não grava o Homebrew no ready.
    stub.Hooks.callAll("ready");
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(stub.eventos, []);
  } finally {
    stub.remover();
  }
});
