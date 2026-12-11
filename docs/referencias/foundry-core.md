# Core do Foundry 14.369: APIs usadas pelo módulo

Conferido em 2026-12-11 pelo Forja, só leitura, em
`%LOCALAPPDATA%/Programs/Foundry Virtual Tabletop/resources/app/`. Formatos do sistema: `sistema-formatos.md`.

| API | Onde | Uso no módulo |
|---|---|---|
| `foundry.utils.getRoute(path)` | `common/utils/helpers.mjs:702` (exportado por `common/utils/_module.mjs:2`) | URL de `modules/aqua-rpg/data/*.json` respeitando o prefixo de rota |
| `foundry.utils.fetchJsonWithTimeout(url)` | `common/utils/http.mjs:67` (`_module.mjs:3`) | Ler `data/` no `buildPacks` e no `ready` |
| `CompendiumCollection#collection` / `#folders` / `getIndex()` / `getDocuments()` / `configure()` | `client/documents/collections/compendium-collection.mjs:125, 149, 336, 412, 788` | Destravar, listar, limpar e travar os packs |
| `Item.createDocuments(data, {pack, keepId: true})`, `Item/Folder.deleteDocuments(ids, {pack})`, `Folder.createDocuments(data, {pack, keepId: true})` | padrão do core; mesmo uso no módulo irmão `edgeheart-cyberpunk/scripts/main.js:531, 4927-4934` | Recriar os packs com `_id` estável |
| `game.settings.get/set("daggerheart", "Homebrew")` | sistema-formatos.md seção 3; molde `edgeheart-cyberpunk/scripts/main.js:2812-2827` | Registrar o domínio Flagelo |
| `RollTable.createDocuments/deleteDocuments(…, {pack, keepId: true})` | mesmo padrão de `Item` (sistema-formatos.md 9.8) | Recriar o pack `aqua-tabelas` |
| `CompendiumCollection#getDocument(id)` | `client/documents/collections/compendium-collection.mjs:376` | Buscar as tabelas de Impulso pelo `stableId` |
| `RollTable#roll()` → `{roll, results}` | `client/documents/roll-table.mjs:264-300` | Botão "Gerar opções" (uma mensagem com as 3 tabelas) |
| `game.settings.register(ns, key, {name, hint, scope, config, type, default})` | `client/helpers/client-settings.mjs:125` | Settings `impulsoResolvido` e `descansoRegistrado` |
| `foundry.documents.collections.Actors.registerSheet(scope, classe, {types, makeDefault, label})` (label passa por `_loc`) | `client/applications/apps/document-sheet-config.mjs:410-456` | Ficha Aqua como padrão (D2) |
| `HandlebarsApplicationMixin` carrega os templates das `PARTS` sozinho | `client/applications/api/handlebars-application.mjs:105` | `templates/aba-aqua.hbs` sem `loadTemplates` |
| `foundry.applications.api.DialogV2.wait/input` (botão com `callback(event, button)`; `input` devolve o formulário) | `client/applications/api/dialog.mjs:390-430, 264-273` | Regra de Impulso, aliado, Impulso Resolvido |
| Hook `renderChatMessageHTML(message, html)` (HTMLElement) | `client/documents/chat-message.mjs:407, 449`; `client/hooks.mjs:1411` | Botão "Recuperar 1 PF (Brio e Glória)" |
| `ChatMessage#isAuthor`, `ChatMessage.getSpeaker({actor})`, `ChatMessage.getSpeakerActor(speaker)` | `client/documents/chat-message.mjs:59, 231, 337` | Agir só no cliente do autor; atacante do resumo de dano |
| Hook `moveToken(document, movement, operation, user)` | `client/documents/token.mjs:2887`; `client/hooks.mjs:736` | Mover o token desliga "Imóvel em foco" |
| `ActiveEffect.fromStatusEffect`: copia tudo menos `id`/`hud`; `_id` estático do status vira o `_id` do efeito | `client/documents/active-effect.mjs:127-138` | `_id` estável dos status novos |
| `CONST.ACTIVE_EFFECT_SHOW_ICON.NEVER = 0` | `common/constants.mjs:168-173` | Sentinela de sessão fora do token |
| `game.users.activeGM` | `client/documents/collections/users.mjs:70` | Um mestre só cria sentinelas e grava o Homebrew |
| `fromUuid`, `fromUuidSync` | `client/utils/helpers.mjs:162, 189` | Ator de mensagens e rolagens |
| `Document#getFlag/setFlag` | `common/abstract/document.mjs:947, 974` | `flags["aqua-rpg"]` do ator |
