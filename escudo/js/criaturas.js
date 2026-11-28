/* Aba Monstros e NPCs (#criaturas): blocos de estatísticas próprios, com relação (aliado, inimigo, neutro),
   campanha, imagem e um campo secreto que não aparece na visão dos jogadores.
   Vão para o combate com CA, PV e as defesas (resistências, imunidades, vulnerabilidades) à vista. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const KEY = "escudo-criaturas-v1";
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const uid = () => Math.random().toString(36).slice(2, 10);
  const AT = [["for","For"],["des","Des"],["con","Con"],["int","Int"],["sab","Sab"],["car","Car"]];
  const REL = {inimigo:"Inimigo", aliado:"Aliado", neutro:"Neutro"};
  const ND = ["0","1/8","1/4","1/2"].concat(Array.from({length:30}, (_, i) => String(i + 1)));
  let L = [];
  try { L = (JSON.parse(localStorage.getItem(KEY)) || {}).list || []; } catch(e){ L = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({list:L})); return true; } catch(e){ msg("Não deu para salvar no navegador (a imagem pode estar grande demais)."); return false; } };
  const nova = () => ({id:uid(), n:"Nova criatura", tipo:"", nd:"1", rel:"inimigo", camp:ESCUDO.campanha ? ESCUDO.campanha.atual().id : "", ca:12, pv:11, pvf:"", desl:"9 m",
    atr:{for:10,des:10,con:10,int:10,sab:10,car:10}, salv:"", per:"", res:"", imu:"", vul:"", imuc:"", sent:"", idi:"", hab:"", aco:"", rea:"", desc:"", pers:"", seg:"", img:"", upd:Date.now()});
  const md = v => Math.floor(((+v || 10) - 10) / 2), sg = n => (n < 0 ? "−" : "+") + Math.abs(n);
  const paras = t => String(t || "").split(/\n+/).filter(x => x.trim()).map(p => '<p>' + esc(p).replace(/^([^.]{2,60}\.)\s/, "<b><i>$1</i></b> ") + '</p>').join("");

  function bloco(m, mestre){
    const linha = (t, v) => v && String(v).trim() ? '<p><b>' + t + '</b> ' + esc(v) + '</p>' : "";
    return '<div class="sb">' + (m.img ? '<img class="sb-img" src="' + esc(m.img) + '" alt="">' : "") +
      '<h3>' + esc(m.n || "Sem nome") + '</h3><p class="sb-t"><i>' + esc(m.tipo || "Criatura") + '</i>' + (m.rel ? ' · <span class="sb-rel sb-' + m.rel + '">' + REL[m.rel] + '</span>' : "") + '</p><hr>' +
      linha("Classe de Armadura", m.ca) + linha("Pontos de Vida", m.pv + (m.pvf ? " (" + m.pvf + ")" : "")) + linha("Deslocamento", m.desl) + '<hr>' +
      '<div class="sb-at">' + AT.map(([k, t]) => '<button type="button" data-cr-rola="' + k + '" title="Rolar teste de ' + t + '"><b>' + t + '</b><span>' + (m.atr[k] ?? 10) + ' (' + sg(md(m.atr[k])) + ')</span></button>').join("") + '</div><hr>' +
      linha("Salvaguardas", m.salv) + linha("Perícias", m.per) + linha("Vulnerabilidades", m.vul) + linha("Resistências", m.res) + linha("Imunidades", m.imu) + linha("Imunidades a condições", m.imuc) +
      linha("Sentidos", m.sent) + linha("Idiomas", m.idi) + linha("Nível de desafio", m.nd ? m.nd + (ESCUDO.data.combate && ESCUDO.data.combate.CRXP && ESCUDO.data.combate.CRXP[m.nd] != null ? " (" + ESCUDO.data.combate.CRXP[m.nd].toLocaleString("pt-BR") + " XP)" : "") : "") +
      (m.hab ? '<hr>' + paras(m.hab) : "") + (m.aco ? '<h4>Ações</h4>' + paras(m.aco) : "") + (m.rea ? '<h4>Reações e ações lendárias</h4>' + paras(m.rea) : "") +
      (m.desc ? '<h4>Descrição</h4>' + paras(m.desc) : "") + (m.pers ? '<h4>Personalidade</h4>' + paras(m.pers) : "") +
      (mestre && m.seg ? '<div class="sb-seg"><h4>Segredo do mestre</h4>' + paras(m.seg) + '</div>' : "") + '</div>';
  }

  /* ---------- tela ---------- */
  const main = document.createElement("main"); main.id = "view-criaturas"; main.hidden = true; main.className = "crv";
  (document.getElementById("view-notas") || document.body).insertAdjacentElement("afterend", main);
  ESCUDO.extraViews = Object.assign(ESCUDO.extraViews || {}, {criaturas:"view-criaturas"});
  let cur = L[0] ? L[0].id : null, q = "", rel = "", soCamp = false, visao = "mestre", apaga = false, msgT;
  const get = id => L.find(m => m.id === id);
  const $ = id => document.getElementById(id);
  function msg(m){ const t = $("cr-msg"); if (!t) return; t.textContent = m; clearTimeout(msgT); msgT = setTimeout(() => t.textContent = "", 5000); }
  function lista(){
    const camp = ESCUDO.campanha ? ESCUDO.campanha.atual().id : "";
    const E = L.filter(m => (!q || norm(m.n).includes(norm(q)) || norm(m.tipo).includes(norm(q))) && (!rel || m.rel === rel) && (!soCamp || !m.camp || m.camp === camp)).sort((a, b) => a.n.localeCompare(b.n, "pt"));
    $("cr-l").innerHTML = E.map(m => '<button type="button" role="listitem" class="item" data-cr="' + m.id + '" aria-current="' + (m.id === cur) + '">' + (m.img ? '<img src="' + esc(m.img) + '" alt="">' : '<i class="dot sb-' + m.rel + '"></i>') + '<span>' + esc(m.n || "Sem nome") + '</span><em>ND ' + esc(m.nd || "?") + '</em></button>').join("") ||
      '<p class="note">' + (L.length ? "Nada com esses filtros." : "Nenhuma criatura ainda. Crie monstros, NPCs e aliados com bloco de estatísticas próprio.") + '</p>';
  }
  function campo(k, t, tipo, extra){ const m = get(cur); return '<label' + (extra && extra.w ? ' class="' + extra.w + '"' : "") + '>' + t + (tipo === "area" ? '<textarea data-cr-k="' + k + '" rows="' + ((extra && extra.rows) || 3) + '"' + (extra && extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : "") + '>' + esc(m[k]) + '</textarea>' : '<input data-cr-k="' + k + '"' + (tipo === "num" ? ' type="number"' : "") + ' value="' + esc(m[k]) + '"' + (extra && extra.ph ? ' placeholder="' + esc(extra.ph) + '"' : "") + '>') + '</label>'; }
  function editor(){
    const m = get(cur), box = $("cr-ed");
    if (!m){ box.innerHTML = '<div class="crv-vazio"><p>Crie a primeira criatura com <b>Nova criatura</b> ou importe um arquivo.</p></div>'; return; }
    const camps = ESCUDO.campanha ? ESCUDO.campanha.lista() : [];
    box.innerHTML = '<div class="crv-acoes bt"><label class="crv-q">Quantos<input type="number" id="cr-qtd" min="1" max="20" value="1"></label><button type="button" class="go" id="cr-luta">Pôr no combate</button><button type="button" id="cr-dup">Duplicar</button><button type="button" id="cr-md">Copiar em Markdown</button>' +
      (apaga ? '<span class="ask">Apagar ' + esc(m.n) + ' de vez? <button type="button" id="cr-del-sim">Apagar</button><button type="button" id="cr-del-nao">Não</button></span>' : '<button type="button" id="cr-del">Excluir</button>') + '</div>' +
      '<div class="crv-2"><form class="crv-f" id="cr-form" onsubmit="return false">' +
        '<fieldset><legend>Identidade</legend>' + campo("n", "Nome") + campo("tipo", "Tipo e tamanho", "", {ph:"Humanoide Médio, Neutro"}) +
          '<div class="crv-g3"><label>Relação<select data-cr-k="rel">' + Object.entries(REL).map(([v, t]) => '<option value="' + v + '"' + (m.rel === v ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label>' +
          '<label>ND<select data-cr-k="nd">' + ND.map(v => '<option' + (m.nd === v ? " selected" : "") + '>' + v + '</option>').join("") + '</select></label>' +
          '<label>Campanha<select data-cr-k="camp"><option value="">Todas</option>' + camps.map(c => '<option value="' + c.id + '"' + (m.camp === c.id ? " selected" : "") + '>' + esc(c.name) + '</option>').join("") + '</select></label></div>' +
          '<div class="bt"><label class="pt-up btn">' + (m.img ? "Trocar imagem" : "Pôr imagem") + '<input type="file" accept="image/*" id="cr-img" hidden></label>' + (m.img ? '<button type="button" id="cr-img-x">Tirar imagem</button>' : "") + '</div></fieldset>' +
        '<fieldset><legend>Combate</legend><div class="crv-g3">' + campo("ca", "CA", "num") + campo("pv", "PV", "num") + campo("pvf", "Fórmula de PV", "", {ph:"4d8 + 4"}) + '</div>' + campo("desl", "Deslocamento", "", {ph:"9 m, voo 18 m"}) +
          '<div class="crv-at">' + AT.map(([k, t]) => '<label>' + t + '<input type="number" min="1" max="30" data-cr-at="' + k + '" value="' + (m.atr[k] ?? 10) + '"></label>').join("") + '</div>' +
          campo("salv", "Salvaguardas", "", {ph:"Des +4, Sab +2"}) + campo("per", "Perícias", "", {ph:"Furtividade +6, Percepção +4"}) +
          '<div class="crv-g2">' + campo("res", "Resistências", "", {ph:"fogo; contundente não mágico"}) + campo("imu", "Imunidades a dano", "", {ph:"veneno"}) + campo("vul", "Vulnerabilidades", "", {ph:"radiante"}) + campo("imuc", "Imunidades a condições", "", {ph:"Envenenado, Amedrontado"}) + '</div>' +
          campo("sent", "Sentidos", "", {ph:"Visão no Escuro 18 m, Percepção passiva 12"}) + campo("idi", "Idiomas", "", {ph:"Comum, Goblin"}) + '</fieldset>' +
        '<fieldset><legend>Habilidades e ações</legend>' + campo("hab", "Traços", "area", {rows:3, ph:"Faro Aguçado. Vantagem em testes de Percepção que usem o olfato."}) +
          campo("aco", "Ações", "area", {rows:4, ph:"Mordida. Ataque Corpo a Corpo: +4, alcance 1,5 m. Acerto: 7 (2d4 + 2) de dano perfurante."}) + campo("rea", "Reações e ações lendárias", "area", {rows:2}) + '</fieldset>' +
        '<fieldset><legend>História</legend>' + campo("desc", "Descrição", "area", {rows:3}) + campo("pers", "Personalidade", "area", {rows:2, ph:"Ideais, vínculos, jeito de falar"}) +
          campo("seg", "Segredo (só o mestre vê)", "area", {rows:2, ph:"O que os jogadores ainda não sabem"}) + '</fieldset></form>' +
      '<aside class="crv-ver"><div class="crv-vis" role="radiogroup" aria-label="Visão do bloco"><label><input type="radio" name="cr-vis" value="mestre"' + (visao === "mestre" ? " checked" : "") + '> Mestre</label><label><input type="radio" name="cr-vis" value="jog"' + (visao === "jog" ? " checked" : "") + '> Jogadores (sem segredo)</label></div><div id="cr-bloco">' + bloco(m, visao === "mestre") + '</div></aside></div>';
  }
  const bl = () => { const m = get(cur), b = $("cr-bloco"); if (m && b) b.innerHTML = bloco(m, visao === "mestre"); };
  function render(){
    if (!$("cr-l")){
      main.innerHTML = '<div class="crv-l"><h2>Monstros e NPCs</h2><input type="search" id="cr-q" placeholder="Buscar" aria-label="Buscar criaturas">' +
        '<div class="crv-fl"><select id="cr-rel" aria-label="Relação"><option value="">Todas as relações</option>' + Object.entries(REL).map(([v, t]) => '<option value="' + v + '">' + t + 's</option>').join("") + '</select>' +
        '<label class="inl"><input type="checkbox" id="cr-camp"> Só desta campanha</label></div>' +
        '<div class="bt"><button type="button" class="go" id="cr-nova">Nova criatura</button><button type="button" id="cr-exp">Exportar</button><label class="pt-up btn">Importar<input type="file" id="cr-imp" accept=".json,application/json" hidden></label></div>' +
        '<div id="cr-l" class="ilist" role="list"></div><div class="msg" id="cr-msg" role="status"></div></div><div class="crv-r" id="cr-ed"></div>';
    }
    lista(); editor();
  }
  main.addEventListener("input", e => {
    const t = e.target, m = get(cur);
    if (t.id === "cr-q"){ q = t.value; lista(); return; }
    if (!m) return;
    if (t.dataset.crK){ const k = t.dataset.crK; m[k] = t.type === "number" ? (t.value === "" ? "" : +t.value) : t.value; }
    else if (t.dataset.crAt) m.atr[t.dataset.crAt] = Math.max(1, Math.min(30, +t.value || 10));
    else return;
    m.upd = Date.now(); save(); bl();
    if (t.dataset.crK === "n" || t.dataset.crK === "nd" || t.dataset.crK === "rel") lista();
  });
  main.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "cr-rel"){ rel = t.value; lista(); }
    else if (t.id === "cr-camp"){ soCamp = t.checked; lista(); }
    else if (t.name === "cr-vis"){ visao = t.value; bl(); }
    else if (t.id === "cr-img"){ const f = t.files[0]; if (!f || !/^image\//.test(f.type)) return; const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 420 / Math.max(im.width, im.height)), cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height); get(cur).img = cv.toDataURL("image/jpeg", .82); get(cur).upd = Date.now(); save(); render(); }; im.src = r.result; }; r.readAsDataURL(f); }
    else if (t.id === "cr-imp"){ const f = t.files[0]; t.value = ""; if (f) f.text().then(importa).catch(() => msg("Não deu para ler o arquivo.")); }
  });
  main.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const m = get(cur);
    if (b.dataset.cr){ cur = b.dataset.cr; apaga = false; render(); }
    else if (b.id === "cr-nova"){ const x = nova(); L.push(x); cur = x.id; apaga = false; save(); render(); main.querySelector('[data-cr-k="n"]')?.select(); }
    else if (b.id === "cr-dup" && m){ const x = JSON.parse(JSON.stringify(m)); x.id = uid(); x.n += " (cópia)"; x.upd = Date.now(); L.push(x); cur = x.id; save(); render(); }
    else if (b.id === "cr-del"){ apaga = true; editor(); }
    else if (b.id === "cr-del-nao"){ apaga = false; editor(); }
    else if (b.id === "cr-del-sim"){ L = L.filter(x => x.id !== cur); cur = L[0] ? L[0].id : null; apaga = false; save(); render(); msg("Criatura apagada."); }
    else if (b.id === "cr-img-x" && m){ m.img = ""; save(); render(); }
    else if (b.id === "cr-luta" && m){ if (!ESCUDO.combate) return; ESCUDO.combate.poe({name:m.n, ac:m.ca, hp:m.pv, qty:Math.max(1, +$("cr-qtd").value || 1), cri:m.id}); msg(m.n + " entrou no combate."); }
    else if (b.id === "cr-md" && m) copia(markdown(m));
    else if (b.id === "cr-exp") exporta();
    else if (b.dataset.crRola && m && window.Dados){ const k = b.dataset.crRola; Dados.d20(m.n + " · " + AT.find(a => a[0] === k)[1], md(m.atr[k])); }
  });
  function markdown(m){
    const l = (t, v) => v && String(v).trim() ? "**" + t + ":** " + v + "\n" : "";
    return "## " + m.n + "\n*" + (m.tipo || "Criatura") + "*\n\n" + l("Classe de Armadura", m.ca) + l("Pontos de Vida", m.pv + (m.pvf ? " (" + m.pvf + ")" : "")) + l("Deslocamento", m.desl) + "\n" +
      "| " + AT.map(a => a[1]).join(" | ") + " |\n|" + AT.map(() => ":-:").join("|") + "|\n| " + AT.map(([k]) => (m.atr[k] ?? 10) + " (" + sg(md(m.atr[k])) + ")").join(" | ") + " |\n\n" +
      l("Salvaguardas", m.salv) + l("Perícias", m.per) + l("Vulnerabilidades", m.vul) + l("Resistências", m.res) + l("Imunidades", m.imu) + l("Imunidades a condições", m.imuc) + l("Sentidos", m.sent) + l("Idiomas", m.idi) + l("Nível de desafio", m.nd) +
      (m.hab ? "\n" + m.hab + "\n" : "") + (m.aco ? "\n### Ações\n" + m.aco + "\n" : "") + (m.rea ? "\n### Reações\n" + m.rea + "\n" : "") + (m.desc ? "\n### Descrição\n" + m.desc + "\n" : "") + (m.pers ? "\n### Personalidade\n" + m.pers + "\n" : "");
  }
  async function copia(t){ try { await navigator.clipboard.writeText(t); msg("Copiado (sem o segredo)."); } catch(e){ msg("Não deu para copiar."); } }
  function exporta(){
    if (!L.length){ msg("Nenhuma criatura para exportar."); return; }
    const nome = "escudo-criaturas-" + new Date().toISOString().slice(0, 10) + ".json";
    ESCUDO.salvar(nome, new Blob([JSON.stringify({app:"escudo-criaturas", versao:1, list:L})], {type:"application/json"})).then(() => msg("Exportado: " + nome + ".")).catch(() => msg("Não deu para salvar o arquivo."));
  }
  function importa(txt){
    let o; try { o = JSON.parse(txt); } catch(e){ msg("O arquivo não é um JSON válido."); return; }
    const arr = Array.isArray(o) ? o : o && Array.isArray(o.list) ? o.list : null;
    if (!arr){ msg("Esse arquivo não tem criaturas."); return; }
    const base = nova(), ok = arr.filter(x => x && typeof x.n === "string" && x.n.trim()).map(x => { const y = Object.assign(JSON.parse(JSON.stringify(base)), x, {id:uid(), upd:Date.now()}); y.atr = Object.assign({}, base.atr, x.atr || {}); if (!REL[y.rel]) y.rel = "inimigo"; return y; });
    if (!ok.length){ msg("Nenhuma criatura válida no arquivo."); return; }
    L = L.concat(ok); cur = ok[0].id; if (save()){ render(); msg(ok.length + " criatura(s) importada(s)."); }
  }
  document.addEventListener("escudo:tela", e => { if (e.detail.tela === "criaturas") render(); });
  ESCUDO.criaturas = {
    lista: () => L, get, bloco,
    porNome: n => L.find(m => m.n === n),
    abrir(id){ if (!get(id)) return; cur = id; apaga = false; location.hash = "#criaturas"; render(); }
  };
})();
