/* ---------- quiz du jour ----------
   Banque intégrée : [catégorie, question, [bonne réponse, leurre, leurre, leurre], explication].
   La bonne réponse est toujours écrite en premier ; l'ordre est mélangé à l'affichage.
   L'identifiant d'une question est sa position : ajouter les nouvelles questions À LA FIN. */
const QUIZ_CATS = {
  sci: ['🔬', 'Sciences'], hist: ['🏛️', 'Histoire'], geo: ['🌍', 'Géographie'], lang: ['✒️', 'Langue'],
  body: ['🫀', 'Corps et santé'], nat: ['🌿', 'Nature'], space: ['🪐', 'Espace'], art: ['🎨', 'Arts et culture'],
  eco: ['💶', 'Argent et société'], logic: ['🧩', 'Logique'], world: ['🗺️', 'Tour du monde'], sport: ['⚽', 'Sport'], food: ['🥗', 'Nutrition'],
};
const QUIZ_BANK = [
  // Sciences
  ['sci', 'Quel est le symbole chimique de l\'or ?', ['Au', 'Or', 'Ag', 'Go'], 'Au vient du latin « aurum ». Ag est l\'argent (« argentum »).'],
  ['sci', 'À quelle température l\'eau bout-elle au niveau de la mer ?', ['100 °C', '90 °C', '110 °C', '120 °C'], 'En altitude, la pression baisse et l\'eau bout plus tôt : vers 85 °C au sommet du mont Blanc.'],
  ['sci', 'Quel gaz les plantes absorbent-elles pour la photosynthèse ?', ['Le dioxyde de carbone', 'L\'oxygène', 'L\'azote', 'L\'hélium'], 'Elles captent le CO₂ et rejettent de l\'oxygène grâce à la lumière.'],
  ['sci', 'Quelle est la vitesse approximative de la lumière dans le vide ?', ['300 000 km/s', '30 000 km/s', '3 000 km/s', '3 millions de km/s'], 'Exactement 299 792 km/s : la lumière du Soleil met environ 8 minutes à nous parvenir.'],
  ['sci', 'Quel est l\'élément le plus abondant dans l\'atmosphère terrestre ?', ['L\'azote', 'L\'oxygène', 'Le dioxyde de carbone', 'L\'argon'], 'L\'air contient environ 78 % d\'azote et 21 % d\'oxygène.'],
  ['sci', 'Qui a formulé la théorie de la relativité ?', ['Albert Einstein', 'Isaac Newton', 'Niels Bohr', 'Marie Curie'], 'Relativité restreinte en 1905, générale en 1915.'],
  ['sci', 'Quelle est la formule chimique de l\'eau ?', ['H₂O', 'CO₂', 'O₂', 'H₂O₂'], 'Deux atomes d\'hydrogène et un d\'oxygène. H₂O₂ est l\'eau oxygénée.'],
  ['sci', 'Quelle unité mesure l\'intensité d\'un courant électrique ?', ['L\'ampère', 'Le volt', 'Le watt', 'L\'ohm'], 'Le volt mesure la tension, le watt la puissance et l\'ohm la résistance.'],
  ['sci', 'Quel est le seul métal liquide à température ambiante ?', ['Le mercure', 'Le plomb', 'L\'aluminium', 'Le zinc'], 'Le mercure fond à −39 °C. Le gallium, lui, fond dans la main (29,8 °C).'],
  ['sci', 'Qui a découvert la pénicilline en 1928 ?', ['Alexander Fleming', 'Louis Pasteur', 'Robert Koch', 'Edward Jenner'], 'Fleming a remarqué qu\'une moisissure tuait les bactéries de ses boîtes de culture.'],
  ['sci', 'Combien d\'éléments compte le tableau périodique aujourd\'hui ?', ['118', '92', '104', '150'], 'Les éléments au-delà de l\'uranium (92) ont été créés en laboratoire.'],
  ['sci', 'Quel est le pH d\'une solution neutre à 25 °C ?', ['7', '0', '1', '14'], 'En dessous de 7 c\'est acide, au-dessus c\'est basique.'],
  ['sci', 'Quelle particule porte une charge électrique négative ?', ['L\'électron', 'Le proton', 'Le neutron', 'Le photon'], 'Le proton est positif, le neutron neutre.'],
  ['sci', 'Qui a reçu deux prix Nobel dans deux sciences différentes ?', ['Marie Curie', 'Albert Einstein', 'Linus Pauling', 'Pierre Curie'], 'Physique en 1903, chimie en 1911. Linus Pauling a eu chimie et paix.'],
  ['sci', 'Que mesure l\'échelle de Richter ?', ['La magnitude des séismes', 'La force du vent', 'La dureté des minéraux', 'L\'acidité'], 'La dureté des minéraux, c\'est l\'échelle de Mohs ; le vent, l\'échelle de Beaufort.'],
  // Histoire
  ['hist', 'En quelle année a eu lieu la prise de la Bastille ?', ['1789', '1792', '1776', '1815'], 'Le 14 juillet 1789, devenu fête nationale en 1880.'],
  ['hist', 'Qui fut le premier empereur des Français ?', ['Napoléon Ier', 'Louis XIV', 'Charlemagne', 'Napoléon III'], 'Sacré à Notre-Dame le 2 décembre 1804.'],
  ['hist', 'En quelle année l\'homme a-t-il marché sur la Lune pour la première fois ?', ['1969', '1965', '1972', '1957'], 'Neil Armstrong et Buzz Aldrin, mission Apollo 11, le 21 juillet 1969 (heure française).'],
  ['hist', 'Quelle année marque la chute du mur de Berlin ?', ['1989', '1991', '1985', '1961'], 'Le 9 novembre 1989. Le mur avait été construit en 1961.'],
  ['hist', 'Quel roi était surnommé le Roi-Soleil ?', ['Louis XIV', 'Louis XVI', 'François Ier', 'Henri IV'], 'Il a régné 72 ans, le plus long règne de l\'histoire de France.'],
  ['hist', 'Quelle civilisation a construit le Machu Picchu ?', ['Les Incas', 'Les Aztèques', 'Les Mayas', 'Les Olmèques'], 'Construit au XVe siècle dans les Andes péruviennes.'],
  ['hist', 'En quelle année s\'est terminée la Seconde Guerre mondiale ?', ['1945', '1944', '1946', '1918'], 'Le 8 mai en Europe, le 2 septembre avec la capitulation du Japon.'],
  ['hist', 'Qui a libéré Orléans en 1429 ?', ['Jeanne d\'Arc', 'Du Guesclin', 'Charles VII', 'Bayard'], 'Elle avait environ 17 ans.'],
  ['hist', 'Quelle ville était la capitale de l\'Empire romain d\'Orient ?', ['Constantinople', 'Rome', 'Athènes', 'Alexandrie'], 'Aujourd\'hui Istanbul. L\'empire a duré jusqu\'en 1453.'],
  ['hist', 'Sous quel nom connaît-on aussi le Code civil de 1804 ?', ['Le Code Napoléon', 'Le Code noir', 'Le Code Louis', 'Le Code républicain'], 'Rédigé par quatre juristes, dont Portalis, à la demande de Bonaparte. Il reste la base du droit civil français.'],
  ['hist', 'En quelle année Christophe Colomb a-t-il atteint l\'Amérique ?', ['1492', '1498', '1453', '1515'], 'Il pensait avoir atteint les Indes, d\'où le nom d\'« Indiens ».'],
  ['hist', 'En quelle année les Françaises ont-elles voté pour la première fois ?', ['1945', '1918', '1936', '1958'], 'Le droit de vote est accordé en 1944, exercé pour la première fois aux municipales d\'avril 1945.'],
  ['hist', 'Quel pharaon est célèbre pour son tombeau découvert intact en 1922 ?', ['Toutânkhamon', 'Ramsès II', 'Khéops', 'Akhenaton'], 'Découvert par Howard Carter dans la Vallée des Rois.'],
  ['hist', 'Quelle bataille de 1815 a marqué la fin de Napoléon ?', ['Waterloo', 'Austerlitz', 'Iéna', 'Trafalgar'], 'Waterloo se trouve en Belgique actuelle, au sud de Bruxelles.'],
  ['hist', 'Qui a été le premier président de la Ve République ?', ['Charles de Gaulle', 'Georges Pompidou', 'René Coty', 'Vincent Auriol'], 'Élu fin 1958, il a exercé jusqu\'en 1969.'],
  ['hist', 'Quel traité a fondé la Communauté économique européenne en 1957 ?', ['Le traité de Rome', 'Le traité de Maastricht', 'Le traité de Versailles', 'Le traité de Lisbonne'], 'Maastricht (1992) a créé l\'Union européenne.'],
  ['hist', 'Quelle invention de Gutenberg a révolutionné le XVe siècle ?', ['L\'imprimerie à caractères mobiles', 'La boussole', 'Le télescope', 'La poudre'], 'Sa Bible, vers 1455, est l\'un des premiers livres imprimés en Europe.'],
  ['hist', 'Quelle muraille a été bâtie en Grande-Bretagne par les Romains ?', ['Le mur d\'Hadrien', 'Le mur de Trajan', 'Le limes de César', 'Le mur d\'Auguste'], 'Construit à partir de 122 apr. J.-C., long d\'environ 117 km.'],
  ['hist', 'En quelle année l\'euro est-il entré dans nos porte-monnaie ?', ['2002', '1999', '2000', '2004'], 'Il existait déjà depuis 1999 pour les banques et les marchés.'],
  // Géographie
  ['geo', 'Quel est le plus long fleuve de France ?', ['La Loire', 'La Seine', 'Le Rhône', 'La Garonne'], 'Environ 1 000 km, entièrement en France.'],
  ['geo', 'Quelle est la capitale de l\'Australie ?', ['Canberra', 'Sydney', 'Melbourne', 'Perth'], 'Canberra a été créée pour départager Sydney et Melbourne.'],
  ['geo', 'Quel est le plus grand océan du monde ?', ['Le Pacifique', 'L\'Atlantique', 'L\'Indien', 'L\'Arctique'], 'Il couvre environ un tiers de la surface de la Terre.'],
  ['geo', 'Quel est le plus haut sommet du monde ?', ['L\'Everest', 'Le K2', 'Le Kilimandjaro', 'Le mont Blanc'], 'Environ 8 849 m, à la frontière du Népal et de la Chine.'],
  ['geo', 'Quel est le pays le plus peuplé du monde depuis 2023 ?', ['L\'Inde', 'La Chine', 'Les États-Unis', 'L\'Indonésie'], 'L\'Inde a dépassé la Chine, avec plus de 1,4 milliard d\'habitants.'],
  ['geo', 'Quel est le plus grand pays du monde par la superficie ?', ['La Russie', 'Le Canada', 'La Chine', 'Les États-Unis'], 'Plus de 17 millions de km², soit environ 31 fois la France métropolitaine.'],
  ['geo', 'Quel désert est le plus grand désert chaud du monde ?', ['Le Sahara', 'Le désert de Gobi', 'Le Kalahari', 'L\'Atacama'], 'Si l\'on compte les déserts froids, l\'Antarctique est le plus grand.'],
  ['geo', 'Dans quel pays se trouve la ville de Marrakech ?', ['Le Maroc', 'L\'Algérie', 'La Tunisie', 'L\'Égypte'], 'Surnommée la « ville rouge » pour la couleur de ses remparts.'],
  ['geo', 'Quelle est la capitale du Canada ?', ['Ottawa', 'Toronto', 'Montréal', 'Vancouver'], 'Ottawa est en Ontario, à la frontière du Québec.'],
  ['geo', 'Combien de pays font partie de l\'Union européenne en 2026 ?', ['27', '25', '28', '30'], 'Ils étaient 28 avant le départ du Royaume-Uni en 2020.'],
  ['geo', 'Quel fleuve traverse Paris ?', ['La Seine', 'La Loire', 'La Marne', 'L\'Oise'], 'La Marne s\'y jette juste en amont, à Charenton.'],
  ['geo', 'Quel est le plus haut sommet des Alpes ?', ['Le mont Blanc', 'Le Cervin', 'Le mont Rose', 'La Barre des Écrins'], 'Environ 4 806 m, son altitude varie selon l\'épaisseur de la glace.'],
  ['geo', 'Quelle est la capitale de l\'Espagne ?', ['Madrid', 'Barcelone', 'Séville', 'Valence'], 'Madrid est au centre géographique de la péninsule.'],
  ['geo', 'Sur quel continent se trouve l\'Égypte ?', ['L\'Afrique', 'L\'Asie', 'L\'Europe', 'L\'Océanie'], 'La péninsule du Sinaï, elle, est en Asie.'],
  ['geo', 'Quel pays a la forme d\'une botte ?', ['L\'Italie', 'La Grèce', 'Le Portugal', 'La Croatie'], 'La Sicile est le « ballon » au bout de la botte.'],
  ['geo', 'Quel est le plus long fleuve d\'Amérique du Sud ?', ['L\'Amazone', 'Le Paraná', 'L\'Orénoque', 'Le Rio Negro'], 'C\'est aussi le fleuve au plus fort débit du monde.'],
  ['geo', 'Quelle est la capitale du Japon ?', ['Tokyo', 'Kyoto', 'Osaka', 'Hiroshima'], 'Kyoto a été la capitale impériale pendant plus de mille ans.'],
  ['geo', 'Combien de régions compte la France métropolitaine depuis 2016 ?', ['13', '22', '18', '15'], 'Elles étaient 22 avant la réforme. Avec l\'outre-mer, on compte 18 régions.'],
  ['geo', 'Quelle mer sépare l\'Europe de l\'Afrique ?', ['La Méditerranée', 'La mer Rouge', 'La mer Noire', 'La mer Baltique'], 'Au détroit de Gibraltar, les deux continents ne sont qu\'à 14 km.'],
  ['geo', 'Dans quel pays se trouve le Kilimandjaro ?', ['La Tanzanie', 'Le Kenya', 'L\'Éthiopie', 'L\'Ouganda'], 'Le plus haut sommet d\'Afrique, environ 5 895 m.'],
  // Langue
  ['lang', 'Quel est le pluriel de « cheval » ?', ['Chevaux', 'Chevals', 'Chevauxs', 'Chevales'], 'La plupart des noms en -al font -aux, sauf bal, carnaval, festival, chacal…'],
  ['lang', 'Que signifie « procrastiner » ?', ['Remettre à plus tard', 'Travailler en avance', 'Se plaindre', 'Exagérer'], 'Du latin « cras », demain. L\'ennemi numéro un des quêtes quotidiennes.'],
  ['lang', 'Quelle est l\'orthographe correcte ?', ['Quatre-vingts', 'Quatre-vingt', 'Quatres-vingts', 'Quatre vingts'], '« Vingt » prend un s quand il est multiplié et termine le nombre : quatre-vingts, mais quatre-vingt-un.'],
  ['lang', 'Quel mot est un synonyme de « éphémère » ?', ['Passager', 'Éternel', 'Solide', 'Lent'], 'Du grec « ephêmeros » : qui ne dure qu\'un jour.'],
  ['lang', 'Comment écrit-on correctement ?', ['Je me suis rendu compte', 'Je me suis rendue comptes', 'Je me suis rendus compte', 'Je me suis rendu comptes'], '« Rendu » reste invariable dans « se rendre compte », car le COD est « compte ».'],
  ['lang', 'Que veut dire l\'expression « tirer les marrons du feu » ?', ['Profiter du travail risqué d\'un autre', 'Cuisiner en hiver', 'Se brûler par maladresse', 'Arriver en retard'], 'Elle vient d\'une fable de La Fontaine, « Le Singe et le Chat ».'],
  ['lang', 'Quel est le contraire de « prolixe » ?', ['Concis', 'Bavard', 'Généreux', 'Timide'], 'Un discours prolixe est trop long, un discours concis va droit au but.'],
  ['lang', 'Quelle phrase est correcte ?', ['Quoi qu\'il arrive, je viens', 'Quoiqu\'il arrive, je viens', 'Quoi qu\'il arrivent, je viens', 'Quoique il arrive, je viens'], '« Quoi que » en deux mots signifie « quelle que soit la chose que ». « Quoique » signifie « bien que ».'],
  ['lang', 'Que signifie « sérendipité » ?', ['Faire une découverte par hasard', 'Être serein', 'Une forme de politesse', 'Un excès de confiance'], 'La pénicilline est un exemple célèbre de sérendipité.'],
  ['lang', 'Quel mot est un synonyme de « assidu » ?', ['Régulier', 'Distrait', 'Paresseux', 'Pressé'], 'Être assidu, c\'est être présent et appliqué avec constance : la clé des longues séries.'],
  ['lang', 'Que désigne un « palindrome » comme « kayak » ?', ['Un mot qui se lit dans les deux sens', 'Un mot emprunté', 'Un mot inventé', 'Un mot sans voyelle'], '« Ésope reste ici et se repose » est une phrase palindrome.'],
  ['lang', 'Quel mot est correctement écrit ?', ['Néanmoins', 'Néamoins', 'Néanmoin', 'Nénamoins'], 'Il vient de « néant » et « moins ».'],
  ['lang', 'Que signifie « être dans de beaux draps » ?', ['Être dans une situation difficile', 'Être bien installé', 'Être riche', 'Dormir longtemps'], 'L\'expression est ironique : les « beaux draps » sont en réalité sales.'],
  ['lang', 'Quel est le participe passé de « résoudre » ?', ['Résolu', 'Résout', 'Résoudu', 'Résolvé'], '« Résous » existe aussi, mais il ne s\'emploie plus guère qu\'en chimie (un brouillard résous en pluie).'],
  ['lang', 'D\'où vient le mot « algèbre » ?', ['De l\'arabe', 'Du grec', 'Du latin', 'De l\'hébreu'], 'De « al-jabr », dans le titre d\'un traité du mathématicien al-Khwârizmî.'],
  // Corps et santé
  ['body', 'Combien d\'os compte le squelette d\'un adulte ?', ['206', '180', '250', '312'], 'Un bébé en a environ 300 : certains fusionnent en grandissant.'],
  ['body', 'Quel est le plus grand organe du corps humain ?', ['La peau', 'Le foie', 'Les poumons', 'L\'intestin'], 'Environ 2 m² chez un adulte. Le foie est le plus gros organe interne.'],
  ['body', 'Combien de temps d\'activité physique modérée l\'OMS recommande-t-elle par semaine pour un adulte ?', ['150 à 300 minutes', '30 minutes', '60 minutes', '600 minutes'], 'Soit environ 30 minutes, 5 jours par semaine.'],
  ['body', 'Quelle vitamine le corps produit-il grâce au soleil ?', ['La vitamine D', 'La vitamine C', 'La vitamine A', 'La vitamine B12'], 'Elle aide à fixer le calcium dans les os.'],
  ['body', 'Combien de cavités compte le cœur humain ?', ['4', '2', '3', '6'], 'Deux oreillettes et deux ventricules.'],
  ['body', 'Quelle est la fréquence cardiaque normale au repos d\'un adulte ?', ['60 à 100 battements par minute', '20 à 40', '120 à 150', '150 à 200'], 'Les sportifs entraînés descendent souvent sous 60.'],
  ['body', 'Quel muscle est le plus volumineux du corps ?', ['Le grand fessier', 'Le biceps', 'Le cœur', 'Le quadriceps'], 'Le quadriceps est un groupe de quatre muscles, pas un seul.'],
  ['body', 'Combien d\'heures de sommeil sont recommandées pour un adulte ?', ['7 à 9 heures', '4 à 5 heures', '10 à 12 heures', '5 à 6 heures'], 'Le manque de sommeil réduit la concentration, la mémoire et la motivation.'],
  ['body', 'Quel organe filtre le sang pour produire l\'urine ?', ['Les reins', 'Le foie', 'La rate', 'Le pancréas'], 'Ils filtrent environ 180 litres de sang par jour.'],
  ['body', 'Quelle hormone régule le taux de sucre dans le sang ?', ['L\'insuline', 'L\'adrénaline', 'La mélatonine', 'La dopamine'], 'Elle est produite par le pancréas.'],
  ['body', 'Quelle hormone est surtout liée au sommeil ?', ['La mélatonine', 'Le cortisol', 'L\'insuline', 'La testostérone'], 'Les écrans le soir retardent sa production, d\'où la quête « sans écran ».'],
  ['body', 'Quel nutriment est le principal constituant des muscles ?', ['Les protéines', 'Les glucides', 'Les lipides', 'Les fibres'], 'Après l\'eau, qui représente environ 75 % du muscle.'],
  ['body', 'Combien de litres d\'eau boire environ par jour, selon les recommandations courantes ?', ['1,5 à 2 litres', '0,5 litre', '4 à 5 litres', '6 litres'], 'Une partie de nos besoins vient aussi de l\'alimentation.'],
  ['body', 'Où se trouve le fémur ?', ['Dans la cuisse', 'Dans le bras', 'Dans le dos', 'Dans le pied'], 'C\'est l\'os le plus long et le plus solide du corps.'],
  ['body', 'Quelle est la température normale du corps humain ?', ['Environ 37 °C', 'Environ 35 °C', 'Environ 39 °C', 'Environ 40 °C'], 'Elle varie légèrement au cours de la journée.'],
  ['body', 'Que mesure l\'IMC ?', ['Le rapport entre le poids et la taille', 'La masse musculaire', 'Le taux de graisse exact', 'La capacité pulmonaire'], 'Poids (kg) divisé par la taille (m) au carré. Il ne distingue pas muscle et graisse.'],
  ['body', 'Combien de dents compte un adulte avec ses dents de sagesse ?', ['32', '28', '30', '36'], 'Sans les dents de sagesse, on en compte 28.'],
  // Nature
  ['nat', 'Quel est le plus grand animal ayant jamais vécu ?', ['La baleine bleue', 'Le mégalodon', 'Le diplodocus', 'L\'éléphant d\'Afrique'], 'Jusqu\'à 30 m de long et environ 150 tonnes.'],
  ['nat', 'Combien de pattes a une araignée ?', ['8', '6', '10', '12'], 'Les insectes ont 6 pattes : l\'araignée est un arachnide.'],
  ['nat', 'Quel est l\'animal terrestre le plus rapide ?', ['Le guépard', 'Le lion', 'L\'antilope', 'Le lévrier'], 'Il dépasse 100 km/h, mais seulement sur quelques centaines de mètres.'],
  ['nat', 'Comment s\'appelle le petit du cerf ?', ['Le faon', 'Le marcassin', 'Le levraut', 'L\'ourson'], 'Le marcassin est le petit du sanglier, le levraut celui du lièvre.'],
  ['nat', 'Quel arbre produit des glands ?', ['Le chêne', 'Le hêtre', 'Le châtaignier', 'Le noyer'], 'Le hêtre produit des faînes, le châtaignier des châtaignes.'],
  ['nat', 'Quel mammifère est capable de voler ?', ['La chauve-souris', 'L\'écureuil volant', 'Le colugo', 'Le phalanger'], 'Les autres planent, mais seule la chauve-souris vole vraiment.'],
  ['nat', 'Combien de cœurs a une pieuvre ?', ['3', '1', '2', '8'], 'Deux pompent le sang vers les branchies, le troisième vers le reste du corps.'],
  ['nat', 'Quel oiseau ne peut pas voler ?', ['L\'autruche', 'Le colibri', 'L\'albatros', 'Le faucon'], 'C\'est aussi le plus grand oiseau vivant, et il court à plus de 60 km/h.'],
  ['nat', 'Que produisent les abeilles à partir du nectar ?', ['Du miel', 'De la cire uniquement', 'Du pollen', 'De la propolis uniquement'], 'Il faut le nectar d\'environ un million de fleurs pour un pot de 500 g.'],
  ['nat', 'Quel animal est le symbole du WWF ?', ['Le panda géant', 'Le tigre', 'L\'ours polaire', 'Le koala'], 'Le logo date de 1961, inspiré d\'un panda nommé Chi Chi.'],
  ['nat', 'Combien de temps dure environ la gestation d\'un éléphant ?', ['22 mois', '9 mois', '12 mois', '36 mois'], 'C\'est la plus longue gestation de tous les mammifères terrestres.'],
  ['nat', 'Quel animal change de couleur pour communiquer ou se camoufler ?', ['Le caméléon', 'Le lézard vert', 'La salamandre', 'La tortue'], 'Il le fait surtout pour communiquer, selon son humeur et la température.'],
  ['nat', 'Que mange principalement le koala ?', ['Des feuilles d\'eucalyptus', 'Du bambou', 'Des insectes', 'Des fruits'], 'Ces feuilles sont peu nourrissantes : il dort jusqu\'à 20 heures par jour.'],
  ['nat', 'Quelle est la plus grande forêt tropicale du monde ?', ['L\'Amazonie', 'Le bassin du Congo', 'La forêt de Bornéo', 'La taïga'], 'La taïga est la plus grande forêt tout court, mais elle n\'est pas tropicale.'],
  ['nat', 'Combien de temps vit environ une abeille ouvrière en été ?', ['5 à 6 semaines', '1 jour', '1 an', '5 ans'], 'La reine, elle, peut vivre plusieurs années.'],
  // Espace
  ['space', 'Quelle est la planète la plus proche du Soleil ?', ['Mercure', 'Vénus', 'Mars', 'La Terre'], 'Pourtant, la plus chaude est Vénus, à cause de son effet de serre.'],
  ['space', 'Quelle est la plus grande planète du système solaire ?', ['Jupiter', 'Saturne', 'Neptune', 'Uranus'], 'On pourrait y faire tenir plus de 1 300 Terres.'],
  ['space', 'Combien de planètes compte le système solaire ?', ['8', '9', '7', '10'], 'Pluton a été reclassée en planète naine en 2006.'],
  ['space', 'Quelle planète est surnommée la planète rouge ?', ['Mars', 'Jupiter', 'Vénus', 'Mercure'], 'Sa couleur vient de l\'oxyde de fer, c\'est-à-dire de la rouille.'],
  ['space', 'Combien de temps met la Lune pour faire le tour de la Terre ?', ['Environ 27 jours', 'Environ 7 jours', 'Environ 365 jours', 'Environ 24 heures'], 'Environ 29,5 jours entre deux pleines lunes, car la Terre avance aussi.'],
  ['space', 'Quelle planète possède les anneaux les plus visibles ?', ['Saturne', 'Jupiter', 'Uranus', 'Neptune'], 'Les quatre géantes ont des anneaux, mais ceux de Saturne sont spectaculaires.'],
  ['space', 'Comment s\'appelle notre galaxie ?', ['La Voie lactée', 'Andromède', 'Le Grand Nuage de Magellan', 'Le Triangle'], 'Elle compte entre 100 et 400 milliards d\'étoiles.'],
  ['space', 'Qui fut le premier humain à aller dans l\'espace ?', ['Youri Gagarine', 'Neil Armstrong', 'Alan Shepard', 'John Glenn'], 'Le 12 avril 1961, un vol d\'environ 108 minutes.'],
  ['space', 'Quelle est l\'étoile la plus proche de la Terre ?', ['Le Soleil', 'Proxima du Centaure', 'Sirius', 'L\'étoile polaire'], 'Après le Soleil, c\'est Proxima du Centaure, à environ 4,2 années-lumière.'],
  ['space', 'Qui fut le premier Français dans l\'espace ?', ['Jean-Loup Chrétien', 'Thomas Pesquet', 'Patrick Baudry', 'Claudie Haigneré'], 'En 1982, à bord de la station soviétique Saliout 7.'],
  ['space', 'Qu\'est-ce qu\'une année-lumière ?', ['Une distance', 'Une durée', 'Une vitesse', 'Une luminosité'], 'La distance parcourue par la lumière en un an, environ 9 460 milliards de km.'],
  ['space', 'Quelle planète tourne sur elle-même « couchée » sur le côté ?', ['Uranus', 'Neptune', 'Mars', 'Saturne'], 'Son axe est incliné d\'environ 98°, sans doute après une collision géante.'],
  // Arts et culture
  ['art', 'Qui a peint La Joconde ?', ['Léonard de Vinci', 'Michel-Ange', 'Raphaël', 'Botticelli'], 'Elle est exposée au Louvre, derrière une vitre blindée.'],
  ['art', 'Qui a écrit « Les Misérables » ?', ['Victor Hugo', 'Émile Zola', 'Honoré de Balzac', 'Alexandre Dumas'], 'Publié en 1862, pendant son exil à Guernesey.'],
  ['art', 'Quel compositeur était devenu sourd à la fin de sa vie ?', ['Beethoven', 'Mozart', 'Bach', 'Chopin'], 'Il a composé sa 9e symphonie alors qu\'il était presque totalement sourd.'],
  ['art', 'Qui a écrit « Le Petit Prince » ?', ['Antoine de Saint-Exupéry', 'Jules Verne', 'Albert Camus', 'Marcel Pagnol'], 'Publié en 1943, c\'est l\'un des livres les plus traduits au monde.'],
  ['art', 'Quel peintre s\'est coupé une partie de l\'oreille ?', ['Vincent van Gogh', 'Paul Gauguin', 'Claude Monet', 'Pablo Picasso'], 'C\'était à Arles, en décembre 1888.'],
  ['art', 'Quel mouvement artistique Claude Monet a-t-il lancé ?', ['L\'impressionnisme', 'Le cubisme', 'Le surréalisme', 'Le romantisme'], 'Le nom vient de son tableau « Impression, soleil levant » (1872).'],
  ['art', 'Qui a écrit « Le Cid » ?', ['Pierre Corneille', 'Jean Racine', 'Molière', 'Voltaire'], 'Joué en 1637, il a lancé l\'expression « dilemme cornélien ».'],
  ['art', 'Combien de cordes a un violon ?', ['4', '5', '6', '7'], 'Accordées sol, ré, la, mi.'],
  ['art', 'Qui a sculpté « Le Penseur » ?', ['Auguste Rodin', 'Camille Claudel', 'Michel-Ange', 'Aristide Maillol'], 'Il devait à l\'origine figurer Dante devant « La Porte de l\'Enfer ».'],
  ['art', 'Dans quelle ville se trouve le musée du Prado ?', ['Madrid', 'Barcelone', 'Lisbonne', 'Rome'], 'Il abrite notamment « Les Ménines » de Velázquez.'],
  ['art', 'Qui a écrit « L\'Étranger » ?', ['Albert Camus', 'Jean-Paul Sartre', 'André Gide', 'Boris Vian'], 'Publié en 1942. Camus a reçu le prix Nobel en 1957.'],
  ['art', 'Qui a peint « Guernica » ?', ['Pablo Picasso', 'Salvador Dalí', 'Joan Miró', 'Francisco Goya'], 'Peint en 1937 après le bombardement de la ville basque.'],
  ['art', 'Quel auteur a imaginé le capitaine Nemo ?', ['Jules Verne', 'Alexandre Dumas', 'H. G. Wells', 'Victor Hugo'], 'Dans « Vingt mille lieues sous les mers » (1870).'],
  ['art', 'Combien de touches compte un piano standard ?', ['88', '76', '64', '100'], '52 blanches et 36 noires.'],
  ['art', 'Quel dramaturge est l\'auteur du « Malade imaginaire » ?', ['Molière', 'Racine', 'Marivaux', 'Beaumarchais'], 'Molière est mort en 1673 peu après avoir joué cette pièce.'],
  // Argent et société
  ['eco', 'Que signifie l\'abréviation PIB ?', ['Produit intérieur brut', 'Profit industriel de base', 'Prix indicatif de la bourse', 'Part des impôts bruts'], 'La valeur de tout ce qui est produit dans un pays pendant une année.'],
  ['eco', 'Qu\'est-ce que l\'inflation ?', ['La hausse générale des prix', 'La baisse des salaires', 'La hausse du chômage', 'La baisse des impôts'], 'Avec 2 % d\'inflation par an, les prix doublent en 35 ans environ.'],
  ['eco', 'Que sont les intérêts composés ?', ['Des intérêts calculés aussi sur les intérêts déjà gagnés', 'Des intérêts fixes', 'Des frais bancaires', 'Un impôt sur l\'épargne'], 'C\'est l\'effet boule de neige : comme une série de quêtes, la régularité paie.'],
  ['eco', 'Quelle règle répartit un budget en 50 % besoins, 30 % envies, 20 % épargne ?', ['La règle 50/30/20', 'La règle des tiers', 'La règle de Pareto', 'La règle 70/20/10'], 'Une méthode simple pour démarrer un budget.'],
  ['eco', 'Que dit le principe de Pareto ?', ['Environ 80 % des effets viennent de 20 % des causes', 'Il faut épargner 20 % de ses revenus', 'Tout projet prend deux fois plus de temps que prévu', 'Le travail s\'étend pour remplir le temps disponible'], 'Le dernier énoncé est la loi de Parkinson.'],
  ['eco', 'Quelle est la monnaie du Royaume-Uni ?', ['La livre sterling', 'L\'euro', 'Le dollar', 'Le franc'], 'Le Royaume-Uni n\'a jamais adopté l\'euro.'],
  ['eco', 'Que désigne une « action » en bourse ?', ['Une part du capital d\'une entreprise', 'Un prêt à l\'État', 'Une assurance', 'Un compte d\'épargne'], 'Un prêt à l\'État ou à une entreprise, c\'est une obligation.'],
  ['eco', 'Combien de temps faut-il environ pour ancrer une nouvelle habitude, selon une étude de 2009 ?', ['66 jours en moyenne', '7 jours', '21 jours exactement', '1 an'], 'L\'étude de Phillippa Lally montre des écarts de 18 à 254 jours. Le mythe des 21 jours n\'est pas prouvé.'],
  ['eco', 'Que signifie le sigle ONU ?', ['Organisation des Nations unies', 'Office national d\'urbanisme', 'Organisation nord-unie', 'Ordre des nations universelles'], 'Fondée en 1945, elle compte 193 États membres.'],
  ['eco', 'Que dit la loi de Parkinson ?', ['Le travail s\'étend pour remplir le temps disponible', 'Tout ce qui peut mal tourner tournera mal', '80 % des résultats viennent de 20 % des efforts', 'On surestime ce qu\'on fait en un jour'], 'D\'où l\'intérêt des blocs de concentration à durée fixe.'],
  // Logique
  ['logic', 'Quel nombre complète la suite : 2, 4, 8, 16, … ?', ['32', '24', '20', '64'], 'Chaque nombre est le double du précédent.'],
  ['logic', 'Combien font 15 % de 200 ?', ['30', '15', '20', '35'], '10 % font 20, 5 % font 10 : total 30.'],
  ['logic', 'Quel nombre complète la suite : 1, 1, 2, 3, 5, 8, … ?', ['13', '11', '12', '16'], 'C\'est la suite de Fibonacci : chaque nombre est la somme des deux précédents.'],
  ['logic', 'Si 3 chats attrapent 3 souris en 3 minutes, combien de chats faut-il pour 100 souris en 100 minutes ?', ['3', '100', '33', '300'], 'Chaque chat attrape une souris en 3 minutes : 3 chats en attrapent 100 en 100 minutes.'],
  ['logic', 'Une batte et une balle coûtent 1,10 € ensemble. La batte coûte 1 € de plus que la balle. Combien coûte la balle ?', ['5 centimes', '10 centimes', '1 centime', '15 centimes'], 'Balle 0,05 € et batte 1,05 € : la réponse intuitive (10 centimes) est fausse.'],
  ['logic', 'Combien de minutes y a-t-il dans une journée ?', ['1 440', '1 240', '1 640', '2 400'], '24 × 60 = 1 440. Un bloc de concentration de 25 min en représente moins de 2 %.'],
  ['logic', 'Quel est le nombre premier suivant 7 ?', ['11', '9', '8', '13'], '9 est divisible par 3. 11 n\'est divisible que par 1 et par lui-même.'],
  ['logic', 'Combien font 7 × 8 ?', ['56', '54', '64', '48'], 'Astuce : 5, 6, 7, 8 → 56 = 7 × 8.'],
  ['logic', 'Un nénuphar double de taille chaque jour et couvre l\'étang en 30 jours. Quand en couvre-t-il la moitié ?', ['Le 29e jour', 'Le 15e jour', 'Le 20e jour', 'Le 25e jour'], 'Il double le dernier jour. C\'est la force des petits progrès qui s\'accumulent.'],
  ['logic', 'Quel nombre complète la suite : 1, 4, 9, 16, 25, … ?', ['36', '30', '35', '49'], 'Ce sont les carrés : 1², 2², 3², 4², 5², 6².'],
  ['logic', 'Si tu lis 20 pages par jour, combien de pages lis-tu en un an ?', ['7 300', '3 650', '5 200', '10 000'], '20 × 365 = 7 300 pages, soit une vingtaine de livres.'],
  ['logic', 'Combien de côtés a un hexagone ?', ['6', '5', '7', '8'], 'La France est souvent appelée l\'Hexagone pour sa forme.'],
  ['logic', 'Combien font 2 + 3 × 4 ?', ['14', '20', '24', '9'], 'La multiplication passe avant l\'addition : 3 × 4 = 12, puis 12 + 2 = 14.'],
  ['logic', 'Combien font 1 % de 1 % ?', ['0,01 %', '1 %', '0,1 %', '0,001 %'], '0,01 × 0,01 = 0,0001, soit 0,01 %.'],
  // Sport (ajouté à la suite : les identifiants des questions précédentes ne changent pas)
  ['sport', 'Quelle ville a accueilli les Jeux olympiques d\'été de 2024 ?', ['Paris', 'Los Angeles', 'Londres', 'Tokyo'], 'Paris les accueillait pour la troisième fois, après 1900 et 1924.'],
  ['sport', 'Combien de joueurs compte une équipe de football sur le terrain ?', ['11', '10', '9', '12'], 'Dix joueurs de champ et un gardien de but.'],
  ['sport', 'Quelle est la distance d\'un marathon ?', ['42,195 km', '40 km', '45 km', '21,1 km'], 'La distance a été fixée aux Jeux de Londres en 1908. 21,1 km, c\'est le semi-marathon.'],
  ['sport', 'Quel tournoi de tennis du Grand Chelem se joue sur terre battue ?', ['Roland-Garros', 'Wimbledon', 'L\'US Open', 'L\'Open d\'Australie'], 'Wimbledon se joue sur gazon, l\'US Open et l\'Open d\'Australie sur dur.'],
  ['sport', 'Combien de points vaut un panier marqué derrière la grande ligne au basket ?', ['3', '2', '4', '1'], 'Un panier classique vaut 2 points, un lancer franc 1 point.'],
  ['sport', 'Quel pays a gagné la Coupe du monde de football 2022 ?', ['L\'Argentine', 'La France', 'Le Brésil', 'La Croatie'], 'L\'Argentine a battu la France aux tirs au but en finale, au Qatar.'],
  ['sport', 'Combien de joueurs compte une équipe de rugby à XV sur le terrain ?', ['15', '13', '11', '7'], 'Le rugby à XIII se joue à 13, et le rugby à 7 aux Jeux olympiques.'],
  ['sport', 'Quelle couleur de maillot porte le leader du Tour de France ?', ['Jaune', 'Vert', 'Blanc à pois rouges', 'Blanc'], 'Le maillot vert récompense le classement par points, le maillot à pois le meilleur grimpeur.'],
  ['sport', 'Quel nageur détient le record de médailles olympiques ?', ['Michael Phelps', 'Mark Spitz', 'Léon Marchand', 'Ian Thorpe'], 'Michael Phelps a remporté 28 médailles olympiques, dont 23 en or.'],
  ['sport', 'Quel est le record du monde du 100 m masculin, établi par Usain Bolt en 2009 ?', ['9,58 s', '9,69 s', '9,79 s', '9,49 s'], 'Il l\'a établi aux championnats du monde de Berlin.'],
  ['sport', 'Dans quel sport utilise-t-on un volant ?', ['Le badminton', 'Le squash', 'Le tennis de table', 'Le padel'], 'Un volant de compétition compte 16 plumes d\'oie.'],
  ['sport', 'Combien de temps dure le temps réglementaire d\'un match de football ?', ['90 minutes', '80 minutes', '60 minutes', '100 minutes'], 'Deux mi-temps de 45 minutes, plus le temps additionnel.'],
  ['sport', 'Quel sport d\'hiver associe le ski de fond et le tir à la carabine ?', ['Le biathlon', 'Le combiné nordique', 'Le skeleton', 'Le slalom'], 'Le combiné nordique, lui, associe le saut à ski et le ski de fond.'],
  ['sport', 'De quel pays le judo est-il originaire ?', ['Le Japon', 'La Chine', 'La Corée du Sud', 'Le Brésil'], 'Il a été créé par Jigoro Kano en 1882.'],
  ['sport', 'Combien d\'anneaux compte le symbole olympique ?', ['5', '4', '6', '7'], 'Ils représentent l\'union des cinq continents.'],
  ['sport', 'Quels sont les deux mouvements de l\'haltérophilie olympique ?', ['L\'arraché et l\'épaulé-jeté', 'Le squat et le soulevé de terre', 'Le développé couché et le squat', 'Le tirage et la poussée'], 'Le squat, le développé couché et le soulevé de terre sont les trois mouvements de la force athlétique.'],
  ['sport', 'Que signifie VMA en course à pied ?', ['Vitesse maximale aérobie', 'Volume maximal d\'air', 'Vitesse moyenne d\'allure', 'Valeur musculaire active'], 'C\'est la vitesse à partir de laquelle on consomme le maximum d\'oxygène.'],
  ['sport', 'Combien de joueurs compte une équipe de volley-ball sur le terrain ?', ['6', '5', '7', '4'], 'Au beach-volley, on joue à deux.'],
  ['sport', 'Combien de joueurs compte une équipe de handball sur le terrain ?', ['7', '6', '5', '8'], 'Six joueurs de champ et un gardien.'],
  ['sport', 'Dans quelle ville ont eu lieu les premiers Jeux olympiques modernes, en 1896 ?', ['Athènes', 'Paris', 'Londres', 'Olympie'], 'Ils ont été relancés à l\'initiative de Pierre de Coubertin.'],
  ['sport', 'Dans quel ordre se déroulent les épreuves d\'un triathlon ?', ['Natation, vélo, course', 'Course, vélo, natation', 'Vélo, natation, course', 'Natation, course, vélo'], 'Commencer par la natation limite les risques quand les athlètes sont encore frais.'],
  ['sport', 'Quels muscles le squat travaille-t-il surtout ?', ['Les quadriceps et les fessiers', 'Les pectoraux et les triceps', 'Les biceps et les dorsaux', 'Les mollets uniquement'], 'Il sollicite aussi les ischio-jambiers et la sangle abdominale.'],
  ['sport', 'Quel pays a remporté la Coupe du monde de rugby 2023, organisée en France ?', ['L\'Afrique du Sud', 'La Nouvelle-Zélande', 'La France', 'L\'Irlande'], 'Les Springboks ont battu les All Blacks 12-11 en finale.'],
  ['sport', 'Au tennis, comment appelle-t-on le score de 40 partout ?', ['Égalité', 'Avantage', 'Jeu blanc', 'Balle de break'], 'Il faut ensuite gagner deux points d\'affilée pour remporter le jeu.'],
  ['sport', 'Que récompense le Ballon d\'or ?', ['Le meilleur footballeur de l\'année', 'Le meilleur club d\'Europe', 'Le meilleur buteur du championnat', 'Le meilleur gardien'], 'Il a été créé en 1956 par le magazine France Football.'],
  ['sport', 'Pourquoi s\'échauffe-t-on avant le sport ?', ['Pour préparer muscles et articulations et limiter les blessures', 'Pour se fatiguer avant l\'effort', 'Pour perdre du poids plus vite', 'Ça ne sert à rien'], 'L\'échauffement élève la température des muscles et le rythme cardiaque progressivement.'],
  ['sport', 'Quelle formule approximative estime la fréquence cardiaque maximale ?', ['220 moins l\'âge', '200 plus l\'âge', '180 moins le poids', '100 fois 2'], 'C\'est une estimation simple ; la valeur réelle varie beaucoup d\'une personne à l\'autre.'],
  ['sport', 'Combien de trous compte un parcours de golf standard ?', ['18', '9', '12', '24'], 'Un « par » est le nombre de coups prévu pour terminer un trou.'],
  // Nutrition
  ['food', 'Combien de kilocalories apporte 1 g de lipides ?', ['9 kcal', '4 kcal', '7 kcal', '2 kcal'], 'Les glucides et les protéines apportent 4 kcal par gramme, l\'alcool 7 kcal.'],
  ['food', 'Combien de kilocalories apporte 1 g de protéines ?', ['4 kcal', '9 kcal', '7 kcal', '1 kcal'], 'Autant que les glucides, mais les protéines rassasient davantage.'],
  ['food', 'Quelle vitamine trouve-t-on en abondance dans les agrumes ?', ['La vitamine C', 'La vitamine D', 'La vitamine B12', 'La vitamine K'], 'À poids égal, le kiwi en contient encore plus que l\'orange.'],
  ['food', 'Quel minéral permet à l\'hémoglobine de transporter l\'oxygène dans le sang ?', ['Le fer', 'Le calcium', 'Le sodium', 'Le zinc'], 'On en trouve dans la viande rouge, les lentilles et le boudin noir.'],
  ['food', 'Combien de portions de fruits et légumes par jour recommande-t-on en France ?', ['Au moins 5', 'Au moins 2', 'Au moins 10', 'Une seule'], 'Une portion, c\'est environ 80 à 100 g, soit un fruit moyen ou deux cuillères de légumes.'],
  ['food', 'Quel nutriment fournit l\'énergie la plus rapide pour un effort intense ?', ['Les glucides', 'Les lipides', 'Les fibres', 'L\'eau'], 'Les muscles les stockent sous forme de glycogène.'],
  ['food', 'Quel est le rôle principal des fibres alimentaires ?', ['Faciliter le transit et rassasier', 'Apporter beaucoup d\'énergie', 'Construire les muscles', 'Hydrater le corps'], 'On en trouve dans les légumes, les fruits, les légumineuses et les céréales complètes.'],
  ['food', 'Dans quels aliments trouve-t-on surtout des oméga-3 ?', ['Les poissons gras', 'Les bonbons', 'Le pain blanc', 'Les sodas'], 'Saumon, maquereau, sardine, mais aussi noix et graines de lin.'],
  ['food', 'Comment est noté le Nutri-Score ?', ['De A à E', 'De 1 à 10', 'De une à cinq étoiles', 'En pourcentage'], 'A en vert pour la meilleure qualité nutritionnelle, E en rouge pour la moins bonne.'],
  ['food', 'Que mesure l\'indice glycémique d\'un aliment ?', ['La vitesse à laquelle il fait monter le sucre dans le sang', 'Sa quantité de sucre', 'Son nombre de calories', 'Sa teneur en fibres'], 'Un indice bas donne une énergie plus progressive.'],
  ['food', 'Dans quels aliments trouve-t-on naturellement la vitamine B12 ?', ['Les produits d\'origine animale', 'Les fruits', 'Les céréales', 'Les légumes verts'], 'Les personnes végétaliennes doivent se supplémenter.'],
  ['food', 'Quelle part du corps d\'un adulte est constituée d\'eau ?', ['Environ 60 %', 'Environ 20 %', 'Environ 90 %', 'Environ 40 %'], 'Un peu plus chez les enfants, un peu moins chez les personnes âgées.'],
  ['food', 'Quelle quantité maximale de sel par jour l\'OMS recommande-t-elle ?', ['Moins de 5 g', 'Moins de 15 g', 'Moins de 1 g', 'Moins de 30 g'], 'Soit environ une cuillère à café ; une grande partie est cachée dans les plats préparés.'],
  ['food', 'Botaniquement, la tomate est…', ['Un fruit', 'Un légume racine', 'Une céréale', 'Une légumineuse'], 'Elle porte les graines de la plante, comme le poivron ou le concombre.'],
  ['food', 'Quel sucre trouve-t-on naturellement dans le lait ?', ['Le lactose', 'Le fructose', 'Le saccharose', 'Le maltose'], 'Le fructose est le sucre des fruits, le saccharose le sucre de table.'],
  ['food', 'Dans quelles céréales trouve-t-on du gluten ?', ['Le blé, l\'orge et le seigle', 'Le riz et le maïs', 'Le quinoa et le sarrasin', 'Le millet et le sorgho'], 'Le riz, le maïs, le quinoa et le sarrasin n\'en contiennent pas.'],
  ['food', 'Quel fruit est réputé riche en potassium ?', ['La banane', 'La fraise', 'Le citron', 'La pomme'], 'Le potassium aide au bon fonctionnement des muscles et du cœur.'],
  ['food', 'Combien de protéines par jour recommande-t-on environ pour un adulte peu actif ?', ['0,8 g par kg de poids', '3 g par kg de poids', '0,1 g par kg de poids', '10 g par kg de poids'], 'Les besoins augmentent avec l\'activité physique et avec l\'âge.'],
  ['food', 'Pourquoi éviter le café en fin de journée ?', ['La caféine agit plusieurs heures et gêne le sommeil', 'Il fait grossir le soir', 'Il déshydrate pendant la nuit', 'Il perd son goût après 16 h'], 'Il faut en moyenne 5 heures pour éliminer la moitié de la caféine.'],
  ['food', 'Quelle source naturelle permet au corps de fabriquer de la vitamine D ?', ['Le soleil sur la peau', 'L\'eau du robinet', 'Le sommeil', 'Le café'], 'Les poissons gras et le jaune d\'œuf en apportent aussi.'],
  ['food', 'Qu\'apporte le riz complet par rapport au riz blanc ?', ['Plus de fibres et de minéraux', 'Plus de sucre', 'Moins de calories', 'Plus de gluten'], 'Il garde l\'enveloppe du grain, retirée dans le riz blanc.'],
  ['food', 'Quelle part maximale des apports énergétiques les sucres ajoutés devraient-ils représenter, selon l\'OMS ?', ['Moins de 10 %', 'Moins de 30 %', 'Moins de 50 %', 'Moins de 1 %'], 'L\'OMS conseille même idéalement moins de 5 %.'],
  ['food', 'Quel type de graisse trouve-t-on surtout dans l\'avocat et l\'huile d\'olive ?', ['Les graisses mono-insaturées', 'Les graisses trans', 'Le cholestérol', 'Les graisses saturées'], 'Elles sont considérées comme bénéfiques pour le cœur.'],
  ['food', 'Quel légume sec est particulièrement riche en protéines végétales ?', ['Les lentilles', 'La pomme de terre', 'Le concombre', 'La laitue'], 'Associées à une céréale, elles fournissent tous les acides aminés essentiels.'],
];

/* ---------- Tour du monde : les 193 pays de l'ONU et le Vatican ----------
   [nom, article, capitale, continent, écriture, remarque]. Ajouter les nouveaux pays À LA FIN (l'identifiant d'une question dépend de la position).
   Écriture : seulement quand ce n'est pas l'alphabet latin, ou quand c'est une question intéressante (préfixe « latin »). */
const CONTINENTS = { af: 'Afrique', eu: 'Europe', as: 'Asie', am: 'Amérique', oc: 'Océanie' };
const WORLD = [
  // Afrique
  ['Afrique du Sud', 'l\'', 'Pretoria', 'af', '', 'Le pays a trois capitales : Pretoria (gouvernement), Le Cap (Parlement) et Bloemfontein (justice).'],
  ['Algérie', 'l\'', 'Alger', 'af', 'arabe', ''],
  ['Angola', 'l\'', 'Luanda', 'af', '', 'Ancienne colonie portugaise : on y parle portugais.'],
  ['Bénin', 'le', 'Porto-Novo', 'af', '', 'Porto-Novo est la capitale officielle, mais le gouvernement siège à Cotonou.'],
  ['Botswana', 'le', 'Gaborone', 'af', '', ''],
  ['Burkina Faso', 'le', 'Ouagadougou', 'af', '', 'Son nom signifie « pays des hommes intègres ».'],
  ['Burundi', 'le', 'Gitega', 'af', '', 'Gitega est la capitale politique depuis 2019 ; Bujumbura reste la capitale économique.'],
  ['Cap-Vert', 'le', 'Praia', 'af', '', 'Un archipel de dix îles dans l\'Atlantique.'],
  ['Cameroun', 'le', 'Yaoundé', 'af', '', 'Douala est la plus grande ville et le poumon économique.'],
  ['Centrafrique', 'la', 'Bangui', 'af', '', ''],
  ['Comores', 'les', 'Moroni', 'af', '', 'Archipel de l\'océan Indien, entre Madagascar et le Mozambique.'],
  ['république du Congo', 'la', 'Brazzaville', 'af', '', 'Brazzaville fait face à Kinshasa, de l\'autre côté du fleuve Congo : ce sont les deux capitales les plus proches du monde.'],
  ['république démocratique du Congo', 'la', 'Kinshasa', 'af', '', 'Kinshasa est la plus grande ville francophone du monde.'],
  ['Côte d\'Ivoire', 'la', 'Yamoussoukro', 'af', '', 'Yamoussoukro est la capitale officielle depuis 1983, mais Abidjan reste la capitale économique.'],
  ['Djibouti', '', 'Djibouti', 'af', '', 'Le pays et sa capitale portent le même nom.'],
  ['Égypte', 'l\'', 'Le Caire', 'af', 'arabe', 'Le Caire est la plus grande ville du monde arabe.'],
  ['Érythrée', 'l\'', 'Asmara', 'af', 'geez', ''],
  ['Eswatini', 'l\'', 'Mbabane', 'af', '', 'Anciennement Swaziland. Lobamba est la capitale royale et législative.'],
  ['Éthiopie', 'l\'', 'Addis-Abeba', 'af', 'geez', ''],
  ['Gabon', 'le', 'Libreville', 'af', '', ''],
  ['Gambie', 'la', 'Banjul', 'af', '', 'Le plus petit pays d\'Afrique continentale, enclavé dans le Sénégal.'],
  ['Ghana', 'le', 'Accra', 'af', '', ''],
  ['Guinée', 'la', 'Conakry', 'af', '', ''],
  ['Guinée-Bissau', 'la', 'Bissau', 'af', '', ''],
  ['Guinée équatoriale', 'la', 'Malabo', 'af', '', 'Malabo est sur l\'île de Bioko, pas sur le continent.'],
  ['Kenya', 'le', 'Nairobi', 'af', '', ''],
  ['Lesotho', 'le', 'Maseru', 'af', '', 'Entièrement enclavé dans l\'Afrique du Sud.'],
  ['Liberia', 'le', 'Monrovia', 'af', '', 'Monrovia doit son nom au président américain James Monroe.'],
  ['Libye', 'la', 'Tripoli', 'af', 'arabe', ''],
  ['Madagascar', '', 'Antananarivo', 'af', '', 'Souvent abrégée « Tana ».'],
  ['Malawi', 'le', 'Lilongwe', 'af', '', ''],
  ['Mali', 'le', 'Bamako', 'af', '', ''],
  ['Maroc', 'le', 'Rabat', 'af', 'arabe', 'Casablanca est la plus grande ville, mais la capitale est Rabat.'],
  ['Maurice', '', 'Port-Louis', 'af', '', ''],
  ['Mauritanie', 'la', 'Nouakchott', 'af', 'arabe', ''],
  ['Mozambique', 'le', 'Maputo', 'af', '', ''],
  ['Namibie', 'la', 'Windhoek', 'af', '', ''],
  ['Niger', 'le', 'Niamey', 'af', '', ''],
  ['Nigeria', 'le', 'Abuja', 'af', '', 'Abuja a remplacé Lagos comme capitale en 1991.'],
  ['Ouganda', 'l\'', 'Kampala', 'af', '', ''],
  ['Rwanda', 'le', 'Kigali', 'af', '', ''],
  ['Sao Tomé-et-Principe', '', 'São Tomé', 'af', '', ''],
  ['Sénégal', 'le', 'Dakar', 'af', '', 'Dakar est la ville la plus à l\'ouest de l\'Afrique continentale.'],
  ['Seychelles', 'les', 'Victoria', 'af', '', 'L\'une des plus petites capitales du monde.'],
  ['Sierra Leone', 'la', 'Freetown', 'af', '', ''],
  ['Somalie', 'la', 'Mogadiscio', 'af', '', ''],
  ['Soudan', 'le', 'Khartoum', 'af', 'arabe', 'Khartoum est au confluent du Nil Blanc et du Nil Bleu.'],
  ['Soudan du Sud', 'le', 'Djouba', 'af', '', 'Le plus jeune pays du monde, indépendant depuis 2011.'],
  ['Tanzanie', 'la', 'Dodoma', 'af', '', 'Dodoma est la capitale officielle ; Dar es Salam reste la plus grande ville.'],
  ['Tchad', 'le', 'N\'Djaména', 'af', '', ''],
  ['Togo', 'le', 'Lomé', 'af', '', ''],
  ['Tunisie', 'la', 'Tunis', 'af', 'arabe', ''],
  ['Zambie', 'la', 'Lusaka', 'af', '', ''],
  ['Zimbabwe', 'le', 'Harare', 'af', '', ''],
  // Europe
  ['Albanie', 'l\'', 'Tirana', 'eu', '', ''],
  ['Allemagne', 'l\'', 'Berlin', 'eu', '', 'Bonn a été la capitale de l\'Allemagne de l\'Ouest jusqu\'en 1990.'],
  ['Andorre', 'l\'', 'Andorre-la-Vieille', 'eu', '', 'La capitale la plus haute d\'Europe, à environ 1 023 m.'],
  ['Autriche', 'l\'', 'Vienne', 'eu', '', ''],
  ['Belgique', 'la', 'Bruxelles', 'eu', '', 'Bruxelles accueille aussi les principales institutions de l\'Union européenne.'],
  ['Biélorussie', 'la', 'Minsk', 'eu', 'cyr', ''],
  ['Bosnie-Herzégovine', 'la', 'Sarajevo', 'eu', '', ''],
  ['Bulgarie', 'la', 'Sofia', 'eu', 'cyr', ''],
  ['Croatie', 'la', 'Zagreb', 'eu', '', ''],
  ['Danemark', 'le', 'Copenhague', 'eu', '', ''],
  ['Espagne', 'l\'', 'Madrid', 'eu', '', ''],
  ['Estonie', 'l\'', 'Tallinn', 'eu', '', ''],
  ['Finlande', 'la', 'Helsinki', 'eu', '', ''],
  ['France', 'la', 'Paris', 'eu', '', ''],
  ['Grèce', 'la', 'Athènes', 'eu', 'grec', ''],
  ['Hongrie', 'la', 'Budapest', 'eu', '', 'Budapest est née de la fusion de Buda et de Pest en 1873.'],
  ['Irlande', 'l\'', 'Dublin', 'eu', '', ''],
  ['Islande', 'l\'', 'Reykjavik', 'eu', '', 'La capitale d\'État la plus au nord du monde.'],
  ['Italie', 'l\'', 'Rome', 'eu', '', ''],
  ['Lettonie', 'la', 'Riga', 'eu', '', ''],
  ['Liechtenstein', 'le', 'Vaduz', 'eu', '', ''],
  ['Lituanie', 'la', 'Vilnius', 'eu', '', ''],
  ['Luxembourg', 'le', 'Luxembourg', 'eu', '', 'Le pays et sa capitale portent le même nom.'],
  ['Macédoine du Nord', 'la', 'Skopje', 'eu', 'cyr', ''],
  ['Malte', '', 'La Valette', 'eu', '', 'La Valette est l\'une des plus petites capitales de l\'Union européenne.'],
  ['Moldavie', 'la', 'Chisinau', 'eu', '', ''],
  ['Monaco', '', 'Monaco', 'eu', '', 'Le deuxième plus petit État du monde, après le Vatican.'],
  ['Monténégro', 'le', 'Podgorica', 'eu', '', ''],
  ['Norvège', 'la', 'Oslo', 'eu', '', ''],
  ['Pays-Bas', 'les', 'Amsterdam', 'eu', '', 'Amsterdam est la capitale, mais le gouvernement et le roi siègent à La Haye.'],
  ['Pologne', 'la', 'Varsovie', 'eu', '', ''],
  ['Portugal', 'le', 'Lisbonne', 'eu', '', ''],
  ['Roumanie', 'la', 'Bucarest', 'eu', '', ''],
  ['Royaume-Uni', 'le', 'Londres', 'eu', '', ''],
  ['Russie', 'la', 'Moscou', 'eu', 'cyr', 'Le plus grand pays du monde, à cheval sur l\'Europe et l\'Asie.'],
  ['Saint-Marin', '', 'Saint-Marin', 'eu', '', 'L\'une des plus anciennes républiques du monde, enclavée dans l\'Italie.'],
  ['Serbie', 'la', 'Belgrade', 'eu', 'cyr', ''],
  ['Slovaquie', 'la', 'Bratislava', 'eu', '', 'Bratislava touche à la fois l\'Autriche et la Hongrie.'],
  ['Slovénie', 'la', 'Ljubljana', 'eu', '', ''],
  ['Suède', 'la', 'Stockholm', 'eu', '', ''],
  ['Suisse', 'la', 'Berne', 'eu', '', 'Berne est officiellement la « ville fédérale » : Zurich et Genève sont plus grandes.'],
  ['Tchéquie', 'la', 'Prague', 'eu', '', ''],
  ['Ukraine', 'l\'', 'Kiev', 'eu', 'cyr', 'Kiev s\'écrit aussi Kyiv, d\'après l\'ukrainien.'],
  ['Vatican', 'le', 'Cité du Vatican', 'eu', '', 'Le plus petit État du monde, environ 0,44 km².'],
  ['Chypre', '', 'Nicosie', 'eu', 'grec', 'Nicosie est la dernière capitale divisée d\'Europe, entre le Nord et le Sud de l\'île.'],
  // Asie
  ['Afghanistan', 'l\'', 'Kaboul', 'as', 'arabe', ''],
  ['Arabie saoudite', 'l\'', 'Riyad', 'as', 'arabe', ''],
  ['Arménie', 'l\'', 'Erevan', 'as', 'armenien', ''],
  ['Azerbaïdjan', 'l\'', 'Bakou', 'as', 'latin:cyr,arabe,georgien', ''],
  ['Bahreïn', '', 'Manama', 'as', 'arabe', ''],
  ['Bangladesh', 'le', 'Dacca', 'as', 'bengali', ''],
  ['Bhoutan', 'le', 'Thimphou', 'as', 'tibetain', ''],
  ['Birmanie', 'la', 'Naypyidaw', 'as', 'birman', 'Naypyidaw a remplacé Rangoun comme capitale en 2005.'],
  ['Brunei', '', 'Bandar Seri Begawan', 'as', '', ''],
  ['Cambodge', 'le', 'Phnom Penh', 'as', 'khmer', ''],
  ['Chine', 'la', 'Pékin', 'as', 'chinois', ''],
  ['Corée du Nord', 'la', 'Pyongyang', 'as', 'hangeul', ''],
  ['Corée du Sud', 'la', 'Séoul', 'as', 'hangeul', ''],
  ['Émirats arabes unis', 'les', 'Abou Dabi', 'as', 'arabe', 'Dubaï est la ville la plus connue, mais la capitale est Abou Dabi.'],
  ['Géorgie', 'la', 'Tbilissi', 'as', 'georgien', ''],
  ['Inde', 'l\'', 'New Delhi', 'as', 'devanagari', ''],
  ['Indonésie', 'l\'', 'Jakarta', 'as', 'latin:arabe,thai,devanagari', 'Une nouvelle capitale, Nusantara, est en construction sur l\'île de Bornéo.'],
  ['Irak', 'l\'', 'Bagdad', 'as', 'arabe', ''],
  ['Iran', 'l\'', 'Téhéran', 'as', 'arabe', ''],
  ['Israël', '', '', 'as', 'hebreu', ''],
  ['Japon', 'le', 'Tokyo', 'as', 'japonais', ''],
  ['Jordanie', 'la', 'Amman', 'as', 'arabe', ''],
  ['Kazakhstan', 'le', 'Astana', 'as', 'cyr', ''],
  ['Kirghizistan', 'le', 'Bichkek', 'as', 'cyr', ''],
  ['Koweït', 'le', 'Koweït', 'as', 'arabe', 'Le pays et sa capitale portent le même nom.'],
  ['Laos', 'le', 'Vientiane', 'as', 'lao', ''],
  ['Liban', 'le', 'Beyrouth', 'as', 'arabe', ''],
  ['Malaisie', 'la', 'Kuala Lumpur', 'as', 'latin:arabe,thai,devanagari', 'Kuala Lumpur est la capitale, mais le gouvernement siège à Putrajaya.'],
  ['Maldives', 'les', 'Malé', 'as', 'thaana', ''],
  ['Mongolie', 'la', 'Oulan-Bator', 'as', 'cyr', ''],
  ['Népal', 'le', 'Katmandou', 'as', 'devanagari', ''],
  ['Oman', '', 'Mascate', 'as', 'arabe', ''],
  ['Ouzbékistan', 'l\'', 'Tachkent', 'as', 'latin:cyr,arabe,armenien', ''],
  ['Pakistan', 'le', 'Islamabad', 'as', 'arabe', 'Karachi est la plus grande ville, mais la capitale est Islamabad.'],
  ['Philippines', 'les', 'Manille', 'as', '', ''],
  ['Qatar', 'le', 'Doha', 'as', 'arabe', ''],
  ['Singapour', '', 'Singapour', 'as', '', 'Une cité-État : le pays et sa capitale portent le même nom.'],
  ['Sri Lanka', 'le', 'Sri Jayawardenepura Kotte', 'as', 'cinghalais', 'Kotte est la capitale officielle ; Colombo, toute proche, est la plus grande ville.'],
  ['Syrie', 'la', 'Damas', 'as', 'arabe', 'Damas est l\'une des plus anciennes villes habitées en continu.'],
  ['Tadjikistan', 'le', 'Douchanbé', 'as', 'cyr', ''],
  ['Thaïlande', 'la', 'Bangkok', 'as', 'thai', ''],
  ['Timor oriental', 'le', 'Dili', 'as', '', ''],
  ['Turkménistan', 'le', 'Achgabat', 'as', 'latin:cyr,arabe,georgien', ''],
  ['Turquie', 'la', 'Ankara', 'as', 'latin:arabe,cyr,grec', 'Istanbul est la plus grande ville, mais la capitale est Ankara.'],
  ['Viêt Nam', 'le', 'Hanoï', 'as', 'latin:chinois,khmer,thai', ''],
  ['Yémen', 'le', 'Sanaa', 'as', 'arabe', ''],
  // Amérique
  ['Antigua-et-Barbuda', '', 'Saint John\'s', 'am', '', ''],
  ['Argentine', 'l\'', 'Buenos Aires', 'am', '', ''],
  ['Bahamas', 'les', 'Nassau', 'am', '', ''],
  ['Barbade', 'la', 'Bridgetown', 'am', '', ''],
  ['Belize', 'le', 'Belmopan', 'am', '', 'Belmopan a remplacé Belize City après un ouragan dévastateur en 1961.'],
  ['Bolivie', 'la', 'Sucre', 'am', '', 'Sucre est la capitale constitutionnelle ; le gouvernement siège à La Paz.'],
  ['Brésil', 'le', 'Brasília', 'am', '', 'Brasília a été construite de toutes pièces et inaugurée en 1960, à la place de Rio de Janeiro.'],
  ['Canada', 'le', 'Ottawa', 'am', '', ''],
  ['Chili', 'le', 'Santiago', 'am', '', ''],
  ['Colombie', 'la', 'Bogota', 'am', '', ''],
  ['Costa Rica', 'le', 'San José', 'am', '', ''],
  ['Cuba', '', 'La Havane', 'am', '', ''],
  ['Dominique', 'la', 'Roseau', 'am', '', ''],
  ['République dominicaine', 'la', 'Saint-Domingue', 'am', '', ''],
  ['Équateur', 'l\'', 'Quito', 'am', '', 'Quito, à environ 2 850 m, est l\'une des capitales les plus hautes du monde.'],
  ['États-Unis', 'les', 'Washington', 'am', '', 'New York est la plus grande ville, mais la capitale est Washington.'],
  ['Grenade', 'la', 'Saint-Georges', 'am', '', ''],
  ['Guatemala', 'le', 'Guatemala', 'am', '', 'Le pays et sa capitale portent le même nom.'],
  ['Guyana', 'le', 'Georgetown', 'am', '', 'Le seul pays d\'Amérique du Sud dont la langue officielle est l\'anglais.'],
  ['Haïti', '', 'Port-au-Prince', 'am', '', ''],
  ['Honduras', 'le', 'Tegucigalpa', 'am', '', ''],
  ['Jamaïque', 'la', 'Kingston', 'am', '', ''],
  ['Mexique', 'le', 'Mexico', 'am', '', ''],
  ['Nicaragua', 'le', 'Managua', 'am', '', ''],
  ['Panama', 'le', 'Panama', 'am', '', 'Le pays et sa capitale portent le même nom.'],
  ['Paraguay', 'le', 'Asunción', 'am', '', ''],
  ['Pérou', 'le', 'Lima', 'am', '', ''],
  ['Saint-Christophe-et-Niévès', '', 'Basseterre', 'am', '', 'Le plus petit pays des Amériques.'],
  ['Sainte-Lucie', '', 'Castries', 'am', '', ''],
  ['Saint-Vincent-et-les-Grenadines', '', 'Kingstown', 'am', '', ''],
  ['Salvador', 'le', 'San Salvador', 'am', '', ''],
  ['Suriname', 'le', 'Paramaribo', 'am', '', 'On y parle néerlandais : c\'est une ancienne colonie des Pays-Bas.'],
  ['Trinité-et-Tobago', '', 'Port-d\'Espagne', 'am', '', ''],
  ['Uruguay', 'l\'', 'Montevideo', 'am', '', ''],
  ['Venezuela', 'le', 'Caracas', 'am', '', ''],
  // Océanie
  ['Australie', 'l\'', 'Canberra', 'oc', '', 'Canberra a été créée pour départager Sydney et Melbourne.'],
  ['Fidji', 'les', 'Suva', 'oc', '', ''],
  ['Kiribati', '', 'Tarawa', 'oc', '', 'Le seul pays situé dans les quatre hémisphères.'],
  ['Îles Marshall', 'les', 'Majuro', 'oc', '', ''],
  ['Micronésie', 'la', 'Palikir', 'oc', '', ''],
  ['Nauru', '', 'Yaren', 'oc', '', 'Nauru n\'a pas de capitale officielle ; Yaren abrite le Parlement.'],
  ['Nouvelle-Zélande', 'la', 'Wellington', 'oc', '', 'La capitale d\'État la plus au sud du monde. Auckland est la plus grande ville.'],
  ['Palaos', 'les', 'Ngerulmud', 'oc', '', ''],
  ['Papouasie-Nouvelle-Guinée', 'la', 'Port Moresby', 'oc', '', 'Plus de 800 langues y sont parlées.'],
  ['Îles Salomon', 'les', 'Honiara', 'oc', '', ''],
  ['Samoa', 'les', 'Apia', 'oc', '', ''],
  ['Tonga', 'les', 'Nuku\'alofa', 'oc', '', 'Le seul royaume du Pacifique à n\'avoir jamais été colonisé.'],
  ['Tuvalu', '', 'Funafuti', 'oc', '', ''],
  ['Vanuatu', 'le', 'Port-Vila', 'oc', '', ''],
];
const SCRIPTS = {
  latin: 'L\'alphabet latin', cyr: 'L\'alphabet cyrillique', arabe: 'L\'alphabet arabe', grec: 'L\'alphabet grec', hebreu: 'L\'alphabet hébreu',
  georgien: 'L\'alphabet géorgien', armenien: 'L\'alphabet arménien', chinois: 'Les caractères chinois', japonais: 'Les kanjis et les kanas',
  hangeul: 'Le hangeul (alphabet coréen)', devanagari: 'Le devanagari', bengali: 'L\'alphabet bengali', cinghalais: 'L\'alphabet cinghalais',
  tibetain: 'L\'alphabet tibétain', thaana: 'Le thaana', thai: 'L\'alphabet thaï', lao: 'L\'alphabet lao', khmer: 'L\'alphabet khmer',
  birman: 'L\'alphabet birman', geez: 'L\'alphasyllabaire guèze',
};
// Leurres plausibles pour chaque écriture (voisines géographiques ou visuelles).
const SCRIPT_NEAR = {
  cyr: ['latin', 'grec', 'arabe', 'georgien', 'armenien'], arabe: ['hebreu', 'latin', 'thaana', 'devanagari', 'cyr'], grec: ['cyr', 'latin', 'hebreu', 'armenien'],
  hebreu: ['arabe', 'grec', 'armenien', 'latin'], georgien: ['armenien', 'cyr', 'grec', 'arabe'], armenien: ['georgien', 'cyr', 'grec', 'hebreu'],
  chinois: ['japonais', 'hangeul', 'tibetain', 'lao'], japonais: ['chinois', 'hangeul', 'thai', 'tibetain'], hangeul: ['chinois', 'japonais', 'cyr', 'tibetain'],
  devanagari: ['bengali', 'arabe', 'tibetain', 'cinghalais'], bengali: ['devanagari', 'arabe', 'birman', 'cinghalais'], cinghalais: ['devanagari', 'bengali', 'thaana', 'thai'],
  tibetain: ['devanagari', 'chinois', 'birman', 'bengali'], thaana: ['arabe', 'cinghalais', 'devanagari', 'hebreu'], thai: ['lao', 'khmer', 'birman', 'devanagari'],
  lao: ['thai', 'khmer', 'birman', 'tibetain'], khmer: ['thai', 'lao', 'birman', 'devanagari'], birman: ['thai', 'khmer', 'bengali', 'lao'], geez: ['arabe', 'hebreu', 'armenien', 'latin'],
};
// Remarques propres aux questions d'écriture (les remarques du tableau WORLD concernent la capitale).
const SCRIPT_NOTES = {
  'Malaisie': 'Le malais s\'écrit en alphabet latin ; l\'ancienne écriture arabe, le jawi, reste utilisée pour la religion et sur certaines enseignes.',
  'Indonésie': 'L\'indonésien s\'écrit en alphabet latin, adopté pendant la période coloniale néerlandaise.',
  'Algérie': 'L\'arabe et le tamazight (berbère) sont langues officielles ; le tamazight s\'écrit aussi en tifinagh.',
  'Érythrée': 'Le tigrigna s\'écrit avec l\'alphasyllabaire guèze, comme l\'amharique en Éthiopie.',
  'Éthiopie': 'L\'amharique s\'écrit en guèze, l\'une des plus anciennes écritures encore utilisées.',
  'Bulgarie': 'La Bulgarie est le berceau de l\'alphabet cyrillique, au IXe siècle.',
  'Grèce': 'L\'alphabet grec a inspiré le latin et le cyrillique.',
  'Serbie': 'Le cyrillique est l\'écriture officielle, mais l\'alphabet latin est aussi très utilisé.',
  'Chypre': 'Le grec et le turc sont les deux langues officielles ; le grec, majoritaire, s\'écrit avec l\'alphabet grec.',
  'Afghanistan': 'Le dari (persan) et le pachto s\'écrivent avec l\'alphabet arabe.',
  'Arménie': 'L\'alphabet arménien a été créé vers 405 par le moine Mesrop Machtots.',
  'Azerbaïdjan': 'L\'azéri est passé du cyrillique à l\'alphabet latin en 1991.',
  'Bhoutan': 'Le dzongkha s\'écrit avec l\'alphabet tibétain.',
  'Cambodge': 'L\'alphabet khmer compte plus de 70 lettres : c\'est l\'un des plus longs du monde.',
  'Chine': 'La Chine continentale utilise les caractères simplifiés depuis les années 1950.',
  'Corée du Sud': 'Le hangeul a été créé au XVe siècle sous le roi Sejong.',
  'Géorgie': 'L\'alphabet géorgien moderne (mkhedrouli) n\'a ni majuscules ni minuscules.',
  'Inde': 'Le hindi s\'écrit en devanagari, mais l\'Inde utilise une dizaine d\'autres écritures selon les langues.',
  'Iran': 'Le persan s\'écrit avec l\'alphabet arabe, enrichi de quatre lettres.',
  'Israël': 'L\'hébreu s\'écrit de droite à gauche, comme l\'arabe.',
  'Japon': 'Le japonais mélange trois écritures : les kanjis et deux syllabaires, hiragana et katakana.',
  'Kazakhstan': 'Le kazakh s\'écrit encore surtout en cyrillique, mais le pays est en train de passer à l\'alphabet latin.',
  'Maldives': 'Le thaana s\'écrit de droite à gauche ; il est propre aux Maldives.',
  'Mongolie': 'Le mongol s\'écrit en cyrillique depuis les années 1940 ; l\'écriture mongole traditionnelle, verticale, revient peu à peu.',
  'Ouzbékistan': 'L\'ouzbek est officiellement passé du cyrillique à l\'alphabet latin dans les années 1990.',
  'Pakistan': 'L\'ourdou s\'écrit avec une variante de l\'alphabet arabe, de droite à gauche.',
  'Tadjikistan': 'Le tadjik, une forme de persan, s\'écrit en cyrillique.',
  'Thaïlande': 'Le thaï ne met pas d\'espace entre les mots.',
  'Turkménistan': 'Le turkmène est passé du cyrillique à l\'alphabet latin en 1993.',
  'Turquie': 'En 1928, Atatürk a remplacé l\'alphabet arabe par l\'alphabet latin.',
  'Viêt Nam': 'Le vietnamien s\'écrit en alphabet latin avec de nombreux accents ; les caractères chinois ont été abandonnés au XXe siècle.',
};
// Explication par défaut quand le pays n'a pas de remarque d'écriture.
const SCRIPT_FACT = {
  arabe: 'L\'alphabet arabe s\'écrit de droite à gauche et compte 28 lettres.',
  cyr: 'Le cyrillique est né au IXe siècle dans le Premier Empire bulgare, en s\'inspirant de l\'alphabet grec.',
  grec: 'L\'alphabet grec a inspiré à la fois le latin et le cyrillique.',
  hebreu: 'L\'hébreu s\'écrit de droite à gauche, comme l\'arabe.',
  hangeul: 'Le hangeul a été créé au XVe siècle sous le roi Sejong, pour que tout le monde puisse apprendre à lire.',
  devanagari: 'Le népali s\'écrit en devanagari, comme le hindi en Inde.',
  bengali: 'L\'alphabet bengali, d\'origine indienne, est aussi utilisé dans l\'est de l\'Inde.',
  cinghalais: 'L\'alphabet cinghalais, aux lettres très arrondies, descend d\'écritures indiennes anciennes.',
  birman: 'L\'écriture birmane, faite de lettres rondes, descend d\'écritures indiennes anciennes.',
  lao: 'L\'alphabet lao est très proche de l\'alphabet thaï.',
  latin: 'L\'alphabet latin est l\'écriture la plus utilisée au monde.',
};
const deForm = c => (c[1] === 'le' ? 'du ' : c[1] === 'les' ? 'des ' : c[1] === 'la' ? 'de la ' : c[1] === "l'" ? "de l'" : /^[AEIOUÉÈÎHaeiouéèîh]/.test(c[0]) ? "d'" : 'de ') + c[0];
const inForm = c => (c[1] === 'les' ? 'aux ' : c[1] === 'le' ? 'au ' : c[1] === 'la' || c[1] === "l'" || c[0] === 'Israël' ? 'en ' : 'à ') + c[0];
const plain = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const sameName = c => plain(c[2]).includes(plain(c[0])) || plain(c[0]).includes(plain(c[2]));
const cName = c => { const a = c[1] === "l'" ? "L'" : c[1] ? c[1][0].toUpperCase() + c[1].slice(1) + ' ' : ''; return a + (c[1] ? c[0] : c[0][0].toUpperCase() + c[0].slice(1)); };
const pickN = (r, list, n) => list.map(x => [x, r()]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]);

// Identifiants : « w<index><type> » avec c = capitale, p = pays d'une capitale, e = écriture, m = monnaie,
// u = pays d'une monnaie, l = langue officielle, k = continent ; « f<n> » = drapeau, « v<n> » = plus grande ville.
const WI = Object.fromEntries(WORLD.map((c, i) => [c[0], i]));
const cap1 = x => x[0].toUpperCase() + x.slice(1);
const CUR_COUNT = Object.values(CURRENCY).reduce((m, v) => ((m[v] = (m[v] || 0) + 1), m), {});
const WORLD_IDS = [
  ...WORLD.flatMap((c, i) => [...(c[2] ? [`w${i}c`] : []), ...(c[2] && !sameName(c) ? [`w${i}p`] : []), ...(c[4] ? [`w${i}e`] : [])]),
  ...WORLD.flatMap((c, i) => [...(CURRENCY[c[0]] ? [`w${i}m`] : []), ...(CUR_COUNT[CURRENCY[c[0]]] === 1 ? [`w${i}u`] : []), ...(LANGS[c[0]] ? [`w${i}l`] : []), ...(SMALL_COUNTRIES.includes(c[0]) ? [`w${i}k`] : [])]),
  ...FLAGS.map((_, j) => `f${j}`),
  ...BIG_CITIES.map((_, j) => `v${j}`),
];
const nameWith = c => (c[1] === "l'" ? "l'" : c[1] ? c[1] + ' ' : '') + c[0]; // « les Comores », « l'Érythrée »
function worldQ(id) {
  if (id[0] === 'f') { const [n, desc, alts, info] = FLAGS[+id.slice(1)]; return ['world', `Quel pays a pour drapeau ${desc} ?`, [cName(WORLD[WI[n]]), ...alts.map(a => cName(WORLD[WI[a]]))], info]; }
  if (id[0] === 'v') { const [n, city, alts, info] = BIG_CITIES[+id.slice(1)]; const c = WORLD[WI[n]]; return ['world', `Quelle est la plus grande ville ${deForm(c)} ?`, [city, ...alts], `${city} est la plus grande ville ${deForm(c)}, dont la capitale est ${c[2]}. ${info}`]; }
  const [, n, t] = id.match(/^w(\d+)([cpemulk])$/), c = WORLD[+n], r = seeded(id), same = WORLD.filter(x => x !== c && x[3] === c[3] && x[2]);
  const note = c[5] ? ` ${c[5]}` : '';
  if (t === 'c') return ['world', `Quelle est la capitale ${deForm(c)} ?`, [c[2], ...pickN(r, same.map(x => x[2]).filter(x => x !== c[2]), 3)], `${c[2]} est la capitale ${deForm(c)} (${CONTINENTS[c[3]]}).${note}`];
  if (t === 'p') return ['world', `De quel pays ${c[2]} est-elle la capitale ?`, [cName(c), ...pickN(r, same.filter(x => x[2] !== c[2] && !sameName(x)).map(cName), 3)], `${c[2]} est la capitale ${deForm(c)}.${note}`];
  if (t === 'm' || t === 'u') {
    const cur = CURRENCY[c[0]], info = CURRENCY_COUNTRY_NOTES[c[0]] || CURRENCY_NOTES[cur] || `${cap1(cur)} est la monnaie ${deForm(c)}.`;
    if (t === 'm') {
      const others = [...new Set(WORLD.filter(x => x[3] === c[3] && CURRENCY[x[0]] && CURRENCY[x[0]] !== cur).map(x => CURRENCY[x[0]]))];
      return ['world', `Quelle est la monnaie ${deForm(c)} ?`, [cap1(cur), ...pickN(r, others, 3).map(cap1)], info];
    }
    return ['world', `Dans quel pays utilise-t-on ${cur} ?`, [cName(c), ...pickN(r, same.filter(x => CURRENCY[x[0]] !== cur).map(cName), 3)], info];
  }
  if (t === 'l') {
    const langs = LANGS[c[0]], excl = new Set([...langs, ...(LANG_EXCLUDE[c[0]] || [])]);
    const info = LANG_NOTES[c[0]] || `${cap1(langs[0])} est ${langs.length > 1 ? `l'une des ${langs.length} langues officielles` : 'la langue officielle'} ${deForm(c)}${langs.length > 1 ? ` (${langs.join(', ')})` : ''}.`;
    return ['world', `Quelle langue est officielle ${inForm(c)} ?`, [cap1(langs[0]), ...pickN(r, LANG_POOL[c[3]].filter(x => !excl.has(x)), 3).map(cap1)], info];
  }
  if (t === 'k') {
    const plur = c[1] === 'les', where = CONTINENTS[c[3]];
    return ['world', `Sur quel continent ${plur ? 'se trouvent' : 'se trouve'} ${nameWith(c)} ?`, [where, ...pickN(r, Object.values(CONTINENTS).filter(x => x !== where), 3)], `${cName(c)} ${plur ? 'sont' : 'est'} en ${where}${c[2] ? ` ; capitale : ${c[2]}` : ''}.${note}`];
  }
  const [sc, near] = c[4].split(':'), alts = near ? near.split(',') : SCRIPT_NEAR[sc];
  return ['world', `Quelle écriture utilise-t-on principalement ${inForm(c)} ?`, [SCRIPTS[sc], ...pickN(r, alts, 3).map(x => SCRIPTS[x])], SCRIPT_NOTES[c[0]] || SCRIPT_FACT[sc] || `${SCRIPTS[sc]} est l'écriture principale ${deForm(c)}.`];
}

const QUIZ_N = 3, QUIZ_WORLD = 1, QUIZ_XP = 10, QUIZ_PERFECT = 10, QUIZ_TOTAL = QUIZ_N + QUIZ_WORLD;
// Une question par identifiant : nombre = banque générale, « w… » = Tour du monde.
const quizQ = id => (typeof id === 'number' ? QUIZ_BANK[id] : worldQ(id));

// Les 3 questions du jour : tirées au hasard (graine = date), en évitant celles déjà vues tant qu'il en reste.
function quizOf(k) {
  const saved = state.quiz[k];
  if (saved) {
    // quiz du jour tiré avant l'arrivée du Tour du monde : on lui ajoute sa question
    if (k === today() && !saved.ids.some(i => typeof i === 'string')) {
      const seen = new Set(Object.values(state.quiz).flatMap(d => d.ids)), r = seeded('quizw' + k);
      const wpool = WORLD_IDS.filter(i => !seen.has(i));
      saved.ids.push(wpool[Math.floor(r() * wpool.length)]);
      saved.order.push([0, 1, 2, 3].map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]));
    }
    return saved;
  }
  const seen = new Set(Object.values(state.quiz).flatMap(d => d.ids));
  const r = seeded('quiz' + k);
  let pool = QUIZ_BANK.map((_, i) => i).filter(i => !seen.has(i));
  if (pool.length < QUIZ_N) pool = QUIZ_BANK.map((_, i) => i); // banque épuisée : on recommence
  const ids = [];
  const cats = new Set();
  // une catégorie différente par question quand c'est possible
  for (let tries = 0; ids.length < QUIZ_N && tries < 200; tries++) {
    const i = pool[Math.floor(r() * pool.length)];
    if (ids.includes(i) || (tries < 150 && cats.has(QUIZ_BANK[i][0]))) continue;
    ids.push(i); cats.add(QUIZ_BANK[i][0]);
  }
  // + une question Tour du monde
  let wpool = WORLD_IDS.filter(i => !seen.has(i));
  if (!wpool.length) wpool = WORLD_IDS;
  for (let j = 0; j < QUIZ_WORLD; j++) ids.push(wpool[Math.floor(r() * wpool.length)]);
  // ordre des réponses mélangé pour chaque question
  const order = ids.map(() => [0, 1, 2, 3].map(x => [x, r()]).sort((a, b) => a[1] - b[1]).map(x => x[0]));
  return { ids, order, ans: [] };
}
const quizScore = d => d.ans.filter(a => a === 0).length;
const quizDone = d => d.ans.length >= d.ids.length;
const quizXp = d => quizScore(d) * QUIZ_XP + (quizDone(d) && quizScore(d) === d.ids.length ? QUIZ_PERFECT : 0);
function quizStats() {
  const days = Object.keys(state.quiz).filter(k => quizDone(state.quiz[k])).sort();
  const total = days.reduce((a, k) => a + state.quiz[k].ids.length, 0), good = days.reduce((a, k) => a + quizScore(state.quiz[k]), 0);
  let streak = 0;
  for (let k = quizDone(state.quiz[today()] || { ids: [1], ans: [] }) ? today() : addDays(today(), -1); state.quiz[k] && quizDone(state.quiz[k]); k = addDays(k, -1)) streak++;
  return { days: days.length, total, good, streak, perfect: days.filter(k => quizScore(state.quiz[k]) === state.quiz[k].ids.length).length };
}

// Bouton de l'écran du jour.
function quizCard(k) {
  if (k !== today()) return '';
  const d = state.quiz[k] && quizOf(k), max = QUIZ_TOTAL * QUIZ_XP + QUIZ_PERFECT;
  if (d && quizDone(d)) {
    const sc = quizScore(d);
    return `<div class="quiz-row"><button class="btn focus-btn quiz-btn done" data-act="quiz">🧠 Quiz du jour · ${sc}/${d.ids.length} ${sc === d.ids.length ? '⭐' : '✓'}<span class="muted small">+${quizXp(d)} XP Savoir · revois les réponses</span></button>${themeBtn()}</div>`;
  }
  return `<div class="quiz-row"><button class="btn focus-btn quiz-btn" data-act="quiz">🧠 Quiz du jour · ${QUIZ_TOTAL} questions · jusqu'à +${max} XP<span class="muted small">${d?.ans.length ? `${d.ans.length} / ${d.ids.length} répondues · reprendre` : `${attrIcon('savoir')} Gagne de l'XP en Savoir`}</span></button>${themeBtn()}</div>`;
}
const themeBtn = () => `<button class="btn focus-btn theme-btn" data-act="tqMenu" aria-label="Quiz à thème">🎯<span class="muted small">Thèmes</span></button>`;

// Fenêtre du quiz : une question à la fois, réponse révélée immédiatement et enregistrée (pas de seconde chance).
function quizSheet(step) {
  const k = today(), d = (state.quiz[k] = quizOf(k));
  const i = step ?? Math.min(d.ans.length, d.ids.length);
  if (i >= d.ids.length) return quizEnd(d);
  const [cat, q, choices, info] = quizQ(d.ids[i]), a = d.ans[i], answered = a !== undefined;
  const dots = d.ids.map((_, j) => `<i class="${d.ans[j] === undefined ? (j === i ? 'cur' : '') : d.ans[j] === 0 ? 'ok' : 'ko'}"></i>`).join('');
  openSheet(`
    <div class="row between"><span class="chip">${QUIZ_CATS[cat][0]} ${QUIZ_CATS[cat][1]}</span><span class="quiz-dots">${dots}</span></div>
    <h2 class="quiz-q">${esc(q)}</h2>
    <div class="quiz-choices">${d.order[i].map(c => `<button class="quiz-a ${answered ? (c === 0 ? 'ok' : c === a ? 'ko' : 'off') : ''}" ${answered ? 'disabled' : `data-act="quizAns" data-id="${i}:${c}"`}>${esc(choices[c])}</button>`).join('')}</div>
    ${answered ? `<p class="quiz-info ${a === 0 ? 'ok' : 'ko'}"><b>${a === 0 ? `✓ Bonne réponse · +${QUIZ_XP} XP` : '✗ Raté'}</b><br>${esc(info)}</p>
    <div class="actions">${i > 0 ? `<button class="btn" data-act="quizGo" data-id="${i - 1}">‹ Précédente</button>` : '<button class="btn" data-act="close">Fermer</button>'}<button class="btn primary" data-act="quizGo" data-id="${i + 1}">${i + 1 < d.ids.length ? 'Suivante ›' : 'Voir le score'}</button></div>`
    : `<div class="actions"><button class="btn" data-act="close">Plus tard</button></div>`}`);
}
function quizEnd(d) {
  const sc = quizScore(d), st = quizStats(), n = d.ids.length;
  openSheet(`
    <div class="quiz-end">
      <span class="quiz-big">${sc === n ? '🏆' : sc ? '🧠' : '📚'}</span>
      <h2>${sc === n ? 'Sans faute !' : sc ? 'Bien joué' : 'Ce sera pour demain'}</h2>
      <b class="big">${sc} / ${n}</b>
      <p class="muted">+${quizXp(d)} XP en Savoir${sc === n ? ` (dont +${QUIZ_PERFECT} de bonus sans faute)` : ''}</p>
    </div>
    <div class="stat-tiles"><div><span class="label">Série</span><b>${st.streak} j</b></div><div><span class="label">Précision</span><b>${st.total ? Math.round((st.good / st.total) * 100) : 0} %</b></div><div><span class="label">Sans faute</span><b>${st.perfect}</b></div></div>
    <p class="muted small" style="margin-top:12px">Nouvelles questions demain. ${(() => { const seen = new Set(Object.values(state.quiz).flatMap(x => x.ids)); return `${QUIZ_BANK.length - QUIZ_BANK.filter((_, j) => seen.has(j)).length} questions de culture générale et ${WORLD_IDS.filter(j => !seen.has(j)).length} questions Tour du monde jamais vues restent dans la banque.`; })()}</p>
    <div class="actions"><button class="btn" data-act="quizGo" data-id="0">Revoir les réponses</button><button class="btn primary" data-act="tqMenu">🎯 Quiz à thème</button></div>`);
}

Object.assign(actions, {
  quiz: () => quizSheet(),
  quizGo: i => quizSheet(+i),
  quizAns: v => {
    const [i, c] = v.split(':').map(Number), k = today(), d = (state.quiz[k] ||= quizOf(k));
    if (d.ans[i] !== undefined || i !== d.ans.length) return quizSheet();
    mutate(() => {
      d.ans[i] = c;
      const xp = quizXp(d);
      if (xp) setEntry(k, 'quiz', { s: 'done', xp, attr: 'savoir', t: Date.now(), quiz: 1 }); else setEntry(k, 'quiz', null);
      if (quizDone(d) && quizScore(d) === d.ids.length) toast(`🏆 Quiz sans faute · +${QUIZ_PERFECT} XP bonus`);
    });
    try { navigator.vibrate?.(c === 0 ? 30 : [60, 40, 60]); } catch (e) { /* vibration indisponible */ }
    quizSheet(i);
  },
});

/* ---------- quiz à thème ----------
   10 questions tirées au hasard dans un thème, rejouable à volonté. Records par thème (score, puis temps).
   XP : seule la première partie terminée de la journée rapporte (+2 par bonne réponse), pour éviter de « farmer ». */
const TQ_N = 10, TQ_XP = 2;
const worldOf = re => () => WORLD_IDS.filter(x => re.test(x));
const THEMES = [
  ...Object.entries(QUIZ_CATS).filter(([id]) => id !== 'world').map(([id, [icon, name]]) => ({ id, icon, name, ids: () => QUIZ_BANK.map((q, i) => (q[0] === id ? i : -1)).filter(i => i >= 0) })),
  { id: 'w-cap', icon: '🏛️', name: 'Capitales', ids: worldOf(/^w\d+[cp]$/) },
  { id: 'w-flag', icon: '🚩', name: 'Drapeaux', ids: worldOf(/^f\d+$/) },
  { id: 'w-cur', icon: '💱', name: 'Monnaies', ids: worldOf(/^w\d+[mu]$/) },
  { id: 'w-lang', icon: '🗣️', name: 'Langues et écritures', ids: worldOf(/^w\d+[le]$/) },
  { id: 'w-geo', icon: '🧭', name: 'Continents et villes', ids: worldOf(/^(w\d+k|v\d+)$/) },
];
const themeOf = id => THEMES.find(t => t.id === id);
const fmtTime = ms => { const s = Math.round(ms / 1000); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}`; };
const tqState = () => (state.tquiz ||= { best: {}, runs: [], xpDay: '' });
const isBetter = (a, b) => !b || a.score > b.score || (a.score === b.score && a.ms < b.ms);

function themeSheet() {
  const tq = tqState();
  const tile = t => { const b = tq.best[t.id], n = t.ids().length; return `<button class="theme-tile" data-act="tqStart" data-id="${t.id}"><span class="theme-ico">${t.icon}</span><b>${t.name}</b><span class="small muted">${n} questions</span><span class="theme-best ${b ? '' : 'muted'}">${b ? `🏆 ${b.score}/${b.total}` : '—'}</span></button>`; };
  const gen = THEMES.filter(t => !t.id.startsWith('w-')), world = THEMES.filter(t => t.id.startsWith('w-'));
  openSheet(`
    <div class="row between"><h2>🎯 Quiz à thème</h2><button class="chip" data-act="tqRecords">🏆 Records</button></div>
    <p class="muted small" style="margin-top:4px">${TQ_N} questions au hasard, rejouable à volonté. La première partie terminée de la journée rapporte jusqu'à +${TQ_N * TQ_XP} XP en Savoir${tq.xpDay === today() ? ' (déjà gagnés aujourd\'hui)' : ''}.</p>
    <span class="label section">Culture générale</span><div class="theme-grid">${gen.map(tile).join('')}</div>
    <span class="label section">🗺️ Tour du monde</span><div class="theme-grid">${world.map(tile).join('')}</div>
    <div class="actions"><button class="btn primary" data-act="close">Fermer</button></div>`);
}

function tqStart(id) {
  const t = themeOf(id), pool = t.ids().slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  const ids = pool.slice(0, Math.min(TQ_N, pool.length));
  ui.tq = { theme: id, ids, order: ids.map(() => [0, 1, 2, 3].sort(() => Math.random() - 0.5)), ans: [], t0: Date.now() };
  tqSheet(0);
}
function tqSheet(i) {
  const r = ui.tq; if (!r) return themeSheet();
  if (i >= r.ids.length) return tqEnd();
  const t = themeOf(r.theme), [, q, choices, info] = quizQ(r.ids[i]), a = r.ans[i], answered = a !== undefined, score = r.ans.filter(x => x === 0).length;
  openSheet(`
    <div class="row between"><span class="chip">${t.icon} ${t.name}</span><span class="small muted">Question ${i + 1} / ${r.ids.length} · ✓ ${score}</span></div>
    <div class="bar" style="margin-top:10px"><i style="width:${(r.ans.length / r.ids.length) * 100}%"></i></div>
    <h2 class="quiz-q">${esc(q)}</h2>
    <div class="quiz-choices">${r.order[i].map(c => `<button class="quiz-a ${answered ? (c === 0 ? 'ok' : c === a ? 'ko' : 'off') : ''}" ${answered ? 'disabled' : `data-act="tqAns" data-id="${i}:${c}"`}>${esc(choices[c])}</button>`).join('')}</div>
    ${answered ? `<p class="quiz-info ${a === 0 ? 'ok' : 'ko'}"><b>${a === 0 ? '✓ Bonne réponse' : '✗ Raté'}</b><br>${esc(info)}</p>
    <div class="actions"><button class="btn" data-act="tqQuit">Abandonner</button><button class="btn primary" data-act="tqGo" data-id="${i + 1}">${i + 1 < r.ids.length ? 'Suivante ›' : 'Voir le score'}</button></div>`
    : '<div class="actions"><button class="btn" data-act="tqQuit">Abandonner</button></div>'}`);
}
function tqEnd() {
  const r = ui.tq, tq = tqState(), t = themeOf(r.theme), score = r.ans.filter(x => x === 0).length, total = r.ids.length;
  if (!r.saved) { // enregistrement une seule fois, même si l'écran est réaffiché
    r.saved = true; r.ms = Date.now() - r.t0;
    const run = { theme: r.theme, score, total, ms: r.ms, d: today() };
    r.record = isBetter(run, tq.best[r.theme]); r.prev = tq.best[r.theme];
    if (r.record) tq.best[r.theme] = run;
    tq.runs = [run, ...tq.runs].slice(0, 30);
    r.xp = tq.xpDay === today() ? 0 : score * TQ_XP;
    mutate(() => {
      if (r.xp) { tq.xpDay = today(); setEntry(today(), 'tquiz', { s: 'done', xp: r.xp, attr: 'savoir', t: Date.now(), quiz: 1 }); }
    });
    if (r.record && r.prev) toast(`🏆 Nouveau record en ${t.name} : ${score}/${total}`, true);
  }
  const pct = score / total;
  openSheet(`
    <div class="quiz-end">
      <span class="quiz-big">${r.record ? '🏆' : pct >= 0.7 ? '🧠' : '📚'}</span>
      <h2>${t.icon} ${t.name}</h2>
      <b class="big">${score} / ${total}</b>
      <p class="muted">en ${fmtTime(r.ms)}${r.record ? (r.prev ? ` · nouveau record (avant : ${r.prev.score}/${r.prev.total})` : ' · premier record') : ` · record : ${tq.best[r.theme].score}/${tq.best[r.theme].total} en ${fmtTime(tq.best[r.theme].ms)}`}</p>
      <p style="margin-top:8px;font-weight:700">${r.xp ? `+${r.xp} XP en Savoir` : tq.xpDay === today() ? 'XP du jour déjà gagné : les records comptent toujours.' : 'Aucune bonne réponse, pas d\'XP cette fois.'}</p>
    </div>
    <div class="actions"><button class="btn" data-act="tqMenu">Autres thèmes</button><button class="btn primary" data-act="tqStart" data-id="${r.theme}">Rejouer</button></div>`);
}
function tqRecords() {
  const tq = tqState(), rows = THEMES.map(t => ({ t, b: tq.best[t.id] })).sort((x, y) => (y.b ? y.b.score / y.b.total : -1) - (x.b ? x.b.score / x.b.total : -1) || (x.b?.ms || 0) - (y.b?.ms || 0));
  const played = tq.runs.length, good = tq.runs.reduce((a, r) => a + r.score, 0), all = tq.runs.reduce((a, r) => a + r.total, 0);
  openSheet(`
    <h2>🏆 Mes records</h2>
    <p class="muted small" style="margin-top:4px">${played ? `${played} partie${played > 1 ? 's' : ''} récente${played > 1 ? 's' : ''} · précision ${Math.round((good / all) * 100)} %` : 'Joue un quiz à thème pour établir ton premier record.'}</p>
    <div style="margin-top:10px">${rows.map(({ t, b }, i) => `<div class="stat-row rec-row"><span>${b && i < 3 ? ['🥇', '🥈', '🥉'][i] : t.icon}</span><span class="t">${t.name}${b ? `<br><span class="muted small">${fmtTime(b.ms)} · le ${fmtD(b.d)}</span>` : ''}</span><b class="rec-score">${b ? `${b.score}/${b.total}` : '—'}</b></div>`).join('')}</div>
    ${played ? `<span class="label section">Dernières parties</span>${tq.runs.slice(0, 8).map(r => { const t = themeOf(r.theme); return `<div class="stat-row"><span>${t?.icon || '🎯'}</span><span class="t small">${t?.name || r.theme} · ${fmtD(r.d)}</span><b style="margin-left:auto">${r.score}/${r.total}</b></div>`; }).join('')}` : ''}
    <div class="actions"><button class="btn" data-act="tqMenu">Retour</button><button class="btn primary" data-act="close">Fermer</button></div>`);
}
Object.assign(actions, {
  tqMenu: () => { ui.tq = null; themeSheet(); },
  tqStart: id => tqStart(id),
  tqGo: i => tqSheet(+i),
  tqQuit: () => { ui.tq = null; themeSheet(); },
  tqRecords: () => tqRecords(),
  tqAns: v => {
    const [i, c] = v.split(':').map(Number), r = ui.tq;
    if (!r || r.ans[i] !== undefined || i !== r.ans.length) return;
    r.ans[i] = c;
    try { navigator.vibrate?.(c === 0 ? 30 : [60, 40, 60]); } catch (e) { /* vibration indisponible */ }
    tqSheet(i);
  },
});
