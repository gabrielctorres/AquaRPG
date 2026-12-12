// "Início da sessão" (R2, sistema-formatos.md 9.2). O sistema não tem hook de sessão: o módulo deixa em cada
// personagem um efeito-sentinela com duração "session". A recarga de sessão do mestre (aba Daggerheart) apaga esse
// efeito; o deleteActiveEffect que o core dispara avisa o módulo, que faz a parte dele e recria a sentinela.
// Limites herdados do sistema: só atores com actorLink e só com Automation.autoExpireActiveEffects ligado.
import { MODULE_ID, stableId } from "./ids.js";

export const CHAVE_SENTINELA = "sessao";

/**
 * Dados de um efeito-sentinela (puro). _id = stableId da chave gravada na flag. O padrão é a sentinela de sessão; outra
 * chave e duração servem a outras recargas do sistema (Mapas Arcanos: "longRest", sistema-formatos 13.5).
 */
export function dadosSentinela(nome, id = stableId, { chave = CHAVE_SENTINELA, duracao = "session" } = {}) {
  return {
    _id: id(chave),
    name: nome,
    type: "base",
    img: "icons/svg/clockwork.svg",
    transfer: false,
    disabled: false,
    showIcon: 0, // CONST.ACTIVE_EFFECT_SHOW_ICON.NEVER: não aparece no token
    system: { changes: [], duration: { type: duracao, description: "" } },
    flags: { [MODULE_ID]: { chave } },
  };
}

export const ehSentinela = (efeito, chave = CHAVE_SENTINELA) => efeito?.getFlag?.(MODULE_ID, "chave") === chave;

/**
 * Sentinela apagada (puro). Só um mestre apagando conta como início de sessão (a recarga de Sessão é do mestre), e
 * age só o cliente dele. Jogador que apaga à mão não ganha recarga: o mestre designado só põe a sentinela de volta.
 * @returns {"iniciarSessao"|"recriar"|null}
 */
export function reacaoAoApagar({ apagouMestre, souQuemApagou, souOMestreAtivo }) {
  if (apagouMestre) return souQuemApagou ? "iniciarSessao" : null;
  return souOMestreAtivo ? "recriar" : null;
}

// Quem cuida das sentinelas: um mestre só (o designado pelo core), para não criar duas.
const souOMestreAtivo = () => game.user.isGM && game.users.activeGM?.id === game.user.id;
const precisaDeSentinela = (ator) => ator?.type === "character" && ator.prototypeToken?.actorLink;

async function garantirSentinela(ator) {
  if (!precisaDeSentinela(ator) || ator.effects.some((e) => ehSentinela(e))) return;
  const dados = dadosSentinela(game.i18n.localize("AQUA.Sessao.Sentinela"));
  await ator.createEmbeddedDocuments("ActiveEffect", [dados], { keepId: true });
}

/** Ações do módulo no início da sessão, por ator. Os outros arquivos acrescentam as suas. */
const aoIniciarSessao = [];
export const quandoIniciarSessao = (fn) => aoIniciarSessao.push(fn);

export function registrarSessao() {
  Hooks.once("ready", async () => {
    if (!souOMestreAtivo()) return;
    for (const ator of game.actors) await garantirSentinela(ator);
  });
  Hooks.on("createActor", (ator) => {
    if (souOMestreAtivo()) garantirSentinela(ator);
  });
  Hooks.on("deleteActiveEffect", async (efeito, _opcoes, userId) => {
    if (!ehSentinela(efeito)) return;
    const ator = efeito.parent;
    // Ator apagado (o efeito some junto) não tem o que recarregar.
    if (!ator || ator.documentName !== "Actor" || !game.actors.get(ator.id)) return;
    const comoAgir = reacaoAoApagar({ apagouMestre: !!game.users.get(userId)?.isGM, souQuemApagou: userId === game.user.id, souOMestreAtivo: souOMestreAtivo() });
    if (!comoAgir) return;
    try {
      if (comoAgir === "iniciarSessao") for (const fn of aoIniciarSessao) await fn(ator);
    } finally {
      await garantirSentinela(ator);
    }
  });
}
