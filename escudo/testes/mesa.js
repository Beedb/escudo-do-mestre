// Aba Mesa: tokens das fichas e do combate, régua em metros, névoa, cenas, ocultar e salvar.
const {JSDOM}=require("jsdom");
const html=require("./carregar")(process.argv[2]);const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://x/#mesa",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));w.console.error=m=>errs.push(String(m));}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s);
let ok=0,falhas=[];const ver=(n,c)=>c?ok++:falhas.push(n);
const clica=s=>{const b=q(s);if(!b){falhas.push("sem "+s);return;}b.click();};
setTimeout(()=>{
  const M=w.ESCUDO.mesa;
  ver("aba Mesa",[...d.querySelectorAll(".tabs a")].some(a=>a.getAttribute("href")==="#mesa")&&!q("#view-mesa").hidden);
  ver("painel de tokens",/Personagens \(Fichas\)/.test(q("#ms-painel").textContent));
  // ficha
  w.location.hash="#fichas";
  const setv=(k,v)=>{const e=q('[data-k="'+k+'"]');e.value=v;e.dispatchEvent(new w.Event("change",{bubbles:true}));};
  setv("name","Aria");setv("ed","2024");setv("cls","Guerreiro");setv("lvl","3");
  w.location.hash="#mesa";
  setTimeout(()=>{
    const id=w.ESCUDO.fichasVTT.lista()[0].id;
    // painel refeito ao mudar de aba
    clica('[data-aba="tok"]');
    clica('[data-pf="'+id+'"]');
    const s=M.cena(), t=s.tokens.find(x=>x.ficha===id);
    ver("token da ficha",!!t&&M.info(t).n==="Aria"&&M.info(t).max>0);
    ver("PV da ficha guardado para a tela dos jogadores",t&&t.vis&&t.vis.max===M.info(t).max);
    // combate
    w.localStorage.setItem("vigilia-inimigos-v2",JSON.stringify({list:[{id:"m1",name:"Goblin",ac:15,max:7,hp:3,cond:["Caído"]}],pcs:[{id:"p1",name:"Aria",pc:true}],seq:["p1","m1"],cur:"m1",log:[],custom:[],round:1}));
  setTimeout(()=>{ w.ESCUDO.mesaConfere();
    clica('[data-a="todosmon"]');
    const g=s.tokens.find(x=>x.mon==="m1");
    ver("token do combate oculto com PV de lá",g&&g.hid&&M.info(g).hp===3);
    // régua: 4 quadrados na diagonal = 6 m
    const c=s.cell, dm=M.distancia({x:c*.5,y:c*.5},{x:c*4.5,y:c*4.5});
    ver("régua conta diagonal como no livro",dm.n===4&&dm.m===6);
    // tirar oculto pelo botão da lista
    clica('[data-ver="'+g.id+'"]');ver("mostrar aos jogadores",!g.hid);
    // névoa
    clica('[data-aba="nev"]');clica('[data-a="revtudo"]');
    ver("revelar tudo",s.rev.length===Math.ceil(s.cols)*Math.ceil(s.rows));
    clica('[data-a="cobretudo"]');ver("cobrir tudo",s.rev.length===0);
    // cena nova e volta
    const n0=M.estado().cenas.length;clica('[data-a="novacena"]');
    ver("cena nova",M.estado().cenas.length===n0+1&&M.cena().tokens.length===0);
    const sel=q("#ms-cena");sel.value=s.id;sel.dispatchEvent(new w.Event("change",{bubbles:true}));
    ver("trocar de cena",M.cena()===s||M.cena().id===s.id);
    // salvo no navegador
    const salvo=JSON.parse(w.localStorage.getItem("escudo-mesa-v1"));
    ver("salvo",salvo.cenas.length===n0+1&&salvo.cenas.find(x=>x.id===s.id).tokens.length===2);
    console.log("mesa: "+ok+" ok, "+falhas.length+" falhas"+(falhas.length?" → "+falhas.join(" | "):""));
    console.log("erros:",errs.length?errs:"nenhum");
    process.exit(0);
  },600);
  },300);
},300);
