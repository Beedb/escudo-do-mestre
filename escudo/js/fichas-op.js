/* Ficha de Ordem Paranormal. Chamado por fichas.js, que passa as funções internas dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaOP = function(F){
  const {$, esc, sg, listSel, pickSel, save, mod, prof, withEmpty, inp, num, sel, out, renderSheet, setOut, compute, toast, opPick, feats} = F;
  /* ================= Ordem Paranormal RPG (livro básico) ================= */
  const OA = ["agi","for","int","pre","vig"];
  const OAN = {agi:"Agilidade",for:"Força",int:"Intelecto",pre:"Presença",vig:"Vigor"};
  const OAS = {agi:"AGI",for:"FOR",int:"INT",pre:"PRE",vig:"VIG"};
  // Tabela 2.1: [chave, nome, atributo, só treinada]
  const {OSK, OCLS, ORIG, PAT, OWPN, OWPN_ALT, OGEAR} = ESCUDO.data.op;
  const OSKM = Object.fromEntries(OSK.map(s => [s[0], s]));
  const GRADE = ["Destreinado","Treinado","Veterano","Expert"];
  // [PV inicial, PV por NEX], [PE inicial, PE por NEX] (+VIG / +PRE), [SAN inicial, SAN por NEX]
  // Tabela 1.1: origem → [perícias, poder]
  const NEXL = [5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,99];
  const nexIdx = c => Math.max(1, NEXL.indexOf(+c.nex) + 1);
  // Tabela 3.1: limite de itens por categoria [I, II, III, IV]
  // Tabela 3.3: [nome, categoria, dano, crítico, alcance, tipo, espaços]
  const OWM = {}; Object.entries(OWPN).forEach(([g, l]) => l.forEach(w => OWM[w[0]] = {w, melee: /corpo a corpo/.test(g)}));
  // Tabelas 3.4, 3.6, 3.8 e 3.10: [nome, categoria, espaços, nota]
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
  /* efeitos fixos de origem, trilha e poderes (livro completo) */
  function fx(c){
    const r = {pv:0, pe:0, san:0, def:0, lim:0, sk:{}, usado:[]}, L = nexIdx(c), nex = +c.nex || 5;
    const lista = String(c.poderes || "").split("\n").map(x => x.trim().replace(/\s*\(NEX \d+%\)$/, "").replace(/ #\d+$/, ""));
    const tem = n => lista.filter(x => x === n).length;
    const skill = (ks, v) => ks.split(" ").forEach(k => r.sk[k] = (r.sk[k] || 0) + v);
    const on = (nome, txt) => r.usado.push(nome + " (" + txt + ")");
    if (c.origem === "Desgarrado"){ r.pv += L; on("Calejado", "+" + L + " PV"); }
    if (c.origem === "Vítima"){ r.san += L; on("Cicatrizes Psicológicas", "+" + L + " SAN"); }
    if (c.origem === "Universitário"){ const pe = 1 + Math.max(0, Math.floor((Math.min(nex, 95) - 5) / 10)); r.pe += pe; r.lim += 1; on("Dedicação", "+" + pe + " PE, +1 no limite de PE"); }
    if (c.origem === "Policial"){ r.def += 2; on("Patrulha", "+2 Defesa"); }
    if (c.trilha === "Tropa de Choque" && nex >= 10){ r.pv += L; on("Casca Grossa", "+" + L + " PV"); }
    ["Reflexos Defensivos","Precognição"].forEach(n => { if (tem(n)){ r.def += 2; skill("fort refl vont", 2); on(n, "+2 Defesa e resistências"); } });
    if (tem("Sensitivo")){ skill("dipl inti intu", 5); on("Sensitivo", "+5 Diplomacia, Intimidação e Intuição"); }
    if (tem("Sangue de Ferro")){ r.pv += 2 * L; on("Sangue de Ferro", "+" + 2 * L + " PV"); }
    if (tem("Potencial Aprimorado")){ const pe = L * Math.min(2, tem("Potencial Aprimorado")); r.pe += pe; on("Potencial Aprimorado", "+" + pe + " PE"); }
    return r;
  }
  // −5 nas perícias com carga: proteção pesada e sobrecarga
  const penCarga = (c, k) => ["acro","crim","furt"].includes(k) ? (c.prot === "pesada" ? -5 : 0) + (overload(c) ? -5 : 0) : 0;
  const osk = (c, k) => ogr(c, k) * 5 + (fx(c).sk[k] || 0) + penCarga(c, k);
  const ocls = c => OCLS[c.cls];
  function opPools(c){
    const d = ocls(c), L = nexIdx(c), vig = oat(c,"vig"), pre = oat(c,"pre");
    if (!d) return {pv:0, pe:0, san:0};
    const e = fx(c);
    return {pv: e.pv + d.pv[0] + vig + (L - 1) * (d.pv[1] + vig) + (+c.pvMisc||0),
            pe: e.pe + d.pe[0] + pre + (L - 1) * (d.pe[1] + pre) + (+c.peMisc||0),
            san: e.san + d.san[0] + (L - 1) * d.san[1] + (+c.sanMisc||0)};
  }
  const hasMochila = c => c.inv.some(x => /^Mochila militar/i.test(x.n));
  const forCarga = c => oat(c,"for") + (c.trilha === "Técnico" && +c.nex >= 10 ? oat(c,"int") : 0);
  const carga = c => (forCarga(c) > 0 ? 5 * forCarga(c) : 2) + (hasMochila(c) ? 2 : 0);
  const espUsed = c => c.inv.reduce((a, x) => a + (+x.esp || 0), 0);
  const overload = c => espUsed(c) > carga(c);
  const opDef = c => 10 + oat(c,"agi") + OPROT[c.prot || ""][1] + (c.escudo ? 2 : 0) + (+c.defMisc||0) + fx(c).def - (overload(c) ? 5 : 0);
  const peLim = c => nexIdx(c) + fx(c).lim;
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
  const attrSpent = c => OA.reduce((s, a) => s + Math.max(0, oat(c,a) - 1), 0);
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
      '<label>Sistema' + sel("ed", [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"],["t20","Tormenta20"]], "op") + '</label>' +
      '<label class="w3">Nome' + inp("name", c.name) + '</label>' +
      '<label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      '<label class="w2">Classe' + sel("cls", withEmpty(Object.keys(OCLS), "Escolha a classe"), c.cls) + '</label>' +
      '<label class="w2">Trilha' + listSel(c, "trilha", d ? d.tr : [], "Escolha a classe primeiro") + '</label>' +
      '<label>NEX' + sel("nex", NEXL.map(n => [String(n), n + "%"]), String(c.nex)) + '</label>' +
      '<label class="w2">Origem' + listSel(c, "origem", Object.keys(ORIG), "") + '</label>' +
      '<label class="w2">Patente' + sel("patente", Object.keys(PAT), c.patente) + '</label>' +
      '<label>Prestígio' + num("pp", c.pp, 'min="0"') + '</label>' +
      (ESCUDO.fundos ? '<label class="w2">Modelo do PDF' + sel("fundo", [["morte","Morte"],["sangue","Sangue"],["energia","Energia"],["conhecimento","Conhecimento"],["medo","Medo"]].concat(ESCUDO.fundos.deserto ? [["espinhos","Espinhos vermelhos"],["kemi","Kemi"],["hexatombe","Hexatombe"],["deserto","Deserto"],["mutilador","Mutilador Noturno"],["psikolera","Psikolera"],["ouro","Rubi e ouro"],["dalmo","Dalmo"]] : [], [["arte","Arte do site"]]), c.fundo || "morte") + '</label>' : '') +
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
    P.ft = '<section class="csb cs-ft"><h2>Habilidades e poderes</h2>' + feats(c) + '<textarea data-k="poderes" rows="8" placeholder="Habilidades de classe, poder da origem, poderes da trilha">' + esc(c.poderes) + '</textarea>' +
      opPick(c, "poderes") + '<h2>Rituais</h2><textarea data-k="rituais" rows="5" placeholder="Nome, círculo, elemento, custo em PE, execução, alcance, efeito">' + esc(c.rituais) + '</textarea>' + opPick(c, "rituais") + '</section>';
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
    const ef = fx(c).usado;
    if (c.trilha === "Técnico" && +c.nex >= 10) ef.push("Inventário Otimizado (Intelecto soma na carga)");
    if (c.prot === "pesada" || overload(c)) ef.push("−5 em Acrobacia, Crime e Furtividade por " + [c.prot === "pesada" ? "proteção pesada" : "", overload(c) ? "sobrecarga (deslocamento −3 m)" : ""].filter(Boolean).join(" e "));
    if (ef.length) notes.push("Já somado na ficha: " + ef.join("; ") + ". Não repita nos campos de ajuste");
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
  function porArma(c, name){
    const W = OWM[name]; if (!W) return "";
    const [n, cat, dano, crit, alc, tipo, esp] = W.w, thrown = W.melee && alc !== "—";
    c.opAtk.push({n, per: W.melee ? "luta" : "pont", forca: W.melee, dano, crit, tipo,
      info: "Categoria " + cat + " · " + tipo + (alc !== "—" ? " · alcance " + alc.toLowerCase() + (thrown ? " (arremesso)" : "") : "") + " · " + esp + " esp." + (OWPN_ALT[n] ? " · " + OWPN_ALT[n] : "")});
    if (esp) c.inv.push({n, cat, esp});
    return n;
  }
  function porItem(c, name){
    const g = OGM[name]; if (!g) return null;
    c.inv.push({n: g[0], cat: g[1], esp: g[2]});
    if (g[0] === "Proteção leve") c.prot = "leve"; else if (g[0] === "Proteção pesada") c.prot = "pesada"; else if (g[0] === "Escudo") c.escudo = true;
    return g;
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
      const n = porArma(c, $("pick-owpn").value); if (!n){ toast("Escolha uma arma na lista."); return true; }
      renderSheet(); toast(n + " adicionada aos ataques e ao inventário."); return true;
    }
    if (act === "opaddinv"){ c.inv.push({n:"", cat:"0", esp:1}); renderSheet(); return true; }
    if (act === "opdelinv"){ c.inv.splice(+b.dataset.i, 1); renderSheet(); return true; }
    if (act === "opaddgear"){
      const g = porItem(c, $("pick-ogear").value); if (!g){ toast("Escolha um item na lista."); return true; }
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
  return {calc: {pools: opPools, def: opDef, peLim, ritDT, oat, ogr, osk, atkAttr, atkBonus, atkDmg, carga, espUsed}, OCLS, opDefaults, oat, osk, opRender, opCompute, opRoll, opClick, opApplyOrigin, opApplyClass, opMarkdown, porArma, porItem};
};
