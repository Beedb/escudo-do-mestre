// Casca nova: barra lateral, painel, busca global, campanhas, biblioteca, monstros e NPCs, inventário, grimório e resumo do combate.
const {JSDOM}=require("jsdom");
const html=require("./carregar")(process.argv[2]);const errs=[];
const dom=new JSDOM(html,{runScripts:"dangerously",pretendToBeVisual:true,url:"http://x/",beforeParse(w){w.addEventListener("error",e=>errs.push(e.message));w.console.error=m=>{if(!/Not implemented/.test(String(m)))errs.push(String(m));};}});
const w=dom.window,d=w.document,q=s=>d.querySelector(s),qa=s=>[...d.querySelectorAll(s)];
let ok=0,falhas=[];const ver=(n,c)=>c?ok++:falhas.push(n);
const fire=(e,t)=>e.dispatchEvent(new w.Event(t,{bubbles:true}));
const vai=h=>{w.location.hash=h;};
const passo=(f,ms)=>new Promise(r=>setTimeout(()=>{try{f();}catch(e){falhas.push("exceção: "+e.message);}r();},ms||40));
(async()=>{
  await passo(()=>{
    ver("abre no painel",!q("#view-inicio").hidden&&q("#view-combate").hidden);
    ver("barra lateral com grupos",qa(".side-nav .sn-h").map(x=>x.textContent).join(",")==="Início,Jogador,Mestre,Geral");
    ["#fichas","#inventario","#grimorio","#campanhas","#combate","#encontros","#criaturas","#itens","#notas","#mesa","#biblioteca","#config"].forEach(h=>ver("link "+h,!!q('.side-nav a[href="'+h+'"]')));
    ver("três módulos",qa(".dmod h2").map(x=>x.textContent).join(",")==="Jogador,Mestre,Biblioteca");
    ver("mapa no banner",!!q(".dash-ban svg.dash-mapa"));
    ver("primeiros passos para quem é novo",!!q(".dash-guia"));
    ver("ações rápidas",qa("#fab-m [data-fa]").length===7&&qa(".dash-acoes [data-dq]").length===7);
  });
  // biblioteca
  vai("#biblioteca");
  await passo(()=>{
    ver("biblioteca aberta",!q("#view-biblioteca").hidden&&qa(".bib-cats [data-cat]").filter(b=>!b.hidden).length===13);
    const B=w.ESCUDO.biblioteca;ver("biblioteca tem verbetes",B.total()>1000);
    clica('[data-cat="magias"]');const s=q("#bib-q");s.value="bola de fogo";fire(s,"input");
    const it=qa(".bib-it").find(b=>/Bola de Fogo/.test(b.textContent)&&/5\.5/.test(b.textContent));ver("busca de magia",!!it);
    if(it){it.click();ver("verbete com metadados",/Tempo de conjuração/.test(q("#bib-ver").textContent)&&/Livro oficial/.test(q("#bib-ver").textContent));
      clica("#bib-fav");ver("favorito",JSON.parse(w.localStorage.getItem("escudo-bib-fav")).length===1);
      clica("#bib-cmp");}
    s.value="";fire(s,"input");clica('[data-cat="condicoes"]');const ed=q("#bib-ed");ed.value="2014";fire(ed,"change");
    ver("condições 2014",qa(".bib-it").length===15);
    const ag=qa(".bib-it").find(b=>/Agarrado/.test(b.textContent));ag&&ag.click();clica("#bib-cmp");
    ver("comparar dois",qa(".bib-2 .bib-v").length===2);
    clica("#bib-cmp-x");ed.value="";fire(ed,"change");
    clica("#bib-novo");q("#bf-n").value="Regra da casa: crítico";q("#bf-txt").value="Crítico. Dano máximo no dado extra.";q("#bf-cat").value="regras";fire(q("#bib-form"),"submit");
    ver("conteúdo próprio",/Seu conteúdo/.test(q("#bib-ver").textContent));
    ver("busca global acha biblioteca e telas",w.ESCUDO.buscaGlobal("agarr").some(x=>x.g==="Biblioteca")&&w.ESCUDO.buscaGlobal("grimór").some(x=>x.g==="Telas"));
  });
  // criaturas -> combate
  vai("#criaturas");
  await passo(()=>{
    clica("#cr-nova");const n=q('[data-cr-k="n"]');n.value="Cultista do Dragão";fire(n,"input");
    const r=q('[data-cr-k="res"]');r.value="fogo";fire(r,"input");
    const sg=q('[data-cr-k="seg"]');sg.value="É o irmão do rei";fire(sg,"input");
    ver("bloco mostra segredo ao mestre",/irmão do rei/.test(q("#cr-bloco").textContent));
    const jog=q('[name="cr-vis"][value="jog"]');jog.checked=true;fire(jog,"change");
    ver("visão dos jogadores esconde segredo",!/irmão do rei/.test(q("#cr-bloco").textContent));
    q("#cr-qtd").value="2";clica("#cr-luta");
  });
  vai("#combate");
  await passo(()=>{
    ver("criaturas no combate com defesas",qa("#rows-body .defs").length===2&&/Resiste:/.test(q("#rows-body").textContent));
    const nm=q("#rows [data-f=name]");nm.value="Goblin Combatente";fire(nm,"change");
    ver("montador preenche CA e PV",+q("#rows [data-f=hp]").value>0&&/dificuldade/.test(q("#e-diff").textContent));
    const id=w.ESCUDO.combate.estado().list[0].id;q("#amt-"+id).value="99";clica('[data-dmg="'+id+'"]');
    clica("#btn-clear");clica("#clear-yes");
    ver("resumo ao encerrar",!q("#resumo").hidden&&/Derrotados/.test(q("#resumo").textContent));
    clica("#resumo-nota");ver("resumo vira nota",w.ESCUDO.notas.lista().some(n=>/^Combate /.test(n.title)&&/#combate/.test(n.body)));
  });
  // ficha: inventário, grimório, campanha e arquivar
  vai("#fichas");
  await passo(()=>{
    const k=(n,v)=>{const e=q('[data-k="'+n+'"]');e.value=v;fire(e,"input");fire(e,"change");};
    k("name","Lia");k("ed","2024");k("cls","Mago");k("lvl","5");k("base.for","10");
    ver("inventário na ficha",!!q(".cs-inv"));
    q("#bag-n").value="Couro Batido";clica('[data-act="bagadd"]');q("#bag-n").value="Adaga";q("#bag-q").value="2";clica('[data-act="bagadd"]');
    const ca0=q('[data-out="ac"]')?.textContent;
    for(let i=0;i<2;i++){const e=qa('.cs-inv [data-k$=".eq"]').find(x=>!x.checked);if(e){e.checked=true;fire(e,"input");}}
    ver("armadura equipada muda a CA",q('[data-out="ac"]')?.textContent!==ca0);
    ver("arma equipada vira ataque",qa('[data-k^="attacks."][data-k$=".n"]').some(e=>e.value==="Adaga"));
    ver("peso somado",/Carga <b>7,5/.test(q(".inv-peso").innerHTML));
    k("spells.0","Raio de Fogo");k("spells.3","Bola de Fogo, Voo");
    ver("grimório",/Grimório \(3\)/.test(q(".grim summary").textContent));
    const p=q('.grim [data-act="spprep"][data-n="Voo"]');p.click();
    const cast=qa(".grim li").find(li=>/Voo/.test(li.textContent)).querySelector('[data-act="spcast"]');cast.click();
    ver("conjurar gasta espaço e marca concentração",/Concentrando em/.test(q(".grim").textContent)&&q('[data-slot="3|1"]').checked);
    const so=q('.grim [data-gf="prep"]');so.checked=true;fire(so,"change");
    ver("filtro de preparadas",qa(".grim li").filter(li=>/Bola de Fogo/.test(li.textContent)).length===0&&qa(".grim li").some(li=>/Voo/.test(li.textContent)));
    ver("inventário no texto do PDF",/Adaga/.test(w.ESCUDO.equipTexto(w.JSON.parse(w.localStorage.getItem("escudo-fichas-v1")).chars.find(c=>c.name==="Lia"))));
    const cs=q("#ch-camp");cs.value="padrao";fire(cs,"change");
    ver("ficha ligada à campanha",w.ESCUDO.fichasVTT.lista().find(c=>c.n==="Lia").camp==="padrao");
    clica("#ch-new");qa("#ch-list [data-ch]").find(b=>/Lia/.test(b.textContent)).click();clica("#ch-arq");ver("arquivar tira da lista",!qa("#ch-list [data-ch]").some(b=>/Lia/.test(b.textContent)));
    const va=q("#ch-varq");va.checked=true;fire(va,"change");ver("arquivadas aparecem",qa("#ch-list [data-ch]").some(b=>/Lia/.test(b.textContent)));
  });
  // campanhas
  vai("#campanhas");
  await passo(()=>{
    ver("campanha padrão",qa("#view-campanhas [data-cp]").length===1&&/Lia/.test(q("#view-campanhas").textContent));
    q("#cp-bau-n").value="Corda de 15 m";fire(q("#cp-bau"),"submit");
    ver("baú do grupo",w.ESCUDO.bau.lista("padrao").some(x=>/Corda/.test(x.n)));
    const nm=q("#cp-name");nm.value="A Maldição de Ysolde";fire(nm,"input");
    ver("nome no topo",q("#tb-camp").selectedOptions[0].textContent==="A Maldição de Ysolde");
    clica("#cp-nova");ver("nova campanha",w.ESCUDO.campanha.lista().length===2);
    const nova=w.ESCUDO.campanha.lista()[1].id;ver("chave por campanha",w.ESCUDO.campanha.chaveDe("escudo-notas-v1",nova)==="escudo-notas-v1@"+nova&&w.ESCUDO.campanha.chave("escudo-notas-v1")==="escudo-notas-v1");
  });
  vai("#config");
  await passo(()=>{
    const n=q("#cfg-nome");n.value="Ded";fire(n,"input");
    const t=q('[name="cfg-tema"][value="claro"]');t.checked=true;fire(t,"change");
    ver("tema claro",d.documentElement.getAttribute("data-theme")==="light");
    ver("backup",!!q("#cfg-bk"));
  });
  vai("#inicio");
  await passo(()=>{
    ver("saudação com o nome",/, Ded/.test(q(".dash-oi h1").textContent));
    ver("atividade recente",qa(".dash-atv [data-atv]").length>=3);
    vai("#inventario");
  });
  await passo(()=>{ ver("atalho #inventario abre a ficha",!q("#view-fichas").hidden&&q('.side-nav a[href="#inventario"]').getAttribute("aria-current")==="page"); },120);
  console.log("painel: "+ok+" ok, "+falhas.length+" falhas"+(falhas.length?" → "+falhas.join(" | "):""));
  console.log("erros:",errs.length?errs:"nenhum");
  process.exit(0);
})();
function clica(s){const b=q(s);if(!b){falhas.push("sem "+s);return;}b.click();}
