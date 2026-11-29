/* "Criar personagem" de D&D 5.5: os 5 passos do capítulo 2 do Livro do Jogador 2024.
   Chamado por fichas.js, que passa as funções dele. No fim sai uma ficha comum, editável. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarPersonagem = function(F){
  const {esc, sg, AB, ABN, CLASSES, classSkills, SKILLS, SPECIES24, BG24, ALIGN, SUB24, STD, SUBR24, blank, limitsOf, slotsOf, cdDe, hpMax, ac, adicionar, pegar} = F;
  const MAG = ESCUDO.data.magias["2024"], EQ = ESCUDO.data.equip, CAR = ESCUDO.data.caracteristicas["2024"];
  const SKN = Object.fromEntries(SKILLS.map(s => [s[0], s[1]]));
  // tabela "Visão Geral das Classes": interesse, atributo primário (texto e chaves), complexidade
  const VISAO = {
    "Bárbaro":["Batalha","Força",["for"],"Média"], "Bardo":["Atuação","Carisma",["car"],"Alta"], "Bruxo":["Conhecimento obscuro","Carisma",["car"],"Alta"],
    "Clérigo":["Deuses","Sabedoria",["sab"],"Média"], "Druida":["Natureza","Sabedoria",["sab"],"Alta"], "Feiticeiro":["Poder","Carisma",["car"],"Alta"],
    "Guardião":["Sobrevivência","Destreza e Sabedoria",["des","sab"],"Média"], "Guerreiro":["Armas","Força ou Destreza",["for","des"],"Baixa"],
    "Ladino":["Furtividade","Destreza",["des"],"Baixa"], "Mago":["Livros de magia","Inteligência",["int"],"Média"],
    "Monge":["Combate desarmado","Destreza e Sabedoria",["des","sab"],"Alta"], "Paladino":["Defesa","Força e Carisma",["for","car"],"Média"]};
  Object.assign(VISAO, (ESCUDO.data.xyleff || {}).visao || {});
  const IDIOMAS = ["Linguagem de Sinais Comum","Dracônico","Anão","Élfico","Gigante","Gnômico","Goblin","Pequenino","Orc"];
  const D12 = [0,1,2,2,3,3,4,5,6,7,7,8]; // faces 1 a 12 da tabela de idiomas comuns
  const RAROS = ["Abissal","Celestial","Dialeto Obscuro","Infernal","Primordial","Silvestre","Subcomum"];
  /* idiomas das espécies do Guia do Satomi (os que elas já trazem), para escolher também */
  const SATID = () => [...new Set(Object.entries(ESCUDO.data.satomi || {}).flatMap(([n, r]) => ESCUDO.idiomas ? ESCUDO.idiomas("2024", n + " (" + (r.fonte || "Satomi") + ")", "", []).fixos : []))]
    .filter(x => x && x !== "Comum" && !IDIOMAS.includes(x) && !RAROS.includes(x)).sort((a, b) => a.localeCompare(b, "pt"));
  /* seletor de idioma com grupos: comuns, raros (com o mestre) e os do Guia do Satomi */
  function selIdioma(k, atual, usado){
    const g = (t, l) => l.length ? '<optgroup label="' + t + '">' + l.map(x => op(x, x, atual, usado(x))).join("") + '</optgroup>' : "";
    return '<select data-s="' + k + '">' + op("", "—", atual) + g("Comuns", IDIOMAS) + g("Raros (combine com o mestre)", RAROS) + g("Do Guia do Satomi (combine com o mestre)", SATID()) + '</select>';
  }
  const ALINHA = ["Faz o certo, como a sociedade espera.","Faz o melhor que pode, com as regras mas sem se prender a elas.","Segue a própria consciência, sem ligar para o que esperam.",
    "Age pela lei, tradição ou código pessoal.","Evita tomar partido; faz o que parece melhor na hora.","Segue os impulsos e preza a liberdade acima de tudo.",
    "Toma o que quer dentro de um código de tradição, lealdade ou ordem.","Não se importa com o mal que causa para ter o que quer.","Violência arbitrária, movida por ódio ou sede de sangue."];
  const JEITO = {for:[["Musculoso","Robusto","Protetor","Direto"],["Fraco","Magro","Autoconsciente","Indireto"]], des:[["Ágil","Dinâmico","Inquieto","Equilibrado"],["Atrapalhado","Desajeitado","Hesitante","Instável"]],
    con:[["Energético","Vigoroso","Saudável","Estável"],["Débil","Sensível","Letárgico","Frágil"]], int:[["Decidido","Lógico","Informado","Curioso"],["Inapto","Ilógico","Desinformado","Fútil"]],
    sab:[["Sereno","Atento","Observador","Vigilante"],["Impulsivo","Distraído","Alheio","Ingênuo"]], car:[["Encantador","Imponente","Engraçado","Inspirador"],["Pedante","Carrancudo","Reservado","Indelicado"]]};
  const MORAL = {"Bom":["Compassivo","Prestativo","Honesto","Gentil"],"Mau":["Desonesto","Vingativo","Cruel","Ganancioso"],"Leal":["Cooperativo","Leal","Julgador","Metódico"],
    "Caótico":["Orgulhoso","Impulsivo","Rebelde","Egocêntrico"],"Neutro":["Egoísta","Desinteressado","Lacônico","Pragmático"]};
  const PB = {3:-5,4:-4,5:-3,6:-2,7:-1,8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
  const PASSOS = ["Classe","Origem","Atributos","Alinhamento","Detalhes","Revisão"];
  const TALENTOS = [...new Set(Object.values(BG24).map(b => b[2]))].sort((a,b) => a.localeCompare(b));

  const HV = "Humano Variante (5.0)";   // traços alternativos do Livro do Jogador 2014, pág. do PDF 30
  const TALENTOS14 = ["Adepto Elemental","Adepto Marcial","Alerta","Ambidestro","Atacante Bestial","Atirador Aguçado","Atirador de Magia","Ator","Atleta","Combatente Montado","Conjurador de Guerra","Conjurador de Ritual","Curandeiro","Duelista Defensivo","Especialista em Besta","Especialista em Briga","Explorador de Cavernas","Imobilizador","Iniciado em Magia","Investida Poderosa","Líder Inspirador","Maestria em Arma de Haste","Maestria em Armadura Média","Maestria em Armadura Pesada","Matador de Conjuradores","Mente Afiada","Mestre de Armas","Mestre de Armas Grandes","Mestre de Escudo","Mobilidade","Observador","Perito","Poliglota","Proteção Leve","Proteção Moderada","Proteção Pesada","Resiliente","Resistente","Robusto","Sentinela","Sorrateiro","Sortudo"];
  const humano = () => S.species === "Humano" || S.species === HV;

  const REPETE = ["Habilidoso"];   // pode ser escolhido mais de uma vez (os "Iniciado em Magia" já são um por lista)
  const feats = () => [S.humFeat].concat(S.maisFeats).filter(Boolean);
  const nomeF = v => v.replace(/^(14|24):/, "");

  let S, el;
  const novo = () => ({passo:0, cls:"", lvl:1, multi:[], sub:"", bg:"", species:"", subrace:"", idiomas:["",""], extraLang:"", metodo:"padrao", rol:null, val:{}, modo:"21", mais2:"", mais1:"",
    skills:[], primSk:"", hvUsa:false, hv1:"", hv2:"", humSk:"", humFeat:"", maisFeats:[], elfSk:"", satSk:[], imt:[], imm:[], invoc:[], asi:[], esp:[], eqCls:0, eqBg:0, xeq:[], magias:{}, align:"", jeito:[], name:"", player:"", aparencia:"", historia:""});
  const mod = v => Math.floor((v - 10) / 2);
  const bgAbs = () => BG24[S.bg] ? BG24[S.bg][0].split(" ") : [];
  const bgSk = () => BG24[S.bg] ? BG24[S.bg][1].split(" ") : [];
  const bonus = () => { const b = {}; if (S.modo === "111") bgAbs().forEach(a => b[a] = 1); else { if (bgAbs().includes(S.mais2)) b[S.mais2] = 2; if (bgAbs().includes(S.mais1) && S.mais1 !== S.mais2) b[S.mais1] = 1; } return b; };
  const casa = a => S.species === HV && S.hvUsa && (S.hv1 === a || S.hv2 === a) ? 1 : 0;
  const final = a => S.val[a] ? Math.min(20, +S.val[a] + (bonus()[a] || 0) + casa(a)) : 0;
  /* Aumento no Valor de Atributo ou talento nos níveis de cada classe (4, 8, 12, 16; Guerreiro 6 e 14; Ladino 10; 19 = Dádiva Épica) */
  const TAL24 = () => (((ESCUDO.data.livro || {}).talentos || {})["2024"]) || {};
  const ABPT = {"Força":"for","Destreza":"des","Constituição":"con","Inteligência":"int","Sabedoria":"sab","Carisma":"car"};
  const niveisASI = cls => { const b = (CAR[cls] || {}).base; const l = b ? b.filter(x => /^(Aumento no Valor de Atributo|Dádiva Épica)$/.test(x[1])).map(x => x[0]) : []; return l.length ? l : [4,8,12,16,19]; };
  const asiSlots = () => S.cls ? W.todas(S).flatMap(x => niveisASI(x.cls).filter(n => n <= x.lvl).map(n => ({cls:x.cls, n}))) : [];
  /* atributos que o talento aumenta em 1 (vazio = nenhum) */
  function featAttrs(f){
    const t = (TAL24()[f] || {}).txt || "", m = /Aumente (?:seu|o) valor (?:de )?([^.]*?) em 1/i.exec(t);
    if (m){ const l = Object.keys(ABPT).filter(n => m[1].includes(n)).map(n => ABPT[n]); return l.length ? l : AB.slice(); }
    return /Aumente um valor de atributo à sua escolha em 1/i.test(t) ? AB.slice() : [];
  }
  /* bônus de atributo vindos dessas escolhas (até a escolha "ate", sem ela) */
  function asiBonus(ate){
    const b = {}, add = (a, n) => { if (a) b[a] = (b[a] || 0) + n; };
    (S.asi || []).slice(0, ate === undefined ? asiSlots().length : ate).forEach(x => { if (!x || !x.k) return;
      if (x.k === "+2") add(x.a, 2); else if (x.k === "+1+1"){ add(x.a, 1); if (x.b !== x.a) add(x.b, 1); } else if (featAttrs(x.k).includes(x.a)) add(x.a, 1); });
    return b;
  }
  const comASI = (a, ate) => final(a) + (asiBonus(ate)[a] || 0);
  const asiFeats = () => (S.asi || []).slice(0, asiSlots().length).map(x => x && x.k && x.k[0] !== "+" ? x.k : "").filter(Boolean);
  /* o talento serve? pré-requisitos do livro: nível, atributo 13, treinamento com armadura, conjuração, Estilo de Luta */
  function featOk(f, i, pf){
    const T = TAL24()[f]; if (!T) return false;
    const cat = T.cat || "", tot = W.total(S);
    if (/Dádiva Épica/.test(cat) && tot < 19) return false;
    if (/Estilo de Luta/.test(cat) && !W.todas(S).some(x => ((CAR[x.cls] || {}).base || []).some(y => y[1] === "Estilo de Luta" && y[0] <= x.lvl))) return false;
    const m13 = /,\s*([^,()]*?) 13 ou superior/.exec(cat);
    if (m13 && !Object.keys(ABPT).filter(n => m13[1].includes(n)).some(n => comASI(ABPT[n], i) >= 13)) return false;
    if (/Armadura Leve/.test(cat) && !/leves|todas/.test(pf)) return false;
    if (/Armadura Média/.test(cat) && !/médias|todas/.test(pf)) return false;
    if (/Armadura Pesada/.test(cat) && !/todas/.test(pf)) return false;
    if (/Treinamento com Escudo/.test(cat) && !/escudo/.test(pf)) return false;
    if (/Conjuração|Magia de Pacto/.test(cat) && ![null].concat(W.outras(S)).some(x => magiaInfo(x))) return false;
    const ja = [BG24[S.bg] ? BG24[S.bg][2] : ""].concat(humano() ? feats().map(nomeF) : [], (S.asi || []).slice(0, i).map(x => x && x.k));
    return !(ja.includes(f) && !/Repetível/.test(T.txt || ""));
  }
  const gastos = () => AB.reduce((t,a) => t + (PB[S.val[a]] || 0), 0);
  const elfOps = ["inu","per","sob"];
  const MC = ESCUDO.multi, W = MC.wiz;
  // multiclasse: Bardo, Guardião e Ladino dão uma perícia (o Bardo, qualquer uma)
  const daSk = x => ["Bardo","Guardião","Ladino"].includes(x.cls);
  const skOps = x => x.cls === "Bardo" ? SKILLS.map(s => s[0]) : classSkills(x.cls, "2024");
  // Bárbaro 3+ (também como classe extra): Conhecimento Primordial, mais uma perícia da lista de Bárbaro do nível 1
  const temPrim = () => W.todas(S).some(x => x.cls === "Bárbaro" && x.lvl >= 3);
  /* perícias das espécies do Guia do Satomi: as fixas entram sozinhas; "à sua escolha" vira seletor.
     Se uma fixa repete uma do antecedente, ganha uma escolha no lugar dela. */
  const SKRE = new RegExp(SKILLS.map(x => x[1]).concat(["Adestrar Animais"]).join("|"), "gi");
  const skNome = n => { n = n.toLowerCase() === "adestrar animais" ? "lidar com animais" : n.toLowerCase(); const x = SKILLS.find(y => y[1].toLowerCase() === n); return x && x[0]; };
  function satomiSk(){
    const g = /^(.*) \((?:Satomi|Xyleff)\)$/.exec(S.species || ""), r = g && (ESCUDO.data.satomi || {})[g[1]], o = {fixas:[], esc:[]};
    if (!r) return o;
    r.tr.forEach(t => String(t[1]).split(/(?<=\.)\s+/).forEach(f => {
      if (!/proficiência/i.test(f) || /dobrad/i.test(f)) return;
      const l = [...new Set((f.match(SKRE) || []).map(skNome).filter(Boolean))], m = /proficiência em (uma|duas) (?:destas |dessas )?perícias?/i.exec(f);
      if (m) for (let i = m[1].toLowerCase() === "duas" ? 2 : 1; i--;) o.esc.push({ops:l.length ? l : null, rot:l.length ? "Uma entre " + l.map(k => SKN[k]).join(", ") : "Perícia à sua escolha"});
      else if (/ ou /.test(f) && /à sua escolha/i.test(f) && l.length > 1) o.esc.push({ops:l, rot:l.map(k => SKN[k]).join(" ou ")});
      else l.forEach(k => { if (!o.fixas.includes(k)) o.fixas.push(k); });
    }));
    o.fixas.filter(k => bgSk().includes(k)).forEach(k => o.esc.push({ops:null, rot:"No lugar de " + SKN[k] + " (já vem do antecedente)"}));
    return o;
  }
  const jaTem = menos => new Set(bgSk().concat(satomiSk().fixas, (S.satSk || []).filter((x,i) => menos !== "sat" + i), menos === "cls" ? [] : S.skills, menos === "hum" ? [] : [S.humSk], menos === "elf" ? [] : [S.elfSk], menos === "prim" || !temPrim() ? [] : [S.primSk],
    W.outras(S).map((x,i) => daSk(x) && menos !== "mc" + i ? x.skill : "")).filter(Boolean));
  const nSk = () => (CLASSES[S.cls] || {}).n || 0;
  const espDe = x => x.cls === "Ladino" ? (x.lvl >= 6 ? 4 : 2) : x.cls === "Bardo" && x.lvl >= 2 ? (x.lvl >= 9 ? 4 : 2) : 0;
  const nEsp = () => W.todas(S).reduce((t,x) => t + espDe(x), 0);
  const temCls = n => W.todas(S).some(x => x.cls === n);

  /* círculo de cada magia (pelas listas de classe) */
  const CIRC = {}; Object.values(MAG).forEach(l => (l || []).forEach((arr, n) => (arr || []).forEach(v => { if (!(v in CIRC)) CIRC[v] = n; })));
  /* magias sempre preparadas da subclasse, até o nível de cada classe (só a tabela única; variantes ficam na ficha) */
  function magiasSub(){
    const out = {};
    W.todas(S).forEach(x => {
      if (!x.sub || x.lvl < MC.subMin("2024", x.cls)) return;
      const t = (((ESCUDO.data.subMagias || {})["2024"] || {})[x.sub] || []).filter(v => !v[0]);
      t.forEach(v => v[1].forEach(([n, l]) => { if (+n <= x.lvl) l.split(", ").forEach(m => { const c = CIRC[m]; if (c !== undefined && !(out[c] || []).includes(m)) (out[c] = out[c] || []).push(m); }); }));
    });
    return out;
  }
  /* talento Iniciado em Magia (do antecedente ou do Humano): qual lista */
  const iniciado = () => { const f = [BG24[S.bg] ? BG24[S.bg][2] : ""].concat(humano() ? feats().map(nomeF) : []).find(v => /^Iniciado em Magia \(/.test(v || "")); const m = f && /\(([^)]+)\)/.exec(f); return m && MAG[m[1]] ? m[1] : ""; };
  /* Invocações Místicas do Bruxo (5.5): [nome, nível mínimo de Bruxo, pré-requisito] */
  const INV = [["Armadura de Sombras",1],["Explosão Agonizante",2],["Explosão Repulsiva",2],["Investimento do Mestre da Corrente",5,"Pacto da Corrente"],["Lamento das Sepulturas",7],
    ["Lâmina Devoradora",12,"Lâmina Sedenta"],["Lâmina Sedenta",5,"Pacto da Lâmina"],["Lança Mística",2],["Lições dos Grandes Antigos",2],["Máscara das Muitas Faces",2],["Mente Mística",1],
    ["Mestre das Infindáveis Formas",5],["Olhar de Duas Mentes",5],["Pacto da Corrente",1],["Pacto da Lâmina",1],["Pacto do Tomo",1],["Passo Ascendente",5],["Presente das Profundezas",5],
    ["Presente dos Protetores",9,"Pacto do Tomo"],["Punição Mística",5,"Pacto da Lâmina"],["Salto Sobrenatural",2],["Sorvedouro de Vida",9,"Pacto da Lâmina"],["Uno com as Sombras",5],
    ["Vigor Ínfero",2],["Visão da Bruxa",15],["Visão Diabólica",2],["Visões de Reinos Distantes",9],["Visões Nebulosas",2]];
  const NINV = [1,3,3,3,5,5,6,6,7,7,7,8,8,8,9,9,9,10,10,10];
  const bruxoLv = () => S.cls ? (W.todas(S).find(x => x.cls === "Bruxo") || {}).lvl || 0 : 0;
  const invocOk = () => { const bl = bruxoLv(); let l = (S.invoc || []).filter(v => { const d = INV.find(x => x[0] === v); return d && d[1] <= bl; }); l = l.filter(v => { const d = INV.find(x => x[0] === v); return !d[2] || l.includes(d[2]); }); return bl ? l.slice(0, NINV[bl - 1]) : []; };
  /* ficha montada com as escolhas até agora (serve para cálculos e para a criação) */
  function ficha(){
    const c = blank("2024"), b = bonus();
    Object.assign(c, {invCar:S.invCar || "int", cls:S.cls, lvl:S.lvl, sub:S.lvl >= 3 ? S.sub : "", bg:S.bg, species:S.species, subrace:S.subrace, align:S.align, name:S.name.trim() || "Novo personagem", player:S.player.trim()});
    const ab = asiBonus(); AB.forEach(a => c.base[a] = Math.min(20 - (b[a] || 0), (+S.val[a] || 8) + (ab[a] || 0))); c.bgasi = Object.assign({}, b);
    jaTem().forEach(k => c.skills[k] = 1); S.esp.forEach(k => { if (c.skills[k]) c.skills[k] = 2; });
    const base = BG24[S.bg] ? BG24[S.bg][2] : "", escolhidos = humano() ? feats() : [];
    const atuais = escolhidos.filter(v => !v.startsWith("14:")).map(nomeF), antigos = escolhidos.filter(v => v.startsWith("14:")).map(nomeF);
    const doNivel = asiFeats();
    if (atuais.length || doNivel.length) c.feat = [base].concat(atuais, doNivel).filter(Boolean).join(" + ");
    if (S.species === HV){
      const notas = antigos.map(t => "Talento do Humano Variante (Livro do Jogador 2014): " + t + ". Aplique os efeitos à mão.");
      AB.forEach(a => c.base[a] += casa(a));
      if (S.hvUsa) notas.push("Atributos base já incluem +1 em " + [S.hv1, S.hv2].filter(Boolean).map(a => ABN[a]).join(" e ") + " (Humano Variante, regra da casa).");
      c.feats = notas.join("\n");
    }
    const ids = [...new Set(["Comum"].concat(ESCUDO.idiomas ? ESCUDO.idiomas("2024", S.species, "", []).fixos : [], S.idiomas.filter(Boolean)))];
    if (temCls("Druida")) ids.push("Druídico");
    if (temCls("Ladino")) { ids.push("Gíria dos Ladrões"); if (S.extraLang) ids.push(S.extraLang); }
    c.langs = ids.join(", ");
    c.traits = [S.jeito.join(", "), S.aparencia.trim()].filter(Boolean).join("\n");
    c.lore = S.historia.trim();
    const mg = {}, im = iniciado(), imt = im ? (S.imt || []).filter(v => MAG[im][0].includes(v)).slice(0, 2) : [], imm = im ? (S.imm || []).filter(v => (MAG[im][1] || []).includes(v)).slice(0, 1) : [];
    const notas2 = [];
    if (im && (imt.length || imm.length)) notas2.push("Iniciado em Magia (" + im + "): truques " + (imt.join(", ") || "—") + "; " + (imm[0] || "—") + " sempre preparada, 1× por descanso longo sem gastar espaço.");
    const inv = invocOk(); if (inv.length) notas2.push("Invocações Místicas: " + inv.join(", ") + ".");
    if (notas2.length) c.feats = [c.feats, notas2.join("\n")].filter(Boolean).join("\n");
    [S.magias].concat(W.outras(S).map(x => x.magias), [magiasSub(), {0:imt, 1:imm}]).forEach(m => Object.entries(m).forEach(([n,l]) => mg[n] = [...new Set((mg[n] || []).concat(l))]));
    Object.entries(mg).forEach(([n,l]) => { if (l.length) c.spells[n] = l.join("\n"); });
    return W.ficha(c, S, () => 3);
  }
  /* limites de magia de uma das classes (x = classe extra; sem x, a 1ª): truques, magias e maior círculo */
  function magiaInfo(x){
    if (!S.cls) return null;
    const alvo = x || {cls:S.cls, lvl:S.lvl, sub:S.lvl >= 3 ? S.sub : ""};
    const c = MC.vista(ficha(), alvo), d = cdDe(c); if (!d.cast) return null;
    const l = limitsOf(c), sl = slotsOf(c), lista = MAG[d.list || alvo.cls]; if (!l || !sl || !lista) return null;
    const maior = sl.pact ? sl.lv : sl.row.length;
    return {truques: l.truques, magias: l.grimorio ? 6 + 2 * (alvo.lvl - 1) : l.magias, grimorio: l.grimorio, nome: l.nome, maior, lista};
  }
  function blocoMagias(i){
    const x = i < 0 ? null : S.multi[i], m = magiaInfo(x); if (!m) return "";
    const guard = x ? x.magias : S.magias, id = x ? "mm" + i : "mg", chave = x ? "mmagia." + i + "." : "magia.";
    let h = '<h3>Magias' + (W.outras(S).length ? " de " + esc(x ? x.cls : S.cls) : "") + '</h3>';
    for (let n = 0; n <= m.maior; n++){
      if (!m.lista[n] || (n === 0 && !m.truques)) continue;
      const sel = guard[n] || [], total = Object.entries(guard).reduce((t,[k,l]) => t + (+k > 0 ? l.length : 0), 0);
      const cheio = n === 0 ? sel.length >= m.truques : total >= m.magias;
      h += '<details data-d="' + id + n + '"' + (S.abertos[id + n] ? " open" : "") + '><summary>' + (n === 0 ? "Truques (" + sel.length + "/" + m.truques + ")" : n + "º círculo (" + sel.length + " escolhidas · " + total + "/" + m.magias + (m.grimorio ? " no livro de magias" : " " + m.nome) + ")") + '</summary><div class="cp-marcas">' +
        m.lista[n].map(v => marca(chave + n, v, v, sel.includes(v), !sel.includes(v) && cheio)).join("") + '</div></details>';
    }
    return h + '<p class="cp-dica">Dá para deixar para depois: a ficha tem as mesmas listas.' + (m.grimorio ? " Do livro de magias você prepara só parte: veja o número na ficha." : "") + '</p>';
  }

  /* o que falta para sair de cada passo */
  function falta(p){
    const f = [];
    if (p === 0){ if (!S.cls) f.push("escolha uma classe"); else if (S.lvl >= 3 && !S.sub) f.push("escolha a subclasse");
      W.outras(S).forEach(x => { if (x.lvl >= 3 && !x.sub) f.push("escolha a subclasse de " + x.cls); }); }
    if (p === 1){ if (!S.bg) f.push("escolha um antecedente"); if (!S.species) f.push("escolha uma espécie");
      if ((SUBR24[S.species] || []).length && !S.subrace) f.push("escolha a linhagem");
      if (S.idiomas.filter(Boolean).length < 2) f.push("escolha dois idiomas");
      if (humano() && (!S.humSk || !S.humFeat)) f.push("escolha a perícia e o talento de Humano"); }
    if (p === 2){
      if (AB.some(a => !S.val[a])) f.push("preencha os seis atributos");
      else if (S.metodo === "pontos" && gastos() > 27) f.push("os pontos passaram de 27");
      if (S.modo === "21" && (!bgAbs().includes(S.mais2) || !bgAbs().includes(S.mais1) || S.mais1 === S.mais2)) f.push("distribua o +2 e o +1 do antecedente");
      if (S.species === HV && S.hvUsa && (!S.hv1 || !S.hv2)) f.push("escolha os dois +1 do Humano Variante");
      if (AB.some(a => S.val[a] && +S.val[a] + (bonus()[a] || 0) + casa(a) > 20)) f.push("nenhum aumento pode passar de 20");
    }
    if (p === 3 && !S.align) f.push("escolha um alinhamento");
    if (p === 4){
      if (S.skills.length < nSk()) f.push("escolha " + nSk() + " perícias da classe");
      if (S.species === "Elfo" && !S.elfSk) f.push("escolha a perícia de Elfo");
      if (satomiSk().esc.some((x,i) => !(S.satSk || [])[i])) f.push("escolha as perícias da espécie");
      if (temPrim() && !S.primSk) f.push("escolha a perícia do Conhecimento Primordial");
      W.outras(S).forEach(x => { if (daSk(x) && !x.skill) f.push("escolha a perícia de " + x.cls + " (multiclasse)"); });
      if (S.esp.length < nEsp()) f.push("escolha " + nEsp() + " especializações");
      if (!S.name.trim()) f.push("dê um nome ao personagem");
    }
    return f;
  }

  /* ---------- telas ---------- */
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (v === atual ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, lista, atual, vazio) => '<select data-s="' + k + '">' + op("", vazio || "—", atual) + lista.map(x => Array.isArray(x) ? op(x[0], x[1], atual, x[2]) : op(x, x, atual)).join("") + '</select>';
  const campo = (t, h) => '<label>' + t + h + '</label>';
  const cartao = (k, v, titulo, sub, extra) => '<button type="button" class="cp-card' + (S[k] === v ? " on" : "") + '" data-pick="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (S[k] === v) + '"><b>' + esc(titulo) + '</b><span>' + sub + '</span>' + (extra ? '<small>' + extra + '</small>' : "") + '</button>';
  const marca = (k, v, t, on, off) => '<label class="cp-chk"><input type="checkbox" data-m="' + k + '" value="' + esc(v) + '"' + (on ? " checked" : "") + (off ? " disabled" : "") + '> ' + esc(t) + '</label>';

  function tClasse(){
    let h = '<p>Todo aventureiro pertence a uma classe: a vocação, os talentos especiais e as táticas dele.</p><div class="cp-cards">' +
      Object.entries(VISAO).map(([n,v]) => cartao("cls", n, n, esc(v[0]) + " · " + esc(v[1]), "Complexidade " + v[3].toLowerCase() + " · d" + CLASSES[n].hd)).join("") + '</div>';
    h += '<div class="cp-row">' + campo("Nível", '<input type="number" min="1" max="20" data-s="lvl" value="' + S.lvl + '">') +
      (S.lvl >= 3 && S.cls ? campo("Subclasse", selecao("sub", SUB24[S.cls] || [], S.sub)) : "") + '</div><p class="cp-dica">O normal é começar no nível 1. Fale com o seu Mestre antes de começar mais alto.</p>';
    if (W.todas(S).some(x => x.cls === "Invocador")) h += '<div class="cp-row"><label>Conjuração do Invocador<select data-s="invCar">' + [["int","Inteligência (lista de Mago)"],["car","Carisma (lista de Feiticeiro)"]].map(([v,t]) => '<option value="' + v + '"' + ((S.invCar || "int") === v ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label></div>';
    h += W.html(S, {classes: Object.keys(VISAO), subs: n => SUB24[n] || [], subMin: () => 3});
    if (W.outras(S).length) h += '<p class="cp-dica">Multiclasse pede 13 no atributo principal de todas as classes (' + esc(W.pedidos(S)) + '). Você escolhe os atributos no passo 4.</p>';
    return h;
  }
  /* Humano: perícia à escolha (Hábil) e talento de origem (Versátil), com talentos a mais se o Mestre liberar */
  function tHumano(){
    if (!humano()) return "";
    if (!S.bg) return '<p class="cp-dica">Escolha o antecedente para ver a perícia e o talento do Humano.</p>';
    const hv = S.species === HV, lista = (k, atual) => {
      const usados = new Set([BG24[S.bg][2]].concat(feats().filter(v => v !== atual).map(nomeF)));
      const um = (pre, t) => op(pre + t, t, atual, usados.has(t) && !REPETE.includes(t));
      const origem = TALENTOS.map(t => um("24:", t)).join("");
      return '<select data-s="' + k + '">' + op("", "—", atual) + (hv ? '<optgroup label="Talentos do Livro do Jogador 2014">' + TALENTOS14.map(t => um("14:", t)).join("") + '</optgroup><optgroup label="Talentos de origem 2024">' + origem + '</optgroup>' : origem) + '</select>';
    };
    return '<h3>' + esc(S.species) + ': suas escolhas</h3><div class="cp-row">' +
      campo((hv ? "Perícia" : "Hábil: uma perícia") + " à sua escolha", selecao("humSk", SKILLS.map(x => [x[0], x[1], jaTem("hum").has(x[0])]), S.humSk)) +
      campo(hv ? "Talento à sua escolha" : "Versátil: um talento de origem", lista("humFeat", S.humFeat)) + '</div>' +
      S.maisFeats.map((v,i) => '<div class="cp-row">' + campo("Talento a mais", lista("maisFeats." + i, v)) + '<button type="button" data-a="tiratalento" data-i="' + i + '">Tirar</button></div>').join("") +
      '<div class="cp-row"><button type="button" data-a="maistalento">+ Adicionar outro talento</button></div>' +
      '<p class="cp-dica">Do antecedente você já ganha o talento ' + esc(BG24[S.bg][2]) + '. A espécie dá um talento; os que passarem disso são para quando o Mestre liberar.' + (hv ? "" : " O livro recomenda Habilidoso.") + '</p>';
  }

  function tOrigem(){
    const prim = (VISAO[S.cls] || [0,0,[]])[2];
    const bgs = Object.entries(BG24).map(([n,b]) => ({n, b, bom: b[0].split(" ").some(a => prim.includes(a))})).sort((x,y) => y.bom - x.bom || x.n.localeCompare(y.n));
    let h = '<h3>Antecedente</h3><p>O lugar e a ocupação mais marcantes antes das aventuras. ★ favorece o atributo principal da sua classe.</p><div class="cp-cards">' +
      bgs.map(({n,b,bom}) => cartao("bg", n, (bom ? "★ " : "") + n, b[0].split(" ").map(a => ABN[a]).join(", "), esc(b[1].split(" ").map(k => SKN[k]).join(" e ")) + " · talento " + esc(b[2]))).join("") + '</div>';
    const sp = Object.keys(SPECIES24);
    h += '<h3>Espécie</h3><div class="cp-row">' + campo("Espécie", '<select data-s="species">' + op("", "—", S.species) + sp.filter(x => !/\(Satomi\)$/.test(x)).concat(HV).map(x => op(x,x,S.species)).join("") +
      (sp.some(x => /\(Satomi\)$/.test(x)) ? '<optgroup label="Guia do Satomi (fora do Livro do Jogador)">' + sp.filter(x => /\(Satomi\)$/.test(x)).sort().map(x => op(x,x,S.species)).join("") + '</optgroup>' : "") + '</select>') +
      ((SUBR24[S.species] || []).length ? campo("Linhagem", selecao("subrace", SUBR24[S.species].map(x => x[0]), S.subrace)) : "") + '</div>' +
      (S.species === HV ? '<p class="cp-dica">Opção do Livro do Jogador 2014 (não está no 5.5): uma perícia e um talento à sua escolha, escolhidos no passo 5. Deslocamento: 9 m. Combine com o seu Mestre.</p>' :
      S.species ? '<p class="cp-dica">Deslocamento: ' + String(SPECIES24[S.species]).replace(".", ",") + ' m. Os traços da espécie estão no capítulo 4 do livro.</p>' : "");
    h += tHumano();
    h += '<h3>Idiomas</h3><p>Você sabe ' + esc((ESCUDO.idiomas ? ESCUDO.idiomas("2024", S.species, "", []).fixos : ["Comum"]).join(", ")) + ' e mais dois idiomas comuns.</p><div class="cp-row">' +
      [0,1].map(i => { const fx = ESCUDO.idiomas ? ESCUDO.idiomas("2024", S.species, "", []).fixos : ["Comum"]; return campo("Idioma " + (i+1), selIdioma("idiomas." + i, S.idiomas[i], x => S.idiomas[1-i] === x || fx.includes(x))); }).join("") +
      '<button type="button" data-a="rolaridiomas">Sortear (1d12)</button></div>' +
      (S.cls === "Ladino" ? '<div class="cp-row">' + campo("Idioma extra do Ladino", selecao("extraLang", IDIOMAS.concat("Abissal","Celestial","Dialeto Obscuro","Druídico","Infernal","Primordial","Silvestre","Subcomum").filter(x => !S.idiomas.includes(x)), S.extraLang)) + '</div>' : "") +
      '<details><summary>Perguntas para imaginar o passado</summary><ul><li>Quem criou você?</li><li>Quem foi seu amigo mais querido na infância?</li><li>Você cresceu com um animal de estimação?</li><li>Você se apaixonou? Por quem?</li><li>Pertenceu a alguma guilda, religião ou organização? Ainda é membro?</li><li>O que no seu passado levou você a se aventurar?</li></ul></details>';
    return h;
  }
  function tAtributos(){
    const metodos = [["padrao","Conjunto padrão (15, 14, 13, 12, 10, 8)"],["dados","Rolar 4d6, somar os 3 maiores"],["pontos","Custo de pontos (27)"]];
    let h = '<div class="cp-row">' + metodos.map(([v,t]) => '<label class="cp-chk"><input type="radio" name="cp-met" data-met="' + v + '"' + (S.metodo === v ? " checked" : "") + '> ' + t + '</label>').join("") + '</div><div class="cp-row">';
    if (S.metodo !== "pontos") h += '<button type="button" data-a="sugestao">' + (S.metodo === "padrao" ? "Usar a sugestão do livro para " + esc(S.cls) : "Distribuir seguindo a sugestão do " + esc(S.cls)) + '</button>';
    if (S.metodo === "dados") h += '<button type="button" data-a="rolar">' + (S.rol ? "Rolar de novo" : "Rolar os dados") + '</button>' + (S.rol ? '<span class="cp-dica">Resultados: <b>' + S.rol.join(", ") + '</b></span>' : "");
    if (S.metodo === "pontos") h += '<span class="cp-dica">Gastos: <b>' + gastos() + ' de 27</b></span>';
    h += '</div>';
    const conj = S.metodo === "padrao" ? [15,14,13,12,10,8] : S.rol || [];
    const prim = (VISAO[S.cls] || [0,0,[]])[2], b = bonus();
    h += '<div class="cp-atr">' + AB.map(a => {
      let ctl;
      if (S.metodo === "pontos") ctl = selecao("val." + a, Object.keys(PB).map(v => [v, v + " (custo " + PB[v] + ")"]), String(S.val[a] || ""));
      else {
        const livres = conj.slice(); AB.forEach(o => { if (o !== a && S.val[o]){ const i = livres.indexOf(+S.val[o]); if (i >= 0) livres.splice(i,1); } });
        ctl = selecao("val." + a, [...new Set(livres)].sort((x,y) => y - x).map(v => [String(v), String(v)]), String(S.val[a] || ""));
      }
      return '<div><b>' + ABN[a] + (prim.includes(a) ? " ★" : "") + '</b>' + ctl + '<em>' + (S.val[a] ? final(a) + ' (' + sg(mod(final(a))) + ')' : "—") + '</em>' + (b[a] ? '<small>+' + b[a] + ' do antecedente</small>' : "") + '</div>';
    }).join("") + '</div>';
    const abs = bgAbs();
    h += '<h3>Aumentos do antecedente (' + esc(S.bg) + ')</h3><div class="cp-row"><label class="cp-chk"><input type="radio" name="cp-modo" data-modo="21"' + (S.modo === "21" ? " checked" : "") + '> +2 em um e +1 em outro</label><label class="cp-chk"><input type="radio" name="cp-modo" data-modo="111"' + (S.modo === "111" ? " checked" : "") + '> +1 nos três (' + abs.map(a => ABN[a]).join(", ") + ')</label></div>';
    if (S.modo === "21") h += '<div class="cp-row">' + campo("+2 em", selecao("mais2", abs.map(a => [a, ABN[a]]), S.mais2)) + campo("+1 em", selecao("mais1", abs.map(a => [a, ABN[a], a === S.mais2]), S.mais1)) + '</div>';
    if (S.species === HV){
      h += '<h3>Humano Variante</h3><p class="cp-dica">Na 5.0 ele dá +1 em dois atributos. O Livro do Jogador 2024 manda ignorar os aumentos de espécies de livros antigos; marque só se a sua mesa quiser somar mesmo assim.</p><label class="cp-chk"><input type="checkbox" data-hv="1"' + (S.hvUsa ? " checked" : "") + '> Somar os dois +1 (regra da casa)</label>';
      if (S.hvUsa) h += '<div class="cp-row">' + [["hv1","hv2"],["hv2","hv1"]].map(([k,o], i) => campo((i+1) + "º +1 em", selecao(k, AB.map(a => [a, ABN[a], a === S[o]]), S[k]))).join("") + '</div>';
    }
    const av = W.outras(S).length && AB.every(a => S.val[a]) ? MC.notasDnd(ficha(), a => final(a)).filter(n => n[1]) : [];
    h += av.map(n => '<p class="cp-falta">' + esc(n[0]) + '</p>').join("");
    return h + blocoASI();
  }
  function tAlinhamento(){
    return '<p>A bússola moral do personagem. (No livro, "Leal" aparece como "Ordeiro".) O D&D presume que personagens de jogadores não são maus: fale com o Mestre antes.</p><div class="cp-cards tres">' +
      ALIGN.map((a,i) => cartao("align", a, a, ALINHA[i])).join("") + '</div>';
  }
  function tDetalhes(){
    const fixas = bgSk();
    let h = '<h3>Perícias da classe: escolha ' + nSk() + ' (' + S.skills.length + '/' + nSk() + ')</h3><p class="cp-dica">Do antecedente você já tem: ' + fixas.map(k => SKN[k]).join(" e ") + '.</p><div class="cp-marcas">' +
      classSkills(S.cls, "2024").map(k => { const on = S.skills.includes(k), tem = jaTem("cls").has(k); return marca("skills", k, SKN[k], on, tem || (!on && S.skills.length >= nSk())); }).join("") + '</div>';
    if (S.species === "Elfo") h += '<h3>Elfo: Sentidos Aguçados</h3><div class="cp-row">' + campo("Perícia", selecao("elfSk", elfOps.map(k => [k, SKN[k], jaTem("elf").has(k)]), S.elfSk)) + '</div>';
    const sat = satomiSk(); S.satSk = S.satSk || [];
    if (sat.fixas.length || sat.esc.length) h += '<h3>' + esc(S.species) + ': perícias da espécie</h3>' + (sat.fixas.length ? '<p class="cp-dica">Já vêm com a espécie: ' + sat.fixas.map(k => SKN[k]).join(", ") + '.</p>' : "") +
      (sat.esc.length ? '<div class="cp-row">' + sat.esc.map((x,i) => campo(esc(x.rot), selecao("satSk." + i, (x.ops || SKILLS.map(y => y[0])).map(k => [k, SKN[k], k !== S.satSk[i] && jaTem("sat" + i).has(k)]), S.satSk[i] || ""))).join("") + '</div>' : "");
    if (temPrim()) h += '<h3>Bárbaro: Conhecimento Primordial</h3><p class="cp-dica">No 3º nível de Bárbaro você ganha mais uma perícia da lista de Bárbaro do nível 1.</p><div class="cp-row">' + campo("Perícia", selecao("primSk", classSkills("Bárbaro", "2024").map(k => [k, SKN[k], k !== S.primSk && jaTem("prim").has(k)]), S.primSk)) + '</div>';
    W.outras(S).forEach((x,i) => { if (daSk(x)) h += '<h3>Multiclasse de ' + esc(x.cls) + ': uma perícia</h3><div class="cp-row">' + campo("Perícia", selecao("multi." + i + ".skill", skOps(x).map(k => [k, SKN[k], k !== x.skill && jaTem("mc" + i).has(k)]), x.skill)) + '</div>'; });
    if (nEsp()) h += '<h3>Especialização: escolha ' + nEsp() + ' (' + S.esp.length + '/' + nEsp() + ')</h3><div class="cp-marcas">' +
      [...jaTem()].map(k => marca("esp", k, SKN[k], S.esp.includes(k), !S.esp.includes(k) && S.esp.length >= nEsp())).join("") + '</div>';
    const eq = (k, lista) => lista.map((t,i) => '<label class="cp-chk cp-eq"><input type="radio" name="' + k + '" data-eq="' + k + '" value="' + i + '"' + (S[k] === i ? " checked" : "") + '> <b>' + "ABC"[i] + '</b> ' + esc(t) + '</label>').join("");
    h += '<h3>Equipamento inicial da classe</h3>' + (xyEq(S.cls) ? xyEqHTML() : eq("eqCls", EQ.c24[S.cls] || [])) + '<h3>Equipamento do antecedente</h3>' + eq("eqBg", EQ.b24[S.bg] || []);
    h += [-1].concat(W.outras(S).map((x,i) => i)).map(blocoMagias).join("");
    const ms = magiasSub(), msL = Object.keys(ms).sort().map(n => (+n ? n + "º" : "truques") + ": " + ms[n].join(", "));
    if (msL.length) h += '<h3>Magias da subclasse (sempre preparadas)</h3><p class="cp-dica">Entram sozinhas na ficha e não contam no limite. ' + esc(msL.join(" · ")) + '</p>';
    const im = iniciado();
    if (im){ S.imt = S.imt || []; S.imm = S.imm || [];
      const bloco = (k, n, lim, tit) => '<details data-d="' + k + '"' + (S.abertos[k] ? " open" : "") + '><summary>' + tit + ' (' + S[k].length + '/' + lim + ')</summary><div class="cp-marcas">' + (MAG[im][n] || []).map(v => marca(k, v, v, S[k].includes(v), !S[k].includes(v) && S[k].length >= lim)).join("") + '</div></details>';
      h += '<h3>Iniciado em Magia (' + esc(im) + ')</h3><p class="cp-dica">Dois truques e uma magia de 1º círculo da lista de ' + esc(im) + '. A de 1º círculo fica sempre preparada e sai uma vez por descanso longo sem gastar espaço.</p>' + bloco("imt", 0, 2, "Truques") + bloco("imm", 1, 1, "1º círculo");
    }
    const bl = bruxoLv();
    if (bl){ S.invoc = invocOk(); const n = NINV[bl - 1];
      h += '<h3>Invocações Místicas (' + S.invoc.length + '/' + n + ')</h3><p class="cp-dica">Bruxo ' + bl + ': ' + n + (n > 1 ? " invocações" : " invocação") + '. O texto de cada uma está nas características do Bruxo, na ficha.</p><div class="cp-marcas">' +
        INV.filter(x => x[1] <= bl).map(x => { const on = S.invoc.includes(x[0]), falta = x[2] && !S.invoc.includes(x[2]); return marca("invoc", x[0], x[0] + (x[2] ? " (precisa de " + x[2] + ")" : ""), on, !on && (falta || S.invoc.length >= n)); }).join("") + '</div>';
    }
    const palavras = [];
    const ordem = AB.slice().sort((a,b) => final(b) - final(a));
    [[ordem[0],0],[ordem[1],0],[ordem[5],1]].forEach(([a,i]) => palavras.push([ABN[a] + (i ? " baixa" : " alta"), JEITO[a][i]]));
    S.align.split(" e ").forEach(p => { const k = p.trim(); if (MORAL[k]) palavras.push([k, MORAL[k]]); });
    h += '<h3>Aparência e personalidade</h3><p class="cp-dica">Sugestões do livro, a partir dos seus atributos e do alinhamento. Marque as que combinam.</p>' +
      palavras.map(([t,l]) => '<div class="cp-marcas"><span class="cp-rot">' + t + ':</span>' + l.map(x => marca("jeito", x, x, S.jeito.includes(x))).join("") + '</div>').join("") +
      '<label class="cp-bloco">Aparência (e o que mais quiser)<textarea rows="3" data-s="aparencia">' + esc(S.aparencia) + '</textarea></label>' +
      '<label class="cp-bloco">História <small>(Qual é o seu maior medo? Quem mais importa para você? O que você busca nas aventuras?)</small><textarea rows="4" data-s="historia">' + esc(S.historia) + '</textarea></label>' +
      '<h3>Nome</h3><div class="cp-row">' + campo("Nome do personagem", '<input data-s="name" value="' + esc(S.name) + '">') + campo("Jogador", '<input data-s="player" value="' + esc(S.player) + '">') + '</div>';
    return h;
  }
  function tRevisao(){
    const c = ficha(), pend = [0,1,2,3,4].flatMap(falta);
    const carac = W.todas(S).flatMap(y => ((CAR[y.cls] || {}).base || []).filter(x => x[0] <= y.lvl).map(x => x[1] + (W.outras(S).length ? " (" + y.cls + ")" : "")));
    const avisos = MC.notasDnd(c, a => final(a)).filter(n => n[1]).map(n => '<p class="cp-falta">' + esc(n[0]) + '</p>').join("");
    const lin = (t,v) => '<div><dt>' + t + '</dt><dd>' + esc(v || "—") + '</dd></div>';
    return (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + avisos + '<dl class="cp-res">' +
      lin("Nome", c.name) + lin("Classe", MC.tem(c) ? MC.classeSub(c) : S.cls + " " + S.lvl + (c.sub ? " · " + c.sub : "")) + lin("Antecedente", S.bg) + lin("Espécie", [S.species, S.subrace].filter(Boolean).join(", ")) +
      lin("Alinhamento", S.align) + lin("Idiomas", c.langs) + lin("Atributos", AB.map(a => ABN[a].slice(0,3) + " " + comASI(a) + " (" + sg(mod(comASI(a))) + ")").join(" · ")) +
      lin("Pontos de Vida", String(hpMax(c))) + lin("Iniciativa", sg(mod(comASI("des")) + (String(c.feat || (BG24[S.bg] || [])[2] || "").split(/\s*\+\s*/).includes("Alerta") ? 2 + Math.floor((W.total(S) - 1) / 4) : 0))) + lin("Perícias", [...jaTem()].map(k => SKN[k] + (S.esp.includes(k) ? " (especialista)" : "")).join(", ")) +
      lin("Magias", Object.values(S.magias).flat().join(", ")) + '</dl>' +
      '<p class="cp-dica">A Classe de Armadura e os ataques são calculados na ficha, com o equipamento escolhido.</p>' +
      '<h3>Escolhas para fazer com o livro</h3><p>Confira no capítulo 3 se alguma destas características pede uma escolha (estilo de luta, maestria em arma, ordem, invocações etc.):</p><p><b>' + esc(carac.join(", ")) + '</b></p>' +
      '<p class="cp-dica">Confira também os traços da espécie, as escolhas do talento de origem e as proficiências com ferramentas.</p>';
  }

  function pinta(manterRolagem){
    const corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, p = S.passo;
    el.querySelector(".cp-passos").innerHTML = '<li class="feito"><button type="button" data-sistema="1">1. Sistema</button></li>' + PASSOS.map((t,i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && [0,1,2,3,4].slice(0,i).some(j => falta(j).length) ? " disabled" : "") + '>' + (i < 5 ? (i+2) + ". " : "") + t + '</button></li>').join("");
    corpo.innerHTML = '<h2>' + ["Passo 2: Escolha uma classe","Passo 3: Determine a origem","Passo 4: Valores de atributo","Passo 5: Escolha um alinhamento","Passo 6: Preencha os detalhes","Revisão"][p] + '</h2>' + [tClasse,tOrigem,tAtributos,tAlinhamento,tDetalhes,tRevisao][p]();
    corpo.scrollTop = manterRolagem ? y : 0;
    pe();
  }
  function pe(){
    const p = S.passo, f = p < 5 ? falta(p) : [0,1,2,3,4].flatMap(falta);
    el.querySelector(".cp-aviso").textContent = f.length && p < 5 ? "Falta: " + f[0] : "";
        const av = el.querySelector('[data-a="avancar"]'); av.textContent = p === 5 ? "Criar ficha" : "Avançar"; av.disabled = f.length > 0;
  }

  function blocoASI(){
    const sl = asiSlots(); if (!sl.length) return "";
    S.asi = S.asi || [];
    const pf = ESCUDO.proficiencias ? String(ESCUDO.proficiencias(ficha()).armaduras || "") : "", T = TAL24(), nomes = Object.keys(T).sort((a, b) => a.localeCompare(b, "pt")), ABN2 = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
    let h = '<h3>Aumentos de nível: atributo ou talento</h3><p class="cp-dica">Em cada nível destes você escolhe +2 em um atributo, +1 em dois, ou um talento cujo pré-requisito você cumpra. Dá para deixar em branco e decidir depois, na ficha.</p>';
    sl.forEach((s, i) => {
      const x = S.asi[i] || {}, grupo = (t, re) => { const l = nomes.filter(n => re.test(T[n].cat || "") && n !== "Aumento no Valor de Atributo"); return l.length ? '<optgroup label="' + t + '">' + l.map(n => op(n, n, x.k, !featOk(n, i, pf))).join("") + '</optgroup>' : ""; };
      const selAb = (campoK, lista, soma) => '<select data-s="asi.' + i + '.' + campoK + '">' + op("", "—", x[campoK]) + lista.map(a => op(a, ABN2[a] + " (" + comASI(a, i) + ")", x[campoK], comASI(a, i) + soma > 20)).join("") + '</select>';
      h += '<div class="cp-row">' + campo(esc(s.cls) + " " + s.n + "º nível", '<select data-s="asi.' + i + '.k">' + op("", "— escolher depois —", x.k) + op("+2", "+2 em um atributo", x.k) + op("+1+1", "+1 em dois atributos", x.k) +
        grupo("Talentos gerais", /^Geral/) + grupo("Talentos de origem", /^de Origem/) + grupo("Estilo de Luta", /Estilo de Luta/) + grupo("Dádivas Épicas", /Dádiva Épica/) + '</select>');
      if (x.k === "+2") h += campo("Atributo", selAb("a", AB, 2));
      else if (x.k === "+1+1") h += campo("Atributo 1", selAb("a", AB, 1)) + campo("Atributo 2", selAb("b", AB.filter(a => a !== x.a), 1));
      else if (x.k && featAttrs(x.k).length) h += campo("+1 do talento", selAb("a", featAttrs(x.k), 1));
      h += '</div>';
      if (x.k && x.k[0] !== "+" && T[x.k]) h += '<p class="cp-dica">' + esc(T[x.k].cat) + '. ' + esc(String(T[x.k].txt).slice(0, 260)) + (String(T[x.k].txt).length > 260 ? "…" : "") + '</p>';
    });
    return h;
  }
  /* mudar uma escolha apaga o que dependia dela */
  function muda(k, v){
    const am = /^asi\.(\d+)\.(\w+)$/.exec(k);
    if (am){ S.asi = S.asi || []; const x = S.asi[+am[1]] = S.asi[+am[1]] || {}; x[am[2]] = v; if (am[2] === "k"){ x.a = ""; x.b = ""; } return; }
    if (k === "invCar"){ S.invCar = v; S.magias = {}; (S.multi || []).forEach(x => x.magias = {}); return; }
    const m = W.muda(S, k, v);
    if (m === "skill"){ S.skills = S.skills.filter(x => x !== v); return; }
    if (m){ if (/\.(lvl|sub)$/.test(k)) S.multi[+k.split(".")[1]].magias = {}; if (k === "lvl") S.magias = {}; S.esp = []; return; }
    if (k.includes(".")){ const [a,b] = k.split("."); (S[a] = S[a] || [])[b] = v; } else S[k] = v;
    if (k === "cls") Object.assign(S, {sub:"", skills:[], primSk:"", esp:[], eqCls:0, xeq:[], magias:{}, extraLang:"", multi:S.multi.filter(x => x.cls !== v)});
    if (k === "lvl" || k === "sub"){ S.magias = {}; S.esp = []; }
    if (k === "bg"){ Object.assign(S, {mais2:"", mais1:"", eqBg:0, esp:[]}); S.skills = S.skills.filter(x => !bgSk().includes(x)); if (bgSk().includes(S.humSk)) S.humSk = ""; if (bgSk().includes(S.elfSk)) S.elfSk = ""; if (bgSk().includes(S.primSk)) S.primSk = ""; const doBg = x => nomeF(x) === BG24[v][2] && !REPETE.includes(nomeF(x)); if (doBg(S.humFeat)) S.humFeat = ""; S.maisFeats = S.maisFeats.filter(x => !doBg(x)); }
    if (k === "species") Object.assign(S, {subrace:"", hvUsa:false, hv1:"", hv2:"", humSk:"", humFeat:"", maisFeats:[], elfSk:"", satSk:[], esp:[]});
    if (k === "bg") S.satSk = [];
    if (k === "mais2" && S.mais1 === v) S.mais1 = "";
  }
  const d = n => 1 + Math.floor(Math.random() * n);
  function acao(a, i){
    if (a === "voltar" && !S.passo) paraSistema();
    else if (a === "voltar"){ S.passo--; pinta(); }
    else if (a === "avancar"){ if (S.passo < 5){ S.passo++; pinta(); } else criar(); }
    else if (a === "fechar") fechar();
    else if (a === "recomecar"){ S = novo(); S.abertos = {}; pinta(); }
    else if (a === "mcdel"){ S.multi.splice(+i, 1); S.esp = []; pinta(true); }
    else if (a === "maistalento"){ S.maisFeats.push(""); pinta(true); }
    else if (a === "tiratalento"){ S.maisFeats.splice(+i, 1); pinta(true); }
    else if (a === "rolaridiomas"){ const i = []; while (i.length < 2){ const x = IDIOMAS[D12[d(12)-1]]; if (!i.includes(x)) i.push(x); } S.idiomas = i; pinta(true); }
    else if (a === "rolar"){ S.rol = Array.from({length:6}, () => [d(6),d(6),d(6),d(6)].sort((x,y) => y - x).slice(0,3).reduce((t,x) => t + x, 0)); S.val = {}; pinta(true); }
    else if (a === "sugestao"){
      const sug = STD[S.cls]; if (!sug) return;
      if (S.metodo === "dados" && !S.rol) acao("rolar");
      const conj = (S.metodo === "dados" ? S.rol.slice() : [15,14,13,12,10,8]).sort((x,y) => y - x);
      AB.map((a,i) => [a, sug[i]]).sort((x,y) => y[1] - x[1]).forEach(([a], i) => S.val[a] = String(conj[i]));
      pinta(true);
    }
  }
  /* classes do Guia de Xyleff: cada linha do equipamento com as opções (a)/(b) do guia, ou a riqueza inicial no lugar */
  const XEQ = () => (ESCUDO.data.xyleff || {}).equip || null;
  const xyEq = cls => { const X = XEQ(); return X && X.c14 && X.c14[cls] ? X.c14[cls] : null; };
  const xyOuro = cls => ((XEQ() || {}).ouro || {})[cls];
  const xyTexto = () => (xyEq(S.cls) || []).map((alts, i) => alts[Math.min((S.xeq || [])[i] || 0, alts.length - 1)]).join(", ");
  function xyEqHTML(){
    const L = xyEq(S.cls), o = xyOuro(S.cls), xeq = S.xeq || (S.xeq = []);
    return '<label class="cp-chk cp-eq"><input type="radio" name="eqCls" data-eq="eqCls" value="0"' + (S.eqCls === 0 ? " checked" : "") + '> <b>A</b> Equipamento do guia:</label>' +
      '<div class="cp-pers cp-xeq">' + L.map((alts, i) => alts.length > 1
        ? '<label>' + alts.map((_, j) => "(" + "abc"[j] + ")").join(" ou ") + ' <select data-xeq="' + i + '"' + (S.eqCls === 0 ? "" : " disabled") + '>' + alts.map((t, j) => '<option value="' + j + '"' + ((xeq[i] || 0) === j ? " selected" : "") + '>' + esc(t) + '</option>').join("") + '</select></label>'
        : '<p>+ ' + esc(alts[0]) + '</p>').join("") + '</div>' +
      '<label class="cp-chk cp-eq"><input type="radio" name="eqCls" data-eq="eqCls" value="1"' + (S.eqCls === 1 ? " checked" : "") + '> <b>B</b> ' +
        (o ? 'Riqueza inicial no lugar do equipamento: ' + o[0] + 'd4 × ' + o[1] + ' PO (rolada ao criar o personagem)' : 'Sem equipamento da classe') + '</label>';
  }
  function criar(){
    const c = ficha(), bg = EQ.b24[S.bg], xo = xyOuro(S.cls), d4 = () => 1 + Math.floor(Math.random() * 4);
    const cls = xyEq(S.cls) ? [xyTexto(), xo ? Array.from({length:xo[0]}, d4).reduce((a, b) => a + b, 0) * xo[1] + " PO" : ""] : EQ.c24[S.cls];
    const textos = [cls && cls[S.eqCls], bg && bg[S.eqBg]].filter(Boolean);
    adicionar(c); textos.forEach(t => pegar(c, t));
    c.hp = null; adicionar(c, true);
    S = null; fechar();
    document.getElementById("sheet").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }

  function paraSistema(){ el.hidden = true; F.sistemas(); }

  function monta(){
    el = document.createElement("div"); el.className = "cp"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar personagem de D&D 5.5"><header><strong>Criar personagem · D&D 5.5</strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.pick){ if (S[b.dataset.pick] !== b.dataset.v){ muda(b.dataset.pick, b.dataset.v); pinta(true); } }
      else if (b.dataset.sistema) paraSistema();
      else if (b.dataset.ir !== undefined){ S.passo = +b.dataset.ir; pinta(); }
      else if (b.dataset.a) acao(b.dataset.a, b.dataset.i);
    });
    el.addEventListener("change", e => {
      const t = e.target;
      if (t.dataset.met){ S.metodo = t.dataset.met; S.val = {}; pinta(true); }
      else if (t.dataset.modo){ S.modo = t.dataset.modo; pinta(true); }
      else if (t.dataset.hv){ S.hvUsa = t.checked; pinta(true); }
      else if (t.dataset.eq){ S[t.dataset.eq] = +t.value; if (t.dataset.eq === "eqCls" && xyEq(S.cls)) pinta(true); else pe(); }
      else if (t.dataset.xeq !== undefined){ (S.xeq = S.xeq || [])[+t.dataset.xeq] = +t.value; pe(); }
      else if (t.dataset.m){
        const [k,n,n2] = t.dataset.m.split("."), lista = k === "magia" ? (S.magias[n] = S.magias[n] || []) : k === "mmagia" ? (S.multi[+n].magias[n2] = S.multi[+n].magias[n2] || []) : S[k];
        const i = lista.indexOf(t.value); if (t.checked && i < 0) lista.push(t.value); else if (!t.checked && i >= 0) lista.splice(i,1);
        if (k === "skills") S.esp = S.esp.filter(x => jaTem().has(x));
        if (k === "jeito") pe(); else pinta(true);
      }
      else if (t.dataset.s && t.tagName !== "TEXTAREA" && !(t.tagName === "INPUT" && t.type !== "number")){ muda(t.dataset.s, t.value); pinta(true); }
    });
    // campos de texto: guarda enquanto digita, sem redesenhar
    el.addEventListener("input", e => { const t = e.target; if (t.dataset.s && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "number"))){ S[t.dataset.s] = t.value; pe(); } });
    el.addEventListener("toggle", e => { if (e.target.dataset && e.target.dataset.d) S.abertos[e.target.dataset.d] = e.target.open; }, true);
    el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
  }
  function abrir(){
    if (!el) monta();
    if (!S){ S = novo(); S.abertos = {}; }
    el.hidden = false; document.body.classList.add("cp-aberto"); pinta(); el.querySelector(".cp-corpo").focus();
  }
  return {abrir};
};
