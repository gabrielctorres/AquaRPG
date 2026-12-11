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
  const classe = pacotes[PACKS.classes].itens.find((i) => i.type === "class");
  for (const u of classe.system.inventory.choiceB) assert.equal(porUuid.get(u)?.type, "loot");
});

test("subclasses: linkedClass = UUID da classe, sem conjuração, fundação/especialização/maestria", () => {
  const classe = pacotes[PACKS.classes].itens.find((i) => i.type === "class");
  const subs = pacotes[PACKS.subclasses].itens.filter((i) => i.type === "subclass");
  assert.deepEqual(subs.map((s) => s.name), ["Duelista", "Atirador de Elite"]);
  for (const s of subs) {
    assert.equal(s.system.linkedClass, `Compendium.aqua-rpg.aqua-classes.Item.${classe._id}`);
    assert.equal(s.system.spellcastingTrait, null);
    assert.deepEqual(s.system.features.map((f) => f.type), ["foundation", "specialization", "mastery"]);
  }
});

test("classe: números, domínios, Esperança, sugestões do módulo e inventário inicial", () => {
  const classe = pacotes[PACKS.classes].itens.find((i) => i.type === "class");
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
  const pastasDom = new Map(pacotes[PACKS.dominios].pastas.map((p) => [p._id, p.name]));
  assert.equal(cartas.length, 21);
  assert.ok(!DOMINIOS_DO_SISTEMA.includes(dominios[0].id), "id de domínio não pode ser do sistema");
  for (const c of cartas) {
    assert.equal(c.type, "domainCard");
    assert.equal(c.system.domain, dominios[0].id);
    assert.equal(pastasDom.get(c.folder), `Nível ${c.system.level}`);
    const cat = dados.flagelo.cartas.find((x) => x.chave === c.flags["aqua-rpg"].chave).categoria;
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
  juntar([dados.pistoleiro, dados.flagelo, dados.ancestralidades, dados.comunidades]);
  for (const item of itens) {
    const { chave, mecanica } = item.flags["aqua-rpg"];
    const cat = porChave.get(chave)?.categoria ?? "";
    // Item automatizado por inteiro pelo módulo (automatizadoEm) perde a marcação (plano 0.2.0, item 5).
    const esperado = /[CE]/.test(cat) && !porChave.get(chave)?.automatizadoEm;
    assert.equal(!!mecanica, esperado, `${item.name} (${cat || "sem categoria"})`);
  }
});

test("classe: descrição traz a introdução das subclasses do PDF (Farol B5)", () => {
  const classe = pacotes[PACKS.classes].itens.find((i) => i.type === "class");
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

test("domínio do Homebrew: formato do sistema", () => {
  assert.equal(dominios.length, 1);
  assert.deepEqual(Object.keys(dominios[0]).sort(), ["color", "description", "id", "invertText", "label", "src"]);
  assert.equal(dominios[0].label, "Flagelo");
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
