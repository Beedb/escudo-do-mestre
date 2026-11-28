// Exporta para JSON os dados do site que os extratores usam. Uso: node dump.js saida.json
global.window = global; const fs = require("fs"), p = require("path"), R = p.join(__dirname, "..", "..");
for (const f of ["data/dnd.js", "data/caracteristicas.js", "data/magias.js"]) (0, eval)(fs.readFileSync(p.join(R, f), "utf8"));
const D = ESCUDO.data;
fs.writeFileSync(process.argv[2], JSON.stringify({car: D.caracteristicas, SUB24: D.dnd.SUB24, SUB14: D.dnd.SUB14, SPECIES24: D.dnd.SPECIES24, RACES14: D.dnd.RACES14, BG24: D.dnd.BG24, magias: D.magias}));
