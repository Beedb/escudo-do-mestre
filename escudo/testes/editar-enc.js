// Editar encontros salvos no Combate: carrega no Montar encontro, Salvar troca no lugar, Cancelar volta ao normal.
const {JSDOM} = require("jsdom");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(require("./carregar.js")(process.argv[2]), {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#combate",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
  try {
    w.dispatchEvent(new w.HashChangeEvent("hashchange"));
    // salva um encontro novo
    q("#e-name").value = "Teste"; const r = q("#rows .rw");
    r.querySelector('[data-f="name"]').value = "Goblin"; r.querySelector('[data-f="ac"]').value = 15; r.querySelector('[data-f="hp"]').value = 7; r.querySelector('[data-f="qty"]').value = 3;
    q("#btn-save").click();
    const btn = qa("[data-editenc]").find(b => /Teste/.test(b.closest(".er").textContent));
    ver("botão editar no salvo", !!btn);
    btn.click();
    ver("carrega nome e linhas", q("#e-name").value === "Teste" && qa("#rows .rw").length === 1 && q('#rows [data-f="qty"]').value === "3");
    ver("mostra modo edição", q("#btn-save").textContent === "Salvar alterações" && !q("#btn-cancel-ed").hidden && /Editando: Teste/.test(q("#e-editando").textContent));
    const n0 = qa("#enc .er").length;
    q("#e-name").value = "Teste 2"; q('#rows [data-f="qty"]').value = 5; q("#btn-save").click();
    ver("troca no lugar, sem duplicar", qa("#enc .er").length === n0 && /Teste 2/.test(q("#enc").textContent) && /5× Goblin/.test(q("#enc").textContent) && !/\bTeste\b(?! 2)/.test(q("#enc").textContent));
    ver("sai do modo edição", q("#btn-save").textContent === "Salvar" && q("#btn-cancel-ed").hidden);
    // cancelar
    qa("[data-editenc]")[0].click(); q("#btn-cancel-ed").click();
    ver("cancelar limpa o montador", q("#e-name").value === "" && q("#btn-cancel-ed").hidden);
    // encontro da sessão: editar vira seu e esconde o original
    const s = qa('[data-editenc^="s"]')[0];
    if (s){ const lab = s.closest(".er").querySelector(".t").textContent, tot = qa("#enc .er").length; s.click(); q("#btn-save").click();
      ver("editar da sessão vira seu, sem duplicar", qa("#enc .er").length === tot && qa('[data-editenc^="s"]').every(b => b.closest(".er").querySelector(".t").textContent !== lab)); }
  } catch(e){ falhas.push(e.message); }
  console.log("editar-enc: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
}, 120);
