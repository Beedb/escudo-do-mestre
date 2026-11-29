// Idiomas raros e do Guia do Satomi como escolha nos assistentes 5.5 e 5.0.
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s);
  const muda = (s, v) => { const e = q(s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
  try {
    q("#ch-wizard").click(); q('.cpmenu [data-sis="2024"]').click(); q('.cp [data-a="recomecar"]').click();
    q('.cp [data-pick="cls"][data-v="Bárbaro"]').click(); q('.cp [data-a="avancar"]').click();
    q('.cp [data-pick="bg"][data-v="Andarilho"]').click(); muda('.cp [data-s="species"]', "Oni (Satomi)");
    const s0 = q('.cp [data-s="idiomas.0"]'), grupos = [...s0.querySelectorAll("optgroup")].map(g => g.label);
    ver("grupos " + grupos.join(" / "), grupos.length === 3 && /Raros/.test(grupos[1]) && /Satomi/.test(grupos[2]));
    const tem = v => [...s0.options].some(o => o.value === v);
    ver("raros: Celestial, Infernal, Silvestre", ["Celestial","Infernal","Silvestre","Abissal"].every(tem));
    ver("Satomi: Feérico e Indra", tem("Feérico") && tem("Indra"));
    ver("idioma da própria espécie travado", [...s0.options].find(o => o.value === "Shinsei no Kokumin").disabled);
    muda('.cp [data-s="idiomas.0"]', "Celestial"); muda('.cp [data-s="idiomas.1"]', "Feérico");
    ver("aceita a escolha", q('.cp [data-s="idiomas.0"]').value === "Celestial" && q('.cp [data-s="idiomas.1"]').value === "Feérico");
  } catch(e){ falhas.push("5.5: " + e.message); }
  console.log("idiomas-raros: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
}, 80);
