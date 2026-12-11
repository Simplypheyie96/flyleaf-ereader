// Store builds only (App Review 5.6): the app ships no trace of the website it shares code with.
// Strips the web page's share/search/install tags from dist/index.html, names the page after the store app,
// and deletes the website's service worker and install manifest (the app never registers them).
// Usage: node scripts/store-html.mjs "<Store app name>"
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs'
const name = process.argv[2]
if (!name) throw new Error('store-html: pass the store app name')
const web = [
  /<link\s+rel="canonical"[^>]*>\s*/g, /<link\s+rel="manifest"[^>]*>\s*/g, /<link\s+rel="apple-touch-startup-image"[^>]*>\s*/g,
  /<meta\s+property="og:[^>]*>\s*/g, /<meta\s+name="twitter:[^>]*>\s*/g, /<meta\s+name="(apple-mobile-web-app-[a-z-]+|mobile-web-app-capable|application-name|google-site-verification|msvalidate\.01|yandex-verification|robots|keywords)"[^>]*>\s*/g,
  /<meta\s+name="(description|apple-itunes-app)"[^>]*>\s*/g,
  /<script>\s*if \(location\.hostname ===[\s\S]*?<\/script>\s*/g,   // website-only analytics
  /<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, /<!--(?!\/?web-->)[\s\S]*?-->\s*/g,
]
let html = readFileSync('dist/index.html', 'utf8')
for (const re of web) html = html.replace(re, '')
html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${name}</title>`).replace(/(id="splash-name"[^>]*>)[^<]*/, `$1${name}`)
writeFileSync('dist/index.html', html)
for (const f of readdirSync('dist')) if (/^(sw\.js|workbox-.*\.js|registerSW\.js|manifest\.webmanifest|site\.webmanifest|robots\.txt|sitemap.*\.xml|google.*\.html|BingSiteAuth\.xml|_headers|_redirects)$/.test(f)) rmSync(`dist/${f}`)
