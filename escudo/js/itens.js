/* Aba Itens: cards de itens mágicos */
(function(){
  const RARITY = {
    "comum":{c:"#8a8a8a",label:"comum"},
    "incomum":{c:"#2f8f4e",label:"incomum"},
    "raro":{c:"#2f6fc4",label:"raro"},
    "muito raro":{c:"#8146b8",label:"muito raro"},
    "lendário":{c:"#d07a1c",label:"lendário"},
    "artefato":{c:"#b3302f",label:"artefato"}
  };
  const KEY = "forja-itens-v1";
  const $ = id => document.getElementById(id);
  const fields = ["name","type","sub","rarity","bonus","attune","attreq","desc","charges","recharge","value","weight","flavor","foot","imgfit"];

  const ring = (name, aprendiz, flavor, desc, charges, recharge) => ({
    id: uid(), name, type: "Anel", sub: "", rarity: "incomum", bonus: "",
    attune: false, attreq: "", desc, charges, recharge,
    value: "45 PO", weight: "0,05 kg", flavor,
    foot: "Masmorra de Ysolde - Anel de " + aprendiz, img: ""
  });
  const rings = () => [
    ring("Anel Acalentador", "Mirela", "Um anel dourado com um diamante branco ao centro e dois diamantes amarelos menores.",
      "**Efeito passivo.** Seus ataques corpo a corpo causam 2 pontos adicionais de dano radiante.", 0, ""),
    ring("Anel Pavoroso", "Kaelra", "Um anel de prata adornado com uma granada vermelha.",
      "**Efeito.** Você pode conjurar a magia *Medo* (3º círculo) uma vez por descanso longo. Escolha Carisma, Inteligência ou Sabedoria como atributo de conjuração.\n\n**Ativação:** Ação.", 1, "no descanso longo"),
    ring("Anel Arcano", "Tobias", "Um anel de ouro adornado com uma pérola verde.",
      "**Efeito.** Uma vez por descanso longo, você pode recuperar um espaço de magia gasto de até 3º círculo. Você escolhe qual espaço recuperar.\n\n**Ativação:** Ação Bônus.", 1, "no descanso longo"),
    ring("Anel Abrasador", "Aldren", "Um anel de ouro adornado com um rubi vermelho.",
      "**Efeito.** Como Ação Bônus, você pode incendiar o anel, sofrendo 1d4 de dano de fogo. Durante 2 turnos, seus ataques com armas causam 1d4 de dano de fogo adicional, e as armas usadas ganham a propriedade flamejante.", 1, "no descanso curto")
  ];
  const blank = () => ({id: uid(), name:"Item sem nome", type:"Item Maravilhoso", sub:"", rarity:"incomum", bonus:"", attune:false, attreq:"", desc:"", charges:0, recharge:"", value:"", weight:"", flavor:"", foot:"", img:""});
  function uid(){ return Math.random().toString(36).slice(2,10); }

  let items = [], cur = null;
  try { items = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch(e) { items = []; }
  if (!Array.isArray(items)) items = [];
  items = items.filter(i => !i.example);
  items.forEach(i => { if (typeof i.foot === "string") i.foot = i.foot.replace(/^Relicário dos Quatro Rostos · anel de /, "Masmorra de Ysolde - Anel de "); });
  if (!items.length) { items = rings(); save(); }
  cur = items[0].id;

  function save(){ const g = items.find(i => i.id === cur); if (g) g.upd = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(items)); } catch(e) { toast("Não deu para salvar no navegador (pode ser a imagem grande demais)."); } }
  const get = () => items.find(i => i.id === cur) || items[0];

  function esc(s){ return String(s||"").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
  function inline(s){ return esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>"); }
  function richText(t){
    return String(t||"").trim().split(/\n\s*\n/).filter(Boolean).map(block => {
      const lines = block.split("\n");
      if (lines.every(l => /^\s*-\s+/.test(l))) return "<ul>" + lines.map(l => "<li>" + inline(l.replace(/^\s*-\s+/,"")) + "</li>").join("") + "</ul>";
      return "<p>" + lines.map(inline).join("<br>") + "</p>";
    }).join("");
  }
  function metaLine(it){
    const cat = it.type + (it.sub ? " (" + it.sub + ")" : "");
    const r = RARITY[it.rarity] ? RARITY[it.rarity].label : it.rarity;
    let att = "";
    if (it.attune) att = ", requer sintonização" + (it.attreq ? " " + it.attreq : "");
    return cat + ", " + r + att;
  }

  function artHtml(it){
    if (!it.img) return "";
    const mode = it.imgfit || "cobrir";
    const corners = mode === "sem" ? "" : '<i class="cn a"></i><i class="cn b"></i><i class="cn c"></i><i class="cn d"></i>';
    const inner = mode === "cobrir"
      ? '<div class="art-in fill" role="img" aria-label="Imagem do item" style="background-image:url(' + it.img + ')"></div>'
      : '<div class="art-in"><img src="' + it.img + '" alt="Imagem do item"></div>';
    return '<div class="art' + (mode === "sem" ? " plain" : "") + '">' + corners + inner + "</div>";
  }
  function render(){
    const it = get();
    const card = $("card");
    const rc = (RARITY[it.rarity]||RARITY.comum).c;
    card.style.setProperty("--r", rc);
    card.style.setProperty("--r-soft", "rgba(" + [1,3,5].map(i => parseInt(rc.slice(i,i+2),16)).join(",") + ",.22)");
    const stats = [];
    if (it.bonus) stats.push("<span><b>" + (/^cat /.test(it.rarity) ? "Efeito" : "Bônus") + "</b> " + esc(it.bonus) + "</span>");
    if (it.value) stats.push("<span><b>" + (/^cat /.test(it.rarity) ? "Categoria" : "Valor") + "</b> " + esc(it.value) + "</span>");
    if (it.weight) stats.push("<span><b>" + (/^cat /.test(it.rarity) ? "Espaços" : "Peso") + "</b> " + esc(it.weight) + "</span>");
    if (dhI) dhI.numeros(it).forEach(([r, v]) => stats.push("<span><b>" + r + "</b> " + esc(v) + "</span>"));
    const n = Math.max(0, Math.min(20, parseInt(it.charges)||0));
    card.innerHTML =
      '<div class="card-inner">' +
        "<h3>" + esc(it.name || "Item sem nome") + "</h3>" +
        '<p class="meta">' + esc(metaLine(it)) + "</p>" +
        '<div class="band"></div>' +
        artHtml(it) +
        (stats.length ? '<div class="stats">' + stats.join("") + "</div>" : "") +
        '<div class="desc">' + (richText(it.desc) || "<p><em>Sem descrição ainda.</em></p>") + "</div>" +
        (n ? '<div class="charges"><b style="font-family:var(--f-display);color:var(--r)">Cargas</b>' + '<i class="pip"></i>'.repeat(n) + (it.recharge ? "<span>· recupera " + esc(it.recharge) + "</span>" : "") + "</div>" : "") +
        (it.flavor ? '<p class="flavor">' + esc(it.flavor) + "</p>" : "") +
        '<div class="foot"><span>' + esc(it.foot) + "</span><span>" + esc((RARITY[it.rarity]||{label:it.rarity}).label) + "</span></div>" +
      "</div>";
    renderList();
  }

  function renderList(){
    $("list").innerHTML = items.map(it =>
      '<button type="button" role="listitem" class="item" data-id="' + it.id + '" aria-current="' + (it.id===cur) + '">' +
      '<i class="dot" style="background:' + (RARITY[it.rarity]||RARITY.comum).c + '"></i>' +
      "<span>" + esc(it.name || "Item sem nome") + "</span><em>" + esc(it.type) + "</em></button>").join("");
  }

  function fillForm(){
    const it = get();
    fields.forEach(f => {
      const el = $("f-" + f);
      if (el.type === "checkbox") el.checked = !!it[f]; else el.value = it[f] ?? (f === "imgfit" ? "cobrir" : "");
    });
    $("att-wrap").hidden = !it.attune;
    if (dhI) dhI.preenche(it);
    $("f-img").value = "";
    $("snap").hidden = true;
  }

  $("form").addEventListener("input", e => {
    const f = e.target.id.replace("f-","");
    if (!fields.includes(f)) return;
    const it = get();
    it[f] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (f === "attune") $("att-wrap").hidden = !it.attune;
    delete it.example;
    if (f === "type" && dhI){ dhI.mudouTipo(it); save(); fillForm(); render(); return; }
    save(); render();
  });
  $("form").addEventListener("submit", e => e.preventDefault());

  $("f-img").addEventListener("change", e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 700, s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width*s); c.height = Math.round(img.height*s);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        get().img = c.toDataURL("image/jpeg", .85);
        save(); render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
  $("btn-noimg").onclick = () => { get().img = ""; $("f-img").value=""; save(); render(); };

  $("list").addEventListener("click", e => {
    const b = e.target.closest(".item"); if (!b) return;
    cur = b.dataset.id; fillForm(); render();
  });
  ESCUDO.itensOP({RARITY, $, esc, blank, save, render, fillForm, toast,
    addItem: it => { items.unshift(it); cur = it.id; }});
  const dhI = ESCUDO.itensDH({RARITY, $, esc, blank, save, render, fillForm, toast, atual: get,
    addItem: it => { items.unshift(it); cur = it.id; }});
  $("btn-new").onclick = () => { const it = blank(); items.unshift(it); cur = it.id; save(); fillForm(); render(); $("f-name").focus(); $("f-name").select(); };
  $("btn-dup").onclick = () => { const src = get(); const it = Object.assign({}, src, {id: uid(), name: src.name + " (cópia)"}); delete it.example; items.unshift(it); cur = it.id; save(); fillForm(); render(); };
  $("btn-del").onclick = () => { $("del-confirm").hidden = false; };
  $("del-no").onclick = () => { $("del-confirm").hidden = true; };
  $("del-yes").onclick = () => {
    items = items.filter(i => i.id !== cur);
    if (!items.length) items = [blank()];
    cur = items[0].id; $("del-confirm").hidden = true; save(); fillForm(); render(); toast("Item excluído.");
  };

  let tt;
  function toast(m){ $("ftoast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("ftoast").textContent = "", 4000); }
  async function copy(text, ok){
    try { await navigator.clipboard.writeText(text); toast(ok); }
    catch(e){ $("import-box").hidden = false; $("import-text").value = text; $("import-text").select(); toast("Não deu para copiar sozinho. O texto está selecionado na caixa: use Ctrl+C."); }
  }

  function toMarkdown(it){
    const lines = ["### " + (it.name||"Item sem nome"), "*" + metaLine(it) + "*", ""];
    const st = [];
    if (it.bonus) st.push("**Bônus:** " + it.bonus);
    if (it.value) st.push("**Valor:** " + it.value);
    if (it.weight) st.push("**Peso:** " + it.weight);
    if (dhI) dhI.numeros(it).forEach(([r, v]) => st.push("**" + r + ":** " + v));
    if (st.length) lines.push(st.join(" · "), "");
    if (it.desc) lines.push(it.desc.trim(), "");
    const n = parseInt(it.charges)||0;
    if (n) lines.push("**Cargas:** " + n + (it.recharge ? " (recupera " + it.recharge + ")" : ""), "");
    if (it.flavor) lines.push("> *" + it.flavor + "*", "");
    if (it.foot) lines.push("<small>" + it.foot + "</small>");
    return lines.join("\n").trim() + "\n";
  }
  $("btn-md").onclick = () => copy(toMarkdown(get()), "Markdown copiado. Cole na sua nota do Obsidian.");
  $("btn-json").onclick = () => copy(JSON.stringify(items), "Backup de " + items.length + " item(ns) copiado.");
  $("btn-import").onclick = () => { $("import-box").hidden = false; $("import-text").value = ""; $("import-text").focus(); };
  $("import-no").onclick = () => { $("import-box").hidden = true; };
  $("import-ok").onclick = () => {
    try {
      const data = JSON.parse($("import-text").value);
      const arr = Array.isArray(data) ? data : [data];
      const good = arr.filter(x => x && typeof x === "object" && "name" in x).map(x => Object.assign(blank(), x, {id: uid()}));
      if (!good.length) throw new Error();
      items = good.concat(items.filter(i => !i.example)); cur = items[0].id;
      save(); fillForm(); render(); $("import-box").hidden = true; toast(good.length + " item(ns) importado(s).");
    } catch(e){ toast("Esse texto não é um backup válido. Copie de novo pelo botão Copiar backup."); }
  };

  if ($("snap-dl")) $("snap-dl").addEventListener("click", async e => {
    if (!ESCUDO.semImpressao()) return;   // no PC o próprio link baixa
    e.preventDefault();
    try {
      const nome = $("snap-dl").getAttribute("download") || "item.png";
      const bin = atob($("snap-img").src.split(",")[1]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);   // sem fetch: o artifact bloqueia
      await ESCUDO.salvar(nome, new Blob([u], {type:"image/png"})); toast("Imagem salva.");
    } catch(err){ if (!err || err.code !== "declined") toast("Não deu para baixar a imagem."); }
  });
  $("btn-png").onclick = async () => {
    if (!window.html2canvas){ toast("A ferramenta de imagem não carregou. Recarregue a página."); return; }
    toast("Gerando imagem...");
    try {
      const c = await html2canvas($("card"), {scale: 2, backgroundColor: null});
      const url = c.toDataURL("image/png"); $("snap-img").src = url; const dl = $("snap-dl"); if (dl) dl.href = url; if (dl) dl.download = (get().name || "item").replace(/[^\w\-À-ÿ ]+/g,"").trim() + ".png";
      $("snap").hidden = false; toast("Imagem pronta logo abaixo.");
    } catch(e){ toast("Não deu para gerar a imagem. Tente de novo."); }
  };

  // busca global e painel inicial
  ESCUDO.itens = {lista: () => items, abrir: id => { if (!items.some(i => i.id === id)) return; cur = id; location.hash = "#itens"; fillForm(); render(); }};
  fillForm(); render();
})();
