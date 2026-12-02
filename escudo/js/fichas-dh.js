/* Ficha de Daggerheart. Chamado por fichas.js, que passa as funções internas dele.
   Aqui só há regras de cálculo. Textos e tabelas vêm do pacote importado (js/pacotes.js).
   A ficha guarda uma cópia dos números (classe, armas, armadura, bônus), para continuar calculando sem o pacote. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.fichaDH = function(F){
  const {$, esc, sg, save, inp, num, sel, renderSheet, setOut, toast} = F;
  const AT = [["agi","Agilidade"],["for","Força"],["acu","Acuidade"],["ins","Instinto"],["pre","Presença"],["con","Conhecimento"]];
  const ETAPAS = ["Fundamental","Especialização","Maestria"], CAMPOS_ETAPA = ["fundamental","especializacao","maestria"];
  const DADOS_COMP = ["d6","d8","d10","d12"], ALC_COMP = ["Corpo a corpo","Muito próximo","Próximo","Distante","Muito distante"];
  const TREINO = [["afago","Afago",1],["apegado","Apegado",1],["atento","Atento",3],["blindado","Blindado",1],["feroz","Feroz",3],["inteligente","Inteligente",3],["luz","Luz no Fim do Túnel",1],["resiliente","Resiliente",3]];
  const MOVES = {
    curto:[["preparar","Preparar-se"],["armadura","Reparar Armadura"],["fadiga","Reduzir Fadiga"],["feridas","Tratar Feridas"]],
    longo:[["preparar","Preparar-se"],["armadura","Reparar Armadura por Completo"],["projeto","Trabalhar em um Projeto"],["feridas","Tratar Todas as Feridas"],["fadiga","Zerar Fadiga"]]
  };
  const lista = v => Array.isArray(v) ? v : [];
  const copia = v => JSON.parse(JSON.stringify(v));
  const int = (v, d) => { const n = Math.trunc(+v); return Number.isFinite(n) ? n : d || 0; };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const dado = n => 1 + Math.floor(Math.random() * n);
  const md = t => t ? '<div class="nv-md">' + (window.EscudoNotas ? EscudoNotas.md(t) : '<p>' + esc(t) + '</p>') + '</div>' : "";

  /* ---------- pacote ---------- */
  let P = null, lido = false, lendo = null;
  function carrega(){
    if (lendo) return lendo;
    const p = ESCUDO.pacotes ? ESCUDO.pacotes.pega("dh") : Promise.resolve(null);
    return (lendo = p.then(d => { P = d; lido = true; lendo = null; return d; }));
  }
  document.addEventListener("escudo:pacote", e => {
    if (e.detail.sistema !== "dh") return;
    lendo = null; lido = false; carrega().then(redesenha);
  });
  /* itens feitos no Criador de itens entram nas listas da ficha */
  const meus = () => ESCUDO.itensDeDH ? ESCUDO.itensDeDH() : {armas:[], armaduras:[], itens:[]};
  const daLista = (k, v) => v === "" ? null : v[0] === "m" ? meus()[k].find(x => "m" + x.id === v) || null : P ? lista(P[k])[+v] || null : null;
  const descItem = n => { const x = acha("itens", n) || acha("consumiveis", n) || meus().itens.find(y => y.n === n); return x ? x.t : ""; };
  const redesenha = () => { const c = F.atual(); if (c && c.ed === "dh") renderSheet(); F.sistemasMudaram && F.sistemasMudaram(); };
  const acha = (k, n) => P ? lista(P[k]).find(x => x.n === n) : null;
  const carta = n => P ? lista(P.cartas).find(x => x.num === n) : null;

  /* ---------- dados da ficha ---------- */
  function defaults(c){
    const d = {pron:"", dhElem:"", anc:"", anc2:"", mista:false, com:"", dhAt:{agi:0,for:0,acu:0,ins:0,pre:0,con:0}, dhExp:[{n:"",v:2},{n:"",v:2}], dhEtapa:1,
      dhCls:null, dhBon:{}, dhAj:{ev:0,pv:0,pf:0,arm:0,maior:0,grave:0,prof:0},
      pvM:0, pfM:0, armM:0, dhEsp:2, dhCic:0, dhMorto:"", dhInc:false, dhMassivo:false,
      ouro:{p:1,b:0,c:0}, dhArma1:null, dhArma2:null, dhArmasInv:[], dhArmadura:null, dhInv:[], dhCartas:[], dhCont:{},
      dhDom:[], dhMc:null, dhNiveis:[], comp:null, dhHist:"", dhVinc:"", dhApar:""};
    Object.keys(d).forEach(k => { if (c[k] === undefined) c[k] = copia(d[k]); });
    if (!c.dhAt || typeof c.dhAt !== "object") c.dhAt = d.dhAt;
    c.dhAj = Object.assign(d.dhAj, c.dhAj);
    c.ouro = Object.assign({p:0,b:0,c:0}, c.ouro);
    ["dhExp","dhArmasInv","dhInv","dhCartas","dhDom","dhNiveis"].forEach(k => { if (!Array.isArray(c[k])) c[k] = []; });
    return c;
  }
  const novoComp = () => ({nome:"", especie:"", ataque:"", tipo:"fís", dado:"d6", alc:"Corpo a corpo", pfM:0, fora:false, exps:[{n:"",v:2},{n:"",v:2}], treino:{}});
  const nivel = c => lim(int(c.lvl, 1), 1, 10);
  const patamar = c => nivel(c) >= 8 ? 4 : nivel(c) >= 5 ? 3 : nivel(c) >= 2 ? 2 : 1;

  /* habilidades que valem para o personagem: [{origem, n, t}] */
  function habilidades(c){
    if (!P) return [];
    const L = [], poe = (origem, hs) => lista(hs).forEach(h => h && L.push({origem, n:h.n, t:h.t}));
    const cl = acha("classes", c.cls), sub = lista(P.subclasses).find(s => s.n === c.sub && s.classe === c.cls);
    if (cl){ poe(c.cls + " · Esperança", cl.esperanca ? [cl.esperanca] : []); poe(c.cls, cl.habs); }
    if (sub) CAMPOS_ETAPA.slice(0, lim(c.dhEtapa, 1, 3)).forEach((k, i) => poe(sub.n + " · " + ETAPAS[i], sub[k]));
    // multiclasse: habilidades da segunda classe (sem a de Esperança) e da subclasse dela
    const mc = c.dhMc, cl2 = mc ? acha("classes", mc.cls) : null, sub2 = mc ? lista(P.subclasses).find(s => s.n === mc.sub && s.classe === mc.cls) : null;
    if (cl2) poe(mc.cls + " · Multiclasse", cl2.habs);
    if (sub2) CAMPOS_ETAPA.slice(0, lim(mc.etapa, 1, 3)).forEach((k, i) => poe(sub2.n + " · " + ETAPAS[i], sub2[k]));
    const a = acha("ancestralidades", c.anc), b = c.mista ? acha("ancestralidades", c.anc2) : null;
    if (c.mista){ if (a) poe(a.n, lista(a.habs).slice(0, 1)); if (b) poe(b.n, lista(b.habs).slice(1, 2)); }
    else if (a) poe(a.n, a.habs);
    const com = acha("comunidades", c.com); if (com) poe(com.n, com.habs);
    return L;
  }
  /* bônus permanentes escritos nas habilidades; os que valem só em certas situações ficam de fora */
  function bonusDe(L){
    const b = {ev:0, pv:0, pf:0, lim:0, grave:0, limProf:0, repouso:0, companheiro:false, semMaos:false};
    L.forEach(h => {
      const t = String(h.t).replace(/[*_]/g, "");
      let m;
      if ((m = t.match(/bônus permanente de \+(\d+) na (?:sua )?Evasão/i))) b.ev += +m[1];
      if ((m = t.match(/bônus permanente de \+(\d+) (?:em|nos) (?:seus )?limiares de dano/i))) b.lim += +m[1];
      if ((m = t.match(/bônus permanente de \+(\d+) no seu limiar de dano grave/i))) b.grave += +m[1];
      if (/bônus nos seus limiares de dano igual à sua Proficiência/i.test(t)) b.limProf += 1;
      if ((m = t.match(/Receba (\d+) Ponto de Vida adicional/i))) b.pv += +m[1];
      if ((m = t.match(/Receba (\d+) Ponto de Fadiga adicional/i))) b.pf += +m[1];
      if (/movimento de repouso adicional/i.test(t) && /Durante um descanso, você pode/i.test(t)) b.repouso += 1;
      if (/Você tem um companheiro animal/i.test(t)) b.companheiro = true;
      if (/ignora o tipo de empunhadura/i.test(t)) b.semMaos = true;
    });
    return b;
  }
  /* com o pacote aberto, atualiza as cópias guardadas na ficha */
  function sincroniza(c){
    if (!P) return false;
    const antes = JSON.stringify([c.dhCls, c.dhBon]);
    const cl = acha("classes", c.cls), sub = lista(P.subclasses).find(s => s.n === c.sub && s.classe === c.cls);
    if (cl) c.dhCls = {n:cl.n, evasao:cl.evasao, pv:cl.pv, dominios:lista(cl.dominios).slice(), conj:String((sub && sub.conj) || "").trim()};
    const ancOk = !c.anc || acha("ancestralidades", c.anc), comOk = !c.com || acha("comunidades", c.com);
    if (cl && ancOk && comOk) c.dhBon = bonusDe(habilidades(c));
    if (c.dhBon && c.dhBon.companheiro && !c.comp) c.comp = novoComp();
    return antes !== JSON.stringify([c.dhCls, c.dhBon]);
  }

  /* modificadores escritos nas armas e armaduras equipadas */
  function equipado(c){
    const r = {ev:0, arm:0, at:{}, de:[]};
    [c.dhArma1, c.dhArma2, c.dhArmadura].forEach(x => {
      if (!x || !x.hab) return;
      const t = String(x.hab).replace(/[–−]/g, "-");
      let m;
      if ((m = t.match(/([+-]\d+) (?:em|na) Evasão/i))){ r.ev += +m[1]; r.de.push(x.n + " " + sg(+m[1]) + " Evasão"); }
      if (x !== c.dhArmadura && (m = t.match(/\+(\d+) Pontos? de Armadura/i))){ r.arm += +m[1]; r.de.push(x.n + " +" + m[1] + " Armadura"); }
      AT.forEach(([k, n]) => { const y = t.match(new RegExp("([+-]\\d+) em " + n, "i")); if (y){ r.at[k] = (r.at[k] || 0) + +y[1]; r.de.push(x.n + " " + sg(+y[1]) + " " + n); } });
    });
    return r;
  }
  /* bônus das melhorias escolhidas ao subir de nível */
  const avanco = c => lista(c.dhNiveis).reduce((s, r) => { ["pv","pf","ev","prof"].forEach(k => s[k] += int(r[k])); return s; }, {pv:0, pf:0, ev:0, prof:0});
  function calc(c){
    defaults(c);
    const mel = avanco(c);
    const lv = nivel(c), b = Object.assign({ev:0,pv:0,pf:0,lim:0,grave:0,limProf:0,repouso:0}, c.dhBon), aj = c.dhAj, eq = equipado(c);
    const cls = c.dhCls && c.dhCls.n === c.cls ? c.dhCls : null, tr = (c.comp && c.comp.treino) || {};
    const prof = Math.max(1, 1 + (lv >= 2) + (lv >= 5) + (lv >= 8) + mel.prof + int(aj.prof));
    const arm = c.dhArmadura, extra = b.lim + b.limProf * prof;
    const maior = (arm ? int(arm.base[0]) + lv : lv) + extra + int(aj.maior);
    const grave = (arm ? int(arm.base[1]) + lv : 2 * lv) + extra + b.grave + int(aj.grave);
    const at = {}; AT.forEach(([k]) => at[k] = int(c.dhAt[k]) + (eq.at[k] || 0));
    return {nivel:lv, patamar:patamar(c), prof, at, eq,
      evasao: cls ? cls.evasao + b.ev + eq.ev + mel.ev + int(aj.ev) : null,
      pvMax: cls ? lim(cls.pv + b.pv + mel.pv + int(aj.pv), 1, 12) : 0,
      pfMax: lim(6 + b.pf + mel.pf + int(aj.pf), 1, 12),
      armadura: lim((arm ? int(arm.pa) : 0) + eq.arm + int(aj.arm), 0, 12),
      maior, grave, espMax: Math.max(0, 6 - int(c.dhCic) + (tr.luz ? 1 : 0)), repousos: 2 + b.repouso};
  }
  /* dano sofrido -> quantos PV marcar */
  function severidade(c, dano){
    const r = calc(c);
    if (dano <= 0) return {pv:0, nome:"Sem dano"};
    if (c.dhMassivo && dano >= 2 * r.grave) return {pv:4, nome:"Dano massivo"};
    if (dano >= r.grave) return {pv:3, nome:"Dano grave"};
    if (dano >= r.maior) return {pv:2, nome:"Dano maior"};
    return {pv:1, nome:"Dano menor"};
  }
  /* mantém as marcações dentro dos limites */
  function apara(c){
    const r = calc(c);
    if (r.pvMax) c.pvM = lim(int(c.pvM), 0, r.pvMax);
    c.pfM = lim(int(c.pfM), 0, r.pfMax);
    c.armM = lim(int(c.armM), 0, r.armadura);
    c.dhEsp = lim(int(c.dhEsp), 0, r.espMax);
    return r;
  }
  /* marcar Fadiga forçada: sem espaço, o que sobrar vira 1 PV */
  function marcaFadiga(c, n){
    const r = calc(c), livre = r.pfMax - c.pfM, vai = Math.min(livre, n);
    c.pfM += vai;
    if (n > vai){ c.pvM = lim(c.pvM + 1, 0, r.pvMax || 12); return {pf:vai, pv:1}; }
    return {pf:vai, pv:0};
  }
  function ganhaOuro(c, tipo, d){
    const o = c.ouro, total = o.c * 100 + o.b * 10 + o.p, passo = tipo === "c" ? 100 : tipo === "b" ? 10 : 1, t = total + d * passo;
    if (t < 0 || t > 199) return false;
    o.c = Math.floor(t / 100); o.b = Math.floor(t % 100 / 10); o.p = t % 10;
    return true;
  }

  /* ---------- armas, armadura e cartas ---------- */
  const armaDe = a => ({n:a.n, slot:a.slot === "secundaria" ? "secundaria" : "principal", atr:a.atributo, alc:a.alcance, dano:a.dano, tipo:a.tipo, maos:a.maos, hab:a.hab || "", pat:a.patamar});
  const armaduraDe = a => ({n:a.n, base:lista(a.limiares).slice(0, 2), pa:a.armadura, hab:a.hab || "", pat:a.patamar});
  const duasMaos = a => !!a && /duas/i.test(a.maos || "");
  const danoCom = (a, prof) => a && a.dano ? String(a.dano).replace(/^(\d*)d(\d+)/i, (_, q, f) => prof + "d" + f) : "";
  function equipa(c, a){
    const alvo = a.slot === "secundaria" ? "dhArma2" : "dhArma1", outro = a.slot === "secundaria" ? c.dhArma1 : c.dhArma2;
    const conflito = !(c.dhBon || {}).semMaos && outro && (a.slot === "secundaria" ? duasMaos(outro) : duasMaos(a));
    c[alvo] = a;
    return conflito;
  }
  const dominiosDe = c => [...new Set(((c.dhCls && c.dhCls.dominios) || []).concat(c.dhDom || []))];
  const naMao = c => c.dhCartas.filter(x => x.onde === "mao");
  /* carta de um domínio a que o personagem tem acesso; no domínio da multiclasse, só até metade do nível (para cima) */
  function podeCarta(c, k, teto){
    const meu = ((c.dhCls && c.dhCls.dominios) || []).includes(k.dominio);
    if (!meu && c.dhMc && c.dhMc.dom === k.dominio) teto = Math.min(teto, Math.ceil(nivel(c) / 2));
    return dominiosDe(c).includes(k.dominio) && k.nivel <= teto;
  }
  function cartasPossiveis(c){
    if (!P) return [];
    const tem = new Set(c.dhCartas.map(x => x.num));
    return lista(P.cartas).filter(x => x.grupo === "dominio" && podeCarta(c, x, nivel(c)) && !tem.has(x.num))
      .sort((a, b) => a.dominio.localeCompare(b.dominio, "pt") || a.nivel - b.nivel || a.n.localeCompare(b.n, "pt"));
  }
  function poeCarta(c, k){
    const x = {num:k.num, n:k.n, dom:k.dominio, nivel:k.nivel, tipo:k.tipo, custo:int(k.custo), onde: naMao(c).length < 5 ? "mao" : "res"};
    c.dhCartas.push(x); return x;
  }
  /* da reserva para a mão; "pagando" marca Fadiga igual ao custo; sai = carta que volta para a reserva */
  function troca(c, x, pagando, sai){
    const s = sai ? c.dhCartas.find(y => y.num === sai && y.onde === "mao") : null;
    if (!x || x.onde !== "res") return "Essa carta não está na reserva.";
    if (naMao(c).length >= 5 && !s) return "A mão está cheia: escolha a carta que vai para a reserva.";
    const custo = pagando ? int(x.custo) : 0;
    if (custo && calc(c).pfMax - c.pfM < custo) return "Fadiga livre insuficiente: a troca custa " + custo + " PF.";
    c.pfM += custo; if (s) s.onde = "res"; x.onde = "mao";
    return "";
  }
  /* cartas que não ocupam a mão: subclasse (até a etapa), ancestralidade e comunidade */
  function cartasFixas(c){
    if (!P) return [];
    const C = lista(P.cartas), L = [];
    const daSub = (sub, cls, etapa) => ETAPAS.slice(0, lim(etapa, 1, 3)).forEach(et => { const x = C.find(k => k.grupo === "subclasse" && k.n === sub && k.etapa === et && (!k.classe || k.classe === cls)); if (x) L.push(x); });
    daSub(c.sub, c.cls, c.dhEtapa); if (c.dhMc) daSub(c.dhMc.sub, c.dhMc.cls, c.dhMc.etapa);
    [c.anc, c.mista ? c.anc2 : ""].filter(Boolean).forEach(n => { const x = C.find(k => k.grupo === "ancestralidade" && k.n === n); if (x) L.push(x); });
    const m = C.find(k => k.grupo === "comunidade" && k.n === c.com); if (m) L.push(m);
    return L;
  }

  /* ---------- descanso e morte ---------- */
  function descansa(c, tipo, moves, rola){
    rola = rola || (() => dado(4));
    const r = calc(c), out = [];
    if (tipo === "longo" && c.comp && c.comp.fora){ c.comp.fora = false; c.comp.pfM = Math.max(0, compCalc(c).pfMax - 1); out.push("O companheiro voltou, com 1 PF livre."); }
    moves.forEach(m => {
      const alvo = m.alvo || "eu";
      const rec = () => { const d = rola(); return {n:d + r.patamar, txt:"1d4 (" + d + ") + " + r.patamar}; };
      const nome = (MOVES[tipo].find(x => x[0] === m.m) || [])[1];
      if (!nome) return;
      if (m.m === "preparar"){ const g = m.grupo ? 2 : 1, a = c.dhEsp; c.dhEsp = lim(c.dhEsp + g, 0, r.espMax); out.push(nome + ": +" + (c.dhEsp - a) + " Esperança."); return; }
      if (m.m === "projeto"){ out.push(nome + ": avance o projeto com o mestre."); return; }
      if (alvo === "aliado" && m.m !== "fadiga"){ out.push(nome + " em um aliado: " + (tipo === "curto" ? "ele recupera " + rec().n + "." : "ele recupera tudo.")); return; }
      const campo = m.m === "armadura" ? "armM" : m.m === "feridas" ? "pvM" : "pfM", un = m.m === "armadura" ? "PA" : m.m === "feridas" ? "PV" : "PF";
      const q = tipo === "longo" ? null : rec(), antes = c[campo];
      c[campo] = q ? Math.max(0, c[campo] - q.n) : 0;
      out.push(nome + ": " + (q ? q.txt + " = " + q.n + "; " : "") + "recuperou " + (antes - c[campo]) + " " + un + ".");
      if (campo === "pvM" && antes > c.pvM) c.dhInc = false;
      if (campo === "pfM" && c.comp && !c.comp.fora){ const a = c.comp.pfM; c.comp.pfM = q ? Math.max(0, a - q.n) : 0; if (a > c.comp.pfM) out.push("O companheiro também recuperou " + (a - c.comp.pfM) + " PF."); }
    });
    if (tipo === "longo") c.dhInc = false;
    apara(c);
    return out;
  }
  function evitarMorte(c, rola){
    const d = (rola || (() => dado(12)))();
    c.dhInc = true;
    if (d <= nivel(c)){ c.dhCic = int(c.dhCic) + 1; apara(c); return {d, cicatriz:true, fim:calc(c).espMax === 0}; }
    return {d, cicatriz:false};
  }
  function arriscarTudo(c, rola){
    rola = rola || (() => dado(12));
    const h = rola(), m = rola();
    if (h === m){ c.pvM = 0; c.pfM = 0; return {h, m, res:"critico"}; }
    if (h > m) return {h, m, res:"esperanca"};
    c.dhMorto = "Atravessou o véu da morte ao arriscar tudo."; return {h, m, res:"medo"};
  }

  /* ---------- companheiro ---------- */
  function compCalc(c){
    const p = c.comp || novoComp(), t = p.treino || {};
    const passos = Math.max(0, DADOS_COMP.indexOf(p.dado)) + Math.max(0, ALC_COMP.indexOf(p.alc));
    const feitos = TREINO.reduce((s, [k]) => s + int(t[k]), 0);
    // companheiro que veio pela multiclasse só conta os aumentos dados desde então
    const R = lista(c.dhNiveis), veio = R.findIndex(x => x.compCriado);
    const previstos = veio >= 0 ? R.slice(veio).reduce((s, x) => s + lista(x.treinos).length, 0) : nivel(c) - 1 + (c.dhEtapa >= 2 ? 1 : 0) + (c.dhEtapa >= 3 ? 2 : 0);
    return {evasao: 10 + 2 * int(t.atento), pfMax: 3 + int(t.resiliente), dano: calc(c).prof + p.dado, passos, ferozes:int(t.feroz), feitos, previstos};
  }

  /* ---------- tela ---------- */
  let aviso = "", repouso = {tipo:"curto", m:[]}, morte = null;
  let ficha = "";
  const op = (L, v, vazio) => [["", vazio]].concat(L.includes(v) || !v ? L : L.concat(v)).map(x => Array.isArray(x) ? x : [x, x]);
  const opcoes = (L, v) => L.map(([a, b]) => '<option value="' + esc(a) + '"' + (a === v ? " selected" : "") + '>' + esc(b) + '</option>').join("");
  const nomes = k => P ? lista(P[k]).map(x => x.n) : [];
  const bt = (act, txt, extra) => '<button type="button" data-act="' + act + '"' + (extra ? " " + extra : "") + '>' + txt + '</button>';
  function trilha(nome, rot, total, marc, cls){
    return '<div class="dh-tr"><span>' + rot + '</span><div class="dh-bx" role="group" aria-label="' + rot + '">' + Array.from({length:total}, (_, i) =>
      '<button type="button" class="' + (cls || "") + '" data-act="dhbox" data-r="' + nome + '" data-i="' + (i + 1) + '" aria-pressed="' + (i < marc) + '" aria-label="' + rot + " " + (i + 1) + '"></button>').join("") +
      (total ? "" : '<em>—</em>') + '</div><b>' + marc + "/" + total + '</b></div>';
  }
  const st = (rot, v, nota) => '<div class="st"><span>' + rot + '</span><b class="dh-n">' + v + '</b>' + (nota ? '<small>' + nota + '</small>' : "") + '</div>';
  function armaHTML(c, a, rot, chave){
    if (!a) return '<div class="dh-arma vazia"><b>' + rot + '</b><span>nenhuma</span></div>';
    const r = calc(c), atr = AT.find(x => x[1] === a.atr);
    return '<div class="dh-arma"><b>' + rot + ': ' + esc(a.n) + '</b><span>' + esc(a.atr || "") + (atr ? " " + sg(r.at[atr[0]]) : "") + ' · ' + esc(a.alc || "") + ' · <strong>' + esc(danoCom(a, r.prof)) + " " + esc(a.tipo || "") + '</strong> · ' + esc(a.maos || "") + '</span>' +
      (a.hab ? '<small>' + esc(a.hab) + '</small>' : "") + '<div class="bt">' + rolagem().botoes(c, chave) + bt("dhguarda", "Tirar", 'data-i="' + chave + '"') + '</div></div>';
  }
  function cartaHTML(c, num, x, botoes){
    const k = carta(num), nome = k ? k.n : x ? x.n : "Carta " + num;
    const linha = k ? k.linha || "" : x ? [x.tipo, x.nivel + "º nível · " + x.dom, "Custo " + x.custo].filter(Boolean).join(" | ") : "";
    let cont = "";
    if (k && k.contador){
      const t = k.contador, v = int(c.dhCont[num]), rot = t.tipo === "marcadores" ? "Marcadores" : t.tipo === "dados" ? "Dados " + (t.dado || "") : "Valor do " + (t.dado || "dado");
      cont = '<div class="dh-cont"><span>' + esc(rot) + '</span>' + bt("dhcont", "−", 'data-n="' + num + '" data-d="-1" aria-label="Tirar de ' + esc(nome) + '"') + '<b>' + v + '</b>' + bt("dhcont", "+", 'data-n="' + num + '" data-d="1" aria-label="Pôr em ' + esc(nome) + '"') + '</div>';
    }
    return '<article class="dh-carta" data-num="' + num + '"><h4>' + esc(nome) + (linha ? ' <span>| ' + esc(linha) + '</span>' : "") + '</h4>' +
      (k ? '<details><summary>Texto</summary>' + md(k.texto) + '</details>' + (k.obs ? '<p class="dh-obs"><b>Aviso:</b> ' + esc(k.obs) + '</p>' : "") : '<p class="note">Importe o pacote para ver o texto.</p>') +
      cont + (botoes ? '<div class="bt">' + botoes + '</div>' : "") + '</article>';
  }
  function secCartas(c){
    const mao = naMao(c), res = c.dhCartas.filter(x => x.onde === "res"), fora = c.dhCartas.filter(x => x.onde === "fora"), pos = cartasPossiveis(c), fixas = cartasFixas(c);
    const tirar = x => bt("dhcfora", "Remover do jogo", 'data-n="' + x.num + '" data-c="1"') + bt("dhcdel", "Tirar da ficha", 'data-n="' + x.num + '" data-c="1"');
    return '<section class="csb cs-mg dh-cartas"><h2>Cartas de domínio</h2><p class="note">Domínios: ' + esc(dominiosDe(c).join(" e ") || "escolha a classe") + ' · cartas até o ' + nivel(c) + 'º nível.</p>' +
      (P && ESCUDO.biblioteca ? '<div class="bt">' + bt("dhbibcartas", "Ver todas as cartas na Biblioteca") + '</div>' : "") +
      '<h3>Mão (' + mao.length + '/5)</h3><div class="dh-cg">' + (mao.map(x => cartaHTML(c, x.num, x, bt("dhres", "Para a reserva", 'data-n="' + x.num + '"') + tirar(x))).join("") || '<p class="note">Nenhuma carta na mão.</p>') + '</div>' +
      '<h3>Reserva (' + res.length + ')</h3><div class="dh-cg">' + (res.map(x => cartaHTML(c, x.num, x,
        (mao.length >= 5 ? '<label>Sai da mão<select id="dh-sai-' + x.num + '">' + opcoes([["","Escolha"]].concat(mao.map(y => [String(y.num), y.n])), "") + '</select></label>' : "") +
        bt("dhpaga", "Trocar agora (" + x.custo + " PF)", 'data-n="' + x.num + '"') + bt("dhgratis", "Trocar no descanso", 'data-n="' + x.num + '"') + tirar(x))).join("") || '<p class="note">A reserva está vazia.</p>') + '</div>' +
      (fora.length ? '<details class="howto"><summary>Fora do jogo (' + fora.length + ')</summary><ul>' + fora.map(x => '<li>' + esc(x.n) + ' ' + bt("dhcdel", "Tirar da ficha", 'data-n="' + x.num + '" data-c="1"') + '</li>').join("") + '</ul></details>' : "") +
      '<div class="bt pick">' + (P ? '<select id="dh-pick-carta" aria-label="Carta de domínio">' + opcoes([["","Carta de domínio…"]].concat(pos.map(x => [String(x.num), x.dominio + " " + x.nivel + " · " + x.n + " (" + x.tipo + ", custo " + x.custo + ")"])), "") + '</select>' + bt("dhaddcarta", "Adicionar", 'class="go"') : '<span class="note">Importe o pacote em Configurações para escolher cartas.</span>') + '</div>' +
      '<h3>Sempre ativas</h3><div class="dh-cg">' + (fixas.map(k => cartaHTML(c, k.num, null)).join("") || '<p class="note">' + (P ? "Escolha subclasse, ancestralidade e comunidade." : "Aparecem com o pacote importado.") + '</p>') + '</div></section>';
  }
  function secDescanso(c){
    const r = calc(c), t = repouso.tipo, M = MOVES[t];
    const linhas = Array.from({length:r.repousos}, (_, i) => {
      const m = repouso.m[i] || {};
      return '<div class="dh-mov"><label>Movimento ' + (i + 1) + '<select data-dhr="m" data-i="' + i + '">' + opcoes([["","Nenhum"]].concat(M), m.m || "") + '</select></label>' +
        (m.m === "preparar" ? '<label class="inl"><input type="checkbox" data-dhr="grupo" data-i="' + i + '"' + (m.grupo ? " checked" : "") + '> com alguém do grupo</label>' : "") +
        (m.m === "feridas" || m.m === "armadura" ? '<label class="inl"><input type="checkbox" data-dhr="alvo" data-i="' + i + '"' + (m.alvo === "aliado" ? " checked" : "") + '> em um aliado</label>' : "") + '</div>';
    }).join("");
    return '<section class="csb dh-desc"><h2>Descanso</h2><p class="note">Troque as cartas antes, sem custo, e depois escolha os movimentos.</p><div class="bt" role="radiogroup" aria-label="Tipo de descanso">' +
      [["curto","Descanso curto"],["longo","Descanso longo"]].map(([k, n]) => bt("dhtipo", n, 'data-i="' + k + '" aria-pressed="' + (t === k) + '"')).join("") + '</div>' + linhas +
      '<div class="bt">' + bt("dhdescansa", "Descansar", 'class="go"') + '</div></section>';
  }
  function secDano(c){
    const r = calc(c), caiu = r.pvMax && c.pvM >= r.pvMax;
    let m = "";
    if (c.dhMorto) m = '<div class="dh-morte"><b>Personagem morto.</b> <span>' + esc(c.dhMorto) + '</span><div class="bt">' + bt("dhrevive", "Desfazer") + '</div></div>';
    else if (caiu || morte) m = '<div class="dh-morte"><b>Movimento de morte</b>' +
      (morte && morte.res === "esperanca" ? '<p>Esperança ' + morte.h + ' × Medo ' + morte.m + ': continua de pé. Divida ' + morte.h + ' entre PV e Fadiga.</p><label>PV a recuperar<input type="number" id="dh-split" min="0" max="' + morte.h + '" value="' + Math.min(morte.h, c.pvM) + '"></label><div class="bt">' + bt("dhsplit", "Recuperar", 'class="go"') + '</div>'
        : c.dhInc ? '<p>Inconsciente: volta ao recuperar 1 PV ou no descanso longo.</p>'
        : caiu ? '<div class="bt">' + bt("dhevitar", "Evitar a morte") + bt("dharriscar", "Arriscar tudo") + bt("dhsacrificio", "Sacrifício glorioso", 'data-c="1"') + '</div>' : "") + '</div>';
    return '<section class="csb dh-dano"><h2>Dano e Vida</h2><div class="stats">' + st("Menor", "1 PV", "abaixo de " + r.maior) + st("Maior", r.maior, "2 PV") + st("Grave", r.grave, "3 PV") + (c.dhMassivo ? st("Massivo", 2 * r.grave, "4 PV") : "") + '</div>' +
      trilha("pv", "PV", r.pvMax, c.pvM) + trilha("pf", "Fadiga", r.pfMax, c.pfM) + (c.pfM >= r.pfMax ? '<p class="dh-obs">Toda a Fadiga marcada: o personagem está <b>Vulnerável</b>.</p>' : "") +
      trilha("arm", "Armadura", r.armadura, c.armM, "arm") + trilha("esp", "Esperança", r.espMax, c.dhEsp, "esp") +
      '<div class="dh-hit"><label>Dano sofrido<input type="number" id="dh-dano" min="0" inputmode="numeric"></label><div class="bt" id="dh-sev"></div></div>' +
      '<div class="bt">' + bt("dhfad", "Marcar 1 Fadiga") + '<label class="inl"><input type="checkbox" data-k="dhMassivo"' + (c.dhMassivo ? " checked" : "") + '> Regra de dano massivo</label><label>Cicatrizes' + num("dhCic", c.dhCic, 'min="0" max="6"') + '</label></div>' + m + '</section>';
  }
  function mostraSev(){
    const c = F.atual(), el = $("dh-sev"), v = $("dh-dano"); if (!el || !v) return;
    if (v.value === ""){ el.innerHTML = ""; return; }
    const s = severidade(c, int(v.value)), r = calc(c);
    el.innerHTML = '<span><b>' + s.nome + '</b>' + (s.pv ? ': marque ' + s.pv + ' PV' : "") + '</span>' + (s.pv ? bt("dhmarca", "Marcar " + s.pv + " PV", 'data-i="' + s.pv + '" class="go"') +
      (c.armM < r.armadura ? bt("dhmarca", "Usar 1 PA e marcar " + (s.pv - 1) + " PV", 'data-i="' + (s.pv - 1) + '" data-pa="1"') : "") : "");
  }
  function secComp(c){
    const treinador = (c.dhBon || {}).companheiro;
    if (!c.comp) return '<section class="csb dh-comp"><h2>Companheiro animal</h2><p class="note">A subclasse Treinador do Patrulheiro tem um companheiro.</p><div class="bt">' + bt("dhcompnovo", "Criar ficha de companheiro") + '</div></section>';
    const p = c.comp, r = compCalc(c), regra = P && lista(P.regras).find(x => x.t === "Companheiro animal");
    return '<section class="csb dh-comp"><h2>Companheiro animal</h2><div class="g"><label>Nome' + inp("comp.nome", p.nome) + '</label><label>Animal' + inp("comp.especie", p.especie) + '</label><label class="w2">Ataque padrão' + inp("comp.ataque", p.ataque) + '</label>' +
      '<label>Dado de dano' + sel("comp.dado", DADOS_COMP, p.dado) + '</label><label>Alcance' + sel("comp.alc", ALC_COMP, p.alc) + '</label><label>Tipo de dano' + sel("comp.tipo", ["fís","mág"], p.tipo) + '</label></div>' +
      '<div class="stats">' + st("Evasão", r.evasao) + st("Dano", esc(r.dano), esc(p.tipo)) + '</div>' + (p.fora ? "" : '<div class="bt">' + rolagem().botoes(c, "comp") + '</div>') + trilha("comp", "Fadiga", r.pfMax, p.pfM) +
      (p.fora ? '<p class="dh-obs">Fora de cena até o próximo descanso longo.</p>' : "") +
      (r.passos > r.ferozes ? '<p class="dh-obs">Dado ou alcance acima do normal: cada passo vem de uma marca em Feroz (' + r.passos + ' passos, ' + r.ferozes + ' marcas).</p>' : "") +
      '<h3>Experiências do companheiro</h3>' + p.exps.map((x, i) => '<div class="dh-exp">' + inp("comp.exps." + i + ".n", x.n, 'aria-label="Experiência do companheiro"') + num("comp.exps." + i + ".v", x.v, 'aria-label="Bônus"') + bt("dhcompexpdel", "×", 'class="x" data-i="' + i + '" aria-label="Tirar experiência"') + '</div>').join("") +
      '<div class="bt">' + bt("dhcompexp", "+ Experiência") + '</div><h3>Treinamento (' + r.feitos + ' de ' + r.previstos + ' pelo nível)</h3><div class="dh-treino">' +
      TREINO.map(([k, n, max]) => '<div><span>' + n + '</span>' + Array.from({length:max}, (_, i) => '<button type="button" class="dh-q" data-act="dhtreino" data-r="' + k + '" data-i="' + (i + 1) + '" aria-pressed="' + (int((p.treino || {})[k]) > i) + '" aria-label="' + n + " " + (i + 1) + '"></button>').join("") + '</div>').join("") + '</div>' +
      (regra ? '<details class="howto"><summary>Regras do companheiro</summary>' + md(regra.texto) + '</details>' : "") + (treinador ? "" : '<div class="bt">' + bt("dhcompdel", "Apagar o companheiro", 'data-c="1"') + '</div>') + '</section>';
  }

  function secEvolucao(c){
    const R = c.dhNiveis, n = nivel(c);
    return '<section class="csb dh-evo"><h2>Evolução</h2>' +
      (n < 10 ? '<div class="bt">' + bt("dhsubir", "Subir para o nível " + (n + 1), 'class="go"') + '</div>' : '<p class="note">Nível máximo.</p>') +
      (c.dhMc ? '<p><b>Multiclasse:</b> ' + esc(c.dhMc.cls + " · " + c.dhMc.sub + " (" + ETAPAS[lim(c.dhMc.etapa, 1, 3) - 1] + "), domínio " + c.dhMc.dom) + '</p>' : "") +
      R.slice().reverse().map(r => '<details class="dh-hab"><summary><b>Nível ' + r.para + '</b></summary><ul>' + lista(r.resumo).map(x => '<li>' + esc(x) + '</li>').join("") + '</ul></details>').join("") +
      (R.length ? '<div class="bt">' + bt("dhdesfaz", "Desfazer o nível " + R[R.length - 1].para, 'data-c="1"') + '</div><p class="note">Com níveis registrados, classe, subclasse e nível mudam só por aqui. Para trocar, desfaça os níveis.</p>' : "") + '</section>';
  }
  const conjuracao = c => [...new Set([(c.dhCls || {}).conj, (c.dhMc || {}).conj].filter(Boolean))].join(" ou ");

  function render(c){
    defaults(c);
    if (ficha !== c.id){ ficha = c.id; aviso = ""; morte = null; repouso = {tipo:"curto", m:[]}; }
    if (!lido) carrega().then(redesenha);
    if (sincroniza(c)) save();
    const r = apara(c), eqTxt = r.eq.de;
    const subs = P ? lista(P.subclasses).filter(s => s.classe === c.cls).map(s => s.n) : [];
    const armas = P ? lista(P.armas) : [], armds = P ? lista(P.armaduras) : [];
    const optArma = armas.map((a, i) => [String(i), a.patamar + "º · " + (a.slot === "secundaria" ? "Sec." : "Princ.") + " · " + a.n + " (" + a.atributo + ", " + a.dano + " " + a.tipo + ")"]);
    const M = meus();
    const rotArma = (a, meu) => (meu ? "Meu · " : "") + a.patamar + "º · " + (a.slot === "secundaria" ? "Sec." : "Princ.") + " · " + a.n + " (" + a.atributo + ", " + a.dano + " " + a.tipo + ")";
    const rotArmd = (a, meu) => (meu ? "Meu · " : "") + a.patamar + "º · " + a.n + " (" + lista(a.limiares).join("/") + ", Armadura " + a.armadura + ")";
    const optArmaTodas = M.armas.map(a => ["m" + a.id, rotArma(a, true)]).concat(optArma);
    const optArmd = M.armaduras.map(a => ["m" + a.id, rotArmd(a, true)]).concat(armds.map((a, i) => [String(i), rotArmd(a)]));
    const H = {};
    H.id = '<section class="csb cs-id"><h2>Identidade</h2><div class="g">' +
      '<label>Sistema' + sel("ed", [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"],["t20","Tormenta20"],["dh","Daggerheart"]], "dh") + '</label>' +
      '<label class="w2">Nome' + inp("name", c.name) + '</label><label>Pronomes' + inp("pron", c.pron) + '</label><label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      '<label>Classe' + sel("cls", op(nomes("classes"), c.cls, "Escolha"), c.cls) + '</label>' +
      '<label>Subclasse' + sel("sub", op(subs, c.sub, c.cls ? "Escolha" : "Escolha a classe"), c.sub) + '</label>' +
      '<label>Nível' + num("lvl", c.lvl, 'min="1" max="10"') + '</label>' +
      '<label>Etapa da subclasse' + sel("dhEtapa", [["1","Fundamental"],["2","Especialização"],["3","Maestria"]], String(c.dhEtapa)) + '</label>' +
      '<label>' + (c.mista ? "Ancestralidade (1ª habilidade)" : "Ancestralidade") + sel("anc", op(nomes("ancestralidades"), c.anc, "Escolha"), c.anc) + '</label>' +
      (c.mista ? '<label>Ancestralidade (2ª habilidade)' + sel("anc2", op(nomes("ancestralidades"), c.anc2, "Escolha"), c.anc2) + '</label>' : "") +
      '<label>Comunidade' + sel("com", op(nomes("comunidades"), c.com, "Escolha"), c.com) + '</label>' +
      (c.dhElem || habilidades(c).some(h => /seguintes elementos/i.test(h.t)) ? '<label>Elemento' + inp("dhElem", c.dhElem) + '</label>' : "") +
      '<label class="inl"><input type="checkbox" data-k="mista"' + (c.mista ? " checked" : "") + '> Ancestralidade mista</label></div>' +
      (lido && !P ? '<p class="dh-obs">Sem o pacote do Daggerheart: a ficha abre e calcula com o que já estava guardado, mas sem listas, textos e cartas. Importe o arquivo em <a href="#config">Configurações</a>.</p>' : "") + '</section>';
    H.hero = '<section class="csb cs-hero"><h2><span>Nível ' + r.nivel + ' · ' + r.patamar + 'º patamar</span><em>Daggerheart</em></h2>' +
      '<div class="pt">' + (c.img ? '<img src="' + c.img + '" alt="Retrato de ' + esc(c.name) + '">' : '<div class="pt-empty">Sem retrato</div>') + '</div>' +
      '<div class="hero-n" data-out="hero-name"></div><div class="hero-s" data-out="hero-sub"></div>' +
      '<div class="bt pt-bt"><label class="pt-up">' + (c.img ? "Trocar retrato" : "Escolher retrato") + '<input type="file" accept="image/*" id="pt-file" hidden></label>' + (c.img ? bt("delimg", "Tirar") : "") + '</div></section>';
    H.num = '<section class="csb cs-cb"><h2>Números</h2><div class="stats">' + st("Evasão", r.evasao == null ? "—" : r.evasao) + st("Armadura", r.armadura) + st("Proficiência", r.prof) +
      (conjuracao(c) ? st("Conjuração", esc(conjuracao(c))) : "") + '</div>' +
      (eqTxt.length ? '<p class="note">Do equipamento, já somado: ' + esc(eqTxt.join("; ")) + '.</p>' : "") +
      '<details class="howto"><summary>Ajustes manuais</summary><p class="note">Para bônus de cartas, itens ou da mesa. Os bônus permanentes de classe, subclasse, ancestralidade e equipamento já entram sozinhos; os de cartas e os que valem só em certas situações, não.</p><div class="g">' +
      [["ev","Evasão"],["pv","PV máximos"],["pf","Fadiga máxima"],["arm","Armadura"],["maior","Limiar maior"],["grave","Limiar grave"],["prof","Proficiência"]].map(([k, n]) => '<label>' + n + num("dhAj." + k, c.dhAj[k]) + '</label>').join("") + '</div></details></section>';
    H.at = '<section class="csb cs-ab"><h2>Atributos</h2><p class="note">Toque no número para rolar o teste.</p><div class="abs">' + AT.map(([k, n]) => '<div class="ab"><div class="abn">' + n + '</div><button type="button" class="big dh-rola" data-act="dhd:at" data-i="' + k + '" aria-label="Rolar teste de ' + n + ' (' + sg(r.at[k]) + ')" title="Rolar teste de ' + n + '">' + sg(r.at[k]) + '</button><div class="abrow"><label>Valor' + num("dhAt." + k, c.dhAt[k], 'min="-5" max="9" aria-label="' + n + '"') + '</label></div></div>').join("") + '</div></section>';
    H.exp = '<section class="csb dh-exps"><h2>Experiências</h2><p class="note">Gaste 1 Esperança para somar uma Experiência ao teste.</p>' +
      c.dhExp.map((x, i) => '<div class="dh-exp">' + inp("dhExp." + i + ".n", x.n, 'placeholder="Ex.: uma história do personagem" aria-label="Experiência ' + (i + 1) + '"') + num("dhExp." + i + ".v", x.v, 'aria-label="Bônus da experiência ' + (i + 1) + '"') + bt("dhexpdel", "×", 'class="x" data-i="' + i + '" aria-label="Tirar experiência"') + '</div>').join("") +
      '<div class="bt">' + bt("dhexp", "+ Experiência") + '</div></section>';
    H.eq = '<section class="csb cs-at dh-armas"><h2>Armas e armadura</h2>' + armaHTML(c, c.dhArma1, "Principal", "dhArma1") + armaHTML(c, c.dhArma2, "Secundária", "dhArma2") +
      (!(c.dhBon || {}).semMaos && duasMaos(c.dhArma1) && c.dhArma2 ? '<p class="dh-obs">Arma principal de duas mãos não combina com arma secundária.</p>' : "") +
      (c.dhArmadura ? '<div class="dh-arma"><b>Armadura: ' + esc(c.dhArmadura.n) + '</b><span>limiares base ' + c.dhArmadura.base.join("/") + ' · Armadura ' + c.dhArmadura.pa + '</span>' + (c.dhArmadura.hab ? '<small>' + esc(c.dhArmadura.hab) + '</small>' : "") + '<div class="bt">' + bt("dhsemarm", "Tirar armadura") + '</div></div>' : '<div class="dh-arma vazia"><b>Armadura</b><span>nenhuma</span></div>') +
      '<h3>Armas no inventário (' + c.dhArmasInv.length + '/2)</h3>' + (c.dhArmasInv.map((a, i) => '<div class="dh-arma"><b>' + esc(a.n) + '</b><span>' + esc([a.slot === "secundaria" ? "Secundária" : "Principal", a.atr, a.alc, danoCom(a, r.prof) + " " + a.tipo, a.maos].join(" · ")) + '</span><div class="bt">' + bt("dhsaca", "Equipar", 'data-i="' + i + '"') + bt("dhsaca", "Equipar marcando 1 PF", 'data-i="' + i + '" data-pf="1"') + bt("dhinvarmadel", "Largar", 'data-i="' + i + '" data-c="1"') + '</div></div>').join("") || '<p class="note">Vazio.</p>') +
      (optArmaTodas.length ? '<div class="bt pick"><select id="dh-pick-arma" aria-label="Escolher arma">' + opcoes([["","Escolher arma…"]].concat(optArmaTodas), "") + '</select>' + bt("dhequipa", "Equipar", 'class="go"') + bt("dhguardanova", "Pôr no inventário") + '</div>' : "") +
      (optArmd.length ? '<div class="bt pick"><select id="dh-pick-armadura" aria-label="Escolher armadura">' + opcoes([["","Escolher armadura…"]].concat(optArmd), "") + '</select>' + bt("dhveste", "Vestir", 'class="go"') + '</div>' : "") + '</section>';
    const tes = [...new Set((P ? lista(P.itens).map(x => x.n).concat(lista(P.consumiveis).map(x => x.n)) : []).concat(M.itens.map(x => x.n)))];
    H.inv = '<section class="csb cs-inv dh-inv"><h2>Inventário e ouro</h2><div class="dh-ouro">' + [["p","Punhados",9],["b","Bolsas",9],["c","Baús",1]].map(([k, n]) => '<div class="dh-cont"><span>' + n + '</span>' + bt("dhouro", "−", 'data-r="' + k + '" data-i="-1" aria-label="Menos ' + n + '"') + '<b>' + c.ouro[k] + '</b>' + bt("dhouro", "+", 'data-r="' + k + '" data-i="1" aria-label="Mais ' + n + '"') + '</div>').join("") + '</div>' +
      c.dhInv.map((x, i) => '<div class="dh-item">' + num("dhInv." + i + ".q", x.q, 'min="0" aria-label="Quantidade"') + inp("dhInv." + i + ".n", x.n, 'aria-label="Item"') + '<span class="dh-iac">' + bt("dhinvbau", "baú", 'class="x" data-i="' + i + '" title="Mandar para o baú do grupo"') + bt("dhinvdel", "×", 'class="x" data-i="' + i + '" aria-label="Tirar item"') + '</span>' + ((x.t || descItem(x.n)) ? '<div class="dh-idesc">' + md(x.t || descItem(x.n)) + '</div>' : "") + '</div>').join("") +
      '<div class="bt pick"><input id="dh-item-n" list="dh-tesouros" placeholder="Nome do item" aria-label="Novo item"><datalist id="dh-tesouros">' + tes.map(n => '<option value="' + esc(n) + '">').join("") + '</datalist>' + bt("dhinvadd", "Adicionar item") + '</div></section>';
    const hs = habilidades(c);
    H.hab = '<section class="csb cs-ft"><h2>Habilidades</h2>' + (hs.length ? hs.map(h => '<details class="dh-hab"><summary><b>' + esc(h.n) + '</b> <small>' + esc(h.origem) + '</small></summary>' + md(h.t) + '</details>').join("") : '<p class="note">' + (P ? "Escolha classe, subclasse, ancestralidade e comunidade." : "Os textos aparecem com o pacote importado.") + '</p>') + '</section>';
    const ta = (k, rot, n) => '<label class="blk">' + rot + '<textarea data-k="' + k + '" rows="' + n + '">' + esc(c[k] || "") + '</textarea></label>';
    H.nt = '<section class="csb cs-nt"><h2>História e anotações</h2>' + ta("dhApar", "Descrição", 3) + ta("dhHist", "Origem", 6) + ta("dhVinc", "Vínculos", 4) + ta("notes", "Anotações", 6) + '</section>';
    $("sheet").innerHTML = '<div class="dh">' + (aviso ? '<div class="dh-aviso" role="status">' + aviso + bt("dhfechaaviso", "×", 'class="x" aria-label="Fechar aviso"') + '</div>' : "") +
      '<div class="dash"><div class="col cl">' + H.hero + H.id + '</div><div class="col cc">' + H.num + H.at + rolagem().secao(c) + H.exp + '</div><div class="col cr">' + secDano(c) + secDescanso(c) + '</div></div>' +
      '<div class="rest">' + secEvolucao(c) + H.eq + H.inv + secCartas(c) + H.hab + secComp(c) + H.nt + '</div></div>';
    if (c.dhNiveis.length) ["cls","sub","lvl","dhEtapa"].forEach(k => { const x = $("sheet").querySelector('.cs-id [data-k="' + k + '"]'); if (x){ x.disabled = true; x.title = "Desfaça os níveis para mudar"; } });
    atualiza(c);
  }
  function atualiza(c){
    setOut("hero-name", c.name || "Sem nome");
    setOut("hero-sub", [c.cls || "Sem classe", c.sub, c.dhMc ? "+ " + c.dhMc.cls + " (" + c.dhMc.sub + ")" : "", [c.anc, c.mista ? c.anc2 : ""].filter(Boolean).join("/"), c.com].filter(Boolean).join(" · "));
  }

  /* campo editado na ficha (data-k) */
  const NUMEROS = /^(lvl|dhEtapa|dhCic|dhAt\.|dhAj\.|dhExp\.\d+\.v|dhInv\.\d+\.q|comp\.exps\.\d+\.v)/;
  const REDESENHA = /^(cls|sub|lvl|dhEtapa|anc|anc2|com|mista|dhCic|dhAt\.|dhAj\.|dhMassivo|dhInv\.\d+\.n|comp\.(dado|alc|tipo))/;
  function campo(c, k, v, e){
    if (NUMEROS.test(k)){ if (v === "" || v === "-") { if (e.type !== "change") return; v = 0; } v = int(v); if (k === "lvl") v = lim(v, 1, 10); if (k === "dhCic") v = lim(v, 0, 6); }
    const ks = k.split("."); let o = c; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v;
    if (k === "cls" && e.type === "change"){ const s = P && lista(P.subclasses).find(x => x.n === c.sub); if (s && s.classe !== c.cls) c.sub = ""; if (!c.dhCls || c.dhCls.n !== c.cls) c.dhCls = null; c.dhBon = {}; }
    if (REDESENHA.test(k) && e.type === "change"){ save(); renderSheet(); return; }
    atualiza(c); F.lista(); save();
  }
  const fim = (c, m) => { if (m) aviso = m; save(); renderSheet(); if (m) toast(String(m).replace(/<[^>]+>/g, " ")); return true; };
  function clique(c, b){
    const act = b.dataset.act || "";
    if (!act.startsWith("dh")) return false;
    const i = b.dataset.i, nr = +b.dataset.n, r = calc(c);
    if (b.dataset.c && !b.dataset.sim){ b.dataset.sim = "1"; b.textContent = "Confirmar: " + b.textContent; return true; }
    if (act.startsWith("dhd:")) return rolagem().clique(c, b);
    if (/^dh(equipa|saca|guarda|veste|semarm|subir|desfaz)/.test(act)) rolagem().esqueceAtaque();
    if (act === "dhfechaaviso") aviso = "";
    else if (act === "dhsubir"){ const erro = evolucao().abrir(c); if (erro) toast(erro); return true; }
    else if (act === "dhdesfaz"){
      if (!P){ toast("Importe o pacote do Daggerheart para desfazer um nível."); return true; }
      const n = nivel(c); if (!evolucao().desfazer(c)) return true;
      evolucao().esquece(); morte = null; fim(c, "Nível " + n + " desfeito."); F.lista(); return true;
    }
    else if (act === "dhbox"){
      const k = b.dataset.r, alvo = k === "comp" ? c.comp : c, p = {pv:"pvM", pf:"pfM", arm:"armM", esp:"dhEsp", comp:"pfM"}[k];
      alvo[p] = alvo[p] === +i ? +i - 1 : +i;
      if (k === "pv" && c.pvM < r.pvMax){ c.dhInc = false; morte = null; }
      if (k === "comp"){ if (c.comp.pfM >= compCalc(c).pfMax) c.comp.fora = true; else c.comp.fora = false; }
    }
    else if (act === "dhmarca"){ if (b.dataset.pa) c.armM = lim(c.armM + 1, 0, r.armadura); const a = c.pvM; c.pvM = lim(c.pvM + +i, 0, r.pvMax || 12); morte = null; return fim(c, "Marcou " + (c.pvM - a) + " PV" + (b.dataset.pa ? " e 1 PA" : "") + "."); }
    else if (act === "dhfad"){ const m = marcaFadiga(c, 1); return fim(c, m.pv ? "Sem Fadiga livre: marcou 1 PV." : "Marcou 1 de Fadiga."); }
    else if (act === "dhevitar"){ const x = evitarMorte(c); return fim(c, "Evitar a morte: Dado de Esperança " + x.d + (x.cicatriz ? ", igual ou abaixo do nível: ganhou uma cicatriz." + (x.fim ? " Era o último espaço de Esperança: a jornada do personagem termina." : "") : ", acima do nível: sem cicatriz.")); }
    else if (act === "dharriscar"){ const x = arriscarTudo(c); morte = x.res === "esperanca" ? x : null; return fim(c, "Arriscar tudo: Esperança " + x.h + ", Medo " + x.m + ". " + (x.res === "critico" ? "Crítico: recuperou todos os PV e a Fadiga." : x.res === "medo" ? "O personagem atravessa o véu da morte." : "Continua de pé.")); }
    else if (act === "dhsplit"){ if (!morte) return true; const q = lim(int($("dh-split").value), 0, morte.h), a = c.pvM, f = c.pfM; c.pvM = Math.max(0, c.pvM - q); c.pfM = Math.max(0, c.pfM - (morte.h - q));
      if (c.pvM >= r.pvMax){ c.pvM = a; c.pfM = f; toast("Recupere pelo menos 1 PV para continuar de pé."); return true; } morte = null; return fim(c, "Recuperou " + (a - c.pvM) + " PV e " + (f - c.pfM) + " PF."); }
    else if (act === "dhsacrificio") c.dhMorto = "Sacrifício glorioso: faça a última ação, com sucesso crítico automático.";
    else if (act === "dhrevive"){ c.dhMorto = ""; morte = null; }
    else if (act === "dhtipo"){ repouso = {tipo:i, m:[]}; renderSheet(); return true; }
    else if (act === "dhdescansa"){ const m = repouso.m.slice(0, r.repousos).filter(x => x && x.m); if (!m.length){ toast("Escolha pelo menos um movimento."); return true; }
      const t = repouso.tipo, out = descansa(c, t, m); repouso = {tipo:t, m:[]}; morte = null; return fim(c, "<b>Descanso " + t + "</b><br>" + out.map(esc).join("<br>")); }
    else if (act === "dhexp") c.dhExp.push({n:"", v:2});
    else if (act === "dhexpdel") c.dhExp.splice(+i, 1);
    else if (act === "dhequipa" || act === "dhguardanova"){
      const x = daLista("armas", $("dh-pick-arma").value); if (!x){ toast("Escolha uma arma na lista."); return true; }
      if (act === "dhguardanova"){ if (c.dhArmasInv.length >= 2){ toast("O inventário de armas guarda só 2."); return true; } c.dhArmasInv.push(armaDe(x)); }
      else { const antes = x.slot === "secundaria" ? c.dhArma2 : c.dhArma1, conf = equipa(c, armaDe(x)); return fim(c, esc(x.n) + " equipada." + (antes ? " Saiu: " + esc(antes.n) + "." : "") + (conf ? " Atenção: arma de duas mãos não combina com secundária." : "")); }
    }
    else if (act === "dhsaca"){
      const a = c.dhArmasInv[+i]; if (!a) return true;
      if (b.dataset.pf){ if (r.pfMax - c.pfM < 1){ toast("Não há Fadiga livre para trocar de arma agora."); return true; } c.pfM += 1; }
      const alvo = a.slot === "secundaria" ? "dhArma2" : "dhArma1", sai = c[alvo];
      c.dhArmasInv.splice(+i, 1); const conf = equipa(c, a); if (sai) c.dhArmasInv.push(sai);
      return fim(c, esc(a.n) + " equipada" + (b.dataset.pf ? " (1 PF marcado)" : "") + "." + (conf ? " Atenção: arma de duas mãos não combina com secundária." : ""));
    }
    else if (act === "dhguarda"){ const a = c[i]; if (a){ if (c.dhArmasInv.length >= 2){ toast("O inventário de armas está cheio: largue uma antes."); return true; } c.dhArmasInv.push(a); c[i] = null; } }
    else if (act === "dhinvarmadel") c.dhArmasInv.splice(+i, 1);
    else if (act === "dhveste"){ const x = daLista("armaduras", $("dh-pick-armadura").value); if (!x){ toast("Escolha uma armadura na lista."); return true; } c.dhArmadura = armaduraDe(x); }
    else if (act === "dhsemarm") c.dhArmadura = null;
    else if (act === "dhouro"){ if (!ganhaOuro(c, b.dataset.r, +i)){ toast(+i > 0 ? "Não cabe mais ouro: o máximo é 1 baú, 9 bolsas e 9 punhados." : "Não há ouro suficiente."); return true; } }
    else if (act === "dhinvadd"){ const n = ($("dh-item-n").value || "").trim(); if (!n){ toast("Escreva o nome do item."); return true; } const t = c.dhInv.find(x => x.n === n); if (t) t.q = int(t.q) + 1;
      else { const meu = meus().itens.find(y => y.n === n); c.dhInv.push(meu && meu.t ? {n, q:1, t:meu.t} : {n, q:1}); } }
    else if (act === "dhinvbau"){
      const x = c.dhInv[+i]; if (!x || !ESCUDO.bau || !ESCUDO.campanha) return true;
      const camp = c.camp && ESCUDO.campanha.get(c.camp) ? c.camp : ESCUDO.campanha.atual().id;
      if (!ESCUDO.bau.poe(camp, {n:x.n, q:Math.max(1, int(x.q)), de:c.name})){ toast("Não deu para salvar o baú."); return true; }
      c.dhInv.splice(+i, 1); return fim(c, esc(x.n) + " foi para o baú do grupo de " + esc(ESCUDO.campanha.get(camp).name) + ".");
    }
    else if (act === "dhbibcartas"){
      const B = ESCUDO.biblioteca; if (B){ location.hash = "#biblioteca"; B.sistema("dh"); B.categoria("cartas"); }
      return true;
    }
    else if (act === "dhinvdel") c.dhInv.splice(+i, 1);
    else if (act === "dhaddcarta"){ const v = +$("dh-pick-carta").value, k = cartasPossiveis(c).find(x => x.num === v); if (!k){ toast("Escolha uma carta na lista."); return true; } const x = poeCarta(c, k); return fim(c, esc(k.n) + (x.onde === "mao" ? " entrou na mão." : " foi para a reserva (a mão está cheia).")); }
    else if (act === "dhres" || act === "dhcfora"){ const x = c.dhCartas.find(y => y.num === nr); if (x) x.onde = act === "dhres" ? "res" : "fora"; }
    else if (act === "dhcdel"){ c.dhCartas = c.dhCartas.filter(y => y.num !== nr); delete c.dhCont[nr]; }
    else if (act === "dhpaga" || act === "dhgratis"){
      const x = c.dhCartas.find(y => y.num === nr), s = $("dh-sai-" + nr), erro = troca(c, x, act === "dhpaga", s && s.value ? +s.value : 0);
      if (erro){ toast(erro); return true; }
      return fim(c, esc(x.n) + " voltou para a mão" + (act === "dhpaga" && x.custo ? " (" + x.custo + " PF marcado" + (x.custo > 1 ? "s" : "") + ")" : "") + ".");
    }
    else if (act === "dhcont"){ const k = carta(nr), max = k && k.contador && k.contador.tipo === "valor" ? int(String(k.contador.dado).slice(1), 99) : 99; c.dhCont[nr] = lim(int(c.dhCont[nr]) + +b.dataset.d, 0, max); }
    else if (act === "dhcompnovo") c.comp = novoComp();
    else if (act === "dhcompdel") c.comp = null;
    else if (act === "dhcompexp") c.comp.exps.push({n:"", v:2});
    else if (act === "dhcompexpdel") c.comp.exps.splice(+i, 1);
    else if (act === "dhtreino"){ const k = b.dataset.r, t = c.comp.treino = c.comp.treino || {}; t[k] = int(t[k]) === +i ? +i - 1 : +i; c.comp.pfM = Math.min(c.comp.pfM, compCalc(c).pfMax); }
    return fim(c);
  }
  /* ao voltar para a ficha, as listas pegam o que foi criado em outras telas; pelo Grimório, as cartas da mão já abrem */
  document.addEventListener("escudo:tela", e => {
    const c = F.atual && e.detail.tela === "fichas" ? F.atual() : null; if (!c || c.ed !== "dh" || !lido) return;
    renderSheet();
    if (e.detail.alvo === "grimorio"){ const mao = $("sheet").querySelector(".dh-cartas .dh-cg"); if (mao) mao.querySelectorAll("details").forEach(d => d.open = true); }
  });
  const sheet = $("sheet");
  if (sheet){
    sheet.addEventListener("input", e => { if (e.target.id === "dh-dano") mostraSev(); });
    ["input","change"].forEach(ev => sheet.addEventListener(ev, e => { if (e.target.dataset && e.target.dataset.dhroll) rolagem().muda(e.target); }));
    sheet.addEventListener("change", e => {
      const t = e.target; if (!t.dataset.dhr) return;
      const i = +t.dataset.i, m = repouso.m[i] = repouso.m[i] || {};
      if (t.dataset.dhr === "m"){ repouso.m[i] = {m:t.value}; renderSheet(); }
      else if (t.dataset.dhr === "grupo") m.grupo = t.checked; else m.alvo = t.checked ? "aliado" : "eu";
    });
  }

  let NV = null, RL = null;
  const rolagem = () => RL || (RL = ESCUDO.rolagemDH({$, esc, sg, DH: api, toast, fim: c => { save(); renderSheet(); return true; }}));
  const evolucao = () => NV || (NV = ESCUDO.nivelDH({esc, sg, DH: api, pronto: (c, r) => { fim(c, "Subiu para o nível " + r.para + ". " + r.resumo.map(esc).join(" · ")); F.lista(); }}));
  const api = {evolucao, rolagem, podeCarta, AT, ETAPAS, carrega, pacote: () => P, lido: () => lido, defaults, calc, sincroniza, habilidades, bonusDe, severidade, marcaFadiga, ganhaOuro, armaDe, armaduraDe, equipa, duasMaos, danoCom,
    poeCarta, troca, cartasPossiveis, cartasFixas, descansa, evitarMorte, arriscarTudo, compCalc, novoComp, render, atualiza, campo, clique};
  return api;
};
