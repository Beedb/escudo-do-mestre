// Importar Markdown com nomes escritos à mão: antecedente no feminino e espécie do Satomi sem o "(Satomi)".
const {JSDOM} = require("jsdom");
const html = require("./carregar.js")(process.argv[2]);
let ok = 0; const falhas = [], errs = [];
const ver = (n, c) => c ? ok++ : falhas.push(n);
const MD = `---
tipo: Personagem
sistema: D&D 5.5 (2024)
classe: Bárbaro (Trilha do Coração Selvagem)
nivel: 4
pv: 35
---

# Jezebel Pipistrela

**Espécie:** Feyfolk (Gelo (Corte Seelie))
**Antecedente:** Andarilha (talento: )
**Alinhamento:** Caótica e Boa

| Atributo | Valor | Mod | Salvaguarda |
|---|---:|---:|---:|
| Força | 14 | +2 | +4 ● |
| Destreza | 14 | +2 | +2 |
| Constituição | 14 | +2 | +4 ● |
| Inteligência | 8 | −1 | −1 |
| Sabedoria | 12 | +1 | +1 |
| Carisma | 10 | +0 | +0 |

**Perícias:** Atletismo +4, Enganação +4 (especialista), Intimidação +2, Intuição +3, Percepção +3, Sobrevivência +3
`;
const dom = new JSDOM(html, {runScripts:"dangerously", pretendToBeVisual:true, url:"https://x.test/#fichas",
  beforeParse(w){ w.scrollTo = () => {}; w.Element.prototype.scrollIntoView = () => {}; w.addEventListener("error", e => errs.push(e.message)); w.console.error = m => { if (!/Not implemented/.test(String(m))) errs.push(String(m)); }; }});
setTimeout(() => {
  const w = dom.window, d = w.document, q = s => d.querySelector(s);
  q("#ch-imp").click(); q("#ch-imp-text").value = MD; q("#ch-imp-ok").click();
  setTimeout(() => {
    const D = JSON.parse(w.localStorage.getItem("escudo-fichas-v1")), c = D.chars.find(x => x.id === D.cur);
    ver("antecedente vira Andarilho (" + c.bg + ")", c.bg === "Andarilho");
    ver("espécie vira Feyfolk (Satomi) (" + c.species + ")", c.species === "Feyfolk (Satomi)");
    ver("variante vira Ice (" + c.subrace + ")", c.subrace === "Ice");
    q("#ch-md").click();
    setTimeout(() => {
      const md = q("#ch-imp-text").value;
      ver("talento Sortudo", /talento: Sortudo/.test(md));
      ver("Ferramentas de Ladrão", /\*\*Ferramentas:\*\* Ferramentas de Ladrão/.test(md));
      ver("traços do Feyfolk", /Traços de Feyfolk/.test(md) && /Resistência ao Gelo/.test(md));
      console.log("nomes: " + ok + " ok, " + falhas.length + " falhas" + (falhas.length ? " → " + falhas.join(" | ") : ""));
      console.log("erros:", errs.length ? errs : "nenhum"); process.exit(0);
    }, 40);
  }, 60);
}, 80);
