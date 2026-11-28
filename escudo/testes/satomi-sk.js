// Perícias das espécies do Guia do Satomi no assistente 5.5 e CA do Colégio da Dança.
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
  const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s + " :: " + (q(".cp-aviso") || {}).textContent); e.click(); };
  const primeiro = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); };
  const tenta = s => { if (q(s)) primeiro(s); };
  const marca = sel => { for (let i = 0; i < 60; i++){ const e = qa(sel).find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
  const av = () => clica('.cp [data-a="avancar"]');
  try {
    clica("#ch-wizard"); clica('.cpmenu [data-sis="2024"]'); clica('.cp [data-a="recomecar"]');
    clica('.cp [data-pick="cls"][data-v="Bardo"]'); muda('.cp [data-s="lvl"]', "3"); muda('.cp [data-s="sub"]', "Colégio da Dança");
    muda('.cp [data-s="mcAdd"]', "Bruxo"); muda('.cp [data-s="multi.0.lvl"]', "3"); if (q('.cp [data-s="multi.0.sub"]')) muda('.cp [data-s="multi.0.sub"]', "Patrono Ínfero"); av();
    clica('.cp [data-pick="bg"][data-v="Acólito"]'); muda('.cp [data-s="species"]', "Indra (Satomi)"); clica('.cp [data-a="rolaridiomas"]'); tenta('.cp [data-s="extraLang"]');
    if (!q('.cp [data-a="sugestao"]')) av(); clica('.cp [data-a="sugestao"]'); tenta('.cp [data-s="mais2"]'); tenta('.cp [data-s="mais1"]'); av();
    clica('.cp [data-pick="align"]'); av();
    const txt = qa(".cp h3, .cp .cp-dica, .cp label").map(e => e.textContent).join(" ");
    ver("mostra as perícias do Indra", /Indra \(Satomi\): perícias da espécie/.test(txt) && /Já vêm com a espécie: Percepção, Intuição/.test(txt));
    ver("duas escolhas (Versatilidade + no lugar da Intuição do Acólito)", qa('.cp select[data-s^="satSk."]').length === 2 && /No lugar de Intuição/.test(txt));
    ver("Intuição e Percepção travadas nas da classe", qa('.cp [data-m="skills"]').filter(e => ["inu","per"].includes(e.value) && e.disabled).length === 2);
    ver("trava avançar sem escolher", q('.cp [data-a="avancar"]').disabled);
    muda('.cp [data-s="satSk.0"]', "fur"); muda('.cp [data-s="satSk.1"]', "atl");
    ver("escolha repetida fica travada", [...q('.cp [data-s="satSk.1"]').options].find(o => o.value === "fur").disabled);
    marca('.cp [data-m="skills"]'); marca('.cp [data-m="esp"]'); tenta('.cp [data-s="multi.0.skill"]');
    const n = q('.cp [data-s="name"]'); n.value = "pamonha"; n.dispatchEvent(new w.Event("input", {bubbles:true})); av(); av();
    const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur);
    ver("ficha com as perícias da espécie", c && ["per","inu","fur","atl","rel"].every(k => c.skills[k]));
    // CA da Ginga Fascinante: sem armadura = 10 + Des + Car
    c.armor = "nenhuma"; c.shield = false; D.cur = c.id; w.localStorage.setItem("escudo-fichas-v1", JSON.stringify(D));
    const dom2 = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas", beforeParse(w2){ w2.scrollTo = () => {}; w2.Element.prototype.scrollIntoView = () => {}; w2.localStorage.setItem("escudo-fichas-v1", JSON.stringify(D)); }});
    setTimeout(() => {
      const d2 = dom2.window.document; d2.querySelector("#ch-md").click();
      setTimeout(() => {
        const md = d2.querySelector("#ch-imp-text").value, mods = k => Math.floor((c.base[k] + (c.bonus[k] || 0) + (c.bgasi && +c.bgasi[k] || 0) - 10) / 2);
        const ca = +(/\n\| (\d+) \| [+−-]\d+ \|/.exec(md) || [])[1];
        ver("CA da Dança sem armadura = " + (10 + mods("des") + mods("car")) + " (deu " + ca + ")", ca === 10 + mods("des") + mods("car"));
        ver("sem lixo de tabela no Bruxo", !/maInvocações/.test(md) && !/Repertório do Bardo/.test(md));
        fim();
      }, 40);
    }, 80);
  } catch(e){ falhas.push("assistente: " + e.message); fim(); }
  function fim(){ console.log("satomi-sk: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : "")); console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0); }
}, 80);
