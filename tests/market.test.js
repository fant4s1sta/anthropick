import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCompany,
  forecast,
  stepCompany as step,
  ticketFor,
  snapshotCompany,
  restoreCompany,
} from '../src/company/engine.js';
import { standing, brands, initialRivals, marketRound, tactics } from '../src/company/market.js';
import { headlines } from '../src/company/rival-news.js';
const start = () => createCompany(() => 0);
const run = (s, ...ids) => ids.reduce(step, s);
const restore = (s) => restoreCompany(JSON.parse(JSON.stringify(snapshotCompany(s))));

test('份额来自四家实际月活，舍入和为 100%，同月活并列', () => {
  assert.deepEqual(standing(8, initialRivals()), {
    total: 36,
    tenths: [222, 306, 278, 194],
    rank: 3,
  });
  for (let users = 0; users < 100; users++) {
    const r = initialRivals();
    const board = standing(users, r);
    assert.equal(
      board.tenths.reduce((a, b) => a + b),
      1000,
    );
    assert.equal(board.rank, 1 + r.filter((x) => x.users > users).length);
    for (const [i, u] of [users, ...r.map((x) => x.users)].entries())
      assert.ok(Math.abs(board.tenths[i] - (1000 * u) / board.total) < 1);
  }
});

test('每家每季出手一次，全年都有降价、发版、挖角，且不会重复快讯或临时换招', () => {
  const stories = headlines.flatMap((h) => Object.values(h).flat());
  assert.equal(new Set(stories).size, 27);
  for (let n = 0; n < 50; n++) {
    let seed = n;
    const s = createCompany(() => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
    const seen = brands.map(() => []);
    for (let month = 1; month <= 12; month++) {
      const before = { ...s, month };
      const m = marketRound(before, 19, 17, 0);
      const reprice = marketRound({ ...before, guard: 1, morale: 1, price: 2 }, 39, 28, 4);
      assert.equal(m.index, reprice.index);
      assert.equal(m.kind, reprice.kind);
      assert.equal(m.headline, reprice.headline);
      assert.ok(!s.history.some((h) => h.market.headline === m.headline));
      assert.notEqual(m.index, s.history.at(-1)?.market.index);
      seen[m.index].push(m.kind);
      s.history.push({ month, market: m, price: n % 3, morale: month * 8 });
      s.rivals = m.rivals;
      if (month % 3 === 0)
        assert.equal(new Set(s.history.slice(-3).map((h) => h.market.index)).size, 3);
    }
    for (const [i, list] of seen.entries()) {
      assert.deepEqual(new Set(list), new Set(Object.keys(tactics)));
      assert.equal(list.filter((k) => k === brands[i].specialty).length, 2);
    }
  }
});

test('同月发版和价格反击都能改变转投方向，零用户不超扣，价格与版本会保留', () => {
  const s = start();
  for (const month of [1, 2]) {
    const state = { ...s, month, research: 100 };
    const f = forecast(state);
    const m = f.market;
    const after = m.rivals[m.index];
    if (m.kind === 'price') {
      assert.equal(after.fee, 9);
      assert.equal(forecast(step(state, 'price0')).market.transfer, 0);
      assert.ok(forecast(step(state, 'price2')).market.transfer < m.transfer);
    } else {
      assert.equal(m.kind, 'launch');
      assert.equal(after.model, 2);
      assert.equal(forecast(step(state, 'pilot')).market.transfer, 1);
      assert.equal(forecast(step(state, 'launch')).market.transfer, 1);
    }
    assert.ok(m.transfer < 0);
    const guard = forecast(step(state, 'guard1'));
    assert.equal(guard.market.transfer, 0);
    assert.equal(guard.profit, f.profit - tactics[m.kind].cost);
    assert.equal(marketRound(state, 39, 0, 9).transfer, 0);
    assert.deepEqual(state.rivals, initialRivals());
    const next = marketRound({ ...state, month: month + 1, rivals: m.rivals }, 19, 12, 0);
    assert.equal(next.rivals[m.index].model, after.model);
    assert.equal(next.rivals[m.index].fee, after.fee);
  }
});

test('挖角只在月底转移一位工程师，双休、士气、留任奖和最后一人保护都有效', () => {
  const s = { ...start(), month: 3, morale: 42 };
  const m = forecast(s).market;
  assert.equal(m.kind, 'poach');
  assert.equal(m.lost, 1);
  assert.equal(m.transfer, -1);
  assert.equal(m.rivals[m.index].engineers, s.rivals[m.index].engineers + 1);
  for (const safe of [
    step(s, 'rest'),
    step(s, 'guard1'),
    { ...s, morale: 75 },
    { ...s, engineers: 1 },
  ]) {
    assert.equal(forecast(safe).market.lost, 0);
  }
  const end = run(s, 'meeting', 'event0', ticketFor(s).abuse ? 'ticket1' : 'ticket0');
  assert.equal(end.engineers, 1);
  assert.equal(end.history[0].payroll, 11);
  assert.equal(forecast(step(step(end, 'continue'), 'focus0')).payroll, 7);
});

test('付费应对可撤回且不占行动，结算只扣一次，存档重建对手与账本', () => {
  const s = start();
  assert.equal(step(s, 'guard2'), s);
  let plan = run(s, 'price0', 'guard1', 'hire', 'shift1', 'support');
  assert.equal(plan.plans.length, 2);
  assert.deepEqual(restore(plan), plan);
  assert.deepEqual(run(plan, 'undo', 'undo', 'shift0', 'price1', 'guard0'), s);
  plan = step(plan, 'meeting');
  assert.equal(step(plan, 'guard0'), plan);
  const end = run(plan, 'event0', 'ticket0');
  const h = end.history[0],
    m = h.market;
  assert.deepEqual(restore(end), end);
  assert.equal(h.profit, h.revenue - h.payroll - h.compute - h.rent - h.productCost - m.cost);
  assert.equal(end.users, m.organicUsers + m.transfer);
  assert.deepEqual(end.rivals, m.rivals);
  assert.equal(
    m.standing.total,
    m.organicUsers + s.rivals.reduce((sum, r, i) => sum + r.users + m.growth[i], 0),
  );
  assert.equal(step(end, 'continue').guard, 0);
});

test('只满足原有上市指标仍需份额过关，恰好 25% 可以上市', () => {
  const ready = {
    ...start(),
    month: 12,
    servers: 6,
    support: 8,
    model: 4,
    users: 30,
    reputation: 95,
    morale: 95,
    phase: 'ticket',
    choice: 0,
    guard: 1,
  };
  const close = (s) => step(s, ticketFor(s).abuse ? 'ticket1' : 'ticket0');
  const first = close(ready);
  const rivals = ready.rivals.map((r) => ({ ...r }));
  rivals[0].users += first.users * 4 - first.history[0].market.standing.total;
  assert.equal(close({ ...ready, rivals }).history[0].market.standing.tenths[0], 250);
  assert.equal(close({ ...ready, rivals }).ending, 'listed');
  rivals[0].users++;
  assert.notEqual(close({ ...ready, rivals }).ending, 'listed');
});
