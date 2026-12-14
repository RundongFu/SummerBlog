const { createApp, nextTick, onBeforeUnmount, onMounted, ref } = Vue


// 栏目手写字：与首页签名一样，以约 100 × 110 的字格记录笔画粗细和轨迹。
const headingStrokes = {
  个: [
    '5.8 M49 9 Q48 24 9 59',
    '6.2 M49 17 C64 31 77 47 95 50',
    '6.5 M49 42 C51 51 47 84 48 98'
  ],
  人: [
    '6.3 M51 12 C53 34 40 75 7 94',
    '6.6 M47 41 C62 61 74 86 96 91'
  ],
  项: [
    '5.4 M6 28 Q12 30 37 22',
    '6 M23 27 Q26 33 22 67',
    '5.7 M6 73 Q12 74 39 58',
    '5.6 M40 17 Q49 17 94 9',
    '5 M66 15 Q65 23 55 32',
    '5.5 M45 32 Q47 36 43 73',
    '5.8 M46 34 C63 30 88 24 86 30 L80 70',
    '5.6 M65 43 C67 65 59 85 29 97',
    '6.1 M65 76 Q78 83 92 95'
  ],
  目: [
    '6.3 M22 20 C26 26 17 82 19 97',
    '6.4 M24 22 C44 17 83 6 81 15 Q78 52 73 93',
    '4.7 M24 43 Q42 38 62 37',
    '4.6 M22 65 Q46 59 60 59',
    '5.7 M19 89 Q48 82 74 82'
  ],
  爱: [
    '5.4 M77 7 Q59 15 20 19',
    '5 M25 26 Q28 27 31 33',
    '5 M46 22 Q50 25 52 31',
    '5.2 M77 18 Q76 22 66 31',
    '5.8 M13 38 Q15 44 9 54',
    '5 M15 41 C36 37 87 29 93 34 L83 46',
    '5 M23 54 Q39 54 80 47',
    '5.8 M45 42 Q42 72 6 93',
    '4.9 M40 66 C54 63 80 55 74 63 Q55 90 25 99',
    '5.8 M37 70 Q69 92 95 94'
  ],
  好: [
    '5.8 M32 10 Q33 18 14 61 Q28 67 43 81',
    '5.3 M42 32 Q43 71 6 93',
    '5.2 M4 46 Q21 43 46 35',
    '5.3 M48 22 C54 23 86 9 85 15 Q83 20 64 39',
    '5.9 M61 35 C78 46 73 101 64 97 L51 87',
    '5.5 M41 58 Q64 52 96 49'
  ],
  友: [
    '5.8 M8 35 Q20 37 89 21',
    '6.1 M48 8 C49 25 35 66 4 88',
    '5.3 M39 52 C56 49 84 38 78 47 Q58 84 21 98',
    '6.1 M34 58 C55 72 74 91 96 92'
  ],
  链: [
    '5.4 M26 12 Q25 25 5 45',
    '5 M18 31 Q28 30 38 26',
    '4.6 M13 46 L33 41',
    '5 M5 63 Q18 61 36 55',
    '5.7 M23 46 Q24 57 19 89 Q28 83 35 75',
    '5.1 M55 25 Q66 24 93 17',
    '5 M73 7 Q72 18 54 48 Q67 45 90 40',
    '4.9 M54 65 Q70 61 95 58',
    '5.8 M76 33 Q78 43 73 79',
    '5.6 M41 15 Q47 18 49 25',
    '5.1 M37 48 Q43 46 49 44 Q50 54 41 78',
    '5.8 M29 94 C46 65 58 97 99 91'
  ],
  联: [
    '5.4 M4 23 Q11 24 45 15',
    '5.4 M15 23 Q17 30 13 75',
    '4.2 M16 40 L34 35',
    '4.2 M15 57 L33 52',
    '5 M4 79 Q14 77 44 64',
    '5.7 M37 19 Q38 36 32 97',
    '5.7 M53 15 Q60 21 62 27',
    '5.3 M86 8 Q84 16 71 28',
    '5 M48 38 Q59 38 91 31',
    '5.2 M46 60 Q68 55 96 51',
    '5.6 M69 36 Q72 78 43 96',
    '5.8 M69 57 Q80 82 97 92'
  ],
  系: [
    '5.5 M77 8 Q66 14 19 20',
    '5.1 M47 18 Q46 24 26 39 L58 34',
    '5.5 M70 24 Q64 33 16 59 Q38 56 80 50',
    '5.6 M72 41 Q82 48 88 58',
    '6.2 M51 55 C53 67 52 94 47 98 L35 89',
    '5.6 M29 68 Q25 77 7 87',
    '5.9 M68 65 Q82 72 93 83'
  ],
  我: [
    '5.3 M43 13 Q34 20 10 26',
    '5.5 M5 46 Q13 47 95 32',
    '5.9 M33 22 C37 40 33 93 29 97 L16 87',
    '5.4 M6 77 Q14 76 47 55',
    '6 M56 7 C54 33 66 81 89 94 Q93 96 94 77',
    '5.3 M83 48 Q76 68 42 88',
    '5.5 M74 12 Q80 15 86 23'
  ]
}

const InkHeading = {
  props: { label: { type: String, required: true } },
  template: '#ink-heading',
  setup({ label }) {
    const element = ref(null)
    const letters = Array.from(label)
    if (!letters.every(char => headingStrokes[char])) return { letters: [] }
    let start = 40
    const groups = letters.map(char => {
      const paths = headingStrokes[char].map(stroke => {
        const [width, d] = stroke.split(' M')
        const duration = Math.min(215, 78 + d.length * 3)
        const style = { '--start': start + 'ms', '--time': duration + 'ms' }
        start += Math.round(duration * .74)
        return { width, d: 'M' + d, style }
      })
      start += 36
      return paths
    })
    let observer
    onMounted(() => {
      if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .4) return
        element.value.classList.add('writing')
        observer.disconnect()
      }, { threshold: .4 })
      element.value.classList.add('waiting')
      observer.observe(element.value)
    })
    onBeforeUnmount(() => observer?.disconnect())
    return { element, letters, groups }
  }
}

// 固定为建站起算时刻，所有时区和构建版本共用。
const siteStartedAt = Date.parse('2026-12-12T19:01:11+08:00')

function useSiteUptime() {
  const uptime = ref('')
  const pad = n => String(n).padStart(2, '0')
  let timer
  function refresh() {
    clearTimeout(timer)
    const elapsed = Math.max(0, Date.now() - siteStartedAt)
    const seconds = Math.floor(elapsed / 1000)
    const days = Math.floor(seconds / 86400)
    const hours = Math.floor(seconds / 3600) % 24
    const minutes = Math.floor(seconds / 60) % 60
    uptime.value = days + ' 天 ' + pad(hours) + ' 时 ' + pad(minutes) + ' 分 ' + pad(seconds % 60) + ' 秒'
    if (!document.hidden) timer = setTimeout(refresh, 1000 - elapsed % 1000)
  }
  onMounted(() => {
    refresh()
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('pageshow', refresh)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', refresh)
    window.removeEventListener('pageshow', refresh)
  })
  return uptime
}

function useTimeTheme() {
  const modes = { auto:'自动', day:'白天', night:'夜晚' }
  const key = 'xiamo-theme'
  const beijing = () => new Date(Date.now() + 8*3600000)
  const mode = ref('auto'), hour = ref(beijing().getUTCHours())
  try {
    const saved = localStorage.getItem(key)
    if (Object.hasOwn(modes, saved)) mode.value = saved
  } catch { /* 隐私模式下仅在当前页面保存 */ }
  const night = Vue.computed(() => mode.value === 'auto' ? hour.value < 6 || hour.value >= 18 : mode.value === 'night')
  let timer
  function refresh() {
    clearTimeout(timer)
    const now = new Date()
    hour.value = beijing().getUTCHours()
    timer = setTimeout(refresh, 60000 - now.getSeconds()*1000 - now.getMilliseconds())
  }
  function choose(value) {
    mode.value = value
    refresh()
    try { localStorage.setItem(key,value) } catch { /* 当前页面仍可切换 */ }
  }
  onMounted(() => {
    refresh()
    window.addEventListener('pageshow',refresh)
    document.addEventListener('visibilitychange',refresh)
  })
  onBeforeUnmount(() => {
    clearTimeout(timer)
    window.removeEventListener('pageshow',refresh)
    document.removeEventListener('visibilitychange',refresh)
  })
  return { modes, mode, night, choose }
}
// 参考 GlassSurface，仅折射导航背后的海岸，文字放在滤镜上层。
const glassNav = {
  mounted(nav) {
    const map = nav.querySelector('feImage')
    const glint = nav.querySelector('.nav-glint')
    const events = new AbortController()
    const listen = (type, handler) => nav.addEventListener(type, handler, { signal: events.signal })
    let hovered
    function highlight() {
      const link = hovered || nav.querySelector('a:focus-visible') || nav.querySelector('.current')
      if (!link) return
      glint.style.width = link.offsetWidth + 'px'
      glint.style.transform = 'translateX(' + link.offsetLeft + 'px)'
      glint.style.opacity = link.offsetWidth ? '1' : '0'
    }
    listen('pointerover', e => {
      hovered = e.target.closest('a')
      highlight()
    })
    listen('pointerleave', () => { hovered = null; highlight() })
    listen('focusin', highlight)
    listen('focusout', () => queueMicrotask(highlight))

    // 为胶囊生成法线贴图。中间为中性灰，圆弧边缘向内弯折；尺寸变化时才重算。
    const supportsLens = CSS.supports('backdrop-filter', 'url(#nav-glass)') && !!window.chrome
    function resize() {
      highlight()
      const w = nav.clientWidth, h = nav.clientHeight
      if (!supportsLens || !w || !h) return
      const canvas = document.createElement('canvas')
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const image = ctx.createImageData(w, h)
      const r = h / 2
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + .5 - Math.max(r, Math.min(w - r, x + .5))
          const dy = y + .5 - r
          const distance = Math.hypot(dx, dy)
          const edge = Math.max(0, (distance - r * .62) / (r * .38))
          const bend = Math.min(1, edge * edge) * 22 / Math.max(1, distance)
          const i = (y * w + x) * 4
          image.data[i] = 127.5 + dx * bend
          image.data[i + 1] = 127.5 + dy * bend
          image.data[i + 3] = 255
        }
      }
      ctx.putImageData(image, 0, 0)
      map.setAttribute('href', canvas.toDataURL())
      nav.style.setProperty('--nav-lens', 'url(#nav-glass) saturate(1.35)')
    }
    const observer = new ResizeObserver(resize)
    observer.observe(nav)
    nav.disposeGlass = () => { observer.disconnect(); events.abort() }
  },
  updated(nav) { nav.dispatchEvent(new Event('focusin')) },
  unmounted(nav) { nav.disposeGlass() }
}

// 栏目内容进入视口时依次浮现；数值为出场次序。不支持或减少动态效果时直接显示。
const reveal = {
  mounted(el, { value = 0 }) {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    el.style.setProperty('--reveal-delay', 120 + value * 90 + 'ms')
    el.classList.add('reveal')
    el.revealObserver = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      el.classList.add('revealed')
      el.revealObserver.disconnect()
    }, { threshold: .2 })
    el.revealObserver.observe(el)
  },
  unmounted(el) { el.revealObserver?.disconnect() }
}

// 模板编译与首次挂载各占一段任务，避免开场动画里出现一整段长帧。
const render = Vue.compile(document.getElementById('mount').innerHTML)
setTimeout(() => createApp({
  render,
  directives: { glassNav, reveal, nuzzle: shoreNuzzle, shoreFx: shoreEffects },
  components: { CircularGallery, StarrySky, CoastAir, InkHeading, InkSignature: { props: ['part'], template: '#ink-signature' } },
  setup() {
    const uptime = useSiteUptime()
    const { modes, mode, night: timeNight, choose: setMode } = useTimeTheme()
    const weather = useDalianWeather(timeNight)
    const preview = Vue.computed(() => weather.selection === 'starry')
    const night = Vue.computed(() => preview.value || timeNight.value)
    const starry = Vue.toRef(weather, 'starry')
    // 选歌前的昼夜设置，重新跟随天气时恢复；手动切换昼夜后以手动为准。
    let modeBeforeSong
    function choose(id) {
      if (preview.value) weather.selection = 'auto'
      modeBeforeSong = undefined
      setMode(id)
    }
    const aboutOpen = ref(location.hash === '#profile')
    const aboutPanel = ref(null)
    const copyStatus = ref('')
    let copyTimer
    async function copyQQ(value) {
      clearTimeout(copyTimer)
      try {
        await navigator.clipboard.writeText(value)
        copyStatus.value = '已复制'
      } catch {
        const range = document.createRange()
        range.selectNodeContents(document.getElementById('qq-number'))
        const selection = window.getSelection()
        selection.removeAllRanges()
        selection.addRange(range)
        copyStatus.value = '已选中，请手动复制'
      }
      copyTimer = setTimeout(() => { copyStatus.value = '' }, 2500)
    }
    const homeTitle = document.title
    const familySection = ref(null)
    const profileName = ref(null)
    // 手写的项目在拉取 GitHub 仓库失败时兜底。
    const { projects, version: projectsVersion } = useGithubProjects('RundongFu', [
      {
        title: '四季海岸', type: '本站 · 个人主页', tech: 'Vue 3 · Canvas', home: true,
        cover: 'assets/folio-seasons.webp', url: 'https://github.com/RundongFu/SummerBlog',
        intro: '把大连的天气、海边的四季和一首歌，画进我的主页。',
        notes: ['我想让每次来访的人，都能看到一片稍有不同的海。这里的天空跟随大连的天气，入夜后，海边的萤火会随音乐忽明忽暗。', '在首页点开天气，选中「星月夜」，就能看见旋涡一笔一笔铺满夜空。']
      },
      {
        title: '企业经营风控', type: '金融工程', tech: 'Python · Codex Skill',
        cover: 'assets/folio-risk.webp', url: 'https://github.com/RundongFu/Business-Risk-Planner',
        intro: '如果客户晚一个月付款，公司的现金还能撑多久？',
        notes: ['我把回款、采购和还款排在同一条时间线上，逐月比较不同情景下的现金余额，找出哪一个月需要周转。', '在制造业示例中，14 万元回款从 2 月推迟到 3 月，2 月末的现金就比安全线少了 10 万元。工具还会把利息和手续费算进去，检查到期能否还本。']
      },
      {
        title: '海岸建站工具', type: '开源工具', tech: 'Codex Skill · Vue 3',
        cover: 'assets/folio-studio.svg', url: 'https://github.com/RundongFu/coastal-portfolio-skill',
        notes: ['我把这座灯塔、四季的海风和跟着音乐发光的夜晚，装进了一个可以带走的网页模板。', '在 Codex 里调用 $coastal-portfolio，就能生成自己的主页。换上你的作品和配色，构建后即可作为静态网站发布。']
      }
    ])
    const projectDialog = ref(null)
    const selectedProject = ref(null)
    async function showProject(item) {
      selectedProject.value = item
      await nextTick()
      projectDialog.value.showModal()
      projectDialog.value.scrollTop = 0
    }
    const hobbies = [
      {title:'听音乐', name:'尘埃与流萤', cover:'assets/night-summer.webp',
        icon:'M9 17V5l11-2v12M9 17a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M20 15a3.5 3 0 1 1-7 0 3.5 3 0 1 1 7 0M9 9l11-2',
        heading:'一首歌，听上好多遍', text:'有时是为了等一句旋律，有时只是想让它陪我发会儿呆。这一页留给《尘埃与流萤》，也留给正在听歌的你。'},
      {title:'看海', name:'海风来信', cover:'assets/spring.webp',
        icon:'M2 15q2.5-3 5 0t5 0 5 0 5 0M2 20q2.5-3 5 0t5 0 5 0 5 0M6 10a6 6 0 0 1 12 0M12 1v1M3 4l1 1M21 4l-1 1',
        heading:'等一阵海风', text:'喜欢看云的影子慢慢滑过海面，也喜欢傍晚灯塔亮起来的那一刻。把大连的海放在首页，想看的时候，点一下就到了。',target:'home',action:'回海边看看'},
      {title:'做网页', name:'画里的星光', cover:'assets/starry-original.jpg',
        icon:'M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18',
        heading:'把喜欢的画面写进代码', text:'我喜欢琢磨一些小细节，比如怎样让星空一笔一笔长出来，或是让萤火虫跟着鼓点发光。调好以后，总要再看几遍。',target:'projects',action:'看看个人项目'}
    ]
    const hobbyIndex = ref(0)
    const hobby = Vue.computed(() => hobbies[hobbyIndex.value])
    const hobbiesSection = ref(null)
    const projectsSection = ref(null)
    const activeSection = ref('')
    let compactPlayer = false, belowHome = false, awayFromHome = false
    const showBackTop = ref(false)
    function syncSection() {
      const middle = innerHeight / 2
      const id = familySection.value.getBoundingClientRect().top <= middle ? 'family'
        : hobbiesSection.value.getBoundingClientRect().top <= middle ? 'hobbies'
        : projectsSection.value.getBoundingClientRect().top <= middle ? 'projects' : ''
      // 手机上离开首页后收起播放器，联系我也算在内；只在进出时切换，手动展开后不会被再次收起。
      const below = !!id || document.getElementById('contact-area').getBoundingClientRect().top <= middle
      showBackTop.value = below
      // 往下离开首页时收起关于我，往回滑看到的直接是首页。
      const away = scrollY > innerHeight * .3
      if (away && !awayFromHome && aboutOpen.value) {
        aboutOpen.value = false
        if (location.hash === '#profile') history.replaceState(null, '', '#home')
      }
      awayFromHome = away
      if (below !== belowHome || id !== activeSection.value) {
        belowHome = below
        if (below && matchMedia('(max-width: 760px)').matches) {
          if (playerOpen.value) {
            compactPlayer = true
            playerOpen.value = false
          }
        } else if (compactPlayer) {
          playerOpen.value = true
          compactPlayer = false
        }
      }
      if (id === activeSection.value) return
      activeSection.value = id
      document.title = id === 'family' ? '友链 · 夏陌' : id === 'hobbies' ? '个人爱好 · 夏陌' : id === 'projects' ? '个人项目 · 夏陌' : homeTitle
      if (id) history.replaceState(null, '', '#' + id)
      else if (['#family', '#projects', '#hobbies'].includes(location.hash)) history.replaceState(null, '', aboutOpen.value ? '#profile' : '#home')
    }
    const homeEvents = new AbortController()
    // 首页顶部往下滑先展开关于我，再往下才滚到联系我；在关于我顶部往上滑回到首页。
    // 鼠标滚轮整屏翻页：禁止原生连续滚动，每次滚轮用 easeInOutSine 缓动滚到相邻区块。
    function flipAbout() {
      const on = homeEvents.signal
      let lockUntil = 0, touchY = null
      const atTop = () => scrollY < 2 && !document.getElementById('arrival')
      // 面板自身还能朝这个方向滚动时，交给面板。
      const panelScrolls = (target, down) => {
        const el = aboutPanel.value
        if (!aboutOpen.value || !(target instanceof Node) || !el.contains(target)) return false
        return down ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
      }
      function flip(down, target) {
        if (!atTop() || panelScrolls(target, down) || down === aboutOpen.value) return false
        jump(down ? 'profile' : 'home')
        return true
      }
      const pages = ['home', 'contact-area', 'projects', 'hobbies', 'family'].map(id => document.getElementById(id))
      const PAGE_TIME = 800
      let glideFrame = 0
      // 停靠位置：各区块顶部；超过一屏的区块再按屏往下，最后让底部贴齐屏幕；页尾滚到底即可。
      function stops() {
        const vh = innerHeight, max = document.documentElement.scrollHeight - vh, list = [max]
        for (const page of pages) {
          const top = page.getBoundingClientRect().top + scrollY, end = top + page.offsetHeight - vh
          list.push(top)
          if (end - top > 24) {
            for (let y = top + vh; y < end; y += vh) list.push(y)
            list.push(end)
          }
        }
        return list.map(y => Math.round(Math.min(Math.max(y, 0), max))).sort((a, b) => a - b)
      }
      // 指针下的元素自己还能朝这个方向滚动时（关于我、歌单等），交给它滚。
      function scrollsInside(target, down) {
        for (let el = target instanceof Element ? target : null; el && el !== document.body; el = el.parentElement) {
          if (!/auto|scroll/.test(getComputedStyle(el).overflowY) || el.scrollHeight <= el.clientHeight) continue
          if (down ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true
        }
        return false
      }
      const easeInOutSine = t => -(Math.cos(Math.PI * t) - 1) / 2
      function turnPage(down, target) {
        if (document.getElementById('arrival') || document.querySelector('dialog[open]') || scrollsInside(target, down)) return false
        const from = scrollY, list = stops()
        const to = down ? list.find(y => y > from + 2) : list.filter(y => y < from - 2).pop()
        if (to === undefined) return false
        cancelAnimationFrame(glideFrame)
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) scrollTo({ top:to, behavior:'instant' })
        else {
          const start = performance.now()
          const frame = now => {
            const t = Math.min(1, (now - start) / PAGE_TIME)
            scrollTo({ top:from + (to - from) * easeInOutSine(t), behavior:'instant' })
            if (t < 1) glideFrame = requestAnimationFrame(frame)
          }
          glideFrame = requestAnimationFrame(frame)
        }
        return true
      }
      const vertical = event => !event.ctrlKey && Math.abs(event.deltaY) >= Math.abs(event.deltaX)
      // 一次滚轮只翻一页：切换期间及随后的触控板惯性滚动，在捕获阶段就吞掉，画廊也收不到。
      window.addEventListener('wheel', event => {
        const now = performance.now()
        if (now >= lockUntil || !vertical(event)) return
        event.preventDefault()
        event.stopPropagation()
        lockUntil = Math.max(lockUntil, now + 180)
      }, { passive:false, capture:true, signal:on })
      window.addEventListener('wheel', event => {
        // 已被其他组件拦截的滚轮（如画廊的 Shift+滚轮）不再翻页。
        if (!vertical(event) || event.defaultPrevented || !event.deltaY) return
        const now = performance.now(), down = event.deltaY > 0
        if (flip(down, event.target)) lockUntil = now + 700
        else if (turnPage(down, event.target)) lockUntil = now + PAGE_TIME + 150
        else return
        event.preventDefault()
      }, { passive:false, signal:on })
      window.addEventListener('touchstart', event => { touchY = event.touches.length === 1 ? event.touches[0].clientY : null }, { passive:true, signal:on })
      window.addEventListener('touchmove', event => {
        if (touchY === null) return
        if (touchY === false) return event.cancelable && event.preventDefault()
        const dy = touchY - event.touches[0].clientY
        if (Math.abs(dy) < 24) return
        // 本次手势已用于切换，剩下的移动不再滚动页面。
        if (flip(dy > 0, event.target)) {
          touchY = false
          if (event.cancelable) event.preventDefault()
        } else touchY = null
      }, { passive:false, signal:on })
      window.addEventListener('keydown', event => {
        const down = ['ArrowDown', 'PageDown', ' '].includes(event.key) && !event.shiftKey
        const up = ['ArrowUp', 'PageUp'].includes(event.key) || (event.key === ' ' && event.shiftKey)
        if ((!down && !up) || event.altKey || event.ctrlKey || event.metaKey) return
        if (event.target.closest?.('input,textarea,select,button,[contenteditable],[role=slider],dialog,.gallery')) return
        if (flip(down, event.target)) event.preventDefault()
      }, { signal:on })
    }
    let backdropObserver
    onMounted(async () => {
      // 等 Vue 移除 v-cloak 后再测量各区位置。
      await nextTick()
      const id = location.hash.slice(1)
      const escapeAbout = event => { if (event.key === 'Escape' && aboutOpen.value && document.querySelector('#home').getBoundingClientRect().bottom > 0) jump('home') }
      window.addEventListener('keydown', escapeAbout, {signal: homeEvents.signal})
      if (['family', 'hobbies', 'projects', 'contact'].includes(id)) {
        document.getElementById(id === 'contact' ? 'contact-area' : id).scrollIntoView({ behavior:'instant' })
      }
      const backdrops = document.querySelectorAll('.folio-sky,.hobby-horizon')
      // 开场期间不请求下方栏目的大背景，把带宽留给首页画面。
      function watchBackdrops() {
        if (!window.IntersectionObserver) return backdrops.forEach(el => el.classList.add('near'))
        backdropObserver = new IntersectionObserver(entries => {
          for (const entry of entries) if (entry.isIntersecting) {
            entry.target.classList.add('near')
            backdropObserver.unobserve(entry.target)
          }
        }, {rootMargin:'500px 0px'})
        backdrops.forEach(el => backdropObserver.observe(el))
      }
      if (document.getElementById('arrival')) window.addEventListener('arrival-end', watchBackdrops, {once:true, signal:homeEvents.signal})
      else watchBackdrops()
      flipAbout()
      syncSection()
      window.addEventListener('scroll', syncSection, { passive:true })
      window.addEventListener('resize', syncSection)
    })
    onBeforeUnmount(() => {
      window.removeEventListener('scroll', syncSection)
      window.removeEventListener('resize', syncSection)
      homeEvents.abort()
      backdropObserver?.disconnect()
      clearTimeout(copyTimer)
    })
    function revealName(event) {
      const heading = event.currentTarget
      const box = heading.getBoundingClientRect()
      heading.style.setProperty('--name-x', (event.clientX - box.left) + 'px')
      heading.style.setProperty('--name-y', (event.clientY - box.top) + 'px')
      heading.classList.add('revealing')
    }
    function hideName(event) {
      if (event.type === 'pointerup' && event.pointerType === 'mouse') return
      event.currentTarget.classList.remove('revealing')
    }
    // 在静止的外框上测量指针，避免卡面旋转时反复改变坐标。
    function cardTilt(event) {
      if (event.pointerType === 'touch' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const card = event.currentTarget
      const rect = card.getBoundingClientRect()
      const x = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      const y = Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height))
      card.style.setProperty('--px', x)
      card.style.setProperty('--py', y)
      card.classList.add('tracking')
    }
    function resetCard(event) {
      const card = event.currentTarget
      card.classList.remove('tracking')
      card.style.removeProperty('--px')
      card.style.removeProperty('--py')
    }

    // 填入愿意公开的账号。留空的一项不显示。
    const contacts = [
      { label: '邮箱', value: '3372795647@qq.com', email: true },
      { label: '微信', value: '' },
      { label: 'QQ', value: '3372795647', qq: true },
    ].filter(item => item.value)

    const playlist = [
      { id:'night', name:'夜、萤火虫和你', artist:'AniFace', mood:'雨夜', cover:'night-rain', scene:'rain', time:'night' },
      { id:'spring', name:'归春颂', artist:'路明熹', mood:'春日', cover:'spring', scene:'spring', time:'day' },
      { id:'summer', name:'你我共振过的夏天', artist:'鹭起Herons', mood:'盛夏', cover:'summer', scene:'summer', time:'day' },
      { id:'wind', name:'春的自由诗', artist:'鹭起Herons', mood:'风起', cover:'autumn', scene:'autumn', time:'day' },
      { id:'original', name:'尘埃与流萤', artist:'依旧在雨中等你、鹤见江野', mood:'星月夜', cover:'night-summer', scene:'starry', src:'assets/background-music.mp3' }
    ].map(item => ({ ...item, src: item.src || 'assets/music/' + item.id + '.mp3' }))
    const suggested = Vue.computed(() => {
      const effect = weather.current.effect
      // 星月夜单独选曲；雨雪、普通夜晚和没有匹配的场景使用歌单首曲。
      const key = starry.value ? 'original'
        : effect === 'wind' ? 'wind'
        : night.value ? 'night'
        : ({spring:'spring', summer:'summer', autumn:'wind'})[effect]
      return playlist.find(item => item.id === key) || playlist[0]
    })
    const song = Vue.shallowRef(suggested.value)
    const following = ref(true), listOpen = ref(false), dock = ref(null), listTrigger = ref(null)
    function hideList() {
      listOpen.value = false
      listTrigger.value?.focus({preventScroll:true})
    }
    function dismissList(event) {
      if (!dock.value?.contains(event.target)) listOpen.value = false
    }
    onMounted(() => {
      document.addEventListener('pointerdown', dismissList)
      document.addEventListener('focusin', dismissList)
    })
    onBeforeUnmount(() => {
      document.removeEventListener('pointerdown', dismissList)
      document.removeEventListener('focusin', dismissList)
      cancelAnimationFrame(fadeFrame)
    })
    const playerOpen = ref(true)
    Vue.watch(playerOpen, open => { if (!open) listOpen.value = false })
    const playerTrigger = ref(null)
    const playerClose = ref(null)
    const audio = ref(null)
    const volume = ref(70)
    const muted = ref(false)

    onMounted(() => {
      audio.value.volume = volume.value / 100
    })

    async function openPlayer() {
      compactPlayer = false
      playerOpen.value = true
      await nextTick()
      playerClose.value.focus()
    }

    async function closePlayer() {
      if (!playerOpen.value) return
      playerOpen.value = false
      await nextTick()
      playerTrigger.value.focus()
    }

    // 用户音量与换曲包络分开，渐变过程中滑块保持原值。
    let gain = 1, fadeFrame = 0, changeId = 0
    function applyVolume() {
      audio.value.volume = gain * volume.value / 100
      audio.value.muted = muted.value
    }
    function setVolume(event) {
      volume.value = Number(event.target.value)
      muted.value = false
      applyVolume()
    }
    function toggleMuted() {
      if (!volume.value) { volume.value = 70; muted.value = false }
      else muted.value = !muted.value
      applyVolume()
    }
    function fade(to, ms, complete) {
      cancelAnimationFrame(fadeFrame)
      const from = gain, start = performance.now()
      function step(now) {
        const t = Math.max(0, Math.min(1, (now - start) / ms))
        gain = from + (to - from) * t * t * (3 - 2 * t)
        applyVolume()
        if (t < 1) fadeFrame = requestAnimationFrame(step)
        else complete?.()
      }
      fadeFrame = requestAnimationFrame(step)
    }
    function switchSong(item, manual = false) {
      const id = ++changeId
      cancelAnimationFrame(fadeFrame)
      const el = audio.value
      if (item.id === song.value.id) {
        if (gain !== 1) fade(1, 400)
        if (manual && el.paused) startMusic()
        return
      }
      async function load() {
        // 淡出途中若已按下暂停，切歌后仍保持暂停。
        const resume = !el.paused || (manual && !wasPlaying)
        song.value = item
        position.value = duration.value = 0
        musicMessage.value = ''
        gain = resume ? 0 : 1
        applyVolume()
        await nextTick()
        if (id !== changeId) return
        if (resume) startMusic()
        else if (initial) musicMessage.value = '点击页面播放音乐'
      }
      const wasPlaying = !el.paused
      if (wasPlaying && !el.muted && volume.value && !document.hidden) fade(0, 470, load)
      else load()
    }
    // 手动选歌时，海岸换成这首歌对应的季节天气与昼夜；只影响本次浏览，不改写保存的昼夜设置。
    function matchScene(item) {
      modeBeforeSong ??= mode.value
      if (item.time) mode.value = item.time
      weather.selection = item.scene
    }
    function selectSong(item) {
      following.value = false
      matchScene(item)
      switchSong(item, true)
      hideList()
    }
    function followWeather() {
      following.value = !following.value
      if (!following.value) return
      // 重新跟随时回到实时天气和原来的昼夜设置。
      if (modeBeforeSong) mode.value = modeBeforeSong
      modeBeforeSong = undefined
      weather.selection = 'auto'
      switchSong(suggested.value)
    }
    Vue.watch(suggested, item => { if (following.value) switchSong(item) })
    const playing = ref(false)

    // 分享一首歌：在歌单里挑一首推荐给访客，可直接播放或分享出去。
    const recommended = playlist.find(item => item.id === 'original')
    const recommendNote = '首页的星月夜就配着这首歌，听上好多遍也不腻。'
    const recommendedPlaying = Vue.computed(() => playing.value && song.value.id === recommended.id)
    const shareStatus = ref('')
    let shareTimer
    function playRecommended() {
      if (recommendedPlaying.value) return toggle()
      following.value = false
      matchScene(recommended)
      switchSong(recommended, true)
    }
    async function shareRecommended() {
      clearTimeout(shareTimer)
      const url = location.origin + location.pathname
      const text = '夏陌推荐了一首歌：《' + recommended.name + '》— ' + recommended.artist + '。来大连的海边听听：'
      try {
        if (navigator.share) {
          await navigator.share({ title: '夏陌推荐的一首歌', text, url })
          return
        }
        await navigator.clipboard.writeText(text + url)
        shareStatus.value = '已复制，可以粘贴给朋友'
      } catch (error) {
        if (error.name === 'AbortError') return
        shareStatus.value = '复制失败，请手动复制网址'
      }
      shareTimer = setTimeout(() => { shareStatus.value = '' }, 2500)
    }
    onBeforeUnmount(() => clearTimeout(shareTimer))
    const postcard = usePostcard(weather, night)
    const bottle = useDriftBottle()
    const { scene, halo, bars, reactiveArt, connect } = useRhythm(audio, playing, playerOpen, night, song)
    // 灯光与场景使用同一帧开始的动画。天气变化以解码完成为准，昼夜以实际亮度模式为准。
    const beam = ref(false)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const shore = useShore(weather, night, starry, reactiveArt)
    Vue.watch([starry, night, () => weather.current, reactiveArt],
      ([lit, dark, scene, moving], [wasLit, wasDark, previous]) => {
        if (lit || wasLit || !moving || reduced.matches || document.hidden) {
          beam.value = false
          return
        }
        if (dark !== wasDark || (scene !== previous && !scene.skipBeam)) beam.value = true
      })
    const weatherBox = Vue.toRef(weather, 'box')
    const signatureKey = ref(0)
    async function jump(id) {
      const homeTab = id === 'home' || id === 'profile'
      if (homeTab) {
        if (id === 'profile' && !aboutOpen.value) aboutPanel.value.scrollTop = 0
        aboutOpen.value = id === 'profile'
        await nextTick()
        const focus = aboutOpen.value ? aboutPanel.value : document.querySelector('.glass-nav a[href="#home"]')
        focus.focus({preventScroll:true})
      }
      const target = document.getElementById(homeTab ? 'home' : id)
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      // 联系我占满一屏，和滚轮翻页一样对齐整个区块。
      const page = id === 'contact' ? document.getElementById('contact-area') : target
      page.scrollIntoView({behavior:smooth ? 'smooth' : 'instant', block:'start'})
      if (!homeTab) target.focus({preventScroll:true})
      if (!['family', 'hobbies', 'projects'].includes(id)) history.replaceState(null,'','#'+id)
      // 平滑滚动途经下方栏目时，地址会被逐段改写；停稳后恢复为联系我。
      if (id === 'contact') window.addEventListener('scrollend', () => {
        const box = target.getBoundingClientRect()
        if (box.top < innerHeight && box.bottom > 0) history.replaceState(null,'','#contact')
      }, {once:true})
    }
    const duration = ref(0)
    const position = ref(0)
    const musicMessage = ref('')

    function sync() {
      duration.value = Number.isFinite(audio.value.duration) ? audio.value.duration : 0
      position.value = audio.value.currentTime
    }

    // 只为首次播放注册交互兜底；手动暂停之后绝不自动重新开始。
    let initial = true
    function stopRetry() {
      initial = false
      document.removeEventListener('click', retry, true)
      document.removeEventListener('keydown', retry, true)
      document.removeEventListener('touchend', retry, true)
    }
    function retry(event) {
      if (!initial || !audio.value.paused || event.target.closest('[data-play]')) return
      if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.altKey || event.metaKey)) return
      startMusic()
    }
    function onPlay() {
      stopRetry()
      playing.value = true
      if (gain === 0) fade(1, 850)
      musicMessage.value = ''
    }
    async function startMusic() {
      try {
        // 先请求原生播放，避免被挂起的音频上下文令自动播放无声。
        const request = audio.value.play()
        if (navigator.userActivation?.isActive) connect()
        await request
        connect()
      } catch (error) {
        if (error.name === 'NotAllowedError') {
          musicMessage.value = '点击页面播放音乐'
        } else if (error.name !== 'AbortError') {
          musicMessage.value = '无法播放，请检查音乐文件。'
        }
      }
    }
    onMounted(() => {
      document.addEventListener('click', retry, true)
      document.addEventListener('keydown', retry, true)
      document.addEventListener('touchend', retry, { capture:true, passive:true })
      if (document.getElementById('arrival')) window.addEventListener('arrival-end',autoPlay,{once:true})
      else autoPlay()
    })
    function autoPlay() {
      if (initial && audio.value.paused) startMusic()
    }
    onBeforeUnmount(() => {
      window.removeEventListener('arrival-end',autoPlay)
      stopRetry()
    })
    function toggle() {
      if (!audio.value.paused) {
        stopRetry()
        audio.value.pause()
        musicMessage.value = ''
      } else startMusic()
    }

    function seek(event) {
      audio.value.currentTime = Number(event.target.value)
      sync()
    }

    function formatTime(seconds) {
      const minutes = Math.floor(seconds / 60)
      const remainder = String(Math.floor(seconds % 60)).padStart(2, '0')
      return minutes + ':' + remainder
    }

    return { recommended, recommendNote, recommendedPlaying, playRecommended, shareRecommended, shareStatus, postcard, bottle, showBackTop, shore, hobbies, hobby, hobbyIndex, hobbiesSection, activeSection, projects, projectsVersion, projectsSection, projectDialog, selectedProject, showProject, beam, starry, preview, weather, weatherBox, signatureKey, profileName, uptime, familySection, copyStatus, copyQQ, revealName, hideName, cardTilt, resetCard, modes, mode, night, choose, scene, halo, bars, reactiveArt, jump, aboutOpen, aboutPanel, contacts, playerOpen, playerTrigger, playerClose, openPlayer, closePlayer, dock, listTrigger, hideList, listOpen, playlist, song, selectSong, following, followWeather, volume, muted, setVolume, toggleMuted, audio, playing, duration, position, musicMessage, sync, onPlay, toggle, seek, formatTime }
  },
}).mount('#mount'))
