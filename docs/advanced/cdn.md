# CDN 与注入

这一组配置控制主题脚本 / 样式从哪里加载，以及如何往页面里注入自定义代码。

## CDN

```yaml
CDN:
  internal_provider: local      # 主题自身脚本：local / jsdelivr / unpkg / cdnjs / custom
  third_party_provider: jsdelivr # 第三方库：local / jsdelivr / unpkg / cdnjs / custom
  version: true                  # URL 是否带版本号
  custom_format:                 # 自定义 URL 模板（provider 为 custom 时）
  option:                        # 单独覆盖某个资源的 URL
```

| 字段 | 说明 |
| --- | --- |
| `internal_provider` | 主题自带脚本（main、utils 等）的来源。**开发版只能用 `local`** |
| `third_party_provider` | 第三方库（fancybox、mathjax、prismjs 等）的来源 |
| `version` | 是否在 URL 上附加版本号 |
| `custom_format` | 自定义 URL 模板，例如 `https://cdn.staticfile.org/${cdnjs_name}/${version}/${min_cdnjs_file}` |
| `option` | 逐个资源覆盖 URL（键见 `_config.yml` 注释里的清单，如 `fontawesome`、`mathjax`、`fancybox` 等） |

::: warning 本地化第三方脚本
当把 `third_party_provider` 设为 `local`（不走 CDN）时，需要安装站点插件 **`hexo-butterfly-extjs`**（装在博客根目录），它提供打包好的第三方脚本本地副本。
:::

资源与 CDN 文件的映射关系定义在主题的 `plugins.yml` 中，由 `scripts/events/cdn.js` 据此拼装最终 URL。

::: warning CDN 可用性与完整性
不同 CDN 的收录范围和目录结构并不一致，`cdnjs` 不保证覆盖 `plugins.yml` 中的所有资源；切换 provider 后请执行一次 `hexo clean && hexo generate` 并检查生成的 URL。主题不会自动为跨域资源附加 SRI，生产环境可优先使用 `local`，或在部署层补充 CSP / SRI。
:::

## 注入自定义代码 inject

往 `<head>` 结尾前、或 `<body>` 结尾前插入任意 HTML / CSS / JS：

```yaml
inject:
  head:
    - <link rel="stylesheet" href="/custom.css">
  bottom:
    - <script src="/custom.js"></script>
```

## Pjax

开启后，跳页时只替换正文、不整页重载，切换更流畅且背景（含玻璃碎片背景画布）不重绘。

```yaml
pjax:
  enable: true
  exclude:               # 排除的页面（这些页面整页跳转）
    - /music/
```

::: tip
若某个第三方组件在 Pjax 跳页后失效，通常是它的初始化脚本没在 Pjax 完成回调里重新执行。可把该页加入 `pjax.exclude`，或检查注入脚本的初始化时机。
:::

## 音乐播放器 aplayer / meting

```yaml
aplayerInject:
  enable: false
  per_page: true         # true 所有页面加载；false 仅 front-matter 带 aplayer: true 的页面加载
```

开启后主题会加载 APlayer / MetingJS 的资源，供你通过 `inject` 等方式嵌入音乐播放器。

::: tip Pjax 下的行为
条件实际是「`pjax.enable` **或** `per_page` **或** `page.aplayer`」。因为 Pjax 默认开启，`per_page: false` 在默认配置下并不会减少加载——Pjax 跳页后需要播放器资源在场才能重新初始化。
:::

## PWA

渐进式网页应用支持，需配合 `hexo-offline` 等插件生成 Service Worker：

```yaml
pwa:
  enable: false
  manifest:              # 必填：manifest.json 的路径
  theme_color:           # 可选：Windows 磁贴颜色（msapplication-TileColor）
  apple_touch_icon:
  favicon_32_32:
  favicon_16_16:
  mask_icon:
```

`pwa.theme_color` 只输出 Windows 磁贴的 `msapplication-TileColor` meta；全站主题色（含浏览器地址栏的 `theme-color`）仍由顶层的 [`theme_color`](/guide/appearance#字体与配色) 与 `display_mode` 控制。

## Instant.page

```yaml
instantpage: false       # 鼠标悬停链接时预加载目标页
```
