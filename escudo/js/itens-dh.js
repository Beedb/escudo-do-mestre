/* Itens de Daggerheart no Criador de itens: tipos, patamar, números de arma e armadura e modelos do pacote.
   Chamado por itens.js, que passa as funções internas dele. A ficha de Daggerheart lê os itens daqui por ESCUDO.itensDeDH. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const SUF = " de Daggerheart";
  const eDH = it => !!it && String(it.type || "").endsWith(SUF);
  const ARMA = "Arma" + SUF, ARMADURA = "Armadura" + SUF;
  const DADO = /^\d*d\d+([+\-]\d+)?$/i;
  const patDe = it => { const m = String((it || {}).rarity || "").match(/^pat (\d)$/); return m ? +m[1] : 1; };
  const padrao = () => ({slot:"principal", atributo:"Força", alcance:"Corpo a corpo", dano:"d8", tipo:"fís", maos:"Uma mão", maior:"", grave:"", pa:""});
  const dados = it => Object.assign(padrao(), (it || {}).dh);
  const num = v => Math.max(0, Math.trunc(+v) || 0);

  /* o que a ficha precisa: armas e armaduras no formato do pacote, e os outros itens com a descrição */
  ESCUDO.itensDeDH = function(){
    const L = ESCUDO.itens ? ESCUDO.itens.lista().filter(eDH) : [];
    return {
      armas: L.filter(i => i.type === ARMA && DADO.test(dados(i).dano.replace(/\s/g, ""))).map(i => { const d = dados(i);
        return {id:i.id, n:i.name || "Sem nome", slot:d.slot, atributo:d.atributo, alcance:d.alcance, dano:d.dano.replace(/\s/g, ""), tipo:d.tipo, maos:d.maos, hab:String(i.desc || "").trim(), patamar:patDe(i)}; }),
      armaduras: L.filter(i => i.type === ARMADURA && num(dados(i).pa) > 0).map(i => { const d = dados(i);
        return {id:i.id, n:i.name || "Sem nome", limiares:[num(d.maior), num(d.grave)], armadura:num(d.pa), hab:String(i.desc || "").trim(), patamar:patDe(i)}; }),
      itens: L.filter(i => i.type !== ARMA && i.type !== ARMADURA).map(i => ({id:i.id, n:i.name || "Sem nome", t:String(i.desc || "").trim()}))
    };
  };

  ESCUDO.itensDH = function(F){
    const {RARITY, $, esc, blank, save, render, fillForm, toast, addItem, atual} = F;
    Object.assign(RARITY, {"pat 1":{c:"#7d7d7d",label:"1º patamar"}, "pat 2":{c:"#2f8f4e",label:"2º patamar"}, "pat 3":{c:"#2f6fc4",label:"3º patamar"}, "pat 4":{c:"#8146b8",label:"4º patamar"}});
    let pacote = null;
    const campo = k => $("dhi-" + k);

    function modelos(){
      const caixa = $("dh-pick"), s = $("dh-model"); if (!caixa || !s) return;
      caixa.hidden = !pacote;
      const grp = (g, k, rot) => { const L = (pacote && pacote[k]) || []; return L.length ? '<optgroup label="' + g + '">' + L.map((x, i) => '<option value="' + k + "|" + i + '">' + esc(rot(x)) + '</option>').join("") + '</optgroup>' : ""; };
      const comPat = x => (x.patamar ? x.patamar + "º · " : "") + x.n;
      s.innerHTML = '<option value="">Modelo de Daggerheart…</option>' + grp("Armas", "armas", comPat) + grp("Armaduras", "armaduras", comPat) + grp("Itens", "itens", x => x.n) + grp("Consumíveis", "consumiveis", x => x.n);
    }
    async function carrega(){
      try { pacote = ESCUDO.pacotes ? await ESCUDO.pacotes.pega("dh") || null : null; } catch(e){ pacote = null; }
      modelos();
    }
    document.addEventListener("escudo:pacote", e => { if (e.detail.sistema === "dh") carrega(); });
    setTimeout(carrega, 0);

    if ($("dh-make")) $("dh-make").onclick = () => {
      const v = $("dh-model").value; if (!pacote || !v){ toast("Escolha um modelo da lista."); return; }
      const [k, i] = v.split("|"), x = pacote[k][+i], it = blank();
      const tipo = k === "armas" ? ARMA : k === "armaduras" ? ARMADURA : k === "itens" ? "Item" + SUF : "Consumível" + SUF;
      Object.assign(it, {name:x.n, type:tipo, rarity:"pat " + (x.patamar || 1), desc:String(x.hab || x.t || ""), foot:"Daggerheart"});
      if (k === "armas") it.dh = Object.assign(padrao(), {slot: x.slot === "secundaria" ? "secundaria" : "principal", atributo:x.atributo, alcance:x.alcance, dano:x.dano, tipo:x.tipo, maos:x.maos});
      if (k === "armaduras") it.dh = Object.assign(padrao(), {maior:(x.limiares || [])[0], grave:(x.limiares || [])[1], pa:x.armadura});
      addItem(it); save(); fillForm(); render(); toast(it.name + " criado. Ele já aparece nas listas da ficha de Daggerheart.");
    };

    if ($("dh-campos")) $("dh-campos").addEventListener("input", e => {
      const k = e.target.id.replace("dhi-", ""), it = atual(); if (!(k in padrao())) return;
      it.dh = dados(it); it.dh[k] = e.target.value; save(); render();
    });

    return {
      e: eDH,
      preenche(it){
        const caixa = $("dh-campos"); if (!caixa) return;
        const arma = it.type === ARMA, armadura = it.type === ARMADURA, d = dados(it);
        caixa.hidden = !arma && !armadura;
        caixa.querySelectorAll("[data-de]").forEach(l => l.hidden = l.dataset.de !== (arma ? "arma" : "armadura"));
        Object.keys(padrao()).forEach(k => { const x = campo(k); if (!x) return; if (x.tagName === "SELECT" && d[k] && ![...x.options].some(o => o.value === d[k])) x.add(new Option(d[k], d[k])); x.value = d[k] ?? ""; });
        const att = $("f-attune"); if (att){ att.closest("label").hidden = eDH(it); if (eDH(it)) $("att-wrap").hidden = true; }
      },
      /* ao trocar a categoria: item de Daggerheart usa patamar e não tem sintonização */
      mudouTipo(it){
        if (eDH(it)){ if (!/^pat /.test(it.rarity)) it.rarity = "pat 1"; it.attune = false; if (it.type === ARMA || it.type === ARMADURA) it.dh = dados(it); }
        else if (/^pat /.test(it.rarity)) it.rarity = "incomum";
      },
      /* números mostrados no card: [rótulo, valor] */
      numeros(it){
        if (!eDH(it)) return [];
        const d = dados(it);
        if (it.type === ARMA) return [["Uso", d.slot === "secundaria" ? "Secundária" : "Principal"], ["Atributo", d.atributo], ["Alcance", d.alcance], ["Dano", [d.dano, d.tipo].filter(Boolean).join(" ")], ["Empunhadura", d.maos]];
        if (it.type === ARMADURA) return [["Limiares base", (d.maior || "—") + "/" + (d.grave || "—")], ["Armadura", d.pa || "—"]];
        return [];
      }
    };
  };
})();
