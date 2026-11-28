import re, sys
S = sys.argv[1]; VAULT = sys.argv[2]
old = open(f"{S}/vigilia.html", encoding="utf-8").read()
enc = re.search(r"const ENCOUNTERS = (\[.*?\n  \]);", old, re.S).group(1)
mon = re.search(r'const MONSTERS = ("[^"]*")', old).group(1)
tpl = open(f"{S}/vig_tpl.html", encoding="utf-8").read().replace("__ENC__", enc).replace("__MON__", mon)

v_css = tpl.split("<style>")[1].split("</style>")[0]
v_html = tpl.split("</style>")[1].split("<script>")[0]
v_js = tpl.split("<script>")[1].split("</script>")[0]

# separar o :root/body (globais) do resto: o CSS da vigília já é o tema do site
# cabeçalho da vigília vira barra do combate
v_html = v_html.replace('<div class="wrap">\n', '', 1)
v_html = v_html.rsplit("</div>", 1)[0]  # tira o fechamento do .wrap
v_html = v_html.replace('''  <header class="head">
    <div>
      <h1>Vigília de Combate</h1>
      <div class="sub">Masmorra de Ysolde</div>
    </div>
    <div class="clock">''', '''  <main id="view-combate">
  <div class="clockbar">
    <div class="clock">''')
v_html = v_html.replace('''      <button id="btn-next" class="go" type="button">Próximo turno ▸</button>
    </div>
  </header>''', '''      <button id="btn-next" class="go" type="button">Próximo turno ▸</button>
    </div>
  </div>''')
v_html = v_html.rstrip() + "\n  </main>\n"
assert 'id="view-combate"' in v_html and "clockbar" in v_html

forja = open(f"{S}/forja_src.html", encoding="utf-8").read()
f_css_all = forja.split("<style>")[1].split("</style>")[0]
card_css = "\n".join(m.group(0).strip() for m in re.finditer(r"(?m)^\.card[^{]*\{[^}]*\}", f_css_all))
card_css += "\n@media (prefers-reduced-motion:no-preference){.card{transition:border-color .25s}}"
assert ".card .art" in card_css
f_js = forja.split("<script>")[1].split("</script>")[0]
assert f_js.count('$("toast")') >= 1
f_js = f_js.replace('$("toast")', '$("ftoast")')
f_js = f_js.replace('$("snap-dl").href = url; $("snap-dl").download =', 'const dl = $("snap-dl"); if (dl) dl.href = url; if (dl) dl.download =')
assert 'if (dl) dl.download' in f_js
f_js = f_js.replace('  $("btn-new").onclick', open(f"{S}/forja_op.js", encoding="utf-8").read() + '\n  $("btn-new").onclick', 1)
assert "op-make" in f_js
for a_, b_ in [('"<span><b>Valor</b> "', '"<span><b>" + (/^cat /.test(it.rarity) ? "Categoria" : "Valor") + "</b> "'),
               ('"<span><b>Peso</b> "', '"<span><b>" + (/^cat /.test(it.rarity) ? "Espaços" : "Peso") + "</b> "'),
               ('"<span><b>Bônus</b> "', '"<span><b>" + (/^cat /.test(it.rarity) ? "Efeito" : "Bônus") + "</b> "')]:
    assert f_js.count(a_) == 1, a_
    f_js = f_js.replace(a_, b_)

extra_css = """
/* ---- site ---- */
.site{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px;border-bottom:2px solid var(--ink);padding-bottom:8px}
.site h1{font-family:var(--f-head);font-weight:400;font-size:2.1rem;line-height:1;margin:0}
.site .sub{color:var(--pencil);font-size:.9rem}
.tabs{display:flex;gap:0;align-self:flex-end;margin-bottom:-10px}
.tabs a{font-family:var(--f-head);font-size:1.15rem;color:var(--pencil);text-decoration:none;padding:6px 16px 8px;border:1px solid transparent;border-bottom:0}
.tabs a[aria-current="page"]{color:var(--ink);background:var(--paper);border-color:var(--ink);border-bottom:2px solid var(--paper);border-radius:3px 3px 0 0}
.tabs a:hover{color:var(--ink)}
.clockbar{display:flex;justify-content:flex-end}
main{display:grid;gap:18px}

/* ---- itens ---- */
:root{--card-bg:#f6f1e4;--card-ink:#2a2118;--card-muted:#6b5c48;--card-rule:#c9b896}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--card-bg:#2a2620;--card-ink:#efe6d2;--card-muted:#b7a888;--card-rule:#5c5140}}
:root[data-theme="dark"]{--card-bg:#2a2620;--card-ink:#efe6d2;--card-muted:#b7a888;--card-rule:#5c5140}
.card{--f-display:"IM Fell English SC", Georgia, serif;--f-card:"Alegreya", Georgia, serif}
.icols{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:24px;align-items:start}
@media (max-width:900px){.icols{grid-template-columns:minmax(0,1fr)}}
.ileft{display:grid;gap:22px;min-width:0}
.iright{position:sticky;top:calc(env(safe-area-inset-top,0px) + 12px);display:grid;gap:10px;min-width:0}
.ilist{display:grid;background:var(--sheet);border:1px solid var(--rule);max-height:250px;overflow:auto}
.ilist .item{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:10px;align-items:center;text-align:left;border:0;border-bottom:1px solid var(--rule);border-radius:0;padding:7px 10px;background:none;font-weight:500;width:100%}
.ilist .item:last-child{border-bottom:0}
.ilist .item[aria-current="true"]{background:var(--mark);box-shadow:inset 4px 0 0 var(--ochre);font-weight:700}
.ilist .dot{width:10px;height:10px;transform:rotate(45deg);display:block}
.ilist .item span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ilist .item em{font-style:normal;color:var(--pencil);font-size:.85rem}
.iform{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 10px;margin-top:8px}
.iform label,.blk{display:grid;gap:2px;font-size:.78rem;color:var(--pencil);min-width:0}
.iform input,.iform select,.iform textarea,.blk textarea{width:100%;color:var(--ink);font-size:.95rem}
.iform textarea,.blk textarea{font-family:var(--f-ui);background:var(--sheet);border:1px solid var(--rule);border-radius:3px;padding:6px;resize:vertical}
.iform .w2{grid-column:span 2}.iform .w4{grid-column:1/-1}
.iform label.inl{display:flex;align-items:center;gap:6px;color:var(--ink);font-size:.95rem}
.iform label.inl input,.cs label.inl input{width:auto;flex:none}
.iform input[type=file]{font-size:.85rem;border:0;padding:3px 0;background:none}
@media (max-width:520px){.iform{grid-template-columns:repeat(2,minmax(0,1fr))}.iform .w2{grid-column:1/-1}}
.snap{display:grid;gap:6px;justify-items:center}
.snap img{max-width:100%;border:1px solid var(--rule)}
@media print{body{background:#fff;padding:0}#view-fichas .bt,#ch-list,#ch-imp-box,.msg{display:none!important}.site,#view-combate,.ileft,.iright>.bt,.msg,#import-box,#snap{display:none!important}.icols{display:block}.card{break-inside:avoid}}
"""

fonts = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English+SC&family=Barlow+Semi+Condensed:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Alegreya:ital,wght@0,400;0,600;1,400&display=swap">'

router = """
(function(){
  const views = {combate:"view-combate", itens:"view-itens", fichas:"view-fichas", notas:"view-notas"};
  function show(){
    const k = (location.hash || "#combate").slice(1);
    const cur = views[k] ? k : "combate";
    Object.entries(views).forEach(([name,id]) => { document.getElementById(id).hidden = name !== cur; });
    document.querySelectorAll(".tabs a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + cur ? "page" : "false"));
  }
  window.addEventListener("hashchange", show); show();
})();
"""

part = open(f"{S}/forja_part.html", encoding="utf-8").read()
fpart = open(f"{S}/fichas_part.html", encoding="utf-8").read()
fjs = open(f"{S}/fichas.js", encoding="utf-8").read()
fjs = fjs.replace("  /* ---------- eventos ---------- */", open(f"{S}/fichas_op.js", encoding="utf-8").read() + "\n  /* ---------- eventos ---------- */", 1)
assert "opRender" in fjs
extra_css += """
/* ---- fichas ---- */
.chlist{max-height:170px}
.cs{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:22px 26px;margin-top:6px}
.csb{grid-column:span 12;display:grid;gap:10px;align-content:start;min-width:0}
.cs-cb,.cs-sk{grid-column:span 6}
.lr{display:grid;grid-template-columns:200px minmax(0,1fr);gap:16px;align-items:start}
@media (max-width:560px){.lr{grid-template-columns:minmax(0,1fr)}}
.pt{display:grid;gap:6px;justify-items:center}
.pt img,.pt-empty{width:200px;max-width:100%;aspect-ratio:3/4;object-fit:cover;border:2px solid var(--ink);border-radius:3px;background:var(--sheet)}
.pt-empty{display:grid;place-items:center;color:var(--pencil);font-size:.85rem;border-style:dashed;border-color:var(--rule)}
.pt-up{background:var(--sheet);border:1px solid var(--rule);border-radius:3px;padding:4px 10px;cursor:pointer;font-weight:600;color:var(--ink);font-size:.95rem;display:inline-block}
.pt-up:focus-within{outline:2px solid var(--ward)}
.lore textarea{min-height:228px}
.cs-eq,.cs-ft,.cs-nt{grid-column:span 4}
@media (max-width:980px){.cs-cb,.cs-sk,.cs-eq,.cs-ft,.cs-nt{grid-column:span 12}}
.cs .g{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px 10px}
@media (max-width:640px){.cs .g{grid-template-columns:repeat(2,minmax(0,1fr))}.cs .g .w2,.cs .g .w3{grid-column:1/-1}}
.cs label{display:grid;gap:2px;font-size:.78rem;color:var(--pencil);min-width:0}
.cs label input,.cs label select,.cs label textarea{width:100%;color:var(--ink);font-size:.95rem}
.cs .w2{grid-column:span 2}.cs .w3{grid-column:span 3}
.cs label.inl{display:flex;align-items:center;gap:6px;color:var(--ink);font-size:.95rem}
.cs textarea{font-family:var(--f-ui);font-size:.95rem;background:var(--sheet);border:1px solid var(--rule);border-radius:3px;padding:6px;resize:vertical;width:100%;color:var(--ink)}
.cs .big{font-family:var(--f-num);font-size:1.6rem;font-weight:700;line-height:1.1}
.cs .o.dim{color:var(--pencil)}
.cs .mono{font-family:var(--f-num)}
.abs{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
@media (max-width:760px){.abs{grid-template-columns:repeat(3,minmax(0,1fr))}}
.ab{background:var(--sheet);border:1px solid var(--rule);border-top:3px solid var(--ink);padding:8px;display:grid;gap:4px;justify-items:center;text-align:center;min-width:0}
.abn{font-family:var(--f-head);font-size:1.1rem}
.abrow{display:grid;grid-template-columns:1fr 1fr;gap:4px;width:100%}
.abrow label{font-size:.68rem}
.abrow input,.abrow select{text-align:center;padding:2px}
.abt{font-size:.8rem;color:var(--pencil)}
.abt .o{font-family:var(--f-num);color:var(--ink);font-weight:700}
.stats{display:flex;flex-wrap:wrap;gap:8px}
.st{background:var(--sheet);border:1px solid var(--rule);padding:6px 10px;display:grid;gap:2px;min-width:92px}
.st > span:first-child{font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--pencil);font-weight:600}
.st .bigin{font-family:var(--f-num);font-size:1.15rem;width:90px;border:0;background:none;padding:0}
.hpbox{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px 10px;align-items:end}
@media (max-width:520px){.hpbox{grid-template-columns:repeat(2,minmax(0,1fr))}}
.death{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:.9rem}
.death span{font-size:.78rem;color:var(--pencil);margin-right:4px}
.saves{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2px 12px}
.sv,.sk{display:grid;grid-template-columns:16px minmax(0,1fr) auto;gap:6px;align-items:center;padding:3px 0;border-bottom:1px dotted var(--rule)}
.sv i{width:11px;height:11px;border:1.5px solid var(--ink);border-radius:50%;display:block}
.sv.on i{background:var(--ink)}
.sv .o,.sk .o{font-family:var(--f-num);font-weight:700}
.skills{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
@media (max-width:520px){.skills,.saves{grid-template-columns:minmax(0,1fr)}}
.sk small{color:var(--pencil);font-size:.72rem}
.sk .cl{color:var(--ochre);font-size:.7rem}
.sk .dot{width:14px;height:14px;border:1.5px solid var(--ink);border-radius:50%;padding:0;background:none}
.sk .dot.s1{background:var(--ink)}
.sk .dot.s2{background:var(--ink);box-shadow:0 0 0 2px var(--sheet),0 0 0 3.5px var(--ochre)}
.atk{display:grid;gap:5px;overflow-x:auto}
.atr{display:grid;grid-template-columns:minmax(120px,2fr) 110px 40px minmax(110px,1.6fr) 60px 60px minmax(90px,1fr) 24px;gap:6px;align-items:center;min-width:640px}
.atr input,.atr select{width:100%}
.atr input[type=checkbox]{width:auto;justify-self:center}
.atn{grid-column:1/-1;color:var(--pencil);font-size:.78rem;margin-top:-3px}
.atn b{color:var(--ink);font-weight:600}
.pick select{flex:1 1 220px;min-width:0;max-width:100%}
.atr.h{font-size:.7rem;letter-spacing:.06em;text-transform:uppercase;color:var(--pencil);font-weight:600}
.slots{display:flex;flex-wrap:wrap;gap:6px 18px}
.sl{display:flex;gap:6px;align-items:center;font-family:var(--f-num);font-size:.9rem}
.boxes{display:inline-flex;gap:3px}
.coins{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}
.coins input{text-align:center}
"""
def build(local):
    fp = fpart.replace("__CHPRINT__", '<button type="button" onclick="gerarPDF()">Gerar PDF</button>' if local else "")
    p = part.replace("__PRINT__", '<button id="btn-print" type="button" onclick="gerarPDF()">Gerar PDF</button>' if local else "")
    p = p.replace("__SNAP__", '<a id="snap-dl" download="item.png"><button type="button">Baixar PNG</button></a>' if local
                  else '<p class="note">Clique com o botão direito na imagem e escolha "Salvar imagem".</p>')
    body = ('<div class="wrap">\n  <header class="site">\n'
            '    <div class="cover" id="cover"><div class="cover-bt"><span id="cv-msg" role="status"></span><label class="cv-up">Trocar capa<input type="file" accept="image/*" id="cv-file" hidden></label><button type="button" id="cv-del" hidden>Capa padrão</button></div></div>\n'
            '    <div class="site-t"><div class="kicker">Escudo do Mestre</div>'
            '<input id="camp-name" class="camp" aria-label="Nome da campanha" placeholder="Nome da campanha">'
            '<input id="camp-sub" class="camp-sub" aria-label="Frase da campanha" placeholder="Uma frase, o nome do mestre, a próxima sessão…"></div>\n'
            '    <nav class="tabs" aria-label="Seções"><a href="#combate">Combate</a><a href="#itens">Itens</a><a href="#fichas">Fichas</a><a href="#notas">Anotações</a></nav>\n  </header>\n'
            + v_html + p + fp + open(f"{S}/notas_part.html", encoding="utf-8").read() + '</div>\n')
    css = v_css + extra_css + open(f"{S}/dz.css", encoding="utf-8").read() + card_css + open(f"{S}/theme.css", encoding="utf-8").read() + open(f"{S}/notas.css", encoding="utf-8").read() + "\n[hidden]{display:none!important}\n"
    if local: css += "\n[hidden]{display:none!important}\nimg{max-width:100%}\n"
    head = '<title>Escudo do Mestre</title>\n' + ('' if local else '<meta name="claude:viewport-fit-sides" content="cover">\n') + fonts + "\n<style>" + css + "</style>\n"
    scripts = ('<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>\n'
               "<script>" + v_js + "</script>\n<script>" + f_js + "</script>\n<script>" + fjs + "</script>\n<script>" + router + "</script>\n<script>" + open(f"{S}/dice.js", encoding="utf-8").read() + "</script>\n<script>" + open(f"{S}/campanha.js", encoding="utf-8").read() + "</script>\n<script>" + open(f"{S}/notas.js", encoding="utf-8").read() + "</script>\n<script>" + open(f"{S}/pdf.js", encoding="utf-8").read() + "</script>\n")
    if local:
        return ('<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n'
                + head + "</head>\n<body>\n" + body + scripts + "</body>\n</html>\n")
    return head + body + scripts
open(f"{S}/escudo.html", "w", encoding="utf-8").write(build(False))
open(f"{VAULT}/Escudo do Mestre.html", "w", encoding="utf-8").write(build(True))
print("ok")
