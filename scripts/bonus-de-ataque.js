// Bônus de dano de um ataque só: Valsa de Balas (0.2.0) e Runa Elemental (0.3.0). Formas: sistema-formatos.md 9.5,
// 10 e 11.3. O efeito fica no ator com _id = stableId(chave) e sai depois do dano do ataque que o consumiu.
import { MODULE_ID, stableId } from "./ids.js";

// Chave do efeito -> {mantemSeErrar, comMagia}. Cada classe registra os seus no init.
const BONUS = new Map();

/**
 * Registra um bônus de ataque.
 * @param {string} chave chave do efeito (o _id é stableId(chave))
 * @param {{mantemSeErrar?: boolean, comMagia?: boolean}} opcoes mantemSeErrar: o bônus espera o próximo ataque que
 *   acertar (Elemental); sem ela, o próximo ataque consome o bônus, acerte ou erre (Valsa). comMagia: ataque de magia
 *   (ação de ataque com teste de Conjuração) também conta (Elemental); sem ela, só a rolagem de ataque (Valsa).
 */
export const registrarBonus = (chave, { mantemSeErrar = false, comMagia = false } = {}) => BONUS.set(chave, { mantemSeErrar, comMagia });

/** Tipos de rolagem que o efeito aceita (ActionTypeConditional compara action.roll.type, sistema-formatos 12). */
export const tiposDeAtaque = (comMagia) => (comMagia ? ["attack", "spellcast"] : ["attack"]);

// ---------- Partes puras ----------

/**
 * A rolagem de dualidade é um ataque para o bônus? Rolagem do tipo attack (9.4); com comMagia, também a rolagem de
 * Conjuração de uma ação de ataque (ataque mágico das cartas de domínio).
 */
export const ehAtaque = ({ tipoRolagem, tipoAcao, comMagia = false }) =>
  tipoRolagem === "attack" || (comMagia && tipoRolagem === "spellcast" && tipoAcao === "attack");

/**
 * O que fazer com o bônus quando o personagem termina uma rolagem de dualidade. Errou -> sai (ou fica, se
 * mantemSeErrar); acertou (ou sem alvo nem dificuldade) -> fica até o dano desse ataque. Se um ataque já tinha
 * consumido e o dano não veio, o ataque seguinte o tira.
 * @returns {"apagar"|"aguardarDano"|null}
 */
export function destinoDoBonus({ ehAtaque, sucesso, ataqueFeito, mantemSeErrar = false }) {
  if (!ehAtaque) return null;
  if (ataqueFeito) return "apagar";
  if (sucesso === false) return mantemSeErrar ? null : "apagar";
  return "aguardarDano";
}

/**
 * Efeito de +dados no dano de ataques (molde Grindletooth Venom / Red Ooze Oil, 9.5 e 11.3).
 * @param {{chave: string, nome: string, img: string, dados: string, condicionais?: object[], comMagia?: boolean}} opcoes
 */
export function dadosEfeitoDeDano({ chave, nome, img, dados, condicionais = [], comMagia = false }, id = stableId) {
  return {
    _id: id(chave),
    name: nome,
    img,
    type: "base",
    transfer: false,
    disabled: false,
    system: {
      changes: [{ key: "system.bonuses.damage.dice", type: "add", value: dados, priority: null, phase: "initial" }],
      duration: { description: "" },
      conditionals: [...condicionais, { type: "actionType", actionTypes: tiposDeAtaque(comMagia) }],
    },
    flags: { [MODULE_ID]: { chave } },
  };
}

// ---------- Foundry ----------

/** Cria o efeito no ator se ainda não estiver lá (armar de novo não acumula: o _id é um só). */
export async function armarEfeito(ator, dados) {
  if (ator.effects.get(dados._id)) return false;
  await ator.createEmbeddedDocuments("ActiveEffect", [dados], { keepId: true });
  return true;
}

export const efeitoArmado = (ator, chave) => !!ator?.effects?.get(stableId(chave));

// Efeitos cujo ataque já aconteceu neste cliente. A flag ataqueFeito no efeito guarda o mesmo para depois de
// recarregar; o conjunto cobre o dano rolado logo em seguida, antes de a atualização da flag voltar do servidor.
const comAtaque = new Set();
const ataqueJaFeito = (efeito) => comAtaque.has(efeito.uuid) || !!efeito.getFlag(MODULE_ID, "ataqueFeito");

function apagar(efeito) {
  comAtaque.delete(efeito.uuid);
  efeito.delete().catch((erro) => console.error(`${MODULE_ID} |`, erro));
}

/**
 * Hooks dos bônus registrados. Chamar no init depois dos hooks que mudam o sucesso da rolagem (Mira Paciente):
 * os hooks rodam na ordem em que foram registrados.
 */
export function registrarBonusDeAtaque() {
  Hooks.on("daggerheart.postRollDuality", (config) => {
    try {
      if (!config?.evaluated) return;
      const ator = config.source?.actor ? fromUuidSync(config.source.actor) : null;
      if (!ator) return;
      for (const [chave, { mantemSeErrar, comMagia }] of BONUS) {
        const efeito = ator.effects?.get(stableId(chave));
        if (!efeito) continue;
        const ataque = ehAtaque({ tipoRolagem: config.roll?.type, tipoAcao: config.action?.type, comMagia });
        const destino = destinoDoBonus({ ehAtaque: ataque, sucesso: config.roll?.success, ataqueFeito: ataqueJaFeito(efeito), mantemSeErrar });
        if (destino === "apagar") apagar(efeito);
        else if (destino === "aguardarDano") {
          comAtaque.add(efeito.uuid);
          efeito.setFlag(MODULE_ID, "ataqueFeito", true).catch((erro) => console.error(`${MODULE_ID} |`, erro));
        }
      }
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  // O dano do ataque que consumiu o bônus foi rolado (9.5) -> o efeito sai. Se o jogador desmarcou o bônus no diálogo
  // de dano desse ataque, sai igual (o ataque já o consumiu); sem ataque antes, só se usado.
  Hooks.on("daggerheart.postRoll", (config) => {
    for (const chave of BONUS.keys()) {
      const bonus = config?.bonusEffects?.[stableId(chave)];
      if (!bonus) continue;
      const ator = bonus.origEffect?.parent ?? (config.source?.actor ? fromUuidSync(config.source.actor) : null);
      const efeito = ator?.effects?.get(bonus.id);
      if (efeito && (bonus.selected || ataqueJaFeito(efeito))) apagar(efeito);
    }
  });
}
