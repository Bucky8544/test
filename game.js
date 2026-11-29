'use strict';
/* ================= Arène : mini-jeu idle =================
   Le héros a le niveau du joueur. Les quêtes rapportent l'XP (niveau) et l'or (pièces) ;
   l'or achète l'équipement chez le Forgeron. L'équipe combat seule des vagues de monstres. */

// Emplacements d'équipement : [id, nom, icône, objet de base]
const G_SLOTS = [
  ['tete', 'Tête', '⛑️', 'Casque'], ['cou', 'Cou', '📿', 'Amulette'], ['epaules', 'Épaules', '🧥', 'Épaulières'], ['dos', 'Dos', '🧣', 'Cape'],
  ['torse', 'Torse', '🥋', 'Cuirasse'], ['mains', 'Mains', '🧤', 'Gants'], ['jambes', 'Jambes', '👖', 'Jambières'], ['pieds', 'Pieds', '🥾', 'Bottes'],
  ['anneau', 'Doigt', '💍', 'Anneau'], ['arme', 'Arme', '🗡️', 'Épée'], ['main2', 'Main gauche', '🛡️', 'Bouclier'],
];
// Raretés : [nom, suffixe, couleur, multiplicateur, niveau requis]
const G_TIERS = [
  ['Commun', 'de recrue', '#b8b2a7', 1, 1], ['Inhabituel', 'de soldat', '#46d37a', 1.3, 5], ['Rare', 'de champion', '#4ea8ff', 1.7, 15],
  ['Épique', 'des runes', '#b06bff', 2.2, 30], ['Légendaire', 'du Phénix', '#ff8a1f', 3, 50],
];
// Compagnons débloqués avec le niveau du joueur.
const G_SUPPORTS = window.G_SUPPORTS = [
  { id: 'archer', name: 'Lyra', role: 'Archère', icon: '🏹', lvl: 5, hp: 0.6, atk: 0.9, cd: 1.3, kind: 'ranged', look: { hair: '#e8c170', body: '#3f7d4e', weapon: 'bow' }, desc: 'Tire sur l\'ennemi de tête' },
  { id: 'priest', name: 'Elwen', role: 'Prêtresse', icon: '✨', lvl: 10, hp: 0.7, atk: 0.55, cd: 2.4, kind: 'heal', look: { hair: '#f3efe6', body: '#d9d2c0', weapon: 'staff', orb: '#8ff0c8' }, desc: 'Soigne l\'allié le plus blessé' },
  { id: 'mage', name: 'Kael', role: 'Mage', icon: '🔥', lvl: 20, hp: 0.55, atk: 0.7, cd: 3, kind: 'aoe', look: { hair: '#2b2b33', body: '#7a3cc0', weapon: 'staff', orb: '#ff6a00' }, desc: 'Boule de feu sur tous les ennemis' },
  { id: 'guard', name: 'Brom', role: 'Gardien', icon: '🛡️', lvl: 35, hp: 1.8, atk: 0.5, cd: 1.4, kind: 'tank', look: { hair: '#8a4b2a', body: '#7c8796', weapon: 'shield' }, desc: 'Attire les coups des monstres' },
];
// Zones de 10 vagues : [nom, ciel haut, ciel bas, sol, monstres, boss]
// Arme propre à chaque compagnon : [nom de base, icône, part d'attaque, part de PV]
const G_CWEAPON = { archer: ['Arc', '🏹', 2.2, 0], priest: ['Bâton sacré', '🪄', 1.6, 1.5], mage: ['Grimoire', '📕', 2.4, 0], guard: ['Bouclier-tour', '🛡️', 0.6, 5] };
// Niveau d'un compagnon : il gagne de l'XP à chaque nouveau record de vague (XP = numéro de la vague) ou par entraînement.
// Plafonné à ton niveau : l'XP en trop est gardée et servira dès que tu monteras.
function compLevel(xp, cap = compute().level) {
  let level = 1, need = 40;
  while (xp >= need && level < cap) { xp -= need; level++; need = 40 + level * 25; }
  return { level, into: Math.min(xp, need), need, capped: level >= cap };
}
const COMP_LVL_BONUS = 0.02; // +2 % d'ATQ et de PV par niveau
const G_ZONES = [
  ['Plaines du Départ', '#2b3a55', '#6b4a3a', '#3b4a2a', ['🐀', '🐍', '🐗'], '🐺'],
  ['Forêt Sombre', '#16241e', '#33402a', '#24331f', ['🕷️', '🦇', '🐺'], '🐻'],
  ['Marais Brumeux', '#1d2b2b', '#3c4a3a', '#2c3a2a', ['🐸', '🐊', '🦂'], '🐲'],
  ['Cimetière Oublié', '#15121f', '#3a2f45', '#2a2530', ['💀', '🧟', '👻'], '🧛'],
  ['Pics Gelés', '#1f2f4a', '#5a6f8a', '#cfd8e6', ['🦅', '🐏', '🧌'], '🗿'],
  ['Cœur du Volcan', '#2a0f0a', '#7a2a10', '#3a1a12', ['🦎', '👹', '🔥'], '🐉'],
  ['Abysses', '#071a2a', '#0f3a55', '#0a2333', ['🦑', '🐙', '🦈'], '🐋'],
  ['Citadelle Noire', '#120a1a', '#3a1530', '#1a1020', ['👺', '👾', '🤖'], '😈'],
];
// Sprites illustrés (assets/sprites/<id>.webp). Sans entrée, le personnage reste dessiné par l'app.
const G_SPRITES = new Set(['hero', 'archer', 'priest', 'mage', 'guard', 'z1-rat', 'z1-serpent', 'z1-sanglier', 'z1-boss', 'z2-araignee', 'z2-chauve-souris', 'z2-loup', 'z2-boss', 'z3-grenouille', 'z3-crocodile', 'z3-scorpion', 'z3-boss', 'z4-squelette', 'z4-zombie', 'z4-fantome', 'z4-boss', 'z5-aigle', 'z5-belier', 'z5-troll', 'z5-boss', 'z6-salamandre', 'z6-ogre', 'z6-elementaire', 'z6-boss', 'z7-calmar', 'z7-pieuvre', 'z7-requin', 'z7-boss', 'z8-gobelin', 'z8-diablotin', 'z8-automate', 'z8-boss']);
// Noms de fichier des monstres, dans l'ordre des emojis de chaque zone, puis le boss.
const G_FOE_FILES = [
  ['z1-rat', 'z1-serpent', 'z1-sanglier', 'z1-boss'], ['z2-araignee', 'z2-chauve-souris', 'z2-loup', 'z2-boss'], ['z3-grenouille', 'z3-crocodile', 'z3-scorpion', 'z3-boss'],
  ['z4-squelette', 'z4-zombie', 'z4-fantome', 'z4-boss'], ['z5-aigle', 'z5-belier', 'z5-troll', 'z5-boss'], ['z6-salamandre', 'z6-ogre', 'z6-elementaire', 'z6-boss'],
  ['z7-calmar', 'z7-pieuvre', 'z7-requin', 'z7-boss'], ['z8-gobelin', 'z8-diablotin', 'z8-automate', 'z8-boss'],
];
// Fonds de zone illustrés (assets/arena/z1.webp … z8.webp). Sans entrée, la zone garde son décor dessiné.
const G_BACKS = new Set(['z1', 'z2', 'z3', 'z4', 'z5', 'z6', 'z7', 'z8']);
const G_IMG = {};
function backdrop(zi) {
  const id = 'z' + (zi + 1);
  if (!G_BACKS.has(id)) return null;
  const im = G_IMG['bg-' + id] ||= Object.assign(new Image(), { src: `assets/arena/${id}.webp` });
  return im.complete && im.naturalWidth ? im : null;
}
function sprite(id) {
  if (!id || !G_SPRITES.has(id)) return null;
  const im = G_IMG[id] ||= Object.assign(new Image(), { src: `assets/sprites/${id}.webp` });
  return im.complete && im.naturalWidth ? im : null;
}
// Bonus du jour : une quête terminée aujourd'hui dans un attribut renforce un membre de l'équipe.
// [attribut, cible, stat, bonus, libellé]
const G_BUFFS = [
  ['corps', 'hero', 'atk', 0.10, 'Héros : +10 % d\'attaque'],
  ['esprit', 'priest', 'heal', 0.25, 'Elwen : +25 % de soins'],
  ['social', 'archer', 'atk', 0.15, 'Lyra : +15 % de dégâts'],
  ['savoir', 'mage', 'atk', 0.15, 'Kael : +15 % de dégâts'],
  ['discipline', 'guard', 'hp', 0.15, 'Brom : +15 % de PV'],
];
// Effets spéciaux des objets de butin : [id, nom, icône, valeur min, valeur max (en %), description]
const G_AFFIX = [
  ['crit', 'Critique', '💥', 4, 10, 'chance de coup critique (dégâts ×2)'],
  ['vol', 'Vol de vie', '🩸', 3, 8, 'des dégâts infligés rendus en PV'],
  ['epine', 'Épines', '🌵', 6, 15, 'des dégâts reçus renvoyés à l\'attaquant'],
];
const affixOf = id => G_AFFIX.find(a => a[0] === id);
const G_BOSS_GOLD = 5; // or au premier passage d'un boss : 5 × numéro de vague


/* ---------- talents du héros ----------
   1 point par niveau gagné dans la vraie vie. [id, branche, icône, nom, rangs max, valeur par rang, description ({v} = total)] */
const G_BRANCHES = { atk: ['⚔️', 'Attaque'], def: ['🛡️', 'Défense'], luck: ['🍀', 'Fortune'] };
const G_TALENTS = [
  ['force', 'atk', '💪', 'Force', 5, 3, '+{v} % d\'attaque du héros'],
  ['speed', 'atk', '⚡', 'Célérité', 5, 3, 'Toute l\'équipe attaque {v} % plus vite'],
  ['oeil', 'atk', '🎯', 'Œil vif', 5, 2, '+{v} % de chance de critique pour toute l\'équipe'],
  ['bane', 'atk', '💀', 'Tueur de boss', 3, 8, '+{v} % de dégâts contre les boss'],
  ['vigor', 'def', '❤️', 'Vigueur', 5, 4, '+{v} % de PV pour toute l\'équipe'],
  ['bless', 'def', '✨', 'Bénédiction', 5, 8, '+{v} % de soins'],
  ['bark', 'def', '🌵', 'Peau d\'écorce', 3, 4, 'Le héros renvoie {v} % des dégâts reçus'],
  ['thirst', 'def', '🩸', 'Soif de sang', 3, 3, 'Le héros récupère {v} % des dégâts infligés'],
  ['greed', 'luck', '🪙', 'Avarice', 5, 10, '+{v} % d\'or sur les boss'],
  ['mentor', 'luck', '📖', 'Mentor', 3, 15, '+{v} % d\'XP pour les compagnons'],
  ['flair', 'luck', '🔮', 'Flair', 3, 8, '{v} % de chance d\'une rareté de plus dans les coffres'],
  ['watch', 'luck', '🌙', 'Veilleur', 3, 2, '+{v} h de combat hors ligne (12 h de base)'],
];
const TALENT_ROW2 = 5; // points à placer dans la branche pour débloquer la 2e rangée (talents 3 et 4)
const talentOf = id => G_TALENTS.find(t => t[0] === id);
const tRank = id => state.game?.talents?.[id] || 0;
const tVal = id => tRank(id) * talentOf(id)[5];
const talentPoints = (L = compute().level) => Math.max(0, L - 1);
const talentSpent = () => Object.values(state.game.talents || {}).reduce((a, b) => a + b, 0);
const branchSpent = br => G_TALENTS.filter(t => t[1] === br).reduce((a, t) => a + tRank(t[0]), 0);
const TALENT_RESET = 100; // or


/* ---------- familier ----------
   Il grandit avec ta série globale : la meilleure série atteinte fixe son stade (il ne rapetisse jamais).
   Si la série en cours retombe sous 3 jours, il boude et son bonus est divisé par deux. */
const PET_SPECIES = {
  dragon: ['Dragon', ['🥚', '🦎', '🐲', '🐉'], 'Crache du feu sur tes excuses.'],
  griffon: ['Griffon', ['🥚', '🐣', '🐥', '🦅'], 'Veille sur toi depuis les cimes.'],
  kraken: ['Kraken', ['🥚', '🦐', '🦑', '🐙'], 'Emporte tes mauvaises habitudes au fond des mers.'],
};
// Illustrations disponibles (assets/pets/<espèce>-<stade>.webp). Sans image, le familier reste un emoji.
const PET_ART = new Set(['dragon-0', 'dragon-1', 'dragon-2', 'dragon-3', 'griffon-0', 'griffon-1', 'griffon-2', 'griffon-3', 'kraken-0', 'kraken-1', 'kraken-2', 'kraken-3']);
const petFile = (sp, st) => (PET_ART.has(`${sp}-${st}`) ? `assets/pets/${sp}-${st}.webp` : null);
const petVisual = (sp, st, cls = '') => { const f = petFile(sp, st); return f ? `<img class="pet-img ${cls}" src="${f}" alt="" loading="lazy">` : PET_SPECIES[sp][1][st]; };
const PET_IMG = {};
function petImage(sp, st) { const f = petFile(sp, st); if (!f) return null; const im = PET_IMG[f] ||= Object.assign(new Image(), { src: f }); return im.complete && im.naturalWidth ? im : null; }
const PET_STAGES = [[0, 'Œuf', 0], [7, 'Bébé', 0.03], [30, 'Jeune', 0.06], [100, 'Adulte', 0.1]]; // [série, nom, bonus ATQ et PV]
const petStage = best => PET_STAGES.findLastIndex(x => best >= x[0]);
function petInfo(s = compute()) {
  const p = state.game.pet;
  if (!p) return null;
  const best = Math.max(p.best || 0, s.gstreak), st = petStage(best), sad = st > 0 && s.gstreak < 3;
  const next = PET_STAGES[st + 1];
  return { ...p, best, st, sad, icon: PET_SPECIES[p.sp][1][st], stage: PET_STAGES[st][1], bonus: PET_STAGES[st][2] * (sad ? 0.5 : 1), next, streak: s.gstreak };
}
// Appelé à chaque rendu : mémorise la meilleure série et annonce les évolutions.
function petCheck() {
  const p = state.game?.pet;
  if (!p || !state.profile) return;
  const g = globalStreak();
  if (g > (p.best || 0)) {
    const before = petStage(p.best || 0); p.best = g; save();
    const after = petStage(g);
    if (after > before) setTimeout(() => toast(`${PET_SPECIES[p.sp][1][after]} ${p.name} évolue : ${PET_STAGES[after][1]} ! (+${Math.round(PET_STAGES[after][2] * 100)} % ATQ et PV dans l'Arène)`, true));
  }
}
window.petCheck = petCheck;
function petCard(s) {
  const p = petInfo(s);
  if (!p) return `<div class="card pet-card">
    <span class="label">Familier</span>
    <p style="margin-top:6px"><b>Un œuf t'attend.</b> <span class="muted small">Il éclot après 7 jours de série, puis grandit à 30 et 100 jours, et renforce ton équipe à chaque stade.</span></p>
    <div class="pet-pick">${Object.entries(PET_SPECIES).map(([id, [n, e, d]]) => `<button class="pet-opt" data-act="petPick" data-id="${id}"><span>${petVisual(id, 3)}</span><b>${n}</b><span class="small muted">${d}</span></button>`).join('')}</div>
  </div>`;
  const pct = p.next ? Math.min(1, p.best / p.next[0]) : 1;
  return `<div class="card pet-card">
    <div class="row" style="gap:14px">
      <span class="pet-ico ${p.sad ? 'sad' : ''} st${p.st}">${petVisual(p.sp, p.st)}</span>
      <div style="flex:1;min-width:0">
        <span class="label" style="display:block">Familier · ${p.stage}</span>
        <b class="pet-name">${esc(p.name)}</b> <button class="link" data-act="petName">✏️</button>
        <span class="small ${p.sad ? 'bad-txt' : 'muted'}" style="display:block">${p.sad ? `😢 Il boude : ta série est retombée. Bonus réduit de moitié jusqu'à 3 jours de série.` : p.bonus ? `+${Math.round(p.bonus * 100)} % d'ATQ et de PV pour l'équipe` : 'Garde ta série pour le faire éclore.'}</span>
      </div>
    </div>
    <div class="bar" style="margin-top:10px"><i style="width:${pct * 100}%"></i></div>
    <div class="row between small muted" style="margin-top:4px"><span>Meilleure série : ${p.best} j · en cours : ${p.streak} j</span><span>${p.next ? `${p.next[1]} à ${p.next[0]} j <span class="pet-mini">${petVisual(p.sp, p.st + 1)}</span>` : 'Stade final atteint'}</span></div>
  </div>`;
}
function petNameSheet(sp) {
  const p = state.game.pet, def = sp ? { dragon: 'Braise', griffon: 'Aube', kraken: 'Abysse' }[sp] : p.name;
  openSheet(`<form data-form="pet" data-id="${sp || ''}">
    <h2>${sp ? `Ton œuf de ${PET_SPECIES[sp][0].toLowerCase()}` : '✏️ Renommer ton familier'}</h2>
    ${sp ? `<div class="pet-egg">${petVisual(sp, 0)}</div>` : ''}
    <label class="field"><span class="label">Son nom</span><input class="input" name="name" required maxlength="16" value="${esc(def)}" autocomplete="off"></label>
    <div class="actions"><button type="button" class="btn" data-act="close">Annuler</button><button class="btn primary">${sp ? 'Adopter' : 'Enregistrer'}</button></div>
  </form>`);
}
document.addEventListener('submit', e => {
  if (e.target.dataset.form !== 'pet') return;
  e.preventDefault();
  const name = new FormData(e.target).get('name').trim(), sp = e.target.dataset.id;
  if (!name) return;
  if (sp) { state.game.pet = { sp, name, best: globalStreak(), since: today() }; toast(`${PET_SPECIES[sp][1][0]} ${name} rejoint ton aventure !`, true); }
  else state.game.pet.name = name;
  save(); closeSheet(); render();
});

/* ---------- objets ---------- */
function itemStats(slot, tier, L) {
  const v = (2 + L * 0.8) * G_TIERS[tier][3];
  if (slot === 'arme') return { atk: Math.round(v * 2), hp: 0 };
  if (slot === 'main2') return { atk: Math.round(v * 0.5), hp: Math.round(v * 3) };
  if (slot === 'cou' || slot === 'anneau') return { atk: Math.round(v), hp: Math.round(v) };
  return { atk: Math.round(v * 0.2), hp: Math.round(v * 4) };
}
const itemPrice = (tier, L) => Math.max(5, Math.round(((20 + L * 6) * Math.pow(G_TIERS[tier][3], 1.4)) / 5) * 5);
const slotOf = id => G_SLOTS.find(s => s[0] === id);
function makeItem(slot, tier, L) {
  return { slot, tier, lvl: L, name: `${slotOf(slot)[3]} ${G_TIERS[tier][1]}`, price: itemPrice(tier, L), ...itemStats(slot, tier, L) };
}
function makeCompWeapon(comp, tier, L) {
  const [base, , a, h] = G_CWEAPON[comp], v = (2 + L * 0.8) * G_TIERS[tier][3];
  return { slot: 'c-' + comp, comp, tier, lvl: L, name: `${base} ${G_TIERS[tier][1]}`, price: itemPrice(tier, L), atk: Math.round(v * a), hp: Math.round(v * h) };
}
// Emplacement d'un objet : [id, nom, icône]. Les armes de compagnon ont le leur.
function slotInfo(it) {
  if (!it.comp) return slotOf(it.slot);
  const sp = G_SUPPORTS.find(x => x.id === it.comp);
  return [it.slot, `Arme de ${sp.name}`, G_CWEAPON[it.comp][1]];
}
const equippedFor = it => (it.comp ? gstate().comp[it.comp]?.weapon : gstate().gear[it.slot]);
const recruited = L => G_SUPPORTS.filter(sp => L >= sp.lvl).map(sp => sp.id);
const unlockedTiers = L => G_TIERS.map((t, i) => i).filter(i => L >= G_TIERS[i][4]);
// Objet de butin : rareté tirée vers le haut, 1 effet dès Inhabituel, 2 dès Épique. Un coffre de boss garantit un effet.
function makeLoot(L, rnd, boss, legend) {
  const tiers = unlockedTiers(L);
  let tier = tiers[Math.min(tiers.length - 1, Math.floor(Math.pow(rnd(), 0.7) * tiers.length))];
  if (boss && tier === 0 && tiers.length > 1) tier = 1;
  if (tVal('flair') && rnd() * 100 < tVal('flair') && tiers.includes(tier + 1)) tier++;
  if (legend) tier = tiers[tiers.length - 1]; // coffre de donjon : meilleure rareté débloquée
  const comps = recruited(L), slot = G_SLOTS[Math.floor(rnd() * G_SLOTS.length)][0];
  const it = comps.length && rnd() < 0.3 ? makeCompWeapon(comps[Math.floor(rnd() * comps.length)], tier, L) : makeItem(slot, tier, L);
  const n = legend || tier >= 3 ? 2 : tier >= 1 || boss ? 1 : 0, pool = G_AFFIX.map(a => a[0]);
  it.fx = {};
  for (let i = 0; i < n; i++) {
    const id = pool.splice(Math.floor(rnd() * pool.length), 1)[0], [, , , lo, hi] = affixOf(id);
    it.fx[id] = Math.round(lo + (hi - lo) * rnd() * (0.6 + 0.1 * tier));
  }
  it.price = Math.round(it.price * (1 + 0.25 * n));
  return it;
}
const fxText = fx => Object.entries(fx || {}).map(([id, v]) => `${affixOf(id)[2]} ${affixOf(id)[1]} ${v} %`).join(' · ');

/* ---------- équipe ---------- */
function gearTotals(gear) {
  return Object.values(gear || {}).reduce((a, it) => ({ atk: a.atk + it.atk, hp: a.hp + it.hp }), { atk: 0, hp: 0 });
}
function gearAffixes(gear) {
  const fx = {};
  for (const it of Object.values(gear || {})) for (const [id, v] of Object.entries(it.fx || {})) fx[id] = (fx[id] || 0) + v;
  return fx;
}
// Attributs travaillés aujourd'hui (quêtes, séances, rattrapages, concentration…).
function todayAttrs() {
  return new Set(Object.values(state.log[today()] || {}).filter(e => e.s === 'done').map(e => e.attr));
}
const activeBuffs = () => { const at = todayAttrs(); return G_BUFFS.filter(b => at.has(b[0])); };
function teamOf(L, gear) {
  const g = gearTotals(gear), bAtk = 8 + 2 * L, bHp = 80 + 15 * L;
  const look = heroLook(gear);
  const best = Math.max(-1, ...Object.values(gear || {}).map(it => it.tier));
  const team = [{ id: 'hero', name: state.profile?.name || 'Héros', kind: 'melee', atk: bAtk + g.atk, hp: bHp + g.hp, cd: 1, look, aura: best > 0 ? G_TIERS[best][2] : null, fx: gearAffixes(gear) }];
  for (const s of G_SUPPORTS) if (L >= s.lvl) {
    const c = state.game?.comp?.[s.id] || {}, w = c.weapon, cl = compLevel(c.xp || 0, L).level, m = 1 + COMP_LVL_BONUS * (cl - 1);
    team.push({ id: s.id, name: s.name, kind: s.kind, atk: Math.round(((bAtk + g.atk * 0.5) * s.atk + (w?.atk || 0)) * m), hp: Math.round(((bHp + g.hp * 0.5) * s.hp + (w?.hp || 0)) * m), cd: s.cd,
      look: { skin: '#f1c7a1', ...s.look }, fx: { ...(w?.fx || {}) }, clvl: cl });
  }
  // familier
  const pet = petInfo();
  if (pet?.bonus) for (const u of team) { u.atk = Math.round(u.atk * (1 + pet.bonus)); u.hp = Math.round(u.hp * (1 + pet.bonus)); }
  // talents
  const hero = team[0];
  hero.atk = Math.round(hero.atk * (1 + tVal('force') / 100));
  if (tVal('bark')) hero.fx.epine = (hero.fx.epine || 0) + tVal('bark');
  if (tVal('thirst')) hero.fx.vol = (hero.fx.vol || 0) + tVal('thirst');
  for (const u of team) {
    u.hp = Math.round(u.hp * (1 + tVal('vigor') / 100));
    u.cd = u.cd * (1 - tVal('speed') / 100);
    if (tVal('oeil')) u.fx = { ...u.fx, crit: (u.fx?.crit || 0) + tVal('oeil') };
    if (tVal('bless') && u.kind === 'heal') u.healMul = 1 + tVal('bless') / 100;
  }
  for (const [, id, stat, k] of activeBuffs()) {
    const u = team.find(x => x.id === id);
    if (!u) continue;
    if (stat === 'heal') u.healMul = (u.healMul || 1) + k; else u[stat] = Math.round(u[stat] * (1 + k));
    u.buffed = true;
  }
  return team;
}
function heroLook(gear) {
  const c = id => (gear?.[id] ? G_TIERS[gear[id].tier][2] : null);
  return { skin: '#f1c7a1', hair: '#5a3a24', body: c('torse') || '#3a3532', trim: '#ff6a00', helm: c('tete'), cape: c('dos'), weapon: 'sword', wcol: c('arme') || '#c9c9c9', shield: c('main2') };
}
const power = team => Math.round(team.reduce((a, u) => a + Math.sqrt(u.atk * u.hp), 0));

/* ---------- vagues ---------- */
const zoneOf = n => G_ZONES[Math.floor((n - 1) / 10) % G_ZONES.length];
const isBoss = n => n % 10 === 0;
function waveOf(n) {
  const z = zoneOf(n), hp = 18 + 10 * n + 0.12 * n * n, atk = 3 + 1.2 * n + 0.012 * n * n;
  const zi = Math.floor((n - 1) / 10) % G_ZONES.length;
  if (isBoss(n)) return [{ id: 'boss', icon: z[5], file: G_FOE_FILES[zi][3], boss: true, hp: Math.round(hp * 5), atk: Math.round(atk * 1.6), cd: 1.8 }];
  return [0, 1, 2].map(i => ({ id: 'm' + i, icon: z[4][(n + i) % 3], file: G_FOE_FILES[zi][(n + i) % 3], hp: Math.round(hp), atk: Math.round(atk), cd: 1.5 + i * 0.1 }));
}

/* ---------- combat (déterministe, utilisé en direct et hors-ligne) ---------- */
class Battle {
  constructor(stage, team, seed, foes) {
    this.stage = stage; this.t = 0; this.done = false; this.win = false; this.events = [];
    this.rnd = seeded('battle' + stage + ':' + seed);
    const mk = (u, side, i) => ({ ...u, side, i, max: u.hp, cur: u.hp, cdLeft: u.cd * (0.3 + 0.15 * i), alive: true });
    const bane = isBoss(stage) ? 1 + tVal('bane') / 100 : 1;
    this.allies = team.map((u, i) => mk({ ...u, atk: Math.round(u.atk * bane) }, 'ally', i));
    this.foes = (foes || waveOf(stage)).map((u, i) => mk(u, 'foe', i));
  }
  hit(src, dst, mult = 1, reflected) {
    const fx = src.fx || {}, crit = fx.crit && this.rnd() * 100 < fx.crit;
    const dmg = Math.max(1, Math.round(src.atk * mult * (crit ? 2 : 1) * (0.9 + this.rnd() * 0.2)));
    dst.cur = Math.max(0, dst.cur - dmg);
    this.events.push({ type: 'hit', src, dst, dmg, kind: reflected ? 'thorns' : src.kind, crit });
    if (!dst.cur) { dst.alive = false; this.events.push({ type: 'die', dst }); }
    if (fx.vol && src.alive && !reflected) {
      const amt = Math.max(1, Math.round((dmg * fx.vol) / 100));
      src.cur = Math.min(src.max, src.cur + amt);
      this.events.push({ type: 'heal', src, dst: src, amt, vol: true });
    }
    if (dst.fx?.epine && !reflected && src.alive) this.hit(dst, src, dst.fx.epine / 100 * dmg / Math.max(1, dst.atk), true);
  }
  step(dt) {
    if (this.done) return;
    this.t += dt;
    const allies = this.allies.filter(u => u.alive), foes = this.foes.filter(u => u.alive);
    for (const u of [...allies, ...foes]) {
      if (!u.alive || (u.cdLeft -= dt) > 0) continue;
      u.cdLeft += u.cd;
      if (u.side === 'ally') {
        const target = this.foes.find(f => f.alive);
        if (!target) break;
        if (u.kind === 'heal') {
          const w = this.allies.filter(a => a.alive).sort((a, b) => a.cur / a.max - b.cur / b.max)[0];
          const amt = Math.round(u.atk * 2.2 * (u.healMul || 1));
          w.cur = Math.min(w.max, w.cur + amt);
          this.events.push({ type: 'heal', src: u, dst: w, amt });
        } else if (u.kind === 'aoe') {
          this.events.push({ type: 'aoe', src: u });
          for (const f of this.foes.filter(f => f.alive)) this.hit(u, f);
        } else this.hit(u, target);
      } else {
        const alive = this.allies.filter(a => a.alive);
        if (!alive.length) break;
        const target = alive.find(a => a.kind === 'tank') || alive.find(a => a.id === 'hero') || alive[0];
        this.hit(u, target);
      }
    }
    if (!this.foes.some(f => f.alive)) { this.done = true; this.win = true; }
    else if (!this.allies.some(a => a.alive) || this.t > 45) { this.done = true; this.win = false; }
  }
  run() { while (!this.done) this.step(0.05); this.events = []; return this; }
}

/* ---------- progression ---------- */
const gstate = () => state.game;
function clearStage(n, quiet, L = compute().level) {
  const g = gstate();
  if (n <= g.best) return 0;
  g.best = n;
  for (const id of recruited(L)) {
    const c = g.comp[id] ||= { xp: 0, weapon: null }, before = compLevel(c.xp, L).level;
    c.xp += Math.round(n * (1 + tVal('mentor') / 100));
    const after = compLevel(c.xp, L).level;
    if (after > before && !quiet) toast(`${G_SUPPORTS.find(x => x.id === id).icon} ${G_SUPPORTS.find(x => x.id === id).name} passe niveau ${after}`, true);
  }
  if (!isBoss(n)) return 0;
  const gold = Math.round(G_BOSS_GOLD * n * (1 + tVal('greed') / 100)); g.earned += gold;
  g.chests.push({ id: uid(), src: 'boss', stage: n, d: today() });
  if (!quiet) toast(`💀 Boss de la vague ${n} vaincu ! +${gold} 🪙 et un coffre`, true);
  return gold;
}
// Rattrapage hors-ligne : l'équipe a continué de pousser pendant ton absence.
function catchUp() {
  const g = gstate(), now = Date.now();
  if (!g.lastSeen) { g.lastSeen = now; return; }
  let budget = Math.min((now - g.lastSeen) / 1000, (12 + tVal('watch')) * 3600);
  g.lastSeen = now;
  if (budget < 20) return;
  const L = compute().level, team = teamOf(L, g.gear), from = g.best;
  let gold = 0;
  for (let i = 0; i < 400 && budget > 0; i++) {
    const b = new Battle(g.best + 1, team, 'off' + i).run();
    budget -= b.t + 3;
    if (!b.win) break;
    gold += clearStage(g.best + 1, true, L);
  }
  if (g.best > from) toast(`⚔️ Pendant ton absence : vagues ${from + 1} à ${g.best} franchies${gold ? `, +${gold} 🪙 de boss` : ''}`, true);
  save();
}

/* ---------- coffres de journée parfaite ---------- */
// Un coffre par journée parfaite (7 derniers jours). Si la journée cesse d'être parfaite avant l'ouverture, le coffre repart.
function ensureChests() {
  const g = gstate();
  if (!state.profile) return;
  for (let i = 0; i < 7; i++) {
    const k = addDays(today(), -i);
    if (k < state.profile.startDate) break;
    const has = g.chestDays[k], perfect = isPerfect(k);
    if (perfect && !has) {
      g.chestDays[k] = 1; g.chests.push({ id: uid(), src: 'perfect', d: k });
      if (i === 0) toast('🎁 Journée parfaite : un coffre t\'attend dans l\'Arène', true);
    } else if (!perfect && has) {
      const c = g.chests.find(c => c.src === 'perfect' && c.d === k);
      if (c) { g.chests = g.chests.filter(x => x !== c); delete g.chestDays[k]; }
    }
  }
}
window.ensureChests = ensureChests;
window.makeLoot = makeLoot; // utilisé par les événements de saison (app.js)

/* ---------- Forgeron ---------- */
function ensureStock(force) {
  const g = gstate(), t = today(), L = compute().level;
  if (!force && g.stockDay === t && g.stock) return;
  const rnd = seeded('forge' + t + (force ? g.rerolls : '') + state.profile.startDate), tiers = unlockedTiers(L);
  const slots = G_SLOTS.map(s => s[0]).sort(() => rnd() - 0.5).slice(0, 6);
  g.stock = slots.map(slot => {
    const r = rnd(), tier = tiers[Math.min(tiers.length - 1, Math.floor(Math.pow(r, 1.6) * tiers.length))];
    return makeItem(slot, tier, Math.max(1, L - Math.floor(rnd() * 3)));
  });
  const comps = recruited(L);
  if (comps.length) {
    const tier = tiers[Math.min(tiers.length - 1, Math.floor(Math.pow(rnd(), 1.6) * tiers.length))];
    g.stock.push(makeCompWeapon(comps[Math.floor(rnd() * comps.length)], tier, Math.max(1, L - Math.floor(rnd() * 3))));
  }
  g.stockDay = t;
  save();
}
const rerollCost = L => 10 + L * 2;
const trainCost = lvl => 15 + lvl * 15;

/* ---------- dessin ---------- */
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); c.fill(); }
function drawChibi(c, x, y, s, look, t) {
  const bob = Math.sin(t * 4 + x) * s * 0.02;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(0, 0, s * 0.42, s * 0.1, 0, 0, Math.PI * 2); c.fill();
  c.translate(0, bob);
  if (look.cape) { c.fillStyle = look.cape; c.beginPath(); c.moveTo(-s * 0.22, -s * 0.6); c.lineTo(-s * 0.42, -s * 0.12); c.lineTo(s * 0.05, -s * 0.2); c.fill(); }
  c.fillStyle = '#2a2522'; rr(c, -s * 0.17, -s * 0.28, s * 0.13, s * 0.28, s * 0.04); rr(c, s * 0.04, -s * 0.28, s * 0.13, s * 0.28, s * 0.04);
  c.fillStyle = look.body; rr(c, -s * 0.25, -s * 0.64, s * 0.5, s * 0.4, s * 0.12);
  if (look.trim) { c.fillStyle = look.trim; c.fillRect(-s * 0.25, -s * 0.36, s * 0.5, s * 0.05); }
  // arme
  c.lineCap = 'round';
  if (look.weapon === 'sword') { c.strokeStyle = look.wcol; c.lineWidth = s * 0.07; c.beginPath(); c.moveTo(s * 0.26, -s * 0.42); c.lineTo(s * 0.62, -s * 0.98); c.stroke(); c.strokeStyle = '#5a3a24'; c.beginPath(); c.moveTo(s * 0.18, -s * 0.5); c.lineTo(s * 0.36, -s * 0.38); c.stroke(); }
  if (look.weapon === 'bow') { c.strokeStyle = '#8a5a2a'; c.lineWidth = s * 0.05; c.beginPath(); c.arc(s * 0.3, -s * 0.5, s * 0.3, -1.2, 1.2); c.stroke(); c.strokeStyle = '#eee'; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 0.41, -s * 0.78); c.lineTo(s * 0.41, -s * 0.22); c.stroke(); }
  if (look.weapon === 'staff') { c.strokeStyle = '#7a5230'; c.lineWidth = s * 0.06; c.beginPath(); c.moveTo(s * 0.3, -s * 0.1); c.lineTo(s * 0.3, -s * 1.05); c.stroke(); c.fillStyle = look.orb || '#8ff0c8'; c.shadowColor = c.fillStyle; c.shadowBlur = s * 0.3; c.beginPath(); c.arc(s * 0.3, -s * 1.1, s * 0.1, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; }
  if (look.weapon === 'shield' || look.shield) { c.fillStyle = look.shield || '#9aa4b2'; rr(c, s * 0.12, -s * 0.66, s * 0.3, s * 0.4, s * 0.12); c.fillStyle = 'rgba(255,255,255,.25)'; rr(c, s * 0.2, -s * 0.58, s * 0.08, s * 0.24, s * 0.04); }
  // tête
  c.fillStyle = look.skin; c.beginPath(); c.arc(0, -s * 0.92, s * 0.32, 0, Math.PI * 2); c.fill();
  c.fillStyle = look.hair; c.beginPath(); c.arc(0, -s * 0.97, s * 0.33, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  c.beginPath(); c.moveTo(-s * 0.33, -s * 0.97); c.quadraticCurveTo(-s * 0.36, -s * 0.7, -s * 0.24, -s * 0.72); c.lineTo(-s * 0.2, -s * 0.95); c.fill();
  if (look.helm) { c.fillStyle = look.helm; c.beginPath(); c.arc(0, -s * 0.98, s * 0.35, Math.PI, Math.PI * 2); c.fill(); c.fillRect(-s * 0.35, -s * 1.0, s * 0.7, s * 0.06); }
  c.fillStyle = '#1b1512'; c.beginPath(); c.ellipse(s * 0.05, -s * 0.88, s * 0.04, s * 0.06, 0, 0, Math.PI * 2); c.ellipse(s * 0.19, -s * 0.88, s * 0.04, s * 0.06, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}
function drawBar(c, x, y, w, ratio, col) {
  c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(x - w / 2, y, w, 5);
  c.fillStyle = col; c.fillRect(x - w / 2 + 1, y + 1, (w - 2) * Math.max(0, ratio), 3);
}

/* ---------- boucle de jeu en direct ---------- */
const arena = { battle: null, raf: 0, intro: 0, outro: 0, fx: [], last: 0, retry: false, seen: 0 };
function newBattle() {
  const pi = petInfo(); arena.pet = pi ? { icon: pi.icon, st: pi.st, sp: pi.sp } : null;
  const g = gstate(), L = compute().level;
  const stage = arena.retry ? Math.max(1, g.best) : g.best + 1; // après une défaite : une vague déjà gagnée, puis on retente
  arena.battle = new Battle(stage, teamOf(L, g.gear), 'live' + Date.now());
  arena.intro = 0.9; arena.outro = 0; arena.fx = [];
  const lbl = $('arena-stage'); if (lbl) lbl.textContent = stageLabel(stage);
}
const stageLabel = n => `${zoneOf(n)[0]} · Vague ${n}${isBoss(n) ? ' · BOSS' : ''}`;
// Formation fixe (x, y des pieds, en part du canevas) : gardien et héros devant, soutiens derrière.
const G_POS = { guard: [0.42, 0.94], hero: [0.33, 0.8], archer: [0.22, 0.88], priest: [0.1, 0.77], mage: [0.1, 0.97] };
const G_FOE_POS = [[0.64, 0.8], [0.76, 0.95], [0.88, 0.84]];
function layout(b, W, H) {
  const solo = !b.allies.some(u => u.id === 'guard');
  for (const u of b.allies) { const [x, y] = u.id === 'hero' && solo ? [0.36, 0.87] : G_POS[u.id]; u.x = W * x; u.y = H * y; }
  b.foes.forEach((u, i) => { const [x, y] = u.boss ? [0.76, 0.92] : G_FOE_POS[i]; u.x = W * x; u.y = H * y; });
}
function frame(ts) {
  const cv = $('arena');
  if (!cv || ui.tab !== 'game') { arena.raf = 0; return; }
  arena.raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - (arena.last || ts)) / 1000); arena.last = ts;
  if (ts - arena.seen > 2000) { arena.seen = ts; gstate().lastSeen = Date.now(); save(); }
  const dpr = window.devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
  if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!arena.battle) newBattle();
  const b = arena.battle; layout(b, W, H);
  // logique
  if (arena.intro > 0) arena.intro -= dt;
  else if (!b.done) {
    b.step(dt);
    for (const e of b.events) {
      if (e.type === 'hit') {
        e.src.lunge = 0.22; e.dst.flash = 0.15;
        if (e.kind === 'ranged') arena.fx.push({ type: 'arrow', x: e.src.x, y: e.src.y - 30, tx: e.dst.x, ty: e.dst.y - 25, t: 0, d: 0.25 });
        arena.fx.push({ type: 'txt', x: e.dst.x + (Math.random() - 0.5) * 14, y: e.dst.y - 60, txt: (e.crit ? 'CRIT -' : '-') + e.dmg, col: e.crit ? '#ffb347' : e.kind === 'thorns' ? '#8fdc6a' : e.src.side === 'foe' ? '#ff5a4f' : '#f3ecdc', t: 0, d: 0.9, big: e.crit });
      } else if (e.type === 'heal') {
        arena.fx.push({ type: 'txt', x: e.dst.x, y: e.dst.y - 64, txt: '+' + e.amt, col: '#46d37a', t: 0, d: 0.9 }); e.dst.glow = 0.4;
      } else if (e.type === 'aoe') b.foes.forEach(f => f.alive && arena.fx.push({ type: 'boom', x: f.x, y: f.y - 25, t: 0, d: 0.45 }));
    }
    b.events = [];
    if (b.done) {
      arena.outro = 1.6;
      if (b.win) { if (!arena.retry) clearStage(b.stage); arena.retry = false; save(); }
      else arena.retry = true;
      const best = $('arena-best'); if (best) best.textContent = gstate().best;
    }
  } else if ((arena.outro -= dt) <= 0) newBattle();
  // décor
  const z = zoneOf(b.stage), bg = backdrop(Math.floor((b.stage - 1) / 10) % G_ZONES.length);
  if (bg) {
    // image « cover » calée en bas : le sol reste sous les pieds quelle que soit la largeur de l'écran
    const k = Math.max(W / bg.naturalWidth, H / bg.naturalHeight), w = bg.naturalWidth * k, h = bg.naturalHeight * k;
    c.drawImage(bg, (W - w) / 2, H - h, w, h);
    const shade = c.createLinearGradient(0, H * 0.55, 0, H); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(0,0,0,.35)');
    c.fillStyle = shade; c.fillRect(0, H * 0.55, W, H * 0.45);
  } else {
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, z[1]); sky.addColorStop(1, z[2]); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(0, H * 0.62);
    for (let x = 0; x <= W; x += W / 8) c.lineTo(x, H * (0.5 + 0.1 * Math.sin(x * 0.02 + b.stage)));
    c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = z[3]; c.fillRect(0, H * 0.7, W, H * 0.3);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, H * 0.7, W, 3);
  }
  // unités
  const s = Math.min(46, H * 0.2), t = ts / 1000;
  const units = [...b.allies, ...b.foes].sort((a, b2) => a.y - b2.y);
  const petU = arena.pet, heroU = b.allies.find(u => u.id === 'hero');
  if (petU && heroU) { // le familier suit le héros en flottant
    const ps = s * (0.45 + 0.12 * petU.st), px = heroU.x - s * 0.75, py = heroU.y - s * 1.25 + Math.sin(t * 2.2) * 4, im = petImage(petU.sp, petU.st);
    c.globalAlpha = heroU.alive ? 1 : 0.4;
    if (im) { const w = ps * 1.7; c.drawImage(im, px - w / 2, py - w * 0.8, w, w); }
    else { c.font = `${ps}px serif`; c.textAlign = 'center'; c.fillText(petU.icon, px, py); }
    c.globalAlpha = 1;
  }
  for (const u of units) {
    if (!u.alive && (u.fade = (u.fade ?? 1) - dt * 2) <= 0) continue;
    let x = u.x;
    if (u.side === 'foe' && arena.intro > 0) x += arena.intro * W * 0.45;
    if (u.lunge > 0) { u.lunge -= dt; const k = Math.sin((u.lunge / 0.22) * Math.PI) * 14; x += u.side === 'ally' ? (u.kind === 'melee' || u.kind === 'tank' ? k : k * 0.3) : -k; }
    c.globalAlpha = u.alive ? 1 : Math.max(0, u.fade);
    if (u.side === 'ally') {
      if (u.glow > 0) { u.glow -= dt; c.fillStyle = 'rgba(70,211,122,.35)'; c.beginPath(); c.arc(x, u.y - s * 0.6, s * 0.7, 0, Math.PI * 2); c.fill(); }
      const im = sprite(u.id);
      if (im) {
        const h = s * 1.6, bob = Math.sin(t * 4 + x) * s * 0.02;
        if (u.id === 'hero' && u.aura) { const gl = c.createRadialGradient(x, u.y - h * 0.45, 2, x, u.y - h * 0.45, h * 0.6); gl.addColorStop(0, u.aura + '66'); gl.addColorStop(1, u.aura + '00'); c.fillStyle = gl; c.fillRect(x - h, u.y - h * 1.1, h * 2, h * 1.2); }
        c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, u.y, s * 0.42, s * 0.1, 0, 0, Math.PI * 2); c.fill();
        c.drawImage(im, x - h / 2, u.y - h + h * 0.02 + bob, h, h); u.top = u.y - h * 0.97;
      } else { drawChibi(c, x, u.y, s, u.look, t); u.top = u.y - s * 1.32; }
    } else {
      const fs = u.boss ? s * 1.7 : s * 1.05;
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x, u.y, fs * 0.4, fs * 0.09, 0, 0, Math.PI * 2); c.fill();
      const im = sprite(u.file), bob = Math.sin(t * 3 + u.i) * 2;
      if (im) { const h = fs * 1.35; c.drawImage(im, x - h / 2, u.y - h + h * 0.03 + bob, h, h); u.top = u.y - h * 0.95; }
      else { c.font = `${fs}px serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#000'; c.fillText(u.icon, x, u.y - fs * 0.08 + bob); u.top = u.y - fs * 1.05; } // fillStyle opaque : sinon l'emoji hérite de l'ombre
    }
    if (u.flash > 0) { u.flash -= dt; c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(x, u.y - s * 0.6, s * 0.55, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'source-over'; }
    if (u.alive) drawBar(c, x, (u.top ?? u.y - s * 1.4) - 8, u.boss ? 70 : 36, u.cur / u.max, u.side === 'ally' ? '#46d37a' : '#ff5a4f');
    c.globalAlpha = 1;
  }
  // effets
  arena.fx = arena.fx.filter(f => (f.t += dt) < f.d);
  for (const f of arena.fx) {
    const k = f.t / f.d;
    if (f.type === 'txt') { c.globalAlpha = 1 - k; c.font = `900 ${f.big ? 17 : 13}px Archivo, sans-serif`; c.textAlign = 'center'; c.fillStyle = f.col; c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 3; c.strokeText(f.txt, f.x, f.y - k * 22); c.fillText(f.txt, f.x, f.y - k * 22); }
    if (f.type === 'arrow') { const x = f.x + (f.tx - f.x) * k, y = f.y + (f.ty - f.y) * k; c.strokeStyle = '#f3ecdc'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x, y); c.stroke(); }
    if (f.type === 'boom') { c.globalAlpha = 1 - k; c.fillStyle = '#ff6a00'; c.shadowColor = '#ff6a00'; c.shadowBlur = 20; c.beginPath(); c.arc(f.x, f.y, 8 + k * 24, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; }
    c.globalAlpha = 1;
  }
  // bandeaux
  if (arena.intro > 0) banner(c, W, H, stageLabel(b.stage), '#f3ecdc', 1 - Math.max(0, arena.intro - 0.5) * 2);
  if (b.done && arena.outro > 0) banner(c, W, H, b.win ? 'VICTOIRE' : 'DÉFAITE · on reprend des forces', b.win ? '#ffb347' : '#ff5a4f', Math.min(1, arena.outro));
}
function banner(c, W, H, txt, col, a) {
  c.globalAlpha = Math.max(0, Math.min(1, a)); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, H * 0.08, W, 30);
  c.font = `900 14px Archivo, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(txt.toUpperCase(), W / 2, H * 0.08 + 15);
  c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
}
function startArena() {
  if (!arena.raf) { arena.last = 0; arena.raf = requestAnimationFrame(frame); }
}

/* ---------- écran ---------- */
function viewGame(s) {
  const g = gstate(), L = s.level, team = teamOf(L, g.gear), hero = team[0], gt = gearTotals(g.gear);
  const pi = petInfo(s); arena.pet = pi ? { icon: pi.icon, st: pi.st, sp: pi.sp } : null; // affiché tout de suite, sans attendre le prochain combat
  setTimeout(startArena);
  const free = talentPoints(L) - talentSpent();
  const tabs = `<div class="tabs scroll" style="margin-top:12px">${[['team', 'Équipe'], ['dungeon', 'Donjon'], ['talents', `Talents${free > 0 ? ` <b>${free}</b>` : ''}`], ['forge', 'Forge']].map(([f, l]) => `<button class="tab ${ui.game === f ? 'on' : ''}" data-act="gameTab" data-id="${f}">${l}</button>`).join('')}</div>`;
  const head = `
  <div class="row between"><h1 class="page-title">Arène</h1><span class="chip xp">Record : vague <b id="arena-best">${g.best}</b></span></div>
  <p class="muted small" id="arena-stage" style="margin-top:4px">${stageLabel(g.best + 1)}</p>
  <canvas id="arena" class="arena" aria-label="Combat automatique de ton équipe"></canvas>
  <div class="q-top" style="margin-top:10px"><span class="chip">⚔️ Puissance ${power(team)}</span><span class="chip">🗡️ ATQ ${hero.atk}</span><span class="chip">❤️ PV ${hero.hp}</span><span class="chip">👥 ${team.length} / 5</span><span class="chip">🪙 ${s.coins.toLocaleString('fr-FR')}</span>${Object.keys(hero.fx).length ? `<span class="chip title">${fxText(hero.fx)}</span>` : ''}</div>
  ${tabs}`;
  const buffs = activeBuffs(), at = todayAttrs();
  const extra = `
  <div class="card">
    <div class="row between"><span class="label">Bonus du jour</span><span class="chip ${buffs.length ? 'good' : ''}">${buffs.length} / ${G_BUFFS.length} actifs</span></div>
    <p class="muted small" style="margin:6px 0 4px">Termine une quête de l'attribut aujourd'hui pour renforcer ton équipe jusqu'à minuit.</p>
    ${G_BUFFS.map(([a, id, , , label]) => { const on = at.has(a), here = team.some(u => u.id === id); return `<div class="stat-row buff ${on ? 'on' : ''}"><span>${attrIcon(a)}</span><span class="name">${ATTRS[a].label}</span>
      <span class="small" style="margin-left:auto;text-align:right">${label}${here ? '' : ' <span class="muted">(pas encore recruté)</span>'}</span><span class="chip ${on ? 'good' : ''}">${on ? '✓' : '—'}</span></div>`; }).join('')}
  </div>
  ${g.chests.length || g.loot.length ? `<div class="card chest-card">
    <span class="label">Coffres et butin</span>
    ${g.chests.map(c => `<div class="list-item"><span class="gear-ico">${c.src === 'boss' ? '💀' : c.src === 'dungeon' ? '👑' : '🎁'}</span><span class="t"><b>${c.src === 'boss' ? `Coffre du boss · vague ${c.stage}` : c.src === 'dungeon' ? 'Coffre légendaire du donjon' : 'Coffre de journée parfaite'}</b><br><span class="muted small">${c.src === 'dungeon' ? 'Meilleure rareté débloquée et 2 effets spéciaux' : c.src === 'boss' ? 'Au moins un effet spécial garanti' : esc(parse(c.d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }))}</span></span>
      <button class="btn primary" style="padding:9px 12px" data-act="openChest" data-id="${c.id}">Ouvrir</button></div>`).join('')}
    ${g.loot.map((it, i) => { const cur = equippedFor(it), da = it.atk - (cur?.atk || 0), dh = it.hp - (cur?.hp || 0); return `<div class="list-item gear-item" style="--r:${G_TIERS[it.tier][2]}">
      <span class="gear-ico">${slotInfo(it)[2]}</span>
      <span class="t"><b style="color:var(--r)">${esc(it.name)}</b> <span class="muted small">· ${G_TIERS[it.tier][0]}</span><br><span class="muted small">${slotInfo(it)[1]} · niv. ${it.lvl}${it.atk ? ` · ATQ ${it.atk}` : ''}${it.hp ? ` · PV ${it.hp}` : ''}</span>
        ${Object.keys(it.fx || {}).length ? `<br><span class="small fx-line">${fxText(it.fx)}</span>` : ''}
        <br><span class="small"><span class="${da >= 0 ? 'up' : 'down'}">${da >= 0 ? '+' : ''}${da} ATQ</span> · <span class="${dh >= 0 ? 'up' : 'down'}">${dh >= 0 ? '+' : ''}${dh} PV</span> ${cur ? 'vs équipé' : '(emplacement vide)'}</span></span>
      <span class="btn-col" style="gap:6px"><button class="btn primary" style="padding:8px 10px" data-act="equipLoot" data-id="${i}">Équiper</button><button class="btn" style="padding:8px 10px" data-act="sellLoot" data-id="${i}">${Math.floor(it.price / 2)} 🪙</button></span>
    </div>`; }).join('')}
  </div>` : ''}`;
  if (ui.game === 'talents') return head + viewTalents(L, s);
  if (ui.game === 'dungeon') return head + viewDungeon(L);
  if (ui.game === 'forge') {
    ensureStock();
    return head + `
    <div class="card merchant">
      <div class="row" style="gap:12px"><span class="q-ico">🔨</span><div><b class="boss-name" style="margin:0">Le Forgeron</b><span class="muted small">« Du bon acier pour qui a sué sur ses quêtes. »</span></div></div>
      <p class="muted small" style="margin-top:8px">Nouveau stock chaque jour. Raretés débloquées : ${unlockedTiers(L).map(i => `<b style="color:${G_TIERS[i][2]}">${G_TIERS[i][0]}</b>`).join(', ')}${G_TIERS.find(t => L < t[4]) ? ` · ${G_TIERS.find(t => L < t[4])[0]} au niveau ${G_TIERS.find(t => L < t[4])[4]}` : ''}.</p>
      ${g.stock.map((it, i) => {
        const cur = equippedFor(it), da = it.atk - (cur?.atk || 0), dh = it.hp - (cur?.hp || 0), sold = it.sold, ok = s.coins >= it.price;
        return `<div class="list-item gear-item" style="--r:${G_TIERS[it.tier][2]}">
          <span class="gear-ico">${slotInfo(it)[2]}</span>
          <span class="t"><b style="color:var(--r)">${esc(it.name)}</b><br><span class="muted small">${slotInfo(it)[1]} · niv. ${it.lvl} · ${it.atk ? `ATQ ${it.atk}` : ''}${it.atk && it.hp ? ' · ' : ''}${it.hp ? `PV ${it.hp}` : ''}</span><br>
            ${sold ? '' : `<span class="small"><span class="${da >= 0 ? 'up' : 'down'}">${da >= 0 ? '+' : ''}${da} ATQ</span> · <span class="${dh >= 0 ? 'up' : 'down'}">${dh >= 0 ? '+' : ''}${dh} PV</span> ${cur ? 'vs équipé' : '(emplacement vide)'}</span>`}</span>
          ${sold ? '<span class="chip good">✓ Équipé</span>' : `<button class="btn ${ok ? 'primary' : ''}" style="padding:9px 10px" data-act="buyGear" data-id="${i}" ${ok ? '' : 'disabled'}>${it.price} 🪙</button>`}
        </div>`;
      }).join('')}
      <button class="btn block" style="margin-top:12px" data-act="reroll" ${s.coins >= rerollCost(L) ? '' : 'disabled'}>🎲 Renouveler le stock · ${rerollCost(L)} 🪙</button>
    </div>`;
  }
  return head + petCard(s) + extra + `
  <div class="card">
    <span class="label">Équipement · ${Object.keys(g.gear).length} / ${G_SLOTS.length}</span>
    <div class="gear-grid">${G_SLOTS.map(([id, name, icon]) => { const it = g.gear[id]; return `<div class="gear-slot ${it ? '' : 'empty'}" style="--r:${it ? G_TIERS[it.tier][2] : 'var(--line)'}">
      <span class="gear-ico">${icon}</span><span class="small"><b>${it ? esc(it.name) : name}</b><br><span class="muted">${it ? `niv. ${it.lvl}${it.atk ? ` · ATQ ${it.atk}` : ''}${it.hp ? ` · PV ${it.hp}` : ''}` : 'Vide'}</span>${it && Object.keys(it.fx || {}).length ? `<br><span class="fx-line">${fxText(it.fx)}</span>` : ''}</span></div>`; }).join('')}</div>
    <p class="muted small" style="margin-top:10px">Bonus d'équipement : +${gt.atk} ATQ · +${gt.hp} PV. Les compagnons en profitent à moitié.</p>
  </div>
  <div class="card">
    <span class="label">Compagnons · ${team.length - 1} / ${G_SUPPORTS.length}</span>
    ${G_SUPPORTS.map(sp => {
      const u = team.find(x => x.id === sp.id);
      if (!u) return `<div class="list-item locked-row"><span class="gear-ico">${sp.icon}</span><span class="t"><b>${sp.name}</b> · ${sp.role}<br><span class="muted small">${sp.desc}</span></span><span class="chip">🔒 Niv. ${sp.lvl}</span></div>`;
      const c = g.comp[sp.id] || { xp: 0 }, lv = compLevel(c.xp), w = c.weapon, cost = trainCost(lv.level), ok = s.coins >= cost;
      return `<div class="comp">
        <div class="row" style="gap:10px"><span class="gear-ico">${sp.icon}</span>
          <span class="t" style="flex:1;min-width:0"><b>${sp.name}</b> · ${sp.role} <span class="chip title">Niv. ${lv.level}</span><br><span class="muted small">${sp.desc} · ATQ ${u.atk} · PV ${u.hp}${u.buffed ? ' · ✨ bonus du jour' : ''}</span></span></div>
        <div class="bar" style="margin-top:8px"><i style="width:${lv.capped ? 100 : (lv.into / lv.need) * 100}%"></i></div>
        <div class="row between small" style="margin-top:4px"><span class="muted">${lv.capped ? 'Niveau max (ton niveau)' : `${lv.into} / ${lv.need} XP`} · +${Math.round(COMP_LVL_BONUS * 100 * (lv.level - 1))} % de stats</span>
          <button class="chip" data-act="trainComp" data-id="${sp.id}" ${ok && !lv.capped ? '' : 'disabled'}>🏋️ Entraîner · ${cost} 🪙</button></div>
        <div class="gear-slot ${w ? '' : 'empty'}" style="--r:${w ? G_TIERS[w.tier][2] : 'var(--line)'};margin-top:8px"><span class="gear-ico">${G_CWEAPON[sp.id][1]}</span>
          <span class="small"><b>${w ? esc(w.name) : `${G_CWEAPON[sp.id][0]} : aucun`}</b><br><span class="muted">${w ? `niv. ${w.lvl}${w.atk ? ` · ATQ ${w.atk}` : ''}${w.hp ? ` · PV ${w.hp}` : ''}` : 'Chez le Forgeron ou dans les coffres'}</span>${w && Object.keys(w.fx || {}).length ? `<br><span class="fx-line">${fxText(w.fx)}</span>` : ''}</span></div>
      </div>`;
    }).join('')}
  </div>
  <p class="muted small" style="margin-top:12px">Ton équipe combat seule, même quand l'app est fermée (jusqu'à 12 h de rattrapage). Les quêtes la rendent plus forte : l'XP fait monter ton niveau, l'or achète l'équipement. Chaque boss vaincu pour la première fois rapporte de l'or et un coffre, comme chaque journée parfaite. Les objets de coffre peuvent porter des effets spéciaux : ${G_AFFIX.map(a => `${a[2]} ${a[1].toLowerCase()} (${a[5]})`).join(', ')}.</p>`;
}



/* ---------- donjon de la semaine ----------
   5 étages, débloqués par les quêtes terminées depuis lundi. Difficulté fixée en début de semaine d'après ton record. */
const G_DUNGEONS = ['Terrier des Rats-Rois', 'Antre de la Tisseuse', 'Bourbier du Roi-Crapaud', 'Crypte d\'Ombre-Lune', 'Grotte du Givre éternel', 'Forge du Dragon', 'Fosse des Abysses', 'Trône de la Citadelle'];
const DG_SHARE = [0.15, 0.35, 0.55, 0.75, 0.9]; // part des quêtes prévues de la semaine pour ouvrir chaque étage
const DG_DIFF = [0.5, 0.62, 0.74, 0.88, 0.97];
// Quêtes prévues cette semaine (quotidiennes aux jours prévus + quota des hebdomadaires).
function weekPlanned(mon) {
  let n = 0;
  for (const h of state.habits) {
    const t = typeOf(h);
    if (t === 'weekly' && activeOn(h, addDays(mon, 6))) n += h.perWeek;
    else if (t === 'daily') for (let i = 0; i < 7; i++) { const k = addDays(mon, i); if (activeOn(h, k) && dueOn(h, k)) n++; }
  }
  return n;
}
function weekDoneCount(mon) {
  let n = 0;
  for (let i = 0; i < 7; i++) { const k = addDays(mon, i); if (k > today()) break; n += Object.values(state.log[k] || {}).filter(e => e.s === 'done' && !e.quiz && !e.focus).length; }
  return n;
}
function ensureDungeon() {
  const g = gstate(), wk = mondayOf(today());
  if (g.dungeon?.wk === wk) return g.dungeon;
  const zi = Math.floor(seeded('dungeon' + wk + state.profile.startDate)() * G_DUNGEONS.length);
  return (g.dungeon = { wk, zi, base: Math.max(6, g.best), cleared: [], tries: 0 });
}
function dungeonInfo() {
  const d = ensureDungeon(), planned = Math.max(5, weekPlanned(d.wk)), done = weekDoneCount(d.wk);
  const floors = DG_SHARE.map((p, i) => {
    const need = Math.max(i + 1, Math.ceil(planned * p)), boss = i === 4, n = Math.max(3, Math.round(d.base * DG_DIFF[i]));
    return { i, need, open: done >= need, cleared: d.cleared.includes(i), boss, n, gold: boss ? 0 : Math.round(15 + n * 2 * (i + 1)) };
  });
  return { d, planned, done, floors };
}
// Ennemis d'un étage : bestiaire de la zone du donjon, un peu plus coriaces qu'une vague normale.
function dungeonFoes(d, f) {
  const n = f.n, hp = 18 + 10 * n + 0.12 * n * n, atk = 3 + 1.2 * n + 0.012 * n * n, z = G_ZONES[d.zi], m = 1 + 0.05 * f.i;
  if (f.boss) return [{ id: 'boss', icon: z[5], file: G_FOE_FILES[d.zi][3], boss: true, hp: Math.round(hp * 5 * m), atk: Math.round(atk * 1.5 * m), cd: 1.8 }];
  return [0, 1, 2].map(i => ({ id: 'm' + i, icon: z[4][(f.i + i) % 3], file: G_FOE_FILES[d.zi][(f.i + i) % 3], hp: Math.round(hp * m), atk: Math.round(atk * m), cd: 1.5 + i * 0.1 }));
}
const foeImg = (file, icon) => (G_SPRITES.has(file) ? `<img src="assets/sprites/${file}.webp" alt="" loading="lazy">` : `<span>${icon}</span>`);
function viewDungeon(L) {
  const { d, planned, done, floors } = dungeonInfo(), z = G_ZONES[d.zi], days = 7 - ((parse(today()).getDay() + 6) % 7);
  const team = teamOf(L, gstate().gear);
  return `
  <div class="card dungeon-head" style="--z1:${z[1]};--z2:${z[2]}">
    <span class="label">Donjon de la semaine</span>
    <b class="boss-name" style="margin:4px 0 2px">${G_DUNGEONS[d.zi]}</b>
    <span class="small">${days > 1 ? `Encore ${days} jours` : 'Dernier jour'} · ${d.cleared.length} / 5 étages vaincus</span>
    <div class="bar" style="margin-top:10px"><i style="width:${Math.min(1, done / floors[4].need) * 100}%"></i></div>
    <span class="small">${done} quête${done > 1 ? 's' : ''} terminée${done > 1 ? 's' : ''} cette semaine sur ${planned} prévues</span>
  </div>
  <p class="muted small" style="margin-top:10px">Chaque étage s'ouvre avec tes quêtes de la semaine. Au sommet, un coffre légendaire. Tu peux retenter un étage autant que tu veux : les bonus du jour et les talents aident. Le donjon change lundi.</p>
  ${floors.slice().reverse().map(f => { const foes = dungeonFoes(d, f); return `<div class="list-item floor ${f.cleared ? 'cleared' : f.open ? 'open' : 'locked'} ${f.boss ? 'boss' : ''}">
    <span class="floor-n">${f.i + 1}</span>
    <span class="floor-foes">${foes.map(x => foeImg(x.file, x.icon)).join('')}</span>
    <span class="t"><b>${f.boss ? `Boss : ${z[5]} Gardien du donjon` : `Étage ${f.i + 1}`}</b><br><span class="muted small">${f.cleared ? '✓ Vaincu' : f.open ? `Puissance conseillée ~${Math.round(power(foes) * 1.05)}` : `🔒 ${f.need} quête${f.need > 1 ? 's' : ''} cette semaine (${done} / ${f.need})`} · ${f.boss ? '👑 Coffre légendaire' : `${f.gold} 🪙`}</span></span>
    ${f.cleared ? '<span class="chip good">✓</span>' : f.open && (f.i === 0 || floors[f.i - 1].cleared) ? `<button class="btn primary" style="padding:9px 12px" data-act="dungeonFight" data-id="${f.i}">Combattre</button>` : f.open ? '<span class="chip">Étage précédent</span>' : '<span class="chip">🔒</span>'}
  </div>`; }).join('')}
  <p class="muted small" style="margin-top:10px">Ta puissance : ⚔️ ${power(team)}</p>`;
}

function viewTalents(L, s) {
  const pts = talentPoints(L), free = pts - talentSpent();
  return `
  <div class="card">
    <div class="row between"><span class="label">Points de talent</span><span class="chip ${free ? 'xp' : ''}">${free} à placer · ${pts} au total</span></div>
    <p class="muted small" style="margin-top:6px">Chaque niveau gagné dans la vraie vie donne un point. La 2e rangée d'une branche s'ouvre après ${TALENT_ROW2} points placés dans sa 1re rangée.</p>
  </div>
  ${Object.entries(G_BRANCHES).map(([br, [bi, bn]]) => { const sp = branchSpent(br); return `<div class="card talent-branch">
    <div class="row between"><span class="label">${bi} ${bn}</span><span class="chip">${sp} pt${sp > 1 ? 's' : ''}</span></div>
    <div class="talents">${G_TALENTS.filter(t => t[1] === br).map((t, j) => {
      const [id, , icon, name, max, per, desc] = t, r = tRank(id), locked = j >= 2 && G_TALENTS.filter(x => x[1] === br).slice(0, 2).reduce((a, x) => a + tRank(x[0]), 0) < TALENT_ROW2;
      const can = free > 0 && r < max && !locked;
      return `<button class="talent ${r ? 'on' : ''} ${r === max ? 'max' : ''} ${locked ? 'locked' : ''}" data-act="talentUp" data-id="${id}" ${can ? '' : 'disabled'}>
        <span class="t-ico">${locked ? '🔒' : icon}</span><b>${name}</b><span class="t-rank">${r} / ${max}</span>
        <span class="small muted">${desc.replace('{v}', r ? r * per : per)}${r && r < max ? ` · prochain : ${(r + 1) * per}` : ''}</span></button>`;
    }).join('')}</div></div>`; }).join('')}
  ${talentSpent() ? `<button class="btn block" style="margin-top:12px" data-act="talentReset" ${s.coins >= TALENT_RESET ? '' : 'disabled'}>↩️ Redistribuer les points · ${TALENT_RESET} 🪙</button>` : ''}`;
}

function equipItem(item) {
  const g = gstate(), old = equippedFor(item);
  if (old) g.earned += Math.floor(old.price / 4);
  if (item.comp) (g.comp[item.comp] ||= { xp: 0, weapon: null }).weapon = item; else g.gear[item.slot] = item;
  arena.battle = null;
  return old;
}
Object.assign(actions, {
  gameTab: id => { ui.game = id; render(); },
  petPick: sp => petNameSheet(sp),
  petName: () => petNameSheet(),
  dungeonFight: i => {
    const { d, floors } = dungeonInfo(), f = floors[+i], g = gstate(), L = compute().level;
    if (!f || !f.open || f.cleared || (f.i && !floors[f.i - 1].cleared)) return;
    d.tries++;
    const team = teamOf(L, g.gear), b = new Battle(f.boss ? 10 : f.n * 10 + 1, team, 'dg' + d.wk + f.i + ':' + d.tries, dungeonFoes(d, f)).run();
    const left = b.allies.filter(u => u.alive).length, z = G_ZONES[d.zi];
    if (b.win) {
      d.cleared.push(f.i);
      if (f.boss) g.chests.push({ id: uid(), src: 'dungeon', d: today() }); else g.earned += f.gold;
    }
    save(); render();
    openSheet(`<div class="quiz-end"><span class="quiz-big">${b.win ? (f.boss ? '👑' : '⚔️') : '💀'}</span>
      <h2>${b.win ? (f.boss ? 'Donjon conquis !' : `Étage ${f.i + 1} vaincu`) : 'Défaite'}</h2>
      <p class="muted">${b.win ? `En ${Math.round(b.t)} s · ${left} / ${team.length} héros debout` : `Ton équipe est tombée après ${Math.round(b.t)} s.`}</p>
      <p style="margin-top:10px;font-weight:700">${b.win ? (f.boss ? `${z[5]} Le Gardien est terrassé. Le coffre légendaire t'attend dans l'onglet Équipe.` : `+${f.gold} 🪙`) : 'Renforce-toi et retente : termine des quêtes pour activer les bonus du jour, place tes talents ou améliore ton équipement.'}</p></div>
      <div class="actions">${!b.win ? `<button class="btn" data-act="dungeonFight" data-id="${f.i}">Retenter</button>` : ''}<button class="btn primary" data-act="close">${b.win ? 'Continuer' : 'Fermer'}</button></div>`);
    try { navigator.vibrate?.(b.win ? [40, 60, 40] : 200); } catch (e) { /* vibration indisponible */ }
  },
  talentUp: id => {
    const t = talentOf(id), g = gstate(), L = compute().level;
    if (talentPoints(L) - talentSpent() <= 0 || tRank(id) >= t[4]) return;
    (g.talents ||= {})[id] = tRank(id) + 1; save(); render();
    try { navigator.vibrate?.(15); } catch (e) { /* vibration indisponible */ }
  },
  talentReset: () => {
    const g = gstate();
    if (compute().coins < TALENT_RESET || !confirm(`Redistribuer tous tes points de talent pour ${TALENT_RESET} 🪙 ?`)) return;
    g.talents = {}; g.spent += TALENT_RESET; save(); render(); toast('🌳 Points de talent récupérés');
  },
  trainComp: id => {
    const g = gstate(), c = g.comp[id] ||= { xp: 0, weapon: null }, lv = compLevel(c.xp), cost = trainCost(lv.level), sp = G_SUPPORTS.find(x => x.id === id);
    if (compute().coins < cost || lv.capped) return;
    g.spent += cost; c.xp += Math.ceil(lv.need * 0.3);
    const after = compLevel(c.xp).level;
    arena.battle = null; save(); render();
    toast(after > lv.level ? `${sp.icon} ${sp.name} passe niveau ${after}` : `${sp.icon} ${sp.name} s'entraîne : +${Math.ceil(lv.need * 0.3)} XP`, after > lv.level);
  },
  openChest: id => {
    const g = gstate(), c = g.chests.find(x => x.id === id);
    if (!c) return;
    const it = makeLoot(compute().level, seeded('chest' + c.id), c.src !== 'perfect', c.src === 'dungeon');
    g.chests = g.chests.filter(x => x !== c); g.loot.unshift(it);
    save(); render(); toast(`${c.src === 'boss' ? '💀' : c.src === 'dungeon' ? '👑' : '🎁'} ${it.name} (${G_TIERS[it.tier][0]})${Object.keys(it.fx).length ? ' · ' + fxText(it.fx) : ''}`, true);
  },
  equipLoot: i => {
    const g = gstate(), it = g.loot[+i];
    if (!it) return;
    const old = equippedFor(it);
    if (old && !confirm(`Équiper « ${it.name} » ? Ton ${old.name} sera revendu ${Math.floor(old.price / 4)} pièces.`)) return;
    g.loot.splice(+i, 1); equipItem(it);
    save(); render(); toast(`${slotInfo(it)[2]} ${it.name} équipé`, true);
  },
  sellLoot: i => {
    const g = gstate(), it = g.loot[+i];
    if (!it) return;
    g.loot.splice(+i, 1); g.earned += Math.floor(it.price / 2);
    save(); render(); toast(`+${Math.floor(it.price / 2)} 🪙 : ${it.name} vendu`);
  },
  buyGear: i => {
    const g = gstate(), it = g.stock[+i], s = compute();
    if (!it || it.sold || s.coins < it.price) return;
    const old = equippedFor(it);
    if (!confirm(`Acheter « ${it.name} » pour ${it.price} pièces ?${old ? ` Ton ${old.name} sera revendu ${Math.floor(old.price / 4)} pièces.` : ''}`)) return;
    g.spent += it.price;
    const { sold, ...item } = it;
    equipItem(item); it.sold = true; // la nouvelle équipe entre en jeu au prochain combat
    save(); render(); toast(`${slotInfo(it)[2]} ${it.name} équipé`, true);
  },
  reroll: () => {
    const g = gstate(), L = compute().level, cost = rerollCost(L);
    if (compute().coins < cost) return;
    g.spent += cost; g.rerolls = (g.rerolls || 0) + 1;
    ensureStock(true); render();
  },
});
