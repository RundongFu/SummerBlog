// 依据 React Bits CircularGallery 的圆弧和缓动公式，用原生按钮保留键盘焦点和本地图片支持。
const CircularGallery = {
  props: { items: { type: Array, required: true } },
  emits: ['open'],
  template: '#circular-gallery',
  setup(props, { emit }) {
    const track = Vue.ref(null), active = Vue.ref(0), activeSlot = Vue.ref(count())
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    function count() { return props.items.length }
    // 左右各复制一组卡片，换边发生在画面外，滚动看起来没有尽头。
    const slides = Vue.computed(() => [0, 1, 2].flatMap(copy => props.items.map((item, i) => ({ item, i, copy }))))
    const ring = () => count() * 3
    const wrap = (n, size = count()) => ((n % size) + size) % size
    let width, height, spacing, radius, half, observer, resize
    let position = 0, target = 0, intro = 0, entered, last = 0, frame = 0, visible = false
    let drag, moved = false, snapTimer, wheelOrigin

    function measure() {
      width = track.value.clientWidth
      height = track.value.clientHeight
      spacing = track.value.firstElementChild.offsetWidth * 1.26
      const depth = 3 * height / 16.57
      half = Math.max(width, height * 1.9) / 2
      radius = (half ** 2 + depth ** 2) / (2 * depth)
      wake()
    }
    function wake() {
      if (visible && !frame) frame = requestAnimationFrame(draw)
    }
    function draw(now) {
      frame = 0
      if (!visible || !spacing) return
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60
      last = now
      entered ??= now
      intro = reduced.matches ? 1 : Math.max(intro, Math.min(1, (now - entered) / 1400))
      const before = position
      const ease = drag && moved ? 0.32 : 0.05
      position += (target - position) * (reduced.matches ? 1 : 1 - (1 - ease) ** (dt * 60))
      if (Math.abs(target - position) * spacing < 0.1) position = target
      const scroll = position + 1.6 * (1 - intro) ** 3
      const speed = reduced.matches ? 0 : Math.tanh((position - before) / Math.max(dt, .001) / 3)
      active.value = wrap(Math.round(position))
      activeSlot.value = wrap(Math.round(position) + count(), ring())
      // 三组卡片围成一圈，只在左右淡出区以外换边。
      for (const [i, el] of Array.from(track.value.children).entries()) {
        const offset = wrap(i - count() - scroll + ring() / 2, ring()) - ring() / 2
        const x = offset * spacing
        const reach = Math.min(Math.abs(x), half)
        const angle = Math.sign(x) * Math.asin(reach / radius)
        const arc = radius - Math.sqrt(radius ** 2 - reach ** 2)
        const t = Math.max(0, Math.min(1, intro * 2.2 - Math.abs(offset) * .22))
        const shown = t * t * (3 - 2 * t)
        const y = arc + (1 - shown) * height * .108
        const phase = now * .0024 + offset
        const wave = speed * Math.sin(phase) * 6
        el.style.opacity = shown
        el.style.transform = 'translate3d('+ x +'px,'+ y +'px,0) rotate('+ angle +'rad) perspective(850px) rotateY('+ wave +'deg) rotateX('+ (speed * Math.cos(phase) * 3) +'deg)'
      }
      if (intro < 1 || position !== target || speed) wake()
      else last = 0
    }
    function go(slot) {
      clearTimeout(snapTimer)
      wheelOrigin = undefined
      intro = 1
      target = slot
      wake()
    }
    function step(by) { go(Math.round(target) + by) }
    function keyMove(e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      step(e.key === 'ArrowRight' ? 1 : -1)
      if (track.value.contains(e.target)) track.value.children[wrap(Math.round(target) + count(), ring())].focus({preventScroll:true})
    }
    function wheel(e) {
      if (e.ctrlKey || drag || !spacing) return
      const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY)
      const delta = horizontal ? e.deltaX : e.deltaY
      // 普通纵向滚轮只在卡片主体可见时接管，页面上下滚动可从图外继续。
      const rect = track.value.getBoundingClientRect()
      if (!delta || (!horizontal && !e.shiftKey && (rect.top < -height * .15 || rect.bottom > innerHeight + height * .2 || !e.target.closest('button')))) return
      e.preventDefault()
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? spacing : 1
      wheelOrigin ??= Math.round(target)
      target += delta * unit / spacing
      clearTimeout(snapTimer)
      snapTimer = setTimeout(() => {
        const shift = target - wheelOrigin
        const steps = Math.abs(shift) > .16 ? Math.sign(shift) * Math.max(1, Math.round(Math.abs(shift))) : 0
        go(wheelOrigin + steps)
      }, 140)
      wake()
    }
    function start(e) {
      if (!e.isPrimary || e.button !== 0 || drag) return
      moved = false
      drag = { id:e.pointerId, x:e.clientX, y:e.clientY, origin:position, time:e.timeStamp, prev:e.clientX, speed:0 }
      e.target.setPointerCapture(e.pointerId)
    }
    function move(e) {
      if (drag?.id !== e.pointerId) return
      const dx = e.clientX - drag.x
      if (!moved && (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(e.clientY - drag.y))) return
      moved = true
      track.value.classList.add('dragging')
      const dt = Math.max(8, e.timeStamp - drag.time)
      drag.speed = .5 * drag.speed + .5 * (e.clientX - drag.prev) / dt
      drag.prev = e.clientX
      drag.time = e.timeStamp
      go(drag.origin - dx / spacing)
    }
    function end(e) {
      if (drag?.id !== e.pointerId) return
      if (moved) {
        const fling = e.type === 'pointerup' && e.timeStamp - drag.time < 90 ? drag.speed * 180 / spacing : 0
        go(Math.round(target - Math.min(1.2, Math.max(-1.2, fling))))
      }
      track.value.classList.remove('dragging')
      drag = null
    }
    function open(e, i) {
      if (e.detail && moved) return
      go(i + count() * Math.round((position - i) / count()))
      emit('open', props.items[i])
    }
    Vue.onMounted(() => {
      resize = new ResizeObserver(measure)
      resize.observe(track.value)
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        last = 0
        wake()
      }, {threshold: .15})
      observer.observe(track.value)
      measure()
    })
    Vue.onBeforeUnmount(() => {
      observer.disconnect()
      resize.disconnect()
      clearTimeout(snapTimer)
      cancelAnimationFrame(frame)
    })
    return { track, active, activeSlot, slides, step, keyMove, start, move, end, wheel, open }
  }
}
