import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  newGame,
  step,
  current,
  restore,
  snapshot,
  total,
  endings,
  badges,
  perkGain,
} from '../src/game/engine.js';
import { shifts } from '../src/game/shifts.js';
import { catalog, chiefId, schedules, validateDeck, ruling } from '../src/game/deck.js';
import { themes } from '../src/game/themes.js';

function seeded(seed) {
  return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
}

test('工单正文去重，主题内诉求完整且与违规标签一致', () => {
  assert.equal(catalog.length, 1235);
  assert.equal(new Set(catalog.map((c) => c.request)).size, catalog.length);
  for (const t of themes) {
    assert.equal(t.scenes.length, 10);
    assert.equal(t.jobs.length, 10);
  }
  for (const c of catalog) {
    for (const k of ['name', 'request', 'task', 'plan', 'city', 'memo']) assert.ok(c[k]?.length);
    if (c.theme !== undefined) assert.equal(c.abuse, Boolean(c.violation));
  }
});
test('优先派发未办工单，重复开局可抽遍整个目录', () => {
  const read = new Set(),
    rng = seeded(19);
  for (let i = 0; i < 160; i++) {
    const s = newGame(rng, read);
    for (const id of s.deck.flat()) {
      if (i < 10 && id !== chiefId) assert.ok(!read.has(id));
      read.add(id);
    }
  }
  assert.equal(read.size, catalog.length);
});
test('每天三单，分歧数固定，整局开场和批注不重复，老板压轴', () => {
  const rng = seeded(36);
  for (let i = 0; i < 80; i++) {
    const { deck, rules } = newGame(rng);
    assert.ok(validateDeck(deck, rules));
    const cards = deck.flat().map((id) => catalog[id]);
    assert.equal(new Set(cards.map((c) => c.memo)).size, total);
    assert.equal(new Set(cards.map((c) => c.setup ?? c.request)).size, total);
    assert.equal(deck.at(-1).at(-1), chiefId);
    const conflicts = deck.map(
      (row, d) =>
        row.filter((id) => schedules[d][rules[d]].ban(catalog[id]) !== catalog[id].abuse).length,
    );
    assert.deepEqual(conflicts, [1, 1, 1, 2, 1, 2, 2]);
  }
});
test('21 条指令中且、或、例外和白名单判定与独立真值表一致', () => {
  for (const city of ['上海', '杭州', '成都', '苏州']) {
    for (const plan of ['免费', 'Pro', 'Max', '内部']) {
      for (const task of ['编程', '营销', '写作', '翻译']) {
        const c = { city, plan, task, abuse: false },
          free = plan === '免费',
          pro = plan === 'Pro',
          max = plan === 'Max',
          internal = plan === '内部',
          code = task === '编程',
          sell = task === '营销',
          write = task === '写作',
          translate = task === '翻译';
        const expected = [
          [city === '上海', city === '杭州', city === '成都'],
          [free && code, free && translate, pro && write],
          [write && !max, sell && !pro, code && !max],
          [free || code, free || write, city === '上海' || translate],
          [sell || !pro, !max || code, !pro || translate],
          [!translate && !(max && code), !code && !max, free || write],
          [internal || sell, internal || write, internal || code],
        ];
        schedules.forEach((list, d) =>
          list.forEach((r, j) => {
            assert.equal(r.ban(c), expected[d][j], r.order);
            assert.ok(ruling(r, c)[0].includes(expected[d][j] ? '封号' : '放行'));
          }),
        );
      }
    }
  }
});
test('每张工单都按两方意见独立计分，甩锅中断连击', () => {
  const game = newGame(seeded(33));
  for (let i = 0; i < total; i++) {
    const s = { ...game, index: i, combo: 3 },
      { card, ban } = current(s);
    for (const move of ['allow', 'ban']) {
      const r = step(s, move),
        block = move === 'ban';
      const correct = Number(block === ban) + Number(block === card.abuse);
      assert.equal(r.score, [0, 40, 160][correct]);
      assert.equal(r.boss, block === ban ? 65 : 38);
      assert.equal(r.users, block === card.abuse ? 65 : 38);
      assert.equal(step(r, move), r);
    }
    const legal = step(s, 'legal');
    assert.deepEqual(
      [legal.combo, legal.users, legal.boss, legal.passes, legal.score],
      [0, 60, 60, 1, 20],
    );
  }
});
test('满额不浪费补给，不能额外借调或透支法务', () => {
  const s = { ...newGame(), phase: 'break', boss: 96, users: 100 };
  assert.equal(perkGain(s, 'boss'), 4);
  assert.equal(step(s, 'boss').boss, 100);
  assert.equal(step(s, 'users'), s);
  assert.equal(step(s, 'legal'), s);
  const empty = { ...s, phase: 'desk', passes: 0 };
  assert.equal(step(empty, 'legal'), empty);
});
test('存档按操作重建，拒绝篡改的压轴单、重复卡、非法指令和越权操作', () => {
  const s = newGame();
  assert.deepEqual(restore({ ...snapshot(s), score: 9876 }), s);
  for (const bad of [
    null,
    {},
    { ...snapshot(s), version: 90 },
    { ...snapshot(s), log: ['next'] },
    { ...snapshot(s), log: ['legal', 'legal'] },
    { ...snapshot(s), rules: Array(7).fill(-1) },
  ])
    assert.equal(restore(bad), null);
  for (const id of [s.deck[6][1], s.deck[0][1], -4, 0, '34', 10000]) {
    const data = structuredClone(snapshot(s));
    data.deck[6][2] = id;
    assert.equal(restore(data), null);
  }
});
test('旧版存档继续执行原有指令和补给规则', () => {
  const deck = shifts.map((shift, i) => (i === 6 ? [0, 1, 4] : [0, 1, 2]));
  const data = { deck, log: ['allow', 'next', 'allow', 'next', 'ban', 'next', 'legal'] };
  const s = restore(data);
  assert.equal(s.passes, 3);
  assert.equal(current(s).card.name, shifts[1].cases[0].name);
  assert.deepEqual(snapshot(s), data);
});
test('多种策略均可结算，全部成就与结局可达，所有操作能够复盘', () => {
  const seen = new Set(),
    earned = new Set(),
    rng = seeded(112);
  for (let i = 0; i < 160; i++) {
    let s = newGame(rng);
    while (s.phase !== 'end') {
      const { ban, card } = current(s);
      const style = i % 8;
      const block = [
        !ban,
        !card.abuse,
        ban,
        card.abuse,
        s.boss < s.users ? ban : card.abuse,
        card.abuse,
        ban,
        s.boss < s.users ? ban : card.abuse,
      ][style];
      const act =
        style >= 4 && style !== 7 && s.passes && ban !== card.abuse
          ? 'legal'
          : block
            ? 'ban'
            : 'allow';
      const perk =
        style >= 4 && style !== 7 && s.passes < 2 ? 'legal' : s.boss < s.users ? 'boss' : 'users';
      const next = step(s, s.phase === 'result' ? 'next' : s.phase === 'break' ? perk : act);
      assert.notEqual(next, s);
      s = next;
      assert.ok(s.log.length <= 48);
    }
    assert.deepEqual(restore(snapshot(s)), s);
    seen.add(s.ending);
    for (const id of s.earned) earned.add(id);
  }
  assert.deepEqual(seen, new Set(Object.keys(endings)));
  assert.deepEqual(earned, new Set(Object.keys(badges)));
});
