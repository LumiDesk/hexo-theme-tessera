---
name: sync-blog
description: Use when the user asks to copy the Tessera working tree into a local Hexo blog, rebuild the site, inspect generated pages, or start a preview server for review — includes the destructive-target check and verification checklist.
---

# 同步博客并验证

把当前工作区同步到 Hexo 博客的 `themes/<name>`，在真实站点里编译并检查结果。适合验证模板、样式、客户端脚本和配置改动。

## 前提

- 用户明确要求同步/验证，并给出**博客根目录**。
- 目标主题目录是纯拷贝，不是 git clone。若 `<blog-root>/themes/<name>/.git` 存在，**先停下确认**：
  - `tools/sync-to-blog.sh` 会清空目标目录，可能连同 `.git` 一起删掉；
  - 得到用户确认后再执行，或改用安全的复制方式。
- 同步会清空目标目录，必须先确认路径解析正确。

## 1. 同步

```bash
tools/sync-to-blog.sh -y <blog-root>/themes/<theme-dir>
```

脚本的默认目标解析顺序：参数 → `$TESSERA_BLOG_THEME` → 脚本内 `DEFAULT_TARGET`。显式传参数最稳妥。

## 2. 构建

```bash
cd <blog-root>
pnpm exec hexo clean && pnpm exec hexo generate
```

- 改过 Stylus 必须 `clean`；只跑 `generate` 可能沿用旧 CSS。
- 构建输出应为 exit 0；扫描 error / warn / fail / undefined。
- 记录生成文件数，和上一次相比是否明显异常。

## 3. 检查产物

至少抽查：

```bash
grep -c '<title>' public/index.html
grep -o 'htop-tile' public/index.html | wc -l
grep -o 'hour [<>] [0-9]*' public/index.html
curl -sS -o /dev/null -w '%{http_code}\n' http://localhost:4000/
```

按改动范围补充：

- 首页布局 / 开屏模块 / 封面；
- 文章页 hero、TOC、代码块、评论；
- 标签 / 分类 / 归档 / 关于 / 404；
- 新配置字段在生成的 HTML / CSS 中是否真的生效；
- 动态页面（说说 / 友链）是否有转义与协议校验。

## 4. 预览（按用户要求）

```bash
pnpm exec hexo server --ip 0.0.0.0 --port 4000
```

- 用后台任务运行，确认输出 `Hexo is running`。
- 验证首页、文章页、CSS、JS 返回 200。
- 报告本机与局域网地址，例如 `http://localhost:4000/` 与 `http://<host-ip>:4000/`。
- 用户看完后关闭服务并确认端口释放。

## 5. 博客仓库

- 同步可能让博客仓库中跟踪的 `themes/<name>` 出现修改；是否提交 / 推送按用户要求。
- 提交前确认 `public/`、`db.json` 等生成物未被带入。
- 如果同时改了博客的 `_config.<theme>.yml`，先检查 `git diff` 再提交。

## 失败处置

| 情况 | 处置 |
| --- | --- |
| 目标路径不存在 / 父目录不对 | 停止，向用户确认路径；不要猜 |
| 目标目录含 `.git` | 停止，说明脚本会删除它；确认后再动 |
| 构建失败 | 保留日志，检查是否是主题改动导致；修复后重新 clean |
| 页面 404 / 资源 404 | 检查 `public/` 是否生成、路径大小写、CDN 设置 |
| 端口占用 | 换端口或先查占用进程，不要杀无关进程 |

## 汇报

- 同步目标、构建结果、生成文件数；
- 抽查的页面 / 资源与状态码；
- 预览地址（若启动）与是否已关闭；
- 博客仓库是否有改动、是否已提交 / 推送。
