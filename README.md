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
- **Arène (suite)** : coffres de journée parfaite et de boss, butin avec effets spéciaux, compagnons qui montent de niveau, arbre de talents (1 point par niveau), donjon de la semaine débloqué par tes quêtes, familier (dragon, griffon ou kraken) qui grandit avec ta série.
- **Statistiques par quête** : taux de réussite, séries, jours de la semaine qui coincent, tendance sur 8 semaines.
- **Journal d'humeur et d'énergie** : une note rapide par jour, croisée avec tes quêtes pour voir ce qui te fait du bien.
- **Quiz du jour** : 3 questions de culture générale et 1 question « Tour du monde », XP en Savoir. Banque de 204 questions sur 12 thèmes (dont sport et nutrition) et plus de 1 000 questions sur les 194 pays : capitales, écritures, monnaies, langues officielles, drapeaux, plus grandes villes, continents.
- **Quiz à thème** : 10 questions au hasard dans l'un des 17 thèmes, rejouable à volonté, records par thème ; la première partie du jour rapporte de l'XP.
- **Objectifs à long terme** : reliés à des quêtes ou à un compteur, avec jalons, rythme et échéance.
- **Bilan du mois** : titre du mois, XP, quêtes, boss et humeur.
- **Événements de saison** : un événement par mois (Nouvel An, Saint-Valentin, Pâques, Halloween, Noël…) avec un défi, une quête du jour et une récompense exclusive : objet unique pour l'Arène, trophée daté et XP.
- **Succès** : 34 badges illustrés à débloquer. Bonus de +25 XP pour chaque journée parfaite.
- **Hors-ligne et privé** : PWA installable, données stockées uniquement sur l'appareil (export / import JSON dans Profil).

## Lancer

Aucune dépendance ni étape de build : ce sont des fichiers statiques.

```sh
npx serve .        # ou : python3 -m http.server
```

## Installer sur téléphone

L'app est publiée avec GitHub Pages depuis la branche `main` (Settings → Pages → Source : *Deploy from a branch*, branche `main`, dossier `/ (root)`).

1. Ouvre l'adresse de l'app sur ton téléphone.
2. **iPhone** (Safari) : bouton Partager → « Sur l'écran d'accueil ». **Android** (Chrome) : menu ⋮ → « Installer l'application ».
3. L'app s'ouvre ensuite en plein écran et fonctionne hors connexion.

**Mises à jour** : chaque fusion dans `main` est publiée par GitHub Pages en une à deux minutes. L'app installée vérifie s'il y a une nouvelle version à chaque ouverture et se met à jour toute seule.

**Tes données** restent uniquement sur ton téléphone (stockage du navigateur). Pense à faire de temps en temps « Exporter une sauvegarde » dans Profil.
