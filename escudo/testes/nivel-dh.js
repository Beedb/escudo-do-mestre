// Subir de nível no Daggerheart: cada classe vai do nível 1 ao 10 pela tela, com e sem multiclasse, e depois desfaz tudo.
// Sem segundo argumento usa um pacote inventado. Uso: node nivel-dh.js ../index.html [pacote.json]
const fs = require("fs");
const {abre, espera, exemplo} = require("./dh-exemplo.js");
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const html = require("./carregar.js")(process.argv[2]);
const real = process.argv[3];

/* o pacote inventado ganha cartas de nível 2 a 10 em cada domínio, e uma segunda classe de companheiro para testar */
function pacote(){
  if (real) return JSON.parse(fs.readFileSync(real, "utf8"));
  const p = exemplo(); let num = 1000;
  p.dados.dominios.forEach(d => { for (let n = 2; n <= 10; n++) for (let i = 1; i <= 2; i++) p.dados.cartas.push({num:++num, n:d.n + " n" + n + "." + i, grupo:"dominio", dominio:d.n, nivel:n, tipo:"Feitiço", custo:1, linha:"Feitiço", texto:"t"}); });
  const sub = n => p.dados.subclasses.find(s => s.n === n);
  sub("Erudito do Pão").especializacao = [{n:"Mais estante", t:"Receba uma carta de domínio adicional."}];
  sub("Pastor").especializacao = [{n:"Treino extra", t:"Treino: escolha uma opção de aumento de nível adicional para o seu companheiro."}];
  sub("Pastor").maestria = [{n:"Treino avançado", t:"Treino: escolha duas opções de aumento de nível adicionais para o seu companheiro."}];
  p.contagens.cartas = p.dados.cartas.length;
  return p;
}

(async () => {
  try {
    const PAC = pacote(), D = PAC.dados;
    const w = await abre(html, errs, {}), d = w.document, q = s => d.querySelector(s), todos = s => [...d.querySelectorAll(s)];
    await w.ESCUDO.pacotes.importa(JSON.stringify(PAC)); await espera(300);
    const ev = (x, t) => x.dispatchEvent(new w.Event(t, {bubbles:true}));
    const campo = (k, v) => { const x = q('#sheet [data-k="' + k + '"]'); if (!x) throw new Error("não achei campo " + k); if (x.type === "checkbox") x.checked = v; else x.value = v; ev(x, "input"); if (x.isConnected) ev(x, "change"); };
    const F = () => { const S = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")); return S.chars.find(c => c.id === S.cur); };
    const msg = () => q("#ch-toast").textContent;
    const stat = rot => { const s = todos("#sheet .st").find(x => x.querySelector("span").textContent === rot); return s ? s.querySelector("b").textContent : null; };
    const caixas = r => todos('#sheet [data-act="dhbox"][data-r="' + r + '"]').length;
    const numeros = () => ["Evasão","Armadura","Proficiência","Maior","Grave","Conjuração"].map(stat).concat(caixas("pv"), caixas("pf"), caixas("esp")).join("|");
    const retrato = () => { const c = F(); return JSON.stringify([c.lvl, c.dhEtapa, c.dhAt, c.dhExp, c.dhCartas.map(x => x.num + x.onde).sort(), c.dhMc, c.dhDom, c.dhElem, c.dhCont, c.comp && Object.assign({}, c.comp, {treino:Object.entries(c.comp.treino || {}).filter(x => x[1])}), (c.dhNiveis || []).length, numeros()]); };
    campo("ed", "dh"); await espera(150);

    function novo(nome, cls, sub){
      q("#ch-new").click();
      campo("name", nome); campo("cls", cls); campo("sub", sub); campo("anc", D.ancestralidades[0].n); campo("com", D.comunidades[0].n);
      campo("dhExp.0.n", "Primeira"); campo("dhExp.1.n", "Segunda");
      [["agi",2],["for",1],["acu",1],["ins",0],["pre",0],["con",-1]].forEach(([k, v]) => campo("dhAt." + k, v));
      for (let i = 0; i < 2; i++){ const s = q("#dh-pick-carta"); if (!s) break; const o = [...s.options].find(o => o.value); if (!o) break; s.value = o.value; q('#sheet [data-act="dhaddcarta"]').click(); }
    }
    const tela = () => q(".cpnv");
    const aberta = () => !!tela() && !tela().hidden;
    const titulo = () => q(".cpnv h2").textContent;
    const aviso = () => q(".cpnv .cp-aviso").textContent;
    const botao = a => q('.cpnv [data-a="' + a + '"]');
    const abrir = () => { q('#sheet [data-act="dhsubir"]').click(); };
    const escolhe = (s, v) => { const x = q('.cpnv select[data-s="' + s + '"]'); if (!x) throw new Error("sem seletor " + s + " em " + titulo()); x.value = v; ev(x, "change"); };
    const valores = s => { const x = q('.cpnv select[data-s="' + s + '"]'); return x ? [...x.options].filter(o => o.value && !o.disabled).map(o => o.value) : []; };
    const gasto = () => { const m = q(".cpnv .cp-corpo > p").textContent.match(/\((\d)\/2\)/); return m ? +m[1] : 0; };
    const poe = (op, col) => { const b = todos('.cpnv [data-a="poe"][data-op="' + op + '"]' + (col ? '[data-col="' + col + '"]' : "")).find(x => !x.disabled); if (b) b.click(); return !!b; };
    const op = (col, o) => q('.cpnv [data-a="poe"][data-col="' + col + '"][data-op="' + o + '"]');
    /* preenche o que estiver vazio no passo atual */
    function preenche(pref, quer){
      todos('.cpnv input[type="text"]').forEach((x, i) => { if (!x.value){ x.value = "Texto " + titulo() + " " + F().lvl + "." + i; ev(x, "input"); } });
      if (titulo() === "Melhorias") for (const o of pref){ while (gasto() < 2 && poe(o)){ /* repete enquanto couber */ } }
      for (let volta = 0; volta < 30; volta++){
        const x = todos(".cpnv select[data-s]").find(s => !s.value && !/^troca/.test(s.dataset.s) && [...s.options].some(o => o.value && !o.disabled));
        if (!x) return;
        const L = [...x.options].filter(o => o.value && !o.disabled).map(o => o.value);
        const desejado = (quer || {})[x.dataset.s];
        // aumentos do companheiro: evita repetir o primeiro sempre
        x.value = desejado && L.includes(desejado) ? desejado : L[0]; ev(x, "change");
      }
    }
    function sobe(pref, quer, olha){
      abrir(); if (!aberta()) return "não abriu: " + msg();
      if (q(".cpnv .cp-passos button").textContent !== "1. Conquistas") return "primeiro passo errado";
      botao("recomecar").click();
      for (let volta = 0; volta < 8; volta++){
        preenche(pref, quer); if (olha) olha(titulo());
        const passo = titulo(), b = botao("avancar");
        if (b.disabled) return "travou em " + passo + ": " + aviso();
        b.click();
        if (!aberta()) return "";
      }
      return "não terminou";
    }

    /* confere as regras no histórico inteiro */
    function confere(rot){
      const c = F(), R = c.dhNiveis, usos = {}, marcas = {};
      let ruim = [];
      R.forEach(r => {
        const pat = r.para >= 8 ? 4 : r.para >= 5 ? 3 : 2;
        let custo = 0;
        r.escolhas.forEach(e => { usos[e.col + e.op] = (usos[e.col + e.op] || 0) + 1; custo += e.op === "prof" || e.op === "multi" ? 2 : 1; if (e.col > pat) ruim.push("opção de patamar futuro"); });
        if (custo !== 2) ruim.push("nível " + r.para + " gastou " + custo);
        r.atrs.forEach(k => { if (marcas[pat + k]) ruim.push("atributo " + k + " subiu duas vezes no patamar " + pat); marcas[pat + k] = 1; });
        r.cartas.forEach(num => { const k = D.cartas.find(x => x.num === num); if (k.nivel > r.para) ruim.push("carta acima do nível"); if (c.dhMc && k.dominio === c.dhMc.dom && k.nivel > Math.ceil(r.para / 2)) ruim.push("carta de multiclasse acima da metade: " + k.nivel + " no " + r.para); });
      });
      const MAX = Object.fromEntries(w.ESCUDO.nivelDH({DH:{}}).OPCOES.flatMap(o => Object.entries(o[2]).map(([col, n]) => [col + o[0], n])));
      Object.entries(usos).forEach(([k, n]) => { if (n > (MAX[k] || 0)) ruim.push("espaço estourado " + k); });
      [3, 4].forEach(col => { if (usos[col + "sub"] && usos[col + "multi"]) ruim.push("subclasse e multiclasse no mesmo patamar"); });
      if (R.filter(r => r.mc).length > 1) ruim.push("duas multiclasses");
      if (c.dhMc && (c.dhEtapa > 2 || c.dhMc.etapa > 2)) ruim.push("maestria com multiclasse");
      if (c.dhEtapa > 3) ruim.push("etapa acima de 3");
      if (new Set(c.dhCartas.map(x => x.num)).size !== c.dhCartas.length) ruim.push("carta repetida");
      if (c.dhCartas.filter(x => x.onde === "mao").length > 5) ruim.push("mais de 5 na mão");
      const prof = 4 + R.reduce((s, r) => s + r.prof, 0);
      if (+stat("Proficiência") !== prof) ruim.push("proficiência " + stat("Proficiência") + " ≠ " + prof);
      if (caixas("pv") > 12 || caixas("pf") > 12) ruim.push("mais de 12 caixas");
      if (/NaN|undefined|\[object/.test(q("#sheet").textContent)) ruim.push("texto quebrado na ficha");
      if (c.comp && Object.values(c.comp.treino || {}).reduce((s, n) => s + n, 0) !== R.reduce((s, r) => s + r.treinos.length, 0)) ruim.push("treinos não batem");
      ver(rot + " regras: " + [...new Set(ruim)].join("; "), !ruim.length);
    }

    const PADRAO = ["multi","prof","sub","atr","exp","carta","ev","pv","pf"];
    const SEM_MULTI = ["sub","carta","exp","ev","prof","atr","pv","pf"];
    const MINIMO = ["atr","pv","pf","exp","carta","ev","sub","prof"];
    const resumo = [];
    for (let i = 0; i < D.classes.length; i++){
      const cls = D.classes[i].n, subs = D.subclasses.filter(s => s.classe === cls);
      for (const [nomeRota, pref, k] of [["com multiclasse", PADRAO, 0], ["sem multiclasse", SEM_MULTI, 1], ["básica", MINIMO, 0]]){
        const sub = subs[k % subs.length].n, rot = cls + "/" + sub + " " + nomeRota;
        novo(rot, cls, sub);
        const base = retrato(); const fotos = [base];
        let erro = "";
        for (let n = 2; n <= 10 && !erro; n++){ erro = sobe(pref); if (!erro) fotos.push(retrato()); }
        ver(rot + " chega ao 10: " + erro + " (nível " + F().lvl + ")", !erro && F().lvl === 10);
        if (erro){ if (aberta()) botao("fechar").click(); continue; }
        ver(rot + " multiclasse", (nomeRota === "com multiclasse") === !!F().dhMc || nomeRota === "básica");
        ver(rot + " sem botão no 10", !q('#sheet [data-act="dhsubir"]') && todos("#sheet .dh-evo details").length === 9);
        confere(rot);
        resumo.push(rot + ": " + (F().dhMc ? "+" + F().dhMc.cls + "/" + F().dhMc.sub + " " : "") + "Prof " + stat("Proficiência") + " PV " + caixas("pv") + " PF " + caixas("pf") + " cartas " + F().dhCartas.length);
        let volta = "";
        for (let n = 10; n >= 2; n--){
          const b = q('#sheet [data-act="dhdesfaz"]'); if (!b){ volta = "sem botão no " + n; break; }
          b.click(); b.click();
          if (retrato() !== fotos[n - 2]){ volta = "nível " + n + " não voltou igual:\n" + retrato() + "\n" + fotos[n - 2]; break; }
        }
        ver(rot + " desfaz até o 1: " + volta, !volta && F().lvl === 1 && !F().dhNiveis.length && !q('#sheet [data-act="dhdesfaz"]'));
      }
    }

    if (!real){
      /* regras pontuais */
      novo("Regras", "Padeiro", "Erudito do Pão");
      abrir();
      ver("passo 1 sem conquista não trava nada além do nível 2", titulo() === "Conquistas" && botao("avancar").disabled && /Experiência nova/.test(aviso()));
      preenche([]); botao("avancar").click();
      ver("nível 2: só o 2º patamar", titulo() === "Melhorias" && !!op(2, "pv") && !op(3, "pv"));
      ver("avançar travado sem escolhas", botao("avancar").disabled && /duas melhorias/.test(aviso()));
      poe("atr"); const um = valores("pick.0.atrs.0"); escolhe("pick.0.atrs.0", um[0]);
      ver("o mesmo atributo não repete", !valores("pick.0.atrs.1").includes(um[0]));
      escolhe("pick.0.atrs.1", valores("pick.0.atrs.1")[0]); poe("exp");
      ver("pode usar a Experiência nova", valores("pick.1.exps.0").includes("2"));
      escolhe("pick.1.exps.0", "0"); escolhe("pick.1.exps.1", "2");
      ver("duas escolhas esgotam", op(2, "pv").disabled && /duas escolhas/.test(op(2, "pv").textContent));
      q('.cpnv [data-a="tira"][data-i="1"]').click();
      ver("tirar libera", !op(2, "pv").disabled);
      poe("exp"); escolhe("pick.1.exps.0", "0"); escolhe("pick.1.exps.1", "2"); botao("avancar").click();
      const alta = valores("vaga.nivel");
      ver("carta do nível 2 aceita até o 2º", titulo() === "Cartas" && alta.length > 0 && alta.every(v => D.cartas.find(k => k.num === +v).nivel <= 2));
      escolhe("vaga.nivel", alta[0]);
      /* troca */
      const sai = valores("trocaSai")[0]; escolhe("trocaSai", sai);
      ver("troca exige a que entra", botao("avancar").disabled && /troca/.test(aviso()));
      const entra = valores("trocaEntra")[0];
      ver("troca respeita o nível", D.cartas.find(k => k.num === +entra).nivel <= D.cartas.find(k => k.num === +sai).nivel && !valores("trocaEntra").includes(alta[0]));
      escolhe("trocaEntra", entra);
      /* fechar guarda o rascunho */
      botao("fechar").click(); ver("fechar não muda a ficha", !aberta() && F().lvl === 1 && !F().dhNiveis.length);
      const antes = retrato(); abrir();
      ver("rascunho volta", titulo() === "Cartas" && q('.cpnv select[data-s="trocaEntra"]').value === entra);
      botao("avancar").click();
      ver("revisão mostra o antes e depois", titulo() === "Revisão" && /1 → 2/.test(q(".cpnv .cp-res").textContent));
      botao("avancar").click();
      let c = F();
      ver("aplicou: conquista, atributos, experiências", c.lvl === 2 && c.dhExp.length === 3 && c.dhExp[0].v === 3 && c.dhExp[2].v === 3 && c.dhExp[1].v === 2 && stat("Proficiência") === "2");
      ver("trocou a carta", !c.dhCartas.some(x => x.num === +sai) && c.dhCartas.some(x => x.num === +entra));
      ver("nível e classe ficam travados", ["cls","sub","lvl","dhEtapa"].every(k => q('#sheet [data-k="' + k + '"]').disabled));
      /* edição posterior é preservada ao desfazer */
      q('#sheet [data-act="dhbox"][data-r="pv"][data-i="3"]').click();
      campo("dhAt.ins", String(+F().dhAt.ins + 1)); const ins = F().dhAt.ins;
      campo("notes", "anotação feita depois");
      let b = q('#sheet [data-act="dhdesfaz"]'); b.click();
      ver("desfazer pede confirmação", F().lvl === 2 && /Confirmar/.test(b.textContent)); b.click();
      c = F();
      ver("desfaz mantendo o que foi editado", c.lvl === 1 && c.pvM === 3 && c.notes === "anotação feita depois" && c.dhAt.ins === ins);
      ver("carta trocada voltou", c.dhCartas.some(x => x.num === +sai) && !c.dhCartas.some(x => x.num === +entra));
      campo("dhAt.ins", "0"); q('#sheet [data-act="dhbox"][data-r="pv"][data-i="3"]').click(); q('#sheet [data-act="dhbox"][data-r="pv"][data-i="1"]').click();

      /* marcas de atributo e limpeza no nível 5 */
      novo("Marcas", "Padeiro", "Confeiteiro");
      const atrDe = () => { poe("atr", 2); const i = todos(".cpnv .cp-pick").length - 1; escolhe("pick." + i + ".atrs.0", valores("pick." + i + ".atrs.0")[0]); escolhe("pick." + i + ".atrs.1", valores("pick." + i + ".atrs.1")[0]); };
      abrir(); preenche([]); botao("avancar").click(); atrDe(); atrDe();
      ver("depois de 4 atributos sobram 2", F().lvl === 1); preenche([]); botao("avancar").click(); preenche([]); botao("avancar").click(); botao("avancar").click();
      abrir(); preenche([]); botao("avancar").click(); atrDe();
      ver("sem dois desmarcados, a opção trava", op(2, "atr").disabled && /desmarcados/.test(op(2, "atr").textContent));
      poe("pv"); botao("avancar").click(); preenche([]); botao("avancar").click(); botao("avancar").click();
      sobe(["pv","pf"]);
      abrir(); preenche([]); botao("avancar").click();
      ver("nível 5 limpa as marcas", F().lvl === 4 && !!op(3, "atr") && !op(3, "atr").disabled);
      poe("atr", 3);
      ver("todos os 6 atributos voltam", valores("pick.0.atrs.0").length === 6);
      q('.cpnv [data-a="tira"][data-i="0"]').click();
      ver("opções antigas continuam acessíveis", !!op(2, "exp") && !op(2, "exp").disabled);
      /* multiclasse */
      poe("multi", 3);
      ver("multiclasse gasta as duas", gasto() === 2 && op(3, "sub").disabled && op(2, "carta").disabled);
      ver("falta escolher a classe", botao("avancar").disabled && /segunda classe/.test(aviso()));
      ver("não oferece a própria classe", valores("mc.cls").join() === "Vigia");
      escolhe("mc.cls", "Vigia"); escolhe("mc.dom", "Vela");
      escolhe("mc.sub", "Pastor");
      ver("mostra as habilidades que chegam", /Ronda/.test(q(".cpnv .cp-corpo").textContent) && !/Alerta/.test(q(".cpnv .cp-corpo").textContent));
      botao("avancar").click();
      const lv = valores("vaga.nivel").map(v => D.cartas.find(k => k.num === +v));
      ver("domínio novo vai só até metade do nível (3)", lv.some(k => k.dominio === "Vela" && k.nivel === 3) && !lv.some(k => k.dominio === "Vela" && k.nivel > 3) && lv.some(k => k.dominio === "Forno" && k.nivel === 5) && !lv.some(k => k.dominio === "Muro"));
      preenche([]); botao("avancar").click();
      ver("multiclasse com companheiro pede os dados", titulo() === "Companheiro" && botao("avancar").disabled && /nome ao companheiro/.test(aviso()));
      preenche([]); botao("avancar").click(); botao("avancar").click();
      c = F();
      ver("ficha com multiclasse", c.dhMc && c.dhMc.cls === "Vigia" && c.dhDom.join() === "Vela" && !!c.comp && !!c.comp.nome && /\+ Vigia \(Pastor\)/.test(q("#sheet .hero-s").textContent) && /Padeiro\/Vigia 5 · DH/.test(q("#ch-list").textContent));
      ver("habilidades e carta fundamental da segunda classe", /Ronda/.test(q("#sheet .cs-ft").textContent) && /Amigo fiel/.test(q("#sheet .cs-ft").textContent) && !/Alerta/.test(q("#sheet .cs-ft").textContent) && /Pastor/.test(q("#sheet .dh").textContent));
      ver("companheiro novo sem aumento", Object.values(c.comp.treino || {}).every(x => !x) && /0 de 0/.test(q("#sheet .dh-comp").textContent));
      sobe(["pv","pf"]);
      ver("depois o companheiro recebe 1 por nível", F().lvl === 6 && Object.values(F().comp.treino).reduce((s, x) => s + x, 0) === 1 && /1 de 1/.test(q("#sheet .dh-comp").textContent));
      abrir(); preenche([]); botao("avancar").click();
      ver("multiclasse não se repete", op(3, "multi").disabled && /uma vez/.test(op(3, "multi").textContent));
      ver("subclasse cortada no patamar da multiclasse", op(3, "sub").disabled && /cortada/.test(op(3, "sub").textContent));
      botao("fechar").click();
      sobe(["pv","pf","ev","carta"]); sobe(["pv","pf","ev","carta","exp"]);
      abrir(); preenche([]); botao("avancar").click(); poe("sub", 4);
      ver("com multiclasse dá para escolher qual subclasse", valores("pick.0.alvo").join() === "main,mc");
      escolhe("pick.0.alvo", "mc"); botao("fechar").click();
      botao("fechar").click();

      /* treinos extras do Pastor */
      novo("Treino", "Vigia", "Pastor");
      campo("comp.nome", "Bicho"); campo("comp.exps.0.n", "Faro"); campo("comp.exps.1.n", "Salto");
      let vistos = [];
      const conta = t => { if (t === "Companheiro") vistos.push(todos('.cpnv select[data-s$=".k"]').length); };
      for (let n = 2; n <= 8; n++){ const e = sobe(["sub","pv","pf","ev","exp","atr","carta"], null, conta); if (e){ ver("Pastor sobe: " + e, false); break; } }
      const R = F().dhNiveis;
      ver("1 aumento por nível e extras na subclasse: " + R.map(r => r.treinos.length), R.every(r => r.treinos.length === 1 + (r.etapas.some(e => e.antes === 1) ? 1 : 0) + (r.etapas.some(e => e.antes === 2) ? 2 : 0)) && F().dhEtapa === 3);
      ver("Experiência do companheiro nos níveis 2, 5 e 8", F().comp.exps.length === 5);

      /* carta extra de habilidade (Erudito do Pão: especialização) */
      novo("Estante", "Padeiro", "Erudito do Pão");
      for (let n = 2; n <= 4; n++) sobe(["pv","pf","ev","exp"]);
      abrir(); preenche([]); botao("avancar").click(); poe("sub", 3); poe("pv"); botao("avancar").click();
      ver("especialização dá um lugar de carta a mais", !!q('.cpnv select[data-s="vaga.extra0"]') && botao("avancar").disabled && /2 cartas/.test(aviso()));
      botao("fechar").click();

      /* sem pacote não sobe nem desfaz; ficha sem subclasse também não */
      q("#ch-new").click(); abrir();
      ver("sem classe avisa", !aberta() && /classe e a subclasse/.test(msg()));
    }

    console.log("ok " + ok + " | falhas " + falhas.length);
    falhas.slice(0, 25).forEach(f => console.log(" - " + f));
    if (process.env.RESUMO) console.log(resumo.join("\n"));
    const E = errs.filter(e => !/getContext/.test(e));
    console.log("erros de página: " + E.length); E.slice(0, 5).forEach(e => console.log("  " + e));
    process.exit(falhas.length || E.length ? 1 : 0);
  } catch (e){ console.log("EXCEÇÃO", e.stack); console.log(falhas.join("\n")); console.log(errs.filter(e => !/getContext/.test(e)).slice(0, 5)); process.exit(1); }
})();
