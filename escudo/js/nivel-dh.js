/* Subir de nível no Daggerheart: conquistas, duas melhorias com os limites de cada patamar, cartas, subclasse,
   multiclasse, companheiro e desfazer. Chamado por fichas-dh.js. Aqui só há as regras de escolha; textos e cartas vêm do pacote.
   Cada nível subido vira um registro em c.dhNiveis, que diz o que mudou e permite desfazer sem apagar o resto da ficha. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.nivelDH = function(F){
  const {esc, sg, DH, pronto} = F;
  const OPCOES = [
    ["atr", "+1 em dois atributos desmarcados", {2:3, 3:3, 4:3}, 1],
    ["pv", "+1 Ponto de Vida", {2:2, 3:2, 4:2}, 1],
    ["pf", "+1 Ponto de Fadiga", {2:2, 3:2, 4:2}, 1],
    ["exp", "+1 em duas Experiências", {2:1, 3:1, 4:1}, 1],
    ["carta", "Carta de domínio adicional", {2:1, 3:1, 4:1}, 1],
    ["ev", "+1 de Evasão", {2:1, 3:1, 4:1}, 1],
    ["sub", "Carta de subclasse aprimorada", {3:1, 4:1}, 1],
    ["prof", "+1 de Proficiência (vale as duas escolhas)", {3:1, 4:1}, 2],
    ["multi", "Multiclasse (vale as duas escolhas)", {3:1, 4:1}, 2]];
  const OP = Object.fromEntries(OPCOES.map(o => [o[0], {nome:o[1], max:o[2], custo:o[3]}]));
  const TETO = {2:4, 3:7, 4:10};
  const CONQUISTA = [2, 5, 8];
  const TREINOS = [["afago","Afago",1],["apegado","Apegado",1],["atento","Atento (+2 de Evasão)",3],["blindado","Blindado",1],["feroz","Feroz (dado ou alcance um passo acima)",3],["inteligente","Inteligente (+1 em uma Experiência)",3],["luz","Luz no Fim do Túnel",1],["resiliente","Resiliente (+1 de Fadiga)",3]];
  const DADOS = ["d6","d8","d10","d12"], ALCANCES = ["Corpo a corpo","Muito próximo","Próximo","Distante","Muito distante"];
  const lista = v => Array.isArray(v) ? v : [];
  const copia = v => JSON.parse(JSON.stringify(v));
  const patamar = n => n >= 8 ? 4 : n >= 5 ? 3 : n >= 2 ? 2 : 1;
  const md = t => t ? '<div class="nv-md">' + (window.EscudoNotas ? EscudoNotas.md(t) : '<p>' + esc(t) + '</p>') + '</div>' : "";
  const P = () => DH.pacote();
  const AT = () => DH.AT;
  const nomeAt = k => (AT().find(a => a[0] === k) || [k, k])[1];

  const planoNovo = () => ({passo:0, expNova:"", compExpNova:"", picks:[], mc:{cls:"", dom:"", sub:""}, elem:"", carta:0, extras:[], trocaSai:0, trocaEntra:0, treinos:[], comp:{nome:"", especie:"", ataque:"", exps:["", ""]}});
  const novoNivel = c => Math.min(10, (+c.lvl || 1) + 1);
  const historico = c => lista(c.dhNiveis);
  const feitas = (c, S) => historico(c).flatMap(r => lista(r.escolhas)).concat(S ? S.picks.map(p => ({col:p.col, op:p.op})) : []);
  const usados = (c, S, col, op) => feitas(c, S).filter(x => x.col === col && x.op === op).length;
  /* atributos já aumentados no patamar do nível novo (os níveis 5 e 8 limpam as marcas) */
  const marcados = (c, nivel, S, menos) => new Set(historico(c).filter(r => patamar(r.para) === patamar(nivel)).flatMap(r => lista(r.atrs))
    .concat(S ? S.picks.filter(p => p !== menos && p.op === "atr").flatMap(p => p.atrs.filter(Boolean)) : []));

  /* qual subclasse pode avançar: a principal e, com multiclasse, a segunda. Com multiclasse ninguém chega à maestria. */
  function alvosDeSubclasse(c){
    const teto = c.dhMc ? 2 : 3, L = [];
    if (c.sub && (+c.dhEtapa || 1) < teto) L.push(["main", c.sub, +c.dhEtapa || 1]);
    if (c.dhMc && c.dhMc.sub && (+c.dhMc.etapa || 1) < teto && !((+c.dhEtapa || 1) > 1)) L.push(["mc", c.dhMc.sub, +c.dhMc.etapa || 1]);
    return L;
  }
  /* por que uma melhoria não pode ser escolhida agora ("" = pode) */
  function motivo(c, S, col, op){
    const o = OP[op], nivel = novoNivel(c);
    if (!o || !o.max[col] || col > patamar(nivel)) return "não existe neste patamar";
    if (op === "multi" && (c.dhMc || S.picks.some(p => p.op === "multi"))) return "a multiclasse só acontece uma vez";
    if (usados(c, S, col, op) >= o.max[col]) return "sem espaço livre";
    if (S.picks.reduce((s, p) => s + OP[p.op].custo, 0) + o.custo > 2) return o.custo === 2 ? "precisa das duas escolhas livres" : "as duas escolhas já foram usadas";
    const F2 = feitas(c, S);
    if (op === "multi"){
      if (F2.some(x => x.col === col && x.op === "sub")) return "cortada: a subclasse aprimorada deste patamar já foi escolhida";
    }
    if (op === "sub"){
      if (F2.some(x => x.col === col && x.op === "multi")) return "cortada pela multiclasse deste patamar";
      const livres = alvosDeSubclasse(c).reduce((s, a) => s + ((c.dhMc ? 2 : 3) - a[2]), 0);
      if (S.picks.filter(p => p.op === "sub").length >= livres) return c.dhMc ? "com multiclasse a subclasse não passa da especialização" : "a subclasse já está na maestria";
    }
    if (op === "atr" && AT().length - marcados(c, nivel, S).size < 2) return "não há dois atributos desmarcados";
    if (op === "exp" && c.dhExp.filter(x => x.n.trim()).length + (CONQUISTA.includes(nivel) ? 1 : 0) < 2) return "é preciso ter duas Experiências escritas";
    return "";
  }

  /* classes, domínios e subclasses disponíveis para a multiclasse */
  const classesMC = c => lista(P().classes).filter(x => x.n !== c.cls && lista(x.dominios).some(d => !lista((c.dhCls || {}).dominios).includes(d)));
  const dominiosMC = (c, cls) => lista((lista(P().classes).find(x => x.n === cls) || {}).dominios).filter(d => !lista((c.dhCls || {}).dominios).includes(d));
  const subsMC = cls => lista(P().subclasses).filter(s => s.classe === cls);
  const multiCompleta = (c, m) => classesMC(c).some(x => x.n === m.cls) && dominiosMC(c, m.cls).includes(m.dom) && subsMC(m.cls).some(s => s.n === m.sub);

  /* aplica a estrutura (nível, melhorias, subclasse, multiclasse) numa cópia da ficha */
  function estrutura(c, S){
    const n = copia(c), nivel = novoNivel(c);
    const rec = {para:nivel, escolhas:[], atrs:[], expMais:[], expNova:null, etapas:[], mc:false, elem:false, cartas:[], troca:null, treinos:[], compExp:null, compCriado:false, pv:0, pf:0, ev:0, prof:0, resumo:[]};
    DH.defaults(n);
    n.lvl = nivel;
    if (CONQUISTA.includes(nivel)){
      const nome = S.expNova.trim();
      n.dhExp.push({n:nome, v:2}); rec.expNova = nome;
      rec.resumo.push("Conquista: Experiência nova (" + (nome || "sem nome") + " +2) e +1 de Proficiência");
    }
    S.picks.forEach(p => {
      rec.escolhas.push({col:p.col, op:p.op});
      if (p.op === "atr"){
        const L = p.atrs.filter(Boolean); L.forEach(k => { n.dhAt[k] = (+n.dhAt[k] || 0) + 1; rec.atrs.push(k); });
        rec.resumo.push("+1 em " + (L.map(nomeAt).join(" e ") || "dois atributos"));
      } else if (p.op === "pv" || p.op === "pf" || p.op === "ev" || p.op === "prof"){
        rec[p.op] += 1; rec.resumo.push(OP[p.op].nome.replace(" (vale as duas escolhas)", ""));
      } else if (p.op === "exp"){
        const L = p.exps.filter(x => x !== "").map(Number).filter(i => n.dhExp[i]);
        L.forEach(i => { n.dhExp[i].v = (+n.dhExp[i].v || 0) + 1; rec.expMais.push({i, n:n.dhExp[i].n}); });
        rec.resumo.push("+1 nas Experiências " + (L.map(i => n.dhExp[i].n || "sem nome").join(" e ") || "(a escolher)"));
      } else if (p.op === "sub"){
        const A = alvosDeSubclasse(n), a = A.find(x => x[0] === p.alvo) || A[0];
        if (a){
          rec.etapas.push({alvo:a[0], antes:a[2]});
          if (a[0] === "mc") n.dhMc.etapa = a[2] + 1; else n.dhEtapa = a[2] + 1;
          rec.resumo.push("Subclasse " + a[1] + ": " + DH.ETAPAS[a[2]]);
        }
      } else if (p.op === "multi" && multiCompleta(c, S.mc)){
        n.dhMc = {cls:S.mc.cls, dom:S.mc.dom, sub:S.mc.sub, etapa:1, conj:String((subsMC(S.mc.cls).find(s => s.n === S.mc.sub) || {}).conj || "").trim()};
        n.dhDom = lista(n.dhDom).concat(S.mc.dom); rec.mc = true;
        rec.resumo.push("Multiclasse: " + S.mc.cls + " (" + S.mc.sub + "), domínio " + S.mc.dom);
      }
    });
    DH.sincroniza(n);
    if (!c.comp) n.comp = n.comp ? DH.novoComp() : null;
    const antes = new Set(DH.habilidades(c).map(h => h.origem + "|" + h.n));
    const novas = DH.habilidades(n).filter(h => !antes.has(h.origem + "|" + h.n));
    return {n, rec, novas};
  }
  const semTags = t => String(t).replace(/[*_]/g, "");
  const nExtras = novas => novas.filter(h => /carta de domínio adicional/i.test(semTags(h.t))).length;
  const nTreinosExtra = novas => novas.reduce((s, h) => { const m = semTags(h.t).match(/Escolha (uma|duas) opç(?:ão|ões) de aumento de nível adiciona/i); return s + (m ? m[1].toLowerCase() === "duas" ? 2 : 1 : 0); }, 0);
  function elementos(novas){
    for (const h of novas){ const m = semTags(h.t).match(/Escolha um dos seguintes elementos[^:]*:\s*([^.\n]+)/i); if (m) return m[1].split(/\s*,\s*|\s+(?:ou|e)\s+/).map(x => x.trim()).filter(Boolean); }
    return [];
  }
  /* quantos aumentos de nível o companheiro recebe agora */
  function nTreinos(c, E){
    if (!E.n.comp) return 0;
    const livres = TREINOS.reduce((s, [k, , max]) => s + Math.max(0, max - (+((c.comp || {}).treino || {})[k] || 0)), 0);
    return Math.min(livres, (c.comp ? 1 : 0) + nTreinosExtra(E.novas));
  }

  /* os lugares de carta deste nível: a do nível, as das melhorias e as das habilidades */
  function vagas(c, S, E){
    const nivel = E.rec.para, V = [{id:"nivel", rot:"Carta do nível " + nivel, teto:nivel, v:S.carta, poe:v => S.carta = v}];
    S.picks.forEach((p, i) => { if (p.op === "carta") V.push({id:"pick" + i, rot:"Carta da melhoria (" + p.col + "º patamar)", teto:Math.min(nivel, TETO[p.col]), v:p.carta, poe:v => p.carta = v}); });
    for (let i = 0; i < nExtras(E.novas); i++) V.push({id:"extra" + i, rot:"Carta adicional da subclasse", teto:nivel, v:S.extras[i] || 0, poe:v => S.extras[i] = v});
    return V;
  }
  const todasCartas = () => lista(P().cartas).filter(k => k.grupo === "dominio").sort((a, b) => String(a.dominio).localeCompare(b.dominio, "pt") || a.nivel - b.nivel || String(a.n).localeCompare(b.n, "pt"));
  function opcoesDaVaga(S, E, V, vaga){
    const outras = new Set(V.filter(x => x !== vaga).map(x => x.v).concat(S.trocaEntra).filter(Boolean)), tem = new Set(E.n.dhCartas.map(x => x.num));
    return todasCartas().filter(k => !tem.has(k.num) && !outras.has(k.num) && DH.podeCarta(E.n, k, vaga.teto));
  }
  function opcoesDeTroca(c, S, E, V){
    const sai = lista(c.dhCartas).find(x => x.num === S.trocaSai && x.onde !== "fora");
    if (!sai) return [];
    const tem = new Set(E.n.dhCartas.map(x => x.num).concat(V.map(x => x.v)));
    return todasCartas().filter(k => !tem.has(k.num) && k.nivel <= sai.nivel && DH.podeCarta(E.n, k, E.rec.para));
  }
  /* apaga escolhas que deixaram de valer */
  function ajusta(c, S){
    const nivel = novoNivel(c);
    S.picks.forEach(p => {
      if (p.op === "atr"){ const m = marcados(c, nivel, S, p); p.atrs = p.atrs.map((k, i) => k && !m.has(k) && p.atrs.indexOf(k) === i ? k : ""); }
      if (p.op === "exp") p.exps = p.exps.map((x, i) => p.exps.indexOf(x) === i ? x : "");
    });
    if (!S.picks.some(p => p.op === "multi")) S.mc = {cls:"", dom:"", sub:""};
    else { if (!classesMC(c).some(x => x.n === S.mc.cls)) S.mc.cls = ""; if (!dominiosMC(c, S.mc.cls).includes(S.mc.dom)) S.mc.dom = ""; if (!subsMC(S.mc.cls).some(s => s.n === S.mc.sub)) S.mc.sub = ""; }
    let E = estrutura(c, S);
    if (!elementos(E.novas).includes(S.elem)) S.elem = "";
    S.extras.length = nExtras(E.novas);
    const V = vagas(c, S, E);
    V.forEach(v => { if (v.v && !opcoesDaVaga(S, E, V, v).some(k => k.num === v.v)){ v.poe(0); v.v = 0; } });
    if (!lista(c.dhCartas).some(x => x.num === S.trocaSai && x.onde !== "fora")) S.trocaSai = 0;
    if (S.trocaEntra && !opcoesDeTroca(c, S, E, V).some(k => k.num === S.trocaEntra)) S.trocaEntra = 0;
    const nt = nTreinos(c, E); S.treinos.length = Math.min(S.treinos.length, nt);
  }

  /* treino escolhido vale se ainda há espaço (e, para Feroz, passo disponível) */
  function treinoValido(comp, t){
    const d = TREINOS.find(x => x[0] === (t || {}).k);
    if (!d || (+(comp.treino || {})[d[0]] || 0) >= d[2]) return false;
    if (t.k === "feroz") return t.alvo === "dado" ? DADOS.indexOf(comp.dado) < DADOS.length - 1 : t.alvo === "alc" && ALCANCES.indexOf(comp.alc) < ALCANCES.length - 1;
    if (t.k === "inteligente") return t.exp !== "" && t.exp != null && !!comp.exps[+t.exp];
    return true;
  }
  function aplicaTreino(comp, t){
    const r = {k:t.k};
    comp.treino = comp.treino || {}; comp.treino[t.k] = (+comp.treino[t.k] || 0) + 1;
    if (t.k === "feroz"){
      const L = t.alvo === "dado" ? DADOS : ALCANCES, campo = t.alvo;
      r.alvo = campo; r.antes = comp[campo]; comp[campo] = L[L.indexOf(comp[campo]) + 1]; r.depois = comp[campo];
    }
    if (t.k === "inteligente"){ const i = +t.exp; comp.exps[i].v = (+comp.exps[i].v || 0) + 1; r.i = i; r.n = comp.exps[i].n; }
    return r;
  }
  /* companheiro do nível: criação (quando vem pela multiclasse), Experiência nova e aumentos */
  function companheiro(c, S, E){
    const n = E.n, rec = E.rec;
    if (!n.comp) return;
    if (!c.comp){
      n.comp = Object.assign(DH.novoComp(), {nome:S.comp.nome.trim(), especie:S.comp.especie.trim(), ataque:S.comp.ataque.trim(), exps:S.comp.exps.map(x => ({n:x.trim(), v:2}))});
      rec.compCriado = true; rec.resumo.push("Companheiro animal: " + (n.comp.nome || "sem nome"));
    } else if (CONQUISTA.includes(rec.para)){
      rec.compExp = S.compExpNova.trim(); n.comp.exps.push({n:rec.compExp, v:2}); rec.resumo.push("Experiência nova do companheiro: " + (rec.compExp || "sem nome"));
    }
    S.treinos.slice(0, nTreinos(c, E)).forEach(t => {
      if (!treinoValido(n.comp, t)) return;
      rec.treinos.push(aplicaTreino(n.comp, t));
      rec.resumo.push("Companheiro: " + TREINOS.find(x => x[0] === t.k)[1].replace(/ \(.*/, ""));
    });
  }
  /* a ficha como ficaria com o plano (partes incompletas ficam de fora) */
  function construir(c, S){
    const E = estrutura(c, S), n = E.n, rec = E.rec, V = vagas(c, S, E);
    if (S.elem && !n.dhElem){ n.dhElem = S.elem; rec.elem = true; }
    if (S.trocaSai && S.trocaEntra){
      const i = n.dhCartas.findIndex(x => x.num === S.trocaSai), k = todasCartas().find(x => x.num === S.trocaEntra);
      if (i >= 0 && k){
        const saiu = n.dhCartas[i];
        n.dhCartas.splice(i, 1);
        const x = DH.poeCarta(n, k); x.onde = saiu.onde;
        rec.troca = {saiu:copia(saiu), entrou:k.num}; rec.resumo.push("Trocou " + saiu.n + " por " + k.n);
      }
    }
    V.forEach(v => { const k = todasCartas().find(x => x.num === v.v); if (k){ DH.poeCarta(n, k); rec.cartas.push(k.num); rec.resumo.push("Carta: " + k.n); } });
    companheiro(c, S, E);
    n.dhNiveis = historico(c).concat(rec);
    return E;
  }

  const PASSOS = c => ["Conquistas", "Melhorias", "Cartas"].concat(S && estrutura(c, S).n.comp ? ["Companheiro"] : [], "Revisão");
  /* o que falta, por passo */
  function faltas(c, S, passo){
    const f = [], nivel = novoNivel(c), E = estrutura(c, S);
    if (passo === "Conquistas" && CONQUISTA.includes(nivel)){
      if (!S.expNova.trim()) f.push("escrever a Experiência nova");
      if (c.comp && !S.compExpNova.trim()) f.push("escrever a Experiência nova do companheiro");
    }
    if (passo === "Melhorias"){
      const gasto = S.picks.reduce((s, p) => s + OP[p.op].custo, 0);
      if (gasto < 2) f.push("escolher " + (2 - gasto === 2 ? "duas melhorias" : "mais uma melhoria"));
      S.picks.forEach(p => {
        if (p.op === "atr" && p.atrs.filter(Boolean).length < 2) f.push("escolher os dois atributos");
        if (p.op === "exp" && p.exps.filter(x => x !== "").length < 2) f.push("escolher as duas Experiências");
        if (p.op === "multi"){
          if (!S.mc.cls) f.push("escolher a segunda classe");
          else if (!S.mc.dom) f.push("escolher o domínio da multiclasse");
          else if (!S.mc.sub) f.push("escolher a subclasse da multiclasse");
        }
      });
      if (elementos(E.novas).length && !c.dhElem && !S.elem) f.push("escolher o elemento");
    }
    if (passo === "Cartas"){
      const V = vagas(c, S, E), vazias = V.filter(v => !v.v && opcoesDaVaga(S, E, V, v).length).length;
      if (vazias) f.push("escolher " + vazias + (vazias > 1 ? " cartas" : " carta"));
      if (S.trocaSai && !S.trocaEntra) f.push("escolher a carta que entra na troca (ou desfazer a troca)");
    }
    if (passo === "Companheiro" && E.n.comp){
      if (!c.comp){
        if (!S.comp.nome.trim()) f.push("dar nome ao companheiro");
        if (S.comp.exps.some(x => !x.trim())) f.push("escrever as duas Experiências do companheiro");
      }
      const nt = nTreinos(c, E);
      if (nt){
        const base = construir(c, Object.assign({}, S, {treinos:[]})).n.comp;
        let ok = 0; S.treinos.slice(0, nt).forEach(t => { if (treinoValido(base, t)){ aplicaTreino(base, t); ok++; } });
        if (ok < nt) f.push("escolher " + (nt - ok) + (nt - ok > 1 ? " aumentos" : " aumento") + " do companheiro");
      }
    }
    return f;
  }
  const todasFaltas = (c, S) => ["Conquistas", "Melhorias", "Cartas", "Companheiro"].flatMap(p => faltas(c, S, p).map(t => p + ": " + t));

  /* sobe de verdade: muda o objeto da ficha */
  function subir(c, S){
    if ((+c.lvl || 1) >= 10) return "O personagem já está no nível 10.";
    const f = todasFaltas(c, S); if (f.length) return f[0];
    const antes = DH.calc(copia(c)), E = construir(c, S);
    Object.keys(E.n).forEach(k => c[k] = E.n[k]);
    const depois = DH.calc(c);
    E.rec.resumo.push("Limiares " + antes.maior + "/" + antes.grave + " → " + depois.maior + "/" + depois.grave);
    return "";
  }
  /* desfaz o último nível, revertendo só o que ele mudou */
  function desfazer(c){
    const r = historico(c)[historico(c).length - 1]; if (!r) return false;
    c.dhNiveis = historico(c).slice(0, -1);
    c.lvl = r.para - 1;
    const ultimo = (L, nome) => { for (let i = L.length - 1; i >= 0; i--) if (L[i].n === nome) return i; return -1; };
    const onde = (L, i, nome) => L[i] && L[i].n === nome ? i : ultimo(L, nome);
    lista(r.atrs).forEach(k => c.dhAt[k] = (+c.dhAt[k] || 0) - 1);
    lista(r.expMais).forEach(x => { const i = onde(c.dhExp, x.i, x.n), j = i >= 0 ? i : c.dhExp[x.i] ? x.i : -1; if (j >= 0) c.dhExp[j].v = (+c.dhExp[j].v || 0) - 1; });
    if (r.expNova !== null){ const i = ultimo(c.dhExp, r.expNova); c.dhExp.splice(i >= 0 ? i : c.dhExp.length - 1, 1); }
    lista(r.cartas).concat(r.troca ? r.troca.entrou : []).forEach(num => { c.dhCartas = c.dhCartas.filter(x => x.num !== num); delete c.dhCont[num]; });
    if (r.troca) c.dhCartas.push(r.troca.saiu);
    lista(r.etapas).slice().reverse().forEach(e => { if (e.alvo === "mc"){ if (c.dhMc) c.dhMc.etapa = e.antes; } else c.dhEtapa = e.antes; });
    if (r.mc && c.dhMc){ c.dhDom = lista(c.dhDom).filter(d => d !== c.dhMc.dom); c.dhMc = null; }
    if (r.elem) c.dhElem = "";
    if (r.compCriado) c.comp = null;
    else if (c.comp){
      lista(r.treinos).slice().reverse().forEach(t => {
        c.comp.treino[t.k] = Math.max(0, (+c.comp.treino[t.k] || 0) - 1);
        if (t.k === "feroz" && c.comp[t.alvo] === t.depois) c.comp[t.alvo] = t.antes;
        if (t.k === "inteligente"){ const i = onde(c.comp.exps, t.i, t.n); if (i >= 0) c.comp.exps[i].v = (+c.comp.exps[i].v || 0) - 1; }
      });
      if (r.compExp !== null){ const i = ultimo(c.comp.exps, r.compExp); if (i >= 0) c.comp.exps.splice(i, 1); }
    }
    c.dhBon = {};
    DH.sincroniza(c);
    return true;
  }

  /* ---------- tela ---------- */
  let S = null, el = null, F0 = null;   // F0 = ficha que está subindo
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (String(v) === String(atual) ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, ops, atual, vazio) => '<select data-s="' + k + '">' + op("", vazio || "Escolha", atual || "") + ops.map(x => op(x[0], x[1], atual, x[2])).join("") + '</select>';
  const campo = (rot, ctl) => '<label>' + esc(rot) + ctl + '</label>';
  const entrada = (k, v, ph) => '<input type="text" data-s="' + k + '" value="' + esc(v) + '" placeholder="' + esc(ph || "") + '">';
  const linha = h => '<div class="cp-row">' + h + '</div>';
  const habsHTML = L => lista(L).map(h => '<details class="cp-hab"><summary>' + esc(h.n) + ' <small>· ' + esc(h.origem) + '</small></summary>' + md(h.t) + '</details>').join("");

  function tConquistas(c){
    const nivel = novoNivel(c);
    let h = '<p>Nível <b>' + (nivel - 1) + ' → ' + nivel + '</b> (' + patamar(nivel) + 'º patamar). Os limiares de dano sobem sozinhos com o nível.</p>';
    if (!CONQUISTA.includes(nivel)) return h + '<p>Este nível não tem conquista de patamar. Avance para escolher as melhorias.</p>';
    h += '<p>Conquista do patamar: uma Experiência nova com +2 e +1 de Proficiência' + (nivel > 2 ? ", e as marcas dos atributos são apagadas" : "") + '.</p>' + linha(campo("Experiência nova", entrada("expNova", S.expNova)));
    if (c.comp) h += linha(campo("Experiência nova do companheiro", entrada("compExpNova", S.compExpNova)));
    return h;
  }
  function detalheDaPick(c, p, i){
    const E = estrutura(c, S), nivel = novoNivel(c);
    if (p.op === "atr"){
      const m = marcados(c, nivel, S, p);
      return linha([0, 1].map(j => campo((j + 1) + "º atributo", selecao("pick." + i + ".atrs." + j, AT().map(([k, n]) => [k, n + " " + sg(+c.dhAt[k] || 0) + (m.has(k) ? " (marcado)" : ""), m.has(k) || p.atrs[1 - j] === k]), p.atrs[j]))).join(""));
    }
    if (p.op === "exp") return linha([0, 1].map(j => campo((j + 1) + "ª Experiência", selecao("pick." + i + ".exps." + j, E.n.dhExp.map((x, n) => [String(n), x.n || "(nova, sem nome)", !x.n.trim() || p.exps[1 - j] === String(n)]), p.exps[j]))).join(""));
    if (p.op === "carta") return '<p class="cp-dica">A carta é escolhida no passo Cartas (até o ' + Math.min(nivel, TETO[p.col]) + 'º nível).</p>';
    if (p.op === "sub"){
      const antes = estrutura(c, Object.assign({}, S, {picks:S.picks.slice(0, i)})).n, A = alvosDeSubclasse(antes);
      return A.length > 1 ? linha(campo("Qual subclasse avança", '<select data-s="pick.' + i + '.alvo">' + A.map(a => op(a[0], a[1] + ": " + DH.ETAPAS[a[2]], p.alvo)).join("") + '</select>')) : A.length ? '<p class="cp-dica">' + esc(A[0][1]) + ' passa para ' + DH.ETAPAS[A[0][2]] + '.</p>' : "";
    }
    if (p.op === "multi"){
      const m = S.mc, cl = lista(P().classes).find(x => x.n === m.cls), sub = subsMC(m.cls).find(s => s.n === m.sub);
      let h = linha(campo("Segunda classe", selecao("mc.cls", classesMC(c).map(x => [x.n, x.n + " (" + lista(x.dominios).join(" e ") + ")"]), m.cls)) +
        (m.cls ? campo("Domínio que você ganha", selecao("mc.dom", dominiosMC(c, m.cls).map(d => [d, d]), m.dom)) + campo("Subclasse", selecao("mc.sub", subsMC(m.cls).map(s => [s.n, s.n + (s.conj ? " (conjuração: " + s.conj + ")" : "")]), m.sub)) : ""));
      if (cl) h += '<p class="cp-dica">Você recebe as habilidades de classe e a carta fundamental da subclasse (não a habilidade de Esperança). Cartas do domínio novo vão até a metade do nível, arredondada para cima.' + (sub && sub.conj && (c.dhCls || {}).conj ? " Em cada teste de conjuração você escolhe qual dos dois atributos usar." : "") + '</p>';
      return h;
    }
    return "";
  }
  function tMelhorias(c){
    const nivel = novoNivel(c), gasto = S.picks.reduce((s, p) => s + OP[p.op].custo, 0), E = estrutura(c, S);
    let h = '<p>Escolha duas (' + gasto + '/2).' + (patamar(nivel) > 2 ? " Vale também o que sobrou dos patamares anteriores." : "") + '</p>';
    h += S.picks.map((p, i) => '<div class="cp-pick"><div class="cp-pick-t"><b>' + esc(OP[p.op].nome) + '</b><small>' + p.col + 'º patamar</small><button type="button" data-a="tira" data-i="' + i + '">Tirar</button></div>' + detalheDaPick(c, p, i) + '</div>').join("");
    const E2 = elementos(E.novas);
    if (E2.length && !c.dhElem) h += linha(campo("Elemento", selecao("elem", E2.map(x => [x, x]), S.elem)));
    for (let col = patamar(nivel); col >= 2; col--){
      const L = OPCOES.filter(o => o[2][col]).map(o => {
        const por = motivo(c, S, col, o[0]), u = usados(c, S, col, o[0]), max = o[2][col];
        const nota = o[0] === "carta" ? " (até o " + Math.min(nivel, TETO[col]) + "º nível)" : "";
        return '<button type="button" class="cp-card cp-op" data-a="poe" data-col="' + col + '" data-op="' + o[0] + '"' + (por ? " disabled" : "") + '><b>' + esc(o[1] + nota) + '</b><span>' + "■".repeat(Math.min(u, max)) + "□".repeat(Math.max(0, max - u)) + '</span>' + (por ? '<small>' + esc(por) + '</small>' : "") + '</button>';
      }).join("");
      const bloco = '<div class="cp-cards">' + L + '</div>';
      h += col === patamar(nivel) ? '<h3>' + col + 'º patamar</h3>' + bloco : '<details class="cp-ant" data-col="' + col + '"' + (S["abre" + col] ? " open" : "") + '><summary>Opções que sobraram do ' + col + 'º patamar</summary>' + bloco + '</details>';
    }
    if (E.novas.length) h += '<h3>Habilidades novas</h3>' + habsHTML(E.novas);
    return h;
  }
  const cartaHTML = k => k ? '<div class="cp-carta on"><b>' + esc(k.n) + '</b><small>' + esc(k.linha || "") + '</small>' + md(k.texto) + (k.obs ? '<p class="cp-dica"><b>Aviso:</b> ' + esc(k.obs) + '</p>' : "") + '</div>' : "";
  const rotCarta = k => k.dominio + " " + k.nivel + " · " + k.n + " (" + k.tipo + ", custo " + (+k.custo || 0) + ")";
  function tCartas(c){
    const E = estrutura(c, S), V = vagas(c, S, E), de = n => todasCartas().find(k => k.num === n);
    let h = V.map(v => {
      const L = opcoesDaVaga(S, E, V, v);
      return linha(campo(v.rot + " (até o " + v.teto + "º nível)", selecao("vaga." + v.id, L.map(k => [String(k.num), rotCarta(k)]), v.v ? String(v.v) : ""))) + cartaHTML(de(v.v)) + (L.length || v.v ? "" : '<p class="cp-falta">Não há carta disponível para este lugar. Se o pacote for antigo, importe o novo.</p>');
    }).join("");
    const tenho = lista(c.dhCartas).filter(x => x.onde !== "fora");
    h += '<h3>Trocar uma carta (opcional)</h3><p class="cp-dica">Você pode trocar uma carta que já tem por outra de nível igual ou menor que o dela.</p>' +
      linha(campo("Sai", selecao("trocaSai", tenho.map(x => [String(x.num), x.n + " (" + x.dom + " " + x.nivel + ")"]), S.trocaSai ? String(S.trocaSai) : "", "Não trocar")) +
        (S.trocaSai ? campo("Entra", selecao("trocaEntra", opcoesDeTroca(c, S, E, V).map(k => [String(k.num), rotCarta(k)]), S.trocaEntra ? String(S.trocaEntra) : "")) : "")) + cartaHTML(de(S.trocaEntra));
    return h + '<p class="cp-dica">A mão guarda 5 cartas; as que passarem disso vão para a reserva. Na ficha você escolhe quais ficam na mão.</p>';
  }
  function tCompanheiro(c){
    const E = estrutura(c, S), nt = nTreinos(c, E);
    let h = "";
    if (!c.comp) h += '<p>A multiclasse trouxe um companheiro animal: Evasão 10, 3 de Fadiga, dano d6 corpo a corpo e duas Experiências +2.</p>' +
      linha(campo("Nome", entrada("comp.nome", S.comp.nome)) + campo("Animal", entrada("comp.especie", S.comp.especie)) + campo("Ataque padrão", entrada("comp.ataque", S.comp.ataque))) +
      linha([0, 1].map(i => campo((i + 1) + "ª Experiência do companheiro", entrada("comp.exps." + i, S.comp.exps[i]))).join(""));
    if (nt){
      h += '<p>Escolha <b>' + nt + '</b> ' + (nt > 1 ? "aumentos" : "aumento") + ' para o companheiro.</p>';
      const base = construir(c, Object.assign({}, S, {treinos:[]})).n.comp;
      for (let i = 0; i < nt; i++){
        const t = S.treinos[i] || {};
        const livre = (k, max) => (+(base.treino || {})[k] || 0) + S.treinos.slice(0, i).filter(x => x && x.k === k).length < max;
        let extra = "";
        if (t.k === "feroz") extra = campo("O que sobe", selecao("treino." + i + ".alvo", [["dado", "Dado de dano"], ["alc", "Alcance"]], t.alvo));
        if (t.k === "inteligente") extra = campo("Experiência que recebe +1", selecao("treino." + i + ".exp", base.exps.map((x, n) => [String(n), x.n || "(sem nome)"]), t.exp));
        h += linha(campo((i + 1) + "º aumento", selecao("treino." + i + ".k", TREINOS.map(([k, n, max]) => [k, n, !livre(k, max)]), t.k)) + extra);
      }
    }
    return h || '<p>Nada a escolher para o companheiro neste nível.</p>';
  }
  const dl = L => '<dl class="cp-res">' + L.map(([t, v]) => '<div><dt>' + t + '</dt><dd>' + esc(v || "—") + '</dd></div>').join("") + '</dl>';
  function tRevisao(c){
    const E = construir(c, S), a = DH.calc(copia(c)), d = DH.calc(copia(E.n)), pend = todasFaltas(c, S);
    const par = (x, y) => String(x) === String(y) ? String(x) : x + " → " + y;
    return (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + '<ul>' + E.rec.resumo.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' + dl([
      ["Nível", par(a.nivel, d.nivel)], ["Proficiência", par(a.prof, d.prof)], ["Evasão", par(a.evasao, d.evasao)], ["PV máximos", par(a.pvMax, d.pvMax)], ["Fadiga máxima", par(a.pfMax, d.pfMax)],
      ["Limiares", par(a.maior + "/" + a.grave, d.maior + "/" + d.grave)], ["Atributos", AT().map(([k, n]) => n + " " + par(sg(a.at[k]), sg(d.at[k]))).join(" · ")],
      ["Experiências", E.n.dhExp.filter(x => x.n).map(x => x.n + " " + sg(+x.v || 0)).join(" · ")]]) + (E.novas.length ? '<h3>Habilidades novas</h3>' + habsHTML(E.novas) : "") +
      '<p class="cp-dica">Dá para desfazer este nível depois, na ficha.</p>';
  }
  const TELAS = {Conquistas:tConquistas, Melhorias:tMelhorias, Cartas:tCartas, Companheiro:tCompanheiro, "Revisão":tRevisao};

  function pinta(manter){
    const c = F0, corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, L = PASSOS(c);
    if (S.passo >= L.length) S.passo = L.length - 1;
    const p = S.passo, trava = i => L.slice(0, i).some(n => faltas(c, S, n).length);
    el.querySelector("header strong").textContent = "Subir de nível · " + (c.name || "Sem nome");
    el.querySelector(".cp-passos").innerHTML = L.map((t, i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && trava(i) ? " disabled" : "") + (i === p ? ' aria-current="step"' : "") + '>' + (i + 1) + ". " + t + '</button></li>').join("");
    corpo.innerHTML = '<h2>' + L[p] + '</h2>' + TELAS[L[p]](c);
    corpo.querySelectorAll(".cp-ant").forEach(d => d.addEventListener("toggle", () => { if (S) S["abre" + d.dataset.col] = d.open; }));
    corpo.scrollTop = manter ? y : 0; pe();
  }
  function pe(){
    const L = PASSOS(F0), ultimo = S.passo === L.length - 1, f = ultimo ? todasFaltas(F0, S) : faltas(F0, S, L[S.passo]);
    el.querySelector(".cp-aviso").textContent = f.length ? "Falta: " + f[0] + (f.length > 1 ? " (e mais " + (f.length - 1) + ")" : "") : "";
    const av = el.querySelector('[data-a="avancar"]'); av.textContent = ultimo ? "Subir de nível" : "Avançar"; av.disabled = f.length > 0;
    el.querySelector('[data-a="voltar"]').disabled = S.passo === 0;
  }
  function muda(k, v){
    const ks = k.split(".");
    if (ks[0] === "vaga"){ const V = vagas(F0, S, estrutura(F0, S)).find(x => x.id === ks[1]); if (V) V.poe(+v || 0); }
    else if (ks[0] === "pick") { const p = S.picks[+ks[1]]; if (ks.length === 3) p[ks[2]] = v; else p[ks[2]][+ks[3]] = v; }
    else if (ks[0] === "treino"){ const i = +ks[1]; while (S.treinos.length <= i) S.treinos.push({}); if (ks[2] === "k") S.treinos[i] = {k:v, alvo:"", exp:""}; else S.treinos[i][ks[2]] = v; }
    else if (k === "trocaSai" || k === "trocaEntra"){ S[k] = +v || 0; if (k === "trocaSai") S.trocaEntra = 0; }
    else { let o = S; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = v; if (k === "mc.cls"){ S.mc.dom = ""; S.mc.sub = ""; } }
    ajusta(F0, S);
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); }
  function monta(){
    el = document.createElement("div"); el.className = "cp cpnv"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Subir de nível"><header><strong></strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const a = b.dataset.a;
      if (b.dataset.ir !== undefined){ S.passo = +b.dataset.ir; pinta(); }
      else if (a === "fechar") fechar();
      else if (a === "recomecar"){ S = planoNovo(); pinta(); }
      else if (a === "voltar"){ if (S.passo){ S.passo--; pinta(); } }
      else if (a === "poe"){ const col = +b.dataset.col, o = b.dataset.op; if (!motivo(F0, S, col, o)){ S.picks.push({col, op:o, atrs:["", ""], exps:["", ""], carta:0, alvo:""}); ajusta(F0, S); pinta(true); } }
      else if (a === "tira"){ S.picks.splice(+b.dataset.i, 1); ajusta(F0, S); pinta(true); }
      else if (a === "avancar"){
        const L = PASSOS(F0);
        if (S.passo < L.length - 1){ if (!faltas(F0, S, L[S.passo]).length){ S.passo++; pinta(); } return; }
        const c = F0, erro = subir(c, S); if (erro) return;
        S = null; fechar(); pronto(c, c.dhNiveis[c.dhNiveis.length - 1]);
      }
    });
    const digitado = t => t.tagName === "INPUT" && t.type === "text";
    el.addEventListener("change", e => { const t = e.target; if (t.dataset.s && !digitado(t)){ muda(t.dataset.s, t.value); pinta(true); } });
    el.addEventListener("input", e => { const t = e.target; if (t.dataset.s && digitado(t)){ const ks = t.dataset.s.split("."); let o = S; for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]]; o[ks[ks.length - 1]] = t.value; pe(); } });
    el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
  }
  /* por que não dá para subir agora ("" = dá) */
  function impedimento(c){
    if ((+c.lvl || 1) >= 10) return "O personagem já está no nível 10.";
    if (!P()) return "Importe o pacote do Daggerheart em Configurações para subir de nível.";
    if (!c.cls || !c.sub || !lista(P().subclasses).some(s => s.n === c.sub && s.classe === c.cls)) return "Escolha a classe e a subclasse antes de subir de nível.";
    return "";
  }
  function abrir(c){
    const erro = impedimento(c); if (erro) return erro;
    if (!el) monta();
    // fechar sem concluir guarda o rascunho, enquanto a ficha e o nível forem os mesmos
    if (!S || !F0 || F0.id !== c.id || S.de !== c.lvl){ S = planoNovo(); S.de = c.lvl; }
    F0 = c; DH.sincroniza(c); ajusta(c, S);
    el.hidden = false; document.body.classList.add("cp-aberto"); pinta(); el.querySelector(".cp-corpo").focus();
    return "";
  }
  const esquece = () => { S = null; };
  return {OPCOES, planoNovo, motivo, construir, faltas, todasFaltas, subir, desfazer, abrir, impedimento, esquece, alvosDeSubclasse, ajusta};
};
