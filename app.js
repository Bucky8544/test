'use strict';
/* Ascension — tracker d'habitudes gamifié. Données 100 % locales (localStorage). */

const KEY = 'ascension.v1';
const PERFECT_BONUS = 25;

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
  ['early', '🌅', 'Lève-tôt', 'Une quête avant 8 h', s => s.early >= 1],
  ['balanced', '☯️', 'Équilibre', '100 XP dans chaque attribut', s => Object.keys(ATTRS).every(a => (s.attrs[a] || 0) >= 100)],
  ['master', '🧠', 'Spécialiste', '1 000 XP dans un attribut', s => Object.values(s.attrs).some(v => v >= 1000)],
  ['half', '⛰️', 'Mi-parcours', 'Moitié du programme', s => s.dayNum > s.programDays / 2],
  ['prog', '🏔️', 'Sommet', 'Programme terminé', s => s.dayNum > s.programDays],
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
let ui = { tab: 'today', filter: 'todo', date: today() };

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.habits) && s.log) return s;
  } catch (e) { /* stockage indisponible ou corrompu */ }
  return { v: 1, profile: null, habits: [], log: {}, unlocked: {} };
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
  while (xp >= need) { xp -= need; level++; need = 100 + (level - 1) * 50; }
  return { level, into: xp, need };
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

function globalStreak() {
  let n = 0;
  for (let i = 0, k = today(); i < 730; i++, k = addDays(k, -1)) {
    const any = Object.values(state.log[k] || {}).some(e => e.s === 'done');
    if (any) n++;
    else if (i > 0) break;
  }
  return n;
}

function compute() {
  const s = { xp: 0, attrs: {}, perDay: {}, done: 0, perfect: 0, early: 0 };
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
  Object.assign(s, levelInfo(s.xp));
  s.streak = Math.max(globalStreak(), ...state.habits.map(h => habitStreak(h)));
  s.programDays = state.profile?.programDays || 66;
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
  if (after.level > before.level) levelUp(after.level);
}

function setEntry(k, id, e) {
  if (!e) { if (state.log[k]) { delete state.log[k][id]; if (!Object.keys(state.log[k]).length) delete state.log[k]; } return; }
  (state.log[k] ||= {})[id] = e;
}
const doneEntry = h => ({ s: 'done', xp: h.xp, attr: h.attr, t: Date.now(), ...(h.target ? { n: h.target } : {}) });

function toggle(id) {
  const h = habit(id), k = ui.date;
  mutate(() => {
    if (entry(k, id)?.s === 'done') setEntry(k, id, null);
    else { setEntry(k, id, doneEntry(h)); toast(`+${h.xp} XP · ${ATTRS[h.attr].label}`); }
  });
}
function increment(id) {
  const h = habit(id), k = ui.date;
  const n = Math.min(h.target, (entry(k, id)?.n || 0) + stepOf(h));
  mutate(() => {
    if (n >= h.target) { setEntry(k, id, doneEntry(h)); toast(`+${h.xp} XP · ${ATTRS[h.attr].label}`); }
    else setEntry(k, id, { s: 'prog', n });
  });
}
const stepOf = h => (h.target <= 12 ? 1 : h.target <= 60 ? 5 : 10);

/* ---------- rendu ---------- */
const $ = id => document.getElementById(id);

function render() {
  if (!state.profile) { $('view').innerHTML = ''; $('nav').innerHTML = ''; return onboarding(); }
  const s = compute();
  $('view').innerHTML = { today: viewToday, stats: viewStats, ach: viewAch, profile: viewProfile }[ui.tab](s);
  $('nav').innerHTML = `<div class="inner">${[['today', '⚔️', 'Quêtes'], ['stats', '📈', 'Progression'], ['ach', '🏆', 'Succès'], ['profile', '⚙️', 'Profil']]
    .map(([t, e, l]) => `<button data-act="tab" data-id="${t}" class="${ui.tab === t ? 'on' : ''}"><span>${e}</span>${l}</button>`).join('')}</div>`;
}

function viewToday(s) {
  const k = ui.date, p = state.profile, isToday = k === today();
  const dayNum = diffDays(k, p.startDate) + 1;
  const due = dueList(k);
  const groups = { todo: [], done: [], skip: [] };
  for (const h of due) { const st = entry(k, h.id)?.s; groups[st === 'done' ? 'done' : st === 'skip' ? 'skip' : 'todo'].push(h); }
  const list = groups[ui.filter];
  const dateLabel = parse(k).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  const msg = !due.length ? 'Aucune quête prévue ce jour.' : !groups.todo.length ? 'Tout est bouclé. Bien joué !' : groups.done.length ? 'Tu assures, continue !' : 'Une quête à la fois.';
  const empty = { todo: ['🎉', due.length ? 'Plus rien à faire ici.' : 'Ajoute ta première quête avec le bouton +.'], done: ['🗡️', 'Aucune quête terminée pour l\'instant.'], skip: ['⏭️', 'Aucune quête ignorée.'] }[ui.filter];

  return `
  <div class="hud">
    <span class="chip lvl">NIV. ${s.level}</span>
    <span class="chip">🔥 ${globalStreak()}</span>
    <span class="chip xp">⚡ ${s.xp.toLocaleString('fr-FR')} XP</span>
  </div>
  <div class="day-head">
    <div>
      <h1 class="day-title">${dayNum > p.programDays ? `Jour ${dayNum}` : `Jour ${dayNum} <small>/ ${p.programDays}</small>`}</h1>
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
  <div class="tabs">
    ${[['todo', 'À faire'], ['done', 'Terminé'], ['skip', 'Ignoré']].map(([f, l]) => `<button class="tab ${ui.filter === f ? 'on' : ''}" data-act="filter" data-id="${f}">${l}<b>${groups[f].length}</b></button>`).join('')}
    <button class="icon-btn" data-act="new" aria-label="Nouvelle quête">+</button>
  </div>
  ${list.length ? list.map(h => questCard(h, k)).join('') : `<div class="empty"><span class="e">${empty[0]}</span>${empty[1]}</div>`}`;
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
  const p = state.profile, t = today();
  // XP sur 14 jours
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const max = Math.max(50, ...days.map(k => s.perDay[k] || 0));
  const week = days.slice(7).reduce((a, k) => a + (s.perDay[k] || 0), 0);
  const prev = days.slice(0, 7).reduce((a, k) => a + (s.perDay[k] || 0), 0);
  // saison = mois en cours
  const month = t.slice(0, 7);
  const seasonXp = Object.entries(s.perDay).reduce((a, [k, v]) => a + (k.startsWith(month) ? v : 0), 0);
  const ri = RANKS.findLastIndex(r => seasonXp >= r[1]);
  const rank = RANKS[ri], next = RANKS[ri + 1];
  const endOfMonth = new Date(parse(t).getFullYear(), parse(t).getMonth() + 1, 0).getDate() - parse(t).getDate();
  // carte du programme
  const cells = Array.from({ length: p.programDays }, (_, i) => {
    const k = addDays(p.startDate, i);
    if (k > t) return '<i class="fut"></i>';
    const due = dueList(k).filter(h => entry(k, h.id)?.s !== 'skip');
    const ratio = due.length ? due.filter(h => entry(k, h.id)?.s === 'done').length / due.length : 0;
    const bg = ratio ? `background:color-mix(in srgb, var(--accent) ${Math.round(25 + ratio * 75)}%, var(--surface2))` : '';
    return `<i class="${k === t ? 'now' : ''}" style="${bg}" title="Jour ${i + 1}"></i>`;
  }).join('');
  const doneDays = Math.min(Math.max(s.dayNum, 1), p.programDays);

  return `
  <h1 class="page-title">Progression</h1>
  <div class="card level-card">
    <div class="level-badge"><div><b>${s.level}</b><span>NIVEAU</span></div></div>
    <div style="flex:1">
      <div class="big">${s.xp.toLocaleString('fr-FR')}</div>
      <div class="muted small" style="margin:4px 0 10px">XP gagnés · encore ${s.need - s.into} XP pour le niv. ${s.level + 1}</div>
      <div class="bar"><i style="width:${(s.into / s.need) * 100}%"></i></div>
    </div>
  </div>
  <div class="grid2" style="margin-top:14px">
    <div class="card"><span class="label">Quêtes terminées</span><div class="big">${s.done}</div></div>
    <div class="card"><span class="label">Journées parfaites</span><div class="big">${s.perfect}</div></div>
  </div>
  <div class="card">
    <span class="label">Attributs</span>
    ${radar(s.attrs)}
    ${Object.entries(ATTRS).map(([id, a]) => `<div class="stat-row" style="--c:${a.color}"><span>${a.icon}</span><span class="name">${a.label}</span><span class="n">${s.attrs[id] || 0}</span></div>`).join('')}
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">XP / jour · 14 jours</span>
      <span class="chip ${week >= prev ? 'xp' : ''}">${week >= prev ? '▲' : '▼'} ${week} XP cette semaine</span></div>
    <div class="bars">${days.map(k => `<div class="${k === t ? 'today' : ''}"><i class="${s.perDay[k] ? 'has' : ''}" style="height:${((s.perDay[k] || 0) / max) * 100}%"></i>${parse(k).getDate()}</div>`).join('')}</div>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Saison · ${esc(parse(t).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }))}</span><span class="chip">${endOfMonth} j restants</span></div>
    <div class="rank"><span class="medal">${rank[2]}</span>
      <div style="flex:1"><b style="display:block;font-size:22px;font-weight:900">${rank[0]}</b>
        <div class="muted small" style="margin:2px 0 8px">${seasonXp} XP cette saison${next ? ` · ${next[1] - seasonXp} XP avant ${next[0]}` : ' · rang maximal'}</div>
        <div class="bar"><i style="width:${next ? ((seasonXp - rank[1]) / (next[1] - rank[1])) * 100 : 100}%"></i></div></div>
    </div>
  </div>
  <div class="card">
    <div class="row between" style="margin-bottom:12px"><span class="label">Programme · ${p.programDays} jours</span><span class="chip">Jour ${doneDays} / ${p.programDays}</span></div>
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
  <h1 class="page-title">Succès</h1>
  <p class="muted" style="margin-top:6px">Tu as débloqué <b style="color:var(--text)">${n} / ${ACHIEVEMENTS.length}</b> succès</p>
  <div class="bar" style="margin-top:12px"><i style="width:${(n / ACHIEVEMENTS.length) * 100}%"></i></div>
  <div class="ach-grid">${ACHIEVEMENTS.map(([id, e, name, desc]) => `<div class="ach ${state.unlocked[id] ? '' : 'locked'}"><span class="e">${e}</span><b>${name}</b><span class="d">${desc}</span></div>`).join('')}</div>`;
}

function viewProfile(s) {
  const p = state.profile, active = state.habits.filter(h => !h.archivedAt);
  return `
  <h1 class="page-title">Profil</h1>
  <div class="card">
    <span class="label">Joueur</span>
    <div class="row"><div class="level-badge" style="width:56px;height:56px;border-radius:16px"><div><b style="font-size:24px">${s.level}</b></div></div>
      <div><div style="font-size:20px;font-weight:900">${esc(p.name)}</div><div class="muted small">Depuis le ${esc(parse(p.startDate).toLocaleDateString('fr-FR'))} · ${s.xp.toLocaleString('fr-FR')} XP</div></div></div>
    <label class="field"><span class="label">Pseudo</span><input class="input" data-change="name" value="${esc(p.name)}" maxlength="24"></label>
    <label class="field"><span class="label">Durée du programme (jours)</span><input class="input" data-change="programDays" type="number" min="7" max="365" value="${p.programDays}"></label>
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
    <div class="field"><span class="label">Durée du programme</span>
      <div class="choices">${[30, 66, 90].map(n => choice('programDays', n, `${n} jours`, n === 66)).join('')}</div></div>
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
  toggle, inc: increment,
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
    state = load(); ui = { tab: 'today', filter: 'todo', date: today() }; render();
  },
};

document.addEventListener('click', e => {
  if (e.target.id === 'overlay' || e.target.closest('#overlay')) { $('overlay').hidden = true; return; }
  if (e.target.id === 'sheet' && state.profile) return closeSheet();
  const el = e.target.closest('[data-act]');
  if (el) actions[el.dataset.act]?.(el.dataset.id);
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, fd = new FormData(form);
  if (form.dataset.form === 'onboard') {
    const t = today();
    state.profile = { name: fd.get('name').trim() || 'Héros', startDate: t, programDays: +fd.get('programDays') };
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
  if (el.dataset.change === 'programDays') { state.profile.programDays = Math.min(365, Math.max(7, Math.floor(+el.value) || 66)); save(); render(); }
  if (el.id === 'file' && el.files[0]) {
    el.files[0].text().then(txt => {
      const s = JSON.parse(txt);
      if (!s || !s.profile || !Array.isArray(s.habits) || typeof s.log !== 'object') throw new Error('format');
      if (!confirm('Remplacer les données actuelles par cette sauvegarde ?')) return;
      state = { unlocked: {}, ...s }; ui.date = today(); save(); render(); toast('Sauvegarde importée');
    }).catch(() => toast('⚠️ Fichier de sauvegarde invalide'));
  }
});

// Si l'app reste ouverte après minuit, on bascule sur le nouveau jour.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && today() !== lastDay) { lastDay = today(); ui.date = lastDay; render(); }
});

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

render();
