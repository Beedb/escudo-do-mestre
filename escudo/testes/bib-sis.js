// Biblioteca por sistema: D&D 5.5/5.0, Guia de Xyleff, Guia do Satomi, Ordem Paranormal e Tormenta20.
const {JSDOM}=require("jsdom");
const html=require("./carregar")(process.argv[2]);const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://x/#biblioteca",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));w.console.error=m=>{if(!/Not implemented/.test(String(m)))errs.push(String(m));};}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
let ok=0,falhas=[];const ver=(n,c)=>c?ok++:falhas.push(n);
const fire=(e,t)=>e.dispatchEvent(new w.Event(t,{bubbles:true}));
const clica=s=>{const b=q(s);if(!b){falhas.push("sem "+s);return;}b.click();};
const sis=v=>{const s=q("#bib-ed");s.value=v;fire(s,"change");};
const cat=c=>clica('.bib-cats [data-cat="'+c+'"]');
const busca=t=>{const s=q("#bib-q");s.value=t;fire(s,"input");};
const itens=()=>qa(".bib-it");
const abre=re=>{const b=itens().find(x=>re.test(x.textContent));if(b)b.click();return !!b;};
setTimeout(()=>{
  const ops=qa("#bib-ed option").map(o=>o.value).join(",");
  ver("sistemas no filtro ("+ops+")",ops===",2024,2014,xyleff,satomi,op,t20,casa");
  ver("sem link separado do guia na barra",!q('.side-nav a[href="#guia"]'));
  // Xyleff
  sis("xyleff");
  ver("aviso das ferramentas do guia",!q("#bib-guia").hidden);
  cat("classes");ver("classes do Xyleff",abre(/Lutador/));
  ver("classe com características",/Fundamentos Marciais/.test(q("#bib-ver").textContent)&&/Conteúdo de fãs/.test(q("#bib-ver").textContent));
  cat("regras");busca("guia:");ver("capítulos do guia",itens().filter(b=>/Guia:/.test(b.textContent)).length===9);
  abre(/Guia: Herbalismo/);ver("texto do capítulo",/pág\. 148/.test(q("#bib-ver").textContent));
  busca("");cat("combate");ver("tabela de crítico brutal",abre(/Crítico brutal: Concussão/)&&!!q("#bib-ver table"));
  cat("especies");ver("raças do Xyleff",itens().some(b=>/Geminar/.test(b.textContent))&&!itens().some(b=>/Kitsune/.test(b.textContent)));
  // Satomi
  sis("satomi");ver("Satomi só com raças",qa(".bib-cats [data-cat]").filter(b=>b.dataset.cat&&!b.hidden).map(b=>b.dataset.cat).join()==="especies");
  cat("especies");ver("raça do Satomi",abre(/Kitsune/)&&/Satomi/.test(q("#bib-ver").textContent));
  // Ordem Paranormal
  sis("op");
  const rot=qa(".bib-cats [data-cat]").filter(b=>!b.hidden).map(b=>b.textContent).join(",");
  ver("abas no vocabulário de Ordem ("+rot+")",/Trilhas/.test(rot)&&/Origens/.test(rot)&&/Rituais/.test(rot)&&/Ameaças/.test(rot)&&!/Espécies/.test(rot));
  cat("magias");const lv=q("#bib-lv");ver("rituais por círculo",qa("#bib-lv option").length===5);lv.value="4";fire(lv,"change");
  ver("só rituais de 4º",itens().length>0&&itens().every(b=>/4º círculo/.test(b.textContent)));
  lv.value="";fire(lv,"change");
  cat("classes");ver("classe de Ordem",abre(/Ocultista/)&&/Sanidade/.test(q("#bib-ver").textContent));
  cat("monstros");ver("ameaças com VD",abre(/Bandido/)&&/Valor de desafio/.test(q("#bib-ver").textContent));
  clica("[data-bib-luta]");ver("ameaça vai pro combate",w.ESCUDO.combate.estado().list.some(c=>c.name==="Bandido"));
  cat("talentos");ver("poderes de classe e paranormais",itens().some(b=>/Poder de Combatente/.test(b.textContent))&&itens().some(b=>/Poder paranormal/.test(b.textContent)));
  // Tormenta20
  sis("t20");cat("especies");ver("raças de T20",abre(/Anão/)&&/Constituição \+2/.test(q("#bib-ver").textContent));
  cat("classes");ver("classes de T20",abre(/Arcanista/)&&/Pontos de mana/.test(q("#bib-ver").textContent));
  // D&D continua separado
  sis("2024");cat("classes");ver("D&D 5.5 sem classes de fãs",!itens().some(b=>/Lutador|Ocultista|Arcanista/.test(b.textContent)));
  sis("");busca("lutador");ver("todos os sistemas juntos",itens().some(b=>/Xyl/.test(b.textContent)));
  ver("busca global acha Ordem",w.ESCUDO.buscaGlobal("ocultista").some(x=>x.g==="Biblioteca"));
  console.log("bib-sis: "+ok+" ok, "+falhas.length+" falhas"+(falhas.length?" → "+falhas.join(" | "):""));
  console.log("erros:",errs.length?errs:"nenhum");process.exit(0);
},80);
