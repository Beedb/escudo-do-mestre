// Daggerheart no resto do site: Criador de itens, ficha com itens próprios, baú, Painel, busca, Campanhas, Mesa e a ficha em .md.
// O pacote é inventado. Com o pacote real como 2º argumento, também faz a ida e volta de uma ficha por subclasse.
// Uso: node resto-dh.js ../index.html ["caminho do pacote real.json"]
const fs = require("fs");
const {abre, copia, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);
/* com o pacote real: uma ficha por subclasse vai a Markdown e volta (com e sem o bloco de dados) e vira PDF */
async function comPacoteReal(caminho){
  const w = await abre(html, errs, {}), E = w.ESCUDO, d = w.document;
  const txt = require("fs").readFileSync(caminho, "utf8"), R = JSON.parse(txt).dados;
  await E.pacotes.importa(txt); await espera(200);
  const campo = (k, v) => { const x = d.querySelector('#sheet [data-k="' + k + '"]'); x.value = v; x.dispatchEvent(new w.Event("input", {bubbles:true})); if (x.isConnected) x.dispatchEvent(new w.Event("change", {bubbles:true})); };
  d.getElementById("ch-new").click(); campo("ed", "dh"); await espera(150);
  const FD = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(c => c.id === D.cur); };
  const importa = async t => { d.querySelector("#ch-imp").click(); d.querySelector("#ch-imp-text").value = t; d.querySelector("#ch-imp-ok").click(); await espera(30); return FD(); };
  let copiado = ""; Object.defineProperty(w.navigator, "clipboard", {configurable:true, value:{writeText:t => { copiado = t; return Promise.resolve(); }}});
  const ordena = v => Array.isArray(v) ? v.map(ordena) : v && typeof v === "object" ? Object.keys(v).sort().map(k => [k, ordena(v[k])]) : v;
  let n = 0, dif = [], semDados = [], paginas = [];
  for (const [i, s] of R.subclasses.entries()){
    campo("cls", s.classe); await espera(20); campo("sub", s.n); await espera(20);
    campo("anc", R.ancestralidades[i % R.ancestralidades.length].n); campo("com", R.comunidades[i % R.comunidades.length].n); campo("lvl", String(1 + i % 10)); await espera(20);
    const sh = d.getElementById("sheet"), usa = (id, act, k) => { const sel = sh.querySelector("#" + id); const o = [...sel.options].filter(o => o.value)[k % (sel.options.length - 1)]; sel.value = o.value; sh.querySelector('[data-act="' + act + '"]').click(); };
    usa("dh-pick-arma", "dhequipa", i * 7); usa("dh-pick-armadura", "dhveste", i * 3); usa("dh-pick-arma", "dhguardanova", i * 11);
    sh.querySelector("#dh-item-n").value = R.consumiveis[i * 3 % R.consumiveis.length].n; sh.querySelector('[data-act="dhinvadd"]').click();
    d.getElementById("ch-md").click(); await espera(20);
    const antes = FD(), md = copiado, v = await importa(md);
    const limpo = c => { const o = Object.assign({}, c); ["id","img","camp","upd"].forEach(k => delete o[k]); return o; };
    Object.keys(Object.assign({}, antes, v)).filter(k => !["id","img","camp","upd"].includes(k) && JSON.stringify(ordena(limpo(antes)[k])) !== JSON.stringify(ordena(limpo(v)[k]))).forEach(k => dif.push(s.n + ":" + k));
    // só pelo texto legível
    const w2 = await importa(md.replace(/%% escudo-dh\n[\s\S]*?\n%%/, ""));
    ["cls","sub","lvl","anc","com","pvM","dhEsp"].forEach(k => { if (JSON.stringify(w2[k]) !== JSON.stringify(antes[k])) semDados.push(s.n + ":" + k + " " + w2[k] + "/" + antes[k]); });
    [["dhArma1","n"],["dhArma1","dano"],["dhArmadura","n"],["dhArmadura","pa"]].forEach(([a, b]) => { if ((w2[a] || {})[b] !== (antes[a] || {})[b]) semDados.push(s.n + ":" + a + "." + b); });
    if (JSON.stringify(w2.dhInv) !== JSON.stringify(antes.dhInv)) semDados.push(s.n + ":inv " + JSON.stringify(w2.dhInv));
    if (JSON.stringify(ordena(w2.dhCls)) !== JSON.stringify(ordena(antes.dhCls))) semDados.push(s.n + ":dhCls");
    const bytes = await E.pdfFicha.monta(antes, "simples"); paginas.push((await w.PDFLib.PDFDocument.load(bytes)).getPageCount());
    n++;
  }
  ver("real: as subclasses voltam iguais " + dif.slice(0, 5).join(", "), n > 0 && !dif.length);
  ver("real: o texto legível basta " + semDados.slice(0, 5).join(", "), !semDados.length);
  ver("real: PDF de todas", paginas.length === n && Math.min(...paginas) >= 3);
  const ruins = R.armas.filter(a => !/^\d*d\d+([+\-]\d+)?$/i.test(String(a.dano).replace(/\s/g, "")));
  ver("real: toda arma serve de modelo no Criador", !ruins.length);
  console.log("pacote real:", n, "subclasses");
  w.close();
}
const FIM = () => {
  const e = errs.filter(x => !/Not implemented|Could not load/.test(x));
  console.log("ok", ok, "falhas", falhas.length, "erros", e.length);
  falhas.forEach(f => console.log("  falha:", f)); e.slice(0, 8).forEach(x => console.log("  erro:", x));
  process.exit(falhas.length || e.length ? 1 : 0);
};

(async () => {
  const disco = {};
  const w = await abre(html, errs, disco);
  const d = w.document, E = w.ESCUDO, $ = id => d.getElementById(id);
  await E.pacotes.importa(JSON.stringify(exemplo())); await espera(80);
  const muda = (id, v, ev) => { const x = $(id); x.value = v; x.dispatchEvent(new w.Event(ev || "input", {bubbles:true})); };

  /* ---------- Criador de itens ---------- */
  ver("modelos do pacote aparecem", !$("dh-pick").hidden && $("dh-model").querySelectorAll("option").length > 5);
  $("dh-model").value = "armas|0"; $("dh-make").click();
  let it = E.itens.lista()[0];
  ver("arma do modelo", it.type === "Arma de Daggerheart" && it.name === "Rolo" && it.dh.dano === "d8+1" && it.rarity === "pat 1");
  ver("campos de arma visíveis", !$("dh-campos").hidden && !$("dhi-dano").closest("label").hidden && $("dhi-pa").closest("label").hidden);
  muda("f-name", "Rolo da Vó"); muda("dhi-dano", "d10+2"); muda("dhi-atributo", "Presença");
  it = E.itens.lista()[0];
  ver("números da arma salvos", it.dh.dano === "d10+2" && it.dh.atributo === "Presença");
  ver("card mostra os números", /d10\+2/.test($("card").textContent) && /Presença/.test($("card").textContent) && /1º patamar/.test($("card").textContent));
  $("btn-new").click(); muda("f-name", "Casaco de Teste"); muda("f-type", "Armadura de Daggerheart"); muda("dhi-maior", "7"); muda("dhi-grave", "15"); muda("dhi-pa", "4"); muda("f-desc", "Pesado: -1 em Evasão");
  it = E.itens.lista()[0];
  ver("armadura própria", it.rarity === "pat 1" && it.dh.pa === "4" && $("f-attune").closest("label").hidden);
  $("btn-new").click(); muda("f-name", "Amuleto de Teste"); muda("f-type", "Relíquia de Daggerheart"); muda("f-desc", "Brilha no escuro.");
  ver("relíquia sem campos de arma", $("dh-campos").hidden);
  const M = E.itensDeDH();
  ver("listas para a ficha", M.armas.length === 1 && M.armaduras.length === 1 && M.itens.length === 1);
  $("btn-new").click(); muda("f-name", "Anel"); muda("f-type", "Anel", "change");
  ver("item comum volta para raridade comum", !/^pat/.test(E.itens.lista()[0].rarity) && !$("f-attune").closest("label").hidden);

  /* ---------- ficha com itens próprios ---------- */
  $("ch-new").click();
  const ed = d.querySelector('#sheet select[data-k="ed"]'); ed.value = "dh"; ed.dispatchEvent(new w.Event("input", {bubbles:true})); if (ed.isConnected) ed.dispatchEvent(new w.Event("change", {bubbles:true})); await espera(120);
  const FD = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(c => c.id === D.cur); };
  if (!FD() || FD().ed !== "dh"){ falhas.push("não criou ficha de Daggerheart: " + (FD() || {}).ed); return FIM(); }
  const sh = $("sheet"), clica = s => { const b = sh.querySelector(s); if (!b) throw new Error("sem " + s); b.click(); };
  const op = (id, re) => { const o = [...sh.querySelector("#" + id).options].find(o => re.test(o.textContent)); if (!o) throw new Error("sem opção " + re); sh.querySelector("#" + id).value = o.value; };
  op("dh-pick-arma", /Meu .*Rolo da Vó/); clica('[data-act="dhequipa"]');
  ver("equipa arma própria", FD().dhArma1 && FD().dhArma1.n === "Rolo da Vó" && FD().dhArma1.dano === "d10+2" && FD().dhArma1.atr === "Presença");
  op("dh-pick-armadura", /Meu .*Casaco/); clica('[data-act="dhveste"]');
  ver("veste armadura própria", FD().dhArmadura && FD().dhArmadura.n === "Casaco de Teste" && FD().dhArmadura.pa === 4);
  ver("limiares somam o nível", /8/.test(sh.textContent) && /16/.test(sh.textContent));
  sh.querySelector("#dh-item-n").value = "Amuleto de Teste"; clica('[data-act="dhinvadd"]');
  let ent = FD().dhInv.find(x => x.n === "Amuleto de Teste");
  ver("item próprio entra com a descrição", ent && ent.t === "Brilha no escuro.");
  ver("descrição aparece na ficha", /Brilha no escuro/.test(sh.textContent));
  const ib = FD().dhInv.findIndex(x => x.n === "Amuleto de Teste");
  clica('[data-act="dhinvbau"][data-i="' + ib + '"]');
  const camp = E.campanha.atual().id;
  ver("foi para o baú", !FD().dhInv.some(x => x.n === "Amuleto de Teste") && JSON.stringify(copia(w)).includes("Amuleto de Teste") && Object.entries(copia(w)).some(([k, v]) => k.includes("escudo-bau-v1") && v.includes("Amuleto de Teste")));
  clica('[data-act="dhbibcartas"]'); await espera(150);
  ver("abre as cartas na Biblioteca", w.location.hash === "#biblioteca" && /Forno 1/.test(d.getElementById("view-biblioteca").textContent));


  /* ---------- Mesa: alcances ---------- */
  const MS = E.mesa, cena = () => MS.cena();
  const ficha = FD();
  w.localStorage.setItem(E.campanha.chave("escudo-dh-combate-v1"), "{}");
  w.location.hash = "#combate"; await espera(80);
  const CDH = E.combateDH;
  CDH.estado().lista.push({id:"a1", base:"Rato", nome:"Rato", a:{n:"Rato", tipo:"Solo", dif:12, pv:5}, pvM:2, pfM:0, cond:["Vulnerável"]}, {id:"a2", base:"Migalha", nome:"Migalha", a:{n:"Migalha", tipo:"Lacaio", dif:9, pv:1}, pvM:0, pfM:0, vivos:3, total:4, cond:[]});
  w.localStorage.setItem(E.campanha.chave("escudo-dh-combate-v1"), JSON.stringify(CDH.estado()));
  w.location.hash = "#mesa"; await espera(500);
  const q = s => d.querySelector("#view-mesa " + s), c = cena().cell;
  q('[data-aba="cena"]').click();
  ver("alcances desligados fora de campanha DH", !MS.alcances() && !q('[data-c="dh"]').checked);
  const pt = n => ({x:c * (n + .5), y:c * .5});
  ver("régua em metros sem a opção", /m · 4 quadrados/.test(MS.textoRegua(pt(0), pt(4))));
  const chk = q('[data-c="dh"]'); chk.checked = true; chk.dispatchEvent(new w.Event("input", {bubbles:true}));
  ver("liga os alcances", MS.alcances() && cena().dh === true);
  const nomes = [[1,"Corpo a corpo"],[2,"Muito próximo"],[3,"Muito próximo"],[4,"Próximo"],[6,"Próximo"],[7,"Distante"],[12,"Distante"],[13,"Muito distante"]];
  ver("nomes dos alcances", nomes.every(([n, t]) => MS.textoRegua(pt(0), pt(n)).startsWith(t + " · " + n)));
  ver("área com alcance", /^raio Próximo · 5 quadrados$/.test(MS.area({t:"circ", x:0, y:0, x2:c * 5, y2:0})));
  q('[data-aba="tok"]').click();
  ver("lista o combate de Daggerheart", /Combate de Daggerheart/.test(q("#ms-painel").textContent) && /Dificuldade 12 · PV 3\/5/.test(q("#ms-painel").textContent) && /lacaios 3\/4/.test(q("#ms-painel").textContent));
  q('[data-a="todosdh"]').click();
  const tk = cena().tokens.find(t => t.dh === "a1");
  ver("token do adversário oculto com PV de lá", tk && tk.hid && MS.info(tk).hp === 3 && MS.info(tk).rot === "Dificuldade");
  MS.poe({ficha:ficha.id, n:ficha.name, pc:true});
  ver("token da ficha usa Evasão", MS.info(cena().tokens.find(t => t.ficha === ficha.id)).rot === "Evasão" && /Evasão/.test(q(".ms-sel").textContent));
  const al = q('[data-t="alc"]'); al.checked = true; al.dispatchEvent(new w.Event("input", {bubbles:true}));
  ver("mostrar alcances fica no token", cena().tokens.some(t => t.alc === true));


  /* ---------- ficha em Markdown, impressão e PDF ---------- */
  w.location.hash = "#fichas"; await espera(80);
  const P = E.pacotes ? await E.pacotes.pega("dh") : null;
  const carta = P.cartas.find(x => x.n === "Forno 1");
  const dados = JSON.parse(w.localStorage.getItem("escudo-fichas-v1"));
  const base = dados.chars.find(c => c.id === ficha.id);
  let copiado = "";
  w.navigator.clipboard = undefined;
  Object.defineProperty(w.navigator, "clipboard", {configurable:true, value:{writeText:t => { copiado = t; return Promise.resolve(); }}});
  const campoF = (k, v) => { const x = d.querySelector('#sheet [data-k="' + k + '"]'); x.value = v; x.dispatchEvent(new w.Event("input", {bubbles:true})); if (x.isConnected) x.dispatchEvent(new w.Event("change", {bubbles:true})); };
  campoF("name", "Ana Broa"); campoF("cls", "Padeiro"); await espera(60); campoF("sub", "Confeiteiro"); campoF("anc", "Povo de Vidro"); campoF("com", "Da Ponte");
  campoF("dhAt.agi", "2"); campoF("dhAt.pre", "-1"); campoF("dhExp.0.n", "Madrugar"); campoF("notes", "Deve dois pães.\n\n> citação minha");
  const cs = sh.querySelector('[data-act="dhbox"][data-r="pv"][data-i="2"]'); if (cs) cs.click();
  sh.querySelector("#dh-item-n").value = "Fermento"; clica('[data-act="dhinvadd"]'); sh.querySelector("#dh-item-n").value = "Fermento"; clica('[data-act="dhinvadd"]');
  d.querySelector("#ch-md").click(); await espera(60);
  const mdTxt = copiado;
  ver("markdown com cabeçalho", /sistema: Daggerheart/.test(mdTxt) && /^# Ana Broa$/m.test(mdTxt) && /classe: Padeiro \(Confeiteiro\)/.test(mdTxt));
  ver("markdown com seções", /- Madrugar \+2/.test(mdTxt) && /- Principal: Rolo da Vó \| Presença/.test(mdTxt) && /- 2× Fermento\n> Cresce\./.test(mdTxt) && /PV 2\/\d/.test(mdTxt));
  ver("texto do livro só em citação ou no bloco de dados", mdTxt.split("%% escudo-dh")[0].split("\n").filter(l => l.includes("Cresce.")).every(l => l.startsWith(">")));
  const antes = FD();
  const importa = async t => { d.querySelector("#ch-imp").click(); d.querySelector("#ch-imp-text").value = t; d.querySelector("#ch-imp-ok").click(); await espera(80); return FD(); };
  const limpo = c => { const o = JSON.parse(JSON.stringify(c)); ["id","img","camp","upd","arq"].forEach(k => delete o[k]); const ordena = v => Array.isArray(v) ? v.map(ordena) : v && typeof v === "object" ? Object.keys(v).sort().map(k => [k, ordena(v[k])]) : v; return JSON.stringify(ordena(o)); };
  let volta = await importa(mdTxt);
  ver("ida e volta cria ficha nova", volta.id !== antes.id && volta.ed === "dh");
  ver("ida e volta não muda nada", limpo(volta) === limpo(antes));
  if (limpo(volta) !== limpo(antes)) Object.keys(Object.assign({}, antes, volta)).forEach(k => { if (!["id","img","camp","upd"].includes(k) && limpo({k:antes[k]}) !== limpo({k:volta[k]})) errs.push("diferente em " + k + ": " + JSON.stringify(antes[k]) + " != " + JSON.stringify(volta[k])); });
  volta = await importa(mdTxt.replace("# Ana Broa", "# Ana Editada").replace("- Madrugar +2", "- Madrugar +3\n- Sovar +2").replace("- 2× Fermento", "- 5× Fermento\n> Cresce.\n- Corda").replace(/PV 2\//, "PV 4/").replace("Deve dois pães.", "Pagou os pães."));
  ver("o texto editado vale", volta.name === "Ana Editada" && volta.dhExp[0].v === 3 && volta.dhExp[1].n === "Sovar" && volta.dhInv.find(x => x.n === "Fermento").q === 5 && volta.dhInv.some(x => x.n === "Corda") && volta.pvM === 4 && /Pagou os pães[\s\S]*> citação minha/.test(volta.notes));
  ver("item do pacote não guarda o texto", !volta.dhInv.find(x => x.n === "Fermento").t);
  /* modelo preenchido à mão, sem o bloco de dados */
  const mao = E.fichaDHSaida ? null : null;
  const modeloTxt = ["---","tipo: Personagem","sistema: Daggerheart","jogador: Lia","classe: Vigia (Muralha)","nivel: 2","ancestralidade: Povo de Barro","comunidade: Do Poço","---","# Bento",
    "%% comentário ## Inventário %%", "| Agilidade | Força | Acuidade | Instinto | Presença | Conhecimento |", "|---|---|---|---|---|---|", "| +1 | +2 | 0 | 0 | +1 | -1 |", "**Marcados:** PV 1 · Fadiga 2 · Armadura 0 · Esperança 3 · Cicatrizes 0", "**Ouro:** 2 punhado(s) · 1 bolsa(s) · 0 cofre(s)",
    "## Experiências", "- Vigília +2", "## Armas e armadura", "- Principal: Pá", "- Secundária: Faca da casa | Acuidade · Corpo a corpo · d6+1 fís · Uma mão", "- Armadura: Avental", "## Cartas de domínio", "- " + carta.n + " (mão)", "- Carta que não existe (mão)", "## Anotações", "Oi."].join("\n");
  volta = await importa(modeloTxt);
  ver("modelo à mão: identidade", volta.name === "Bento" && volta.cls === "Vigia" && volta.sub === "Muralha" && volta.lvl === 2 && volta.player === "Lia" && volta.dhAt.for === 2 && volta.dhAt.con === -1);
  ver("modelo à mão: números do pacote", volta.dhArma1 && volta.dhArma1.dano === "d10+3" && volta.dhArma2.dano === "d6+1" && volta.dhArmadura.pa === 3 && volta.dhCls && volta.dhCls.evasao === 9);
  ver("modelo à mão: marcas e ouro", volta.pvM === 1 && volta.pfM === 2 && volta.dhEsp === 3 && volta.ouro.b === 1 && volta.dhCartas.length === 1 && volta.dhCartas[0].onde === "mao" && volta.notes === "Oi.");
  ver("avisa o que não achou", /Carta que não existe/.test(d.querySelector("#ch-toast").textContent));
  /* modelo vazio e backup em JSON */
  let baixado = null; E.semImpressao = () => true; E.salvar = async (n, b) => { baixado = {n, b}; };
  d.querySelector("#ch-md-tpl").click(); await espera(60);
  ver("modelo baixado", baixado && /Daggerheart/.test(baixado.n));
  const lerBlob = b => new Promise(ok => { const r = new w.FileReader(); r.onload = () => ok(r.result); r.readAsText(b); });
  volta = await importa(await lerBlob(baixado.b));
  ver("modelo vazio importa", volta.ed === "dh" && volta.cls === "" && volta.dhExp.length === 2 && volta.dhCartas.length === 0 && !volta.dhArma1);
  d.querySelector("#ch-json").click(); await espera(40);
  const n0 = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")).chars.length;
  volta = await importa(JSON.stringify([antes]));
  ver("backup JSON mantém a ficha DH", limpo(volta) === limpo(antes) && JSON.parse(w.localStorage.getItem("escudo-fichas-v1")).chars.length === n0 + 1);
  /* impressão e PDF */
  E.pf.monta();
  const pf = d.getElementById("pf");
  ver("impressão", pf && /Ana Broa/.test(pf.textContent) && /Limiar grave/.test(pf.textContent) && /Rolo da Vó/.test(pf.textContent) && /Fermento/.test(pf.textContent) && !/ainda não tem/.test(pf.textContent));
  E.pf.limpa();
  if (w.PDFLib){
    for (const estilo of ["ilustrada", "simples"]){
      const bytes = await E.pdfFicha.monta(antes, estilo);
      const doc = await w.PDFLib.PDFDocument.load(bytes), valores = doc.getForm().getFields().filter(f => f.getText).map(f => f.getText() || "").join("\n");
      ver("PDF " + estilo, doc.getPageCount() >= 3 && /Ana Broa/.test(valores) && /Rolo da Vó/.test(valores) && /Fermento/.test(valores));
    }
  } else falhas.push("sem pdf-lib no teste");

  /* ---------- Painel, busca geral e Campanhas ---------- */
  E.campanha.muda(E.campanha.atual().id, {ed:"dh", name:"Mesa de Teste"});
  const proprios = E.combateDH.proprios();
  proprios.adv.push({n:"Ganso Raivoso", tipo:"Solo", patamar:1, dif:11, pv:4, pf:2, habs:[], upd:Date.now()});
  E.combateDH.estado().encontros.push({id:"e1", nome:"Emboscada no moinho", itens:[{n:"Rato", q:3}], amb:[]});
  E.combateDH.estado().medo = 4;
  w.localStorage.setItem(E.campanha.chave("escudo-dh-combate-v1"), JSON.stringify(E.combateDH.estado()));
  ver("busca acha criatura própria", E.buscaGlobal("ganso").some(x => x.g === "Monstros e NPCs" && /Daggerheart/.test(x.s)));
  const enc = E.buscaGlobal("moinho").find(x => x.g === "Encontros");
  ver("busca acha encontro salvo", enc && /3× Rato/.test(enc.s));
  ver("busca acha a ficha", E.buscaGlobal("Bento").length > 0);
  w.location.hash = "#inicio"; await espera(100); E.painel();
  const painel = d.querySelector("#view-inicio").textContent;
  ver("painel no modo Daggerheart", /Medo\s*4/.test(painel) && /Encontros\s*1/.test(painel) && /Cartas/.test(painel) && /Ganso Raivoso/.test(painel));
  d.querySelector('#view-inicio [data-bs="dh"][data-bc="cartas"]').click(); await espera(150);
  ver("atalho do painel abre as cartas", /Forno 1/.test(d.getElementById("view-biblioteca").textContent));
  w.location.hash = "#campanhas"; await espera(100); E.campanhasTela.abre(E.campanha.atual().id);
  const vc = d.querySelector("#view-campanhas").textContent;
  ver("campanha com Daggerheart", /Daggerheart: Medo 4\/12 · 2 na cena · 1 encontro/.test(vc));

  if (process.argv[3]) await comPacoteReal(process.argv[3]);

  FIM();
})().catch(e => { errs.push(e.stack || String(e)); FIM(); });
