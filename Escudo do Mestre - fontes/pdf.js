/* Gerar PDF: usa a impressão do navegador sem cabeçalho/rodapé e com o nome do arquivo certo */
window.gerarPDF = function(){
  const view = (location.hash || "#combate").slice(1);
  const nome = view === "fichas" ? (document.querySelector('[data-k="name"]') || {}).value
    : view === "itens" ? (document.querySelector("#f-name, [data-f=name], #name") || {}).value : "";
  const camp = (document.getElementById("camp-name") || {}).value || "Escudo do Mestre";
  const old = document.title;
  document.title = [nome || ({combate:"Combate", itens:"Item", fichas:"Ficha", notas:"Anotações"}[view] || "Escudo"), camp].filter(Boolean).join(" - ");
  const back = () => { document.title = old; window.removeEventListener("afterprint", back); };
  window.addEventListener("afterprint", back);
  window.print();
  setTimeout(back, 60000);
};
