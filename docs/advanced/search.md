# 搜索

Tessera 支持三种搜索方案，通过 `search.use` 选择一种，留空则不启用搜索。

```yaml
search:
  use:               # algolia_search / local_search / docsearch
  placeholder:        # 搜索框占位提示（三种方案通用；留空用内置文案）
```

## 本地搜索 local_search

最简单、无需第三方账号。需安装站点插件 **`hexo-generator-searchdb`**（装在博客根目录）：

```bash
npm install hexo-generator-searchdb --save
```

在**站点** `_config.yml` 配置生成器：

```yaml
search:
  path: search.xml
  field: post
  content: true
```

在主题配置开启：

```yaml
search:
  use: local_search
  local_search:
    preload: false          # 页面加载时就预载搜索数据
    top_n_per_article: 1     # 每篇文章最多显示几条匹配（-1 全部）
    unescape: false          # 是否反转义 HTML
    pagination:
      enable: false
      hitsPerPage: 8
    CDN:                     # 覆盖搜索数据文件地址（如 https://cdn.example.com/search.xml）
```

`CDN` 是**完整地址**，会直接替换站点 `search.path`，不是 CDN 域名前缀。

## Algolia 搜索 algolia_search

使用 [Algolia](https://www.algolia.com/) 托管搜索。通常配合 `hexo-algoliasearch` 之类的插件把索引推送到 Algolia，主题侧只需开启：

```yaml
search:
  use: algolia_search
  algolia_search:
    hitsPerPage: 6           # 每页结果数
```

Algolia 的 appId / apiKey / indexName 在**站点** `_config.yml` 的 `algolia` 节点配置（取决于你使用的索引插件）。主题同时支持用环境变量覆盖：`ALGOLIA_APP_ID`、`ALGOLIA_API_KEY`、`ALGOLIA_INDEX_NAME`（优先级高于站点配置），适合在部署平台保存密钥。

## DocSearch docsearch

使用 [Algolia DocSearch](https://docsearch.algolia.com/)：

```yaml
search:
  use: docsearch
  docsearch:
    appId:
    apiKey:
    indexName:
    option:                  # 透传给 DocSearch 的额外配置
```
