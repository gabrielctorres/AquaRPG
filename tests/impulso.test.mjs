// Impulso: frase das tabelas (C4) e Impulso Resolvido (C6) com id estável na Experiência.
import { test } from "node:test";
import assert from "node:assert/strict";
import { idDaChave } from "../scripts/ids.js";
import { BENEFICIOS, atualizacaoImpulsoResolvido, comporImpulso, proximaExperiencia, semHtml } from "../scripts/impulso.js";

test("semHtml e comporImpulso montam a frase com os prefixos das tabelas", () => {
  assert.equal(semHtml("<p>fujo de uma   obrigação</p>"), "fujo de uma obrigação");
  assert.equal(comporImpulso([{ prefixo: "Quero", texto: "a." }, { prefixo: "No momento,", texto: "b." }, { prefixo: "Mas", texto: "c." }]), "Quero a. No momento, b. Mas c.");
});

test("Regra de Impulso: os três benefícios do livro, na ordem", () => {
  assert.deepEqual(Object.keys(BENEFICIOS), ["esperanca", "fadiga", "aliado"]);
});

test("Experiência do Impulso Resolvido: chave impulso:experiencia:<n> e id = stableId(chave), nunca aleatório", () => {
  const primeira = proximaExperiencia([], {}, idDaChave);
  assert.deepEqual(primeira, { chave: "impulso:experiencia:1", id: idDaChave("impulso:experiencia:1") });
  assert.deepEqual(proximaExperiencia([], {}, idDaChave), primeira, "determinística");
  assert.equal(proximaExperiencia(["impulso:experiencia:1"], {}, idDaChave).chave, "impulso:experiencia:2");
  // Se o id já está nas experiências (flag perdida), pula para o próximo número.
  const ocupadas = { [idDaChave("impulso:experiencia:1")]: { name: "x" } };
  assert.equal(proximaExperiencia([], ocupadas, idDaChave).chave, "impulso:experiencia:2");
});

test("Impulso Resolvido: Experiência +2 com o texto escolhido, campo limpo e chave guardada na flag", () => {
  const impulso = { texto: "Quero achar meu irmão.", usadoNaSessao: true, resolvidos: ["impulso:experiencia:1"] };
  const u = atualizacaoImpulsoResolvido(impulso, {}, "Achei meu irmão no fundo do mar", idDaChave);
  const id = idDaChave("impulso:experiencia:2");
  assert.deepEqual(u[`system.experiences.${id}`], { name: "Achei meu irmão no fundo do mar", value: 2, description: "", core: false });
  assert.equal(u["flags.aqua-rpg.impulso.texto"], "");
  assert.deepEqual(u["flags.aqua-rpg.impulso.resolvidos"], ["impulso:experiencia:1", "impulso:experiencia:2"]);
  assert.equal(Object.keys(u).length, 3, "não mexe no usado nesta sessão nem em outras experiências");
});
