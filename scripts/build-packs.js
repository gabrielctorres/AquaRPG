// Roda no Foundry (só o mestre): registra o domínio do módulo no Homebrew do sistema e recria os
// compêndios a partir de data/. APIs conferidas em docs/referencias/sistema-formatos.md (3 e 5) e
// docs/referencias/foundry-core.md.
import { MODULE_ID } from "./ids.js";
import { ErroAqua } from "./erros.js";
import { ARQUIVOS_DE_DADOS, PACKS, construirPacotes, dominioHomebrew, tipoDoPack } from "./content.js";

const SISTEMA = "daggerheart";
const SETTING_HOMEBREW = "Homebrew";

// Mensagem ao usuário: erro do módulo pela chave de lang; erro de fora (rede, Foundry) como veio.
const textoDoErro = (erro) => (erro instanceof ErroAqua ? game.i18n.format(erro.chave, erro.dados) : erro.message);

/** Lê os arquivos de data/ servidos pelo Foundry. */
export async function carregarDados() {
  const entradas = await Promise.all(
    Object.entries(ARQUIVOS_DE_DADOS).map(async ([nome, rel]) => {
      const url = foundry.utils.getRoute(`modules/${MODULE_ID}/${rel}`);
      return [nome, await foundry.utils.fetchJsonWithTimeout(url)];
    }),
  );
  return Object.fromEntries(entradas);
}

/** Campos que comparamos para saber se o domínio no Homebrew está atualizado. */
const CAMPOS_DOMINIO = ["id", "label", "src", "description", "color", "invertText"];

/**
 * Garante os domínios do módulo no setting daggerheart.Homebrew (campo domains).
 * Só o mestre grava; devolve os ids gravados (vazio se já estava tudo certo).
 */
export async function registrarDominios(dominios) {
  if (!game.user.isGM) return [];
  const atual = game.settings.get(SISTEMA, SETTING_HOMEBREW);
  const data = atual?.toObject ? atual.toObject() : foundry.utils.deepClone(atual ?? {});
  data.domains ??= {};
  const mudou = dominios.filter((d) => CAMPOS_DOMINIO.some((c) => (data.domains[d.id]?.[c] ?? (c === "invertText" ? false : undefined)) !== d[c]));
  if (!mudou.length) return [];
  for (const d of mudou) data.domains[d.id] = { ...(data.domains[d.id] ?? {}), ...d };
  await game.settings.set(SISTEMA, SETTING_HOMEBREW, data);
  return mudou.map((d) => d.id);
}

/** Registro no ready, para mundos que só instalaram o módulo (sem rodar buildPacks). */
export async function registrarDominiosNoReady() {
  if (!game.user.isGM) return;
  try {
    const { flagelo, foundry: cfg } = await carregarDados();
    const ids = await registrarDominios([dominioHomebrew(flagelo, cfg)]);
    if (ids.length) ui.notifications.info(game.i18n.format("AQUA.Dominio.Registrado", { ids: ids.join(", ") }));
  } catch (erro) {
    console.error(`${MODULE_ID} |`, erro);
    ui.notifications.error(game.i18n.localize("AQUA.Dominio.Falhou"));
  }
}

// Cria as pastas por profundidade: o pai precisa existir antes do filho.
async function criarPastas(pack, pastas) {
  const criadas = new Set();
  let resto = [...pastas];
  while (resto.length) {
    const prontas = resto.filter((p) => p.folder === null || criadas.has(p.folder));
    if (!prontas.length) throw new ErroAqua("AQUA.Erro.PastaSemPai", { pack: pack.collection });
    await Folder.createDocuments(prontas, { pack: pack.collection, keepId: true });
    prontas.forEach((p) => criadas.add(p._id));
    resto = resto.filter((p) => !criadas.has(p._id));
  }
}

// Classe de documento do pack (Item ou RollTable), pelo global do Foundry.
const CLASSES = { Item: () => Item, RollTable: () => RollTable };

async function recriarPack(nome, { pastas, itens }) {
  const Documento = CLASSES[tipoDoPack(nome)]();
  const pack = game.packs.get(`${MODULE_ID}.${nome}`);
  if (!pack) throw new ErroAqua("AQUA.Build.PackAusente", { pack: `${MODULE_ID}.${nome}` });
  if (pack.locked) await pack.configure({ locked: false });
  try {
    const ids = (await pack.getIndex()).map((i) => i._id);
    if (ids.length) await Documento.deleteDocuments(ids, { pack: pack.collection });
    const pastasAntigas = pack.folders.map((f) => f.id);
    if (pastasAntigas.length) await Folder.deleteDocuments(pastasAntigas, { pack: pack.collection });
    await criarPastas(pack, pastas);
    await Documento.createDocuments(itens, { pack: pack.collection, keepId: true });
  } finally {
    await pack.configure({ locked: true });
  }
  return itens.length;
}

/** Recria os compêndios do módulo (itens e tabelas). Uso: game.modules.get("aqua-rpg").api.buildPacks() */
export async function buildPacks() {
  if (!game.user.isGM) {
    ui.notifications.error(game.i18n.localize("AQUA.Build.SoMestre"));
    return false;
  }
  ui.notifications.info(game.i18n.localize("AQUA.Build.Inicio"));
  try {
    const dados = await carregarDados();
    const { pacotes, dominios } = construirPacotes(dados);
    // Confere todos antes de apagar qualquer um: falhar no meio deixaria compêndios vazios.
    for (const nome of Object.values(PACKS)) {
      if (!game.packs.get(`${MODULE_ID}.${nome}`)) throw new ErroAqua("AQUA.Build.PackAusente", { pack: `${MODULE_ID}.${nome}` });
    }
    // O domínio precisa estar no Homebrew antes de criar as cartas (system.domain é validado contra ele).
    await registrarDominios(dominios);
    let total = 0;
    for (const nome of Object.values(PACKS)) total += await recriarPack(nome, pacotes[nome]);
    ui.notifications.info(game.i18n.format("AQUA.Build.Concluido", { total }));
    return true;
  } catch (erro) {
    console.error(`${MODULE_ID} |`, erro);
    ui.notifications.error(game.i18n.format("AQUA.Build.Falhou", { erro: textoDoErro(erro) }));
    return false;
  }
}
