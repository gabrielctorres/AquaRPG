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

---

## 9. Reconhecimento da 0.2.0

Conferido em 2026-12-11 pelo Sonar, contra `docs/plano-0.2.0.md`. Só leitura no sistema 2.12.4, no core 14.369 e na
tag 2.12.4 do repositório (clone raso no scratchpad). Mesmas siglas do topo: [B:n], [S:arquivo], [F:arquivo:n].
**Resumo do que não tem forma oficial:** R2 (nenhum hook de "início da sessão"), R3 (nenhum hook de "ação de descanso
escolhida"), R4 (não existe faixa de crítico), R5 (nada remove o bônus depois do "próximo ataque"), R7 (o hook de dano
não diz quem causou). Para cada um há uma alternativa sem patch abaixo.

### 9.1 (R1) Aba nova na ficha herdada: **há forma oficial**
- `CharacterSheet` [B:21977] declara `static PARTS` [B:22073-22114] (`limited, sidebar, header, features, loadout,
  inventory, biography, effects`, cada um `{id, scrollable?, template}`) e `static TABS` [B:22118-22124]:
  `{primary: {tabs: [{id:'features'},{id:'loadout'},{id:'inventory'},{id:'biography'},{id:'effects'}], initial: 'features', labelPrefix: 'DAGGERHEART.GENERAL.Tabs'}}`.
- Como o core usa isso (ApplicationV2):
  - `_configureRenderParts` faz `deepClone(this.constructor.PARTS)` [F:client/applications/api/handlebars-application.mjs:88-92].
    O sistema só tira `limited` para quem não é LIMITED [B:20976-20988]; uma parte nova entra sozinha.
  - `_prepareContext` monta `context.tabs = this._prepareTabs(grupo)` quando há um só grupo [F:client/applications/api/application.mjs:691-694];
    `_prepareTabs` dá a cada aba `{group, id, active, cssClass, label}`, e `label` vem de `labelPrefix.id` **só se a
    aba não trouxer `label` próprio** (`tab.label ??=`) [F:…/application.mjs:704-716]. `_getTabsConfig` lê `this.constructor.TABS[grupo]` [F:…:725-727].
  - `DEFAULT_OPTIONS` é **mesclado** pela cadeia de herança [F:…/application.mjs:441-443]: a subclasse declara só as
    `actions`/`classes` novas. `PARTS` e `TABS` **não** são mesclados (campo estático sombreia): a subclasse espalha os do pai.
- Navegação: `header.hbs:136` inclui `templates/sheets/global/tabs/tab-navigation.hbs`, que faz `{{#each tabs as |tab|}}`
  e cria `<a data-action="tab" data-group data-tab>{{localize tab.label}}</a>`: a aba nova aparece sem mexer no template do sistema.
- Molde do conteúdo da aba (igual a `biography.hbs`/`tab-effects.hbs`):
  `<section class='tab {{tabs.aqua.cssClass}} {{tabs.aqua.id}}' data-tab='{{tabs.aqua.id}}' data-group='{{tabs.aqua.group}}'>…</section>`.
  O CSS do sistema já põe qualquer `.tab` na célula certa da grade (`grid-row: 2; grid-column: 2`, e `.tab.active` em flex)
  [`styles/daggerheart.css:1190-1218`].
- Dados da parte: sobrescrever `_preparePartContext(partId, context, options)` chamando `super` primeiro (o sistema faz
  `switch (partId)` [B:22231-22252]).
- Forma (molde do edgeheart, só referência: `Data/modules/edgeheart-cyberpunk/scripts/edgeheart-character.js:651-699`):
  ```js
  const Base = game.system.api.applications.sheets.actors.Character;
  class AquaCharacterSheet extends Base {
    static DEFAULT_OPTIONS = { classes: ["aqua-rpg"], actions: { aquaX: AquaCharacterSheet.#x } };
    static PARTS = { ...Base.PARTS, aqua: { id: "aqua", scrollable: [".aqua-aba"], template: "modules/aqua-rpg/templates/aba-aqua.hbs" } };
    static TABS = { primary: { ...Base.TABS.primary, tabs: [...Base.TABS.primary.tabs, { id: "aqua", label: "Aqua" }] } };
    async _preparePartContext(partId, context, options) {
      context = await super._preparePartContext(partId, context, options);
      if (partId === "aqua") { /* context.aqua = … */ }
      return context;
    }
  }
  ```
- **Ficha padrão (D2):** `registerSheet` guarda o pedido até o `ready` e processa em ordem [F:client/applications/apps/document-sheet-config.mjs:410-419].
  Em `#registerSheet` [F:…:428-456]: `isDefault = existingDefault ? existingDefault === id : makeDefault`, onde
  `existingDefault` é a escolha salva na setting `core.sheetClasses`. Logo `makeDefault: true` do módulo (registrado depois
  do sistema, [B:50138]) vence **enquanto o mestre não tiver salvo outro padrão** em Configurar Ficha; se salvou, vale o salvo.
  O id da ficha é `"aqua-rpg." + sheetClass.name` [F:…:413]: não renomear a classe depois de publicada.

### 9.2 (R2) "Início da sessão": **não há hook; há um mecanismo oficial que serve**
- Recarga `session` existe em `CONFIG.DH.GENERAL.refreshTypes` [B:702-719]. Quem dispara: **só** o botão do mestre na aba
  "Daggerheart" da barra lateral (`DaggerheartMenu` [B:24512], `#onRefreshActors` [B:24573-24579]) chamando
  `RefreshFeatures(refreshKeys)` [B:4640-4741]. A função **não é exportada** (só aparece em [B:4640] e [B:24575]) e
  **não chama hook**.
- O que ela faz, para cada ator de `game.actors` do tipo `character`/`adversary` **com `prototypeToken.actorLink`** [B:4648]:
  1. `expireActiveEffects(actor, refreshTypes)` [B:4649]: apaga os ActiveEffects cujo `system.duration.type` é um dos
     tipos escolhidos [B:4379-4399, 4370-4374]. Depende da setting `Automation.autoExpireActiveEffects` (padrão `true`,
     [B:18432-18436]).
  2. Zera `resource.value` dos itens com `resource.recovery` igual ao tipo [B:4653-4671] e `uses.value` das ações [B:4673-4697].
  3. Cria uma mensagem sem tipo e sem flags (`title` + `content` do `refreshMessage.hbs`) [B:4724-4737].
- `DhRefresh` **não** é isso: é um sinal de "redesenhar a interface" com `{refreshType}` de `RefreshType`
  (`DhCoundownRefresh`, `DhTagTeamRollRefresh`, `DhGroupRollRefresh`, `DhEffectsDisplayRefresh`, `DhSceneRefresh`,
  `DhCompendiumBrowserRefresh`) [B:13184-13191, 13137-13138]. Nenhum valor é "session".
- Durações de efeito: `CONFIG.DH.EFFECTS.activeEffectDurations` = `temporary, act, scene, shortRest, longRest, session, custom`
  [B:2655-2684]; campo `system.duration.type` do efeito `base` [B:34479-34487]. Formato nos packs (Mockery, [S:adversaries/adversary_Courtier_CBBuEXAlLKFMJdjg.json]):
  `{"type": "base", "system": {"changes": [], "duration": {"type": "scene"}, …}}`. Nenhum documento oficial usa `"session"`
  (conferido em todo `src/packs`), mas o valor é aceito pelo `choices`.
- **Alternativa sem patch (recomendada):** o módulo mantém no ator um efeito-sentinela `type: "base"`,
  `system.duration.type: "session"`, `system.changes: []`, marcado com `flags["aqua-rpg"].chave = "sessao"`. Quando o mestre
  faz a recarga de sessão, o sistema apaga esse efeito e o core dispara `deleteActiveEffect` em todos os clientes; o
  módulo escuta (`Hooks.on("deleteActiveEffect", (efeito, opcoes, userId) => …)`, agir só em `game.user.id === userId`)
  e recarrega a Carga Personalizada, zera `impulso.usadoNaSessao` e recria a sentinela. Limites herdados do sistema:
  só pega atores com `actorLink` e só se `autoExpireActiveEffects` estiver ligado.
- Plano B (mais simples, não automático): botão "Nova sessão" no próprio módulo, só para o mestre.

### 9.3 (R3) Descanso curto com ação de intervalo: **dá para acrescentar a ação; não há hook de "ação escolhida"**
- As ações de descanso vêm da setting `daggerheart.Homebrew`, campo `restMoves` [B:18692-18701]:
  `{shortRest: {nrChoices: 2, moves: {<id>: move}}, longRest: {…}}`, com o padrão em `CONFIG.DH.GENERAL.defaultRestOptions`
  [B:271-…, exportado em B:974]. Cada `move` (`restMoveField`, [B:18565-18576]):
  `{name: String (required), icon: String (required, classe Font Awesome), img: FilePath, description: HTML, actions: ActionCollection, effects: Object[]}`.
  Exemplo oficial `prepare` [B:380-430]: `actions` é um objeto `{<_id>: {_id, type: 'healing', systemPath: 'restMoves.shortRest.moves.prepare.actions', name, img, actionType: 'action', chatDisplay: false, target: {type: 'self'}, damage: {parts: {hope: {applyTo: 'hope', value: {custom: {enabled: true, formula: '1'}}}}}}}`.
- O próprio menu Homebrew cria uma ação nova assim [B:19324-19334]:
  `updateSource({["restMoves.shortRest.moves." + randomID()]: {name, img, description: '', actions: [], effects: []}})`.
  A migração do sistema só completa ações dos moves padrão e preserva os outros [B:46677-46690].
- **Um módulo pode acrescentar sem patch**: mesmo caminho do domínio da seção 3 — no `ready`, só o mestre, ler a setting,
  `toObject()`, gravar `restMoves.shortRest.moves.aquaRecarregarCarga = {name, icon, img, description, actions: {}, effects: []}`
  e `game.settings.set("daggerheart", "Homebrew", data)`. Id fixo = idempotente; o mestre vê e pode apagar no menu Homebrew.
  A janela de descanso lê `game.system.settings.homebrew.restMoves` ao abrir [B:12016], e o `onChange` da setting atualiza
  essa referência sem recarregar (seção 3).
- Como a escolha aparece: `DhpDowntime.takeDowntime` [B:12181-12275] cria uma ChatMessage **sem `type`** com
  `system: {moves: [{...move, movePath: "shortRest.moves.<id>", needsTarget}], actor: <uuid do ator>}` [B:12186-12195, 12201-12231].
  Mensagem sem tipo não tem DataModel, e o core guarda o `system` como objeto simples (`initialize` → `deepClone(value)`)
  [F:common/data/fields.mjs:4337-4348]: `message.system.moves` e `message.system.actor` ficam legíveis.
- **Detecção sem patch (recomendada):** `Hooks.on("createChatMessage", msg => …)` e procurar
  `msg.system?.moves?.some(m => m.movePath === "shortRest.moves.aquaRecarregarCarga")`; o ator é `fromUuid(msg.system.actor)`.
  Agir só no cliente do autor (`msg.author.id === game.user.id`) para não recarregar duas vezes.
  (Alternativa: dar ao move uma ação sem efeito e escutar `daggerheart.postUseAction`; mais peças, mesmo resultado.)
- `DowntimeTrigger` [nome em B:3107]: emitido **só** pelo botão "descanso" da ficha de Grupo (Party), por socket, com
  `{actorId: <uuid>, downtimeType: 'shortRest'|'longRest'}` [B:26893-26912]; quem recebe roda
  `Hooks.callAll('DowntimeTrigger', data)` [B:13140-13141], e o sistema só abre a janela de descanso para o dono
  (`PartySheet.downtimeMoveQuery` [B:26940-26946], ligado em [B:50370]). O botão da ficha do personagem abre a janela direto,
  sem esse hook [B:23259-23263]. Não diz qual ação foi escolhida: **não serve** para a recarga.

### 9.4 (R4) Crítico sob condição (Esperança = Medo − 1): **não há faixa de crítico; há `guaranteedCritical`**
- O crítico de dualidade é só `dHope.total === dFear.total`, ou `guaranteedCritical` [B:44581-44585]. `withHope`/`withFear`
  devolvem `false` quando `guaranteedCritical` [B:44587-44595]; o rótulo vira "Sucesso Crítico Garantido"
  (`DAGGERHEART.GENERAL.guaranteedCriticalSuccess`) [B:44597-44605]. Não há campo de faixa de crítico para personagem
  (`criticalThreshold` existe só no adversário, d20). Nenhum item dos packs usa chave com "crit" em `changes`.
- Única forma oficial de forçar crítico: change `system.rules.roll.guaranteedCritical` (schema [B:35726-35729]). O
  `MoveContext.initialize` liga `guaranteedCritical` se **qualquer** efeito aplicado tiver essa chave, e pula o diálogo
  [B:10275-10282]; o construtor da rolagem lê `options.guaranteedCritical` [B:44505]. Uso oficial: Blaze of Glory cria o
  efeito com `{key: 'system.rules.roll.guaranteedCritical', type: 'add', value: 'true'}` [B:11921-11936]. É incondicional:
  **não serve** para "Esperança = Medo − 1".
- Ordem da rolagem [B:9557-9568]: `preRoll*` (sem dados) → diálogo → `post*RollConfiguration` (rolagem montada, **não
  avaliada**) [B:9579-9598] → `buildEvaluate` → `buildPost`. No `D20Roll.buildEvaluate` já se calcula
  `target.hit = roll.isCritical || total >= dificuldade` e `config.roll.success` [B:10090-10102]. Depois,
  `DHRoll.buildPost` chama `daggerheart.postRoll` / `postRollDuality` **antes** de criar a mensagem [B:9657-9668];
  a mensagem guarda `system: deepClone(config)` e `rolls: [roll]` [B:9701-9707]. Só então
  `DualityRoll.buildPost` [B:44697-44702] roda `dualityUpdate` → `addDualityResourceUpdates`, que dá +1 Esperança e
  −1 Estresse lendo `config.evaluated.isCritical` [B:44729-44749, 44769].
- `roll.options` **é** o próprio `config` (o core guarda a referência, [F:client/dice/roll.mjs:38]; `createRollInstance`
  passa `config` [B:9570-9572]); `MoveContext.toJSON` serializa as propriedades próprias [B:10356-10360], então
  `config.guaranteedCritical` vai para a rolagem salva e volta no `fromData`.
- **Alternativa sem patch (recomendada):** em `Hooks.on("daggerheart.postRollDuality", (config, message) => …)`, com Mira
  Paciente ligada e ataque (`config.roll?.type === "attack"`, tipo de rolagem em [B:789-…]; a arma oficial tem
  `system.attack.roll.type: "attack"`, ex. [S:items/weapons/weapon_Aantari_Bow_ijodu5yNBoMxpkHV.json]):
  se `config.evaluated.dHope.total === config.evaluated.dFear.total - 1`, então
  `config.evaluated.guaranteedCritical = true; config.guaranteedCritical = true;` e refazer o que já foi calculado:
  `config.targets.forEach(t => t.hit = true); if (config.roll) config.roll.success = true;`.
  Efeitos: a mensagem sai crítica, o dano lê `message.system.roll.isCritical` [B:8086, 10370-10380] e dá o bônus de
  crítico, e a Esperança/Estresse do crítico entram. **Diferenças a aceitar:** o rótulo diz "Crítico Garantido" e a
  rolagem não conta "com Esperança" (o crítico já dá a Esperança). Precedente de módulo mexendo na rolagem por hook
  oficial: `edgeheart-character.js:1228` (`postDualityRollConfiguration`).

### 9.5 (R5) +2d8 de dano físico no próximo ataque: **o bônus é oficial; "só o próximo" não é**
- Chave atual: `system.bonuses.damage.dice` (lista de textos, `bonusField` [B:35267-35272]; no personagem
  `bonuses.damage` [B:35586]). **Não usar** `system.bonuses.damage.physical.dice`: é formato antigo que a migração
  converte em `system.bonuses.damage.dice` + condicional [B:34273-34379] (ainda aparece no config de BP Modifiers [B:1229]).
- "Físico" é uma **condicional** do efeito: `system.conditionals: [{type: "damageType", damageType: "physical"}]`
  (`DamageTypeConditional`, testa `action.damage.main.type.has(...)` [B:34214-34256]). Para limitar a ataques:
  `{type: "actionType", actionTypes: ["attack"]}` (`ActionTypeConditional` [B:34153-34211]; ids em
  `CONFIG.DH.EFFECTS.actionType` = `action, reaction, attack, spellcast` [B:2779-…]).
- Molde oficial quase igual: **Grindletooth Venom** ("+1d6 na próxima rolagem de dano")
  [S:items/consumables/consumable_Grindletooth_Venom_8WkhvSzeOmLdnoLJ.json]:
  `{"name": "Grindletooth Venom", "type": "base", "transfer": false, "system": {"changes": [{"key": "system.bonuses.damage.dice", "type": "add", "value": "1d6", "priority": null, "phase": "initial"}], "duration": {"description": ""}, "conditionals": [{"type": "damageType", "damageType": "physical"}]}}`,
  aplicado por uma ação `type: "effect"`. **O sistema não remove esse efeito depois da rolagem**: "próxima" fica a cargo
  da mesa.
- Como entra no dano: a rolagem monta `options.bonusEffects` com os efeitos que passam nas condicionais e têm chave
  `system.bonuses.damage`, cada um `{id, name, changes, origEffect, selected: !effect.disabled}` [B:9937-9967, 9532-9534,
  12977-12991]; `getBonus` soma só os `selected` [B:9870-9893]. O diálogo de dano deixa o jogador desmarcar.
- **Quando "o próximo ataque" aconteceu (sem patch):** o dano passa sempre por `DamageRoll.build`, tanto no fluxo da ação
  quanto pelo botão "Rolar dano" do chat (`DamageField.execute(config, messageId, true)` [B:8062-8103],
  chamado por `onRollDamage` [B:42156-42160]). `DamageRoll` não tem sufixo de hook (`getHooks` → `[]` [B:9783]), então o
  hook é o **genérico** `daggerheart.postRoll(config, message)` [B:9659], chamado em `DamageRoll.buildPost` [B:12941].
  Recomendado: nele, se `config.bonusEffects?.[idDoEfeito]?.selected` e `config.action?.type === "attack"`
  (ou `config.roll?.type`), apagar o efeito da Valsa e limpar `flags["aqua-rpg"].valsa`.
  `daggerheart.postDamageAction` **não serve sozinho**: só roda dentro de `executeWorkflow` [B:11024-11031], e o botão do
  chat chama o passo direto, sem hook.

### 9.6 (R6) Status de token: **há forma oficial**
- O sistema monta no `setup` [B:50230-50241]:
  `CONFIG.statusEffects = [...CONFIG.statusEffects.filter(x => !['dead','unconscious'].includes(x.id)), ...Object.values(CONFIG.DH.GENERAL.conditions()).map(x => ({...x, name: game.i18n.localize(x.name), systemEffect: true}))]`.
- `CONFIG.DH.GENERAL.conditions` é uma **função** que devolve objeto novo a cada chamada [B:248-269, exportada B:964]:
  acrescentar ali exigiria trocar a função (patch). Formato de cada condição:
  `{id: 'hidden', name: 'DAGGERHEART.CONFIG.Condition.hidden.name', img: 'icons/magic/perception/silhouette-stealth-shadow.webp', description: 'DAGGERHEART.CONFIG.Condition.hidden.description'}` [B:256-261].
- No v14, `CONFIG.statusEffects` é um `Proxy` de array que também indexa por id [F:client/config.mjs:1688-…]; atribuir
  o array inteiro passa por um setter que esvazia e reinsere [F:client/client.mjs:30-39]. O core cria o efeito por
  `CONFIG.statusEffects[statusId]` e copia tudo menos `id`/`hud` para o ActiveEffect (`name` localizado,
  `statuses: [id]`) [F:client/documents/active-effect.mjs:127-138]; o sistema chama isso em `toggleStatusEffect` [B:25770-25800].
- **Caminho sem patch:** acrescentar em `CONFIG.statusEffects` com `push` (ou `CONFIG.statusEffects[id] = {...}`), no
  `init` **ou** no `setup` do módulo. No `init` sobrevive, porque o `setup` do sistema filtra só `dead`/`unconscious`;
  no `setup` do módulo entra depois das condições do sistema (o sistema carrega antes).
  Formato: `{id: "aqua-sangrando", name: "<nome já localizado ou chave i18n>", img: "icons/…", description: "<chave i18n ou texto>", systemEffect: true}`.
- **`systemEffect: true` importa:** o HUD do sistema separa `systemStatusEffects` (os com `systemEffect`, sempre visíveis)
  dos genéricos, que só aparecem se `appearance.showGenericStatusEffects` estiver ligado (padrão `true`) [B:15798-15818,
  18216, 15985-16000].
- `description`: o tooltip de condição do sistema faz `game.i18n.localize(statusData.description)` [B:26291]; chave i18n ou
  texto pronto funcionam. `hud: false` ou `{actorTypes: [...]}` esconde do HUD [B:15986-15991].
- Imunidade a condição (`rules.conditionImmunities`) só existe para as do sistema [B:41806-41818]; não afeta as novas.

### 9.7 (R7) Crítico de ataque e adversário a 0 PV (Brio e Glória): **o crítico tem dado oficial; "quem levou a 0" não**
- **Ataque crítico:** a mensagem do ataque é `type: "dualityRoll"` (modelo `DHActorRoll` [B:10453-…]):
  `message.system.roll` devolve a `DualityRoll` de `message.rolls` [B:10501-10512] → `.isCritical`;
  `message.system.source = {actor: <uuid>, item: <id do item>, originItem, action: <id da ação>}` [B:10487-10492];
  `message.system.actionActor` = `fromUuidSync(source.actor)` [B:10514-10517]; `message.system.action` resolve a ação [B:10546-10552]
  (arma: `type: "attack"`). Detecção sem patch: `Hooks.on("createChatMessage", msg => msg.type === "dualityRoll" && msg.system.roll?.isCritical && …)`,
  ou o próprio `daggerheart.postRollDuality` (`config.evaluated.isCritical`, `config.source.actor`) da seção 9.4.
- **0 PV:** no Daggerheart o PV conta o que está **marcado**; "a 0 PV" = `system.resources.hitPoints.value === max`
  (o sistema marca Derrotado nesse momento: `becameMax` em [B:35155-35170]).
- `daggerheart.postTakeDamage(actor, updates)` [B:26018] **não traz a origem**: `updates` é
  `[{key, value, damageTypes?…}]`. O `actionUuid` chega a `takeDamage` [B:25927] mas não entra em nenhum hook
  (`preTakeDamage(actor, args)` recebe só `{main, resourceUpdates}` de `#parseDamageArgs` [B:25928-25929, 26045-26059]).
- **Alternativa sem patch (recomendada):** a mensagem-resumo de dano. Depois de aplicar o dano a todos os alvos,
  `DamageField.applyDamage` cria `type: "systemMessage"` com `speaker = getSpeaker({actor: <ator da ação>})` (= o atacante) e
  `flags.daggerheart.resourcesUpdates = [{token: {id, name, img, resistant, immune}, updates}]` [B:8192-8227]. Ela sai
  pelo fluxo da ação e pelo botão "Aplicar dano" do chat (`onApplyDamage` → passo `applyDamage` [B:42162-42185]), e só
  depois que os `takeDamage` terminaram [B:8193], então o PV do alvo já está atualizado. Ator do alvo:
  `canvas.scene.tokens.get(token.id)?.actor` (como o próprio `onUndoDamage` faz [B:42206-42210]). Depende de
  `Automation.summaryMessages.damage` (padrão `true` [B:18248-18251]); desligado, não há fonte.
  Escutar `createChatMessage`, conferir `speaker.actor` = Pistoleiro, alvo `adversary` com `hitPoints.value === max`, e
  postar o botão "Recuperar 1 PF (Brio e Glória)".

### 9.8 (R8) RollTable em pack de módulo: **há forma oficial**
- Pack oficial `rolltables` no `system.json`: `{"name": "rolltables", "label": "Rolltables", "system": "daggerheart", "path": "packs/rolltables.db", "type": "RollTable", "private": false, "flags": {}}`.
  `system` só é obrigatório para `ActiveEffect`, `Actor`, `Item` (`SYSTEM_SPECIFIC_COMPENDIUM_TYPES` [F:common/constants.mjs:1828];
  regra em [F:common/packages/base-package.mjs:618-623]); para `RollTable` é opcional.
- Documento (Random Objectives, [S:rolltables/tables_Random_Objectives_I5L1dlgxXTNrCCkL.json]):
  `{"name": "Random Objectives", "img": "icons/sundries/documents/document-torn-diagram-tan.webp", "description": "", "replacement": true, "displayRoll": true, "folder": "94bFJP3btPxvbpqP", "formula": "1d12", "_id": "I5L1dlgxXTNrCCkL", "sort": 300000, "flags": {"daggerheart": {"formulaName": "Roll Formula", "altFormula": {}, "activeAltFormula": null}}, "results": [...]}`
  (12 resultados). As `flags.daggerheart` são da ficha de tabela do sistema, que faz `new DhRollTable(flags.daggerheart)`
  [B:28754, 28791] e é registrada em [B:50170]: podem faltar.
- Resultado:
  `{"type": "text", "weight": 1, "range": [1, 1], "_id": "LDuVbmdvhJiEOe7U", "name": "", "img": "icons/svg/d12-grey.svg", "description": "<p>Acquire (obtain or steal) an important item or items.</p>", "drawn": false, "flags": {}, "documentUuid": null}`.
  Schema v14 do `TableResult` [F:common/documents/table-result.mjs:48-63]: `_id, type ("text"|"document"), name, img, description (HTML), documentUuid, weight, range [min,max], drawn, flags`.
  `RollTable` [F:common/documents/roll-table.mjs:49-61]: `_id, name (obrigatório), img, description, results, formula, replacement, displayRoll, folder, sort, ownership, flags`.
  `TABLE_RESULT_TYPES` = `text`, `document` [F:common/constants.mjs:961-…]. O texto vai em `description` (não em `text`).
- `_id` estável dos resultados: é um `DocumentIdField` (16 alfanuméricos); ao criar, `keepEmbeddedIds` é `true` por padrão
  [F:common/abstract/_types.mjs:121], então os ids que o `buildPacks()` gerar para `results` são mantidos (com `keepId: true`
  para o `_id` da tabela, seção 5). Pasta do pack: `Folder` com `type: "RollTable"` (ex. [S:rolltables/folders_Core_Rules_94bFJP3btPxvbpqP.json]).
- Rolar: `table.draw({displayChat: true})` [F:client/documents/roll-table.mjs:98]. Tabela de compêndio **não** marca
  `drawn` (`if (!this.replacement && !this.pack)` [F:…:108-113]); mesmo assim usar `replacement: true`, como o oficial.

### 9.9 (R9) Experiência nova no personagem: **há forma oficial**
- `system.experiences` é `TypedObjectField` indexado por id aleatório, cada entrada
  `{name: String, value: Number (inteiro, padrão 0), description: String, core: Boolean (padrão false)}` [B:35520-35527].
- O sistema cria assim: `actor.update({["system.experiences." + foundry.utils.randomID()]: {...}})` [B:29102, 29283, 29514];
  na subida de nível: `{name, value: <modificador>, core: true}` [B:25516-25522]. Atenção: o botão "adicionar" das
  configurações do personagem grava `{name: 'Experience', modifier: 0}` [B:29096-29102], e `modifier` **não** existe no
  schema (fica `value: 0`): usar `value`.
- As duas primeiras experiências do ator viram `core: true` sozinhas [B:36252-36261].
- Apagar: `actor.update({["system.experiences." + id]: _del})` [B:29175-29178]. `_del` é global do core v14:
  `_del: new foundry.data.operators.ForcedDeletion()` [F:client/client.mjs:68]; o módulo pode usar o mesmo.
- Para o C6: `const id = foundry.utils.randomID(); await actor.update({["system.experiences." + id]: {name: textoDoImpulso, value: 2, description: "", core: false}, "flags.aqua-rpg.impulso.experiencia": id});`.

## 10. Conferido pelo Forja na 0.2.0, 2026-12-11

Só leitura no sistema 2.12.4 (`build/daggerheart.js`). Complementa a seção 9; onde ela resumiu demais, a correção
está marcada.
- **Correção da 9.2 (recarga de recurso):** `RefreshFeatures` só zera `resource.value` quando `progression` é
  `increasing`; com `decreasing` (Carga Personalizada, Carga Ampliada) grava o máximo avaliado:
  `DhActiveEffect.effectSafeEval(Roll.replaceFormulaData(resource.max, actor.getRollData()))` [B:4661-4669].
  O módulo recarrega com o mesmo cálculo (`scripts/pistoleiro.js`).
- **Quem apaga efeito de duração `session`:** `expireActiveEffects` é chamado só em [B:4649] (recarga do mestre),
  [B:12268] (descanso: `shortRest`/`longRest`) e [B:32353] (`act`); `refreshIsAllowed` só aceita `session` quando
  o tipo pedido é `session` [B:4354-4370]. A sentinela da 9.2 não cai em descanso nem em fim de rodada.
- **`actor.modifyResource([{key, value}])`** [B:26085-26150]: `hitPoints` e `stress` têm `reverse: true` (o valor
  conta o que está marcado), `hope` não [B:2217-2239]; o resultado fica entre 0 e o máximo. `{key: "stress", value: -1}`
  limpa 1 PF; `{key: "hope", value: 1}` dá 1 Esperança. Ator que o usuário não controla vai pelo mestre:
  `emitGMUpdate` → `emitAsGM` (socket se não for mestre) [B:13277-13291], tratado em [B:13198-13200].
  A atualização não é esperada (`forEach(async …)` [B:26136-26159]): quem precisa do valor anterior guarda antes.
- **`takeDamage`** [B:25926-26019]: `daggerheart.preTakeDamage(actor, args)` roda antes de qualquer mudança
  [B:25928]; o PV do adversário entra positivo (reverse) e é somado num só update `hitPoints` [B:25980-25987].
  Por isso o Brio e Glória guarda o PV do adversário no `preTakeDamage` e compara com o resumo de dano.
- **Rolagem de atributo pela ficha:** `actor.rollTrait(trait, {event})` [B:25751-25766]; o botão da ficha depois
  aplica custos e a Esperança/Medo da rolagem com `result.resourceUpdates.addResources(...)` e
  `updateResources()` [B:22830-22840]. A Valsa de Balas faz o mesmo.
- **Crítico (complemento da 9.4):** `config.evaluated` **é** a rolagem (`config.evaluated = roll` [B:9616]);
  `DualityRoll.isCritical` lê `this.guaranteedCritical` [B:44581-44585], copiado de `options` no construtor
  [B:44505]. `D20Roll.buildEvaluate` também grava `config.successConsumed = data.success` [B:10101]: o módulo
  refaz esse campo junto com `target.hit` e `roll.success`.
- **Bônus de dano (complemento da 9.5):** `DamageRoll.createRollInstance(config)` passa a própria `config` como
  `options` [B:12879-12881], e `bonusEffectBuilder` grava `options.bonusEffects[effect.id] = {id, name, changes,
  origEffect, selected}` [B:9937-9967]: no `daggerheart.postRoll` do dano, `config.bonusEffects[id].origEffect.parent`
  é o ator dono do efeito. `ActionTypeConditional.test` com só `attack` compara `action.roll.type` [B:34191-34207].
- **Ação de descanso (complemento da 9.3):** `takeDowntime` repete o move tantas vezes quanto foi escolhido
  (`move.selected`) [B:12185-12193]; o módulo recarrega uma vez só.
- **Ficha:** `DHBaseActorSheet.DEFAULT_OPTIONS.form.submitOnChange = true` [B:20813-20822] e as fichas de ator não
  sobrescrevem `_processFormData`/`_processSubmitData`: um campo `name="flags.aqua-rpg.…"` na aba é gravado no ator
  pelo formulário do core.

## 11. Reconhecimento da 0.3.0

Conferido em 2026-12-11 pelo Sonar, contra `docs/plano-0.3.0.md`. Só leitura no sistema 2.12.4, no core 14.369 e na
tag 2.12.4 do repositório (clone raso no scratchpad). Mesmas siglas do topo: [B:n], [S:arquivo], [F:arquivo:n].
**Resumo do que não tem forma oficial:** R2 (nenhuma chave de efeito dá Vantagem: `advantageSources` é só texto) e
R5 (nada de "próxima ação sem custo" automático; o oficial é o jogador desmarcar o custo no diálogo). Em R1 o refazer é
oficial mas manual e sem gatilho de "teste falho"; em R3 o +1d8 entra com o tipo de dano do ataque, não como mágico.
Para cada um há uma alternativa sem patch abaixo.

### 11.1 (R1) Refazer os Dados de Dualidade: **há forma oficial, manual (clique no dado da mensagem)**
- Na mensagem de dualidade, os dados de Esperança e Medo têm a classe `reroll-button` (`data-die-index="0"`/`"1"`,
  `data-type="hope"`/`"fear"`) [`templates/ui/chat/parts/roll-part.hbs:49, 56`]. O clique chama `rerollEvent`
  [B:32014-32051]: confirmação (`DAGGERHEART.UI.Chat.reroll.confirmTitle/confirmText`; Shift pula) e depois
  `message.system.roll.dice[idx].reroll('/r1=' + total, {liveRoll: {roll: message.system.roll, actor: message.system.actionActor, isReaction: message.system.roll.options.actionType === 'reaction'}})`,
  marca `results[último].rerolled = true` e grava `message.update({rolls: [message.system.roll.toJSON()]})`.
  O ícone "refeito" aparece por `roll.dHope.isRerolled` [roll-part.hbs:50, B:45100-45102].
- `DualityDie.reroll` [B:45109-45132] reavalia a rolagem inteira (`liveRoll.roll._evaluate()`) e, fora de reação, corrige
  Esperança/Estresse/Medo pela diferença com `updateResourcesForDualityReroll(old, new, actor)` [B:44471-44495].
- Menu de contexto da mensagem: "Reroll Action" (`DAGGERHEART.UI.ChatLog.rerollActionRoll`), só mestre ou autor
  [B:31884-31895]: `message.rolls[0].reroll({liveRoll: true})` → `message.update({rolls: [reroll]})`. Refaz **a rolagem
  toda** (`DualityRoll.reroll` [B:44772-44789]), não só os dois dados.
- **Não recalcula sucesso:** `rerollEvent` só grava `rolls`; `options.roll.success` e `targets[].hit` ficam os da rolagem
  original (calculados só em `D20Roll.buildEvaluate` [B:10090-10102]). O rótulo "Dificuldade" do chat lê
  `roll.options.roll.success` [roll-part.hbs:15].
- Molde oficial de feature "refazer pagando": **Luckbender**
  [S:ancestries/feature_Luckbender_U6iFjZgLYawlOlQZ.json] ("spend 3 Hope to reroll the Duality Dice"): uma ação
  `{"type": "effect", "actionType": "action", "cost": [{"key": "hope", "value": 3, "scalable": false, "step": null, "itemId": null, "consumeOnSuccess": false}], "uses": {"value": null, "max": "1", "recovery": "session", "consumeOnSuccess": false}, "effects": [], "target": {"type": "friendly", "amount": null}, "range": "close"}`.
  Nenhum efeito: o pagamento é a ação; o refazer é o clique no dado. Igual em Reassurance
  [S:domains/domainCard_Reassurance_iYNVTB7uAD1FTCZu.json] e Not This Time
  [S:classes/feature_Not_This_Time_h3VE0jhcM5xHKBs4.json].
- **Forma para a runa Celestial (recomendada):** ação `type: "effect"` com `cost: [{"key": "stress", "value": 1, …}]`,
  igual ao Luckbender; a descrição diz para clicar nos dados de Esperança e Medo da mensagem do teste falho. Não há
  gatilho oficial de "teste falho de Conhecimento/Instinto/Presença": a mesa confere (`trait` da rolagem fica em
  `message.system.roll.options.roll.trait`, ver 11.2).
- Se o Construtor quiser um botão próprio (opcional, sem patch): repetir o caminho de `rerollEvent` para os índices 0 e 1
  (mesmo `liveRoll`) e um só `message.update({rolls: [...]})`; só funciona para quem pode atualizar a mensagem (autor ou
  mestre). O módulo teria de refazer `success` à mão se quiser o rótulo certo.

### 11.2 (R2) Vantagem por efeito: **não há chave oficial**
- `system.advantageSources` / `system.disadvantageSources` são listas de **texto** (`ArrayField(StringField)`
  [B:35358-35365]). Os únicos usos: tooltip do botão "Vantagem" do diálogo de rolagem
  (`rollSelection.hbs:137-139`, `data-tooltip="#advantage#<uuid do ator>"`) lido por `#activateAdvantageDisadvantage`
  [B:43449-43462], e atributo rastreável [B:50253]. Não liga a Vantagem.
  SRD: 43 efeitos com essa chave, todos texto. Ex. **Natural Climber**
  [S:ancestries/feature_Natural_Climber_soQvPL0MrTLLcc31.json]:
  `{"type": "base", "transfer": true, "system": {"changes": [{"key": "system.advantageSources", "type": "add", "value": "Agility Rolls that involve balancing and climbing", "priority": null, "phase": "initial"}], "conditionals": []}}`.
- Vantagem automática oficial existe **só na ação com rolagem**: `roll.advState` (`advantage` | `neutral` |
  `disadvantage`) [B:38589-38594], que vira `config.roll.advantage` (valores em `advantageState` [B:2950-…]: −1/0/1)
  [B:38726-38730]. SRD: **Skeleton Key** [S:items/loot/loot_Skeleton_Key_edkNgwy4xghZreBa.json]
  `"roll": {"type": "trait", "trait": "finesse", "difficulty": null, "advState": "advantage", …}`.
- Como a Vantagem é decidida: `MoveContext.applyKeybindings` junta `roll.advantage`, Alt/Ctrl e `this.advantage`
  [B:10293-10312]; o diálogo mostra `config.roll.advantage` [B:7153] e o jogador alterna (`updateIsAdvantage`
  [B:7202-7215]); `D20Roll.hasAdvantage` lê `options.roll.advantage` [B:10018-10026] e `applyAdvantage` põe 2d20kh
  [B:10066-10073]. Os hooks `daggerheart.preRoll<Duality>` / `daggerheart.preRoll` rodam **antes** de criar a rolagem e
  de abrir o diálogo [B:9578-9592]; para dualidade os sufixos são `['Duality', '']` [B:44609-44611].
- Atributo da rolagem: `config.roll.trait`. Rolagem pela ficha: `rollTrait` grava `roll: {type: 'trait', trait}`,
  `actionType: 'action'` [B:25751-25766]. Ação: `trait: this.roll?.rollTrait` [B:38726], que resolve `spellcast` para o
  atributo de conjuração e, no ataque/teste sem atributo, usa o da arma [B:38670-38689]. Reação:
  `config.actionType === 'reaction'` [B:10170, 44733].
- **Alternativa sem patch (recomendada) para a runa Fera:** `Hooks.on("daggerheart.preRollDuality", (config) => …)`;
  se o ator (`config.actor` ou `fromUuidSync(config.source.actor)`) tem Fera ativa e
  `["agility", "finesse", "strength"].includes(config.roll?.trait)`, somar um passo:
  `config.roll.advantage = Math.min(1, (config.roll.advantage ?? 0) + 1)` (Desvantagem + Vantagem = normal). O diálogo
  abre já marcado e o jogador ainda pode desmarcar. Junto, um efeito de texto `system.advantageSources`
  "Runa Fera: Agilidade, Acuidade, Força" para o tooltip. Atenção: ataque com arma de Agilidade/Acuidade/Força também
  cai aqui (o `trait` é o da arma); se a regra não quer ataque, filtrar `config.roll.type !== "attack"`.
- **Proteção Rúnica:** a Vantagem é do teste de Reação **de outra criatura**; o mesmo hook serviria só se o alvo for
  personagem com marca do módulo. Menor forma: texto + efeito `advantageSources` (como o SRD faz). Não há chave.

### 11.3 (R3) Bônus de um teste só: **há forma oficial (efeito com dado de bônus + condicional)**
- Chaves (`bonusField` = `{bonus: Number, dice: String[]}` [B:35266-35272]; no personagem `bonuses.roll`,
  `bonuses.damage`, `bonuses.healing` [B:35584-35587]):
  - teste: `system.bonuses.roll.dice` (dado) ou `system.bonuses.roll.bonus` (número). Lidos pela rolagem de dualidade
    em `getRollBonuses` → `getBonus('system.bonuses.roll')` [B:10076-10087];
  - dano: `system.bonuses.damage.dice` (seção 9.5); cura: `system.bonuses.healing.*`.
- A rolagem pega os efeitos com essas chaves que passam nas condicionais e monta `options.bonusEffects[id] = {id, name,
  description, changes, origEffect, selected: !disabled}` [B:9937-9967]; `getBonus` soma só os `selected` e aceita
  valor de dado: `getChangeValue` devolve o texto quando não é número [B:41850-41870] e `formatModifier` faz
  `parse` da fórmula [B:9787-9806]. O diálogo deixa desmarcar.
- Condicional de conjuração: `{"type": "actionType", "actionTypes": ["spellcast"], "traits": []}`.
  `ActionTypeConditional.test` [B:34190-34210] compara `rollData.action.roll.type` com `spellcast` (tipo de rolagem
  [B:794-798]). SRD: **Arcana-Touched** [S:domains/domainCard_Arcana_Touched_5PvMQKCjrgSxzstn.json]
  `{"changes": [{"key": "system.bonuses.roll.bonus", "type": "add", "value": "1", "priority": null, "phase": "initial"}], "conditionals": [{"type": "actionType", "actionTypes": ["spellcast"], "traits": []}]}`
  e **Arcane Prism** [S:items/loot/loot_Arcane_Prism_Mn1eo2Mdtu1kzyxB.json]. O sistema usa o mesmo par na
  propriedade de armadura Channeling [B:47483-47500]. Para ataque: `actionTypes: ["attack"]` [B:48538].
  `ActionTypeConditional` também filtra por atributo (`traits`, comparando `rollData.action.roll.trait`) [B:34178-34182, 34191-34196].
- **Runa Elemental (+1d8 mágico no ataque que acertou):** molde exato **Red Ooze Oil**
  [S:items/consumables/consumable_Red_Ooze_Oil_3vr1v9tKLW2huI3H.json] ("the next successful attack … deals an extra
  1d8 magic damage"): efeito `transfer: false`,
  `{"changes": [{"key": "system.bonuses.damage.dice", "type": "add", "value": "1d8", "priority": null, "phase": "initial"}, …], "conditionals": [{"type": "weaponRestriction", "weaponType": "anyWeapon"}]}`
  aplicado por ação `type: "effect"`. Com custo para armar: **Wings of Light**
  [S:subclasses/feature_Wings_of_Light_KkQH0tYhagIqe2MT.json] (ação `effect` "Spend Hope", `cost: [{"key": "hope", "value": 1, …}]`,
  `effects: [{"_id": "<id do efeito>", "onSave": false}]`, efeito `system.bonuses.damage.dice` `1d8`). Trocar o custo
  por `{"key": "stress", "value": 1}`.
  **"Mágico" não tem forma:** o dado entra na fórmula do dano principal e herda o tipo do ataque; `DamageTypeConditional`
  só filtra [B:34214-34256]. O Red Ooze Oil oficial aceita o mesmo. Remover depois do uso: o mesmo caminho da Valsa
  (seções 9.5 e 10, `daggerheart.postRoll` do dano).
- **Runa Estrela (+(Proficiência)d8 no teste de Conjuração):** efeito
  `{"type": "base", "transfer": false, "system": {"changes": [{"key": "system.bonuses.roll.dice", "type": "add", "value": "<N>d8", "priority": null, "phase": "initial"}], "conditionals": [{"type": "actionType", "actionTypes": ["spellcast"], "traits": []}]}}`
  armado por ação `effect` de 1 PF. Remover no `daggerheart.postRollDuality` se `config.bonusEffects?.[id]?.selected`
  (mesmo padrão da Valsa).
- **`@prof` em dado de bônus:** o sistema troca o `Roll.replaceFormulaData` e substitui `@prof` (e `@cast`, `@scale`,
  `@result`, `@flat`, `@tier`) **literalmente** antes do core, com padrão 1 se faltar o dado [B:50033-50045,
  `multiplierTypes` B:675-682]; sem isso o core leria `@profd8` como um nome só (padrão `@[-.\w]+`
  [F:client/dice/roll.mjs:724]). `rollData.prof = system.proficiency ?? 1` [B:25808]. `getChangeValue` resolve com os
  dados do ator achado por `resolveNearestDocument` [B:41850-41870, 4291-4305]. Uso oficial: `@profd4` [B:35576],
  `@prof` no efeito de Shell [S:ancestries/feature_Shell_A6a87OWA3tx16g9V.json]. Então `"@profd8"` funciona; porém, se o
  ator não for achado, vira `1d8` em silêncio. **Recomendado:** o módulo grava o número ao armar
  (`${actor.system.proficiency}d8`), já que cria o efeito na hora.

### 11.4 (R4) Cura de 1d4 à escolha (PV ou PF): **há forma oficial: duas ações**
- Não existe campo de escolha na ação `healing`: cada parte é `damage.resources.<tipo>` com `applyTo` (`hitPoints`,
  `stress`, `hope`, `armor`, `fear` [B:182-…]). O SRD faz uma ação por escolha:
  **Second Wind** [S:domains/domainCard_Second_Wind_ffPbSEvLuFrFsMxl.json] ("clear 3 Stress or a Hit Point": ações
  "Clear Three Stress" e "Clear Hit Point"), **Mending Touch** [S:domains/domainCard_Mending_Touch_TGjR4vJVNbQRV8zr.json]
  e **Healing Hands** [S:domains/domainCard_Healing_Hands_WTlhnQMajc1r8i50.json].
- Molde (Mending Touch, "Heal One Stress"):
  `{"type": "healing", "actionType": "action", "cost": [{"scalable": false, "key": "hope", "value": 2, "step": null, "consumeOnSuccess": false, "itemId": null}], "damage": {"main": null, "resources": {"stress": {"value": {"custom": {"enabled": true, "formula": "1"}, "multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "bonus": null}, "applyTo": "stress", "base": false, "resultBased": false, "valueAlt": null, "fullRestore": false, "itemId": null}}}, "target": {"type": "any", "amount": null}, "roll": {"type": null, …}}`.
  Para a runa Natureza: duas ações `healing` com `custom.formula: "1d4"`, `applyTo` `hitPoints` e `stress`, custo
  `{"key": "stress", "value": 1}`, alvo à escolha do plano (`self` como no descanso [B:380-430]).
- Se "+1d4" for **somado a outra cura**: `system.bonuses.healing.dice` existe, mas o dano/cura só soma os bônus na parte
  `hitPoints` (`if (isDamage && formulaData.applyTo === hitPoints)` [B:13020-13026]): não serve para PF. Ficar nas duas
  ações.

### 11.5 (R5) Ação que usa o efeito de outra sem o custo: **não há automático; o oficial é desmarcar o custo**
- Cada custo da ação vem com `enabled` (padrão `true`) [B:37592] e só os `enabled` são cobrados
  (`getRealCosts` filtra [B:37716-37727]; `CostField.execute` [B:37513-37561]). O diálogo de custo tem um checkbox por
  custo, `name="costs.{{index}}.enabled"` [`templates/dialogs/dice-roll/costSelection.hbs:19`], gravado em
  `config.costs` [B:7184-7186]. É o caminho oficial para "desta vez sem PF": o jogador desmarca.
- Ordem de `Action.use` [B:11037-11062]: `prepareConfig` (monta `config.costs`) → `Hooks.call("daggerheart.preUseAction", action, config)`
  → diálogo (`requireConfigurationDialog`: sem rolagem e com custo, e sem Shift [B:11104-11106]) → workflow (o passo
  `cost` tem os hooks `daggerheart.preCostAction` / `postCostAction` [B:11024-11030]) → `updateResources` →
  `daggerheart.postUseAction`. Nenhum campo de "próxima ação grátis".
- **Menor alternativa sem patch (recomendada):** a Reinscrição grava `flags["aqua-rpg"].reinscricao = {runa}` (ação
  `effect` com `uses: {max: "1", recovery: "scene"}`; `scene` é recarga válida [B:702-706]). Em
  `Hooks.on("daggerheart.preUseAction", (action, config) => …)`: se a ação é a da runa marcada, pôr
  `c.enabled = false` no custo `stress` de `config.costs`; o diálogo já abre desmarcado. Em
  `daggerheart.postUseAction`, apagar a flag. Sem ações gêmeas. Se a ação tiver rolagem (Estrela), o diálogo é o de
  rolagem, que também mostra os custos; o hook vale igual.
- Alternativa B (sem hook): só texto "desmarque o PF no diálogo".

### 11.6 (R6) Patamar do personagem: **há forma oficial**
- `actor.system.tier` é um getter (não fica salvo) [B:35766-35773]: nível 1 → 1; senão procura na setting
  `daggerheart.LevelTiers` a faixa `levels.start..end`. Padrão `defaultLevelTiers` [B:15117-…]: patamar 2 = níveis 2–4
  [B:15120-15125], 3 = 5–7 [B:15182-15187], 4 = 8–10 [B:15263-15268]. O mestre pode mudar as faixas.
- Nível: `system.levelData.level.current` (`DhLevelData` [B:34843-34855]). Nos dados de rolagem do personagem:
  `tier` e `level` [B:36238-36245] (`@tier` em fórmula).
- Artigos de Pesquisa = `actor.system.tier` (1 a 4).

### 11.7 (R7) Teste de Reação com Dificuldade dada pelo mestre: **há forma oficial**
- Molde SRD: **Attack of Opportunity** [S:classes/feature_Attack_Of_Opportunity_3hNVqD1c0VIw2Nj5.json]
  ("make a reaction roll … against their Difficulty"): ação
  `{"type": "attack", "actionType": "action", "damage": {"main": null, "resources": {}}, "cost": [], "target": {"type": "any", "amount": null}, "effects": [], "roll": {"type": "reaction", "trait": null, "difficulty": null, "bonus": null, "advState": "neutral", "diceRolling": {"multiplier": "prof", "flatMultiplier": 1, "dice": "d6", "compare": null, "treshold": null}, "useDefault": false}, "save": {"trait": null, "difficulty": null, "damageMod": "none"}, "name": "Reaction Roll"}`.
  Para Mestre de Armadilhas: `"trait": "agility"` (com `reaction` o atributo passa por `resolveTrait` [B:38679-38680]).
- `roll.type: "reaction"` [B:804-807] **não** liga sozinho o modo reação: o que corta Esperança/Medo e muda o crítico é
  `config.actionType === 'reaction'` (`addDualityResourceUpdates` [B:44728-44735]; crítico só no 20 em reação
  [B:10012-10016]), e `config.actionType` vem do campo `actionType` da ação [B:10170]. O AoO oficial usa
  `"actionType": "action"`; o diálogo tem o botão "Reaction Roll" que alterna (`toggleReaction` [B:7240-7246],
  `header.hbs:5-7`). Para sair já como reação, usar `"actionType": "reaction"` (valor usado no SRD em 33 ações, ex.
  Death Grip [S:domains/domainCard_Death_Grip_x0FVGE1YbfXalJiw.json]).
- Dificuldade: com `difficulty: null` e sem alvo, a rolagem não calcula sucesso [B:10093-10101]; o total sai no chat e a
  mesa compara com a Dificuldade dita pelo mestre. Com alvo, usa `target.difficulty ?? target.evasion` [B:10095].
- Alternativa oficial do lado do mestre: o enricher `[[/dr trait=agility difficulty=15]]` [B:45685, 11756-11780] (SRD usa
  `[[/dr trait=strength difficulty=13]]`); ele também lê `reaction` [B:11687, 11713, 11766], sem exemplo no SRD.

## 12. Conferido pelo Forja na 0.3.0, 2026-12-11

Só leitura no sistema 2.12.4 (`build/daggerheart.js`) e no core 14.369. Complementa a seção 11 com o que o código do
módulo usa (`scripts/arqueologo.js`, `scripts/bonus-de-ataque.js`, `scripts/ficha.js`).
- **`Action.use`** [B:11038-11062]: `daggerheart.preUseAction(action, config)` é `Hooks.call` e devolver `false` corta o
  uso antes do diálogo e de qualquer custo [B:11044]; `postUseAction` só roda depois de `updateResources()` [B:11056-11058],
  e não roda se o diálogo for cancelado [B:11049]. O módulo recusa ali a ação de runa com a runa desligada.
- **Ação:** `action.id` é getter de `_id` [B:10911]; `action.actor` = ator mais próximo [B:10927]; `action.item` = item
  dono [B:10935]. A ação de runa é achada por `action.id === stableId("<chave do item>:acao:<slug>")`.
- **Custos no `config`:** `CostField.prepareConfig` põe `config.costs` com `enabled` (padrão `true`) antes do
  `preUseAction` [B:37565-37573, 37592]; `getRealCosts` só cobra os `enabled` [B:37718], também no passo `cost`
  [B:37536]. A Reinscrição põe `enabled = false` no custo `stress`; o diálogo abre com o checkbox já desmarcado.
- **Vantagem antes do diálogo:** `MoveContext.initialize` chama `applyKeybindings` [B:10284] antes de `buildConfigure`,
  que chama `daggerheart.preRoll<Duality>` [B:9579-9581]; um valor posto em `config.roll.advantage` no hook chega ao
  diálogo (`D20Roll.ADV_MODE`: `NORMAL 0`, `ADVANTAGE 1`, `DISADVANTAGE -1` [B:9985-9989]). `config.actor` é o ator da
  rolagem (`MoveContext.build` [B:10344]); sem ele, `config.source.actor` (uuid).
- **Bônus de teste na dualidade:** o construtor da rolagem grava `options.bonusEffects` com `bonusEffectBuilder`
  [B:9532-9534] e a `config` é a própria `options` (`createRollInstance` [B:9570-9571]); as chaves lidas na dualidade
  são `system.bonuses.roll` [B:10087]. No `daggerheart.postRollDuality`, `config.bonusEffects[id].selected` diz se o
  bônus da Estrela entrou no teste.
- **Proficiência e patamar:** `DhCharacter.proficiency` é `NumberField` [B:35472, 35502]; `rollData.prof` usa o mesmo
  [B:25808]. `actor.system.tier` [B:35766-35773] lança erro se o nível não cair em nenhuma faixa do setting
  `LevelTiers` (`.find(...).tier`); o módulo trata como patamar 1.
- **Core 14.369:** o helper `{{localize "CHAVE" n=valor}}` formata com o hash (`localize` →
  `_loc(value, options.hash)` [F:client/applications/handlebars.mjs:265-268]); ação de ApplicationV2 recebe
  `(event, target)` [F:client/applications/api/application.mjs:799]; `DialogV2.input` [F:…/applications/api/dialog.mjs:390].
- **Ataque de magia (revisão do Farol):** `ActionTypeConditional.test` compara `rollData.action.roll.type` com a lista
  [B:34199-34209]; as ações de ataque mágico das cartas usam `roll.type: "spellcast"`. A Runa Elemental usa
  `actionTypes: ["attack", "spellcast"]` e, no `postRollDuality`, conta como ataque a rolagem `spellcast` de ação com
  `config.action.type === "attack"` (`config.action` é a ação, `prepareBaseConfig` [B:11072-11081]).
- **Descanso:** a Reinscrição não usada é limpa na mensagem de descanso (`system.moves[].movePath` começando por
  `shortRest.` ou `longRest.` e `system.actor`, seção 9.3), no cliente do autor.

## 13. Reconhecimento da 0.4.0

Conferido em 2026-12-11 pelo Sonar, contra `docs/plano-0.4.0.md`. Só leitura no sistema 2.12.4, no core 14.369 e na
tag 2.12.4 do repositório (clone raso no scratchpad). Mesmas siglas do topo: [B:n], [S:arquivo], [F:arquivo:n].
**Resumo do que não tem forma oficial:** R2 ("+ Conjuração" somado a um `diceSet` e troca de dado por outra
habilidade), R3 ("até o fim do próximo turno" e "escolha do alvo" numa ação só), R5 (nenhum hook de "fim do descanso
longo"). Em R1 a forma é oficial, mas o status do módulo com `_id` fixo não acende no HUD quando vem de ação, e "fim da
cena" só expira pelo botão do mestre e só em ator com `actorLink`. Em R6, a "−1d10 de dano" tem forma oficial
(`damageReduction`), mas o diálogo que a oferece nem sempre abre. Para cada um há uma alternativa sem patch abaixo.

### 13.1 (R1) Ação que aplica status do módulo: **há forma oficial (a mesma do Golpe Imobilizante)**
- A ação copia o efeito inteiro para o alvo: `EffectsField.applyEffect` faz `toObject()` + `disabled: false,
  transfer: false, origin: effect.uuid` e `ActiveEffect.implementation.create(effectData, {parent: actor})`
  [B:38187-38195]. Nada no caminho confere `statuses` contra as condições do sistema: `applyEffects` [B:38118-38180]
  só usa `CONFIG.DH.GENERAL.conditions()` para o texto de imunidade. No core, `statuses` é `SetField(StringField)` sem
  lista de valores [F:common/documents/active-effect.mjs:72]. Logo `statuses: ["aqua-marcado-por-tinta"]` é aceito.
- O status do módulo aparece porque tudo que mostra status lê `CONFIG.statusEffects` (onde a 0.2.0 o registrou, 9.6):
  etiquetas do efeito [B:41903-41906], lista de condições da ficha (`statusMap` de `CONFIG.statusEffects`
  [B:26258], entrada sintética com nome/ícone/descrição do status [B:26277-26293]) e HUD [B:15982-16027].
- `DhActiveEffect._preCreate` [B:41783-41830]: se o alvo já tem efeito com o mesmo `origin`, não cria outro (só soma
  `stacking` se houver) [B:41789-41799]: aplicar o Rastro duas vezes não duplica. A checagem de imunidade usa
  `Object.keys(data.statuses)` [B:41803], que num array dá índices: não afeta status de módulo.
- **Atenção (HUD):** o módulo registra os status com `_id` fixo (`scripts/condicoes.js`, `montarStatus`). Para status
  com `_id`, o HUD só marca ativo o efeito **com esse mesmo id** (`if (status._id) { if (status._id !== effect.id)
  continue; }` [B:16014-16016]); e `toggleStatusEffect` procura só pelo `_id` [B:25775-25778]. O efeito vindo da ação tem
  id novo (`applyEffect` não usa `keepId`): o ícone aparece no token e na ficha, mas no HUD o status fica apagado e um
  clique cria um segundo efeito em vez de tirar o da ação. O `restrained` do Golpe não tem `_id`, por isso funciona.
  Menor saída sem patch: aceitar (remover pela ficha) ou tirar o `_id` só deste status em `data/condicoes.json`/
  `montarStatus` (aí o HUD casa por `statuses` [B:25779-25782]); a escolha é do Construtor/Maestro.
- **"Até o fim da cena":** `system.duration.type: "scene"` (valores em [B:2655-2684]; no módulo, `duracao: "scene"` em
  `efeitoDoSrd`). Quem apaga: **só** o botão "Recarregar" do mestre na aba Daggerheart com "Cena" marcada
  (`defaultRefreshSelections` [B:24519-24526] → `RefreshFeatures` → `expireActiveEffects` [B:4640-4649, 4373-4399]), e
  só para atores do mundo com `prototypeToken.actorLink` [B:4648]. Adversário de token não vinculado **não** perde o
  status: a mesa remove. Nenhum efeito oficial com `statuses` usa `scene` (todo `src/packs`: 23 `temporary`,
  1 `shortRest`, 25 sem tipo); `scene` aparece em efeitos sem status (ex. Spectral Mist
  [S:domains/domainCard_Spectral_Mist_h2AmRjGVtVGOMsB4.json]).
- **A "Reação (13)" do alvo tem forma oficial:** campo `save` da ação. O alvo rola Reação contra
  `save.difficulty` [B:38243-38266] (o dono do alvo recebe a query `reactionRoll` [B:38280-38300]); `SaveField.order = 50`
  [B:38215] roda antes de `EffectsField.order = 100` [B:38077], e com sucesso no save só entram os efeitos `onSave: true`
  [B:38125-38127]. Molde SRD: **Night Terror** [S:domains/domainCard_Night_Terror_zcldCuqOg3dphUVI.json] (ação
  `attack`, `roll.type: null`, `save: {"trait": "instinct", "difficulty": 16, "damageMod": "none"}`, efeito com
  `statuses: ["vulnerable"]`, `onSave: false`) e **Webslinger** [S:beastforms/feature_Webslinger_D73fS1iM4SZPFimu.json]
  (`save: {"trait": null, "difficulty": 10, …}`). Para o Rastro: ação `"type": "attack"`, `"roll": {"type": null, …}`,
  `"damage": {"main": null, "resources": {}}`, `"save": {"trait": null, "difficulty": 13, "damageMod": "none"}`,
  `"effects": [{"_id": <efeito>, "onSave": false}]`. **Só o tipo `attack` tem `save`** (e `roll`): `DHAttackAction.extraSchemas`
  = `…, 'roll', 'save'` [B:11240]; `effect` tem só `effects, target` [B:11391]. Hoje `acaoDoSrd` (`scripts/content.js`)
  grava `save` com tudo `null` e `onSave: false` fixo: o Construtor precisa ler `difficulty` dos dados.
  Cascata de Tinta: a mesma ação com `target: {"type": "any", "amount": null}` (vários alvos; `save` roda por alvo).

### 13.2 (R2) Ação que só rola uma quantidade: **há forma oficial para "NdX"; "+ Conjuração" e troca de dado não**
- Tipo de rolagem `diceSet` [B:808-811]. `DHActionRollData.diceRolling` = `{multiplier, flatMultiplier, dice, compare,
  treshold}` [B:38595-38627]; `multiplier` ∈ `prof, cast, scale, flat` (`diceSetNumbers` [B:684-689]).
  `getFormula` monta **só** `${multiplicador}${dado}` (com `cs` se houver `compare`) [B:38636-38646]: `flat` → `1d4`;
  `cast` → `@castd4` = (Conjuração)d4, **não** 1d4 + Conjuração. `roll.bonus` só vale para ataque de adversário/
  companheiro (`getModifier` [B:38654-38667]).
- Fluxo: `diceSet` liga `roll.lite = true` [B:38731] → `MoveContext.initialize` escolhe `DHRoll` [B:10266-10271] →
  mensagem `adversaryRoll` (`DHRoll.messageType` [B:9547]) com o total no chat. Hooks: `DHRoll.getHooks` devolve `[]`
  [B:9783-9785], então só os genéricos `daggerheart.preRoll` / `daggerheart.postRoll` [B:9579-9582, 9657-9659].
- Moldes SRD (todos `"type": "attack"`, `damage.main: null`): **I See It Coming**
  [S:domains/domainCard_I_See_It_Coming_Kp6RejHGimnuoBom.json] (`"roll": {"type": "diceSet", "trait": null,
  "difficulty": null, "bonus": null, "advState": "neutral", "diceRolling": {"multiplier": "flat", "flatMultiplier": 1,
  "dice": "d4", "compare": null, "treshold": null}, "useDefault": false}`, alvo `self`, custo 1 PF) e **Box of Many
  Goods** [S:items/loot/loot_Box_of_Many_Goods_bZyT7Qw7iafswlTY.json] (d12, `"uses": {"value": null, "max": "1",
  "recovery": "longRest", "consumeOnSuccess": false}`: o molde de "1× por descanso longo"). 18 ações `diceSet` no SRD;
  nenhuma soma atributo. Hoje `rolagemDoSrd` (`scripts/content.js`) fixa `diceRolling` em `prof`/`d6`: o Construtor
  precisa ler `diceRolling` dos dados.
- **"+ Conjuração": não há campo.** Menor forma sem patch (recomendada): `Hooks.on("daggerheart.preRoll", (config) => …)`;
  se `config.roll?.type === "diceSet"` e `config.action?.id` é a ação do Redesenho, trocar
  `config.roll.formula = "1d6 + @cast"` antes de `createRollInstance` [B:9586]. `@cast` é trocado pelo sistema
  (`Roll.replaceFormulaData` com padrão 1 se faltar [B:50035-50046]); no personagem `rollData.cast =
  system.spellcastModifier ?? 1` [B:25809] = valor do maior atributo de conjuração das subclasses [B:35818-35828]
  (0 se não houver subclasse; Instinto no Cartógrafo). A ação passa os dados do item, que vêm do ator
  (`Action.getRollData` [B:11005-11019]).
- **Redesenho Maior (d6 → d12): não há chave de efeito para o dado de um `diceSet`.** No mesmo hook:
  `"1d" + (ator tem Redesenho Maior ? 12 : 6) + " + @cast"`. Alternativa só com dados (sem hook para o dado): uma
  segunda ação d12 no item do Redesenho Maior, como o SRD faz uma ação por variante (Never Upstaged, Mending Touch);
  o "+ Conjuração" continua precisando do hook.
- **Mapas Arcanos** (botão na aba, número guardado): não precisa de ação. Core: `const r = await new Roll("1d4 + @cast",
  actor.getRollData()).evaluate(); await r.toMessage({speaker: ChatMessage.getSpeaker({actor})})` e gravar `r.total`.
  Se preferir ação do sistema (custo/usos oficiais), o total sai em `daggerheart.postRoll` como `config.evaluated.total`
  (`config.evaluated = roll` [B:9616]).

### 13.3 (R3) +2 num atributo à escolha: **a chave é oficial; "escolha" = uma ação por opção; "fim do próximo turno" não há**
- Chave: `system.traits.<atributo>.value`, `type: "add"`. Moldes SRD aplicados por ação: **Full Surge**
  [S:domains/domainCard_Full_Surge_SgvjJfMyubZowPxS.json] (`transfer: false`, `"duration": {"type": "shortRest"}`, `+2`
  nos 6 atributos), **Growing Potion** [S:items/consumables/consumable_Growing_Potion_fl2f3ees8RFMze9t.json]
  (`system.traits.strength.value` `add` `2`, `shortRest`), **Bolster Potion** (`+1`, sem tipo de duração).
- **Escolha:** não existe campo de escolha de atributo no efeito nem na ação (busca por `traitChoice`/`selectTrait` no
  build: nada). O SRD faz **uma ação por opção, cada uma com seu efeito**: **Sage-Touched**
  [S:domains/domainCard_Sage_Touched_VOSFaQHZbmhMyXwi.json] (ações "Double Agility" e "Double Instinct", cada uma com
  `effects: [{"_id": <efeito próprio>}]`). Para o Aprimoramento: 3 atributos × 2 durações = 6 ações `effect` com alvo
  `any`/1 e 6 efeitos `transfer: false` (`agility`, `finesse`, `knowledge`), custo `stress` 1 ou 2. A ação aplica
  **todos** os efeitos listados nela [B:38148-38153]: não pôr dois atributos na mesma ação.
- **"Até o fim da cena":** `"duration": {"type": "scene"}` (mesmos limites da 13.1: só o botão do mestre, só `actorLink`).
- **"Até o fim do próximo turno do alvo": não há.** O mais próximo, `act` ("Next Spotlight", [B:2660-2663],
  `lang/en.json:1010`), é apagado quando o combatente **recebe** o holofote (`setCombatantSpotlight` →
  `expireActiveEffects(combatant.actor, ['act'])` [B:32322-32353]): o +2 sumiria **no início** do turno em que seria
  usado. O core 14 tem expiração por `duration: {value, units: "turns", expiry: "turnEnd"}`
  [F:common/constants.mjs:73-94, F:client/documents/active-effect.mjs:917-950], mas o `CONFIG.ActiveEffect.expiryAction`
  padrão é `"update"` (marca, não apaga) [F:client/config.mjs:2057], o sistema não o configura, nenhum item do SRD usa
  e o holofote do sistema mexe em `turn` e `round` juntos [B:32355-32358]: não recomendo.
  **Menor forma (recomendada):** `"type": "temporary"` (o sistema nunca apaga `temporary` [B:4390-4392]; a mesa remove,
  como Impacto Destruidor e os moldes SRD com status) e "até o fim do próximo turno do alvo" no nome/descrição do efeito.

### 13.4 (R4) Toque da Inovação: **há forma oficial (`domainTouched`)**
- Campo `system.domainTouched` (Number) da carta de domínio [B:39926-39929]. `isDomainTouchedSuppressed`
  [B:39942-39949]: conta os itens do ator com `system.domain` igual ao da carta e `!inVault` (a própria carta conta;
  "na mão" = loadout) e suprime se `< domainTouched`. Efeitos da carta suprimidos [B:41698-41703]; `DhItem.use` recusa
  [B:41381-41389]. A comparação é texto puro: vale para o domínio de homebrew do módulo (`aqua-inovacao` ou o id que for
  para o Homebrew).
- Molde **Bone-Touched** [S:domains/domainCard_Bone_Touched_ON5bvnoQBy0SYc9Y.json]:
  `"domainTouched": 4`, efeito permanente `{"name": "Bone Touched", "type": "base", "transfer": true, "disabled": false,
  "system": {"changes": [{"key": "system.traits.agility.value", "type": "add", "value": 1, "priority": null,
  "phase": "initial"}], "duration": {"description": ""}, "rangeDependence": null, "stacking": null,
  "targetDispositions": [], "conditionals": []}}` e ação `effect` "Spend Hope" com `cost` hope 3 e
  `"uses": {"value": null, "max": "1", "recovery": "shortRest", "consumeOnSuccess": false}` ("once per rest").
  **Sage-Touched** (mesmo arquivo da 13.3): efeito permanente `transfer: true` com condicional `spellcast` e efeitos
  `disabled: true` ligados por ação. **Codex-Touched** [S:domains/domainCard_Codex_Touched_7Pu83ABdMukTxu3e.json]:
  efeito `transfer: true, disabled: true` ligado por ação de 1 PF.
- "Uma vez por dia" (Q14 = descanso longo): `"uses": {"max": "1", "recovery": "longRest"}` (molde Box of Many Goods, 13.2).
- O módulo já suporta: `domainTouched` em `data/foundry.json` (ex. `carta:flagelo:toque-do-flagelo`) → `automatizar`/
  `system.domainTouched` em `scripts/content.js`.
- **Defeito do sistema (igual nas oficiais):** o aviso de `DhItem.use` com a carta suprimida lê `this.domainTouched` e
  `allDomains()[this.domain]` no **Item** (deveria ser `this.system.…`) [B:41383-41389]; `this.domain` é `undefined`, o
  `.label` lança erro no console e a carta não é usada. Não corrigir no módulo.

### 13.5 (R5) Recarga por descanso longo de um botão do módulo: **não há hook de "fim do descanso"; há dois rastros**
- **Mensagem do descanso (o da 0.3.0):** `takeDowntime` cria, a cada clique em "Descansar", uma ChatMessage sem tipo com
  `system: {moves: [{…, movePath: "<categoria>.moves.<id>"}], actor: <uuid>}` [B:12181-12236]. Num descanso longo as
  ações são `longRest.moves.*` (o máximo de escolhas de `shortRest` é 0 no longo, salvo bônus
  `system.bonuses.rest.longRest.shortMoves` [B:12014-12028]). `ehDescanso` (`scripts/arqueologo.js`) aceita curto **e**
  longo: para Mapas Arcanos, testar só `/^longRest\./`. Limites: pode haver **mais de uma** mensagem no mesmo descanso
  (o jogador escolhe em partes; a janela só fecha quando todas foram tomadas [B:12244-12270]), então a recarga tem de ser
  idempotente; e a recarga do mestre (13.1) não cria essa mensagem.
- **Efeito-sentinela `longRest` (mais fiel, recomendado se der):** o mesmo molde da sentinela de sessão (9.2). No fim real
  do descanso longo (todas as escolhas tomadas) o sistema zera usos/recursos e chama
  `expireActiveEffects(actor, ['longRest'])` [B:12251-12268]; o botão "Descanso longo" do mestre também
  (`RefreshFeatures` [B:4649]). `refreshIsAllowed` [B:4354-4371]: um efeito `longRest` **não** cai no descanso curto;
  um `shortRest` cai nos dois. O módulo cria no ator, ao usar "Criar mapas", um efeito `type: "base"`,
  `system.duration.type: "longRest"`, `system.changes: []`, `flags["aqua-rpg"].chave = "mapas"`; em
  `deleteActiveEffect` (só no cliente de quem apagou, como na 0.2.0) zera `usadoNoDescanso`. Limites herdados:
  `autoExpireActiveEffects` ligado e, no botão do mestre, `actorLink`.
- **Forma 100% oficial (alternativa):** "Criar mapas" como ação `diceSet` no item Mapas Arcanos com
  `uses: {max: "1", recovery: "longRest"}` (Box of Many Goods): o sistema bloqueia e recarrega sozinho
  (`getRefreshables` [B:12097-12130] → `uses.value = 0` [B:12251-12254]). O módulo só leria o total no
  `daggerheart.postRoll` (13.2) e o "+ Conjuração" exige o hook da 13.2.

### 13.6 (R6) Cartas com várias ações à escolha e reação: **o formato do Flagelo serve; faltam dois campos nos dados**
- Várias ações num item: `system.actions` é objeto por id; o SRD faz uma ação por opção (Second Wind, Mending Touch,
  Never Upstaged, Champion's Edge, Forager; 4–5 ações). Ao usar a carta, o sistema pergunta qual ação quando há mais de
  uma (`DhItem.use`, `actions.size > 1 && !event?.shiftKey` [B:41392-41396]). O Flagelo já faz isso
  (`carta:flagelo:estratagema-do-grao-mestre`, 2 ações `effect`/`reaction`).
- **Reação com Conjuração contra a Dificuldade do ataque (Vestimenta Adaptativa):** molde **Counterspell**
  [S:domains/domainCard_Counterspell_6dhqo1kzGxejCjHa.json]: ação `"type": "attack"`, `"actionType": "action"`,
  `"roll": {"type": "reaction", "trait": "spellcast", "difficulty": null, …}`, `damage.main: null`. `trait: "spellcast"`
  é válido para `reaction` (`rollTypeTraits` [B:2880-2887]) e resolvido para o atributo de conjuração
  (`resolveTrait` [B:35949-35958]). Para sair já como reação (sem Esperança/Medo, crítico só no 20): `"actionType":
  "reaction"` (11.7). Dificuldade = total do ataque inimigo: `difficulty: null` e a mesa compara (11.7). No módulo:
  `rolagemDoSrd` grava `trait: r.atributo` sem filtro, então `"rolagem": {"tipo": "reaction", "atributo": "spellcast"}`
  já sai certo (o molde de Mestre de Armadilhas, `data/foundry.json`, usa `"tipo": "reaction"`).
- **Opções da Vestimenta:**
  - "−1d10 de dano": tipo de mudança oficial `damageReduction` (`DamageReductionChange` [B:33947-34021], registrado em
    `changeEffects` [B:34024-34028]). Molde **Rune Ward** [S:domains/domainCard_Rune_Ward_GEhBUmv9Bj7oJfHk.json]:
    efeito `transfer: false` com `"changes": [{"type": "damageReduction", "phase": "initial", "priority": 0,
    "value": {"label": "Rune Ward", "value": "1d8", "costs": [{"type": "hope", "value": 1}]}}]`. O valor entra no
    diálogo de redução de dano do personagem [B:7610-7623, 7735-7752]. **Limite:** o diálogo só abre se
    `#canReduceDamage` for verdadeiro (armadura livre, regra de PF, gravidade ou imunidade de limiar [B:25895-25921,
    25950]); a lista `reductions` não entra nessa conta. Sem armadura livre, a mesa reduz à mão. **Campo que falta (1):**
    `mudancasDoSrd` hoje só copia `key/type/value` com `priority: null`: `damageReduction` não tem `key`, pede
    `priority: 0` e o `value` é objeto; o Construtor precisa aceitar esse formato.
  - "empurrar": texto (como Forceful Push no SRD, sem forma).
  - "Camuflado": não há condição oficial "Camuflado" (as do sistema: `CONFIG.DH.GENERAL.conditions` [B:248-269]); o módulo já
    tem o status `aqua-camuflado` (`data/condicoes.json`, 0.2.0): mesma forma e mesmos limites da 13.1 (HUD com `_id`).
- **Emissor Reativo:**
  - "Resistência": `system.resistance.physical.resistance` (ou `magical`), `type: "override"`, `value: 1` (Ring of
    Resistance [S:items/loot/loot_Ring_of_Resistance_aUqRifqR5JXXa1dN.json], Retract
    [S:ancestries/feature_Retract_UFR67BUOhNGLFyg9.json]).
  - "Desvantagem": só texto em `system.disadvantageSources` (11.2; Goad Them On
    [S:domains/domainCard_Goad_Them_On_HufF5KzuNfEb9RTi.json]).
  - "refletir 1d10": ação `damage`/`attack` com `damage.main.value` `"multiplier": "flat", "flatMultiplier": 1,
    "dice": "d10"` (Wild Flame [S:domains/domainCard_Book_of_Tyfar_1VXzwRbvbBj5bd5V.json] usa `flat` 2d6).
    **Campo que falta (2):** `danoDoSrd` fixa `multiplier: "prof"` (seria (Proficiência)d10): o Construtor precisa ler
    `multiplier`/`flatMultiplier` dos dados.
- Cada opção = uma ação `"actionType": "reaction"` (33 ações assim no SRD, 11.7) com seu efeito, como no Flagelo.

## 14. Conferido pelo Forja na 0.4.0, 2026-12-11

Só leitura no sistema 2.12.4 (`build/daggerheart.js`) e nos packs da tag 2.12.4 (`src/packs`). Complementa a seção 13
com o que o código e os dados do módulo usam (`scripts/cartografo.js`, `scripts/content.js`, `data/foundry.json`).
- **`save.damageMod`** = chave de `CONFIG.DH.ACTIONS.damageOnSave` [B:2895-…]: `none` (`mod: 0, onSuccess: true`),
  `half` (0,5), `full` (1), `doubleOnFail`. Aplicado por alvo em [B:8155-8162]: com o save bem-sucedido, o dano principal
  é multiplicado por `mod`, então `none` **zera** o dano de quem passa. Poder Arcano: `save {trait: "agility",
  difficulty: 13, damageMod: "none"}` + dano. Nos packs: 20 ações com `none`, 5 com `half` (Earthquake, Darkfire…).
- **Dano direto:** `damage.main.direct` (BooleanField [B:8398]) vira `config.isDirect` [B:10224] e `takeDamage(…, {isDirect})`
  pula a redução por armadura [B:25950]. Nenhuma ação dos packs da tag usa `direct: true`; o campo é do esquema.
- **Teste de Conjuração com Dificuldade fixa:** molde **Mysterious Mist** [S:domains/domainCard_Book_of_Tyfar_1VXzwRbvbBj5bd5V.json]
  (`"roll": {"type": "spellcast", "trait": null, "difficulty": 13, …}`, ação `attack` sem dano). Varredura (13) e
  Singularidade (18).
- **Dano sem tipo:** Steal Fear (Night Terror) usa `damage.main.type: []`; o livro não dá tipo ao reflexo do Emissor
  Espelhado nem ao dano do Construto, que ficam assim.
- **Custo escalável:** `cost[].scalable: true, step: 1` (Steal Fear: `{"key": "resource", "value": 1, "scalable": true,
  "step": 1}`); `maxStep` calculado em [B:37599]. O total escolhido só entra nos dados de rolagem como `@scale`
  (`actorData.scale` [B:11008-11009]); um efeito aplicado não escala com ele, por isso o +N em Conhecimento da Malha
  Cognitiva fica à mão.
- **`resource.max: "@cast"`:** usado em 5 itens dos packs (Restoration com `recovery: "longRest"`, `progression:
  "decreasing"`; Invisibility, Spellcharge, Uncanny Disguise, Unleash Chaos). Conjunto Modular usa o mesmo, com
  `recovery: "shortRest"` (vale nos dois descansos, 13.5).
- **Duração `act`** (`activeEffectDurations` [B:2655-2668]): `expireActiveEffectIsAllowed` devolve `true` para `act` em
  qualquer recarga [B:4373-4376] e o holofote apaga `act` do ator que o recebe (13.3). Módulo de Escudo ("até a próxima
  vez que você estiver em foco"). Fora de combate só cai em descanso ou recarga do mestre.
- **`new Roll(formula, actor.getRollData())` do core com `@cast`:** o sistema troca `Roll.replaceFormulaData` no próprio
  `Roll` [B:50035-50046] (vale para todo `Roll` do core) e põe `rollData.cast = system.spellcastModifier ?? 1` [B:25809].
  Mapas Arcanos e Redesenho Topográfico rolam assim e mostram com `roll.toMessage({speaker, flavor})`.
- **Ressalva do HUD (13.1):** mantida. O status `aqua-marcado-por-tinta` continua com `_id` fixo (0.2.0); o efeito vindo da
  ação aparece no token e na ficha, mas o HUD pode não acender. A descrição do Rastro de Tinta avisa para tirar pela ficha.
