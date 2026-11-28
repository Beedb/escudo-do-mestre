/* Troca de telas pelo endereço (#inicio, #combate, #fichas...). Carregado por último: as telas extras já se registraram.
   Alguns endereços são atalhos para uma parte de outra tela (#inventario, #grimorio, #encontros). */
(function(){
  const base = {inicio:"view-inicio", combate:"view-combate", itens:"view-itens", fichas:"view-fichas", notas:"view-notas"};
  const ALIAS = {inventario:["fichas", ".cs-inv"], grimorio:["fichas", ".cs-mg"], encontros:["combate", "#h-enc"]};
  ESCUDO.aliases = ALIAS;
  function show(){
    const views = Object.assign({}, base, (window.ESCUDO || {}).extraViews || {});
    const raw = (location.hash || "#inicio").slice(1).split("?")[0];
    const al = ALIAS[raw], k = al ? al[0] : raw;
    const cur = views[k] && document.getElementById(views[k]) ? k : "inicio";
    Object.entries(views).forEach(([name,id]) => { const el = document.getElementById(id); if (el) el.hidden = name !== cur; });
    document.querySelectorAll(".tabs a").forEach(a => { const h = a.getAttribute("href"); a.setAttribute("aria-current", h === "#" + raw || (!al && h === "#" + cur) ? "page" : "false"); });
    document.dispatchEvent(new CustomEvent("escudo:tela", {detail:{tela:cur, alvo:raw}}));
    if (al) setTimeout(() => { const el = document.querySelector("#" + views[k] + " " + al[1]); if (el && el.scrollIntoView) el.scrollIntoView({behavior:"smooth", block:"start"}); }, 60);
    else if (window.scrollTo && !/jsdom/i.test(navigator.userAgent)) window.scrollTo(0, 0);
  }
  ESCUDO.mostrarTela = show;
  window.addEventListener("hashchange", show); show();
})();
