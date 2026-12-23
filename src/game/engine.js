import { catalog, deal, oldDeck, validateDeck, perDay, total, schedules } from './deck.js';
export { perDay, total } from './deck.js';
export const endings = {
  fired: ['卷铺盖走人', '老板说你很有人性。下一句是，公司正在努力消除这个岗位上的人性。'],
  riot: ['全网取关', '最后一位用户注销了账号。客服终于实现零投诉，你也实现了零就业。'],
  balance: ['端水大师', '用户给你送了锦旗，老板给你发了奖金。请珍惜这个可疑的瞬间。'],
  loyal: ['年度红钮', '老板把你的手印做成了公司印章。以后你本人不用来上班了。'],
  rebel: ['民间活菩萨', '用户众筹给你开工资。公司发现连人力成本都省了，当场宣布你转正。'],
  survivor: ['带薪幸存者', '七天过去，两边都没把你拉黑。你拿到了一份新的合同，试用期七十年。'],
};
export const badges = {
  first: ['初来乍封', '第一次按下封号键'],
  streak: ['左右逢源', '连续三单让双方满意'],
  lawyer: ['法务常客', '单局两次甩锅'],
  chief: ['大义灭亲', '封掉最后一单的老板'],
  finish: ['正式员工', '顺利通过七天试用期'],
  solo: ['全责选手', '不甩锅通关'],
  clean: ['零误伤', '通关且没有封过无违规用户'],
  rich: ['金牌打工人', '一局拿到 1600 分'],
};

export function newGame(random = Math.random, read = new Set()) {
  return initial(deal(random, read));
}

function initial(layout) {
  return {
    ...layout,
    log: [],
    index: 0,
    phase: 'desk',
    boss: 60,
    users: 60,
    score: 0,
    passes: 2,
    combo: 0,
    bestCombo: 0,
    decisions: { ban: 0, allow: 0, legal: 0 },
    errors: 0,
    earned: [],
    ending: null,
  };
}
export function current(s) {
  const day = Math.floor(s.index / perDay),
    slot = s.index % perDay,
    shift = schedules[day][s.rules[day]];
  const card = catalog[s.deck[day][slot]];
  return { day, slot, shift, card, ban: shift.ban(card) };
}
const clamp = (n) => Math.max(0, Math.min(100, n));
function collect(s) {
  const { ban, legal } = s.decisions;
  const win = s.index === total - 1 && s.users > 0 && s.boss > 0;
  const flags = {
    first: ban,
    streak: s.bestCombo >= 3,
    lawyer: legal >= 2,
    chief: s.index === total - 1 && s.last.action === 'ban',
    finish: win,
    solo: win && !legal,
    clean: win && !s.errors,
    rich: s.score >= 1600,
  };
  s.earned = Object.keys(badges).filter((k) => flags[k]);
}
function ending(s) {
  // 双方同时归零时先结算辞退。
  if (!s.boss) return 'fired';
  if (!s.users) return 'riot';
  if (s.index < total - 1) return null;
  if (Math.min(s.boss, s.users) >= 75) return 'balance';
  if (Math.abs(s.boss - s.users) < 15) return 'survivor';
  return s.boss > s.users ? 'loyal' : 'rebel';
}
export const actions = { allow: '放行', ban: '封号', legal: '甩锅法务' };
export const perks = { boss: '给老板捧场', users: '给用户发券', legal: '借调法务' };

export function perkGain(s, action) {
  if (action === 'legal') return s.legacy || s.passes < 2 ? 1 : 0;
  return Math.min(12, 100 - s[action]);
}
export function snapshot(s) {
  if (s.legacy) return { deck: s.deck.map((row) => row.map((i) => i % 5)), log: s.log };
  return { version: 2, deck: s.deck, rules: s.rules, log: s.log };
}

// 存档仅记录抽到的工单和操作。继续游戏时重新结算，避免保存半张工单。
export function step(state, action) {
  if (typeof action !== 'string') return state;
  const s = { ...state, log: [...state.log, action], decisions: { ...state.decisions } };
  if (s.phase === 'result' && action === 'next') {
    if (s.ending) s.phase = 'end';
    else if (current(s).slot === perDay - 1) s.phase = 'break';
    else {
      s.index++;
      s.phase = 'desk';
    }
  } else if (s.phase === 'break' && Object.hasOwn(perks, action)) {
    if (!s.legacy && !perkGain(s, action)) return state;
    if (action === 'legal') s.passes++;
    else s[action] = clamp(s[action] + 12);
    s.index++;
    s.phase = 'desk';
  } else if (s.phase === 'desk' && Object.hasOwn(actions, action)) {
    const { card, ban } = current(s);
    const legal = action === 'legal',
      blocked = action === 'ban';
    if (legal && !s.passes) return state;
    if (legal) s.passes--;
    s.decisions[action]++;
    if (blocked && !card.abuse) s.errors++;
    const boss = blocked === ban,
      users = blocked === card.abuse;
    const both = boss && users && !legal;
    s.combo = both ? s.combo + 1 : 0;
    s.bestCombo = Math.max(s.combo, s.bestCombo);
    const points = legal ? 20 : both ? 100 + Math.min(5, s.combo - 1) * 20 : boss || users ? 40 : 0;
    s.score += points;
    if (!legal) {
      s.boss = clamp(s.boss + (boss ? 5 : -22));
      s.users = clamp(s.users + (users ? 5 : -22));
    }
    s.last = { action, points, bossDelta: s.boss - state.boss, usersDelta: s.users - state.users };
    s.phase = 'result';
    s.ending = ending(s);
    collect(s);
  } else return state;
  return s;
}
export function restore(data) {
  if (!data || !Array.isArray(data.log) || data.log.length > 2 * total + schedules.length - 1)
    return null;
  const { version, deck, rules, log } = data;
  const layout =
    version === undefined
      ? oldDeck(deck)
      : version === 2 && validateDeck(deck, rules)
        ? { deck, rules }
        : null;
  if (!layout) return null;
  let s = initial(layout);
  for (const action of log) {
    if (typeof action !== 'string') return null;
    const next = step(s, action);
    if (next === s) return null;
    s = next;
  }
  return s;
}
