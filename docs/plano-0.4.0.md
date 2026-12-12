# Fase 2, versão 0.4.0: plano (Maestro)

Pedido do usuário em 2026-12-11: lançar a 0.3.0 e seguir. Versão alvo: **0.4.0**, classe **Cartógrafo** (p. 12–13) e
domínio **Inovação** (p. 33–35, 21 cartas). Depois: 0.5.0 Artífice + domínio Engenho + as regras gerais de
**Engenhoca** e **Manuscrito** (C1, C2), que aparecem nas duas listas de cartas.

Continua valendo `docs/plano-fase1.md` (7 regras, chaves, zip), os planos 0.2.0 e 0.3.0 (ficha Aqua, sentinela de
sessão, bônus de ataque, formas sem patch) e a seção 0.4 de `docs/referencias/aqua-pdf.md`, que vence o PDF:
- Corredor de Linhas Ley e Construtor de Mundos conjuram com **Instinto** (o PDF imprime Acuidade e Conhecimento).
- "Por dia" / "início do dia" = **descanso longo** (Q14).
- Recordação Cerebral custa 3 (o PDF).

## Escopo
1. **Domínio Inovação**: as 21 cartas, registradas no Homebrew como o Flagelo (ícone e banner em
   `assets/dominios/`, arte `assets/cartas/InovacaoCarta.jpg`). Mesmo nível de automação do Flagelo na 0.1.0: custos,
   usos, recursos, efeitos simples e condições; o resto no texto com `mecanica`. Subtipo Engenhoca/Manuscrito em
   flag (CF2), **sem** a regra geral (fica para a 0.5.0; o texto da carta diz isso).
   - Toque da Inovação: molde *-Touched* (Bone-Touched), "uma vez por dia" = descanso longo.
   - Aprimoramento Magitecnológico: efeito +2 no atributo escolhido no alvo (ver R3).
2. **Classe Cartógrafo**: Valor + Inovação, Evasão 9, PV 6, itens de classe (2 opções pelo ";"), perguntas,
   sugestões de criação (molde: classes oficiais de Valor e atributo de conjuração Instinto).
   - Esperança **Deslocamento Coordenado** (CA2): ação 3 Esperança; teleporte fica com a mesa.
   - **Mapas Arcanos** (CA3): bloco na aba Aqua. Botão "Criar mapas" rola 1d4 + Conjuração e guarda o número;
     liberado 1× por descanso longo (Q14), e criar de novo apaga os anteriores. Lista de **portadores** (atores do
     mundo escolhidos pelo jogador, até o número de mapas) em flag; outras habilidades (Salvaguarda, Trânsito
     Vinculado) citam essa lista no texto.
3. **Corredor de Linhas Ley** (Instinto): Vetor de Emboscada, Deslize Ley, Trânsito Vinculado (texto ligado ao
   Deslocamento). **Rastro de Tinta** (CL3): ação que aplica o status "Marcado por Tinta" da 0.2.0 no alvo (a
   Reação 13 é da mesa; ver R1). **Cascata de Tinta** (CL4): mesma ação para vários alvos. **Salvaguarda Ley** (CL5):
   texto + `mecanica` (troca de PV entre atores fica manual nesta versão).
4. **Construtor de Mundos** (Instinto): Cartografia Viva, Terreno Hostil, Coordenadas Ancoradas, Redesenho Zonal
   (texto). **Redesenho Topográfico** (CM3): ação que rola 1d6 + Conjuração zonas; com Redesenho Maior, 1d12 (ver R2).
5. Ícones das habilidades da biblioteca do Foundry; arte da classe `assets/Classes/Cartografo.png` e das subclasses
   `assets/cartas/CorredorLinhasLeysCarta.jpg` e `assets/cartas/construtorDeMundosCarta.jpg`.

Fora: regras gerais de Engenhoca e Manuscrito, Estrutura Integrada, Teoria da Repetição, Risco Calculado,
Libertação Mental e Grande Projeto (só texto com `mecanica`), troca de PV da Salvaguarda.

## Reconhecimento (Sonar)
Registrar em `docs/referencias/sistema-formatos.md`, seção 13, com linha do build ou caminho do pack.
- **R1. Ação que aplica status do módulo** (`aqua-marcado-por-tinta`, registrado em `CONFIG.statusEffects`): o mesmo
  molde do Golpe Imobilizante (efeito com `statuses`) funciona com um status de módulo? Duração "até o fim da cena".
- **R2. Ação que só rola uma quantidade** (1d4 + Conjuração; 1d6/1d12 + Conjuração) e mostra no chat: molde oficial
  (ação com roll sem dualidade? `diceRoll`?) e como trocar o dado quando o ator tem outra habilidade (Redesenho Maior).
- **R3. +2 num atributo escolhido pelo alvo**: molde oficial de efeito em `system.traits.<x>.value` com escolha (ou
  três efeitos) e duração "até o fim do próximo turno" / "até o fim da cena".
- **R4. Toque da Inovação**: ler a carta oficial *-Touched* de Codex ou Sage com efeito permanente para copiar a forma
  (condição de 4 cartas do domínio na mão).
- **R5. Recarga por descanso longo de um botão do módulo** (Mapas Arcanos): o descanso longo deixa rastro que um
  módulo lê (mensagem com `movePath` longRest, como na 0.3.0)? Basta reaproveitar `ehDescanso`.
- **R6. Cartas de domínio com várias ações à escolha e reação**: confirmar que o formato usado no Flagelo serve para
  Vestimenta Adaptativa (reação com Conjuração contra a Dificuldade do ataque) e Emissor Reativo.

## Estrutura nova
```
data/dominios/inovacao.json        21 cartas (formato do flagelo.json)
data/classes/cartografo.json       classe, subclasses, habilidades
scripts/cartografo.js              Mapas Arcanos e portadores
templates/aba-aqua.hbs             bloco Mapas Arcanos
```
Chaves: `carta:inovacao:<slug>`, `classe:cartografo…`, `subclasse:corredor-de-linhas-ley…`,
`subclasse:construtor-de-mundos…`. Flags do ator: `flags["aqua-rpg"].mapas = {total, portadores: [actorId…],
usadoNoDescanso}`.

## Testes e conferência
- `npm test`: 21 cartas (níveis, tipos, custos de troca do inventário), subtipo em flag, conjuração Instinto nas duas
  subclasses, dado do Redesenho (d6 → d12), limite de portadores.
- `docs/verificacao/0.4.0.md`, conferido pelo Maestro no Foundry pelo portal.
- Farol revisa e vota em %. Abaixo de 90% volta para o Forja.
