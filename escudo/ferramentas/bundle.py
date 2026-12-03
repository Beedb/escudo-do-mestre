#!/usr/bin/env python3
"""Junta o Escudo do Mestre num arquivo HTML único.

O site em si é o index.html com css/, js/ e data/ ao lado, e abre direto do disco.
Este script só serve para gerar uma cópia de um arquivo só:

  python3 ferramentas/bundle.py local    saida.html   # com "Gerar PDF" e "Baixar PNG"
  python3 ferramentas/bundle.py artifact saida.html   # para o artifact do claude.ai
  python3 ferramentas/bundle.py privado  saida.html   # artifact PRIVADO, com as fichas sobre imagens

Marcadores no index.html:
  <!--local-->...<!--/local-->   só na versão local (e no index.html)
  <!--artifact ... -->           só na versão artifact (no index.html é comentário)
"""
import os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def ler(caminho):
    with open(os.path.join(RAIZ, caminho), encoding="utf-8") as f:
        return f.read()


# trocas que valem só no artifact (a versão do PC mantém o nome da campanha)
TROCAS_ARTIFACT = [
    ('let C = {name:"Masmorra de Ysolde",', 'let C = {name:"Minha campanha",'),
    ('"Masmorra de Ysolde - Anel de "); });',
     '"Anel de "); });\n  items.forEach(i => { if (typeof i.foot === "string") i.foot = i.foot.replace(/^Masmorra de .+? - Anel de /, "Anel de "); });'),
    ('foot: "Masmorra de Ysolde - Anel de "', 'foot: "Anel de "'),
]


def juntar(modo):
    html = ler("index.html")
    local = re.compile(r"<!--local-->(.*?)<!--/local-->", re.S)
    artifact = re.compile(r"<!--artifact (.*?) -->", re.S)
    if modo == "local":
        html = local.sub(r"\1", html)
        html = artifact.sub("", html)
    else:
        if modo == "privado":
            # artifact só do dono: leva também os modelos de ficha sobre imagens
            fundos = lambda m: m.group(1) if ("data/fichas-fundo" in m.group(1) or "data/xyleff" in m.group(1)) else ""
            html = local.sub(fundos, html)
        html = local.sub("", html)
        html = artifact.sub(r"\1", html)

    # folhas de estilo locais viram um <style> só, no lugar da primeira
    links = list(re.finditer(r'<link rel="stylesheet" href="(?!https?:)([^"]+)">\n?', html))
    css = "".join(ler(m.group(1)) for m in links)
    for m in reversed(links[1:]):
        html = html[:m.start()] + html[m.end():]
    if links:
        m = links[0]
        html = html[:m.start()] + "<style>\n" + css + "</style>\n" + html[m.end():]

    # scripts locais entram no próprio HTML, na mesma ordem
    def script(m):
        # no privado os modelos ficam como arquivos ao lado da página (juntos passam de 16 MB)
        if modo == "privado" and m.group(2).startswith(("data/fichas-fundo", "data/xyleff")):
            return m.group(0)
        # os scripts "adiados" continuam adiados (js/boot.js os roda depois de ler os pacotes), agora com o código dentro
        return "<script" + (' type="escudo/adiado"' if m.group(1) else "") + ">\n" + ler(m.group(2)).replace("</script", "<\\/script").replace("\ufffd", "\\uFFFD") + "</script>"
    html = re.sub(r'<script( type="escudo/adiado")? src="(?!https?:)([^"]+)"></script>', script, html)

    if modo in ("artifact", "privado"):
        # o claude.ai já põe doctype, <html>, <head> e <body>
        html = re.sub(r"<!doctype html>\n|<html[^>]*>\n|</?head>\n|<body>\n|</body>\n|</html>\n", "", html)
        html = re.sub(r'<meta charset="utf-8">\n<meta name="viewport"[^>]*>\n', "", html)
        for de, para in TROCAS_ARTIFACT:
            if de not in html:
                sys.exit("troca do artifact não encontrada: " + de)
            html = html.replace(de, para)
    return html


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("local", "artifact", "privado"):
        sys.exit(__doc__)
    with open(sys.argv[2], "w", encoding="utf-8") as f:
        f.write(juntar(sys.argv[1]))
    print("gerado:", sys.argv[2])
