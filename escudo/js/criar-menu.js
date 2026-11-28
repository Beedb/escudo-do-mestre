/* Botão "Criar personagem": passo 1, escolher o sistema. Depois abre o assistente dele. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarMenu = function(sistemas){   // [{id, nome, sub, assistente}]
  let el;
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }
  function abrir(){
    if (!el){
      el = document.createElement("div"); el.className = "cp cpmenu";
      el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar personagem"><header><strong>Criar personagem</strong><span><button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"><li class="on"><button type="button">1. Sistema</button></li></ol>' +
        '<div class="cp-corpo" tabindex="-1"><h2>Passo 1: Escolha o sistema</h2><div class="cp-cards">' +
        sistemas.map(s => '<button type="button" class="cp-card" data-sis="' + s.id + '"><b>' + s.nome + '</b><span>' + s.sub + '</span></button>').join("") + '</div></div></div>';
      document.body.appendChild(el);
      el.addEventListener("click", e => {
        const b = e.target.closest("button"); if (!b) return;
        if (b.dataset.a === "fechar") fechar();
        else if (b.dataset.sis){ el.hidden = true; sistemas.find(s => s.id === b.dataset.sis).assistente.abrir(); }
      });
      el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
    }
    el.hidden = false; document.body.classList.add("cp-aberto"); el.querySelector(".cp-corpo").focus();
  }
  return {abrir};
};
