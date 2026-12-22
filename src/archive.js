const HISTORY_KEY = 'refusals-v1';
const LIMIT = 30;

function validRecord(record) {
  return (
    record && ['ask', 'reason', 'response', 'memo'].every((key) => typeof record[key] === 'string')
  );
}

// 沿用旧版存储格式。浏览器禁用持久化时，当前会话仍能查看和清空档案。
export function createArchive(storage) {
  let records = [];
  try {
    storage ??= window.localStorage;
    const saved = JSON.parse(storage.getItem(HISTORY_KEY));
    if (Array.isArray(saved)) records = saved.filter(validRecord).slice(0, LIMIT);
  } catch {
    // 旧数据损坏或浏览器拒绝访问存储。
  }

  function save() {
    try {
      storage?.setItem(HISTORY_KEY, JSON.stringify(records));
    } catch {
      /* 保留当前会话的内存记录。 */
    }
  }

  return {
    records,
    save,
    add(record) {
      records.unshift(record);
      if (records.length > LIMIT) records.pop();
      save();
    },
    clear() {
      records.length = 0;
      save();
    },
  };
}
