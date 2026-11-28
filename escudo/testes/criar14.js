// "Criar personagem" (D&D 5.0): 12 classes, níveis 1 e 5, variando raças. Uso: node criar14.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document, q = s => d.querySelector(".cp14 " + s), qa = s => [...d.querySelectorAll(".cp14 " + s)];
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); if (q(s) && q(s).value !== v && q(s).tagName === "SELECT") throw new Error("valor não ficou " + s + "=" + v); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + q(".cp-aviso").textContent); e.click(); };
const avancar = () => clica('[data-a="avancar"]');
const abrir = () => { d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="2014"]').click(); };
const livre = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); return o.value; };
const tentar = k => { if (q('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]'); };
const marcar = g => { for (let i = 0; i < 60; i++){ const e = qa('[data-m="' + g + '"]').find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
const ficha = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(x => x.id === D.cur); };
let falhas = 0, feitos = 0;
const racas = [["Anão","Anão da Colina"],["Elfo","Alto Elfo"],["Halfling","Robusto"],["Humano","Humano comum"],["Humano","Humano Variante"],["Draconato",null],["Gnomo",null],["Meio-Elfo",null],["Meio-Orc",null],["Tiefling",null],["Elfo","Elfo da Floresta"],["Aasimar",null]];
const antec = ["Acólito","Artesão de Guilda","Artista","Charlatão","Criminoso","Eremita","Forasteiro","Herói do Povo","Marinheiro","Nobre","Órfão","Sábio","Soldado"];
function monta(cls, lvl, raca, sub, bg, opcoes = {}){
  abrir(); clica('[data-a="recomecar"]');
  if (q('[data-pick="race"][data-v="' + raca + '"]')) clica('[data-pick="race"][data-v="' + raca + '"]'); else muda('select[data-s="race"]', raca);
  if (q('[data-s="subrace"]')){ if (sub) muda('[data-s="subrace"]', sub); else livre('[data-s="subrace"]'); }
  ["hv.0","hv.1","me.0","me.1","feat","truqueElfo"].forEach(tentar); avancar();
  clica('[data-pick="cls"][data-v="' + cls + '"]'); muda('[data-s="lvl"]', String(lvl)); tentar("sub"); avancar();
  if (opcoes.dados) q('[data-met="dados"]').click(); clica('[data-a="sugestao"]'); avancar();
  clica('[data-pick="bg"][data-v="' + bg + '"]'); livre('[data-s="align"]');
  for (let i = 0; i < 5; i++) tentar("idiomas." + i);
  ["racaSk.0","racaSk.1","troca.0","troca.1"].forEach(tentar); marcar("skills"); marcar("esp");
  qa('[data-a="rolapers"]').map(b => b.dataset.i).forEach(i => clica('[data-a="rolapers"][data-i="' + i + '"]'));
  const n = q('[data-s="name"]'); n.value = cls; n.dispatchEvent(new w.Event("input", {bubbles:true})); avancar();
  if (opcoes.ouro){ q('[data-modoeq="ouro"]').click(); if (!q('[data-a="avancar"]').disabled) throw new Error("avançou sem rolar ouro"); clica('[data-a="ouro"]'); }
  else for (let i = 0; i < 12; i++){ const s = qa('select[data-s^="armas."]').find(x => !x.value); if (!s) break; livre('[data-s="' + s.dataset.s + '"]'); }
  const grupos = [...new Set(qa('[data-m^="magia."]').map(e => e.dataset.m))]; grupos.slice().reverse().forEach(g => { const e = qa('[data-m="' + g + '"]').find(x => !x.disabled && !x.checked); if (e) e.click(); }); grupos.forEach(marcar);
  avancar(); if (q(".cp-falta")) throw new Error(q(".cp-falta").textContent); avancar();
  if (!d.querySelector(".cp14").hidden) throw new Error("não fechou");
  return ficha();
}
setTimeout(() => {
  const classes = ["Bárbaro","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guerreiro","Ladino","Mago","Monge","Paladino","Patrulheiro"];
  classes.forEach((cls, i) => [1, 5].forEach((lvl, j) => {
    const [r, s] = racas[(i + j * 6) % 12], bg = antec[(i + j * 12) % 13], rot = [cls, lvl, r, s, bg].join(" ");
    try {
      const c = monta(cls, lvl, r, s, bg, {dados: j === 1}), p = [];
      if (c.ed !== "2014" || c.cls !== cls || c.lvl !== lvl || c.species !== r || c.bg !== bg) p.push("básico");
      if (!c.equip || !(c.coins.po > 0)) p.push("equipamento");
      if (/qualquer|armas? (simples|marciais)/i.test(c.equip)) p.push("arma genérica no texto: " + c.equip);
      if (Object.keys(c.skills).length < 4) p.push("perícias " + Object.keys(c.skills));
      if (!c.traits.includes("Ideal:")) p.push("personalidade " + c.traits.slice(0,80));
      if (["Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Mago"].includes(cls) && !Object.keys(c.spells).length) p.push("sem magias");
      if (!c.langs.startsWith("Comum")) p.push("idiomas");
      if (p.length) throw new Error(p.join("; "));
      feitos++;
    } catch(e){ falhas++; console.log("FALHA", rot, "-", e.message); const x = q('[data-a="fechar"]'); if (x) x.click(); }
  }));
  try {
    let c = monta("Guerreiro", 1, "Anão", "Anão da Montanha", "Soldado", {ouro:true});
    if (!(c.coins.po >= 50 && c.coins.po <= 200) || c.equip || c.bonus.con !== 2 || c.bonus.for !== 2 || c.base.for !== 15) throw new Error("ouro/bônus " + JSON.stringify([c.coins, c.equip, c.bonus]));
    c = monta("Ladino", 1, "Elfo", "Alto Elfo", "Marinheiro");   // Percepção repetida (raça x antecedente) vira troca
    if (Object.keys(c.skills).length !== 7 || Object.values(c.skills).filter(v => v === 2).length !== 2 || !c.spells[0]) throw new Error("troca/especialização " + JSON.stringify([c.skills, c.spells]));
    c = monta("Mago", 1, "Humano", "Humano Variante", "Sábio");
    if (Object.values(c.bonus).reduce((a,b) => a+b, 0) !== 2 || !/Talentos:/.test(c.feats) || Object.keys(c.skills).length !== 5) throw new Error("variante " + JSON.stringify([c.bonus, c.skills, c.feats]));
    console.log("ouro, perícia repetida e Humano Variante ok");
  } catch(e){ falhas++; console.log("FALHA especiais -", e.message); }
  console.log("assistente 5.0:", feitos, "ok,", falhas, "falhas | erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length ? 1 : 0);
}, 600);
