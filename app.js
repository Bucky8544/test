'use strict';
/* Ascension — tracker d'habitudes gamifié. Données 100 % locales (localStorage). */

const KEY = 'ascension.v1';
const PERFECT_BONUS = 25;
const PROGRAM_DAYS = 365;
const LEVEL_COST_CAP = 600; // coût max d'un niveau : au-delà, les niveaux s'enchaînent à rythme constant, sans limite
const CATCHUP_XP = 10, CATCHUP_PENALTY = 20, MAX_CATCHUP = 3;
const BONUS_XP = 30, BONUS_CHANCE = 0.35;
const BEFORE_BONUS = 50; // % d'XP en plus si une quête à horaire est faite avant l'heure
const FOCUS_MIN = 25, FOCUS_XP = 15, FOCUS_MAX = 8;
// Paliers des quêtes d'abstinence : [jours sans écart, XP]
const ABST_STEPS = [[7, 50], [30, 150], [100, 400], [365, 1000]];
// Titres de série : [jours de série, nom, bonus d'XP en %]. Perdu dès que la série est interrompue.
const TITLES = [[15, 'Persévérant', 10], [30, 'Acharné', 15], [60, 'Inébranlable', 20], [100, 'Immortel', 25]];

const ATTRS = {
  corps: { label: 'Corps', icon: '💪', color: '#ff6b6b' },
  esprit: { label: 'Esprit', icon: '🧘', color: '#2ee6c8' },
  discipline: { label: 'Discipline', icon: '🛡️', color: '#9d85ff' },
  savoir: { label: 'Savoir', icon: '📚', color: '#ffc857' },
  social: { label: 'Social', icon: '🤝', color: '#5cc8ff' },
};
const DIFF = { 10: 'Facile', 20: 'Moyen', 40: 'Difficile' };
const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S']; // index = Date.getDay()
const DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const EMOJIS = ['⏰', '🏃', '💪', '📚', '🧘', '💧', '🥗', '🚿', '✍️', '🎯', '💻', '🎸', '🛏️', '🚭', '📵', '🤝', '🧹', '💰', '🌍', '⭐'];
// Illustrations des cartes de quêtes, par icône (fichiers dans assets/quests/). Sans entrée, la carte garde son emoji.
const QUEST_ART = { // icône → [fichier, cadrage vertical en %]
  '⏰': ['reveil', 38], '🏃': ['course', 15], '🚿': ['douche', 18], '💧': ['eau', 14], '✍️': ['journal', 24], '📚': ['lecture', 28],
  '🧘': ['meditation', 18], '💪': ['muscu', 22], '🎯': ['objectif', 16], '🥗': ['repas', 20], '💻': ['travail', 16], '🎸': ['musique', 22], '🛏️': ['sommeil', 42], '📵': ['ecran', 18], '🤝': ['proches', 34], '🧹': ['menage', 30], '💰': ['budget', 32], '🌍': ['langues', 30], '⭐': ['generique', 30],
};
// Illustrations des succès débloqués (fichiers dans assets/achievements/). Sans entrée, le succès garde son emoji.
const ACH_ART = new Set(['first', 'd10', 'd100', 'd500', 'perfect', 'perfect7', 'perfect30', 's3', 's7', 's30', 'l5', 'l10', 'l25', 'early', 'balanced', 'master', 'l50', 'l100', 'weekly', 'abst30', 'camp', 'focus', 'once10', 'mood7', 'mood30', 'mood100', 'notes20', 'quiz1', 'quizs7', 'quizp10', 'quiz100', 'cap50', 'script10', 'goal1']);
// Emblèmes de rang illustrés (fichiers dans assets/ranks/, par nom de rang en minuscules). Sans entrée, le rang garde son emoji.
// Icônes d'attributs illustrées (fichiers dans assets/attrs/). Sans entrée, l'attribut garde son emoji.
const ATTR_ART = new Set(['corps', 'esprit', 'discipline', 'savoir', 'social']);
const attrIcon = id => (ATTR_ART.has(id) ? `<img class="attr-img" src="assets/attrs/${id}.webp" alt="">` : ATTRS[id].icon);
const RANK_ART = new Set(['bronze', 'argent', 'or', 'platine', 'diamant', 'legende']);
const rankKey = r => r[0].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const rankIcon = (r, cls = 'medal-img') => (RANK_ART.has(rankKey(r)) ? `<img class="${cls}" src="assets/ranks/${rankKey(r)}.webp" alt="">` : r[2]);
const RANKS = [['Bronze', 0, '🥉'], ['Argent', 300, '🥈'], ['Or', 800, '🥇'], ['Platine', 1600, '💠'], ['Diamant', 2800, '💎'], ['Légende', 4500, '👑']];
// Quêtes de rattrapage, par attribut de la quête ratée : [icône, nom]
const CATCHUP = {
  corps: [['🏃', '15 min de sport en plus'], ['💪', '30 squats'], ['💧', 'Boire 1 L d\'eau d\'ici ce soir']],
  esprit: [['🧘', '5 min de respiration'], ['✍️', 'Écrire 5 lignes sur ta journée'], ['🛏️', 'Coucher 30 min plus tôt ce soir']],
  discipline: [['🧹', 'Ranger pendant 10 min'], ['🚿', 'Finir ta douche à l\'eau froide'], ['🎯', 'Préparer ta journée de demain']],
  savoir: [['📚', 'Lire 10 pages en plus'], ['🌍', 'Apprendre 5 mots nouveaux'], ['💻', '15 min d\'un cours en ligne']],
  social: [['🤝', 'Écrire à un proche'], ['🤝', 'Remercier quelqu\'un'], ['🤝', 'Appeler un ami 5 min']],
};
// Quêtes bonus aléatoires : [icône, nom, attribut]
const BONUS = [
  ['💪', '100 squats répartis dans la journée', 'corps'], ['🏃', '10 000 pas dans la journée', 'corps'], ['💧', 'Boire 3 L d\'eau', 'corps'], ['🛏️', 'Au lit avant 22 h 30', 'corps'],
  ['🏃', 'Marche de 30 min sans téléphone', 'esprit'], ['✍️', 'Écrire une page de journal', 'esprit'], ['📵', 'Une soirée sans réseaux sociaux', 'esprit'], ['🧘', '20 min dehors sans écouteurs', 'esprit'],
  ['🚿', 'Douche froide de 2 min', 'discipline'], ['🎯', 'Finir une tâche repoussée depuis longtemps', 'discipline'], ['🧹', 'Vider et trier ta boîte mail', 'discipline'], ['💰', 'Faire le point sur tes dépenses', 'discipline'],
  ['📚', 'Lire 30 min d\'affilée', 'savoir'], ['🌍', 'Regarder une vidéo dans une langue étrangère', 'savoir'], ['🎸', 'Jouer 30 min de musique', 'savoir'], ['💻', 'Suivre 20 min d\'un cours en ligne', 'savoir'],
  ['🤝', 'Envoyer un message à quelqu\'un perdu de vue', 'social'], ['🤝', 'Proposer une sortie à un ami', 'social'], ['🥗', 'Partager un repas sans téléphone', 'social'], ['⭐', 'Rendre un service sans qu\'on te le demande', 'social'],
];
// Banque de quêtes prêtes à ajouter, toutes sur des icônes illustrées.
const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const QUEST_BANK = [
  // quotidiennes
  { type: 'daily', icon: '⏰', name: 'Se lever à 7 h', note: 'Debout sans snooze', attr: 'discipline', xp: 20, before: '07:15' },
  { type: 'daily', icon: '🛏️', name: 'Au lit avant 23 h', note: 'Téléphone hors de la chambre', attr: 'corps', xp: 20 },
  { type: 'daily', icon: '🚿', name: 'Douche froide', note: '30 s d\'eau froide minimum', attr: 'discipline', xp: 20 },
  { type: 'daily', icon: '💧', name: 'Boire 2 L d\'eau', attr: 'corps', xp: 10, target: 8, unit: 'verres' },
  { type: 'daily', icon: '🥗', name: 'Manger 5 fruits et légumes', attr: 'corps', xp: 20, target: 5, unit: 'portions' },
  { type: 'daily', icon: '💪', name: 'Pompes', attr: 'corps', xp: 20, target: 20, unit: 'pompes', prog: 2 },
  { type: 'daily', icon: '🏃', name: 'Marcher 30 min', attr: 'corps', xp: 20, timer: 30 },
  { type: 'daily', icon: '🧘', name: 'Méditer', attr: 'esprit', xp: 10, timer: 10, prog: 2 },
  { type: 'daily', icon: '✍️', name: 'Écrire son journal', note: 'Chaque soir', attr: 'esprit', xp: 10 },
  { type: 'daily', icon: '✍️', name: 'Noter 3 gratitudes', attr: 'esprit', xp: 10, target: 3, unit: 'gratitudes' },
  { type: 'daily', icon: '📚', name: 'Lire 20 pages', attr: 'savoir', xp: 20, target: 20, unit: 'pages' },
  { type: 'daily', icon: '🌍', name: 'Pratiquer une langue', attr: 'savoir', xp: 20, timer: 15 },
  { type: 'daily', icon: '🎸', name: 'Pratiquer un instrument', attr: 'savoir', xp: 20, timer: 20 },
  { type: 'daily', icon: '💻', name: '2 h de travail profond', note: 'Notifications coupées', attr: 'discipline', xp: 40, days: [1, 2, 3, 4, 5] },
  { type: 'daily', icon: '🎯', name: 'Définir les 3 priorités du jour', attr: 'discipline', xp: 10, before: '10:00' },
  { type: 'daily', icon: '📵', name: 'Pas d\'écran après 22 h', attr: 'discipline', xp: 20 },
  { type: 'daily', icon: '🧹', name: 'Ranger 10 min', attr: 'discipline', xp: 10, timer: 10 },
  { type: 'daily', icon: '💰', name: 'Noter ses dépenses', attr: 'discipline', xp: 10 },
  { type: 'daily', icon: '🤝', name: 'Prendre des nouvelles d\'un proche', attr: 'social', xp: 10 },
  // hebdomadaires
  { type: 'weekly', icon: '🏃', name: 'Séance de sport', note: '30 min minimum', attr: 'corps', xp: 40, perWeek: 3 },
  { type: 'weekly', icon: '💪', name: 'Séance de musculation', attr: 'corps', xp: 40, perWeek: 2 },
  { type: 'weekly', icon: '🏃', name: 'Courir 5 km', attr: 'corps', xp: 40, perWeek: 1 },
  { type: 'weekly', icon: '🥗', name: 'Cuisiner un repas maison', attr: 'corps', xp: 20, perWeek: 4 },
  { type: 'weekly', icon: '💻', name: '1 h de formation en ligne', attr: 'savoir', xp: 40, perWeek: 2 },
  { type: 'weekly', icon: '🤝', name: 'Voir un ami', attr: 'social', xp: 20, perWeek: 1 },
  { type: 'weekly', icon: '🤝', name: 'Appeler la famille', attr: 'social', xp: 10, perWeek: 2 },
  { type: 'weekly', icon: '🧹', name: 'Grand ménage', attr: 'discipline', xp: 40, perWeek: 1 },
  { type: 'weekly', icon: '💰', name: 'Bilan du budget', attr: 'discipline', xp: 20, perWeek: 1 },
  // abstinences
  { type: 'abstain', icon: '📵', name: 'Sans réseaux sociaux', attr: 'discipline' },
  { type: 'abstain', icon: '🥗', name: 'Sans sucre ajouté', attr: 'corps' },
  { type: 'abstain', icon: '💧', name: 'Sans alcool', attr: 'corps' },
  { type: 'abstain', icon: '💰', name: 'Sans achat impulsif', attr: 'discipline' },
].map(q => ({ note: '', days: ALL_DAYS, target: 0, unit: '', timer: 0, before: '', prog: 0, ...q }));
const thumb = icon => (QUEST_ART[icon] ? `<span class="bank-thumb" style="background-image:url(assets/quests/${QUEST_ART[icon][0]}.webp)"></span>` : `<span class="bank-thumb e">${icon}</span>`);
// Classes de personnage, selon l'attribut dominant.
const CLASSES = { corps: ['Guerrier', '⚔️'], esprit: ['Moine', '🧘'], discipline: ['Paladin', '🛡️'], savoir: ['Sage', '📜'], social: ['Barde', '🎶'] };
// Marchands de la boutique : un par semaine, chacun avec son thème.
const MERCHANTS = {
  food: { name: 'Cuisinier itinérant', icon: '🍳', quote: 'Tu as bien travaillé, passe à table.' },
  game: { name: 'Pro gamer', icon: '🎮', quote: 'GG. Tu as mérité ta partie.' },
  fun: { name: 'Saltimbanque', icon: '🎭', quote: 'Le spectacle est pour ceux qui ont fini leurs quêtes.' },
};
const REWARDS_DEFAULT = [
  ['food', '🍔', 'Repas plaisir', 1000], ['food', '🍽️', 'Dîner au restaurant', 2000],
  ['game', '🎨', 'Skin dans un jeu vidéo', 2000], ['game', '🕹️', 'Nouveau jeu vidéo', 2000],
  ['fun', '🎬', 'Voir un film au cinéma', 2000],
];
// Campagnes : une quête par étape, l'étape suivante se débloque après `need` réussites.
const CAMP = {
  run5k: { name: 'De 0 à 5 km', icon: '🏃', attr: 'corps', xp: 40, reward: 500, days: [1, 3, 6], desc: 'De la marche à 5 km de course en six étapes, 3 séances par semaine (lundi, mercredi, samedi).',
    steps: [{ name: 'Marcher 30 min d\'un bon pas', need: 4 }, { name: '1 min de course, 2 min de marche, pendant 20 min', need: 4 }, { name: '2 min de course, 1 min de marche, pendant 20 min', need: 4 },
      { name: 'Courir 10 min sans t\'arrêter', need: 4 }, { name: 'Courir 20 min sans t\'arrêter', need: 4 }, { name: 'Courir 5 km', need: 3 }] },
  wake: { name: '30 jours de réveil matinal', icon: '⏰', attr: 'discipline', xp: 20, reward: 600, days: [0, 1, 2, 3, 4, 5, 6], desc: 'Avancer ton réveil par paliers de 30 min. Bonus de +50 % si tu valides avant l\'heure.',
    steps: [{ name: 'Debout avant 8 h', before: '08:00', need: 10 }, { name: 'Debout avant 7 h 30', before: '07:30', need: 10 }, { name: 'Debout avant 7 h', before: '07:00', need: 10 }] },
  med: { name: 'Méditation : de 5 à 20 min', icon: '🧘', attr: 'esprit', xp: 10, reward: 400, days: [0, 1, 2, 3, 4, 5, 6], desc: 'Une séance par jour avec le minuteur intégré, 5 minutes de plus chaque semaine.',
    steps: [{ name: 'Méditer 5 min', timer: 5, need: 7 }, { name: 'Méditer 10 min', timer: 10, need: 7 }, { name: 'Méditer 15 min', timer: 15, need: 7 }, { name: 'Méditer 20 min', timer: 20, need: 7 }] },
  push: { name: '100 pompes', icon: '💪', attr: 'corps', xp: 20, reward: 500, days: [1, 3, 5], desc: 'De 30 à 100 pompes dans la journée, en séries libres, 3 jours par semaine.',
    steps: [30, 50, 75, 100].map(n => ({ name: `${n} pompes dans la journée`, target: n, unit: 'pompes', need: 4 })) },
  read: { name: 'Lecteur assidu', icon: '📚', attr: 'savoir', xp: 20, reward: 400, days: [0, 1, 2, 3, 4, 5, 6], desc: 'Installer la lecture quotidienne, de 10 à 30 pages par jour.',
    steps: [10, 20, 30].map(n => ({ name: `Lire ${n} pages`, target: n, unit: 'pages', need: 7 })) },
  detox: { name: 'Détox numérique', icon: '📵', attr: 'discipline', xp: 20, reward: 400, days: [0, 1, 2, 3, 4, 5, 6], desc: 'Reprendre la main sur ton téléphone en trois étapes.',
    steps: [{ name: 'Pas de téléphone la première heure', need: 7 }, { name: 'Pas d\'écran après 22 h', need: 7 }, { name: 'Une soirée entière sans écran', need: 5 }] },
};
const SUGGESTIONS = [
  { name: 'Se lever à 7 h', note: 'Debout, sans snooze', icon: '⏰', attr: 'discipline', xp: 20 },
  { name: 'Faire du sport', note: '30 min minimum', icon: '🏃', attr: 'corps', xp: 40 },
  { name: 'Lire 20 pages', note: '', icon: '📚', attr: 'savoir', xp: 20, target: 20, unit: 'pages' },
  { name: 'Méditer 10 min', note: '', icon: '🧘', attr: 'esprit', xp: 10 },
  { name: 'Boire 2 L d\'eau', note: '', icon: '💧', attr: 'corps', xp: 10, target: 8, unit: 'verres' },
  { name: 'Douche froide', note: '', icon: '🚿', attr: 'discipline', xp: 20 },
  { name: 'Écrire son journal', note: 'Chaque soir', icon: '✍️', attr: 'esprit', xp: 10 },
  { name: 'Pas d\'écran après 22 h', note: '', icon: '📵', attr: 'discipline', xp: 20 },
  { name: 'Prendre des nouvelles d\'un proche', note: '', icon: '🤝', attr: 'social', xp: 10 },
];
const ACHIEVEMENTS = [
  ['first', '🌱', 'Premier pas', 'Terminer une quête', s => s.done >= 1],
  ['d10', '⚔️', 'Aventurier', '10 quêtes terminées', s => s.done >= 10],
  ['d100', '🏹', 'Vétéran', '100 quêtes terminées', s => s.done >= 100],
  ['d500', '🐉', 'Légende vivante', '500 quêtes terminées', s => s.done >= 500],
  ['perfect', '✨', 'Journée parfaite', 'Toutes les quêtes du jour', s => s.perfect >= 1],
  ['perfect7', '🌟', 'Sans faute', '7 journées parfaites', s => s.perfect >= 7],
  ['perfect30', '☄️', 'Inarrêtable', '30 journées parfaites', s => s.perfect >= 30],
  ['s3', '🔥', 'Étincelle', 'Série de 3 jours', s => s.streak >= 3],
  ['s7', '🔥', 'En feu', 'Série de 7 jours', s => s.streak >= 7],
  ['s30', '🌋', 'Brasier', 'Série de 30 jours', s => s.streak >= 30],
  ['l5', '🎖️', 'Niveau 5', 'Atteindre le niveau 5', s => s.level >= 5],
  ['l10', '🏅', 'Niveau 10', 'Atteindre le niveau 10', s => s.level >= 10],
  ['l25', '🏆', 'Niveau 25', 'Atteindre le niveau 25', s => s.level >= 25],
  ['l50', '👑', 'Niveau 50', 'Atteindre le niveau 50', s => s.level >= 50],
  ['l100', '🌌', 'Niveau 100', 'Atteindre le niveau 100', s => s.level >= 100],
  ['early', '🌅', 'Lève-tôt', 'Une quête avant 8 h', s => s.early >= 1],
  ['balanced', '☯️', 'Équilibre', '100 XP dans chaque attribut', s => Object.keys(ATTRS).every(a => (s.attrs[a] || 0) >= 100)],
  ['master', '🧠', 'Spécialiste', '1 000 XP dans un attribut', s => Object.values(s.attrs).some(v => v >= 1000)],
  ['weekly', '📅', 'Régulier', 'Quota hebdomadaire 4 semaines de suite', s => s.weekBest >= 4],
  ['abst30', '⛓️', 'Volonté de fer', '30 jours d\'abstinence', s => s.abstBest >= 30],
  ['camp', '🗺️', 'Explorateur', 'Terminer une campagne', s => s.campDone >= 1],
  ['focus', '🎯', 'Concentré', '10 blocs de concentration', s => s.focus >= 10],
  ['once10', '📌', 'Efficace', '10 quêtes uniques terminées', s => s.onceDone >= 10],
  // journal d'humeur
  ['mood7', '🌤️', 'Introspection', '7 jours d\'humeur notés', s => s.moodDays >= 7],
  ['mood30', '📔', 'Journal de bord', '30 jours d\'humeur notés', s => s.moodDays >= 30],
  ['mood100', '🧘', 'Sage', '100 jours d\'humeur notés', s => s.moodDays >= 100],
  ['notes20', '✍️', 'Plume', '20 notes écrites dans le journal', s => s.moodNotes >= 20],
  // quiz du jour
  ['quiz1', '💡', 'Curieux', 'Terminer un quiz du jour', s => s.quizDays >= 1],
  ['quizs7', '📚', 'Assidu', 'Quiz du jour 7 jours de suite', s => s.quizStreak >= 7],
  ['quizp10', '🎓', 'Érudit', '10 quiz sans faute', s => s.quizPerfect >= 10],
  ['quiz100', '🦉', 'Encyclopédie', '100 bonnes réponses au quiz', s => s.quizGood >= 100],
  ['cap50', '🗺️', 'Globe-trotteur', '50 capitales trouvées au quiz', s => s.capitals >= 50],
  ['script10', '🔤', 'Polyglotte', '10 écritures du monde reconnues', s => s.scripts >= 10],
  ['goal1', '🏔️', 'Cap atteint', 'Atteindre un objectif à long terme', s => s.goalsDone >= 1],
  ['event1', '🎊', 'De toutes les fêtes', 'Réussir un événement de saison', s => s.eventsWon >= 1],
];

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const dkey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return dkey(d); };
const today = () => dkey(new Date());
const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);

/* ---------- état ---------- */
let state = load();
let ui = { tab: state.active ? 'train' : 'today', filter: 'todo', sub: 'stats', shop: 'shop', game: 'team', date: today() }; // on rouvre sur la séance en cours

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.habits) && s.log) return normalize(s);
  } catch (e) { /* stockage indisponible ou corrompu */ }
  return normalize({ v: 1, profile: null, habits: [], log: {} });
}
// Complète un état ancien ou importé avec les collections ajoutées depuis.
function normalize(s) {
  s = { unlocked: {}, extras: {}, bosses: {}, rewards: [], purchases: [], bag: [], metrics: [], measures: {}, workouts: [], sessions: [], active: null, restSec: 90, campaigns: [], timer: null, seen: {}, mood: {}, quiz: {}, goals: [], lastBackup: '', tquiz: { best: {}, runs: [], xpDay: '' }, events: {}, ...s };
  s.game = { best: 0, gear: {}, spent: 0, earned: 0, stock: null, stockDay: '', lastSeen: 0, rerolls: 0, chests: [], chestDays: {}, loot: [], comp: {}, talents: {}, dungeon: null, pet: null, ...s.game };
  if (s.shopV !== 2) { // passage au catalogue par marchand : on garde les récompenses créées à la main
    const old = ['Un épisode de série', '1 h de jeu vidéo', 'Achat plaisir', 'Repas plaisir'];
    const custom = s.rewards.filter(r => !old.includes(r.name)).map(r => ({ cat: 'fun', ...r }));
    s.rewards = [...REWARDS_DEFAULT.map(([cat, icon, name, cost], i) => ({ id: 'r' + i, cat, icon, name, cost })), ...custom];
    s.shopV = 2;
  }
  return s;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (e) { toast('⚠️ Sauvegarde impossible sur cet appareil'); }
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const habit = id => state.habits.find(h => h.id === id);
const entry = (k, id) => state.log[k]?.[id];
const typeOf = h => h.type || 'daily'; // daily, weekly, abstain, once
const activeOn = (h, k) => k >= h.createdAt && (!h.archivedAt || k < h.archivedAt);
// Quêtes obligatoires un jour donné (quotidiennes) : elles comptent pour la journée parfaite et les rattrapages.
const dueOn = (h, k) => typeOf(h) === 'daily' && h.days.includes(parse(k).getDay()) && activeOn(h, k);
const dueList = k => state.habits.filter(h => dueOn(h, k));
// Quêtes affichées dans la liste du jour (l'abstinence a sa propre carte).
function shownOn(h, k) {
  if (!activeOn(h, k)) return false;
  const t = typeOf(h);
  if (t === 'daily') return dueOn(h, k);
  if (t === 'weekly') return entry(k, h.id)?.s === 'done' || weekDone(h, k, k) < h.perWeek; // visible jusqu'à ce que le quota soit atteint
  if (t === 'once') return !h.doneAt || h.doneAt === k;
  return false;
}

function levelInfo(xp) {
  let level = 1, need = 100;
  while (xp >= need) { xp -= need; level++; need = Math.min(100 + (level - 1) * 25, LEVEL_COST_CAP); }
  return { level, into: xp, need };
}

function classOf(s) {
  const top = Object.entries(s.attrs).sort((a, b) => b[1] - a[1])[0];
  if (!top || top[1] < 100) return { name: 'Novice', icon: '🌱' };
  const balanced = Math.min(...Object.keys(ATTRS).map(a => s.attrs[a] || 0)) >= top[1] * 0.7;
  const [base, icon] = balanced ? ['Aventurier', '🧭'] : CLASSES[top[0]];
  return { icon, name: s.level < 10 ? `Apprenti ${base}` : s.level < 25 ? base : s.level < 50 ? `Maître ${base}` : `${base} légendaire` };
}

function isPerfect(k) {
  const due = dueList(k);
  return due.length > 0 && due.every(h => entry(k, h.id)?.s === 'done') && !state.habits.some(h => typeOf(h) === 'abstain' && (h.slips || []).includes(k));
}

function habitStreak(h, from = today()) {
  if (typeOf(h) !== 'daily') return 0;
  let n = 0;
  for (let i = 0, k = from; i < 730 && k >= h.createdAt; i++, k = addDays(k, -1)) {
    if (!dueOn(h, k)) continue;
    const s = entry(k, h.id)?.s;
    if (s === 'done') n++;
    else if (s !== 'skip' && i > 0) break; // la journée en cours ne casse pas la série
  }
  return n;
}

// Série globale : jours consécutifs avec au moins une quête terminée. Le jour `from` ne casse rien tant qu'il est en cours
// (`assume` le compte comme réussi) ; un jour sans quête prévue, ou entièrement ignoré, est neutre.
function globalStreak(from = today(), assume = false) {
  const first = Object.keys(state.log).sort()[0] || from;
  let n = 0;
  for (let i = 0, k = from; k >= first || i === 0; i++, k = addDays(k, -1)) {
    if (Object.values(state.log[k] || {}).some(e => e.s === 'done') || (i === 0 && assume)) n++;
    else if (i > 0 && !dueList(k).every(h => entry(k, h.id)?.s === 'skip')) break;
  }
  return n;
}
const frameOf = s => (s.slayer ? 'fboss' : 'f' + s.rank);
const titleFor = streak => TITLES.findLast(t => streak >= t[0]);
// XP d'une quête terminée le jour k, bonus de titre inclus.
function withTitle(base, k) {
  const t = titleFor(globalStreak(k, true));
  return t ? Math.round(base * (1 + t[2] / 100)) : base;
}

function seeded(str) {
  let h = 2166136261;
  for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 10000) / 10000; };
}

// Tire, à la première ouverture du jour, les quêtes de rattrapage (une par quête ratée la veille) et l'éventuelle quête bonus.
function ensureExtras() {
  const t = today(), p = state.profile;
  if (!p || state.extras[t]) return;
  const rnd = seeded(t + p.startDate), list = [], y = addDays(t, -1);
  if (y >= p.startDate) {
    // Par priorité : écarts d'abstinence, quotas hebdomadaires (le lundi), puis quêtes quotidiennes ratées.
    const missed = state.habits.filter(h => typeOf(h) === 'abstain' && (h.slips || []).includes(y)).map(h => [h, `Écart sur « ${h.name} » hier`]);
    if (parse(t).getDay() === 1) {
      const lm = addDays(t, -7);
      for (const h of state.habits) if (typeOf(h) === 'weekly' && h.createdAt <= lm && activeOn(h, y) && weekDone(h, lm) < h.perWeek) missed.push([h, `Quota de « ${h.name} » non atteint la semaine dernière`]);
    }
    for (const h of dueList(y)) if (!['done', 'skip'].includes(entry(y, h.id)?.s)) missed.push([h, `« ${h.name} » ratée hier`]);
    for (const [h, why] of missed.slice(0, MAX_CATCHUP)) {
      const pool = CATCHUP[h.attr].filter(q => !list.some(x => x.name === q[1]));
      const q = pool[Math.floor(rnd() * pool.length)];
      if (q) list.push({ id: 'x' + uid(), kind: 'catchup', icon: q[0], name: q[1], attr: h.attr, xp: CATCHUP_XP, pen: CATCHUP_PENALTY, for: h.name, why });
    }
  }
  if (rnd() < BONUS_CHANCE) {
    const recent = new Set(Object.entries(state.extras).filter(([k]) => k >= addDays(t, -21)).flatMap(([, l]) => l.map(x => x.name)));
    const pool = BONUS.filter(q => !recent.has(q[1])); // pas deux fois la même en trois semaines
    const q = (pool.length ? pool : BONUS)[Math.floor(rnd() * (pool.length || BONUS.length))];
    list.push({ id: 'x' + uid(), kind: 'bonus', icon: q[0], name: q[1], attr: q[2], xp: BONUS_XP });
  }
  state.extras[t] = list;
  save();
}

function compute() {
  const s = { xp: 0, attrs: {}, perDay: {}, done: 0, perfect: 0, early: 0, penalty: 0, focus: 0, onceDone: 0, abstBest: 0, campDone: 0, weekBest: 0 };
  const t = today();
  for (const [k, day] of Object.entries(state.log)) {
    let dayXp = 0;
    for (const [id, e] of Object.entries(day)) {
      if (e.s !== 'done') continue;
      if (e.focus) s.focus++;
      if (typeOf(habit(id) || {}) === 'once' && habit(id)) s.onceDone++;
      dayXp += e.xp;
      s.attrs[e.attr] = (s.attrs[e.attr] || 0) + e.xp;
      if (e.quiz) continue; // le quiz rapporte de l'XP mais ne compte pas comme une quête
      s.done++;
      if (e.t && new Date(e.t).getHours() < 8 && dkey(new Date(e.t)) === k) s.early++;
    }
    if (isPerfect(k)) { s.perfect++; dayXp += PERFECT_BONUS; }
    if (dayXp) s.perDay[k] = dayXp;
    s.xp += dayXp;
  }
  // Pénalités : quêtes de rattrapage non faites le jour où elles sont tombées.
  for (const [k, list] of Object.entries(state.extras)) {
    if (k >= t) continue;
    const pen = list.reduce((a, x) => a + (x.kind === 'catchup' && entry(k, x.id)?.s !== 'done' ? x.pen : 0), 0);
    if (pen) { s.penalty += pen; s.perDay[k] = (s.perDay[k] || 0) - pen; s.xp -= pen; }
  }
  // Paliers d'abstinence et campagnes terminées.
  const award = (k, xp, attr) => { s.xp += xp; s.perDay[k] = (s.perDay[k] || 0) + xp; s.attrs[attr] = (s.attrs[attr] || 0) + xp; };
  for (const h of state.habits) {
    const ty = typeOf(h);
    if (ty === 'abstain') {
      s.abstBest = Math.max(s.abstBest, ...abstRuns(h).map(([a, b]) => diffDays(b, a)));
      for (const [d, , xp] of abstMilestones(h)) award(d, xp, h.attr);
    } else if (ty === 'weekly') s.weekBest = Math.max(s.weekBest, weekStreak(h));
  }
  for (const c of state.campaigns) if (c.doneAt) { award(c.doneAt, CAMP[c.tpl].reward, CAMP[c.tpl].attr); s.campDone++; }
  s.eventsWon = 0;
  for (const key of Object.keys(state.events || {})) { const d = eventWonAt(key); if (d) { award(d, EVENT_XP, eventOf(state.events[key].id)[5]); s.eventsWon++; } }
  s.goalsDone = 0;
  for (const g of state.goals || []) { for (const [, xp, hit, pay] of goalSteps(g)) if (hit && pay <= t) award(pay, xp, g.attr); if (g.doneAt) s.goalsDone++; }
  // Boss mensuels vaincus : récompense en XP.
  s.bossWins = 0;
  const prevMonth = dkey(new Date(parse(t).getFullYear(), parse(t).getMonth() - 1, 1)).slice(0, 7);
  for (const [m, b] of Object.entries(state.bosses).sort()) {
    const progress = bossProgress(m, b), won = progress >= b.target;
    if (won) { s.xp += b.reward; s.bossWins++; }
    if (m === t.slice(0, 7)) s.boss = { ...b, progress, won };
    if (won && m >= prevMonth) s.slayer = b; // titre et cadre gardés jusqu'à la fin du mois suivant la victoire
  }
  s.xp = Math.max(0, s.xp);
  s.coins = Math.max(0, s.xp - state.purchases.reduce((a, p) => a + p.cost, 0) + state.game.earned - state.game.spent); // or : XP gagné + boss de l'Arène − achats
  Object.assign(s, levelInfo(s.xp));
  s.cls = classOf(s);
  s.gstreak = globalStreak();
  s.title = titleFor(s.gstreak);
  s.streak = Math.max(s.gstreak, ...state.habits.map(h => habitStreak(h)));
  s.seasonXp = Math.max(0, Object.entries(s.perDay).reduce((a, [k, v]) => a + (k.startsWith(t.slice(0, 7)) ? v : 0), 0));
  s.rank = RANKS.findLastIndex(r => s.seasonXp >= r[1]);
  s.dayNum = state.profile ? diffDays(today(), state.profile.startDate) + 1 : 1;
  // journal et quiz (pour les succès)
  const moods = Object.values(state.mood);
  s.moodDays = moods.filter(m => m.m && m.e).length; s.moodNotes = moods.filter(m => m.n).length;
  Object.assign(s, { quizDays: 0, quizPerfect: 0, quizGood: 0, quizStreak: 0, capitals: 0, scripts: 0 });
  {
    let run = 0, prev = '';
    const caps = new Set(), scr = new Set();
    for (const k of Object.keys(state.quiz).sort()) {
      const d = state.quiz[k], done = d.ans.length >= d.ids.length, good = d.ans.filter(a => a === 0).length;
      s.quizGood += good;
      d.ids.forEach((id, j) => { if (d.ans[j] === 0 && typeof id === 'string') { const [, n, t] = id.match(/^w(\d+)([cpe])$/) || []; if (t === 'e') scr.add(n); else if (t) caps.add(n); } });
      if (!done) continue;
      s.quizDays++; if (good === d.ids.length) s.quizPerfect++;
      run = prev && addDays(prev, 1) === k ? run + 1 : 1; prev = k; s.quizStreak = Math.max(s.quizStreak, run);
    }
    s.capitals = caps.size; s.scripts = scr.size;
  }
  return s;
}

/* ---------- actions sur les quêtes ---------- */
function mutate(fn) {
  const before = compute();
  const wasPerfect = isPerfect(ui.date);
  fn();
  if (state.goals?.length) goalCheck();
  const after = compute();
  for (const [id, e, name, , test] of ACHIEVEMENTS) {
    if (!state.unlocked[id] && test(after)) {
      state.unlocked[id] = today();
      toast(`${e} Succès débloqué : ${name}`, true);
    }
  }
  save();
  render();
  if (!wasPerfect && isPerfect(ui.date)) toast(`✨ Journée parfaite ! +${PERFECT_BONUS} XP`, true);
  if (after.title && after.title !== before.title) toast(`🎖️ Titre obtenu : ${after.title[1]} (+${after.title[2]} % d'XP)`, true);
  if (after.boss?.won && !before.boss?.won) toast(`💀 ${after.boss.name} est vaincu ! +${after.boss.reward} XP, titre et cadre de Tueur de boss`, true);
  if (after.cls.name !== before.cls.name) toast(`${after.cls.icon} Nouvelle classe : ${after.cls.name}`, true);
  if (after.rank > before.rank) toast(`${RANKS[after.rank][2]} Rang ${RANKS[after.rank][0]} atteint : nouveau cadre`, true);
  for (const sp of window.G_SUPPORTS || []) if (before.level < sp.lvl && after.level >= sp.lvl) toast(`${sp.icon} Nouveau compagnon dans l'Arène : ${sp.name}, ${sp.role.toLowerCase()}`, true);
  if (after.level > before.level) levelUp(after.level);
}

function setEntry(k, id, e) {
  if (!e) { if (state.log[k]) { delete state.log[k][id]; if (!Object.keys(state.log[k]).length) delete state.log[k]; } return; }
  (state.log[k] ||= {})[id] = e;
}
// XP d'une quête terminée : moitié si une quête unique est en retard, +50 % si faite avant l'heure fixée (le jour même).
function doneEntry(h, k) {
  let xp = h.xp, why = '';
  if (typeOf(h) === 'once' && h.due && k > h.due) { xp = Math.round(xp / 2); why = 'en retard, XP divisé par 2'; }
  if (h.before && k === today() && nowHM() < h.before) { xp = Math.round(xp * (1 + BEFORE_BONUS / 100)); why = `avant ${fmtH(h.before)}, +${BEFORE_BONUS} %`; }
  return { s: 'done', xp: withTitle(xp, k), attr: h.attr, t: Date.now(), ...(h.target ? { n: h.target } : {}), ...(why ? { why } : {}) };
}
const gainToast = (e, label) => toast(`+${e.xp} XP · ${label}${e.why ? ` (${e.why})` : ''}`);
function markDone(h, k) {
  const e = doneEntry(h, k);
  setEntry(k, h.id, e);
  if (typeOf(h) === 'once') h.doneAt = k;
  gainToast(e, ATTRS[h.attr].label);
  if (h.camp) campAdvance(h);
}

function toggle(id) {
  const h = habit(id), k = ui.date;
  mutate(() => {
    if (entry(k, id)?.s === 'done') { setEntry(k, id, null); delete h.doneAt; if (h.camp) campRollback(h); }
    else markDone(h, k);
  });
}
// Quêtes bonus et de rattrapage : valables uniquement le jour où elles apparaissent.
function toggleExtra(id) {
  const k = ui.date, x = (state.extras[k] || []).find(x => x.id === id);
  if (!x || k !== today()) return;
  mutate(() => {
    if (entry(k, id)?.s === 'done') return setEntry(k, id, null);
    const e = { s: 'done', xp: withTitle(x.xp, k), attr: x.attr, t: Date.now() };
    setEntry(k, id, e); gainToast(e, x.kind === 'bonus' ? 'Quête bonus' : 'Rattrapage');
  });
}
function increment(id) {
  const h = habit(id), k = ui.date;
  const n = Math.min(h.target, (entry(k, id)?.n || 0) + stepOf(h));
  mutate(() => {
    if (n >= h.target) markDone(h, k);
    else setEntry(k, id, { s: 'prog', n });
  });
}
const stepOf = h => (h.target <= 12 ? 1 : h.target <= 60 ? 5 : 10);

/* ---------- rendu ---------- */
const $ = id => document.getElementById(id);

function render() {
  if (!state.profile) { $('view').innerHTML = welcome(); $('nav').innerHTML = ''; return; }
  ensureProgress();
  ensureExtras();
  ensureBoss();
  checkMilestones();
  window.ensureChests?.();
  window.petCheck?.();
  eventCheck();
  if (ui.tab === 'game') catchUp();
  const s = compute();
  $('view').innerHTML = { today: viewToday, train: viewTrain, game: x => viewGame(x), shop: viewShop, stats: viewStats, profile: viewProfile }[ui.tab](s); // viewGame vient de game.js, chargé après
  $('nav').innerHTML = `<div class="inner">${[['today', '⚔️', 'Quêtes'], ['train', '🏋️', 'Séances'], ['game', '🏰', 'Arène'], ['shop', '🛒', 'Boutique'], ['stats', '📈', 'Progrès'], ['profile', '⚙️', 'Profil']]
    .map(([t, e, l]) => `<button data-act="tab" data-id="${t}" class="${ui.tab === t ? 'on' : ''}"><span>${e}</span>${l}</button>`).join('')}</div>`;
  tickRest();
  setTimeout(tickTimer);
  maybeMonth();
  maybeRecap();
}

function viewToday(s) {
  const k = ui.date, p = state.profile, isToday = k === today();
  const dayNum = diffDays(k, p.startDate) + 1;
  const due = state.habits.filter(h => shownOn(h, k));
  const abst = state.habits.filter(h => typeOf(h) === 'abstain' && activeOn(h, k));
  const groups = { todo: [], done: [], skip: [] };
  for (const h of due) { const st = entry(k, h.id)?.s; groups[st === 'done' ? 'done' : st === 'skip' ? 'skip' : 'todo'].push(h); }
  const extras = (state.extras[k] || []).filter(x => (entry(k, x.id)?.s === 'done') === (ui.filter === 'done') && ui.filter !== 'skip');
  const xDone = (state.extras[k] || []).filter(x => entry(k, x.id)?.s === 'done').length;
  const counts = { todo: groups.todo.length + (state.extras[k] || []).length - xDone, done: groups.done.length + xDone, skip: groups.skip.length };
  const list = groups[ui.filter];
  const dateLabel = parse(k).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const msg = !due.length ? 'Aucune quête prévue ce jour.' : !groups.todo.length ? 'Tout est bouclé. Bien joué !' : groups.done.length ? 'Tu assures, continue !' : 'Une quête à la fois.';
  const empty = { todo: ['🎉', due.length ? 'Plus rien à faire ici.' : 'Ajoute ta première quête avec le bouton +.'], done: ['🗡️', 'Aucune quête terminée pour l\'instant.'], skip: ['⏭️', 'Aucune quête ignorée.'] }[ui.filter];

  return `
  ${isToday ? welcomeCard(s, groups, due) : `<div class="hud">
    <span class="chip lvl">NIV. ${s.level}</span>
    <span class="chip">🔥 ${s.gstreak}</span>
    <span class="chip xp">⚡ ${s.xp.toLocaleString('fr-FR')} XP</span>
    <span class="chip">🪙 ${s.coins.toLocaleString('fr-FR')}</span>
  </div>`}
  <div class="day-head">
    <div>
      <h1 class="day-title">${dayNum > PROGRAM_DAYS ? `Jour ${dayNum}` : `Jour ${dayNum} <small>/ ${PROGRAM_DAYS}</small>`}</h1>
      <p class="day-sub">${esc(dateLabel)} · ${msg}</p>
    </div>
    <div class="row">
      <button class="icon-btn" data-act="day" data-id="-1" aria-label="Jour précédent" ${k <= p.startDate ? 'disabled' : ''}>‹</button>
      <button class="icon-btn" data-act="day" data-id="1" aria-label="Jour suivant" ${isToday ? 'disabled' : ''}>›</button>
    </div>
  </div>
  <div class="xpbar">
    <div class="row between"><span>Niveau ${s.level}</span><span>${s.into} / ${s.need} XP</span></div>
    <div class="bar"><i style="width:${(s.into / s.need) * 100}%"></i></div>
  </div>
  ${isToday ? backupCard() : ''}
  ${moodCard(k)}
  ${isToday ? goalStrip() + eventCard(s) + bossCard(s) + campCards() : ''}
  ${isToday ? `<button class="btn block focus-btn" data-act="focus">🎯 Concentration · ${FOCUS_MIN} min · +${FOCUS_XP} XP<span class="muted small">${focusCount(k)} / ${FOCUS_MAX} blocs aujourd'hui</span></button>` : ''}
  ${quizCard(k)}
  <div class="tabs">
    ${[['todo', 'À faire'], ['done', 'Terminé'], ['skip', 'Ignoré']].map(([f, l]) => `<button class="tab ${ui.filter === f ? 'on' : ''}" data-act="filter" data-id="${f}">${l}<b>${counts[f]}</b></button>`).join('')}
    <button class="icon-btn" data-act="new" aria-label="Nouvelle quête">+</button>
  </div>
  ${extras.map(x => extraCard(x, k)).join('')}
  ${list.length ? list.map(h => questCard(h, k)).join('') : extras.length ? '' : `<div class="empty"><span class="e">${empty[0]}</span>${empty[1]}</div>`}
  ${ui.filter === 'todo' && abst.length ? `<span class="label section">Abstinences</span>${abst.map(h => abstainCard(h, k)).join('')}` : ''}`;
}

// Bandeau d'accueil : avatar, salut selon l'heure, progression du jour, indicateurs et phrase de motivation.
function welcomeCard(s, groups, due) {
  const t = today(), h = new Date().getHours(), name = esc(state.profile.name);
  const hello = h < 5 ? 'Encore debout' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
  const total = due.length - groups.skip.length, done = groups.done.length, pct = total ? done / total : 0;
  const xpLeft = groups.todo.reduce((a, q) => a + (q.xp || 0), 0);
  const chests = state.game?.chests?.length || 0, buffs = typeof activeBuffs === 'function' ? activeBuffs().length : 0;
  const R = 34, C = 2 * Math.PI * R;
  return `
  <div class="card welcome-card frame ${frameOf(s)}">
    <div class="row" style="gap:14px;align-items:center">
      <button class="avatar" data-act="tab" data-id="profile" aria-label="Profil"><img src="assets/screens/avatar.webp" alt=""><span class="avatar-lvl">${s.level}</span></button>
      <div style="flex:1;min-width:0">
        <div class="label">${esc(s.cls.icon)} ${esc(s.cls.name)}</div>
        <div class="hello">${hello}, ${name}</div>
        <p class="motto">${motivation(s, groups, due)}</p>
      </div>
      <svg class="ring" viewBox="0 0 80 80" role="img" aria-label="${done} quêtes sur ${total} terminées">
        <circle cx="40" cy="40" r="${R}" class="ring-bg"/>
        <circle cx="40" cy="40" r="${R}" class="ring-fg" stroke-dasharray="${(C * pct).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 40 40)"/>
        <text x="40" y="38" text-anchor="middle" class="ring-n">${done}/${total}</text>
        <text x="40" y="53" text-anchor="middle" class="ring-l">${total ? (pct === 1 ? 'fini !' : `+${xpLeft} XP`) : '—'}</text>
      </svg>
    </div>
    <div class="q-top" style="margin:12px 0 0">
      <span class="chip">🔥 ${s.gstreak} j</span>
      ${(() => { const p = window.petInfo?.(s); return p ? `<button class="chip pet-chip" data-act="tab" data-id="game">${typeof petVisual === 'function' ? petVisual(p.sp, p.st) : p.icon} ${esc(p.name)}${p.sad ? ' 😢' : ''}</button>` : ''; })()}
      <span class="chip xp">⚡ ${s.xp.toLocaleString('fr-FR')} XP</span>
      <span class="chip">🪙 ${s.coins.toLocaleString('fr-FR')}</span>
      ${s.title ? `<span class="chip title">🎖️ ${s.title[1]} +${s.title[2]} %</span>` : ''}
      ${s.slayer ? '<span class="chip title">💀 Tueur de boss</span>' : ''}
      <button class="chip ${buffs ? 'good' : ''}" data-act="tab" data-id="game">✨ ${buffs}/5 bonus</button>
      ${chests ? `<button class="chip title" data-act="tab" data-id="game">🎁 ${chests} coffre${chests > 1 ? 's' : ''}</button>` : ''}
    </div>
  </div>`;
}

// Phrase du jour : la situation la plus importante l'emporte.
function motivation(s, groups, due) {
  const t = today(), h = new Date().getHours(), total = due.length - groups.skip.length, done = groups.done.length;
  const catchups = (state.extras[t] || []).filter(x => x.kind === 'catchup' && entry(t, x.id)?.s !== 'done').length;
  const anyDone = Object.values(state.log[t] || {}).some(e => e.s === 'done');
  const next = TITLES.find(x => s.gstreak < x[0]), b = s.boss;
  const daysLeft = diffDays(monthEnd(t), t);
  if (total && done === total && isPerfect(t)) return '✨ Journée parfaite. Ton coffre t\'attend dans l\'Arène.';
  if (catchups) return `⚠ ${catchups} rattrapage${catchups > 1 ? 's' : ''} à faire avant ce soir, sinon −${CATCHUP_PENALTY} XP chacun.`;
  if (!anyDone && s.gstreak >= 2 && h >= 18) return `🔥 Ta série de ${s.gstreak} jours est en jeu : une seule quête suffit à la sauver.`;
  if (next && next[0] - s.gstreak <= 3 && s.gstreak > 0) { const d = next[0] - s.gstreak; return `🎖️ ${d === 1 ? 'Plus qu\'un jour' : `Encore ${d} jours`} de série pour devenir « ${next[1]} » (+${next[2]} % d'XP).`; }
  if (b && !b.won && b.progress / b.target >= 0.75) return `👹 ${esc(b.name)} vacille : encore ${b.target - b.progress} pour l'achever.`;
  if (b && !b.won && daysLeft <= 7) return `👹 ${daysLeft <= 1 ? 'Dernier jour' : `Plus que ${daysLeft} jours`} pour vaincre ${esc(b.name)} : il reste ${b.target - b.progress} à faire.`;
  if (!total) return 'Aucune quête prévue aujourd\'hui. Une quête bonus, peut-être ?';
  if (!done) return h < 12 ? 'Une quête à la fois. Commence par la plus simple.' : 'La journée n\'est pas finie : une première quête change tout.';
  if (s.gstreak >= 7 && done < total) return `${s.gstreak} jours d'affilée. Encore ${total - done} quête${total - done > 1 ? 's' : ''} pour boucler celle-ci.`;
  return `${done} sur ${total} : tu es lancé, continue !`;
}

function extraCard(x, k) {
  const done = entry(k, x.id)?.s === 'done', bonus = x.kind === 'bonus', expired = k !== today();
  const art = QUEST_ART[x.icon];
  const sub = done ? 'Terminée' : bonus ? (expired ? 'Expirée' : 'Facultative · disparaît ce soir')
    : expired ? `Non faite · −${x.pen} XP` : `${esc(x.why || `« ${x.for} » ratée hier`)} · −${x.pen} XP si non faite ce soir`;
  return `
  <article class="quest extra ${x.kind} ${done ? 'done' : ''} ${art ? 'art' : ''}" style="--c:${bonus ? 'var(--gold)' : 'var(--danger)'}${art ? `;--img:url(assets/quests/${art[0]}.webp);--y:${art[1]}%` : ''}">
    ${art ? '' : `<div class="q-ico">${esc(x.icon)}</div>`}
    <div class="q-body">
      <div class="q-top">
        <span class="chip tag">${bonus ? '★ Quête bonus' : '⚠ Rattrapage'}</span>
        <span class="chip xp">+${x.xp} XP</span>
        <span class="chip attr" style="--c:${ATTRS[x.attr].color}">${ATTRS[x.attr].label}</span>
      </div>
      <h3>${esc(x.name)}</h3>
      <p>${sub}</p>
    </div>
    <div class="q-actions">${expired ? '' : `<button class="check ${done ? 'on' : ''}" data-act="xtoggle" data-id="${x.id}" aria-label="${done ? 'Annuler' : 'Terminer'} ${esc(x.name)}">✓</button>`}</div>
  </article>`;
}

function questCard(h, k) {
  const e = entry(k, h.id), a = ATTRS[h.attr], type = typeOf(h);
  const done = e?.s === 'done', skipped = e?.s === 'skip';
  const n = done ? h.target : e?.n || 0;
  const art = QUEST_ART[h.icon], c = campaignOf(h);
  const running = state.timer?.kind === 'quest' && state.timer.id === h.id;
  const st = type === 'weekly' ? weekStreak(h, k) : habitStreak(h, k);
  const late = type === 'once' && !done && h.due && k > h.due;
  const chips = [
    c ? `<span class="chip title">🗺️ Étape ${campStep(c, h) + 1} · ${campCount(h)} / ${CAMP[c.tpl].steps[campStep(c, h)].need}</span>` : '',
    st ? `<span class="chip">🔥 ${st} ${type === 'weekly' ? 'sem.' : 'j'}</span>` : '',
    `<span class="chip xp">+${late ? Math.round(h.xp / 2) : h.xp} XP</span>`,
    `<span class="chip attr">${a.label}</span>`,
    type === 'weekly' ? `<span class="chip">📅 ${weekDone(h, k)} / ${h.perWeek} cette semaine</span>` : '',
    type === 'once' && !done ? `<span class="chip ${late ? 'bad' : ''}">${late ? `⚠ En retard de ${diffDays(k, h.due)} j` : h.due === k ? '📌 Dernier jour' : `📌 Avant le ${fmtD(h.due)}`}</span>` : '',
    h.before ? `<span class="chip">⏰ Avant ${fmtH(h.before)} : +${BEFORE_BONUS} %</span>` : '',
    h.prog ? `<span class="chip">📈 +${h.prog}${h.timer ? ' min' : ''} / sem.</span>` : '',
  ].join('');
  return `
  <article class="quest ${done ? 'done' : ''} ${art ? 'art' : ''}" style="--c:${a.color}${art ? `;--img:url(assets/quests/${art[0]}.webp);--y:${art[1]}%` : ''}">
    ${art ? '' : `<div class="q-ico">${esc(h.icon)}</div>`}
    <button class="q-body" data-act="menu" data-id="${h.id}">
      <div class="q-top">${chips}</div>
      <h3>${esc(h.name)}</h3>
      ${h.target ? `<p>${n} / ${h.target} ${esc(h.unit || '')}</p><div class="bar"><i style="width:${(n / h.target) * 100}%"></i></div>`
        : h.timer ? `<p>⏱️ ${h.timer} min${running ? ' · minuteur en cours' : ''}</p>` : h.note ? `<p>${esc(h.note)}</p>` : ''}
    </button>
    <div class="q-actions">
      ${skipped ? `<button class="plus" style="padding:0 10px" data-act="unskip" data-id="${h.id}">Reprendre</button>` : `
      <button class="check ${done ? 'on' : ''}" data-act="toggle" data-id="${h.id}" aria-label="${done ? 'Annuler' : 'Terminer'} ${esc(h.name)}">✓</button>
      ${h.target && !done ? `<button class="plus" data-act="inc" data-id="${h.id}">+${stepOf(h)}</button>` : ''}
      ${h.timer && !done && k === today() ? `<button class="plus" data-act="startQ" data-id="${h.id}" ${state.timer ? 'disabled' : ''}>${running ? '⏳' : `▶ ${h.timer}′`}</button>` : ''}`}
    </div>
  </article>`;
}

function viewStats(s) {
  const tabs = `<h1 class="page-title">Progression</h1>
  <div class="tabs scroll" style="margin-top:12px">${[['stats', 'Stats'], ['goals', 'Objectifs'], ['quests', 'Quêtes'], ['mood', 'Humeur'], ['measures', 'Mesures'], ['ach', 'Succès']].map(([f, l]) => `<button class="tab ${ui.sub === f ? 'on' : ''}" data-act="sub" data-id="${f}">${l}</button>`).join('')}</div>`;
  if (ui.sub === 'measures') return tabs + viewMeasures();
  if (ui.sub === 'ach') return tabs + viewAch();
  if (ui.sub === 'quests') return tabs + viewQuestStats();
  if (ui.sub === 'mood') return tabs + viewMood();
  if (ui.sub === 'goals') return tabs + viewGoals();
  const p = state.profile, t = today();
  // XP sur 14 jours
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const xpOf = k => Math.max(0, s.perDay[k] || 0);
  const max = Math.max(50, ...days.map(xpOf));
  const week = days.slice(7).reduce((a, k) => a + xpOf(k), 0);
  const prev = days.slice(0, 7).reduce((a, k) => a + xpOf(k), 0);
  // saison = mois en cours
  const seasonXp = s.seasonXp, rank = RANKS[s.rank], next = RANKS[s.rank + 1];
  const nextTitle = TITLES.find(x => s.gstreak < x[0]);
  const endOfMonth = new Date(parse(t).getFullYear(), parse(t).getMonth() + 1, 0).getDate() - parse(t).getDate();
  // carte du programme
  const cells = Array.from({ length: PROGRAM_DAYS }, (_, i) => {
    const k = addDays(p.startDate, i);
    if (k > t) return '<i class="fut"></i>';
    const due = dueList(k).filter(h => entry(k, h.id)?.s !== 'skip');
    const ratio = due.length ? due.filter(h => entry(k, h.id)?.s === 'done').length / due.length : 0;
    const bg = ratio ? `background:color-mix(in srgb, var(--accent) ${Math.round(25 + ratio * 75)}%, var(--surface2))` : '';
    return `<i class="${k === t ? 'now' : ''}" style="${bg}" title="Jour ${i + 1}"></i>`;
  }).join('');
  const doneDays = Math.min(Math.max(s.dayNum, 1), PROGRAM_DAYS);

  return `
  ${tabs}
  <div class="card level-card frame ${frameOf(s)}">
    <div class="level-badge"><div><b>${s.level}</b><span>NIVEAU</span></div></div>
    <div style="flex:1">
      <span class="chip" style="margin-bottom:8px">${s.cls.icon} ${s.cls.name}</span>
      <div class="big">${s.xp.toLocaleString('fr-FR')}</div>
      <div class="muted small" style="margin:4px 0 10px">XP${s.penalty ? ` (dont −${s.penalty} de pénalités)` : ' gagnés'} · encore ${s.need - s.into} XP pour le niv. ${s.level + 1}</div>
      <div class="bar"><i style="width:${(s.into / s.need) * 100}%"></i></div>
    </div>
  </div>
  <div class="grid2" style="margin-top:14px">
    <div class="card"><span class="label">Quêtes terminées</span><div class="big">${s.done}</div></div>
    <div class="card"><span class="label">Journées parfaites</span><div class="big">${s.perfect}</div></div>
  </div>
  <div class="grid2" style="margin-top:14px"><button class="btn" data-act="recap">📋 Bilan semaine</button><button class="btn" data-act="month">🗓️ Bilan du mois</button></div>
  ${(() => { const mt = monthTitles(); return mt.length ? `<div class="card"><span class="label">Titres du mois</span><div class="q-top" style="margin-top:10px">${mt.map(([m, [i, n]]) => `<button class="chip" data-act="month" data-id="${m}">${i} ${n} · ${parse(m + '-01').toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' })}</button>`).join('')}</div></div>` : ''; })()}
  ${bossCard(s)}
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Série et titre</span><span class="chip">🔥 ${s.gstreak} j</span></div>
    <b style="display:block;font-size:20px;font-weight:900">${s.title ? `🎖️ ${s.title[1]}` : 'Aucun titre'}</b>
    <div class="muted small" style="margin:2px 0 8px">${s.title ? `+${s.title[2]} % d'XP sur chaque quête tant que la série tient` : 'Les titres donnent un bonus d\'XP sur chaque quête'}${nextTitle ? ` · ${nextTitle[1]} (+${nextTitle[2]} %) dans ${nextTitle[0] - s.gstreak} j` : ''}</div>
    <div class="bar"><i style="width:${nextTitle ? (s.gstreak / nextTitle[0]) * 100 : 100}%"></i></div>
  </div>
  <div class="card">
    <span class="label">Attributs</span>
    ${radar(s.attrs)}
    ${Object.entries(ATTRS).map(([id, a]) => `<div class="stat-row" style="--c:${a.color}"><span>${attrIcon(id)}</span><span class="name">${a.label}</span><span class="n">${s.attrs[id] || 0}</span></div>`).join('')}
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">XP / jour · 14 jours</span>
      <span class="chip ${week >= prev ? 'xp' : ''}">${week >= prev ? '▲' : '▼'} ${week} XP cette semaine</span></div>
    <div class="bars">${days.map(k => `<div class="${k === t ? 'today' : ''}"><i class="${xpOf(k) ? 'has' : ''}" style="height:${(xpOf(k) / max) * 100}%"></i>${parse(k).getDate()}</div>`).join('')}</div>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Saison · ${esc(parse(t).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))}</span><span class="chip">${endOfMonth} j restants</span></div>
    <div class="rank"><span class="medal">${rankIcon(rank)}</span>
      <div style="flex:1"><b style="display:block;font-size:22px;font-weight:900">${rank[0]}</b>
        <div class="muted small">Cadre ${rank[0]} actif sur ta carte de joueur</div>
        <div class="muted small" style="margin:2px 0 8px">${seasonXp} XP cette saison${next ? ` · ${next[1] - seasonXp} XP avant ${next[0]}` : ' · rang maximal'}</div>
        <div class="bar"><i style="width:${next ? ((seasonXp - rank[1]) / (next[1] - rank[1])) * 100 : 100}%"></i></div></div>
    </div>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Programme · ${PROGRAM_DAYS} jours</span><span class="chip">Jour ${doneDays} / ${PROGRAM_DAYS}</span></div>
    <div class="heat">${cells}</div>
  </div>`;
}

function radar(attrs) {
  const ids = Object.keys(ATTRS), R = 80, C = 110;
  const max = Math.max(100, ...ids.map(a => attrs[a] || 0));
  const pt = (i, r) => { const ang = -Math.PI / 2 + (i * 2 * Math.PI) / ids.length; return [C + Math.cos(ang) * r, C + Math.sin(ang) * r]; };
  const poly = r => ids.map((_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  const val = ids.map((a, i) => pt(i, R * Math.max(0.06, (attrs[a] || 0) / max)).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 220 220" role="img" aria-label="Répartition des attributs">
    ${[1, 0.66, 0.33].map(f => `<polygon points="${poly(R * f)}" fill="none" stroke="#3a342d"/>`).join('')}
    ${ids.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" stroke="#3a342d"/>`; }).join('')}
    <polygon points="${val}" fill="rgba(255,106,0,.35)" stroke="#ff6a00" stroke-width="2"/>
    ${ids.map((a, i) => { const [x, y] = pt(i, R + 18); return ATTR_ART.has(a) ? `<image href="assets/attrs/${a}.webp" x="${x - 10}" y="${y - 10}" width="20" height="20"/>` : `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">${ATTRS[a].icon}</text>`; }).join('')}
  </svg>`;
}

function viewAch() {
  const n = ACHIEVEMENTS.filter(a => state.unlocked[a[0]]).length;
  return `
  <p class="muted" style="margin-top:14px">Tu as débloqué <b style="color:var(--text)">${n} / ${ACHIEVEMENTS.length}</b> succès</p>
  <div class="bar" style="margin-top:12px"><i style="width:${(n / ACHIEVEMENTS.length) * 100}%"></i></div>
  <div class="ach-grid">${ACHIEVEMENTS.map(([id, e, name, desc]) => {
    const art = state.unlocked[id] && ACH_ART.has(id);
    return `<div class="ach ${state.unlocked[id] ? '' : 'locked'} ${art ? 'art' : ''}">${art ? `<img class="ach-img" src="assets/achievements/${id}.webp" alt="" loading="lazy">` : `<span class="e">${e}</span>`}<b>${name}</b><span class="d">${desc}</span></div>`;
  }).join('')}</div>`;
}

function viewProfile(s) {
  const p = state.profile, active = state.habits.filter(h => !h.archivedAt && !(typeOf(h) === 'once' && h.doneAt));
  return `
  <h1 class="page-title">Profil</h1>
  <div class="card frame ${frameOf(s)}">
    <div class="row between" style="margin-bottom:12px"><span class="label">Joueur</span><span class="row" style="gap:6px">${s.bossWins ? `<span class="chip title">💀 ×${s.bossWins}</span>` : ''}<span class="chip">${rankIcon(RANKS[s.rank], 'chip-img')} Cadre ${RANKS[s.rank][0]}</span></span></div>
    <div class="row"><div class="avatar"><img src="assets/screens/avatar.webp" alt=""><span class="avatar-lvl" aria-label="Niveau ${s.level}">${s.level}</span></div>
      <div><div style="font-size:20px;font-weight:900">${esc(p.name)}</div><div class="muted small">Depuis le ${esc(parse(p.startDate).toLocaleDateString('fr-FR'))} · ${s.xp.toLocaleString('fr-FR')} XP</div>
        <div class="q-top" style="margin:6px 0 0"><span class="chip">${s.cls.icon} ${s.cls.name}</span>${s.slayer ? '<span class="chip title">💀 Tueur de boss</span>' : ''}${s.title ? `<span class="chip title">🎖️ ${s.title[1]}</span>` : ''}</div></div></div>
    ${s.slayer ? `<p class="muted small" style="margin-top:10px">Titre et cadre gagnés contre ${esc(s.slayer.name)}, gardés jusqu'à la fin du mois suivant.</p>` : ''}
    <label class="field"><span class="label">Pseudo</span><input class="input" data-change="name" value="${esc(p.name)}" maxlength="24"></label>
  </div>
  ${(() => { const tr = eventTrophies(); return tr.length ? `<div class="card"><span class="label">Trophées d'événements · ${tr.length}</span><div class="q-top" style="margin-top:10px">${tr.map(([, i, n, y]) => `<span class="chip title">${i} ${n} ${y}</span>`).join('')}</div></div>` : ''; })()}
  <div class="card">
    <div class="row between" style="margin-bottom:8px"><span class="label">Mes quêtes · ${active.length}</span><button class="chip" data-act="new">+ Ajouter</button></div>
    ${active.length ? active.map(h => `<button class="list-item" data-act="edit" data-id="${h.id}"><span style="font-size:22px">${esc(h.icon)}</span><span class="t">${esc(h.name)}<br><span class="muted small">${habitDesc(h)}</span></span><span class="muted">›</span></button>`).join('') : '<p class="muted small">Aucune quête active.</p>'}
  </div>
  <div class="card">
    <span class="label">Données et sauvegarde</span>
    <p class="muted small" style="margin:6px 0 10px">Tout est enregistré automatiquement, mais uniquement sur cet appareil. Garde une copie ailleurs (Drive, e-mail…) pour ne rien perdre.</p>
    <div class="stat-row"><span>💾</span><span class="name">Dernière sauvegarde</span><span class="small ${backupAge() == null || backupAge() >= BACKUP_EVERY ? 'bad-txt' : 'good-txt'}" style="margin-left:auto">${backupLabel()}</span></div>
    <div class="stat-row"><span>🛡️</span><span class="name">Stockage protégé</span>${state.persisted ? '<span class="small good-txt" style="margin-left:auto">Oui</span>' : '<button class="chip" style="margin-left:auto" data-act="protect">Activer</button>'}</div>
    <div class="btn-col" style="margin-top:12px">
      <button class="btn primary" data-act="backup">💾 Envoyer une sauvegarde</button>
      <button class="btn" data-act="export">⬇️ Télécharger le fichier</button>
      <button class="btn" data-act="import">⬆️ Importer une sauvegarde</button>
      <button class="btn" data-act="restart">🔁 Relancer le programme au jour 1</button>
      <button class="btn danger" data-act="reset">🗑️ Tout effacer</button>
    </div>
    <input type="file" id="file" accept="application/json,.json,text/plain,.txt" hidden>
    <p class="muted small" style="margin-top:12px;text-align:center">Version ${APP_VERSION.split('-v')[1]}</p>
  </div>`;
}

/* ---------- feuilles modales ---------- */
function openSheet(html) { const again = !$('sheet').hidden; $('sheet').innerHTML = `<div class="sheet${again ? ' still' : ''}">${html}</div>`; $('sheet').hidden = false; } // déjà ouverte : pas de nouvelle animation
function closeSheet() { $('sheet').hidden = true; $('sheet').innerHTML = ''; }

const choice = (name, value, label, checked, type = 'radio') =>
  `<label><input type="${type}" name="${name}" value="${esc(value)}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;

// Écran d'accueil, avant la création du profil.
const welcome = () => `
  <section class="welcome">
    <div class="welcome-top">
      <span class="label">Ton année en 365 quêtes</span>
      <h1>Ascension</h1>
      <p>Transforme tes habitudes en quêtes. Gagne de l'XP, monte de niveau, débloque titres et succès.</p>
    </div>
    <button class="btn primary welcome-cta" data-act="start">Commencer l'aventure</button>
  </section>`;

function onboarding() {
  openSheet(`
  <form data-form="onboard">
    <h2>Bienvenue dans Ascension ⚔️</h2>
    <p class="muted small" style="margin-top:6px">Tes habitudes deviennent des quêtes. Chaque quête terminée te rapporte de l'XP et fait grimper tes attributs.</p>
    <label class="field"><span class="label">Ton pseudo</span><input class="input" name="name" required maxlength="24" placeholder="Héros" autocomplete="off"></label>
    <div class="field"><span class="label">Quêtes de départ (modifiables ensuite)</span>
      <div class="choices">${SUGGESTIONS.map((q, i) => choice('sugg', i, `${q.icon} ${esc(q.name)}`, i < 3, 'checkbox')).join('')}</div></div>
    <div class="actions"><button class="btn primary">Commencer l'aventure</button></div>
  </form>`);
}

function habitForm(id, type) {
  const h = id ? habit(id) : { type, name: '', note: '', icon: { abstain: '🥗', once: '🎯' }[type] || '⭐', attr: 'discipline', xp: 20, days: [0, 1, 2, 3, 4, 5, 6],
    target: '', unit: '', timer: '', prog: '', before: '', perWeek: 3, due: addDays(today(), 7), since: today() };
  type = typeOf(h);
  const emojis = EMOJIS.includes(h.icon) ? EMOJIS : [h.icon, ...EMOJIS];
  const title = id ? { abstain: 'Modifier l\'abstinence' }[type] || 'Modifier la quête'
    : { daily: 'Nouvelle quête quotidienne', weekly: 'Nouvelle quête hebdomadaire', abstain: 'Nouvelle abstinence', once: 'Nouvelle quête unique' }[type];
  const ph = { daily: 'Courir 5 km', weekly: 'Faire du sport', abstain: 'Pas de sucre ajouté', once: 'Prendre rendez-vous chez le dentiste' }[type];
  const camp = !!h.camp;
  openSheet(`
  <form data-form="habit" data-id="${id || ''}" data-type="${type}">
    <h2>${title}</h2>
    ${camp ? '<p class="muted small" style="margin-top:4px">Quête de campagne : jours, objectif et options sont fixés par la campagne.</p>' : ''}
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="40" value="${esc(h.name)}" placeholder="${ph}" autocomplete="off"></label>
    <label class="field"><span class="label">Détail (optionnel)</span><input class="input" name="note" maxlength="60" value="${esc(h.note)}" autocomplete="off"></label>
    <div class="field"><span class="label">Icône</span><div class="choices emoji">${emojis.map(e => choice('icon', e, e, e === h.icon)).join('')}</div></div>
    <div class="field"><span class="label">Attribut renforcé</span><div class="choices">${Object.entries(ATTRS).map(([k, a]) => choice('attr', k, `${attrIcon(k)} ${a.label}`, k === h.attr)).join('')}</div></div>
    ${type !== 'abstain' && !camp ? `<div class="field"><span class="label">Difficulté</span><div class="choices">${Object.entries(DIFF).map(([xp, l]) => choice('xp', xp, `${l} · ${xp} XP`, +xp === h.xp)).join('')}</div></div>` : ''}
    ${type === 'daily' && !camp ? `<div class="field"><span class="label">Jours</span><div class="choices">${DAY_ORDER.map(d => choice('days', d, DAYS[d], h.days.includes(d), 'checkbox')).join('')}</div></div>` : ''}
    ${type === 'weekly' ? `<div class="field"><span class="label">Combien de fois par semaine</span><div class="choices">${[1, 2, 3, 4, 5, 6].map(n => choice('perWeek', n, `${n}×`, n === h.perWeek)).join('')}</div>
      <p class="muted small" style="margin-top:8px">La quête reste visible chaque jour jusqu'à ce que le quota soit atteint. Si la semaine se termine sans, un rattrapage tombe le lundi.</p></div>` : ''}
    ${type === 'once' ? `<label class="field"><span class="label">Date limite</span><input class="input" type="date" name="due" required value="${h.due}"></label>
      <p class="muted small" style="margin-top:8px">Après la date limite, la quête ne rapporte plus que la moitié de l'XP. Une fois faite, elle disparaît.</p>` : ''}
    ${type === 'abstain' ? `<label class="field"><span class="label">Sans écart depuis le</span><input class="input" type="date" name="since" required max="${today()}" value="${h.since}"></label>
      <p class="muted small" style="margin-top:8px">Réussie par défaut : tu ne signales que les écarts. Paliers : ${ABST_STEPS.map(([m, x]) => `${m} j +${x} XP`).join(' · ')}. Un écart remet le compteur à zéro et déclenche un rattrapage le lendemain.</p>` : ''}
    ${(type === 'daily' || type === 'weekly') && !camp ? `
    <div class="field"><span class="label">Options (facultatives)</span></div>
    <div class="two">
      <label class="field"><span class="label">Objectif chiffré</span><input class="input" name="target" type="number" min="2" max="9999" value="${h.target || ''}" placeholder="ex. 20"></label>
      <label class="field"><span class="label">Unité</span><input class="input" name="unit" maxlength="12" value="${esc(h.unit)}" placeholder="pompes"></label>
    </div>
    <div class="two">
      <label class="field"><span class="label">Minuteur (min)</span><input class="input" name="timer" type="number" min="1" max="180" value="${h.timer || ''}" placeholder="ex. 10"></label>
      <label class="field"><span class="label">Bonus si fait avant</span><input class="input" name="before" type="time" value="${h.before || ''}"></label>
    </div>
    <label class="field"><span class="label">Progression chaque semaine réussie</span><input class="input" name="prog" type="number" min="1" max="100" value="${h.prog || ''}" placeholder="ex. 2 (vide : objectif fixe)"></label>
    <p class="muted small" style="margin-top:8px">Objectif chiffré ou minuteur, pas les deux. Le minuteur valide la quête à la fin. La progression relève l'objectif (ou la durée) chaque semaine où tu réussis au moins 5 jours sur 7${type === 'weekly' ? ' (ici : le quota)' : ''}. Bonus horaire : +${BEFORE_BONUS} % d'XP si tu valides avant l'heure.</p>` : ''}
    <div class="actions">
      ${id ? `<button type="button" class="btn danger" data-act="delete" data-id="${id}">Supprimer</button>` : '<button type="button" class="btn" data-act="new">Retour</button>'}
      <button class="btn primary">Enregistrer</button>
    </div>
  </form>`);
}

function questMenu(id) {
  const h = habit(id), st = entry(ui.date, id)?.s;
  openSheet(`
    <h2>${esc(h.icon)} ${esc(h.name)}</h2>
    <p class="muted small" style="margin-top:4px">${habitDesc(h)}${typeOf(h) === 'weekly' ? ` · série de ${weekStreak(h, ui.date)} sem.` : typeOf(h) === 'daily' ? ` · série de ${habitStreak(h, ui.date)} j` : ''}</p>
    <div class="btn-col" style="margin-top:18px">
      <button class="btn" data-act="qstats" data-id="${id}">📊 Statistiques</button>
      <button class="btn" data-act="edit" data-id="${id}">✏️ Modifier</button>
      ${typeOf(h) !== 'daily' ? '' : st === 'skip' ? `<button class="btn" data-act="unskip" data-id="${id}">↩️ Reprendre la quête</button>` : st === 'done' ? '' : `<button class="btn" data-act="skip" data-id="${id}">⏭️ Ignorer pour ce jour</button>`}
      <button class="btn" data-act="close">Fermer</button>
    </div>`);
}

function toast(msg, gold) {
  const el = document.createElement('div');
  el.className = 'toast' + (gold ? ' gold' : '');
  el.textContent = msg;
  $('toasts').append(el);
  setTimeout(() => el.remove(), 2900);
}
function levelUp(level) {
  $('overlay').innerHTML = `<div><h2>Niveau supérieur</h2><div class="lv">${level}</div></div><p>Touche pour continuer</p>`;
  $('overlay').hidden = false;
}

/* ---------- événements ---------- */
const actions = {
  tab: id => { ui.tab = id; render(); scrollTo(0, 0); },
  filter: id => { ui.filter = id; render(); },
  day: id => { const k = addDays(ui.date, +id); if (k >= state.profile.startDate && k <= today()) { ui.date = k; render(); } },
  toggle, inc: increment, xtoggle: toggleExtra,
  menu: questMenu,
  new: () => newChooser(),
  edit: id => habitForm(id),
  close: closeSheet,
  start: () => onboarding(),
  skip: id => { closeSheet(); mutate(() => setEntry(ui.date, id, { s: 'skip' })); },
  unskip: id => { closeSheet(); mutate(() => setEntry(ui.date, id, null)); },
  delete: id => {
    if (!confirm('Supprimer cette quête ? L\'XP déjà gagné est conservé.')) return;
    const h = habit(id), t = today();
    if (h.createdAt === t && !entry(t, id)) state.habits = state.habits.filter(x => x !== h);
    else h.archivedAt = entry(t, id)?.s === 'done' ? addDays(t, 1) : t;
    closeSheet(); save(); render();
  },
  export: () => downloadBackup(),
  import: () => $('file').click(),
  restart: () => {
    if (!confirm('Relancer le programme au jour 1 ? Ton XP et ton historique sont conservés.')) return;
    state.profile.startDate = today(); ui.date = today(); save(); render();
  },
  reset: () => {
    if (!confirm('Effacer définitivement toutes tes données ?')) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* rien à effacer */ }
    state = load(); ui = { tab: 'today', filter: 'todo', sub: 'stats', shop: 'shop', game: 'team', date: today() }; render();
  },
};

document.addEventListener('click', e => {
  if (e.target.id === 'overlay' || e.target.closest('#overlay')) { $('overlay').hidden = true; return; }
  if (e.target.id === 'sheet') return closeSheet();
  const el = e.target.closest('[data-act]');
  if (el) actions[el.dataset.act]?.(el.dataset.id, el);
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, fd = new FormData(form);
  if (form.dataset.form === 'onboard') {
    const t = today();
    state.profile = { name: fd.get('name').trim() || 'Héros', startDate: t };
    state.habits = fd.getAll('sugg').map(i => ({ id: uid(), days: [0, 1, 2, 3, 4, 5, 6], createdAt: t, ...SUGGESTIONS[i] }));
    closeSheet(); save(); render();
  } else if (form.dataset.form === 'habit') {
    const id = form.dataset.id, type = form.dataset.type, has = n => !!form.querySelector(`[name="${n}"]`);
    const data = { name: fd.get('name').trim(), note: fd.get('note').trim(), icon: fd.get('icon') || '⭐', attr: fd.get('attr') };
    if (!data.name) return;
    if (has('xp')) data.xp = +fd.get('xp');
    if (has('days')) { data.days = fd.getAll('days').map(Number); if (!data.days.length) return toast('Choisis au moins un jour'); }
    if (has('perWeek')) data.perWeek = +fd.get('perWeek') || 3;
    if (has('due')) data.due = fd.get('due') || today();
    if (has('since')) { const v = fd.get('since') || today(); data.since = v > today() ? today() : v; }
    if (has('timer')) {
      const target = Math.floor(+fd.get('target')) || 0, timer = Math.floor(+fd.get('timer')) || 0, prog = Math.floor(+fd.get('prog')) || 0;
      if (target >= 2 && timer > 0) return toast('Choisis un objectif chiffré ou un minuteur, pas les deux');
      Object.assign(data, { target: target >= 2 ? target : 0, unit: fd.get('unit').trim(), timer: timer > 0 ? Math.min(timer, 180) : 0, before: fd.get('before') || '', prog: prog > 0 ? prog : 0 });
      if (data.prog && !data.target && !data.timer) return toast('Une quête progressive a besoin d\'un objectif chiffré ou d\'un minuteur');
    }
    let h;
    if (id) h = Object.assign(habit(id), data);
    else { h = { id: uid(), type, createdAt: type === 'abstain' ? today() : ui.date, ...data }; state.habits.push(h); ui.filter = 'todo'; }
    if (h.prog && !h.progWeek) h.progWeek = mondayOf(today());
    closeSheet(); save(); render();
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.change === 'name') { state.profile.name = el.value.trim() || 'Héros'; save(); render(); }
  if (el.id === 'file' && el.files[0]) {
    el.files[0].text().then(txt => {
      const s = JSON.parse(txt);
      if (!s || !s.profile || !Array.isArray(s.habits) || typeof s.log !== 'object') throw new Error('format');
      if (!confirm('Remplacer les données actuelles par cette sauvegarde ?')) return;
      state = normalize(s); ui.date = today(); save(); render(); toast('Sauvegarde importée'); protectStorage(true);
    }).catch(() => toast('⚠️ Fichier de sauvegarde invalide'));
  }
});

/* ================= boutique, boss mensuel, mesures, entraînement ================= */
const WORKOUT_XP = 30;
const REWARD_EMOJIS = ['🍔', '🍽️', '🍫', '☕', '🎮', '🕹️', '🎨', '🎬', '🎟️', '✈️', '🛍️', '🎁'];
const METRIC_PRESETS = [
  { icon: '⚖️', name: 'Poids', unit: 'kg', kind: 'num', better: 'down' },
  { icon: '⏰', name: 'Heure de réveil', unit: '', kind: 'hm', better: 'down' },
  { icon: '📱', name: 'Temps d\'écran', unit: '', kind: 'hm', better: 'down' },
  { icon: '💧', name: 'Eau par jour', unit: 'L', kind: 'num', better: 'up' },
];
const EXERCISES = ['Développé couché', 'Développé militaire', 'Développé incliné', 'Pompes', 'Dips', 'Tractions', 'Rowing barre', 'Tirage vertical',
  'Squat', 'Fentes', 'Presse à cuisses', 'Soulevé de terre', 'Hip thrust', 'Curl biceps', 'Extension triceps', 'Élévations latérales', 'Gainage', 'Crunch'];
const BOSS_NAMES = ['Le Titan de la Flemme', 'L\'Hydre de la Procrastination', 'Le Spectre du Snooze', 'Le Colosse du Canapé', 'Le Dragon des Excuses', 'L\'Ogre du « Demain »'];

/* ---------- boss mensuel ---------- */
const monthEnd = k => { const d = parse(k); return dkey(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };

// Tiré à la première ouverture du mois, à partir des quêtes actives : l'objectif reste ensuite fixe.
function ensureBoss() {
  const t = today(), m = t.slice(0, 7), active = state.habits.filter(h => !h.archivedAt && ['daily', 'weekly'].includes(typeOf(h)));
  if (!state.profile || state.bosses[m] || !active.length) return;
  const end = monthEnd(t), days = [];
  for (let k = t; k <= end; k = addDays(k, 1)) days.push(k);
  const rnd = seeded('boss' + m + state.profile.startDate);
  const occ = h => (typeOf(h) === 'weekly' ? Math.round((h.perWeek * days.length) / 7) : days.filter(k => h.days.includes(parse(k).getDay())).length);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  // Chaque boss vaincu rend le suivant plus exigeant (+5 points d'objectif) et mieux récompensé (+100 XP).
  const tier = Object.entries(state.bosses).filter(([mm, x]) => bossProgress(mm, x) >= x.target).length;
  const f = base => Math.min(0.95, base + 0.05 * tier);
  const b = { type: pick(['perfect', 'quests', 'habit', 'attr']), from: t, name: pick(BOSS_NAMES), tier };
  if (b.type === 'habit') {
    const h = pick(active);
    b.hid = h.id; b.target = Math.max(1, Math.round(occ(h) * f(0.85))); b.label = `Terminer « ${h.name} » ${b.target} fois`;
  } else if (b.type === 'attr') {
    b.attr = pick([...new Set(active.map(h => h.attr))]);
    const pot = active.filter(h => h.attr === b.attr).reduce((a, h) => a + occ(h) * h.xp, 0);
    b.target = Math.max(20, Math.round((pot * f(0.7)) / 10) * 10); b.label = `Gagner ${b.target} XP en ${ATTRS[b.attr].label}`;
  } else if (b.type === 'quests') {
    b.target = Math.max(1, Math.round(active.reduce((a, h) => a + occ(h), 0) * f(0.75))); b.label = `Terminer ${b.target} quêtes`;
  } else {
    b.target = Math.max(1, Math.round(days.length * f(0.65))); b.label = `Réussir ${b.target} journée${b.target > 1 ? 's' : ''} parfaite${b.target > 1 ? 's' : ''}`;
  }
  b.reward = Math.min(1000, Math.max(100, Math.round((500 * days.length) / parse(end).getDate() / 50) * 50) + 100 * tier);
  state.bosses[m] = b;
  save();
}

function bossProgress(m, b) {
  let n = 0;
  for (const [k, day] of Object.entries(state.log)) {
    if (k < b.from || !k.startsWith(m)) continue;
    if (b.type === 'perfect') { if (isPerfect(k)) n++; continue; }
    for (const [id, e] of Object.entries(day)) {
      if (e.s !== 'done') continue;
      if (b.type === 'quests') n += habit(id) ? 1 : 0;
      else if (b.type === 'habit') n += id === b.hid ? 1 : 0;
      else n += e.attr === b.attr ? e.xp : 0;
    }
  }
  return Math.min(n, b.target);
}

function bossCard(s) {
  const b = s.boss;
  if (!b) return '';
  const left = diffDays(monthEnd(today()), today());
  return `
  <div class="card boss ${b.won ? 'won' : ''}">
    <div class="row between"><span class="label">Boss du mois · niv. ${(b.tier || 0) + 1}</span><span class="chip xp">${b.won ? '✓ ' : ''}+${b.reward} XP</span></div>
    <b class="boss-name">${b.won ? '💀' : '👹'} ${esc(b.name)}</b>
    <div class="muted small" style="margin:2px 0 8px">${esc(b.label)} · ${b.won ? 'vaincu !' : `${b.progress} / ${b.target} · ${left} j restants`}</div>
    <div class="bar hp"><i style="width:${(1 - b.progress / b.target) * 100}%"></i></div>
  </div>`;
}

/* ---------- boutique : un marchand différent chaque semaine, achats rangés dans le sac ---------- */
const currentMerchant = () => {
  const avail = Object.keys(MERCHANTS).filter(c => state.rewards.some(r => r.cat === c));
  const d = diffDays(today(), '2024-01-01'); // un lundi : la rotation se fait chaque lundi
  const at = n => avail[(Math.floor(d / 7) + n) % avail.length];
  return { cat: at(0), next: avail.length > 1 ? at(1) : null, left: 7 - (d % 7) };
};

function viewShop(s) {
  const tabs = `
  <h1 class="page-title">Boutique</h1>
  <div class="tabs" style="margin-top:12px">
    ${[['shop', 'Marchand'], ['bag', `Sac <b>${state.bag.length}</b>`]].map(([f, l]) => `<button class="tab ${ui.shop === f ? 'on' : ''}" data-act="shopTab" data-id="${f}">${l}</button>`).join('')}
    <span class="chip" style="margin-left:auto;font-size:13px;padding:7px 10px">🪙 ${s.coins.toLocaleString('fr-FR')}</span>
  </div>`;
  if (ui.shop === 'bag') {
    return `${tabs}
    <p class="muted small" style="margin-top:12px">Tes récompenses achetées t'attendent ici. Une récompense utilisée disparaît du sac.</p>
    ${state.bag.length ? `<div class="card">${state.bag.map(b => `
      <div class="list-item"><span style="font-size:26px">${esc(b.icon)}</span><span class="t">${esc(b.name)}<br><span class="muted small">Achetée le ${esc(parse(b.d).toLocaleDateString('fr-FR'))}</span></span>
        <button class="btn primary" style="padding:9px 12px" data-act="useItem" data-id="${b.id}">Utiliser</button></div>`).join('')}</div>`
    : '<div class="empty"><span class="e">🎒</span>Ton sac est vide. Passe voir le marchand de la semaine.</div>'}`;
  }
  const { cat, next, left } = currentMerchant(), m = MERCHANTS[cat];
  if (!m) return `${tabs}<div class="empty"><span class="e">🏚️</span>Aucun marchand : le catalogue est vide.</div><button class="btn block" data-act="catalog">Gérer le catalogue</button>`;
  return `${tabs}
  <div class="card merchant">
    <div class="row between"><span class="label">Marchand de la semaine</span><span class="chip">Repart dans ${left} j</span></div>
    <div class="row" style="margin-top:10px;gap:12px"><span class="q-ico">${m.icon}</span>
      <div><b class="boss-name" style="margin:0">${m.name}</b><span class="muted small">« ${m.quote} »</span></div></div>
    ${state.rewards.filter(r => r.cat === cat).map(r => `
    <div class="list-item">
      <span style="font-size:26px">${esc(r.icon)}</span><span class="t">${esc(r.name)}<br><span class="muted small">🪙 ${r.cost.toLocaleString('fr-FR')}</span></span>
      <button class="btn ${s.coins >= r.cost ? 'primary' : ''}" style="padding:9px 12px" data-act="buy" data-id="${r.id}" ${s.coins >= r.cost ? '' : 'disabled'}>${s.coins >= r.cost ? 'Acheter' : `−${(r.cost - s.coins).toLocaleString('fr-FR')}`}</button>
    </div>`).join('')}
  </div>
  ${next ? `<p class="muted small" style="margin-top:12px">La semaine prochaine : ${MERCHANTS[next].icon} ${MERCHANTS[next].name}.</p>` : ''}
  <button class="btn block" style="margin-top:14px" data-act="catalog">Gérer le catalogue des marchands</button>`;
}

function catalogSheet() {
  openSheet(`
    <h2>Catalogue des marchands</h2>
    <p class="muted small" style="margin-top:4px">Chaque marchand ne vend ses récompenses que la semaine où il passe.</p>
    ${Object.entries(MERCHANTS).map(([c, m]) => `
    <div class="field"><span class="label">${m.icon} ${m.name}</span>
      ${state.rewards.filter(r => r.cat === c).map(r => `<button class="list-item" data-act="editReward" data-id="${r.id}"><span style="font-size:22px">${esc(r.icon)}</span><span class="t">${esc(r.name)}</span><span class="muted">🪙 ${r.cost.toLocaleString('fr-FR')} ›</span></button>`).join('') || '<p class="muted small">Aucune récompense : ce marchand ne passera pas.</p>'}
    </div>`).join('')}
    <div class="actions"><button class="btn" data-act="close">Fermer</button><button class="btn primary" data-act="newReward">+ Récompense</button></div>`);
}

function rewardForm(id) {
  const r = id ? state.rewards.find(x => x.id === id) : { name: '', icon: '🎁', cost: 1000, cat: currentMerchant().cat || 'food' };
  const emojis = REWARD_EMOJIS.includes(r.icon) ? REWARD_EMOJIS : [r.icon, ...REWARD_EMOJIS];
  openSheet(`
  <form data-form="reward" data-id="${id || ''}">
    <h2>${id ? 'Modifier la récompense' : 'Nouvelle récompense'}</h2>
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="40" value="${esc(r.name)}" placeholder="Dîner au restaurant" autocomplete="off"></label>
    <div class="field"><span class="label">Vendue par</span><div class="choices">${Object.entries(MERCHANTS).map(([c, m]) => choice('cat', c, `${m.icon} ${m.name}`, c === r.cat)).join('')}</div></div>
    <div class="field"><span class="label">Icône</span><div class="choices emoji">${emojis.map(e => choice('icon', e, e, e === r.icon)).join('')}</div></div>
    <label class="field"><span class="label">Prix en pièces</span><input class="input" name="cost" type="number" min="1" max="100000" required value="${r.cost}"></label>
    <div class="actions">
      ${id ? `<button type="button" class="btn danger" data-act="delReward" data-id="${id}">Supprimer</button>` : '<button type="button" class="btn" data-act="catalog">Annuler</button>'}
      <button class="btn primary">Enregistrer</button>
    </div>
  </form>`);
}

/* ---------- mesures avant / après ---------- */
const fmtHM = v => `${Math.floor(v / 60)} h ${pad(Math.round(v % 60))}`;
const fmtVal = (m, v) => (m.kind === 'hm' ? fmtHM(v) : `${(+v).toLocaleString('fr-FR', { maximumFractionDigits: 2 })}${m.unit ? ' ' + m.unit : ''}`);

// Courbe miniature d'une série de valeurs (vide s'il y a moins de deux points).
function sparkline(vs) {
  if (vs.length < 2) return '';
  const lo = Math.min(...vs), hi = Math.max(...vs);
  return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none"><polyline fill="none" stroke="#ff6a00" stroke-width="2" vector-effect="non-scaling-stroke" points="${vs.map((v, i) => `${((i / (vs.length - 1)) * 100).toFixed(1)},${(27 - ((v - lo) / (hi - lo || 1)) * 24).toFixed(1)}`).join(' ')}"/></svg>`;
}

function viewMeasures() {
  return `
  <p class="muted small" style="margin-top:12px">Note une valeur de temps en temps : l'app compare avec ton point de départ.</p>
  ${state.metrics.map(m => {
    const pts = (state.measures[m.id] || []).slice().sort((a, b) => (a.d < b.d ? -1 : 1));
    const first = pts[0], last = pts[pts.length - 1], delta = last ? last.v - first.v : 0;
    const good = (m.better === 'down') === (delta < 0);
    const spark = sparkline(pts.map(p => p.v));
    return `
    <div class="card">
      <div class="row between" style="margin-bottom:10px"><span class="label">${esc(m.icon)} ${esc(m.name)}</span><button class="chip" data-act="logMeasure" data-id="${m.id}">+ Noter</button></div>
      ${last ? `<div class="row between" style="align-items:flex-end">
        <div><div class="muted small">Départ, ${esc(parse(first.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }))} : ${fmtVal(m, first.v)}</div><div class="big" style="margin-top:4px">${fmtVal(m, last.v)}</div></div>
        ${delta ? `<span class="chip ${good ? 'good' : 'bad'}">${delta > 0 ? '+' : '−'}${fmtVal(m, Math.abs(delta))}</span>` : `<span class="chip">${pts.length > 1 ? 'Stable' : 'Point de départ'}</span>`}
      </div>${spark}` : '<p class="muted small">Aucune valeur. Commence par noter ton point de départ.</p>'}
    </div>`;
  }).join('')}
  <div class="card">
    <span class="label">Ajouter une mesure</span>
    <div class="choices">
      ${METRIC_PRESETS.filter(p => !state.metrics.some(m => m.name === p.name)).map(p => `<button class="chip" style="font-size:12px;padding:8px 10px" data-act="addPreset" data-id="${esc(p.name)}">${p.icon} ${p.name}</button>`).join('')}
      <button class="chip" style="font-size:12px;padding:8px 10px" data-act="newMetric">+ Personnalisée</button>
    </div>
  </div>`;
}

function metricForm() {
  openSheet(`
  <form data-form="metric">
    <h2>Nouvelle mesure</h2>
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="30" placeholder="Tour de taille" autocomplete="off"></label>
    <div class="field"><span class="label">Type de valeur</span><div class="choices">${choice('kind', 'num', 'Nombre', true)}${choice('kind', 'hm', 'Heure ou durée (h:min)', false)}</div></div>
    <label class="field"><span class="label">Unité (pour un nombre)</span><input class="input" name="unit" maxlength="8" placeholder="cm"></label>
    <div class="field"><span class="label">Objectif</span><div class="choices">${choice('better', 'down', '↓ Diminuer', true)}${choice('better', 'up', '↑ Augmenter', false)}</div></div>
    <div class="actions"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn primary">Ajouter</button></div>
  </form>`);
}

function measureForm(id) {
  const m = state.metrics.find(x => x.id === id), cur = (state.measures[id] || []).find(p => p.d === today());
  const val = !cur ? '' : m.kind === 'hm' ? `${pad(Math.floor(cur.v / 60))}:${pad(cur.v % 60)}` : cur.v;
  openSheet(`
  <form data-form="measure" data-id="${id}">
    <h2>${esc(m.icon)} ${esc(m.name)}</h2>
    <label class="field"><span class="label">Valeur du jour${m.unit ? ` (${esc(m.unit)})` : ''}</span>
      <input class="input" name="v" required value="${val}" ${m.kind === 'hm' ? 'type="time"' : 'type="number" step="any" inputmode="decimal"'}></label>
    <div class="actions"><button type="button" class="btn danger" data-act="delMetric" data-id="${id}">Supprimer la mesure</button><button class="btn primary">Enregistrer</button></div>
  </form>`);
}

/* ---------- entraînement ---------- */
const volume = items => items.reduce((a, it) => a + it.sets.reduce((b, x) => b + (x.done ? (+x.r || 0) * (+x.w || 0) : 0), 0), 0);
const lastSets = name => { for (let i = state.sessions.length - 1; i >= 0; i--) { const it = state.sessions[i].items.find(x => x.name === name); if (it) return it.sets; } };
// Meilleure performance d'une liste de séries : la charge max, ou le nombre de reps pour un exercice sans charge.
const bestOf = sets => { const w = Math.max(0, ...sets.map(x => +x.w || 0)); return w > 0 ? { w } : { r: Math.max(0, ...sets.map(x => +x.r || 0)) }; };
const score = b => (b.w ? 1e6 + b.w : b.r);
const fmtBest = b => (b.w ? `${b.w.toLocaleString('fr-FR')} kg` : `${b.r} reps`);
const history = name => state.sessions.filter(x => x.items.some(i => i.name === name)).map(x => bestOf(x.items.find(i => i.name === name).sets));
const record = name => history(name).sort((a, b) => score(b) - score(a))[0];
const exoNames = () => [...new Set([...state.workouts.flatMap(w => w.items.map(i => i.name)), ...state.sessions.flatMap(x => x.items.map(i => i.name)), ...EXERCISES])];
const exoList = () => `<datalist id="exlist">${exoNames().map(n => `<option value="${esc(n)}">`).join('')}</datalist>`;

function viewTrain() {
  if (state.active) return viewActive();
  const hist = state.sessions.slice(-10).reverse();
  const done = [...new Set(state.sessions.slice().reverse().flatMap(x => x.items.map(i => i.name)))];
  return `
  <h1 class="page-title">Entraînement</h1>
  <p class="muted small" style="margin-top:6px">Une séance terminée rapporte +${WORKOUT_XP} XP en Corps, une fois par jour.</p>
  ${state.workouts.map(w => `
  <div class="card">
    <div class="row between">
      <button style="flex:1;min-width:0;text-align:left" data-act="editWorkout" data-id="${w.id}"><b class="boss-name">${esc(w.name)}</b>
        <span class="muted small">${w.items.length} exercice${w.items.length > 1 ? 's' : ''} · ${w.items.reduce((a, i) => a + i.sets, 0)} séries · toucher pour modifier</span></button>
      <button class="btn primary" style="padding:10px 12px" data-act="startWorkout" data-id="${w.id}">Démarrer</button>
    </div>
    <div class="q-top" style="margin:10px 0 0">${w.items.map(i => `<span class="chip">${esc(i.name)} · ${i.sets}×${i.reps}${i.kg ? ` @ ${i.kg} kg` : ''}</span>`).join('')}</div>
  </div>`).join('')}
  <div class="btn-col" style="margin-top:14px">
    <button class="btn primary" data-act="editWorkout">+ Créer une séance</button>
    <button class="btn" data-act="startWorkout">Séance libre (ajouter les exercices à la volée)</button>
  </div>
  ${done.length ? `<div class="card"><span class="label">Records et progression</span>${done.map(n => {
    const h = history(n), rec = record(n);
    return `<div class="list-item" style="flex-wrap:wrap"><span class="t">${esc(n)}<br><span class="muted small">${h.length} séance${h.length > 1 ? 's' : ''} · dernière : ${fmtBest(h[h.length - 1])}</span></span><span class="chip title">🏆 ${fmtBest(rec)}</span>
      ${h.length > 1 ? `<div style="flex-basis:100%">${sparkline(h.map(b => b.w || b.r))}</div>` : ''}</div>`;
  }).join('')}</div>` : ''}
  ${hist.length ? `<div class="card"><span class="label">Séances récentes</span>${hist.map(x => `
    <div class="list-item"><span class="t">${esc(x.name)}<br><span class="muted small">${esc(parse(x.d).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }))} · ${x.items.reduce((a, i) => a + i.sets.length, 0)} séries · ${x.dur} min</span></span>
      <span class="chip">${Math.round(x.vol).toLocaleString('fr-FR')} kg</span><button class="muted" style="padding:6px" data-act="delSession" data-id="${x.id}" aria-label="Supprimer la séance">✕</button></div>`).join('')}</div>` : ''}`;
}

function viewActive() {
  const a = state.active, done = a.items.reduce((n, it) => n + it.sets.filter(x => x.done).length, 0);
  return `
  <div class="row between"><h1 class="page-title">${esc(a.name)}</h1><span class="chip xp">${Math.max(0, Math.round((Date.now() - a.start) / 6e4))} min</span></div>
  <p class="muted small" style="margin-top:6px">${done} série${done > 1 ? 's' : ''} validée${done > 1 ? 's' : ''} · ${Math.round(volume(a.items)).toLocaleString('fr-FR')} kg soulevés</p>
  <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px"><span class="label">Repos</span>${[60, 90, 120, 180].map(n => `<button class="chip ${state.restSec === n ? 'title' : ''}" data-act="restSec" data-id="${n}">${n >= 120 ? `${n / 60} min` : `${n} s`}</button>`).join('')}</div>
  <div id="rest" class="rest" hidden><span class="label">Repos</span><b id="rest-t">0:00</b><button class="chip" data-act="restAdd">+15 s</button><button class="chip" data-act="restStop">Passer</button></div>
  ${a.items.map((it, i) => {
    const last = lastSets(it.name);
    return `
  <div class="card">
    <div class="row between"><b class="boss-name">${esc(it.name)}</b><button class="muted" style="padding:6px" data-act="rmEx" data-id="${i}" aria-label="Retirer ${esc(it.name)}">✕</button></div>
    ${last ? `<div class="muted small">Dernière fois : ${last.map(x => (+x.w ? `${x.r}×${x.w} kg` : `${x.r} reps`)).join(' · ')} · 🏆 record ${fmtBest(record(it.name))}</div>` : ''}
    ${it.sets.map((x, j) => `
    <div class="setrow ${x.done ? 'done' : ''}">
      <span class="label">${j + 1}</span>
      <input class="input" id="s${i}-${j}-r" type="number" inputmode="numeric" min="0" value="${x.r}" data-set="${i}.${j}.r" aria-label="Répétitions"><span class="muted small">reps</span>
      <input class="input" id="s${i}-${j}-w" type="number" inputmode="decimal" step="any" min="0" value="${x.w}" data-set="${i}.${j}.w" aria-label="Charge en kg"><span class="muted small">kg</span>
      <button class="check ${x.done ? 'on' : ''}" data-act="setDone" data-id="${i}.${j}" aria-label="Valider la série ${j + 1}">✓</button>
    </div>`).join('')}
    <div class="row" style="margin-top:10px"><button class="chip" data-act="addSet" data-id="${i}">+ Série</button>${it.sets.length > 1 ? `<button class="chip" data-act="rmSet" data-id="${i}">− Série</button>` : ''}</div>
  </div>`;
  }).join('')}
  <form class="card" data-form="addEx">
    <span class="label">Ajouter un exercice</span>
    <div class="row"><input class="input" id="newex" name="ex" list="exlist" required maxlength="40" placeholder="Nom de l'exercice" autocomplete="off"><button class="btn" style="padding:12px">Ajouter</button></div>
    ${exoList()}
  </form>
  <div class="btn-col" style="margin-top:14px">
    <button class="btn primary" data-act="finishWorkout">Terminer la séance</button>
    <button class="btn danger" data-act="abortWorkout">Abandonner</button>
  </div>`;
}

const exRow = (it = { name: '', sets: 3, reps: 10, kg: '' }) => `
  <div class="exrow">
    <input class="input" name="ex" list="exlist" required maxlength="40" value="${esc(it.name)}" placeholder="Exercice" autocomplete="off" aria-label="Exercice">
    <input class="input" name="sets" type="number" inputmode="numeric" min="1" max="20" required value="${it.sets}" aria-label="Séries">
    <input class="input" name="reps" type="number" inputmode="numeric" min="1" max="999" required value="${it.reps}" aria-label="Répétitions">
    <input class="input" name="kg" type="number" inputmode="decimal" step="any" min="0" value="${it.kg ?? ''}" placeholder="0" aria-label="Charge en kg">
    <button type="button" class="muted" data-act="rmRow" aria-label="Retirer l'exercice">✕</button>
  </div>`;

function workoutForm(id) {
  const w = id ? state.workouts.find(x => x.id === id) : { name: '', items: [undefined] };
  openSheet(`
  <form data-form="workout" data-id="${id || ''}">
    <h2>${id ? 'Modifier la séance' : 'Nouvelle séance'}</h2>
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="30" value="${esc(w.name)}" placeholder="Séance Push" autocomplete="off"></label>
    <div class="field"><div class="exrow head"><span class="label">Exercice</span><span class="label">Séries</span><span class="label">Reps</span><span class="label">Kg</span><span></span></div>
      <div id="exrows">${w.items.map(exRow).join('')}</div>
      ${exoList()}
      <button type="button" class="chip" style="margin-top:10px" data-act="addRow">+ Exercice</button></div>
    <div class="actions">
      ${id ? `<button type="button" class="btn danger" data-act="delWorkout" data-id="${id}">Supprimer</button>` : '<button type="button" class="btn" data-act="close">Annuler</button>'}
      <button class="btn primary">Enregistrer</button>
    </div>
  </form>`);
}

// Chronomètre de repos : lancé à chaque série validée, il vibre et prévient à la fin.
function tickRest() {
  const el = $('rest');
  if (!ui.rest) { if (el) el.hidden = true; return; }
  const left = Math.ceil((ui.rest - Date.now()) / 1000);
  if (left <= 0) {
    ui.rest = 0;
    if (el) el.hidden = true;
    try { navigator.vibrate?.([200, 100, 200]); } catch (e) { /* vibration indisponible */ }
    return toast('⏱️ Repos terminé : série suivante !', true);
  }
  if (el) { el.hidden = false; $('rest-t').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`; }
}
setInterval(tickRest, 500);

/* ---------- bilan hebdomadaire ---------- */
const mondayOf = k => addDays(k, -((parse(k).getDay() + 6) % 7));
function weekStats(s, mon) {
  const w = { xp: 0, quests: 0, perfect: 0, days: 0, attrs: {} };
  for (let i = 0; i < 7; i++) {
    const k = addDays(mon, i), done = Object.values(state.log[k] || {}).filter(e => e.s === 'done');
    w.xp += Math.max(0, s.perDay[k] || 0); w.quests += done.length; w.days += done.length ? 1 : 0; w.perfect += isPerfect(k) ? 1 : 0;
    for (const e of done) w.attrs[e.attr] = (w.attrs[e.attr] || 0) + e.xp;
  }
  w.sessions = state.sessions.filter(x => x.d >= mon && x.d <= addDays(mon, 6)).length;
  w.top = Object.entries(w.attrs).sort((a, b) => b[1] - a[1])[0]?.[0];
  return w;
}
function recapSheet() {
  const s = compute(), mon = addDays(mondayOf(today()), -7), w = weekStats(s, mon), p = weekStats(s, addDays(mon, -7));
  const fmt = k => parse(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  const row = (label, a, b, suffix = '') => `<div class="stat-row"><span class="name">${label}</span>
    <span class="chip ${a > b ? 'good' : a < b ? 'bad' : ''}" style="margin-left:auto">${a > b ? '▲' : a < b ? '▼' : '='} ${b ? `${Math.abs(Math.round(((a - b) / b) * 100))} %` : a ? 'nouveau' : '—'}</span>
    <span class="n" style="margin-left:0;min-width:64px;text-align:right">${a.toLocaleString('fr-FR')}${suffix}</span></div>`;
  openSheet(`
    <h2>📋 Bilan de la semaine</h2>
    <p class="muted small" style="margin-top:4px">Du ${fmt(mon)} au ${fmt(addDays(mon, 6))}, comparé à la semaine d'avant.</p>
    <div style="margin-top:12px">
      ${row('Quêtes terminées', w.quests, p.quests)}${row('XP gagné', w.xp, p.xp)}${row('Journées parfaites', w.perfect, p.perfect)}
      ${row('Jours actifs', w.days, p.days, ' / 7')}${row('Séances', w.sessions, p.sessions)}
    </div>
    <div class="q-top" style="margin-top:14px">
      <span class="chip">🔥 Meilleure série en cours : ${s.streak} j</span>
      ${w.top ? `<span class="chip attr" style="--c:${ATTRS[w.top].color}">${attrIcon(w.top)} Attribut le plus travaillé : ${ATTRS[w.top].label}</span>` : ''}
    </div>
    <p style="margin-top:14px;font-weight:700">${!w.quests ? 'Semaine blanche. On repart de zéro cette semaine.' : w.xp >= p.xp ? 'Semaine en progrès. Continue comme ça.' : 'Semaine en retrait. Reprends la main cette semaine.'}</p>
    <div class="actions"><button class="btn primary" data-act="close">C'est parti</button></div>`);
}
// Affiché une fois, à la première ouverture de chaque nouvelle semaine.
function maybeRecap() {
  const wk = mondayOf(today());
  if (state.recapSeen === wk || !$('sheet').hidden) return;
  state.recapSeen = wk; save();
  if (state.profile.startDate < wk) recapSheet();
}

const setRef = id => { const [i, j, f] = id.split('.'); return [state.active.items[+i], +j, f]; };
const newSet = (it, prev) => ({ r: prev?.r ?? it.reps ?? 10, w: prev?.w ?? it.kg ?? 0, done: false });

Object.assign(actions, {
  sub: id => { ui.sub = id; render(); },
  // boutique
  shopTab: id => { ui.shop = id; render(); },
  catalog: catalogSheet,
  newReward: () => rewardForm(), editReward: rewardForm,
  delReward: id => { state.rewards = state.rewards.filter(r => r.id !== id); save(); render(); catalogSheet(); },
  buy: id => {
    const r = state.rewards.find(x => x.id === id);
    if (compute().coins < r.cost || !confirm(`Acheter « ${r.name} » pour ${r.cost} pièces ?`)) return;
    state.purchases.push({ id: uid(), name: r.name, cost: r.cost, d: today() });
    state.bag.push({ id: uid(), name: r.name, icon: r.icon, d: today() });
    save(); render(); toast(`${r.icon} ${r.name} ajouté à ton sac`, true);
  },
  useItem: id => {
    const b = state.bag.find(x => x.id === id);
    if (!b || !confirm(`Utiliser « ${b.name} » maintenant ? Elle disparaîtra du sac.`)) return;
    state.bag = state.bag.filter(x => x !== b);
    save(); render(); toast(`${b.icon} ${b.name} : profite bien !`, true);
  },
  // mesures
  newMetric: metricForm, logMeasure: measureForm,
  addPreset: name => { state.metrics.push({ id: uid(), ...METRIC_PRESETS.find(p => p.name === name) }); save(); render(); },
  delMetric: id => {
    if (!confirm('Supprimer cette mesure et tout son historique ?')) return;
    state.metrics = state.metrics.filter(m => m.id !== id); delete state.measures[id]; closeSheet(); save(); render();
  },
  // entraînement
  editWorkout: workoutForm,
  addRow: () => $('exrows').insertAdjacentHTML('beforeend', exRow()),
  rmRow: (_, el) => { if ($('exrows').children.length > 1) el.closest('.exrow').remove(); },
  delWorkout: id => { if (!confirm('Supprimer cette séance modèle ?')) return; state.workouts = state.workouts.filter(w => w.id !== id); closeSheet(); save(); render(); },
  startWorkout: id => {
    const w = state.workouts.find(x => x.id === id);
    state.active = { name: w ? w.name : 'Séance libre', start: Date.now(), items: (w ? w.items : []).map(it => {
      const last = lastSets(it.name);
      return { name: it.name, sets: Array.from({ length: it.sets }, (_, j) => newSet(it, last?.[j])) };
    }) };
    save(); render(); scrollTo(0, 0);
  },
  setDone: id => { const [it, j] = setRef(id); it.sets[j].done = !it.sets[j].done; ui.rest = it.sets[j].done ? Date.now() + state.restSec * 1000 : 0; save(); render(); },
  restSec: n => { state.restSec = +n; save(); render(); },
  restAdd: () => { ui.rest += 15000; tickRest(); },
  restStop: () => { ui.rest = 0; tickRest(); },
  recap: recapSheet,
  addSet: i => { const it = state.active.items[i]; it.sets.push(newSet({}, it.sets[it.sets.length - 1])); save(); render(); },
  rmSet: i => { state.active.items[i].sets.pop(); save(); render(); },
  rmEx: i => { state.active.items.splice(i, 1); save(); render(); },
  abortWorkout: () => { if (!confirm('Abandonner cette séance ? Elle ne sera pas enregistrée.')) return; state.active = null; ui.rest = 0; save(); render(); },
  finishWorkout: () => {
    const a = state.active, items = a.items.map(it => ({ name: it.name, sets: it.sets.filter(x => x.done).map(x => ({ r: +x.r || 0, w: +x.w || 0, done: true })) })).filter(it => it.sets.length);
    if (!items.length) return toast('Valide au moins une série avant de terminer');
    const t = today();
    ui.date = t; ui.rest = 0;
    for (const it of items) { const old = record(it.name), now = bestOf(it.sets); if (old && score(now) > score(old)) toast(`🏆 Record battu : ${it.name}, ${fmtBest(now)}`, true); }
    mutate(() => {
      state.sessions.push({ id: uid(), name: a.name, d: t, dur: Math.max(1, Math.round((Date.now() - a.start) / 6e4)), items, vol: volume(items) });
      state.active = null;
      if (!entry(t, 'workout')) { const e = { s: 'done', xp: withTitle(WORKOUT_XP, t), attr: 'corps', t: Date.now() }; setEntry(t, 'workout', e); gainToast(e, 'Séance terminée'); }
      else toast('Séance enregistrée');
    });
  },
  delSession: id => { if (!confirm('Supprimer cette séance de l\'historique ?')) return; state.sessions = state.sessions.filter(x => x.id !== id); save(); render(); },
});

document.addEventListener('submit', e => {
  const form = e.target, fd = new FormData(form), id = form.dataset.id, kind = form.dataset.form;
  if (kind === 'reward') {
    const data = { name: fd.get('name').trim(), icon: fd.get('icon') || '🎁', cost: Math.max(1, Math.floor(+fd.get('cost')) || 1), cat: fd.get('cat') };
    if (!data.name) return;
    if (id) Object.assign(state.rewards.find(r => r.id === id), data); else state.rewards.push({ id: uid(), ...data });
    save(); render(); return catalogSheet();
  } else if (kind === 'metric') {
    const name = fd.get('name').trim();
    if (!name) return;
    state.metrics.push({ id: uid(), icon: '📏', name, unit: fd.get('kind') === 'hm' ? '' : fd.get('unit').trim(), kind: fd.get('kind'), better: fd.get('better') });
  } else if (kind === 'measure') {
    const m = state.metrics.find(x => x.id === id), raw = fd.get('v');
    const v = m.kind === 'hm' ? raw.split(':').reduce((h, x) => h * 60 + +x, 0) : +String(raw).replace(',', '.');
    if (!Number.isFinite(v)) return toast('Valeur invalide');
    const pts = (state.measures[id] ||= []), cur = pts.find(p => p.d === today());
    if (cur) cur.v = v; else pts.push({ d: today(), v });
  } else if (kind === 'workout') {
    const ex = fd.getAll('ex'), sets = fd.getAll('sets'), reps = fd.getAll('reps'), kg = fd.getAll('kg');
    const items = ex.map((n, i) => ({ name: n.trim(), sets: Math.min(20, Math.max(1, Math.floor(+sets[i]) || 1)), reps: Math.max(1, Math.floor(+reps[i]) || 1), kg: +String(kg[i]).replace(',', '.') || 0 })).filter(i => i.name);
    const name = fd.get('name').trim();
    if (!name || !items.length) return toast('Ajoute au moins un exercice');
    if (id) Object.assign(state.workouts.find(w => w.id === id), { name, items }); else state.workouts.push({ id: uid(), name, items });
  } else if (kind === 'addEx') {
    const name = fd.get('ex').trim();
    if (!name) return;
    const last = lastSets(name);
    state.active.items.push({ name, sets: last ? last.map(x => ({ r: x.r, w: x.w, done: false })) : [newSet({})] });
  } else return;
  closeSheet(); save(); render();
});

// Saisie des répétitions et charges pendant une séance : on enregistre sans redessiner, pour ne pas perdre le focus.
document.addEventListener('input', e => {
  if (!e.target.dataset.set || !state.active) return;
  const [it, j, f] = setRef(e.target.dataset.set);
  it.sets[j][f] = e.target.value;
  save();
});

/* ================= types de quêtes : hebdomadaire, abstinence, unique, minuteur, progression, campagnes ================= */
const fmtD = k => parse(k).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
const fmtH = v => { const [H, M] = v.split(':'); return `${+H} h${M !== '00' ? ' ' + M : ''}`; };
const nowHM = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };

/* ---------- hebdomadaire ---------- */
// Nombre de fois où la quête a été faite dans la semaine (lundi → dimanche) qui contient k, en excluant éventuellement un jour.
function weekDone(h, k, excl) {
  const m = mondayOf(k);
  let n = 0;
  for (let i = 0; i < 7; i++) { const d = addDays(m, i); if (d !== excl && entry(d, h.id)?.s === 'done') n++; }
  return n;
}
// Semaines consécutives où le quota a été atteint ; la semaine en cours ne casse pas la série.
function weekStreak(h, from = today()) {
  let n = 0;
  for (let m = mondayOf(from), i = 0; i < 104 && addDays(m, 6) >= h.createdAt; i++, m = addDays(m, -7)) {
    if (weekDone(h, m) >= h.perWeek) n++;
    else if (i > 0) break;
  }
  return n;
}

/* ---------- abstinence ---------- */
const slipsOf = h => (h.slips || []).slice().sort();
// Périodes sans écart : [début, fin]. Un écart le jour d clôt la période et en ouvre une nouvelle à d.
function abstRuns(h) {
  const t = today(), end = h.archivedAt && h.archivedAt < t ? h.archivedAt : t, starts = [h.since, ...slipsOf(h)];
  return starts.map((st, i) => [st, starts[i + 1] || end]);
}
const abstDays = (h, k = today()) => diffDays(k, [h.since, ...slipsOf(h)].filter(d => d <= k).pop() || h.since);
// Paliers atteints : [date, jours, xp, début de période]. Seuls ceux atteints après la création de la quête rapportent de l'XP.
function abstMilestones(h) {
  const out = [];
  for (const [st, en] of abstRuns(h)) for (const [m, xp] of ABST_STEPS) { const d = addDays(st, m); if (d <= en && d >= h.createdAt) out.push([d, m, xp, st]); }
  return out;
}
function checkMilestones() {
  for (const h of state.habits) if (typeOf(h) === 'abstain') for (const [, m, xp, st] of abstMilestones(h)) {
    const key = `${h.id}:${st}:${m}`;
    if (!state.seen[key]) { state.seen[key] = 1; save(); toast(`🏅 ${h.name} : ${m} jours sans écart ! +${xp} XP`, true); }
  }
}

function abstainCard(h, k) {
  const slipped = slipsOf(h).includes(k), days = abstDays(h, k), next = ABST_STEPS.find(([m]) => days < m), a = ATTRS[h.attr];
  return `
  <article class="quest abstain" style="--c:${a.color}">
    <div class="q-ico">${esc(h.icon)}</div>
    <button class="q-body" data-act="edit" data-id="${h.id}">
      <div class="q-top"><span class="chip title">🚫 Abstinence</span><span class="chip attr">${a.label}</span></div>
      <h3>${esc(h.name)}</h3>
      <p>${slipped ? 'Écart signalé ce jour : le compteur repart de zéro.' : `<b class="abst-n">${days}</b> jour${days > 1 ? 's' : ''} sans écart`}${next ? ` · palier ${next[0]} j (+${next[1]} XP) dans ${next[0] - days} j` : ' · tous les paliers atteints'}</p>
      ${next ? `<div class="bar"><i style="width:${(days / next[0]) * 100}%"></i></div>` : ''}
    </button>
    <div class="q-actions">${slipped ? `<button class="plus" style="padding:0 10px" data-act="unslip" data-id="${h.id}">Annuler l'écart</button>`
      : `<button class="plus bad-t" style="padding:0 10px" data-act="slip" data-id="${h.id}">J'ai craqué</button>`}</div>
  </article>`;
}

/* ---------- progression automatique ---------- */
// Chaque nouvelle semaine : si la semaine passée est réussie (5 jours sur 7 prévus, ou le quota hebdomadaire), l'objectif monte.
function ensureProgress() {
  const mon = mondayOf(today()), last = addDays(mon, -7);
  let changed = false;
  for (const h of state.habits) {
    if (!h.prog || h.archivedAt || h.progWeek === mon) continue;
    const first = !h.progWeek;
    h.progWeek = mon; changed = true;
    if (first) continue;
    let ok;
    if (typeOf(h) === 'weekly') ok = weekDone(h, last) >= h.perWeek;
    else {
      let due = 0, done = 0;
      for (let i = 0; i < 7; i++) { const d = addDays(last, i); if (dueOn(h, d)) { due++; if (entry(d, h.id)?.s === 'done') done++; } }
      ok = due > 0 && done >= Math.ceil((due * 5) / 7);
    }
    if (!ok) continue;
    if (h.timer) h.timer = Math.min(180, h.timer + h.prog); else h.target += h.prog;
    toast(`📈 ${h.name} : objectif relevé à ${h.timer ? `${h.timer} min` : `${h.target} ${h.unit || ''}`}`, true);
  }
  if (changed) save();
}

/* ---------- minuteur de quête et mode concentration ---------- */
const focusCount = k => Object.keys(state.log[k] || {}).filter(id => id.startsWith('focus')).length;
function startTimer(t) {
  if (state.timer) return toast('Un minuteur est déjà en cours');
  state.timer = { ...t, k: today(), end: Date.now() + t.min * 60000 };
  save(); render();
}
// Le minuteur se base sur l'heure de fin : rouvrir l'app après la fin valide quand même la quête.
function tickTimer() {
  const el = $('qtimer'), t = state.timer;
  if (!el) return;
  if (!t) { el.hidden = true; return; }
  const left = Math.ceil((t.end - Date.now()) / 1000);
  if (left > 0) {
    el.hidden = false;
    $('qtimer-l').textContent = t.label;
    $('qtimer-t').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
    return;
  }
  state.timer = null;
  el.hidden = true;
  try { navigator.vibrate?.([300, 100, 300]); } catch (e) { /* vibration indisponible */ }
  if (t.kind === 'focus') {
    return mutate(() => {
      const e = { s: 'done', xp: withTitle(FOCUS_XP, t.k), attr: t.attr, t: Date.now(), focus: 1 };
      setEntry(t.k, `focus${focusCount(t.k) + 1}`, e); gainToast(e, 'Bloc de concentration terminé');
    });
  }
  const h = habit(t.id);
  if (!h) return save();
  mutate(() => { if (entry(t.k, h.id)?.s !== 'done') markDone(h, t.k); else toast('⏱️ Minuteur terminé'); });
}
setInterval(tickTimer, 500);

function focusSheet() {
  if (state.timer) return toast('Un minuteur est déjà en cours');
  if (focusCount(today()) >= FOCUS_MAX) return toast(`Limite de ${FOCUS_MAX} blocs par jour atteinte`);
  openSheet(`
  <form data-form="focus">
    <h2>🎯 Mode concentration</h2>
    <p class="muted small" style="margin-top:4px">${FOCUS_MIN} min sans distraction, téléphone posé. Chaque bloc terminé rapporte +${FOCUS_XP} XP (${FOCUS_MAX} blocs max par jour).</p>
    <div class="field"><span class="label">Attribut travaillé</span><div class="choices">${Object.entries(ATTRS).map(([k, a]) => choice('attr', k, `${attrIcon(k)} ${a.label}`, k === 'discipline')).join('')}</div></div>
    <div class="actions"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn primary">Lancer ${FOCUS_MIN} min</button></div>
  </form>`);
}

/* ---------- campagnes ---------- */
const campaignOf = h => h.camp && state.campaigns.find(c => c.id === h.camp);
const campCount = h => Object.values(state.log).filter(d => d[h.id]?.s === 'done').length;
const campStep = (c, h) => (c.hid === h.id ? c.step : c.step - 1);

function campHabit(c, i, from) {
  const t = CAMP[c.tpl], st = t.steps[i];
  const h = { id: uid(), type: 'daily', name: st.name, note: '', icon: t.icon, attr: t.attr, xp: t.xp, days: t.days, createdAt: from, camp: c.id,
    target: st.target || 0, unit: st.unit || '', timer: st.timer || 0, before: st.before || '' };
  state.habits.push(h);
  Object.assign(c, { hid: h.id, step: i });
}
// Appelé à chaque quête de campagne terminée : l'étape suivante se débloque le lendemain.
function campAdvance(h) {
  const c = campaignOf(h);
  if (!c || c.hid !== h.id || c.doneAt || c.abandonedAt) return;
  const t = CAMP[c.tpl];
  if (campCount(h) < t.steps[c.step].need) return;
  const from = addDays(today(), 1);
  h.archivedAt = from; c.prevHid = h.id;
  if (c.step + 1 < t.steps.length) { campHabit(c, c.step + 1, from); toast(`🗺️ ${t.name} : étape ${c.step + 1} débloquée demain`, true); }
  else { c.doneAt = today(); toast(`🏁 Campagne « ${t.name} » terminée ! +${t.reward} XP`, true); }
}
// Si la quête qui avait fait avancer la campagne est décochée, on revient en arrière tant que l'étape suivante n'a pas commencé.
function campRollback(h) {
  const c = campaignOf(h);
  if (!c || c.prevHid !== h.id || campCount(h) >= CAMP[c.tpl].steps[campStep(c, h)].need) return;
  if (c.doneAt) delete c.doneAt;
  else {
    const next = habit(c.hid);
    if (!next || Object.values(state.log).some(d => d[next.id])) return;
    state.habits = state.habits.filter(x => x !== next);
    Object.assign(c, { hid: h.id, step: c.step - 1 });
  }
  delete h.archivedAt; delete c.prevHid;
}

function campCards() {
  return state.campaigns.filter(c => !c.doneAt && !c.abandonedAt).map(c => {
    const t = CAMP[c.tpl], h = habit(c.hid), st = t.steps[c.step], n = h ? campCount(h) : 0, pending = h && h.createdAt > today();
    return `
  <button class="card camp-mini" data-act="campaigns">
    <div class="row between"><span class="label">🗺️ Campagne · ${t.name}</span><span class="chip">Étape ${c.step + 1} / ${t.steps.length}</span></div>
    <div class="muted small" style="margin:6px 0 8px">${esc(st.name)} · ${pending ? 'débloquée demain' : `${n} / ${st.need}`} · +${t.reward} XP à la fin</div>
    <div class="bar"><i style="width:${((c.step + (pending ? 0 : n / st.need)) / t.steps.length) * 100}%"></i></div>
  </button>`;
  }).join('');
}

function campaignSheet() {
  openSheet(`
    <h2>🗺️ Campagnes</h2>
    <p class="muted small" style="margin-top:4px">Une progression guidée : chaque étape se débloque quand la précédente est réussie le nombre de fois indiqué. Grosse récompense à la fin.</p>
    ${Object.entries(CAMP).map(([id, t]) => {
      const c = state.campaigns.find(x => x.tpl === id && !x.doneAt && !x.abandonedAt), won = state.campaigns.filter(x => x.tpl === id && x.doneAt).length;
      return `
    <div class="card">
      <div class="row between"><b class="boss-name" style="margin:0">${t.icon} ${t.name}</b><span class="chip xp">+${t.reward} XP</span></div>
      <p class="muted small" style="margin:4px 0 8px">${t.desc}</p>
      <ol class="steps">${t.steps.map((s, i) => `<li class="${c && i < c.step ? 'ok' : c && i === c.step ? 'cur' : ''}">${esc(s.name)} <span class="muted">×${s.need}</span></li>`).join('')}</ol>
      <div class="row" style="margin-top:10px;flex-wrap:wrap;gap:6px">${c ? `<span class="chip title">En cours · étape ${c.step + 1} / ${t.steps.length}</span><button class="chip bad-t" data-act="abandonCamp" data-id="${c.id}">Abandonner</button>`
        : `<button class="btn primary" style="padding:9px 12px" data-act="startCamp" data-id="${id}">${won ? 'Relancer' : 'Lancer'}</button>`}${won ? `<span class="chip good">✓ Terminée ×${won}</span>` : ''}</div>
    </div>`;
    }).join('')}
    <div class="actions"><button class="btn" data-act="close">Fermer</button></div>`);
}

/* ---------- création ---------- */
function bankSheet() {
  const has = q => state.habits.some(h => !h.archivedAt && h.name === q.name);
  const group = (type, title) => `<span class="label section">${title}</span>${QUEST_BANK.map((q, i) => q.type !== type ? '' : `
    <div class="list-item">${thumb(q.icon)}<span class="t">${esc(q.name)}<br><span class="muted small">${habitDesc({ ...q, since: today() })}</span></span>
      ${has(q) ? '<span class="chip good">✓ Ajoutée</span>' : `<button class="chip" data-act="addBank" data-id="${i}">+ Ajouter</button>`}</div>`).join('')}`;
  const pool = (title, sub, rows) => `<span class="label section">${title}</span><p class="muted small" style="margin:4px 0">${sub}</p>${rows.map(([icon, name, attr]) => `
    <div class="list-item">${thumb(icon)}<span class="t">${esc(name)}<br><span class="muted small">${ATTRS[attr].label}</span></span></div>`).join('')}`;
  openSheet(`
    <h2>📖 Banque de quêtes</h2>
    <p class="muted small" style="margin-top:4px">${QUEST_BANK.length} quêtes prêtes à ajouter, modifiables ensuite. En bas, les quêtes qui apparaissent d'elles-mêmes.</p>
    ${group('daily', '🔁 Quotidiennes')}${group('weekly', '📅 Hebdomadaires')}${group('abstain', '🚫 Abstinences')}
    ${pool('★ Quêtes bonus', `Environ un jour sur trois, l'une d'elles apparaît au hasard : +${BONUS_XP} XP, facultative.`, BONUS)}
    ${pool('⚠ Rattrapages', `Une par quête ratée la veille, dans le même attribut : +${CATCHUP_XP} XP, ou −${CATCHUP_PENALTY} XP si non faite.`, Object.entries(CATCHUP).flatMap(([a, l]) => l.map(([i, n]) => [i, n, a]))) }
    <div class="actions"><button class="btn" data-act="close">Fermer</button></div>`);
}

function newChooser() {
  const opt = (act, id, icon, t, d) => `<button class="list-item" data-act="${act}" data-id="${id}"><span style="font-size:24px">${icon}</span><span class="t">${t}<br><span class="muted small">${d}</span></span><span class="muted">›</span></button>`;
  openSheet(`
    <h2>Nouvelle quête</h2>
    <div style="margin-top:8px">
      ${opt('bank', '', '📖', 'Banque de quêtes', `${QUEST_BANK.length} quêtes prêtes à ajouter en un geste`)}
      ${opt('newType', 'daily', '🔁', 'Quête quotidienne', 'Certains jours de la semaine. Options : objectif, minuteur, progression, bonus horaire')}
      ${opt('newType', 'weekly', '📅', 'Quête hebdomadaire', 'X fois par semaine, les jours que tu veux')}
      ${opt('newType', 'abstain', '🚫', 'Abstinence', 'Arrêter quelque chose (sucre, réseaux sociaux…) : tu ne signales que les écarts')}
      ${opt('newType', 'once', '📌', 'Quête unique', 'Une tâche ponctuelle avec une date limite')}
      ${opt('campaigns', '', '🗺️', 'Campagne', 'Une progression guidée sur plusieurs semaines')}
    </div>
    <div class="actions"><button class="btn" data-act="close">Annuler</button></div>`);
}

function habitDesc(h) {
  const t = typeOf(h), a = ATTRS[h.attr].label;
  if (t === 'abstain') return `${a} · abstinence · ${abstDays(h)} j sans écart`;
  const base = `${a} · +${h.xp} XP · `;
  if (t === 'once') return `${base}unique, avant le ${fmtD(h.due)}`;
  const when = t === 'weekly' ? `${h.perWeek}× par semaine` : h.days.length === 7 ? 'tous les jours' : DAY_ORDER.filter(d => h.days.includes(d)).map(d => DAYS[d]).join(' ');
  return base + when + (h.timer ? ` · ⏱️ ${h.timer} min` : '') + (h.prog ? ' · 📈' : '') + (h.before ? ` · ⏰ ${fmtH(h.before)}` : '') + (h.camp ? ' · 🗺️' : '');
}

Object.assign(actions, {
  newType: type => habitForm(null, type),
  qstats: id => statsSheet(id),
  bank: bankSheet,
  addBank: i => {
    const q = QUEST_BANK[+i], t = today();
    const h = { id: uid(), createdAt: t, ...q, days: [...q.days] };
    if (h.type === 'abstain') h.since = t;
    if (h.prog) h.progWeek = mondayOf(t);
    state.habits.push(h); ui.filter = 'todo';
    save(); render(); bankSheet(); toast(`${q.icon} « ${q.name} » ajoutée à tes quêtes`);
  },
  campaigns: campaignSheet,
  startCamp: id => {
    const c = { id: uid(), tpl: id, startedAt: today() };
    state.campaigns.push(c); campHabit(c, 0, today());
    ui.date = today(); ui.filter = 'todo';
    save(); render(); campaignSheet(); toast(`🗺️ Campagne « ${CAMP[id].name} » lancée`, true);
  },
  abandonCamp: id => {
    const c = state.campaigns.find(x => x.id === id), h = habit(c.hid), t = today();
    if (!confirm(`Abandonner la campagne « ${CAMP[c.tpl].name} » ? L'XP déjà gagné est conservé.`)) return;
    if (h) { if (h.createdAt > t || (h.createdAt === t && !entry(t, h.id))) state.habits = state.habits.filter(x => x !== h); else h.archivedAt = entry(t, h.id)?.s === 'done' ? addDays(t, 1) : t; }
    c.abandonedAt = t;
    save(); render(); campaignSheet();
  },
  slip: id => {
    const h = habit(id);
    if (!confirm(`Signaler un écart pour « ${h.name} » ? Le compteur repart de zéro et une quête de rattrapage tombera le lendemain.`)) return;
    mutate(() => { h.slips = [...(h.slips || []), ui.date]; });
  },
  unslip: id => { const h = habit(id); mutate(() => { h.slips = (h.slips || []).filter(d => d !== ui.date); }); },
  startQ: id => { const h = habit(id); if (ui.date === today()) startTimer({ kind: 'quest', id, min: h.timer, label: h.name }); },
  focus: focusSheet,
  stopTimer: () => { if (!confirm('Arrêter le minuteur ? Rien ne sera validé.')) return; state.timer = null; save(); render(); },
});

document.addEventListener('submit', e => {
  if (e.target.dataset.form !== 'focus') return;
  const attr = new FormData(e.target).get('attr') || 'discipline';
  closeSheet();
  startTimer({ kind: 'focus', attr, min: FOCUS_MIN, label: '🎯 Concentration' });
});

document.body.insertAdjacentHTML('beforeend', '<div id="qtimer" class="rest qtimer" hidden><span class="label" id="qtimer-l"></span><b id="qtimer-t">0:00</b><button class="chip" data-act="stopTimer">Arrêter</button></div>');

/* ---------- statistiques par quête ---------- */
const WDAY = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
// Calcule les statistiques d'une quête depuis sa création. Le jour en cours ne compte que s'il est déjà réussi.
function questStats(h) {
  const t = today(), type = typeOf(h), end = h.archivedAt && h.archivedAt <= t ? addDays(h.archivedAt, -1) : t;
  const st = { type, due: 0, done: 0, skip: 0, xp: 0, best: 0, cur: 0, wd: Array.from({ length: 7 }, () => ({ due: 0, done: 0 })), weeks: [] };
  for (const day of Object.values(state.log)) { const e = day[h.id]; if (e?.s === 'done') st.xp += e.xp; }
  if (type === 'abstain') {
    const runs = abstRuns(h);
    st.slips = (h.slips || []).length; st.cur = abstDays(h); st.best = Math.max(0, ...runs.map(([a, b]) => diffDays(b, a)));
    st.days = diffDays(t, h.since);
    for (const d of h.slips || []) st.wd[parse(d).getDay()].done++; // ici : écarts par jour de semaine
    return st;
  }
  if (type === 'once') { st.due = 1; st.done = h.doneAt ? 1 : 0; return st; }
  if (type === 'weekly') {
    let run = 0;
    for (let m = mondayOf(h.createdAt); m <= end; m = addDays(m, 7)) {
      const n = weekDone(h, m), cur = m === mondayOf(t), ok = n >= h.perWeek;
      if (cur && !ok) { st.weeks.push({ m, n, ok, cur }); continue; } // semaine en cours pas encore jouée
      st.due++; if (ok) { st.done++; run++; st.best = Math.max(st.best, run); } else run = 0;
      st.weeks.push({ m, n, ok, cur });
    }
    st.cur = weekStreak(h);
    for (let k = h.createdAt; k <= end; k = addDays(k, 1)) if (entry(k, h.id)?.s === 'done') st.wd[parse(k).getDay()].done++;
    return st;
  }
  let run = 0;
  for (let k = h.createdAt; k <= end; k = addDays(k, 1)) {
    if (!dueOn(h, k)) continue;
    const s = entry(k, h.id)?.s, wd = st.wd[parse(k).getDay()];
    if (s === 'skip') { st.skip++; continue; }
    if (k === t && s !== 'done') continue;
    st.due++; wd.due++;
    if (s === 'done') { st.done++; wd.done++; run++; st.best = Math.max(st.best, run); } else run = 0;
  }
  st.cur = habitStreak(h);
  // taux de réussite par semaine, 8 dernières semaines
  for (let i = 7; i >= 0; i--) {
    const m = addDays(mondayOf(t), -7 * i); let due = 0, done = 0;
    for (let j = 0; j < 7; j++) { const k = addDays(m, j); if (k < h.createdAt || k > end || !dueOn(h, k) || entry(k, h.id)?.s === 'skip' || (k === t && entry(k, h.id)?.s !== 'done')) continue; due++; if (entry(k, h.id)?.s === 'done') done++; }
    st.weeks.push({ m, due, done });
  }
  return st;
}
const rateOf = st => (st.due ? st.done / st.due : null);
const pctTxt = r => (r == null ? '—' : `${Math.round(r * 100)} %`);
const rateCol = r => (r == null ? 'var(--muted)' : r >= 0.8 ? 'var(--ok)' : r >= 0.5 ? 'var(--gold)' : 'var(--danger)');

// Phrase d'analyse : ce qui coince, ce qui marche.
function questInsight(h, st) {
  if (st.type === 'abstain') {
    const worst = st.wd.map((w, i) => [w.done, i]).sort((a, b) => b[0] - a[0])[0];
    return st.slips ? `Écarts surtout le ${WDAY[worst[1]]} (${worst[0]}). Record : ${st.best} jours sans écart.` : `Aucun écart depuis ${st.days} jours. Continue !`;
  }
  if (st.type === 'weekly') {
    const fav = st.wd.map((w, i) => [w.done, i]).sort((a, b) => b[0] - a[0])[0];
    return st.done || st.due ? `Quota atteint ${st.done} semaine${st.done > 1 ? 's' : ''} sur ${st.due}.${fav[0] ? ` Tu la fais surtout le ${WDAY[fav[1]]}.` : ''}` : 'Pas encore de semaine complète à analyser.';
  }
  if (st.type === 'once') return st.done ? 'Quête terminée.' : `À faire avant le ${fmtD(h.due)}`;
  if (st.due < 4) return 'Encore quelques jours avant une analyse fiable.';
  const days = st.wd.map((w, i) => ({ i, r: w.due >= 2 ? w.done / w.due : null, w })).filter(d => d.r != null);
  if (days.length < 2) return `${st.done} réussites sur ${st.due} jours prévus.`;
  const worst = days.reduce((a, b) => (b.r < a.r ? b : a)), best = days.reduce((a, b) => (b.r > a.r ? b : a));
  if (worst.r === best.r) return worst.r === 1 ? 'Sans faute sur tous tes jours prévus.' : `Résultats réguliers : ${pctTxt(worst.r)} quel que soit le jour.`;
  return `Le ${WDAY[worst.i]} coince (${worst.w.done} sur ${worst.w.due}). Ton meilleur jour : le ${WDAY[best.i]} (${pctTxt(best.r)}).`;
}

function statsSheet(id) {
  const h = habit(id), st = questStats(h), r = rateOf(st);
  const wdOrder = DAY_ORDER.map(i => ({ i, w: st.wd[i] }));
  const tiles = st.type === 'abstain'
    ? [['Jours sans écart', st.cur], ['Record', `${st.best} j`], ['Écarts', st.slips]]
    : st.type === 'once' ? [['Statut', st.done ? 'Faite' : 'À faire'], ['XP gagnés', st.xp]]
      : [['Réussite', pctTxt(r)], [st.type === 'weekly' ? 'Série' : 'Série actuelle', `${st.cur} ${st.type === 'weekly' ? 'sem.' : 'j'}`], ['Meilleure série', `${st.best} ${st.type === 'weekly' ? 'sem.' : 'j'}`], ['XP gagnés', st.xp.toLocaleString('fr-FR')]];
  const wdBlock = st.type === 'daily' ? `<span class="label section">Par jour de la semaine</span>
    <div class="wd-bars">${wdOrder.map(({ i, w }) => { const rr = w.due ? w.done / w.due : null; return `<div><i style="height:${rr == null ? 4 : Math.max(6, rr * 100)}%;background:${rateCol(rr)}"></i><b>${DAYS[i]}</b><span>${w.due ? `${w.done}/${w.due}` : '—'}</span></div>`; }).join('')}</div>`
    : st.type === 'weekly' || st.type === 'abstain' ? `<span class="label section">${st.type === 'abstain' ? 'Écarts par jour de la semaine' : 'Réalisations par jour de la semaine'}</span>
    <div class="wd-bars">${(() => { const mx = Math.max(1, ...st.wd.map(w => w.done)); return wdOrder.map(({ i, w }) => `<div><i style="height:${Math.max(4, (w.done / mx) * 100)}%;background:${st.type === 'abstain' ? 'var(--danger)' : 'var(--accent)'}"></i><b>${DAYS[i]}</b><span>${w.done}</span></div>`).join(''); })()}</div>` : '';
  const trend = st.type === 'daily' ? `<span class="label section">8 dernières semaines</span>
    <div class="wk-bars">${st.weeks.map(w => { const rr = w.due ? w.done / w.due : null; return `<div title="Semaine du ${fmtD(w.m)}"><i style="height:${rr == null ? 4 : Math.max(6, rr * 100)}%;background:${rateCol(rr)}"></i><span>${parse(w.m).getDate()}/${parse(w.m).getMonth() + 1}</span></div>`; }).join('')}</div>`
    : st.type === 'weekly' ? `<span class="label section">Semaines récentes</span>
    <div class="wk-bars">${st.weeks.slice(-8).map(w => `<div title="Semaine du ${fmtD(w.m)}"><i style="height:${Math.max(6, Math.min(1, w.n / h.perWeek) * 100)}%;background:${w.ok ? 'var(--ok)' : w.cur ? 'var(--muted)' : 'var(--danger)'}"></i><span>${w.n}/${h.perWeek}</span></div>`).join('')}</div>` : '';
  openSheet(`
    <h2>📊 ${esc(h.icon)} ${esc(h.name)}</h2>
    <p class="muted small" style="margin-top:4px">${habitDesc(h)} · depuis le ${fmtD(h.createdAt)}</p>
    <p class="insight">${questInsight(h, st)}</p>
    <div class="stat-tiles">${tiles.map(([l, v]) => `<div><span class="label">${l}</span><b>${v}</b></div>`).join('')}</div>
    ${(() => { const q = questMood(h); return q ? `<span class="label section">Humeur et énergie</span><p class="small" style="margin-top:8px">${questMoodLine(h, q)}</p>` : ''; })()}
    ${wdBlock}${trend}
    <div class="actions"><button class="btn" data-act="menu" data-id="${id}">Retour</button><button class="btn primary" data-act="close">Fermer</button></div>`);
}

// Onglet Progrès › Quêtes : toutes les quêtes classées, celles qui coincent en premier.
function viewQuestStats() {
  const list = state.habits.filter(h => !h.archivedAt && typeOf(h) !== 'once').map(h => ({ h, st: questStats(h) }));
  const scored = list.filter(x => x.st.type !== 'abstain').sort((a, b) => (rateOf(a.st) ?? 2) - (rateOf(b.st) ?? 2));
  const abst = list.filter(x => x.st.type === 'abstain');
  const tot = scored.reduce((a, x) => ({ due: a.due + x.st.due, done: a.done + x.st.done }), { due: 0, done: 0 });
  const row = ({ h, st }) => { const r = rateOf(st); return `<button class="list-item qs-row" data-act="qstats" data-id="${h.id}">
    <span style="font-size:22px">${esc(h.icon)}</span><span class="t">${esc(h.name)}<br><span class="muted small">${st.type === 'abstain' ? `${st.cur} j sans écart · record ${st.best} j` : `${st.done}/${st.due} · série ${st.cur} ${st.type === 'weekly' ? 'sem.' : 'j'} · record ${st.best}`}</span>
    <span class="bar" style="margin-top:6px"><i style="width:${st.type === 'abstain' ? Math.min(1, st.cur / Math.max(st.best, 1)) * 100 : r == null ? 0 : r * 100}%;background:${st.type === 'abstain' ? 'var(--ok)' : rateCol(r)}"></i></span></span>
    <b class="qs-pct" style="color:${st.type === 'abstain' ? 'var(--ok)' : rateCol(r)}">${st.type === 'abstain' ? `${st.cur} j` : pctTxt(r)}</b></button>`; };
  const weak = scored.find(x => rateOf(x.st) != null && rateOf(x.st) < 0.6);
  return `
  <div class="card">
    <div class="row between"><span class="label">Réussite globale</span><b class="big" style="font-size:26px;color:${rateCol(tot.due ? tot.done / tot.due : null)}">${pctTxt(tot.due ? tot.done / tot.due : null)}</b></div>
    <p class="muted small" style="margin-top:6px">${tot.done} réussites sur ${tot.due} occasions${weak ? ` · à surveiller : <b style="color:var(--text)">${esc(weak.h.name)}</b>` : ''}. Touche une quête pour le détail.</p>
  </div>
  ${scored.length ? `<div class="card"><span class="label">Du plus fragile au plus solide</span>${scored.map(row).join('')}</div>` : '<div class="empty"><span class="e">📊</span>Pas encore de quête à analyser.</div>'}
  ${abst.length ? `<div class="card"><span class="label">Abstinences</span>${abst.map(row).join('')}</div>` : ''}`;
}

/* ---------- journal d'humeur et d'énergie ---------- */
const MOODS = [['😫', 'Très dur'], ['😕', 'Bof'], ['😐', 'Neutre'], ['🙂', 'Bien'], ['😄', 'Au top']];
const ENERGY = ['À plat', 'Fatigué', 'Correct', 'En forme', 'Plein d\'énergie'];
const MOOD_DAYS = 7; // on peut remplir les 7 derniers jours
const moodOf = k => state.mood[k];
const fmt1 = n => n.toFixed(1).replace('.', ',');
const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
const energyBars = n => `<span class="nrg">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;

// Carte de l'écran du jour : sélection en deux touches, repliée une fois remplie.
function moodCard(k) {
  if (diffDays(today(), k) >= MOOD_DAYS) return '';
  const m = moodOf(k) || {}, full = m.m && m.e;
  if (full && !ui.moodOpen) return `<button class="card mood-sum" data-act="moodOpen">
    <span class="mood-face">${MOODS[m.m - 1][0]}</span>
    <span class="t"><b>${MOODS[m.m - 1][1]}</b> · ${ENERGY[m.e - 1].toLowerCase()}${m.n ? `<br><span class="muted small">« ${esc(m.n.length > 60 ? m.n.slice(0, 60) + '…' : m.n)} »</span>` : ''}</span>
    ${energyBars(m.e)}</button>`;
  return `<div class="card mood-card">
    <div class="row between"><span class="label">${k === today() ? 'Comment tu te sens ?' : 'Ton humeur ce jour-là'}</span>${full ? '<button class="link" data-act="moodOpen">Replier</button>' : ''}</div>
    <div class="mood-row">${MOODS.map(([e, l], i) => `<button class="mood-pick ${m.m === i + 1 ? 'on' : ''}" data-act="moodSet" data-id="m${i + 1}" aria-label="${l}">${e}</button>`).join('')}</div>
    <span class="label" style="margin-top:12px;display:block">Énergie</span>
    <div class="mood-row">${ENERGY.map((l, i) => `<button class="nrg-pick ${m.e === i + 1 ? 'on' : ''}" data-act="moodSet" data-id="e${i + 1}" aria-label="${l}">${energyBars(i + 1)}</button>`).join('')}</div>
    <div class="row between" style="margin-top:10px"><span class="muted small">${m.e ? ENERGY[m.e - 1] : 'Une note rapide, croisée avec tes quêtes.'}</span><button class="link" data-act="moodNote">✏️ ${m.n ? 'Modifier la note' : 'Ajouter une note'}</button></div>
  </div>`;
}

// Moyennes d'humeur et d'énergie selon qu'une condition est vraie ou non ce jour-là.
function splitBy(days, test) {
  const yes = days.filter(test), no = days.filter(k => !test(k));
  const f = (a, key) => avg(a.map(k => state.mood[k][key]));
  return { n1: yes.length, n0: no.length, m1: f(yes, 'm'), m0: f(no, 'm'), e1: f(yes, 'e'), e0: f(no, 'e') };
}
const moodDays = () => Object.keys(state.mood).filter(k => state.mood[k].m && state.mood[k].e).sort();
// Lien entre une quête et l'humeur : uniquement les jours où la quête était prévue, avec au moins 3 jours de chaque côté.
function questMood(h, days = moodDays()) {
  const type = typeOf(h);
  if (type === 'abstain' || type === 'once') return null;
  const pool = days.filter(k => k >= h.createdAt && k < today() && (type === 'weekly' || dueOn(h, k)) && entry(k, h.id)?.s !== 'skip');
  const r = splitBy(pool, k => entry(k, h.id)?.s === 'done');
  if (r.n1 < 3 || r.n0 < 3) return null;
  return { ...r, dm: r.m1 - r.m0, de: r.e1 - r.e0 };
}
function questMoodLine(h, q) {
  const big = Math.abs(q.de) >= Math.abs(q.dm) ? ['énergie', q.e1, q.e0, q.de] : ['humeur', q.m1, q.m0, q.dm];
  if (Math.abs(big[3]) < 0.3) return `Pas de différence nette sur ton humeur ou ton énergie.`;
  return `Les jours où tu la fais, ton ${big[0]} est à <b>${fmt1(big[1])}</b> contre ${fmt1(big[2])} sinon (${big[3] > 0 ? '+' : '−'}${fmt1(Math.abs(big[3]))}).`;
}

// Courbe sur 30 jours : humeur (orange) et énergie (or), trous quand rien n'est noté.
function moodChart(days) {
  const W = 300, H = 110, x = i => 6 + (i * (W - 12)) / (days.length - 1), y = v => H - 8 - ((v - 1) / 4) * (H - 16);
  const line = key => { let d = '', pen = false; days.forEach((k, i) => { const v = state.mood[k]?.[key]; if (v) { d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)} `; pen = true; } else pen = false; }); return d; };
  const dots = (key, c) => days.map((k, i) => { const v = state.mood[k]?.[key]; return v ? `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="2.6" fill="${c}"/>` : ''; }).join('');
  return `<svg class="mood-chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Humeur et énergie sur 30 jours">
    ${[1, 3, 5].map(v => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="${v === 3 ? '3 4' : ''}"/>`).join('')}
    <path d="${line('e')}" fill="none" stroke="var(--gold)" stroke-width="2"/><path d="${line('m')}" fill="none" stroke="var(--accent)" stroke-width="2.4"/>
    ${dots('e', 'var(--gold)')}${dots('m', 'var(--accent)')}</svg>`;
}

function viewMood() {
  const t = today(), days = moodDays();
  const cta = moodOf(t)?.m && moodOf(t)?.e ? '' : `<button class="btn primary block" style="margin-top:14px" data-act="moodToday">${moodOf(t) ? 'Compléter' : 'Noter'} mon humeur du jour</button>`;
  const edit = cta ? '' : `<button class="btn block" style="margin-top:14px" data-act="moodToday">✏️ Modifier mon humeur du jour</button>`;
  if (days.length < 1) return `${cta}<div class="empty"><span class="e">🌤️</span>Note ton humeur et ton énergie chaque jour, ici ou depuis l'écran des quêtes.<br>Après quelques jours, tu verras ici ce qui te fait du bien.</div>`;
  const last = n => Array.from({ length: n }, (_, i) => addDays(t, i - n + 1));
  const wk = last(7).filter(k => days.includes(k)), pw = last(14).slice(0, 7).filter(k => days.includes(k));
  const a = (ks, key) => avg(ks.map(k => state.mood[k][key]));
  const tile = (label, key) => { const c = a(wk, key), p = a(pw, key); return `<div><span class="label">${label}</span><b>${c == null ? '—' : fmt1(c)}<small>/5</small></b><span class="muted small">moyenne 7 j</span>${c != null && p != null ? `<span class="small" style="color:${c >= p ? 'var(--ok)' : 'var(--danger)'}">${c >= p ? '▲' : '▼'} ${fmt1(Math.abs(c - p))} vs avant</span>` : ''}</div>`; };
  // jours de la semaine
  const wd = DAY_ORDER.map(i => { const ks = days.filter(k => parse(k).getDay() === i); return { i, m: a(ks, 'm'), e: a(ks, 'e'), n: ks.length }; });
  // quêtes qui comptent le plus
  const links = state.habits.filter(h => !h.archivedAt).map(h => ({ h, q: questMood(h, days) })).filter(x => x.q).sort((x, y) => Math.max(Math.abs(y.q.de), Math.abs(y.q.dm)) - Math.max(Math.abs(x.q.de), Math.abs(x.q.dm)));
  const perf = splitBy(days.filter(k => k < t && dueList(k).length), isPerfect);
  const notes = days.filter(k => state.mood[k].n).reverse().slice(0, 8);
  const sleepy = days.length >= 5 && a(days.slice(-5), 'e') <= 2.2;
  return `${cta}${edit}
  <div class="stat-tiles">${tile('Humeur', 'm')}${tile('Énergie', 'e')}<div><span class="label">Jours notés</span><b>${days.length}</b><span class="muted small">depuis le ${fmtD(days[0])}</span></div></div>
  ${sleepy ? '<p class="insight">Ton énergie est basse depuis 5 jours. Pense au sommeil et garde des quêtes légères : la série compte plus que l\'intensité.</p>' : ''}
  <div class="card"><div class="row between"><span class="label">30 derniers jours</span><span class="small"><b style="color:var(--accent)">●</b> humeur <b style="color:var(--gold);margin-left:8px">●</b> énergie</span></div>${moodChart(last(30))}</div>
  <div class="card"><span class="label">Ce qui joue sur ton moral</span>
    ${perf.n1 >= 3 && perf.n0 >= 3 ? `<div class="mood-link"><span>⭐</span><p><b>Journées parfaites</b><br><span class="muted small">Humeur ${fmt1(perf.m1)} contre ${fmt1(perf.m0)} les autres jours · énergie ${fmt1(perf.e1)} contre ${fmt1(perf.e0)}.</span></p></div>` : ''}
    ${links.length ? links.slice(0, 5).map(({ h, q }) => `<button class="mood-link" data-act="qstats" data-id="${h.id}"><span>${esc(h.icon)}</span><p><b>${esc(h.name)}</b><br><span class="muted small">${questMoodLine(h, q)}</span></p></button>`).join('') : `<p class="muted small" style="margin-top:8px">Il faut au moins 3 jours notés où une quête est faite, et 3 où elle ne l'est pas, pour comparer. Continue à noter !</p>`}
  </div>
  <div class="card"><span class="label">Par jour de la semaine</span>
    <div class="wd-bars">${wd.map(({ i, m, e, n }) => `<div title="${n} jour(s) noté(s)"><span>${m == null ? '' : MOODS[Math.round(m) - 1][0]}</span><i style="height:${m == null ? 4 : ((m - 1) / 4) * 85 + 6}%;background:var(--accent)"></i><b>${DAYS[i]}</b><span>${e == null ? '—' : `⚡${fmt1(e)}`}</span></div>`).join('')}</div>
  </div>
  ${notes.length ? `<div class="card"><span class="label">Tes dernières notes</span>${notes.map(k => `<div class="mood-note"><span>${MOODS[state.mood[k].m - 1][0]}</span><p><span class="muted small">${fmtD(k)} · énergie ${state.mood[k].e}/5</span><br>${esc(state.mood[k].n)}</p></div>`).join('')}</div>` : ''}`;
}

// Fenêtre complète : humeur, énergie et note, utilisable depuis n'importe quel écran.
function moodSheet(k = ui.date) {
  const m = moodOf(k) || {};
  openSheet(`<form data-form="mood" data-id="${k}">
    <h2>${k === today() ? 'Comment tu te sens ?' : `Humeur du ${fmtD(k)}`}</h2>
    <span class="label section">Humeur</span>
    <div class="mood-row">${MOODS.map(([e, l], i) => `<label class="mood-pick" title="${l}"><input type="radio" name="m" value="${i + 1}" ${m.m === i + 1 ? 'checked' : ''} required>${e}</label>`).join('')}</div>
    <span class="label section">Énergie</span>
    <div class="mood-row">${ENERGY.map((l, i) => `<label class="nrg-pick" title="${l}"><input type="radio" name="e" value="${i + 1}" ${m.e === i + 1 ? 'checked' : ''} required>${energyBars(i + 1)}</label>`).join('')}</div>
    <label class="field" style="margin-top:16px"><span class="label">Note (facultatif)</span><textarea class="input" name="n" rows="3" maxlength="280" placeholder="Bien dormi, réunion stressante, séance au top…">${esc(m.n || '')}</textarea></label>
    <div class="actions"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn primary">Enregistrer</button></div>
  </form>`);
}

Object.assign(actions, {
  moodSet: v => {
    const k = ui.date, cur = (state.mood[k] ||= {}), key = v[0], n = +v.slice(1);
    const was = cur.m && cur.e;
    cur[key] = n; cur.t = Date.now();
    if (!was && cur.m && cur.e) { ui.moodOpen = false; toast(`${MOODS[cur.m - 1][0]} Journal mis à jour`); }
    mutate(() => {});
  },
  moodOpen: () => { ui.moodOpen = !ui.moodOpen; render(); },
  moodNote: () => moodSheet(),
  moodToday: () => moodSheet(today()),
});
document.addEventListener('submit', e => {
  const form = e.target;
  if (form.dataset.form !== 'mood') return;
  e.preventDefault();
  const k = form.dataset.id, fd = new FormData(form), n = fd.get('n').trim();
  const cur = (state.mood[k] ||= {});
  if (fd.get('m')) cur.m = +fd.get('m');
  if (fd.get('e')) cur.e = +fd.get('e');
  cur.t = Date.now();
  if (n) cur.n = n; else delete cur.n;
  ui.moodOpen = false;
  closeSheet(); mutate(() => {}); // mutate : sauvegarde, rendu et succès
});

/* ---------- bilan du mois ---------- */
const MONTH_TITLES = {
  tireless: ['🔥', 'Infatigable', 'Actif chaque jour du mois'],
  perfect: ['✨', 'Perfectionniste', 'Au moins une journée parfaite sur deux'],
  slayer: ['💀', 'Fléau des boss', 'Boss du mois vaincu'],
  rising: ['🚀', 'Étoile montante', 'Au moins 30 % d\'XP de plus que le mois précédent'],
  sunny: ['☀️', 'Rayon de soleil', 'Humeur moyenne de 4 sur 5 ou plus'],
  corps: ['💪', 'Athlète', 'Corps : attribut le plus travaillé'],
  esprit: ['🧘', 'Sage', 'Esprit : attribut le plus travaillé'],
  discipline: ['🛡️', 'Stoïque', 'Discipline : attribut le plus travaillé'],
  savoir: ['📚', 'Puits de science', 'Savoir : attribut le plus travaillé'],
  social: ['🤝', 'Âme du groupe', 'Social : attribut le plus travaillé'],
  rest: ['🌙', 'Mois de repos', 'Peu d\'activité ce mois-ci'],
};
const monthLabel = m => { const s = parse(m + '-01').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }); return s[0].toUpperCase() + s.slice(1); };
const prevMonth = m => dkey(new Date(+m.slice(0, 4), +m.slice(5, 7) - 2, 1)).slice(0, 7);
const nextMonth = m => dkey(new Date(+m.slice(0, 4), +m.slice(5, 7), 1)).slice(0, 7);
const monthDays = m => { const n = new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate(); return Array.from({ length: n }, (_, i) => `${m}-${pad(i + 1)}`); };

// Réussite d'une quête sur une période : jours prévus (quotidienne) ou semaines (hebdomadaire), jours ignorés exclus.
function rateIn(h, days) {
  const type = typeOf(h), t = today();
  if (type === 'daily') {
    let due = 0, done = 0;
    for (const k of days) { if (k < h.createdAt || k > t || !activeOn(h, k) || !dueOn(h, k)) continue; const st = entry(k, h.id)?.s; if (st === 'skip' || (k === t && st !== 'done')) continue; due++; if (st === 'done') done++; }
    return { due, done };
  }
  if (type === 'weekly') {
    let due = 0, done = 0;
    for (const k of days) { if (parse(k).getDay() !== 1 || k < mondayOf(h.createdAt) || addDays(k, 6) >= t) continue; due++; if (weekDone(h, k) >= h.perWeek) done++; }
    return { due, done };
  }
  return { due: 0, done: 0 };
}

function monthStats(m, s = compute()) {
  const t = today(), all = monthDays(m), days = all.filter(k => k <= t && k >= state.profile.startDate);
  const r = { m, days: days.length, total: all.length, xp: 0, quests: 0, perfect: 0, active: 0, attrs: {}, focus: 0 };
  for (const k of days) {
    const done = Object.values(state.log[k] || {}).filter(e => e.s === 'done');
    r.xp += Math.max(0, s.perDay[k] || 0); r.perfect += isPerfect(k) ? 1 : 0;
    const quests = done.filter(e => !e.quiz && !e.focus); r.quests += quests.length; r.focus += done.filter(e => e.focus).length;
    if (quests.length) r.active++;
    for (const e of done) r.attrs[e.attr] = (r.attrs[e.attr] || 0) + e.xp;
  }
  r.top = Object.entries(r.attrs).sort((a, b) => b[1] - a[1])[0]?.[0];
  r.sessions = state.sessions.filter(x => x.d.startsWith(m)).length;
  // quêtes : meilleure et à travailler (au moins 4 occasions dans le mois)
  const rated = state.habits.map(h => ({ h, ...rateIn(h, days) })).filter(x => x.due >= (typeOf(x.h) === 'weekly' ? 2 : 4)).map(x => ({ ...x, r: x.done / x.due }));
  rated.sort((a, b) => b.r - a.r || b.due - a.due);
  r.best = rated[0]; r.worst = rated.length > 1 && rated[rated.length - 1].r < rated[0].r ? rated[rated.length - 1] : null;
  // humeur
  const md = days.filter(k => state.mood[k]?.m && state.mood[k]?.e);
  r.moodN = md.length; r.mood = avg(md.map(k => state.mood[k].m)); r.energy = avg(md.map(k => state.mood[k].e));
  // quiz
  const qd = days.filter(k => state.quiz[k] && state.quiz[k].ans.length >= state.quiz[k].ids.length);
  r.quizDays = qd.length; r.quizGood = qd.reduce((a, k) => a + quizScore(state.quiz[k]), 0); r.quizTotal = qd.reduce((a, k) => a + state.quiz[k].ids.length, 0);
  // boss
  const b = state.bosses[m]; r.boss = b ? { ...b, progress: bossProgress(m, b) } : null; if (r.boss) r.boss.won = r.boss.progress >= b.target;
  r.rank = RANKS.findLastIndex(x => r.xp >= x[1]);
  return r;
}
function monthTitle(r, p) {
  if (!r.quests || r.active < r.days / 4) return 'rest';
  if (r.days >= 20 && r.active === r.days) return 'tireless';
  if (r.days >= 10 && r.perfect >= r.days / 2) return 'perfect';
  if (r.boss?.won) return 'slayer';
  if (p && p.xp >= 200 && r.xp >= p.xp * 1.3) return 'rising';
  if (r.moodN >= 10 && r.mood >= 4) return 'sunny';
  return r.top || 'rest';
}

function monthSheet(m) {
  const t = today(), cur = t.slice(0, 7), first = state.profile.startDate.slice(0, 7);
  m = m || (cur > first ? prevMonth(cur) : cur);
  const s = compute(), r = monthStats(m, s), p = m > first ? monthStats(prevMonth(m), s) : null;
  const live = m === cur, [ti, tn, td] = MONTH_TITLES[monthTitle(r, p)];
  const diff = (a, b) => (b == null ? '' : `<span class="chip ${a > b ? 'good' : a < b ? 'bad' : ''}">${a > b ? '▲' : a < b ? '▼' : '='} ${b ? `${Math.abs(Math.round(((a - b) / b) * 100))} %` : a ? 'nouveau' : '—'}</span>`);
  const qLine = (x, good) => `<button class="mood-link" data-act="qstats" data-id="${x.h.id}"><span>${esc(x.h.icon)}</span><p><b>${good ? 'Meilleure quête' : 'À travailler'} · ${esc(x.h.name)}</b><br><span class="muted small">${x.done} sur ${x.due} ${typeOf(x.h) === 'weekly' ? 'semaines' : 'jours'} · ${Math.round(x.r * 100)} %</span></p></button>`;
  openSheet(`
    <div class="row between"><button class="icon-btn" data-act="month" data-id="${prevMonth(m)}" ${m <= first ? 'disabled' : ''} aria-label="Mois précédent">‹</button>
      <div style="text-align:center"><h2>🗓️ ${monthLabel(m)}</h2><span class="muted small">${live ? `En cours · ${r.days} / ${r.total} jours` : 'Bilan du mois'}</span></div>
      <button class="icon-btn" data-act="month" data-id="${nextMonth(m)}" ${m >= cur ? 'disabled' : ''} aria-label="Mois suivant">›</button></div>
    <div class="month-title"><span>${ti}</span><div><span class="label">${live ? 'Titre en jeu' : 'Titre du mois'}</span><b>${tn}</b><span class="muted small">${td}</span></div></div>
    <div class="stat-tiles" style="grid-template-columns:1fr 1fr">
      <div><span class="label">XP gagné</span><b>${r.xp.toLocaleString('fr-FR')}</b>${diff(r.xp, p?.xp)}</div>
      <div><span class="label">Quêtes</span><b>${r.quests}</b>${diff(r.quests, p?.quests)}</div>
      <div><span class="label">Jours actifs</span><b>${r.active}<small>/${r.days}</small></b></div>
      <div><span class="label">Journées parfaites</span><b>${r.perfect}</b></div>
    </div>
    <div class="q-top" style="margin-top:12px">
      <span class="chip">${RANKS[r.rank][2]} Rang ${RANKS[r.rank][0]}</span>
      ${r.top ? `<span class="chip attr" style="--c:${ATTRS[r.top].color}">${attrIcon(r.top)} ${ATTRS[r.top].label}</span>` : ''}
      ${r.sessions ? `<span class="chip">🏋️ ${r.sessions} séance${r.sessions > 1 ? 's' : ''}</span>` : ''}
      ${r.focus ? `<span class="chip">🎯 ${r.focus} bloc${r.focus > 1 ? 's' : ''}</span>` : ''}
      ${r.quizDays ? `<span class="chip">🧠 Quiz ${r.quizGood}/${r.quizTotal}</span>` : ''}
    </div>
    ${r.boss ? `<div class="month-boss ${r.boss.won ? 'won' : live ? '' : 'lost'}"><span>${esc(r.boss.icon || '👹')}</span><p><b>${esc(r.boss.name)}</b><br><span class="small">${r.boss.won ? `Vaincu · +${r.boss.reward} XP` : live ? `En cours · ${r.boss.progress} / ${r.boss.target}` : `Il s'est échappé · ${r.boss.progress} / ${r.boss.target}`}</span></p></div>` : ''}
    ${r.best || r.worst ? `<span class="label section">Tes quêtes</span>${r.best ? qLine(r.best, true) : ''}${r.worst ? qLine(r.worst, false) : ''}` : ''}
    ${r.moodN >= 2 ? `<span class="label section">Humeur et énergie</span><p class="small" style="margin-top:6px"><b style="color:var(--accent)">●</b> humeur ${fmt1(r.mood)}/5 <b style="color:var(--gold);margin-left:8px">●</b> énergie ${fmt1(r.energy)}/5</p>${moodChart(monthDays(m))}` : ''}
    <div class="actions"><button class="btn primary" data-act="close">${live ? 'Fermer' : 'Au mois prochain'}</button></div>`);
}
// Titres des mois terminés, du plus récent au plus ancien.
function monthTitles() {
  const out = [], cur = today().slice(0, 7), first = state.profile.startDate.slice(0, 7), s = compute();
  for (let m = prevMonth(cur); m >= first && out.length < 12; m = prevMonth(m)) { const r = monthStats(m, s); out.push([m, MONTH_TITLES[monthTitle(r, m > first ? monthStats(prevMonth(m), s) : null)]]); }
  return out;
}
// Affiché une fois, à la première ouverture d'un nouveau mois (prioritaire sur le bilan de la semaine).
function maybeMonth() {
  const cur = today().slice(0, 7);
  if (state.monthSeen === cur || !$('sheet').hidden || !state.profile) return;
  state.monthSeen = cur; save();
  if (state.profile.startDate.slice(0, 7) < cur) { state.recapSeen = mondayOf(today()); save(); monthSheet(); } // un seul bilan à la fois
}
Object.assign(actions, { month: m => monthSheet(m) });

/* ---------- objectifs à long terme ---------- */
// Deux sortes : « quests » (compte les quêtes liées terminées depuis la création) et « manual » (compteur que l'on fait avancer soi-même).
const GOAL_STEPS = [[0.25, 50], [0.5, 50], [0.75, 50], [1, 150]]; // jalon, XP
const GOAL_DELAY = 7; // XP d'un jalon versé au plus tôt 7 jours après la création (évite les objectifs bouclés en une minute)
const GOAL_MAX = 5;
const GOAL_ICONS = ['🎯', '🏃', '📚', '💪', '🧘', '💰', '🌍', '🎸', '🗣️', '🧠', '🥗', '✍️', '🏔️', '🚴', '🏊', '💼'];
const GOAL_TPL = [
  ['🏃', 'Courir un semi-marathon', 'quests', 60, '', 'corps', 'Lie tes quêtes de sport : 60 séances pour être prêt.'],
  ['📚', 'Lire 24 livres', 'manual', 24, 'livres', 'savoir', 'Ajoute +1 à chaque livre terminé.'],
  ['🧘', 'Méditer 100 fois', 'quests', 100, '', 'esprit', 'Lie ta quête de méditation.'],
  ['💰', 'Économiser 1 000 €', 'manual', 1000, '€', 'discipline', 'Ajoute chaque somme mise de côté.'],
  ['🗣️', 'Apprendre une langue : 500 mots', 'manual', 500, 'mots', 'savoir', 'Ajoute les mots appris chaque semaine.'],
  ['💪', '100 séances de musculation', 'quests', 100, '', 'corps', 'Lie tes quêtes de musculation.'],
];
// Progression datée : [[date, cumul], …] dans l'ordre chronologique.
function goalTimeline(g) {
  if (g.type === 'manual') { let c = 0; return [...(g.log || [])].sort((a, b) => (a.d < b.d ? -1 : 1)).map(x => [x.d, (c += x.v)]); }
  const out = []; let c = 0;
  for (const k of Object.keys(state.log).filter(k => k >= g.createdAt).sort()) {
    const n = g.hids.filter(id => state.log[k][id]?.s === 'done').length;
    if (n) out.push([k, (c += n)]);
  }
  return out;
}
const goalValue = g => { const tl = goalTimeline(g); return tl.length ? tl[tl.length - 1][1] : 0; };
// Jalons atteints : [part, xp, date d'atteinte, date de versement].
function goalSteps(g) {
  const tl = goalTimeline(g), min = addDays(g.createdAt, GOAL_DELAY);
  return GOAL_STEPS.map(([p, xp]) => { const hit = tl.find(([, v]) => v >= g.target * p); return hit ? [p, xp, hit[0], hit[0] < min ? min : hit[0]] : [p, xp, null, null]; });
}
// Rythme actuel et date estimée d'arrivée.
function goalPace(g) {
  const v = goalValue(g), days = Math.max(1, diffDays(today(), g.createdAt) + 1);
  if (!v || v >= g.target) return null;
  const perDay = v / days, eta = addDays(today(), Math.ceil((g.target - v) / perDay));
  return { perDay, eta, late: g.deadline && eta > g.deadline, need: g.deadline && g.deadline > today() ? (g.target - v) / Math.max(1, diffDays(g.deadline, today())) : null };
}
const goalUnit = g => (g.type === 'manual' ? g.unit : 'quêtes');
const goalNum = n => (Number.isInteger(n) ? n : Math.round(n * 10) / 10).toLocaleString('fr-FR');

function goalCard(g, compact) {
  const v = goalValue(g), pct = Math.min(1, v / g.target), steps = goalSteps(g), pace = goalPace(g);
  return `<button class="card goal ${g.doneAt ? 'done' : ''}" data-act="goal" data-id="${g.id}">
    <div class="row between"><span class="goal-name">${esc(g.icon)} ${esc(g.name)}</span><b class="goal-pct">${Math.floor(pct * 100)} %</b></div>
    <div class="goal-bar"><i style="width:${pct * 100}%"></i>${GOAL_STEPS.map(([p], j) => `<span class="${steps[j][2] ? 'on' : ''}" style="left:${p * 100}%"></span>`).join('')}</div>
    ${compact ? '' : `<div class="row between small muted" style="margin-top:8px"><span>${goalNum(v)} / ${goalNum(g.target)} ${esc(goalUnit(g))}</span><span>${g.doneAt ? `🏆 Atteint le ${fmtD(g.doneAt)}` : g.deadline ? `${pace?.late ? '⚠️ ' : ''}Échéance ${fmtD(g.deadline)}` : pace ? `Arrivée estimée ${fmtD(pace.eta)}` : ''}</span></div>`}
  </button>`;
}

function viewGoals() {
  const active = state.goals.filter(g => !g.doneAt && !g.archived), done = state.goals.filter(g => g.doneAt && !g.archived);
  return `
  <p class="muted small" style="margin-top:14px">Un grand objectif relié à tes quêtes ou à un compteur. Chaque jalon (25, 50, 75 et 100 %) rapporte de l'XP.</p>
  ${active.length ? active.map(g => goalCard(g)).join('') : '<div class="empty"><span class="e">🏔️</span>Aucun objectif en cours.<br>Fixe-toi un cap pour les mois à venir.</div>'}
  ${active.length < GOAL_MAX ? '<button class="btn primary block" style="margin-top:14px" data-act="goalNew">＋ Nouvel objectif</button>' : `<p class="muted small" style="margin-top:12px">${GOAL_MAX} objectifs en cours au maximum : termine ou abandonne-en un pour en créer un autre.</p>`}
  ${done.length ? `<span class="label section">Objectifs atteints</span>${done.map(g => goalCard(g)).join('')}` : ''}`;
}
// Bandeau sur l'écran du jour.
function goalStrip() {
  const active = state.goals.filter(g => !g.doneAt && !g.archived);
  return active.length ? `<div class="goal-strip">${active.map(g => goalCard(g, true)).join('')}</div>` : '';
}

function goalSheet(id) {
  const g = state.goals.find(x => x.id === id), v = goalValue(g), steps = goalSteps(g), pace = goalPace(g), t = today();
  const linked = g.type === 'quests' ? g.hids.map(habit).filter(Boolean) : [];
  openSheet(`
    <h2>${esc(g.icon)} ${esc(g.name)}</h2>
    <p class="muted small" style="margin-top:4px">${attrIcon(g.attr)} ${ATTRS[g.attr].label} · depuis le ${fmtD(g.createdAt)}${g.deadline ? ` · échéance le ${fmtD(g.deadline)}` : ''}</p>
    <div class="goal-big"><b>${goalNum(v)}</b><span>/ ${goalNum(g.target)} ${esc(goalUnit(g))}</span></div>
    <div class="goal-bar big"><i style="width:${Math.min(1, v / g.target) * 100}%"></i>${GOAL_STEPS.map(([p], j) => `<span class="${steps[j][2] ? 'on' : ''}" style="left:${p * 100}%"></span>`).join('')}</div>
    ${g.doneAt ? `<p class="insight">🏆 Objectif atteint le ${fmtD(g.doneAt)} : bravo !</p>` : pace ? `<p class="insight">${pace.late ? `⚠️ À ce rythme, tu arrives le ${fmtD(pace.eta)}, après l'échéance. Il faut environ ${goalNum(pace.need)} ${esc(goalUnit(g))} par jour.` : `Au rythme actuel (${goalNum(Math.round(pace.perDay * 7 * 10) / 10)} par semaine), tu arrives le <b>${fmtD(pace.eta)}</b>`}</p>` : ''}
    <span class="label section">Jalons</span>
    <div class="goal-steps">${steps.map(([p, xp, hit, pay]) => `<div class="${hit ? 'on' : ''}"><b>${p * 100} %</b><span>${goalNum(Math.ceil(g.target * p))} ${esc(goalUnit(g))}</span><span class="${hit ? 'good' : 'muted'}">${hit ? (pay > t ? `+${xp} XP le ${fmtD(pay)}` : `✓ +${xp} XP`) : `+${xp} XP`}</span></div>`).join('')}</div>
    ${steps.some(([, , hit, pay]) => hit && pay > t) ? `<p class="muted small" style="margin-top:8px">L'XP d'un jalon est versé au plus tôt ${GOAL_DELAY} jours après la création de l'objectif.</p>` : ''}
    ${g.type === 'manual' && !g.doneAt ? `<form data-form="goalAdd" data-id="${g.id}" class="goal-add"><input class="input" name="v" type="number" step="any" inputmode="decimal" value="1" required aria-label="Quantité"><span class="muted">${esc(g.unit)}</span><button class="btn primary">＋ Ajouter</button></form>
      ${(g.log || []).length ? `<p class="muted small" style="margin-top:8px">Dernier ajout : ${goalNum(g.log[g.log.length - 1].v)} le ${fmtD(g.log[g.log.length - 1].d)} · <button type="button" class="link" data-act="goalUndo" data-id="${g.id}">Annuler</button></p>` : ''}` : ''}
    ${linked.length ? `<span class="label section">Quêtes liées</span><div class="q-top" style="margin-top:8px">${linked.map(h => `<span class="chip">${esc(h.icon)} ${esc(h.name)}</span>`).join('')}</div>` : ''}
    <div class="actions"><button class="btn" data-act="goalEdit" data-id="${g.id}">✏️ Modifier</button><button class="btn primary" data-act="close">Fermer</button></div>`);
}

function goalNewSheet() {
  openSheet(`
    <h2>Nouvel objectif</h2>
    <p class="muted small" style="margin-top:4px">Pars d'un modèle ou crée le tien.</p>
    <div class="btn-col" style="margin-top:14px">
      ${GOAL_TPL.map(([icon, name, , , , , hint], i) => `<button class="btn tpl" data-act="goalForm" data-id="tpl${i}"><span>${icon} ${name}</span><span class="muted small">${hint}</span></button>`).join('')}
      <button class="btn tpl" data-act="goalForm" data-id="quests"><span>🔗 Objectif relié à des quêtes</span><span class="muted small">Compte chaque quête liée que tu termines.</span></button>
      <button class="btn tpl" data-act="goalForm" data-id="manual"><span>🔢 Objectif avec compteur</span><span class="muted small">Tu fais avancer le compteur toi-même : livres, euros, kilomètres…</span></button>
    </div>
    <div class="actions"><button class="btn" data-act="close">Annuler</button></div>`);
}
function goalForm(key) {
  const edit = state.goals.find(x => x.id === key);
  const tpl = key?.startsWith?.('tpl') ? GOAL_TPL[+key.slice(3)] : null;
  const g = edit || (tpl ? { icon: tpl[0], name: tpl[1], type: tpl[2], target: tpl[3], unit: tpl[4], attr: tpl[5], hids: [], deadline: '' }
    : { icon: '🎯', name: '', type: key, target: key === 'manual' ? 10 : 50, unit: '', attr: 'discipline', hids: [], deadline: '' });
  if (!edit && g.type === 'quests') { // pré-cocher les quêtes du même attribut
    g.hids = state.habits.filter(h => !h.archivedAt && h.attr === g.attr && typeOf(h) !== 'abstain' && typeOf(h) !== 'once').map(h => h.id);
  }
  const quests = state.habits.filter(h => !h.archivedAt && typeOf(h) !== 'abstain');
  openSheet(`
  <form data-form="goal" data-id="${edit ? edit.id : ''}" data-type="${g.type}">
    <h2>${edit ? 'Modifier l\'objectif' : 'Nouvel objectif'}</h2>
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="50" value="${esc(g.name)}" placeholder="Courir un semi-marathon" autocomplete="off"></label>
    <div class="field"><span class="label">Icône</span><div class="choices emoji">${[...new Set([g.icon, ...GOAL_ICONS])].map(e => choice('icon', e, e, e === g.icon)).join('')}</div></div>
    <div class="field"><span class="label">Attribut récompensé</span><div class="choices">${Object.entries(ATTRS).map(([k, a]) => choice('attr', k, `${attrIcon(k)} ${a.label}`, k === g.attr)).join('')}</div></div>
    ${g.type === 'quests' ? `<div class="field"><span class="label">Quêtes qui comptent</span><div class="choices">${quests.map(h => choice('hids', h.id, `${esc(h.icon)} ${esc(h.name)}`, g.hids.includes(h.id), 'checkbox')).join('') || '<span class="muted small">Crée d\'abord une quête.</span>'}</div></div>
      <label class="field"><span class="label">Nombre de quêtes à terminer</span><input class="input" name="target" type="number" min="5" max="5000" required value="${g.target}"></label>`
    : `<div class="grid2"><label class="field"><span class="label">Objectif</span><input class="input" name="target" type="number" min="1" step="any" required value="${g.target}"></label>
      <label class="field"><span class="label">Unité</span><input class="input" name="unit" maxlength="16" required value="${esc(g.unit)}" placeholder="livres"></label></div>`}
    <label class="field"><span class="label">Échéance (facultatif)</span><input class="input" type="date" name="deadline" min="${addDays(today(), 7)}" value="${g.deadline || ''}"></label>
    <div class="actions">
      ${edit ? `<button type="button" class="btn danger" data-act="goalDel" data-id="${edit.id}">${edit.doneAt ? 'Retirer' : 'Abandonner'}</button>` : '<button type="button" class="btn" data-act="goalNew">Retour</button>'}
      <button class="btn primary">Enregistrer</button>
    </div>
  </form>`);
}
// Marque les objectifs atteints (appelé après chaque changement).
function goalCheck() {
  for (const g of state.goals) {
    if (g.archived) continue;
    const tl = goalTimeline(g), hit = tl.find(([, v]) => v >= g.target);
    if (g.doneAt) { if (!hit) delete g.doneAt; else g.doneAt = hit[0]; continue; } // quête décochée : l'objectif redevient en cours
    if (hit) { g.doneAt = hit[0]; toast(`🏆 Objectif atteint : ${g.name} !`, true); }
  }
}
Object.assign(actions, {
  goal: id => goalSheet(id),
  goalNew: () => (state.goals.filter(g => !g.doneAt && !g.archived).length >= GOAL_MAX ? toast(`${GOAL_MAX} objectifs en cours au maximum`) : goalNewSheet()),
  goalForm: key => goalForm(key),
  goalEdit: id => goalForm(id),
  goalDel: id => {
    const g = state.goals.find(x => x.id === id);
    if (!confirm(g.doneAt ? 'Retirer cet objectif de la liste ? L\'XP gagné est conservé.' : 'Abandonner cet objectif ? L\'XP des jalons déjà atteints est conservé.')) return;
    g.archived = today(); closeSheet(); mutate(() => {});
  },
  goalUndo: id => { const g = state.goals.find(x => x.id === id); g.log.pop(); mutate(() => {}); goalSheet(id); },
});
document.addEventListener('submit', e => {
  const form = e.target, kind = form.dataset.form;
  if (kind !== 'goal' && kind !== 'goalAdd') return;
  e.preventDefault();
  const fd = new FormData(form), id = form.dataset.id;
  if (kind === 'goalAdd') {
    const v = +String(fd.get('v')).replace(',', '.');
    if (!Number.isFinite(v) || !v) return toast('Valeur invalide');
    const g = state.goals.find(x => x.id === id);
    mutate(() => { (g.log ||= []).push({ d: today(), v }); goalCheck(); });
    toast(`${g.icon} +${goalNum(v)} ${g.unit}`);
    return goalSheet(id);
  }
  const type = form.dataset.type, data = { name: fd.get('name').trim(), icon: fd.get('icon') || '🎯', attr: fd.get('attr') || 'discipline', target: Math.max(1, +String(fd.get('target')).replace(',', '.') || 1), deadline: fd.get('deadline') || '' };
  if (type === 'quests') { data.hids = fd.getAll('hids'); if (!data.hids.length) return toast('Choisis au moins une quête'); data.target = Math.max(5, Math.round(data.target)); }
  else data.unit = fd.get('unit').trim();
  if (!data.name) return;
  let gid = id;
  mutate(() => {
    if (id) Object.assign(state.goals.find(x => x.id === id), data);
    else { gid = uid(); state.goals.push({ id: gid, type, createdAt: today(), log: [], ...data }); }
    goalCheck();
  });
  goalSheet(gid);
});

const APP_VERSION = 'ascension-v147'; // même nom que le cache de sw.js : les deux changent ensemble
/* ---------- sauvegardes ---------- */
const BACKUP_EVERY = 7; // jours entre deux rappels
const BACKUP_SNOOZE = 3; // « Plus tard » : rappel repoussé de 3 jours
const backupAge = () => (state.lastBackup ? diffDays(today(), state.lastBackup) : null);
const backupLabel = () => { const n = backupAge(); return n == null ? 'jamais' : n === 0 ? 'aujourd\'hui' : n === 1 ? 'hier' : `il y a ${n} jours`; };
function backupDue() {
  if (!state.profile || diffDays(today(), state.profile.startDate) < BACKUP_EVERY) return false; // pas la première semaine
  if (state.backupSnooze && state.backupSnooze > today()) return false;
  const n = backupAge();
  return n == null || n >= BACKUP_EVERY;
}
function backupCard() {
  if (!backupDue()) return '';
  return `<div class="card backup-card">
    <div class="row" style="gap:12px"><span style="font-size:28px">💾</span>
      <div style="flex:1"><b>Pense à ta sauvegarde</b><br><span class="muted small">Dernière sauvegarde : ${backupLabel()}. Tes données ne sont que sur ce téléphone.</span></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn" style="flex:1" data-act="backupLater">Plus tard</button><button class="btn primary" style="flex:2" data-act="backup">Sauvegarder</button></div>
  </div>`;
}
// Fichier de sauvegarde. Le partage Android n'accepte pas tous les types : on tente le JSON, puis du texte (le contenu reste du JSON).
function backupFile(type) {
  const ext = type === 'application/json' ? 'json' : 'txt';
  return new File([JSON.stringify(state, null, 2)], `ascension-sauvegarde-${today()}.${ext}`, { type });
}
function markBackup() { state.lastBackup = today(); delete state.backupSnooze; save(); render(); }
function downloadBackup() {
  const f = backupFile('application/json'), a = document.createElement('a');
  a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  markBackup(); toast('💾 Sauvegarde enregistrée dans Téléchargements');
}
// Un seul appel à navigator.share par toucher : un refus consomme le geste de l'utilisateur, un 2e essai serait bloqué.
// On partage donc d'emblée un .txt (type accepté par Chrome Android, contrairement au .json ; le contenu reste du JSON).
async function shareBackup() {
  let why = 'partage non pris en charge par ce navigateur';
  try {
    const f = backupFile('text/plain');
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [f] }))) {
      await navigator.share({ files: [f], title: 'Sauvegarde Ascension' });
      markBackup(); toast('💾 Sauvegarde envoyée');
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return; // menu de partage fermé : rien n'est fait
    why = e?.name === 'NotAllowedError' ? 'partage refusé par le navigateur' : `erreur ${e?.name || 'inconnue'}`;
  }
  downloadBackup(); // repli : téléchargement classique
  toast(`ℹ️ Envoi impossible (${why}) : le fichier est dans Téléchargements`, true);
}
// Stockage protégé : le navigateur s'engage à ne pas effacer les données pour libérer de la place.
async function protectStorage(ask) {
  try {
    if (!navigator.storage?.persist) return;
    let ok = await navigator.storage.persisted();
    if (!ok && ask) ok = await navigator.storage.persist();
    if (state.persisted !== ok) { state.persisted = ok; save(); if (ui.tab === 'profile') render(); }
  } catch (e) { /* indisponible ici */ }
}
Object.assign(actions, {
  backup: () => shareBackup(),
  backupLater: () => { state.backupSnooze = addDays(today(), BACKUP_SNOOZE); save(); render(); },
  protect: () => protectStorage(true).then(() => toast(state.persisted ? '🛡️ Stockage protégé' : 'Le navigateur n\'a pas accordé la protection pour l\'instant')),
});

/* ---------- événements de saison ----------
   Un événement par mois : un défi à réussir avant la fin du mois, une mini-quête différente chaque jour,
   et une récompense exclusive (objet unique pour l'Arène, trophée daté, XP). Progression recalculée depuis l'historique. */
const EVENT_XP = 150, EVENT_DAILY_XP = 20;
// [id, icône, nom, mois, type de défi, attribut, phrase, [emplacement, objet exclusif, icône], quêtes du jour]
const EVENTS = [
  ['newyear', '🎆', 'Élan du Nouvel An', 1, 'perfect', 'discipline', 'Pars sur de bonnes bases : enchaîne les journées parfaites.', ['cou', 'Médaillon du Premier Jour', '🎆'],
    ['Écris tes 3 objectifs de l\'année', 'Range un tiroir ou une étagère', 'Fais le point sur ton budget du mois', 'Couche-toi avant 23 h', 'Prépare ta journée de demain', 'Fais 20 min de marche', 'Désabonne-toi d\'une appli inutile', 'Bois 2 L d\'eau']],
  ['bonds', '💌', 'Saison des liens', 2, 'attr', 'social', 'Février célèbre ceux qui comptent : gagne de l\'XP en Social.', ['anneau', 'Anneau des Liens', '💌'],
    ['Écris un message sincère à un proche', 'Appelle quelqu\'un que tu n\'as pas eu depuis longtemps', 'Fais un compliment sincère', 'Partage un repas sans téléphone', 'Remercie quelqu\'un pour une aide passée', 'Propose une sortie à un ami', 'Envoie une photo souvenir à un proche', 'Rends un petit service']],
  ['spring', '🌱', 'Éveil du printemps', 3, 'quests', 'corps', 'La nature se réveille, toi aussi : termine un maximum de quêtes.', ['pieds', 'Bottes de la Sève', '🌱'],
    ['Passe 20 min dehors', 'Fais un grand ménage d\'une pièce', 'Mange un légume de saison', 'Ouvre grand les fenêtres 10 min', 'Fais 30 min d\'activité physique', 'Plante ou arrose une plante', 'Trie tes vêtements', 'Marche jusqu\'à un parc']],
  ['eggs', '🥚', 'Chasse aux œufs', 4, 'quiz', 'savoir', 'Chaque quiz du jour terminé est un œuf trouvé.', ['tete', 'Couronne de Coquille', '🥚'],
    ['Apprends un mot dans une nouvelle langue', 'Lis un article sur un sujet inconnu', 'Regarde un documentaire', 'Note une chose apprise aujourd\'hui', 'Découvre un pays sur une carte', 'Lis 15 pages', 'Écoute un podcast instructif', 'Explique quelque chose à quelqu\'un']],
  ['bloom', '🌸', 'Floraison', 5, 'mood', 'esprit', 'Prends soin de toi : note ton humeur et ton énergie chaque jour.', ['dos', 'Cape des Pétales', '🌸'],
    ['Médite 10 min', 'Écris 3 choses positives de ta journée', 'Fais une pause sans écran de 30 min', 'Respire profondément 5 min', 'Prends un bain ou une longue douche', 'Écoute un album en entier', 'Couche-toi 30 min plus tôt', 'Fais une activité créative']],
  ['solstice', '☀️', 'Solstice d\'été', 6, 'attr', 'corps', 'Les jours sont les plus longs : bouge et gagne de l\'XP en Corps.', ['torse', 'Cuirasse du Solstice', '☀️'],
    ['Fais une séance de sport en plein air', 'Fais 8 000 pas', 'Étire-toi 15 min', 'Va au travail à pied ou à vélo', 'Fais 50 squats', 'Nage ou marche au bord de l\'eau', 'Danse sur 3 chansons', 'Monte les escaliers toute la journée']],
  ['voyage', '🏖️', 'Grand voyage d\'été', 7, 'streak', 'esprit', 'Même en vacances, garde le cap : atteins une série de 14 jours.', ['jambes', 'Jambières du Voyageur', '🏖️'],
    ['Découvre un lieu près de chez toi', 'Lis dehors 20 min', 'Prépare une recette d\'un autre pays', 'Fais une sieste de 20 min', 'Prends une photo d\'un beau paysage', 'Écris une carte postale', 'Fais une balade au coucher du soleil', 'Essaie une activité nouvelle']],
  ['stars', '🌠', 'Nuit des étoiles', 8, 'focus', 'esprit', 'Les Perséides filent : termine des blocs de concentration.', ['main2', 'Égide Étoilée', '🌠'],
    ['Observe le ciel 10 min le soir', 'Range ton espace de travail', 'Éteins tous les écrans à 22 h', 'Fais un bloc de concentration', 'Écris une idée de projet', 'Lis un chapitre d\'un livre', 'Fais une liste de tes envies', 'Apprends le nom d\'une constellation']],
  ['school', '🎒', 'Rentrée des héros', 9, 'attr', 'savoir', 'C\'est la rentrée : gagne de l\'XP en Savoir.', ['arme', 'Plume-Lame de la Rentrée', '🎒'],
    ['Organise ta semaine dans un agenda', 'Commence un cours en ligne', 'Lis 20 pages', 'Révise 15 min un sujet de ton choix', 'Range tes papiers', 'Apprends 10 mots nouveaux', 'Fais une fiche sur un sujet appris', 'Fixe un objectif pour le trimestre']],
  ['pumpkin', '🎃', 'Nuit des citrouilles', 10, 'perfect', 'discipline', 'Les monstres rôdent : seules les journées parfaites les tiennent à distance.', ['tete', 'Heaume-Citrouille', '🎃'],
    ['Affronte une petite peur ou une tâche repoussée', 'Prends une douche froide', 'Fais la tâche que tu évites depuis une semaine', 'Couche-toi sans écran', 'Range un endroit « effrayant » (cave, placard…)', 'Dis non à une tentation', 'Fais 30 min de sport intense', 'Écris ce qui te freine et une solution']],
  ['harvest', '🍂', 'Récolte d\'automne', 11, 'quests', 'discipline', 'Récolte les fruits de tes efforts : termine un maximum de quêtes.', ['mains', 'Gantelets de la Récolte', '🍂'],
    ['Cuisine un plat maison de saison', 'Écris 3 gratitudes', 'Fais une marche dans les feuilles', 'Prépare tes repas du lendemain', 'Fais le point sur tes objectifs', 'Donne quelque chose dont tu n\'as plus besoin', 'Couche-toi avant 23 h', 'Bois une boisson chaude sans sucre']],
  ['winter', '🎄', 'Fêtes de l\'hiver', 12, 'quests', 'social', 'La saison des fêtes : termine un maximum de quêtes avant la fin de l\'année.', ['epaules', 'Mantelet des Neiges', '🎄'],
    ['Fais un geste généreux', 'Écris une carte de vœux', 'Range et décore un coin de chez toi', 'Appelle un proche éloigné', 'Fais une balade dans le froid', 'Prépare une boisson chaude pour quelqu\'un', 'Fais le bilan de ton année', 'Offre ton aide à quelqu\'un']],
];
const EVENT_TYPES = {
  perfect: (n, a) => `Réussir ${n} journée${n > 1 ? 's' : ''} parfaite${n > 1 ? 's' : ''}`,
  quests: n => `Terminer ${n} quêtes`,
  attr: (n, a) => `Gagner ${n} XP en ${ATTRS[a].label}`,
  quiz: n => `Terminer ${n} quiz du jour`,
  mood: n => `Noter ton humeur ${n} jours`,
  focus: n => `Terminer ${n} blocs de concentration`,
  streak: n => `Atteindre une série de ${n} jours`,
};
const eventOf = id => EVENTS.find(e => e[0] === id);
function eventWindow(k = today()) {
  const y = +k.slice(0, 4), m = +k.slice(5, 7), ev = EVENTS.find(e => e[3] === m);
  const start = `${y}-${pad(m)}-01`, end = dkey(new Date(y, m, 0));
  return { ev, key: `${y}-${ev[0]}`, start, end, year: y };
}
// Objectif fixé à la première apparition de l'événement, proportionnel aux jours restants (arrivée en cours de mois).
function ensureEvent(k = today()) {
  if (!state.profile) return null;
  const w = eventWindow(k), [, , , , type, attr] = w.ev, ev = (state.events ||= {});
  if (!ev[w.key]) {
    const from = state.profile.startDate > w.start ? state.profile.startDate : w.start;
    const days = diffDays(w.end, from) + 1, share = days / (diffDays(w.end, w.start) + 1);
    const active = state.habits.filter(h => !h.archivedAt && typeOf(h) !== 'abstain' && typeOf(h) !== 'once');
    let planned = 0, pot = 0;
    for (let i = 0; i < days; i++) { const d = addDays(from, i); for (const h of active) if (typeOf(h) === 'weekly' ? i % 7 === 0 : dueOn(h, d)) { const n = typeOf(h) === 'weekly' ? h.perWeek : 1; planned += n; if (h.attr === attr) pot += n * h.xp; } }
    const T = {
      perfect: Math.max(1, Math.round(days * 0.4)), quests: Math.max(3, Math.round(planned * 0.6)), attr: Math.max(20, Math.round((pot * 0.5 + days * EVENT_DAILY_XP * 0.5) / 10) * 10),
      quiz: Math.max(1, Math.round(days * 0.5)), mood: Math.max(1, Math.round(days * 0.65)), focus: Math.max(1, Math.round(10 * share)), streak: Math.max(3, Math.min(14, days - 1)),
    };
    ev[w.key] = { id: w.ev[0], from, target: T[type] };
  }
  return { ...w, inst: ev[w.key] };
}
// Progression jour par jour : [[date, cumul]] ; pour la série, le cumul est la série atteinte ce jour-là.
function eventTimeline(key) {
  const inst = state.events[key], ev = eventOf(inst.id), [, , , , type, attr] = ev, y = +key.slice(0, 4);
  const end = dkey(new Date(y, ev[3], 0)), out = [], t = today();
  let c = 0;
  for (let k = inst.from; k <= end && k <= t; k = addDays(k, 1)) {
    const day = Object.values(state.log[k] || {}).filter(e => e.s === 'done');
    if (type === 'perfect') c += isPerfect(k) ? 1 : 0;
    else if (type === 'quests') c += day.filter(e => !e.quiz && !e.focus).length;
    else if (type === 'attr') c += day.filter(e => e.attr === attr).reduce((a, e) => a + e.xp, 0);
    else if (type === 'quiz') c += state.quiz[k] && state.quiz[k].ans.length >= state.quiz[k].ids.length ? 1 : 0;
    else if (type === 'mood') c += state.mood[k]?.m && state.mood[k]?.e ? 1 : 0;
    else if (type === 'focus') c += day.filter(e => e.focus).length;
    else if (type === 'streak') c = Math.max(c, globalStreak(k));
    out.push([k, c]);
  }
  return out;
}
const eventProgress = key => { const tl = eventTimeline(key); return tl.length ? tl[tl.length - 1][1] : 0; };
const eventWonAt = key => eventTimeline(key).find(([, v]) => v >= state.events[key].target)?.[0] || null;
const eventQuest = (evId, k) => { const qs = eventOf(evId)[8]; return qs[Math.floor(seeded('evq' + k)() * qs.length)]; };

function eventCard(s) {
  const w = ensureEvent(); if (!w) return '';
  const [id, icon, name, , type, attr, phrase, [, item, itemIcon]] = w.ev, inst = w.inst, t = today();
  const prog = eventProgress(w.key), won = eventWonAt(w.key), left = diffDays(w.end, t), qid = 'ev:' + id, qDone = entry(t, qid)?.s === 'done';
  return `<div class="card event-card ev-${id}">
    <div class="row between"><span class="label">${icon} Événement de saison</span><span class="chip">${left ? `encore ${left} j` : 'dernier jour'}</span></div>
    <b class="event-name">${name}</b>
    <p class="muted small" style="margin:2px 0 8px">${phrase}</p>
    <div class="row between small"><span>${EVENT_TYPES[type](inst.target, attr)}</span><b>${Math.min(prog, inst.target)} / ${inst.target}</b></div>
    <div class="bar" style="margin-top:6px"><i style="width:${Math.min(1, prog / inst.target) * 100}%"></i></div>
    <p class="small" style="margin-top:8px">${won ? `🏆 Défi réussi ! <b>${itemIcon} ${item}</b> t'attend dans l'Arène, avec +${EVENT_XP} XP.` : `Récompense : <b>${itemIcon} ${item}</b> (objet unique de l'Arène), trophée ${name} ${w.year} et +${EVENT_XP} XP.`}</p>
    <button class="event-quest ${qDone ? 'done' : ''}" data-act="evQuest" data-id="${id}"><span class="check">${qDone ? '✓' : ''}</span><span class="t">${esc(eventQuest(id, t))}<br><span class="muted small">Quête du jour de l'événement · +${EVENT_DAILY_XP} XP ${ATTRS[attr].label}</span></span></button>
  </div>`;
}
// Trophées des événements réussis (affichés dans le profil).
const eventTrophies = () => Object.keys(state.events || {}).filter(eventWonAt).sort().map(key => { const ev = eventOf(state.events[key].id); return [key, ev[1], ev[2], key.slice(0, 4)]; });
// Remise de l'objet exclusif dans l'Arène, une seule fois par événement réussi.
function eventCheck() {
  if (!state.profile || !window.makeLoot) return;
  ensureEvent();
  for (const key of Object.keys(state.events || {})) {
    const inst = state.events[key];
    if (inst.given || !eventWonAt(key)) continue;
    const ev = eventOf(inst.id), [slot, name] = ev[7], L = compute().level;
    const it = makeLoot(L, seeded('event' + key), true, true);
    const base = makeItem(slot, it.tier, L);
    Object.assign(it, { slot, name: `${name} ${key.slice(0, 4)}`, atk: Math.round(base.atk * 1.15), hp: Math.round(base.hp * 1.15), event: key });
    delete it.comp;
    state.game.loot.unshift(it); inst.given = today(); save();
    setTimeout(() => toast(`${ev[1]} Événement réussi : ${it.name} rejoint ton butin dans l'Arène (+${EVENT_XP} XP)`, true));
  }
}
Object.assign(actions, {
  evQuest: id => {
    const t = today(), qid = 'ev:' + id, ev = eventOf(id);
    mutate(() => {
      if (entry(t, qid)?.s === 'done') setEntry(t, qid, null);
      else { const e = { s: 'done', xp: withTitle(EVENT_DAILY_XP, t), attr: ev[5], t: Date.now() }; setEntry(t, qid, e); gainToast(e, `${ev[1]} ${ev[2]}`); }
    });
  },
});

// Si l'app reste ouverte après minuit, on bascule sur le nouveau jour.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today() !== lastDay) { lastDay = today(); ui.date = lastDay; render(); }
});

// Mode hors-ligne. Dans un cadre isolé (aperçu), le simple accès à serviceWorker lève une erreur : on l'ignore.
// Mises à jour automatiques : à chaque ouverture (et au retour dans l'app), on demande au navigateur de vérifier sw.js.
// Une nouvelle version s'installe en arrière-plan puis prend la main : on recharge tout de suite si rien n'est en cours,
// sinon au prochain passage en arrière-plan, pour ne jamais couper une saisie.
try {
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    const hadController = !!navigator.serviceWorker.controller;
    let pending = false;
    const apply = () => { if (pending) location.reload(); };
    navigator.serviceWorker.register('sw.js').then(reg => {
      reg.update().catch(() => {});
      document.addEventListener('visibilitychange', () => { if (document.hidden) apply(); else reg.update().catch(() => {}); });
    }).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || pending) return; // première installation : rien à recharger
      pending = true;
      const busy = !$('sheet').hidden || state.timer || state.active || document.activeElement?.matches('input, textarea, select');
      if (!busy) location.reload();
      else toast('✨ Nouvelle version prête : elle s\'appliquera à la prochaine ouverture', true);
    });
  }
} catch (e) { /* indisponible ici */ }

// Démarrage une fois tous les scripts chargés (game.js compris).
// Écran d'ouverture : un orbe lumineux à toucher, puis l'écran des quêtes se révèle. Une fois par ouverture de l'app.
function showSplash() {
  if (!state.profile || document.getElementById('splash') || window.__noSplash) return; // __noSplash : tests automatiques
  const s = compute(), day = diffDays(today(), state.profile.startDate) + 1;
  const el = document.createElement('div');
  el.id = 'splash';
  el.innerHTML = `
    <div class="sp-top"><span class="label">Jour ${day}${day <= PROGRAM_DAYS ? ` / ${PROGRAM_DAYS}` : ''}</span><b>Ascension</b></div>
    <button class="orb" aria-label="Entrer dans l'app">
      <span class="orb-ring r1"></span><span class="orb-ring r2"></span><span class="orb-core"><span class="orb-lv">${s.level}</span></span>
    </button>
    <p class="sp-hint">Touche l'orbe pour commencer</p>`;
  document.body.append(el);
  const go = () => {
    if (el.classList.contains('out')) return;
    el.classList.add('out');
    try { navigator.vibrate?.(20); } catch (e) { /* indisponible */ }
    setTimeout(() => el.remove(), 700);
  };
  el.querySelector('.orb').addEventListener('click', go);
  el.querySelector('.orb').focus();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { render(); showSplash(); }); else setTimeout(() => { render(); showSplash(); });
setTimeout(() => { if (state.profile) protectStorage(true); }, 1500); // une app installée l'obtient en général sans question
