/* Anotações da campanha: pastas, notas em Markdown, [[links]], #tags e callouts, como no Obsidian */
(function(){
  const KEY = ESCUDO.campanha ? ESCUDO.campanha.chave("escudo-notas-v1") : "escudo-notas-v1";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const SEED = () => {
    const now = Date.now();
    return {
      folders: ["Sessões", "NPCs", "Lugares", "Facções", "Ganchos e segredos", "Itens e tesouros", "Regras da mesa"],
      notes: [
        {id: uid(), folder: "", title: "Comece aqui", upd: now, body:
"Este é o caderno do mestre. Cada nota fica numa pasta, igual à sua pasta de RPG no Obsidian.\n\n" +
"## Como escrever\n\n- **Links entre notas:** escreva o nome entre colchetes duplos, como [[Modelo de sessão]]. Se a nota não existir, clique no link para criá-la.\n" +
"- **Tags:** escreva #npc ou #pendente em qualquer lugar. Clique numa tag para ver todas as notas com ela.\n" +
"- **Tarefas:** `- [ ] fazer algo` vira uma caixinha que você marca na leitura.\n" +
"- **Destaque:** ==texto marcado==, **negrito**, *itálico*.\n\n" +
"> [!tip] Callouts\n> Funcionam como no Obsidian: `> [!warning] Título` na primeira linha.\n\n" +
"## Trazer o que já existe\n\nUse **Importar pasta do Obsidian** e escolha a pasta RPG do vault. As pastas e notas `.md` entram com a mesma estrutura. Imagens não vêm junto; os `![[...]]` aparecem como marcadores."},
        {id: uid(), folder: "Sessões", title: "Modelo de sessão", upd: now - 1, body:
"---\ndata: \njogadores: \n---\n\n## Resumo da última sessão\n\n\n## Objetivo de hoje\n\n\n## Cenas\n\n1. \n\n## Encontros\n\n- [ ] \n\n## NPCs que aparecem\n\n- [[ ]]\n\n## Segredos e pistas\n\n- [ ] \n\n## O que aconteceu\n\n\n## Recompensas\n\n"}
      ],
      cur: null, mode: "split", open: {}
    };
  };
  let D;
  try { D = JSON.parse(localStorage.getItem(KEY)); } catch(e){ D = null; }
  if (!D || !Array.isArray(D.notes)) D = SEED();
  D.open = D.open || {}; D.folders = D.folders || [];
  if (!D.notes.find(n => n.id === D.cur)) D.cur = D.notes[0]?.id || null;

  let tt; const toast = m => { $("nv-toast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("nv-toast").textContent = "", 5000); };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); return true; } catch(e){ toast("O navegador não tem mais espaço para as anotações. Faça um backup e apague notas grandes."); return false; } };
  const cur = () => D.notes.find(n => n.id === D.cur);
  const byTitle = t => { const k = norm(String(t).split("#")[0].trim()); return D.notes.find(n => norm(n.title) === k); };
  const allFolders = () => { const s = new Set(D.folders); D.notes.forEach(n => { if (n.folder) { const p = n.folder.split("/"); p.forEach((_, i) => s.add(p.slice(0, i + 1).join("/"))); } }); D.folders.forEach(f => { const p = f.split("/"); p.forEach((_, i) => s.add(p.slice(0, i + 1).join("/"))); }); return [...s].sort((a, b) => a.localeCompare(b, "pt")); };

  /* ---------- Markdown ---------- */
  function inline(t){
    const codes = [];
    t = t.replace(/`([^`]+)`/g, (_, c) => { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    t = esc(t);
    t = t.replace(/!\[\[([^\]]+)\]\]/g, (_, n) => '<span class="emb">imagem: ' + n.split("|")[0] + '</span>');
    t = t.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, n, a) => { const hit = byTitle(n.replace(/&amp;/g, "&").replace(/&quot;/g, '"')); return '<a class="wl' + (hit ? "" : " miss") + '" data-wl="' + n + '" tabindex="0" role="link">' + (a || n) + '</a>'; });
    t = t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, (_, a, u) => '<a class="ext" href="' + u + '" target="_blank" rel="noopener noreferrer">' + a + '</a>');
    t = t.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/__([^_]+)__/g, "<strong>$1</strong>");
    t = t.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>").replace(/(^|\W)_([^_\n]+)_(?!\w)/g, "$1<em>$2</em>");
    t = t.replace(/~~([^~]+)~~/g, "<del>$1</del>").replace(/==([^=]+)==/g, "<mark>$1</mark>");
    t = t.replace(/(^|\s)#([\p{L}\p{N}_\-/]+)/gu, (_, s, g) => /^\d+$/.test(g) ? _ : s + '<button type="button" class="tag" data-tag="' + g + '">#' + g + '</button>');
    return t.replace(/\u0000(\d+)\u0000/g, (_, i) => "<code>" + esc(codes[+i]) + "</code>");
  }
  function md(src, nested){
    const L = String(src).replace(/\r/g, "").split("\n"); let i = 0, out = "";
    if (L[0] === "---"){ const end = L.indexOf("---", 1); if (end > 0){
      const rows = L.slice(1, end).filter(x => x.trim()).map(x => { const m = x.match(/^([^:]+):\s*(.*)$/); return m ? "<b>" + esc(m[1]) + "</b><span>" + inline(m[2].replace(/^"|"$/g, "")) + "</span>" : "<b></b><span>" + inline(x) + "</span>"; });
      if (rows.length) out += '<div class="fm">' + rows.join("") + "</div>"; i = end + 1; } }
    const para = []; const flush = () => { if (para.length){ out += "<p>" + para.map(inline).join("<br>") + "</p>"; para.length = 0; } };
    while (i < L.length){
      const l = L[i];
      if (/^```/.test(l)){ flush(); const buf = []; i++; while (i < L.length && !/^```/.test(L[i])) buf.push(L[i++]); i++; out += "<pre><code>" + esc(buf.join("\n")) + "</code></pre>"; continue; }
      let m;
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))){ flush(); const n = Math.min(4, m[1].length); out += "<h" + n + ">" + inline(m[2]) + "</h" + n + ">"; i++; continue; }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)){ flush(); out += "<hr>"; i++; continue; }
      if (/^>/.test(l)){ flush(); const buf = []; while (i < L.length && /^>/.test(L[i])) buf.push(L[i++].replace(/^>\s?/, ""));
        const c = buf[0].match(/^\[!(\w+)\][+-]?\s*(.*)$/);
        if (c){ const type = c[1].toLowerCase(); out += '<div class="co co-' + esc(type) + '"><div class="co-t">' + inline(c[2] || (type[0].toUpperCase() + type.slice(1))) + "</div>" + md(buf.slice(1).join("\n"), true) + "</div>"; }
        else out += "<blockquote>" + md(buf.join("\n"), true) + "</blockquote>";
        continue; }
      if (/^\|.*\|\s*$/.test(l) && i + 1 < L.length && /^\|[\s:|-]+\|\s*$/.test(L[i + 1])){ flush();
        const cells = r => r.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim());
        let h = "<div class=\"tw\"><table><thead><tr>" + cells(l).map(x => "<th>" + inline(x) + "</th>").join("") + "</tr></thead><tbody>"; i += 2;
        while (i < L.length && /^\|.*\|\s*$/.test(L[i])) h += "<tr>" + cells(L[i++]).map(x => "<td>" + inline(x) + "</td>").join("") + "</tr>";
        out += h + "</tbody></table></div>"; continue; }
      if (/^\s*([-*+]|\d+[.)])\s+/.test(l)){ flush();
        const ord = /^\s*\d/.test(l); let h = ord ? "<ol>" : "<ul>";
        while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])){
          const it = L[i].replace(/^\s*([-*+]|\d+[.)])\s+/, ""); const t = it.match(/^\[([ xX])\]\s?(.*)$/);
          if (t) h += '<li class="task' + (t[1] !== " " ? " done" : "") + '"><input type="checkbox" data-line="' + i + '"' + (t[1] !== " " ? " checked" : "") + (nested ? " disabled" : "") + ' aria-label="Concluir"><span>' + inline(t[2]) + "</span></li>";
          else h += "<li>" + inline(it) + "</li>";
          i++;
        }
        out += h + (ord ? "</ol>" : "</ul>"); continue; }
      if (!l.trim()){ flush(); i++; continue; }
      para.push(l); i++;
    }
    flush(); return out;
  }

  /* ---------- árvore ---------- */
  let Q = "";
  function tree(){
    const t = $("nv-tree");
    if (Q){
      const q = norm(Q), tag = Q.startsWith("#") ? Q.slice(1).toLowerCase() : null;
      const hits = D.notes.filter(n => tag ? new RegExp("(^|\\s)#" + tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}_\\-/])", "iu").test(n.body) : norm(n.title + "\n" + n.body).includes(q));
      t.innerHTML = hits.length ? hits.map(n => { let snip = "";
        if (!tag){ const b = norm(n.body), k = b.indexOf(q); if (k >= 0) snip = n.body.slice(Math.max(0, k - 30), k + 60).replace(/\s+/g, " "); }
        return '<button type="button" class="nv-n nv-hit" data-n="' + n.id + '" aria-current="' + (n.id === D.cur) + '">' + esc(n.title) + (n.folder ? ' <small>' + esc(n.folder) + '</small>' : "") + (snip ? "<small>…" + esc(snip) + "…</small>" : "") + "</button>"; }).join("")
        : '<p class="note">Nada encontrado.</p>';
      return;
    }
    const fs = allFolders();
    const kids = p => fs.filter(f => f.split("/").length === (p ? p.split("/").length + 1 : 1) && (!p || f.startsWith(p + "/")));
    const notesIn = p => D.notes.filter(n => (n.folder || "") === p).sort((a, b) => a.title.localeCompare(b.title, "pt"));
    const count = p => D.notes.filter(n => n.folder === p || (n.folder || "").startsWith(p + "/")).length;
    const branch = p => kids(p).map(f => '<details data-f="' + esc(f) + '"' + (D.open[f] ? " open" : "") + "><summary>" + esc(f.split("/").pop()) + "<small>" + count(f) + "</small></summary><div class=\"nv-kids\">" + branch(f) + leaves(f) + "</div></details>").join("");
    const leaves = p => notesIn(p).map(n => '<button type="button" class="nv-n" data-n="' + n.id + '" aria-current="' + (n.id === D.cur) + '">' + esc(n.title || "Sem título") + "</button>").join("");
    t.innerHTML = branch("") + leaves("");
  }

  /* ---------- nota aberta ---------- */
  function view(){
    const n = cur(), m = $("nv-main");
    if (!n){ m.innerHTML = '<div class="nv-empty">Nenhuma nota aberta. Crie uma com “+ Nota”.</div>'; return; }
    const fs = allFolders();
    const back = D.notes.filter(x => x.id !== n.id && new RegExp("\\[\\[" + n.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\||\\]|#)", "i").test(x.body));
    m.innerHTML =
      '<div class="nv-head"><input class="nv-title" id="nv-title" value="' + esc(n.title) + '" aria-label="Título da nota" placeholder="Título">' +
        '<div class="nv-mode" role="group" aria-label="Modo">' + [["edit", "Editar"], ["split", "Lado a lado"], ["read", "Ler"]].map(([k, t]) => '<button type="button" data-mode="' + k + '" aria-pressed="' + (D.mode === k) + '">' + t + "</button>").join("") + "</div></div>" +
      '<div class="nv-meta"><label>Pasta <select id="nv-folder"><option value="">(raiz)</option>' + fs.map(f => '<option' + (f === n.folder ? " selected" : "") + ">" + esc(f) + "</option>").join("") + "</select></label>" +
        "<span>Editada " + new Date(n.upd).toLocaleString("pt-BR", {dateStyle: "short", timeStyle: "short"}) + "</span></div>" +
      '<div class="nv-split' + (D.mode === "split" ? "" : " one") + '">' +
        (D.mode !== "read" ? '<textarea class="nv-ed" id="nv-ed" spellcheck="true" aria-label="Texto da nota em Markdown">' + esc(n.body) + "</textarea>" : "") +
        (D.mode !== "edit" ? '<div class="nv-md" id="nv-md">' + md(n.body) + "</div>" : "") + "</div>" +
      (back.length ? '<div class="nv-back"><b>Mencionada em</b>' + back.map(x => '<button type="button" data-n="' + x.id + '">' + esc(x.title) + "</button>").join("") + "</div>" : "") +
      '<div class="nv-foot"><button type="button" id="nv-copy">Copiar Markdown</button><button type="button" id="nv-dupe">Duplicar</button>' +
        '<span class="ask" id="nv-ask" hidden>Apagar esta nota de vez? <button type="button" id="nv-yes">Sim</button><button type="button" id="nv-no">Não</button></span>' +
        '<button type="button" id="nv-del" class="x" style="margin-left:auto">Apagar nota</button></div>';
  }
  const refresh = () => { tree(); view(); save(); };
  let rt;
  const live = () => { const n = cur(); const p = $("nv-md"); if (p) p.innerHTML = md(n.body); clearTimeout(rt); rt = setTimeout(() => { tree(); save(); }, 400); };

  function open(id){ D.cur = id; const n = cur(); if (n && n.folder){ const p = n.folder.split("/"); p.forEach((_, i) => D.open[p.slice(0, i + 1).join("/")] = true); } refresh(); }
  function newNote(title, folder){
    const n = {id: uid(), title: title || "Nova nota", folder: folder ?? (cur()?.folder || ""), body: "", upd: Date.now()};
    D.notes.push(n); open(n.id); const t = $("nv-title"); if (t && !title){ t.focus(); t.select(); }
    return n;
  }

  /* ---------- eventos ---------- */
  $("nv-tree").addEventListener("click", e => { const b = e.target.closest("[data-n]"); if (b) open(b.dataset.n); });
  $("nv-tree").addEventListener("toggle", e => { const d = e.target; if (d.dataset && d.dataset.f){ D.open[d.dataset.f] = d.open; save(); } }, true);
  $("nv-q").addEventListener("input", e => { Q = e.target.value.trim(); tree(); });
  $("nv-new").onclick = () => newNote();
  $("nv-newf").onclick = () => { $("nv-newf-box").hidden = !$("nv-newf-box").hidden; if (!$("nv-newf-box").hidden) $("nv-newf-name").focus(); };
  const mkFolder = () => { const f = $("nv-newf-name").value.trim().replace(/^\/+|\/+$/g, "").replace(/\/{2,}/g, "/"); if (!f) return;
    if (!D.folders.includes(f)) D.folders.push(f); D.open[f] = true; $("nv-newf-name").value = ""; $("nv-newf-box").hidden = true; refresh(); toast("Pasta “" + f + "” criada."); };
  $("nv-newf-ok").onclick = mkFolder;
  $("nv-newf-name").addEventListener("keydown", e => { if (e.key === "Enter") mkFolder(); });

  const main = $("nv-main");
  main.addEventListener("input", e => {
    const n = cur(); if (!n) return;
    if (e.target.id === "nv-ed"){ n.body = e.target.value; n.upd = Date.now(); live(); }
    if (e.target.id === "nv-title"){ const old = n.title, nw = e.target.value;
      n.title = nw; n.upd = Date.now(); clearTimeout(rt); rt = setTimeout(() => { tree(); save(); }, 300);
      main.dataset.oldTitle = main.dataset.oldTitle || old; }
  });
  main.addEventListener("change", e => {
    const n = cur(); if (!n) return;
    if (e.target.id === "nv-folder"){ n.folder = e.target.value; n.upd = Date.now(); open(n.id); }
    if (e.target.id === "nv-title" && main.dataset.oldTitle){ // renomear: atualiza [[links]] das outras notas
      const old = main.dataset.oldTitle, nw = n.title.trim(); delete main.dataset.oldTitle;
      if (old && nw && old !== nw){ const re = new RegExp("\\[\\[" + old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(\\||\\]|#)", "g"); let k = 0;
        D.notes.forEach(x => { if (x !== n && re.test(x.body)){ x.body = x.body.replace(re, "[[" + nw + "$1"); k++; } });
        if (k) toast("Links atualizados em " + k + " nota" + (k > 1 ? "s" : "") + "."); refresh(); }
    }
    if (e.target.matches('.nv-md input[type=checkbox][data-line]')){
      const L = n.body.split("\n"), i = +e.target.dataset.line;
      L[i] = L[i].replace(/\[([ xX])\]/, e.target.checked ? "[x]" : "[ ]"); n.body = L.join("\n"); n.upd = Date.now();
      const ed = $("nv-ed"); if (ed) ed.value = n.body; live(); save();
    }
  });
  const follow = a => { const t = a.dataset.wl.replace(/&amp;/g, "&"); const hit = byTitle(t); if (hit) open(hit.id); else { const nm = t.split("#")[0].trim(); if (nm) { newNote(nm); toast("Nota “" + nm + "” criada."); } } };
  main.addEventListener("click", e => {
    const a = e.target.closest("a.wl"); if (a){ e.preventDefault(); follow(a); return; }
    const tg = e.target.closest("[data-tag]"); if (tg){ $("nv-q").value = "#" + tg.dataset.tag; Q = $("nv-q").value; tree(); return; }
    const md_ = e.target.closest("[data-mode]"); if (md_){ D.mode = md_.dataset.mode; refresh(); return; }
    const bn = e.target.closest("button[data-n]"); if (bn){ open(bn.dataset.n); return; }
    const n = cur(); if (!n) return;
    if (e.target.id === "nv-copy") navigator.clipboard.writeText(n.body).then(() => toast("Markdown copiado. Cole numa nota do Obsidian."), () => toast("Não deu para copiar."));
    if (e.target.id === "nv-dupe"){ const c = {...n, id: uid(), title: n.title + " (cópia)", upd: Date.now()}; D.notes.push(c); open(c.id); }
    if (e.target.id === "nv-del") $("nv-ask").hidden = false;
    if (e.target.id === "nv-no") $("nv-ask").hidden = true;
    if (e.target.id === "nv-yes"){ D.notes = D.notes.filter(x => x.id !== n.id); D.cur = D.notes[0]?.id || null; refresh(); toast("Nota apagada."); }
  });
  main.addEventListener("keydown", e => { const a = e.target.closest("a.wl"); if (a && e.key === "Enter") follow(a);
    if (e.target.id === "nv-ed" && e.key === "Tab"){ e.preventDefault(); const t = e.target, s = t.selectionStart; t.setRangeText("  ", s, t.selectionEnd, "end"); t.dispatchEvent(new Event("input", {bubbles: true})); } });

  /* ---------- importar ---------- */
  async function importFiles(list, fromDir){
    const files = [...list].filter(f => /\.(md|markdown|txt)$/i.test(f.name));
    if (!files.length){ toast("Nenhum arquivo .md encontrado."); return; }
    let add = 0, upd = 0;
    for (const f of files){
      const rel = (fromDir && f.webkitRelativePath) ? f.webkitRelativePath.split("/").slice(1) : [f.name];
      if (rel.some(p => p.startsWith("."))) continue; // .obsidian, .trash
      const title = rel.pop().replace(/\.(md|markdown|txt)$/i, ""), folder = rel.join("/");
      const body = await f.text();
      const ex = D.notes.find(n => n.title === title && (n.folder || "") === folder);
      if (ex){ ex.body = body; ex.upd = f.lastModified || Date.now(); upd++; }
      else { D.notes.push({id: uid(), title, folder, body, upd: f.lastModified || Date.now()}); add++; }
      if (folder && !D.folders.includes(folder)) D.folders.push(folder);
    }
    const ok = save(); tree(); view();
    if (ok) toast(add + " nota" + (add !== 1 ? "s" : "") + " importada" + (add !== 1 ? "s" : "") + (upd ? ", " + upd + " atualizada" + (upd !== 1 ? "s" : "") : "") + ".");
  }
  $("nv-dir").addEventListener("change", e => { importFiles(e.target.files, true); e.target.value = ""; });
  $("nv-files").addEventListener("change", e => { importFiles(e.target.files, false); e.target.value = ""; });
  $("nv-bk").onclick = () => navigator.clipboard.writeText(JSON.stringify({folders: D.folders, notes: D.notes})).then(() => toast("Backup copiado. Guarde num arquivo de texto."), () => toast("Não deu para copiar."));
  $("nv-imp").onclick = () => { $("nv-imp-box").hidden = false; $("nv-imp-text").focus(); };
  $("nv-imp-no").onclick = () => { $("nv-imp-box").hidden = true; };
  $("nv-imp-ok").onclick = () => {
    try { const b = JSON.parse($("nv-imp-text").value); if (!Array.isArray(b.notes)) throw 0;
      let k = 0; b.notes.forEach(x => { if (x && typeof x.title === "string" && typeof x.body === "string"){ D.notes.push({id: uid(), title: x.title, folder: String(x.folder || ""), body: x.body, upd: +x.upd || Date.now()}); k++; } });
      (b.folders || []).forEach(f => { if (typeof f === "string" && !D.folders.includes(f)) D.folders.push(f); });
      $("nv-imp-box").hidden = true; $("nv-imp-text").value = ""; refresh(); toast(k + " notas importadas."); }
    catch(e){ toast("Esse texto não é um backup das anotações."); }
  };

  window.EscudoNotas = {md};
  // usado pela busca global, pelo painel inicial e pelo resumo do combate
  ESCUDO.notas = {lista: () => D.notes, abrir: id => { location.hash = "#notas"; open(id); },
    nova: (title, body, folder) => { const n = newNote(title, folder || ""); if (body){ n.body = body; n.upd = Date.now(); save(); refresh(); } return n; }};
  refresh();
})();
