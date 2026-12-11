# Changelog

Versões no formato SemVer. Texto das regras: Codex Aqua v5 (Livro I), com as decisões registradas em
`docs/referencias/aqua-pdf.md` (seção 0.4).

## [0.1.0] - em andamento

- Idioma: `lang/pt-BR.json` também declarado como `en` no module.json. O Foundry em inglês não carregava o arquivo pt-BR e mostrava as chaves AQUA.* cruas (achado no teste real no Foundry 14.369). O texto continua só em pt-BR.

### Etapa A (base e dados)
- `module.json` (Foundry v14, daggerheart ≥ 2.12.4, só pt-BR) com os compêndios Classes, Subclasses,
  Cartas de Domínio, Ancestralidades e Comunidades. Os compêndios ainda não são gerados.
- `scripts/ids.js`: `stableId(chave)` (id de 16 caracteres, fixo para cada chave, erro em colisão) e `slug(texto)`.
- Dados em pt-BR tirados do livro em `data/`:
  - Classe Pistoleiro com Superioridade Tática, Brio e Glória, Carga Personalizada, itens de classe,
    perguntas de origem e vínculos, e as subclasses Duelista e Atirador de Elite.
  - Domínio Flagelo com as 21 cartas. Impacto Destruidor usa o Limiar Maior (decisão 0.4).
  - Ancestralidades Mer, Nous, Brinquedos, Rati e Trog, e o texto de Ancestralidades Mistas.
  - Comunidades Além do Véu e Cria de Piratas.
- `npm run check` e `npm test` (sem dependências).

### Etapa B (compêndios no Foundry)
- `scripts/content.js` monta classe, itens de classe, recursos, subclasses, cartas, ancestralidades e
  comunidades no formato do SRD do Daggerheart 2.12.4, com as pastas dos compêndios oficiais.
  Todo `_id` vem de `stableId(chave)` e cada documento leva `flags["aqua-rpg"].chave`.
- `api.buildPacks()` (só o mestre) registra o domínio Flagelo no Homebrew do sistema e recria os
  5 compêndios. O domínio também é registrado ao entrar no mundo.
- Automação das regras que o sistema já sabe fazer: custos de Esperança e Estresse, usos por
  descanso e por sessão, fichas da Carga Personalizada e marcadores do Estratagema, Vulnerável e
  Imobilizado nos alvos, Escamas como no Scales oficial, ataque das Mandíbulas, −2 de Dificuldade
  (Impacto Destruidor) e +2 de Evasão (Âncora Tática).
- O resto das regras fica só no texto, com a marcação `mecanica` para a automação futura.
- Sugestões de criação do Pistoleiro: Crossbow, Hand Crossbow e Leather Armor, com ênfase em
  Acuidade e Agilidade. São sugestão do módulo, não do livro.
- Roteiro de conferência no Foundry: `docs/verificacao/0.1.0.md`.

### Correções da revisão (Farol)
- **Costuras Vivas** (desvio registrado): ação que marca 1 Estresse, 1 vez por descanso. A redução de
  1 PV é aplicada à mão: o molde oficial (Scales) reduz por gravidade do dano e não sabe filtrar dano
  físico, então copiá-lo mudaria a regra.
- **Carga Ampliada**: as 3 fichas adicionais ficam num recurso próprio da habilidade (o sistema não
  deixa o limite de fichas da classe depender da subclasse). Com as 3 da Carga Personalizada, o
  Atirador de Elite tem 6. Munição Traçante aplica −1 na Dificuldade do alvo; Sangrar fica no texto.
- **Sobrenatural**: o +1d6+1 de Evasão fica no texto (efeito do sistema não rola dados); a ação cobra
  2 Esperança 1 vez por descanso.
- Carga Personalizada: a recarga automática é no descanso longo; a do início da sessão é manual.
- A marcação `mecanica` agora vai só em habilidades com parte ainda não automatizada.
- A descrição do Pistoleiro traz a introdução das subclasses do livro.
- Mensagens de erro ao usuário saem de `lang/pt-BR.json`; chaves de tradução sem uso foram removidas.

### Ícones das habilidades
- As habilidades (classe, subclasses, ancestralidades e comunidades) usam ícones da biblioteca do
  Foundry escolhidos pelo tema, como o SRD faz. As ações e os efeitos de cada habilidade usam o mesmo
  ícone. A arte do módulo fica só na classe, nas subclasses, ancestralidades, comunidades e cartas.
- Os ícones ficam em `data/foundry.json` (`icones`, por chave). Habilidade sem ícone, ou ícone para
  chave que não é habilidade, é erro no `buildPacks()`.
- `npm run check` confere se cada `icons/...` citado existe na instalação local do Foundry (pasta em
  `FOUNDRY_APP_PUBLIC` ou a instalação padrão do Windows). Sem a pasta, só avisa.

### Falta para fechar a 0.1.0
- Rodar o roteiro de conferência no Foundry.
