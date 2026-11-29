// Regras da casa (data/casa.js) na Biblioteca e encontros da Masmorra de Ysolde no combate.
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#biblioteca",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s);
  try {
    const B = w.ESCUDO.biblioteca;
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    const ed = q("#bib-ed");
    ver("sistema Regras da casa no filtro", ed && [...ed.options].some(o => o.value === "casa"));
    ed.value = "casa"; ed.dispatchEvent(new w.Event("change", {bubbles:true}));
    const itens = [...d.querySelectorAll("#bib-l [data-id], #bib-l button, #bib-l li")].map(e => e.textContent);
    ver("Hordas na lista", itens.some(t => /Hordas/.test(t)));
    const alvo = [...d.querySelectorAll("#bib-l *")].find(e => /^Hordas/.test(e.textContent.trim()) && e.children.length < 4);
    alvo.click();
    const v = q("#bib-ver");
    ver("abre com as 4 tabelas", v.querySelectorAll("table").length === 4);
    ver("etiqueta Regra da casa", /Regra da casa/.test(v.textContent));
    ver("texto da regra", /um ataque por turno/.test(v.textContent) && /3d8 \+ 3/.test(v.textContent));
    const E = w.ESCUDO.data.combate.ENCOUNTERS;
    ver("encontros só de mortos-vivos (menos o Nótico)", E.length === 5 && !E.some(e => e.m.some(m => /Gárgula|Dúplice|Armadura|Tapete|Espada/.test(m[0]))));
    ver("horda de zumbis 120 PV", E[1].m[0][2] === 120);
  } catch(e){ falhas.push(e.message); }
  console.log("casa: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
}, 120);
