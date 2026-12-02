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

  /* ---------- PDF editável, no desenho de uma folha só (cabeçalho, atributos, vida, armas, inventário) ---------- */
  const PERICIAS = {agi:["Correr","Saltar","Manobra"], for:["Quebrar","Esmagar","Agarrar"], acu:["Esconder","Roubar","Delicadeza"], ins:["Percepção","Sentido","Navegação"], pre:["Encantar","Performar","Enganar"], con:["Relembrar","Analisar","Compreender"]};
  async function pdf(c, K){
    const {header, area, head, stat, check, caps, txt, page, field, line, rect, blank, M, CW, H, W} = K, S = resumo(c), r = S.r, o = c.ouro || {};
    const nasce = (rot, x, y, w, v) => { blank(rot, x, y, w, v, 10); };
    page();
    /* cabeçalho */
    caps("Daggerheart", M, 42, 13, {f:K.B});
    nasce("Nome", M + 112, 22, 203, c.name || ""); nasce("Pronomes", M + 323, 22, 104, c.pron || "");
    nasce("Herança", M + 112, 50, 203, [S.anc, c.com].filter(Boolean).join(" · ")); nasce("Classe e subclasse", M + 323, 50, 104, c.cls ? c.cls + (c.sub ? " / " + c.sub : "") : "");
    stat("Nível", W - M - 62, 20, 62, 52, r.nivel, 22);
    /* evasão, armadura e atributos */
    stat("Evasão", M, 92, 56, 62, r.evasao ?? "", 20); stat("Armadura", M + 62, 92, 56, 62, r.armadura, 20);
    for (let i = 0; i < 12; i++) check(M + 128 + (i % 4) * 11, 96 + Math.floor(i / 4) * 11, i < int(c.armM) && i < r.armadura, 8);
    caps("marcas de armadura", M + 128, 138, 4.6, {col:K.SOFT});
    line(M + 176, 90, M + 176, 158, .6);
    const aw = (CW - 184) / 6;
    AT.forEach(([k, n], i) => {
      const x = M + 184 + i * aw;
      stat("", x + 1, 90, aw - 4, 46, sg(r.at[k]), 16); caps(n, x + aw / 2 - 1, 90 + 40.5, n.length > 9 ? 5 : 6, {c:true, col:K.SOFT});
      PERICIAS[k].forEach((p, j) => txt(p, x + aw / 2 - 2, 146 + j * 8.5, 6.2, {c:true, col:K.SOFT}));
    });
    /* coluna da esquerda */
    const lw = 246, rx = M + lw + 12, rw = CW - lw - 12;
    head("Pontos de Vida e Fadiga", M, 176, lw);
    [["Menor", "até " + (r.maior - 1), "marque 1 PV"], ["Alto", r.maior, "marque 2 PV"], ["Severo", r.grave, "marque 3 PV"]].forEach(([n, v, m], i) => {
      const x = M + i * 84; stat(n, x, 196, 76, 40, v, 14); caps(m, x + 38, 247, 5.5, {c:true, col:K.SOFT}); });
    const fila = (rot, y, total, marc) => { caps(rot, M, y + 7, 8, {f:K.B}); for (let i = 0; i < 12; i++){ const x = M + 40 + i * 16.5;
      if (i < total) check(x, y, i < marc, 11); else rect(x, y, 11, 11, .35, K.HAIR); } };
    fila("PV", 258, r.pvMax || 6, int(c.pvM)); fila("Fadiga", 280, r.pfMax, int(c.pfM));
    head("Esperança", M, 306, lw);
    for (let i = 0; i < 6; i++){ const x = M + 146 + i * 15; if (i < r.espMax) check(x, 326, i < int(c.dhEsp), 11); else rect(x, 326, 11, 11, .35, K.HAIR); }
    txt("Gaste Esperança para usar uma", M, 330, 7.2); txt("Experiência ou ajudar um aliado.", M, 339, 7.2);
    head("Experiências", M, 352, lw);
    for (let i = 0; i < 5; i++){ const y = 369 + i * 19, e = S.exps[i] || {}; field(M, y, lw - 46, 15, e.n || "", {size:9.5}); line(M, y + 15.5, M + lw - 44, y + 15.5, .5);
      field(M + lw - 38, y, 38, 15, e.n ? sg(int(e.v)) : "", {f:K.B, size:11, align:"Center"}); rect(M + lw - 38, y, 38, 15, .5); }
    head("Ouro", M, 470, lw);
    [["Punhados", 9, o.p], ["Bolsas", 9, o.b], ["Baús", 1, o.c]].forEach(([n, t, v], i) => { const x = M + (i ? (i === 1 ? 92 : 192) : 0);
      for (let k = 0; k < t; k++) check(x + k * 9.5, 490, k < int(v), 8); caps(n, x, 509, 5.5, {col:K.SOFT}); });
    area("Recursos de classe", M, 522, lw, H - 522 - 34, S.habs.filter(h => /Esperança|Multiclasse| · /.test(h.origem) || (c.cls && h.origem === c.cls)).map(h => h.n + ": " + semMarcas(h.t).replace(/\n+/g, " ")).join("\n"));
    /* coluna da direita */
    head("Armas ativas", rx, 176, rw);
    caps("proficiência", rx + rw - 118, 207, 6, {col:K.SOFT}); for (let i = 0; i < 6; i++) check(rx + rw - 66 + i * 11, 199, i < r.prof, 8);
    const arma = (rot, a, y) => {
      txt(rot, rx, y + 3, 10, {f:K.B});
      blank("nome", rx, y + 8, 112, a ? a.n : "", 10); blank("traço e alcance", rx + 118, y + 8, 100, a ? [a.atr, a.alc].filter(Boolean).join(" · ") : "", 8.5);
      blank("dado de dano", rx + 224, y + 8, rw - 224, a ? [DH.danoCom(a, r.prof), a.tipo].filter(Boolean).join(" ") : "", 9);
      field(rx, y + 34, rw, 22, a ? [a.maos, semMarcas(a.hab)].filter(Boolean).join(" · ") : "", {multi:true, size:7.5}); rect(rx, y + 34, rw, 22, .5); caps("recurso", rx, y + 63, 5.5, {col:K.SOFT}); };
    arma("Primária", c.dhArma1, 222); arma("Secundária", c.dhArma2, 292);
    head("Armadura ativa", rx, 366, rw);
    const ad = c.dhArmadura;
    blank("nome", rx, 384, 160, ad ? ad.n : "", 10); blank("pontos de armadura", rx + 168, 384, rw - 168, ad ? ad.pa + " (limiares base " + lista(ad.base).join("/") + ")" : "", 8.5);
    field(rx, 418, rw, 22, ad ? semMarcas(ad.hab) : "", {multi:true, size:7.5}); rect(rx, 418, rw, 22, .5); caps("recurso", rx, 447, 5.5, {col:K.SOFT});
    const itens = S.inv.map(x => (int(x.q, 1) > 1 ? int(x.q) + "× " : "") + x.n), nl = 17;
    head("Inventário", rx, 458, rw);
    for (let i = 0; i < nl; i++){ const y = 476 + i * 19; field(rx, y, rw, 14, itens[i] || "", {size:9}); line(rx, y + 15, rx + rw, y + 15, .4, K.HAIR); }
    const resto = itens.slice(nl);
    /* verso: cartas, habilidades e textos */
    page();
    area("Cartas de domínio", M, 36, CW, 330, S.cartas.map(x => x.n + " (" + (ONDE[x.onde] || "reserva") + ") | " + linhaCarta(x) + (textoCarta(x) ? "\n" + semMarcas(textoCarta(x)).trim() : "")).join("\n\n"));
    area("Habilidades", M, 378, CW, 190, S.habs.map(x => x.n + " (" + x.origem + "): " + semMarcas(x.t).replace(/\n+/g, " ")).join("\n"));
    area("Inventário (descrições)", M, 580, CW, H - 580 - 34, S.inv.map(x => (int(x.q, 1) > 1 ? int(x.q) + "× " : "") + x.n + (textoItem(x) ? ": " + semMarcas(textoItem(x)) : "")).join("\n") + (resto.length ? "" : ""));
    page();
    area("Companheiro e evolução", M, 36, CW, 150, S.companheiro.concat(S.companheiro.length && S.evolucao.length ? [""] : [], S.evolucao).join("\n"));
    area("Descrição", M, 198, CW, 100, c.dhApar); area("Origem", M, 310, CW, 170, c.dhHist); area("Vínculos", M, 492, CW, 110, c.dhVinc); area("Anotações", M, 614, CW, H - 614 - 34, c.notes);
  }

  return {exporta, importa, modelo, eDaggerheart, impressa, pdf, resumo};
};
