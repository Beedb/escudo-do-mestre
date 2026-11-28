/* Troca de abas pelo endereço (#combate, #itens, #fichas, #notas) */
(function(){
  const base = {combate:"view-combate", itens:"view-itens", fichas:"view-fichas", notas:"view-notas"};
  function show(){
    const views = Object.assign({}, base, (window.ESCUDO || {}).extraViews || {});
    const k = (location.hash || "#combate").slice(1);
    const cur = views[k] ? k : "combate";
    Object.entries(views).forEach(([name,id]) => { document.getElementById(id).hidden = name !== cur; });
    document.querySelectorAll(".tabs a").forEach(a => a.setAttribute("aria-current", a.getAttribute("href") === "#" + cur ? "page" : "false"));
  }
  window.addEventListener("hashchange", show); show();
})();
