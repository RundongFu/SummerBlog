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
await writeFile(new URL('index.html', dist), html
  .replace('<link rel="stylesheet" href="assets/arrival.css">', () => '<style>' + css + '</style>')
  .replace('<script src="assets/arrival.js"></script>', () => '<script>' + js + '</script>'))
console.log('静态网页已构建到 dist。')
