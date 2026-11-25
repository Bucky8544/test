# Ascension

Tracker d'habitudes gamifié : tes habitudes sont des quêtes, chaque quête terminée rapporte de l'XP, fait monter ton niveau et renforce un attribut (Corps, Esprit, Discipline, Savoir, Social).

- **Quêtes du jour** : à faire / terminé / ignoré, séries 🔥, objectifs chiffrés (ex. 20 pages), jours de la semaine au choix.
- **Types de quêtes** : quotidiennes (jours fixes), hebdomadaires (X fois par semaine, jours libres), abstinence (compteur de jours sans écart et paliers d'XP), uniques (avec date limite). Options : objectif chiffré, minuteur intégré, progression automatique chaque semaine réussie, bonus d'XP si faite avant une heure donnée.
- **Mode concentration** : blocs de 25 min qui rapportent de l'XP.
- **Campagnes** : progressions guidées sur plusieurs semaines (De 0 à 5 km, réveil matinal, méditation…) avec une grosse récompense finale.
- **Rattrapage et quêtes bonus** : chaque quête ratée fait tomber une quête de rattrapage le lendemain (−20 XP si elle n'est pas faite) ; environ un jour sur trois, une quête bonus facultative rapporte 30 XP.
- **Titres de série** : à partir de 15 jours de série, un titre donne un bonus d'XP (+10 % à +25 %), perdu si la série casse.
- **Progression** : niveaux illimités, radar des attributs, XP par jour, rang de saison mensuel avec cadre de joueur, carte du programme sur 365 jours.
- **Boss mensuel** : un grand défi tiré de tes quêtes chaque mois, plus dur après chaque victoire, avec XP, titre et cadre exclusif à la clé.
- **Classe de personnage** : Guerrier, Moine, Paladin, Sage, Barde ou Aventurier selon tes attributs dominants.
- **Bilan hebdomadaire** : chaque lundi, le résumé de la semaine comparé à la précédente.
- **Boutique** : 1 XP gagné = 1 pièce. Un marchand à thème différent passe chaque semaine ; les récompenses achetées vont dans un sac et disparaissent une fois utilisées.
- **Avant / après** : mesures notées au fil du temps (poids, heure de réveil, temps d'écran…) comparées au point de départ.
- **Entraînement** : séances modèles avec tes exercices, saisie des séries et charges, chronomètre de repos, records personnels et courbes de progression.
- **Arène** : mini-jeu idle. Ton héros (ton niveau) et jusqu'à 4 compagnons débloqués aux niveaux 5, 10, 20 et 35 affrontent seuls des vagues de monstres, même app fermée. L'or des quêtes achète l'équipement (11 emplacements, 5 raretés) chez le Forgeron ; chaque boss vaincu rapporte de l'or.
- **Succès** : 23 badges à débloquer. Bonus de +25 XP pour chaque journée parfaite.
- **Hors-ligne et privé** : PWA installable, données stockées uniquement sur l'appareil (export / import JSON dans Profil).

## Lancer

Aucune dépendance ni étape de build : ce sont des fichiers statiques.

```sh
npx serve .        # ou : python3 -m http.server
```

Pour l'utiliser sur téléphone, héberge le dossier (ex. GitHub Pages : Settings → Pages → branche `main`), ouvre l'URL puis « Ajouter à l'écran d'accueil ».
