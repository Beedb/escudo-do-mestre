/* Ficha de Daggerheart fora da tela: Markdown (exportar, importar e modelo), impressão e PDF.
   Chamado por fichas.js. Textos do livro só entram quando o pacote está importado, sempre em citações (">"). */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaDHSaida = function(F){
  const {DH, esc, sg, blank} = F;
  const AT = DH.AT;
  const lista = v => Array.isArray(v) ? v : [];
  const copia = v => JSON.parse(JSON.stringify(v));
  const int = (v, d) => { const n = Math.trunc(+v); return Number.isFinite(n) ? n : d || 0; };
  const has = v => String(v ?? "").trim() !== "";
  const ONDE = {mao:"mão", res:"reserva", fora:"fora"};
  const TEXTOS = [["Descrição","dhApar"],["Origem","dhHist"],["Vínculos","dhVinc"],["Anotações","notes"]];
  const SECOES = ["Experiências","Armas e armadura","Cartas de domínio","Inventário","Habilidades","Companheiro","Evolução"].concat(TEXTOS.map(x => x[0]));
  const citacao = t => String(t || "").trim().split("\n").map(l => ("> " + l).trimEnd()).join("\n");
  const pac = () => DH.pacote();
  const doPacote = (k, n) => lista((pac() || {})[k]).find(x => x.n === n);
  const meus = () => ESCUDO.itensDeDH ? ESCUDO.itensDeDH() : {armas:[], armaduras:[], itens:[]};
  const textoItem = e => e.t || (doPacote("itens", e.n) || doPacote("consumiveis", e.n) || meus().itens.find(y => y.n === e.n) || {}).t || "";
  const textoCarta = x => (lista((pac() || {}).cartas).find(k => k.num === x.num) || {}).texto || "";
  const linhaArma = a => [a.atr, a.alc, [a.dano, a.tipo].filter(Boolean).join(" "), a.maos].filter(Boolean).join(" · ");
  const linhaArmadura = a => "limiares base " + lista(a.base).join("/") + " · Armadura " + a.pa;
  const linhaCarta = x => [x.tipo, x.nivel ? x.nivel + "º nível" : "", x.dom, "Custo " + int(x.custo)].filter(Boolean).join(" · ");

  /* tudo o que a ficha mostra, já calculado: serve ao Markdown, à impressão e ao PDF */
  function resumo(c){
    const r = DH.calc(c);
    const armas = [];
    if (c.dhArma1) armas.push(["Principal", c.dhArma1, linhaArma(c.dhArma1)]);
    if (c.dhArma2) armas.push(["Secundária", c.dhArma2, linhaArma(c.dhArma2)]);
    if (c.dhArmadura) armas.push(["Armadura", c.dhArmadura, linhaArmadura(c.dhArmadura)]);
    lista(c.dhArmasInv).forEach(a => armas.push(["Guardada (" + (a.slot === "secundaria" ? "secundária" : "principal") + ")", a, linhaArma(a)]));
    const anc = [c.anc, c.mista ? c.anc2 : ""].filter(Boolean).join(" + ");
    const comp = c.comp, cc = comp ? DH.compCalc(c) : null;
    const companheiro = !comp ? [] : [
      [comp.nome || "Sem nome", comp.especie].filter(Boolean).join(", "),
      "Evasão " + cc.evasao + " · Fadiga " + int(comp.pfM) + "/" + cc.pfMax + (comp.fora ? " · fora da cena" : ""),
      "Ataque: " + [comp.ataque || "—", cc.dano + " " + (comp.tipo || ""), comp.alc].filter(Boolean).join(" · "),
      "Experiências: " + (lista(comp.exps).filter(x => has(x.n)).map(x => x.n + " " + sg(int(x.v))).join(", ") || "—")];
    return {r, armas, anc, companheiro, habs:DH.habilidades(c),
      exps:lista(c.dhExp).filter(x => has(x.n)), cartas:lista(c.dhCartas), inv:lista(c.dhInv),
      evolucao:lista(c.dhNiveis).map(n => "Nível " + n.para + ": " + lista(n.resumo).join(" · ")),
      sub:[c.cls ? c.cls + (c.sub ? " (" + c.sub + ")" : "") : "Sem classe", "Nível " + r.nivel, c.dhMc ? "Multiclasse: " + c.dhMc.cls : "", "Daggerheart"].filter(Boolean).join(" · ")};
  }

  /* ---------- Markdown ---------- */
  /* o bloco escondido guarda a ficha inteira; o texto legível vale por cima dele na importação */
  const dadosDaFicha = c => { const o = copia(c); ["id","img","camp","arq","upd","example"].forEach(k => delete o[k]); return JSON.stringify(o).replace(/%%/g, "%\\u0025"); };
  const frente = c => ["---", "tipo: Personagem", "sistema: Daggerheart", "jogador: " + (c.player || ""), "classe: " + (c.cls ? c.cls + (c.sub ? " (" + c.sub + ")" : "") : ""),
    "nivel: " + (int(c.lvl, 1) || 1), "ancestralidade: " + [c.anc, c.mista ? c.anc2 : ""].filter(Boolean).join(" + "), "comunidade: " + (c.com || ""),
    "status: Ativo", "tags:", "  - rpg", "base: \"[[RPG/RPG.base]]\"", "---", ""];
  const tabela = c => ["| " + AT.map(x => x[1]).join(" | ") + " |", "|" + AT.map(() => "---").join("|") + "|", "| " + AT.map(([k]) => sg(int((c.dhAt || {})[k]))).join(" | ") + " |"];
  const marcados = (c, r) => { const m = (v, max) => int(v) + (max == null ? "" : "/" + max);
    return "**Marcados:** PV " + m(c.pvM, r && r.pvMax) + " · Fadiga " + m(c.pfM, r && r.pfMax) + " · Armadura " + m(c.armM, r && r.armadura) + " · Esperança " + m(c.dhEsp, r && r.espMax) + " · Cicatrizes " + int(c.dhCic); };
  const ouro = c => { const o = c.ouro || {}; return "**Ouro:** " + int(o.p) + " punhado(s) · " + int(o.b) + " bolsa(s) · " + int(o.c) + " cofre(s)"; };

  function exporta(c){
    const S = resumo(c), r = S.r, L = frente(c);
    const sec = (t, linhas) => { L.push("## " + t); L.push(...linhas); L.push(""); };
    L.push("# " + (c.name || "Sem nome"), "");
    if (c.pron) L.push("**Pronomes:** " + c.pron);
    if (c.dhElem) L.push("**Elemento:** " + c.dhElem);
    if (c.dhMorto) L.push("**Morte:** " + c.dhMorto);
    L.push("", ...tabela(c), "");
    L.push("**Evasão:** " + (r.evasao ?? "—") + " · **Proficiência:** " + r.prof + " · **Limiares:** " + r.maior + "/" + r.grave + " · **Valor de Armadura:** " + r.armadura);
    if (lista(Object.keys(r.eq.at)).length) L.push("*Os atributos da tabela não incluem o que as armas e a armadura somam: " + r.eq.de.join(", ") + ".*");
    L.push(marcados(c, r), ouro(c), "");
    sec("Experiências", S.exps.map(x => "- " + x.n + " " + sg(int(x.v))));
    sec("Armas e armadura", S.armas.flatMap(([rot, a, l]) => ["- " + rot + ": " + a.n + " | " + l].concat(a.hab ? [citacao(a.hab)] : [])));
    sec("Cartas de domínio", S.cartas.flatMap(x => { const t = textoCarta(x); return ["- " + x.n + " (" + (ONDE[x.onde] || "reserva") + ") | " + linhaCarta(x)].concat(t ? [citacao(t)] : []); }));
    sec("Inventário", S.inv.flatMap(x => { const t = textoItem(x); return ["- " + (int(x.q, 1) > 1 ? int(x.q) + "× " : "") + x.n].concat(t ? [citacao(t)] : []); }));
    if (S.habs.length) sec("Habilidades", S.habs.flatMap(h => ["**" + h.n + "** (" + h.origem + ")", citacao(h.t), ""]));
    if (S.companheiro.length) sec("Companheiro", S.companheiro.map(x => "- " + x));
    if (S.evolucao.length) sec("Evolução", S.evolucao.map(x => "- " + x));
    TEXTOS.forEach(([t, k]) => { if (has(c[k])) sec(t, [String(c[k]).trim()]); });
    L.push("%% escudo-dh", dadosDaFicha(c), "%%", "");
    return L.join("\n");
  }

  function modelo(){
    return frente({}).concat(["# Nome do personagem", "",
      "%% Preencha o que quiser e importe em Fichas > Importar. Comentários como este são ignorados. %%", "",
      "**Pronomes:** ", "",
      ...tabela({}), "",
      "**Marcados:** PV 0 · Fadiga 0 · Armadura 0 · Esperança 2 · Cicatrizes 0",
      "**Ouro:** 1 punhado(s) · 0 bolsa(s) · 0 cofre(s)", "",
      "## Experiências", "%% uma por linha: - Nome +2 %%", "",
      "## Armas e armadura", "%% - Principal: Nome | Força · Corpo a corpo · d8 fís · Uma mão",
      "- Secundária: Nome | Acuidade · Corpo a corpo · d4 fís · Uma mão", "- Armadura: Nome | limiares base 5/11 · Armadura 3 %%", "",
      "## Cartas de domínio", "%% - Nome da carta (mão), (reserva) ou (fora). Com o pacote importado, basta o nome. %%", "",
      "## Inventário", "%% - 2× Nome do item %%", "",
      "## Descrição", "", "## Origem", "", "## Vínculos", "", "## Anotações", ""]).join("\n");
  }

  const eDaggerheart = texto => /^﻿?\s*---\r?\n(?:(?!---)[^\n]*\n)*?sistema:\s*daggerheart/i.test(String(texto));

  function importa(texto){
    if (!eDaggerheart(texto)) throw new Error("não é uma ficha de Daggerheart");
    let t = String(texto).replace(/^﻿/, "").replace(/\r\n?/g, "\n");
    let base = null;
    t = t.replace(/%% escudo-dh\n([\s\S]*?)\n%%/, (_, j) => { try { base = JSON.parse(j); } catch(e){} return ""; });
    t = t.replace(/%%[\s\S]*?%%/g, "");
    const fm = {};
    t = t.replace(/^\s*---\n([\s\S]*?)\n---\n/, (_, f) => { f.split("\n").forEach(l => { const m = l.match(/^([^:\s][^:]*):\s*(.*)$/); if (m) fm[m[1].trim().toLowerCase()] = m[2].trim(); }); return ""; });
    const topo = [], sec = {}; let onde = topo;
    t.split("\n").forEach(l => {
      const m = l.match(/^##\s+(.*?)\s*$/);
      if (m && SECOES.includes(m[1])) onde = sec[m[1]] = []; else onde.push(l);
    });

    const c = Object.assign(blank(), base && typeof base === "object" ? base : {}, {id:blank().id, ed:"dh"});
    DH.defaults(c);
    const faltam = [];
    const T = topo.join("\n");
    const nome = T.match(/^#\s+(.+?)\s*$/m); if (nome && !/^(Nome do personagem|Sem nome)$/.test(nome[1])) c.name = nome[1];
    const campo = rot => { const m = T.match(new RegExp("^\\*\\*" + rot + ":\\*\\*[ \\t]*(.*)$", "m")); return m ? m[1].trim() : null; };
    if (campo("Pronomes") !== null) c.pron = campo("Pronomes");
    if (campo("Elemento")) c.dhElem = campo("Elemento");
    if (fm.jogador) c.player = fm.jogador;
    if (fm.classe){ const m = fm.classe.match(/^(.*?)\s*(?:\((.*)\))?$/); c.cls = m[1]; c.sub = m[2] || ""; }
    if (fm.nivel) c.lvl = Math.max(1, Math.min(10, int(fm.nivel, 1)));
    if (fm.ancestralidade){ const a = fm.ancestralidade.split(/\s*\+\s*/); c.anc = a[0]; c.anc2 = a[1] || ""; c.mista = !!a[1]; }
    if (fm.comunidade) c.com = fm.comunidade;

    const linhas = topo.filter(l => /^\s*\|/.test(l)).map(l => l.trim().replace(/^\||\|$/g, "").split("|").map(x => x.trim()));
    const cab = linhas.findIndex(l => l.includes("Agilidade"));
    if (cab >= 0){
      const val = linhas.slice(cab + 1).find(l => !l.every(x => /^:?-+:?$/.test(x)));
      if (val) AT.forEach(([k, n]) => { const i = linhas[cab].indexOf(n), v = i >= 0 ? parseInt(String(val[i]).replace("−", "-"), 10) : NaN; if (Number.isFinite(v)) c.dhAt[k] = v; });
    }
    const mk = campo("Marcados");
    if (mk !== null) [["PV","pvM"],["Fadiga","pfM"],["Armadura","armM"],["Esperança","dhEsp"],["Cicatrizes","dhCic"]].forEach(([rot, k]) => { const m = mk.match(new RegExp(rot + "\\s+(\\d+)")); if (m) c[k] = +m[1]; });
    const ou = campo("Ouro");
    if (ou !== null) [["punhado","p"],["bolsa","b"],["cofre","c"]].forEach(([rot, k]) => { const m = ou.match(new RegExp("(\\d+)\\s*" + rot)); if (m) c.ouro[k] = +m[1]; });

    /* linhas "- ..." de uma seção, cada uma com a citação que vem logo abaixo */
    const itens = nomeSec => {
      const L = [];
      sec[nomeSec].forEach(l => {
        let m;
        if ((m = l.match(/^\s*[-*]\s+(.*\S)\s*$/))) L.push({l:m[1], cit:[]});
        else if ((m = l.match(/^>\s?(.*)$/)) && L.length) L[L.length - 1].cit.push(m[1]);
      });
      return L.map(x => ({l:x.l, cit:x.cit.join("\n").trim()}));
    };

    if (sec["Experiências"]){
      c.dhExp = itens("Experiências").map(x => { const m = x.l.match(/^(.*?)\s*([+\-−]\d+)?$/); return {n:m[1], v:m[2] ? int(m[2].replace("−", "-")) : 2}; });
      while (c.dhExp.length < 2) c.dhExp.push({n:"", v:2});
    }
    if (sec["Armas e armadura"]){
      const antes = [c.dhArma1, c.dhArma2].concat(c.dhArmasInv).filter(Boolean), armd = c.dhArmadura;
      const novo = {dhArma1:null, dhArma2:null, dhArmadura:null, dhArmasInv:[]};
      itens("Armas e armadura").forEach(x => {
        const m = x.l.match(/^(Principal|Secundária|Armadura|Guardada)(?:\s*\((principal|secundária)\))?\s*:\s*([^|]+?)\s*(?:\|\s*(.*))?$/i);
        if (!m) return;
        const tipo = m[1].toLowerCase(), n = m[3], det = (m[4] || "").split(/\s*·\s*/);
        if (tipo === "armadura"){
          let a = armd && armd.n === n ? armd : null;
          if (!a){ const p = doPacote("armaduras", n) || meus().armaduras.find(y => y.n === n); if (p) a = DH.armaduraDe(p); }
          const lb = (m[4] || "").match(/(\d+)\s*\/\s*(\d+)/), pa = (m[4] || "").match(/Armadura\s+(\d+)/i);
          if (lb || pa) a = Object.assign({n, base:[0, 0], pa:0, hab:x.cit, pat:1}, a, lb ? {base:[+lb[1], +lb[2]]} : null, pa ? {pa:+pa[1]} : null);
          if (a) novo.dhArmadura = a; else faltam.push(n);
          return;
        }
        const slot = tipo === "secundária" || /secund/i.test(m[2] || "") ? "secundaria" : "principal";
        let a = antes.find(y => y.n === n);
        if (!a){ const p = doPacote("armas", n) || meus().armas.find(y => y.n === n); if (p) a = DH.armaDe(p); }
        if (det.length >= 3){
          const dn = det[2].match(/^(\S+)\s*(.*)$/) || ["", "", ""];
          a = Object.assign({n, slot, hab:x.cit, pat:1}, a, {atr:det[0], alc:det[1], dano:dn[1], tipo:dn[2], maos:det[3] || (a && a.maos) || "Uma mão"});
        }
        if (!a){ faltam.push(n); return; }
        a = Object.assign({}, a, {slot});
        if (tipo === "guardada") novo.dhArmasInv.push(a); else novo[tipo === "principal" ? "dhArma1" : "dhArma2"] = a;
      });
      Object.assign(c, novo);
    }
    if (sec["Cartas de domínio"]){
      const antes = c.dhCartas; c.dhCartas = [];
      itens("Cartas de domínio").forEach(x => {
        const m = x.l.split("|")[0].trim().match(/^(.*?)\s*(?:\((mão|reserva|fora)\))?$/i), n = m[1];
        const onde = {"mão":"mao", reserva:"res", fora:"fora"}[(m[2] || "reserva").toLowerCase()];
        let k = antes.find(y => y.n === n);
        if (!k){ const p = lista((pac() || {}).cartas).find(y => y.grupo === "dominio" && y.n.toLowerCase() === n.toLowerCase()); if (p) k = {num:p.num, n:p.n, dom:p.dominio, nivel:p.nivel, tipo:p.tipo, custo:int(p.custo)}; }
        if (!k) faltam.push(n); else if (!c.dhCartas.some(y => y.num === k.num)) c.dhCartas.push(Object.assign({}, k, {onde}));
      });
    }
    if (sec["Inventário"]){
      const antes = c.dhInv;
      c.dhInv = itens("Inventário").map(x => {
        const m = x.l.match(/^(?:(\d+)\s*[×x]\s+)?(.*)$/), e = {n:m[2], q:m[1] ? +m[1] : 1}, a = antes.find(y => y.n === e.n);
        if (a && a.t) e.t = a.t; else if (x.cit && x.cit !== textoItem({n:e.n}).trim()) e.t = x.cit;
        return e;
      });
    }
    TEXTOS.forEach(([rot, k]) => { if (sec[rot]) c[k] = sec[rot].join("\n").trim(); else if (!base) c[k] = c[k] || ""; });
    if (pac()) DH.sincroniza(c);
    return {c, faltam};
  }

  /* ---------- impressão do navegador ---------- */
  const semMarcas = s => String(s || "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|[\s(])[*_](\S(?:.*?\S)?)[*_](?=[\s).,;:!?]|$)/g, "$1$2");
  function impressa(c, H){
    const {head, box, sec, text, table, bub} = H, S = resumo(c), r = S.r, o = c.ouro || {};
    const h = head(c, [S.sub], [["Ancestralidade", S.anc], ["Comunidade", c.com], ["Pronomes", c.pron], ["Jogador", c.player]]);
    const attrs = '<div class="pf-attrs six">' + AT.map(([k, n]) => '<div class="pf-attr"><span>' + n + '</span><b>' + sg(r.at[k]) + '</b></div>').join("") + '</div>';
    const nums = '<div class="pf-stats">' + box("Evasão", r.evasao ?? "—") + box("Proficiência", r.prof) + box("Limiar maior", r.maior) + box("Limiar grave", r.grave) + box("Armadura", r.armadura) + '</div>';
    const trilha = (rot, total, marc) => '<li><span>' + rot + '</span><b>' + (bub(Math.min(marc, total), "on") + bub(Math.max(0, total - marc)) || "—") + '</b></li>';
    const marcas = sec("Marcações", '<ul class="pf-list">' + trilha("Pontos de Vida", r.pvMax, int(c.pvM)) + trilha("Fadiga", r.pfMax, int(c.pfM)) + trilha("Armadura", r.armadura, int(c.armM)) +
      trilha("Esperança", r.espMax, int(c.dhEsp)) + trilha("Punhados de ouro", 9, int(o.p)) + trilha("Bolsas", 9, int(o.b)) + trilha("Cofre", 1, int(o.c)) + '</ul>' +
      (int(c.dhCic) ? '<p class="pf-inline">Cicatrizes: <b>' + int(c.dhCic) + '</b></p>' : ""));
    const exps = sec("Experiências", table(["Experiência", "Bônus"], S.exps.map(x => [esc(x.n), sg(int(x.v))]), 4));
    const armas = sec("Armas e armadura", table(["Uso", "Nome", "Detalhes"], S.armas.map(([rot, a, l]) => [esc(rot), esc(a.n),
      esc(l + (a === c.dhArma1 || a === c.dhArma2 ? " · dano com Proficiência " + DH.danoCom(a, r.prof) : "")) + (a.hab ? "<br><small>" + esc(semMarcas(a.hab)) + "</small>" : "")]), 3));
    const bloco = (titulo, linha, corpo) => '<p class="pf-txt"><b>' + esc(titulo) + '</b>' + (linha ? ' <small>' + esc(linha) + '</small>' : "") + (corpo ? "\n" + esc(semMarcas(corpo).trim()) : "") + '</p>';
    const habs = S.habs.length ? sec("Habilidades", S.habs.map(x => bloco(x.n, x.origem, x.t)).join(""), "pf-flow") : "";
    const cartas = S.cartas.length ? sec("Cartas de domínio", S.cartas.map(x => bloco(x.n + " (" + (ONDE[x.onde] || "reserva") + ")", linhaCarta(x), textoCarta(x))).join(""), "pf-flow") : "";
    const inv = sec("Inventário", table(["Item", "Qtd."], S.inv.map(x => [esc(x.n) + (textoItem(x) ? "<br><small>" + esc(semMarcas(textoItem(x))) + "</small>" : ""), int(x.q, 1)]), 6));
    const extra = (S.companheiro.length ? text("Companheiro", S.companheiro.join("\n")) : "") + text("Evolução", S.evolucao.join("\n")) + TEXTOS.map(([t, k]) => text(t, c[k])).join("");
    return h + attrs + nums + '<div class="pf-cols"><div>' + marcas + exps + '</div><div>' + armas + inv + '</div></div>' + habs + cartas + '<div class="pf-two">' + extra + '</div>';
  }

  /* ---------- PDF editável (usa os desenhos de ficha-pdf.js) ---------- */
  async function pdf(c, K){
    const {header, area, head, stat, check, table, caps, txt, page, M, CW, H} = K, S = resumo(c), r = S.r, o = c.ouro || {};
    page();
    await header(S.sub, [[["Ancestralidade", S.anc, 3], ["Comunidade", c.com || "", 2], ["Jogador", c.player || "", 2]], [["Pronomes", c.pron || "", 2], ["Elemento", c.dhElem || "", 2], ["Cicatrizes", int(c.dhCic) || "", 1]]]);
    const caixas = (y, h, L) => { const w = (CW - 6 * (L.length - 1)) / L.length; L.forEach(([rot, v], i) => stat(rot, M + i * (w + 6), y, w, h, v)); };
    caixas(132, 44, AT.map(([k, n]) => [n, sg(r.at[k])]));
    caixas(182, 44, [["Evasão", r.evasao ?? ""], ["Proficiência", r.prof], ["Limiar maior", r.maior], ["Limiar grave", r.grave], ["Armadura", r.armadura]]);
    const trilha = (rot, x, y, total, marc) => { caps(rot, x, y + 7, 6.5); for (let i = 0; i < total; i++) check(x + 72 + i * 12.5, y + .5, i < marc, 8); };
    const col = CW / 2 + 8;
    trilha("Pontos de Vida", M, 236, r.pvMax || 12, int(c.pvM)); trilha("Fadiga", M, 250, r.pfMax, int(c.pfM)); trilha("Armadura", M, 264, r.armadura, int(c.armM)); trilha("Esperança", M, 278, r.espMax, int(c.dhEsp));
    trilha("Punhados", M + col, 236, 9, int(o.p)); trilha("Bolsas", M + col, 250, 9, int(o.b)); trilha("Cofre", M + col, 264, 1, int(o.c));
    txt("PV, Fadiga e Armadura: caixas marcadas. Esperança: caixas que você tem.", M + col, 285, 7);
    const lw = 190, rx = M + lw + 12, rw = CW - lw - 12;
    head("Experiências", M, 298, lw);
    table(M, 312, lw, [["Experiência", .82], ["Bônus", .18]], S.exps.map(x => [x.n, sg(int(x.v))]), 5);
    area("Inventário", M, 402, lw, H - 430, S.inv.map(x => (int(x.q, 1) > 1 ? int(x.q) + "× " : "") + x.n + (textoItem(x) ? ": " + semMarcas(textoItem(x)) : "")).join("\n"));
    area("Armas e armadura", rx, 298, rw, 190, S.armas.map(([rot, a, l]) => rot + ": " + a.n + " — " + l + (a === c.dhArma1 || a === c.dhArma2 ? " · com Proficiência " + DH.danoCom(a, r.prof) : "") + (a.hab ? "\n   " + semMarcas(a.hab) : "")).join("\n").replace(/ — /g, " - "));
    area("Habilidades", rx, 498, rw, H - 526, S.habs.map(x => x.n + " (" + x.origem + "): " + semMarcas(x.t).replace(/\n+/g, " ")).join("\n"));
    page();
    area("Cartas de domínio", M, 40, CW, 430, S.cartas.map(x => x.n + " (" + (ONDE[x.onde] || "reserva") + ") | " + linhaCarta(x) + (textoCarta(x) ? "\n" + semMarcas(textoCarta(x)).trim() : "")).join("\n\n"));
    area("Companheiro e evolução", M, 482, CW, H - 512, S.companheiro.concat(S.companheiro.length && S.evolucao.length ? [""] : [], S.evolucao).join("\n"));
    page();
    area("Descrição", M, 40, CW, 110, c.dhApar); area("Origem", M, 162, CW, 220, c.dhHist); area("Vínculos", M, 394, CW, 150, c.dhVinc); area("Anotações", M, 556, CW, H - 586, c.notes);
  }

  return {exporta, importa, modelo, eDaggerheart, impressa, pdf, resumo};
};
