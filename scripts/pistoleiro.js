// Automação do Pistoleiro na 0.2.0. Formas conferidas em docs/referencias/sistema-formatos.md seções 9 e 10.
// Itens achados por flags["aqua-rpg"].chave, nunca pelo nome.
import { MODULE_ID, stableId } from "./ids.js";
import { quandoIniciarSessao } from "./sessao.js";
import { SETTINGS, lerSetting } from "./settings.js";
import { escapar } from "./content.js";
import { armarEfeito, dadosEfeitoDeDano, destinoDoBonus, efeitoArmado, registrarBonus } from "./bonus-de-ataque.js";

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
 * Valsa de Balas (DU3, "seu próximo ataque causa +2d8"): o próximo ataque consome o bônus, acerte ou erre. Regra comum
 * dos bônus de um ataque só em bonus-de-ataque.js.
 */
export const destinoDaValsa = ({ ehAtaque, sucesso, ataqueFeito }) => destinoDoBonus({ ehAtaque, sucesso, ataqueFeito, mantemSeErrar: false });

/** Efeito da Valsa de Balas: +2d8 físico no próximo ataque (molde Grindletooth Venom, 9.5). */
export const dadosEfeitoValsa = (nome, img, id = stableId) =>
  dadosEfeitoDeDano({ chave: CHAVE_EFEITO_VALSA, nome, img, dados: "2d8", condicionais: [{ type: "damageType", damageType: "physical" }] }, id);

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
  // Armar de novo antes de atacar não acumula: o efeito é um só (mesmo _id).
  await armarEfeito(ator, dadosEfeitoValsa(item?.name ?? "", item?.img));
  return true;
}

export const valsaArmada = (ator) => efeitoArmado(ator, CHAVE_EFEITO_VALSA);

// ---------- Hooks ----------

export function registrarPistoleiro() {
  quandoIniciarSessao((ator) => recarregarCarga(ator));
  registrarBonus(CHAVE_EFEITO_VALSA);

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

  // Mira Paciente (9.4): com "Imóvel em foco" ligado, Esperança = Medo − 1 em qualquer teste de dualidade vira
  // Sucesso Crítico (o livro, p. 15, não restringe a ataques). Registrado antes dos bônus de ataque (main.js), que
  // leem o sucesso já decidido.
  Hooks.on("daggerheart.postRollDuality", (config) => {
    try {
      if (!config.evaluated) return;
      const ator = config.source?.actor ? fromUuidSync(config.source.actor) : null;
      if (!ator) return;
      if (!config.evaluated.isCritical && ator.getFlag(MODULE_ID, "miraPaciente") && itemDaChave(ator, CHAVES.mira)
        && esperancaUmAbaixoDoMedo(config.evaluated.dHope?.total, config.evaluated.dFear?.total)) tornarCritico(config);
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
}
