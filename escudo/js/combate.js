/* Aba Combate: iniciativa, PV, condições, sorteio e montador de encontros */
(function(){
  const KEY = "vigilia-inimigos-v2";
  const CONDS = ["Agarrado","Amedrontado","Atordoado","Caído","Cego","Concentrando","Contido","Enfeitiçado","Envenenado","Exaustão","Incapacitado","Invisível","Paralisado","Petrificado","Surdo"];
  const {ENCOUNTERS = [], MONSTERS_RAW, OPMON_RAW} = ESCUDO.data.combate;
  const {TYPES, CRXP, BUDGET, OPTYPES} = ESCUDO.data.combate;
  // XP por personagem, Livro do Mestre 2024: [baixa, moderada, alta]
  const DIFF = ["Baixa","Moderada","Alta"];
  const MONSTERS = MONSTERS_RAW.split("\n").map(l => { const [name,cr,t,ac,hp] = l.split("|"); return {name, cr, type:t, ac:+ac, hp:+hp, xp:CRXP[cr]}; });

  /* Ordem Paranormal, livro básico cap. 7: nome|VD|elemento|Defesa|PV */
  const OPMON = OPMON_RAW.split("\n").map(l => { const [name,vd,t,ac,hp] = l.split("|"); return {name, cr:vd, type:t, ac:+ac, hp:+hp, xp:+vd}; });
  const OPMULT = [.5, 1, 1.5, 2], OPDIFF = ["Fácil","Média","Difícil","Extrema"];
  const $ = id => document.getElementById(id);
  const uid = () => Math.random().toString(36).slice(2,9);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt = n => n.toLocaleString("pt-BR");

  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch(e){ S = null; }
  if (window.claude?.hot?.data?.S) S = window.claude.hot.data.S;
  if (!S || !Array.isArray(S.list)) S = {};
  S.list ||= []; S.log ||= []; S.pcs ||= []; S.custom ||= []; S.seq ||= []; S.round ||= 1;
  window.claude?.hot?.snapshot?.(() => ({S}));

  let tt, pendingDel = null;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} };
  function toast(m){ $("toast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("toast").textContent = "", 6000); }
  function log(m){ S.log.unshift({r:S.round, m}); S.log = S.log.slice(0,200); }
  const byId = id => S.list.find(c => c.id === id);
  const all = () => S.pcs.concat(S.list);
  const anyById = id => all().find(x => x.id === id);

  function add(name, ac, hp, qty){
    const same = S.list.filter(c => c.base === name).length;
    for (let i = 1; i <= qty; i++){
      const n = same + i;
      S.list.push({id:uid(), base:name, name: (qty + same > 1) ? name + " " + n : name, ac, max:hp, hp, temp:0, init:"", cond:[]});
    }
    log("Entrou: " + qty + "× " + name + ".");
  }

  /* iniciativa */
  function order(){
    const items = all(), pos = new Map(S.seq.map((id,i) => [id,i]));
    const k = x => pos.has(x.id) ? pos.get(x.id) : 1e6 + items.indexOf(x);
    return items.slice().sort((a,b) => k(a) - k(b));
  }
  const skip = x => !x.pc && x.hp === 0;
  function sortInit(){
    const num = x => { const v = parseFloat(x.init); return isNaN(v) ? -999 : v; };
    S.seq = order().map((x,i) => [x,i]).sort((a,b) => num(b[0]) - num(a[0]) || a[1] - b[1]).map(p => p[0].id);
    const first = order().find(x => !skip(x));
    S.cur = first ? first.id : null;
    log("Iniciativa ordenada" + (first ? ". Começa " + first.name : "") + ".");
  }
  function step(dir){
    const o = order(); if (!o.some(x => !skip(x))) return;
    let i = o.findIndex(x => x.id === S.cur);
    if (i < 0){ S.cur = o.find(x => !skip(x)).id; return; }
    do {
      i += dir;
      if (i >= o.length){ i = 0; S.round++; log("Rodada " + S.round + "."); }
      if (i < 0){ i = o.length - 1; S.round = Math.max(1, S.round - 1); }
    } while (skip(o[i]));
    S.cur = o[i].id;
  }

  /* PV */
  const amount = id => { const v = parseInt($("amt-"+id).value,10); return isNaN(v)||v<0 ? 0 : v; };
  function damage(c, n){
    if (!n) return;
    let rest = n;
    if (c.temp){ const u = Math.min(c.temp, rest); c.temp -= u; rest -= u; }
    const b = c.hp; c.hp = Math.max(0, c.hp - rest);
    log(c.name + " −" + n + " (" + b + "→" + c.hp + ")" + (c.hp === 0 && b > 0 ? ", caiu" : ""));
    if (c.cond.includes("Concentrando") && c.hp > 0) toast(c.name + ": Constituição CD " + Math.min(30, Math.max(10, Math.floor(n/2))) + " para manter a concentração.");
    else if (c.hp === 0 && b > 0) toast(c.name + " caiu.");
  }
  function heal(c, n){ if (!n) return; const b = c.hp; c.hp = Math.min(c.max, c.hp + n); log(c.name + " +" + (c.hp-b) + " (" + b + "→" + c.hp + ")"); }
  function temp(c, n){ if (!n) return; if (n > c.temp){ c.temp = n; log(c.name + " ganhou " + n + " PV temporários"); } else toast(c.name + " já tem " + c.temp + " PV temporários. Não soma."); }
  const hpColor = c => { const r = c.hp / c.max; return r > .5 ? "var(--moss)" : r > .25 ? "var(--ochre)" : "var(--blood)"; };

  /* render */
  function render(){
    const edit = $("editmode").checked, hide = $("hidedown").checked;
    const o = order().filter(x => !(hide && skip(x)));
    $("round").textContent = S.round;
    const cur = anyById(S.cur);
    $("now").innerHTML = cur ? "Vez de <b>" + esc(cur.name) + "</b>" : "";
    $("rows-body").innerHTML = o.map(x => {
      const now = x.id === S.cur, cls = (now ? "now " : "") + (skip(x) ? "dead" : "");
      const ini = '<td class="ini"><input type="number" data-init="' + x.id + '" value="' + esc(x.init) + '" aria-label="Iniciativa de ' + esc(x.name) + '"></td>';
      const ptr = '<td class="ptr">' + (now ? "▸" : "") + '</td>';
      if (x.pc) return '<tr class="' + cls + '">' + ptr + ini +
        '<td colspan="4"><span class="nm">' + esc(x.name) + '</span><span class="pc">PJ</span></td>' +
        '<td class="more"><button class="x" type="button" data-delpc="' + x.id + '" aria-label="Tirar ' + esc(x.name) + '">tirar</button></td></tr>';
      const hpPct = Math.max(0, x.hp / x.max * 100), tPct = Math.min(100 - hpPct, x.temp / x.max * 100);
      const opts = CONDS.filter(c => !x.cond.includes(c)).map(c => "<option>" + c + "</option>").join("");
      const conds = '<div class="conds">' + x.cond.map(c => '<span>' + esc(c) + '<button class="x" type="button" aria-label="Tirar ' + esc(c) + '" data-uncond="' + x.id + '|' + esc(c) + '">×</button></span>').join(" ") +
        '<select data-cond="' + x.id + '" aria-label="Condição"><option value="">+ condição</option>' + opts + '</select></div>';
      const name = edit
        ? '<span class="edit"><input class="name" type="text" data-ename="' + x.id + '" value="' + esc(x.name) + '" aria-label="Nome"></span>'
        : '<span class="nm">' + esc(x.name) + '</span>';
      const ca = edit ? '<span class="edit"><input type="number" data-eac="' + x.id + '" value="' + x.ac + '" aria-label="CA"></span>' : x.ac;
      const max = edit ? '<span class="edit"> máx <input type="number" data-emax="' + x.id + '" value="' + x.max + '" aria-label="PV máximo"></span>' : '<small>/' + x.max + '</small>';
      return '<tr class="' + cls + '">' + ptr + ini +
        '<td>' + name + conds + '</td>' +
        '<td class="ca">' + ca + '</td>' +
        '<td class="hp"><span class="hpn">' + x.hp + max + (x.temp ? ' <span class="tmp">+' + x.temp + '</span>' : "") + '</span>' +
          '<div class="bar" aria-hidden="true"><i style="width:' + hpPct + '%;background:' + hpColor(x) + '"></i><i style="width:' + tPct + '%;background:var(--ward)"></i></div></td>' +
        '<td class="do"><input type="number" min="0" id="amt-' + x.id + '" aria-label="Valor para ' + esc(x.name) + '"> ' +
          '<button class="minus" type="button" data-dmg="' + x.id + '" title="Dano">−</button> ' +
          '<button class="plus" type="button" data-heal="' + x.id + '" title="Cura">+</button> ' +
          '<button type="button" data-temp="' + x.id + '" title="PV temporários">tmp</button></td>' +
        '<td class="more"><button class="x" type="button" data-dup="' + x.id + '" title="Mais um igual">+1</button><button class="x" type="button" data-del="' + x.id + '" aria-label="Tirar ' + esc(x.name) + '">tirar</button></td></tr>';
    }).join("") || '<tr><td colspan="7" class="empty">Mesa vazia. Monte ou sorteie um encontro, ou ponha os PJs na iniciativa.</td></tr>';

    const alive = S.list.filter(c => c.hp > 0);
    $("summary").innerHTML = S.list.length ? "Inimigos de pé <b>" + alive.length + "/" + S.list.length + "</b> · PV restantes <b>" + fmt(alive.reduce((a,c) => a + c.hp, 0)) + "</b>" : "";

    const row = (e, key, del) => '<div class="er"><div><div class="t">' + esc(e.label) + '</div><div class="d">' +
      e.m.map(m => m[3] + "× " + esc(m[0])).join(", ") + '</div></div>' +
      (del ? (pendingDel === key ? '<button class="x" style="color:var(--blood)" type="button" data-delenc="' + key + '">excluir?</button>' : '<button class="x" type="button" data-askdel="' + key + '" aria-label="Excluir encontro">×</button>') : '<span></span>') +
      '<button type="button" data-enc="' + key + '">Pôr</button></div>';
    $("enc").innerHTML = (ENCOUNTERS.length ? '<div class="grp">Esta sessão</div>' + ENCOUNTERS.map((e,i) => row(e, "s"+i, false)).join("") : "") +
      (S.custom.length ? '<div class="grp">Seus encontros</div>' + S.custom.map((e,i) => row(e, "c"+i, true)).join("") : "") ||
      '<p class="note">Nenhum encontro salvo. Monte ou sorteie um e clique em Salvar.</p>';
    $("log").innerHTML = S.log.map(l => '<div>' + (l.r ? '<span class="r">R' + l.r + '</span>' : "") + esc(l.m) + '</div>').join("") || '<div class="note">Danos, curas e rodadas aparecem aqui.</div>';
    save();
  }

  /* eventos */
  document.addEventListener("click", e => {
    const t = e.target.closest("button"); if (!t) return;
    const d = t.dataset;
    if (d.dmg) damage(byId(d.dmg), amount(d.dmg));
    else if (d.heal) heal(byId(d.heal), amount(d.heal));
    else if (d.temp) temp(byId(d.temp), amount(d.temp));
    else if (d.dup){ const c = byId(d.dup); add(c.base || c.name, c.ac, c.max, 1); }
    else if (d.del){ const c = byId(d.del); S.list = S.list.filter(x => x !== c); log(c.name + " saiu."); }
    else if (d.delpc){ const x = anyById(d.delpc); S.pcs = S.pcs.filter(p => p !== x); if (S.cur === x.id) S.cur = null; }
    else if (d.uncond){ const [id,x] = d.uncond.split("|"); const c = byId(id); c.cond = c.cond.filter(y => y !== x); }
    else if (d.enc){ const en = d.enc[0] === "s" ? ENCOUNTERS[+d.enc.slice(1)] : S.custom[+d.enc.slice(1)]; en.m.forEach(m => add(m[0], m[1], m[2], m[3])); pendingDel = null; }
    else if (d.askdel){ pendingDel = d.askdel; }
    else if (d.delenc){ const en = S.custom.splice(+d.delenc.slice(1), 1)[0]; pendingDel = null; toast("Excluído: " + en.label + "."); }
    else if (d.delrow){ const r = t.closest(".rw"); if (document.querySelectorAll("#rows .rw").length > 1) r.remove(); else r.querySelectorAll("input").forEach(i => i.value = i.dataset.f === "qty" ? 1 : ""); return; }
    else return;
    render();
  });
  document.addEventListener("change", e => {
    const t = e.target, d = t.dataset;
    if (d.init){ anyById(d.init).init = t.value; save(); return; }
    if (d.cond){ if (t.value) byId(d.cond).cond.push(t.value); }
    else if (d.ename){ byId(d.ename).name = t.value.trim() || byId(d.ename).name; }
    else if (d.emax){ const c = byId(d.emax); const v = Math.max(1, parseInt(t.value,10)||1); c.max = v; c.hp = Math.min(c.hp, v); }
    else if (d.eac){ byId(d.eac).ac = parseInt(t.value,10)||0; }
    else return;
    render();
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Enter" && e.target.id && e.target.id.startsWith("amt-")){
      const id = e.target.id.slice(4); damage(byId(id), amount(id)); render(); $("amt-"+id)?.focus();
    }
  });
  $("btn-sort").onclick = () => { sortInit(); render(); };
  $("btn-next").onclick = () => { step(1); render(); };
  $("btn-prev").onclick = () => { step(-1); render(); };
  $("btn-pc").onclick = () => { const n = $("pc-name").value.trim(); if (!n) return; S.pcs.push({id:uid(), name:n, init:"", pc:true}); $("pc-name").value = ""; render(); };
  $("pc-name").addEventListener("keydown", e => { if (e.key === "Enter") $("btn-pc").click(); });
  $("editmode").onchange = render;
  $("hidedown").onchange = render;
  $("btn-clear").onclick = () => $("clear-confirm").hidden = false;
  $("clear-no").onclick = () => $("clear-confirm").hidden = true;
  $("clear-yes").onclick = () => { S.list = []; S.pcs.forEach(p => p.init = ""); S.seq = []; S.cur = null; S.round = 1; log("Luta encerrada."); $("clear-confirm").hidden = true; render(); };

  /* montar encontro */
  let rowN = 0;
  function newRow(){
    const n = ++rowN, div = document.createElement("div");
    div.className = "rw";
    div.innerHTML = '<input type="text" id="r'+n+'-name" data-f="name" placeholder="Nome" aria-label="Monstro">' +
      '<input type="number" id="r'+n+'-ac" data-f="ac" aria-label="CA">' +
      '<input type="number" id="r'+n+'-hp" data-f="hp" aria-label="PV">' +
      '<input type="number" id="r'+n+'-qty" data-f="qty" value="1" min="1" aria-label="Quantidade">' +
      '<button class="x" type="button" data-delrow="1" aria-label="Tirar linha">×</button>';
    $("rows").appendChild(div); return div;
  }
  function readRows(){
    const m = [];
    for (const r of document.querySelectorAll("#rows .rw")){
      const v = f => r.querySelector('[data-f="'+f+'"]').value.trim();
      const name = v("name"), hp = parseInt(v("hp"),10);
      if (!name && !v("hp")) continue;
      if (!name || !(hp > 0)){ toast("Cada monstro precisa de nome e PV."); return null; }
      m.push([name, parseInt(v("ac"),10) || 10, hp, Math.max(1, parseInt(v("qty"),10) || 1)]);
    }
    if (!m.length){ toast("Coloque pelo menos um monstro com nome e PV."); return null; }
    return m;
  }
  function resetBuilder(){ $("rows").innerHTML = ""; $("e-name").value = ""; newRow(); }
  $("btn-row").onclick = () => newRow().querySelector("input").focus();
  $("btn-save").onclick = () => { const m = readRows(); if (!m) return; const label = $("e-name").value.trim() || "Encontro " + (S.custom.length + 1); S.custom.push({label, m}); resetBuilder(); toast("Salvo: " + label + "."); render(); };
  $("btn-now").onclick = () => { const m = readRows(); if (!m) return; m.forEach(x => add(x[0], x[1], x[2], x[3])); resetBuilder(); render(); };
  resetBuilder();

  /* sortear encontro */
  const gnum = (id, lo, hi, def) => { const v = parseInt($(id).value,10); return isNaN(v) ? def : Math.min(hi, Math.max(lo, v)); };
  const isOP = () => $("g-sys").value === "op";
  function params(){
    if (isOP()){
      const pcs = gnum("g-pcs",1,10,4), lvl = gnum("g-lvl",5,99,10), diff = +$("g-diff").value, tot = pcs * lvl;
      return {op:true, pcs, lvl, diff, max:gnum("g-max",1,20,6), type:$("g-type").value, theme:$("g-theme").checked, budget:Math.round(tot * OPMULT[diff]), all:OPMULT.map(m => Math.round(tot * m)), names:OPDIFF};
    }
    const pcs = gnum("g-pcs",1,10,4), lvl = gnum("g-lvl",1,20,4), diff = +$("g-diff").value;
    return {names:DIFF, pcs, lvl, diff, max:gnum("g-max",1,20,6), type:$("g-type").value, theme:$("g-theme").checked, budget:BUDGET[lvl][diff]*pcs, all:BUDGET[lvl].map(x => x*pcs)};
  }
  function showBudget(){ const g = params();
    if (g.op){ $("g-budget").innerHTML = "NEX total do grupo <b>" + fmt(g.pcs * g.lvl) + "</b> · VD " + g.all.map((v, i) => OPDIFF[i].toLowerCase() + " <b>" + fmt(v) + "</b>").join(" · "); return; }
    $("g-budget").innerHTML = "Orçamento: baixa <b>" + fmt(g.all[0]) + "</b> · moderada <b>" + fmt(g.all[1]) + "</b> · alta <b>" + fmt(g.all[2]) + "</b> XP"; }
  const pick = a => a[Math.floor(Math.random()*a.length)];
  function generate(){
    const g = params();
    const pool = (g.op ? OPMON : MONSTERS).filter(m => m.xp <= g.budget && (!g.type || m.type === g.type));
    if (!pool.length){ toast("Nenhum monstro desse tipo cabe no orçamento."); return null; }
    let best = null, bestScore = Infinity;
    for (let n = 0; n < 300; n++){
      const big = pool.filter(m => m.xp >= g.budget * .25);
      const lead = pick(big.length ? big : pool);
      const sub = g.theme ? pool.filter(m => m.type === lead.type) : pool;
      const got = new Map([[lead.name, {m:lead, q:1}]]);
      let total = lead.xp, count = 1;
      const horde = Math.random() < .4;
      while (count < g.max){
        const room = g.budget - total;
        let cand = horde && lead.xp <= room ? [lead] : sub.filter(m => m.xp <= room && m.xp <= lead.xp);
        if (!cand.length) break;
        const m = pick(cand), e = got.get(m.name);
        if (e) e.q++; else got.set(m.name, {m, q:1});
        total += m.xp; count++;
        if (total >= g.budget * .9 && Math.random() < .5) break;
      }
      const score = Math.abs(g.budget * .95 - total);
      if (score < bestScore){ bestScore = score; best = {items:[...got.values()], total}; }
      if (total >= g.budget * .85) break;
    }
    best.items.sort((a,b) => b.m.xp - a.m.xp); best.g = g; return best;
  }
  let last = null;
  function showGen(){
    const {items, total, g} = last;
    $("g-list").innerHTML = items.map(({m,q}) => '<div class="l"><span><b>' + q + '× ' + esc(m.name) + '</b><br><small>' + (g.op ? 'VD ' + m.cr + ' · ' + OPTYPES[m.type] + ' · Defesa ' + (m.ac || "—") : 'ND ' + m.cr + ' · ' + TYPES[m.type] + ' · CA ' + m.ac) + ' · ' + m.hp + ' PV</small></span><span class="xp">' + fmt(m.xp*q) + '</span></div>').join("");
    let lv = -1; g.all.forEach((v,i) => { if (total >= v) lv = i; });
    const N = g.names, top = N.length - 1;
    const real = lv < 0 ? "abaixo de " + N[0].toLowerCase() : N[lv].toLowerCase();
    const nxt = lv < top ? " (" + N[lv+1].toLowerCase() + " a partir de " + fmt(g.all[lv+1]) + ")" : "";
    $("g-xp").textContent = fmt(total) + " / " + fmt(g.budget) + (g.op ? " VD" : " XP") + " · " + real + nxt;
    $("g-out").hidden = false;
  }
  const DNOTE = $("stat-note").textContent;
  function setSys(){
    const op = isOP(), T = op ? OPTYPES : TYPES, N = op ? OPDIFF : DIFF;
    $("g-type").innerHTML = '<option value="">Qualquer</option>' + Object.entries(T).sort((a,b) => a[1].localeCompare(b[1])).map(([k,v]) => '<option value="'+k+'">'+v+'</option>').join("");
    $("g-diff").innerHTML = N.map((n, i) => '<option value="' + i + '"' + (i === 1 ? " selected" : "") + '>' + n + (op ? " (×" + String(OPMULT[i]).replace(".", ",") + ")" : "") + '</option>').join("");
    $("g-pcs-l").textContent = op ? "Agentes" : "PJs";
    $("g-lvl-l").textContent = op ? "NEX %" : "Nível";
    const L = $("g-lvl"); if (op){ L.min = 5; L.max = 99; L.step = 5; if (+L.value < 5 || +L.value === 4) L.value = 10; } else { L.min = 1; L.max = 20; L.step = 1; if (+L.value > 20) L.value = 4; }
    $("g-type").parentNode.firstChild.textContent = op ? "Elemento" : "Tipo";
    $("g-theme").parentNode.lastChild.textContent = op ? " Todos do mesmo elemento" : " Todos do mesmo tipo";
    $("stat-note").textContent = op ? "Regra do livro: VD total das ameaças contra o NEX total do grupo. Igual é médio, metade é fácil, uma vez e meia é difícil; o dobro só para grupos experientes. VD, Defesa e PV do Ordem Paranormal RPG, cap. 7." : DNOTE;
    $("g-out").hidden = true; last = null;
    S.sys = $("g-sys").value; save(); showBudget();
  }
  $("g-sys").value = S.sys === "op" ? "op" : "dnd";
  $("g-sys").addEventListener("change", setSys);
  setSys();
  ["g-pcs","g-lvl","g-diff","g-max","g-type"].forEach(id => $(id).addEventListener("change", showBudget));
  showBudget();
  $("btn-gen").onclick = $("g-again").onclick = () => { const r = generate(); if (r){ last = r; showGen(); } };
  const genRows = () => last.items.map(({m,q}) => [m.name, m.ac, m.hp, q]);
  $("g-fight").onclick = () => { if (!last) return; genRows().forEach(x => add(x[0], x[1], x[2], x[3])); render(); };
  $("g-save").onclick = () => {
    if (!last) return;
    const label = "Sorteado (" + last.g.names[last.g.diff].toLowerCase() + (last.g.op ? ", NEX " + last.g.lvl + "%, " + last.g.pcs + " agentes)" : ", nível " + last.g.lvl + ")");
    S.custom.push({label, m:genRows()}); toast("Salvo em Seus encontros."); render();
  };

  render();
})();
