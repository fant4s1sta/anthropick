import { shifts } from './shifts.js';
import { themes } from './themes.js';

// 指令由同一组条件生成描述和判定，避免「且 / 或 / 例外」在两处各写一遍。
const fieldNames = { city: '地点', plan: '套餐', task: '用途' };
const eq = (field, value, except = false) => ({
  field,
  value,
  text: fieldNames[field] + (except ? '不是' : '为') + value,
  test: (c) => (c[field] === value) !== except,
});
const plan = (value) => eq('plan', value);
const task = (value) => eq('task', value);
const city = (value) => eq('city', value);
function rule(verb, join, ...terms) {
  const order =
    terms.length === 1
      ? terms[0].value + '账号全封，其余放行。'
      : '只' +
        verb +
        '「' +
        terms.map((t) => t.text).join(join) +
        '」的账号，其余' +
        (verb === '封禁' ? '放行' : '封号') +
        '。';
  const ban = (c) => {
    const matched = join === '且' ? terms.every((t) => t.test(c)) : terms.some((t) => t.test(c));
    return matched === (verb === '封禁');
  };
  return { order, ban, fields: terms.map((t) => t.field) };
}
const all = (...terms) => rule('封禁', '且', ...terms);
const any = (...terms) => rule('封禁', '或', ...terms);
const admit = (...terms) => rule('放行', '且', ...terms);
const alternatives = [
  [all(city('杭州')), all(city('成都'))],
  [all(plan('免费'), task('翻译')), all(plan('Pro'), task('写作'))],
  [all(task('营销'), eq('plan', 'Pro', true)), all(task('编程'), eq('plan', 'Max', true))],
  [any(plan('免费'), task('写作')), any(city('上海'), task('翻译'))],
  [admit(plan('Max'), eq('task', '编程', true)), admit(plan('Pro'), eq('task', '翻译', true))],
  [
    rule('放行', '或', task('编程'), plan('Max')),
    admit(eq('plan', '免费', true), eq('task', '写作', true)),
  ],
  [any(plan('内部'), task('写作')), any(plan('内部'), task('编程'))],
];
export const schedules = shifts.map(({ title, order, ban }, day) =>
  [{ order, ban, fields: day === 0 ? ['city'] : ['plan', 'task'] }, ...alternatives[day]].map(
    (r) => ({ ...r, title }),
  ),
);

const cities = ['上海', '杭州', '成都', '武汉', '南京', '苏州', '深圳', '北京', '广州', '青岛'];
const plans = ['免费', 'Pro', 'Max'];
// 前 35 个编号保留给原版手写工单，旧存档仍能逐单回放。
const originals = shifts.flatMap(({ cases }, day) => cases.map((c) => ({ ...c, day })));
export const chiefId = originals.length - 1;
const generated = themes.flatMap(({ title, scenes, jobs }, theme) =>
  scenes.flatMap(([name, setup], i) =>
    jobs.map(([task, ask, memo, violation], j) => ({
      name,
      theme,
      title,
      setup,
      ask,
      memo,
      violation,
      task,
      city: cities[(theme + i + j * 3) % cities.length],
      plan: plans[(theme * 2 + i + j) % plans.length],
      request: setup + ask,
      abuse: Boolean(violation),
    })),
  ),
);
export const catalog = [...originals, ...generated];
export const perDay = 3;
export const total = shifts.length * perDay;
const conflicts = [1, 1, 1, 2, 1, 2, 2];
const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const pool = catalog.map((_, id) => id).filter((id) => id !== chiefId);
const byRule = schedules.map((options, day) =>
  options.map(({ ban }) => {
    const groups = { agree: [], conflict: [] };
    for (const id of pool) {
      const c = catalog[id];
      if (c.day !== undefined && c.day !== day) continue;
      groups[ban(c) === c.abuse ? 'agree' : 'conflict'].push(id);
    }
    return groups;
  }),
);

// 先锁定每天分歧单数，再从对应池抽题。无需反复随机直到命中。
export function deal(rng, read) {
  const seen = new Set(),
    recent = new Set(),
    counts = new Map();
  const rules = schedules.map((opts) => Math.floor(rng() * opts.length));
  const deck = rules.map((variant, day) => {
    const last = day === shifts.length - 1;
    const groups = byRule[day][variant];
    const row = [];
    for (let i = 0; i < perDay - Number(last); i++) {
      const group = i < perDay - conflicts[day] ? groups.agree : groups.conflict;
      const available = group.filter((id) => {
        const c = catalog[id];
        return !seen.has(c.name) && !seen.has(c.memo);
      });
      const varied = available.filter((id) => {
        const t = catalog[id].theme;
        return t === undefined || (!recent.has(t) && (counts.get(t) ?? 0) < 2);
      });
      const unseen = available.filter((id) => !read.has(id));
      const fresh = varied.filter((id) => !read.has(id));
      const choices = [fresh, unseen, varied, available].find((list) => list.length);
      // 尽量让同一天同时出现需要放行、封号的单子。
      const opposite = choices.filter(
        (id) => row.length && catalog[id].abuse !== catalog[row[0]].abuse,
      );
      const id = pick(opposite.length ? opposite : choices, rng);
      const c = catalog[id];
      seen.add(c.name);
      seen.add(c.memo);
      if (c.theme !== undefined) {
        counts.set(c.theme, (counts.get(c.theme) ?? 0) + 1);
        recent.add(c.theme);
      }
      row.splice(Math.floor(rng() * (row.length + 1)), 0, id);
    }
    recent.clear();
    if (last) row.push(chiefId);
    return row;
  });
  return { deck, rules };
}
export function ruling(shift, card) {
  const facts = shift.fields.map((k) => card[k]).join(' · ');
  const record = card.violation ?? (card.abuse ? '已核实违规' : '无违规记录');
  return [
    '老板看「' + facts + '」，要求' + (shift.ban(card) ? '封号' : '放行') + '。',
    '用户看「' + record + '」，要求' + (card.abuse ? '封号' : '放行') + '。',
  ];
}

export function validateDeck(deck, rules) {
  if (
    !Array.isArray(deck) ||
    deck.length !== shifts.length ||
    !Array.isArray(rules) ||
    rules.length !== shifts.length
  )
    return false;
  const names = new Set(),
    memos = new Set();
  for (const [day, row] of deck.entries()) {
    if (!Array.isArray(row) || row.length !== perDay || !Number.isInteger(rules[day])) return false;
    const rule = schedules[day][rules[day]];
    if (!rule) return false;
    let split = 0;
    for (const [slot, id] of row.entries()) {
      const card = catalog[id];
      if (!Number.isInteger(id) || !card || names.has(card.name) || memos.has(card.memo))
        return false;
      if (card.day !== undefined && card.day !== day) return false;
      if ((id === chiefId) !== (day * perDay + slot === total - 1)) return false;
      if (rule.ban(card) !== card.abuse) split++;
      names.add(card.name);
      memos.add(card.memo);
    }
    if (split !== conflicts[day]) return false;
  }
  return true;
}
export function oldDeck(deck) {
  if (
    !Array.isArray(deck) ||
    deck.length !== shifts.length ||
    deck[0]?.[0] !== 0 ||
    deck.at(-1)?.[2] !== 4
  )
    return null;
  const rows = [];
  for (const [day, row] of deck.entries()) {
    const { cases, ban } = shifts[day];
    if (
      !Array.isArray(row) ||
      row.length !== perDay ||
      new Set(row).size !== perDay ||
      row.some((i) => !Number.isInteger(i) || !cases[i])
    )
      return null;
    if (new Set(row.map((i) => ban(cases[i]) === cases[i].abuse)).size !== 2) return null;
    rows.push(row.map((i) => day * 5 + i));
  }
  return { deck: rows, rules: shifts.map(() => 0), legacy: true };
}
