// Talento Alerta soma na iniciativa: 5.5 = bônus de proficiência; 5.0 = +5. Vale o talento de origem, os escolhidos e o escrito na caixa.
const {JSDOM} = require("jsdom");
const errs = [], falhas = []; let ok = 0;
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(require("./carregar")(process.argv[2]), {runScripts:"dangerously", pretendToBeVisual:true, url:"http://x/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s);
  const MD = w.ESCUDO.fichaMD({blank:() => ({}), WPN:{}, addWeapon(){}});
  const imp = t => { q("#ch-imp").click(); q("#ch-imp-text").value = t; q("#ch-imp-ok").click(); };
  const ini = () => q('[data-out="init"]').textContent.trim();
  const muda = (k, v) => { const e = q('[data-k="' + k + '"]'); e.value = v; e.dispatchEvent(new w.Event(e.tagName === "SELECT" ? "change" : "input", {bubbles:true})); e.dispatchEvent(new w.Event("change", {bubbles:true})); };
  try {
    // 5.5, nível 5 (proficiência +3), Des 14 (+2)
    imp(MD.template("2024").replace("nivel: 1", "nivel: 5"));
    muda("base.des", "14");
    const sem = ini();
    muda("feat", "Alerta");
    ver("5.5 com Alerta de origem: " + sem + " → " + ini(), sem === "+2" && ini() === "+5");
    muda("feat", "Sortudo"); muda("feats", "**Alerta.** Iniciativa melhor.");
    ver("5.5 com Alerta escrito na caixa: " + ini(), ini() === "+5");
    muda("feats", "Fica alerta à noite.");
    ver("palavra 'alerta' minúscula não conta: " + ini(), ini() === "+2");
    // 5.0: +5
    imp(MD.template("2014"));
    muda("base.des", "14"); const s14 = ini();
    muda("feats", "Talentos: Alerta");
    ver("5.0 com Alerta: " + s14 + " → " + ini(), s14 === "+2" && ini() === "+7");
  } catch(e){ falhas.push(e.message); }
  console.log("alerta: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
}, 120);
