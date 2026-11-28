  /* ================= Ordem Paranormal RPG (livro básico) ================= */
  const OA = ["agi","for","int","pre","vig"];
  const OAN = {agi:"Agilidade",for:"Força",int:"Intelecto",pre:"Presença",vig:"Vigor"};
  const OAS = {agi:"AGI",for:"FOR",int:"INT",pre:"PRE",vig:"VIG"};
  // Tabela 2.1: [chave, nome, atributo, só treinada]
  const OSK = [["acro","Acrobacia","agi"],["ades","Adestramento","pre",1],["arte","Artes","pre",1],["atle","Atletismo","for"],["atua","Atualidades","int"],
    ["cien","Ciências","int",1],["crim","Crime","agi",1],["dipl","Diplomacia","pre"],["enga","Enganação","pre"],["fort","Fortitude","vig"],["furt","Furtividade","agi"],
    ["inic","Iniciativa","agi"],["inti","Intimidação","pre"],["intu","Intuição","pre"],["inve","Investigação","int"],["luta","Luta","for"],["medi","Medicina","int"],
    ["ocul","Ocultismo","int",1],["perc","Percepção","pre"],["pilo","Pilotagem","agi",1],["pont","Pontaria","agi"],["prof","Profissão","int",1],["refl","Reflexos","agi"],
    ["reli","Religião","pre",1],["sobr","Sobrevivência","int"],["tati","Tática","int",1],["tecn","Tecnologia","int",1],["vont","Vontade","pre"]];
  const OSKM = Object.fromEntries(OSK.map(s => [s[0], s]));
  const GRADE = ["Destreinado","Treinado","Veterano","Expert"];
  // [PV inicial, PV por NEX], [PE inicial, PE por NEX] (+VIG / +PRE), [SAN inicial, SAN por NEX]
  const OCLS = {
    "Combatente":{pv:[20,4], pe:[2,2], san:[12,3], extra:1, fixed:[], txt:"Luta ou Pontaria, Fortitude ou Reflexos, mais 1 + Intelecto à escolha", base:2,
      prof:"Armas simples, armas táticas e proteções leves", tr:["Aniquilador","Comandante de Campo","Guerreiro","Operações Especiais","Tropa de Choque"]},
    "Especialista":{pv:[16,3], pe:[3,3], san:[16,4], extra:7, fixed:[], txt:"7 + Intelecto à escolha", base:0,
      prof:"Armas simples e proteções leves", tr:["Atirador de Elite","Infiltrador","Médico de Campo","Negociador","Técnico"]},
    "Ocultista":{pv:[12,2], pe:[4,4], san:[20,5], extra:3, fixed:["ocul","vont"], txt:"Ocultismo e Vontade, mais 3 + Intelecto à escolha", base:2,
      prof:"Armas simples", tr:["Conduíte","Flagelador","Graduado","Intuitivo","Lâmina Paranormal"]}
  };
  // Tabela 1.1: origem → [perícias, poder]
  const ORIG = {
    "Acadêmico":["cien inve","Saber é Poder"],"Agente de Saúde":["intu medi","Técnica Medicinal"],"Amnésico":["","Vislumbres do Passado (duas perícias à escolha do mestre)"],
    "Artista":["arte enga","Magnum Opus"],"Atleta":["acro atle","110%"],"Chef":["fort prof","Ingrediente Secreto"],"Criminoso":["crim furt","O Crime Compensa"],
    "Cultista Arrependido":["ocul reli","Traços do Outro Lado"],"Desgarrado":["fort sobr","Calejado"],"Engenheiro":["prof tecn","Ferramenta Favorita"],
    "Executivo":["dipl prof","Processo Otimizado"],"Investigador":["inve perc","Faro para Pistas"],"Lutador":["luta refl","Mão Pesada"],
    "Magnata":["dipl pilo","Patrocinador da Ordem"],"Mercenário":["inic inti","Posição de Combate"],"Militar":["pont tati","Para Bellum"],
    "Operário":["fort prof","Ferramenta de Trabalho"],"Policial":["perc pont","Patrulha"],"Religioso":["reli vont","Acalentar"],
    "Servidor Público":["intu vont","Espírito Cívico"],"Teórico da Conspiração":["inve ocul","Eu Já Sabia"],"T.I.":["inve tecn","Motor de Busca"],
    "Trabalhador Rural":["ades sobr","Desbravador"],"Trambiqueiro":["crim enga","Impostor"],"Universitário":["atua inve","Dedicação"],"Vítima":["refl vont","Cicatrizes Psicológicas"]
  };
  const NEXL = [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99];
  const nexIdx = c => Math.max(1, NEXL.indexOf(+c.nex) + 1);
  // Tabela 3.1: limite de itens por categoria [I, II, III, IV]
  const PAT = {"Recruta":[2,0,0,0,"Baixo"],"Operador":[3,1,0,0,"Médio"],"Agente especial":[3,2,1,0,"Médio"],"Oficial de operações":[3,3,2,1,"Alto"],"Agente de elite":[3,3,3,2,"Ilimitado"]};
  // Tabela 3.3: [nome, categoria, dano, crítico, alcance, tipo, espaços]
  const OWPN = {
    "Simples · corpo a corpo":[["Coronhada","0","1d4","x2","—","Impacto",0],["Faca","0","1d4","19","Curto","Corte",1],["Martelo","0","1d6","x2","—","Impacto",1],["Punhal","0","1d4","x3","—","Perfuração",1],
      ["Bastão","0","1d6","x2","—","Impacto",1],["Machete","0","1d6","19","—","Corte",1],["Lança","0","1d6","x2","Curto","Perfuração",1],["Cajado","0","1d6","x2","—","Impacto",2]],
    "Simples · disparo e fogo":[["Arco","0","1d6","x3","Médio","Perfuração",2],["Besta","0","1d8","19","Médio","Perfuração",2],["Pistola","I","1d12","18","Curto","Balístico",1],
      ["Revólver","I","2d6","19/x3","Curto","Balístico",1],["Fuzil de caça","I","2d8","19/x3","Médio","Balístico",2]],
    "Táticas · corpo a corpo":[["Machadinha","0","1d6","x3","Curto","Corte",1],["Nunchaku","0","1d8","x2","—","Impacto",1],["Corrente","0","1d8","x2","—","Impacto",1],
      ["Espada","I","1d8","19","—","Corte",1],["Florete","I","1d6","18","—","Corte",1],["Machado","I","1d8","x3","—","Corte",1],["Maça","I","2d4","x2","—","Impacto",1],
      ["Acha","I","1d12","x3","—","Corte",2],["Gadanho","I","2d4","x4","—","Corte",2],["Katana","I","1d10","19","—","Corte",2],["Marreta","I","3d4","x2","—","Impacto",2],
      ["Montante","I","2d6","19","—","Corte",2],["Motosserra","I","3d6","x2","—","Corte",2]],
    "Táticas · disparo e fogo":[["Arco composto","I","1d10","x3","Médio","Perfuração",2],["Balestra","I","1d12","19","Médio","Perfuração",2],["Submetralhadora","I","2d6","19/x3","Curto","Balístico",1],
      ["Espingarda","I","4d6","x3","Curto","Balístico",2],["Fuzil de assalto","II","2d10","19/x3","Médio","Balístico",2],["Fuzil de precisão","III","2d10","19/x3","Longo","Balístico",2]],
    "Pesadas":[["Bazuca","III","10d8","x2","Médio","Impacto",2],["Lança-chamas","III","6d6","x2","Curto","Fogo",2],["Metralhadora","II","2d12","19/x3","Médio","Balístico",2]]
  };
  const OWM = {}; Object.entries(OWPN).forEach(([g, l]) => l.forEach(w => OWM[w[0]] = {w, melee: /corpo a corpo/.test(g)}));
  const OWPN_ALT = {Coronhada:"1d6 com arma de duas mãos", Bastão:"1d8 com duas mãos", Cajado:"1d6/1d6 (arma dupla)", Espada:"1d10 com duas mãos"};
  // Tabelas 3.4, 3.6, 3.8 e 3.10: [nome, categoria, espaços, nota]
  const OGEAR = {
    "Munição":[["Flechas","0",1],["Balas curtas","0",1],["Balas longas","I",1],["Cartuchos","I",1],["Foguete","I",1],["Combustível","I",1]],
    "Proteções":[["Proteção leve","I",2,"Defesa +5"],["Proteção pesada","II",5,"Defesa +10, resistência 2 a balístico, corte, impacto e perfuração, −5 em perícias com carga"],["Escudo","I",2,"Defesa +2, ocupa uma mão"]],
    "Acessórios":[["Kit de perícia","0",1],["Utensílio","I",1],["Vestimenta","I",1]],
    "Explosivos":[["Granada de atordoamento","0",1],["Granada de fragmentação","I",1],["Granada de fumaça","0",1],["Granada incendiária","I",1],["Mina antipessoal","I",1]],
    "Itens operacionais":[["Algemas","0",1],["Arpéu","0",1],["Bandoleira","I",1],["Binóculos","0",1],["Bloqueador de sinal","I",1],["Cicatrizante","I",1],["Corda","0",1],
      ["Equipamento de sobrevivência","0",2],["Lanterna tática","I",1],["Máscara de gás","0",1],["Mochila militar","I",0,"+2 espaços de carga"],["Óculos de visão térmica","I",1],
      ["Pé de cabra","0",1],["Pistola de dardos","I",1],["Pistola sinalizadora","0",1],["Soqueira","0",1],["Spray de pimenta","I",1],["Taser","I",1],["Traje hazmat","I",2]],
    "Itens paranormais":[["Amarras de (elemento)","II",1],["Câmera de aura paranormal","II",1],["Componentes ritualísticos de (elemento)","0",1],["Emissor de pulsos paranormais","II",1],
      ["Escuta de ruídos paranormais","II",1],["Medidor de estabilidade da membrana","II",1],["Scanner de manifestação paranormal de (elemento)","II",1]]
  };
  const OGM = {}; Object.values(OGEAR).forEach(l => l.forEach(g => OGM[g[0]] = g));
  const OPROT = {"":["Nenhuma",0],"leve":["Proteção leve",5],"pesada":["Proteção pesada",10]};

  function opDefaults(c){
    const d = {nex:5, trilha:"", origem:"", at:{agi:1,for:1,int:1,pre:1,vig:1}, per:{}, pv:null, pe:null, san:null, pvMisc:0, peMisc:0, sanMisc:0,
      prot:"", escudo:false, defMisc:0, desl:"9 m", patente:"Recruta", pp:0, opAtk:[], inv:[], poderes:"", rituais:"", opNotes:""};
    Object.keys(d).forEach(k => { if (c[k] === undefined) c[k] = d[k]; });
    if (!c.at || typeof c.at !== "object") c.at = d.at;
    return c;
  }
  const oat = (c, a) => +c.at[a] || 0;
  const ogr = (c, k) => +c.per[k] || 0;
  const osk = (c, k) => ogr(c, k) * 5;
  const ocls = c => OCLS[c.cls];
  function opPools(c){
    const d = ocls(c), L = nexIdx(c), vig = oat(c,"vig"), pre = oat(c,"pre");
    if (!d) return {pv:0, pe:0, san:0};
    return {pv: d.pv[0] + vig + (L - 1) * (d.pv[1] + vig) + (+c.pvMisc||0),
            pe: d.pe[0] + pre + (L - 1) * (d.pe[1] + pre) + (+c.peMisc||0),
            san: d.san[0] + (L - 1) * d.san[1] + (+c.sanMisc||0)};
  }
  const hasMochila = c => c.inv.some(x => /^Mochila militar/i.test(x.n));
  const carga = c => (oat(c,"for") > 0 ? 5 * oat(c,"for") : 2) + (hasMochila(c) ? 2 : 0);
  const espUsed = c => c.inv.reduce((a, x) => a + (+x.esp || 0), 0);
  const overload = c => espUsed(c) > carga(c);
  const opDef = c => 10 + oat(c,"agi") + OPROT[c.prot || ""][1] + (c.escudo ? 2 : 0) + (+c.defMisc||0) - (overload(c) ? 5 : 0);
  const peLim = c => nexIdx(c);
  const ritDT = c => 10 + peLim(c) + oat(c,"pre");
  function critOf(s){ const m = String(s || "").match(/(\d+)?\s*\/?\s*x?(\d+)?/i); const t = String(s || "");
    let margin = 20, mult = 2;
    const a = t.match(/^(\d{2})/); if (a) margin = +a[1];
    const b = t.match(/x(\d+)/i); if (b) mult = +b[1];
    return {margin, mult}; }
  const atkAttr = x => x.per === "pont" ? "agi" : "for";
  const atkBonus = (c, x) => osk(c, x.per || "luta") + (+x.bon || 0);
  const atkDmg = (c, x) => { const f = x.forca ? oat(c,"for") : 0, m = f + (+x.dmgb || 0); return {expr: (x.dano || "").replace(/\s+/g, "") + (m ? (m > 0 ? "+" : "") + m : ""), mod: m}; };
  function attrBudget(c){
    const inc = [20,50,80,95].filter(n => +c.nex >= n).length;
    return 4 + (OA.some(a => oat(c,a) === 0) ? 1 : 0) + inc;
  }
  const attrSpent = c => OA.reduce((s, a) => s + oat(c,a) - 1, 0);
  function trainedAllowed(c){ const d = ocls(c); if (!d) return null; return 2 + d.base + d.extra + oat(c,"int"); }
  const trainedCount = c => OSK.filter(([k]) => ogr(c,k) > 0).length;
  const gradeMax = c => +c.nex >= 70 ? 3 : +c.nex >= 35 ? 2 : 1;

  function opRadar(c){
    const W = 300, cx = 150, cy = 138, R = 96, vals = OA.map(a => oat(c,a)), top = Math.max(5, ...vals);
    const pt = (i, k) => { const ang = -Math.PI / 2 + i * 2 * Math.PI / 5; return [cx + Math.cos(ang) * R * k, cy + Math.sin(ang) * R * k]; };
    const poly = k => OA.map((_, i) => pt(i, k).map(n => n.toFixed(1)).join(",")).join(" ");
    let g = "";
    for (let r = 1; r <= top; r++) g += '<polygon class="rd-g" points="' + poly(r / top) + '"/>';
    OA.forEach((_, i) => { const [x, y] = pt(i, 1); g += '<line class="rd-g" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; });
    g += '<polygon class="rd-a" points="' + OA.map((a, i) => pt(i, Math.max(0, vals[i]) / top).map(n => n.toFixed(1)).join(",")).join(" ") + '"/>';
    OA.forEach((a, i) => { const [x, y] = pt(i, Math.max(0, vals[i]) / top); g += '<circle class="rd-p" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3"/>'; });
    OA.forEach((a, i) => { const [x, y] = pt(i, 1.2); g += '<text class="rd-t" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle">' + OAS[a] + ' <tspan class="rd-v">' + vals[i] + '</tspan></text>'; });
    return '<svg viewBox="0 0 ' + W + ' 280" role="img">' + g + '</svg>';
  }
  const OGRP = o => Object.fromEntries(Object.entries(o));
  function pool(k, label){
    return '<div class="pool pool-' + k + '"><div class="hpline"><span>' + label + '</span><b data-out="' + k + 'now"></b></div><div class="hpbar"><i data-bar="' + k + '"></i></div>' +
      '<div class="hpdo"><input type="number" min="0" id="amt-' + k + '" placeholder="0" aria-label="Valor para ' + label + '">' +
      '<button type="button" class="minus" data-act="pool" data-pool="' + k + '" data-m="dmg">' + (k === "pe" ? "Gastar" : k === "san" ? "Perder" : "Dano") + '</button>' +
      '<button type="button" class="plus" data-act="pool" data-pool="' + k + '" data-m="heal">' + (k === "pv" ? "Cura" : "Recuperar") + '</button>' +
      '<button type="button" data-act="pool" data-pool="' + k + '" data-m="full">Encher</button></div></div>';
  }

  function opRender(c){
    opDefaults(c);
    const d = ocls(c), P = {};
    P.id = '<section class="csb cs-id"><h2>Identidade</h2><div class="g">' +
      '<label>Sistema' + sel("ed", [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"]], "op") + '</label>' +
      '<label class="w3">Nome' + inp("name", c.name) + '</label>' +
      '<label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      '<label class="w2">Classe' + sel("cls", withEmpty(Object.keys(OCLS), "Escolha a classe"), c.cls) + '</label>' +
      '<label class="w2">Trilha' + listSel(c, "trilha", d ? d.tr : [], "Escolha a classe primeiro") + '</label>' +
      '<label>NEX' + sel("nex", NEXL.map(n => [String(n), n + "%"]), String(c.nex)) + '</label>' +
      '<label class="w2">Origem' + listSel(c, "origem", Object.keys(ORIG), "") + '</label>' +
      '<label class="w2">Patente' + sel("patente", Object.keys(PAT), c.patente) + '</label>' +
      '<label>Prestígio' + num("pp", c.pp, 'min="0"') + '</label>' +
      '</div>' + (ORIG[c.origem] ? '<p class="note">Poder de origem: <b>' + esc(ORIG[c.origem][1]) + '</b></p>' : '') +
      (d ? '<p class="note">Proficiências: ' + esc(d.prof) + '.</p>' : '') + '</section>';
    P.hero = '<section class="csb cs-hero"><h2><span>NEX ' + c.nex + '%</span><em>Ordem Paranormal</em></h2>' +
      '<div class="pt">' + (c.img ? '<img src="' + c.img + '" alt="Retrato de ' + esc(c.name) + '">' : '<div class="pt-empty">Sem retrato</div>') + '</div>' +
      '<div class="hero-n" data-out="hero-name"></div><div class="hero-s" data-out="hero-sub"></div>' +
      '<div class="bt pt-bt"><label class="pt-up">' + (c.img ? "Trocar retrato" : "Escolher retrato") + '<input type="file" accept="image/*" id="pt-file" hidden></label>' +
        (c.img ? '<button type="button" data-act="delimg">Tirar</button>' : '') + '</div></section>';
    P.lore = '<section class="csb cs-lore"><h2>História</h2>' +
      '<textarea class="lore" data-k="lore" rows="12" placeholder="Como conheceu o paranormal, por que entrou na Ordem, o que tem a perder…">' + esc(c.lore || "") + '</textarea></section>';
    P.ab = '<section class="csb cs-ab"><h2>Atributos</h2><div class="radar" id="radar" aria-hidden="true"></div><div class="abs abs5">' + OA.map(a =>
      '<div class="ab"><div class="abn" title="' + OAN[a] + '">' + OAS[a] + '</div>' + out("oat-" + a, "big") +
      '<div class="abrow"><label>Valor' + num("at." + a, c.at[a], 'min="0" max="5"') + '</label></div>' +
      '<div class="abt">' + OAN[a] + '</div></div>').join("") + '</div><p class="note" data-out="abnote"></p></section>';
    P.cb = '<section class="csb cs-cb"><h2>Combate</h2><div class="stats">' +
      '<div class="st"><span>Defesa</span>' + out("odef","big") + '</div>' +
      '<div class="st"><span>Iniciativa</span>' + out("oini","big") + '</div>' +
      '<div class="st"><span>Deslocamento</span><input class="bigin" data-k="desl" value="' + esc(c.desl) + '"></div>' +
      '<div class="st"><span>Limite de PE</span>' + out("pelim","big") + '</div>' +
      '<div class="st"><span>DT de rituais</span>' + out("ritdt","big") + '</div>' +
      '</div><div class="g">' +
      '<label class="w2">Proteção' + sel("prot", Object.entries(OPROT).map(([k, v]) => [k, v[0] + (v[1] ? " (+" + v[1] + ")" : "")]), c.prot) + '</label>' +
      '<label class="inl"><input type="checkbox" data-k="escudo"' + (c.escudo ? " checked" : "") + '> Escudo (+2)</label>' +
      '<label>Bônus na Defesa' + num("defMisc", c.defMisc) + '</label>' +
      '</div>' + pool("pv", "PV") + pool("pe", "PE") + pool("san", "SAN") +
      '<div class="g"><label>Ajuste PV máx.' + num("pvMisc", c.pvMisc) + '</label><label>Ajuste PE máx.' + num("peMisc", c.peMisc) + '</label><label>Ajuste SAN máx.' + num("sanMisc", c.sanMisc) + '</label></div>' +
      '<p class="note">Os máximos vêm da classe, do NEX, do Vigor e da Presença. Use o ajuste para poderes e rituais que mudam os valores.</p></section>';
    P.sv = '<section class="csb cs-sv"><h2>Resistências</h2><div class="saves">' + [["fort","Fortitude"],["refl","Reflexos"],["vont","Vontade"]].map(([k, n]) =>
      '<div class="sv' + (ogr(c,k) ? " on" : "") + '"><i></i><span>' + n + '</span>' + out("osk-" + k) + '</div>').join("") + '</div>' +
      '<p class="note">Teste: role tantos d20 quanto o atributo e fique com o maior. Com atributo 0, role 2d20 e fique com o menor.</p></section>';
    P.sk = '<section class="csb cs-sk"><h2>Perícias</h2>' +
      '<p class="note">Clique na bolinha: destreinado, treinado (+5), veterano (+10), expert (+15). ' + (d ? 'Treinadas: <b data-out="trn"></b>. ' + esc(c.cls) + ': ' + esc(d.txt) + '. Origem: 2.' : 'Escolha a classe para ver quantas perícias treinar.') + ' Marcadas com * só podem ser usadas treinadas.</p>' +
      '<div class="skills">' + OSK.map(([k, n, a, t]) => '<div class="sk"><button type="button" class="dot g' + ogr(c,k) + '" data-osk="' + k + '" aria-label="' + n + ': ' + GRADE[ogr(c,k)] + '" title="' + GRADE[ogr(c,k)] + '"></button>' +
        '<span>' + n + (t ? '*' : '') + ((ORIG[c.origem] || [""])[0].split(" ").includes(k) ? ' <b class="cl" title="Perícia da origem">◆</b>' : '') + ' <small>' + OAS[a] + '</small></span>' + out("osk-" + k) + '</div>').join("") + '</div></section>';
    P.at = '<section class="csb cs-at"><h2>Ataques</h2><div class="atk"><div class="atr h"><span>Arma</span><span>Perícia</span><span>Força</span><span>Dano</span><span>Crítico</span><span>Ataque</span><span>Dano total</span><span></span></div>' +
      c.opAtk.map((x, i) => '<div class="atr">' + inp("opAtk." + i + ".n", x.n, 'placeholder="Faca"') +
        sel("opAtk." + i + ".per", [["luta","Luta"],["pont","Pontaria"]], x.per) +
        '<input type="checkbox" data-k="opAtk.' + i + '.forca"' + (x.forca ? " checked" : "") + ' aria-label="Soma Força no dano" title="Soma Força no dano (corpo a corpo e arremesso)">' +
        inp("opAtk." + i + ".dano", x.dano, 'placeholder="1d8"') + inp("opAtk." + i + ".crit", x.crit, 'placeholder="19/x3"') +
        out("oatk-" + i, "mono") + out("odmg-" + i, "mono") + '<button type="button" class="x" data-act="opdelatk" data-i="' + i + '" aria-label="Tirar ataque">×</button>' +
        (x.info ? '<small class="atn">' + esc(x.info) + '</small>' : '') + '</div>').join("") +
      '</div><div class="bt pick">' + pickSel("pick-owpn", OWPN, "Arma do livro…", w => w[0] + " · " + w[2] + " · cat. " + w[1]) +
      '<button type="button" data-act="opaddwpn" class="go">Adicionar arma</button><button type="button" data-act="opaddatk">+ ataque em branco</button></div>' +
      '<p class="note">Corpo a corpo usa Luta (Força) e soma Força no dano; à distância usa Pontaria (Agilidade). No crítico, os dados de dano são multiplicados.</p></section>';
    const pat = PAT[c.patente] || PAT.Recruta;
    P.eq = '<section class="csb cs-eq"><h2>Inventário</h2><div class="stats">' +
      '<div class="st"><span>Espaços</span>' + out("oesp","big") + '</div>' +
      ["I","II","III","IV"].map((k, i) => '<div class="st"><span>Categoria ' + k + '</span>' + out("ocat-" + k) + '</div>').join("") +
      '<div class="st"><span>Crédito</span><b>' + pat[4] + '</b></div></div>' +
      '<div class="inv"><div class="ivr h"><span>Item</span><span>Categoria</span><span>Espaços</span><span></span></div>' +
      c.inv.map((x, i) => '<div class="ivr">' + inp("inv." + i + ".n", x.n) + sel("inv." + i + ".cat", ["0","I","II","III","IV"], x.cat) +
        num("inv." + i + ".esp", x.esp, 'min="0"') + '<button type="button" class="x" data-act="opdelinv" data-i="' + i + '" aria-label="Tirar item">×</button></div>').join("") + '</div>' +
      '<div class="bt pick">' + pickSel("pick-ogear", OGEAR, "Item do livro…", g => g[0] + " · cat. " + g[1] + " · " + g[2] + " esp.") +
      '<button type="button" data-act="opaddgear">Adicionar</button><button type="button" data-act="opaddinv">+ item em branco</button></div>' +
      '<p class="note">Carga: 5 espaços por ponto de Força (2 com Força 0). Acima disso, sobrecarregado: −5 na Defesa e −3 m. A patente limita quantos itens de cada categoria a Ordem empresta.</p></section>';
    P.ft = '<section class="csb cs-ft"><h2>Habilidades e poderes</h2><textarea data-k="poderes" rows="8" placeholder="Habilidades de classe, poder da origem, poderes da trilha">' + esc(c.poderes) + '</textarea>' +
      '<h2>Rituais</h2><textarea data-k="rituais" rows="5" placeholder="Nome, círculo, elemento, custo em PE, execução, alcance, efeito">' + esc(c.rituais) + '</textarea></section>';
    P.nt = '<section class="csb cs-nt"><h2>Anotações</h2><textarea data-k="traits" rows="4" placeholder="Personalidade, medos, objetivos">' + esc(c.traits) + '</textarea>' +
      '<textarea data-k="notes" rows="6" placeholder="Pistas, contatos, anotações da missão">' + esc(c.notes) + '</textarea></section>';
    $("sheet").innerHTML =
      '<div class="dash"><div class="col cl">' + P.hero + P.cb + '</div>' +
      '<div class="col cc">' + P.ab + P.lore + '</div>' +
      '<div class="col cr">' + P.id + P.sv + '</div></div>' +
      '<div class="rest">' + P.sk + P.at + P.eq + P.ft + P.nt + '</div>';
    compute();
  }
  const D20 = '<svg class="d20i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/><path d="M12 7.2l4.4 7.4H7.6z"/><path d="M12 2v5.2M3.3 7l4.3 7.6M20.7 7l-4.3 7.6M7.6 14.6L12 22l4.4-7.4"/></svg>';
  const dz = n => n > 0 ? '<span class="dpool" title="' + n + 'd20, fica o maior">' + n + D20 + '</span>' : '<span class="dpool" title="2d20, fica o menor">2' + D20 + '<small>menor</small></span>';
  function setHTML(id, h){ document.querySelectorAll('[data-out="' + id + '"]').forEach(el => el.innerHTML = h); }
  const gsg = n => n ? sg(n) : "+0";
  function opCompute(c){
    const pools = opPools(c);
    OA.forEach(a => setHTML("oat-" + a, dz(oat(c,a))));
    OSK.forEach(([k, , a]) => setHTML("osk-" + k, dz(oat(c,a)) + (osk(c,k) ? " " + sg(osk(c,k)) : "")));
    setOut("odef", opDef(c)); setHTML("oini", dz(oat(c,"agi")) + (osk(c,"inic") ? " " + sg(osk(c,"inic")) : ""));
    setOut("pelim", peLim(c)); setOut("ritdt", ritDT(c));
    ["pv","pe","san"].forEach(k => {
      const mx = pools[k], cur = c[k] == null ? mx : Math.max(0, Math.min(mx, +c[k]));
      setOut(k + "now", mx ? cur + " / " + mx : "—");
      const b = document.querySelector('[data-bar="' + k + '"]'); if (b) b.style.width = (mx ? Math.round(cur / mx * 100) : 0) + "%";
    });
    c.opAtk.forEach((x, i) => {
      const a = atkAttr(x), dm = atkDmg(c, x);
      setHTML("oatk-" + i, dz(oat(c,a)) + (atkBonus(c,x) ? " " + sg(atkBonus(c,x)) : ""));
      setOut("odmg-" + i, x.dano ? x.dano + (dm.mod ? " " + sg(dm.mod) : "") + (x.tipo ? " " + x.tipo.toLowerCase() : "") : "");
    });
    const used = espUsed(c), cap = carga(c);
    setOut("oesp", used + " / " + cap + (used > cap ? (used > 2 * cap ? " (acima do máximo)" : " (sobrecarregado)") : ""));
    const pat = PAT[c.patente] || PAT.Recruta;
    ["I","II","III","IV"].forEach((k, i) => { const n = c.inv.filter(x => x.cat === k).length; setOut("ocat-" + k, n + " / " + pat[i] + (n > pat[i] ? " ⚠" : "")); });
    const allowed = trainedAllowed(c); if (allowed != null) setOut("trn", trainedCount(c) + " de " + allowed);
    const notes = [];
    const spent = attrSpent(c), bud = attrBudget(c), mx = +c.nex >= 20 ? 5 : 3;
    notes.push("Pontos: " + spent + " de " + bud + (spent > bud ? " (passou)" : ""));
    if (OA.some(a => oat(c,a) > mx)) notes.push("Máximo " + mx + (mx === 3 ? " na criação" : ""));
    notes.push("Todos começam em 1; distribua 4 pontos. Pode baixar um atributo para 0 e ganhar mais 1. NEX 20%, 50%, 80% e 95% dão +1 (máximo 5).");
    const gm = gradeMax(c); if (OSK.some(([k]) => ogr(c,k) > gm)) notes.push("Grau acima do permitido no NEX " + c.nex + "% (veterano a partir de 35%, expert a partir de 70%).");
    setOut("abnote", notes.join(" · "));
    setOut("hero-name", c.name || "Sem nome");
    setOut("hero-sub", [c.cls || "Sem classe", c.trilha, c.origem].filter(Boolean).join(" · "));
    const rd = $("radar"); if (rd) rd.innerHTML = opRadar(c);
  }
  function opRollTest(label, n, bonus, dmg){ if (window.Dados && Dados.pool) Dados.pool(label, n, bonus, dmg); }
  function opRoll(c, id){
    let m;
    if ((m = id.match(/^oat-(\w+)$/))) return opRollTest("Teste de " + OAN[m[1]], oat(c, m[1]), 0);
    if ((m = id.match(/^osk-(\w+)$/))) { const s = OSKM[m[1]]; if (s[3] && !ogr(c, s[0])) toast(s[1] + " só pode ser usada treinada."); return opRollTest(s[1], oat(c, s[2]), osk(c, s[0])); }
    if (id === "oini") return opRollTest("Iniciativa", oat(c,"agi"), osk(c,"inic"));
    if ((m = id.match(/^o(atk|dmg)-(\d+)$/))){
      const x = c.opAtk[+m[2]]; if (!x) return;
      const dm = atkDmg(c, x), cr = critOf(x.crit), name = x.n || "Ataque";
      const dmg = x.dano ? {expr: dm.expr, type: (x.tipo || "").toLowerCase(), margin: cr.margin, mult: cr.mult} : null;
      if (m[1] === "atk") return opRollTest(name, oat(c, atkAttr(x)), atkBonus(c, x), dmg);
      if (dmg && !Dados.roll("Dano · " + name, dmg.expr, dmg.type)) toast("Não entendi o dano \"" + x.dano + "\". Use algo como 1d8.");
    }
  }
  function opClick(c, b){
    const act = b.dataset.act;
    if (b.dataset.osk){ const k = b.dataset.osk; c.per[k] = (ogr(c,k) + 1) % 4; renderSheet(); return true; }
    if (act === "pool"){
      const k = b.dataset.pool, md = b.dataset.m, mx = opPools(c)[k], now = c[k] ?? mx, n = Math.max(0, parseInt(($("amt-" + k) || {}).value, 10) || 0);
      const nm = {pv:"PV", pe:"PE", san:"SAN"}[k];
      if (md === "full"){ c[k] = null; toast(nm + " cheio: " + mx + "."); }
      else if (!n){ toast("Digite o valor primeiro."); return true; }
      else if (md === "dmg"){
        if (k === "pe" && n > peLim(c)) toast("Atenção: o limite de PE por turno é " + peLim(c) + ".");
        c[k] = Math.max(0, now - n);
        const msg = nm + " −" + n + ": " + now + " → " + c[k];
        toast(msg + (k === "pv" && c[k] === 0 ? ". Morrendo." : k === "pv" && c[k] <= mx / 2 && now > mx / 2 ? ". Machucado." : k === "san" && c[k] === 0 ? ". Enlouquecendo." : k === "san" && c[k] <= mx / 2 && now > mx / 2 ? ". Perturbado." : "."));
      } else { c[k] = Math.min(mx, now + n); toast(nm + " +" + n + ": " + now + " → " + c[k] + "."); if (c[k] === mx) c[k] = null; }
      save(); renderSheet(); return true;
    }
    if (act === "opaddatk"){ c.opAtk.push({n:"", per:"luta", forca:true, dano:"", crit:"x2", tipo:"", bon:0}); renderSheet(); return true; }
    if (act === "opdelatk"){ c.opAtk.splice(+b.dataset.i, 1); renderSheet(); return true; }
    if (act === "opaddwpn"){
      const name = $("pick-owpn").value, W = OWM[name]; if (!W){ toast("Escolha uma arma na lista."); return true; }
      const [n, cat, dano, crit, alc, tipo, esp] = W.w;
      const thrown = W.melee && alc !== "—";
      c.opAtk.push({n, per: W.melee ? "luta" : "pont", forca: W.melee, dano, crit, tipo,
        info: "Categoria " + cat + " · " + tipo + (alc !== "—" ? " · alcance " + alc.toLowerCase() + (thrown ? " (arremesso)" : "") : "") + " · " + esp + " esp." + (OWPN_ALT[n] ? " · " + OWPN_ALT[n] : "")});
      if (esp) c.inv.push({n, cat, esp});
      renderSheet(); toast(n + " adicionada aos ataques e ao inventário."); return true;
    }
    if (act === "opaddinv"){ c.inv.push({n:"", cat:"0", esp:1}); renderSheet(); return true; }
    if (act === "opdelinv"){ c.inv.splice(+b.dataset.i, 1); renderSheet(); return true; }
    if (act === "opaddgear"){
      const g = OGM[$("pick-ogear").value]; if (!g){ toast("Escolha um item na lista."); return true; }
      c.inv.push({n: g[0], cat: g[1], esp: g[2]});
      if (g[0] === "Proteção leve") c.prot = "leve"; else if (g[0] === "Proteção pesada") c.prot = "pesada"; else if (g[0] === "Escudo") c.escudo = true;
      renderSheet(); toast("No inventário: " + g[0] + (g[3] ? " (" + g[3] + ")" : "") + "."); return true;
    }
    return false;
  }
  function opApplyOrigin(c){ const o = ORIG[c.origem]; if (o && o[0]) o[0].split(" ").forEach(k => { if (!ogr(c,k)) c.per[k] = 1; }); }
  function opApplyClass(c){ const d = ocls(c); if (d) d.fixed.forEach(k => { if (!ogr(c,k)) c.per[k] = 1; }); if (d && c.trilha && !d.tr.includes(c.trilha) && !c._o_trilha) c.trilha = ""; }
  function opMarkdown(c){
    const pools = opPools(c), L = [];
    L.push("---","tipo: Personagem","sistema: Ordem Paranormal","jogador: " + (c.player || ""),"classe: " + (c.cls || "") + (c.trilha ? " (" + c.trilha + ")" : ""),"nex: " + c.nex + "%","pv: " + pools.pv,"status: Ativo","tags:","  - rpg","base: \"[[RPG/RPG.base]]\"","---","");
    L.push("# " + c.name, "", "**Origem:** " + (c.origem || "—") + (ORIG[c.origem] ? " (" + ORIG[c.origem][1] + ")" : "") + "  ", "**Patente:** " + c.patente + " · " + c.pp + " PP", "");
    L.push("| Defesa | PV | PE | SAN | Limite de PE | DT de rituais | Deslocamento |","|---:|---:|---:|---:|---:|---:|---:|",
      "| " + opDef(c) + " | " + (c.pv ?? pools.pv) + "/" + pools.pv + " | " + (c.pe ?? pools.pe) + "/" + pools.pe + " | " + (c.san ?? pools.san) + "/" + pools.san + " | " + peLim(c) + " | " + ritDT(c) + " | " + c.desl + " |", "");
    L.push("| " + OA.map(a => OAS[a]).join(" | ") + " |", "|" + OA.map(() => "---:").join("|") + "|", "| " + OA.map(a => oat(c,a)).join(" | ") + " |", "");
    L.push("**Perícias:** " + OSK.filter(([k]) => ogr(c,k)).map(([k, n]) => n + " " + sg(osk(c,k)) + (ogr(c,k) > 1 ? " (" + GRADE[ogr(c,k)].toLowerCase() + ")" : "")).join(", "), "");
    if (c.opAtk.length){ L.push("### Ataques","| Arma | Teste | Dano | Crítico |","|---|---|---|---|");
      c.opAtk.forEach(x => { const dm = atkDmg(c, x); L.push("| " + (x.n || "—") + " | " + oat(c, atkAttr(x)) + "d20" + gsg(atkBonus(c, x)) + " | " + (x.dano ? x.dano + (dm.mod ? sg(dm.mod) : "") : "") + " | " + (x.crit || "x2") + " |"); }); L.push(""); }
    if (c.inv.length) L.push("### Inventário (" + espUsed(c) + "/" + carga(c) + " espaços)", c.inv.map(x => "- " + (x.n || "—") + " · cat. " + x.cat + " · " + x.esp + " esp.").join("\n"), "");
    if ((c.poderes || "").trim()) L.push("### Habilidades e poderes", c.poderes.trim(), "");
    if ((c.rituais || "").trim()) L.push("### Rituais", c.rituais.trim(), "");
    if ((c.lore || "").trim()) L.push("### História", c.lore.trim(), "");
    if ((c.traits || "").trim()) L.push("### Personalidade", c.traits.trim(), "");
    if ((c.notes || "").trim()) L.push("### Anotações", c.notes.trim(), "");
    return L.join("\n");
  }

  window.OPDATA = {OWPN, OGEAR, OWPN_ALT};
