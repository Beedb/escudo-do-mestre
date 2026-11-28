// "Criar personagem" (D&D 5.5): percorre o assistente para as 12 classes, no nível 1 e no 5. Uso: node criar.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + q(".cp-aviso").textContent); e.click(); };
const avancar = () => clica('.cp [data-a="avancar"]');
const primeiro = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); return o.value; };
const marcar = (grupo) => { let g = 0; for (;;){ const e = qa('.cp [data-m="' + grupo + '"]').find(x => !x.checked && !x.disabled); if (!e || g++ > 60) return; e.click(); } };
const abre = () => { clica("#ch-wizard"); clica('.cpmenu [data-sis="2024"]'); };
let falhas = 0, feitos = 0;
setTimeout(() => {
  const classes = ["Bárbaro","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guardião","Guerreiro","Ladino","Mago","Monge","Paladino"];
  const especies = ["Aasimar","Anão","Draconato","Elfo","Gnomo","Golias","Humano","Orc","Pequenino","Tiferino"];
  const antes = qa("#ch-list [data-ch]").length;
  classes.forEach((cls, i) => [1, 5].forEach((lvl, j) => {
    const sp = especies[(i + j * 5) % 10], rotulo = cls + " " + lvl + " " + sp;
    try {
      abre(); clica('.cp [data-a="recomecar"]');
      if (!q('.cp [data-a="avancar"]').disabled) throw new Error("avançou sem classe");
      clica('.cp [data-pick="cls"][data-v="' + cls + '"]'); muda('.cp [data-s="lvl"]', String(lvl)); if (lvl >= 3) primeiro('.cp [data-s="sub"]'); avancar();
      clica('.cp [data-pick="bg"]'); muda('.cp [data-s="species"]', sp); if (q('.cp [data-s="subrace"]')) primeiro('.cp [data-s="subrace"]');
      clica('.cp [data-a="rolaridiomas"]'); if (q('.cp [data-s="extraLang"]')) primeiro('.cp [data-s="extraLang"]'); ["humSk","humFeat"].forEach(k => { if (q('.cp [data-s="' + k + '"]')) primeiro('.cp [data-s="' + k + '"]'); }); avancar();
      if (j){ q('.cp [data-met="dados"]').click(); }
      clica('.cp [data-a="sugestao"]'); primeiro('.cp [data-s="mais2"]'); primeiro('.cp [data-s="mais1"]'); avancar();
      clica('.cp [data-pick="align"]'); avancar();
      marcar("skills"); ["elfSk","primSk"].forEach(k => { if (q('.cp [data-s="' + k + '"]')) primeiro('.cp [data-s="' + k + '"]'); }); marcar("esp");
      const grupos = [...new Set(qa('.cp [data-m^="magia."]').map(e => e.dataset.m))]; grupos.reverse().slice(0).forEach(g => { const e = qa('.cp [data-m="' + g + '"]').find(x => !x.disabled && !x.checked); if (e) e.click(); });
      grupos.forEach(marcar);
      muda('.cp [data-s="name"]', "x"); const n = q('.cp [data-s="name"]'); n.value = rotulo; n.dispatchEvent(new w.Event("input", {bubbles:true})); avancar();
      if (/Ainda falta/.test(q(".cp-corpo").textContent)) throw new Error(q(".cp-falta").textContent);
      avancar();
      const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur);
      const prob = [];
      if (c.name !== rotulo || c.cls !== cls || c.lvl !== lvl || c.species !== sp || c.ed !== "2024") prob.push("dados básicos");
      if (!c.equip || !(c.coins.po > 0)) prob.push("equipamento/moedas");
      if (Object.values(c.bgasi).reduce((a,b) => a+b, 0) !== 3) prob.push("bônus " + JSON.stringify(c.bgasi));
      if (Object.keys(c.skills).length < 4) prob.push("perícias " + Object.keys(c.skills));
      if (cls === "Bárbaro" && Object.keys(c.skills).length !== (lvl >= 3 ? 5 : 4) + (sp === "Elfo" || sp === "Humano" ? 1 : 0)) prob.push("Conhecimento Primordial: perícias " + Object.keys(c.skills));
      const conj = ["Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guardião","Mago","Paladino"].includes(cls);
      if (conj && !Object.keys(c.spells).length) prob.push("sem magias");
      if (!c.langs.startsWith("Comum, ")) prob.push("idiomas");
      if (!q(".cp").hidden) prob.push("não fechou");
      if (!q("#sheet").textContent.length) prob.push("ficha vazia");
      if (prob.length) throw new Error(prob.join("; "));
      feitos++;
    } catch(e){ falhas++; console.log("FALHA", rotulo, "-", e.message); if (!q(".cp").hidden) q('.cp [data-a="fechar"]').click(); }
  }));
  /* Humano Variante: sem e com os dois +1, talento de 2014 e de 2024 */
  [[false, "14:Sentinela"], [true, "24:Vigoroso"]].forEach(([casa, talento]) => {
    try {
      abre(); clica('.cp [data-a="recomecar"]');
      clica('.cp [data-pick="cls"][data-v="Guerreiro"]'); avancar();
      clica('.cp [data-pick="bg"][data-v="Soldado"]'); muda('.cp [data-s="species"]', "Humano Variante (5.0)"); clica('.cp [data-a="rolaridiomas"]'); primeiro('.cp [data-s="humSk"]'); muda('.cp [data-s="humFeat"]', talento); avancar();
      clica('.cp [data-a="sugestao"]'); muda('.cp [data-s="mais2"]', "for"); muda('.cp [data-s="mais1"]', "con");
      if (casa){ q('.cp [data-hv]').click(); if (!q('.cp [data-a="avancar"]').disabled) throw new Error("avançou sem os +1"); muda('.cp [data-s="hv1"]', "for"); muda('.cp [data-s="hv2"]', "des"); }
      avancar(); clica('.cp [data-pick="align"]'); avancar();
      marcar("skills");
      const n = q('.cp [data-s="name"]'); n.value = "hv"; n.dispatchEvent(new w.Event("input", {bubbles:true})); avancar(); avancar();
      const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur);
      const ok = c.species === "Humano Variante (5.0)" && c.base.for === (casa ? 16 : 15) && c.base.des === (casa ? 15 : 14) && c.bgasi.for === 2 && Object.keys(c.skills).length === 5 &&
        (casa ? /Vigoroso/.test(c.feat) && /regra da casa/.test(c.feats) : /Sentinela/.test(c.feats) && !c.feat) &&
        q('#sheet select[data-k="species"]').value === "Humano Variante (5.0)";
      if (!ok) throw new Error(JSON.stringify([c.species, c.base, c.skills, c.feat, c.feats]));
      console.log("Humano Variante", casa ? "com +1" : "sem +1", "ok");
    } catch(e){ falhas++; console.log("FALHA Humano Variante -", e.message); if (!q(".cp").hidden) q('.cp [data-a="fechar"]').click(); }
  });
  /* Humano 5.5 com três talentos além do antecedente */
  try {
    abre(); clica('.cp [data-a="recomecar"]'); clica('.cp [data-pick="cls"][data-v="Guerreiro"]'); avancar();
    clica('.cp [data-pick="bg"][data-v="Soldado"]'); muda('.cp [data-s="species"]', "Humano"); clica('.cp [data-a="rolaridiomas"]');
    if (!q('.cp [data-a="avancar"]').disabled) throw new Error("avançou sem perícia e talento");
    muda('.cp [data-s="humSk"]', "per"); muda('.cp [data-s="humFeat"]', "24:Habilidoso");
    clica('.cp [data-a="maistalento"]'); muda('.cp [data-s="maisFeats.0"]', "24:Alerta");
    clica('.cp [data-a="maistalento"]'); muda('.cp [data-s="maisFeats.1"]', "24:Habilidoso");
    const dis = v => [...q('.cp [data-s="maisFeats.1"]').options].find(o => o.value === v).disabled;
    if (!dis("24:Alerta") || !dis("24:Atacante Selvagem") || dis("24:Habilidoso")) throw new Error("repetidos mal bloqueados");
    clica('.cp [data-a="maistalento"]'); clica('.cp [data-a="tiratalento"][data-i="2"]'); avancar();
    clica('.cp [data-a="sugestao"]'); muda('.cp [data-s="mais2"]', "for"); muda('.cp [data-s="mais1"]', "con"); avancar(); clica('.cp [data-pick="align"]'); avancar();
    if (!qa('.cp [data-m="skills"]').find(e => e.value === "per").disabled) throw new Error("perícia do Humano pode repetir na classe");
    marcar("skills"); const n = q('.cp [data-s="name"]'); n.value = "h"; n.dispatchEvent(new w.Event("input", {bubbles:true})); avancar(); avancar();
    const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur);
    if (c.feat !== "Atacante Selvagem + Habilidoso + Alerta + Habilidoso" || !c.skills.per || Object.keys(c.skills).length !== 5) throw new Error(JSON.stringify([c.feat, c.skills]));
    console.log("Humano 5.5 com vários talentos ok");
  } catch(e){ falhas++; console.log("FALHA Humano 5.5 -", e.message); if (!q(".cp").hidden) q('.cp [data-a="fechar"]').click(); }
  const criadas = qa("#ch-list [data-ch]").length - antes;
  console.log("assistente:", feitos, "ok,", falhas, "falhas; fichas novas:", criadas, "| erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length || criadas !== 27 ? 1 : 0);
}, 600);
