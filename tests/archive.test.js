import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createArchive } from '../src/archive.js';

function storage() {
  const items = new Map();
  return { setItem: (k, v) => items.set(k, v), getItem: (k) => items.get(k) ?? null };
}
const legacy = { ask: '测试', reason: '理由', response: '答复', memo: '批注' };
test('兼容旧档案并过滤损坏的记录', () => {
  const store = storage();
  store.setItem('refusals-v1', JSON.stringify([null, {}, legacy]));
  assert.deepEqual(createArchive(store).records, [legacy]);
  store.setItem('refusals-v1', 'bad JSON');
  assert.deepEqual(createArchive(store).records, []);
});
test('只保留最近 30 条，重新读取后仍可清空', () => {
  const store = storage();
  const archive = createArchive(store);
  for (let n = 0; n < 35; n++) archive.add({ ...legacy, ask: String(n) });
  const restored = createArchive(store);
  assert.equal(restored.records.length, 30);
  assert.equal(restored.records[0].ask, '34');
  assert.equal(restored.records.at(-1).ask, '5');
  restored.clear();
  assert.deepEqual(createArchive(store).records, []);
});
test('浏览器拒绝持久化时仍然能在本次会话使用档案', () => {
  function denied() {
    throw new Error('拒绝访问');
  }
  const archive = createArchive({ getItem: denied, setItem: denied });
  archive.add(legacy);
  assert.deepEqual(archive.records, [legacy]);
  archive.clear();
  assert.deepEqual(archive.records, []);
});
