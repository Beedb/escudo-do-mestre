// Combate de Daggerheart: Medo, foco, dano em adversários, lacaios, hordas, rolagens, contagens, ambientes,
// Pontos de Batalha, encontros e criaturas próprias, com um combate inteiro feito pelos botões.
// O pacote daqui é inventado; com o segundo argumento, passa por todas as fichas do pacote real. Uso: node combate-dh.js ../index.html [pacote.json]
const fs = require("fs");
const {abre, copia, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);
const real = process.argv[3];
const KEY = "escudo-dh-combate-v1", KEY_P = "escudo-dh-proprios-v1";

function pacote(){
  const p = exemplo(), H = (n, t, tipo) => ({n, t, tipo:tipo || "passiva"});
  const A = (n, tipo, o) => Object.assign({n, tipo, patamar:1, dif:12, pv:5, pf:3, limiares:[7, 14], atq:1, arma:"Garra", alcance:"corpo a corpo", dano:"1d8+2 fís", exp:"", habs:[], desc:"Inventado.", motivacoes:"Morder"}, o);
  p.dados.adversarios = [
    A("Farelo", "Lacaio", {dif:10, pv:1, pf:1, limiares:[null, null], atq:-1, dano:"2 fís", habs:[H("Lacaio (4)", "Cai com qualquer dano."), H("Ataque em Grupo", "**Gaste 1 Ponto de Medo** para atacarem juntos.", "ação")]}),
    A("Enxame de Migalhas", "Horda", {pv:6, nota:"3/PV", dano:"1d10+3 fís", habs:[H("Horda (1d4+1)", "Fica fraco.")]}),
    A("Biscoito", "Comum", {exp:"Crocante +2, Duro+3", habs:[H("Inclemente (2)", "Pode ser focado duas vezes."), H("Mordida dupla", "**Marque 1 Ponto de Fadiga** para morder.", "ação"), H("Chamado", "**Gaste 2 Pontos de Medo** e ative a **Contagem (1d6)**.", "ação")]}),
    A("Confeito", "Manipulador", {pv:3, pf:5, limiares:[5, 9]}),
    A("Rocambole", "Brutamonte", {pv:8, limiares:[9, 18], dano:"2d6+3 fís"}),
    A("Chef", "Líder", {limiares:[10, 19]}),
    A("Bolo Rei", "Solo", {pv:10, pf:5, atq:"+2d4", dano:"fís"}),
    A("Pretzel", "Atirador", {dano:"3 mág"}),
    A("Pão Sombrio", "Oportunista", {}),
    A("Massa Velha", "Comum", {patamar:2})];
  p.dados.ambientes = [{n:"Padaria em Chamas", tipo:"Evento", patamar:1, dif:11, desc:"Quente.", impulsos:"Queimar", adversarios:"Farelo, Biscoito",
    habs:[H("Fumaça", "Atrapalha."), {n:"Teto cai", tipo:"ação", t:"**Gaste 1 Ponto de Medo**. Comece uma **Contagem de Progresso (6)** e uma Contagem (ciclo 1d4).", perguntas:"Quem está embaixo?"}]}];
  p.contagens.adversarios = p.dados.adversarios.length; p.contagens.ambientes = 1;
  return p;
}

async function tela(PAC, disco, guardado){
  const w = await abre(html, errs, disco, guardado), d = w.document;
  if (PAC){ await w.ESCUDO.pacotes.importa(JSON.stringify(PAC)); await espera(300); }
  w.location.hash = "#combate"; await espera(150);
  return w;
}
function mao(w){
  const d = w.document, q = s => d.querySelector(s), todos = s => [...d.querySelectorAll(s)];
  const C = () => w.ESCUDO.combateDH, S = () => C().estado();
  const sel = (a, o) => '#dhm-troca [data-dhm="' + a + '"],#dhm [data-dhm="' + a + '"]'.replace(/\]$/, "]");
  const botao = (a, o) => { o = o || {}; const ext = Object.entries(o).map(([k, v]) => '[data-' + k + '="' + v + '"]').join(""); return q('#dhm-troca [data-dhm="' + a + '"]' + ext + ', #dhm [data-dhm="' + a + '"]' + ext); };
  const clica = (a, o) => { const b = botao(a, o); if (!b) throw new Error("sem botão " + a + " " + JSON.stringify(o || {})); b.click(); };
  const confirma = (a, o, chave) => { clica("pede", {v:chave}); clica(a, o); };
  const ev = (x, t) => x.dispatchEvent(new w.Event(t, {bubbles:true}));
  const poe = (s, v) => { const x = q(s); if (!x) throw new Error("sem campo " + s); if (x.type === "checkbox") x.checked = v; else x.value = v; ev(x, "input"); if (x.isConnected) ev(x, "change"); };
  const f = (k, v, extra) => poe('#dhm [data-dhf="' + k + '"]' + (extra || ""), v);
  const adv = n => S().lista.find(x => x.nome === n);
  const poeAdv = (n, qtd) => { q("#dhm-add").value = n; q("#dhm-add-q").value = qtd || 1; clica("poe"); };
  const dano = (n, v) => { const x = adv(n); q("#dhm-amt-" + x.id).value = v; clica("dano", {id:x.id}); };
  const msg = () => q("#dhm-msg").textContent;
  return {d, q, todos, C, S, botao, clica, confirma, poe, f, adv, poeAdv, dano, msg};
}

(async () => {
  try {
    if (!real){
      const PAC = pacote(), disco = {};

      // ---------- sem pacote e sem dados: o combate de sempre ----------
      let w = await tela(null, {}), t = mao(w);
      ver("sem pacote o seletor fica escondido", t.q("#dhm-troca").hidden && t.q("#dhm").hidden);
      ver("sem pacote o combate de D&D aparece", !t.q("#view-combate").classList.contains("dhm-ativo"));

      w = await tela(PAC, disco); t = mao(w);
      const D = w.ESCUDO.dadosDH, sorte = D.rng;
      let fila = [];
      const marcados = (...v) => { fila = v; D.rng = n => { if (!fila.length) throw new Error("faltou dado marcado (d" + n + ")"); return fila.shift(); }; };
      const livre = () => { D.rng = sorte; };
      ver("com pacote o seletor aparece", !t.q("#dhm-troca").hidden && t.q("#dhm").hidden);
      t.clica("sis", {v:"1"});
      ver("modo Daggerheart", !t.q("#dhm").hidden && t.q("#view-combate").classList.contains("dhm-ativo"));
      ver("sem iniciativa", !/iniciativa/i.test(t.q("#dhm").textContent));
      ver("lista de adversários", t.todos("#dhm-advs option").length === 11 && t.todos("#dhm-ambs option").length === 1);

      // ---------- Medo ----------
      t.clica("medo", {v:"1"}); t.clica("medo", {v:"1"});
      ver("Medo sobe", t.S().medo === 2);
      t.clica("medo-i", {i:"12"}); t.clica("medo", {v:"1"});
      ver("Medo para em 12", t.S().medo === 12);
      t.clica("medo-i", {i:"12"});
      ver("clicar na última ficha tira uma", t.S().medo === 11);
      t.clica("medo-i", {i:"1"}); t.clica("medo", {v:"-1"}); t.clica("medo", {v:"-1"});
      ver("Medo não fica negativo", t.S().medo === 0);
      marcados(3); t.clica("descanso", {v:"curto"});
      ver("descanso curto: 1d4", t.S().medo === 3);
      t.f("grupo", 4); marcados(2); t.clica("descanso", {v:"longo"});
      ver("descanso longo: 1d4 + personagens", t.S().medo === 9); livre();

      // ---------- adversários, limiares e dano ----------
      t.poeAdv("Biscoito", 2);
      ver("dois iguais numerados", t.adv("Biscoito 1") && t.adv("Biscoito 2"));
      t.dano("Biscoito 1", 3);  ver("abaixo do limiar maior: 1 PV", t.adv("Biscoito 1").pvM === 1);
      t.dano("Biscoito 1", 7);  ver("no limiar maior: 2 PV", t.adv("Biscoito 1").pvM === 3);
      t.dano("Biscoito 2", 14); ver("no limiar grave: 3 PV", t.adv("Biscoito 2").pvM === 3);
      t.dano("Biscoito 2", 30); ver("sem massivo continua 3", t.adv("Biscoito 2").pvM === 5);
      ver("derrotado no último PV", /derrotado/.test(t.q('[data-adv="' + t.adv("Biscoito 2").id + '"] header').textContent));
      ver("massivo marca 4", (t.f("massivo", true), w.ESCUDO.combateDH.severidade({limiares:[7, 14]}, 28).pv === 4)); t.f("massivo", false);
      ver("sem limiares marca 1", w.ESCUDO.combateDH.severidade({limiares:[null, null]}, 50).pv === 1);
      t.clica("pv", {id:t.adv("Biscoito 1").id, i:"1"});
      ver("PV pelas caixas", t.adv("Biscoito 1").pvM === 1);
      t.clica("pf", {id:t.adv("Biscoito 1").id, i:"2"});
      ver("Fadiga pelas caixas", t.adv("Biscoito 1").pfM === 2);
      let x = t.adv("Biscoito 1");
      t.clica("cond", {id:x.id, v:"Vulnerável"}); ver("condição", t.adv("Biscoito 1").cond.join() === "Vulnerável");
      t.f("nota", "marcado", '[data-id="' + x.id + '"]'); ver("anotação", t.adv("Biscoito 1").nota === "marcado");
      t.f("nome", "Crocante", '[data-id="' + x.id + '"]'); ver("renomear", !!t.adv("Crocante"));
      t.f("nome", "Biscoito 1", '[data-id="' + x.id + '"]');

      // ---------- lacaios ----------
      t.poeAdv("Farelo", 6);
      ver("lacaios numa linha", t.adv("Farelo").vivos === 6 && t.S().lista.filter(y => y.base === "Farelo").length === 1);
      t.dano("Farelo", 1);  ver("qualquer dano derrota um", t.adv("Farelo").vivos === 5);
      t.dano("Farelo", 9);  ver("cada 4 derrota mais um (9 -> 3)", t.adv("Farelo").vivos === 2);
      t.poeAdv("Farelo", 4); ver("mais lacaios entram no mesmo grupo", t.adv("Farelo").vivos === 6 && t.adv("Farelo").total === 10);
      t.clica("lacaio", {id:t.adv("Farelo").id, v:"-1"}); ver("botão de menos", t.adv("Farelo").vivos === 5);
      t.clica("grupo", {id:t.adv("Farelo").id});
      ver("ataque em grupo soma 5 × 2", t.q(".dhm-res b").textContent === "10" && /5 × 2/.test(t.q(".dhm-res").textContent));

      // ---------- horda ----------
      t.poeAdv("Enxame de Migalhas", 1);
      x = () => t.adv("Enxame de Migalhas");
      marcados(6); t.clica("rola-dano", {id:x().id});
      ver("horda inteira: 1d10+3", t.q(".dhm-res b").textContent === "9");
      t.clica("pv", {id:x().id, i:"3"});
      marcados(4); t.clica("rola-dano", {id:x().id});
      ver("horda com metade dos PV: 1d4+1", t.q(".dhm-res b").textContent === "5" && /horda/.test(t.q(".dhm-res").textContent));
      ver("cartão mostra o dano novo", /1d4\+1/.test(t.q('[data-adv="' + x().id + '"] .dhm-num').textContent));
      livre();

      // ---------- foco e turno do mestre ----------
      t.clica("medo-i", {i:"3"});
      const id1 = t.adv("Biscoito 1").id;
      t.clica("foco", {id:id1}); ver("primeiro foco é grátis", t.S().medo === 3 && t.S().focos === 1);
      t.clica("foco", {id:id1}); ver("segundo custa 1 (Inclemente 2)", t.S().medo === 2 && t.adv("Biscoito 1").foco === 2);
      t.clica("foco", {id:id1}); ver("limite de Inclemente", t.adv("Biscoito 1").foco === 2 && t.S().medo === 2 && /já esteve em foco/.test(t.msg()));
      t.clica("foco", {id:x().id}); ver("horda em foco custa 1", t.S().medo === 1);
      t.clica("foco", {id:x().id}); ver("comum só uma vez", x().foco === 1);
      t.clica("foco-livre", {id:x().id}); ver("foco sem custo ignora o limite", x().foco === 2 && t.S().medo === 1 && t.S().focos === 3);
      t.clica("desfoco", {id:x().id}); ver("desfazer o grátis não devolve Medo", x().foco === 1 && t.S().medo === 1);
      t.clica("desfoco", {id:x().id}); ver("desfazer o pago devolve", x().foco === 0 && t.S().medo === 2 && t.S().focos === 2);
      t.clica("medo-i", {i:"1"}); t.clica("medo", {v:"-1"});
      t.clica("foco", {id:x().id}); ver("sem Medo não foca", x().foco === 0 && /Medo insuficiente/.test(t.msg()));
      t.clica("turno"); ver("novo turno zera", t.S().focos === 0 && t.S().lista.every(y => !y.foco));
      t.clica("foco", {id:x().id}); ver("no turno novo o primeiro é grátis", x().foco === 1 && t.S().medo === 0);
      t.clica("turno");

      // ---------- rolagens ----------
      marcados(11); t.clica("atacar", {id:id1});
      ver("ataque d20 + mod", t.q(".dhm-res b").textContent === "12");
      t.f("vant", "1"); marcados(4, 15); t.clica("atacar", {id:id1});
      ver("vantagem fica com o maior", t.q(".dhm-res b").textContent === "16");
      ver("vantagem vale uma vez", t.q('[data-dhf="vant"]').value === "0");
      t.f("vant", "-1"); marcados(4, 15); t.clica("atacar", {id:id1});
      ver("desvantagem fica com o menor", t.q(".dhm-res b").textContent === "5");
      marcados(20); t.clica("atacar", {id:id1});
      ver("20 natural é crítico", t.q(".dhm-res").classList.contains("crit") && t.botao("rola-dano", {id:id1}).textContent === "Dano crítico");
      marcados(3); t.clica("rola-dano", {id:id1});
      ver("dano crítico: 8 + 3 + 2", t.q(".dhm-res b").textContent === "13" && t.botao("rola-dano", {id:id1}).textContent === "Dano");
      t.f("danoExtra", "2"); marcados(3); t.clica("rola-dano", {id:id1});
      ver("dano extra fixo", t.q(".dhm-res b").textContent === "7");
      t.f("danoExtra", "1d4"); marcados(3, 4); t.clica("rola-dano", {id:id1});
      ver("dano extra em dado", t.q(".dhm-res b").textContent === "9"); t.f("danoExtra", "");
      t.clica("exp", {id:id1, i:"0"}); ver("Experiência sem Medo não paga", t.S().medo === 0);
      t.clica("medo-i", {i:"4"}); t.clica("exp", {id:id1, i:"1"});
      ver("Experiência custa 1", t.S().medo === 3 && /Duro \+3/.test(t.q('[data-adv="' + id1 + '"] .dhm-obs').textContent));
      marcados(10); t.clica("atacar", {id:id1});
      ver("Experiência entra no ataque", t.q(".dhm-res b").textContent === "14" && !t.q('[data-adv="' + id1 + '"] .dhm-obs'));
      marcados(12); t.clica("reagir", {id:id1});
      ver("reação igual à Dificuldade passa", /passa/.test(t.q(".dhm-res").textContent));
      marcados(11); t.clica("reagir", {id:id1});
      ver("reação abaixo falha", /falha/.test(t.q(".dhm-res").textContent));
      t.poeAdv("Bolo Rei", 1);
      marcados(10, 3, 2); t.clica("atacar", {id:t.adv("Bolo Rei").id});
      ver("ataque com modificador em dado (+2d4)", t.q(".dhm-res b").textContent === "15");
      t.clica("rola-dano", {id:t.adv("Bolo Rei").id});
      ver("dano sem número avisa", /Não entendi o dano/.test(t.msg()));
      livre();
      ver("rolagens vão para a bandeja de dados", /ataque/.test((t.q("#dz-log") || t.q(".dz-log") || t.d.body).textContent));

      // ---------- habilidades que gastam Medo ou Fadiga ----------
      ver("custo lido do texto", w.ESCUDO.combateDH.custos("**Gaste 2 Pontos de Medo**").medo === 2 && w.ESCUDO.combateDH.custos("Marque 1 Ponto de Fadiga").pf === 1);
      const pfAntes = t.adv("Biscoito 1").pfM;
      t.clica("hab", {id:id1, i:"1"}); ver("habilidade marca Fadiga", t.adv("Biscoito 1").pfM === pfAntes + 1);
      t.clica("hab", {id:id1, i:"1"}); ver("sem Fadiga livre não usa", t.adv("Biscoito 1").pfM === 3 && /Fadiga livre/.test(t.msg()));
      const med = t.S().medo;
      t.clica("hab", {id:id1, i:"2"}); ver("habilidade gasta 2 de Medo", t.S().medo === med - 2);
      marcados(5); t.clica("cont-hab", {id:id1, i:"2", v:"0"});
      ver("contagem com dado criada da habilidade", t.S().conts.length === 1 && t.S().conts[0].valor === 5 && /Chamado/.test(t.S().conts[0].nome)); livre();

      // ---------- contagens ----------
      const nova = (nome, ini, tipo, ciclo) => { t.q("#dhm-c-nome").value = nome; t.q("#dhm-c-ini").value = ini; t.q("#dhm-c-tipo").value = tipo || "padrao"; t.q("#dhm-c-ciclo").value = ciclo || ""; t.clica("cont-nova"); return t.S().conts[t.S().conts.length - 1]; };
      const K = n => t.S().conts.find(c => c.nome === n);
      nova("Reforços", "2"); nova("Ciclo", "2", "padrao", "ciclo"); nova("Cresce", "1", "padrao", "crescente"); nova("Encolhe", "2", "padrao", "decrescente");
      nova("Fuga", "6", "progresso"); nova("Perigo", "6", "consequencia");
      t.clica("cont-teste");
      ver("teste feito baixa só as padrão", K("Reforços").valor === 1 && K("Fuga").valor === 6 && K("Perigo").valor === 6);
      ver("crescente recomeça 1 maior", K("Cresce").valor === 2);
      t.clica("cont-teste");
      ver("termina e encerra", K("Reforços").fim && K("Reforços").valor === 0 && /terminou/.test(t.msg()));
      ver("ciclo volta ao começo", K("Ciclo").valor === 2 && K("Ciclo").vezes === 1);
      ver("decrescente recomeça 1 menor", K("Encolhe").valor === 1);
      t.clica("cont-menos", {id:K("Encolhe").id});
      ver("decrescente acaba no zero", K("Encolhe").fim);
      const res = (n, v) => t.clica("cont-res", {id:K(n).id, v});
      res("Fuga", "ok-esp"); res("Fuga", "critico"); res("Fuga", "ok-medo");
      ver("progresso: 2 + 3 + 1 termina", K("Fuga").fim);
      res("Perigo", "falha-medo"); ver("consequência: falha com Medo −3", K("Perigo").valor === 3);
      res("Perigo", "falha-esp"); res("Perigo", "ok-medo"); ver("consequência: −2 e −1 termina", K("Perigo").fim);
      ver("botões sem avanço ficam desligados", (nova("P2", "4", "progresso"), t.botao("cont-res", {id:K("P2").id, v:"falha-medo"}).disabled));
      t.clica("cont-mais", {id:K("P2").id}); ver("+1", K("P2").valor === 5);
      t.q("#dhm-c-ini").value = "abc"; const nc = t.S().conts.length; t.clica("cont-nova"); ver("início inválido avisa", t.S().conts.length === nc && /número ou um dado/.test(t.msg()));
      t.confirma("cont-tira", {id:K("P2").id}, "c" + K("P2").id); ver("apagar contagem pede confirmação e apaga", !K("P2"));
      const lidas = w.ESCUDO.combateDH.contagensDe("Contagem (ciclo 1d6). Contagem de Progresso (12). Contagem (Decrescente 8)");
      ver("lê contagens do texto", lidas.length === 3 && lidas[0].ciclo === "ciclo" && lidas[0].dado === "1d6" && lidas[1].tipo === "progresso" && lidas[1].inicio === 12 && lidas[2].ciclo === "decrescente");

      // ---------- ambientes ----------
      t.q("#dhm-amb").value = "Padaria em Chamas"; t.clica("poe-amb");
      ver("ambiente em cena", t.S().amb.length === 1 && /Quem está embaixo/.test(t.q(".dhm-amb").textContent));
      t.q("#dhm-amb").value = "Padaria em Chamas"; t.clica("poe-amb"); ver("não repete ambiente", t.S().amb.length === 1);
      t.clica("medo-i", {i:"2"});
      t.clica("hab", {id:t.S().amb[0].id, i:"1"}); ver("ambiente gasta Medo", t.S().medo === 1);
      t.clica("cont-hab", {id:t.S().amb[0].id, i:"1", v:"0"}); ver("contagem do ambiente", K("Padaria em Chamas: Teto cai").tipo === "progresso" && K("Padaria em Chamas: Teto cai").valor === 6);

      // ---------- fim da luta ----------
      t.clica("limpa-caidos"); ver("tira derrotados", !t.adv("Biscoito 2"));
      const medoFim = t.S().medo;
      t.confirma("encerra", {}, "fim");
      ver("encerrar limpa a cena e guarda o Medo", !t.S().lista.length && !t.S().amb.length && !t.S().conts.length && t.S().medo === medoFim && /Luta encerrada/.test(t.S().log[0]));

      // ---------- Pontos de Batalha ----------
      const P = (itens, aj, g, pat) => w.ESCUDO.combateDH.pontos(itens, g || 4, pat || 1, aj || {});
      const I = (n, q) => ({n, q:q || 1});
      ver("base 3×4+2", P([]).base === 14);
      ver("custos por tipo", P([I("Farelo", 2), I("Confeito"), I("Enxame de Migalhas"), I("Pretzel"), I("Pão Sombrio"), I("Biscoito"), I("Chef"), I("Rocambole"), I("Bolo Rei")]).gasto === 2 + 1 + 2 + 2 + 2 + 2 + 3 + 4 + 5);
      ver("sem grandes +1", P([I("Biscoito", 2)]).total === 15 && P([I("Rocambole")]).total === 14);
      ver("dois solos −2", P([I("Bolo Rei", 2)]).total === 12);
      ver("patamar inferior +1", P([I("Rocambole")], {}, 4, 2).total === 15);
      ver("ajustes", P([I("Rocambole")], {facil:true}).total === 13 && P([I("Rocambole")], {dano:true}).total === 12 && P([I("Rocambole")], {perigosa:true}).total === 16);

      // ---------- montar, salvar, editar ----------
      const add = n => { t.q("#dhm-r-add").value = n; t.clica("r-add"); };
      t.f("r-nome", "Emboscada"); add("Rocambole"); add("Biscoito"); add("Biscoito"); add("Farelo");
      t.q("#dhm-r-amb").value = "Padaria em Chamas"; t.clica("r-add-amb");
      ver("conta do montar", /9 de 14/.test(t.q("#dhm-conta").textContent));
      t.f("r-q", 3, '[data-i="1"]'); ver("mudar quantidade refaz a conta", /11 de 14/.test(t.q("#dhm-conta").textContent));
      t.f("aj", true, '[data-v="dano"]'); ver("ajuste na conta", /11 de 12/.test(t.q("#dhm-conta").textContent));
      t.clica("r-salva");
      ver("salvou com cópia das fichas", t.S().encontros.length === 1 && t.S().encontros[0].fichas.Rocambole.pv === 8 && t.S().rasc.itens.length === 0);
      t.clica("enc-edita", {i:"0"}); ver("editar carrega", t.q('[data-dhf="r-nome"]').value === "Emboscada" && t.S().rasc.editando === 0);
      t.f("r-nome", "Emboscada 2"); t.clica("r-tira", {i:"0"}); t.clica("r-salva");
      ver("salvar alterações não duplica", t.S().encontros.length === 1 && t.S().encontros[0].nome === "Emboscada 2" && t.S().encontros[0].itens.length === 2);
      t.clica("enc-poe", {i:"0"});
      ver("pôr encontro: lacaios por grupo de 4, ambiente e dano extra", t.S().lista.length === 4 && t.adv("Farelo").vivos === 4 && t.S().amb.length === 1 && t.S().danoExtra === "1d4");

      // ---------- sortear ----------
      for (const [pat, dif] of [[1, "normal"], [1, "facil"], [1, "perigosa"], [2, "normal"]]){
        for (let n = 0; n < 15; n++){
          const r = w.ESCUDO.combateDH.sorteia(4, pat, dif), p = r && P(r.itens, r.aj, 4, pat);
          if (!r || (pat === 1 && p.sobra !== 0)){ ver("sorteio " + pat + " " + dif + " fecha a conta (" + JSON.stringify(r && r.itens) + " " + (p && p.sobra) + ")", false); break; }
          if (r.itens.some(i => w.ESCUDO.combateDH.ficha(i.n, "adv").patamar !== pat)){ ver("sorteio respeita o patamar", false); break; }
          if (n === 14) ver("sorteio " + pat + " " + dif, true);
        }
      }
      ver("patamar sem fichas devolve vazio", w.ESCUDO.combateDH.sorteia(4, 4, "normal") === null);
      t.clica("sortear"); const antes = t.S().lista.length; t.clica("s-salva"); ver("salvar sorteado", t.S().encontros.length === 2);
      t.clica("s-edita"); ver("ajustar sorteado vai para o montar", t.S().rasc.itens.length > 0);
      t.clica("r-limpa"); t.clica("s-poe"); ver("pôr sorteado", t.S().lista.length >= antes);
      t.confirma("enc-apaga", {i:"1"}, "s1"); ver("excluir encontro", t.S().encontros.length === 1);

      // ---------- criar os seus ----------
      t.clica("p-novo", {v:"adv"});
      t.clica("p-salva"); ver("exige nome", /Dê um nome/.test(t.msg()));
      const pf = (k, v) => t.f("p", v, '[data-v="' + k + '"]');
      pf("n", "Torrada"); pf("tipo", "Brutamonte"); pf("dif", "13"); pf("pv", "7"); pf("pf", "2"); pf("maior", "8"); pf("grave", "15"); pf("atq", "+3"); pf("dano", "xis");
      t.clica("p-salva"); ver("dano inválido avisa", /1d8\+2/.test(t.msg()));
      pf("dano", "2d8+1 fís"); pf("habs", "Queimar [ação]: **Gaste 1 Ponto de Medo** para queimar.\n\nCasca (passiva): dura");
      t.clica("p-salva");
      const meu = w.ESCUDO.combateDH.proprios().adv[0];
      ver("criado", meu && meu.n === "Torrada" && meu.atq === 3 && meu.limiares.join() === "8,15" && meu.habs.length === 2 && meu.habs[0].tipo === "ação");
      ver("fica na lista", t.todos("#dhm-advs option").some(o => o.value === "Torrada"));
      t.poeAdv("Torrada", 1); t.dano("Torrada", 15); ver("usa os limiares da sua ficha", t.adv("Torrada").pvM === 3);
      t.clica("p-edita", {v:"adv", i:"0"}); pf("pv", "9"); t.clica("p-salva");
      ver("editar não duplica", w.ESCUDO.combateDH.proprios().adv.length === 1 && w.ESCUDO.combateDH.proprios().adv[0].pv === 9);
      ver("quem já está na luta não muda", t.adv("Torrada").a.pv === 7);
      t.clica("p-novo", {v:"adv"}); t.q("#dhm-p-base").value = "Biscoito"; t.clica("p-copia");
      ver("copiar de outra ficha", t.q('[data-dhf="p"][data-v="n"]').value === "Biscoito (cópia)" && /Inclemente/.test(t.q('[data-dhf="p"][data-v="habs"]').value));
      t.clica("p-salva");
      ver("cópia mantém habilidades e experiências", w.ESCUDO.combateDH.proprios().adv[1].habs.length === 3 && w.ESCUDO.combateDH.proprios().adv[1].exp === "Crocante +2, Duro+3");
      t.confirma("p-apaga", {v:"adv", i:"1"}, "padv1"); ver("excluir ficha própria", w.ESCUDO.combateDH.proprios().adv.length === 1);
      t.clica("p-novo", {v:"amb"}); pf("n", "Adega"); pf("dif", "10"); pf("habs", "Eco [passiva]: ecoa."); t.clica("p-salva");
      t.q("#dhm-amb").value = "Adega"; t.clica("poe-amb"); ver("ambiente próprio em cena", t.S().amb.some(y => y.a.n === "Adega"));

      // ---------- Biblioteca ----------
      const verb = w.ESCUDO.biblioteca.busca("Rocambole", 5)[0];
      ver("Biblioteca tem botão de combate", verb && /data-dhm="bib"/.test(w.ESCUDO.biblioteca.verbete(verb.id).html()));
      const html_ = () => w.ESCUDO.biblioteca.verbete(verb.id).html();
      const caixa = t.d.createElement("div"); caixa.innerHTML = html_(); t.d.body.appendChild(caixa);
      const n0 = t.S().lista.length; caixa.querySelector('[data-dhm="bib"]').click(); await espera(150);
      ver("botão da Biblioteca põe na luta", t.S().lista.length === n0 + 1 && t.S().ativo && w.location.hash === "#combate");
      caixa.remove();

      // ---------- guardar, reabrir, e abrir sem o pacote ----------
      const guardado = copia(w);
      ver("estado e fichas próprias no navegador", !!guardado[KEY] && !!guardado[KEY_P]);
      const w2 = await tela(null, {}, guardado), t2 = mao(w2);
      ver("sem pacote o combate salvo abre", !t2.q("#dhm").hidden && t2.S().lista.length === t.S().lista.length && !!t2.q(".dhm-adv"));
      const alvo = t2.S().lista.find(y => y.base === "Rocambole" && y.pvM === 0); t2.dano(alvo.nome, 20); ver("sem pacote o dano funciona", t2.S().lista.find(y => y.id === alvo.id).pvM === 3);
      const e0 = t2.S().lista.length; t2.clica("enc-poe", {i:"0"}); ver("sem pacote o encontro salvo vai à luta", t2.S().lista.length > e0);

      // ---------- o outro combate ----------
      t.clica("sis", {v:"0"});
      ver("volta para D&D", t.q("#dhm").hidden && !t.q("#view-combate").classList.contains("dhm-ativo"));
      const dnd = () => w.ESCUDO.combate.estado();
      t.q("#pc-name").value = "Aliada"; t.q("#btn-pc").click();
      ver("combate de D&D segue funcionando", dnd().pcs.length === 1);
      ver("estados separados", !/vivos/.test(w.localStorage.getItem("vigilia-inimigos-v2") || ""));

      // ---------- campanha apagada leva o combate dela ----------
      const cid = w.ESCUDO.campanha.nova({name:"Outra"}).id;
      w.localStorage.setItem(KEY + "@" + cid, "{}"); w.ESCUDO.campanha.apaga(cid); ver("apagar campanha apaga o combate", w.localStorage.getItem(KEY + "@" + cid) === null);
    } else {
      // ---------- pacote real: cada adversário e ambiente na luta ----------
      const PAC = JSON.parse(fs.readFileSync(real, "utf8"));
      const w = await tela(PAC, {}), t = mao(w), C = w.ESCUDO.combateDH, A = PAC.dados.adversarios, M = PAC.dados.ambientes;
      t.clica("sis", {v:"1"});
      const ruins = [];
      let habsComCusto = 0, contagens = 0;
      for (const f of A.concat(PAC.dados.exemplos || [])){
        try {
          t.poeAdv(f.n, 1);
          const x = t.S().lista[t.S().lista.length - 1];
          if (!x || x.base !== f.n){ ruins.push(f.n + ": não entrou"); continue; }
          t.clica("atacar", {id:x.id});
          if (!Number.isFinite(+t.q(".dhm-res b").textContent)) ruins.push(f.n + ": ataque");
          const rot = t.q(".dhm-res span").textContent; t.clica("rola-dano", {id:x.id});
          if (t.q(".dhm-res span").textContent === rot) ruins.push(f.n + ": dano " + f.dano);
          const esperadas = String(f.exp || "").split(",").filter(s => s.trim()).length;
          if (C.experiencias(f.exp).length !== esperadas) ruins.push(f.n + ": experiências " + f.exp);
          (f.habs || []).forEach((h, i) => { const c = C.custos(h.t); if (c.medo || c.pf){ habsComCusto++; if (!t.botao("hab", {id:x.id, i:String(i)})) ruins.push(f.n + ": sem botão em " + h.n); } contagens += C.contagensDe(h.n + ". " + h.t).length; });
          if (/^lacaio/i.test(f.tipo) && !(f.habs || []).some(h => /^Lacaio\s*\(\d+\)/.test(h.n))) ruins.push(f.n + ": lacaio sem valor");
          if (/^horda/i.test(f.tipo) && !(f.habs || []).some(h => /^Horda\s*\(/.test(h.n))) ruins.push(f.n + ": horda sem dano");
          for (let n = 0; n < 40 && !(x.vivos === 0 || x.pvM >= +f.pv); n++) t.dano(x.nome, 200);
          if (!(/^lacaio/i.test(f.tipo) ? x.vivos === 0 : x.pvM >= +f.pv)) ruins.push(f.n + ": não cai");
          t.confirma("tira", {id:x.id}, "x" + x.id);
        } catch(e){ ruins.push(f.n + ": " + e.message); }
      }
      for (const f of M){
        try {
          t.q("#dhm-amb").value = f.n; t.clica("poe-amb");
          const x = t.S().amb[t.S().amb.length - 1];
          (f.habs || []).forEach((h, i) => C.contagensDe(h.n + ". " + h.t).forEach((k, j) => { contagens++; const n = t.S().conts.length; t.clica("cont-hab", {id:x.id, i:String(i), v:String(j)}); if (t.S().conts.length !== n + 1) ruins.push(f.n + ": contagem de " + h.n); }));
          t.confirma("tira-amb", {id:x.id}, "e" + x.id);
        } catch(e){ ruins.push(f.n + ": " + e.message); }
      }
      ver("todas as fichas do pacote lutam (" + ruins.length + " com problema: " + ruins.slice(0, 20).join(" | ") + ")", !ruins.length);
      const falhou = [];
      for (let pat = 1; pat <= 4; pat++) for (let g = 2; g <= 6; g++) for (const dif of ["facil", "normal", "perigosa"]){
        const r = C.sorteia(g, pat, dif), p = r && C.pontos(r.itens, g, pat, r.aj);
        if (!r || p.sobra !== 0) falhou.push(pat + "º/" + g + "/" + dif + ":" + (p ? p.sobra : "nada"));
      }
      ver("sorteio fecha a conta em todos os patamares (" + falhou.join(" ") + ")", !falhou.length);
      console.log("pacote real:", A.length, "adversários,", (PAC.dados.exemplos || []).length, "exemplos,", M.length, "ambientes,", habsComCusto, "habilidades com custo,", contagens, "contagens lidas");
    }
  } catch(e){ falhas.push("parou: " + e.stack); }
  console.log(ok, "ok,", falhas.length, "falhas");
  falhas.forEach(f => console.log("  x", f));
  console.log("erros:", errs.length ? errs.slice(0, 8) : "nenhum");
  process.exit(falhas.length || errs.length ? 1 : 0);
})();
