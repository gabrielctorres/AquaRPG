// content.js: dados de data/ -> documentos do Foundry no formato do SRD (sistema-formatos.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import { ARQUIVOS_DE_DADOS, PACKS, construirPacotes, html, tipoDoPack, uuidNoPack } from "../scripts/content.js";

const lerDados = () =>
  Object.fromEntries(
    Object.entries(ARQUIVOS_DE_DADOS).map(([k, f]) => [k, JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), "utf8"))]),
  );
const dados = lerDados();
const { pacotes, dominios } = construirPacotes(dados);
// Só os packs de Item; o de tabelas tem testes próprios (tabelas.test.mjs).
const itens = Object.entries(pacotes).filter(([p]) => tipoDoPack(p) === "Item").flatMap(([, p]) => p.itens);
const pastas = Object.values(pacotes).flatMap((p) => p.pastas);
const porUuid = new Map(Object.entries(pacotes).flatMap(([pack, p]) => p.itens.map((i) => [uuidNoPack(pack, i._id), i])));
const DOMINIOS_DO_SISTEMA = ["arcana", "blade", "bone", "codex", "grace", "midnight", "sage", "splendor", "valor", "dread"];

test("a construção é determinística (mesma entrada, mesma saída)", () => {
  assert.deepEqual(construirPacotes(lerDados()), { pacotes, dominios });
});

test("todo _id (item, pasta, ação, efeito) é único e tem 16 caracteres [A-Za-z0-9]", () => {
  const ids = [
    ...itens.map((i) => i._id),
    ...pastas.map((p) => p._id),
    ...itens.flatMap((i) => Object.keys(i.system.actions ?? {})),
    ...itens.flatMap((i) => i.effects.map((e) => e._id)),
  ];
  for (const id of ids) assert.match(id, /^[A-Za-z0-9]{16}$/);
  assert.equal(new Set(ids).size, ids.length, "_id repetido");
});

test("_id de item e pasta = stableId da chave gravada na flag", () => {
  for (const doc of [...itens, ...pastas]) {
    const chave = doc.flags["aqua-rpg"]?.chave;
    assert.ok(chave, `${doc.name} sem flags["aqua-rpg"].chave`);
    assert.equal(doc._id, idDaChave(chave), chave);
  }
});

test("ações: chave do objeto = _id = stableId(<chave do item>:acao:<slug>)", () => {
  const auto = dados.foundry.automacao;
  for (const item of itens) {
    const chave = item.flags["aqua-rpg"].chave;
    const esperadas = (auto[chave]?.acoes ?? []).map((a) => idDaChave(`${chave}:acao:${a.slug}`));
    assert.deepEqual(Object.keys(item.system.actions ?? {}).sort(), esperadas.sort(), chave);
    for (const [k, acao] of Object.entries(item.system.actions ?? {})) assert.equal(acao._id, k);
  }
});

test("efeitos: _id = stableId(<chave do item>:efeito:<slug>) e toda ação só cita efeito do próprio item", () => {
  const auto = dados.foundry.automacao;
  for (const item of itens) {
    const chave = item.flags["aqua-rpg"].chave;
    const esperados = (auto[chave]?.efeitos ?? []).map((e) => idDaChave(`${chave}:efeito:${e.slug}`));
    assert.deepEqual(item.effects.map((e) => e._id), esperados, chave);
    const proprios = new Set(item.effects.map((e) => e._id));
    for (const acao of Object.values(item.system.actions ?? {})) {
      for (const ef of acao.effects ?? []) assert.ok(proprios.has(ef._id), `${chave}: efeito ${ef._id} de fora`);
    }
  }
});

test("custo de recurso aponta para o próprio item e o item tem recurso", () => {
  let vistos = 0;
  for (const item of itens) {
    for (const acao of Object.values(item.system.actions ?? {})) {
      for (const c of acao.cost) {
        if (c.key !== "resource") assert.equal(c.itemId, null);
        else {
          vistos++;
          assert.equal(c.itemId, item._id, item.name);
          assert.equal(item.system.resource?.type, "simple", item.name);
        }
      }
    }
  }
  assert.ok(vistos >= 5, "Carga Personalizada (3) e Estratagema (2) gastam recurso");
});

test("toda referência (UUID de feature, linkedClass, choiceB, pasta) aponta para documento que existe", () => {
  const idsPasta = new Map(Object.entries(pacotes).map(([p, v]) => [p, new Set(v.pastas.map((f) => f._id))]));
  for (const [pack, p] of Object.entries(pacotes)) {
    for (const doc of [...p.itens, ...p.pastas]) if (doc.folder !== null) assert.ok(idsPasta.get(pack).has(doc.folder), `${doc.name}: pasta`);
  }
  for (const item of itens) {
    const feats = item.system.features ?? [];
    for (const f of feats) {
      const uuid = typeof f === "string" ? f : f.item;
      assert.ok(porUuid.has(uuid), `${item.name}: feature ${uuid}`);
      assert.equal(porUuid.get(uuid).type, "feature");
    }
  }
  for (const classe of pacotes[PACKS.classes].itens.filter((i) => i.type === "class")) {
    for (const u of classe.system.inventory.choiceB) assert.equal(porUuid.get(u)?.type, "loot", classe.name);
  }
});

const classeDe = (chave) => pacotes[PACKS.classes].itens.find((i) => i.type === "class" && i.flags["aqua-rpg"].chave === chave);
const subclasseDe = (chave) => pacotes[PACKS.subclasses].itens.find((i) => i.type === "subclass" && i.flags["aqua-rpg"].chave === chave);

test("subclasses: linkedClass = UUID da própria classe, conjuração e fundação/especialização/maestria", () => {
  const subs = pacotes[PACKS.subclasses].itens.filter((i) => i.type === "subclass");
  assert.deepEqual(subs.map((s) => s.name), ["Duelista", "Atirador de Elite", "Caçador de Relíquias", "Escriba Silvestre", "Corredor de Linhas Ley", "Construtor de Mundos"]);
  const esperado = {
    "subclasse:duelista": ["classe:pistoleiro", null, ["foundation", "specialization", "mastery"]],
    "subclasse:atirador-de-elite": ["classe:pistoleiro", null, ["foundation", "specialization", "mastery"]],
    // 0.4 Arqueólogo: o Caçador conjura com Acuidade (o PDF imprime Instinto).
    "subclasse:cacador-de-reliquias": ["classe:arqueologo", "finesse", ["foundation", "foundation", "specialization", "specialization", "mastery", "mastery"]],
    "subclasse:escriba-silvestre": ["classe:arqueologo", "knowledge", ["foundation", "specialization", "specialization", "specialization", "mastery", "mastery"]],
    // 0.4 Cartógrafo: as duas conjuram com Instinto (o PDF imprime Acuidade e Conhecimento).
    "subclasse:corredor-de-linhas-ley": ["classe:cartografo", "instinct", ["foundation", "foundation", "specialization", "specialization", "mastery", "mastery"]],
    "subclasse:construtor-de-mundos": ["classe:cartografo", "instinct", ["foundation", "foundation", "specialization", "specialization", "mastery", "mastery"]],
  };
  for (const s of subs) {
    const [classe, conjuracao, niveis] = esperado[s.flags["aqua-rpg"].chave];
    assert.equal(s.system.linkedClass, `Compendium.aqua-rpg.aqua-classes.Item.${classeDe(classe)._id}`, s.name);
    assert.equal(s.system.spellcastingTrait, conjuracao, s.name);
    assert.deepEqual(s.system.features.map((f) => f.type), niveis, s.name);
  }
});

test("Arqueólogo: Códice + Sabedoria, Evasão 10, PV 6, Esperança de 3, 2 recursos e 2 itens de classe", () => {
  const classe = classeDe("classe:arqueologo");
  assert.equal(classe.system.evasion, 10);
  assert.equal(classe.system.hitPoints, 6);
  assert.deepEqual(classe.system.domains, ["codex", "sage"]);
  assert.deepEqual(classe.system.features.map((f) => f.type), ["hope", "class", "class"]);
  assert.deepEqual(classe.system.features.map((f) => porUuid.get(f.item).name), ["Afinidade Desenterrada", "Avaliação Arcana", "Artigos de Pesquisa"]);
  assert.deepEqual(classe.system.inventory.choiceB.map((u) => porUuid.get(u).name), ["Anotações, esboços, mapas e traduções", "Pincéis, cinzéis e instrumentos de análise"]);
  assert.equal(classe.flags["aqua-rpg"].sugestaoDoModulo, true);
  assert.match(classe.system.description, /sugestão do módulo, não do livro/);
  assert.match(classe.system.description, /Escolha a trilha que define como seu saber antigo muda o mundo\./);
  assert.equal(classe.system.backgroundQuestions.length, 3);
  assert.equal(classe.system.connections.length, 3);
  const [acao] = Object.values(porUuid.get(classe.system.features[0].item).system.actions);
  assert.deepEqual(acao.cost.map((c) => [c.key, c.value]), [["hope", 3]]);
  assert.equal(acao.type, "effect");
});

const acoesDe = (nome) => Object.values(itens.find((i) => i.name === nome).system.actions);

test("Caçador de Relíquias: Mestre de Armadilhas é teste de Reação de Agilidade sem Dificuldade (11.7)", () => {
  const [acao] = acoesDe("Mestre de Armadilhas");
  assert.equal(acao.type, "attack");
  assert.equal(acao.actionType, "reaction");
  assert.equal(acao.roll.type, "reaction");
  assert.equal(acao.roll.trait, "agility");
  assert.equal(acao.roll.difficulty, null);
  assert.deepEqual(acao.damage, { main: null, resources: {} });
  assert.deepEqual(acao.cost, []);
});

test("Caçador de Relíquias: Busca Afortunada dá 2 Esperanças (0.4), Sábio 1 Esperança, Fugitivo 1 PF", () => {
  const [busca] = acoesDe("Busca Afortunada");
  assert.equal(busca.type, "healing");
  assert.equal(busca.damage.resources.hope.value.custom.formula, "2");
  assert.equal(busca.target.type, "self");
  assert.deepEqual(acoesDe("Sábio do Relicário")[0].cost.map((c) => [c.key, c.value]), [["hope", 1]]);
  const [fugitivo] = acoesDe("Fugitivo de Templos");
  assert.deepEqual(fugitivo.cost.map((c) => [c.key, c.value]), [["stress", 1]]);
  assert.equal(fugitivo.actionType, "reaction");
});

test("Escriba Silvestre: ações de runa com 1 PF; Natureza em duas curas de 1d4 (11.4); Fera só texto e desligada", () => {
  const inscricao = itens.find((i) => i.name === "Inscrição Rúnica");
  const acoes = Object.values(inscricao.system.actions);
  assert.deepEqual(acoes.map((a) => a.name), ["Runa Elemental", "Runa Natureza: PV", "Runa Natureza: PF", "Runa Celestial"]);
  for (const a of acoes) assert.deepEqual(a.cost.map((c) => [c.key, c.value]), [["stress", 1]], a.name);
  const [pv, pf] = acoes.filter((a) => a.type === "healing");
  assert.equal(pv.damage.resources.hitPoints.value.custom.formula, "1d4");
  assert.equal(pv.damage.resources.hitPoints.applyTo, "hitPoints");
  assert.equal(pf.damage.resources.stress.value.custom.formula, "1d4");
  assert.equal(pf.damage.resources.stress.applyTo, "stress");
  for (const a of acoes.filter((a) => a.type === "effect")) assert.deepEqual(a.effects, [], `${a.name}: molde Luckbender, sem efeito`);
  assert.equal(inscricao.effects.length, 1);
  const [fera] = inscricao.effects;
  assert.equal(fera._id, idDaChave("subclasse:escriba-silvestre:fundacao:inscricao-runica:efeito:fera"));
  assert.equal(fera.transfer, true);
  assert.equal(fera.disabled, true, "liga só com a runa Fera ativa");
  assert.deepEqual(fera.system.changes.map((c) => c.key), ["system.advantageSources"]);
  assert.match(fera.system.changes[0].value, /Agilidade, Acuidade ou Força/);
  assert.match(inscricao.system.description, /<em>Nota do módulo: a Vantagem automática da Fera .* vale para o Escriba.*Escrita Viva\) fica com a mesa\.<\/em>/);
});

test("Escriba Silvestre: Línguas Antigas 1×/sessão, Proteção Rúnica de reação, Estrela 1 PF, Reinscrição 1×/cena sem custo", () => {
  const [linguas] = acoesDe("Línguas Antigas");
  assert.deepEqual([linguas.uses.max, linguas.uses.recovery], ["1", "session"]);
  const [protecao] = acoesDe("Proteção Rúnica");
  assert.equal(protecao.actionType, "reaction");
  assert.deepEqual(protecao.cost.map((c) => [c.key, c.value]), [["stress", 1]]);
  const [estrela] = acoesDe("Runas Superiores");
  assert.equal(estrela.name, "Runa Estrela");
  assert.deepEqual(estrela.cost.map((c) => [c.key, c.value]), [["stress", 1]]);
  const [reinscrever] = acoesDe("Reinscrição Rúnica");
  assert.deepEqual(reinscrever.cost, []);
  assert.deepEqual([reinscrever.uses.max, reinscrever.uses.recovery], ["1", "scene"]);
});

test("classe: números, domínios, Esperança, sugestões do módulo e inventário inicial", () => {
  const classe = classeDe("classe:pistoleiro");
  assert.equal(classe.system.hitPoints, 4);
  assert.equal(classe.system.evasion, 13);
  assert.deepEqual(classe.system.domains, ["bone", dominios[0].id]);
  assert.deepEqual(classe.system.features.map((f) => f.type), ["hope", "class", "class"]);
  assert.equal(classe.flags["aqua-rpg"].sugestaoDoModulo, true);
  assert.match(classe.system.description, /sugestão do módulo, não do livro/);
  assert.equal(classe.system.characterGuide.suggestedPrimaryWeapon, "Compendium.daggerheart.weapons.Item.cw7HG1Z7hp7OOLD0");
  assert.equal(classe.system.inventory.take.length, 3);
  assert.equal(classe.system.inventory.choiceA.length, 2);
  assert.equal(classe.system.backgroundQuestions.length, 3);
  assert.equal(classe.system.connections.length, 3);
  const esperanca = porUuid.get(classe.system.features[0].item);
  const [acao] = Object.values(esperanca.system.actions);
  assert.deepEqual(acao.cost.map((c) => [c.key, c.value]), [["hope", 3]], "Q34");
  assert.equal(acao.type, "damage");
  assert.equal(acao.damage.resources.stress.applyTo, "stress", "alvos marcam 1 PF");
  assert.equal(esperanca.effects[0].transfer, false);
  assert.deepEqual(esperanca.effects[0].statuses, ["vulnerable"]);
});

test("cartas: domínio registrado, nível na pasta certa, mecanica só em C/E", () => {
  const cartas = pacotes[PACKS.dominios].itens;
  const pastas = new Map(pacotes[PACKS.dominios].pastas.map((p) => [p._id, p]));
  assert.equal(cartas.length, 42);
  const porDominio = { flagelo: dominios[0].id, inovacao: dominios[1].id };
  for (const id of Object.values(porDominio)) assert.ok(!DOMINIOS_DO_SISTEMA.includes(id), "id de domínio não pode ser do sistema");
  for (const c of cartas) {
    const slugDom = c.flags["aqua-rpg"].chave.split(":")[1];
    assert.equal(c.type, "domainCard");
    assert.equal(c.system.domain, porDominio[slugDom], c.name);
    const pastaNivel = pastas.get(c.folder);
    assert.equal(pastaNivel.name, `Nível ${c.system.level}`);
    assert.equal(pastaNivel.flags["aqua-rpg"].chave, `pasta:aqua-dominios:${slugDom}/nivel-${c.system.level}`);
    const cat = dados[slugDom].cartas.find((x) => x.chave === c.flags["aqua-rpg"].chave).categoria;
    assert.equal(!!c.flags["aqua-rpg"].mecanica, /[CE]/.test(cat), c.name);
  }
  assert.equal(cartas.find((c) => c.name === "Toque do Flagelo").system.domainTouched, 4);
});

test("Escamas copia a forma do Scales oficial", () => {
  const escamas = itens.find((i) => i.name === "Escamas");
  assert.deepEqual(escamas.system.actions, {});
  assert.equal(escamas.effects.length, 1);
  assert.equal(escamas.effects[0].transfer, true);
  assert.deepEqual(escamas.effects[0].system.changes, [
    { key: "system.rules.damageReduction.stressDamageReduction.severe.cost", type: "override", value: 1, priority: null, phase: "initial" },
  ]);
});

test("Costuras Vivas: 1 PF, 1×/descanso (forma de Enrapture), redução de PV à mão e mecanica AN5 (Farol M2)", () => {
  const c = itens.find((i) => i.name === "Costuras Vivas");
  const acoes = Object.values(c.system.actions);
  assert.equal(acoes.length, 1);
  assert.deepEqual(acoes[0].cost.map((x) => [x.key, x.value]), [["stress", 1]]);
  assert.deepEqual(acoes[0].uses, { value: null, max: "1", recovery: "shortRest", consumeOnSuccess: false });
  assert.match(acoes[0].description, /à mão/);
  assert.deepEqual(c.effects, [], "sem efeito: o molde Scales reduziria qualquer dano Grave");
  assert.equal(c.flags["aqua-rpg"].mecanica, "AN5");
});

test("Carga Ampliada: recurso próprio de 3 fichas (3 + 3 = 6) com 5 ações de gasto (Farol M3)", () => {
  const amp = itens.find((i) => i.name === "Carga Ampliada");
  const carga = itens.find((i) => i.name === "Carga Personalizada");
  assert.equal(amp.system.resource.max, "3");
  assert.equal(Number(amp.system.resource.max) + Number(carga.system.resource.max), 6, "PDF: três fichas adicionais");
  assert.equal(amp.system.resource.recovery, carga.system.resource.recovery);
  const nomes = Object.values(amp.system.actions).map((a) => a.name);
  assert.deepEqual(nomes, ["Alto Calibre", "Cano Longo", "Força Concussiva", "Tiro Serrilhado", "Munição Traçante"]);
  for (const a of Object.values(amp.system.actions)) assert.deepEqual(a.cost.map((x) => [x.key, x.value, x.itemId]), [["resource", 1, amp._id]]);
  assert.deepEqual(amp.effects[0].system.changes.map((m) => [m.key, m.value]), [["system.difficulty", -1]], "Traçante: −1 Dificuldade");
  assert.equal(amp.flags["aqua-rpg"].mecanica, "AE2");
});

test("Sobrenatural: só cobra 2 Esperança 1×/descanso; a Evasão rolada fica no texto (Farol B4)", () => {
  const s = itens.find((i) => i.name === "Sobrenatural");
  const [acao] = Object.values(s.system.actions);
  assert.deepEqual(acao.cost.map((x) => [x.key, x.value]), [["hope", 2]]);
  assert.equal(acao.uses.max, "1");
  assert.equal(acao.uses.recovery, "shortRest");
  assert.deepEqual(acao.effects, []);
  assert.equal(s.flags["aqua-rpg"].mecanica, "CO1");
});

test("mecanica só em item com parte C ou E (Farol B2)", () => {
  const porChave = new Map();
  const juntar = (o) => {
    if (Array.isArray(o)) o.forEach(juntar);
    else if (o && typeof o === "object") {
      if (o.chave) porChave.set(o.chave, o);
      Object.values(o).forEach(juntar);
    }
  };
  juntar([dados.pistoleiro, dados.arqueologo, dados.cartografo, dados.flagelo, dados.inovacao, dados.ancestralidades, dados.comunidades]);
  for (const item of itens) {
    const { chave, mecanica } = item.flags["aqua-rpg"];
    const cat = porChave.get(chave)?.categoria ?? "";
    // Item automatizado por inteiro pelo módulo (automatizadoEm) perde a marcação (plano 0.2.0, item 5).
    const esperado = /[CE]/.test(cat) && !porChave.get(chave)?.automatizadoEm;
    assert.equal(!!mecanica, esperado, `${item.name} (${cat || "sem categoria"})`);
  }
});

test("classe: descrição traz a introdução das subclasses do PDF (Farol B5)", () => {
  const classe = classeDe("classe:pistoleiro");
  assert.match(classe.system.description, /Escolha como sua técnica transforma cada disparo em vantagem\./);
});

test("nenhum nome ou descrição vazia (loot de classe pode ter descrição vazia, como no SRD)", () => {
  for (const i of itens) {
    assert.ok(i.name?.trim(), i._id);
    if (i.type !== "loot") assert.ok(i.system.description.trim().length > 20, i.name);
    for (const a of Object.values(i.system.actions ?? {})) assert.ok(a.name.trim(), `${i.name}: ação sem nome`);
  }
  for (const p of pastas) assert.ok(p.name.trim());
});

test("domínios do Homebrew: formato do sistema, Flagelo e Inovação", () => {
  assert.equal(dominios.length, 2);
  for (const d of dominios) assert.deepEqual(Object.keys(d).sort(), ["color", "description", "id", "invertText", "label", "src"]);
  assert.deepEqual(dominios.map((d) => [d.id, d.label]), [["aqua-flagelo", "Flagelo"], ["aqua-inovacao", "Inovação"]]);
  assert.equal(dominios[1].src, "modules/aqua-rpg/assets/dominios/invencaoicon.png");
  assert.match(dominios[1].description, /<p>Engenhocas: o primeiro uso/);
  assert.match(dominios[1].description, /<p>Manuscritos: pergaminhos/);
});

test("automação para chave que não existe é erro (evita erro de digitação silencioso)", () => {
  const d = lerDados();
  d.foundry.automacao["carta:flagelo:nao-existe"] = { acoes: [] };
  assert.throws(() => construirPacotes(d), { chave: "AQUA.Erro.AutomacaoSemItem", dados: { chaves: "carta:flagelo:nao-existe" } });
});

test("html: parágrafos, listas e escape", () => {
  assert.equal(html("a\n• b\n• c\nd"), "<p>a</p><ul><li><p>b</p></li><li><p>c</p></li></ul><p>d</p>");
  assert.equal(html(["x < y & z"]), "<p>x &lt; y &amp; z</p>");
});

test("habilidades: feature, ações e efeitos usam o ícone genérico do Foundry, nunca a arte do módulo", () => {
  const features = itens.filter((i) => i.type === "feature");
  assert.equal(features.length, Object.keys(dados.foundry.icones).filter((k) => k !== "nota").length);
  for (const f of features) {
    const chave = f.flags["aqua-rpg"].chave;
    assert.equal(f.img, dados.foundry.icones[chave], chave);
    assert.match(f.img, /^icons\//, chave);
    assert.doesNotMatch(f.img, /modules\/aqua-rpg/, chave);
    for (const a of Object.values(f.system.actions)) assert.equal(a.img, f.img, `${chave}: ação ${a.name}`);
    for (const e of f.effects) assert.equal(e.img, f.img, `${chave}: efeito ${e.name}`);
  }
});

test("arte do módulo continua nos itens-pai e nas cartas", () => {
  for (const i of itens.filter((x) => ["class", "subclass", "ancestry", "community", "domainCard"].includes(x.type))) {
    assert.match(i.img, /^modules\/aqua-rpg\//, i.name);
  }
});

test("habilidade sem ícone e ícone para chave que não é habilidade são erros", () => {
  const sem = lerDados();
  delete sem.foundry.icones["ancestralidade:rati:espremido"];
  assert.throws(() => construirPacotes(sem), { chave: "AQUA.Erro.HabilidadeSemIcone", dados: { chave: "ancestralidade:rati:espremido" } });
  const sobra = lerDados();
  sobra.foundry.icones["classe:pistoleiro"] = "icons/svg/item-bag.svg";
  assert.throws(() => construirPacotes(sobra), { chave: "AQUA.Erro.IconeSemHabilidade", dados: { chaves: "classe:pistoleiro" } });
});
