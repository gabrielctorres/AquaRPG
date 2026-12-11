// Ficha Aqua (D2, R1) e sentinela de sessão (R2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { idDaChave } from "../scripts/ids.js";
import { TEMPLATE_ABA, blocosDaAba, criarFichaAqua } from "../scripts/ficha.js";
import { CHAVES } from "../scripts/pistoleiro.js";
import { CHAVE_SENTINELA, dadosSentinela, reacaoAoApagar } from "../scripts/sessao.js";
import { instalarFoundryStub } from "./helpers/foundry-stub.mjs";

test("blocos da aba: Impulso sempre; os do Pistoleiro só com os itens (pela chave)", () => {
  assert.deepEqual(blocosDaAba([]), { impulso: true, carga: false, mira: false, valsa: false });
  assert.deepEqual(blocosDaAba([null, "outra:chave"]), { impulso: true, carga: false, mira: false, valsa: false });
  assert.equal(blocosDaAba([CHAVES.carga]).carga, true);
  assert.equal(blocosDaAba([CHAVES.cargaAmpliada]).carga, true);
  assert.deepEqual(blocosDaAba([CHAVES.carga, CHAVES.mira, CHAVES.cargaAmpliada]), { impulso: true, carga: true, mira: true, valsa: false });
  assert.deepEqual(blocosDaAba([CHAVES.carga, CHAVES.valsa]), { impulso: true, carga: true, mira: false, valsa: true });
  assert.equal(blocosDaAba([CHAVES.brio]).carga, false, "Brio e Glória fica no chat, sem bloco");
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
    assert.deepEqual(Object.keys(Ficha.DEFAULT_OPTIONS.actions).sort(), ["aquaGerarOpcoes", "aquaImpulsoResolvido", "aquaRegraDeImpulso", "aquaValsa"]);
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

test("sentinela apagada: só mestre conta como início de sessão; jogador apagando só faz o mestre ativo recriar", () => {
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: true, souOMestreAtivo: true }), "iniciarSessao");
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: true, souOMestreAtivo: false }), "iniciarSessao", "outro mestre que fez a recarga");
  assert.equal(reacaoAoApagar({ apagouMestre: true, souQuemApagou: false, souOMestreAtivo: true }), null, "não repete em outro cliente");
  assert.equal(reacaoAoApagar({ apagouMestre: false, souQuemApagou: true, souOMestreAtivo: false }), null, "jogador não recarrega");
  assert.equal(reacaoAoApagar({ apagouMestre: false, souQuemApagou: false, souOMestreAtivo: true }), "recriar");
});
