const {JSDOM}=require("jsdom");const fs=require("fs");const errs=[];
const dom=new JSDOM(require("./carregar")(process.argv[2]),{runScripts:"dangerously",url:"http://x/#fichas",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));if(!w.crypto||!w.crypto.getRandomValues)Object.defineProperty(w,"crypto",{value:require("crypto").webcrypto});}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s),o=id=>(q('[data-out="'+id+'"]')||{}).textContent;
const setv=(k,v)=>{const e=q('select[data-k="'+k+'"]')||q('[data-k="'+k+'"]');if(!e)throw new Error("sem campo "+k);e.value=v;e.dispatchEvent(new w.Event("change",{bubbles:true}));};
const confere=(n,tem,quer)=>{if(String(tem)!==String(quer)){errs.push(n+": veio "+tem+", esperado "+quer);}console.log(n+":",tem);};
setv("ed","t20");
setv("name","Caveiro");setv("race","Osteon");setv("tpick.0","des");setv("tpick.1","int");setv("tpick.2","car");
setv("cls","Arcanista");setv("caminho","Mago");setv("tat.con","2");setv("tat.int","4");setv("tat.car","1");
for(const k of ["acro","conh","dipl","enga","nobr"]) q('[data-tsk="'+k+'"]').click();
// ficha pronta de 1º nível (Caveiro, do kit introdutório)
confere("PV",o("tpvnow"),"9 / 9");confere("PM",o("tpmnow"),"11 / 11");confere("Defesa",o("tdef"),11);confere("CD",o("tcd"),15);
confere("Misticismo",o("tsk-mist"),"+7");confere("Conhecimento",o("tsk-conh"),"+7");confere("Acrobacia",o("tsk-acro"),"+3");confere("Fortitude",o("tsk-fort"),"+1");confere("Vontade",o("tsk-vont"),"+2");confere("Diplomacia",o("tsk-dipl"),"+4");
setv("lvl","2");confere("PV nível 2",o("tpvnow"),"12 / 12");confere("PM nível 2",o("tpmnow"),"17 / 17");
setv("poderes","Vitalidade\nEsquiva");confere("PV com Vitalidade",o("tpvnow"),"14 / 14");confere("Defesa com Esquiva",o("tdef"),13);
setv("poderes","");setv("tarmor","Brunea");confere("Defesa com Brunea",o("tdef"),15);confere("Deslocamento pesado",o("tdes"),"6 m");confere("Acrobacia com Brunea",o("tsk-acro"),"+2");setv("tarmor","");
setv("race","Anão");setv("cls","Guerreiro");setv("lvl","7");confere("Deslocamento anão",o("tdes"),"6 m");
q("#pick-twpn").value="Machado de batalha";q('[data-act=taddwpn]').click();console.log("ataque:",o("tatk-0"),o("tdmg-0"),"| esp",o("tesp"));
q('[data-out="tatk-0"]').click();q('[data-out="tsk-luta"]').click();
q("#amt-tpv").value="10";q('[data-act=tpool][data-pool=pv][data-m=dmg]').click();console.log("depois do dano:",o("tpvnow"));
// ida e volta pelo Markdown e pelo modelo
const MDtxt=(()=>{let t="";w.navigator.clipboard={writeText:s=>{t=s;return Promise.resolve();}};Object.defineProperty(w.navigator,"clipboard",{value:{writeText:s=>{t=s;return Promise.resolve();}},configurable:true});q("#ch-md").click();return ()=>t;})();
setTimeout(()=>{const md=MDtxt();const antes=[o("tpvnow"),o("tpmnow"),o("tdef"),o("tsk-luta")].join(" ");
 q("#ch-imp-text")&&0;const M=w.ESCUDO;console.log("md:",md.split("\n").length,"linhas");
 const inp=q("#ch-md-file");Object.defineProperty(inp,"files",{value:[{text:()=>Promise.resolve(md)}],configurable:true});inp.dispatchEvent(new w.Event("change"));
 setTimeout(()=>{confere("importado",[o("tpvnow"),o("tpmnow"),o("tdef"),o("tsk-luta")].join(" "),antes);
  setv("ed","2024");console.log("volta D&D: CA",o("ac"));setv("ed","t20");
  console.log("lista:",q("#ch-list").textContent.slice(0,80));console.log("erros:",errs.length?errs:"nenhum");},60);},60);
