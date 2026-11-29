// Aumento no Valor de Atributo ou talento nos níveis 4, 8… no assistente 5.5.
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
function cria(cls, lvl, escolhe){
  return new Promise(res => {
    const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
      beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
    setTimeout(() => {
      const w = dom.window, d = w.document, q = s => d.querySelector(s), qa = s => [...d.querySelectorAll(s)];
      const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
      const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); if (e.disabled) throw new Error("desativado " + s); e.click(); };
      const primeiro = s => { const o = [...q(s).options].find(o => o.value && !o.disabled); muda(s, o.value); };
      const tenta = s => { if (q(s)) primeiro(s); };
      const marca = sel => { for (let i = 0; i < 60; i++){ const e = qa(sel).find(x => !x.checked && !x.disabled); if (!e) return; e.click(); } };
      const av = () => clica('.cp [data-a="avancar"]');
      try {
        clica("#ch-wizard"); clica('.cpmenu [data-sis="2024"]'); clica('.cp [data-a="recomecar"]');
        clica('.cp [data-pick="cls"][data-v="' + cls + '"]'); muda('.cp [data-s="lvl"]', String(lvl)); tenta('.cp [data-s="sub"]'); av();
        clica('.cp [data-pick="bg"][data-v="Andarilho"]'); muda('.cp [data-s="species"]', "Humano"); clica('.cp [data-a="rolaridiomas"]'); ["extraLang","humSk","humFeat"].forEach(k => tenta('.cp [data-s="' + k + '"]'));
        if (!q('.cp [data-a="sugestao"]')) av(); clica('.cp [data-a="sugestao"]'); tenta('.cp [data-s="mais2"]'); tenta('.cp [data-s="mais1"]');
        const r = escolhe({q, qa, muda, w});
        av(); clica('.cp [data-pick="align"]'); av();
        marca('.cp [data-m="skills"]'); marca('.cp [data-m="esp"]'); tenta('.cp [data-s="primSk"]');
        const n = q('.cp [data-s="name"]'); n.value = "T"; n.dispatchEvent(new w.Event("input", {bubbles:true})); av(); av();
        const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); res({c: D.chars.find(x => x.id === D.cur), r});
      } catch(e){ falhas.push(cls + ": " + e.message); res({c:null}); }
    }, 80);
  });
}
(async () => {
  // Bárbaro 4: +2 em Força
  let antes = 0;
  let {c, r} = await cria("Bárbaro", 4, ({q, qa, muda}) => {
    const s = q('.cp [data-s="asi.0.k"]'), o = {
      slots: qa('.cp [data-s$=".k"]').filter(e => /^asi\./.test(e.dataset.s)).length,
      pesada: [...s.options].find(x => x.value === "Mestre em Armaduras Pesadas").disabled,
      epica: [...s.options].find(x => /^Dádiva/.test(x.value)).disabled,
      atleta: [...s.options].find(x => x.value === "Atleta").disabled};
    muda('.cp [data-s="asi.0.k"]', "+2"); antes = +q('.cp [data-s="asi.0.a"] option[value="for"]').textContent.match(/\((\d+)\)/)[1];
    muda('.cp [data-s="asi.0.a"]', "for"); return o;
  });
  ver("Bárbaro 4: uma escolha", r && r.slots === 1);
  ver("sem armadura pesada: Mestre em Armaduras Pesadas travado", r && r.pesada);
  ver("Dádiva Épica travada antes do 19", r && r.epica);
  ver("Atleta liberado", r && !r.atleta);
  ver("+2 em Força na ficha (" + (c && c.base.for) + " vs " + antes + ")", c && c.base.for + (c.bgasi.for || 0) === Math.min(20, antes + 2));
  // Guerreiro 6: duas escolhas; talento Atleta com +1 em Destreza
  ({c, r} = await cria("Guerreiro", 6, ({q, qa, muda}) => {
    const n = qa('.cp select').filter(e => /^asi\.\d+\.k$/.test(e.dataset.s)).length;
    muda('.cp [data-s="asi.0.k"]', "Atleta"); const ops = [...q('.cp [data-s="asi.0.a"]').options].map(o => o.value).filter(Boolean);
    muda('.cp [data-s="asi.0.a"]', "des"); muda('.cp [data-s="asi.1.k"]', "+1+1"); muda('.cp [data-s="asi.1.a"]', "con"); muda('.cp [data-s="asi.1.b"]', "sab");
    const repete = [...q('.cp [data-s="asi.1.k"]').options].find(x => x.value === "Atleta").disabled;
    return {n, ops: ops.join(","), repete};
  }));
  ver("Guerreiro 6: duas escolhas", r && r.n === 2);
  ver("Atleta dá Força ou Destreza", r && r.ops === "for,des");
  ver("talento não repete", r && r.repete);
  ver("Atleta na ficha", c && / \+ Atleta/.test(c.feat || ""));
  console.log("asi: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
})();
