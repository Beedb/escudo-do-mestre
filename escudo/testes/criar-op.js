// "Criar agente" (Ordem Paranormal): as 3 classes com todas as 26 origens, em NEX variados. Uso: node criar-op.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document, q = s => d.querySelector(".cpop " + s), qa = s => [...d.querySelectorAll(".cpop " + s)];
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + q(".cp-aviso").textContent); e.click(); };
const avancar = () => clica('[data-a="avancar"]');
const livre = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); };
const marcar = g => { for (let i = 0; i < 60; i++){ const e = qa('[data-m="' + g + '"]').find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
const digita = (s, v) => { q(s).value = v; q(s).dispatchEvent(new w.Event("input", {bubbles:true})); };
let falhas = 0, feitos = 0, origens;
function monta(cls, origem, nex, equip){
  d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="op"]').click(); clica('[data-a="recomecar"]');
  if (!q('[data-a="avancar"]').disabled) throw new Error("avançou sem nome");
  digita('[data-s="name"]', cls + " " + origem); avancar();
  muda('[data-s="nex"]', String(nex)); clica('[data-a="menos"][data-i="for"]');
  for (let i = 0; i < 40; i++){ const b = ["int","pre","agi","vig","for"].map(a => q('[data-a="mais"][data-i="' + a + '"]')).filter(b => !b.disabled && b.dataset.i !== "for")[0]; if (!b) break; b.click(); }
  avancar(); clica('[data-pick="origem"][data-v="' + origem + '"]'); if (q('[data-s="amn.0"]')){ livre('[data-s="amn.0"]'); livre('[data-s="amn.1"]'); } avancar();
  clica('[data-pick="cls"][data-v="' + cls + '"]'); if (q('[data-s="trilha"]')) livre('[data-s="trilha"]'); if (cls === "Ocultista") marcar("rituais"); avancar();
  ["par1","par2"].forEach(k => { if (q('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]'); }); marcar("livres"); ["perito.0","perito.1"].forEach(k => { if (q('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]'); }); avancar();
  clica('[data-a="idade"]'); if (equip){ muda('[data-add="armas"]', "Faca"); muda('[data-add="itens"]', "Proteção leve"); muda('[data-add="itens"]', "Corda"); clica('[data-a="tirar"][data-i="itens.1"]'); }
  avancar(); if (q(".cp-falta")) throw new Error(q(".cp-falta").textContent); avancar();
  if (!d.querySelector(".cpop").hidden) throw new Error("não fechou");
  const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(x => x.id === D.cur);
}
setTimeout(() => {
  origens = Object.keys(w.ESCUDO.data.op.ORIG);
  const O = w.ESCUDO.data.op, extra = {Combatente:1, Especialista:7, Ocultista:3};
  ["Combatente","Especialista","Ocultista"].forEach((cls, i) => origens.forEach((o, j) => {
    const nex = [5,5,5,20,55,99][j % 6];
    try {
      const c = monta(cls, o, nex, j % 2 === 0), p = [];
      // total de treinadas = 2 da origem + 2 fixas/pares + livres base; repetidas não reduzem o total
      const esperado = 2 + (cls === "Especialista" ? 0 : 2) + extra[cls] + c.at.int;
      const tem = Object.keys(c.per).length;
      if (tem !== esperado) p.push("perícias " + tem + " esperado " + esperado + " " + Object.keys(c.per));
      if (c.ed !== "op" || c.cls !== cls || c.origem !== o || c.nex !== nex) p.push("básico");
      if (c.at.for !== 0) p.push("força " + c.at.for);
      const soma = Object.values(c.at).reduce((a,b) => a+Math.max(0,b-1), 0), certo = 5 + [20,50,80,95].filter(n => nex >= n).length;
      if (soma !== certo) p.push("pontos " + soma + "/" + certo);
      if ((nex >= 10) !== !!c.trilha) p.push("trilha");
      if (cls === "Ocultista" && c.rituais.split("\n").length < 3) p.push("rituais");
      if (j % 2 === 0 && (!c.opAtk.length || c.prot !== "leve" || c.inv.some(x => x.n === "Corda"))) p.push("equipamento " + JSON.stringify([c.opAtk.length, c.prot, c.inv]));
      if (!/Idade: \d+/.test(c.traits)) p.push("idade");
      if (p.length) throw new Error(p.join("; "));
      feitos++;
    } catch(e){ falhas++; console.log("FALHA", cls, o, nex, "-", e.message); const x = q('[data-a="fechar"]'); if (x) x.click(); }
  }));
  console.log("origens:", origens.length, "| agentes:", feitos, "ok,", falhas, "falhas | erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length ? 1 : 0);
}, 600);
