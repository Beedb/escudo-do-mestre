"""Armas, armaduras, cadeiras de combate e tesouros, lidos pela posição de cada célula na página."""
from blocos import *

AVISOS = []
CAB = {"nome", "atributo", "alcance", "dano", "empunhadura", "habilidade", "limiares base", "armadura base",
       "patamar", "soma", "tesouro", "descrição"}


def secoes_tabela(n):
    """acha os cabeçalhos da tabela (Eveleth 8) e devolve [(y, {coluna: (x, x2)}, yfim)]"""
    its = sorted(itens(n), key=lambda i: (i[1], i[0]))
    cab = [i for i in its if i[4].startswith("Eveleth") and 7.5 <= i[3] <= 8.5 and i[5].strip()]
    gr = []
    for i in cab:
        if gr and abs(gr[-1][0][1] - i[1]) < 3: gr[-1].append(i)
        else: gr.append([i])
    out = []
    for g in gr:
        blocos_cab = []
        for i in sorted(g):
            t = i[5].strip().lower()
            if not blocos_cab or t == "soma": blocos_cab.append({})
            blocos_cab[-1][t] = (i[0], i[0] + i[2])
        for cols in blocos_cab:
            if set(cols) - CAB: AVISOS.append((n, "cabeçalho estranho", sorted(cols)))
            out.append((g[0][1], cols))
    xs = sorted({round(c["soma"][0]) for _, c in out if "soma" in c})
    r = []
    for y, cols in out:
        xa = min(c[0] for c in cols.values()) - 10
        xb = xa + 245 if len(xs) > 1 else 9999
        corta = [i[1] for i in its if nivel_item(i) and i[1] > y + 5 and xa <= i[0] < xb]
        r.append((y, cols, min(corta + [750]), xa, xb))
    return r


def nivel_item(i):
    f, s = i[4], i[3]
    return i[5].strip() and ((f.startswith("Eveleth") and s >= 10.5) or (f == "QuestaSans-Bold" and s >= 10.5))


def por_vao(its, rows, juntas, c):
    """tabelas de tesouro: as linhas de uma célula ficam a ~9 pt; entre células o vão é maior"""
    gr = []
    for i in sorted(its, key=lambda i: i[1]):
        if gr and i[1] - gr[-1][-1][1] < 10.6: gr[-1].append(i)
        else: gr.append([i])
    if len(gr) != len(juntas): AVISOS.append((its[0][5][:20], c, "células", len(gr), "somas", len(juntas)))
    for g in gr:
        meio = (g[0][1] + g[-1][1]) / 2
        k = min(range(len(juntas)), key=lambda q: abs(juntas[q] - meio))
        if rows[k][c]: AVISOS.append((g[0][5], "duas células na mesma soma"))
        rows[k][c] += g


def linhas_tabela(n, y, cols, fim, xa, xb, ancora):
    its = [i for i in itens(n) if y + 5 < i[1] < fim - 4 and i[5].strip() and xa <= i[0] < xb]
    nomes = sorted(cols, key=lambda c: cols[c][0])
    ult = nomes[-1]

    def coluna(i):
        if i[0] >= cols[ult][0] - 4: return ult
        meio = i[0] + i[2] / 2
        if i[0] < cols[nomes[0]][1] + 2 and abs(i[0] - cols[nomes[0]][0]) < 4: return nomes[0]
        return min(nomes[:-1], key=lambda c: abs((cols[c][0] + cols[c][1]) / 2 - meio))
    por = {c: [] for c in nomes}
    for i in its: por[coluna(i)].append(i)
    anc = sorted({round(i[1], 1) for i in por[ancora]})
    juntas = []
    for a in anc:
        if juntas and a - juntas[-1] < 3: continue
        juntas.append(a)
    rows = [{c: [] for c in nomes} for _ in juntas]
    for c in nomes:
        if ancora == "soma" and c != "soma":
            por_vao(por[c], rows, juntas, c)
            continue
        for i in por[c]:
            k = min(range(len(juntas)), key=lambda q: abs(juntas[q] - i[1]))
            rows[k][c].append(i)
    out = []
    for r in rows:
        o = {}
        for c in nomes:
            sp = []
            for l in linhas_de(r[c], n, 0): sp = cola(sp, l.sp) if sp else list(l.sp)
            o[c] = limpa(junta_md(sp)) if c in ("habilidade", "descrição") else limpa(txt_de(sp)).replace("- -", "-").replace("- ", "-")
        out.append(o)
    return out


def patamar_em(n, y):
    """último título 'Xº PATAMAR' antes de y, e o último título em negrito 11"""
    pat = sub = ""
    for i in sorted(itens(n), key=lambda i: i[1]):
        if i[1] > y: break
        m = re.match(r"(\d)º PATAMAR", i[5])
        if m: pat = int(m.group(1))
        elif i[4] == "QuestaSans-Bold" and i[3] == 11: sub = i[5].strip()
    return pat, sub


def hab(t):
    t = re.sub(r"\*+", "", t).strip()
    t = re.sub(r"^([^:]{2,30}):(?=\S)", r"\1: ", t).replace("Evsão", "Evasão")
    return "" if t in ("—", "-", "–") else t


def equipamento():
    armas, armaduras = [], []
    for n in range(117, 130):
        for y, cols, fim, xa, xb in secoes_tabela(n):
            pat, sub = patamar_em(n, y)
            if "dano" in cols:
                for r in linhas_tabela(n, y, cols, fim, xa, xb, "atributo"):
                    m = re.match(r"^(.*?)\s*(fís ou mág|mág ou fís|fís|mág)$", r["dano"])
                    armas.append({"n": r["nome"], "slot": "secundaria" if n in (126, 127) else "principal",
                                  "grupo": sub if n == 125 else "", "patamar": int(r["patamar"]) if "patamar" in r else pat,
                                  "atributo": r["atributo"], "alcance": r["alcance"], "dano": re.sub(r"\s+", "", m.group(1)) if m else r["dano"],
                                  "tipo": m.group(2) if m else "?", "maos": r["empunhadura"], "hab": hab(r["habilidade"]), "pg": n})
            elif "limiares base" in cols:
                for r in linhas_tabela(n, y, cols, fim, xa, xb, "limiares base"):
                    a = re.match(r"^(\d+)\s*/\s*(\d+)$", r["limiares base"])
                    armaduras.append({"n": r["nome"], "patamar": pat, "limiares": [int(a.group(1)), int(a.group(2))] if a else r["limiares base"],
                                      "armadura": int(r["armadura base"]) if r["armadura base"].isdigit() else r["armadura base"],
                                      "hab": hab(r["habilidade"]), "pg": n})
    return armas, armaduras


def tesouros():
    it, cons, tipo = [], [], None
    for n in range(131, 137):
        sec = [(i[1], i[5].strip()) for i in itens(n) if i[4] == "EvelethCleanRegular" and i[3] == 12]
        for y, cols, fim, xa, xb in secoes_tabela(n):
            if "soma" not in cols: continue
            for ys, t in sec:
                if ys < y: tipo = "cons" if "CONSUM" in t.upper() else "item" if "ITENS" in t.upper() else tipo
            for r in linhas_tabela(n, y, cols, fim, xa, xb, "soma"):
                (cons if tipo == "cons" else it).append({"soma": r["soma"], "n": r["tesouro"], "t": r["descrição"], "pg": n})
    return sorted(it, key=lambda i: i["soma"]), sorted(cons, key=lambda i: i["soma"])


if __name__ == "__main__":
    A, D = equipamento()
    I, K = tesouros()
    json.dump({"armas": A, "armaduras": D, "itens": I, "consumiveis": K, "avisos": AVISOS}, open("tabelas.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for a in A: print(a["pg"], a["patamar"], a["slot"][:4], a["grupo"], "|", a["n"], "|", a["atributo"], "|", a["alcance"], "|", a["dano"], a["tipo"], "|", a["maos"], "|", a["hab"])
    for a in D: print(a["pg"], a["patamar"], a["n"], a["limiares"], a["armadura"], a["hab"], sep=" | ")
    print(len(A), len(D), len(I), len(K), AVISOS)
