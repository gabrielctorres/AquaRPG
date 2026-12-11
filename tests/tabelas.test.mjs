// Tabelas A, B e C do Impulso (C4): data/impulso.json -> RollTable no formato do pack rolltables do SRD (9.8).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { idDaChave } from "../scripts/ids.js";
import { ARQUIVOS_DE_DADOS, PACKS, construirPacotes, construirTabelas } from "../scripts/content.js";
import { comporImpulso, semHtml } from "../scripts/impulso.js";

const ler = (rel) => JSON.parse(fs.readFileSync(new URL(`../${rel}`, import.meta.url), "utf8"));
const impulso = ler("data/impulso.json");
const tabelas = construirTabelas(impulso, idDaChave);
const FONTE = new URL("../.fonte/aqua-cols.txt", import.meta.url);

test("3 tabelas d12 com 12 resultados de texto, faixas 1 a 12 e reposição, como o Random Objectives oficial", () => {
  assert.deepEqual(tabelas.map((t) => t.flags["aqua-rpg"].chave), ["tabela:impulso:a", "tabela:impulso:b", "tabela:impulso:c"]);
  for (const t of tabelas) {
    assert.equal(t.formula, "1d12");
    assert.equal(t.replacement, true);
    assert.equal(t.displayRoll, true);
    assert.equal(t.results.length, 12);
    t.results.forEach((r, i) => {
      assert.equal(r.type, "text");
      assert.equal(r.weight, 1);
      assert.deepEqual(r.range, [i + 1, i + 1]);
      assert.equal(r.drawn, false);
      assert.equal(r.documentUuid, null);
      assert.match(r.description, /^<p>.+<\/p>$/, "texto vai em description (não em text)");
    });
  }
});

test("_id da tabela = stableId(chave) e de cada resultado = stableId(<chave>:resultado:<n>), gravados na flag", () => {
  for (const t of tabelas) {
    assert.equal(t._id, idDaChave(t.flags["aqua-rpg"].chave));
    t.results.forEach((r, i) => {
      assert.equal(r.flags["aqua-rpg"].chave, `${t.flags["aqua-rpg"].chave}:resultado:${i + 1}`);
      assert.equal(r._id, idDaChave(r.flags["aqua-rpg"].chave));
    });
  }
});

test("o pack aqua-tabelas sai do construirPacotes com uma pasta RollTable", () => {
  const dados = Object.fromEntries(Object.entries(ARQUIVOS_DE_DADOS).map(([k, f]) => [k, ler(f)]));
  const { pacotes } = construirPacotes(dados);
  const p = pacotes[PACKS.tabelas];
  assert.equal(p.itens.length, 3);
  assert.equal(p.pastas.length, 1);
  assert.equal(p.pastas[0].type, "RollTable");
  for (const t of p.itens) assert.equal(t.folder, p.pastas[0]._id);
});

test("a frase montada reproduz o exemplo do livro (A5, B7, C2)", () => {
  const parte = (t, n) => ({ prefixo: t.flags["aqua-rpg"].prefixo, texto: semHtml(t.results[n - 1].description) });
  assert.equal(
    comporImpulso([parte(tabelas[0], 5), parte(tabelas[1], 7), parte(tabelas[2], 2)]),
    "Quero provar que posso escolher meu próprio destino. No momento, fujo de uma obrigação que herdei. Mas minha família espera que eu siga outro caminho.",
  );
});

test("texto das tabelas copiado do livro (.fonte/aqua-cols.txt, quando existe)", { skip: !fs.existsSync(FONTE) && "sem .fonte/" }, () => {
  // Junta as linhas e tira o hífen suave da extração, para comparar o texto corrido.
  const livro = fs.readFileSync(FONTE, "utf8").replace(/­\s*/g, "").replace(/\s+/g, " ");
  const inicio = livro.indexOf("Tabela A — O que me move?");
  const fim = livro.indexOf("Por exemplo, as tabelas podem formar");
  assert.ok(inicio > 0 && fim > inicio, "seção das tabelas no livro");
  const secao = livro.slice(inicio, fim);
  for (const t of impulso.tabelas) {
    assert.ok(secao.includes(t.nome), t.nome);
    t.resultados.forEach((r, i) => assert.ok(secao.includes(`${i + 1} ${r}`), `${t.chave} ${i + 1}: ${r}`));
  }
});
