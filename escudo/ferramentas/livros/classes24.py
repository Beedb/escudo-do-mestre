"""Texto das características de classe e subclasse do Livro do Jogador 2024.
Uso: python classes24.py ldj24.txt dados.json saida.json"""
import sys, json, re
from comum import norm, limpa_linhas, junta
L = open(sys.argv[1], encoding="utf-8").read().split("\n")
D = json.load(open(sys.argv[2], encoding="utf-8"))
CAR, SUB = D["car"]["2024"], D["SUB24"]
ORDEM = ["Bárbaro","Bardo","Bruxo","Clérigo","Druida","Feiticeiro","Guardião","Guerreiro","Ladino","Mago","Monge","Paladino"]
CAB = re.compile(r"^Nível (\d+): (.+)$")
subnomes = {norm(s): (c, s) for c in ORDEM for s in SUB.get(c, [])}
# começo de cada classe: a linha "Traços Básicos de X" (vem depois do título do capítulo)
inicio = {}
for i, l in enumerate(L):
    m = re.match(r"^Traços Básicos d[eo] (.+)$", l.strip())
    if m and m.group(1).strip() in ORDEM and m.group(1).strip() not in inicio: inicio[m.group(1).strip()] = i
fim_cap = next(i for i, l in enumerate(L) if i > inicio["Paladino"] and re.match(r"^Capítulo 4|^CAPÍTULO 4$|^Origens do Personagem$", l.strip()))
res, falta = {}, []
# listas de opções que o livro põe no fim da classe: vão para a característica que as usa
OPCOES = {"Opções de Invocações Místicas": "Bruxo||1|Invocações Místicas", "Opções de Metamagia": "Feiticeiro||2|Metamagia", "Opções de Manobra": "Guerreiro|Mestre da Batalha|3|Superioridade em Combate"}
extra = {}
for k, cls in enumerate(ORDEM):
    a = inicio[cls]; b = inicio[ORDEM[k+1]] if k + 1 < len(ORDEM) else fim_cap
    # contextos possíveis: a classe ("") e cada subclasse, com a lista de (nível, nome) que o site espera
    esp = {"": CAR[cls]["base"]}; esp.update(CAR[cls].get("sub", {}))
    def onde(n, nome, atual):
        ok = [x for x, l in esp.items() if any(str(a) == n and (nome == b or nome.startswith(b + " ")) for a, b in l)]
        if not ok: return atual, nome
        x = atual if atual in ok else ok[0]
        return x, next(b for a, b in esp[x] if str(a) == n and (nome == b or nome.startswith(b + " ")))
    ctx, cab, corpo = "", None, []
    def fecha():
        if cab and cab[0] == "op": extra.setdefault(cab[1], junta(limpa_linhas(corpo)))
        elif cab: res.setdefault(cls + "|" + cab[2] + "|" + cab[0] + "|" + cab[1], junta(limpa_linhas(corpo)))
    for l in L[a:b]:
        t = l.strip()
        m = CAB.match(t)
        if m:
            fecha(); x, nome = onde(m.group(1), m.group(2).strip(), ctx); cab, corpo = (m.group(1), nome, x), []; continue
        if t in OPCOES: fecha(); cab, corpo = ("op", OPCOES[t], ""), []; continue
        n = norm(t)
        if n in subnomes and subnomes[n][0] == cls:
            fecha(); cab, corpo, ctx = None, [], subnomes[n][1]; continue
        if re.match(r"^(Subclasses de |Subclasse$|Subclasse [A-ZÀ-Ý]|Traços Básicos|Lista de Magias d|Magias de \w+ de (Truques|\d))", t) or t in ORDEM or re.match(r"^.{3,60} \d{2,3}$", t) and norm(t.rsplit(" ", 1)[0]) in subnomes: fecha(); cab, corpo = None, []; continue
        if cab: corpo.append(l)
    fecha()
for k, v in extra.items(): res[k] = res.get(k, "") + chr(10) + v
# confere com a lista de nomes do site
for cls in ORDEM:
    for sub, lista in [("", CAR[cls]["base"])] + list(CAR[cls].get("sub", {}).items()):
        for n, nome in lista:
            if (cls + "|" + sub + "|" + str(n) + "|" + nome) not in res: falta.append(cls + "|" + sub + "|" + str(n) + "|" + nome) if nome != "Aumento no Valor de Atributo" else None
print("achadas", len(res), "faltam", len(falta)); print("\n".join(falta[:80]))
json.dump(res, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
