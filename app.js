'use strict';
/* Ascension — tracker d'habitudes gamifié. Données 100 % locales (localStorage). */

const KEY = 'ascension.v1';
const PERFECT_BONUS = 25;
const PROGRAM_DAYS = 365;
const LEVEL_COST_CAP = 600; // coût max d'un niveau : au-delà, les niveaux s'enchaînent à rythme constant, sans limite
const CATCHUP_XP = 10, CATCHUP_PENALTY = 20, MAX_CATCHUP = 3;
const BONUS_XP = 30, BONUS_CHANCE = 0.35;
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
  '🧘': ['meditation', 18], '💪': ['muscu', 22], '🎯': ['objectif', 16], '🥗': ['repas', 20],
};
const RANKS = [['Bronze', 0, '🥉'], ['Argent', 300, '🥈'], ['Or', 800, '🥇'], ['Platine', 1600, '💠'], ['Diamant', 2800, '💎'], ['Légende', 4500, '👑']];
// Quêtes de rattrapage, par attribut de la quête ratée : [icône, nom]
const CATCHUP = {
  corps: [['🏃', '15 min de sport en plus'], ['💪', '30 squats'], ['🏃', 'Marche rapide de 20 min']],
  esprit: [['🧘', '5 min de respiration'], ['✍️', 'Écrire 5 lignes sur ta journée'], ['🧘', 'Méditation de 10 min en plus']],
  discipline: [['🧹', 'Ranger pendant 10 min'], ['🚿', 'Finir ta douche à l\'eau froide'], ['🎯', 'Préparer ta journée de demain']],
  savoir: [['📚', 'Lire 10 pages en plus'], ['🌍', 'Apprendre 5 mots nouveaux'], ['📚', 'Lire un article de fond']],
  social: [['🤝', 'Écrire à un proche'], ['🤝', 'Remercier quelqu\'un'], ['🤝', 'Appeler un ami 5 min']],
};
// Quêtes bonus aléatoires : [icône, nom, attribut]
const BONUS = [
  ['💪', '50 pompes dans la journée', 'corps'], ['🏃', 'Marche de 30 min sans téléphone', 'esprit'], ['📚', 'Lire 15 pages de plus', 'savoir'],
  ['🤝', 'Appeler un proche', 'social'], ['🧹', 'Ranger une pièce à fond', 'discipline'], ['🥗', 'Aucun sucre ajouté aujourd\'hui', 'discipline'],
  ['🌍', 'Apprendre 10 mots d\'une langue', 'savoir'], ['✍️', 'Écrire 3 gratitudes', 'esprit'], ['🧘', '15 min d\'étirements', 'corps'],
  ['🎯', '1 h de travail sans distraction', 'discipline'], ['🥗', 'Cuisiner un repas maison', 'corps'], ['🤝', 'Faire un compliment sincère', 'social'],
  ['🏃', '10 000 pas dans la journée', 'corps'], ['💪', '100 squats répartis dans la journée', 'corps'], ['🏃', 'Prendre les escaliers toute la journée', 'corps'],
  ['💪', '3 min de gainage au total', 'corps'], ['💧', 'Boire 3 L d\'eau', 'corps'], ['🛏️', 'Au lit avant 22 h 30', 'corps'],
  ['🧘', '10 min de méditation en plus', 'esprit'], ['🧘', '20 min dehors sans écouteurs', 'esprit'], ['✍️', 'Écrire une page de journal', 'esprit'],
  ['📵', 'Une soirée sans réseaux sociaux', 'esprit'], ['✍️', 'Noter 3 choses réussies aujourd\'hui', 'esprit'], ['🧘', '5 min de respiration au réveil', 'esprit'],
  ['🚿', 'Douche froide de 2 min', 'discipline'], ['📵', 'Pas de téléphone la première heure', 'discipline'], ['🧹', 'Vider et trier ta boîte mail', 'discipline'],
  ['🎯', 'Finir une tâche repoussée depuis longtemps', 'discipline'], ['⏰', 'Préparer tes affaires pour demain', 'discipline'], ['💰', 'Faire le point sur tes dépenses de la semaine', 'discipline'],
  ['📚', 'Lire 30 min d\'affilée', 'savoir'], ['💻', 'Suivre 20 min d\'un cours en ligne', 'savoir'], ['🌍', 'Regarder une vidéo dans une langue étrangère', 'savoir'],
  ['📚', 'Écouter un podcast instructif', 'savoir'], ['✍️', 'Résumer ce que tu as appris aujourd\'hui', 'savoir'], ['🎸', 'Pratiquer 20 min une compétence créative', 'savoir'],
  ['🤝', 'Envoyer un message à quelqu\'un perdu de vue', 'social'], ['🤝', 'Rendre un service sans qu\'on te le demande', 'social'], ['🤝', 'Proposer une sortie à un ami', 'social'],
  ['🤝', 'Un repas sans téléphone avec quelqu\'un', 'social'], ['🤝', 'Discuter 5 min avec un inconnu ou un voisin', 'social'], ['🤝', 'Dire merci à trois personnes', 'social'],
];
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
let ui = { tab: state.active ? 'train' : 'today', filter: 'todo', sub: 'stats', shop: 'shop', date: today() }; // on rouvre sur la séance en cours

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.habits) && s.log) return normalize(s);
  } catch (e) { /* stockage indisponible ou corrompu */ }
  return normalize({ v: 1, profile: null, habits: [], log: {} });
}
// Complète un état ancien ou importé avec les collections ajoutées depuis.
function normalize(s) {
  s = { unlocked: {}, extras: {}, bosses: {}, rewards: [], purchases: [], bag: [], metrics: [], measures: {}, workouts: [], sessions: [], active: null, restSec: 90, ...s };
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
const dueOn = (h, k) => h.days.includes(parse(k).getDay()) && k >= h.createdAt && (!h.archivedAt || k < h.archivedAt);
const dueList = k => state.habits.filter(h => dueOn(h, k));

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
  return due.length > 0 && due.every(h => entry(k, h.id)?.s === 'done');
}

function habitStreak(h, from = today()) {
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
    const missed = dueList(y).filter(h => !['done', 'skip'].includes(entry(y, h.id)?.s)).slice(0, MAX_CATCHUP);
    for (const h of missed) {
      const pool = CATCHUP[h.attr].filter(q => !list.some(x => x.name === q[1]));
      const q = pool[Math.floor(rnd() * pool.length)];
      if (q) list.push({ id: 'x' + uid(), kind: 'catchup', icon: q[0], name: q[1], attr: h.attr, xp: CATCHUP_XP, pen: CATCHUP_PENALTY, for: h.name });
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
  const s = { xp: 0, attrs: {}, perDay: {}, done: 0, perfect: 0, early: 0, penalty: 0 };
  const t = today();
  for (const [k, day] of Object.entries(state.log)) {
    let dayXp = 0;
    for (const e of Object.values(day)) {
      if (e.s !== 'done') continue;
      dayXp += e.xp;
      s.attrs[e.attr] = (s.attrs[e.attr] || 0) + e.xp;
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
  s.coins = Math.max(0, s.xp - state.purchases.reduce((a, p) => a + p.cost, 0));
  Object.assign(s, levelInfo(s.xp));
  s.cls = classOf(s);
  s.gstreak = globalStreak();
  s.title = titleFor(s.gstreak);
  s.streak = Math.max(s.gstreak, ...state.habits.map(h => habitStreak(h)));
  s.seasonXp = Math.max(0, Object.entries(s.perDay).reduce((a, [k, v]) => a + (k.startsWith(t.slice(0, 7)) ? v : 0), 0));
  s.rank = RANKS.findLastIndex(r => s.seasonXp >= r[1]);
  s.dayNum = state.profile ? diffDays(today(), state.profile.startDate) + 1 : 1;
  return s;
}

/* ---------- actions sur les quêtes ---------- */
function mutate(fn) {
  const before = compute();
  const wasPerfect = isPerfect(ui.date);
  fn();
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
  if (after.level > before.level) levelUp(after.level);
}

function setEntry(k, id, e) {
  if (!e) { if (state.log[k]) { delete state.log[k][id]; if (!Object.keys(state.log[k]).length) delete state.log[k]; } return; }
  (state.log[k] ||= {})[id] = e;
}
const doneEntry = (h, k) => ({ s: 'done', xp: withTitle(h.xp, k), attr: h.attr, t: Date.now(), ...(h.target ? { n: h.target } : {}) });
const gainToast = (e, label) => toast(`+${e.xp} XP · ${label}`);

function toggle(id) {
  const h = habit(id), k = ui.date;
  mutate(() => {
    if (entry(k, id)?.s === 'done') setEntry(k, id, null);
    else { const e = doneEntry(h, k); setEntry(k, id, e); gainToast(e, ATTRS[h.attr].label); }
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
    if (n >= h.target) { const e = doneEntry(h, k); setEntry(k, id, e); gainToast(e, ATTRS[h.attr].label); }
    else setEntry(k, id, { s: 'prog', n });
  });
}
const stepOf = h => (h.target <= 12 ? 1 : h.target <= 60 ? 5 : 10);

/* ---------- rendu ---------- */
const $ = id => document.getElementById(id);

function render() {
  if (!state.profile) { $('view').innerHTML = ''; $('nav').innerHTML = ''; return onboarding(); }
  ensureExtras();
  ensureBoss();
  const s = compute();
  $('view').innerHTML = { today: viewToday, train: viewTrain, shop: viewShop, stats: viewStats, profile: viewProfile }[ui.tab](s);
  $('nav').innerHTML = `<div class="inner">${[['today', '⚔️', 'Quêtes'], ['train', '🏋️', 'Séances'], ['shop', '🛒', 'Boutique'], ['stats', '📈', 'Progrès'], ['profile', '⚙️', 'Profil']]
    .map(([t, e, l]) => `<button data-act="tab" data-id="${t}" class="${ui.tab === t ? 'on' : ''}"><span>${e}</span>${l}</button>`).join('')}</div>`;
  tickRest();
  maybeRecap();
}

function viewToday(s) {
  const k = ui.date, p = state.profile, isToday = k === today();
  const dayNum = diffDays(k, p.startDate) + 1;
  const due = dueList(k);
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
  <div class="hud">
    <span class="chip lvl">NIV. ${s.level}</span>
    <span class="chip">🔥 ${s.gstreak}</span>
    <span class="chip xp">⚡ ${s.xp.toLocaleString('fr-FR')} XP</span>
    <span class="chip">🪙 ${s.coins.toLocaleString('fr-FR')}</span>
    ${s.title ? `<span class="chip title">🎖️ ${s.title[1]} +${s.title[2]} %</span>` : ''}
    ${s.slayer ? '<span class="chip title">💀 Tueur de boss</span>' : ''}
  </div>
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
  ${isToday ? bossCard(s) : ''}
  <div class="tabs">
    ${[['todo', 'À faire'], ['done', 'Terminé'], ['skip', 'Ignoré']].map(([f, l]) => `<button class="tab ${ui.filter === f ? 'on' : ''}" data-act="filter" data-id="${f}">${l}<b>${counts[f]}</b></button>`).join('')}
    <button class="icon-btn" data-act="new" aria-label="Nouvelle quête">+</button>
  </div>
  ${extras.map(x => extraCard(x, k)).join('')}
  ${list.length ? list.map(h => questCard(h, k)).join('') : extras.length ? '' : `<div class="empty"><span class="e">${empty[0]}</span>${empty[1]}</div>`}`;
}

function extraCard(x, k) {
  const done = entry(k, x.id)?.s === 'done', bonus = x.kind === 'bonus', expired = k !== today();
  const art = QUEST_ART[x.icon];
  const sub = done ? 'Terminée' : bonus ? (expired ? 'Expirée' : 'Facultative · disparaît ce soir')
    : expired ? `Non faite · −${x.pen} XP` : `Pour « ${esc(x.for)} » ratée hier · −${x.pen} XP si non faite ce soir`;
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
  const e = entry(k, h.id), a = ATTRS[h.attr], st = habitStreak(h, k);
  const done = e?.s === 'done', skipped = e?.s === 'skip';
  const n = done ? h.target : e?.n || 0;
  const art = QUEST_ART[h.icon];
  return `
  <article class="quest ${done ? 'done' : ''} ${art ? 'art' : ''}" style="--c:${a.color}${art ? `;--img:url(assets/quests/${art[0]}.webp);--y:${art[1]}%` : ''}">
    ${art ? '' : `<div class="q-ico">${esc(h.icon)}</div>`}
    <button class="q-body" data-act="menu" data-id="${h.id}">
      <div class="q-top">
        ${st ? `<span class="chip">🔥 ${st} j</span>` : ''}
        <span class="chip xp">+${h.xp} XP</span>
        <span class="chip attr">${a.label}</span>
      </div>
      <h3>${esc(h.name)}</h3>
      ${h.target ? `<p>${n} / ${h.target} ${esc(h.unit || '')}</p><div class="bar"><i style="width:${(n / h.target) * 100}%"></i></div>` : h.note ? `<p>${esc(h.note)}</p>` : ''}
    </button>
    <div class="q-actions">
      ${skipped ? `<button class="plus" style="padding:0 10px" data-act="unskip" data-id="${h.id}">Reprendre</button>` : `
      <button class="check ${done ? 'on' : ''}" data-act="toggle" data-id="${h.id}" aria-label="${done ? 'Annuler' : 'Terminer'} ${esc(h.name)}">✓</button>
      ${h.target && !done ? `<button class="plus" data-act="inc" data-id="${h.id}">+${stepOf(h)}</button>` : ''}`}
    </div>
  </article>`;
}

function viewStats(s) {
  const tabs = `<h1 class="page-title">Progression</h1>
  <div class="tabs" style="margin-top:12px">${[['stats', 'Stats'], ['measures', 'Avant / après'], ['ach', 'Succès']].map(([f, l]) => `<button class="tab ${ui.sub === f ? 'on' : ''}" data-act="sub" data-id="${f}">${l}</button>`).join('')}</div>`;
  if (ui.sub === 'measures') return tabs + viewMeasures();
  if (ui.sub === 'ach') return tabs + viewAch();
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
  <button class="btn block" style="margin-top:14px" data-act="recap">📋 Bilan de la semaine dernière</button>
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
    ${Object.entries(ATTRS).map(([id, a]) => `<div class="stat-row" style="--c:${a.color}"><span>${a.icon}</span><span class="name">${a.label}</span><span class="n">${s.attrs[id] || 0}</span></div>`).join('')}
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">XP / jour · 14 jours</span>
      <span class="chip ${week >= prev ? 'xp' : ''}">${week >= prev ? '▲' : '▼'} ${week} XP cette semaine</span></div>
    <div class="bars">${days.map(k => `<div class="${k === t ? 'today' : ''}"><i class="${xpOf(k) ? 'has' : ''}" style="height:${(xpOf(k) / max) * 100}%"></i>${parse(k).getDate()}</div>`).join('')}</div>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Saison · ${esc(parse(t).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))}</span><span class="chip">${endOfMonth} j restants</span></div>
    <div class="rank"><span class="medal">${rank[2]}</span>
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
    ${ids.map((a, i) => { const [x, y] = pt(i, R + 18); return `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16">${ATTRS[a].icon}</text>`; }).join('')}
  </svg>`;
}

function viewAch() {
  const n = ACHIEVEMENTS.filter(a => state.unlocked[a[0]]).length;
  return `
  <p class="muted" style="margin-top:14px">Tu as débloqué <b style="color:var(--text)">${n} / ${ACHIEVEMENTS.length}</b> succès</p>
  <div class="bar" style="margin-top:12px"><i style="width:${(n / ACHIEVEMENTS.length) * 100}%"></i></div>
  <div class="ach-grid">${ACHIEVEMENTS.map(([id, e, name, desc]) => `<div class="ach ${state.unlocked[id] ? '' : 'locked'}"><span class="e">${e}</span><b>${name}</b><span class="d">${desc}</span></div>`).join('')}</div>`;
}

function viewProfile(s) {
  const p = state.profile, active = state.habits.filter(h => !h.archivedAt);
  return `
  <h1 class="page-title">Profil</h1>
  <div class="card frame ${frameOf(s)}">
    <div class="row between" style="margin-bottom:12px"><span class="label">Joueur</span><span class="row" style="gap:6px">${s.bossWins ? `<span class="chip title">💀 ×${s.bossWins}</span>` : ''}<span class="chip">${RANKS[s.rank][2]} Cadre ${RANKS[s.rank][0]}</span></span></div>
    <div class="row"><div class="level-badge" style="width:56px;height:56px;border-radius:16px"><div><b style="font-size:24px">${s.level}</b></div></div>
      <div><div style="font-size:20px;font-weight:900">${esc(p.name)}</div><div class="muted small">Depuis le ${esc(parse(p.startDate).toLocaleDateString('fr-FR'))} · ${s.xp.toLocaleString('fr-FR')} XP</div>
        <div class="q-top" style="margin:6px 0 0"><span class="chip">${s.cls.icon} ${s.cls.name}</span>${s.slayer ? '<span class="chip title">💀 Tueur de boss</span>' : ''}${s.title ? `<span class="chip title">🎖️ ${s.title[1]}</span>` : ''}</div></div></div>
    ${s.slayer ? `<p class="muted small" style="margin-top:10px">Titre et cadre gagnés contre ${esc(s.slayer.name)}, gardés jusqu'à la fin du mois suivant.</p>` : ''}
    <label class="field"><span class="label">Pseudo</span><input class="input" data-change="name" value="${esc(p.name)}" maxlength="24"></label>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:8px"><span class="label">Mes quêtes · ${active.length}</span><button class="chip" data-act="new">+ Ajouter</button></div>
    ${active.length ? active.map(h => `<button class="list-item" data-act="edit" data-id="${h.id}"><span style="font-size:22px">${esc(h.icon)}</span><span class="t">${esc(h.name)}<br><span class="muted small">${ATTRS[h.attr].label} · +${h.xp} XP · ${h.days.length === 7 ? 'tous les jours' : DAY_ORDER.filter(d => h.days.includes(d)).map(d => DAYS[d]).join(' ')}</span></span><span class="muted">›</span></button>`).join('') : '<p class="muted small">Aucune quête active.</p>'}
  </div>
  <div class="card">
    <span class="label">Données</span>
    <p class="muted small" style="margin-bottom:12px">Tout est stocké sur cet appareil. Exporte régulièrement une sauvegarde.</p>
    <div class="btn-col">
      <button class="btn" data-act="export">⬇️ Exporter une sauvegarde</button>
      <button class="btn" data-act="import">⬆️ Importer une sauvegarde</button>
      <button class="btn" data-act="restart">🔁 Relancer le programme au jour 1</button>
      <button class="btn danger" data-act="reset">🗑️ Tout effacer</button>
    </div>
    <input type="file" id="file" accept="application/json,.json" hidden>
  </div>`;
}

/* ---------- feuilles modales ---------- */
function openSheet(html) { $('sheet').innerHTML = `<div class="sheet">${html}</div>`; $('sheet').hidden = false; }
function closeSheet() { $('sheet').hidden = true; $('sheet').innerHTML = ''; }

const choice = (name, value, label, checked, type = 'radio') =>
  `<label><input type="${type}" name="${name}" value="${esc(value)}" ${checked ? 'checked' : ''}><span>${label}</span></label>`;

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

function habitForm(id) {
  const h = id ? habit(id) : { name: '', note: '', icon: '⭐', attr: 'discipline', xp: 20, days: [0, 1, 2, 3, 4, 5, 6], target: '', unit: '' };
  const emojis = EMOJIS.includes(h.icon) ? EMOJIS : [h.icon, ...EMOJIS];
  openSheet(`
  <form data-form="habit" data-id="${id || ''}">
    <h2>${id ? 'Modifier la quête' : 'Nouvelle quête'}</h2>
    <label class="field"><span class="label">Nom</span><input class="input" name="name" required maxlength="40" value="${esc(h.name)}" placeholder="Courir 5 km" autocomplete="off"></label>
    <label class="field"><span class="label">Détail (optionnel)</span><input class="input" name="note" maxlength="60" value="${esc(h.note)}" placeholder="16 h · allure tranquille" autocomplete="off"></label>
    <div class="field"><span class="label">Icône</span><div class="choices emoji">${emojis.map(e => choice('icon', e, e, e === h.icon)).join('')}</div></div>
    <div class="field"><span class="label">Attribut renforcé</span><div class="choices">${Object.entries(ATTRS).map(([k, a]) => choice('attr', k, `${a.icon} ${a.label}`, k === h.attr)).join('')}</div></div>
    <div class="field"><span class="label">Difficulté</span><div class="choices">${Object.entries(DIFF).map(([xp, l]) => choice('xp', xp, `${l} · ${xp} XP`, +xp === h.xp)).join('')}</div></div>
    <div class="field"><span class="label">Jours</span><div class="choices">${DAY_ORDER.map(d => choice('days', d, DAYS[d], h.days.includes(d), 'checkbox')).join('')}</div></div>
    <div class="two">
      <label class="field"><span class="label">Objectif chiffré</span><input class="input" name="target" type="number" min="2" max="999" value="${h.target || ''}" placeholder="ex. 20"></label>
      <label class="field"><span class="label">Unité</span><input class="input" name="unit" maxlength="12" value="${esc(h.unit)}" placeholder="pages"></label>
    </div>
    <div class="actions">
      ${id ? '<button type="button" class="btn danger" data-act="delete" data-id="' + id + '">Supprimer</button>' : '<button type="button" class="btn" data-act="close">Annuler</button>'}
      <button class="btn primary">Enregistrer</button>
    </div>
  </form>`);
}

function questMenu(id) {
  const h = habit(id), st = entry(ui.date, id)?.s;
  openSheet(`
    <h2>${esc(h.icon)} ${esc(h.name)}</h2>
    <p class="muted small" style="margin-top:4px">${ATTRS[h.attr].label} · +${h.xp} XP · série de ${habitStreak(h, ui.date)} j</p>
    <div class="btn-col" style="margin-top:18px">
      <button class="btn" data-act="edit" data-id="${id}">✏️ Modifier</button>
      ${st === 'skip' ? `<button class="btn" data-act="unskip" data-id="${id}">↩️ Reprendre la quête</button>` : st === 'done' ? '' : `<button class="btn" data-act="skip" data-id="${id}">⏭️ Ignorer pour ce jour</button>`}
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
  $('overlay').innerHTML = `<div><h2>Niveau supérieur</h2><div class="lv">${level}</div><p>Touche pour continuer</p></div>`;
  $('overlay').hidden = false;
}

/* ---------- événements ---------- */
const actions = {
  tab: id => { ui.tab = id; render(); scrollTo(0, 0); },
  filter: id => { ui.filter = id; render(); },
  day: id => { const k = addDays(ui.date, +id); if (k >= state.profile.startDate && k <= today()) { ui.date = k; render(); } },
  toggle, inc: increment, xtoggle: toggleExtra,
  menu: questMenu,
  new: () => habitForm(),
  edit: habitForm,
  close: closeSheet,
  skip: id => { closeSheet(); mutate(() => setEntry(ui.date, id, { s: 'skip' })); },
  unskip: id => { closeSheet(); mutate(() => setEntry(ui.date, id, null)); },
  delete: id => {
    if (!confirm('Supprimer cette quête ? L\'XP déjà gagné est conservé.')) return;
    const h = habit(id), t = today();
    if (h.createdAt === t && !entry(t, id)) state.habits = state.habits.filter(x => x !== h);
    else h.archivedAt = entry(t, id)?.s === 'done' ? addDays(t, 1) : t;
    closeSheet(); save(); render();
  },
  export: () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.download = `ascension-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  import: () => $('file').click(),
  restart: () => {
    if (!confirm('Relancer le programme au jour 1 ? Ton XP et ton historique sont conservés.')) return;
    state.profile.startDate = today(); ui.date = today(); save(); render();
  },
  reset: () => {
    if (!confirm('Effacer définitivement toutes tes données ?')) return;
    try { localStorage.removeItem(KEY); } catch (e) { /* rien à effacer */ }
    state = load(); ui = { tab: 'today', filter: 'todo', sub: 'stats', shop: 'shop', date: today() }; render();
  },
};

document.addEventListener('click', e => {
  if (e.target.id === 'overlay' || e.target.closest('#overlay')) { $('overlay').hidden = true; return; }
  if (e.target.id === 'sheet' && state.profile) return closeSheet();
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
    const days = fd.getAll('days').map(Number);
    if (!days.length) return toast('Choisis au moins un jour');
    const target = Math.floor(+fd.get('target')) || 0;
    const data = {
      name: fd.get('name').trim(), note: fd.get('note').trim(), icon: fd.get('icon') || '⭐', attr: fd.get('attr'), xp: +fd.get('xp'), days,
      target: target >= 2 ? target : 0, unit: fd.get('unit').trim(),
    };
    if (!data.name) return;
    const id = form.dataset.id;
    if (id) Object.assign(habit(id), data);
    else { state.habits.push({ id: uid(), createdAt: ui.date, ...data }); ui.filter = 'todo'; }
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
      state = normalize(s); ui.date = today(); save(); render(); toast('Sauvegarde importée');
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
  const t = today(), m = t.slice(0, 7), active = state.habits.filter(h => !h.archivedAt);
  if (!state.profile || state.bosses[m] || !active.length) return;
  const end = monthEnd(t), days = [];
  for (let k = t; k <= end; k = addDays(k, 1)) days.push(k);
  const rnd = seeded('boss' + m + state.profile.startDate);
  const occ = h => days.filter(k => h.days.includes(parse(k).getDay())).length;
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
      ${w.top ? `<span class="chip attr" style="--c:${ATTRS[w.top].color}">${ATTRS[w.top].icon} Attribut le plus travaillé : ${ATTRS[w.top].label}</span>` : ''}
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

// Si l'app reste ouverte après minuit, on bascule sur le nouveau jour.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today() !== lastDay) { lastDay = today(); ui.date = lastDay; render(); }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

render();
