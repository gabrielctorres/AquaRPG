# Fase 2, versão 0.2.0: plano (Maestro)

Escopo aprovado pelo usuário em 2026-12-11. Versão alvo: **0.2.0**. Continua valendo tudo de
`docs/plano-fase1.md` (as 7 regras invioláveis, formato das chaves, time, zip) e a seção 0.4 de
`docs/referencias/aqua-pdf.md`.

## Decisões novas (usuário, 2026-12-11)
| # | Decisão |
|---|---|
| D1 | Impulso **completo**: campo (C3), 3 tabelas d12 (C4), Regra de Impulso (C5) e Impulso Resolvido (C6, ligado por setting). |
| D2 | A ficha herdada com a aba "Aqua" é a **ficha padrão** de personagem (`makeDefault: true`). A do sistema continua registrada e escolhível em Configurar Ficha. |
| D3 | Brio e Glória: o livro diz "pode recuperar", então vira **botão no chat** (o jogador escolhe), não recuperação automática. |
| D4 | Condições novas: as 7 do inventário (Atordoado, Sangrando, Em Chamas, Camuflado, Invisível, Intimidado, Marcado por Tinta) como **status no token**, com ícone da biblioteca do Foundry e descrição. Sem regra automática nesta versão. |

## Escopo
1. **Ficha Aqua** (Q20, D2): classe que herda `game.system.api.applications.sheets.actors.Character`, com uma
   aba "Aqua" a mais. O resto da ficha é a do sistema, sem cópia de template. A aba mostra só o que o
   personagem tem: o bloco do Impulso sempre; os blocos do Pistoleiro só se o ator tiver os itens
   (achados por `flags["aqua-rpg"].chave`, nunca pelo nome).
2. **Impulso** (C3–C6), guardado em `flags["aqua-rpg"].impulso` do ator:
   - C3: texto livre (desejo, ação presente, complicação).
   - C4: 3 RollTables d12 (Tabela A "O que me move?", B e C, texto do livro p. 26) num pack novo
     `aqua-tabelas`, geradas pelo `buildPacks()`. Botão "Gerar opções" rola as 3 e mostra no chat.
   - C5: botão "Regra de Impulso" com os 3 benefícios (+1 Esperança; recupera 1 PF; aliado envolvido +1
     Esperança). Aplica e marca "usado nesta sessão"; o mestre decide se a decisão vale. Fica
     indisponível até a próxima sessão.
   - C6: setting de mundo (desligada por padrão) "Impulso Resolvido". Ligada, a aba ganha o botão que
     cria a Experiência +2 com o texto do Impulso antigo e limpa o campo.
3. **Pistoleiro na aba Aqua**:
   - **Carga Personalizada** (PI4, Q10): mostra as fichas (as da classe e, no Atirador de Elite, as da
     Carga Ampliada). Recargas além do descanso longo, que já é automático:
     **início da sessão** e **descanso curto com ação de intervalo**. Ver "Reconhecimento" R2/R3.
   - **Brio e Glória** (PI3, D3): crítico num ataque do Pistoleiro → botão no chat "Recuperar 1 PF
     (Brio e Glória)". Adversário levado a 0 PV por ele → botão igual. Cada botão vale uma vez.
   - **Mira Paciente** (AE1, Q15): interruptor "Imóvel em foco" na aba. Mover o token desliga sozinho
     (o "não se moveu" é objetivo). Ligado, qualquer teste de dualidade com Esperança = Medo − 1 conta
     como Sucesso Crítico (o livro não restringe a ataque; correção da revisão). Ver R4 para a forma.
   - **Valsa de Balas** (DU3): botão que rola Agilidade (o livro não pede sucesso, só o teste) e arma
     +2d8 de dano físico no próximo ataque; o bônus some depois desse ataque. Mostrado na aba enquanto
     armado. Ver R5.
4. **Condições novas** (D4): registradas como status de token no `init`. Ver R6.
5. Itens que ganham automação perdem a marcação `mecanica` só se ficarem **inteiramente**
   automatizados; o resto continua marcado.

Fora da 0.2.0: Toque do Flagelo (+2 em reação), Sangrar/Atordoado com regra, as outras classes.

## Reconhecimento (Sonar, antes do código)
Registrar em `docs/referencias/sistema-formatos.md` (seção 9), com linha do `build/daggerheart.js`.
Não inventar: se não houver forma oficial, dizer "não há" e propor a menor alternativa sem patch.
- **R1. Aba nova na ficha herdada**: como `CharacterSheet` declara `PARTS` e `TABS` (ApplicationV2) e
  como uma subclasse acrescenta uma aba e um template sem copiar os do sistema. Molde no edgeheart só
  como referência de forma.
- **R2. "Início da sessão"**: o sistema tem recarga `session` (`refreshTypes`). Quem dispara essa
  recarga (botão do mestre? socket `DhRefresh`?) e se há hook ou evento que um módulo escute para
  também recarregar a Carga Personalizada e zerar o "usado nesta sessão" do Impulso.
- **R3. Descanso curto com ação de intervalo**: como o sistema define as ações de descanso
  (downtime moves) e se um módulo pode acrescentar uma ("Recarregar Carga Personalizada") pelo
  Homebrew ou `CONFIG.DH`, sem patch. Hook `DowntimeTrigger` e o que ele recebe.
- **R4. Crítico sob condição**: num `daggerheart.preRollDuality`/`postRollConfiguration`/
  `postRollDuality`, um módulo consegue marcar a rolagem como crítica (Esperança = Medo − 1) antes do
  resultado ser aplicado e mostrado? Quais campos (`roll.isCritical`, `config.roll`…)? Como o sistema
  já trata faixa de crítico alterada (alguma feature oficial muda o crítico?).
- **R5. Bônus de dano de um ataque só**: forma oficial de +2d8 físico no próximo ataque (efeito com
  `system.bonuses.damage.physical.dice`? chave exata) e como saber que "o próximo ataque" aconteceu
  para remover o efeito (`postUseAction` de ação de ataque, ou `postDamageAction`).
- **R6. Status de token**: como o sistema monta `CONFIG.statusEffects` a partir das condições e qual é
  o caminho sem patch para um módulo acrescentar status (direto em `CONFIG.statusEffects` no `init`,
  ou `CONFIG.DH.GENERAL.conditions`?). Formato de `id`, `name`, `img`, `description`.
- **R7. Detectar crítico de ataque e adversário a 0 PV** para Brio e Glória: onde a mensagem do
  ataque guarda "crítico" e quem atacou; `daggerheart.postTakeDamage` no adversário traz quem causou
  o dano?
- **R8. RollTable em pack de módulo**: formato do documento (`results`, `formula`, `range`) no v14 e no
  pack `rolltables` do SRD; `_id` estável dos resultados.
- **R9. Experiência nova no personagem** (C6): onde ficam as experiências (`system.experiences`) e como
  criar uma com valor +2.

## Estrutura nova
```
scripts/ficha.js        ficha herdada + aba Aqua (registrada no init)
scripts/impulso.js      Regra de Impulso, gerar opções, Impulso Resolvido
scripts/pistoleiro.js   Brio e Glória, Mira Paciente, Valsa de Balas, recargas da Carga
scripts/condicoes.js    status novos
scripts/settings.js     setting do Impulso Resolvido
templates/aba-aqua.hbs  única template nova
styles/aqua.css         só o necessário para a aba
data/impulso.json       tabelas A, B, C (texto do livro)
data/condicoes.json     as 7 condições (chave, nome, descrição, ícone)
```
`module.json`: pack `aqua-tabelas` (RollTable) na pasta "Aqua RPG", `styles`. `tools/lib/release.mjs`
passa a levar `templates/` e `styles/`.

## Chaves novas
`tabela:impulso:<a|b|c>`, `tabela:impulso:<a|b|c>:resultado:<n>`, `pasta:aqua-tabelas:<caminho>`.
Status: id `aqua-<slug>` (não é documento; não usa stableId). Experiência criada pelo C6: chave na flag.
Flags do ator: `flags["aqua-rpg"].impulso = {texto, usadoNaSessao, resolvidos}` (`resolvidos`: chaves
`impulso:experiencia:<n>` das Experiências criadas pelo C6; id da Experiência = stableId da chave), `.miraPaciente`,
`.brioUsados` (ids das mensagens de Brio e Glória já usadas, as 20 últimas; fica no ator porque o dono do Pistoleiro
pode não ser o autor da mensagem). Valsa de Balas: sem flag no ator; o estado é o próprio efeito
`subclasse:duelista:maestria:valsa-de-balas:efeito:valsa` (`flags["aqua-rpg"].ataqueFeito` no efeito quando o
ataque já aconteceu e falta o dano). Sentinela de sessão: efeito com chave `sessao`.

## Testes e conferência
- `npm test` cobre as partes puras: montar as tabelas, montar os status, regra Esperança = Medo − 1,
  escolha dos blocos da aba a partir das chaves dos itens.
- `docs/verificacao/0.2.0.md`: roteiro no Foundry, feito pelo Maestro pelo portal.
- Farol revisa contra este plano e o PDF e vota em %. Abaixo de 90% volta para o Forja.
