// 明信片：用当前海岸背景、天气和访客昵称在本地画一张图，不上传任何数据。
function usePostcard(weather, night) {
  const { ref, nextTick, onBeforeUnmount } = Vue
  const W = 1200, H = 800, PAD = 30
  const dialog = ref(null), canvas = ref(null), preview = ref('')
  // 微信、QQ 等应用内浏览器会拦截下载，只能长按图片保存。
  const inApp = /MicroMessenger|\sQQ\/|Weibo|DingTalk|AlipayClient|aweme|xhsdiscover|baiduboxapp/i.test(navigator.userAgent)
  const name = ref(''), status = ref(''), busy = ref(false)
  const kai = "'STKaiti',KaiTi,'Kaiti SC',serif"
  const images = new Map()
  let drawId = 0, timer

  function load(src) {
    if (!images.has(src)) images.set(src, new Promise((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve(img)
      img.onerror = reject
      img.src = src
    }))
    return images.get(src)
  }
  // 优先用高清横幅背景，失败时退回预览图。
  async function background() {
    const art = weather.current.art
    const src = (night.value ? art.night : art.day).replace('assets/preview/', 'assets/')
    try { return await load(src) } catch { return load(src.replace('assets/', 'assets/preview/')) }
  }
  function today() {
    const d = new Date(Date.now() + 8 * 3600000)
    return d.getUTCFullYear() + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') + '.' + String(d.getUTCDate()).padStart(2, '0')
  }
  // 文字过宽时逐步缩小字号。
  function fit(ctx, text, size, max, family, weight = '') {
    do ctx.font = weight + ' ' + size + 'px ' + family
    while (ctx.measureText(text).width > max && --size > 18)
  }

  async function draw() {
    const id = ++drawId
    const el = canvas.value
    if (!el) return
    let bg, cat, qr
    try { [bg, cat, qr] = await Promise.all([background(), load('assets/preview/cat.webp').catch(() => null), load('assets/site-qr.png').catch(() => null)]) }
    catch { status.value = '背景图加载失败，请稍后再试'; return }
    if (id !== drawId) return
    const ctx = el.getContext('2d')
    // 纸面与照片区。照片按“覆盖”裁切，保留右侧的灯塔。
    ctx.fillStyle = '#fffdf4'
    ctx.fillRect(0, 0, W, H)
    const iw = W - PAD * 2, ih = H - PAD * 2, scale = Math.max(iw / bg.width, ih / bg.height)
    const sw = iw / scale, sh = ih / scale
    ctx.save()
    ctx.beginPath(); ctx.roundRect(PAD, PAD, iw, ih, 14); ctx.clip()
    ctx.drawImage(bg, (bg.width - sw) * .62, (bg.height - sh) * .5, sw, sh, PAD, PAD, iw, ih)
    const shade = ctx.createLinearGradient(0, PAD, 0, H - PAD)
    shade.addColorStop(0, night.value ? '#06143099' : '#0a2a4a66')
    shade.addColorStop(.45, '#0a2a4a00')
    shade.addColorStop(1, night.value ? '#061430cc' : '#0a2a4a99')
    ctx.fillStyle = shade
    ctx.fillRect(PAD, PAD, iw, ih)
    ctx.restore()

    ctx.fillStyle = '#fff8e8'
    ctx.shadowColor = '#04122a99'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 2
    ctx.font = '600 20px Georgia,serif'
    ctx.letterSpacing = '6px'
    ctx.fillText('GREETINGS FROM DALIAN', PAD + 46, PAD + 64)
    ctx.letterSpacing = '0px'
    const who = name.value.trim() || '远方的朋友'
    fit(ctx, '致 ' + who + '：', 68, iw - 380, kai)
    ctx.fillText('致 ' + who + '：', PAD + 46, PAD + 150)
    // 右下角留给二维码，天气文案不越过它。
    fit(ctx, weather.caption, 40, iw - 300, kai)
    ctx.fillText(weather.caption, PAD + 46, H - PAD - 150)
    const d = weather.data
    ctx.font = '500 22px "Microsoft YaHei","PingFang SC",sans-serif'
    ctx.fillText(today() + ' · 大连' + (d ? ' · ' + d.text + ' ' + d.temp + '°C' : ''), PAD + 48, H - PAD - 92)
    // 本站二维码：每个模块 4 像素，关闭平滑保持边缘锐利，方便扫码。
    const qs = 132, qx = W - PAD - 30 - qs, qy = H - PAD - 30 - qs - 26
    ctx.font = '44px ' + kai
    ctx.textAlign = 'right'
    ctx.fillText('—— 夏陌', qr ? qx - 28 : W - PAD - 52, H - PAD - 50)
    ctx.textAlign = 'left'
    ctx.shadowColor = 'transparent'
    if (qr) {
      ctx.save()
      ctx.shadowColor = '#04122a55'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3
      ctx.fillStyle = '#fffdf4'
      ctx.beginPath(); ctx.roundRect(qx, qy, qs, qs + 26, 10); ctx.fill()
      ctx.restore()
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(qr, qx, qy, qs, qs)
      ctx.imageSmoothingEnabled = true
      ctx.fillStyle = '#103d60'
      ctx.font = '600 13px "Microsoft YaHei","PingFang SC",sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('扫码来看海', qx + qs / 2, qy + qs + 15)
      ctx.textAlign = 'left'
    }

    // 右上角的邮票与邮戳。
    const sx = W - PAD - 190, sy = PAD + 34, s = 132, sh2 = s * 1.2
    const stamp = document.createElement('canvas')
    stamp.width = s; stamp.height = sh2
    const st = stamp.getContext('2d')
    st.fillStyle = '#fffdf4'
    st.fillRect(0, 0, s, sh2)
    st.fillStyle = night.value ? '#183a66' : '#8fd2ee'
    st.fillRect(10, 10, s - 20, sh2 - 20)
    if (cat) st.drawImage(cat, 22, 26, s - 44, (s - 44) * cat.height / cat.width)
    st.fillStyle = night.value ? '#fff1c8' : '#103d60'
    st.font = '700 14px Georgia,serif'
    st.textAlign = 'center'
    st.fillText('DALIAN', s / 2, sh2 - 22)
    // 沿四边挖出齿孔。
    st.globalCompositeOperation = 'destination-out'
    for (let i = 0; i <= 12; i++) for (const [x, y] of [[i * s / 12, 0], [i * s / 12, sh2], [0, i * sh2 / 12], [s, i * sh2 / 12]]) {
      st.beginPath(); st.arc(x, y, 4.5, 0, Math.PI * 2); st.fill()
    }
    ctx.save()
    ctx.translate(sx + s / 2, sy + sh2 / 2); ctx.rotate(.05)
    ctx.shadowColor = '#04122a66'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3
    ctx.drawImage(stamp, -s / 2, -sh2 / 2)
    ctx.restore()
    ctx.save()
    ctx.strokeStyle = '#fff3d6cc'; ctx.fillStyle = '#fff3d6cc'; ctx.lineWidth = 2.5
    ctx.beginPath(); ctx.arc(sx - 22, sy + 112, 56, 0, Math.PI * 2); ctx.stroke()
    ctx.beginPath(); ctx.arc(sx - 22, sy + 112, 46, 0, Math.PI * 2); ctx.stroke()
    ctx.font = '600 15px Georgia,serif'; ctx.textAlign = 'center'
    ctx.fillText('大连', sx - 22, sy + 104)
    ctx.fillText(today(), sx - 22, sy + 126)
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(sx + 40, sy + 92 + i * 13)
      ctx.bezierCurveTo(sx + 70, sy + 82 + i * 13, sx + 90, sy + 102 + i * 13, sx + 130, sy + 92 + i * 13); ctx.stroke()
    }
    ctx.restore()
    // 长按保存的是这张预览图；base64 过大时微信可能保存失败，所以用 JPEG 控制体积。
    preview.value = el.toDataURL('image/jpeg', .82)
    status.value = ''
  }

  function redraw() {
    clearTimeout(timer)
    timer = setTimeout(draw, 120)
  }
  async function open() {
    status.value = ''
    dialog.value.showModal()
    await nextTick()
    draw()
  }
  function close() { dialog.value?.close() }
  async function save() {
    if (inApp) return draw()
    if (busy.value) return
    busy.value = true
    await draw()
    canvas.value.toBlob(blob => {
      busy.value = false
      if (!blob) { status.value = '生成失败，请重试'; return }
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = '大连明信片-' + (name.value.trim() || '远方的朋友') + '.png'
      document.body.append(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      status.value = '已保存到下载文件夹'
    }, 'image/png')
  }
  onBeforeUnmount(() => clearTimeout(timer))
  return Vue.reactive({ dialog, canvas, preview, inApp, name, status, busy, open, close, redraw, save, width: W, height: H })
}
