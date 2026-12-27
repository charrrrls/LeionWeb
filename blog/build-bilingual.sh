#!/bin/bash
set -euo pipefail

# 共用一次相册索引。Hexo 在读取共享主题后合并各语言的 theme_config。
node gallery/catalog.js
hexo clean
hexo generate
hexo generate --config config-en.yml

for page in public/index.html public/en/index.html; do
  if [[ ! -s "$page" ]]; then
    echo "Missing page: $page" >&2
    exit 1
  fi
done

touch public/en/.nojekyll
echo "en-site-marker" > public/en/.gitkeep
