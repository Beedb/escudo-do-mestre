"""Lê o JSON do itens.mjs e devolve as linhas de cada página, por coluna, já sem a marca do comprador."""
import json, os, re, collections
DADOS = os.environ.get("DH_JSON", "livro.json")
PAGS = json.load(open(DADOS, encoding="utf-8"))
MARCA = re.compile(r"@")  # a marca do comprador usa só Helvetica, que fica em FORA
FORA = {"Helvetica", "EllisHandRegular", "BlambotCasual"}

# "fi ca", "Difi culdade", "fl oresta": espaço falso depois da ligadura
LIGA = re.compile(r"(f[il]) (?=[a-zà-ú])")
# algarismos alternativos da fonte (conferidos nas páginas)
ALGAR = {0xE53F: "0", 0xE544: "4", 0xE545: "5", 0xE546: "6", 0xE547: "7", 0xE548: "8"}

class Linha:
    __slots__ = ("x", "x2", "y", "f", "s", "sp", "col", "pg")
    def texto(self): return "".join(t for t, _, _ in self.sp).strip()
    def md(self): return junta_md(self.sp)
    def __repr__(self): return f"p{self.pg}c{self.col} x{self.x:.0f} y{self.y:.0f} {self.f}/{self.s} {self.texto()}"

def estilo(f): return ("b" if re.search("Bold|Black|Heavy", f) else "") + ("i" if "Italic" in f else "")

def junta_md(sp):
    """[(texto, fonte, tam)] -> markdown com ** e *"""
    partes = []
    for t, f, _ in sp:
        e = estilo(f)
        if partes and (partes[-1][1] == e or not t.strip()): partes[-1][0] += t
        else: partes.append([t, e])
    out = ""
    for t, e in partes:
        m = {"": "", "b": "**", "i": "*", "bi": "***"}[e]
        a, c, z = re.match(r"^(\s*)(.*?)(\s*)$", t, re.S).groups()
        out += a + (m + c + m if c else "") + z
    return re.sub(r"[ \t]+", " ", out).strip()

def itens(n):
    """itens úteis da página n (1-based)"""
    p = PAGS[n - 1]
    return [i[:5] + [LIGA.sub(lambda m: m.group(1), i[5]).translate(ALGAR)] + i[6:] for i in p["it"] if i[4] not in FORA and not i[6] and not MARCA.search(i[5])
            and -5 < i[0] < p["w"] + 5 and 30 < i[1] < p["h"] - 30]

def linhas_de(its, n, col, tol=2.5):
    its = sorted(its, key=lambda i: (i[1], i[0])); gr = []
    for i in its:
        if gr and abs(gr[-1][0][1] - i[1]) <= tol: gr[-1].append(i)
        else: gr.append([i])
    out = []
    for g in gr:
        g.sort(key=lambda i: i[0]); sp = []; fim = None
        for x, y, w, s, f, t, _ in g:
            if fim is not None and x - fim > s * .18 and sp and not sp[-1][0].endswith(" ") and not t.startswith(" "):
                sp.append((" ", sp[-1][1], s))
            sp.append((t, f, s)); fim = x + w
        if not "".join(t for t, _, _ in sp).strip(): continue
        l = Linha(); vis = [i for i in g if i[5].strip()]
        l.x = min(i[0] for i in vis); l.x2 = max(i[0] + i[2] for i in vis); l.y = g[0][1]
        maior = collections.Counter()
        for i in vis: maior[(i[4], i[3])] += len(i[5].strip())
        (l.f, l.s), _ = maior.most_common(1)[0]
        l.sp = sp; l.col = col; l.pg = n; out.append(l)
    return out

def separa(its, meio):
    """(esquerda, direita). Trecho à direita do meio que continua, sem vão, um da esquerda fica na esquerda"""
    esq, dr, ant = [], [], None
    for i in sorted(its, key=lambda i: (round(i[1]), i[0])):
        if i[0] < meio: esq.append(i); ant = i
        elif ant and abs(ant[1] - i[1]) < .6 and -2 < i[0] - (ant[0] + ant[2]) < 6: esq.append(i); ant = i
        else: dr.append(i); ant = None
    return esq, dr

def linhas(n, meio=None):
    """linhas da página: coluna esquerda inteira, depois a direita"""
    its = itens(n); meio = meio or PAGS[n - 1]["w"] / 2 - 4
    e, d = separa(its, meio)
    return linhas_de(e, n, 0) + linhas_de(d, n, 1)

if __name__ == "__main__":
    import sys
    for a in sys.argv[1:]:
        for l in linhas(int(a)): print(l)
