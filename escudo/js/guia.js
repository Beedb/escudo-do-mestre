/* Aba "Guia" (SÓ NO PC): sistemas do Guia de Xyleff (herbalismo, armas, materiais, críticos, talentos, bombas...), com busca. */
(function(){
  const G = ESCUDO.data && ESCUDO.data.xyleffGuia;
  if (!G) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const XS = (ESCUDO.data.xyleff || {}).sist;
  const d = n => 1 + Math.floor(Math.random() * n);
  /* ferramentas com os dados do guia: críticos brutais, ramos, bombas e materiais */
  const CORES = [["Amarelo","🟡"],["Verde","🟢"],["Laranja","🟠"],["Roxo","🟣"],["Vermelho","🔴"],["Azul","🔵"],["Branco","⚪"],["Preto","⚫"]];
  let estoque = {};
  try { estoque = JSON.parse(localStorage.getItem("escudo-ramos") || "{}"); } catch (e) {}
  const salva = () => { try { localStorage.setItem("escudo-ramos", JSON.stringify(estoque)); } catch (e) {} };
  const num = c => +estoque[c] || 0;
  function pode(r){
    const k = Object.entries(r.cores);
    if (k.length && !k.every(([c, n]) => num(c) >= n)) return false;
    if (!r.livre) return true;
    const n = +((r.ingTxt.match(/(\d+)\s+ramos?/) || [])[1] || 1), vals = CORES.map(c => num(c[0]));
    if (/diferentes/.test(r.ingTxt)) return vals.filter(v => v > 0).length >= n;
    if (/mesma cor/.test(r.ingTxt)) return vals.some(v => v >= n);
    return vals.reduce((s, v) => s + v, 0) >= n;
  }
  function pintaRec(){
    const el = document.getElementById("gd-rec"); if (!el) return;
    el.innerHTML = '<table class="gd-t" style="border-collapse:collapse;font-size:.85rem"><tbody>' + XS.receitas.map((r, i) => {
      const ok = pode(r);
      return '<tr style="opacity:' + (ok ? 1 : .55) + '"><td style="padding:4px 8px;border-top:1px solid var(--rule,#444);vertical-align:top"><b>' + esc(r.n) + '</b> <span class="note">(' + esc(r.preco) + ')</span><br>' + esc(r.ingTxt) + '<br><span class="note">' + esc(r.ef) + '</span></td>' +
        '<td style="padding:4px 8px;border-top:1px solid var(--rule,#444);vertical-align:top;white-space:nowrap">' + (ok ? '✔ ' : '') + (ok && Object.keys(r.cores).length ? '<button type="button" data-fazer="' + i + '">Fazer</button>' : "") + '</td></tr>';
    }).join("") + '</tbody></table>';
  }
  function ferramentas(){
    if (!XS) return "";
    const tab = (cab, linhas) => '<div style="overflow-x:auto"><table class="gd-t" style="border-collapse:collapse;font-size:.85rem"><thead><tr>' + cab.map(c => '<th style="text-align:left;padding:3px 8px">' + esc(c) + '</th>').join("") + '</tr></thead><tbody>' +
      linhas.map(l => '<tr>' + l.map(c => '<td style="padding:3px 8px;border-top:1px solid var(--rule,#444);vertical-align:top">' + esc(c) + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
    const crit = '<details class="howto" open><summary>Crítico bruto: rolar na tabela</summary><div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><select id="gd-ct">' +
      Object.keys(XS.crit).map(t => '<option>' + esc(t) + '</option>').join("") + '</select><button type="button" id="gd-cr">Rolar d20</button></div><div id="gd-cres" class="note"></div>' +
      '<p class="note">Tirando 20 na tabela, você escolhe qualquer resultado e rola de novo para somar; três 20 seguidos deixam o alvo com 0 PV.</p></details>';
    const ramos = '<details class="howto"><summary>Ramos de ervas: forragear e tabela</summary><div style="margin:8px 0"><button type="button" id="gd-fr">Forragear (1d20)</button> <span id="gd-frres" class="note"></span></div>' +
      tab(["Cor", "d20", "Preço", "Descrição"], XS.ramos.map(r => [r.cor + " " + r.ic, r.dado, r.preco, r.desc])) + '</details>';
    const dn = d => d ? d.dado + " " + d.tipo : "—";
    const bombas = '<details class="howto"><summary>Bombas (' + XS.bombas.length + ')</summary><div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><select id="gd-bm">' + XS.bombas.map((b, i) => '<option value="' + i + '">' + esc(b.n) + '</option>').join("") + '</select><button type="button" id="gd-bd">Rolar dano</button> <span id="gd-bres" class="note"></span></div>' +
      tab(["Bomba", "Preço", "CD fabr.", "Raio", "Resistência", "Dano", "Bombinha (dano)", "Receita"], XS.bombas.map(b => [b.n, b.preco, b.cd, b.raio, b.teste || "—", dn(b.dano), dn(b.danoBombinha), b.receita])) +
      '<p class="note">CD do teste da bomba: 8 + modificador de Destreza. Escolha uma bomba para ver o efeito.</p><div id="gd-bef" class="note"></div></details>';
    const propsT = '<details class="howto"><summary>Propriedades de armas (' + XS.props.length + ')</summary>' + tab(["Propriedade", "Regra"], XS.props.map(p => [p.n, p.txt])) + '</details>' +
      '<details class="howto"><summary>Maestrias (' + XS.maestrias.length + ')</summary>' + tab(["Maestria", "Regra"], XS.maestrias.map(p => [p.n, p.txt])) + '</details>';
    const seqT = '<details class="howto"><summary>Características iniciais: sequelas e traços (' + XS.seq.length + ')</summary>' + tab(["Nome", "Descrição", "Malefício", "Benefício"], XS.seq.map(s => [s.n, s.desc, s.mal || "—", s.ben || "—"])) + '</details>';
    const mats = '<details class="howto"><summary>Materiais (' + XS.mats.length + ')</summary>' +
      tab(["Grupo", "Tier", "Material", "Custo", "Dureza", "Mod.", "Descrição"], XS.mats.map(m => [m.g, m.tier, m.n, m.custo, m.dureza, m.mod, m.desc])) + '</details>';
    const rec = '<details class="howto"><summary>Receitas herbáceas (' + XS.receitas.length + ')</summary><p class="note">Anote os ramos que você tem; as receitas que dá para fazer ficam marcadas. “Fazer” gasta os ramos.</p>' +
      '<div id="gd-inv" style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0">' + CORES.map(c => '<label>' + esc(c[0]) + ' ' + c[1] + ' <input type="number" min="0" data-cor="' + c[0] + '" style="width:4.2em"></label>').join("") + '</div><div id="gd-rec"></div></details>';
    const cats = [...new Set(XS.regras.map(r => r.cat))];
    const regrasT = cats.map(cat => '<details class="howto"><summary>' + esc(cat) + ' (' + XS.regras.filter(r => r.cat === cat).length + ')</summary>' +
      XS.regras.filter(r => r.cat === cat).map(r => '<details><summary><b>' + esc(r.n) + '</b></summary><p>' + esc(r.txt) + '</p></details>').join("") + '</details>').join("");
    const mm = XS.mats.map(m => ({n: m.n, f: parseFloat(String(m.custo).replace(",", "."))})).filter(m => m.f > 0);
    const modsT = '<details class="howto"><summary>Modificações de armas e equipamentos (' + XS.mods.length + ')</summary>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0;align-items:center"><label>Preço base (po) <input id="gd-mb" type="number" value="30" style="width:80px"></label>' +
      '<label>Material <select id="gd-mm"><option value="1">Sem material (×1)</option>' + mm.map(m => '<option value="' + m.f + '">' + esc(m.n) + ' (×' + m.f + ')</option>').join("") + '</select></label>' +
      '<select id="gd-ms" multiple size="6" style="min-width:220px">' + XS.mods.map((m, i) => '<option value="' + i + '">' + esc(m.n) + ' (' + esc(m.custo) + ')</option>').join("") + '</select>' +
      '<div id="gd-mr" class="note"></div></div>' +
      tab(["Modificação", "Custo", "Compatível", "Efeito"], XS.mods.map(m => [m.n, m.custo, m.compat, m.efeito])) + '</details>';
    return '<h3 style="margin:14px 0 4px">Ferramentas</h3>' + crit + ramos + rec + bombas + propsT + regrasT + modsT + seqT + mats;
  }
  const nav = document.querySelector(".tabs");
  const main = document.createElement("main");
  main.id = "view-guia"; main.hidden = true;
  main.innerHTML = '<section class="panel" style="max-width:900px;margin:0 auto;padding:12px 16px">' +
    '<h2>Guia de Xyleff</h2><p class="note">Ferramentas e texto dos sistemas do guia (conteúdo de fãs). Os verbetes também estão na <a href="#biblioteca" data-bib-xyl>Biblioteca</a>, no sistema Guia de Xyleff.</p>' +
    '<div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><select id="gd-sec" aria-label="Seção">' +
    '<option value="">Todas as seções (use a busca)</option>' + G.map(s => '<option value="' + s.id + '">' + esc(s.t) + ' (págs. ' + s.a + '–' + s.b + ')</option>').join("") +
    '</select><input type="search" id="gd-q" placeholder="Buscar: pólvora, adamante, bomba..." style="flex:1;min-width:200px"></div>' +
    ferramentas() + '<div id="gd-out"></div></section>';
  (document.getElementById("view-notas") || document.body).insertAdjacentElement("afterend", main);
  if (nav){ const a = document.createElement("a"); a.href = "#guia"; a.textContent = "Guia"; nav.appendChild(a); }
  ESCUDO.extraViews = Object.assign(ESCUDO.extraViews || {}, {guia: "view-guia"});
  const out = main.querySelector("#gd-out"), sel = main.querySelector("#gd-sec"), q = main.querySelector("#gd-q");
  function pinta(){
    const t = norm(q.value.trim()), id = sel.value;
    let h = "", n = 0;
    G.filter(s => !id || s.id === id).forEach(s => {
      let blocos = "";
      s.p.forEach(([pg, ...ps]) => {
        const keep = t ? ps.filter(x => norm(x).includes(t)) : ps;
        if (!keep.length) return;
        n += keep.length;
        const f = x => { const e = esc(x); return t ? e.replace(new RegExp("(" + t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>") : e; };
        blocos += '<h4 style="margin:12px 0 4px;color:var(--pencil)">pág. ' + pg + '</h4>' + keep.map(x => '<p style="margin:3px 0">' + (t ? f(x) : esc(x)) + '</p>').join("");
      });
      if (blocos) h += '<details class="howto"' + (t || id ? " open" : "") + '><summary>' + esc(s.t) + '</summary>' + blocos + '</details>';
    });
    out.innerHTML = h || '<p class="note">Nada encontrado.</p>';
    if (t && h) out.insertAdjacentHTML("afterbegin", '<p class="note">' + n + ' trechos.</p>');
  }
  if (XS){
    main.querySelector("#gd-cr").addEventListener("click", () => {
      const t = main.querySelector("#gd-ct").value, r = d(20), tb = XS.crit[t] || [], e = tb.find(x => r >= x.r[0] && r <= x.r[1]);
      main.querySelector("#gd-cres").innerHTML = '<b>d20: ' + r + '</b> — ' + (r === 20 ? 'Resultado 20: escolha qualquer efeito desta tabela e role de novo para somar.' : e ? '<b>' + esc(e.n) + '</b>: ' + esc(e.txt) : 'sem efeito na tabela');
    });
    main.querySelector("#gd-fr").addEventListener("click", () => {
      const r = d(20), x = XS.ramos.find(q => { const [a, b] = q.dado.split("-").map(Number); return r >= a && r <= (b || a); });
      main.querySelector("#gd-frres").innerHTML = '<b>d20: ' + r + '</b> — 2 ramos ' + (x ? esc(x.cor) + " " + x.ic : "?") + ' (sucesso em Natureza/Sobrevivência CD 14)';
    });
  }
  if (XS && XS.bombas){
    const mostra = () => { const b = XS.bombas[+main.querySelector("#gd-bm").value]; main.querySelector("#gd-bef").innerHTML = '<b>' + esc(b.n) + '</b>: ' + esc(b.efeito) + (b.bombinha ? '<br><b>Bombinha:</b> ' + esc(b.bombinha) : ""); };
    main.querySelector("#gd-bm").addEventListener("change", mostra); mostra();
    main.querySelector("#gd-bd").addEventListener("click", () => {
      const b = XS.bombas[+main.querySelector("#gd-bm").value];
      const rola = x => { if (!x) return null; const [n, f] = x.dado.split("d").map(Number); const v = Array.from({length: n}, () => d(f)); return v.reduce((s, y) => s + y, 0) + " (" + v.join("+") + ") " + x.tipo; };
      main.querySelector("#gd-bres").textContent = b.dano ? "Bomba: " + rola(b.dano) + " (metade se passar, quando o efeito disser) · Bombinha: " + (rola(b.danoBombinha) || "—") : "Esta bomba não causa dano em dados.";
    });
  }
  if (XS && XS.mods && main.querySelector("#gd-ms")){
    const calc = () => { const base = +main.querySelector("#gd-mb").value || 0, f = +main.querySelector("#gd-mm").value || 1;
      const sel = [...main.querySelector("#gd-ms").selectedOptions].map(o => XS.mods[+o.value]), soma = sel.reduce((s, m) => s + m.po, 0);
      main.querySelector("#gd-mr").innerHTML = 'Criar já modificada: (' + base + ' + ' + soma + ') × ' + f + ' = <b>' + (base + soma) * f + ' po</b><br>Modificar item já pronto: ' + soma + ' × ' + f + ' = <b>' + soma * f + ' po</b>'; };
    ["gd-mb", "gd-mm", "gd-ms"].forEach(i => main.querySelector("#" + i).addEventListener("input", calc)); calc();
  }
  if (XS && XS.receitas){
    main.querySelectorAll("#gd-inv input").forEach(i => { i.value = estoque[i.dataset.cor] || ""; i.addEventListener("input", () => { estoque[i.dataset.cor] = Math.max(0, +i.value || 0); salva(); pintaRec(); }); });
    main.querySelector("#gd-rec").addEventListener("click", e => {
      const b = e.target.closest("[data-fazer]"); if (!b) return;
      const r = XS.receitas[+b.dataset.fazer]; Object.entries(r.cores).forEach(([c, n]) => { estoque[c] = Math.max(0, num(c) - n); });
      salva(); main.querySelectorAll("#gd-inv input").forEach(i => { i.value = estoque[i.dataset.cor] || ""; }); pintaRec();
    });
    pintaRec();
  }
  sel.addEventListener("change", pinta); q.addEventListener("input", pinta); pinta();
  window.dispatchEvent(new Event("hashchange"));
})();
