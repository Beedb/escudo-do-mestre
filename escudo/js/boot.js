/* Partida do site: lê os pacotes de conteúdo (js/pacotes.js) e só depois carrega os scripts marcados type="escudo/adiado",
   um a um, na ordem do index.html. Assim os módulos continuam lendo ESCUDO.data.* de forma síncrona, como sempre.
   Sistema sem pacote: vale o esqueleto vazio de data/vazio.js (listas e tabelas sem conteúdo).
   ESCUDO.pacotesCarregados = {t20:true, ...} diz quais pacotes entraram. Os testes põem os pacotes em ESCUDO.pacotesIniciais. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  ESCUDO.data = ESCUDO.data || {};
  ESCUDO.pacotesCarregados = {};

  const simples = v => v && typeof v === "object" && !Array.isArray(v);
  /* junta a fonte dentro do alvo: tabelas se somam por chave (em qualquer fundo), listas e valores substituem */
  function junta(alvo, fonte){
    for (const [k, v] of Object.entries(fonte)) alvo[k] = simples(v) && simples(alvo[k]) ? junta(alvo[k], v) : v;
    return alvo;
  }

  function aplica(todos){
    const SIS = ESCUDO.pacotes.SIS;
    for (const [sis, dados] of Object.entries(todos || {})){
      const S = SIS[sis]; if (!S || !S.data || !dados) continue;
      for (const k of Object.keys(S.partes)) if (dados[k] !== undefined) junta(ESCUDO.data, {[k]: dados[k]});
      ESCUDO.pacotesCarregados[sis] = true;
    }
  }

  // os scripts adiados que dependem de "DOMContentLoaded"/"load" não podem perder o evento: se já passou, chama na hora
  function lembraEventos(){
    if (document.readyState !== "complete" && document.readyState !== "interactive") return () => {};
    const guarda = [[document, document.addEventListener, ["DOMContentLoaded"]], [window, window.addEventListener, ["load", "DOMContentLoaded"]]];
    for (const [alvo, orig, tipos] of guarda)
      alvo.addEventListener = function(t, f, o){
        if (tipos.includes(t) && typeof f === "function" && (t !== "load" || document.readyState === "complete") && (t !== "DOMContentLoaded" || document.readyState !== "loading")) return void setTimeout(() => f.call(alvo, new Event(t)), 0);
        return orig.call(this, t, f, o);
      };
    return () => guarda.forEach(([alvo, orig]) => { delete alvo.addEventListener; if (alvo.addEventListener !== orig) alvo.addEventListener = orig; });
  }

  function roda(lista, i, volta){
    if (i >= lista.length) return volta();
    const velho = lista[i], novo = document.createElement("script");
    if (velho.src) { novo.src = velho.src; novo.async = false; novo.onload = novo.onerror = () => roda(lista, i + 1, volta); document.body.appendChild(novo); }
    else { novo.textContent = velho.textContent; document.body.appendChild(novo); roda(lista, i + 1, volta); }
  }

  async function parte(){
    let todos = ESCUDO.pacotesIniciais;
    if (!todos) { try { todos = await ESCUDO.pacotes.todos(); } catch(e){ todos = {}; } }
    aplica(todos);
    const solta = lembraEventos();
    roda([...document.querySelectorAll('script[type="escudo/adiado"]')], 0, () => { solta(); document.dispatchEvent(new CustomEvent("escudo:pronto")); });
  }
  ESCUDO.boot = {aplica, junta};
  parte();
})();
