"""Gera data/livro.js (textos dos Livros do Jogador 2024 e 2014 usados pela ficha) a partir dos PDFs.
Precisa do pdftotext (poppler) e do node.
Uso: python gerar.py "Livro do Jogador 5.5 (2024).pdf" "Livro do Jogador 5.0 (2014).pdf" [pasta_temporaria]"""
import sys, os, json, re, subprocess, tempfile
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.join(AQUI, "..", "..")
pdf24, pdf14 = sys.argv[1], sys.argv[2]
tmp = sys.argv[3] if len(sys.argv) > 3 else tempfile.mkdtemp()
os.makedirs(tmp, exist_ok=True)
j = lambda *p: os.path.join(tmp, *p)
run = lambda *a: subprocess.run(list(a), check=True)
run("pdftotext", "-enc", "UTF-8", pdf24, j("ldj24.txt"))
run("pdftotext", "-enc", "UTF-8", pdf14, j("ldj14.txt"))
run("node", os.path.join(AQUI, "dump.js"), j("dados.json"))
py = sys.executable
for scr, args in [("classes24.py", ["ldj24.txt", "dados.json", "c24.json"]), ("classes14.py", ["ldj14.txt", "dados.json", "c14.json"]),
                  ("racas.py", ["ldj24.txt", "ldj14.txt", "racas.json"]), ("talentos.py", ["ldj24.txt", "ldj14.txt", "talentos.json"]),
                  ("magias.py", ["ldj24.txt", "ldj14.txt", "dados.json", "magias.json"])]:
    run(py, os.path.join(AQUI, scr), *[j(a) for a in args])
le = lambda n: json.load(open(j(n), encoding="utf-8"))
L = {"classes": {"2024": le("c24.json"), "2014": le("c14.json")}, "racas": le("racas.json"), "talentos": le("talentos.json"), "magias": le("magias.json")}

# o PDF cola artigos na palavra seguinte ("Oalvo", "Acriatura"): separa quando a palavra sem o artigo existe no texto
texto = open(j("ldj24.txt"), encoding="utf-8").read() + open(j("ldj14.txt"), encoding="utf-8").read()
voc = set(re.findall(r"\b[a-zà-ÿ]{3,}\b", texto))
def separa(s):
    return re.sub(r"\b(O|A|Os|As|Um|Uma|E|Ao|No|Na|Do|Da)([a-zà-ÿ]{3,})\b", lambda m: m.group(1) + " " + m.group(2) if m.group(0).lower() not in voc and m.group(2) in voc else m.group(0), s)
def limpa(x):
    if isinstance(x, str): return separa(x)
    if isinstance(x, list): return [limpa(y) for y in x]
    if isinstance(x, dict): return {k: limpa(v) for k, v in x.items()}
    return x
L = limpa(L)
saida = os.path.join(RAIZ, "data", "livro.js")
with open(saida, "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Textos dos Livros do Jogador 2024 e 2014 usados pela ficha: características de classe e subclasse, traços de espécie e raça,\n"
            "   talentos e magias (com dados de rolagem). Gerado por ferramentas/livros/gerar.py a partir dos PDFs; não editar à mão. */\n")
    f.write("window.ESCUDO = window.ESCUDO || {}; ESCUDO.data = ESCUDO.data || {};\nESCUDO.data.livro = ")
    json.dump(L, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")
print("gravado", saida, os.path.getsize(saida) // 1024, "KB")
