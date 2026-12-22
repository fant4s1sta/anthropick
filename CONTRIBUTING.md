# 提交指南

在仓库根目录运行一次 `sh .githooks/setup.sh`。脚本只设置本仓库的 `core.hooksPath` 和 `commit.template`，不会改动全局身份。检查脚本使用 Python 3 标准库。

提交首行采用 Conventional Commits 格式。类型使用小写英文，范围可选，冒号和空格使用半角。用中文说明本次改动，可以保留 PNG、Claude 等技术名词。破坏性变更可在冒号前加 `!`。

```text
feat: 新增封号通知书生成与分享功能
fix(poster): 修复长批注超出通知书边框的问题
docs: 补充本地运行说明
chore(git): 配置中文提交标题检查
```

| 类型 | 用途 |
| --- | --- |
| feat | 新增功能 |
| fix | 修复问题 |
| docs | 文档与示例 |
| style | 格式整理 |
| refactor | 重构代码 |
| perf | 性能优化 |
| test | 测试 |
| build | 构建与依赖 |
| ci | 持续集成 |
| chore | 日常维护 |
| revert | 回退改动 |

正文可选，和标题之间空一行，用中文解释原因、影响及验证方式。Git 生成的合并、回退与自动整理提交保留默认格式。检查在本地提交时执行，新克隆的仓库需要自行启用钩子。
