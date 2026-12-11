// Erro com chave de lang (grupo Erro do pt-BR.json) e dados para game.i18n.format. Funções puras não traduzem;
// quem mostra ao usuário (build-packs.js) traduz pela chave.
export class ErroAqua extends Error {
  constructor(chave, dados = {}) {
    super(`${chave} ${JSON.stringify(dados)}`);
    this.name = "ErroAqua";
    this.chave = chave;
    this.dados = dados;
  }
}
