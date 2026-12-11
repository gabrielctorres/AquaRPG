// Condições novas como status de token (D4, R6 em sistema-formatos.md 9.6).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import { acrescentarStatus, montarStatus } from "../scripts/condicoes.js";

const dados = JSON.parse(fs.readFileSync(new URL("../data/condicoes.json", import.meta.url), "utf8"));
const status = montarStatus(dados, idDaChave);

test("as 7 condições do inventário, com id aqua-<slug>, ícone do Foundry e descrição", () => {
  assert.deepEqual(status.map((s) => s.name), ["Atordoado", "Sangrando", "Em Chamas", "Camuflado", "Invisível", "Intimidado", "Marcado por Tinta"]);
  for (const s of status) {
    assert.match(s.id, /^aqua-[a-z0-9-]+$/);
    assert.match(s.img, /^icons\//, "ícone da biblioteca do Foundry");
    assert.ok(s.description.length > 20, s.name);
    assert.equal(s.systemEffect, true, "systemEffect: o HUD do sistema mostra sempre (9.6)");
  }
});

test("o ActiveEffect do status nasce com _id = stableId(chave) da flag", () => {
  for (const s of status) {
    assert.equal(s._id, idDaChave(s.flags["aqua-rpg"].chave));
    assert.match(s._id, /^[A-Za-z0-9]{16}$/);
  }
});

test("acrescentar não repete status nem tira os do sistema", () => {
  const lista = [{ id: "hidden" }];
  acrescentarStatus(lista, status);
  acrescentarStatus(lista, status);
  assert.equal(lista.length, 8);
  assert.equal(lista[0].id, "hidden");
});
