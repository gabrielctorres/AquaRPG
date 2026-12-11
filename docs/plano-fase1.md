# Fase 1: plano (Maestro)

Aprovada pelo usuário em 2026-12-11. Versão alvo: **0.1.0**.

Leia antes: `docs/referencias/aqua-pdf.md` (inventário e **seção 0.4 Decisões**, que vence o PDF
onde conflitar) e `docs/referencias/daggerheart-sistema.md`. Texto extraído do PDF: `.fonte/aqua-cols.txt`
(cartas em 3 colunas: `.fonte/cartas.txt`; Livro Básico pt-BR: `.fonte/basico.txt`). `.fonte/` e os
PDFs **não entram no git nem no zip**.

## Regras invioláveis (resumo; o texto completo está no pedido do usuário)
1. Não modificar o sistema. Só hooks, `CONFIG.DH`, `game.system.api`, modelos de dados, fichas para herdar,
   setting `daggerheart.Homebrew`. Sem monkey-patch, sem copiar arquivos do sistema, sem importar
   arquivos internos por caminho.
2. Não inventar API: conferir no sistema instalado (só leitura)
   `C:/Users/gabri/AppData/Local/FoundryVTT/Data/systems/daggerheart` (2.12.4, `build/daggerheart.js`)
   e registrar em `docs/referencias/`.
3. PDFs fora do git e do zip.
4. `_id` de todo documento (item, ação, efeito, pasta, diário, tabela) = `stableId(chave)`. Chave publicada
   nunca muda.
5. Automação acha ações por id gravado em flag, nunca pelo nome.
6. Só pt-BR; texto de interface só por chave em `lang/pt-BR.json`.
7. Fidelidade: o PDF (com as decisões 0.4) manda. Copiar a automação oficial e trocar os números.

## Escopo da fatia jogável
- **Classe Pistoleiro** (Bone + Flagelo, Evasão 13, PV 4), Esperança Superioridade Tática (3 Esperança),
  Brio e Glória, Carga Personalizada, 2 itens de classe, perguntas de origem e vínculos, sugestões de
  criação (marcadas "sugestão do módulo", usando equipamento do SRD oficial por UUID).
- **Subclasses** Duelista e Atirador de Elite (fundação/especialização/maestria). Conjuração: o Pistoleiro
  não tem atributo de conjuração no PDF; conferir o que as subclasses oficiais sem magia usam.
- **Domínio Flagelo**: 21 cartas (registrado via Homebrew do sistema).
- **Ancestralidades**: Mer, Nous, Brinquedos, Rati, Trog. **Comunidades**: Além do Véu, Cria de Piratas.
- Equipamento: o do SRD oficial (nada criado). Sem adversário.

## Nível de automação na 0.1.0
- Categoria **B** (nativo): ações com custo, usos (`uses`), recurso do item, efeitos simples, condições
  nativas (vulnerable, restrained, hidden). Onde houver modelo oficial (Scales/Drakona para Escamas;
  Costuras Vivas não cabe no molde, ver "Desvios" em aqua-pdf.md; Amphibious para Habitante do Oceano, cartas *-Touched*), **ler o JSON oficial** e copiar
  a forma.
- Categoria **C/E**: só texto nesta versão, com `flags["aqua-rpg"].mecanica = "<id do inventário>"`
  (ex.: `"PI3"`, `"AE1"`) para a automação futura achar. Nada de hook de rolagem na 0.1.0.

## Estrutura
```
module.json          id aqua-rpg, v14, daggerheart >= 2.12.4, só pt-BR, autor Smite, url/manifest vazios
package.json         scripts check/test, SEM dependências
.gitignore           *.pdf, .fonte/, node_modules/
lang/pt-BR.json
scripts/main.js      init/ready; game.modules.get("aqua-rpg").api = { buildPacks, stableId }
scripts/ids.js       stableId(chave) puro (16 caracteres [A-Za-z0-9], determinístico, detecta colisão)
scripts/content.js   funções PURAS: data/*.json -> dados de documento Foundry (testável no Node)
scripts/build-packs.js  roda no Foundry (GM): destrava, limpa e recria os packs com keepId
data/classes/pistoleiro.json, data/dominios/flagelo.json, data/ancestralidades.json, data/comunidades.json
packs/               GERADO pelo buildPacks; nunca editar à mão
tools/check.mjs      npm run check: sintaxe, JSON, chaves de lang usadas existem, caminhos de arquivo existem,
                     nenhum .pdf em pasta do zip
tests/helpers/foundry-stub.mjs + tests/*.test.mjs   npm test (node --test)
CHANGELOG.md, README.md, docs/verificacao/0.1.0.md (roteiro curto de conferência manual no Foundry)
```
Zip da release = module.json, scripts/, lang/, data/, packs/, assets/, CHANGELOG.md, README.md (+ styles/templates quando
existirem; lista única em tools/lib/release.mjs). Nunca a raiz inteira.

Packs (formato e pastas iguais aos compêndios oficiais `daggerheart.classes`, `subclasses`,
`domains`, `ancestries`, `communities`): `aqua-classes`, `aqua-subclasses`, `aqua-dominios`,
`aqua-ancestralidades`, `aqua-comunidades`.

## Chaves de stableId (formato)
`classe:pistoleiro`, `classe:pistoleiro:esperanca`, `classe:pistoleiro:recurso:<slug>`,
`classe:pistoleiro:item:<slug>`, `subclasse:<slug>`, `subclasse:<slug>:<fundacao|especializacao|maestria>:<slug>`,
`carta:flagelo:<slug>`, `ancestralidade:<slug>`, `ancestralidade:<slug>:<slug-habilidade>`,
`comunidade:<slug>`, `comunidade:<slug>:<slug-habilidade>`, ações `<chave do item>:acao:<slug>`,
efeitos `<chave do item>:efeito:<slug>`, pastas `pasta:<pack>:<caminho>`. Slug sem acento, minúsculo,
hífens.

## Time
- **Sonar** (Batedor): confere no sistema 2.12.4 e no SRD oficial os formatos e APIs; escreve
  `docs/referencias/sistema-formatos.md`. Só leitura no sistema.
- **Forja** (Construtor): escreve o código e os dados.
- **Farol** (Fiscal): revisa contra esta spec e o PDF, dá % de conformidade. Não edita.
