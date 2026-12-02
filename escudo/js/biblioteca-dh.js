/* Daggerheart na Biblioteca: transforma o pacote importado em verbetes. Aqui só há código;
   os textos e as tabelas ficam no pacote (js/pacotes.js). Sem pacote, nada aparece.
   O id de cada verbete é "dh|lista|nome" (cartas usam o número), para os favoritos sobreviverem à troca do pacote. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const lista = v => Array.isArray(v) ? v.filter(x => x != null) : [];
  const num = v => v === null || v === "" || isNaN(+v) ? null : +v;
  const sinal = v => num(v) === null ? v : (+v >= 0 ? "+" : "−") + Math.abs(+v);
  const junta = (...p) => p.filter(x => x || x === 0).join(" · ");
  const cabe = s => s ? String(s)[0].toUpperCase() + String(s).slice(1) : "";
  const md = t => t ? '<div class="nv-md bib-md">' + (window.EscudoNotas ? EscudoNotas.md(t) : '<p>' + esc(t) + '</p>') + '</div>' : "";
  const dl = L => '<dl class="bib-dl">' + L.filter(r => r[1] !== "" && r[1] != null).map(([a, b]) => '<dt>' + a + '</dt><dd>' + esc(b) + '</dd>').join("") + '</dl>';
  const ul = L => '<ul>' + L.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>';
  const bloco = (t, h) => h ? '<h3>' + t + '</h3>' + h : "";
  const habs = L => lista(L).map(h => '<h4>' + esc(h.n) + (h.tipo ? ' <small>· ' + esc(h.tipo) + '</small>' : "") + '</h4>' + md(h.t) + (h.perguntas ? '<div class="bib-perg">' + md(lista(h.perguntas).join("\n\n") || h.perguntas) + '</div>' : "")).join("");
  const limiares = v => { const [a, b] = Array.isArray(v) ? v : []; return a == null && b == null ? "nenhum" : (a ?? "nenhum") + " / " + (b ?? "nenhum"); };
  const ESC_CARTA = {dominio:"Domínio", subclasse:"Subclasse", ancestralidade:"Ancestralidade", comunidade:"Comunidade"};

  function verbetes(d){
    const E = [], usados = {};
    const L = k => lista(d[k]);
    function add(parte, cat, x, o){
      const n = String(x.n || x.t);
      let id = "dh|" + parte + "|" + (o.chave || n);
      usados[id] = (usados[id] || 0) + 1; if (usados[id] > 1) id += "|" + usados[id];
      E.push(Object.assign({id, cat, ed:"", sis:"dh", n, s:"", lv:null, lic:"protegido", fonte:"Daggerheart: livro básico" + (x.pg ? ", pág. " + x.pg : "")}, o));
    }
    const lutar = (tipo, n) => ESCUDO.combateDH ? '<div class="bt"><button type="button" class="go" data-dhm="bib" data-v="' + tipo + '" data-n="' + esc(n) + '">' + (tipo === "amb" ? "Pôr na cena" : "Pôr no combate") + '</button></div>' : "";
    const pat = x => ({lv:num(x.patamar), pt:x.patamar ? x.patamar + "º patamar" : ""});

    L("classes").forEach(c => add("classes", "classes", c, {s:junta(lista(c.dominios).join(" e "), "Evasão " + c.evasao, "PV " + c.pv),
      html:() => md(c.desc) + dl([["Domínios", lista(c.dominios).join(" e ")], ["Evasão inicial", c.evasao], ["PV iniciais", c.pv], ["Itens de classe", c.itens], ["Subclasses", L("subclasses").filter(s => s.classe === c.n).map(s => s.n).join(", ")]]) +
        bloco("Habilidade de Esperança", c.esperanca && habs([c.esperanca])) + bloco("Habilidades de classe", habs(c.habs)) +
        bloco("Perguntas de histórico", lista(c.perguntas).length && ul(c.perguntas)) + bloco("Vínculos", lista(c.vinculos).length && ul(c.vinculos))}));
    L("subclasses").forEach(s => add("subclasses", "subclasses", s, {s:junta(s.classe, s.conj && "Conjuração: " + s.conj), f:{tipo:s.classe},
      html:() => md(s.desc) + dl([["Classe", s.classe], ["Atributo de conjuração", s.conj]]) +
        bloco("Fundamental", habs(s.fundamental)) + bloco("Especialização", habs(s.especializacao)) + bloco("Maestria", habs(s.maestria))}));
    [["ancestralidades", "especies"], ["comunidades", "comunidades"]].forEach(([k, cat]) => L(k).forEach(x => add(k, cat, x, {s:lista(x.habs).map(h => h.n).join(" · "), html:() => md(x.desc) + habs(x.habs)})));
    L("dominios").forEach(x => { const cl = L("classes").filter(c => lista(c.dominios).includes(x.n)).map(c => c.n).join(", "), C = L("cartas").filter(c => c.dominio === x.n);
      add("dominios", "dominios", x, {s:cl, html:() => md(x.desc) + dl([["Classes", cl]]) +
        bloco("Cartas", C.length && ul(C.slice().sort((a, b) => a.nivel - b.nivel || String(a.n).localeCompare(b.n, "pt")).map(c => c.nivel + "º nível: " + c.n)))}); });
    L("cartas").forEach(c => { const tipo = c.tipo || ESC_CARTA[c.grupo] || String(c.grupo);
      add("cartas", "cartas", c, {chave:c.num, s:c.linha || tipo, linha:c.linha || tipo, lv:num(c.nivel ?? null), fonte:"Daggerheart: carta nº " + c.num + (c.pg ? ", pág. " + c.pg : ""),
        f:{tipo, dominio:c.dominio || "", custo:c.custo == null ? "" : String(c.custo)},
        html:() => md(c.texto) + (c.obs ? '<p class="bib-aviso"><b>Aviso:</b> ' + esc(c.obs) + '</p>' : "") +
          (c.linha ? "" : '<p class="bib-aviso">Este pacote é de uma versão antiga. Importe o arquivo novo em Configurações para ver o cabeçalho completo e usar os filtros das cartas.</p>')}); });
    L("formas").forEach(x => { const p = pat(x); add("formas", "formas", x, {lv:p.lv, s:junta(p.pt, x.exemplos),
      html:() => dl([["Patamar", x.patamar], ["Exemplos", x.exemplos], ["Bônus", x.bonus], ["Ataque", x.ataque], ["Vantagem em", x.vantagem]]) + habs(x.habs)}); });
    L("armas").forEach(x => { const p = pat(x), tipo = x.slot === "secundaria" ? "Arma secundária" : "Arma principal"; add("armas", "equipamento", x, {lv:p.lv, f:{tipo}, s:junta(tipo, p.pt, [x.dano, x.tipo].filter(Boolean).join(" ")),
      html:() => dl([["Tipo", tipo], ["Grupo", x.grupo], ["Patamar", x.patamar], ["Atributo", x.atributo], ["Alcance", x.alcance], ["Dano", [x.dano, x.tipo].filter(Boolean).join(" ")], ["Empunhadura", x.maos]]) + bloco("Habilidade", md(x.hab))}); });
    L("armaduras").forEach(x => { const p = pat(x); add("armaduras", "equipamento", x, {lv:p.lv, f:{tipo:"Armadura"}, s:junta("Armadura", p.pt, "limiares " + limiares(x.limiares)),
      html:() => dl([["Tipo", "Armadura"], ["Patamar", x.patamar], ["Limiares básicos", limiares(x.limiares)], ["Valor de Armadura", x.armadura]]) + bloco("Habilidade", md(x.hab))}); });
    [["itens", "Item"], ["consumiveis", "Consumível"]].forEach(([k, tipo]) => L(k).forEach(x => add(k, "itens", x, {f:{tipo}, s:junta(tipo, x.soma && "soma " + x.soma), html:() => dl([["Tipo", tipo], ["Soma na tabela", x.soma]]) + md(x.t)})));
    ["adversarios", "exemplos"].forEach(k => L(k).forEach(x => { const p = pat(x); add(k, "monstros", x, {lv:p.lv, f:{tipo:x.tipo}, s:junta(x.tipo + (x.nota ? " (" + x.nota + ")" : ""), p.pt, x.dif != null && "Dif. " + x.dif, k === "exemplos" ? "exemplo" : ""),
      html:() => md(x.desc) + dl([["Tipo", x.tipo + (x.nota ? " (" + x.nota + ")" : "")], ["Patamar", x.patamar], ["Motivações e táticas", x.motivacoes], ["Dificuldade", x.dif], ["Limiares", limiares(x.limiares)], ["PV", x.pv], ["PF", x.pf],
        ["Ataque", sinal(x.atq)], [esc(x.arma || "Arma"), junta(x.alcance, x.dano)], ["Experiências", x.exp]]) + bloco("Habilidades", habs(x.habs)) + lutar("adv", x.n)}); }));
    L("ambientes").forEach(x => { const p = pat(x); add("ambientes", "ambientes", x, {lv:p.lv, f:{tipo:x.tipo}, s:junta(x.tipo, p.pt, num(x.dif ?? null) !== null && "Dif. " + x.dif),
      html:() => md(x.desc) + dl([["Tipo", x.tipo], ["Patamar", x.patamar], ["Impulsos", x.impulsos], ["Dificuldade", x.dif], ["Adversários em potencial", x.adversarios]]) + bloco("Habilidades", habs(x.habs)) + lutar("amb", x.n)}); });
    L("regras").forEach(r => {
      add("regras", "regras", r, {chave:r.t + (r.pg ? "|p" + r.pg : ""), f:{tipo:r.cap || ""}, s:junta(r.cap !== r.t && r.cap, r.sec !== r.t && r.sec !== r.cap && r.sec, r.pg && "pág. " + r.pg), html:() => md(r.texto)});
      // cada condição (subtítulo #### antes do primeiro ###) também vira um verbete próprio; a regra inteira continua em Regras
      if (r.t === "Condições") String(r.texto).split(/^### /m)[0].split(/^#### /m).slice(1).forEach(p => { const i = p.indexOf("\n"); if (i > 0) add("condicoes", "condicoes", {n:p.slice(0, i).trim(), pg:r.pg}, {s:"Condição", html:() => md(p.slice(i).trim())}); });
    });
    return E;
  }

  let vez = 0;
  async function carrega(){
    const minha = ++vez; let E = [];
    try { const d = await ESCUDO.pacotes.pega("dh"); if (d) E = verbetes(d); } catch(e){ console.error("Daggerheart na Biblioteca:", e); E = []; }
    if (minha === vez) ESCUDO.biblioteca.pacote(E);
  }
  if (!ESCUDO.biblioteca || !ESCUDO.pacotes) return;
  document.addEventListener("escudo:pacote", e => { if (e.detail.sistema === "dh") carrega(); });
  carrega();
})();
