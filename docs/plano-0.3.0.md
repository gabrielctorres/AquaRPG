# Fase 2, versão 0.3.0: plano (Maestro)

Pedido do usuário em 2026-12-11: lançar a 0.2.0 e continuar. Versão alvo: **0.3.0**, classe **Arqueólogo**
(p. 10–11). Escolhida antes de Cartógrafo e Artífice porque usa só domínios oficiais (Códice = Codex,
Sabedoria = Sage) e quase tudo é risco baixo. Depois: 0.4.0 Cartógrafo + domínio Inovação; 0.5.0 Artífice +
domínio Engenho.

Continua valendo `docs/plano-fase1.md` (7 regras, chaves, zip), `docs/plano-0.2.0.md` (ficha Aqua, sentinela de
sessão, formas sem patch) e a seção 0.4 de `docs/referencias/aqua-pdf.md`, que vence o PDF:
- Caçador de Relíquias conjura com **Acuidade** (o PDF imprime Instinto).
- Busca Afortunada dá **2 Esperança** (o PDF imprime 1).
- Runa Estrela soma **(Proficiência)d8** (o PDF imprime 1d8).
- "Astúcia" (runa Fera) = **Acuidade**.

## Escopo
1. **Classe Arqueólogo**: Codex + Sage, Evasão 10, PV 6, itens de classe, perguntas de origem e vínculos,
   sugestões de criação (marcadas "sugestão do módulo"; molde: classes oficiais de Codex/Sage e atributo de
   conjuração das subclasses).
   - Esperança **Afinidade Desenterrada** (AQ2): ação 3 Esperança; efeito narrativo no texto.
   - **Avaliação Arcana** (AQ3): texto.
   - **Artigos de Pesquisa** (AQ4): bloco na aba Aqua com 1 tema por patamar alcançado (1 a 4, lido do
     patamar do ator). Escrever o tema é livre ao ganhar o artigo; **trocar um tema já escrito** vale 1×/sessão
     (liberado pela sentinela de sessão da 0.2.0). A Vantagem fica com a mesa (texto).
2. **Caçador de Relíquias** (Acuidade): Especialista em Antiguidades e Ferramentas Expeditas (texto); Sábio do
   Relicário (ação 1 Esperança; maximizar fica no texto); Mestre de Armadilhas (ação de teste de Reação de
   Agilidade, Dificuldade dada pelo mestre); Busca Afortunada (ação que dá 2 Esperança; Vantagem em Presença no
   texto); Fugitivo de Templos (ação 1 PF; evitar o dano e mover ficam no texto).
3. **Escriba Silvestre** (Conhecimento):
   - **Runas** (ES2, ES4, ES6): bloco na aba Aqua com as runas ativas. Limite 1; 2 com Escrita Viva; 3 com Runas
     Superiores, que também libera Lua e Estrela. Runas **diferentes**. A troca é livre no bloco (o livro diz
     "durante um descanso"; a mesa controla), e a aba mostra a regra.
   - Efeito de cada runa ativa, só quando ativa:
     - Fera: Vantagem em testes de Agilidade, Acuidade ou Força (efeito, se houver forma oficial; ver R2).
     - Elemental: ação 1 PF que arma +1d8 de dano mágico no ataque que acertou (molde da Valsa, ver R3).
     - Natureza: ação 1 PF que recupera +1d4 (PV ou PF, à escolha) (ver R4).
     - Celestial: ação 1 PF para refazer os Dados de Dualidade de um teste falho de Conhecimento, Instinto ou
       Presença (ver R1; sem forma oficial, fica no texto com a ação de custo).
     - Lua: texto (não perder Oculto).
     - Estrela: ação 1 PF que soma (Proficiência)d8 ao teste de Conjuração (ver R3).
   - Línguas Antigas: ação 1 PF, 1×/sessão. Proteção Rúnica: ação 1 PF (a Vantagem fica no texto, a não ser que R2
     dê forma). Reinscrição Rúnica: ação 1×/cena que deixa trocar uma runa em foco e usar o efeito dela **sem o
     PF** dessa vez (ver R5).
4. Ícones das habilidades da biblioteca do Foundry (`data/foundry.json`, como na 0.1.0); arte da classe e das
   subclasses de `assets/` (Arqueologista.png, cartas CacadorReliquiasCartas.jpg e EscribaSilvestreCarta.jpg).
5. Marcação `mecanica` só no que tiver parte manual.

Fora: Toque do Flagelo, regras das condições, Travessias (C7), diário de cenário.

## Reconhecimento (Sonar)
Registrar em `docs/referencias/sistema-formatos.md`, seção 11, com linha do `build/daggerheart.js` ou do pack.
- **R1. Refazer os Dados de Dualidade**: o sistema tem reroll de dado de dualidade na mensagem (alguma feature
  oficial faz isso)? Qual é a forma para um módulo oferecer "refazer" pagando 1 PF?
- **R2. Vantagem por efeito**: chave oficial de efeito que dá Vantagem em testes de atributos específicos
  (Agilidade, Acuidade, Força) e em teste de Reação. Exemplo no SRD.
- **R3. Bônus de um teste só**: +1d8 mágico no dano de um ataque que acertou (Elemental) e +(Proficiência)d8 no
  resultado de um teste de Conjuração (Estrela). Chaves e condicionais (`actionType`, conjuração), e se
  `@prof` vale em dado de bônus.
- **R4. Cura de 1d4 à escolha** (PV ou Estresse): molde de ação `healing` com escolha, ou duas ações.
- **R5. Ação que usa o efeito de outra sem o custo**: há forma oficial de "próxima ação sem custo"? Se não houver,
  propor a menor alternativa (por exemplo, ações gêmeas sem custo, liberadas pela Reinscrição por 1 uso).
- **R6. Patamar do personagem** (`tier`) para o número de Artigos de Pesquisa: campo e linha.
- **R7. Ação de teste de Reação** com Dificuldade dada pelo mestre: molde no SRD (Mestre de Armadilhas).

## Estrutura nova
```
data/classes/arqueologo.json      classe, subclasses, habilidades (mesmo formato do pistoleiro.json)
scripts/arqueologo.js             Artigos de Pesquisa, runas, Reinscrição
templates/aba-aqua.hbs            blocos Artigos e Runas
```
Chaves: `classe:arqueologo…`, `subclasse:cacador-de-reliquias…`, `subclasse:escriba-silvestre…` (formato da
Fase 1). Flags do ator: `flags["aqua-rpg"].artigos = {temas: [..4], trocaUsadaNaSessao}`,
`.runas = [<slug>…]`.

## Testes e conferência
- `npm test`: dados da classe (Evasão, PV, domínios, conjuração das decisões), limite de runas por
  habilidade, Lua/Estrela só com Runas Superiores, número de artigos por patamar, troca 1×/sessão.
- `docs/verificacao/0.3.0.md`, conferido pelo Maestro no Foundry pelo portal.
- Farol revisa e vota em %. Abaixo de 90% volta para o Forja.
