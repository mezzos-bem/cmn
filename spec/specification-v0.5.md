# Spécification de saisie musicale v0.5 (figée)

29 décembre 2026. Règles de base ; la suite est dans [specification-v1.0.md](specification-v1.0.md).

Un clavier de niveau 1 suffit pour écrire une mélodie sur une portée : il produit des caractères musicaux Unicode existants, plus 38 caractères privés (33 hauteurs, le contexte de portée, la continuation, le numéro 2 et la fin de partition).

## Choix

| Sujet | Règle | Pourquoi | État |
| --- | --- | --- | --- |
| Plage privée | Rangée par rôle, de 10D000 à 10D1FF | Le code se déduit du nombre : colonne 12 = 10D00C, hauteur 0 = 10D0E0. Évite SMuFL (E000–F8FF) et [Nerd Fonts](https://github.com/ryanoasis/nerd-fonts/wiki/Glyph-Sets-and-Code-Points) (F0001–F1AF0) | Validé |
| Hauteur | Absolue, toujours écrite | Une note se lit seule, sans calcul | Validé |
| Colonne et portée | Absolues si écrites ; sinon colonne suivante, même portée | On insère une note sans renuméroter la mesure | Validé |
| Compte des colonnes | Une grappe de graphèmes = une colonne, quel que soit le nombre de caractères | é vaut 1 en un ou deux caractères ; la croche aussi, en un ou trois | Validé |
| Altération | N’avance pas : elle partage la colonne de la note qui suit | Pas de retour en arrière à écrire | Validé |
| Croche et notes brèves | Le clavier tape le caractère court (1D160) ; le lecteur accepte aussi la forme décomposée | Une touche, un caractère | Validé |
| Fin de partition | Explicite : 10D140 ; en secours, la fin du paragraphe | Un oubli ne déborde pas sur le paragraphe suivant | Validé |
| Numéro de mesure | Réinséré par la copie ; sans numéro écrit, la mesure vaut la précédente + 1 | Un extrait peut garder ses numéros | Validé |
| Liaison vers une autre mesure | Un morceau par mesure, raccordé par la continuation 10D141 | Aucun compte ; chaque mesure se copie seule | Validé |
| Doigtés | Chiffres ou lettres ordinaires entre 10D12A et 10D12B | La paire porte le sens, donc la petite taille et la place | Validé |

## Syntaxe

### Une partition

Le niveau 1 suit toujours cet ordre :

1. Début de portée, portée 𝄚, clé, armure, fin de portée
2. Chiffrage : 𝄴, ou des chiffres autour de U+2044 (6⁄8)
3. Les mesures, chacune terminée par une barre puis U+200B
4. Barre finale, puis fin de partition 10D140

### Une note

L’ordre est fixe. Seules la note et sa hauteur sont obligatoires.

1. Altération, avec sa propre hauteur
2. Note
3. Articulations placées dessous (accent, staccato), puis point d’augmentation, puis signes placés dessus
4. Hampe forcée
5. Portée, colonne, hauteur

L’ordre du point 3 est celui de la normalisation Unicode : le texte ne change donc pas si un logiciel le normalise.

### Règles

- **Hauteur** : 0 est la ligne du milieu ; chaque ligne ou interligne compte pour 1. En clé de sol, do4 vaut −6 et si4 vaut 0.
- **Colonne** : c’est un alignement vertical, pas une durée. Notes, silences, chiffrages et barres avancent d’une colonne. Altérations, directions, appoggiatures et caractères de position n’avancent pas.
- **Portée** : changer de portée ramène à la colonne 1.
- **Accord** : U+200D entre les notes, chacune avec sa hauteur.
- **Fin de mesure** : U+200B ramène à la portée 1, colonne 1, et permet un retour à la ligne. U+200C fait la même remise à 1 sans permettre le retour.
- **Ligatures et liaisons** : on tape le début, les notes, puis la fin, toujours dans la même mesure et sur la même portée. Au-delà, voir Continuation.

### Compte des colonnes

On compte les grappes de graphèmes (définies par [l’annexe 29 d’Unicode](https://www.unicode.org/reports/tr29/)), pas les caractères. Hampe, crochets, point et articulations appartiennent déjà à la grappe de leur note. Deux exceptions valent une seule colonne : un accord et un chiffrage comme 6⁄8.

### Fin oubliée

La partition se termine au premier de ces repères :

1. Le caractère de fin 10D140
2. La fin du paragraphe ou du texte

Toute paire encore ouverte est alors refermée, comme le fait déjà l’algorithme bidirectionnel d’Unicode en fin de paragraphe. Un cas reste perdu : si la fin manque, le texte tapé ensuite dans le même paragraphe est lu comme de la musique. La barre finale 𝄂 ne ferme rien : elle peut terminer un mouvement, ou être répétée sur chaque portée. Les paroles ne peuvent donc pas contenir de saut de paragraphe ; des espaces suffisent.

### Continuation

Une liaison, un crescendo ou toute autre paire qui franchit une barre s’écrit en un morceau par mesure. La continuation 10D141 marque les bords ouverts :

| Morceau | Écriture |
| --- | --- |
| Première mesure | début … 10D141 fin |
| Mesure traversée | début 10D141 … 10D141 fin |
| Dernière mesure | début 10D141 … fin |

Le lecteur raccorde les morceaux de même type, de même symbole, de même portée et de même numéro. Un morceau sans voisin reste dessiné ouvert, comme dans un extrait. Le clavier peut taper la coupure tout seul au moment de la barre.

MusicXML décrit les liaisons avec les mêmes trois états : [début, suite et fin](https://www.w3.org/2021/06/musicxml40/musicxml-reference/data-types/start-stop-continue).

Plus tard : un ZWJ entre deux courbes pour les liaisons de forme particulière. La syntaxe reste à écrire, avec des exemples.

### Plusieurs liaisons à la fois

Une liaison porte le numéro 1 sans qu’on l’écrive. Une autre du même type, ouverte en même temps sur la même portée, porte le numéro 2 (10D152), et ainsi de suite jusqu’à 15. Le numéro suit immédiatement le début et la fin. Il se réutilise dès que la liaison est fermée.

Notation des exemples : `(` début, `)` fin, `~` continuation, `²` numéro 2, `|` barre.

```
simple              ( do ré mi )
par-dessus la barre ( do ré ~) | (~ mi fa )
trois mesures       ( do ~) | (~ ré ~) | (~ mi )
enchaînées sur ré    ( do (² ré ) mi )²
croisées            ( do (² ré mi ) fa )²
croisées + barre    ( do (² ré ~) ~)² | (~ (²~ mi ) fa )²
```

Ordre exact : début, numéro, continuation, notes, continuation, fin, numéro. Pour une étendue (crescendo, ottava), la position et le symbole remplacent les notes, et le numéro s’écrit seulement après le début.

Le contrôleur refuse deux liaisons de même numéro ouvertes ensemble, et une mesure terminée avec une liaison sans continuation. Les ligatures n’ont pas de numéro : elles s’emboîtent comme des parenthèses.

### Numéros de mesure

Le numéro s’écrit en chiffres ordinaires entre 10D126 et 10D127, avant la première note de la mesure. Sans numéro écrit, on ajoute 1 au précédent ; la première mesure vaut 1. Une levée porte le numéro 0.

| Mesures copiées (5 à 8) | Numéros affichés |
| --- | --- |
| Sans numéro écrit, dans un nouveau texte | 1, 2, 3, 4 |
| 5 écrit sur la première | 5, 6, 7, 8 |
| Toutes numérotées, où qu’on les colle | 5, 6, 7, 8 |
| Sans numéro écrit, collées après la mesure 12 | 13, 14, 15, 16 |

Une application compatible qui copie un extrait place devant lui le contexte en vigueur (groupes, portées, clés, armures) et le premier numéro, puis ajoute la fin. Si on colle dans une partition au même contexte, elle retire ce préfixe. Une application ordinaire copie les caractères bruts : l’extrait reste alors sans clé.

## Codes à taper

### Plan de la plage privée

| Plage | Rôle | Calcul du code |
| --- | --- | --- |
| 10D000–10D07F | Colonnes | 10D000 + numéro ; 10D000 = début, 10D07F = fin de mesure |
| 10D080–10D0BF | Portées | 10D080 + numéro (1 à 63) |
| 10D0C0–10D0FF | Hauteurs | 10D0E0 + hauteur (−32 à +31) |
| 10D100–10D10F | Positions nommées, hampes | Voir le tableau |
| 10D110–10D13F | Paires | Début pair, fin impaire |
| 10D140–10D17F | Commandes seules | Voir le tableau |
| 10D180–10D1FF | Symboles visibles | Voir le tableau |

### Niveau 1 : une mélodie

| Famille | Codes |
| --- | --- |
| Portée et clés | 1D11A portée ; 1D11E sol, 1D122 fa, 1D121 ut |
| Contexte de portée | 10D110 début, 10D111 fin |
| Chiffrage | 1D134 C, 1D135 C barré ; chiffres et 2044 |
| Notes | 1D15D ronde, 1D15E blanche, 1D15F noire, 1D160 croche, 1D161 double, 1D162 triple, 1D163 quadruple |
| Point | 1D16D |
| Silences | 1D13B pause, 1D13C demi-pause, 1D13D soupir, 1D13E demi-soupir, 1D13F quart, 1D140 huitième |
| Altérations | 266D bémol, 266E bécarre, 266F dièse, 1D12A double dièse, 1D12B double bémol |
| Hauteurs | 10D0D0 (−16) à 10D0F0 (+16) ; 10D0E0 = 0 |
| Barres | 1D100 simple, 1D101 double, 1D102 finale, 1D106 et 1D107 reprises |
| Liens | 200D accord, 200B fin de mesure, 10D141 continuation, 10D152 numéro 2 |
| Ligatures | 1D173 et 1D174 |
| Liaisons | 1D175 et 1D176 tenue ; 1D177 et 1D178 expression |
| Fin de partition | 10D140 |

### Niveau 2 : piano, chant

| Famille | Codes |
| --- | --- |
| Colonnes | 10D000 début de mesure, 10D001 à 10D07E (1 à 126), 10D07F fin de mesure |
| Portées | 10D081 à 10D0BF (1 à 63) |
| Positions | 10D100 au-dessus, 10D101 au-dessous, 10D102 tablature, 10D103 paroles, 10D104 accords |
| Hampes | 10D108 haut, 10D109 bas |
| Direction | 10D120 et 10D121 ; doigté : 10D12A et 10D12B |
| Appoggiature | 10D122 et 10D123 |
| Groupe de portées | 10D112 et 10D113 ; 10D149 barres communes |
| Paroles | 10D114 et 10D115 ; 10D142 syllabe suivante ; 10D118 et 10D119 syllabe imposée |
| Numéro de mesure | 10D126 et 10D127 |

Le niveau 3 (n-olets, étendues, lignes, diagrammes d’accord) est dans le tableau [codes-v1.0.tsv](codes-v1.0.tsv), avec tous les autres codes.

## Exemple et essais

Première phrase d’« Au clair de la lune », en codes. Chaque ligne est une mesure ; dans le vrai texte, il n’y a ni espace ni retour à la ligne.

```
10D110 1D11A 1D11E 10D111 1D134
1D15F 10D0DA  1D15F 10D0DA  1D15F 10D0DA  1D15F 10D0DB  1D100 200B
1D15E 10D0DC  1D15E 10D0DB  1D100 200B
1D15F 10D0DA  1D15F 10D0DC  1D15F 10D0DB  1D15F 10D0DB  1D100 200B
1D15D 10D0DA  1D102 10D140
```

Un petit contrôleur vérifie l’ordre, les paires, les hauteurs et la fin de partition. Il accepte cet exemple et le Nocturne op. 9 n° 2 converti depuis l’annexe A (1 251 notes), en forme courte comme en forme décomposée. Il refuse une note sans hauteur, et signale une fin oubliée après l’avoir fermée.

Ces essais, faits avant le premier afficheur, valident la syntaxe, pas le rendu. Sans police adaptée, les caractères privés apparaissent comme des carrés.
