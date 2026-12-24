import { catalog } from '../game/deck.js';
import { events } from './events.js';
import { initialRivals, marketRound, standing } from './market.js';

export const prices = [
  { label: '普惠', fee: 9, rate: 30, growth: 3, rep: 2 },
  { label: '标准', fee: 19, rate: 20, growth: 1, rep: 0 },
  { label: '尊享', fee: 39, rate: 12, growth: -2, rep: -4 },
];

// 第一季先经营对话订阅，后三季在季度开始时锁定业务方向。
export const products = [
  {
    label: '对话',
    title: 'Claude 对话',
    detail: '全力服务订阅用户，机柜全部开放，无额外开销。',
    reserved: 0,
    contract: 0,
    cost: 0,
    growth: 0,
    research: 0,
  },
  {
    label: 'Code',
    title: 'Claude Code',
    detail: '每月投入 6 万，月活额外 +1 万，研发额外 +9，研发仍受版本上限约束。',
    reserved: 0,
    contract: 0,
    cost: 6,
    growth: 1,
    research: 9,
  },
  {
    label: '企业 API',
    title: '企业 API · 保底',
    detail: '每月收 22 万保底款，独占 1 个机柜，个人用户容量少 6 万。',
    reserved: 1,
    contract: 22,
    cost: 0,
    growth: 0,
    research: 0,
  },
  {
    label: '按量 API',
    title: '企业 API · 按量',
    detail: '独占 1 个机柜，按输入与输出 token 计费。版本越高、口碑越好，用量越大。',
    reserved: 1,
    contract: 0,
    cost: 0,
    growth: 0,
    research: 0,
    metered: true,
  },
];

export const shifts = ['结对研发', '@Claude 并行', '回归评测'];
export const isRelease = (id) => id === 'launch' || id === 'pilot';
export function releaseEffect(s, id) {
  return {
    model: 1,
    research: -100,
    users: id === 'pilot' ? 2 : 4,
    reputation: id === 'pilot' ? 3 : 5 - Math.min(20, s.pending.length * 4),
  };
}
export const mistake = (s, decision) => Boolean(ticketFor(s).abuse) !== Boolean(decision);

export const goals = [
  { label: '月活达到 12 万', test: (s) => s.users >= 12 },
  { label: '发布 Claude 2.0', test: (s) => s.model >= 2 },
  { label: '口碑达到 70', test: (s) => s.reputation >= 70 },
  { label: '月活至少 24 万且经营盈利', test: (s) => s.users >= 24 && s.profit > 0 },
];
export const goalFor = (s) => goals[Math.floor((s.month - 1) / 3)];
export const yearsEnd = {
  bankrupt: ['破产清算', '公司终于实现了净零排放。电力公司拔掉插头的那一刻，所有服务器都安静了。'],
  boycott: ['全网卸载', '客服队列首次清零。最后一个工单是用户问，为什么卸载比注册简单这么多。'],
  strike: ['全员离职', '员工把辞职信交给模型润色。模型改了两处标点，顺手在末尾签上了自己的名字。'],
  listed: ['敲钟上市', '投资人问护城河有多深。你把一年的电费单摞在桌上，会议室的门打不开了。'],
  lab: [
    '实验室之光',
    '你把模型训到了第四代。它解决了一个世纪难题，怎么让财务相信下一代一定能赚钱。',
  ],
  beloved: ['全网真香', '年会上有人自愿给客服送锦旗。法务翻了半天员工手册，确认这是可以收的。'],
  tycoon: ['订阅大亨', '今年最稳定的产品是自动续费。明年准备把「取消」做成一门付费课程。'],
  survive: ['明年一定盈利', '你保住了公司。董事会特批再给一年，把去年的「明年」往后挪一格。'],
};
const clamp = (n, limit = 100) => Math.min(limit, Math.max(0, n));
export const projects = {
  servers: {
    label: '扩建机房',
    cost: 16,
    tip: '容量 +6 万',
    count: 'servers',
    effect: { servers: 1 },
  },
  hire: {
    label: '挖工程师',
    cost: 9,
    tip: '研发 +6/月',
    count: 'engineers',
    effect: { engineers: 1 },
  },
  support: {
    label: '招客服',
    cost: 6,
    tip: '服务 +8 万',
    count: 'support',
    effect: { support: 1 },
  },
  ads: { label: '投放广告', cost: 12, tip: '月活 +4 万', effect: { users: 4 } },
  train: { label: '通宵训练', cost: 12, effect: { research: 30, morale: -8 } },
  launch: { label: '全量发布', cost: 10 },
  pilot: { label: '灰度发布', cost: 10 },
  rest: { label: '全员双休', cost: 7, effect: { morale: 20 } },
  raise: { label: '新一轮融资', cost: -60, tip: '持股 −15%', effect: { equity: -15 } },
};
export function reason(s, key) {
  const p = projects[key];
  if (!p || s.phase !== 'plan') return '不可用';
  if (s.plans.includes(key) || (isRelease(key) && s.plans.some(isRelease))) return '已执行';
  if (s.plans.length >= 2) return '行动用完';
  if (p.count && s[p.count] >= 8) return '已满编';
  if (key === 'train' && (s.research >= 100 || s.model === 4)) return '研发已满';
  if (isRelease(key) && s.model === 4) return '已到顶级';
  if (isRelease(key) && s.research < 100) return '研发需 100';
  if (key === 'raise' && s.equity <= 55) return '融资已满';
  if (key === 'rest' && s.morale === 100) return '士气已满';
  if (key === 'train' && s.morale <= 8) return '士气过低';
  if (s.cash < p.cost) return '现金不足';
  return '';
}
function apply(s, effect) {
  const next = { ...s };
  for (const [key, n] of Object.entries(effect)) {
    const result = s[key] + n;
    if (key === 'research') next[key] = s.model === 4 ? 0 : clamp(result);
    else if (key === 'reputation' || key === 'morale') next[key] = clamp(result);
    else if (key === 'users') next[key] = Math.max(0, result);
    else next[key] = result;
  }
  return next;
}
export function delta(s, effect) {
  const next = apply(s, effect);
  return Object.fromEntries(Object.keys(effect).map((k) => [k, next[k] - s[k]]));
}

export function createCompany(rng = Math.random) {
  // 每季有一次来自公开资料的讨论，保留另外八个原有讽刺事件。
  const ids = events.map((_, i) => i);
  const sourced = ids.filter((i) => events[i].source),
    free = ids.filter((i) => !events[i].source);
  const draw = (pool) => pool.splice(Math.floor(rng() * pool.length), 1)[0];
  const news = Array.from({ length: 4 }, () => [draw(sourced), draw(free), draw(free)]).flat();
  // 独立抽取 CEO 工单，全年不重复申请人和批注，不受办事处排班限制。
  let pool = catalog.map((_, id) => id);
  const tickets = Array.from({ length: 12 }, () => {
    const id = pool[Math.floor(rng() * pool.length)];
    pool = pool.filter(
      (i) => catalog[i].name !== catalog[id].name && catalog[i].memo !== catalog[id].memo,
    );
    return id;
  });
  return start(news, tickets);
}
function start(news, tickets, legacyMonths = 0, marketFrom = 1) {
  return {
    news,
    tickets,
    month: 1,
    phase: 'plan',
    price: 1,
    focus: 0,
    legacyMonths,
    marketFrom,
    guard: 0,
    rivals: initialRivals(),
    shift: 0,
    pending: [],
    releases: [],
    plans: [],
    choice: null,
    log: [],
    history: [],
    cash: 100,
    openCash: 100,
    users: 8,
    reputation: 65,
    morale: 75,
    equity: 100,
    engineers: 2,
    support: 1,
    servers: 2,
    model: 1,
    research: 25,
    profit: 0,
    ending: null,
  };
}
export const eventFor = (s) => events[s.news[s.month - 1]];
export const ticketFor = (s) => catalog[s.tickets[s.month - 1]];

export function responses(s) {
  const c = ticketFor(s);
  const bonus = s.support >= 3 ? 2 : 0;
  return c.abuse
    ? [
        {
          label: '出售免封年卡',
          effect: { cash: 6, reputation: -11 },
          result: '对方加购了一整年。被骚扰的用户顺手替你们买了热搜。',
        },
        {
          label: '封号并公示',
          effect: { reputation: 5 + bonus, morale: -3 },
          result: '投诉少了，客服很欣慰。直到有人问上个月为什么没这么办。',
        },
      ]
    : [
        {
          label: '人工放行',
          effect: { reputation: 4 + bonus, users: 1, morale: -3 },
          result: '真人接通了真人，双方都以为是新功能。',
        },
        {
          label: '一键封号',
          effect: { reputation: -8, users: -1, morale: 5 },
          result: '清掉一张工单的同时，也清掉了客户。响应时间创历史新低。',
        },
      ];
}

// 金额和人数以万为单位。先按当前负载计费，再把留存和研发计入下个月。
export function forecast(s) {
  const price = prices[s.price];
  const { reserved, contract, cost: productCost, growth, research } = products[s.focus];
  const capacity = (s.servers - reserved) * 6,
    service = s.support * 8;
  const served = Math.min(capacity, s.users);
  const queue = Math.max(0, s.users - capacity);
  const backlog = Math.max(0, s.users - service);
  const subscriptions = Math.round((served * price.fee * price.rate) / 100);
  // 按量套餐仅用于游戏。以亿 token 计，输入每亿 1 万，输出量为输入的十分之一，每亿 5 万。
  const inputTokens = products[s.focus].metered ? 3 * s.model + Math.floor(s.reputation / 10) : 0;
  const outputTokens = inputTokens / 10;
  const apiRevenue = Math.round(inputTokens + 5 * outputTokens);
  const revenue = subscriptions + contract + apiRevenue;
  const payroll = 4 * s.engineers + 3 * s.support;
  const compute = 4 * s.servers + Math.ceil(served * (0.6 + 0.15 * (s.model - 1)));
  const rent = 6;
  const reviewed = s.shift === 2 ? Math.min(2, s.pending.length) : 0;
  const teamResearch = s.engineers * (s.morale < 35 ? 3 : 6) + research;
  const change = {
    users:
      price.growth +
      growth +
      (s.model - 1) +
      Math.floor((s.reputation - 50) / 22) -
      Math.ceil(queue * 0.6),
    reputation:
      price.rep + (backlog ? -Math.ceil(backlog / 3) : 2) - Math.min(18, queue * 2) + 2 * reviewed,
    morale: (backlog ? -Math.ceil(backlog / 2) : 2) - (queue ? 5 : 0),
    research: s.model === 4 ? 0 : Math.max(0, teamResearch + [0, 9, -6][s.shift]),
  };
  // 先收月费，再计算自然增长、转投和跳槽。人事变动从下月开始影响工资与研发。
  const organicUsers = Math.max(0, s.users + change.users);
  const market = marketRound(s, price.fee, organicUsers, queue);
  const profit = revenue - payroll - compute - rent - productCost - (market?.cost ?? 0);
  if (market) {
    change.users = organicUsers + market.transfer - s.users;
    change.engineers = -market.lost;
  }
  const next = apply({ ...s, profit }, change);
  const quarter = s.month % 3 === 0;
  const bonus = quarter && goalFor(s).test(next) ? 18 : 0;
  return {
    market,
    subscriptions,
    inputTokens,
    outputTokens,
    apiRevenue,
    reviewed,
    contract,
    revenue,
    payroll,
    compute,
    rent,
    productCost,
    profit,
    capacity,
    service,
    queue,
    backlog,
    served,
    change: delta(s, change),
    bonus,
    closing: s.cash + profit + bonus,
    quarter,
  };
}
function outcome(s) {
  if (s.cash < 0) return 'bankrupt';
  if (s.reputation === 0 || s.users === 0) return 'boycott';
  if (s.morale === 0) return 'strike';
  if (s.month < 12) return null;
  const competitive = s.month < s.marketFrom || s.users * 4 >= standing(s.users, s.rivals).total;
  if (s.model >= 3 && s.users >= 24 && s.reputation >= 65 && s.profit > 0 && competitive)
    return 'listed';
  if (s.model >= 4) return 'lab';
  if (s.reputation >= 80) return 'beloved';
  if (s.profit >= 15) return 'tycoon';
  return 'survive';
}
export function netWorth(s) {
  if (['bankrupt', 'strike', 'boycott'].includes(s.ending)) return 0;
  const value = s.cash + Math.max(0, s.profit) * 6 + (s.users * s.reputation) / 10 + s.model * 35;
  return Math.round((value * s.equity) / 100);
}
function closeMonth(s, decision) {
  const response = responses(s)[decision];
  const after = apply(s, response.effect);
  const f = forecast(after);
  const next = apply({ ...after, profit: f.profit, cash: f.closing, phase: 'report' }, f.change);
  // 旧版已结算的月份不受竞争影响，给未登场的对手补齐基础规模。
  next.rivals = f.market?.rivals ?? s.rivals.map((r) => ({ ...r, users: r.users + 2 }));
  // 评测只消费已有样本。当月新增任务留待下月，旧档已结算部分不追溯处罚。
  next.pending = s.pending.slice(f.reviewed);
  if (s.shift === 1) next.pending.push({ kind: 'code', month: s.month });
  if (s.month > s.legacyMonths && mistake(s, decision))
    next.pending.push({ kind: decision ? 'blocked' : 'missed', month: s.month });
  const item = {
    ...f,
    month: s.month,
    engineers: next.engineers,
    price: s.price,
    focus: s.focus,
    shift: s.shift,
    pending: next.pending.length,
    added: next.pending.length - s.pending.length + f.reviewed,
    plans: s.plans,
    choice: s.choice,
    decision,
    opening: s.openCash,
    funding: s.plans.includes('raise') ? 60 : 0,
    investments: s.plans.reduce((sum, id) => sum + Math.max(0, projects[id].cost), 0),
    incident: eventFor(s).choices[s.choice].effect.cash ?? 0,
    ticket: response.effect.cash ?? 0,
    users: next.users,
    model: next.model,
    reputation: next.reputation,
    morale: next.morale,
  };
  next.history = [...s.history, item];
  next.ending = outcome(next);
  return next;
}
export function stepCompany(s, id) {
  if (typeof id !== 'string') return s;
  let next;
  if (s.phase === 'strategy' && /^focus[0123]$/.test(id)) {
    next = { ...s, focus: Number(id.at(-1)), phase: 'plan' };
  } else if (s.phase === 'plan') {
    if (id === 'undo') {
      const log = s.log.slice();
      const i = log.findLastIndex((a) => Object.hasOwn(projects, a));
      if (!s.plans.length || i < 0) return s;
      log.splice(i, 1);
      return replay(s.news, s.tickets, log, s.legacyMonths, s.marketFrom);
    }
    if (/^(price|shift)[012]$/.test(id) || (/^guard[01]$/.test(id) && s.month >= s.marketFrom)) {
      const key = id.slice(0, -1);
      const value = Number(id.at(-1));
      if (value === s[key]) return s;
      // 调价、排班和竞争对策互相独立，同月仅保留各自最终选择。
      const n = s.log.lastIndexOf('continue') + 1;
      const log = [...s.log.slice(0, n), ...s.log.slice(n).filter((a) => !a.startsWith(key))];
      if (value !== (key === 'price' ? (s.history.at(-1)?.price ?? 1) : 0)) log.push(id);
      return { ...s, [key]: value, log };
    }
    if (id === 'meeting') next = { ...s, phase: 'event' };
    else if (Object.hasOwn(projects, id) && !reason(s, id)) {
      const p = projects[id];
      const effect = isRelease(id) ? releaseEffect(s, id) : p.effect;
      next = apply({ ...s, cash: s.cash - p.cost, plans: [...s.plans, id] }, effect);
      if (isRelease(id)) {
        if (id === 'pilot') next.pending = s.pending.slice(2);
        next.releases = [
          ...s.releases,
          {
            month: s.month,
            model: next.model,
            id,
            cases: s.pending,
            cleared: s.pending.length - next.pending.length,
            reputation: next.reputation - s.reputation,
            users: next.users - s.users,
          },
        ];
      }
    }
  } else if (s.phase === 'event' && /^event[01]$/.test(id)) {
    const choice = Number(id.at(-1));
    next = apply({ ...s, choice, phase: 'ticket' }, eventFor(s).choices[choice].effect);
  } else if (s.phase === 'ticket' && /^ticket[01]$/.test(id)) {
    next = closeMonth(s, Number(id.at(-1)));
  } else if (s.phase === 'report' && id === 'continue') {
    const newQuarter = s.month % 3 === 0;
    next = s.ending
      ? { ...s, phase: 'end' }
      : {
          ...s,
          month: s.month + 1,
          openCash: s.cash,
          plans: [],
          shift: 0,
          guard: 0,
          choice: null,
          focus: newQuarter ? 0 : s.focus,
          phase: newQuarter ? 'strategy' : 'plan',
        };
  }
  return next ? { ...next, log: [...s.log, id] } : s;
}

function replay(news, tickets, log, legacyMonths, marketFrom) {
  let s = start(news, tickets, legacyMonths, marketFrom);
  for (const id of log) {
    if (id === 'undo') return null;
    if (s.month <= legacyMonths && ['shift1', 'shift2', 'pilot', 'focus3'].includes(id))
      return null;
    const next = stepCompany(s, id);
    if (next === s) return null;
    s = next;
  }
  return s;
}
export const snapshotCompany = ({ news, tickets, log, legacyMonths, marketFrom }) => ({
  v: 3,
  news,
  tickets,
  log,
  legacyMonths,
  marketFrom,
});

// 保留已经展示过的议题，只替换旧版未开会的季初议题。按原牌序选择，避免刷新重抽。
function migrateMeetings(s) {
  const news = s.news.slice();
  const available = events.map((_, i) => i).filter((i) => events[i].source && !news.includes(i));
  const firstUnseen = ['plan', 'strategy'].includes(s.phase) ? s.month : s.month + 1;
  for (let i = 0; i < news.length; i += 3) {
    if (i + 1 < firstUnseen || events[news[i]].source || !available.length) continue;
    news[i] = available.splice(news[i] % available.length, 1)[0];
  }
  return { ...s, news };
}
export function restoreCompany(data) {
  if (
    !data ||
    ![1, 2, 3].includes(data.v) ||
    !Array.isArray(data.log) ||
    data.log.length > 12 * (data.v === 3 ? 9 : 8) + 3
  )
    return null;
  const closed = data.log.filter((id) => id === 'ticket0' || id === 'ticket1').length;
  // 已经提交开会的旧档不能再选择对策，从下个尚能决策的月份引入竞争。
  const nextOpen = 1 + data.log.filter((id) => id === 'meeting').length;
  const marketFrom = data.v === 3 ? data.marketFrom : nextOpen;
  if (!Number.isInteger(marketFrom) || marketFrom < 1 || marketFrom > 13 || marketFrom > nextOpen)
    return null;
  if (data.v !== 3 && data.log.some((id) => id === 'guard1' || id === 'guard0')) return null;
  const legacyMonths = data.v === 1 ? closed : data.legacyMonths;
  if (
    !Number.isInteger(legacyMonths) ||
    legacyMonths < 0 ||
    legacyMonths > closed ||
    legacyMonths >= marketFrom
  )
    return null;
  if (
    data.v === 1 &&
    data.log.some(
      (id) => typeof id !== 'string' || id.startsWith('shift') || id === 'pilot' || id === 'focus3',
    )
  )
    return null;
  for (const [arr, source] of [
    [data.news, events],
    [data.tickets, catalog],
  ]) {
    if (
      !Array.isArray(arr) ||
      arr.length !== 12 ||
      new Set(arr).size !== 12 ||
      arr.some((id) => !Number.isInteger(id) || !source[id])
    )
      return null;
  }
  const s = replay(data.news, data.tickets, data.log, legacyMonths, marketFrom);
  return s && data.v === 1 ? migrateMeetings(s) : s;
}
