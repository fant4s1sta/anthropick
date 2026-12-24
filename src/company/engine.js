import { catalog } from '../game/deck.js';
import { events } from './events.js';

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
    title: '企业 API',
    detail: '每月收 22 万保底款，独占 1 个机柜，个人用户容量少 6 万。',
    reserved: 1,
    contract: 22,
    cost: 0,
    growth: 0,
    research: 0,
  },
];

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
  launch: {
    label: '发布新模型',
    cost: 10,
    effect: { model: 1, research: -100, users: 4, reputation: 5 },
  },
  rest: { label: '全员双休', cost: 7, effect: { morale: 20 } },
  raise: { label: '新一轮融资', cost: -60, tip: '持股 −15%', effect: { equity: -15 } },
};
export function reason(s, key) {
  const p = projects[key];
  if (!p || s.phase !== 'plan') return '不可用';
  if (s.plans.includes(key)) return '已执行';
  if (s.plans.length >= 2) return '行动用完';
  if (p.count && s[p.count] >= 8) return '已满编';
  if (key === 'train' && (s.research >= 100 || s.model === 4)) return '研发已满';
  if (key === 'launch' && s.model === 4) return '已到顶级';
  if (key === 'launch' && s.research < 100) return '研发需 100';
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
  const ids = events.map((_, i) => i);
  const news = Array.from({ length: 12 }, () => ids.splice(Math.floor(rng() * ids.length), 1)[0]);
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
function start(news, tickets) {
  return {
    news,
    tickets,
    month: 1,
    phase: 'plan',
    price: 1,
    focus: 0,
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
  const revenue = subscriptions + contract;
  const payroll = 4 * s.engineers + 3 * s.support;
  const compute = 4 * s.servers + Math.ceil(served * (0.6 + 0.15 * (s.model - 1)));
  const rent = 6;
  const profit = revenue - payroll - compute - rent - productCost;
  const change = {
    users:
      price.growth +
      growth +
      (s.model - 1) +
      Math.floor((s.reputation - 50) / 22) -
      Math.ceil(queue * 0.6),
    reputation: price.rep + (backlog ? -Math.ceil(backlog / 3) : 2) - Math.min(18, queue * 2),
    morale: (backlog ? -Math.ceil(backlog / 2) : 2) - (queue ? 5 : 0),
    research: s.model === 4 ? 0 : s.engineers * (s.morale < 35 ? 3 : 6) + research,
  };
  const next = apply({ ...s, profit }, change);
  const quarter = s.month % 3 === 0;
  const bonus = quarter && goalFor(s).test(next) ? 18 : 0;
  return {
    subscriptions,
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
  if (s.model >= 3 && s.users >= 24 && s.reputation >= 65 && s.profit > 0) return 'listed';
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
  const item = {
    ...f,
    month: s.month,
    price: s.price,
    focus: s.focus,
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
  if (s.phase === 'strategy' && /^focus[012]$/.test(id)) {
    next = { ...s, focus: Number(id.at(-1)), phase: 'plan' };
  } else if (s.phase === 'plan') {
    if (id === 'undo') {
      const log = s.log.slice();
      const i = log.findLastIndex((a) => Object.hasOwn(projects, a));
      if (!s.plans.length || i < 0) return s;
      log.splice(i, 1);
      return replay(s.news, s.tickets, log);
    }
    if (/^price[012]$/.test(id)) {
      const price = Number(id.at(-1));
      if (price === s.price) return s;
      // 同一个月的调价仅保留最终选择。
      const n = s.log.lastIndexOf('continue') + 1;
      const log = [...s.log.slice(0, n), ...s.log.slice(n).filter((a) => !a.startsWith('price'))];
      if (price !== (s.history.at(-1)?.price ?? 1)) log.push(id);
      return { ...s, price, log };
    }
    if (id === 'meeting') next = { ...s, phase: 'event' };
    else if (Object.hasOwn(projects, id) && !reason(s, id)) {
      const p = projects[id];
      next = apply({ ...s, cash: s.cash - p.cost, plans: [...s.plans, id] }, p.effect);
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
          choice: null,
          focus: newQuarter ? 0 : s.focus,
          phase: newQuarter ? 'strategy' : 'plan',
        };
  }
  return next ? { ...next, log: [...s.log, id] } : s;
}

function replay(news, tickets, log) {
  let s = start(news, tickets);
  for (const id of log) {
    if (id === 'undo') return null;
    const next = stepCompany(s, id);
    if (next === s) return null;
    s = next;
  }
  return s;
}
export const snapshotCompany = ({ news, tickets, log }) => ({ v: 1, news, tickets, log });
export function restoreCompany(data) {
  // 每月最多一次调价、两次投入及四步结算，另有三次季度选择。
  if (!data || data.v !== 1 || !Array.isArray(data.log) || data.log.length > 12 * 7 + 3)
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
  return replay(data.news, data.tickets, data.log);
}
