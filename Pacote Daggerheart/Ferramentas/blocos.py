"""Transforma linhas em blocos: ('h', nível, texto), ('p', md), ('li', md)."""
from lib import *

CLITICOS = {"se", "lo", "la", "los", "las", "lhe", "lhes", "me", "te", "nos", "o", "a", "os", "as"}
HIFENS = collections.Counter()
MIN = "a-záéíóúâêôãõçà"


def nivel(l):
    f, s = l.f, l.s
    if f.startswith("Eveleth"):
        if s >= 15: return 1
        if s >= 10.5: return 2 if "Regular" in f else 3
        return 0
    if f == "QuestaSans-Bold" and s == 11: return 4
    if f == "QuestaSans-Medium" and s in (10, 11): return 5
    if f == "QuestaSans-Bold" and s == 10: return 5
    return 0


def ordena(n, meio=None):
    """linhas na ordem de leitura; linha que atravessa as duas colunas separa faixas"""
    w = PAGS[n - 1]["w"]
    meio = meio or w / 2 - 4
    ls = linhas(n, meio)
    cheia = [l for l in ls if l.col == 0 and l.x2 > meio + 25]
    if not cheia: return ls
    col = [l for l in ls if l not in cheia]
    out, ini = [], -1
    for c in sorted(cheia, key=lambda l: l.y) + [None]:
        y = c.y if c else 1e9
        faixa = [l for l in col if ini < l.y <= y]
        out += [l for l in faixa if l.col == 0] + [l for l in faixa if l.col == 1]
        if c: out.append(c)
        ini = y
    return out


def txt_de(sp): return "".join(t for t, _, _ in sp)


def cola(a, b):
    """junta duas linhas de spans; tira o hífen de separação"""
    ult = a[-1][0].rstrip()
    tb = txt_de(b)
    pal = re.search(r"([\wÀ-ú]*[" + MIN + r"])-$", ult)
    seg = re.match(r"\s*([" + MIN + r"]+)", tb)
    if pal and seg:
        if seg.group(1) not in CLITICOS:
            a[-1] = (ult[:-1], a[-1][1], a[-1][2])
            HIFENS[pal.group(1) + "-" + seg.group(1)] += 1
        else:
            a[-1] = (ult, a[-1][1], a[-1][2])
        return a + [(b[0][0].lstrip(), b[0][1], b[0][2])] + list(b[1:])
    if not a[-1][0].endswith(" "): a = a + [(" ", a[-1][1], a[-1][2])]
    return a + list(b)


def blocos(ls, nivel=nivel):
    out, ant = [], None
    for l in ls:
        t = l.texto()
        if not t: continue
        nv = nivel(l)
        if nv:
            junta = out and out[-1][0] == "h" and out[-1][1] == nv and ant and ant.col == l.col and ant.pg == l.pg \
                and 0 < l.y - ant.y < l.s * 1.75 and ant.f == l.f
            if junta: out[-1] = ("h", nv, out[-1][2] + " " + t)
            else: out.append(("h", nv, t))
            ant = l
            continue
        sp = list(l.sp)
        if re.match(r"^[•→►]", t):
            while sp and not sp[0][0].strip(): sp.pop(0)
            sp[0] = (re.sub(r"^\s*[•→►]\s*", "", sp[0][0]), sp[0][1], sp[0][2])
            while len(sp) > 1 and not sp[0][0].strip(): sp.pop(0)
            sp[0] = (sp[0][0].lstrip(), sp[0][1], sp[0][2])
            out.append(["li", sp, l.x])
            ant = l
            continue
        novo = True
        if out and out[-1][0] in ("p", "li") and ant:
            if ant.pg == l.pg and ant.col == l.col:
                gap = l.y - ant.y
                novo = gap > l.s * 1.48 or gap < 0
                if out[-1][0] == "li" and l.x < out[-1][2] + 2: novo = True
            else:
                fim = txt_de(out[-1][1]).rstrip()
                novo = bool(re.search(r"[.!?:…”)]$", fim)) or not re.match(r"[" + MIN + r"(\d]", t)
        if novo: out.append(["p", sp, l.x])
        else: out[-1][1] = cola(out[-1][1], sp)
        ant = l
    return [b if b[0] == "h" else (b[0], limpa(junta_md(b[1]))) for b in out]


# erros de impressão que aparecem no livro e nas cartas
ERROS = (("econtrá-la", "encontrá-la"), ("fazer uma teste", "fazer um teste"), ("zerar sua *Carga* receber", "zerar sua *Carga* para receber"))


def limpa(s):
    for a, b in (("­", ""), ("ﬁ", "fi"), ("ﬂ", "fl"), (" ", " ")): s = s.replace(a, b)
    s = re.sub(r"\s+([,.;:!?])(?=\s|$)", r"\1", s)
    s = s.replace("*****:** ", ":*** ").replace("*****: ", ":*** **")
    s = re.sub(r"([a-zà-ú])\.(?=[A-ZÀ-Ú][a-zà-ú]+ )", lambda m: m.group(1) + ". ", s)
    for a, b in ERROS: s = s.replace(a, b)
    return re.sub(r" {2,}", " ", s).strip()


def md(bl, base=3):
    """blocos -> markdown"""
    out, ant = [], None
    niveis = sorted({b[1] for b in bl if b[0] == "h"})
    for b in bl:
        if b[0] == "h": out.append("\n" + "#" * min(6, base + niveis.index(b[1])) + " " + frase(b[2]) + "\n")
        elif b[0] == "li": out.append(("" if ant == "li" else "\n") + "- " + b[1])
        else: out.append("\n" + b[1] + "\n")
        ant = b[0]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).replace("\n\n\n", "\n\n").strip()


MENORES = {"de", "da", "do", "das", "dos", "e", "a", "o", "com", "em", "na", "no", "ou", "para", "por", "à", "ao"}


def titulo(s):
    s = re.sub(r"\s+", " ", s).strip().lower()
    return " ".join(p if i and p in MENORES else p[:1].upper() + p[1:] for i, p in enumerate(s.split(" ")))


PROPRIOS = {"esperança": "Esperança", "daggerheart": "Daggerheart", "pcd": "PCD", "npcs": "NPCs", "npc": "NPC",
            "pv": "PV", "pf": "PF", "medo": "Medo"}


def frase(s):
    s = re.sub(r"\s+", " ", s).strip()
    if s != s.upper(): return s
    s = re.sub(r"[\wÀ-ú]+", lambda m: PROPRIOS.get(m.group(0), m.group(0)), s.lower())
    return re.sub(r"(^|[:.]\s+)([a-zà-ú])", lambda m: m.group(1) + m.group(2).upper(), s)


def maius(t):
    return re.sub(r"^(\**)([a-zà-ú])", lambda m: m.group(1) + m.group(2).upper(), t)
