import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULE_ID, stableId, idDaChave, criarRegistro, slug } from "../scripts/ids.js";

test("stableId tem 16 caracteres [A-Za-z0-9]", () => {
  for (const chave of ["classe:pistoleiro", "carta:flagelo:ancora-tatica", "x", "ação com acento"]) {
    assert.match(stableId(chave), /^[A-Za-z0-9]{16}$/);
  }
});

test("stableId é determinístico", () => {
  assert.equal(stableId("classe:pistoleiro"), stableId("classe:pistoleiro"));
  assert.equal(idDaChave("subclasse:duelista"), idDaChave("subclasse:duelista"));
});

// Trava os ids publicados: se o algoritmo mudar, todo documento já importado perde a referência.
test("ids publicados não mudam (valores fixos)", () => {
  assert.equal(MODULE_ID, "aqua-rpg");
  assert.equal(idDaChave("classe:pistoleiro"), "b8rSwgAP9FOpxM32");
  assert.equal(idDaChave("carta:flagelo:golpe-imobilizante"), "M5kM5XK14hxAh7Hz");
});

test("chaves parecidas dão ids diferentes", () => {
  const chaves = ["carta:flagelo:a", "carta:flagelo:b", "carta:flagelo:a ", "Carta:flagelo:a"];
  assert.equal(new Set(chaves.map(idDaChave)).size, chaves.length);
});

test("chave vazia ou não string é erro", () => {
  for (const ruim of ["", "   ", null, undefined, 42]) assert.throws(() => idDaChave(ruim), { chave: "AQUA.Erro.ChaveInvalida" });
});

test("registro acusa colisão entre chaves diferentes", () => {
  const reg = criarRegistro(() => "AAAAAAAAAAAAAAAA");
  reg.stableId("chave:a");
  assert.doesNotThrow(() => reg.stableId("chave:a"), "a mesma chave de novo não é colisão");
  assert.throws(() => reg.stableId("chave:b"), { chave: "AQUA.Erro.Colisao", dados: { id: "AAAAAAAAAAAAAAAA", anterior: "chave:a", chave: "chave:b" } });
});

test("10 mil chaves sem colisão", () => {
  const reg = criarRegistro();
  for (let i = 0; i < 10000; i++) reg.stableId(`teste:${i}`);
  assert.equal(reg.tamanho, 10000);
});

test("slug: sem acento, minúsculo, hífen", () => {
  assert.equal(slug("Além do Véu"), "alem-do-veu");
  assert.equal(slug("À Espera da Abertura"), "a-espera-da-abertura");
  assert.equal(slug("Estratagema do Grão-Mestre"), "estratagema-do-grao-mestre");
  assert.equal(slug("Sem Deuses, Sem Mestres"), "sem-deuses-sem-mestres");
  assert.equal(slug("  Reflexos à Queima-Roupa!  "), "reflexos-a-queima-roupa");
  assert.equal(slug("Força Concussiva"), "forca-concussiva");
  assert.throws(() => slug(null), { chave: "AQUA.Erro.SlugInvalido" });
});
