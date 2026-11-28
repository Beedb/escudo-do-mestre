// importar Markdown: modelos e ida e volta com o "Copiar para o Obsidian"
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path");const errs=[];
const dom=new JSDOM(require("./carregar")(process.argv[2]).replace(/<script src=[^>]+><\/script>/g,""),{runScripts:"dangerously",url:"http://x/#fichas",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));Object.defineProperty(w,"crypto",{value:require("crypto").webcrypto});}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s),ok=(c,m)=>{if(!c)errs.push("falhou: "+m)};
const v=k=>q('[data-k="'+k+'"]')?.value, out=i=>q('[data-out="'+i+'"]')?.textContent;
const MD=w.ESCUDO.fichaMD({blank:()=>({}),WPN:{},addWeapon(){}});
let copied="";Object.defineProperty(w.navigator,"clipboard",{value:{writeText:async t=>{copied=t}}});
const imp=t=>{q("#ch-imp").click();q("#ch-imp-text").value=t;q("#ch-imp-ok").click()};
const exp=async()=>{q("#ch-md").click();await new Promise(r=>setTimeout(r,20));return copied};
(async()=>{
for(const ed of ["2024","2014","op"]){
  const n=d.querySelectorAll("#ch-list .item").length; imp(MD.template(ed));
  ok(d.querySelectorAll("#ch-list .item").length===n+1,"modelo "+ed+": "+q("#ch-toast").textContent);
  ok(v("ed")===ed,"sistema "+ed);
  const a=await exp(); imp(a); const b=await exp();
  ok(a===b,"ida e volta "+ed+"\n"+a.split("\n").filter(l=>!b.split("\n").includes(l)).join("\n"));
  if(process.argv[3]) fs.writeFileSync(path.join(process.argv[3],"Modelo de ficha - "+(ed==="op"?"Ordem Paranormal":ed==="2014"?"DnD 5.0":"DnD 5.5")+".md"),MD.template(ed));
}
imp(MD.template("2024").replace("classe: Guerreiro","classe: Mago (Evocador)").replace("nivel: 1","nivel: 3").replace("**Truques:** ","**Truques:** Luz, Mãos Mágicas").replace("**1º círculo:** ","**1º círculo:** Sono"));
ok(v("cls")==="Mago"&&v("sub")==="Evocador"&&v("lvl")==="3","classe");ok(v("base.for")==="15"&&v("coins.po")==="10","atributos e moedas");
ok(v("spells.0")==="Luz\nMãos Mágicas"&&v("spells.1")==="Sono","magias "+v("spells.0"));ok(v("attacks.0.n")==="Espada Longa"&&/1d8/.test(v("attacks.0.dice")),"ataque");
const a=await exp();imp(a);const b=await exp();ok(a===b,"ida e volta preenchida\n--- antes\n"+a.split("\n").filter(l=>!b.split("\n").includes(l)).join("\n")+"\n--- depois\n"+b.split("\n").filter(l=>!a.split("\n").includes(l)).join("\n"));
const n=d.querySelectorAll("#ch-list .item").length;imp("# só uma nota\n\ntexto");ok(d.querySelectorAll("#ch-list .item").length===n,"nota comum não vira ficha");
console.log("erros:",errs.length?errs:"nenhum");
})();
