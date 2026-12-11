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
