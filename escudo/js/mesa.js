/* Aba Mesa: mesa virtual para jogo presencial.
   Mapa com grade, tokens das fichas, do combate e avulsos, régua em metros, desenho, áreas de magia, névoa e luz.
   "Tela dos jogadores" abre esta mesma página em #mesa-tela noutra janela (TV ou 2º monitor): mostra só o mapa,
   sem o que está oculto, e acompanha o mestre (localStorage + BroadcastChannel). Imagens ficam no IndexedDB. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const CH = b => ESCUDO.campanha ? ESCUDO.campanha.chave(b) : b;
  const KEY = CH("escudo-mesa-v1"), FICHAS = "escudo-fichas-v1", COMBATE = CH("vigilia-inimigos-v2");
  const TELA = location.hash === "#mesa-tela";
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const uid = () => Math.random().toString(36).slice(2, 9);
  const nrm = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("escudo-mesa") : null;
  const manda = m => { if (bc) try { bc.postMessage(m); } catch(e){} };

  /* ---------- imagens (IndexedDB; na falta dele, só na memória) ---------- */
  const MEM = {};
  let dbp = null;
  function db(){
    if (!dbp) dbp = new Promise((ok, no) => {
      try { const r = indexedDB.open("escudo-mesa", 1); r.onupgradeneeded = () => r.result.createObjectStore("img"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }
      catch(e){ no(e); }
    });
    return dbp;
  }
  async function guardaImg(k, v){
    MEM[k] = v;
    try { const d = await db(); await new Promise((ok, no) => { const t = d.transaction("img", "readwrite"); t.objectStore("img").put(v, k); t.oncomplete = ok; t.onerror = () => no(t.error); }); return true; }
    catch(e){ return false; }
  }
  async function leImg(k){
    if (MEM[k]) return MEM[k];
    try { const d = await db(); return await new Promise(ok => { const r = d.transaction("img").objectStore("img").get(k); r.onsuccess = () => ok(MEM[k] = r.result || null); r.onerror = () => ok(null); }); }
    catch(e){ return null; }
  }
  async function apagaImg(k){ delete MEM[k]; delete PIC["idb:" + k]; try { const d = await db(); d.transaction("img", "readwrite").objectStore("img").delete(k); } catch(e){} }

  /* ---------- fichas e combate (lidos do que as outras abas salvam) ---------- */
  let fCache = null, fT = 0, cCache = null, cT = 0;
  function fichas(){ const n = Date.now(); if (!fCache || n - fT > 1200){ try { fCache = (JSON.parse(localStorage.getItem(FICHAS)) || {}).chars || []; } catch(e){ fCache = []; } fT = n; } return fCache; }
  function combate(){ const n = Date.now(); if (!cCache || n - cT > 400){ try { cCache = JSON.parse(localStorage.getItem(COMBATE)) || {}; } catch(e){ cCache = {}; } cT = n; } return cCache; }
  const fichaDe = id => fichas().find(c => c.id === id);

  /* ---------- Daggerheart: combate próprio e alcances por quadrado (regra opcional de grade do livro) ---------- */
  const COMBATE_DH = CH("escudo-dh-combate-v1");
  let hCache = null, hT = 0;
  function combateDH(){ const n = Date.now(); if (!hCache || n - hT > 400){ try { hCache = (JSON.parse(localStorage.getItem(COMBATE_DH)) || {}).lista || []; } catch(e){ hCache = []; } hT = n; } return hCache; }
  const campDH = () => !!(ESCUDO.campanha && ESCUDO.campanha.atual() && ESCUDO.campanha.atual().ed === "dh");
  const alcDH = s => s.dh == null ? campDH() : !!s.dh;
  const ALCANCES = [[1,"Corpo a corpo","#ffd054"],[3,"Muito próximo","#7ee081"],[6,"Próximo","#5cc8ff"],[12,"Distante","#d79bff"]];
  const alcanceDe = n => (ALCANCES.find(a => n <= a[0]) || [0,"Muito distante"])[1];
  const quadrados = n => n + " quadrado" + (n === 1 ? "" : "s");

  /* imagens dos tokens: "idb:chave" (enviada) ou "ficha:id" (retrato da ficha) */
  const PIC = {};
  function pic(src){
    if (!src) return null;
    let url = null;
    if (src.startsWith("ficha:")){ const c = fichaDe(src.slice(6)); url = c && c.img; if (!url) return null; }
    const p = PIC[src];
    if (p && (!url || p.url === url)) return p.ok ? p.im : null;
    const im = new Image(), e = PIC[src] = {im, ok:false, url};
    im.onload = () => { e.ok = true; pede(); };
    if (url) im.src = url; else leImg(src.slice(4)).then(v => { if (v) im.src = v; });
    return null;
  }

  /* ---------- estado ---------- */
  const novaCena = n => ({id:uid(), nome:n || "Cena 1", map:null, w:0, h:0, cols:30, rows:20, cell:70, ox:0, oy:0, grade:true, gcor:"#000000", galfa:.3,
    metros:1.5, escuro:0, nevoa:false, rev:[], tokens:[], des:[], areas:[]});
  let M;
  function carrega(){
    try { M = JSON.parse(localStorage.getItem(KEY)); } catch(e){ M = null; }
    if (!M || !Array.isArray(M.cenas) || !M.cenas.length) M = {cenas:[novaCena()], cur:null};
    if (!M.cenas.some(s => s.id === M.cur)) M.cur = M.cenas[0].id;
    revCache = null;
  }
  let revCache = null, revDe = null;
  carrega();
  const S = () => M.cenas.find(s => s.id === M.cur);
  const W = s => s.map ? s.w : s.cols * s.cell, H = s => s.map ? s.h : s.rows * s.cell;
  const nCols = s => Math.ceil((W(s) - s.ox) / s.cell), nRows = s => Math.ceil((H(s) - s.oy) / s.cell);
  function rev(s){ if (revDe !== s.rev || !revCache){ revCache = new Set(s.rev); revDe = s.rev; } return revCache; }
  function salva(){
    if (TELA) return;
    try { localStorage.setItem(KEY, JSON.stringify(M)); } catch(e){ aviso("Não deu para salvar a mesa no navegador."); }
    manda({t:"estado"});
  }

  /* ---------- tela ---------- */
  const IC = {
    sel:'<path d="M5 3l14 8-6 2-2 6z"/>',
    mao:'<path d="M8 13V5.5a1.5 1.5 0 013 0V11M11 10.5V4a1.5 1.5 0 013 0v7M14 10.5V5.5a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a6 6 0 01-5-3l-2-4a1.5 1.5 0 012.6-1.5L8 14"/>',
    regua:'<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
    lapis:'<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
    circ:'<circle cx="12" cy="12" r="8"/><path d="M12 12h8"/>',
    cone:'<path d="M3 12l17-7v14z"/>',
    linha:'<path d="M3 15l15-9 2 3-15 9z"/>',
    quad:'<rect x="5" y="5" width="14" height="14"/>',
    revela:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cobre:'<path d="M3 3l18 18M10.6 6.1A10 10 0 0112 6c6 0 10 6 10 6a17 17 0 01-3 3.5M6.6 6.6A17 17 0 002 12s4 6 10 6a9.8 9.8 0 005.4-1.6"/>',
    marca:'<path d="M12 21s-7-6.5-7-12a7 7 0 0114 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2"/>',
    borra:'<path d="M7 21h10M5 15l9-9 5 5-9 9H7z"/>'};
  const svg = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  const FERR = [["sel","Selecionar e mover (V)"],["mao","Arrastar o mapa (H)"],["regua","Régua (R)"],["lapis","Desenhar (D)"],
    ["circ","Área: esfera / círculo (C)"],["cone","Área: cone"],["linha","Área: linha"],["quad","Área: cubo / quadrado"],
    ["revela","Névoa: revelar (N)"],["cobre","Névoa: cobrir"],["marca","Marcar um ponto para todos (P)"],["borra","Apagar desenho ou área (E)"]];
  const DICA = {sel:"Clique num token para selecionar; arraste para mover (solta no quadrado; Alt solta livre). Delete tira, setas movem. Arraste o fundo para mover o mapa, roda do mouse dá zoom.",
    mao:"Arraste para mover o mapa. Roda do mouse ou pinça dá zoom.", regua:"Arraste para medir. Conta como no Livro do Jogador: cada quadrado, diagonal inclusive, vale a medida da grade.",
    lapis:"Arraste para desenhar com a cor escolhida.", circ:"Arraste do centro até a borda.", cone:"Arraste da ponta do cone na direção dele.", linha:"Arraste do começo ao fim da linha.", quad:"Arraste de um canto ao outro.",
    revela:"Arraste para revelar quadrados (Shift: retângulo). Ligue a névoa na aba Névoa.", cobre:"Arraste para cobrir quadrados (Shift: retângulo).",
    marca:"Clique para mostrar um sinal no mapa (aparece na tela dos jogadores).", borra:"Clique num desenho ou numa área para apagar."};

  let raiz;
  if (TELA){
    document.body.classList.add("mesa-tela");
    raiz = document.createElement("div"); raiz.id = "view-mesa-tela";
    raiz.innerHTML = '<canvas class="ms-cv" aria-label="Mapa"></canvas><div class="ms-ini"></div>' +
      '<div class="ms-tbt"><button type="button" data-tela="fit" title="Mostrar o mapa todo">Ajustar</button><button type="button" data-tela="cheia" title="Tela cheia">Tela cheia</button></div>';
    document.body.appendChild(raiz);
  } else {
    raiz = document.createElement("main"); raiz.id = "view-mesa"; raiz.hidden = true;
    raiz.innerHTML =
      '<div class="ms">' +
        '<div class="ms-top">' +
          '<label>Cena <select id="ms-cena" aria-label="Cena"></select></label><button type="button" data-a="novacena">+ Cena</button>' +
          '<label class="ms-cor">Cor <input type="color" id="ms-cor" value="#d43a2f" aria-label="Cor do desenho e das áreas"></label>' +
          '<span class="ms-esp"></span>' +
          '<button type="button" data-a="tela" class="go" title="Abre a tela dos jogadores noutra janela: arraste para a TV ou o 2º monitor">Tela dos jogadores</button>' +
          '<label title="A tela dos jogadores mostra o que você está vendo"><input type="checkbox" id="ms-seguir"> Jogadores seguem minha vista</label>' +
          '<label title="Mostra aqui o que os jogadores veem"><input type="checkbox" id="ms-prev"> Ver como jogador</label>' +
          '<span class="ms-zoom"><button type="button" data-a="zmenos" aria-label="Diminuir zoom">−</button><b id="ms-z">100%</b><button type="button" data-a="zmais" aria-label="Aumentar zoom">+</button><button type="button" data-a="fit">Ajustar</button></span>' +
        '</div>' +
        '<div class="ms-body">' +
          '<div class="ms-ferr" role="toolbar" aria-label="Ferramentas">' + FERR.map(([k, t]) => '<button type="button" data-f="' + k + '" title="' + t + '" aria-label="' + t + '">' + svg(k) + '</button>').join("") + '</div>' +
          '<div class="ms-palco"><canvas class="ms-cv" tabindex="0" aria-label="Mapa"></canvas><div class="ms-ini"></div><div class="ms-dica" id="ms-dica"></div><div class="ms-msg" id="ms-msg" role="status"></div></div>' +
          '<aside class="ms-lado"><div class="ms-abas" role="tablist">' + [["tok","Tokens"],["cena","Cena"],["nev","Névoa e luz"]].map(([k, t]) => '<button type="button" role="tab" data-aba="' + k + '">' + t + '</button>').join("") + '</div><div id="ms-painel"></div></aside>' +
        '</div>' +
      '</div>';
    (document.getElementById("view-notas") || document.body).insertAdjacentElement("afterend", raiz);
    const nav = document.querySelector(".tabs");
    if (nav){ const a = document.createElement("a"); a.href = "#mesa"; a.textContent = "Mesa"; nav.appendChild(a); }
    ESCUDO.extraViews = Object.assign(ESCUDO.extraViews || {}, {mesa: "view-mesa"});
  }
  const $ = s => raiz.querySelector(s);
  const cv = $(".ms-cv"), ctx = cv.getContext("2d");
  const fog = document.createElement("canvas"), fctx = fog.getContext("2d");
  const esc2 = document.createElement("canvas"), ectx = esc2.getContext("2d");
  let tt;
  function aviso(m){ const e = $("#ms-msg"); if (!e) return; e.textContent = m; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 4000); }

  /* ---------- vista ---------- */
  let V = {k:1, x:0, y:0}, ferr = "sel", selId = null, prev = false, aba = "tok";
  const jog = () => TELA || prev;
  const dpr = () => window.devicePixelRatio || 1;
  function tamanho(){
    const r = cv.getBoundingClientRect(), d = dpr();
    const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
    if (cv.width !== w || cv.height !== h){ cv.width = fog.width = esc2.width = w; cv.height = fog.height = esc2.height = h; return true; }
  }
  function ajusta(){
    const s = S(), r = cv.getBoundingClientRect(); if (!r.width) return;
    const k = Math.min(r.width / W(s), r.height / H(s)) * .94;
    V = {k, x:(r.width - W(s) * k) / 2, y:(r.height - H(s) * k) / 2}; pede(); vistaMudou();
  }
  const mundo = (sx, sy) => ({x:(sx - V.x) / V.k, y:(sy - V.y) / V.k});
  function zoom(f, sx, sy){
    const r = cv.getBoundingClientRect(); if (sx == null){ sx = r.width / 2; sy = r.height / 2; }
    const p = mundo(sx, sy), k = Math.min(8, Math.max(.05, V.k * f));
    V = {k, x:sx - p.x * k, y:sy - p.y * k}; pede(); vistaMudou();
  }
  let vt = 0;
  function vistaMudou(){
    const z = $("#ms-z"); if (z) z.textContent = Math.round(V.k * 100) + "%";
    if (TELA || !M.seguir) return;
    clearTimeout(vt); vt = setTimeout(mandaVista, 80);
  }
  function mandaVista(){ const r = cv.getBoundingClientRect(), c = mundo(r.width / 2, r.height / 2); manda({t:"vista", cena:M.cur, cx:c.x, cy:c.y, w:r.width / V.k, h:r.height / V.k}); }

  /* ---------- tokens ---------- */
  function info(t){
    if (t.ficha){
      const f = !TELA && ESCUDO.fichasVTT ? ESCUDO.fichasVTT.info(t.ficha) : null;
      const c = fichaDe(t.ficha), v = t.vis || {}, rot = c && c.ed === "dh" ? "Evasão" : "CA";
      if (f) return {n:f.n, hp:f.hp, max:f.max, ca:f.ca, rot, pc:true};
      return {n:(c && c.name) || v.n || t.n, hp:v.hp, max:v.max, ca:v.ca, rot, pc:true};
    }
    if (t.dh){ const x = combateDH().find(x => x.id === t.dh); if (x) return Object.assign({n:x.nome, cond:x.cond, rot:"Dificuldade"}, vidaDH(x)); }
    if (t.mon){ const m = (combate().list || []).find(x => x.id === t.mon); if (m) return {n:m.name, hp:m.hp, max:m.max, ca:m.ac, cond:m.cond}; }
    return {n:t.n, hp:t.max ? (t.hp ?? t.max) : null, max:+t.max || 0, ca:t.ca, pc:t.pc};
  }
  /* lacaios contam quantos estão de pé; os outros, os Pontos de Vida que restam */
  function vidaDH(x){
    const a = x.a || {}, lac = x.vivos != null, max = lac ? +x.total || 0 : +a.pv || 0;
    return {hp:lac ? +x.vivos || 0 : Math.max(0, max - (+x.pvM || 0)), max, ca:a.dif};
  }
  const poeDH = (x, hid) => poe({dh:x.id, n:x.nome, cor:"#6d2f8f", hid:!!hid});
  /* ordem de iniciativa da aba Combate */
  function ordem(){
    const C = combate(), itens = (C.pcs || []).concat(C.list || []), pos = new Map((C.seq || []).map((id, i) => [id, i]));
    const k = x => pos.has(x.id) ? pos.get(x.id) : 1e6 + itens.indexOf(x);
    return {lista:itens.slice().sort((a, b) => k(a) - k(b)), cur:C.cur};
  }
  const tokenDe = (s, x) => s.tokens.find(t => t.mon === x.id) || (x.pc ? s.tokens.find(t => nrm(info(t).n) === nrm(x.name)) : null);
  function daVez(s){ const o = ordem(); const x = o.lista.find(y => y.id === o.cur); return x ? tokenDe(s, x) : null; }
  const visivel = t => !t.hid || !jog();
  function noPonto(s, p){
    for (let i = s.tokens.length - 1; i >= 0; i--){
      const t = s.tokens[i]; if (!visivel(t)) continue;
      const r = t.s * s.cell / 2, cx = s.ox + (t.x + t.s / 2) * s.cell, cy = s.oy + (t.y + t.s / 2) * s.cell;
      if (Math.hypot(p.x - cx, p.y - cy) <= r) return t;
    }
    return null;
  }
  function livre(s, x, y, tam){
    const ocupa = (a, b) => s.tokens.some(t => a < t.x + t.s && a + tam > t.x && b < t.y + t.s && b + tam > t.y);
    for (let r = 0; r < 30; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++){
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a + tam > nCols(s) || b + tam > nRows(s)) continue;
      if (!ocupa(a, b)) return [a, b];
    }
    return [x, y];
  }
  function poe(t){
    const s = S(), r = cv.getBoundingClientRect(), c = mundo(r.width / 2, r.height / 2);
    t = Object.assign({id:uid(), x:0, y:0, s:1, cor:"#3b6fb6", luz:0, luz2:0, hid:false}, t);
    const [x, y] = livre(s, Math.max(0, Math.floor((c.x - s.ox) / s.cell)), Math.max(0, Math.floor((c.y - s.oy) / s.cell)), t.s);
    t.x = x; t.y = y; s.tokens.push(t); selId = t.id; atualizaVis(); salva(); pede(); painel();
    return t;
  }
  /* PV das fichas vão junto no estado, para a tela dos jogadores (que não tem a ficha aberta) */
  function atualizaVis(){
    if (TELA || !ESCUDO.fichasVTT) return false;
    let mudou = false;
    M.cenas.forEach(s => s.tokens.forEach(t => { if (!t.ficha) return; const f = ESCUDO.fichasVTT.info(t.ficha); if (!f) return;
      const v = {n:f.n, hp:f.hp, max:f.max, ca:f.ca}; if (JSON.stringify(v) !== JSON.stringify(t.vis)){ t.vis = v; mudou = true; } }));
    return mudou;
  }

  /* ---------- desenho do mapa ---------- */
  let pedido = false;
  const raf = window.requestAnimationFrame ? f => window.requestAnimationFrame(f) : f => setTimeout(f, 16);
  function pede(){ if (!pedido){ pedido = true; raf(desenha); } }
  let R = null, Rremota = null, area = null, traco = null, retNev = null, mov = null;
  const pings = [];
  const corHP = f => f > .5 ? "#3fa24f" : f > .25 ? "#d9a12b" : "#cf3b2f";
  function desenha(){
    pedido = false; if (!ctx) return; tamanho();
    const s = S(), d = dpr(), w = cv.width, h = cv.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = TELA ? "#000" : "#15181c"; ctx.fillRect(0, 0, w, h);
    const T = [d * V.k, 0, 0, d * V.k, d * V.x, d * V.y];
    ctx.setTransform(...T);
    // fundo
    const mapa = s.map ? pic("idb:" + s.map) : null;
    if (mapa) ctx.drawImage(mapa, 0, 0, s.w, s.h);
    else { ctx.fillStyle = s.map ? "#333" : "#c9c2ad"; ctx.fillRect(0, 0, W(s), H(s)); }
    // grade
    if (s.grade && s.cell > 2){
      ctx.save(); ctx.globalAlpha = s.galfa; ctx.strokeStyle = s.gcor; ctx.lineWidth = Math.max(1 / V.k, s.cell / 70); ctx.beginPath();
      for (let x = s.ox; x <= W(s) + .1; x += s.cell){ ctx.moveTo(x, s.oy); ctx.lineTo(x, H(s)); }
      for (let y = s.oy; y <= H(s) + .1; y += s.cell){ ctx.moveTo(s.ox, y); ctx.lineTo(W(s), y); }
      ctx.stroke(); ctx.restore();
    }
    // desenhos e áreas
    s.des.concat(traco ? [traco] : []).forEach(t => { if (t.pts.length < 2) return; ctx.save(); ctx.strokeStyle = t.cor; ctx.lineWidth = t.w; ctx.lineCap = ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(...t.pts[0]); t.pts.forEach(p => ctx.lineTo(...p)); ctx.stroke(); ctx.restore(); });
    s.areas.concat(area ? [area] : []).forEach(a => desenhaArea(s, a, a === area));
    // alcances de Daggerheart ao redor dos tokens marcados
    if (alcDH(s)) s.tokens.forEach(t => { if (t.alc && visivel(t)) desenhaAlcances(s, t); });
    // tokens
    const vez = daVez(s);
    s.tokens.forEach(t => { if (visivel(t) && t !== (mov && mov.t)) desenhaToken(s, t, t === vez); });
    if (mov) desenhaToken(s, mov.t, mov.t === vez, true);
    // escuridão com as luzes dos tokens
    if (s.escuro > 0){
      ectx.setTransform(1, 0, 0, 1, 0, 0); ectx.clearRect(0, 0, w, h); ectx.setTransform(...T);
      ectx.globalCompositeOperation = "source-over"; ectx.fillStyle = "#05070a"; ectx.fillRect(0, 0, W(s), H(s));
      ectx.globalCompositeOperation = "destination-out";
      s.tokens.forEach(t => { if (!visivel(t) || !(t.luz > 0 || t.luz2 > 0)) return;
        const px = s.cell / s.metros, r1 = (+t.luz || 0) * px, r2 = r1 + (+t.luz2 || 0) * px, cx = s.ox + (t.x + t.s / 2) * s.cell, cy = s.oy + (t.y + t.s / 2) * s.cell;
        const g = ectx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(r2, 1)), f = r2 ? r1 / r2 : 1;
        g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(Math.max(0, f - .02), "rgba(0,0,0,1)"); if (f < 1){ g.addColorStop(Math.min(1, f + .02), "rgba(0,0,0,.55)"); } g.addColorStop(1, "rgba(0,0,0,0)");
        ectx.fillStyle = g; ectx.beginPath(); ectx.arc(cx, cy, Math.max(r2, 1), 0, 7); ectx.fill(); });
      ectx.globalCompositeOperation = "source-over";
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = jog() ? s.escuro : s.escuro * .5; ctx.drawImage(esc2, 0, 0); ctx.globalAlpha = 1; ctx.setTransform(...T);
    }
    // névoa
    if (s.nevoa){
      fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, w, h); fctx.setTransform(...T);
      fctx.fillStyle = jog() ? "#000" : "#1b1e24"; fctx.fillRect(0, 0, W(s), H(s));
      const rv = rev(s), e = .6 / V.k;
      rv.forEach(k => { const [c, r] = k.split(",").map(Number); fctx.clearRect(s.ox + c * s.cell - e, s.oy + r * s.cell - e, s.cell + 2 * e, s.cell + 2 * e); });
      if (retNev){ fctx.fillStyle = retNev.cobre ? "rgba(0,0,0,.4)" : "rgba(255,255,255,.25)"; const q = retQuad(s, retNev); fctx.fillRect(s.ox + q.c0 * s.cell, s.oy + q.r0 * s.cell, (q.c1 - q.c0 + 1) * s.cell, (q.r1 - q.r0 + 1) * s.cell); }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = jog() ? 1 : .6; ctx.drawImage(fog, 0, 0); ctx.globalAlpha = 1; ctx.setTransform(...T);
    }
    // régua e movimento
    [R, Rremota].forEach(r => { if (r) desenhaRegua(s, r.a, r.b); });
    if (mov && mov.dist) desenhaRegua(s, mov.a, mov.b, true);
    // sinais
    const agora = performance.now();
    for (let i = pings.length - 1; i >= 0; i--){
      const p = pings[i], f = (agora - p.t) / 1600; if (f >= 1){ pings.splice(i, 1); continue; }
      ctx.save(); ctx.strokeStyle = p.cor; ctx.lineWidth = s.cell * .08; ctx.globalAlpha = 1 - f;
      [0, .3].forEach(o => { const g = (f + o) % 1; ctx.beginPath(); ctx.arc(p.x, p.y, s.cell * (.2 + g * 1.4), 0, 7); ctx.stroke(); });
      ctx.restore();
    }
    if (pings.length) pede();
    ini();
  }
  function desenhaAlcances(s, t){
    ctx.save(); ctx.lineWidth = Math.max(2 / V.k, s.cell * .05);
    ALCANCES.forEach(([k, nome, cor]) => {
      const x = s.ox + (t.x - k) * s.cell, y = s.oy + (t.y - k) * s.cell, l = (t.s + 2 * k) * s.cell;
      ctx.strokeStyle = cor; ctx.setLineDash([s.cell * .25, s.cell * .15]); ctx.strokeRect(x, y, l, l); ctx.setLineDash([]);
      rotulo(x + l / 2, y, nome, s);
    });
    ctx.restore();
  }
  function desenhaToken(s, t, vez, arrastando){
    const r = t.s * s.cell / 2, cx = s.ox + (t.x + t.s / 2) * s.cell, cy = s.oy + (t.y + t.s / 2) * s.cell, I = info(t);
    ctx.save();
    if (t.hid) ctx.globalAlpha = .45;
    if (arrastando){ ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 12 * dpr(); }
    if (vez){ ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * 1.06, 0, 7); ctx.fillStyle = "rgba(255,206,84,.55)"; ctx.fill(); ctx.restore(); }
    ctx.beginPath(); ctx.arc(cx, cy, r * .92, 0, 7); ctx.fillStyle = t.cor; ctx.fill(); ctx.shadowBlur = 0;
    const im = pic(t.img || (t.ficha ? "ficha:" + t.ficha : ""));
    if (im){
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r * .8, 0, 7); ctx.clip();
      const q = Math.max(2 * r * .8 / im.width, 2 * r * .8 / im.height), iw = im.width * q, ih = im.height * q;
      ctx.drawImage(im, cx - iw / 2, cy - ih / 2, iw, ih); ctx.restore();
    } else {
      const ini = (I.n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase() || "?";
      ctx.fillStyle = "#fff"; ctx.font = "700 " + (r * (ini.length > 1 ? .62 : .8)) + "px " + getComputedStyle(document.body).fontFamily; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ini, cx, cy + r * .04);
    }
    ctx.lineWidth = r * .1; ctx.strokeStyle = "rgba(0,0,0,.55)"; ctx.beginPath(); ctx.arc(cx, cy, r * .92, 0, 7); ctx.stroke();
    if (t.id === selId && !jog()){ ctx.save(); ctx.setLineDash([r * .2, r * .14]); ctx.lineWidth = r * .07; ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(cx, cy, r * 1.04, 0, 7); ctx.stroke(); ctx.restore(); }
    // PV: o mestre vê todos; os jogadores, só os dos personagens
    if (I.max > 0 && I.hp != null && (!jog() || I.pc)){
      const f = Math.max(0, Math.min(1, I.hp / I.max)), bw = r * 1.5, bh = Math.max(r * .16, 3 / V.k), bx = cx - bw / 2, by = cy + r * .86;
      ctx.fillStyle = "rgba(0,0,0,.7)"; ctx.fillRect(bx - bh * .2, by - bh * .2, bw + bh * .4, bh * 1.4); ctx.fillStyle = corHP(f); ctx.fillRect(bx, by, bw * f, bh);
    }
    if (I.hp === 0 && I.max > 0){ ctx.strokeStyle = "rgba(200,30,30,.9)"; ctx.lineWidth = r * .14; ctx.beginPath(); ctx.moveTo(cx - r * .6, cy - r * .6); ctx.lineTo(cx + r * .6, cy + r * .6); ctx.moveTo(cx + r * .6, cy - r * .6); ctx.lineTo(cx - r * .6, cy + r * .6); ctx.stroke(); }
    // nome
    const fs = Math.max(s.cell * .2, 11 / V.k);
    if (r * V.k < 13 && !vez && t.id !== selId){ ctx.restore(); return; }
    ctx.font = "600 " + fs + "px " + getComputedStyle(document.body).fontFamily; ctx.textAlign = "center"; ctx.textBaseline = "top";
    const nome = (I.n || "") + (t.hid && !jog() ? " (oculto)" : "");
    if (nome){ const tw = ctx.measureText(nome).width; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(cx - tw / 2 - fs * .25, cy + r * 1.08, tw + fs * .5, fs * 1.2); ctx.fillStyle = "#fff"; ctx.fillText(nome, cx, cy + r * 1.08 + fs * .1); }
    ctx.restore();
  }
  /* distância como no Livro do Jogador: cada quadrado (diagonal inclusive) vale a medida da grade */
  function distancia(s, a, b){
    const ca = Math.floor((a.x - s.ox) / s.cell), ra = Math.floor((a.y - s.oy) / s.cell), cb = Math.floor((b.x - s.ox) / s.cell), rb = Math.floor((b.y - s.oy) / s.cell);
    const n = Math.max(Math.abs(cb - ca), Math.abs(rb - ra));
    return {n, m:n * s.metros};
  }
  const fmtM = m => (Math.round(m * 10) / 10).toLocaleString("pt-BR") + " m";
  function rotulo(x, y, txt, s){
    const fs = Math.max(s.cell * .26, 13 / V.k);
    ctx.font = "700 " + fs + "px " + getComputedStyle(document.body).fontFamily; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const tw = ctx.measureText(txt).width; ctx.fillStyle = "rgba(15,17,20,.85)"; ctx.fillRect(x - tw / 2 - fs * .4, y - fs * .75, tw + fs * .8, fs * 1.5);
    ctx.fillStyle = "#fff"; ctx.fillText(txt, x, y);
  }
  function desenhaRegua(s, a, b, mover){
    const d = distancia(s, a, b);
    ctx.save(); ctx.strokeStyle = mover ? "#ffd054" : "#fff"; ctx.lineWidth = Math.max(3 / V.k, s.cell * .05); ctx.setLineDash([s.cell * .2, s.cell * .12]);
    ctx.shadowColor = "#000"; ctx.shadowBlur = 4 * dpr();
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    [a, b].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, s.cell * .08, 0, 7); ctx.fillStyle = ctx.strokeStyle; ctx.fill(); });
    ctx.restore();
    rotulo(b.x, b.y - s.cell * .55, textoRegua(s, d), s);
  }
  const textoRegua = (s, d) => (alcDH(s) ? alcanceDe(d.n) : fmtM(d.m)) + " · " + quadrados(d.n);
  function geoArea(s, a){
    const g = geoMetros(s, a);
    if (alcDH(s)){ const n = Math.round(g.m / s.metros); g.txt = ({circ:"raio ", quad:"lado ", cone:"cone ", linha:"linha "})[a.t] + alcanceDe(n) + " · " + quadrados(n); }
    return g;
  }
  function geoMetros(s, a){
    const dx = a.x2 - a.x, dy = a.y2 - a.y, px = s.cell / s.metros;
    const passo = v => Math.max(s.metros, Math.round(v / px / s.metros) * s.metros);
    if (a.t === "circ"){ const m = passo(Math.hypot(dx, dy)); return {m, txt:"raio " + fmtM(m), r:m * px}; }
    if (a.t === "quad"){ const m = passo(Math.max(Math.abs(dx), Math.abs(dy))); return {m, txt:fmtM(m) + " de lado", l:m * px}; }
    const m = passo(Math.hypot(dx, dy)); return {m, txt:(a.t === "cone" ? "cone " : "linha ") + fmtM(m), L:m * px, ang:Math.atan2(dy, dx)};
  }
  function caminhoArea(s, a, c){
    const g = geoArea(s, a); c.beginPath();
    if (a.t === "circ") c.arc(a.x, a.y, g.r, 0, 7);
    else if (a.t === "quad"){ const sx = Math.sign(a.x2 - a.x) || 1, sy = Math.sign(a.y2 - a.y) || 1; c.rect(a.x, a.y, g.l * sx, g.l * sy); }
    else if (a.t === "cone"){ const h = Math.atan(.5); c.moveTo(a.x, a.y); c.lineTo(a.x + Math.cos(g.ang - h) * g.L / Math.cos(h), a.y + Math.sin(g.ang - h) * g.L / Math.cos(h)); c.lineTo(a.x + Math.cos(g.ang + h) * g.L / Math.cos(h), a.y + Math.sin(g.ang + h) * g.L / Math.cos(h)); c.closePath(); }
    else { const lw = s.cell / 2, nx = -Math.sin(g.ang) * lw, ny = Math.cos(g.ang) * lw, ex = a.x + Math.cos(g.ang) * g.L, ey = a.y + Math.sin(g.ang) * g.L; c.moveTo(a.x + nx, a.y + ny); c.lineTo(ex + nx, ey + ny); c.lineTo(ex - nx, ey - ny); c.lineTo(a.x - nx, a.y - ny); c.closePath(); }
    return g;
  }
  function desenhaArea(s, a, vivo){
    ctx.save(); const g = caminhoArea(s, a, ctx);
    ctx.fillStyle = a.cor + "44"; ctx.fill(); ctx.lineWidth = Math.max(2 / V.k, s.cell * .04); ctx.strokeStyle = a.cor; ctx.stroke(); ctx.restore();
    if (vivo) rotulo(a.x2, a.y2 - s.cell * .5, g.txt, s);
  }
  function retQuad(s, r){
    const c = p => Math.floor((p.x - s.ox) / s.cell), l = p => Math.floor((p.y - s.oy) / s.cell);
    return {c0:Math.min(c(r.a), c(r.b)), c1:Math.max(c(r.a), c(r.b)), r0:Math.min(l(r.a), l(r.b)), r1:Math.max(l(r.a), l(r.b))};
  }

  /* faixa de iniciativa (aba Combate) */
  let iniAnt = null;
  function ini(){
    const el = $(".ms-ini"), s = S(), o = ordem();
    const lista = o.lista.filter(x => { const t = tokenDe(s, x); return !(jog() && t && t.hid) && !(jog() && !x.pc && !t); });
    const h = (o.cur && lista.length) ? lista.map(x => '<button type="button" data-ini="' + esc(x.id) + '" class="' + (x.id === o.cur ? "vez" : "") + (!x.pc && x.hp === 0 ? " caido" : "") + '">' + esc(x.name) + '</button>').join("") : "";
    if (h !== iniAnt){ el.innerHTML = h; el.hidden = !h; iniAnt = h; }
  }

  /* ---------- ponteiro ---------- */
  const ptrs = new Map(); let gesto = null, espaco = false;
  const ponto = e => { const r = cv.getBoundingClientRect(); return {sx:e.clientX - r.left, sy:e.clientY - r.top}; };
  function pincel(s, p, cobre, raio){
    const c0 = Math.floor((p.x - s.ox) / s.cell), r0 = Math.floor((p.y - s.oy) / s.cell), set = rev(s), n = (raio || 1) - 1;
    let mudou = false;
    for (let dc = -n; dc <= n; dc++) for (let dr = -n; dr <= n; dr++){
      const c = c0 + dc, r = r0 + dr; if (c < 0 || r < 0 || c >= nCols(s) || r >= nRows(s)) continue;
      const k = c + "," + r; if (cobre ? set.delete(k) : !set.has(k) && set.add(k)) mudou = true;
    }
    if (mudou){ s.rev = [...set]; revDe = s.rev; }
    return mudou;
  }
  cv.addEventListener("contextmenu", e => e.preventDefault());
  cv.addEventListener("pointerdown", e => {
    try { cv.setPointerCapture(e.pointerId); } catch(err){}
    const P = ponto(e); if (e.isPrimary !== false) ptrs.clear(); ptrs.set(e.pointerId, P);
    if (ptrs.size === 2){ const [a, b] = [...ptrs.values()]; gesto = {tipo:"pinca", d:Math.hypot(a.sx - b.sx, a.sy - b.sy), m:{sx:(a.sx + b.sx) / 2, sy:(a.sy + b.sy) / 2}, V:{...V}}; traco = area = R = mov = retNev = null; pede(); return; }
    if (ptrs.size > 2) return;
    const s = S(), p = mundo(P.sx, P.sy);
    if (TELA || e.button === 1 || e.button === 2 || espaco || ferr === "mao"){ gesto = {tipo:"pan", P, V:{...V}}; return; }
    if (ferr === "sel"){
      const t = noPonto(s, p);
      if (t && !prev){ selId = t.id; const cx = s.ox + (t.x + t.s / 2) * s.cell, cy = s.oy + (t.y + t.s / 2) * s.cell;
        mov = {t, dx:p.x - (s.ox + t.x * s.cell), dy:p.y - (s.oy + t.y * s.cell), a:{x:cx, y:cy}, b:{x:cx, y:cy}, x0:t.x, y0:t.y, dist:false};
        gesto = {tipo:"mover"}; painel(); pede(); return; }
      if (selId){ selId = null; painel(); pede(); }
      gesto = {tipo:"pan", P, V:{...V}}; return;
    }
    if (prev) { gesto = {tipo:"pan", P, V:{...V}}; return; }
    const cor = $("#ms-cor").value;
    if (ferr === "regua"){ R = {a:p, b:p}; gesto = {tipo:"regua"}; }
    else if (ferr === "lapis"){ traco = {id:uid(), cor, w:Math.max(2, s.cell * .06), pts:[[p.x, p.y]]}; gesto = {tipo:"lapis"}; }
    else if (["circ","cone","linha","quad"].includes(ferr)){ const a0 = ferr === "quad" ? {x:s.ox + Math.round((p.x - s.ox) / s.cell) * s.cell, y:s.oy + Math.round((p.y - s.oy) / s.cell) * s.cell} : p;
      area = {id:uid(), t:ferr, cor, x:a0.x, y:a0.y, x2:a0.x, y2:a0.y}; gesto = {tipo:"area"}; }
    else if (ferr === "revela" || ferr === "cobre"){
      if (!s.nevoa){ s.nevoa = true; aviso("Névoa ligada: o mapa começa coberto para os jogadores."); painel(); }
      if (e.shiftKey){ retNev = {a:p, b:p, cobre:ferr === "cobre"}; gesto = {tipo:"retnev"}; }
      else { pincel(s, p, ferr === "cobre", M.pincel || 1); gesto = {tipo:"nevoa"}; }
    }
    else if (ferr === "marca"){ const pg = {x:p.x, y:p.y, cor, t:performance.now()}; pings.push(pg); manda({t:"ping", cena:M.cur, x:p.x, y:p.y, cor}); gesto = null; }
    else if (ferr === "borra"){ apaga(s, p); gesto = {tipo:"borra"}; }
    pede();
  });
  cv.addEventListener("pointermove", e => {
    if (!ptrs.has(e.pointerId)){ return; }
    const P = ponto(e); ptrs.set(e.pointerId, P); if (!gesto) return;
    const s = S(), p = mundo(P.sx, P.sy);
    if (gesto.tipo === "pinca" && ptrs.size === 2){
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.sx - b.sx, a.sy - b.sy), m = {sx:(a.sx + b.sx) / 2, sy:(a.sy + b.sy) / 2};
      const k = Math.min(8, Math.max(.05, gesto.V.k * d / gesto.d)), w = {x:(gesto.m.sx - gesto.V.x) / gesto.V.k, y:(gesto.m.sy - gesto.V.y) / gesto.V.k};
      V = {k, x:m.sx - w.x * k, y:m.sy - w.y * k}; vistaMudou();
    }
    else if (gesto.tipo === "pan"){ V = {k:V.k, x:gesto.V.x + P.sx - gesto.P.sx, y:gesto.V.y + P.sy - gesto.P.sy}; vistaMudou(); }
    else if (gesto.tipo === "mover"){
      const t = mov.t; t.x = (p.x - mov.dx - s.ox) / s.cell; t.y = (p.y - mov.dy - s.oy) / s.cell;
      mov.b = {x:s.ox + (t.x + t.s / 2) * s.cell, y:s.oy + (t.y + t.s / 2) * s.cell}; mov.dist = Math.hypot(mov.b.x - mov.a.x, mov.b.y - mov.a.y) > s.cell * .4;
    }
    else if (gesto.tipo === "regua"){ R.b = p; manda({t:"regua", cena:M.cur, a:R.a, b:R.b}); }
    else if (gesto.tipo === "lapis"){ const u = traco.pts[traco.pts.length - 1]; if (Math.hypot(p.x - u[0], p.y - u[1]) > 2 / V.k) traco.pts.push([Math.round(p.x * 10) / 10, Math.round(p.y * 10) / 10]); }
    else if (gesto.tipo === "area"){ area.x2 = p.x; area.y2 = p.y; }
    else if (gesto.tipo === "nevoa"){ if (pincel(s, p, ferr === "cobre", M.pincel || 1)) salvaLogo(); }
    else if (gesto.tipo === "retnev"){ retNev.b = p; }
    else if (gesto.tipo === "borra"){ apaga(s, p); }
    pede();
  });
  let sl = 0; function salvaLogo(){ clearTimeout(sl); sl = setTimeout(salva, 120); }
  function fim(e){
    ptrs.delete(e.pointerId);
    if (!gesto) return;
    const s = S(), g = gesto; gesto = ptrs.size ? gesto : null;
    if (g.tipo === "pinca"){ gesto = null; return; }
    if (g.tipo === "mover" && mov){
      const t = mov.t;
      if (!e.altKey){ t.x = Math.round(t.x); t.y = Math.round(t.y); }
      t.x = Math.max(0, Math.min(nCols(s) - t.s, t.x)); t.y = Math.max(0, Math.min(nRows(s) - t.s, t.y));
      mov = null; salva(); painel();
    }
    else if (g.tipo === "regua"){ R = null; manda({t:"regua", cena:M.cur, a:null}); }
    else if (g.tipo === "lapis"){ if (traco.pts.length > 1) s.des.push(traco); traco = null; salva(); }
    else if (g.tipo === "area"){ if (geoArea(s, area).m && Math.hypot(area.x2 - area.x, area.y2 - area.y) > s.cell * .3) s.areas.push(area); area = null; salva(); }
    else if (g.tipo === "nevoa"){ salva(); }
    else if (g.tipo === "retnev"){ const q = retQuad(s, retNev), set = rev(s);
      for (let c = Math.max(0, q.c0); c <= Math.min(nCols(s) - 1, q.c1); c++) for (let r = Math.max(0, q.r0); r <= Math.min(nRows(s) - 1, q.r1); r++){ const k = c + "," + r; retNev.cobre ? set.delete(k) : set.add(k); }
      s.rev = [...set]; revDe = s.rev; retNev = null; salva(); }
    else if (g.tipo === "borra"){ salva(); }
    gesto = null; pede();
  }
  cv.addEventListener("pointerup", fim); cv.addEventListener("pointercancel", fim);
  cv.addEventListener("wheel", e => { e.preventDefault(); const P = ponto(e); zoom(Math.exp(-e.deltaY * .0015), P.sx, P.sy); }, {passive:false});
  cv.addEventListener("dblclick", e => {
    if (TELA || prev) return; const P = ponto(e), t = noPonto(S(), mundo(P.sx, P.sy)); if (!t) return;
    if (t.ficha && ESCUDO.fichasVTT) ESCUDO.fichasVTT.abrir(t.ficha); else if (t.mon) location.hash = "#combate"; else if (t.dh) abreCombateDH();
  });
  function apaga(s, p){
    if (!ctx) return false;
    const perto = 8 / V.k + s.cell * .1;
    const i = s.des.findIndex(t => t.pts.some((q, j) => { const r = t.pts[j + 1] || q; const L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; const u = Math.max(0, Math.min(1, ((p.x - q[0]) * (r[0] - q[0]) + (p.y - q[1]) * (r[1] - q[1])) / (L * L))); return Math.hypot(p.x - q[0] - u * (r[0] - q[0]), p.y - q[1] - u * (r[1] - q[1])) < perto; }));
    if (i >= 0){ s.des.splice(i, 1); return true; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let k = s.areas.length - 1; k >= 0; k--){ caminhoArea(s, s.areas[k], ctx); if (ctx.isPointInPath(p.x, p.y)){ ctx.restore(); s.areas.splice(k, 1); return true; } }
    ctx.restore();
    return false;
  }

  /* ---------- teclado ---------- */
  const ATALHO = {v:"sel", h:"mao", r:"regua", d:"lapis", c:"circ", n:"revela", p:"marca", e:"borra"};
  document.addEventListener("keydown", e => {
    if (TELA || raiz.hidden) return;
    if (/^(INPUT|SELECT|TEXTAREA)$/.test((e.target || {}).tagName) || e.ctrlKey || e.metaKey) return;
    if (e.key === " "){ espaco = true; e.preventDefault(); return; }
    const s = S(), t = s.tokens.find(x => x.id === selId);
    if (t && (e.key === "Delete" || e.key === "Backspace")){ s.tokens = s.tokens.filter(x => x !== t); selId = null; salva(); painel(); pede(); e.preventDefault(); return; }
    const mv = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]}[e.key];
    if (t && mv){ t.x = Math.max(0, Math.min(nCols(s) - t.s, Math.round(t.x) + mv[0])); t.y = Math.max(0, Math.min(nRows(s) - t.s, Math.round(t.y) + mv[1])); salva(); pede(); e.preventDefault(); return; }
    const f = ATALHO[e.key.toLowerCase()]; if (f){ escolhe(f); e.preventDefault(); }
  });
  document.addEventListener("keyup", e => { if (e.key === " ") espaco = false; });
  function escolhe(f){
    ferr = f; raiz.querySelectorAll("[data-f]").forEach(b => b.setAttribute("aria-pressed", b.dataset.f === f));
    const d = $("#ms-dica"); if (d) d.textContent = DICA[f] || "";
    cv.style.cursor = f === "mao" ? "grab" : f === "sel" ? "default" : "crosshair";
  }

  const abreCombateDH = () => { if (ESCUDO.combateDH && ESCUDO.combateDH.abre) ESCUDO.combateDH.abre(); else location.hash = "#combate"; };
  /* ---------- painel do mestre ---------- */
  const num = (k, v, extra) => '<input type="number" data-c="' + k + '" value="' + esc(v) + '" ' + (extra || "") + '>';
  function painel(){
    if (TELA) return;
    const el = $("#ms-painel"), s = S();
    raiz.querySelectorAll("[data-aba]").forEach(b => b.setAttribute("aria-selected", b.dataset.aba === aba));
    $("#ms-cena").innerHTML = M.cenas.map(c => '<option value="' + c.id + '"' + (c.id === M.cur ? " selected" : "") + '>' + esc(c.nome) + '</option>').join("");
    $("#ms-seguir").checked = !!M.seguir; $("#ms-prev").checked = prev;
    let h = "";
    if (aba === "tok"){
      const t = s.tokens.find(x => x.id === selId);
      if (t){
        const I = info(t), lig = t.ficha || t.mon || t.dh, rot = I.rot || "CA";
        h += '<div class="ms-cx ms-sel"><h3>' + esc(I.n || "Token") + '</h3>' +
          (lig ? '<p class="note">' + (t.ficha ? "Ligado à ficha: PV e " + rot + " vêm de lá." : "Ligado ao Combate: PV vêm de lá.") + (I.max ? " PV " + I.hp + "/" + I.max : "") + (I.ca ? " · " + rot + " " + I.ca : "") + (I.cond && I.cond.length ? " · " + esc(I.cond.join(", ")) : "") + '</p>'
               : '<label>Nome<input data-t="n" value="' + esc(t.n) + '"></label><div class="ms-l2"><label>PV<input type="number" data-t="hp" value="' + esc(t.hp ?? "") + '"></label><label>PV máx.<input type="number" data-t="max" value="' + esc(t.max ?? "") + '"></label><label>CA<input type="number" data-t="ca" value="' + esc(t.ca ?? "") + '"></label></div>') +
          '<div class="ms-l2"><label>Tamanho<select data-t="s">' + [[.5,"Miúdo (½)"],[1,"Pequeno/Médio (1)"],[2,"Grande (2×2)"],[3,"Enorme (3×3)"],[4,"Imenso (4×4)"]].map(([v, n]) => '<option value="' + v + '"' + (+t.s === v ? " selected" : "") + '>' + n + '</option>').join("") + '</select></label>' +
          '<label>Cor<input type="color" data-t="cor" value="' + esc(t.cor) + '"></label></div>' +
          '<div class="ms-l2"><label>Luz forte (m)<input type="number" min="0" step="1.5" data-t="luz" value="' + esc(t.luz || 0) + '"></label><label>Penumbra (m)<input type="number" min="0" step="1.5" data-t="luz2" value="' + esc(t.luz2 || 0) + '"></label>' +
          '<label>Fonte<select data-luz><option value="">—</option><option value="6,6">Tocha</option><option value="3,3">Vela (1,5+1,5)</option><option value="9,9">Lanterna coberta</option><option value="12,12">Luz (truque)</option><option value="18,18">Lanterna</option><option value="0,0">Apagar</option></select></label></div>' +
          '<label class="ms-chk"><input type="checkbox" data-t="hid"' + (t.hid ? " checked" : "") + '> Oculto dos jogadores</label>' +
          (alcDH(s) ? '<label class="ms-chk"><input type="checkbox" data-t="alc"' + (t.alc ? " checked" : "") + '> Mostrar alcances ao redor</label>' : "") +
          (lig ? "" : '<label>Imagem<input type="file" accept="image/*" data-timg></label>') +
          '<div class="bt">' + (t.ficha ? '<button type="button" data-a="abrirficha">Abrir ficha</button>' : t.mon || t.dh ? '<button type="button" data-a="abrircomb">Abrir Combate</button>' : "") + '<button type="button" data-a="centra">Centralizar</button><button type="button" data-a="tirar" class="x">Tirar do mapa</button></div></div>';
      }
      const F = ESCUDO.fichasVTT ? ESCUDO.fichasVTT.lista() : fichas().map(c => ({id:c.id, n:c.name || "Sem nome", img:c.img}));
      h += '<div class="ms-cx"><h3>Personagens (Fichas)</h3>' + (F.length ? '<ul class="ms-lst">' + F.map(c => { const no = s.tokens.some(t => t.ficha === c.id);
        return '<li>' + (c.img ? '<img src="' + esc(c.img) + '" alt="">' : '<span class="ms-bola"></span>') + '<span>' + esc(c.n) + '</span>' + (no ? '<em>no mapa</em>' : '<button type="button" data-pf="' + esc(c.id) + '">Pôr</button>') + '</li>'; }).join("") + '</ul>' : '<p class="note">Sem fichas.</p>') + '</div>';
      const C = combate(), L = C.list || [];
      const LDH = combateDH();
      if (LDH.length || campDH()) h += '<div class="ms-cx"><h3>Combate de Daggerheart</h3>' + (LDH.length ? '<ul class="ms-lst">' + LDH.map(x => { const no = s.tokens.some(t => t.dh === x.id), v = vidaDH(x);
        return '<li><span class="ms-bola mon"></span><span>' + esc(x.nome) + ' <small>Dificuldade ' + esc(v.ca ?? "—") + ' · ' + (x.vivos != null ? "lacaios " : "PV ") + v.hp + '/' + v.max + '</small></span>' + (no ? '<em>no mapa</em>' : '<button type="button" data-pd="' + esc(x.id) + '">Pôr</button>') + '</li>'; }).join("") + '</ul><div class="bt"><button type="button" data-a="todosdh">Pôr todos (ocultos)</button></div>'
        : '<p class="note">Os adversários da aba Combate aparecem aqui.</p>') + '</div>';
      if (L.length || !campDH()) h += '<div class="ms-cx"><h3>Combate</h3>' + (L.length ? '<ul class="ms-lst">' + L.map(m => { const no = s.tokens.some(t => t.mon === m.id);
        return '<li><span class="ms-bola mon"></span><span>' + esc(m.name) + ' <small>CA ' + esc(m.ac) + ' · PV ' + esc(m.hp) + '/' + esc(m.max) + '</small></span>' + (no ? '<em>no mapa</em>' : '<button type="button" data-pm="' + esc(m.id) + '">Pôr</button>') + '</li>'; }).join("") + '</ul><div class="bt"><button type="button" data-a="todosmon">Pôr todos (ocultos)</button></div>'
        : '<p class="note">Os inimigos da aba Combate aparecem aqui.</p>') + '</div>';
      h += '<div class="ms-cx"><h3>Token avulso</h3><div class="ms-l2"><label>Nome<input id="ms-an" placeholder="Ex.: Guarda"></label><label>Cor<input type="color" id="ms-ac" value="#7a4fb5"></label></div>' +
        '<label>Imagem (opcional)<input type="file" accept="image/*" id="ms-ai"></label><div class="bt"><button type="button" data-a="avulso">Pôr no mapa</button></div></div>';
      if (s.tokens.length) h += '<div class="ms-cx"><h3>No mapa (' + s.tokens.length + ')</h3><ul class="ms-lst">' + s.tokens.map(t => '<li><span class="ms-bola" style="background:' + esc(t.cor) + '"></span><button type="button" class="ms-lk" data-sel="' + t.id + '">' + esc(info(t).n || "Token") + '</button><button type="button" data-ver="' + t.id + '" title="Mostrar ou ocultar dos jogadores">' + (t.hid ? "Oculto" : "Visível") + '</button></li>').join("") + '</ul></div>';
    }
    else if (aba === "cena"){
      h += '<div class="ms-cx"><h3>Cena</h3><label>Nome<input data-c="nome" value="' + esc(s.nome) + '"></label>' +
        '<label>Mapa (imagem)<input type="file" accept="image/*" id="ms-map"></label>' +
        (s.map ? '<p class="note">Mapa de ' + s.w + '×' + s.h + ' px. </p><div class="bt"><button type="button" data-a="semmapa">Tirar o mapa</button></div>'
               : '<div class="ms-l2"><label>Colunas' + num("cols", s.cols, 'min="2" max="200"') + '</label><label>Linhas' + num("rows", s.rows, 'min="2" max="200"') + '</label></div>') + '</div>' +
        '<div class="ms-cx"><h3>Grade</h3><label class="ms-chk"><input type="checkbox" data-c="grade"' + (s.grade ? " checked" : "") + '> Mostrar a grade</label>' +
        '<div class="ms-l2"><label>Quadrado (px)' + num("cell", s.cell, 'min="5" step="0.5"') + '</label><label>Quadrados na largura<input type="number" min="1" id="ms-qw" value="' + Math.round((W(s) - s.ox) / s.cell) + '"></label></div>' +
        '<div class="ms-l2"><label>Deslocar X' + num("ox", s.ox, 'step="0.5"') + '</label><label>Deslocar Y' + num("oy", s.oy, 'step="0.5"') + '</label></div>' +
        '<div class="ms-l2"><label>Cor<input type="color" data-c="gcor" value="' + esc(s.gcor) + '"></label><label>Opacidade<input type="range" min="0" max="1" step="0.05" data-c="galfa" value="' + s.galfa + '"></label></div>' +
        '<label>Metros por quadrado' + num("metros", s.metros, 'min="0.5" step="0.5"') + '</label>' +
        '<label class="ms-chk"><input type="checkbox" data-c="dh"' + (alcDH(s) ? " checked" : "") + '> Alcances de Daggerheart</label>' +
        (alcDH(s) ? '<p class="note">A régua e as áreas mostram o alcance: ' + ALCANCES.map(a => a[1] + " até " + a[0]).join(", ") + ' quadrado(s); acima disso, Muito distante.</p>' : "") +
        '<p class="note">Se a grade do desenho não bater, ajuste o tamanho do quadrado e o deslocamento até as linhas coincidirem.</p></div>' +
        '<div class="ms-cx"><h3>Limpar</h3><div class="bt"><button type="button" data-a="limpades">Apagar desenhos</button><button type="button" data-a="limpaareas">Apagar áreas</button>' +
        (M.cenas.length > 1 ? '<button type="button" data-a="apagacena" class="x">Excluir cena</button>' : "") + '</div>' +
        '<div class="ms-conf" id="ms-conf" hidden>Excluir a cena "' + esc(s.nome) + '" e tudo o que está nela? <button type="button" data-a="apagasim">Excluir</button> <button type="button" data-a="apaganao">Cancelar</button></div></div>';
    }
    else {
      h += '<div class="ms-cx"><h3>Névoa de guerra</h3><label class="ms-chk"><input type="checkbox" data-c="nevoa"' + (s.nevoa ? " checked" : "") + '> Ligada (jogadores só veem o que for revelado)</label>' +
        '<label>Tamanho do pincel<select id="ms-pincel">' + [1,2,3,4,5].map(n => '<option value="' + n + '"' + ((M.pincel || 1) === n ? " selected" : "") + '>' + (2 * n - 1) + '×' + (2 * n - 1) + ' quadrados</option>').join("") + '</select></label>' +
        '<div class="bt"><button type="button" data-a="revtudo">Revelar tudo</button><button type="button" data-a="cobretudo">Cobrir tudo</button></div>' +
        '<p class="note">Use as ferramentas de olho na barra da esquerda. Com Shift, arraste um retângulo.</p></div>' +
        '<div class="ms-cx"><h3>Escuridão e luz</h3><label>Escuridão<input type="range" min="0" max="1" step="0.05" data-c="escuro" value="' + s.escuro + '"></label>' +
        '<p class="note">Com escuridão, só as luzes dos tokens clareiam o mapa (escolha a fonte de luz no token). Você vê mais claro que os jogadores.</p></div>';
    }
    el.innerHTML = h;
  }
  function centra(t){ const s = S(), r = cv.getBoundingClientRect(), cx = s.ox + (t.x + t.s / 2) * s.cell, cy = s.oy + (t.y + t.s / 2) * s.cell; V.x = r.width / 2 - cx * V.k; V.y = r.height / 2 - cy * V.k; pede(); vistaMudou(); }
  const lerArquivo = f => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ok(null); r.readAsDataURL(f); });
  const medeImg = url => new Promise(ok => { const im = new Image(); im.onload = () => ok([im.naturalWidth, im.naturalHeight]); im.onerror = () => ok(null); im.src = url; });
  /* retrato pequeno para o token (até 256 px) */
  async function miniatura(f){
    const url = await lerArquivo(f); if (!url) return null;
    return await new Promise(ok => { const im = new Image(); im.onload = () => { const k = Math.min(1, 256 / Math.max(im.width, im.height)), c = document.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL("image/png")); }; im.onerror = () => ok(null); im.src = url; });
  }

  if (!TELA){
    raiz.addEventListener("click", async e => {
      const b = e.target.closest("button"); if (!b || !raiz.contains(b)) return;
      const s = S(), t = s.tokens.find(x => x.id === selId), a = b.dataset.a;
      if (b.dataset.f){ escolhe(b.dataset.f); return; }
      if (b.dataset.aba){ aba = b.dataset.aba; painel(); return; }
      if (b.dataset.ini){ const x = ordem().lista.find(y => y.id === b.dataset.ini), tk = x && tokenDe(s, x); if (tk){ selId = tk.id; centra(tk); painel(); } return; }
      if (b.dataset.pf){ const f = (ESCUDO.fichasVTT ? ESCUDO.fichasVTT.info(b.dataset.pf) : null) || {}; poe({ficha:b.dataset.pf, n:f.n, cor:"#2f7d4f", pc:true}); return; }
      if (b.dataset.pm){ const m = (combate().list || []).find(x => x.id === b.dataset.pm); if (m) poe({mon:m.id, n:m.name, cor:"#a3271f"}); return; }
      if (b.dataset.pd){ const x = combateDH().find(x => x.id === b.dataset.pd); if (x) poeDH(x); return; }
      if (b.dataset.sel){ const tk = s.tokens.find(x => x.id === b.dataset.sel); if (tk){ selId = tk.id; centra(tk); painel(); } return; }
      if (b.dataset.ver){ const tk = s.tokens.find(x => x.id === b.dataset.ver); if (tk){ tk.hid = !tk.hid; salva(); painel(); pede(); } return; }
      if (a === "zmais") zoom(1.25); else if (a === "zmenos") zoom(.8); else if (a === "fit") ajusta();
      else if (a === "tela"){ const w = window.open(location.pathname + location.search + "#mesa-tela", "escudo-mesa-tela", "popup,width=1280,height=760"); if (!w) aviso("O navegador bloqueou a janela: libere pop-ups para esta página."); else setTimeout(() => { salva(); if (M.seguir) mandaVista(); }, 1500); }
      else if (a === "novacena"){ const c = novaCena("Cena " + (M.cenas.length + 1)); M.cenas.push(c); M.cur = c.id; selId = null; salva(); painel(); ajusta(); }
      else if (a === "abrirficha" && t) ESCUDO.fichasVTT && ESCUDO.fichasVTT.abrir(t.ficha);
      else if (a === "abrircomb"){ if (t && t.dh) abreCombateDH(); else location.hash = "#combate"; }
      else if (a === "todosdh"){ combateDH().filter(x => !s.tokens.some(y => y.dh === x.id)).forEach(x => poeDH(x, true)); }
      else if (a === "centra" && t) centra(t);
      else if (a === "tirar" && t){ s.tokens = s.tokens.filter(x => x !== t); selId = null; salva(); painel(); pede(); }
      else if (a === "todosmon"){ (combate().list || []).filter(m => !s.tokens.some(x => x.mon === m.id)).forEach(m => poe({mon:m.id, n:m.name, cor:"#a3271f", hid:true})); }
      else if (a === "avulso"){
        const n = $("#ms-an").value.trim() || "Token", f = $("#ms-ai").files[0]; let img = "";
        if (f){ const u = await miniatura(f); if (u){ const k = "tok-" + uid(); await guardaImg(k, u); img = "idb:" + k; } }
        poe({n, cor:$("#ms-ac").value, img});
      }
      else if (a === "semmapa"){ if (s.map) apagaImg(s.map); s.map = null; salva(); painel(); ajusta(); }
      else if (a === "limpades"){ s.des = []; salva(); pede(); aviso("Desenhos apagados."); }
      else if (a === "limpaareas"){ s.areas = []; salva(); pede(); aviso("Áreas apagadas."); }
      else if (a === "apagacena"){ $("#ms-conf").hidden = false; }
      else if (a === "apaganao"){ $("#ms-conf").hidden = true; }
      else if (a === "apagasim"){ if (s.map) apagaImg(s.map); s.tokens.forEach(x => { if (x.img && x.img.startsWith("idb:")) apagaImg(x.img.slice(4)); }); M.cenas = M.cenas.filter(c => c !== s); M.cur = M.cenas[0].id; selId = null; salva(); painel(); ajusta(); }
      else if (a === "revtudo"){ const l = []; for (let c = 0; c < nCols(s); c++) for (let r = 0; r < nRows(s); r++) l.push(c + "," + r); s.rev = l; salva(); pede(); }
      else if (a === "cobretudo"){ s.rev = []; salva(); pede(); }
    });
    raiz.addEventListener("input", e => campo(e, false));
    raiz.addEventListener("change", e => campo(e, true));
  }
  async function campo(e, fimEdicao){
    const el = e.target, s = S(), t = s.tokens.find(x => x.id === selId);
    if (el.id === "ms-cena"){ if (!fimEdicao) return; M.cur = el.value; selId = null; revCache = null; salva(); painel(); ajusta(); return; }
    if (el.id === "ms-seguir"){ M.seguir = el.checked; salva(); if (M.seguir) mandaVista(); return; }
    if (el.id === "ms-prev"){ prev = el.checked; pede(); return; }
    if (el.id === "ms-pincel"){ M.pincel = +el.value; salva(); return; }
    if (el.id === "ms-qw" && fimEdicao){ const n = +el.value; if (n > 0){ s.cell = Math.round((W(s) - s.ox) / n * 100) / 100; salva(); pede(); painel(); } return; }
    if (el.id === "ms-map" && fimEdicao && el.files[0]){
      const url = await lerArquivo(el.files[0]), d = url && await medeImg(url);
      if (!d){ aviso("Não deu para abrir essa imagem."); return; }
      const k = "map-" + uid(); const ok = await guardaImg(k, url);
      if (s.map) apagaImg(s.map);
      s.map = k; s.w = d[0]; s.h = d[1]; s.ox = 0; s.oy = 0;
      if (!ok) aviso("O navegador não guardou a imagem: ela some ao fechar a página.");
      salva(); painel(); ajusta(); return;
    }
    if (el.dataset.timg != null && fimEdicao && el.files[0] && t){ const u = await miniatura(el.files[0]); if (u){ const k = "tok-" + uid(); await guardaImg(k, u); if (t.img && t.img.startsWith("idb:")) apagaImg(t.img.slice(4)); t.img = "idb:" + k; salva(); pede(); } return; }
    if (el.dataset.luz != null && t && el.value){ const [a, b] = el.value.split(",").map(Number); t.luz = a; t.luz2 = b; salva(); pede(); painel(); return; }
    const kc = el.dataset.c, kt = el.dataset.t;
    if (kc){
      let v = el.type === "checkbox" ? el.checked : el.type === "number" || el.type === "range" ? parseFloat(el.value) : el.value;
      if (typeof v === "number" && isNaN(v)) return;
      if (kc === "cell") v = Math.max(5, v); if (kc === "metros") v = Math.max(.5, v); if (kc === "cols" || kc === "rows") v = Math.max(2, Math.min(200, Math.round(v)));
      s[kc] = v; salva(); pede();
      if ((kc === "nome" && fimEdicao) || kc === "dh") painel();
      if ((kc === "cols" || kc === "rows") && fimEdicao) ajusta();
      return;
    }
    if (kt && t){
      let v = el.type === "checkbox" ? el.checked : el.type === "number" ? (el.value === "" ? null : parseFloat(el.value)) : el.value;
      if (kt === "s") v = parseFloat(v);
      t[kt] = v; salva(); pede();
      if (fimEdicao && (kt === "n" || kt === "s" || kt === "hid")) painel();
    }
  }

  /* ---------- tela dos jogadores ---------- */
  function recebeEstado(){
    const cur = M.cur; carrega(); if (selId && !S().tokens.some(t => t.id === selId)) selId = null;
    if (TELA && cur !== M.cur){ R = Rremota = null; ajusta(); }
    pede();
  }
  if (bc) bc.onmessage = ev => {
    const m = ev.data || {};
    if (!TELA) return;
    if (m.t === "estado") recebeEstado();
    else if (m.t === "regua"){ Rremota = m.cena === M.cur && m.a ? {a:m.a, b:m.b} : null; pede(); }
    else if (m.t === "ping" && m.cena === M.cur){ pings.push({x:m.x, y:m.y, cor:m.cor, t:performance.now()}); pede(); }
    else if (m.t === "vista" && m.cena === M.cur){ const r = cv.getBoundingClientRect(), k = Math.min(r.width / m.w, r.height / m.h); V = {k, x:r.width / 2 - m.cx * k, y:r.height / 2 - m.cy * k}; pede(); }
  };
  window.addEventListener("storage", e => {
    if (e.key === KEY && TELA) recebeEstado();
    if (e.key === COMBATE || e.key === FICHAS || e.key === COMBATE_DH){ cCache = fCache = hCache = null; pede(); }
  });
  if (TELA){
    raiz.addEventListener("click", e => { const b = e.target.closest("[data-tela]"); if (!b) return;
      if (b.dataset.tela === "fit") ajusta(); else if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); });
    let ocioso; const acorda = () => { raiz.classList.add("ativo"); clearTimeout(ocioso); ocioso = setTimeout(() => raiz.classList.remove("ativo"), 2500); };
    raiz.addEventListener("pointermove", acorda); acorda();
  }

  /* ---------- começar ---------- */
  let iniciou = false;
  const comeca = () => { tamanho(); if (!iniciou && cv.getBoundingClientRect().width){ iniciou = true; ajusta(); } pede(); };
  if (window.ResizeObserver) new ResizeObserver(comeca).observe(cv); else window.addEventListener("resize", comeca);
  window.addEventListener("load", () => raf(comeca));
  if (!TELA){
    escolhe("sel"); painel();
    // PV das fichas e iniciativa mudam nas outras abas: confere enquanto a Mesa está à vista
    let assin = "";
    const confere = () => { if (raiz.hidden) return; if (atualizaVis()) salva(); cCache = fCache = hCache = null; pede();
      const C = combate(), a = JSON.stringify([combateDH().map(x => [x.id, x.nome, x.pvM, x.vivos]), (C.list || []).map(m => [m.id, m.name, m.hp, m.max]), (ESCUDO.fichasVTT ? ESCUDO.fichasVTT.lista() : []).map(c => c.id + c.n)]);
      const ed = document.activeElement; if (a !== assin && !(ed && raiz.contains(ed) && /^(INPUT|SELECT|TEXTAREA)$/.test(ed.tagName))){ assin = a; painel(); } };
    let iv = null;
    const liga = () => { const em = location.hash === "#mesa"; if (em && !iv) iv = setInterval(confere, 1500); if (!em && iv){ clearInterval(iv); iv = null; } };
    window.addEventListener("hashchange", liga); liga();
    ESCUDO.mesaConfere = confere;
    window.addEventListener("hashchange", () => { if (location.hash === "#mesa"){ raf(() => { comeca(); painel(); }); } });
    if (location.hash === "#mesa") raf(() => { painel(); });
  }
  ESCUDO.mesa = {_dbg: () => ({R, gesto, ptrs:[...ptrs.entries()], ferr}), estado: () => M, cena: S, poe, info, ajusta, distancia: (a, b) => distancia(S(), a, b), textoRegua: (a, b) => textoRegua(S(), distancia(S(), a, b)), area: a => geoArea(S(), a).txt, alcances: () => alcDH(S()), vista: () => V, ferramenta: escolhe};
})();
