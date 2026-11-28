// Equipamento inicial das classes do Guia de Xyleff no assistente (5.5 e 5.0), proficiências automáticas,
// subclasse só no nível certo na multiclasse e o "Copiar para o Obsidian" com as características.
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
function abre(ls){
  return new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
    beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {};
      if (ls) Object.entries(ls).forEach(([k, v]) => w.localStorage.setItem(k, v));
      w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
}
const espera = ms => new Promise(r => setTimeout(r, ms || 60));
(async () => {
  let dom = abre(); await espera();
  let w = dom.window, d = w.document, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
  const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); e.click(); };
  const primeiro = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); };
  const tenta = s => { if (q(s)) primeiro(s); };
  const marca = (sel) => { for (let i = 0; i < 60; i++){ const e = qa(sel).find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
  const ficha = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(x => x.id === D.cur); };
  // 5.5: Lutador, mesmo caminho do teste criar.js
  try {
    const av = () => clica('.cp [data-a="avancar"]');
    clica("#ch-wizard"); clica('.cpmenu [data-sis="2024"]'); clica('.cp [data-a="recomecar"]');
    clica('.cp [data-pick="cls"][data-v="Lutador"]'); av();
    clica('.cp [data-pick="bg"]'); muda('.cp [data-s="species"]', "Humano"); clica('.cp [data-a="rolaridiomas"]'); ["extraLang","humSk","humFeat"].forEach(k => tenta('.cp [data-s="' + k + '"]'));
    if (!q('.cp [data-a="sugestao"]')) av(); clica('.cp [data-a="sugestao"]'); tenta('.cp [data-s="mais2"]'); tenta('.cp [data-s="mais1"]'); av();
    clica('.cp [data-pick="align"]'); av();
    marca('.cp [data-m="skills"]'); marca('.cp [data-m="esp"]');
    ver("5.5 mostra as escolhas do guia", !!q('.cp-xeq select[data-xeq]'));
    const s = q('.cp-xeq select[data-xeq]');
    ver("pacote de explorador ou de aventureiro", s && [...s.options].map(o => o.textContent).join("|") === "um pacote de explorador|um pacote de aventureiro");
    ver("riqueza inicial 4d4 × 10", /4d4 × 10 PO/.test(q(".cp-xeq").parentElement.textContent));
    muda('.cp-xeq select[data-xeq]', "1");
    const n = q('.cp [data-s="name"]'); n.value = "Lutadora"; n.dispatchEvent(new w.Event("input", {bubbles:true})); av(); av();
    const c1 = ficha();
    ver("ficha criada com o pacote escolhido", c1 && c1.name === "Lutadora" && /pacote de aventureiro/i.test(c1.equip + JSON.stringify(c1.bag || [])));
  } catch(e){ falhas.push("assistente 5.5: " + e.message); }
  // 5.0: comprar com ouro usa a riqueza do guia
  try {
    const q4 = s => d.querySelector(".cp14 " + s), qa4 = s => [...d.querySelectorAll(".cp14 " + s)];
    const muda4 = (s, v) => { const e = q4(s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
    const livre = s => { const o = [...q4(s).options].find(o => o.value && !o.disabled); muda4(s, o.value); };
    const tentar = k => { if (q4('[data-s="' + k + '"]')) livre('[data-s="' + k + '"]'); };
    const av = () => { const b = q4('[data-a="avancar"]'); if (b.disabled) throw new Error("desativado: " + q4(".cp-aviso").textContent); b.click(); };
    d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="2014"]').click(); q4('[data-a="recomecar"]').click();
    q4('[data-pick="race"][data-v="Humano"]') ? q4('[data-pick="race"][data-v="Humano"]').click() : muda4('select[data-s="race"]', "Humano");
    if (q4('[data-s="subrace"]')) livre('[data-s="subrace"]'); ["hv.0","hv.1","me.0","me.1","feat"].forEach(tentar); av();
    q4('[data-pick="cls"][data-v="Lutador"]').click(); av();
    q4('[data-a="sugestao"]').click(); av();
    q4('[data-pick="bg"]').click(); livre('[data-s="align"]'); for (let i = 0; i < 5; i++) tentar("idiomas." + i);
    for (let i = 0; i < 60; i++){ const e = qa4('[data-m="skills"]').find(x => !x.checked && !x.disabled); if (!e) break; e.click(); }
    qa4('[data-a="rolapers"]').map(b => b.dataset.i).forEach(i => q4('[data-a="rolapers"][data-i="' + i + '"]').click());
    const n = q4('[data-s="name"]'); n.value = "L"; n.dispatchEvent(new w.Event("input", {bubbles:true})); av();
    const o = q4('[data-modoeq="ouro"]');
    ver("5.0 ouro do Lutador 4d4 × 10", o && /4d4 × 10 po/.test(o.parentElement.textContent));
  } catch(e){ falhas.push("assistente 5.0: " + e.message); }
  // ficha do Piaro: Bárbaro 3 (Coração Selvagem) / Lutador 2 (Muay Thai) · Oni (Satomi), Fazendeiro
  const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1"));
  const c = D.chars.find(x => x.id === D.cur) || D.chars[0];
  Object.assign(c, {ed:"2024", name:"Piaro", cls:"Bárbaro", sub:"Trilha do Coração Selvagem", lvl:5, multi:[{cls:"Lutador", lvl:2, sub:"Muay Thai", caminho:""}], species:"Oni (Satomi)", bg:"Fazendeiro", langs:"Comum, Shinsei no Kokumin, Élfico, Goblin", equip:"", bag:[{n:"Machadinha",q:4,peso:1},{n:"Machado Grande",q:1,peso:3.5,eq:true}], coins:{pc:0,pp:0,pe:0,po:65,pl:0}});
  D.cur = c.id;
  dom = abre({"escudo-fichas-v1": JSON.stringify(D)}); await espera();
  w = dom.window; d = w.document;
  const q2 = s => d.querySelector(s);
  ver("proficiências na ficha", /Ferramentas de Carpinteiro/.test(q2(".prof-auto").textContent) && /armas simples e marciais/.test(q2(".prof-auto").textContent) && /Corporal/.test(q2(".prof-auto").textContent));
  ver("sem seletor de subclasse no Lutador 2", !q2('[data-mc="sub"]') && /Subclasse no 3º nível de Lutador/.test(q2(".mc").textContent));
  q2("#ch-md").click(); await espera(30);
  const md = q2("#ch-imp-text").value;
  ver("frontmatter sem Muay Thai", /multiclasse: Lutador 2\n/.test(md) && !/Muay Thai/.test(md));
  ver("traços do Oni no Markdown", /Resistência Oni/.test(md) && /Magia Oni/.test(md) && /Visão no Escuro/.test(md));
  ver("características do Bárbaro", /Fúria/.test(md) && /Ataque Imprudente/.test(md) && /Conhecimento Primitivo|Conhecimento Primordial/.test(md));
  ver("características do Lutador", /Postura/.test(md) && /Golpe Baixo/.test(md) && /Fundamentos Marciais/.test(md));
  ver("subclasse do Bárbaro", /Falar com Animais|Orador dos Animais|Fúria dos Ermos|Fúria da Natureza/.test(md));
  ver("proficiências no Markdown", /\*\*Ferramentas:\*\* Ferramentas de Carpinteiro/.test(md) && /\*\*Armas:\*\* armas simples e marciais/.test(md) && /Corporal \(multiclasse de Lutador\)/.test(md));
  ver("inventário e moedas no Markdown", /- 4 Machadinha\n- Machado Grande \(equipado\)/.test(md) && /65 PO/.test(md));
  ver("texto da característica num bloco que abre", /> \[!note\]- /.test(md));
  if (process.argv[3] === "md") console.log(md);
  console.log("xyleff-eq: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
})();
