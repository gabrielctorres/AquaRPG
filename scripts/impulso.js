// Impulso (C3 a C6): guardado em flags["aqua-rpg"].impulso = {texto, usadoNaSessao, resolvidos} do ator.
// Regra de Impulso, p. 27: uma vez por sessão, um benefício; o mestre decide se a decisão vale (decisão C5).
import { MODULE_ID, stableId } from "./ids.js";
import { PACKS, escapar } from "./content.js";
import { quandoIniciarSessao } from "./sessao.js";

export const CHAVES_TABELAS = ["tabela:impulso:a", "tabela:impulso:b", "tabela:impulso:c"];
// Os três benefícios da Regra de Impulso, na ordem do livro, com a chave do rótulo.
export const BENEFICIOS = {
  esperanca: "AQUA.Impulso.Beneficio.Esperanca",
  fadiga: "AQUA.Impulso.Beneficio.Fadiga",
  aliado: "AQUA.Impulso.Beneficio.Aliado",
};

// ---------- Partes puras ----------

/** Texto de um resultado de tabela (HTML) sem as tags. */
export const semHtml = (s) => String(s ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

/** "Quero … No momento, … Mas …": a frase do exemplo do livro (p. 26). */
export const comporImpulso = (partes) => partes.map(({ prefixo, texto }) => `${prefixo} ${texto}`).join(" ");

/**
 * Chave e id da Experiência criada pelo Impulso Resolvido (C6). A chave fica na flag (impulso.resolvidos);
 * o id é stableId(chave), nunca aleatório. Pula números cujo id já esteja nas experiências do ator.
 */
export function proximaExperiencia(resolvidos = [], experiencias = {}, id = stableId) {
  for (let n = resolvidos.length + 1; ; n++) {
    const chave = `impulso:experiencia:${n}`;
    if (resolvidos.includes(chave) || experiencias[id(chave)]) continue;
    return { chave, id: id(chave) };
  }
}

/** Atualização do ator para o Impulso Resolvido: Experiência +2, campo limpo e chave guardada. */
export function atualizacaoImpulsoResolvido(impulso, experiencias, nome, id = stableId) {
  const resolvidos = impulso?.resolvidos ?? [];
  const nova = proximaExperiencia(resolvidos, experiencias, id);
  return {
    [`system.experiences.${nova.id}`]: { name: nome, value: 2, description: "", core: false },
    [`flags.${MODULE_ID}.impulso.texto`]: "",
    [`flags.${MODULE_ID}.impulso.resolvidos`]: [...resolvidos, nova.chave],
  };
}

// ---------- Foundry ----------

const impulsoDo = (ator) => ator.getFlag(MODULE_ID, "impulso") ?? {};
const loc = (k) => game.i18n.localize(k);

function mensagem(ator, titulo, corpo) {
  return ChatMessage.implementation.create({
    speaker: ChatMessage.implementation.getSpeaker({ actor: ator }),
    content: `<div class="aqua-rpg aqua-chat"><p><strong>${escapar(titulo)}</strong></p>${corpo}</div>`,
  });
}

/** C4: rola as tabelas A, B e C do compêndio e mostra uma opção de Impulso no chat. */
export async function gerarOpcoes(ator) {
  const pack = game.packs.get(`${MODULE_ID}.${PACKS.tabelas}`);
  const tabelas = pack ? await Promise.all(CHAVES_TABELAS.map((c) => pack.getDocument(stableId(c)))) : [];
  if (tabelas.length !== CHAVES_TABELAS.length || tabelas.some((t) => !t)) {
    ui.notifications.error(loc("AQUA.Impulso.SemTabelas"));
    return null;
  }
  const partes = [];
  for (const tabela of tabelas) {
    const { roll, results } = await tabela.roll();
    partes.push({ prefixo: tabela.getFlag(MODULE_ID, "prefixo"), texto: semHtml(results[0]?.description), total: roll.total });
  }
  const [a, b, c] = partes.map((p) => p.total);
  const dados = game.i18n.format("AQUA.Impulso.Dados", { a, b, c });
  return mensagem(ator, loc("AQUA.Impulso.Opcao"), `<p>${escapar(comporImpulso(partes))}</p><p class="aqua-nota">${escapar(dados)}</p>`);
}

async function escolherAliado(ator) {
  const aliados = game.actors.filter((a) => a.type === "character" && a.id !== ator.id).sort((a, b) => a.name.localeCompare(b.name));
  if (!aliados.length) {
    ui.notifications.warn(loc("AQUA.Impulso.SemAliados"));
    return null;
  }
  const opcoes = aliados.map((a) => `<option value="${a.id}">${escapar(a.name)}</option>`).join("");
  const id = await foundry.applications.api.DialogV2.wait({
    window: { title: loc("AQUA.Impulso.Aliado.Titulo") },
    content: `<label>${loc("AQUA.Impulso.Aliado.Rotulo")} <select name="aliado">${opcoes}</select></label>`,
    buttons: [{ action: "ok", label: loc("AQUA.Impulso.Aliado.Confirmar"), default: true, callback: (_e, botao) => botao.form.elements.aliado.value }],
  });
  return id ? game.actors.get(id) : null;
}

/** C5: Regra de Impulso. Aplica o benefício escolhido e marca "usado nesta sessão". */
export async function regraDeImpulso(ator) {
  if (impulsoDo(ator).usadoNaSessao) {
    ui.notifications.warn(loc("AQUA.Impulso.JaUsado"));
    return false;
  }
  const escolha = await foundry.applications.api.DialogV2.wait({
    window: { title: loc("AQUA.Impulso.Regra.Titulo") },
    position: { width: 520 },
    content: `<p>${loc("AQUA.Impulso.Regra.Texto")}</p>`,
    buttons: Object.entries(BENEFICIOS).map(([action, rotulo]) => ({ action, label: loc(rotulo) })),
  });
  if (!Object.hasOwn(BENEFICIOS, escolha)) return false;
  let texto = loc(BENEFICIOS[escolha]);
  if (escolha === "esperanca") await ator.modifyResource([{ key: "hope", value: 1 }]);
  else if (escolha === "fadiga") await ator.modifyResource([{ key: "stress", value: -1 }]);
  else {
    const aliado = await escolherAliado(ator);
    if (!aliado) return false;
    // modifyResource de um ator que não é seu vai pelo mestre (emitGMUpdate do sistema).
    await aliado.modifyResource([{ key: "hope", value: 1 }]);
    texto = game.i18n.format("AQUA.Impulso.Beneficio.AliadoNome", { nome: aliado.name });
  }
  await ator.setFlag(MODULE_ID, "impulso.usadoNaSessao", true);
  await mensagem(ator, loc("AQUA.Impulso.Regra.Titulo"), `<p>${escapar(texto)}</p><p class="aqua-nota">${loc("AQUA.Impulso.Regra.Mestre")}</p>`);
  return true;
}

/** C6 (setting Impulso Resolvido): o Impulso antigo vira Experiência +2 e o campo fica livre para o novo. */
export async function impulsoResolvido(ator) {
  const impulso = impulsoDo(ator);
  const texto = (impulso.texto ?? "").trim();
  if (!texto) {
    ui.notifications.warn(loc("AQUA.Impulso.Vazio"));
    return false;
  }
  const dados = await foundry.applications.api.DialogV2.input({
    window: { title: loc("AQUA.Impulso.Resolvido.Titulo") },
    content: `<p>${loc("AQUA.Impulso.Resolvido.Texto")}</p><textarea name="experiencia" rows="3">${escapar(texto)}</textarea>`,
    ok: { label: loc("AQUA.Impulso.Resolvido.Confirmar") },
  });
  const nome = String(dados?.experiencia ?? "").trim();
  if (!nome) return false;
  await ator.update(atualizacaoImpulsoResolvido(impulso, ator.system.experiences ?? {}, nome));
  return true;
}

export function registrarImpulso() {
  // Nova sessão: a Regra de Impulso volta a valer.
  quandoIniciarSessao(async (ator) => {
    if (impulsoDo(ator).usadoNaSessao) await ator.setFlag(MODULE_ID, "impulso.usadoNaSessao", false);
  });
}
