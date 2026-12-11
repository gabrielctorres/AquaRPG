// Settings do módulo (registradas no init). API do core: game.settings.register (docs/referencias/foundry-core.md).
import { MODULE_ID } from "./ids.js";

export const SETTINGS = {
  // C6: regra opcional Impulso Resolvido (desligada por padrão, decisão D1).
  impulsoResolvido: "impulsoResolvido",
  // R3: a ação de descanso do módulo já foi posta no Homebrew uma vez. Se o mestre apagar, não volta.
  descansoRegistrado: "descansoRegistrado",
};

export function registrarSettings() {
  game.settings.register(MODULE_ID, SETTINGS.impulsoResolvido, {
    name: "AQUA.Settings.ImpulsoResolvido.Nome",
    hint: "AQUA.Settings.ImpulsoResolvido.Dica",
    scope: "world",
    config: true,
    type: Boolean,
    default: false,
  });
  game.settings.register(MODULE_ID, SETTINGS.descansoRegistrado, {
    scope: "world",
    config: false,
    type: Boolean,
    default: false,
  });
}

export const lerSetting = (chave) => game.settings.get(MODULE_ID, chave);
