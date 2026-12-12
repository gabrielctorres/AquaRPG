# Aqua RPG

Módulo do Foundry VTT (v14) com o cenário **Aqua** (Codex Aqua, Livro I) para o sistema
**Daggerheart** (2.12.4 ou mais novo). Só em português (pt-BR). Autor: Smite.

Conteúdo até a versão 0.4.0 (em andamento): classes Pistoleiro (Duelista e Atirador de Elite),
Arqueólogo (Caçador de Relíquias e Escriba Silvestre) e Cartógrafo (Corredor de Linhas Ley e Construtor de
Mundos), os domínios Flagelo e Inovação (21 cartas cada), as ancestralidades
Mer, Nous, Brinquedos, Rati e Trog, as comunidades Além do Véu e Cria de Piratas, o Impulso, condições
novas e a ficha com a aba Aqua. O equipamento usado é o do SRD oficial do sistema.

## Desenvolvimento

Requer Node 20 ou mais novo. Não há dependências.

```bash
npm run check   # sintaxe, JSON, chaves de tradução, caminhos de arquivo, nenhum PDF no zip
npm test        # testes (node --test)
```

- `data/`: o conteúdo do livro em formato neutro. Cada entrada tem uma `chave` fixa; o `_id` do
  documento no Foundry vem de `stableId(chave)` e não muda entre versões.
- `packs/`: gerado dentro do Foundry. Não editar à mão.
- Os PDFs e a pasta `.fonte/` (texto extraído) não vão para o git nem para o zip.
- O zip da release leva só `module.json`, `scripts/`, `lang/`, `data/`, `packs/` e `assets/`.
