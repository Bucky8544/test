# Ascension

Tracker d'habitudes gamifié : tes habitudes sont des quêtes, chaque quête terminée rapporte de l'XP, fait monter ton niveau et renforce un attribut (Corps, Esprit, Discipline, Savoir, Social).

- **Quêtes du jour** : à faire / terminé / ignoré, séries 🔥, objectifs chiffrés (ex. 20 pages), jours de la semaine au choix.
- **Rattrapage et quêtes bonus** : chaque quête ratée fait tomber une quête de rattrapage le lendemain (−20 XP si elle n'est pas faite) ; environ un jour sur trois, une quête bonus facultative rapporte 30 XP.
- **Titres de série** : à partir de 15 jours de série, un titre donne un bonus d'XP (+10 % à +25 %), perdu si la série casse.
- **Progression** : niveaux illimités, radar des attributs, XP par jour, rang de saison mensuel avec cadre de joueur, carte du programme sur 365 jours.
- **Succès** : 18 badges à débloquer. Bonus de +25 XP pour chaque journée parfaite.
- **Hors-ligne et privé** : PWA installable, données stockées uniquement sur l'appareil (export / import JSON dans Profil).

## Lancer

Aucune dépendance ni étape de build : ce sont des fichiers statiques.

```sh
npx serve .        # ou : python3 -m http.server
```

Pour l'utiliser sur téléphone, héberge le dossier (ex. GitHub Pages : Settings → Pages → branche `main`), ouvre l'URL puis « Ajouter à l'écran d'accueil ».
