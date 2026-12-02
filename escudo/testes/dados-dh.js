// Dados de Dualidade: contas com dados marcados, o quadro "Rolagem" da ficha, ataques e dano.
// O pacote daqui é inventado; com o segundo argumento, rola todas as armas do pacote real. Uso: node dados-dh.js ../index.html [pacote.json]
const fs = require("fs");
const {abre, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);
const real = process.argv[3];

function pacote(){
  if (real) return JSON.parse(fs.readFileSync(real, "utf8"));
  const p = exemplo();
  const A = (n, dano, atributo, hab, maos) => ({n, slot:"principal", maos:maos || "Uma mão", tipo:"fís", dano, atributo, alcance:"Corpo a corpo", patamar:1, hab});
  p.dados.armas.push(
    A("Certeira", "d8", "Força", "Confiável: +1 em testes de ataque"),
    A("Pesadona", "d10+2", "Força", "Peso morto: –1 em Evasão; ao acertar um ataque, role +1 dado de dano e descarte o de resultado mais baixo"),
    A("Dupla Face", "d6+1", "Força", "Dupla face: também pode ser usada com estas estatísticas — Presença, cac, d8+4"),
    A("Bruta", "d6", "Força", "Fúria: quando rolar o valor máximo em um dado de dano, role +1 dado de dano"),
    A("Serrinha", "d10", "Força", "Dente: se rolar 1 em um dado de dano, este dado causa 8 pontos de dano"),
    A("Luva", "d4", "Força", "Elo: receba um bônus igual ao seu nível em rolagens de dano"),
    A("Foco", "d6", "Conjuração", ""));
  p.contagens.armas = p.dados.armas.length;
  return p;
}

(async () => {
  try {
    const PAC = pacote();
    const w = await abre(html, errs, {}), d = w.document, q = s => d.querySelector(s), todos = s => [...d.querySelectorAll(s)];
    await w.ESCUDO.pacotes.importa(JSON.stringify(PAC)); await espera(300);
    const D = w.ESCUDO.dadosDH, sorte = D.rng;
    let fila = [];
    const marcados = (...v) => { fila = v; D.rng = n => { if (!fila.length) throw new Error("faltou dado marcado (d" + n + ")"); return fila.shift(); }; };
    const sorteia = () => { D.rng = sorte; };
    const ev = (x, t) => x.dispatchEvent(new w.Event(t, {bubbles:true}));
    const campo = (k, v) => { const x = q('#sheet [data-k="' + k + '"]'); if (!x) throw new Error("não achei campo " + k); if (x.type === "checkbox") x.checked = v; else x.value = v; ev(x, "input"); if (x.isConnected) ev(x, "change"); };
    const F = () => { const S = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return S.chars.find(c => c.id === S.cur); };
    const msg = () => q("#ch-toast").textContent;
    const opcao = (k, v, i) => { const x = q('#sheet [data-dhroll="' + k + '"]' + (i === undefined ? "" : '[data-i="' + i + '"]')); if (!x) throw new Error("não achei opção " + k); if (x.type === "checkbox") x.checked = v; else x.value = v; ev(x, "input"); ev(x, "change"); };
    const bt = (act, i) => q('#sheet [data-act="dhd:' + act + '"]' + (i === undefined ? "" : '[data-i="' + i + '"]'));
    const rola = (act, i) => { const x = bt(act, i); if (!x) throw new Error("não achei botão " + act + " " + i); x.click(); };
    const res = () => { const x = q("#sheet .dh-res"); return x ? {total:+x.querySelector("b").textContent, nome:x.querySelector("strong").textContent, txt:x.textContent} : null; };
    const bandeja = () => (q("#dz-log .dz-e") || {}).textContent || "";
    const equipa = n => { const o = [...q("#dh-pick-arma").options].find(o => o.textContent.includes("· " + n + " (")); q("#dh-pick-arma").value = o.value; q('#sheet [data-act="dhequipa"]').click(); };
    campo("ed", "dh"); await espera(150);

    if (!real){
      /* ---------- contas ---------- */
      let r;
      marcados(9, 4); r = D.dualidade({bonus:[{n:"Força", v:2}]});
      ver("com Esperança", r.res === "esperanca" && r.total === 15 && r.sucesso === null && /15 com Esperança/.test(r.nome));
      marcados(3, 8); r = D.dualidade({dif:12});
      ver("falha com Medo", r.res === "medo" && r.total === 11 && r.nome === "Falha com Medo");
      marcados(2, 2); r = D.dualidade({dif:20});
      ver("crítico vence a Dificuldade", r.crit && r.sucesso === true && r.nome === "Sucesso crítico");
      marcados(5, 4, 6); r = D.dualidade({vant:1});
      ver("vantagem soma o d6", r.total === 15 && !fila.length);
      marcados(5, 4, 6); r = D.dualidade({vant:-1});
      ver("desvantagem tira o d6", r.total === 3 && !fila.length);
      marcados(5, 4, 2); r = D.dualidade({vant:1, ajuda:5});
      ver("com ajuda vale o maior d6", r.total === 14 && !fila.length);
      marcados(5, 4); r = D.dualidade({ajuda:3});
      ver("ajuda sozinha soma", r.total === 12);
      marcados(5, 4); r = D.dualidade({vant:-1, ajuda:3});
      ver("ajuda e desvantagem se anulam", r.total === 9 && /se anulam/.test(r.detalhe));
      marcados(5, 4); r = D.dualidade({reacao:true, ajuda:6, dif:10});
      ver("reação não recebe ajuda nem fala em Esperança", r.total === 9 && r.nome === "Falha");
      marcados(18, 4); r = D.dualidade({dadoEsp:20});
      ver("d20 como Dado de Esperança", r.total === 22 && /d20/.test(r.detalhe));

      let x;
      marcados(3, 7); x = D.dano({expr:"2d8+3"});
      ver("dano normal", x.total === 13);
      marcados(3, 7); x = D.dano({expr:"2d8+3", crit:true});
      ver("crítico soma o máximo dos dados, sem dobrar o fixo: " + x.total, x.total === 29);
      marcados(2, 9, 5); x = D.dano({expr:"2d10+2", descarta:true, crit:true});
      ver("dado a mais descarta o menor: " + x.total, x.total === 36 && /descartado 2/.test(x.detalhe));
      marcados(6, 2, 6, 3); x = D.dano({expr:"2d6", brutal:true});
      ver("brutal rola de novo no máximo: " + x.total, x.total === 17 && !fila.length);
      marcados(1, 4); x = D.dano({expr:"2d10", um:8});
      ver("1 vale 8: " + x.total, x.total === 12);
      marcados(4, 1, 5); x = D.dano({expr:"1d8", extra:"+1d6+2", um:8, crit:false});
      ver("regra do 1 só nos dados da arma", x.total === 4 + 1 + 2 && fila.length === 1);
      marcados(4, 5); x = D.dano({expr:"1d8", extra:"1d6", crit:true});
      ver("crítico inclui os dados extras: " + x.total, x.total === 4 + 5 + 14);
      marcados(4); x = D.dano({expr:"1d8", bonus:[{n:"Nível", v:3}]});
      ver("bônus nomeado", x.total === 7);
      ver("dano extra inválido", D.dano({expr:"1d8", extra:"abc"}) === null);
      const g = D.regrasDaArma(PAC.dados.armas.find(a => a.n === "Dupla Face"));
      ver("lê o modo versátil", g.versatil && g.versatil.atr === "Presença" && g.versatil.alc === "corpo a corpo" && g.versatil.dano === "d8+4");

      /* ---------- quadro da ficha ---------- */
      q("#ch-new").click();
      campo("name", "Roladora"); campo("cls", "Padeiro"); campo("sub", "Confeiteiro");
      campo("dhExp.0.n", "Madrugada"); campo("dhExp.1.n", "Feira");
      campo("dhAt.agi", "2"); campo("dhAt.for", "1"); campo("dhAt.pre", "3");
      ver("quadro aparece com as Experiências", todos('#sheet [data-dhroll="exp"]').length === 2 && !res());
      marcados(9, 4); rola("at", "agi");
      ver("teste de atributo com Esperança dá +1", res().total === 15 && F().dhEsp === 3 && /\+1 de Esperança/.test(res().txt));
      ver("aparece na bandeja", /Teste de Agilidade/.test(bandeja()) && /15/.test(bandeja()));
      opcao("exp", true, 0); opcao("exp", true, 1); marcados(2, 8); rola("at", "for");
      ver("2 Experiências custam 2 e somam; Medo não devolve", res().total === 2 + 8 + 1 + 4 && F().dhEsp === 1 && /mestre ganha 1 de Medo/.test(res().txt));
      ver("opções voltam ao normal", todos('#sheet [data-dhroll="exp"]:checked').length === 0);
      opcao("exp", true, 0); opcao("exp", true, 1); marcados(); rola("at", "agi");
      ver("sem Esperança suficiente não rola", /Esperança insuficiente/.test(msg()) && F().dhEsp === 1);
      opcao("exp", false, 0); opcao("exp", false, 1);
      todos('#sheet [data-act="dhbox"][data-r="pf"]')[1].click();
      marcados(7, 7); rola("at", "agi");
      ver("crítico dá Esperança e recupera Fadiga", F().dhEsp === 2 && F().pfM === 1 && /Sucesso crítico/.test(res().nome));
      opcao("reacao", true); ver("reação desliga o dado do aliado", q('#sheet [data-dhroll="ajuda"]').disabled);
      marcados(6, 6); rola("at", "agi");
      ver("reação não mexe em nada", F().dhEsp === 2 && F().pfM === 1 && /ignora também/.test(res().txt) && /Reação de Agilidade/.test(res().txt));
      opcao("aplica", false); marcados(11, 2); rola("teste");
      ver("sem atualizar a ficha", F().dhEsp === 2 && res().total === 13);
      opcao("aplica", true);
      for (let i = 0; i < 6; i++){ marcados(11, 2); rola("teste"); }
      ver("Esperança para no máximo", F().dhEsp === 6 && /já no máximo/.test(res().txt));
      opcao("vant", "-1"); opcao("bonus", "2"); opcao("dif", "30"); marcados(8, 3, 4); rola("conj", "pre");
      ver("conjuração com desvantagem, bônus e Dificuldade", res().total === 8 + 3 + 3 + 2 - 4 && res().nome === "Falha com Esperança");
      marcados(4); rola("ajuda");
      ver("prestar ajuda gasta 1 e rola d6", res().total === 4 && F().dhEsp === 5);
      ver("nada do quadro é salvo na ficha", !JSON.stringify(F()).includes("dhroll") && F().dif === undefined);

      /* armas */
      equipa("Certeira");
      marcados(6, 3); rola("atacar", "dhArma1");
      ver("ataque soma atributo e o +1 da arma", res().total === 6 + 3 + 1 + 1 && /Certeira · ataque/.test(res().txt) && /Arma \+ 1/.test(res().txt));
      ver("dano fica em destaque, sem crítico", bt("dano", "dhArma1").classList.contains("go") && bt("dano", "dhArma1").textContent === "Dano");
      marcados(5); rola("dano", "dhArma1");
      ver("dano com Proficiência 1", res().total === 5 && /1d8 \[5\]/.test(res().txt));
      marcados(4, 4); rola("atacar", "dhArma1");
      ver("ataque crítico muda o botão", bt("dano", "dhArma1").textContent === "Dano crítico");
      marcados(5); rola("dano", "dhArma1");
      ver("dano crítico e depois volta ao normal", res().total === 13 && /crítico/.test(res().txt) && bt("dano", "dhArma1").textContent === "Dano" && !bt("dano", "dhArma1").classList.contains("go"));
      opcao("dif", "99"); marcados(2, 9); rola("atacar", "dhArma1");
      ver("ataque que falha não destaca o dano", !bt("dano", "dhArma1").classList.contains("go"));
      opcao("critico", true); opcao("extra", "1d6"); marcados(2, 3); rola("dano", "dhArma1");
      ver("crítico marcado à mão e dano extra: " + res().total, res().total === 2 + 3 + 14 && q('#sheet [data-dhroll="extra"]').value === "" && !q('#sheet [data-dhroll="critico"]').checked);
      opcao("extra", "banana"); marcados(); rola("dano", "dhArma1");
      ver("avisa dano extra inválido", /dano extra/.test(msg())); opcao("extra", "");
      opcao("reacao", true); marcados(); rola("atacar", "dhArma1");
      ver("ataque não é reação", /não é teste de reação/.test(msg())); opcao("reacao", false);
      marcados(9, 4); rola("atacar", "dhArma1"); marcados(4, 4); rola("atacar", "dhArma1"); equipa("Dupla Face");
      ver("trocar de arma esquece o crítico", bt("dano", "dhArma1").textContent === "Dano");
      marcados(6, 3); rola("atacar", "dhArma1:v");
      ver("modo versátil usa Presença", res().total === 6 + 3 + 3 && /versátil/.test(res().txt));
      marcados(2); rola("dano", "dhArma1:v");
      ver("modo versátil usa o outro dano", res().total === 6);
      equipa("Pesadona"); marcados(3, 8); rola("dano", "dhArma1");
      ver("arma enorme rola um dado a mais: " + res().total, res().total === 10);
      campo("lvl", "5"); equipa("Luva"); marcados(1, 2, 3); rola("dano", "dhArma1");
      ver("Proficiência 3 no nível 5 e bônus de nível: " + res().total, res().total === 6 + 5);
      campo("lvl", "1"); equipa("Foco"); marcados(6, 3); rola("atacar", "dhArma1");
      ver("arma de conjuração usa o atributo de conjuração", res().total === 12 && /Presença/.test(res().txt));
      marcados(6, 3); rola("atacar", "desarmado-for"); ver("desarmado com Força", res().total === 10);
      marcados(3); rola("dano", "desarmado-for"); ver("dano desarmado d4", res().total === 3 && /1d4/.test(res().txt));

      /* companheiro */
      q("#ch-new").click(); campo("name", "Tratadora"); campo("cls", "Vigia"); campo("sub", "Pastor"); campo("dhAt.agi", "2");
      campo("comp.nome", "Bicho"); campo("comp.exps.0.n", "Faro");
      ver("Experiência do companheiro aparece no quadro", todos('#sheet [data-dhroll="cexp"]').length === 1);
      opcao("cexp", true, 0); marcados(); const antes = F().dhEsp;
      marcados(9, 4); rola("atacar", "comp");
      ver("companheiro ataca com Agilidade e a Experiência dele", res().total === 9 + 4 + 2 + 2 && F().dhEsp === antes - 1 + 1 && /Bicho: ataque/.test(res().txt));
      marcados(5); rola("dano", "comp"); ver("dano do companheiro", res().total === 5 && /1d6/.test(res().txt));
      opcao("cexp", true, 0); marcados(9, 4); rola("at", "agi");
      ver("teste do personagem não usa a Experiência do companheiro", res().total === 15);
      marcados(9, 4); rola("comando"); ver("teste do companheiro", /Bicho · teste/.test(res().txt));

      /* outra ficha não herda o resultado; ficha salva abre sem o quadro quebrar */
      q("#ch-new").click(); ver("ficha nova começa sem resultado", !res());

      /* bandeja solta */
      sorteia(); q('input[name="dzm"][value="adv"]').checked = true; q("#dz-dual").click();
      ver("bandeja rola os dados de dualidade com vantagem", /Dados de Dualidade/.test(bandeja()) && /Esperança \d+ · Medo \d+ · vantagem/.test(bandeja()) && q('input[name="dzm"][value=""]').checked);
      sorteia(); for (let i = 0; i < 2000; i++){ const y = D.dualidade({vant:1}); if (y.esperanca < 1 || y.esperanca > 12 || y.medo < 1 || y.medo > 12 || y.extra < 1 || y.extra > 6){ ver("dado fora da faixa", false); break; } }
      ok++;
    } else {
      /* ---------- todas as armas do pacote real ---------- */
      const subs = PAC.dados.subclasses, comConj = subs.find(s => s.conj);
      q("#ch-new").click(); campo("name", "Armas"); campo("cls", comConj.classe); campo("sub", comConj.n); campo("lvl", "5");
      let n = 0, versateis = 0; const ruins = [], especiais = {};
      for (const a of PAC.dados.armas){
        equipa(a.n);
        const chave = a.slot === "secundaria" ? "dhArma2" : "dhArma1";
        if (!bt("atacar", chave)){ ruins.push("sem botão: " + a.n); continue; }
        const g = D.regrasDaArma(a);
        ["ataque","descarta","brutal","um","bonusAtr","bonusNivel"].forEach(k => { if (g[k]) especiais[k] = (especiais[k] || 0) + 1; });
        if (/Versátil/i.test(a.hab || "") && !g.versatil) ruins.push("versátil não lido: " + a.n);
        for (const c of [chave].concat(g.versatil ? [chave + ":v"] : [])){
          if (c.endsWith(":v")) versateis++;
          rola("atacar", c);
          const t = res(); if (!t || !/ataque/.test(t.txt) || !Number.isFinite(t.total)) ruins.push("ataque: " + a.n);
          if (a.atributo && !/Agilidade|Força|Acuidade|Instinto|Presença|Conhecimento/.test(t.txt)) ruins.push("sem atributo no ataque: " + a.n + " (" + a.atributo + ")");
          rola("dano", c);
          const y = res(); if (!y || !/^Dano/.test(y.txt) || !(y.total > 0)) ruins.push("dano: " + a.n + " " + (y && y.txt));
          if (!/3d\d+ \[/.test(y.txt)) ruins.push("não rolou 3 dados no nível 5: " + a.n + " " + y.txt);
          n++;
        }
        const s = q('#sheet [data-act="dhguarda"][data-i="' + chave + '"]'); if (s){ s.click(); const l = q('#sheet [data-act="dhinvarmadel"]'); if (l){ l.click(); l.click(); } }
      }
      ver("todas as armas rolam: " + [...new Set(ruins)].slice(0, 10).join("; "), !ruins.length);
      console.log("pacote real: " + PAC.dados.armas.length + " armas, " + n + " modos de ataque (" + versateis + " versáteis); regras lidas: " + JSON.stringify(especiais));
    }

    console.log("dados-dh: " + ok + " ok, " + falhas.length + " falhas");
    falhas.slice(0, 25).forEach(f => console.log(" - " + f));
    const E = errs.filter(e => !/getContext/.test(e));
    console.log("erros: " + (E.length ? E.slice(0, 5).join("\n") : "nenhum"));
    process.exit(falhas.length || E.length ? 1 : 0);
  } catch (e){ console.log("EXCEÇÃO", e.stack); console.log(falhas.join("\n")); console.log(errs.filter(e => !/getContext/.test(e)).slice(0, 5)); process.exit(1); }
})();
