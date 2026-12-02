/* Aba Fichas: D&D 5.0 e 5.5 (a parte de Ordem Paranormal fica em fichas-op.js) */
(function(){
  const KEY = "escudo-fichas-v1";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const uid = () => Math.random().toString(36).slice(2,9);
  const sg = n => (n >= 0 ? "+" : "−") + Math.abs(n);

  const AB = ["for","des","con","int","sab","car"];
  const ABN = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
  const ABS = {for:"FOR",des:"DES",con:"CON",int:"INT",sab:"SAB",car:"CAR"};
  const {SKILLS, SPECIES24, RACES14, BG24, BG14, ARMOR, SLOTS, ALIGN, SUB24, SUB14, STD, WEAPONS, GEAR} = ESCUDO.data.dnd;
  const SK = Object.fromEntries(SKILLS.map(s => [s[0], s]));
  const ALLSK = SKILLS.map(s => s[0]);

  // casting: full | half (2024 Paladino/Guardião e Artífice arredondam para cima) | half14 (2014 Paladino/Patrulheiro) | pact
  const CLASSES = {
    "Artífice":   {hd:8,  saves:["con","int"], n:2, sk:["arc","his","inv","med","nat","per","pre"], cast:"int", kind:"halfup"},
    "Bárbaro":    {hd:12, saves:["for","con"], n:2, sk:["atl","inm","lid","nat","per","sob"], ac:"con"},
    "Bardo":      {hd:8,  saves:["des","car"], n:3, sk:ALLSK, cast:"car", kind:"full"},
    "Bruxo":      {hd:8,  saves:["sab","car"], n:2, sk:["arc","eng","his","inm","inv","nat","rel"], cast:"car", kind:"pact"},
    "Clérigo":    {hd:8,  saves:["sab","car"], n:2, sk:["his","inu","med","prs","rel"], cast:"sab", kind:"full"},
    "Druida":     {hd:8,  saves:["int","sab"], n:2, sk:["arc","lid","inu","med","nat","per","rel","sob"], cast:"sab", kind:"full"},
    "Feiticeiro": {hd:6,  saves:["con","car"], n:2, sk:["arc","eng","inm","inu","prs","rel"], cast:"car", kind:"full"},
    "Guardião":   {hd:10, saves:["for","des"], n:3, sk:["atl","fur","inu","inv","lid","nat","per","sob"], cast:"sab", kind:"half", ed:"2024"},
    "Guerreiro":  {hd:10, saves:["for","con"], n:2, sk:["acr","atl","his","inm","inu","lid","per","sob"], sk24:["prs"]},
    "Ladino":     {hd:8,  saves:["des","int"], n:4, sk:["acr","atl","eng","fur","inm","inu","inv","per","prs","pre"], sk14:["atu"]},
    "Mago":       {hd:6,  saves:["int","sab"], n:2, sk:["arc","his","inu","inv","med","rel"], sk24:["nat"], cast:"int", kind:"full"},
    "Monge":      {hd:8,  saves:["for","des"], n:2, sk:["acr","atl","fur","his","inu","rel"], ac:"sab"},
    "Paladino":   {hd:10, saves:["sab","car"], n:2, sk:["atl","inm","inu","med","prs","rel"], cast:"car", kind:"half"},
    "Patrulheiro":{hd:10, saves:["for","des"], n:3, sk:["atl","fur","inu","inv","lid","nat","per","sob"], cast:"sab", kind:"half", ed:"2014"}
  };
  Object.assign(CLASSES, (ESCUDO.data.xyleff || {}).classes || {});   // Guia de Xyleff
  const classList = ed => Object.keys(CLASSES).filter(k => !CLASSES[k].ed || CLASSES[k].ed === ed);
  const classSkills = (c, ed) => { const d = CLASSES[c]; if (!d) return []; return d.sk.concat(ed === "2024" ? (d.sk24||[]) : (d.sk14||[])); };

  // 2024: espécies (sem bônus de atributo); 2014: raças com bônus
  // Livro do Jogador 2024, cap. 4
  const PB = {8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};

  /* Subclasses: 2024 pelo Livro do Jogador 2024; 2014 pelos nomes do Livro do Jogador 2014 em português */
  /* Conjunto Padrão por Classe, Livro do Jogador 2024 (Artífice: sugestão própria, Int primeiro) */
  const subList = c => ((c.ed === "2014" ? SUB14 : SUB24)[c.cls] || []);
  /* Sub-raças / linhagens: [nome, bônus 2014, deslocamento] */
  const DRAC = ["Azul","Branco","Bronze","Cobre","Latão","Negro","Ouro","Prata","Verde","Vermelho"];
  const SUBR24 = {
    "Draconato": DRAC.map(x => [x + " (" + {Azul:"elétrico",Branco:"gélido",Bronze:"elétrico",Cobre:"ácido",Latão:"ígneo",Negro:"ácido",Ouro:"ígneo",Prata:"gélido",Verde:"venenoso",Vermelho:"ígneo"}[x] + ")"]),
    "Elfo": [["Alto Elfo"],["Drow"],["Elfo Silvestre",null,10.5]],
    "Gnomo": [["Gnomo das Rochas"],["Gnomo do Bosque"]],
    "Golias": [["Gigante da Colina"],["Gigante da Pedra"],["Gigante das Nuvens"],["Gigante da Tempestade"],["Gigante de Fogo"],["Gigante do Gelo"]],
    "Tiferino": [["Legado Abissal"],["Legado Ctônico"],["Legado Infernal"]]
  };
  const SUBR14 = {
    "Aasimar": [["Aasimar Protetor",{sab:1}],["Aasimar Flagelo",{con:1}],["Aasimar Caído",{for:1}]],
    "Anão": [["Anão da Colina",{sab:1}],["Anão da Montanha",{for:2}]],
    "Draconato": DRAC.map(x => [x]),
    "Elfo": [["Alto Elfo",{int:1}],["Elfo da Floresta",{sab:1},10.5],["Elfo Negro (Drow)",{car:1}]],
    "Gnomo": [["Gnomo da Floresta",{des:1}],["Gnomo das Rochas",{con:1}]],
    "Halfling": [["Pés-Leves",{car:1}],["Robusto",{con:1}]],
    "Humano": [["Humano comum"],["Humano Variante",{}]]
  };
  /* raças do guia do Satomi (data/satomi.js, quando existe): valem nas duas edições */
  Object.entries(ESCUDO.data.satomi || {}).forEach(([n, r]) => {
    const nome = n + " (" + (r.fonte || "Satomi") + ")";
    SPECIES24[nome] = r.v || 9; RACES14[nome] = [r.v || 9, r.asi];
    if (r.subs.length){ SUBR24[nome] = r.subs.map(s => [s.n, null, s.v]); SUBR14[nome] = r.subs.map(s => [s.n, s.asi, s.v]); }
  });
  const subrList = c => ((c.ed === "2014" ? SUBR14 : SUBR24)[c.species] || []);
  /* nomes escritos à mão (Markdown importado, backup): antecedente no feminino ("Andarilha" → Andarilho),
     espécie do Satomi sem o "(Satomi)" e variante em português ("Gelo" → Ice) */
  const femW = w => w.replace(/ão$/, "ã").replace(/ói$/, "oína").replace(/or$/, "ora").replace(/o$/, "a");
  const SUBPT = {gelo:"ice", trevas:"dark", sombras:"dark", sombra:"dark", luz:"light", lua:"moon", "açúcar":"sugar", "dragão":"dragon", "leão":"lion", carneiro:"ram", cobra:"snake", serpente:"snake",
    peixe:"fish", "tubarão":"shark", preto:"black", negro:"black", azul:"blue", verde:"green", rosa:"pink", fazendeiro:"farmer", "caçador":"hunter", trabalhador:"laborer", mercador:"merchant", nobre:"noble", sacerdote:"priest", liga:"alloy", joia:"jewel"};
  function normNomes(c){
    if (!c || (c.ed !== "2024" && c.ed !== "2014")) return c;
    const BG = c.ed === "2024" ? BG24 : BG14, SP = c.ed === "2024" ? SPECIES24 : RACES14, low = x => String(x || "").trim().toLowerCase();
    if (c.bg && !BG[c.bg]){ const k = Object.keys(BG).find(k => low(k) === low(c.bg) || low(k.split(" ").map(femW).join(" ")) === low(c.bg)); if (k) c.bg = k; }
    if (c.species && !SP[c.species]){ const k = Object.keys(SP).find(k => low(k) === low(c.species) || low(k.replace(/ \((?:Satomi|Xyleff)\)$/, "")) === low(c.species)); if (k) c.species = k; }
    const subs = subrList(c).map(x => x[0]);
    if (c.subrace && subs.length && !subs.includes(c.subrace)){
      const w = low(c.subrace.replace(/\s*\(.*$/, "")), alvo = SUBPT[w] || w;
      const k = subs.find(n => low(n) === w || low(n) === alvo || low(n).split(" ").includes(alvo));
      if (k){ if (k !== c.subrace.replace(/\s*\(.*$/, "")) c.notes = [c.notes, "Variante escrita como \"" + c.subrace + "\" na importação."].filter(Boolean).join("\n"); c.subrace = k; }
    }
    return c;
  }
  const subrOf = c => subrList(c).find(x => x[0] === c.subrace);
  /* lista com opção "Outra…" que abre um campo de texto */
  function listSel(c, k, L, ph){
    const v = c[k] || "", other = c["_o_" + k], custom = v && !L.includes(v) && !other;
    if (!L.length) return '<input data-k="' + k + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '">';
    return '<select data-k="' + k + '" data-list="1"><option value="">—</option>' + L.map(x => '<option' + (x === v ? " selected" : "") + '>' + esc(x) + '</option>').join("") +
      (custom ? '<option selected>' + esc(v) + '</option>' : '') + '<option value="__outra"' + (other ? " selected" : "") + '>Outra…</option></select>' +
      (other ? '<input data-k="' + k + '" value="' + esc(v) + '" placeholder="Escreva aqui" class="other-in">' : '');
  }

  /* Armas do Livro do Jogador 2024 (cap. 6): nome, dano, tipo, propriedades, maestria, peso, custo */
  const WPN = {}; Object.entries(WEAPONS).forEach(([g, l]) => l.forEach(w => WPN[w[0]] = {w, martial: /marciais/.test(g), ranged: /distância/.test(g)}));
  function weaponProf(c, name){
    const x = WPN[name]; if (!x || !x.martial) return true;
    if (["Bárbaro","Guerreiro","Paladino","Patrulheiro","Guardião"].some(n => MC.nivel(c, n))) return true;
    if (c.ed === "2014" && name === "Espada Curta" && MC.nivel(c, "Monge")) return true; // multiclasse de Monge
    const props = x.w[3];
    if (c.ed === "2024" && c.cls === "Ladino") return /Acuidade|Leve/.test(props);
    if (c.ed === "2024" && c.cls === "Monge") return /Leve/.test(props);
    if (c.ed === "2014" && ["Ladino","Bardo"].includes(c.cls)) return ["Besta de Mão","Espada Longa","Rapieira","Espada Curta"].includes(name);
    if (c.ed === "2014" && c.cls === "Monge") return name === "Espada Curta";
    return false;
  }
  const pickSel = (id, groups, label, fmt) => '<select id="' + id + '"><option value="">' + label + '</option>' +
    Object.entries(groups).map(([g, l]) => '<optgroup label="' + g + '">' + l.map(w => '<option value="' + esc(w[0]) + '">' + esc(fmt(w)) + '</option>').join("") + '</optgroup>').join("") + '</select>';

  /* talentos do Guia de Xyleff: escolher acrescenta nome e texto na caixa */
  const xyTal = () => (ESCUDO.data.xyleff || {}).talentos || [];
  const xftPick = () => { const T = xyTal(); if (!T.length) return "";
    const cats = [...new Set(T.map(t => t.cat))];
    return '<div class="bt pick"><select id="pick-xft"><option value="">Talento do Guia de Xyleff…</option>' + cats.map(g => '<optgroup label="' + esc(g) + '">' + T.filter(t => t.cat === g).map(t => '<option>' + esc(t.n) + '</option>').join("") + '</optgroup>').join("") +
      '</select><button type="button" data-act="addxft">Adicionar</button></div>'; };
  const xbPick = () => { const B = ((ESCUDO.data.xyleff || {}).sist || {}).bombas || []; if (!B.length) return "";
    return '<div class="bt pick"><select id="pick-xbm"><option value="">Bomba do Guia de Xyleff…</option>' + B.map(b => '<option>' + esc(b.n) + '</option>').join("") + '</select><button type="button" data-act="addxbm">Adicionar</button></div>' +
      '<div class="bt pick"><select id="pick-xrc"><option value="">Receita herbácea do Guia…</option>' + (((ESCUDO.data.xyleff || {}).sist || {}).receitas || []).map(r => '<option>' + esc(r.n) + '</option>').join("") + '</select><button type="button" data-act="addxrc">Adicionar</button></div>'; };
  const xciPick = () => { const S = ((ESCUDO.data.xyleff || {}).sist || {}).seq || []; if (!S.length) return "";
    return '<div class="bt pick"><select id="pick-xci"><option value="">Característica inicial do Guia…</option>' + S.map(s => '<option>' + esc(s.n) + '</option>').join("") + '</select><button type="button" data-act="addxci">Adicionar</button></div>'; };
  const XSIS = () => ((ESCUDO.data.xyleff || {}).sist || {});
  const xroPick = () => { const S = XSIS().regras || []; if (!S.length) return "";
    return '<div class="bt pick"><select id="pick-xro"><option value="">Regra opcional do Guia…</option>' + S.map(s => '<option>' + esc(s.n) + '</option>').join("") + '</select><button type="button" data-act="addxro">Adicionar</button></div>'; };
  /* modificações de armas: ligadas ao ataque (dado, propriedades, maestria) */
  const XPASSO = ["1", "1d4", "1d6", "1d8", "1d10", "1d12"];
  const xmOpcoes = () => { const S = XSIS(), out = [];
    (S.mods || []).forEach(m => {
      if (m.n === "Dano Extra") ["cortante", "perfurante", "concussão"].forEach(t => out.push([m.n + "|" + t, m.n + ": " + t + " (" + m.custo + ")"]));
      else if (/^Maestria (Adicional|Reconfigurada)$/.test(m.n)) (S.maestrias || []).forEach(x => out.push([m.n + "|" + x.n, m.n + ": " + x.n + " (" + m.custo + ")"]));
      else out.push([m.n + "|", m.n + " (" + m.custo + ")"]);
    }); return out; };
  const xmPick = c => { if (!(XSIS().mods || []).length || !c.attacks.length) return "";
    return '<div class="bt pick"><select id="pick-xma">' + c.attacks.map((a, i) => '<option value="' + i + '">' + esc(a.n || "Ataque " + (i + 1)) + (a.mods && a.mods.length ? " [" + a.mods.length + " mod.]" : "") + '</option>').join("") + '</select><select id="pick-xmm"><option value="">Modificação de arma do Guia…</option>' + xmOpcoes().map(o => '<option value="' + esc(o[0]) + '">' + esc(o[1]) + '</option>').join("") + '</select><button type="button" data-act="addxmd">Aplicar</button><button type="button" data-act="clrxmd">Limpar modificações</button></div>'; };
  /* materiais: bônus/penalidade de ataque e dano (armas), CA (armadura e escudo) */
  const matBonus = m => Math.max(-5, Math.min(3, parseInt(String(m.mod).replace("−", "-"), 10) || 0));
  const xmatPick = c => { const M = XSIS().mats || []; if (!M.length) return "";
    const sg = b => (b > 0 ? "+" : "") + b;
    return '<div class="bt pick"><select id="pick-xmt">' + c.attacks.map((a, i) => '<option value="a' + i + '">' + esc(a.n || "Ataque " + (i + 1)) + '</option>').join("") + '<option value="arm">Armadura</option><option value="esc">Escudo</option></select><select id="pick-xmv"><option value="">Material do Guia…</option><option value="-">Nenhum (remover)</option>' + M.map((m, i) => '<option value="' + i + '">' + esc(m.n) + ' (' + esc(m.g) + ', ' + sg(matBonus(m)) + ')</option>').join("") + '</select><button type="button" data-act="addxmt">Aplicar material</button></div>'; };
  const recHTML = c => { const R = c.rec || [], X = (ESCUDO.data.xyleff || {}).texto || {}, C = (ESCUDO.data.xyleff || {}).car || {base:{}, sub:{}}, lista = [];
    // só as características da classe e da subclasse escolhida, até o nível de cada classe
    ESCUDO.multi.lista(c).forEach(x => (C.base[x.cls] || []).concat(((C.sub[x.cls] || {})[x.sub]) || []).forEach(([n, nome]) => {
      const k = x.cls + "|" + n + "|" + nome; if (n <= x.lvl && /descanso (curto|longo)/i.test(X[k] || "")) lista.push(k); }));
    return '<div class="bt"><b>Recursos de classe</b> ' + R.map((r, i) => '<div class="atr">' + inp("rec." + i + ".n", r.n) + num("rec." + i + ".used", r.used || 0, 'min="0" aria-label="Usados"') + ' / ' + num("rec." + i + ".max", r.max || 1, 'min="0" aria-label="Máximo"') + '<small>' + (r.rec === "curto" ? "desc. curto" : "desc. longo") + '</small><button type="button" class="x" data-act="delrec" data-i="' + i + '" aria-label="Tirar recurso">×</button></div>').join("") +
      '</div><div class="bt pick"><select id="pick-xrec"><option value="">Habilidade de classe com descanso…</option>' + lista.map(k => '<option value="' + esc(k) + '">' + esc(k.split("|")[2] + " (" + k.split("|")[0] + " " + k.split("|")[1] + ")") + '</option>').join("") + '</select><button type="button" data-act="addxrec">Controlar uso</button><button type="button" data-act="addrecblank">+ recurso em branco</button></div>'; };
  /* Geminar (dois jogadores) e Omnimorfo (material absorvido) */
  const racaXHTML = c => { const sp = c.species || "";
    if (/^Geminar/.test(sp)){ if (!c.gem) c.gem = {hp: 0, ac: 0}; const g = c.gem, hp = (+hpMax(c) || 0) + (+g.hp || 0), ca = Math.min(ac(c), +g.ac || ac(c));
      return '<div class="bt"><b>Geminar: parceiro</b> <label>PV máx. do parceiro' + num("gem.hp", g.hp || 0, 'min="0"') + '</label><label>CA do parceiro' + num("gem.ac", g.ac || 0, 'min="0"') + '</label>' +
        '<p class="note">Corpo único: PV combinados <b>' + hp + '</b> · CA do corpo (a menor das duas) <b>' + ca + '</b>. Só uma concentração por vez; deslocamento, exaustão e testes contra a morte são compartilhados; sintonização de 2 itens por jogador.</p></div>'; }
    if (/^Omnimorfo/.test(sp)){ const M = XSIS().mats || [], o = c.omniMat ? M.find(m => m.n === c.omniMat) : null;
      return '<div class="bt pick"><b>Omnimorfo</b> <select id="pick-xom"><option value="">Material absorvido…</option>' + M.map(m => '<option' + (m.n === c.omniMat ? " selected" : "") + '>' + esc(m.n) + '</option>').join("") + '</select><button type="button" data-act="omnimat">Absorver</button><button type="button" data-act="omniarma">Adicionar arma natural</button>' +
        (o ? '<p class="note"><b>' + esc(o.n) + '</b> (tier ' + esc(o.tier) + '): ' + esc(o.desc) + ' — a pele conta como esse material (resistências e imunidades; sem o bônus de CA do material). Dura 1 hora.</p>' : '<p class="note">Escolha o material absorvido para ver as propriedades que sua pele ganha.</p>') + '</div>'; }
    return ""; };
  const xmPasso = d => { const m = String(d).match(/^([^ ]+)( .*)?$/); if (!m) return d; const k = m[1] === "1" ? 0 : XPASSO.indexOf(m[1]); if (k < 0 || k >= XPASSO.length - 1) return d; return XPASSO[k + 1] + (m[2] || ""); };
  const xmRecalc = a => { const b = a.mbase; if (!b) return; let dice = b.dice, props = b.props ? b.props.split(", ").filter(Boolean) : [], mast = b.mast ? [b.mast] : [];
    const add = p => { if (!props.includes(p)) props.push(p); };
    (a.mods || []).forEach(k => { const [n, arg] = k.split("|");
      if (n === "Dano Extra") add("Dano extra: " + arg + " (à escolha)");
      else if (n === "Estrutura leve") add("Estrutura leve (peso −25%)");
      else if (n === "Câmara Expandida") { dice = dice.replace(/^([^ ]+)/, "$1+1d10"); add("Câmara Expandida (+1d10; Emperrado +3; empurra 1,5 m)"); }
      else if (n === "Remoção de Maestria") { mast = []; dice = xmPasso(dice); add("Maestria removida (dado +1 passo)"); }
      else if (n === "Maestria Adicional") { if (mast.length < 2) mast.push(arg); }
      else if (n === "Maestria Reconfigurada") { mast = mast.length ? [arg].concat(mast.slice(1)) : [arg]; }
      else if (n === "Espaço") { add("Espaço"); dice = xmPasso(dice); }
      else if (n === "Arremesso") add("Arremesso (6/18)");
      else if (n === "Rajada") { add("Rajada"); add("Emperrado (10)"); }
      else if (["Tensão", "Retorno", "Alcance", "Flexível", "Montaria"].includes(n)) add(n);
      else add("Mod: " + n); });
    a.dice = dice; a.props = props.join(", "); a.mast = mast.join(" / "); };
  function blank(ed){
    if (ed === "op") return opDefaults(Object.assign(blank("2024"), {ed:"op"}));
    if (ed === "t20") return T20.defaults(Object.assign(blank("2024"), {ed:"t20"}));
    if (ed === "dh") return DH.defaults(Object.assign(blank("2024"), {ed:"dh"}));
    return {id:uid(), ed: ed || "2024", name:"Novo personagem", player:"", cls:"", sub:"", lvl:1, species:"", bg:"", align:"", feat:"",
      subrace:"", base:{for:8,des:8,con:8,int:8,sab:8,car:8}, bonus:{for:0,des:0,con:0,int:0,sab:0,car:0}, bgasi:{},
      skills:{}, armor:"nenhuma", shield:false, acMisc:0, speed:"", hpMode:"auto", hpMax:0, hp:null, temp:0, ds:0, df:0, hdUsed:0, insp:false,
      attacks:[], hpRolls:{}, spells:{}, slotsUsed:{}, equip:"", coins:{pc:0,pp:0,pe:0,po:0,pl:0}, feats:"", langs:"", traits:"", notes:"", img:"", lore:""};
  }

  let D;
  try { D = JSON.parse(localStorage.getItem(KEY)); } catch(e){ D = null; }
  if (!D || !Array.isArray(D.chars) || !D.chars.length) D = {chars:[blank()], cur:null};
  if (!D.chars.find(c => c.id === D.cur)) D.cur = D.chars[0].id;
  D.chars.forEach(normNomes);

  const save = () => { const cc = D.chars.find(c => c.id === D.cur); if (cc) cc.upd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(D)); } catch(e){ toast("Não deu para salvar no navegador. Faça um backup em Configurações."); } };
  let tt; function toast(m){ $("ch-toast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("ch-toast").textContent = "", 5000); }
  const C = () => D.chars.find(c => c.id === D.cur);

  /* ---------- cálculos ---------- */
  function bonusOf(c){
    if (c.ed === "2024"){ const b = {}; AB.forEach(a => b[a] = +(c.bgasi[a]||0)); return b; }
    return c.bonus;
  }
  const score = (c,a) => (+c.base[a]||0) + (+bonusOf(c)[a]||0);
  const mod = (c,a) => Math.floor((score(c,a) - 10) / 2);
  const prof = c => 2 + Math.floor((Math.max(1,c.lvl) - 1) / 4);
  // Cavaleiro Arcano/Místico e Trapaceiro Arcano: conjuradores de um terço, com a lista de Mago, a partir do nível 3
  const THIRD = {"Guerreiro":["Cavaleiro Místico","Cavaleiro Arcano"], "Ladino":["Trapaceiro Arcano"]};
  const MC = ESCUDO.multi;
  const cd1 = c => { let d = CLASSES[c.cls] || {hd:8,saves:[],n:0,sk:[]};
    // Invocador (Guia de Xyleff): conjura com Inteligência (lista de Mago) ou Carisma (lista de Feiticeiro)
    if (c.cls === "Invocador" && c.invCar === "car") d = Object.assign({}, d, {cast:"car", list:"Feiticeiro"});
    return c.lvl >= 3 && (THIRD[c.cls] || []).includes(c.sub) ? Object.assign({}, d, {cast:"int", kind:"third", list:"Mago"}) : d; };
  const conjuradores = c => MC.lista(c).map(x => ({x, d:cd1(MC.vista(c, x))})).filter(y => y.d.cast);
  // dados da 1ª classe (salvaguardas etc.); se ela não conjura mas outra sim, empresta o atributo de conjuração
  const cd = c => { if (!MC.tem(c)) return cd1(c);
    const d = cd1(MC.vista(c, MC.lista(c)[0])), o = d.cast ? null : conjuradores(c)[0];
    return o ? Object.assign({}, d, {cast:o.d.cast}) : d; };
  // um Dado de Vida por nível do personagem, na ordem das classes
  const dados = c => MC.tem(c) ? MC.lista(c).flatMap(x => Array(x.lvl).fill((CLASSES[x.cls] || {hd:8}).hd)) : Array(Math.max(1, c.lvl)).fill(cd(c).hd);
  function skillTotal(c, k){
    const st = +(c.skills[k]||0), p = prof(c);
    let t = mod(c, SK[k][2]) + (st === 2 ? 2*p : st === 1 ? p : 0);
    if (!st && MC.nivel(c, "Bardo") >= 2) t += Math.floor(p/2);
    return t;
  }
  function hpAuto(c){
    if (!CLASSES[c.cls]) return 0;
    const [d, ...resto] = dados(c), m = mod(c,"con"), L = Math.max(1, c.lvl);
    let v = c.hpMode === "rolled" ? rolledHP(c) : Math.max(1, resto.reduce((s, h) => s + h/2 + 1 + m, d + m));
    if (c.ed === "2024" ? /^Anão/.test(c.species) : c.subrace === "Anão da Colina") v += L;
    if (c.ed === "2024" && temTalento(c, "Vigoroso")) v += 2 * L;
    return v;
  }
  const hpMax = c => c.hpMode === "manual" ? (+c.hpMax || 1) : hpAuto(c);
  const withEmpty = (list, label) => [["", label]].concat(list.map(x => [x, x]));
  function ac(c){
    const [, baseAC, cap] = ARMOR[c.armor] || ARMOR.nenhuma;
    // Bárbaro e Monge sem armadura: a Defesa sem Armadura vale sozinha (o Monge perde com escudo)
    // Multiclasse: não se somam. Na 5.0 vale a primeira que você ganhou; na 5.5 você escolhe (fica a maior).
    const semEscudoMonge = x => x !== "Monge" || !c.shield;
    let fontes = MC.tem(c) ? MC.lista(c).filter(x => (CLASSES[x.cls] || {}).ac) : (cd(c).ac ? [{cls:c.cls}] : []);
    if (c.ed === "2014") fontes = fontes.slice(0, 1);
    const nua = !c.armor || c.armor === "nenhuma";
    const valor = x => 10 + mod(c,"des") + mod(c, CLASSES[x.cls].ac);
    const validas = fontes.filter(x => c.armor === "defesa" || semEscudoMonge(x.cls));
    let v, semBonusEscudo = false;
    if ((c.armor === "defesa" || nua) && validas.length){
      const melhor = validas.reduce((a, b) => valor(b) > valor(a) ? b : a);
      v = valor(melhor); semBonusEscudo = c.armor === "defesa" && melhor.cls === "Monge";
    }
    else if (c.armor === "defesa") v = 10 + mod(c,"des");
    else v = baseAC + Math.min(mod(c,"des"), cap);
    if (nua && c.species === "Petralith (Xyleff)") v = Math.max(v, 12 + mod(c,"con"));   // Defesa sem Armadura da raça
    // Colégio da Dança (5.5, Bardo 3+): Ginga Fascinante, sem armadura nem escudo = 10 + Des + Car
    const bardo = (MC.tem(c) ? MC.lista(c) : [{cls:c.cls, lvl:c.lvl, sub:c.sub}]).find(x => x.cls === "Bardo");
    if (c.ed === "2024" && nua && !c.shield && bardo && bardo.sub === "Colégio da Dança" && +bardo.lvl >= 3) v = Math.max(v, 10 + mod(c,"des") + mod(c,"car"));
    let matA = !nua && c.armor !== "defesa" && c.matArm ? +c.matArm.b || 0 : 0; const matE = c.shield && c.matEsc ? Math.max(-2, +c.matEsc.b || 0) : 0;
    if (matA < 0 && -matA > baseAC){ v = 10 + mod(c,"des"); matA = 0; }
    return v + matA + matE + (c.shield && !semBonusEscudo ? 2 : 0) + (+c.acMisc||0);
  }
  /* o personagem tem o talento? o de origem e os escolhidos (campo talento) ou o nome com maiúscula na caixa de características */
  function temTalento(c, nome){
    if (String(c.feat || featOf(c)).split(/\s*\+\s*/).includes(nome)) return true;
    return new RegExp("(^|[^\\wÀ-ú])" + nome + "([^\\wÀ-ú]|$)").test(String(c.feats || ""));
  }
  /* Alerta: 5.5 soma o bônus de proficiência; 5.0 soma +5 */
  const initiative = c => mod(c,"des") + (temTalento(c, "Alerta") ? (c.ed === "2024" ? prof(c) : 5) : 0);
  function featOf(c){ return c.ed === "2024" && BG24[c.bg] ? BG24[c.bg][2] : ""; }
  function speedOf(c){
    if (c.speed) return c.speed;
    const v = (subrOf(c) || [])[2] || (c.ed === "2024" ? SPECIES24[c.species] : (RACES14[c.species]||[])[0]);
    // deslocamento de classe (5.5): Movimento Rápido (pág. 58) e Movimento sem Armadura (pág. 166)
    let mais = 0;
    if (c.ed === "2024"){
      const arm = ARMOR[c.armor] || ARMOR.nenhuma, pesada = c.armor !== "defesa" && arm[2] === 0;
      const barb = MC.nivel(c, "Bárbaro"), monge = MC.nivel(c, "Monge");
      if (barb >= 5 && !pesada) mais += 3;
      if (monge >= 2 && !c.shield && (!c.armor || c.armor === "nenhuma" || c.armor === "defesa")) mais += monge >= 18 ? 9 : monge >= 14 ? 7.5 : monge >= 10 ? 6 : monge >= 6 ? 4.5 : 3;
    }
    const n = parseFloat(String(v || 9).replace(",", "."));
    return mais && n ? String(n + mais).replace(".", ",") + " m" : v ? String(v).replace(".", ",") + " m" : "9 m";
  }
  function slotsDe(c){ // uma classe só
    const d = cd1(c), L = Math.max(1, Math.min(20, c.lvl));
    if (!d.cast) return null;
    if (d.kind === "pact" && d.pactTab) return {pact:true, n:d.pactTab.n[L-1], lv:d.pactTab.lv[L-1]};
    if (d.kind === "pact"){
      const n = L >= 17 ? 4 : L >= 11 ? 3 : L >= 2 ? 2 : 1;
      const lv = L >= 9 ? 5 : Math.ceil(L/2);
      return {pact:true, n, lv};
    }
    let eff = L;
    if (d.kind === "third") eff = Math.ceil(L/3);
    if (d.kind === "halfup") eff = Math.ceil(L/2);
    if (d.kind === "half") eff = c.ed === "2014" && L < 2 ? 0 : Math.ceil(L/2);
    return {pact:false, row: SLOTS[eff] || []};
  }
  /* multiclasse (cap. 2 do 5.5, cap. 6 do 5.0): com duas ou mais classes de Conjuração, soma os níveis na tabela;
     a Magia de Pacto do Bruxo fica à parte (campo pacto) */
  function slotsOf(c){
    if (!MC.tem(c)) return slotsDe(c);
    const cs = conjuradores(c), bruxo = cs.find(y => y.d.kind === "pact"), pacto = bruxo ? slotsDe(MC.vista(c, bruxo.x)) : null;
    const outras = cs.filter(y => y.d.kind !== "pact" && !(c.ed === "2014" && y.d.kind === "half" && y.x.lvl < 2));
    if (!outras.length) return pacto;
    let r;
    if (outras.length === 1) r = slotsDe(MC.vista(c, outras[0].x));
    else {
      const eff = outras.reduce((s, {x, d}) => s + (d.kind === "full" ? x.lvl : d.kind === "third" ? Math.floor(x.lvl/3)
        : d.kind === "half" && c.ed === "2014" ? Math.floor(x.lvl/2) : Math.ceil(x.lvl/2)), 0);
      r = {pact:false, row: SLOTS[eff] || []};
    }
    if (pacto) r.pacto = pacto;
    return r;
  }
  // maior círculo que uma classe, sozinha, alcança
  function circuloDe(c){
    const sl = slotsDe(c); if (!sl) return 0;
    const arc = c.cls === "Bruxo" ? [11,13,15,17].filter(n => c.lvl >= n).length : 0;
    return (sl.pact ? sl.lv : sl.row.length) + arc;
  }
  const hdTexto = c => { const n = {}; dados(c).forEach(h => n[h] = (n[h] || 0) + 1);
    return Object.keys(n).sort((a, b) => b - a).map(h => n[h] + "d" + h).join(" + "); };
  MC.hdTexto = hdTexto;
  // Dados de Vida gastos por tamanho (c.hdBy); c.hdUsed é a soma
  function usadosHD(c){
    const tem = {}; dados(c).forEach(h => tem[h] = (tem[h] || 0) + 1);
    const por = c.hdBy || (c.hdBy = {}), soma = () => Object.keys(tem).reduce((s, h) => s + (por[h] || 0), 0);
    Object.keys(por).forEach(h => { por[h] = Math.max(0, Math.min(tem[h] || 0, por[h] || 0)); if (!tem[h]) delete por[h]; });
    if (soma() !== (+c.hdUsed || 0)){
      let falta = +c.hdUsed || 0;
      Object.keys(tem).sort((a, b) => b - a).forEach(h => { por[h] = Math.min(tem[h], falta); falta -= por[h]; });
    }
    return {tem, por};
  }
  function bgCheck(c){
    if (c.ed !== "2024" || !BG24[c.bg]) return "";
    const vals = BG24[c.bg][0].split(" ").map(a => +(c.bgasi[a]||0)).sort().join(",");
    if (vals === "0,1,2" || vals === "1,1,1") return "";
    return "Distribua +2 e +1, ou +1 nos três.";
  }
  function pointBuy(c){
    let t = 0;
    for (const a of AB){ const v = +c.base[a]; if (!(v in PB)) return null; t += PB[v]; }
    return t;
  }

  /* ---------- formulário ---------- */
  const inp = (k, v, attrs = "") => '<input data-k="' + k + '" value="' + esc(v) + '" ' + attrs + '>';
  const num = (k, v, attrs = "") => '<input type="number" data-k="' + k + '" value="' + esc(v) + '" ' + attrs + '>';
  const sel = (k, opts, v) => '<select data-k="' + k + '">' + opts.map(o => Array.isArray(o) ? '<option value="' + esc(o[0]) + '"' + (o[0] == v ? " selected" : "") + '>' + esc(o[1]) + '</option>' : '<option' + (o == v ? " selected" : "") + '>' + esc(o) + '</option>').join("") + '</select>';
  const ROLL = /^(mod-|sv-|sk-|satk-|atk-|dmg-|oat-|osk-|oatk-|odmg-|tat-|tsk-|tatk-|tdmg-)|^(init|satk|oini|tini)$/;
  const out = (id, cls = "") => ROLL.test(id)
    ? '<span class="o rl ' + cls + '" data-out="' + id + '" role="button" tabindex="0" title="Clique para rolar"></span>'
    : '<span class="o ' + cls + '" data-out="' + id + '"></span>';

  /* idiomas da espécie/raça e da classe: preenche enquanto o campo está vazio ou ainda tem o texto automático */
  function idiomasAuto(c){
    if (!ESCUDO.idiomas || (c.ed !== "2024" && c.ed !== "2014") || (!c.species && !c.cls)) return;
    const r = ESCUDO.idiomas(c.ed, c.species, c.subrace, MC.tem(c) ? MC.lista(c).map(x => x.cls) : [c.cls]);
    const t = r.fixos.join(", ") + (r.mais ? " e mais " + r.mais + " à escolha" : "");
    if (!(c.langs || "").trim() || c.langs === c._langsAuto){ c.langs = t; c._langsAuto = t; }
  }
  /* ---------- inventário ---------- */
  const CATS_INV = ["Armas", "Armaduras", "Munição", "Consumíveis", "Equipamento", "Mágicos", "Tesouros", "Outros"];
  const kg = t => { const m = String(t || "").replace(",", ".").match(/([\d.]+)\s*(kg|g)\b/); return m ? (m[2] === "g" ? +m[1] / 1000 : +m[1]) : 0; };
  function catalogo(n){
    const w = WPN[n] && WPN[n].w; if (w) return {cat:"Armas", peso:kg(w[5]), w};
    for (const [g, L] of Object.entries(GEAR)){ const x = L.find(y => y[0] === n); if (x) return {cat: /^Armadura|^Escudo/.test(g) ? "Armaduras" : g === "Munição" ? "Munição" : g === "Consumíveis" ? "Consumíveis" : "Equipamento", peso:kg(x[1]), g:x}; }
    return null;
  }
  const pesoInv = c => (c.bag || []).reduce((a, x) => a + (+x.peso || 0) * (+x.q || 0), 0);
  const pesoMoedas = c => Object.values(c.coins || {}).reduce((a, b) => a + (+b || 0), 0) / 50 * 0.5;
  function invHTML(c){
    c.bag = c.bag || [];
    const L = c.bag.map((x, i) => [x, i]), For = (c.base.for || 10) + (c.bonus.for || 0) + (c.bgasi && +c.bgasi.for || 0);
    const total = pesoInv(c) + pesoMoedas(c), cap = For * 7.5, fmt = n => (Math.round(n * 10) / 10).toLocaleString("pt-BR");
    const grupos = CATS_INV.map(g => [g, L.filter(([x]) => (x.cat || "Outros") === g).sort((a, b) => (b[0].fav ? 1 : 0) - (a[0].fav ? 1 : 0) || String(a[0].n).localeCompare(b[0].n, "pt"))]).filter(g => g[1].length);
    const linha = ([x, i]) => { const cat = catalogo(x.n), w = cat && cat.w, eqv = x.cat === "Armas" || x.cat === "Armaduras";
      return '<div class="bagr' + (x.eq ? " eq" : "") + '"><button type="button" class="x inv-fav" data-act="bagfav" data-i="' + i + '" aria-pressed="' + !!x.fav + '" title="Favorito">' + (x.fav ? "★" : "☆") + '</button>' +
        '<span class="inv-n"><input data-k="bag.' + i + '.n" value="' + esc(x.n) + '" aria-label="Item">' + (w ? '<small>' + esc(w[1] + " " + w[2] + (w[3] && w[3] !== "—" ? " · " + w[3] : "") + (w[4] ? " · Maestria: " + w[4] : "")) + '</small>' : cat && cat.g && cat.g[4] ? '<small>' + esc(cat.g[4]) + '</small>' : "") + '</span>' +
        '<span class="inv-q"><button type="button" class="x" data-act="bagq" data-i="' + i + '" data-d="-1" aria-label="Menos um">−</button><input type="number" min="0" data-k="bag.' + i + '.q" value="' + (+x.q || 0) + '" aria-label="Quantidade"><button type="button" class="x" data-act="bagq" data-i="' + i + '" data-d="1" aria-label="Mais um">+</button></span>' +
        '<input type="number" min="0" step="0.05" data-k="bag.' + i + '.peso" value="' + (+x.peso || 0) + '" aria-label="Peso em kg" title="kg cada">' +
        '<select data-k="bag.' + i + '.cat" aria-label="Categoria">' + CATS_INV.map(g => '<option' + ((x.cat || "Outros") === g ? " selected" : "") + '>' + g + '</option>').join("") + '</select>' +
        (eqv ? '<label class="inv-eq" title="Equipado"><input type="checkbox" data-k="bag.' + i + '.eq"' + (x.eq ? " checked" : "") + '> Equip.</label>' : '<span></span>') +
        '<span class="inv-ac"><button type="button" class="x" data-act="bagbau" data-i="' + i + '" title="Mandar para o baú do grupo">baú</button><button type="button" class="x" data-act="bagdel" data-i="' + i + '" aria-label="Tirar ' + esc(x.n) + '">×</button></span></div>'; };
    return '<section class="csb cs-inv"><h2>Inventário</h2>' +
      '<p class="inv-peso' + (total > cap ? " over" : "") + '">Carga <b>' + fmt(total) + ' kg</b> de ' + fmt(cap) + ' kg (Força ' + For + ' × 7,5)' + (pesoMoedas(c) >= .05 ? ' · moedas ' + fmt(pesoMoedas(c)) + ' kg' : "") + (total > cap ? ' · <b>acima da capacidade</b>' : "") + '</p>' +
      (grupos.length ? '<div class="inv-h"><span></span><span>Item</span><span>Qtd</span><span>kg</span><span>Categoria</span><span></span><span></span></div>' + grupos.map(([g, R]) => '<div class="inv-g">' + g + '</div>' + R.map(linha).join("")).join("") : '<p class="note">Nada no inventário. Adicione abaixo, ou passe o equipamento em texto para cá.</p>') +
      '<div class="bt pick inv-add"><input id="bag-n" list="bag-dl" placeholder="Nome do item (da lista do livro ou próprio)" aria-label="Novo item"><input id="bag-q" type="number" min="1" value="1" aria-label="Quantidade"><button type="button" data-act="bagadd">Adicionar</button></div>' +
      '<datalist id="bag-dl">' + Object.keys(WPN).concat(Object.values(GEAR).flat().map(g => g[0])).map(n => '<option value="' + esc(n) + '">').join("") + '</datalist>' +
      '<p class="note">Marcar uma armadura ou o escudo como equipado muda a CA; marcar uma arma cria o ataque dela.</p></section>';
  }
  function poeNaBolsa(c, n, q){
    c.bag = c.bag || [];
    const cat = catalogo(n), ig = c.bag.find(x => x.n.toLowerCase() === n.toLowerCase());
    if (ig){ ig.q = (+ig.q || 0) + q; return ig; }
    const x = {n, q, peso: cat ? cat.peso : 0, cat: cat ? cat.cat : "Outros", eq:false, fav:false};
    c.bag.push(x); return x;
  }
  function equipa(c, i, v){
    const x = c.bag[i]; if (!x) return;
    const cat = catalogo(x.n);
    if (cat && cat.g && cat.g[3] === "escudo"){ x.eq = v; c.shield = v; toast(v ? "Escudo equipado: +2 na CA." : "Escudo guardado."); return; }
    if (cat && cat.g && cat.g[3]){ c.bag.forEach(y => { const k = catalogo(y.n); if (y !== x && k && k.g && k.g[3] && k.g[3] !== "escudo") y.eq = false; }); x.eq = v;
      if (v) c.armor = cat.g[3]; else if (c.armor === cat.g[3]) c.armor = "nenhuma"; toast(v ? x.n + " vestida. A CA foi recalculada." : x.n + " tirada."); return; }
    if (cat && cat.w){ x.eq = v; const tem = c.attacks.findIndex(a => a.n === x.n);
      if (v && tem < 0){ addWeapon(c, x.n); toast(x.n + ": ataque criado."); } else if (!v && tem >= 0){ c.attacks.splice(tem, 1); toast(x.n + ": ataque tirado."); } return; }
    x.eq = v;
  }
  function textoParaBolsa(c){
    const linhas = String(c.equip || "").split(/\n+/).map(l => l.replace(/^\s*[-*•]\s*/, "").trim()).filter(Boolean);
    let n = 0;
    linhas.forEach(l => {
      let q = 1, nome = l.replace(/\s*\(.*?\)\s*$/, "").replace(/:.*$/, "").trim();
      const m = nome.match(/^(\d+)\s*[x×]?\s+(.+)$/i); if (m){ q = +m[1]; nome = m[2]; }
      const po = nome.match(/^(\d+)\s*(PO|PP|PC|PE|PL)$/i); if (po){ c.coins[po[2].toLowerCase()] = (+c.coins[po[2].toLowerCase()] || 0) + +po[1]; return; }
      if (!catalogo(nome) && /s$/.test(nome) && catalogo(nome.replace(/s$/, ""))) nome = nome.replace(/s$/, "");
      if (!catalogo(nome) && /es$/.test(nome) && catalogo(nome.replace(/es$/, ""))) nome = nome.replace(/es$/, "");
      const x = poeNaBolsa(c, nome, q);
      const k = catalogo(nome);
      if (k && k.g && k.g[3] && (k.g[3] === "escudo" ? c.shield : c.armor === k.g[3])) x.eq = true;
      if (k && k.w && c.attacks.some(a => a.n === nome)) x.eq = true;
      n++;
    });
    c.equip = "";
    return n;
  }
  ESCUDO.equipTexto = c => [(c.bag || []).map(x => ((+x.q || 0) > 1 ? x.q + " " : "") + x.n + (x.eq ? " (equipado)" : "")).join("\n"), c.equip || ""].filter(t => String(t).trim()).join("\n");

  /* a opção Daggerheart só aparece no seletor Sistema com o pacote importado (a ficha DH já traz a própria) */
  function sistemaDH(){
    const s = document.querySelector('#sheet select[data-k="ed"]'); if (!s || !DH || !C() || C().ed === "dh") return;
    const o = s.querySelector('option[value="dh"]');
    if (DH.pacote() && !o) s.add(new Option("Daggerheart", "dh"));
    else if (!DH.pacote() && o) o.remove();
  }
  function renderSheet(){ desenhaSheet(); sistemaDH(); }
  function desenhaSheet(){
    if (C().ed === "dh") return DH.render(C());
    if (C().ed === "op") return opRender(C());
    if (C().ed === "t20") return T20.render(C());
    const c = C(), ed = c.ed, d = cd(c);
    idiomasAuto(c);
    const bgs = ed === "2024" ? Object.keys(BG24) : Object.keys(BG14);
    const sp = ed === "2024" ? Object.keys(SPECIES24) : Object.keys(RACES14);
    const clsSk = classSkills(c.cls, ed);
    const P = {};
    P.id = '<section class="csb cs-id"><h2>Identidade</h2><div class="g">' +
      '<label>Sistema' + sel("ed", [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"],["t20","Tormenta20"]], ed) + '</label>' +
      '<label class="w3">Nome' + inp("name", c.name) + '</label>' +
      '<label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      (ESCUDO.fundosDnd ? '<label class="w2">Modelo do PDF' + sel("fundo", [["renascenca","Renascença"],["renascencapb","Renascença preto e branco"],["nouveau","Floral"],["arte","Arte do site"]], c.fundo || "renascenca") + '</label>' : '') +
      '<label class="w2">Classe' + sel("cls", withEmpty(classList(ed), "Escolha a classe"), c.cls) + '</label>' +
      '<label class="w2">Subclasse' + listSel(c, "sub", subList(c), "Escolha a classe primeiro") + '</label>' +
      '<label>' + (MC.tem(c) ? "Nível de " + esc(c.cls) : "Nível") + (MC.tem(c) ? num("lvl1", MC.lista(c)[0].lvl, 'min="1" max="20"') : num("lvl", c.lvl, 'min="1" max="20"')) + '</label>' +
      (MC.lista(c).some(x => x.cls === "Invocador") ? '<label class="w2">Conjuração do Invocador' + sel("invCar", [["int","Inteligência (lista de Mago)"],["car","Carisma (lista de Feiticeiro)"]], c.invCar || "int") + '</label>' : "") +
      MC.html(c, {classes: classList(ed), subs: n => subList({ed, cls:n}), notas: MC.notasDnd(c, a => score(c, a))}) +
      '<label class="w2">' + (ed === "2024" ? "Espécie" : "Raça") + listSel(c, "species", sp, "") + '</label>' +
      '<label class="w2">' + (ed === "2024" ? "Linhagem" : "Sub-raça") + listSel(c, "subrace", subrList(c).map(x => x[0]), c.species ? "Sem sub-raça" : "Escolha a " + (ed === "2024" ? "espécie" : "raça")) + '</label>' +
      '<label class="w2">Antecedente' + listSel(c, "bg", bgs, "") + '</label>' +
      '<label class="w2">Alinhamento' + listSel(c, "align", ALIGN, "") + '</label>' +
      (ed === "2024" ? '<label class="w3">Talento de origem' + listSel(Object.assign({}, c, {feat: c.feat || featOf(c)}), "feat", [...new Set(Object.values(BG24).map(b => b[2]))].sort((a, b) => a.localeCompare(b)), "") + '</label>' : "") +
      '</div></section>';

    // retrato (coluna da esquerda) e história
    P.hero = '<section class="csb cs-hero"><h2><span>Nível ' + c.lvl + '</span><em>' + (ed === "2024" ? "D&D 5.5" : "D&D 5.0") + '</em></h2>' +
      '<div class="pt">' + (c.img ? '<img src="' + c.img + '" alt="Retrato de ' + esc(c.name) + '">' : '<div class="pt-empty">Sem retrato</div>') + '</div>' +
      '<div class="hero-n" data-out="hero-name"></div><div class="hero-s" data-out="hero-sub"></div>' +
      '<div class="bt pt-bt"><label class="pt-up">' + (c.img ? "Trocar retrato" : "Escolher retrato") + '<input type="file" accept="image/*" id="pt-file" hidden></label>' +
        (c.img ? '<button type="button" data-act="delimg">Tirar</button>' : '') + '</div></section>';
    P.lore = '<section class="csb cs-lore"><h2>História</h2>' +
      '<textarea class="lore" data-k="lore" rows="12" placeholder="De onde veio, o que perdeu, o que procura, quem deixou para trás…">' + esc(c.lore || "") + '</textarea></section>';

    // atributos
    P.ab = '<section class="csb cs-ab"><h2>Atributos</h2><div class="radar" id="radar" aria-hidden="true"></div><div class="abs">' + AB.map(a => {
      const bonusCell = ed === "2024"
        ? (BG24[c.bg] && BG24[c.bg][0].split(" ").includes(a) ? sel("bgasi." + a, [["0","—"],["1","+1"],["2","+2"]], String(c.bgasi[a]||0)) : '<span class="o dim">—</span>')
        : num("bonus." + a, c.bonus[a], 'min="-5" max="5"');
      return '<div class="ab"><div class="abn" title="' + ABN[a] + '">' + ABS[a] + '</div>' + out("mod-" + a, "big") +
        '<div class="abrow"><label>Base' + num("base." + a, c.base[a], 'min="1" max="30"') + '</label><label>' + (ed === "2024" ? "Antec." : "Raça") + bonusCell + '</label></div>' +
        '<div class="abt">Valor ' + out("sc-" + a) + '</div></div>';
    }).join("") + '</div><p class="note" data-out="abnote"></p>' +
      '<div class="bt"><button type="button" data-act="std"' + (STD[c.cls] ? "" : " hidden") + '>Usar a sugestão da classe</button></div>' +
      (ed === "2014" && RACES14[c.species] ? '<div class="bt"><button type="button" data-act="race">Aplicar bônus de ' + esc(c.subrace || c.species) + '</button></div>' : "") +
      '</section>';

    // combate
    P.cb = '<section class="csb cs-cb"><h2>Combate</h2><div class="stats">' +
      '<div class="st"><span>CA</span>' + out("ac","big") + '</div>' +
      '<div class="st"><span>Iniciativa</span>' + out("init","big") + '</div>' +
      '<div class="st"><span>Deslocamento</span><input class="bigin" data-k="speed" placeholder="' + esc(speedOf({...c, speed:""})) + '" value="' + esc(c.speed) + '"></div>' +
      '<div class="st"><span>Proficiência</span>' + out("prof","big") + '</div>' +
      '<div class="st"><span>Percepção passiva</span>' + out("pp","big") + '</div>' +
      '</div><div class="g">' +
      '<label class="w2">Armadura' + sel("armor", Object.entries(ARMOR).map(([k,v]) => [k, v[0]]), c.armor) + '</label>' +
      '<label class="inl"><input type="checkbox" data-k="shield"' + (c.shield ? " checked" : "") + '> Escudo</label>' +
      '<label>Bônus na CA' + num("acMisc", c.acMisc) + '</label>' +
      '</div><div class="hpline"><span>PV</span><b data-out="hpnow"></b></div><div class="hpbar"><i></i></div><div class="hpbox">' +
      '<div class="st"><span>PV máximo</span>' + out("hpmax","big") + '</div>' +
      '<div class="hpdo"><input type="number" min="0" id="hp-amt" placeholder="Valor" aria-label="Valor de dano ou cura">' +
        '<button type="button" class="minus" data-act="hpdmg">Dano</button><button type="button" class="plus" data-act="hpheal">Cura</button>' +
        '<button type="button" data-act="hpfull" title="Volta ao PV máximo">Encher</button></div>' +
      '<label>PV temp.' + num("temp", c.temp) + '</label>' +
      '<label>Cálculo do PV' + sel("hpMode", [["auto","Média automática"],["rolled","Rolado"],["manual","Manual"]], c.hpMode) + '</label>' +
      (c.hpMode === "manual" ? '<label>PV máx. manual' + num("hpMax", c.hpMax) + '</label>' : "") +
      hpRollsHTML(c) +
      '<div class="st"><span>Dados de Vida</span>' + out("hd") + '</div>' +
      (MC.tem(c) && new Set(dados(c)).size > 1 ? Object.keys(usadosHD(c).tem).sort((a, b) => b - a).map(h => '<label>Gastos d' + h + num("hdBy." + h, usadosHD(c).por[h] || 0, 'min="0"') + '</label>').join("")
        : '<label>Gastos' + num("hdUsed", c.hdUsed, 'min="0"') + '</label>') +
      restHTML(c) +
      '<label class="inl"><input type="checkbox" data-k="insp"' + (c.insp ? " checked" : "") + '> ' + (ed === "2024" ? "Inspiração Heroica" : "Inspiração") + '</label>' +
      '<div class="death"><span>Contra morte</span> ✓ ' + [1,2,3].map(n => '<input type="checkbox" data-ds="' + n + '"' + (c.ds >= n ? " checked" : "") + ' aria-label="Sucesso ' + n + '">').join("") +
        ' ✗ ' + [1,2,3].map(n => '<input type="checkbox" data-df="' + n + '"' + (c.df >= n ? " checked" : "") + ' aria-label="Falha ' + n + '">').join("") + '</div>' +
      '</div></section>';

    // salvaguardas e perícias
    P.sv = '<section class="csb cs-sv"><h2>Salvaguardas</h2><div class="saves">' + AB.map(a => '<div class="sv' + (d.saves.includes(a) ? " on" : "") + '"><i></i><span>' + ABN[a] + '</span>' + out("sv-" + a) + '</div>').join("") + '</div></section>';
    P.sk = '<section class="csb cs-sk"><h2>Perícias</h2>' +
      '<p class="note">Clique na bolinha: vazio, proficiente, especialista. ' + (CLASSES[c.cls] ? esc(c.cls) + ' escolhe ' + d.n + ' perícia' + (d.n > 1 ? "s" : "") + ' entre as marcadas com ◆.' : 'Escolha a classe para ver as perícias dela (◆).') + '</p>' +
      '<div class="skills">' + SKILLS.map(([k, n, a]) => '<div class="sk"><button type="button" class="dot s' + (+c.skills[k]||0) + '" data-sk="' + k + '" aria-label="' + n + ': mudar proficiência"></button>' +
        '<span>' + n + (clsSk.includes(k) ? ' <b class="cl" title="Perícia da classe">◆</b>' : "") + ' <small>' + ABS[a] + '</small></span>' + out("sk-" + k) + '</div>').join("") + '</div></section>';

    // ataques
    P.at = '<section class="csb cs-at"><h2>Ataques</h2><div class="atk"><div class="atr h"><span>Nome</span><span>Atributo</span><span>Prof.</span><span>Dano</span><span>Mágico</span><span>Ataque</span><span>Dano total</span><span></span></div>' +
      c.attacks.map((x,i) => '<div class="atr">' + inp("attacks." + i + ".n", x.n, 'placeholder="Espada longa"') +
        sel("attacks." + i + ".ab", [["for","FOR"],["des","DES"],["cast","Conjuração"]], x.ab) +
        '<input type="checkbox" data-k="attacks.' + i + '.prof"' + (x.prof ? " checked" : "") + ' aria-label="Proficiente">' +
        inp("attacks." + i + ".dice", x.dice, 'placeholder="1d8 cortante"') + num("attacks." + i + ".mag", x.mag || 0) +
        out("atk-" + i, "mono") + out("dmg-" + i, "mono") + '<button type="button" class="x" data-act="delatk" data-i="' + i + '" aria-label="Tirar ataque">×</button>' +
        (x.props || x.mat ? '<small class="atn">' + esc(x.props || "") + (x.mat ? ' · Material: <b>' + esc(x.mat) + '</b>' : '') + (x.mast ? ' · Maestria: <b>' + esc(x.mast) + '</b>' : '') + '</small>' : '') + '</div>').join("") +
      '</div><div class="bt pick">' + pickSel("pick-wpn", WEAPONS, "Arma do Livro do Jogador…", w => w[0] + " · " + w[1] + " " + w[2]) +
      '<button type="button" data-act="addwpn" class="go">Adicionar arma</button><button type="button" data-act="addatk">+ ataque em branco</button></div>' +
      '<p class="note">A arma entra com o atributo certo (Acuidade usa o maior entre FOR e DES; à distância usa DES), proficiência pela classe e vai também para o equipamento.</p></section>';

    // magia
    const sl = slotsOf(c);
    if (sl){
      const arc = arcana(c), base = Math.max(sl.pact ? sl.lv : sl.row.length, sl.pacto ? sl.pacto.lv : 0), maxLv = Math.max(base, arc ? 5 + arc : 0);
      const pactoHTML = x => '<div class="sl"><span>Pacto · ' + x.lv + 'º círculo</span>' + boxes("p", x.n, c) + '</div>';
      const cs = conjuradores(c);
      P.mg = '<section class="csb cs-mg"><h2>Magia</h2>' + (cs.length > 1
        ? cs.map((y, i) => '<div class="stats"><div class="st"><span>' + esc(y.x.cls) + '</span><b class="big">' + ABS[y.d.cast] + '</b></div>' +
          '<div class="st"><span>CD de resistência</span>' + out("sdc-" + i, "big") + '</div><div class="st"><span>Ataque mágico</span>' + out("satk-" + i, "big") + '</div></div>').join("")
        : '<div class="stats">' +
        '<div class="st"><span>Atributo</span><b class="big">' + ABS[d.cast] + '</b></div>' +
        '<div class="st"><span>CD de resistência</span>' + out("sdc","big") + '</div>' +
        '<div class="st"><span>Ataque mágico</span>' + out("satk","big") + '</div></div>') +
        '<div class="slots">' + (sl.pact ? pactoHTML(sl)
          : (sl.row.map((n,i) => '<div class="sl"><span>' + (i+1) + 'º</span>' + boxes(String(i+1), n, c) + '</div>').join("") || (sl.pacto ? "" : '<p class="note">Sem espaços de magia neste nível.</p>')) + (sl.pacto ? pactoHTML(sl.pacto) : "")) + '</div>' +
        '<p class="note" data-out="maglim"></p>' + subSpellsHTML(c) +
        '<div class="g spl">' + ["Truques"].concat(Array.from({length:maxLv}, (_,i) => (i+1) + "º círculo")).map((t,i) =>
          '<div class="sp w3"><label>' + t + '<textarea data-k="spells.' + i + '" rows="2">' + esc(c.spells[i] || "") + '</textarea></label>' + spellPick(c, i) + '</div>').join("") + '</div>' + magiasRolarHTML(c) + '</section>';
    }

    // resto
    P.inv = invHTML(c);
    P.eq = '<section class="csb cs-eq"><h2>Equipamento</h2><div class="coins">' +
      [["pc","PC"],["pp","PP"],["pe","PE"],["po","PO"],["pl","PL"]].map(([k,n]) => '<label>' + n + num("coins." + k, c.coins[k]) + '</label>').join("") + '</div>' +
      startHTML(c) +
      '<div class="bt pick">' + pickSel("pick-gear", GEAR, "Armadura ou item do Livro do Jogador…", w => w[0] + " · " + (w[4] ? w[4].split(" · ")[0] + " · " : "") + w[2]) +
      '<button type="button" data-act="addgear">Adicionar</button></div>' + xbPick() + xmPick(c) + xmatPick(c) +
      '<label class="blk">Equipamento em texto' + (c.equip && c.equip.trim() ? ' <button type="button" data-act="bagtxt" title="Passa cada linha para o inventário acima">Passar para o inventário</button>' : "") + '<textarea data-k="equip" rows="5" placeholder="Um item por linha">' + esc(c.equip) + '</textarea></label></section>';
    P.ft = '<section class="csb cs-ft"><h2>Características e talentos</h2>' + featHTML(c) + xftPick() + xciPick() + xroPick() + recHTML(c) + racaXHTML(c) + '<textarea data-k="feats" rows="8" placeholder="Traços da espécie, da classe e talentos">' + esc(c.feats) + '</textarea>' +
      '<h2>Idiomas e proficiências</h2><textarea data-k="langs" rows="3" placeholder="Idiomas, armas, armaduras, ferramentas">' + esc(c.langs) + '</textarea>' +
      (pf => pf ? '<p class="note prof-auto"><b>Pela classe e pelo antecedente:</b> ' + esc(pf.texto) + '</p>' : "")(ESCUDO.proficiencias && ESCUDO.proficiencias(c)) + '</section>';
    P.nt = '<section class="csb cs-nt"><h2>Personalidade e anotações</h2><textarea data-k="traits" rows="4" placeholder="Personalidade, ideais, vínculos, defeitos">' + esc(c.traits) + '</textarea>' +
      '<textarea data-k="notes" rows="5" placeholder="Anotações livres">' + esc(c.notes) + '</textarea></section>';

    $("sheet").innerHTML = helpHTML +
      '<div class="dash"><div class="col cl">' + P.hero + P.cb + '</div>' +
      '<div class="col cc">' + P.ab + P.lore + '</div>' +
      '<div class="col cr">' + P.id + P.sv + '</div></div>' +
      '<div class="rest">' + P.sk + P.at + (P.mg || "") + P.inv + P.eq + P.ft + P.nt + '</div>';
    compute();
  }
  function radarSVG(c){
    const W = 300, cx = 150, cy = 140, R = 96, vals = AB.map(a => score(c, a));
    const top = Math.max(20, ...vals);
    const pt = (i, k) => { const ang = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(ang) * R * k, cy + Math.sin(ang) * R * k]; };
    const poly = k => AB.map((_, i) => pt(i, k).map(n => n.toFixed(1)).join(",")).join(" ");
    let g = "";
    for (let r = 1; r <= 5; r++) g += '<polygon class="rd-g" points="' + poly(r / 5) + '"/>';
    AB.forEach((_, i) => { const [x, y] = pt(i, 1); g += '<line class="rd-g" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; });
    const area = AB.map((a, i) => pt(i, Math.max(0, vals[i]) / top).map(n => n.toFixed(1)).join(",")).join(" ");
    g += '<polygon class="rd-a" points="' + area + '"/>';
    AB.forEach((a, i) => { const [x, y] = pt(i, Math.max(0, vals[i]) / top); g += '<circle class="rd-p" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3"/>'; });
    AB.forEach((a, i) => { const [x, y] = pt(i, 1.2); g += '<text class="rd-t" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle">' + ABS[a] + ' <tspan class="rd-v">' + vals[i] + '</tspan></text>'; });
    return '<svg viewBox="0 0 ' + W + ' 280" role="img">' + g + '</svg>';
  }
  function boxes(key, n, c){
    const used = +(c.slotsUsed[key]||0);
    return '<span class="boxes">' + Array.from({length:n}, (_,i) => '<input type="checkbox" data-slot="' + key + '|' + (i+1) + '"' + (used > i ? " checked" : "") + ' aria-label="Espaço ' + (i+1) + '">').join("") + '</span>';
  }

  function setOut(id, v){ const el = document.querySelector('[data-out="' + id + '"]'); if (el) el.textContent = v; }
  function compute(){
    if (C().ed === "dh"){ DH.atualiza(C()); renderList(); save(); return; }
    if (C().ed === "op"){ opCompute(C()); renderList(); save(); return; }
    if (C().ed === "t20"){ T20.atualiza(C()); renderList(); save(); return; }
    const c = C(), d = cd(c), p = prof(c);
    AB.forEach(a => { setOut("mod-" + a, sg(mod(c,a))); setOut("sc-" + a, score(c,a)); setOut("sv-" + a, sg(mod(c,a) + (d.saves.includes(a) ? p : 0))); });
    SKILLS.forEach(([k]) => setOut("sk-" + k, sg(skillTotal(c,k))));
    setOut("ac", ac(c)); setOut("init", sg(initiative(c))); setOut("prof", sg(p));
    setOut("pp", 10 + skillTotal(c, "per"));
    const mx = hpMax(c); setOut("hpmax", mx || "—");
    const cur = c.hp == null ? mx : Math.max(0, Math.min(mx, +c.hp));
    const hb = document.querySelector(".hpbar i"); if (hb) hb.style.width = (mx ? Math.round(cur / mx * 100) : 0) + "%";
    setOut("hpnow", mx ? cur + " / " + mx : "—");
    setOut("hero-name", c.name || "Sem nome");
    setOut("hero-sub", (MC.tem(c) ? [MC.classeSub(c)] : [c.cls || "Sem classe", c.sub]).concat(c.subrace || c.species).filter(Boolean).join(" · "));
    const rd = $("radar"); if (rd) rd.innerHTML = radarSVG(c);
    const hdU = MC.tem(c) ? usadosHD(c) : null;
    setOut("hd", !CLASSES[c.cls] ? "—" : hdU && Object.keys(hdU.tem).length > 1 ? Object.keys(hdU.tem).sort((a, b) => b - a).map(h => (hdU.tem[h] - (hdU.por[h] || 0)) + "/" + hdU.tem[h] + " d" + h).join(" · ") : Math.max(0, c.lvl - (+c.hdUsed||0)) + "/" + c.lvl + " d" + dados(c)[0]);
    conjuradores(c).forEach((y, i) => { setOut("sdc-" + i, 8 + p + mod(c, y.d.cast)); setOut("satk-" + i, sg(p + mod(c, y.d.cast))); });
    if (d.cast){ setOut("sdc", 8 + p + mod(c, d.cast)); setOut("satk", sg(p + mod(c, d.cast))); }
    c.attacks.forEach((x,i) => {
      const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c, a), mg = +x.mag || 0;
      setOut("atk-" + i, sg(m + (x.prof ? p : 0) + mg));
      const mgd = mg - (x.matNoDmg ? (+x.matb || 0) : 0);
      setOut("dmg-" + i, x.dice ? (x.dice.replace(/^(\S+)/, "$1" + (m + mgd ? " " + sg(m + mgd) : ""))) : "");
    });
    setOut("maglim", limitText(c));
    const notes = [];
    // perícias a mais: Humano e Elfo dão 1; cada Habilidoso dá até 3 (5.5)
    const daEsp = /^Humano Variante/.test(c.species) || (c.ed === "2024" && ["Humano","Elfo"].includes(c.species)) ? 1 : 0;
    const daTal = c.ed === "2024" ? 3 * ((c.feat || "").match(/Habilidoso/g) || []).length : 0;
    const nsk = Object.values(c.skills).filter(v => +v).length, esperado = d.n + 2 + daEsp + daTal + MC.periciasExtras(c);
    if (CLASSES[c.cls] && nsk > esperado) notes.push("Perícias: " + nsk + " marcadas; classe, antecedente, espécie e talentos dão até " + esperado + " (confira de onde vêm as outras)");
    if (Object.values(c.skills).some(v => +v === 2) && !["Bardo","Ladino"].concat(c.ed === "2024" ? ["Guardião","Mago"] : []).some(n => MC.nivel(c, n))) notes.push("Especialização não vem desta classe: confira se um talento dá");
    const pb = pointBuy(c); if (pb !== null) notes.push("Compra de pontos: " + pb + "/27" + (pb > 27 ? " (passou)" : ""));
    const bgm = bgCheck(c); if (bgm) notes.push(bgm);
    if (c.ed === "2024" && c.bg && !BG24[c.bg]) notes.push("Antecedente fora da lista: ajuste os bônus na base.");
    const sd = STD[c.cls];
    notes.push(sd ? "Sugestão para " + c.cls + ": " + AB.map((a, i) => ABS[a] + " " + sd[i]).join(", ") + "." : "Sugestão: arranjo padrão 15, 14, 13, 12, 10, 8, ou compra de pontos (27 pontos, de 8 a 15). Escolha a classe para ver a ordem certa.");
    const ab = document.querySelector('[data-act="std"]'); if (ab) ab.hidden = !sd;
    setOut("abnote", notes.join(" · "));
    renderList();
    save();
  }
  let verArq = false, filtroCamp = "";
  const CAMP = ESCUDO.campanha;
  function campBar(){
    const bx = $("ch-camp-bar"); if (!bx || !CAMP) return;
    const c = C(), L = CAMP.lista(), nArq = D.chars.filter(x => x.arq).length;
    bx.innerHTML = '<label>Mostrar<select id="ch-fcamp"><option value="">Todas as campanhas</option>' + L.map(x => '<option value="' + x.id + '"' + (filtroCamp === x.id ? " selected" : "") + '>' + esc(x.name) + '</option>').join("") + '<option value="__sem"' + (filtroCamp === "__sem" ? " selected" : "") + '>Sem campanha</option></select></label>' +
      '<label class="inl"><input type="checkbox" id="ch-varq"' + (verArq ? " checked" : "") + '> Arquivadas (' + nArq + ')</label><span style="flex:1"></span>' +
      '<label>Esta ficha na campanha<select id="ch-camp"><option value="">Nenhuma</option>' + L.map(x => '<option value="' + x.id + '"' + (c.camp === x.id ? " selected" : "") + '>' + esc(x.name) + '</option>').join("") + '</select></label>' +
      '<button type="button" id="ch-arq">' + (c.arq ? "Desarquivar" : "Arquivar") + '</button>';
  }
  function renderList(){
    const vis = D.chars.filter(c => (verArq ? c.arq : !c.arq) && (!filtroCamp || (filtroCamp === "__sem" ? !c.camp || !CAMP.get(c.camp) : c.camp === filtroCamp)));
    if (!vis.some(c => c.id === D.cur) && C()) vis.unshift(C());
    campBar();
    $("ch-list").innerHTML = vis.map(c => '<button type="button" role="listitem" class="item" data-ch="' + c.id + '" aria-current="' + (c.id === D.cur) + '">' +
      '<i class="dot" style="background:' + (c.arq ? "var(--rule)" : "var(--ward)") + '"></i><span>' + esc(c.name || "Sem nome") + (c.arq ? ' <small>(arquivada)</small>' : "") + '</span><em>' + (c.ed === "dh" ? esc((c.cls || "Sem classe") + (c.dhMc ? "/" + c.dhMc.cls : "") + " " + c.lvl + " · DH") : esc(MC.tem(c) ? MC.rotulo(c) : c.cls || "Sem classe") + ' ' + (MC.tem(c) ? "· " + (c.ed === "t20" ? "T20" : c.ed === "2014" ? "5.0" : "5.5") : c.ed === "t20" ? c.lvl + " · T20" : c.ed === "op" ? "NEX " + c.nex + "% · OP" : c.lvl + ' · ' + (c.ed === "2024" ? "5.5" : "5.0"))) + '</em></button>').join("");
  }

  const {calc: opCalc, OCLS, opDefaults, oat, osk, opRender, opCompute, opRoll, opClick, opApplyOrigin, opApplyClass, opMarkdown, porArma: opPorArma, porItem: opPorItem} = ESCUDO.fichaOP({$, esc, sg, listSel, pickSel, save, mod, prof, withEmpty, inp, num, sel, out, renderSheet, setOut, compute, toast, opPick: (c, k) => opPickHTML(c, k), feats: c => featHTML(c)});

  const {featHTML, magiasRolarHTML, limitText, arcana, subSpellsHTML, opPickHTML, addLine, rolledHP, hpRollsHTML, restHTML, spellPick, addSpell, startHTML, extraClick, helpHTML, limitsOf, take: pegarEquip, addEquip: porEquip, wear: vestir, opState} = ESCUDO.fichaExtras({$, esc, num, C, cd, cd1, dados, usadosHD, conjuradores, circuloDe, mod, hpMax, renderSheet, toast, addWeapon, WPN, GEAR});

  const T20 = ESCUDO.fichaT20({$, esc, sg, listSel, pickSel, save, withEmpty, inp, num, sel, out, renderSheet, setOut, compute, toast});

  const DH = ESCUDO.fichaDH({$, esc, sg, save, inp, num, sel, renderSheet, setOut, toast, atual: () => C(), lista: () => renderList(), sistemasMudaram: () => sistemaDH()});

  const DHS = ESCUDO.fichaDHSaida({DH, esc, sg, blank: () => blank("dh")});
  const MD = ESCUDO.fichaMD({blank, addWeapon: (c, n) => addWeapon(c, n), WPN, T20});
  function importMD(texts){
    let ok = 0, bad = 0; const faltam = [];
    texts.forEach(t => {
      try {
        if (DHS.eDaggerheart(t)){ const r = DHS.importa(t); faltam.push(...r.faltam); D.chars.unshift(r.c); D.cur = r.c.id; ok++; return; }
        const {c, pv} = MD.parse(t);
        normNomes(c);
        if (c.ed !== "op" && c.ed !== "t20"){ if (pv && pv !== hpAuto(c)){ c.hpMode = "manual"; c.hpMax = pv; } }
        D.chars.unshift(c); D.cur = c.id; ok++;
      } catch(e){ bad++; }
    });
    if (ok){ $("ch-imp-box").hidden = true; renderSheet(); save(); }
    toast(ok ? ok + " ficha(s) importada(s) do Markdown" + (bad ? "; " + bad + " arquivo(s) não era(m) ficha." : ". Confira os dados.") + (faltam.length ? " Não achei: " + faltam.join(", ") + " (importe o pacote e tente de novo)." : "") : "Não reconheci uma ficha nesse Markdown. Use o modelo como base.");
  }
  $("ch-md-file").addEventListener("change", async e => {
    const files = [...e.target.files]; if (!files.length) return;
    try { importMD(await Promise.all(files.map(f => f.text()))); } catch(err){ toast("Não deu para ler o arquivo."); }
    e.target.value = "";
  });
  $("ch-md-tpl").onclick = async () => {
    const ed = C().ed, txt = ed === "dh" ? DHS.modelo() : MD.template(ed);
    const nome = "Modelo de ficha - " + (ed === "dh" ? "Daggerheart" : ed === "op" ? "Ordem Paranormal" : ed === "t20" ? "Tormenta20" : ed === "2014" ? "DnD 5.0" : "DnD 5.5") + ".md";
    const ok = "Modelo baixado, no sistema da ficha aberta.";
    if (ESCUDO.semImpressao()){ // artifact e APK
      try {
        await ESCUDO.salvar(nome, new Blob([txt], {type:"text/markdown"})); toast(ok);
      } catch(e){
        if (e && e.code === "declined") return;
        $("ch-imp-box").hidden = false; $("ch-imp-text").value = txt; $("ch-imp-text").select();
        toast("Não deu para baixar aqui. O modelo está na caixa: copie com Ctrl+C.");
      }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], {type:"text/markdown"}));
    a.download = nome;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(ok);
  };

  ESCUDO.pf = ESCUDO.fichaImpressa({C, esc, sg, cd, mod, score, prof, skillTotal, hpMax, ac, initiative, speedOf, featOf, slotsOf, featHTML, WPN, op: opCalc, t20md: c => T20.markdown(c), dh: DHS});

  ESCUDO.pdfFicha = ESCUDO.fichaPDF({C, sg, cd, mod, score, prof, skillTotal, hpMax, ac, initiative, speedOf, featOf, slotsOf, featHTML, op: opCalc, t20: T20.calc, dh: DHS, toast});
  /* para a Mesa (js/mesa.js): lista das fichas, PV e CA atuais, abrir uma ficha */
  ESCUDO.fichasVTT = {
    lista: () => D.chars.map(c => ({id:c.id, n:c.name || "Sem nome", img:c.img || "", camp:c.camp || "", arq:!!c.arq, ed:c.ed, cls:c.cls, lvl:c.lvl, upd:c.upd || 0})),
    campanha: (id, camp) => { const c = D.chars.find(x => x.id === id); if (!c) return; c.camp = camp || ""; try { localStorage.setItem(KEY, JSON.stringify(D)); } catch(e){} if (id === D.cur) renderList(); },
    info: id => { const c = D.chars.find(x => x.id === id); if (!c) return null;
      let max = 0, hp = null, ca = 0;
      try {
        if (c.ed === "op"){ const r = opCalc(c); max = r.pv; ca = r.def; hp = c.pv; }
        else if (c.ed === "t20"){ const r = T20.calc(c); max = r.pv; ca = r.def; hp = c.tpv; }
        else if (c.ed === "dh"){ const r = DH.calc(c); max = r.pvMax; ca = r.evasao || 0; hp = Math.max(0, max - (+c.pvM || 0)); }
        else { max = hpMax(c); ca = ac(c); hp = c.hp; }
      } catch(e){}
      return {n:c.name || "Sem nome", img:c.img || "", max:+max || 0, hp:hp == null ? +max || 0 : +hp, ca:+ca || 0};
    },
    abrir: id => { const c = D.chars.find(x => x.id === id); if (!c) return; if (c.arq) verArq = true; D.cur = id; save(); renderSheet(); location.hash = "#fichas"; }
  };
  $("ch-pdf").onclick = () => ESCUDO.pdfFicha.baixar("ilustrada");
  $("ch-pdf-simples").onclick = () => ESCUDO.pdfFicha.baixar("simples");

  /* ---------- eventos ---------- */
  function setPath(obj, path, v){
    const ks = path.split("."); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
    o[ks[ks.length-1]] = v;
  }
  const NUMK = /^(tibares|lvl|acMisc|hpMax|temp|hdUsed|hp|nex|defMisc|pvMisc|peMisc|sanMisc|pp)$|^(base|bonus|coins|at|tat|tskMisc|hpRolls|hdBy)\.|^rec\.\d+\.(max|used)$|^gem\.(hp|ac)$|^attacks\.\d+\.mag$|^inv\.\d+\.esp$|^bag\.\d+\.(q|peso)$/;
  const STRUCT = ["ed","cls","lvl","hpMode","bg","species","subrace","sub","nex","patente","prot","trilha","poderes","rituais","at.int","at.agi","at.for","race","caminho","invCar","origem","tarmor","tshield","magias","tat.int"];
  function addWeapon(c, name){
    const {w, ranged} = WPN[name];
    const ab = /Acuidade/.test(w[3]) ? (mod(c,"des") > mod(c,"for") ? "des" : "for") : ranged ? "des" : "for";
    c.attacks.push({n:w[0], ab, prof: weaponProf(c, w[0]), dice: w[1] + " " + w[2], mag:0, props:w[3], mast:w[4]});
    return w;
  }
  const sheet = $("sheet");
  function onField(e){
    const t = e.target, k = t.dataset.k; if (!k) return;
    const c = C();
    let v = t.type === "checkbox" ? t.checked : t.value;
    if (c.ed === "dh" && k !== "ed"){ DH.campo(c, k, v, e); return; }
    if (NUMK.test(k) && t.type !== "checkbox"){ v = v === "" ? (k === "hp" ? null : 0) : +v; if (k === "lvl") v = Math.min(20, Math.max(1, v || 1)); }
    if (k.startsWith("bgasi.")) v = +v;
    if (k.startsWith("hpRolls.")){ c.hpRolls = c.hpRolls || {}; v = v ? Math.min(dados(c)[+k.split(".")[1] - 1] || cd(c).hd, Math.max(1, v)) : 0; }
    if (k === "lvl1"){ if (e.type === "change"){ MC.nivelPrimeira(c, v); renderSheet(); } return; }
    if (k.startsWith("hdBy.")){ const h = k.split(".")[1], u = usadosHD(c); u.por[h] = Math.max(0, Math.min(u.tem[h] || 0, v || 0)); c.hdUsed = Object.values(u.por).reduce((a, b) => a + b, 0); if (e.type === "change") renderSheet(); return; }
    if (/^bag\.\d+\.eq$/.test(k)){ equipa(c, +k.split(".")[1], !!v); renderSheet(); return; }
    setPath(c, k, v);
    if (/^bag\.\d+\.(cat|q|peso)$/.test(k) && e.type === "change"){ renderSheet(); return; }
    if (k === "ed" && c.ed === "dh"){
      DH.defaults(c);
      if (e.type === "change"){ const P = DH.pacote(); if (P && !P.classes.some(x => x.n === c.cls)){ c.cls = ""; c.sub = ""; c.dhCls = null; c.dhBon = {}; } save(); renderSheet(); }
      return;
    }
    if (k === "ed"){
      if (c.ed === "op"){ opDefaults(c); if (!OCLS[c.cls]) c.cls = ""; }
      else if (c.ed === "t20"){ T20.defaults(c); if (!T20.CLASSES[c.cls]) c.cls = ""; }
      else if (c.cls && !classList(c.ed).includes(c.cls)) c.cls = c.cls === "Guardião" ? "Patrulheiro" : c.cls === "Patrulheiro" ? "Guardião" : "";
    }
    if ((k === "cls" || k === "ed") && e.type === "change") MC.limpa(c, c.ed === "t20" ? Object.keys(T20.CLASSES) : classList(c.ed));
    if (c.ed === "op" && k === "cls" && e.type === "change") opApplyClass(c);
    if (c.ed === "t20"){ if (k === "cls" && e.type === "change") T20.aplicaClasse(c);
      if (k === "race" && e.type === "change") c.tpick = [];
      if (/^tpick\./.test(k)){ renderSheet(); return; }
      if (/^tAtk\.\d+\.per$/.test(k)){ c.tAtk[+k.split(".")[1]].forca = v === "luta"; renderSheet(); return; } }
    if (c.ed === "op" && /^opAtk\.\d+\.per$/.test(k)) { const x = c.opAtk[+k.split(".")[1]]; x.forca = v === "luta"; renderSheet(); return; }
    if (k === "bg" && e.type === "change") applyBgSkills(c);
    if (t.dataset.list && t.tagName === "SELECT"){ c["_o_" + k] = v === "__outra"; if (v === "__outra") c[k] = ""; }
    if ((k === "cls" || k === "ed") && e.type === "change"){ c._o_sub = false; if (c.sub && !subList(c).includes(c.sub)) c.sub = ""; }
    if ((k === "species" || k === "ed") && e.type === "change"){ c._o_subrace = false; if (c.subrace && !subrList(c).some(x => x[0] === c.subrace)) c.subrace = ""; }
    if (k === "ed" && e.type === "change"){ c._o_species = c._o_bg = false; }
    if (t.dataset.list && t.tagName === "SELECT"){ if (k === "bg" && v !== "__outra" && c.ed !== "op") applyBgSkills(c); if (k === "origem" && v !== "__outra") opApplyOrigin(c); renderSheet(); if (c["_o_" + k]) document.querySelector('.other-in[data-k="' + k + '"]')?.focus(); return; }
    if (e.type === "change" && (STRUCT.includes(k) || k === "deus" || /^spells\./.test(k) || (MC.tem(c) && /^(base|bonus|bgasi)\./.test(k)))) renderSheet(); else compute();
  }
  function applyBgSkills(c){
    const s = c.ed === "2024" ? (BG24[c.bg]||[])[1] : BG14[c.bg];
    if (s) s.split(" ").forEach(k => { if (!c.skills[k]) c.skills[k] = 1; });
    if (c.ed === "2024") c.bgasi = {};
  }
  sheet.addEventListener("input", onField);
  function loadImg(file){
    if (!file || !/^image\//.test(file.type)) { toast("Escolha um arquivo de imagem."); return; }
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const max = 480, k = Math.min(1, max / Math.max(im.width, im.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      C().img = cv.toDataURL("image/jpeg", .85); renderSheet(); toast("Imagem salva na ficha.");
    }; im.onerror = () => toast("Não deu para abrir essa imagem."); im.src = r.result; };
    r.readAsDataURL(file);
  }
  sheet.addEventListener("change", e => {
    const t = e.target, c = C();
    if (t.id === "pt-file"){ loadImg(t.files[0]); return; }
    if (t.dataset.ds){ c.ds = t.checked ? +t.dataset.ds : +t.dataset.ds - 1; renderSheet(); return; }
    if (t.dataset.df){ c.df = t.checked ? +t.dataset.df : +t.dataset.df - 1; renderSheet(); return; }
    if (t.dataset.mc){
      const c = C(), m = t.dataset.mc, i = +t.dataset.i;
      if (m === "add"){ if (t.value && !MC.adiciona(c, t.value)) toast("O nível total já é 20: diminua um nível antes de adicionar outra classe."); }
      else if (m === "lvl") MC.nivelExtra(c, i, t.value);
      else MC.extras(c)[i][m] = t.value;
      renderSheet(); return;
    }
    if (t.dataset.slot){ const [k,n] = t.dataset.slot.split("|"); c.slotsUsed[k] = t.checked ? +n : +n - 1; renderSheet(); return; }
    if (t.dataset.spell){ addSpell(t); return; }
    if (t.dataset.add){ addLine(t); return; }
    onField(e);
  });
  function rollOut(t){
    if (!window.Dados || C().ed === "dh") return;
    if (C().ed === "op") return opRoll(C(), t.dataset.out);
    if (C().ed === "t20") return T20.rolar(C(), t.dataset.out);
    const c = C(), id = t.dataset.out, d = cd(c), p = prof(c);
    let m;
    if ((m = id.match(/^mod-(\w+)$/))) return Dados.d20("Teste de " + ABN[m[1]], mod(c, m[1]));
    if ((m = id.match(/^sv-(\w+)$/))) return Dados.d20("Salvaguarda de " + ABN[m[1]], mod(c, m[1]) + (d.saves.includes(m[1]) ? p : 0));
    if ((m = id.match(/^sk-(\w+)$/))) { const sk = SKILLS.find(x => x[0] === m[1]); return Dados.d20(sk ? sk[1] : m[1], skillTotal(c, m[1])); }
    if (id === "init") return Dados.d20("Iniciativa", initiative(c));
    if (id === "satk") return Dados.d20("Ataque mágico", p + mod(c, d.cast || "int"));
    if ((m = id.match(/^satk-(\d+)$/))){ const y = conjuradores(c)[+m[1]]; if (y) return Dados.d20("Ataque mágico · " + y.x.cls, p + mod(c, y.d.cast)); return; }
    if ((m = id.match(/^(atk|dmg)-(\d+)$/))){
      const x = c.attacks[+m[2]]; if (!x) return;
      const a = x.ab === "cast" ? (d.cast || "int") : x.ab, am = mod(c, a), mg = +x.mag || 0;
      const dm = String(x.dice || "").trim().match(/^(\S+)\s*(.*)$/);
      const dmg = dm ? {expr: dm[1] + (am + mg ? (am + mg > 0 ? "+" : "") + (am + mg) : ""), type: dm[2]} : null;
      const name = x.n || "Ataque";
      if (m[1] === "atk") return Dados.d20(name, am + (x.prof ? p : 0) + mg, dmg);
      if (dmg && !Dados.roll("Dano · " + name, dmg.expr, dmg.type)) toast("Não entendi o dano \"" + x.dice + "\". Use algo como 1d8 cortante.");
    }
  }
  sheet.addEventListener("keydown", e => { if (e.target.id === "hp-amt" && e.key === "Enter"){ e.preventDefault(); sheet.querySelector('[data-act="hpdmg"]').click(); return; } const t = e.target.closest(".rl"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); rollOut(t); } });
  sheet.addEventListener("click", e => {
    const r = e.target.closest(".rl"); if (r) { rollOut(r); return; }
    const b = e.target.closest("button"); if (!b) return;
    const c = C();
    if (c.ed === "dh" && DH.clique(c, b)) return;
    if (c.ed === "op" && opClick(c, b)) return;
    if (c.ed === "t20" && T20.clique(c, b)) return;
    if (b.dataset.sk){ const k = b.dataset.sk; c.skills[k] = ((+c.skills[k]||0) + 1) % 3; b.className = "dot s" + c.skills[k]; compute(); return; }
    if (extraClick(c, b)) return;
    const act = b.dataset.act;
    if (act === "addatk"){ c.attacks.push({n:"", ab:"for", prof:true, dice:"", mag:0}); renderSheet(); }
    else if (act === "addwpn"){
      const name = $("pick-wpn").value; if (!WPN[name]) { toast("Escolha uma arma na lista."); return; }
      const w = addWeapon(c, name);
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + w[0] + " (" + w[5] + ", " + w[6] + ")";
      renderSheet(); toast(w[0] + " adicionada aos ataques e ao equipamento.");
    }
    else if (act === "addxft"){
      const t = xyTal().find(x => x.n === $("pick-xft").value); if (!t) { toast("Escolha um talento na lista."); return; }
      c.feats = (c.feats ? c.feats.replace(/\s+$/, "") + "\n\n" : "") + t.n + " (Guia de Xyleff): " + t.txt;
      renderSheet(); toast(t.n + " adicionado.");
    }
    else if (act === "addxci"){
      const s = (((ESCUDO.data.xyleff || {}).sist || {}).seq || []).find(x => x.n === $("pick-xci").value); if (!s) { toast("Escolha uma característica na lista."); return; }
      c.feats = (c.feats ? c.feats.replace(/\s+$/, "") + "\n\n" : "") + s.n + " (característica inicial, Guia de Xyleff): " + s.desc + (s.mal ? " Malefício: " + s.mal : "") + (s.ben ? " Benefício: " + s.ben : "");
      renderSheet(); toast(s.n + " adicionada.");
    }
    else if (act === "addxro"){
      const s = (XSIS().regras || []).find(x => x.n === $("pick-xro").value); if (!s) { toast("Escolha uma regra na lista."); return; }
      c.feats = (c.feats ? c.feats.trimEnd() + String.fromCharCode(10, 10) : "") + s.n + " (regra opcional, Guia de Xyleff): " + s.txt;
      renderSheet(); toast(s.n + " adicionada.");
    }
    else if (act === "addxmd"){
      const k = $("pick-xmm").value, a = c.attacks[+$("pick-xma").value];
      if (!k || !a) { toast("Escolha a arma e a modificação."); return; }
      const n = k.split("|")[0], m = (XSIS().mods || []).find(x => x.n === n);
      if (a.mods && a.mods.some(x => x.split("|")[0] === n) && !/^Maestria/.test(n)) { toast(n + " já está nesta arma."); return; }
      if (!a.mbase) a.mbase = {dice: a.dice || "", props: a.props || "", mast: a.mast || ""};
      a.mods = (a.mods || []).concat(k); xmRecalc(a);
      renderSheet(); toast(n + " aplicada em " + (a.n || "arma") + (m ? " (custo " + m.custo + ")" : "") + ".");
    }
    else if (act === "clrxmd"){
      const a = c.attacks[+$("pick-xma").value]; if (!a || !a.mbase) { toast("Esta arma não tem modificações."); return; }
      a.dice = a.mbase.dice; a.props = a.mbase.props; a.mast = a.mbase.mast; delete a.mbase; delete a.mods; renderSheet(); toast("Modificações removidas.");
    }
    else if (act === "addxrec" || act === "addrecblank"){
      let r = {n: "", used: 0, max: 1, rec: "longo"};
      if (act === "addxrec"){ const k = $("pick-xrec").value; if (!k) { toast("Escolha uma habilidade."); return; }
        const t = ((ESCUDO.data.xyleff || {}).texto || {})[k] || "", p = k.split("|"), nm = {uma: 1, um: 1, duas: 2, dois: 2, "três": 3, quatro: 4, cinco: 5}, mm = t.match(/(uma|um|duas|dois|três|quatro|cinco|\d+) vez/i);
        r = {n: p[2], used: 0, rec: /descanso curto/i.test(t) && !/descanso longo/i.test(t.split(/descanso curto/i)[0]) ? "curto" : "longo", max: /bônus de proficiência/i.test(t) ? prof(c) : mm ? (nm[mm[1].toLowerCase()] || +mm[1] || 1) : 1}; }
      c.rec = (c.rec || []).concat([r]); renderSheet(); toast(r.n ? r.n + ": " + r.max + " uso(s). Ajuste o máximo se precisar." : "Recurso criado.");
    }
    else if (act === "delrec"){ c.rec.splice(+b.dataset.i, 1); renderSheet(); }
    else if (act === "addxmt"){
      const t = $("pick-xmt").value, v = $("pick-xmv").value, M = XSIS().mats || []; if (!v) { toast("Escolha o material."); return; }
      const m = v === "-" ? null : M[+v], bn = m ? matBonus(m) : 0;
      if (t === "arm") c.matArm = m ? {n: m.n, b: bn} : null; else if (t === "esc") c.matEsc = m ? {n: m.n, b: bn} : null;
      else { const a = c.attacks[+t.slice(1)]; if (!a) return; a.mag = (+a.mag || 0) - (a.matb || 0) + bn; a.matb = bn; a.matNoDmg = /Muni[cç][aã]o/.test(a.props || ""); a.mat = m ? m.n + " (" + (bn > 0 ? "+" : "") + bn + ")" : ""; if (!m) delete a.matb; }
      renderSheet(); toast(m ? m.n + " aplicado (" + (bn > 0 ? "+" : "") + bn + ")." : "Material removido.");
    }
    else if (act === "omnimat"){ c.omniMat = $("pick-xom").value || ""; renderSheet(); }
    else if (act === "omniarma"){ if (!c.attacks.some(a => a.n === "Arma natural (Omnimorfo)")) c.attacks.push({n: "Arma natural (Omnimorfo)", ab: "for", prof: true, dice: "1d6 concussão, perfurante ou cortante", mag: 0, props: "Garras, presas, espinhos ou chifres; herda a característica de arma do material absorvido"}); renderSheet(); toast("Arma natural adicionada."); }
    else if (act === "addxrc"){
      const r = (((ESCUDO.data.xyleff || {}).sist || {}).receitas || []).find(x => x.n === $("pick-xrc").value); if (!r) { toast("Escolha uma receita na lista."); return; }
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + r.n + " (" + r.preco + "; " + r.ingTxt + "): " + r.ef;
      renderSheet(); toast(r.n + " adicionada ao equipamento.");
    }
    else if (act === "addxbm"){
      const b = (((ESCUDO.data.xyleff || {}).sist || {}).bombas || []).find(x => x.n === $("pick-xbm").value); if (!b) { toast("Escolha uma bomba na lista."); return; }
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + b.n + " (" + b.preco + "; raio " + b.raio + (/^N[aã]o/.test(b.teste) ? "" : "; resistência de " + b.teste + ", CD 8 + Des") + ")";
      renderSheet(); toast(b.n + " adicionada ao equipamento.");
    }
    else if (act === "addgear"){
      const name = $("pick-gear").value; if (!name) { toast("Escolha um item na lista."); return; }
      const g = Object.values(GEAR).flat().find(x => x[0] === name);
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + g[0] + " (" + (g[4] ? g[4] + ", " : "") + g[1] + ", " + g[2] + ")";
      if (g[3] === "escudo") c.shield = true; else if (g[3]) c.armor = g[3];
      renderSheet(); toast(g[3] ? g[0] + " vestida e adicionada ao equipamento. A CA já foi atualizada." : g[0] + " adicionado ao equipamento.");
    }
    else if (act === "delimg"){ c.img = ""; renderSheet(); }
    else if (act === "bagadd"){ const n = ($("bag-n").value || "").trim(); if (!n){ toast("Escreva o nome do item."); return; } poeNaBolsa(c, n, Math.max(1, +$("bag-q").value || 1)); renderSheet(); $("bag-n")?.focus(); }
    else if (act === "bagdel"){ const x = c.bag[+b.dataset.i]; if (x && x.eq) equipa(c, +b.dataset.i, false); c.bag.splice(+b.dataset.i, 1); renderSheet(); }
    else if (act === "bagq"){ const x = c.bag[+b.dataset.i]; if (x){ x.q = Math.max(0, (+x.q || 0) + +b.dataset.d); if (x.cat === "Munição" && x.q === 0) toast("Acabou: " + x.n + "."); renderSheet(); } }
    else if (act === "bagfav"){ const x = c.bag[+b.dataset.i]; if (x){ x.fav = !x.fav; renderSheet(); } }
    else if (act === "bagbau"){ const x = c.bag[+b.dataset.i]; if (!x || !ESCUDO.bau) return; const camp = c.camp && CAMP && CAMP.get(c.camp) ? c.camp : CAMP ? CAMP.atual().id : "padrao";
      if (x.eq) equipa(c, +b.dataset.i, false);
      if (!ESCUDO.bau.poe(camp, {n:x.n, q:+x.q || 1, de:c.name})){ toast("Não deu para salvar o baú."); return; }
      c.bag.splice(+b.dataset.i, 1); renderSheet(); toast(x.n + " foi para o baú do grupo de " + CAMP.get(camp).name + "."); }
    else if (act === "bagtxt"){ const n = textoParaBolsa(c); renderSheet(); toast(n ? n + " linha(s) viraram itens do inventário. Confira os pesos." : "Nada para passar."); }
    else if (act === "mcdel"){ MC.remove(c, +b.dataset.i); renderSheet(); }
    else if (act === "delatk"){ c.attacks.splice(+b.dataset.i, 1); renderSheet(); }
    else if (act === "hpdmg" || act === "hpheal" || act === "hpfull"){
      const n = Math.max(0, parseInt(($("hp-amt") || {}).value, 10) || 0), mx = hpMax(c), now = c.hp ?? mx;
      if (act === "hpfull"){ c.hp = null; toast("PV cheio: " + mx + "."); }
      else if (!n){ toast("Digite o valor primeiro."); return; }
      else if (act === "hpdmg"){ let r = n; const t = Math.min(+c.temp || 0, r); c.temp = (+c.temp || 0) - t; r -= t; c.hp = Math.max(0, now - r);
        toast("−" + n + (t ? " (" + t + " no temporário)" : "") + ": " + now + " → " + c.hp + (c.hp === 0 ? ". Caiu: faça testes contra a morte." : ".") + (c.conc && r > 0 ? (c.hp === 0 ? " Concentração em " + c.conc + " perdida." : " Concentração em " + c.conc + ": salvaguarda de Constituição CD " + Math.min(30, Math.max(10, Math.floor(r / 2))) + ".") : ""));
        if (c.conc && c.hp === 0) c.conc = ""; }
      else { c.hp = Math.min(mx, now + n); if (c.hp === mx) c.hp = null; toast("+" + n + ": " + now + " → " + (c.hp ?? mx) + "."); if (now === 0){ c.ds = 0; c.df = 0; } }
      save(); renderSheet(); return;
    }
    else if (act === "std"){ const sd = STD[c.cls]; if (sd){ AB.forEach((a, i) => c.base[a] = sd[i]); renderSheet(); toast("Atributos do " + c.cls + " aplicados: " + AB.map((a, i) => ABS[a] + " " + sd[i]).join(", ") + "."); } }
    else if (act === "race"){ const r = RACES14[c.species], sr = (subrOf(c) || [])[1] || {}; if (r){ const rb = c.subrace === "Humano Variante" ? {} : r[1]; AB.forEach(a => c.bonus[a] = (rb[a] || 0) + (sr[a] || 0)); renderSheet(); toast("Bônus aplicado." + (c.species === "Meio-Elfo" ? " Meio-Elfo escolhe mais dois +1: ponha no campo Raça de cada atributo." : c.subrace === "Humano Variante" ? " Humano Variante: ponha +1 em dois atributos na linha Racial." : "")); } }
  });
  $("ch-list").addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if (!b) return; D.cur = b.dataset.ch; renderSheet(); });
  if ($("ch-camp-bar")){
    $("ch-camp-bar").addEventListener("change", e => {
      const t = e.target, c = C();
      if (t.id === "ch-fcamp"){ filtroCamp = t.value; renderList(); }
      else if (t.id === "ch-varq"){ verArq = t.checked; renderList(); }
      else if (t.id === "ch-camp"){ c.camp = t.value; save(); renderList(); toast(t.value ? c.name + " agora é da campanha " + CAMP.get(t.value).name + "." : c.name + " saiu da campanha."); }
    });
    $("ch-camp-bar").addEventListener("click", e => {
      if (e.target.id !== "ch-arq") return; const c = C(); c.arq = !c.arq; save();
      if (c.arq && !verArq){ const outra = D.chars.find(x => !x.arq); toast(c.name + " arquivada. Veja em “Arquivadas”."); if (outra){ D.cur = outra.id; renderSheet(); return; } }
      renderList(); if (!c.arq) toast(c.name + " voltou para a lista.");
    });
  }
  /* assistente "Criar personagem" (D&D 5.5) */
  const CP = ESCUDO.criarPersonagem({sistemas: () => menuCriar.abrir(), esc, sg, AB, ABN, CLASSES, classSkills, SKILLS, SPECIES24, BG24, ALIGN, SUB24, STD, SUBR24, blank, limitsOf, slotsOf, cdDe: cd, hpMax, ac,
    adicionar: (c, fim) => { if (!fim){ D.chars.unshift(c); D.cur = c.id; return; } save(); renderSheet(); toast(c.name + " criado. Confira a ficha."); },
    pegar: (c, t) => pegarEquip(c, t)});
  const CP14 = ESCUDO.criarPersonagem14({sistemas: () => menuCriar.abrir(), esc, sg, AB, ABN, CLASSES, classSkills, SKILLS, RACES14, SUBR14, BG14, ALIGN, SUB14, STD, WEAPONS, blank, limitsOf, slotsOf, cdDe: cd, hpMax,
    adicionar: (c, fim) => { if (!fim){ D.chars.unshift(c); D.cur = c.id; return; } save(); renderSheet(); toast(c.name + " criado. Confira a ficha."); },
    pegar: (c, itens) => { porEquip(c, itens); vestir(c, itens); }});
  const CPOP = ESCUDO.criarAgente({sistemas: () => menuCriar.abrir(), esc, sg, blank, calc: opCalc, opState, porArma: opPorArma, porItem: opPorItem,
    adicionar: c => { D.chars.unshift(c); D.cur = c.id; save(); renderSheet(); toast(c.name + " criado. Confira a ficha."); }});
  const CPT20 = ESCUDO.criarPersonagemT20({sistemas: () => menuCriar.abrir(), esc, sg, blank, T20,
    adicionar: c => { D.chars.unshift(c); D.cur = c.id; save(); renderSheet(); toast(c.name + " criado. Confira a ficha."); }});
  const CPDH = ESCUDO.criarPersonagemDH({sistemas: () => menuCriar.abrir(), esc, sg, blank, DH,
    adicionar: c => { D.chars.unshift(c); D.cur = c.id; save(); renderSheet(); toast(c.name + " criado. Confira a ficha."); }});
  const menuCriar = ESCUDO.criarMenu([{id:"2024", nome:"D&D 5.5", sub:"Livro do Jogador 2024", assistente:CP},
    {id:"2014", nome:"D&D 5.0", sub:"Livro do Jogador 2014", assistente:CP14}, {id:"op", nome:"Ordem Paranormal", sub:"Agente da Ordem", assistente:CPOP}, {id:"t20", nome:"Tormenta20", sub:"Jogo do Ano", assistente:CPT20},
    {id:"dh", nome:"Daggerheart", sub:"Livro Básico (precisa do pacote)", assistente:CPDH}]);
  if ($("ch-wizard")) $("ch-wizard").onclick = () => menuCriar.abrir();
  $("ch-new").onclick = () => { const c = blank(C()?.ed); D.chars.unshift(c); D.cur = c.id; renderSheet(); };
  $("ch-dup").onclick = () => { const c = JSON.parse(JSON.stringify(C())); c.id = uid(); c.name += " (cópia)"; D.chars.unshift(c); D.cur = c.id; renderSheet(); };
  $("ch-del").onclick = () => $("ch-del-ask").hidden = false;
  $("ch-del-no").onclick = () => $("ch-del-ask").hidden = true;
  $("ch-del-yes").onclick = () => { D.chars = D.chars.filter(c => c.id !== D.cur); if (!D.chars.length) D.chars = [blank()]; D.cur = D.chars[0].id; $("ch-del-ask").hidden = true; renderSheet(); };

  async function copy(text, ok){
    try { await navigator.clipboard.writeText(text); toast(ok); }
    catch(e){ $("ch-imp-box").hidden = false; $("ch-imp-text").value = text; $("ch-imp-text").select(); toast("Copie com Ctrl+C: o texto está selecionado na caixa."); }
  }
  const subDe = c => MC.tem(c) ? MC.lista(c)[0].sub : c.sub;
  /* as listas de características que a ficha mostra (espécie, cada classe, talentos), em Markdown:
     os traços da espécie com o texto; as da classe com o texto num bloco que abre no Obsidian */
  function caracteristicasMd(c){
    const box = document.createElement("div"); box.innerHTML = featHTML(c);
    const out = [];
    box.querySelectorAll(":scope > details.howto").forEach(d => {
      out.push("#### " + d.querySelector(":scope > summary").textContent.trim());
      d.querySelectorAll(":scope > ul > li").forEach(li => {
        const lt = li.querySelector("details.lt");
        if (lt){
          const nome = lt.querySelector("summary").textContent.replace(/\s+/g, " ").trim(), txt = [...lt.querySelectorAll(".ltx p")].map(p => p.textContent.trim()).filter(Boolean);
          if (txt.length) out.push("> [!note]- " + nome + "\n" + txt.map(x => "> " + x).join("\n>\n"), ""); else out.push("- " + nome);
        } else out.push("- " + li.textContent.replace(/\s+/g, " ").trim().replace(/^([^:]{2,40}):/, "**$1:**"));
      });
      d.querySelectorAll(":scope > p.note").forEach(p => out.push("", "*" + p.textContent.trim() + "*"));
      out.push("");
    });
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function markdown(c){
    if (c.ed === "op") return opMarkdown(c);
    if (c.ed === "t20") return T20.markdown(c);
    const d = cd(c), p = prof(c), sl = slotsOf(c);
    const L = [];
    L.push("---","tipo: Personagem","sistema: D&D " + (c.ed === "2024" ? "5.5 (2024)" : "5.0 (2014)"),"jogador: " + (c.player || ""),"classe: " + c.cls + (subDe(c) ? " (" + subDe(c) + ")" : ""),"nivel: " + c.lvl, ...(c.invCar === "car" && MC.lista(c).some(x => x.cls === "Invocador") ? ["conjuracao: Carisma"] : []), ...(MC.tem(c) ? ["multiclasse: " + MC.lista(c).slice(1).map(x => x.cls + " " + x.lvl + (x.sub ? " (" + x.sub + ")" : "")).join("; ")] : []), "pv: " + hpMax(c),"status: Ativo","tags:","  - rpg","base: \"[[RPG/RPG.base]]\"","---","");
    L.push("# " + c.name, "");
    L.push("**" + (c.ed === "2024" ? "Espécie" : "Raça") + ":** " + c.species + (c.subrace ? " (" + c.subrace + ")" : "") + "  ", "**Antecedente:** " + c.bg + (c.ed === "2024" ? " (talento: " + (c.feat || featOf(c)) + ")" : "") + "  ", "**Alinhamento:** " + (c.align || "—"), "");
    L.push("| CA | Iniciativa | Deslocamento | PV | Proficiência | Percepção passiva |","|---:|---:|---:|---:|---:|---:|",
      "| " + ac(c) + " | " + sg(initiative(c)) + " | " + speedOf(c) + " | " + hpMax(c) + " | " + sg(p) + " | " + (10 + skillTotal(c,"per")) + " |", "");
    L.push("| Atributo | Valor | Mod | Salvaguarda |","|---|---:|---:|---:|");
    AB.forEach(a => L.push("| " + ABN[a] + " | " + score(c,a) + " | " + sg(mod(c,a)) + " | " + sg(mod(c,a) + (d.saves.includes(a) ? p : 0)) + (d.saves.includes(a) ? " ●" : "") + " |"));
    L.push("", "**Perícias:** " + SKILLS.filter(([k]) => +c.skills[k]).map(([k,n]) => n + " " + sg(skillTotal(c,k)) + (+c.skills[k] === 2 ? " (especialista)" : "")).join(", "), "");
    if (c.attacks.length){
      L.push("### Ataques","| Ataque | Bônus | Dano |","|---|---:|---|");
      c.attacks.forEach(x => { const a = x.ab === "cast" ? (d.cast||"int") : x.ab, m = mod(c,a), mg = +x.mag||0; L.push("| " + (x.n||"—") + " | " + sg(m + (x.prof ? p : 0) + mg) + " | " + (x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m+mg ? " " + sg(m+mg) : "")) : "") + " |"); });
      L.push("");
    }
    if (sl){
      L.push("### Magia", "**CD:** " + (8 + p + mod(c,d.cast)) + " · **Ataque:** " + sg(p + mod(c,d.cast)) + " · **Espaços:** " + (sl.pact ? sl.n + " de " + sl.lv + "º círculo (pacto)" : sl.row.map((n,i) => (i+1) + "º " + n).join(", ") + (sl.pacto ? " + pacto: " + sl.pacto.n + " de " + sl.pacto.lv + "º" : "")), "");
      Object.keys(c.spells).sort().forEach(i => { if ((c.spells[i]||"").trim()) L.push("**" + (+i === 0 ? "Truques" : i + "º círculo") + ":** " + c.spells[i].trim().replace(/\n+/g, ", "), ""); });
    }
    const auto = caracteristicasMd(c);
    if (auto) L.push("### Características da espécie e das classes", auto, "");
    if (c.feats.trim()) L.push("### Características e talentos", c.feats.trim(), "");
    const eqT = ESCUDO.equipTexto(c).trim(), moe = ["pc","pp","pe","po","pl"].some(k => +(c.coins || {})[k]);
    if (eqT || moe) L.push("### Equipamento", ...(eqT ? [eqT.split("\n").map(l => "- " + l.replace(/^-\s*/, "")).join("\n"), ""] : []), "**Moedas:** " + ["pc","pp","pe","po","pl"].map(k => (+(c.coins || {})[k] || 0) + " " + k.toUpperCase()).join(" · "), "");
    const pf = ESCUDO.proficiencias && ESCUDO.proficiencias(c);
    if (c.langs.trim() || pf) L.push("### Idiomas e proficiências", [c.langs.trim(), pf ? "**Armaduras:** " + pf.armaduras + "  \n**Armas:** " + pf.armas + "  \n**Ferramentas:** " + pf.ferramentas + (pf.multi.length ? "  \n**Multiclasse:** " + pf.multi.join("; ") : "") : ""].filter(Boolean).join("\n\n"), "");
    if ((c.lore || "").trim()) L.push("### História", c.lore.trim(), "");
    if (c.traits.trim()) L.push("### Personalidade", c.traits.trim(), "");
    if (c.notes.trim()) L.push("### Anotações", c.notes.trim(), "");
    return L.join("\n");
  }
  $("ch-md").onclick = () => copy(C().ed === "dh" ? DHS.exporta(C()) : markdown(C()), "Ficha copiada. Cole numa nota nova do Obsidian.");
  $("ch-json").onclick = () => copy(JSON.stringify(D.chars), "Backup de " + D.chars.length + " ficha(s) copiado.");
  $("ch-imp").onclick = () => { $("ch-imp-box").hidden = false; $("ch-imp-text").value = ""; $("ch-imp-text").focus(); };
  $("ch-imp-no").onclick = () => $("ch-imp-box").hidden = true;
  $("ch-imp-ok").onclick = () => {
    const raw = $("ch-imp-text").value.trim();
    if (raw && !/^[\[{]/.test(raw)){ importMD([raw]); return; }
    try {
      const arr = [].concat(JSON.parse($("ch-imp-text").value)).filter(x => x && x.base && "cls" in x);
      if (!arr.length) throw 0;
      arr.forEach(x => { const b = blank(x.ed), n = Object.assign(b, x, {id:uid()}); D.chars.unshift(x.ed === "dh" ? DH.defaults(n) : normNomes(n)); });
      D.cur = D.chars[0].id; $("ch-imp-box").hidden = true; renderSheet(); save(); toast(arr.length + " ficha(s) importada(s).");
    } catch(e){ toast("Esse texto não é um backup de fichas."); }
  };

  if (D.chars.length === 1 && !Object.keys(D.chars[0].skills).length) applyBgSkills(D.chars[0]);
  renderSheet();
  DH.carrega().then(() => sistemaDH());
})();
