/* Regras da casa do Ded (conteúdo próprio do mestre), para a Biblioteca. Texto em Markdown. */
window.ESCUDO = window.ESCUDO || {};
ESCUDO.data = ESCUDO.data || {};
ESCUDO.data.casa = [
{n:"Hordas", cat:"combate", s:"Regra da casa · D&D 5.0 e 5.5", md:`> **Ideia central:** uma horda é uma multidão de criaturas fracas que luta como **um único inimigo**: uma iniciativa, uma barra de PV e um ataque por turno. Ela **perde força** conforme os integrantes caem. Os jogadores têm que sentir que enfrentam 12 zumbis, e não um zumbi com 180 PV.

## Resumo de mesa

| Tema | Regra |
|---|---|
| PV | Integrantes × PV de um integrante |
| Integrantes vivos | PV atuais ÷ PV de um integrante, arredondando para cima |
| Turno | Uma iniciativa, um ataque, um alvo |
| Dano | 1 dado da arma para cada 4 integrantes vivos (arredonde para cima), e o bônus de dano soma uma vez por dado |
| Área | Dano normal, sem multiplicar; a horda tem **desvantagem** na salvaguarda |
| Condição de um alvo só | Não pega a horda; em vez disso ela perde 1 integrante |
| Cerco | O espaço da horda e 1,5 m em volta são terreno difícil para os inimigos dela |
| XP | Some a XP dos integrantes e conte **metade** |

## 1. Montar a horda

Use **criaturas iguais** e fracas (ND 1 ou menos). Copie da ficha do livro: CA, deslocamento, salvaguardas, sentidos, resistências, imunidades, vulnerabilidades e o ataque principal.

- **PV da horda** = número de integrantes × PV médio de um integrante.
- **Tamanho:** de 4 a 12 integrantes. Acima de 12, divida em duas hordas.
- **Espaço:** 4 a 6 integrantes ocupam 3 × 3 m; 7 a 12 ocupam 4,5 × 4,5 m. A horda **diminui** conforme perde gente (use a tabela com os integrantes vivos).
- **Integrantes vivos** = PV atuais ÷ PV de um integrante, arredondando para cima. É uma referência visual: não precisa tirar miniatura por miniatura.

## 2. Turno da horda

- **Uma iniciativa** para a horda inteira.
- **Movimento:** o deslocamento da criatura. A horda pode entrar no espaço de inimigos e passar por aberturas onde caiba um integrante.
- **Ataque:** **uma** jogada de ataque, com o bônus da criatura, contra **um** alvo ao alcance da horda. Ela pode trocar de alvo a cada turno, mas nunca ataca todo mundo de uma vez. Quer ameaçar dois personagens ao mesmo tempo? Use duas hordas menores.
- **Ataque de oportunidade:** a horda tem uma reação por rodada, que causa só **1 dado** de dano.

## 3. Dano por integrantes vivos

Cada 4 integrantes vivos (arredonde para cima) valem **1 dado** do ataque da criatura. O bônus de dano soma uma vez por dado. Com 12 zumbis (Pancada 1d8 + 1):

| Integrantes vivos | Dados | Dano da horda de zumbis |
|---|---|---|
| 9 a 12 | 3 | 3d8 + 3 |
| 5 a 8 | 2 | 2d8 + 2 |
| 1 a 4 | 1 | 1d8 + 1 |

A cada 4 integrantes que caem, a horda perde 1 dado. Ela continua perigosa até o fim, mas bate mais fraco quando está quase vencida.

- **Acerto crítico** da horda: dobre os dados, como sempre.
- **Efeitos que vêm junto com o ataque** (paralisia, agarrar, veneno): valem uma vez por acerto, não uma vez por dado.

## 4. Atacando a horda

- **Ataques com arma e magias de alvo único** causam dano normal na barra de PV.
- **Efeitos de área** (*Bola de Fogo*, sopro, explosão) causam o dano **uma vez só**, sem multiplicar pelos integrantes: 28 de dano tira 28 PV. Mas uma multidão não consegue se esquivar inteira: **a horda tem desvantagem nas salvaguardas contra efeitos de área**.
- **Condições de um alvo só** (*Imobilizar Pessoa*, *Enfeitiçar*, Agarrar, Derrubar, Empurrar): a horda não recebe a condição. Se o efeito funcionaria num integrante, a horda **perde PV iguais aos de um integrante**, porque aquela criatura sai da luta. Se a criatura for imune ao efeito, nada acontece.
- **Efeitos de área com condição** (*Medo*, *Teia*, *Onda Trovejante*): se a horda falhar, ela inteira recebe a condição, como uma criatura só.
- **Dano que sobra** não passa para outra horda.
- **Traços da criatura** valem para a horda inteira. Exemplo: com a Fortitude de Morto-vivo do zumbi, a horda faz a salvaguarda quando a barra chegaria a 0 PV e, se passar, fica com 1 PV.

## 5. Cerco, divisão e fim

- **Cerco:** o espaço da horda e 1,5 m em volta dele são **terreno difícil** para os inimigos da horda. Cercar alguém **não dá vantagem** automática: isso deixa a luta punitiva demais.
- **Divisão:** com uma razão na história, o mestre pode partir a horda em duas. Divida os PV atuais e cada metade age na mesma iniciativa.
- **Fim:** com 0 PV, todos os integrantes caem ou se dispersam. Criaturas vivas podem **fugir** quando restarem 1 a 4 integrantes; mortos-vivos sem mente lutam até o fim.

## 6. Dificuldade e XP

Uma horda bate bem mais fraco que as mesmas criaturas soltas: faz **um** ataque em vez de um por criatura, com os mesmos PV somados. Por isso:

- **Para o orçamento do encontro, some a XP dos integrantes e conte metade.**
- Combine a horda com 1 ou 2 monstros normais. Sozinha, ela é só um saco de PV.
- **Cuidado com lutas longas:** 12 integrantes de 15 PV dão 180 PV. Com um grupo de nível baixo, prefira hordas de 6 a 8.

| Situação | Ajuste |
|---|---|
| Grupo com muita magia de área | Mais integrantes, nunca mais CA |
| Grupo de nível 1 ou 2 | Hordas de 4 a 6 e no máximo 2 dados de dano |
| Horda como chefe | Dê um traço especial (agarrar, infectar, explodir ao cair), não mais PV |
| Combate arrastado | Corte integrantes, não o dano dos jogadores |

## 7. Exemplo de ficha: Horda de 12 Zumbis

> **Horda de Zumbis** · *12 Zumbis (Livro dos Monstros 2024, p. 346)*
> **CA** 8 · **PV** 180 (12 × 15) · **Deslocamento** 6 m · **Espaço** 4,5 × 4,5 m
> **Imunidades** Venenoso; envenenado, exaustão · **Sentidos** visão no escuro 18 m
> **XP para o orçamento** 300 (12 × 50 ÷ 2)
>
> ***Fortitude de Morto-vivo.*** Quando a barra chegaria a 0 PV, a horda faz salvaguarda de Constituição (+3) com CD 5 + dano sofrido, a menos que o dano seja radiante ou de acerto crítico. Com sucesso, fica com 1 PV.
> ***Cerco.*** O espaço da horda e 1,5 m em volta são terreno difícil para os inimigos dela.
>
> ***Pancadas.*** *Ataque corpo a corpo:* +3, alcance 1,5 m, um alvo. *Acerto:* 3d8 + 3 com 9 a 12 zumbis, 2d8 + 2 com 5 a 8, 1d8 + 1 com 1 a 4 (dano contundente).

**Em jogo:** quatro aventureiros de nível 4 tiram uns 45 PV por rodada. Na rodada 1 a horda cai de 180 para 135 (9 zumbis, ainda 3d8 + 3). Na rodada 2 vai a 90 (6 zumbis, 2d8 + 2). Na rodada 3 vai a 45 (3 zumbis, 1d8 + 1). Na rodada 4 os últimos caem, se a Fortitude deixar.

## 8. Hordas prontas (Livro dos Monstros 2024)

| Horda | CA | PV de um | Ataque | Dado por 4 integrantes | XP de um |
|---|---|---|---|---|---|
| Zumbis (p. 346) | 8 | 15 | +3 | 1d8 + 1 contundente | 50 |
| Esqueletos (p. 152) | 14 | 13 | +5 corpo a corpo ou arco 24/96 m | 1d6 + 3 perfurante | 50 |
| Carniçais (p. 44) | 12 | 22 | +4 | 1d6 + 2 perfurante + 1d6 necrótico | 200 |

- **Esqueletos:** vulneráveis a dano contundente, então a horda também é.
- **Carniçais:** em vez da Mordida, a horda pode usar a Garra (1d4 + 2 por dado). Se acertar, o alvo faz **uma** salvaguarda de Constituição CD 10 ou fica paralisado até o fim do próximo turno dele. Mortos-vivos e elfos são imunes. Hordas de carniçais são perigosas: use no máximo 6 com grupos até o nível 5.

## Ainda por fazer

- Hordas especiais: agarrar, devorar, infectar.
- Hordas mistas (zumbis com um esqueleto arqueiro no meio).

*Proposta da casa, ainda em teste. Comece com hordas de 4, 8 e 12 antes de fechar os números.*`}
];
