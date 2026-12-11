import { test } from "node:test";
import assert from "node:assert/strict";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";

test("init expõe a API do módulo em game.modules.get('aqua-rpg').api", async () => {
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
    // Jogador não grava o Homebrew no ready.
    stub.Hooks.callAll("ready");
    await new Promise((r) => setTimeout(r, 10));
    assert.deepEqual(stub.eventos, []);
  } finally {
    stub.remover();
  }
});
