// Entrada do módulo.
import { MODULE_ID, stableId, slug } from "./ids.js";
import { buildPacks, registrarDominiosNoReady } from "./build-packs.js";

Hooks.once("init", () => {
  const modulo = game.modules.get(MODULE_ID);
  if (modulo) modulo.api = { buildPacks, stableId, slug };
});

// Mundos que só instalaram o módulo também precisam do domínio Flagelo no Homebrew do sistema.
Hooks.once("ready", () => registrarDominiosNoReady());
