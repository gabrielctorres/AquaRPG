// Stub mínimo dos globais do Foundry para testar scripts do módulo no Node.
// Só o que o módulo usa: Hooks, game.modules/user/settings/i18n/packs, ui.notifications,
// foundry.utils (getRoute, fetchJsonWithTimeout, deepClone) e Item/Folder com pack.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

class PackFalso {
  constructor(collection) {
    this.collection = collection;
    this.locked = true;
    this.itens = new Map();
    this.pastas = new Map();
  }
  async configure({ locked }) {
    this.locked = locked;
  }
  async getIndex() {
    return [...this.itens.values()].map((d) => ({ _id: d._id, name: d.name }));
  }
  get folders() {
    return [...this.pastas.values()].map((f) => ({ id: f._id }));
  }
}

function classeDeDocumento(nome, campo, log) {
  return class {
    static async createDocuments(docs, { pack, keepId } = {}) {
      const p = log.pack(pack);
      if (p.locked) throw new Error(`${nome}.createDocuments em pack travado ${pack}`);
      if (!keepId) throw new Error(`${nome}.createDocuments sem keepId`);
      for (const d of docs) {
        if (p[campo].has(d._id)) throw new Error(`${nome}: _id repetido ${d._id}`);
        if (campo === "pastas" && d.folder !== null && !p.pastas.has(d.folder)) throw new Error(`pasta ${d._id} antes do pai`);
        p[campo].set(d._id, structuredClone(d));
      }
      log.eventos.push(`${nome}.create:${pack}:${docs.length}`);
      return docs;
    }
    static async deleteDocuments(ids, { pack } = {}) {
      const p = log.pack(pack);
      if (p.locked) throw new Error(`${nome}.deleteDocuments em pack travado ${pack}`);
      ids.forEach((id) => p[campo].delete(id));
      log.eventos.push(`${nome}.delete:${pack}:${ids.length}`);
      return ids;
    }
  };
}

export function instalarFoundryStub({ moduleId = "aqua-rpg", isGM = true, packs = [] } = {}) {
  const ganchos = new Map();
  const registrar = (nome, fn, once) => {
    if (!ganchos.has(nome)) ganchos.set(nome, []);
    ganchos.get(nome).push({ fn, once });
  };
  const Hooks = {
    on: (nome, fn) => registrar(nome, fn, false),
    once: (nome, fn) => registrar(nome, fn, true),
    callAll(nome, ...args) {
      const lista = ganchos.get(nome) ?? [];
      ganchos.set(nome, lista.filter((g) => !g.once));
      for (const g of lista) g.fn(...args);
      return true;
    },
  };

  const eventos = [];
  const mapaPacks = new Map(packs.map((n) => [`${moduleId}.${n}`, new PackFalso(`${moduleId}.${n}`)]));
  const log = {
    eventos,
    pack(collection) {
      const p = mapaPacks.get(collection);
      if (!p) throw new Error(`pack inexistente ${collection}`);
      return p;
    },
  };

  const settings = new Map([["daggerheart.Homebrew", { domains: { arcana: { id: "arcana" } } }]]);
  const notificacoes = [];
  const game = {
    modules: new Map([[moduleId, { id: moduleId, active: true }]]),
    user: { isGM },
    packs: mapaPacks,
    settings: {
      get: (ns, k) => structuredClone(settings.get(`${ns}.${k}`)),
      async set(ns, k, v) {
        eventos.push(`settings.set:${ns}.${k}`);
        settings.set(`${ns}.${k}`, structuredClone(v));
        return v;
      },
    },
    i18n: {
      localize: (k) => k,
      format: (k, dados) => `${k} ${JSON.stringify(dados)}`,
    },
  };
  const ui = {
    notifications: {
      info: (m) => notificacoes.push(["info", m]),
      warn: (m) => notificacoes.push(["warn", m]),
      error: (m) => notificacoes.push(["error", m]),
    },
  };
  const foundry = {
    utils: {
      getRoute: (p) => `/${p}`,
      // Serve modules/<id>/... a partir da raiz do repositório.
      async fetchJsonWithTimeout(url) {
        const rel = url.replace(new RegExp(`^/modules/${moduleId}/`), "");
        return JSON.parse(fs.readFileSync(path.join(RAIZ, rel), "utf8"));
      },
      deepClone: (o) => structuredClone(o),
    },
  };

  const nomes = ["Hooks", "game", "ui", "foundry", "Item", "Folder"];
  const anteriores = Object.fromEntries(nomes.map((n) => [n, globalThis[n]]));
  Object.assign(globalThis, {
    Hooks,
    game,
    ui,
    foundry,
    Item: classeDeDocumento("Item", "itens", log),
    Folder: classeDeDocumento("Folder", "pastas", log),
  });
  return {
    Hooks,
    game,
    eventos,
    notificacoes,
    settings,
    remover() {
      for (const n of nomes) {
        if (anteriores[n] === undefined) delete globalThis[n];
        else globalThis[n] = anteriores[n];
      }
    },
  };
}
