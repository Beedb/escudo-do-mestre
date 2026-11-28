import json,re,glob
d=json.load(open('satomi.json')); f=json.load(open('frases.json'))
T={}
for p in sorted(glob.glob('tr/0*.txt')):
    for l in open(p).read().split('\n'):
        if l: i,t=l.split('|',1); T[f[int(i)]]=t
P=json.load(open('titulos_pt.json'))
def traduz(txt,n,s):
    nomes=sorted({s,n,s+'s',n+'s',n+'es',n+'’s',n+"'s"}-{'','s'},key=len,reverse=True)
    rx='|'.join(map(re.escape,nomes))
    out=[]
    achados=re.findall(rx,txt); y=re.sub(rx,'§',txt)
    k=0
    for fr in re.split(r'(?<=[.!?]) (?=[A-Z§])',y):
        q=fr.count('§'); meus=achados[k:k+q]; k+=q
        t=T[fr]; it=iter(meus)
        t=re.sub('§',lambda m: next(it),t)
        if t: out.append(t)
    r=' '.join(out).replace(' ; ','; ')
    return r[:1].upper()+r[1:]
for n,x in d.items():
    for s,b in [('',x)]+[(q['n'],q) for q in x['subs']]:
        b['tr']=[[P[t],traduz(c,n,s)] for t,c in b['tr']]
        if 'asiTxt' in b: b['asiTxt']=traduz(b['asiTxt'],n,s)
json.dump(d,open('satomi_pt.json','w'),ensure_ascii=False)
