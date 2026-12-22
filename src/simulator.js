import { memoPool, regionalMode } from './scenarios.js';

const PAGE_SIZE = 4;

export function examplesPage(mode, page) {
  const pages = Math.ceil(mode.examples.length / PAGE_SIZE);
  const start = (page % pages) * PAGE_SIZE;
  return mode.examples.slice(start, start + PAGE_SIZE);
}

// 只对未命中规则的提问轮换兜底文案，避免点击示例影响轮换顺序。
export function createSimulator() {
  let turn = 0;
  return function decide(mode, ask) {
    const matches = (rule) => rule.match.test(ask);
    let rule = mode.examples.find(matches) ?? mode.keywords?.find(matches);
    if (!rule) {
      const offset =
        mode === regionalMode ? 0 : Array.from(ask).reduce((sum, c) => sum + c.codePointAt(0), 0);
      rule = mode.fallback[(offset + turn++) % mode.fallback.length];
    }
    const { reason, response, memo, alternate, topic } = rule;
    return { ask, reason, response, memo, alternate, topic, regional: mode === regionalMode };
  };
}

export function nextMemo(item) {
  const options = [
    ...new Set(
      [item.baseMemo ?? item.memo, item.alternate, ...(item.regional ? memoPool : [])].filter(
        Boolean,
      ),
    ),
  ];
  return options[(options.indexOf(item.memo) + 1) % options.length];
}
