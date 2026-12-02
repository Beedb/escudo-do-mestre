/* Casca do site: barra lateral recolhível, barra do topo (campanha e busca global), ações rápidas,
   e as telas Painel (#inicio), Campanhas (#campanhas) e Configurações (#config).
   Carregado depois das outras abas e antes do roteador. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const CFG_KEY = "escudo-config-v1";
  const CFG = {nome:"", avatar:"", tema:"escuro", lado:"aberto", guiaOk:false};
  try { Object.assign(CFG, JSON.parse(localStorage.getItem(CFG_KEY)) || {}); } catch(e){}
  const salvaCfg = () => { try { localStorage.setItem(CFG_KEY, JSON.stringify(CFG)); return true; } catch(e){ return false; } };
  ESCUDO.config = CFG;
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const CAMP = ESCUDO.campanha;
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } };

  function aplicaTema(){
    const r = document.documentElement;
    if (CFG.tema === "claro") r.setAttribute("data-theme", "light");
    else if (CFG.tema === "escuro") r.setAttribute("data-theme", "dark");
    else r.removeAttribute("data-theme");
  }
  aplicaTema();

  /* ---------- ícones (traço) ---------- */
  const P = {
    inicio:'<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    fichas:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    inventario:'<path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    grimorio:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z"/><path d="M5 17a3 3 0 0 1 3-3h11"/><path d="M11 7l1.5 2.5L11 12"/>',
    campanhas:'<path d="M4 4v17"/><path d="M4 4h12l-2 4 2 4H4"/>',
    combate:'<path d="M5 19L19 5"/><path d="M15 5h4v4"/><path d="M19 19L5 5"/><path d="M9 5H5v4"/>',
    encontros:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20c1-3 3-5 6-5s5 2 6 5"/><path d="M14 15.5c.6-.3 1.3-.5 2-.5 3 0 5 2 6 5"/>',
    criaturas:'<path d="M4 20c0-6 3-11 8-14 5 3 8 8 8 14"/><path d="M9 13l1.5 1.5L12 13l1.5 1.5L15 13"/><circle cx="9.5" cy="10" r=".8"/><circle cx="14.5" cy="10" r=".8"/>',
    itens:'<path d="M12 3l3 6 6 .8-4.5 4.3 1 6L12 17l-5.5 3.1 1-6L3 9.8 9 9z"/>',
    notas:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    mesa:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 10h18M3 15h18M9 4v16M15 4v16"/>',
    biblioteca:'<path d="M4 4h4v16H4zM10 4h4v16h-4z"/><path d="M16 5l3.5-1 2.5 15.5-3.5 1z"/>',
    guia:'<path d="M12 3l8 4v6c0 4-3.5 7-8 8-4.5-1-8-4-8-8V7z"/><path d="M9 12l2 2 4-4"/>',
    config:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    busca:'<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
    recolhe:'<path d="M15 6l-6 6 6 6"/>',
    mais:'<path d="M12 5v14M5 12h14"/>',
    dados:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>',
    escudo:'<path d="M12 2l8 3v7c0 5-3.6 8.6-8 10-4.4-1.4-8-5-8-10V5z"/><path d="M12 6v12M7.5 10h9"/>'
  };
  const ico = k => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">' + (P[k] || P.notas) + '</svg>';
  ESCUDO.icone = ico;

  /* ---------- barra lateral ---------- */
  const velha = document.querySelector("header.site nav.tabs");
  const extras = velha ? [...velha.querySelectorAll("a")].map(a => [a.getAttribute("href").slice(1), a.textContent]) : [];
  const temAba = k => k === "inicio" || k === "campanhas" || k === "config" || ["fichas","combate","itens","notas"].includes(k) || (ESCUDO.extraViews || {})[k] || ESCUDO.aliases?.[k] || ["inventario","grimorio","encontros"].includes(k);
  const GRUPOS = [
    ["Início", [["inicio","Painel"]]],
    ["Jogador", [["fichas","Personagens"],["inventario","Inventário"],["grimorio","Grimório"]]],
    ["Mestre", [["campanhas","Campanhas"],["combate","Combate"],["encontros","Encontros"],["criaturas","Monstros e NPCs"],["itens","Criador de itens"],["notas","Anotações"],["mesa","Mesa virtual"]]],
    ["Geral", [["biblioteca","Biblioteca"],["config","Configurações"]]]
  ];
  const usados = new Set(GRUPOS.flatMap(g => g[1].map(x => x[0])).concat(["guia"]));   // o Guia de Xyleff fica dentro da Biblioteca
  extras.filter(([k]) => !usados.has(k)).forEach(x => GRUPOS[3][1].splice(GRUPOS[3][1].length - 1, 0, x));
  const lado = document.createElement("aside");
  lado.className = "side"; lado.id = "side"; lado.setAttribute("aria-label", "Navegação");
  lado.innerHTML = '<div class="side-top"><a class="brand" href="#inicio" title="Escudo do Mestre">' + ico("escudo") + '<span>Escudo<br>do Mestre</span></a>' +
    '<button type="button" class="side-rec" id="side-rec" aria-label="Recolher a barra lateral" title="Recolher">' + ico("recolhe") + '</button></div>' +
    '<nav class="tabs side-nav" aria-label="Seções">' + GRUPOS.map(([g, L]) => {
      const itens = L.filter(([k]) => temAba(k) || (k === "mesa" && (ESCUDO.extraViews || {}).mesa) || (k === "guia" && (ESCUDO.extraViews || {}).guia) || k === "biblioteca" || k === "criaturas");
      return itens.length ? '<div class="sn-g"><span class="sn-h">' + g + '</span>' + itens.map(([k, t]) => '<a href="#' + k + '" title="' + esc(t) + '">' + ico(k) + '<span>' + esc(t) + '</span></a>').join("") + '</div>' : "";
    }).join("") + '</nav>';
  if (velha) velha.remove();

  /* barra do topo */
  const top = document.querySelector("header.site") || document.createElement("header");
  top.className = "site top"; top.id = "top";
  top.innerHTML = '<button type="button" class="tb-menu" id="tb-menu" aria-label="Abrir o menu" aria-expanded="false" aria-controls="side">' + ico("menu") + '</button>' +
    '<label class="tb-camp" title="Campanha em uso: combate, anotações e mesa são desta campanha">' + ico("campanhas") + '<select id="tb-camp" aria-label="Campanha em uso"></select></label>' +
    '<div class="gs" role="search"><span class="gs-i">' + ico("busca") + '</span><input id="gs-q" type="search" placeholder="Buscar personagens, notas, magias, monstros…" aria-label="Busca global" autocomplete="off" aria-controls="gs-res" aria-expanded="false"><kbd>Ctrl K</kbd>' +
    '<div class="gs-res" id="gs-res" role="listbox" hidden></div></div>' +
    '<a class="tb-perfil" href="#config" title="Perfil e configurações" id="tb-perfil"></a>';
  if (!top.parentNode) document.querySelector(".wrap").prepend(top);

  const app = document.createElement("div"); app.className = "app";
  const wrap = document.querySelector(".wrap");
  wrap.parentNode.insertBefore(app, wrap); app.appendChild(lado); app.appendChild(wrap);
  const veu = document.createElement("div"); veu.className = "side-veu"; veu.hidden = true; app.appendChild(veu);
  document.body.classList.add("com-lado");
  // celular: barra de baixo com os atalhos principais
  const bnav = document.createElement("nav"); bnav.className = "bnav"; bnav.setAttribute("aria-label", "Atalhos");
  bnav.innerHTML = [["inicio","Painel"],["fichas","Fichas"],["combate","Combate"],["biblioteca","Biblioteca"]].map(([k, t]) => '<a href="#' + k + '">' + ico(k) + '<span>' + t + '</span></a>').join("") +
    '<button type="button" id="bn-menu">' + ico("menu") + '<span>Menu</span></button>';
  document.body.appendChild(bnav);

  const celular = () => window.matchMedia && window.matchMedia("(max-width: 820px)").matches;
  function ladoEstado(){ app.classList.toggle("recolhido", CFG.lado === "recolhido" && !celular()); }
  ladoEstado();
  const abreGaveta = v => { app.classList.toggle("gaveta", v); veu.hidden = !v; $("tb-menu").setAttribute("aria-expanded", String(v)); };
  $("side-rec").onclick = () => { if (celular()){ abreGaveta(false); return; } CFG.lado = CFG.lado === "recolhido" ? "aberto" : "recolhido"; salvaCfg(); ladoEstado(); };
  $("tb-menu").onclick = () => abreGaveta(!app.classList.contains("gaveta"));
  $("bn-menu").onclick = () => abreGaveta(true);
  veu.onclick = () => abreGaveta(false);
  lado.addEventListener("click", e => { if (e.target.closest("a")) abreGaveta(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && app.classList.contains("gaveta")) abreGaveta(false); });
  window.addEventListener("resize", ladoEstado);
  document.addEventListener("escudo:tela", () => bnav.querySelectorAll("a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + (location.hash.slice(1) || "inicio") ? "page" : "false")));

  function perfil(){
    const p = $("tb-perfil"), n = CFG.nome || "Mestre";
    p.innerHTML = CFG.avatar ? '<img src="' + esc(CFG.avatar) + '" alt="">' : '<b>' + esc(n.trim()[0] || "M").toUpperCase() + '</b>';
    p.setAttribute("aria-label", "Perfil de " + n + " e configurações");
  }
  function campSel(){
    const s = $("tb-camp"), a = CAMP.atual();
    s.innerHTML = CAMP.lista().map(x => '<option value="' + x.id + '"' + (x.id === a.id ? " selected" : "") + '>' + esc(x.name || "Sem nome") + '</option>').join("") + '<option value="__nova">+ Nova campanha…</option>';
  }
  $("tb-camp").onchange = e => {
    const v = e.target.value;
    if (v === "__nova"){ const x = CAMP.nova(); CAMP.trocar(x.id, true); location.hash = "#campanhas"; location.reload(); return; }
    CAMP.trocar(v);
  };
  perfil(); campSel();

  /* ---------- busca global ---------- */
  const fichas = () => ((ler("escudo-fichas-v1") || {}).chars || []);
  const EDN = {"2024":"5.5", "2014":"5.0", op:"OP", t20:"T20", dh:"DH"};
  function buscar(q){
    const t = norm(q).trim(); if (t.length < 2) return [];
    const has = s => norm(s).includes(t), R = [];
    GRUPOS.forEach(([, L]) => L.forEach(([k, n]) => { if (has(n) && document.querySelector('.side-nav a[href="#' + k + '"]')) R.push({g:"Telas", n, s:"", ir: () => { location.hash = "#" + k; }}); }));
    fichas().forEach(c => { if (has(c.name) || has(c.player) || has(c.cls)) R.push({g:"Personagens", n:c.name || "Sem nome", s:[c.cls, c.lvl ? "nível " + c.lvl : "", EDN[c.ed] || "", c.arq ? "arquivada" : ""].filter(Boolean).join(" · "), ir: () => ESCUDO.fichasVTT && ESCUDO.fichasVTT.abrir(c.id)}); });
    CAMP.lista().forEach(c => { if (has(c.name) || has(c.sub)) R.push({g:"Campanhas", n:c.name, s:c.sub || "", ir: () => { location.hash = "#campanhas"; ESCUDO.campanhasTela && ESCUDO.campanhasTela.abre(c.id); }}); });
    (ESCUDO.notas ? ESCUDO.notas.lista() : []).forEach(n => { if (has(n.title) || has(n.body)) R.push({g:"Anotações", n:n.title || "Sem título", s:n.folder || "", ir: () => ESCUDO.notas.abrir(n.id)}); });
    (ESCUDO.itens ? ESCUDO.itens.lista() : []).forEach(i => { if (has(i.name) || has(i.type)) R.push({g:"Itens", n:i.name || "Sem nome", s:[i.type, i.rarity].filter(Boolean).join(" · "), ir: () => ESCUDO.itens.abrir(i.id)}); });
    const DHM = ESCUDO.combateDH;
    if (DHM){
      const meus = DHM.proprios();
      [["adv", "adversário"], ["amb", "ambiente"]].forEach(([t, rot]) => (meus[t] || []).forEach(m => { if (has(m.n) || has(m.tipo)) R.push({g:"Monstros e NPCs", n:m.n, s:["Daggerheart", rot, m.tipo, m.patamar ? m.patamar + "º patamar" : ""].filter(Boolean).join(" · "), ir: () => DHM.abre({proprio:[t, m.n]})}); }));
      (DHM.estado().encontros || []).forEach(en => { if (has(en.nome) || (en.itens || []).some(i => has(i.n))) R.push({g:"Encontros", n:en.nome, s:"Daggerheart · " + (en.itens || []).map(i => i.q + "× " + i.n).join(", "), ir: () => DHM.abre({encontros:true})}); });
    }
    (ESCUDO.criaturas ? ESCUDO.criaturas.lista() : []).forEach(m => { if (has(m.n) || has(m.tipo)) R.push({g:"Monstros e NPCs", n:m.n || "Sem nome", s:[m.tipo, m.nd ? "ND " + m.nd : "", m.rel].filter(Boolean).join(" · "), ir: () => ESCUDO.criaturas.abrir(m.id)}); });
    if (ESCUDO.biblioteca) ESCUDO.biblioteca.busca(q, 40).forEach(x => R.push({g:"Biblioteca", n:x.n, s:x.s, ir: () => ESCUDO.biblioteca.abrir(x.id)}));
    return R;
  }
  ESCUDO.buscaGlobal = buscar;
  let achados = [], sel = -1;
  const gq = $("gs-q"), gr = $("gs-res");
  function mostra(){
    achados = buscar(gq.value); sel = achados.length ? 0 : -1;
    if (gq.value.trim().length < 2){ gr.hidden = true; gq.setAttribute("aria-expanded", "false"); return; }
    let g = "", html = "";
    const porG = {}; achados.forEach(x => (porG[x.g] = porG[x.g] || []).push(x));
    achados = Object.values(porG).flatMap(L => L.slice(0, 8));
    achados.forEach((x, i) => { if (x.g !== g){ g = x.g; html += '<div class="gs-g">' + esc(g) + '</div>'; } html += '<button type="button" role="option" data-i="' + i + '" aria-selected="' + (i === sel) + '"><b>' + esc(x.n) + '</b>' + (x.s ? '<small>' + esc(x.s) + '</small>' : "") + '</button>'; });
    gr.innerHTML = html || '<p class="gs-nada">Nada encontrado para “' + esc(gq.value.trim()) + '”.</p>';
    gr.hidden = false; gq.setAttribute("aria-expanded", "true");
  }
  function vai(i){ const x = achados[i]; if (!x) return; gr.hidden = true; gq.value = ""; gq.blur(); x.ir(); }
  gq.addEventListener("input", mostra);
  gq.addEventListener("focus", () => { if (gq.value.trim().length > 1) mostra(); });
  gq.addEventListener("keydown", e => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); if (!achados.length) return; sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + achados.length) % achados.length;
      gr.querySelectorAll("[data-i]").forEach(b => b.setAttribute("aria-selected", String(+b.dataset.i === sel))); gr.querySelector('[data-i="' + sel + '"]')?.scrollIntoView?.({block:"nearest"}); }
    else if (e.key === "Enter"){ e.preventDefault(); vai(sel); }
    else if (e.key === "Escape"){ gr.hidden = true; gq.blur(); }
  });
  gr.addEventListener("mousedown", e => e.preventDefault());
  gr.addEventListener("click", e => { const b = e.target.closest("[data-i]"); if (b) vai(+b.dataset.i); });
  gq.addEventListener("blur", () => setTimeout(() => { gr.hidden = true; gq.setAttribute("aria-expanded", "false"); }, 120));
  document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")){ e.preventDefault(); if (app.classList.contains("recolhido") || celular()) {} gq.focus(); gq.select(); } });

  /* ---------- ações rápidas (botão flutuante e painel) ---------- */
  const clicaDepois = (hash, id, extra) => { location.hash = hash; setTimeout(() => { const b = $(id); if (b) b.click(); if (extra) extra(); }, 80); };
  const ACOES = [
    ["fichas", "Criar personagem", () => clicaDepois("#fichas", "ch-wizard")],
    ["campanhas", "Criar campanha", () => { const x = CAMP.nova(); CAMP.trocar(x.id, true); location.hash = "#campanhas"; location.reload(); }],
    ["itens", "Criar item", () => clicaDepois("#itens", "btn-new")],
    ["criaturas", "Criar monstro ou NPC", () => clicaDepois("#criaturas", "cr-nova")],
    ["combate", "Iniciar combate", () => { location.hash = "#combate"; setTimeout(() => (ESCUDO.combateDH && ESCUDO.combateDH.ativo() ? $("dhm-add") : $("pc-name"))?.focus(), 80); }],
    ["notas", "Criar anotação", () => clicaDepois("#notas", "nv-new")],
    ["dados", "Rolar dados", () => { const b = $("dz-tog"); if (b && $("dz") && $("dz").hidden) b.click(); }]
  ];
  ESCUDO.acoesRapidas = ACOES;
  const fab = document.createElement("div"); fab.className = "fab";
  fab.innerHTML = '<div class="fab-m" id="fab-m" role="menu" hidden>' + ACOES.map(([k, t], i) => '<button type="button" role="menuitem" data-fa="' + i + '">' + ico(k) + '<span>' + t + '</span></button>').join("") + '</div>' +
    '<button type="button" class="fab-b" id="fab-b" aria-haspopup="menu" aria-expanded="false" aria-controls="fab-m" title="Ações rápidas">' + ico("mais") + '<span>Criar</span></button>';
  document.body.appendChild(fab);
  const fabAbre = v => { $("fab-m").hidden = !v; $("fab-b").setAttribute("aria-expanded", String(v)); if (v) $("fab-m").querySelector("button")?.focus(); };
  $("fab-b").onclick = () => fabAbre($("fab-m").hidden);
  $("fab-m").addEventListener("click", e => { const b = e.target.closest("[data-fa]"); if (!b) return; fabAbre(false); ACOES[+b.dataset.fa][2](); });
  document.addEventListener("click", e => { if (!fab.contains(e.target) && !$("fab-m").hidden) fabAbre(false); });
  $("fab-m").addEventListener("keydown", e => {
    const L = [...$("fab-m").querySelectorAll("button")], i = L.indexOf(document.activeElement);
    if (e.key === "Escape"){ fabAbre(false); $("fab-b").focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); L[(i + (e.key === "ArrowDown" ? 1 : -1) + L.length) % L.length].focus(); }
  });

  /* ---------- telas novas ---------- */
  function tela(id, cls){ const m = document.createElement("main"); m.id = id; m.hidden = true; if (cls) m.className = cls; const ref = $("view-combate"); ref.parentNode.insertBefore(m, ref); return m; }
  const vInicio = tela("view-inicio", "pnl"), vCamp = tela("view-campanhas", "campv"), vCfg = tela("view-config", "cfgv");
  vCfg.remove(); wrap.appendChild(vCfg); vCamp.remove(); wrap.appendChild(vCamp);
  ESCUDO.extraViews = Object.assign(ESCUDO.extraViews || {}, {campanhas:"view-campanhas", config:"view-config"});

  /* mapa-múndi do banner: desenhado aqui, sempre o mesmo (semente fixa) */
  function mapa(){
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const W = 1400, H = 300, PERG = "#EFDFC5", TINTA = "#4a3b2c", VINHO = "#8F0B13";
    const ilha = (cx, cy, rx, ry, n) => { const pts = []; for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2, k = .72 + r() * .42; pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
      const f = v => v.toFixed(1), meio = (a, b) => f((a[0] + b[0]) / 2) + " " + f((a[1] + b[1]) / 2);
      return "M" + meio(pts[n - 1], pts[0]) + pts.map((p, i) => " Q" + f(p[0]) + " " + f(p[1]) + " " + meio(p, pts[(i + 1) % n])).join("") + "Z"; };
    const terras = [[330, 150, 250, 105, 22], [840, 130, 230, 95, 20], [1200, 190, 150, 80, 16], [610, 255, 90, 38, 12], [80, 60, 70, 40, 10]];
    let g = '<rect width="' + W + '" height="' + H + '" fill="#d9c7a6"/>';
    for (let y = 18; y < H; y += 22) g += '<path d="M0 ' + y + ' Q 175 ' + (y - 4) + ' 350 ' + y + ' T 700 ' + y + ' T 1050 ' + y + ' T 1400 ' + y + '" fill="none" stroke="#b9a582" stroke-width=".7" opacity=".5"/>';
    terras.forEach(t => { const d = ilha(...t); g += '<path d="' + d + '" fill="none" stroke="#a8916b" stroke-width="9" opacity=".35"/><path d="' + d + '" fill="' + PERG + '" stroke="' + TINTA + '" stroke-width="1.6"/>'; });
    const dentro = (x, y) => terras.some(([cx, cy, rx, ry]) => ((x - cx) / (rx * .62)) ** 2 + ((y - cy) / (ry * .62)) ** 2 < 1);
    for (let i = 0; i < 260; i++){
      const x = 20 + r() * (W - 40), y = 20 + r() * (H - 40); if (!dentro(x, y)) continue;
      const tipo = r();
      if (tipo < .34){ const h = 9 + r() * 9; g += '<path d="M' + (x - h * .8).toFixed(1) + ' ' + y.toFixed(1) + ' L' + x.toFixed(1) + ' ' + (y - h).toFixed(1) + ' L' + (x + h * .8).toFixed(1) + ' ' + y.toFixed(1) + '" fill="' + PERG + '" stroke="' + TINTA + '" stroke-width="1.2"/><path d="M' + x.toFixed(1) + ' ' + (y - h).toFixed(1) + ' L' + (x + h * .25).toFixed(1) + ' ' + y.toFixed(1) + '" stroke="' + TINTA + '" stroke-width=".8"/>'; }
      else if (tipo < .62){ g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (2.6 + r() * 1.8).toFixed(1) + '" fill="#8a9a6a" stroke="' + TINTA + '" stroke-width=".7"/>'; }
    }
    const nomes = [[300, 128, "Reino de Valcor"], [820, 112, "Montes Rubros"], [1190, 182, "Ermos de Cinza"], [600, 252, "Ilha Sombria"], [560, 60, "Mar das Brumas"], [1060, 52, "Oceano Vermelho"], [120, 220, "Baía dos Corvos"]];
    nomes.forEach(([x, y, n], i) => g += '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="' + (i > 3 ? 15 : 13) + '" letter-spacing="2" fill="' + (i > 3 ? "#6d5a42" : TINTA) + '" font-style="' + (i > 3 ? "italic" : "normal") + '">' + n + '</text>');
    [[300, 150], [820, 135], [1190, 205], [430, 190], [760, 160]].forEach(([x, y], i) => g += '<g fill="' + VINHO + '"><path d="M' + (x - 5) + ' ' + y + ' h10 v-7 l-5 -5 l-5 5z"/></g>' + (i < 4 ? "" : ""));
    g += '<path d="M300 150 C 380 175, 430 190, 430 190 S 640 150, 760 160 S 800 140, 820 135" fill="none" stroke="' + VINHO + '" stroke-width="1.6" stroke-dasharray="5 5"/>';
    const rosa = (x, y, R) => '<g transform="translate(' + x + ' ' + y + ')" stroke="' + TINTA + '" stroke-width="1"><circle r="' + R + '" fill="none"/><circle r="' + (R * .72) + '" fill="none"/>' +
      [0, 90, 180, 270].map(a => '<path transform="rotate(' + a + ')" d="M0 ' + (-R * 1.25) + ' L' + (R * .16) + ' 0 L0 ' + (R * .16) + ' L' + (-R * .16) + ' 0Z" fill="' + (a === 0 ? VINHO : PERG) + '"/>').join("") +
      [45, 135, 225, 315].map(a => '<path transform="rotate(' + a + ')" d="M0 ' + (-R * .85) + ' L' + (R * .1) + ' 0 L' + (-R * .1) + ' 0Z" fill="' + TINTA + '"/>').join("") + '<text y="' + (-R * 1.35) + '" text-anchor="middle" font-family="Cinzel, Georgia, serif" font-size="11" stroke="none" fill="' + TINTA + '">N</text></g>';
    g += rosa(1320, 82, 34);
    g += '<rect x="6" y="6" width="' + (W - 12) + '" height="' + (H - 12) + '" fill="none" stroke="' + TINTA + '" stroke-width="2"/><rect x="12" y="12" width="' + (W - 24) + '" height="' + (H - 24) + '" fill="none" stroke="' + TINTA + '" stroke-width=".7"/>';
    return '<svg class="dash-mapa" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Mapa-múndi de fantasia">' + g + '</svg>';
  }
  const MAPA = mapa();

  const quando = t => { if (!t) return ""; const d = (Date.now() - t) / 6e4; if (d < 1) return "agora"; if (d < 60) return "há " + Math.round(d) + " min"; if (d < 1440) return "há " + Math.round(d / 60) + " h"; if (d < 2880) return "ontem"; return new Date(t).toLocaleDateString("pt-BR"); };
  function atividade(){
    const L = [];
    fichas().filter(c => c.upd && !c.arq).forEach(c => L.push({t:c.upd, k:"fichas", tipo:"Personagem", n:c.name || "Sem nome", ir: () => ESCUDO.fichasVTT.abrir(c.id)}));
    (ESCUDO.notas ? ESCUDO.notas.lista() : []).forEach(n => L.push({t:n.upd, k:"notas", tipo:"Anotação", n:n.title || "Sem título", ir: () => ESCUDO.notas.abrir(n.id)}));
    (ESCUDO.itens ? ESCUDO.itens.lista() : []).filter(i => i.upd).forEach(i => L.push({t:i.upd, k:"itens", tipo:"Item", n:i.name || "Sem nome", ir: () => ESCUDO.itens.abrir(i.id)}));
    (ESCUDO.criaturas ? ESCUDO.criaturas.lista() : []).filter(m => m.upd).forEach(m => L.push({t:m.upd, k:"criaturas", tipo:"Criatura", n:m.n || "Sem nome", ir: () => ESCUDO.criaturas.abrir(m.id)}));
    if (ESCUDO.combateDH){ const meus = ESCUDO.combateDH.proprios(); ["adv", "amb"].forEach(t => (meus[t] || []).forEach(m => L.push({t:m.upd, k:"criaturas", tipo: t === "amb" ? "Ambiente (Daggerheart)" : "Adversário (Daggerheart)", n:m.n, ir: () => ESCUDO.combateDH.abre({proprio:[t, m.n]})}))); }
    return L.filter(x => x.t).sort((a, b) => b.t - a.t).slice(0, 8);
  }
  let atv = [];
  function painel(){
    const h = new Date().getHours(), oi = h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
    const a = CAMP.atual(), F = fichas().filter(c => !c.arq), S = ler(CAMP.chave("vigilia-inimigos-v2")) || {}, vivos = (S.list || []).filter(x => x.hp > 0).length;
    const N = ESCUDO.notas ? ESCUDO.notas.lista().length : 0, B = ESCUDO.biblioteca ? ESCUDO.biblioteca.total() : 0, CR = ESCUDO.criaturas ? ESCUDO.criaturas.lista().length : 0;
    const daCamp = F.filter(c => c.camp === a.id).length;
    const DHM = ESCUDO.combateDH, emDH = !!(DHM && DHM.ativo()), sd = DHM ? DHM.estado() : null;
    const temLuta = (S.list || []).length || (S.custom || []).length || (S.pcs || []).length || !!sd && ((sd.lista || []).length || (sd.encontros || []).length);
    atv = atividade();
    const tocadas = F.some(c => c.upd), passos = [
      ["Dê um nome à sua campanha", a.name && a.name !== "Minha campanha" && a.name !== "Nova campanha", "#campanhas"],
      ["Crie um personagem", F.some(c => c.name && c.name !== "Novo personagem"), "#fichas"],
      ["Monte um encontro ou ponha alguém no combate", temLuta, "#encontros"],
      ["Consulte a biblioteca", !!(ler("escudo-bib-hist") || []).length, "#biblioteca"]];
    const novato = !CFG.guiaOk && passos.some(p => !p[1]);
    const lk = (h, t) => '<a href="' + h + '">' + t + '</a>';
    vInicio.innerHTML =
      '<div class="dash-ban">' + MAPA + '<div class="dash-oi"><span class="kicker">Escudo do Mestre</span><h1>' + oi + ', ' + esc(CFG.nome || "Mestre") + '</h1>' +
        '<p>' + (tocadas ? 'Campanha em uso: <b>' + esc(a.name) + '</b>' + (a.sub ? ' · ' + esc(a.sub) : "") : 'Bem-vindo à mesa. Tudo fica salvo neste navegador; faça backups em Configurações.') + '</p></div></div>' +
      (novato ? '<section class="dash-guia"><h2>Primeiros passos</h2><ol>' + passos.map(([t, ok, h]) => '<li class="' + (ok ? "ok" : "") + '"><a href="' + h + '">' + t + '</a>' + (ok ? ' <span aria-label="feito">✓</span>' : "") + '</li>').join("") +
        '</ol><button type="button" id="dash-guia-ok">Dispensar</button></section>' : "") +
      '<div class="dash-mods" role="region" aria-label="Módulos">' +
        '<article class="dmod"><header>' + ico("fichas") + '<h2>Jogador</h2></header><p>Fichas interativas, criação guiada, inventário e grimório.</p>' +
          '<dl><div><dt>Personagens</dt><dd>' + F.length + '</dd></div><div><dt>Nesta campanha</dt><dd>' + daCamp + '</dd></div></dl>' +
          '<nav>' + lk("#fichas", "Personagens") + lk("#inventario", "Inventário") + lk("#grimorio", "Grimório") + '<button type="button" class="go" data-dq="0">Criar personagem</button></nav></article>' +
        '<article class="dmod"><header>' + ico("campanhas") + '<h2>Mestre</h2></header><p>' + esc(a.name) + ' · combate, encontros, criaturas e anotações.</p>' +
          '<dl><div><dt>Na luta</dt><dd>' + (emDH ? DHM.vivos() : vivos) + '</dd></div>' + (emDH ? '<div><dt>Medo</dt><dd>' + (sd.medo || 0) + '</dd></div><div><dt>Encontros</dt><dd>' + (sd.encontros || []).length + '</dd></div>' : '<div><dt>Rodada</dt><dd>' + (S.round || 1) + '</dd></div>') + '<div><dt>Notas</dt><dd>' + N + '</dd></div><div><dt>Criaturas</dt><dd>' + CR + '</dd></div></dl>' +
          '<nav>' + lk("#combate", "Combate") + lk("#encontros", "Encontros") + lk("#criaturas", "Monstros e NPCs") + lk("#notas", "Anotações") + ((ESCUDO.extraViews || {}).mesa ? lk("#mesa", "Mesa virtual") : "") + '</nav></article>' +
        '<article class="dmod"><header>' + ico("biblioteca") + '<h2>Biblioteca</h2></header><p>Espécies, classes, talentos, magias, equipamento, monstros e condições, por edição.</p>' +
          '<dl><div><dt>Entradas</dt><dd>' + B.toLocaleString("pt-BR") + '</dd></div><div><dt>Favoritos</dt><dd>' + ((ler("escudo-bib-fav") || []).length) + '</dd></div></dl>' +
          '<nav>' + (a.ed === "dh" ? [["cartas", "Cartas"], ["monstros", "Monstros"], ["classes", "Classes"], ["ambientes", "Ambientes"]] : [["magias", "Magias"], ["monstros", "Monstros"], ["classes", "Classes"], ["talentos", "Talentos"]]).map(([c, t]) => '<a href="#biblioteca" data-bc="' + c + '"' + (a.ed === "dh" ? ' data-bs="dh"' : "") + '>' + t + '</a>').join("") + '</nav></article>' +
      '</div>' +
      '<div class="dash-2"><section class="dash-atv"><h2>Atividade recente</h2>' + (atv.length ? '<ul>' + atv.map((x, i) => '<li><button type="button" data-atv="' + i + '">' + ico(x.k) + '<span><b>' + esc(x.n) + '</b><small>' + x.tipo + '</small></span><time>' + quando(x.t) + '</time></button></li>').join("") + '</ul>'
        : '<p class="note">Nada ainda. O que você criar ou abrir aparece aqui.</p>') + '</section>' +
      '<section class="dash-acoes"><h2>Ações rápidas</h2><div>' + ACOES.map(([k, t], i) => '<button type="button" data-dq="' + i + '">' + ico(k) + '<span>' + t + '</span></button>').join("") + '</div></section></div>';
    const ok = $("dash-guia-ok"); if (ok) ok.onclick = () => { CFG.guiaOk = true; salvaCfg(); painel(); };
  }
  vInicio.addEventListener("click", e => {
    const q = e.target.closest("[data-dq]"); if (q){ ACOES[+q.dataset.dq][2](); return; }
    const v = e.target.closest("[data-atv]"); if (v){ atv[+v.dataset.atv].ir(); return; }
    const b = e.target.closest("[data-bc]"); if (b && ESCUDO.biblioteca){ e.preventDefault(); location.hash = "#biblioteca"; if (b.dataset.bs) ESCUDO.biblioteca.sistema(b.dataset.bs); ESCUDO.biblioteca.categoria(b.dataset.bc); }
  });

  /* ---------- Campanhas ---------- */
  let campAberta = CAMP.atual().id, campApaga = false;
  const EDS = [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"],["t20","Tormenta20"],["dh","Daggerheart"],["outro","Outro sistema"]];
  function bau(id){ return ler(CAMP.chaveDe("escudo-bau-v1", id)) || []; }
  function salvaBau(id, L){ try { localStorage.setItem(CAMP.chaveDe("escudo-bau-v1", id), JSON.stringify(L)); return true; } catch(e){ return false; } }
  ESCUDO.bau = {lista: bau, salva: salvaBau, poe(id, it){ const L = bau(id); const ig = L.find(x => norm(x.n) === norm(it.n)); if (ig) ig.q = (+ig.q || 1) + (+it.q || 1); else L.push(Object.assign({q:1}, it)); return salvaBau(id, L); }};
  function capaPadrao(){ return 'url("data:image/svg+xml,' + encodeURIComponent(MAPA.replace('<svg class="dash-mapa"', '<svg xmlns="http://www.w3.org/2000/svg"')) + '")'; }
  function campanhas(){
    const L = CAMP.lista(), x = CAMP.get(campAberta) || CAMP.atual(), uso = CAMP.atual().id, F = fichas();
    const vinc = F.filter(c => c.camp === x.id), livres = F.filter(c => c.camp !== x.id && !c.arq), B = bau(x.id);
    const dh = ler(CAMP.chaveDe("escudo-dh-combate-v1", x.id)), dhTem = dh && ((dh.lista || []).length || (dh.encontros || []).length || dh.medo);
    const secDH = x.ed === "dh" || dhTem ? '<p class="note cp-dh"><b>Daggerheart:</b> Medo ' + ((dh && dh.medo) || 0) + '/12 · ' + ((dh && dh.lista) || []).length + ' na cena · ' + ((dh && dh.encontros) || []).length + ' encontro(s) salvo(s).' + (x.id === uso ? ' <a href="#combate">Abrir o combate</a>' : "") + '</p>' : "";
    vCamp.innerHTML = '<div class="cp-l"><h2>Campanhas</h2><div class="ilist" role="list">' + L.map(c => '<button type="button" role="listitem" class="item" data-cp="' + c.id + '" aria-current="' + (c.id === x.id) + '"><i class="dot" style="background:' + (c.id === uso ? "var(--hot)" : "var(--rule)") + '"></i><span>' + esc(c.name || "Sem nome") + '</span><em>' + (c.id === uso ? "em uso" : esc((EDS.find(e => e[0] === c.ed) || ["", ""])[1])) + '</em></button>').join("") + '</div>' +
      '<div class="bt"><button type="button" class="go" id="cp-nova">Nova campanha</button></div><p class="note">Combate, anotações, mesa virtual e baú do grupo são guardados separados por campanha. Fichas e itens servem para todas.</p></div>' +
      '<div class="cp-r"><div class="cp-capa" style="background-image:' + (x.cover ? 'url(&quot;' + esc(x.cover) + '&quot;)' : esc(capaPadrao()).replace(/"/g, "&quot;")) + '"><div class="cover-bt"><label class="cv-up">Trocar capa<input type="file" accept="image/*" id="cp-capa" hidden></label>' + (x.cover ? '<button type="button" id="cp-capa-x">Capa padrão</button>' : "") + '</div></div>' +
        '<div class="cp-f"><label class="cp-nome">Nome<input id="cp-name" value="' + esc(x.name) + '"></label><label>Frase<input id="cp-sub" value="' + esc(x.sub) + '" placeholder="O nome do mestre, a próxima sessão…"></label>' +
        '<label>Regras<select id="cp-ed">' + EDS.map(([v, t]) => '<option value="' + v + '"' + (x.ed === v ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label>' +
        '<label class="w2">Descrição<textarea id="cp-desc" rows="3" placeholder="Premissa, mundo, tom, regras da casa">' + esc(x.desc) + '</textarea></label></div>' +
        '<div class="bt">' + (x.id === uso ? '<span class="cp-uso">Esta é a campanha em uso</span>' : '<button type="button" class="go" id="cp-usar">Usar esta campanha</button>') +
          '<a href="#notas" class="btn"' + (x.id === uso ? "" : ' hidden') + '>Abrir o diário (anotações)</a><span style="flex:1"></span>' +
          (x.id === "padrao" ? "" : campApaga ? '<span class="ask">Apagar a campanha com o combate, as anotações e a mesa dela? As fichas ficam. <button type="button" id="cp-del-sim">Apagar</button><button type="button" id="cp-del-nao">Não</button></span>' : '<button type="button" id="cp-del">Apagar campanha</button>') + '</div>' +
        secDH + '<div class="cp-2"><section><h3>Personagens da campanha (' + vinc.length + ')</h3>' + (vinc.length ? '<ul class="cp-lst">' + vinc.map(c => '<li><button type="button" class="ms-lk" data-abre="' + c.id + '">' + esc(c.name || "Sem nome") + '</button><small>' + esc([c.cls, c.lvl ? "nv " + c.lvl : "", EDN[c.ed]].filter(Boolean).join(" · ")) + '</small><button type="button" class="x" data-solta="' + c.id + '" aria-label="Tirar da campanha">×</button></li>').join("") + '</ul>' : '<p class="note">Nenhum personagem ligado ainda.</p>') +
          (livres.length ? '<div class="bt pick"><select id="cp-fv" aria-label="Personagem"><option value="">Ligar um personagem…</option>' + livres.map(c => '<option value="' + c.id + '">' + esc(c.name || "Sem nome") + (c.camp && CAMP.get(c.camp) ? " (" + esc(CAMP.get(c.camp).name) + ")" : "") + '</option>').join("") + '</select><button type="button" id="cp-fv-ok">Ligar</button></div>' : "") + '</section>' +
        '<section><h3>Baú do grupo (' + B.length + ')</h3><p class="note">Itens que são de todos. Do inventário da ficha dá para mandar itens para cá.</p>' + (B.length ? '<ul class="cp-lst">' + B.map((it, i) => '<li><span>' + esc(it.n) + '</span><small>' + (it.q > 1 ? "×" + it.q : "") + (it.de ? " · de " + esc(it.de) : "") + '</small><button type="button" class="x" data-bx="' + i + '" aria-label="Tirar do baú">×</button></li>').join("") + '</ul>' : "") +
          '<form class="bt pick" id="cp-bau"><input id="cp-bau-n" placeholder="Item do grupo" aria-label="Item do grupo"><input id="cp-bau-q" type="number" min="1" value="1" aria-label="Quantidade" style="width:60px"><button type="submit">Guardar</button></form></section></div>' +
        '<div class="msg" id="cp-msg" role="status"></div></div>';
  }
  const cmsg = m => { const t = $("cp-msg"); if (t){ t.textContent = m; setTimeout(() => { if (t.textContent === m) t.textContent = ""; }, 4000); } };
  ESCUDO.campanhasTela = {abre(id){ campAberta = id; campApaga = false; campanhas(); }};
  vCamp.addEventListener("input", e => {
    const k = {"cp-name":"name", "cp-sub":"sub", "cp-desc":"desc", "cp-ed":"ed"}[e.target.id]; if (!k) return;
    if (!CAMP.muda(campAberta, {[k]: e.target.value})) cmsg("Não deu para salvar no navegador.");
    if (k === "name"){ campSel(); const it = vCamp.querySelector('[data-cp="' + campAberta + '"] span'); if (it) it.textContent = e.target.value || "Sem nome"; }
  });
  vCamp.addEventListener("click", e => {
    const t = e.target, b = t.closest("button"); if (!b) return;
    if (b.dataset.cp){ campAberta = b.dataset.cp; campApaga = false; campanhas(); }
    else if (b.id === "cp-nova"){ const x = CAMP.nova(); campAberta = x.id; campSel(); campanhas(); $("cp-name")?.select(); }
    else if (b.id === "cp-usar") CAMP.trocar(campAberta);
    else if (b.id === "cp-del"){ campApaga = true; campanhas(); }
    else if (b.id === "cp-del-nao"){ campApaga = false; campanhas(); }
    else if (b.id === "cp-del-sim"){ const era = CAMP.atual().id === campAberta; CAMP.apaga(campAberta); campApaga = false; if (era){ location.reload(); return; } campAberta = CAMP.atual().id; campSel(); campanhas(); cmsg("Campanha apagada."); }
    else if (b.id === "cp-capa-x"){ CAMP.muda(campAberta, {cover:""}); campanhas(); }
    else if (b.id === "cp-fv-ok"){ const id = $("cp-fv").value; if (id && ESCUDO.fichasVTT.campanha) { ESCUDO.fichasVTT.campanha(id, campAberta); campanhas(); } }
    else if (b.dataset.solta){ ESCUDO.fichasVTT.campanha(b.dataset.solta, ""); campanhas(); }
    else if (b.dataset.abre) ESCUDO.fichasVTT.abrir(b.dataset.abre);
    else if (b.dataset.bx){ const L = bau(campAberta); L.splice(+b.dataset.bx, 1); salvaBau(campAberta, L); campanhas(); }
  });
  vCamp.addEventListener("submit", e => { if (e.target.id !== "cp-bau") return; e.preventDefault(); const n = $("cp-bau-n").value.trim(); if (!n) return;
    if (!ESCUDO.bau.poe(campAberta, {n, q:Math.max(1, +$("cp-bau-q").value || 1), de:CFG.nome || ""})) cmsg("Não deu para salvar no navegador."); campanhas(); $("cp-bau-n")?.focus(); });
  vCamp.addEventListener("change", e => {
    if (e.target.id !== "cp-capa") return;
    const f = e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
    redimensiona(f, 1600, .82).then(u => { if (!CAMP.muda(campAberta, {cover:u})) cmsg("A imagem ficou grande demais para salvar."); campanhas(); });
  });
  function redimensiona(f, max, q){
    return new Promise(ok => { const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
      const k = Math.min(1, max / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); ok(cv.toDataURL("image/jpeg", q)); }; im.src = r.result; }; r.readAsDataURL(f); });
  }

  /* ---------- Configurações ---------- */
  const CHAVES = k => /^(escudo-|vigilia-|forja-)/.test(k);
  function usoKB(){ let n = 0; try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (CHAVES(k)) n += (localStorage.getItem(k) || "").length; } } catch(e){} return Math.round(n * 2 / 1024); }
  function config(){
    vCfg.innerHTML = '<section class="cfg-b"><h2>Perfil</h2><div class="cfg-perfil"><span class="cfg-av">' + (CFG.avatar ? '<img src="' + esc(CFG.avatar) + '" alt="Avatar">' : '<b>' + esc((CFG.nome || "M")[0].toUpperCase()) + '</b>') + '</span>' +
        '<div><label>Nome de exibição<input id="cfg-nome" value="' + esc(CFG.nome) + '" placeholder="Como o painel chama você"></label><div class="bt"><label class="pt-up btn">Trocar avatar<input type="file" accept="image/*" id="cfg-av" hidden></label>' + (CFG.avatar ? '<button type="button" id="cfg-av-x">Tirar avatar</button>' : "") + '</div></div></div>' +
        '<p class="note">Sem conta nem servidor: o perfil, as fichas e tudo o mais ficam neste navegador. Outro aparelho não vê estes dados; use o backup abaixo para levá-los.</p></section>' +
      '<section class="cfg-b"><h2>Aparência</h2><div class="cfg-op" role="radiogroup" aria-label="Tema">' + [["escuro","Escuro"],["claro","Pergaminho (claro)"],["sistema","Igual ao sistema"]].map(([v, t]) => '<label><input type="radio" name="cfg-tema" value="' + v + '"' + (CFG.tema === v ? " checked" : "") + '> ' + t + '</label>').join("") + '</div>' +
        '<label class="inl"><input type="checkbox" id="cfg-lado"' + (CFG.lado === "recolhido" ? " checked" : "") + '> Barra lateral recolhida (só ícones)</label></section>' +
      '<section class="cfg-b"><h2>Backup de tudo</h2><p>Um arquivo com fichas, campanhas, combate, anotações, itens, criaturas, mesa (sem as imagens do mapa), biblioteca própria e configurações. Pacotes importados (como o do Daggerheart) não entram: guarde o arquivo para importar de novo. Ocupando agora cerca de <b>' + usoKB().toLocaleString("pt-BR") + ' KB</b> no navegador.</p>' +
        '<div class="bt"><button type="button" class="go" id="cfg-bk">Baixar backup completo</button><label class="pt-up btn">Restaurar de um arquivo<input type="file" accept=".json,application/json" id="cfg-rs" hidden></label></div><div class="msg" id="cfg-msg" role="status"></div></section>' +
      '<section class="cfg-b" id="cfg-pacotes"></section><section class="cfg-b" id="cfg-versoes"></section>';
    if (ESCUDO.pacotes) ESCUDO.pacotes.tela($("cfg-pacotes"));
    if (ESCUDO.versoes) ESCUDO.versoes.tela($("cfg-versoes"));
  }
  const fmsg = m => { const t = $("cfg-msg"); if (t){ t.textContent = m; setTimeout(() => { if (t.textContent === m) t.textContent = ""; }, 6000); } };
  vCfg.addEventListener("input", e => { if (e.target.id === "cfg-nome"){ CFG.nome = e.target.value; salvaCfg(); perfil(); } });
  vCfg.addEventListener("change", e => {
    const t = e.target;
    if (t.name === "cfg-tema"){ CFG.tema = t.value; salvaCfg(); aplicaTema(); }
    else if (t.id === "cfg-lado"){ CFG.lado = t.checked ? "recolhido" : "aberto"; salvaCfg(); ladoEstado(); }
    else if (t.id === "cfg-av"){ const f = t.files[0]; if (f && /^image\//.test(f.type)) redimensiona(f, 160, .85).then(u => { CFG.avatar = u; if (!salvaCfg()) fmsg("Não deu para salvar o avatar."); perfil(); config(); }); }
    else if (t.id === "cfg-rs"){ const f = t.files[0]; if (!f) return; f.text().then(txt => restaura(txt)).catch(() => fmsg("Não deu para ler o arquivo.")); t.value = ""; }
  });
  vCfg.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "cfg-av-x"){ CFG.avatar = ""; salvaCfg(); perfil(); config(); }
    else if (b.id === "cfg-bk") backup();
    else if (b.id === "cfg-rs-sim"){ aplicaRestauro(); }
    else if (b.id === "cfg-rs-nao"){ pend = null; config(); }
  });
  function backup(){
    const dados = {};
    try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (CHAVES(k)) dados[k] = localStorage.getItem(k); } } catch(e){}
    const txt = JSON.stringify({app:"escudo-do-mestre", versao:1, em:new Date().toISOString(), dados});
    const nome = "escudo-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    ESCUDO.salvar(nome, new Blob([txt], {type:"application/json"})).then(() => fmsg("Backup salvo: " + nome + ".")).catch(() => fmsg("Não deu para salvar o arquivo."));
  }
  let pend = null;
  function restaura(txt){
    let o; try { o = JSON.parse(txt); } catch(e){ fmsg("Esse arquivo não é um backup do Escudo."); return; }
    if (!o || o.app !== "escudo-do-mestre" || !o.dados){ fmsg("Esse arquivo não é um backup do Escudo."); return; }
    pend = o; const n = Object.keys(o.dados).filter(CHAVES).length;
    $("cfg-msg").innerHTML = '<span class="ask">Restaurar o backup de ' + esc(new Date(o.em).toLocaleString("pt-BR")) + ' (' + n + ' partes)? O que está no navegador agora é trocado; antes disso fica uma versão guardada no histórico. <button type="button" id="cfg-rs-sim">Restaurar</button><button type="button" id="cfg-rs-nao">Cancelar</button></span>';
  }
  async function aplicaRestauro(){
    if (!pend) return;
    if (ESCUDO.versoes) await ESCUDO.versoes.agora("antes de restaurar backup");
    try { Object.entries(pend.dados).forEach(([k, v]) => { if (CHAVES(k)) localStorage.setItem(k, v); }); } catch(e){ fmsg("O navegador não tem espaço para todo o backup."); return; }
    location.reload();
  }

  document.addEventListener("escudo:tela", e => {
    const t = e.detail.tela;
    if (t === "inicio") painel();
    else if (t === "campanhas"){ campApaga = false; campanhas(); }
    else if (t === "config") config();
    document.title = t === "inicio" ? "Escudo do Mestre" : (document.querySelector('.side-nav a[href="#' + e.detail.alvo + '"] span')?.textContent || "Escudo do Mestre") + " · Escudo do Mestre";
  });
  document.addEventListener("escudo:biblioteca", () => { if (!vInicio.hidden && vInicio.innerHTML) painel(); });   // o pacote entra depois do painel: atualiza o total
  ESCUDO.painel = painel;
})();
