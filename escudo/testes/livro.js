// Textos do Livro do Jogador na ficha: traços da espécie/raça, características com texto, talentos, idiomas automáticos e rolagem de magia.
const {JSDOM}=require("jsdom");
const html=require("./carregar")(process.argv[2]);const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",url:"http://x/#fichas",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));w.console.error=m=>errs.push(String(m));w.crypto.getRandomValues=a=>{a[0]=3;return a;};}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s);
const setv=(k,v)=>{const e=q('[data-k="'+k+'"]');e.value=v;e.dispatchEvent(new w.Event("change",{bubbles:true}));};
if(!w.ESCUDO.data.livro){console.log("livro: sem data/livro.js (gere com ferramentas/livros/gerar.py), pulado");console.log("erros:",errs.length?errs:"nenhum");process.exit(0);}
let ok=0,falhas=[];const ver=(n,c)=>c?ok++:falhas.push(n);
const ft=()=>q(".cs-ft").textContent, langs=()=>q('[data-k="langs"]').value;

setv("ed","2024");setv("cls","Mago");setv("lvl","5");setv("species","Elfo");setv("subrace","Drow");
ver("traço do Elfo com texto",/Transe/.test(ft())&&/Linhagem Élfica/.test(ft())&&q(".cs-ft details.lt .ltx"));
ver("linhagem Drow",/Fogo das Fadas/.test(ft()));
ver("característica do Mago com texto",/Recuperação Arcana/.test(ft())&&[...d.querySelectorAll(".cs-ft details.lt")].some(x=>/Recuperação Arcana/.test(x.textContent)&&x.querySelector(".ltx").textContent.length>80));
ver("idiomas 2024",langs()==="Comum e mais 2 à escolha");
setv("bg","Sábio");ver("talento de origem",/Iniciado em Magia/.test(ft()));

// magias: ataque, salvaguarda, cura, aumento por círculo e truque por nível
setv("spells.0","Raio de Fogo, Prestidigitação Arcana");setv("spells.3","Bola de Fogo");
const rol=q(".sproll");ver("painel de magia",rol&&/Bola de Fogo/.test(rol.textContent)&&/Raio de Fogo/.test(rol.textContent));
const log=()=>w.Dados.pool?JSON.stringify(w.Dados.pool):"";
const btn=n=>[...d.querySelectorAll(".sproll li")].find(li=>li.textContent.includes(n)).querySelector('[data-act="sproll"]');
const antes=d.querySelectorAll("#dz-log li, .dz-log li").length;
btn("Raio de Fogo").click();btn("Bola de Fogo").click();
const s=q('.sproll select[data-spc]');s.value="5";btn("Bola de Fogo").click();
const txt=d.body.textContent;
ver("truque nível 5 rola 2d10",/2d10/.test(txt));
ver("bola de fogo 8d6 e 10d6 no 5º",/8d6/.test(txt)&&/10d6/.test(txt));
ver("CD na salvaguarda",/CD 1[0-9] Destreza/.test(txt));

// 5.0: raça, sub-raça, subclasse com texto e idiomas da raça e da classe
setv("ed","2014");setv("cls","Ladino");setv("lvl","3");setv("species","Anão");setv("subrace","Anão da Colina");setv("sub","Ladrão");
ver("traços do Anão 2014",/Resiliência Anã/.test(ft())&&/Tenacidade Anã/.test(ft()));
ver("subclasse 2014 com texto",/Mãos Rápidas/.test(ft()));
ver("idiomas 2014",langs()==="Comum, Anão, Gíria dos Ladrões");
setv("langs","Comum, Anão, Élfico");setv("species","Elfo");ver("idioma escrito à mão fica",langs()==="Comum, Anão, Élfico");

console.log("livro: "+ok+" ok, "+falhas.length+" falhas"+(falhas.length?" → "+falhas.join(" | "):""));
console.log("erros:",errs.length?errs:"nenhum");
