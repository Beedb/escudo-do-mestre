/* Ficha de Tormenta20. Chamado por fichas.js, que passa as funções internas dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaT20 = function(F){
  const {$, esc, sg, listSel, pickSel, save, withEmpty, inp, num, sel, out, renderSheet, setOut, compute, toast} = F;
  const {TSK, RACAS, CLASSES, ORIGENS, DEUSES, ARMADURAS, ESCUDOS, ARMAS} = ESCUDO.data.t20;
  const SKM = Object.fromEntries(TSK.map(s => [s[0], s]));
  const TA = ["for","des","con","int","sab","car"];
  const TAN = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
  const AM = Object.fromEntries(Object.values(ARMAS).flat().map(w => [w[0], w]));

  function defaults(c){
    const d = {race:"", tpick:[], origem:"", deus:"", caminho:"", tat:{for:0,des:0,con:0,int:0,sab:0,car:0}, tper:{}, tskMisc:{}, tarmor:"", tshield:"",
      defMisc:0, pvMisc:0, pmMisc:0, tpv:null, tpm:null, tdesl:"", tAtk:[], inv:[], tibares:0, poderes:"", magias:"", profs:""};
    Object.keys(d).forEach(k => { if (c[k] === undefined) c[k] = d[k]; });
    if (!c.tat || typeof c.tat !== "object") c.tat = d.tat;
    return c;
  }
  const lvl = c => Math.max(1, Math.min(20, +c.lvl || 1));
  const raca = c => RACAS[c.race] || {};
  const classe = c => CLASSES[c.cls];
  // multiclasse (pág. 35): cada classe dá as habilidades do nível nela; perícias treinadas e proficiências só vêm da 1ª
  const MC = ESCUDO.multi;
  const partes = c => MC.tem(c) ? MC.lista(c).filter(x => CLASSES[x.cls]) : (CLASSES[c.cls] ? [{cls:c.cls, lvl:lvl(c), caminho:c.caminho}] : []);
  const nv = (c, cls) => (partes(c).find(x => x.cls === cls) || {lvl:0}).lvl;
  const racaMod = (c, a) => { const m = raca(c).mod; if (!m) return 0;
    return m.n ? ((raca(c).fix || {})[a] || 0) + (m.exc !== a && (c.tpick || []).slice(0, m.n).includes(a) ? 1 : 0) : m[a] || 0; };
  const at = (c, a) => (+c.tat[a] || 0) + racaMod(c, a);
  const treino = c => lvl(c) >= 15 ? 6 : lvl(c) >= 7 ? 4 : 2;
  const chaveDe = x => { const d = CLASSES[x.cls]; if (!d || !d.circ) return ""; return d.caminhos ? d.caminhos[x.caminho] || "" : d.chave; };
  const conjuram = c => partes(c).filter(x => CLASSES[x.cls].circ);
  const chaveMagia = c => (conjuram(c).map(chaveDe).find(Boolean)) || "";

  /* efeitos fixos de raça, classe e poderes escritos na ficha */
  function fx(c){
    const r = {pv:0, pm:0, def:0, sk:{}, usado:[]}, L = lvl(c), R = raca(c).fx || {};
    const add = (ks, v) => ks.split(" ").forEach(k => r.sk[k] = (r.sk[k] || 0) + v);
    if (R.pvn) r.pv += R.pv1 + R.pvn * L;
    if (R.pmn) r.pm += R.pmn * L;
    if (R.def) r.def += R.def;
    Object.entries(R.sk || {}).forEach(([k, v]) => add(k, v));
    const lista = String(c.poderes || "").split("\n").map(x => x.replace(/^[-•\s]+/, "").split(/[:(]/)[0].trim().toLowerCase());
    const tem = n => lista.includes(n.toLowerCase());
    const on = (n, t) => r.usado.push(n + " (" + t + ")");
    if (tem("Vitalidade")){ r.pv += L; add("fort", 2); on("Vitalidade", "+" + L + " PV, +2 Fortitude"); }
    if (tem("Vontade de Ferro")){ r.pm += Math.floor(L / 2); add("vont", 2); on("Vontade de Ferro", "+" + Math.floor(L / 2) + " PM, +2 Vontade"); }
    if (tem("Esquiva")){ r.def += 2; add("refl", 2); on("Esquiva", "+2 Defesa e Reflexos"); }
    if (tem("Coração Heroico")){ const v = 3 * [1,5,11,17].filter(n => L >= n).length; r.pm += v; on("Coração Heroico", "+" + v + " PM"); }
    if (tem("Poder Mágico") && nv(c,"Arcanista")){ r.pm += nv(c,"Arcanista"); on("Poder Mágico", "+" + nv(c,"Arcanista") + " PM"); }
    const pesada = !!(ARMADURAS[c.tarmor] || [])[3];
    if (nv(c,"Bucaneiro") && !pesada){
      const L = nv(c,"Bucaneiro"), ins = Math.min(L, Math.max(0, at(c,"car"))); if (ins){ r.def += ins; on("Insolência", "+" + ins + " Defesa"); }
      if (L >= 3){ const e = 1 + Math.floor((L - 3) / 4); r.def += e; add("refl", e); on("Esquiva sagaz", "+" + e + " Defesa e Reflexos"); }
    }
    const lut = nv(c,"Lutador"), barb = nv(c,"Bárbaro");
    if (lut >= 3 && !pesada){ const v = Math.min(lut, Math.max(0, at(c,"con"))) + Math.floor((lut - 3) / 4); r.def += v; on("Casca grossa", "+" + v + " Defesa"); }
    if (barb >= 3){ const v = 1 + Math.floor((barb - 3) / 6); add("perc refl", v); on("Instinto selvagem", "+" + v + " Percepção e Reflexos"); }
    return r;
  }
  const penArmadura = c => ((ARMADURAS[c.tarmor] || [0,0])[1]) + ((ESCUDOS[c.tshield] || [0,0])[1]) + ((raca(c).fx || {}).pen || 0) + (sobrecarga(c) ? -5 : 0);
  const carga = c => { const f = at(c,"for"); return 10 + (f >= 0 ? 2 * f : f); };
  const espUsed = c => c.inv.reduce((s, x) => s + (+x.esp || 0), 0);
  const sobrecarga = c => espUsed(c) > carga(c);
  const treinada = (c, k) => !!c.tper[k];
  const skill = (c, k) => { const s = SKM[k]; return Math.floor(lvl(c) / 2) + at(c, s[2]) + (treinada(c, k) ? treino(c) : 0) + (fx(c).sk[k] || 0) + (+c.tskMisc[k] || 0) + (s[4] ? penArmadura(c) : 0); };
  function pools(c){
    const l = partes(c), L = lvl(c), con = at(c,"con"), e = fx(c);
    if (!l.length) return {pv:0, pm:0};
    // só o 1º nível de personagem usa os PV iniciais; classes novas ganham PV de nível seguinte
    let pv = 0, pm = 0; const somados = new Set();
    l.forEach((x, i) => { const d = CLASSES[x.cls], sobe = Math.max(1, d.pvn + con);
      pv += i ? x.lvl * sobe : Math.max(1, d.pv + con) + (x.lvl - 1) * sobe;
      pm += d.pm * x.lvl;
      const extra = chaveDe(x) || d.pmAttr; if (extra) somados.add(extra); }); // o mesmo atributo não soma duas vezes
    somados.forEach(a => pm += at(c, a));
    pv += e.pv + (+c.pvMisc || 0); pm += e.pm + (+c.pmMisc || 0);
    return {pv: Math.max(1, pv), pm: Math.max(0, pm)};
  }
  function defAttr(c){
    if ((ARMADURAS[c.tarmor] || [])[3]) return {v:0, n:"armadura pesada"};
    if (nv(c,"Nobre") && at(c,"car") > at(c,"des")) return {v:at(c,"car"), n:"Carisma"};
    return {v:at(c,"des"), n:"Destreza"};
  }
  const defesa = c => 10 + defAttr(c).v + ((ARMADURAS[c.tarmor] || [0])[0]) + ((ESCUDOS[c.tshield] || [0])[0]) + fx(c).def + (+c.defMisc || 0);
  function desl(c){
    if (String(c.tdesl || "").trim()) return c.tdesl;
    const R = raca(c), base = R.desl || 9;
    return Math.max(0, base - (!R.semPenDesl && ((ARMADURAS[c.tarmor] || [])[3] || sobrecarga(c)) ? 3 : 0)) + " m";
  }
  const cdMagia = c => chaveMagia(c) ? 10 + Math.floor(lvl(c) / 2) + at(c, chaveMagia(c)) : 0;
  const circuloDe = x => (CLASSES[x.cls].circ || []).filter(n => x.lvl >= n).length;
  const circulo = c => Math.max(0, ...conjuram(c).map(circuloDe));
  // em multiclasse, o número é o nível NA CLASSE
  const habClasse = x => { const all = CLASSES[x.cls].niveis.split("|").map(t => { const i = t.indexOf(":"); return [+t.slice(0, i), t.slice(i + 1)]; }).filter(h => h[0] <= x.lvl);
    for (let n = 2; n <= x.lvl; n++) all.push([n, "Poder de " + x.cls.toLowerCase()]);
    return all.sort((a, b) => a[0] - b[0]); };
  const habilidades = c => partes(c).flatMap(habClasse);

  const habTexto = c => { const l = partes(c);
    return (raca(c).hab || []).map(h => h[0] + ": " + h[1]).concat(l.flatMap(x => { const by = {}; habClasse(x).forEach(([n, t]) => (by[n] = by[n] || []).push(t));
      return Object.keys(by).map(n => (l.length > 1 ? x.cls + " " : "") + n + "º: " + by[n].join(", ")); })).join("\n"); };
  const atkSkill = x => x.per === "pont" ? "pont" : "luta";
  const atkBonus = (c, x) => skill(c, atkSkill(x)) + (+x.bon || 0);
  function atkDmg(c, x){
    const m = (x.forca ? at(c,"for") : 0) + (+x.dmgb || 0), dado = String(x.dano || "").replace(/\s+/g, "");
    return {mod:m, expr: dado ? dado + (m ? sg(m) : "") : ""};
  }
  function crit(s){ const t = String(s || ""), m = t.match(/x\s*(\d+)/i), g = t.replace(/x\s*\d+/i, "").match(/\d+/);
    return {margin: g ? +g[0] : 20, mult: m ? +m[1] : 2}; }
  const periciasClasse = c => { const d = classe(c); if (!d) return "";
    const nm = k => SKM[k][1];
    return d.fixas.map(nm).concat(d.ou.map(p => p.map(nm).join(" ou "))).join(", ") + ", mais " + d.extra + " da lista da classe"; };
  const esperadas = c => { const d = classe(c); return d ? d.fixas.length + d.ou.length + d.extra + Math.max(0, at(c,"int")) : null; };
  const CUSTO = {"-1":-1, 0:0, 1:1, 2:2, 3:4, 4:7};

  function pool(k, label){
    return '<div class="pool pool-' + (k === "pm" ? "pe" : "pv") + '"><div class="hpline"><span>' + label + '</span><b data-out="t' + k + 'now"></b></div><div class="hpbar"><i data-bar="t' + k + '"></i></div>' +
      '<div class="hpdo"><input type="number" min="0" id="amt-t' + k + '" placeholder="0" aria-label="Valor para ' + label + '">' +
      '<button type="button" class="minus" data-act="tpool" data-pool="' + k + '" data-m="dmg">' + (k === "pm" ? "Gastar" : "Dano") + '</button>' +
      '<button type="button" class="plus" data-act="tpool" data-pool="' + k + '" data-m="heal">' + (k === "pm" ? "Recuperar" : "Cura") + '</button>' +
      '<button type="button" data-act="tpool" data-pool="' + k + '" data-m="full">Encher</button></div></div>';
  }
  const SISTEMAS = [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"],["t20","Tormenta20"]];

  // regras de multiclasse (pág. 35) e de devoção em multiclasse (pág. 96)
  function notasMC(c){
    if (!MC.tem(c)) return [];
    const n = [["PV: só o 1º nível de personagem usa os PV iniciais; os PM de cada classe se somam. Uma classe nova não dá perícias treinadas nem proficiências."],
      ["Bônus em perícias usa o nível de personagem; habilidades de classe usam o nível na classe."]];
    const devotas = partes(c).filter(x => ["Clérigo","Druida","Paladino"].includes(x.cls)).map(x => x.cls);
    if (devotas.length && !c.deus) n.push([devotas.join(" e ") + ": precisa ser devoto. Escolha a divindade.", 1]);
    if (devotas.includes("Druida") && c.deus && !["Allihanna","Megalokk","Oceano"].includes(c.deus)) n.push(["Druida só aceita Allihanna, Megalokk ou Oceano (vale a classe com menos opções).", 1]);
    if (devotas.includes("Paladino") && c.race !== "Humano" && c.deus && !/^(Azgher|Khalmyr|Lena|Lin-Wu|Marah|Tanna-Toh|Thyatis|Valkaria|Aharadak)$/.test(c.deus)) n.push([c.deus + " não lista paladinos entre os devotos.", 1]);
    return n;
  }

  function render(c){
    defaults(c);
    const d = classe(c), R = raca(c), org = ORIGENS[c.origem], P = {};
    P.id = '<section class="csb cs-id"><h2>Identidade</h2><div class="g">' +
      '<label>Sistema' + sel("ed", SISTEMAS, "t20") + '</label>' +
      '<label class="w3">Nome' + inp("name", c.name) + '</label>' +
      '<label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      '<label class="w2">Raça' + sel("race", withEmpty(Object.keys(RACAS), "Escolha a raça"), c.race) + '</label>' +
      '<label class="w2">Classe' + sel("cls", withEmpty(Object.keys(CLASSES), "Escolha a classe"), c.cls) + '</label>' +
      (d && d.caminhos ? '<label class="w2">Caminho' + sel("caminho", withEmpty(Object.keys(d.caminhos), "Escolha o caminho"), c.caminho) + '</label>' : '') +
      '<label>' + (MC.tem(c) ? "Nível de " + esc(c.cls) + num("lvl1", MC.lista(c)[0].lvl, 'min="1" max="20"') : "Nível" + num("lvl", c.lvl, 'min="1" max="20"')) + '</label>' +
      MC.html(c, {classes: Object.keys(CLASSES), caminhos: n => Object.keys(CLASSES[n].caminhos || {}), notas: notasMC(c)}) +
      '<label class="w2">Origem' + sel("origem", withEmpty(Object.keys(ORIGENS), "Escolha a origem"), c.origem) + '</label>' +
      '<label class="w2">Divindade' + sel("deus", withEmpty(DEUSES, "Nenhuma"), c.deus) + '</label>' +
      '</div>' + (org ? '<p class="note">Origem (escolha 2 benefícios): ' + (org[0].length ? '<b>perícias</b> ' + org[0].map(k => SKM[k][1]).join(", ") + '; ' : '') + '<b>poderes</b> ' + esc(org[1]) + '.</p>' : '') +
      (d ? '<p class="note">Proficiências: ' + esc(d.prof) + '.</p>' : '') + '</section>';
    P.hero = '<section class="csb cs-hero"><h2><span>Nível ' + lvl(c) + '</span><em>Tormenta20</em></h2>' +
      '<div class="pt">' + (c.img ? '<img src="' + c.img + '" alt="Retrato de ' + esc(c.name) + '">' : '<div class="pt-empty">Sem retrato</div>') + '</div>' +
      '<div class="hero-n" data-out="hero-name"></div><div class="hero-s" data-out="hero-sub"></div>' +
      '<div class="bt pt-bt"><label class="pt-up">' + (c.img ? "Trocar retrato" : "Escolher retrato") + '<input type="file" accept="image/*" id="pt-file" hidden></label>' +
        (c.img ? '<button type="button" data-act="delimg">Tirar</button>' : '') + '</div></section>';
    const m = R.mod;
    P.ab = '<section class="csb cs-ab"><h2>Atributos</h2><div class="abs">' + TA.map(a =>
      '<div class="ab"><div class="abn" title="' + TAN[a] + '">' + a.toUpperCase() + '</div>' + out("tat-" + a, "big") +
      '<div class="abrow"><label>Base' + num("tat." + a, c.tat[a], 'min="-2" max="10"') + '</label></div><div class="abt">' + (racaMod(c,a) ? "raça " + sg(racaMod(c,a)) : TAN[a]) + '</div></div>').join("") + '</div>' +
      (m && m.n ? '<div class="g">' + Array.from({length:m.n}, (_, i) => '<label>+1 da raça' + sel("tpick." + i, withEmpty(TA.filter(a => a !== m.exc), "Escolha"), c.tpick[i] || "") + '</label>').join("") + '</div>' : '') +
      '<p class="note" data-out="tnote"></p></section>';
    P.cb = '<section class="csb cs-cb"><h2>Combate</h2><div class="stats">' +
      '<div class="st"><span>Defesa</span>' + out("tdef","big") + '</div><div class="st"><span>Iniciativa</span>' + out("tini","big") + '</div>' +
      '<div class="st"><span>Deslocamento</span>' + out("tdes","big") + '</div><div class="st"><span>CD das magias</span>' + out("tcd","big") + '</div></div><div class="g">' +
      '<label class="w2">Armadura' + sel("tarmor", [["","Nenhuma"]].concat(Object.entries(ARMADURAS).map(([k, v]) => [k, k + " (+" + v[0] + ")"])), c.tarmor) + '</label>' +
      '<label class="w2">Escudo' + sel("tshield", [["","Nenhum"]].concat(Object.entries(ESCUDOS).map(([k, v]) => [k, k + " (+" + v[0] + ")"])), c.tshield) + '</label>' +
      '<label>Bônus na Defesa' + num("defMisc", c.defMisc) + '</label><label>Deslocamento (manual)' + inp("tdesl", c.tdesl, 'placeholder="automático"') + '</label></div>' +
      pool("pv", "PV") + pool("pm", "PM") + '<div class="g"><label>Ajuste PV máx.' + num("pvMisc", c.pvMisc) + '</label><label>Ajuste PM máx.' + num("pmMisc", c.pmMisc) + '</label></div></section>';
    P.sv = '<section class="csb cs-sv"><h2>Resistências</h2><div class="saves">' + ["fort","refl","vont"].map(k =>
      '<div class="sv' + (treinada(c,k) ? " on" : "") + '"><i></i><span>' + SKM[k][1] + '</span>' + out("tsk-" + k) + '</div>').join("") + '</div></section>';
    P.sk = '<section class="csb cs-sk"><h2>Perícias</h2><p class="note">Clique na bolinha para marcar como treinada. ' +
      (d ? 'Treinadas: <b data-out="ttrn"></b>. ' + esc(c.cls) + ': ' + esc(periciasClasse(c)) + '; some as de origem e raça.' : 'Escolha a classe.') + ' * só treinada.</p><div class="skills">' +
      TSK.map(([k, n, a, so]) => '<div class="sk"><button type="button" class="dot g' + (treinada(c,k) ? 1 : 0) + '" data-tsk="' + k + '" aria-label="' + n + '" aria-pressed="' + treinada(c,k) + '"></button><span>' + n + (so ? '*' : '') +
        (org && org[0].includes(k) ? ' <b class="cl" title="Perícia da origem">◆</b>' : '') + ' <small>' + a.toUpperCase() + '</small></span>' + out("tsk-" + k) + '</div>').join("") + '</div>' +
      '<details class="howto"><summary>Outros bônus em perícias</summary><div class="g">' + TSK.map(([k, n]) => '<label>' + n + num("tskMisc." + k, c.tskMisc[k] || 0) + '</label>').join("") + '</div></details></section>';
    P.at = '<section class="csb cs-at"><h2>Ataques</h2><div class="atk"><div class="atr h"><span>Arma</span><span>Perícia</span><span>Força</span><span>Dano</span><span>Crítico</span><span>Ataque</span><span>Dano total</span><span></span></div>' +
      c.tAtk.map((x, i) => '<div class="atr">' + inp("tAtk." + i + ".n", x.n, 'placeholder="Adaga"') + sel("tAtk." + i + ".per", [["luta","Luta"],["pont","Pontaria"]], x.per) +
        '<input type="checkbox" data-k="tAtk.' + i + '.forca"' + (x.forca ? " checked" : "") + ' aria-label="Soma Força no dano" title="Soma Força no dano">' +
        inp("tAtk." + i + ".dano", x.dano, 'placeholder="1d8"') + inp("tAtk." + i + ".crit", x.crit, 'placeholder="19/x3"') + out("tatk-" + i, "mono") + out("tdmg-" + i, "mono") +
        '<button type="button" class="x" data-act="tdelatk" data-i="' + i + '" aria-label="Tirar ataque">×</button>' + (x.info ? '<small class="atn">' + esc(x.info) + '</small>' : '') + '</div>').join("") +
      '</div><div class="bt pick">' + pickSel("pick-twpn", ARMAS, "Arma do livro…", w => w[0] + " · " + w[1] + " · " + w[2]) +
      '<button type="button" data-act="taddwpn" class="go">Adicionar arma</button><button type="button" data-act="taddatk">+ ataque em branco</button></div></section>';
    P.eq = '<section class="csb cs-eq"><h2>Equipamento</h2><div class="stats"><div class="st"><span>Espaços</span>' + out("tesp","big") + '</div></div>' +
      '<div class="inv"><div class="ivr h"><span>Item</span><span></span><span>Espaços</span><span></span></div>' +
      c.inv.map((x, i) => '<div class="ivr">' + inp("inv." + i + ".n", x.n) + '<span></span>' + num("inv." + i + ".esp", x.esp, 'min="0" step="0.5"') + '<button type="button" class="x" data-act="tdelinv" data-i="' + i + '" aria-label="Tirar item">×</button></div>').join("") +
      '</div><div class="bt"><button type="button" data-act="taddinv">+ item</button></div><div class="g"><label>Tibares (T$)' + num("tibares", c.tibares, 'min="0"') + '</label></div>' +
      '<textarea data-k="profs" rows="2" placeholder="Idiomas e outras proficiências">' + esc(c.profs) + '</textarea></section>';
    const hab = habilidades(c);
    P.ft = '<section class="csb cs-ft"><h2>Habilidades e poderes</h2>' + (hab.length || R.hab ? '<details class="howto"><summary>Raça e classe até o nível ' + lvl(c) + '</summary><ul>' +
        habTexto(c).split("\n").map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></details>' : '') +
      '<textarea data-k="poderes" rows="8" placeholder="Um poder por linha (origem, classe, gerais, concedidos)">' + esc(c.poderes) + '</textarea>' +
      '<h2>Magias</h2><p class="note" data-out="tmag"></p><textarea data-k="magias" rows="6" placeholder="Nome, círculo, escola, custo em PM, efeito">' + esc(c.magias) + '</textarea></section>';
    P.lore = '<section class="csb cs-lore"><h2>História</h2><textarea class="lore" data-k="lore" rows="12" placeholder="De onde veio e por que virou aventureiro">' + esc(c.lore || "") + '</textarea></section>';
    P.nt = '<section class="csb cs-nt"><h2>Anotações</h2><textarea data-k="traits" rows="4" placeholder="Personalidade, objetivos">' + esc(c.traits) + '</textarea>' +
      '<textarea data-k="notes" rows="6" placeholder="Anotações da aventura">' + esc(c.notes) + '</textarea></section>';
    $("sheet").innerHTML = '<div class="dash"><div class="col cl">' + P.hero + P.cb + '</div><div class="col cc">' + P.ab + P.lore + '</div><div class="col cr">' + P.id + P.sv + '</div></div>' +
      '<div class="rest">' + P.sk + P.at + P.eq + P.ft + P.nt + '</div>';
    compute();
  }

  function atualiza(c){
    defaults(c);
    TA.forEach(a => setOut("tat-" + a, at(c,a)));
    TSK.forEach(([k, , , so]) => document.querySelectorAll('[data-out="tsk-' + k + '"]').forEach(el => el.textContent = so && !treinada(c,k) ? "—" : sg(skill(c,k))));
    setOut("tdef", defesa(c)); setOut("tini", sg(skill(c,"inic"))); setOut("tdes", desl(c)); setOut("tcd", cdMagia(c) || "—");
    const p = pools(c);
    ["pv","pm"].forEach(k => {
      const mx = p[k], cur = c["t" + k] == null ? mx : Math.min(mx, +c["t" + k]);
      setOut("t" + k + "now", mx ? cur + " / " + mx : "—");
      const b = document.querySelector('[data-bar="t' + k + '"]'); if (b) b.style.width = (mx ? Math.max(0, Math.round(cur / mx * 100)) : 0) + "%";
    });
    c.tAtk.forEach((x, i) => { setOut("tatk-" + i, sg(atkBonus(c,x))); setOut("tdmg-" + i, atkDmg(c,x).expr); });
    setOut("tesp", espUsed(c) + " / " + carga(c) + (espUsed(c) > 2 * carga(c) ? " (acima do máximo)" : sobrecarga(c) ? " (sobrecarregado)" : ""));
    const esp = esperadas(c); if (esp != null) setOut("ttrn", TSK.filter(([k]) => treinada(c,k)).length + " marcadas (a classe e a Inteligência dão " + esp + ")");
    const cj = conjuram(c);
    setOut("tmag", cj.length > 1 ? cj.map(x => x.cls + ": até o " + circuloDe(x) + "º círculo" + (chaveDe(x) ? " · " + TAN[chaveDe(x)] + " · CD " + (10 + Math.floor(lvl(c) / 2) + at(c, chaveDe(x))) : " · escolha o caminho")).join(" | ")
      : circulo(c) ? "Até o " + circulo(c) + "º círculo" + (chaveMagia(c) ? " · atributo-chave " + TAN[chaveMagia(c)] + " · CD " + cdMagia(c) : " · escolha o caminho") : "A classe não lança magias.");
    const pts = TA.reduce((s, a) => s + (CUSTO[+c.tat[a] || 0] ?? 99), 0), notas = [];
    notas.push(pts > 90 ? "Atributo base fora da compra por pontos (de -1 a 4)." : "Compra de pontos (base): " + pts + " de 10" + (pts > 10 ? " (passou)" : "") + ".");
    const m = raca(c).mod; if (m && m.n){ const esc_ = c.tpick.slice(0, m.n).filter(Boolean); if (new Set(esc_).size < m.n) notas.push("Escolha " + m.n + " atributos diferentes para o +1 da raça."); }
    const usado = fx(c).usado; if (usado.length) notas.push("Já somado: " + usado.join("; ") + ".");
    if (penArmadura(c)) notas.push("Penalidade de armadura " + penArmadura(c) + " em Acrobacia, Furtividade e Ladinagem.");
    setOut("tnote", notas.join(" "));
    setOut("hero-name", c.name || "Sem nome");
    setOut("hero-sub", [c.race, MC.nomes(c) || "Sem classe", c.origem].filter(Boolean).join(" · "));
  }

  function rolar(c, id){
    if (!window.Dados) return;
    let m;
    if ((m = id.match(/^tat-(\w+)$/))) return Dados.d20("Teste de " + TAN[m[1]], at(c, m[1]) + Math.floor(lvl(c) / 2));
    if ((m = id.match(/^tsk-(\w+)$/))){ const s = SKM[m[1]]; if (s[3] && !treinada(c, s[0])) toast(s[1] + " só pode ser usada treinada."); return Dados.d20(s[1], skill(c, s[0])); }
    if (id === "tini") return Dados.d20("Iniciativa", skill(c, "inic"));
    if ((m = id.match(/^t(atk|dmg)-(\d+)$/))){
      const x = c.tAtk[+m[2]]; if (!x) return;
      const dm = atkDmg(c, x), cr = crit(x.crit), nome = x.n || "Ataque";
      const dmg = dm.expr ? {expr: dm.expr, type: (x.tipo || "").toLowerCase(), margin: cr.margin, mult: cr.mult} : null;
      if (m[1] === "atk") return Dados.d20(nome, atkBonus(c, x), dmg);
      if (dmg && !Dados.roll("Dano · " + nome, dmg.expr, dmg.type)) toast("Não entendi o dano \"" + x.dano + "\". Use algo como 1d8.");
    }
  }
  function addArma(c, nome){
    const w = AM[nome]; if (!w) return;
    const [n, dano, cr, alc, tipo, esp, per] = w, forca = per === "luta" || /Azagaia|Funda/.test(n);
    c.tAtk.push({n, per, forca, dano, crit:cr, tipo, bon:0, info: tipo + (alc ? " · alcance " + alc.toLowerCase() : "") + " · " + esp + " esp."});
    return w;
  }
  function clique(c, b){
    const act = b.dataset.act;
    if (b.dataset.tsk){ const k = b.dataset.tsk; if (c.tper[k]) delete c.tper[k]; else c.tper[k] = 1; renderSheet(); return true; }
    if (act === "tpool"){
      const k = b.dataset.pool, md = b.dataset.m, mx = pools(c)[k], now = c["t" + k] ?? mx, n = Math.max(0, parseInt(($("amt-t" + k) || {}).value, 10) || 0), nm = k.toUpperCase();
      if (md === "full"){ c["t" + k] = null; toast(nm + " cheio: " + mx + "."); }
      else if (!n){ toast("Digite o valor primeiro."); return true; }
      else if (md === "dmg"){ c["t" + k] = k === "pm" ? Math.max(0, now - n) : now - n; toast(nm + " −" + n + ": " + now + " → " + c["t" + k] + (k === "pv" && c.tpv <= 0 ? ". Inconsciente e sangrando." : ".")); }
      else { c["t" + k] = Math.min(mx, now + n); toast(nm + " +" + n + ": " + now + " → " + c["t" + k] + "."); if (c["t" + k] === mx) c["t" + k] = null; }
      save(); renderSheet(); return true;
    }
    if (act === "mcdel"){ MC.remove(c, +b.dataset.i); renderSheet(); return true; }
    if (act === "taddatk"){ c.tAtk.push({n:"", per:"luta", forca:true, dano:"", crit:"x2", tipo:"", bon:0}); renderSheet(); return true; }
    if (act === "tdelatk"){ c.tAtk.splice(+b.dataset.i, 1); renderSheet(); return true; }
    if (act === "taddwpn"){ const w = addArma(c, $("pick-twpn").value); if (!w){ toast("Escolha uma arma na lista."); return true; }
      c.inv.push({n:w[0], esp:w[5]}); renderSheet(); toast(w[0] + " adicionada aos ataques e ao equipamento."); return true; }
    if (act === "taddinv"){ c.inv.push({n:"", esp:1}); renderSheet(); return true; }
    if (act === "tdelinv"){ c.inv.splice(+b.dataset.i, 1); renderSheet(); return true; }
    return false;
  }
  function aplicaClasse(c){ const d = classe(c); if (d) d.fixas.forEach(k => c.tper[k] = 1); }

  function markdown(c){
    const p = pools(c), L = ["---","tipo: Personagem","sistema: Tormenta20","jogador: " + (c.player || ""),"classe: " + (c.cls || "") + (c.caminho ? " (" + c.caminho + ")" : ""),"nivel: " + lvl(c), ...(MC.tem(c) ? ["multiclasse: " + MC.extras(c).map(x => x.cls + " " + x.lvl + (x.caminho ? " (" + x.caminho + ")" : "")).join("; ")] : []), "pv: " + p.pv,"status: Ativo","tags:","  - rpg","base: \"[[RPG/RPG.base]]\"","---",""];
    L.push("# " + c.name, "", "**Raça:** " + c.race + "  ", "**Origem:** " + c.origem + "  ", "**Divindade:** " + c.deus, "");
    L.push("| Defesa | PV | PM | Deslocamento | CD das magias |","|---:|---:|---:|---:|---:|","| " + defesa(c) + " | " + (c.tpv ?? p.pv) + "/" + p.pv + " | " + (c.tpm ?? p.pm) + "/" + p.pm + " | " + desl(c) + " | " + (cdMagia(c) || "—") + " |", "");
    L.push("%% Atributos já com os modificadores da raça. %%", "| " + TA.map(a => a.toUpperCase()).join(" | ") + " |", "|" + TA.map(() => "---:").join("|") + "|", "| " + TA.map(a => at(c,a)).join(" | ") + " |", "");
    L.push("**Perícias:** " + TSK.filter(([k]) => treinada(c,k)).map(([k, n]) => n).join(", "), "");
    if (c.tAtk.length) L.push("### Ataques","| Arma | Teste | Dano | Crítico |","|---|---|---|---|", ...c.tAtk.map(x => "| " + (x.n || "—") + " | " + sg(atkBonus(c,x)) + " | " + (x.dano || "") + " | " + (x.crit || "x2") + " |"), "");
    if (c.inv.length) L.push("### Equipamento", ...c.inv.map(x => "- " + (x.n || "—") + " · " + x.esp + " esp."), "");
    [["Habilidades e poderes", c.poderes],["Magias", c.magias],["Idiomas e proficiências", c.profs],["História", c.lore],["Personalidade", c.traits],["Anotações", c.notes]].forEach(([n, v]) => { if (String(v || "").trim()) L.push("### " + n, v.trim(), ""); });
    return L.join("\n");
  }

  const calc = {defaults, lvl, at, skill, treinada, pools, defesa, defAttr, desl, cdMagia, chaveMagia, circulo, atkBonus, atkDmg, carga, espUsed, habTexto};
  return {calc, CLASSES, RACAS, ORIGENS, ARMAS:AM, defaults, render, atualiza, rolar, clique, aplicaClasse, addArma, markdown, SISTEMAS};
};
