// "Criar personagem" (Tormenta20): todas as classes, raças e origens. Uso: node criar-t20.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document, q = s => d.querySelector(".cpt20 " + s), qa = s => [...d.querySelectorAll(".cpt20 " + s)];
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + q(".cp-aviso").textContent); e.click(); };
const avancar = () => clica('[data-a="avancar"]');
const livre = (s, pula) => { const o = [...q(s).options].filter(o => o.value && !o.disabled)[pula || 0]; if (!o) throw new Error("sem opção " + s); muda(s, o.value); };
const marcar = g => { for (let i = 0; i < 60; i++){ const e = qa('[data-m="' + g + '"]').find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
const digita = (s, v) => { q(s).value = v; q(s).dispatchEvent(new w.Event("input", {bubbles:true})); };
let falhas = 0, feitos = 0;
function monta(cls, raca, origem, j){
  const T = w.ESCUDO.data.t20, nivel = [1,1,1,3,6,11][j % 6];
  d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="t20"]').click(); clica('[data-a="recomecar"]');
  if (!q('[data-a="avancar"]').disabled) throw new Error("avançou sem atributos");
  if (j % 5 === 0){ q('[data-met="dados"]').click(); clica('[data-a="rolar"]'); ["for","des","con","int","sab","car"].forEach(a => livre('[data-s="val.' + a + '"]')); }
  else { muda('[data-s="pts.int"]', "2"); muda('[data-s="pts.con"]', "2"); muda('[data-s="pts.des"]', "2"); muda('[data-s="pts.sab"]', "2"); muda('[data-s="pts.car"]', "2"); }
  avancar(); clica('[data-pick="race"][data-v="' + raca + '"]');
  if (q('[data-s="tpick.0"]')) [0,1,2].forEach(i => livre('[data-s="tpick.' + i + '"]'));
  if (q('[data-s="deform.0"]')) [0,1].forEach(i => livre('[data-s="deform.' + i + '"]'));
  avancar(); clica('[data-pick="cls"][data-v="' + cls + '"]'); muda('[data-s="lvl"]', String(nivel));
  if (q('[data-s="caminho"]')) muda('[data-s="caminho"]', ["Bruxo","Feiticeiro","Mago"][j % 3]);
  if (q('[data-s="linhagem"]')) livre('[data-s="linhagem"]', j % 3);
  marcar("escolas"); marcar("magias"); const magias = qa('[data-m="magias"]:checked').length;
  avancar(); clica('[data-pick="origem"][data-v="' + origem + '"]');
  if (origem === "Amnésico"){ livre('[data-s="amnSk"]'); digita('[data-s="det.0"]', "Poder do mestre"); }
  else [0,1].forEach(i => { livre('[data-s="benef.' + i + '"]', i ? j % 3 : 0); if (q('[data-s="det.' + i + '"]')) digita('[data-s="det.' + i + '"]', "Poder escolhido " + i); });
  avancar(); [0,1].forEach(i => { if (q('[data-s="par.' + i + '"]')) livre('[data-s="par.' + i + '"]'); });
  marcar("skCls"); [0,1].forEach(i => { if (q('[data-s="racaSk.' + i + '"]')) livre('[data-s="racaSk.' + i + '"]'); }); marcar("skInt");
  avancar();
  const aceitos = [...q('[data-s="deus"]').options].filter(o => o.value && !o.disabled);
  if (aceitos.length && (j % 2 || /Clérigo|Druida|Paladino/.test(cls))) muda('[data-s="deus"]', aceitos[j % aceitos.length].value);
  marcar("concedidos"); avancar();
  ["simples","marcial","armadura"].forEach(k => { if (q('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]', k === "armadura" ? j % 3 : j % 5); });
  if (q('[data-a="ouro"]')) clica('[data-a="ouro"]'); avancar();
  digita('[data-s="name"]', cls + " " + origem); avancar();
  if (q(".cp-falta")) throw new Error(q(".cp-falta").textContent);
  const tela = q(".cp-res").textContent; avancar();
  if (!d.querySelector(".cpt20").hidden) throw new Error("não fechou");
  const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur), p = [], def = T.CLASSES[cls];
  if (c.ed !== "t20" || c.cls !== cls || c.race !== raca || c.origem !== origem || c.lvl !== nivel) p.push("básico");
  if (/NaN|undefined/.test(tela + d.querySelector("#sheet").textContent)) p.push("NaN/undefined");
  const m = T.RACAS[raca].mod, int = c.tat.int + (m.n ? (c.tpick.includes("int") ? 1 : 0) : m.int || 0);
  const nraca = raca === "Humano" ? 2 : /Kliren|Osteon/.test(raca) ? 1 : 0;
  const minimo = def.fixas.length + def.ou.length + def.extra + Math.max(0, int) + nraca, tem = Object.keys(c.tper).length;
  // a origem pode somar até 2 (+1 da linhagem feérica)
  if (tem < minimo || tem > minimo + 3) p.push("perícias " + tem + " mínimo " + minimo);
  if (def.circ){ if (magias < 2 || c.magias.split("\n").filter(x => /círculo/.test(x)).length !== magias) p.push("magias " + magias); }
  if (!c.tAtk.length || (/marciais/.test(def.prof) && c.tAtk.length < 2)) p.push("armas");
  if ((cls === "Arcanista") !== !c.tarmor || (cls === "Arcanista" && c.tarmor)) { if (cls === "Arcanista" ? c.tarmor : !c.tarmor) p.push("armadura " + c.tarmor); }
  if (/escudos/i.test(def.prof) !== !!c.tshield) p.push("escudo");
  if (nivel === 1 ? c.tibares < 4 || c.tibares > 24 : c.tibares < 300) p.push("tibares " + c.tibares);
  if (/Clérigo|Druida|Paladino/.test(cls) && !c.deus && !/Devoto do Panteão/.test(c.poderes)) p.push("sem deus");
  if (p.length) throw new Error(p.join("; "));
  feitos++;
}
setTimeout(() => {
  const T = w.ESCUDO.data.t20, classes = Object.keys(T.CLASSES), racas = Object.keys(T.RACAS), origens = Object.keys(T.ORIGENS);
  const n = Math.max(origens.length, classes.length * 3, racas.length * 3);
  for (let j = 0; j < n; j++){
    const a = [classes[j % classes.length], racas[(j + Math.floor(j / racas.length)) % racas.length], origens[j % origens.length]];
    try { monta(...a, j); }
    catch(e){ falhas++; console.log("FALHA", ...a, j, "-", e.message); const x = q('[data-a="fechar"]'); if (x) x.click(); }
  }
  console.log("classes:", classes.length, "| raças:", racas.length, "| origens:", origens.length, "| personagens:", feitos, "ok,", falhas, "falhas | erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length ? 1 : 0);
}, 600);
