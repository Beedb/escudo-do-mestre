"""Cartas de domínio do apêndice do livro (pág. 328 a 342 impressas), só para o montar.py comparar com as cartas. DH_JSON = livro.json."""
import sys
from blocos import *
L=[];
for n in range(330,345):
    w=PAGS[n-1]["w"]; its=[i for i in itens(n) if i[1]<750]
    # início das colunas: 3 x com mais itens, separados
    xs=collections.Counter(round(i[0]) for i in its if i[5].strip() and i[4].startswith("Questa"))
    cs=[]
    for x,q in xs.most_common():
        if all(abs(x-c)>100 for c in cs): cs.append(x)
        if len(cs)==3: break
    cs.sort()
    ys=sorted(i[1] for i in its if i[4].startswith("Eveleth") and "DOM" in i[5].upper())
    lim=[-1]+[y-2 for y in ys]+[1e9]
    for f0,f1 in zip(lim,lim[1:]):
        for c in range(len(cs)):
            a=cs[c]-8; b=cs[c+1]-8 if c+1<len(cs) else 1e9
            L+=linhas_de([i for i in its if a<=i[0]<b and f0<=i[1]<f1 and not(i[4].startswith("Eveleth"))],n,c)
out=[];cur=None;dom=None;k=0
while k<len(L):
    l=L[k];t=l.texto()
    if l.f.startswith("Eveleth"):
        k+=1; continue
    if l.f=="QuestaSans-Bold" and l.s==11:
        nm=t;k+=1
        while L[k].f=="QuestaSans-Bold" and L[k].s==11: nm+=" "+L[k].texto();k+=1
        rot=""
        while L[k].f=="QuestaSans-Bold" and L[k].s==9: rot+=" "+L[k].texto();k+=1
        m=re.match(r"^\s*(Feitiço|Talento|Grimório) (?:do|da|de) (.+?) de (\d+)\s*[º°o] nível\s*Custo de troca:\s*(\d+)$",rot)
        cur={"n":nm,"rot":rot.strip(),"pg":l.pg,"l":[]}
        if m: cur.update(tipo=m[1],dominio=m[2],nivel=int(m[3]),custo=int(m[4]))
        else: print("ROT?",nm,"|",rot,file=sys.stderr)
        out.append(cur);continue
    if cur: cur["l"].append(l)
    k+=1
for c in out: c["texto"]=md(blocos(c.pop("l"),lambda l:0))
json.dump(out,open("apendice.json","w",encoding="utf-8"),ensure_ascii=False,indent=1)
print(len(out),collections.Counter(c.get("dominio") for c in out))
