"""Descrição e dados de rolagem das magias dos Livros do Jogador 2024 e 2014.
Para cada magia: círculo, texto e, quando o texto deixa claro, ataque ou salvaguarda, dano (dado e tipo),
cura, aumento por círculo acima e aumento do truque por nível de personagem.
Uso: python magias.py ldj24.txt ldj14.txt dados.json saida.json"""
import sys, json, re
from comum import norm, limpa_linhas, junta
L24 = open(sys.argv[1], encoding="utf-8").read().split("\n")
L14 = open(sys.argv[2], encoding="utf-8").read().split("\n")
D = json.load(open(sys.argv[3], encoding="utf-8"))
AT = {"Força":"for","Destreza":"des","Constituição":"con","Inteligência":"int","Sabedoria":"sab","Carisma":"car"}
DADO = r"\d+d\d+(?:\s*\+\s*\d+)?"

def le(L, cab, nomes):
    """Separa as magias: nome numa linha e, logo depois (pulando linhas vazias e números de página),
    a linha do círculo e da escola. Devolve {nome: (círculo, [linhas a partir da linha do círculo])}."""
    out, nome, lv, corpo = {}, None, 0, []
    def prox(i):
        for j in range(i + 1, min(i + 4, len(L))):
            t = L[j].strip()
            if t and not re.match(r"^\d{1,3}$", t): return j, t
        return None, ""
    i0 = next(i for i in range(len(L) - 1) if cab.match(prox(i)[1]) and norm(L[i]) in nomes)
    pula = -1
    for i in range(i0, len(L) - 1):
        if i <= pula: continue
        t = L[i].strip(); j, p = prox(i); m = cab.match(p)
        if t and m and len(t) < 60 and not t.endswith(".") and not cab.match(t):
            if nome: out[nome] = (lv, corpo)
            nome, lv = t, int(m.group(1)) if m.group(1) else 0
            corpo = [cab.sub("", p, count=1)]; pula = j; continue
        if nome: corpo.append(L[i])
    if nome: out[nome] = (lv, corpo)
    return out

def analisa(txt, ed):
    r = {}
    if ed == "2024":
        if re.search(r"ataque (de magia |mágico )?(corpo a corpo|à distância)", txt, re.I): r["t"] = "ataque"
        sv = re.search(r"salvaguarda de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)", txt)
        dn = re.search(r"(" + DADO + r") pontos? de dano ([A-ZÀ-Ý][a-zà-ÿ]+)", txt)
        cu = re.search(r"recuper\w+ [^.]*?(" + DADO + r")[^.]*?(modificador de atributo de conjuração)?", txt)
        up = re.search(r"(dano|cura)[^.]{0,60}?aumenta em (\d+d\d+) para cada círculo", txt)
        tr = re.search(r"aumenta em (\d+d\d+) quando você (?:alcança|atinge) (?:os níveis|o nível) 5", txt)
    else:
        if re.search(r"ataque (corpo-a-corpo|corpo a corpo|à distância) com magia", txt, re.I): r["t"] = "ataque"
        sv = re.search(r"teste de resistência de (Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma)", txt)
        dn = re.search(r"(" + DADO + r") (?:pontos )?de dano (?:de |do tipo )?([a-zà-ÿA-ZÀ-Ý]+)", txt)
        cu = re.search(r"recuper\w+ [^.]*?(" + DADO + r")[^.]*?(modificador de habilidade de conjuração)?", txt)
        up = re.search(r"(dano|cura)[^.]{0,60}?aumenta em (\d+d\d+) para cada nível", txt)
        tr = re.search(r"aumenta em (\d+d\d+) quando você (?:alcança|atinge) o 5", txt)
    if sv and "t" not in r: r["t"] = "salv"
    if sv: r["sv"] = AT[sv.group(1)]
    if dn: r["dano"] = re.sub(r"\s+", "", dn.group(1)); r["tipo"] = dn.group(2).lower()
    if cu and (not dn or cu.start() < dn.start()) and re.search(r"pontos de vida|PV", txt[cu.start():cu.end() + 40], re.I):
        fim_frase = txt.find(".", cu.end()); frase = txt[cu.start(): fim_frase if fim_frase > 0 else None]
        r["cura"] = re.sub(r"\s+", "", cu.group(1)); r["mod"] = bool(re.search(r"modificador de (atributo|habilidade) de conjuração", frase))
        if not dn: r.pop("t", None) if r.get("t") != "ataque" else None
    if up: r["up"] = up.group(2)
    if tr: r["truque"] = tr.group(1)
    return r

R = {}
for ed, L, cab, ini in (("2024", L24, re.compile(r"^(?:(\d)[º°] Círculo, |Truque de )(?=[A-ZÀ-Ý]\w+ \()"), re.compile(r"^Descrições das Magias|^Descrições de Magias")),
                        ("2014", L14, re.compile(r"^(?:(\d)[°º] nível de |Truque de )(?=(?:abjuração|adivinhação|conjuração|encantamento|evocação|ilusão|necromancia|transmutação)(?![a-zà-ÿ]))", re.I), re.compile(r"^DESCRIÇÃO DAS MAGIAS|^DESCRIÇÕES DAS MAGIAS"))):
    nomes = {norm(n): n for lst in D["magias"][ed].values() for circ in lst for n in circ}
    lidas = le(L, cab, nomes)
    R[ed], sobra = {}, []
    for nome, (lv, corpo) in lidas.items():
        n = nomes.get(norm(nome)) or (nome if nome != nome.upper() else " ".join(w if w.lower() in ("de", "do", "da", "dos", "das", "e", "a", "o") else w.capitalize() for w in nome.lower().split()))
        if norm(nome) not in nomes: sobra.append(nome)
        # cabeçalho (escola, tempo, alcance, componentes, duração): até a linha com "Duração:"
        k = next((i for i, l in enumerate(corpo[:8]) if "Duração:" in l), -1)
        cabec = re.sub(r"\s+", " ", " ".join(x.strip() for x in corpo[:k+1])).strip() if k >= 0 else ""
        txt = junta(limpa_linhas(corpo[k+1:]))
        R[ed][n] = dict(lv=lv, cab=cabec, txt=txt, **analisa(txt, ed))
    falta = [n for n in nomes.values() if norm(n) not in {norm(x) for x in R[ed]}]
    print(ed, "lidas", len(lidas), "casadas", len(R[ed]), "faltam", len(falta), falta[:40])
    print("  sem nome na lista do site:", sobra[:30])
json.dump(R, open(sys.argv[4], "w", encoding="utf-8"), ensure_ascii=False)
