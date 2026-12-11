// Ids estáveis do módulo. Funciona no Foundry (navegador) e no Node (testes).
// A chave publicada nunca muda: mudar a chave muda o _id e quebra referências.

import { ErroAqua } from "./erros.js";

export const MODULE_ID = "aqua-rpg";

const ALFABETO = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const TAMANHO_ID = 16;
const MASCARA_64 = (1n << 64n) - 1n;
const FNV_PRIMO = 0x100000001b3n;
// Duas sementes diferentes dão dois hashes independentes de 64 bits (128 bits no total).
const SEMENTES = [0xcbf29ce484222325n, 0x84222325cbf29ce4n];

const codificador = new TextEncoder();

function fnv1a64(bytes, semente) {
  let h = semente;
  for (const b of bytes) {
    h ^= BigInt(b);
    h = (h * FNV_PRIMO) & MASCARA_64;
  }
  return h;
}

// Finalizador do splitmix64: espalha os bits para chaves parecidas darem ids bem diferentes.
function misturar(x) {
  let z = x & MASCARA_64;
  z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASCARA_64;
  z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASCARA_64;
  return (z ^ (z >> 31n)) & MASCARA_64;
}

function base62(n, tamanho) {
  let s = "";
  for (let i = 0; i < tamanho; i++) {
    s = ALFABETO[Number(n % 62n)] + s;
    n /= 62n;
  }
  return s;
}

/** Calcula o id sem registrar (puro). */
export function idDaChave(chave) {
  if (typeof chave !== "string" || chave.trim() === "") {
    throw new ErroAqua("AQUA.Erro.ChaveInvalida", { chave: JSON.stringify(chave) });
  }
  const bytes = codificador.encode(`${MODULE_ID}:${chave}`);
  const [a, b] = SEMENTES.map((s) => misturar(fnv1a64(bytes, s)));
  return base62((a << 64n) | b, TAMANHO_ID);
}

/**
 * Registro id -> chave para detectar colisão (duas chaves diferentes com o mesmo id).
 * `calcular` só muda nos testes, para forçar uma colisão.
 */
export function criarRegistro(calcular = idDaChave) {
  const porId = new Map();
  return {
    stableId(chave) {
      const id = calcular(chave);
      const anterior = porId.get(id);
      if (anterior !== undefined && anterior !== chave) {
        throw new ErroAqua("AQUA.Erro.Colisao", { id, anterior, chave });
      }
      porId.set(id, chave);
      return id;
    },
    get tamanho() {
      return porId.size;
    },
  };
}

const registroPadrao = criarRegistro();

/** _id estável de um documento a partir da chave (16 caracteres [A-Za-z0-9]). Erro em colisão. */
export function stableId(chave) {
  return registroPadrao.stableId(chave);
}

/** Slug: sem acento, minúsculo, palavras separadas por hífen. */
export function slug(texto) {
  if (typeof texto !== "string") throw new ErroAqua("AQUA.Erro.SlugInvalido", { texto: JSON.stringify(texto) });
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
