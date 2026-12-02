const { deepMerge } = require('hexo-util')
const path = require('path')

// Cache default config to avoid repeated file reads
let cachedDefaultConfig = null

/**
 * Check Hexo version and configuration
 */
function checkHexoEnvironment (hexo) {
  const { version, log, locals } = hexo

  const [major, minor] = version.split('.').map(Number)
  const requiredMajor = 5
  const requiredMinor = 3

  if (major < requiredMajor || (major === requiredMajor && minor < requiredMinor)) {
    log.error('Please update Hexo to V5.3.0 or higher!')
    log.error('請把 Hexo 升級到 V5.3.0 或更高的版本！')
    throw new Error('Hexo version too old')
  }

  // Check for deprecated configuration file
  if (locals.get) {
    const data = locals.get('data')
    if (data && data.tessera) {
      log.error("'tessera.yml' is deprecated. Please use '_config.tessera.yml'")
      log.error("'tessera.yml' 已經棄用，請使用 '_config.tessera.yml'")
      throw new Error('Deprecated configuration file')
    }
  }
}

/**
 * Load default configuration
 */
function loadDefaultConfig () {
  if (cachedDefaultConfig) {
    return cachedDefaultConfig
  }

  const configPath = path.join(__dirname, '../common/default_config.js')
  cachedDefaultConfig = require(configPath)
  return cachedDefaultConfig
}

/**
 * Theme config arrays should be replaced by the site config, not merged by index.
 * Hexo has already merged `_config.<theme>.yml` into `theme.config` by this point,
 * so re-apply array values from the site override before defaults are merged in.
 */
function applyArrayOverrides (target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return

  Object.keys(source).forEach(key => {
    const value = source[key]
    if (Array.isArray(value)) {
      target[key] = value.slice()
      return
    }

    if (value && typeof value === 'object') {
      if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
        target[key] = {}
      }
      applyArrayOverrides(target[key], value)
    }
  })
}

/**
 * Process comment system configuration
 */
function processCommentConfig (themeConfig) {
  const { comments } = themeConfig
  if (!comments || !comments.use) {
    return
  }

  let { use } = comments

  if (!Array.isArray(use)) {
    use = typeof use === 'string' ? use.split(',') : [use]
  }

  use = use
    .map(item => {
      if (typeof item !== 'string') return item
      return item.trim().toLowerCase().replace(/\b[a-z]/g, s => s.toUpperCase())
    })
    .filter(Boolean)

  // Handle Disqus and Disqusjs conflict
  if (use.includes('Disqus') && use.includes('Disqusjs')) {
    hexo.log.warn('Disqus and Disqusjs conflict detected, keeping only the first one')
    hexo.log.warn('檢測到 Disqus 和 Disqusjs 衝突，只保留第一個')
    use = [use[0]]
  }

  themeConfig.comments.use = use
}

hexo.extend.filter.register('before_generate', () => {
  checkHexoEnvironment(hexo)

  const defaultConfig = loadDefaultConfig()
  applyArrayOverrides(hexo.theme.config, hexo.config.theme_config)
  hexo.theme.config = deepMerge(defaultConfig, hexo.theme.config)

  processCommentConfig(hexo.theme.config)
}, 1)
