// Lê um HTML do Escudo e põe dentro dele os CSS e scripts locais (css/, js/, data/),
// para o jsdom rodar o index.html como se fosse um arquivo só.
const fs = require("fs"), path = require("path");
// Pacotes de conteúdo: os "Pacote <Sistema>/<Nome> - pacote.json" ao lado da pasta escudo/ (ou os de ESCUDO_PACOTES).
// Entram em ESCUDO.pacotesIniciais, que o js/boot.js usa no lugar do IndexedDB.
function pacotes(dir){
  const raiz = path.dirname(dir), o = {};
  const pastas = process.env.ESCUDO_PACOTES ? [process.env.ESCUDO_PACOTES]
    : fs.readdirSync(raiz).filter(n => /^Pacote /.test(n)).map(n => path.join(raiz, n));
  for (const pasta of pastas) if (fs.existsSync(pasta)) for (const f of fs.readdirSync(pasta)) if (/\.json$/.test(f)){
    let p; try { p = JSON.parse(fs.readFileSync(path.join(pasta, f), "utf8")); } catch(e){ continue; }
    if (p && p.formato === "escudo-pacote") o[p.sistema] = p.dados;
  }
  return o;
}
module.exports = function carregar(arquivo){
  const dir = path.dirname(path.resolve(arquivo));
  const ler = r => fs.existsSync(path.join(dir, r)) ? fs.readFileSync(path.join(dir, r), "utf8") : "";   // arquivo só do PC (ex.: data/livro.js) pode faltar
  return fs.readFileSync(arquivo, "utf8")
    .replace("<script src=\"js/boot.js\">", () => "<script>window.ESCUDO=window.ESCUDO||{};ESCUDO.pacotesIniciais=" + JSON.stringify(pacotes(dir)).replace(/</g, "\\u003c") + ";</script><script src=\"js/boot.js\">")
    .replace(/<link rel="stylesheet" href="(?!https?:)([^"]+)">/g, (m, r) => "<style>" + ler(r) + "</style>")
    .replace(/<script (?:type="escudo\/adiado" )?src="(?!https?:)([^"]+)"><\/script>/g, (m, r) => "<script>" + ler(r).replace(/<\/script/g, "<\\/script") + "</script>");
};
