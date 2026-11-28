/* Ordem Paranormal, livro básico: perícias, classes e trilhas, origens, patentes, armas e equipamentos */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.data = ESCUDO.data || {};
ESCUDO.data.op = Object.assign(ESCUDO.data.op || {}, {
  OSK: [["acro","Acrobacia","agi"],["ades","Adestramento","pre",1],["arte","Artes","pre",1],["atle","Atletismo","for"],["atua","Atualidades","int"],
    ["cien","Ciências","int",1],["crim","Crime","agi",1],["dipl","Diplomacia","pre"],["enga","Enganação","pre"],["fort","Fortitude","vig"],["furt","Furtividade","agi"],
    ["inic","Iniciativa","agi"],["inti","Intimidação","pre"],["intu","Intuição","pre"],["inve","Investigação","int"],["luta","Luta","for"],["medi","Medicina","int"],
    ["ocul","Ocultismo","int",1],["perc","Percepção","pre"],["pilo","Pilotagem","agi",1],["pont","Pontaria","agi"],["prof","Profissão","int",1],["refl","Reflexos","agi"],
    ["reli","Religião","pre",1],["sobr","Sobrevivência","int"],["tati","Tática","int",1],["tecn","Tecnologia","int",1],["vont","Vontade","pre"]],
  OCLS: {
    "Combatente":{pv:[20,4], pe:[2,2], san:[12,3], extra:1, fixed:[], txt:"Luta ou Pontaria, Fortitude ou Reflexos, mais 1 + Intelecto à escolha", base:2,
      prof:"Armas simples, armas táticas e proteções leves", tr:["Aniquilador","Comandante de Campo","Guerreiro","Operações Especiais","Tropa de Choque"]},
    "Especialista":{pv:[16,3], pe:[3,3], san:[16,4], extra:7, fixed:[], txt:"7 + Intelecto à escolha", base:0,
      prof:"Armas simples e proteções leves", tr:["Atirador de Elite","Infiltrador","Médico de Campo","Negociador","Técnico"]},
    "Ocultista":{pv:[12,2], pe:[4,4], san:[20,5], extra:3, fixed:["ocul","vont"], txt:"Ocultismo e Vontade, mais 3 + Intelecto à escolha", base:2,
      prof:"Armas simples", tr:["Conduíte","Flagelador","Graduado","Intuitivo","Lâmina Paranormal"]}
  },
  ORIG: {
    "Acadêmico":["cien inve","Saber é Poder"],"Agente de Saúde":["intu medi","Técnica Medicinal"],"Amnésico":["","Vislumbres do Passado (duas perícias à escolha do mestre)"],
    "Artista":["arte enga","Magnum Opus"],"Atleta":["acro atle","110%"],"Chef":["fort prof","Ingrediente Secreto"],"Criminoso":["crim furt","O Crime Compensa"],
    "Cultista Arrependido":["ocul reli","Traços do Outro Lado"],"Desgarrado":["fort sobr","Calejado"],"Engenheiro":["prof tecn","Ferramenta Favorita"],
    "Executivo":["dipl prof","Processo Otimizado"],"Investigador":["inve perc","Faro para Pistas"],"Lutador":["luta refl","Mão Pesada"],
    "Magnata":["dipl pilo","Patrocinador da Ordem"],"Mercenário":["inic inti","Posição de Combate"],"Militar":["pont tati","Para Bellum"],
    "Operário":["fort prof","Ferramenta de Trabalho"],"Policial":["perc pont","Patrulha"],"Religioso":["reli vont","Acalentar"],
    "Servidor Público":["intu vont","Espírito Cívico"],"Teórico da Conspiração":["inve ocul","Eu Já Sabia"],"T.I.":["inve tecn","Motor de Busca"],
    "Trabalhador Rural":["ades sobr","Desbravador"],"Trambiqueiro":["crim enga","Impostor"],"Universitário":["atua inve","Dedicação"],"Vítima":["refl vont","Cicatrizes Psicológicas"]
  },
  PAT: {"Recruta":[2,0,0,0,"Baixo"],"Operador":[3,1,0,0,"Médio"],"Agente especial":[3,2,1,0,"Médio"],"Oficial de operações":[3,3,2,1,"Alto"],"Agente de elite":[3,3,3,2,"Ilimitado"]},
  OWPN: {
    "Simples · corpo a corpo":[["Coronhada","0","1d4","x2","—","Impacto",0],["Faca","0","1d4","19","Curto","Corte",1],["Martelo","0","1d6","x2","—","Impacto",1],["Punhal","0","1d4","x3","—","Perfuração",1],
      ["Bastão","0","1d6","x2","—","Impacto",1],["Machete","0","1d6","19","—","Corte",1],["Lança","0","1d6","x2","Curto","Perfuração",1],["Cajado","0","1d6","x2","—","Impacto",2]],
    "Simples · disparo e fogo":[["Arco","0","1d6","x3","Médio","Perfuração",2],["Besta","0","1d8","19","Médio","Perfuração",2],["Pistola","I","1d12","18","Curto","Balístico",1],
      ["Revólver","I","2d6","19/x3","Curto","Balístico",1],["Fuzil de caça","I","2d8","19/x3","Médio","Balístico",2]],
    "Táticas · corpo a corpo":[["Machadinha","0","1d6","x3","Curto","Corte",1],["Nunchaku","0","1d8","x2","—","Impacto",1],["Corrente","0","1d8","x2","—","Impacto",1],
      ["Espada","I","1d8","19","—","Corte",1],["Florete","I","1d6","18","—","Corte",1],["Machado","I","1d8","x3","—","Corte",1],["Maça","I","2d4","x2","—","Impacto",1],
      ["Acha","I","1d12","x3","—","Corte",2],["Gadanho","I","2d4","x4","—","Corte",2],["Katana","I","1d10","19","—","Corte",2],["Marreta","I","3d4","x2","—","Impacto",2],
      ["Montante","I","2d6","19","—","Corte",2],["Motosserra","I","3d6","x2","—","Corte",2]],
    "Táticas · disparo e fogo":[["Arco composto","I","1d10","x3","Médio","Perfuração",2],["Balestra","I","1d12","19","Médio","Perfuração",2],["Submetralhadora","I","2d6","19/x3","Curto","Balístico",1],
      ["Espingarda","I","4d6","x3","Curto","Balístico",2],["Fuzil de assalto","II","2d10","19/x3","Médio","Balístico",2],["Fuzil de precisão","III","2d10","19/x3","Longo","Balístico",2]],
    "Pesadas":[["Bazuca","III","10d8","x2","Médio","Impacto",2],["Lança-chamas","III","6d6","x2","Curto","Fogo",2],["Metralhadora","II","2d12","19/x3","Médio","Balístico",2]]
  },
  OWPN_ALT: {Coronhada:"1d6 com arma de duas mãos", Bastão:"1d8 com duas mãos", Cajado:"1d6/1d6 (arma dupla)", Espada:"1d10 com duas mãos"},
  OGEAR: {
    "Munição":[["Flechas","0",1],["Balas curtas","0",1],["Balas longas","I",1],["Cartuchos","I",1],["Foguete","I",1],["Combustível","I",1]],
    "Proteções":[["Proteção leve","I",2,"Defesa +5"],["Proteção pesada","II",5,"Defesa +10, resistência 2 a balístico, corte, impacto e perfuração, −5 em perícias com carga"],["Escudo","I",2,"Defesa +2, ocupa uma mão"]],
    "Acessórios":[["Kit de perícia","0",1],["Utensílio","I",1],["Vestimenta","I",1]],
    "Explosivos":[["Granada de atordoamento","0",1],["Granada de fragmentação","I",1],["Granada de fumaça","0",1],["Granada incendiária","I",1],["Mina antipessoal","I",1]],
    "Itens operacionais":[["Algemas","0",1],["Arpéu","0",1],["Bandoleira","I",1],["Binóculos","0",1],["Bloqueador de sinal","I",1],["Cicatrizante","I",1],["Corda","0",1],
      ["Equipamento de sobrevivência","0",2],["Lanterna tática","I",1],["Máscara de gás","0",1],["Mochila militar","I",0,"+2 espaços de carga"],["Óculos de visão térmica","I",1],
      ["Pé de cabra","0",1],["Pistola de dardos","I",1],["Pistola sinalizadora","0",1],["Soqueira","0",1],["Spray de pimenta","I",1],["Taser","I",1],["Traje hazmat","I",2]],
    "Itens paranormais":[["Amarras de (elemento)","II",1],["Câmera de aura paranormal","II",1],["Componentes ritualísticos de (elemento)","0",1],["Emissor de pulsos paranormais","II",1],
      ["Escuta de ruídos paranormais","II",1],["Medidor de estabilidade da membrana","II",1],["Scanner de manifestação paranormal de (elemento)","II",1]]
  }
});
