// Duas abas: quando outra aba salva encontros, esta pega o estado novo e não apaga com o velho.
const {JSDOM} = require("jsdom");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(require("./carregar.js")(process.argv[2]), {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#combate",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s);
  try {
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    const key = Object.keys(w.localStorage).find(k => /vigilia-inimigos/.test(k)) || "vigilia-inimigos-v2";
    const velho = JSON.parse(w.localStorage.getItem(key));
    const novo = Object.assign({}, velho, {custom:[{label:"Da outra aba", m:[["Goblin",15,7,2]]}]});
    const val = JSON.stringify(novo);
    w.localStorage.setItem(key, val);
    w.dispatchEvent(new w.StorageEvent("storage", {key, newValue:val}));
    ver("mostra o encontro salvo na outra aba", /Da outra aba/.test(q("#enc").textContent));
    q("#btn-row").click(); // qualquer ação que salva
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    q("[data-askdel]") && 0;
    ver("ao salvar de novo não apaga", /Da outra aba/.test(w.localStorage.getItem(key)));
  } catch(e){ falhas.push(e.message); }
  console.log("abas: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
}, 120);
