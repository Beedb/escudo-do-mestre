// Comum aos testes da ficha e do assistente de Daggerheart: navegador de mentira e um pacote INVENTADO (nada do livro).
const {JSDOM} = require("jsdom");
const espera = ms => new Promise(r => setTimeout(r, ms));
function idbFalso(disco){
  return {open(nome){ const r = {}, D = disco[nome] = disco[nome] || {m:new Map(), novo:true}, novo = D.novo; D.novo = false;
    r.result = {close(){}, createObjectStore:() => ({createIndex(){}}), transaction(){
      const t = {objectStore:() => { const faz = f => { const q = {}; q.result = f(); setTimeout(() => q.onsuccess && q.onsuccess(), 0); return q; };
        return {get:k => faz(() => D.m.get(k)), getAll:() => faz(() => []), delete:k => faz(() => { D.m.delete(k); }), add:() => faz(() => 1), put:v => faz(() => { if (v && v.sistema) D.m.set(v.sistema, JSON.parse(JSON.stringify(v))); })}; }};
      setTimeout(() => t.oncomplete && t.oncomplete(), 1); return t; }};
    setTimeout(() => { if (novo && r.onupgradeneeded) r.onupgradeneeded(); r.onsuccess && r.onsuccess(); }, 0); return r; }};
}
async function abre(html, errs, disco, guardado){
  const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
    beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; if (disco) w.indexedDB = idbFalso(disco);
      Object.entries(guardado || {}).forEach(([k, v]) => w.localStorage.setItem(k, v)); w.addEventListener("error", e => errs.push(e.message));
      w.console.error = (...a) => errs.push(a.join(" ")); }});
  await espera(200); return dom.window;
}
const copia = w => Object.fromEntries(Object.keys(w.localStorage).map(k => [k, w.localStorage.getItem(k)]));
function exemplo(){
  const H = (n, t) => ({n, t}), cartas = [];
  let num = 0;
  const dom = (n, dominio, nivel, custo) => cartas.push({num:++num, n, grupo:"dominio", dominio, nivel, tipo:"Feitiço", custo, linha:"Feitiço | " + nivel + "º nível de " + dominio + " | Custo " + custo, texto:"Texto de " + n + "."});
  ["Forno", "Massa", "Muro", "Vela"].forEach(d => { for (let i = 1; i <= 3; i++) dom(d + " " + i, d, 1, i - 1); dom(d + " alta", d, 2, 2); });
  cartas[0].contador = {tipo:"marcadores"}; cartas[1].contador = {tipo:"valor", dado:"d4"};
  const fixa = (grupo, n, o) => cartas.push(Object.assign({num:++num, n, grupo, linha:grupo, texto:"Carta fixa " + n}, o));
  const classes = [
    {n:"Padeiro", dominios:["Forno","Massa"], evasao:10, pv:6, itens:"Um rolo gasto ou uma peneira azul", esperanca:H("Fornada","Gaste 3."), habs:[H("Sovar","Faz pão.")], perguntas:["Qual pão?","Quem ensinou?"], vinculos:["Quem come?","Quem queimou?"]},
    {n:"Vigia", dominios:["Muro","Vela"], evasao:9, pv:7, itens:"Um apito ou uma lanterna", esperanca:H("Alerta","Gaste 3."), habs:[H("Ronda","Anda.")], perguntas:["Que torre?"], vinculos:["Quem dormiu?"]}];
  const sub = (n, classe, conj, f) => { ["Fundamental","Especialização","Maestria"].forEach(etapa => fixa("subclasse", n, {classe, etapa}));
    return {n, classe, conj, desc:"Sub " + n, fundamental:f, especializacao:[H("Mais " + n, "x")], maestria:[H("Tudo " + n, "y")]}; };
  const subclasses = [
    sub("Confeiteiro", "Padeiro", "Presença", [H("Massa farta","Receba 1 Ponto de Vida adicional.")]),
    sub("Erudito do Pão", "Padeiro", "Conhecimento", [H("Estante","Ao criar o personagem, receba uma carta de domínio adicional.")]),
    sub("Pastor", "Vigia", "", [H("Amigo fiel","Você tem um companheiro animal à sua escolha.")]),
    sub("Muralha", "Vigia", "", [H("Parede","Você tem um bônus permanente de +1 nos limiares de dano."), H("Braços","Você ignora o tipo de empunhadura das armas.")])];
  const ancestralidades = [
    {n:"Povo de Vidro", habs:[H("Brilho","Você tem um bônus permanente de +1 na Evasão."), H("Casca","Quebra.")]},
    {n:"Povo de Barro", habs:[H("Peso","Pesa."), H("Fôlego","Receba 1 Ponto de Fadiga adicional.")]},
    {n:"Povo de Lata", habs:[H("Projeto","Escolha uma de suas Experiências e receba um bônus permanente de +1 nela."), H("Zinco","Z.")]}];
  ancestralidades.forEach(a => fixa("ancestralidade", a.n));
  const comunidades = [{n:"Da Ponte", habs:[H("Pedágio","Cobra.")]}, {n:"Do Poço", habs:[H("Eco","Ecoa.")]}];
  comunidades.forEach(a => fixa("comunidade", a.n));
  const A = (n, slot, maos, tipo, dano, atributo, patamar, hab) => ({n, slot, maos, tipo, dano, atributo, alcance:"Corpo a corpo", patamar:patamar || 1, hab:hab || ""});
  const dados = {classes, subclasses, ancestralidades, comunidades,
    dominios:["Forno","Massa","Muro","Vela"].map(n => ({n, desc:n})), cartas,
    formas:[{n:"Galinha", patamar:1}],
    armas:[A("Rolo","principal","Uma mão","fís","d8+1","Força"), A("Pá","principal","Duas mãos","fís","d10+3","Força"), A("Colher","principal","Uma mão","mág","d6","Conhecimento"),
      A("Tampa","secundaria","Uma mão","fís","d4","Força",1,"Protetora: +1 Ponto de Armadura"), A("Pá Grande","principal","Duas mãos","fís","d12+5","Força",2)],
    armaduras:[{n:"Avental", patamar:1, limiares:[5,11], armadura:3, hab:"Leve: +1 em Evasão"}, {n:"Forma de ferro", patamar:1, limiares:[8,17], armadura:4, hab:"Dura: –2 em Evasão; –1 em Agilidade"}, {n:"Cofre", patamar:2, limiares:[10,20], armadura:5, hab:""}],
    itens:[{n:"Fermento", t:"Cresce."}], consumiveis:[{n:"Poção de Vida Menor", t:"Cura."}, {n:"Poção de Vigor Menor", t:"Anima."}],
    adversarios:[{n:"Rato", tipo:"Solo", patamar:1, habs:[H("a","b")]}], exemplos:[{n:"Gato", tipo:"Solo", patamar:1, habs:[H("a","b")]}], ambientes:[{n:"Rua", tipo:"Social", patamar:1, habs:[H("a","b")]}],
    regras:[{t:"Companheiro animal", texto:"Regra inventada."}]};
  return {formato:"escudo-pacote", versao:1, sistema:"dh", nome:"Teste", contagens:Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, v.length])), dados};
}
module.exports = {abre, copia, espera, exemplo};
