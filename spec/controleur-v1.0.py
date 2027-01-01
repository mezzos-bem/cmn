"""Lecteur-contrôleur de la notation musicale (spécification v1.0) et conversion de l’annexe A de 2020."""
import sys,unicodedata as U
ZWJ,ZWNJ,ZWSP='\u200d','\u200c','\u200b'
def B(x):
    """Code de 2020 (1D1xx/1D2xx, derniers chiffres) -> plage v1.0."""
    if 0x250<=x<=0x280: return 0x10D000+x-0x250            # colonnes : 10D000+n
    if x==0x281: return 0x10D07F
    if 0x282<=x<=0x299: return 0x10D081+x-0x282            # portées : 10D080+n
    if 0x29F<=x<=0x2BF: return 0x10D0E0+x-0x2AF            # hauteurs : 10D0E0+h
    if 0x29A<=x<=0x29E: return 0x10D100+x-0x29A            # positions nommées
    return T[x]
T={0x2DC:0x10D108,0x2DD:0x10D109}
for k,x in enumerate((0x2C0,0x2C2,0x2C4,0x2C6,0x2CC,0x2D0,0x2D2,0x2D4,0x2D6,0x2D8,0x2DA,0x2EC,0x1FE,0x2E0)):
    T[x],T[x+1]=0x10D110+2*k,0x10D111+2*k                  # paires : début pair, fin impaire
for k,x in enumerate((0x2EA,0x2EB,0x2C8,0x2C9,0x2CA,0x2CB,0x2CE,0x2CF,0x2DE,0x2DF)): T[x]=0x10D140+k
for k,x in enumerate((0x1E9,0x1EA,0x1EB,0x1EC,0x1ED,0x1EE,0x1EF,0x1F0,0x1F1,0x1F2,0x1F3,0x1F4,0x1F5,0x1F6,0x1FA,0x1FB,0x1FC,0x1FD)): T[x]=0x10D180+k
def pua(x): return chr(B(x&0xFFF))
END_SCORE,CONT=pua(0x1D2EA),pua(0x1D2EB)
COL=range(0x10D000,0x10D080); STAFF=range(0x10D081,0x10D0C0); HAUT=range(0x10D0C0,0x10D100); PITCH=set(HAUT)|set(range(0x10D100,0x10D108))
PARA='\n\r\x0b\x0c\x85\u2029'
PAIRS={B(0x2C0):B(0x2C1),B(0x2C2):B(0x2C3),B(0x2C4):B(0x2C5),B(0x2C6):B(0x2C7),B(0x2CC):B(0x2CD),
 B(0x2D0):B(0x2D1),B(0x2D2):B(0x2D3),B(0x2D4):B(0x2D5),B(0x2D6):B(0x2D7),B(0x2D8):B(0x2D9),B(0x2DA):B(0x2DB),
 B(0x2EC):B(0x2ED),B(0x1FE):B(0x1FF),B(0x2E0):B(0x2E1)}
FLOW={0x1D173:0x1D174,0x1D175:0x1D176,0x1D177:0x1D178,0x1D179:0x1D17A,B(0x1FE):B(0x1FF)}
HEAD={0x1D157:2,0x1D158:4,0x1D15D:1,0x1D159:0}
ACC=set(range(0x266D,0x2670))|set(range(0x1D12A,0x1D134))|{0x1D1D2}     # 1D1D2 : si carré
BAR=set(range(0x1D100,0x1D108))|{B(0x1F6)}
PETITE={0x1D194,0x1D195}                                  # petites notes toutes faites : n'avancent pas
NEUME=set(range(0x1D1D3,0x1D1DE))                         # la note carrée est la tête carrée 1D147, sans hampe
TETE=set(range(0x1D143,0x1D15D))|set(range(0x1D267,0x1D26B))|{0x1D1B6,0x1D1B7,0x1D1B8,0x1D1B9,0x1D1BA}|NEUME
NOCOL={B(x) for x in(0x2C8,0x2C9,0x2CC,0x2CE,0x2CF)}
APPELS={B(x) for x in(0x2C8,0x2C9,0x2CE)}                 # syllabe, mélisme, accord chiffré : leur numéro désigne le couplet
LIEN={0x1D175:0x1D176,0x1D177:0x1D178,0x1D179:0x1D17A}      # liaisons : appariées par numéro, pas par emboîtement
LFIN={v:k for k,v in LIEN.items()}
NUM=range(0x10D151,0x10D160)                              # 10D150 + numéro ; sans numéro = 1
COTE={0x10D108,0x10D109}                                  # ‹haut›, ‹bas› après le début d'une liaison : son côté
MAXI=125                                                  # paires ouvertes en même temps, comme dans l'algorithme bidirectionnel d'Unicode
class Err(Exception): pass
avis=[]
def parse(s):
    s=U.normalize('NFC',s); avis.clear(); i=0; ev=[]; stack=[]
    dd=0
    for k,ch in enumerate(s):                     # un n-olet n'est jamais dans une direction ; ligaturé, il suit ‹début ligature›
        if ch=='\U0010D120': dd+=1
        elif ch=='\U0010D121': dd-=1
        elif ch in '\U0010D100\U0010D101' and dd>0 and s[k-1]!='\U0010D120' and not 0x10D000<=ord(s[k-1])<=0x10D0FF: raise Err('position au milieu d’une direction @%d : elle s’écrit au début'%k)
        elif ch=='\U0010D11A' and dd>0: raise Err('étendue dans une direction @%d : elle s’écrit seule'%k)
        elif ch=='\u200d' and k and (s[k-1] in '\U0001D174\U0010D11B' or s[k-1]=='\U0010D121'): raise Err('accord interrompu @%d : ses notes se suivent, le reste vient après'%k)
        elif ch=='\U0010D11C' and dd>0: raise Err('n-olet à crochet dans une direction @%d : il s’écrit seul, avec sa position après son début'%k)
        elif ch=='\U0010D11E' and (not k or s[k-1]!='\U0001D173'): raise Err('n-olet ligaturé @%d : il suit ‹début ligature›'%k)
    st,col,fresh=1,1,True; joined=False; last=None; ended=False; avant=False; liens={}; apart=[]; places=set(); evs=[]; chaine=None   # chaine : (signe, numéro, portée, colonne, hauteur) du bout qu'une courbe jointe reprend
    def bouts():                                  # une liaison d'une portée à l'autre part d'une note et arrive à une note
        for v,p1,c1,suit,p2,c2,k in apart:
            if not v and (p1,c1) not in places or not suit and (p2,c2) not in places: raise Err('liaison sans note à sa place @%d'%k)
            if not v and not suit and c2<c1: raise Err('liaison à l’envers @%d'%k)
        apart.clear(); places.clear()
    n=len(s)
    def pos(i):
        a=b=p=None; k=0
        while i<n:
            o=ord(s[i])
            if o in STAFF: r,a=1,o-0x10D080
            elif o in COL: r,b=2,o-COL[0]
            elif o in PITCH: r,p=3,o
            else: break
            if r<=k: raise Err('ordre position @%d'%i)
            k=r; i+=1
        return i,a,b,p
    while i<n:
        c=s[i]; o=ord(c)
        if ended: break                       # le reste est du texte ordinaire
        lib=stack and stack[-1][0] in (B(0x2C4),B(0x2C6))     # paroles, accords : un retour à la ligne vaut une espace
        if lib and c in PARA:                                 # … si la paire est bien refermée ; sinon il ferme tout, comme ailleurs
            f=s.find(chr(PAIRS[stack[-1][0]]),i); g=s.find(chr(stack[-1][0]),i); lib=f>=0 and not 0<=g<f
        if c in PARA and not lib:
            avis.append('fin oubliée : fermée à la fin du paragraphe'); ended=True; break
        if c==END_SCORE:
            if stack or liens: avis.append('%d paire(s) refermée(s) à la fin'%(len(stack)+len(liens)))
            ended=True; i+=1; continue
        if c==ZWSP or c==ZWNJ:
            last=None
            if stack or liens: raise Err('paire ouverte à la fin de la mesure @%d'%i)
            bouts(); st,col=1,1; i+=1; ev.append(('RESET',c==ZWSP)); continue
        if c=='\u2028' and not stack:           # nouveau système imposé : juste après une fin de mesure
            if not(ev and ev[-1]==('RESET',True)): raise Err('saut de ligne ailleurs qu’après une fin de mesure @%d'%i)
            i+=1; continue
        if c=='\u2028' and not lib: raise Err('saut de ligne dans une paire autre que paroles ou accords @%d'%i)
        if c==ZWJ:
            i+=1
            if ev and ev[-1][0]=='CLOSE' and ev[-1][1] in(0x1D177,0x1D179):   # courbes jointes : une seule courbe, par plusieurs points
                if chaine is None or i>=n or ord(s[i])!=ev[-1][1]: raise Err('courbe jointe @%d : chaque morceau s’écrit à part, avec la place de ses deux bouts'%i)
                continue
            if ev and ev[-1][:2]==('CLOSE',B(0x2E1)): ev.append(('GAUCHE',))   # doigté + 200D + note : à gauche de cette note, sans former d'accord avec la précédente
            else: joined=True
            continue
        inner=any(x not in FLOW for x,_ in stack)
        opener=o in PAIRS or o in FLOW
        closer=stack and o==(FLOW.get(stack[-1][0]) or PAIRS.get(stack[-1][0]))
        if o in LIEN:
            i+=1; k=1; v=False
            if i<n and ord(s[i]) in NUM: k=ord(s[i])-0x10D150; i+=1
            if i<n and s[i]==CONT: v=True; i+=1
            if i<n and ord(s[i]) in COTE: i+=1
            i,a,b,p=pos(i); ici=(st,col)
            if a: st,col=a,1
            if b is not None: col=b
            if (o,k,st) in liens: raise Err('deux liaisons n° %d ouvertes sur la même portée @%d'%(k,i))
            if len(stack)+len(liens)>=MAXI: raise Err('plus de %d paires ouvertes @%d'%(MAXI,i))
            liens[o,k,st]=1; ev.append(('OPEN',o,v,st,col if not v else b,p,k,ici)); continue
        if o in LFIN or c==CONT and i+1<n and ord(s[i+1]) in LFIN:
            v=c==CONT; i+=v; o=LFIN[ord(s[i])]; i+=1; k=1
            if i<n and ord(s[i]) in NUM: k=ord(s[i])-0x10D150; i+=1
            i,a,b,p=pos(i); fin=st
            d=ev[-1] if ev and ev[-1][0]=='OPEN' and ev[-1][1]==o and ev[-1][6]==k else None
            if not liens.pop((o,k,st),0): raise Err('fin de liaison n° %d sans début @%d'%(k,i))
            if d:                                  # écrite à part, devant ses notes : elle ne déplace rien, et peut finir sur une autre portée
                fin=a or st
                c2=b if b is not None else 1 if a else d[4]; suit=i<n and s[i]==ZWJ and o!=0x1D175
                if chaine and (d[2] or chaine!=(o,k,st,d[4],d[5])): raise Err('courbe jointe ailleurs qu’au bout de la précédente @%d'%i)
                if suit and (v or p is None): raise Err('courbe jointe sans place complète @%d'%i)
                if fin!=st or chaine or suit: apart.append((d[2] or bool(chaine),st,d[4],v or suit,fin,c2,i))
                chaine=(o,k,fin,c2,p) if suit else None
                b0=st; st,col=d[7]; ev.append(('CLOSE',o,v,b0,b,p,k,fin)); continue
            if a and a!=st: raise Err('liaison d’une portée à l’autre @%d : elle s’écrit à part, avant ses notes, avec la place de ses deux bouts'%i)
            ev.append(('CLOSE',o,v,st,b,p,k,fin)); continue
        if c==CONT:                                # suite : juste avant une fermeture
            if not(stack and i+1<n and ord(s[i+1])==(FLOW.get(stack[-1][0]) or PAIRS.get(stack[-1][0]))): raise Err('continuation mal placée @%d'%i)
            avant=True; i+=1; continue
        if opener or closer:
            i+=1; k=avant; avant=False; num=1; ecrit=0
            if opener and len(stack)+len(liens)>=MAXI: raise Err('plus de %d paires ouvertes @%d'%(MAXI,i))
            if opener and i<n and ord(s[i]) in NUM: num=ecrit=ord(s[i])-0x10D150; i+=1
            #            # k : la paire continue après (CLOSE) ou vient d'avant (OPEN)
            if opener and i<n and s[i]==CONT: k=True; i+=1
            if o==B(0x1FE): evs.append((s[i] if i<n else '',[])); i+=i<n and s[i] in '\U0001D192\U0001D193'      # sens de l’éventail : les barres s’écartent ou se resserrent
            i,a,b,p=pos(i)
            if opener and k and o in(B(0x2D6),B(0x2E0)):          # indication toujours en vigueur : au début de la mesure, colonne 0
                if o==B(0x2E0) or b!=0: raise Err('rappel ailleurs qu’en colonne 0 @%d'%i)
            if opener:
                stack.append((o,(st,col)))
                if o in FLOW and not inner:
                    if a: st,col=a,1
                    if b is not None: col=b
            else:
                if stack.pop()[0]==B(0x1FE):
                    z,D=evs.pop()                 # les barres s'écartent : pas moins nombreuses à l'arrivée ; elles se resserrent : pas plus
                    if D and (z=='\U0001D192' and D[-1]<D[0] or z=='\U0001D193' and D[-1]>D[0]): raise Err('éventail contraire à ses crochets @%d'%i)
            ev.append(('OPEN' if opener else 'CLOSE',o,k,a,b,p,num,ecrit)); continue
        if o in PAIRS.values() or o in FLOW.values(): raise Err('fermeture sans ouverture @%d %X'%(i,o))
        if o in COL or o in STAFF or o in PITCH: raise Err('position orpheline @%d'%i)
        # element
        j=i+1
        if inner and stack[-1][0]==B(0x2DA) and c.isdigit():   # numéro de case ou de doigt : un seul élément
            while j<n and s[j].isdigit(): j+=1
        if c.isdigit() and not inner:              # chiffrage 12⁄8
            while j<n and (s[j].isdigit() or s[j]=='\u2044'): j+=1
        if '\u2044' in s[i:j]:
            q=s[i:j].split('\u2044')
            if len(q)!=2 or not q[1] or int(q[1])&(int(q[1])-1) or j<n and ord(s[j]) in PITCH: raise Err('chiffrage collé au nombre suivant (%s) : écrire sa colonne @%d'%(s[i:j].replace('\u2044','/'),i))
        while j<n and (0x1D165<=ord(s[j])<=0x1D169 or 0x1D16D<=ord(s[j])<=0x1D172 or U.category(s[j])[0]=='M'): j+=1
        while j<n and ord(s[j]) in (B(0x2DC),B(0x2DD)): j+=1
        base=s[i:j]; num=0
        if evs and (o in HEAD or o in TETE): evs[-1][1].append(max([ord(x)-0x1D16D for x in base if 0x1D16E<=ord(x)<=0x1D172] or [0]))
        if o in APPELS and not inner and j<n and ord(s[j]) in NUM: num=ord(s[j])-0x10D150; j+=1      # couplet désigné
        j,a,b,p=pos(j)
        if inner:
            ev.append(('IN',base,a,b,p))
        else:
            if a: st,col=a,1
            if b is not None: col=b
            if joined and last: st,col=last
            note=o in HEAD or o in TETE
            if note and not (p and p in HAUT): raise Err('note sans hauteur @%d'%i)
            if o in NOCOL and o not in ACC:                 # syllabe, accord chiffré, nom : se placent au dernier élément
                q=(st,b if b is not None else last[1] if last and last[0]==st and not a else col)
                ev.append(('EL',base,*q,p,num)); joined=False; i=j; continue
            ev.append(('NOTE' if note else 'EL',base,st,col,p))
            last=(st,col)
            if note or o in PETITE: places.add(last)
            if not(o in ACC or o in NOCOL or o in PETITE): 
                nxt=j<n and s[j]==ZWJ
                if not nxt: col+=1
            if col>127: raise Err('plus de 126 colonnes @%d'%i)
        joined=False; i=j
    bouts()
    if not ended: avis.append('fin oubliée : fermée à la fin du texte')
    if (stack or liens) and not any('paire' in a for a in avis): avis.append('%d paire(s) refermée(s) à la fin'%(len(stack)+len(liens)))
    return ev
def mesures(ev):
    """Numéro affiché de chaque mesure : numéro écrit, sinon précédent + 1 (la première vaut 1)."""
    out=[]; cur=None; nom=None; lit=False; plein=False; barre=True
    def pousse():
        nonlocal cur,nom
        if nom and nom.isdigit(): cur=int(nom)
        elif barre: cur=1 if cur is None else cur+1
        if barre or nom: out.append(nom or str(cur))
        nom=None
    for e in ev:
        if e[0]=='OPEN' and e[1]==B(0x2EC): lit=True; nom=''
        elif e[0]=='CLOSE' and e[1]==B(0x2ED):
            lit=False
            if plein:                                   # numéro écrit après le chiffrage
                out[-1]=nom; cur=int(nom) if nom.isdigit() else cur; nom=None
        elif lit: nom+=e[1]
        elif e[0] in('NOTE','EL'):
            if not plein: pousse(); plein=True; barre=False
            if ord(e[1][0]) in BAR: barre=True
        elif e[0]=='RESET': plein=False
    return out
def morceaux(ev):
    """Raccorde les morceaux : même type, même symbole, même numéro, même portée. Aucun ordre à deviner."""
    p=[]; ouv={}; att={}; mes=0; suites=[]; st=1; seuls=0
    def ferme(k,vient,m,suit,vers=None):              # vers : là où la suite reprendra, si le morceau change de portée
        nonlocal seuls
        c=att.pop(k,None) if vient else None
        if vient and c is None: seuls+=1; c=[]
        c=(c or [])+[m]
        if suit:
            k=vers or k
            if k in att: raise Err('deux morceaux de même numéro ouverts à la mesure %d'%m)
            att[k]=c
        elif len(c)>1: suites.append((c,k[2]))
    for e in ev:
        if e[0]=='RESET': mes+=1; st=1
        elif e[0] in('NOTE','EL'): st=e[2]
        elif e[0]=='IN' and p: p[-1][1]=e[1]
        elif e[0]=='OPEN' and e[1] in LIEN: ouv[e[1],e[6],e[3]]=(e[2],mes)
        elif e[0]=='CLOSE' and e[1] in LIEN: v,m=ouv.pop((e[1],e[6],e[3])); ferme((e[1],None,e[6],e[3]),v,m,e[2],(e[1],None,e[6],e[7]))
        elif e[0]=='OPEN': p.append([e[1],None,e[6],e[3] or st,e[2],mes])
        elif e[0]=='CLOSE' and p[-1][0]==B(0x2D6): p.pop()
        elif e[0]=='CLOSE': o,sym,k,q,v,m=p.pop(); ferme((o,sym,k,q),v,m,e[2])
    return suites,seuls+len(att)

DP,FP,DG,FG,DV,FV,DA,FA,DS,FS,DE,FE,DN,FN,DD,FD=(B(x) for x in(0x2C0,0x2C1,0x2C2,0x2C3,0x2C4,0x2C5,0x2C6,0x2C7,0x2CC,0x2CD,0x2D0,0x2D1,0x2D2,0x2D3,0x2D6,0x2D7))
SYL,MEL,TIR,SYN,ACS,COM,INV=(B(x) for x in(0x2C8,0x2C9,0x2CA,0x2CB,0x2CE,0x2DF,0x2DE))
PORTEES=set(range(0x1D116,0x1D11C))|{INV}
CLES=set(range(0x1D11E,0x1D127))|{0x1D1D0,0x1D1D1}|set(range(0x1D275,0x1D27F))
SYMG={0x1D114,0x1D115,B(0x1E9),B(0x1EA)}
def alterees(ev):
    """Relie chaque altération à sa note : dans un accord, la première note qui suit, de même hauteur et pas encore altérée."""
    out=[]; att=[]; der=None
    for e in ev:
        if e[0]=='EL' and ord(e[1][0]) in ACC: att.append(e)
        elif e[0]=='NOTE':
            k=next((x for x in att if x[4]==e[4] and x[2:4]==e[2:4]),None); a=''
            if k is not None:
                a=k[1]; att.remove(k)
            out.append((e[2],e[3],e[4]-0x10D0E0,a))
        elif e[0]=='RESET': att=[]
    return out
def controle(ev):
    """Règles des contextes : systèmes, portées, paroles, accords, étendues. Rend un résumé."""
    por={}; gr=[]; joue=False; pile=[]; vers={}; acs={}; appels=[]; st=1; derniere=None; rang={}; mes=0; chg=[]
    def appel(genre,n,x):
        cle=(derniere,genre); r=rang.setdefault(cle,[])
        if r and bool(n)!=r[0][1]: raise Err('appels numérotés et non numérotés sur la même note (mesure %d)'%mes)
        k=n or len(r)+1
        if any(k==q for q,_ in r): raise Err('couplet %d appelé deux fois sur la même note (mesure %d)'%(k,mes))
        r.append((k,bool(n))); appels.append((mes,st,k if genre=='V' else -k,x))
    for e in ev:
        t=e[0]
        if t=='RESET': st=1; mes+=1; derniere=None; rang.clear(); continue
        if t=='OPEN' and e[1] not in LIEN and e[1] not in FLOW: pile.append([e,[]]); continue
        if t=='IN':
            pile[-1][1].append(e); continue
        if t in('NOTE','EL'):
            o=ord(e[1][0])
            if o in(SYL,MEL):
                appel('A' if o==MEL and st not in vers and st in acs else 'V',e[5],None if o==SYL else MEL); continue
            if o==ACS: appel('A',e[5],None); continue
            st=e[2]; derniere=(mes,st,e[3],e[4] if t=='NOTE' else e[1])
            if t=='NOTE' or o not in BAR:
                if por and st not in por: raise Err('portée %d jouée mais jamais déclarée (mesure %d)'%(st,mes))
            joue=True; continue
        if t!='CLOSE' or e[1] in LIEN or e[1] in FLOW.values(): continue
        d,c=pile.pop(); o=d[1]; txt=''.join(x[1] for x in c)
        if pile: 
            pile[-1][1].append(('IN',txt,None,None,None)); 
        if o==DP:
            n=d[3] or 1
            if e[3] or e[4] is not None: raise Err('position écrite après la fin du contexte de portée %d : elle doit suivre l’élément qu’elle place'%n)
            if not c or ord(c[0][1]) not in PORTEES: raise Err('contexte de portée %d : le symbole de portée doit venir en premier'%n)
            if joue:
                if n not in por: raise Err('portée %d ajoutée en cours de partition'%n)
                if por[n]!=[x[1:] for x in c]: chg.append((mes,n))
            elif n in por: raise Err('portée %d déclarée deux fois'%n)
            elif n!=len(por)+1: raise Err('portée %d déclarée avant la portée %d'%(n,len(por)+1))
            por[n]=[x[1:] for x in c]
        elif o==DG:
            h=d[3] or 1; b=e[3] or h
            if b<h: raise Err('groupe à l’envers : %d à %d'%(h,b))
            sy=[ord(x[1]) for x in c]; com=bool(sy) and sy[-1]==COM; reste=sy[:-1] if com else sy
            if COM in reste: raise Err('barres communes : toujours en dernier dans le groupe')
            if any(x in SYMG for x in reste[:-1]): raise Err('groupe : un seul symbole, après le nom')
            if com and h==b: raise Err('barres communes sur une seule portée')
            for g in gr:
                if (g[0]<h<=g[1]<b or h<g[0]<=b<g[1]): raise Err('groupes %d-%d et %d-%d se chevauchent'%(g[0],g[1],h,b))
            sym=chr(reste[-1]) if reste and reste[-1] in SYMG else None
            nom=''.join(map(chr,reste[:-1] if sym else reste))
            gr=[g for g in gr if g[:2]!=(h,b)]+([(h,b,nom,sym,com)] if sy else [])
        elif o in(DV,DA):
            z=(vers if o==DV else acs).setdefault(d[3] or 1,[]); k=d[7] or len(z)+1
            if any(k==q for q,_ in z): raise Err('portée %d : deux couplets n° %d'%(d[3] or 1,k))
            z.append((k,txt))
        elif o==DS: appel('V',d[7],txt)
        elif o==DN and e[4] is None and not e[2]: raise Err('n-olet à crochet sans colonne d’arrivée (mesure %d)'%mes)
        elif o==DE and not c: raise Err('étendue vide (mesure %d)'%mes)
    st=col=1; prof=0; att=None                    # n-olet à crochet : il part de la place de sa première note
    for e in ev:
        if e[0]=='RESET': st=col=1; att=None
        elif e[0] in('EL','NOTE'):
            if ord(e[1][0]) in NOCOL and ord(e[1][0]) not in ACC: continue
            if att and att!=(e[2],e[3]): raise Err('n-olet à crochet ou étendue en portée %d, colonne %d, mais la note qui suit est en portée %d, colonne %d : écrire la place après son début'%(att+(e[2],e[3])))
            att=None; st,col=e[2],e[3]+(ord(e[1][0]) not in ACC and ord(e[1][0]) not in PETITE)
        elif e[0]=='OPEN' and e[1] not in LIEN and e[1] not in FLOW:
            if (e[1]==DN or e[1]==DE and e[4]!=0) and not prof and not e[2]: att=(e[3] or st,e[4] if e[4] is not None else 1 if e[3] else col)
            prof+=1
        elif e[0]=='OPEN' and e[1] in LIEN: st,col=e[3],e[4] if e[4] is not None else 1 if e[3]!=st else col
        elif e[0]=='CLOSE' and e[1] not in LIEN and e[1] not in FLOW.values(): prof-=1
    for x,y in zip(ev,ev[1:]+[('FIN',)]):
        if x[0]=='GAUCHE' and not(y[0]=='NOTE' or y[0]=='EL' and ord(y[1][0]) in ACC): raise Err('doigté joint à autre chose qu’une note')
    for g in gr:
        if g[1]>len(por): raise Err('groupe %d-%d : portée %d non déclarée'%(g[0],g[1],g[1]))
    return dict(portees=len(por),groupes=gr,changements=chg,paroles=chante(vers,appels),accords=chiffre(acs,appels))
def chante(vers,appels):
    """Répartit le texte : rend, par portée et par vers, la liste (mesure, préfixe, syllabe, tiret)."""
    import re
    out={}; idx={}
    for m,s,k,x in appels:
        if k<0: continue
        T=dict(vers.get(s,[])).get(k)
        if T is None: raise Err('portée %d : pas de vers %d'%(s,k))
        i=idx.get((s,k),0); L=out.setdefault((s,k),[])
        if x==MEL: L.append((m,'','_','')); continue
        while i<len(T) and T[i].isspace(): i+=1
        if x is None:
            j=i
            while j<len(T) and not(T[j].isspace() and T[j] not in '\u00a0\u202f'): j+=1
            if i==j: raise Err('portée %d, vers %d : plus de texte'%(s,k))
            L.append((m,'',T[i:j],'')); idx[s,k]=j; continue
        x=x.replace(chr(TIR),''); mo='\\s+'.join(re.escape(y) for y in re.split('[\\s%s]+'%chr(SYN),x))
        r=re.compile(mo).search(T,i)
        if not r: L.append((m,'',x,'')); continue
        j=r.end(); suite=j<len(T) and not T[j].isspace() and not x.endswith(('-','\u2010','\u2011')) and T[j].isalnum()
        L.append((m,T[i:r.start()].strip(),x,'-' if suite else '')); idx[s,k]=j
    return out
def chiffre(acs,appels):
    out={}; idx={}
    for m,s,k,x in appels:
        if k>0: continue
        w=dict(acs.get(s,[])).get(-k,'').split(); L=out.setdefault(s,[])
        if x==MEL: continue
        j=idx.get((s,k),0); idx[s,k]=j+1
        if j>=len(w): raise Err('portée %d : plus d’accord chiffré'%s)
        L.append((m,w[j]))
    return out
if __name__=='__main__':
    for f in sys.argv[1:]:
        try:
            ev=parse(open(f,encoding='utf-8').read()); r=controle(ev); m=morceaux(ev)
            print(f,': valide,',sum(e[0]=='NOTE' or e[0]=='IN' and ord(e[1][0]) in HEAD for e in ev),'notes,',len(mesures(ev)),'mesures,',r['portees'],'portée(s),',len(r['groupes']),'groupe(s)',*avis)
        except Err as e: print(f,': erreur,',e)
