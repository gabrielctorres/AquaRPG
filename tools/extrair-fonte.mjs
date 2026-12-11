// Extração ÚNICA do texto do PDF (.fonte/, fora do git) para data/*.json (Fase 1, etapa A).
// Depois dela, data/ é a fonte: rodar de novo sobrescreve qualquer ajuste feito à mão. Uso: node tools/extrair-fonte.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { slug } from "../scripts/ids.js";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const cols = fs.readFileSync(path.join(raiz, ".fonte/aqua-cols.txt"), "utf8").split(/\r?\n/);
const cartasTxt = fs.readFileSync(path.join(raiz, ".fonte/cartas.txt"), "utf8").split(/\r?\n/);

const ruido = (l) => /^\s*$/.test(l) || /^\d+\s*$/.test(l) || /^Capítulo \d/.test(l) || /^=== PDF/.test(l);

// Junta linhas quebradas pelo PDF: hífen suave some, "deixá-\n-lo" vira "deixá-lo".
function juntar(linhas) {
  let s = "";
  for (let l of linhas) {
    l = l.replace(/\s+$/, "");
    if (s === "") { s = l; continue; }
    if (s.endsWith("­")) s = s.slice(0, -1) + l;
    else if (s.endsWith("-") && l.startsWith("-")) s = s + l.slice(1);
    else if (s.endsWith("-") && !s.endsWith(" -")) s = s + l;
    else s = s + " " + l;
  }
  return s.replace(/­/g, "").replace(/\s+/g, " ").trim();
}

function idx(texto, de = 0) {
  const i = cols.findIndex((l, k) => k >= de && l.trim() === texto);
  if (i < 0) throw new Error("marcador não achado: " + texto);
  return i;
}
// Linhas entre o marcador inicial (exclusivo) e o final (exclusivo), sem ruído de página.
function trecho(ini, fim, de = 0) {
  const a = typeof ini === "number" ? ini : idx(ini, de) + 1;
  const b = typeof fim === "number" ? fim : idx(fim, a);
  return cols.slice(a, b).filter((l) => !ruido(l));
}
// Parágrafos: fim de parágrafo = linha curta terminada em pontuação.
function paragrafos(linhas) {
  const ps = [];
  let atual = [];
  for (const l of linhas) {
    atual.push(l);
    const t = l.trim();
    if (/[.!?:”"]$/.test(t) && t.length < 48) { ps.push(juntar(atual)); atual = []; }
  }
  if (atual.length) ps.push(juntar(atual));
  return ps;
}
// Bloco "Nome. Texto..." ou "Nome: Texto...", começando nas linhas que iniciam com um dos nomes.
function habilidades(linhas, nomes) {
  const texto = juntar(linhas);
  const out = [];
  for (let k = 0; k < nomes.length; k++) {
    const ini = texto.indexOf(nomes[k]);
    if (ini < 0) throw new Error("habilidade não achada: " + nomes[k]);
    const fim = k + 1 < nomes.length ? texto.indexOf(nomes[k + 1], ini) : texto.length;
    let corpo = texto.slice(ini + nomes[k].length, fim).trim();
    corpo = corpo.replace(/^[.:]\s*/, "");
    out.push({ nome: nomes[k], texto: corpo });
  }
  return out;
}
const perguntas = (linhas) => juntar(linhas).split("• ").slice(1).map((s) => s.trim());

// ---------------- Pistoleiro ----------------
const iPist = idx("PISTOLEIRO", idx("=== PDF p16 ==="));
const descPist = juntar(trecho(iPist + 1, "DOMÍNIOS", iPist));
const iEsp = idx("ESPERANÇA", iPist);
const iRec = idx("RECURSOS DE CLASSE", iEsp);
const esperanca = habilidades(trecho(iEsp + 1, iRec), ["Superioridade Tática"])[0];
const iBrio = idx("BRIO E GLÓRIA", iRec);
const iCarga = idx("CARGA PERSONALIZADA", iBrio);
const brio = juntar(trecho(iBrio + 1, iCarga));
const iSub = idx("SUBCLASSES DO PISTOLEIRO", iCarga);
const cargaLinhas = trecho(iCarga + 1, iSub);
const cargaTexto = juntar(cargaLinhas);
// Texto com as opções em linhas próprias.
const cargaFormatado = cargaTexto.replace(/ • /g, "\n• ").replace(/ (Recupere todas)/, "\n$1");
const opcoesCarga = cargaTexto.split("• ").slice(1).map((s) => s.replace(/ Recupere todas.*$/, "").trim())
  .map((s) => { const [nome, ...r] = s.split(": "); return { nome, texto: r.join(": ") }; });
const introSub = juntar(trecho(iSub + 1, "DUELISTA", iSub));

function subclasse(titulo, proximo, nomes) {
  const i = idx(titulo, iSub);
  const iF = idx("■HABILIDADES FUNDAMENTAIS", i);
  const iE = idx("■HABILIDADES DE ESPECIALIZAÇÃO", iF);
  const iM = idx("■HABILIDADES DE MAESTRIA", iE);
  const iFim = idx(proximo, iM);
  return {
    descricao: juntar(trecho(i + 1, iF)),
    fundacao: habilidades(trecho(iF + 1, iE), nomes[0]),
    especializacao: habilidades(trecho(iE + 1, iM), nomes[1]),
    maestriaLinhas: trecho(iM + 1, iFim),
    nomesMaestria: nomes[2],
  };
}
const du = subclasse("DUELISTA", "ATIRADOR DE ELITE", [["Descarregar o Tambor"], ["Reflexos à Queima-Roupa"], ["Valsa de Balas"]]);
const ae = subclasse("ATIRADOR DE ELITE", "PERGUNTAS DE ORIGEM", [["Mira Paciente"], ["Carga Ampliada"], ["Tiro Perfeito"]]);
du.maestria = habilidades(du.maestriaLinhas, du.nomesMaestria);
// Atirador: depois de Tiro Perfeito vem um texto solto sobre as fichas (p. 15).
const aeMaestriaTexto = juntar(ae.maestriaLinhas);
const iNota = aeMaestriaTexto.indexOf("As fichas representam");
ae.maestria = habilidades([aeMaestriaTexto.slice(0, iNota)], ae.nomesMaestria);
ae.nota = aeMaestriaTexto.slice(iNota).trim();

const iPO = idx("PERGUNTAS DE ORIGEM", iSub);
const iVin = idx("VÍNCULOS", iPO);
const poLinhas = trecho(iPO + 1, iVin);
const poInstr = juntar(poLinhas.slice(0, poLinhas.findIndex((l) => l.startsWith("•"))));
const vinFim = cols.findIndex((l, k) => k > iVin && l.startsWith("=== PDF"));
const vinLinhas = trecho(iVin + 1, vinFim);
const vinInstr = juntar(vinLinhas.slice(0, vinLinhas.findIndex((l) => l.startsWith("•"))));

const CP = "classe:pistoleiro";
const hab = (base, h, extra = {}) => ({ chave: `${base}:${slug(h.nome)}`, nome: h.nome, texto: h.texto, ...extra });

const pistoleiro = {
  chave: CP,
  nome: "Pistoleiro",
  fonte: "Codex Aqua v5, p. 14–15",
  arte: "modules/aqua-rpg/assets/Classes/Pistoleiro.png",
  descricao: descPist,
  dominios: [
    { nome: "Falange", dominio: "bone", decisao: "Q3: Falange = Bone" },
    { nome: "Flagelo", dominio: "flagelo", nota: "Domínio novo do módulo (Homebrew); id final do domínio definido na etapa B" },
  ],
  evasao: 13,
  pontosDeVida: 4,
  decisoes: ["Q7: PV 4, Evasão 13 confirmados"],
  conjuracao: { atributo: null, nota: "O PDF não dá atributo de conjuração ao Pistoleiro; conferir na etapa B o que as subclasses oficiais sem magia usam" },
  itensDeClasse: {
    texto: "Monóculo com mira de ferro ou ferramentas de Pensador",
    mecanica: "PI1",
    categoria: "A",
    opcoes: [
      { chave: `${CP}:item:monoculo-com-mira-de-ferro`, nome: "Monóculo com mira de ferro" },
      { chave: `${CP}:item:ferramentas-de-pensador`, nome: "Ferramentas de Pensador" },
    ],
  },
  esperanca: {
    chave: `${CP}:esperanca`,
    nome: esperanca.nome,
    texto: esperanca.texto,
    custo: { esperanca: 3 },
    mecanica: "PI2",
    categoria: "B + E",
    decisoes: ["Q34: custa 3 Esperança (o texto do PDF não escreve o custo)"],
  },
  recursos: [
    { chave: `${CP}:recurso:brio-e-gloria`, nome: "Brio e Glória", texto: brio, mecanica: "PI3", categoria: "C" },
    {
      chave: `${CP}:recurso:carga-personalizada`,
      nome: "Carga Personalizada",
      texto: cargaFormatado,
      mecanica: "PI4",
      categoria: "C",
      fichas: { quantidade: 3, recargas: ["session", "longRest", "shortRest"], notaRecarga: "No descanso curto só ao gastar uma ação de intervalo" },
      decisoes: ["Q10: as duas recargas valem (início da sessão e descanso)"],
      opcoes: opcoesCarga.map((o) => ({ chave: `${CP}:recurso:carga-personalizada:acao:${slug(o.nome)}`, ...o })),
    },
  ],
  subclassesIntro: introSub,
  subclasses: [
    {
      chave: "subclasse:duelista",
      nome: "Duelista",
      arte: "modules/aqua-rpg/assets/cartas/duelistaCarta.jpg",
      descricao: du.descricao,
      conjuracao: { atributo: null },
      fundacao: du.fundacao.map((h) => hab("subclasse:duelista:fundacao", h, { mecanica: "DU1", categoria: "B", custo: { fadiga: 1 } })),
      especializacao: du.especializacao.map((h) => hab("subclasse:duelista:especializacao", h, { mecanica: "DU2", categoria: "B + E", custo: { fadiga: 1 } })),
      maestria: du.maestria.map((h) => hab("subclasse:duelista:maestria", h, { mecanica: "DU3", categoria: "C" })),
    },
    {
      chave: "subclasse:atirador-de-elite",
      nome: "Atirador de Elite",
      arte: "modules/aqua-rpg/assets/cartas/atiradoreliteCarta.jpg",
      descricao: ae.descricao,
      conjuracao: { atributo: null },
      fundacao: ae.fundacao.map((h) => hab("subclasse:atirador-de-elite:fundacao", h, { mecanica: "AE1", categoria: "C", decisoes: ["Q15: Esperança = Medo − 1 é intencional"] })),
      especializacao: ae.especializacao.map((h) => hab("subclasse:atirador-de-elite:especializacao", h, { mecanica: "AE2", categoria: "C", fichasAdicionais: 3 })),
      maestria: ae.maestria.map((h) => hab("subclasse:atirador-de-elite:maestria", h, { mecanica: "AE3", categoria: "C" })),
      nota: ae.nota,
    },
  ],
  perguntasDeOrigem: { instrucao: poInstr, perguntas: perguntas(poLinhas) },
  vinculos: { instrucao: vinInstr, perguntas: perguntas(vinLinhas) },
};

// ---------------- Ancestralidades ----------------
const ANC = [
  { nome: "Mer", titulo: "MER", fim: "Capítulo 2: Ancestralidades · Mer", arte: "Mer.png", carta: "merCarta.jpg", habs: [["Habitante do Oceano", "AN1", "A"], ["Linguagem das Ondas", "AN2", "E"]] },
  { nome: "Nous", titulo: "NOUS", fim: "=== PDF p21 ===", arte: "Nous.png", carta: "nousCarta.jpg", habs: [["Glamour", "AN3", "B"], ["Eco do Véu", "AN4", "E"]] },
  { nome: "Brinquedos", titulo: "BRINQUEDOS", fim: "Capítulo 2: Ancestralidades · Brinquedos", arte: "Poppet.png", carta: "brinquedosCartas.jpg", habs: [["Costuras Vivas", "AN5", "B"], ["Feito com Carinho", "AN6", "C"]] },
  { nome: "Rati", titulo: "RATI", fim: "=== PDF p23 ===", arte: "ratfolk.png", carta: "RatiCartas.jpg", habs: [["Espremido", "AN7", "B + E"], ["Sentidos Aguçados", "AN8", "E"]] },
  { nome: "Trog", titulo: "TROG", fim: "Capítulo 2: Ancestralidades · Trog", arte: "Trog.png", carta: "trogCarta.webp", habs: [["Escamas", "AN9", "B"], ["Mandíbulas", "AN10", "B"]] },
];
const ancestralidades = ANC.map((a) => {
  const i = idx(a.titulo, idx("=== PDF p19 ==="));
  const iH = idx("■HABILIDADES DE ANCESTRALIDADE", i);
  const iF = idx(a.fim, iH);
  const base = `ancestralidade:${slug(a.nome)}`;
  const hs = habilidades(trecho(iH + 1, iF), a.habs.map((h) => h[0]));
  return {
    chave: base,
    nome: a.nome,
    arte: `modules/aqua-rpg/assets/Ancestralidade/${a.arte}`,
    carta: `modules/aqua-rpg/assets/cartas/${a.carta}`,
    descricao: paragrafos(trecho(i + 1, iH)),
    habilidades: hs.map((h, k) => hab(base, h, { mecanica: a.habs[k][1], categoria: a.habs[k][2] })),
  };
});
ancestralidades.find((a) => a.nome === "Trog").decisoes = ["Q5: o Trog entra"];
const iMistas = idx("ANCESTRALIDADES MISTAS");
const iComunidades = idx("COMUNIDADES", iMistas);
const anc = {
  fonte: "Codex Aqua v5, p. 16–22",
  ancestralidades,
  ancestralidadesMistas: {
    nota: "Q18: só texto (diário); não vira item. Mecânica AN11.",
    mecanica: "AN11",
    // Corrige o que a heurística de parágrafo não pega: quebra do PDF e títulos dos passos.
    texto: paragrafos(trecho(iMistas + 1, iComunidades)).flatMap((p) => {
      const k = p.indexOf("Muitas pessoas de ancestralidade mista");
      if (k > 0) return [p.slice(0, k).trim(), p.slice(k)];
      const m = p.match(/^(PASSO \d: [A-ZÁÉÍÓÚÂÊÔÃÕÇ ]+?) ([A-Z][a-zà-ú].*)$/);
      return m ? [m[1], m[2]] : [p];
    }),
  },
};

// ---------------- Comunidades ----------------
function comunidade(titulo, nome, habNome, mec, cat, adjMarcador, carta) {
  const i = idx(titulo, idx("=== PDF p25 ==="));
  const iC = idx("■CARACTERÍSTICA DE COMUNIDADE", i);
  const iFim = cols.findIndex((l, k) => k > iC && /^=== PDF/.test(l));
  // A frase dos adjetivos é sempre um parágrafo próprio no PDF.
  const desc = paragrafos(trecho(i + 1, iC)).flatMap((p) => {
    const k = p.indexOf(adjMarcador);
    return k > 0 ? [p.slice(0, k).trim(), p.slice(k)] : [p];
  });
  const adjFrase = desc.find((p) => p.startsWith(adjMarcador));
  const adjetivos = adjFrase.replace(/^.*costumam ser /, "").replace(/\.$/, "").split(/, | e /);
  const base = `comunidade:${slug(nome)}`;
  const h = habilidades(trecho(iC + 1, iFim), [habNome])[0];
  return {
    chave: base,
    nome,
    carta: `modules/aqua-rpg/assets/cartas/${carta}`,
    descricao: desc,
    adjetivos,
    adjetivosMecanica: "CO3",
    habilidade: hab(base, h, { mecanica: mec, categoria: cat }),
  };
}
const com = {
  fonte: "Codex Aqua v5, p. 23–25",
  comunidades: [
    comunidade("ALÉM DO VÉU", "Além do Véu", "Sobrenatural", "CO1", "B", "Personagens Além do Véu", "alemdoVeuCarta.jpg"),
    comunidade("CRIA DE PIRATAS", "Cria de Piratas", "Sem Deuses, Sem Mestres", "CO2", "E", "Personagens Cria de Piratas", "criaPirataCarta.jpg"),
  ],
};
com.comunidades[0].habilidade.custo = { esperanca: 2 };

// ---------------- Flagelo ----------------
// Nomes, categoria e ordem vêm do inventário (docs/referencias/aqua-pdf.md); texto vem de cartas.txt.
const inv = fs.readFileSync(path.join(raiz, "docs/referencias/aqua-pdf.md"), "utf8");
const secao = inv.slice(inv.indexOf("### Domínio Flagelo"), inv.indexOf("### Domínio Engenho"));
const linhasInv = secao.split("\n").filter((l) => /^\| [^C-]/.test(l) && !l.startsWith("| Carta"))
  .map((l) => l.split("|").map((c) => c.trim()))
  .map((c) => ({ nome: c[1], nivel: +c[2], tipoPdf: c[3], custoTroca: +c[4], categoria: c[5] }));
// Linhas de cartas.txt: "■NOME Talento do Flagelo de Nº nível Custo de troca: N texto"; "•" continua a anterior.
const blocos = [];
for (const l of cartasTxt) {
  if (l.startsWith("■")) blocos.push(l);
  else if (l.startsWith("•") && blocos.length) blocos[blocos.length - 1] += " " + l;
}
const brutas = new Map();
for (const b of blocos) {
  const m = b.match(/^■(.+?) (Talento|Feitiço) do Flagelo de (\d+)º nível Custo de troca: (\d+) (.*)$/);
  if (!m) continue;
  let texto = m[5].replace(/\s+/g, " ").replace(/- -/g, "-").trim();
  texto = texto.replace(/ • /g, "\n• ");
  brutas.set(m[1].toLocaleUpperCase("pt-BR"), { tipoPdf: m[2], nivel: +m[3], custoTroca: +m[4], texto });
}
const cartas = linhasInv.map((c) => {
  const b = brutas.get(c.nome.toLocaleUpperCase("pt-BR"));
  if (!b) throw new Error("carta sem texto: " + c.nome);
  if (b.nivel !== c.nivel || b.custoTroca !== c.custoTroca || b.tipoPdf !== c.tipoPdf) throw new Error("divergência: " + c.nome);
  const carta = {
    chave: `carta:flagelo:${slug(c.nome)}`,
    nome: c.nome,
    nivel: b.nivel,
    tipo: b.tipoPdf === "Talento" ? "ability" : "spell",
    tipoPdf: b.tipoPdf,
    custoTroca: b.custoTroca,
    texto: b.texto,
    categoria: c.categoria,
  };
  // Cartas não têm id no inventário: nas de categoria C ou E a chave é o id de mecânica (Maestro, etapa A).
  if (/[CE]/.test(c.categoria)) carta.mecanica = carta.chave;
  return carta;
});
if (cartas.length !== 21 || brutas.size !== 21) throw new Error(`cartas: ${cartas.length}, brutas: ${brutas.size}`);
const impacto = cartas.find((c) => c.nome === "Impacto Destruidor");
impacto.textoPdf = impacto.texto;
impacto.texto = impacto.texto.replace("Limiar Grave", "Limiar Maior");
if (impacto.texto === impacto.textoPdf) throw new Error("Impacto Destruidor sem Limiar Grave");
impacto.decisoes = ["0.4 Impacto Destruidor: o gatilho é o Limiar Maior, não o Grave (texto ajustado; o do PDF fica em textoPdf)"];
cartas.find((c) => c.nome === "Toque do Flagelo").modelo = "Cartas *-Touched* oficiais (domainTouched)";

const descFlagelo = cartasTxt.find((l) => l.startsWith("O domínio do Flagelo")).replace(/\s+/g, " ").trim();
const flagelo = {
  slug: "flagelo",
  nome: "Flagelo",
  fonte: "Codex Aqua v5, p. 05 e 30–31",
  icone: "modules/aqua-rpg/assets/dominios/flageloIcon.png",
  carta: "modules/aqua-rpg/assets/cartas/FlageloCarta.jpg",
  descricao: descFlagelo,
  notaCartas: "Cartas sem id próprio no inventário: nas de categoria C ou E, mecanica = chave da carta.",
  cartas,
};

const escrever = (rel, obj) => {
  const f = path.join(raiz, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, JSON.stringify(obj, null, 2) + "\n");
  console.log("escrito", rel);
};
escrever("data/classes/pistoleiro.json", pistoleiro);
escrever("data/dominios/flagelo.json", flagelo);
escrever("data/ancestralidades.json", anc);
escrever("data/comunidades.json", com);
