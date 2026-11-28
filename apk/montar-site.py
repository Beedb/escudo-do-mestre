#!/usr/bin/env python3
"""Copia ../escudo (versão do PC) para build/assets/site, trocando o que vem da internet por cópias locais."""
import os, re, shutil, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(AQUI, '..', 'escudo'); OUT = os.path.join(AQUI, 'build', 'assets', 'site')
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(OUT)
for p in ('css', 'js', 'data'):
    shutil.copytree(os.path.join(SITE, p), os.path.join(OUT, p))
shutil.copytree(os.path.join(AQUI, 'offline', 'fontes'), os.path.join(OUT, 'fontes'))
shutil.copy(os.path.join(AQUI, 'offline', 'html2canvas.min.js'), os.path.join(OUT, 'js', 'vendor'))
h = open(os.path.join(SITE, 'index.html'), encoding='utf-8').read()
h, a = re.subn(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^"]+">', '<link rel="stylesheet" href="fontes/fontes.css">', h)
h, b = re.subn(r'https://cdnjs\.cloudflare\.com/ajax/libs/html2canvas/[\d.]+/html2canvas\.min\.js', 'js/vendor/html2canvas.min.js', h)
h = re.sub(r'<link rel="preconnect"[^>]*>\n?', '', h)
# o app vai sem os encontros prontos da campanha (no site do PC eles continuam)
os.remove(os.path.join(OUT, 'data', 'encontros.js'))
h, c = re.subn(r'(<!--local-->)?<script src="data/encontros\.js"></script>(<!--/local-->)?\n?', '', h)
if a != 1 or b != 1 or c != 1: sys.exit('index.html mudou: revise montar-site.py')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(h)
