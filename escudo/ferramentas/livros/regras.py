"""Glossário de Regras (LdJ 2024, apêndice C) e Condições (LdJ 2014, apêndice A) para a Biblioteca.
Uso: python regras.py ldj24.txt ldj14.txt saida.js   (os .txt saem do pdftotext sem -layout, como no gerar.py)"""
import re, sys, json
from comum import limpa_linhas, junta

FALSOS = {"Esfera Linha", "Percepção Sobrevivência", "Ínfero Monstruosidade Morto-vivo Planta"}   # linhas de tabela que parecem título

def glossario24(txt):
    L = txt.split("\n")
    ini = next(i for i, l in enumerate(L) if l.strip() == "Definições de Regras")
    fim = next(i for i in range(ini, len(L)) if L[i].strip().strip(chr(12)) == "ÍNDICE")
    bruto = [l for l in L[ini + 1:fim] if not re.match(r"^APÊNDICE C \|", l.strip())]
    linhas = limpa_linhas(bruto)
    marca = re.compile(r"^([A-ZÀ-Ý][^.!?:;,\[]{1,42}?)(?: \[([^\]]+)\])?$")
    ent, cur = [], None
    for i, l in enumerate(linhas):
        m = marca.match(l)
        prox = next((x for x in linhas[i + 1:i + 3] if x), "")
        ant = next((x for x in reversed(linhas[max(0, i - 2):i]) if x), "")
        titulo = m and (m.group(2) or (len(prox) > 55 and (not ant or len(ant) < 45 or re.search(r"[.!?:)”]$", ant))))
        if titulo and m.group(1).strip() in FALSOS: titulo = False
        if titulo and not re.match(r"^(Veja [Tt]ambém)", l):
            cur = {"n": m.group(1).strip(), "tag": m.group(2) or "", "l": []}; ent.append(cur)
        elif cur is not None:
            cur["l"].append(l)
    out, nomes = {}, {e["n"] for e in ent}
    for e in ent:
        if len(e["n"].split()) > 2 and sum(w in nomes for w in e["n"].split()) >= 3: continue   # linha de tabela
        t = junta(e["l"]).strip()
        if len(t) < 25: continue
        out[e["n"]] = {"tag": e["tag"], "txt": t}
    return out

def condicoes14(txt):
    L = txt.split("\n")
    ini = [i for i, l in enumerate(L) if l.strip() == "APÊNDICE A: CONDIÇÕES"][-1]
    fim = next(i for i in range(ini, len(L)) if "APÊNDICE B" in L[i])
    linhas = limpa_linhas(L[ini + 1:fim])
    nomes = ["AGARRADO","AMEDRONTADO","ATORDOADO","CAÍDO","CEGO","ENFEITIÇADO","ENVENENADO","IMPEDIDO","INCAPACITADO","INCONSCIENTE","EXAUSTÃO","INVISÍVEL","PARALISADO","PETRIFICADO","SURDO"]
    out, cur = {}, None
    bruto = [l for l in (x.strip() for x in L[ini + 1:fim])]
    for l in bruto:
        cab = next((n for n in nomes if l == n or l.startswith(n + " ")), None)
        if cab:
            cur = cab.capitalize(); out[cur] = [l[len(cab):].strip()] if l != cab else []
        elif cur and l and not re.match(r"^\d{1,3}$", l):
            out[cur].append(l)
    res = {}
    for n, ls in out.items():
        t = junta(limpa_linhas(ls)).replace("• ", "\n").strip()
        if n == "Exaustão":   # a tabela de níveis sai embaralhada do PDF
            niveis = ["Nível 1: desvantagem em testes de habilidade.", "Nível 2: deslocamento reduzido à metade.",
                      "Nível 3: desvantagem nas jogadas de ataque e testes de resistência.", "Nível 4: máximo de pontos de vida reduzido à metade.",
                      "Nível 5: deslocamento reduzido a 0.", "Nível 6: morte."]
            t = re.sub(r"Nível 1 2 3 .*? Morte ", lambda m: "\n" + "\n".join(niveis) + "\n", t, flags=re.S)
        res[n] = {"tag": "Condição", "txt": re.sub(r"\n+", "\n", t)}
    return res

if __name__ == "__main__":
    t24, t14 = open(sys.argv[1], encoding="utf-8").read(), open(sys.argv[2], encoding="utf-8").read()
    # o PDF cola artigos na palavra seguinte ("Acriatura"): igual ao gerar.py
    voc = set(re.findall(r"\b[a-zà-ÿ]{3,}\b", t24 + t14))
    separa = lambda s: re.sub(r"\b(O|A|Os|As|Um|Uma|E|Ao|No|Na|Do|Da)([a-zà-ÿ]{3,})\b", lambda m: m.group(1) + " " + m.group(2) if m.group(0).lower() not in voc and m.group(2) in voc else m.group(0), s)
    fx = lambda d: {k: {"tag": v["tag"], "txt": separa(v["txt"])} for k, v in d.items()}
    g, c = fx(glossario24(t24)), fx(condicoes14(t14))
    with open(sys.argv[3], "w", encoding="utf-8") as f:
        f.write("/* Glossário de Regras do Livro do Jogador 2024 (apêndice C) e Condições do Livro do Jogador 2014 (apêndice A), para a Biblioteca.\n"
                "   Gerado por ferramentas/livros/regras.py a partir dos PDFs; não editar à mão. */\n")
        f.write("window.ESCUDO = window.ESCUDO || {};\nESCUDO.data = ESCUDO.data || {};\nESCUDO.data.regras = ")
        json.dump({"2024": g, "2014": c}, f, ensure_ascii=False, separators=(",", ":"))
        f.write(";\n")
    print(len(g), "verbetes 2024;", len(c), "condições 2014")
