/* D&D 2024: armas e equipamentos do Livro do Jogador 2024 (cap. 6) */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.data = ESCUDO.data || {};
ESCUDO.data.dnd = Object.assign(ESCUDO.data.dnd || {}, {
  WEAPONS: {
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
  },
  GEAR: {
    "Armaduras leves": [["Acolchoada","4 kg","5 PO","acolchoada","CA 11 + Des · Furtividade: desvantagem"],["Couro","5 kg","10 PO","couro","CA 11 + Des"],["Couro Batido","6,5 kg","45 PO","batido","CA 12 + Des"]],
    "Armaduras médias": [["Gibão de Peles","6 kg","10 PO","peles","CA 12 + Des (máx. 2)"],["Cota de Malha Parcial","10 kg","50 PO","camisao","CA 13 + Des (máx. 2)"],["Loriga de Escamas","22 kg","50 PO","brunea","CA 14 + Des (máx. 2) · Furtividade: desvantagem"],["Couraça Peitoral","10 kg","400 PO","peitoral","CA 14 + Des (máx. 2)"],["Placas Parcial","20 kg","750 PO","meia","CA 15 + Des (máx. 2) · Furtividade: desvantagem"]],
    "Armaduras pesadas": [["Cota de Anéis","20 kg","30 PO","aneis","CA 14 · Furtividade: desvantagem"],["Cota de Malha","27 kg","75 PO","malha","CA 16 · For 13 · Furtividade: desvantagem"],["Armadura de Tala","30 kg","200 PO","talas","CA 17 · For 15 · Furtividade: desvantagem"],["Placas","32 kg","1.500 PO","placas","CA 18 · For 15 · Furtividade: desvantagem"]],
    "Escudo": [["Escudo","3 kg","10 PO","escudo","+2 na CA"]],
    "Kits": [["Kit de Aventureiro","27,5 kg","10 PO"],["Kit de Explorador de Masmorras","27,5 kg","12 PO"],["Kit de Sacerdote","14,5 kg","33 PO"],["Kit de Erudito","11 kg","40 PO"],["Kit de Assaltante","21 kg","16 PO"],["Kit de Diplomata","19,5 kg","39 PO"],["Kit de Artista","29 kg","40 PO"]],
    "Munição": [["Flechas (20) e Aljava","0,5 kg","1 PO + 1 PO"],["Virotes (20) e Estojo","750 g","1 PO + 1 PO"],["Balas de Funda (20)","750 g","4 PC"]],
    "Consumíveis": [["Poção de Cura (2d4 + 2)","250 g","50 PO"],["Antitoxina","—","50 PO"],["Água Benta","0,5 kg","25 PO"],["Ácido","0,5 kg","25 PO"],["Fogo Alquímico","0,5 kg","50 PO"],["Kit de Curandeiro (10 usos)","1,5 kg","5 PO"],["Rações (1 dia)","1 kg","5 PP"],["Óleo","0,5 kg","1 PP"],["Pergaminho Mágico (Truque)","—","30 PO"],["Pergaminho Mágico (1º Círculo)","—","50 PO"]],
    "Foco de magia": [["Símbolo Sagrado","varia","varia"],["Foco Arcano","varia","varia"],["Foco Druídico","varia","varia"],["Bolsa de Componentes","1 kg","25 PO"]],
    "Aventura": [["Mochila","2,5 kg","2 PO"],["Saco de Dormir","3,5 kg","1 PO"],["Corda","2,5 kg","1 PO"],["Tocha","0,5 kg","1 PC"],["Lanterna Coberta","1 kg","5 PO"],["Caixa para Fogo","0,5 kg","5 PP"],["Cantil (cheio)","2,5 kg","2 PP"],["Pé de Cabra","2,5 kg","2 PO"],["Arpéu","2 kg","2 PO"],["Estrepes (saco)","1 kg","1 PO"],["Esferas de Metal (saco)","1 kg","1 PO"],["Corrente","5 kg","5 PO"],["Grilhões","3 kg","2 PO"],["Cadeado","0,5 kg","10 PO"],["Espelho","250 g","5 PO"],["Kit de Escalada","6 kg","25 PO"],["Tenda","10 kg","2 PO"],["Roupas de Viagem","2 kg","2 PO"],["Rede","1,5 kg","1 PO"]]
  }
});
