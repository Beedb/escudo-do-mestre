/* Multiclasse (D&D 5.5, D&D 5.0 e Tormenta20).
   c.cls/c.sub/c.caminho são a 1ª classe; c.lvl é o nível TOTAL; c.multi guarda as outras [{cls,lvl,sub,caminho}].
   O nível da 1ª classe é o total menos o das outras, então fichas de uma classe não mudam. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.multi = (function(){
  const esc = s => String(s ?? "").replace(/[&<>"]/g, x => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[x]));
  const extras = c => c.ed === "op" ? [] : (c.multi || []).filter(x => x.cls && x.lvl > 0);
  const soma = c => extras(c).reduce((s, x) => s + x.lvl, 0);
  const tem = c => extras(c).length > 0;
  const total = c => Math.max(1, Math.min(20, +c.lvl || 1));
  /* nível em que a classe escolhe a subclasse: 3 na 5.5; na 5.0 varia; Invocador (Guia de Xyleff) no 1º */
  const N14 = {"Bruxo":1,"Clérigo":1,"Feiticeiro":1,"Druida":2,"Mago":2};
  const subMin = (ed, cls) => ed === "t20" || cls === "Invocador" ? 1 : ed === "2014" ? N14[cls] || 3 : 3;
  // a subclasse só conta depois do nível em que a classe a escolhe (o que estiver guardado volta quando subir)
  const comSub = (c, x) => x.lvl >= subMin(c.ed, x.cls) ? x : Object.assign({}, x, {sub:""});
  const lista = c => c.cls ? [{cls:c.cls, lvl:Math.max(1, total(c) - soma(c)), sub:c.sub || "", caminho:c.caminho || ""}].concat(extras(c)).map(x => comSub(c, x)) : [];
  const nivel = (c, cls) => (lista(c).find(x => x.cls === cls) || {lvl:0}).lvl;
  // a ficha como se só tivesse aquela classe, no nível dela
  const vista = (c, x) => Object.assign({}, c, {cls:x.cls, lvl:x.lvl, sub:x.sub || "", caminho:x.caminho || "", multi:[]});

  const rotulo = c => tem(c) ? lista(c).map(x => x.cls + " " + x.lvl).join(" / ") : [c.cls, c.lvl].filter(Boolean).join(" ");
  const nomes = c => tem(c) ? rotulo(c) : c.cls || "";
  const subs = c => tem(c) ? lista(c).map(x => x.sub).filter(Boolean).join(" / ") : c.sub || "";
  const classeSub = c => tem(c) ? lista(c).map(x => x.cls + " " + x.lvl + (x.sub || x.caminho ? " (" + (x.sub || x.caminho) + ")" : "")).join(" / ") : [c.cls, c.sub].filter(Boolean).join(" - ");

  function adiciona(c, cls){
    if (!c.cls || !cls || total(c) >= 20 || lista(c).some(x => x.cls === cls)) return false;
    c.multi = extras(c).concat({cls, lvl:1, sub:"", caminho:""}); c.lvl = total(c) + 1; return true;
  }
  function remove(c, i){
    const l = extras(c), x = l[i]; if (!x) return;
    c.lvl = Math.max(1, total(c) - x.lvl); c.multi = l.filter(y => y !== x);
  }
  function nivelExtra(c, i, v){
    const x = extras(c)[i]; if (!x) return;
    const resto = total(c) - x.lvl; x.lvl = Math.max(1, Math.min(20 - resto, parseInt(v, 10) || 1)); c.lvl = resto + x.lvl;
  }
  function nivelPrimeira(c, v){ const s = soma(c); c.lvl = Math.max(1, Math.min(20 - s, parseInt(v, 10) || 1)) + s; }
  // depois de trocar a 1ª classe ou o sistema: sai o que repete ou não existe
  function limpa(c, validas){
    if (c.ed === "op" || !c.multi) return;
    for (let i = extras(c).length - 1; i >= 0; i--){ const x = extras(c)[i]; if (x.cls === c.cls || !validas.includes(x.cls)) remove(c, i); }
  }

  /* bloco da Identidade; classes = nomes do sistema, subs(cls) e caminhos(cls) = listas daquela classe */
  function html(c, o){
    if (!c.cls) return "";
    const opc = (l, v, vazio) => (vazio ? '<option value="">' + vazio + '</option>' : "") + l.concat(v && !l.includes(v) ? [v] : []).map(x => '<option' + (x === v ? " selected" : "") + '>' + esc(x) + '</option>').join("");
    const livres = o.classes.filter(n => !lista(c).some(x => x.cls === n));
    let h = '<div class="mc w-todo">';
    extras(c).forEach((x, i) => {
      const sb = o.subs ? o.subs(x.cls) : [], cm = o.caminhos ? o.caminhos(x.cls) : [];
      h += '<div class="mc-l"><b>' + esc(x.cls) + '</b>' +
        (sb.length ? (x.lvl >= subMin(c.ed, x.cls) ? '<label>Subclasse<select data-mc="sub" data-i="' + i + '">' + opc(sb, x.sub, "—") + '</select></label>' : '<span class="note">Subclasse no ' + subMin(c.ed, x.cls) + 'º nível de ' + esc(x.cls) + '</span>') : "") +
        (cm.length ? '<label>Caminho<select data-mc="caminho" data-i="' + i + '">' + opc(cm, x.caminho, "Escolha o caminho") + '</select></label>' : "") +
        '<label>Nível<input type="number" min="1" max="20" data-mc="lvl" data-i="' + i + '" value="' + x.lvl + '"></label>' +
        '<button type="button" class="x" data-act="mcdel" data-i="' + i + '" aria-label="Tirar a classe ' + esc(x.cls) + '">×</button></div>';
    });
    h += '<label>Multiclasse<select data-mc="add">' + opc(livres, "", "+ Adicionar outra classe…") + '</select></label>';
    if (tem(c)) h += '<p class="note"><b>' + esc(rotulo(c)) + '</b> · nível de personagem ' + total(c) + '. A 1ª classe é ' + esc(c.cls) + '; para dividir os níveis, ajuste o número de cada uma.</p>' +
      (o.notas || []).map(n => '<p class="note' + (n[1] ? " mc-av" : "") + '">' + esc(n[0]) + '</p>').join("");
    return h + '</div>';
  }

  /* D&D: atributo mínimo 13 (cada grupo é "um destes") e o que a classe nova dá */
  const PRE = {"Bárbaro":["for"],"Bardo":["car"],"Bruxo":["car"],"Clérigo":["sab"],"Druida":["sab"],"Feiticeiro":["car"],"Guerreiro":["for des"],"Ladino":["des"],"Mago":["int"],
    "Monge":["des","sab"],"Paladino":["for","car"],"Patrulheiro":["des","sab"],"Guardião":["des","sab"],"Artífice":["int"]};
  const MARC = "armaduras leves e médias, escudos e armas marciais";
  const GANHA = {
    "2024":{"Bárbaro":"armas marciais e escudos","Bardo":"armadura leve, uma perícia e um instrumento musical","Bruxo":"armadura leve","Clérigo":"armaduras leves e médias e escudos","Druida":"armadura leve e escudos",
      "Feiticeiro":"","Guardião":MARC + " e uma perícia da classe","Guerreiro":MARC,"Ladino":"armadura leve, uma perícia da classe e ferramentas de ladrão","Mago":"","Monge":"","Paladino":MARC},
    "2014":{"Bárbaro":"escudos e armas simples e marciais","Bardo":"armadura leve, uma perícia e um instrumento musical","Bruxo":"armadura leve e armas simples","Clérigo":"armaduras leves e médias e escudos",
      "Druida":"armaduras leves e médias e escudos (nada de metal)","Feiticeiro":"","Guerreiro":MARC + " (e armas simples)","Ladino":"armadura leve, uma perícia da classe e ferramentas de ladrão","Mago":"",
      "Monge":"armas simples e espadas curtas","Paladino":MARC + " (e armas simples)","Patrulheiro":MARC + " (e armas simples) e uma perícia da classe"}};
  const ABN_ = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
  function notasDnd(c, valor){
    if (!tem(c)) return [];
    const falta = lista(c).map(x => {
      if (x.cls === "Aventureiro") return "Aventureiro não pode fazer multiclasse";
      const f = (PRE[x.cls] || []).filter(g => !g.split(" ").some(a => valor(a) >= 13)).map(g => g.split(" ").map(a => ABN_[a]).join(" ou ") + " 13");
      return f.length ? x.cls + " pede " + f.join(" e ") : "";
    }).filter(Boolean);
    const n = [];
    if (falta.length) n.push(["Pré-requisito de multiclasse não atendido: " + falta.join("; ") + ".", 1]);
    extras(c).forEach(x => { const g = (GANHA[c.ed] || {})[x.cls]; if (g !== undefined) n.push([x.cls + " (multiclasse) dá: " + (g ? g + "." : "nenhuma proficiência nova.")]); });
    n.push(["Salvaguardas, PV máximo no 1º nível e equipamento inicial vêm só da 1ª classe. Ataque Extra de duas classes não soma. Perícias e proficiências novas você marca à mão."]);
    return n;
  }
  const periciasExtras = c => extras(c).filter(x => (c.ed === "2024" ? ["Bardo","Guardião","Ladino"] : ["Bardo","Ladino","Patrulheiro"]).includes(x.cls)).length;

  /* para as fichas impressas: [círculo, quantos, chave dos gastos, é pacto] e o maior círculo com espaço */
  const espacos = sl => sl.pact ? [[sl.lv, sl.n, "p", true]] : sl.row.map((q, i) => [i + 1, q, String(i + 1), false]).concat(sl.pacto ? [[sl.pacto.lv, sl.pacto.n, "p", true]] : []);
  const topo = sl => Math.max(0, ...espacos(sl).map(e => e[0]));
  // lê "Guerreiro 2 (Campeão); Mago 1" do .md
  function doTexto(c, txt, validas, campo){
    String(txt || "").split(";").forEach(t => {
      const m = t.trim().match(/^(.*?)\s+(\d+)\s*(?:\((.*)\))?$/); if (!m) return;
      const cls = validas.find(v => v.toLowerCase() === m[1].toLowerCase());
      if (cls && cls !== c.cls && !extras(c).some(x => x.cls === cls) && soma(c) + +m[2] < total(c)) c.multi = extras(c).concat({cls, lvl:+m[2], sub:"", caminho:"", [campo]:m[3] || ""});
    });
  }

  /* ---------- nos assistentes "Criar personagem" ----------
     S.lvl = nível da 1ª classe; S.multi = [{cls,lvl,sub,caminho,linhagem,escolas,magias,skill}] */
  const wiz = {
    outras: S => S.multi || [],
    total: S => S.lvl + wiz.outras(S).reduce((s, x) => s + x.lvl, 0),
    todas: S => [{cls:S.cls, lvl:S.lvl, sub:S.sub || "", caminho:S.caminho || ""}].concat(wiz.outras(S)),
    // põe as classes extras numa ficha montada pelo assistente
    ficha(c, S, subMin){ if (!wiz.outras(S).length) return c;
      c.multi = wiz.outras(S).map(x => ({cls:x.cls, lvl:x.lvl, sub:!subMin || x.lvl >= subMin(x.cls) ? x.sub || "" : "", caminho:x.caminho || ""})); c.lvl = wiz.total(S); return c; },
    /* trata as chaves "lvl", "mcAdd" e "multi.i.campo"; devolve false para as outras */
    muda(S, k, v){
      const num = (x, max) => Math.max(1, Math.min(max, parseInt(x, 10) || 1));
      if (k === "lvl"){ S.lvl = num(v, 20 - (wiz.total(S) - S.lvl)); return "lvl"; }
      if (k === "mcAdd"){ if (v && wiz.total(S) < 20) (S.multi = wiz.outras(S)).push({cls:v, lvl:1, sub:"", caminho:"", linhagem:"", escolas:[], magias:{}, skill:""}); return "mc"; }
      const m = k.match(/^multi\.(\d+)\.(\w+)$/); if (!m) return false;
      const x = S.multi[+m[1]];
      if (m[2] === "lvl") x.lvl = num(v, 20 - (wiz.total(S) - x.lvl)); else x[m[2]] = v;
      return m[2] === "skill" ? "skill" : "mc";
    },
    /* bloco do passo da classe; o = {classes, subs(cls), caminhos(cls), subMin(cls), extra(x,i)} */
    html(S, o){
      if (!S.cls) return "";
      const opc = (l, v, vazio) => '<option value="">' + vazio + '</option>' + l.map(x => '<option' + (x === v ? " selected" : "") + '>' + esc(x) + '</option>').join("");
      const livres = o.classes.filter(n => n !== S.cls && !wiz.outras(S).some(x => x.cls === n));
      let h = '<h3>Multiclasse (opcional)</h3><p class="cp-dica">Para começar já com duas ou mais classes. O campo Nível acima vale só para ' + esc(S.cls) + ', que é a 1ª classe: PV iniciais, proficiências e equipamento vêm dela.</p>';
      wiz.outras(S).forEach((x, i) => {
        const sb = o.subs && (!o.subMin || x.lvl >= o.subMin(x.cls)) ? o.subs(x.cls) : [], cm = o.caminhos ? o.caminhos(x.cls) : [];
        h += '<div class="cp-mc"><div class="cp-row"><b>' + esc(x.cls) + '</b>' +
          '<label>Nível de ' + esc(x.cls) + '<input type="number" min="1" max="20" data-s="multi.' + i + '.lvl" value="' + x.lvl + '"></label>' +
          (cm.length ? '<label>Caminho de ' + esc(x.cls) + '<select data-s="multi.' + i + '.caminho">' + opc(cm, x.caminho, "—") + '</select></label>' : "") +
          (sb.length ? '<label>Subclasse de ' + esc(x.cls) + '<select data-s="multi.' + i + '.sub">' + opc(sb, x.sub, "—") + '</select></label>' : "") +
          '<button type="button" data-a="mcdel" data-i="' + i + '">Tirar</button></div>' + (o.extra ? o.extra(x, i) : "") + '</div>';
      });
      if (wiz.total(S) < 20) h += '<div class="cp-row"><label>Adicionar classe<select data-s="mcAdd">' + opc(livres, "", "—") + '</select></label></div>';
      else h += '<p class="cp-dica">O nível total já é 20: baixe um nível para adicionar outra classe.</p>';
      if (wiz.outras(S).length) h += '<p><b>' + esc(wiz.todas(S).map(x => x.cls + " " + x.lvl).join(" / ")) + '</b> · nível de personagem ' + wiz.total(S) + '</p>';
      return h;
    },
    // textos dos atributos mínimos (D&D)
    pedidos: S => wiz.todas(S).map(x => x.cls + ": " + (PRE[x.cls] || []).map(g => g.split(" ").map(a => ABN_[a]).join(" ou ") + " 13").join(" e ")).join("; ")
  };

  return {PRE, GANHA, subMin, wiz, espacos, topo, doTexto, extras, soma, tem, total, lista, nivel, vista, rotulo, nomes, subs, classeSub, adiciona, remove, nivelExtra, nivelPrimeira, limpa, html, notasDnd, periciasExtras};
})();
