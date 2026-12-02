/* Bandeja de dados: painel fixo, rolagens com vantagem/desvantagem e histórico */
(function(){
  const KEY = "escudo-dados-v1";
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const die = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); };
  let log = [];
  try { log = JSON.parse(localStorage.getItem(KEY)) || []; } catch(e){ log = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(log.slice(0, 40))); } catch(e){} };
  /* um ícone (contorno) para cada dado */
  const ICONE_DADO = n => '<svg class="d20i" viewBox="0 0 24 24" aria-hidden="true">' + ({
    4:'<path d="M12 2.5L21.5 20h-19z"/><path d="M12 2.5V14.5M12 14.5L2.5 20M12 14.5L21.5 20"/>',
    6:'<path d="M12 2.5l8.5 4.5v10L12 21.5 3.5 17V7z"/><path d="M3.5 7L12 11.5 20.5 7M12 11.5v10"/>',
    8:'<path d="M12 2l8 10-8 10-8-10z"/><path d="M4 12h16M12 2l-3.5 10L12 22l3.5-10z"/>',
    10:'<path d="M12 2l8.5 8.2L12 22 3.5 10.2z"/><path d="M12 2L8 11.5 12 14l4-2.5zM3.5 10.2L8 11.5M20.5 10.2L16 11.5M12 14v8"/>',
    12:'<path d="M12 2l9.5 6.9-3.6 11.1H6.1L2.5 8.9z"/><path d="M12 6.5l4.3 3.1-1.6 5H9.3l-1.6-5z"/><path d="M12 2v4.5M21.5 8.9l-5.2.7M17.9 20l-3.2-5.4M6.1 20l3.2-5.4M2.5 8.9l5.2.7"/>',
    20:'<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/><path d="M12 7.2l4.4 7.4H7.6z"/><path d="M12 2v5.2M3.3 7l4.3 7.6M20.7 7l-4.3 7.6M7.6 14.6L12 22l4.4-7.4"/>',
    100:'<path d="M8 3l6 5.8L8 18 2 8.8z"/><path d="M8 3L5.3 9.6 8 11.4l2.7-1.8zM8 11.4V18"/><path d="M16 6l6 5.8L16 21l-6-9.2z"/><path d="M16 6l-2.7 6.6 2.7 1.8 2.7-1.8zM16 14.4V21"/>'
  }[n] || '') + '</svg>';

  const el = document.createElement("div");
  el.innerHTML =
    '<button type="button" class="dz-tog" id="dz-tog" aria-expanded="false" aria-controls="dz">🎲 Dados</button>' +
    '<aside class="dz" id="dz" hidden aria-label="Rolagem de dados">' +
      '<div class="dz-top"><b>Dados</b><button type="button" class="x" id="dz-close" aria-label="Fechar">×</button></div>' +
      '<div class="dz-mode" role="radiogroup" aria-label="Vantagem ou desvantagem">' +
        '<label><input type="radio" name="dzm" value="dis"> Desvantagem</label>' +
        '<label><input type="radio" name="dzm" value="" checked> Normal</label>' +
        '<label><input type="radio" name="dzm" value="adv"> Vantagem</label></div>' +
      '<div class="dz-dice">' + [4,6,8,10,12,20,100].map(n => '<button type="button" data-dz="1d' + n + '">' + ICONE_DADO(n) + ' ' + 'd' + n + '</button>').join("") + '</div>' +
      '<button type="button" class="dz-dual" id="dz-dual">Dados de Dualidade (2d12)</button>' +
      '<form class="dz-free" id="dz-free"><input id="dz-expr" placeholder="2d6+3, 1d20+5, 4d6…" autocomplete="off" aria-label="Expressão de dados"><button type="submit" class="go">Rolar</button></form>' +
      '<p class="dz-hint">Na ficha, clique em qualquer número (perícia, salvaguarda, ataque, dano, iniciativa) para rolar.</p>' +
      '<ol class="dz-log" id="dz-log" aria-live="polite"></ol>' +
      '<div class="dz-foot"><button type="button" id="dz-clear">Limpar histórico</button></div>' +
    '</aside>';
  document.body.appendChild(el);
  const $ = id => document.getElementById(id);
  const panel = $("dz"), tog = $("dz-tog");
  const open = v => { panel.hidden = !v; tog.setAttribute("aria-expanded", String(v)); };
  tog.onclick = () => open(panel.hidden);
  $("dz-dual").onclick = () => dualidade();
  $("dz-close").onclick = () => open(false);
  $("dz-clear").onclick = () => { log = []; save(); draw(); };

  /* "2d6+1d4-1" -> {total, detail} ; crit dobra a quantidade de dados */
  function evalExpr(expr, crit){
    const k0 = crit === true ? 2 : (+crit || 1);
    const s = String(expr).replace(/\s+/g, "").replace(/−/g, "-").toLowerCase();
    if (!/^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(s)) return null;
    let total = 0; const parts = [];
    s.replace(/([+-]?)(\d*d\d+|\d+)/g, (m, sign, t) => {
      const k = sign === "-" ? -1 : 1;
      if (t.includes("d")){
        let [n, f] = t.split("d").map(Number); n = (n || 1) * k0;
        if (n > 100 || f < 1 || f > 1000) return m;
        const r = Array.from({length:n}, () => die(f)); const v = r.reduce((a,b) => a+b, 0);
        total += k * v; parts.push((k < 0 ? "− " : parts.length ? "+ " : "") + n + "d" + f + " [" + r.join(", ") + "]");
      } else { const v = +t; total += k * v; parts.push((k < 0 ? "− " : "+ ") + v); }
      return m;
    });
    return {total, detail: parts.join(" ")};
  }

  function push(entry){ log.unshift(entry); log = log.slice(0, 40); save(); draw(); open(true); }

  /* rolagem de d20 + bônus, com o modo do painel; dmg opcional rola junto (dobrado no 20) */
  function d20(label, bonus, dmg){
    const mode = (document.querySelector('input[name="dzm"]:checked') || {}).value || "";
    const a = die(20), b = mode ? die(20) : null;
    const kept = mode === "adv" ? Math.max(a, b) : mode === "dis" ? Math.min(a, b) : a;
    const entry = {label, total: kept + bonus, nat: kept,
      detail: "d20 " + (mode ? "[" + a + ", " + b + "] " + (mode === "adv" ? "vantagem" : "desvantagem") : "[" + a + "]") + " " + (bonus < 0 ? "− " + Math.abs(bonus) : "+ " + bonus),
      t: Date.now()};
    if (dmg){ const r = evalExpr(dmg.expr, kept === 20); if (r) entry.dmg = {total: r.total, detail: r.detail, type: dmg.type || ""}; }
    push(entry);
    const n = document.querySelector('input[name="dzm"][value=""]'); if (n) n.checked = true; // volta ao normal
  }
  /* Ordem Paranormal: n d20, fica o maior (com 0 ou menos, 2d20 e fica o menor); vantagem/desvantagem do painel = ±1d20 */
  function pool(label, n, bonus, dmg){
    const mode = (document.querySelector('input[name="dzm"]:checked') || {}).value || "";
    let k = n + (mode === "adv" ? 1 : mode === "dis" ? -1 : 0), worst = false;
    if (k < 1){ worst = true; k = 2 - k; }
    const r = Array.from({length:k}, () => die(20)), kept = worst ? Math.min(...r) : Math.max(...r);
    const margin = dmg && dmg.margin || 20, crit = kept >= margin;
    const entry = {label, total: kept + bonus, nat: kept === 1 ? 1 : (dmg ? crit : kept === 20) ? 20 : kept, op: true, t: Date.now(),
      detail: k + "d20 [" + r.join(", ") + "] " + (worst ? "fica o menor" : "fica o maior") + " " + (bonus < 0 ? "− " + Math.abs(bonus) : "+ " + bonus)};
    if (dmg){ const x = evalExpr(dmg.expr, crit ? (dmg.mult || 2) : 1); if (x) entry.dmg = {total: x.total, detail: x.detail, type: dmg.type || "", crit, mult: dmg.mult || 2}; }
    push(entry);
    const nn = document.querySelector('input[name="dzm"][value=""]'); if (nn) nn.checked = true;
  }
  function roll(label, expr, type){
    const r = evalExpr(expr); if (!r) return false;
    const m = /^1?d20$/i.test(String(expr).trim());
    push({label, total: r.total, detail: r.detail + (type ? " " + type : ""), nat: m ? r.total : null, t: Date.now()});
    return true;
  }

  function draw(){
    $("dz-log").innerHTML = log.map(e => {
      const cls = e.cls !== undefined ? e.cls : e.nat === 20 ? " c20" : e.nat === 1 ? " c1" : "";
      return '<li class="dz-e' + cls + '"><div class="dz-h"><span>' + esc(e.label) + '</span><b>' + e.total + '</b></div>' +
        '<small>' + esc(e.detail) + (e.tag ? ' · <em>' + esc(e.tag) + '</em>' : "") + (e.nat === 20 ? (e.op && e.dmg ? ' · <em>crítico</em>' : ' · <em>20 natural</em>') : e.nat === 1 ? ' · <em>1 natural</em>' : '') + '</small>' +
        (e.dmg ? '<div class="dz-h dz-d"><span>Dano' + (e.op || e.dmg.crit && (e.nat !== 20 || e.dmg.mult !== 2) ? (e.dmg.crit ? ' (crítico, dados ×' + e.dmg.mult + ')' : '') : e.nat === 20 ? ' (crítico, dados dobrados)' : '') + '</span><b>' + e.dmg.total + '</b></div><small>' + esc(e.dmg.detail + (e.dmg.type ? " " + e.dmg.type : "")) + '</small>' : '') +
        '</li>';
    }).join("") || '<li class="dz-empty">Nenhuma rolagem ainda.</li>';
  }

  panel.addEventListener("click", e => { const b = e.target.closest("[data-dz]"); if (!b) return;
    const ex = b.dataset.dz;
    if (ex === "1d20") d20("d20", 0); else roll(ex.slice(1), ex); });
  $("dz-free").onsubmit = e => { e.preventDefault(); const v = $("dz-expr").value.trim(); if (!v) return;
    const m = v.replace(/\s+/g, "").replace(/−/g, "-").match(/^1?d20([+-]\d+)?$/i);
    if (m) d20(v, +(m[1] || 0)); else if (!roll(v, v)) { $("dz-expr").setCustomValidity("Use algo como 2d6+3"); $("dz-expr").reportValidity(); setTimeout(() => $("dz-expr").setCustomValidity(""), 1500); } };
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) open(false); });

  /* rolagem feita por outro módulo (Daggerheart): {label, total, detail, cls, tag} */
  const registra = e => push(Object.assign({t: Date.now(), nat: null}, e));
  /* Dados de Dualidade soltos, com o modo do painel como vantagem ou desvantagem */
  function dualidade(){
    const D = window.ESCUDO && ESCUDO.dadosDH; if (!D) return;
    const el = document.querySelector('input[name="dzm"]:checked'), mode = el ? el.value : "";
    D.mostra("Dados de Dualidade", D.dualidade({vant: mode === "adv" ? 1 : mode === "dis" ? -1 : 0}));
    const n = document.querySelector('input[name="dzm"][value=""]'); if (n) n.checked = true;
  }
  window.Dados = {d20, roll, pool, registra};
  draw();
})();
