// Contenu du jeu. Tout est fictif : ce sont des règles de jeu, pas de la biologie applicable.
(function(root){
const TAGS={Furtif:'#8a63f0',Lytique:'#e8283f',Symbiotique:'#3fb052',Oxydant:'#ff7a2b',Acide:'#f2d21b','Aérien':'#8fd3f2',Aquatique:'#12a5a0','Mutagène':'#c23bd6'};
// nom affiché d'une famille ; en anglais, src/langue.js remplit cette table
const FAM={},TN=t=>FAM[t]||t;
const STATS={inf:'Contagion',let:'Mortalité',fur:'Discrétion',air:'Air',mer:'Mer',sol:'Terre'};
const CORES=[
 {id:'bacterie',name:'Bacille',lat:'Fluvibacter ubiquis',s:{inf:4,let:1,fur:1,sol:3,mer:2},tags:['Aquatique'],txt:'Solide et régulier. Voyage par la terre et la mer.'},
 {id:'virus',name:'Virus',lat:'Celerivirus mutans',s:{inf:5,let:2,fur:0,air:3,sol:1},tags:['Mutagène'],txt:'Très rapide. 4 mutations au choix au lieu de 3.',sp:'drift2'},
 {id:'retro',name:'Rétrovirus',lat:'Tacitivirus latens',s:{inf:3,let:2,fur:4,air:1,sol:2},tags:['Furtif'],txt:'Très discret. 1 modification d’ADN en plus par mois.',sp:'edit'},
 {id:'spore',name:'Spore',lat:'Ventospora nomas',s:{inf:3,let:1,fur:2,air:2,mer:3},tags:['Aérien'],txt:'Voyage bien. Ni le chaud ni le froid ne la freinent.',sp:'climat'},
 {id:'prion',name:'Prion',lat:'Plicatus tardus',s:{inf:2,let:4,fur:3,sol:3},tags:['Oxydant'],txt:'Lent et mortel. Les morts rapportent le double de pièces.',sp:'mort2'},
 {id:'phage',name:'Bactériophage',lat:'Hexapodovirus rapax',s:{inf:4,let:3,fur:0,mer:2,sol:2},tags:['Lytique'],txt:'Infections ×1,5 quand tous tes emplacements sont remplis.',sp:'plein'}
];
// r = rareté 1..3 ; sp = effet spécial [type, ...params]
const M=(id,name,tags,r,s,sp)=>({id,name,tags,r,s:s||{},sp:sp||null});
const MOLS=[
 M('capx','Cryptosine',['Furtif'],1,{fur:3,inf:1}),
 M('protea','Protéolysine',['Lytique'],1,{let:2,inf:1}),
 M('lipide','Hydrolipide',['Aquatique'],1,{mer:3,fur:1}),
 M('toxo','Acidotoxine',['Lytique','Acide'],1,{let:4}),
 M('flag','Flagelline',['Aquatique'],1,{mer:2,sol:2}),
 M('aero','Aérosoline',['Aérien'],1,{air:3,inf:1}),
 M('perox','Péroxydase',['Oxydant'],1,{inf:2,let:1}),
 M('citr','Citrase',['Acide'],1,{inf:3,fur:-1}),
 M('comm','Commensaline',['Symbiotique'],1,{let:-3,inf:2,fur:1}),
 M('muta','Mutagénine',['Mutagène'],1,{inf:1},['add',.4]),
 M('adhe','Adhésine',['Symbiotique'],1,{inf:3}),
 M('plume','Plumuline',['Aérien'],1,{air:2,fur:2}),
 M('ferr','Ferroxydase',['Oxydant'],1,{let:2,sol:2}),
 M('voile','Vélamine',['Furtif'],1,{fur:4,inf:-1}),
 M('halo','Halophiline',['Acide','Aquatique'],1,{mer:2,inf:1}),
 M('spic','Spiculine',['Mutagène','Aérien'],1,{air:2,inf:1}),
 M('hemo','Hémolysine',['Lytique'],2,{let:2},['perTag','Lytique',.3]),
 M('nebu','Nébuline',['Aérien','Furtif'],2,{air:2,fur:2},['perTag','Aérien',.25]),
 M('abys','Bathyline',['Aquatique'],2,{mer:3},['perTag','Aquatique',.3]),
 M('ombr','Umbrase',['Furtif'],2,{fur:2},['perTag','Furtif',.3]),
 M('pyro','Pyroxydase',['Oxydant'],2,{inf:1},['perTag','Oxydant',.35]),
 M('vitr','Vitriolase',['Acide'],2,{let:1},['perTag','Acide',.35]),
 M('mutu','Mutualine',['Symbiotique'],2,{inf:2,let:-2},['perTag','Symbiotique',.35]),
 M('chao','Stochastine',['Mutagène'],2,{},['rand',1,3]),
 M('tele','Télomérase',['Symbiotique','Mutagène'],2,{inf:1},['grow',.15]),
 M('noma','Pandémine',['Aérien','Aquatique'],2,{air:1,mer:1,sol:1},['hubs',6,1.8]),
 M('fauc','Nécrosine',['Lytique','Oxydant'],2,{let:3},['letMin',9,2]),
 M('dorm','Latentine',['Furtif','Symbiotique'],2,{fur:3,let:-2},['letMax',2,1.8]),
 M('mimo','Mimétase',['Mutagène'],2,{},['copy']),
 M('soli','Vacuoline',['Acide'],2,{inf:2},['empty',.5]),
 M('aura','Auriférine',['Oxydant'],2,{inf:1},['money',1]),
 M('synap','Caténase',['Furtif','Acide'],2,{fur:2,inf:1},['chain',.05]),
 M('catal','Catalysine',['Oxydant','Mutagène'],3,{inf:1},['react',.35]),
 M('hydre','Cascadine',['Lytique','Mutagène'],3,{let:2,inf:2},['collapse',.12]),
 M('leviat','Thalassine',['Aquatique','Symbiotique'],3,{mer:4,inf:2},['x',1.5]),
 M('icare','Stratosine',['Aérien','Oxydant'],3,{air:5,let:2},['x',1.5]),
 M('fant','Spectrine',['Furtif','Aérien'],3,{fur:5,air:1},['x',1.5]),
 M('ouro','Inversine',['Symbiotique','Lytique'],3,{inf:2},['conflict']),
 M('singu','Primase',['Acide','Mutagène'],3,{},['first',2.2]),
 M('zero','Thanatine',['Lytique','Furtif'],3,{let:3,fur:3},['x',1.7])
];
const EDITIONS=[
 {id:'',name:'',w:70,txt:''},
 {id:'cristal',name:'Cristalline',w:11,txt:'+50 % d’infections'},
 {id:'irradie',name:'Irradiée',w:9,txt:'une famille en plus'},
 {id:'instable',name:'Instable',w:6,txt:'×1,6, mais −1 Discrétion et +2 Mortalité'},
 {id:'doree',name:'Dorée',w:4,txt:'+2 pièces par mois réussi'}
];
// Réactions fixes. Les autres paires peuvent devenir des anomalies propres à la seed.
const REACT=[
 ['Furtif','Mutagène','Incubation fantôme',1.8],['Aérien','Aquatique','Double migration',1.7],
 ['Lytique','Acide','Fonte cellulaire',1.8],['Oxydant','Lytique','Combustion interne',1.8],
 ['Symbiotique','Furtif','Hôte parfait',1.7],['Mutagène','Oxydant','Dérive radicalaire',1.7],
 ['Aérien','Acide','Pluie corrosive',1.7],['Aquatique','Symbiotique','Récif vivant',1.7],
 ['Aérien','Furtif','Brume silencieuse',1.6],
 ['Lytique','Symbiotique','Rejet mutuel',.5],['Oxydant','Aquatique','Extinction chimique',.6],
 ['Acide','Symbiotique','Dénaturation',.6],['Lytique','Furtif','Signal d’alarme',.7]
];
const RELICS=[
 {id:'fiole',name:'Éprouvette fêlée',cost:5,txt:'+50 % d’infections'},
 {id:'masque',name:'Masque troué',cost:5,txt:'Voyage +2'},
 {id:'ancre',name:'Ballast de cargo',cost:5,txt:'Voyage +2'},
 {id:'hazmat',name:'Combinaison percée',cost:6,txt:'+1 action par mois'},
 {id:'centri',name:'Centrifugeuse',cost:6,txt:'+2 modifications d’ADN par mois'},
 {id:'frigo',name:'Glacière de voyage',cost:5,txt:'Ignore les climats'},
 {id:'journal',name:'Rapport brûlé',cost:6,txt:'L’alerte monte 30 % moins vite'},
 {id:'compteur',name:'Agitateur magnétique',cost:7,txt:'Chaque combo actif : ×1,15'},
 {id:'cage',name:'Portoir incomplet',cost:6,txt:'×1,4 si un emplacement est vide'},
 {id:'sablier',name:'Budget gelé',cost:6,txt:'Les chercheurs vont 20 % moins vite'},
 {id:'loupe',name:'Solution tampon',cost:6,txt:'Les conflits divisent deux fois moins'},
 {id:'banque',name:'Brevet déposé',cost:6,txt:'+3 pièces par mois réussi'},
 {id:'domino',name:'Billet tour du monde',cost:7,txt:'La chaîne rapporte le double'},
 {id:'bouton',name:'Effet domino',cost:7,txt:'Chaque pays qui tombe renforce les foyers de 10 %'},
 {id:'codex',name:'Carnet de séquences',cost:7,txt:'Chaque code ADN actif : ×1,15'},
 {id:'miroir',name:'Miroir chiral',cost:8,txt:'×1,5 si deux codes ADN sont identiques'},
 {id:'passe',name:'Double passeport',cost:7,txt:'Départ dans 2 pays'},
 {id:'cloche',name:'Cloche de verre',cost:8,txt:'×2 si Mortalité < Contagion'},
 {id:'os',name:'Registre des décès',cost:8,txt:'Les morts rapportent le double de pièces'},
 {id:'trou',name:'Congélateur plein',cost:9,txt:'+25 % d’infections par molécule en réserve'}
];
// capitale, pays, lat, lon, population de la région (M), continent, climat, développement, île, capitale ?
const POP=8.3e9; // population mondiale, estimation fin 2026
// époques, de la plus facile à la plus dure. lab : vitesse du remède ; f : force des combos quand les soins manquent ; mer : pas encore d'avions de ligne
const ERES=[
 {id:'1900',de:1900,a:1929,niv:'Très facile',lab:.33,f:2.6,mer:1,txt:'Presque aucun laboratoire'},
 {id:'1930',de:1930,a:1959,niv:'Facile',lab:.41,f:2.35,mer:1,txt:'Quelques laboratoires, soins limités'},
 {id:'1960',de:1960,a:1989,niv:'Moyen',lab:.49,f:2.1,txt:'Recherche organisée, médecine moderne'},
 {id:'1990',de:1990,a:2019,niv:'Difficile',lab:.6,f:1.8,txt:'Laboratoires connectés'},
 {id:'2020',de:2020,a:2029,niv:'Très difficile',lab:.74,f:1.52,txt:'Remède très rapide, soins partout'},
 // la Terre du futur ne sort jamais au hasard : il faut la choisir
 {id:'2400',de:2400,a:2499,niv:'Presque impossible',lab:.95,f:1.2,futur:1,cv:.02,txt:'Des IA cherchent le remède jour et nuit'}];
// population mondiale en milliards, arrondie, reliée par des droites
const PEUPLE=[[1900,1.65],[1930,2.07],[1950,2.5],[1960,3.02],[1970,3.69],[1980,4.44],[1990,5.32],[2000,6.15],[2010,6.99],[2020,7.89],[2026,8.3],[2030,8.57],[2400,12],[2500,12.6]];
const HUBS=[['Washington',"États-Unis",38.9,-77,200,'AmN','t',.95,0,1],
 ['Los Angeles',"États-Unis",36,-115,145,'AmN','t',.95,0,0],
 ['Ottawa',"Canada",47,-78,30,'AmN','f',.9,0,1],
 ['Whitehorse',"Canada",60,-125,11,'AmN','f',.85,0,0],
 ['Mexico',"Mexique",19.4,-99,132,'AmN','c',.5,0,1],
 ['Guatemala',"Guatemala",14.6,-90.5,50,'AmN','c',.3,0,1],
 ['La Havane',"Cuba",22.5,-80,45,'AmN','c',.45,1,1],
 ['Nuuk',"Groenland",65,-50,.06,'AmN','f',.7,1,1],
 ['Bogota',"Colombie",4.7,-74,54,'AmS','c',.45,0,1],
 ['Caracas',"Venezuela",8.5,-66,29,'AmS','c',.4,0,1],
 ['Lima',"Pérou",-11,-76,53,'AmS','t',.42,0,1],
 ['Brasilia',"Brésil",-13,-49,213,'AmS','c',.55,0,1],
 ['La Paz',"Bolivie",-17,-66,19,'AmS','t',.3,0,1],
 ['Santiago',"Chili",-33.4,-70.6,20,'AmS','t',.7,0,1],
 ['Buenos Aires',"Argentine",-34.6,-60,56,'AmS','t',.6,0,1],
 ['Londres',"Royaume-Uni",52,-1,70,'Eur','t',.95,1,1],
 ['Dublin',"Irlande",53.3,-7,5,'Eur','t',.95,1,1],
 ['Reykjavik',"Islande",64.6,-19,.4,'Eur','f',1,1,1],
 ['Paris',"France",48,2.4,69,'Eur','t',.95,0,1],
 ['Bruxelles',"Belgique",51,5,30,'Eur','t',.97,0,1],
 ['Lisbonne',"Portugal",39.5,-8,11,'Eur','t',.8,0,1],
 ['Madrid',"Espagne",40.4,-3.7,49,'Eur','t',.85,0,1],
 ['Rome',"Italie",42.5,12.5,59,'Eur','t',.85,0,1],
 ['Berlin',"Allemagne",51.5,11,93,'Eur','t',1,0,1],
 ['Oslo',"Norvège",61,9,6,'Eur','f',1,0,1],
 ['Stockholm',"Suède",61,16,17,'Eur','f',1,0,1],
 ['Varsovie',"Pologne",52,21,54,'Eur','f',.75,0,1],
 ['Athènes',"Grèce",41,23,40,'Eur','t',.7,0,1],
 ['Kiev',"Ukraine",50,31,48,'Eur','f',.55,0,1],
 ['Moscou',"Russie",56,38,105,'Eur','f',.7,0,1],
 ['Ankara',"Turquie",39.5,33,88,'Asi','t',.6,0,1],
 ['Novossibirsk',"Russie",58,83,30,'Asi','f',.6,0,0],
 ['Iakoutsk',"Russie",64,127,9,'Asi','f',.45,0,0],
 ['Rabat',"Maroc",32.5,-6.5,43,'Afr','c',.4,0,1],
 ['Alger',"Algérie",33,3,60,'Afr','c',.4,0,1],
 ['Tripoli',"Libye",28,16,8,'Afr','c',.35,0,1],
 ['Le Caire',"Égypte",28.5,31,118,'Afr','c',.4,0,1],
 ['Khartoum',"Soudan",15.5,32.5,63,'Afr','c',.12,0,1],
 ['Dakar',"Sénégal",14.5,-14.5,40,'Afr','c',.2,0,1],
 ['Bamako',"Mali",15,-4,75,'Afr','c',.08,0,1],
 ['Accra',"Ghana",7.5,-1.5,68,'Afr','c',.25,0,1],
 ['Abuja',"Nigeria",9,7.5,265,'Afr','c',.22,0,1],
 ['N’Djamena',"Tchad",13,17,21,'Afr','c',.06,0,1],
 ['Yaoundé',"Cameroun",4.5,12.5,38,'Afr','c',.18,0,1],
 ['Addis-Abeba',"Éthiopie",9,39,160,'Afr','c',.13,0,1],
 ['Nairobi',"Kenya",-1,37,110,'Afr','c',.27,0,1],
 ['Kinshasa',"RD Congo",-4,18,113,'Afr','c',.07,0,1],
 ['Kampala',"Ouganda",0,31,70,'Afr','c',.12,0,1],
 ['Luanda',"Angola",-11,17,40,'Afr','c',.2,0,1],
 ['Lusaka',"Zambie",-15,28,60,'Afr','c',.17,0,1],
 ['Pretoria',"Afrique du Sud",-27,26,72,'Afr','t',.55,0,1],
 ['Antananarivo',"Madagascar",-19,47,33,'Afr','c',.08,1,1],
 ['Riyad',"Arabie saoudite",24.7,46,60,'Asi','c',.7,0,1],
 ['Bagdad',"Irak",33.3,43,80,'Asi','c',.35,0,1],
 ['Sanaa',"Yémen",15.5,46,42,'Asi','c',.06,0,1],
 ['Téhéran',"Iran",34,53,93,'Asi','c',.5,0,1],
 ['Kaboul',"Afghanistan",34.5,67,45,'Asi','t',.05,0,1],
 ['Tachkent',"Ouzbékistan",41,64,58,'Asi','t',.4,0,1],
 ['Astana',"Kazakhstan",50,70,21,'Asi','f',.55,0,1],
 ['Islamabad',"Pakistan",30.5,71,258,'Asi','c',.22,0,1],
 ['New Delhi',"Inde",25,78,880,'Asi','c',.42,0,1],
 ['Hyderabad',"Inde",16,78,600,'Asi','c',.42,0,0],
 ['Dacca',"Bangladesh",24,90,212,'Asi','c',.25,0,1],
 ['Pékin',"Chine",38,114,700,'Asi','t',.85,0,1],
 ['Chengdu',"Chine",30,105,710,'Asi','t',.75,0,0],
 ['Oulan-Bator',"Mongolie",47,105,4,'Asi','f',.4,0,1],
 ['Séoul',"Corée du Sud",37.5,127.5,78,'Asi','t',1,0,1],
 ['Tokyo',"Japon",36,139,122,'Asi','t',1,1,1],
 ['Hanoï',"Viêt Nam",19,105,110,'Asi','c',.45,0,1],
 ['Bangkok',"Thaïlande",15,101,130,'Asi','c',.5,0,1],
 ['Kuala Lumpur',"Malaisie",4,102,42,'Océ','c',.7,0,1],
 ['Jakarta',"Indonésie",-6.8,108,190,'Océ','c',.42,1,1],
 ['Nusantara',"Indonésie",0,114,100,'Océ','c',.35,1,1],
 ['Manille',"Philippines",14,121,118,'Océ','c',.38,1,1],
 ['Port Moresby',"Papouasie",-6,144,11,'Océ','c',.08,1,1],
 ['Canberra',"Australie",-33,147,20,'Océ','t',.95,1,1],
 ['Darwin',"Australie",-20,131,8,'Océ','c',.9,1,0],
 ['Wellington',"Nouvelle-Zélande",-40,175,5,'Océ','t',.95,1,1]].map(a=>({name:a[0],pays:a[1],lat:a[2],lon:a[3],pop:a[4],cont:a[5],clim:a[6],dev:a[7],ile:!!a[8],cap:!!a[9]}));
const MONTHS=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'];
// cartes mutation : cible 'souche', 'mol' (à poser sur une molécule) ou 'monde' ; morceau du nom au début (p) ou à la fin (s), lettre du variant, marque visible sur le microbe
const BONUS=[
 ['ailes','Voie aérienne','+2 Voyage','souche',{s:{air:2}},'p','Aéro','A','cils'],
 ['branchies','Voie marine','+2 Voyage','souche',{s:{mer:2}},'p','Hydro','H','goutte'],
 ['racines','Voie terrestre','+2 Voyage','souche',{s:{sol:2}},'s','rhize','R','cils'],
 ['cape','Camouflage','+3 Discrétion','souche',{s:{fur:3}},'p','Crypto','C','voile'],
 ['fievre','Transmission rapide','+2 Contagion','souche',{s:{inf:2}},'p','Tachy','T','epine'],
 ['croc','Virulence','+2 Mortalité, +80 % d’infections','souche',{s:{let:2},add:0.8},'s','toxe','X','epine'],
 ['sommeil','Forme douce','−3 Mortalité','souche',{s:{let:-3}},'s','dormine','D','voile'],
 ['helice','Double hélice','+3 modifications d’ADN','souche',null,'s','gène','G','bulbe'],
 ['greffe','Insertion de code','Écrit un code ADN actif dans l’ADN','souche',null,'s','plaste','P','bulbe'],
 ['bis','Réplication','+1 niveau à une molécule','mol',null,'p','Poly','B','bulbe'],
 ['cristal','Cristallisation','Rend une molécule Cristalline','mol','cristal','s','lite','L','cristal'],
 ['prisme','Irradiation','Rend une molécule Irradiée','mol','irradie','p','Radio','I','cristal'],
 ['dorure','Dorure','Rend une molécule Dorée','mol','doree','p','Auro','O','dore'],
 ['surcharge','Instabilité','Rend une molécule Instable','mol','instable','p','Hyper','U','epine'],
 ['teinte','Recombinaison','Ajoute une famille à une molécule','mol','teinte','p','Chromo','K','goutte'],
 ['archives','Résistance','Le remède recule de 10 %','monde',null,'s','stat','S','cristal'],
 ['pistes','Fausse piste','L’alerte retombe de moitié','monde',null,'p','Pseudo','F','voile'],
 ['soute','Passagers clandestins','3 nouveaux pays contaminés','monde',null,'s','phore','V','cils'],
 ['prime','Fonds occultes','+8 pièces','monde',null,'p','Argyro','E','dore'],
 ['vol','Échantillon volé','Une molécule gratuite, jamais commune','monde',null,'p','Xéno','N','goutte'],
 ['caisse','Colis scellé','Une relique gratuite','monde',null,'s','cyste','Y','dore']
].map(a=>({id:a[0],name:a[1],txt:a[2],on:a[3],fx:a[4],at:a[5],aff:a[6],let:a[7],vis:a[8]}));
const TRAITS=[['reseau','Monde connecté','Voyage +1',{air:1}],['dense','Foules serrées','Contagion +2',{inf:2}],['mers','Océans sans fin','Voyage +3',{mer:3}],['nuit','Nuit éternelle','Discrétion +3',{fur:3}],['vents','Vents violents','Voyage +2',{air:2}],['savants','Savants rares','Le remède avance 25 % moins vite',null],['orage','Orages d’ADN','+1 modification d’ADN par mois',null],['marche','Marché libre','+2 pièces par mois',null],['calme','Peuple serein','La panique monte 2 fois moins vite',null]].map(a=>({id:a[0],name:a[1],txt:a[2],s:a[3]}));
const EVENTS=[
 {id:'rien',name:'Calme plat',txt:'Aucun effet ce mois-ci.'},
 {id:'festival',name:'Festival mondial',txt:'Voyage +3'},{id:'greve',name:'Grève des ports',txt:'Les bateaux voyagent 2 fois moins'},
 {id:'froid',name:'Vague de froid',txt:'Les pays chauds deviennent tempérés'},{id:'canicule',name:'Canicule',txt:'Les pays tempérés deviennent chauds'},
 {id:'panne',name:'Panne des réseaux',txt:'L’alerte monte 2 fois moins vite'},{id:'exode',name:'Exode',txt:'Voyage +3'},
 {id:'fuite',name:'Fuite de labo',txt:'Un combo ×1,3 en plus'},{id:'soldes',name:'Marché noir',txt:'+4 pièces si l’objectif est atteint'},
 {id:'peur',name:'Panique',txt:'L’alerte monte 40 % plus vite'},{id:'marees',name:'Grandes marées',txt:'Voyage +3'},
 {id:'orage',name:'Orage ionique',txt:'Chaque carte Oxydant : +30 % d’infections'}
];
const BOSSES=[
 {id:'quar',name:'Quarantaine totale',txt:'L’alerte grimpe partout d’un coup'},
 {id:'ciel',name:'Ciel fermé',txt:'Aucune route aérienne',old:'Dirigeables au sol'},{id:'ports',name:'Blocus maritime',txt:'Aucune route maritime'},
 {id:'vaccin',name:'Vaccin ciblé',txt:'Ta famille la plus présente ne compte plus'},{id:'mur',name:'Frontières closes',txt:'Aucune route terrestre'},
 {id:'genome',name:'Ciseaux génétiques',txt:'Les codes ADN sont inactifs',old:'Rayons X'},{id:'court',name:'Réponse éclair',txt:'Les chercheurs vont 2 fois plus vite'},
 {id:'silence',name:'Réactif inerte',txt:'Les combos sont divisés par 2'},
 {id:'gel',name:'Paillasse gelée',txt:'Ta carte la plus à gauche ne compte pas'},{id:'radio',name:'Surveillance totale',txt:'Aucune action ce mois-ci'}
];
// kits de départ : ils ne changent aucun tirage de la seed
const KITS=[
 {id:'std',name:'Labo standard',txt:'Le départ normal',cond:'Toujours disponible'},
 {id:'contre',name:'Contrebandier',txt:'+6 pièces, mais 3 emplacements au lieu de 4',cond:'Réussis le mois de mars'},
 {id:'collec',name:'Collectionneur',txt:'1 relique au départ, mais des objectifs 15 % plus hauts',cond:'Atteins le mois de septembre'},
 {id:'gene',name:'Généticien',txt:'ADN dès janvier et 3 modifications en plus, mais 4 pièces de moins',cond:'Termine la Terre'}
];
const NOMS=['Morvex','Kelvara','Zorbax','Osmira','Valkyn','Nérovir','Talvine','Lumbrax','Thorvine','Virelle','Kordova','Selmyra','Brumavir','Ravinia','Oxalie','Nosmir'];
// départ direct sur une autre planète : la vitesse des labos est celle d'une époque
const ASTRES=[null,{niv:'Moyen',ere:'1960',f:.8,l:1.4},{niv:'Difficile',ere:'1990',f:.68,l:1.6},{niv:'Très difficile',ere:'2020',f:.7,l:1.4},{niv:'Aléatoire',ere:'2020',f:1,l:1}];
// planète aléatoire : un type, une population tirée entre 10^lo et 10^hi. l : remède, f : combos, res : contagion, pan : panique, imm : familles sans combo, g : taille à l'écran
const SAUVAGES=[
 {id:'vierge',name:'Monde sauvage',txt:'Presque aucun chercheur',niv:'Facile',n:2,lo:7.5,hi:9.7,l:.5,f:1.5,res:1,pan:1,imm:1,g:1},
 {id:'geante',name:'Planète géante',txt:'Une foule immense à contaminer',niv:'Moyen',n:3,lo:11,hi:12.8,l:1.3,f:.62,res:1,pan:1,imm:1,g:1.08},
 {id:'micro',name:'Micro-planète',txt:'Peu d’habitants, mais très résistants',niv:'Difficile',n:4,lo:5.1,hi:6.6,l:1.45,f:.7,res:.8,pan:1,imm:2,g:.68},
 {id:'ruche',name:'Planète-ruche',txt:'La panique monte 2 fois plus vite',niv:'Difficile',n:4,lo:13.3,hi:15,l:1.3,f:.47,res:1,pan:2,imm:1,g:1.12},
 {id:'savante',name:'Planète savante',txt:'Chercheurs super avancés, présents partout',niv:'Très difficile',n:5,lo:8.5,hi:10.6,l:1.15,f:.85,res:1,pan:1,imm:1,g:1}];
root.DATA={TN,SAUVAGES,ASTRES,TAGS,STATS,CORES,MOLS,EDITIONS,REACT,RELICS,HUBS,POP,ERES,PEUPLE,TRAITS,MONTHS,BONUS,EVENTS,BOSSES,KITS,NOMS};
})(typeof window!=='undefined'?window:globalThis);
