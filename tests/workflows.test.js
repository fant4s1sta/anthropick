import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCompany,
  forecast,
  reason,
  restoreCompany,
  snapshotCompany,
  stepCompany as step,
  ticketFor,
} from '../src/company/engine.js';
import { events } from '../src/company/events.js';

const start = () => createCompany(() => 0);
function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}
const run = (s, ...actions) => actions.reduce(step, s);
const resume = (s) => restoreCompany(JSON.parse(JSON.stringify(snapshotCompany(s))));
const judge = (s, correct) => step(s, correct === ticketFor(s).abuse ? 'ticket1' : 'ticket0');

test('新增的十二张有出处的事件每季至少一张，全年不重复', () => {
  for (const event of events.slice(24)) {
    assert.ok(event.source.title.trim() && event.source.fact.trim());
    assert.equal(new URL(event.source.url).protocol, 'https:');
  }
  const rng = seeded(104);
  for (let i = 0; i < 60; i++) {
    const s = createCompany(rng);
    assert.equal(new Set(s.news).size, 12);
    for (let q = 0; q < 12; q += 3) {
      assert.ok(events[s.news[q]].source);
    }
  }
});

test('排班不占行动，反复调整、还原和撤销项目均可回放，开会后锁定', () => {
  const initial = start();
  assert.equal(initial.shift, 0);
  assert.equal(snapshotCompany(initial).v, 3);
  let s = run(initial, 'support', 'hire');
  for (let i = 0; i < 110; i++) {
    s = run(s, 'price' + (i % 3), 'shift' + (i % 3));
  }
  assert.equal(s.plans.length, 2);
  assert.ok(s.log.length <= 4);
  s = run(s, 'shift2', 'price2', 'undo');
  assert.deepEqual(s.plans, ['support']);
  assert.equal(s.shift, 2);
  assert.equal(s.price, 2);
  assert.deepEqual(resume(s), s);
  assert.deepEqual(run(s, 'undo', 'shift0', 'price1'), initial);
  assert.equal(step(s, 'shift3'), s);
  const meeting = step(s, 'meeting');
  assert.equal(step(meeting, 'shift1'), meeting);
  const ticket = step(meeting, 'event0');
  assert.equal(step(ticket, 'shift1'), ticket);
});

test('并行研发额外加九点，满研发也会留下积压，与工单错判独立入队', () => {
  const s = start();
  const parallel = step(s, 'shift1');
  assert.equal(forecast(parallel).change.research, forecast(s).change.research + 9);
  const ticket = run(parallel, 'meeting', 'event0');
  const capped = { ...ticket, research: 100 };
  assert.equal(forecast(capped).change.research, 0);
  assert.equal(judge(capped, true).pending.length, 1);
  const report = judge(ticket, false);
  assert.equal(report.pending.length, 2);
  assert.deepEqual(report.pending[0], { kind: 'code', month: 1 });
  assert.equal(report.history[0].added, 2);
  assert.equal(step(report, 'continue').shift, 0);
  assert.deepEqual(resume(report), report);
  assert.deepEqual(s.pending, []);
});

test('违规放行和无辜封号均记一笔，复核仅清往月积压，不抢跑当月新工单', () => {
  // 0 为正常申请、2 为已核实违规的申请。
  for (const id of [0, 2]) {
    const s = start();
    const ticket = run({ ...s, tickets: [id, ...s.tickets.slice(1)] }, 'meeting', 'event0');
    assert.equal(ticketFor(ticket).abuse, id === 2);
    assert.equal(judge(ticket, true).pending.length, 0);
    const missed = judge(ticket, false);
    const kind = id === 2 ? 'missed' : 'blocked';
    assert.deepEqual(missed.pending, [{ kind, month: 1 }]);
    const review = run(missed, 'continue', 'shift2', 'meeting', 'event0');
    assert.equal(judge(review, true).pending.length, 0);
    const report = judge(review, false);
    assert.equal(report.history[1].reviewed, 1);
    assert.equal(report.history[1].added, 1);
    assert.equal(report.pending.length, 1);
    assert.equal(report.pending[0].month, 2);
  }
});

test('复核班每月最多处理两条，每条增加两点口碑，研发损失有上限', () => {
  const s = { ...start(), reputation: 40, research: 0 };
  const normal = forecast(s);
  const reviewed = step(s, 'shift2');
  for (const n of [0, 1, 2, 4]) {
    const queue = {
      ...reviewed,
      pending: Array.from({ length: n }, (_, i) => ({ kind: 'code', month: i + 1 })),
    };
    const after = forecast(queue);
    assert.equal(after.reviewed, Math.min(2, n));
    assert.equal(after.change.reputation, normal.change.reputation + Math.min(n, 2) * 2);
    assert.equal(after.change.research, normal.change.research - 6);
    assert.equal(queue.pending.length, n);
  }
  assert.equal(forecast({ ...reviewed, morale: 30 }).change.research, 0);
});

test('灰度和全量门槛同价，灰度清理最早两条，全量按积压扣口碑且封顶', () => {
  const base = start();
  for (const move of ['launch', 'pilot']) {
    for (const s of [
      { ...base, research: 99 },
      { ...base, research: 100, model: 4 },
      { ...base, research: 100, cash: 9 },
    ]) {
      assert.ok(reason(s, move));
      assert.equal(step(s, move), s);
    }
  }
  for (const n of [0, 1, 3, 5, 7]) {
    const pending = Array.from({ length: n }, (_, i) => ({ kind: 'code', month: i + 1 }));
    const s = { ...base, research: 100, pending: structuredClone(pending) };
    const pilot = step(s, 'pilot');
    assert.equal(pilot.cash, s.cash - 10);
    assert.equal(pilot.model, s.model + 1);
    assert.equal(pilot.research, 0);
    assert.equal(pilot.users, s.users + 2);
    assert.equal(pilot.reputation, s.reputation + 3);
    assert.deepEqual(pilot.pending, pending.slice(2));
    assert.equal(pilot.releases[0].cleared, Math.min(2, n));
    assert.deepEqual(pilot.releases[0].cases, pending);
    assert.equal(step(pilot, 'launch'), pilot);
    const launch = step(s, 'launch');
    assert.equal(launch.cash, pilot.cash);
    assert.equal(launch.reputation, s.reputation + 5 - Math.min(20, 4 * n));
    assert.equal(launch.users, s.users + 4);
    assert.deepEqual(launch.pending, pending);
    assert.equal(launch.releases[0].cleared, 0);
    assert.deepEqual(s.pending, pending);
  }
});

test('按量 API 锁定一季，收入随模型和口碑变化，不与保底重复计入', () => {
  let s = start();
  for (let i = 0; i < 3; i++) {
    s = step(judge(run(s, i === 1 ? 'servers' : 'support', 'meeting', 'event0'), true), 'continue');
  }
  assert.equal(s.phase, 'strategy');
  const base = forecast(step(s, 'focus0'));
  const fixed = forecast(step(s, 'focus2'));
  const metered = step(s, 'focus3');
  assert.equal(metered.focus, 3);
  assert.equal(step(metered, 'focus2'), metered);
  const api = forecast(metered);
  assert.equal(api.capacity, base.capacity - 6);
  assert.equal(api.capacity, fixed.capacity);
  assert.equal(api.contract, 0);
  assert.equal(fixed.apiRevenue, 0);
  assert.equal(api.inputTokens, 3 * metered.model + Math.floor(metered.reputation / 10));
  assert.equal(api.outputTokens, api.inputTokens / 10);
  assert.equal(api.apiRevenue, Math.round(api.inputTokens + 5 * api.outputTokens));
  assert.equal(api.revenue, api.subscriptions + api.apiRevenue);
  assert.equal(fixed.revenue, fixed.subscriptions + 22);
  const income = (model, reputation) => forecast({ ...metered, model, reputation }).apiRevenue;
  assert.ok(income(4, 90) > income(1, 90));
  assert.ok(income(4, 90) > income(4, 10));
  const closed = judge(run(metered, 'meeting', 'event0'), true);
  const bill = closed.history.at(-1);
  assert.equal(bill.revenue, bill.subscriptions + bill.apiRevenue);
  assert.equal(bill.closing, closed.cash);
  assert.deepEqual(resume(closed), closed);
});

test('全年每月改价、排班、应战并用满行动，灰度可撤回，111 条操作仍能完整还原', () => {
  let s = createCompany(seeded(0));
  const projects = [
    ['servers', 'support'],
    ['support', 'raise'],
    ['servers', 'hire'],
    ['servers', 'support'],
    ['servers', 'train'],
    ['servers', 'support'],
    ['servers', 'support'],
    ['pilot', 'support'],
    ['train', 'rest'],
    ['train', 'pilot'],
    ['train', 'rest'],
    ['support', 'train'],
  ];
  for (const [i, moves] of projects.entries()) {
    if (s.phase === 'strategy') s = step(s, 'focus3');
    assert.equal(s.guard, 0);
    s = run(s, i % 2 ? 'price1' : 'price0', i % 2 ? 'shift2' : 'shift1', 'guard1');
    assert.equal(s.guard, 1);
    for (const move of moves) {
      assert.equal(reason(s, move), '');
      const next = step(s, move);
      if (move === 'pilot') assert.deepEqual(step(next, 'undo'), s);
      s = next;
    }
    s = step(judge(run(s, 'meeting', 'event0'), true), 'continue');
  }
  assert.equal(s.phase, 'end');
  assert.equal(s.log.length, 111);
  for (const bill of s.history) {
    assert.ok(bill.market.cost > 0);
    assert.equal(
      bill.profit,
      bill.revenue - bill.payroll - bill.compute - bill.rent - bill.productCost - bill.market.cost,
    );
  }
  assert.deepEqual(resume(s), s);
});

test('旧版第一季的三次错判和一次发布按原规则回放，新季度启用新版并可再次读档', () => {
  // V1 固定样本。旧版没有复核队列，不应追扣发布口碑。
  const deck = Array.from({ length: 12 }, (_, i) => i);
  const saved = {
    v: 1,
    news: deck,
    tickets: deck,
    log: [
      'train',
      'hire',
      'meeting',
      'event0',
      'ticket1',
      'continue',
      'train',
      'support',
      'meeting',
      'event0',
      'ticket1',
      'continue',
      'launch',
      'servers',
      'meeting',
      'event0',
      'ticket0',
      'continue',
    ],
  };
  const s = restoreCompany(saved);
  assert.equal(restoreCompany({ ...saved, log: ['shift1', ...saved.log] }), null);
  assert.equal(restoreCompany({ ...saved, log: [...saved.log, 'focus3'] }), null);
  assert.equal(
    restoreCompany({
      ...saved,
      log: saved.log.map((move) => (move === 'launch' ? 'pilot' : move)),
    }),
    null,
  );
  assert.equal(s.phase, 'strategy');
  assert.deepEqual(
    [s.month, s.cash, s.users, s.reputation, s.morale, s.model, s.research],
    [4, 55, 15, 44, 68, 2, 30],
  );
  assert.deepEqual(s.pending, []);
  assert.equal(snapshotCompany(s).v, 3);
  assert.equal(snapshotCompany(s).marketFrom, 4);
  assert.equal(snapshotCompany(s).legacyMonths, 3);
  assert.deepEqual(resume(s), s);
  const fresh = judge(run(s, 'focus3', 'shift1', 'meeting', 'event0'), false);
  assert.equal(fresh.pending.length, 2);
  assert.deepEqual(resume(fresh), fresh);
  // 伪造旧版月数不能绕过新版排班、发布或季度定价的结算。
  const snapshot = { v: 2, news: s.news, tickets: s.tickets };
  for (const log of [
    ['shift1', ...s.log],
    ['shift2', ...s.log],
    s.log.map((move) => (move === 'launch' ? 'pilot' : move)),
    [...s.log, 'focus3', 'meeting', 'event0', 'ticket0'],
  ]) {
    const savedV2 = { ...snapshot, log, legacyMonths: 0 };
    assert.ok(restoreCompany(savedV2));
    const legacyMonths = log.includes('focus3') ? 4 : 3;
    assert.equal(restoreCompany({ ...savedV2, legacyMonths }), null);
  }
});

test('升级旧档只更新尚未展示的季初议题，保留开到一半的会议和工单', () => {
  const deck = Array.from({ length: 12 }, (_, i) => i);
  const save = (log) => restoreCompany({ v: 1, news: deck, tickets: deck, log });
  for (const log of [[], ['meeting'], ['meeting', 'event1']]) {
    const s = save(log);
    assert.equal(s.marketFrom, log.length ? 2 : 1);
    if (log.length) assert.equal(s.news[0], 0);
    else assert.ok(events[s.news[0]].source);
    for (const i of [3, 6, 9]) assert.ok(events[s.news[i]].source);
    assert.equal(new Set(s.news).size, 12);
    assert.deepEqual(s.tickets, deck);
    assert.deepEqual(resume(s), s);
  }
});

test('V2 存档不追溯市场竞争，已开会的当月仍按原规则结算', () => {
  // V2 实际对局，含灰度、全量、并行、复核、错判及两类 API 业务。
  const months = [
    'price0 shift1 train support meeting event0 ticket1 continue',
    'shift1 train hire meeting event1 ticket0 continue',
    'shift2 pilot meeting event0 ticket0 continue',
    'focus3 shift1 servers support meeting event1 ticket0 continue',
    'shift1 raise meeting event0 ticket0 continue',
    'shift2 servers meeting event0 ticket0 continue',
    'focus2 price1 servers train meeting event0 ticket0 continue',
    'launch support meeting event0 ticket0 continue',
    'servers rest meeting event0 ticket0 continue',
    'focus3 servers train meeting event0 ticket0 continue',
    'shift1 train rest meeting event0 ticket0 continue',
    'pilot support meeting event0 ticket0 continue',
  ].map((row) => row.split(' '));
  const saved = {
    v: 2,
    news: [24, 0, 1, 25, 2, 3, 26, 4, 5, 27, 6, 7],
    tickets: Array.from({ length: 12 }, (_, i) => i),
    legacyMonths: 0,
    log: months.flat(),
  };
  const end = restoreCompany(saved);
  assert.equal(end.phase, 'end');
  assert.equal(end.ending, 'lab');
  assert.equal(end.marketFrom, 13);
  assert.deepEqual(
    [end.cash, end.users, end.reputation, end.morale, end.model, end.engineers],
    [342, 44, 56, 23, 4, 3],
  );
  assert.deepEqual(
    end.history.map((bill) => bill.closing),
    [57, 19, 39, 8, 56, 71, 88, 103, 164, 197, 267, 342],
  );
  assert.deepEqual(end.pending, [
    { kind: 'code', month: 11 },
    { kind: 'missed', month: 12 },
  ]);
  assert.deepEqual(resume(end), end);
  // 同一局从四月起改为尊享定价。旧版允许不足 25% 市占率的公司上市。
  const premium = saved.log.filter((move) => move !== 'price1');
  premium.splice(premium.indexOf('focus3') + 1, 0, 'price2');
  const listed = restoreCompany({ ...saved, log: premium });
  assert.equal(listed.ending, 'listed');
  assert.deepEqual([listed.cash, listed.users, listed.reputation], [349, 32, 87]);
  assert.ok(listed.users * 3 < listed.rivals.reduce((sum, rival) => sum + rival.users, 0));
  assert.deepEqual(resume(listed), listed);
  const firstHalf = months.slice(0, 6).flat();
  const july = months[6];
  for (const [i, phase] of [
    [0, 'strategy'],
    [4, 'plan'],
    [5, 'event'],
    [6, 'ticket'],
    [7, 'report'],
  ]) {
    const log = [...firstHalf, ...july.slice(0, i)];
    const s = restoreCompany({ ...saved, log });
    assert.equal(s.phase, phase);
    assert.equal(s.marketFrom, i < 5 ? 7 : 8);
    assert.deepEqual(s.history, end.history.slice(0, i === 7 ? 7 : 6));
    assert.deepEqual(resume(s), s);
    if (phase === 'plan') {
      assert.equal(step(s, 'guard1').guard, 1);
      assert.equal(restoreCompany({ ...saved, log: [...log, 'guard1'] }), null);
    }
    if (i >= 5) {
      const august = run(s, ...july.slice(i));
      assert.equal(august.cash, 88);
      assert.equal(august.users, 27);
      assert.equal(august.marketFrom, 8);
      assert.ok(forecast(august).market);
      assert.deepEqual(resume(august), august);
    }
  }
});
