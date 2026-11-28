import xml.etree.ElementTree as ET, re, json, sys
AB={'Strength':'for','Dexterity':'des','Constitution':'con','Intelligence':'int','Wisdom':'sab','Charisma':'car'}
def linhas():
    for pg in ET.parse('stext.xml').getroot().findall('page'):
        for ln in pg.iter('line'):
            runs=[(float(f.get('size')),''.join(c.get('c') for c in f.findall('char'))) for f in ln.findall('font')]
            if runs: yield runs
esp=[]; cur=None; alvo=None; ant=None; ult=None
for r in linhas():
    s=r[0][0]; t=''.join(x[1] for x in r).strip()
    if not t or 'Fan Content' in t or 'property of Wizards' in t or s<8.5: continue
    if s>=11:
        if (s,t)==ant: continue
        ant=(s,t); ult=None
        if s>=14:
            m=re.match(r'(.+?) Traits\.?$',t)
            if m: cur={'n':m.group(1).strip(),'tr':[],'subs':[]}; esp.append(cur); alvo=cur
            else: cur=alvo=None
        elif 11.0<=s<12.4: pass   # subtítulo dentro do bloco (ex.: Draconic Ancestry): os traços continuam
        elif cur and 12.4<s<13.5:
            alvo={'n':t,'tr':[]}; cur['subs'].append(alvo)
        else: alvo=None
        continue
    ant=None
    if alvo is None or s>9: continue
    # o nome do traço pode vir partido em vários pedaços (acentos) ou depois de um espaço solto
    q=list(r)
    while q and not q[0][1].strip(): q.pop(0)
    k=next((i for i in range(1,len(q)) if q[i-1][1].rstrip().endswith('.') and (q[i][1].startswith(' ') or q[i-1][1].endswith(' '))),0)
    nome=''.join(x[1] for x in q[:k]).strip()
    pal=nome[:-1].split()
    if k and nome.endswith('.') and len(nome)<=52 and pal and len(pal)<=8 and nome[:1].isupper() and all(w[:1].isupper() or w[:1]=='(' or w in ('of','the','and','to','a','an','in','from','for','with','on','at','or','is','by','no') for w in pal):
        ult=[nome[:-1], ''.join(x[1] for x in q[k:]).strip()]; alvo['tr'].append(ult)
    elif ult is not None:
        if t.startswith('Subspecies. '): ult=None; continue
        ult[1]= ult[1][:-1]+t if ult[1].endswith('-') else ult[1]+' '+t
def le(b):
    b['tr']=[['Ability Score Increase' if re.match(r'Ab\w+ Score Inc\w+$',a) else a,c] for a,c in b['tr']]
    tr=dict((a,c) for a,c in b['tr']); o={}
    a=tr.get('Ability Score Increase','')
    asi={}
    for frase in re.split(r'(?<=\.)\s+',a):
        if re.search(r'choice|choose|either',frase,re.I): continue   # bônus à escolha não entra sozinho
        for m in re.finditer(r'(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)(?: score)?(?: [Ii]ncreases)? by (\d)',frase): asi[AB[m.group(1)]]=int(m.group(2))
    o['asi']=asi
    if re.search(r'choice|choose|either|\bor\b',a,re.I) or (a and not asi): o['asiTxt']=a
    m=re.search(r'(\d+) feet',tr.get('Speed',''))
    if m: o['v']=round(int(m.group(1))*.3,1)
    m=re.search(r'[Ss]ize is (\w+)',tr.get('Size',''))
    if m: o['tam']={'Medium':'Médio','Small':'Pequeno','Large':'Grande','Tiny':'Minúsculo'}.get(m.group(1),m.group(1))
    if o.get('tam') not in (None,'Médio','Pequeno'): del o['tam']
    # Speed e Size ficam entre os traços quando dizem mais do que o número (escalar, nadar, depende da espécie…)
    def util(n,x):
        if n=='Speed': return not re.fullmatch(r'Your base walking speed is \d+ feet\.?',x.strip())
        if n=='Size': return 'tam' not in o
        return n not in ('Ability Score Increase','Age','Alignment','Subspecies')
    o['tr']=[[n,x] for n,x in b['tr'] if util(n,x)]
    return o
FIX={'Antediluvian':9,'Báisè':10.5}   # o livro tem a linha, mas a leitura falhou ou há erro de digitação
out={}
for e in esp:
    d=le(e); d.update({'v':FIX[e['n']]} if e['n'] in FIX else {}); d['subs']=[dict(n=x['n'],**le(x)) for x in e['subs'] if x['tr']]
    out[e['n']]=d
# tabelas e variante que não são parágrafos de traço
tr=out['Dragonewt']['tr']; i=[t for t,_ in tr].index('Ancestral Tendency'); j=[t for t,_ in tr].index('Breath Weapon')
tr[i:j]=[['Ancestral Tendency', tr[i][1]+' '+' '.join(f'{t}: {x}' for t,x in tr[i+1:j])]]
def celulas(pag, minimo, maximo):
    cel=[]; ant=None
    for ln in ET.parse('stext.xml').getroot().findall('page')[pag-6].iter('line'):
        r=[(float(f.get('size')),''.join(c.get('c') for c in f.findall('char'))) for f in ln.findall('font')]
        t=''.join(x[1] for x in r).strip()
        if t and minimo<=r[0][0]<=maximo and (t,ln.get('bbox'))!=ant: cel.append(t); ant=(t,ln.get('bbox'))
    return cel
c=celulas(31,9.5,10.2); i=c.index('Save Type')+1
out['Dragonewt']['tr'].append(['Draconic Ancestry (tabela: dragão, dano, salvaguarda)','; '.join(f'{c[j]}: {c[j+1]}, {c[j+2]}' for j in range(i,len(c)-2,3))+'.'])
c=celulas(60,9.5,10.2); i=c.index('Resistance')+1
joia=next(s for s in out['Golem']['subs'] if s['n']=='Jewel')
joia['tr'].append(['Cristais (d10: cristal e resistência)','; '.join(f'{c[j]}. {c[j+1]}: {c[j+2]}' for j in range(i,len(c)-2,3))+'.'])
c=celulas(220,9.5,10.2)
txt=' '.join(c)
out['Tori']['subs'].append({'n':'Fukurou','asi':{},'tr':[['Variante Fukurou',txt]]})
json.dump(out,open('satomi.json','w'),ensure_ascii=False)
print('raças',len(out),'sub-raças',sum(len(d['subs']) for d in out.values()))
print('sem deslocamento:',[n for n,d in out.items() if 'v' not in d])
print('sem tamanho:',[n for n,d in out.items() if 'tam' not in d])
print('sem atributo:',[n for n,d in out.items() if not d['asi'] and 'asiTxt' not in d and not any(s['asi'] or 'asiTxt' in s for s in d['subs'])])
print('poucos traços:',[(n,len(d['tr'])) for n,d in out.items() if len(d['tr'])<2])
print('escolha:',len([1 for d in out.values() if 'asiTxt' in d]))
for n in ['Antediluvian','Human','Dragonewt']:
    d=out[n]; print(n,d['asi'],d.get('v'),d.get('tam'),[a for a,_ in d['tr']],'|',[(s['n'],s['asi'],s.get('asiTxt','')[:60],[a for a,_ in s['tr']]) for s in d['subs']])
