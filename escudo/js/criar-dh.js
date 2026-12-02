/* "Criar personagem" de Daggerheart, na ordem do livro: classe, herança, atributos, números iniciais, equipamento,
   histórico, Experiências, cartas e conexões. Chamado por fichas.js. No fim sai uma ficha comum, editável.
   Textos, listas e tabelas vêm do pacote importado (js/pacotes.js); aqui só há as regras de escolha. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarPersonagemDH = function(F){
  const {esc, sg, blank, DH, adicionar} = F;
  const VALORES = [2, 1, 1, 0, 0, -1], FIXOS = ["Tocha", "15 metros de corda", "Suprimentos básicos"];
  const PASSOS = ["Classe", "Herança", "Atributos", "Números iniciais", "Equipamento", "Histórico", "Experiências", "Cartas", "Conexões", "Revisão"], N = PASSOS.length - 1;
  const lista = v => Array.isArray(v) ? v : [];
  const md = t => t ? '<div class="nv-md">' + (window.EscudoNotas ? EscudoNotas.md(t) : '<p>' + esc(t) + '</p>') + '</div>' : "";
  let S, el;
  const novo = () => ({passo:0, cls:"", sub:"", anc:"", anc2:"", mista:false, com:"", elem:"", at:{}, arma1:"", arma2:"", armadura:"", pocao:"", itemCls:"",
    resp:[], exps:["", ""], expBonus:"", comp:{nome:"", especie:"", ataque:"", exps:["", ""]}, cartas:[], vinc:[], name:"", pron:"", player:"", apar:"", detalhes:false});

  const P = () => DH.pacote();
  const classe = () => lista(P().classes).find(x => x.n === S.cls);
  const subclasse = () => lista(P().subclasses).find(x => x.n === S.sub && x.classe === S.cls);
  /* ficha parcial, para calcular com as mesmas funções da ficha */
  const parcial = () => ({lvl:1, dhEtapa:1, cls:S.cls, sub:S.sub, anc:S.anc, anc2:S.anc2, mista:S.mista, com:S.com});
  const habs = () => DH.habilidades(parcial());
  const bonus = () => DH.bonusDe(habs());
  const semTags = t => String(t).replace(/[*_]/g, "");
  function elementos(){
    for (const h of habs()){ const m = semTags(h.t).match(/Escolha um dos seguintes elementos[^:]*:\s*([^.\n]+)/i); if (m) return m[1].split(/\s*,\s*|\s+(?:ou|e)\s+/).map(x => x.trim()).filter(Boolean); }
    return [];
  }
  const expExtra = () => habs().find(h => /escolha uma de suas Experiências[\s\S]*bônus permanente de \+1/i.test(semTags(h.t)));
  const nCartas = () => 2 + habs().filter(h => /carta de domínio adicional/i.test(semTags(h.t))).length;
  const conj = () => String((subclasse() || {}).conj || "").trim();
  const armas = slot => lista(P().armas).filter(a => a.patamar === 1 && (a.slot === "secundaria") === (slot === 2));
  const arma = (slot, n) => armas(slot).find(a => a.n === n);
  const magica = a => /^m[aá]g/i.test(a.tipo || "");
  const armaduras = () => lista(P().armaduras).filter(a => a.patamar === 1);
  const pocoes = () => lista(P().consumiveis).map(x => x.n).filter(n => /poção de (vida|vigor) menor/i.test(n));
  function itensDeClasse(){
    const t = String((classe() || {}).itens || "").trim().replace(/\.$/, ""), p = t.split(/\s+ou\s+/);
    return (p.length === 2 ? p : t ? [t] : []).map(x => x.charAt(0).toUpperCase() + x.slice(1));
  }
  const cartasDaClasse = () => { const D = lista((classe() || {}).dominios); return lista(P().cartas).filter(k => k.grupo === "dominio" && k.nivel === 1 && D.includes(k.dominio)); };
  const motivoArma = (a, slot) => {
    if (magica(a) && !conj()) return "mágica: exige atributo de conjuração";
    const p = arma(1, S.arma1);
    if (slot === 2 && p && DH.duasMaos(p) && !bonus().semMaos) return "a principal usa duas mãos";
    return "";
  };
  /* depois de cada mudança, apaga o que deixou de valer */
  function ajusta(){
    if (!P()) return;
    if (!classe()) S.cls = "";
    if (!subclasse()) S.sub = "";
    if (!S.mista || S.anc2 === S.anc) S.anc2 = "";
    if (S.arma1 && (!arma(1, S.arma1) || motivoArma(arma(1, S.arma1), 1))) S.arma1 = "";
    if (S.arma2 && (!arma(2, S.arma2) || motivoArma(arma(2, S.arma2), 2))) S.arma2 = "";
    if (S.armadura && !armaduras().some(a => a.n === S.armadura)) S.armadura = "";
    if (!elementos().includes(S.elem)) S.elem = "";
    if (!expExtra()) S.expBonus = "";
    if (!itensDeClasse().includes(S.itemCls)) S.itemCls = "";
    if (itensDeClasse().length === 1) S.itemCls = itensDeClasse()[0];
    const pode = new Set(cartasDaClasse().map(k => k.num));
    S.cartas = S.cartas.filter(n => pode.has(n)).slice(0, nCartas());
  }

  /* o que falta em cada passo */
  function falta(p){
    const f = [];
    if (p === 0){ if (!S.cls) f.push("escolher a classe"); else if (!S.sub) f.push("escolher a subclasse"); else if (elementos().length && !S.elem) f.push("escolher o elemento"); }
    if (p === 1){
      if (!S.anc) f.push("escolher a ancestralidade");
      if (S.mista && !S.anc2) f.push("escolher a segunda ancestralidade");
      if (!S.com) f.push("escolher a comunidade");
    }
    if (p === 2){
      const n = DH.AT.filter(([k]) => S.at[k] === undefined).length;
      if (n) f.push("distribuir " + n + (n > 1 ? " atributos" : " atributo"));
      else if (DH.AT.map(([k]) => +S.at[k]).sort().join() !== VALORES.slice().sort().join()) f.push("usar exatamente +2, +1, +1, 0, 0 e −1");
    }
    if (p === 4){
      if (!S.arma1) f.push("escolher a arma principal");
      if (!S.armadura) f.push("escolher a armadura");
      if (pocoes().length && !S.pocao) f.push("escolher a poção");
      if (itensDeClasse().length > 1 && !S.itemCls) f.push("escolher o item da classe");
    }
    if (p === 6){
      const n = S.exps.filter(x => !x.trim()).length;
      if (n) f.push("escrever " + (n > 1 ? "as duas Experiências" : "a outra Experiência"));
      if (expExtra() && S.expBonus === "") f.push("escolher a Experiência que recebe +1");
      if (bonus().companheiro){
        if (!S.comp.nome.trim()) f.push("dar nome ao companheiro");
        if (S.comp.exps.some(x => !x.trim())) f.push("escrever as duas Experiências do companheiro");
      }
    }
    if (p === 7){
      const n = nCartas(), t = cartasDaClasse().length;
      if (t < n) f.push("importar o pacote novo (faltam cartas de domínio)");
      else if (S.cartas.length < n) f.push("escolher " + (n - S.cartas.length) + (n - S.cartas.length > 1 ? " cartas" : " carta"));
    }
    return f;
  }
  const todasFaltas = () => Array.from({length:N}, (_, i) => falta(i).map(t => PASSOS[i] + ": " + t)).flat();

  /* ---------- ficha final ---------- */
  const respostas = (perguntas, R) => lista(perguntas).map((q, i) => (R[i] || "").trim() ? q + "\n" + R[i].trim() : "").filter(Boolean).join("\n\n");
  function ficha(){
    const c = blank("dh"), cl = classe() || {};
    Object.assign(c, {name:S.name.trim() || "Novo personagem", pron:S.pron.trim(), player:S.player.trim(), cls:S.cls, sub:S.sub, lvl:1, dhEtapa:1,
      anc:S.anc, anc2:S.mista ? S.anc2 : "", mista:S.mista, com:S.com, dhEsp:2, dhApar:S.apar.trim(), dhElem:S.elem});
    DH.AT.forEach(([k]) => c.dhAt[k] = +S.at[k] || 0);
    c.dhExp = S.exps.map((n, i) => ({n:n.trim(), v:expExtra() && S.expBonus === String(i) ? 3 : 2}));
    DH.sincroniza(c);
    const a1 = arma(1, S.arma1), a2 = arma(2, S.arma2), ar = armaduras().find(x => x.n === S.armadura);
    c.dhArma1 = a1 ? DH.armaDe(a1) : null; c.dhArma2 = a2 ? DH.armaDe(a2) : null; c.dhArmadura = ar ? DH.armaduraDe(ar) : null;
    c.dhInv = FIXOS.concat(S.pocao || [], S.itemCls || []).map(n => ({n, q:1}));
    c.ouro = {p:1, b:0, c:0};
    c.dhCartas = [];
    S.cartas.forEach(n => { const k = cartasDaClasse().find(x => x.num === n); if (k) DH.poeCarta(c, k); });
    if ((c.dhBon || {}).companheiro){
      c.comp = Object.assign(DH.novoComp(), {nome:S.comp.nome.trim(), especie:S.comp.especie.trim(), ataque:S.comp.ataque.trim(), exps:S.comp.exps.map(n => ({n:n.trim(), v:2}))});
    } else c.comp = null;
    c.dhHist = respostas(cl.perguntas, S.resp); c.dhVinc = respostas(cl.vinculos, S.vinc);
    return c;
  }

  /* ---------- telas ---------- */
  const cartao = (k, v, nome, sub, extra) => '<button type="button" class="cp-card' + (S[k] === v ? " on" : "") + '" data-pick="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (S[k] === v) + '"><b>' + esc(nome) + '</b><span>' + esc(sub || "") + '</span>' + (extra ? '<small>' + esc(extra) + '</small>' : "") + '</button>';
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (String(v) === String(atual) ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, ops, atual, vazio) => '<select data-s="' + k + '">' + op("", vazio || "Escolha", atual) + ops.map(x => op(x[0], x[1], atual, x[2])).join("") + '</select>';
  const campo = (rot, ctl) => '<label>' + esc(rot) + ctl + '</label>';
  const entrada = (k, v, ph) => '<input type="text" data-s="' + k + '" value="' + esc(v) + '" placeholder="' + esc(ph || "") + '">';
  const linha = h => '<div class="cp-row">' + h + '</div>';
  const area = (k, rot, v, n) => '<label class="cp-bloco">' + esc(rot) + '<textarea rows="' + (n || 3) + '" data-s="' + k + '">' + esc(v || "") + '</textarea></label>';
  const habsHTML = L => lista(L).map(h => '<details class="cp-hab"><summary>' + esc(h.n) + (h.origem ? ' <small>· ' + esc(h.origem) + '</small>' : "") + '</summary>' + md(h.t) + '</details>').join("");

  function tClasse(){
    let h = '<div class="cp-cards">' + lista(P().classes).map(c => cartao("cls", c.n, c.n, lista(c.dominios).join(" e "), "Evasão " + c.evasao + " · PV " + c.pv)).join("") + '</div>';
    const cl = classe(); if (!cl) return h;
    h += md(cl.desc) + habsHTML((cl.esperanca ? [cl.esperanca] : []).concat(lista(cl.habs))) +
      '<h3>Subclasse</h3><div class="cp-cards">' + lista(P().subclasses).filter(s => s.classe === S.cls).map(s => cartao("sub", s.n, s.n, s.conj ? "Conjuração: " + s.conj : "Sem conjuração")).join("") + '</div>';
    const s = subclasse(); if (!s) return h;
    h += md(s.desc) + habsHTML(s.fundamental);
    const E = elementos();
    if (E.length) h += linha(campo("Elemento", selecao("elem", E.map(x => [x, x]), S.elem)));
    return h;
  }
  function tHeranca(){
    const A = lista(P().ancestralidades), hab = (n, i) => lista((A.find(a => a.n === n) || {}).habs).slice(i == null ? 0 : i, i == null ? 9 : i + 1);
    let h = '<h3>Ancestralidade' + (S.mista ? " (dá a 1ª habilidade)" : "") + '</h3><label class="cp-chk"><input type="checkbox" data-s="mista"' + (S.mista ? " checked" : "") + '> Ancestralidade mista</label>' +
      '<div class="cp-cards">' + A.map(a => cartao("anc", a.n, a.n, lista(a.habs).map(x => x.n).join(" · "))).join("") + '</div>';
    if (S.mista) h += '<p class="cp-dica">Você leva a 1ª habilidade de uma ancestralidade e a 2ª de outra.</p>' + linha(campo("Segunda ancestralidade (dá a 2ª habilidade)", selecao("anc2", A.filter(a => a.n !== S.anc).map(a => [a.n, a.n + (lista(a.habs)[1] ? " · " + a.habs[1].n : "")]), S.anc2)));
    if (S.anc) h += habsHTML(S.mista ? hab(S.anc, 0).concat(S.anc2 ? hab(S.anc2, 1) : []) : hab(S.anc));
    h += '<h3>Comunidade</h3><div class="cp-cards">' + lista(P().comunidades).map(c => cartao("com", c.n, c.n, lista(c.habs).map(x => x.n).join(" · "))).join("") + '</div>';
    const com = lista(P().comunidades).find(c => c.n === S.com);
    return h + (com ? md(com.desc) + habsHTML(com.habs) : "");
  }
  function tAtributos(){
    const usados = v => DH.AT.filter(([k]) => S.at[k] !== undefined && +S.at[k] === v).length, total = v => VALORES.filter(x => x === v).length;
    const sobra = VALORES.slice(); DH.AT.forEach(([k]) => { if (S.at[k] !== undefined){ const i = sobra.indexOf(+S.at[k]); if (i >= 0) sobra.splice(i, 1); } });
    return '<p>Distribua <b>+2, +1, +1, 0, 0 e −1</b>.' + (conj() ? ' Sua conjuração usa <b>' + esc(conj()) + '</b>.' : "") + '</p><p class="cp-dica">Ainda livres: ' + (sobra.length ? sobra.map(sg).join(", ") : "nenhum") + '.</p>' +
      '<div class="cp-atr">' + DH.AT.map(([k, n]) => '<div><b>' + n + '</b><select data-s="at.' + k + '" aria-label="' + n + '">' + op("", "—", S.at[k] === undefined ? "" : S.at[k]) +
        [2, 1, 0, -1].map(v => op(v, sg(v), S.at[k] === undefined ? "" : S.at[k], usados(v) >= total(v) && +S.at[k] !== v)).join("") + '</select></div>').join("") + '</div>' +
      '<div class="cp-row"><button type="button" data-a="limpaat">Limpar atributos</button></div>';
  }
  const dl = L => '<dl class="cp-res">' + L.map(([t, v]) => '<div><dt>' + t + '</dt><dd>' + esc(v === 0 ? "0" : v || "—") + '</dd></div>').join("") + '</dl>';
  function tNumeros(){
    const c = ficha(), r = DH.calc(c);
    return '<p>Calculados pela classe e pela herança. Armadura e limiares mudam quando você escolher a armadura no próximo passo.</p>' +
      dl([["Evasão", String(r.evasao)], ["Pontos de Vida", String(r.pvMax)], ["Fadiga", String(r.pfMax)], ["Esperança", "2 de " + r.espMax], ["Proficiência", String(r.prof)]]) + habsHTML(habs());
  }
  const descArma = a => a.n + " · " + a.atributo + " · " + a.alcance + " · " + a.dano + " " + a.tipo + " · " + a.maos + (a.hab ? " · " + a.hab : "");
  function tEquip(){
    const ops = slot => armas(slot).map(a => { const m = motivoArma(a, slot); return [a.n, descArma(a) + (m ? " (" + m + ")" : ""), !!m]; });
    const p = arma(1, S.arma1), semMaos = bonus().semMaos;
    let h = '<h3>Armas</h3><p class="cp-dica">' + (semMaos ? "Sua classe ignora o tipo de empunhadura: pode combinar qualquer principal com uma secundária." : "Uma principal de duas mãos, ou uma principal e uma secundária de uma mão.") +
      (conj() ? "" : " Sem atributo de conjuração, as armas mágicas ficam bloqueadas.") + '</p>' +
      linha(campo("Arma principal", selecao("arma1", ops(1), S.arma1))) + linha(campo("Arma secundária (opcional)", selecao("arma2", ops(2), S.arma2, p && DH.duasMaos(p) && !semMaos ? "A principal usa duas mãos" : "Nenhuma"))) +
      '<h3>Armadura</h3>' + linha(campo("Armadura", selecao("armadura", armaduras().map(a => [a.n, a.n + " · limiares " + lista(a.limiares).join("/") + " · Armadura " + a.armadura + (a.hab ? " · " + a.hab : "")]), S.armadura)));
    if (S.armadura){ const r = DH.calc(ficha()); h += '<p>Com ela: Evasão <b>' + r.evasao + '</b> · Armadura <b>' + r.armadura + '</b> · limiares <b>' + r.maior + "/" + r.grave + '</b>.</p>'; }
    h += '<h3>Inventário</h3><p>Você já leva: ' + FIXOS.join(", ") + ' e 1 punhado de ouro.</p>';
    if (pocoes().length) h += linha(campo("Poção", selecao("pocao", pocoes().map(n => [n, n]), S.pocao)));
    const I = itensDeClasse();
    if (I.length > 1) h += linha(campo("Item da classe", selecao("itemCls", I.map(x => [x, x]), S.itemCls)));
    else if (I.length) h += '<p>Item da classe: ' + esc(I[0]) + '.</p>';
    return h;
  }
  function tHistorico(){
    const Q = lista((classe() || {}).perguntas);
    return '<p class="cp-dica">Respostas livres e opcionais. Pode mudar, trocar as perguntas ou responder depois, na ficha.</p>' + (Q.map((q, i) => area("resp." + i, q, S.resp[i])).join("") || '<p>Escreva a origem na ficha.</p>');
  }
  function tExperiencias(){
    let h = '<p>Crie duas Experiências, cada uma com +2: uma palavra ou frase específica sobre o que o personagem viveu. Elas não podem dar magias nem talentos.</p>' +
      linha([0, 1].map(i => campo((i + 1) + "ª Experiência", entrada("exps." + i, S.exps[i]))).join(""));
    const x = expExtra();
    if (x) h += linha(campo(x.n + ": qual recebe +1?", selecao("expBonus", [0, 1].map(i => [String(i), (i + 1) + "ª" + (S.exps[i].trim() ? " · " + S.exps[i].trim() : "")]), S.expBonus)));
    if (bonus().companheiro) h += '<h3>Companheiro animal</h3><p class="cp-dica">Começa com Evasão 10, 3 de Fadiga, dano d6 corpo a corpo e duas Experiências +2.</p>' +
      linha(campo("Nome", entrada("comp.nome", S.comp.nome)) + campo("Animal", entrada("comp.especie", S.comp.especie)) + campo("Ataque padrão", entrada("comp.ataque", S.comp.ataque, "como ele ataca"))) +
      linha([0, 1].map(i => campo((i + 1) + "ª Experiência do companheiro", entrada("comp.exps." + i, S.comp.exps[i]))).join(""));
    return h;
  }
  function tCartas(){
    const n = nCartas(), C = cartasDaClasse(), D = lista((classe() || {}).dominios);
    return '<p>Escolha <b>' + n + '</b> cartas de 1º nível (' + S.cartas.length + '/' + n + '). Podem ser do mesmo domínio ou não.</p>' + D.map(d => '<h3>' + esc(d) + '</h3><div class="cp-cartas">' + C.filter(k => k.dominio === d).map(k => {
      const on = S.cartas.includes(k.num);
      return '<div class="cp-carta' + (on ? " on" : "") + '"><label class="cp-chk"><input type="checkbox" data-carta="' + k.num + '"' + (on ? " checked" : "") + (!on && S.cartas.length >= n ? " disabled" : "") + '> <b>' + esc(k.n) + '</b></label><small>' + esc(k.linha || "") + '</small>' + md(k.texto) + (k.obs ? '<p class="cp-dica"><b>Aviso:</b> ' + esc(k.obs) + '</p>' : "") + '</div>';
    }).join("") + '</div>').join("");
  }
  function tConexoes(){
    const V = lista((classe() || {}).vinculos);
    return '<p class="cp-dica">Combine com o grupo. Tudo aqui é opcional e pode ser preenchido depois, na ficha.</p>' + (V.map((q, i) => area("vinc." + i, q, S.vinc[i])).join("") || '<p>Escreva os vínculos na ficha.</p>');
  }
  function detalhesHTML(){
    return linha(campo("Nome do personagem", entrada("name", S.name)) + campo("Pronomes", entrada("pron", S.pron)) + campo("Jogador", entrada("player", S.player))) + area("apar", "Descrição", S.apar);
  }
  function tRevisao(){
    const pend = todasFaltas(), c = ficha(), r = DH.calc(c), prof = r.prof;
    const arm = a => a ? a.n + " (" + DH.danoCom(a, prof) + " " + a.tipo + ")" : "";
    return detalhesHTML() + (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + dl([
      ["Classe", S.cls + (S.sub ? " · " + S.sub : "") + (S.elem ? " (" + S.elem + ")" : "")],
      ["Herança", [S.mista ? [S.anc, S.anc2].filter(Boolean).join(" / ") + " (mista)" : S.anc, S.com].filter(Boolean).join(" · ")],
      ["Atributos", DH.AT.map(([k, n]) => n + " " + sg(r.at[k])).join(" · ")],
      ["Evasão", String(r.evasao)], ["PV · Fadiga", r.pvMax + " · " + r.pfMax], ["Esperança", String(c.dhEsp)], ["Armadura", (S.armadura ? S.armadura + " · " : "") + r.armadura],
      ["Limiares", r.maior + " / " + r.grave], ["Armas", [arm(c.dhArma1), arm(c.dhArma2)].filter(Boolean).join(" · ")],
      ["Inventário", c.dhInv.map(x => x.n).join(", ") + " e 1 punhado de ouro"],
      ["Experiências", c.dhExp.filter(x => x.n).map(x => x.n + " " + sg(x.v)).join(" · ")],
      ["Cartas", c.dhCartas.map(x => x.n).join(", ")]].concat(c.comp ? [["Companheiro", [c.comp.nome, c.comp.especie].filter(Boolean).join(", ")]] : []));
  }
  const TELAS = [tClasse, tHeranca, tAtributos, tNumeros, tEquip, tHistorico, tExperiencias, tCartas, tConexoes, tRevisao];

  const bloqueado = i => P() ? Array.from({length:i}, (_, j) => j).some(j => falta(j).length) : i > 0;
  function pinta(manter){
    const corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, p = S.passo, passos = el.querySelector(".cp-passos");
    passos.innerHTML = '<li class="feito"><button type="button" data-sistema="1">1. Sistema</button></li>' + PASSOS.map((t, i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && bloqueado(i) ? " disabled" : "") + (i === p ? ' aria-current="step"' : "") + '>' + (i + 2) + ". " + t + '</button></li>').join("");
    let h;
    if (!DH.lido()) h = '<p>Abrindo o pacote do Daggerheart…</p>';
    else if (!P()) h = '<h2>Falta o pacote do Daggerheart</h2><p>As classes, cartas e tabelas vêm do arquivo de pacote, que não faz parte do site. Importe o arquivo em Configurações e volte aqui.</p><p><a href="#config" data-config="1">Abrir Configurações</a></p>';
    else h = '<h2>Passo ' + (p + 2) + ": " + PASSOS[p] + '</h2>' + TELAS[p]() + (p < N ? '<details class="cp-det"' + (S.detalhes ? " open" : "") + '><summary>Nome, pronomes e descrição (a qualquer momento)</summary>' + detalhesHTML() + '</details>' : "");
    corpo.innerHTML = h;
    const d = corpo.querySelector(".cp-det"); if (d) d.addEventListener("toggle", () => { if (S) S.detalhes = d.open; });
    corpo.scrollTop = manter ? y : 0; pe();
  }
  function pe(){
    const av = el.querySelector('[data-a="avancar"]'), aviso = el.querySelector(".cp-aviso");
    if (!P()){ aviso.textContent = ""; av.textContent = "Avançar"; av.disabled = true; return; }
    const p = S.passo, f = p < N ? falta(p) : todasFaltas();
    aviso.textContent = f.length ? "Falta: " + f[0] + (f.length > 1 ? " (e mais " + (f.length - 1) + ")" : "") : "";
    av.textContent = p === N ? "Criar ficha" : "Avançar"; av.disabled = f.length > 0;
  }
  const poe = (k, v) => { const p = k.split("."), ult = p.pop(); p.reduce((o, x) => o[x], S)[ult] = v; };
  function muda(k, v){
    if (k.startsWith("at.")){ const a = k.slice(3); if (v === "") delete S.at[a]; else S.at[a] = +v; return; }
    const antes = k.split(".").reduce((o, x) => o[x], S);
    if (antes === v) return;
    poe(k, v);
    if (k === "cls") Object.assign(S, {sub:"", arma1:"", arma2:"", itemCls:"", cartas:[], resp:[], vinc:[], elem:""});
    if (k === "sub"){ S.cartas = []; S.elem = ""; }
    if (k === "anc" || k === "anc2" || k === "mista") S.expBonus = "";
    ajusta();
  }
  function acao(a){
    if (a === "voltar" && !S.passo) paraSistema();
    else if (a === "voltar"){ S.passo--; pinta(); }
    else if (a === "avancar"){ if (!P()) return; if (S.passo < N){ if (!falta(S.passo).length){ S.passo++; pinta(); } } else if (!todasFaltas().length) criar(); }
    else if (a === "fechar") fechar();
    else if (a === "recomecar"){ S = novo(); pinta(); }
    else if (a === "limpaat"){ S.at = {}; pinta(true); }
  }
  function criar(){
    const c = ficha(); adicionar(c); S = null; fechar();
    const s = document.getElementById("sheet"); if (s && s.scrollIntoView) s.scrollIntoView({behavior:"smooth", block:"start"});
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }
  function paraSistema(){ el.hidden = true; F.sistemas(); }

  function monta(){
    el = document.createElement("div"); el.className = "cp cpdh"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar personagem de Daggerheart"><header><strong>Criar personagem · Daggerheart</strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      if (e.target.closest("[data-config]")){ fechar(); return; }
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.pick){ muda(b.dataset.pick, b.dataset.v); pinta(true); }
      else if (b.dataset.sistema) paraSistema();
      else if (b.dataset.ir !== undefined){ const i = +b.dataset.ir; if (i <= S.passo || !bloqueado(i)){ S.passo = i; pinta(); } }
      else if (b.dataset.a) acao(b.dataset.a);
    });
    const digitado = t => t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type === "text");
    el.addEventListener("change", e => {
      const t = e.target;
      if (t.dataset.carta){
        const n = +t.dataset.carta, i = S.cartas.indexOf(n);
        if (t.checked && i < 0 && S.cartas.length < nCartas()) S.cartas.push(n); else if (!t.checked && i >= 0) S.cartas.splice(i, 1);
        pinta(true);
      }
      else if (t.dataset.s && !digitado(t)){ muda(t.dataset.s, t.type === "checkbox" ? t.checked : t.value); pinta(true); }
    });
    el.addEventListener("input", e => { const t = e.target; if (t.dataset.s && digitado(t)){ poe(t.dataset.s, t.value); pe(); } });
    el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
    document.addEventListener("escudo:pacote", e => { if (e.detail.sistema === "dh" && !el.hidden) DH.carrega().then(() => { if (S){ S.passo = 0; ajusta(); pinta(); } }); });
  }
  function abrir(){
    if (!el) monta();
    if (!S) S = novo();
    el.hidden = false; document.body.classList.add("cp-aberto"); ajusta(); if (!P()) S.passo = 0; pinta(); el.querySelector(".cp-corpo").focus();
    if (!DH.lido()) DH.carrega().then(() => { if (S && !el.hidden){ ajusta(); pinta(); } });
  }
  return {abrir};
};
