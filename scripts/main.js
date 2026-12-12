// Entrada do módulo.
import { MODULE_ID, stableId, slug } from "./ids.js";
import { buildPacks, registrarDominiosNoReady } from "./build-packs.js";
import { registrarSettings } from "./settings.js";
import { registrarCondicoes } from "./condicoes.js";
import { registrarSessao } from "./sessao.js";
import { registrarImpulso } from "./impulso.js";
import { registrarDescansoNoReady, registrarPistoleiro } from "./pistoleiro.js";
import { registrarArqueologo } from "./arqueologo.js";
import { registrarCartografo } from "./cartografo.js";
import { registrarBonusDeAtaque } from "./bonus-de-ataque.js";
import { registrarFicha } from "./ficha.js";

Hooks.once("init", () => {
  const modulo = game.modules.get(MODULE_ID);
  if (modulo) modulo.api = { buildPacks, stableId, slug };
  registrarSettings();
  registrarFicha();
  registrarCondicoes();
  registrarSessao();
  registrarImpulso();
  registrarPistoleiro();
  registrarArqueologo();
  registrarCartografo();
  // Por último: os bônus de ataque leem o sucesso já decidido pela Mira Paciente (hooks rodam na ordem de registro).
  registrarBonusDeAtaque();
});

Hooks.once("ready", async () => {
  // Mundos que só instalaram o módulo também precisam dos domínios do módulo (Flagelo, Inovação) no Homebrew do sistema.
  await registrarDominiosNoReady();
  // Ação de descanso curto "Recarregar Carga Personalizada" (uma vez por mundo; o resto do Homebrew fica).
  await registrarDescansoNoReady();
});
