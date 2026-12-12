// Automação do Cartógrafo na 0.4.0. Formas conferidas em docs/referencias/sistema-formatos.md seção 13.
// Itens achados por flags["aqua-rpg"].chave e ações pelo _id = stableId("<chave do item>:acao:<slug>"), nunca pelo nome.
// Flag do ator: mapas = {total, portadores: [actorId…]}. "Criar mapas" vale 1× por descanso longo (Q14): o uso deixa no
// ator uma sentinela de duração longRest (o mesmo efeito da sentinela de sessão, scripts/sessao.js) que o descanso longo
// do sistema apaga (13.5). Enquanto ela existir, o botão fica travado.
// As quantidades (mapas e zonas) são roladas com o Roll do core e mostradas no chat (13.2): o sistema não soma a
// Conjuração numa rolagem só de dados, e o módulo não mexe na rolagem dele.
import { MODULE_ID, stableId } from "./ids.js";
import { dadosSentinela, ehSentinela } from "./sessao.js";
import { chaveDoItem, itemDaChave } from "./pistoleiro.js";
import { escapar } from "./content.js";

export const CHAVES = {
  mapas: "classe:cartografo:recurso:mapas-arcanos",
  redesenho: "subclasse:construtor-de-mundos:fundacao:redesenho-topografico",
  redesenhoMaior: "subclasse:construtor-de-mundos:maestria:redesenho-maior",
};
export const ACAO_CRIAR_ZONAS = `${CHAVES.redesenho}:acao:criar-zonas`;
export const CHAVE_SENTINELA_MAPAS = "mapas";

// Fórmulas do livro (p. 12–13); @cast = modificador de Conjuração do personagem (rollData.cast, 13.2).
export const FORMULA_MAPAS = "1d4 + @cast";
export const FORMULA_ZONAS = "1d6 + @cast";
export const FORMULA_ZONAS_MAIOR = "1d12 + @cast";

// ---------- Partes puras ----------

/** Redesenho Topográfico: 1d6 + Conjuração; 1d12 + Conjuração com Redesenho Maior. */
export const formulaDoRedesenho = (chaves) => (new Set(chaves).has(CHAVES.redesenhoMaior) ? FORMULA_ZONAS_MAIOR : FORMULA_ZONAS);

/** Mapas novos: o total rolado (nunca negativo) e nenhum portador. Os anteriores desaparecem. */
export const novosMapas = (total) => ({ total: Math.max(0, Math.trunc(Number(total)) || 0), portadores: [] });

/** Flag lida com segurança: total inteiro ≥ 0 e portadores únicos, sem passar do total. */
export function mapasValidos(mapas) {
  const total = Math.max(0, Math.trunc(Number(mapas?.total)) || 0);
  const portadores = [...new Set(Array.isArray(mapas?.portadores) ? mapas.portadores.filter((p) => typeof p === "string" && p) : [])];
  return { total, portadores: portadores.slice(0, total) };
}

/**
 * Entrega um mapa a um ator (um mapa por portador, até o total).
 * @returns {{mapas?: object, erro?: string}} erro = chave de lang
 */
export function adicionarPortador(mapas, atorId) {
  const atual = mapasValidos(mapas);
  if (!atorId) return { erro: "AQUA.Mapas.SemAtor" };
  if (atual.total === 0) return { erro: "AQUA.Mapas.SemMapas" };
  if (atual.portadores.includes(atorId)) return { erro: "AQUA.Mapas.JaPortador" };
  if (atual.portadores.length >= atual.total) return { erro: "AQUA.Mapas.Limite" };
  return { mapas: { ...atual, portadores: [...atual.portadores, atorId] } };
}

/** Tira o mapa de um portador (o mapa desaparece, como na Salvaguarda Ley). */
export function removerPortador(mapas, atorId) {
  const atual = mapasValidos(mapas);
  return { ...atual, portadores: atual.portadores.filter((p) => p !== atorId) };
}

/** A ação usada é a Criar Zonas do Redesenho Topográfico? */
export const ehCriarZonas = (acaoId, id = stableId) => !!acaoId && acaoId === id(ACAO_CRIAR_ZONAS);

// ---------- Foundry ----------

const loc = (k) => game.i18n.localize(k);
const chavesDoAtor = (ator) => ator?.items?.map(chaveDoItem) ?? [];

export const mapasDo = (ator) => mapasValidos(ator.getFlag(MODULE_ID, "mapas"));
/** Mapas já criados neste descanso longo: a sentinela ainda está no ator. */
export const mapasUsados = (ator) => !!ator?.effects?.some((e) => ehSentinela(e, CHAVE_SENTINELA_MAPAS));

/** Dados do bloco Mapas Arcanos da aba Aqua. */
export function contextoMapas(ator) {
  const mapas = mapasDo(ator);
  return {
    total: mapas.total,
    livres: mapas.total - mapas.portadores.length,
    usados: mapasUsados(ator),
    portadores: mapas.portadores.map((id) => ({ id, nome: game.actors.get(id)?.name ?? loc("AQUA.Mapas.AtorAusente") })),
  };
}

// Rola a fórmula com os dados do ator e mostra no chat; devolve a rolagem.
async function rolarNoChat(ator, formula, titulo, texto) {
  const rolagem = await new Roll(formula, ator.getRollData()).evaluate();
  await rolagem.toMessage({
    speaker: ChatMessage.getSpeaker({ actor: ator }),
    flavor: `<strong>${escapar(titulo)}</strong><br>${escapar(texto)}`,
  });
  return rolagem;
}

// Atores com "Criar mapas" em andamento neste cliente: o segundo clique chega antes de a sentinela existir.
const criandoMapas = new Set();

/**
 * Botão Criar mapas: trava, rola 1d4 + Conjuração, troca os mapas anteriores e fica travado até o descanso longo.
 * A trava vem antes de qualquer await: em memória (dois cliques no mesmo cliente) e a sentinela criada antes de rolar
 * (outros clientes e ficha reaberta). Se a rolagem ou a gravação falhar, a sentinela sai e o botão volta.
 */
export async function criarMapas(ator) {
  if (!itemDaChave(ator, CHAVES.mapas)) return false;
  const chave = ator.uuid ?? ator.id;
  if (criandoMapas.has(chave) || mapasUsados(ator)) {
    ui.notifications.warn(loc("AQUA.Mapas.JaCriados"));
    return false;
  }
  criandoMapas.add(chave);
  const sentinela = dadosSentinela(loc("AQUA.Mapas.Sentinela"), stableId, { chave: CHAVE_SENTINELA_MAPAS, duracao: "longRest" });
  let criouSentinela = false;
  try {
    if (!ator.effects.get(sentinela._id)) {
      await ator.createEmbeddedDocuments("ActiveEffect", [sentinela], { keepId: true });
      criouSentinela = true;
    }
    const rolagem = await rolarNoChat(ator, FORMULA_MAPAS, loc("AQUA.Mapas.Titulo"), loc("AQUA.Mapas.Chat"));
    await ator.setFlag(MODULE_ID, "mapas", novosMapas(rolagem.total));
    return true;
  } catch (erro) {
    console.error(`${MODULE_ID} |`, erro);
    if (criouSentinela && ator.effects.get(sentinela._id)) {
      await ator.deleteEmbeddedDocuments("ActiveEffect", [sentinela._id]).catch((e) => console.error(`${MODULE_ID} |`, e));
    }
    return false;
  } finally {
    criandoMapas.delete(chave);
  }
}

/** Botão Entregar mapa: escolhe um ator do mundo (visível para o usuário) que ainda não tem mapa. */
export async function entregarMapa(ator) {
  const mapas = mapasDo(ator);
  const candidatos = game.actors
    .filter((a) => a.visible && !mapas.portadores.includes(a.id))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (!candidatos.length) {
    ui.notifications.warn(loc("AQUA.Mapas.SemCandidatos"));
    return false;
  }
  const opcoes = candidatos.map((a) => `<option value="${a.id}">${escapar(a.name)}</option>`).join("");
  const dados = await foundry.applications.api.DialogV2.input({
    window: { title: loc("AQUA.Mapas.Entregar") },
    content: `<p>${loc("AQUA.Mapas.EscolhaPortador")}</p><select name="portador">${opcoes}</select>`,
    ok: { label: loc("AQUA.Mapas.Confirmar") },
  });
  if (!dados) return false;
  const r = adicionarPortador(mapas, dados.portador);
  if (r.erro) {
    ui.notifications.warn(loc(r.erro));
    return false;
  }
  await ator.setFlag(MODULE_ID, "mapas", r.mapas);
  return true;
}

/** Botão de tirar o mapa de um portador. */
export async function tirarMapa(ator, atorId) {
  await ator.setFlag(MODULE_ID, "mapas", removerPortador(ator.getFlag(MODULE_ID, "mapas"), atorId));
  return true;
}

export function registrarCartografo() {
  // Redesenho Topográfico: a ação Criar Zonas não rola nada no sistema; o módulo rola a quantidade e mostra no chat.
  // Só no cliente de quem usou a ação.
  Hooks.on("daggerheart.postUseAction", async (acao) => {
    try {
      const ator = acao?.actor;
      if (!ator || !ehCriarZonas(acao.id) || !ator.isOwner) return;
      await rolarNoChat(ator, formulaDoRedesenho(chavesDoAtor(ator)), acao.item?.name ?? loc("AQUA.Redesenho.Titulo"), loc("AQUA.Redesenho.Chat"));
    } catch (erro) {
      console.error(`${MODULE_ID} |`, erro);
    }
  });
}
