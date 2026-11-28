// Gera PDFs de exemplo no Brave: NODE_PATH=<node_modules com puppeteer-core> node pdf-amostra.js <pasta de saída> dnd,op,cheia,opcheia
const pp=require("puppeteer-core"),fs=require("fs");
(async()=>{const S=process.argv[2];const b=await pp.launch({executablePath:"/usr/bin/brave-browser"});
const p=await b.newPage();const errs=[];p.on("pageerror",e=>errs.push(e.message));p.on("console",m=>{if(m.type()==="error")errs.push(m.text())});
await p.goto("file://"+encodeURI("/home/ded/Programação/Escudo do mestre/escudo/index.html")+"#fichas");
for(const k of (process.argv[3]||"dnd,op").split(",")){
const out=await p.evaluate(async k=>{
 const set=(key,v)=>{const e=document.querySelector('#sheet [data-k="'+key+'"]');if(!e)return;e.value=v;e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));};
 document.getElementById("ch-new").click();
 const isop=/op/.test(k);set("ed",isop?"op":"2024");set("name",isop?"Agente Teste":"Morgana");set("cls",isop?"Ocultista":"Bruxo");
 if(!isop){set("lvl","5");set("species","Elfo");set("bg","Andarilho");set("align","Neutro");set("player","Teste");set("base.car","17");set("base.des","14");set("equip","Arco Curto\n20 flechas\n2 Adagas\nFoco Arcano (cristal)");set("langs","Comum, Élfico, Celestial. Armaduras leves, armas simples.");set("spells.0","Raio Místico\nIlusão Menor");set("spells.1","Armadura de Agathys\nDanação");}else set("nex","40");
 if(/cheia/.test(k))for(const f of ["feats","poderes","lore","equip","spells.1"])set(f,Array.from({length:50},(_,i)=>"- Habilidade "+i+": texto comprido com acentuação e ação.").join("\n"));
 const D=JSON.parse(localStorage.getItem("escudo-fichas-v1"));const c=D.chars.find(c=>c.id===D.cur);
 if(!isop)c.attacks=[{n:"Raio Místico",ab:"for",prof:true,dice:"1d10 energético",mag:0},{n:"Arco Curto",ab:"des",prof:true,dice:"1d6 perfurante",mag:0}];
 const bytes=await ESCUDO.pdfFicha.monta(c);let s="";for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);},k);
fs.writeFileSync(S+"/ed_"+k+".pdf",Buffer.from(out,"base64"));console.log(k,fs.statSync(S+"/ed_"+k+".pdf").size)}
console.log("erros:",errs.length?errs:"nenhum");await b.close()})();
