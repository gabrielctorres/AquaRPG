# Formatos e APIs do sistema Daggerheart 2.12.4 (Fase 1)

Conferido em 2026-12-11 pelo Sonar. Só leitura. Nada aqui veio de memória.

Fontes:
- **[B:n]** = linha `n` de `%LOCALAPPDATA%/FoundryVTT/Data/systems/daggerheart/build/daggerheart.js` (2.12.4, 50 535 linhas).
- **[S:arquivo]** = `src/packs/<pack>/<arquivo>` do repositório `Foundryborne/daggerheart`, **tag 2.12.4**
  (clone raso no scratchpad, fora do projeto; nada copiado para o módulo).
- **[F:arquivo:n]** = core do Foundry instalado, 14.369 (`%LOCALAPPDATA%/Programs/Foundry Virtual Tabletop/resources/app/`).
- **Conferência cruzada:** li os packs LevelDB **instalados** (`systems/daggerheart/packs/*`) com um leitor de SSTable
  próprio (scratchpad, sem dependência) e comparei o campo `system` de todos os documentos citados aqui com o
  `src/packs` da tag: **todos iguais** (Ranger, Hold Them Off, Square Up, Call Of The Slayer, Strategic Approach,
  Bone-Touched, Hold the Line, Drakona, Scales, Amphibious, Seaborne, Know the Tide, as 4 armas e 2 armaduras da seção 6).
  Os `_id` abaixo são os do pack instalado.
- No LevelDB os efeitos embutidos ficam em chaves próprias `!items.effects!<itemId>.<effectId>` e o item guarda só a
  lista de ids. Isso é detalhe do disco: pela API (`Item.createDocuments(..., {pack, keepId: true})`) passa-se o array
  `effects` completo, como nos JSON abaixo.

---

## 1. JSON dos documentos oficiais

Campos `_key`, `_stats`, `sort` e `folder` são do formato de pack; o `folder` é o `_id` da pasta (seção 2).

### 1.1 Classe: Ranger — [S:classes/class_Ranger_BTyfve69LKqoOi9S.json], schema `DHClass` [B:39528-39582]
```json
{
  "name": "Ranger", "type": "class", "_id": "BTyfve69LKqoOi9S",
  "img": "icons/weapons/bows/shortbow-recurve-yellow-blue.webp",
  "folder": null,
  "system": {
    "description": "<p>…</p>",
    "domains": ["bone", "sage"],
    "classItems": [],
    "hitPoints": 6,
    "evasion": 12,
    "features": [
      { "type": "hope",  "item": "Compendium.daggerheart.classes.Item.2Cyb9ZeuAesf5Sb3" },
      { "type": "class", "item": "Compendium.daggerheart.classes.Item.ncLx2P8BOUtrAD38" }
    ],
    "inventory": {
      "take":    ["Compendium.daggerheart.classes.Item.hMST9iizQP1yz0MG", "…uoG5iq09mxJPXfmk", "…zqeXrJTd1geX73Pw"],
      "choiceA": ["Compendium.daggerheart.consumables.Item.tPfKtKRRjv8qdSqy", "Compendium.daggerheart.consumables.Item.b6vGSPFWOlzZZDLO"],
      "choiceB": ["Compendium.daggerheart.classes.Item.eslejbiZRH6ODh9U", "Compendium.daggerheart.classes.Item.8k76EgktQXFWHf8r"]
    },
    "characterGuide": {
      "suggestedTraits": { "agility": 2, "strength": 0, "finesse": 1, "instinct": 1, "presence": -1, "knowledge": 0 },
      "suggestedPrimaryWeapon": "Compendium.daggerheart.weapons.Item.p9tdjQr2AZP19RYm",
      "suggestedSecondaryWeapon": null,
      "suggestedArmor": "Compendium.daggerheart.armors.Item.nibfdNtp2PtxvbVz"
    },
    "isMulticlass": false,
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "backgroundQuestions": ["…", "…", "…"],
    "connections": ["…", "…", "…"],
    "gmNotes": "",
    "levelupOptionTiers": { "2": {}, "3": {}, "4": {} }
  },
  "effects": [], "flags": {}
}
```
- `domains`: `ArrayField(StringField())` sem `choices` [B:39545]. `classItems`, `inventory.*`: arrays de
  `DocumentUUIDField({type:'Item'})` [B:39542-39543]. `characterGuide.suggested*`: `DocumentUUIDField({type:'Item'})`.
- `features`: `ItemLinkFields` = array de `{type, item}`; `type` ∈ `CONFIG.DH.ITEM.featureSubTypes`
  (`primary, secondary, hope, class, foundation, specialization, mastery`) [B:2456, B:39124-39146]. A
  **Esperança** é a feature com `type: "hope"`; `hopeFeatures`/`classFeatures` filtram por isso [B:39595-39600].
- `attribution` (todo item): `{source, page, campaignFrame, artist}` [B:24700-24706].
- **Itens de classe** do SRD: os 2 itens de `inventory.choiceB` são `loot` na pasta `Class Items/<Classe>`
  (ex.: Ranger = "Trophy from your First Kill" `eslejbiZRH6ODh9U`, "Broken Compass" `8k76EgktQXFWHf8r`).
  `classItems` está vazio em **todas** as 13 classes da tag. `take` = pasta `Class Items/Standard Take` (corda,
  suprimentos, tocha); `choiceA` = poções do pack `consumables`.
- Loot de classe (Trophy), formato mínimo: `{"type":"loot","system":{"description":"","quantity":1,"actions":{},"attribution":{},"gmNotes":""},"effects":[]}`.
- A classe **não** lista subclasses. A subclasse aponta para a classe (`linkedClass`, 1.2) e o sistema procura em
  **todos** os `game.packs` pelo índice `system.linkedClass === class.sourceUuid` (`fetchSubclasses` [B:39620-39634];
  filtro da criação de personagem [B:5729-5732]). Pack de módulo entra.

### 1.2 Subclasse sem conjuração: Call Of The Slayer — [S:subclasses/subclass_Call_Of_The_Slayer_bcNe5qP3o6CKadhK.json], `DHSubclass` [B:40196-40226]
```json
{
  "name": "Call Of The Slayer", "type": "subclass", "_id": "bcNe5qP3o6CKadhK",
  "img": "icons/skills/melee/weapons-crossed-swords-yellow.webp",
  "folder": "aTyhcJgENR9uI7u4",
  "system": {
    "description": "<p>Play the Call of the Slayer if you want to strike down adversaries with immense force.</p>",
    "spellcastingTrait": null,
    "features": [
      { "type": "foundation",     "item": "Compendium.daggerheart.subclasses.Item.1hF5KGKQc2VKT5O8" },
      { "type": "specialization", "item": "Compendium.daggerheart.subclasses.Item.HAqtoKUTrk8Mip1n" },
      { "type": "mastery",        "item": "Compendium.daggerheart.subclasses.Item.dHgAnbt9m1KsQFmp" }
    ],
    "featureState": 1,
    "isMulticlass": false,
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "linkedClass": "Compendium.daggerheart.classes.Item.xCUWwJz4WSthvLfy",
    "gmNotes": ""
  },
  "effects": [], "flags": {}
}
```
- **`spellcastingTrait` das subclasses sem magia = `null`.** Na tag há 6 assim: Call Of The Brave, Call Of The Slayer
  (Warrior), Stalwart, Vengeance (Guardian), Juggernaut, Martial Artist (Brawler). As outras 20 usam um traço
  (`agility`, `strength`, `instinct`, `knowledge`, `finesse`, `presence`).
- Schema: `StringField({choices: CONFIG.DH.ACTOR.abilities, nullable: true, initial: null})` [B:40213-40219].
  O sistema trata `null`: `getDescriptionData` só mostra o traço se houver [B:40288-40290];
  `spellcastModifierTrait` cai em `undefined` → `spellcastModifier` = 0 [B:35819-35828].
- Uma subclasse pode ter **mais de uma** feature do mesmo `type` (Call Of The Brave: 2× `foundation`).
- A feature de subclasse fica ativa por `granter.identifier` vs. `featureState` (fundação sempre; especialização com
  estado ≥ 2; maestria ≥ 3) [B:35938-35940]. Nos packs, `granter` é `null` (o sistema preenche ao adicionar no ator).

### 1.3 Feature de classe com custo em Esperança: Hold Them Off (Esperança do Ranger) — [S:classes/feature_Hold_Them_Off_2Cyb9ZeuAesf5Sb3.json], `DHFeature` [B:24954-24999]
```json
{
  "folder": "onLJZkd7ZOMBaFMG",
  "name": "Hold Them Off", "type": "feature", "_id": "2Cyb9ZeuAesf5Sb3",
  "img": "icons/magic/defensive/barrier-shield-dome-deflect-teal.webp",
  "system": {
    "description": "<p><strong>Spend 3 Hope</strong> when you succeed on an attack with a weapon to use that same roll against two additional adversaries within range of the attack.</p>",
    "resource": null,
    "actions": {
      "yhVUna5biFAN0o2Y": {
        "type": "effect",
        "_id": "yhVUna5biFAN0o2Y",
        "systemPath": "actions",
        "description": "",
        "chatDisplay": true,
        "actionType": "action",
        "cost": [ { "scalable": false, "key": "hope", "value": 3, "step": null, "itemId": null, "consumeOnSuccess": false } ],
        "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
        "effects": [],
        "target": { "type": "any", "amount": null },
        "name": "Spend Hope",
        "img": "icons/magic/defensive/barrier-shield-dome-deflect-teal.webp",
        "range": "",
        "baseAction": false,
        "originItem": { "type": "itemCollection" },
        "triggers": [],
        "areas": []
      }
    },
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "gmNotes": "",
    "granter": null,
    "featureForm": "passive",
    "actorResources": []
  },
  "effects": [], "flags": {}
}
```
Schema da feature: `granter {id, type, multiclass, identifier}|null`, `featureForm` ∈ `passive|action|reaction|evolution`
[B:2398-2403], `actorResources: SetField(String)`; herda `description`, `gmNotes`, `resource` e `actions` de
`BaseDataItem` porque `hasDescription/hasResource/hasActions = true` [B:24954-24965].

### 1.4 Ações: campos (vale para feature, carta, arma…)
- `system.actions` = `ActionCollectionField` (TypedObjectField) [B:18502]: **objeto indexado pelo `_id` da ação**, e o
  `_id` interno é o mesmo da chave.
- Base `DHBaseAction` [B:10799-10821]: `_id` (DocumentIdField, 16 caracteres), `systemPath` ("actions"), `type`,
  `baseAction`, `name`, `description`, `img`, `chatDisplay`, `originItem`, `actionType`, `targetUuid`, `triggers`;
  e os `extraSchemas` `areas, cost, uses, range` [B:10800].
- `type` (classe da ação): `attack, beastform, countdown, damage, effect, healing, macro, summon, transform,
  evolution, grouped…` (`CONFIG.DH.ACTIONS.actionTypes`, [B:2811]). `effect` acrescenta `effects` e `target` [B:11391];
  `damage` acrescenta `damage, target, effects` [B:11199]; `attack` = damage + `roll, save` [B:11240].
- `actionType` (momento): valores usados nos packs: `action` (1626×), `reaction` (32×), `passive` (22×).
- `cost[]` [B:37480-37503]: `{key (padrão "hope"), itemId|null, value, scalable, step|null, consumeOnSuccess}`.
  `key` ∈ `hitPoints, stress, hope, armor, fear, resource` [B:734-760] e, para item, `resource|quantity` [B:721-732].
  **Custo do recurso do próprio item:** `{"key": "resource", "itemId": "<_id do próprio item>"}` (Strategic Approach,
  1.5); o valor sai de `this.parent.resource` [B:37659-37670]. Com `stableId`, `itemId` = o `_id` estável do item.
- `uses` [B:37845-37862]: `{value|null, max (FormulaField, ex. "1" ou ""), recovery|null, consumeOnSuccess}`;
  `recovery` ∈ `scene, session, shortRest, longRest` [B:702-719]. **"Uma vez por descanso"** no SRD =
  `max: "1", recovery: "shortRest"` (Bone-Touched, 1.6).
- `target` [B:37960-37975]: `{type ∈ self|friendly|hostile|any, amount|null}` [B:128-149].
- `range`: string; nos packs: `""`, `"self"`, `"melee"`, `"veryClose"`, `"close"`, `"far"`, `"veryFar"`.
- `effects[]` da ação [B:38073-38085]: `{_id, onSave}`, onde `_id` aponta para um ActiveEffect **do próprio item**
  (array `effects` do item). Ver 1.8.
- `triggers[]`: ex. `{trigger: "fearRoll", triggeringActorType: "self", command: "<js>"}` (Know the Tide, 1.10).
  Tipos: `dualityRoll`, `fearRoll`, `postDamageReduction` [B:3117-3135].

### 1.5 Carta de domínio com custo e recurso: Strategic Approach (Bone 2) — [S:domains/domainCard_Strategic_Approach_5b1awkgTmMp3FVrm.json], `DHDomainCard` [B:39884-39931]
```json
{
  "name": "Strategic Approach",
  "img": "systems/daggerheart/assets/icons/domains/domain-card/bone.png",
  "type": "domainCard",
  "folder": "Q9rmrfeKqcqBNnWc",
  "_id": "5b1awkgTmMp3FVrm",
  "system": {
    "description": "<p>After a long rest, place a number of tokens equal to your Knowledge on this card (minimum 1). …</p>",
    "domain": "bone",
    "recallCost": 1,
    "level": 2,
    "type": "ability",
    "resource": {
      "type": "simple",
      "value": 0,
      "max": "max(@system.traits.knowledge.value, 1)",
      "icon": "fa-solid fa-bullseye",
      "recovery": "longRest",
      "progression": "decreasing",
      "diceStates": {},
      "dieFaces": "d4"
    },
    "actions": {
      "jTC0GbsBpGmaQLi7": {
        "type": "effect", "_id": "jTC0GbsBpGmaQLi7", "systemPath": "actions",
        "description": "<p>…</p>", "chatDisplay": true, "actionType": "action",
        "cost": [ { "key": "resource", "itemId": "5b1awkgTmMp3FVrm", "value": 1, "scalable": false, "step": null, "consumeOnSuccess": false } ],
        "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
        "effects": [],
        "target": { "type": "any", "amount": null },
        "name": "Spend Token", "img": "icons/skills/targeting/crosshair-arrowhead-blue.webp",
        "range": "", "baseAction": false, "originItem": { "type": "itemCollection" }, "triggers": [], "areas": []
      }
    },
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "gmNotes": "",
    "inVault": false,
    "vaultActive": false,
    "loadoutIgnore": false,
    "domainTouched": null
  },
  "effects": [], "flags": {}
}
```
- Recurso (`BaseDataItem`, [B:24720-24752]): `type` ∈ `simple|diceValue|die` [B:2466-2479]; `max` = fórmula;
  `recovery` ∈ refreshTypes; `progression` ∈ `increasing|decreasing` [B:2481-2490]. Item sem recurso: `"resource": null`.
- `type` da carta ∈ `ability|spell|grimoire` [B:1106-1122]. `level`, `recallCost`: inteiros.
- Outras cartas oficiais com recurso + custo `resource` para comparar: Second Wind, Towering Stalk, Premonition,
  Healing Field, Inspirational Words, Thorn Skin (hope + resource, `uses 1/shortRest`), Umbral Veil (recovery `scene`).

### 1.6 Carta *-Touched*: Bone-Touched (Bone 7) — [S:domains/domainCard_Bone_Touched_ON5bvnoQBy0SYc9Y.json]
```json
{
  "name": "Bone-Touched", "type": "domainCard", "_id": "ON5bvnoQBy0SYc9Y",
  "img": "systems/daggerheart/assets/icons/domains/domain-card/bone.png",
  "folder": "i5iDLXMZLc0ckWI5",
  "system": {
    "description": "<p>When 4 or more of the domain cards in your loadout are from the Bone domain, gain the following benefits:</p><ul><li …><p>+1 bonus to Agility</p></li><li …><p>Once per rest, you can <strong>spend 3 Hope</strong> to cause an attack that succeeded against you to fail instead.</p></li></ul>",
    "domain": "bone", "recallCost": 2, "level": 7, "type": "ability",
    "actions": {
      "pRSiIoh4Bzk5I9ej": {
        "type": "effect", "_id": "pRSiIoh4Bzk5I9ej", "systemPath": "actions",
        "description": "<p>Once per rest, you can <strong>spend 3 Hope</strong> …</p>",
        "chatDisplay": true, "actionType": "action",
        "cost": [ { "scalable": false, "key": "hope", "value": 3, "step": null, "consumeOnSuccess": false, "itemId": null } ],
        "uses": { "value": null, "max": "1", "recovery": "shortRest", "consumeOnSuccess": false },
        "effects": [],
        "target": { "type": "self", "amount": null },
        "name": "Spend Hope", "img": "icons/magic/holy/barrier-shield-winged-blue.webp",
        "range": "", "baseAction": false, "originItem": { "type": "itemCollection" }, "triggers": [], "areas": []
      }
    },
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "domainTouched": 4,
    "gmNotes": "", "resource": null, "inVault": false, "vaultActive": false, "loadoutIgnore": false
  },
  "effects": [
    {
      "name": "Bone Touched", "type": "base", "_id": "P6hYkkI64FqIcMoP",
      "img": "icons/magic/death/bones-crossed-orange.webp",
      "system": {
        "changes": [ { "key": "system.traits.agility.value", "type": "add", "value": 1, "priority": null, "phase": "initial" } ],
        "duration": { "description": "" },
        "rangeDependence": null, "stacking": null, "targetDispositions": [], "conditionals": []
      },
      "disabled": false,
      "duration": { "value": null, "units": "seconds", "expiry": null, "expired": false },
      "description": "<p>+1 bonus to Agility</p>",
      "tint": "#ffffff", "transfer": true, "statuses": [], "start": null, "showIcon": 1, "folder": null, "flags": {}
    }
  ],
  "flags": {}
}
```
- **`domainTouched` (número, `nullable`)** [B:39926-39929]: quantas cartas do mesmo domínio o personagem precisa ter
  fora do cofre. `isDomainTouchedSuppressed` conta `items` do ator com `!inVault && system.domain === este.domain`
  [B:39942-39949]. O `DhActiveEffect.isSuppressed` suprime os efeitos (`transfer: true`) de carta com cofre inativo
  ou Touched não cumprido [B:41684-41705]. A **ação** continua disponível; só os efeitos passivos são suprimidos.
- As 10 cartas Touched da tag usam `domainTouched: 4`.
- **ActiveEffect v14 do sistema** (`BaseEffect`, [B:34446-34530]): as mudanças ficam em **`system.changes`**, cada uma
  `{key, type (add|override|…), value, priority, phase: "initial"}` [B:34455-34478]. `system.duration.type` ∈
  `temporary, act, scene, shortRest, longRest` [B:2655]. Não usar o `changes` de topo das versões antigas.

### 1.7 Ancestralidade: Drakona + Scales — [S:ancestries/ancestry_Drakona_VLeOEqkLS0RbF0tB.json], [S:ancestries/feature_Scales_u8ZhV962rNmUlzkp.json], `DHAncestry` [B:39151-39170]
```json
{
  "name": "Drakona", "type": "ancestry", "_id": "VLeOEqkLS0RbF0tB",
  "img": "icons/creatures/reptiles/dragon-horned-blue.webp",
  "folder": null,
  "system": {
    "description": "<p>Drakona resemble wingless dragons in humanoid form and possess a powerful elemental breath.</p>",
    "features": [
      { "type": "primary",   "item": "Compendium.daggerheart.ancestries.Item.u8ZhV962rNmUlzkp" },
      { "type": "secondary", "item": "Compendium.daggerheart.ancestries.Item.sRaE3CgkgjBF1UpV" }
    ],
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "loreReference": "drakona",
    "gmNotes": ""
  },
  "effects": [], "flags": {}
}
```
```json
{
  "folder": "dSAccOl5ccgXPyje",
  "name": "Scales", "type": "feature", "_id": "u8ZhV962rNmUlzkp",
  "img": "icons/commodities/leather/scales-brown.webp",
  "system": {
    "description": "<p>Your scales act as natural protection. When you would take Severe damage, you can <strong>mark a Stress</strong> to mark 1 fewer Hit Points.</p>",
    "resource": null, "actions": {},
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "gmNotes": "", "granter": null, "featureForm": "passive", "actorResources": []
  },
  "effects": [
    {
      "name": "Scales", "type": "base", "_id": "b6Pkwwk7pgBeeUTe",
      "img": "icons/commodities/leather/scales-brown.webp",
      "system": {
        "changes": [ { "key": "system.rules.damageReduction.stressDamageReduction.severe.cost", "type": "override", "value": 1, "priority": null, "phase": "initial" } ],
        "duration": { "description": "" },
        "rangeDependence": null, "stacking": null, "targetDispositions": [], "conditionals": []
      },
      "disabled": false,
      "duration": { "value": null, "units": "seconds", "expiry": null, "expired": false },
      "description": "<p>When you would take Severe damage, you can mark a Stress to mark 1 fewer Hit Points.</p>",
      "tint": "#ffffff", "transfer": true, "statuses": [], "start": null, "showIcon": 1, "folder": null, "flags": {}
    }
  ],
  "flags": {}
}
```
- **Ancestralidade referencia features por UUID**, em `ItemLinkFields` `{type: "primary"|"secondary", item: <UUID>}`.
  `prepareBaseData` ordena primary antes de secondary [B:39180-39189].
- `loreReference`: id em `CONFIG.DH.lore.ancestry` ou UUID de JournalEntry; `StringField({required, blank:false, nullable:true})`
  [B:39169]. Para ancestralidade nova: `null` (ou o UUID de um diário do módulo; o sistema resolve `CONFIG.DH.lore.ancestry[ref] ?? ref` e só cria link se contiver `JournalEntry.`, [B:39210-39212]).
- **Scales** é automatizada só com o efeito passivo acima: `system.rules.damageReduction.stressDamageReduction.{severe|major|minor}.cost`
  (`NumberField` inteiro) [B:35258-35265, B:35684-35690]. O sistema oferece a troca na redução de dano [B:25896-25910, B:7577-7580].
- **Amphibious** (2 features com o mesmo nome: `GVhmLouGq9GWCsN8` usada por Ribbet, `kFuNdXalIInsFRlh` por Tidekin):
  **só texto**. `"description": "<p>You can breathe and move naturally underwater.</p>"`, `"actions": {}`,
  `"effects": []`, `featureForm: "passive"`. Não há flag nem efeito; o modelo para "Habitante do Oceano" é texto puro.

### 1.8 ActiveEffect que aplica condição nativa, ligado a uma ação
Modelo: Square Up (Brawler, Esperança) — [S:classes/feature_Square_Up_pPP9dHHa00lekbuu.json]
```json
"actions": {
  "XfoeOZCHYYL0phnw": {
    "type": "effect", "_id": "XfoeOZCHYYL0phnw", "systemPath": "actions", "baseAction": false,
    "description": "", "chatDisplay": true, "originItem": { "type": "itemCollection" },
    "actionType": "action", "triggers": [], "areas": [],
    "cost": [ { "scalable": false, "key": "hope", "value": 3, "itemId": null, "step": null, "consumeOnSuccess": false } ],
    "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
    "effects": [ { "_id": "h8qyEkcZV8tP9cle", "onSave": false } ],
    "target": { "type": "any", "amount": 1 },
    "name": "Spend Hope",
    "range": "close"
  }
},
"effects": [
  {
    "name": "Square Up", "type": "base", "_id": "h8qyEkcZV8tP9cle",
    "img": "icons/magic/death/skull-energy-light-white.webp",
    "description": "", "disabled": false,
    "transfer": false,
    "statuses": ["vulnerable"],
    "system": { "changes": [], "duration": { "description": "", "type": "" }, "rangeDependence": null, "stacking": null, "targetDispositions": [], "conditionals": [] },
    "start": { "time": 0, "combat": null, "combatant": null, "initiative": null, "round": null, "turn": null },
    "duration": { "value": null, "units": "seconds", "expiry": null, "expired": false },
    "tint": "#ffffff", "showIcon": 1, "folder": null, "flags": {}
  }
]
```
Regra (vista em 25 ações oficiais, todas iguais):
1. O efeito mora no array `effects` **do próprio item**, com **`transfer: false`** (não passa ao dono) e
   **`statuses: ["vulnerable"|"restrained"|"hidden"]`**, `system.changes: []`.
2. A ação (tipo `effect`, `attack` ou `damage`) lista `effects: [{"_id": "<id do efeito>", "onSave": false}]`.
3. O alvo vem de `target` (`any`, `amount: 1`) e `range`.

Restrained igual: Hold the Line (Valor 9) [S:domains/domainCard_Hold_the_Line_kdFoLo3KXwn4LqTG.json], ação `Restrain`
(`range: "veryClose"`, `target {any, 1}`) → efeito `WTYg0b8nE1XbnMiA` com `statuses: ["restrained"]`,
`system.duration.type: "temporary"`, `transfer: false`. A mesma carta tem outro efeito **sem** status
(`statuses: []`) só para descrever a duração. Hidden: Vanishing Dodge (efeito `kxal5WfDr3hTHYpb`).
- Uma exceção: Grappling (subclasse) usa `transfer: true` com `restrained`. Para "aplicar no alvo", o padrão é `transfer: false`.
- Condições do sistema: `CONFIG.DH.GENERAL.conditions()` = `vulnerable`, `hidden`, `restrained` + derrota [B:248-270];
  entram em `CONFIG.statusEffects` no `setup` [B:50235-50243].
- `onSave: true` = só aplica se o alvo falhar no teste (usado com `save` de ações `attack`).

### 1.9 Comunidade: Seaborne + Know the Tide — [S:communities/community_Seaborne_o5AA5J05N7EvH1rN.json], `DHCommunity` [B:39789-39808]
```json
{
  "name": "Seaborne", "type": "community", "_id": "o5AA5J05N7EvH1rN",
  "img": "icons/environment/settlement/ship.webp",
  "folder": null,
  "system": {
    "description": "<p>Being part of a seaborne community means you lived on or near a large body of water.</p>",
    "features": [ "Compendium.daggerheart.communities.Item.07x6Qe6qMzDw2xN4" ],
    "attribution": { "source": "Daggerheart SRD", "page": null, "artist": "" },
    "loreReference": "seaborne",
    "gmNotes": ""
  },
  "effects": [], "flags": {}
}
```
- **Diferença importante:** em `community`, `features` é **array simples de strings UUID**
  (`ArrayField(DocumentUUIDField({type:'Item'}))`, [B:39805]); em `ancestry`, `class` e `subclass` é array de
  `{type, item}` (`ItemLinkFields`).

### 1.10 Feature com recurso e gatilho: Know the Tide — [S:communities/feature_Know_the_Tide_07x6Qe6qMzDw2xN4.json]
`resource: {type:"simple", value:0, max:"@system.levelData.level.current", icon:"fa-solid fa-water", recovery:"session", progression:"increasing", diceStates:{}, dieFaces:"d4"}`;
ação `tFlus34KotJjHfTe` (`type: effect`, `cost: []`) com `triggers: [{trigger: "fearRoll", triggeringActorType: "self", command: "<js que devolve {updates:[{key:'resource', itemId: this.item.id, target: this.item, value: 1}]}>"}]`.
(É código em string dentro do item; regra 7 do plano: categoria C/E fica só texto na 0.1.0.)

---

## 2. Pastas dos compêndios oficiais

Pasta = documento `Folder` com `{type: "Item", folder: <_id pai>|null, name, color, sorting: "a"|"m", sort, description: "", flags: {}}`
(ex.: [S:classes/folders_Ranger_onLJZkd7ZOMBaFMG.json]).

| Pack | Raiz | Onde fica cada coisa |
|---|---|---|
| `classes` | item `class` na **raiz** (`folder: null`) | `Class Features/<Classe>/` (Esperança + features de classe, `feature`); `Class Items/<Classe>/` (2 `loot` de `choiceB`); `Class Items/Standard Take/` (loot do `take`) |
| `subclasses` | `<Classe>/` (pasta por classe, raiz) com os itens `subclass` | `Subclass Features/Foundation Features/<Classe>/`, `…/Specialization Features/<Classe>/`, `…/Mastery Features/<Classe>/` (features); só Brawler: `Subclass Features/Martial Stances/Tier 1..4` |
| `domains` | `<Domínio>/` (10 pastas raiz, `sorting "m"`, com `color`) | `<Domínio>/Level 1` … `Level 10` (`sorting "a"`); ex. Strategic Approach em `Bone/Level 2`, Bone-Touched em `Bone/Level 7` |
| `ancestries` | itens `ancestry` na **raiz** | `Ancestry Features/` (todas as features, plano, sem subpasta) |
| `communities` | itens `community` na **raiz** | `Community Features/` (plano) |

`sorting` das pastas de classe/subclasse: algumas classes usam `"a"`, outras `"m"` (sem padrão). Pasta `Bone`:
`{"name":"Bone","color":"#656768","sorting":"m","folder":null}`.

---

## 3. Setting `daggerheart.Homebrew` e domínio novo

- Registro [B:46005-46012]: `game.settings.register("daggerheart", "Homebrew", {scope: "world", config: false, type: DhHomebrew, onChange: value => value.handleChange()})`.
- Campo `domains` [B:18702-18720]: `TypedObjectField` indexado pelo id, cada entrada
  `{ id: String (required), label: String, src: FilePath (IMAGE), description: HTML, color: Color (padrão "#000000"), invertText: Boolean }`.
  Os domínios do sistema têm o mesmo formato (`arcana: {id, label, src, description, color}`, [B:1002-1075]).
- `CONFIG.DH.DOMAIN.allDomains = () => ({ ...game.system.settings.homebrew.domains, ...domains })` [B:1077]:
  os do sistema **vencem** em conflito de id.
- **Quando é lido:** `game.system.settings.homebrew` é montado no `i18nInit` do sistema [B:50215-50228]. Ao gravar a
  setting, o `onChange` roda `handleChange()` [B:18787-18797], que faz `game.system.settings.homebrew = this`,
  `refreshConfig()` e `resetAndRerenderActors()`. **Não precisa recarregar**: a próxima leitura de `allDomains()` já
  vê o domínio novo (o `onChange` de setting de mundo roda em todos os clientes; ref. `foundry-v14.md` do edgeheart).
- **Validação de `system.domain` da carta** [B:39902-39906]: `StringField({choices: CONFIG.DH.DOMAIN.allDomains, required: true})`.
  O `choices` é a **função**, chamada a cada validação [F:common/data/fields.mjs:1755] (`if (typeof choices === "function") choices = choices();`).
  Logo: o domínio `flagelo` precisa estar no Homebrew **antes** de criar/validar a carta; documento com domínio
  desconhecido é inválido. Em cargas seguintes a setting já está gravada e entra no `i18nInit`, antes de os packs
  serem lidos.
- No `ready` o sistema **remove** do Homebrew qualquer domínio cujo id seja de domínio do sistema [B:50314-50322]:
  não usar ids `arcana, blade, bone, codex, grace, midnight, sage, splendor, valor, dread`.
- Classe: `domains` aceita qualquer string (sem `choices`, [B:39545]); a criação de personagem filtra cartas por
  `system.domain` ∈ `class.system.domains` [B:5723-5726].
- Exemplo funcionando (módulo irmão, 2.12.1): `ensureHomebrewDomains()` em
  `Data/modules/edgeheart-cyberpunk/scripts/main.js:2812-2827` (lê, `toObject()`, mescla `data.domains[id]`,
  `game.settings.set("daggerheart", "Homebrew", data)`), chamado no `ready` (`main.js:5103`).

---

## 4. `game.system.api` e hooks (2.12.4)

### 4.1 API
- Atribuído no `Hooks.once('init')` do sistema [B:50047-50056]:
  `game.system.api = { applications, data: models, models, documents, macros, dice, fields }`.
- `applications` [B:33220-33233] = `{characterCreation, dialogs, hud, levelup, scene, settings, sheetConfigs, sheets, sidebar, ui, ux}`.
- `applications.sheets` [B:28952-28958] = `{actors, api, items, rollTables}`.
- `applications.sheets.actors` [B:27127-27135] = `{Adversary, Character, Companion, Environment, NPC, Party}`.
  **Ficha de personagem: `game.system.api.applications.sheets.actors.Character`** = `class CharacterSheet extends DHBaseActorSheet` [B:21977]
  (ApplicationV2, `DEFAULT_OPTIONS.classes: ['character']`, `static PARTS` em [B:22073]).
- Como o sistema registra [B:50074, B:50138-50142]:
  `const { Items, Actors } = foundry.documents.collections; Actors.registerSheet(SYSTEM.id, CharacterSheet, {types: ['character'], makeDefault: true, label: …})`.
  Ficha herdada do módulo, mesmo padrão (visto funcionando no edgeheart, `scripts/edgeheart-character.js:652` e `:1219`):
  ```js
  const Base = game.system.api.applications.sheets.actors.Character;
  class MinhaFicha extends Base { /* DEFAULT_OPTIONS / PARTS próprios */ }
  foundry.documents.collections.Actors.registerSheet("aqua-rpg", MinhaFicha, { types: ["character"], makeDefault: false, label: "…" });
  ```
  Ler `game.system.api` só no `init` do módulo ou depois (o do sistema roda antes, pois o sistema carrega primeiro).
- Fichas de item: `applications.sheets.items` (`ClassSheet` [B:28038], `DomainCardSheet` [B:28303], `FeatureSheet` [B:28356] …).

### 4.2 Hooks `daggerheart.*` (todos via `Hooks.call`, canceláveis devolvendo `false`)
| Hook | Argumentos | Linha |
|---|---|---|
| `daggerheart.preRoll`, `preRollDuality`, `preRollFate` | `(config, message)` | [B:9579-9582] |
| `daggerheart.postRollConfiguration`, `postDualityRollConfiguration`, `postFateRollConfiguration` | `(roll, config, message)` | [B:9594-9598] |
| `daggerheart.postRoll`, `postRollDuality`, `postRollFate` | `(config, message)` | [B:9659] |
| `daggerheart.preUseAction` / `postUseAction` | `(action, config)` | [B:11044] / [B:11058] (depois de `resourceUpdates.updateResources()`) |
| `daggerheart.pre<Passo>Action` / `post<Passo>Action` (passo = chave do workflow capitalizada: `Areas, Cost, Uses, Range, Target, Effects, Roll, Save, Damage, ApplyDamage…`) | `(action, config)` | [B:11024-11031] |
| `daggerheart.preTakeDamage` / `postCalculateDamage` | `(actor, args)` | [B:25929] / [B:25937] |
| `daggerheart.postTakeDamage` | `(actor, updates)` | [B:26018] |
| `daggerheart.preTakeHealing` / `postTakeHealing` | `(actor, args)` / `(actor, updates)` | [B:26025] / [B:26039] |

Sufixos de rolagem: `DHRoll.getHooks` → `[]` [B:9783]; `DualityRoll` → `'Duality'` [B:44609]; `FateRoll` → `'Fate'` [B:44849]
(o loop roda também com `''`, dando `preRoll`/`postRoll` genéricos).

Outros hooks do sistema (`Hooks.callAll`, nomes em `CONFIG.DH.HOOKS.hooksConfig` [B:3102-3108]):
`DHEffectDisplayToggle` [B:32490], `DHLockedTooltipDismissed` [B:43649], `DHTagTeamRollStart` [B:13144, 13655],
`DHGroupRollStart` [B:13147, 14425], `DowntimeTrigger` [B:13141]; e de socket `DhGMUpdate`, `DhGMCreate`,
`DhFearUpdate`, `DhRefresh` [B:13129-13138, B:13164-13173].

---

## 5. Pack de módulo com `system: "daggerheart"` e escrita no Foundry v14

- Manifesto (core [F:common/packages/base-package.mjs:376-386]): cada pack `{name, label, path, type, system, ownership, flags, banner}`.
  Pack de `Actor`/`Item` **sem `system`** é recusado: `#validatePack` lança "must declare the system" [F:…/base-package.mjs:618-623].
  `ownership` padrão `{PLAYER: "OBSERVER", ASSISTANT: "OWNER"}` [F:…/base-package.mjs:120]. `packFolders` existe [F:…:387].
- Exemplo (sistema, `system.json`): `{"name":"classes","label":"Classes","system":"daggerheart","path":"packs/classes.db","type":"Item","private":false,"flags":{}}`.
  Exemplo de módulo (edgeheart `module.json`): `{"name":"edgeheart-classes","label":"…","path":"packs/edgeheart-classes","type":"Item","system":"daggerheart","ownership":{"PLAYER":"OBSERVER","ASSISTANT":"OWNER"}}`.
- **Trava:** `get locked()` = `this.config.locked ?? (this.metadata.packageType !== "world")` [F:client/documents/collections/compendium-collection.mjs:226-228]
  → pack de módulo nasce **travado**.
- `configure({locked: false})` [F:…/compendium-collection.mjs:788-801]: exige `game.user.isGM` **e** nível OWNER no
  pack (GM sempre é OWNER no servidor: `isOwner(e) = (e.isGM ? OWNER : getUserLevel(e)) >= OWNER`,
  `dist/database/backend/server-compendium.mjs`). Grava na setting de mundo `core.compendiumConfiguration`
  (persiste por mundo). A trava é conferida no **cliente** (`#assertUserCanManage`, [F:…:923-934]; fichas ficam
  não editáveis em pack travado, [F:client/applications/api/document-sheet.mjs:108]).
- **Sim, o v14 aceita gravar em pack de módulo destravado.** Padrão usado e funcionando no módulo irmão:
  `if (pack.locked) await pack.configure({ locked: false });` (`edgeheart-cyberpunk/scripts/main.js:34`), cria
  pastas com `Folder.create({...}, {pack: pack.collection})` (`main.js:41-46`), e no fim
  `pack.configure({ locked: true })` (`main.js:5059`). O próprio core usa `{pack: this.collection, keepId: true}`
  ao importar pastas [F:…/compendium-collection.mjs:498, 527].
- Compêndio novo no `module.json` só aparece depois de **reiniciar o servidor** do Foundry (ref. `foundry-v14.md` do edgeheart).

---

## 6. Equipamento Tier 1 do SRD para um atirador de Acuidade/Agilidade

Todos `tier: 1`, `attribution.source: "Daggerheart SRD"`, conferidos no pack instalado. Formato do UUID igual ao da
classe Ranger (`Compendium.daggerheart.<pack>.Item.<_id>`).

| Uso | Nome | UUID | Traço | Alcance | Dano | Empunhadura | Feature |
|---|---|---|---|---|---|---|---|
| Primária (Acuidade) | Crossbow | `Compendium.daggerheart.weapons.Item.cw7HG1Z7hp7OOLD0` | finesse | far | d6+1 | uma mão | — |
| Secundária (Acuidade) | Hand Crossbow | `Compendium.daggerheart.weapons.Item.zxKt6qXe7uZB6ljm` | finesse | far | d6+1 | uma mão | — |
| Primária (Agilidade, alternativa) | Shortbow | `Compendium.daggerheart.weapons.Item.p9tdjQr2AZP19RYm` | agility | far | d6+3 | duas mãos | — (sugestão oficial do Ranger) |
| Primária (Agilidade, alternativa) | Longbow | `Compendium.daggerheart.weapons.Item.YfVs6Se903az4Yet` | agility | veryFar | d8+3 | duas mãos | cumbersome |
| Armadura | Leather Armor | `Compendium.daggerheart.armors.Item.nibfdNtp2PtxvbVz` | — | — | limiares 6/13, armadura 3 | — | — (sugestão oficial do Ranger) |
| Armadura (alternativa) | Gambeson Armor | `Compendium.daggerheart.armors.Item.yJFp1bfpecDcStVK` | — | — | limiares 5/11 | — | flexible |

- Recomendação do Sonar: **Crossbow + Hand Crossbow + Leather Armor** é o único par primária+secundária à distância
  (ambas `far`, uma mão cada, mesmo traço). Arco curto/longo são de duas mãos e não deixam secundária.
- Fora de sugestão: "Arcane Rifle" (`8GWoISr6blBG04fg`) é tier 1 com agility, mas `source: "Daggerheart SRD H&F"`
  e fica em `Magical Weapons`.
- Pastas no pack `weapons`: `Primary Weapons/Physical Weapons/Tier 1` (`d7tdCsIUd94XuTtq`),
  `Secondary Weapons/Tier 1` (`mV306wqqkeIDd9EE`).
- Dano de arma no 2.12.4: `system.attack.damage.main.value = {dice: "d6", bonus: 1, multiplier: "prof", …}`
  (não é mais `parts` em array). Só relevante se o módulo criar arma (não cria na 0.1.0).

---

## Pontos de atenção para o Forja
1. `community.system.features` = **strings UUID**; `ancestry/class/subclass.system.features` = **`{type, item}`**.
2. Custo do recurso do item: `cost[].itemId` = `_id` **do próprio item** (o `stableId` dele).
3. Condição no alvo: efeito do item com `transfer: false` + `statuses: [...]`, ligado por `action.effects[{_id, onSave:false}]`.
   Efeito passivo no dono (Touched, Scales): `transfer: true` + `system.changes`.
4. Domínio `flagelo` no Homebrew **antes** de criar as cartas; id não pode ser de domínio do sistema.
5. Subclasse do Pistoleiro: `spellcastingTrait: null` (como as 6 oficiais sem magia); `linkedClass` = UUID da classe no pack do módulo.
6. Itens de classe = `loot` em `inventory.choiceB`, pasta `Class Items/<Classe>`; `classItems` fica `[]`.

---

## 7. Respostas ao Forja (etapa B), 2026-12-11

Mesmas fontes e convenção [B:n] / [S:arquivo] das seções acima. Campos repetidos e iguais em toda ação
(`systemPath: "actions"`, `chatDisplay: true`, `baseAction: false`, `originItem: {type: "itemCollection"}`,
`triggers: []`) foram omitidos nos trechos.

### 7.1 Ataque natural (molde para Mandíbulas do Trog)
**Elemental Breath** (secundária da Drakona) — [S:ancestries/feature_Elemental_Breath_sRaE3CgkgjBF1UpV.json]. É **mágico**
(texto: "d8 magic damage using your Proficiency") e o `damage.main.type` veio **vazio** (`[]`) no pack oficial:
```json
"a6WROv0OKx0lbYVa": {
  "type": "attack", "_id": "a6WROv0OKx0lbYVa", "actionType": "action", "name": "Attack",
  "cost": [],
  "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
  "damage": {
    "main": {
      "resultBased": false,
      "value": { "custom": { "enabled": false, "formula": "" }, "multiplier": "prof", "dice": "d8", "bonus": null, "flatMultiplier": 1 },
      "applyTo": "hitPoints", "type": [], "base": false, "valueAlt": null, "includeBase": false,
      "direct": false, "fullRestore": false, "itemId": null
    },
    "resources": {}
  },
  "target": { "type": "any", "amount": null },
  "effects": [],
  "roll": {
    "type": "attack", "trait": "instinct", "difficulty": null, "bonus": null, "advState": "neutral",
    "diceRolling": { "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "compare": null, "treshold": null },
    "useDefault": false
  },
  "save": { "trait": null, "difficulty": null, "damageMod": "none" },
  "range": "veryClose",
  "areas": [ { "name": "Elemental Breath", "type": "placed", "shape": "emanation", "size": "veryClose", "effects": [], "hasHole": false } ]
}
```
Dano **físico** com Proficiência, oficial: Telekinesis, ação "Throw Target" `rgDZzUg8ivTTctsM`
[S:domains/domainCard_Telekinesis_FgzBppvLjXr0UbUI.json]: `damage.main.value = {multiplier: "prof", dice: "d12", bonus: 4, flatMultiplier: 1, custom: {enabled: false, formula: ""}}`,
`damage.main.type: ["physical"]`, `applyTo: "hitPoints"` (lá o `roll.type` é `"spellcast"`).
Ataque natural corpo a corpo que aplica condição: **Retracting Claws** (Katari) [S:ancestries/feature_Retracting_Claws_Zj69cAeb3NjIa8Hn.json]:
`type: "attack"`, `roll {type: "attack", trait: "agility"}`, `range: "melee"`, `damage.main: null`, `effects: [{_id: "pO76svFkmWmZ6LjC", onSave: false}]`
→ efeito `transfer: false`, `statuses: ["vulnerable"]`, `system.duration.type: "temporary"`.

Molde do Trog pelo que existe: `type "attack"`, `roll {type: "attack", trait: "instinct"}`, `range: "melee"`,
`cost: [{key: "stress", value: 1, itemId: null, scalable: false, step: null, consumeOnSuccess: false}]`,
`damage.main.value {multiplier: "prof", dice: "d12", bonus: null}`, `damage.main.type: ["physical"]`,
`effects: [{_id: <efeito Imobilizado>, onSave: false}]`.
**"Só no sucesso com Esperança": não há forma oficial.** O schema de `action.effects[]` é só `{_id, onSave}`
[B:38073-38085]; nenhum item do SRD condiciona efeito ao resultado com Esperança. Forceful Push
[S:domains/domainCard_Forceful_Push_z8FFPhDh2SdFkFfS.json] ("on a success with Hope, add a d6") deixa essa parte
só no texto e põe a condição numa **ação separada** (`LT5173FgPoF81v7o`, `type: effect`, custo 1 Hope,
efeito `95oX6QYPySdyyh2v` com `statuses: ["vulnerable"]`). O efeito aplica pelo botão no chat, decidido pela mesa.

### 7.2 Ação que faz o ALVO marcar Estresse
**Enrapture**, ação "Mark Stress" `oJDiE9egDyfdLbR7` [S:domains/domainCard_Enrapture_a8lFiKX1o8T924ze.json]:
```json
{
  "type": "damage", "_id": "oJDiE9egDyfdLbR7", "actionType": "action", "name": "Mark Stress",
  "description": "<p>Once per rest on a success, you can <strong>mark a Stress</strong> to force the <em>Enraptured</em> target to mark a Stress as well.</p>",
  "cost": [ { "scalable": false, "key": "stress", "value": 1, "step": null, "itemId": null, "consumeOnSuccess": false } ],
  "uses": { "value": null, "max": "1", "recovery": "shortRest", "consumeOnSuccess": false },
  "damage": {
    "main": null,
    "resources": {
      "stress": {
        "value": { "custom": { "enabled": true, "formula": "1" }, "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "bonus": null },
        "applyTo": "stress", "base": false, "resultBased": false, "valueAlt": null, "fullRestore": false, "itemId": null
      }
    }
  },
  "target": { "type": "any", "amount": null },
  "effects": [],
  "img": "icons/commodities/gems/gem-faceted-navette-red.webp",
  "range": "close", "areas": []
}
```
- Estresse no alvo = `damage.resources.stress` com `applyTo: "stress"` e quantia fixa por `custom {enabled: true, formula: "1"}`.
  Tipo de ação `damage` (sem rolagem). Mesma forma em Eclipse "Target Marks Stress", Mass Enrapture, Grace-Touched.
- Em ação `attack`, o mesmo bloco `resources.stress` entra junto com o `main` (ex.: Death Grip "Constrict", formula "2";
  Hypnotic Shimmer "Cast", formula "1").

### 7.3 "Todos os adversários a alcance Próximo"
**Não há uso oficial de `target.type: "hostile"` para isso** (só 3 features usam `hostile`, todas com alvo
explícito: Elemental Incarnation, Gifted Performer, Revenge). O padrão oficial é **`target {type: "any", amount: null}`
+ `range` + `areas` com emanação**:
- Shadowbind ("all adversaries within Very Close range") [S:domains/domainCard_Shadowbind_kguhWlidhxe2GbT0.json], ação `Llr9uIDUCrfsiZNn`:
  `type: "attack"`, `roll.type: "spellcast"`, `target: {type: "any", amount: null}`, `range: "veryClose"`,
  `areas: [{name: "Shadowbind", type: "placed", shape: "emanation", size: "veryClose", effects: [], hasHole: false}]`,
  `effects: [{_id: "RFB4V0V4bDJ6vCL2", onSave: false}]` (efeito `statuses: ["restrained"]`).
- Alcance **Próximo** com emanação: Conjure Swarm, ação "Fire Flies: Cast" [S:domains/domainCard_Conjure_Swarm_rZPH0BY8Sznc9sFG.json]:
  `target {any, null}`, `range: "close"`, `areas: [{… shape: "emanation", size: "close"}]`.
- `amount: null` = sem limite de alvos ([B:37960-37975]); os alvos são os tokens selecionados/na área.

### 7.4 Chaves de `system.changes`
| Pedido | Forma oficial | Fonte |
|---|---|---|
| **−2 na Dificuldade do alvo** | efeito do item `transfer: false`, `statuses: []`, `system.changes: [{"key": "system.difficulty", "type": "add", "value": -2, "priority": null, "phase": "initial"}]`, `system.duration.type: "temporary"`; ação `effect` "Spend Hope" (custo 3 hope, `target {any, null}`) com `effects: [{_id: "8G9zDv1gac6dEHmS", onSave: false}]` | Make a Scene (Bard) [S:classes/feature_Make_a_Scene_N9E5skDDK2VgvohR.json] |
| **+2 Evasão por ação em si mesmo** | ação `effect`, `target {type: "self"}`, `range: "self"`, `effects: [{_id: "hhVjBro2osGDTT5g"}]` → efeito `transfer: false`, `changes: [{"key": "system.evasion", "type": "add", "value": "2 * @stacks", …}]`, `stacking: {max: null, value: 1}`, `duration.type: "temporary"` | Rogue's Dodge [S:classes/feature_Rogue_s_Dodge_hVaaPIjxoextIgSL.json] |
| **+2 Evasão situacional (o jogador liga)** | efeito passivo `transfer: true`, **`disabled: true`**, `changes: [{"key": "system.evasion", "type": "add", "value": 2, …}]`, sem ação | Scorpion's Poise `uNKRX6TRyp4PS7xP` [S:subclasses/feature_Scorpion_s_Poise_lg7f25bLIJWWLOcB.json]; Wings `zD3xVdwkEQi2ivOn` (Wings tem ação "Mark Stress" `target self` com `effects: []`) |
| **+2 em testes de reação** | **Não há** item de personagem oficial. O schema permite: `changes: [{"key": "system.bonuses.roll.bonus", "type": "add", "value": 2, …}]` + `system.conditionals: [{"type": "actionType", "actionTypes": ["reaction"], "traits": []}]`. Único uso oficial de `"reaction"` em condicional: adversário Rabble Mawb, efeito "Came Back Worse" (`actionTypes: ["action", "reaction"]`) | `ActionTypeConditional` [B:34153-34214], teste do `reaction` [B:34206]; `CONFIG.DH.EFFECTS.actionType` = `action, reaction, attack, spellcast` [B:2779-2799] |

- `system.bonuses.roll` = `{bonus: Number, dice: [String]}` (`bonusField`, [B:35266-35271]; no personagem [B:35584-35587]).
  Não existe campo de bônus só de reação no ator; a separação é feita pelo condicional.
- `ActionTypeConditional.test` exige `rollData.action.roll` e lê `rollData.action.actionType` [B:34196-34211]. **Não
  testei em jogo** se o teste de reação pedido por um adversário (save) leva `action.actionType = "reaction"`
  (`actionType: reaction ? 'reaction' : null`, [B:11766]). Conferir no Foundry antes de dar como automatizado.
- Outros exemplos de `system.bonuses.roll.bonus` com condicional: Blade-Touched (`attack`, +2), Arcana-Touched
  (`spellcast`, +1), Elementalist (`action`, +2), Bold Presence (`traits: ["presence"]`).

### 7.5 "Recupere 1 Estresse OU ganhe 1 Esperança"
O padrão oficial do "ou" é **duas ações `healing`**: Gore and Glory [S:domains/domainCard_Gore_and_Glory_3zvjgZ5Od343wHzx.json]:
```json
"crvDbD8V8linpzeg": {
  "type": "healing", "_id": "crvDbD8V8linpzeg", "actionType": "action", "name": "Clear Stress",
  "cost": [], "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
  "damage": { "main": null, "resources": { "stress": {
    "value": { "custom": { "enabled": true, "formula": "1" }, "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "bonus": null },
    "applyTo": "stress", "base": false, "resultBased": false, "valueAlt": null, "fullRestore": false, "itemId": null } } },
  "target": { "type": "any", "amount": null },
  "effects": [],
  "roll": { "type": null, "trait": null, "difficulty": null, "bonus": null, "advState": "neutral",
    "diceRolling": { "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "compare": null, "treshold": null }, "useDefault": false },
  "img": "icons/magic/control/buff-flight-wings-runes-purple.webp", "range": "", "areas": []
},
"r7MFU8khXqsEpx16": {
  "type": "healing", "_id": "r7MFU8khXqsEpx16", "actionType": "action", "name": "Gain Hope",
  "cost": [], "uses": { "value": null, "max": "", "recovery": null, "consumeOnSuccess": false },
  "damage": { "main": null, "resources": { "hope": {
    "value": { "custom": { "enabled": true, "formula": "1" }, "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "bonus": null },
    "applyTo": "hope", "base": false, "resultBased": false, "valueAlt": null, "fullRestore": false, "itemId": null } } },
  "target": { "type": "self", "amount": null },
  "effects": [],
  "roll": { "type": null, "trait": null, "difficulty": null, "bonus": null, "advState": "neutral",
    "diceRolling": { "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "compare": null, "treshold": null }, "useDefault": false },
  "img": "icons/magic/holy/barrier-shield-winged-blue.webp", "range": "", "areas": []
}
```
- Em `healing`, `applyTo: "stress"` **limpa** Estresse e `applyTo: "hope"` **dá** Esperança (o mesmo `applyTo: "stress"`
  em ação `damage` faz marcar, 7.2). Mesma dupla em Swift Step. As duas coisas juntas ("e") = uma ação com os dois
  recursos: Battle Cry "Clear Stress & Gain Hope".

### 7.6 Inventário inicial das classes
- `inventory.take` do Ranger (iguais em conteúdo nas **13 classes**; Warrior e Wizard listam na ordem Torch, Rope, Supplies):
  - `Compendium.daggerheart.classes.Item.hMST9iizQP1yz0MG` — 50ft of Rope
  - `Compendium.daggerheart.classes.Item.uoG5iq09mxJPXfmk` — Basic Supplies
  - `Compendium.daggerheart.classes.Item.zqeXrJTd1geX73Pw` — Torch
- `inventory.choiceA` (**idêntico** nas 13 classes):
  - `Compendium.daggerheart.consumables.Item.tPfKtKRRjv8qdSqy` — Minor Health Potion
  - `Compendium.daggerheart.consumables.Item.b6vGSPFWOlzZZDLO` — Minor Stamina Potion
- `choiceB` é o único que muda por classe (os 2 itens de classe, seção 1.1).

---

## 8. Respostas ao Forja (correções do Farol), 2026-12-11

### 8.1 (M3) `resource.max` que muda com a subclasse: **não há forma oficial**
- Todas as fórmulas com `@` em `resource.max` nos packs da tag (incluindo adversários e itens) são estas:
  `@system.traits.strength.value` (Prayer Dice), `@system.levelData.level.current` (Know the Tide, Sigil of Retribution),
  `@system.traits.presence.value` (Inspirational Words), `@cast` (Invisibility, Restoration, Spellcharge),
  `max(@system.traits.knowledge.value, 1)` (Strategic Approach), `@system.proficiency` (Slayer).
  **Nenhuma lê subclasse, `featureState`, item possuído nem flag.**
- Como o valor é calculado: `itemAbleRollParse(item.system.resource.max, actor, item)` [B:12682, B:23008-23013],
  definido em [B:4291-4306]; usa `item.getRollData()` = roll data do ator + `item` [B:24845-24849]. Roll data do ator:
  `system` (proxy do `actor.system`), `prof`, `cast`, `fear` [B:25803-25811]; o personagem soma `tier` e `level`
  [B:36238-36245]. O campo é `FormulaField({deterministic: true})` [B:24721].
- Em tese o `@system` dá acesso a outros campos do ator, mas nenhum item oficial faz isso e não testei.
  Recomendação: siga o seu plano B (Carga Ampliada com o próprio `resource` de max 3).

### 8.2 (B4) Valor **rolado** (dados) num change de efeito: **não há**
- O sistema calcula o valor do change em `DhActiveEffect.getChangeValue` [B:41850-41870]: troca `@stacks` e os dados
  de `@`, e chama `effectSafeEval` [B:41876-41888], que avalia a expressão com `Roll.MATH_PROXY` (só matemática,
  **não rola dados**). `"2 * @stacks"` funciona porque é aritmética.
- Nos packs, dado em change só aparece em campos que **guardam o dado como texto para a rolagem usar depois**:
  `system.bonuses.damage.dice` (`"1d6"`: Ignition, Tusks), `system.bonuses.roll.dice` (`"1d10"`: Wolf Form),
  `system.bonuses.rally` (`"d10"`: Epic Poetry) e `system.bonuses.damage.bonus` com `@tierd6` (Sneak Attack).
  Nenhum item oficial usa dado em `system.evasion` nem em outro campo numérico.
- Conclusão: "+1d6+1 de Evasão" fica **só texto** (a ação pode cobrar as 2 Esperanças com `uses 1/shortRest`, como
  Bone-Touched 1.6, sem efeito).
