// Ficha Aqua (Q20, D2): herda a ficha de personagem do sistema e acrescenta a aba "Aqua". O resto da ficha é a do
// sistema, sem cópia de template. Forma: sistema-formatos.md 9.1 (PARTS/TABS espalhados, _preparePartContext).
import { MODULE_ID } from "./ids.js";
import { CHAVES, armarValsa, chaveDoItem, valsaArmada } from "./pistoleiro.js";
import { CHAVES as CHAVES_ARQ, alternarRunaDoAtor, contextoArtigos, contextoRunas, editarArtigo } from "./arqueologo.js";
import { CHAVES as CHAVES_CART, contextoMapas, criarMapas, entregarMapa, tirarMapa } from "./cartografo.js";
import { gerarOpcoes, impulsoResolvido, regraDeImpulso } from "./impulso.js";
import { SETTINGS, lerSetting } from "./settings.js";

export const TEMPLATE_ABA = `modules/${MODULE_ID}/templates/aba-aqua.hbs`;

/** Blocos da aba a partir das chaves dos itens do ator (puro). O Impulso aparece sempre. */
export function blocosDaAba(chaves) {
  const tem = new Set(chaves);
  return {
    impulso: true,
    carga: tem.has(CHAVES.carga) || tem.has(CHAVES.cargaAmpliada),
    mira: tem.has(CHAVES.mira),
    valsa: tem.has(CHAVES.valsa),
    artigos: tem.has(CHAVES_ARQ.artigos),
    runas: tem.has(CHAVES_ARQ.inscricao),
    mapas: tem.has(CHAVES_CART.mapas),
  };
}

// Fichas de cada recurso da Carga (mesmo cálculo do máximo que a recarga do sistema usa).
function fichasDaCarga(ator) {
  return [CHAVES.carga, CHAVES.cargaAmpliada]
    .map((c) => ator.items.find((i) => chaveDoItem(i) === c))
    .filter((i) => i?.system?.resource)
    .map((i) => ({
      nome: i.name,
      valor: i.system.resource.value ?? 0,
      max: game.system.api.documents.DhActiveEffect.effectSafeEval(Roll.replaceFormulaData(i.system.resource.max, ator.getRollData())),
    }));
}

/** Cria a classe da ficha. Só no init ou depois: game.system.api já existe (o sistema carrega antes). */
export function criarFichaAqua() {
  const Base = game.system.api.applications.sheets.actors.Character;
  // O id da ficha é "aqua-rpg.AquaCharacterSheet": não renomear a classe depois de publicada.
  class AquaCharacterSheet extends Base {
    static DEFAULT_OPTIONS = {
      classes: [MODULE_ID],
      actions: {
        aquaGerarOpcoes: AquaCharacterSheet.#gerarOpcoes,
        aquaRegraDeImpulso: AquaCharacterSheet.#regraDeImpulso,
        aquaImpulsoResolvido: AquaCharacterSheet.#impulsoResolvido,
        aquaValsa: AquaCharacterSheet.#valsa,
        aquaArtigo: AquaCharacterSheet.#artigo,
        aquaRuna: AquaCharacterSheet.#runa,
        aquaCriarMapas: AquaCharacterSheet.#criarMapas,
        aquaEntregarMapa: AquaCharacterSheet.#entregarMapa,
        aquaTirarMapa: AquaCharacterSheet.#tirarMapa,
      },
    };

    static PARTS = {
      ...Base.PARTS,
      aqua: { id: "aqua", scrollable: [".aqua-aba"], template: TEMPLATE_ABA },
    };

    static TABS = {
      ...Base.TABS,
      primary: { ...Base.TABS.primary, tabs: [...Base.TABS.primary.tabs, { id: "aqua", label: "AQUA.Ficha.Aba" }] },
    };

    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId !== "aqua") return context;
      const ator = this.document;
      const impulso = ator.getFlag(MODULE_ID, "impulso") ?? {};
      const blocos = blocosDaAba(ator.items.map(chaveDoItem));
      context.aqua = {
        editavel: this.isEditable,
        impulso: { texto: impulso.texto ?? "", usado: !!impulso.usadoNaSessao },
        impulsoResolvido: lerSetting(SETTINGS.impulsoResolvido),
        blocos,
        cargas: fichasDaCarga(ator),
        mira: !!ator.getFlag(MODULE_ID, "miraPaciente"),
        valsaArmada: valsaArmada(ator),
        artigos: blocos.artigos ? contextoArtigos(ator) : null,
        runas: blocos.runas ? contextoRunas(ator) : null,
        mapas: blocos.mapas ? contextoMapas(ator) : null,
      };
      return context;
    }

    static async #gerarOpcoes() {
      await gerarOpcoes(this.document);
    }

    static async #regraDeImpulso() {
      if (await regraDeImpulso(this.document)) this.render();
    }

    static async #impulsoResolvido() {
      if (await impulsoResolvido(this.document)) this.render();
    }

    static async #valsa(event) {
      if (await armarValsa(this.document, event)) this.render();
    }

    static async #artigo(_event, alvo) {
      if (await editarArtigo(this.document, Number(alvo.dataset.indice))) this.render();
    }

    static async #runa(_event, alvo) {
      await alternarRunaDoAtor(this.document, alvo.dataset.runa);
      // Redesenha também quando o limite recusa: o checkbox volta ao estado gravado.
      this.render();
    }

    static async #criarMapas() {
      if (await criarMapas(this.document)) this.render();
    }

    static async #entregarMapa() {
      if (await entregarMapa(this.document)) this.render();
    }

    static async #tirarMapa(_event, alvo) {
      if (await tirarMapa(this.document, alvo.dataset.ator)) this.render();
    }
  }
  return AquaCharacterSheet;
}

/** Registra a Ficha Aqua como padrão de personagem (D2). A do sistema continua escolhível em Configurar Ficha. */
export function registrarFicha() {
  foundry.documents.collections.Actors.registerSheet(MODULE_ID, criarFichaAqua(), {
    types: ["character"],
    makeDefault: true,
    label: "AQUA.Ficha.Rotulo",
  });
}
