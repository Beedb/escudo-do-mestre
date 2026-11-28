"""Texto das características de classe e de subclasse do Livro do Jogador 2014.
Os títulos são linhas em maiúsculas. As da classe casam com os nomes do site (data/caracteristicas.js);
as da subclasse saem com o nível lido do próprio texto ("No 3° nível...").
Uso: python classes14.py ldj14.txt dados.json saida.json"""
import sys, json, re
from comum import norm, limpa_linhas, junta
L = open(sys.argv[1], encoding="utf-8").read().split("\n")
D = json.load(open(sys.argv[2], encoding="utf-8"))
CAR, SUB = D["car"]["2014"], D["SUB14"]
ORDEM = ["Bárbaro","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guerreiro","Ladino","Mago","Monge","Paladino","Patrulheiro"]
TIT = re.compile(r"^[A-ZÀ-Ý0-9][A-ZÀ-Ý0-9 ,'’\-()]{2,}$")
NIVEL = re.compile(r"(\d{1,2})\s*[°º]\s*n[ií]vel")
sem_par = lambda s: re.sub(r"\s*\(.*\)$", "", s)

# começo de cada classe: a primeira linha com o nome em maiúsculas depois do capítulo de raças
base0 = next(i for i, l in enumerate(L) if l.strip() == "BÁRBARO" and i > 1000)
inicio, i = {}, base0
for cls in ORDEM:
    i = next(j for j in range(i, len(L)) if L[j].strip() == cls.upper()); inicio[cls] = i; i += 1
fim = next(j for j in range(inicio["Patrulheiro"], len(L)) if re.match(r"^(CAPÍTULO 4|PERSONALIDADE E ANTECEDENTE)", L[j].strip()))

res = {}
for k, cls in enumerate(ORDEM):
    a = inicio[cls]; b = inicio[ORDEM[k+1]] if k + 1 < len(ORDEM) else fim
    PULA = ("Característica de", "Habilidade de", "Aprimoramento")
    chave = lambda x: " ".join(w for w in norm(x).split() if w not in ("de", "do", "da", "dos", "das"))
    base = {chave(sem_par(n)): sem_par(n) for _, n in CAR[cls]["base"] if not n.startswith(PULA)}
    nivel_base = {}
    for n, nome in CAR[cls]["base"]: nivel_base.setdefault(sem_par(nome), n)
    subs = {norm(s): s for s in SUB.get(cls, [])}
    ctx, cab, corpo = "", None, []
    def fecha():
        if not cab: return
        t = junta(limpa_linhas(corpo))
        if ctx and cab[0] is None:
            # nível: o menor número da primeira frase que fala em "nível"
            m = NIVEL.search(t[:300])
            if m:
                ini = max(t.rfind(".", 0, m.start()) + 1, 0); fimf = t.find(".", m.end()); fr = t[ini: fimf if fimf > 0 else len(t)]
                cab[0] = min(int(x) for x in re.findall(r"(\d{1,2})\s*[°º]", fr) or [m.group(1)])
            else: cab[0] = 0
        res.setdefault(cls + "|" + ctx + "|" + str(cab[0]) + "|" + cab[1], t)
    for l in L[a:b]:
        t = l.strip()
        if TIT.match(t) and not re.match(r"^\d+$", t):
            n = norm(t)
            if n in subs: fecha(); ctx, cab, corpo = subs[n], None, []; continue
            if not ctx and chave(t) in base: fecha(); nome = base[chave(t)]; cab, corpo = [nivel_base[nome], nome], []; continue
            if ctx:
                # título dentro da subclasse: é característica nova se o texto que vem fala em nível
                fecha(); cab, corpo = [None, " ".join(w if i and w in ("de", "do", "da", "dos", "das", "e", "em", "a", "o", "com", "no", "na") else w[:1].upper() + w[1:] for i, w in enumerate(t.lower().split()))], []; continue
            if t in ("PROFICIÊNCIAS", "EQUIPAMENTO", "PONTOS DE VIDA", "INÍCIO RÁPIDO") or n == norm(cls): fecha(); cab, corpo = None, []; continue
            corpo.append(""); corpo.append(t[:1] + t[1:].lower() + "."); continue
        if cab: corpo.append(l)
    fecha()

# títulos da subclasse sem nível no texto: juntam-se à característica anterior
out, ult = {}, None
for k, v in res.items():
    cls, sub, n, nome = k.split("|")
    if sub and n == "0":
        if ult and ult.split("|")[:2] == [cls, sub]: out[ult] += "\n" + nome + ". " + v
        continue
    out[k] = v; ult = k
falta = [cls + "|" + n for cls in ORDEM for _, n in CAR[cls]["base"] if not n.startswith(("Característica de", "Habilidade de", "Aprimoramento")) and not any(k.startswith(cls + "||") and k.endswith("|" + sem_par(n)) for k in out)]
print("achadas", len(out), "faltam", len(falta)); print("\n".join(falta))
for cls in ORDEM:
    for s in SUB.get(cls, []):
        q = [k.split("|", 2)[2] for k in out if k.startswith(cls + "|" + s + "|")]
        if not q: print("SUBCLASSE SEM NADA", cls, s)
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
