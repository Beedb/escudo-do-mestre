/* Dados de Dualidade do Daggerheart: testes, reações, vantagem, ajuda, Experiências, ataques e dano da ficha.
   A primeira parte só rola; a segunda (ESCUDO.rolagemDH) é o quadro "Rolagem" da ficha, chamado por fichas-dh.js. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.dadosDH = (function(){
  const D = {rng: n => { const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); }};
  const com = v => (v < 0 ? "− " : "+ ") + Math.abs(v);

  /* o: {bonus:[{n,v}], vant:-1|0|1, ajuda:maior dado de vantagem recebido de aliados, reacao, dif, dadoEsp} */
  D.dualidade = function(o){
    o = o || {};
    const e = D.rng(o.dadoEsp || 12), m = D.rng(12), crit = e === m, res = crit ? "critico" : e > m ? "esperanca" : "medo";
    let vant = Math.sign(o.vant || 0), ajuda = o.reacao ? 0 : Math.max(0, Math.trunc(+o.ajuda || 0)), extra = 0, notaExtra = "";
    if (ajuda && vant < 0){ vant = 0; ajuda = 0; notaExtra = "ajuda e desvantagem se anulam"; }
    if (ajuda){
      const meu = vant > 0 ? D.rng(6) : 0; extra = Math.max(meu, ajuda);
      notaExtra = (meu ? "vantagem " + meu + " e ajuda " + ajuda + ", vale o maior: " : "ajuda ") + "+ " + extra;
    } else if (vant){ const d = D.rng(6); extra = vant * d; notaExtra = (vant > 0 ? "vantagem " : "desvantagem ") + com(extra); }
    const bonus = (o.bonus || []).filter(b => b.v || b.fica), total = e + m + bonus.reduce((s, b) => s + b.v, 0) + extra;
    const dif = o.dif === "" || o.dif == null || !Number.isFinite(+o.dif) ? null : +o.dif;
    const sucesso = crit ? true : dif === null ? null : total >= dif;
    const com_ = res === "esperanca" ? "com Esperança" : "com Medo";
    const nome = crit ? "Sucesso crítico" : sucesso === null ? (o.reacao ? "Reação: " + total : total + " " + com_)
      : (sucesso ? "Sucesso" : "Falha") + (o.reacao ? "" : " " + com_);
    const detalhe = ["Esperança " + e + (o.dadoEsp && o.dadoEsp !== 12 ? " (d" + o.dadoEsp + ")" : ""), "Medo " + m].concat(bonus.map(b => b.n + " " + com(b.v)), notaExtra ? [notaExtra] : [], dif === null ? [] : ["Dificuldade " + dif]).join(" · ");
    return {esperanca:e, medo:m, res, crit, total, sucesso, nome, detalhe, reacao:!!o.reacao, extra};
  };

  const GRUPO = /([+-]?)(\d*d\d+|\d+)/g;
  const valida = s => /^[+-]?(\d*d\d+|\d+)([+-](\d*d\d+|\d+))*$/.test(s);
  const limpa = s => String(s || "").replace(/\s+/g, "").replace(/−/g, "-").toLowerCase();
  /* o: {expr:"2d8+3" (já com a Proficiência), extra:"1d6+2", crit, descarta, brutal, um, bonus:[{n,v}]}
     descarta = um dado a mais da arma e sai o menor; brutal = valor máximo rola outro; um = quanto vale um 1 */
  D.dano = function(o){
    const base = limpa(o.expr), extra = limpa(o.extra).replace(/^\+/, "");
    if (!valida(base) || extra && !valida(extra)) return null;
    let total = 0, daArma = true; const partes = []; let maximo = 0;
    const soma = (expr, rotulo) => expr.replace(GRUPO, (x, sinal, t) => {
      const k = sinal === "-" ? -1 : 1;
      if (!t.includes("d")){ total += k * +t; partes.push((rotulo ? rotulo + " " : "") + (k < 0 ? "− " : "+ ") + t); return x; }
      let [n, f] = t.split("d").map(Number); n = Math.min(n || 1, 40);
      if (f < 1 || f > 1000) return x;
      const arma = daArma; daArma = false;
      const rola = () => { const v = D.rng(f); return arma && o.um && v === 1 ? o.um : v; };
      let r = Array.from({length: n + (arma && o.descarta ? 1 : 0)}, rola), fora = null;
      if (arma && o.descarta){ const i = r.indexOf(Math.min(...r)); fora = r.splice(i, 1)[0]; }
      if (arma && o.brutal){ let novos = r.filter(v => v === f).length, teto = 20; while (novos > 0 && teto-- > 0){ const v = rola(); r.push(v); novos += v === f ? 0 : -1; } }
      total += k * r.reduce((a, b) => a + b, 0); if (o.crit && k > 0) maximo += n * f;
      partes.push((k < 0 ? "− " : partes.length ? "+ " : "") + n + "d" + f + " [" + r.join(", ") + "]" + (fora === null ? "" : " (descartado " + fora + ")"));
      return x;
    });
    soma(base); if (extra) soma(extra, "");
    (o.bonus || []).filter(b => b.v).forEach(b => { total += b.v; partes.push(b.n + " " + com(b.v)); });
    if (maximo){ total += maximo; partes.push("+ crítico " + maximo + " (valor máximo dos dados)"); }
    return {total: Math.max(0, total), detalhe: partes.join(" "), crit: !!o.crit};
  };

  /* regras escritas na própria arma que mudam a rolagem; as condicionais ficam por conta do jogador */
  D.regrasDaArma = function(a){
    const t = String((a || {}).hab || "").replace(/[–−]/g, "-");
    const um = t.match(/se rolar 1 em um dado de dano, este dado causa (\d+)/i);
    const v = t.match(/também pode ser usada com estas estatísticas\s*[—–-]\s*([^,]+),\s*([^,]+),\s*(\d*d\d+(?:\+\d+)?)/i);
    const atk = t.match(/\+(\d+) em testes de ataque/i);
    return {ataque: atk ? +atk[1] : 0, descarta: /role \+1 dado de dano e descarte o de resultado mais baixo/i.test(t),
      brutal: /quando rolar o valor máximo em um dado de dano, role \+1 dado de dano/i.test(t), um: um ? +um[1] : 0,
      bonusAtr: /bônus igual à sua Agilidade em rolagens de dano/i.test(t) ? "agi" : "", bonusNivel: /bônus igual ao seu nível em rolagens de dano/i.test(t),
      versatil: v ? {atr: v[1].trim(), alc: v[2].trim().replace(/^cac$/i, "corpo a corpo"), dano: v[3]} : null};
  };

  /* manda a rolagem para a bandeja de dados */
  D.mostra = function(rot, r, dano){
    if (!window.Dados || !Dados.registra) return;
    Dados.registra(dano ? {label: rot, total: r.total, detail: r.detalhe, cls: r.crit ? " c20" : "", tag: r.crit ? "crítico" : ""}
      : {label: rot, total: r.total, detail: r.detalhe, cls: r.crit ? " c20" : r.res === "medo" ? " c1" : "", tag: r.nome});
  };
  return D;
})();

ESCUDO.rolagemDH = function(F){
  const {$, esc, sg, DH, fim, toast} = F, D = ESCUDO.dadosDH;
  const AT = DH.AT;
  const zera = () => ({exp:[], cexp:[], vant:0, ajuda:"", bonus:"", dif:"", reacao:false, hopeDie:12, extra:"", critico:false});
  let S = zera(), aplica = true, ficha = "", ataque = {}, ultimo = null;
  const abre = c => { if (ficha !== c.id){ ficha = c.id; S = zera(); ataque = {}; ultimo = null; } };
  const bt = (act, txt, extra) => '<button type="button" data-act="dhd:' + act + '"' + (extra ? " " + extra : "") + '>' + txt + '</button>';
  const chaveAt = nome => (AT.find(a => a[1] === nome) || [])[0] || "";
  const conjuracoes = c => [...new Set([(c.dhCls || {}).conj, (c.dhMc || {}).conj].filter(Boolean))].map(chaveAt).filter(Boolean);
  const nomeAt = k => (AT.find(a => a[0] === k) || [k, k])[1];
  /* "Conjuração" como atributo de arma: o melhor atributo de conjuração do personagem */
  function atributoDe(c, nome){
    if (/conjura/i.test(nome || "")){ const R = DH.calc(c); return conjuracoes(c).sort((a, b) => R.at[b] - R.at[a])[0] || ""; }
    return chaveAt(nome);
  }
  /* estatísticas de ataque de uma arma, do ataque desarmado ou do companheiro */
  function ficaArma(c, chave){
    const R = DH.calc(c);
    if (chave === "comp"){
      if (!c.comp) return null;
      const p = c.comp, k = conjuracoes(c).includes("agi") ? "agi" : conjuracoes(c)[0] || "agi";
      return {nome: (p.nome || "Companheiro") + ": ataque", atr: k, atk: 0, dano: DH.compCalc(c).dano, tipo: p.tipo, regras: {}, comp: true};
    }
    if (chave.startsWith("desarmado-")){
      const k = chave.slice(10);
      return {nome: "Ataque desarmado (" + nomeAt(k) + ")", atr: k, atk: 0, dano: R.prof + "d4", tipo: "fís", regras: {}};
    }
    const [campo, v] = chave.split(":"), a = c[campo]; if (!a) return null;
    const regras = D.regrasDaArma(a), alt = v === "v" ? regras.versatil : null; if (v === "v" && !alt) return null;
    const dano = DH.danoCom(alt ? {dano: alt.dano} : a, R.prof);
    return {nome: a.n + (alt ? " (versátil)" : ""), atr: atributoDe(c, alt ? alt.atr : a.atr), atk: regras.ataque, dano, tipo: a.tipo, regras};
  }

  /* um teste: confere a Esperança das Experiências, rola e (se ligado) atualiza a ficha */
  function testa(c, rot, atr, extras, doComp){
    const R = DH.calc(c);
    const exps = S.exp.map(i => c.dhExp[i]).filter(Boolean).concat(doComp && c.comp ? S.cexp.map(i => c.comp.exps[i]).filter(Boolean) : []);
    const custo = exps.length;
    if (aplica && custo > c.dhEsp){ toast("Esperança insuficiente: cada Experiência custa 1 e você tem " + c.dhEsp + "."); return null; }
    const bonus = (atr ? [{n: nomeAt(atr), v: R.at[atr], fica: true}] : []).concat(extras || [], exps.map(x => ({n: x.n || "Experiência", v: +x.v || 0})), [{n: "Bônus", v: Math.trunc(+S.bonus || 0)}]);
    const r = D.dualidade({bonus, vant: S.vant, ajuda: S.ajuda, reacao: S.reacao, dif: S.dif, dadoEsp: S.hopeDie});
    const notas = [];
    if (aplica){
      if (custo){ c.dhEsp -= custo; notas.push("gastou " + custo + " de Esperança"); }
      if (!r.reacao && r.res !== "medo"){
        if (c.dhEsp < R.espMax){ c.dhEsp += 1; notas.push("+1 de Esperança"); } else notas.push("Esperança já no máximo");
        if (r.crit && c.pfM > 0){ c.pfM -= 1; notas.push("recuperou 1 de Fadiga"); }
      }
    }
    if (!r.reacao && r.res === "medo") notas.push("o mestre ganha 1 de Medo");
    if (r.reacao && r.crit) notas.push("ignora também os efeitos de um sucesso");
    D.mostra(rot, r);
    ultimo = {rot, total: r.total, nome: r.nome, detalhe: r.detalhe, notas, cls: r.crit ? "crit" : r.res === "medo" ? "medo" : "esp"};
    // as opções valem para uma rolagem; o dano extra e o dado de Esperança continuam até o fim do ataque
    S = Object.assign(zera(), {extra: S.extra});
    return r;
  }
  function ataca(c, chave){
    const a = ficaArma(c, chave); if (!a) return true;
    if (S.reacao){ toast("Ataque não é teste de reação: desmarque a reação."); return true; }
    const r = testa(c, a.nome + " · ataque", a.atr, a.atk ? [{n: "Arma", v: a.atk}] : [], a.comp);
    if (!r) return true;
    ataque = {[chave]: {crit: r.crit, falhou: r.sucesso === false}};
    return fim(c);
  }
  function rolaDano(c, chave){
    const a = ficaArma(c, chave); if (!a) return true;
    const crit = !!(ataque[chave] && ataque[chave].crit) || S.critico, g = a.regras;
    const bonus = [];
    if (g.bonusAtr) bonus.push({n: nomeAt(g.bonusAtr), v: DH.calc(c).at[g.bonusAtr]});
    if (g.bonusNivel) bonus.push({n: "Nível", v: +c.lvl || 1});
    const r = D.dano({expr: a.dano, extra: S.extra, crit, descarta: g.descarta, brutal: g.brutal, um: g.um, bonus});
    if (!r){ toast("Não entendi o dano extra. Use algo como 1d6 ou 1d8+2."); return true; }
    const rot = "Dano · " + a.nome.replace(/: ataque$/, "") + (crit ? " (crítico)" : "");
    D.mostra(rot, {total: r.total, detalhe: r.detalhe + " " + a.tipo, crit}, true);
    ultimo = {rot, total: r.total, nome: "dano " + a.tipo, detalhe: r.detalhe, notas: [], cls: crit ? "crit" : "dano"};
    delete ataque[chave]; S.extra = ""; S.critico = false;
    return fim(c);
  }

  /* ---------- tela ---------- */
  const marca = (tipo, i, x) => '<label class="inl"><input type="checkbox" data-dhroll="' + tipo + '" data-i="' + i + '"' + (S[tipo].includes(i) ? " checked" : "") + '> ' + esc(x.n || "Experiência " + (i + 1)) + " " + sg(+x.v || 0) + '</label>';
  const num = (k, rot, extra) => '<label>' + rot + '<input type="number" inputmode="numeric" data-dhroll="' + k + '" value="' + esc(S[k]) + '"' + (extra || "") + '></label>';
  const escolha = (k, rot, ops) => '<label>' + rot + '<select data-dhroll="' + k + '">' + ops.map(([v, t]) => '<option value="' + v + '"' + (String(S[k]) === String(v) ? " selected" : "") + '>' + t + '</option>').join("") + '</select></label>';
  function secao(c){
    abre(c);
    const exps = c.dhExp.map((x, i) => [x, i]).filter(([x]) => x.n.trim()), cexps = c.comp ? c.comp.exps.map((x, i) => [x, i]).filter(([x]) => x.n.trim()) : [];
    const R = DH.calc(c), conj = conjuracoes(c);
    const res = ultimo ? '<div class="dh-res ' + ultimo.cls + '" role="status"><div><span>' + esc(ultimo.rot) + '</span><b>' + ultimo.total + '</b></div><strong>' + esc(ultimo.nome) + '</strong><small>' + esc(ultimo.detalhe) + '</small>' + (ultimo.notas.length ? '<em>' + esc(ultimo.notas.join(" · ")) + '</em>' : "") + '</div>' : "";
    return '<section class="csb dh-rol"><h2>Rolagem</h2>' + res +
      (exps.length ? '<fieldset><legend>Somar Experiências (1 de Esperança cada)</legend>' + exps.map(([x, i]) => marca("exp", i, x)).join("") + '</fieldset>' : "") +
      (cexps.length ? '<fieldset><legend>Experiências do companheiro (nos testes dele)</legend>' + cexps.map(([x, i]) => marca("cexp", i, x)).join("") + '</fieldset>' : "") +
      '<div class="dh-rolg">' + escolha("vant", "Dado d6", [[0, "Normal"], [1, "Vantagem"], [-1, "Desvantagem"]]) + num("dif", "Dificuldade", ' placeholder="opcional"') + num("bonus", "Outro bônus") +
      num("ajuda", "Dado do aliado", ' min="0" max="20" placeholder="quem ajuda"' + (S.reacao ? " disabled" : "")) + escolha("hopeDie", "Dado de Esperança", [[12, "d12"], [20, "d20"]]) + '</div>' +
      '<label class="inl"><input type="checkbox" data-dhroll="reacao"' + (S.reacao ? " checked" : "") + '> Teste de reação (não gera Esperança nem Medo)</label>' +
      '<label class="inl"><input type="checkbox" data-dhroll="aplica"' + (aplica ? " checked" : "") + '> Atualizar Esperança e Fadiga na ficha</label>' +
      '<div class="bt">' + bt("teste", "Rolar sem atributo") + conj.map(k => bt("conj", "Conjuração (" + nomeAt(k) + " " + sg(R.at[k]) + ")", 'data-i="' + k + '"')).join("") + bt("ajuda", "Prestar ajuda (1 de Esperança)") + '</div>' +
      '<h3>Dano</h3><div class="dh-rolg"><label>Dano extra<input type="text" data-dhroll="extra" value="' + esc(S.extra) + '" placeholder="ex.: 1d6" autocomplete="off"></label></div>' +
      '<label class="inl"><input type="checkbox" data-dhroll="critico"' + (S.critico ? " checked" : "") + '> O próximo dano é crítico</label>' +
      '<div class="bt dh-desarm">' + ["for", "acu"].map(k => bt("atacar", "Desarmado (" + nomeAt(k) + ")", 'data-i="desarmado-' + k + '"') + botaoDano("desarmado-" + k, "Dano")).join("") + '</div></section>';
  }
  const botaoDano = (chave, rot) => bt("dano", rot + (ataque[chave] && ataque[chave].crit ? " crítico" : ""), 'data-i="' + chave + '"' + (ataque[chave] && !ataque[chave].falhou ? ' class="go"' : ""));
  /* botões de atacar e dano de uma arma equipada ou do companheiro */
  function botoes(c, chave){
    abre(c);
    if (chave === "comp") return bt("atacar", "Atacar", 'data-i="comp"') + botaoDano("comp", "Dano") + bt("comando", "Teste do companheiro");
    const a = c[chave]; if (!a) return "";
    const alt = D.regrasDaArma(a).versatil;
    return bt("atacar", "Atacar", 'data-i="' + chave + '"') + botaoDano(chave, "Dano") +
      (alt ? bt("atacar", "Atacar (" + esc(alt.atr) + ", " + esc(alt.alc) + ")", 'data-i="' + chave + ':v"') + botaoDano(chave + ":v", "Dano " + alt.dano) : "");
  }

  function clique(c, b){
    abre(c);
    const act = b.dataset.act.slice(4), i = b.dataset.i;
    if (act === "atacar") return ataca(c, i);
    if (act === "dano") return rolaDano(c, i);
    if (act === "at"){ const r = testa(c, (S.reacao ? "Reação de " : "Teste de ") + nomeAt(i), i); if (!r) return true; }
    else if (act === "conj"){ const r = testa(c, "Teste de conjuração", i); if (!r) return true; }
    else if (act === "teste"){ const r = testa(c, S.reacao ? "Teste de reação" : "Dados de Dualidade", ""); if (!r) return true; }
    else if (act === "comando"){ const a = ficaArma(c, "comp"); if (!a || !testa(c, (c.comp.nome || "Companheiro") + " · teste", a.atr, [], true)) return true; }
    else if (act === "ajuda"){
      if (aplica && c.dhEsp < 1){ toast("Sem Esperança para prestar ajuda."); return true; }
      if (aplica) c.dhEsp -= 1;
      const d = D.rng(6), nota = "o aliado soma o maior dado de vantagem que tiver";
      D.mostra("Prestar ajuda", {total: d, detalhe: "d6 [" + d + "] · " + nota, crit: false}, true);
      ultimo = {rot: "Prestar ajuda", total: d, nome: "dado de vantagem do aliado", detalhe: nota, notas: aplica ? ["gastou 1 de Esperança"] : [], cls: "dano"};
    }
    else return true;
    return fim(c);
  }
  /* campos do quadro: valem só para a próxima rolagem e não vão para a ficha salva */
  function muda(t){
    const k = t.dataset.dhroll;
    if (k === "exp" || k === "cexp"){ const i = +t.dataset.i; S[k] = S[k].filter(x => x !== i); if (t.checked) S[k].push(i); }
    else if (k === "aplica") aplica = t.checked;
    else if (k === "critico") S.critico = t.checked;
    else if (k === "reacao"){ S.reacao = t.checked; const a = t.closest(".dh-rol").querySelector('[data-dhroll="ajuda"]'); if (a) a.disabled = t.checked; }
    else if (k === "vant" || k === "hopeDie") S[k] = +t.value;
    else S[k] = t.value;
  }
  /* mudanças de equipamento ou nível tornam o resultado do último ataque sem sentido */
  const esqueceAtaque = () => { ataque = {}; };
  return {secao, botoes, clique, muda, abre, esqueceAtaque};
};
