# Biorush

**[Jouer dans le navigateur](https://hugobertagna.github.io/biorush/)** ou **[Play in English](https://hugobertagna.github.io/biorush/en/)**

Biorush mélange un jeu de cartes à combos et une carte du monde qui s’infecte en direct.

![Écran titre : la Terre en train d’être contaminée](docs/titre.jpg)

## Le jeu

- Tire ou choisis une année, de 1900 (très facile) aux années 2020 (très difficile) : plus elle est récente, plus les labos vont vite.
- Ou commence sur une autre planète, dont une tirée au hasard, de 130 000 habitants à un million de milliards.
- Ou tente la Terre de 2400 : IA, sphère de Dyson et voitures volantes. Presque impossible.
- Choisis un microbe, donne-lui un nom et pars de n’importe quel pays.
- Pose des cartes dont les familles vont ensemble : les combos multiplient les infections.
- Atteins l’objectif du mois avant que les chercheurs trouvent le remède.
- Chaque mois, une mutation gratuite renforce ta souche et change son nom.
- Après décembre, ton virus part vers une planète deux fois plus peuplée.
- Le mois se joue en direct : éternue sur les pays, vise les cibles, arrête les convois médicaux et déclenche la frénésie.
- Des explications apparaissent au bon moment, et une page de stats montre pourquoi tu perds.
- Chaque seed se copie et se partage. La partie du jour est la même pour tout le monde.

| Microbes | Labo | Monde |
| --- | --- | --- |
| ![Choix du microbe](docs/microbes.jpg) | ![Le labo et ses cartes](docs/labo.jpg) | ![La propagation](docs/monde.jpg) |

Sur téléphone, le jeu se tient droit ou couché, et tout se joue au doigt. Avec « Ajouter à l’écran d’accueil », il s’ouvre en plein écran. Les secousses et les flashs se coupent dans les réglages.

![Quatre écrans du jeu sur téléphone](docs/telephone.jpg)

## Jouer hors ligne

Télécharge le dépôt et ouvre `index.html` dans Chrome, Edge ou Firefox. Garde le dossier `sons` à côté.

La version en ligne s’ouvre aussi sans connexion après une première visite.

## Le code

JavaScript, WebGL2 et Web Audio, sans dépendance. Les microbes et les cartes sont modélisés dans Blender.

- `src/engine.js` : règles, seeds, propagation et score
- `src/data.js` : microbes, cartes, combos, reliques, mutations, événements
- `src/main.js` et `src/style.css` : écrans et animations
- `src/langue.js` et `src/en.json` : version anglaise, tirée du code français à la construction
- `src/gfx.js`, `src/planet.js`, `src/sky.js` : microbes, planètes et espace
- `src/audio.js` et `sons/` : musique et effets
- `blender/make_molecules.py` : modèles 3D

```
node build.js                      construit index.html et Biorush.html
node --test test/engine.test.js    lance les tests des règles
node test/guide.js 60              mesure la difficulté
node test/play.js scenario.js      joue dans un vrai Chrome sans fenêtre
node test/annee.js                 joue une année entière à l'écran et relève les défauts
```

Toutes les règles sont décrites dans [BIORUSH.md](BIORUSH.md). Pour changer les sons, lis [SONS.md](SONS.md).

## Crédits

Les microbes, les cartes et leurs effets sont une fiction de jeu.

Sons créés avec [ElevenLabs](https://elevenlabs.io). Style revu avec la méthode [unslop](https://github.com/heydamir/unslop) de Damir Sokolovsky (@heydamir), CC BY 4.0, puis avec les règles d’échelle et de mouvement d’[ai-design-skills](https://github.com/elayadesign/ai-design-skills) (elayadesign, MIT).
