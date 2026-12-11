// Automação do Pistoleiro na 0.2.0. Formas conferidas em docs/referencias/sistema-formatos.md seções 9 e 10.
// Itens achados por flags["aqua-rpg"].chave, nunca pelo nome.
import { MODULE_ID, stableId } from "./ids.js";
import { quandoIniciarSessao } from "./sessao.js";
import { SETTINGS, lerSetting } from "./settings.js";
import { escapar } from "./content.js";

export const CHAVES = {
  brio: "classe:pistoleiro:recurso:brio-e-gloria",
  carga: "classe:pistoleiro:recurso:carga-personalizada",
  cargaAmpliada: "subclasse:atirador-de-elite:especializacao:carga-ampliada",
  mira: "subclasse:atirador-de-elite:fundacao:mira-paciente",
  valsa: "subclasse:duelista:maestria:valsa-de-balas",
};
export const CHAVE_EFEITO_VALSA = `${CHAVES.valsa}:efeito:valsa`;
// Ação de descanso curto do módulo no Homebrew (R3). Id fixo: gravar de novo não duplica.
export const ID_DESCANSO = "aquaRecarregarCarga";
export const CAMINHO_DESCANSO = `shortRest.moves.${ID_DESCANSO}`;
const MAX_BRIO_USADOS = 20;

// ---------- Partes puras ----------

export const chaveDoItem = (item) => item?.flags?.[MODULE_ID]?.chave ?? null;
export const itemDaChave = (ator, chave) => ator?.items?.find((i) => chaveDoItem(i) === chave) ?? null;

/** Mira Paciente (AE1, Q15): crítico quando o dado de Esperança mostra exatamente um a menos que o de Medo. */
export const esperancaUmAbaixoDoMedo = (esperanca, medo) =>
  Number.isFinite(esperanca) && Number.isFinite(medo) && esperanca === medo - 1;

/**
 * Torna crítica uma rolagem de dualidade já avaliada, no daggerheart.postRollDuality (R4, 9.4): liga
 * guaranteedCritical na rolagem (config.evaluated) e na config (vai para a mensagem) e refaz o que o
 * D20Roll.buildEvaluate já calculou com o resultado antigo (acerto dos alvos e sucesso).
 */
export function tornarCritico(config) {
  config.evaluated.guaranteedCritical = true;
  config.guaranteedCritical = true;
  if (config.targets?.length) {
    config.targets.forEach((t) => (t.hit = true));
    config.roll.success = true;
  } else if (config.roll?.difficulty) config.roll.success = true;
  config.successConsumed = config.roll?.success;
  return config;
}

/** Brio e Glória (PI3): o dano levou o adversário a 0 PV (no Daggerheart, PV marcados = máximo). */
export const levouAZeroPV = (antes, marcados, max) => max > 0 && antes < max && antes + marcados >= max;

/** PV marcados por um resumo de dano (flags.daggerheart.resourcesUpdates[].updates). */
export const pvMarcados = (updates = []) =>
  updates.filter((u) => u.key === "hitPoints").reduce((soma, u) => soma + (Number(u.value) || 0), 0);

/**
 * Valsa de Balas: o que fazer com o bônus quando o personagem termina uma rolagem (DU3, "seu próximo ataque causa
 * +2d8"). O próximo ataque consome o bônus, acerte ou erre: errou -> sai já; acertou (ou sem alvo nem dificuldade)
 * -> fica até o dano desse ataque. Se um ataque já tinha consumido e o dano não veio, o ataque seguinte o tira.
 * @returns {"apagar"|"aguardarDano"|null}
 */
export function destinoDaValsa({ ehAtaque, sucesso, ataqueFeito }) {
  if (!ehAtaque) return null;
  if (ataqueFeito || sucesso === false) return "apagar";
  return "aguardarDano";
}

/** Efeito da Valsa de Balas: +2d8 físico no próximo ataque (molde Grindletooth Venom, 9.5). */
export function dadosEfeitoValsa(nome, img, id = stableId) {
  return {
    _id: id(CHAVE_EFEITO_VALSA),
    name: nome,
    img,
    type: "base",
    transfer: false,
    disabled: false,
    system: {
      changes: [{ key: "system.bonuses.damage.dice", type: "add", value: "2d8", priority: null, phase: "initial" }],
      duration: { description: "" },
      conditionals: [
        { type: "damageType", damageType: "physical" },
        { type: "actionType", actionTypes: ["attack"] },
      ],
    },
    flags: { [MODULE_ID]: { chave: CHAVE_EFEITO_VALSA } },
  };
}

/** Ação de descanso curto "Recarregar Carga Personalizada" no formato restMoveField (9.3). */
export const moveDescanso = ({ nome, descricao, img }) => ({
  name: nome,
  icon: "fa-solid fa-bullseye",
  img,
  description: descricao,
  actions: {},
  effects: [],
});

/** Põe a ação no objeto do Homebrew sem tocar no resto. Devolve false se ela já estava lá. */
export function acrescentarDescanso(homebrew, move) {
  homebrew.restMoves ??= {};
  homebrew.restMoves.shortRest ??= {};
  homebrew.restMoves.shortRest.moves ??= {};
  if (homebrew.restMoves.shortRest.moves[ID_DESCANSO]) return false;
  homebrew.restMoves.shortRest.moves[ID_DESCANSO] = move;
  return true;
}

/** A mensagem de descanso (DhpDowntime.takeDowntime) traz a ação do módulo? */
export const pediuRecarga = (system) => Array.isArray(system?.moves) && system.moves.some((m) => m.movePath === CAMINHO_DESCANSO);

// ---------- Carga Personalizada: recargas do início da sessão e do descanso curto ----------

// Mesmo cálculo da recarga do sistema (RefreshFeatures): decreasing volta ao máximo, increasing a 0.
function valorRecarregado(item, ator) {
  const r = item.system.resource;
  if (r.progression === "increasing") return 0;
  return game.system.api.documents.DhActiveEffect.effectSafeEval(Roll.replaceFormulaData(r.max, ator.getRollData()));
}

/** Recarrega as fichas da Carga Personalizada e da Carga Ampliada do ator. Devolve os itens recarregados. */
export async function recarregarCarga(ator) {
  const itens = [CHAVES.carga, CHAVES.cargaAmpliada].map((c) => itemDaChave(ator, c)).filter((i) => i?.system?.resource);
  for (const item of itens) await item.update({ "system.resource.value": valorRecarregado(item, ator) });
  if (itens.length) ui.notifications.info(game.i18n.format("AQUA.Carga.Recarregada", { nome: ator.name }));
  return itens;
}

/** Só o mestre designado, uma vez por mundo: põe a ação de descanso no Homebrew mantendo o que o mestre tem lá. */
export async function registrarDescanso(img) {
  if (!game.user.isGM || game.users.activeGM?.id !== game.user.id) return false;
  if (lerSetting(SETTINGS.descansoRegistrado)) return false;
  const atual = game.settings.get("daggerheart", "Homebrew");
  const data = atual?.toObject ? atual.toObject() : foundry.utils.deepClone(atual ?? {});
  const move = moveDescanso({
    nome: game.i18n.localize("AQUA.Carga.Descanso.Nome"),
    descricao: `<p>${game.i18n.localize("AQUA.Carga.Descanso.Descricao")}</p>`,
    img,
  });
  const mudou = acrescentarDescanso(data, move);
  if (mudou) await game.settings.set("daggerheart", "Homebrew", data);
  await game.settings.set(MODULE_ID, SETTINGS.descansoRegistrado, true);
  return mudou;
}

/** No ready: lê o ícone da Carga Personalizada em data/foundry.json e registra a ação de descanso. */
export async function registrarDescansoNoReady() {
  if (!game.user.isGM) return;
  try {
    const cfg = await foundry.utils.fetchJsonWithTimeout(foundry.utils.getRoute(`modules/${MODULE_ID}/data/foundry.json`));
    if (await registrarDescanso(cfg.icones[CHAVES.carga])) ui.notifications.info(game.i18n.localize("AQUA.Carga.Descanso.Registrado"));
  } catch (erro) {
    console.error(`${MODULE_ID} |`, erro);
    ui.notifications.error(game.i18n.localize("AQUA.Carga.Descanso.Falhou"));
  }
}

// ---------- Brio e Glória ----------

async function postarBrio(ator, motivo, alvo = "") {
  const texto = motivo === "critico"
    ? game.i18n.localize("AQUA.Brio.Critico")
    : game.i18n.format("AQUA.Brio.ZeroPV", { alvo: escapar(alvo) });
  const content = `<div class="aqua-rpg aqua-chat"><p><strong>${game.i18n.localize("AQUA.Brio.Titulo")}</strong>: ${texto}</p>`
    + `<button type="button" data-aqua-brio>${game.i18n.localize("AQUA.Brio.Botao")}</button></div>`;
  return ChatMessage.implementation.create({
    speaker: ChatMessage.implementation.getSpeaker({ actor: ator }),
    content,
    flags: { [MODULE_ID]: { brio: { ator: ator.uuid, motivo } } },
  });
}

const brioUsado = (ator, msg) => (ator.getFlag(MODULE_ID, "brioUsados") ?? []).includes(msg.id);

async function usarBrio(msg, ator, botao) {
  if (!ator?.isOwner) return;
  if (brioUsado(ator, msg)) {
    ui.notifications.warn(game.i18n.localize("AQUA.Brio.JaUsado"));
    botao.disabled = true;
    return;
  }
  botao.disabled = true;
  // Lista no ator (não na mensagem): quem clica é dono do ator, mas pode não ser o autor da mensagem.
  const usados = [...(ator.getFlag(MODULE_ID, "brioUsados") ?? []), msg.id].slice(-MAX_BRIO_USADOS);
  await ator.setFlag(MODULE_ID, "brioUsados", usados);
  await ator.modifyResource([{ key: "stress", value: -1 }]);
  ui.notifications.info(game.i18n.format("AQUA.Brio.Recuperou", { nome: ator.name }));
}

// PV do adversário antes do dano, guardado no cliente que aplica o dano (o mesmo que cria o resumo).
const pvAntes = new Map();

// ---------- Valsa de Balas ----------

/** Botão da aba: rola Agilidade como o botão de atributo da ficha e arma +2d8 no próximo ataque. */
export async function armarValsa(ator, event) {
  const resultado = await ator.rollTrait("agility", { event });
  if (!resultado?.resourceUpdates) return false;
  // Igual a CharacterSheet.#onRollAttribute: custos e a Esperança/Medo da rolagem.
  const custos = (resultado.costs ?? []).filter((c) => c.enabled).map((c) => ({ ...c, value: -c.value }));
  resultado.resourceUpdates.addResources(custos);
  await resultado.resourceUpdates.updateResources();
  const item = itemDaChave(ator, CHAVES.valsa);
  const dados = dadosEfeitoValsa(item?.name ?? "", item?.img);
  // Armar de novo antes de atacar não acumula: o efeito é um só (mesmo _id).
  if (!ator.effects.get(dados._id)) await ator.createEmbeddedDocuments("ActiveEffect", [dados], { keepId: true });
  return true;
}

export const valsaArmada = (ator) => !!ator?.effects?.get(stableId(CHAVE_EFEITO_VALSA));

// Efeitos da Valsa cujo ataque já aconteceu neste cliente. A flag ataqueFeito no efeito guarda o mesmo para depois
// de recarregar; o conjunto cobre o dano rolado logo em seguida, antes de a atualização da flag voltar do servidor.
const valsaComAtaque = new Set();
const ataqueJaFeito = (efeito) => valsaComAtaque.has(efeito.uuid) || !!efeito.getFlag(MODULE_ID, "ataqueFeito");

function apagarValsa(efeito) {
  valsaComAtaque.delete(efeito.uuid);
  efeito.delete().catch((erro) => console.error(`${MODULE_ID} |`, erro));
}

// ---------- Hooks ----------

export function registrarPistoleiro() {
  quandoIniciarSessao((ator) => recarregarCarga(ator));

  Hooks.on("createChatMessage", async (msg) => {
    if (!msg.isAuthor) return;
    try {
      // Descanso curto com a ação do módulo (9.3).
      if (pediuRecarga(msg.system)) {
        const ator = await fromUuid(msg.system.actor);
        if (ator) await recarregarCarga(ator);
        return;
      }
      // Crítico num ataque (9.7).
      if (msg.type === "dualityRoll" && msg.system.roll?.isCritical && msg.system.action?.type === "attack") {
        const ator = msg.system.actionActor;
        if (itemDaChave(ator, CHAVES.brio)) await postarBrio(ator, "critico");
        return;
      }
      // Resumo de dano: adversário levado a 0 PV pelo Pistoleiro (9.7).
      const alvos = msg.flags?.daggerheart?.resourcesUpdates;
      if (msg.type === "systemMessage" && Array.isArray(alvos)) {
        const ator = ChatMessage.implementation.getSpeakerActor(msg.speaker);
        for (const { token, updates } of alvos) {
          const alvo = canvas.scene?.tokens.get(token?.id)?.actor;
          if (!alvo || alvo.type !== "adversary" || !pvAntes.has(alvo.uuid)) continue;
          const antes = pvAntes.get(alvo.uuid);
          pvAntes.delete(alvo.uuid);
          const max = alvo.system.resources.hitPoints.max;
          if (itemDaChave(ator, CHAVES.brio) && levouAZeroPV(antes, pvMarcados(updates), max)) await postarBrio(ator, "zeroPV", alvo.name);
        }
      }
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  Hooks.on("daggerheart.preTakeDamage", (ator) => {
    if (ator?.type === "adversary") pvAntes.set(ator.uuid, ator.system.resources.hitPoints.value);
  });

  Hooks.on("renderChatMessageHTML", (msg, html) => {
    const dados = msg.getFlag(MODULE_ID, "brio");
    const botao = dados && html.querySelector("[data-aqua-brio]");
    if (!botao) return;
    const ator = fromUuidSync(dados.ator);
    if (!ator?.isOwner || brioUsado(ator, msg)) {
      botao.disabled = true;
      return;
    }
    botao.addEventListener("click", () => usarBrio(msg, ator, botao));
  });

  Hooks.on("daggerheart.postRollDuality", (config) => {
    try {
      if (!config.evaluated) return;
      const ator = config.source?.actor ? fromUuidSync(config.source.actor) : null;
      if (!ator) return;
      // Mira Paciente (9.4): com "Imóvel em foco" ligado, Esperança = Medo − 1 em qualquer teste de dualidade
      // vira Sucesso Crítico (o livro, p. 15, não restringe a ataques).
      if (!config.evaluated.isCritical && ator.getFlag(MODULE_ID, "miraPaciente") && itemDaChave(ator, CHAVES.mira)
        && esperancaUmAbaixoDoMedo(config.evaluated.dHope?.total, config.evaluated.dFear?.total)) tornarCritico(config);
      // Valsa de Balas: depois da Mira, para o sucesso já estar decidido. Ataque = rolagem do tipo attack (9.4).
      const efeito = ator.effects?.get(stableId(CHAVE_EFEITO_VALSA));
      if (!efeito) return;
      const destino = destinoDaValsa({ ehAtaque: config.roll?.type === "attack", sucesso: config.roll?.success, ataqueFeito: ataqueJaFeito(efeito) });
      if (destino === "apagar") apagarValsa(efeito);
      else if (destino === "aguardarDano") {
        valsaComAtaque.add(efeito.uuid);
        efeito.setFlag(MODULE_ID, "ataqueFeito", true).catch((erro) => console.error(`${MODULE_ID} |`, erro));
      }
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  // Mover o token desliga "Imóvel em foco" (só o cliente que moveu).
  Hooks.on("moveToken", (token, _movimento, _operacao, usuario) => {
    if (usuario?.id !== game.user.id) return;
    const ator = token.actor;
    if (ator?.getFlag(MODULE_ID, "miraPaciente")) ator.setFlag(MODULE_ID, "miraPaciente", false);
  });

  // Valsa de Balas (9.5): o dano do ataque que consumiu o bônus foi rolado -> o efeito sai. Se o jogador desmarcou
  // o bônus no diálogo de dano desse ataque, sai igual (o ataque já o consumiu); sem ataque antes, só se usado.
  Hooks.on("daggerheart.postRoll", (config) => {
    const bonus = config?.bonusEffects?.[stableId(CHAVE_EFEITO_VALSA)];
    if (!bonus) return;
    const ator = bonus.origEffect?.parent ?? (config.source?.actor ? fromUuidSync(config.source.actor) : null);
    const efeito = ator?.effects?.get(bonus.id);
    if (efeito && (bonus.selected || ataqueJaFeito(efeito))) apagarValsa(efeito);
  });
}
