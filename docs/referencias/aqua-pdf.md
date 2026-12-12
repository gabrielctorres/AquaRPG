# Aqua RPG (Codex Aqua v5): leitura e classificação (Fase 0)

Fonte: `Codex-Aqua-v5.pdf` (37 páginas PDF, gerado em Typst; "Livro I, Versão 5"). Lido inteiro em
2026-12-11. Páginas citadas como **p. livro** (número impresso no rodapé); a página do PDF é a do
livro + 2. Sistema conferido: **daggerheart 2.12.4** instalado (Foundry 14.364–14.369), ver
`docs/referencias/daggerheart-sistema.md`.

## Resumo do que o PDF traz (e do que não traz)

| Traz | Quantidade |
|---|---|
| Classes novas (Artífice, Arqueólogo, Cartógrafo, Pistoleiro) | 4 classes, 8 subclasses |
| Domínios novos (Engenho, Flagelo, Inovação) | 3 domínios, **63 cartas** (21 cada, níveis 1–10) |
| Domínios oficiais usados pelas classes | Códice, Sabedoria, Valor, "Falange" (ver Q3) |
| Ancestralidades | Mer, Nous, Brinquedos, Rati, Trog + regra de Ancestralidades Mistas |
| Comunidades | Além do Véu, Cria de Piratas |
| Mecânica nova central | **Impulso** (3 tabelas d12 + Regra de Impulso + 2 regras opcionais) |
| Texto de cenário | Intro, Mundo, Quatro Reinos, Grupos, Cronologia, Símbolos |

**Não traz:** armas (nem as armas de fogo citadas na p. 04), armaduras, itens, consumíveis,
adversários, ambientes, sugestões de criação por classe (atributos, equipamento, cartas). Isso afeta
a "fatia jogável" da Fase 1 (ver Q4).

---

## 0.1 Glossário de equivalência

Termos do sistema em inglês (como estão no código) e, quando há, o nome da tradução oficial.
**✗** = sem equivalente no sistema.

### Recursos, testes e estados

| Termo do PDF | Conceito no sistema | Obs. |
|---|---|---|
| Pontos de Fadiga (PF) | Stress (`stress`) | O PDF usa "PF" e "Pontos de Fadiga" |
| Pontos de Vida (PV) | Hit Points (`hitPoints`) | |
| Pontos de Armadura (PA) / PA temporário | Armor Slots / armor | "temporário" ✗ (não há PA temporário nativo) |
| Esperança / Medo | Hope / Fear | |
| Dados de Dualidade | Duality Dice | |
| Sucesso com Esperança / com Medo / Sucesso Crítico | withHope / withFear / critical | |
| Teste de Reação | Reaction roll | |
| Ataque de reação | ✗ | O sistema não tem "ataque de reação" como passo próprio; é um ataque fora do foco |
| Agilidade, Força, Acuidade, Instinto, Presença, Conhecimento | agility, strength, finesse, instinct, presence, knowledge | |
| **Astúcia** (runa Fera, p. 11) | finesse (Acuidade) | Decidido (Q6); o original diz "Agility, Finesse, or Strength" |
| Atributo de Conjuração / teste de Conjuração | Spellcast trait / Spellcast roll | |
| Proficiência | Proficiency | |
| Dificuldade | Difficulty | |
| Evasão | Evasion | |
| Limiar Grave / gravidade do dano | Severe threshold / damage severity | |
| Dano físico / mágico / direto | physical / magical / direct | |
| Resistência (a dano) | resistance | |
| Vantagem / Desvantagem | advantage / disadvantage | |
| Patamar (de personagem) | Tier | |
| Patamar / incremento / nível (de distância) | range band (passo de alcance) | Mesma palavra "patamar" com dois sentidos |
| Corpo a Corpo, Muito Próximo, Próximo, Distante, Muito Distante | melee, veryClose, close, far, veryFar | |
| Foco / "em foco" / "passar o foco" | Spotlight | |
| Rodada do mestre | GM turn | |
| Descanso Curto / Longo | shortRest / longRest | |
| Movimento de repouso / ação de intervalo | downtime move | O PDF usa os dois nomes |
| Contagem (regressiva) de progresso / relógio de progresso | Countdown (progress) | Nativo |
| Ajudar um Aliado | Help an Ally | |
| Punhados de ouro | handfuls of gold | |
| Experiência (+2) | Experience | |
| Vulnerável | condição `vulnerable` | Nativa |
| Imobilizado | condição `restrained` | Nativa |
| Oculto / Escondido | condição `hidden` | Nativa |
| Camuflado | Cloaked (texto de cartas oficiais) | ✗ como condição do sistema |
| Invisível | ✗ | |
| Atordoado | ✗ | Velocidade do Impacto (Flagelo 7) define na própria carta |
| Em Chamas | ✗ no sistema; definido no Livro Básico (Lodo Vermelho, "Incendiar", p. 214) | Dura até um teste de Acuidade (14); 1d4 mágico a cada teste do alvo. Esquentado usa 2d6 (Q11) |
| Sangrar / Sangrando | ✗ | Definido em Carga Ampliada (Atirador de Elite) |
| Marcado por Tinta | ✗ | Definido em Rastro de Tinta (Corredor de Linhas Ley) |
| Intimidado | ✗ | Arma Lendária (Engenho 10) |
| Terreno Difícil | ✗ (sem regra mecânica no sistema) | |
| Líder, Solo, Brutamontes (tipos de adversário) | leader, solo, bruiser | |
| Elite, Minichefe | ✗ | Só em Arma Lendária, como medida de poder |

### Personagem e cartas

| Termo do PDF | Conceito no sistema | Obs. |
|---|---|---|
| Classe / Subclasse | `class` / `subclass` | |
| Esperança (movimento de classe, 3 Esperanças) | Hope Feature | |
| Recursos de classe | Class Features | |
| Itens de classe | class items | |
| Habilidades fundamentais / de especialização / de maestria | Foundation / Specialization / Mastery | |
| Perguntas de origem / Vínculos | Background questions / Connections | |
| Herança (ancestralidade + comunidade) | Heritage (`ancestry` + `community`) | |
| Ancestralidade / habilidade de ancestralidade | `ancestry` / feature de ancestralidade | |
| Comunidade / característica de comunidade | `community` / feature de comunidade | |
| Ancestralidades Mistas | Mixed Ancestry (regra do livro básico) | Q18 |
| Domínio / Carta de domínio | domain / `domainCard` | |
| Mão (até 5 cartas) / Reserva | loadout / vault | |
| Custo de troca | `recallCost` | |
| Talento / Feitiço | `type: ability` / `type: spell` | |
| **Engenhoca** / **Manuscrito** (subtipos da Inovação) | ✗ | `cardTypes` só tem ability, spell, grimoire |
| Marcadores / fichas numa carta | resource do item (`system.resource`, tipo `simple`) | Nativo, com `recovery` |
| "Toque do X" (4+ cartas do domínio na mão) | cartas "*-Touched* " oficiais (`domainTouched`) | Nativo |
| "Esta carta não conta para o limite de 5" | `loadoutIgnore` | Nativo |
| Uma vez por cena / sessão / descanso / descanso longo | recovery `scene` / `session` / `shortRest` / `longRest` | Nativo |
| **Uma vez por dia** / "no início do dia" | ✗ | Não existe recuperação por dia (Q14) |
| Códice | Codex | |
| Sabedoria | Sage | |
| Valor | Valor | |
| **Falange** | **Bone** | Confirmado no Livro Básico pt-BR: o Guerreiro é "Lâmina e Falange" (= Blade + Bone) |
| Engenho, Flagelo, Inovação | ✗ (domínios novos) | Entram como domínios de Homebrew |
| **Impulso** | ✗ | Mecânica nova |
| Essência Condensada, Cristal Potencializador, fichas de Carga Personalizada, Mapas Arcanos, Torretas, Runas, Artigos de Pesquisa, marcadores de Estratagema | ✗ | Recursos novos (cat. C) |

---

## 0.2 Inventário classificado

Categorias: **A** conteúdo · **B** automação nativa · **C** mecânica nova · **D** substituição ·
**E** julgamento do mestre · **F** texto puro. Quando uma regra tem uma parte automatizável e outra
que depende do mestre, a categoria é a da parte que vira código, e a coluna "Obs." diz o que fica
como texto. "Modelo oficial" = automação do SRD do sistema que serve de molde ("nenhum" quando não
há). Modelos marcados **(a conferir)** foram achados no pack do SRD por nome, mas o JSON da ação
será lido na Fase 1 antes de copiar.

Riscos: **baixo** (só dados), **médio** (ação ou efeito com fórmula/condição), **alto** (precisa
interceptar rolagem, custo ou dano do sistema).

### Cap. 1 e 4: cenário (F)

| # | Elemento | p. | Cat. | Vira |
|---|---|---|---|---|
| F1 | Boas-vindas, O que é cenário/sistema, Aqua e Daggerheart, Como usar, Cânone | 01 | F | Diário "Introdução", 1 página por seção |
| F2 | Fundamentos de Aqua (Tom, Por que o mundo acabou, Diferenças, Magia e Tecnologia, Espíritos e o Véu, Política, Navegações) | 01–02 | F | Diário |
| F3 | O Mundo: Insula, O Mar e a Liberdade, Além do Véu | 02–03 | F | Diário |
| F4 | Os Quatro Reinos (Aurion, Anões, Tribos Élficas, Povo Abissal) | 03 | F | Diário |
| F5 | Grupos (G.R.U., Olheiros, Aventureiros, Caçadores, Revolucionários) | 03 | F | Diário |
| F6 | Cronologia dos Reinos Unidos (Era Perdida → Martelos e Fungos, 99 DG) | 28 | F | Diário |
| F7 | Símbolos dos reinos e grupos | 29 | F | Diário (com as imagens de `assets/`) |
| F8 | Introdução de Criação de Personagem, Passos 1–9 | 04 | F | Diário. O Passo 5 diz que armas de fogo existem, mas não dá estatística (Q4) |
| F9 | Introdução de Domínios, Círculo dos Domínios, Como ler cartas | 05 | F | Diário (a regra de Engenhoca e Manuscrito está em C1/C2) |
| F10 | Introdução de Classes, Ancestralidades, Comunidades; textos de ambientação de cada povo, classe e comunidade | 06, 16–25 | F | Descrição dos itens + diário |
| F11 | Perguntas de origem e de vínculo das 4 classes | 09, 11, 13, 15 | A | Campo `backgroundQuestions`/`connections` da classe (o sistema tem esses campos, a conferir) |

### Mecânicas centrais (C)

| # | Regra | p. | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|---|
| C1 | **Engenhocas**: 1º uso grátis; usos seguintes em outro momento em foco pedem teste de Acuidade (12); crítico dá +1 Esperança ou recupera +1 PF; falha com Medo: marca 1 PF e a Engenhoca fica inutilizada até o descanso | 05, 33 | C | nenhum | alto | Flag no item (`subtipo: engenhoca`, `usosNoFoco`, `defeito`). Botão de teste na carta. Q8 |
| C2 | **Manuscritos**: ao conjurar por um Manuscrito, gaste Esperança ou 1 PF para acrescentar um "esquema" | 05, 33 | C | nenhum | médio | Cada carta já põe preço nos próprios esquemas (Q9) |
| C3 | **Impulso**: campo de texto do personagem (desejo + ação presente + complicação) | 04, 26 | C | nenhum | baixo | `flags.<modulo>.impulso` |
| C4 | **Tabelas A, B, C de Impulso** (d12 cada) | 26 | A | RollTable do SRD (`rolltables`) | baixo | 3 RollTables + botão "gerar 3 opções" |
| C5 | **Regra de Impulso**: 1×/sessão, decisão importante → escolha 1: +1 Esperança, recupera 1 PF, ou aliado envolvido +1 Esperança | 27 | C + E | nenhum | médio | O mestre decide se a decisão vale; o botão só aplica o benefício e marca "usado nesta sessão" |
| C6 | Regra opcional **Impulso Resolvido**: novo Impulso; o antigo pode virar Experiência +2 | 27 | E | — | baixo | Botão opcional que cria a Experiência; setting liga/desliga |
| C7 | Regra opcional **Travessias**: contagem de progresso de 6; sucesso c/ Esperança +2, c/ Medo +1 e complicação, falha 0 | 27 | B | Countdown nativo | baixo | Texto + macro/botão que cria a contagem |

### Classe Artífice (p. 08–09) · Evasão 11 · PV 5 · Códice + Engenho

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| AR1 | Item de classe: invenção defeituosa; desenho técnico | A | — | baixo | 2 itens `loot` |
| AR2 | Esperança **Maquinações Engenhosas**: 3 Esperança → 2 Cristais Potencializadores; cristal = 1 Esperança ou 1 PF e substitui esse custo em habilidade de classe, subclasse ou carta, sua ou de aliado; gastou ≥1 cristal → Vantagem no teste | C | nenhum | **alto** | Recurso novo do ator. Substituir custo de ação de outro personagem exige hook `preUseAction` |
| AR3 | **Quebra-Cabeças**: Vantagem para compreender/operar/reparar/sabotar mecanismos | E | — | baixo | Texto |
| AR4 | **Condensação de Mana**: sucesso c/ Esperança em teste de Conjuração cria 1 Essência (máx. = Conhecimento; some no fim da sessão). Gaste para: PA temporário (1 por alvo; mestre remove com 1 Medo); derrubar/empurrar; +Patamar×d4 em dano mágico | C | nenhum | **alto** | Recurso novo + hook pós-rolagem para gerar. Os 3 usos viram ações |
| AA1 | Artilheiro Arcano · Conjuração: Conhecimento | A | — | baixo | |
| AA2 | **Protótipo Arcano**: arma principal física passa a dano mágico e ataca com Conjuração; trocar no descanso; 1 Esperança ou 1 Essência para Ricochete / Criar Oportunidade / Perfurar / Causar Dor | B + C | nenhum | médio | A troca de dano/atributo é edição da arma por Active Effect. As 4 opções são ações com custo; "pagar com Essência" depende de AR4 |
| AA3 | **Módulo de Instalação** (efeito simplificado combinado com o mestre) | E | — | — | Texto |
| AA4 | **Magnum Opus**: no ataque com o Protótipo, Esperança = Medo + 1 → Sucesso Crítico; dano crítico gera Cristal | C | nenhum | **alto** | Muda a regra de crítico: hook na rolagem de dualidade |
| AM1 | Mecanarquista · Conjuração: Conhecimento | A | — | baixo | |
| AM2 | **Torretas Arcanas**: ação, 1 Essência ou 1 Esperança instala torreta; máx. = Conhecimento; +1d4 por torreta Próxima ao alvo; mestre destrói com 1 Medo ou golpe | C | nenhum | médio | Contador de torretas no ator + botão "somar Nd4". Posição fica com o mestre (E) |
| AM3 | **Salva Sincronizada**: marque PF = nº de torretas; alcance Distante; torretas inativas até o fim da próxima rodada do mestre | C | nenhum | médio | |
| AM4 | **Construir Identidade**: ataque com torreta que elimina gera Cristal; cristal dá identidade (3 PV, limiares do Artífice); 5 identidades (Esquentado, Espinhoso, Zoiudo, Rabugento, Irritante) | C | ação `summon` (a conferir) | **alto** | Q12 (Rabugento sem alcance; Irritante sem dano) e Q11 (Em Chamas) |

### Classe Arqueólogo (p. 10–11) · Evasão 10 · PV 6 · Códice + Sabedoria

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| AQ1 | Itens de classe (anotações, mapas, pincéis, cinzéis…) | A | — | baixo | |
| AQ2 | Esperança **Afinidade Desenterrada** (3 Esperança; fera/planta/elemental vira aliado até o descanso) | B + E | Hope Feature com custo | baixo | Ação com custo 3 Esperança; o efeito é narrativo |
| AQ3 | **Avaliação Arcana** (Vantagem p/ investigar objeto desconhecido; identificar grátis no descanso) | E | — | baixo | Texto |
| AQ4 | **Artigos de Pesquisa**: 1 por patamar (1–4), tema curto, Vantagem em testes relacionados, trocar 1 tema por sessão | C + E | nenhum | baixo | Lista de textos em flag. A Vantagem fica com o mestre |
| CR1 | Caçador de Relíquias · Conjuração: Instinto | A | — | baixo | |
| CR2 | **Especialista em Antiguidades**, **Ferramentas Expeditas** | E | — | baixo | Texto |
| CR3 | **Sábio do Relicário**: 1 Esperança para maximizar um dado de efeito/dano de objeto identificado | B + E | — | médio | Texto; sem como saber se o objeto foi "identificado por você" |
| CR4 | **Mestre de Armadilhas**: teste de Reação de Agilidade contra a Dificuldade da armadilha | B + E | ação de reação | baixo | |
| CR5 | **Busca Afortunada**: +1 Esperança ao descobrir algo; Vantagem em Presença p/ negociar | B + E | — | baixo | Ação que dá **2 Esperança** (decisão 0.4); a Vantagem em Presença fica no texto |
| CR6 | **Fugitivo de Templos**: em vez de marcar PV por armadilha/perigo ambiental, marque 1 PF e mova | B + E | — | médio | O sistema não marca a origem do dano como "armadilha" |
| ES1 | Escriba Silvestre · Conjuração: Conhecimento | A | — | baixo | |
| ES2 | **Inscrição Rúnica**: 1 runa ativa (Fera, Elemental, Natureza, Celestial) | B + C | nenhum | médio | Runas ativas no bloco da aba (limite 1/2/3). Fera: Vantagem por hook em Agi/Acu/For, inclusive ataques (0.4). Elemental: +1d8 no ataque com arma ou magia. Natureza: 2 ações de cura 1d4. Celestial: 1 PF + clique oficial no dado. Q6 (Astúcia) |
| ES3 | **Línguas Antigas** | B + E | — | baixo | Texto |
| ES4 | **Escrita Viva**: 2 runas; runa em qualquer criatura; pensamentos a Distante | C | — | médio | Limite de runas 1→2→3 |
| ES5 | **Proteção Rúnica**: 1 PF para dar Vantagem num teste de Reação de criatura com runa | B + E | — | médio | |
| ES6 | **Runas Superiores**: 3 runas; Lua (Conjuração não tira Oculto), Estrela (1 PF: +1d8 no teste de Conjuração) | B + C + E | — | médio | |
| ES7 | **Reinscrição Rúnica**: 1×/cena trocar runa em foco e ativar sem PF | B + C | — | médio | Ação 1×/cena; a próxima ação da runa trocada sai sem o PF (hook); o descanso limpa |

### Classe Cartógrafo (p. 12–13) · Evasão 9 · PV 6 · Valor + Inovação

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| CA1 | Itens de classe (estojo, bússolas magitécnicas, giz…) | A | — | baixo | |
| CA2 | Esperança **Deslocamento Coordenado**: 3 Esperança; teleporta você ou aliado com Mapa para Próximo de outro portador | B + E | — | baixo | Ação com custo; o movimento é do mestre/jogador no mapa |
| CA3 | **Mapas Arcanos**: no início do dia, 1d4 + Conjuração mapas; portadores se localizam; magia sem linha de visão | C | nenhum | médio | Contador + lista de portadores em flag. "Início do dia": Q14 |
| CL1 | Corredor de Linhas Ley · Conjuração: Acuidade | A | — | baixo | |
| CL2 | **Vetor de Emboscada**, **Deslize Ley**, **Trânsito Vinculado** | E | — | baixo | Texto ligado a CA2 |
| CL3 | **Rastro de Tinta**: ao acertar, Reação (13) ou Marcado por Tinta (não fica Oculto/Camuflado/Invisível) | C | nenhum | médio | Condição nova "Marcado por Tinta" |
| CL4 | **Cascata de Tinta** (adversários Próximos do destino: Reação 13) | B + C | — | médio | |
| CL5 | **Salvaguarda Ley**: portador que marcaria o último PV; outro portador marca até 3 PV, o caído recupera isso e é teleportado | C | nenhum | **alto** | Troca PV entre dois atores; sensível |
| CM1 | Construtor de Mundos · Conjuração: Conhecimento | A | — | baixo | |
| CM2 | **Cartografia Viva** (portadores ignoram Terreno Difícil) | E | — | baixo | |
| CM3 | **Redesenho Topográfico** (1d6 + Conjuração zonas de 1,5 m = Terreno Difícil) | B + E | — | baixo | Botão que rola a quantidade; zonas são do mestre |
| CM4 | **Terreno Hostil**, **Coordenadas Ancoradas**, **Redesenho Zonal**, **Redesenho Maior** (1d12) | E | — | baixo | Texto; Redesenho Maior troca o dado de CM3 |

### Classe Pistoleiro (p. 14–15) · Evasão 13 · PV 4 · Falange + Flagelo

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| PI1 | Item de classe: monóculo com mira de ferro **ou** ferramentas de Pensador | A | — | baixo | |
| PI2 | Esperança **Superioridade Tática**: adversários Próximos visíveis marcam 1 PF e ficam Vulneráveis; não se aproximam até buscar cobertura ou você estar em foco de novo | B + E | Hope Feature com dano de Stress + efeito | médio | Custo não está escrito (Q34) |
| PI3 | **Brio e Glória**: crítico em ataque recupera +1 PF; reduzir adversário a 0 PV recupera 1 PF | C | nenhum | médio | Hook pós-ataque |
| PI4 | **Carga Personalizada**: 3 fichas por sessão; gaste 1 no ataque: Alto Calibre (+1d8), Cano Longo (+1 alcance), Força Concussiva (empurra); recupera no descanso longo, ou no curto com ação de intervalo | B + C | resource de feature (nativo) | **alto** | Duas regras de recarga (Q10). Cano Longo mexe no alcance da arma |
| DU1 | **Descarregar o Tambor**: ao acertar, 1 PF para 2º ataque com Desvantagem; se errar, continua em foco | B | ataque com custo | médio | |
| DU2 | **Reflexos à Queima-Roupa**: Vantagem em Corpo a Corpo com arma de distância; 1 PF ataque de reação com a secundária | B + E | — | médio | |
| DU3 | **Valsa de Balas**: teste de Agilidade para mover em foco → próximo ataque +2d8 | C | — | médio | Estado "carregado" em flag |
| AE1 | **Mira Paciente**: sem mover desde o último foco, crítico quando Esperança = Medo − 1 | C | nenhum | **alto** | Q15 |
| AE2 | **Carga Ampliada**: +3 fichas; munições Tiro Serrilhado (Sangrar) e Traçante (−1 Dificuldade do alvo) | B + C | — | **alto** | Condição nova "Sangrando" |
| AE3 | **Tiro Perfeito**: fichas causam +1d8 físico qualquer que seja o tipo; 0 PV em Líder/Solo/Brutamontes recupera 1d4 fichas | C | — | médio | |

### Ancestralidades (p. 16–22)

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| AN1 | Mer · **Habitante do Oceano** (respirar e mover debaixo d'água; visão no escuro do mar) | A | Amphibious, Ribbet (a conferir) | baixo | Texto do PDF; a 2ª frase não existe no oficial |
| AN2 | Mer · **Linguagem das Ondas** | E | — | baixo | |
| AN3 | Nous · **Glamour**: em teste de Acuidade para passar despercebido, 1 PF → Vantagem | B | — | baixo | Ação com custo 1 PF |
| AN4 | Nous · **Eco do Véu** (1×/descanso, pergunta ao mestre) | E | — | baixo | Usos 1/descanso |
| AN5 | Brinquedos · **Costuras Vivas**: 1×/descanso, ao sofrer dano **físico**, 1 PF → marque 1 PV a menos (mín. 0) | B + C | Scales, Drakona (a conferir) | médio | Mesma forma de Escamas, com limite de uso e tipo de dano |
| AN6 | Brinquedos · **Feito com Carinho**: 1×/sessão, Ajudar um Aliado sem gastar Esperança | C | — | médio | Mexe no custo da ajuda do sistema |
| AN7 | Rati · **Espremido** (1 PF para passar por espaços estreitos) | B + E | — | baixo | |
| AN8 | Rati · **Sentidos Aguçados** (Vantagem em Conhecimento para investigar usando todos os sentidos) | E | — | baixo | |
| AN9 | Trog · **Escamas**: ao sofrer dano Grave, 1 PF → marque 1 PV a menos | B | Scales, Drakona (a conferir) | baixo | Copiar a automação oficial |
| AN10 | Trog · **Mandíbulas**: 1 PF, arma corpo a corpo de Instinto, d12 físico com Proficiência; sucesso c/ Esperança → Imobilizado | B | ataque natural de ancestralidade (a conferir) | médio | Q5 (Trog entra?) |
| AN11 | **Ancestralidades Mistas** (1ª habilidade de uma + 2ª da outra; 3 exemplos) | F | regra do livro básico | baixo | Q18 |

### Comunidades (p. 23–25)

| # | Elemento | Cat. | Modelo oficial | Risco | Obs. |
|---|---|---|---|---|---|
| CO1 | Além do Véu · **Sobrenatural**: 1×/descanso, 2 Esperança, +1d6+1 de Evasão contra um ataque | B + C | nenhum exato | médio | Bônus de Evasão só contra 1 ataque: efeito temporário |
| CO2 | Cria de Piratas · **Sem Deuses, Sem Mestres** (Vantagem contextual) | E | — | baixo | Texto |
| CO3 | Adjetivos das comunidades (6 cada, rolar 1d6) | A | — | baixo | Texto (poderia virar RollTable) |

### Domínio Flagelo (p. 30–31): 21 cartas

| Carta | Nív. | Tipo | Troca | Cat. | Risco | Obs. |
|---|---|---|---|---|---|---|
| Golpe Imobilizante | 1 | Talento | 1 | B | baixo | 1 PF no acerto à distância → Imobilizado |
| À Espera da Abertura | 1 | Talento | 0 | E | baixo | Gatilho de ataque de reação |
| Tiro de Advertência | 1 | Talento | 1 | B | baixo | 1 Esperança → Vantagem para intimidar |
| Retirada Calculada | 2 | Talento | 1 | B | baixo | 1 PF, Reação de Agilidade (12) |
| Fraqueza Estrutural | 2 | Talento | 1 | B + E | baixo | Teste Conh./Inst. (12); +1d10 no ponto fraco |
| Reflexo Preditivo | 3 | Talento | 2 | B + C | médio | 1 Esperança marca o adversário; próximo ataque aliado com Vantagem |
| Rasgando o Horizonte | 3 | Talento | 3 | C | **alto** | +1 patamar no alcance de todas as armas à distância; +1d6 no alcance máximo novo |
| Postura Impassível | 4 | Talento | 2 | E | baixo | |
| Técnica do Ricochete | 4 | Talento | 2 | B | baixo | 1 PF, ataque +1d8 |
| Trajetória Impecável | 5 | Talento | 3 | C | **alto** | Troca a Esperança ganha por empurrar |
| Vigiar a Linha | 5 | Talento | 2 | B + E | médio | 1 Esperança; 2 ataques de reação; alvo marca 2 PF ou para |
| Foco Implacável | 6 | Talento | 2 | C | médio | Medo no ataque: 3 PF para não passar o foco |
| Geometria Perfeita | 6 | Talento | 1 | E + B | baixo | Colisão: ambos marcam 2 PF |
| Toque do Flagelo | 7 | Talento | 2 | B + C | médio | Molde: cartas *-Touched* oficiais. +2 em Reação (B); 6ª carta na mão (C) |
| Velocidade do Impacto | 7 | Talento | 1 | C | médio | +1d6 e Atordoado (condição nova) |
| Fluxo da Batalha | 8 | Talento | 2 | B | baixo | Reação com sucesso → +1 Esperança ou −1 PF |
| Impacto Destruidor | 8 | Talento | 3 | B | médio | 1×/sessão, 2 Esperança, −2 Dificuldade do adversário |
| Postura de Mira Infalível | 9 | Talento | 3 | C | **alto** | Crítico com Esperança = Medo + 1 até o fim do encontro; carta vai à reserva |
| Troca Tática | 9 | Talento | 3 | B + E | baixo | Reação de Agilidade (18) |
| Estratagema do Grão-Mestre | 10 | Talento | 3 | B | baixo | 3 marcadores por sessão (resource `session`) |
| Âncora Tática | 10 | Talento | 3 | B + E | baixo | +2 Evasão com aliado Muito Próximo (efeito liga/desliga) |

### Domínio Engenho (p. 31–33): 21 cartas

| Carta | Nív. | Tipo | Troca | Cat. | Risco | Obs. |
|---|---|---|---|---|---|---|
| Dispositivo Irritante | 1 | Talento | 1 | C | **alto** | 2 PF; dano pela metade; dispositivo fica até o mestre gastar 2 Medo |
| Mão na Massa | 1 | Talento | 0 | B + E | baixo | d6 ≥ 5: −1 na contagem |
| Núcleo de Mana | 1 | Feitiço | 0 | B | médio | Marcadores = Conjuração (mín. 1), 1×/descanso; +2 num teste; detonar Nd6 |
| Armadilha Portátil | 2 | Feitiço | 0 | B | baixo | 2 Esperança, 2d8+3 físico, Imobilizado |
| Perito em Materiais | 2 | Talento | 1 | B + E | baixo | 1 Esperança, d6 ≥ 5 |
| Modificações | 3 | Talento | 1 | B | médio | Marcadores = Conhecimento; Extensor / Amplificador / Regulador; perdem-se no fim da sessão |
| Pulso-Repulso | 3 | Feitiço | 0 | B + C | médio | Perde 1 marcador a cada teste do alvo |
| Imitação Improvisada | 4 | Talento | 2 | E | baixo | |
| Morteiro | 4 | Talento | 1 | B | médio | 2 PF; ataque de Acuidade; "d8+12 com sua Proficiência" (Q21) |
| Configuração Defensiva | 5 | Feitiço | 1 | B + C | médio | Escudos = Conjuração; +2 Evasão, imune a Vulnerável; perde escudos por gravidade+1 |
| Torre Dirigível | 5 | Talento | 1 | B + E | baixo | 3 Esperança; contagem de 4 ou 6 |
| Campo Minado | 6 | Talento | 1 | B | baixo | 2 PF; 1d6+2; +1 Esperança: 1d10+8; ativações = Conhecimento |
| Sob Medida | 6 | Talento | 0 | E + C | baixo | Limite de modificações = Conhecimento |
| Dom do Engenho | 7 | Feitiço | 2 | B + C | médio | Molde *-Touched*: +1 Conhecimento; 3 Esperança recarrega uma carta |
| Orbe Sobrecarregado | 7 | Feitiço | 2 | B + C | médio | Conjuração (15); 1 Esperança + 1 marcador: 2d8+6 mágico em área; perde marcador sem uso |
| Carona Aérea | 8 | Talento | 3 | B + E | baixo | 1×/descanso longo, 5 Esperança; contagem de 8 |
| Obsolescência Programada | 8 | Feitiço | 2 | C | **alto** | Dano = (marcadores + Esperança + PF gastos) × d8; +2d8+4 |
| Grande Ajudante | 9 | Talento | 2 | B | médio | 3 Esperança; marcadores = Conhecimento são os PV dele; 3 ataques |
| Inspetor de Qualidade | 9 | Talento | 0 | E | baixo | |
| Laser Orbital | 10 | Feitiço | 3 | B + C | médio | Conjuração (18); 3d10+8 mágico, Reação (18) metade; melhorias |
| Arma Lendária | 10 | Talento | 0 | C | **alto** | Arma: +1 Proficiência e dado sobe um passo, para sempre; não conta para a mão (`loadoutIgnore`) e não vai à reserva |

### Domínio Inovação (p. 33–35): 21 cartas

| Carta | Nív. | Tipo | Subtipo | Troca | Cat. | Risco | Obs. |
|---|---|---|---|---|---|---|---|
| Teoria Aplicada | 1 | Talento | Manuscrito | 2 | C | **alto** | 1 Esperança: refaz um dado; esquemas (Algoritmo de Segurança = E) |
| Aprimoramento Magitecnológico | 1 | Feitiço | — | 1 | B | baixo | 1 PF: +2 em Agi./Acu./Conh. até o fim do próximo turno do alvo; +1 PF: até o fim da cena |
| Conjunto Modular de Ferramentas | 1 | Talento | Engenhoca | 0 | B + C | médio | Cargas = Conjuração; módulos Escudo, Contenção, Varredura |
| Posicionamento Calculado | 2 | Talento | — | 1 | B + E | baixo | 1×/cena; Escondido; 2 PF para repetir |
| Varredura de Análise de Campo | 2 | Feitiço | Manuscrito | 2 | B + E | baixo | Conjuração (13); 1 Esperança; 2 dos 3 esquemas |
| Vestimenta Adaptativa | 3 | Talento | Engenhoca | 0 | B + C | médio | Reação com Conjuração vs Dificuldade; −1d10 dano / empurrar / Camuflado |
| Matriz Magitecnológica | 3 | Feitiço | — | 2 | B + E | baixo | 2 Esperança + 1 PF; 3 aprimoramentos |
| Malha Cognitiva | 4 | Talento | Manuscrito | 2 | B + C | médio | N PF → +N Conhecimento até o descanso; 2 Esperança: 1 de 3 esquemas |
| Estrutura Integrada | 4 | Talento | — | 2 | C | **alto** | 3 PF: −1 em todo custo de PF das cartas da mão na cena |
| Emissor Reativo | 5 | Talento | Engenhoca | 0 | B | médio | Resistência / Desvantagem / refletir 1d10 |
| Teoria da Repetição | 5 | Talento | Manuscrito | 2 | C | **alto** | +1d8 em habilidade usada mais de 1× na cena; 3 esquemas |
| Construto Autônomo | 6 | Talento | — | 0 | B + C | médio | 2 PF; construto com 6 PF; 3 funções |
| Risco Calculado | 6 | Talento | — | 1 | C | **alto** | Declarado antes da rolagem; resultado muda conforme sucesso ou falha |
| Recordação Cerebral | 7 | Talento | Manuscrito | 3 | C | médio | Usa carta da reserva sem custo de troca |
| Toque da Inovação | 7 | Talento | — | 2 | B + C | médio | Molde *-Touched*; "uma vez por dia" (Q14) |
| Poder Arcano | 8 | Talento | Manuscrito | 2 | B | médio | 3 Esperança; Reação de Agilidade (13); 3d10 direto; 2 PF por esquema |
| Gerador de Força Gravitacional | 8 | Talento | — | 0 | B + E | baixo | 1×/cena, 2 PF; aura com 2 dos 4 efeitos |
| Fabricação Arcana | 9 | Feitiço | — | 1 | E | baixo | Conjuração (17) |
| Libertação Mental | 9 | Feitiço | — | 4 | C | **alto** | Conjuração (17); Vantagem em 3 atributos; ignora custo de PF da 1ª carta da Inovação por rodada |
| Grande Projeto | 10 | Feitiço | Manuscrito | 4 | C | **alto** | Duas cartas da Inovação como uma ação, sem custo |
| Singularidade Magitecnológica | 10 | Feitiço | Engenhoca | 4 | B + E | médio | Conjuração (18); 3 efeitos |

### Configuração (A)

| # | Elemento | Cat. | Obs. |
|---|---|---|---|
| CF1 | Registrar Engenho, Flagelo, Inovação como domínios | A | Pelo setting de Homebrew do sistema (`daggerheart.Homebrew`, campo `domains`), como o Edgeheart faz. Ícones em `assets/dominios/` |
| CF2 | Subtipo Engenhoca/Manuscrito das cartas | C | Proposta: manter `type` = Talento/Feitiço (como o PDF imprime) e guardar o subtipo em flag. Não mexer em `CONFIG.DH.DOMAIN.cardTypes` |

---

## Regras mais sensíveis a bug (texto exato do PDF)

1. **Engenhocas** (p. 05): "O primeiro uso é gratuito. Para continuar usando a mesma Engenhoca em
   vários momentos em foco, faça um teste de Acuidade (12). Com sucesso, continue sem consequências;
   em um sucesso crítico, ganhe 1 Esperança adicional ou recupere 1 Ponto de Fadiga adicional. Em
   uma falha com Medo, a Engenhoca apresenta um defeito: marque 1 Ponto de Fadiga e ela fica
   inutilizável até seu próximo descanso."
2. **Manuscritos** (p. 05): "Ao conjurar por meio de um Manuscrito um conceito mágico ou teórico que
   domine, você pode gastar Esperança ou marcar 1 Ponto de Fadiga para acrescentar um esquema
   aprimorado à conjuração."
3. **Maquinações Engenhosas** (p. 08): "Gaste 3 Esperanças para criar 2 Cristais Potencializadores.
   Cada cristal equivale a 1 Esperança ou 1 Ponto de Fadiga e pode substituir esse custo em uma
   habilidade de classe, subclasse ou carta de domínio, sua ou de um aliado. Quando gastar ao menos
   um cristal, você tem Vantagem no teste relacionado."
4. **Condensação de Mana** (p. 08): "Ao obter Sucesso com Esperança em um teste de Conjuração, crie
   uma Essência Condensada. Você pode guardar até uma quantidade igual ao seu Conhecimento […]
   Essências não utilizadas desaparecem ao fim da sessão."
5. **Magnum Opus** (p. 08): "Em um ataque com o Protótipo Arcano, se o dado de Esperança superar o
   de Medo por exatamente 1, o ataque é um Sucesso Crítico. Ao causar dano crítico, gere um Cristal
   Potencializador."
6. **Mira Paciente** (p. 15): "Se você não se moveu da última vez que esteve em foco, obtém Sucesso
   Crítico quando o dado de Esperança mostra exatamente um valor a menos que o dado de Medo. O
   benefício dura enquanto você não se mover enquanto continuar em foco."
7. **Postura de Mira Infalível** (p. 31): "Uma vez por sessão, você pode entrar em um estado de
   concentração total que dura até o fim do encontro. Enquanto estiver concentrado, obtém um sucesso
   crítico se o resultado do seu Dado de Esperança for exatamente um ponto maior que o do seu Dado
   de Medo. Quando esta carta é usada, ela é imediatamente colocada na sua reserva."
8. **Carga Personalizada** (p. 14): "No início de cada sessão, coloque 3 fichas no Fundamento da
   classe. Ao atacar, gaste 1 ficha para aplicar um efeito ao disparo […] Recupere todas as fichas
   gastas durante um Descanso Longo ou durante um Descanso Curto ao gastar uma ação de intervalo."
9. **Brio e Glória** (p. 14): "Sempre que obtiver um Sucesso Crítico em um ataque, pode recuperar 1
   Ponto de Fadiga adicional. Além disso, quando reduzir um Adversário a 0 PV, pode recuperar 1
   Ponto de Fadiga."
10. **Trajetória Impecável** (p. 30): "Quando obtiver um sucesso com Esperança em um ataque à
    distância, pode empurrar o alvo para o próximo patamar de distância, afastando-o de você, em vez
    de receber a Esperança."
11. **Dispositivo Irritante** (p. 31): "Quando um inimigo muito próximo acertar você com um ataque,
    antes da rolagem de dano, você pode marcar 2 PF para colocar um dispositivo no corpo dele. Reduza
    o dano desse ataque à metade. Enquanto o dispositivo permanecer instalado, ataques do mesmo tipo
    feitos por aquela criatura também sofrem essa penalidade, até o mestre gastar 2 Pontos de Medo
    para retirá-lo."
12. **Estrutura Integrada** (p. 34): "Marque 3 Pontos de Fadiga para reduzir em 1 todos os custos em
    Pontos de Fadiga das cartas da sua mão pelo restante da cena. Sempre que obtiver um sucesso com
    Esperança em ações das cartas da sua mão, recupere 1 Ponto de Fadiga."
13. **Libertação Mental** (p. 35): "Na primeira vez que usar uma carta da Inovação em cada rodada,
    você pode ignorar seus custos em Pontos de Fadiga. Cada vez que ignorar um custo em Pontos de
    Fadiga dessa forma, receba 1 Ponto de Esperança. Em caso de sucesso com Medo, marque 2 Pontos de
    Fadiga; a aceleração se desestabiliza e dura apenas 2 ações."
14. **Malha Cognitiva** (p. 34): "Marque qualquer número de Pontos de Fadiga; receba +1 em
    Conhecimento para cada Ponto de Fadiga marcado dessa forma até seu próximo descanso."
15. **Morteiro** (p. 32): "Em caso de sucesso, cause d8+12 de dano físico com sua Proficiência."
16. **Obsolescência Programada** (p. 32): "Some todos os marcadores restantes, Pontos de Esperança
    gastos e PF marcados para criar esse dispositivo. Cause 1d8 de dano ao alvo para cada ponto dessa
    soma. Se você gastou algum recurso adicional para ativar o dispositivo pelo menos uma vez nesta
    cena, adicione 2d8+4 ao dano."
17. **Arma Lendária** (p. 33): "Ao atacar com ela, você recebe +1 na Proficiência, e o dado de ataque
    é elevado ao próximo valor par (por exemplo, d8 → d10). […] Esta carta não conta para o limite
    de 5 cartas de domínio na sua mão e não pode ser colocada na reserva."
18. **Toque do Flagelo** (p. 30): "Você pode manter uma sexta carta de domínio na sua mão, desde que
    seja do Flagelo e de 3º nível ou inferior. Você recebe +2 em todos os testes de reação."
19. **Salvaguarda Ley** (p. 12): "Quando um portador de Mapa Arcano marcaria seu último PV, outro
    portador pode marcar até 3 PV. A criatura caída recupera essa quantidade de PV e é teleportada
    até quem marcou os pontos; o mapa dela desaparece imediatamente."
20. **Regra de Impulso** (p. 27): "Uma vez por sessão, quando seu personagem tomar uma decisão
    importante para seguir ou contrariar seu Impulso […] escolha um dos benefícios abaixo. Ganhe 1
    Esperança. Recupere 1 Ponto de Fadiga. Um aliado envolvido na decisão ganha 1 Esperança. Você
    pode receber apenas um desses benefícios por sessão, mesmo que seu Impulso apareça outras vezes."
21. **Costuras Vivas** (p. 19): "Uma vez por descanso, quando sofrer dano físico, você pode marcar 1
    Ponto de Fadiga para marcar 1 Ponto de Vida a menos por esse dano, até um mínimo de zero."
22. **Risco Calculado** (p. 34): "Antes de qualquer rolagem, você pode declarar que está assumindo
    um risco calculado para melhorar o resultado. Em qualquer sucesso, acrescente 2d10 de dano, deixe
    o alvo temporariamente Vulnerável ou receba 1 Ponto de Esperança adicional. Em caso de falha,
    marque 2 Pontos de Fadiga e perca 1 Ponto de Esperança."

---

## 0.3 Perguntas

### Projeto

- **Q1. Línguas.** Só pt-BR, ou en + pt-BR com Babele (como o Edgeheart)? O PDF está só em
  português; com duas línguas, alguém precisa escrever (ou aprovar) o inglês.
- **Q2. Identidade do módulo.** id (sugestão: `aqua-rpg`), título, autor, URL do repositório.
  Compatibilidade: Foundry v14 e daggerheart mínimo 2.12.4 (o que está instalado)?

### Lacunas do PDF

- **Q3. "Falange"** é o domínio oficial **Blade** (Lâmina)? O ícone do círculo são espadas
  cruzadas. E confirmo Códice = Codex, Sabedoria = Sage, Valor = Valor?
- **Q4. Fatia jogável sem equipamento e sem adversários.** O PDF não tem armas, armaduras, itens nem
  adversários, e cita armas de fogo sem estatística. Para a Fase 1: (a) o personagem usa o
  equipamento do SRD oficial e a fatia não tem adversário do módulo; (b) você me passa os dados
  depois; ou (c) outra fonte? O Pistoleiro sem arma de fogo fica estranho.
- **Q5. Trog.** Ele tem página (21) e arte, mas o Passo 2 (p. 04) só cita "Mer, Nous, Brinquedos e
  Rati". O Trog entra?
- **Q6. "Astúcia"** (runa Fera): não é atributo do Daggerheart. Qual é? (Instinto? Acuidade?)
- **Q7. Pistoleiro com PV 4 e Evasão 13.** Nenhuma classe oficial tem PV 4. É isso mesmo?
- **Q34. Custo de Superioridade Tática.** O texto não diz "Gaste 3 Esperanças", mas a p. 06 diz que
  todo movimento de Esperança custa 3. Uso 3?
- **Q12. Torretas de identidade.** Rabugento não tem alcance; Irritante não tem dano. Ficam assim?
- **Q11. "Em Chamas"** (Esquentado): a torreta aplica Em Chamas, ou só aproveita um Em Chamas vindo
  de outra fonte? O PDF não define a condição.

### Regras ambíguas

- **Q8. Engenhoca.** (a) "O primeiro uso é gratuito": por cena, por descanso ou por sessão? (b) O
  teste de Acuidade (12) é por uso ou por momento em foco? (c) Falha **com Esperança**: o que
  acontece? Só a falha com Medo tem consequência escrita.
- **Q9. Manuscrito.** A regra geral (Esperança ou 1 PF por esquema) vale junto com o preço que cada
  carta dá aos esquemas, ou a carta substitui a regra geral? Ex.: Teoria da Repetição diz "gaste um
  recurso"; Poder Arcano diz "2 PF por esquema".
- **Q10. Carga Personalizada.** "No início de cada sessão, coloque 3 fichas" e "Recupere todas
  durante um Descanso Longo ou Curto (com ação de intervalo)". São duas recargas que valem juntas?
- **Q15. Mira Paciente** pede Esperança = Medo **− 1**; Magnum Opus e Postura de Mira Infalível pedem
  Esperança = Medo **+ 1**. É intencional, ou é erro de digitação?
- **Q14. "Uma vez por dia" / "no início do dia"** (Toque da Inovação, Mapas Arcanos): o sistema não
  tem recarga por dia. Trato como descanso longo, ou como um botão que o mestre aperta?
- **Q21. Morteiro "d8+12 com sua Proficiência"**: quer dizer (Proficiência)d8+12, como as armas?
- **Q18. Ancestralidades Mistas.** Viram itens de ancestralidade prontos (os 3 exemplos), ou só
  texto e o sistema monta a mistura? (O sistema tem fluxo próprio de ancestralidade mista; confiro
  na Fase 1.)

### Escopo de automação

- **Q11b. Condições novas** (Atordoado, Sangrando, Marcado por Tinta, Camuflado, Intimidado, Em
  Chamas, Invisível): viram status no token (efeito com ícone, sem regra automática) ou ficam só no
  texto?
- **Q20. Onde fica o Impulso na ficha.** Herdar a ficha do sistema e acrescentar uma aba "Aqua"
  (Impulso, Essências, Cristais, fichas de Carga, runas, mapas, torretas), como o Edgeheart faz, ou
  injetar um bloco na ficha atual por hook de render, sem ficha nova?
- **Q35. Sugestões da classe** (atributos, armas, armadura e cartas sugeridas na criação): o PDF não
  traz nenhuma. Deixo vazio (proposta: sim, para não inventar)?

---

## 0.4 Decisões (respostas do usuário, 2026-12-11)

Estas decisões valem sobre o texto do PDF onde houver conflito. Fontes originais consultadas
(Heart of Daggers): `classes/gunslinger-5`, `classes/cartographer`, `classes/archaeologist`,
`domains/harrow` (= Flagelo), `domains/innovation` (= Inovação). O **Artífice** e o domínio
**Engenho** do PDF não vêm dessas páginas: `classes/inventor-8` é outra classe (Mecanista, Blindado)
e `domains/engenho-2` tem outras 21 cartas. Para eles, o PDF é a única fonte.

### Projeto
| # | Decisão |
|---|---|
| Q1 | Só **pt-BR**. Sem Babele. |
| Q2 | id **`aqua-rpg`**, título "Aqua RPG". Foundry **v14**, daggerheart **≥ 2.12.4**. Autor: **Smite**. Repositório a definir (url/manifest vazios). O Edgeheart é só referência de como fazer; nada dele entra no módulo. |
| Q4 | Fatia jogável usa o **equipamento do SRD oficial**; sem adversário do módulo até haver dados. |
| Q35 | Sugestões de criação por classe: **criar**, usando como referência as sugestões das classes oficiais e o atributo-chave de cada classe nova. O usuário revisa depois. Marcar como "sugestão do módulo, não do PDF". |
| CF2 | Engenhoca/Manuscrito: `type` = Talento/Feitiço como o PDF imprime; subtipo em **flag**. Não mexer em `CONFIG.DH.DOMAIN.cardTypes`. |
| Q20 | **Ficha herdada** da ficha de personagem do sistema, com aba "Aqua" (Impulso, Essências, Cristais, fichas de Carga, runas, mapas, torretas). |
| Q11b | Condições novas viram **status no token** (ícone + descrição); automação só onde o texto é objetivo. |

### Lacunas e erros do PDF
| # | Decisão |
|---|---|
| Q3 | Falange = **Bone**. Códice = Codex, Sabedoria = Sage, Valor = Valor. Pistoleiro: Bone + Flagelo. |
| Q5 | **Trog entra.** |
| Q6 | "Astúcia" (runa Fera) = **Acuidade**. |
| Q7 | Pistoleiro **PV 4, Evasão 13** (confirmado também no original). |
| Q34 | Superioridade Tática custa **3 Esperança**. |
| Arqueólogo | **Seguir o original** nos 3 pontos: Caçador de Relíquias conjura com **Acuidade**; Busca Afortunada dá **2 Esperança**; Runa Estrela soma **(Proficiência)d8**. |
| Cartógrafo | **Seguir o original**: Corredor de Linhas Ley e Construtor de Mundos conjuram com **Instinto**. |
| Impacto Destruidor | Gatilho é o **Limiar Maior** (Major), não Grave. |
| Q11 | Esquentado: o acerto deixa o alvo **Em Chamas** como no Livro Básico (apaga com Acuidade 14), com **2d6** mágico em vez de 1d4. |
| Q12 | Torretas Rabugento (sem alcance) e Irritante (sem dano) ficam **como no PDF**. |

### Regras ambíguas
| # | Decisão |
|---|---|
| Q8 | Engenhoca: o **1º momento em foco da cena** em que é usada é grátis; usar em outro foco da mesma cena pede Acuidade (12). Falha com Esperança: não usa agora, sem defeito. Falha com Medo: 1 PF e desativada até o descanso. |
| Q9 | Manuscrito: vale o **preço da carta**; a regra geral só quando a carta não dá preço (o original confirma). |
| Q10 | Carga Personalizada: **as duas recargas valem** (início da sessão e descanso). |
| Q15 | Mira Paciente: Esperança = Medo **− 1** é intencional (o original diz "one value lower"). |
| Q14 | "Por dia" / "início do dia" = **descanso longo**. |
| Q21 | Morteiro: **(Proficiência)d8+12**. |
| Q18 | Ancestralidades Mistas: **só texto** no diário. |
| C5 | Regra de Impulso: botão aplica o benefício e marca "usado nesta sessão"; o mestre decide se a decisão vale. |
| Fera | Runa Fera (ES2): a Vantagem vale em **todo teste** de Agilidade, Acuidade ou Força, **inclusive ataques** (letra do livro; decisão do usuário em 2026-12-11). |
| Itens de classe | Quando o livro separa os itens de classe com ";", são as **2 opções** de item de classe (formato das classes oficiais). |

### Observações das fontes (sem mudança no módulo)
- Velocidade do Impacto: o original também mistura "fim do próximo turno" e "próximo foco"; segue o PDF.
- Recordação Cerebral: o original diz custo 3 no card e 2 no índice; o PDF diz 3 e vale 3.

### Desvios de automação na 0.1.0 (sistema não oferece a forma; parte vira texto)
- **Costuras Vivas** (AN5): ação 1 PF, 1×/descanso; a redução de 1 PV é aplicada à mão (o molde Scales não filtra dano físico nem limita usos).
- **Carga Ampliada** (AE2): recurso próprio de 3 fichas (3 + 3 = 6), porque `resource.max` não aceita fórmula com referência a outro item. Sangrar fica no texto.
- **Sobrenatural** (CO1): custo 2 Esperança 1×/descanso; o +1d6+1 de Evasão fica no texto (efeito não rola dado).
- **Carga Personalizada** (PI4): recarga automática no descanso longo; início de sessão e descanso curto com ação de intervalo ficam manuais.

### Desvios de automação na 0.2.0
- **Carga Personalizada** (PI4): as três recargas passam a ser automáticas: descanso longo (sistema), início da sessão (efeito-sentinela apagado pelo "Recarregar Sessão" do mestre) e descanso curto pela ação de intervalo "Recarregar Carga Personalizada" (Homebrew). Os efeitos de cada disparo (Alto Calibre, Cano Longo, Força Concussiva) continuam no texto.
- **Mira Paciente** (AE1): o crítico com Esperança = Medo − 1 é aplicado pelo módulo em qualquer teste de dualidade; o chat mostra "Crítico Garantido" (rótulo do sistema). Mover o token desliga; o fim do foco sem mover é desligado à mão.
- **Brio e Glória** (PI3) e **Valsa de Balas** (DU3): automatizados (botão no chat; +2d8 no próximo ataque).
- **Condições novas**: status no token sem regra automática (D4). Sangrar segue no texto.

### Desvios de automação na 0.3.0 (Arqueólogo)
- **Runa Elemental** (ES2): vale em ataque com arma e de magia; o +1d8 entra no dano do ataque com o tipo do ataque; o sistema não dá forma de um dado bônus ter tipo próprio. "Mágico" fica no texto.
- **Runa Celestial** (ES2): a ação cobra 1 PF; refazer é o clique oficial no dado da mensagem. O sistema não avisa "teste falho" nem recalcula o acerto depois do reroll.
- **Runa Fera** (ES2): Vantagem automática em Agilidade, Acuidade e Força (inclusive ataques, decisão 0.4) por hook de rolagem, só para o Escriba; Manejo de Animais e runa em outra criatura (Escrita Viva) ficam com a mesa.
- **Proteção Rúnica** (ES5): só o custo; a Vantagem no teste de Reação do outro fica no texto (não há efeito oficial de Vantagem).
- **Reinscrição Rúnica** (ES7): usar a ação e ligar a runa nova no bloco; a próxima ação **dessa runa** sai sem o PF (hook). Sem troca, cobra normalmente; o descanso limpa.

### Desvios de automação na 0.4.0 (Cartógrafo e Inovação)
- **Mapas Arcanos** (CA3) e **Redesenho Topográfico** (CM3): a quantidade é rolada pelo módulo (`1d4/1d6/1d12 + Conjuração`) e mostrada no chat; o sistema não soma a Conjuração numa rolagem só de dados. Mapas: 1× por descanso longo (Q14), por marcador apagado no descanso.
- **Rastro de Tinta** e **Cascata de Tinta** (CL3, CL4): Reação (13) e o status "Marcado por Tinta" pela forma oficial de teste de resistência; a duração "até o fim da cena" depende do botão de recarga de Cena do mestre. O ícone pode não acender no HUD quando vem da ação (sistema).
- **Aprimoramento Magitecnológico**: "até o fim do próximo turno do alvo" vira efeito temporário removido à mão; a versão com +1 PF dura a cena.
- **Salvaguarda Ley** (CL5), **Estrutura Integrada**, **Teoria da Repetição**, **Risco Calculado**, **Libertação Mental**, **Grande Projeto**: texto com `mecanica`. Regras gerais de Engenhoca e Manuscrito ficam para a 0.5.0.
- **Toque da Inovação**: as duas partes são ações travadas pelo `domainTouched` (4 cartas da Inovação na mão), sem efeito passivo (a carta não tem bônus fixo). A trava vale no uso pela carta; uma ação chamada direto por macro não passa por ela.
- **Mapas Arcanos** (CA3): "usado neste descanso longo" é a própria sentinela no ator (sem campo `usadoNoDescanso` na flag); com `autoExpireActiveEffects` desligado, ela não cai sozinha. Portadores = atores visíveis para o jogador.
- **Toque da Inovação**: sem efeito passivo (a carta não dá bônus fixo); as duas partes são ações, travadas pelo `domainTouched` 4.
- **Malha Cognitiva**: o custo de PF é escalável; o +1 em Conhecimento por PF é aplicado à mão.
- **Emissor Reativo**: resistência física e mágica (o livro diz "a esse dano"); Luminoso e a redução do Espelhado ficam com a mesa. Reflexo e dano do Construto sem tipo (o livro não dá).
- **Gerador de Força Gravitacional**: só o +3 na Evasão dos aliados vira efeito (temporário); os outros módulos ficam com a mesa.
- **Teoria Aplicada**, **Recordação Cerebral** e **Fabricação Arcana** (C/E): só texto, como as cartas C/E do Flagelo.
