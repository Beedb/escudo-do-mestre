"""Funções comuns dos extratores do Livro do Jogador (texto do pdftotext sem -layout)."""
import re, unicodedata

def norm(s):
    s = unicodedata.normalize("NFD", s.lower())
    return re.sub(r"[^a-z0-9]+", " ", "".join(ch for ch in s if unicodedata.category(ch) != "Mn")).strip()

LIXO = [
    re.compile(r"^\d{1,3}$"),                       # número de página
    re.compile(r"^CAP[IÍ]TULO \d+ ?\|"),            # cabeçalho
    re.compile(r"^[A-ZÀ-Ý .'\-]{4,}$"),             # crédito de artista (maiúsculas)
    re.compile(r"^\f"),
    re.compile(r"^[\d\s—–+\-º°/]+$"),              # linha só de números (tabelas)
]
def limpa_linhas(linhas):
    out = []
    for l in linhas:
        t = l.strip().replace("\f", "")
        if not t: out.append(""); continue
        if any(r.search(t) for r in LIXO): continue
        out.append(t)
    return out

def junta(linhas):
    """Junta linhas quebradas no meio da frase; parágrafos separados por linha em branco ou frase terminada."""
    txt, par = [], ""
    for l in linhas:
        if not l:
            if par and re.search(r"[.!?:)»”]$", par): txt.append(par); par = ""
            continue
        if not par: par = l
        elif re.search(r"[.!?:)»”]$", par) and (l[:1].isupper() or l[:1].isdigit()): txt.append(par); par = l
        elif par.endswith("-") and not par.endswith(" -"): par = par[:-1] + l
        else: par += " " + l
    if par: txt.append(par)
    t = "\n".join(re.sub(r"\s+", " ", p).strip() for p in txt if p.strip())
    return re.sub(r"\b([A-ZÀ-Ý]) (?=[a-zà-ý]{2,})", r"\1", t)  # "I nvocando" -> "Invocando"
