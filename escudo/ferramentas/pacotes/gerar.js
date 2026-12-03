#!/usr/bin/env node
// Gera os pacotes de conteúdo (JSON) a partir dos arquivos data/*.js e o esqueleto vazio que o site usa sem pacote.
// Uso: node gerar.js <pasta-de-saida> [sistema ...]     (sem sistema = todos os que já foram migrados)
const vm = require("vm"), fs = require("fs"), path = require("path");
const DATA = path.resolve(__dirname, "../../data");

// sistema -> arquivos de data/ que o formam (na ordem em que o site os carrega), com:
//   pega   caminhos (a.b.c) de ESCUDO.data que vão para o pacote; sem "pega", vale o que os arquivos definem (chaves)
//   comuns caminhos que também ficam no "provisório" porque a outra edição ainda usa (tabelas de D&D comuns às duas)
// Tudo o que os arquivos têm e não foi para pacote é escrito em data/<provisorio>.js, até o sistema dono migrar.
const SISTEMAS = {
  t20: {nome:"Tormenta20", pasta:"Pacote Tormenta20", migrado:true},   // já é só pacote: aqui entra apenas no esqueleto
  dnd55: {nome:"D&D 5.5", pasta:"Pacote D&D 5.5", provisorio:"dnd50-provisorio.js",
    arquivos:["monstros-dnd.js", "dnd.js", "dnd-armas.js", "dnd-equipamento.js", "magias.js", "magias-subclasse.js", "limites.js", "caracteristicas.js", "livro.js", "regras.js"],
    pega:["dnd.SKILLS", "dnd.ARMOR", "dnd.SLOTS", "dnd.ALIGN", "dnd.STD", "dnd.WEAPONS", "dnd.GEAR", "dnd.SPECIES24", "dnd.BG24", "dnd.SUB24",
      "equip.c24", "equip.b24", "magias.2024", "subMagias.2024", "limites.2024", "caracteristicas.2024",
      "livro.classes.2024", "livro.racas.2024", "livro.talentos.2024", "livro.magias.2024", "regras.2024",
      "combate.TYPES", "combate.CRXP", "combate.BUDGET", "combate.MONSTERS_RAW"],
    comuns:["dnd.SKILLS", "dnd.ARMOR", "dnd.SLOTS", "dnd.ALIGN", "dnd.STD", "dnd.WEAPONS", "dnd.GEAR", "combate.TYPES", "combate.CRXP", "combate.BUDGET"]}
};

const esqueleto = v => Array.isArray(v) ? [] : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, Array.isArray(x) ? [] : x && typeof x === "object" ? {} : typeof x === "string" ? "" : typeof x === "number" ? 0 : x])) : v;

function roda(arquivos){
  const w = {}; w.window = w; vm.createContext(w);
  for (const f of arquivos) vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), w, {filename:f});
  return w.ESCUDO.data;
}
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const ler = (o, caminho) => caminho.split(".").reduce((x, k) => x === undefined || x === null ? undefined : x[k], o);
function poe(o, caminho, v){ const p = caminho.split("."); let x = o; p.slice(0, -1).forEach(k => { x = x[k] = x[k] || {}; }); x[p[p.length - 1]] = v; }
function tira(o, caminho){ const p = caminho.split("."), pais = [o]; let x = o;
  for (const k of p.slice(0, -1)){ x = x && x[k]; pais.push(x); } if (!x) return; delete x[p[p.length - 1]];
  for (let i = pais.length - 1; i > 0; i--) if (pais[i] && Object.keys(pais[i]).length === 0) delete pais[i - 1][p[i - 1]]; }
const clone = v => JSON.parse(JSON.stringify(v));
const conta = v => Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0;
const uniao = (a, b) => { for (const [k, v] of Object.entries(b)) a[k] = v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object" && !Array.isArray(a[k]) ? uniao(a[k], v) : v; return a; };

const [saida, ...pedidos] = process.argv.slice(2);
if (!saida) { console.error("Uso: node gerar.js <pasta-do-projeto> [sistema ...]   (grava em <pasta>/<Pacote ...>/ e em data/)"); process.exit(1); }
const quais = pedidos.length ? pedidos : Object.keys(SISTEMAS), vazio = {};
for (const sis of quais){
  const S = SISTEMAS[sis]; if (!S) { console.error("sistema desconhecido: " + sis); process.exit(1); }
  if (S.migrado){
    const p = JSON.parse(fs.readFileSync(path.join(saida, S.pasta, S.nome + " - pacote.json"), "utf8"));
    for (const k of Object.keys(p.dados)) uniao(vazio, {[k]: esqueleto(p.dados[k])});
    console.log(sis, "já é pacote: só o esqueleto"); continue;
  }
  const D = roda(S.arquivos), dados = {}, contagens = {};
  if (S.pega){
    for (const c of S.pega){ const v = ler(D, c); if (v === undefined) throw new Error(sis + ": faltou ESCUDO.data." + c); poe(dados, c, clone(v)); }
  } else for (const k of S.chaves){ if (D[k] === undefined) throw new Error(sis + ": faltou ESCUDO.data." + k); dados[k] = clone(D[k]); }
  if (!igual(clone(D), D)) throw new Error(sis + " tem algo que o JSON não guarda (função, undefined...)");
  for (const k of Object.keys(dados)){ contagens[k] = conta(dados[k]); uniao(vazio, {[k]: esqueleto(dados[k])}); }
  const pasta = path.join(saida, S.pasta); fs.mkdirSync(pasta, {recursive:true});
  const arq = path.join(pasta, S.nome + " - pacote.json");
  fs.writeFileSync(arq, JSON.stringify({formato:"escudo-pacote", versao:1, sistema:sis, nome:S.nome, gerado:new Date().toISOString().slice(0, 10), contagens, dados}));
  console.log(sis, Object.entries(contagens).map(([k, n]) => k + ":" + n).join(" "), "->", arq, (fs.statSync(arq).size / 1024).toFixed(0) + " KB");
  if (S.provisorio){
    const resto = clone(D); (S.pega || []).filter(c => !(S.comuns || []).includes(c)).forEach(c => tira(resto, c));
    fs.writeFileSync(path.join(DATA, S.provisorio), "/* PROVISÓRIO: o que sobrou dos arquivos de dados depois de tirar " + S.nome + " (que vem do pacote). Some quando a outra edição virar pacote. Gerado por ferramentas/pacotes/gerar.js */\n" +
      "window.ESCUDO = window.ESCUDO || {}; ESCUDO.data = ESCUDO.data || {};\nESCUDO.boot.junta(ESCUDO.data, " + JSON.stringify(resto) + ");\n");
    console.log("   provisório:", S.provisorio, (fs.statSync(path.join(DATA, S.provisorio)).size / 1024).toFixed(0) + " KB");
  }
}
if (process.env.ESQUELETO) fs.writeFileSync(path.join(DATA, "vazio.js"),
  "/* Formato dos dados de cada sistema, sem conteúdo (listas e tabelas vazias). Gerado por ferramentas/pacotes/gerar.js; o site usa isto até importar o pacote. */\n" +
  "window.ESCUDO = window.ESCUDO || {}; ESCUDO.data = ESCUDO.data || {};\n" + Object.entries(vazio).map(([k, v]) => "ESCUDO.data." + k + " = " + JSON.stringify(v) + ";").join("\n") + "\n");
