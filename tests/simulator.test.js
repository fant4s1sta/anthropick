import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classicMode, regionalMode, memoPool } from '../src/scenarios.js';
import { createSimulator, examplesPage, nextMemo } from '../src/simulator.js';
import { pixel } from '../src/icons.js';
import { pressMode, pressTopic } from '../src/press.js';

for (const mode of [regionalMode, classicMode, pressMode]) {
  test(mode.title + '的每个示例都匹配自己的文案与图标', () => {
    const decide = createSimulator();
    for (const example of mode.examples) {
      const result = decide(mode, example.label);
      assert.equal(result.reason, example.reason, example.label);
      assert.equal(result.memo, example.memo);
      assert.equal(result.regional, mode === regionalMode);
      assert.match(pixel(example.icon), /<path/);
      assert.equal(mode.examples.filter((other) => other.label === example.label).length, 1);
    }
  });
  test(mode.title + '的示例翻页后回到第一页', () => {
    const pages = Math.ceil(mode.examples.length / 4);
    const all = Array.from({ length: pages }, (_, index) => examplesPage(mode, index)).flat();
    assert.deepEqual(all, mode.examples);
    assert.deepEqual(examplesPage(mode, pages), examplesPage(mode, 0));
  });
}
test('记者会每题能按标识查到独立的追问和来源，轮换批注不会串到封号特辑', () => {
  const decide = createSimulator();
  for (const topic of pressMode.examples) {
    const item = decide(pressMode, topic.label);
    assert.equal(pressTopic(item.topic), topic);
    assert.ok(topic.punchline && topic.followup && topic.fact && topic.source);
    assert.equal(new URL(topic.url).protocol, 'https:');
    item.baseMemo = item.memo;
    item.memo = nextMemo(item);
    assert.equal(item.memo, topic.alternate);
    assert.notEqual(item.memo, item.baseMemo);
    assert.equal(nextMemo(item), item.baseMemo);
  }
});
test('记者会自定义提问只为匹配到的事件显示出处', () => {
  const decide = createSimulator();
  assert.equal(decide(pressMode, 'Claude Code 的 DMCA 怎么回事').topic, 'takedown');
  assert.equal(decide(pressMode, 'Pro 本周额度为什么用光了').topic, 'limits');
  assert.equal(pressTopic(decide(pressMode, '今晚吃什么').topic), undefined);
  assert.equal(pressTopic(decide(classicMode, '写论文').topic), undefined);
});
test('命中示例不会打断兜底文案的轮换', () => {
  const decide = createSimulator();
  const first = decide(regionalMode, '测试').memo;
  decide(regionalMode, '我算人类吗？');
  for (let i = 1; i < regionalMode.fallback.length; i++)
    assert.notEqual(decide(regionalMode, '测试').memo, first);
  assert.equal(decide(regionalMode, '测试').memo, first);
});
test('批注按顺序轮换，最终能切回原文', () => {
  const item = createSimulator()(regionalMode, '回国过个年');
  item.baseMemo = item.memo;
  item.memo = nextMemo(item);
  assert.equal(item.memo, item.alternate);
  for (const memo of memoPool) {
    item.memo = nextMemo(item);
    assert.equal(item.memo, memo);
  }
  assert.equal(nextMemo(item), item.baseMemo);
});
