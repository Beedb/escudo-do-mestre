"""Classes, subclasses, ancestralidades, comunidades e domínios."""
from blocos import *

CLASSES = [("Bardo", 30, 31), ("Druida", 32, 33), ("Feiticeiro", 38, 39), ("Guardião", 40, 41), ("Guerreiro", 42, 43),
           ("Ladino", 44, 45), ("Mago", 46, 47), ("Patrulheiro", 48, 49), ("Serafim", 52, 53)]
AVISOS = []


def partes(bl):
    """cabeçalhos 1 a 4, e os 5 em maiúsculas (DOMÍNIOS...), abrem parte; os 5 em minúsculas ficam dentro"""
    out = []
    for b in bl:
        if b[0] == "h" and (b[1] < 5 or b[2] == b[2].upper()): out.append([b[2], b[1], []])
        elif out: out[-1][2].append(b)
        else: AVISOS.append(("sem parte", b))
    return out


def habs(bl):
    """'***Nome:*** texto' ou cabeçalho interno vira habilidade"""
    out = []
    for b in bl:
        if b[0] == "h":
            out.append({"n": b[2], "bl": []})
            continue
        m = re.match(r"^\*{3}([^*]+?):?\*{3}:?\s*(.*)$", b[1], re.S) if b[0] == "p" else None
        if m and m.group(1).strip() not in ("Dica", "Exemplo", "Nota") and (":" in b[1][:len(m.group(1)) + 8]): out.append({"n": m.group(1).strip(), "bl": [("p", maius(m.group(2)))]})
        elif out: out[-1]["bl"].append(b)
        else: out.append({"n": "", "bl": [b]})
    return [{"n": h["n"], "t": md(h["bl"])} for h in out]


def classes():
    C, S = [], []
    for nome, a, z in CLASSES:
        pgde = {}
        for p in (a, z):
            for l in linhas(p):
                if l.f == "EvelethCleanThin" and l.s == 12: pgde[l.texto()] = p
        c, sub = {"n": nome, "pg": a}, None
        bl = blocos(ordena(a)) + blocos(ordena(z))
        for tit, nv, corpo in partes(bl):
            T, txt = tit.upper(), md(corpo)
            if nv == 1: c["desc"] = txt
            elif T == "DOMÍNIOS": c["dominios"] = [titulo(x) for x in re.split(r"\s+e\s+", txt)]
            elif T == "EVASÃO INICIAL": c["evasao"] = int(txt)
            elif T == "PONTOS DE VIDA INICIAIS": c["pv"] = int(txt)
            elif T == "ITENS DE CLASSE": c["itens"] = txt
            elif T == "HABILIDADE DE ESPERANÇA": c["esperanca"] = habs(corpo)[0]
            elif re.match("HABILIDADES? DE CLASSE", T): c["habs"] = habs(corpo)
            elif T.startswith("SUBCLASSES"): pass
            elif T == "PERGUNTAS DE ORIGEM": c["perguntas"] = [b[1] for b in corpo if b[0] == "li"]
            elif T == "VÍNCULOS": c["vinculos"] = [b[1] for b in corpo if b[0] == "li"]
            elif nv == 3:
                sub = {"n": titulo(tit), "classe": nome, "desc": txt.strip("*"), "conj": "", "pg": pgde.get(tit, a)}
                S.append(sub)
            elif sub is not None and T == "ATRIBUTO DE CONJURAÇÃO": sub["conj"] = txt
            elif sub is not None and T.startswith("HABILIDADE"):
                k = "fundamental" if "FUNDAMENTA" in T else "especializacao" if "ESPECIALIZ" in T else "maestria"
                sub[k] = habs(corpo)
            else: AVISOS.append((nome, nv, tit, txt[:80]))
        C.append(c)
    return C, S


def herancas(a, z, rot):
    out = []
    for n in range(a, z + 1):
        bl = blocos(ordena(n))
        i = next((k for k, b in enumerate(bl) if b[0] == "h" and b[1] == 2), None)
        if i is None:
            AVISOS.append((n, "sem título"))
            continue
        o = {"n": titulo(bl[i][2]), "pg": n}
        j = next((k for k, b in enumerate(bl) if b[0] == "h" and b[1] == 4 and "HABILIDADE" in b[2]), None)
        if j is None:
            AVISOS.append((n, "sem habilidade"))
            continue
        if i: AVISOS.append((n, "texto antes do título", bl[:i]))
        o["desc"] = md(bl[i + 1:j])
        o["habs"] = habs(bl[j + 1:])
        out.append(o)
    return out


def dominios():
    bl = blocos(ordena(26)) + blocos(ordena(27))
    return [{"n": titulo(t), "pg": 26, "desc": md(c)} for t, nv, c in partes(bl) if nv == 2]


if __name__ == "__main__":
    C, S = classes()
    json.dump({"classes": C, "subclasses": S, "ancestralidades": herancas(55, 72, "a"), "comunidades": herancas(75, 83, "c"),
               "dominios": dominios(), "avisos": AVISOS, "hifens": HIFENS}, open("personagem.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
