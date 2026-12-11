# Sistema Daggerheart instalado: o que foi conferido

Conferido em 2026-12-11 no sistema instalado, só leitura:
`%LOCALAPPDATA%/FoundryVTT/Data/systems/daggerheart` (código empacotado em `build/daggerheart.js`).
**[V]** = visto no código desta versão (linha do `build/daggerheart.js`). **[P]** = visto no pack do
SRD por texto, sem ler a ação. Nada aqui foi tirado de memória.

Referência anterior (2.12.1) do mesmo autor: `modules/edgeheart-cyberpunk/docs/referencias/daggerheart-sistema.md`.
Hooks, `game.system.api`, fichas, Item Browser e Level Up estão documentados lá; serão conferidos
de novo na 2.12.4 antes de usar, na Fase 1.

## Versão
- **[V]** `system.json`: version **2.12.4**, Foundry mínimo 14.364, verificado 14.369, máximo 14.
- Módulos instalados no mesmo Foundry: `babele` 2.9.1, `lib-wrapper`, `edgeheart-cyberpunk`.
  `lib-wrapper` faz patch de protótipo: **não usar** (regra 1).

## Condições (`CONFIG.DH.GENERAL.conditions()`, linha 248)
- **[V]** `vulnerable`, `hidden`, `restrained` + as de derrota (`unconscious`, `dead`…).
- Não existem: Atordoado, Sangrando, Em Chamas, Camuflado, Invisível, Intimidado, Marcado por Tinta.

## Cartas de domínio (`DHDomainCard`, linha ~39885)
- **[V]** `CONFIG.DH.DOMAIN.cardTypes` (linha 1106): `ability`, `spell`, `grimoire`.
- **[V]** Schema: `domain` (escolhas de `CONFIG.DH.DOMAIN.allDomains`), `level`, `recallCost`,
  `type`, `inVault`, `vaultActive`, `loadoutIgnore`, `domainTouched`; `metadata` com
  `hasResource`, `hasActions`, `hasDescription`.

## Recurso de item (`BaseDataItem.defineSchema`, linha 24698)
- **[V]** Para itens com `hasResource` (carta de domínio, feature, e outros): `system.resource =
  {type: simple|diceValue|die, value, max (fórmula), icon, recovery, progression:
  increasing|decreasing, diceStates, dieFaces}`.
- **[V]** `recovery` usa `CONFIG.DH.GENERAL.refreshTypes` (linha 702): `scene`, `session`,
  `shortRest`, `longRest`. **Não há recarga por dia.**
- **[V]** `DHFeature` tem `hasResource: true` (linha 24956).
- **[V]** Custos de ação podem sair do recurso do item: `itemAbilityCosts` = `resource`, `quantity`
  (linha 721; `CostField.getItemIdCostResource`, linha 37659).

## Recursos do personagem (`CONFIG.DH.RESOURCE`, linha ~2296)
- **[V]** `character.custom: {}` com o comentário "module stuff goes here"; também para
  `adversary` e `companion`. Recursos opcionais do sistema: `favor`, `focus`.

## Ações (`module/data/action`, empacotadas)
- **[V]** Classes: `DHDamageAction`, `DHAttackAction`, `DHEffectAction`, `DHHealingAction`,
  `DHMacroAction`, `DHSummonAction`, `DHTransformAction`, `DHEvolutionAction`, `DHGroupedAction`,
  `DhCountdownAction` (linhas 11198–11569).

## Contagens
- **[V]** `countdownTypes` e `countdownProgressionTypes` em `CONFIG.DH.GENERAL` (linhas 763, 865);
  modelos `DhCountdowns`/`DhCountdown` (linhas 30861, 30965).

## Packs do SRD (modelos candidatos, [P])
- `ancestries`: "Amphibious" ("You can breathe and move naturally underwater."), "Shell",
  "Fearless"; "Scales" aparece no pack. Ler o JSON da ação antes de copiar.
- `classes`/`subclasses`: "Cloaked" existe como texto de feature (não é condição do sistema).
- `domains`: há cartas com marcadores ("place a number of tokens equal to your Knowledge on this
  card").
