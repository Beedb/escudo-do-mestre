# MIGRAÇÃO PARA PACOTES (começou em 02/12/2026): LEIA PRIMEIRO

Objetivo do usuário: todo sistema vira "pacote" importável, como o Daggerheart. O código fica no GitHub (público) e os textos/tabelas
dos livros ficam em arquivos JSON só no computador, importados em Configurações (guardados no IndexedDB do navegador).
Regras dadas: D&D 5.5 e 5.0 são pacotes SEPARADOS; Satomi e Xyleff são "DLCs não oficiais de D&D" (pacotes próprios que somam ao D&D).

## ATENÇÃO ao trocar de computador
Os pacotes NÃO estão no GitHub (`.gitignore`: `Pacote */*.json`). Copie as pastas `Pacote Daggerheart/`, `Pacote Tormenta20/` e
`Pacote D&D 5.5/` (cada uma com o `... - pacote.json`) para dentro de `escudo-do-mestre/` no outro PC. Sem eles o site abre vazio:
T20 e D&D 5.5 ficam sem classes, magias etc. Abrir o site: Configurações > Pacotes de conteúdo > Importar pacote (um por vez).
Os testes leem esses arquivos direto das pastas `Pacote */` (`escudo/testes/carregar.js`); sem elas os testes de T20/D&D falham.
Nunca commitar os pacotes. Os dados antigos (T20, D&D) continuam no HISTÓRICO do GitHub; reescrever o histórico NÃO foi decidido
(pergunta em aberto para o usuário: reescrever e forçar push, ou deixar).

## Como funciona (feito)
- `js/pacotes.js`: tabela `SIS` com os sistemas (`dh` antigo, com `partes` validadas item a item; `t20` e `dnd55` com `data:true`).
  `ESCUDO.pacotes.todos()` devolve todos os pacotes do IndexedDB. Formato do arquivo: `{formato:"escudo-pacote", versao:1, sistema, nome, gerado, contagens, dados}`.
- `js/boot.js` (novo, carregado cedo): lê os pacotes, faz `ESCUDO.boot.junta(ESCUDO.data, {chave: dados})` (soma tabelas em qualquer fundo;
  listas substituem) e só então roda, em ordem, os scripts marcados `type="escudo/adiado"` no `index.html`. Por isso os módulos antigos
  continuam lendo `ESCUDO.data.*` de forma síncrona. Repõe os eventos `DOMContentLoaded`/`load` que os adiados perderiam. Os testes
  passam os pacotes em `ESCUDO.pacotesIniciais` (síncrono). Emite `escudo:pronto` no fim.
- `data/vazio.js` (gerado): esqueleto só do 1º nível (`[]`/`{}`), sem nomes nem textos. É o que vale sem pacote; o site abre sem erro de script.
- `ferramentas/pacotes/gerar.js`: `ESQUELETO=1 node escudo/ferramentas/pacotes/gerar.js . [sistema]` (da raiz do repo). Lê `data/*.js` antigos
  e escreve `Pacote <Sistema>/<Nome> - pacote.json`, o `data/dnd50-provisorio.js` e o `vazio.js`. Os `SISTEMAS` dele listam por caminho
  (`dnd.SPECIES24`, `livro.classes.2024`...) o que vai para cada pacote e o que fica "comum". Depois que um sistema vira só pacote,
  seus `data/*.js` somem e o gerador só o usa para o esqueleto (`migrado:true`, como o t20).
- `bundle.py` e `testes/carregar.js` já entendem `type="escudo/adiado"`. `bundle.py artifact` já falhava ANTES disso ("troca do artifact
  não encontrada: let C = {name:"Masmorra de Ysolde""), não foi consertado.

## Estado por sistema
- [x] Daggerheart: já era pacote (`Pacote Daggerheart/`, com `Ferramentas/` em Python que o gera dos PDFs).
- [x] Tormenta20: pacote `t20` (tabelas de `t20.js`). `data/t20.js` removido. Testes `t20`, `criar-t20`, `pacotes` passaram.
- [x] D&D 5.5: pacote `dnd55` (dnd, equip, magias, subMagias, limites, caracteristicas, livro, regras, combate). Removidos `dnd.js`, `dnd-armas.js`,
  `dnd-equipamento.js`, `magias*.js`, `limites.js`, `caracteristicas.js`, `livro.js`, `regras.js`, `monstros-dnd.js`.
  O que é 5.0 (e as tabelas comuns às duas edições: SKILLS, ARMOR, SLOTS, ALIGN, STD, WEAPONS, GEAR, TYPES, CRXP, BUDGET) ficou em
  `data/dnd50-provisorio.js` (carregado no lugar de `dnd.js`). Esse arquivo é TEMPORÁRIO.
- [ ] D&D 5.0: virar pacote `dnd50` (RACES14, BG14, SUB14, equip.c14, magias/subMagias/limites/caracteristicas 2014, livro 2014, regras 2014,
  `data/criacao14.js`). Pôr em `SISTEMAS` do gerador, em `SIS` do `pacotes.js`, apagar o provisório e tirar a linha do `index.html`.
  As tabelas comuns devem ir nos DOIS pacotes (duplicadas, iguais).
- [ ] Satomi (`data/satomi.js`) e Xyleff (`data/xyleff.js`, `xyleff-guia.js`): pacotes próprios, extensões de D&D. O `xyleff.js` tem CÓDIGO
  que altera as tabelas de D&D (SUB24, WEAPONS, ARMOR, equip, limites, multiclasse): separar em dados (pacote) e cola (`js/`, roda só se o pacote existe).
- [ ] Ordem Paranormal: `op.js`, `op-poderes.js`, `ameacas-op.js`, `caracteristicas.op` e `combate.OPTYPES/OPMON_RAW` -> pacote `op`.
- [ ] Imagens das fichas (`fichas-fundo*.js`, ~25 MB): pacote de arte, carregado só ao gerar o PDF (não no boot).
- [ ] Aviso na tela quando o sistema está sem pacote (hoje só fica vazio: lista de classes vazia). Esconder/desabilitar o sistema no seletor de fichas e no "Criar personagem".
- [ ] APK: `apk/montar-site.py` não foi adaptado (copia `data/`; precisa dos pacotes embutidos ou de importar no aparelho). Não testado.
- [ ] Ferramentas que geravam `data/livro.js`/`regras.js` (`ferramentas/livros/gerar.py`, `regras.py`, `dump.js`) ainda escrevem os arquivos antigos: fazer escreverem no pacote.
- [ ] Artifact (`bundle.py`): ver o problema acima; os pacotes têm de ser importados também no artifact (origem diferente = IndexedDB diferente).
- Fora do plano: `data/casa.js` (regras da casa) e `data/encontros.js` (Masmorra de Ysolde) são do usuário, ficam como estão.
- Material de T20 para completar as etapas 2 a 4: notas em Markdown no pendrive, `AS_0-05/Eu/RPG - Obsidian/1 — CONSTRUÇÃO DE PERSONAGEM/` (classes, raças, deuses; o usuário continua escrevendo).

## Testes
`NODE_PATH=<pasta com jsdom> node testes/<nome>.js ../index.html` (dentro de `escudo/testes`). jsdom: `npm install jsdom` fora do projeto.
Rodar em paralelo (`xargs -P 4`); a suíte inteira em série passa de 10 min e pode ser morta por memória.
**Estado dos testes ao subir (03/12/2026): suíte NÃO terminou.** Passaram com os pacotes: abas, alerta, arm, asi, bib-dh, bib-sis, blank, casa,
combate-dh, criar14, criar-dh, criar, criar-multi, criar-t20, dados-dh, dz, editar-enc, enc, extras, ficha-dh, idiomas-raros, livro.
NÃO confirmados (rodada interrompida; rodar primeiro no outro PC): criar-op, dh-exemplo (saiu sem texto), md, mesa, multi, nivel-dh, nomes, nv, op,
pacotes (passou só antes do `dnd55`), painel, resto-dh, satomi-sk, t20 (idem), test, wpn, xyleff-eq. Podem falhar por causa do boot assíncrono,
dos arquivos removidos ou do `dnd50-provisorio.js`.

---

# Onde paramos (26/11/2026)

Para continuar numa conversa nova, peça: "leia o CONTINUAR.md e continue".

## Tarefa atual: ficha ilustrada em PDF
Pedido: um PDF editável no estilo de uma ficha desenhada (aquarela, nanquim, pergaminhos, galhos,
corda, orbes, serpente). A imagem de referência é de outro artista: a arte aqui é própria, não copiar.

- [x] `escudo/js/ficha-arte.js`: arte em canvas e layouts (D&D e Ordem Paranormal)
- [x] ligado em `js/ficha-pdf.js`, `js/fichas.js` e `index.html` (botões "Baixar ficha ilustrada (PDF)" e "PDF simples")
- [x] amostras conferidas (D&D 5.5, ficha lotada, D&D 5.0 nível 20 com retrato, Ordem Paranormal); exemplos em `amostras/`
- [x] clique nos dois botões e os 9 testes
- [ ] esperar o usuário olhar as amostras e pedir ajustes
- [x] artifact atualizado a pedido do usuário: versão 20 (26/11/2026), com a ficha ilustrada. Falta testar o download no claude.ai real.

- [x] PC (não está no artifact v20): fonte dos campos declarada (`DR` com TiRo/TiBo), nome comprido em duas linhas,
      página de magia preenchendo a folha. Digitação simulada no MuPDF: campos normais mantêm a fonte;
      campos em negrito ficam sem serifa nesse leitor. Falta testar a digitação no Brave.
- [x] ajustes publicados no artifact (27/11/2026)

Onde ajustar em `ficha-arte.js`: cores em `TEMAS` (`forca` = intensidade da aquarela); desenhos em `pincel`;
posições em `dnd()` e `ordemP()` (pontos do PDF, A4 = 595 x 842).

## Regras
- Versão do PC: `escudo/index.html`. Mantém os encontros prontos ("Esta sessão").
- Artifact (https://claude.ai/artifact/21qBXvUU9TQF81ejS6yuvU): sem os encontros prontos
  (o bloco `<!--local-->` já cuida disso). Desde a v24 é PRIVADO e tem as artes (ver o fim do arquivo).
- Mudança pedida só para o artifact não deve mexer na versão do PC.
- Não usar dados pessoais nem a marca d'água dos livros.

## Comandos (dentro de `escudo/`)
- Gerar artifact: `python3 ferramentas/bundle.py artifact /caminho/saida.html`
- Testes (em `testes/`, precisa de jsdom): `for t in md extras test blank wpn arm dz nv op; do node $t.js ../index.html; done`
- Amostras do PDF (precisa de puppeteer-core e Brave): `node testes/pdf-amostra.js /pasta/saida dnd,op`
- Dependências: instalar fora do projeto com `npm install jsdom puppeteer-core` e usar `NODE_PATH`.

## APK independente e offline (avaliado em 27/11/2026, ainda não feito)
Viável. Há JDK 21 em `~/Android/jdk-21`, SDK em `~/Android/Sdk` (android-36, build-tools 36.0.0) e caches do Gradle.
Plano: app Android com WebView carregando `escudo/` dos assets (versão local, via WebViewAssetLoader ou file://).
Falta resolver: fontes do Google e html2canvas locais; baixar arquivos (PDF, modelo .md) via ponte nativa;
escolher arquivos (onShowFileChooser); área de transferência; "Gerar PDF" por PrintManager; importar pasta do Obsidian.
Dados do app ficam separados dos do PC; desinstalar apaga (usar backups). O site tem dados dos livros.

## Ficha de Ordem refeita (27/11/2026)
O usuário não gostou do estilo vermelho; mandou referência: papel velho, tinta preta, corvos, atributos em coroas de
espinhos em pentágono, perícias em colunas (Dados/Bônus/Treino/Outros), ataques embaixo. Feito com arte própria.
Código: pincéis "Ordem Paranormal" e `ordemP()` em `js/ficha-arte.js`.
D&D não mudou. Ainda não está no artifact (v21 tem a Ordem antiga). Esperando a opinião do usuário.

## Ficha de D&D refeita (27/11/2026)
Ordem APROVADA pelo usuário. D&D refeita na mesma família (pergaminho sépia + vinho, hexágono de selos com louros
e d20, dragões). Pronta no PC, 9 testes ok, Ordem conferida idêntica à aprovada. Artifact ainda NÃO tem (v21).

## PEDIDO ATUAL: cobrir Tormenta 20
"upgrade de sistemas para cobrir tormenta 20", material em `/home/ded/RPG/Sistemas/T20`. Ficha em PDF na ideia das
outras, usando também como referência 2 prints da ficha pronta "Caveiro" (faixas vinho pontudas, selos vermelhos
dos atributos em coluna, PV/PM com caixinhas, Defesa, Ataques, Perícias em 3 colunas; pág. 2: poderes,
equipamento, magias com CD). Arte própria.

### Tormenta 20: plano (nada implementado ainda)
Fonte: `/home/ded/RPG/Sistemas/T20/Livros/T20 - Livro Básico - Jogo do Ano.pdf` (407 págs., texto extraível com
`pdftotext`, sem -layout fica na ordem certa). Págs. do PDF: raças a partir da 24 (Tabela 1-2); blocos de PV/PM/perícias
das classes: 43,47,50,53,56,59,63,67,71,74,79,82,85,88; origens 91-101; deuses a partir da 102.
Fichas de referência do próprio sistema: `T20/Fichas T20/` e `Fichas T20 Prontas/`.
Etapas: (1) ficha T20 com cálculo automático + PDF ilustrado (+ importar .md); (2) poderes e magias com listas e
limites; (3) bestiário e combate (Ameaças de Arton, Guia de NPCs); (4) itens e forja.
Império de Jade (pasta dentro de T20) é outro jogo: fora do escopo salvo pedido.
Código: novo `js/fichas-t20.js` + `data/t20.js`, no molde de `fichas-op.js` (`ESCUDO.fichaOP(F)`); ramos `ed === "op"`
em fichas.js (linhas ~88,182,327,364,367,442-452,484,507,551), fichas-md.js, fichas-extras.js, ficha-pdf.js,
ficha-arte.js (tema e render) e ficha-impressa.js.

## Estado em 27/11/2026 (substitui os planos acima sobre T20 e Ordem)
- **T20 etapa 1 CONCLUÍDA no PC:** `data/t20.js`, `js/fichas-t20.js`, `tormenta()` em `ficha-arte.js` e em `ficha-pdf.js`
  (simples), importação/modelo .md. Teste `testes/t20.js` (confere a ficha pronta "Caveiro"; no print ela tem
  Reflexos +4 e a conta dá +3, origem do +1 não identificada). 10 testes ok.
- Faltam as etapas 2 (listas de poderes e magias), 3 (bestiário/combate) e 4 (itens).
- Cálculo automático de poderes só: Vitalidade, Vontade de Ferro, Esquiva, Coração Heroico, Poder Mágico.
- **Ordem, 1ª página:** usa a imagem de referência (outro artista) em `data/fichas-fundo.js`, a pedido do usuário.
  Está em bloco `<!--local-->`. Sem o arquivo,
  volta a arte própria. A amostra de Ordem em `amostras/` usa essa imagem. Imagem de origem: 736 px de largura.
- D&D novo e T20 ainda NÃO publicados no artifact (continua v21).

## Fichas sobre imagens (27/11/2026, vale no lugar do que houver antes sobre a imagem de fundo)
- `escudo/data/fichas-fundo.js` (bloco `<!--local-->`): `ESCUDO.fundos` = Ordem (morte, sangue, energia, conhecimento, medo; 2 páginas cada, crédito do autor mantido) e t20 (página 1).
- Posições dos campos: `OPM` e `tormentaFundo()` em `js/ficha-arte.js`, em pixels da imagem original.
- Modelo da Ordem: campo `fundo` da ficha ("arte" = desenho próprio do site). Sem o arquivo, tudo volta à arte própria.
- (superado: ver "Artifact v22 e APK" abaixo)
- Páginas extras (história, continuação e as de T20) usam `ESCUDO.fundos.extra` (papel limpo, moldura em 9 pedaços, cor, fonte e área útil de cada modelo) e `ESCUDO.fundos.fontes` (Caveat Brush, VT323, Allura, IM Fell English SC; licença OFL). Desenho em `paineisModelo()` de `js/ficha-arte.js`.
- D&D sobre imagens: `data/fichas-fundo-dnd.js` (bloco `<!--local-->`), modelos renascenca, renascencapb e nouveau; desenho em `dndFundo()` de `js/ficha-arte.js` (rótulos em português escritos em canvas sobre as versões em branco). Campo `fundo` da ficha; "arte" = desenho do site. A imagem "Pattern.png" (estampa floral) não foi usada.
- Raças do "Satomi's Guide to the World": `data/satomi.js` (`<!--local-->`), 127 raças e 56 sub-raças, nomes "X (Satomi)" nas duas edições, traços traduzidos. Geração em `ferramentas/satomi/`: `extrai.py` (stext do mutool, págs. 6-255) → `tit_pt.py` → `traduz.py` (usa `frases.json` + `tr/*.txt`); nomes de raças, sub-raças e idiomas ficam como no livro. Bônus à escolha são manuais; talentos de espécie (págs. 262+) não foram incluídos.

## Artifact v22 e APK (27/11/2026, vale no lugar do que houver antes)
- **Artifact publicado: versão 22** (T20, D&D e Ordem novas em arte própria, PDF e PNG de item). Sem os blocos `<!--local-->` (encontros, imagens de outros autores, raças do Satomi).
- Downloads passam todos por `escudo/js/salvar.js` (APK, artifact ou link comum). No PC o "Gerar PDF" do item continua usando a impressão.
- **APK feito:** `apk/Escudo do Mestre.apk` (Android 11+, offline, sem permissão de internet). Versão completa do PC. A partir da versão 1.2, sem os encontros prontos (`montar-site.py` remove).
- Reconstruir: `VERSAO=2 apk/construir.sh` (aumentar o número a cada versão). Assinatura em `apk/chave/` (guardar: sem ela, atualizar exige desinstalar, o que apaga os dados). Não publicar essa pasta.
- Arquivos baixados no celular vão para Downloads/Escudo do Mestre. Importar pasta do Obsidian não existe no app (usar "Importar arquivos .md").
- Testado só no Brave (tela de celular, sem rede, ponte simulada). Falta testar no aparelho.

## Criar personagem (D&D 5.5) — feito no PC em 27/11/2026
- Botão "Criar personagem (5.5)" nas Fichas: `js/criar.js` + `css/criar.css`, 5 passos do cap. 2 do Livro do Jogador 2024. Teste: `testes/criar.js` (12 classes, níveis 1 e 5, e Humano Variante).
- Opção "Humano Variante (5.0)": perícia + talento (42 de 2014 ou de origem 2024); os dois +1 são opcionais (regra da casa, porque o 5.5 manda ignorar) e entram nos atributos base.
- Humano: perícia (Hábil) e talento de origem (Versátil) no passo 2, com "+ Adicionar outro talento" (Habilidoso pode repetir).
- Não pergunta: escolhas de característica de classe (estilo de luta, maestria etc.), ferramentas, escolhas dentro de talentos, aumentos por nível (a revisão lembra).
- **Ainda não está no artifact (v22) nem no APK (1.2).** Falta: versões para 5.0, Ordem e T20, se o usuário pedir.
- Correções em fichas.js (27/11): Defesa sem Armadura automática; deslocamento de Bárbaro/Monge 5.5; aviso de perícias conta espécie e Habilidoso.

## Criar personagem (D&D 5.0) — feito no PC em 27/11/2026
- Botão "Criar personagem (5.0)": `js/criar14.js` (cap. 1 do Livro do Jogador 2014), usa `css/criar.css`. Teste: `testes/criar14.js`.
- `data/criacao14.js`: tabelas de traços/ideais/vínculos/defeitos dos 13 antecedentes, extraídas do livro; bloco <!--local--> (fica fora do artifact; sem ele os campos são só de texto).
- Não pergunta: características de classe, ferramentas, efeitos de talentos, aumentos por nível, aumentos "à escolha" de raças do Satomi.
- Ainda não está no artifact nem no APK.

## Menu único e Ordem Paranormal — 27/11/2026
- Um só botão "Criar personagem": `js/criar-menu.js` mostra "1. Sistema" (5.5, 5.0, Ordem); os passos seguintes começam no 2. Voltar no passo 2 retorna à escolha. Testes abrem pelo menu.
- `js/criar-op.js`: conceito, atributos, origem, classe (trilha, rituais), perícias, toques finais, revisão. Teste `testes/criar-op.js` (3 classes x 26 origens).
- Corrigido bug na ficha e no assistente: atributo 0 dava 2 pontos extras na conta em vez de 1.
- Tormenta20 ainda sem assistente. Nada disso está no artifact (v22) nem no APK (1.2).

## Criar personagem (Tormenta20) — feito no PC em 27/11/2026
- `js/criar-t20.js` (`.cp.cpt20`), quarto item do menu único. Passos: atributos (pontos ou 4d6), raça, classe (caminho, linhagem, escolas, magias de 1º círculo), origem (2 benefícios), perícias, divindade, equipamento inicial, detalhes, revisão.
- Conferido no livro (Jogo do Ano): PV, PM, perícias e proficiências das 14 classes; perícias das origens; itens de origem; devotos e poderes concedidos das 20 divindades; equipamento e dinheiro inicial.
- Não conferido no livro: habilidades das raças (só a tabela de modificadores e o Humano/Anão foram lidos), tabelas de armas/armaduras e habilidades por nível.
- Ficam para a ficha: poderes de classe e de nível, magias acima do 1º círculo, escolhas internas de raças/poderes (ex.: herança da linhagem, tipo de dano), itens da origem (entram como uma linha no inventário), compras.
- Teste `testes/criar-t20.js` (14 classes, 18 raças, 35 origens). Os 14 testes passaram.
- Artifact e APK não incluem nenhum dos assistentes.

## Multiclasse — feito no PC em 27/11/2026
- `js/multiclasse.js` (`ESCUDO.multi`). `c.cls`/`c.sub`/`c.caminho` = 1ª classe; `c.lvl` = nível TOTAL; `c.multi` = [{cls,lvl,sub,caminho}]; `c.hdBy` = Dados de Vida gastos por tamanho. Fichas de uma classe não mudam. Para contas por classe: `lista(c)`, `nivel(c,cls)`, `vista(c,x)`.
- D&D 5.5 (págs. 44-45) e 5.0 (cap. 6): PV/Dados de Vida, proficiência pelo total, tabela de conjurador, pacto à parte, CD por classe, magias/características por classe, Defesa sem Armadura sem somar, aviso de pré-requisito, o que cada classe dá. T20 (pág. 35 e 96): PV, PM (atributo-chave repetido soma uma vez), habilidades/círculos por classe, aviso de devoção. Ordem Paranormal: não achei multiclasse no livro.
- Assistentes D&D 5.5, 5.0 e T20 montam multiclasse no passo da classe (`ESCUDO.multi.wiz`: `S.lvl` = nível da 1ª, `S.multi` = extras com sub/caminho/magias/perícia). Ordem não tem. Teste `testes/criar-multi.js` (16 testes no total, todos passando). Também dá para adicionar pela ficha (Identidade → Multiclasse). Proficiências, perícias novas e Ataque Extra são manuais. No limite de magias, a ficha confere só o total das classes.
- Teste `testes/multi.js`. Cópia de antes: scratchpad `escudo-antes-multi` (temporária).

## PLANO de 27/11/2026: os 5 itens FEITOS (28/11/2026)
- Textos dos Livros do Jogador 2024 e 2014 em `escudo/data/livro.js` (1,6 MB, bloco `<!--local-->`, também no GitHub a pedido do usuário), gerado por `escudo/ferramentas/livros/gerar.py` a partir dos PDFs (pendrive `AS_0-05/Eu/RPG/Sistemas/DnD/Livros/`; precisa de pdftotext e node). Extratores: `classes24.py` (415 características, 0 faltando), `classes14.py` (329, inclui as de subclasse com nível lido do texto), `racas.py` (espécies 2024 com linhagens transcritas à mão; raças e sub-raças 2014), `talentos.py` (75 de 2024, 42 de 2014), `magias.py` (391 de 2024, 361 de 2014, com ataque/salvaguarda/dano/cura/aumento por círculo/truque por nível).
1. **Traços automáticos:** 'Características e talentos' mostra traços da espécie/raça e da linhagem/sub-raça, características de classe e subclasse por nível (cada classe da multiclasse) e talentos (o de origem e os nomes escritos na caixa), cada um abrindo com o texto do livro. Na 5.0 as da subclasse vêm do livro e tiram os marcadores 'Característica de X'. Ficha impressa e PDF continuam só com os nomes. Xyleff usa o texto do guia.
2. **Ícone para cada dado** (contornos SVG em `js/dados.js`).
3. **Rolar magia:** bloco 'Rolar magia' no fim da seção Magia lista as magias escritas nas caixas que o livro tem; abre o texto, rola ataque (com dano), dano com a CD da salvaguarda ou cura (+ modificador quando o livro manda), escolhe o círculo para o aumento, truque sobe nos níveis 5/11/17. Atributo: o da classe cuja lista tem a magia.
4. **Idiomas:** `js/idiomas.js` (`ESCUDO.idiomas`). A ficha preenche 'Idiomas' enquanto o campo está vazio ou com o texto automático (2024: Comum e mais 2 à escolha; 2014: idioma da raça; Satomi/Xyleff: lido do traço; Druídico e Gíria dos Ladrões pela classe). Assistente 5.0 lê os idiomas das raças do Satomi/Xyleff; o 5.5 soma os delas.
5. **Conhecimento Primordial** no assistente 5.5 (Bárbaro 3+, também como classe extra).
- Teste novo `testes/livro.js`. Falta (limitação dos PDFs): algumas magias de 2014 não estão no PDF em português (Luzes Dançantes, Reparar, Identificar...) e as de Xanathar/Tasha não têm texto.

## Artifact v23 (27/11/2026)
Publicado com os assistentes, o retrato e a multiclasse. O nome "Masmorra de Ysolde" sai só no artifact (`TROCAS_ARTIFACT` em `ferramentas/bundle.py`; o nome padrão lá é "Minha campanha"); o PC mantém. 16 testes ok. APK continua 1.2.

## Artifact v24, PRIVADO com artes (27/11/2026, vale no lugar das regras anteriores sobre as imagens)
- A pedido do usuário, o mesmo artifact leva os modelos de ficha sobre imagens: `python3 ferramentas/bundle.py privado saida.html`, publicando junto (root = `escudo/`) `data/fichas-fundo.js` e `data/fichas-fundo-dnd.js`.
- Continuam fora do artifact: raças do Satomi, tabelas de antecedentes (`criacao14.js`) e encontros.

## Mais 8 modelos de Ordem sobre imagens (27/11/2026)
- Imagens em `Downloads/fichas` (mockups 1080x1350 de outros autores; a de "deserto" mantém o crédito Art.Pancho). Viraram `data/fichas-fundo-op2.js` (carregado DEPOIS de `fichas-fundo.js`, em `<!--local-->`): espinhos, kemi, hexatombe, deserto (com 2ª página), mutilador, psikolera, ouro, dalmo. Opções novas no seletor "Modelo do PDF" (`fichas-op.js`).
- Posições em `OPM` (`ficha-arte.js`), em pixels da imagem 1080x1350. Chaves novas: `cor`/`corTab`/`corAt`/`corDef`/`corAtk`/`cor2` (texto em fundo escuro), `cols`+`cw` (colunas Bônus/Treino/Outros), `atS`/`maxS`/`semMax`/`maxSz`, `atkN`; `jog`, `desl` e `conta` são opcionais.
- Só "deserto" tem imagem de 2ª página. Nos outros, `ordemFundo` devolve `false` e `ordemP` faz o "Dossiê do agente" com a arte do site (função `dossie()`). Para dar 2ª página a outro modelo: pôr a imagem em `fundos.<modelo>[1]` e as chaves nex/limite/patente/notas/dt/pp/lim/cred/carga/evo*/item* no `OPM`.
- Medidas conferidas só por amostra renderizada (pdf.js no Chrome), não com o PDF aberto no leitor final. Ajustar no `OPM` se algum campo ficar torto. Amostras em `amostras/ficha-op-*.pdf`.
- Privado (artifact): publicar também `data/fichas-fundo-op2.js` junto (o nome já casa com o filtro "data/fichas-fundo" do `bundle.py`). Não publicado ainda.
- Backup dos arquivos de antes: `../backup-antes-op2/`. 17 testes passaram.

## Guia de Xyleff (28/11/2026)
- `escudo/data/xyleff.js` (bloco `<!--local-->`, gerado do PDF): 4 raças (entram na lista do Satomi com sufixo "(Xyleff)") e 11 classes (Lutador, Cozinheiro, Curandeiro, Shinobi, Xamã, Infiltrador, Invocador, Runomante, Forjador, Aventureiro, Mártir) na ficha D&D 5.5 e 5.0, nos assistentes e na multiclasse (Aventureiro não multiclassa). Características por nível com o texto do livro.
- Xamã usa espaços de Pacto (tabela própria `pactTab`); Invocador e Mártir contam como meio-conjuradores (arredonda p/ cima). Aventureiro: salvaguardas à mão (duas à escolha).
- Pendente: sistemas do guia (herbalismo, armas, materiais, críticos, talentos, bombas). Backups em `backup-antes-xyleff/`.
- Artifact v25 (privado) com os 8 modelos de Ordem; sem o Xyleff. Repositório GitHub escudo-do-mestre tornado PÚBLICO a pedido (28/11/2026).
- Armas do guia (92, 8 famílias) no seletor de armas da ficha e talentos (36) num seletor em 'Características e talentos'.
- Guia: aba com rolagem de crítico bruto, forragear ramos, tabelas de bombas e materiais; seletor de bombas no equipamento; CA 12+Con do Petralith sem armadura.
- Receitas herbáceas (23) estruturadas: estoque de ramos na aba Guia (salvo no navegador), marca as que dá para fazer e 'Fazer' gasta os ramos; seletor de receita no equipamento da ficha.
- Equipamento inicial das 11 classes do Guia (mesmo painel 'Equipamento inicial' da ficha).
- Efeitos das bombas estruturados (dano, bombinha, rolagem), propriedades e maestrias, características iniciais (23, seletor na ficha), armaduras/escudos/focos do guia nos itens (Placas encouraçada CA 19).
- Regras opcionais de combate (31) + condições/ferimentos novos (12) e 25 modificações de armas: tabelas e calculadora de preço na aba Guia; na ficha, seletores 'Regra opcional do Guia' (vai para talentos) e 'Modificação de arma' (anexa em props do ataque).
- Modificações de armas agora alteram o ataque (dado, propriedades, maestria) e podem ser desfeitas (botão Limpar modificações); guardadas em attacks[i].mods/mbase.
- Custo de pontos aceita valores 3 a 7 (reembolso de 1 a 5 pontos) nos assistentes de criação.
- Recursos de classe (contador de usos, zera nos descansos), materiais ligados a ataque (bônus ataque/dano) e CA de armadura/escudo, Espiral Carmesim nas características iniciais; conjuradores Xamã/Invocador/Runomante/Mártir verificados.
- Geminar (parceiro: PV combinados e CA menor), Omnimorfo (material absorvido + arma natural), material em munição só no ataque, armadura inutilizada por penalidade maior que a CA, escudo limitado a -2.

## Revisão do Guia de Xyleff contra o PDF (28/11/2026)
- PDF: pendrive `AS_0-05/Eu/RPG/Sistemas/DnD/Livros/`. Corrigidos: truques do Invocador nv 1 (3), Pontos Rúnicos nv 20 (20), Ataque Extra e Evolução Arcana (são da Invocação Principal; texto movido para ela), escolha INT/Mago ou CAR/Feiticeiro do Invocador (`c.invCar`, ficha e assistentes 5.5/5.0), Ginga Fluida, Ilusões Reais, Protocolo Mestre, texto de Recusa do Chamado, Mutações Médias/Fortes. 16 testes ok.
- O item "recursos de classe sempre vazios" era alarme falso: `xyleff.texto` é montado no fim de `xyleff.js`.
- Lista de recursos filtrada por classe e subclasse; `invCar` vai no `.md` (`conjuracao: Carisma`); a importação aceita classes do Xyleff na linha `multiclasse`. Não conferidos a fundo: itens ausentes, propriedades de armas, valores de armaduras e materiais, traços de raças, aba Guia.

## Mesa virtual (28/11/2026)
- Aba **Mesa** (`js/mesa.js`, `css/mesa.css`), para jogo presencial (caminho 1 do que foi proposto; online fica para depois, por WebRTC ou servidorzinho).
- Cenas com mapa (imagem no IndexedDB `escudo-mesa`) ou tabuleiro liso; grade ajustável (tamanho do quadrado, deslocamento, cor, opacidade, "quadrados na largura"), metros por quadrado.
- Tokens: das fichas (PV e CA vêm da ficha por `ESCUDO.fichasVTT` em `fichas.js`), do Combate (PV e condições de lá; "Pôr todos" entra oculto) e avulsos com imagem. Tamanho ½ a 4×4, cor, luz forte/penumbra (tocha, lanterna...), oculto. Duplo clique abre a ficha.
- Ferramentas: selecionar/mover (encaixa no quadrado; Alt solta livre; setas; Delete), arrastar mapa, régua (diagonal conta 1 quadrado, como no LdJ), desenho, áreas (esfera, cone, linha, cubo), névoa (pincel e retângulo com Shift), escuridão com luz dos tokens, sinal no mapa, borracha. Atalhos V H R D C N P E.
- Faixa de iniciativa embaixo do mapa (da aba Combate), com a vez marcada no token.
- **Tela dos jogadores**: botão abre `index.html#mesa-tela` noutra janela (TV/2º monitor): só o mapa, névoa opaca, sem ocultos, PV só dos personagens. Sincroniza por localStorage (`escudo-mesa-v1`) + BroadcastChannel (régua, sinais e "Jogadores seguem minha vista"). "Ver como jogador" mostra isso na mesma tela (bom no APK).
- Sem paredes/linha de visão, áudio e mesa online (ideias das imagens do WorldCraft que ficaram para depois). Teste `testes/mesa.js`.

## Casca nova e Caminho A (28/11/2026)
- Do "PROMPT MESTRE": o Caminho A (tudo sem servidor) está feito. Caminho B (login, permissões de mestre/jogador, sincronizar entre aparelhos; Supabase) não foi feito.
- `js/shell.js` + `css/shell.css`: barra lateral (Início, Jogador, Mestre, Geral; recolhível), barra do topo com campanha atual e busca global (Ctrl+K, `ESCUDO.buscaGlobal`), barra de baixo e gaveta no celular (<820px), botão flutuante "Criar" (`ESCUDO.acoesRapidas`). Telas novas: `#inicio` (painel com mapa, primeiros passos, módulos, atividade recente), `#campanhas`, `#config` (perfil, tema escuro/claro/sistema, backup completo, histórico de versões). Fonte Cinzel nos títulos.
- `js/roteador.js` carrega por último; tela padrão `inicio`; atalhos `#inventario`, `#grimorio` (abrem a ficha na seção) e `#encontros` (Combate). Evento `escudo:tela`.
- `js/campanhas.js` (substitui `campanha.js`): várias campanhas em `escudo-campanhas-v1`. A "padrao" usa as chaves antigas; as outras usam `chave@id` (combate, anotações, mesa, baú). Trocar campanha recarrega a página. Fichas têm `camp` e `arq` (arquivar), filtro na barra da ficha. Baú do grupo por campanha.
- `js/biblioteca.js`: 12 categorias, filtro por edição e nível, favoritos, histórico, comparar dois, selo de licença, conteúdo próprio (exportar/importar JSON). `data/regras.js` (local, gerado por `ferramentas/livros/regras.py` dos txt dos LdJ): glossário 2024 e condições 2014.
- `js/criaturas.js` (aba Monstros e NPCs): bloco de estatísticas com visão do mestre/jogadores (segredo escondido), pôr no combate, duplicar, Markdown, exportar/importar.
- Combate: resistências/imunidades na linha, montador com lista de criaturas e dificuldade, "Pôr personagens da campanha", resumo ao encerrar (vira anotação em "Sessões").
- Ficha: inventário (`c.bag`, peso x Força×7,5, equipar muda CA/ataques, mandar ao baú) e Grimório (filtros, preparadas `c.prep`, Conjurar gasta espaço e marca concentração `c.conc`, registro `c.spLog`). `ESCUDO.equipTexto(c)` alimenta impressão e PDF.
- `js/versoes.js`: IndexedDB `escudo-versoes`, foto das chaves que mudaram a cada 60 s, até 25 por chave por 60 dias; restaurar em Configurações.
- Teste novo `testes/painel.js` (54 verificações).

## Biblioteca por sistema, proficiências e Obsidian (28/11/2026)
- Biblioteca: filtro de sistema (D&D 5.5/5.0, Guia de Xyleff, Guia do Satomi, Ordem Paranormal, Tormenta20). O Guia de Xyleff saiu da barra lateral; as ferramentas ficam em `#guia` com link na biblioteca. Teste `testes/bib-sis.js`.
- `js/proficiencias.js`: armas, armaduras e ferramentas pela 1ª classe, multiclasse (`ESCUDO.multi.GANHA`) e antecedente (5.5 e 5.0, classes do Xyleff pelo guia). Aparece embaixo de "Idiomas e proficiências" e vai no Markdown; o importador ignora essas linhas.
- "Copiar para o Obsidian" leva as características da espécie, de cada classe e talentos (callouts `> [!note]-` que abrem).
- Multiclasse: a subclasse só vale a partir do nível em que a classe a escolhe (`ESCUDO.multi.subMin`: 3 na 5.5; 1/2/3 na 5.0; Invocador 1).
- Classes do Xyleff no assistente: 5.5 mostra cada linha (a)/(b) do equipamento do guia ou a riqueza inicial (`xyleff.equip.ouro`, conferida no PDF); 5.0 usa essa riqueza no "comprar com ouro". Teste `testes/xyleff-eq.js`.
- Encontros salvos: × em todos (os da sessão também), "Apagar todos" e "Trazer de volta os da sessão". Teste `testes/enc.js`.
