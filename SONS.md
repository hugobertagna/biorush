# Les sons de Biorush

Le jeu sait lire 53 fichiers : 45 effets, 6 musiques et 2 ambiances. Tu peux les ajouter un par un. Tant qu’un effet manque, le jeu garde son son provisoire.

## Comment faire

1. Copie un prompt dans ElevenLabs. Les prompts sont en anglais et décrivent le son complet.
2. Télécharge le résultat en MP3.
3. Donne-lui **exactement** le nom indiqué, en minuscules et sans accent.
4. Mets-le dans le dossier `sons`, juste à côté de `Biorush.html`.
5. Recharge le jeu en ajoutant `?sons` à la fin de l’adresse. Sur l’écran titre, le bouton **Sons** montre en vert les fichiers trouvés et permet de les écouter.

Les volumes de la musique et des effets se règlent dans le menu du jeu.

## Réglages conseillés

| | Effets | Ambiances | Musiques |
| --- | --- | --- | --- |
| Outil | ElevenLabs, Sound Effects | ElevenLabs, Sound Effects | Gemini ou Stable Audio |
| Durée | Celle indiquée | 30 s | 30 s |
| Boucle | Non | **Oui** | Le jeu enchaîne seul, avec un fondu |
| Fidélité au prompt | 50 à 60 % | 40 % | Sans objet |

- Prends le modèle d’effets le plus récent : ElevenLabs recommande la v3 et retire la v2 le 1er mars 2027.
- Un effet peut durer de 0,5 à 30 secondes. Pour les sons très courts, garde 0,5 s et coupe le silence au début s’il y en a un, sinon le jeu semblera en retard.
- Génère plusieurs versions et garde la plus sèche et la plus courte. Un son joué cent fois doit rester discret.
- Pour les musiques, coche la version instrumentale si l’option est proposée.

## Par quoi commencer

Ces dix fichiers changent le plus le jeu : `infection`, `combo_frappe`, `palier`, `pays_tombe`, `carte_distribuee`, `carte_pose`, `piece`, `victoire`, `musique_labo` et `musique_monde_1`.

## Plusieurs versions d’un même son

Quatre sons reviennent sans cesse : `infection`, `carte_pose`, `carte_distribuee` et `bouton`. Tu peux ajouter deux variantes de chacun, par exemple `infection_2.mp3` et `infection_3.mp3`. Le jeu en choisira une au hasard. Il modifie aussi la hauteur de certains sons tout seul, comme les pièces qui montent dans les aigus.

## En jeu, pendant le mois

### `infection.mp3`

Très souvent, à chaque « +1 ». Durée : 0,5 s. Variantes possibles.

```text
Tiny wet cartoon bubble pop, soft and rounded with a faint glassy ping at the end, single very short hit, close and dry, satisfying arcade game collect sound, no music, no reverb
```

### `combo_frappe.mp3`

Un combo éclate sur un pays. Durée : 1 s.

```text
Punchy arcade combo hit: tight low thump layered with a bright glass chime rising upward, juicy and rewarding, fast attack, short sparkling tail, single hit, no music
```

### `voyage.mp3`

Le virus arrive dans un nouveau pays. Durée : 1 s.

```text
Quick airy whoosh passing left to right like a tiny paper plane, ending on a small wet plop as it lands, light and playful, single sound, no music
```

### `pays_tombe.mp3`

Un pays bascule. Durée : 2 s.

```text
Heavy cinematic impact: deep sub boom with cracking stone and a low power-down groan, short dark rumbling tail, dramatic but stylized, single hit, no music, no voices
```

### `palier.mp3`

100, 1 000, 10 000 infectés, etc. Durée : 2 s.

```text
Big satisfying milestone burst: rising glass shimmer into a bright bell chord explosion with confetti sparkles, triumphant arcade reward, clean ending, no voices
```

### `objectif_atteint.mp3`

L’objectif du mois est atteint. Durée : 1,5 s.

```text
Bright success chime, three quick ascending marimba and glass notes in a minor key resolving upward, crisp and warm, mobile game level goal reached, no voices
```

### `pandemie_eclair.mp3`

4 continents touchés très vite. Durée : 3 s.

```text
Electric chain reaction: sizzling lightning arcs jumping fast across space, building in pitch, then a massive bright shockwave with a glittering tail, exciting jackpot feeling, no voices
```

### `depart.mp3`

Le virus plonge sur la planète. Durée : 2 s.

```text
Small creature diving from space: fast falling whistle that accelerates downward for one second, then a wet splashy impact with a low thud, stylized game sound, no music
```

### `debut_mois.mp3`

La grande page du mois apparaît. Durée : 1,5 s.

```text
Large calendar page slammed onto a wooden desk, heavy paper thud followed by a soft low gong shimmer, clean start of a new round, single hit, no voices
```

### `tic.mp3`

Les 5 derniers jours, si l’objectif manque. Durée : 0,5 s.

```text
Single dry mechanical clock tick, close microphone, crisp wood and metal, tense, no reverb, one tick only
```

### `quarantaine.mp3`

Un pays ferme ses frontières. Durée : 1,5 s.

```text
Heavy metal security gate slamming shut, followed by a short lock clunk, cold and industrial, single event, no alarm, no voices
```

### `alerte_remede.mp3`

Le remède atteint 25, 50 ou 75 %. Durée : 1,5 s.

```text
Clean laboratory notification: three soft rising electronic beeps on a glass medical machine, slightly worrying, sterile and precise, no voices
```

### `panique.mp3`

La panique dépasse 50 %. Durée : 2 s.

```text
Short tension riser: distant crowd murmur swelling with a trembling low string-like drone, nervous, cut off suddenly, no intelligible words, no music
```

### `confinement.mp3`

Confinement mondial. Durée : 4 s.

```text
City-wide shutdown: distant air raid siren winding down, large breakers switching off one after another, then an empty low hum, eerie and dramatic, no voices
```

### `info.mp3`

Une info défile. Durée : 0,5 s.

```text
Very soft teletype blip, two tiny muted electronic clicks, discreet newsroom ticker, quiet, no music
```

### `sabotage.mp3`

Tu sabotes un labo. Durée : 2 s.

```text
Glass laboratory flasks shattering, then a short fiery explosion with falling debris, punchy and stylized, no voices
```

### `se_cacher.mp3`

Le virus se cache. Durée : 2 s.

```text
Stealth activation: sound being sucked into a vacuum, reversed breath sliding down in pitch into a muffled underwater hush, mysterious, no music, no voices
```

## Cartes et labo

### `carte_distribuee.mp3`

Chaque carte distribuée. Durée : 0,5 s. Variantes possibles.

```text
Single playing card dealt fast onto a felt table, crisp paper snap and light slide, close and dry, casino card game, no music
```

### `carte_retournee.mp3`

Chaque carte retournée. Durée : 0,5 s.

```text
Single thick playing card flipped over, quick paper flick with a tiny magical glint at the end, dry and close, no music
```

### `carte_pose.mp3`

Tu poses une carte. Durée : 0,5 s. Variantes possibles.

```text
Thick card placed firmly on a table with a soft magnetic click, tactile and satisfying, dry, single hit, no music
```

### `noyau.mp3`

Tu choisis ton microbe. Durée : 1,5 s.

```text
Large glass capsule sealing shut: pneumatic hiss, wet organic squish inside, then a deep resonant lock thud, powerful selection sound, no voices
```

### `combo.mp3`

Un combo se forme. Durée : 1,5 s.

```text
Two elements snapping together: magnetic click, electric spark, then a warm ascending glass arpeggio, very rewarding, clean ending, no voices
```

### `conflit.mp3`

Un conflit se forme. Durée : 1 s.

```text
Unstable chemical reaction failing: short sour fizz with a dissonant low buzz, wobbling and unpleasant but not harsh, no voices
```

### `adn.mp3`

Une lettre d’ADN change. Durée : 0,6 s.

```text
Tiny plastic molecular pieces swapping places, two quick clicks with a small liquid blip, precise and scientific, no music
```

### `mutation.mp3`

La mutation commence. Durée : 2,5 s.

```text
Organic mutation: wet flesh stretching and bubbling, cells dividing faster and faster, pitch rising with energy, ending in suspense, stylized rather than gory, no voices
```

### `lettre.mp3`

Une lettre tombe dans le nom. Durée : 0,5 s.

```text
Single metal type letter stamped into a slot, short solid clack with a small musical ring, one hit, no reverb
```

## Boutique

### `achat.mp3`

Achat d’une carte. Durée : 1 s.

```text
Cash register micro sound: coin drop, soft drawer click and a bright confirming ding, short and cheerful, no voices
```

### `vente.mp3`

Vente d’une carte. Durée : 1 s.

```text
Card torn in two with a crisp paper rip, followed by a few coins falling on wood, short, no voices
```

### `piece.mp3`

Chaque pièce gagnée. Durée : 0,5 s.

```text
Single small gold coin clink, bright and clean with a very short ring, close and dry, arcade pickup, one coin only
```

### `fusion.mp3`

Deux cartes identiques fusionnent. Durée : 2 s.

```text
Two energy sources merging: rising magnetic hum, bright metallic fusion clang, then shimmering sparkles, powerful upgrade sound, no voices
```

### `relique.mp3`

Relique ou emplacement acheté. Durée : 2 s.

```text
Mysterious ancient artifact awakened: deep soft bell, whispering airy shimmer, a slow golden resonance, rare item reward, no words
```

### `renouveler.mp3`

Tu renouvelles la boutique. Durée : 1 s.

```text
Fast deck of cards shuffle, riffle and bridge, ending with a clean snap on the table, dry and close, no music
```

## Interface

### `bouton.mp3`

Clic sur un bouton. Durée : 0,5 s. Variantes possibles.

```text
Soft rubbery button press, muted low click, tactile, very short, clean interface sound, no reverb
```

### `survol.mp3`

Souris sur une carte. Durée : 0,5 s.

```text
Barely audible tiny paper brush with a faint high tick, extremely soft interface hover, very short, no reverb
```

### `refus.mp3`

Action impossible. Durée : 0,5 s.

```text
Short muted error: two low rubbery knocks, dull and soft, gently negative, not aggressive, no buzzer
```

### `transition.mp3`

Changement d’écran. Durée : 1 s.

```text
Hundreds of tiny bubbles opening outward in a quick soft wave, airy granular swoosh, smooth and clean, no music
```

### `page.mp3`

Un panneau s’ouvre. Durée : 0,6 s.

```text
Large sheet of thick paper sliding quickly across a desk, one clean swipe, close and dry
```

### `epingle.mp3`

Tu choisis le départ. Durée : 0,6 s.

```text
Map pin dropping fast and sticking into a cork board, short falling whistle and a firm stab, single hit, dry
```

## Grands moments

### `tampon.mp3`

Le tampon tombe sur le bilan. Durée : 0,8 s.

```text
Huge rubber stamp slammed hard on paper on a wooden desk, very heavy and satisfying, short room tail, single hit
```

### `victoire.mp3`

Mois réussi. Durée : 4 s.

```text
Triumphant arcade victory sting: punchy brass-like synth hits, glass arpeggio climbing, confetti pops and a bright final chord, slightly sinister minor flavor, no voices
```

### `defaite.mp3`

Partie perdue. Durée : 4 s.

```text
Defeat sting: descending detuned synth notes slowing like a dying machine, a last weak heartbeat, then silence, melancholic, no voices
```

### `remede_trouve.mp3`

Le remède est trouvé. Durée : 4 s.

```text
Laboratory breakthrough heard from the virus point of view: clean hopeful medical chime chord, then a sudden dissolving fizz and a falling dark drone, bittersweet defeat, no voices
```

### `vitesse_lumiere.mp3`

Voyage vers une autre planète. Durée : 8 s.

```text
Spaceship light speed jump: engine charging with rising hum for two seconds, a violent boom into hyperspace, three seconds of roaring star tunnel wind, then a sudden deceleration impact at 5 seconds and a calm wide shimmering arrival, cinematic, no voices
```

### `fusee.mp3`

Secret EGGMOON : la fusée décolle. Durée : 4 s.

```text
Vintage 1960s moon rocket launch heard from a distance: ignition crackle, deep roaring thrust rising then fading into space, warm analog recording character, no voices
```

### `lune.mp3`

Secret EGGMOON : premier cas sur la Lune. Durée : 3 s.

```text
Quiet wonder on the Moon: one soft footstep in powdery dust, a small vintage radio beep, then a wide magical glass chord blooming in silence, no voices
```

## Musiques

Elles partagent presque toutes la même tonalité pour s’enchaîner naturellement. Le jeu change de musique quand l’épidémie grandit.

Toutes durent 30 secondes. Le jeu les fait boucler tout seul : il reprend le début à la 24e seconde, avec un court fondu. Garde le tempo indiqué, il est choisi pour que la reprise tombe en rythme. Ne coupe pas la fin du fichier.

### `musique_titre.mp3`

Écran titre. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. Dark playful electronic theme for a stylized virus strategy card game. 90 BPM, D minor. Plucky glass marimba hook, warm analog bass, soft trip-hop drums, bubbling laboratory textures, a catchy mysterious melody that returns. Mischievous and elegant, not horror. Steady energy from start to finish, no fade in, no fade out, seamless game loop. No vocals.
```

### `musique_labo.mp3`

Labo, mutation et boutique. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. Relaxed focus music for building a deck in a secret laboratory. 80 BPM, D minor. Mellow lo-fi drums, round sub bass, muted electric piano chords, small glass and droplet percussion, sparse melody that leaves space for thinking. Cozy, clever, slightly suspicious. Constant level, no big drops, no fade in or fade out, seamless game loop. No vocals.
```

### `musique_monde_1.mp3`

Pendant le mois, sous 30 000 infectés environ. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. Slow patient tension for the beginning of an outbreak seen from space. 70 BPM, D minor. Deep soft heartbeat kick, wide dark ambient pads, one distant plucked synth motif, very few elements, lots of space. Quiet, curious and ominous. Even intensity, no climax, no fade in or fade out, seamless game loop. No vocals.
```

### `musique_monde_2.mp3`

Jusqu’à 150 millions d’infectés environ. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. The outbreak spreads worldwide. 100 BPM, D minor. Pulsing analog bass sequence, tight electronic drums, ticking percussion, staccato strings, the plucked synth motif becoming insistent. Determined, addictive, rising tension with steady energy. No fade in or fade out, seamless game loop. No vocals.
```

### `musique_monde_3.mp3`

Au-delà : pandémie. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. Full global pandemic, euphoric and dangerous. 130 BPM, D minor. Driving kick, aggressive arpeggiated synth bass, big choir-like synth pads without words, fast glass arpeggios, powerful drum fills every four bars. Huge arcade adrenaline, the player is winning. Constant high energy, no fade in or fade out, seamless game loop. No vocals.
```

### `musique_planete.mp3`

Début du mois sur les autres planètes. Durée : 30 s.

```text
Instrumental only, 30 seconds. The full groove starts on the first beat, no intro, no outro. Arrival on an unknown alien planet. 70 BPM, F sharp minor. Strange detuned bells, breathing synthetic pads, slow tribal electronic percussion, a curious theremin-like lead, deep sub pulses. Wonder mixed with threat, retro science fiction. Even intensity, no fade in or fade out, seamless game loop. No vocals.
```

## Ambiances

Elles sont jouées doucement sous la musique. Active la boucle.

### `ambiance_labo.mp3`

Sous la musique du labo. Durée : 30 s.

```text
Quiet secret laboratory room tone: soft ventilation hum, liquid gently bubbling in glass flasks, occasional distant drop, calm and steady, no beeps, no voices, no music, seamless loop
```

### `ambiance_monde.mp3`

Sous la musique du globe. Durée : 30 s.

```text
Deep space ambience from orbit: very low soft drone, faint shimmering cosmic dust, slow airy movement, calm and vast, no melody, no impacts, no voices, seamless loop
```

## Sources

Limites vérifiées dans la documentation d’ElevenLabs : [effets sonores](https://elevenlabs.io/docs/overview/capabilities/sound-effects), [création d’un effet](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert), [longueur des prompts](https://help.elevenlabs.io/hc/en-us/articles/25735182995985-What-is-Sound-Effects), [conseils pour la musique](https://elevenlabs.io/docs/overview/capabilities/music/best-practices).
