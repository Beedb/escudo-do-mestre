"""Fichas de adversários e de ambientes."""
from blocos import *

AVISOS = []
CAB = re.compile(r"^(.+?) ?\((\d) ?[º°] ?patamar\)\s*(?:\((.+?)\))?\s*$", re.I)
TIT = {"HABILIDADES", "CARACTERÍSTICAS"}
TIPOS_ADV = {"Assistente", "Atirador", "Brutamonte", "Comum", "Horda", "Lacaio", "Líder", "Manipulador", "Oportunista", "Solo"}
TIPOS_AMB = {"Evento", "Exploração", "Social", "Travessia"}


def pgl(n):
    """página impressa"""
    return n if n <= 140 else n - 2


def seq(n):
    """colunas inteiras, esquerda e depois direita; o título que atravessa a página fica na esquerda"""
    return [l for l in linhas(n) if not re.match(r"^(ADVERSÁRIOS|AMBIENTES) DE \dº PATAMAR", l.texto())]


def recorta(ls):
    """separa as linhas em (fichas, resto). Ficha = [linhas do nome, linha do tipo, corpo]"""
    fichas, resto, atual = [], [], None
    for l in ls:
        if CAB.match(l.texto()) and l.f.startswith("QuestaSlab-BoldItalic"):
            nome = []
            fonte = resto if atual is None else atual[2]
            while fonte and nivel(fonte[-1]) in (1, 2, 3) and fonte[-1].col == l.col and fonte[-1].pg == l.pg and l.y - fonte[-1].y < 16 + 14 * len(nome):
                nome.insert(0, fonte.pop())
            if not nome: AVISOS.append((l.pg, "ficha sem nome", l.texto()))
            atual = [nome, l, []]
            fichas.append(atual)
        elif atual is not None and (l.s <= 8.1 or l.texto() in TIT or nivel(l) in (1, 2, 3)):
            atual[2].append(l)
        else:
            if atual is not None:
                fim = []
                while atual[2] and nivel(atual[2][-1]) in (1, 2, 3): fim.insert(0, atual[2].pop())
                resto += fim
                atual = None
            resto.append(l)
    if atual is not None:
        while atual[2] and nivel(atual[2][-1]) in (1, 2, 3): resto.append(atual[2].pop())
    return fichas, resto


def texto(ls):
    sp = []
    for l in ls: sp = cola(sp, list(l.sp)) if sp else list(l.sp)
    return limpa(txt_de(sp))


def sep_hab(m):
    """'Nome (ação): texto' -> nome, tipo, texto"""
    cru = re.sub(r"\*+", "", m)
    c = re.match(r"^(.+?)\s*\((passiva|ação|reação)\)\s*:\s*", cru, re.I)
    if not c: return None
    alvo, k, i = len(re.sub(r"\s", "", c.group(0))), 0, 0
    while k < alvo and i < len(m):
        if m[i] not in "* " and not m[i].isspace(): k += 1
        i += 1
    resto = m[i:]
    r = re.match(r"^(\*+)", resto)
    if r: resto = resto[len(r.group(1)):]
    resto = resto.strip()
    if resto.count("**") % 2: resto = "**" + resto
    return c.group(1).strip(), c.group(2).lower(), maius(resto)


def habilidades(ls, quem):
    if not ls: return []
    # margem de cada coluna
    margem = {}
    for l in ls:
        k = (l.pg, l.col)
        margem[k] = min(margem.get(k, 999), l.x)
    grupos = []
    for l in ls:
        forte = "BoldItalic" in l.sp[0][1] and re.match(r"^[^:.]{2,70}\((passiva|ação|reação)\)", l.texto())
        if forte or abs(l.x - margem[(l.pg, l.col)]) < 2.5 and re.match(r"^[^:]{2,80}\(", l.texto()): grupos.append([l])
        elif grupos: grupos[-1].append(l)
        else: AVISOS.append((quem, "linha antes da 1ª habilidade", l.texto()))
    out = []
    for g in grupos:
        perg = [l for l in g if l.f.startswith("QuestaSlab") and l.s < 8]
        corpo = [l for l in g if l not in perg]
        bl = blocos(corpo, lambda l: 0)
        s = sep_hab(bl[0][1])
        if not s:
            AVISOS.append((quem, "habilidade sem tipo", bl[0][1][:90]))
            if out: out[-1]["t"] += "\n\n" + md(bl)
            continue
        h = {"n": s[0], "tipo": s[1], "t": md([(bl[0][0], s[2])] + bl[1:])}
        if perg: h["perguntas"] = texto(perg)
        if out and out[-1]["t"].endswith("seguinte habilidade:"):
            out[-1]["t"] += f"\n\n***{h['n']} ({h['tipo']}):*** {h['t']}"
            if perg: out[-1]["perguntas"] = h["perguntas"]
            continue
        out.append(h)
    return out


def ficha(f):
    nome, cab, corpo = f
    m = CAB.match(cab.texto())
    o = {"n": titulo(re.sub(r"\s+", " ", " ".join(l.texto() for l in nome))), "tipo": frase(m.group(1)), "patamar": int(m.group(2)), "pg": pgl(cab.pg)}
    if m.group(3): o["nota"] = m.group(3)
    k = next((i for i, l in enumerate(corpo) if l.texto() in TIT), None)
    if k is None:
        AVISOS.append((o["n"], "sem HABILIDADES"))
        k = len(corpo)
    topo, habs = corpo[:k], corpo[k + 1:]
    part, atual = {"desc": []}, "desc"
    for l in topo:
        t = l.texto()
        c = re.match(r"^(Motivações e táticas|Impulsos?|Dificuldade|ATQ|Experiências?|Adversários)\s*:", t)
        if c: atual = {"Motivações e táticas": "motivacoes", "Impulso": "impulsos", "Impulsos": "impulsos", "Dificuldade": "dif", "ATQ": "atq",
                       "Experiência": "exp", "Experiências": "exp", "Adversários": "adversarios"}[c.group(1)]
        if c and atual in part: AVISOS.append((o["n"], "campo repetido", atual))
        part.setdefault(atual, []).append(l)
    T = {c: re.sub(r"^[^:]{2,22}:\s*", "", texto(v)) if c != "desc" else texto(v) for c, v in part.items()}
    o["desc"] = T.get("desc", "")
    if o["tipo"] in TIPOS_AMB:
        o["impulsos"], o["adversarios"] = T.get("impulsos", ""), T.get("adversarios", "")
        o["dif"] = int(T["dif"]) if T.get("dif", "").isdigit() else T.get("dif", "")
        for c in ("impulsos", "adversarios", "dif", "desc"):
            if not o[c]: AVISOS.append((o["n"], "ambiente sem", c))
    else:
        if o["tipo"] not in TIPOS_ADV: AVISOS.append((o["n"], "tipo desconhecido", o["tipo"]))
        o["motivacoes"] = T.get("motivacoes", "")
        dif = re.sub(r"\bPV (\d+)", r"\1 PV", T.get("dif", ""))
        if re.search(r"PV\s*\|\s*\d+ PV$", dif):  # erro de impressão: o 2º valor é de Fadiga
            AVISOS.append((o["n"], "livro repete PV; li o segundo como PF", dif))
            dif = dif[:-1] + "F"
        d = re.match(r"^(\d+)\s*\|\s*Limiar(?:es)?:\s*([^|]+?)\s*\|\s*(\d+) ?PV\s*\|\s*(\d+) ?PF$", dif)
        if d:
            lim = d.group(2).lower()
            p = re.split(r"\s*/\s*", lim)
            o["dif"], o["pv"], o["pf"] = int(d.group(1)), int(d.group(3)), int(d.group(4))
            o["limiares"] = [int(x) if x.isdigit() else None for x in p] if lim not in ("nenhum", "nenhuma") else [None, None]
            if len(o["limiares"]) != 2 or any(x is None and not q.startswith("nenhum") for x, q in zip(o["limiares"], p * 2)):
                AVISOS.append((o["n"], "limiares", lim))
        else: AVISOS.append((o["n"], "estatísticas", T.get("dif")))
        a = re.match(r"^([+–−-]?\d+(?:d\d+)?)\s*\|\s*(.+?):\s*(.+?)\s*\|\s*(.+)$", T.get("atq", ""))
        if a: o["atq"], o["arma"], o["alcance"], o["dano"] = (int(re.sub("[–−]", "-", a.group(1))) if "d" not in a.group(1) else a.group(1)), a.group(2), a.group(3), a.group(4)
        else: AVISOS.append((o["n"], "ataque", T.get("atq")))
        if "dano" in o:
            o["dano"] = re.sub(r"fis$", "fís", o["dano"])
            o["alcance"] = {"cac": "corpo a corpo"}.get(o["alcance"].lower(), o["alcance"].lower())
        if "exp" in T: o["exp"] = T["exp"]
        for c in ("desc", "motivacoes"):
            if not o[c]: AVISOS.append((o["n"], "adversário sem", c))
    o["habs"] = habilidades(habs, o["n"])
    if not o["habs"]: AVISOS.append((o["n"], "nenhuma habilidade"))
    return o


def fichas_em(a, z):
    ls = []
    for n in range(a, z + 1): ls += seq(n)
    fs, resto = recorta(ls)
    return [ficha(f) for f in fs], resto


if __name__ == "__main__":
    adv, r1 = fichas_em(212, 241)
    amb, r2 = fichas_em(245, 253)
    ex, _ = fichas_em(195, 209)
    ex2, _ = fichas_em(242, 243)
    nomes = {a["n"].upper(): a for a in adv + amb}
    so_ex = []
    for e in ex + ex2:
        b = nomes.get(e["n"].upper())
        if not b: so_ex.append(e)
        else:
            dif = [k for k in e if k != "pg" and e[k] != b.get(k)]
            if dif: AVISOS.append((e["n"], "exemplo difere da ficha em", dif))
    json.dump({"adversarios": adv, "ambientes": amb, "exemplos": so_ex, "avisos": AVISOS}, open("bestiario.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(adv), len(amb), "exemplos", len(ex), len(ex2), "só exemplo:", [e["n"] for e in so_ex])
    print(collections.Counter((a["patamar"]) for a in adv), collections.Counter(a["tipo"] for a in adv))
    print("resto:", [(l.pg, l.texto()) for l in r1 + r2])
    print(*AVISOS, sep="\n")
