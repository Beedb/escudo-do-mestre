/* Gerar PDF: usa a impressão do navegador sem cabeçalho/rodapé e com o nome do arquivo certo */
/* No artifact e no APK não há impressão: o PDF do item é montado com a imagem do card */
async function pdfDoItem(){
  const aviso = t => { const m = document.getElementById("ftoast"); if (m) m.textContent = t; };
  if (!window.html2canvas || !window.PDFLib){ aviso("A ferramenta de PDF não carregou. Recarregue a página."); return; }
  try {
    aviso("Montando o PDF…");
    const card = document.getElementById("card"), c = await html2canvas(card, {scale:3, backgroundColor:null});
    const doc = await PDFLib.PDFDocument.create(), img = await doc.embedPng(c.toDataURL("image/png"));
    const pg = doc.addPage([595.28, 841.89]), M = 36, k = Math.min((595.28 - 2*M) / img.width, (841.89 - 2*M) / img.height, 0.5);
    pg.drawImage(img, {x:(595.28 - img.width*k)/2, y:841.89 - M - img.height*k, width:img.width*k, height:img.height*k});
    const nome = ((document.getElementById("f-name") || {}).value || "Item").replace(/[\\/:*?"<>|]+/g, "").trim() || "Item";
    await ESCUDO.salvar(nome + ".pdf", new Blob([await doc.save()], {type:"application/pdf"}));
    aviso("PDF pronto.");
  } catch(e){ if (e && e.code === "declined") return; console.error(e); aviso("Não deu para gerar o PDF."); }
}
window.gerarPDF = function(){
  if (ESCUDO.semImpressao()) return pdfDoItem();
  const view = (location.hash || "#combate").slice(1);
  const nome = view === "fichas" ? (document.querySelector('[data-k="name"]') || {}).value
    : view === "itens" ? (document.querySelector("#f-name, [data-f=name], #name") || {}).value : "";
  const camp = (document.getElementById("camp-name") || {}).value || "Escudo do Mestre";
  const old = document.title;
  document.title = [nome || ({combate:"Combate", itens:"Item", fichas:"Ficha", notas:"Anotações"}[view] || "Escudo"), camp].filter(Boolean).join(" - ");
  const back = () => { document.title = old; window.removeEventListener("afterprint", back); };
  window.addEventListener("afterprint", back);
  if (window.ESCUDO && ESCUDO.pf) ESCUDO.pf.monta();
  window.print();
  setTimeout(back, 60000);
};
