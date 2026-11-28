"""Texto dos talentos do Livro do Jogador 2024 (cap. 5) e 2014 (cap. 6).
Uso: python talentos.py ldj24.txt ldj14.txt saida.json"""
import sys, json, re
from comum import norm, limpa_linhas, junta
L24 = open(sys.argv[1], encoding="utf-8").read().split("\n")
L14 = open(sys.argv[2], encoding="utf-8").read().split("\n")
TIPO = re.compile(r"^Talento (de Origem|Geral|de Estilo de Luta|de Dádiva Épica)\b(.*)$")

# ---------- 2024: o nome vem na linha antes de "Talento de ..." ----------
t24, nome, cat, corpo = {}, None, "", []
ini = next(i for i, l in enumerate(L24) if l.strip() == "Talentos de Origem" and i > 10000)
fim = next(i for i, l in enumerate(L24) if i > ini and re.match(r"^(Capítulo 6|CAPÍTULO 6 | EQUIPAMENTO|Equipamento)$", l.strip()))
def fecha():
    if nome: t24[nome] = {"cat": cat, "txt": junta(limpa_linhas(corpo))}
linhas = L24[ini:fim]
for i, l in enumerate(linhas):
    t = l.strip()
    if i + 1 < len(linhas) and TIPO.match(linhas[i+1].strip()) and t and len(t.split()) <= 6:
        fecha(); nome, corpo = t, []; m = TIPO.match(linhas[i+1].strip()); cat = (m.group(1) + m.group(2)).strip(); continue
    if TIPO.match(t) or re.match(r"^Talentos (de Origem|Gerais|de Estilo de Luta|de Dádiva Épica)$", t) or re.match(r"^Estes talentos estão na categoria", t): continue
    if nome: corpo.append(l)
fecha()
# o capítulo termina em tabelas e no próximo capítulo: corta o último
# ---------- 2014: títulos em maiúsculas ----------
NOMES14 = ["Adepto Elemental","Adepto Marcial","Alerta","Ambidestro","Atacante Bestial","Atirador Aguçado","Atirador de Magia","Ator","Atleta","Combatente Montado","Conjurador de Guerra","Conjurador de Ritual","Curandeiro","Duelista Defensivo","Especialista em Besta","Especialista em Briga","Explorador de Cavernas","Imobilizador","Iniciado em Magia","Investida Poderosa","Líder Inspirador","Maestria em Arma de Haste","Maestria em Armadura Média","Maestria em Armadura Pesada","Matador de Conjuradores","Mente Afiada","Mestre de Armas","Mestre de Armas Grandes","Mestre de Escudo","Mobilidade","Observador","Perito","Poliglota","Proteção Leve","Proteção Moderada","Proteção Pesada","Resiliente","Resistente","Robusto","Sentinela","Sorrateiro","Sortudo"]
por = {norm(n): n for n in NOMES14}
ini = next(i for i, l in enumerate(L14) if l.strip() == "ADEPTO ELEMENTAL")
fim = next(i for i, l in enumerate(L14) if i > ini + 50 and re.match(r"^CAPÍTULO 7|^PARTE 2", l.strip()))
t14, nome, corpo = {}, None, []
def fecha14():
    if nome: t14[nome] = {"cat": "", "txt": junta(limpa_linhas([x.replace("", "• ") for x in corpo]))}
for l in L14[ini:fim]:
    t = l.strip()
    if norm(t) in por and t.upper() == t: fecha14(); nome, corpo = por[norm(t)], []; continue
    if nome: corpo.append(l)
fecha14()
print("2024", len(t24), list(t24)[:80]); print("2014", len(t14), [n for n in NOMES14 if n not in t14])
json.dump({"2024": t24, "2014": t14}, open(sys.argv[3], "w", encoding="utf-8"), ensure_ascii=False)
