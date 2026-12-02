# AGENTS.md

本文件是 `hexo-theme-tessera` 的**唯一工程规范入口**。`CLAUDE.md` 只是兼容链接，内容以本文件为准。

## 项目概况

- **定位**：面向 Hexo 的简洁卡片式主题，Pug 模板 + Stylus 样式 + Hexo 插件脚本。
- **来源与授权**：由 Butterfly 主题重构而来，以 **AGPL-3.0** 重新授权；作者 Talyra42，仓库归属 LumiDesk。
- **设计语言**：纯净浅 / 深底色（`#f7f9fe` / `#18171d`）、近乎实色的描边卡片、12px 圆角、轻微磨砂；全站单一强调蓝 `#425AEF`。
- **视觉签名**：`source/js/bg3d.js` 的 Canvas 2D 漂浮玻璃碎片背景（零依赖、约 30fps、移动端默认关闭、尊重 `prefers-reduced-motion`）。
- **不是**「全站玻璃拟态」，**不是**悬浮 Dock，也不再使用全幅顶部 banner；磨砂质感仅用于顶栏与卡片的轻微叠层。

运行要求：

- Hexo **≥ 5.3.0**；Node.js **≥ 18.12**（主题工具链与 CI）。
- 主题本身不能独立运行，必须由 Hexo 站点作为 `themes/<name>` 加载。
- Pug / Stylus 由站点执行 `hexo generate` 时通过 `hexo-renderer-pug`、`hexo-renderer-stylus` 编译。

## 核心原则

- **文档是交付物**：改配置字段、功能行为、页面类型、标签插件或任何用户可感知能力，必须同步更新 `docs/`、必要时更新 `README.md`。
- **默认值只有一个事实来源**：`scripts/common/default_config.js` 与 `_config.yml` 中同时存在的字段必须一致；`_config.yml` 额外承载 `home_top` 的示例数据。
- **不引入不必要的依赖**：主题客户端保持零 / 极少依赖；优先原生 CSS、Canvas 与现有 `btf` 工具。
- **安全边界一致**：用户或外部数据进入 HTML 前必须转义；URL 必须做协议校验；不要信任外部 JSON / 评论内容。
- **克制的视觉**：新增 UI 优先复用设计令牌与 `.cardHover`，不要引入第二强调色或重色块。
- **授权边界**：发版、打 tag、创建 Release、同步博客、提交推送、删除文件等对外或破坏性动作，只在用户明确要求时执行。
- **不维护 TODO 文件**：发现问题在当次会话直接向维护者报告，不要写入 `TODO.md` 或偷偷忽略。

## 目录结构

```text
layout/                 # Pug 模板
├── index/post/page/archive/tag/category.pug
└── includes/           # layout、head、header、widget、page、third-party、mixins、loading

source/
├── css/                # Stylus：var.styl 设计令牌 + _global/_layout/_page/_tags/_highlight/_mode
├── js/                 # 客户端脚本：main.js、utils.js、bg3d.js、rightmenu.js、tw_cn.js、search/
└── img/                # 主题内置图片

scripts/
├── common/             # default_config.js、postDesc.js
├── events/             # init.js、cdn.js、stylus.js、404.js、rightmenu_data.js、welcome.js
├── filters/            # post_lazyload.js、random_cover.js
├── helpers/            # page.js、related_post.js、aside_*、series.js、inject_head_js.js
├── tag/                # note/tabs/timeline/button/gallery/hide/inlineImg/label/mermaid/chartjs/score/series/flink
└── plugins.yml         # 第三方资源 → CDN 映射

languages/              # 7 套界面文案
docs/                   # VitePress 用户文档站（独立 pnpm 子项目）
.agents/                # Agent 约定、决策记录与可执行流程
tools/                  # smoke-test、sync-to-blog、release（开发仓库专用）
```

架构要点：

- **模板**：顶层视图都 `extends includes/layout.pug`，`page.pug` 按 `page.type` 分派特色页面。
- **样式**：`var.styl` 定义令牌 → `_global/index.styl` 映射 `:root` CSS 变量 → `_mode/darkmode.styl` 覆盖深色值。`.cardHover` 是全站卡片基础样式。
- **客户端**：`main.js` 是交互入口，`utils.js` 暴露 `btf`；Pjax 完成后通过 `btf.addGlobalFn('pjaxComplete', ...)` 重新初始化。
- **Hexo 侧**：`init.js` 做 Hexo 版本校验、配置合并、评论系统规范化；`cdn.js` 按 `plugins.yml` 生成资源 URL。

## 文档地图与事实优先级

判断「当前是什么」时按以下顺序取信，冲突时前者覆盖后者：

1. **源码、配置、CI、发布脚本与真实构建结果** —— 唯一事实来源。
2. **`AGENTS.md`** —— 工程规则与红线。
3. **`docs/`** —— 面向用户的当前事实：配置字段、页面用法、标签插件、进阶能力。
4. **`.agents/notes/`** —— 决策的来龙去脉，不是规范；不要把它当现状说明。
5. **`.agents/skills/`** —— 仅在执行发版 / 博客同步等具体流程时读取。

设计取舍、被否掉的方案写入 `.agents/notes/`；用户可见的当前说明写入 `docs/` 与 `README.md`。

## 配置分层

主题配置按以下顺序解析（后者覆盖前者）：

1. `scripts/common/default_config.js` —— 代码侧兜底默认值，保证字段缺失时可用。
2. 主题 `_config.yml` —— 带注释、对外文档化的默认配置；`home_top` 示例数据只在这里。
3. 站点根目录 `_config.<theme-dir>.yml`（如 `_config.tessera.yml`）—— 用户覆盖配置。

合并逻辑在 `scripts/events/init.js`：

- 用 `hexo-util` 的 `deepMerge` 把默认值垫在主题配置下。
- 站点配置中的**数组**由 `applyArrayOverrides()` 整体替换主题数组；`home_top.icons` / `category` 可以直接写更短的列表。
- 修改默认值时，`default_config.js` 与 `_config.yml` 中同时存在的字段必须同步；只存在于 `_config.yml` 的示例数据不需要镜像。

> 历史遗留：`_data/tessera.yml` 已废弃，`init.js` 检测到会报错，要求使用根目录 `_config.tessera.yml`。

## 开发与验证流程

本仓库不单独构建；所有真实渲染验证都在 Hexo 博客里完成。

### 1. 静态检查

```bash
node tools/smoke-test.mjs
```

### 2. 主题改动验证

```bash
# 把当前工作区同步到博客的主题目录（会清空目标目录，见下方授权边界）
tools/sync-to-blog.sh -y <blog-root>/themes/<theme-dir>

# 在博客根目录
pnpm exec hexo clean && pnpm exec hexo generate
```

- 改 Stylus 后**必须**先 `hexo clean`：Hexo 只跟踪 `source/css/index.styl` 的修改时间，`@import` 的分文件不会自动重编译。
- 检查 `public/` 中的首页、文章页、归档、标签、分类、404、CSS 与 JS；不要只看构建是否退出 0。
- 需要预览时再启动 `hexo server`；用户看完后关闭，不要留下长期后台服务。

### 3. 文档站

```bash
cd docs
pnpm install          # 首次或依赖变化
pnpm docs:build
```

VitePress 构建通过不代表锚点一定正确；改动链接/标题后应再做一次锚点检查，或检查 VitePress 的 dead-link 输出。

### 4. 授权边界

- `tools/sync-to-blog.sh` 会**清空并重建**目标主题目录；只在用户明确要求同步、且提供/确认目标目录时执行。若目标目录是 git clone（存在 `.git`），先停下确认，避免误删。
- `tools/release.sh` 会改版本号、提交、推送 `main` 与 tag、创建 GitHub Release；必须获得用户明确授权后执行。
- 不在未授权时提交、推送、删除远端分支或改写历史。

## 编码约定

### 通用

- 交流与文档使用中文；代码标识符、配置键保持既有英文命名。
- 编辑前先读文件；优先 `edit` 做局部修改，不要整文件重写。
- **保持原文件行尾**：本仓库部分文件是 CRLF（如 `_config.yml`、若干 JS / Stylus）。编辑后用 `git diff --stat` 确认没有整文件行尾翻转。
- 不覆盖用户的未提交改动；发现工作区有无关改动时，只处理本次范围，并在汇报中说明。

### Pug

- `page.pug` 用 `case page.type` 分派并 `include` 各页面文件，Pug 编译为 `switch`，所有页面分文件的顶层 `-` 代码块**共享作用域**；`const` / `let` 命名必须跨文件唯一，否则会出现误导性的 `Error parsing body of the with expression`。
- Pug 属性表达式保持简单：复杂字符串先在 `-` 块算好，再 `style=st` / 属性引用。
- 用户可见文案走 `_p()`；不要在新模板里硬编码大段中文，除非是配置驱动的展示内容。
- 第三方资源统一走 `theme.asset` / `url_for()`，不要手写 CDN 域名。
- 依赖 `partial()` 的模板注意 `cache: true` 的副作用；需要页面级变量时不要放进缓存片段。

### Stylus

- 颜色、圆角、阴影、间距优先使用 `var.styl` 令牌或 CSS 自定义属性；新增硬编码颜色前先确认真没有对应令牌。
- 设计令牌出口在 `_global/index.styl`，深色覆盖在 `_mode/darkmode.styl`；新增令牌要同时补浅色与深色。
- `hexo-config()` 读到的是原始 YAML 值；长度值必须兼容数字/字符串。可参考 `rightside_bottom` 的归一化写法。
- `.cardHover` 是核心卡片样式，改它会影响全站；新增卡片优先 `@extend`，不要复制一套。
- 响应式使用现有 `maxWidth*` / `minWidth*` mixin，保持断点一致。

### JavaScript

- 复用 `btf`（`utils.js`）的工具函数；新增交互考虑 Pjax 生命周期，用 `btf.addEventListenerPjax` 或在 `pjaxComplete` 重新初始化。
- 动态 HTML 必须转义（`escapeHtml` / `escapeHTML`）；外部 URL 做协议校验后再写入 `href` / `src`。
- 不引入大型前端框架或新第三方依赖；主题脚本保持原生、可延迟加载。
- 事件委托优先，避免在 Pjax 替换的节点上重复绑定。
- 需要销毁的第三方实例（如 APlayer、图表、评论）在 `pjaxSend` / `pjaxComplete` 正确处理。

### Hexo 脚本

- 新增标签插件放在 `scripts/tag/`，参数解析要明确空格 / 逗号分隔，并在传入 Markdown 内容时使用 `hexo.render.renderSync`。
- 新增 helper / filter 注意 Hexo 的注册时机与 `this` 上下文；生成期错误应明确报错，不要静默吞掉。
- 评论系统名称需要经过 `init.js` 的规范化；新增评论系统要同步 `third-party/comments/`、`newest-comments/`、`card-post-count/` 与文档。
- 修改 `plugins.yml` 时保持包名与版本真实可用；不要重命名 `butterfly-extsrc`、`hexo-butterfly-extjs`。

### 配置与注释

- 配置默认值同时改 `scripts/common/default_config.js` 与 `_config.yml`（两者都有的字段）。
- 注释要描述**实际行为**，不要写「遗留字段」却不说明是否生效；已废弃字段优先移除，不能移除时必须在注释与 docs 中说明。
- 新增配置项要在 `docs/config/reference.md` 或对应指南中补字段说明与默认值。
- 示例数据里不要写会误导用户的「支持渐变」等能力，除非实现真的支持。

### 文档

- `docs/` 是 VitePress 用户文档，面向使用者，不写内部 TODO / 进度。
- 改配置、行为、页面类型、标签插件后，必须回查 `docs/` 对应页面；新增配置项必须有字段说明。
- `README.md` 只保留「是什么 + 特色 + 快速开始 + 指向文档」，技术细节放 `docs/`。
- 文档交叉引用使用相对链接；改标题后检查锚点。

### 安全

- 不把 API key、评论密钥、统计 token 或个人信息写进主题仓库。
- `inject.head` / `inject.bottom` / `footer.custom_text` 是受信任 HTML，不要渲染访客输入。
- 动态页面（说说、友链、搜索结果、最新评论）保持 HTML 转义与 URL 协议校验；外部 JSON 只应来自可信来源。
- 发布前在真实博客确认构建产物不含秘密，并检查第三方资源来源。

## 已知易错点

- **Pug 共享作用域**：见上；命名冲突的报错信息不会直接指向变量。
- **Stylus 缓存**：只改被 `@import` 的文件时，`hexo generate` 可能沿用旧 CSS；必须 `hexo clean`。
- **行尾**：部分文件是 CRLF，批量脚本 / 编辑器可能整文件转成 LF；提交前看 diff。
- **`public/css/index.css` 不是压缩格式**：grep 时要考虑空格与换行。
- **数组覆盖**：站点配置数组现在整体替换主题数组；不要恢复成按位置合并。
- **Pjax**：`aplayerInject.per_page: false` 在 Pjax 开启时仍会全局加载资源，这是为保证跳页后播放器可用；改动前先确认影响。
- **Apache-2.0 署名**：保留 `README.md` 的 Butterfly 致谢，以及 `scripts/tag/note.js` / `tabs.js` 里的 `Modify by Jerry` 注释。

## 可选站点插件

这些插件装在博客根目录，不装在本仓库：

- 必装：`hexo-renderer-pug`、`hexo-renderer-stylus`。
- 可选：`hexo-wordcount`（需 `wordcount.enable: true`）、`hexo-generator-searchdb`（本地搜索）、`hexo-butterfly-extjs`（第三方 CDN 设为 `local` 时）。

## 发布与同步

- 发版必须获得用户明确授权；流程见 [`.agents/skills/release/SKILL.md`](.agents/skills/release/SKILL.md)。
- 同步到博客的验证流程见 [`.agents/skills/sync-blog/SKILL.md`](.agents/skills/sync-blog/SKILL.md)。
- 发布后记得同步博客主题目录；博客是独立仓库，是否提交 / 推送按用户要求执行。

## Agent 工作方式

- 先确认需求范围：改哪个页面 / 模块、是否同步文档、是否要发版或起预览。
- 改动前检查 `git status`；只处理本次范围，不回滚用户已有改动。
- 能用现有令牌、helper、标签插件解决的，不新增重复实现。
- 完成后至少跑：`node tools/smoke-test.mjs`；涉及文档跑 `pnpm docs:build`；涉及模板 / 样式 / 配置同步到真实博客跑 `hexo clean && hexo generate`。
- 汇报中文、结论先行；只写实际跑过的命令与结果，不写「应该没问题」。
