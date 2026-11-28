// Multiclasse dentro do "Criar personagem" (D&D 5.5, 5.0 e T20). Uso: node criar-multi.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document;
let raiz = ".cp", falhas = 0, feitos = 0;
const q = s => d.querySelector(raiz + " " + s), qa = s => [...d.querySelectorAll(raiz + " " + s)];
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; if (e.value !== String(v)) throw new Error("valor recusado " + s + " = " + v); e.dispatchEvent(new w.Event("change", {bubbles:true})); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + q(".cp-aviso").textContent); e.click(); };
const livre = (s, pula) => { const o = [...q(s).options].filter(o => o.value && !o.disabled)[pula || 0]; if (!o) throw new Error("sem opção " + s); muda(s, o.value); };
const marcar = g => { for (let i = 0; i < 80; i++){ const e = qa('[data-m="' + g + '"]').find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
const digita = (s, v) => { q(s).value = v; q(s).dispatchEvent(new w.Event("input", {bubbles:true})); };
const confere = (nome, ok) => { if (ok) feitos++; else { falhas++; console.log("FALHA", nome, "::", (q(".cp-corpo") || {textContent:""}).textContent.slice(-300), "::", JSON.stringify((atual() || {}).multi)); } };
const aviso = () => q(".cp-aviso").textContent;
const atual = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(x => x.id === D.cur); };
function abre(sis, classe){ raiz = classe; d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="' + sis + '"]').click(); clica('[data-a="recomecar"]'); }
// avança resolvendo o que o aviso pedir
function segue(resolve){ for (let i = 0; i < 25 && q('[data-a="avancar"]').disabled; i++) resolve(aviso()); clica('[data-a="avancar"]'); }

function dnd(sis, raizCls, passoClasse){
  abre(sis, raizCls);
  const v14 = sis !== "2024" && raizCls === ".cp14";
  const ate = () => {
    if (v14){ clica('[data-pick="race"][data-v="Anão"]'); livre('[data-s="subrace"]'); clica('[data-a="avancar"]'); }
    clica('[data-pick="cls"][data-v="Guerreiro"]'); muda('[data-s="lvl"]', "5"); livre('[data-s="sub"]');
  };
  ate();
  muda('[data-s="mcAdd"]', "Ladino"); muda('[data-s="multi.0.lvl"]', "3"); muda('[data-s="mcAdd"]', "Mago"); muda('[data-s="multi.1.lvl"]', "2");
  confere(sis + " pede subclasse extra", q('[data-a="avancar"]').disabled && /subclasse de /.test(aviso()));
  livre('[data-s="multi.0.sub"]'); if (q('[data-s="multi.1.sub"]')) livre('[data-s="multi.1.sub"]');
  confere(sis + " resumo", /Guerreiro 5 \/ Ladino 3 \/ Mago 2/.test(q(".cp-corpo").textContent) && /nível de personagem 10/.test(q(".cp-corpo").textContent));
  muda('[data-s="multi.1.lvl"]', "20");
  confere(sis + " teto 20", q('[data-s="multi.1.lvl"]').value === "12" && !q('[data-s="mcAdd"]'));
  muda('[data-s="multi.1.lvl"]', "2"); if (q('[data-s="multi.1.sub"]') && !q('[data-s="multi.1.sub"]').value) livre('[data-s="multi.1.sub"]');
  muda('[data-s="mcAdd"]', "Monge"); clica('[data-a="mcdel"][data-i="2"]');
  confere(sis + " tirar", !q('[data-s="multi.2.lvl"]'));
  clica('[data-a="avancar"]');
  let magias = 0, avisoReq = false;
  for (let p = 0; p < 6 && !d.querySelector(raiz).hidden; p++){
    if (q(".cp-res")){
      if (qa(".cp-falta").some(e => /Ainda falta/.test(e.textContent))) throw new Error(q(".cp-falta").textContent);
      confere(sis + " revisão", /Guerreiro 5 .*Ladino 3 .*Mago 2/.test(q(".cp-res").textContent));
      clica('[data-a="avancar"]'); break;
    }
    if (q('[data-pick="bg"]') && !v14){ q('[data-pick="bg"]').click(); livre('[data-s="species"]'); if (q('[data-s="subrace"]')) livre('[data-s="subrace"]'); }
    if (q('[data-pick="bg"]') && v14){ q('[data-pick="bg"]').click(); livre('[data-s="align"]'); }
    if (q('[data-pick="align"]')) q('[data-pick="align"]').click();
    if (q('[data-s^="val."]')) ["for","des","con","int","sab","car"].forEach(a => livre('[data-s="val.' + a + '"]'));
    if (q('[data-s="mais2"]')){ livre('[data-s="mais2"]'); livre('[data-s="mais1"]'); }
    qa("details").forEach(x => x.open = true);
    marcar("skills"); if (q('[data-s="multi.0.skill"]')) livre('[data-s="multi.0.skill"]', 1);
    marcar("skills"); marcar("esp");
    qa('[data-m^="mmagia."]').length && ["0","1"].forEach(n => marcar("mmagia.1." + n)); magias = Math.max(magias, qa('[data-m^="mmagia."]:checked').length);
    if (q('[data-s="name"]')) digita('[data-s="name"]', "Teste MC " + sis);
    ["idiomas","racaSk","troca"].forEach(k => qa('[data-s^="' + k + '."]').forEach(e => { if (!e.value) livre('[data-s="' + e.dataset.s + '"]'); }));
    ["humSk","humFeat","elfSk","primSk"].forEach(k => { if (q('[data-s="' + k + '"]') && !q('[data-s="' + k + '"]').value) livre('[data-s="' + k + '"]'); });
    qa('[data-s^="armas."]').forEach(e => { if (!e.value) livre('[data-s="' + e.dataset.s + '"]'); });
    if (q('[data-a="avancar"]').disabled) throw new Error("preso: " + aviso());
    clica('[data-a="avancar"]');
  }
  const c = atual();
  confere(sis + " ficha", c.cls === "Guerreiro" && c.lvl === 10 && c.multi.length === 2 && c.multi[0].cls === "Ladino" && c.multi[0].lvl === 3 && !!c.multi[0].sub && c.multi[1].lvl === 2);
  confere(sis + " magias do Mago", magias > 0 && Object.values(c.spells).join("\n").trim().split("\n").length >= magias);
  confere(sis + " especialização", Object.values(c.skills).filter(x => x === 2).length === 2);
  confere(sis + " tela da ficha", /Ladino/.test(d.querySelector("#sheet").textContent) && !/NaN|undefined/.test(d.querySelector("#sheet").textContent));
}

function t20(){
  abre("t20", ".cpt20");
  ["int","con","des","sab","car"].forEach(a => muda('[data-s="pts.' + a + '"]', "2")); clica('[data-a="avancar"]');
  clica('[data-pick="race"][data-v="Anão"]'); clica('[data-a="avancar"]');
  clica('[data-pick="cls"][data-v="Guerreiro"]'); muda('[data-s="lvl"]', "3");
  muda('[data-s="mcAdd"]', "Arcanista"); muda('[data-s="multi.0.lvl"]', "2");
  confere("t20 pede caminho", /caminho/.test(aviso()));
  muda('[data-s="multi.0.caminho"]', "Feiticeiro"); livre('[data-s="multi.0.linhagem"]');
  muda('[data-s="mcAdd"]', "Bardo");
  confere("t20 pede escolas", /escolas de magia de Bardo|magias de Arcanista/.test(aviso()));
  marcar("m.0.magias"); marcar("m.1.escolas"); marcar("m.1.magias");
  const escolhidas = qa('[data-m^="m."][data-m$=".magias"]:checked').length;
  confere("t20 resumo", /Guerreiro 3 \/ Arcanista 2 \/ Bardo 1/.test(q(".cp-corpo").textContent));
  clica('[data-a="avancar"]'); q('[data-pick="origem"]').click();
  [0,1].forEach(i => { if (q('[data-s="benef.' + i + '"]')) livre('[data-s="benef.' + i + '"]'); if (q('[data-s="det.' + i + '"]')) digita('[data-s="det.' + i + '"]', "x"); }); clica('[data-a="avancar"]');
  [0,1].forEach(i => { if (q('[data-s="par.' + i + '"]')) livre('[data-s="par.' + i + '"]'); }); marcar("skCls"); [0,1].forEach(i => { if (q('[data-s="racaSk.' + i + '"]')) livre('[data-s="racaSk.' + i + '"]'); }); marcar("skInt"); clica('[data-a="avancar"]');
  marcar("concedidos"); clica('[data-a="avancar"]');
  ["simples","marcial","armadura"].forEach(k => { if (q('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]'); }); if (q('[data-a="ouro"]')) clica('[data-a="ouro"]');
  confere("t20 dinheiro do nível total", /6º nível/.test(q(".cp-corpo").textContent)); clica('[data-a="avancar"]');
  digita('[data-s="name"]', "Teste MC T20"); clica('[data-a="avancar"]');
  if (q(".cp-falta")) throw new Error(q(".cp-falta").textContent);
  clica('[data-a="avancar"]');
  const c = atual();
  confere("t20 ficha", c.cls === "Guerreiro" && c.lvl === 6 && c.multi.map(x => x.cls + x.lvl).join() === "Arcanista2,Bardo1" && c.multi[0].caminho === "Feiticeiro");
  confere("t20 magias", escolhidas >= 5 && c.magias.split("\n").filter(x => /círculo/.test(x)).length === escolhidas && /Arcanista:/.test(c.magias) && /Bardo:/.test(c.magias));
  confere("t20 tela da ficha", !/NaN|undefined/.test(d.querySelector("#sheet").textContent));
  // devoção: Druida + Paladino não têm divindade em comum
  abre("t20", ".cpt20");
  ["int","con","des","sab","car"].forEach(a => muda('[data-s="pts.' + a + '"]', "2")); clica('[data-a="avancar"]');
  clica('[data-pick="race"][data-v="Anão"]'); clica('[data-a="avancar"]');
  clica('[data-pick="cls"][data-v="Clérigo"]'); marcar("magias"); muda('[data-s="mcAdd"]', "Druida"); marcar("m.0.escolas"); marcar("m.0.magias");
  clica('[data-a="avancar"]'); q('[data-pick="origem"]').click();
  [0,1].forEach(i => { if (q('[data-s="benef.' + i + '"]')) livre('[data-s="benef.' + i + '"]'); if (q('[data-s="det.' + i + '"]')) digita('[data-s="det.' + i + '"]', "x"); }); clica('[data-a="avancar"]');
  [0,1].forEach(i => { if (q('[data-s="par.' + i + '"]')) livre('[data-s="par.' + i + '"]'); }); marcar("skCls"); marcar("skInt"); clica('[data-a="avancar"]');
  const ops = [...q('[data-s="deus"]').options].filter(o => o.value && !o.disabled).map(o => o.value);
  confere("t20 devoção restrita", ops.sort().join() === "Allihanna,Megalokk,Oceano");
  q('[data-a="fechar"]').click();
}
setTimeout(() => {
  for (const [nome, f] of [["5.5", () => dnd("2024", ".cp:not(.cp14):not(.cpop):not(.cpt20):not(.cpmenu)")], ["5.0", () => dnd("2014", ".cp14")], ["t20", t20]]){
    try { f(); } catch(e){ falhas++; console.log("FALHA", nome, e.message); const x = q('[data-a="fechar"]'); if (x) x.click(); }
  }
  console.log(feitos, "ok,", falhas, "falhas | erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length ? 1 : 0);
}, 600);
