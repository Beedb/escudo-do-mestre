/* Ficha de D&D: Dados de Vida e descansos, lista de magias, equipamento inicial e a ajuda "Como usar".
   Chamado por fichas.js, que passa as funções internas dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaExtras = function(F){
  const {$, esc, num, C, cd, cd1, dados, usadosHD, conjuradores, circuloDe, mod, hpMax, renderSheet, toast, addWeapon, WPN, GEAR} = F;
  const MAG = ESCUDO.data.magias, EQ = ESCUDO.data.equip;
  const die = n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); };
  const roll = (label, n) => { const v = die(n); if (window.Dados) Dados.roll(label, String(v), "(d" + n + ")"); return v; };
  const avg = hd => hd / 2 + 1;
  const MC = ESCUDO.multi;

  /* PV rolado: nível 1 usa o máximo; nível sem valor usa a média */
  function rolledHP(c){
    const hd = dados(c), m = mod(c,"con"), L = Math.max(1, c.lvl);
    let v = Math.max(1, hd[0] + m);
    for (let i = 2; i <= L; i++) v += Math.max(1, (+(c.hpRolls || {})[i] || avg(hd[i-1])) + m);
    return v;
  }
  function hpRollsHTML(c){
    if (c.hpMode !== "rolled") return "";
    c.hpRolls = c.hpRolls || {};
    const dv = dados(c);
    if (c.lvl < 2) return '<p class="note hprolls">No nível 1 o PV usa o máximo do Dado de Vida.</p>';
    let h = "";
    for (let i = 2; i <= c.lvl; i++){ const hd = dv[i-1]; h += '<div class="hproll"><label>Nível ' + i + (MC.tem(c) ? " (d" + hd + ")" : "") + num("hpRolls." + i, c.hpRolls[i] || "", 'min="1" max="' + hd + '" placeholder="' + avg(hd) + '"') + '</label><button type="button" data-act="hproll" data-i="' + i + '" aria-label="Rolar o nível ' + i + '" title="Rolar 1d' + hd + '">🎲</button></div>'; }
    return '<div class="hprolls"><p class="note">Digite o resultado do dado físico ou clique em 🎲. Campo vazio conta a média.</p>' + h + '</div>';
  }
  const restHTML = c => { const tipos = [...new Set(dados(c))].sort((a, b) => b - a);
    return '<div class="rest-bt">' + (tipos.length > 1 ? '<label>Qual dado<select id="hd-die">' + tipos.map(h => '<option value="' + h + '">d' + h + '</option>').join("") + '</select></label>' : "") +
    '<label>Dado de Vida (vazio = rolar)<input type="number" min="1" max="' + tipos[0] + '" id="hd-val"></label>' +
    '<button type="button" data-act="hdspend">Gastar Dado de Vida</button><button type="button" data-act="rshort">Descanso curto</button><button type="button" data-act="rlong">Descanso longo</button></div>'; };

  /* listas de magias: escolher acrescenta o nome na caixa do círculo */
  function spellPick(c, lv){
    // em multiclasse, cada classe só oferece os círculos que ela alcança sozinha
    const grupos = (MC.tem(c) ? conjuradores(c).filter(y => lv === 0 || circuloDe(MC.vista(c, y.x)) >= lv).map(y => y.d.list || y.x.cls) : [cd(c).list || c.cls])
      .map(n => [n, ((MAG[c.ed] || {})[n] || [])[lv]]).filter(g => g[1] && g[1].length);
    if (!grupos.length) return "";
    const ops = l => l.map(n => '<option>' + esc(n) + '</option>').join("");
    return '<select data-spell="' + lv + '" aria-label="Adicionar magia"><option value="">Adicionar magia de ' + esc([...new Set(grupos.map(g => g[0]))].join(" ou ")) + '…</option>' +
      (grupos.length > 1 ? grupos.map(g => '<optgroup label="' + esc(g[0]) + '">' + ops(g[1]) + '</optgroup>').join("") : ops(grupos[0][1])) + '</select>';
  }
  /* traços da raça do guia do Satomi (traduzidos do livro) */
  function satomiHTML(c){
    const m = c.ed !== "op" && c.ed !== "t20" && /^(.*) \((?:Satomi|Xyleff)\)$/.exec(c.species || ""), r = m && (ESCUDO.data.satomi || {})[m[1]];
    if (!r) return "";
    const sub = r.subs.find(s => s.n === c.subrace), partes = [r].concat(sub || []);
    const escolha = partes.map(x => x.asiTxt).filter(Boolean).join(" ");
    return '<details class="howto"><summary>Traços de ' + esc(c.species) + (sub ? ", " + esc(sub.n) : "") + (r.tam ? " · tamanho " + esc(r.tam) : "") + '</summary><ul>' +
      partes.flatMap(x => x.tr).map(([n, t]) => '<li><b>' + esc(n) + ':</b> ' + esc(t) + '</li>').join("") + '</ul>' +
      (c.ed === "2024" ? '<p class="note">Na 5.5 os aumentos de atributo vêm do antecedente: os do livro não são aplicados.</p>' : escolha ? '<p class="note">Bônus à escolha (ponha na linha Racial): ' + esc(escolha) + '</p>' : "") +
      (r.subs.length && !sub ? '<p class="note">Esta raça tem sub-raças: escolha uma.</p>' : "") + '</details>';
  }
  /* textos dos Livros do Jogador (data/livro.js): cada característica abre e mostra o texto */
  const LV = () => ESCUDO.data.livro;
  const nrm = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s*\(.*?\)/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  const paras = t => String(t || "").split(/\n+/).filter(x => x.trim()).map(x => "<p>" + esc(x) + "</p>").join("");
  /* uma linha da lista: com texto vira um <details class="lt"> que abre */
  const item = (rot, nome, txt) => txt
    ? '<li class="lti"><details class="lt"><summary><b>' + rot + '</b> ' + esc(nome) + '</summary><div class="ltx">' + paras(txt) + '</div></details></li>'
    : '<li><b>' + rot + '</b> ' + esc(nome) + '</li>';
  function textoClasse(ed, cls, sub, lvl, nome){
    const X = ESCUDO.data.xyleff, T = ((LV() || {}).classes || {})[ed] || {};
    if (X && X.texto && X.texto[cls + "|" + lvl + "|" + nome]) return X.texto[cls + "|" + lvl + "|" + nome];
    const k = cls + "|" + (sub || "") + "|";
    if (T[k + lvl + "|" + nome]) return T[k + lvl + "|" + nome];
    const n = nrm(nome), cand = Object.keys(T).filter(x => x.startsWith(k) && nrm(x.split("|")[3]) === n);
    return T[cand.find(x => x.split("|")[2] == lvl) || cand[0]] || "";
  }
  /* traços da espécie (2024) ou da raça e sub-raça (2014) do Livro do Jogador */
  function racaHTML(c){
    const R = (((LV() || {}).racas || {})[c.ed] || {})[c.species];
    if (!R) return "";
    const sub = (R.subs || {})[c.subrace];
    const linhas = R.tr.map(([n, t]) => item(esc(n) + ":", "", t).replace("</b> </summary>", "</b></summary>"));
    if (sub) (Array.isArray(sub) ? sub : [[c.subrace, sub]]).forEach(([n, t]) => linhas.push(item(esc(n) + ":", "", t).replace("</b> </summary>", "</b></summary>")));
    return '<details class="howto"><summary>Traços de ' + esc(c.species) + (sub ? ", " + esc(c.subrace) : "") + ' (Livro do Jogador ' + c.ed + ')</summary><ul>' + linhas.join("") + '</ul>' +
      (R.subs && Object.keys(R.subs).length && !sub ? '<p class="note">Escolha a ' + (c.ed === "2024" ? "linhagem" : "sub-raça") + ' para ver os traços dela.</p>' : "") + '</details>';
  }
  /* talentos: o de origem (2024) e os nomes de talento escritos na caixa de características */
  function talentosHTML(c){
    const T = (((LV() || {}).talentos || {})[c.ed]) || {};
    const nomes = Object.keys(T);
    if (!nomes.length) return "";
    const achados = [];
    const poe = n => { const k = nomes.find(x => nrm(x) === nrm(n)); if (k && !achados.includes(k)) achados.push(k); };
    if (c.ed === "2024") String(c.feat || featOf24(c)).split(/\s*\+\s*/).forEach(poe);
    const livre = nrm(c.feats);
    nomes.filter(n => nrm(n).length > 4 && new RegExp("(^| )" + nrm(n) + "( |$)").test(livre)).forEach(poe);
    if (!achados.length) return "";
    return '<details class="howto"><summary>Talentos (' + achados.length + ')</summary><ul>' +
      achados.map(n => item(esc(n), T[n].cat ? "· " + T[n].cat : "", T[n].txt)).join("") + '</ul></details>';
  }
  const featOf24 = c => { const b = (ESCUDO.data.dnd.BG24 || {})[c.bg]; return b ? b[2] : ""; };
  /* características que o nível já dá, com o texto do livro */
  function featHTML(c){
    const d = c.ed !== "op" && c.ed !== "t20";
    return satomiHTML(c) + (d ? racaHTML(c) : "") + (MC.tem(c) ? MC.lista(c).map(x => classeHTML(MC.vista(c, x), x.cls)).join("") : classeHTML(c)) + (d ? talentosHTML(c) : "");
  }
  function classeHTML(c, nomeCls){
    const T = ESCUDO.data.caracteristicas, op = c.ed === "op";
    const lvl = op ? +c.nex || 5 : c.lvl;
    const base = op ? T.op[c.cls] : ((T[c.ed] || {})[c.cls] || {}).base;
    let subc = op ? null : (((T[c.ed] || {})[c.cls] || {}).sub || {})[c.sub];
    const trilha = op ? (ESCUDO.data.opPoderes.trilha[c.trilha] || []).map((n, i) => [[10,40,65,99][i], "Trilha: " + n]) : [];
    if (!base) return c.cls === "Artífice" ? '<p class="note">As características do Artífice não estão na ficha: anote pelo Tasha.</p>' : "";
    // 5.0: as da subclasse vêm do texto do livro (nível e nome)
    const L14 = c.ed === "2014" && c.sub && !subc ? Object.keys(((LV() || {}).classes || {})["2014"] || {}).filter(k => k.startsWith(c.cls + "|" + c.sub + "|")).map(k => k.split("|")) : [];
    if (L14.length) subc = L14.map(p => [+p[2], p[3], true]);
    const all = base.filter(x => !(L14.length && /^(Característica|Habilidade) de /.test(x[1]))).map(x => [x[0], x[1], false]).concat((subc || []).map(x => [x[0], x[1], true]), trilha.map(x => [x[0], x[1], false])).filter(x => x[0] <= lvl).sort((a, b) => a[0] - b[0]);
    const lin = all.map(([n, nome, ehSub]) => item(n + (op ? "%" : "º") + ":", nome, op ? "" : textoClasse(c.ed, c.cls, ehSub ? c.sub : "", n, nome)));
    return '<details class="howto"><summary>Características ' + (nomeCls ? "de " + esc(nomeCls) + " " : "") + (op ? "até o NEX " + lvl + "%" : "até o nível " + lvl) + ' (' + all.length + ')</summary><ul>' + lin.join("") + '</ul></details>';
  }

  /* limites de magia da classe */
  const arcana = c => [11,13,15,17].filter(n => MC.nivel(c, "Bruxo") >= n).length;
  const TERCO = [3,4,4,4,5,6,6,7,8,8,9,10,10,11,11,11,12,13]; // níveis 3 a 20
  function limitsOf(c){
    if (!MC.tem(c)) return limitesDe(c);
    const partes = MC.lista(c).map(x => ({cls:x.cls, l:limitesDe(MC.vista(c, x))})).filter(p => p.l);
    if (!partes.length) return null;
    return {truques: partes.reduce((s, p) => s + p.l.truques, 0), magias: partes.reduce((s, p) => s + p.l.magias, 0), grimorio: partes.some(p => p.l.grimorio), nome:"preparadas", partes};
  }
  function limitesDe(c){
    if (cd1(c).kind === "third"){
      const ladino = c.cls === "Ladino";
      return {truques: (ladino ? 3 : 2) + (c.lvl >= 10 ? 1 : 0), magias: TERCO[Math.min(20, c.lvl) - 3], nome: c.ed === "2024" ? "preparadas" : "conhecidas", grimorio: false};
    }
    const l = (ESCUDO.data.limites[c.ed] || {})[c.cls]; if (!l) return null;
    const n = Math.max(1, Math.min(20, c.lvl));
    let m = l.magias ? l.magias[n-1] : Math.max(1, mod(c, c.cls === "Invocador" ? cd1(c).cast : l.formula[0]) + (l.formula[1] === "nivel" ? n : Math.floor(n/2)));
    if (l.desde && n < l.desde) m = 0;
    return {truques: l.truques[n-1], magias: m, nome: l.nome || "preparadas", grimorio: !!l.grimorio};
  }
  const classesDe = c => MC.tem(c) ? MC.lista(c) : [c];
  const subTabela = (c, x) => (((ESCUDO.data.subMagias || {})[c.ed] || {})[x.sub] || []);
  const bonusSpells = c => new Set(classesDe(c).flatMap(x => subTabela(c, x)).filter(v => !/expandida/.test(v[0]))
    .flatMap(v => v[1]).flatMap(r => r[1].toLowerCase().split(", ")));
  const spellLines = (c, i, bonus) => String(c.spells[i] || "").split(/[\n,;]/).map(x => x.trim()).filter(x => x && !x.endsWith("*") && !bonus.has(x.toLowerCase()));
  // círculo que só vem da Arcana Mística do Bruxo (não conta no limite)
  const arcanaSo = (c, i) => i > 5 && MC.nivel(c, "Bruxo") > 0 && !(MC.tem(c) && conjuradores(c).some(y => y.x.cls !== "Bruxo" && circuloDe(MC.vista(c, y.x)) >= i));
  function countSpells(c){
    const b = bonusSpells(c); let t = spellLines(c, 0, b).length, m = 0;
    for (let i = 1; i <= 9; i++) if (!arcanaSo(c, i)) m += spellLines(c, i, b).length;
    return {t, m};
  }
  function limitText(c){
    const l = limitsOf(c); if (!l) return "";
    const n = countSpells(c), over = n.t > l.truques || (!l.grimorio && n.m > l.magias);
    return "Truques " + n.t + "/" + l.truques + " · magias " + (l.grimorio ? "no grimório " + n.m + " (prepare até " + l.magias + ")" : l.nome + " " + n.m + "/" + l.magias) +
      (over ? " · passou do limite da classe" : "") + (l.partes ? ". Cada classe prepara como se fosse a única (" + l.partes.map(p => p.cls + ": " + p.l.truques + " truques, " + p.l.magias + " " + p.l.nome).join("; ") + "); a ficha confere só o total" : "") + ". As magias dadas pela subclasse não contam; para as de espécie, raça ou talento, ponha * no fim do nome." +
      (!l.partes && cd(c).kind === "third" && c.ed === "2014" ? " Na 5.0, confira as escolas permitidas no livro (" + (c.cls === "Ladino" ? "encantamento e ilusão" : "abjuração e evocação") + ", com exceções)." : "");
  }
  function addSpell(t){
    const c = C(), lv = +t.dataset.spell, name = t.value; if (!name) return;
    const lines = String(c.spells[lv] || "").split("\n").filter(x => x.trim());
    if (lines.includes(name)){ toast(name + " já está na ficha."); t.value = ""; return; }
    const l = limitsOf(c), b = bonusSpells(c);
    if (l && !b.has(name.toLowerCase())){
      const n = countSpells(c);
      let msg = "";
      if (lv === 0 && n.t >= l.truques) msg = "Limite de truques do nível: " + l.truques + ".";
      else if (arcanaSo(c, lv)){ if (spellLines(c, lv, b).length >= 1) msg = "Arcana Mística: só uma magia de " + lv + "º círculo."; }
      else if (lv > 0 && !l.grimorio && n.m >= l.magias) msg = "Limite de magias do nível: " + l.magias + ".";
      if (msg){ toast(msg + " Tire uma antes de adicionar outra."); t.value = ""; return; }
    }
    c.spells[lv] = lines.concat(name).join("\n");
    renderSheet();
  }

  /* magias que a subclasse dá (tabelas dos livros) */
  function subSpellsHTML(c){
    return classesDe(c).map(x => { const v = subTabela(c, x);
    if (!v.length) return "";
    return '<details class="start subm"><summary>Magias de ' + esc(x.sub) + '</summary>' + v.map(([nome, linhas]) =>
      (nome ? '<p><b>' + esc(nome) + '</b></p>' : '') + '<ul>' + linhas.map(([n, m]) => '<li><b>' + (/expandida/.test(nome) ? n + 'º círculo' : 'Nível ' + n) + ':</b> ' + esc(m) + '</li>').join("") + '</ul>').join("") + '</details>';
    }).join("");
  }

  /* Ordem Paranormal: limites do livro e listas de poderes e rituais */
  const PW = ESCUDO.data.opPoderes, TNEX = [10,40,65,99];
  const lines = t => String(t || "").split("\n").map(x => x.trim()).filter(Boolean);
  const base = s => s.replace(/\s*\(NEX \d+%\)$/, "").replace(/ #\d+$/, "").trim();
  const REPEAT = ["Transcender", "Treinamento em Perícia"];
  function opState(c){
    const nex = +c.nex || 5, at = k => +(c.at || {})[k] || 0;
    const meus = lines(c.poderes).map(base);
    const allClass = new Set(Object.values(PW.classe).flat());
    const par = meus.map(n => PW.paranormais.find(p => p[0] === n)).filter(Boolean);
    const elem = {}; par.forEach(p => elem[p[1]] = (elem[p[1]] || 0) + 1);
    const outras = new Set(Object.entries(PW.trilha).filter(([t]) => t !== c.trilha).map(([, l]) => l[0]));
    const usados = par.length + meus.filter(n => (allClass.has(n) && n !== "Transcender") || outras.has(n)).length;
    const vagas = Math.min(6, Math.floor(nex / 15)) + (nex >= 50 ? 1 : 0);
    const oc = c.cls === "Ocultista";
    const circ = oc ? (nex >= 85 ? 4 : nex >= 55 ? 3 : nex >= 25 ? 2 : 1) : (nex >= 75 ? 3 : nex >= 45 ? 2 : 1);
    const aprendidos = par.filter(p => /^Aprender Ritual/.test(p[0])).length;
    let maxRit = Math.min(aprendidos, Math.max(0, at("int")));
    if (oc){
      maxRit += 3 + (nex >= 99 ? 20 : Math.floor(nex / 5)) - 1;
      if (c.trilha === "Graduado"){
        const novos = [25,55,85].filter(n => nex >= n).length;
        if (nex >= 10) maxRit += 1 + novos;
        if (nex >= 40) maxRit += at("int") + [55,85].filter(n => nex >= n).length;
        if (nex >= 99) maxRit += 1;
      }
    }
    const treinado = nome => { const k = ESCUDO.data.op.OSK.find(x => x[1] === nome); return !!k && +(c.per || {})[k[0]] > 0; };
    return {treinado, nex, at, meus, elem, usados, vagas, circ, maxRit, rituais: lines(c.rituais).length};
  }
  function why(s, name){
    const p = PW.pre[name] || {};
    if (p.nex && s.nex < p.nex) return "NEX " + p.nex + "%";
    if (p.at && s.at(p.at[0]) < p.at[1]) return p.at[0].toUpperCase() + " " + p.at[1];
    if (p.poder && !s.meus.includes(p.poder)) return p.poder;
    if (p.txt){
      const t = p.txt.replace("treinado em ", ""), nomes = t.split(/ ou | e /);
      if (!(/ ou /.test(t) ? nomes.some(s.treinado) : nomes.every(s.treinado))) return p.txt;
    }
    return "";
  }
  function opLimitText(c, campo){
    const s = opState(c);
    if (campo === "poderes") return "Poderes de classe e paranormais: " + s.usados + "/" + s.vagas + (s.usados > s.vagas ? " · passou do limite" : "") + " (um a cada 15% de NEX" + (s.nex >= 50 ? ", mais a Versatilidade" : "") + "). Habilidades de trilha liberam em 10, 40, 65 e 99%.";
    return "Rituais: " + s.rituais + "/" + s.maxRit + (s.rituais > s.maxRit ? " · passou do limite" : "") + " · até o " + s.circ + "º círculo." + (c.cls === "Ocultista" ? "" : " Fora do Ocultista, só com Aprender Ritual, até o valor do Intelecto.");
  }
  function opPickHTML(c, campo){
    const s = opState(c);
    const opt = (v, t, off) => '<option value="' + esc(v) + '"' + (off ? " disabled" : "") + '>' + esc(t + (off ? " (exige " + off + ")" : "")) + '</option>';
    const group = (g, l) => l.length ? '<optgroup label="' + esc(g) + '">' + l.join("") + '</optgroup>' : "";
    let h = "";
    if (campo === "poderes"){
      const tr = (PW.trilha[c.trilha] || []).map((n, i) => { const t = n + " (NEX " + TNEX[i] + "%)"; return opt(t, t, s.nex < TNEX[i] ? "NEX " + TNEX[i] + "%" : ""); });
      h = group("Trilha " + c.trilha, tr) +
        group("Poderes de " + c.cls, (PW.classe[c.cls] || []).map(n => { return opt(n, n, why(s, n)); }));
      if (s.nex >= 50) h += group("Versatilidade: 1ª habilidade de outra trilha", Object.entries(PW.trilha).filter(([t]) => t !== c.trilha && ((ESCUDO.data.op.OCLS[c.cls] || {}).tr || []).includes(t)).map(([t, l]) => opt(l[0], l[0] + " · " + t)));
      ["Conhecimento","Energia","Morte","Sangue"].forEach(e => h += group("Paranormal: " + e + " (via Transcender)", PW.paranormais.filter(p => p[1] === e).map(p => opt(p[0], p[0], (s.elem[e] || 0) < p[2] ? e + " " + p[2] : ""))));
    } else h = [1,2,3,4].map(k => group(k + "º círculo", PW.rituais.filter(r => r[2] === k).map(r => { const t = r[0] + " (" + r[1] + " " + k + ")"; return opt(t, t, k > s.circ ? "acesso ao " + k + "º círculo" : ""); }))).join("");
    return '<p class="note">' + esc(opLimitText(c, campo)) + '</p><select class="oppick" data-add="' + campo + '" aria-label="Adicionar ' + (campo === "poderes" ? "poder" : "ritual") + '"><option value="">Adicionar ' + (campo === "poderes" ? "poder" : "ritual") + ' do livro…</option>' + h + '</select>';
  }
  function addLine(t){
    const c = C(), k = t.dataset.add; let v = t.value; if (!v) return;
    const s = opState(c), l = lines(c[k]), stop = m => { toast(m); t.value = ""; };
    const repete = REPEAT.includes(v) || /^Aprender Ritual/.test(v);
    if (k === "poderes"){
      const par = PW.paranormais.find(p => p[0] === v);
      const trilha = (PW.trilha[c.trilha] || []).some((n, i) => v === n + " (NEX " + TNEX[i] + "%)");
      const vezes = l.map(base).filter(x => x === v).length;
      if (vezes && !repete && !(par && s.nex >= 50 && vezes < 2)) return stop(v + " já está na ficha.");
      if (!trilha && v !== "Transcender" && s.usados >= s.vagas) return stop("Sem vaga de poder neste NEX (" + s.vagas + ").");
      if (vezes) v += " #" + (vezes + 1);
    } else {
      if (l.includes(v)) return stop(v + " já está na ficha.");
      if (s.rituais >= s.maxRit) return stop("Limite de rituais: " + s.maxRit + ".");
    }
    c[k] = l.concat(v).join("\n"); renderSheet();
  }

  /* veste a armadura e cria os ataques que aparecem no texto do equipamento inicial */
  const simple = s => s.toLowerCase().replace(/\s*\(.*?\)/g, "").replace(/^(\d+|um|uma|dois|duas|quatro|cinco|dez) /, "").replace(/^armadura de /, "").trim().split(" ").map(w => w.replace(/s$/, "")).join(" ");
  function wear(c, texts){
    const gear = Object.values(GEAR).flat().filter(g => g[3]), did = [];
    texts.join(", ").split(/,\s*| e /).forEach(part => {
      const k = simple(part); if (!k) return;
      const g = gear.find(x => simple(x[0]) === k);
      if (g){ if (g[3] === "escudo") c.shield = true; else c.armor = g[3]; did.push(g[0]); return; }
      const w = Object.keys(WPN).find(n => simple(n) === k);
      if (w && !c.attacks.some(a => a.n === w)){ addWeapon(c, w); did.push(w); }
    });
    return did;
  }

  /* equipamento inicial */
  function startHTML(c){
    const opts = (key, list) => '<select id="' + key + '">' + list.map((t, i) => '<option value="' + i + '">(' + "ABC"[i] + ') ' + esc(t) + '</option>').join("") + '</select>';
    let h = "";
    if (c.ed === "2024"){
      if (EQ.c24[c.cls]) h += '<div class="bt pick">' + opts("start-cls", EQ.c24[c.cls]) + '<button type="button" data-act="startcls">Pegar da classe</button></div>';
      if (EQ.b24[c.bg]) h += '<div class="bt pick">' + opts("start-bg", EQ.b24[c.bg]) + '<button type="button" data-act="startbg">Pegar do antecedente</button></div>';
    } else if (EQ.c14[c.cls]) {
      h = EQ.c14[c.cls].map(alt => alt.length > 1 ? '<div class="bt pick"><select class="start14" aria-label="Escolha de equipamento">' + alt.map(a => '<option>' + esc(a) + '</option>').join("") + '</select></div>' : '<p class="note start14" data-v="' + esc(alt[0]) + '">+ ' + esc(alt[0]) + '</p>').join("") +
        '<div class="bt"><button type="button" data-act="start14">Pegar equipamento da classe</button></div>';
    }
    return h ? '<details class="start"><summary>Equipamento inicial</summary>' + h + '<p class="note">Os itens entram na lista, as moedas são somadas, a armadura é vestida e as armas citadas pelo nome viram ataques.</p></details>' : "";
  }
  function addEquip(c, items){ c.equip = [String(c.equip || "").replace(/\s+$/, "")].concat(items).filter(Boolean).join("\n"); }
  function take(c, text){
    const items = [];
    text.split(/,\s*| e (?=\d+ PO)/).forEach(p => {
      const m = p.trim().match(/^(\d+) PO$/);
      if (m) c.coins.po = (+c.coins.po || 0) + +m[1]; else if (p.trim()) items.push(p.trim());
    });
    addEquip(c, items); done(c, items);
  }
  function done(c, items){
    const did = wear(c, items); renderSheet(); toast("Equipamento inicial adicionado." + (did.length ? " Vestido ou nos ataques: " + did.join(", ") + "." : ""));
  }

  /* rolar as magias escritas nas caixas de círculo: ataque, dano ou cura, com o texto do livro */
  const ATN = {for:"Força", des:"Destreza", con:"Constituição", int:"Inteligência", sab:"Sabedoria", car:"Carisma"};
  function magiasDaFicha(c){
    const M = ((LV() || {}).magias || {})[c.ed] || {}, idx = {};
    Object.keys(M).forEach(n => { idx[nrm(n)] = n; });
    const out = [];
    Object.keys(c.spells || {}).sort((a, b) => a - b).forEach(lv => String(c.spells[lv] || "").split(/[,;\n]+/).forEach(s => {
      const n = idx[nrm(s)];
      if (n && !out.some(x => x.n === n)) out.push({n, m: M[n], cx: +lv});
    }));
    return out;
  }
  /* atributo de conjuração: o da classe cuja lista tem a magia (multiclasse), senão o da 1ª que conjura */
  function conjDe(c, n){
    const cs = MC.tem(c) ? conjuradores(c) : [{x:{cls:c.cls}, d:cd(c)}].filter(y => y.d.cast);
    const y = cs.find(y => ((MAG[c.ed] || {})[y.d.list || y.x.cls] || []).some(l => (l || []).includes(n))) || cs[0];
    const p = 2 + Math.floor((Math.max(1, c.lvl) - 1) / 4), m = y ? mod(c, y.d.cast) : 0;
    return {m, atk: p + m, cd: 8 + p + m};
  }
  /* "8d6" + 2 × "1d6" → "10d6"; dados diferentes ficam somados */
  const soma = (a, b, k) => { if (!b || !k) return a; const x = /^(\d+)d(\d+)(.*)$/.exec(a), y = /^(\d+)d(\d+)$/.exec(b);
    return x && y && x[2] === y[2] ? (+x[1] + k * +y[1]) + "d" + x[2] + x[3] : a + "+" + k + "d" + (y ? y[2] : b.split("d")[1]); };
  function exprMagia(c, m, circ){
    const k = m.lv ? Math.max(0, circ - m.lv) : (c.lvl >= 17 ? 3 : c.lvl >= 11 ? 2 : c.lvl >= 5 ? 1 : 0);
    const add = m.lv ? m.up : m.truque;
    return {dano: m.dano ? soma(m.dano, add, k) : "", cura: m.cura ? soma(m.cura, add, k) : ""};
  }
  function resumoMagia(c, m){
    const q = conjDe(c, ""), e = exprMagia(c, m, m.lv);
    return [m.t === "ataque" ? "ataque " + sg(q.atk) : m.sv ? "salvaguarda de " + ATN[m.sv] : "", e.dano ? e.dano + " " + m.tipo : "", e.cura ? "cura " + e.cura + (m.mod ? " + mod" : "") : ""].filter(Boolean).join(" · ");
  }
  const sg = n => (n < 0 ? "−" : "+") + Math.abs(n);
  /* Grimório: as magias escritas nas caixas de círculo, com filtros, preparadas, concentração, conjurar (gasta o espaço) e o que foi usado */
  const GF = {lv:"", esc:"", prep:false, conc:false};
  const metaMagia = cab => { cab = cab || ""; const g = re => (cab.match(re) || [])[1] || ""; const e0 = (cab.match(/^\s*([A-Za-zÀ-ÿ]+)/) || [])[1] || "";
    return {escola: e0 ? e0[0].toUpperCase() + e0.slice(1).toLowerCase() : "", comp: g(/Componentes:\s*(.+?)\s*Duração:/), dur: g(/Duração:\s*(.+)$/), tempo: g(/Tempo de Conjuração:\s*(.+?)\s*Alcance:/), alc: g(/Alcance:\s*(.+?)\s*Componentes:/), conc: /Concentração/i.test(cab), ritual: /\britual\b/i.test(cab)}; };
  function magiasRolarHTML(c){
    const L = magiasDaFicha(c);
    if (!L.length) return "";
    c.prep = c.prep || {};
    const maxC = Math.max(1, ...Object.keys(c.spells || {}).filter(k => String(c.spells[k] || "").trim()).map(Number));
    const escolas = [...new Set(L.map(x => metaMagia(x.m.cab).escola).filter(Boolean))].sort();
    const prepN = L.filter(x => x.m.lv && c.prep[x.n]).length;
    const vis = L.map((x, i) => Object.assign({i, mt: metaMagia(x.m.cab)}, x)).filter(x => (GF.lv === "" || String(x.m.lv || 0) === GF.lv) && (!GF.esc || x.mt.escola === GF.esc) && (!GF.prep || !x.m.lv || c.prep[x.n]) && (!GF.conc || x.mt.conc));
    const log = (c.spLog || []).slice(0, 6);
    return '<details class="howto sproll grim" open><summary>Grimório (' + L.length + ')' + (prepN ? ' · ' + prepN + ' preparada' + (prepN > 1 ? "s" : "") : "") + '</summary>' +
      (c.conc ? '<p class="grim-conc">Concentrando em <b>' + esc(c.conc) + '</b> <button type="button" data-act="spconcx">Encerrar</button></p>' : "") +
      '<div class="grim-f"><select data-gf="lv" aria-label="Círculo"><option value="">Todos os círculos</option>' + [...new Set(L.map(x => x.m.lv || 0))].sort((a, b) => a - b).map(v => '<option value="' + v + '"' + (GF.lv === String(v) ? " selected" : "") + '>' + (v ? v + "º círculo" : "Truques") + '</option>').join("") + '</select>' +
        (escolas.length > 1 ? '<select data-gf="esc" aria-label="Escola"><option value="">Todas as escolas</option>' + escolas.map(e => '<option' + (GF.esc === e ? " selected" : "") + '>' + esc(e) + '</option>').join("") + '</select>' : "") +
        '<label class="inl"><input type="checkbox" data-gf="prep"' + (GF.prep ? " checked" : "") + '> Só preparadas</label><label class="inl"><input type="checkbox" data-gf="conc"' + (GF.conc ? " checked" : "") + '> Só concentração</label></div>' +
      '<ul>' + (vis.length ? vis.map(({n, m, i, mt}) => {
        const rola = m.t || m.dano || m.cura, sobe = m.lv && m.up;
        const circ = sobe ? '<select data-spc="' + i + '" aria-label="Círculo usado">' + Array.from({length: Math.max(m.lv, maxC) - m.lv + 1}, (_, j) => '<option>' + (m.lv + j) + '</option>').join("") + '</select>' : "";
        const tags = [mt.escola, mt.conc ? "Concentração" : "", mt.ritual ? "Ritual" : "", mt.comp ? "Comp. " + mt.comp.replace(/\s*\(.*$/, "") + (/\(/.test(mt.comp) ? " (M)" : "") : "", mt.dur && !mt.conc ? mt.dur : mt.conc ? mt.dur.replace(/^Concentração,\s*/i, "") : ""].filter(Boolean);
        return '<li class="' + (m.lv && !c.prep[n] ? "nprep" : "") + '">' + (m.lv ? '<button type="button" class="grim-p" data-act="spprep" data-n="' + esc(n) + '" aria-pressed="' + !!c.prep[n] + '" title="' + (c.prep[n] ? "Preparada (clique para tirar)" : "Marcar como preparada") + '">' + (c.prep[n] ? "◆" : "◇") + '</button>' : '<span class="grim-p" title="Truque: sempre pronto">✦</span>') +
          '<details class="lt"><summary><b>' + esc(n) + '</b> <span class="note">' + (m.lv ? m.lv + "º" : "truque") + (resumoMagia(c, m) ? " · " + esc(resumoMagia(c, m)) : "") + '</span>' + (tags.length ? '<span class="grim-t">' + tags.map(t => '<i>' + esc(t) + '</i>').join("") + '</span>' : "") + '</summary><div class="ltx">' +
          (m.cab ? '<p><i>' + esc(m.cab) + '</i></p>' : "") + paras(m.txt) + '</div></details>' +
          '<span class="sprb">' + circ + (rola ? '<button type="button" data-act="sproll" data-i="' + i + '">Rolar</button>' : "") + '<button type="button" data-act="spcast" data-i="' + i + '" title="Conjurar: gasta o espaço, marca concentração e registra">Conjurar</button></span></li>';
      }).join("") : '<li class="note">Nenhuma magia com esses filtros.</li>') + '</ul>' +
      (log.length ? '<p class="grim-log"><b>Usadas há pouco:</b> ' + log.map(x => esc(x.n) + (x.circ ? " (" + x.circ + "º)" : "") + ' <small>' + new Date(x.t).toLocaleTimeString("pt-BR", {hour:"2-digit", minute:"2-digit"}) + '</small>').join(" · ") + ' <button type="button" class="x" data-act="splogx">limpar</button></p>' : "") + '</details>';
  }
  document.addEventListener("change", e => { const t = e.target; if (!t.dataset || !t.dataset.gf || !t.closest(".grim")) return; GF[t.dataset.gf] = t.type === "checkbox" ? t.checked : t.value; renderSheet(); });
  function conjurar(c, i, circ){
    const x = magiasDaFicha(c)[i]; if (!x) return;
    const {n, m} = x, mt = metaMagia(m.cab), cir = m.lv ? Math.max(m.lv, circ || m.lv) : 0;
    let gasto = "";
    if (cir){
      const tem = k => document.querySelectorAll('[data-slot^="' + k + '|"]').length, usados = k => +(c.slotsUsed[k] || 0);
      if (tem(String(cir)) && usados(String(cir)) < tem(String(cir))){ c.slotsUsed[String(cir)] = usados(String(cir)) + 1; gasto = "espaço de " + cir + "º círculo gasto"; }
      else if (tem("p") && usados("p") < tem("p")){ c.slotsUsed.p = usados("p") + 1; gasto = "espaço de pacto gasto"; }
      else if (mt.ritual) gasto = "sem espaço: só como ritual (+10 minutos)";
      else { toast("Sem espaços de " + cir + "º círculo. Eles voltam no descanso longo."); return; }
    }
    const antes = c.conc;
    if (mt.conc) c.conc = n;
    c.spLog = [{n, circ:cir, t:Date.now()}].concat(c.spLog || []).slice(0, 15);
    renderSheet();
    toast(n + " conjurada" + (gasto ? ": " + gasto : "") + (mt.conc ? ". Concentração" + (antes && antes !== n ? " (encerrou " + antes + ")" : "") + "." : "."));
  }
  function rolarMagia(c, i, circ){
    const x = magiasDaFicha(c)[i]; if (!x || !window.Dados) return;
    const {n, m} = x, q = conjDe(c, n), e = exprMagia(c, m, circ || m.lv), nm = n + (m.lv && circ > m.lv ? " (" + circ + "º)" : "");
    if (m.t === "ataque") return Dados.d20(nm, q.atk, e.dano ? {expr: e.dano, type: m.tipo} : null);
    if (e.dano) return Dados.roll(nm + (m.sv ? " · CD " + q.cd + " " + ATN[m.sv] : ""), e.dano, m.tipo);
    if (e.cura) return Dados.roll("Cura · " + nm, e.cura + (m.mod && q.m ? (q.m < 0 ? "-" : "+") + Math.abs(q.m) : ""), "PV");
    if (m.sv) toast(nm + ": CD " + q.cd + ", salvaguarda de " + ATN[m.sv] + ".");
  }
  function click(c, b){
    const act = b.dataset.act;
    if (act === "sproll"){ const s = document.querySelector('select[data-spc="' + b.dataset.i + '"]'); rolarMagia(c, +b.dataset.i, s ? +s.value : 0); return true; }
    if (act === "spcast"){ const s = document.querySelector('select[data-spc="' + b.dataset.i + '"]'); conjurar(c, +b.dataset.i, s ? +s.value : 0); return true; }
    if (act === "spprep"){ c.prep = c.prep || {}; const n = b.dataset.n; if (c.prep[n]) delete c.prep[n]; else c.prep[n] = true; renderSheet(); return true; }
    if (act === "spconcx"){ toast("Concentração em " + c.conc + " encerrada."); c.conc = ""; renderSheet(); return true; }
    if (act === "splogx"){ c.spLog = []; renderSheet(); return true; }
    const hd = +(($("hd-die") || {}).value) || dados(c)[0];
    if (act === "hproll"){ const i = b.dataset.i; c.hpRolls[i] = roll("Dado de Vida · nível " + i, dados(c)[i-1]); renderSheet(); }
    else if (act === "hdspend"){
      if (!hpMax(c) || !(c.lvl - (+c.hdUsed || 0) > 0)){ toast(hpMax(c) ? "Sem Dados de Vida. Eles voltam no descanso longo." : "Escolha a classe primeiro."); return true; }
      const u = MC.tem(c) ? usadosHD(c) : null;
      if (u && !((u.tem[hd] || 0) - (u.por[hd] || 0) > 0)){ toast("Sem dados d" + hd + " sobrando."); return true; }
      const typed = $("hd-val").value;
      if (typed !== "" && !(+typed >= 1 && +typed <= hd)){ toast("O resultado do d" + hd + " vai de 1 a " + hd + "."); return true; }
      const v = typed !== "" ? +typed : roll("Descanso curto · Dado de Vida", hd);
      const mx = hpMax(c), now = c.hp ?? mx, gain = Math.max(c.ed === "2024" ? 1 : 0, v + mod(c,"con"));
      if (u) u.por[hd] = (u.por[hd] || 0) + 1;
      c.hdUsed = (+c.hdUsed || 0) + 1; c.hp = Math.min(mx, now + gain); if (c.hp === mx) c.hp = null;
      if (now === 0 && gain > 0){ c.ds = 0; c.df = 0; }
      renderSheet(); toast("Dado " + v + ", cura " + gain + ": " + now + " → " + (c.hp ?? mx) + ".");
    }
    else if (act === "rshort"){ delete c.slotsUsed.p; (c.rec || []).forEach(r => { if (r.rec === "curto") r.used = 0; }); renderSheet(); toast("Descanso curto: gaste Dados de Vida para curar." + (conjuradores(c).some(y => y.d.kind === "pact") ? " Espaços de pacto recuperados." : "")); }
    else if (act === "rlong"){
      const used = +c.hdUsed || 0;
      const u = MC.tem(c) ? usadosHD(c) : null;
      c.hdUsed = c.ed === "2024" ? 0 : Math.max(0, used - Math.max(1, Math.floor(c.lvl / 2)));
      if (u){ let volta = used - c.hdUsed; Object.keys(u.tem).sort((a, b) => b - a).forEach(h => { const n = Math.min(volta, u.por[h] || 0); u.por[h] -= n; volta -= n; }); }
      c.hp = null; c.temp = 0; c.slotsUsed = {}; c.ds = 0; c.df = 0; (c.rec || []).forEach(r => { r.used = 0; });
      renderSheet(); toast("Descanso longo: PV cheio, espaços de magia zerados e " + (used - c.hdUsed) + " Dado(s) de Vida recuperado(s).");
    }
    else if (act === "startcls") take(c, EQ.c24[c.cls][+$("start-cls").value]);
    else if (act === "startbg") take(c, EQ.b24[c.bg][+$("start-bg").value]);
    else if (act === "start14"){ const items = [...document.querySelectorAll("#sheet .start14")].map(e => e.dataset.v || e.value); addEquip(c, items); done(c, items); }
    else return false;
    return true;
  }

  const helpHTML = '<details class="csb howto"><summary>Como usar a ficha</summary><ul>' +
    '<li><b>Outra…</b> nas listas abre um campo para escrever o que quiser.</li>' +
    '<li><b>Atributos:</b> "Usar a sugestão da classe" preenche os valores base.</li>' +
    '<li><b>Perícias:</b> clique na bolinha: vazio, proficiente, especialista. ◆ marca as da classe.</li>' +
    '<li><b>PV:</b> digite um valor e use Dano ou Cura; o PV temporário é gasto primeiro. No cálculo "Rolado", informe cada nível.</li>' +
    '<li><b>Descanso:</b> no curto, gaste Dados de Vida (rolando aqui ou digitando o dado físico). O longo recupera PV, magias e Dados de Vida.</li>' +
    '<li><b>Magias e equipamento:</b> use as listas ou escreva nas caixas. "Equipamento inicial" fica na seção Equipamento.</li>' +
    '<li><b>Dados:</b> clique em qualquer número da ficha para rolar.</li>' +
    '<li><b>Guardar:</b> Gerar PDF (quando o botão aparecer), Copiar para o Obsidian e backup. Para trazer uma ficha de um .md, use Importar .md; Baixar modelo .md dá um em branco no sistema da ficha aberta. Os dados ficam só neste navegador, então faça backup.</li></ul></details>';

  return {featHTML, magiasRolarHTML, limitText, arcana, opLimitText, subSpellsHTML, opPickHTML, addLine, rolledHP, hpRollsHTML, restHTML, spellPick, addSpell, startHTML, extraClick: click, helpHTML, limitsOf, take, addEquip, wear, opState};
};
