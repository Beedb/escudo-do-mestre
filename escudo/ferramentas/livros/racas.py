"""Traços das espécies (Livro do Jogador 2024) e das raças e sub-raças (Livro do Jogador 2014).
Uso: python racas.py ldj24.txt ldj14.txt saida.json"""
import sys, json, re
from comum import norm, limpa_linhas, junta
L24 = open(sys.argv[1], encoding="utf-8").read().split("\n")
L14 = open(sys.argv[2], encoding="utf-8").read().split("\n")
TRACO = re.compile(r"^([A-ZÀ-Ý][\wÀ-ÿ'’\- ()]{2,50}?)\. (.+)$")
curta = lambda t: len(t.split()) <= 6 and not re.search(r"[.,;:]$", t)

def tracos(linhas, para=None):
    """Lista [nome, texto] a partir das linhas "Nome. texto"; tabelas (título curto solto) são puladas."""
    out, cur, pula, ant = [], None, False, ""
    for l in limpa_linhas(linhas):
        if para and para(l): break
        if not l: ant = ""; continue
        m = TRACO.match(l)
        if m and len(m.group(1).split()) <= (8 if "(" in m.group(1) else 5) and m.group(1) not in ("Categoria", "Pré-requisito", "Benefício", "Repetível"):
            if cur: out.append(cur)
            cur, pula = [m.group(1).strip(), [m.group(2)]], False
        elif curta(l) and (not ant or re.search(r"[.!?:]$", ant)): pula = True
        elif not pula and cur: cur[1].append(l)
        ant = l
    if cur: out.append(cur)
    return [[n, junta(t)] for n, t in out]

# ---------- 2024 ----------
ESP24 = ["Aasimar","Anão","Draconato","Elfo","Gnomo","Golias","Humano","Orc","Pequenino","Tiferino"]
r24 = {}
idx = {m.group(1): i for i, l in enumerate(L24) if (m := re.match(r"^Traços d[eo] (\w+)$", l.strip())) and m.group(1) in ESP24}
for sp, i in idx.items():
    fim = lambda t: t in ESP24 or t.startswith("Traços d") or re.match(r"^(Capítulo 5|CAPÍTULO 5|Talentos|Antecedentes|Linhagem Élfica|Legados Ínferos)$", t)
    tr = tracos(L24[i+1:i+160], fim)
    # 1ª linha: tipo, tamanho e deslocamento
    cab = " ".join(x.strip() for x in L24[i+1:i+4] if x.strip() and not TRACO.match(x.strip()))
    r24[sp] = {"tr": tr, "cab": re.sub(r"\s+", " ", cab.split("Visão no Escuro.")[0]).strip()}
# tabelas que o pdftotext embaralha: transcritas da tabela do livro (pág. 190 e 197)
LIN24 = {
 "Elfo": {"Alto Elfo": "Nível 1: você conhece o truque Prestidigitação Arcana; ao completar um Descanso Longo, pode trocá-lo por outro truque da lista de Mago. Nível 3: Detectar Magia. Nível 5: Passo Nebuloso.",
          "Drow": "Nível 1: o alcance da sua Visão no Escuro aumenta para 36 metros e você conhece o truque Luzes Dançantes. Nível 3: Fogo das Fadas. Nível 5: Escuridão.",
          "Elfo Silvestre": "Nível 1: seu Deslocamento aumenta para 10,5 metros e você conhece o truque Arte Druídica. Nível 3: Passos Largos. Nível 5: Passos Sem Rastro."},
 "Tiferino": {"Legado Abissal": "Nível 1: Resistência a dano Venenoso e o truque Rajada de Veneno. Nível 3: Raio Nauseante. Nível 5: Paralisar Pessoa.",
              "Legado Ctônico": "Nível 1: Resistência a dano Necrótico e o truque Toque Necrótico. Nível 3: Vitalidade Vazia. Nível 5: Raio do Enfraquecimento.",
              "Legado Infernal": "Nível 1: Resistência a dano Ígneo e o truque Raio de Fogo. Nível 3: Repreensão Diabólica. Nível 5: Escuridão."}}
for sp, subs in LIN24.items(): r24[sp]["subs"] = subs
# Gnomo e Golias: a linhagem é um parágrafo do próprio traço; Draconato: o tipo de dano está no nome
def acha(sp, chave):
    for n, t in r24[sp]["tr"]:
        if chave in n: return t
for sp, nomes in {"Gnomo": ["Gnomo das Rochas", "Gnomo do Bosque"]}.items():
    r24[sp]["subs"] = {}
    for n in nomes:
        t = acha(sp, n)
        if t: r24[sp]["subs"][n] = t
gol = {"Gigante da Colina": "Colina", "Gigante da Pedra": "Pedra", "Gigante das Nuvens": "Nuvens", "Gigante da Tempestade": "Tempestade", "Gigante de Fogo": "Fogo", "Gigante do Gelo": "Gelo"}
r24["Golias"]["subs"] = {}
for n, k in gol.items():
    t = next((x for x in r24["Golias"]["tr"] if "(" + n + ")" in x[0]), None)
    if t: r24["Golias"]["subs"][n] = t[0].split(" (")[0] + ": " + t[1]
r24["Golias"]["tr"] = [x for x in r24["Golias"]["tr"] if not re.search(r"\(Gigante", x[0])]
r24["Gnomo"]["tr"] = [x for x in r24["Gnomo"]["tr"] if x[0] not in r24["Gnomo"]["subs"]]

# ---------- 2014 ----------
RACA14 = {"ANÕES":"Anão","ELFOS":"Elfo","HALFLINGS":"Halfling","HUMANOS":"Humano","DRACONATOS":"Draconato","GNOMOS":"Gnomo","MEIO-ELFOS":"Meio-Elfo","MEIO-ORCS":"Meio-Orc","TIEFLINGS":"Tiefling"}
SUBS14 = {"ANÃO DA COLINA":"Anão da Colina","ANÃO DA MONTANHA":"Anão da Montanha","ALTO ELFO":"Alto Elfo","ELFO DA FLORESTA":"Elfo da Floresta","ELFO NEGRO (DROW)":"Elfo Negro (Drow)",
          "PÉS LEVES":"Pés-Leves","ROBUSTO":"Robusto","GNOMO DA FLORESTA":"Gnomo da Floresta","GNOMO DAS ROCHAS":"Gnomo das Rochas"}
TIT = re.compile(r"^[A-ZÀ-Ý][A-ZÀ-Ý0-9 ,'’\-()]{2,}$")
r14 = {}
TITULOS = ["ANÃO", "ELFO", "HALFLING", "HUMANO", "DRACONATO", "GNOMO", "MEIO-ELFO", "MEIO-ORC", "TIEFLING"]
pos = []
for t in TITULOS: pos.append(next(i for i, l in enumerate(L14) if l.strip() == t and i > 300))
pos.append(next(i for i, l in enumerate(L14) if l.strip().startswith("CAPÍTULO 3: CLASSES") and i > pos[-1]))
FORA = ("Idade", "Tendência", "Sub-raça", "Sub-raças", "Anões", "Elfos", "Halflings", "Humanos", "Draconatos", "Gnomos", "Meio-elfos", "Meio-orcs", "Tieflings")
for k, t in enumerate(TITULOS):
    sp = list(RACA14.values())[list(RACA14.keys()).index(next(x for x in RACA14 if RACA14[x] == {"ANÃO":"Anão","ELFO":"Elfo","HALFLING":"Halfling","HUMANO":"Humano","DRACONATO":"Draconato","GNOMO":"Gnomo","MEIO-ELFO":"Meio-Elfo","MEIO-ORC":"Meio-Orc","TIEFLING":"Tiefling"}[t]))]
    blocos, nome, cur = {"": []}, "", None
    for l in [x.strip().replace("", "") for x in L14[pos[k]:pos[k+1]] if not re.match(r"^\s*\d{1,3}\s*$", x)]:
        if not l: cur = None if cur is None or re.search(r"[.!?:]$", cur[1][-1]) else cur; continue
        if l.startswith("TRAÇOS RACIAIS ALTERNATIVOS"): nome, cur = "Humano Variante", None; blocos[nome] = []; continue
        if l in SUBS14: nome, cur = SUBS14[l], None; blocos[nome] = []; continue
        if TIT.match(l) or re.match(r"^[A-ZÀ-Ý]{4,}( [A-ZÀ-Ý()]{2,})* [A-ZÀ-Ý][a-zà-ÿ]", l): cur = None; continue
        m = TRACO.match(l)
        if m and len(m.group(1).split()) <= (8 if "(" in m.group(1) else 5) and m.group(1)[0].isupper():
            cur = [m.group(1).strip(), [m.group(2)]]
            if cur[0] not in FORA and not cur[0].startswith("Nomes "): blocos[nome].append(cur)
            continue
        if cur and not curta(l): cur[1].append(l)
    fmt = lambda lst: [[n, junta(x)] for n, x in lst]
    r14[sp] = {"tr": fmt(blocos.pop("")), "subs": {n: fmt(b) for n, b in blocos.items()}}

json.dump({"2024": r24, "2014": r14}, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
for ed, R in (("2024", r24), ("2014", r14)):
    for sp, r in R.items(): print(ed, sp, [n for n, _ in r["tr"]], list(r.get("subs", {})))
