"""Regras do livro em tópicos (um por título). Tabelas e quadros são montados à parte e encaixados no texto."""
from blocos import *
from adversarios import recorta, pgl

AVISOS = []


def em(n, r):
    x0, y0, x1, y1 = r
    return [i for i in itens(n) if x0 <= i[0] < x1 and y0 <= i[1] < y1 and i[5].strip()]


def tabela(n, r, xs, cab, anc, vao=12):
    """xs = início de cada coluna; anc = coluna cujas células marcam as linhas"""
    cols = [[] for _ in xs]
    for i in em(n, r): cols[max(k for k, x in enumerate(xs) if i[0] >= x - 1)].append(i)

    def celulas(c):
        g = []
        for i in sorted(cols[c], key=lambda i: (i[1], i[0])):
            if g and i[1] - g[-1][-1][1] < vao: g[-1].append(i)
            else: g.append([i])
        return g
    A = celulas(anc)
    ym = [(g[0][1] + g[-1][1]) / 2 for g in A]
    linhas_t = [[""] * len(xs) for _ in A]
    for c in range(len(xs)):
        G = celulas(c)
        if len(G) != len(A): AVISOS.append((n, "tabela: coluna", c, len(G), "x", len(A)))
        for g in G:
            m = (g[0][1] + g[-1][1]) / 2
            k = min(range(len(A)), key=lambda q: abs(ym[q] - m))
            sp = []
            for l in linhas_de(g, n, 0): sp = cola(sp, l.sp) if sp else list(l.sp)
            linhas_t[k][c] = limpa(junta_md(sp))
    out = ["| " + " | ".join(cab) + " |", "|" + "---|" * len(cab)]
    return "\n".join(out + ["| " + " | ".join(l) + " |" for l in linhas_t])


def dificuldades(n, nomes, xs):
    out = []
    for (nome, cab), (a, b) in zip(nomes, ((145, 322), (350, 528), (555, 735))):
        out.append(f"**{nome}**\n\n" + tabela(n, (xs[0] - 5, a, 600, b), xs, ["Soma"] + cab, 0))
    return "\n\n".join(out)


AVANCO = """| Opção de avanço | 2º patamar (níveis 2 a 4) | 3º patamar (níveis 5 a 7) | 4º patamar (níveis 8 a 10) |
|---|---|---|---|
| Escolha dois atributos desmarcados, os marque e receba um bônus de +1 em cada | 3 espaços | 3 espaços | 3 espaços |
| Aumente seus PV em 1 permanentemente | 2 espaços | 2 espaços | 2 espaços |
| Aumente seus PF em 1 permanentemente | 2 espaços | 2 espaços | 2 espaços |
| Receba +1 em duas Experiências permanentemente | 1 espaço | 1 espaço | 1 espaço |
| Escolha uma nova carta de domínio de um domínio ao qual você tem acesso e de nível igual ou menor que o seu | 1 espaço (nível máx.: 4) | 1 espaço (nível máx.: 7) | 1 espaço |
| Aumente sua Evasão em +1 permanentemente | 1 espaço | 1 espaço | 1 espaço |
| Pegue sua carta de subclasse aprimorada e corte a opção de multiclasse deste patamar | — | 1 espaço | 1 espaço |
| Aumente sua Proficiência em +1 | — | 2 espaços juntos | 2 espaços juntos |
| Multiclasse: escolha uma classe adicional e corte “Pegue sua carta de subclasse aprimorada” e a outra opção de multiclasse | — | 2 espaços juntos | 2 espaços juntos |

- **No nível 2:** crie uma nova Experiência com +2 e aumente sua Proficiência em +1.
- **Nos níveis 5 e 8:** crie uma nova Experiência com +2 e remova todas as marcações nos atributos. Então, aumente sua Proficiência em +1.
- **Escolhas:** duas opções da lista do patamar ou, a partir do nível 5, qualquer opção de patamar anterior.
- **Ao final:** atualize seu nível, ajuste seus limiares de dano e escolha uma carta de domínio de nível igual ou inferior ao seu, de um domínio ao qual você tem acesso."""

ARCOS = """**Exemplo de arcos longos** (A, B e C indicam a trama em cada sessão)

| História | Arco 1, sessões 1 a 3 | Arco 2, sessões 1 a 4 | Arco 3, sessões 1 a 4 |
|---|---|---|---|
| Quatro Elementais de Marigold | A, A, A | —, —, —, — | —, —, —, — |
| Poder de Sprout | —, B, B | A, A, A, A | —, —, —, — |
| Destruição de Krugthar | —, —, — | —, B, B, B | A, A, A, A |
| Retorno de Yaro | —, —, C | —, C, —, C | —, B, B, B |"""

# página: [(x0, y0, x1, y1), texto ou função]
QUADROS = {
    93: [((325, 125, 600, 222), "**Saúde e dano (exemplo):** Dano menor: marque 1 PV | **8** | Dano maior: marque 2 PV | **16** | Dano grave: marque 3 PV. Some seu nível atual aos limiares de dano.")],
    112: [((50, 125, 600, 425), AVANCO), ((100, 485, 300, 560), "")],
    115: [((60, 105, 600, 150), "| Nome | Atributo | Alcance | Dano | Empunhadura | Habilidade |\n|---|---|---|---|---|---|\n| Espada larga | Agilidade | Corpo a corpo | d8 fís | Uma mão | ***Confiável:*** +1 em testes de ataque |")],
    116: [((50, 105, 600, 150), "| Nome | Limiares base | Armadura base | Habilidade |\n|---|---|---|---|\n| Cota de malha | 7 / 15 | 4 | ***Pesada:*** –1 em Evasão |"),
          ((50, 625, 300, 740), "")],
    157: [((60, 232, 600, 425), lambda: tabela(157, (60, 250, 600, 425), [70, 145, 425], ["Tipo de cena", "Cenas de exemplo", "Pontos de Medo gastos"], 0))],
    160: [((50, 125, 600, 740), lambda: dificuldades(160, [("Agilidade", ["Correr", "Saltar", "Equilibrar-se"]), ("Força", ["Levantar", "Romper", "Imobilizar"]),
                                                          ("Acuidade", ["Manobrar", "Esconder-se", "Consertar"])], [85, 127, 267, 414]))],
    161: [((50, 100, 600, 740), lambda: dificuldades(161, [("Instinto", ["Perceber", "Pressentir", "Orientar-se"]), ("Presença", ["Convencer", "Comover", "Enganar"]),
                                                          ("Conhecimento", ["Lembrar-se", "Analisar", "Aprender"])], [100, 142, 281, 428]))],
    165: [((60, 75, 310, 235), lambda: tabela(165, (60, 105, 310, 235), [70, 145, 225], ["Resultado do teste", "Contagem de progresso", "Contagem de consequência"], 1, 13))],
    167: [((318, 432, 600, 690), lambda: tabela(167, (318, 450, 600, 690), [320, 480], ["Compra", "Ouro"], 0))],
    181: [((318, 75, 600, 355), lambda: tabela(181, (318, 92, 600, 355), [320, 352], ["1d12", "Objetivo"], 0))],
    196: [((300, 105, 600, 190), "Acrobacia, Amigo da natureza, Barganha, Caçar do alto, Comandante, Conhecimento mágico, Emboscada, Espadachim, Furtividade, Guarda-costas, Intimidação, Intruso, Navegação, Nobreza, Rastreador, Reflexos rápidos, Sentidos aguçados, Socialite.")],
    193: [((60, 512, 600, 662), ARCOS)],
    210: [((50, 172, 600, 280), lambda: tabela(210, (50, 200, 600, 280), [55, 165, 260, 350, 445], ["Estatísticas do adversário", "1º patamar", "2º patamar", "3º patamar", "4º patamar"], 0))],
    244: [((50, 178, 600, 228), lambda: tabela(244, (50, 194, 600, 228), [55, 180, 270, 360, 450], ["Estatísticas dos ambientes", "1º patamar", "2º patamar", "3º patamar", "4º patamar"], 0)),
          ((50, 365, 600, 760), "")],
    131: [((50, 280, 600, 760), "")],
    134: [((50, 310, 300, 760), ""), ((300, 30, 600, 760), "")],
    135: [((50, 30, 300, 760), ""), ((300, 30, 600, 575), "")],
    124: [],
}

PARTES = [
    ("Princípios", [8, 9, 11]),
    ("Criação de personagem", [15, 18, 19, 20, 21, 22, 23]),
    ("Ancestralidade mista", [73]),
    ("Cartas de domínio", [28]),
    ("Orientação adicional", [84, 85, 86]),
    ("Jogando aventuras", list(range(89, 117))),
    ("Cadeira de rodas de combate", [124]),
    ("Tesouro", [131, 134, 135]),
    ("Conduzindo aventuras", [142] + list(range(144, 194))),
    ("Adversários", list(range(195, 211))),
    ("Ambientes", [242, 243, 244]),
]
SO = {8: "VISÃO GERAL DA MECÂNICA BÁSICA|SESSÕES E CAMPANHAS", 9: "A REGRA DE OURO|DECISÕES SÃO MAIS"}
FORA_T = re.compile(r"^(CAPÍTULO|JOGANDO AVENTURAS$|CONDUZINDO AVENTURAS$|ADVERSÁRIOS E AMBIENTES$|LISTA DE CLASSES)", re.I)
TROCAS = {}
NOMES = {"MECÂNICAs DO MESTRE": "Mecânicas do mestre", "Ceta": "CETA", "Carta x": "Carta X"}


def pagina(n):
    its = [i for i in itens(n) if not i[4].startswith("Overpass")]
    for k, (r, t) in enumerate(QUADROS.get(n, [])):
        x0, y0, x1, y1 = r
        its = [i for i in its if not (x0 <= i[0] < x1 and y0 <= i[1] < y1)]
        if t:
            ch = f"⟦{n}.{k}⟧"
            TROCAS[ch] = t() if callable(t) else t
            largo = x1 - x0 > 320
            its.append([72.0 if x0 < 300 else 330.0, y0 + 10, 400.0 if largo else 100.0, 9, "QuestaSans-Light", ch, 0])
    meio = PAGS[n - 1]["w"] / 2 - 4
    e, d = separa(its, meio)
    ls = linhas_de(e, n, 0) + linhas_de(d, n, 1)
    if n >= 195:
        _, ls = recorta(ls)
    cheia = [l for l in ls if l.col == 0 and l.x2 > meio + 25]
    out, ini = [], -1
    col = [l for l in ls if l not in cheia]
    for c in sorted(cheia, key=lambda l: l.y) + [None]:
        y = c.y if c else 1e9
        fx = [l for l in col if ini < l.y <= y]
        out += [l for l in fx if l.col == 0] + [l for l in fx if l.col == 1]
        if c: out.append(c)
        ini = y
    return out


def topicos():
    out = []
    for cap, pgs in PARTES:
        ls, atual, passo, sec = [], None, "", ""
        onde = []
        for n in pgs:
            for l in pagina(n):
                ls.append(l)
                if nivel(l) in (1, 2): onde.append((l.texto(), n))
        for b in blocos(ls):
            if b[0] == "h" and b[1] == 3 and re.match(r"^PAS+O \d", b[2]):
                passo = b[2].replace("PASO", "PASSO").rstrip(": ")
                continue
            if b[0] == "h" and b[1] <= 2:
                while not b[2].startswith(onde[0][0]): onde.pop(0)
                pg = onde.pop(0)[1]
                tit = (passo + ": " if passo else "") + b[2]
                passo = ""
                if b[1] == 1: sec = b[2]
                atual = {"cap": cap, "sec": frase(sec), "t": frase(tit), "pg": pgl(pg), "bl": [], "n": pg}
                out.append(atual)
            elif atual: atual["bl"].append(b)
            else:
                atual = {"cap": cap, "sec": "", "t": cap, "pg": pgl(pgs[0]), "bl": [b], "n": pgs[0]}
                out.append(atual)
    r = []
    for t in out:
        n = t.pop("n")
        t["texto"] = md(t.pop("bl"))
        t["texto"] = re.sub(r"(?:[A-ZÀ-Ú] ?){4,}", lambda m: m.group(0).replace(" ", "") if " " in m.group(0).strip() and re.match(r"[A-ZÀ-Ú] [A-ZÀ-Ú] ", m.group(0)) else m.group(0), t["texto"])
        for k in ("t", "sec"): t[k] = NOMES.get(t[k], t[k][:1].upper() + t[k][1:])
        for ch, v in TROCAS.items():
            if ch in t["texto"]: t["texto"] = re.sub(r"\s*" + re.escape(ch) + r"\s*", lambda m: "\n\n" + v + "\n\n", t["texto"]).strip()
        if n in SO and not re.search(SO[n], t["t"].upper()): continue
        if FORA_T.match(t["t"]) or not t["texto"]: continue
        r.append(t)
    return r


if __name__ == "__main__":
    T = topicos()
    json.dump({"regras": T, "avisos": AVISOS}, open("regras.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    tudo = "\n".join(t["texto"] for t in T)
    for t in T:
        print(t["pg"], "|", t["cap"], "|", t["sec"], "|", t["t"], len(t["texto"]))
        ps = t["texto"].split("\n\n")
        for k, p in enumerate(ps):
            q = re.sub(r"[*#]", "", p).strip()
            if not q or p.startswith(("#", "|", "- ")): continue
            if not re.search(r"[.!?:…”)]$", q) and len(q) > 40: print("     fim?", q[:50], "...", q[-60:])
            if re.match(r"[a-zà-ú]", q): print("     início?", q[:90])
    print("faltou encaixar:", [c for c in TROCAS if TROCAS[c][:60] not in tudo], "sobrou:", re.findall("⟦.*?⟧", tudo))
    print(*AVISOS, sep="\n")
