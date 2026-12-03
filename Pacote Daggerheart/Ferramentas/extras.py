"""Formas de fera e companheiro animal."""
from blocos import *

AVISOS = []


def formas():
    out = []
    for n in range(34, 38):
        its = itens(n)
        pat = next(int(i[5][0]) for i in its if re.match(r"^\dº PATAMAR", i[5]))
        y0 = next(i[1] for i in its if re.match(r"^\dº PATAMAR", i[5]))
        xs = sorted({round(i[0]) for i in its if i[4] == "QuestaSans-Bold" and i[3] == 11 and i[1] > y0 and i[5].strip()})
        cols = []
        for x in xs:
            if not cols or x - cols[-1] > 60: cols.append(x)
        if len(cols) != 3: AVISOS.append((n, "colunas", cols))
        lim = [0] + [c - 14 for c in cols[1:]] + [9999]
        for k in range(len(cols)):
            col = [i for i in its if lim[k] <= i[0] < lim[k + 1] and i[1] > y0 + 8]
            f = None
            for b in blocos(linhas_de(col, n, k)):
                if b[0] == "h" and b[1] == 4:
                    f = {"n": titulo(b[2]), "patamar": pat, "pg": n, "bl": []}
                    out.append(f)
                elif f: f["bl"].append(b)
                else: AVISOS.append((n, "solto", b))
    for f in out:
        habs = []
        f["exemplos"] = f["bonus"] = f["ataque"] = f["vantagem"] = ""
        for b in f.pop("bl"):
            t = b[1].replace("Aprimoradamento", "Aprimoramento")
            cru = re.sub(r"\*+", "", t)
            if not habs and cru.startswith("("): f["exemplos"] = cru.strip("() ")
            elif not habs and "Evasão" in cru and "|" in cru:
                m = re.match(r"^(.+?\| Evasão [+–−-]\d+)\s*(.*)$", cru)
                f["bonus"], f["ataque"] = m.group(1), m.group(2)
            elif not habs and cru.startswith("Vantagem"): f["vantagem"] = re.sub(r"^Vantagem\s+(ao|em)\s+", "", cru)
            else:
                m = re.match(r"^\*{3}([^*]+?):\s*\*{3}\s*(.*)$", t, re.S) or re.match(r"^\*{3}([^*]+?)\*{3}:\s*(.*)$", t, re.S)
                if m: habs.append({"n": m.group(1).strip(), "t": maius(m.group(2))})
                elif habs: habs[-1]["t"] += (("\n" if "\n- " in habs[-1]["t"] else "\n\n") + "- " if b[0] == "li" else "\n\n") + t
                else: AVISOS.append((f["n"], "não reconheci", t))
        f["habs"] = habs
        for c in ("exemplos", "bonus", "ataque", "vantagem", "habs"):
            if c == "ataque": f[c] = re.sub(r"^(Cac|muito)", lambda m: {"Cac": "Corpo a corpo", "muito": "Muito"}[m.group(1)], f[c])
            if not f[c]: AVISOS.append((f["n"], "sem", c))
    return out


def companheiro():
    bl = blocos(ordena(50))
    i = next(k for k, b in enumerate(bl) if b[0] == "h" and "COMPANHEIRO" in b[2])
    trein = [l for l in linhas_de([i for i in itens(51) if i[0] > 340 and i[1] > 515], 51, 0)]
    trein = [t for t in blocos(trein, lambda l: 0)]
    return md(bl[i + 1:]), trein


if __name__ == "__main__":
    F = formas()
    t, tr = companheiro()
    json.dump({"formas": F, "companheiro": t, "avisos": AVISOS}, open("extras.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for f in F: print(f["patamar"], f["n"], "|", f["exemplos"], "|", f["bonus"], "|", f["ataque"], "|", f["vantagem"], "|", [h["n"] for h in f["habs"]])
    print(t)
    print(*tr, sep="\n")
    print(*AVISOS, sep="\n")
