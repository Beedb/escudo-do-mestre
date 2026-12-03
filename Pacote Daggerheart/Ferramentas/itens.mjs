// node itens.mjs <pdf> <saida.json> : todos os trechos de texto com posição e fonte
import fs from "fs";
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const [, , file, out] = process.argv;
const doc = await pdfjs.getDocument({data:new Uint8Array(fs.readFileSync(file)), isEvalSupported:false, verbosity:0}).promise;
const R = [];
for (let n = 1; n <= doc.numPages; n++){
  const pg = await doc.getPage(n), vp = pg.getViewport({scale:1});
  const tc = await pg.getTextContent({disableNormalization:false});
  await pg.getOperatorList();
  const F = {};
  const nome = f => F[f] ??= (() => { try { return (pg.commonObjs.get(f).name || f).replace(/^[A-Z]{6}\+/, ""); } catch(e){ return f; } })();
  R.push({n, w:vp.width, h:vp.height, it: tc.items.filter(i => i.str && i.str.length).map(i => [Math.round(i.transform[4]*10)/10, Math.round((vp.height - i.transform[5])*10)/10, Math.round(i.width*10)/10, Math.round(Math.hypot(i.transform[2], i.transform[3])*10)/10, nome(i.fontName), i.str, Math.abs(i.transform[1]) > .01 ? 1 : 0])});
  pg.cleanup();
}
fs.writeFileSync(out, JSON.stringify(R)); console.log(R.length);
