"""Texto das 270 cartas (sem arte, créditos e marca do comprador). Rodar com DH_JSON apontando para o JSON das cartas."""
from blocos import *

AVISOS = []
# 21 cartas por domínio, nesta ordem, a partir da 82 (conferido na faixa de cada carta; o montar.py compara com o apêndice do livro)
DOMINIOS = ["Arcano", "Lâmina", "Falange", "Códice", "Graça", "Meia-noite", "Sabedoria", "Esplendor", "Valor"]
# cartas que guardam marcadores ou dados em cima delas
MARCADORES = {77, 83, 88, 128, 168, 172, 177, 189, 203, 205, 217, 218, 225, 240}
DADOS = {46: ("dados", "d6"), 157: ("dados", "d8"), 222: ("valor", "d6"), 241: ("valor", "d6")}  # "valor": um dado só, que sobe de 1 em 1
# erros só das cartas: (errado, certo)
CERTO = {149: ("ela é revelada", "ele é revelado"), 209: ("testede", "teste de")}
NOMES = {"Calejado Pela Batalha": "Calejado pela Batalha", "Testar Os Limites": "Testar os Limites"}
# onde a regra da carta difere do apêndice do livro v1.1: fica a carta, com o aviso
OBS = {95: "No livro básico v1.1, esta carta é um Talento.",
       152: "No livro básico v1.1, Repudiar usa um teste de reação, e não de conjuração.",
       153: "No livro básico v1.1, a Muralha de Fogo é temporária."}
TIPO = {"spell": "Feitiço", "feitiço": "Feitiço", "talento": "Talento", "grimório": "Grimório", "grimoire": "Grimório"}


def limpos(p):
    return [i[:5] + [LIGA.sub(lambda m: m.group(1), i[5])] + i[6:] for i in p["it"]
            if i[4] != "Helvetica" and not i[6] and not MARCA.search(i[5]) and i[3] > 4.5 and i[1] < 240]


def carta(k, p):
    num = next((int(m.group(1)) for i in p["it"] for m in [re.search(r"(\d{3})\s*/\s*270", i[5])] if m), None)
    c = {"num": num}
    its, corpo, nome = limpos(p), [], []
    for i in its:
        t, f, s = i[5].strip(), i[4], i[3]
        if not t:
            corpo.append(i)
            continue
        if f.startswith("Eveleth"):
            if s == 16: c["nivel"] = int(t)
            elif s == 10: c["custo"] = int(t)
            elif s == 6: c["tipo"] = TIPO.get(t.lower(), t)
            elif s in (8, 13, 14, 15): nome.append(i)
            else: corpo.append(i)
        elif f == "Overpass-Light" and s == 6:
            j = t.replace(" ", "")
            c["grupo"] = {"ANCESTRALIDADE": "ancestralidade", "COMUNIDADE": "comunidade"}.get(j, j)
        elif f == "Overpass-SemiBoldItalic" and t in ("Fundamental", "Especialização", "Maestria"):
            c["grupo"], c["etapa"] = "subclasse", t
        else: corpo.append(i)
    c["n"] = titulo(" ".join(l.texto() for l in linhas_de(nome, k, 0)))
    if "nivel" in c: c["grupo"] = "dominio"
    elif 55 <= num <= 72: c["grupo"] = "ancestralidade"
    topo = max([i[1] for i in nome], default=0)
    bl = blocos(linhas_de([i for i in corpo if i[1] > topo - 1], k, 0), lambda l: 0)
    if bl and re.match(r"^\**ATRIBUTO DE CONJURAÇÃO", bl[0][1]):
        m = re.match(r"^\**ATRIBUTO DE CONJURAÇÃO:\**:?\s*\**([A-ZÀ-Ú]+)\**\s*(.*)$", bl[0][1], re.S)
        c["conj"] = titulo(m.group(1))
        bl = ([("p", m.group(2))] if m.group(2) else []) + bl[1:]
    c["texto"] = md(bl)
    if num == 220:  # tabela desenhada na carta
        ini, tab = c["texto"].split("\n\n**1d6 Consumível Efeito 1** ")
        c["texto"] = ini + "\n\n- **1:** Um alimento único (recupera 2 Pontos de Fadiga)\n- **2:** Uma bela relíquia (receba 2 Pontos de Esperança)\n- **3:** Uma runa arcana (+2 em um teste de conjuração)\n- **4:** Um frasco curativo (recupera 2 Pontos de Vida)\n- **5:** Um talismã da sorte (role qualquer dado novamente)\n- **6:** *Escolha uma das opções acima.*"
    if num == 218:  # quadro de limiares desenhado na carta
        c["texto"] = c["texto"].split("\n\ndano dano dano")[0] + "\n\n- Dano menor (abaixo de **15**): marque 1 PV\n- Dano maior (**15** ou mais): marque 2 PV\n- Dano grave (**30** ou mais): marque 3 PV"
    c["n"] = NOMES.get(c["n"], c["n"])
    if num in CERTO:
        if CERTO[num][0] not in c["texto"]: AVISOS.append((num, "correção não achada"))
        c["texto"] = c["texto"].replace(*CERTO[num])
    c["texto"] = re.sub(r"(?m)^\*\*\*([^*\n]+)\*\*\*: ", lambda m: "***" + m.group(1) + ":*** ", c["texto"]).replace("**.**", ".")
    if num >= 82: c["dominio"] = DOMINIOS[(num - 82) // 21]
    if num in MARCADORES: c["contador"] = {"tipo": "marcadores"}
    if num in DADOS: c["contador"] = dict(zip(("tipo", "dado"), DADOS[num]))
    if bool(re.search(r"marcador(es)? (nesta|na sua) carta|marcadores[^.]{0,80}nesta carta|coloque marcadores|colocar? \*\*1d\d+\*\* nesta carta|coloque \*\*1d\d+\*\* nesta carta", c["texto"])) != ("contador" in c):
        AVISOS.append((num, c["n"], "contador"))
    if num in OBS: c["obs"] = OBS[num]
    for x in ("grupo", "n", "texto"):
        if not c.get(x): AVISOS.append((k + 1, "sem", x))
    if c.get("grupo") == "dominio":
        for x in ("nivel", "custo", "tipo"):
            if x not in c: AVISOS.append((k + 1, c["n"], "sem", x))
    return c


if __name__ == "__main__":
    C = sorted((carta(k, p) for k, p in enumerate(PAGS[::2])), key=lambda c: c["num"])
    if [c["num"] for c in C] != list(range(1, 271)): AVISOS.append("numeração com falha")
    json.dump({"cartas": C, "avisos": AVISOS}, open("cartas-texto.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(C), collections.Counter(c.get("grupo") for c in C))
    print(collections.Counter(c.get("tipo") for c in C if c.get("grupo") == "dominio"), collections.Counter(c.get("nivel") for c in C if "nivel" in c))
    for c in C:
        t = re.sub(r"[*]", "", c["texto"])
        if not re.search(r"[.!?)”;]$", t) or c["texto"].count("*") % 2 or re.search(r"\n\n[a-zà-ú]", t) or len(c["n"]) < 3: print("??", c["num"], c["n"], "|", c["texto"][-110:].replace("\n", " / "))
    print(*AVISOS, sep="\n")
