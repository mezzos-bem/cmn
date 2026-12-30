/* cmn : le texte d'une partition.
 * lit : du texte au modèle affichable, avec la liste des erreurs. texte : du modèle modifiable au texte.
 * refait, releve : du texte relu au modèle modifiable. Les codes sont ceux de spec/codes-v1.0.tsv. */
(function(root){
const C=n=>String.fromCodePoint(n);
const DUR={.25:0x1D1B7,.5:0x1D15C,128:0x1D164,1:0x1D15D,2:0x1D15E,4:0x1D15F,8:0x1D160,16:0x1D161,32:0x1D162,64:0x1D163};
const SIL={1:0x1D13B,2:0x1D13C,4:0x1D13D,8:0x1D13E,16:0x1D13F,32:0x1D140,64:0x1D141,128:0x1D142,.5:0x1D13A};
const ALT={"-2":0x1D12B,"-1":0x266D,0:0x266E,1:0x266F,2:0x1D12A,.5:0x1D132,1.25:0x1D130,.75:0x1D131,"-0.5":0x1D133,"-0.75":0x1D12C,"-1.25":0x1D12D,.25:0x1D12E,"-0.25":0x1D12F};
const CLE={G:0x1D11E,G8:0x1D11F,g8:0x1D120,F:0x1D122,F8:0x1D123,f8:0x1D124,C:0x1D121,P:0x1D125,Q:0x1D126,T:0x1D27E,c:0x1D1D0,f:0x1D1D1};
const DEC={G:0,G8:0,g8:0,F:-2,F8:-2,f8:-2,C:-1};
const LIGNES={0:0x10D148,1:0x1D116,2:0x1D117,3:0x1D118,4:0x1D119,5:0x1D11A,6:0x1D11B};
// Hauteur habituelle d'une clé, et décalage de l'armure par rapport à la clé de sol.
const USUEL=(c,n)=>({G:-2,G8:-2,g8:-2,F:2,F8:2,f8:2,C:0,c:n===4?3:4,f:n===4?1:2})[c],dec=e=>e.cle in DEC?DEC[e.cle]+(e.ch==null?0:e.ch-USUEL(e.cle,e.portee)):null;
const transpose=(arm,de,vers)=>{const a=dec(de),b=dec(vers);return a==null||b==null?arm.map(x=>({...x})):arm.map(x=>{let h=x.h+b-a;if(vers.cle==="C"&&vers.ch>0&&h>=5)h-=7;while(h>8)h-=7;while(h<-8)h+=7;return{...x,h}})};
const NEUMES=[0x1D147,0x1D1D3,0x1D1D4,0x1D1D5,0x1D1D6,0x1D1D7,0x1D1D8,0x1D1D9,0x1D1DA],SUITE_NEUME=[0x1D1DA,0x1D1DB,0x1D1DC,0x1D1DD],CORDES=[-5,-3,-1,1,3,5];
const EVE=[0x10D128,0x10D129],/* sens d'un éventail, juste après son début : ‹crescendo›, les barres s'écartent ; ‹decrescendo›, elles se resserrent */SENS=[0x1D192,0x1D193],sens=ev=>SENS.includes(ev)?C(ev):"",BAR={simple:0x1D100,double:0x1D101,finale:0x1D102,reprise:0x1D107,debut:0x1D106,drep:0x10D18D};
const PAIRE={T:[0x1D175,0x1D176],S:[0x1D177,0x1D178],B:[0x1D173,0x1D174]};
// Armure : ordre habituel, places en clé de sol.
const ARM={1:[4,1,5,2,-1,3,0],"-1":[0,3,-1,2,-2,1,-3]};
const ARP=[0x1D183,0x1D184,0x1D27F],TETE_N=[0x1D143,0x1D144,0x1D145,0x1D149,0x1D269,0x1D147,0x1D14F,0x1D153,0x1D15B],/* têtes blanches : [ronde, blanche] */BLANC={0x1D149:[0x1D148,0x1D148],0x1D269:[0x1D267,0x1D268],0x1D147:[0x1D146,0x1D146],0x1D14F:[0x1D14E,0x1D14E],0x1D153:[0x1D152,0x1D152],0x1D15B:[0x1D15A,0x1D15A]},TETE_DE=Object.fromEntries([...TETE_N.map(c=>[c,[c,4]]),...Object.entries(BLANC).flatMap(([n,[r,b]])=>r===b?[[b,[+n,2]]]:[[r,[+n,1]],[b,[+n,2]]])]),
 // Étendues : octavia, et la ligne qui prolonge un texte ou un signe.
 OCTAVE=[0x1D136,0x1D137,0x1D138,0x1D139],LIGNE=["\u{10D188}","\u{10D189}","\u{10D187}","\u{10D187}\u{10D18C}","\u{1D19D}"],VOLTA={1:0x10D184,2:0x10D186,3:0x10D185},OCT=c=>(typeof c==="number"?C(c):c)+"\u{10D189}\u{10D18C}";
// Diagramme : un signe par corde. Barré quand il faudrait plus de quatre doigts et qu'aucune corde à vide ne l'empêche.
const barreDe=d=>{const f=[...d].map(x=>+x||0),m=Math.min(...f.filter(x=>x)),a=f.indexOf(m),b=f.lastIndexOf(m);return f.filter(x=>x).length>4&&b>a&&![...d].slice(a,b+1).some(x=>x==="0"||x==="x")?[a+1,b+1,m]:null};
const cases=d=>[...d].map(x=>+x||0).filter(x=>x),premiere=d=>{const c=cases(d);return Math.max(0,...c)>5?Math.min(...c):1};
// Plus haut sur le manche : pas de sillet, mais le numéro de la première case dessinée. Les cordes prises par le barré n'ont pas de rond.
const diagramme=(d,barre)=>{const b=barre?barreDe(d):null,n=b?b[2]:premiere(d),h=f=>H(1-2*(f-n+1));let r=C(0x10D124)+C(0x1D11C)+(n>1?n+CO(0)+h(n):C(0x10D182)),c=1;[...d].forEach((x,i)=>{if(b&&i+1===b[0])r+=C(0x10D11A)+CO(b[0])+h(b[2])+C(0x10D183)+C(0x10D11B)+CO(b[1]);if(b&&i+1>=b[0]&&i+1<=b[1]&&+x===b[2]){c=0;return}r+=(x==="x"?"\u00d7":x==="0"?"\u26aa":"\u26ab")+(c===i+1?"":CO(i+1))+(+x?h(+x):C(0x10D100));c=i+2});return r+C(0x10D125)};
const SYN="\u{10D145}",NB="\u00a0";
const ratio=n=>n===2?1.5:n===4||n===8?.75:2**Math.floor(Math.log2(n-1))/n;
const decl=e=>e.k==="ctx"&&e.decl;
const saut=e=>e.k==="saut",son=e=>e.k==="note"||e.k==="sil",valeur=e=>{if(e.pet)return 0;let v=64/(e.d||4)/(e.demi||e.lien?.t==="T"?2:1),p=v;for(let i=0;i<e.pt;i++)v+=p/=2;return v},finMesure=e=>e.k==="barre"&&e.t!=="debut"&&!e.milieu,sonne=e=>son(e)&&!e.pet;
const H=h=>h==null?"":C(0x10D0E0+h),CO=n=>n==null?"":C(0x10D000+n);

/* Mesure rangée portée par portée, voix par voix. Les colonnes se déduisent des durées ; on n'écrit que celles qui ne vont pas de soi.
 * n : nombre de portées ; R : contexte courant de chaque portée. */
function mesure(z,barre,n,R,une){const G=new Map(),tete=z.filter(e=>e.k==="temps"||e.k==="barre"),T=tete.find(e=>e.k==="temps"),neufs=new Map();
 for(const e of z){const k=e.p*10+e.v;if(!G.has(k))G.set(k,[]);G.get(k).push({...e})}
 if(T&&!T.ouvert)for(let p=2;p<=n;p++){if(!G.has(p*10))G.set(p*10,[]);G.get(p*10).unshift({...T,p,v:0})}
 const K=[...G.keys()].sort((a,b)=>a-b),pos=new Set();
 for(const k of K){let t=0,q=0,debut=true,fr=1,libre=false,finN=0;const p=Math.floor(k/10),l=[];
  // Petites notes : elles se rattachent à la note qui suit, sans prendre de temps.
  {const L=[];let pets=[];for(const e of G.get(k)){if(e.pet){for(let q=L.length-1;q>=0&&L[q].k==="ouvre";q--)if(L[q].t==="S"&&!L[q].suite)L[q].h??=e.notes[0].h;pets.push(e);continue}if(e.k==="note"&&pets.length){e.petites=pets;pets=[]}L.push(e)}if(pets.length)L.push({k:"app",petites:pets,p,v:k%10});G.set(k,L)}
  for(const e of G.get(k)){const met=(x,c)=>{x.cl=Math.round(t*5040)*1e4+c;l.push(x)};
   if(e.k==="ouvre"&&e.t==="B")fr=e.ol?ratio(e.ol):1;else if(e.k==="ferme"&&e.t==="B")fr=1;if(saut(e)){t=Math.max(0,t+e.s*(e.du??valeur(e)*fr));q=0;debut=false;libre=true}else if(e.k==="dir"&&libre){e.libre=true;met(e,9000)}else if(son(e)){libre=false;if(sonne(e))t=Math.max(t,finN);met(e,9000);t+=e.du??valeur(e)*fr;finN=t;q=0;debut=false}
   else if(e.k==="app")met(e,9000);else if(e.k==="temps")met(e,8000);else if(e.k==="barre")met(e,8500);
   else if(e.k==="ctx"){const A=R[p],B={...A,cle:e.cle,ch:e.ch},vu=e.cle!==A.cle||(e.ch??null)!==(A.ch??null)||!e.arm.length;B.arm=e.arm.length?e.arm.filter(x=>x.a!==0):transpose(A.arm,A,B);R[p]=B;neufs.set(p,t===0&&!une);q++;
    if(vu)met({k:"cle",cle:B.cle,ch:B.ch,portee:B.portee,p},q*10);for(const x of e.arm)met({k:"arm",a:x.a,h:x.h,p},q*10+5)}
   else l.push(e)}
  // En tête de mesure, l'ordre de la gravure : clé, armure, chiffrage, reprise.
  const i=l.findIndex(son),j=i<0?l.length:i,av=l.slice(0,j);l.splice(0,j,...av.filter(e=>e.cl!=null).sort((a,b)=>a.cl-b.cl),...av.filter(e=>e.cl==null));
  G.set(k,l);for(const e of l)if(e.cl!=null)pos.add(e.cl)}
 const u=[...pos].sort((a,b)=>a-b),zero=u[0]===8500?0:1,r=[];let der=1,vus=false;
 for(const k of K){const p=Math.floor(k/10),l=G.get(k),pl=l.filter(e=>e.cl!=null);const vus1=vus;if(pl.some(e=>!e.libre))vus=true;const voix=K.filter(q=>Math.floor(q/10)===p&&G.get(q).some(son)).length;let nat=1,arm=false;
  // Ligature à cheval : la note va sur l'autre portée, sans quitter sa voix ; les hampes se font face.
  l.forEach((o,i)=>{if(o.k!=="ouvre"||o.t!=="B")return;const f=l.findIndex((x,j)=>j>i&&x.k==="ferme"&&x.t==="B"),N=l.slice(i,f<0?l.length:f).filter(e=>e.k==="note");if(N.some(e=>e.q)){const b=Math.max(...N.map(e=>e.q??p));for(const e of N)e.hampe=(e.q??p)===b?1:-1}});
  for(const e of pl){const c=u.indexOf(e.cl)+zero,P=e.q??p;if(e.libre){e.num=c;continue}if(P!==der){e.P=P;nat=1;der=P}else if(e===pl.find(x=>!x.libre)&&vus1)e.P=P;if(c!==nat||arm||e.k==="arm")e.col=c;e.num=c;nat=c+1;arm=e.k==="arm";
   if(voix>1&&e.k==="note"&&e.d>1&&!e.hampe)e.hampe=k%2?-1:1;if(e.ham&&e.d>1)e.hampe=e.ham;if(e.k==="sil"&&e.h==null&&k%10)e.h=[0,-5,5,-7][k%10]}
  olets(l,voix>1&&k%2);places(l);let vu=false;for(const e of l){if(son(e))vu=true;if(e.k==="dir"&&!vu&&!e.libre)e.zero=p}r.push(...l)}
 // Deux accords arpégés ensemble, d'une portée à la suivante : une seule vague.
 {const A=r.filter(e=>e.arp);for(const e of A){e.vague={s:ARP[e.arp-1],h:Math.max(...e.notes.map(n=>n.h)),h2:Math.min(...e.notes.map(n=>n.h))}}for(let i=A.length-1;i>0;i--){const a=A[i-1],b=A[i];if(b.p===a.p+1&&a.num===b.num&&a.arp===b.arp){a.vague.h2=b.vague.h2;a.vague.p2=b.vague.p2||b.p;delete b.vague}}}
 for(let i=r.length-1;i>=0;i--){const e=r[i],X=[];if(e.k!=="note"||!e.de&&!e.vers)continue;const ici={P:e.P,col:e.petites?e.num:e.col},H1=e.notes.map(n=>n.h),h=Math.max(...H1),nu=e.v?e.v+1:1;
  if(e.de&&!r.some(x=>x.vers===e.de))X.push({k:"et",s:e.deS,...ici,suite:true,nu,fin:e.num,h2:h});
  if(e.vers){const b=r.find(x=>x.de===e.vers);X.push({k:"et",s:e.lienS,...ici,h,nu:b?1:nu,cont:!b,...(b?{fin:b.num,h2:Math.max(...b.notes.map(n=>n.h))}:{})})}r.splice(i,0,...X)}
 // 4⁄4 suivi d'un autre chiffre (case de tablature, chiffrage d'en dessous) se lirait 4⁄43 : on écrit alors la colonne.
 for(let i=1;i<r.length;i++)if(r[i-1].k==="temps"&&!r[i-1].signe&&(r[i].k==="temps"&&!r[i].signe||r[i].notes?.[0].f!=null))r[i-1].col=r[i-1].num;
 // Le contexte renouvelé précède la mesure quand le changement est en tête, et la suit sinon, 
 const C2=t=>[...neufs].filter(x=>x[1]===t).sort((a,b)=>a[0]-b[0]).map(([p])=>({k:"ctx",decl:true,p,...R[p]}));r.unshift(...C2(true));r.push(...C2(false));
 if(barre)r.push({...barre});return r}
// N-olet : sur la ligature si les notes en ont une, à crochet sinon.
const surLig=N=>N[0].k==="note"&&N.at(-1).k==="note"&&N.every(e=>e.d>=8);
function olets(l,bas){for(let i=l.length-1;i>=0;i--){const e=l[i];if(e.k!=="ouvre"||!e.ol)continue;const f=l.findIndex((x,j)=>j>i&&x.k==="ferme"&&x.t==="B"),N=l.slice(i,f).filter(sonne);
  if(surLig(N))l.splice(i+1,0,{k:"nolet",lig:true,n:e.ol});else{l.splice(f,1);const NN=N.filter(e=>e.k==="note"),bs=NN.filter(e=>(e.hampe||(e.notes.filter(n=>n.h<0).length>=e.notes.length/2?1:-1))<0).length,cote=e.cote?e.cote<0:bas||!l.some(x=>x.par)&&bs>NN.length/2;/* sans place écrite, il partirait de l'endroit où l'on est rendu : portée et colonne se répètent */const x=l.slice(i+1).find(y=>y.cl!=null&&!y.libre);l[i]={k:"nolet",n:e.ol,bas:cote,P:x.P,col:x.col,fin:N.at(-1).num}}}}
// Liaisons, tenues et soufflets s'écrivent juste avant leur première note, avec sa place quand elle en écrit une.
function places(l){for(let i=l.length-1;i>=0;i--){const o=l[i];if(o.k!=="ouvre"||o.t==="B")continue;const j=l.findIndex((x,q)=>q>i&&x.k==="note");if(j<0)continue;const n=l[j];if(l.slice(i+1,j).some(x=>x.cl!=null)){l.splice(i,1);l.splice(j-1,0,o)}o.P=n.P;if(n.col!=null||n.petites)o.col=n.num}
 for(let i=0;i<l.length;i++){const o=l[i];if(o.k!=="ouvre"||o.t!=="E")continue;let f=l.findIndex((x,j)=>j>i&&x.k==="ferme"&&x.t==="E"&&x.n===o.n);const N=l.slice(i,f<0?l.length:f).filter(e=>e.k==="note"),q=f<0?{}:l.splice(f,1)[0];if(!N.length){l.splice(i--,1);continue}l[i]={k:"et",s:o.sym,pos:o.pos||-1,nu:o.suite||q.suite?o.v+1+(o.dup?4:0):1,P:o.P,col:o.col,suite:o.suite,cont:q.suite,fin:N.at(-1).num}}}
// Tenue d'un accord : une par note commune, chacune avec sa hauteur et son numéro.
function tenues(r){const act={},pris={},R=[];const cl=e=>e.p+"."+e.v+"."+e.n;for(let i=0;i<r.length;i++){const e=r[i];if(e.t!=="T"||e.k!=="ouvre"&&e.k!=="ferme")continue;if(e.k==="ouvre"&&!e.suite)act[cl(e)]={A:r.slice(i).find(x=>x.k==="note"&&x.p===e.p&&x.v===e.v)};const c=act[cl(e)];if(!c)continue;e.ch=c;if(e.k==="ferme"&&!e.suite){c.B=r.slice(0,i).findLast(x=>x.k==="note"&&x.p===e.p&&x.v===e.v);delete act[cl(e)]}}
 for(const e of r){const c=e.t==="T"&&e.ch;if(!c){R.push(e);continue}const P=pris[e.p]??=new Set();if(!c.ns){const a=c.A?.notes||[],b=c.B?.notes||[],com=[...new Set(a.map(n=>n.h))].filter(h=>b.some(n=>n.h===h));c.hs=a.length<2&&b.length<2||!com.length?[null]:com;c.ns=c.hs.map(()=>{let n=1;while(P.has(n))n++;P.add(n);return n})}
  c.hs.forEach((h,i)=>{const x={...e,n:c.ns[i],h:e.suite?null:h};delete x.ch;R.push(x)});if(e.k==="ferme"&&!e.suite)c.ns.forEach(n=>P.delete(n))}return R}
// Paroles et accords chiffrés : portés par les notes, écrits en un texte entier par couplet, plus un appel par note.
function vers(l){const H=[];for(const t of"VW")for(const p of[...new Set(l.filter(e=>e.par).map(e=>e.p))].sort((a,b)=>a-b)){let av=0;for(const v of[0,1,2,3]){const N=l.filter(e=>e.p===p&&(e.v||0)===v&&e.par&&Object.keys(e.par).some(k=>k[0]===t));if(!N.length)continue;
  const der=e=>Math.max(...Object.keys(e.par).filter(k=>k[0]===t).map(k=>+k.slice(1))),nb=Math.max(...N.map(der));for(const e of N){e.appel??="";e.appel+=C(0x10D143).repeat(av)}
  for(let c=1;c<=nb;c++){let x="",f=null;for(const e of N){const q=e.par[t+c];if(!q||q.m){if(c<=der(e))e.appel+=C(0x10D143);continue}
    if(t==="W"){x+=(x?" ":"")+q.s;e.appel+=C(0x10D146);continue}
    const pre=q.pre||(q.deb&&Object.keys(e.par).some(k=>k!=="V"+c&&k[0]==="V"&&e.par[k].deb&&!e.par[k].m)?c+".":"");x+=(f===null||f==="-"&&!pre?"":" ")+(pre?pre+" ":"")+q.s.replaceAll(SYN," ");f=q.f||" ";
    e.appel+=pre||q.imp||f==="-"||/[ \u{10D145}]/u.test(q.s)?C(0x10D118)+q.s.replace(/ /g,NB)+C(0x10D119):C(0x10D142)}
   H.push({k:"par",t,p,x})}av+=nb}}return H}
function systeme(D){const n=D.length,r=D.filter(e=>e.nom).map(e=>({k:"groupe",a:e.p,b:e.p,nom:e.nom,abr:e.abr})),G=D[0].grps||[];
 if(G.length)for(const g of[...G].sort((x,y)=>(x.z??1e9-x.a)-(y.z??1e9-y.a)))r.push({k:"groupe",a:g.a,b:g.b??n,nom:g.nom,abr:g.abr,sym:g.sym,com:g.com&&(g.b??n)>g.a&&!G.some(o=>o!==g&&o.com&&o.a<=g.a&&(o.b??n)>=(g.b??n)&&(o.b??n)-o.a>(g.b??n)-g.a)});
 else if(n>1)r.push({k:"groupe",a:1,b:n,sym:n===2?0x1D114:0x1D115,com:true});return[...r,...D]}
// Glissando, trémolo entre deux notes : la note suivante de la même voix, au plus tard dans la mesure suivante.
function lie(l){let g=0;for(let i=0;i<l.length;i++){const a=l[i];if(!a.lien)continue;let m=0,b=null;for(let j=i+1;j<l.length&&m<2;j++){const x=l[j];if(decl(x))break;if(finMesure(x)){m++;if(x.fin||a.lien.t==="T")break;continue}if(x.p===a.p&&(x.v||0)===(a.v||0)&&son(x)&&!x.pet){b=x;break}}
  if(b?.k!=="note"||b.q!==a.q)continue;const h=e=>Math.max(...e.notes.map(n=>n.h));a.vers=b.de=++g;a.lienS=b.deS=a.lien.t==="T"?0x1D169+a.lien.n:h(b)>=h(a)?0x1D1B1:0x1D1B2}}
// Volta : la première va jusqu'à la reprise ; les autres tiennent une mesure, ou plusieurs quand le signe est répété.
function voltas(l){const M=[[]];for(const e of l){if(decl(e)&&e.p===1&&M.at(-1).length)M.push([]);M.at(-1).push(e);if(finMesure(e))M.push([])}
 const V=M.map(m=>m.find(e=>e.k==="volta")?.n||0),rep=m=>["reprise","drep"].includes(m.at(-1)?.t)&&!m.at(-1).milieu;for(let i=0;i<M.length;i++)if(V[i]===1&&!rep(M[i])){let j=i+1;while(j<M.length&&!V[j]&&!rep(M[j])&&!M[j].some(decl)&&M[j].some(son))j++;if(j<M.length&&(!V[j]||V[j]===1)&&rep(M[j])&&M[j].some(son))for(let q=i+1;q<=j;q++)V[q]=1}
 const F=M.map((m,i)=>V[i]&&m.some(son)?{k:"et",s:VOLTA[V[i]],pos:1,col:0,nu:1,suite:V[i-1]===V[i]&&!rep(M[i-1])&&!M[i].some(decl)&&M[i-1].some(son),cont:V[i+1]===V[i]&&!rep(m)&&!M[i+1].some(decl)&&M[i+1].some(son),fin:127}:null);F.fins=M.map(m=>m.at(-1));return F}
// Une octavia et une ligne du même endroit, ouvertes ensemble à une barre, finissent par le même signe : la ligne prend un numéro.
function croise(l){const T=[],vif={};l.forEach((e,i)=>{if(e.t!=="E"||e.n<2)return;const k=[e.p,e.v,e.n].join(".");if(e.k==="ouvre"){if(e.suite&&vif[k])vif[k].z=1e9;else T.push(vif[k]={a:i,z:1e9,p:e.p,v:e.v,n:e.n,i:[]});vif[k].i.push(i)}else if(e.k==="ferme"&&vif[k]){if(e.suite)vif[k].passe=true;else{vif[k].z=i;delete vif[k]}}});
 for(const x of T)if(x.n===3&&x.passe&&T.some(y=>y.n===2&&y.passe&&y.p===x.p&&y.v===x.v&&y.a<x.z&&x.a<y.z))for(const i of x.i)l[i]={...l[i],dup:true}}
function range(l){const r=[];let z=[],dedans=false,n=1,R={},une=true,mes=1,abr=[];l=l.filter(e=>!e.muet||e.arm.length).map(e=>e.par||e.lien||e.k==="note"?{...e}:e);lie(l);croise(l);const VO=voltas(l);let iv=0;
 const vide=b=>{if(z.length||b){const num=z.find(e=>e.k==="num"&&e.n),y=mesure(z.filter(e=>e.k!=="num"&&e.k!=="volta"),b,n,R,une),v=VO[iv];if(v)y.splice(y.findIndex(e=>e.k!=="ctx"&&!(e.k==="barre"&&e.t==="debut")),0,v);if(num){y.unshift({k:"num",n:num.n});const d=r.at(-1);if(d?.k==="barre")d.avecNum=false}r.push(...y);une=false}z=[]};
 for(let i=0;i<l.length;i++){const e=l[i];if(decl(e)){const D=[];while(l[i]&&decl(l[i]))D.push(l[i++]);i--;dedans=une=true;mes=1;n=D.length;R={};for(const d of D)R[d.p]={portee:d.portee,cle:d.cle,ch:d.ch,arm:d.arm,...(d.vn?{vn:true}:{})};let q=l.findIndex((x,j)=>j>i&&(x.fin||decl(x)));if(q<0)q=l.length;r.push(...vers(l.slice(i,q)));const S=systeme(D);abr=S.filter(g=>g.k==="groupe"&&g.abr);r.push(...S)}
  else if(!dedans)r.push(e);else if(finMesure(e)){const nm=z.find(x=>x.k==="num"&&x.n);if(nm)mes=+nm.n;const m=Math.max(0,...z.map(x=>+x.multi||0));if(!e.meme)mes++;if(m>1)mes+=m-1;iv=VO.findIndex((_,q)=>VO.fins?.[q]===e);vide(e.t==="vide"||m>1?{...e,mes,avecNum:e.t==="vide"&&!e.meme||m>1}:e);if(e.fin)dedans=false;else r.push(...abr.map(g=>({...g,nom:g.abr})));abr=[]}else z.push(e)}iv=VO.length-1;vide();return tenues(r)}
const POR=p=>p==null?"":C(0x10D080+p);
function texte(l){return range(l).map(e=>{
 if(e.k==="par")return C(e.t==="V"?0x10D114:0x10D116)+POR(e.p)+e.x+C(e.t==="V"?0x10D115:0x10D117);
 if(e.k==="groupe")return C(0x10D112)+POR(e.a)+(e.nom||"")+(e.sym?C(e.sym):"")+(e.com?C(0x10D149):"")+C(0x10D113)+(e.b>e.a?POR(e.b):"");
 const cle=()=>e.cle?C(CLE[e.cle])+("cf".includes(e.cle)||e.ch!=null&&e.ch!==USUEL(e.cle,e.portee)?H(e.ch??USUEL(e.cle,e.portee)):""):"";
 if(e.k==="ctx")return C(0x10D110)+POR(e.p)+C(LIGNES[e.portee])+cle()+e.arm.map(x=>C(ALT[x.a])+H(x.h)).join("")+(e.vn?C(0x10D147):"")+C(0x10D111);
 if(e.k==="num")return C(0x10D126)+e.n+C(0x10D127);const ou=POR(e.P)+CO(e.col);
 if(e.k==="cle"){const c=cle();return[...c][0]+ou+[...c].slice(1).join("")}
 if(e.k==="arm")return C(ALT[e.a])+ou+H(e.h);
 if(e.k==="temps")return(e.signe?C(e.signe):e.a+(e.ouvert&&!e.bas?"":"\u2044")+e.b)+ou;
 const tete=(n,d,T)=>{if(n.f!=null)return n.f;if(!n.t)return T?C(DUR[d]).normalize("NFD").replace(/^./u,c=>c+T):null;const b=BLANC[n.t];return C(d>2?n.t:b[d<2?0:1])+T+(d>1?C(0x1D165):"")+(d>4?C(0x1D16E+Math.log2(d/8)):"")};
 const petites=(L,col)=>{const u=L[0];if(L.length===1&&u.barree&&u.notes.length===1)return u.notes.filter(n=>n.alt!=null).map(n=>C(ALT[n.alt])+col+H(n.h)).join("")+C(0x1D194)+col+H(u.notes[0].h);
  return C(0x10D122)+(L.length>1?C(u.eventail?EVE[0]:0x1D173)+sens(u.eventail):"")+L.map((e,i)=>e.notes.filter(n=>n.alt!=null).map(n=>C(ALT[n.alt])+col+H(n.h)).join("")+e.notes.map(n=>C(DUR[Math.max(8,e.d||8)])+C(0x10D108)+col+H(n.h)).join("\u200D")).join("")+(L.length>1?C(u.eventail?EVE[1]:0x1D174):"")+C(0x10D123)};
 if(e.k==="app")return petites(e.petites,POR(e.P)+CO(e.num));
 if(e.k==="note"){const N=[];/* deux notes à la même place : l'altérée d'abord, sinon rien ne dit laquelle l'est */for(const n of e.notes){const j=n.alt!=null?N.findIndex(x=>x.h===n.h&&x.alt==null):-1;j<0?N.push(n):N.splice(j,0,n)}
  const alt=N.filter(n=>n.alt!=null),v=e.vague;return(e.diag?diagramme(e.diag,!e.sansBarre):"")+(v?C(0x10D11A)+ou+H(v.h)+C(v.s)+C(0x10D11B)+POR(v.p2)+(v.p2&&e.num!==1?CO(e.num):"")+H(v.h2):"")+(e.petites?petites(e.petites,POR(e.P)+CO(e.num)):"")
   +alt.map((n,j)=>C(ALT[n.alt])+(j&&e.col==null?"":j?CO(e.col):ou)+H(n.h)).join("")
   +N.map((n,j)=>(n.dg!=null?C(0x10D12A)+n.dg+C(0x10D12B)+"\u200D":"")+(tete(n,e.d,e.trem&&!j?C(0x1D166+e.trem):"")??C(e.neume||DUR[e.d]))+(j?"":(e.art||[]).map(C).join(""))+C(0x1D16D).repeat(e.pt)+(e.hampe&&n.f==null?C(e.hampe>0?0x10D108:0x10D109):"")+(j?"":ou)+H(n.h)).join("\u200D")+(e.appel||"")}
 if(e.k==="et")return C(0x10D11A)+(e.nu>1?C(0x10D150+e.nu):"")+(e.suite?C(0x10D141):"")+ou+H(e.h)+(e.pos?C(e.pos>0?0x10D100:0x10D101):"")+(typeof e.s==="string"?e.s:C(e.s))+(e.cont?C(0x10D141):"")+C(0x10D11B)+(e.cont?"":CO(e.fin)+H(e.h2));
 if(e.k==="txt")return e.c;if(e.k==="alt")return C(ALT[e.a]);
 if(e.k==="dir")return C(e.dg?0x10D12A:0x10D120)+(e.libre?POR(e.p)+CO(e.num):e.zero?(e.zero>1?POR(e.zero):"")+C(0x10D000):"")+(e.pos?C(e.pos>0?0x10D100:0x10D101):"")+e.c+C(e.dg?0x10D12B:0x10D121);
 if(e.k==="nolet")return e.lig?C(0x10D11E)+e.n+C(0x10D11F):C(0x10D11C)+ou+C(e.bas?0x10D101:0x10D100)+e.n+C(0x10D11D)+CO(e.fin);
 if(e.multi!=null)return C(0x1D129)+ou+H(e.h)+(e.multi?C(0x10D120)+C(0x10D100)+e.multi+C(0x10D121):"");
 if(e.k==="sil")return C(SIL[e.d])+C(0x1D16D).repeat(e.pt)+ou+H(e.h);
 if(e.k==="barre")return(e.t==="vide"?"":C(BAR[e.t]))+ou+(e.t==="debut"||e.milieu?"":e.fin?C(0x10D140):(e.insec?"\u200C":"\u200B")+(e.saut?"\u2028":""))+(e.avecNum&&!e.fin?C(0x10D126)+e.mes+C(0x10D127):"");
 const num=e.n>1?C(0x10D150+e.n):"",suite=e.suite?C(0x10D141):"";
 if(e.k==="saut")return"";const PA=e.ev?EVE:PAIRE[e.t];return e.k==="ouvre"?C(PA[0])+num+suite+(e.t==="B"?sens(e.ev):ou+H(e.suite?null:e.h)):suite+C(PA[1])+num+H(e.h)}).join("")}

/* Du modèle lu au modèle modifiable. Rend null si quelque chose n'y a pas de place ; l'appelant compare toujours le résultat au texte de départ. */
function refait(L,recul){const r=[],rang=(e)=>e.p*10+e.v;let i=0,grs=[],dedans=false,cle={},nAv={},tnS={};
 while(i<L.length){const e=L[i];
  if(!dedans&&e.k!=="groupe"&&e.k!=="ctx"){r.push(e.k==="note"?{k:"note",d:e.d,pt:e.pt,notes:[{h:null}],...(e.art?{art:e.art}:{})}:e.k==="sil"?{k:"sil",d:e.d,pt:e.pt}:e.k==="temps"?{k:"temps",a:e.a||"",b:e.b||"",...(e.signe?{signe:e.signe}:{}),bas:true,par:false,ouvert:false,p:1,v:0}:{...e});if(e.k==="barre"||e.k==="et")return null;i++;continue}
  if(!dedans){grs=[];while(L[i]?.k==="groupe")grs.push(L[i++]);const D=[];while(L[i]?.k==="ctx"&&!L[i].suite)D.push(L[i++]);if(!D.length)return null;const F=D.map(e=>({k:"ctx",decl:true,portee:e.portee,cle:e.cle??null,arm:e.arm.map(x=>({...x})),p:e.p,v:0,...(e.ch!=null&&e.ch!==USUEL(e.cle,e.portee)?{ch:e.ch}:{}),...(e.vn?{vn:true}:{})})),G=[];
   for(const g of grs){if(!g.sym&&!g.com&&g.a===g.b)F[g.a-1].nom=g.nom;else G.push({t:g.sym===0x1D114?"{":"(",sym:g.sym,a:g.a,b:g.b,com:!!g.com,...(g.nom?{nom:g.nom}:{}),z:G.length})}if(G.length)F[0].grps=G;r.push(...F);dedans=true;cle={};for(const f of F)cle[f.p]={cle:f.cle,ch:f.ch,portee:f.portee};
   let j=L.findIndex((x,q)=>q>=i&&x.fin);if(j<0)j=L.length;nAv={};for(const x of L.slice(i,j))for(const q of["syl","acc"])if(x[q]){const k=q+x.p;(nAv[k]??=[0,0,0,0])[x.v]=Math.max(nAv[k][x.v],x[q].length)}var F0=F;continue}
  // Une mesure.
  let j=i;while(j<L.length&&!finMesure(L[j]))j++;const M=L.slice(i,j),b=L[j],fin=b?.fin;i=j+1;const o=[],nv={};for(const x of M)if(x.k==="note"||x.k==="sil")nv[x.p]=Math.max(nv[x.p]||0,x.v+1);
  let p=1,v=0,att=[],act=null,ctx=null,temps={},t={},pend=[];const met=(x)=>{o.push({...x,p,v})};const N=[];
  const suivante=q=>M.slice(q).find(x=>(x.k==="note"||x.k==="sil"||x.k==="barre"&&x.p)&&x.v!=null);const tn=[],fermes=[];let ligP=null,lien=null,libreAt="";
  for(let q=0;q<M.length;q++){const x=M[q];
   if(x.k==="groupe"){const g=(F0[0].grps||[]).find(g=>g.a===x.a&&g.b===x.b&&g.sym===x.sym)||(!x.sym&&x.a===x.b?F0[x.a-1]:null);if(!g)return null;g.abr=x.nom;continue}
   if(x.k==="ctx")continue;
   if(x.k==="cle"||x.k==="arm"){p=x.p;v=x.v}else if(["ouvre","et","nolet","app"].includes(x.k)){const s=suivante(q);if(s&&(x.k!=="ouvre"||!o.length||true)&&!(x.k==="et"&&x.deb===0)){if(ligP==null||s.k!=="note"){p=s.p;v=s.v}}else if(x.k==="app"){p=x.p;v=(nv[p]||1)-1}}
   if(x.k==="num"){met({k:"num",n:""+x.n});continue}
   if(x.k==="temps"){if(x.p===1&&!o.some(e=>e.k==="temps"))o.push({k:"temps",a:x.a||"",b:x.b||"",...(x.signe?{signe:x.signe}:{}),bas:true,par:false,ouvert:false,p:1,v:0});continue}
   if(x.k==="cle"){const c={cle:x.cle,ch:x.ch??undefined,portee:cle[p].portee};if(c.ch===USUEL(c.cle,c.portee))delete c.ch;cle[p]=c;met({k:"ctx",...c,arm:[]});continue}
   if(x.k==="arm"){const u=o.at(-1);if(u?.k==="ctx"&&u.p===p)u.arm.push({a:x.a,h:x.h});else met({k:"ctx",...cle[p],arm:[{a:x.a,h:x.h}]});continue}
   if(x.k==="barre"){p=x.p;v=x.v||0;met({k:"barre",t:x.t,...(x.milieu?{milieu:true}:{})});continue}
   if(x.k==="et"){const z=x.s.at(-1),S=x.s.map(C).join("");const vo=+Object.entries(VOLTA).find(([,c])=>c===z)?.[0];if(vo){o.push({k:"volta",n:vo,p:1,v:0});continue}
    if([0x1D1B1,0x1D1B2,0x1D16A,0x1D16B,0x1D16C].includes(z)){if(!x.suite)lien=z>0x1D1B0?{t:"G",n:1}:{t:"T",n:z-0x1D169};continue}
    const n=z===0x1D192||z===0x1D193?1:OCTAVE.includes(x.s[0])?2:3,li=n===3?LIGNE.filter(q=>S.endsWith(q)).sort((a,b)=>b.length-a.length)[0]:null;if(n===3&&!li)return null;const y={t:"E",n,sym:n===1?z:S,...(n>1?{pos:x.pos}:{}),...(n===3?{txt:S.slice(0,-li.length)}:{})};
    att.push({k:"ouvre",...y,...(x.suite?{suite:true}:{})});fermes.push({y,p,v,cont:x.cont,c:x.fin});continue}
   if(x.k==="nolet"){if(x.lig){const u=att.findLast(e=>e.t==="B");u.ol=+x.n}else{att.push({k:"ouvre",t:"B",n:1,ol:+x.n,...(x.pos?{cote:x.pos}:{})});fermes.push({y:{t:"B",n:1},p,v,c:x.c})}continue}
   if(x.k==="ouvre"){if(x.t==="B"){att.push({k:"ouvre",t:"B",n:1,...(x.ev?{ev:x.ev}:{})});ligP=[p,v];continue}if(x.t==="T"){const u=att.find(e=>e.t==="T"&&!!e.suite===!!x.suite);if(u){(u.ns??=[u.n0]).push(x.n);continue}att.push({k:"ouvre",t:"T",n0:x.n,ns:[x.n],...(x.suite?{suite:true}:{})});continue}att.push({k:"ouvre",t:"S",n:x.n,...(x.suite?{suite:true}:x.h!=null?{h:x.h}:{})});continue}
   if(x.k==="ferme"){if(x.t==="B"){if(ligP)[p,v]=ligP;ligP=null;met({k:"ferme",t:"B",n:1,...(x.ev?{ev:true}:{})});continue}
    if(x.t==="T"){const u=tn.find(u=>!u.clos&&u.p===x.p&&u.ns.includes(x.n));if(!u){if(tn.some(u=>u.clos&&u.p===x.p&&u.ns.includes(x.n)))continue;return null}u.clos=true;if(x.suite)for(const k of u.ns)tnS[u.p+"."+k]=u.n;const[p0,v0]=[p,v];p=u.p;v=u.v;met({k:"ferme",t:"T",n:u.n,...(x.suite?{suite:true}:{})});[p,v]=[p0,v0];continue}
    const u=o.findLast(e=>e.k==="ouvre"&&e.t==="S"&&e.n===x.n&&e.p===x.p);if(!u)return null;const[p0,v0]=[p,v];p=u.p;v=u.v;met({k:"ferme",t:"S",n:x.n,...(x.suite?{suite:true}:{})});[p,v]=[p0,v0];continue}
   if(x.k==="app"||x.petites){const a=x.petites||x;if(x.petites){p=x.p;v=x.v}const S=att.filter(e=>e.t==="S"&&e.h!=null);for(const s of S){delete s.h;met(s)}att=att.filter(e=>!S.includes(e));const g=[];for(const n of a.ns)n.ac?g.at(-1).push(n):g.push([n]);for(const G of g)met({k:"note",pet:true,d:G[0].d,d0:G[0].d,pt:0,...(a.barree?{barree:true}:{}),...(a.ev?{eventail:a.ev}:{}),notes:G.map(n=>({h:n.h,...(n.alt!=null?{alt:n.alt}:{})}))});if(x.k==="app"){for(const s of att)met(s);att=[];continue}}
   if(x.k==="note"||x.k==="sil"){let qq=null;if(ligP&&x.p!==ligP[0]){[p,v]=ligP;qq=x.p}else{p=x.p;v=x.v}const K=p*10+v;
    // Durée sautée : la colonne est connue d'une autre voix, à un autre moment.
    let tt=t[K]||0;const su=temps[x.c];if(su!=null&&Math.abs(su-tt)>1e-6&&su>tt){let d=su-tt;for(const u of[64,32,16,8,4,2,1])while(d>=u-1e-9){met({k:"saut",d:64/u,s:1,pt:0});d-=u}if(d>1e-6)return null;tt=su}temps[x.c]=tt;
    for(const a of att){if(a.t==="T"){const prises=tn.filter(u=>!u.clos&&u.p===p).map(u=>u.n);let n=a.suite&&tnS[p+"."+a.ns[0]]||1;while(prises.includes(n))n++;const u={ns:a.ns,n,p,v};tn.push(u);met({k:"ouvre",t:"T",n,...(a.suite?{suite:true}:{})})}else met(a)}att=[];
    const voix=nv[p]>1,auto=qq==null&&!(ligP&&M.some((y,w)=>w>=0&&y===x))&&voix&&x.d>1?(v%2?-1:1):null;
    if(x.k==="sil")met({k:"sil",d:x.d,pt:x.pt,...(x.h!=null&&!(v&&x.h===[0,-5,5,-7][v])?{h:x.h}:{}),...(x.multi!=null?{multi:x.multi?""+x.multi:""}:{})});
    else{const n={k:"note",...(qq!=null?{q:qq}:{}),...(x.neume?{neume:x.neume}:x.d?{d:x.d}:{}),pt:x.pt||0,notes:x.notes.map(n=>({...n})),...(x.art?{art:x.art}:{}),...(x.trem?{trem:x.trem}:{}),...(lien?{lien}:{}),...(o.findLast(e=>son(e)&&!e.pet&&e.p===p&&e.v===v)?.lien?.t==="T"?{demi:true}:{})};lien=null;if(x.hampe&&!(voix&&x.hampe===(v%2?-1:1)))n.ham=x.hampe;
     if(x.diag){n.diag=x.diag.f.join("");if(!x.diag.b&&barreDe(n.diag))n.sansBarre=true}if(x.arp)n.arp=ARP.indexOf(x.arp.s[0])+1;else{const a=M.find(y=>y.arp&&y.arp.p2>=x.p&&y.p<x.p&&y.c===x.c);if(a)n.arp=ARP.indexOf(a.arp.s[0])+1}
     for(const[q,T]of[["syl","V"],["acc","W"]])if(x[q]){const av=(nAv[q+x.p]||[]).slice(0,v).reduce((a,b)=>a+b,0);x[q].slice(av).forEach((y,w)=>{(n.par??={})[T+(w+1)]=y.m?{m:true}:{s:y.brut??y.t,f:y.suite||y.imp&&y.t.endsWith("-")?"-":" ",...(y.imp?{imp:true}:{}),...(y.pre?{pre:y.pre}:{})}})}met(n)}
    t[K]=tt+valeur(o.findLast(e=>son(e)&&!e.pet))*(o.findLast(e=>e.t==="B"&&e.p===p&&e.v===v)?.ol&&o.findLast(e=>e.t==="B"&&e.p===p&&e.v===v).k==="ouvre"?ratio(o.findLast(e=>e.t==="B"&&e.p===p&&e.v===v).ol):1);
    for(const f of fermes)if(!f.ok&&!f.cont&&f.p===p&&f.v===v&&f.c===x.c&&qq==null){f.ok=true;met({k:"ferme",...f.y})}continue}
   if(x.k==="dir"){if(x.c===0&&M.slice(0,q).some(y=>son(y)&&y.p===x.p)){att.push({k:"dir",c:x.t,pos:x.pos??null,...(x.dg?{dg:true}:{})});continue}if(x.lib){const K=x.p*10+v;p=x.p;let tt=t[K]||0,d=temps[x.c]!=null?temps[x.c]-tt:libreAt===K+":"+x.c?0:(recul?-.5:1)*64/(o.findLast(e=>son(e)&&e.p===p&&e.v===v)?.d||4);const sg=d<0?-1:1;d=Math.abs(d);libreAt=K+":"+x.c;for(const u of[64,32,16,8,4,2,1])while(d>=u-1e-9){met({k:"saut",d:64/u,s:sg,pt:0});d-=u;tt+=sg*u}t[K]=Math.max(tt,t[K]||0);temps[x.c]??=tt;for(const a of att)met(a);att=[]}else if(att.length){att.push({k:"dir",c:x.t,pos:x.pos??null,...(x.dg?{dg:true}:{})});continue}if(x.c===0||!ligP&&!o.some(e=>son(e)&&e.p===x.p)){p=x.p;v=0}met({k:"dir",c:x.t,pos:x.pos??null,...(x.dg?{dg:true}:{})});continue}
   return null}
  for(const a of att)if(a.t!=="T")met(a);
  if(fermes.some(f=>!f.ok&&!f.cont)&&b)return null;if(b){for(const f of fermes)if(f.cont)o.push({k:"ferme",...f.y,suite:true,p:f.p,v:f.v});o.push({k:"barre",t:b.t,p:1,v:0,...(fin?{fin:true}:{}),...(b.saut?{saut:true}:{}),...(b.insec?{insec:true}:{}),...(b.t==="vide"&&!b.num?{meme:true}:{})});if(fin)dedans=false;else if(b.num&&!b.auto)L.splice(i,0,{k:"num",n:b.num})}
  r.push(...o)}
 return r}
// L'écriture exacte d'abord ; à défaut, la même partition écrite autrement.
const releve=(L,t)=>{const V=[false,true].map(r=>refait([...L],r)).filter(Boolean),T=V.map(texte);let i=T.findIndex(x=>x.normalize("NFC")===t);if(i<0){const s=sensDe(t);i=T.findIndex(x=>sensDe(x)===s)}return i<0?null:V[i]};
const sensDe=t=>JSON.stringify(lit(t).l,(k,v)=>["P","col","deb","multi","auto","vu"].includes(k)?undefined:v);
/* Lecteur et contrôleur, écrits à part : ils ne connaissent que les caractères et leurs règles. */
// Codes calculés d'avance : c[i]?.codePointAt(0)??-1 est parfois mal compilé par l'optimiseur de Chromium 159 (Maglev).
function lit(t){const c=[...t.normalize("NFC")],lus=c.map(x=>x.codePointAt(0)),p=i=>i<lus.length?lus[i]:-1,err=[],l=[];let i=0;
 const inv=o=>Object.fromEntries(Object.entries(o).map(([a,b])=>[b,a])),PF={[EVE[0]]:["B",1],[EVE[1]]:["B",0]},A=inv(ALT),S=inv(SIL),K=inv(CLE),B=inv(BAR),N=inv(LIGNES),P={};for(const[k,[a,b]]of Object.entries(PAIRE)){P[a]=[k,1];P[b]=[k,0]}Object.assign(P,PF);
 let sous=0,sg=[],nsg=0,trm=0,vois={},derP=0;const trem=()=>{const q=p(i);if(q>=0x1D167&&q<=0x1D169){trm=q-0x1D166;i++}};let altCol=false,app=null,diag=null,arps=[];const NE=new Set([...NEUMES,...SUITE_NEUME]);let suitesE=[],contE=[],nol=[],nMes=1,contexte=false,por=1,cour=1,maxi=0,nb=0,debutSys=false,pa=[],VERS=[], avant=[],att=[],ouv={},D={},grs=[];
 // Liaisons et tenues écrites en entier devant leurs notes : elles s'ouvrent et se ferment aux colonnes dites. Une hauteur qui répète celle d'une note seule ne dit rien de plus.
 let devant=[];const seulH=(e,h)=>e.notes.length===1&&e.notes[0].h===h;
 const pose=e=>{const Q=devant.filter(q=>q.p===e.p&&q.v===e.v),clos=q=>{const k=cles(q.t,q.n);if(!q.cont&&l.slice(ouv[k].i).filter(x=>x.k==="note").reduce((a,x)=>a+1+(x.petites?.ns.length||0),0)<(q.suite?1:2))err.push("paire trop courte "+k);delete ouv[k];const h=seulH(e,q.h2)?null:q.h2;l.push({k:"ferme",t:q.t,n:q.n,p:q.p,h});devant.splice(devant.indexOf(q),1)};
  for(const q of Q)if(!q.ici&&(q.suite||q.deb===e.c)){const k=cles(q.t,q.n);if(ouv[k])err.push("deux paires "+k+" ouvertes ensemble");q.ici=true;ouv[k]={i:l.length,suite:q.suite};l.push({k:"ouvre",t:q.t,n:q.n,p:q.p,...(q.suite?{suite:true}:{}),h:!e.petites&&seulH(e,q.h)?null:q.h})}
  l.push(e);for(const q of Q)if(q.ici&&!q.cont&&q.fin===e.c)clos(q)};
 const estPor=x=>x>0x10D080&&x<0x10D0C0,estCol=x=>x>=0x10D000&&x<0x10D080,estH=x=>x>=0x10D0D0&&x<=0x10D0F0,chiffre=x=>x>=48&&x<=57;
 const haut=ob=>{if(estH(p(i)))return p(i++)-0x10D0E0;if(ob&&contexte)err.push("hauteur absente, caractère "+i);return null};
 const duree=()=>{const x=p(i),d={0x1D15D:1,0x1D15C:.5,0x1D1B7:.25}[x];if(d){i++;trem();return d}if(x!==0x1D157&&x!==0x1D158)return 0;const i0=i++;trem();if(p(i)!==0x1D165){i=i0;return 0}i++;if(x===0x1D157)return 2;const f=p(i);if(f>=0x1D16E&&f<=0x1D172){i++;return 8<<(f-0x1D16E)}return 4};
 const pts=()=>{let n=0;while(p(i)===0x1D16D){n++;i++}return n},num=()=>p(i)>=0x10D151&&p(i)<=0x10D15F?p(i++)-0x10D150:1,cles=(t,n)=>t==="B"?"B":t+n+"p"+por;
 // La portée puis la colonne suivent l'élément.
 const place=e=>{if(estPor(p(i))){por=p(i++)-0x10D080;if(por===derP)vois[por]=(vois[por]||0)+1;derP=por;cour=1;e.P=true;if(contexte&&por>nb)err.push("portée "+por+" non déclarée")}if(estCol(p(i))){e.col=p(i++)-0x10D000}if(!derP)derP=por;e.p=por;e.v=vois[por]||0;e.c=e.col??cour;if(e.c===127)e.c=maxi+1;cour=e.c+1;maxi=Math.max(maxi,e.c);
  for(const o of nol)if(!o.vu){o.vu=true;o.p??=por;if(o.lig||o.sous)continue;const q=o.k==="et"?"étendue":"n-olet";if(o.p!==por||!!e.P!==!!o.P)err.push(q+" sans sa portée");if(o.deb!==e.c)err.push(q+" sans sa colonne de départ")}
  for(const q of devant)if(q.v==null&&q.p===por)q.v=e.v;
  for(const o of arps)if(o.p!==por||o.deb!==e.c||e.k!=="note")err.push("arpège sans son accord");else e.arp=o;arps=[];if(att.length&&e.k!=="barre"&&e.k!=="temps"){for(const o of att){o.p=por;const k=cles(o.t,o.n);if(ouv[k])err.push("deux paires "+k+" ouvertes ensemble");ouv[k]={i:l.indexOf(o),suite:o.suite};if(o.suite&&!avant.includes(k))err.push("suite sans début "+k)}att=[]}return e};
 // La fin arrive avant toute note : la paire est devant ses notes.
 const couche=(t,n,cont)=>{if(t==="B"||ouv[cles(t,n)])return false;const o=att.findLast(o=>o.t===t&&o.n===n);if(!o)return false;const L=att.lieu.get(o);att.splice(att.indexOf(o),1);l.splice(l.indexOf(o),1);
  const q={t,n,...L,h:o.h,suite:o.suite,cont,v:null},k=t+n+"p"+q.p;if(o.suite&&!avant.includes(k))err.push("suite sans début "+k);if(!cont){q.fin=estCol(p(i))?p(i++)-0x10D000:q.deb;q.h2=haut()}devant.push(q);return true};
 const cle=e=>e.s.at(-1)+":"+e.n+":"+e.p;const seule=()=>{if(app){l.push(app);app=null}},finit=(t,b)=>{seule();if(sous){err.push("ligature non fermée");sous=0}for(const o of nol)if(o.k==="nolet"&&!o.lig&&!o.sous&&!(l.slice(l.indexOf(o)).filter(e=>son(e)&&e.p===o.p).some(e=>e.c===(o.fin??o.c))))err.push("fin de n-olet sans note");nol=[];for(const q of[...devant]){if(q.ici&&(q.cont||q.fin===127)){delete ouv[q.t+q.n+"p"+q.p];l.push({k:"ferme",t:q.t,n:q.n,...(q.cont?{suite:true}:{}),p:q.p,...(q.cont?{}:{h:q.h2??null})})}else err.push("liaison sans note à sa colonne : "+q.t+q.n+"p"+q.p)}devant=[];if(Object.keys(ouv).length||att.length)err.push("paire non fermée à la barre : "+Object.keys(ouv));ouv={};att=[];for(const k of suitesE)if(!l.slice(l.findLastIndex(finMesure)+1).some(e=>e.k==="et"&&e.suite&&cle(e)===k))err.push("étendue : suite absente");suitesE=contE;contE=[];const s=[];for(let j=l.length-1;j>=0&&!finMesure(l[j]);j--)if(l[j].k==="ferme"&&l[j].suite)s.push(l[j].t+l[j].n+"p"+l[j].p);avant=s;cour=1;maxi=0;por=1;vois={};derP=0;if(t!=="vide")nMes++;const e={k:"barre",t,p:1,...b};if(e.fin){contexte=false;if(s.length)err.push("continuation à la fin")}e.suiv=nMes;l.push(e)};
 let fini=false;const longue=()=>{let m=1;for(let j=l.length-1;j>=0&&!finMesure(l[j]);j--)m=Math.max(m,l[j].multi||1);return m},numero=()=>{if(p(i)!==0x10D126)return 0;i++;let n="";while(chiffre(p(i)))n+=c[i++];if(!n||p(i++)!==0x10D127)err.push("numéro de mesure mal fermé");return+n};
 const saute=()=>{if(p(i)===0x2028){i++;l.at(-1).saut=true}};
 while(i<c.length){const x=p(i),deb=i;
  if(!contexte&&(x===0x200D||x===0x200B||x>=0xF0000)&&![0x10D110,0x10D112,0x10D114,0x10D116].includes(x))err.push("caractère privé ou ZWJ hors portée, en "+i);
  if(x===0x10D114||x===0x10D116){i++;const e={t:x===0x10D114?"V":"W",p:1,x:"",i:0};if(estPor(p(i)))e.p=p(i++)-0x10D080;while(i<c.length&&p(i)!==x+1)e.x+=c[i++].replace(/[\n\r\u2028\u2029]/," ");if(p(i++)!==x+1)err.push("paroles non fermées");if(contexte||grs.length)err.push("paroles ailleurs qu'en tête");pa.push(e);continue}
  if(contexte&&[0x10D142,0x10D118,0x10D143,0x10D146].includes(x)){i++;const q=l.at(-1),W=x===0x10D146||x===0x10D143&&!VERS.some(e=>e.t==="V"&&e.p===q?.p);if(q?.k!=="note"){err.push("syllabe sans note, en "+deb);continue}const L=W?q.acc??=[]:q.syl??=[],v=VERS.filter(e=>e.t===(W?"W":"V")&&e.p===q.p)[L.length];
   if(x===0x10D143){L.push({m:true});continue}let t="",a=v?.i,pre="",brut=null;if(x===0x10D118){while(i<c.length&&p(i)!==0x10D119)t+=c[i++];if(p(i++)!==0x10D119||!t)err.push("syllabe imposée mal fermée")}if(!v){err.push("syllabe sans paroles");continue}
   if(t){a=v.x.replaceAll(NB," ").indexOf(t.replaceAll(SYN," ").replaceAll(NB," "),v.i);if(a<0){err.push("syllabe introuvable : "+t);continue}pre=v.x.slice(v.i,a).trim();v.i=a+[...t].join("").length-(t.split(SYN).length-1);{const B=[...v.x.slice(a,v.i)];brut=[...t].map((x,j)=>x===SYN?x:B[j]).join("")}}else{while(v.x[a]===" ")a++;let f=v.x.indexOf(" ",a);if(f<0)f=v.x.length;t=v.x.slice(a,f);v.i=f;if(!t){err.push("plus de syllabes appelées que de mots");continue}}
   L.push({t,...(brut!=null?{imp:true}:{}),...(brut!=null&&brut!==t?{brut}:{}),...(pre?{pre}:{}),...(v.i<v.x.length&&v.x[v.i]!==" "&&!t.endsWith("-")?{suite:true}:{})});continue}
  if(x===0x10D112){i++;const e={k:"groupe",nom:""};if(!estPor(p(i)))err.push("groupe sans portée du haut");else e.a=p(i++)-0x10D080;while(i<c.length&&p(i)!==0x10D113&&p(i)!==0x10D149&&![0x1D114,0x1D115,0x10D180,0x10D181].includes(p(i)))e.nom+=c[i++];if(p(i)!==0x10D113&&p(i)!==0x10D149)e.sym=p(i++);if(p(i)===0x10D149){e.com=true;i++}if(p(i++)!==0x10D113)err.push("groupe non fermé");e.b=estPor(p(i))?p(i++)-0x10D080:e.a;
   if(e.b<e.a)err.push("groupe à l'envers");for(const g of grs)if(g.a<e.a&&e.a<=g.b&&g.b<e.b||e.a<g.a&&g.a<=e.b&&e.b<g.b)err.push("groupes croisés");if(!contexte)grs.push(e);else{e.suite=true;if(e.b>nb)err.push("groupe vers une portée absente")}l.push(e);continue}
  if(x===0x10D110){i++;const e={k:"ctx",decl:true,arm:[],p:1};if(!contexte){contexte=true;debutSys=true;VERS=pa;pa=[];cour=por=1;maxi=0;nMes=1;nb=0;D={}}if(estPor(p(i)))e.p=p(i++)-0x10D080;if(N[p(i)]!=null)e.portee=+N[p(i++)];else err.push("dessin de portée absent");
   if(debutSys){if(e.p!==nb+1)err.push("portées en désordre");nb=e.p}else{if(e.p>nb)err.push("portée ajoutée en cours de partition");e.suite=true}
   if(K[p(i)]){e.cle=K[p(i++)];e.ch=haut()}while(A[p(i)]!=null){const a=+A[p(i++)];e.arm.push({a,h:haut(true)})}if(p(i)===0x10D147){i++;e.vn=true}if(p(i++)!==0x10D111)err.push("contexte non fermé");if(estPor(p(i)))err.push("portée écrite avant l'élément, en "+i);D[e.p]=e;l.push(e);continue}
  if(contexte&&debutSys){debutSys=false;for(const g of grs)if(g.b>nb)err.push("groupe vers une portée absente");grs=[];for(const v of VERS)if(v.p>nb)err.push("paroles vers une portée absente")}
  if(contexte&&K[x]&&K[x]!=="T"){i++;const e=place({k:"cle",cle:K[x]});e.ch=haut();l.push(e);continue}
  if(x===0x1D134||x===0x1D135){i++;l.push(place({k:"temps",signe:x}));continue}
  if(chiffre(x)&&/^[\d+]+\u2044/.test(c.slice(i,i+14).join(""))){let a="",b="";while(chiffre(p(i))||p(i)===43)a+=c[i++];i++;while(chiffre(p(i)))b+=c[i++];if(contexte&&!b)err.push("bas du chiffrage absent");l.push(place({k:"temps",a,b}));continue}
  if(contexte&&chiffre(x)&&D[por]?.portee===6||contexte&&chiffre(x)&&nb>1){const e={k:"note",pt:0,notes:[]};for(;;){let f="";while(chiffre(p(i)))f+=c[i++];if(!e.notes.length)place(e);const h=haut(true);if(D[por]?.portee!==6)err.push("chiffre hors d'une tablature");else if(h!=null&&!CORDES.includes(h))err.push("corde inconnue");e.notes.push({h,f});if(p(i)===0x200D&&chiffre(p(i+1)))i++;else break}if(diag){e.diag=diag;diag=null}pose(e);continue}
  if(S[x]&&(contexte||x!==0x1D13A)){i++;const e=place({k:"sil",d:+S[x],pt:pts()});e.h=haut();l.push(e);continue}
  if(contexte&&x===0x10D11A){i++;const e={k:"et",s:[],p:por,n:num()};if(p(i)===0x10D141){e.suite=true;i++}if(estPor(p(i))){e.p=p(i++)-0x10D080;e.P=true}e.deb=estCol(p(i))?p(i++)-0x10D000:e.P?1:cour;e.h=haut();if(p(i)===0x10D100||p(i)===0x10D101)e.pos=p(i++)===0x10D100?1:-1;while(i<c.length&&p(i)!==0x10D11B&&p(i)!==0x10D141)e.s.push(p(i++));if(p(i)===0x10D141){e.cont=true;i++}if(p(i++)!==0x10D11B||!e.s.length)err.push("étendue mal fermée");if(estPor(p(i)))e.p2=p(i++)-0x10D080;e.fin=estCol(p(i))?p(i++)-0x10D000:e.deb;e.h2=haut();if(ARP.includes(e.s[0]))arps.push(e);else{l.push(e);if(!(e.deb===0&&e.fin===127)&&!(e.deb===0&&e.cont))nol.push(e);if(e.suite&&!suitesE.includes(cle(e)))err.push("étendue : suite sans début");if(e.cont)contE.push(cle(e))}continue}
  if(contexte&&(x===0x10D122||x===0x1D194||x===0x1D195)){i++;const e={k:"app",ns:[],barree:x===0x1D194,c:undefined};let P0=null,al=[],joint=false;const lieu=()=>{if(estPor(p(i)))P0=p(i++)-0x10D080;if(estCol(p(i)))e.c=p(i++)-0x10D000;return haut(true)};if(x!==0x10D122)e.ns.push({d:8,h:lieu()});else{while(i<c.length&&p(i)!==0x10D123){const y=p(i);if(y===0x200D)joint=true;if(EVE.includes(y))e.ev??=SENS.includes(p(i+1))?p(++i):true;if(y===0x1D173||y===0x1D174||y===0x200D||EVE.includes(y)){i++;continue}if(A[y]!=null){i++;al.push({a:+A[y],h:lieu()});continue}const d=duree();if(!d){err.push("petite note inattendue");break}if(p(i)===0x10D108||p(i)===0x10D109)i++;const n={d,h:lieu(),...(joint?{ac:true}:{})},q=al.find(a=>a.h===n.h);if(q){n.alt=q.a;al.splice(al.indexOf(q),1)}joint=false;e.ns.push(n)}if(p(i++)!==0x10D123||!e.ns.length||al.length)err.push("petites notes mal fermées")}
   e.p=P0??por;e.c??=P0?1:cour;if(l.at(-1)?.k==="arm"&&x!==0x10D122&&l.at(-1).h===e.ns[0].h&&l.at(-1).c===e.c)e.ns[0].alt=l.pop().a;seule();app=e;continue}
  if(contexte&&x===0x10D124){i++;let t="";while(i<c.length&&p(i)!==0x10D125)t+=c[i++];if(p(i++)!==0x10D125)err.push("diagramme mal fermé");const z=[...t],D={b:null,n:1,f:Array(6).fill(null)},cp=q=>z[q]?.codePointAt(0),haute=q=>(0x10D0E1-cp(q))/2;let q=1,col=1,num="";if(cp(0)!==0x1D11C)err.push("diagramme sans manche");if(cp(q)===0x10D182)q++;else{while(chiffre(cp(q)))num+=z[q++];if(cp(q)===0x10D000)q++;if(!num||haute(q)!==1)err.push("diagramme sans sillet ni case");q++;D.n=+num}
   while(q<z.length){if(cp(q)===0x10D11A){D.b=[cp(q+1)-0x10D000,0,haute(q+2)+D.n-1];if(cp(q+3)!==0x10D183||cp(q+4)!==0x10D11B)err.push("barré mal écrit");D.b[1]=cp(q+5)-0x10D000;q+=6;if(estH(cp(q)))q++;continue}const g=z[q++];if(estCol(cp(q)))col=cp(q++)-0x10D000;const v=g==="\u00d7"?"x":g==="\u26aa"?0:g==="\u26ab"?haute(q)+D.n-1:null;if(v===null||D.f[col-1]!==null)err.push("diagramme : signe inattendu");q++;D.f[col-1]=v;col++}
   if(D.b)for(let k=D.b[0];k<=D.b[1];k++)D.f[k-1]??=D.b[2];if(D.f.length!==6||D.f.includes(null))err.push("diagramme : six cordes");diag=D;continue}
  // Ligature dans une ligature : le sous-groupe ne change ni les notes ni leur durée, on garde la grande ; e.gr dit à quels sous-groupes une note appartient. La fin ferme la dernière ouverte.
  if(contexte&&x===0x1D173&&(ouv.B||att.some(o=>o.t==="B"))){i++;sous++;sg.push(++nsg);continue}
  if(contexte&&x===0x1D174&&sous){i++;sous--;sg.pop();const q=l.findLast(e=>e.k==="nolet");if(q?.sous&&q.c==null)q.c=l.findLast(e=>son(e)&&e.p===q.p)?.c??q.deb;continue}
  if(P[x]&&contexte){const[t,o]=P[x],ev=!!PF[x];i++;const n=num();if(o){const e={k:"ouvre",t,n,p:por,...(ev?{ev}:{})};if(p(i)===0x10D141){e.suite=true;i++}if(ev&&SENS.includes(p(i)))e.ev=p(i++);if(t!=="B"){const q=estPor(p(i))?p(i++)-0x10D080:null;att.lieu??=new Map();const col=estCol(p(i))?p(i++)-0x10D000:null;e.h=haut();att.lieu.set(e,{p:q??por,deb:col??(q!=null?1:cour)})}l.push(e);att.push(e)}
   else if(couche(t,n,false));
   else{const k=cles(t,n);if(!ouv[k])err.push("fin sans début "+k);else if(l.slice(ouv[k].i).filter(e=>e.k==="note").reduce((a,e)=>a+1+(e.petites?.ns.length||0),0)<(ouv[k].suite?1:2))err.push("paire trop courte "+k);delete ouv[k];const f={k:"ferme",t,n,p:por,...(ev?{ev}:{})};if(t!=="B"){if(estCol(p(i)))i++;f.h=haut()}l.push(f)}continue}
  if(x===0x10D141){i++;const q=P[p(i)];if(!q||q[1])err.push("continuation mal placée");else{i++;const n=num();if(couche(q[0],n,true))continue;const k=cles(q[0],n);if(!ouv[k])err.push("fin sans début "+k);delete ouv[k];l.push({k:"ferme",t:q[0],n,suite:true,p:por})}continue}
  if(contexte&&x===0x10D126){const n=numero();nMes=n;l.push({k:"num",n});continue}
  if((x===0x200B||x===0x200C)&&contexte){i++;const m=longue();finit("vide",x===0x200C?{insec:true}:{});saute();const n=numero();if(n){l.at(-1).auto=n===nMes+m;nMes=n;l.at(-1).suiv=n;l.at(-1).num=n}continue}
  if(contexte&&(x===0x10D120||x===0x10D12A&&!(p(i+2)===0x10D12B&&p(i+3)===0x200D))){i++;const e={k:"dir",dg:x===0x10D12A,p:por,c:cour-1,t:""},petite=!!app;if(estPor(p(i))){e.p=p(i++)-0x10D080;e.lib=true}if(estCol(p(i)))e.c=p(i++)-0x10D000;else if(petite)e.app=true;else if(cour===1)err.push("direction sans note ni colonne");if(!e.c)delete e.lib;if(estH(p(i))){e.h=haut();e.pos=e.h<0?-1:1}if(p(i)===0x10D100||p(i)===0x10D101)e.pos=p(i++)===0x10D100?1:-1;
   while(i<c.length&&p(i)!==x+1)e.t+=c[i++];if(p(i++)!==x+1||!e.t)err.push("direction vide ou non fermée");const q=l.at(-1);if(q?.k==="sil"&&q.multi===0&&/^\d+$/.test(e.t))q.multi=+e.t;else l.push(e);continue}
  if(contexte&&(x===0x10D11C||x===0x10D11E)){i++;const e={k:"nolet",lig:x===0x10D11E,n:""};if(e.lig&&sous&&p(i-2)===0x1D173){e.lig=false;e.sous=true;e.p=por;e.deb=cour}if(e.lig&&!(l.at(-1)?.k==="ouvre"&&l.at(-1).t==="B"))err.push("n-olet sans ligature");if(!e.lig&&!e.sous){e.p=por;if(estPor(p(i))){e.p=p(i++)-0x10D080;e.P=true}if(estCol(p(i)))e.deb=p(i++)-0x10D000;else e.deb=e.P?1:cour}if(p(i)===0x10D100||p(i)===0x10D101)e.pos=p(i++)===0x10D100?1:-1;while(chiffre(p(i)))e.n+=c[i++];if(p(i++)!==x+1||!e.n)err.push("n-olet mal fermé");if(!e.lig&&!e.sous){if(estCol(p(i)))e.c=p(i++)-0x10D000;else err.push("n-olet sans colonne de fin")}l.push(e);nol.push(e);continue}
  if(contexte&&x===0x1D129){i++;const e=place({k:"sil",d:1,pt:0,multi:0});e.h=haut();l.push(e);continue}
  if(B[x]){i++;if(!contexte){l.push({k:"txt",c:c[deb]});continue}if(B[x]!=="debut"&&(p(i)===0x200B||p(i)===0x200C||p(i)===0x10D140)){const insec=p(i)===0x200C,fin=p(i++)===0x10D140;if(fin)fini=true;const m=longue();finit(B[x],fin?{fin}:insec?{insec}:{});if(!fin)saute();const n=fin?0:numero();if(m>1&&!fin&&!n)err.push("numéro absent après des mesures de silence");if(n){l.at(-1).auto=m>1&&n===nMes+m-1;nMes=n;l.at(-1).suiv=n;l.at(-1).num=n}continue}const e=place({k:"barre",t:B[x]});if(B[x]==="reprise"||B[x]==="drep")e.milieu=true;else if(B[x]!=="debut")err.push("barre sans fin de mesure");l.push(e);continue}
  if(A[x]!=null){if(!contexte){i++;l.push({k:"alt",a:+A[x]});continue}{/* altération d'une note, ou d'une nouvelle armure ? Celle d'une note en partage la colonne. */let j=i,ca=null,pa=por,arme=false;let scinde=false;while(A[p(j)]!=null){let k=j+1,P1=null,c1=null;if(estPor(p(k))){P1=p(k++)-0x10D080;c1=1}if(estCol(p(k)))c1=p(k++)-0x10D000;if(j>i&&(c1!=null&&c1!==ca||P1!=null&&P1!==pa)){scinde=true;break}if(P1!=null)pa=P1;if(c1!=null)ca=c1;if(estH(p(k)))k++;j=k}if(p(j)===0x10D12A)j+=4;let q=j;while(q<c.length&&!estPor(p(q))&&!estCol(p(q))&&!estH(p(q)))q++;const P2=estPor(p(q))?p(q++)-0x10D080:null,cn=estCol(p(q))?p(q)-0x10D000:P2?1:ca??cour;const noteApres=NE.has(p(j))||p(j)>=0x1D143&&p(j)<=0x1D164||p(j)>=0x1D267&&p(j)<=0x1D269||p(j)===0x1D1B7;arme=ca!=null&&(scinde||!noteApres||cn!==ca||(P2??pa)!==pa);altCol=arme}if(altCol){i++;const reprend=estPor(p(i)),e=place({k:"arm",a:+A[x]});e.h=haut(true);if(!reprend&&l.at(-1)?.k==="arm"&&l.at(-1).p===e.p&&e.c!==l.at(-1).c)err.push("altérations de l'armure sur plusieurs colonnes");l.push(e);continue}}
  // Toutes les altérations, chacune avec sa hauteur, puis les notes jointes par ZWJ.
  let ouvre=null,sansP=false;const e={k:"note",notes:[]},alt=[];while(contexte&&A[p(i)]!=null){const a=+A[p(i++)];let q=null;if(estPor(p(i))){q=p(i++)-0x10D080;if(alt.length)err.push("portée sur une altération qui n'ouvre rien");ouvre=q}if(estCol(p(i)))i++;alt.push({a,h:haut(true)})}
   if(alt.length&&ouvre==null)sansP=true;
  for(;;){if(contexte&&!e.notes.length&&NE.has(p(i))&&p(p(i+1)>=0x1D167&&p(i+1)<=0x1D169?i+2:i+1)!==0x1D165){/* suivie d'une hampe, c'est la tête carrée */e.neume=p(i++);e.pt=pts();place(e);e.notes.push({h:haut(true)});break}let dg=null,t=null;if(contexte&&p(i)===0x10D12A&&p(i+2)===0x10D12B&&p(i+3)===0x200D){dg=c[i+1];i+=4}let d;trm=0;if(contexte&&TETE_DE[p(i)]){let v;[t,v]=TETE_DE[p(i++)];trem();if(p(i)===0x1D165){i++;const f=p(i);d=v<4?2:f>=0x1D16E&&f<=0x1D172?(i++,8<<(f-0x1D16E)):4}else{d=1;if(v>2)err.push("tête noire sans hampe")}}else d=duree();if(!d){if(contexte)err.push("caractère inattendu "+(p(i)>0?p(i).toString(16):"")+" en "+i);else l.push({k:"txt",c:c[i]});i++;break}
   if(e.d&&e.d!==d)err.push("durées différentes dans l'accord");if(trm&&contexte){if(e.notes.length)err.push("trémolo ailleurs qu'à la première note");e.trem=trm}e.d=d;while(p(i)>=0x1D17B&&p(i)<=0x1D182)(e.art??=[]).push(p(i++));e.pt=pts();if(p(i)===0x10D108||p(i)===0x10D109)e.hampe=p(i++)===0x10D108?1:-1;if(!e.notes.length)place(e);e.notes.push({h:haut(true),...(dg!=null?{dg}:{}),...(t?{t}:{})});if(contexte&&p(i)===0x200D)i++;else break}
  if(e.notes.length&&contexte){if(sg.length)e.gr=[...sg];if(diag){e.diag=diag;diag=null}if(app){if(app.p===e.p&&app.c===e.c){e.petites=app;app=null}else seule()}}
  if(e.notes.length){if(sansP&&e.P||ouvre!=null&&(!e.P||e.p!==ouvre))err.push("la portée s'écrit sur l'altération et se répète sur sa note");for(const a of alt){const n=e.notes.find(n=>n.h===a.h&&n.alt==null);if(n)n.alt=a.a;else err.push("altération sans note à sa hauteur")}contexte?pose(e):l.push(e);if(trm&&!contexte)l.push({k:"txt",c:C(0x1D166+trm)})}
  if(i===deb)i++}
 if(diag)err.push("diagramme sans note");if(app)l.push(app);return{l,err,fin:fini}}
root.Cmn={refait,releve,sensDe,lit,texte,range,transpose,dec,USUEL,barreDe,cases,ratio,valeur,surLig,decl,saut,son,sonne,finMesure,ARM,ARP,BLANC,OCT,OCTAVE,LIGNE,NEUMES,SUITE_NEUME,SYN,NB,ALT,SIL,CLE,DUR,LIGNES};
})(typeof module!=="undefined"?module.exports:globalThis);
