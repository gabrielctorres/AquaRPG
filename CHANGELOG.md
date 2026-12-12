# Changelog

Versões no formato SemVer. Texto das regras: Codex Aqua v5 (Livro I), com as decisões registradas em
`docs/referencias/aqua-pdf.md` (seção 0.4).

## [0.4.0] - 2026-12-11

Plano: `docs/plano-0.4.0.md`. Roteiro de conferência: `docs/verificacao/0.4.0.md`. Formas do sistema:
`docs/referencias/sistema-formatos.md` seções 13 e 14.

### Classe Cartógrafo (p. 12–13)
- Classe **Cartógrafo** (Valor + Inovação, Evasão 9, PV 6) com Deslocamento Coordenado (ação de 3 Esperanças; o
  teleporte fica com a mesa), Mapas Arcanos, os dois itens de classe, perguntas de origem e vínculos. Sugestões de criação
  marcadas como sugestão do módulo (atributos, Cajado Curto, Escudo Redondo e armadura do Druida oficial, que conjura com
  Instinto).
- **Corredor de Linhas Ley** (conjura com **Instinto**, decisão 0.4): Vetor de Emboscada, Deslize Ley e Trânsito
  Vinculado (texto); **Rastro de Tinta** e **Cascata de Tinta**: ação que pede ao alvo (ou a vários alvos) um teste de
  Reação (13) e, na falha, aplica a condição **Marcado por Tinta** até o fim da cena; Salvaguarda Ley (texto; a troca de
  PV entre os portadores é feita à mão).
- **Construtor de Mundos** (conjura com **Instinto**, decisão 0.4): Cartografia Viva, Terreno Hostil, Coordenadas
  Ancoradas e Redesenho Zonal (texto); **Redesenho Topográfico**: a ação "Criar Zonas" rola 1d6 + Conjuração zonas e
  mostra no chat; com **Redesenho Maior**, 1d12 + Conjuração.
- Arte da classe e das subclasses do módulo; ícones das habilidades da biblioteca do Foundry.

### Aba Aqua
- **Mapas Arcanos**: "Criar mapas" rola 1d4 + Conjuração e guarda o número; vale uma vez por descanso longo ("no início
  do dia", decisão Q14) e criar de novo faz os mapas anteriores e seus portadores desaparecerem. "Entregar mapa" escolhe
  um ator do mundo como portador, um mapa por portador, até o total; "Tirar mapa" devolve o mapa.

### Domínio Inovação (p. 33–35)
- As **21 cartas** da Inovação, com o domínio registrado no Homebrew do sistema (ícone e cor próprios). A descrição do
  domínio traz as regras de Engenhoca e Manuscrito do livro.
- O subtipo **Engenhoca** ou **Manuscrito** fica na carta (o tipo continua Talento ou Feitiço, como o PDF imprime). A regra
  geral de Engenhoca e de Manuscrito ainda não é automatizada; a nota da carta avisa.
- Automação no nível do Flagelo: custos, usos, recurso, efeitos simples e condições.
  - **Aprimoramento Magitecnológico**: uma ação por atributo (Agilidade, Acuidade, Conhecimento) e duração: +2 com 1 PF
    até o fim do próximo turno do alvo (efeito temporário, removido à mão) ou com 2 PF até o fim da cena.
  - **Conjunto Modular de Ferramentas**: cargas = atributo de Conjuração, recuperadas no descanso; Escudo (+2 Evasão até a
    próxima vez em foco), Contenção (Imobilizado) e Varredura, cada um com 1 carga e o próprio custo.
  - **Posicionamento Calculado** (1×/cena e de novo por 2 PF, Escondido), **Varredura de Análise de Campo** (Conjuração
    13 e 1 Esperança), **Matriz Magitecnológica** (2 Esperanças e 1 PF), **Malha Cognitiva** (PF escalável 1×/cena; o
    +1 em Conhecimento por PF é à mão), **Construto Autônomo** (2 PF; dano de Obstruir e Assediar), **Gerador de Força
    Gravitacional** (2 PF 1×/cena; +3 na Evasão dos aliados), **Singularidade Magitecnológica** (Conjuração 18).
  - **Vestimenta Adaptativa**: teste de reação com a Conjuração; redução de 1d10 no diálogo de redução de dano; Camuflado.
  - **Emissor Reativo**: resistência física e mágica no alvo; reflexo de 1d10 contra o atacante.
  - **Poder Arcano**: 3 Esperanças; o alvo rola Reação de Agilidade (13) e, se falhar, sofre 3d10 de dano mágico direto;
    esquemas de 2 PF (Contenção imobiliza).
  - **Toque da Inovação**: vale com 4 cartas da Inovação na mão; recupera PF igual à Proficiência 1× por descanso longo
    ("uma vez por dia", decisão Q14) e atenua o defeito de Engenhoca por 1 Esperança.
  - Teoria Aplicada, Estrutura Integrada, Teoria da Repetição, Risco Calculado, Recordação Cerebral (custo 3, o PDF),
    Fabricação Arcana, Libertação Mental e Grande Projeto: texto.

### Por dentro
- `content.js` monta vários domínios (lista `DOMINIOS`) e lê dos dados: Dificuldade do teste, teste de Reação do alvo
  (`save`), dano de dado fixo e direto, custo escalável e redução de dano (`damageReduction`).
- A sentinela de sessão virou genérica (chave e duração); Mapas Arcanos usa uma de descanso longo.
- Atributo `disabled` duplicado na aba Aqua (Artigos de Pesquisa) corrigido: com os dois juntos o botão não desligava.

### Para o mestre
- Depois de atualizar: rodar `buildPacks()` de novo (117 documentos). O domínio Inovação entra no Homebrew sozinho no
  primeiro `ready` do mestre.

### Revisão e teste
- Revisão do Farol: 96%. Corrigido: dois cliques rápidos em "Criar mapas" rolavam duas vezes (trava antes da rolagem).
- Teste no Foundry 14.369: ver `docs/verificacao/0.4.0.md`.

## [0.3.0] - 2026-12-11

Plano: `docs/plano-0.3.0.md`. Roteiro de conferência: `docs/verificacao/0.3.0.md`. Formas do sistema:
`docs/referencias/sistema-formatos.md` seções 11 e 12.

### Classe Arqueólogo (p. 10–11)
- Classe **Arqueólogo** (Códice + Sabedoria, Evasão 10, PV 6) com Afinidade Desenterrada (ação de 3 Esperanças; o efeito
  é narrativo), Avaliação Arcana (texto), Artigos de Pesquisa, os dois itens de classe, perguntas de origem e vínculos.
  Sugestões de criação marcadas como sugestão do módulo (atributos, Cajado Grande e Armadura de Couro do Mago oficial).
- **Caçador de Relíquias** (conjura com **Acuidade**, decisão 0.4): Especialista em Antiguidades e Ferramentas Expeditas
  (texto); Sábio do Relicário (ação de 1 Esperança; maximizar o dado fica no texto); Mestre de Armadilhas (teste de
  Reação de Agilidade, a mesa compara com a Dificuldade da armadilha); Busca Afortunada (ação que dá **2 Esperanças**,
  decisão 0.4); Fugitivo de Templos (ação de 1 PF; evitar o dano e mover ficam no texto).
- **Escriba Silvestre** (conjura com Conhecimento): Inscrição Rúnica, Línguas Antigas (1 PF, 1×/sessão), Escrita Viva,
  Proteção Rúnica (1 PF; a Vantagem no teste do outro fica no texto), Runas Superiores (Estrela soma
  **(Proficiência)d8**, decisão 0.4) e Reinscrição Rúnica.
- Arte da classe e das subclasses do módulo; ícones das habilidades da biblioteca do Foundry.

### Aba Aqua
- **Artigos de Pesquisa**: um artigo por patamar do personagem (1 a 4). Escrever o tema de um artigo novo é livre;
  trocar um tema já escrito vale uma vez por sessão e volta a valer na recarga de Sessão do mestre. A Vantagem nos
  testes relacionados fica com a mesa.
- **Runas**: liga e desliga as runas ativas. Limite 1; 2 com Escrita Viva; 3 com Runas Superiores, que também mostra Lua
  e Estrela. Runas diferentes. A troca é livre no bloco (o livro diz durante um descanso; a mesa controla).

### Runas
- **Fera**: Vantagem marcada sozinha no diálogo dos testes de Agilidade, Acuidade ou Força do Escriba (o jogador ainda
  pode desmarcar) e o texto aparece no tooltip de Vantagem. Manejo de Animais e runa em outra criatura (Escrita Viva)
  ficam com a mesa; a descrição da Inscrição Rúnica diz isso.
- **Elemental**: ação de 1 PF que arma +1d8 no dano do próximo ataque que acertar, com arma ou de magia (ação de ataque
  com teste de Conjuração); o bônus sai depois desse dano. Já armada, a ação é recusada sem cobrar PF. O dado entra com o
  tipo de dano do ataque; o "mágico" fica no texto (o sistema não dá tipo próprio a dado de bônus).
- **Natureza**: duas ações de cura de 1d4 (PV e PF), 1 PF cada.
- **Celestial**: ação de 1 PF; o refazer é o clique do sistema nos dados de Esperança e Medo da mensagem. O sistema não
  recalcula o sucesso da mensagem: a mesa confere.
- **Estrela**: ação de 1 PF que arma +(Proficiência)d8 no próximo teste de Conjuração (o número é o da Proficiência na
  hora de armar).
- **Lua**: texto.
- Ação de runa com a runa desligada é recusada com aviso.
- **Reinscrição Rúnica**: ação 1×/cena; depois dela, a runa ligada no bloco é a trocada e a próxima ação **dessa** runa
  abre com o custo de PF desmarcado. Sem troca, as ações de runa cobram normalmente; a Reinscrição não usada se perde no
  descanso (curto ou longo).

### Por dentro
- O bônus de um ataque só (Valsa de Balas e Runa Elemental) passou para `scripts/bonus-de-ataque.js`; a Valsa funciona
  como antes.
- `content.js` monta várias classes (lista `CLASSES`); pastas dos compêndios com uma subpasta por classe.

- `npm run check` recusa nome de arquivo fora de ASCII nas pastas da release (o zip do tar.exe do Windows corrompe
  acentos). Arte renomeada: `Cartografo.png` e `CacadorReliquiasCartas.jpg`.

### Para o mestre
- Depois de atualizar: rodar `buildPacks()` de novo (77 documentos).

### Revisão e teste
- Revisão do Farol: 87%, correções feitas (Elemental em ataque de magia, Reinscrição por runa, Elemental armada recusada,
  check recusa nome de arquivo fora de ASCII), reconferência 96%.
- Artes com acento renomeadas para ASCII (`Cartografo.png`, `CacadorReliquiasCartas.jpg`): o zip corrompia o nome.
- Teste no Foundry 14.369: ver `docs/verificacao/0.3.0.md`.

## [0.2.0] - 2026-12-11

Plano: `docs/plano-0.2.0.md` (decisões D1 a D4). Roteiro de conferência: `docs/verificacao/0.2.0.md`.

### Ficha Aqua
- A ficha de personagem passa a ser a **Ficha Aqua**: a do sistema com uma aba "Aqua" a mais. A do sistema continua
  disponível em Configurar Ficha. Se o mestre já tinha escolhido outra ficha padrão, a escolha dele vale.
- A aba mostra o Impulso sempre e os blocos do Pistoleiro (Carga Personalizada, Mira Paciente, Valsa de Balas) só para
  quem tem as habilidades.

### Impulso
- Campo Impulso na aba (desejo, ação presente e complicação).
- Compêndio novo **Aqua: Tabelas** com as Tabelas A, B e C do livro (d12). "Gerar opções" rola as três e mostra a
  frase no chat ("Quero… No momento,… Mas…").
- **Regra de Impulso**: escolha um dos 3 benefícios (1 Esperança, recuperar 1 PF, 1 Esperança para um aliado
  envolvido). O botão aplica, avisa no chat que o mestre decide se a decisão vale e fica desligado até a próxima sessão.
- **Impulso Resolvido** (regra opcional, desligada por padrão nas configurações do módulo): transforma o Impulso antigo
  numa Experiência +2 e limpa o campo. O id da Experiência vem de uma chave guardada no personagem, não é aleatório.
- Início da sessão: a recarga de Sessão do mestre (aba Daggerheart) também libera a Regra de Impulso. Só conta quando
  quem apaga o marcador é um mestre. Para isso cada
  personagem leva um marcador de sessão nos Efeitos. Vale só para personagens com token vinculado e com a expiração
  automática de efeitos ligada (limites do sistema).

### Pistoleiro
- **Carga Personalizada**: as fichas (e as da Carga Ampliada) também voltam no início da sessão e no descanso curto
  com a ação de intervalo nova "Recarregar Carga Personalizada". A ação entra uma vez nas configurações de Homebrew,
  ao lado das que o mestre já tiver; se o mestre apagar, ela não volta.
- **Brio e Glória**: crítico num ataque, ou adversário levado a 0 PV, mostra no chat o botão "Recuperar 1 PF (Brio e
  Glória)". Cada botão vale uma vez e só para quem controla o Pistoleiro. O caso dos 0 PV usa o resumo de dano do
  sistema (ligado por padrão) e só reconhece o adversário cujo token está na cena que quem aplica o dano está vendo.
- **Mira Paciente**: interruptor "Imóvel em foco". Ligado, qualquer teste de dualidade com Esperança = Medo − 1 vira
  Sucesso Crítico (o sistema mostra "Crítico Garantido"). Mover o token desliga; sair do foco sem mover é à mão.
- **Valsa de Balas**: botão que rola Agilidade e arma +2d8 de dano físico no próximo ataque. O próximo ataque consome
  o bônus, acerte ou erre: se errar, ele some logo depois da rolagem de ataque; se acertar, fica para o dano desse
  ataque e some depois dele (mesmo que o jogador desmarque o bônus no diálogo de dano).
- Brio e Glória e Valsa de Balas perdem a marcação `mecanica` (automatizados por inteiro). Carga Personalizada,
  Carga Ampliada e Mira Paciente continuam marcadas (efeitos dos disparos, Sangrar e o fim do foco ficam à mão).

### Condições
- Atordoado, Sangrando, Em Chamas, Camuflado, Invisível, Intimidado e Marcado por Tinta como status de token, com
  ícone e descrição do livro. Sem regra automática nesta versão.

### Para o mestre
- Depois de atualizar: voltar à tela de configuração (ou reiniciar o servidor) para o Foundry ler o compêndio novo, e
  rodar `buildPacks()` de novo. No teste, voltar ao setup e reabrir o mundo bastou.
- Diálogo da Regra de Impulso com largura fixa (abria ocupando a tela toda).

### Revisão e teste
- Revisão do Farol: 91% de conformidade; as 8 observações foram corrigidas ou registradas.
- Teste no Foundry 14.369 com Daggerheart 2.12.4: ver o resultado em `docs/verificacao/0.2.0.md`.

## [0.1.0] - 2026-12-11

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
