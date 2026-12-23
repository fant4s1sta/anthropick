import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, step, current, restore, total, endings, badges } from '../src/game/engine.js';
import { shifts } from '../src/game/shifts.js';

function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}
test('每天三单不重复，包含一致与冲突的指令，老板压轴', () => {
  for (let i = 0; i < 100; i++) {
    const { deck } = newGame(seeded(i));
    assert.equal(deck.flat().length, total);
    assert.equal(deck[0][0], 0);
    assert.equal(deck.at(-1).at(-1), shifts.at(-1).cases.length - 1);
    for (const [day, ids] of deck.entries()) {
      const { cases, ban } = shifts[day];
      assert.equal(new Set(ids).size, 3);
      assert.equal(new Set(ids.map((id) => ban(cases[id]) === cases[id].abuse)).size, 2);
    }
  }
});
test('首单放行与封号各取悦一方，不能重复结算', () => {
  const s = newGame();
  const allow = step(s, 'allow'),
    ban = step(s, 'ban');
  assert.deepEqual([allow.boss, allow.users, ban.boss, ban.users], [38, 65, 65, 38]);
  assert.equal(allow.score, 40);
  assert.equal(step(allow, 'ban'), allow);
  assert.equal(step(s, 'next'), s);
  assert.equal(s.log.length, 0);
});
test('甩锅次数、福利、连击和中途恢复', () => {
  let s = newGame(() => 0);
  for (const a of ['legal', 'next', 'legal', 'next']) s = step(s, a);
  assert.equal(s.passes, 0);
  assert.equal(step(s, 'legal'), s);
  assert.deepEqual([s.boss, s.users, s.score], [60, 60, 40]);
  s = step(s, 'ban');
  assert.equal(s.combo, 1);
  s = step(s, 'next');
  assert.equal(s.phase, 'break');
  assert.deepEqual(restore(JSON.parse(JSON.stringify(s))), s);
  s = step(s, 'legal');
  assert.equal(s.passes, 1);
  assert.equal(current(s).day, 1);
  assert.equal(step(s, 'legal').combo, 0);
});
test('丢弃非法的抽题序列和操作，不直接采用存档里的分数', () => {
  const s = newGame();
  assert.equal(restore({ ...s, log: ['next'] }), null);
  assert.equal(restore({ ...s, score: 12345 }).score, 0);
  s.deck[0] = [1, 1, 1];
  assert.equal(restore(s), null);
  s.deck[0] = [0, 1, 42];
  assert.equal(restore(s), null);
});
test('不同打法可以触发全部结局与成就，每局均能从操作历史完整恢复', () => {
  const seen = new Set(),
    earned = new Set();
  for (let i = 0; i < 250; i++) {
    const rng = seeded(i);
    let s = newGame(rng);
    while (s.phase !== 'end') {
      const { card, ban } = current(s);
      const method = i % 5;
      const side = method === 0 || (method !== 1 && s.boss < s.users) ? ban : card.abuse;
      const block = method === 4 && rng() < 0.22 ? !side : side;
      const move =
        method === 2 && s.passes && ban !== card.abuse ? 'legal' : block ? 'ban' : 'allow';
      const perk = method === 2 ? 'legal' : s.boss < s.users ? 'boss' : 'users';
      s = step(s, s.phase === 'result' ? 'next' : s.phase === 'break' ? perk : move);
      assert.ok(s.log.length <= 48);
    }
    assert.deepEqual(restore({ deck: s.deck, log: s.log }), s);
    seen.add(s.ending);
    for (const key of s.earned) earned.add(key);
    assert.equal(s.earned.includes('finish'), s.users > 0 && s.boss > 0);
  }
  assert.deepEqual(seen, new Set(Object.keys(endings)));
  assert.deepEqual(earned, new Set(Object.keys(badges)));
});
