#!/bin/sh
set -eu
cd "$(git rev-parse --show-toplevel)"
command -v python3 >/dev/null || { echo "请先安装 Python 3" >&2; exit 1; }
chmod +x .githooks/commit-msg
git config --local core.hooksPath .githooks
git config --local commit.template .gitmessage
printf '%s\n' '已为当前仓库启用中文提交检查和提交模板。'
