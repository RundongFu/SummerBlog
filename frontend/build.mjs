import { createHash } from 'node:crypto'
import { mkdir, cp, copyFile, readFile, writeFile } from 'node:fs/promises'

const dist = new URL('./dist/', import.meta.url)
await mkdir(dist, { recursive: true })
for (const file of ['style.css', 'app.js', '404.html']) {
  await copyFile(new URL(file, import.meta.url), new URL(file, dist))
}
await cp(new URL('./assets/', import.meta.url), new URL('./assets/', dist), { recursive: true })
// 将开场样式与启动逻辑放进首个响应，避免额外的网络往返。
const read = path => readFile(new URL(path, import.meta.url), 'utf8')
const [html, css, js] = await Promise.all(['index.html','assets/arrival.css','assets/arrival.js'].map(read))
const page = html
  .replace('<link rel="stylesheet" href="assets/arrival.css">', () => '<style>' + css + '</style>')
  .replace('<script src="assets/arrival.js"></script>', () => '<script>' + js + '</script>')

// EdgeOne Pages 会把名字较长的文件当作带哈希的文件，让浏览器缓存一年。
// 给脚本和样式的地址附上内容版本号：文件一改地址就变，老访客不会继续用旧缓存。
// 脚本里动态加载的脚本（如 rhythm.js 加载的频谱数据）先处理，它的变化会体现在上层脚本的版本号里。
async function stamp(text, pattern) {
  const versions = new Map()
  for (const [, , path] of text.matchAll(pattern)) {
    if (versions.has(path)) continue
    const file = new URL(path, dist)
    let code = await readFile(file, 'utf8')
    if (path.endsWith('.js')) {
      const stamped = await stamp(code, /(['"])(assets\/[\w./-]+\.js)(\1)/g)
      if (stamped !== code) await writeFile(file, stamped)
      code = stamped
    }
    versions.set(path, createHash('sha256').update(code).digest('hex').slice(0, 8))
  }
  return text.replace(pattern, (_, open, path, close) => open + path + '?v=' + versions.get(path) + close)
}
await writeFile(new URL('index.html', dist), await stamp(page, /(\b(?:src|href)=")([\w./-]+\.(?:js|css))(")/g))
console.log('静态网页已构建到 dist。')
