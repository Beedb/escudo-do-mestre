/* Proficiências de armas, armaduras e ferramentas que a ficha de D&D já tem pela classe, pela multiclasse e pelo antecedente.
   ESCUDO.proficiencias(c) → {armaduras, armas, ferramentas, texto}. A ficha mostra embaixo de "Idiomas e proficiências"
   e o "Copiar para o Obsidian" leva junto. Classes do Guia de Xyleff conforme o guia. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const S = "armas simples", SM = "armas simples e marciais", LM = "armaduras leves e médias, escudos";
  const MAGO14 = "adagas, dardos, fundas, bordões e bestas leves";
  // [armaduras, armas, ferramentas]
  const CLS = {
    "2024":{"Bárbaro":[LM, SM, ""], "Bardo":["armaduras leves", S, "três instrumentos musicais à escolha"], "Bruxo":["armaduras leves", S, ""],
      "Clérigo":[LM, S, ""], "Druida":["armaduras leves, escudos", S, "Kit de Herbalismo"], "Feiticeiro":["", S, ""], "Guardião":[LM, SM, ""],
      "Guerreiro":["todas as armaduras, escudos", SM, ""], "Ladino":["armaduras leves", S + " e armas marciais com Acuidade ou Leve", "Ferramentas de Ladrão"],
      "Mago":["", S, ""], "Monge":["", S + " e armas marciais com a propriedade Leve", "uma ferramenta de artesão ou um instrumento musical"], "Paladino":["todas as armaduras, escudos", SM, ""],
      "Artífice":["armaduras leves e médias, escudos", S, "Ferramentas de Funileiro, Ferramentas de Ladrão e uma ferramenta de artesão"]},
    "2014":{"Bárbaro":[LM, SM, ""], "Bardo":["armaduras leves", S + ", bestas de mão, espadas longas, rapieiras e espadas curtas", "três instrumentos musicais à escolha"],
      "Bruxo":["armaduras leves", S, ""], "Clérigo":[LM, S, ""], "Druida":["armaduras leves e médias, escudos (nada de metal)", "clavas, adagas, dardos, azagaias, maças, bordões, cimitarras, foices, fundas e lanças", "Kit de Herbalismo"],
      "Feiticeiro":["", MAGO14, ""], "Guerreiro":["todas as armaduras, escudos", SM, ""], "Ladino":["armaduras leves", S + ", bestas de mão, espadas longas, rapieiras e espadas curtas", "Ferramentas de Ladrão"],
      "Mago":["", MAGO14, ""], "Monge":["", S + " e espadas curtas", "uma ferramenta de artesão ou um instrumento musical"], "Paladino":["todas as armaduras, escudos", SM, ""],
      "Patrulheiro":[LM, SM, ""], "Artífice":["armaduras leves e médias, escudos", S, "Ferramentas de Funileiro, Ferramentas de Ladrão e uma ferramenta de artesão"]}
  };
  // Guia de Xyleff (mesmas nas duas edições)
  const XY = {"Lutador":["", "todas as armas com a propriedade Corporal, adagas, dardos, fundas, bordões e bestas leves", ""],
    "Cozinheiro":["armaduras leves", S, "Utensílios de Cozinheiro, Kit de Venenos e Kit de Herbalismo"],
    "Curandeiro":["armaduras leves e médias, escudos", MAGO14, "Kit de Herbalismo e Kit de Venenos"],
    "Shinobi":["", SM, "Ferramentas de Ladrão"],
    "Xamã":["armaduras leves e médias, escudos (nada de metal, exceto Starmetal)", "clavas, adagas, dardos, azagaias, maças, bordões, cimitarras, foices, fundas e lanças", "Kit de Herbalismo, um instrumento musical e uma ferramenta de artesão à escolha"],
    "Infiltrador":["armaduras leves", "armas improvisadas, " + MAGO14, "Kit de Falsificação, Ferramentas de Ladrão, Kit de Disfarce e mais uma à escolha"],
    "Invocador":["", MAGO14, "uma ferramenta de artesão ou um instrumento musical"],
    "Runomante":["", MAGO14, "Ferramentas de Pintor e Suprimentos de Calígrafo"],
    "Forjador":["", MAGO14, "todas as ferramentas de artesão"],
    "Aventureiro":["", MAGO14, ""],
    "Mártir":["todas as armaduras, escudos", SM, ""]};
  const BG = {
    "2024":{"Acólito":"Suprimentos de Calígrafo", "Andarilho":"Ferramentas de Ladrão", "Artesão":"uma ferramenta de artesão à escolha", "Artista":"um instrumento musical à escolha",
      "Charlatão":"Kit de Falsificação", "Criminoso":"Ferramentas de Ladrão", "Eremita":"Kit de Herbalismo", "Escriba":"Suprimentos de Calígrafo", "Fazendeiro":"Ferramentas de Carpinteiro",
      "Guarda":"um kit de jogo à escolha", "Guia":"Ferramentas de Cartógrafo", "Marinheiro":"Ferramentas de Navegador", "Mercador":"Ferramentas de Navegador", "Nobre":"um kit de jogo à escolha",
      "Sábio":"Suprimentos de Calígrafo", "Soldado":"um kit de jogo à escolha"},
    "2014":{"Acólito":"", "Artesão de Guilda":"uma ferramenta de artesão", "Artista":"Kit de Disfarce e um instrumento musical", "Charlatão":"Kit de Disfarce e Kit de Falsificação",
      "Criminoso":"um kit de jogo e Ferramentas de Ladrão", "Eremita":"Kit de Herbalismo", "Forasteiro":"um instrumento musical", "Herói do Povo":"uma ferramenta de artesão e veículos terrestres",
      "Marinheiro":"Ferramentas de Navegador e veículos aquáticos", "Nobre":"um kit de jogo", "Órfão":"Kit de Disfarce e Ferramentas de Ladrão", "Sábio":"", "Soldado":"um kit de jogo e veículos terrestres"}
  };
  const junta = l => { const v = [...new Set(l.filter(Boolean))]; return v.length > 1 ? v.slice(0, -1).join("; ") + "; " + v[v.length - 1] : v[0] || ""; };
  ESCUDO.proficiencias = function(c){
    if (!c || (c.ed !== "2024" && c.ed !== "2014") || !c.cls) return null;
    const M = ESCUDO.multi, L = M ? M.lista(c) : [{cls:c.cls}];
    const prim = (CLS[c.ed] || {})[L[0].cls] || XY[L[0].cls] || ["", "", ""];
    const arm = [prim[0]], wpn = [prim[1]], fer = [prim[2]], extra = [];
    L.slice(1).forEach(x => { const g = M && M.GANHA ? (M.GANHA[c.ed] || {})[x.cls] : undefined; if (g) extra.push(g + " (multiclasse de " + x.cls + ")"); });
    const bg = (BG[c.ed] || {})[c.bg]; if (bg) fer.push(bg + " (" + c.bg + ")");
    const r = {armaduras: junta(arm) || "nenhuma", armas: junta(wpn) || "nenhuma", ferramentas: junta(fer) || "nenhuma", multi: extra};
    r.texto = "Armaduras: " + r.armaduras + ". Armas: " + r.armas + ". Ferramentas: " + r.ferramentas + "." + (extra.length ? " Multiclasse: " + extra.join("; ") + "." : "");
    return r;
  };
})();
