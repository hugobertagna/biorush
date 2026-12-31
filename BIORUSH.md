# Biorush, le jeu complet

Ce document décrit le jeu tel qu’il fonctionne aujourd’hui. Les chiffres et les listes de cartes viennent directement du jeu.

## Sommaire

1. [L’idée](#1-lidée)
2. [Une partie du début à la fin](#2-une-partie-du-début-à-la-fin)
3. [Gagner et perdre](#3-gagner-et-perdre)
4. [La souche](#4-la-souche)
5. [Les cartes molécules](#5-les-cartes-molécules)
6. [Combos et conflits](#6-combos-et-conflits)
7. [Un mois sur la carte du monde](#7-un-mois-sur-la-carte-du-monde)
8. [Remède, alerte et panique](#8-remède-alerte-et-panique)
9. [Mutations et nom du virus](#9-mutations-et-nom-du-virus)
10. [Boutique et reliques](#10-boutique-et-reliques)
11. [L’ADN](#11-ladn)
12. [Événements et mois spéciaux](#12-événements-et-mois-spéciaux)
13. [Changer de planète](#13-changer-de-planète)
14. [Les seeds](#14-les-seeds)
15. [Image, animations et son](#15-image-animations-et-son)
16. [Difficulté mesurée](#16-difficulté-mesurée)
17. [Conseils pour gagner](#17-conseils-pour-gagner)
18. [Fabrication et suite possible](#18-fabrication-et-suite-possible)

## 1. L’idée

Biorush mélange Balatro et Plague Inc. Tu crées un microbe imaginaire, tu le renforces avec des cartes et tu le regardes se répandre sur une planète. Tout commence avec un seul malade. Chaque mois demande plus d’infectés que le précédent, et tes combos doivent suivre.

Le plaisir vient de trois moments :

- **La préparation.** Tu poses une carte, un combo s’allume et la prévision grimpe.
- **La propagation.** Le compteur passe de 1 à quelques dizaines, puis aux millions et aux milliards, pendant que les pays s’allument un par un.
- **Le choix.** Chaque mois, tu prends une mutation parmi plusieurs. Ta souche change, et son nom aussi.

Le grand nombre en haut de l’écran n’est pas un score abstrait : c’est le nombre de personnes infectées depuis le départ. La population de la Terre dépend de l’année choisie : environ 1,65 milliard en 1900 et 8,3 milliards en 2026.

Le jeu est une fiction. Les molécules, leurs effets et les réactions sont inventés.

## 2. Une partie du début à la fin

1. **Nom et noyau.** Tu écris le nom de ton virus, puis tu choisis un noyau parmi trois.
2. **Labo.** Tu reçois trois cartes de départ. Elles forment toujours au moins un combo et jamais de conflit.
3. **Départ.** Tu cliques n’importe où sur les terres. Le jeu rattache ce point à une région et t’indique si le départ est facile ou difficile.
4. **Le mois.** Il dure 30 jours de jeu, soit environ 30 secondes. Tu éternues sur les pays, tu vises des cibles, tu arrêtes les convois et tu as 2 actions. Une fois l’objectif atteint, tu peux encaisser ou continuer.
5. **Bilan.** Le total monte ligne par ligne : contagion, cartes, combos, bulles. Le tampon tombe quand l’objectif est franchi, puis tu reçois tes pièces.
6. **Mutation gratuite.** Tu en choisis une, et le virus change de nom.
7. **Boutique.** Tu achètes des cartes, une relique ou un échantillon scellé, puis tu passes au mois suivant.
8. **Après décembre.** Ton virus part vers une autre planète, en vitesse lumière.

L’épidémie continue d’un mois à l’autre : les infectés, les morts, les pays touchés et le remède ne repartent pas de zéro, sauf quand tu changes de planète.

Les règles arrivent petit à petit :

| Mois | Nouveauté |
| --- | --- |
| Janvier | Cartes, combos, « Envoyer un malade », mutation, boutique |
| Février | « Saboter un labo », reliques en boutique |
| Mars | ADN, « Mutation surprise », « Se cacher » |
| Avril | Premiers événements possibles, un mois sur deux |
| Mars, juin, septembre et décembre | Mois spéciaux, plus durs et mieux payés |

## 3. Gagner et perdre

À la fin du mois, ton total d’infectés doit atteindre l’objectif.

| Mois | Objectif sur Terre |
| --- | --- |
| Janvier | 10 infectés |
| Février | 700 infectés |
| Mars | 50 000 infectés |
| Avril | 2 000 000 infectés |
| Mai | 20 000 000 infectés |
| Juin | 80 000 000 infectés |
| Juillet | 200 000 000 infectés |
| Août | 450 000 000 infectés |
| Septembre | 900 000 000 infectés |
| Octobre | 1 600 000 000 infectés |
| Novembre | 2 700 000 000 infectés |
| Décembre | 4 150 000 000 infectés |

Si tu commences un mois avec beaucoup d’avance, un **défi** s’ajoute : atteindre 1,5 fois tes infectés de départ. Réussi, il rapporte 4 pièces. Raté, il ne coûte rien : seul l’objectif normal du mois peut te faire perdre.

D’avril à décembre, quand ta prévision est bonne, tu peux tenter le **défi fou** : tu mises 4 pièces sur un total plus haut que prévu. Seul ton jeu pendant le mois permet de l’atteindre. Réussi, il rapporte 12 pièces, puis 15, 18 et 21 si tu les enchaînes. Raté, tu perds la mise et ta série, mais pas la partie.

Si 93 % de la planète est contaminée, le mois est gagné immédiatement et tu pars sans attendre décembre. C’est un exploit : aucun des joueurs automatiques n’y est arrivé avant décembre en 180 parties.

Tu perds dans trois cas :

- **Objectif raté.** Le mois se termine et il manque des infectés.
- **Remède trouvé.** La jauge Remède arrive à 100 %.
- **Extinction.** Il ne reste presque plus aucun malade. C’est ce qui arrive à une souche très mortelle qui ne voyage pas : elle tue ses malades avant qu’ils en contaminent d’autres.

L’écran de défaite explique la raison et ce qui aurait aidé.

### La prévision

Avant chaque mois, le labo affiche une prévision à côté de l’objectif. Le jeu simule réellement le mois à venir, sans aucune action de ta part, puis donne un avis :

- **En bonne voie :** au moins 1,25 fois l’objectif.
- **De justesse :** entre 0,8 et 1,25 fois l’objectif. Tes actions et tes bulles décident.
- **Insuffisant :** il faut changer quelque chose. Le jeu écrit « Remède proche » ou « Elle va s’éteindre » si le problème vient de là.

Si l’objectif peut être atteint avant le remède, le labo te dit vers quel jour encaisser. Quand tu es en avance, il te dit s’il vaut la peine de continuer après l’objectif, ou quel défi viser.

Une phrase indique ce qui manque, par exemple « Il manque surtout du Voyage. ». Quand tu choisis ton point de départ, la prévision se recalcule pour ce lieu. En boutique et sur les mutations, chaque choix donne sa raison en quelques mots. Les deux premiers mois, son effet estimé sur les nouvelles infections s’affiche aussi, comme « Prévision ×2,3 ». Ensuite, il apparaît au survol.

Seul le hasard d’une carte comme Stochastine et tes propres actions peuvent beaucoup changer le résultat.

## 4. La souche

Quatre statistiques décrivent ton microbe :

| Statistique | Ce qu’elle fait | Le risque |
| --- | --- | --- |
| Contagion | Chaque malade contamine plus de monde | Une hausse trop rapide provoque la panique |
| Voyage | La souche atteint de nouveaux pays | Sans elle, l’épidémie reste enfermée chez elle |
| Discrétion | L’alerte et la panique montent moins vite | Aucun, mais elle prend la place d’autre chose |
| Mortalité | Active certaines cartes et rapporte des pièces | Trop haute, elle tue les malades trop tôt |

### Les six noyaux

Le noyau est le corps du microbe. La seed t’en propose trois parmi six.

| Noyau | Statistiques | Particularité |
| --- | --- | --- |
| Bacille | +4 Contagion, +1 Mortalité, +1 Discrétion, +5 Voyage | Solide et régulier. Voyage par la terre et la mer. |
| Virus | +5 Contagion, +2 Mortalité, +4 Voyage | Très rapide. 4 mutations au choix au lieu de 3. |
| Rétrovirus | +3 Contagion, +2 Mortalité, +4 Discrétion, +3 Voyage | Très discret. 1 modification d’ADN en plus par mois. |
| Spore | +3 Contagion, +1 Mortalité, +2 Discrétion, +5 Voyage | Voyage bien. Ni le chaud ni le froid ne la freinent. |
| Prion | +2 Contagion, +4 Mortalité, +3 Discrétion, +3 Voyage | Lent et mortel. Les morts rapportent le double de pièces. |
| Bactériophage | +4 Contagion, +3 Mortalité, +4 Voyage | Infections ×1,5 quand tous tes emplacements sont remplis. |

## 5. Les cartes molécules

Tu commences avec 4 emplacements, et tu peux en acheter jusqu’à 6. Une réserve garde 6 cartes supplémentaires. Le bouton « Arranger pour moi » essaie les cartes de la réserve et garde le montage qui donne la meilleure prévision. Quand une carte de la réserve ferait mieux qu’une carte posée, elle est entourée de jaune et le bouton annonce le gain. Dans la boutique, clique sur une de tes cartes pour la vendre. Si ta réserve est pleine quand tu ouvres un échantillon, tu peux échanger une de tes cartes sur place.

Chaque carte a des statistiques, une ou deux familles, et parfois un effet spécial. Il y a 40 cartes et 8 familles : Furtif, Lytique, Symbiotique, Oxydant, Acide, Aérien, Aquatique, Mutagène.

Racheter une carte que tu possèdes déjà la fait monter de niveau, au lieu d’occuper une deuxième place.

« +50 % d’infections » et « ×1,5 » n’agissent pas en continu. Au fil du mois, chaque bonus éclate une fois et frappe tes plus gros foyers : c’est à ce moment que les nombres explosent. Une frappe touche jusqu’à 20 pays à la fois. Dans chacun, elle peut infecter 40 % des personnes encore saines, et le surplus passe au pays suivant. À partir d’avril, sa force suit l’objectif du mois : tes combos comptent donc jusqu’en décembre.

### Cartes communes, 4 pièces

| Carte | Familles | Statistiques | Effet spécial |
| --- | --- | --- | --- |
| Cryptosine | Furtif | +1 Contagion, +3 Discrétion | aucun |
| Protéolysine | Lytique | +1 Contagion, +2 Mortalité | aucun |
| Hydrolipide | Aquatique | +1 Discrétion, +3 Voyage | aucun |
| Acidotoxine | Lytique, Acide | +4 Mortalité | aucun |
| Flagelline | Aquatique | +4 Voyage | aucun |
| Aérosoline | Aérien | +1 Contagion, +3 Voyage | aucun |
| Péroxydase | Oxydant | +2 Contagion, +1 Mortalité | aucun |
| Citrase | Acide | +3 Contagion, −1 Discrétion | aucun |
| Commensaline | Symbiotique | +2 Contagion, −3 Mortalité, +1 Discrétion | aucun |
| Mutagénine | Mutagène | +1 Contagion | +40 % d’infections |
| Adhésine | Symbiotique | +3 Contagion | aucun |
| Plumuline | Aérien | +2 Discrétion, +2 Voyage | aucun |
| Ferroxydase | Oxydant | +2 Mortalité, +2 Voyage | aucun |
| Vélamine | Furtif | −1 Contagion, +4 Discrétion | aucun |
| Halophiline | Acide, Aquatique | +1 Contagion, +2 Voyage | aucun |
| Spiculine | Mutagène, Aérien | +1 Contagion, +2 Voyage | aucun |

### Cartes peu communes, 6 pièces

| Carte | Familles | Statistiques | Effet spécial |
| --- | --- | --- | --- |
| Hémolysine | Lytique | +2 Mortalité | +30 % d’infections par carte Lytique |
| Nébuline | Aérien, Furtif | +2 Discrétion, +2 Voyage | +25 % d’infections par carte Aérien |
| Bathyline | Aquatique | +3 Voyage | +30 % d’infections par carte Aquatique |
| Umbrase | Furtif | +2 Discrétion | +30 % d’infections par carte Furtif |
| Pyroxydase | Oxydant | +1 Contagion | +35 % d’infections par carte Oxydant |
| Vitriolase | Acide | +1 Mortalité | +35 % d’infections par carte Acide |
| Mutualine | Symbiotique | +2 Contagion, −2 Mortalité | +35 % d’infections par carte Symbiotique |
| Stochastine | Mutagène | aucune | infections ×1 à ×3, au hasard |
| Télomérase | Symbiotique, Mutagène | +1 Contagion | +15 % d’infections de plus chaque mois |
| Pandémine | Aérien, Aquatique | +3 Voyage | ×1,8 dès 6 pays touchés |
| Nécrosine | Lytique, Oxydant | +3 Mortalité | ×2 si Mortalité ≥ 9 |
| Latentine | Furtif, Symbiotique | −2 Mortalité, +3 Discrétion | ×1,8 si Mortalité ≤ 2 |
| Mimétase | Mutagène | aucune | copie la carte à sa gauche |
| Vacuoline | Acide | +2 Contagion | +50 % d’infections par emplacement vide |
| Auriférine | Oxydant | +1 Contagion | +1 pièce par mois et par niveau |
| Caténase | Furtif, Acide | +1 Contagion, +2 Discrétion | les voyages en série infectent plus |

### Cartes rares, 8 pièces

| Carte | Familles | Statistiques | Effet spécial |
| --- | --- | --- | --- |
| Catalysine | Oxydant, Mutagène | +1 Contagion | +35 % d’infections par combo actif |
| Cascadine | Lytique, Mutagène | +2 Contagion, +2 Mortalité | un pays qui tombe relance les autres foyers |
| Thalassine | Aquatique, Symbiotique | +2 Contagion, +4 Voyage | infections ×1,5 |
| Stratosine | Aérien, Oxydant | +2 Mortalité, +5 Voyage | infections ×1,5 |
| Spectrine | Furtif, Aérien | +5 Discrétion, +1 Voyage | infections ×1,5 |
| Inversine | Symbiotique, Lytique | +2 Contagion | chaque conflit devient un combo ×1,2 |
| Primase | Acide, Mutagène | aucune | ×2,2 si elle est tout à gauche |
| Thanatine | Lytique, Furtif | +3 Mortalité, +3 Discrétion | infections ×1,7 |

### Éditions spéciales

Une carte peut apparaître dans une version spéciale, pour une pièce de plus.

| Édition | Effet |
| --- | --- |
| Cristalline | +50 % d’infections |
| Irradiée | une famille en plus |
| Instable | ×1,6, mais −1 Discrétion et +2 Mortalité |
| Dorée | +2 pièces par mois réussi |

## 6. Combos et conflits

Deux familles présentes dans ta souche peuvent réagir ensemble. Un **combo** multiplie les infections. Un **conflit** les réduit et s’affiche en premier, en rouge, et ses cartes sont entourées de pointillés. Le noyau apporte lui aussi ses familles.

| Famille | Famille | Réaction | Effet |
| --- | --- | --- | --- |
| Furtif | Mutagène | Incubation fantôme | combo ×1,8 |
| Aérien | Aquatique | Double migration | combo ×1,7 |
| Lytique | Acide | Fonte cellulaire | combo ×1,8 |
| Oxydant | Lytique | Combustion interne | combo ×1,8 |
| Symbiotique | Furtif | Hôte parfait | combo ×1,7 |
| Mutagène | Oxydant | Dérive radicalaire | combo ×1,7 |
| Aérien | Acide | Pluie corrosive | combo ×1,7 |
| Aquatique | Symbiotique | Récif vivant | combo ×1,7 |
| Aérien | Furtif | Brume silencieuse | combo ×1,6 |
| Lytique | Symbiotique | Rejet mutuel | conflit ×0,5 |
| Oxydant | Aquatique | Extinction chimique | conflit ×0,6 |
| Acide | Symbiotique | Dénaturation | conflit ×0,6 |
| Lytique | Furtif | Signal d’alarme | conflit ×0,7 |

Chaque partie ajoute **5 réactions uniques**, tirées par la seed parmi les paires encore libres : 4 combos de ×1,7 à ×2,6 et 1 conflit ×0,5. La même main de cartes peut donc être excellente dans une partie et médiocre dans une autre. L’écran Aide montre toutes les réactions de la partie en cours.

Seuls tes **5 meilleurs combos** comptent. Les autres attendent, et le labo les résume sur une ligne. Tous les conflits comptent. Avec Inversine, ils deviennent des combos ×1,2 et entrent dans la même limite de 5.

### Les explications

La première fois qu’une chose apparaît, une bulle l’entoure et dit à quoi elle sert. Pendant le mois, le temps s’arrête. « Ne plus expliquer » les coupe, et les réglages les relancent depuis le début.

## 7. Un mois sur la carte du monde

La Terre est divisée en 78 régions, et 71 capitales sont affichées. Chaque région a une population, un climat, un niveau de recherche et des liaisons par avion, par bateau ou par la route.

- **Beaucoup d’habitants et peu de chercheurs :** départ facile.
- **Pays riche, très équipé en laboratoires :** départ difficile. L’alerte et le remède y progressent plus vite toute l’année. En échange, tu reçois 4 pièces, ou 2 pour un départ moyen.
- **Climat :** les pays tempérés sont les plus favorables, les pays chauds un peu moins, les pays froids encore moins. Certaines cartes et le noyau Spore ignorent cette règle.

Sur le globe, l’infection avance cellule par cellule. Les zones infectées virent au rose fuchsine, les zones mortes sont sombres et les quarantaines sont hachurées. Des informations défilent en bas de l’écran : premiers cas, laboratoires qui s’activent, frontières, réactions du public.

Un pays « tombe » quand moins de 40 % de sa population est encore saine. Ses chercheurs cessent alors de travailler sur le remède. Les voyages et les pays tombés qui s’enchaînent en quelques jours forment une chaîne, et une longue chaîne rend les nouveaux foyers plus gros.

Avec Cascadine ou Effet domino, un pays qui tombe relance les autres foyers. Ce gain ne profite pas du multiplicateur du mois et s’arrête à 30 % de l’objectif par mois.

Atteindre 4 continents dans les 100 premiers jours déclenche une pandémie éclair, qui frappe plusieurs foyers d’un coup.

### Les actions

Tu as 2 actions par mois.

| Action | Dès | Effet |
| --- | --- | --- |
| Envoyer un malade | Janvier | Contamine un pays, ou renforce un pays peu touché. Le bouton indique le nombre de malades, qui grandit au fil du mois |
| Saboter un labo | Février | Le remède recule de 2 à 9 points, l’alerte du pays retombe à zéro et sa quarantaine tombe |
| Mutation surprise | Mars | Change une statistique au hasard pour le mois |
| Se cacher | Mars | 10 jours sans morts, sans alerte et sans recherche |

Une action non utilisée rapporte une pièce si le mois est gagné.

### Le jeu en direct

Pendant le mois, tu joues sur le globe au lieu de regarder.

- **Éternuements :** clique sur un pays pour éternuer dessus. Un pays encore sain reçoit ses premiers cas. Tu as 3 charges au plus, et une revient tous les 4 jours. Un éternuement touche plus de monde quand l’épidémie a pris de l’avance, surtout de février à avril.
- **Cibles :** cinq fois par mois, un cercle se referme sur un pays. Cette cible est gratuite. Elle vaut × 1,5, ou × 3 si tu cliques quand les cercles se touchent.
- **Convois médicaux :** à partir de février, ils partent des pays riches. Arrêté, un convoi fait reculer le remède de 1 %. Arrivé, il le fait avancer de 1 %.
- **Frénésie :** cibles, bulles et convois remplissent la jauge. Pleine, tous tes clics sont gratuits pendant 5 jours.

La barre Espace vise la cible, arrête un convoi ou éclate une bulle, selon ce qui presse. Les cibles et les convois viennent de la seed : deux joueurs avec la même seed reçoivent les mêmes convois au même moment, tant qu’ils jouent pareil.

### Les bulles

Des bulles apparaissent sur le globe pendant le mois. Clique dessus, ou appuie sur Espace pour éclater la plus ancienne. En éclater plusieurs à la suite fait monter la note. Une bulle ratée ne coûte rien.

| Bulle | Effet |
| --- | --- |
| Rouge | Plus de malades dans ce foyer |
| Jaune | +1 pièce |
| Bleue | Le remède recule de 1 point |

### Les bonus et l’encaissement

Après l’objectif viennent trois bonus, qui rapportent 1, 3 puis 6 pièces : ×2, ×5 et ×12 l’objectif jusqu’en mars, puis ×1,15, ×1,4 et ×1,8.

Dès que l’objectif est atteint, et jusqu’à trois jours de la fin, un bouton jaune propose d’encaisser : le mois s’arrête tout de suite et rapporte 1 pièce. S’il y a un défi, le bouton attend que tu le réussisses, ou le 10e jour. Si tu continues, tu peux gagner d’autres bonus, mais le remède avance 1,5 fois plus vite. Si le remède risque d’être prêt avant la fin du mois, le bouton bat et le nombre de jours s’affiche dessous.

## 8. Remède, alerte et panique

**L’alerte** est propre à chaque pays. Elle monte avec le nombre de malades et de morts, plus vite dans les pays développés. Au-delà de 30 %, le pays commence une quarantaine, qui peut bloquer jusqu’à 70 % des contaminations.

**Le remède** est mondial. Il avance toujours un peu, puis accélère avec le nombre de pays développés en alerte. À 100 %, la partie est perdue.

**La panique** punit une épidémie trop brutale. Si le nombre d’infectés augmente de plus de 12 % en une journée, ou si les morts s’accumulent d’un coup, la jauge monte. À 100 %, le monde se confine pendant 8 jours : la contagion et les voyages s’effondrent, puis la panique redescend à 35 %.

La Discrétion freine l’alerte et la panique. Il ne suffit donc pas d’aller le plus vite possible.

## 9. Mutations et nom du virus

Après chaque mois réussi, tu choisis une mutation gratuite parmi 3, ou 4 avec le noyau Virus. Elle modifie la souche, une de tes cartes ou le monde, et transforme le nom du virus. Une mutation au moins change la prévision de 15 % ou plus, quand c’est possible. Une mutation sans effet ce mois-là, comme Fausse piste sans pays en alerte, n’est pas proposée.

Le nom suit une règle fixe : un préfixe, ta racine, un suffixe, puis la lettre du variant et le numéro de la mutation. Exemples : Morvex devient Aéromorvex-A1 avec Voie aérienne, puis Morvodormine-D2 avec Forme douce. Le nom ne dépasse jamais 18 caractères.

| Mutation | Agit sur | Effet | Ajout au nom | Place |
| --- | --- | --- | --- | --- |
| Voie aérienne | Souche | +2 Voyage | Aéro | début |
| Voie marine | Souche | +2 Voyage | Hydro | début |
| Voie terrestre | Souche | +2 Voyage | rhize | fin |
| Camouflage | Souche | +3 Discrétion | Crypto | début |
| Transmission rapide | Souche | +2 Contagion | Tachy | début |
| Virulence | Souche | +2 Mortalité, +80 % d’infections | toxe | fin |
| Forme douce | Souche | −3 Mortalité | dormine | fin |
| Double hélice | Souche | +3 modifications d’ADN | gène | fin |
| Insertion de code | Souche | Écrit un code ADN actif dans l’ADN | plaste | fin |
| Réplication | Une carte | +1 niveau à une molécule | Poly | début |
| Cristallisation | Une carte | Rend une molécule Cristalline | lite | fin |
| Irradiation | Une carte | Rend une molécule Irradiée | Radio | début |
| Dorure | Une carte | Rend une molécule Dorée | Auro | début |
| Instabilité | Une carte | Rend une molécule Instable | Hyper | début |
| Recombinaison | Une carte | Ajoute une famille à une molécule | Chromo | début |
| Résistance | Monde | Le remède recule de 10 % | stat | fin |
| Fausse piste | Monde | L’alerte retombe de moitié | Pseudo | début |
| Passagers clandestins | Monde | 3 nouveaux pays contaminés | phore | fin |
| Fonds occultes | Monde | +8 pièces | Argyro | début |
| Échantillon volé | Monde | Une molécule gratuite, jamais commune | Xéno | début |
| Colis scellé | Monde | Une relique gratuite | cyste | fin |

## 10. Boutique et reliques

Un mois réussi rapporte :

- 4 pièces, plus 3 lors d’un mois spécial ;
- 1, 3 puis 6 pièces quand tu dépasses l’objectif, 1 par bulle jaune et 1 si tu encaisses ;
- 4 pièces si tu réussis le défi ;
- 12 à 21 pièces si tu gagnes le défi fou, selon ta série ;
- 1 pièce par action non utilisée ;
- quelques pièces selon le nombre de morts ;
- 1 pièce d’intérêts par tranche de 5 pièces gardées, avec un maximum de 5 ;
- les bonus de tes cartes et reliques.

La boutique propose 3 cartes. Une relique s’y ajoute en février, puis deux à partir de mars. Renouveler les cartes coûte 3 pièces, puis une de plus à chaque fois. Le cinquième emplacement coûte 8 pièces, le sixième 14. Vendre une carte rend environ la moitié de son prix.

Un **échantillon scellé** coûte 5 pièces et te laisse garder 1 carte parmi 3. L’échantillon rare coûte 8 pièces et propose 2 cartes rares. Il est offert après un mois spécial, et le bouton « Mois suivant » l’ouvre si tu l’oublies. Tu peux aussi passer et recevoir 2 pièces.

Une relique est un bonus permanent. Tu peux en avoir 5 et les revendre à moitié prix.

| Relique | Prix | Effet |
| --- | --- | --- |
| Éprouvette fêlée | 5 | +50 % d’infections |
| Masque troué | 5 | Voyage +2 |
| Ballast de cargo | 5 | Voyage +2 |
| Combinaison percée | 6 | +1 action par mois |
| Centrifugeuse | 6 | +2 modifications d’ADN par mois |
| Glacière de voyage | 5 | Ignore les climats |
| Rapport brûlé | 6 | L’alerte monte 30 % moins vite |
| Agitateur magnétique | 7 | Chaque combo actif : ×1,15 |
| Portoir incomplet | 6 | ×1,4 si un emplacement est vide |
| Budget gelé | 6 | Les chercheurs vont 20 % moins vite |
| Solution tampon | 6 | Les conflits divisent deux fois moins |
| Brevet déposé | 6 | +3 pièces par mois réussi |
| Billet tour du monde | 7 | La chaîne rapporte le double |
| Effet domino | 7 | Chaque pays qui tombe renforce les foyers de 10 % |
| Carnet de séquences | 7 | Chaque code ADN actif : ×1,15 |
| Miroir chiral | 8 | ×1,5 si deux codes ADN sont identiques |
| Double passeport | 7 | Départ dans 2 pays |
| Cloche de verre | 8 | ×2 si Mortalité < Contagion |
| Registre des décès | 8 | Les morts rapportent le double de pièces |
| Congélateur plein | 9 | +25 % d’infections par molécule en réserve |

## 11. L’ADN

L’ADN se débloque en mars. C’est une suite de 12 lettres (A, T, C, G), lue par groupes de trois. Chaque partie cache 8 codes utiles : si un groupe correspond à un code, son bonus s’active.

- **Glisser** une lettre sur une autre les échange.
- **Double-cliquer** sur une lettre la remplace par la suivante.

Chaque changement coûte une modification. Tu en gagnes une par mois, et tu peux en garder 8 au maximum par ce biais. Les codes changent à chaque seed. Ils peuvent donner des statistiques, des infections en plus ou un multiplicateur.

## 12. Événements et mois spéciaux

Un événement peut survenir un mois sur deux à partir d’avril.

| Événement | Effet |
| --- | --- |
| Festival mondial | Voyage +3 |
| Grève des ports | Les bateaux voyagent 2 fois moins |
| Vague de froid | Les pays chauds deviennent tempérés |
| Canicule | Les pays tempérés deviennent chauds |
| Panne des réseaux | L’alerte monte 2 fois moins vite |
| Exode | Voyage +3 |
| Fuite de labo | Un combo ×1,3 en plus |
| Marché noir | +4 pièces si l’objectif est atteint |
| Panique | L’alerte monte 40 % plus vite |
| Grandes marées | Voyage +3 |
| Orage ionique | Chaque carte Oxydant : +30 % d’infections |

Tous les trois mois, en mars, juin, septembre et décembre, une contrainte plus forte s’applique. La boutique l’annonce à l’avance pour te laisser le temps de t’équiper.

| Mois spécial | Effet |
| --- | --- |
| Quarantaine totale | L’alerte grimpe partout d’un coup |
| Ciel fermé | Aucune route aérienne |
| Blocus maritime | Aucune route maritime |
| Vaccin ciblé | Ta famille la plus présente ne compte plus |
| Frontières closes | Aucune route terrestre |
| Ciseaux génétiques | Les codes ADN sont inactifs |
| Réponse éclair | Les chercheurs vont 2 fois plus vite |
| Réactif inerte | Les combos sont divisés par 2 |
| Paillasse gelée | Ta carte la plus à gauche ne compte pas |
| Surveillance totale | Aucune action ce mois-ci |

## 13. Changer de planète

Après décembre, ou dès que la planète entière est contaminée, le virus quitte la Terre :

1. Il se charge pendant que l’ancienne planète s’éloigne.
2. Les étoiles s’étirent en longs traits et un tunnel de points se forme.
3. Un éclat annonce l’arrivée, puis la nouvelle planète apparaît.

Tu gardes ton virus, son nom, ses cartes, ses reliques, son ADN et tes pièces. L’épidémie, elle, repart d’un seul malade.

Chaque planète est inventée par la seed : nom, continents, villes, climats et couleurs. Certaines ont des anneaux. Sa population double à chaque saut : 16,6 milliards sur la deuxième, 33,2 sur la troisième, et ainsi de suite, sans fin.

La difficulté monte aussi. Les objectifs doublent à chaque planète, les chercheurs sont 60 % plus rapides et la contagion de base baisse de 40 % à chaque planète. Ses habitants résistent aussi à certaines familles : une sur la deuxième planète, deux à partir de la troisième. Ces familles ne forment plus aucun combo là-bas. La boutique te prévient avant le départ.

Chaque planète a une particularité :

| Particularité | Effet |
| --- | --- |
| Foules serrées | Contagion +2 |
| Océans sans fin | Voyage +3 |
| Nuit éternelle | Discrétion +3 |
| Vents violents | Voyage +2 |
| Savants rares | Le remède avance 25 % moins vite |
| Orages d’ADN | +1 modification d’ADN par mois |
| Marché libre | +2 pièces par mois |
| Peuple serein | La panique monte 2 fois moins vite |

## 14. Les seeds

Une seed est un code qui fixe tout le hasard d’une partie : noyaux proposés, cartes de départ, réactions uniques, codes ADN, boutiques, mutations, événements et planètes.

- Sans seed, le jeu en invente une nouvelle : retomber sur la même partie est presque impossible.
- Avec une seed, tu retrouves exactement la même partie.
- Tu peux copier la tienne et l’envoyer à quelqu’un pour comparer vos résultats. L’année et le kit de départ sont écrits à la fin.
- **Défier un ami** envoie un lien qui ouvre ta partie, avec ton score à battre. Le résultat s’affiche à la fin de la sienne.
- La **partie du jour** utilise une seed fixée par la date : tout le monde joue la même, avec le Labo standard.

### L’année de départ

Pour ta toute première partie, le jeu propose l’époque la plus facile. Ensuite, il tire une année au sort. Tu peux la garder, relancer le tirage ou choisir une époque. Elles vont de la plus facile à la plus difficile.

| Époque | Difficulté | Laboratoires | Combos |
| --- | --- | --- | --- |
| 1900 à 1929 | Très facile | remède à 33 % de sa vitesse | × 2,6 |
| 1930 à 1959 | Facile | 41 % | × 2,35 |
| 1960 à 1989 | Moyen | 49 % | × 2,1 |
| 1990 à 2019 | Difficile | 60 % | × 1,8 |
| 2020 à 2029 | Très difficile | 74 % | × 1,52 |
| 2400 à 2499 | Presque impossible | 95 % | × 1,2 |

- La population suit l’année. À partir d’avril, les objectifs suivent la population.
- Avant 1960, ton virus voyage en bateau plutôt qu’en avion, et les brèves parlent de télégraphe et de tramways.
- L’année est écrite dans la seed, par exemple `ABCD-EFGH/1911`. Changer d’année ne change ni les cartes ni les combos.
- Chaque époque garde ton meilleur mois, puis affiche « Terre finie » quand tu la réussis.
- EGGMOON se joue toujours en 1969. La partie du jour a la même année pour tout le monde.

### La Terre du futur

De 2400 à 2499, l’humanité a dépassé le stade 2 de l’échelle de Kardashev : une sphère de Dyson entoure le Soleil et un anneau habité entoure la Terre. Les capitales sont devenues Néo-Paris ou Néo-Tokyo, avec des tours géantes et des voitures volantes qui disparaissent à mesure que le monde tombe malade.

- Des IA cherchent le remède : c’est le laboratoire le plus rapide de toutes les époques.
- Les convois sont des drones. Chacun avance le remède de 2 % s’il arrive, et le fait reculer de 2 % si tu l’arrêtes.
- Un bon joueur simulé la termine dans environ 3 % des parties.
- Elle ne sort jamais au hasard : il faut la choisir. Sa seed s’écrit par exemple `ABCD-EFGH/2432`.

### Commencer sur une autre planète

Sur l’écran de départ, « Une autre planète » propose trois mondes inventés par la seed. « D’autres planètes » en invente trois nouveaux.

| Planète | Habitants | Difficulté | Bon joueur : planète finie |
| --- | --- | --- | --- |
| 1 | 16,6 milliards | Moyen | 100 % |
| 2 | 33,2 milliards | Difficile | 83 % |
| 3 | 66,4 milliards | Très difficile | 83 % |

La quatrième planète est tirée au hasard, type et population compris. Sa seed finit par `/P4`.

| Type | Habitants | Particularité | Difficulté | Bon joueur |
| --- | --- | --- | --- | --- |
| Monde sauvage | 30 millions à 5 milliards | Presque aucun chercheur | Facile | 100 % |
| Planète géante | 100 à 6 300 milliards | Une foule immense à contaminer | Moyen | 71 % |
| Micro-planète | 130 000 à 4 millions | Peu d’habitants, très résistants, deux familles sans combo | Difficile | 63 % |
| Planète-ruche | 2 × 10¹³ à 10¹⁵ | La panique monte 2 fois plus vite | Difficile | 58 % |
| Planète savante | 300 millions à 40 milliards | Chercheurs super avancés partout | Très difficile | 21 % |

Les objectifs suivent l’ordre de grandeur de la population. Ces planètes ont leur propre record, sans toucher à celui de la Terre.

- Une famille de cartes ne forme aucun combo sur chacune. Elle est indiquée avant le départ.
- Les trois premiers objectifs sont ceux de la Terre. À partir d’avril, ils suivent la population.
- La seed le retient, par exemple `ABCD-EFGH/P2`.

### Les stats

- **Stats**, sur l’écran titre : parties, mois réussis, raisons de défaite avec un conseil, adresse aux cibles et aux convois, mois le plus loin par époque et par planète.
- **Stats de la partie**, dans le menu et après une défaite : ta marge sur l’objectif, mois par mois.

### Kits et collection

Un kit change le départ. Tu le choisis avec ton microbe.

| Kit | Effet | Déblocage |
| --- | --- | --- |
| Labo standard | Le départ normal | Toujours disponible |
| Contrebandier | +6 pièces, mais 3 emplacements au lieu de 4 | Réussis le mois de mars |
| Collectionneur | 1 relique au départ, mais des objectifs 15 % plus hauts | Atteins le mois de septembre |
| Généticien | ADN dès janvier et 3 modifications en plus, mais 4 pièces de moins | Termine la Terre |

La Collection garde les microbes, cartes et reliques déjà rencontrés, tes kits et tes records.

### La seed secrète

`EGGMOON` ajoute la Lune à la partie. La base de la mer de la Tranquillité compte 1 969 habitants, et la partie rappelle le 21 juillet 1969, date en heure française des premiers pas sur la Lune.

Dès que tu contamines quelqu’un, une fusée part avec un passager malade. Le premier cas lunaire apparaît le septième jour et rapporte 5 pièces à la fin du mois. Contaminer presque toute la Lune en rapporte 10 de plus. Ses malades comptent dans ton total, et la souche ne peut pas s’éteindre tant qu’il en reste un là-haut.

Avec la même seed et les mêmes choix, le résultat est identique. Des choix différents mènent vite à des parties différentes.

## 15. Image, animations et son

**La Terre** a ses vrais continents, avec des océans bleus plus clairs près des côtes, des déserts ocre, des savanes, des prairies, des forêts, des jungles, une toundra, des glaces et des montagnes en relief. Des nuages passent au-dessus. La face opposée au soleil montre les lumières des villes.

**Le labo** montre ta souche dans un grand champ de microscope posé sur un fond bleu de méthylène. Le tissu autour d’elle est coloré : chaque mois, plus de cellules bleues virent au rose. Les molécules et les six microbes sont des modèles 3D faits dans Blender, comme du verre coloré : on voit au travers l’ADN du bacille, le génome enroulé du virus, le noyau du rétrovirus et le cœur de la spore. Tu peux tourner l’ensemble à la souris. Chaque mutation laisse une marque sur le microbe. Les objets des cartes restent de face et font un tour complet au survol.

**L’espace** entoure les planètes. La caméra tourne lentement autour du globe, devant la Voie lactée et des milliers d’étoiles. Autour de la Terre, on aperçoit la Lune, Mercure, Vénus, Mars, Jupiter, Saturne, Uranus et Neptune. Leurs tailles et leurs distances sont modifiées pour qu’on les voie. Passe la souris dessus pour lire leur nom. Les autres mondes ont leurs propres voisines.

**L’interface** reprend les colorants d’un microscope : le bleu de méthylène pour le labo, le bleu nuit pour l’espace, le blanc d’une lame pour ce que tu manipules et le rose fuchsine pour ce qui est à toi, les infectés et le bouton principal. Chaque carte est une lame de verre avec son échantillon rond, cerclé de la couleur de sa famille. Le nom de ton virus est écrit au feutre sur l’étiquette de la lame, et chaque mutation y ajoute ses lettres. Sur l’écran titre, un bactériophage géant est posé sur la Terre comme un module lunaire. Le jaune est réservé aux gains. Chaque famille a sa couleur et son pictogramme.

**Sur téléphone**, le jeu se tient droit ou couché. Droit, tout passe sur une colonne : l’objectif en haut, le microbe ou la planète au milieu, les cartes et les boutons sous le pouce. Les textes disent « touche » au lieu de « clique », et les moments forts font vibrer les téléphones Android. Avec « Ajouter à l’écran d’accueil », le jeu s’ouvre en plein écran.

**Deux langues** sont disponibles, le français et l’anglais. Le jeu suit la langue du navigateur, et un bouton du menu permet d’en changer sans perdre sa partie. Une seed donne la même partie dans les deux langues.

**Sans connexion**, le jeu en ligne s’ouvre encore après une première visite, avec les sons déjà chargés. Si le téléphone peine, l’image 3D perd un peu de netteté pour rester fluide.

**Le menu** s’ouvre sur la planète en train d’être contaminée. On y trouve Reprendre, Nouvelle partie, Partie du jour, Collection, Jouer une seed, Comment jouer et Réglages. Il se parcourt à la souris ou avec les flèches du clavier.

**Les écrans** s’enchaînent avec un diaphragme rond qui s’ouvre, comme celui d’un microscope.

**Les animations** sont lentes au début et s’intensifient avec les chiffres :

- les cartes sont distribuées, retournées, puis glissent à leur place comme sur un ressort ;
- une carte achetée vole vers ta souche, et les pièces volent vers le vendeur ;
- les molécules viennent s’assembler autour du noyau, et des étincelles circulent entre celles qui forment un combo ;
- le virus plonge sur son point de départ, puis des ondes courent à la surface du globe ;
- des avions et des traînées montrent les voyages ;
- les gains importants volent jusqu’au compteur, qui rebondit ;
- le nouveau morceau du nom tombe entre les lettres et les pousse ;
- le bilan reçoit un coup de tampon, et les pièces tombent une par une ;
- les bords de l’écran rougissent quand le remède ou la panique menace.

Le menu permet de réduire les secousses, les flashs et les mouvements. Le jeu suit aussi le réglage « réduire les animations » de l’ordinateur. Quand l’onglet est caché, le jeu, le bilan et tous les sons se mettent en pause. Avec les mouvements réduits, le voyage entre deux planètes devient un simple fondu.

**Le son** accepte tes propres fichiers. Ajoute `?sons` à la fin de l’adresse pour voir et écouter la liste depuis le titre. `SONS.md` donne leur nom, leur durée et un prompt pour chacun. Sans fichier, le jeu crée ses effets et une musique simple en direct.

## 16. Difficulté mesurée

Des joueurs automatiques ont testé l’équilibrage avec le jeu en direct, sur 40 parties par ligne (`guide.js 40 30000`). Les mêmes seeds redonnent les mêmes résultats.

| Époque | Bon joueur : Terre finie | Débutant : Terre finie |
| --- | --- | --- |
| 1900 à 1929 | 100 % | 85 % |
| 1930 à 1959 | 100 % | 80 % |
| 1960 à 1989 | 100 % | 53 % |
| 1990 à 2019 | 98 % | 28 % |
| 2020 à 2029 | 93 % | 5 % |

- **Bon joueur :** il suit la prévision, joue ses 2 actions, réussit trois cibles sur quatre et arrête trois convois sur quatre.
- **Débutant :** il part au hasard, joue une action par mois, rate une cible et un convoi sur deux, et choisit souvent ses cartes au hasard.

Le début est facile et la fin se resserre.

Ces chiffres ne remplacent pas l’avis de vrais joueurs, surtout sur le rythme et le plaisir.

## 17. Conseils pour gagner

1. Pars d’une région très peuplée avec peu de chercheurs.
2. Prends du Voyage au début : une souche coincée dans un pays s’essouffle vite.
3. Cherche des cartes qui partagent des familles, pour activer plusieurs combos avec peu d’emplacements.
4. Garde la Mortalité basse, sauf si tes cartes en ont besoin.
5. Ajoute de la Discrétion quand tes chiffres explosent, avant que la panique ferme le monde.
6. Garde une action pour saboter un labo quand le remède avance.
7. Essaie de conserver quelques pièces : les intérêts s’additionnent.
8. Lis les réactions uniques dans l’Aide avant ton premier achat.
9. Attends un peu avant d’envoyer un malade : le groupe grossit avec l’épidémie.
10. Vise cinq combos forts plutôt que dix faibles.

## 18. Fabrication et suite possible

Biorush tient dans un seul fichier, `Biorush.html`, jouable hors ligne dans un navigateur. La partie est sauvegardée sur l’ordinateur.

| Élément | Emplacement |
| --- | --- |
| Règles et hasard | `src/engine.js` |
| Cartes, pays et textes | `src/data.js` |
| Planètes | `src/planet.js` |
| Écrans et animations | `src/main.js` |
| Ciel et astres | `src/sky.js` |
| Sons et musique | `src/audio.js`, tes fichiers dans `sons/` |
| Modèles 3D | `blender/` |
| Tests et équilibrage | `test/` |

Le passage sur Unreal Engine n’a pas commencé. Les règles sont séparées de l’affichage, ce qui aidera à les reprendre plus tard.

Le style a été revu avec la méthode [unslop](https://github.com/heydamir/unslop) de Damir Sokolovsky (@heydamir), sous licence CC BY 4.0.
