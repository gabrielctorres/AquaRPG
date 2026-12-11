# Aqua RPG

Módulo do Foundry VTT (v14) com o cenário **Aqua** (Codex Aqua, Livro I) para o sistema
**Daggerheart** (2.12.4 ou mais novo). Só em português (pt-BR). Autor: Smite.

Conteúdo da versão 0.1.0 (em andamento): classe Pistoleiro com as subclasses Duelista e Atirador de
Elite, o domínio Flagelo (21 cartas), as ancestralidades Mer, Nous, Brinquedos, Rati e Trog e as
comunidades Além do Véu e Cria de Piratas. O equipamento usado é o do SRD oficial do sistema.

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
