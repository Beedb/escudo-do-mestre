---
tipo: Projeto
projeto: Escudo do Mestre
atualizado: 2026-11-25
tags:
  - rpg
  - ferramenta
---

# Escudo do Mestre: resumo, pendências e prompt para desmembrar

## O que é

`Escudo do Mestre.html` é um site de uma página só, feito para o mestre usar na mesa. Funciona aberto direto do disco, sem servidor. Guarda tudo no `localStorage` do navegador. Tem quatro abas, trocadas pelo endereço (`#combate`, `#itens`, `#fichas`, `#notas`):

| Aba | Para que serve |
|---|---|
| **Combate** | Iniciativa, PV, condições, rodadas, registro. Encontros prontos da Masmorra de Ysolde. Sorteador de encontros para D&D 2024 (orçamento de XP) e Ordem Paranormal (VD contra NEX). Montador de encontros. |
| **Itens** | Cards de itens mágicos (estilo dos anéis da masmorra). Imagem, cargas, raridade. Modelos e categorias 0 a IV de Ordem Paranormal. Copiar Markdown, gerar PNG, backup. |
| **Fichas** | Fichas de D&D 5.0, D&D 5.5 e Ordem Paranormal com cálculo automático. Painel no estilo dashboard: retrato, radar de atributos, história. Dados clicáveis. Exportação para Obsidian. |
| **Anotações** | Pasta de notas no estilo Obsidian: pastas, `[[links]]`, `#tags`, callouts, tabelas, backlinks, busca. Importa uma pasta do Obsidian. |

Também tem: capa e nome da campanha editáveis, painel flutuante de dados (🎲) com histórico e paleta própria (vinho, vermelho, creme, grafite) com tema claro e escuro.

Existem duas saídas do mesmo código:
- **Local:** `RPG/Escudo do Mestre.html`. Tem doctype e os botões "Gerar PDF" e "Baixar PNG".
- **Artifact:** https://claude.ai/artifact/21qBXvUU9TQF81ejS6yuvU, versão 17 (25/11/2026), com a capability `downloads` (para "Baixar modelo .md"). Não tem esses dois botões.

## O que já foi feito

### Combate
- Encontros da Masmorra de Ysolde com CA, PV e quantidade conferidos no Livro dos Monstros 2024.
- Lista de 120 monstros conferidos (nome, ND, tipo, CA, PV) para o sorteio de D&D.
- Ordem Paranormal: 67 ameaças (mundanas, Sangue, Morte, Conhecimento, Energia, Medo) com VD, Defesa e PV do livro básico (cap. 7).
  - O sorteio usa a regra do livro: VD total contra NEX total do grupo. As faixas são ×0,5 fácil, ×1 média, ×1,5 difícil e ×2 extrema.
- Dano, cura, PV temporário e condições. Ordenar iniciativa, esconder derrotados, editar ficha do inimigo, salvar encontros.

### Itens
- Card no visual dos anéis.
- Categoria e raridade, sintonização, cargas, valor, peso, imagem com moldura.
- Ordem Paranormal: 79 modelos do livro (armas, munições, proteções, equipamentos gerais e itens paranormais). Ao criar a partir de um modelo, o card mostra Efeito, Categoria e Espaços.

### Fichas
- **Geral**
  - Ficha nova vem "limpa": sem classe e atributos em 8 (D&D) ou em 1 (OP).
  - Retrato (redimensionado para 480 px) e história.
  - Clique em qualquer número para rolar.
  - Copiar para o Obsidian (Markdown com frontmatter), backup e importação em JSON.
  - Gerar PDF (versão local): sem cabeçalho e rodapé do navegador, retrato pequeno, nome do arquivo igual ao do personagem.
- **D&D 5.0 / 5.5**
  - Listas de seleção, todas com a opção "Outra…" para texto livre: classe, subclasse, espécie ou raça, sub-raça ou linhagem, antecedente, talento de origem e alinhamento.
  - Sugestão de atributos por classe (tabela "Conjunto Padrão por Classe" do LdJ 2024), com botão para aplicar.
  - Compra de pontos, bônus de antecedente (2024) ou raciais com sub-raça (2014).
  - Cálculo automático de CA (armaduras do livro), PV (média, Anão da Colina, Vigoroso), iniciativa (Alerta), proficiência, salvaguardas, perícias com especialização, percepção passiva, CD e ataque de magia, espaços de magia (inclusive pacto).
  - Dano, cura e "Encher" no lugar de digitar o PV atual. O PV temporário é gasto primeiro.
  - As 38 armas do LdJ 2024: ao escolher, o ataque entra com atributo, proficiência e dano certos e a arma vai para o equipamento.
  - Armaduras e equipamentos: ao escolher, CA e escudo são ajustados.
- **Ordem Paranormal**
  - Combatente, Especialista e Ocultista com 5 trilhas cada.
  - 26 origens: as perícias da origem são marcadas sozinhas e o poder aparece.
  - NEX de 5% a 99%, patente e prestígio.
  - PV, PE e SAN calculados por classe, NEX, VIG e PRE. Cada um tem barra, botões de gastar, recuperar e encher, e um campo de ajuste para poderes.
  - Defesa (proteção, escudo e sobrecarga), limite de PE, DT de rituais.
  - 28 perícias com graus (+5, +10, +15). Avisa quando o NEX não permite o grau e conta as perícias treinadas contra o permitido.
  - Atributos: pontos gastos e máximo, radar de 5 pontas.
  - Rolagem própria: N d20, fica o maior. Com atributo 0, rola 2d20 e fica o menor. O número de d20 aparece com o ícone de um d20.
  - Armas do livro (vão para os ataques e o inventário), crítico por margem e multiplicador, Força somada no corpo a corpo.
  - Inventário com espaços, carga (5 × FOR, +2 com mochila militar) e limite por categoria da patente.
- **Painel de dados:** d4 a d100, expressões livres, vantagem e desvantagem (em OP vale ±1d20), crítico dobra os dados (em OP multiplica pelo valor da arma), histórico de 40 rolagens.

### Anotações
- Árvore de pastas, busca por texto ou `#tag`, modos editar, lado a lado e ler.
- Wikilinks que criam a nota que falta, backlinks ("Mencionada em"). Renomear uma nota atualiza os links.
- Importa uma pasta do Obsidian ou arquivos `.md`. Backup em JSON.

### Notas no cofre feitas junto
- `Masmorra de Ysolde - Masmorra.md`: ajustes de nomes e regras.
- `Masmorra de Ysolde - Fichas dos Inimigos.md`: 9 fichas com página do livro.

## Onde estão as coisas

Projeto em `/home/ded/Programação/Escudo do mestre/`. O HTML foi desmembrado em 25/11/2026.

| Caminho (dentro do projeto) | O que é |
|---|---|
| `escudo/index.html` | **Fonte de verdade.** Abre direto do disco, sem build. |
| `escudo/css/`, `escudo/js/`, `escudo/data/` | Estilos, código e tabelas (scripts clássicos, namespace `window.ESCUDO`). A ordem das tags no `index.html` importa. |
| `escudo/ferramentas/bundle.py` | Gera um HTML único: `python3 ferramentas/bundle.py local\|artifact saida.html`. |
| `escudo/testes/` | Testes jsdom (`jsdom@24.1.0`): `node test.js ../index.html`. |
| `Escudo do Mestre - fontes/` | Fontes antigas (com `build.py`). Obsoletas: não editar. |

Fora do projeto: `/home/ded/Obsidian/RPG/Escudo do Mestre.html` é a versão antiga em arquivo único. Os livros estão em `/home/ded/RPG/Sistemas/` e `/home/ded/Programação/Wissenskern von Ded/biblioteca/01 - RPG/`.

**Chaves do `localStorage`** (manter iguais, senão os dados salvos somem):
- `vigilia-inimigos-v2`
- `forja-itens-v1`
- `escudo-fichas-v1`
- `escudo-dados-v1`
- `escudo-campanha-v1`
- `escudo-notas-v1`

## Pendências

### Feito depois do desmembramento
- Dados de Vida (PV "Rolado" e descansos), magias por classe (`data/magias.js`, com Artífice do Caldeirão de Tasha), magias de subclasse (`data/magias-subclasse.js`), equipamento inicial que veste armadura e cria ataques (`data/dnd-equipamento.js`) e o bloco "Como usar". Código em `js/fichas-extras.js`, teste em `testes/extras.js`.
- Ordem Paranormal: listas de poderes de classe, habilidades de trilha e 80 rituais (`data/op-poderes.js`), só os nomes.
- Magias 2024 cruzadas por script com as tabelas das classes (3 que faltavam foram incluídas).
- 5.0: "Artilheiro" virou "Atirador" (Tasha). As subclasses do Patrulheiro viraram os três Conclaves, que é o que está nos PDFs do Livro do Jogador do Ded.
- Sorteio de OP e impressão em PDF conferidos no Brave.

### Conferido em seguida
- Ameaças de OP, no livro "Sigiloso" (332 páginas, em `/home/ded/RPG/Sistemas/Ordem Paranormal/`): VD, Defesa e PV batem. Faltava a Nidere (VD 320), agora incluída: são 67. Anfitrião é impresso como VD 0413 e PV 01413. A Anomalia não tem Defesa no livro. Elementos: 44 conferidos por script e mais alguns olhando a página; nenhuma divergência. As ameaças mundanas não têm elemento.
- Rituais, poderes de classe e habilidades de trilha: nomes cruzados com o livro básico.

### Limites de classe e revisão pelo livro completo
- Referência de OP: o livro completo ("Sigiloso"). Ele difere do PDF de 192 páginas em poderes, rituais e no limite de rituais fora do Ocultista (igual ao Intelecto). `data/op-poderes.js` segue o completo: 81 rituais, poderes de classe atualizados e poderes paranormais.
- D&D: `data/limites.js` limita truques e magias (conhecidas ou preparadas) pelas listas; Mago não tem trava no grimório. Texto digitado nas caixas não é bloqueado, só avisado. Perícias e especialização: só aviso.
- OP: limite de vagas de poder, NEX das trilhas, pré-requisitos de NEX, atributo, poder e elemento (os de perícia aparecem só como texto), círculo e quantidade de rituais.
- Sub-raças e linhagens (5.0 e 5.5) conferidas com os Livros do Jogador; sem mudanças.

### Importar ficha em Markdown
- Aba Fichas: "Importar .md" (um ou vários arquivos), "Baixar modelo .md" (no sistema da ficha aberta) ou colar o texto em "Importar backup ou colar .md". Código em `escudo/js/fichas-md.js`; modelos prontos em `escudo/modelos/`; teste em `testes/md.js`.
- Lê o formato do "Copiar para o Obsidian". Cada importação cria uma ficha nova. O que não está no Markdown fica no padrão (retrato, armadura, escudo, espaços e recursos gastos etc.). No D&D, os atributos entram pelo total.

### Conferência dos dados que faltavam
- Batem com os livros: antecedentes 5.0 e 5.5, bônus raciais e deslocamentos, armaduras, dado de vida/salvaguardas/perícias das classes (5.5 e 5.0), 38 armas 5.5, magias de subclasse 5.5 (fora o Artífice), tabela de perícias de OP. Os 79 modelos de item de OP vêm das mesmas tabelas já conferidas (nome, categoria, espaços); não têm texto de efeito.
- Corrigido: espaços de magia de Paladino e Patrulheiro 5.0 nos níveis ímpares; Falar com Plantas (5.0) voltou ao 3º círculo (a lista do livro diz 3º; a descrição no PDF diz 1º).
- Sem conferência nova: equipamento inicial (foi extraído por script), magias de subclasse 5.0 (idem), Artífice.

### Automação acrescentada
- Cavaleiro Arcano/Místico e Trapaceiro Arcano: magias a partir do 3º nível (lista de Mago, limites e espaços). Escolas da 5.0: só aviso.
- Magia com `*` no fim não conta no limite (espécie, raça, talento).
- Características por nível (`data/caracteristicas.js`), só nomes: 5.5 classe e subclasse; 5.0 só classe; OP classe e trilha. Sem Artífice, sem espécie.
- OP, somados sozinhos: Calejado, Cicatrizes Psicológicas, Dedicação, Patrulha, Casca Grossa, Inventário Otimizado, Reflexos Defensivos, Precognição, Sensitivo, Sangue de Ferro, Potencial Aprimorado, −5 de proteção pesada e de sobrecarga (somados entre si: interpretação, não conferida). Fichas antigas com esses bônus nos campos de ajuste ficam em dobro.
- Requisito de perícia dos poderes agora bloqueia a opção.

### Ainda aberto
- Rolagem horizontal no celular corrigida (fim do `css/fim.css`); medida no Brave de 320 a 1200 px, sem aparelho real.
- OP, modificações de armas e proteções: não estão na ficha. Textos de efeito não conferidos.
- Conferido no livro completo, sem divergências: 26 origens (perícias e nome do poder), tabela de armas, munições, proteções, equipamentos gerais, itens paranormais, patentes, e PV, PE, SAN, perícias e proficiências das 3 classes. Única diferença: a Coronhada aparece no site como categoria 0 (no livro, "—"). A errata 1.2 não muda dados da ficha.
- Sugestões de atributos do Artífice e do Patrulheiro 2014 são próprias. Sub-raças de Aasimar 5.0 não conferidas.
- A janela de impressão do navegador não foi testada.
- No artifact, falta testar num navegador real o download do modelo e a impressão das fichas (Ctrl+P). Os dados salvos nele são separados dos da versão local.

### Layout do PDF das fichas (refeito)
- O PDF da ficha não é mais a tela impressa: `js/ficha-impressa.js` + `css/ficha-impressa.css` montam uma ficha de mesa em A4 (cabeçalho, atributos, combate, perícias na coluna esquerda, ataques/magia/inventário à direita, linhas para anotar). Vale para "Gerar PDF" e Ctrl+P na aba Fichas.
- Conferido pelo PDF gerado no Brave (D&D 5.5 e OP, ficha simples e cheia). 5.0 e a janela de impressão não foram conferidos.

### PDF editável da ficha (25/11/2026)
- Botão "Baixar PDF editável" na aba Fichas (`escudo/js/ficha-pdf.js`, com `pdf-lib` 1.17.1 em `js/vendor/`). Gera A4 com campos preenchíveis; texto que não cabe vai para páginas de continuação.
- Editar um número no PDF não recalcula os outros.
- Ctrl+P continua usando o layout de `ficha-impressa.js`.
- Ainda não publicado no artifact (a versão 17 não tem esse botão).
