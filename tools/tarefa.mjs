// Fecha uma tarefa: confere (check + test), commita tudo e faz push.
// Uso: npm run tarefa -- "mensagem do commit"     (--sem-push para só commitar)
import { run, verificar } from "./lib/release.mjs";

const args = process.argv.slice(2);
const semPush = args.includes("--sem-push");
const mensagem = args.filter(a => a !== "--sem-push").join(" ").trim();
if (!mensagem) {
  console.error('Uso: npm run tarefa -- "mensagem do commit"');
  process.exit(1);
}

try {
  verificar();
  run("git", ["add", "-A"]);
  // Defesa extra além do .gitignore: nenhum PDF ou .fonte/ pode ir para o repositório (regra 3).
  const staged = run("git", ["diff", "--cached", "--name-only"], { capture: true }).split("\n").filter(Boolean);
  const ruins = staged.filter(f => /\.pdf$/i.test(f) || f.startsWith(".fonte/"));
  if (ruins.length) {
    run("git", ["reset", "-q"]);
    throw new Error(`Arquivos proibidos no commit: ${ruins.join(", ")}`);
  }
  if (!staged.length) {
    console.log("Nada para commitar.");
    process.exit(0);
  }
  run("git", ["commit", "-m", mensagem]);
  if (!semPush) run("git", ["push", "-u", "origin", "HEAD"]);
  console.log(`Tarefa commitada${semPush ? "" : " e enviada"}: ${mensagem}`);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
