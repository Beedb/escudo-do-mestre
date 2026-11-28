/* "Criar personagem" de Tormenta20 (Livro Básico, Jogo do Ano): atributos, raça, classe, origem, perícias, divindade, equipamento.
   Chamado por fichas.js, que passa as funções dele. No fim sai uma ficha comum, editável. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.criarPersonagemT20 = function(F){
  const {esc, sg, blank, T20, adicionar} = F;
  const {TSK, RACAS, CLASSES, ORIGENS, DEUSES, ARMADURAS, ESCUDOS, ARMAS} = ESCUDO.data.t20;
  const SKN = Object.fromEntries(TSK.map(s => [s[0], s[1]]));
  const TA = ["for","des","con","int","sab","car"], TAN = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
  const CUSTO = {"-1":-1, 0:0, 1:1, 2:2, 3:4, 4:7};
  const DINHEIRO = [0,0,300,600,1000,2000,3000,5000,7000,10000,13000,19000,27000,36000,49000,66000,88000,110000,150000,200000,260000];  // tabela 3-1
  const ITENS = {"Acólito":"Símbolo sagrado, traje de sacerdote","Amigo dos Animais":"Cão de caça, cavalo, pônei ou trobo","Amnésico":"Itens aprovados pelo mestre (até T$ 500)","Aristocrata":"Joia de família (T$ 300), traje da corte",
    "Artesão":"Instrumentos de ofício, um item fabricável de até T$ 50","Artista":"Estojo de disfarces ou instrumento musical","Assistente de Laboratório":"Instrumentos de ofício (alquimista)","Batedor":"Barraca, equipamento de viagem, uma arma de ataque à distância",
    "Capanga":"Tatuagem ou adereço da gangue (+1 Intimidação), uma arma simples corpo a corpo","Charlatão":"Estojo de disfarces, joia falsificada","Circense":"Três bolas de malabarismo (+1 Atuação)","Criminoso":"Estojo de disfarces ou gazua",
    "Curandeiro":"Bálsamo restaurador x2, maleta de medicamentos","Eremita":"Barraca, equipamento de viagem","Escravo":"Algemas, ferramenta pesada (como maça)","Estudioso":"Coleção de livros (+1 em uma perícia de estudo)",
    "Fazendeiro":"Carroça, ferramenta agrícola (como lança), 10 rações de viagem, um animal não combativo","Forasteiro":"Equipamento de viagem, instrumento musical exótico, traje estrangeiro","Gladiador":"Uma arma marcial ou exótica, um item de um admirador",
    "Guarda":"Apito, insígnia da milícia, uma arma marcial","Herdeiro":"Um símbolo de sua herança","Herói Camponês":"Instrumentos de ofício ou uma arma simples, traje de plebeu","Marujo":"T$ 2d6 (último salário), corda",
    "Mateiro":"Arco curto, barraca, equipamento de viagem, 20 flechas","Membro de Guilda":"Gazua ou instrumentos de ofício","Mercador":"Carroça, trobo, mercadorias (T$ 100)","Minerador":"Gemas (T$ 100), picareta","Nômade":"Bordão, equipamento de viagem",
    "Pivete":"Gazua, traje de plebeu, um animal urbano","Refugiado":"Um item estrangeiro de até T$ 100","Seguidor":"Um item recebido do mestre (até T$ 100)","Selvagem":"Uma arma simples, um pequeno animal de estimação",
    "Soldado":"Uma arma marcial, uniforme militar, insígnia","Taverneiro":"Rolo de macarrão ou martelo de carne (como clava), panela, avental, caneca, pano","Trabalhador":"Ferramenta pesada (como maça ou lança)"};
  // divindades: [quem pode ser devoto (raças e classes), poderes concedidos] — págs. do PDF 101 a 110
  const TODOS = "*";
  const FE = {"Aharadak":[TODOS,"Afinidade com a Tormenta, Êxtase da Loucura, Percepção Temporal, Rejeição Divina"],
    "Allihanna":["Dahllan Elfo Sílfide Bárbaro Caçador Druida","Compreender os Ermos, Dedo Verde, Descanso Natural, Voz da Natureza"],
    "Arsenal":["Anão Minotauro Bárbaro Cavaleiro Guerreiro Lutador","Conjurar Arma, Coragem Total, Fé Guerreira, Sangue de Ferro"],
    "Azgher":["aggelus Qareen Arcanista Bárbaro Caçador Cavaleiro Guerreiro Nobre Paladino","Espada Solar, Fulgor Solar, Habitante do Deserto, Inimigo de Tenebra"],
    "Hyninn":["Hynne Goblin Sílfide Bardo Bucaneiro Ladino Inventor Nobre","Apostar com o Trapaceiro, Farsa do Fingidor, Forma de Macaco, Golpista Divino"],
    "Kallyadranoch":["Elfo Medusa sulfure Arcanista Cavaleiro Guerreiro Lutador Nobre","Aura de Medo, Escamas Dracônicas, Presas Primordiais, Servos do Dragão"],
    "Khalmyr":["aggelus Anão Cavaleiro Guerreiro Nobre Paladino","Coragem Total, Dom da Verdade, Espada Justiceira, Reparar Injustiça"],
    "Lena":["Dahllan Qareen Nobre Paladino","Ataque Piedoso, Aura Restauradora, Cura Gentil, Curandeira Perfeita"],
    "Lin-Wu":["Anão Cavaleiro Guerreiro Nobre Paladino","Coragem Total, Kiai Divino, Mente Vazia, Tradição de Lin-Wu"],
    "Marah":["aggelus Elfo Hynne Qareen Bardo Nobre Paladino","Aura de Paz, Dom da Esperança, Palavras de Bondade, Talento Artístico"],
    "Megalokk":["Goblin Medusa Minotauro sulfure Trog Bárbaro Caçador Druida Lutador","Olhar Amedrontador, Presas Primordiais, Urro Divino, Voz dos Monstros"],
    "Nimb":["Goblin Qareen Sílfide Arcanista Bárbaro Bardo Bucaneiro Inventor Ladino","Êxtase da Loucura, Poder Oculto, Sorte dos Loucos, Transmissão da Loucura"],
    "Oceano":["Dahllan Hynne Minotauro Sereia Bárbaro Bucaneiro Caçador Druida","Anfíbio, Arsenal das Profundezas, Mestre dos Mares, Sopro do Mar"],
    "Sszzaas":["Medusa Arcanista Bardo Bucaneiro Inventor Ladino Nobre","Astúcia da Serpente, Familiar Ofídico, Presas Venenosas, Sangue Ofídico"],
    "Tanna-Toh":["Golem Kliren Arcanista Bardo Inventor Nobre Paladino","Conhecimento Enciclopédico, Mente Analítica, Pesquisa Abençoada, Voz da Civilização"],
    "Tenebra":["Anão Medusa Qareen Osteon sulfure Trog Arcanista Bardo Ladino","Carícia Sombria, Manto da Penumbra, Visão nas Trevas, Zumbificar"],
    "Thwor":[TODOS,"Almejar o Impossível, Fúria Divina, Olhar Amedrontador, Tropas Duyshidakk"],
    "Thyatis":["aggelus Cavaleiro Guerreiro Inventor Lutador Paladino","Ataque Piedoso, Dom da Imortalidade, Dom da Profecia, Dom da Ressurreição"],
    "Valkaria":[TODOS,"Almejar o Impossível, Armas da Ambição, Coragem Total, Liberdade Divina"],
    "Wynna":["Elfo Golem Qareen Sílfide Arcanista Bardo","Bênção do Mana, Centelha Mágica, Escudo Mágico, Teurgista Místico"]};
  // magias de 1º círculo por escola (págs. do PDF 179 e 181)
  const M = s => s.split("|");
  const MAGIAS = {
    arcana:{"Abjuração":M("Alarme|Armadura Arcana|Resistência a Energia|Tranca Arcana"),"Adivinhação":M("Aviso|Compreensão|Concentração de Combate|Visão Mística"),"Convocação":M("Área Escorregadia|Conjurar Monstro|Névoa|Teia"),
      "Encantamento":M("Adaga Mental|Enfeitiçar|Hipnotismo|Sono"),"Evocação":M("Explosão de Chamas|Luz|Seta Infalível de Talude|Toque Chocante"),"Ilusão":M("Criar Ilusão|Disfarce Ilusório|Imagem Espelhada|Leque Cromático"),
      "Necromancia":M("Amedrontar|Escuridão|Raio do Enfraquecimento|Vitalidade Fantasma"),"Transmutação":M("Arma Mágica|Primor Atlético|Queda Suave|Transmutar Objetos")},
    divina:{"Abjuração":M("Escudo da Fé|Proteção Divina|Resistência a Energia|Santuário|Suporte Ambiental"),"Adivinhação":M("Aviso|Compreensão|Detectar Ameaças|Orientação|Visão Mística"),"Convocação":M("Arma Espiritual|Caminhos da Natureza|Criar Elementos|Névoa"),
      "Encantamento":M("Acalmar Animal|Bênção|Comando|Tranquilidade"),"Evocação":M("Consagrar|Curar Ferimentos|Despedaçar|Luz"),"Necromancia":M("Escuridão|Infligir Ferimentos|Perdição|Profanar"),
      "Transmutação":M("Abençoar Alimentos|Arma Mágica|Armamento da Natureza|Controlar Plantas")}};
  const LINHAGENS = {"Dracônica":"soma o Carisma nos PV e resiste a um tipo de dano","Feérica":"treinado em Enganação e uma magia de encantamento ou ilusão","Rubra":"recebe um poder da Tormenta"};
  const PASSOS = ["Atributos","Raça","Classe","Origem","Perícias","Divindade","Equipamento","Detalhes","Revisão"], N = PASSOS.length - 1;

  let S, el;
  const novo = () => ({passo:0, metodo:"pontos", pts:{for:0,des:0,con:0,int:0,sab:0,car:0}, rol:null, val:{}, race:"", tpick:["","",""], racaSk:["",""], racaPoder:"", deform:["",""],
    cls:"", lvl:1, multi:[], caminho:"", linhagem:"", escolas:[], magias:[], origem:"", benef:["",""], det:["",""], amnSk:"", par:["",""], skCls:[], skInt:[], deus:"", concedidos:[],
    simples:"", marcial:"", armadura:"", ouro:0, name:"", player:"", aparencia:"", historia:""});
  const uniq = a => [...new Set(a.filter(Boolean))];

  /* ---------- atributos ---------- */
  const gastos = () => TA.reduce((t,a) => t + CUSTO[S.pts[a]], 0);
  const baseDe = a => S.metodo === "pontos" ? S.pts[a] : (S.val[a] === undefined || S.val[a] === "" ? 0 : +S.rol[S.val[a]]);
  const R = () => RACAS[S.race] || {};
  const racaMod = a => { const m = R().mod; if (!m) return 0; return m.n ? ((R().fix || {})[a] || 0) + (m.exc !== a && S.tpick.slice(0, m.n).includes(a) ? 1 : 0) : m[a] || 0; };
  const final = a => baseDe(a) + racaMod(a);
  const converte = r => r <= 7 ? -2 : r <= 9 ? -1 : r <= 11 ? 0 : r <= 13 ? 1 : r <= 15 ? 2 : r <= 17 ? 3 : 4;

  /* ---------- perícias ---------- */
  const D = () => CLASSES[S.cls];
  const origemSks = () => (ORIGENS[S.origem] || [[]])[0];
  const poderesOrigem = () => S.origem && S.origem !== "Amnésico" ? ORIGENS[S.origem][1].split(/,\s*/) : [];
  const doBeneficio = () => S.origem === "Amnésico" ? uniq([S.amnSk]) : uniq(S.benef.filter(v => v.startsWith("sk:")).map(v => v.slice(3)));
  const nRaca = () => S.race === "Humano" ? (S.racaPoder.trim() ? 1 : 2) : S.race === "Kliren" ? 1 : S.race === "Osteon" ? (S.racaPoder.trim() ? 0 : 1) : 0;
  const fixas = () => D() ? D().fixas : [];
  const base = () => uniq(fixas().concat((D() ? D().ou : []).map((p,i) => S.par[i])));
  const nInt = () => Math.max(0, final("int"));
  function todas(menos){
    const l = base().concat(doBeneficio(), feerica() ? ["enga"] : []);
    if (menos !== "cls") l.push(...S.skCls);
    if (menos !== "raca") l.push(...S.racaSk.slice(0, nRaca()));
    if (menos !== "int") l.push(...S.skInt);
    return new Set(l.filter(Boolean));
  }
  // se uma escolha anterior mudou, tira o que passou a repetir ou a sobrar
  function ajusta(){
    const dadas = new Set(base().concat(doBeneficio()));
    S.skCls = S.skCls.filter(k => !dadas.has(k)).slice(0, D() ? D().extra : 0);
    S.racaSk = S.racaSk.map(k => dadas.has(k) || S.skCls.includes(k) ? "" : k);
    S.skInt = S.skInt.filter(k => !dadas.has(k) && !S.skCls.includes(k) && !S.racaSk.includes(k)).slice(0, nInt());
  }

  /* ---------- magias ---------- (x = S para a 1ª classe, ou uma classe extra de S.multi) */
  const W = ESCUDO.multi.wiz, MC = ESCUDO.multi;
  const blocos = () => [S].concat(W.outras(S));
  const temCls = n => blocos().some(x => x.cls === n);
  const temMagia = (x = S) => !!(CLASSES[x.cls] && CLASSES[x.cls].circ);
  const tradicao = (x = S) => ["Clérigo","Druida"].includes(x.cls) ? "divina" : "arcana";
  const pedeEscolas = (x = S) => x.cls === "Bardo" || x.cls === "Druida";
  function nMagias(x = S){
    const L = x.lvl;
    if (x.cls === "Bardo" || x.cls === "Druida") return 2 + Math.floor(L / 2);
    if (x.cls === "Clérigo") return 3 + L - 1;
    if (x.cls === "Arcanista"){
      if (x.caminho === "Feiticeiro") return 3 + Math.floor((L - 1) / 2);
      return 3 + L - 1 + (x.caminho === "Mago" ? 1 + CLASSES[x.cls].circ.filter(n => n > 1 && L >= n).length : 0);
    }
    return 0;
  }
  const minMagias = (x = S) => x.cls === "Bardo" || x.cls === "Druida" ? 2 : x.caminho === "Mago" ? 4 : 3;
  const escolasDe = (x = S) => Object.keys(MAGIAS[tradicao(x)]).filter(e => !pedeEscolas(x) || x.escolas.includes(e));
  // nas classes extras, as magias ficam numa lista, como na 1ª
  const lista = x => Array.isArray(x.magias) ? x.magias : (x.magias = []);
  const todasMagias = () => [...new Set(blocos().filter(x => temMagia(x)).flatMap(lista))];
  function faltaMagia(x, de){
    const f = [];
    if (CLASSES[x.cls].caminhos && !x.caminho) f.push("escolha o caminho do arcanista");
    else if (x.caminho === "Feiticeiro" && !x.linhagem) f.push("escolha a linhagem");
    else if (pedeEscolas(x) && x.escolas.length < 3) f.push("escolha três escolas de magia" + de);
    else if (temMagia(x) && lista(x).length < minMagias(x)) f.push("escolha ao menos " + minMagias(x) + " magias" + de);
    return f;
  }
  const feerica = () => blocos().some(x => x.caminho === "Feiticeiro" && x.linhagem === "Feérica");

  /* ---------- divindade ---------- */
  const exigeDeus = () => ["Clérigo","Druida","Paladino"].some(temCls);
  function podeSer(n){
    // em multiclasse vale a classe com menos opções (pág. 96)
    if (temCls("Druida") && !["Allihanna","Megalokk","Oceano"].includes(n)) return false;
    const q = FE[n][0], eu = blocos().map(x => x.cls).concat(S.race.replace(/^Sereia.*/, "Sereia").replace(/^Suraggel \((.*)\)/, "$1"));
    if (temCls("Paladino") && W.outras(S).length && S.race !== "Humano" && q !== TODOS && !q.split(" ").includes("Paladino")) return false;
    if (temCls("Druida") || temCls("Clérigo") || S.race === "Humano") return true;
    return q === TODOS || q.split(" ").some(x => eu.includes(x));
  }
  const nConcedidos = () => !S.deus || S.deus === "Panteão" ? 0 : temCls("Clérigo") || temCls("Druida") ? 2 : 1;

  /* ---------- equipamento ---------- */
  const prof = () => D() ? D().prof : "";
  const armaduras = () => S.cls === "Arcanista" ? [] : ["Armadura de couro","Couro batido","Gibão de peles"].concat(/pesadas/.test(prof()) ? ["Brunea"] : []);
  const temEscudo = () => /escudos/i.test(prof());
  const marciais = () => /marciais/.test(prof());

  function ficha(){
    const c = blank("t20"), notas = [];
    Object.assign(c, {race:S.race, cls:S.cls, lvl:S.lvl, origem:S.origem, caminho:S.caminho, deus:S.deus === "Panteão" ? "" : S.deus, name:S.name.trim() || "Novo personagem", player:S.player.trim()});
    TA.forEach(a => c.tat[a] = baseDe(a)); c.tpick = S.tpick.slice(0, (R().mod || {}).n || 0);
    c.tper = {}; todas().forEach(k => c.tper[k] = 1);
    if (S.race === "Lefou") S.deform.filter(Boolean).forEach(k => c.tskMisc[k] = 2);
    if (S.racaPoder.trim()) notas.push(S.racaPoder.trim());
    if (S.origem === "Amnésico"){ if (S.det[0].trim()) notas.push(S.det[0].trim()); notas.push("Lembranças Graduais"); }
    else S.benef.forEach((v,i) => { if (v.startsWith("po:")){ const p = v.slice(3); notas.push(/^um /.test(p) ? (S.det[i].trim() || p) : p); } });
    notas.push(...S.concedidos.slice(0, nConcedidos()));
    if (S.deus === "Panteão") notas.push("Devoto do Panteão");
    blocos().forEach(x => { if (x.cls === "Arcanista" && x.caminho === "Feiticeiro" && x.linhagem) notas.push("Linhagem " + x.linhagem); });
    c.poderes = notas.join("\n");
    c.magias = blocos().filter(x => temMagia(x) && lista(x).length).map(x => (W.outras(S).length ? x.cls + ":\n" : "") + (pedeEscolas(x) ? "Escolas: " + x.escolas.join(", ") + "\n" : "") + lista(x).map(m => m + " (1º círculo)").join("\n")).join("\n");
    // equipamento inicial (pág. do PDF 145)
    const itens = [["Mochila",0],["Saco de dormir",1],["Traje de viajante",0]];
    [S.simples, marciais() ? S.marcial : ""].filter(Boolean).forEach(n => { const w = T20.addArma(c, n); if (w) itens.push([w[0], w[5]]); });
    if (armaduras().includes(S.armadura)){ c.tarmor = S.armadura; itens.push([S.armadura, ARMADURAS[S.armadura][2]]); }
    if (temEscudo()){ c.tshield = "Escudo leve"; itens.push(["Escudo leve", 1]); }
    c.inv = itens.map(([n,esp]) => ({n, esp}));
    if (ITENS[S.origem]) c.inv.push({n:"Da origem: " + ITENS[S.origem], esp:1});
    c.tibares = W.total(S) === 1 ? S.ouro : DINHEIRO[W.total(S)];
    c.profs = "Proficiências: armas simples e armaduras leves" + (prof() && prof() !== "Nenhuma" ? "; " + prof().toLowerCase() : "") + ".";
    c.traits = S.aparencia.trim(); c.lore = S.historia.trim();
    return W.ficha(c, S);
  }

  function falta(p){
    const f = [];
    if (p === 0){
      if (S.metodo === "pontos"){ if (TA.filter(a => S.pts[a] === -1).length > 1) f.push("só um atributo pode ser –1"); if (gastos() !== 10) f.push(gastos() < 10 ? "sobram " + (10 - gastos()) + " ponto(s)" : "passou " + (gastos() - 10) + " ponto(s)"); }
      else if (!S.rol) f.push("role os dados"); else if (TA.some(a => S.val[a] === undefined || S.val[a] === "")) f.push("distribua os seis resultados");
    }
    if (p === 1){
      if (!S.race) f.push("escolha uma raça");
      else if ((R().mod || {}).n && uniq(S.tpick.slice(0, 3)).length < 3) f.push("escolha os três atributos que ganham +1");
      else if (S.race === "Lefou" && uniq(S.deform).length < 1) f.push("escolha ao menos uma perícia da Deformidade");
    }
    if (p === 2){
      if (!S.cls) f.push("escolha uma classe");
      else blocos().forEach(x => f.push(...faltaMagia(x, W.outras(S).length ? " de " + x.cls : "")));
    }
    if (p === 3){
      if (!S.origem) f.push("escolha uma origem");
      else if (S.origem === "Amnésico"){ if (!S.amnSk || !S.det[0].trim()) f.push("informe a perícia e o poder que o mestre escolheu"); }
      else if (!S.benef[0] || !S.benef[1]) f.push("escolha dois benefícios");
      else if (S.benef.some((v,i) => /^po:um /.test(v) && !S.det[i].trim())) f.push("diga qual é o poder escolhido");
    }
    if (p === 4 && D()){
      D().ou.forEach((par,i) => { if (!S.par[i]) f.push("escolha " + par.map(k => SKN[k]).join(" ou ")); });
      const livres = D().opc.filter(k => !todas("cls").has(k)).length;
      if (S.skCls.length < Math.min(D().extra, livres)) f.push("escolha " + D().extra + " perícias da classe");
      if (S.skInt.length < nInt()) f.push("escolha " + nInt() + " perícia(s) pela Inteligência");
      if (uniq(S.racaSk.slice(0, nRaca())).length < nRaca()) f.push("escolha a perícia da raça");
    }
    if (p === 5){
      if (exigeDeus() && !DEUSES.some(podeSer)) f.push("essas classes não têm divindade em comum: a multiclasse não pode ser feita");
      else if (exigeDeus() && !S.deus) f.push("o personagem precisa ser devoto");
      else if (S.deus && S.deus !== "Panteão" && !podeSer(S.deus)) f.push("essa divindade não aceita seu personagem");
      else if (S.concedidos.length < nConcedidos()) f.push("escolha " + nConcedidos() + " poder(es) concedido(s)");
    }
    if (p === 6){
      if (!S.simples) f.push("escolha a arma simples");
      if (marciais() && !S.marcial) f.push("escolha a arma marcial");
      if (armaduras().length && !armaduras().includes(S.armadura)) f.push("escolha a armadura");
      if (W.total(S) === 1 && !S.ouro) f.push("role os 4d6 de tibares");
    }
    if (p === 7 && !S.name.trim()) f.push("dê um nome ao personagem");
    return f;
  }
  const todosPassos = () => [0,1,2,3,4,5,6,7];

  /* ---------- telas ---------- */
  const op = (v, t, atual, off) => '<option value="' + esc(v) + '"' + (String(v) === String(atual) ? " selected" : "") + (off ? " disabled" : "") + '>' + esc(t) + '</option>';
  const selecao = (k, lista, atual, semVazio) => '<select data-s="' + k + '">' + (semVazio ? "" : op("", "—", atual)) + lista.map(x => Array.isArray(x) ? op(x[0], x[1], atual, x[2]) : op(x, x, atual)).join("") + '</select>';
  const campo = (t, h) => '<label>' + t + h + '</label>';
  const linha = h => '<div class="cp-row">' + h + '</div>';
  const entrada = (k, v, ph) => '<input data-s="' + k + '" value="' + esc(v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : "") + '>';
  const cartao = (k, v, titulo, sub, extra) => '<button type="button" class="cp-card' + (S[k] === v ? " on" : "") + '" data-pick="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + (S[k] === v) + '"><b>' + esc(titulo) + '</b><span>' + sub + '</span>' + (extra ? '<small>' + extra + '</small>' : "") + '</button>';
  const marca = (k, v, t, on, off) => '<label class="cp-chk"><input type="checkbox" data-m="' + k + '" value="' + esc(v) + '"' + (on ? " checked" : "") + (off ? " disabled" : "") + '> ' + esc(t) + '</label>';
  const modTxt = r => r.mod.n ? "+1 em três atributos" + (r.mod.exc ? " (menos " + TAN[r.mod.exc] + "), " + TAN[r.mod.exc] + " –1" : "") : Object.entries(r.mod).map(([a,v]) => TAN[a].slice(0,3) + " " + sg(v)).join(", ");

  function tAtributos(){
    let h = '<p>Na T20 o atributo já é o número que você soma: 0 é a média.</p>' + linha([["pontos","Pontos (10)"],["dados","Rolar 4d6"]].map(([v,t]) => '<label class="cp-chk"><input type="radio" name="cpt-met" data-met="' + v + '"' + (S.metodo === v ? " checked" : "") + '> ' + t + '</label>').join(""));
    if (S.metodo === "pontos") h += '<p>Pontos usados: <b>' + gastos() + ' de 10</b></p><p class="cp-dica">Custo: 1 = 1 ponto, 2 = 2, 3 = 4, 4 = 7. Um atributo pode ir a –1 e devolve 1 ponto.</p>';
    else h += linha('<button type="button" data-a="rolar">' + (S.rol ? "Rolar de novo" : "Rolar os dados") + '</button>' + (S.rol ? '<span>Atributos: <b>' + S.rol.map(sg).join(", ") + '</b></span>' : "")) + '<p class="cp-dica">Se a soma ficar abaixo de 6, o menor é rolado de novo, como no livro.</p>';
    h += '<div class="cp-atr">' + TA.map(a => {
      let ctl;
      if (S.metodo === "pontos") ctl = selecao("pts." + a, [-1,0,1,2,3,4].map(v => [v, sg(v) + " (custo " + CUSTO[v] + ")", v === -1 && TA.some(o => o !== a && S.pts[o] === -1)]), S.pts[a], true);
      else ctl = selecao("val." + a, (S.rol || []).map((v,i) => [String(i), sg(v), TA.some(o => o !== a && S.val[o] === String(i))]), S.val[a] === undefined ? "" : S.val[a]);
      return '<div><b>' + TAN[a] + '</b>' + ctl + '<em>' + sg(final(a)) + '</em>' + (racaMod(a) ? '<small>raça ' + sg(racaMod(a)) + '</small>' : "") + '</div>';
    }).join("") + '</div>';
    return h;
  }
  function tRaca(){
    let h = '<div class="cp-cards">' + Object.entries(RACAS).map(([n,r]) => cartao("race", n, n, esc(modTxt(r)), esc(r.hab.map(x => x[0]).join(", ")))).join("") + '</div>';
    if (!S.race) return h;
    h += '<h3>' + esc(S.race) + '</h3><ul>' + R().hab.map(x => '<li><b>' + esc(x[0]) + ':</b> ' + esc(x[1]) + '</li>').join("") + '</ul>';
    if ((R().mod || {}).n) h += linha([0,1,2].map(i => campo((i+1) + "º +1 em", selecao("tpick." + i, TA.filter(a => a !== R().mod.exc).map(a => [a, TAN[a], S.tpick.some((x,j) => j !== i && x === a)]), S.tpick[i]))).join(""));
    if (S.race === "Lefou") h += '<h3>Deformidade: +2 em duas perícias</h3>' + linha([0,1].map(i => campo("Perícia " + (i+1), selecao("deform." + i, TSK.map(s => [s[0], s[1], S.deform[1-i] === s[0]]), S.deform[i]))).join("")) + '<p class="cp-dica">Se trocar um dos bônus por um poder da Tormenta, deixe uma perícia só e anote o poder na ficha.</p>';
    if (S.race === "Humano" || S.race === "Osteon") h += linha(campo(S.race === "Humano" ? "Trocar uma perícia por um poder geral (opcional)" : "Poder geral no lugar da perícia (opcional)", entrada("racaPoder", S.racaPoder, "nome do poder")));
    return h;
  }
  // linhagem, escolas e magias de uma classe; i = -1 é a 1ª
  function blocoMagias(x, i){
    const multi = W.outras(S).length, de = multi ? " de " + esc(x.cls) : "";
    const k = n => i < 0 ? n : "m." + i + "." + n;
    let h = "";
    if (x.caminho === "Feiticeiro") h += linha(campo("Linhagem" + de, selecao(i < 0 ? "linhagem" : "multi." + i + ".linhagem", Object.entries(LINHAGENS).map(([n,t]) => [n, n + ": " + t]), x.linhagem)));
    if (!temMagia(x) || (CLASSES[x.cls].caminhos && !x.caminho)) return h;
    if (pedeEscolas(x)) h += '<h3>Três escolas de magia' + de + ' (' + x.escolas.length + '/3)</h3><div class="cp-marcas">' + Object.keys(MAGIAS[tradicao(x)]).map(e => marca(k("escolas"), e, e, x.escolas.includes(e), !x.escolas.includes(e) && x.escolas.length >= 3)).join("") + '</div>';
    if (!pedeEscolas(x) || x.escolas.length === 3){
      const l = lista(x);
      h += '<h3>Magias de 1º círculo' + de + ' (' + l.length + ' de ' + nMagias(x) + ')</h3><p class="cp-dica">Você começa com ' + minMagias(x) + '.' + (x.lvl > 1 ? " Neste nível conhece " + nMagias(x) + "; as de círculos maiores você anota na ficha." : "") + '</p>';
      escolasDe(x).forEach(e => h += '<div class="cp-marcas"><span class="cp-rot">' + e + ':</span>' + MAGIAS[tradicao(x)][e].map(m => marca(k("magias"), m, m, l.includes(m), !l.includes(m) && l.length >= nMagias(x))).join("") + '</div>');
    }
    return h;
  }
  function tClasse(){
    let h = '<div class="cp-cards">' + Object.entries(CLASSES).map(([n,d]) => cartao("cls", n, n, "PV " + d.pv + " + Con · " + d.pm + " PM por nível", esc(d.prof === "Nenhuma" ? "Só o básico de proficiências" : d.prof))).join("") + '</div>';
    h += linha(campo("Nível", '<input type="number" min="1" max="20" data-s="lvl" value="' + S.lvl + '">')) + (W.total(S) > 1 ? '<p class="cp-dica">Os poderes ganhos por nível você escolhe depois, na ficha.</p>' : "");
    if (!D()) return h;
    if (D().caminhos) h += linha(campo("Caminho", selecao("caminho", Object.entries(D().caminhos).map(([n,a]) => [n, n + " (" + TAN[a] + ")"]), S.caminho)));
    h += blocoMagias(S, -1);
    h += W.html(S, {classes: Object.keys(CLASSES), caminhos: n => Object.keys(CLASSES[n].caminhos || {}), extra: (x, i) => blocoMagias(x, i)});
    if (W.outras(S).length) h += '<p class="cp-dica">Uma classe nova dá PV de nível seguinte, PM e habilidades, mas não dá perícias treinadas nem proficiências. Devoção: vale a classe com menos opções.</p>';
    return h;
  }
  function tOrigem(){
    let h = '<p>O que você fazia antes das aventuras. Cada origem dá itens e dois benefícios.</p><div class="cp-cards">' + Object.entries(ORIGENS).map(([n,o]) => cartao("origem", n, n, esc(o[0].map(k => SKN[k]).join(", ") || "escolhas do mestre"), esc(o[1]))).join("") + '</div>';
    if (!S.origem) return h;
    h += '<p><b>Itens:</b> ' + esc(ITENS[S.origem] || "ver no livro") + '.</p>';
    if (S.origem === "Amnésico") return h + linha(campo("Perícia escolhida pelo mestre", selecao("amnSk", TSK.map(s => [s[0], s[1]]), S.amnSk)) + campo("Poder escolhido pelo mestre", entrada("det.0", S.det[0])));
    const opcoes = i => origemSks().map(k => ["sk:" + k, "Perícia: " + SKN[k], S.benef[1-i] === "sk:" + k]).concat(poderesOrigem().map(p => ["po:" + p, "Poder: " + p, S.benef[1-i] === "po:" + p && !/^um /.test(p)]));
    h += '<h3>Escolha dois benefícios</h3>' + linha([0,1].map(i => campo((i+1) + "º benefício", selecao("benef." + i, opcoes(i), S.benef[i]))).join(""));
    [0,1].forEach(i => { if (/^po:um /.test(S.benef[i])) h += linha(campo("Qual? (" + esc(S.benef[i].slice(3)) + ")", entrada("det." + i, S.det[i]))); });
    return h;
  }
  function tPericias(){
    const d = D(), ja = uniq(fixas().concat(doBeneficio()));
    let h = '<p>Já vêm da classe e da origem: <b>' + (ja.map(k => SKN[k]).join(", ") || "nenhuma") + '</b>.</p>';
    if (d.ou.length) h += linha(d.ou.map((par,i) => campo(par.map(k => SKN[k]).join(" ou "), selecao("par." + i, par.map(k => [k, SKN[k] + (doBeneficio().includes(k) ? " (já veio da origem)" : "")]), S.par[i]))).join(""));
    const grade = (k, ops, n, marcadas) => '<div class="cp-marcas colunas">' + ops.map(x => { const on = marcadas.includes(x), tem = todas(k === "skCls" ? "cls" : "int").has(x); return marca(k, x, SKN[x], on || tem, tem || (!on && marcadas.length >= n)); }).join("") + '</div>';
    h += '<h3>Da classe: ' + S.skCls.length + ' de ' + d.extra + '</h3>' + grade("skCls", d.opc, d.extra, S.skCls);
    if (nRaca()) h += '<h3>Da raça</h3>' + linha(Array.from({length:nRaca()}, (_,i) => campo("Perícia da raça", selecao("racaSk." + i, TSK.map(s => [s[0], s[1], s[0] !== S.racaSk[i] && (todas("raca").has(s[0]) || S.racaSk.some((x,j) => j !== i && x === s[0]))]), S.racaSk[i]))).join(""));
    if (nInt()) h += '<h3>Pela Inteligência (' + sg(final("int")) + '): ' + S.skInt.length + ' de ' + nInt() + '</h3><p class="cp-dica">Podem ser quaisquer perícias.</p>' + grade("skInt", TSK.map(s => s[0]), nInt(), S.skInt);
    return h;
  }
  function tDivindade(){
    let h = '<p>' + (exigeDeus() ? esc(blocos().map(x => x.cls).filter(n => ["Clérigo","Druida","Paladino"].includes(n)).join(" e ")) + ": é preciso ser devoto." : "Ser devoto é opcional: dá um poder concedido, mas traz obrigações.") + ' Sua raça ou classe precisa estar na lista do deus; humanos e clérigos podem seguir qualquer um.</p>';
    const lista = DEUSES.map(n => [n, n + (podeSer(n) ? "" : " (não aceita)"), !podeSer(n)]);
    if (temCls("Clérigo") && !temCls("Druida") && !temCls("Paladino")) lista.push(["Panteão","O Panteão como um todo (sem poder concedido)"]);
    h += linha('<label>Divindade<select data-s="deus">' + op("", exigeDeus() ? "—" : "Nenhuma", S.deus) + lista.map(x => op(x[0], x[1], S.deus, x[2])).join("") + '</select></label>');
    if (FE[S.deus] && nConcedidos()) h += '<h3>Poder(es) concedido(s): ' + S.concedidos.length + ' de ' + nConcedidos() + '</h3><div class="cp-marcas">' + FE[S.deus][1].split(", ").map(x => marca("concedidos", x, x, S.concedidos.includes(x), !S.concedidos.includes(x) && S.concedidos.length >= nConcedidos())).join("") + '</div>';
    return h + (S.deus ? '<p class="cp-dica">Leia as obrigações e restrições no livro.</p>' : "") + (S.deus === "Thwor" ? '<p class="cp-dica"><b>Thwor:</b> qualquer raça pode, mas o devoto precisa ser duyshidakk (aceito como membro do povo goblinoide). Combine com o mestre.</p>' : "");
  }
  function tEquip(){
    const armas = grupo => ARMAS[grupo].map(w => [w[0], w[0] + " · " + w[1] + " · " + w[2]]);
    let h = '<p>Você já leva mochila, saco de dormir e traje de viajante, mais os itens da origem (<b>' + esc(ITENS[S.origem] || "") + '</b>).</p>' +
      linha(campo("Arma simples", selecao("simples", armas("Simples"), S.simples)) + (marciais() ? campo("Arma marcial", selecao("marcial", armas("Marciais"), S.marcial)) : "") +
        (armaduras().length ? campo("Armadura", selecao("armadura", armaduras(), S.armadura)) : ""));
    if (!armaduras().length) h += '<p class="cp-dica">Arcanistas começam sem armadura.</p>';
    if (temEscudo()) h += '<p>Você também começa com um <b>escudo leve</b>.</p>';
    h += W.total(S) === 1 ? linha('<button type="button" data-a="ouro">Rolar tibares (4d6)</button>' + (S.ouro ? '<b>T$ ' + S.ouro + '</b>' : "")) : '<p>Dinheiro inicial no ' + W.total(S) + 'º nível: <b>T$ ' + DINHEIRO[W.total(S)].toLocaleString("pt-BR") + '</b>.</p>';
    return h + '<p class="cp-dica">Outras compras e as armas da origem você adiciona na ficha.</p>';
  }
  function tDetalhes(){
    return linha(campo("Nome do personagem", entrada("name", S.name)) + campo("Jogador", entrada("player", S.player))) +
      '<label class="cp-bloco">Aparência e personalidade<textarea rows="3" data-s="aparencia">' + esc(S.aparencia) + '</textarea></label><label class="cp-bloco">História<textarea rows="5" data-s="historia">' + esc(S.historia) + '</textarea></label>';
  }
  function tRevisao(){
    const c = ficha(), pend = todosPassos().flatMap(falta), P = T20.calc.pools(c);
    const lin = (t,v) => '<div><dt>' + t + '</dt><dd>' + esc(v || "—") + '</dd></div>';
    return (pend.length ? '<p class="cp-falta">Ainda falta: ' + esc(pend.join("; ")) + '.</p>' : "") + '<dl class="cp-res">' +
      lin("Nome", c.name) + lin("Raça", S.race) + lin("Classe", MC.tem(c) ? MC.classeSub(c) : S.cls + " " + S.lvl + (S.caminho ? " · " + S.caminho : "")) + lin("Origem", S.origem) + lin("Divindade", S.deus) +
      lin("Atributos", TA.map(a => TAN[a].slice(0,3) + " " + sg(final(a))).join(" · ")) + lin("PV · PM", P.pv + " · " + P.pm) + lin("Defesa", String(T20.calc.defesa(c))) +
      lin("Perícias", [...todas()].map(k => SKN[k]).join(", ")) + lin("Poderes", c.poderes.split("\n").join(", ")) + (todasMagias().length ? lin("Magias", todasMagias().join(", ")) : "") + lin("Equipamento", c.inv.map(x => x.n).join(", ")) + lin("Tibares", "T$ " + c.tibares) + '</dl>' +
      '<p class="cp-dica">Confira na ficha as habilidades da classe que pedem alguma escolha.</p>';
  }

  function pinta(manter){
    const corpo = el.querySelector(".cp-corpo"), y = corpo.scrollTop, p = S.passo;
    el.querySelector(".cp-passos").innerHTML = '<li class="feito"><button type="button" data-sistema="1">1. Sistema</button></li>' + PASSOS.map((t,i) => '<li class="' + (i === p ? "on" : i < p ? "feito" : "") + '"><button type="button" data-ir="' + i + '"' + (i > p && todosPassos().slice(0,i).some(j => falta(j).length) ? " disabled" : "") + '>' + (i < N ? (i+2) + ". " : "") + t + '</button></li>').join("");
    corpo.innerHTML = '<h2>' + (p < N ? "Passo " + (p+2) + ": " : "") + PASSOS[p] + '</h2>' + [tAtributos,tRaca,tClasse,tOrigem,tPericias,tDivindade,tEquip,tDetalhes,tRevisao][p]();
    corpo.scrollTop = manter ? y : 0; pe();
  }
  function pe(){
    const p = S.passo, f = p < N ? falta(p) : todosPassos().flatMap(falta);
    el.querySelector(".cp-aviso").textContent = f.length && p < N ? "Falta: " + f[0] : "";
    const av = el.querySelector('[data-a="avancar"]'); av.textContent = p === N ? "Criar ficha" : "Avançar"; av.disabled = f.length > 0;
  }
  const poe = (k, v) => { const p = k.split("."), ult = p.pop(); p.reduce((o,x) => o[x], S)[ult] = v; };
  /* mudar uma escolha apaga o que dependia dela */
  function muda(k, v){
    const mc = W.muda(S, k, v);
    if (mc){
      const x = (k.match(/^multi\.(\d+)\./) || [])[1];
      if (k === "lvl") S.magias = [];
      else if (x !== undefined){ if (/\.(lvl|caminho)$/.test(k)) S.multi[+x].magias = []; if (k.endsWith(".caminho")) S.multi[+x].linhagem = ""; }
      if (k !== "lvl"){ S.deus = ""; S.concedidos = []; }
      return;
    }
    if (k.startsWith("pts.")) v = +v;
    poe(k, v);
    if (k === "race") Object.assign(S, {tpick:["","",""], racaSk:["",""], racaPoder:"", deform:["",""], deus:"", concedidos:[]});
    if (k === "cls") S.multi = S.multi.filter(x => x.cls !== v);
    if (k === "cls") Object.assign(S, {caminho:"", linhagem:"", escolas:[], magias:[], par:["",""], skCls:[], skInt:[], deus:"", concedidos:[], simples:"", marcial:"", armadura:""});
    if (k === "caminho"){ S.linhagem = ""; S.magias = []; }
    if (k === "lvl") S.magias = [];
    if (k === "origem") Object.assign(S, {benef:["",""], det:["",""], amnSk:""});
    if (k === "deus") S.concedidos = [];
  }
  const d = n => 1 + Math.floor(Math.random() * n);
  const dado = () => [d(6),d(6),d(6),d(6)].sort((x,y) => y - x).slice(0,3).reduce((t,x) => t + x, 0);
  function acao(a, i){
    if (a === "voltar" && !S.passo) paraSistema();
    else if (a === "voltar"){ S.passo--; ajusta(); pinta(); }
    else if (a === "avancar"){ if (S.passo < N){ S.passo++; ajusta(); pinta(); } else criar(); }
    else if (a === "fechar") fechar();
    else if (a === "recomecar"){ S = novo(); pinta(); }
    else if (a === "mcdel"){ S.multi.splice(+i, 1); S.deus = ""; S.concedidos = []; pinta(true); }
    else if (a === "ouro"){ S.ouro = d(6)+d(6)+d(6)+d(6); pinta(true); }
    else if (a === "rolar"){
      const l = Array.from({length:6}, () => converte(dado()));
      while (l.reduce((t,x) => t + x, 0) < 6) l[l.indexOf(Math.min(...l))] = converte(dado());
      S.rol = l; S.val = {}; pinta(true);
    }
  }
  function criar(){
    const c = ficha(); adicionar(c); S = null; fechar();
    document.getElementById("sheet").scrollIntoView({behavior:"smooth", block:"start"});
  }
  function fechar(){ el.hidden = true; document.body.classList.remove("cp-aberto"); document.getElementById("ch-wizard")?.focus(); }
  function paraSistema(){ el.hidden = true; F.sistemas(); }

  function monta(){
    el = document.createElement("div"); el.className = "cp cpt20"; el.hidden = true;
    el.innerHTML = '<div class="cp-caixa" role="dialog" aria-modal="true" aria-label="Criar personagem de Tormenta20"><header><strong>Criar personagem · Tormenta20</strong><span><button type="button" data-a="recomecar">Recomeçar</button> <button type="button" data-a="fechar">Fechar</button></span></header><ol class="cp-passos"></ol><div class="cp-corpo" tabindex="-1"></div><footer><button type="button" data-a="voltar">Voltar</button><span class="cp-aviso" role="status"></span><button type="button" class="go" data-a="avancar">Avançar</button></footer></div>';
    document.body.appendChild(el);
    el.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.pick){ if (S[b.dataset.pick] !== b.dataset.v){ muda(b.dataset.pick, b.dataset.v); pinta(true); } }
      else if (b.dataset.sistema) paraSistema();
      else if (b.dataset.ir !== undefined){ S.passo = +b.dataset.ir; ajusta(); pinta(); }
      else if (b.dataset.a) acao(b.dataset.a, b.dataset.i);
    });
    const digitado = t => t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "number");
    el.addEventListener("change", e => {
      const t = e.target, D_ = t.dataset;
      if (D_.met){ S.metodo = D_.met; S.val = {}; pinta(true); }
      else if (D_.m){ const m = D_.m.match(/^m\.(\d+)\.(\w+)$/), x = m ? S.multi[+m[1]] : S, campo_ = m ? m[2] : D_.m;
        const l = campo_ === "magias" ? lista(x) : x[campo_], i = l.indexOf(t.value); if (t.checked && i < 0) l.push(t.value); else if (!t.checked && i >= 0) l.splice(i,1);
        if (campo_ === "escolas") x.magias = lista(x).filter(v => x.escolas.some(e => MAGIAS[tradicao(x)][e].includes(v))); ajusta(); pinta(true); }
      else if (D_.s && !digitado(t)){ muda(D_.s, t.value); pinta(true); }
    });
    el.addEventListener("input", e => { const t = e.target; if (t.dataset.s && digitado(t)){ poe(t.dataset.s, t.value); pe(); } });
    el.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
  }
  function abrir(){
    if (!el) monta();
    if (!S) S = novo();
    el.hidden = false; document.body.classList.add("cp-aberto"); pinta(); el.querySelector(".cp-corpo").focus();
  }
  return {abrir};
};
