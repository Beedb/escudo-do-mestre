// Multiclasse (D&D 5.5, 5.0 e Tormenta20), pela tela da ficha. Valores dos exemplos dos livros. Uso: node multi.js ../index.html
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
const erros = [];
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => erros.push(e.message)); }});
const w = dom.window, d = w.document, q = s => d.querySelector("#sheet " + s), qa = s => [...d.querySelectorAll("#sheet " + s)];
let falhas = 0, ok = 0;
const igual = (nome, tem, quer) => { if (String(tem) === String(quer)) ok++; else { falhas++; console.log("FALHA", nome, "| veio", tem, "| esperado", quer); } };
const muda = (s, v) => { const e = q(s); if (!e) throw new Error("não achei " + s); e.value = v; e.dispatchEvent(new w.Event("change", {bubbles:true})); };
const clica = s => { const e = q(s); if (!e) throw new Error("não achei " + s); e.click(); };
const sai = id => (q('[data-out="' + id + '"]') || {}).textContent;
const atual = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(x => x.id === D.cur); };
const espacos = () => qa(".cs-mg .sl").map(e => e.querySelector("span").textContent + ":" + e.querySelectorAll("input").length).join(" ");
function nova(ed, cls, nivel, atr){
  d.querySelector("#ch-new").click(); muda('[data-k="ed"]', ed); muda('[data-k="cls"]', cls); muda('[data-k="lvl"]', String(nivel));
  Object.entries(atr || {}).forEach(([a, v]) => muda('[data-k="' + (ed === "t20" ? "tat." : "base.") + a + '"]', String(v)));
}
const mais = (cls, nivel) => { muda('[data-mc="add"]', cls); const i = qa('[data-mc="lvl"]').length - 1; muda('[data-mc="lvl"][data-i="' + i + '"]', String(nivel)); };
setTimeout(() => {
  try {
    // 5.5: exemplo do livro (pág. 45): Guardião 4 / Feiticeiro 3 conta como 5 na tabela
    nova("2024", "Guardião", 4, {des:14, sab:14, car:14, con:14}); mais("Feiticeiro", 3);
    igual("5.5 espaços Guardião 4/Feiticeiro 3", espacos(), "1º:4 2º:3 3º:2");
    igual("nível total", atual().lvl, 7); igual("proficiência pelo total", sai("prof"), "+3");
    igual("PV d10/d6", sai("hpmax"), 12 + 3*8 + 3*6); igual("Dados de Vida", sai("hd"), "4/4 d10 · 3/3 d6");
    igual("CDs separadas", [sai("sdc-0"), sai("sdc-1")], [13, 13]);
    igual("rótulo", d.querySelector("#sheet [data-out=hero-sub]").textContent.startsWith("Guardião 4 / Feiticeiro 3"), true);
    igual("duas listas de magia no 1º círculo", qa('[data-spell="1"] optgroup').length, 2);
    // gastar um d6 e descansar
    muda('[data-k="hpMode"]', "auto"); q('[data-k="temp"]'); q("#hp-amt").value = "30"; clica('[data-act="hpdmg"]');
    q("#hd-die").value = "6"; q("#hd-val").value = "4"; clica('[data-act="hdspend"]');
    igual("gastou d6", sai("hd"), "4/4 d10 · 2/3 d6"); clica('[data-act="rlong"]'); igual("descanso longo devolve", sai("hd"), "4/4 d10 · 3/3 d6");
    // 1ª classe: ajustar o nível dela mantém as outras
    muda('[data-k="lvl1"]', "2"); igual("ajuste da 1ª classe", [atual().lvl, atual().multi[0].lvl], [5, 3]);
    clica('[data-act="mcdel"]'); igual("tirar classe volta ao normal", [atual().lvl, atual().multi.length, sai("hd")], [2, 0, "2/2 d10"]);
    // 5.0: Patrulheiro 4 / Mago 3 conta como 5 (pág. 166); metade arredonda para baixo
    nova("2014", "Patrulheiro", 4, {des:14, sab:14, int:14}); mais("Mago", 3); igual("5.0 espaços", espacos(), "1º:4 2º:3 3º:2");
    nova("2014", "Paladino", 3, {for:14, car:14}); mais("Mago", 1); igual("5.0 metade para baixo", espacos(), "1º:3");
    nova("2024", "Paladino", 3, {for:14, car:14}); mais("Mago", 1); igual("5.5 metade para cima", espacos(), "1º:4 2º:2");
    // só uma classe de Conjuração + pacto: cada uma pela própria tabela
    nova("2024", "Paladino", 2, {for:14, car:14}); mais("Bruxo", 3); igual("pacto à parte", espacos(), "1º:2 Pacto · 2º círculo:2");
    nova("2024", "Guerreiro", 3, {for:14}); mais("Bárbaro", 1); igual("sem magia", qa(".cs-mg").length, 0);
    // pré-requisito
    nova("2024", "Guerreiro", 3, {for:14, int:10}); mais("Mago", 1); igual("avisa pré-requisito", /Mago pede Inteligência 13/.test(q(".mc").textContent), true);
    muda('[data-k="base.int"]', "13"); igual("some o aviso", /Pré-requisito/.test(q(".mc").textContent), false);
    // deslocamento e Defesa sem Armadura
    nova("2024", "Bárbaro", 5, {des:14, con:16, sab:18}); muda('[data-k="species"]', "Humano"); mais("Monge", 2);
    igual("deslocamento soma", q('[data-k="speed"]').placeholder, "15 m"); igual("CA fica a maior, sem somar", sai("ac"), 16);
    nova("2014", "Bárbaro", 5, {des:14, con:16, sab:18}); mais("Monge", 2); igual("CA 5.0: a primeira", sai("ac"), 15);
    // limite de nível 20
    nova("2024", "Mago", 20, {int:16}); muda('[data-mc="add"]', "Bruxo"); igual("não passa de 20", [atual().lvl, (atual().multi || []).length], [20, 0]);
    // Tormenta20: Zaled, arcanista 3 / paladino 1 (pág. 35)
    nova("t20", "Arcanista", 3, {car:3}); muda('[data-k="caminho"]', "Feiticeiro"); mais("Paladino", 1);
    const P = () => [q('[data-out="tpvnow"]').textContent, q('[data-out="tpmnow"]').textContent];
    const car = atual().tat.car;
    igual("T20 PV (8 + 2 + 2 + 5) e PM (18 + 3 + Car uma vez)", P(), ["17 / 17", (21 + car) + " / " + (21 + car)]);
    igual("T20 nível total", atual().lvl, 4); igual("T20 perícias não mudam", Object.keys(atual().tper).sort(), ["luta","mist","vont"].filter(k => k !== "luta"));
    igual("T20 pede divindade", /precisa ser devoto/.test(q(".mc").textContent), true);
    const hab = q(".cs-ft details").textContent; igual("T20 habilidades por classe", /Arcanista 1º/.test(hab) && /Paladino 1º/.test(hab) && !/Paladino 2º/.test(hab), true);
    nova("t20", "Bárbaro", 2); mais("Arcanista", 1); muda('[data-mc="caminho"]', "Mago"); igual("T20 magia vinda da 2ª classe", /1º círculo/.test(sai("tmag")), true);
    // Ordem não tem multiclasse; trocar de sistema tira o que não existe
    nova("2024", "Guardião", 2); mais("Mago", 2); muda('[data-k="ed"]', "2014"); igual("troca de sistema mantém as válidas", [atual().cls, atual().lvl], ["Patrulheiro", 4]);
    muda('[data-k="ed"]', "op"); igual("Ordem sem bloco de multiclasse", qa(".mc").length, 0);
    // PDFs e Markdown
    nova("2024", "Guerreiro", 3, {for:14, int:14}); mais("Mago", 2); muda('[data-k="name"]', "Misto");
    const html_ = w.ESCUDO.pf.html ? w.ESCUDO.pf.html() : "";
    if (html_) igual("impressão", /Guerreiro 3 \/ Mago 2/.test(html_), true);
  } catch(e){ falhas++; console.log("FALHA", e.stack.split("\n").slice(0,3).join(" | ")); }
  console.log("multiclasse:", ok, "ok,", falhas, "falhas | erros:", erros.join("; ") || "nenhum");
  process.exit(falhas || erros.length ? 1 : 0);
}, 600);
