/* Pacotes de conteúdo: um arquivo do seu computador com os textos e as tabelas de um sistema, importado uma vez
   por navegador e guardado no IndexedDB. Nada é enviado para fora, e o site funciona igual sem pacote.
   Quem usa: ESCUDO.pacotes.pega("dh") -> Promise(dados ou null). O evento "escudo:pacote" avisa quando muda. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const DB = "escudo-pacotes", ST = "p", VERSAO = 1;
  // por sistema: as listas que o arquivo precisa ter e os campos obrigatórios de cada item
  const SIS = {
    dh: {nome:"Daggerheart", partes:{
      classes:["Classes", "n", "dominios", "evasao", "pv"], subclasses:["Subclasses", "n", "classe"], ancestralidades:["Ancestralidades", "n", "habs"],
      comunidades:["Comunidades", "n", "habs"], dominios:["Domínios", "n"], cartas:["Cartas", "num", "n", "grupo", "texto"], formas:["Formas de fera", "n", "patamar"],
      armas:["Armas", "n", "patamar", "dano"], armaduras:["Armaduras", "n", "patamar", "limiares"], itens:["Itens", "n", "t"], consumiveis:["Consumíveis", "n", "t"],
      adversarios:["Adversários", "n", "tipo", "patamar", "habs"], exemplos:["Adversários de exemplo", "n", "tipo", "patamar", "habs"],
      ambientes:["Ambientes", "n", "tipo", "patamar", "habs"], regras:["Regras", "t", "texto"]}},
    /* sistemas com "data": cada parte vira ESCUDO.data[parte] quando o site abre (js/boot.js); sem pacote vale o esqueleto de data/vazio.js */
    t20: {nome:"Tormenta20", data:true, partes:{t20:["Tabelas de Tormenta20"]}},
    dnd55: {nome:"D&D 5.5 (2024)", data:true, partes:{dnd:["Tabelas básicas"], equip:["Equipamento inicial"], magias:["Listas de magias"], subMagias:["Magias de subclasse"],
      limites:["Limites de magias"], caracteristicas:["Características por nível"], livro:["Textos do Livro do Jogador"], regras:["Glossário de regras"], combate:["Tabelas de monstros"]}}
  };
  const conta = v => Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : 0;
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  let dbp = null;
  const abre = () => dbp || (dbp = new Promise((ok, no) => {
    if (typeof indexedDB === "undefined") return no(new Error("sem IndexedDB"));
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST, {keyPath:"sistema"});
    r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); };
    r.onerror = () => no(r.error);
    r.onblocked = () => no(new Error("bloqueado"));
  }).catch(e => { dbp = null; throw e; }));
  const faz = (modo, f) => abre().then(db => new Promise((ok, no) => {
    const t = db.transaction(ST, modo), r = f(t.objectStore(ST));
    t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(t.error || new Error("falhou"));
  }));
  const cru = sis => faz("readonly", s => s.get(sis));

  /* devolve {pacote} ou {erro}; nada é gravado aqui */
  function confere(txt){
    let o; try { o = JSON.parse(String(txt).replace(/^﻿/, "")); } catch(e){ return {erro:"Esse arquivo não é um pacote do Escudo."}; }
    if (!o || typeof o !== "object" || o.formato !== "escudo-pacote") return {erro:"Esse arquivo não é um pacote do Escudo."};
    if (typeof o.sistema !== "string" || !tem(SIS, o.sistema)) return {erro:"Este pacote é de um sistema que o site não conhece."};
    if (!Number.isInteger(o.versao) || o.versao < 1) return {erro:"O pacote está sem a versão do formato."};
    if (o.versao > VERSAO) return {erro:"Este pacote é de uma versão mais nova do formato. Aperte F5 para atualizar o site e tente de novo."};
    if (!o.dados || typeof o.dados !== "object" || !o.contagens || typeof o.contagens !== "object") return {erro:"O pacote está incompleto."};
    for (const [k, [rot, ...campos]] of Object.entries(SIS[o.sistema].partes)){
      const L = o.dados[k], tabela = !!SIS[o.sistema].data;
      if (tabela ? !L || typeof L !== "object" || !conta(L) : !Array.isArray(L) || !L.length) return {erro:"O pacote está incompleto: falta " + rot + "."};
      if (o.contagens[k] !== conta(L)) return {erro:"O pacote está incompleto: " + rot + " tem " + conta(L) + " de " + (Number(o.contagens[k]) || 0) + "."};
      if (tabela) continue;
      const ruim = L.findIndex(x => !x || typeof x !== "object" || campos.some(c => x[c] === undefined || x[c] === null || x[c] === ""));
      if (ruim >= 0) return {erro:"O pacote tem um item com defeito em " + rot + " (número " + (ruim + 1) + ")."};
    }
    return {pacote:{sistema:o.sistema, nome:String(o.nome || SIS[o.sistema].nome), versao:o.versao, gerado:String(o.gerado || ""), contagens:o.contagens, dados:o.dados}};
  }

  const avisa = sis => document.dispatchEvent(new CustomEvent("escudo:pacote", {detail:{sistema:sis}}));
  async function importa(txt){
    const r = confere(txt);
    if (r.erro) return r;
    const p = Object.assign({em:Date.now()}, r.pacote);
    try { await faz("readwrite", s => s.put(p)); }   // a troca é uma transação só: se falhar, o pacote anterior continua
    catch(e){ return {erro:"O navegador não deixou guardar o pacote. Veja se há espaço e se não é uma janela anônima."}; }
    avisa(p.sistema);
    return {pacote:p};
  }
  const remove = async sis => { await faz("readwrite", s => s.delete(sis)); avisa(sis); };
  const pega = sis => cru(sis).then(p => p ? p.dados : null).catch(() => null);
  /* todos os pacotes de uma vez: {sistema: dados}. Usado pelo js/boot.js; nunca rejeita (sem IndexedDB, vem vazio) */
  const todos = () => faz("readonly", s => s.getAll()).then(L => Object.fromEntries((L || []).map(p => [p.sistema, p.dados]))).catch(() => ({}));

  /* ---------- tela em Configurações ---------- */
  let caixa = null, pedido = 0;
  async function tela(box, msg){
    if (!box) return;
    caixa = box;
    const meu = ++pedido, H = '<h2>Pacotes de conteúdo</h2>';
    const L = [];
    try { for (const sis of Object.keys(SIS)) L.push([sis, await cru(sis)]); }
    catch(e){ if (meu === pedido) box.innerHTML = H + '<p class="note">O navegador não deixou abrir os pacotes (IndexedDB bloqueado). O resto do site funciona normalmente.</p>'; return; }
    if (meu !== pedido) return;
    box.innerHTML = H + '<p>Textos e tabelas de um sistema, lidos de um arquivo do seu computador. O pacote fica só neste navegador e não entra no backup; guarde o arquivo para usar em outro aparelho.</p>' +
      L.map(([sis, p]) => '<div class="pac" data-sis="' + sis + '"><b>' + esc(SIS[sis].nome) + '</b> ' + (p
        ? '<small>' + esc(p.nome) + ' · importado em ' + esc(new Date(p.em).toLocaleString("pt-BR")) + '</small><ul class="pac-n">' +
          Object.entries(SIS[sis].partes).map(([k, [rot]]) => '<li>' + esc(rot) + ': <b>' + conta(p.dados[k]) + '</b></li>').join("") + '</ul>' +
          '<div class="bt"><button type="button" data-pac-x="' + sis + '">Remover</button></div>'
        : '<small>nenhum pacote importado</small>') + '</div>').join("") +
      '<div class="bt"><label class="pt-up btn">' + (L.some(x => x[1]) ? "Importar ou trocar pacote" : "Importar pacote") + '<input type="file" accept=".json,application/json" id="pac-arq" hidden></label></div>' +
      '<div class="msg" id="pac-msg" role="status">' + esc(msg || "") + '</div>';
  }
  const diz = m => { const t = caixa && caixa.querySelector("#pac-msg"); if (t) t.textContent = m; };
  const texto = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(r.error); r.readAsText(f); });

  document.addEventListener("change", async e => {
    if (e.target.id !== "pac-arq" || !caixa) return;
    const f = e.target.files[0]; if (!f) return;
    diz("Lendo o pacote…");
    let r; try { r = await importa(await texto(f)); } catch(x){ r = {erro:"Não deu para ler o arquivo."}; }
    e.target.value = "";
    if (r.erro) diz(r.erro + " Nada foi trocado.");
    else tela(caixa, "Pacote de " + SIS[r.pacote.sistema].nome + " importado.");
  });
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-pac-x],[data-pac-sim],[data-pac-nao]");
    if (!b || !caixa || !caixa.contains(b)) return;
    if (b.hasAttribute("data-pac-nao")) return tela(caixa);
    if (b.dataset.pacX){
      b.parentNode.innerHTML = '<span class="ask">Remover o pacote deste navegador? Para voltar a usar, importe o arquivo de novo. <button type="button" data-pac-sim="' + esc(b.dataset.pacX) + '">Remover</button><button type="button" data-pac-nao>Cancelar</button></span>';
      return;
    }
    try { await remove(b.dataset.pacSim); tela(caixa, "Pacote removido."); } catch(x){ diz("Não deu para remover o pacote."); }
  });

  ESCUDO.pacotes = {confere, importa, remove, pega, todos, tela, SIS};
})();
