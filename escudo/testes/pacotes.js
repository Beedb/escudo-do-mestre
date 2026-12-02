// Pacotes de conteúdo: importar, recusar arquivo ruim sem perder o bom, recarregar, remover e funcionar sem IndexedDB.
// Uso: node pacotes.js ../index.html ["caminho do pacote real.json"]
const {JSDOM} = require("jsdom"), fs = require("fs");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);

/* IndexedDB de mentira, só com o que o site usa. O "disco" sobrevive à recarga. */
function idbFalso(disco){
  const depois = f => setTimeout(f, 0);
  return {open(nome){
    const r = {}; const novo = !disco[nome]; const db = disco[nome] = disco[nome] || {};
    r.result = {close(){}, createObjectStore(s, o){ db[s] = {kp:o && o.keyPath, m:new Map(), n:0}; return {createIndex(){}}; },
      transaction(s){
        const t = {objectStore(){ const S = db[s], faz = f => { const q = {}; q.result = f(); depois(() => q.onsuccess && q.onsuccess()); return q; };
          return {get:k => faz(() => S.m.get(k)), getAll:() => faz(() => [...S.m.values()]), delete:k => faz(() => { S.m.delete(k); }),
            put:(v, k) => faz(() => { if (disco.falha) return; S.m.set(S.kp ? v[S.kp] : k, JSON.parse(JSON.stringify(v))); }),
            add:v => faz(() => { v.id = ++S.n; S.m.set(v.id, v); })}; }};
        setTimeout(() => disco.falha && s === "p" ? t.onabort && t.onabort() : t.oncomplete && t.oncomplete(), 1);
        return t; }};
    depois(() => { if (novo && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess && r.onsuccess(); });
    return r;
  }};
}
const abre = disco => new Promise(pronto => {
  const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#config",
    beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; if (disco) w.indexedDB = idbFalso(disco); w.addEventListener("error", e => errs.push(e.message)); }});
  setTimeout(() => pronto(dom.window), 250);
});
const espera = ms => new Promise(r => setTimeout(r, ms));

function exemplo(){
  const b = {n:"X", t:"texto", texto:"texto", classe:"X", dominios:["A", "B"], evasao:10, pv:6, habs:[], num:1, grupo:"dominio", patamar:1, dano:"d8", limiares:[5, 11], tipo:"Comum"};
  const dados = {}, contagens = {};
  "classes subclasses ancestralidades comunidades dominios cartas formas armas armaduras itens consumiveis adversarios exemplos ambientes regras".split(" ").forEach(k => { dados[k] = [Object.assign({}, b)]; contagens[k] = 1; });
  return {formato:"escudo-pacote", versao:1, sistema:"dh", nome:"<b>Teste</b>", contagens, dados};
}
async function escolhe(w, txt){
  const i = w.document.querySelector("#pac-arq");
  Object.defineProperty(i, "files", {configurable:true, value:[new w.File([txt], "p.json", {type:"application/json"})]});
  i.dispatchEvent(new w.Event("change", {bubbles:true}));
  await espera(250);
}

(async () => {
  try {
    const disco = {};
    let w = await abre(disco), q = s => w.document.querySelector(s);
    ver("começa sem pacote", /nenhum pacote importado/.test(q("#cfg-pacotes").textContent));
    ver("sem pacote devolve null", await w.ESCUDO.pacotes.pega("dh") === null);
    let avisos = 0; w.document.addEventListener("escudo:pacote", () => avisos++);

    const bom = exemplo(), muda = f => { const p = exemplo(); f(p); return JSON.stringify(p); };
    await escolhe(w, JSON.stringify(bom));
    ver("importa pela tela", /Cartas: 1/.test(q("#cfg-pacotes").textContent) && /importado\./.test(q("#pac-msg").textContent));
    ver("avisa o resto do site", avisos === 1);
    ver("nome do arquivo não vira HTML", !q("#cfg-pacotes small b") && /<b>Teste<\/b>/.test(q("#cfg-pacotes").textContent));
    ver("pega os dados", (await w.ESCUDO.pacotes.pega("dh")).cartas.length === 1);

    const ruins = {"não é JSON":"oi", "JSON nulo":"null", "backup do site":'{"app":"escudo-do-mestre","dados":{}}',
      "outro sistema":muda(p => p.sistema = "xyz"), "sistema 'constructor'":muda(p => p.sistema = "constructor"), "versão nova":muda(p => p.versao = 99), "sem versão":muda(p => delete p.versao),
      "lista faltando":muda(p => delete p.dados.cartas), "lista vazia":muda(p => { p.dados.armas = []; p.contagens.armas = 0; }),
      "contagem diferente":muda(p => p.contagens.adversarios = 2), "item sem campo":muda(p => delete p.dados.cartas[0].texto), "item nulo":muda(p => p.dados.itens[0] = null)};
    for (const [n, t] of Object.entries(ruins)){
      await escolhe(w, t);
      ver("recusa: " + n, /Nada foi trocado/.test(q("#pac-msg").textContent) && (await w.ESCUDO.pacotes.pega("dh") || {cartas:[]}).cartas.length === 1);
    }
    disco.falha = true;
    await escolhe(w, muda(p => p.nome = "Outro"));
    disco.falha = false;
    ver("falha ao gravar mantém o anterior", /Nada foi trocado/.test(q("#pac-msg").textContent) && !!(await w.ESCUDO.pacotes.pega("dh")));
    ver("pacote fora do localStorage", !Object.keys(w.localStorage).some(k => /pacote/.test(k)));
    w.close();

    w = await abre(disco); q = s => w.document.querySelector(s);
    ver("continua depois de recarregar", /Cartas: 1/.test(q("#cfg-pacotes").textContent));
    const real = process.argv[3];
    if (real){
      const txt = fs.readFileSync(real, "utf8"), o = JSON.parse(txt);
      await escolhe(w, txt); await espera(600);
      const d = await w.ESCUDO.pacotes.pega("dh");
      ver("pacote real entra inteiro", !!d && Object.keys(o.contagens).every(k => d[k].length === o.contagens[k]) && new RegExp("Cartas: " + o.contagens.cartas).test(q("#cfg-pacotes").textContent));
    }
    q("[data-pac-x]").click();
    ver("pede confirmação para remover", !!q("[data-pac-sim]") && !!(await w.ESCUDO.pacotes.pega("dh")));
    q("[data-pac-nao]").click(); await espera(60);
    ver("cancelar mantém", !!q("[data-pac-x]"));
    q("[data-pac-x]").click(); q("[data-pac-sim]").click(); await espera(80);
    ver("remove", /nenhum pacote importado/.test(q("#cfg-pacotes").textContent) && await w.ESCUDO.pacotes.pega("dh") === null);
    w.close();

    w = await abre(null); q = s => w.document.querySelector(s);
    ver("sem IndexedDB só avisa", /não deixou abrir os pacotes/.test(q("#cfg-pacotes").textContent) && !!q("#cfg-bk"));
    ver("sem IndexedDB pega devolve null", await w.ESCUDO.pacotes.pega("dh") === null);
  } catch(e){ falhas.push(e.stack); }
  console.log("pacotes: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(falhas.length ? 1 : 0);
})();
