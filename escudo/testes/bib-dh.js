// Daggerheart na Biblioteca: verbetes do pacote, filtros das cartas, busca, favoritos, comparação, trocar e remover o pacote.
// O exemplo daqui é inventado. Uso: node bib-dh.js ../index.html ["caminho do pacote real.json"]
const {JSDOM} = require("jsdom"), fs = require("fs");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);
const espera = ms => new Promise(r => setTimeout(r, ms));

/* pacotes.js de verdade, com um IndexedDB de mentira que sobrevive à recarga ("disco") */
function idbFalso(disco){
  return {open(nome){ const r = {}, D = disco[nome] = disco[nome] || {m:new Map(), novo:true}, novo = D.novo; D.novo = false;
    r.result = {close(){}, createObjectStore:() => ({createIndex(){}}), transaction(){
      const t = {objectStore:() => { const faz = f => { const q = {}; q.result = f(); setTimeout(() => q.onsuccess && q.onsuccess(), 0); return q; };
        return {get:k => faz(() => D.m.get(k)), getAll:() => faz(() => []), delete:k => faz(() => { D.m.delete(k); }), add:() => faz(() => 1), put:v => faz(() => { if (v && v.sistema) D.m.set(v.sistema, JSON.parse(JSON.stringify(v))); })}; }};
      setTimeout(() => t.oncomplete && t.oncomplete(), disco.atraso || 1); return t; }};
    setTimeout(() => { if (novo && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess && r.onsuccess(); }, 0); return r; }};
}
async function abre(disco, guardado, hash){
  const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/" + (hash || "#biblioteca"),
    beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; if (disco) w.indexedDB = idbFalso(disco);
      Object.entries(guardado || {}).forEach(([k, v]) => w.localStorage.setItem(k, v)); w.addEventListener("error", e => errs.push(e.message));
      w.console.error = (...a) => errs.push(a.join(" ")); }});
  await espera(150); return dom.window;
}
const copia = w => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)]));

function exemplo(){
  const h = [{n:"Golpe Teste", t:"Faz **algo** zunzum.", tipo:"ação"}];
  const carta = (num, n, dominio, nivel, tipo, custo, o) => Object.assign({num, n, grupo:"dominio", dominio, nivel, tipo, custo, linha:tipo + " | " + nivel + "º nível de " + dominio + " | Custo " + custo, texto:"Texto de " + n + ".\n\n- **Um:** primeira opção\n- **Dois:** segunda"}, o);
  const dados = {
    classes:[{n:"Padeiro", pg:1, desc:"Faz pão.", dominios:["Forno", "Massa"], evasao:10, pv:6, itens:"rolo", esperanca:{n:"Fornada", t:"Gaste 3."}, habs:h, perguntas:["Qual pão?"], vinculos:["Quem come?"]}],
    subclasses:[{n:"Confeiteiro", classe:"Padeiro", conj:"Presença", pg:2, desc:"Doces.", fundamental:h, especializacao:[{n:"Glacê", t:"x"}], maestria:[{n:"Bolo", t:"y"}]}],
    ancestralidades:[{n:"Povo de Vidro", pg:3, desc:"Brilha.", habs:h}], comunidades:[{n:"Da Ponte", pg:4, desc:"Mora na ponte.", habs:h}],
    dominios:[{n:"Forno", pg:5, desc:"Calor."}, {n:"Massa", pg:5, desc:"Farinha."}],
    cartas:[carta(1, "Brasa Mansa", "Forno", 1, "Feitiço", 0, {obs:"o livro diz outra coisa"}), carta(2, "Pão Duro", "Massa", 2, "Talento", 1), carta(3, "Receita Antiga", "Forno", 2, "Grimório", 2),
      {num:4, n:"Confeiteiro", grupo:"subclasse", classe:"Padeiro", etapa:"Fundamental", linha:"Padeiro | Fundamental", texto:"a"}, {num:5, n:"Confeiteiro", grupo:"subclasse", classe:"Padeiro", etapa:"Maestria", linha:"Padeiro | Maestria", texto:"b"}],
    formas:[{n:"Galinha", patamar:1, pg:6, exemplos:"galo", bonus:"+1", ataque:"d4", vantagem:"", habs:h}],
    armas:[{n:"Rolo", slot:"principal", grupo:"", patamar:1, atributo:"Força", alcance:"Corpo a corpo", dano:"d8", tipo:"fís", maos:"Uma mão", hab:"Pesado: <img src=x onerror=1>", pg:7},
      {n:"Faca de Pão", slot:"secundaria", grupo:"", patamar:2, atributo:"Força", alcance:"Corpo a corpo", dano:"d6", tipo:"fís", maos:"Uma mão", hab:"", pg:7}],
    armaduras:[{n:"Avental", patamar:1, limiares:[5, 11], armadura:3, hab:"", pg:8}],
    itens:[{soma:"01", n:"Fermento", t:"Cresce.", pg:9}], consumiveis:[{soma:"01", n:"Chá", t:"Quente.", pg:9}],
    adversarios:[{n:"Rato", tipo:"Lacaio", patamar:1, pg:10, desc:"Rói.", motivacoes:"roer", dif:11, pv:1, pf:1, limiares:[null, null], atq:-1, arma:"Dentes", alcance:"corpo a corpo", dano:"2 fís", exp:"Fuga +2", habs:h},
      {n:"Enxame", tipo:"Horda", nota:"3/PV", patamar:2, pg:10, desc:"Muitos.", motivacoes:"comer", dif:12, pv:4, pf:2, limiares:[4, null], atq:2, arma:"Dentes", alcance:"próximo", dano:"d8", habs:h}],
    exemplos:[{n:"Rato", tipo:"Solo", patamar:2, pg:11, desc:"Grande.", motivacoes:"", dif:14, pv:8, pf:3, limiares:[8, 16], atq:3, arma:"Cauda", alcance:"próximo", dano:"2d6", habs:h}],
    ambientes:[{n:"Padaria", tipo:"Social", patamar:1, pg:12, desc:"Cheira bem.", impulsos:"vender", adversarios:"rato", dif:"especial (veja Movimento)", habs:[{n:"Fila", tipo:"passiva", t:"Anda.", perguntas:"Quem furou a fila?"}]}],
    regras:[{cap:"Jogo", sec:"", t:"Passo 1", pg:20, texto:"a"}, {cap:"Jogo", sec:"", t:"Passo 1", pg:21, texto:"b"}, {cap:"Jogo", sec:"", t:"Passo 1", pg:21, texto:"c"},
      {cap:"Jogo", sec:"", t:"Condições", pg:22, texto:"Há duas.\n\n#### Assado\n\nFicou no forno.\n\n#### Cru\n\nFalta tempo.\n\n### Tirando condições\n\nEspere.\n\n#### Fim\n\nAcaba."}]};
  return {formato:"escudo-pacote", versao:1, sistema:"dh", nome:"Teste", contagens:Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, v.length])), dados};
}

function ferramentas(w){
  const d = w.document, q = s => d.querySelector(s), todos = s => [...d.querySelectorAll(s)];
  const muda = (s, v) => { const x = q(s); x.value = v; x.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const busca = t => { q("#bib-q").value = t; q("#bib-q").dispatchEvent(new w.Event("input", {bubbles:true})); };
  const aba = c => q('.bib-cats [data-cat="' + c + '"]').click();
  const lista = () => todos("#bib-l .bib-it").map(b => b.dataset.id);
  const total = () => parseInt((q("#bib-cont").textContent || "0").replace(/\./g, "")) || 0;
  const vista = v => { const r = q('[name="bib-vis"][value="' + v + '"]'); r.checked = true; r.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const abas = () => todos(".bib-cats [data-cat]").filter(b => !b.hidden && b.dataset.cat).map(b => b.dataset.cat);
  return {q, todos, muda, busca, aba, lista, total, vista, abas};
}

async function comExemplo(){
  /* sem pacote e sem IndexedDB */
  let w = await abre(null), t = ferramentas(w);
  const semPacote = w.ESCUDO.biblioteca.total(), so = ["comunidades", "dominios", "cartas", "formas", "ambientes"];
  ver("sem pacote não há Daggerheart", !t.q('#bib-ed option[value="dh"]') && !t.abas().some(c => so.includes(c)));
  t.q("#bib-novo").click();
  ver("sem pacote o formulário não oferece Daggerheart", !t.q('#bf-ed option[value="dh"]') && !t.q('#bf-cat option[value="cartas"]'));
  w.close();

  const disco = {}, P = exemplo(), n = Object.values(P.contagens).reduce((a, b) => a + b, 0);
  const poe = async p => { const r = await w.ESCUDO.pacotes.importa(JSON.stringify(p)); await espera(60); return r; };
  w = await abre(disco); t = ferramentas(w);
  ver("importa", !!(await poe(P)).pacote);
  ver("entra tudo, mais as 2 condições", w.ESCUDO.biblioteca.total() === semPacote + n + 2);
  ver("sistema aparece sem recarregar", !!t.q('#bib-ed option[value="dh"]') && t.abas().includes("cartas"));
  t.muda("#bib-ed", "dh");
  ver("abas do Daggerheart: " + t.abas(), t.abas().join() === "especies,comunidades,classes,subclasses,dominios,cartas,formas,equipamento,itens,monstros,ambientes,condicoes,regras");
  ver("nomes das abas", t.q('[data-cat="especies"]').textContent === "Ancestralidades" && t.q('[data-cat="monstros"]').textContent === "Adversários" && t.q('[data-cat="itens"]').textContent === "Tesouros");

  /* cartas e filtros */
  t.aba("cartas");
  ver("cartas: 4 filtros", t.todos("[data-fx]").length === 3 && !t.q("#bib-lv").disabled && t.lista().length === 5);
  t.muda('[data-fx="custo"]', "0"); ver("custo 0", t.lista().join() === "dh|cartas|1");
  t.muda('[data-fx="custo"]', ""); t.muda('[data-fx="dominio"]', "Forno"); ver("domínio", t.lista().length === 2);
  t.muda("#bib-lv", "2"); ver("domínio e nível", t.lista().join() === "dh|cartas|3");
  t.muda('[data-fx="tipo"]', "Talento"); ver("filtros somam", t.lista().length === 0);
  t.muda('[data-fx="dominio"]', ""); ver("tipo e nível", t.lista().join() === "dh|cartas|2");
  t.q('.bib-it[data-id="dh|cartas|2"]').click();
  ver("cabeçalho da carta", t.q("#bib-ver h3").textContent === "Pão Duro | Talento | 2º nível de Massa | Custo 1");
  ver("lista da carta", t.todos("#bib-ver li").length === 2 && !t.q(".bib-aviso"));
  w.ESCUDO.biblioteca.abrir("dh|cartas|1"); await espera(30);
  ver("abrir limpa os filtros", t.lista().includes("dh|cartas|1") && /outra coisa/.test(t.q("#bib-ver .bib-aviso").textContent));
  t.muda('[data-fx="tipo"]', "Subclasse"); ver("cartas com o mesmo nome", t.lista().join() === "dh|cartas|4,dh|cartas|5");
  t.aba("monstros"); ver("filtro de carta não vai para outra aba", t.lista().length === 3);
  t.muda('[data-fx="tipo"]', "Horda"); ver("tipo de adversário", t.lista().join() === "dh|adversarios|Enxame");
  t.muda('[data-fx="tipo"]', ""); t.muda("#bib-lv", "1"); ver("patamar", t.lista().join() === "dh|adversarios|Rato");
  t.q("#bib-l .bib-it").click();
  const v = t.q("#bib-ver").textContent;
  ver("adversário", /−1/.test(v) && /Limiaresnenhum/.test(v) && /Fuga \+2/.test(v) && /pág\. 10/.test(t.q("#bib-ver .bib-src").textContent));
  ver("adversário não vai para a luta de D&D", !t.q("#bib-ver [data-bib-luta]"));
  const txt = id => { const e = w.ESCUDO.biblioteca.verbete(id); return e ? e.html() : ""; };
  ver("limiar só maior", /4 \/ nenhum/.test(txt("dh|adversarios|Enxame")) && /3\/PV/.test(txt("dh|adversarios|Enxame")));
  ver("pergunta e dificuldade em texto do ambiente", /furou a fila/.test(txt("dh|ambientes|Padaria")) && /especial \(veja/.test(txt("dh|ambientes|Padaria")));
  ver("classe completa", ["Fornada", "Golpe Teste", "Qual pão", "Quem come", "Confeiteiro", "Forno e Massa", "rolo"].every(x => txt("dh|classes|Padeiro").includes(x)));
  ver("subclasse completa", ["Golpe Teste", "Glacê", "Bolo", "Presença"].every(x => txt("dh|subclasses|Confeiteiro").includes(x)));
  ver("condições separadas", /forno/.test(txt("dh|condicoes|Assado")) && /Falta/.test(txt("dh|condicoes|Cru")) && !w.ESCUDO.biblioteca.verbete("dh|condicoes|Fim") && !/Tirando/.test(txt("dh|condicoes|Cru")));
  ver("regras com o mesmo título", ["dh|regras|Passo 1|p20", "dh|regras|Passo 1|p21", "dh|regras|Passo 1|p21|2"].every(id => w.ESCUDO.biblioteca.verbete(id)));
  ver("texto do pacote não vira HTML", !/<img/.test(txt("dh|armas|Rolo")) && /&lt;img/.test(txt("dh|armas|Rolo")));

  /* busca, favoritos, histórico e comparação */
  t.aba(""); t.muda("#bib-lv", ""); t.busca("faz algo zunzum"); ver("busca no texto com negrito no meio", t.lista().length >= 8 && t.lista().every(i => i.startsWith("dh|")));
  t.busca("strong"); ver("busca não acha as marcações", !t.lista().some(i => i.startsWith("dh|")));
  t.busca("");
  ver("busca do site", w.ESCUDO.buscaGlobal("pão duro").some(x => x.g === "Biblioteca" && /Cartas · DH/.test(x.s)));
  w.ESCUDO.biblioteca.abrir("dh|cartas|2"); await espera(20); t.q("#bib-fav").click(); t.q("#bib-cmp").click();
  w.ESCUDO.biblioteca.abrir("dh|armas|Rolo"); await espera(20); t.q("#bib-cmp").click();
  ver("comparação", t.todos(".bib-2 .bib-v").length === 2 && /Custo 1/.test(t.q(".bib-2").textContent));
  t.q("#bib-cmp-x").click();
  t.aba("cartas"); t.muda('[data-fx="dominio"]', "Forno");
  const guardado = copia(w); w.close();

  /* recarga com leitura lenta: o filtro salvo espera o pacote */
  disco.atraso = 1500; w = await abre(disco, guardado); t = ferramentas(w);
  ver("espera o pacote", t.q("#bib-ed").value === "dh" && /Abrindo o pacote/.test(t.q("#bib-l").textContent));
  await espera(2000); disco.atraso = 0;
  ver("filtro continua depois de recarregar", t.q("#bib-ed").value === "dh" && (t.q('[data-fx="dominio"]') || {}).value === "Forno" && t.lista().length === 2);
  t.muda('[data-fx="dominio"]', ""); t.aba("");
  t.vista("fav"); ver("favorito continua", t.lista().join() === "dh|cartas|2");
  t.vista("hist"); ver("vistos continuam", t.lista()[0] === "dh|armas|Rolo"); t.vista("todos");

  /* trocar o pacote com um verbete aberto e com o formulário em edição */
  w.ESCUDO.biblioteca.abrir("dh|cartas|2"); await espera(20);
  const P2 = exemplo(); P2.dados.cartas[1].texto = "Texto novo."; delete P2.dados.cartas[0].linha;
  await poe(P2);
  ver("trocar atualiza o verbete aberto", /Texto novo/.test(t.q("#bib-ver").textContent) && t.q("#bib-fav").getAttribute("aria-pressed") === "true");
  ver("pacote antigo avisa", /versão antiga/.test(w.ESCUDO.biblioteca.verbete("dh|cartas|1").html()));
  t.q("#bib-novo").click(); t.q("#bf-n").value = "rascunho";
  ver("com pacote o formulário oferece Daggerheart", !!t.q('#bf-ed option[value="dh"]') && t.q("#bf-cat").value === "cartas");
  await poe(P);
  ver("trocar não apaga o formulário", !!t.q("#bf-n") && t.q("#bf-n").value === "rascunho"); t.q("#bf-x").click();

  /* remover */
  await w.ESCUDO.pacotes.remove("dh"); await espera(60);
  ver("remover tira tudo", w.ESCUDO.biblioteca.total() === semPacote && !t.q('#bib-ed option[value="dh"]') && t.q("#bib-ed").value === "" && !t.abas().includes("cartas") && t.total() === semPacote);
  ver("remover guarda os favoritos", JSON.parse(w.localStorage.getItem("escudo-bib-fav")).includes("dh|cartas|2"));
  await poe(P); t.vista("fav"); ver("favorito volta com o pacote", t.lista().includes("dh|cartas|2"));
  w.close();

  w = await abre({}, {"escudo-bib-filtro":JSON.stringify({ed:"dh", cat:"cartas", lv:"2", x:{custo:"1"}, vista:"todos"})}); t = ferramentas(w);
  ver("filtro salvo sem pacote volta ao normal", t.q("#bib-ed").value === "" && t.total() === semPacote); w.close();
  w = await abre({}, {"escudo-bib-filtro":JSON.stringify({ed:"2024", cat:"monstros", lv:"1-4", vista:"todos"})}); t = ferramentas(w);
  ver("filtro de D&D continua igual", t.q("#bib-ed").value === "2024" && t.q("#bib-lv").value === "1-4" && t.lista().length > 0 && t.q("#bib-fx").hidden);
  await poe(P); t.muda("#bib-ed", "");
  ver("patamar não se mistura com ND", t.q("#bib-lv").value === "1-4" && t.lista().length > 0 && !t.lista().some(i => i.startsWith("dh|"))); w.close();
  w = await abre(disco, {}, "#inicio"); await espera(60);
  ver("painel conta o pacote", w.document.querySelector("#view-inicio").textContent.includes("Entradas" + (semPacote + n + 2).toLocaleString("pt-BR"))); w.close();
  return semPacote;
}

/* pacote real: tudo tem que ser encontrado */
async function comReal(arq, semPacote){
  const R = JSON.parse(fs.readFileSync(arq, "utf8")), w = await abre({}), t = ferramentas(w);
  ver("pacote real importa", !!(await w.ESCUDO.pacotes.importa(JSON.stringify(R))).pacote); await espera(300);
  const B = w.ESCUDO.biblioteca, soma = Object.values(R.contagens).reduce((a, b) => a + b, 0), cond = B.total() - semPacote - soma;
  ver("pacote real inteiro, com 3 condições (" + cond + ")", cond === 3);
  t.muda("#bib-ed", "dh"); while (t.q("#bib-mais")) t.q("#bib-mais").click();
  const ids = t.lista().filter(i => i.startsWith("dh|"));
  ver("ids sem repetição", ids.length === new Set(ids).size && ids.length === soma + 3);
  for (const k of Object.keys(R.dados)) ver("lista " + k, ids.filter(i => i.startsWith("dh|" + k + "|")).length === R.dados[k].length);

  // todo texto e número de cada item aparece no verbete (sem contar as marcações)
  const semTag = h => h.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const limpa = s => String(s).replace(/^\s*(-|\d+[.)])\s/gm, "").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase(), falta = [], us = {};
  const FORA = /^(num|grupo|etapa|contador|slot|cap|sec)$/;
  for (const [k, L] of Object.entries(R.dados)) for (const x of L){
    let id = "dh|" + k + "|" + (k === "cartas" ? x.num : k === "regras" ? x.t + (x.pg ? "|p" + x.pg : "") : x.n);
    us[id] = (us[id] || 0) + 1; if (us[id] > 1) id += "|" + us[id];
    const e = B.verbete(id); if (!e){ falta.push("sem verbete " + id); continue; }
    const h = e.html(), tudo = limpa(e.n + " " + e.s + " " + e.fonte + " " + semTag(h));
    if (/undefined|\[object|NaN|>null/.test(e.s + e.fonte + h)) falta.push("valor estranho em " + id);
    (function anda(val, ch){
      if (val == null || val === "" || FORA.test(ch)) return;
      if (typeof val === "object") return Object.entries(val).forEach(([c, y]) => anda(y, /^\d+$/.test(c) ? ch : c));
      if (!tudo.includes(limpa(val))) falta.push(id + " " + ch);
    })(x, "");
  }
  ver("todos os campos aparecem: " + falta.length + " faltas: " + falta.slice(0, 8).join("; "), !falta.length);
  const nomes = [...new Set(Object.values(R.dados).flatMap(L => L.map(x => x.n || x.t)))];
  const nao = nomes.filter(x => { t.busca(x); return !t.lista().some(i => i.startsWith("dh|") && B.verbete(i).n === x); });
  ver("cada nome é achado pela busca: " + nao.slice(0, 5), !nao.length);
  const t0 = Date.now(); t.busca("esperança"); const ms = Date.now() - t0;
  ver("busca por texto (" + ms + " ms)", ms < 2000 && t.total() > 20);

  t.busca(""); t.aba("cartas");
  const C = R.dados.cartas, conta = (k, v) => { t.muda('[data-fx="' + k + '"]', v); const r = t.total(); t.muda('[data-fx="' + k + '"]', ""); return r; };
  const opc = k => t.todos('[data-fx="' + k + '"] option').map(o => o.value).filter(Boolean);
  ver("filtro de custo no pacote real", opc("custo").join() === "0,1,2,3,4" && opc("custo").every(v => conta("custo", v) === C.filter(c => String(c.custo) === v).length));
  ver("filtro de domínio no pacote real", opc("dominio").length === 9 && opc("dominio").every(v => conta("dominio", v) === 21));
  ver("filtro de tipo no pacote real", opc("tipo").length === 6 && opc("tipo").reduce((a, v) => a + conta("tipo", v), 0) === C.length);
  ver("níveis no pacote real", t.todos("#bib-lv option").map(o => o.value).join() === ",1,2,3,4,5,6,7,8,9,10");
  console.log("pacote real: " + ids.length + " verbetes, " + nomes.length + " nomes procurados, busca em " + ms + " ms");
  w.close();
}

(async () => {
  try { const base = await comExemplo(); if (process.argv[3]) await comReal(process.argv[3], base); } catch(e){ falhas.push(e.stack); }
  console.log("bib-dh: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? [...new Set(errs)].slice(0, 5) : "nenhum"); process.exit(falhas.length || errs.length ? 1 : 0);
})();
