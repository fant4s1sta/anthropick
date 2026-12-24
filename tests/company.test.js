import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCompany,
  delta,
  eventFor,
  forecast,
  netWorth,
  reason,
  responses,
  restoreCompany,
  snapshotCompany,
  stepCompany as step,
  ticketFor,
  yearsEnd,
} from '../src/company/engine.js';
import { events } from '../src/company/events.js';

function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}
const start = () => createCompany(seeded(0));
const roundTrip = (s) => restoreCompany(JSON.parse(JSON.stringify(snapshotCompany(s))));

test('经营局每月一件突发事件和一张工单，全年不重复', () => {
  assert.equal(events.length, 36);
  for (const event of events) {
    assert.equal(event.choices.length, 2);
    for (const choice of event.choices) {
      assert.ok(choice.label && choice.result);
      for (const [field, amount] of Object.entries(choice.effect)) {
        assert.ok(['cash', 'users', 'morale', 'reputation', 'research'].includes(field));
        assert.ok(Number.isInteger(amount));
      }
    }
  }
  for (const list of [start().news, start().tickets]) {
    assert.equal(list.length, 12);
    assert.equal(new Set(list).size, 12);
  }
  const s = start();
  const cards = s.tickets.map((_, i) => ticketFor({ ...s, month: i + 1 }));
  for (const key of ['name', 'memo']) assert.equal(new Set(cards.map((c) => c[key])).size, 12);
});

test('季度产品锁定三个月，API 挤占容量，Code 增加研发和获客成本', () => {
  let s = start();
  const finishMonth = (s) =>
    ['meeting', 'event0', ticketFor(s).abuse ? 'ticket1' : 'ticket0', 'continue'].reduce(step, s);
  for (let month = 1; month <= 3; month++) {
    assert.equal(step(s, 'focus1'), s);
    s = step(s, month === 2 ? 'servers' : 'support');
    s = finishMonth(s);
  }
  assert.equal(s.phase, 'strategy');
  assert.equal(step(s, 'meeting'), s);
  assert.deepEqual(roundTrip(s), s);
  const standard = forecast(step(s, 'focus0'));
  const code = forecast(step(s, 'focus1'));
  assert.equal(code.profit, standard.profit - 6);
  assert.equal(code.change.users, standard.change.users + 1);
  assert.equal(code.change.research, Math.min(100 - s.research, standard.change.research + 9));
  s = step(s, 'focus2');
  const api = forecast(s);
  assert.equal(api.capacity, standard.capacity - 6);
  assert.equal(api.revenue, api.subscriptions + 22);
  for (let month = 4; month <= 6; month++) {
    assert.equal(s.focus, 2);
    assert.equal(step(s, 'focus0'), s);
    s = step(s, 'servers');
    if (month === 5) s = step(s, 'support');
    s = finishMonth(s);
    assert.deepEqual(roundTrip(s), s);
    assert.equal(s.history.at(-1).contract, 22);
  }
  assert.equal(s.phase, 'strategy');
  assert.equal(forecast(step(s, 'focus1')).contract, 0);
});

test('预测只向可服务用户计费，超载损失口碑和士气，低士气降低研发效率', () => {
  const opening = start();
  const normal = forecast(opening);
  assert.equal(normal.served, 8);
  assert.equal(normal.revenue, 30);
  assert.equal(normal.profit, normal.revenue - normal.payroll - normal.compute - normal.rent);
  assert.equal(normal.change.research, 12);
  const busy = forecast({ ...opening, users: 20, morale: 34 });
  assert.equal(busy.served, 12);
  assert.equal(busy.queue, 8);
  assert.equal(busy.backlog, 12);
  assert.equal(busy.revenue, 46);
  assert.ok(busy.change.reputation < 0 && busy.change.morale < 0);
  assert.equal(busy.change.research, 6);
  assert.equal(forecast({ ...opening, model: 4, research: 0 }).change.research, 0);
});

test('同月改价可回原价，撤销项目保留定价，跨月不能撤回上月的决策', () => {
  const opening = start();
  let s = step(opening, 'hire');
  for (let i = 0; i < 100; i++) s = step(s, 'price' + (i % 3));
  assert.ok(s.log.length <= 2);
  assert.deepEqual(roundTrip(s), s);
  s = step(s, 'price1');
  assert.deepEqual(roundTrip(s), s);
  assert.deepEqual(step(s, 'undo'), opening);
  s = step(step(s, 'price2'), 'undo');
  assert.deepEqual(s, step(opening, 'price2'));
  for (const move of ['support', 'meeting', 'event0', 'ticket1', 'continue']) s = step(s, move);
  assert.equal(s.month, 2);
  assert.equal(step(s, 'undo'), s);
  assert.deepEqual(roundTrip(step(step(s, 'price0'), 'price2')), s);
});

test('行动预算、资金、持股和研发门槛生效，报价和实际数值均遵守上限', () => {
  const s = start();
  for (const [state, move] of [
    [{ ...s, cash: 0 }, 'servers'],
    [{ ...s, equity: 55 }, 'raise'],
    [{ ...s, support: 8 }, 'support'],
    [{ ...s, morale: 8 }, 'train'],
    [{ ...s, morale: 100 }, 'rest'],
    [{ ...s, research: 99 }, 'launch'],
    [{ ...s, model: 4 }, 'train'],
    [step(s, 'hire'), 'hire'],
    [step(step(s, 'rest'), 'hire'), 'ads'],
  ]) {
    assert.ok(reason(state, move));
    assert.equal(step(state, move), state);
  }
  const ready = { ...s, research: 90, morale: 98 };
  assert.deepEqual(delta(ready, { research: 30, morale: 20 }), { research: 10, morale: 2 });
  const released = step(step(ready, 'train'), 'launch');
  assert.equal(released.model, 2);
  assert.equal(released.research, 0);
  const raised = step(s, 'raise');
  assert.equal(raised.cash - s.cash, 60);
  assert.equal(raised.equity, 85);
});

test('事件和工单各结算一次，月报与选择后的预测一致', () => {
  const s = start();
  assert.equal(step(s, 'ticket0'), s);
  const meeting = step(s, 'meeting');
  for (const move of ['servers', 'undo', 'price2', 'continue', 'event2']) {
    assert.equal(step(meeting, move), meeting);
  }
  for (const index of [0, 1]) {
    const ticket = step(meeting, 'event' + index);
    assert.equal(step(ticket, 'event1'), ticket);
    const effect = eventFor(meeting).choices[index].effect;
    for (const [field, change] of Object.entries(delta(meeting, effect))) {
      assert.equal(ticket[field], meeting[field] + change);
    }
    for (const decision of [0, 1]) {
      const result = step(ticket, 'ticket' + decision);
      const adjusted = { ...ticket };
      for (const [field, change] of Object.entries(
        delta(ticket, responses(ticket)[decision].effect),
      )) {
        adjusted[field] += change;
      }
      const estimate = forecast(adjusted);
      assert.equal(result.cash, estimate.closing);
      assert.equal(result.profit, estimate.profit);
      assert.equal(result.history.length, 1);
      assert.equal(step(result, 'ticket0'), result);
      assert.deepEqual(roundTrip(result), result);
    }
  }
});

test('存档只接受可回放的牌组和操作，忽略伪造现金与结局', () => {
  const s = start();
  const saved = snapshotCompany(s);
  const firstMonth = snapshotCompany(['guard1', 'meeting', 'event0', 'ticket1'].reduce(step, s));
  assert.ok(restoreCompany(firstMonth));
  assert.deepEqual(restoreCompany({ ...saved, cash: 100000, ending: 'listed' }), s);
  for (const bad of [
    null,
    {},
    { ...saved, v: 9 },
    { ...saved, legacyMonths: -1 },
    { ...saved, legacyMonths: 1 },
    { ...saved, legacyMonths: 0.5 },
    { ...saved, legacyMonths: '0' },
    { ...saved, marketFrom: 0 },
    { ...saved, marketFrom: 2 },
    { ...saved, marketFrom: '1' },
    { ...firstMonth, legacyMonths: 1 },
    { ...saved, tickets: Array(12).fill(0) },
    { ...saved, news: [...s.news.slice(1), events.length] },
    ...[
      ['event0'],
      ['meeting', 'ticket0'],
      ['undo'],
      ['hire', 'hire'],
      ['__proto__'],
      [null],
      Array.from({ length: 112 }, (_, i) => (i % 2 ? 'price1' : 'price2')),
    ].map((log) => ({ ...saved, log })),
  ])
    assert.equal(restoreCompany(bad), null);
});

test('从一月经营到结局，逐月对账，主动扩容能上市，盲目扩招可能破产', () => {
  const endings = new Set();
  for (let seed = 0; seed < 12; seed++) {
    for (const strategy of ['expand', 'overspend']) {
      let s = createCompany(seeded(seed));
      while (s.phase !== 'end') {
        assert.ok(s.history.length < 12);
        if (s.phase === 'strategy')
          s = step(s, 'focus' + (strategy === 'overspend' ? 0 : seed % 4));
        const opening = s.cash;
        if (strategy === 'overspend') {
          s = step(step(s, 'hire'), 'servers');
        } else {
          s = step(s, s.users < 10 ? 'price0' : s.users >= 40 ? 'price2' : 'price1');
          for (let i = 0; i < 2; i++) {
            const move = [
              s.cash < 35 && 'raise',
              s.users + 2 >= s.servers * 6 && 'servers',
              s.morale < 40 && 'rest',
              s.research >= 100 && 'launch',
              s.users + 1 >= s.support * 8 && 'support',
              s.engineers < 3 && 'hire',
              s.model < 3 && s.research <= 70 && 'train',
            ].find((key) => key && !reason(s, key));
            if (move) s = step(s, move);
          }
        }
        s = step(s, 'meeting');
        const values = eventFor(s).choices.map(
          ({ effect: e }) =>
            (e.reputation ?? 0) +
            (e.morale ?? 0) * 0.3 +
            (e.cash ?? 0) * 0.8 +
            (e.research ?? 0) * 0.3,
        );
        s = step(s, strategy === 'expand' && values[1] > values[0] ? 'event1' : 'event0');
        s = step(s, ticketFor(s).abuse ? 'ticket1' : 'ticket0');
        const bill = s.history.at(-1);
        assert.equal(bill.opening, opening);
        assert.equal(
          bill.closing,
          opening +
            bill.funding -
            bill.investments +
            bill.incident +
            bill.ticket +
            bill.profit +
            bill.bonus,
        );
        assert.equal(bill.closing, s.cash);
        if (s.month % 3) assert.equal(bill.bonus, 0);
        s = step(s, 'continue');
        assert.deepEqual(roundTrip(s), s);
      }
      endings.add(s.ending);
      assert.equal(s.month, s.history.length);
      assert.equal(step(s, 'continue'), s);
      assert.ok(s.log.length <= 12 * 9 + 3);
      if (s.ending === 'listed') {
        assert.equal(s.month, 12);
        assert.ok(s.model >= 3 && s.users >= 24 && s.reputation >= 65 && s.profit > 0);
        const total = s.rivals.reduce((sum, rival) => sum + rival.users, s.users);
        assert.ok(4 * s.users >= total);
        assert.ok(netWorth(s) > 0);
      } else if (s.ending === 'bankrupt') {
        assert.ok(s.cash < 0);
        assert.equal(netWorth(s), 0);
      }
    }
  }
  assert.ok(endings.has('listed') && endings.has('bankrupt'));
});

test('不同经营路线可以触发全部八个结局，结局均能从存档重建', () => {
  const endings = new Set();
  for (let seed = 0; seed < 320; seed++) {
    const rng = seeded(seed);
    let s = createCompany(rng);
    for (let i = 0; i < 12 && s.phase !== 'end'; i++) {
      if (s.phase === 'strategy') s = step(s, 'focus' + Math.floor(rng() * 4));
      s = step(s, 'price' + Math.floor(rng() * 3));
      s = step(s, 'shift' + Math.floor(rng() * 3));
      if (rng() < 0.5) s = step(s, 'guard1');
      for (let i = 0; i < 2; i++) {
        const moves = [
          s.cash < 35 && 'raise',
          s.users + 2 >= forecast(s).capacity && 'servers',
          s.morale < 40 && 'rest',
          s.research >= 100 && 'launch',
          s.users + 1 >= s.support * 8 && 'support',
          s.engineers < 3 && 'hire',
          s.model < 4 && s.research <= 70 && 'train',
        ];
        const options = [
          'raise',
          'rest',
          'train',
          'support',
          'hire',
          'ads',
          'servers',
          'launch',
          'pilot',
        ];
        const move =
          (rng() < 0.64 && moves.find((k) => k && !reason(s, k))) ||
          options[Math.floor(rng() * options.length)];
        s = step(s, move);
      }
      s = step(s, 'meeting');
      s = step(s, rng() < 0.5 ? 'event0' : 'event1');
      s = step(s, ticketFor(s).abuse === rng() < 0.8 ? 'ticket1' : 'ticket0');
      s = step(s, 'continue');
    }

    assert.equal(s.phase, 'end');
    if (!endings.has(s.ending)) assert.deepEqual(roundTrip(s), s);
    endings.add(s.ending);
  }
  assert.deepEqual(endings, new Set(Object.keys(yearsEnd)));
});
