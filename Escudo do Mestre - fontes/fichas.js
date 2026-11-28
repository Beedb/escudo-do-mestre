(function(){
  const KEY = "escudo-fichas-v1";
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const uid = () => Math.random().toString(36).slice(2,9);
  const sg = n => (n >= 0 ? "+" : "−") + Math.abs(n);

  const AB = ["for","des","con","int","sab","car"];
  const ABN = {for:"Força",des:"Destreza",con:"Constituição",int:"Inteligência",sab:"Sabedoria",car:"Carisma"};
  const ABS = {for:"FOR",des:"DES",con:"CON",int:"INT",sab:"SAB",car:"CAR"};
  const SKILLS = [["acr","Acrobacia","des"],["arc","Arcanismo","int"],["atl","Atletismo","for"],["atu","Atuação","car"],["eng","Enganação","car"],["fur","Furtividade","des"],["his","História","int"],["inm","Intimidação","car"],["inu","Intuição","sab"],["inv","Investigação","int"],["lid","Lidar com Animais","sab"],["med","Medicina","sab"],["nat","Natureza","int"],["per","Percepção","sab"],["prs","Persuasão","car"],["pre","Prestidigitação","des"],["rel","Religião","int"],["sob","Sobrevivência","sab"]];
  const SK = Object.fromEntries(SKILLS.map(s => [s[0], s]));
  const ALLSK = SKILLS.map(s => s[0]);

  // casting: full | half (2024 Paladino/Guardião e Artífice arredondam para cima) | half14 (2014 Paladino/Patrulheiro) | pact
  const CLASSES = {
    "Artífice":   {hd:8,  saves:["con","int"], n:2, sk:["arc","his","inv","med","nat","per","pre"], cast:"int", kind:"halfup"},
    "Bárbaro":    {hd:12, saves:["for","con"], n:2, sk:["atl","inm","lid","nat","per","sob"], ac:"con"},
    "Bardo":      {hd:8,  saves:["des","car"], n:3, sk:ALLSK, cast:"car", kind:"full"},
    "Bruxo":      {hd:8,  saves:["sab","car"], n:2, sk:["arc","eng","his","inm","inv","nat","rel"], cast:"car", kind:"pact"},
    "Clérigo":    {hd:8,  saves:["sab","car"], n:2, sk:["his","inu","med","prs","rel"], cast:"sab", kind:"full"},
    "Druida":     {hd:8,  saves:["int","sab"], n:2, sk:["arc","lid","inu","med","nat","per","rel","sob"], cast:"sab", kind:"full"},
    "Feiticeiro": {hd:6,  saves:["con","car"], n:2, sk:["arc","eng","inm","inu","prs","rel"], cast:"car", kind:"full"},
    "Guardião":   {hd:10, saves:["for","des"], n:3, sk:["atl","fur","inu","inv","lid","nat","per","sob"], cast:"sab", kind:"half", ed:"2024"},
    "Guerreiro":  {hd:10, saves:["for","con"], n:2, sk:["acr","atl","his","inm","inu","lid","per","sob"], sk24:["prs"]},
    "Ladino":     {hd:8,  saves:["des","int"], n:4, sk:["acr","atl","eng","fur","inm","inu","inv","per","prs","pre"], sk14:["atu"]},
    "Mago":       {hd:6,  saves:["int","sab"], n:2, sk:["arc","his","inu","inv","med","rel"], sk24:["nat"], cast:"int", kind:"full"},
    "Monge":      {hd:8,  saves:["for","des"], n:2, sk:["acr","atl","fur","his","inu","rel"], ac:"sab"},
    "Paladino":   {hd:10, saves:["sab","car"], n:2, sk:["atl","inm","inu","med","prs","rel"], cast:"car", kind:"half"},
    "Patrulheiro":{hd:10, saves:["for","des"], n:3, sk:["atl","fur","inu","inv","lid","nat","per","sob"], cast:"sab", kind:"half", ed:"2014"}
  };
  const classList = ed => Object.keys(CLASSES).filter(k => !CLASSES[k].ed || CLASSES[k].ed === ed);
  const classSkills = (c, ed) => { const d = CLASSES[c]; if (!d) return []; return d.sk.concat(ed === "2024" ? (d.sk24||[]) : (d.sk14||[])); };

  // 2024: espécies (sem bônus de atributo); 2014: raças com bônus
  const SPECIES24 = {"Aasimar":9,"Anão":9,"Draconato":9,"Elfo":9,"Gnomo":9,"Golias":10.5,"Humano":9,"Orc":9,"Pequenino":9,"Tiferino":9};
  const RACES14 = {"Aasimar":[9,{car:2}],"Anão":[7.5,{con:2}],"Draconato":[9,{for:2,car:1}],"Elfo":[9,{des:2}],"Gnomo":[7.5,{int:2}],"Halfling":[7.5,{des:2}],"Humano":[9,{for:1,des:1,con:1,int:1,sab:1,car:1}],"Meio-Elfo":[9,{car:2}],"Meio-Orc":[9,{for:2,con:1}],"Tiefling":[9,{car:2,int:1}]};
  // Livro do Jogador 2024, cap. 4
  const BG24 = {
    "Acólito":["int sab car","inu rel","Iniciado em Magia (Clérigo)"],
    "Andarilho":["des sab car","fur inu","Sortudo"],
    "Artesão":["for des int","inv prs","Artifista"],
    "Artista":["for des car","acr atu","Músico"],
    "Charlatão":["des con car","eng pre","Habilidoso"],
    "Criminoso":["des con int","fur pre","Alerta"],
    "Eremita":["con sab car","med rel","Curandeiro"],
    "Escriba":["des int sab","inv per","Habilidoso"],
    "Fazendeiro":["for con sab","lid nat","Vigoroso"],
    "Guarda":["for int sab","atl per","Alerta"],
    "Guia":["des con sab","fur sob","Iniciado em Magia (Druida)"],
    "Marinheiro":["for des sab","acr per","Valentão de Taverna"],
    "Mercador":["con int car","lid prs","Sortudo"],
    "Nobre":["for int car","his prs","Habilidoso"],
    "Sábio":["con int sab","arc his","Iniciado em Magia (Mago)"],
    "Soldado":["for des con","atl inm","Atacante Selvagem"]
  };
  const BG14 = {"Acólito":"inu rel","Artesão de Guilda":"inu prs","Artista":"acr atu","Charlatão":"eng pre","Criminoso":"eng fur","Eremita":"med rel","Forasteiro":"atl sob","Herói do Povo":"lid sob","Marinheiro":"atl per","Nobre":"his prs","Órfão":"fur pre","Sábio":"arc his","Soldado":"atl inm"};
  const ARMOR = {
    "nenhuma":["Sem armadura",10,99],"defesa":["Defesa sem armadura (classe)",10,99],
    "acolchoada":["Acolchoada",11,99],"couro":["Couro",11,99],"batido":["Couro Batido",12,99],
    "peles":["Gibão de Peles",12,2],"camisao":["Cota de Malha Parcial",13,2],"brunea":["Loriga de Escamas",14,2],"peitoral":["Couraça Peitoral",14,2],"meia":["Placas Parcial",15,2],
    "aneis":["Cota de Anéis",14,0],"malha":["Cota de Malha",16,0],"talas":["Armadura de Tala",17,0],"placas":["Placas",18,0]
  };
  const SLOTS = [[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]];
  const ALIGN = ["Leal e Bom","Neutro e Bom","Caótico e Bom","Leal e Neutro","Neutro","Caótico e Neutro","Leal e Mau","Neutro e Mau","Caótico e Mau"];
  const PB = {8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};

  /* Subclasses: 2024 pelo Livro do Jogador 2024; 2014 pelos nomes do Livro do Jogador 2014 em português */
  const SUB24 = {
    "Bárbaro":["Trilha da Árvore do Mundo","Trilha do Berserker","Trilha do Coração Selvagem","Trilha do Fanático"],
    "Bardo":["Colégio da Bravura","Colégio da Dança","Colégio do Conhecimento","Colégio do Glamour"],
    "Bruxo":["Patrono Arquifada","Patrono Celestial","Patrono O Grande Antigo","Patrono Ínfero"],
    "Clérigo":["Domínio da Guerra","Domínio da Luz","Domínio da Trapaça","Domínio da Vida"],
    "Druida":["Círculo da Lua","Círculo da Terra","Círculo das Estrelas","Círculo do Mar"],
    "Feiticeiro":["Feitiçaria Aberrante","Feitiçaria Dracônica","Feitiçaria Mecânica","Feitiçaria Selvagem"],
    "Guardião":["Andarilho Feérico","Caçador","Senhor das Feras","Vigilante das Sombras"],
    "Guerreiro":["Campeão","Cavaleiro Místico","Combatente Psíquico","Mestre da Batalha"],
    "Ladino":["Adaga Espiritual","Assassino","Ladrão","Trapaceiro Arcano"],
    "Mago":["Abjurador","Adivinhador","Evocador","Ilusionista"],
    "Monge":["Combatente da Mão Espalmada","Combatente da Misericórdia","Combatente das Sombras","Combatente dos Elementos"],
    "Paladino":["Juramento da Devoção","Juramento da Glória","Juramento da Vingança","Juramento dos Anciões"],
    "Artífice":["Alquimista","Armeiro","Artilheiro","Ferreiro de Batalha"]
  };
  const SUB14 = {
    "Bárbaro":["Caminho do Furioso","Caminho do Guerreiro Totêmico"],
    "Bardo":["Colégio do Conhecimento","Colégio da Bravura"],
    "Bruxo":["A Arquifada","O Corruptor","O Grande Antigo"],
    "Clérigo":["Domínio do Conhecimento","Domínio da Enganação","Domínio da Guerra","Domínio da Luz","Domínio da Natureza","Domínio da Tempestade","Domínio da Vida"],
    "Druida":["Círculo da Lua","Círculo da Terra"],
    "Feiticeiro":["Linhagem Dracônica","Magia Selvagem"],
    "Guerreiro":["Campeão","Cavaleiro Arcano","Mestre de Batalha"],
    "Ladino":["Assassino","Ladrão","Trapaceiro Arcano"],
    "Mago":["Escola de Abjuração","Escola de Adivinhação","Escola de Conjuração","Escola de Encantamento","Escola de Evocação","Escola de Ilusão","Escola de Necromancia","Escola de Transmutação"],
    "Monge":["Caminho da Mão Aberta","Caminho da Sombra","Caminho dos Quatro Elementos"],
    "Paladino":["Juramento de Devoção","Juramento de Vingança","Juramento dos Anciões"],
    "Patrulheiro":["Caçador","Mestre das Bestas"],
    "Artífice":["Alquimista","Armeiro","Artilheiro","Ferreiro de Batalha"]
  };
  /* Conjunto Padrão por Classe, Livro do Jogador 2024 (Artífice: sugestão própria, Int primeiro) */
  const STD = {
    "Bárbaro":[15,13,14,10,12,8],"Bardo":[8,14,12,13,10,15],"Bruxo":[8,14,13,12,10,15],"Clérigo":[14,8,13,10,15,12],
    "Druida":[8,12,14,13,15,10],"Feiticeiro":[10,13,14,8,12,15],"Guardião":[12,15,13,8,14,10],"Patrulheiro":[12,15,13,8,14,10],
    "Guerreiro":[15,14,13,8,10,12],"Ladino":[12,15,13,14,10,8],"Mago":[8,12,13,15,14,10],"Monge":[12,15,13,10,14,8],
    "Paladino":[15,10,13,8,12,14],"Artífice":[10,13,14,15,12,8]
  };
  const subList = c => ((c.ed === "2014" ? SUB14 : SUB24)[c.cls] || []);
  /* Sub-raças / linhagens: [nome, bônus 2014, deslocamento] */
  const DRAC = ["Azul","Branco","Bronze","Cobre","Latão","Negro","Ouro","Prata","Verde","Vermelho"];
  const SUBR24 = {
    "Draconato": DRAC.map(x => [x + " (" + {Azul:"elétrico",Branco:"gélido",Bronze:"elétrico",Cobre:"ácido",Latão:"ígneo",Negro:"ácido",Ouro:"ígneo",Prata:"gélido",Verde:"venenoso",Vermelho:"ígneo"}[x] + ")"]),
    "Elfo": [["Alto Elfo"],["Drow"],["Elfo Silvestre",null,10.5]],
    "Gnomo": [["Gnomo das Rochas"],["Gnomo do Bosque"]],
    "Golias": [["Gigante da Colina"],["Gigante da Pedra"],["Gigante das Nuvens"],["Gigante da Tempestade"],["Gigante de Fogo"],["Gigante do Gelo"]],
    "Tiferino": [["Legado Abissal"],["Legado Ctônico"],["Legado Infernal"]]
  };
  const SUBR14 = {
    "Aasimar": [["Aasimar Protetor",{sab:1}],["Aasimar Flagelo",{con:1}],["Aasimar Caído",{for:1}]],
    "Anão": [["Anão da Colina",{sab:1}],["Anão da Montanha",{for:2}]],
    "Draconato": DRAC.map(x => [x]),
    "Elfo": [["Alto Elfo",{int:1}],["Elfo da Floresta",{sab:1},10.5],["Elfo Negro (Drow)",{car:1}]],
    "Gnomo": [["Gnomo da Floresta",{des:1}],["Gnomo das Rochas",{con:1}]],
    "Halfling": [["Pés-Leves",{car:1}],["Robusto",{con:1}]],
    "Humano": [["Humano comum"],["Humano Variante",{}]]
  };
  const subrList = c => ((c.ed === "2014" ? SUBR14 : SUBR24)[c.species] || []);
  const subrOf = c => subrList(c).find(x => x[0] === c.subrace);
  /* lista com opção "Outra…" que abre um campo de texto */
  function listSel(c, k, L, ph){
    const v = c[k] || "", other = c["_o_" + k], custom = v && !L.includes(v) && !other;
    if (!L.length) return '<input data-k="' + k + '" value="' + esc(v) + '" placeholder="' + esc(ph) + '">';
    return '<select data-k="' + k + '" data-list="1"><option value="">—</option>' + L.map(x => '<option' + (x === v ? " selected" : "") + '>' + esc(x) + '</option>').join("") +
      (custom ? '<option selected>' + esc(v) + '</option>' : '') + '<option value="__outra"' + (other ? " selected" : "") + '>Outra…</option></select>' +
      (other ? '<input data-k="' + k + '" value="' + esc(v) + '" placeholder="Escreva aqui" class="other-in">' : '');
  }

  /* Armas do Livro do Jogador 2024 (cap. 6): nome, dano, tipo, propriedades, maestria, peso, custo */
  const WEAPONS = {
    "Armas simples corpo a corpo": [
      ["Adaga","1d4","perfurante","Acuidade, Arremesso (6/18), Leve","Ágil","0,5 kg","2 PO"],
      ["Azagaia","1d6","perfurante","Arremesso (9/36)","Lentidão","1 kg","5 PP"],
      ["Cajado","1d6","contundente","Versátil (1d8)","Derrubar","2 kg","2 PP"],
      ["Clava","1d4","contundente","Leve","Lentidão","1 kg","1 PP"],
      ["Clava Grande","1d8","contundente","Duas Mãos","Empurrar","5 kg","2 PP"],
      ["Foice","1d4","cortante","Leve","Ágil","1 kg","1 PO"],
      ["Lança","1d6","perfurante","Arremesso (6/18), Versátil (1d8)","Drenar","1,5 kg","1 PO"],
      ["Maça","1d6","contundente","—","Drenar","2 kg","5 PO"],
      ["Machadinha","1d6","cortante","Arremesso (6/18), Leve","Afligir","1 kg","5 PO"],
      ["Martelo Leve","1d4","contundente","Arremesso (6/18), Leve","Ágil","1 kg","2 PO"]],
    "Armas simples à distância": [
      ["Arco Curto","1d6","perfurante","Duas Mãos, Munição (24/96; Flecha)","Afligir","1 kg","25 PO"],
      ["Besta Leve","1d8","perfurante","Duas Mãos, Munição (24/96; Virote), Recarga","Lentidão","2,5 kg","25 PO"],
      ["Dardo","1d4","perfurante","Acuidade, Arremesso (6/18)","Afligir","150 g","5 PC"],
      ["Funda","1d4","contundente","Munição (9/36; Bala)","Lentidão","—","1 PP"]],
    "Armas marciais corpo a corpo": [
      ["Alabarda","1d10","cortante","Duas Mãos, Extensão, Pesada","Trespassar","3 kg","20 PO"],
      ["Chicote","1d4","cortante","Acuidade, Extensão","Lentidão","1,5 kg","2 PO"],
      ["Cimitarra","1d6","cortante","Acuidade, Leve","Ágil","1,5 kg","25 PO"],
      ["Espada Curta","1d6","perfurante","Acuidade, Leve","Afligir","1 kg","10 PO"],
      ["Espada Grande","2d6","cortante","Duas Mãos, Pesada","Garantido","3 kg","50 PO"],
      ["Espada Longa","1d8","cortante","Versátil (1d10)","Drenar","1,5 kg","15 PO"],
      ["Glaive","1d10","cortante","Duas Mãos, Extensão, Pesada","Garantido","3 kg","20 PO"],
      ["Lança de Montaria","1d10","perfurante","Duas Mãos (a menos que montado), Extensão, Pesada","Derrubar","3 kg","10 PO"],
      ["Lança Longa","1d10","perfurante","Duas Mãos, Extensão, Pesada","Empurrar","9 kg","5 PO"],
      ["Maça Estrela","1d8","perfurante","—","Drenar","2 kg","15 PO"],
      ["Machado de Batalha","1d8","cortante","Versátil (1d10)","Derrubar","2,5 kg","10 PO"],
      ["Machado Grande","1d12","cortante","Duas Mãos, Pesada","Trespassar","3,5 kg","30 PO"],
      ["Malho","2d6","contundente","Duas Mãos, Pesada","Derrubar","5 kg","10 PO"],
      ["Mangual","1d8","contundente","—","Drenar","1 kg","10 PO"],
      ["Martelo de Guerra","1d8","contundente","Versátil (1d10)","Empurrar","1 kg","15 PO"],
      ["Picareta de Guerra","1d8","perfurante","Versátil (1d10)","Drenar","1 kg","5 PO"],
      ["Rapieira","1d8","perfurante","Acuidade","Afligir","1 kg","25 PO"],
      ["Tridente","1d8","perfurante","Arremesso (6/18), Versátil (1d10)","Derrubar","2 kg","5 PO"]],
    "Armas marciais à distância": [
      ["Arco Longo","1d8","perfurante","Duas Mãos, Munição (45/180; Flecha), Pesada","Lentidão","1 kg","50 PO"],
      ["Besta de Mão","1d6","perfurante","Leve, Munição (9/36; Virote), Recarga","Afligir","1,5 kg","75 PO"],
      ["Besta Pesada","1d10","perfurante","Duas Mãos, Munição (30/120; Virote), Pesada, Recarga","Empurrar","9 kg","50 PO"],
      ["Mosquete","1d12","perfurante","Duas Mãos, Munição (12/36; Bala), Recarga","Lentidão","5 kg","500 PO"],
      ["Pistola","1d10","perfurante","Munição (9/27; Bala), Recarga","Afligir","1,5 kg","250 PO"],
      ["Zarabatana","1","perfurante","Munição (7,5/30; Agulha), Recarga","Afligir","0,5 kg","10 PO"]]
  };
  const WPN = {}; Object.entries(WEAPONS).forEach(([g, l]) => l.forEach(w => WPN[w[0]] = {w, martial: /marciais/.test(g), ranged: /distância/.test(g)}));
  const GEAR = {
    "Armaduras leves": [["Acolchoada","4 kg","5 PO","acolchoada","CA 11 + Des · Furtividade: desvantagem"],["Couro","5 kg","10 PO","couro","CA 11 + Des"],["Couro Batido","6,5 kg","45 PO","batido","CA 12 + Des"]],
    "Armaduras médias": [["Gibão de Peles","6 kg","10 PO","peles","CA 12 + Des (máx. 2)"],["Cota de Malha Parcial","10 kg","50 PO","camisao","CA 13 + Des (máx. 2)"],["Loriga de Escamas","22 kg","50 PO","brunea","CA 14 + Des (máx. 2) · Furtividade: desvantagem"],["Couraça Peitoral","10 kg","400 PO","peitoral","CA 14 + Des (máx. 2)"],["Placas Parcial","20 kg","750 PO","meia","CA 15 + Des (máx. 2) · Furtividade: desvantagem"]],
    "Armaduras pesadas": [["Cota de Anéis","20 kg","30 PO","aneis","CA 14 · Furtividade: desvantagem"],["Cota de Malha","27 kg","75 PO","malha","CA 16 · For 13 · Furtividade: desvantagem"],["Armadura de Tala","30 kg","200 PO","talas","CA 17 · For 15 · Furtividade: desvantagem"],["Placas","32 kg","1.500 PO","placas","CA 18 · For 15 · Furtividade: desvantagem"]],
    "Escudo": [["Escudo","3 kg","10 PO","escudo","+2 na CA"]],
    "Kits": [["Kit de Aventureiro","27,5 kg","10 PO"],["Kit de Explorador de Masmorras","27,5 kg","12 PO"],["Kit de Sacerdote","14,5 kg","33 PO"],["Kit de Erudito","11 kg","40 PO"],["Kit de Assaltante","21 kg","16 PO"],["Kit de Diplomata","19,5 kg","39 PO"],["Kit de Artista","29 kg","40 PO"]],
    "Munição": [["Flechas (20) e Aljava","0,5 kg","1 PO + 1 PO"],["Virotes (20) e Estojo","750 g","1 PO + 1 PO"],["Balas de Funda (20)","750 g","4 PC"]],
    "Consumíveis": [["Poção de Cura (2d4 + 2)","250 g","50 PO"],["Antitoxina","—","50 PO"],["Água Benta","0,5 kg","25 PO"],["Ácido","0,5 kg","25 PO"],["Fogo Alquímico","0,5 kg","50 PO"],["Kit de Curandeiro (10 usos)","1,5 kg","5 PO"],["Rações (1 dia)","1 kg","5 PP"],["Óleo","0,5 kg","1 PP"],["Pergaminho Mágico (Truque)","—","30 PO"],["Pergaminho Mágico (1º Círculo)","—","50 PO"]],
    "Foco de magia": [["Símbolo Sagrado","varia","varia"],["Foco Arcano","varia","varia"],["Foco Druídico","varia","varia"],["Bolsa de Componentes","1 kg","25 PO"]],
    "Aventura": [["Mochila","2,5 kg","2 PO"],["Saco de Dormir","3,5 kg","1 PO"],["Corda","2,5 kg","1 PO"],["Tocha","0,5 kg","1 PC"],["Lanterna Coberta","1 kg","5 PO"],["Caixa para Fogo","0,5 kg","5 PP"],["Cantil (cheio)","2,5 kg","2 PP"],["Pé de Cabra","2,5 kg","2 PO"],["Arpéu","2 kg","2 PO"],["Estrepes (saco)","1 kg","1 PO"],["Esferas de Metal (saco)","1 kg","1 PO"],["Corrente","5 kg","5 PO"],["Grilhões","3 kg","2 PO"],["Cadeado","0,5 kg","10 PO"],["Espelho","250 g","5 PO"],["Kit de Escalada","6 kg","25 PO"],["Tenda","10 kg","2 PO"],["Roupas de Viagem","2 kg","2 PO"],["Rede","1,5 kg","1 PO"]]
  };
  function weaponProf(c, name){
    const x = WPN[name]; if (!x || !x.martial) return true;
    if (["Bárbaro","Guerreiro","Paladino","Patrulheiro","Guardião"].includes(c.cls)) return true;
    const props = x.w[3];
    if (c.ed === "2024" && c.cls === "Ladino") return /Acuidade|Leve/.test(props);
    if (c.ed === "2024" && c.cls === "Monge") return /Leve/.test(props);
    if (c.ed === "2014" && ["Ladino","Bardo"].includes(c.cls)) return ["Besta de Mão","Espada Longa","Rapieira","Espada Curta"].includes(name);
    if (c.ed === "2014" && c.cls === "Monge") return name === "Espada Curta";
    return false;
  }
  const pickSel = (id, groups, label, fmt) => '<select id="' + id + '"><option value="">' + label + '</option>' +
    Object.entries(groups).map(([g, l]) => '<optgroup label="' + g + '">' + l.map(w => '<option value="' + esc(w[0]) + '">' + esc(fmt(w)) + '</option>').join("") + '</optgroup>').join("") + '</select>';

  function blank(ed){
    if (ed === "op") return opDefaults(Object.assign(blank("2024"), {ed:"op"}));
    return {id:uid(), ed: ed || "2024", name:"Novo personagem", player:"", cls:"", sub:"", lvl:1, species:"", bg:"", align:"", feat:"",
      subrace:"", base:{for:8,des:8,con:8,int:8,sab:8,car:8}, bonus:{for:0,des:0,con:0,int:0,sab:0,car:0}, bgasi:{},
      skills:{}, armor:"nenhuma", shield:false, acMisc:0, speed:"", hpMode:"auto", hpMax:0, hp:null, temp:0, ds:0, df:0, hdUsed:0, insp:false,
      attacks:[], spells:{}, slotsUsed:{}, equip:"", coins:{pc:0,pp:0,pe:0,po:0,pl:0}, feats:"", langs:"", traits:"", notes:"", img:"", lore:""};
  }

  let D;
  try { D = JSON.parse(localStorage.getItem(KEY)); } catch(e){ D = null; }
  if (!D || !Array.isArray(D.chars) || !D.chars.length) D = {chars:[blank()], cur:null};
  if (!D.chars.find(c => c.id === D.cur)) D.cur = D.chars[0].id;

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(D)); } catch(e){ toast("Não deu para salvar no navegador."); } };
  let tt; function toast(m){ $("ch-toast").textContent = m; clearTimeout(tt); tt = setTimeout(() => $("ch-toast").textContent = "", 5000); }
  const C = () => D.chars.find(c => c.id === D.cur);

  /* ---------- cálculos ---------- */
  function bonusOf(c){
    if (c.ed === "2024"){ const b = {}; AB.forEach(a => b[a] = +(c.bgasi[a]||0)); return b; }
    return c.bonus;
  }
  const score = (c,a) => (+c.base[a]||0) + (+bonusOf(c)[a]||0);
  const mod = (c,a) => Math.floor((score(c,a) - 10) / 2);
  const prof = c => 2 + Math.floor((Math.max(1,c.lvl) - 1) / 4);
  const cd = c => CLASSES[c.cls] || {hd:8,saves:[],n:0,sk:[]};
  function skillTotal(c, k){
    const st = +(c.skills[k]||0), p = prof(c);
    let t = mod(c, SK[k][2]) + (st === 2 ? 2*p : st === 1 ? p : 0);
    if (!st && c.cls === "Bardo" && c.lvl >= 2) t += Math.floor(p/2);
    return t;
  }
  function hpAuto(c){
    if (!CLASSES[c.cls]) return 0;
    const d = cd(c).hd, m = mod(c,"con"), L = Math.max(1, c.lvl);
    let v = Math.max(1, d + m + (L-1) * (d/2 + 1 + m));
    if (c.ed === "2024" ? /^Anão/.test(c.species) : c.subrace === "Anão da Colina") v += L;
    if (c.ed === "2024" && /Vigoroso/.test(c.feat || featOf(c))) v += 2 * L;
    return v;
  }
  const hpMax = c => c.hpMode === "manual" ? (+c.hpMax || 1) : hpAuto(c);
  const withEmpty = (list, label) => [["", label]].concat(list.map(x => [x, x]));
  function ac(c){
    const [, baseAC, cap] = ARMOR[c.armor] || ARMOR.nenhuma;
    let v;
    if (c.armor === "defesa"){ const extra = cd(c).ac; v = 10 + mod(c,"des") + (extra ? mod(c, extra) : 0); }
    else v = baseAC + Math.min(mod(c,"des"), cap);
    return v + (c.shield && !(c.armor === "defesa" && c.cls === "Monge") ? 2 : 0) + (+c.acMisc||0);
  }
  const initiative = c => mod(c,"des") + (c.ed === "2024" && /Alerta/.test(c.feat || featOf(c)) ? prof(c) : 0);
  function featOf(c){ return c.ed === "2024" && BG24[c.bg] ? BG24[c.bg][2] : ""; }
  function speedOf(c){
    if (c.speed) return c.speed;
    const v = (subrOf(c) || [])[2] || (c.ed === "2024" ? SPECIES24[c.species] : (RACES14[c.species]||[])[0]);
    return v ? String(v).replace(".", ",") + " m" : "9 m";
  }
  function slotsOf(c){
    const d = cd(c), L = Math.max(1, Math.min(20, c.lvl));
    if (!d.cast) return null;
    if (d.kind === "pact"){
      const n = L >= 17 ? 4 : L >= 11 ? 3 : L >= 2 ? 2 : 1;
      const lv = L >= 9 ? 5 : Math.ceil(L/2);
      return {pact:true, n, lv};
    }
    let eff = L;
    if (d.kind === "halfup") eff = Math.ceil(L/2);
    if (d.kind === "half") eff = c.ed === "2024" ? Math.ceil(L/2) : (L < 2 ? 0 : Math.floor(L/2));
    return {pact:false, row: SLOTS[eff] || []};
  }
  function bgCheck(c){
    if (c.ed !== "2024" || !BG24[c.bg]) return "";
    const vals = BG24[c.bg][0].split(" ").map(a => +(c.bgasi[a]||0)).sort().join(",");
    if (vals === "0,1,2" || vals === "1,1,1") return "";
    return "Distribua +2 e +1, ou +1 nos três.";
  }
  function pointBuy(c){
    let t = 0;
    for (const a of AB){ const v = +c.base[a]; if (!(v in PB)) return null; t += PB[v]; }
    return t;
  }

  /* ---------- formulário ---------- */
  const inp = (k, v, attrs = "") => '<input data-k="' + k + '" value="' + esc(v) + '" ' + attrs + '>';
  const num = (k, v, attrs = "") => '<input type="number" data-k="' + k + '" value="' + esc(v) + '" ' + attrs + '>';
  const sel = (k, opts, v) => '<select data-k="' + k + '">' + opts.map(o => Array.isArray(o) ? '<option value="' + esc(o[0]) + '"' + (o[0] == v ? " selected" : "") + '>' + esc(o[1]) + '</option>' : '<option' + (o == v ? " selected" : "") + '>' + esc(o) + '</option>').join("") + '</select>';
  const ROLL = /^(mod-|sv-|sk-|atk-|dmg-|oat-|osk-|oatk-|odmg-)|^(init|satk|oini)$/;
  const out = (id, cls = "") => ROLL.test(id)
    ? '<span class="o rl ' + cls + '" data-out="' + id + '" role="button" tabindex="0" title="Clique para rolar"></span>'
    : '<span class="o ' + cls + '" data-out="' + id + '"></span>';

  function renderSheet(){
    if (C().ed === "op") return opRender(C());
    const c = C(), ed = c.ed, d = cd(c);
    const bgs = ed === "2024" ? Object.keys(BG24) : Object.keys(BG14);
    const sp = ed === "2024" ? Object.keys(SPECIES24) : Object.keys(RACES14);
    const clsSk = classSkills(c.cls, ed);
    const P = {};
    P.id = '<section class="csb cs-id"><h2>Identidade</h2><div class="g">' +
      '<label>Sistema' + sel("ed", [["2024","D&D 5.5 (2024)"],["2014","D&D 5.0 (2014)"],["op","Ordem Paranormal"]], ed) + '</label>' +
      '<label class="w3">Nome' + inp("name", c.name) + '</label>' +
      '<label class="w2">Jogador' + inp("player", c.player) + '</label>' +
      '<label class="w2">Classe' + sel("cls", withEmpty(classList(ed), "Escolha a classe"), c.cls) + '</label>' +
      '<label class="w2">Subclasse' + listSel(c, "sub", subList(c), "Escolha a classe primeiro") + '</label>' +
      '<label>Nível' + num("lvl", c.lvl, 'min="1" max="20"') + '</label>' +
      '<label class="w2">' + (ed === "2024" ? "Espécie" : "Raça") + listSel(c, "species", sp, "") + '</label>' +
      '<label class="w2">' + (ed === "2024" ? "Linhagem" : "Sub-raça") + listSel(c, "subrace", subrList(c).map(x => x[0]), c.species ? "Sem sub-raça" : "Escolha a " + (ed === "2024" ? "espécie" : "raça")) + '</label>' +
      '<label class="w2">Antecedente' + listSel(c, "bg", bgs, "") + '</label>' +
      '<label class="w2">Alinhamento' + listSel(c, "align", ALIGN, "") + '</label>' +
      (ed === "2024" ? '<label class="w3">Talento de origem' + listSel(Object.assign({}, c, {feat: c.feat || featOf(c)}), "feat", [...new Set(Object.values(BG24).map(b => b[2]))].sort((a, b) => a.localeCompare(b)), "") + '</label>' : "") +
      '</div></section>';

    // retrato (coluna da esquerda) e história
    P.hero = '<section class="csb cs-hero"><h2><span>Nível ' + c.lvl + '</span><em>' + (ed === "2024" ? "D&D 5.5" : "D&D 5.0") + '</em></h2>' +
      '<div class="pt">' + (c.img ? '<img src="' + c.img + '" alt="Retrato de ' + esc(c.name) + '">' : '<div class="pt-empty">Sem retrato</div>') + '</div>' +
      '<div class="hero-n" data-out="hero-name"></div><div class="hero-s" data-out="hero-sub"></div>' +
      '<div class="bt pt-bt"><label class="pt-up">' + (c.img ? "Trocar retrato" : "Escolher retrato") + '<input type="file" accept="image/*" id="pt-file" hidden></label>' +
        (c.img ? '<button type="button" data-act="delimg">Tirar</button>' : '') + '</div></section>';
    P.lore = '<section class="csb cs-lore"><h2>História</h2>' +
      '<textarea class="lore" data-k="lore" rows="12" placeholder="De onde veio, o que perdeu, o que procura, quem deixou para trás…">' + esc(c.lore || "") + '</textarea></section>';

    // atributos
    P.ab = '<section class="csb cs-ab"><h2>Atributos</h2><div class="radar" id="radar" aria-hidden="true"></div><div class="abs">' + AB.map(a => {
      const bonusCell = ed === "2024"
        ? (BG24[c.bg] && BG24[c.bg][0].split(" ").includes(a) ? sel("bgasi." + a, [["0","—"],["1","+1"],["2","+2"]], String(c.bgasi[a]||0)) : '<span class="o dim">—</span>')
        : num("bonus." + a, c.bonus[a], 'min="-5" max="5"');
      return '<div class="ab"><div class="abn" title="' + ABN[a] + '">' + ABS[a] + '</div>' + out("mod-" + a, "big") +
        '<div class="abrow"><label>Base' + num("base." + a, c.base[a], 'min="1" max="30"') + '</label><label>' + (ed === "2024" ? "Antec." : "Raça") + bonusCell + '</label></div>' +
        '<div class="abt">Valor ' + out("sc-" + a) + '</div></div>';
    }).join("") + '</div><p class="note" data-out="abnote"></p>' +
      '<div class="bt"><button type="button" data-act="std"' + (STD[c.cls] ? "" : " hidden") + '>Usar a sugestão da classe</button></div>' +
      (ed === "2014" && RACES14[c.species] ? '<div class="bt"><button type="button" data-act="race">Aplicar bônus de ' + esc(c.subrace || c.species) + '</button></div>' : "") +
      '</section>';

    // combate
    P.cb = '<section class="csb cs-cb"><h2>Combate</h2><div class="stats">' +
      '<div class="st"><span>CA</span>' + out("ac","big") + '</div>' +
      '<div class="st"><span>Iniciativa</span>' + out("init","big") + '</div>' +
      '<div class="st"><span>Deslocamento</span><input class="bigin" data-k="speed" placeholder="' + esc(speedOf({...c, speed:""})) + '" value="' + esc(c.speed) + '"></div>' +
      '<div class="st"><span>Proficiência</span>' + out("prof","big") + '</div>' +
      '<div class="st"><span>Percepção passiva</span>' + out("pp","big") + '</div>' +
      '</div><div class="g">' +
      '<label class="w2">Armadura' + sel("armor", Object.entries(ARMOR).map(([k,v]) => [k, v[0]]), c.armor) + '</label>' +
      '<label class="inl"><input type="checkbox" data-k="shield"' + (c.shield ? " checked" : "") + '> Escudo</label>' +
      '<label>Bônus na CA' + num("acMisc", c.acMisc) + '</label>' +
      '</div><div class="hpline"><span>PV</span><b data-out="hpnow"></b></div><div class="hpbar"><i></i></div><div class="hpbox">' +
      '<div class="st"><span>PV máximo</span>' + out("hpmax","big") + '</div>' +
      '<div class="hpdo"><input type="number" min="0" id="hp-amt" placeholder="Valor" aria-label="Valor de dano ou cura">' +
        '<button type="button" class="minus" data-act="hpdmg">Dano</button><button type="button" class="plus" data-act="hpheal">Cura</button>' +
        '<button type="button" data-act="hpfull" title="Volta ao PV máximo">Encher</button></div>' +
      '<label>PV temp.' + num("temp", c.temp) + '</label>' +
      '<label>Cálculo do PV' + sel("hpMode", [["auto","Média automática"],["manual","Manual"]], c.hpMode) + '</label>' +
      (c.hpMode === "manual" ? '<label>PV máx. manual' + num("hpMax", c.hpMax) + '</label>' : "") +
      '<div class="st"><span>Dados de Vida</span>' + out("hd") + '</div>' +
      '<label>Gastos' + num("hdUsed", c.hdUsed, 'min="0"') + '</label>' +
      '<label class="inl"><input type="checkbox" data-k="insp"' + (c.insp ? " checked" : "") + '> ' + (ed === "2024" ? "Inspiração Heroica" : "Inspiração") + '</label>' +
      '<div class="death"><span>Contra morte</span> ✓ ' + [1,2,3].map(n => '<input type="checkbox" data-ds="' + n + '"' + (c.ds >= n ? " checked" : "") + ' aria-label="Sucesso ' + n + '">').join("") +
        ' ✗ ' + [1,2,3].map(n => '<input type="checkbox" data-df="' + n + '"' + (c.df >= n ? " checked" : "") + ' aria-label="Falha ' + n + '">').join("") + '</div>' +
      '</div></section>';

    // salvaguardas e perícias
    P.sv = '<section class="csb cs-sv"><h2>Salvaguardas</h2><div class="saves">' + AB.map(a => '<div class="sv' + (d.saves.includes(a) ? " on" : "") + '"><i></i><span>' + ABN[a] + '</span>' + out("sv-" + a) + '</div>').join("") + '</div></section>';
    P.sk = '<section class="csb cs-sk"><h2>Perícias</h2>' +
      '<p class="note">Clique na bolinha: vazio, proficiente, especialista. ' + (CLASSES[c.cls] ? esc(c.cls) + ' escolhe ' + d.n + ' perícia' + (d.n > 1 ? "s" : "") + ' entre as marcadas com ◆.' : 'Escolha a classe para ver as perícias dela (◆).') + '</p>' +
      '<div class="skills">' + SKILLS.map(([k, n, a]) => '<div class="sk"><button type="button" class="dot s' + (+c.skills[k]||0) + '" data-sk="' + k + '" aria-label="' + n + ': mudar proficiência"></button>' +
        '<span>' + n + (clsSk.includes(k) ? ' <b class="cl" title="Perícia da classe">◆</b>' : "") + ' <small>' + ABS[a] + '</small></span>' + out("sk-" + k) + '</div>').join("") + '</div></section>';

    // ataques
    P.at = '<section class="csb cs-at"><h2>Ataques</h2><div class="atk"><div class="atr h"><span>Nome</span><span>Atributo</span><span>Prof.</span><span>Dano</span><span>Mágico</span><span>Ataque</span><span>Dano total</span><span></span></div>' +
      c.attacks.map((x,i) => '<div class="atr">' + inp("attacks." + i + ".n", x.n, 'placeholder="Espada longa"') +
        sel("attacks." + i + ".ab", [["for","FOR"],["des","DES"],["cast","Conjuração"]], x.ab) +
        '<input type="checkbox" data-k="attacks.' + i + '.prof"' + (x.prof ? " checked" : "") + ' aria-label="Proficiente">' +
        inp("attacks." + i + ".dice", x.dice, 'placeholder="1d8 cortante"') + num("attacks." + i + ".mag", x.mag || 0) +
        out("atk-" + i, "mono") + out("dmg-" + i, "mono") + '<button type="button" class="x" data-act="delatk" data-i="' + i + '" aria-label="Tirar ataque">×</button>' +
        (x.props ? '<small class="atn">' + esc(x.props) + (x.mast ? ' · Maestria: <b>' + esc(x.mast) + '</b>' : '') + '</small>' : '') + '</div>').join("") +
      '</div><div class="bt pick">' + pickSel("pick-wpn", WEAPONS, "Arma do Livro do Jogador…", w => w[0] + " · " + w[1] + " " + w[2]) +
      '<button type="button" data-act="addwpn" class="go">Adicionar arma</button><button type="button" data-act="addatk">+ ataque em branco</button></div>' +
      '<p class="note">A arma entra com o atributo certo (Acuidade usa o maior entre FOR e DES; à distância usa DES), proficiência pela classe e vai também para o equipamento.</p></section>';

    // magia
    const sl = slotsOf(c);
    if (sl){
      const maxLv = sl.pact ? sl.lv : sl.row.length;
      P.mg = '<section class="csb cs-mg"><h2>Magia</h2><div class="stats">' +
        '<div class="st"><span>Atributo</span><b class="big">' + ABS[d.cast] + '</b></div>' +
        '<div class="st"><span>CD de resistência</span>' + out("sdc","big") + '</div>' +
        '<div class="st"><span>Ataque mágico</span>' + out("satk","big") + '</div></div>' +
        '<div class="slots">' + (sl.pact
          ? '<div class="sl"><span>Pacto · ' + sl.lv + 'º círculo</span>' + boxes("p", sl.n, c) + '</div>'
          : sl.row.map((n,i) => '<div class="sl"><span>' + (i+1) + 'º</span>' + boxes(String(i+1), n, c) + '</div>').join("") || '<p class="note">Sem espaços de magia neste nível.</p>') + '</div>' +
        '<div class="g spl">' + ["Truques"].concat(Array.from({length:maxLv}, (_,i) => (i+1) + "º círculo")).map((t,i) =>
          '<label class="w3">' + t + '<textarea data-k="spells.' + i + '" rows="2">' + esc(c.spells[i] || "") + '</textarea></label>').join("") + '</div></section>';
    }

    // resto
    P.eq = '<section class="csb cs-eq"><h2>Equipamento</h2><div class="coins">' +
      [["pc","PC"],["pp","PP"],["pe","PE"],["po","PO"],["pl","PL"]].map(([k,n]) => '<label>' + n + num("coins." + k, c.coins[k]) + '</label>').join("") + '</div>' +
      '<div class="bt pick">' + pickSel("pick-gear", GEAR, "Armadura ou item do Livro do Jogador…", w => w[0] + " · " + (w[4] ? w[4].split(" · ")[0] + " · " : "") + w[2]) +
      '<button type="button" data-act="addgear">Adicionar</button></div>' +
      '<textarea data-k="equip" rows="6" placeholder="Um item por linha">' + esc(c.equip) + '</textarea></section>';
    P.ft = '<section class="csb cs-ft"><h2>Características e talentos</h2><textarea data-k="feats" rows="8" placeholder="Traços da espécie, da classe e talentos">' + esc(c.feats) + '</textarea>' +
      '<h2>Idiomas e proficiências</h2><textarea data-k="langs" rows="3" placeholder="Idiomas, armas, armaduras, ferramentas">' + esc(c.langs) + '</textarea></section>';
    P.nt = '<section class="csb cs-nt"><h2>Personalidade e anotações</h2><textarea data-k="traits" rows="4" placeholder="Personalidade, ideais, vínculos, defeitos">' + esc(c.traits) + '</textarea>' +
      '<textarea data-k="notes" rows="5" placeholder="Anotações livres">' + esc(c.notes) + '</textarea></section>';

    $("sheet").innerHTML =
      '<div class="dash"><div class="col cl">' + P.hero + P.cb + '</div>' +
      '<div class="col cc">' + P.ab + P.lore + '</div>' +
      '<div class="col cr">' + P.id + P.sv + '</div></div>' +
      '<div class="rest">' + P.sk + P.at + (P.mg || "") + P.eq + P.ft + P.nt + '</div>';
    compute();
  }
  function radarSVG(c){
    const W = 300, cx = 150, cy = 140, R = 96, vals = AB.map(a => score(c, a));
    const top = Math.max(20, ...vals);
    const pt = (i, k) => { const ang = -Math.PI / 2 + i * Math.PI / 3; return [cx + Math.cos(ang) * R * k, cy + Math.sin(ang) * R * k]; };
    const poly = k => AB.map((_, i) => pt(i, k).map(n => n.toFixed(1)).join(",")).join(" ");
    let g = "";
    for (let r = 1; r <= 5; r++) g += '<polygon class="rd-g" points="' + poly(r / 5) + '"/>';
    AB.forEach((_, i) => { const [x, y] = pt(i, 1); g += '<line class="rd-g" x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '"/>'; });
    const area = AB.map((a, i) => pt(i, Math.max(0, vals[i]) / top).map(n => n.toFixed(1)).join(",")).join(" ");
    g += '<polygon class="rd-a" points="' + area + '"/>';
    AB.forEach((a, i) => { const [x, y] = pt(i, Math.max(0, vals[i]) / top); g += '<circle class="rd-p" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3"/>'; });
    AB.forEach((a, i) => { const [x, y] = pt(i, 1.2); g += '<text class="rd-t" x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle">' + ABS[a] + ' <tspan class="rd-v">' + vals[i] + '</tspan></text>'; });
    return '<svg viewBox="0 0 ' + W + ' 280" role="img">' + g + '</svg>';
  }
  function boxes(key, n, c){
    const used = +(c.slotsUsed[key]||0);
    return '<span class="boxes">' + Array.from({length:n}, (_,i) => '<input type="checkbox" data-slot="' + key + '|' + (i+1) + '"' + (used > i ? " checked" : "") + ' aria-label="Espaço ' + (i+1) + '">').join("") + '</span>';
  }

  function setOut(id, v){ const el = document.querySelector('[data-out="' + id + '"]'); if (el) el.textContent = v; }
  function compute(){
    if (C().ed === "op"){ opCompute(C()); renderList(); save(); return; }
    const c = C(), d = cd(c), p = prof(c);
    AB.forEach(a => { setOut("mod-" + a, sg(mod(c,a))); setOut("sc-" + a, score(c,a)); setOut("sv-" + a, sg(mod(c,a) + (d.saves.includes(a) ? p : 0))); });
    SKILLS.forEach(([k]) => setOut("sk-" + k, sg(skillTotal(c,k))));
    setOut("ac", ac(c)); setOut("init", sg(initiative(c))); setOut("prof", sg(p));
    setOut("pp", 10 + skillTotal(c, "per"));
    const mx = hpMax(c); setOut("hpmax", mx || "—");
    const cur = c.hp == null ? mx : Math.max(0, Math.min(mx, +c.hp));
    const hb = document.querySelector(".hpbar i"); if (hb) hb.style.width = (mx ? Math.round(cur / mx * 100) : 0) + "%";
    setOut("hpnow", mx ? cur + " / " + mx : "—");
    setOut("hero-name", c.name || "Sem nome");
    setOut("hero-sub", [c.cls || "Sem classe", c.sub, c.subrace || c.species].filter(Boolean).join(" · "));
    const rd = $("radar"); if (rd) rd.innerHTML = radarSVG(c);
    setOut("hd", CLASSES[c.cls] ? Math.max(0, c.lvl - (+c.hdUsed||0)) + "/" + c.lvl + " d" + d.hd : "—");
    if (d.cast){ setOut("sdc", 8 + p + mod(c, d.cast)); setOut("satk", sg(p + mod(c, d.cast))); }
    c.attacks.forEach((x,i) => {
      const a = x.ab === "cast" ? (d.cast || "int") : x.ab, m = mod(c, a), mg = +x.mag || 0;
      setOut("atk-" + i, sg(m + (x.prof ? p : 0) + mg));
      setOut("dmg-" + i, x.dice ? (x.dice.replace(/^(\S+)/, "$1" + (m + mg ? " " + sg(m + mg) : ""))) : "");
    });
    const notes = [];
    const pb = pointBuy(c); if (pb !== null) notes.push("Compra de pontos: " + pb + "/27" + (pb > 27 ? " (passou)" : ""));
    const bgm = bgCheck(c); if (bgm) notes.push(bgm);
    if (c.ed === "2024" && c.bg && !BG24[c.bg]) notes.push("Antecedente fora da lista: ajuste os bônus na base.");
    const sd = STD[c.cls];
    notes.push(sd ? "Sugestão para " + c.cls + ": " + AB.map((a, i) => ABS[a] + " " + sd[i]).join(", ") + "." : "Sugestão: arranjo padrão 15, 14, 13, 12, 10, 8, ou compra de pontos (27 pontos, de 8 a 15). Escolha a classe para ver a ordem certa.");
    const ab = document.querySelector('[data-act="std"]'); if (ab) ab.hidden = !sd;
    setOut("abnote", notes.join(" · "));
    renderList();
    save();
  }
  function renderList(){
    $("ch-list").innerHTML = D.chars.map(c => '<button type="button" role="listitem" class="item" data-ch="' + c.id + '" aria-current="' + (c.id === D.cur) + '">' +
      '<i class="dot" style="background:var(--ward)"></i><span>' + esc(c.name || "Sem nome") + '</span><em>' + esc(c.cls || "Sem classe") + ' ' + (c.ed === "op" ? "NEX " + c.nex + "% · OP" : c.lvl + ' · ' + (c.ed === "2024" ? "5.5" : "5.0")) + '</em></button>').join("");
  }

  /* ---------- eventos ---------- */
  function setPath(obj, path, v){
    const ks = path.split("."); let o = obj;
    for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
    o[ks[ks.length-1]] = v;
  }
  const NUMK = /^(lvl|acMisc|hpMax|temp|hdUsed|hp|nex|defMisc|pvMisc|peMisc|sanMisc|pp)$|^(base|bonus|coins|at)\.|^attacks\.\d+\.mag$|^inv\.\d+\.esp$/;
  const STRUCT = ["ed","cls","lvl","hpMode","bg","species","subrace","nex","patente","prot"];
  const sheet = $("sheet");
  function onField(e){
    const t = e.target, k = t.dataset.k; if (!k) return;
    const c = C();
    let v = t.type === "checkbox" ? t.checked : t.value;
    if (NUMK.test(k) && t.type !== "checkbox"){ v = v === "" ? (k === "hp" ? null : 0) : +v; if (k === "lvl") v = Math.min(20, Math.max(1, v || 1)); }
    if (k.startsWith("bgasi.")) v = +v;
    setPath(c, k, v);
    if (k === "ed" && e.type === "change"){
      if (c.ed === "op"){ opDefaults(c); if (!OCLS[c.cls]) c.cls = ""; }
      else if (c.cls && !classList(c.ed).includes(c.cls)) c.cls = c.cls === "Guardião" ? "Patrulheiro" : c.cls === "Patrulheiro" ? "Guardião" : "";
    }
    if (c.ed === "op" && k === "cls" && e.type === "change") opApplyClass(c);
    if (c.ed === "op" && /^opAtk\.\d+\.per$/.test(k)) { const x = c.opAtk[+k.split(".")[1]]; x.forca = v === "luta"; renderSheet(); return; }
    if (k === "bg" && e.type === "change") applyBgSkills(c);
    if (t.dataset.list && t.tagName === "SELECT"){ c["_o_" + k] = v === "__outra"; if (v === "__outra") c[k] = ""; }
    if ((k === "cls" || k === "ed") && e.type === "change"){ c._o_sub = false; if (c.sub && !subList(c).includes(c.sub)) c.sub = ""; }
    if ((k === "species" || k === "ed") && e.type === "change"){ c._o_subrace = false; if (c.subrace && !subrList(c).some(x => x[0] === c.subrace)) c.subrace = ""; }
    if (k === "ed" && e.type === "change"){ c._o_species = c._o_bg = false; }
    if (t.dataset.list && t.tagName === "SELECT"){ if (k === "bg" && v !== "__outra" && c.ed !== "op") applyBgSkills(c); if (k === "origem" && v !== "__outra") opApplyOrigin(c); renderSheet(); if (c["_o_" + k]) document.querySelector('.other-in[data-k="' + k + '"]')?.focus(); return; }
    if (e.type === "change" && STRUCT.includes(k)) renderSheet(); else compute();
  }
  function applyBgSkills(c){
    const s = c.ed === "2024" ? (BG24[c.bg]||[])[1] : BG14[c.bg];
    if (s) s.split(" ").forEach(k => { if (!c.skills[k]) c.skills[k] = 1; });
    if (c.ed === "2024") c.bgasi = {};
  }
  sheet.addEventListener("input", onField);
  function loadImg(file){
    if (!file || !/^image\//.test(file.type)) { toast("Escolha um arquivo de imagem."); return; }
    const r = new FileReader();
    r.onload = () => { const im = new Image(); im.onload = () => {
      const max = 480, k = Math.min(1, max / Math.max(im.width, im.height));
      const cv = document.createElement("canvas"); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
      cv.getContext("2d").drawImage(im, 0, 0, cv.width, cv.height);
      C().img = cv.toDataURL("image/jpeg", .85); renderSheet(); toast("Imagem salva na ficha.");
    }; im.onerror = () => toast("Não deu para abrir essa imagem."); im.src = r.result; };
    r.readAsDataURL(file);
  }
  sheet.addEventListener("change", e => {
    const t = e.target, c = C();
    if (t.id === "pt-file"){ loadImg(t.files[0]); return; }
    if (t.dataset.ds){ c.ds = t.checked ? +t.dataset.ds : +t.dataset.ds - 1; renderSheet(); return; }
    if (t.dataset.df){ c.df = t.checked ? +t.dataset.df : +t.dataset.df - 1; renderSheet(); return; }
    if (t.dataset.slot){ const [k,n] = t.dataset.slot.split("|"); c.slotsUsed[k] = t.checked ? +n : +n - 1; renderSheet(); return; }
    onField(e);
  });
  function rollOut(t){
    if (!window.Dados) return;
    if (C().ed === "op") return opRoll(C(), t.dataset.out);
    const c = C(), id = t.dataset.out, d = cd(c), p = prof(c);
    let m;
    if ((m = id.match(/^mod-(\w+)$/))) return Dados.d20("Teste de " + ABN[m[1]], mod(c, m[1]));
    if ((m = id.match(/^sv-(\w+)$/))) return Dados.d20("Salvaguarda de " + ABN[m[1]], mod(c, m[1]) + (d.saves.includes(m[1]) ? p : 0));
    if ((m = id.match(/^sk-(\w+)$/))) { const sk = SKILLS.find(x => x[0] === m[1]); return Dados.d20(sk ? sk[1] : m[1], skillTotal(c, m[1])); }
    if (id === "init") return Dados.d20("Iniciativa", initiative(c));
    if (id === "satk") return Dados.d20("Ataque mágico", p + mod(c, d.cast || "int"));
    if ((m = id.match(/^(atk|dmg)-(\d+)$/))){
      const x = c.attacks[+m[2]]; if (!x) return;
      const a = x.ab === "cast" ? (d.cast || "int") : x.ab, am = mod(c, a), mg = +x.mag || 0;
      const dm = String(x.dice || "").trim().match(/^(\S+)\s*(.*)$/);
      const dmg = dm ? {expr: dm[1] + (am + mg ? (am + mg > 0 ? "+" : "") + (am + mg) : ""), type: dm[2]} : null;
      const name = x.n || "Ataque";
      if (m[1] === "atk") return Dados.d20(name, am + (x.prof ? p : 0) + mg, dmg);
      if (dmg && !Dados.roll("Dano · " + name, dmg.expr, dmg.type)) toast("Não entendi o dano \"" + x.dice + "\". Use algo como 1d8 cortante.");
    }
  }
  sheet.addEventListener("keydown", e => { if (e.target.id === "hp-amt" && e.key === "Enter"){ e.preventDefault(); sheet.querySelector('[data-act="hpdmg"]').click(); return; } const t = e.target.closest(".rl"); if (t && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); rollOut(t); } });
  sheet.addEventListener("click", e => {
    const r = e.target.closest(".rl"); if (r) { rollOut(r); return; }
    const b = e.target.closest("button"); if (!b) return;
    const c = C();
    if (c.ed === "op" && opClick(c, b)) return;
    if (b.dataset.sk){ const k = b.dataset.sk; c.skills[k] = ((+c.skills[k]||0) + 1) % 3; b.className = "dot s" + c.skills[k]; compute(); return; }
    const act = b.dataset.act;
    if (act === "addatk"){ c.attacks.push({n:"", ab:"for", prof:true, dice:"", mag:0}); renderSheet(); }
    else if (act === "addwpn"){
      const name = $("pick-wpn").value; if (!WPN[name]) { toast("Escolha uma arma na lista."); return; }
      const {w, ranged} = WPN[name];
      const ab = /Acuidade/.test(w[3]) ? (mod(c,"des") > mod(c,"for") ? "des" : "for") : ranged ? "des" : "for";
      c.attacks.push({n:w[0], ab, prof: weaponProf(c, w[0]), dice: w[1] + " " + w[2], mag:0, props:w[3], mast:w[4]});
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + w[0] + " (" + w[5] + ", " + w[6] + ")";
      renderSheet(); toast(w[0] + " adicionada aos ataques e ao equipamento.");
    }
    else if (act === "addgear"){
      const name = $("pick-gear").value; if (!name) { toast("Escolha um item na lista."); return; }
      const g = Object.values(GEAR).flat().find(x => x[0] === name);
      c.equip = (c.equip ? c.equip.replace(/\s+$/, "") + "\n" : "") + g[0] + " (" + (g[4] ? g[4] + ", " : "") + g[1] + ", " + g[2] + ")";
      if (g[3] === "escudo") c.shield = true; else if (g[3]) c.armor = g[3];
      renderSheet(); toast(g[3] ? g[0] + " vestida e adicionada ao equipamento. A CA já foi atualizada." : g[0] + " adicionado ao equipamento.");
    }
    else if (act === "delimg"){ c.img = ""; renderSheet(); }
    else if (act === "delatk"){ c.attacks.splice(+b.dataset.i, 1); renderSheet(); }
    else if (act === "hpdmg" || act === "hpheal" || act === "hpfull"){
      const n = Math.max(0, parseInt(($("hp-amt") || {}).value, 10) || 0), mx = hpMax(c), now = c.hp ?? mx;
      if (act === "hpfull"){ c.hp = null; toast("PV cheio: " + mx + "."); }
      else if (!n){ toast("Digite o valor primeiro."); return; }
      else if (act === "hpdmg"){ let r = n; const t = Math.min(+c.temp || 0, r); c.temp = (+c.temp || 0) - t; r -= t; c.hp = Math.max(0, now - r);
        toast("−" + n + (t ? " (" + t + " no temporário)" : "") + ": " + now + " → " + c.hp + (c.hp === 0 ? ". Caiu: faça testes contra a morte." : ".")); }
      else { c.hp = Math.min(mx, now + n); if (c.hp === mx) c.hp = null; toast("+" + n + ": " + now + " → " + (c.hp ?? mx) + "."); if (now === 0){ c.ds = 0; c.df = 0; } }
      save(); renderSheet(); return;
    }
    else if (act === "std"){ const sd = STD[c.cls]; if (sd){ AB.forEach((a, i) => c.base[a] = sd[i]); renderSheet(); toast("Atributos do " + c.cls + " aplicados: " + AB.map((a, i) => ABS[a] + " " + sd[i]).join(", ") + "."); } }
    else if (act === "race"){ const r = RACES14[c.species], sr = (subrOf(c) || [])[1] || {}; if (r){ const rb = c.subrace === "Humano Variante" ? {} : r[1]; AB.forEach(a => c.bonus[a] = (rb[a] || 0) + (sr[a] || 0)); renderSheet(); toast("Bônus aplicado." + (c.species === "Meio-Elfo" ? " Meio-Elfo escolhe mais dois +1: ponha no campo Raça de cada atributo." : c.subrace === "Humano Variante" ? " Humano Variante: ponha +1 em dois atributos na linha Racial." : "")); } }
  });
  $("ch-list").addEventListener("click", e => { const b = e.target.closest("[data-ch]"); if (!b) return; D.cur = b.dataset.ch; renderSheet(); });
  $("ch-new").onclick = () => { const c = blank(C()?.ed); D.chars.unshift(c); D.cur = c.id; renderSheet(); };
  $("ch-dup").onclick = () => { const c = JSON.parse(JSON.stringify(C())); c.id = uid(); c.name += " (cópia)"; D.chars.unshift(c); D.cur = c.id; renderSheet(); };
  $("ch-del").onclick = () => $("ch-del-ask").hidden = false;
  $("ch-del-no").onclick = () => $("ch-del-ask").hidden = true;
  $("ch-del-yes").onclick = () => { D.chars = D.chars.filter(c => c.id !== D.cur); if (!D.chars.length) D.chars = [blank()]; D.cur = D.chars[0].id; $("ch-del-ask").hidden = true; renderSheet(); };

  async function copy(text, ok){
    try { await navigator.clipboard.writeText(text); toast(ok); }
    catch(e){ $("ch-imp-box").hidden = false; $("ch-imp-text").value = text; $("ch-imp-text").select(); toast("Copie com Ctrl+C: o texto está selecionado na caixa."); }
  }
  function markdown(c){
    if (c.ed === "op") return opMarkdown(c);
    const d = cd(c), p = prof(c), sl = slotsOf(c);
    const L = [];
    L.push("---","tipo: Personagem","sistema: D&D " + (c.ed === "2024" ? "5.5 (2024)" : "5.0 (2014)"),"jogador: " + (c.player || ""),"classe: " + c.cls + (c.sub ? " (" + c.sub + ")" : ""),"nivel: " + c.lvl,"pv: " + hpMax(c),"status: Ativo","tags:","  - rpg","base: \"[[RPG/RPG.base]]\"","---","");
    L.push("# " + c.name, "");
    L.push("**" + (c.ed === "2024" ? "Espécie" : "Raça") + ":** " + c.species + (c.subrace ? " (" + c.subrace + ")" : "") + "  ", "**Antecedente:** " + c.bg + (c.ed === "2024" ? " (talento: " + (c.feat || featOf(c)) + ")" : "") + "  ", "**Alinhamento:** " + (c.align || "—"), "");
    L.push("| CA | Iniciativa | Deslocamento | PV | Proficiência | Percepção passiva |","|---:|---:|---:|---:|---:|---:|",
      "| " + ac(c) + " | " + sg(initiative(c)) + " | " + speedOf(c) + " | " + hpMax(c) + " | " + sg(p) + " | " + (10 + skillTotal(c,"per")) + " |", "");
    L.push("| Atributo | Valor | Mod | Salvaguarda |","|---|---:|---:|---:|");
    AB.forEach(a => L.push("| " + ABN[a] + " | " + score(c,a) + " | " + sg(mod(c,a)) + " | " + sg(mod(c,a) + (d.saves.includes(a) ? p : 0)) + (d.saves.includes(a) ? " ●" : "") + " |"));
    L.push("", "**Perícias:** " + SKILLS.filter(([k]) => +c.skills[k]).map(([k,n]) => n + " " + sg(skillTotal(c,k)) + (+c.skills[k] === 2 ? " (especialista)" : "")).join(", "), "");
    if (c.attacks.length){
      L.push("### Ataques","| Ataque | Bônus | Dano |","|---|---:|---|");
      c.attacks.forEach(x => { const a = x.ab === "cast" ? (d.cast||"int") : x.ab, m = mod(c,a), mg = +x.mag||0; L.push("| " + (x.n||"—") + " | " + sg(m + (x.prof ? p : 0) + mg) + " | " + (x.dice ? x.dice.replace(/^(\S+)/, "$1" + (m+mg ? " " + sg(m+mg) : "")) : "") + " |"); });
      L.push("");
    }
    if (sl){
      L.push("### Magia", "**CD:** " + (8 + p + mod(c,d.cast)) + " · **Ataque:** " + sg(p + mod(c,d.cast)) + " · **Espaços:** " + (sl.pact ? sl.n + " de " + sl.lv + "º círculo (pacto)" : sl.row.map((n,i) => (i+1) + "º " + n).join(", ")), "");
      Object.keys(c.spells).sort().forEach(i => { if ((c.spells[i]||"").trim()) L.push("**" + (+i === 0 ? "Truques" : i + "º círculo") + ":** " + c.spells[i].trim().replace(/\n+/g, ", "), ""); });
    }
    if (c.feats.trim()) L.push("### Características e talentos", c.feats.trim(), "");
    if (c.equip.trim()) L.push("### Equipamento", c.equip.trim().split("\n").map(l => "- " + l.replace(/^-\s*/, "")).join("\n"), "", "**Moedas:** " + ["pc","pp","pe","po","pl"].map(k => c.coins[k] + " " + k.toUpperCase()).join(" · "), "");
    if (c.langs.trim()) L.push("### Idiomas e proficiências", c.langs.trim(), "");
    if ((c.lore || "").trim()) L.push("### História", c.lore.trim(), "");
    if (c.traits.trim()) L.push("### Personalidade", c.traits.trim(), "");
    if (c.notes.trim()) L.push("### Anotações", c.notes.trim(), "");
    return L.join("\n");
  }
  $("ch-md").onclick = () => copy(markdown(C()), "Ficha copiada. Cole numa nota nova do Obsidian.");
  $("ch-json").onclick = () => copy(JSON.stringify(D.chars), "Backup de " + D.chars.length + " ficha(s) copiado.");
  $("ch-imp").onclick = () => { $("ch-imp-box").hidden = false; $("ch-imp-text").value = ""; $("ch-imp-text").focus(); };
  $("ch-imp-no").onclick = () => $("ch-imp-box").hidden = true;
  $("ch-imp-ok").onclick = () => {
    try {
      const arr = [].concat(JSON.parse($("ch-imp-text").value)).filter(x => x && x.base && "cls" in x);
      if (!arr.length) throw 0;
      arr.forEach(x => { const b = blank(x.ed); D.chars.unshift(Object.assign(b, x, {id:uid()})); });
      D.cur = D.chars[0].id; $("ch-imp-box").hidden = true; renderSheet(); toast(arr.length + " ficha(s) importada(s).");
    } catch(e){ toast("Esse texto não é um backup de fichas."); }
  };

  if (D.chars.length === 1 && !Object.keys(D.chars[0].skills).length) applyBgSkills(D.chars[0]);
  renderSheet();
})();
