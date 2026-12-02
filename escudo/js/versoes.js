/* Histórico de versões: a cada minuto (e ao sair da página) guarda no IndexedDB uma cópia do que mudou
   (fichas, anotações, combate, itens, criaturas, campanhas, mesa, biblioteca própria, configurações).
   Fica até 25 versões de cada parte, por 60 dias. A tela fica em Configurações. Sem IndexedDB, nada acontece. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  if (typeof indexedDB === "undefined") return;
  const DB = "escudo-versoes", ST = "v", MAX = 25, DIAS = 60;
  const FORA = /^escudo-(bib-hist|bib-filtro|dados-v1)$/;
  const segue = k => /^(escudo-|vigilia-|forja-)/.test(k) && !FORA.test(k);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let dbp = null;
  const abre = () => dbp || (dbp = new Promise((ok, no) => { const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => { const s = r.result.createObjectStore(ST, {keyPath:"id", autoIncrement:true}); s.createIndex("k", "k"); };
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const tx = (modo, f) => abre().then(db => new Promise((ok, no) => { const t = db.transaction(ST, modo), s = t.objectStore(ST); const res = f(s); t.oncomplete = () => ok(res && res.result !== undefined ? res.result : res); t.onerror = () => no(t.error); }));
  const todas = () => abre().then(db => new Promise((ok, no) => { const r = db.transaction(ST).objectStore(ST).getAll(); r.onsuccess = () => ok(r.result || []); r.onerror = () => no(r.error); }));
  const ultimo = {};   // chave -> último texto guardado
  let iniciado = null;
  function inicia(){ return iniciado || (iniciado = todas().then(V => { V.sort((a, b) => a.t - b.t).forEach(v => ultimo[v.k] = v.val); }).catch(() => {})); }
  async function guarda(motivo){
    await inicia();
    const novos = [];
    try { for (let i = 0; i < localStorage.length; i++){ const k = localStorage.key(i); if (!segue(k)) continue; const v = localStorage.getItem(k); if (v != null && v !== ultimo[k]) novos.push({k, t:Date.now(), val:v, motivo:motivo || ""}); } } catch(e){ return 0; }
    if (!novos.length) return 0;
    try {
      await tx("readwrite", s => novos.forEach(n => s.add(n)));
      novos.forEach(n => ultimo[n.k] = n.val);
      await poda();
    } catch(e){ return 0; }
    return novos.length;
  }
  async function poda(){
    const V = await todas(), limite = Date.now() - DIAS * 864e5, porK = {};
    V.forEach(v => (porK[v.k] = porK[v.k] || []).push(v));
    const sai = [];
    Object.values(porK).forEach(L => { L.sort((a, b) => b.t - a.t); L.forEach((v, i) => { if (i > 0 && (i >= MAX || v.t < limite)) sai.push(v.id); }); });
    if (sai.length) await tx("readwrite", s => sai.forEach(id => s.delete(id)));
  }
  const camps = () => ESCUDO.campanha ? ESCUDO.campanha.lista() : [];
  function rotulo(k){
    const [b, c] = k.split("@"), cn = c ? (camps().find(x => x.id === c) || {name:"campanha apagada"}).name : (camps().find(x => x.id === "padrao") || {}).name;
    const N = {"escudo-fichas-v1":"Fichas", "escudo-notas-v1":"Anotações", "vigilia-inimigos-v2":"Combate e encontros", "forja-itens-v1":"Itens mágicos", "escudo-criaturas-v1":"Monstros e NPCs",
      "escudo-campanhas-v1":"Campanhas", "escudo-mesa-v1":"Mesa virtual", "escudo-bib-meu-v1":"Biblioteca própria", "escudo-bib-fav":"Favoritos da biblioteca", "escudo-config-v1":"Perfil e configurações", "escudo-bau-v1":"Baú do grupo", "escudo-dh-combate-v1":"Combate de Daggerheart", "escudo-dh-proprios-v1":"Adversários e ambientes (Daggerheart)"}[b] || b;
    return N + (/^(escudo-notas-v1|vigilia-inimigos-v2|escudo-mesa-v1|escudo-bau-v1|escudo-dh-combate-v1)$/.test(b) && cn ? " · " + cn : "");
  }
  function resumo(k, val){
    let o; try { o = JSON.parse(val); } catch(e){ return ""; }
    const b = k.split("@")[0], nomes = (L, f) => L.slice(0, 4).map(f).filter(Boolean).join(", ") + (L.length > 4 ? "…" : "");
    if (b === "escudo-fichas-v1" && o && o.chars) return o.chars.length + " ficha(s): " + nomes(o.chars, c => c.name);
    if (b === "escudo-notas-v1" && o && o.notes) return o.notes.length + " nota(s)";
    if (b === "forja-itens-v1" && Array.isArray(o)) return o.length + " item(ns): " + nomes(o, i => i.name);
    if (b === "escudo-criaturas-v1" && o && o.list) return o.list.length + " criatura(s): " + nomes(o.list, m => m.n);
    if (b === "vigilia-inimigos-v2" && o) return (o.list || []).length + " na luta, " + (o.custom || []).length + " encontro(s) salvo(s)";
    if (b === "escudo-campanhas-v1" && o && o.list) return o.list.length + " campanha(s): " + nomes(o.list, c => c.name);
    if (b === "escudo-dh-combate-v1" && o) return (o.lista || []).length + " na luta, " + (o.encontros || []).length + " encontro(s) salvo(s), Medo " + (o.medo || 0);
    if (b === "escudo-dh-proprios-v1" && o) return (o.adv || []).length + " adversário(s), " + (o.amb || []).length + " ambiente(s)";
    if (b === "escudo-mesa-v1" && o && o.cenas) return o.cenas.length + " cena(s)";
    return "";
  }
  async function tela(box){
    if (!box) return;
    box.innerHTML = '<h2>Histórico de versões</h2><p class="note">Carregando…</p>';
    let V = [];
    try { await guarda("ao abrir as configurações"); V = await todas(); } catch(e){ box.innerHTML = '<h2>Histórico de versões</h2><p class="note">O navegador não deixou abrir o histórico (IndexedDB bloqueado).</p>'; return; }
    const porK = {}; V.forEach(v => (porK[v.k] = porK[v.k] || []).push(v));
    const ks = Object.keys(porK).sort((a, b) => rotulo(a).localeCompare(rotulo(b), "pt"));
    box.innerHTML = '<h2>Histórico de versões</h2><p>Uma cópia do que mudou é guardada a cada minuto neste navegador (até ' + MAX + ' versões de cada parte, por ' + DIAS + ' dias). Restaurar troca só aquela parte; o estado de agora vira uma versão antes.</p>' +
      (ks.length ? ks.map(k => { const L = porK[k].sort((a, b) => b.t - a.t);
        return '<details class="vs"><summary><b>' + esc(rotulo(k)) + '</b> <small>' + L.length + ' versão(ões) · última ' + new Date(L[0].t).toLocaleString("pt-BR") + '</small></summary><ul>' +
          L.map((v, i) => '<li><span><time>' + new Date(v.t).toLocaleString("pt-BR") + '</time>' + (i === 0 ? ' <em>(igual ao atual)</em>' : "") + '<small>' + esc(resumo(k, v.val)) + (v.motivo ? " · " + esc(v.motivo) : "") + ' · ' + Math.max(1, Math.round(v.val.length / 1024)) + ' KB</small></span>' +
            (i === 0 ? "" : '<button type="button" data-vs="' + v.id + '">Restaurar</button>') + '</li>').join("") + '</ul></details>'; }).join("")
      : '<p class="note">Nenhuma versão ainda.</p>') + '<div class="msg" id="vs-msg" role="status"></div>';
    box.onclick = async e => {
      const b = e.target.closest("[data-vs]"); if (!b) return;
      if (!b.dataset.sim){ b.dataset.sim = "1"; b.textContent = "Confirmar restauração"; return; }
      const v = V.find(x => x.id === +b.dataset.vs); if (!v) return;
      await guarda("antes de restaurar");
      try { localStorage.setItem(v.k, v.val); } catch(err){ box.querySelector("#vs-msg").textContent = "Não coube no navegador."; return; }
      location.reload();
    };
  }
  ESCUDO.versoes = {agora: guarda, tela, todas};
  if (!/jsdom/i.test(navigator.userAgent)){
    setTimeout(() => guarda("ao abrir"), 4000);
    setInterval(() => guarda(""), 60000);
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") guarda(""); });
  }
})();
