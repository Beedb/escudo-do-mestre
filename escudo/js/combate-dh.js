/* Combate de Daggerheart, na aba Combate: sem iniciativa, com Medo, foco, contagens regressivas, adversários
   (PV, Fadiga, limiares, lacaios e hordas), ambientes, encontros com Pontos de Batalha e criaturas próprias.
   Aqui só há código e contas. Fichas e textos vêm do pacote importado (js/pacotes.js). O combate de D&D/Ordem (combate.js)
   fica como está e cada um guarda o próprio estado. Cada adversário posto na luta leva uma cópia da ficha dele. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const raiz = document.getElementById("view-combate");
  if (!raiz) return;
  const KEY = ESCUDO.campanha ? ESCUDO.campanha.chave("escudo-dh-combate-v1") : "escudo-dh-combate-v1";
  const KEY_P = "escudo-dh-proprios-v1";   // adversários e ambientes criados por você valem em todas as campanhas
  const TIPOS = ["Assistente","Atirador","Brutamonte","Comum","Horda","Lacaio","Líder","Manipulador","Oportunista","Solo"];
  const TIPOS_AMB = ["Evento","Exploração","Social","Travessia"];
  const CUSTO = {lacaio:1, manipulador:1, assistente:1, horda:2, atirador:2, oportunista:2, comum:2, "líder":3, brutamonte:4, solo:5};
  const GRANDES = ["brutamonte","horda","líder","solo"];
  const CONDS = ["Escondido","Imobilizado","Vulnerável"];
  const TABELA = {progresso:[["falha-medo","Falha com Medo",0],["falha-esp","Falha com Esperança",0],["ok-medo","Sucesso com Medo",1],["ok-esp","Sucesso com Esperança",2],["critico","Crítico",3]],
    consequencia:[["falha-medo","Falha com Medo",3],["falha-esp","Falha com Esperança",2],["ok-medo","Sucesso com Medo",1],["ok-esp","Sucesso com Esperança",0],["critico","Crítico",0]]};
  const $ = id => document.getElementById(id);
  const uid = () => Math.random().toString(36).slice(2, 9);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const lista = v => Array.isArray(v) ? v.filter(x => x != null) : [];
  const int = (v, d) => { const n = Math.trunc(+v); return v !== "" && v != null && Number.isFinite(n) ? n : d === undefined ? 0 : d; };
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  const copia = v => JSON.parse(JSON.stringify(v));
  const baixo = s => String(s || "").trim().toLowerCase();
  const limpo = s => String(s || "").replace(/[*_]/g, "");
  const sinal = v => /^-?\d+$/.test(String(v).trim()) ? (+v < 0 ? "−" + Math.abs(+v) : "+" + +v) : String(v ?? "");
  const md = t => t ? '<div class="nv-md">' + (window.EscudoNotas ? EscudoNotas.md(t) : '<p>' + esc(t) + '</p>') + '</div>' : "";
  const D = () => ESCUDO.dadosDH;

  const rascunho = () => ({nome:"", itens:[], amb:[], aj:{facil:false, dano:false, perigosa:false}, editando:null});
  const vazio = () => ({ativo:null, medo:0, cobra:true, focos:0, grupo:4, pat:1, massivo:false, danoExtra:"", lista:[], amb:[], conts:[], encontros:[], log:[], rasc:rascunho()});
  const completa = s => { const b = vazio(); s = s && typeof s === "object" ? s : {}; Object.keys(b).forEach(k => { if (s[k] === undefined || Array.isArray(b[k]) && !Array.isArray(s[k])) s[k] = b[k]; }); s.rasc = Object.assign(rascunho(), s.rasc); return s; };
  const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } };
  let S = completa(ler(KEY));
  let P = Object.assign({adv:[], amb:[]}, ler(KEY_P));
  let pacote = null, vant = 0, apaga = "", edit = null, sorteado = null, aviso = "", ultimo = null, tMsg;
  const pend = {};   // por adversário: crítico a causar e Experiência paga para a próxima rolagem
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch(e){ msg("Não deu para salvar no navegador."); return false; } };
  const saveP = () => { try { localStorage.setItem(KEY_P, JSON.stringify(P)); return true; } catch(e){ msg("Não deu para salvar no navegador."); return false; } };
  function msg(m){ aviso = m; const t = $("dhm-msg"); if (t) t.textContent = m; clearTimeout(tMsg); tMsg = setTimeout(() => { aviso = ""; const x = $("dhm-msg"); if (x) x.textContent = ""; }, 8000); }
  function registra(m){ S.log.unshift(m); S.log = S.log.slice(0, 200); }
  /* sem escolha feita, a campanha de Daggerheart já abre no combate dela */
  const campDH = () => !!(ESCUDO.campanha && ESCUDO.campanha.atual() && ESCUDO.campanha.atual().ed === "dh");
  const ativo = () => S.ativo == null ? campDH() : !!S.ativo;
  const temDados = () => !!(S.lista.length || S.amb.length || S.conts.length || S.encontros.length || S.medo || P.adv.length || P.amb.length);

  /* fichas disponíveis: as suas valem sobre as do pacote com o mesmo nome */
  function catalogo(tipo){
    const meus = lista(tipo === "amb" ? P.amb : P.adv).map(x => Object.assign({meu:true}, x));
    const livro = pacote ? lista(tipo === "amb" ? pacote.ambientes : pacote.adversarios).concat(tipo === "amb" ? [] : lista(pacote.exemplos).map(x => Object.assign({exemplo:true}, x))) : [];
    const vistos = new Set();
    return meus.concat(livro).filter(x => { if (vistos.has(x.n)) return false; vistos.add(x.n); return true; });
  }
  const ficha = (n, tipo) => catalogo(tipo).find(x => x.n === n) || catalogo(tipo).find(x => baixo(x.n) === baixo(n));

  /* ---------- leitura das fichas ---------- */
  const tipoDe = a => baixo(a.tipo).replace(/\s*\(.*$/, "").split(/[\s,]/)[0];
  const eLacaio = a => tipoDe(a) === "lacaio";
  const habDe = (a, re) => { for (const h of lista(a.habs)){ const m = String(h.n).match(re); if (m) return m[1]; } return null; };
  const valorLacaio = a => int(habDe(a, /^Lacaio\s*\((\d+)\)/i), 0);
  const maxFoco = a => int(habDe(a, /(?:Inclemente|Implacável|Incansável)\s*\((\d+)\)/i), 1) || 1;
  const danoHorda = a => { const v = habDe(a, /^Horda\s*\(([^)]+)\)/i); return v ? v.trim() : null; };
  const partesDano = s => { const m = String(s || "").trim().match(/^((?:\d*d\d+|\d+)(?:\s*[+\-−]\s*(?:\d*d\d+|\d+))*)\s*(.*)$/i); return m ? {expr: m[1].replace(/\s+/g, ""), tipo: m[2].trim()} : {expr:"", tipo:String(s || "")}; };
  const experiencias = s => [...String(s || "").matchAll(/\s*([^,;+]+?)\s*\+\s*(\d+)/g)].map(m => ({n: m[1].trim(), v: +m[2]}));
  const custos = t => { const x = limpo(t); const medo = x.match(/Gaste (\d+) Pontos? de Medo/i), pf = x.match(/Marque (\d+) Pontos? de Fadiga/i); return {medo: medo ? +medo[1] : 0, pf: pf ? +pf[1] : 0}; };
  function contagensDe(texto){
    return [...limpo(texto).matchAll(/Contagem([^().\n]{0,40})\(([^)]{1,30})\)/gi)].map(m => {
      const rot = m[1].replace(/\s+/g, " ").trim(), spec = m[2].trim(), dado = spec.match(/\d*d\d+/i), num = spec.match(/\d+/);
      const ciclo = /decrescente/i.test(spec) ? "decrescente" : /crescente/i.test(spec) ? "crescente" : /ciclo/i.test(spec) ? "ciclo" : "";
      return {rot: ("Contagem " + rot).trim() + " (" + spec + ")", tipo: /progresso/i.test(rot) ? "progresso" : /consequ/i.test(rot) ? "consequencia" : "padrao", ciclo, dado: dado ? dado[0].toLowerCase() : "", inicio: dado ? 0 : num ? +num[0] : 0};
    }).filter(c => c.dado || c.inicio > 0);
  }

  /* ---------- adversários na luta ---------- */
  const byId = id => S.lista.find(x => x.id === id);
  const caido = x => eLacaio(x.a) ? x.vivos <= 0 : x.pvM >= int(x.a.pv, 1);
  const guarda = f => { const a = copia(f); delete a.meu; delete a.exemplo; delete a.upd; return a; };
  function poeAdversario(f, qtd){
    if (!f) return 0;
    qtd = lim(int(qtd, 1), 1, 40);
    const iguais = S.lista.filter(x => x.base === f.n).length;
    if (eLacaio(f)){
      const g = S.lista.find(x => x.base === f.n && !caido(x));
      if (g){ g.vivos += qtd; g.total += qtd; }
      else S.lista.push({id:uid(), base:f.n, nome: iguais ? f.n + " " + (iguais + 1) : f.n, a:guarda(f), pvM:0, pfM:0, vivos:qtd, total:qtd, foco:0, cond:[], nota:""});
    } else for (let i = 1; i <= qtd; i++){
      S.lista.push({id:uid(), base:f.n, nome: iguais + qtd > 1 ? f.n + " " + (iguais + i) : f.n, a:guarda(f), pvM:0, pfM:0, foco:0, cond:[], nota:""});
    }
    registra("Entrou: " + qtd + "× " + f.n + ".");
    return qtd;
  }
  function poeAmbiente(f){
    if (!f) return false;
    if (S.amb.some(x => x.a.n === f.n)){ msg("Esse ambiente já está na cena."); return false; }
    S.amb.push({id:uid(), a:guarda(f)}); registra("Ambiente: " + f.n + "."); return true;
  }
  /* dano sofrido -> PV que o adversário marca */
  function severidade(a, dano){
    const [maior, grave] = lista(a.limiares).length || Array.isArray(a.limiares) ? a.limiares : [null, null];
    if (dano <= 0) return {pv:0, nome:"sem dano"};
    if (S.massivo && grave != null && dano >= 2 * grave) return {pv:4, nome:"dano massivo"};
    if (grave != null && dano >= grave) return {pv:3, nome:"dano grave"};
    if (maior != null && dano >= maior) return {pv:2, nome:"dano maior"};
    return {pv:1, nome: maior == null && grave == null ? "dano" : "dano menor"};
  }
  function aplicaDano(x, dano){
    dano = int(dano, 0);
    if (dano <= 0) return "";
    if (eLacaio(x.a)){
      const v = valorLacaio(x.a), n = Math.min(x.vivos, 1 + (v ? Math.floor(dano / v) : 0));
      x.vivos -= n;
      const t = x.nome + ": " + dano + " de dano derrota " + n + (n > 1 ? " lacaios" : " lacaio") + " (restam " + x.vivos + ").";
      registra(t); return t;
    }
    const s = severidade(x.a, dano), antes = x.pvM;
    x.pvM = lim(x.pvM + s.pv, 0, int(x.a.pv, 1));
    const t = x.nome + ": " + dano + " é " + s.nome + ", marca " + (x.pvM - antes) + " PV (" + x.pvM + "/" + x.a.pv + ")" + (caido(x) && antes < int(x.a.pv, 1) ? ". Derrotado." : ".");
    registra(t); return t;
  }
  /* o dano que o ataque padrão causa agora (a horda muda depois de metade dos PV) */
  function danoAtual(x){
    const base = partesDano(x.a.dano), h = danoHorda(x.a);
    if (h && x.pvM >= Math.ceil(int(x.a.pv, 1) / 2)){ const p = partesDano(h); return {expr:p.expr, tipo:p.tipo || base.tipo, meia:true}; }
    return base;
  }

  /* ---------- Medo e foco ---------- */
  function medo(d){ const antes = S.medo; S.medo = lim(S.medo + d, 0, 12); return S.medo - antes; }
  function gasta(n, para){
    if (S.medo < n){ msg("Medo insuficiente: precisa de " + n + " e há " + S.medo + "."); return false; }
    S.medo -= n; registra("Medo −" + n + (para ? " (" + para + ")" : "") + ". Restam " + S.medo + "."); return true;
  }
  /* o primeiro foco do turno do mestre é de graça; cada um a mais custa 1 de Medo */
  function foco(x, semCusto){
    if (caido(x)) return msg(x.nome + " já foi derrotado.");
    if (x.foco >= maxFoco(x.a) && !semCusto) return msg(x.nome + " já esteve em foco " + (x.foco > 1 ? x.foco + " vezes" : "") + " neste turno do mestre. Se uma habilidade permitir, use “Foco sem custo”.");
    const custo = !semCusto && S.cobra && S.focos > 0 ? 1 : 0;
    if (custo && !gasta(custo, "foco em " + x.nome)) return;
    x.foco++; if (!semCusto) S.focos++;
    (x.pagos = x.pagos || []).push({custo, livre: !!semCusto});
    registra("Em foco: " + x.nome + (custo ? " (1 de Medo)" : "") + ".");
  }
  function desfazFoco(x){
    const p = (x.pagos || []).pop(); if (!p) return;
    x.foco = Math.max(0, x.foco - 1); if (!p.livre) S.focos = Math.max(0, S.focos - 1);
    if (p.custo) medo(p.custo);
    registra("Foco desfeito: " + x.nome + ".");
  }
  function novoTurno(){ S.focos = 0; S.lista.forEach(x => { x.foco = 0; x.pagos = []; }); registra("Novo turno do mestre."); }
  function descanso(tipo){
    const d = D().rng(4), n = tipo === "longo" ? d + int(S.grupo, 0) : d, ganhou = medo(n);
    const t = "Descanso " + tipo + ": 1d4 (" + d + ")" + (tipo === "longo" ? " + " + S.grupo + " personagens" : "") + " = " + n + " de Medo" + (ganhou < n ? " (máximo 12, entraram " + ganhou + ")" : "") + ".";
    registra(t); msg(t);
  }

  /* ---------- rolagens do mestre ---------- */
  function mostra(rot, total, detalhe, nome, cls){
    ultimo = {rot, total, detalhe, nome, cls: cls || ""};
    if (window.Dados && Dados.registra) Dados.registra({label:rot, total, detail:detalhe, cls: cls === "crit" ? " c20" : cls === "um" ? " c1" : "", tag:nome});
  }
  function d20(){
    const a = D().rng(20), b = vant ? D().rng(20) : null, fica = vant > 0 ? Math.max(a, b) : vant < 0 ? Math.min(a, b) : a;
    const txt = "d20 " + (vant ? "[" + a + ", " + b + "] " + (vant > 0 ? "vantagem" : "desvantagem") : "[" + a + "]");
    vant = 0; return {nat:fica, txt};
  }
  function modificador(v){
    const s = String(v ?? "0").replace(/−/g, "-").replace(/\s+/g, "");
    if (/d/i.test(s)){ const r = D().dano({expr: s.replace(/^\+/, "")}); return r ? {v:r.total, txt:" + " + r.detalhe} : {v:0, txt:""}; }
    const n = int(s, 0); return {v:n, txt: n ? (n < 0 ? " − " : " + ") + Math.abs(n) : ""};
  }
  function ataca(x){
    const r = d20(), m = modificador(x.a.atq), p = pend[x.id] || {}, exp = p.exp, crit = r.nat === 20;
    const total = r.nat + m.v + (exp ? exp.v : 0);
    pend[x.id] = {crit};
    mostra(x.nome + " · ataque", total, r.txt + m.txt + (exp ? " + " + exp.n + " " + exp.v : ""), crit ? "crítico: acerta" : "contra a Evasão", crit ? "crit" : r.nat === 1 ? "um" : "");
    registra(x.nome + " ataca: " + total + (crit ? " (20 natural)" : "") + ".");
  }
  function reage(x){
    const r = d20(), p = pend[x.id] || {}, exp = p.exp, dif = int(x.a.dif, null), total = r.nat + (exp ? exp.v : 0), ok = r.nat === 20 || dif != null && total >= dif;
    pend[x.id] = {crit:p.crit};
    mostra(x.nome + " · reação", total, r.txt + (exp ? " + " + exp.n + " " + exp.v : "") + (dif != null ? " · Dificuldade " + dif : ""), dif == null ? "compare com a Dificuldade" : ok ? "passa" : "falha", ok ? "crit" : "um");
    registra(x.nome + " faz teste de reação: " + total + (dif != null ? (ok ? ", passa" : ", falha") : "") + ".");
  }
  function rolaDano(x, grupo){
    const p = danoAtual(x), crit = !!(pend[x.id] || {}).crit;
    let expr = p.expr, nota = p.meia ? " (horda com metade dos PV)" : "";
    if (grupo && eLacaio(x.a) && /^\d+$/.test(expr)){ nota = " (ataque em grupo: " + x.vivos + " × " + expr + ")"; expr = String(+expr * x.vivos); }
    const r = D().dano({expr, extra:S.danoExtra, crit});
    if (!r) return msg("Não entendi o dano “" + x.a.dano + "”.");
    if (pend[x.id]) pend[x.id].crit = false;
    mostra("Dano · " + x.nome, r.total, r.detalhe + " " + p.tipo + nota, crit ? "crítico" : "", crit ? "crit" : "");
    registra(x.nome + " causa " + r.total + " de dano " + p.tipo + ".");
  }
  /* "Gaste 1 Ponto de Medo" e "Marque 1 Ponto de Fadiga" escritos na habilidade */
  function usaHab(x, h){
    const c = custos(h.t);
    if (c.pf && x && int(x.a.pf, 0) - x.pfM < c.pf) return msg(x.nome + " não tem Fadiga livre para " + h.n + ".");
    if (c.medo && !gasta(c.medo, h.n)) return;
    if (c.pf && x) x.pfM += c.pf;
    registra((x ? x.nome + " usa " : "Usado: ") + h.n + (c.pf && x ? " (" + c.pf + " PF)" : "") + ".");
    msg(h.n + " usado" + (c.medo ? ": −" + c.medo + " de Medo" : "") + (c.pf && x ? (c.medo ? " e " : ": ") + c.pf + " de Fadiga marcada" : "") + ".");
  }

  /* ---------- contagens regressivas ---------- */
  function novaCont(o){
    let inicio = int(o.inicio, 0), rolado = "";
    if (o.dado){ const r = D().dano({expr:o.dado}); if (!r) return msg("Use um número ou um dado como 1d6."); inicio = Math.max(1, r.total); rolado = " (" + o.dado + ": " + inicio + ")"; }
    if (inicio < 1) return msg("A contagem precisa começar em pelo menos 1.");
    inicio = Math.min(inicio, 99);
    const c = {id:uid(), nome:o.nome || "Contagem", valor:inicio, inicio, base:inicio, tipo:o.tipo || "padrao", ciclo:o.ciclo || "", dado:o.dado || "", vezes:0, fim:false};
    S.conts.push(c); registra("Contagem criada: " + c.nome + rolado + ", começa em " + inicio + ".");
    return c;
  }
  function anda(c, n){
    if (!n || c.fim && n > 0) return "";
    if (n < 0){ c.valor = Math.min(99, c.valor - n); c.fim = false; return ""; }
    c.valor = Math.max(0, c.valor - n);
    if (c.valor > 0) return "";
    c.vezes++;
    const t = "Contagem “" + c.nome + "” terminou.";
    if (c.ciclo === "ciclo" && c.dado){ const r = D().dano({expr:c.dado}); c.inicio = Math.max(1, r.total); c.valor = c.inicio; }
    else if (c.ciclo === "ciclo") c.valor = c.inicio;
    else if (c.ciclo === "crescente"){ c.inicio += 1; c.valor = c.inicio; }
    else if (c.ciclo === "decrescente"){ c.inicio -= 1; c.valor = Math.max(0, c.inicio); if (!c.valor) c.fim = true; }
    else c.fim = true;
    registra(t + (c.fim ? "" : " Recomeça em " + c.valor + "."));
    return t + (c.fim ? "" : " Recomeça em " + c.valor + ".");
  }
  const testeFeito = () => { const m = S.conts.filter(c => c.tipo === "padrao" && !c.fim).map(c => anda(c, 1)).filter(Boolean); msg(m.join(" ") || "Contagens padrão avançaram."); };

  /* ---------- Pontos de Batalha ---------- */
  function pontos(itens, grupo, pat, aj){
    const n = lim(int(grupo, 4), 1, 12), L = lista(itens).map(i => ({q:Math.max(1, int(i.q, 1)), f:ficha(i.n, "adv"), n:i.n})), com = L.filter(i => i.f);
    const mods = [];
    const poe = (v, t) => mods.push({v, t});
    if (aj.facil) poe(-1, "luta mais fácil ou curta");
    if (com.filter(i => tipoDe(i.f) === "solo").reduce((s, i) => s + i.q, 0) >= 2) poe(-2, "dois ou mais solos");
    if (aj.dano) poe(-2, "dano extra nos adversários");
    if (com.some(i => int(i.f.patamar, pat) < pat)) poe(1, "adversário de patamar inferior");
    if (com.length && !com.some(i => GRANDES.includes(tipoDe(i.f)))) poe(1, "sem brutamonte, horda, líder ou solo");
    if (aj.perigosa) poe(2, "luta mais perigosa ou longa");
    const base = 3 * n + 2, total = base + mods.reduce((s, m) => s + m.v, 0);
    // lacaios entram em grupos do tamanho do grupo de personagens: cada grupo custa 1
    const gasto = com.reduce((s, i) => s + (CUSTO[tipoDe(i.f)] || 2) * i.q, 0);
    return {base, mods, total, gasto, sobra: total - gasto, sem: L.filter(i => !i.f).map(i => i.n)};
  }
  const quantos = (f, q, grupo) => eLacaio(f) ? q * lim(int(grupo, 4), 1, 12) : q;
  function poeEncontro(e){
    let n = 0; const faltam = [];
    lista(e.itens).forEach(i => { const f = ficha(i.n, "adv") || (e.fichas || {})[i.n]; if (!f) faltam.push(i.n); else n += poeAdversario(f, quantos(f, Math.max(1, int(i.q, 1)), S.grupo)); });
    lista(e.amb).forEach(nome => { const f = ficha(nome, "amb") || (e.fichasAmb || {})[nome]; if (!f) faltam.push(nome); else if (!S.amb.some(x => x.a.n === f.n)) poeAmbiente(f); });
    if ((e.aj || {}).dano && !S.danoExtra) S.danoExtra = "1d4";
    msg((n ? n + " adversário(s) na luta." : "Nada novo na luta.") + (faltam.length ? " Sem ficha (importe o pacote): " + faltam.join(", ") + "." : ""));
  }
  /* o encontro salvo leva cópia das fichas, para poder ir à luta mesmo sem o pacote */
  function embrulha(r, nome){
    const e = {nome, itens:copia(r.itens), amb:copia(r.amb), aj:copia(r.aj), grupo:S.grupo, pat:S.pat, fichas:{}, fichasAmb:{}};
    e.itens.forEach(i => { const f = ficha(i.n, "adv") || (r.fichas || {})[i.n]; if (f) e.fichas[i.n] = guarda(f); });
    e.amb.forEach(n => { const f = ficha(n, "amb") || (r.fichasAmb || {})[n]; if (f) e.fichasAmb[n] = guarda(f); });
    return e;
  }
  function sorteia(grupo, pat, dif){
    const aj = {facil: dif === "facil", dano:false, perigosa: dif === "perigosa"};
    const pool = catalogo("adv").filter(f => !f.exemplo && int(f.patamar, 0) === pat && CUSTO[tipoDe(f)] && tipoDe(f) !== "manipulador");
    if (!pool.length) return null;
    const pega = L => L[D().rng(L.length) - 1];
    let melhor = null, nota = Infinity;
    for (let t = 0; t < 300 && nota > 0; t++){
      const itens = [], tem = n => itens.find(i => i.n === n);
      const soma = f => { const i = tem(f.n); if (i) i.q++; else itens.push({n:f.n, q:1}); };
      const grandes = pool.filter(f => ["solo","líder","brutamonte"].includes(tipoDe(f)));
      if (grandes.length && D().rng(3) === 1) soma(pega(grandes));
      for (let passo = 0; passo < 30; passo++){
        const r = pontos(itens, grupo, pat, aj); if (r.sobra <= 0) break;
        let cabe = pool.filter(f => CUSTO[tipoDe(f)] <= r.sobra && !(tipoDe(f) === "solo" && itens.some(i => tipoDe(ficha(i.n, "adv")) === "solo")));
        if (itens.length >= 4) cabe = cabe.filter(f => tem(f.n));
        else if (itens.length && D().rng(2) === 1){ const repete = cabe.filter(f => tem(f.n) && tipoDe(f) !== "solo" && tipoDe(f) !== "líder"); if (repete.length) cabe = repete; }
        if (!cabe.length) break;
        soma(pega(cabe));
      }
      if (!itens.length) continue;
      const r = pontos(itens, grupo, pat, aj), n = r.sobra < 0 ? 100 - r.sobra : r.sobra;
      if (n < nota){ nota = n; melhor = {itens, amb:[], aj}; }
    }
    return melhor;
  }

  /* ---------- tela ---------- */
  const troca = document.createElement("div"); troca.id = "dhm-troca"; troca.className = "dhm-troca"; troca.hidden = true;
  troca.innerHTML = '<span>Combate de</span><button type="button" data-dhm="sis" data-v="0">D&amp;D e Ordem Paranormal</button><button type="button" data-dhm="sis" data-v="1">Daggerheart</button>';
  const tela = document.createElement("div"); tela.id = "dhm"; tela.className = "dhm"; tela.hidden = true;
  tela.innerHTML = '<div class="cols"><div class="stack" id="dhm-mesa"></div><div class="stack"><section id="dhm-enc"></section><section id="dhm-mont"></section><section id="dhm-sort"></section><section id="dhm-prop"></section></div></div>' +
    '<datalist id="dhm-advs"></datalist><datalist id="dhm-ambs"></datalist>';
  raiz.insertBefore(troca, raiz.firstChild); raiz.appendChild(tela);

  const bt = (a, txt, extra) => '<button type="button" data-dhm="' + a + '"' + (extra ? " " + extra : "") + '>' + txt + '</button>';
  const confirma = (chave, a, txt, extra) => bt(apaga === chave ? a : "pede", apaga === chave ? "Confirmar: " + txt.toLowerCase() : txt, apaga === chave ? extra : 'data-v="' + chave + '"');
  const caixas = (a, id, total, marc, rot) => '<div class="dhm-tr"><span>' + rot + '</span><div class="dhm-bx" role="group" aria-label="' + rot + '">' + Array.from({length:total}, (_, i) => bt(a, "", (id ? 'data-id="' + id + '" ' : "") + 'data-i="' + (i + 1) + '" aria-pressed="' + (i < marc) + '" aria-label="' + rot + " " + (i + 1) + '"')).join("") + (total ? "" : "<em>—</em>") + '</div><b>' + marc + "/" + total + '</b></div>';
  const opcoes = (L, v) => L.map(([a, b]) => '<option value="' + esc(a) + '"' + (String(a) === String(v) ? " selected" : "") + '>' + esc(b) + '</option>').join("");
  const limTxt = v => { const [a, b] = Array.isArray(v) ? v : []; return a == null && b == null ? "sem limiares" : "limiares " + (a ?? "—") + "/" + (b ?? "—"); };

  function habsHTML(dono, x, habs){
    return lista(habs).map((h, i) => {
      const c = custos(h.t), K = contagensDe(h.n + ". " + h.t);
      const b = (c.medo || c.pf ? bt("hab", "Usar (" + [c.medo ? "−" + c.medo + " Medo" : "", c.pf && x ? c.pf + " PF" : ""].filter(Boolean).join(", ") + ")", 'data-id="' + dono + '" data-i="' + i + '"') : "") +
        K.map((k, j) => bt("cont-hab", "Criar " + esc(k.rot), 'data-id="' + dono + '" data-i="' + i + '" data-v="' + j + '"')).join("");
      return '<div class="dhm-hab"><h4>' + esc(h.n) + (h.tipo ? ' <small>· ' + esc(h.tipo) + '</small>' : "") + '</h4>' + md(h.t) + (h.perguntas ? '<div class="dhm-perg">' + md(Array.isArray(h.perguntas) ? h.perguntas.join("\n\n") : h.perguntas) + '</div>' : "") + (b ? '<div class="bt">' + b + '</div>' : "") + '</div>';
    }).join("");
  }
  const aberto = new Set();
  const detalhes = (chave, titulo, corpo) => '<details data-abre="' + chave + '"' + (aberto.has(chave) ? " open" : "") + '><summary>' + titulo + '</summary>' + corpo + '</details>';

  function cartao(x){
    const a = x.a, L = eLacaio(a), fim = caido(x), p = pend[x.id] || {}, dano = danoAtual(x), id = 'data-id="' + x.id + '"';
    const topo = '<header><input type="text" class="dhm-nome" data-dhf="nome" ' + id + ' value="' + esc(x.nome) + '" aria-label="Nome"><small>' + esc(a.tipo) + (a.patamar ? " · " + a.patamar + "º patamar" : "") + '</small>' +
      (fim ? '<span class="dhm-selo fim">derrotado</span>' : x.foco ? '<span class="dhm-selo">em foco' + (x.foco > 1 ? " ×" + x.foco : "") + '</span>' : "") + '</header>' +
      '<p class="dhm-num"><span>Dificuldade <b>' + esc(a.dif ?? "—") + '</b></span><span>' + limTxt(a.limiares) + '</span><span>Ataque <b>' + esc(sinal(a.atq)) + '</b></span><span>' + esc(a.arma || "") + (a.alcance ? " (" + esc(a.alcance) + ")" : "") + ': <b>' + esc(dano.expr + " " + dano.tipo) + '</b>' + (dano.meia ? ' <em>horda com metade dos PV</em>' : "") + '</span></p>';
    const vida = L ? '<div class="dhm-tr"><span>Lacaios</span><div class="dhm-qtd">' + bt("lacaio", "−", id + ' data-v="-1" aria-label="Um lacaio a menos"') + '<b>' + x.vivos + '</b>' + bt("lacaio", "+", id + ' data-v="1" aria-label="Um lacaio a mais"') + '</div><small>de ' + x.total + (valorLacaio(a) ? " · mais um a cada " + valorLacaio(a) + " de dano" : "") + '</small></div>'
      : caixas("pv", x.id, int(a.pv, 1), x.pvM, "PV") + caixas("pf", x.id, int(a.pf, 0), x.pfM, "Fadiga");
    const acoes = '<div class="dhm-dano"><input type="number" min="0" inputmode="numeric" id="dhm-amt-' + x.id + '" aria-label="Dano em ' + esc(x.nome) + '" placeholder="dano">' + bt("dano", "Aplicar dano", id) + '</div>' +
      '<div class="bt">' + bt("foco", "Pôr em foco", id + ' class="go"' + (fim ? " disabled" : "")) + (x.foco ? bt("desfoco", "Tirar foco", id) : "") + bt("foco-livre", "Foco sem custo", id + (fim ? " disabled" : "") + ' title="Quando uma habilidade põe em foco"') +
      bt("atacar", "Atacar", id) + bt("rola-dano", p.crit ? "Dano crítico" : "Dano", id + (p.crit ? ' class="go"' : "")) + (L ? bt("grupo", "Dano em grupo", id) : "") + bt("reagir", "Reação", id) + '</div>' +
      '<div class="dhm-conds">' + CONDS.map(k => bt("cond", k, id + ' data-v="' + k + '" aria-pressed="' + x.cond.includes(k) + '"')).join("") + '<input type="text" data-dhf="nota" ' + id + ' value="' + esc(x.nota) + '" placeholder="anotação, marcadores…" aria-label="Anotação"></div>';
    const exps = experiencias(a.exp);
    const corpo = md(a.desc) + (a.motivacoes ? '<p><b>Motivações e táticas:</b> ' + esc(a.motivacoes) + '</p>' : "") +
      (exps.length ? '<div class="bt">' + exps.map((e, i) => bt("exp", "Usar " + esc(e.n) + " +" + e.v + " (−1 Medo)", id + ' data-i="' + i + '"')).join("") + '</div>' : "") + habsHTML(x.id, x, a.habs);
    return '<article class="dhm-adv' + (fim ? " fim" : "") + (x.foco && !fim ? " foco" : "") + '" data-adv="' + x.id + '">' + topo + vida +
      (p.exp ? '<p class="dhm-obs">' + esc(p.exp.n) + " +" + p.exp.v + ' paga: entra no próximo ataque ou reação. Na Dificuldade, ela passa a ' + (int(a.dif, 0) + p.exp.v) + '.</p>' : "") + acoes +
      detalhes("a" + x.id, "Ficha e habilidades", corpo) + '<div class="bt">' + confirma("x" + x.id, "tira", "Tirar", id) + (L ? "" : bt("mais", "+1 igual", id)) + '</div></article>';
  }
  function cartaoAmb(x){
    const a = x.a;
    return '<article class="dhm-adv dhm-amb"><header><b>' + esc(a.n) + '</b><small>' + esc(a.tipo || "Ambiente") + (a.patamar ? " · " + a.patamar + "º patamar" : "") + ' · Dificuldade ' + esc(a.dif ?? "—") + '</small></header>' +
      detalhes("m" + x.id, "Ambiente e habilidades", md(a.desc) + (a.impulsos ? '<p><b>Impulsos:</b> ' + esc(a.impulsos) + '</p>' : "") + (a.adversarios ? '<p><b>Adversários em potencial:</b> ' + esc(a.adversarios) + '</p>' : "") + habsHTML(x.id, null, a.habs)) +
      '<div class="bt">' + confirma("e" + x.id, "tira-amb", "Tirar da cena", 'data-id="' + x.id + '"') + '</div></article>';
  }
  function contHTML(c){
    const id = 'data-id="' + c.id + '"';
    const rot = {padrao:"padrão", progresso:"de progresso", consequencia:"de consequência"}[c.tipo] + (c.ciclo ? " · " + c.ciclo : "") + (c.dado ? " · " + c.dado : "");
    return '<li class="dhm-cont' + (c.fim ? " fim" : "") + '"><div><b class="dhm-v">' + c.valor + '</b><span><input type="text" data-dhf="cont-nome" ' + id + ' value="' + esc(c.nome) + '" aria-label="Nome da contagem"><small>' + rot + ' · começa em ' + c.inicio + (c.vezes ? " · terminou " + c.vezes + "×" : "") + (c.fim ? " · encerrada" : "") + '</small></span></div>' +
      '<div class="bt">' + bt("cont-menos", "−1", id + (c.fim ? " disabled" : "")) + bt("cont-mais", "+1", id) + (TABELA[c.tipo] && !c.fim ? TABELA[c.tipo].map(([k, t, n]) => bt("cont-res", t + " (" + (n ? "−" + n : "0") + ")", id + ' data-v="' + k + '"' + (n ? "" : " disabled"))).join("") : "") + confirma("c" + c.id, "cont-tira", "Apagar", id) + '</div></li>';
  }

  function pintaMesa(){
    const vivos = S.lista.filter(x => !caido(x)).length;
    const res = ultimo ? '<div class="dhm-res ' + ultimo.cls + '" role="status"><div><span>' + esc(ultimo.rot) + '</span><b>' + ultimo.total + '</b></div>' + (ultimo.nome ? '<strong>' + esc(ultimo.nome) + '</strong>' : "") + '<small>' + esc(ultimo.detalhe) + '</small></div>' : "";
    $("dhm-mesa").innerHTML =
      '<section class="dhm-medo"><h2>Medo e turno</h2>' + caixas("medo-i", "", 12, S.medo, "Medo") +
        '<div class="bt">' + bt("medo", "−1", 'data-v="-1" aria-label="Gastar 1 de Medo"') + bt("medo", "+1", 'data-v="1" aria-label="Ganhar 1 de Medo"') + bt("descanso", "Descanso curto", 'data-v="curto"') + bt("descanso", "Descanso longo", 'data-v="longo"') + '</div>' +
        '<div class="bt">' + bt("turno", "Novo turno do mestre", 'class="go"') + '<span class="dhm-fx">Focos neste turno: <b>' + S.focos + '</b>' + (S.cobra && S.focos ? " · o próximo custa 1 de Medo" : "") + '</span></div>' +
        '<label class="inl"><input type="checkbox" data-dhf="cobra"' + (S.cobra ? " checked" : "") + '> Cobrar 1 de Medo a cada foco depois do primeiro</label></section>' +
      '<section class="dhm-luta"><h2>Adversários' + (S.lista.length ? " (" + vivos + " de pé)" : "") + '</h2><p class="dhm-msg" id="dhm-msg" role="status">' + esc(aviso) + '</p>' + res +
        '<div class="dhm-g"><label>d20 do mestre<select data-dhf="vant">' + opcoes([[0, "Normal"], [1, "Vantagem"], [-1, "Desvantagem"]], vant) + '</select></label><label>Dano extra de todos<input type="text" data-dhf="danoExtra" value="' + esc(S.danoExtra) + '" placeholder="ex.: 1d4 ou 2"></label></div>' +
        '<label class="inl"><input type="checkbox" data-dhf="massivo"' + (S.massivo ? " checked" : "") + '> Regra de dano massivo</label>' +
        '<div class="bt pick"><input type="text" id="dhm-add" list="dhm-advs" placeholder="Nome do adversário" aria-label="Adversário"><input type="number" id="dhm-add-q" min="1" max="40" value="1" aria-label="Quantidade">' + bt("poe", "Pôr na luta", 'class="go"') + '</div>' +
        (pacote || P.adv.length ? "" : '<p class="note">Sem o pacote do Daggerheart não há fichas do livro. Importe em <a href="#config">Configurações</a> ou crie as suas ao lado. O que já está salvo continua funcionando.</p>') +
        (S.lista.map(cartao).join("") || '<p class="note">Ninguém na luta. Ponha um adversário, ou use um encontro salvo, montado ou sorteado.</p>') +
        (S.lista.length || S.amb.length || S.conts.length ? '<div class="bt">' + confirma("fim", "encerra", "Encerrar luta") + (S.lista.some(caido) ? bt("limpa-caidos", "Tirar derrotados") : "") + '</div>' : "") + '</section>' +
      '<section><h2>Ambientes</h2><div class="bt pick"><input type="text" id="dhm-amb" list="dhm-ambs" placeholder="Nome do ambiente" aria-label="Ambiente">' + bt("poe-amb", "Pôr na cena") + '</div>' + S.amb.map(cartaoAmb).join("") + '</section>' +
      '<section class="dhm-contas"><h2>Contagens regressivas</h2><div class="dhm-g"><label>Nome<input type="text" id="dhm-c-nome" placeholder="Ex.: reforços"></label><label>Começa em<input type="text" id="dhm-c-ini" value="4" aria-label="Número ou dado"></label>' +
        '<label>Tipo<select id="dhm-c-tipo">' + opcoes([["padrao", "Padrão"], ["progresso", "Progresso"], ["consequencia", "Consequência"]], "padrao") + '</select></label><label>Ao terminar<select id="dhm-c-ciclo">' + opcoes([["", "Encerra"], ["ciclo", "Recomeça (ciclo)"], ["crescente", "Recomeça 1 maior"], ["decrescente", "Recomeça 1 menor"]], "") + '</select></label></div>' +
        '<div class="bt">' + bt("cont-nova", "Criar contagem") + (S.conts.some(c => c.tipo === "padrao" && !c.fim) ? bt("cont-teste", "Um jogador fez um teste (padrão −1)", 'class="go"') : "") + '</div><ul class="dhm-lc">' + S.conts.map(contHTML).join("") + '</ul></section>' +
      '<section><h2>Registro</h2><div class="log">' + (S.log.map(l => '<div>' + esc(l) + '</div>').join("") || '<div class="note">Danos, focos, Medo e contagens aparecem aqui.</div>') + '</div></section>';
  }

  const resumoItens = e => lista(e.itens).map(i => i.q + "× " + i.n + (e.fichas && e.fichas[i.n] && eLacaio(e.fichas[i.n]) ? " (grupo)" : "")).concat(lista(e.amb).map(a => "ambiente: " + a)).join(", ");
  function pintaEncontros(){
    $("dhm-enc").innerHTML = '<h2>Encontros salvos</h2>' + (S.encontros.map((e, i) => '<div class="er"><div><div class="t">' + esc(e.nome) + '</div><div class="d">' + esc(resumoItens(e)) + '</div></div><div class="bt">' + bt("enc-poe", "Pôr", 'data-i="' + i + '" class="go"') + bt("enc-edita", "Editar", 'data-i="' + i + '"') + confirma("s" + i, "enc-apaga", "Excluir", 'data-i="' + i + '"') + '</div></div>').join("") || '<p class="note">Nenhum encontro salvo. Monte ou sorteie um e clique em Salvar.</p>');
  }
  function contaHTML(){
    const r = S.rasc, p = pontos(r.itens, S.grupo, S.pat, r.aj);
    return '<p class="budget">Pontos de Batalha: <b>' + p.gasto + ' de ' + p.total + '</b> · ' + (p.sobra > 0 ? "sobram " + p.sobra : p.sobra < 0 ? '<span class="dhm-passa">passou ' + (-p.sobra) + '</span>' : "na medida") +
      '<br><small>Base 3 × ' + lim(int(S.grupo, 4), 1, 12) + ' + 2 = ' + p.base + p.mods.map(m => " · " + (m.v > 0 ? "+" : "−") + Math.abs(m.v) + " " + m.t).join("") + '</small>' + (p.sem.length ? '<br><small>Sem ficha, fora da conta: ' + esc(p.sem.join(", ")) + '</small>' : "") + '</p>';
  }
  function pintaMontar(){
    const r = S.rasc;
    const linha = (i, n) => { const f = ficha(i.n, "adv"); return '<div class="dhm-linha"><input type="number" min="1" max="20" data-dhf="r-q" data-i="' + n + '" value="' + i.q + '" aria-label="Quantidade"><span><b>' + esc(i.n) + '</b><small>' + (f ? esc(f.tipo) + " · " + f.patamar + "º · " + (CUSTO[tipoDe(f)] || 2) + " PB" + (eLacaio(f) ? " por grupo de " + S.grupo : "") : "sem ficha") + '</small></span>' + bt("r-tira", "×", 'class="x" data-i="' + n + '" aria-label="Tirar"') + '</div>'; };
    const chk = (k, t) => '<label class="inl"><input type="checkbox" data-dhf="aj" data-v="' + k + '"' + (r.aj[k] ? " checked" : "") + '> ' + t + '</label>';
    $("dhm-mont").innerHTML = '<h2 id="dhm-h-mont">Montar encontro</h2>' + (r.editando !== null && S.encontros[r.editando] ? '<p class="note">Editando: ' + esc(S.encontros[r.editando].nome) + '</p>' : "") +
      '<div class="dhm-g"><label>Nome<input type="text" data-dhf="r-nome" value="' + esc(r.nome) + '" placeholder="Nome do encontro"></label><label>Personagens<input type="number" min="1" max="12" data-dhf="grupo" value="' + S.grupo + '"></label><label>Patamar do grupo<select data-dhf="pat">' + opcoes([[1, "1º (nível 1)"], [2, "2º (níveis 2–4)"], [3, "3º (níveis 5–7)"], [4, "4º (níveis 8–10)"]], S.pat) + '</select></label></div>' +
      '<div class="bt pick"><input type="text" id="dhm-r-add" list="dhm-advs" placeholder="Adicionar adversário" aria-label="Adicionar adversário">' + bt("r-add", "Adicionar") + '</div>' + r.itens.map(linha).join("") +
      '<div class="bt pick"><input type="text" id="dhm-r-amb" list="dhm-ambs" placeholder="Adicionar ambiente" aria-label="Adicionar ambiente">' + bt("r-add-amb", "Adicionar") + '</div>' + r.amb.map((a, n) => '<div class="dhm-linha"><span></span><span><b>' + esc(a) + '</b><small>ambiente</small></span>' + bt("r-tira-amb", "×", 'class="x" data-i="' + n + '" aria-label="Tirar"') + '</div>').join("") +
      chk("facil", "Mais fácil ou curta (−1)") + chk("dano", "+1d4 de dano em todos (−2)") + chk("perigosa", "Mais perigosa ou longa (+2)") + '<div id="dhm-conta" aria-live="polite">' + contaHTML() + '</div>' +
      '<div class="bt">' + bt("r-salva", r.editando !== null ? "Salvar alterações" : "Salvar", 'class="go"') + bt("r-poe", "Só pôr na luta") + (r.itens.length || r.amb.length || r.nome || r.editando !== null ? bt("r-limpa", r.editando !== null ? "Cancelar edição" : "Limpar") : "") + '</div>';
  }
  let difSorteio = "normal";
  function pintaSortear(){
    let h = '<h2>Sortear encontro</h2><div class="dhm-g"><label>Dificuldade<select data-dhf="dif-sorteio">' + opcoes([["facil", "Mais fácil"], ["normal", "Normal"], ["perigosa", "Mais perigosa"]], difSorteio) + '</select></label></div><p class="note">Usa o número de personagens e o patamar de “Montar encontro”.</p><div class="bt">' + bt("sortear", sorteado ? "Sortear outro" : "Sortear", 'class="go"') + '</div>';
    if (sorteado){
      const p = pontos(sorteado.itens, S.grupo, S.pat, sorteado.aj);
      h += '<ul>' + sorteado.itens.map(i => { const f = ficha(i.n, "adv") || {}; return '<li><b>' + i.q + "× " + esc(i.n) + '</b> <small>' + esc(f.tipo || "") + (f.tipo && eLacaio(f) ? " (" + i.q * S.grupo + " lacaios)" : "") + '</small></li>'; }).join("") + '</ul><p class="budget">Pontos de Batalha: <b>' + p.gasto + ' de ' + p.total + '</b></p><div class="bt">' + bt("s-poe", "Pôr na luta", 'class="go"') + bt("s-salva", "Salvar") + bt("s-edita", "Ajustar") + '</div>';
    }
    $("dhm-sort").innerHTML = h;
  }

  /* ---------- criar os seus ---------- */
  const habTexto = L => lista(L).map(h => h.n + (h.tipo ? " [" + h.tipo + "]" : "") + ": " + String(h.t || "").trim()).join("\n\n");
  function habLista(t){
    return String(t || "").split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
      const m = b.match(/^([^:\n]{1,80}?)\s*(?:\[([^\]]*)\])?\s*:\s*([\s\S]*)$/);
      return m ? {n:m[1].trim(), tipo:(m[2] || "").trim(), t:m[3].trim()} : {n:"Habilidade", tipo:"", t:b};
    });
  }
  const forma = (tipo, f) => { f = f || {}; const L = f.limiares || []; return {tipo, antes:null, v: tipo === "amb"
    ? {n:f.n || "", tipo:f.tipo || "Exploração", patamar:f.patamar || S.pat, dif:f.dif ?? "", desc:f.desc || "", impulsos:f.impulsos || "", adversarios:f.adversarios || "", habs:habTexto(f.habs)}
    : {n:f.n || "", tipo:f.tipo || "Comum", patamar:f.patamar || S.pat, dif:f.dif ?? "", pv:f.pv ?? "", pf:f.pf ?? "", maior:L[0] ?? "", grave:L[1] ?? "", atq:f.atq ?? "", arma:f.arma || "", alcance:f.alcance || "corpo a corpo", dano:f.dano || "", exp:f.exp || "", desc:f.desc || "", motivacoes:f.motivacoes || "", habs:habTexto(f.habs)}}; };
  function salvaProprio(){
    const v = edit.v, amb = edit.tipo === "amb", alvo = amb ? "amb" : "adv";
    const nome = v.n.trim(); if (!nome) return msg("Dê um nome.");
    const ficha2 = {n:nome, tipo:v.tipo, patamar:lim(int(v.patamar, 1), 1, 4), dif: /^\d+$/.test(String(v.dif).trim()) ? +v.dif : String(v.dif).trim(), desc:v.desc.trim(), habs:habLista(v.habs)};
    if (amb) Object.assign(ficha2, {impulsos:v.impulsos.trim(), adversarios:v.adversarios.trim()});
    else {
      if (!/^\d+$/.test(String(v.dif).trim())) return msg("Preencha a Dificuldade com um número.");
      if (!(int(v.pv, 0) > 0)) return msg("Preencha os PV.");
      if (v.dano.trim() && !D().dano({expr:partesDano(v.dano).expr})) return msg("Escreva o dano como 1d8+2 fís, ou um número como 3 fís.");
      Object.assign(ficha2, {pv:lim(int(v.pv, 1), 1, 40), pf:lim(int(v.pf, 0), 0, 20), limiares:[int(v.maior, null), int(v.grave, null)], atq: /d/i.test(String(v.atq)) ? String(v.atq).trim() : int(String(v.atq).replace("+", ""), 0), arma:v.arma.trim(), alcance:v.alcance, dano:v.dano.trim(), exp:v.exp.trim(), motivacoes:v.motivacoes.trim()});
    }
    const outro = P[alvo].findIndex(x => x.n === nome);
    if (outro >= 0 && P[alvo][outro].n !== edit.antes) return msg("Você já tem uma ficha com esse nome.");
    const i = edit.antes === null ? -1 : P[alvo].findIndex(x => x.n === edit.antes);
    if (i >= 0) P[alvo][i] = ficha2; else P[alvo].push(ficha2);
    ficha2.upd = Date.now();
    if (saveP()){ edit = null; msg("Salvo: " + nome + "."); }
  }
  function pintaProprios(){
    let h = '<h2>Seus adversários e ambientes</h2>';
    if (!edit){
      const li = (x, t, i) => '<div class="er"><div><div class="t">' + esc(x.n) + '</div><div class="d">' + esc(x.tipo) + " · " + x.patamar + 'º patamar' + (t === "amb" ? " · ambiente" : "") + '</div></div><div class="bt">' + bt("p-edita", "Editar", 'data-v="' + t + '" data-i="' + i + '"') + confirma("p" + t + i, "p-apaga", "Excluir", 'data-v="' + t + '" data-i="' + i + '"') + '</div></div>';
      h += P.adv.map((x, i) => li(x, "adv", i)).join("") + P.amb.map((x, i) => li(x, "amb", i)).join("") +
        '<div class="bt">' + bt("p-novo", "Novo adversário", 'data-v="adv"') + bt("p-novo", "Novo ambiente", 'data-v="amb"') + '</div>';
    } else {
      const v = edit.v, amb = edit.tipo === "amb";
      const c = (k, t, extra) => '<label>' + t + '<input type="text" data-dhf="p" data-v="' + k + '" value="' + esc(v[k]) + '"' + (extra || "") + '></label>';
      const area = (k, t, n, ph) => '<label class="blk">' + t + '<textarea data-dhf="p" data-v="' + k + '" rows="' + n + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + '>' + esc(v[k]) + '</textarea></label>';
      const sel = (k, t, ops) => '<label>' + t + '<select data-dhf="p" data-v="' + k + '">' + opcoes(ops.includes(v[k]) || typeof v[k] === "number" ? ops.map(o => [o, o]) : ops.concat(v[k]).map(o => [o, o]), v[k]) + '</select></label>';
      h += '<p class="note">' + (edit.antes === null ? (amb ? "Novo ambiente" : "Novo adversário") : "Editando: " + esc(edit.antes)) + '. Para usar outra ficha como ponto de partida, escolha abaixo.</p>' +
        '<div class="bt pick"><input type="text" id="dhm-p-base" list="' + (amb ? "dhm-ambs" : "dhm-advs") + '" placeholder="Copiar de uma ficha" aria-label="Copiar de">' + bt("p-copia", "Copiar") + '</div>' +
        '<div class="dhm-g">' + c("n", "Nome") + sel("tipo", "Tipo", amb ? TIPOS_AMB : TIPOS) + sel("patamar", "Patamar", [1, 2, 3, 4]) + c("dif", "Dificuldade") +
        (amb ? "" : c("pv", "PV") + c("pf", "Fadiga") + c("maior", "Limiar maior") + c("grave", "Limiar grave") + c("atq", "Mod. de ataque") + c("arma", "Arma") + sel("alcance", "Alcance", ["corpo a corpo", "muito próximo", "próximo", "distante", "muito distante"]) + c("dano", "Dano", ' placeholder="1d8+2 fís"') + c("exp", "Experiências", ' placeholder="Nome +2"')) + '</div>' +
        area("desc", "Descrição", 2) + (amb ? area("impulsos", "Impulsos", 2) + area("adversarios", "Adversários em potencial", 2) : area("motivacoes", "Motivações e táticas", 2)) +
        area("habs", "Habilidades (uma por bloco, com linha em branco entre elas)", 6, "Nome [ação]: o que faz. Escreva “Gaste 1 Ponto de Medo” ou “Marque 1 Ponto de Fadiga” para ganhar o botão de usar.") +
        '<div class="bt">' + bt("p-salva", "Salvar", 'class="go"') + bt("p-cancela", "Cancelar") + '</div>';
    }
    $("dhm-prop").innerHTML = h;
  }

  function listas(){
    const op = f => '<option value="' + esc(f.n) + '">' + esc((f.meu ? "Sua ficha · " : f.exemplo ? "Exemplo · " : "") + (f.patamar ? f.patamar + "º · " : "") + (f.tipo || "")) + '</option>';
    $("dhm-advs").innerHTML = catalogo("adv").sort((a, b) => (a.patamar || 0) - (b.patamar || 0) || String(a.n).localeCompare(b.n, "pt")).map(op).join("");
    $("dhm-ambs").innerHTML = catalogo("amb").sort((a, b) => (a.patamar || 0) - (b.patamar || 0) || String(a.n).localeCompare(b.n, "pt")).map(op).join("");
  }
  function mostraTroca(){
    const pode = !!pacote || campDH() || temDados();
    troca.hidden = !pode;
    const on = pode && ativo();
    raiz.classList.toggle("dhm-ativo", on); tela.hidden = !on;
    troca.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String((b.dataset.v === "1") === on)));
    return on;
  }
  /* redesenha mantendo o que ainda não foi enviado nos campos de adicionar */
  function pinta(){
    if (!mostraTroca()) return;
    const soltos = {}; tela.querySelectorAll("input[id], select[id]").forEach(i => soltos[i.id] = i.value);
    const foco_ = document.activeElement && tela.contains(document.activeElement) ? document.activeElement.id : "";
    pintaMesa(); pintaEncontros(); pintaMontar(); pintaSortear(); pintaProprios();
    Object.entries(soltos).forEach(([id, v]) => { const x = $(id); if (x && !/^dhm-amt-/.test(id)) x.value = v; });
    if (foco_ && $(foco_)) $(foco_).focus({preventScroll:true});
  }
  const limpaCampo = id => { const x = $(id); if (x) x.value = id === "dhm-add-q" ? 1 : ""; };

  const habDo = (id, i) => { const x = byId(id), m = S.amb.find(y => y.id === id), a = (x || m || {}).a; return a ? {x, h:lista(a.habs)[i], dono:x ? x.nome : a.n} : null; };
  const ACOES = {
    sis: (d) => { S.ativo = d.v === "1"; },
    pede: (d) => { apaga = d.v; return "mantem"; },
    medo: (d) => { medo(+d.v); },
    "medo-i": (d) => { S.medo = S.medo === +d.i ? +d.i - 1 : +d.i; },
    descanso: (d) => descanso(d.v),
    turno: () => novoTurno(),
    poe: () => { const f = ficha($("dhm-add").value, "adv"); if (!f) return msg("Escolha um adversário da lista."); poeAdversario(f, $("dhm-add-q").value); limpaCampo("dhm-add"); limpaCampo("dhm-add-q"); },
    mais: (d) => { const x = byId(d.id); poeAdversario(x.a, 1); },
    tira: (d) => { const x = byId(d.id); S.lista = S.lista.filter(y => y !== x); delete pend[x.id]; registra(x.nome + " saiu."); },
    "limpa-caidos": () => { S.lista = S.lista.filter(x => !caido(x)); },
    pv: (d) => { const x = byId(d.id); x.pvM = x.pvM === +d.i ? +d.i - 1 : +d.i; },
    pf: (d) => { const x = byId(d.id); x.pfM = x.pfM === +d.i ? +d.i - 1 : +d.i; },
    lacaio: (d) => { const x = byId(d.id); x.vivos = lim(x.vivos + +d.v, 0, 99); x.total = Math.max(x.total, x.vivos); },
    dano: (d) => { const c = $("dhm-amt-" + d.id), t = aplicaDano(byId(d.id), c.value); if (!t) return msg("Digite o dano."); c.value = ""; msg(t); },
    foco: (d) => foco(byId(d.id)),
    "foco-livre": (d) => foco(byId(d.id), true),
    desfoco: (d) => desfazFoco(byId(d.id)),
    atacar: (d) => ataca(byId(d.id)),
    reagir: (d) => reage(byId(d.id)),
    "rola-dano": (d) => rolaDano(byId(d.id)),
    grupo: (d) => rolaDano(byId(d.id), true),
    cond: (d) => { const x = byId(d.id); x.cond = x.cond.includes(d.v) ? x.cond.filter(c => c !== d.v) : x.cond.concat(d.v); },
    exp: (d) => { const x = byId(d.id), e = experiencias(x.a.exp)[+d.i]; if ((pend[x.id] || {}).exp) return msg("Já há uma Experiência paga esperando a rolagem."); if (e && gasta(1, "Experiência de " + x.nome)) pend[x.id] = Object.assign(pend[x.id] || {}, {exp:e}); },
    hab: (d) => { const r = habDo(d.id, +d.i); if (r && r.h) usaHab(r.x, r.h); },
    "cont-hab": (d) => { const r = habDo(d.id, +d.i); const k = r && r.h && contagensDe(r.h.n + ". " + r.h.t)[+d.v]; if (k){ const c = novaCont(Object.assign({}, k, {nome: r.dono + ": " + r.h.n})); if (c) msg("Contagem criada em " + c.valor + "."); } },
    "poe-amb": () => { const f = ficha($("dhm-amb").value, "amb"); if (!f) return msg("Escolha um ambiente da lista."); if (poeAmbiente(f)) limpaCampo("dhm-amb"); },
    "tira-amb": (d) => { S.amb = S.amb.filter(x => x.id !== d.id); },
    encerra: () => {
      const caidos = S.lista.filter(caido).map(x => x.nome);
      registra("Luta encerrada." + (caidos.length ? " Derrotados: " + caidos.join(", ") + "." : ""));
      S.lista = []; S.amb = []; S.conts = []; S.focos = 0; S.danoExtra = ""; Object.keys(pend).forEach(k => delete pend[k]); ultimo = null; vant = 0;
      msg("Luta encerrada. O Medo continua em " + S.medo + ".");
    },
    "cont-nova": () => {
      const ini = $("dhm-c-ini").value.trim().toLowerCase(), dado = /^\d*d\d+$/.test(ini) ? ini : "";
      if (!dado && !/^\d+$/.test(ini)) return msg("Em “Começa em”, use um número ou um dado como 1d6.");
      if (novaCont({nome:$("dhm-c-nome").value.trim(), inicio:+ini, dado, tipo:$("dhm-c-tipo").value, ciclo:$("dhm-c-ciclo").value})) limpaCampo("dhm-c-nome");
    },
    "cont-menos": (d) => { const t = anda(S.conts.find(c => c.id === d.id), 1); if (t) msg(t); },
    "cont-mais": (d) => { anda(S.conts.find(c => c.id === d.id), -1); },
    "cont-res": (d) => { const c = S.conts.find(x => x.id === d.id), r = TABELA[c.tipo].find(x => x[0] === d.v); const t = anda(c, r[2]); if (t) msg(t); },
    "cont-teste": () => testeFeito(),
    "cont-tira": (d) => { S.conts = S.conts.filter(c => c.id !== d.id); },
    "enc-poe": (d) => poeEncontro(S.encontros[+d.i]),
    "enc-edita": (d) => { const e = S.encontros[+d.i]; S.rasc = {nome:e.nome, itens:copia(e.itens), amb:copia(e.amb || []), aj:Object.assign(rascunho().aj, e.aj), editando:+d.i, fichas:e.fichas, fichasAmb:e.fichasAmb}; S.grupo = e.grupo || S.grupo; S.pat = e.pat || S.pat; return "rola"; },
    "enc-apaga": (d) => { const [e] = S.encontros.splice(+d.i, 1); if (S.rasc.editando !== null){ if (S.rasc.editando === +d.i) S.rasc = rascunho(); else if (S.rasc.editando > +d.i) S.rasc.editando--; } msg("Excluído: " + e.nome + "."); },
    "r-add": () => { const f = ficha($("dhm-r-add").value, "adv"); if (!f) return msg("Escolha um adversário da lista."); const i = S.rasc.itens.find(x => x.n === f.n); if (i) i.q = int(i.q, 1) + 1; else S.rasc.itens.push({n:f.n, q:1}); limpaCampo("dhm-r-add"); },
    "r-tira": (d) => { S.rasc.itens.splice(+d.i, 1); },
    "r-add-amb": () => { const f = ficha($("dhm-r-amb").value, "amb"); if (!f) return msg("Escolha um ambiente da lista."); if (!S.rasc.amb.includes(f.n)) S.rasc.amb.push(f.n); limpaCampo("dhm-r-amb"); },
    "r-tira-amb": (d) => { S.rasc.amb.splice(+d.i, 1); },
    "r-salva": () => {
      const r = S.rasc; if (!r.itens.length && !r.amb.length) return msg("Ponha pelo menos um adversário ou ambiente.");
      const e = embrulha(r, r.nome.trim() || "Encontro " + (S.encontros.length + 1));
      if (r.editando !== null && S.encontros[r.editando]) S.encontros[r.editando] = e; else S.encontros.push(e);
      msg("Salvo: " + e.nome + "."); S.rasc = rascunho();
    },
    "r-poe": () => { const r = S.rasc; if (!r.itens.length && !r.amb.length) return msg("Ponha pelo menos um adversário ou ambiente."); poeEncontro(r); S.rasc = rascunho(); },
    "r-limpa": () => { S.rasc = rascunho(); },
    sortear: () => { const r = sorteia(S.grupo, S.pat, difSorteio); if (!r) return msg(pacote || P.adv.length ? "Não há adversários desse patamar." : "Importe o pacote ou crie adversários para sortear."); sorteado = r; },
    "s-poe": () => poeEncontro(sorteado),
    "s-salva": () => { const e = embrulha(sorteado, "Sorteado (" + S.pat + "º patamar, " + S.grupo + " personagens)"); S.encontros.push(e); msg("Salvo em Encontros salvos."); },
    "s-edita": () => { S.rasc = Object.assign(rascunho(), copia(sorteado)); return "rola"; },
    "p-novo": (d) => { edit = forma(d.v); },
    "p-edita": (d) => { const f = P[d.v][+d.i]; edit = forma(d.v, f); edit.antes = f.n; },
    "p-apaga": (d) => { const [f] = P[d.v].splice(+d.i, 1); saveP(); msg("Excluído: " + f.n + "."); },
    "p-copia": () => { const f = ficha($("dhm-p-base").value, edit.tipo); if (!f) return msg("Escolha uma ficha da lista."); const antes = edit.antes; edit = forma(edit.tipo, f); edit.antes = antes; edit.v.n = antes !== null ? antes : f.n + " (cópia)"; limpaCampo("dhm-p-base"); },
    "p-salva": () => salvaProprio(),
    "p-cancela": () => { edit = null; },
    /* botão dentro da Biblioteca */
    bib: (d) => {
      const amb = d.v === "amb", f = ficha(d.n, amb ? "amb" : "adv"); if (!f) return;
      if (amb) poeAmbiente(f); else poeAdversario(f, 1);
      S.ativo = true; msg(f.n + (amb ? " entrou na cena." : " entrou na luta.")); location.hash = "#combate";
    }
  };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("button[data-dhm]"); if (!b || b.disabled) return;
    const a = b.dataset.dhm, f = ACOES[a]; if (!f) return;
    if (a !== "pede") apaga = "";
    listas();
    const r = f(b.dataset);
    save(); if (a === "sis" || a === "bib" || a === "p-salva" || a === "p-apaga") listas(); pinta();
    if (r === "rola"){ const s = $("dhm-mont"); if (s && s.scrollIntoView) s.scrollIntoView({behavior:"smooth", block:"start"}); }
    if (a === "pede"){ const n = tela.querySelector('[data-v="' + b.dataset.v + '"], .dhm-confirma'); if (n) n.focus({preventScroll:true}); }
  });
  const campo = (t, fim) => {
    const k = t.dataset.dhf, id = t.dataset.id;
    if (k === "nome"){ const x = byId(id); if (t.value.trim()) x.nome = t.value.trim(); }
    else if (k === "nota") byId(id).nota = t.value;
    else if (k === "cont-nome") S.conts.find(c => c.id === id).nome = t.value;
    else if (k === "danoExtra") S.danoExtra = t.value.trim();
    else if (k === "r-nome") S.rasc.nome = t.value;
    else if (k === "p") edit.v[t.dataset.v] = t.dataset.v === "patamar" ? +t.value : t.value;
    else if (!fim) return false;
    else if (k === "cobra") S.cobra = t.checked;
    else if (k === "massivo") S.massivo = t.checked;
    else if (k === "vant") vant = +t.value;
    else if (k === "aj"){ S.rasc.aj[t.dataset.v] = t.checked; $("dhm-conta").innerHTML = contaHTML(); }
    else if (k === "r-q"){ S.rasc.itens[+t.dataset.i].q = lim(int(t.value, 1), 1, 20); t.value = S.rasc.itens[+t.dataset.i].q; $("dhm-conta").innerHTML = contaHTML(); }
    else if (k === "grupo"){ S.grupo = lim(int(t.value, 4), 1, 12); pintaMontar(); pintaSortear(); }
    else if (k === "pat"){ S.pat = +t.value; sorteado = null; pintaMontar(); pintaSortear(); }
    else if (k === "dif-sorteio") difSorteio = t.value;
    return true;
  };
  tela.addEventListener("input", e => { const t = e.target; if (t.dataset.dhf && campo(t, false)) save(); });
  tela.addEventListener("change", e => {
    const t = e.target; if (!t.dataset.dhf) return;
    campo(t, true); save();
    if (t.dataset.dhf === "cobra") pinta();
  });
  tela.addEventListener("toggle", e => { const k = e.target.dataset && e.target.dataset.abre; if (k){ if (e.target.open) aberto.add(k); else aberto.delete(k); } }, true);
  tela.addEventListener("keydown", e => {
    if (e.key !== "Enter") return;
    const t = e.target, par = {"dhm-add":"poe", "dhm-add-q":"poe", "dhm-amb":"poe-amb", "dhm-r-add":"r-add", "dhm-r-amb":"r-add-amb", "dhm-c-nome":"cont-nova", "dhm-c-ini":"cont-nova", "dhm-p-base":"p-copia"};
    const a = t.id && t.id.startsWith("dhm-amt-") ? "dano" : par[t.id]; if (!a) return;
    e.preventDefault();
    const b = a === "dano" ? tela.querySelector('[data-dhm="dano"][data-id="' + t.id.slice(8) + '"]') : tela.querySelector('[data-dhm="' + a + '"]');
    if (b) b.click();
  });

  document.addEventListener("escudo:tela", e => {
    if (e.detail.tela !== "combate") return;
    listas(); pinta();
    if (e.detail.alvo === "encontros" && !tela.hidden) setTimeout(() => { const s = $("dhm-enc"); if (s && s.scrollIntoView) s.scrollIntoView({behavior:"smooth", block:"start"}); }, 120);
  });
  async function carrega(){
    try { pacote = ESCUDO.pacotes ? await ESCUDO.pacotes.pega("dh") || null : null; } catch(e){ pacote = null; }
    listas(); pinta();
  }
  document.addEventListener("escudo:pacote", e => { if (e.detail.sistema === "dh") carrega(); });
  window.addEventListener("storage", e => {
    if (e.key !== KEY && e.key !== KEY_P) return;
    S = completa(ler(KEY)); P = Object.assign({adv:[], amb:[]}, ler(KEY_P)); listas(); pinta();
  });
  /* atalhos para o Painel e a busca geral */
  function abre(o){
    o = o || {};
    S.ativo = true; save();
    if (o.proprio){ const [t, n] = o.proprio, f = lista(P[t]).find(x => x.n === n); if (f){ edit = forma(t, f); edit.antes = f.n; } }
    listas();
    location.hash = "#combate"; pinta();
    const alvo = o.proprio ? "dhm-prop" : o.encontros ? "dhm-enc" : "";
    if (alvo) setTimeout(() => { const s = $(alvo); if (s && s.scrollIntoView) s.scrollIntoView({behavior:"smooth", block:"start"}); }, 150);
  }
  ESCUDO.combateDH = {ativo: () => !tela.hidden || ativo(), vivos: () => S.lista.filter(x => !caido(x)).length, caido, abre, estado: () => S, proprios: () => P, pronto: () => !!pacote, ficha, pontos, sorteia, severidade, partesDano, experiencias, custos, contagensDe, habLista, carrega};
  listas(); pinta(); carrega();
})();
