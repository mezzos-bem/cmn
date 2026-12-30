"""Compare ce que produit un clavier aux réponses attendues.
  python3 comparer.py N fichier.txt     compare le cas n° N
  python3 comparer.py dossier           compare dossier/1.txt, dossier/2.txt…
Deux écritures sont équivalentes si elles dessinent la même partition : colonnes numérotées autrement,
colonne ou portée répétée sans nécessité, portées écrites dans un autre ordre, liaison autour ou devant ses notes…"""
import sys,os,importlib.util
ICI=os.path.dirname(os.path.abspath(__file__))
sp=importlib.util.spec_from_file_location('ctl',os.path.join(ICI,'controleur-v1.0.py')); ctl=importlib.util.module_from_spec(sp); sp.loader.exec_module(ctl)
NOM={}
for l in open(os.path.join(ICI,'codes-v1.0.tsv'),encoding='utf-8').read().split('\n')[1:]:
    if l: c=l.split('\t'); NOM[int(c[1],16)]=c[2]
NOM.update({0x1D157:'tête blanche',0x1D158:'tête noire',0x1D165:'hampe seule',0x1D143:'tête x'})
def dit(s): return ' '.join(c if ord(c)<0x2000 else '‹%s›'%NOM.get(ord(c),'%X'%ord(c)) for c in s) if any(ord(c)>=0x2000 for c in s) else s
def hau(p):
    if p is None: return ''
    return ' H%+d'%(p-0x10D0E0) if p in ctl.HAUT else ' '+NOM.get(p,'%X'%p)
def norme(txt):
    """Rend la liste des choses dessinées, mesure par mesure, colonnes ramenées à leur rang."""
    ev=ctl.parse(txt); r=ctl.controle(ev); av=list(ctl.avis); B=ctl.BAR
    gauche=[]; der_barre={}; hauteurs={}; mes=[]; cur=[]; st=col=1; der=None; pile=[]; ligs=[]; ouv={}; 
    def fini():
        nonlocal cur
        if cur: mes.append(cur)
        cur=[]
    for e in ev:
        t=e[0]
        if t=='RESET':
            cur.append(['fin de mesure' if e[1] else 'remise à 1',0,None,None,None,'']); fini(); st=col=1; der=None; continue
        if t=='IN':
            pos=(e[2],e[3],e[4]); pile[-1][1].append((e[1],pos)); continue
        if t=='OPEN' and e[1] in ctl.LIEN:
            if e[3]!=st: st,col=e[3],1
            if e[4] is not None: col=e[4]
            ouv[e[1],e[6],st]=(col,e[5],e[2]); continue
        if t=='CLOSE' and e[1] in ctl.LIEN:
            a,p,v=ouv.pop((e[1],e[6],e[3])); b=e[4] if e[4] is not None else (der[1] if der else a)
            cur.append([NOM[e[1]].replace('début de ',''),e[3],None if v else a,None if e[2] else b,(None if v else (e[3],a,p),None if e[2] else (e[3],b,e[5])),'']); continue
        if t=='OPEN' and e[1] in ctl.FLOW:
            (pile[-1][1].append((chr(e[1]),(None,)*3)) if pile else ligs.append([e[1],[]])); continue
        if t=='CLOSE' and e[1] in ctl.FLOW.values():
            if pile: pile[-1][1].append((chr(e[1]),(None,)*3)); continue
            o,l=ligs.pop(); cur.append(['ligature',0,None,None,'',tuple(sorted(set(l),key=str))]); continue
        if t=='GAUCHE':
            gauche.append(cur[-1]); continue
        if t=='OPEN': pile.append([e,[],(st,col),der]); continue
        if t=='CLOSE':
            d,c,(s0,c0),dr=pile.pop(); o=d[1]
            if pile: pile[-1][1].append((chr(o),(d[3],d[4],d[5]))); pile[-1][1].extend(c); pile[-1][1].append((chr(e[1]),(e[3],e[4],e[5]))); continue
            nom=NOM[o].replace('début : ','').replace('début du ','')
            if o in(ctl.DP,ctl.DG,ctl.DV,ctl.DA):
                x=''.join(ch+hau(p[2]) for ch,p in c); x=' '.join(x.split()) if o in(ctl.DV,ctl.DA) else x
                cur.append([nom,d[3] or 1,None,None,'' if o!=ctl.DG else 'jusqu’à la portée %d'%(e[3] or d[3] or 1),dit(x)]); continue
            if o==0x10D126: cur.append([nom,0,None,None,'',''.join(ch for ch,p in c)]); continue
            if o==ctl.DS:
                cur.append(['syllabe',dr[0] if dr else st,dr[1] if dr else 1,None,'',''.join(ch for ch,p in c)]); continue
            if o==0x10D122:                       # petites notes : colonne = celle de la note principale
                x=[]; 
                for ch,p in c: x.append(dit(ch)+(' P%d'%p[0] if p[0] and p[0]!=(d[3] or s0) else '')+hau(p[2]))
                ss=next((p[0] for ch,p in c if p[0]),d[3] or s0); cc=next((p[1] for ch,p in c if p[1] is not None),c0 if ss==s0 else 1)
                cur.append([nom,ss,cc,None,'',' '.join(x)]); continue
            attache=o in(ctl.DD,0x10D12A)
            if o==0x10D124:                       # diagramme : colonnes = cordes, comptées à part
                k=1; dedans=None; z=[]
                for ch,p in c:
                    w=ord(ch[0])
                    if w==ctl.DE: dedans=[p[1] if p[1] is not None else k,p[2],'']
                    elif w==ctl.FE: z.append('%sC%s→C%s%s'%(dit(dedans[2]),dedans[0],p[1] if p[1] is not None else dedans[0],hau(dedans[1])+('' if p[2] in(None,dedans[1]) else ' →'+hau(p[2])))); dedans=None
                    elif dedans: dedans[2]+=ch
                    elif w in(0x1D11C,0x1D11D,0x10D182): z.append(' '+dit(ch))
                    else: k=p[1] if p[1] is not None else k; z.append('%s C%d%s'%(dit(ch),k,hau(p[2]))); k+=1
                cur.append([nom,d[3] or s0,d[4] if d[4] is not None else (1 if d[3] else c0),None,hau(d[5]),', '.join(sorted(z))]); continue
            if d[3]: a=d[3]; b=d[4] if d[4] is not None else 1
            else:
                a=dr[0] if attache and dr else s0; b=d[4] if d[4] is not None else (dr[1] if attache and dr else c0)
            x=dit(''.join(ch for ch,p in c)); f=None; q=hau(d[5])
            if o in(ctl.DE,ctl.DN):
                f=e[4] if e[4] is not None else b
                if e[2]: f=None; q+=' (à suivre)'
                if d[2]: b=None; q+=' (suite)'
                if e[3] and e[3]!=a: q+=' → P%d'%e[3]
                if e[5] and e[5]!=d[5]: q+=' →'+hau(e[5])
            cur.append([nom,a,b,f,q,x]); continue
        o=ord(e[1][0]); s2,c2,p=e[2],e[3],e[4]
        if o in(ctl.SYL,ctl.MEL,ctl.ACS): cur.append([NOM[o],s2,c2,None,'','']); continue
        st=s2; col=c2; 
        if t=='NOTE':
            for g in gauche: g[:5]=['doigté à gauche',s2,c2,None,hau(p)]
            gauche.clear()
        if t=='NOTE': hauteurs.setdefault((len(mes),s2,c2),set()).add(p)
        cur.append([dit(e[1]) if o not in B else NOM[o],s2,c2,None,hau(p),''])
        if o in B: der_barre[id(cur)]=len(cur)-1
        else: der_barre.pop(id(cur),None)
        if ligs and t=='NOTE': ligs[-1][1].append((s2,c2))
        for l in ligs[:-1]:
            if t=='NOTE': l[1].append((s2,c2))
        der=(s2,c2)
        if not(o in ctl.ACC or o in ctl.PETITE):
            col=c2+1
    fini()
    out=[]
    def bout(n,q,sans):                           # hauteur d'un bout de liaison : inutile si une seule note est là
        if q is None: return sans
        return '' if q[2] is None or hauteurs.get((n,q[0],q[1]))=={q[2]} else hau(q[2])
    for n,m in enumerate(mes):
        for x in m:
            if isinstance(x[4],tuple): x[4]='%s →%s'%(bout(n,x[4][0],' (suite)'),bout(n,x[4][1],' (à suivre)'))
        # la barre de fin est toujours à droite de tout : ni sa colonne ni sa portée ne comptent
        q=m[der_barre[id(m)]] if id(m) in der_barre else None
        if q: q[1]=0; q[2]=127
        cols=sorted({x[2] for x in m if x[2] not in(None,0,127)})
        rk=lambda c: c if c in(None,0,127) else 'C%d'%(sum(z<=c for z in cols))
        out.append(sorted([x[0],x[1],rk(x[2]),rk(x[3]),x[4],tuple((s,rk(c)) for s,c in x[5]) if isinstance(x[5],tuple) else x[5]] for x in m))
        for x in out[-1]: x[:]=[str(z) for z in x]
        out[-1].sort()
    # texte effectivement chanté : syllabe suivante et syllabe imposée se valent si le résultat est le même
    for m in out: m[:]=[x for x in m if x[0] not in('syllabe','syllabe suivante','mélisme','accord chiffré suivant')]
    chant=[str(k)+' '+str(x) for k in sorted(r['paroles']) for x in r['paroles'][k]]+[str(k)+' '+str(x) for k in sorted(r['accords']) for x in r['accords'][k]]
    return out,chant,ctl.mesures(ev),[a for a in av]
def phrase(x):
    c={'0':'début','127':'fin','None':''}
    a=c.get(x[2],x[2]); b=c.get(x[3],x[3])
    return ' '.join(z for z in(x[0],'P'+x[1] if x[1]!='0' else '',a+('→'+b if b else ''),x[4].strip(),x[5]) if z)
def compare(attendu,obtenu):
    try: o=norme(obtenu)
    except ctl.Err as e: return ['refusé par le contrôleur : %s'%e]
    except Exception as e: return ['illisible : %s %s'%(type(e).__name__,e)]
    a=norme(attendu); d=[]
    if len(a[0])!=len(o[0]): d.append('%d mesures ou coupures attendues, %d obtenues'%(len(a[0]),len(o[0])))
    for i,(x,y) in enumerate(zip(a[0],o[0]),1):
        x=list(x); y=list(y)
        for z in list(x):
            if z in y: x.remove(z); y.remove(z)
        d+=['mesure %d, manque : %s'%(i,phrase(z)) for z in x]+['mesure %d, en trop : %s'%(i,phrase(z)) for z in y]
    if a[1]!=o[1]: d+=['paroles ou accords : attendu %s, obtenu %s'%(p,q) for p,q in zip(a[1]+['rien']*len(o[1]),o[1]+['rien']*len(a[1])) if p!=q]
    if a[2]!=o[2]: d.append('numéros de mesure : attendu %s, obtenu %s'%(a[2],o[2]))
    if a[3]!=o[3]: d+=['avis : '+z for z in o[3] if z not in a[3]]
    return d
def cas():
    L=open(os.path.join(ICI,'tests-tordus-v1.0.tsv'),encoding='utf-8').read().rstrip('\n').split('\n')[1:]
    return {int(c[0]):(c[1],''.join(chr(int(h,16)) for h in c[4].split())) for c in(l.split('\t') for l in L)}
if __name__=='__main__':
    C=cas(); a=sys.argv[1:]
    if len(a)==2: F=[(int(a[0]),a[1])]
    elif len(a)==1: F=[(n,os.path.join(a[0],'%d.txt'%n)) for n in C]
    else: sys.exit(__doc__)
    bons=0
    for n,f in F:
        if not os.path.exists(f): print('%2d  absent   %s'%(n,C[n][0])); continue
        d=compare(C[n][1],open(f,encoding='utf-8',newline='').read()); bons+=not d
        print('%2d  %s  %s'%(n,'réussi ' if not d else 'à revoir',C[n][0]))
        for z in d[:12]: print('      '+z)
    print('%d / %d réussis'%(bons,len(F)))
