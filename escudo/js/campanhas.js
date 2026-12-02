/* Campanhas: várias mesas no mesmo navegador. Cada campanha tem nome, frase, capa, edição e descrição.
   Combate, anotações e mesa virtual guardam um estado por campanha: ESCUDO.campanha.chave("base") dá a chave do localStorage.
   A primeira campanha ("padrao") usa as chaves antigas, então nada do que já estava salvo muda de lugar.
   As fichas ficam juntas (um personagem pode trocar de mesa) e levam c.camp com o id da campanha. */
window.ESCUDO = window.ESCUDO || {};
(function(){
  const KEY = "escudo-campanhas-v1", OLD = "escudo-campanha-v1";
  const uid = () => Math.random().toString(36).slice(2, 10);
  let C = null;
  try { C = JSON.parse(localStorage.getItem(KEY)); } catch(e){}
  if (!C || !Array.isArray(C.list) || !C.list.length){
    let o = {};
    try { o = JSON.parse(localStorage.getItem(OLD)) || {}; } catch(e){}
    C = {list:[{id:"padrao", name:o.name || "Minha campanha", sub:o.sub || "", cover:o.cover || "", ed:"2024", desc:"", criada:Date.now()}], cur:"padrao"};
  }
  if (!C.list.some(x => x.id === C.cur)) C.cur = C.list[0].id;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(C)); return true; } catch(e){ return false; } };
  const ouvintes = [];
  ESCUDO.campanha = {
    lista: () => C.list,
    atual: () => C.list.find(x => x.id === C.cur),
    get: id => C.list.find(x => x.id === id),
    chave: base => C.cur === "padrao" ? base : base + "@" + C.cur,
    chaveDe: (base, id) => id === "padrao" ? base : base + "@" + id,
    nova(dados){ const x = Object.assign({id:uid(), name:"Nova campanha", sub:"", cover:"", ed:"2024", desc:"", criada:Date.now()}, dados || {}); C.list.push(x); save(); return x; },
    muda(id, campos){ const x = C.list.find(y => y.id === id); if (!x) return false; Object.assign(x, campos); const ok = save(); ouvintes.forEach(f => f(x)); return ok; },
    apaga(id){
      if (id === "padrao" || C.list.length < 2) return false;
      C.list = C.list.filter(x => x.id !== id);
      ["vigilia-inimigos-v2", "escudo-notas-v1", "escudo-mesa-v1", "escudo-bau-v1", "escudo-dh-combate-v1"].forEach(b => { try { localStorage.removeItem(b + "@" + id); } catch(e){} });
      if (C.cur === id) C.cur = "padrao";
      save(); return true;
    },
    // trocar de campanha recarrega a página: cada aba lê o próprio estado da campanha nova
    trocar(id, semRecarregar){ if (!C.list.some(x => x.id === id)) return; C.cur = id; save(); if (!semRecarregar) location.reload(); },
    aoMudar: f => ouvintes.push(f),
    salvar: save
  };
})();
