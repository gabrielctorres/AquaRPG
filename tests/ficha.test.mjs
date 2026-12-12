// Ficha Aqua (D2, R1) e sentinela de sessão (R2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { idDaChave } from "../scripts/ids.js";
import { TEMPLATE_ABA, blocosDaAba, criarFichaAqua } from "../scripts/ficha.js";
import { CHAVES } from "../scripts/pistoleiro.js";
import { CHAVES as CHAVES_ARQ } from "../scripts/arqueologo.js";
import { CHAVES as CHAVES_CART } from "../scripts/cartografo.js";
import { CHAVE_SENTINELA, dadosSentinela, ehSentinela, reacaoAoApagar } from "../scripts/sessao.js";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";

const NENHUM = { impulso: true, carga: false, mira: false, valsa: false, artigos: false, runas: false, mapas: false };

test("blocos da aba: Impulso sempre; os das classes só com os itens (pela chave)", () => {
  assert.deepEqual(blocosDaAba([]), NENHUM);
  assert.deepEqual(blocosDaAba([null, "outra:chave"]), NENHUM);
  assert.equal(blocosDaAba([CHAVES.carga]).carga, true);
  assert.equal(blocosDaAba([CHAVES.cargaAmpliada]).carga, true);
  assert.deepEqual(blocosDaAba([CHAVES.carga, CHAVES.mira, CHAVES.cargaAmpliada]), { ...NENHUM, carga: true, mira: true });
  assert.deepEqual(blocosDaAba([CHAVES.carga, CHAVES.valsa]), { ...NENHUM, carga: true, valsa: true });
  assert.deepEqual(blocosDaAba([CHAVES_ARQ.artigos]), { ...NENHUM, artigos: true });
  assert.deepEqual(blocosDaAba([CHAVES_ARQ.artigos, CHAVES_ARQ.inscricao]), { ...NENHUM, artigos: true, runas: true });
  assert.equal(blocosDaAba([CHAVES_ARQ.escritaViva]).runas, false, "sem a Inscrição Rúnica não há bloco de runas");
  assert.equal(blocosDaAba([CHAVES.brio]).carga, false, "Brio e Glória fica no chat, sem bloco");
  assert.deepEqual(blocosDaAba([CHAVES_CART.mapas]), { ...NENHUM, mapas: true });
  assert.equal(blocosDaAba([CHAVES_CART.redesenho, CHAVES_CART.redesenhoMaior]).mapas, false, "o bloco é do recurso de classe");
});

test("a ficha herda a do sistema: mantém PARTS e TABS e acrescenta a aba Aqua por último", () => {
  const stub = instalarFoundryStub();
  try {
    const Base = stub.game.system.api.applications.sheets.actors.Character;
    const Ficha = criarFichaAqua();
    assert.ok(Object.getPrototypeOf(Ficha) === Base);
    assert.deepEqual(Object.keys(Ficha.PARTS), [...Object.keys(Base.PARTS), "aqua"]);
    assert.equal(Ficha.PARTS.aqua.template, TEMPLATE_ABA);
    assert.deepEqual(Ficha.TABS.primary.tabs.map((t) => t.id), [...Base.TABS.primary.tabs.map((t) => t.id), "aqua"]);
    assert.equal(Ficha.TABS.primary.tabs.at(-1).label, "AQUA.Ficha.Aba");
    assert.equal(Ficha.TABS.primary.initial, Base.TABS.primary.initial);
    assert.equal(Base.PARTS.aqua, undefined, "não altera a ficha do sistema");
    assert.deepEqual(Object.keys(Ficha.DEFAULT_OPTIONS.actions).sort(), ["aquaArtigo", "aquaCriarMapas", "aquaEntregarMapa", "aquaGerarOpcoes", "aquaImpulsoResolvido", "aquaRegraDeImpulso", "aquaRuna", "aquaTirarMapa", "aquaValsa"]);
  } finally {
    stub.remover();
  }
});

test("sentinela de sessão: efeito base com duração session, sem mudanças, invisível no token e _id estável", () => {
  const e = dadosSentinela("marcador", idDaChave);
  assert.equal(e._id, idDaChave(CHAVE_SENTINELA));
  assert.equal(e.flags["aqua-rpg"].chave, CHAVE_SENTINELA);
  assert.equal(e.type, "base");
  assert.equal(e.system.duration.type, "session");
  assert.deepEqual(e.system.changes, []);
  assert.equal(e.showIcon, 0);
});

test("sentinela com outra chave e duração (Mapas Arcanos: longRest) não se confunde com a de sessão", () => {
  const e = dadosSentinela("mapas", idDaChave, { chave: "mapas", duracao: "longRest" });
  assert.equal(e._id, idDaChave("mapas"));
  assert.equal(e.system.duration.type, "longRest");
  assert.equal(e.flags["aqua-rpg"].chave, "mapas");
  const comFlag = (chave) => ({ getFlag: (m, k) => (m === "aqua-rpg" && k === "chave" ? chave : undefined) });
  assert.equal(ehSentinela(comFlag("sessao")), true);
  assert.equal(ehSentinela(comFlag("mapas")), false, "a de sessão só reconhece a própria chave");
  assert.equal(ehSentinela(comFlag("mapas"), "mapas"), true);
  assert.equal([comFlag("x"), comFlag("sessao")].some((x) => ehSentinela(x)), true);
});

test("sentinela apagada: só mestre conta como início de sessão; jogador apagando só faz o mestre ativo recriar", () => {
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: true, souOMestreAtivo: true }), "iniciarSessao");
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: true, souOMestreAtivo: false }), "iniciarSessao", "outro mestre que fez a recarga");
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: false, souOMestreAtivo: true }), null, "não repete em outro cliente");
  assert.equal(reacaoAoApagar({ apagouMestre: false, souQuemApagou: true, souOMestreAtivo: false }), null, "jogador não recarrega");
  assert.equal(reacaoAoApagar({ apagouMestre: false, souQuemApagou: false, souOMestreAtivo: true }), "recriar");
});
