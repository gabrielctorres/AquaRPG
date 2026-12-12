// Automação do Arqueólogo na 0.3.0. Formas conferidas em docs/referencias/sistema-formatos.md seção 11.
// Itens achados por flags["aqua-rpg"].chave e ações pelo _id = stableId("<chave do item>:acao:<slug>"), nunca pelo nome.
// Flags do ator: artigos = {temas: [..4], trocaUsadaNaSessao}, runas = [<slug>…], reinscricao = {runa} (Reinscrição
// Rúnica usada: runa null até trocar uma runa no bloco; depois, a runa trocada, cuja próxima ação sai sem PF).
import { MODULE_ID, stableId } from "./ids.js";
import { quandoIniciarSessao } from "./sessao.js";
import { armarEfeito, dadosEfeitoDeDano, efeitoArmado, registrarBonus } from "./bonus-de-ataque.js";
import { chaveDoItem, itemDaChave } from "./pistoleiro.js";
import { escapar } from "./content.js";

export const CHAVES = {
  artigos: "classe:arqueologo:recurso:artigos-de-pesquisa",
  inscricao: "subclasse:escriba-silvestre:fundacao:inscricao-runica",
  escritaViva: "subclasse:escriba-silvestre:especializacao:escrita-viva",
  runasSuperiores: "subclasse:escriba-silvestre:maestria:runas-superiores",
  reinscricao: "subclasse:escriba-silvestre:maestria:reinscricao-runica",
};
export const CHAVE_EFEITO_ELEMENTAL = `${CHAVES.inscricao}:efeito:elemental-armada`;
export const CHAVE_EFEITO_ESTRELA = `${CHAVES.runasSuperiores}:efeito:estrela-armada`;
// Efeito de texto da Fera (advantageSources), no próprio item da Inscrição Rúnica (data/foundry.json).
export const CHAVE_EFEITO_FERA = `${CHAVES.inscricao}:efeito:fera`;

// Runas na ordem do livro, com o rótulo em lang. Lua e Estrela só com Runas Superiores.
export const RUNAS = {
  fera: "AQUA.Runas.Fera",
  elemental: "AQUA.Runas.Elemental",
  natureza: "AQUA.Runas.Natureza",
  celestial: "AQUA.Runas.Celestial",
  lua: "AQUA.Runas.Lua",
  estrela: "AQUA.Runas.Estrela",
};
export const RUNAS_BASICAS = ["fera", "elemental", "natureza", "celestial"];
export const RUNAS_RARAS = ["lua", "estrela"];

// Ação de cada runa: <chave do item>:acao:<slug> -> runa. Fera e Lua não têm ação.
export const ACOES_DE_RUNA = {
  [`${CHAVES.inscricao}:acao:runa-elemental`]: "elemental",
  [`${CHAVES.inscricao}:acao:runa-natureza-pv`]: "natureza",
  [`${CHAVES.inscricao}:acao:runa-natureza-pf`]: "natureza",
  [`${CHAVES.inscricao}:acao:runa-celestial`]: "celestial",
  [`${CHAVES.runasSuperiores}:acao:runa-estrela`]: "estrela",
};
export const ACAO_REINSCREVER = `${CHAVES.reinscricao}:acao:reinscrever`;

// Fera (Q6: Astúcia = Acuidade): Agilidade, Acuidade ou Força.
export const ATRIBUTOS_DA_FERA = ["agility", "finesse", "strength"];

// ---------- Partes puras: Artigos de Pesquisa (AQ4) ----------

/** Um artigo por patamar alcançado (1 a 4). Patamar inválido conta como 1. */
export const numeroDeArtigos = (patamar) => Math.min(4, Math.max(1, Math.trunc(Number(patamar)) || 1));

/**
 * Escreve o tema de um artigo. Artigo vazio (ganho agora): livre. Trocar um tema já escrito: 1×/sessão.
 * @param {{temas?: string[], trocaUsadaNaSessao?: boolean}} artigos flag atual
 * @returns {{artigos?: object, troca?: boolean, erro?: string}} erro = chave de lang
 */
export function escreverTema(artigos, indice, tema, numero) {
  const texto = String(tema ?? "").trim();
  if (!Number.isInteger(indice) || indice < 0 || indice >= numero) return { erro: "AQUA.Artigos.Indice" };
  if (!texto) return { erro: "AQUA.Artigos.Vazio" };
  const temas = Array.from({ length: 4 }, (_, i) => String(artigos?.temas?.[i] ?? ""));
  const usada = !!artigos?.trocaUsadaNaSessao;
  const anterior = temas[indice].trim();
  if (anterior === texto) return { artigos: { temas, trocaUsadaNaSessao: usada }, troca: false };
  const troca = anterior !== "";
  if (troca && usada) return { erro: "AQUA.Artigos.TrocaUsada" };
  temas[indice] = texto;
  return { artigos: { temas, trocaUsadaNaSessao: usada || troca }, troca };
}

// ---------- Partes puras: Runas (ES2, ES4, ES6) ----------

/** Limite de runas pelas habilidades do ator: 1; 2 com Escrita Viva; 3 com Runas Superiores. */
export function limiteDeRunas(chaves) {
  const tem = new Set(chaves);
  if (!tem.has(CHAVES.inscricao)) return 0;
  if (tem.has(CHAVES.runasSuperiores)) return 3;
  return tem.has(CHAVES.escritaViva) ? 2 : 1;
}

/** Runas que o ator conhece: as quatro da Inscrição Rúnica; Lua e Estrela com Runas Superiores. */
export function runasDisponiveis(chaves) {
  const tem = new Set(chaves);
  if (!tem.has(CHAVES.inscricao)) return [];
  return tem.has(CHAVES.runasSuperiores) ? [...RUNAS_BASICAS, ...RUNAS_RARAS] : [...RUNAS_BASICAS];
}

/** Runas ativas válidas: conhecidas, sem repetir, dentro do limite (o que sobrou de antes não conta). */
export function runasValidas(runas, chaves) {
  const disponiveis = runasDisponiveis(chaves);
  const unicas = [...new Set(Array.isArray(runas) ? runas : [])].filter((r) => disponiveis.includes(r));
  return unicas.slice(0, limiteDeRunas(chaves));
}

/**
 * Liga ou desliga uma runa. Runas diferentes, até o limite.
 * @returns {{runas?: string[], erro?: string}} erro = chave de lang
 */
export function alternarRuna(runas, runa, chaves) {
  if (!runasDisponiveis(chaves).includes(runa)) return { erro: "AQUA.Runas.Indisponivel" };
  const atuais = runasValidas(runas, chaves);
  if (atuais.includes(runa)) return { runas: atuais.filter((r) => r !== runa) };
  if (atuais.length >= limiteDeRunas(chaves)) return { erro: "AQUA.Runas.Limite" };
  return { runas: [...atuais, runa] };
}

/** Runa da ação (pelo _id), ou null se a ação não é de runa. */
export function runaDaAcao(acaoId, id = stableId) {
  for (const [chave, runa] of Object.entries(ACOES_DE_RUNA)) if (id(chave) === acaoId) return runa;
  return null;
}

/** Fera: um passo de Vantagem em teste de Agilidade, Acuidade ou Força (Desvantagem + Vantagem = normal). */
export function vantagemDaFera(vantagem, atributo) {
  const atual = Number(vantagem) || 0;
  return ATRIBUTOS_DA_FERA.includes(atributo) ? Math.min(1, atual + 1) : atual;
}

/**
 * Reinscrição Rúnica: a runa ligada no bloco depois de usar a ação é a "trocada". Só a primeira conta; sem a ação
 * usada (estado null), ligar runa não muda nada.
 * @param {{runa: string|null}|null} estado flag reinscricao
 */
export function reinscricaoAoLigar(estado, runa) {
  if (!estado || estado.runa) return estado ?? null;
  return { runa };
}

/** A ação desta runa sai sem PF? Só a da runa trocada depois da Reinscrição. */
export const runaSemFadiga = (estado, runa) => !!runa && estado?.runa === runa;

/** A mensagem é a de um descanso (curto ou longo) do sistema (DhpDowntime.takeDowntime, sistema-formatos 9.3)? */
export const ehDescanso = (system) =>
  !!system?.actor && Array.isArray(system.moves) && system.moves.some((m) => /^(shortRest|longRest)\./.test(m?.movePath ?? ""));

/** Reinscrição Rúnica: desliga o custo de PF desta vez (o mesmo checkbox do diálogo de custo, 11.5). */
export function semFadiga(custos) {
  let mudou = false;
  for (const c of custos ?? []) {
    if (c.key === "stress" && c.enabled !== false) {
      c.enabled = false;
      mudou = true;
    }
  }
  return mudou;
}

/** Elemental: +1d8 no dano do ataque (molde Red Ooze Oil / Wings of Light, 11.3); o tipo é o do ataque. */
// Vale também em ataque de magia (ação de ataque com teste de Conjuração), como os ataques das cartas de domínio.
export const dadosEfeitoElemental = (nome, img, id = stableId) =>
  dadosEfeitoDeDano({ chave: CHAVE_EFEITO_ELEMENTAL, nome, img, dados: "1d8", comMagia: true }, id);

/** Estrela: +(Proficiência)d8 no próximo teste de Conjuração (molde Arcana-Touched, 11.3), número gravado ao armar. */
export function dadosEfeitoEstrela(nome, img, proficiencia, id = stableId) {
  const n = Math.max(1, Math.trunc(Number(proficiencia)) || 1);
  return {
    _id: id(CHAVE_EFEITO_ESTRELA),
    name: nome,
    img,
    type: "base",
    transfer: false,
    disabled: false,
    system: {
      changes: [{ key: "system.bonuses.roll.dice", type: "add", value: `${n}d8`, priority: null, phase: "initial" }],
      duration: { description: "" },
      conditionals: [{ type: "actionType", actionTypes: ["spellcast"], traits: [] }],
    },
    flags: { [MODULE_ID]: { chave: CHAVE_EFEITO_ESTRELA, dados: n } },
  };
}

// ---------- Foundry ----------

const chavesDoAtor = (ator) => ator?.items?.map(chaveDoItem) ?? [];
const loc = (k) => game.i18n.localize(k);

/** Patamar do personagem (getter do sistema, 11.6). Faixas de nível inválidas no setting contam como patamar 1. */
export function patamarDo(ator) {
  try {
    return ator.system.tier ?? 1;
  } catch {
    return 1;
  }
}

export const artigosDo = (ator) => ator.getFlag(MODULE_ID, "artigos") ?? {};
export const runasAtivasDo = (ator) => runasValidas(ator.getFlag(MODULE_ID, "runas"), chavesDoAtor(ator));
/** Estado da Reinscrição (null sem a habilidade ou sem a ação usada). */
export const reinscricaoDo = (ator) => (itemDaChave(ator, CHAVES.reinscricao) ? ator.getFlag(MODULE_ID, "reinscricao") ?? null : null);
export const elementalArmada = (ator) => efeitoArmado(ator, CHAVE_EFEITO_ELEMENTAL);
export const estrelaArmada = (ator) => ator?.effects?.get(stableId(CHAVE_EFEITO_ESTRELA))?.getFlag(MODULE_ID, "dados") ?? 0;

/** Dados do bloco Runas da aba Aqua. */
export function contextoRunas(ator) {
  const chaves = chavesDoAtor(ator);
  const ativas = runasAtivasDo(ator);
  const reinscricao = reinscricaoDo(ator);
  return {
    limite: limiteDeRunas(chaves),
    ativas: ativas.length,
    lista: runasDisponiveis(chaves).map((slug) => ({ slug, rotulo: RUNAS[slug], ativa: ativas.includes(slug) })),
    reinscricao: !!itemDaChave(ator, CHAVES.reinscricao),
    reinscricaoAguardando: !!reinscricao && !reinscricao.runa,
    reinscricaoRuna: reinscricao?.runa ? RUNAS[reinscricao.runa] : null,
    elemental: elementalArmada(ator),
    estrela: estrelaArmada(ator),
  };
}

/** Dados do bloco Artigos de Pesquisa da aba Aqua. */
export function contextoArtigos(ator) {
  const artigos = artigosDo(ator);
  const numero = numeroDeArtigos(patamarDo(ator));
  return {
    numero,
    trocaUsada: !!artigos.trocaUsadaNaSessao,
    lista: Array.from({ length: numero }, (_, i) => {
      const tema = String(artigos.temas?.[i] ?? "").trim();
      return { indice: i, numero: i + 1, tema, vazio: !tema };
    }),
  };
}

/** Botão do artigo: escreve (vazio) ou troca (1×/sessão) o tema. */
export async function editarArtigo(ator, indice) {
  const artigos = artigosDo(ator);
  const numero = numeroDeArtigos(patamarDo(ator));
  const atual = String(artigos.temas?.[indice] ?? "").trim();
  if (atual && artigos.trocaUsadaNaSessao) {
    ui.notifications.warn(loc("AQUA.Artigos.TrocaUsada"));
    return false;
  }
  const valor = escapar(atual).replace(/"/g, "&quot;");
  const dados = await foundry.applications.api.DialogV2.input({
    window: { title: loc(atual ? "AQUA.Artigos.Trocar" : "AQUA.Artigos.Escrever") },
    content: `<p>${loc(atual ? "AQUA.Artigos.TextoTroca" : "AQUA.Artigos.TextoNovo")}</p>`
      + `<input type="text" name="tema" value="${valor}" maxlength="80" autofocus>`,
    ok: { label: loc("AQUA.Artigos.Confirmar") },
  });
  if (!dados) return false;
  const r = escreverTema(artigos, indice, dados.tema, numero);
  if (r.erro) {
    ui.notifications.warn(loc(r.erro));
    return false;
  }
  await ator.setFlag(MODULE_ID, "artigos", r.artigos);
  return true;
}

/** Liga o texto de Vantagem da Fera (advantageSources) só com a runa Fera ativa. */
async function sincronizarFera(ator, runas) {
  const efeito = itemDaChave(ator, CHAVES.inscricao)?.effects?.get(stableId(CHAVE_EFEITO_FERA));
  const desligado = !runas.includes("fera");
  if (efeito && efeito.disabled !== desligado) await efeito.update({ disabled: desligado });
}

/** Clique numa runa do bloco: liga ou desliga, respeitando o limite. */
export async function alternarRunaDoAtor(ator, runa) {
  const r = alternarRuna(ator.getFlag(MODULE_ID, "runas"), runa, chavesDoAtor(ator));
  if (r.erro) {
    ui.notifications.warn(loc(r.erro));
    return false;
  }
  const antes = runasAtivasDo(ator);
  await ator.setFlag(MODULE_ID, "runas", r.runas);
  await sincronizarFera(ator, r.runas);
  // Runa ligada agora depois da Reinscrição: é a trocada.
  const estado = reinscricaoDo(ator);
  if (r.runas.includes(runa) && !antes.includes(runa)) {
    const novo = reinscricaoAoLigar(estado, runa);
    if (novo !== estado) await ator.setFlag(MODULE_ID, "reinscricao", novo);
  }
  return true;
}

const atorDaRolagem = (config) => config?.actor ?? (config?.source?.actor ? fromUuidSync(config.source.actor) : null);

export function registrarArqueologo() {
  registrarBonus(CHAVE_EFEITO_ELEMENTAL, { mantemSeErrar: true, comMagia: true });

  // Nova sessão: a troca de tema de artigo volta a valer.
  quandoIniciarSessao(async (ator) => {
    if (artigosDo(ator).trocaUsadaNaSessao) await ator.setFlag(MODULE_ID, "artigos.trocaUsadaNaSessao", false);
  });

  // Ações de runa: só com a runa ativa; a da runa trocada pela Reinscrição sai sem o PF (11.5).
  Hooks.on("daggerheart.preUseAction", (acao, config) => {
    try {
      const runa = runaDaAcao(acao?.id);
      const ator = acao?.actor;
      if (!runa || !ator) return;
      if (!runasAtivasDo(ator).includes(runa)) {
        ui.notifications.warn(game.i18n.format("AQUA.Runas.Inativa", { runa: loc(RUNAS[runa]) }));
        return false;
      }
      // Elemental já armada: armar de novo não acumula, então não cobra outro PF.
      if (runa === "elemental" && elementalArmada(ator)) {
        ui.notifications.warn(loc("AQUA.Runas.ElementalArmada"));
        return false;
      }
      if (runaSemFadiga(reinscricaoDo(ator), runa) && semFadiga(config.costs)) config.aquaReinscricao = true;
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  Hooks.on("daggerheart.postUseAction", async (acao, config) => {
    try {
      const ator = acao?.actor;
      if (!ator) return;
      if (acao.id === stableId(ACAO_REINSCREVER)) {
        await ator.setFlag(MODULE_ID, "reinscricao", { runa: null });
        ui.notifications.info(loc("AQUA.Runas.ReinscricaoPronta"));
        return;
      }
      const runa = runaDaAcao(acao.id);
      if (!runa) return;
      if (config?.aquaReinscricao) await ator.setFlag(MODULE_ID, "reinscricao", null);
      if (runa === "elemental") await armarEfeito(ator, dadosEfeitoElemental(acao.name, acao.img));
      else if (runa === "estrela") {
        const dados = dadosEfeitoEstrela(acao.name, acao.img, ator.system.proficiency);
        // Armar de novo troca o número de dados pela Proficiência atual, sem acumular.
        if (ator.effects.get(dados._id)) await ator.deleteEmbeddedDocuments("ActiveEffect", [dados._id]);
        await armarEfeito(ator, dados);
      }
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  // Descanso (curto ou longo): a Reinscrição não usada se perde. Só no cliente de quem descansou.
  Hooks.on("createChatMessage", async (msg) => {
    try {
      if (!msg.isAuthor || !ehDescanso(msg.system)) return;
      const ator = await fromUuid(msg.system.actor);
      if (ator?.getFlag(MODULE_ID, "reinscricao")) await ator.setFlag(MODULE_ID, "reinscricao", null);
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  // Fera (11.2): não há efeito oficial de Vantagem. Antes do diálogo, soma um passo de Vantagem; o jogador ainda pode
  // desmarcar. Vale para qualquer teste de dualidade com esses atributos (o livro não exclui ataques).
  Hooks.on("daggerheart.preRollDuality", (config) => {
    try {
      const ator = atorDaRolagem(config);
      if (!config?.roll || !ator || !runasAtivasDo(ator).includes("fera")) return;
      config.roll.advantage = vantagemDaFera(config.roll.advantage, config.roll.trait);
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });

  // Estrela: o teste de Conjuração que usou o bônus o consome (11.3).
  Hooks.on("daggerheart.postRollDuality", (config) => {
    const bonus = config?.bonusEffects?.[stableId(CHAVE_EFEITO_ESTRELA)];
    if (!bonus?.selected) return;
    const efeito = bonus.origEffect ?? atorDaRolagem(config)?.effects?.get(bonus.id);
    efeito?.delete().catch((erro) => console.error(`${MODULE_ID} |`, erro));
  });
}
