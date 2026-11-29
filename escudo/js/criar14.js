/* "Criar personagem" de D&D 5.0: os passos do capítulo 1 do Livro do Jogador 2014.
   Chamado por fichas.js, que passa as funções dele. No fim sai uma ficha comum, editável. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarPersonagem14 = function(F){
  const {esc, sg, AB, ABN, CLASSES, classSkills, SKILLS, RACES14, SUBR14, BG14, ALIGN, SUB14, STD, WEAPONS, blank, limitsOf, slotsOf, cdDe, hpMax, adicionar, pegar} = F;
  const MAG = ESCUDO.data.magias["2014"], EQ = ESCUDO.data.equip.c14, CAR = ESCUDO.data.caracteristicas["2014"], PERS = ESCUDO.data.personalidade14 || {};
  const SKN = Object.fromEntries(SKILLS.map(s => [s[0], s[1]]));
  const HV = "Humano Variante";
  const CLS = {"Bárbaro":"Força","Bardo":"Carisma","Bruxo":"Carisma","Clérigo":"Sabedoria","Druida":"Sabedoria","Feiticeiro":"Carisma","Guerreiro":"Força","Ladino":"Destreza","Mago":"Inteligência","Monge":"Destreza","Paladino":"Força","Patrulheiro":"Destreza"};
  Object.entries((ESCUDO.data.xyleff || {}).visao || {}).forEach(([n, v]) => { CLS[n] = v[1]; });
  const NIVEL_SUB = {"Invocador":1,"Bruxo":1,"Clérigo":1,"Feiticeiro":1,"Druida":2,"Mago":2};   // as demais, no 3º
  const ouroDe = cls => OURO[cls] || ((((ESCUDO.data.xyleff || {}).equip || {}).ouro || {})[cls]);
  const OURO = {"Bárbaro":[2,10],"Bardo":[5,10],"Bruxo":[4,10],"Clérigo":[5,10],"Druida":[2,10],"Feiticeiro":[3,10],"Guerreiro":[5,10],"Ladino":[4,10],"Mago":[4,10],"Monge":[5,1],"Paladino":[5,10],"Patrulheiro":[5,10]};
  // idiomas fixos e quantos à escolha; perícias da raça (fixas e à escolha)
  const RACA = {"Anão":{id:["Anão"]},"Draconato":{id:["Dracônico"]},"Elfo":{id:["Élfico"],sk:["per"]},"Gnomo":{id:["Gnômico"]},"Halfling":{id:["Halfling"]},"Humano":{id:[],mais:1},
    "Meio-Elfo":{id:["Élfico"],mais:1,skLivre:2},"Meio-Orc":{id:["Orc"],sk:["inm"]},"Tiefling":{id:["Infernal"]}};
  const IDIOMAS = ["Anão","Élfico","Gigante","Gnômico","Goblin","Halfling","Orc"];
  const EXOTICOS = ["Abissal","Celestial","Dialeto Subterrâneo","Dracônico","Infernal","Primordial","Silvestre","Subcomum"];
  const SATID14 = () => [...new Set(Object.entries(ESCUDO.data.satomi || {}).flatMap(([n, r]) => ESCUDO.idiomas ? ESCUDO.idiomas("2014", n + " (" + (r.fonte || "Satomi") + ")", "", []).fixos : []))]
    .filter(x => x && x !== "Comum" && !IDIOMAS.includes(x) && !EXOTICOS.includes(x)).sort((a, b) => a.localeCompare(b, "pt"));
  // antecedentes: [idiomas à escolha, ferramentas, equipamento, po]
  const ANTEC = {
    "Acólito":[2,"","um símbolo sagrado, um livro de preces ou conta de orações, 5 varetas de incenso, vestimentas, roupas comuns, uma algibeira",15],
    "Artesão de Guilda":[1,"um tipo de ferramenta de artesão","ferramentas de artesão, carta de apresentação da guilda, roupas de viajante, uma algibeira",15],
    "Artista":[0,"kit de disfarce, um instrumento musical","um instrumento musical, um presente de um admirador, um traje, uma algibeira",15],
    "Charlatão":[0,"kit de disfarce, kit de falsificação","roupas finas, kit de disfarce, ferramentas de trapaça, uma algibeira",15],
    "Criminoso":[0,"um kit de jogo, ferramentas de ladrão","um pé de cabra, roupas escuras com capuz, uma algibeira",15],
    "Eremita":[1,"kit de herbalismo","estojo de pergaminho com notas, cobertor de inverno, roupas comuns, kit de herbalismo",5],
    "Forasteiro":[1,"um instrumento musical","um bordão, armadilha de caça, fetiche de um animal que você matou, roupas de viajante, uma algibeira",10],
    "Herói do Povo":[0,"um tipo de ferramenta de artesão, veículos terrestres","ferramentas de artesão, uma pá, um pote de ferro, roupas comuns, uma algibeira",10],
    "Marinheiro":[0,"ferramentas de navegador, veículos aquáticos","uma malagueta (clava), 15 metros de corda de seda, um amuleto da sorte, roupas comuns, uma algibeira",10],
    "Nobre":[1,"um kit de jogo","roupas finas, anel de sinete, pergaminho de linhagem, uma algibeira",25],
    "Órfão":[0,"kit de disfarce, ferramentas de ladrão","faca pequena, mapa da cidade natal, rato de estimação, lembrança dos pais, roupas comuns, uma algibeira",10],
    "Sábio":[2,"","vidro de tinta escura, uma pena, faca pequena, carta de um colega falecido, roupas comuns, uma algibeira",10],
    "Soldado":[0,"um kit de jogo, veículos terrestres","insígnia de patente, fetiche de um inimigo caído, dados de osso ou baralho, roupas comuns, uma algibeira",10]};
  const TALENTOS = ["Adepto Elemental","Adepto Marcial","Alerta","Ambidestro","Atacante Bestial","Atirador Aguçado","Atirador de Magia","Ator","Atleta","Combatente Montado","Conjurador de Guerra","Conjurador de Ritual","Curandeiro","Duelista Defensivo","Especialista em Besta","Especialista em Briga","Explorador de Cavernas","Imobilizador","Iniciado em Magia","Investida Poderosa","Líder Inspirador","Maestria em Arma de Haste","Maestria em Armadura Média","Maestria em Armadura Pesada","Matador de Conjuradores","Mente Afiada","Mestre de Armas","Mestre de Armas Grandes","Mestre de Escudo","Mobilidade","Observador","Perito","Poliglota","Proteção Leve","Proteção Moderada","Proteção Pesada","Resiliente","Resistente","Robusto","Sentinela","Sorrateiro","Sortudo"];
  const PERSONA = [["tracos","Traço de personalidade",2],["ideais","Ideal",1],["vinculos","Vínculo",1],["defeitos","Defeito",1]];
  const PB = {3:-5,4:-4,5:-3,6:-2,7:-1,8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
  const PASSOS = ["Raça","Classe","Habilidades","Descrição","Equipamento","Revisão"];

  let S, el;
  const novo = () => ({passo:0, abertos:{}, race:"", subrace:"", hv:["",""], me:["",""], racaSk:["",""], troca:["",""], feat:"", maisFeats:[], truqueElfo:"", cls:"", lvl:1, multi:[], sub:"",
    metodo:"padrao", rol:null, val:{}, bg:"", align:"", idiomas:[], pers:{tracos:["",""], ideais:[""], vinculos:[""], defeitos:[""]}, skills:[], esp:[],
    modoEq:"pacote", ouro:0, eq:{}, armas:{}, magias:{}, name:"", player:"", aparencia:"", historia:""});
  const mod = v => Math.floor((v - 10) / 2);
  const subDe = () => (SUBR14[S.race] || []).find(x => x[0] === S.subrace);
  const variante = () => S.race === "Humano" && S.subrace === HV;
  const info = () => RACA[S.race] || (ESCUDO.idiomas && satomi() ? (x => ({id:x.fixos.slice(1), mais:x.mais}))(ESCUDO.idiomas("2014", S.race, "", [])) : null) || {id:[], mais:1};
  const satomi = () => /\((?:Satomi|Xyleff)\)$/.test(S.race);
  function bonus(){
    const b = {}; AB.forEach(a => b[a] = 0);
    if (variante()) S.hv.forEach(a => { if (a) b[a] = 1; });
    else {
      const r = (RACES14[S.race] || [0,{}])[1] || {}, s = (subDe() || [])[1] || {};
      AB.forEach(a => b[a] = (r[a] || 0) + (s[a] || 0));
      if (S.race === "Meio-Elfo") S.me.forEach(a => { if (a) b[a] += 1; });
    }
    return b;
  }
  const final = a => S.val[a] ? +S.val[a] + bonus()[a] : 0;
  const gastos = () => AB.reduce((t,a) => t + (PB[S.val[a]] || 0), 0);
  const deslocamento = () => String((subDe() || [])[2] || (RACES14[S.race] || [9])[0]).replace(".", ",") + " m";
  const nivelSub = () => NIVEL_SUB[S.cls] || 3;

  /* ---------- perícias ---------- */
  const nLivreRaca = () => variante() ? 1 : info().skLivre || 0;
  const doBg = () => BG14[S.bg] ? BG14[S.bg].split(" ") : [];
  const repetidas = () => (info().sk || []).filter(k => doBg().includes(k)).length;   // quem repete escolhe outra
  const livresRaca = () => S.racaSk.slice(0, nLivreRaca()).filter(Boolean);
  const trocas = () => S.troca.slice(0, repetidas()).filter(Boolean);
  const nCls = () => (CLASSES[S.cls] || {}).n || 0;
  const MC = ESCUDO.multi, W = MC.wiz;
  const espDe = x => x.cls === "Ladino" ? (x.lvl >= 6 ? 4 : 2) : x.cls === "Bardo" && x.lvl >= 3 ? (x.lvl >= 10 ? 4 : 2) : 0;
  const nEsp = () => W.todas(S).reduce((t,x) => t + espDe(x), 0);
  const temCls = n => W.todas(S).some(x => x.cls === n);
  // multiclasse: Bardo, Ladino e Patrulheiro dão uma perícia (o Bardo, qualquer uma)
  const daSk = x => ["Bardo","Ladino","Patrulheiro"].includes(x.cls);
  const skOps = x => x.cls === "Bardo" ? SKILLS.map(s => s[0]) : classSkills(x.cls, "2014");
  function todas(menos){
    const l = doBg().concat(info().sk || []);
    if (menos !== "raca") l.push(...livresRaca());
    if (menos !== "troca") l.push(...trocas());
    if (menos !== "cls") l.push(...S.skills);
    W.outras(S).forEach((x,i) => { if (daSk(x) && x.skill && menos !== "mc" + i) l.push(x.skill); });
    return new Set(l);
  }
  const nIdiomas = () => (info().mais || 0) + (S.subrace === "Alto Elfo" ? 1 : 0) + (ANTEC[S.bg] ? ANTEC[S.bg][0] : 0);
  const idiomasFixos = () => ["Comum"].concat(info().id || [], temCls("Druida") ? ["Druídico"] : [], temCls("Ladino") ? ["Gíria dos Ladrões"] : []);

  /* ---------- equipamento ---------- */
  const GEN = /(qualquer|uma|duas) (armas? corpo-a-corpo simples|armas? (simples|marcial|marciais)( corpo-a-corpo)?( simples)?( corpo-a-corpo)?)/i;
  function generica(t){
    const m = t.match(GEN); if (!m) return null;
    const s = m[0].toLowerCase(), marcial = /marcia/.test(s), perto = /corpo/.test(s);
    const lista = Object.entries(WEAPONS).filter(([g]) => !/^Guia de Xyleff/.test(g) && /marciais/i.test(g) === marcial && !(perto && /distância/i.test(g))).flatMap(([,l]) => l.map(w => w[0]));
    return {texto:m[0], n: m[1].toLowerCase() === "duas" ? 2 : 1, lista};
  }
  const grupos = () => (EQ[S.cls] || []).map((alts, i) => ({i, alts, esc: alts[S.eq[i] || 0]}));
  function itensDaClasse(){
    return grupos().map(g => { const w = generica(g.esc); if (!w) return g.esc; return g.esc.replace(w.texto, Array.from({length:w.n}, (_,k) => S.armas[g.i + "_" + k]).join(", ")); });
  }

  /* ficha montada com as escolhas até agora */
  function ficha(){
    const c = blank("2014"), notas = [];
    Object.assign(c, {invCar:S.invCar || "int", cls:S.cls, lvl:S.lvl, sub: S.lvl >= nivelSub() ? S.sub : "", species:S.race, subrace:S.subrace, bg:S.bg, align:S.align, name:S.name.trim() || "Novo personagem", player:S.player.trim()});
    AB.forEach(a => c.base[a] = +S.val[a] || 8); c.bonus = bonus();
    todas().forEach(k => c.skills[k] = 1); S.esp.forEach(k => { if (c.skills[k]) c.skills[k] = 2; });
    c.langs = idiomasFixos().concat(S.idiomas.slice(0, nIdiomas()).filter(Boolean)).join(", ");
    if (variante()) { const f = [S.feat].concat(S.maisFeats).filter(Boolean); if (f.length) notas.push("Talentos: " + f.join(", ") + ". Aplique os efeitos à mão."); }
    if (ANTEC[S.bg] && ANTEC[S.bg][1]) notas.push("Ferramentas do antecedente: " + ANTEC[S.bg][1] + ".");
    c.feats = notas.join("\n");
    const pers = PERSONA.map(([k,t]) => { const l = S.pers[k].filter(x => x.trim()); return l.length ? t + ": " + l.join(" ") : ""; }).filter(Boolean);
    c.traits = pers.concat(S.aparencia.trim() ? ["Aparência: " + S.aparencia.trim()] : []).join("\n");
    c.lore = S.historia.trim();
    const mg = {};
    [S.magias].concat(W.outras(S).map(x => x.magias)).forEach(m => Object.entries(m).forEach(([n,l]) => mg[n] = [...new Set((mg[n] || []).concat(l))]));
    Object.entries(mg).forEach(([n,l]) => { if (l.length) c.spells[n] = l.join("\n"); });
    if (S.subrace === "Alto Elfo" && S.truqueElfo) c.spells[0] = (c.spells[0] ? c.spells[0] + "\n" : "") + S.truqueElfo;
    return W.ficha(c, S, n => NIVEL_SUB[n] || 3);
  }
  function magiaInfo(x){
    if (!S.cls) return null;
    const alvo = x || {cls:S.cls, lvl:S.lvl, sub:S.lvl >= nivelSub() ? S.sub : ""};
    const c = MC.vista(ficha(), alvo), d = cdDe(c); if (!d.cast) return null;
    const l = limitsOf(c), sl = slotsOf(c), lista = MAG[d.list || alvo.cls]; if (!l || !sl || !lista) return null;
    const maior = sl.pact ? sl.lv : sl.row.length; if (!maior) return null;
    return {truques: l.truques, magias: l.grimorio ? 6 + 2 * (alvo.lvl - 1) : l.magias, grimorio: l.grimorio, nome: l.nome, maior, lista};
  }

  function blocoMagias(i){
    const x = i < 0 ? null : S.multi[i], m = magiaInfo(x); if (!m) return "";
    const guard = x ? x.magias : S.magias, id = x ? "mm" + i : "mg", chave = x ? "mmagia." + i + "." : "magia.";
    let h = '<h3>Magias' + (W.outras(S).length ? " de " + esc(x ? x.cls : S.cls) : "") + '</h3>';
    for (let n = 0; n <= m.maior; n++){
      if (!m.lista[n] || (n === 0 && !m.truques)) continue;
      const sel = guard[n] || [], total = Object.entries(guard).reduce((t,[k,l]) => t + (+k > 0 ? l.length : 0), 0), cheio = n === 0 ? sel.length >= m.truques : total >= m.magias;
      h += '<details data-d="' + id + n + '"' + (S.abertos[id + n] ? " open" : "") + '><summary>' + (n === 0 ? "Truques (" + sel.length + "/" + m.truques + ")" : n + "º círculo (" + sel.length + " escolhidas · " + total + "/" + m.magias + (m.grimorio ? " no grimório" : " " + (m.nome || "")) + ")") + '</summary><div class="cp-marcas">' +
        m.lista[n].map(v => marca(chave + n, v, v, sel.includes(v), !sel.includes(v) && cheio)).join("") + '</div></details>';
    }
    return h + '<p class="cp-dica">Dá para deixar para depois: a ficha tem as mesmas listas.</p>';
  }

  function falta(p){
    const f = [];
    if (p === 0){
      if (!S.race) f.push("escolha uma raça"); else if ((SUBR14[S.race] || []).length && !S.subrace) f.push("escolha a sub-raça");
      if (variante() && (!S.hv[0] || !S.hv[1] || !S.feat)) f.push("escolha os dois +1 e o talento");
      if (S.race === "Meio-Elfo" && (!S.me[0] || !S.me[1])) f.push("escolha os dois +1 do Meio-Elfo");
      if (S.subrace === "Alto Elfo" && !S.truqueElfo) f.push("escolha o truque do Alto Elfo");
    }
    if (p === 1){ if (!S.cls) f.push("escolha uma classe"); else if (S.lvl >= nivelSub() && !S.sub) f.push("escolha a subclasse");
      W.outras(S).forEach(x => { if (x.lvl >= (NIVEL_SUB[x.cls] || 3) && !x.sub) f.push("escolha a subclasse de " + x.cls); }); }
    if (p === 2){
      if (AB.some(a => !S.val[a])) f.push("preencha as seis habilidades");
      else if (S.metodo === "pontos" && gastos() > 27) f.push("os pontos passaram de 27");
      if (AB.some(a => final(a) > 20)) f.push("nenhum valor pode passar de 20");
    }
    if (p === 3){
      if (!S.bg) f.push("escolha um antecedente");
      if (!S.align) f.push("escolha uma tendência");
      if (S.bg && S.idiomas.slice(0, nIdiomas()).filter(Boolean).length < nIdiomas()) f.push("escolha os idiomas (" + nIdiomas() + ")");
      if (S.bg && livresRaca().length < nLivreRaca()) f.push("escolha as perícias da raça");
      if (S.bg && trocas().length < repetidas()) f.push("troque a perícia repetida");
      if (S.bg && S.skills.length < nCls()) f.push("escolha " + nCls() + " perícias da classe");
      if (S.bg) W.outras(S).forEach(x => { if (daSk(x) && !x.skill) f.push("escolha a perícia de " + x.cls + " (multiclasse)"); });
      if (S.bg && S.esp.length < nEsp()) f.push("escolha " + nEsp() + " especializações");
      if (!S.name.trim()) f.push("dê um nome ao personagem");
    }
    if (p === 4){
      if (S.modoEq === "pacote" && grupos().some(g => { const w = generica(g.esc); return w && Array.from({length:w.n}, (_,k) => S.armas[g.i + "_" + k]).some(x => !x); })) f.push("escolha as armas");
      if (S.modoEq === "ouro" && !S.ouro) f.push("role o ouro inicial");
    }
    return f;
  }

  /* ---------- telas ---------- */
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (v === atual ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, lista, atual) => '<select data-s="' + k + '">' + op("", "—", atual) + lista.map(x => Array.isArray(x) ? op(x[0], x[1], atual, x[2]) : op(x, x, atual)).join("") + '</select>';
  const campo = (t, h) => '<label>' + t + h + '</label>';
  const linha = h => '<div class="cp-row">' + h + '</div>';
  const cartao = (k, v, titulo, sub, extra) => '<button type="button" class="cp-card' + (S[k] === v ? " on" : "") + '" data-pick="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (S[k] === v) + '"><b>' + esc(titulo) + '</b><span>' + sub + '</span>' + (extra ? '<small>' + extra + '</small>' : "") + '</button>';
  const marca = (k, v, t, on, off) => '<label class="cp-chk"><input type="checkbox" data-m="' + k + '" value="' + esc(v) + '"' + (on ? " checked" : "") + (off ? " disabled" : "") + '> ' + esc(t) + '</label>';
  const bonusTxt = (r) => { const e = Object.entries(r || {}); return e.length === 6 && e.every(x => x[1] === 1) ? "+1 em tudo" : e.map(([a,v]) => "+" + v + " " + ABN[a].slice(0,3)).join(", "); };

  function tRaca(){
    const nomes = Object.keys(RACES14), livro = nomes.filter(n => RACA[n]), outras = nomes.filter(n => !RACA[n] && !/\((?:Satomi|Xyleff)\)$/.test(n)), sat = nomes.filter(n => /\((?:Satomi|Xyleff)\)$/.test(n)).sort();
    let h = '<p>A raça dá aumentos de habilidade, deslocamento, idiomas e traços.</p><div class="cp-cards">' +
      livro.map(n => cartao("race", n, n, esc(bonusTxt(RACES14[n][1]) + (n === "Meio-Elfo" ? " e +1 em outras duas" : "")), "Deslocamento " + String(RACES14[n][0]).replace(".", ",") + " m")).join("") + '</div>';
    if (outras.length || sat.length) h += linha(campo("Outras raças (fora do Livro do Jogador)", '<select data-s="race">' + op("", "—", S.race) + outras.map(n => op(n,n,S.race)).join("") + (sat.length ? '<optgroup label="Guia do Satomi">' + sat.map(n => op(n,n,S.race)).join("") + '</optgroup>' : "") + (RACA[S.race] ? op(S.race, S.race, S.race) : "") + '</select>'));
    if ((SUBR14[S.race] || []).length) h += '<h3>Sub-raça</h3>' + linha(campo(S.race === "Draconato" ? "Ancestral dracônico" : "Sub-raça", selecao("subrace", SUBR14[S.race].map(x => { const t = bonusTxt(x[1]); return [x[0], x[0] + (t ? " (" + t + ")" : "")]; }), S.subrace)));
    if (S.race === "Humano") h += '<p class="cp-dica">O Humano Variante é opcional (fale com o Mestre): troca o +1 em tudo por dois +1, uma perícia e um talento.</p>';
    const doisMais = (k, fora) => linha([0,1].map(i => campo((i+1) + "º +1 em", selecao(k + "." + i, AB.filter(a => a !== fora).map(a => [a, ABN[a], S[k][1-i] === a]), S[k][i]))).join(""));
    if (S.race === "Meio-Elfo") h += '<h3>Meio-Elfo: dois +1 à escolha</h3>' + doisMais("me", "car");
    if (variante()){
      const feats = [S.feat].concat(S.maisFeats), lista = (k, atual) => selecao(k, TALENTOS.map(t => [t, t, t !== atual && feats.includes(t)]), atual);
      h += '<h3>Humano Variante</h3>' + doisMais("hv") + linha(campo("Talento", lista("feat", S.feat))) +
        S.maisFeats.map((v,i) => linha(campo("Talento a mais", lista("maisFeats." + i, v)) + '<button type="button" data-a="tiratalento" data-i="' + i + '">Tirar</button>')).join("") +
        linha('<button type="button" data-a="maistalento">+ Adicionar outro talento</button>') + '<p class="cp-dica">A raça dá um talento; os outros são para quando o Mestre liberar. A perícia extra você escolhe no passo 4.</p>';
    }
    if (S.subrace === "Alto Elfo") h += '<h3>Alto Elfo: um truque de Mago</h3>' + linha(campo("Truque", selecao("truqueElfo", (MAG.Mago || [[]])[0], S.truqueElfo)));
    if (satomi()) h += '<p class="cp-dica">Raça do Guia do Satomi: confira na ficha o texto dos traços. Se ela deixar escolher aumentos ou perícias, ajuste à mão.</p>';
    else if (S.race && !RACA[S.race]) h += '<p class="cp-dica">Esta raça não está no Livro do Jogador: confira idiomas e traços no livro de origem.</p>';
    return h;
  }
  function tClasse(){
    let h = '<p>A classe é a vocação do personagem.</p><div class="cp-cards">' +
      Object.entries(CLS).map(([n,a]) => cartao("cls", n, n, esc(a), "d" + CLASSES[n].hd + " · salvaguardas " + CLASSES[n].saves.map(x => ABN[x].slice(0,3)).join(" e "))).join("") + '</div>';
    h += linha(campo("Nível", '<input type="number" min="1" max="20" data-s="lvl" value="' + S.lvl + '">') + (S.cls && S.lvl >= nivelSub() ? campo("Subclasse", selecao("sub", SUB14[S.cls] || [], S.sub)) : ""));
    h += '<p class="cp-dica">O normal é começar no nível 1.' + (S.cls ? " " + esc(S.cls) + " escolhe a subclasse no " + nivelSub() + "º nível." : "") + '</p>';
    if (W.todas(S).some(x => x.cls === "Invocador")) h += '<div class="cp-row"><label>Conjuração do Invocador<select data-s="invCar">' + [["int","Inteligência (lista de Mago)"],["car","Carisma (lista de Feiticeiro)"]].map(([v,t]) => '<option value="' + v + '"' + ((S.invCar || "int") === v ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label></div>';
    h += W.html(S, {classes: Object.keys(CLS), subs: n => SUB14[n] || [], subMin: n => NIVEL_SUB[n] || 3});
    if (W.outras(S).length) h += '<p class="cp-dica">Multiclasse é opcional na 5.0 (fale com o Mestre) e pede atributo mínimo em todas as classes (' + esc(W.pedidos(S)) + '). Você escolhe os atributos no passo 4.</p>';
    return h;
  }
  function tAtributos(){
    let h = '<div class="cp-row">' + [["padrao","Conjunto padrão (15, 14, 13, 12, 10, 8)"],["dados","Rolar 4d6, somar os 3 maiores"],["pontos","Custo de pontos (27, variação)"]].map(([v,t]) => '<label class="cp-chk"><input type="radio" name="cp14-met" data-met="' + v + '"' + (S.metodo === v ? " checked" : "") + '> ' + t + '</label>').join("") + '</div><div class="cp-row">';
    if (S.metodo !== "pontos") h += '<button type="button" data-a="sugestao">Distribuir seguindo a sugestão para ' + esc(S.cls) + '</button>';
    if (S.metodo === "dados") h += '<button type="button" data-a="rolar">' + (S.rol ? "Rolar de novo" : "Rolar os dados") + '</button>' + (S.rol ? '<span class="cp-dica">Resultados: <b>' + S.rol.join(", ") + '</b></span>' : "");
    if (S.metodo === "pontos") h += '<span class="cp-dica">Gastos: <b>' + gastos() + ' de 27</b></span>';
    const conj = S.metodo === "padrao" ? [15,14,13,12,10,8] : S.rol || [], b = bonus();
    h += '</div><div class="cp-atr">' + AB.map(a => {
      let ctl;
      if (S.metodo === "pontos") ctl = selecao("val." + a, Object.keys(PB).map(v => [v, v + " (custo " + PB[v] + ")"]), String(S.val[a] || ""));
      else {
        const livres = conj.slice(); AB.forEach(o => { if (o !== a && S.val[o]){ const i = livres.indexOf(+S.val[o]); if (i >= 0) livres.splice(i,1); } });
        ctl = selecao("val." + a, [...new Set(livres)].sort((x,y) => y - x).map(v => [String(v), String(v)]), String(S.val[a] || ""));
      }
      return '<div><b>' + ABN[a] + '</b>' + ctl + '<em>' + (S.val[a] ? final(a) + ' (' + sg(mod(final(a))) + ')' : "—") + '</em>' + (b[a] ? '<small>+' + b[a] + ' da raça</small>' : "") + '</div>';
    }).join("") + '</div>';
    const av = W.outras(S).length && AB.every(a => S.val[a]) ? MC.notasDnd(ficha(), a => final(a)).filter(n => n[1]) : [];
    h += av.map(n => '<p class="cp-falta">' + esc(n[0]) + '</p>').join("");
    return h + (S.lvl >= 4 ? '<p class="cp-dica">Incrementos de habilidade ganhos por nível você aplica depois, na ficha.</p>' : "");
  }
  function tDescricao(){
    let h = '<h3>Antecedente</h3><div class="cp-cards">' + Object.keys(ANTEC).map(n => cartao("bg", n, n, esc(BG14[n].split(" ").map(k => SKN[k]).join(" e ")), (ANTEC[n][0] ? ANTEC[n][0] + " idioma(s) · " : "") + ANTEC[n][3] + " po")).join("") + '</div>';
    h += '<h3>Tendência</h3>' + linha(campo("Tendência", selecao("align", ALIGN, S.align)));
    if (S.bg){
      const n = nIdiomas(), fixos = idiomasFixos();
      h += '<h3>Idiomas</h3><p class="cp-dica">Você já sabe: ' + esc(fixos.join(", ")) + '.' + (n ? " Escolha mais " + n + " (os exóticos pedem permissão do Mestre)." : "") + '</p>';
      if (n) h += linha(Array.from({length:n}, (_,i) => { const usado = x => fixos.includes(x) || S.idiomas.some((y,j) => j !== i && j < n && y === x), v = S.idiomas[i] || "";
        return campo("Idioma " + (i+1), '<select data-s="idiomas.' + i + '">' + op("", "—", v) + [["Padrão",IDIOMAS],["Exóticos",EXOTICOS],["Do Guia do Satomi (combine com o mestre)",SATID14()]].map(([t,l]) => '<optgroup label="' + t + '">' + l.map(x => op(x,x,v,usado(x))).join("") + '</optgroup>').join("") + '</select>'); }).join(""));
      h += '<h3>Perícias</h3><p class="cp-dica">Do antecedente' + ((info().sk || []).length ? " e da raça" : "") + ' você já tem: ' + [...new Set(doBg().concat(info().sk || []))].map(k => SKN[k]).join(", ") + '.</p>';
      const qualquer = (arr, i, menos) => selecao(arr + "." + i, SKILLS.map(x => [x[0], x[1], x[0] !== S[arr][i] && (todas(menos).has(x[0]) || S[arr].some((y,j) => j !== i && y === x[0]))]), S[arr][i]);
      if (nLivreRaca()) h += linha(Array.from({length:nLivreRaca()}, (_,i) => campo("Perícia da raça", qualquer("racaSk", i, "raca"))).join(""));
      if (repetidas()) h += linha(Array.from({length:repetidas()}, (_,i) => campo("No lugar da perícia repetida", qualquer("troca", i, "troca"))).join(""));
      h += '<p><b>Da classe: escolha ' + nCls() + ' (' + S.skills.length + '/' + nCls() + ')</b></p><div class="cp-marcas">' + classSkills(S.cls, "2014").map(k => { const on = S.skills.includes(k); return marca("skills", k, SKN[k], on, todas("cls").has(k) || (!on && S.skills.length >= nCls())); }).join("") + '</div>';
      W.outras(S).forEach((x,i) => { if (daSk(x)) h += linha(campo("Perícia da multiclasse de " + esc(x.cls), selecao("multi." + i + ".skill", skOps(x).map(k => [k, SKN[k], k !== x.skill && todas("mc" + i).has(k)]), x.skill))); });
      if (nEsp()) h += '<p><b>Especialização: escolha ' + nEsp() + ' (' + S.esp.length + '/' + nEsp() + ')</b></p><div class="cp-marcas">' + [...todas()].map(k => marca("esp", k, SKN[k], S.esp.includes(k), !S.esp.includes(k) && S.esp.length >= nEsp())).join("") + '</div>' + (S.cls === "Ladino" ? '<p class="cp-dica">O Ladino também pode se especializar em ferramentas de ladrão: nesse caso, ajuste na ficha.</p>' : "");
      h += '<h3>Personalidade</h3><p class="cp-dica">Escolha na tabela do antecedente, role ou escreva do seu jeito.</p>';
      PERSONA.forEach(([k,t,q]) => {
        const lista = (PERS[S.bg] || {})[k] || [];
        for (let i = 0; i < q; i++){
          h += '<div class="cp-pers"><b>' + t + (q > 1 ? " " + (i+1) : "") + '</b>' + (lista.length ? '<div class="cp-row"><select data-tab="' + k + '.' + i + '"><option value="">Sugestões de ' + esc(S.bg) + '…</option>' + lista.map((x,j) => '<option value="' + j + '">' + (j+1) + ". " + esc(x) + '</option>').join("") + '</select><button type="button" data-a="rolapers" data-i="' + k + '.' + i + '">Rolar d' + lista.length + '</button></div>' : "") +
            '<textarea rows="2" aria-label="' + t + '" data-s="pers.' + k + '.' + i + '">' + esc(S.pers[k][i] || "") + '</textarea></div>';
        }
      });
    }
    h += '<h3>Quem é</h3>' + linha(campo("Nome do personagem", '<input data-s="name" value="' + esc(S.name) + '">') + campo("Jogador", '<input data-s="player" value="' + esc(S.player) + '">')) +
      '<label class="cp-bloco">Aparência <small>(sexo, altura, peso; pense nos seus valores altos e baixos)</small><textarea rows="3" data-s="aparencia">' + esc(S.aparencia) + '</textarea></label>' +
      '<label class="cp-bloco">História<textarea rows="4" data-s="historia">' + esc(S.historia) + '</textarea></label>';
    return h;
  }
  function tEquip(){
    const o = ouroDe(S.cls) || [0,1];
    let h = '<div class="cp-row"><label class="cp-chk"><input type="radio" name="cp14-eq" data-modoeq="pacote"' + (S.modoEq === "pacote" ? " checked" : "") + '> Equipamento da classe e do antecedente</label><label class="cp-chk"><input type="radio" name="cp14-eq" data-modoeq="ouro"' + (S.modoEq === "ouro" ? " checked" : "") + '> Comprar com ouro (' + o[0] + 'd4' + (o[1] > 1 ? " × " + o[1] : "") + ' po)</label></div>';
    if (S.modoEq === "ouro") h += linha('<button type="button" data-a="ouro">Rolar o ouro</button>' + (S.ouro ? '<span><b>' + S.ouro + ' po</b>: compre os itens na ficha.</span>' : ""));
    else {
      h += '<h3>Da classe</h3>';
      grupos().forEach(g => {
        h += '<div class="cp-pers">' + (g.alts.length > 1 ? g.alts.map((t,j) => '<label class="cp-chk cp-eq"><input type="radio" name="cp14-g' + g.i + '" data-grupo="' + g.i + '" value="' + j + '"' + ((S.eq[g.i] || 0) === j ? " checked" : "") + '> ' + esc(t) + '</label>').join("") : '<p>+ ' + esc(g.alts[0]) + '</p>');
        const w = generica(g.esc);
        if (w) h += linha(Array.from({length:w.n}, (_,k) => campo("Qual arma?", selecao("armas." + g.i + "_" + k, w.lista, S.armas[g.i + "_" + k] || ""))).join(""));
        h += '</div>';
      });
      if (ANTEC[S.bg]) h += '<h3>Do antecedente (' + esc(S.bg) + ')</h3><p>' + esc(ANTEC[S.bg][2]) + ' e ' + ANTEC[S.bg][3] + ' po.</p>';
      h += '<p class="cp-dica">Confira se o personagem é proficiente com o que escolher.</p>';
    }
    h += [-1].concat(W.outras(S).map((x,i) => i)).map(blocoMagias).join("");
    return h;
  }
  function tRevisao(){
    const c = ficha(), pend = [0,1,2,3,4].flatMap(falta);
    const lin = (t,v) => '<div><dt>' + t + '</dt><dd>' + esc(v || "—") + '</dd></div>';
    return (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + MC.notasDnd(c, a => final(a)).filter(n => n[1]).map(n => '<p class="cp-falta">' + esc(n[0]) + '</p>').join("") + '<dl class="cp-res">' +
      lin("Nome", c.name) + lin("Raça", [S.race, S.subrace].filter(Boolean).join(", ") + " · " + deslocamento()) + lin("Classe", MC.tem(c) ? MC.classeSub(c) : S.cls + " " + S.lvl + (c.sub ? " · " + c.sub : "")) + lin("Antecedente", S.bg) + lin("Tendência", S.align) + lin("Idiomas", c.langs) +
      lin("Habilidades", AB.map(a => ABN[a].slice(0,3) + " " + final(a) + " (" + sg(mod(final(a))) + ")").join(" · ")) + lin("Pontos de Vida", String(hpMax(c))) + lin("Perícias", [...todas()].map(k => SKN[k] + (S.esp.includes(k) ? " (especialista)" : "")).join(", ")) + lin("Magias", Object.values(c.spells).join("\n").split("\n").filter(Boolean).join(", ")) + '</dl>' +
      '<p class="cp-dica">A Classe de Armadura e os ataques são calculados na ficha.</p><h3>Escolhas para fazer com o livro</h3><p>Veja se alguma destas características pede uma escolha:</p><p><b>' + esc(W.todas(S).flatMap(y => ((CAR[y.cls] || {}).base || []).filter(x => x[0] <= y.lvl).map(x => x[1] + (W.outras(S).length ? " (" + y.cls + ")" : ""))).join(", ")) + '</b></p><p class="cp-dica">Confira também os traços da raça e a característica do antecedente.</p>';
  }

  function pinta(manter){
    const corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, p = S.passo;
    el.querySelector(".cp-passos").innerHTML = '<li class="feito"><button type="button" data-sistema="1">1. Sistema</button></li>' + PASSOS.map((t,i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && [0,1,2,3,4].slice(0,i).some(j => falta(j).length) ? " disabled" : "") + '>' + (i < 5 ? (i+2) + ". " : "") + t + '</button></li>').join("");
    corpo.innerHTML = '<h2>' + ["Passo 2: Escolha uma raça","Passo 3: Escolha uma classe","Passo 4: Valores de habilidade","Passo 5: Descreva o personagem","Passo 6: Equipamento","Revisão"][p] + '</h2>' + [tRaca,tClasse,tAtributos,tDescricao,tEquip,tRevisao][p]();
    corpo.scrollTop = manter ? y : 0; pe();
  }
  function pe(){
    const p = S.passo, f = p < 5 ? falta(p) : [0,1,2,3,4].flatMap(falta);
    el.querySelector(".cp-aviso").textContent = f.length && p < 5 ? "Falta: " + f[0] : "";
        const av = el.querySelector('[data-a="avancar"]'); av.textContent = p === 5 ? "Criar ficha" : "Avançar"; av.disabled = f.length > 0;
  }
  const poe = (k, v) => { const p = k.split("."), ult = p.pop(); p.reduce((o,x) => o[x], S)[ult] = v; };
  /* mudar uma escolha apaga o que dependia dela */
  function muda(k, v){
    if (k === "invCar"){ S.invCar = v; S.magias = {}; (S.multi || []).forEach(x => x.magias = {}); return; }
    const m = W.muda(S, k, v);
    if (m === "skill"){ S.skills = S.skills.filter(x => x !== v); S.esp = S.esp.filter(x => todas().has(x)); return; }
    if (m){ if (/\.(lvl|sub)$/.test(k)) S.multi[+k.split(".")[1]].magias = {}; if (k === "lvl") S.magias = {}; S.esp = []; return; }
    poe(k, v);
    const limpaSk = () => Object.assign(S, {skills:[], esp:[], racaSk:["",""], troca:["",""]});
    if (k === "race"){ Object.assign(S, {subrace:"", hv:["",""], me:["",""], feat:"", maisFeats:[], truqueElfo:"", idiomas:[]}); limpaSk(); }
    if (k === "subrace"){ Object.assign(S, {hv:["",""], feat:"", maisFeats:[], truqueElfo:"", idiomas:[], magias:{}}); limpaSk(); }
    if (k === "cls"){ Object.assign(S, {sub:"", eq:{}, armas:{}, ouro:0, magias:{}, idiomas:[], multi:S.multi.filter(x => x.cls !== v)}); limpaSk(); }
    if (k === "bg"){ S.idiomas = []; S.pers = novo().pers; limpaSk(); }
    if (k === "lvl" || k === "sub"){ S.magias = {}; S.esp = []; }
    if (k.startsWith("racaSk") || k.startsWith("troca")){ S.skills = S.skills.filter(x => !livresRaca().concat(trocas()).includes(x)); S.esp = S.esp.filter(x => todas().has(x)); }
  }
  const d = n => 1 + Math.floor(Math.random() * n);
  function acao(a, i){
    if (a === "voltar" && !S.passo) paraSistema();
    else if (a === "voltar"){ S.passo--; pinta(); }
    else if (a === "avancar"){ if (S.passo < 5){ S.passo++; pinta(); } else criar(); }
    else if (a === "fechar") fechar();
    else if (a === "recomecar"){ S = novo(); pinta(); }
    else if (a === "mcdel"){ S.multi.splice(+i, 1); S.esp = []; pinta(true); }
    else if (a === "maistalento"){ S.maisFeats.push(""); pinta(true); }
    else if (a === "tiratalento"){ S.maisFeats.splice(+i, 1); pinta(true); }
    else if (a === "ouro"){ const o = ouroDe(S.cls) || [0,1]; S.ouro = Array.from({length:o[0]}, () => d(4)).reduce((t,x) => t + x, 0) * o[1]; pinta(true); }
    else if (a === "rolapers"){ const [k,n] = i.split("."), l = PERS[S.bg][k]; let x, g = 0; do { x = l[d(l.length)-1]; } while (S.pers[k].includes(x) && g++ < 50); S.pers[k][+n] = x; pinta(true); }
    else if (a === "rolar"){ S.rol = Array.from({length:6}, () => [d(6),d(6),d(6),d(6)].sort((x,y) => y - x).slice(0,3).reduce((t,x) => t + x, 0)); S.val = {}; pinta(true); }
    else if (a === "sugestao"){
      const sug = STD[S.cls] || STD["Guardião"]; if (!sug) return;
      if (S.metodo === "dados" && !S.rol) acao("rolar");
      const conj = (S.metodo === "dados" ? S.rol.slice() : [15,14,13,12,10,8]).sort((x,y) => y - x);
      AB.map((a,i) => [a, sug[i]]).sort((x,y) => y[1] - x[1]).forEach(([a], i) => S.val[a] = String(conj[i]));
      pinta(true);
    }
  }
  function criar(){
    const c = ficha(), itens = [];
    adicionar(c);
    if (S.modoEq === "ouro") c.coins.po = S.ouro;
    else { itens.push(...itensDaClasse()); if (ANTEC[S.bg]){ itens.push(...ANTEC[S.bg][2].split(", ")); c.coins.po = ANTEC[S.bg][3]; } }
    pegar(c, itens); c.hp = null; adicionar(c, true);
    S = null; fechar();
    document.getElementById("sheet").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }

  function paraSistema(){ el.hidden = true; F.sistemas(); }

  function monta(){
    el = document.createElement("div"); el.className = "cp cp14"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar personagem de D&D 5.0"><header><strong>Criar personagem · D&D 5.0</strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.pick){ if (S[b.dataset.pick] !== b.dataset.v){ muda(b.dataset.pick, b.dataset.v); pinta(true); } }
      else if (b.dataset.sistema) paraSistema();
      else if (b.dataset.ir !== undefined){ S.passo = +b.dataset.ir; pinta(); }
      else if (b.dataset.a) acao(b.dataset.a, b.dataset.i);
    });
    const digitado = t => t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "number");
    el.addEventListener("change", e => {
      const t = e.target, D = t.dataset;
      if (D.met){ S.metodo = D.met; S.val = {}; pinta(true); }
      else if (D.modoeq){ S.modoEq = D.modoeq; pinta(true); }
      else if (D.grupo !== undefined){ S.eq[D.grupo] = +t.value; Object.keys(S.armas).forEach(k => { if (k.startsWith(D.grupo + "_")) delete S.armas[k]; }); pinta(true); }
      else if (D.tab){ const [k,n] = D.tab.split("."); if (t.value !== ""){ S.pers[k][+n] = PERS[S.bg][k][+t.value]; pinta(true); } }
      else if (D.m){
        const [k,n,n2] = D.m.split("."), lista = k === "magia" ? (S.magias[n] = S.magias[n] || []) : k === "mmagia" ? (S.multi[+n].magias[n2] = S.multi[+n].magias[n2] || []) : S[k];
        const i = lista.indexOf(t.value); if (t.checked && i < 0) lista.push(t.value); else if (!t.checked && i >= 0) lista.splice(i,1);
        if (k === "skills") S.esp = S.esp.filter(x => todas().has(x));
        pinta(true);
      }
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
