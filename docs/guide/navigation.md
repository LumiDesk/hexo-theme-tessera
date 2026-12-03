# 导航与菜单

Tessera 顶部是一条**全宽贴顶的磨砂玻璃导航栏**：左侧是站点 Logo / 标题，右侧是菜单与搜索（菜单项为胶囊药丸样式，悬停呈现磨砂折射高光）。下滑时博客标题会垂直滚动切换成当前文章标题，悬停其上则反向显示「返回首页」。

## 导航栏 `nav`

```yaml
nav:
  logo: /img/tessera-logo.svg   # 导航栏 Logo 图片
  display_title: true           # 是否显示站点标题
  display_post_title: true      # 下滑时是否在导航栏显示文章标题（标题滚动切换）
```

| 字段 | 默认 | 说明 |
| --- | --- | --- |
| `logo` | `/img/tessera-logo.svg` | 导航栏左侧 Logo |
| `display_title` | `true` | 是否显示站点标题文字 |
| `display_post_title` | `true` | 开启后，文章页下滑时导航栏标题会从「博客名」滚动切换为「文章标题」 |

::: tip 顶栏行为
Tessera 的顶栏是一条始终固定在页面顶部的全宽磨砂导航条：未滚动时无分割线，下滑后出现分割线与阴影。它不会像某些主题那样随滚动方向整体收起或展开。
:::

## 菜单 `menu`

菜单支持**二级下拉**。格式为 `名称: 链接 || 图标`，图标使用 [Font Awesome](https://fontawesome.com/icons) 类名。要做二级菜单，把父项写成 `名称||图标:` 然后在其下缩进子项。

```yaml
menu:
  首页: / || fas fa-home
  归档: /archives/ || fas fa-archive
  标签: /tags/ || fas fa-tags
  分类: /categories/ || fas fa-folder-open
  清单||fas fa-list:
    音乐: /music/ || fas fa-music
    电影: /movies/ || fas fa-video
  关于: /about/ || fas fa-heart
```

- 一级项：`显示名称: 路径 || 图标类`
- 二级项：父级写成 `显示名称||图标类:`，子项缩进，每项同样是 `名称: 路径 || 图标`
- 图标可省略（只写 `名称: 路径`）。注意：**桌面端顶栏的一级菜单只显示文字**，配置的图标会被隐藏；图标会保留在二级下拉和移动端抽屉菜单中，所以仍建议填写
- 二级菜单父项还可以写第三段 `hide`（`名称||图标||hide`）：在移动端抽屉菜单里该组默认折叠，点击父项才展开；不写时默认展开

::: tip 标签 / 分类 / 归档页
菜单里链接的 `/tags/`、`/categories/`、`/archives/` 等页面需要你在博客中创建对应的页面或开启归档生成。标签墙、分类墙的页面用法见[特色页面](/guide/pages)。
:::

## 社交图标 `social`

显示在侧栏作者卡中的社交链接。格式为 `图标: 链接 || 描述 || 浅色 || 深色`：

```yaml
social:
  fab fa-github: https://github.com/xxxxx || Github || '#24292e' || '#f0f6fc'
  fas fa-envelope: mailto:xxxxxx@gmail.com || Email || '#4a7dbe'
  fab fa-twitter: https://twitter.com/xxxxx || Twitter || '#1da1f2'
```

| 段 | 说明 |
| --- | --- |
| 键（`fab fa-github`） | Font Awesome 图标类 |
| 第 1 段 | 链接地址 |
| 第 2 段 | 鼠标悬停提示 / 无障碍描述 |
| 第 3 段 | 浅色模式下的图标颜色 |
| 第 4 段 | 深色模式下的图标颜色（可省略） |

颜色规则：

- 只写第 3 段时，浅色 / 深色共用这一个颜色，旧配置无需改动；
- 第 4 段省略或留空时，深色沿用第 3 段的颜色；
- 两段都不写时，图标继承作者卡的文字颜色；
- **颜色值用引号包起来**，如 `'#24292e'`；否则 `#` 会被 YAML 当作注释，颜色失效。

## 相关阅读

- 顶层的 `social` 只影响侧栏作者卡；关于页有自己的社交图标，写在页面 front-matter 的 `about.social` 里，见[特色页面 · 关于页](/guide/pages#about)
- 页脚导航 `footer.nav` 的写法见[配置参考 · 页脚](/config/reference#footer)
