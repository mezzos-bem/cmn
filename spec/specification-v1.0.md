# Notation musicale : spécification complète v1.0

29 décembre 2026, complétée le 30 décembre 2026

Ces règles complètent la [v0.5 figée](specification-v0.5.md) sans changer un seul de ses codes. Deux points élargissent sa syntaxe : la liaison d’une portée à l’autre et la courbe à plusieurs points. Les choix nouveaux sont réunis dans la dernière section.

## La règle à retenir d’abord

**L’élément d’abord, sa place ensuite.** La portée, la colonne et la hauteur s’écrivent après la note, la clé ou le signe qu’elles placent, comme un accent se tape après sa lettre. Écrire « portée 2 » avant les notes du bas est donc une erreur : elle s’accroche à ce qui précède.

| Écriture des exemples | Sens |
| --- | --- |
| P2 | portée 2 |
| C4 | colonne 4 (C0 : début de mesure, Cfin : fin de mesure) |
| H+3 | hauteur +3 ; H0 est la ligne du milieu |
| ‹accolade› | un caractère, nommé comme dans la table des codes |
| « texte » | du texte ordinaire |

Les espaces et les retours à la ligne des exemples servent seulement à les lire : on ne les tape pas.

Après une note, l’ordre reste : point et articulations, hampe, portée, colonne, hauteur.

## Systèmes

Un système se déclare une seule fois, au début de la partition : d’abord les paroles et les accords chiffrés, puis les groupes, puis chaque portée de haut en bas. Il est redessiné automatiquement à chaque ligne.

### Piano

```
‹début groupe› P1 ‹accolade› ‹barres communes› ‹fin groupe› P2
‹début portée› P1 ‹5 lignes› ‹sol› ‹fin portée›
‹début portée› P2 ‹5 lignes› ‹fa› ‹fin portée›
4/4 C1 ‹noire› H−6 ‹noire› H−6 ‹noire› H−6 ‹noire› H−5
4/4 P2 C1 ‹blanche› H−1 ‹accord› ‹blanche› H+1 ‹accord› ‹blanche› H+3 ‹blanche› C4 H−1
‹barre› ‹fin de mesure›
‹ronde› H−4
‹ronde› P2 H−1
‹barre finale› ‹fin de partition›
```

Le Nocturne utilise exactement ce préambule.

### Portées

- Une portée contient, dans l’ordre : son dessin (nombre de lignes), sa clé, son armure.
- Son numéro suit ‹début portée›. Rien ne suit ‹fin portée›.
- Les portées sont numérotées de haut en bas à partir de 1, sans trou.
- Toute portée utilisée doit être déclarée.
- La clé et l’armure du contexte ne comptent pas dans les colonnes de la mesure.

### Groupes

- La portée du haut suit ‹début groupe›, celle du bas suit ‹fin groupe›. Sans portée du bas, le groupe tient sur une seule portée.
- Un groupe contient, dans l’ordre : un nom, un symbole (accolade, crochet, crochet carré ou trait), puis ‹barres communes›. Chaque élément est facultatif.
- Le nom d’un instrument à une seule portée est un groupe d’une portée, sans symbole.
- ‹barres communes› prolonge les barres entre les portées du groupe. Sans lui, chaque portée a sa propre barre.
- Deux groupes sont séparés ou emboîtés, jamais croisés.
- Les groupes se dessinent de gauche à droite, dans l’ordre où ils sont écrits.
- Le trait vertical à gauche du système est automatique dès deux portées.

### Chœur et piano

Le chœur a un crochet mais pas de barres communes, pour laisser passer les paroles.

```
‹début groupe› P1 «Soprano» ‹fin groupe›
‹début groupe› P2 «Alto» ‹fin groupe›
‹début groupe› P3 «Ténor» ‹fin groupe›
‹début groupe› P4 «Basse» ‹fin groupe›
‹début groupe› P1 ‹crochet› ‹fin groupe› P4
‹début groupe› P5 «Piano» ‹accolade› ‹barres communes› ‹fin groupe› P6
‹début portée› P1 ‹5 lignes› ‹sol› ‹fin portée›
‹début portée› P2 ‹5 lignes› ‹sol› ‹fin portée›
‹début portée› P3 ‹5 lignes› ‹sol 8va bassa› ‹fin portée›
‹début portée› P4 ‹5 lignes› ‹fa› ‹fin portée›
‹début portée› P5 ‹5 lignes› ‹sol› ‹fin portée›
‹début portée› P6 ‹5 lignes› ‹fa› ‹fin portée›
```

### Quatuor : une accolade à gauche du crochet

L’accolade des violons est écrite avant le crochet : elle est donc plus à gauche, comme dans l’orchestre de la proposition de 2020.

```
‹début groupe› P1 ‹accolade› ‹fin groupe› P2
‹début groupe› P1 ‹crochet› ‹barres communes› ‹fin groupe› P4
```

### Changer le système en cours de partition

Redéclarer un groupe ou une portée remplace l’ancien. Rien ne s’affiche sur le moment : le changement apparaît à la ligne suivante. C’est ainsi qu’on passe au nom abrégé.

```
‹ronde› H0 ‹barre› ‹fin de mesure›
‹début groupe› P1 «Vc.» ‹fin groupe› ‹ronde› H+1
```

- Un groupe redéclaré vide disparaît.
- Une portée s’arrête quand on la redéclare avec ‹portée invisible›.
- Le nombre de portées ne change pas en cours de route. Une portée qui n’apparaît que plus tard est déclarée dès le début avec ‹portée invisible›.

## Plusieurs portées, plusieurs voix

### Plusieurs portées

- On écrit toute la portée 1 de la mesure, puis toute la portée 2, et ainsi de suite.
- P2 suit le premier élément de la portée 2 ; les suivants y restent.
- Changer de portée ramène à la colonne 1.
- Deux éléments de même colonne sont alignés d’une portée à l’autre. On écrit donc la colonne dès que les rythmes diffèrent.
- Le chiffrage s’écrit sur chaque portée.
- La barre de fin s’écrit une fois, sans portée : elle vaut pour toutes et se place à droite de tout. Avec une portée, elle ne vaut que pour celle-ci.

### Deux voix sur une portée

La deuxième voix répète le numéro de la portée sur son premier élément, ce qui ramène à la colonne 1. On écrit les hampes : vers le haut pour la voix du dessus, vers le bas pour l’autre.

```
4/4 ‹noire› ‹haut› H+1 ‹noire› ‹haut› H+2 ‹noire› ‹haut› H+3 ‹noire› ‹haut› H+2
‹blanche› ‹bas› P1 C2 H−4 ‹blanche› ‹bas› C4 H−5
```

Le C2 passe par-dessus le chiffrage, déjà écrit en colonne 1. Un silence de la deuxième voix reçoit une hauteur pour ne pas toucher la première :

```
‹blanche› ‹haut› H+1 ‹blanche› ‹haut› H+2
‹demi-pause› P1 H−5 ‹blanche› ‹bas› H−4
```

## Hampes, liaisons et places par défaut

### Sens des hampes

Sans indication, la hampe monte si la note est sous la ligne du milieu ; elle descend si la note est sur cette ligne ou au-dessus. Dans un accord, la majorité des notes décide ; à égalité, la hampe monte. ‹haut› et ‹bas› passent avant cette règle, comme en 2020.

### Côté d’une liaison

‹haut› ou ‹bas› après le début impose le côté de la courbe : ‹haut› au-dessus des notes, ‹bas› au-dessous. Ordre exact : début, numéro, continuation, côté, place. Sans côté écrit, le moteur choisit.

```
‹début liaison› ‹bas› ‹noire› H+1 ‹noire› H+2 ‹fin liaison›
```

### Liaison d’une portée à l’autre

Sur une seule portée, la liaison entoure ses notes. D’une portée à l’autre, elle s’écrit à part, avec la place complète de ses deux bouts, avant les notes :

```
‹début liaison› P2 C1 H−2 ‹fin liaison› P1 C2 H+3
‹soupir› ‹noire› H+3
‹noire› P2 C1 H−2
```

Cette forme vient de 2020 et sert déjà aux petites notes. Elle élargit la v0.5, qui gardait toute liaison sur une seule portée. Au-delà d’une barre, un morceau part de la portée où le précédent s’est arrêté :

```
‹début liaison› P1 C2 H−1 ‹continuation› ‹fin liaison›
‹blanche› H0 ‹blanche› H−1 ‹ronde› P2 H0 ‹barre› ‹fin de mesure›
‹début liaison› ‹continuation› P1 ‹fin liaison› P2 C1 H+3
‹ronde› H+1 ‹blanche› P2 H+3 ‹blanche› H+2
```

### Phrasé et courbes à plusieurs points

‹début phrasé› et ‹fin phrasé› suivent les mêmes règles que la liaison : autour des notes, ou à part d’une portée à l’autre.

Une courbe peut passer par plus de deux points. On l’écrit alors en morceaux, chacun à part avec la place complète de ses deux bouts, joints par ‹ZWJ› (U+200D, le même caractère que ‹accord›) :

```
‹début phrasé› ‹haut› P1 C1 H−2 ‹fin phrasé› P1 C4 H+5
‹ZWJ› ‹début phrasé› ‹bas› P1 C4 H+5 ‹fin phrasé› P2 C7 H0
```

- Les morceaux joints forment une seule courbe lisse. Sans ‹ZWJ›, ce sont deux courbes.
- Un morceau commence exactement là où le précédent finit : même portée, même colonne, même hauteur, même numéro.
- Chaque morceau a son côté. Si le côté change, la courbe se retourne au point commun.
- Les deux extrémités sont des notes. Un point commun peut être ailleurs, à une colonne utilisée dans la mesure.
- Au-delà d’une barre, le dernier morceau de la mesure porte ‹continuation›, et le premier de la suivante aussi.
- Cela vaut aussi pour la liaison, pas pour la tenue.

### Signe sans hauteur

Un signe sans hauteur garde la place que son dessin lui donne sur la portée : clé, silence, chiffrage, barre. C’est la hauteur −3 par défaut de 2020. Une note et une altération écrivent toujours leur hauteur.

### Formes décomposées et combinants

Une forme décomposée se lit exactement comme sa forme précomposée. Un combinant n’avance jamais la colonne.

## Clés, armures, altérations

### Armure

Elle s’écrit dans le contexte de portée, après la clé, chaque altération avec sa hauteur. Ré majeur en clé de sol :

```
‹début portée› P1 ‹5 lignes› ‹sol› ‹♯› H+4 ‹♯› H+1 ‹fin portée›
```

### Changement de clé

La nouvelle clé s’écrit deux fois : dans la mesure, comme un élément qui prend une colonne, puis dans le contexte, pour les lignes suivantes.

```
‹blanche› P2 H0 ‹sol› C2 ‹blanche› C3 H−6
‹début portée› P2 ‹5 lignes› ‹sol› ‹fin portée›
```

- Une clé sans hauteur est à sa place habituelle. Une hauteur la déplace : clé d’ut H0 pour l’alto, H+2 pour le ténor.

### Changement d’armure

Même principe. Les altérations visibles partagent une colonne et se rangent de gauche à droite dans l’ordre d’écriture. L’élément suivant écrit donc sa colonne.

```
‹double barre› ‹fin de mesure›
‹début portée› P1 ‹5 lignes› ‹sol› ‹♯› H+4 ‹♯› H+1 ‹fin portée›
‹♮› C1 H0 ‹♯› C1 H+4 ‹♯› C1 H+1 ‹ronde› C2 H−5
```

### Altérations dans un accord

Toutes les altérations d’abord, chacune avec sa hauteur, puis les notes jointes par ‹accord›. La hauteur dit à quelle note chaque altération s’applique.

```
‹♯› H−3 ‹♭› H+2 ‹blanche› H−3 ‹accord› ‹blanche› H0 ‹accord› ‹blanche› H+2
```

Deux notes de même hauteur, fa dièse et fa : une altération va à la première note qui la suit à cette hauteur et qui n’en a pas encore. On écrit donc la note altérée en premier.

```
‹♯› H−3 ‹blanche› H−3 ‹accord› ‹blanche› H−3
```

Si l’altération ouvre une portée ou une voix, c’est elle, premier élément, qui porte le numéro de portée. Sa note peut le répéter, sans obligation : elle prend la place de son altération.

## Paroles

Le texte entier s’écrit au début de la partition, une paire par couplet, chaque note appelant ensuite sa syllabe. Il se tape comme un texte normal, un vers par ligne et sans couper les mots : il reste ainsi lisible et cherchable sans afficheur compatible.

```
‹début paroles› P1 «1. Au clair de la lune,» ‹retour› ‹fin paroles›
‹début paroles› P1 «2. Au clair de la lune,» ‹retour› ‹fin paroles›
‹début portée› P1 ‹5 lignes› ‹sol› ‹fin portée›
4/4 ‹noire› H−6 ‹début syllabe› «Au» ‹fin syllabe› ‹début syllabe› «Au» ‹fin syllabe›
‹noire› H−6 ‹syllabe› ‹syllabe› ‹noire› H−6 ‹syllabe› ‹syllabe› ‹noire› H−5 ‹syllabe› ‹syllabe›
‹barre› ‹fin de mesure›
‹blanche› H−4 ‹début syllabe› «lu» ‹fin syllabe› ‹début syllabe› «lu» ‹fin syllabe›
‹blanche› H−5 ‹syllabe› ‹syllabe›
```

- La portée suit ‹début paroles› ; sans numéro, c’est la portée 1.
- ‹syllabe› prend tout jusqu’à l’espace suivant, ponctuation comprise.
- ‹début syllabe›…‹fin syllabe› impose une syllabe, cherchée à partir de l’endroit où l’on est rendu. La suite du mot vient à l’appel suivant.
- Le tiret entre deux syllabes d’un mot est automatique, sauf si la syllabe finit déjà par un trait d’union.
- Le texte sauté (« 1. ») s’affiche à gauche de la syllabe.
- Une syllabe introuvable s’affiche telle quelle et l’on ne bouge pas dans le texte.
- Sur une même note, le premier appel est le couplet 1, le deuxième le couplet 2.
- Un appel suit sa note et n’avance pas la colonne.
- Deux mots sur une note : espace insécable, ou ‹synalèphe› pour dessiner la liaison.
- ‹mélisme› prolonge la syllabe sans consommer de texte. Il sert aussi à passer le tour d’un couplet.
- Entre ‹début paroles› et ‹fin paroles›, un retour à la ligne vaut une espace et ne ferme pas la partition. Si ‹fin paroles› manque, il la ferme, comme partout ailleurs.

```
‹début paroles› P1 «Gloria e amen» ‹fin paroles›
‹début portée› P1 ‹5 lignes› ‹sol› ‹fin portée›
‹noire› H0 ‹début syllabe› «Glo» ‹fin syllabe› ‹noire› H+1 ‹mélisme› ‹noire› H+2 ‹mélisme›
‹noire› H+1 ‹début syllabe› «ri» ‹fin syllabe› ‹barre› ‹fin de mesure›
‹blanche› H0 ‹début syllabe› «a» ‹synalèphe› «e» ‹fin syllabe› ‹blanche› H−1 ‹syllabe›
```

### Couplets numérotés

Un numéro désigne ce qu’il suit : une liaison, une étendue, un couplet ou une série d’accords chiffrés. Il permet de grouper les couplets voix par voix. Ici, les couplets 1 et 2 sont ceux du soprano, 3 et 4 ceux de l’alto, sur la même portée :

```
‹début paroles› ‹numéro 1› P1 «Gloire à toi» ‹fin paroles›
‹début paroles› ‹numéro 2› P1 «Paix sur nous» ‹fin paroles›
‹début paroles› ‹numéro 3› P1 «Gloire, gloire» ‹fin paroles›
‹début paroles› ‹numéro 4› P1 «Paix, paix» ‹fin paroles›
‹noire› ‹haut› H+2 ‹syllabe› ‹numéro 1› ‹syllabe› ‹numéro 2›
‹noire› ‹bas› P1 H−2 ‹syllabe› ‹numéro 3› ‹syllabe› ‹numéro 4›
```

- Le numéro suit aussi ‹mélisme›, ‹début syllabe› et ‹accord chiffré›.
- Sans numéro, l’ordre des appels décide, comme plus haut. Sur une même note, tous les appels sont numérotés, ou aucun.

## Accords chiffrés et diagrammes

Les accords chiffrés fonctionnent comme les paroles, au-dessus de la portée. ‹accord chiffré› prend le mot suivant.

```
‹début accords› P1 «C Am7 Dm G7» ‹fin accords›
‹début portée› P1 ‹5 lignes› ‹sol› ‹fin portée›
‹blanche› H−6 ‹accord chiffré› ‹blanche› H−1 ‹accord chiffré› ‹barre› ‹fin de mesure›
‹blanche› H−5 ‹accord chiffré› ‹blanche› H−2 ‹accord chiffré›
```

Un diagramme s’écrit avant l’accord ou la note qu’il accompagne. **La colonne y est la corde et la hauteur la case**, à l’inverse d’une portée de tablature. Les hauteurs vont de 0 (haut du manche) vers le négatif : H−1 est la première case, H−3 la deuxième, H−5 la troisième. Ré mineur :

```
‹début diagramme› ‹manche 6 cordes› ‹sillet›
‹×› ‹au-dessus› ‹×› ‹au-dessus› ‹rond vide› ‹au-dessus› ‹rond plein› H−3 ‹rond plein› H−5 ‹rond plein› H−1
‹fin diagramme› ‹ronde› H−5
```

**Barré :** une étendue, de sa première corde à la dernière. **Diagramme plus haut sur le manche :** pas de sillet, et le numéro de la première case dessinée, écrit colonne 0, à la hauteur de cette case ; les hauteurs se comptent toujours depuis le haut du dessin. Le numéro peut avoir deux chiffres. Si, barré en case 2, comme en 2020 :

```
‹début diagramme› ‹manche 6 cordes› 2 C0 H−1 ‹×› ‹au-dessus›
‹début étendue› C2 H−1 ‹barré› ‹fin étendue› C6
‹rond plein› C3 H−5 ‹rond plein› H−5 ‹rond plein› H−5
‹fin diagramme› ‹ronde› H0
```

## Directions et étendues

### Directions : ce qui se pose à un endroit

Tempo, nuance, texte, trille, point d’orgue, pédale. Une direction s’écrit après sa note, se place à la même colonne et n’avance pas. La position suit ‹début direction›.

```
‹début direction› C0 ‹au-dessus› «Allegro» ‹fin direction›
4/4 ‹noire› H−2 ‹début direction› ‹au-dessous› ‹piano› ‹fin direction›
‹début étendue› ‹au-dessous› ‹crescendo› ‹fin étendue› C5
‹noire› H−1 ‹noire› H0 ‹noire› H+1 ‹début direction› ‹au-dessous› ‹forte› ‹fin direction›
```

- Sans position, la direction se place au plus près de la note.
- Plusieurs directions du même côté s’empilent en s’éloignant de la portée.
- Un doigté suit la même règle, dans sa propre paire.
- Dans une direction, les espaces sont insécables.

```
‹blanche› H−3 ‹début direction› ‹au-dessus› ‹trille› ‹fin direction› ‹début doigté› ‹au-dessus› 2 ‹fin doigté›
‹blanche› H0 ‹début direction› ‹au-dessus› ‹point d’orgue› ‹fin direction›
```

**Main gauche de guitare** (0 à 4), à gauche de la note, comme en 2020 : le doigté s’écrit avant sa note et s’y joint par ‹accord›, sans position. Il prend la hauteur de cette note et ne forme pas d’accord avec la note précédente.

```
‹début doigté› 2 ‹fin doigté› ‹accord› ‹noire› H−3
```

Dans un accord, chaque note a le sien. Les doigtés de piano et de main droite (p, i, m, a) s’écrivent après l’accord entier, au-dessus :

```
‹début doigté› 3 ‹fin doigté› ‹accord› ‹noire› H−1 ‹accord›
‹début doigté› 1 ‹fin doigté› ‹accord› ‹noire› H+1
‹début doigté› ‹au-dessus› «m» ‹fin doigté›
```

#### Indication toujours en vigueur

Pédale, « pizz. », « con sord. »… Une indication qui dure au-delà de la barre se réécrit au début de chaque mesure où elle est encore en vigueur, avec ‹continuation› juste après ‹début direction› :

```
‹début direction› ‹continuation› P2 C0 ‹au-dessous› ‹pédale› ‹fin direction›
```

- Ordre exact : début, continuation, portée, colonne 0, position, texte. Toujours en colonne 0, jamais pour un doigté.
- Elle signifie « toujours en vigueur » et ne redonne pas l’indication : rien n’est rejoué ni repris.
- Elle cesse d’être écrite dès que l’indication prend fin : ‹fin de pédale›, nouvelle ‹pédale›, « arco » après « pizz. ». Si cette fin tombe au tout début d’une mesure, cette mesure n’a pas de rappel.
- Rien ne s’écrit à la fin de la mesure précédente. Un texte sans rappel reste valide : il ne sera simplement pas rappelé.
- Le contexte ne la contient pas : clé, armure, noms et numéros affichés y restent seuls.
- Octaviation, soufflet, trille prolongé et liaison ont déjà leurs morceaux par mesure.

*Recommandation aux logiciels :* dessiner le rappel seulement si la mesure commence une ligne. Les parenthèses, comme dans « (Ped.) », sont un choix du logiciel et ne s’écrivent jamais dans le texte. La clé et l’armure n’en prennent jamais.

### Étendues : ce qui s’étire

L’étendue s’écrit avant les notes qu’elle couvre. Le départ suit ‹début étendue›, l’arrivée suit ‹fin étendue›. Le dernier symbole contenu est celui qui s’étire ; ceux qui le précèdent restent fixes.

- Sans place écrite, elle part de l’endroit où l’on est rendu : même portée, colonne suivante. Si elle ouvre une portée ou une voix, la portée s’écrit donc juste après ‹début étendue›, et la première note la répète.
- À l’arrivée, une portée, une colonne ou une hauteur absente est celle du départ.
- Au-delà de la barre : ‹continuation›, comme dans la v0.5.

Trille prolongé :

```
‹début étendue› ‹au-dessus› ‹trille› ‹ondulation› ‹fin étendue› C2 ‹blanche› H0 ‹blanche› H+1
```

Octavia :

```
‹début étendue› ‹au-dessus› ‹8va› ‹pointillée› ‹fin de ligne› ‹fin étendue› C4
‹noire› H+1 ‹noire› H+2 ‹noire› H+3 ‹noire› H+4
```

Les notes sous une octavia gardent leur hauteur écrite sur la portée.

Arpège, vertical, ici sur les deux portées du piano :

```
‹début étendue› H+2 ‹arpège› ‹fin étendue› P2 H−4
‹ronde› H−2 ‹accord› ‹ronde› H+2 ‹ronde› P2 H−4 ‹accord› ‹ronde› H0
```

L’étendue va de la note la plus haute à la plus basse. Le sens de l’arpège vient du signe, pas de l’ordre des hauteurs.

## N-olets et petites notes

N-olet à crochet : avant ses notes, avec la colonne de la dernière.

```
‹début n-olet› ‹au-dessus› 3 ‹fin n-olet› C3 ‹noire› H−2 ‹noire› H−1 ‹noire› H0
```

Quand il ouvre une portée ou une voix, sa place s’écrit juste après ‹début n-olet›, et la première note la répète. Après ‹fin n-olet›, la colonne suffit : la portée est celle du début.

```
‹début n-olet› P2 ‹au-dessous› 3 ‹fin n-olet› C3
‹noire› P2 H−2 ‹noire› H−1 ‹noire› H0
```

N-olet sur ligature : juste après ‹début ligature›, sans position.

```
‹début ligature› ‹début n-olet ligaturé› 3 ‹fin n-olet ligaturé›
‹croche› H−2 ‹croche› H−1 ‹croche› H0 ‹fin ligature›
```

Petites notes : avant la note principale, dans la même colonne, sans avancer. La liaison éventuelle s’écrit à part.

```
‹début appoggiature› ‹croche› ‹haut› C1 H+1 ‹fin appoggiature›
‹début liaison› C1 H+1 ‹fin liaison› C1 H0 ‹ronde› H0
```

La petite note toute faite d’Unicode suit la même règle :

```
‹petite note barrée› H+1 ‹ronde› H0
```

## Ligatures en éventail

L’éventail remplace la ligature quand la vitesse change dans le groupe. Son sens s’écrit juste après ‹début éventail› : ‹crescendo›, les barres s’écartent, on accélère ; ‹decrescendo›, elles se resserrent, on ralentit. Les notes gardent leur valeur, et chaque bout son nombre de barres : seul l’écart change.

```
‹début éventail› ‹decrescendo›
‹double› H−2 ‹double› H−1 ‹double› H0 ‹double› H+1 ‹fin éventail›
```

Sans sens écrit, le nombre de barres à chaque bout est celui des crochets de la première et de la dernière note. L’écart exact entre les barres revient à la police ou au moteur.

Le sens écrit ne peut pas contredire les crochets : ‹crescendo› avec moins de barres à la fin qu’au début, ou ‹decrescendo› avec plus, est une erreur. Le même nombre aux deux bouts est permis.

## Autres écritures

### Brève et longue

Elles s’écrivent comme une note, avec leur hauteur : `‹brève› H−1`, `‹longue› H0`.

### Têtes de note et percussion

Une tête particulière s’écrit seule, suivie de sa hampe puis de son crochet s’il y en a un. Tout cela forme une seule note, donc une colonne.

```
‹début portée› P1 ‹1 ligne› ‹percussion› ‹fin portée›
‹tête x› ‹hampe seule› H0 ‹tête x› ‹hampe seule› ‹crochet de croche› H0
```

### Tête invisible et trémolo entre deux notes

‹tête invisible› a une colonne, une hauteur et des crochets, mais ni tête ni hampe. Ses crochets donnent le nombre de barres, comme en 2020. Un trémolo de trois barres entre deux blanches :

```
‹blanche› H−3
‹début ligature› ‹tête invisible› ‹crochet de triple croche› H0
‹tête invisible› ‹crochet de triple croche› H+1 ‹fin ligature›
‹blanche› H+1
```

Entre deux groupes de triples croches, une tête invisible à deux crochets ne laisse passer que deux barres. Elle ne compte pas dans la durée.

### Tablature

**La hauteur y est la corde et le chiffre la case**, à l’inverse d’un diagramme d’accord ; la colonne reste le temps. Sur six lignes, de la corde aiguë à la grave : H+5, H+3, H+1, H−1, H−3, H−5. Un numéro à deux chiffres compte pour une colonne.

```
‹début portée› P1 ‹6 lignes› ‹clé tab› ‹fin portée›
4/4 C1 3 H−5 2 H−3 0 H−1 ‹accord› 0 H+1 ‹accord› 12 H+5
```

Un chiffrage suivi d’un autre nombre, case ou second chiffrage, écrit toujours sa colonne. Sinon 4/4 puis 3 se lirait 4/43.

### Neumes

Quatre lignes : elles sont à H+3, H+1, H−1 et H−3. Un neume compte pour une colonne et porte la hauteur de sa première note. ‹carrée› est la tête carrée noire (U+1D147) sans hampe ; U+1D1D2 est le si carré, une altération.

```
‹début paroles› P1 «Kyrie» ‹fin paroles›
‹début portée› P1 ‹4 lignes› ‹ut grégorien› H+3 ‹fin portée›
‹carrée› H−1 ‹début syllabe› «Ky» ‹fin syllabe› ‹podatus› H0 ‹début syllabe› «ri» ‹fin syllabe› ‹clivis› H+1 ‹syllabe›
```

**Limite :** les neumes d’Unicode ont un dessin fixe. Rien ne dit l’intervalle entre leurs notes ; il faut des notes carrées séparées quand il compte.

## Barres, reprises, numéros

- Toute barre suivie de ‹fin de mesure› ferme la mesure. Sans ‹fin de mesure›, la mesure continue : c’est le cas d’une reprise au milieu d’une mesure.
- Un début de reprise en tête de mesure se place en C0 : les notes commencent ainsi en colonne 1 sur toutes les portées.
- Une volta est une étendue au-dessus de la portée, de C0 à Cfin.

Nouveau système imposé, facultatif : ‹saut de ligne› (le séparateur de ligne d’Unicode) juste après ‹fin de mesure›, et nulle part ailleurs dans la musique.

```
‹début reprise› C0 ‹ronde› H0 ‹barre› ‹fin de mesure›
‹début étendue› C0 ‹au-dessus› ‹volta 1› ‹fin étendue› Cfin ‹ronde› H+1 ‹fin reprise› ‹fin de mesure›
‹début étendue› C0 ‹au-dessus› ‹volta 2 ouverte› ‹fin étendue› Cfin ‹ronde› H+2
```

Mesure sans barre dessinée : ‹fin de mesure› seul. Comme rien ne ferme la mesure, le numéro n’avance pas ; si c’est une nouvelle mesure, on l’écrit.

```
‹ronde› H0 ‹fin de mesure› ‹début numéro› 2 ‹fin numéro› ‹ronde› H+1
```

Mesures de silence comptées : le nombre va dans une direction. La mesure suivante écrit son numéro, puisque huit mesures n’en occupent qu’une dans le texte.

```
‹ronde› H0 ‹barre› ‹fin de mesure›
‹mesures de silence› ‹début direction› ‹au-dessus› 8 ‹fin direction› ‹barre› ‹fin de mesure›
‹début numéro› 10 ‹fin numéro› ‹ronde› H0
```

Pour afficher le numéro en tête de chaque ligne, ‹afficher numéro› se met dans le contexte de portée :

```
‹début portée› P1 ‹5 lignes› ‹sol› ‹afficher numéro› ‹fin portée›
```

## Limites et sécurité

- Au plus 125 paires ouvertes en même temps, comme dans l’algorithme bidirectionnel d’Unicode. Une ouverture de plus est une erreur.
- Une paire de paroles jamais refermée s’arrête au premier retour à la ligne : elle n’avale pas la suite du document.
- La longueur d’un texte n’est pas limitée. Un moteur ne le copie donc jamais dans une zone de taille fixe ; il peut refuser un texte trop long, sans le tronquer en silence.

## Recommandations aux logiciels

Ces points concernent l’échange entre logiciels, pas l’encodage. Un texte reste valide si un logiciel ne les suit pas.

- À la copie d’un extrait, ajouter devant lui le contexte et le premier numéro de mesure, puis la fin.
- Au collage dans une partition de même contexte, retirer ce préfixe.
- Au clavier, taper la forme précomposée d’une note.

## Erreurs à refuser

Le contrôleur v1.0 refuse ces cas ; un clavier peut les empêcher.

| Erreur | Correction |
| --- | --- |
| Portée écrite juste après ‹fin portée›, avant la note | L’écrire après la note |
| Note sans hauteur | Toujours écrire la hauteur |
| Portée jouée mais non déclarée | La déclarer au début |
| Portée 2 déclarée avant la portée 1 | Déclarer de haut en bas |
| Portée ajoutée en cours de partition | La déclarer invisible dès le début |
| Groupe vers une portée absente, ou à l’envers | Portée du haut au début, portée du bas à la fin |
| Groupes croisés | Les séparer ou les emboîter |
| Symbole écrit après ‹barres communes› | Barres communes en dernier |
| Plus de syllabes appelées que de mots | Compléter le texte ou utiliser ‹mélisme› |
| Paire ouverte à la fin de la mesure | ‹continuation› |
| N-olet à crochet qui ne part pas de la place de sa première note | Écrire la place après ‹début n-olet› |
| Chiffrage collé au nombre suivant | Écrire la colonne du chiffrage |
| Courbe jointe ailleurs qu’au bout de la précédente | Répéter exactement le point commun |
| Éventail contraire à ses crochets | Changer le sens ou les crochets |
| Liaison entourant des notes de deux portées | L’écrire à part, avec la place de ses deux bouts |
| Appels numérotés et non numérotés sur une même note | Tout numéroter, ou rien |

**Cas indétectable :** après un silence, `‹soupir› P2 ‹ronde› H0` est valide, mais place le soupir sur la portée 2 et non la ronde.

## Choix de la v1.0

La v0.5 ne tranchait pas ces points. Aucun ne touche aux codes figés. Tous sont validés.

1. Une clé ou une armure qui change s’écrit deux fois : visible dans la mesure, puis dans le contexte.
2. Les altérations d’une nouvelle armure partagent une seule colonne.
3. Le nombre de portées est fixé au début ; une portée tardive est d’abord invisible.
4. Deux groupes ne se croisent jamais : portées 1 à 2 dans 1 à 4, oui ; portées 1 à 3 et 2 à 4, non.
5. Une barre sans numéro de portée vaut pour toutes les portées : au piano, on l’écrit une fois et non deux.
6. Les petites notes toutes faites n’avancent pas la colonne, comme les appoggiatures. Le contrôleur v0.5 les faisait avancer.
7. Sur une portée de tablature, la hauteur est la corde et le chiffre la case. Dans un diagramme d’accord, la colonne est la corde et la hauteur la case, comme en 2020.
8. Un neume porte la hauteur de sa première note.
9. Dans les paroles, le retour à la ligne est permis, comme en 2020, pour qu’elles se lisent naturellement sans afficheur.

**Ajout facultatif :** ‹saut de ligne› après une mesure impose un nouveau système. Le caractère existe déjà dans Unicode ; aucun nouveau code n’est créé.

La table v1.0 garde les 342 lignes de la v0.5 et nomme 147 caractères qui existent déjà dans Unicode, dont le seizième de soupir oublié.
