// Ficha de Daggerheart: cálculos, dano, cartas, descanso, morte, companheiro e convivência com as outras fichas.
// O pacote daqui é inventado (dh-exemplo.js). Uso: node ficha-dh.js ../index.html
const {abre, copia, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);

function telas(w){
  const d = w.document, q = s => d.querySelector(s), todos = s => [...d.querySelectorAll(s)];
  const muda = (s, v) => { const x = q(s); if (!x) throw new Error("não achei " + s); if (x.type === "checkbox") x.checked = !!v; else x.value = v; x.dispatchEvent(new w.Event("input", {bubbles:true}));
    const y = x.isConnected ? x : q(s); if (y) y.dispatchEvent(new w.Event("change", {bubbles:true})); };
  const campo = (k, v) => muda('#sheet [data-k="' + k + '"]', v);
  const clica = s => { const x = q(s); if (!x) throw new Error("não achei " + s); x.click(); };
  const act = (a, extra) => clica('#sheet [data-act="' + a + '"]' + (extra || ""));
  const F = () => { const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return D.chars.find(c => c.id === D.cur) || D.chars[0]; };
  const stat = rot => { const s = todos("#sheet .st").find(x => x.querySelector("span").textContent === rot); return s ? s.querySelector("b").textContent : null; };
  const msg = () => q("#ch-toast").textContent;
  const caixas = r => todos('#sheet [data-act="dhbox"][data-r="' + r + '"]');
  return {d, q, todos, muda, campo, clica, act, F, stat, msg, caixas};
}

(async () => {
  try {
    /* sem pacote */
    let w = await abre(html, errs, null), t = telas(w);
    ver("sem pacote a opção não aparece", !t.q('#sheet select[data-k="ed"] option[value="dh"]'));
    w.close();

    const disco = {};
    w = await abre(html, errs, disco); t = telas(w);
    await w.ESCUDO.pacotes.importa(JSON.stringify(exemplo())); await espera(80);
    ver("a opção aparece ao importar", !!t.q('#sheet select[data-k="ed"] option[value="dh"]'));
    t.campo("ed", "dh"); await espera(80);
    ver("abre a ficha DH", !!t.q("#sheet .dh") && t.F().ed === "dh" && t.F().cls === "");
    t.campo("name", "Teste Um"); t.campo("cls", "Padeiro"); t.campo("sub", "Confeiteiro"); t.campo("anc", "Povo de Vidro"); t.campo("com", "Da Ponte");
    ver("evasão com bônus: " + t.stat("Evasão"), t.stat("Evasão") === "11");
    ver("PV com bônus da subclasse", t.caixas("pv").length === 7 && t.caixas("pf").length === 6);
    ver("esperança começa em 2 de 6", t.caixas("esp").length === 6 && t.F().dhEsp === 2);
    ver("conjuração", t.stat("Conjuração") === "Presença");
    ver("limiares sem armadura: " + t.stat("Maior") + "/" + t.stat("Grave"), t.stat("Maior") === "1" && t.stat("Grave") === "2");
    ver("lista lateral", /Padeiro 1 · DH/.test(t.q("#ch-list").textContent));
    t.campo("dhAt.agi", "2"); t.campo("dhAt.for", "1");

    /* equipamento */
    const arma = n => [...t.q("#dh-pick-arma").options].find(o => o.textContent.includes("· " + n + " (")).value;
    const armd = n => [...t.q("#dh-pick-armadura").options].find(o => o.textContent.includes("· " + n + " (")).value;
    const veste = n => { t.q("#dh-pick-armadura").value = armd(n); t.act("dhveste"); };
    const usa = (n, a) => { t.q("#dh-pick-arma").value = arma(n); t.act(a || "dhequipa"); };
    veste("Avental");
    ver("armadura: limiares + nível", t.stat("Maior") === "6" && t.stat("Grave") === "12" && t.stat("Armadura") === "3" && t.stat("Evasão") === "12");
    veste("Forma de ferro");
    ver("armadura pesada muda evasão e agilidade", t.stat("Evasão") === "9" && t.F().dhAt.agi === 2 && t.q(".cs-ab .ab .big").textContent === "+1");
    veste("Avental");
    usa("Rolo"); usa("Tampa");
    ver("secundária soma armadura", t.stat("Armadura") === "4" && t.caixas("arm").length === 4);
    ver("dano com proficiência 1", /1d8\+1 fís/.test(t.q(".dh-armas").textContent));
    t.campo("lvl", "2");
    ver("nível 2: proficiência 2 e limiares sobem", t.stat("Proficiência") === "2" && /2d8\+1/.test(t.q(".dh-armas").textContent) && t.stat("Maior") === "7");
    t.campo("lvl", "1");
    usa("Pá");
    ver("duas mãos com secundária avisa", /duas mãos não combina/.test(t.q(".dh-armas").textContent));
    t.act("dhguarda", '[data-i="dhArma2"]');
    ver("secundária vai ao inventário", t.F().dhArmasInv.length === 1 && !t.F().dhArma2 && t.stat("Armadura") === "3");
    usa("Colher", "dhguardanova"); usa("Rolo", "dhguardanova");
    ver("inventário guarda só 2", t.F().dhArmasInv.length === 2);
    t.act("dhsaca", '[data-i="1"][data-pf="1"]');
    ver("trocar arma marcando PF", t.F().dhArma1.n === "Colher" && t.F().pfM === 1 && t.F().dhArmasInv.some(a => a.n === "Pá"));

    /* dano */
    const dano = v => { t.q("#dh-dano").value = v; t.q("#dh-dano").dispatchEvent(new w.Event("input", {bubbles:true})); return t.q("#dh-sev").textContent; };
    ver("menor", /Dano menor: marque 1 PV/.test(dano(5)));
    ver("maior no limiar", /Dano maior: marque 2 PV/.test(dano(6)));
    ver("grave no limiar", /Dano grave: marque 3 PV/.test(dano(12)));
    ver("zero não marca", /Sem dano/.test(dano(0)));
    ver("sem regra de massivo", /grave/.test(dano(40)));
    t.campo("dhMassivo", true);
    ver("massivo", /Dano massivo: marque 4 PV/.test(dano(24)) && t.stat("Massivo") === "24");
    dano(12); t.act("dhmarca", '[data-pa="1"]');
    ver("usar PA reduz um limiar", t.F().pvM === 2 && t.F().armM === 1);
    t.caixas("pf")[5].click();
    ver("fadiga cheia deixa vulnerável", t.F().pfM === 6 && /Vulnerável/.test(t.q(".dh-dano").textContent));
    t.act("dhfad"); ver("fadiga sem espaço vira PV", t.F().pvM === 3 && t.F().pfM === 6);

    /* ouro e inventário */
    for (let i = 0; i < 9; i++) t.act("dhouro", '[data-r="p"][data-i="1"]');
    ver("10 punhados viram 1 bolsa", t.F().ouro.b === 1 && t.F().ouro.p === 0);
    t.act("dhouro", '[data-r="p"][data-i="-1"]');
    ver("bolsa se desfaz", t.F().ouro.b === 0 && t.F().ouro.p === 9);
    const item = n => { t.q("#dh-item-n").value = n; t.act("dhinvadd"); };
    item("Fermento"); item("Fermento");
    ver("item soma quantidade e mostra texto", t.F().dhInv.length === 1 && t.F().dhInv[0].q === 2 && /Cresce/.test(t.q(".dh-inv").textContent));

    /* cartas */
    const opcao = n => [...t.q("#dh-pick-carta").options].find(o => o.textContent.includes("· " + n + " ("));
    const poe = n => { const o = opcao(n); if (!o) return false; t.q("#dh-pick-carta").value = o.value; t.act("dhaddcarta"); return true; };
    ver("só domínios e nível do personagem", t.q("#dh-pick-carta").options.length === 7);
    ["Forno 1","Forno 2","Forno 3","Massa 1","Massa 2","Massa 3"].forEach(poe);
    let f = t.F();
    ver("mão 5, o resto na reserva", f.dhCartas.filter(x => x.onde === "mao").length === 5 && f.dhCartas.filter(x => x.onde === "res").length === 1);
    ver("não repete carta", !opcao("Forno 1"));
    ver("cartas fixas fora da mão", t.todos("#sheet .dh-cartas .dh-cg:last-of-type .dh-carta").length === 3);
    const res = f.dhCartas.find(x => x.onde === "res"), sai = f.dhCartas.find(x => x.onde === "mao");
    const paga = () => t.act("dhpaga", '[data-n="' + res.num + '"]');
    paga(); ver("mão cheia pede quem sai", /mão está cheia/.test(t.msg()));
    t.q("#dh-sai-" + res.num).value = String(sai.num); paga();
    ver("sem fadiga livre não troca", /Fadiga livre insuficiente/.test(t.msg()) && t.F().pfM === 6);
    t.caixas("pf")[0].click(); t.q("#dh-sai-" + res.num).value = String(sai.num); paga();
    f = t.F();
    ver("troca paga o custo: pf " + f.pfM, res.custo === 2 && f.pfM === 3 && f.dhCartas.find(x => x.num === res.num).onde === "mao" && f.dhCartas.find(x => x.num === sai.num).onde === "res");
    t.act("dhcont", '[data-n="1"][data-d="1"]'); t.act("dhcont", '[data-n="1"][data-d="1"]');
    ver("marcadores", t.F().dhCont[1] === 2);
    for (let i = 0; i < 6; i++) t.act("dhcont", '[data-n="2"][data-d="1"]');
    ver("valor de dado para no máximo", t.F().dhCont[2] === 4);
    t.act("dhcfora", '[data-n="1"]'); ver("remover pede confirmação", t.F().dhCartas.find(x => x.num === 1).onde !== "fora");
    t.act("dhcfora", '[data-n="1"]'); ver("remove do jogo", t.F().dhCartas.find(x => x.num === 1).onde === "fora");

    /* descanso */
    const mov = (i, v) => t.muda('#sheet select[data-dhr="m"][data-i="' + i + '"]', v);
    const tipo = v => t.clica('#sheet [data-act="dhtipo"][data-i="' + v + '"]');
    tipo("longo"); mov(0, "feridas"); mov(1, "fadiga"); t.act("dhdescansa");
    ver("descanso longo zera PV e Fadiga", t.F().pvM === 0 && t.F().pfM === 0 && /Descanso longo/.test(t.q(".dh-aviso").textContent));
    t.caixas("pv")[3].click(); t.caixas("pf")[2].click();
    tipo("curto"); mov(0, "feridas"); mov(1, "preparar"); t.act("dhdescansa");
    ver("descanso curto: 1d4+1", t.F().pvM <= 2 && t.F().pfM === 3 && t.F().dhEsp === 3);

    /* morte */
    const cai = () => t.caixas("pv")[6].click(), levanta = () => t.caixas("pv")[5].click();
    cai();
    ver("todos os PV: movimentos de morte", !!t.q('[data-act="dhevitar"]') && !!t.q('[data-act="dharriscar"]'));
    const aleatorio = w.Math.random;
    w.Math.random = () => 0.99; t.act("dhevitar"); ver("evitar a morte sem cicatriz", t.F().dhInc && t.F().dhCic === 0);
    cai(); ver("recuperar PV tira a inconsciência", !t.F().dhInc);
    cai(); if (!t.q('[data-act="dhevitar"]')) cai();
    w.Math.random = () => 0; t.act("dhevitar"); ver("cicatriz tira um espaço de Esperança", t.F().dhCic === 1 && t.caixas("esp").length === 5);
    cai(); if (!t.q('[data-act="dharriscar"]')) cai();
    let seq = [0.9, 0.1]; w.Math.random = () => seq.shift(); t.act("dharriscar");
    ver("arriscar com Esperança pede divisão", !!t.q("#dh-split"));
    t.q("#dh-split").value = "4"; t.act("dhsplit"); ver("divide entre PV e PF: " + t.F().pvM, t.F().pvM === 3);
    cai(); seq = [0.5, 0.5]; t.act("dharriscar"); ver("crítico limpa tudo", t.F().pvM === 0 && t.F().pfM === 0);
    cai(); seq = [0.1, 0.9]; t.act("dharriscar"); ver("com Medo morre", /morto/.test(t.q(".dh-morte").textContent));
    t.act("dhrevive"); w.Math.random = aleatorio; t.caixas("pv")[0].click();

    /* mista, Experiência e companheiro */
    t.campo("mista", true); t.campo("anc2", "Povo de Barro");
    const habs = () => t.q(".cs-ft").textContent;
    ver("mista: 1ª de uma, 2ª da outra", t.stat("Evasão") === "12" && t.caixas("pf").length === 7 && /Brilho/.test(habs()) && /Fôlego/.test(habs()) && !/Casca/.test(habs()));
    t.campo("dhExp.0.n", "Leitor de mapas");
    ver("experiência salva", t.F().dhExp[0].n === "Leitor de mapas" && t.F().dhExp[0].v === 2);
    t.campo("cls", "Vigia"); ver("trocar de classe limpa subclasse", t.F().sub === "");
    t.campo("sub", "Pastor");
    ver("treinador ganha companheiro", !!t.F().comp && t.caixas("comp").length === 3);
    t.campo("comp.nome", "Bidu");
    const comp = () => t.q(".dh-comp .stats").textContent;
    ver("companheiro: evasão 10 e d6", /Evasão10/.test(comp()) && /1d6/.test(comp()));
    t.act("dhtreino", '[data-r="atento"][data-i="1"]'); t.act("dhtreino", '[data-r="resiliente"][data-i="1"]');
    ver("treinamento soma", /Evasão12/.test(comp()) && t.caixas("comp").length === 4);
    t.caixas("comp")[3].click(); ver("fadiga cheia tira de cena", t.F().comp.fora);
    tipo("longo"); mov(0, "preparar"); t.act("dhdescansa");
    ver("descanso longo traz de volta com 1 PF livre", !t.F().comp.fora && t.F().comp.pfM === 3);
    t.campo("sub", "Muralha");
    ver("muralha: limiares +1 e ignora mãos", t.stat("Maior") === "7" && !/duas mãos não combina/.test(t.q(".dh-armas").textContent));

    /* Mesa e exportações */
    const info = w.ESCUDO.fichasVTT.info(t.F().id);
    ver("Mesa recebe PV e Evasão", info.max === t.caixas("pv").length && info.ca === +t.stat("Evasão") && info.hp === info.max - t.F().pvM);
    /* a exportação tem o teste dela em resto-dh.js; aqui só se confere que nada sai no formato de outro sistema */
    w.ESCUDO.pf.monta(); ver("impressão sai como Daggerheart", /Limiar grave/.test((t.q("#pf") || {}).textContent || "") && !/Classe de Armadura/.test((t.q("#pf") || {}).textContent || "")); w.ESCUDO.pf.limpa();
    ver("busca do site", w.ESCUDO.buscaGlobal("Teste Um").some(x => x.g === "Personagens" && /DH/.test(x.s)));

    /* recarregar com e sem pacote */
    const salvo = copia(w), id = t.F().id, antes = {ev:t.stat("Evasão"), ma:t.stat("Maior"), pv:t.caixas("pv").length, pf:t.caixas("pf").length, m:t.F().pfM}; w.close();
    w = await abre(html, errs, disco, salvo); t = telas(w); await espera(100);
    ver("recarrega igual", t.F().id === id && t.stat("Evasão") === antes.ev && t.caixas("pf").length === antes.pf && t.q('#sheet [data-k="cls"]').value === "Vigia");
    w.close();
    w = await abre(html, errs, {}, salvo); t = telas(w); await espera(100);
    ver("sem pacote mantém os números", t.stat("Evasão") === antes.ev && t.stat("Maior") === antes.ma && t.caixas("pv").length === antes.pv && t.caixas("pf").length === antes.pf);
    ver("sem pacote avisa e guarda as escolhas", /Sem o pacote/.test(t.q(".dh").textContent) && t.q('#sheet [data-k="cls"]').value === "Vigia" && t.q('#sheet [data-k="com"]').value === "Da Ponte" && t.F().sub === "Muralha");
    t.act("dhfad"); ver("sem pacote ainda marca", t.F().pfM === antes.m + 1);

    /* nova ficha e volta para D&D */
    t.clica("#ch-new"); await espera(30);
    ver("nova ficha herda o sistema", !!t.q("#sheet .dh") && t.q('#sheet [data-k="name"]').value === "Novo personagem");
    t.campo("ed", "2024");
    ver("volta para D&D", !t.q("#sheet .dh") && !!t.q("#sheet .cs-sk") && t.F().ed === "2024");
    ver("D&D não oferece DH sem pacote", !t.q('#sheet select[data-k="ed"] option[value="dh"]'));
    t.campo("cls", "Mago"); ver("D&D continua calculando", t.F().cls === "Mago" && t.q('[data-out="prof"]').textContent === "+2");
    w.close();
  } catch(e){ falhas.push(e.stack); }
  console.log("ficha-dh: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
  console.log("erros:", errs.length ? [...new Set(errs)].slice(0, 5) : "nenhum"); process.exit(falhas.length || errs.length ? 1 : 0);
})();
