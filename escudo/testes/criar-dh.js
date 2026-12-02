// Assistente de Daggerheart: passos, bloqueios, o que falta, ficha final; com o pacote real, cria todas as subclasses.
// O pacote do exemplo é inventado. Uso: node criar-dh.js ../index.html ["caminho do pacote real.json"]
const fs = require("fs");
const {abre, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);

function assistente(w){
  const d = w.document, q = s => d.querySelector(".cpdh " + s), todos = s => [...d.querySelectorAll(".cpdh " + s)];
  const muda = (s, v) => { const x = q(s); if (!x) throw new Error("não achei " + s); if (x.type === "checkbox") x.checked = !!v; else x.value = v; x.dispatchEvent(new w.Event("input", {bubbles:true})); if (x.isConnected) x.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const s = (k, v) => muda('[data-s="' + k + '"]', v);
  const pick = (k, v) => { const b = todos('[data-pick="' + k + '"]').find(b => b.dataset.v === v); if (!b) throw new Error("sem cartão " + k + " " + v); b.click(); };
  const avanca = () => q('[data-a="avancar"]'), vai = () => { if (avanca().disabled) throw new Error("travado em " + titulo() + ": " + aviso()); avanca().click(); };
  const aviso = () => q(".cp-aviso").textContent, titulo = () => (q(".cp-corpo h2") || {}).textContent || "";
  const abrir = () => { d.querySelector("#ch-wizard").click(); d.querySelector('.cpmenu [data-sis="dh"]').click(); };
  const opcoes = k => todos('[data-s="' + k + '"] option').filter(o => o.value);
  const primeira = k => { const o = opcoes(k).find(o => !o.disabled); if (!o) throw new Error("sem opção em " + k); s(k, o.value); return o.value; };
  const cartas = () => todos("[data-carta]");
  const F = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(c => c.id === D.cur); };
  return {d, q, todos, s, pick, avanca, vai, aviso, titulo, abrir, opcoes, primeira, cartas, muda, F};
}
const ATS = ["agi","for","acu","ins","pre","con"], VAL = [2, 1, 1, 0, 0, -1];
/* percorre o assistente inteiro com a primeira opção válida de cada passo */
function completo(a, cls, sub, o){
  o = o || {};
  a.pick("cls", cls); a.pick("sub", sub);
  if (a.q('[data-s="elem"]')) a.primeira("elem");
  a.vai();
  if (o.mista){ a.s("mista", true); a.pick("anc", o.anc); a.s("anc2", o.anc2); } else a.pick("anc", o.anc || a.q('[data-pick="anc"]').dataset.v);
  a.pick("com", a.q('[data-pick="com"]').dataset.v); a.vai();
  ATS.forEach((k, i) => a.s("at." + k, String(VAL[i]))); a.vai();
  a.vai();
  a.primeira("arma1"); a.primeira("armadura"); if (a.q('[data-s="pocao"]')) a.primeira("pocao"); if (a.q('[data-s="itemCls"]')) a.primeira("itemCls");
  const ar2 = a.opcoes("arma2").find(x => !x.disabled); if (ar2) a.s("arma2", ar2.value);
  a.vai();
  if (a.q('[data-s="resp.0"]')) a.s("resp.0", "Uma resposta");
  a.vai();
  a.s("exps.0", "Primeira"); a.s("exps.1", "Segunda");
  if (a.q('[data-s="expBonus"]')) a.s("expBonus", "1");
  if (a.q('[data-s="comp.nome"]')){ a.s("comp.nome", "Bidu"); a.s("comp.especie", "cão"); a.s("comp.exps.0", "Faro"); a.s("comp.exps.1", "Guarda"); }
  a.vai();
  const n = +(a.q(".cp-corpo p b") || {}).textContent;
  for (let i = 0; i < n; i++){ const c = a.cartas().find(c => !c.checked && !c.disabled); a.muda('[data-carta="' + c.dataset.carta + '"]', true); }
  a.vai();
  if (a.q('[data-s="vinc.0"]')) a.s("vinc.0", "Um vínculo");
  a.vai();
  a.s("name", o.nome || (cls + " " + sub));
  a.vai();
  return n;
}

async function comExemplo(){
  let w = await abre(html, errs, {}), a = assistente(w);
  a.abrir(); await espera(80);
  ver("sem pacote o menu tem Daggerheart e pede o arquivo", /Falta o pacote/.test(a.titulo()) && a.avanca().disabled);
  await w.ESCUDO.pacotes.importa(JSON.stringify(exemplo())); await espera(120);
  ver("importar com o assistente aberto atualiza", /Classe/.test(a.titulo()) && a.todos('[data-pick="cls"]').length === 2);
  ver("passos na ordem do livro", a.todos(".cp-passos button").map(b => b.textContent.replace(/^\d+\. /, "")).join() === "Sistema,Classe,Herança,Atributos,Números iniciais,Equipamento,Histórico,Experiências,Cartas,Conexões,Revisão");
  ver("começa travado", a.avanca().disabled && /escolher a classe/.test(a.aviso()) && a.todos(".cp-passos button")[3].disabled);
  a.pick("cls", "Padeiro"); ver("pede subclasse", /subclasse/.test(a.aviso()) && a.todos('[data-pick="sub"]').length === 2);
  a.pick("sub", "Confeiteiro"); a.vai();
  a.s("mista", true); a.pick("anc", "Povo de Vidro"); a.pick("com", "Da Ponte");
  ver("mista pede a segunda", /segunda/.test(a.aviso()) && !a.opcoes("anc2").some(o => o.value === "Povo de Vidro"));
  a.s("anc2", "Povo de Barro"); a.vai();
  a.s("at.agi", "2");
  ver("valor usado fica bloqueado", a.q('[data-s="at.for"] option[value="2"]').disabled && !a.q('[data-s="at.for"] option[value="1"]').disabled);
  a.s("at.for", "1"); a.s("at.acu", "1");
  ver("segundo +1 usado", a.q('[data-s="at.ins"] option[value="1"]').disabled && /distribuir 3/.test(a.aviso()));
  a.s("at.ins", "0"); a.s("at.pre", "0"); a.s("at.con", "-1"); a.vai();
  const num = () => a.q(".cp-res").textContent;
  ver("números iniciais: " + num(), /Evasão11/.test(num()) && /Pontos de Vida7/.test(num()) && /Fadiga7/.test(num()) && /Esperança2 de 6/.test(num()) && /Proficiência1/.test(num()));
  a.vai();
  ver("só 1º patamar", !a.opcoes("arma1").some(o => o.value === "Pá Grande") && !a.opcoes("armadura").some(o => o.value === "Cofre"));
  ver("mágica liberada com conjuração", !a.q('[data-s="arma1"] option[value="Colher"]').disabled);
  a.s("arma1", "Pá"); ver("duas mãos bloqueia secundária", a.opcoes("arma2").every(o => o.disabled));
  a.s("arma1", "Rolo"); a.s("arma2", "Tampa"); a.s("arma1", "Pá");
  a.s("arma1", "Rolo"); ver("trocar para duas mãos limpou a secundária", a.q('[data-s="arma2"]').value === "");
  a.s("arma2", "Tampa"); a.s("armadura", "Avental");
  ver("falta poção e item", /poção/.test(a.aviso()));
  a.s("pocao", "Poção de Vigor Menor");
  ver("item da classe com duas opções", a.opcoes("itemCls").map(o => o.value).join("|") === "Um rolo gasto|Uma peneira azul" && /item da classe/.test(a.aviso()));
  a.s("itemCls", "Uma peneira azul");
  ver("prévia da armadura", /Evasão 12 · Armadura 4 · limiares 6\/12/.test(a.q(".cp-corpo").textContent.replace(/\s+/g, " ")));
  a.vai(); a.s("resp.1", "A tia"); a.vai();
  ver("pede Experiências", /Experiências/.test(a.aviso()) && !a.q('[data-s="comp.nome"]'));
  a.s("exps.0", "Sovador"); a.s("exps.1", "Madrugador"); a.vai();
  ver("2 cartas de 1º nível dos domínios", a.cartas().length === 6 && /escolher 2 cartas/.test(a.aviso()));
  a.muda('[data-carta="1"]', true); a.muda('[data-carta="2"]', true);
  ver("não deixa passar de 2", a.cartas().filter(c => !c.checked).every(c => c.disabled) && !a.avanca().disabled);
  a.vai(); a.s("vinc.0", "O padre"); a.vai();
  ver("revisão pronta", /Revisão/.test(a.titulo()) && !a.q(".cp-falta") && a.avanca().textContent === "Criar ficha");
  a.s("name", "Nina"); a.s("pron", "ela"); a.vai(); await espera(60);
  let f = a.F();
  ver("cria a ficha", a.d.querySelector(".cpdh").hidden && !!a.d.querySelector("#sheet .dh") && f.name === "Nina" && f.ed === "dh" && f.lvl === 1);
  ver("escolhas na ficha", f.cls === "Padeiro" && f.sub === "Confeiteiro" && f.mista && f.anc2 === "Povo de Barro" && f.com === "Da Ponte" && f.dhAt.agi === 2 && f.dhAt.con === -1);
  ver("equipamento na ficha", f.dhArma1.n === "Rolo" && f.dhArma2.n === "Tampa" && f.dhArmadura.n === "Avental" && f.ouro.p === 1 && f.ouro.b === 0 && f.dhInv.map(x => x.n).join() === "Tocha,15 metros de corda,Suprimentos básicos,Poção de Vigor Menor,Uma peneira azul");
  ver("estado inicial", f.dhEsp === 2 && f.pvM === 0 && f.pfM === 0 && f.comp === null);
  ver("cartas na mão", f.dhCartas.length === 2 && f.dhCartas.every(x => x.onde === "mao"));
  ver("textos", /A tia/.test(f.dhHist) && /Quem ensinou/.test(f.dhHist) && /O padre/.test(f.dhVinc) && f.dhExp[0].n === "Sovador" && f.dhExp[1].v === 2);

  /* mudar a classe apaga o que dependia dela; voltar entre passos mantém o resto */
  a.abrir(); await espera(30);
  ver("depois de criar, começa do zero", /Classe/.test(a.titulo()) && !a.q('[data-pick].on'));
  a.pick("cls", "Padeiro"); a.pick("sub", "Erudito do Pão"); a.vai(); a.pick("anc", "Povo de Lata"); a.pick("com", "Do Poço"); a.vai();
  ATS.forEach((k, i) => a.s("at." + k, String(VAL[i]))); a.vai(); a.vai();
  a.s("arma1", "Colher"); a.s("armadura", "Avental"); a.primeira("pocao"); a.primeira("itemCls"); a.vai(); a.vai();
  a.s("exps.0", "Um"); a.s("exps.1", "Dois");
  ver("herança que melhora uma Experiência pede a escolha", /recebe \+1/.test(a.aviso()) && !!a.q('[data-s="expBonus"]'));
  a.s("expBonus", "0"); a.vai();
  ver("carta adicional: 3", /escolher 3 cartas/.test(a.aviso()));
  a.cartas().slice(0, 3).forEach(c => a.muda('[data-carta="' + c.dataset.carta + '"]', true));
  a.todos(".cp-passos button")[1].click(); a.pick("cls", "Vigia");
  ver("trocar de classe trava os passos seguintes", a.todos(".cp-passos button")[2].disabled);
  a.pick("sub", "Pastor"); a.vai(); a.vai(); a.vai(); a.vai();
  ver("sem conjuração: mágica sai e fica bloqueada", a.q('[data-s="arma1"]').value === "" && a.q('[data-s="arma1"] option[value="Colher"]').disabled);
  a.s("arma1", "Rolo"); a.primeira("itemCls"); a.vai(); a.vai();
  ver("companheiro aparece e é obrigatório", !!a.q('[data-s="comp.nome"]') && /companheiro/.test(a.aviso()) && !!a.q('[data-s="expBonus"]'));
  a.s("expBonus", "1"); a.s("comp.nome", "Rex"); a.s("comp.exps.0", "Faro"); a.s("comp.exps.1", "Salto"); a.vai();
  ver("cartas antigas saíram", a.cartas().every(c => !c.checked) && /escolher 2 cartas/.test(a.aviso()));
  a.cartas().slice(0, 2).forEach(c => a.muda('[data-carta="' + c.dataset.carta + '"]', true)); a.vai(); a.vai(); a.vai(); await espera(40);
  f = a.F();
  ver("ficha com companheiro e Experiência +3", f.cls === "Vigia" && f.comp.nome === "Rex" && f.comp.exps[1].n === "Salto" && f.dhExp[1].v === 3 && f.dhExp[0].v === 2 && f.name === "Novo personagem");

  /* classe que ignora as mãos */
  a.abrir(); await espera(30); a.pick("cls", "Vigia"); a.pick("sub", "Muralha"); a.vai(); a.pick("anc", "Povo de Barro"); a.pick("com", "Da Ponte"); a.vai();
  ATS.forEach((k, i) => a.s("at." + k, String(VAL[i]))); a.vai(); a.vai(); a.s("arma1", "Pá");
  ver("ignora o tipo de empunhadura", !a.q('[data-s="arma2"] option[value="Tampa"]').disabled);
  a.q('[data-a="recomecar"]').click(); ver("recomeçar limpa", /Classe/.test(a.titulo()) && !a.q('[data-pick].on'));
  a.q('[data-a="voltar"]').click(); ver("voltar no 1º passo vai aos sistemas", !a.d.querySelector(".cpmenu").hidden && a.d.querySelector(".cpdh").hidden);
  w.close();
}

async function comReal(arq){
  const txt = fs.readFileSync(arq, "utf8"), R = JSON.parse(txt).dados, w = await abre(html, errs, {}), a = assistente(w);
  ver("pacote real importa", !!(await w.ESCUDO.pacotes.importa(txt)).pacote); await espera(300);
  const anc = R.ancestralidades.map(x => x.n); let feitas = 0, i = 0; const ruins = [], resumo = [];
  for (const s of R.subclasses){
    try {
      a.abrir(); await espera(20);
      const o = i % 3 === 2 ? {mista:true, anc:anc[i % anc.length], anc2:anc[(i + 7) % anc.length]} : {anc:anc[i % anc.length]};
      const n = completo(a, s.classe, s.n, o); await espera(20);
      const f = a.F(), cl = R.classes.find(c => c.n === s.classe);
      const bom = f.cls === s.classe && f.sub === s.n && f.dhCartas.length === n && f.dhCartas.every(c => cl.dominios.includes(c.dom) && c.nivel === 1) && !!f.dhArma1 && !!f.dhArmadura && f.dhInv.length === 5 && f.ouro.p === 1 &&
        (s.n !== "Treinador") === !f.comp && !!a.d.querySelector("#sheet .dh") && !/undefined|NaN|null/.test(a.d.querySelector("#sheet .dh .dash").textContent);
      if (!bom) ruins.push(s.n); else feitas++;
      resumo.push(s.n + " " + n + (f.dhElem ? " elem" : "") + (f.dhExp.some(x => x.v === 3) ? " exp+1" : "") + (f.comp ? " comp" : ""));
    } catch(e){ ruins.push(s.n + ": " + e.message); const x = a.d.querySelector('.cpdh [data-a="recomecar"]'); if (x) x.click(); }
    i++;
  }
  ver("todas as subclasses: " + feitas + "/" + R.subclasses.length + " " + ruins.join("; "), feitas === 18 && !ruins.length);
  console.log("pacote real: " + feitas + " subclasses criadas → " + resumo.join(", "));
  /* cada ancestralidade e comunidade abre sem erro e muda os números como esperado */
  a.abrir(); await espera(20); a.pick("cls", R.classes[0].n); a.pick("sub", R.subclasses.find(s => s.classe === R.classes[0].n).n); a.vai();
  const ef = [];
  for (const n of anc){ a.pick("anc", n); a.pick("com", R.comunidades[0].n); a.vai(); ATS.forEach((k, j) => a.s("at." + k, String(VAL[j]))); a.vai();
    const t = a.q(".cp-res").textContent, m = t.match(/Evasão(\d+)Pontos de Vida(\d+)Fadiga(\d+)/);
    if (+m[1] !== R.classes[0].evasao || +m[2] !== R.classes[0].pv || +m[3] !== 6) ef.push(n + " " + m.slice(1).join("/"));
    a.todos(".cp-passos button")[2].click(); }
  console.log("ancestralidades que mudam os números (classe " + R.classes[0].n + "): " + ef.join(", "));
  ver("bônus de ancestralidade só onde esperado: " + ef.length, ef.length === 3);
  w.close();
}

(async () => {
  try { await comExemplo(); if (process.argv[3]) await comReal(process.argv[3]); } catch(e){ falhas.push(e.stack); }
  const E = errs.filter(e => !/getContext/.test(e));
  console.log("criar-dh: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", E.length ? [...new Set(E)].slice(0, 5) : "nenhum"); process.exit(falhas.length || E.length ? 1 : 0);
})();
