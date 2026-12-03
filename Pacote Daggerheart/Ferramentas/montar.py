"""Junta os JSONs da pasta atual no pacote único, confere as quantidades e procura dados do comprador.
Uso: python montar.py "<saida.json>"   (a saída só é gravada se tudo passar)
Antes: personagem, tabelas, adversarios, extras, regras e apendice com DH_JSON=livro.json; cartas com DH_JSON=cartas.json"""
import collections, datetime, json, re, sys


def le(n): return json.load(open(n, encoding="utf-8"))


P, T, B, X, R, C = map(le, ("personagem.json", "tabelas.json", "bestiario.json", "extras.json", "regras.json", "cartas-texto.json"))
DO = {"Arcano": "do", "Códice": "do", "Esplendor": "do", "Valor": "do"}


def linha(c):
    """o que vem depois do nome, no formato combinado: tipo | nível e domínio | custo"""
    g = c["grupo"]
    if g == "dominio": p = [c["tipo"], f"{c['nivel']}º nível {DO.get(c['dominio'], 'da')} {c['dominio']}", f"Custo {c['custo']}"]
    elif g == "subclasse": p = [c["classe"], c["etapa"]] + (["Conjuração: " + c["conj"]] if c.get("conj") else [])
    else: p = [g.capitalize()]
    return " | ".join(p)


CLASSE = {s["n"]: s["classe"] for s in P["subclasses"]}
for c in C["cartas"]:
    if c["grupo"] == "subclasse": c["classe"] = CLASSE.get(c["n"], "")
    c["linha"] = linha(c)
D = {
    "classes": P["classes"], "subclasses": P["subclasses"], "ancestralidades": P["ancestralidades"], "comunidades": P["comunidades"],
    "dominios": P["dominios"], "cartas": C["cartas"], "formas": X["formas"],
    "armas": T["armas"], "armaduras": T["armaduras"], "itens": T["itens"], "consumiveis": T["consumiveis"],
    "adversarios": B["adversarios"], "exemplos": B["exemplos"], "ambientes": B["ambientes"],
    "regras": R["regras"] + [{"cap": "Companheiro animal", "sec": "", "t": "Companheiro animal", "pg": 50, "texto": X["companheiro"]}],
}
ESPERADO = {"classes": 9, "subclasses": 18, "ancestralidades": 18, "comunidades": 9, "dominios": 9, "cartas": 270, "formas": 24,
            "armas": 204, "armaduras": 34, "itens": 60, "consumiveis": 60, "adversarios": 129, "exemplos": 10, "ambientes": 19}
erros = []
for k, v in ESPERADO.items():
    if len(D[k]) != v: erros.append(f"{k}: {len(D[k])} (esperado {v})")
for k, v in D.items():
    if k == "regras": continue
    rep = [n for n, q in collections.Counter((x["n"], x.get("etapa"), x.get("classe")) for x in v).items() if q > 1]
    if rep: erros.append(f"{k}: nome repetido {rep}")
pac = {"formato": "escudo-pacote", "versao": 1, "sistema": "dh", "nome": "Daggerheart: Livro Básico v1.1 e cartas",
       "gerado": datetime.date.today().isoformat(), "contagens": {k: len(v) for k, v in D.items()}, "dados": D}
txt = json.dumps(pac, ensure_ascii=False, separators=(",", ":"))
# as palavras da marca saem dos próprios PDFs (fonte Helvetica); nada pessoal fica escrito aqui
marca = {i[5].strip() for a in ("livro.json", "cartas.json") for p in le(a) for i in p["it"] if i[4] == "Helvetica" and i[5].strip()}
marca = {m for m in marca if not re.fullmatch(r"[\W\d]+", m)}
partes = {w for m in marca for w in re.split(r"[\s@.]+", m) if len(w) > 5}
print("marcas procuradas:", len(marca), "e", len(partes), "partes")
if not marca: erros.append("não achei a marca para comparar")
if "@" in txt or any(m.lower() in txt.lower() for m in marca) or any(re.search(r"\b" + re.escape(w) + r"\b", txt, re.I) for w in partes): erros.append("DADO DO COMPRADOR no pacote")
est = collections.Counter(ch for ch in txt if not re.match(r"[\x20-\x7eÀ-ÿ–—“”‘’…•º°ª×−]", ch))
if any(0xE000 <= ord(c) <= 0xF8FF or ord(c) < 32 or c in "�⟦⟧" for c in est): erros.append("caractere inválido")
print(pac["contagens"], round(len(txt.encode()) / 1024), "KB")
print("caracteres fora do comum:", {f"{c} {ord(c):x}": (q, txt[max(0, txt.index(c) - 25):txt.index(c) + 15]) for c, q in est.items()})
for x in D["classes"]:
    falta = [k for k in ("desc", "dominios", "evasao", "pv", "itens", "esperanca", "habs", "perguntas", "vinculos") if not x.get(k)]
    if falta: erros.append((x["n"], falta))
for x in D["subclasses"]:
    falta = [k for k in ("desc", "fundamental", "especializacao", "maestria") if not x.get(k)]
    if falta: erros.append((x["n"], falta))
# cartas: avisos da extração, campos, 21 por domínio (3 de 1º nível e 2 de cada outro) e comparação com o apêndice do livro
erros += C["avisos"]
CAMPOS = {"dominio": ("dominio", "tipo", "nivel", "linha"), "subclasse": ("classe", "etapa", "linha"), "ancestralidade": ("linha",), "comunidade": ("linha",)}
for c in D["cartas"]:
    falta = [k for k in CAMPOS[c["grupo"]] if not c.get(k)] + (["custo"] if c["grupo"] == "dominio" and "custo" not in c else [])
    if falta: erros.append((c["num"], c["n"], falta))
grupos = dict(collections.Counter(c["grupo"] for c in D["cartas"]))
if grupos != {"subclasse": 54, "ancestralidade": 18, "comunidade": 9, "dominio": 189}: erros.append(grupos)
niv = collections.Counter((c["dominio"], c["nivel"]) for c in D["cartas"] if c["grupo"] == "dominio")
if len(niv) != 90 or any(q != (3 if n == 1 else 2) for (_, n), q in niv.items()) or {d for d, _ in niv} != {x["n"] for x in D["dominios"]}: erros.append("cartas por domínio e nível")
so = lambda s: re.sub(r"\W", "", s.lower())
doms = {so(c["n"]): c for c in D["cartas"] if c["grupo"] == "dominio"}
for a in le("apendice.json"):
    c = doms.pop(so(a["n"]), None)
    dif = [k for k in ("dominio", "tipo", "nivel", "custo") if not c or c[k] != a.get(k)]
    if dif and not (c and c["num"] == 95 and dif == ["tipo"]): erros.append(("apêndice", a["n"], dif))
if doms: erros.append(("sem apêndice", list(doms)))
for s in D["subclasses"]:
    e = {c["etapa"]: c for c in D["cartas"] if c["grupo"] == "subclasse" and c["n"] == s["n"]}
    if set(e) != {"Fundamental", "Especialização", "Maestria"} or (e["Fundamental"].get("conj") or "") != (s.get("conj") or ""): erros.append(("subclasse", s["n"]))
print("ERROS:", erros)
if not erros and len(sys.argv) > 1:
    open(sys.argv[1], "w", encoding="utf-8").write(txt)
    print("gravado")
