// Funções PURAS: dados de data/*.json -> dados de documentos do Foundry no formato do SRD do
// Daggerheart 2.12.4 (docs/referencias/sistema-formatos.md). Roda no Foundry e no Node (testes).
import { MODULE_ID, criarRegistro } from "./ids.js";
import { ErroAqua } from "./erros.js";

export const PACKS = {
  classes: "aqua-classes",
  subclasses: "aqua-subclasses",
  dominios: "aqua-dominios",
  ancestralidades: "aqua-ancestralidades",
  comunidades: "aqua-comunidades",
  tabelas: "aqua-tabelas",
};

/** Tipo de documento de cada pack (o padrão é Item). Também é o type das pastas do pack. */
export const TIPO_DO_PACK = { [PACKS.tabelas]: "RollTable" };
export const tipoDoPack = (pack) => TIPO_DO_PACK[pack] ?? "Item";

/** Arquivos que construirPacotes precisa, caminho relativo à raiz do módulo. */
export const ARQUIVOS_DE_DADOS = {
  pistoleiro: "data/classes/pistoleiro.json",
  arqueologo: "data/classes/arqueologo.json",
  cartografo: "data/classes/cartografo.json",
  flagelo: "data/dominios/flagelo.json",
  inovacao: "data/dominios/inovacao.json",
  ancestralidades: "data/ancestralidades.json",
  comunidades: "data/comunidades.json",
  foundry: "data/foundry.json",
  impulso: "data/impulso.json",
};

/** Classes do módulo, na ordem dos compêndios (chaves de ARQUIVOS_DE_DADOS). */
export const CLASSES = ["pistoleiro", "arqueologo", "cartografo"];

/** Domínios do módulo, na ordem dos compêndios e do Homebrew (chaves de ARQUIVOS_DE_DADOS). */
export const DOMINIOS = ["flagelo", "inovacao"];

export const uuidNoPack = (pack, id) => `Compendium.${MODULE_ID}.${pack}.Item.${id}`;

export const escapar = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Texto neutro (string com \n ou lista de parágrafos; "• " abre item de lista) -> HTML. */
export function html(texto) {
  const linhas = (Array.isArray(texto) ? texto : [texto])
    .flatMap((t) => String(t ?? "").split("\n"))
    .map((l) => l.trim())
    .filter(Boolean);
  let out = "";
  let lista = [];
  const fecharLista = () => {
    if (lista.length) out += `<ul>${lista.map((l) => `<li><p>${escapar(l)}</p></li>`).join("")}</ul>`;
    lista = [];
  };
  for (const l of linhas) {
    if (l.startsWith("• ")) lista.push(l.slice(2));
    else {
      fecharLista();
      out += `<p>${escapar(l)}</p>`;
    }
  }
  fecharLista();
  return out;
}

/** Entradas do Homebrew de todos os domínios do módulo, na ordem de DOMINIOS. */
export const dominiosDoModulo = (dados) => DOMINIOS.map((d) => dominioHomebrew(dados[d], dados.foundry));

/** Entrada do setting daggerheart.Homebrew (campo domains) para um domínio do módulo. */
export function dominioHomebrew(dominio, foundry) {
  const cfg = foundry.dominios[dominio.slug];
  if (!cfg) throw new ErroAqua("AQUA.Erro.DominioSemConfig", { dominio: dominio.slug });
  return {
    id: cfg.id,
    label: dominio.nome,
    src: cfg.src,
    description: html(dominio.descricao),
    color: cfg.color,
    invertText: !!cfg.invertText,
  };
}

// Formas copiadas do SRD (sistema-formatos.md 1.4, 1.5, 1.7, 1.8).
const usosVazios = () => ({ value: null, max: "", recovery: null, consumeOnSuccess: false });

// Dano principal (Elemental Breath / Throw Target, 7.1) e recursos com quantia fixa (Enrapture 7.2, Gore and Glory 7.5).
// Dado fixo (NdX sem Proficiência): multiplicador "flat" e quantidade N (Wild Flame, 13.6). Dano direto: direct.
function danoDoSrd(dano) {
  const p = dano.principal;
  const main = p
    ? {
        resultBased: false,
        value: { custom: { enabled: false, formula: "" }, multiplier: p.multiplicador ?? "prof", dice: p.dados, bonus: p.bonus ?? null, flatMultiplier: p.quantidade ?? 1 },
        applyTo: "hitPoints",
        type: dano.principal.tipo ?? [],
        base: false,
        valueAlt: null,
        includeBase: false,
        direct: !!p.direto,
        fullRestore: false,
        itemId: null,
      }
    : null;
  const resources = Object.fromEntries(
    Object.entries(dano.recursos ?? {}).map(([recurso, formula]) => [
      recurso,
      {
        value: { custom: { enabled: true, formula }, multiplier: "prof", flatMultiplier: 1, dice: "d6", bonus: null },
        applyTo: recurso,
        base: false,
        resultBased: false,
        valueAlt: null,
        fullRestore: false,
        itemId: null,
      },
    ]),
  );
  return { main, resources };
}

// Teste com Dificuldade fixa: Mysterious Mist (Book of Tyfar), spellcast 13 (13.6).
const rolagemDoSrd = (r) => ({
  type: r?.tipo ?? null,
  trait: r?.atributo ?? null,
  difficulty: r?.dificuldade ?? null,
  bonus: null,
  advState: "neutral",
  diceRolling: { multiplier: "prof", flatMultiplier: 1, dice: "d6", compare: null, treshold: null },
  useDefault: false,
});

function acaoDoSrd(id, ac, { itemId, img, efeitoPorSlug, chave, nomeItem }) {
  const efeitos = (ac.efeitos ?? []).map((s) => {
    if (!efeitoPorSlug[s]) throw new ErroAqua("AQUA.Erro.EfeitoInexistente", { chave, acao: ac.slug, efeito: s });
    return { _id: efeitoPorSlug[s], onSave: false };
  });
  const porTipo = {};
  if (["attack", "damage", "healing"].includes(ac.tipo)) porTipo.damage = danoDoSrd(ac.dano ?? {});
  if (ac.tipo === "attack" || ac.tipo === "healing") porTipo.roll = rolagemDoSrd(ac.rolagem);
  // Teste de Reação do alvo (Night Terror, 13.1): damageMod "none" zera o dano em quem passa.
  if (ac.tipo === "attack") {
    const r = ac.resistencia;
    porTipo.save = { trait: r?.atributo ?? null, difficulty: r?.dificuldade ?? null, damageMod: r?.dano ?? "none" };
  }
  // Emanação a partir de você (Shadowbind, Conjure Swarm, 7.3).
  const areas = ac.area ? [{ name: nomeItem, type: "placed", shape: "emanation", size: ac.area, effects: [], hasHole: false }] : [];
  return {
    ...porTipo,
    type: ac.tipo,
    _id: id,
    systemPath: "actions",
    // Descrição da ação, como em Enrapture e Bone-Touched; vazia quando o texto do item basta.
    description: ac.descricao ? html(ac.descricao) : "",
    chatDisplay: true,
    actionType: ac.momento,
    // Custo escalável (o jogador escolhe quantos): Steal Fear, passo 1.
    cost: (ac.custo ?? []).map((c) => ({
      scalable: !!c.escalavel,
      key: c.chave,
      value: c.valor,
      step: c.escalavel ? 1 : null,
      itemId: c.chave === "resource" ? itemId : null,
      consumeOnSuccess: false,
    })),
    uses: ac.usos ? { value: null, max: ac.usos.max, recovery: ac.usos.recovery, consumeOnSuccess: false } : usosVazios(),
    effects: efeitos,
    target: { type: ac.alvo?.tipo ?? "any", amount: ac.alvo?.quantidade ?? null },
    name: ac.nome,
    img,
    range: ac.alcance ?? "",
    baseAction: false,
    originItem: { type: "itemCollection" },
    triggers: [],
    areas,
  };
}

// damageReduction (Rune Ward, 13.6) não tem key, pede priority 0 e o valor é objeto {label, value, costs}.
const mudancasDoSrd = (e) =>
  (e.mudancas ?? []).map((m) =>
    m.type === "damageReduction"
      ? { type: m.type, phase: "initial", priority: 0, value: m.value }
      : { key: m.key, type: m.type, value: m.value, priority: null, phase: "initial" },
  );

function efeitoDoSrd(id, e, img) {
  const base = {
    name: e.nome,
    type: "base",
    _id: id,
    img,
    description: "",
    // Efeito situacional que o jogador liga (Scorpion's Poise, 7.4).
    disabled: !!e.desativado,
    tint: "#ffffff",
    showIcon: 1,
    folder: null,
    flags: {},
    duration: { value: null, units: "seconds", expiry: null, expired: false },
  };
  if (e.transfer) {
    // Efeito passivo no dono (Scales, *-Touched).
    return {
      ...base,
      transfer: true,
      statuses: [],
      start: null,
      system: {
        changes: mudancasDoSrd(e),
        duration: { description: "" },
        rangeDependence: null,
        stacking: null,
        targetDispositions: [],
        conditionals: [],
      },
    };
  }
  // Aplicado no alvo pela ação: condição nativa (Square Up, Hold the Line) ou mudança (Make a Scene, 7.4).
  return {
    ...base,
    transfer: false,
    statuses: e.status ?? [],
    start: { time: 0, combat: null, combatant: null, initiative: null, round: null, turn: null },
    system: {
      changes: mudancasDoSrd(e),
      duration: { description: "", type: e.duracao ?? "" },
      rangeDependence: null,
      stacking: null,
      targetDispositions: [],
      conditionals: [],
    },
  };
}

/**
 * Monta pastas e documentos dos compêndios (5 de itens e o de tabelas).
 * @param {{pistoleiro, arqueologo, cartografo, flagelo, inovacao, ancestralidades, comunidades, foundry, impulso}} dados conteúdo de ARQUIVOS_DE_DADOS
 * @returns {{pacotes: Object<string, {pastas: object[], itens: object[]}>, dominios: object[]}}
 */
export function construirPacotes(dados) {
  const { foundry } = dados;
  // Os arquivos de ancestralidades e comunidades guardam a lista dentro de um objeto com a fonte.
  const { ancestralidades } = dados.ancestralidades;
  const { comunidades } = dados.comunidades;
  const registro = criarRegistro();
  const id = (chave) => registro.stableId(chave);
  const pacotes = Object.fromEntries(Object.values(PACKS).map((p) => [p, { pastas: [], itens: [] }]));
  const automacao = foundry.automacao ?? {};
  const automacaoUsada = new Set();

  const pagina = (chave) => {
    const p = foundry.paginas ?? {};
    return p[chave] ?? p[`${chave.split(":").slice(0, 2).join(":")}:*`] ?? null;
  };
  const atribuicao = (chave) => ({ source: foundry.atribuicao.source, page: pagina(chave), artist: foundry.atribuicao.artist });
  // mecanica só onde há parte C ou E (texto que a automação futura vai procurar); A e B puros não levam.
  // Item que o módulo passou a automatizar por inteiro (automatizadoEm) também não leva.
  const temMecanica = (entrada) => entrada.mecanica && /[CE]/.test(entrada.categoria ?? "") && !entrada.automatizadoEm;
  const bandeiras = (entrada, extra = {}) => ({
    [MODULE_ID]: { chave: entrada.chave, ...(temMecanica(entrada) ? { mecanica: entrada.mecanica } : {}), ...extra },
  });

  let ordem = 0;
  const adicionar = (pack, doc) => {
    doc.sort = (ordem += 100);
    pacotes[pack].itens.push(doc);
    return doc;
  };

  // Pai sempre antes do filho na lista, para criar em ordem.
  function pasta(pack, caminho, nome, { pai = null, sorting = "a", color = null, sort = 0 } = {}) {
    const chave = `pasta:${pack}:${caminho}`;
    const doc = { _id: id(chave), name: nome, type: tipoDoPack(pack), folder: pai, sorting, color, sort, description: "", flags: { [MODULE_ID]: { chave } } };
    pacotes[pack].pastas.push(doc);
    return doc._id;
  }

  // Ações, efeitos e recurso da categoria B, de data/foundry.json.
  function automatizar(chave, itemId, img, nomeItem) {
    const a = automacao[chave];
    if (!a) return { actions: {}, effects: [], resource: null };
    automacaoUsada.add(chave);
    const effects = (a.efeitos ?? []).map((e) => efeitoDoSrd(id(`${chave}:efeito:${e.slug}`), e, img));
    const efeitoPorSlug = Object.fromEntries((a.efeitos ?? []).map((e, i) => [e.slug, effects[i]._id]));
    const actions = {};
    for (const ac of a.acoes ?? []) {
      const acaoId = id(`${chave}:acao:${ac.slug}`);
      actions[acaoId] = acaoDoSrd(acaoId, ac, { itemId, img, efeitoPorSlug, chave, nomeItem });
    }
    const resource = a.recurso
      ? { type: "simple", value: 0, max: a.recurso.max, icon: a.recurso.icon, recovery: a.recurso.recovery, progression: "decreasing", diceStates: {}, dieFaces: "d4" }
      : null;
    return { actions, effects, resource, featureForm: a.featureForm, domainTouched: a.domainTouched };
  }

  // Habilidade (feature) usa o ícone genérico do Foundry de data/foundry.json (icones), como o SRD;
  // a arte do módulo fica nos itens-pai e nas cartas. Ações e efeitos herdam o ícone da habilidade.
  const icones = foundry.icones ?? {};
  const iconesUsados = new Set();
  function feature(pack, entrada, { folder, chaveAtribuicao }) {
    const _id = id(entrada.chave);
    const img = icones[entrada.chave];
    if (!img) throw new ErroAqua("AQUA.Erro.HabilidadeSemIcone", { chave: entrada.chave });
    iconesUsados.add(entrada.chave);
    const auto = automatizar(entrada.chave, _id, img, entrada.nome);
    return adicionar(pack, {
      name: entrada.nome,
      type: "feature",
      _id,
      img,
      folder,
      system: {
        // notaDoModulo: o que o módulo automatiza só em parte, em itálico depois do texto do livro.
        description: html(entrada.texto) + (entrada.notaDoModulo ? `<p><em>${escapar(entrada.notaDoModulo)}</em></p>` : ""),
        resource: auto.resource,
        actions: auto.actions,
        attribution: atribuicao(chaveAtribuicao),
        gmNotes: "",
        granter: null,
        featureForm: auto.featureForm ?? "passive",
        actorResources: [],
      },
      effects: auto.effects,
      flags: bandeiras(entrada),
    });
  }

  // ---------- Classes e subclasses (mesmas pastas para todas; uma subpasta por classe) ----------
  const pc = PACKS.classes;
  const ps = PACKS.subclasses;
  const nomesPastas = foundry.pastas;
  const pRecursos = pasta(pc, "recursos", nomesPastas.classes.recursos, { sorting: "m", sort: 100 });
  const pItens = pasta(pc, "itens", nomesPastas.classes.itens, { sorting: "m", sort: 200 });
  // Recursos depois das pastas das classes (100, 200…).
  const pSubRecursos = pasta(ps, "recursos", nomesPastas.subclasses.recursos, { sorting: "m", sort: 10000 });
  const NIVEIS = ["fundacao", "especializacao", "maestria"];
  const TIPO_NIVEL = { fundacao: "foundation", especializacao: "specialization", maestria: "mastery" };
  const pastaPorNivel = {};
  NIVEIS.forEach((n, i) => {
    pastaPorNivel[n] = pasta(ps, `recursos/${n}`, nomesPastas.subclasses[n], { pai: pSubRecursos, sorting: "m", sort: (i + 1) * 100 });
  });

  CLASSES.map((nome) => dados[nome]).forEach((classe, indice) => {
    const slugClasse = classe.chave.split(":")[1];
    const cfgClasse = foundry.classes[classe.chave];
    const imgClasse = classe.arte;
    const pRecursosClasse = pasta(pc, `recursos/${slugClasse}`, classe.nome, { pai: pRecursos });
    const pItensClasse = pasta(pc, `itens/${slugClasse}`, classe.nome, { pai: pItens });

    const ctxClasse = { folder: pRecursosClasse, chaveAtribuicao: classe.chave };
    const esperanca = feature(pc, classe.esperanca, ctxClasse);
    const recursos = classe.recursos.map((r) => feature(pc, r, ctxClasse));
    const itensDeClasse = classe.itensDeClasse.opcoes.map((o) =>
      adicionar(pc, {
        name: o.nome,
        type: "loot",
        _id: id(o.chave),
        img: imgClasse,
        folder: pItensClasse,
        system: { description: "", quantity: 1, actions: {}, attribution: atribuicao(classe.chave), gmNotes: "" },
        effects: [],
        flags: bandeiras({ chave: o.chave }),
      }),
    );
    const sug = cfgClasse.sugestoes;
    const classeId = id(classe.chave);
    const uuidClasse = uuidNoPack(pc, classeId);
    adicionar(pc, {
      name: classe.nome,
      type: "class",
      _id: classeId,
      img: imgClasse,
      folder: null,
      system: {
        description: html([classe.descricao, classe.subclassesIntro]) + `<p><em>${escapar(sug.nota)}</em></p>`,
        domains: classe.dominios.map((d) => foundry.dominios[d.dominio]?.id ?? d.dominio),
        classItems: [],
        hitPoints: classe.pontosDeVida,
        evasion: classe.evasao,
        features: [
          { type: "hope", item: uuidNoPack(pc, esperanca._id) },
          ...recursos.map((r) => ({ type: "class", item: uuidNoPack(pc, r._id) })),
        ],
        inventory: {
          take: cfgClasse.inventario.take,
          choiceA: cfgClasse.inventario.choiceA,
          choiceB: itensDeClasse.map((i) => uuidNoPack(pc, i._id)),
        },
        characterGuide: {
          suggestedTraits: sug.atributos,
          suggestedPrimaryWeapon: sug.armaPrimaria,
          suggestedSecondaryWeapon: sug.armaSecundaria,
          suggestedArmor: sug.armadura,
        },
        isMulticlass: false,
        attribution: atribuicao(classe.chave),
        backgroundQuestions: classe.perguntasDeOrigem.perguntas,
        connections: classe.vinculos.perguntas,
        gmNotes: "",
        levelupOptionTiers: { 2: {}, 3: {}, 4: {} },
      },
      effects: [],
      flags: bandeiras(classe, { sugestaoDoModulo: true }),
    });

    // Subclasses da classe.
    const pSubClasse = pasta(ps, slugClasse, classe.nome, { sorting: "a", sort: (indice + 1) * 100 });
    const pastaNivel = Object.fromEntries(NIVEIS.map((n) => [n, pasta(ps, `recursos/${n}/${slugClasse}`, classe.nome, { pai: pastaPorNivel[n] })]));
    for (const sub of classe.subclasses) {
      const features = NIVEIS.flatMap((n) =>
        sub[n].map((h) => {
          const f = feature(ps, h, { folder: pastaNivel[n], chaveAtribuicao: sub.chave });
          return { type: TIPO_NIVEL[n], item: uuidNoPack(ps, f._id) };
        }),
      );
      adicionar(ps, {
        name: sub.nome,
        type: "subclass",
        _id: id(sub.chave),
        img: sub.arte,
        folder: pSubClasse,
        system: {
          description: html([sub.descricao, ...(sub.nota ? [sub.nota] : [])]),
          spellcastingTrait: sub.conjuracao?.atributo ?? null,
          features,
          featureState: 1,
          isMulticlass: false,
          attribution: atribuicao(sub.chave),
          linkedClass: uuidClasse,
          gmNotes: "",
        },
        effects: [],
        flags: bandeiras(sub),
      });
    }
  });

  // ---------- Domínios (uma pasta por domínio, subpastas por nível) ----------
  const pd = PACKS.dominios;
  const dominios = [];
  DOMINIOS.map((d) => dados[d]).forEach((dominio, indice) => {
    const dom = dominioHomebrew(dominio, foundry);
    dominios.push(dom);
    const cfgDom = foundry.dominios[dominio.slug];
    const pDom = pasta(pd, dominio.slug, dominio.nome, { sorting: "m", color: cfgDom.corPasta ?? cfgDom.color, sort: (indice + 1) * 100 });
    const pastaNivelDom = {};
    for (let n = 1; n <= 10; n++) {
      pastaNivelDom[n] = pasta(pd, `${dominio.slug}/nivel-${n}`, nomesPastas.dominios.nivel.replace("{n}", n), { pai: pDom, sort: n * 100 });
    }
    for (const c of dominio.cartas) {
      const _id = id(c.chave);
      const auto = automatizar(c.chave, _id, cfgDom.src, c.nome);
      // Notas do módulo em itálico depois do texto do livro: a da carta e a do subtipo (Engenhoca/Manuscrito, CF2).
      const notas = [c.notaDoModulo, c.subtipo ? dominio.notasSubtipo?.[c.subtipo] : null].filter(Boolean);
      adicionar(pd, {
        name: c.nome,
        type: "domainCard",
        _id,
        img: cfgDom.src,
        folder: pastaNivelDom[c.nivel],
        system: {
          description: html(c.texto) + notas.map((n) => `<p><em>${escapar(n)}</em></p>`).join(""),
          domain: dom.id,
          recallCost: c.custoTroca,
          level: c.nivel,
          type: c.tipo,
          resource: auto.resource,
          actions: auto.actions,
          attribution: atribuicao(c.chave),
          gmNotes: "",
          inVault: false,
          vaultActive: false,
          loadoutIgnore: false,
          domainTouched: auto.domainTouched ?? null,
        },
        effects: auto.effects,
        flags: bandeiras(c, c.subtipo ? { subtipo: c.subtipo } : {}),
      });
    }
  });

  // ---------- Ancestralidades ----------
  const pa = PACKS.ancestralidades;
  const pAnc = pasta(pa, "recursos", nomesPastas.ancestralidades.recursos, { sorting: "a", sort: 100 });
  for (const a of ancestralidades) {
    const tipos = ["primary", "secondary"];
    if (a.habilidades.length !== 2) throw new ErroAqua("AQUA.Erro.AncestralidadeHabilidades", { chave: a.chave });
    const features = a.habilidades.map((h, i) => {
      const f = feature(pa, h, { folder: pAnc, chaveAtribuicao: a.chave });
      return { type: tipos[i], item: uuidNoPack(pa, f._id) };
    });
    adicionar(pa, {
      name: a.nome,
      type: "ancestry",
      _id: id(a.chave),
      img: a.arte,
      folder: null,
      system: { description: html(a.descricao), features, attribution: atribuicao(a.chave), loreReference: null, gmNotes: "" },
      effects: [],
      flags: bandeiras(a),
    });
  }

  // ---------- Comunidades ----------
  const pm = PACKS.comunidades;
  const pCom = pasta(pm, "recursos", nomesPastas.comunidades.recursos, { sorting: "a", sort: 100 });
  for (const c of comunidades) {
    const f = feature(pm, c.habilidade, { folder: pCom, chaveAtribuicao: c.chave });
    adicionar(pm, {
      name: c.nome,
      type: "community",
      _id: id(c.chave),
      img: c.carta,
      folder: null,
      // Em community, features é lista de UUIDs (não {type, item}).
      system: { description: html(c.descricao), features: [uuidNoPack(pm, f._id)], attribution: atribuicao(c.chave), loreReference: null, gmNotes: "" },
      effects: [],
      flags: bandeiras(c),
    });
  }

  // ---------- Tabelas de Impulso (RollTable, formato do pack rolltables do SRD) ----------
  const pt = PACKS.tabelas;
  const pImpulso = pasta(pt, "impulso", nomesPastas.tabelas.impulso, { sorting: "m", sort: 100 });
  for (const t of construirTabelas(dados.impulso, id)) adicionar(pt, { ...t, folder: pImpulso });

  const sobrou = Object.keys(automacao).filter((k) => !automacaoUsada.has(k));
  if (sobrou.length) throw new ErroAqua("AQUA.Erro.AutomacaoSemItem", { chaves: sobrou.join(", ") });
  const iconeSobrou = Object.keys(icones).filter((k) => k !== "nota" && !iconesUsados.has(k));
  if (iconeSobrou.length) throw new ErroAqua("AQUA.Erro.IconeSemHabilidade", { chaves: iconeSobrou.join(", ") });

  return { pacotes, dominios };
}

/**
 * Tabelas A, B e C do Impulso como RollTable (sistema-formatos.md 9.8). _id da tabela = stableId(chave) e de
 * cada resultado = stableId("<chave da tabela>:resultado:<n>"). Sem pasta nem sort (quem chama põe).
 * @param {{img: string, imgResultado: string, tabelas: object[]}} impulso conteúdo de data/impulso.json
 * @param {(chave: string) => string} id gerador de ids estáveis
 */
export function construirTabelas(impulso, id) {
  return impulso.tabelas.map((t) => {
    if (t.resultados.length !== 12) throw new ErroAqua("AQUA.Erro.TabelaD12", { chave: t.chave });
    return {
      _id: id(t.chave),
      name: t.nome,
      img: impulso.img,
      description: html(t.cabecalho),
      replacement: true,
      displayRoll: true,
      formula: t.formula,
      // prefixo ("Quero", "No momento,", "Mas"): o botão Gerar opções monta a frase como no exemplo do livro.
      flags: { [MODULE_ID]: { chave: t.chave, prefixo: t.prefixo } },
      results: t.resultados.map((texto, i) => {
        const chave = `${t.chave}:resultado:${i + 1}`;
        return {
          _id: id(chave),
          type: "text",
          weight: 1,
          range: [i + 1, i + 1],
          name: "",
          img: impulso.imgResultado,
          description: html(texto),
          drawn: false,
          flags: { [MODULE_ID]: { chave } },
          documentUuid: null,
        };
      }),
    };
  });
}
