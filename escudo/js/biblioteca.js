/* Aba Biblioteca (#biblioteca): consulta de espécies, classes, subclasses, antecedentes, talentos, magias, equipamento,
   itens mágicos, monstros, condições e regras, separados por sistema: D&D 5.5 (2024), D&D 5.0 (2014), Guia de Xyleff, Guia do Satomi,
   Ordem Paranormal, Tormenta20 e, quando o pacote está importado, Daggerheart (js/biblioteca-dh.js).
   Cada verbete diz de onde veio: livro (protegido, uso pessoal), tabela resumida, conteúdo seu ou importado.
   Favoritos, histórico, comparação de dois verbetes e conteúdo próprio (com exportar/importar) ficam no navegador. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const D = ESCUDO.data || {}, L = D.livro || null, R = D.regras || null, DND = D.dnd || {}, CMB = D.combate || {};
  const X = D.xyleff || null, XG = D.xyleffGuia || null, SAT = D.satomi || null, OP = D.op || null, OPP = D.opPoderes || {}, T20 = D.t20 || null;
  const K_FAV = "escudo-bib-fav", K_HIST = "escudo-bib-hist", K_MEU = "escudo-bib-meu-v1";
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const ler = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } };
  const grava = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } };
  const uid = () => Math.random().toString(36).slice(2, 10);

  const CATS = [["especies","Espécies"],["comunidades","Comunidades"],["classes","Classes"],["subclasses","Subclasses"],["antecedentes","Antecedentes"],["talentos","Talentos"],["magias","Magias"],
    ["dominios","Domínios"],["cartas","Cartas"],["formas","Formas de fera"],["equipamento","Equipamento"],["itens","Itens mágicos"],["monstros","Monstros"],["ambientes","Ambientes"],["condicoes","Condições"],["combate","Combate"],["regras","Regras"]];
  const CATN = Object.fromEntries(CATS);
  const SO_DH = new Set(["comunidades", "dominios", "cartas", "formas", "ambientes"]);   // categorias que só existem no Daggerheart: sem conteúdo, a aba não aparece
  const EDN = {"2024":"5.5 (2024)", "2014":"5.0 (2014)", "":"Qualquer edição"};
  /* sistemas: o filtro da biblioteca. "2024" e "2014" são o D&D; os outros só aparecem quando os dados existem */
  const SIS = [["2024","D&D 5.5 (2024)","5.5"],["2014","D&D 5.0 (2014)","5.0"],["xyleff","Guia de Xyleff (D&D)","Xyl"],["satomi","Guia do Satomi (D&D)","Sat"],["op","Ordem Paranormal","OP"],["t20","Tormenta20","T20"],["dh","Daggerheart","DH"],["casa","Regras da casa","Casa"]];
  const SISN = Object.fromEntries(SIS.map(x => [x[0], x[1]])), SISC = Object.fromEntries(SIS.map(x => [x[0], x[2]]));
  /* nomes das categorias em cada sistema (null = o sistema não tem) */
  const CATSIS = {
    op:{especies:null, subclasses:"Trilhas", antecedentes:"Origens", talentos:"Poderes", magias:"Rituais", itens:null, monstros:"Ameaças", condicoes:null, combate:null},
    t20:{especies:"Raças", subclasses:null, antecedentes:"Origens", talentos:"Poderes", magias:null, itens:null, monstros:null, condicoes:null, combate:null},
    dh:{especies:"Ancestralidades", antecedentes:null, talentos:null, magias:null, equipamento:"Armas e armaduras", itens:"Tesouros", monstros:"Adversários", combate:null}
  };
  /* filtros a mais do Daggerheart, por categoria: campo de e.f e o texto de "todos" */
  const FX = {cartas:[["tipo","Qualquer tipo"],["dominio","Qualquer domínio"],["custo","Qualquer custo"]], subclasses:[["tipo","Qualquer classe"]], equipamento:[["tipo","Qualquer tipo"]],
    itens:[["tipo","Qualquer tipo"]], monstros:[["tipo","Qualquer tipo"]], ambientes:[["tipo","Qualquer tipo"]], regras:[["tipo","Qualquer capítulo"]]};
  const catN = k => (F.ed && CATSIS[F.ed] && CATSIS[F.ed][k]) || CATN[k];
  const LIC = {
    protegido:["Livro oficial", "Texto de livro com direitos autorais, guardado só para consulta pessoal."],
    tabela:["Tabela resumida", "Só os números de uma tabela do livro (nome, custo, peso, CA, PV...), sem o texto."],
    proprio:["Seu conteúdo", "Criado por você neste navegador."],
    importado:["Importado", "Veio de um arquivo que você importou."],
    casa:["Regra da casa", "Regra criada pelo mestre da mesa, que vale nas campanhas dele."],
    fas:["Conteúdo de fãs", "Material feito por fãs, guardado só para consulta pessoal."]
  };
  const FONTE = {"2024":"Livro do Jogador 2024", "2014":"Livro do Jogador 2014", xyleff:"Guia de Xyleff Sualky para Coisas Impensáveis", satomi:"Satomi's Guide to the World", op:"Ordem Paranormal RPG: livro básico", t20:"Tormenta20: livro básico", casa:"Regras da casa do Ded"};
  const COMBATE = /^(Ação|Ação Bônus|Reação|Acerto Crítico|Ataques? de Oportunidade|Atacar|Ataque|Cobertura|Iniciativa|Surpresa|Dano|Jogada de (Ataque|Dano)|Resistência|Vulnerabilidade|Imunidade|Pontos de Vida|Salvaguarda Contra Morte|Estável|Morto|Inconsciente|Nocauteando|Limiar de Dano|Correr|Desengajar|Esquivar|Esconder|Ajudar|Preparar|Usar Objeto|Usar Magia|Influenciar|Analisar|Procurar|Encontro|Cura|Tipos de Dano|Teste de D20|Vantagem|Concentração)/;

  /* ---------- índice ---------- */
  let BASE = null;
  const paras = t => String(t || "").split(/\n+/).filter(x => x.trim()).map(p => '<p>' + esc(p).replace(/^([^.]{3,48}\.)\s/, "<b>$1</b> ") + '</p>').join("");
  function magiaMeta(cab){
    const g = re => (cab.match(re) || [])[1] || "";
    const esc0 = (cab.match(/^\s*([A-Za-zÀ-ÿ]+)/) || [])[1] || "";
    return {escola: esc0 ? esc0[0].toUpperCase() + esc0.slice(1).toLowerCase() : "", classes: g(/^\s*[A-Za-zÀ-ÿ]+\s*\(([^)]+)\)/),
      tempo: g(/Tempo de Conjuração:\s*(.+?)\s*Alcance:/), alcance: g(/Alcance:\s*(.+?)\s*Componentes:/), comp: g(/Componentes:\s*(.+?)\s*Duração:/), dur: g(/Duração:\s*(.+)$/),
      conc: /Concentração/i.test(cab), ritual: /\britual\b/i.test(cab)};
  }
  function classesDaMagia(ed){   // data/magias.js: classe -> [truques, 1º, ...]
    const M = (D.magias || {})[ed] || {}, out = {};
    Object.entries(M).forEach(([cls, por]) => por.forEach((lista, lv) => lista.forEach(n => { (out[n] = out[n] || {lv, cls:[]}).cls.push(cls); })));
    return out;
  }
  function monta(){
    const E = [];
    const add = (cat, ed, n, extra) => E.push(Object.assign({id: cat + "|" + ed + "|" + n, cat, ed: /^20/.test(ed) ? ed : "", sis: ed, n, s:"", lv:null, lic:"protegido", fonte:FONTE[ed] || ""}, extra));
    ["2024", "2014"].forEach(ed => {
      // espécies e raças
      if (L && L.racas && L.racas[ed]) Object.entries(L.racas[ed]).forEach(([n, r]) => add("especies", ed, n, {s: ed === "2024" ? "Espécie" : "Raça" + (r.subs ? " · " + Object.keys(r.subs).length + " sub-raças" : ""),
        html: () => (r.cab ? '<p class="note">' + esc(r.cab) + '</p>' : "") + (r.tr || []).map(([t, x]) => '<h4>' + esc(t) + '</h4>' + paras(x)).join("") +
          (r.subs ? Object.entries(r.subs).map(([s, tr]) => '<h3>' + esc(s) + '</h3>' + tr.map(([t, x]) => '<h4>' + esc(t) + '</h4>' + paras(x)).join("")).join("") : "")}));
      else {
        const T = ed === "2024" ? DND.SPECIES24 : DND.RACES14;
        Object.entries(T || {}).forEach(([n, v]) => add("especies", ed, n, {lic:"tabela", s:"Deslocamento " + (Array.isArray(v) ? v[0] : v) + " m",
          html: () => '<p>Deslocamento: ' + (Array.isArray(v) ? v[0] : v) + ' m.' + (Array.isArray(v) ? ' Aumentos: ' + esc(Object.entries(v[1]).map(([a, b]) => a.toUpperCase() + " +" + b).join(", ")) + '.' : "") + '</p><p class="note">O texto completo aparece quando o arquivo do livro (data/livro.js) está presente.</p>'}));
      }
      // classes e subclasses
      if (L && L.classes && L.classes[ed]){
        const grupos = {};
        Object.entries(L.classes[ed]).forEach(([k, txt]) => { const [cls, sub, lv, nome] = k.split("|"); const g = sub ? cls + "|" + sub : cls; (grupos[g] = grupos[g] || {cls, sub, f:[]}).f.push([+lv, nome, txt]); });
        Object.values(grupos).forEach(g => { g.f.sort((a, b) => a[0] - b[0]);
          const html = () => g.f.map(([lv, nome, txt]) => '<h4>Nível ' + lv + ' · ' + esc(nome) + '</h4>' + paras(txt)).join("");
          if (g.sub) add("subclasses", ed, g.sub, {s: g.cls + " · a partir do nível " + g.f[0][0], lv: g.f[0][0], dono: g.cls, html});
          else add("classes", ed, g.cls, {s: g.f.length + " características", html});
        });
      } else {
        const C = (D.caracteristicas || {})[ed] || {};
        Object.entries(C).forEach(([cls, v]) => add("classes", ed, cls, {lic:"tabela", s:"Características por nível", html: () => '<ul>' + (v.base || []).map(([lv, n]) => '<li>Nível ' + lv + ': ' + esc(n) + '</li>').join("") + '</ul><p class="note">O texto de cada característica aparece quando o arquivo do livro está presente.</p>'}));
        Object.entries(ed === "2024" ? DND.SUB24 || {} : DND.SUB14 || {}).forEach(([cls, subs]) => subs.forEach(s => add("subclasses", ed, s, {lic:"tabela", s:cls, dono:cls, html: () => '<p>Subclasse de ' + esc(cls) + '.</p>'})));
      }
      // antecedentes
      const SK = Object.fromEntries((DND.SKILLS || []).map(([k, n]) => [k, n]));
      const pericias = s => String(s || "").split(" ").filter(Boolean).map(k => SK[k] || k).join(", ");
      if (ed === "2024") Object.entries(DND.BG24 || {}).forEach(([n, [at, sk, ft]]) => add("antecedentes", ed, n, {lic:"tabela", s:ft, html: () => '<dl class="bib-dl"><dt>Atributos</dt><dd>' + esc(at.split(" ").map(a => a[0].toUpperCase() + a.slice(1)).join(", ")) + '</dd><dt>Perícias</dt><dd>' + esc(pericias(sk)) + '</dd><dt>Talento de origem</dt><dd>' + esc(ft) + '</dd></dl>'}));
      else Object.entries(DND.BG14 || {}).forEach(([n, sk]) => add("antecedentes", ed, n, {lic:"tabela", s:pericias(sk), html: () => '<dl class="bib-dl"><dt>Perícias</dt><dd>' + esc(pericias(sk)) + '</dd></dl>'}));
      // talentos
      if (L && L.talentos && L.talentos[ed]) Object.entries(L.talentos[ed]).forEach(([n, t]) => add("talentos", ed, n, {s: t.cat ? "Talento " + t.cat.replace(/\s*\(.*$/, "") : "Talento", html: () => (t.cat ? '<p class="note">' + esc("Talento " + t.cat) + '</p>' : "") + paras(t.txt)}));
      // magias
      const porMagia = classesDaMagia(ed);
      if (L && L.magias && L.magias[ed]) Object.entries(L.magias[ed]).forEach(([n, m]) => {
        const x = magiaMeta(m.cab || ""), cls = x.classes || (porMagia[n] ? porMagia[n].cls.join(", ") : "");
        add("magias", ed, n, {lv: m.lv || 0, s: (m.lv ? m.lv + "º círculo" : "Truque") + (x.escola ? " · " + x.escola : "") + (x.conc ? " · C" : "") + (x.ritual ? " · R" : ""), escola: x.escola, conc: x.conc, ritual: x.ritual,
          html: () => '<dl class="bib-dl">' + [["Círculo", m.lv ? m.lv + "º" : "Truque"], ["Escola", x.escola], ["Tempo de conjuração", x.tempo], ["Alcance", x.alcance], ["Componentes", x.comp], ["Duração", x.dur], ["Classes", cls]].filter(r => r[1]).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>' + paras(m.txt)});
      });
      else Object.entries(porMagia).forEach(([n, x]) => add("magias", ed, n, {lic:"tabela", lv:x.lv, s:(x.lv ? x.lv + "º círculo" : "Truque") + " · " + x.cls.join(", "), html: () => '<p>' + (x.lv ? x.lv + 'º círculo' : 'Truque') + '. Classes: ' + esc(x.cls.join(", ")) + '.</p><p class="note">A descrição aparece quando o arquivo do livro está presente.</p>'}));
      // condições e regras
      if (R && R[ed]) Object.entries(R[ed]).forEach(([n, r]) => {
        const cat = r.tag === "Condição" ? "condicoes" : COMBATE.test(n) || r.tag === "Ação" ? "combate" : "regras";
        add(cat, ed, n, {s: r.tag || "Glossário", html: () => paras(r.txt)});
      });
    });
    // equipamento (tabelas do LdJ 2024)
    Object.entries(DND.WEAPONS || {}).forEach(([g, L2]) => L2.forEach(([n, dano, tipo, props, maestria, peso, preco]) => add("equipamento", "2024", n, {lic:"tabela", s:g.replace(/^Armas /, "Arma ") + " · " + dano + " " + tipo,
      html: () => '<dl class="bib-dl">' + [["Categoria", g], ["Dano", dano + " " + tipo], ["Propriedades", props], ["Maestria", maestria], ["Peso", peso], ["Preço", preco]].filter(r => r[1]).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>'})));
    Object.entries(DND.GEAR || {}).forEach(([g, L2]) => L2.forEach(([n, peso, preco, , desc]) => add("equipamento", "2024", n, {lic:"tabela", s:g + (desc ? " · " + desc.split(" · ")[0] : ""),
      html: () => '<dl class="bib-dl">' + [["Categoria", g], ["Efeito", desc], ["Peso", peso], ["Preço", preco]].filter(r => r[1]).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>'})));
    // monstros (só os números do Livro dos Monstros 2024)
    const TY = CMB.TYPES || {};
    String(CMB.MONSTERS_RAW || "").split("\n").filter(Boolean).forEach(l => { const [n, nd, t, ca, pv] = l.split("|"); const ndv = nd.includes("/") ? nd.split("/").reduce((a, b) => a / b) : +nd;
      add("monstros", "2024", n, {lic:"tabela", fonte:"Livro dos Monstros 2024", lv: ndv, s:"ND " + nd + " · " + (TY[t] || t), nd, ca:+ca, pv:+pv,
        html: () => '<dl class="bib-dl"><dt>Tipo</dt><dd>' + esc(TY[t] || t) + '</dd><dt>Nível de desafio</dt><dd>' + esc(nd) + (CMB.CRXP && CMB.CRXP[nd] != null ? ' (' + CMB.CRXP[nd].toLocaleString("pt-BR") + ' XP)' : "") + '</dd><dt>Classe de Armadura</dt><dd>' + ca + '</dd><dt>Pontos de Vida</dt><dd>' + pv + '</dd></dl>' +
          '<p class="note">Aqui ficam só os números para o combate. Para um bloco completo, crie a criatura em Monstros e NPCs.</p><div class="bt"><button type="button" class="go" data-bib-luta="' + esc(n) + '|' + ca + '|' + pv + '">Pôr no combate</button></div>'}); });
    sistemasExtras(add);
    casa(E);
    return E;
  }
  /* ---------- Guia de Xyleff, Guia do Satomi, Ordem Paranormal e Tormenta20 ---------- */
  const dl = rows => '<dl class="bib-dl">' + rows.filter(r => r[1] !== "" && r[1] != null).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>';
  const tabela = (cab, linhas) => '<div class="bib-tw"><table class="bib-tab"><thead><tr>' + cab.map(c => '<th>' + esc(c) + '</th>').join("") + '</tr></thead><tbody>' +
    linhas.map(l => '<tr>' + l.map(c => '<td>' + esc(c) + '</td>').join("") + '</tr>').join("") + '</tbody></table></div>';
  const AT = {for:"Força", des:"Destreza", con:"Constituição", int:"Inteligência", sab:"Sabedoria", car:"Carisma", agi:"Agilidade", pre:"Presença", vig:"Vigor"};
  const asiTxt = r => r.asiTxt || Object.entries(r.asi || {}).map(([k, v]) => (AT[k] || k) + " " + (v > 0 ? "+" : "") + v).join(", ");
  function racaHTML(r){
    return dl([["Aumento de atributos", asiTxt(r)], ["Tamanho", r.tam], ["Deslocamento", r.v ? r.v + " m" : ""]]) +
      (r.tr || []).map(([t, x]) => '<h4>' + esc(t) + '</h4>' + paras(x)).join("") +
      (r.subs || []).map(sb => '<h3>' + esc(sb.n) + '</h3>' + (asiTxt(sb) ? '<p class="note">' + esc(asiTxt(sb)) + '</p>' : "") + (sb.tr || []).map(([t, x]) => '<h4>' + esc(t) + '</h4>' + paras(x)).join("")).join("");
  }
  function sistemasExtras(add){
    /* Guia de Xyleff */
    if (X){
      const F0 = {lic:"fas"};
      const grupos = {};
      Object.entries(X.tx || {}).forEach(([k, txt]) => { const [cls, sub, lv, nome] = k.split("|"); const g = sub && sub !== cls ? cls + "|" + sub : cls; (grupos[g] = grupos[g] || {cls, sub: sub !== cls ? sub : "", f:[]}).f.push([+lv, nome, txt]); });
      Object.entries(X.classes || {}).forEach(([cls, c]) => { if (!grupos[cls]) grupos[cls] = {cls, sub:"", f:((X.car || {}).base || {})[cls] ? X.car.base[cls].map(([lv, n]) => [lv, n, ""]) : []}; });
      Object.values(grupos).forEach(g => { g.f.sort((a, b) => a[0] - b[0]);
        const html = () => (g.sub ? "" : (c => c ? dl([["Dado de vida", "d" + c.hd], ["Salvaguardas", (c.saves || []).map(a => AT[a] || a).join(", ")], ["Subclasses", ((X.subs || {})[g.cls] || []).join(", ")]]) : "")((X.classes || {})[g.cls])) +
          g.f.map(([lv, nome, txt]) => '<h4>Nível ' + lv + ' · ' + esc(nome) + '</h4>' + paras(txt)).join("");
        if (g.sub) add("subclasses", "xyleff", g.sub, Object.assign({s: g.cls + " · a partir do nível " + (g.f[0] ? g.f[0][0] : "?"), lv: g.f[0] ? g.f[0][0] : null, dono: g.cls, html}, F0));
        else add("classes", "xyleff", g.cls, Object.assign({s: "Classe nova · " + g.f.length + " características", html}, F0));
      });
      (X.talentos || []).forEach(t => add("talentos", "xyleff", t.n, Object.assign({s: t.cat || "Talento", html: () => (t.cat ? '<p class="note">' + esc(t.cat) + '</p>' : "") + paras(t.txt)}, F0)));
      Object.entries(X.armas || {}).forEach(([g, L2]) => L2.forEach(([n, dano, tipo, props, maestria, peso, preco]) => add("equipamento", "xyleff", n, Object.assign({s: g.replace(/^Guia de Xyleff · /, "") + (dano && dano !== "—" ? " · " + dano : "") + " " + tipo,
        html: () => dl([["Categoria", g.replace(/^Guia de Xyleff · /, "")], ["Dano", (dano && dano !== "—" ? dano + " " : "igual ao golpe desarmado, ") + tipo], ["Propriedades", props], ["Maestria", maestria], ["Peso", peso], ["Preço", preco]])}, F0))));
      Object.entries(X.gear || {}).forEach(([g, L2]) => L2.forEach(([n, peso, preco, , desc]) => add("equipamento", "xyleff", n, Object.assign({s: g.replace(/^Guia de Xyleff · /, "") + (desc ? " · " + desc.split(" · ")[0] : ""),
        html: () => dl([["Categoria", g.replace(/^Guia de Xyleff · /, "")], ["Efeito", desc], ["Peso", peso], ["Preço", preco]])}, F0))));
      const XS = X.sist || {};
      (XS.mats || []).forEach(m => add("equipamento", "xyleff", m.n, Object.assign({s: "Material · " + m.g + " · tier " + m.tier, html: () => dl([["Grupo", m.g], ["Tier", m.tier], ["Custo", m.custo], ["Dureza", m.dureza], ["Modificador", m.mod]]) + paras(m.desc)}, F0)));
      (XS.mods || []).forEach(m => add("equipamento", "xyleff", m.n, Object.assign({s: "Modificação · " + m.custo, html: () => dl([["Custo", m.custo], ["Compatível com", m.compat], ["Efeito", m.efeito]]) + paras(m.desc)}, F0)));
      (XS.bombas || []).forEach(b => add("equipamento", "xyleff", b.n, Object.assign({s: "Bomba · " + b.preco + (b.dano ? " · " + b.dano.dado + " " + b.dano.tipo : ""),
        html: () => dl([["Preço", b.preco], ["CD de fabricação", b.cd], ["Raio", b.raio], ["Resistência", b.teste], ["Dano", b.dano ? b.dano.dado + " " + b.dano.tipo : ""], ["Bombinha", b.danoBombinha ? b.danoBombinha.dado + " " + b.danoBombinha.tipo : ""], ["Receita", b.receita]]) + paras(b.efeito) + (b.bombinha ? '<h4>Bombinha</h4>' + paras(b.bombinha) : "")}, F0)));
      (XS.receitas || []).forEach(x => add("equipamento", "xyleff", x.n, Object.assign({s: "Receita herbácea · " + x.preco, html: () => dl([["Preço", x.preco], ["Ingredientes", x.ingTxt]]) + paras(x.ef)}, F0)));
      (XS.props || []).forEach(x => add("regras", "xyleff", x.n, Object.assign({s: "Propriedade de arma", html: () => paras(x.txt)}, F0)));
      (XS.maestrias || []).forEach(x => add("regras", "xyleff", x.n, Object.assign({s: "Maestria de arma", html: () => paras(x.txt)}, F0)));
      (XS.regras || []).forEach(x => add(/combate/i.test(x.cat) ? "combate" : "regras", "xyleff", x.n, Object.assign({s: x.cat, html: () => paras(x.txt)}, F0)));
      (XS.seq || []).forEach(x => add("regras", "xyleff", x.n, Object.assign({s: "Sequela ou traço inicial", html: () => paras(x.desc) + (x.mal ? '<h4>Malefício</h4>' + paras(x.mal) : "") + (x.ben ? '<h4>Benefício</h4>' + paras(x.ben) : "")}, F0)));
      Object.entries(XS.crit || {}).forEach(([t, tb]) => add("combate", "xyleff", "Crítico brutal: " + t, Object.assign({s: "Tabela de crítico (d20)", html: () => tabela(["d20", "Efeito", "Regra"], tb.map(e => [e.r[0] === e.r[1] ? e.r[0] : e.r[0] + "–" + e.r[1], e.n, e.txt])) + '<p class="note">Tirando 20 na tabela, escolha qualquer resultado e role de novo para somar.</p>'}, F0)));
      if ((XS.ramos || []).length) add("regras", "xyleff", "Ramos de ervas", Object.assign({s: "Herbalismo · tabela de forragear", html: () => tabela(["Cor", "d20", "Preço", "Descrição"], XS.ramos.map(x => [x.cor + " " + x.ic, x.dado, x.preco, x.desc]))}, F0));
      (XG || []).forEach(g => add("regras", "xyleff", "Guia: " + g.t, Object.assign({s: "Capítulo do guia · págs. " + g.a + "–" + g.b, guia: true,
        html: () => g.p.map(([pg, ...ps]) => '<h4>pág. ' + pg + '</h4>' + ps.map(x => '<p>' + esc(x) + '</p>').join("")).join("")}, F0)));
    }
    /* raças dos guias (o Satomi traz as do Xyleff marcadas com fonte) */
    if (SAT) Object.entries(SAT).forEach(([n, r]) => { const xy = r.fonte === "Xyleff";
      add("especies", xy ? "xyleff" : "satomi", n, {lic:"fas", s: "Raça" + (r.subs && r.subs.length ? " · " + r.subs.length + " sub-raças" : "") + (r.tam ? " · " + r.tam : ""), html: () => racaHTML(r)}); });
    /* Ordem Paranormal */
    if (OP){
      const T = {lic:"tabela"}, SK = Object.fromEntries((OP.OSK || []).map(([k, n]) => [k, n]));
      const pv = (a, at) => a ? a[0] + (at ? " + " + at : "") + " (+" + a[1] + (at ? " + " + at : "") + " a cada NEX)" : "";
      Object.entries(OP.OCLS || {}).forEach(([cls, c]) => {
        add("classes", "op", cls, Object.assign({s: "PV " + c.pv[0] + "+Vig · PE " + c.pe[0] + "+Pre · SAN " + c.san[0],
          html: () => dl([["Pontos de vida", pv(c.pv, "Vigor")], ["Pontos de esforço", pv(c.pe, "Presença")], ["Sanidade", pv(c.san, "")], ["Perícias", c.txt], ["Proficiências", c.prof], ["Trilhas", (c.tr || []).join(", ")]]) +
            ((OPP.classe || {})[cls] ? '<h4>Poderes de ' + esc(cls) + '</h4><p>' + esc(OPP.classe[cls].join(", ")) + '.</p>' : "")}, T));
        (c.tr || []).forEach(t => add("subclasses", "op", t, Object.assign({s: "Trilha de " + cls, dono: cls, lv: 10,
          html: () => '<p>Trilha de ' + esc(cls) + '.</p>' + ((OPP.trilha || {})[t] ? '<ul>' + OPP.trilha[t].map((h, i) => '<li>NEX ' + [10, 40, 65, 99][i] + '%: ' + esc(h) + '</li>').join("") + '</ul>' : "")}, T)));
      });
      Object.entries(OP.ORIG || {}).forEach(([n, [sk, poder]]) => add("antecedentes", "op", n, Object.assign({s: poder, html: () => dl([["Perícias treinadas", String(sk || "").split(" ").filter(Boolean).map(k => SK[k] || k).join(", ")], ["Poder", poder]])}, T)));
      const pre = n => { const x = (OPP.pre || {})[n]; if (!x) return ""; return [x.at ? (AT[x.at[0]] || x.at[0]) + " " + x.at[1] : "", x.nex ? "NEX " + x.nex + "%" : "", x.poder ? x.poder : "", x.txt || ""].filter(Boolean).join(", "); };
      Object.entries(OPP.classe || {}).forEach(([cls, L2]) => L2.forEach(n => add("talentos", "op", n, Object.assign({id: "talentos|op|" + cls + "|" + n, s: "Poder de " + cls + (pre(n) ? " · " + pre(n) : ""), html: () => dl([["Classe", cls], ["Pré-requisitos", pre(n) || "nenhum"]])}, T))));
      (OPP.paranormais || []).forEach(([n, el, p]) => add("talentos", "op", n, Object.assign({s: "Poder paranormal · " + el, html: () => dl([["Elemento", el], ["Pré-requisito", p || "nenhum"]])}, T)));
      (OPP.rituais || []).forEach(([n, el, c]) => add("magias", "op", n, Object.assign({lv: c, s: c + "º círculo · " + el, html: () => dl([["Círculo", c + "º"], ["Elemento", el]])}, T)));
      Object.entries(OP.OWPN || {}).forEach(([g, L2]) => L2.forEach(([n, cat, dano, crit, alc, tipo, esp]) => add("equipamento", "op", n, Object.assign({id: "equipamento|op|" + g + "|" + n, s: "Arma " + g.toLowerCase() + " · " + dano + " " + tipo.toLowerCase(),
        html: () => dl([["Tipo", g], ["Categoria", cat], ["Dano", dano + (OP.OWPN_ALT && OP.OWPN_ALT[n] ? " (" + OP.OWPN_ALT[n] + ")" : "")], ["Crítico", crit], ["Alcance", alc], ["Dano", tipo], ["Espaços", esp]])}, T))));
      Object.entries(OP.OGEAR || {}).forEach(([g, L2]) => L2.forEach(([n, cat, esp]) => add("equipamento", "op", n, Object.assign({id: "equipamento|op|" + g + "|" + n, s: g + " · categoria " + cat, html: () => dl([["Grupo", g], ["Categoria", cat], ["Espaços", esp]])}, T))));
      if (OP.PAT) add("regras", "op", "Patentes", Object.assign({s: "Limite de itens por categoria e crédito", html: () => tabela(["Patente", "Cat. I", "Cat. II", "Cat. III", "Cat. IV", "Crédito"], Object.entries(OP.PAT).map(([n, v]) => [n].concat(v)))}, T));
      const OT = CMB.OPTYPES || {};
      String(CMB.OPMON_RAW || "").split("\n").filter(Boolean).forEach(l => { const [n, vd, el, def, pv2] = l.split("|");
        add("monstros", "op", n, Object.assign({lv: +vd, s: "VD " + vd + " · " + (OT[el] || el), html: () => dl([["Elemento", OT[el] || el], ["Valor de desafio", vd], ["Defesa", def], ["Pontos de vida", pv2]]) +
          '<div class="bt"><button type="button" class="go" data-bib-luta="' + esc(n) + '|' + def + '|' + pv2 + '">Pôr no combate</button></div>'}, T)); });
    }
    /* Tormenta20 */
    if (T20){
      const T = {lic:"tabela"}, SK = Object.fromEntries((T20.TSK || []).map(([k, n]) => [k, n])), sk = l => (l || []).map(k => SK[k] || k).join(", ");
      Object.entries(T20.RACAS || {}).forEach(([n, r]) => add("especies", "t20", n, Object.assign({s: "Raça · " + Object.entries(r.mod || {}).map(([k, v]) => k === "n" ? "+1 em " + v + " à escolha" : k.toUpperCase() + " " + (v > 0 ? "+" : "") + v).join(", "),
        html: () => dl([["Atributos", Object.entries(r.mod || {}).map(([k, v]) => k === "n" ? "+1 em " + v + " atributos à escolha" : (AT[k] || k) + " " + (v > 0 ? "+" : "") + v).join(", ")]]) + (r.hab || []).map(([t, x]) => '<h4>' + esc(t) + '</h4>' + paras(x)).join("")}, T)));
      Object.entries(T20.CLASSES || {}).forEach(([n, c]) => add("classes", "t20", n, Object.assign({s: "PV " + c.pv + " · PM " + c.pm + " por nível",
        html: () => dl([["Pontos de vida", c.pv + " + Constituição (+" + c.pvn + " + Con por nível)"], ["Pontos de mana", c.pm + " por nível"], ["Perícias fixas", sk(c.fixas)], ["Perícias à escolha", c.extra + " entre " + sk(c.opc)], ["Proficiências", c.prof]]) +
          (c.niveis ? '<ul>' + c.niveis.split("|").map(x => { const [lv, t] = x.split(":"); return '<li>Nível ' + lv + ': ' + esc(t) + '</li>'; }).join("") + '</ul>' : "")}, T)));
      Object.entries(T20.ORIGENS || {}).forEach(([n, [pe, pod]]) => add("antecedentes", "t20", n, Object.assign({s: pod, html: () => dl([["Perícias", sk(pe)], ["Poderes", pod]]) + '<p class="note">A origem dá dois benefícios entre as perícias e poderes listados.</p>'}, T)));
      Object.entries(T20.ARMAS || {}).forEach(([g, L2]) => L2.forEach(([n, dano, crit, alc, tipo, esp, per]) => add("equipamento", "t20", n, Object.assign({id: "equipamento|t20|" + g + "|" + n, s: "Arma " + g.toLowerCase() + " · " + dano + " " + tipo.toLowerCase(),
        html: () => dl([["Categoria", g], ["Dano", dano], ["Crítico", crit], ["Alcance", alc], ["Tipo", tipo], ["Espaços", esp], ["Perícia", SK[per] || (per === "luta" ? "Luta" : per === "pont" ? "Pontaria" : per)]])}, T))));
      [["Armadura", T20.ARMADURAS], ["Escudo", T20.ESCUDOS]].forEach(([g, O]) => Object.entries(O || {}).forEach(([n, [def, pen, esp]]) => add("equipamento", "t20", n, Object.assign({s: g + " · Defesa +" + def, html: () => dl([["Tipo", g], ["Bônus na Defesa", "+" + def], ["Penalidade de armadura", pen], ["Espaços", esp]])}, T))));
      if ((T20.DEUSES || []).length) add("regras", "t20", "Deuses do Panteão", Object.assign({s: T20.DEUSES.length + " divindades", html: () => '<ul>' + T20.DEUSES.map(d => '<li>' + esc(typeof d === "string" ? d : d[0]) + '</li>').join("") + '</ul>'}, T));
    }
  }
  /* regras da casa (data/casa.js), em Markdown */
  function casa(E){
    (D.casa || []).forEach(r => E.push({id:"casa|" + r.n, cat:r.cat || "regras", ed:"", sis:"casa", n:r.n, s:r.s || "Regra da casa", lv:null, lic:"casa", fonte:FONTE.casa,
      html: () => '<div class="nv-md bib-md">' + (window.EscudoNotas && EscudoNotas.md ? EscudoNotas.md(r.md) : paras(r.md)) + '</div>'}));
  }
  function meus(){
    const E = [];
    ler(K_MEU, []).forEach(m => E.push({id:"meu|" + m.id, meu:m.id, cat:m.cat, ed:/^20/.test(m.ed || "") ? m.ed : "", sis:m.ed || "", n:m.n, s:(m.lv != null && m.lv !== "" ? (m.cat === "magias" ? (+m.lv ? m.lv + "º círculo" : "Truque") : "Nível " + m.lv) + " · " : "") + (m.fonte || LIC[m.imp ? "importado" : "proprio"][0]),
      lv: m.lv === "" || m.lv == null ? null : +m.lv, lic: m.imp ? "importado" : "proprio", fonte: m.fonte || "", html: () => paras(m.txt)}));
    (ESCUDO.itens ? ESCUDO.itens.lista() : []).forEach(i => E.push({id:"item|" + i.id, cat:"itens", ed:"", sis:"", n:i.name || "Sem nome", s:[i.type, i.rarity, i.attune ? "sintonização" : ""].filter(Boolean).join(" · "), lic:"proprio", fonte:"Criador de itens",
      html: () => '<dl class="bib-dl">' + [["Tipo", [i.type, i.sub].filter(Boolean).join(", ")], ["Raridade", i.rarity], ["Sintonização", i.attune ? "Sim" + (i.attreq ? " (" + i.attreq + ")" : "") : "Não"], ["Cargas", i.charges ? i.charges + (i.recharge ? " · recarga: " + i.recharge : "") : ""], ["Peso", i.weight], ["Valor", i.value]].filter(r => r[1]).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>' + paras(String(i.desc || "").replace(/\*\*/g, "")) + (i.flavor ? '<p class="note"><i>' + esc(i.flavor) + '</i></p>' : "") +
        '<div class="bt"><button type="button" data-bib-item="' + i.id + '">Abrir no criador de itens</button></div>'}));
    (ESCUDO.criaturas ? ESCUDO.criaturas.lista() : []).forEach(m => E.push({id:"cri|" + m.id, cat:"monstros", ed:"", sis:"", n:m.n || "Sem nome", s:["ND " + (m.nd || "?"), m.tipo, m.rel].filter(Boolean).join(" · "), lic:"proprio", fonte:"Monstros e NPCs", lv: m.nd ? (String(m.nd).includes("/") ? String(m.nd).split("/").reduce((a, b) => a / b) : +m.nd) : null,
      html: () => (ESCUDO.criaturas.bloco ? ESCUDO.criaturas.bloco(m, false) : "") + '<div class="bt"><button type="button" data-bib-cri="' + m.id + '">Abrir em Monstros e NPCs</button></div>'}));
    return E;
  }
  let DHE = [];   // verbetes do pacote do Daggerheart
  const todas = () => { if (!BASE) BASE = monta(); return BASE.concat(DHE, meus()); };
  const acha = id => todas().find(e => e.id === id);
  /* texto do verbete para a busca, sem as marcações; os verbetes fixos guardam o resultado */
  const TXT = new WeakMap();
  function texto(e){
    let t = TXT.get(e);
    if (t == null){ t = e.html ? norm(e.html().replace(/<\/?(b|i|em|strong|span)\b[^>]*>/g, "").replace(/<[^>]+>/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&")).replace(/\s+/g, " ") : ""; TXT.set(e, t); }
    return t;
  }

  /* ---------- tela ---------- */
  const main = document.createElement("main"); main.id = "view-biblioteca"; main.hidden = true; main.className = "bib";
  (document.getElementById("view-notas") || document.body).insertAdjacentElement("afterend", main);
  ESCUDO.extraViews = Object.assign(ESCUDO.extraViews || {}, {biblioteca:"view-biblioteca"});
  const F = Object.assign({q:"", cat:"", ed:"", lv:"", vista:"todos", x:{}, lim:150}, ler("escudo-bib-filtro", {}), {q:"", lim:150});
  if (!F.x || typeof F.x !== "object") F.x = {};
  let espera = true;   // até o pacote ser lido pela primeira vez, os filtros salvos do Daggerheart não são limpos
  const modoDH = () => F.ed === "dh" || SO_DH.has(F.cat), aguarda = () => espera && modoDH();
  let aberto = null, cmp = [], editando = null, pronto = false, msgT;
  const salvaF = () => grava("escudo-bib-filtro", {cat:F.cat, ed:F.ed, lv:F.lv, vista:F.vista, x:F.x});
  function esqueleto(){
    main.innerHTML = '<div class="bib-top"><h2>Biblioteca</h2><div class="bib-f">' +
      '<input type="search" id="bib-q" placeholder="Buscar por nome ou texto…" aria-label="Buscar na biblioteca">' +
      '<select id="bib-ed" aria-label="Sistema"></select>' +
      '<select id="bib-lv" aria-label="Nível"></select><span class="bib-fx" id="bib-fx" hidden></span>' +
      '<div class="bib-vis" role="radiogroup" aria-label="Mostrar">' + [["todos","Tudo"],["fav","★ Favoritos"],["hist","Vistos"],["meus","Meus"]].map(([v, t]) => '<label><input type="radio" name="bib-vis" value="' + v + '"> ' + t + '</label>').join("") + '</div>' +
      '<button type="button" id="bib-novo">+ Conteúdo próprio</button><button type="button" id="bib-exp">Exportar o meu</button><label class="pt-up btn">Importar<input type="file" id="bib-imp" accept=".json,application/json" hidden></label></div>' +
      '<div class="bib-cats" role="tablist" aria-label="Categorias"><button type="button" role="tab" data-cat="">Tudo</button>' + CATS.map(([k, t]) => '<button type="button" role="tab" data-cat="' + k + '">' + t + '</button>').join("") + '</div>' +
      '<p class="bib-guia" id="bib-guia" hidden>Do Guia de Xyleff também: <a href="#guia">ferramentas do guia</a> (rolar crítico brutal, forragear ramos, receitas com o que você tem, bombas e preço de modificações).</p></div>' +
      '<div class="bib-body"><div class="bib-lista"><p class="bib-cont" id="bib-cont" role="status"></p><div id="bib-l" role="listbox" aria-label="Verbetes"></div></div><article class="bib-ver" id="bib-ver" tabindex="-1"></article></div><div class="msg" id="bib-msg" role="status"></div>';
    pronto = true;
  }
  const $ = id => document.getElementById(id);
  const fav = () => ler(K_FAV, []), hist = () => ler(K_HIST, []);
  const sistemas = () => { const tem = new Set(todas().map(e => e.sis)); return SIS.filter(x => tem.has(x[0])).map(x => [x[0], x[1]]); };
  function opcoes(){
    const S = sistemas();
    if (F.ed === "dh" && !S.some(x => x[0] === "dh")){ if (espera) S.push(["dh", SISN.dh]); else F.ed = ""; }
    $("bib-ed").innerHTML = '<option value="">Todos os sistemas</option>' + S.map(([v, t]) => '<option value="' + v + '">' + esc(t) + '</option>').join("");
    $("bib-ed").value = F.ed;
  }
  /* troca os nomes das abas pelo vocabulário do sistema e esconde as que ele não tem */
  function abas(){
    const tem = new Set(todas().filter(e => !F.ed || e.sis === F.ed).map(e => e.cat));
    main.querySelectorAll('.bib-cats [data-cat]').forEach(b => { const k = b.dataset.cat; if (!k) return; b.textContent = catN(k); b.hidden = (!!F.ed || SO_DH.has(k)) && !tem.has(k); });
    if (!aguarda() && F.cat && !tem.has(F.cat) && (F.ed || SO_DH.has(F.cat))){ F.cat = ""; }
    const g = $("bib-guia"); if (g) g.hidden = !(F.ed === "xyleff" && (ESCUDO.extraViews || {}).guia);
  }
  function filtrados(){
    const q = norm(F.q).trim(), fv = new Set(fav()), H = hist();
    let E = todas();
    if (F.vista === "fav") E = E.filter(e => fv.has(e.id));
    if (F.vista === "meus") E = E.filter(e => e.lic === "proprio" || e.lic === "importado");
    if (F.cat) E = E.filter(e => e.cat === F.cat);
    if (F.ed) E = E.filter(e => !e.sis || e.sis === F.ed);
    if (modoDH()) (FX[F.cat] || []).forEach(([k]) => { if (F.x[k]) E = E.filter(e => e.f && e.f[k] === F.x[k]); });
    if (F.lv !== "" && F.lv != null) E = E.filter(e => e.lv != null && (modoDH() ? String(e.lv) === F.lv : e.sis === "dh" ? false : F.cat === "monstros" ? (e.sis === "op" ? faixaVD(e.lv) : faixaND(e.lv)) === F.lv : String(e.lv) === F.lv));
    if (q){
      const peso = e => norm(e.n) === q ? 0 : norm(e.n).startsWith(q) ? 1 : norm(e.n).includes(q) ? 2 : 3;
      E = E.filter(e => norm(e.n).includes(q) || norm(e.s).includes(q) || (q.length > 3 && texto(e).includes(q)));
      E.sort((a, b) => peso(a) - peso(b) || a.n.localeCompare(b.n, "pt"));
    } else if (F.vista === "hist"){ const pos = new Map(H.map((id, i) => [id, i])); E = E.filter(e => pos.has(e.id)).sort((a, b) => pos.get(a.id) - pos.get(b.id)); }
    else E.sort((a, b) => (a.lv ?? -1) - (b.lv ?? -1) || a.n.localeCompare(b.n, "pt"));
    return E;
  }
  const faixaND = v => v < 1 ? "0" : v <= 4 ? "1-4" : v <= 10 ? "5-10" : v <= 16 ? "11-16" : "17+";
  const faixaVD = v => v <= 40 ? "vd40" : v <= 100 ? "vd100" : v <= 200 ? "vd200" : "vd201";
  function niveis(){
    extras();
    if (aguarda()) return;
    const s = $("bib-lv"), c = F.cat;
    let ops = [["", c === "magias" ? "Qualquer círculo" : c === "monstros" ? (F.ed === "op" ? "Qualquer VD" : "Qualquer ND") : c === "subclasses" ? "Qualquer nível" : "Nível"]];
    if (modoDH()){
      const V = c ? [...new Set(DHE.filter(e => e.cat === c && e.lv != null).map(e => e.lv))].sort((a, b) => a - b) : [];
      ops = [["", c === "cartas" || !V.length ? (V.length ? "Qualquer nível" : "Nível") : "Qualquer patamar"]].concat(V.map(v => [String(v), c === "cartas" ? v + "º nível" : v + "º patamar"]));
    }
    else if (c === "magias" && F.ed === "op") ops = ops.concat(Array.from({length:4}, (_, i) => [String(i + 1), (i + 1) + "º círculo"]));
    else if (c === "magias") ops = ops.concat([["0","Truques"]], Array.from({length:9}, (_, i) => [String(i + 1), (i + 1) + "º círculo"]));
    else if (c === "monstros" && F.ed === "op") ops = ops.concat([["vd40","VD até 40"],["vd100","VD 41 a 100"],["vd200","VD 101 a 200"],["vd201","VD acima de 200"]]);
    else if (c === "monstros") ops = ops.concat([["0","ND menor que 1"],["1-4","ND 1 a 4"],["5-10","ND 5 a 10"],["11-16","ND 11 a 16"],["17+","ND 17 ou mais"]]);
    else if (c === "subclasses") ops = ops.concat([["1","Nível 1"],["2","Nível 2"],["3","Nível 3"]]);
    s.innerHTML = ops.map(([v, t]) => '<option value="' + v + '">' + t + '</option>').join("");
    s.disabled = ops.length === 1; if (!ops.some(o => o[0] === F.lv)) F.lv = ""; s.value = F.lv;
  }
  function extras(){
    const box = $("bib-fx"), L2 = modoDH() && !espera ? FX[F.cat] || [] : [], X2 = {};
    box.innerHTML = L2.map(([k, t]) => {
      const V = [...new Set(DHE.filter(e => e.cat === F.cat && e.f && e.f[k]).map(e => e.f[k]))].sort((a, b) => a.localeCompare(b, "pt", {numeric:true}));
      if (V.includes(F.x[k])) X2[k] = F.x[k];
      return '<select data-fx="' + k + '" aria-label="' + t + '"><option value="">' + t + '</option>' + V.map(v => '<option value="' + esc(v) + '"' + (v === X2[k] ? " selected" : "") + '>' + (k === "custo" ? "Custo " : "") + esc(v) + '</option>').join("") + '</select>';
    }).join("");
    box.hidden = !L2.length;
    if (!aguarda()) F.x = X2;
  }
  function lista(){
    const E = filtrados(), fv = new Set(fav());
    $("bib-cont").textContent = E.length ? E.length.toLocaleString("pt-BR") + " verbete" + (E.length > 1 ? "s" : "") + (F.cat ? " em " + catN(F.cat) : "") + (F.ed ? " · " + SISN[F.ed] : "") : "";
    $("bib-l").innerHTML = E.length ? E.slice(0, F.lim).map(e => '<button type="button" role="option" class="bib-it" data-id="' + esc(e.id) + '" aria-selected="' + (e.id === aberto) + '"><span><b>' + esc(e.n) + '</b>' + (fv.has(e.id) ? ' <i class="bib-star" aria-label="favorito">★</i>' : "") + '<small>' + esc((F.cat ? "" : (e.sis === "dh" ? CATSIS.dh[e.cat] || CATN[e.cat] : catN(e.cat)) + " · ") + e.s) + '</small></span><em>' + (e.sis ? SISC[e.sis] || "" : "") + '</em></button>').join("") +
      (E.length > F.lim ? '<button type="button" class="bib-mais" id="bib-mais">Mostrar mais ' + Math.min(150, E.length - F.lim) + '</button>' : "")
      : '<p class="bib-vazio">' + (aguarda() ? "Abrindo o pacote do Daggerheart…" : F.vista === "fav" ? "Nenhum favorito ainda. Abra um verbete e marque ★." : F.vista === "hist" ? "Você ainda não abriu nenhum verbete." : F.vista === "meus" ? "Nenhum conteúdo seu. Use “+ Conteúdo próprio”, o criador de itens ou Monstros e NPCs." : !L && /^(talentos|magias|classes|subclasses|especies)$/.test(F.cat) ? "Sem o arquivo do livro (data/livro.js) esta categoria fica só com as tabelas." : "Nada encontrado com esses filtros.") + '</p>';
    main.querySelectorAll("[data-cat]").forEach(b => b.setAttribute("aria-selected", String(b.dataset.cat === F.cat)));
    main.querySelectorAll('[name="bib-vis"]').forEach(r => r.checked = r.value === F.vista);
  }
  function verbete(e, comp){
    const ehFav = fav().includes(e.id), [lic, licT] = LIC[e.lic] || LIC.protegido;
    return '<div class="bib-v"><header><span class="kicker">' + esc((CATSIS[e.sis] && CATSIS[e.sis][e.cat]) || CATN[e.cat] || e.cat) + (e.sis && SISN[e.sis] ? " · " + esc(SISN[e.sis]) : "") + '</span><h3>' + esc(e.n) + (e.linha ? '<span class="bib-linha"> | ' + esc(e.linha) + '</span>' : "") + '</h3>' +
      '<p class="bib-src"><span class="bib-lic bib-' + e.lic + '" title="' + esc(licT) + '">' + lic + '</span>' + (e.fonte ? ' ' + esc(e.fonte) : "") + '</p>' +
      (comp ? "" : '<div class="bt"><button type="button" id="bib-fav" aria-pressed="' + ehFav + '">' + (ehFav ? "★ Favorito" : "☆ Favoritar") + '</button>' +
        '<button type="button" id="bib-cmp">' + (cmp.length === 1 && cmp[0] !== e.id ? "Comparar com " + esc((acha(cmp[0]) || {}).n || "") : cmp.includes(e.id) ? "Tirar da comparação" : "Comparar") + '</button>' +
        (e.meu ? '<button type="button" id="bib-edit">Editar</button><button type="button" id="bib-del">Apagar</button>' : "") + '</div>') +
      '</header><div class="bib-txt">' + (e.html ? e.html() : "") + '</div></div>';
  }
  function ver(){
    const v = $("bib-ver");
    if (editando){ v.innerHTML = formulario(editando); return; }
    if (cmp.length === 2){ const a = acha(cmp[0]), b = acha(cmp[1]);
      if (a && b){ v.innerHTML = '<div class="bib-cmpbar"><b>Comparando</b><button type="button" id="bib-cmp-x">Fechar comparação</button></div><div class="bib-2">' + verbete(a, true) + verbete(b, true) + '</div>'; return; } cmp = []; }
    const e = aberto && acha(aberto);
    v.innerHTML = e ? verbete(e) : '<div class="bib-intro"><h3>Consulta rápida</h3><p>Escolha o sistema e uma categoria e abra um verbete. Use ★ para guardar os que você consulta sempre e “Comparar” para ver dois lado a lado.</p>' +
      '<ul><li><span class="bib-lic bib-protegido">Livro oficial</span> texto de livro protegido, guardado para consulta pessoal.</li><li><span class="bib-lic bib-tabela">Tabela resumida</span> só números de tabela, sem texto do livro.</li><li><span class="bib-lic bib-proprio">Seu conteúdo</span> criado por você.</li><li><span class="bib-lic bib-importado">Importado</span> veio de um arquivo seu.</li><li><span class="bib-lic bib-fas">Conteúdo de fãs</span> guias feitos por fãs (Xyleff, Satomi).</li></ul></div>';
  }
  function formulario(m){
    return '<form class="bib-form" id="bib-form"><h3>' + (m.id ? "Editar conteúdo próprio" : "Novo conteúdo próprio") + '</h3>' +
      '<label>Nome<input id="bf-n" required value="' + esc(m.n || "") + '"></label>' +
      '<div class="bib-f2"><label>Categoria<select id="bf-cat">' + CATS.filter(c => c[0] !== "itens" && (DHE.length || !SO_DH.has(c[0]) || m.cat === c[0])).map(([k, t]) => '<option value="' + k + '"' + (m.cat === k ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label>' +
      '<label>Sistema<select id="bf-ed"><option value="">Qualquer</option>' + SIS.filter(x => x[0] !== "dh" || DHE.length || m.ed === "dh").map(([v, t]) => '<option value="' + v + '"' + (m.ed === v ? " selected" : "") + '>' + esc(t) + '</option>').join("") + '</select></label>' +
      '<label>Nível ou círculo<input id="bf-lv" type="number" min="0" max="30" value="' + esc(m.lv ?? "") + '"></label></div>' +
      '<label>Fonte (opcional)<input id="bf-fonte" value="' + esc(m.fonte || "") + '" placeholder="Ex.: minha campanha, homebrew do grupo"></label>' +
      '<label>Texto<textarea id="bf-txt" rows="10" placeholder="Um parágrafo por linha. “Nome. texto” deixa o começo em negrito.">' + esc(m.txt || "") + '</textarea></label>' +
      '<div class="bt"><button type="submit" class="go">Salvar</button><button type="button" id="bf-x">Cancelar</button></div></form>';
  }
  function abre(id, semHist){
    aberto = id; editando = null;
    if (!semHist){ const H = hist().filter(x => x !== id); H.unshift(id); grava(K_HIST, H.slice(0, 40)); }
    lista(); ver();
    if (window.matchMedia && window.matchMedia("(max-width: 820px)").matches) $("bib-ver").scrollIntoView?.({behavior:"smooth"});
  }
  function msg(m){ const t = $("bib-msg"); if (!t) return; t.textContent = m; clearTimeout(msgT); msgT = setTimeout(() => t.textContent = "", 5000); }
  function render(){ if (!pronto) esqueleto(); if (F.ed && !SISN[F.ed]) F.ed = ""; $("bib-q").value = F.q; opcoes(); abas(); niveis(); lista(); if (!editando || !$("bib-form")) ver(); }
  /* troca os verbetes do pacote; [] quando não há pacote. Favoritos e histórico ficam guardados pelo id. */
  function pacote(E){
    DHE = E; espera = false;
    cmp = cmp.filter(acha); if (aberto && !acha(aberto)) aberto = null;
    if (pronto) render();
    document.dispatchEvent(new CustomEvent("escudo:biblioteca"));
  }

  main.addEventListener("input", e => {
    if (e.target.id === "bib-q"){ F.q = e.target.value; F.lim = 150; lista(); }
  });
  main.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "bib-ed"){ F.ed = t.value; F.lim = 150; salvaF(); abas(); niveis(); lista(); }
    else if (t.dataset.fx){ F.x[t.dataset.fx] = t.value; F.lim = 150; salvaF(); lista(); }
    else if (t.id === "bib-lv"){ F.lv = t.value; salvaF(); lista(); }
    else if (t.name === "bib-vis"){ F.vista = t.value; salvaF(); lista(); }
    else if (t.id === "bib-imp"){ const f = t.files[0]; t.value = ""; if (f) f.text().then(importa).catch(() => msg("Não deu para ler o arquivo.")); }
  });
  main.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.cat != null && b.getAttribute("role") === "tab"){ F.cat = b.dataset.cat; F.lim = 150; salvaF(); niveis(); lista(); }
    else if (b.dataset.id) abre(b.dataset.id);
    else if (b.id === "bib-mais"){ F.lim += 150; lista(); }
    else if (b.id === "bib-fav"){ const L2 = fav(), i = L2.indexOf(aberto); if (i < 0) L2.unshift(aberto); else L2.splice(i, 1); grava(K_FAV, L2); lista(); ver(); }
    else if (b.id === "bib-cmp"){ if (cmp.includes(aberto)) cmp = cmp.filter(x => x !== aberto); else { cmp.push(aberto); cmp = cmp.slice(-2); } if (cmp.length === 1) msg("Abra outro verbete e clique em “Comparar com…”."); ver(); }
    else if (b.id === "bib-cmp-x"){ cmp = []; ver(); }
    else if (b.id === "bib-novo"){ editando = {cat: F.cat && F.cat !== "itens" ? F.cat : "regras", ed: F.ed}; ver(); $("bf-n")?.focus(); }
    else if (b.id === "bib-edit"){ const m = ler(K_MEU, []).find(x => "meu|" + x.id === aberto); if (m){ editando = Object.assign({}, m); ver(); } }
    else if (b.id === "bib-del"){ if (b.dataset.sim){ grava(K_MEU, ler(K_MEU, []).filter(x => "meu|" + x.id !== aberto)); aberto = null; lista(); ver(); msg("Apagado."); } else { b.dataset.sim = "1"; b.textContent = "Confirmar: apagar de vez"; } }
    else if (b.id === "bf-x"){ editando = null; ver(); }
    else if (b.id === "bib-exp") exporta();
    else if (b.dataset.bibItem && ESCUDO.itens) ESCUDO.itens.abrir(b.dataset.bibItem);
    else if (b.dataset.bibCri && ESCUDO.criaturas) ESCUDO.criaturas.abrir(b.dataset.bibCri);
    else if (b.dataset.bibLuta && ESCUDO.combate){ const [n, ca, pv] = b.dataset.bibLuta.split("|"); ESCUDO.combate.poe({name:n, ac:+ca, hp:+pv}); msg(n + " entrou no combate."); }
  });
  main.addEventListener("submit", e => {
    if (e.target.id !== "bib-form") return; e.preventDefault();
    const n = $("bf-n").value.trim(); if (!n) return;
    const L2 = ler(K_MEU, []), x = editando.id ? L2.find(y => y.id === editando.id) : null;
    const dados = {n, cat:$("bf-cat").value, ed:$("bf-ed").value, lv:$("bf-lv").value === "" ? "" : +$("bf-lv").value, fonte:$("bf-fonte").value.trim(), txt:$("bf-txt").value, upd:Date.now()};
    let id;
    if (x){ Object.assign(x, dados); id = x.id; } else { id = uid(); L2.push(Object.assign({id}, dados)); }
    if (!grava(K_MEU, L2)){ msg("Não deu para salvar no navegador."); return; }
    editando = null; opcoes(); abas(); abre("meu|" + id); msg("Salvo.");
  });
  function exporta(){
    const L2 = ler(K_MEU, []);
    if (!L2.length){ msg("Você ainda não tem conteúdo próprio para exportar."); return; }
    const nome = "escudo-biblioteca-" + new Date().toISOString().slice(0, 10) + ".json";
    ESCUDO.salvar(nome, new Blob([JSON.stringify({app:"escudo-biblioteca", versao:1, itens:L2.map(({imp, ...r}) => r)}, null, 1)], {type:"application/json"})).then(() => msg("Exportado: " + nome + ".")).catch(() => msg("Não deu para salvar o arquivo."));
  }
  function importa(txt){
    let o; try { o = JSON.parse(txt); } catch(e){ msg("O arquivo não é um JSON válido."); return; }
    const arr = Array.isArray(o) ? o : o && Array.isArray(o.itens) ? o.itens : null;
    if (!arr){ msg("Esse arquivo não tem conteúdo da biblioteca."); return; }
    const L2 = ler(K_MEU, []), ok = arr.filter(x => x && typeof x.n === "string" && x.n.trim() && CATN[x.cat]).map(x => ({id:uid(), n:String(x.n).slice(0, 200), cat:x.cat, ed:SISN[x.ed] ? x.ed : "", lv:x.lv === "" || x.lv == null || isNaN(+x.lv) ? "" : +x.lv, fonte:String(x.fonte || "").slice(0, 200), txt:String(x.txt || ""), imp:true, upd:Date.now()}));
    if (!ok.length){ msg("Nenhum verbete válido no arquivo."); return; }
    if (!grava(K_MEU, L2.concat(ok))){ msg("Não deu para salvar no navegador."); return; }
    F.vista = "meus"; lista(); msg(ok.length + " verbete(s) importado(s).");
  }

  document.addEventListener("escudo:tela", e => { if (e.detail.tela === "biblioteca") render(); });
  /* o link do Guia de Xyleff abre a biblioteca já no sistema do guia */
  document.addEventListener("click", e => { if (e.target.closest && e.target.closest("[data-bib-xyl]")){ F.ed = "xyleff"; F.cat = ""; F.q = ""; salvaF(); if (pronto) render(); } }, true);

  ESCUDO.biblioteca = {
    total: () => todas().length,
    busca(q, n){ const t = norm(q).trim(); if (t.length < 2) return [];
      return todas().filter(e => norm(e.n).includes(t)).sort((a, b) => (norm(a.n).startsWith(t) ? 0 : 1) - (norm(b.n).startsWith(t) ? 0 : 1) || a.n.length - b.n.length).slice(0, n || 20)
        .map(e => ({id:e.id, n:e.n, s:((CATSIS[e.sis] && CATSIS[e.sis][e.cat]) || CATN[e.cat]) + (e.sis && SISC[e.sis] ? " · " + SISC[e.sis] : "") + (e.s ? " · " + e.s : "")})); },
    abrir(id){ const e = acha(id); if (!e) return; location.hash = "#biblioteca"; if (!pronto) esqueleto(); F.cat = e.cat; F.q = ""; F.lv = ""; F.x = {}; F.vista = "todos"; if (F.ed && e.sis && e.sis !== F.ed) F.ed = e.sis; render(); abre(id); },
    sistema(s){ if (!pronto) esqueleto(); F.ed = SISN[s] ? s : ""; F.q = ""; salvaF(); render(); },
    categoria(c){ if (!pronto) esqueleto(); F.cat = CATN[c] ? c : ""; F.q = ""; F.vista = "todos"; salvaF(); render(); },
    verbete: id => acha(id), pacote,
    magia(ed, nome){ return acha("magias|" + ed + "|" + nome); },
    regra(ed, nome){ return acha("condicoes|" + ed + "|" + nome) || acha("combate|" + ed + "|" + nome) || acha("regras|" + ed + "|" + nome); }
  };
})();
