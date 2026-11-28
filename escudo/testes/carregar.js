// Lê um HTML do Escudo e põe dentro dele os CSS e scripts locais (css/, js/, data/),
// para o jsdom rodar o index.html como se fosse um arquivo só.
const fs = require("fs"), path = require("path");
module.exports = function carregar(arquivo){
  const dir = path.dirname(path.resolve(arquivo));
  const ler = r => fs.existsSync(path.join(dir, r)) ? fs.readFileSync(path.join(dir, r), "utf8") : "";   // arquivo só do PC (ex.: data/livro.js) pode faltar
  return fs.readFileSync(arquivo, "utf8")
    .replace(/<link rel="stylesheet" href="(?!https?:)([^"]+)">/g, (m, r) => "<style>" + ler(r) + "</style>")
    .replace(/<script src="(?!https?:)([^"]+)"><\/script>/g, (m, r) => "<script>" + ler(r).replace(/<\/script/g, "<\\/script") + "</script>");
};
