---
name: release
description: Use when the user explicitly asks to publish a Tessera patch, minor, major or exact version — validates the theme, runs the release script, syncs the new version to the local Hexo blog, verifies the generated site, and reports the tag, Release, assets and both repository states.
---

# 发版

把「审计 → 发版 → 同步博客 → 验证 → 汇报」固化成可复现路径。发版是用户可见的对外动作：**没有明确授权时只做到准备完毕**。

## 前提

- 用户明确要求发版，并给出 `patch` / `minor` / `major` 或具体 `X.Y.Z`。
- 当前在 `main`，工作区干净，本地与 `origin/main` 同步。
- 已安装并登录 `gh`（`gh auth status`）。
- 若用户提供了博客目录，确认可同步；没有则至少完成主题侧验证。

## 1. 发版前审计

```bash
git status --short
git log --oneline -1 origin/main
node tools/smoke-test.mjs
cd docs && pnpm docs:build
```

- 涉及文档改动时检查 VitePress 输出；标题变更后补一次锚点检查。
- 若手边有博客目录，先同步并 `hexo clean && hexo generate`，确认无 error/warn。
- 确认 `package.json` 当前版本与最近 tag 一致，避免版本跳号。

## 2. 执行发布脚本

```bash
tools/release.sh patch -y      # 或 minor / major / X.Y.Z
```

脚本会：

1. 校验 `main`、工作区干净、`gh` 登录；
2. 递增 `package.json` 版本并提交 `chore(release): vX.Y.Z`；
3. 打 tag、推送 `main` 与 tag；
4. 用 `git archive` 生成 `dist/tessera-vX.Y.Z.zip`；
5. `gh release create` 创建 Release。

不要手工重复这些步骤；发布脚本失败时先读它的报错，不要强推 tag。

## 3. 验证发布

```bash
gh release view vX.Y.Z --json tagName,isDraft,isPrerelease,url,assets
git status --short
git log --oneline -1 origin/main
```

确认：tag 指向 release commit、Release 不是 draft、zip 存在、工作区干净、远端同步。

## 4. 同步博客并验证

```bash
tools/sync-to-blog.sh -y <blog-root>/themes/<theme-dir>
cd <blog-root>
pnpm exec hexo clean && pnpm exec hexo generate
```

检查：

- 构建 exit 0，无 error/warn；
- 页脚显示的版本就是新版本；
- 首页、文章页、归档、标签、分类、404、CSS / JS 均可访问；
- 如果这次包含行为变更，抽查对应输出。

需要预览时再启动 `hexo server`，用户看完后关闭。

## 5. 博客仓库

- 博客主题目录若被博客仓库跟踪，同步会产生修改；按用户要求决定是否提交 / 推送。
- 提交前检查 `git diff`，不要把 `public/`、`db.json` 等生成物带进去。
- 若同时调整了 `_config.<theme>.yml`，在提交说明里写清楚。

## 失败处置

| 情况 | 处置 |
| --- | --- |
| 构建 / 文档失败 | 修复后重新提交，再发下一个 patch；不要移动已发布 tag |
| Release 已创建但资产缺失 | 补传资产或重建 Release，不改 tag 指向 |
| 博客同步后构建失败 | 先恢复博客可用状态，再排查主题；不要留下坏版本 |
| 需要改产品行为 / 数据格式 | 停下汇报，不擅自扩大发布范围 |
| 同一错误修两次仍在 | 停下汇报，给日志与已试方案 |

## 汇报

中文、结论先行，至少包含：

- 新版本、tag、Release URL、zip 资产；
- 主题仓库 commit 与推送状态；
- 博客同步版本、构建结果、预览地址（若启动）；
- 博客仓库 commit / 推送状态（若执行）；
- 未做或保留的事项。
