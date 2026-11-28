// Apagar encontros salvos: um por um (da sessão e seus), todos de uma vez e trazer de volta os da sessão.
const {JSDOM}=require("jsdom");
const html=require("./carregar")(process.argv[2]);const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://x/#combate",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));w.console.error=m=>{if(!/Not implemented/.test(String(m)))errs.push(String(m));};}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
let ok=0,falhas=[];const ver=(n,c)=>c?ok++:falhas.push(n);
const clica=s=>{const b=q(s);if(!b){falhas.push("sem "+s);return;}b.click();};
const salvos=()=>JSON.parse(w.localStorage.getItem("vigilia-inimigos-v2"));
setTimeout(()=>{
  const sess=qa('#enc [data-enc^="s"]').length;
  ver("há encontros da sessão",sess>0);
  ver("os da sessão têm ×",qa('#enc [data-askdel^="s"]').length===sess);
  // salva dois
  for(const n of ["Emboscada","Ponte"]){q("#e-name").value=n;const nm=q("#rows [data-f=name]");nm.value="Goblin Combatente";nm.dispatchEvent(new w.Event("change",{bubbles:true}));clica("#btn-save");}
  ver("dois salvos",salvos().custom.length===2);
  // apaga um seu
  clica('[data-askdel="c0"]');clica('[data-delenc="c0"]');
  ver("apagou um seu",salvos().custom.length===1&&salvos().custom[0].label==="Ponte");
  // apaga um da sessão
  clica('[data-askdel="s0"]');clica('[data-delenc="s0"]');
  ver("apagou um da sessão",qa('#enc [data-enc^="s"]').length===sess-1&&salvos().encOff.length===1);
  ver("botão trazer de volta",/Trazer de volta os da sessão \(1\)/.test(q("#enc").textContent));
  // apagar todos: pede confirmação, "Não" cancela
  clica('[data-askdel="all"]');ver("pede confirmação",!!q("[data-delall]"));
  clica('#enc .enc-x [data-askdel=""]');ver("não cancela",!q("[data-delall]")&&salvos().custom.length===1);
  clica('[data-askdel="all"]');clica("[data-delall]");
  ver("apagou todos",salvos().custom.length===0&&!q("#enc [data-enc]")&&/Nenhum encontro salvo/.test(q("#enc").textContent));
  clica("[data-encvolta]");ver("os da sessão voltam",qa('#enc [data-enc^="s"]').length===sess);
  console.log("encontros: "+ok+" ok, "+falhas.length+" falhas"+(falhas.length?" → "+falhas.join(" | "):""));
  console.log("erros:",errs.length?errs:"nenhum");process.exit(0);
},80);
