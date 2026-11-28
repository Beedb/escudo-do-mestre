/* Itens de Ordem Paranormal: categorias e criação a partir dos modelos do livro (window.OPDATA).
   Chamado por itens.js, que passa as funções internas dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.itensOP = function(F){
  const {RARITY, $, esc, blank, save, render, fillForm, toast, addItem} = F;
  /* Ordem Paranormal: categorias de item e modelos do livro */
  Object.assign(RARITY, {
    "cat 0":{c:"#7d7d7d",label:"categoria 0"}, "cat I":{c:"#2f8f4e",label:"categoria I"}, "cat II":{c:"#2f6fc4",label:"categoria II"},
    "cat III":{c:"#8146b8",label:"categoria III"}, "cat IV":{c:"#b3302f",label:"categoria IV"}
  });
  function opModelPick(){
    const D = window.OPDATA; if (!D) return;
    const sel = $("op-model"); if (sel.options.length > 1) return;
    const grp = (g, list, kind) => '<optgroup label="' + g + '">' + list.map(x => '<option value="' + kind + "|" + esc(x[0]) + '">' + esc(x[0]) + '</option>').join("") + '</optgroup>';
    sel.innerHTML += Object.entries(D.OWPN).map(([g, l]) => grp("Armas " + g.toLowerCase(), l, "w")).join("") + Object.entries(D.OGEAR).map(([g, l]) => grp(g, l, "g")).join("");
  }
  setTimeout(opModelPick, 0);
  $("op-make").onclick = () => {
    const D = window.OPDATA, v = $("op-model").value; if (!D || !v){ toast("Escolha um modelo da lista."); return; }
    const [kind, name] = v.split("|"); let it = blank();
    if (kind === "w"){
      let w, g; Object.entries(D.OWPN).forEach(([gg, l]) => l.forEach(x => { if (x[0] === name){ w = x; g = gg; } }));
      const [n, cat, dano, crit, alc, tipo, esp] = w;
      Object.assign(it, {name: n, type: "Arma", sub: g.replace(" · ", ", ").toLowerCase(), rarity: "cat " + cat, bonus: dano + " " + tipo.toLowerCase() + " · crítico " + crit,
        value: cat, weight: String(esp || "—"),
        desc: "**Dano** " + dano + " (" + tipo.toLowerCase() + ")" + (D.OWPN_ALT[n] ? ", " + D.OWPN_ALT[n] : "") + "\n**Crítico** " + crit + "\n**Alcance** " + (alc === "—" ? "corpo a corpo" : alc.toLowerCase()),
        foot: "Ordem Paranormal"});
    } else {
      let x, g; Object.entries(D.OGEAR).forEach(([gg, l]) => l.forEach(y => { if (y[0] === name){ x = y; g = gg; } }));
      const type = /Prote/.test(g) ? "Proteção" : /paranormais/.test(g) ? "Item paranormal" : g === "Munição" ? "Munição" : g === "Explosivos" ? "Explosivo" : g === "Acessórios" ? "Acessório" : "Item operacional";
      Object.assign(it, {name: x[0], type, rarity: "cat " + x[1], bonus: x[3] || "", value: x[1], weight: String(x[2]), foot: "Ordem Paranormal"});
    }
    addItem(it); save(); fillForm(); render(); toast(it.name + " criado. Escreva o efeito na descrição.");
  };
};
