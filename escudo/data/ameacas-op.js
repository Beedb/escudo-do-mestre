/* Ordem Paranormal, livro básico cap. 7: ameaças (nome|VD|elemento|Defesa|PV) */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.data = ESCUDO.data || {};
ESCUDO.data.combate = Object.assign(ESCUDO.data.combate || {}, {
  OPTYPES: {Mu:"Mundano",S:"Sangue",Mo:"Morte",C:"Conhecimento",E:"Energia",Me:"Medo"},
  OPMON_RAW: `Bandido|10|Mu|14|8
Capanga|20|Mu|13|17
Soldado de Aluguel|40|Mu|18|25
Assassino|80|Mu|26|90
Comandante Mercenário|120|Mu|29|145
Cultista Iniciado|20|Mu|16|15
Cultista Investido|40|Mu|17|35
Líder de Culto|140|Mu|27|150
Policial|20|Mu|19|15
Policial de Elite|60|Mu|27|40
Chefe de Polícia|100|Mu|25|105
Cão de Guarda|10|Mu|14|12
Enxame de Abelhas|10|Mu|15|10
Enxame de Ratos|10|Mu|13|15
Jacaré|40|Mu|16|40
Javaporco|20|Mu|14|35
Onça-pintada|40|Mu|16|55
Sucuri|40|Mu|16|68
Aberração de Carne|40|S|19|70
Aniquilação|380|S|58|1200
Carente|300|S|40|700
Dama de Sangue|60|S|20|105
Enpap-X|180|S|36|360
Kerberos|340|S|46|1150
Minotauro|280|S|44|750
Mulher Afogada|140|S|28|240
Titã de Sangue|220|S|35|550
Zumbi de Sangue|20|S|17|45
Zumbi de Sangue Bestial|100|S|23|200
O Diabo|400|S|66|1666
Aracnasita|80|Mo|23|140
Carniçal Preto|200|Mo|38|400
Ceifador Espiral|380|Mo|58|999
Enraizado|120|Mo|28|140
Escutado|160|Mo|29|290
Esqueleto de Lodo|20|Mo|14|40
Marionete|280|Mo|40|700
Xipófaga|240|Mo|35|400
Sempiternal|360|Mo|53|990
Succ|40|Mo|20|65
O Deus da Morte|400|Mo|60|2000
Nidere|320|Mo|50|800
Anjo|380|C|57|1111
Bicho-Papão|300|C|41|750
Espreitador|220|C|34|500
Estrangeiro|340|C|50|750
Existido|20|C|13|36
Lembrado|100|C|22|180
Ocioso|260|C|37|390
Parasita de Culpa|60|C|15|90
Rastejador Sombrio|180|C|41|330
Silhueta|360|C|55|500
Vulto|40|C|19|60
Máscara do Desespero|400|C|55|1200
Anárquico|20|E|21|30
Anárquico Descontrolado|120|E|28|120
Anomalia|380|E|0|1000
Anomiático|240|E|41|600
Ciborgue|80|E|25|160
Infecticídio|280|E|25|600
Perturbado de Energia|40|E|19|60
Sukkalgir|160|E|34|220
Telopsia|340|E|48|560
Tempestuoso|360|E|56|950
Viajante|200|E|34|360
Anfitrião|413|E|59|1413
Degolificada|320|Me|45|850`
});
