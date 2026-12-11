// Condições novas do Aqua como status de token (decisão D4), sem regra automática.
// Forma: sistema-formatos.md 9.6 (push em CONFIG.statusEffects no init, systemEffect: true).
import { MODULE_ID, stableId } from "./ids.js";

/**
 * data/condicoes.json -> entradas de CONFIG.statusEffects (puro).
 * id do status = "aqua-<slug>" (não é documento). _id = stableId(chave): o core cria o ActiveEffect do
 * status com esse _id (fromStatusEffect copia tudo menos id/hud), então o efeito no ator também tem id estável.
 */
export function montarStatus({ condicoes }, id = stableId) {
  return condicoes.map((c) => ({
    id: `aqua-${c.slug}`,
    _id: id(c.chave),
    name: c.nome,
    img: c.img,
    description: c.descricao,
    systemEffect: true,
    flags: { [MODULE_ID]: { chave: c.chave } },
  }));
}

/** Acrescenta os status sem repetir id (recarregar o módulo não duplica). */
export function acrescentarStatus(lista, novos) {
  const existentes = new Set(lista.map((s) => s.id));
  for (const s of novos) if (!existentes.has(s.id)) lista.push(s);
  return lista;
}

export async function registrarCondicoes() {
  try {
    const url = foundry.utils.getRoute(`modules/${MODULE_ID}/data/condicoes.json`);
    acrescentarStatus(CONFIG.statusEffects, montarStatus(await foundry.utils.fetchJsonWithTimeout(url)));
  } catch (erro) {
    console.error(`${MODULE_ID} |`, erro);
  }
}
