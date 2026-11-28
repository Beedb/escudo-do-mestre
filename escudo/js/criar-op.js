/* "Criar agente" de Ordem Paranormal: o passo a passo do capítulo 1 do livro.
   Chamado por fichas.js, que passa as funções dele. No fim sai uma ficha comum, editável. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarAgente = function(F){
  const {esc, sg, blank, calc, opState, porArma, porItem, adicionar} = F;
  const {OSK, OCLS, ORIG, PAT, OWPN, OGEAR} = ESCUDO.data.op, PW = ESCUDO.data.opPoderes;
  const SKN = Object.fromEntries(OSK.map(s => [s[0], s[1]]));
  const OA = ["agi","for","int","pre","vig"], OAN = {agi:"Agilidade",for:"Força",int:"Intelecto",pre:"Presença",vig:"Vigor"};
  const DESC = {agi:"coordenação, reação e destreza", for:"potência física; dano corpo a corpo", int:"raciocínio e estudo; dá perícias extras", pre:"observação, vontade e lábia; dá PE", vig:"saúde e resistência; dá PV"};
  const RESUMO = {"Combatente":["Linha de frente com armas brancas e de fogo","Ataque Especial"],"Especialista":["Conhecimento, esperteza e lábia","Eclético e Perito"],"Ocultista":["Domina rituais do Outro Lado","Escolhido pelo Outro Lado (rituais)"]};
  const NEXS = [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99];
  const GEAR = {}; Object.values(OGEAR).forEach(l => l.forEach(g => GEAR[g[0]] = g));
  const ARMA = {}; Object.values(OWPN).forEach(l => l.forEach(w => ARMA[w[0]] = w));
  const CATS = ["I","II","III","IV"];
  const PASSOS = ["Conceito","Atributos","Origem","Classe","Perícias","Toques finais","Revisão"], N = PASSOS.length - 1;

  let S, el;
  const novo = () => ({passo:0, abertos:{}, name:"", player:"", conceito:"", at:{agi:1,for:1,int:1,pre:1,vig:1}, origem:"", amn:["",""], cls:"", nex:5, trilha:"", rituais:[],
    par1:"", par2:"", livres:[], perito:["",""], genero:"", idade:"", aparencia:"", traco:["","",""], historia:"", objetivo:"", patente:"Recruta", armas:[], itens:[], prot:"", escudo:false});

  /* ---------- atributos ---------- */
  const incrementos = () => [20,50,80,95].filter(n => S.nex >= n).length;
  const total = () => 4 + (OA.some(a => S.at[a] === 0) ? 1 : 0) + incrementos();
  const gastos = () => OA.reduce((t,a) => t + Math.max(0, S.at[a] - 1), 0);
  const acimaDe3 = () => OA.reduce((t,a) => t + Math.max(0, S.at[a] - 3), 0);
  const zeros = () => OA.filter(a => S.at[a] === 0).length;

  /* ---------- perícias ---------- */
  const daOrigem = () => S.origem === "Amnésico" ? S.amn.filter(Boolean) : ((ORIG[S.origem] || [""])[0] || "").split(" ").filter(Boolean);
  const PARES = [["par1",["luta","pont"],"Luta ou Pontaria"],["par2",["fort","refl"],"Fortitude ou Reflexos"]];
  const pares = () => S.cls === "Combatente" ? PARES : [];
  const fixas = () => (OCLS[S.cls] || {}).fixed || [];
  // perícia de classe que a origem já deu vira uma escolha livre a mais
  const repetidas = () => fixas().concat(pares().map(p => S[p[0]]).filter(Boolean)).filter(k => daOrigem().includes(k)).length;
  const nLivres = () => OCLS[S.cls] ? Math.max(0, OCLS[S.cls].extra + S.at.int + repetidas()) : 0;
  const base = () => new Set(daOrigem().concat(fixas(), pares().map(p => S[p[0]]).filter(Boolean)));
  const treinadas = () => new Set([...base(), ...S.livres]);
  const nPerito = () => S.cls === "Especialista" ? 2 : 0;
  const peritoOps = () => [...treinadas()].filter(k => k !== "luta" && k !== "pont");
  function ajusta(){   // tira o que deixou de valer
    const b = base(); S.livres = S.livres.filter(k => !b.has(k)).slice(0, nLivres());
    const t = treinadas(); S.perito = S.perito.map(k => t.has(k) ? k : "");
  }

  function ficha(){
    const c = blank("op"), notas = [];
    Object.assign(c, {cls:S.cls, nex:S.nex, trilha: S.nex >= 10 ? S.trilha : "", origem:S.origem, patente:S.patente, name:S.name.trim() || "Novo agente", player:S.player.trim(), at:Object.assign({}, S.at)});
    c.per = {}; treinadas().forEach(k => c.per[k] = 1);
    if (ORIG[S.origem]) notas.push("Origem: " + ORIG[S.origem][1]);
    if (S.cls) notas.push(...RESUMO[S.cls][1].split(" e ").map(x => x.replace(" (rituais)", "")));
    const p = S.perito.filter(Boolean); if (nPerito() && p.length) notas.push("Perito em " + p.map(k => SKN[k]).join(" e "));
    c.poderes = notas.join("\n"); c.rituais = S.rituais.join("\n");
    const linha = (t,v) => v.trim() ? t + ": " + v.trim() : "";
    c.traits = [linha("Conceito", S.conceito), linha("Gênero", S.genero), linha("Idade", String(S.idade)), linha("Aparência", S.aparencia), linha("Personalidade", S.traco.filter(x => x.trim()).join(", "))].filter(Boolean).join("\n");
    c.lore = [S.historia.trim(), linha("Objetivo", S.objetivo)].filter(Boolean).join("\n\n");
    S.armas.forEach(n => porArma(c, n)); S.itens.forEach(n => porItem(c, n));
    c.prot = S.prot; c.escudo = S.escudo;
    return c;
  }
  const estado = () => opState(ficha());

  function falta(p){
    const f = [];
    if (p === 0 && !S.name.trim()) f.push("dê um nome ao agente");
    if (p === 1){
      if (zeros() > 1) f.push("só um atributo pode ficar em 0");
      if (gastos() !== total()) f.push(gastos() < total() ? "sobram " + (total() - gastos()) + " ponto(s)" : "passou " + (gastos() - total()) + " ponto(s)");
      if (acimaDe3() > incrementos()) f.push("o máximo inicial é 3 por atributo");
    }
    if (p === 2){ if (!S.origem) f.push("escolha uma origem"); else if (S.origem === "Amnésico" && daOrigem().length < 2) f.push("marque as duas perícias que o mestre escolheu"); }
    if (p === 3){
      if (!S.cls) f.push("escolha uma classe");
      else if (S.nex >= 10 && !S.trilha) f.push("escolha a trilha");
      else if (S.cls === "Ocultista" && S.rituais.length < 3) f.push("escolha pelo menos três rituais");
      else if (S.cls === "Ocultista" && S.rituais.length > estado().maxRit) f.push("rituais demais");
    }
    if (p === 4){
      pares().forEach(([k,,t]) => { if (!S[k]) f.push("escolha " + t); });
      if (S.livres.length < nLivres()) f.push("escolha mais " + (nLivres() - S.livres.length) + " perícia(s)");
      if (S.perito.slice(0, nPerito()).filter(Boolean).length < nPerito()) f.push("escolha as duas perícias de Perito");
    }
    return f;
  }
  const todosPassos = () => [0,1,2,3,4,5];

  /* ---------- telas ---------- */
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (String(v) === String(atual) ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, lista, atual, semVazio) => '<select data-s="' + k + '">' + (semVazio ? "" : op("", "—", atual)) + lista.map(x => Array.isArray(x) ? op(x[0], x[1], atual, x[2]) : op(x, x, atual)).join("") + '</select>';
  const campo = (t, h) => '<label>' + t + h + '</label>';
  const linha = h => '<div class="cp-row">' + h + '</div>';
  const texto = (k, t, rows, dica) => '<label class="cp-bloco">' + t + (dica ? ' <small>' + dica + '</small>' : "") + '<textarea rows="' + rows + '" data-s="' + k + '">' + esc(k.split(".").reduce((o,x) => o[x], S)) + '</textarea></label>';
  const cartao = (k, v, titulo, sub, extra) => '<button type="button" class="cp-card' + (S[k] === v ? " on" : "") + '" data-pick="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (S[k] === v) + '"><b>' + esc(titulo) + '</b><span>' + sub + '</span>' + (extra ? '<small>' + extra + '</small>' : "") + '</button>';
  const marca = (k, v, t, on, off) => '<label class="cp-chk"><input type="checkbox" data-m="' + k + '" value="' + esc(v) + '"' + (on ? " checked" : "") + (off ? " disabled" : "") + '> ' + esc(t) + '</label>';

  function tConceito(){
    return '<p>Pense em quem é o seu agente e resuma em uma frase curta.</p><ul class="cp-dica"><li>O que fazia antes de encontrar o paranormal e entrar para a Ordem?</li><li>O que causou o primeiro contato?</li><li>Quanto conhece do Outro Lado?</li><li>Como age em cenas de investigação? E de ação?</li></ul>' +
      linha(campo("Nome do agente", '<input data-s="name" value="' + esc(S.name) + '">') + campo("Jogador", '<input data-s="player" value="' + esc(S.player) + '">')) + texto("conceito", "Conceito", 3);
  }
  function tAtributos(){
    let h = '<p>Todos começam em 1 e você distribui 4 pontos. Pode baixar <b>um</b> atributo para 0 e ganhar 1 ponto. O máximo inicial é 3.</p>' +
      linha(campo("NEX inicial", selecao("nex", NEXS.map(n => [n, n + "%"]), S.nex, true))) +
      (incrementos() ? '<p class="cp-dica">Neste NEX há ' + incrementos() + ' aumento(s) de atributo, que podem levar acima de 3 (até 5).</p>' : "") +
      '<p>Pontos usados: <b>' + gastos() + ' de ' + total() + '</b></p><div class="cp-atr cinco">' +
      OA.map(a => '<div><b>' + OAN[a] + '</b><em>' + S.at[a] + '</em><span><button type="button" data-a="menos" data-i="' + a + '" aria-label="Diminuir ' + OAN[a] + '"' + (S.at[a] <= 0 || (S.at[a] === 1 && zeros()) ? " disabled" : "") + '>−</button> <button type="button" data-a="mais" data-i="' + a + '" aria-label="Aumentar ' + OAN[a] + '"' + (gastos() >= total() || S.at[a] >= (acimaDe3() < incrementos() || S.at[a] < 3 ? 5 : 3) ? " disabled" : "") + '>+</button></span><small>' + DESC[a] + '</small></div>').join("") + '</div>';
    return h + '<p class="cp-dica">Em um teste, você rola tantos d20 quanto o atributo e usa o melhor. Com 0, rola 2 e usa o pior.</p>';
  }
  function tOrigem(){
    let h = '<p>O que você fazia antes da Ordem. Cada origem dá duas perícias treinadas e um poder.</p><div class="cp-cards">' +
      Object.entries(ORIG).map(([n,o]) => cartao("origem", n, n, esc(o[0] ? o[0].split(" ").map(k => SKN[k]).join(" e ") : "Duas à escolha do mestre"), esc(o[1].replace(/ \(duas.*\)/, "")))).join("") + '</div>';
    if (S.origem === "Amnésico") h += '<h3>Perícias escolhidas pelo mestre</h3>' + linha([0,1].map(i => campo("Perícia " + (i+1), selecao("amn." + i, OSK.map(s => [s[0], s[1], S.amn[1-i] === s[0]]), S.amn[i]))).join(""));
    return h + (S.origem ? '<p class="cp-dica">O efeito completo do poder está no capítulo 1 do livro.</p>' : "");
  }
  function tClasse(){
    let h = '<div class="cp-cards tres">' + Object.entries(OCLS).map(([n,d]) => cartao("cls", n, n, esc(RESUMO[n][0]), "PV " + d.pv[0] + " + Vig · PE " + d.pe[0] + " + Pre · SAN " + d.san[0])).join("") + '</div>';
    if (!S.cls) return h;
    const d = OCLS[S.cls];
    h += '<p><b>Proficiências:</b> ' + esc(d.prof) + '.<br><b>Habilidades de NEX 5%:</b> ' + esc(RESUMO[S.cls][1]) + '.<br><b>Perícias:</b> ' + esc(d.txt) + '.</p>';
    if (S.nex >= 10) h += linha(campo("Trilha", selecao("trilha", d.tr, S.trilha)));
    else h += '<p class="cp-dica">A trilha é escolhida em NEX 10%.</p>';
    if (S.cls === "Ocultista"){
      const st = estado();
      h += '<h3>Rituais (' + S.rituais.length + ' de ' + st.maxRit + ')</h3><p class="cp-dica">Você começa com três rituais de 1º círculo' + (S.nex > 5 ? "; neste NEX pode ter até " + st.maxRit + ", até o " + st.circ + "º círculo" : "") + '.</p>';
      for (let n = 1; n <= st.circ; n++) h += '<details data-d="rt' + n + '"' + (S.abertos["rt" + n] || n === 1 ? " open" : "") + '><summary>' + n + 'º círculo</summary><div class="cp-marcas">' +
        PW.rituais.filter(r => r[2] === n).map(r => { const v = r[0] + " (" + r[1] + " " + n + ")", on = S.rituais.includes(v); return marca("rituais", v, r[0] + " · " + r[1], on, !on && S.rituais.length >= st.maxRit); }).join("") + '</div></details>';
    }
    return h;
  }
  function tPericias(){
    const orig = daOrigem();
    let h = '<p>Da origem você já tem: <b>' + orig.map(k => SKN[k]).join(" e ") + '</b>.' + (fixas().length ? ' Da classe: <b>' + fixas().map(k => SKN[k]).join(" e ") + '</b>.' : "") + '</p>';
    if (pares().length) h += linha(pares().map(([k,ops,t]) => campo(t, selecao(k, ops.map(x => [x, SKN[x] + (orig.includes(x) ? " (já veio da origem: vira escolha livre)" : "")]), S[k]))).join(""));
    if (repetidas()) h += '<p class="cp-dica">' + repetidas() + ' perícia(s) da classe repetiram a origem: você ganhou o mesmo número de escolhas livres.</p>';
    h += '<h3>À sua escolha: ' + S.livres.length + ' de ' + nLivres() + '</h3><p class="cp-dica">' + OCLS[S.cls].extra + ' da classe + Intelecto ' + S.at.int + (repetidas() ? " + " + repetidas() + " de repetidas" : "") + '. * só pode ser usada se treinada.</p><div class="cp-marcas colunas">' +
      OSK.map(([k,n,a,t]) => { const ja = base().has(k), on = ja || S.livres.includes(k); return marca("livres", k, n + (t ? "*" : ""), on, ja || (!on && S.livres.length >= nLivres())); }).join("") + '</div>';
    if (nPerito()) h += '<h3>Perito: duas perícias treinadas (menos Luta e Pontaria)</h3>' + linha([0,1].map(i => campo("Perito " + (i+1), selecao("perito." + i, peritoOps().map(k => [k, SKN[k], S.perito[1-i] === k]), S.perito[i]))).join(""));
    return h;
  }
  function contagem(){
    const c = ficha(), n = {}; CATS.forEach(k => n[k] = c.inv.filter(x => x.cat === k).length);
    return {c, n};
  }
  function tFinais(){
    let h = '<h3>Descrição</h3>' + linha(campo("Gênero", '<input data-s="genero" value="' + esc(S.genero) + '">') + campo("Idade", '<input data-s="idade" value="' + esc(S.idade) + '" inputmode="numeric">') + '<button type="button" data-a="idade">Rolar idade (2d6+15)</button>') +
      texto("aparencia", "Aparência", 2, "(o que alguém repara ao ver o agente)") +
      '<p class="cp-dica">Personalidade: três traços marcantes, um deles em conflito com os outros dois.</p>' + linha([0,1,2].map(i => campo("Traço " + (i+1), '<input data-s="traco.' + i + '" value="' + esc(S.traco[i]) + '">')).join("")) +
      texto("historia", "Histórico", 4, "(infância, família, contato com o paranormal; um evento bom e um ruim)") + texto("objetivo", "Objetivo", 2, "(por que luta contra o Outro Lado?)");
    const {c, n} = contagem(), pat = PAT[S.patente], usados = calc.espUsed(c), cap = calc.carga(c);
    const passou = CATS.some((k,i) => n[k] > pat[i]);
    h += '<h3>Equipamento (opcional)</h3><p class="cp-dica">O livro diz para não se preocupar agora: o necessário vem na primeira missão. Se o mestre pedir, escolha aqui.</p>' +
      linha(campo("Patente", selecao("patente", Object.keys(PAT), S.patente, true))) +
      '<p' + (passou || usados > cap ? ' class="cp-falta"' : "") + '>' + CATS.map((k,i) => "Cat. " + k + ": " + n[k] + "/" + pat[i]).join(" · ") + ' · Espaços: ' + usados + '/' + cap + (passou ? " · passou do limite da patente" : "") + (usados > cap ? " · sobrecarregado" : "") + '</p>';
    const grupos = (o, fmt) => Object.entries(o).map(([g,l]) => '<optgroup label="' + esc(g) + '">' + l.map(w => op(w[0], fmt(w), "")).join("") + '</optgroup>').join("");
    h += linha(campo("Adicionar arma", '<select data-add="armas">' + op("", "—", "") + grupos(OWPN, w => w[0] + " · " + w[2] + " · cat. " + w[1]) + '</select>') + campo("Adicionar item", '<select data-add="itens">' + op("", "—", "") + grupos(OGEAR, g => g[0] + " · cat. " + g[1] + " · " + g[2] + " esp.") + '</select>'));
    const chips = k => S[k].map((x,i) => '<button type="button" data-a="tirar" data-i="' + k + '.' + i + '" aria-label="Tirar ' + esc(x) + '">' + esc(x) + ' ×</button>').join("");
    if (S.armas.length || S.itens.length) h += linha(chips("armas") + chips("itens"));
    h += linha(campo("Proteção vestida", selecao("prot", [["leve","Proteção leve (+5 Defesa)"],["pesada","Proteção pesada (+10 Defesa)"]], S.prot)) + '<label class="cp-chk"><input type="checkbox" data-escudo="1"' + (S.escudo ? " checked" : "") + '> Escudo (+2)</label>') +
      '<p class="cp-dica">A proteção e o escudo só mexem na Defesa. Para contarem em categoria e espaços, adicione também em "Adicionar item".</p>';
    return h;
  }
  function tRevisao(){
    const c = ficha(), pend = todosPassos().flatMap(falta), P = calc.pools(c);
    const lin = (t,v) => '<div><dt>' + t + '</dt><dd>' + esc(v || "—") + '</dd></div>';
    const lembrar = [];
    if (S.nex >= 15) lembrar.push("poderes de " + S.cls + " e outras habilidades dos NEX acima de 5% (escolha na ficha)");
    if (S.nex >= 35) lembrar.push("grau de treinamento das perícias (veterano e expert)");
    return (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + '<dl class="cp-res">' +
      lin("Nome", c.name) + lin("Classe", S.cls + " · NEX " + S.nex + "%" + (c.trilha ? " · " + c.trilha : "")) + lin("Origem", S.origem + (ORIG[S.origem] ? " · " + ORIG[S.origem][1].replace(/ \(duas.*\)/, "") : "")) +
      lin("Atributos", OA.map(a => OAN[a] + " " + S.at[a]).join(" · ")) + lin("PV · PE · SAN", P.pv + " · " + P.pe + " · " + P.san) + lin("Defesa", String(calc.def(c))) + lin("Limite de PE", String(calc.peLim(c))) +
      lin("Perícias", [...treinadas()].map(k => SKN[k]).join(", ")) + (S.cls === "Ocultista" ? lin("Rituais", S.rituais.join(", ")) + lin("DT de rituais", String(calc.ritDT(c))) : "") +
      lin("Equipamento", S.armas.concat(S.itens).join(", ")) + '</dl>' + (lembrar.length ? '<h3>Falta fazer na ficha</h3><ul>' + lembrar.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : "");
  }

  function pinta(manter){
    const corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, p = S.passo;
    el.querySelector(".cp-passos").innerHTML = '<li class="feito"><button type="button" data-sistema="1">1. Sistema</button></li>' + PASSOS.map((t,i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && todosPassos().slice(0,i).some(j => falta(j).length) ? " disabled" : "") + '>' + (i < N ? (i+2) + ". " : "") + t + '</button></li>').join("");
    corpo.innerHTML = '<h2>' + (p < N ? "Passo " + (p+2) + ": " : "") + PASSOS[p] + '</h2>' + [tConceito,tAtributos,tOrigem,tClasse,tPericias,tFinais,tRevisao][p]();
    corpo.scrollTop = manter ? y : 0; pe();
  }
  function pe(){
    const p = S.passo, f = p < N ? falta(p) : todosPassos().flatMap(falta);
    el.querySelector(".cp-aviso").textContent = f.length && p < N ? "Falta: " + f[0] : "";
        const av = el.querySelector('[data-a="avancar"]'); av.textContent = p === N ? "Criar ficha" : "Avançar"; av.disabled = f.length > 0;
  }
  const poe = (k, v) => { const p = k.split("."), ult = p.pop(); p.reduce((o,x) => o[x], S)[ult] = v; };
  function muda(k, v){
    if (k === "nex") v = +v;
    poe(k, v);
    if (k === "cls") Object.assign(S, {trilha:"", rituais:[], par1:"", par2:"", livres:[], perito:["",""]});
    if (k === "nex") S.rituais = [];
    if (k === "origem") Object.assign(S, {amn:["",""], livres:[], perito:["",""]});
    if (k.startsWith("par") || k.startsWith("amn")) ajusta();
  }
  const d = n => 1 + Math.floor(Math.random() * n);
  function acao(a, i){
    if (a === "voltar" && !S.passo) paraSistema();
    else if (a === "voltar"){ S.passo--; pinta(); }
    else if (a === "avancar"){ if (S.passo < N){ S.passo++; ajusta(); pinta(); } else criar(); }
    else if (a === "fechar") fechar();
    else if (a === "recomecar"){ S = novo(); pinta(); }
    else if (a === "mais" || a === "menos"){ S.at[i] += a === "mais" ? 1 : -1; ajusta(); pinta(true); }
    else if (a === "idade"){ S.idade = String(d(6) + d(6) + 15); pinta(true); }
    else if (a === "tirar"){ const [k,n] = i.split("."); S[k].splice(+n, 1); pinta(true); }
  }
  function criar(){
    const c = ficha();
    adicionar(c); S = null; fechar();
    document.getElementById("sheet").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }

  function paraSistema(){ el.hidden = true; F.sistemas(); }

  function monta(){
    el = document.createElement("div"); el.className = "cp cpop"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar agente de Ordem Paranormal"><header><strong>Criar agente · Ordem Paranormal</strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.pick){ if (S[b.dataset.pick] !== b.dataset.v){ muda(b.dataset.pick, b.dataset.v); pinta(true); } }
      else if (b.dataset.sistema) paraSistema();
      else if (b.dataset.ir !== undefined){ S.passo = +b.dataset.ir; ajusta(); pinta(); }
      else if (b.dataset.a) acao(b.dataset.a, b.dataset.i);
    });
    const digitado = t => t.tagName === "TEXTAREA" || t.tagName === "INPUT";
    el.addEventListener("change", e => {
      const t = e.target, D = t.dataset;
      if (D.add){ if (t.value){ S[D.add].push(t.value); if (D.add === "itens"){ if (t.value === "Proteção leve") S.prot = "leve"; if (t.value === "Proteção pesada") S.prot = "pesada"; if (t.value === "Escudo") S.escudo = true; } pinta(true); } }
      else if (D.escudo){ S.escudo = t.checked; pe(); }
      else if (D.m){ const l = S[D.m], i = l.indexOf(t.value); if (t.checked && i < 0) l.push(t.value); else if (!t.checked && i >= 0) l.splice(i,1); if (D.m === "livres") ajusta(); pinta(true); }
      else if (D.s && !digitado(t)){ muda(D.s, t.value); pinta(true); }
    });
    el.addEventListener("input", e => { const t = e.target; if (t.dataset.s && digitado(t)){ poe(t.dataset.s, t.value); pe(); } });
    el.addEventListener("toggle", e => { if (e.target.dataset && e.target.dataset.d) S.abertos[e.target.dataset.d] = e.target.open; }, true);
    el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
  }
  function abrir(){
    if (!el) monta();
    if (!S) S = novo();
    el.hidden = false; document.body.classList.add("cp-aberto"); pinta(); el.querySelector(".cp-corpo").focus();
  }
  return {abrir};
};
