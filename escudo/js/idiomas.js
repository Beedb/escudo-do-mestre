/* Idiomas que a espécie/raça e a classe já dão. Usado pela ficha (preenche "Idiomas" sozinha) e pelos assistentes.
   ESCUDO.idiomas(ed, espécie, sub-raça, [classes]) → {fixos:[...], mais: quantos o jogador escolhe}
   2024: Comum + 2 à escolha (vêm da origem). 2014: o traço Idiomas de cada raça do Livro do Jogador.
   Raças do Satomi e do Xyleff: lidas do traço "Idiomas" do guia. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const R14 = {"Anão":{id:["Anão"]},"Draconato":{id:["Dracônico"]},"Elfo":{id:["Élfico"]},"Gnomo":{id:["Gnômico"]},"Halfling":{id:["Halfling"]},"Humano":{id:[],mais:1},
    "Meio-Elfo":{id:["Élfico"],mais:1},"Meio-Orc":{id:["Orc"]},"Tiefling":{id:["Infernal"]},"Aasimar":{id:["Celestial"]}};
  const NUM = {um:1, uma:1, dois:2, duas:2, "três":3, quatro:4};
  /* "Você fala, lê e escreve Azmiri e mais um idioma à sua escolha." → {id:["Azmiri"], mais:1} */
  function doGuia(r){
    const t = ((r.tr || []).find(x => /^Idiomas?$/i.test(x[0])) || [])[1];
    if (!t) return null;
    const m = /escreve (.+?)(?:,? (?:e|além de) mais ([\wÀ-ú]+) idiomas?|\.|$)/.exec(t);
    if (!m) return null;
    // "o idioma feérico" → Feérico (só quando sobra uma palavra; "o idioma do país em que vive" fica de fora)
    const id = m[1].split(/,\s*|\s+e\s+/).map(s => s.trim()).map(s => { const x = /^(?:o|a) (?:idioma|língua) (\S+)$/i.exec(s); return x ? x[1].charAt(0).toUpperCase() + x[1].slice(1) : s; }).filter(s => /^[A-ZÀ-Ý]/.test(s));
    return {id, mais: NUM[(m[2] || "").toLowerCase()] || 0};
  }
  ESCUDO.idiomas = function(ed, especie, subrace, classes){
    const cls = classes || [];
    const g = /^(.*) \((?:Satomi|Xyleff)\)$/.exec(especie || ""), sat = g && (ESCUDO.data.satomi || {})[g[1]];
    let r = sat ? doGuia(sat) || {id:[], mais:1} : ed === "2014" ? R14[especie] || {id:[], mais:especie ? 1 : 0} : {id:[], mais:2};
    const fixos = ["Comum"].concat(r.id);
    let mais = r.mais || 0;
    if (ed === "2014" && subrace === "Alto Elfo") mais++;
    if (cls.includes("Druida")) fixos.push("Druídico");
    if (cls.includes("Ladino")) fixos.push("Gíria dos Ladrões");
    return {fixos: [...new Set(fixos)], mais};
  };
})();
