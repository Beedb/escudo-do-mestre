/* D&D 5.0 (2014) e 5.5 (2024): perícias, espécies e raças, antecedentes, armaduras, espaços de magia, subclasses e atributos sugeridos */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.data = ESCUDO.data || {};
ESCUDO.data.dnd = Object.assign(ESCUDO.data.dnd || {}, {
  SKILLS: [["acr","Acrobacia","des"],["arc","Arcanismo","int"],["atl","Atletismo","for"],["atu","Atuação","car"],["eng","Enganação","car"],["fur","Furtividade","des"],["his","História","int"],["inm","Intimidação","car"],["inu","Intuição","sab"],["inv","Investigação","int"],["lid","Lidar com Animais","sab"],["med","Medicina","sab"],["nat","Natureza","int"],["per","Percepção","sab"],["prs","Persuasão","car"],["pre","Prestidigitação","des"],["rel","Religião","int"],["sob","Sobrevivência","sab"]],
  SPECIES24: {"Aasimar":9,"Anão":9,"Draconato":9,"Elfo":9,"Gnomo":9,"Golias":10.5,"Humano":9,"Orc":9,"Pequenino":9,"Tiferino":9},
  RACES14: {"Aasimar":[9,{car:2}],"Anão":[7.5,{con:2}],"Draconato":[9,{for:2,car:1}],"Elfo":[9,{des:2}],"Gnomo":[7.5,{int:2}],"Halfling":[7.5,{des:2}],"Humano":[9,{for:1,des:1,con:1,int:1,sab:1,car:1}],"Meio-Elfo":[9,{car:2}],"Meio-Orc":[9,{for:2,con:1}],"Tiefling":[9,{car:2,int:1}]},
  BG24: {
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
  },
  BG14: {"Acólito":"inu rel","Artesão de Guilda":"inu prs","Artista":"acr atu","Charlatão":"eng pre","Criminoso":"eng fur","Eremita":"med rel","Forasteiro":"atl sob","Herói do Povo":"lid sob","Marinheiro":"atl per","Nobre":"his prs","Órfão":"fur pre","Sábio":"arc his","Soldado":"atl inm"},
  ARMOR: {
    "nenhuma":["Sem armadura",10,99],"defesa":["Defesa sem armadura (classe)",10,99],
    "acolchoada":["Acolchoada",11,99],"couro":["Couro",11,99],"batido":["Couro Batido",12,99],
    "peles":["Gibão de Peles",12,2],"camisao":["Cota de Malha Parcial",13,2],"brunea":["Loriga de Escamas",14,2],"peitoral":["Couraça Peitoral",14,2],"meia":["Placas Parcial",15,2],
    "aneis":["Cota de Anéis",14,0],"malha":["Cota de Malha",16,0],"talas":["Armadura de Tala",17,0],"placas":["Placas",18,0]
  },
  SLOTS: [[],[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2],[4,3,3,3,2,1],[4,3,3,3,2,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1],[4,3,3,3,2,1,1,1,1],[4,3,3,3,3,1,1,1,1],[4,3,3,3,3,2,1,1,1],[4,3,3,3,3,2,2,1,1]],
  ALIGN: ["Leal e Bom","Neutro e Bom","Caótico e Bom","Leal e Neutro","Neutro","Caótico e Neutro","Leal e Mau","Neutro e Mau","Caótico e Mau"],
  SUB24: {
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
    "Artífice":["Alquimista","Armeiro","Atirador","Ferreiro de Batalha"]
  },
  SUB14: {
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
    "Patrulheiro":["Conclave da Besta","Conclave do Caçador","Conclave do Rastreador Subterrâneo"],
    "Artífice":["Alquimista","Armeiro","Atirador","Ferreiro de Batalha"]
  },
  STD: {
    "Bárbaro":[15,13,14,10,12,8],"Bardo":[8,14,12,13,10,15],"Bruxo":[8,14,13,12,10,15],"Clérigo":[14,8,13,10,15,12],
    "Druida":[8,12,14,13,15,10],"Feiticeiro":[10,13,14,8,12,15],"Guardião":[12,15,13,8,14,10],"Patrulheiro":[12,15,13,8,14,10],
    "Guerreiro":[15,14,13,8,10,12],"Ladino":[12,15,13,14,10,8],"Mago":[8,12,13,15,14,10],"Monge":[12,15,13,10,14,8],
    "Paladino":[15,10,13,8,12,14],"Artífice":[10,13,14,15,12,8]
  }
});
