(() => {
  const cover = document.querySelector('#arrival')
  const status = cover.querySelector('.arrival-status')
  const button = cover.querySelector('button')
  const net = navigator.connection
  const slow = net?.saveData || /2g|3g/.test(net?.effectiveType) || net?.downlink < 1.5
  const lite = !!(slow || navigator.deviceMemory <= 4 || navigator.hardwareConcurrency <= 4)
  cover.classList.toggle('lite', lite)
  let mount, failed = false, limit, lastFrame = -Infinity
  const meter = cover.querySelector('.arrival-meter')
  const bar = meter.querySelector('i'), label = meter.querySelector('span')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const controller = new AbortController(), options = { signal: controller.signal }
  let frame, done = false, ready = false, skip = false, progress = 0

  function clear() {
    done = true
    cancelAnimationFrame(frame)
    clearTimeout(limit)
    controller.abort()
    mount.removeAttribute('inert')
    cover.remove()
    window.dispatchEvent(new Event('arrival-end'))
  }

  function finish() {
    if (done || !ready) return
    done = true
    if (reduced || !cover.animate) return clear()
    const duration = skip ? 680 : 1680
    clearTimeout(limit)
    limit = setTimeout(clear, duration + 500)
    cover.classList.add('departing')
    // 遮罩自下而上揭开，扫到首页标题附近时再开始手写签名。
    setTimeout(() => cover.classList.add('writing'), duration * .45)
    // 两端各用五分之一时间加减速，中段保持匀速。
    const curve = 'linear(0, .0078125 5%, .03125 10%, .0703125 15%, .125 20%, .875 80%, .9296875 85%, .96875 90%, .9921875 95%, 1)'
    const easing = CSS.supports('animation-timing-function', curve) ? curve : 'ease-in-out'
    const timing = { duration, easing }
    // 首页标题显现前，先淡出开场签名，避免两层手写字重叠。
    cover.querySelector('.arrival-heading').animate([
      { opacity: 1 }, { opacity: 0 }
    ], { duration: duration * .36, delay: duration * .08, easing: 'ease-in-out', fill: 'forwards' })
    const stage = document.querySelector('#home .opening-stage')
    if (stage && window.scrollY < 1) {
      stage.animate([
        { transform:'translateY(12%)' },
        { transform:'translateY(0)' }
      ], { duration: duration * .62, easing: 'ease-in-out' })
    }
    // 先让底边完全透明，再上移画面。抵消画面位移，让渐变带始终匀速扫过视口。
    const wipe = Array.from({ length: 25 }, (_, i) => {
      const p = i / 24
      const lift = .5 * Math.max(0, (3 * p - 1) / 2) ** 2
      return { transform: 'translateY(' + (-100 * lift) + '%)', maskPosition: '0% ' + (100 * (p - lift / 1.5)) + '%' }
    })
    const frames = !lite && CSS.supports('mask-position', '0% 0%') ? wipe : [{ opacity: 1 }, { opacity: 0 }]
    const exit = cover.animate(frames, { ...timing, fill:'forwards' })
    exit.finished.then(clear, clear)
  }
  function bypass() {
    if (failed && !ready) return location.reload()
    skip = true
    if (!ready) status.textContent = '正在准备主页…'
    finish()
  }
  cover.querySelector('button').addEventListener('click', bypass, options)
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape') bypass()
    if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key) && event.target.tagName !== 'BUTTON') event.preventDefault()
    event.stopImmediatePropagation()
  }, { ...options, capture:true })
  window.addEventListener('wheel', e => e.stopImmediatePropagation(), { ...options, capture:true, passive:true })
  function retry(message) {
    if (ready || done) return
    failed = true
    status.textContent = message
    button.textContent = '重新加载 ↻'
  }
  // 超时只显示重试，不中断还在下载的主页。
  limit = setTimeout(() => retry('连接较慢，仍在加载主页…'), 18000)
  for (const img of cover.querySelectorAll('img')) {
    const layer = img.closest('.arrival-figure') || img
    const hide = () => { layer.style.visibility = 'hidden' }
    if (!img.naturalWidth) hide()
    img.addEventListener('error', hide, options)
    img.addEventListener('load', () => { layer.style.visibility = '' }, options)
  }
  // 复用原签名笔画，不重复维护两份路径。
  const ink = document.querySelector('#ink-signature').content.querySelector('svg').cloneNode(true)
  ink.querySelector('defs').remove()
  ink.setAttribute('viewBox','0 0 500 112')
  ink.querySelectorAll('g').forEach(g => g.setAttribute('transform','translate(5 0) skewX(-4)'))
  cover.querySelector('.arrival-ink').append(ink)
  const canvas = cover.querySelector('canvas'), ctx = canvas.getContext('2d')
  let w,h,portrait
  function resize() {
    w = cover.clientWidth; h = cover.clientHeight; portrait = w <= h
    const dpr = Math.min(devicePixelRatio, lite ? 1 : 1.6, Math.sqrt((lite ? 900000 : 3200000)/(w*h || 1)))
    canvas.width = w*dpr; canvas.height = h*dpr
    ctx?.setTransform(dpr,0,0,dpr,0,0)
  }
  resize()
  window.addEventListener('resize', resize, options)
  const stars = Array.from({length:lite ? 28 : 95},()=>[Math.random(),Math.random(),Math.random()*6.28])
  function glimmer(t) {
    if (!ctx) return
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#ffefc4'
    const beacon = w*(portrait?.847:.795), y = h*(portrait?.477:.442)
    ctx.save();ctx.translate(beacon,y);ctx.rotate(.09*Math.sin(t*1.3))
    const glow=ctx.createLinearGradient(-.34*w,0,0,0)
    glow.addColorStop(0,'#ffdfa000');glow.addColorStop(1,'#fff1b97d')
    ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-w*.34,-h*.038);ctx.lineTo(-w*.34,h*.038);ctx.fill();ctx.restore()
    for (const [x,z,p] of stars) {
      const a=.5+.5*Math.sin(t*2.7+p), px=x*w, py=z*h*.49
      ctx.globalAlpha=a*.84
      ctx.beginPath();ctx.ellipse(px,py,.85,a*3+.5,0,0,Math.PI*2);ctx.ellipse(px,py,a*2.6+.5,.76,0,0,Math.PI*2);ctx.fill()
      const center = x>.5 ? beacon : w*(portrait?.173:.195)
      ctx.globalAlpha=(1-z)*(.36+.35*Math.sin(p+5*t))
      ctx.fillRect(center+Math.cos(p)*(8+z*58)+3*Math.sin(t+p),h*(.575+z*.22),2+9*a,1.1)
    }
    ctx.globalAlpha=1
  }
  // 开场与 Vue 脱钩。主页完成挂载、样式生效后，给当前背景一段有限的解码时间。
  function decoded(img) {
    if (!img || !img.decode) return Promise.resolve()
    return img.decode().catch(() => {})
  }
  const previews = Promise.all([...cover.querySelectorAll('img')].map(decoded))
  const start = performance.now()
  function upgradeOpening() {
    if (done || lite || reduced || skip || performance.now()-start > 1350) return
    const detail = new Image()
    detail.className = 'detail'
    detail.alt = ''
    detail.decoding = 'async'
    detail.fetchPriority = 'low'
    detail.onload = () => {
      if (done || (detail.naturalHeight > detail.naturalWidth) !== portrait) return
      cover.querySelector('picture').append(detail)
      requestAnimationFrame(() => detail.classList.add('loaded'))
    }
    detail.src = portrait ? 'assets/dawn-tall.webp' : 'assets/dawn-wide.webp'
  }
  // 开场画出第一帧后再请求主页样式和脚本；脚本保持书写顺序执行。
  function loadSite() {
    const assets = document.querySelector('#site-assets')?.content
    if (!assets) return Promise.reject()
    return Promise.all([...assets.children].map(tag => new Promise((resolve, reject) => {
      const style = tag.tagName === 'LINK'
      const el = document.createElement(style ? 'link' : 'script')
      if (style) { el.rel = 'stylesheet'; el.href = tag.getAttribute('href') }
      else { el.src = tag.getAttribute('src'); el.async = false }
      el.onload = resolve
      el.onerror = reject
      ;(style ? document.head : document.body).append(el)
    })))
  }
  // 首帧画完之前插入的资源仍会推迟首帧，所以等下一轮任务再加载；后台标签页不触发动画帧，直接加载。
  const afterPaint = run => document.hidden ? run() : requestAnimationFrame(() => setTimeout(run))
  document.addEventListener('DOMContentLoaded', () => afterPaint(async () => {
    try { await loadSite() } catch { return retry('主页加载失败，请重试') }
    // app.js 在下一轮任务挂载，排在它之后再检查。
    await new Promise(resolve => setTimeout(resolve))
    mount = document.querySelector('#mount')
    const stage = mount?.querySelector('#home .opening-stage')
    if (!stage || mount.hasAttribute('v-cloak')) return retry('主页加载失败，请重试')
    const bg = stage.querySelector(mount.querySelector('#app.night') ? '.night-art img' : 'picture img')
    await Promise.race([Promise.all([previews,decoded(bg)]),new Promise(resolve => setTimeout(resolve,1800))])
    upgradeOpening()
    requestAnimationFrame(() => {
      if (!stage.getBoundingClientRect().height) return retry('主页样式加载失败，请重试')
      ready = true
      clearTimeout(limit)
      if (failed) button.textContent = '跳过开场 ↗'
      status.textContent = ''
      if (skip || reduced) finish()
    })
  }), { once:true })
  function tick(now) {
    if (done) return
    if (now-lastFrame < (lite ? 40 : 16)) { frame=requestAnimationFrame(tick); return }
    // 动画帧时间戳可能早于脚本记录的起点，负值会显示成 -1%。
    const elapsed = Math.max(0, now-start)
    const step = Math.min(100, now-lastFrame)
    lastFrame = now
    if (!reduced) glimmer(elapsed/1000)
    const target = Math.min(ready ? 100 : 88 + 9*(1-Math.exp(-elapsed/9000)),elapsed/(reduced?1:26))
    progress = Math.min(target,progress+step*.09)
    const n=Math.floor(progress)
    if (label.textContent!==n+'%') {
      bar.style.width = progress+'%'
      meter.setAttribute('aria-valuenow',n)
      label.textContent=n+'%'
    }
    if (progress===100) setTimeout(finish,160)
    else frame=requestAnimationFrame(tick)
  }
  frame=requestAnimationFrame(tick)
})()
