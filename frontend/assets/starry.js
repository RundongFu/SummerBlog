// 梵高《星月夜》（1889），原图：https://www.vincentvangogh.org/assets/img/paintings/the-starry-night.jpg
// 按原作的油彩方向逐笔绘出天空。
const StarrySky = (() => {
  const source = new Image()
  source.decoding = 'async'

  const portrait = matchMedia('(max-aspect-ratio: 1/1)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // 原图上部 1200 × 700 的局部笔触方向，每 8 像素一个双角样本。
  // 预先从原画提取方向，直接打开本地文件也不需要读回跨域画布。
  const directions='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'
  const W=900,H=525,scale=W/1200
  let brushTimes
  function tracePainting() {
    const field=atob(directions)
    const vx=new Float32Array(field.length),vy=new Float32Array(field.length)
    for(let i=0;i<field.length;i++) {
      const a=field.charCodeAt(i)*Math.PI/128
      vx[i]=Math.cos(a);vy[i]=Math.sin(a)
    }
    const times=new Float32Array(W*H).fill(1)
    let seed=1889
    function rand() {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      return seed/4294967296
    }
    // 以原画中的星群和旋涡为起笔区域，邻近笔触错时生长。
    function stroke(x,y,width,length,delay) {
      const dist=Math.hypot((x-738)*.74,y-205)
      const start=Math.min(.75,.014+dist*.00085+rand()*.205+delay)
      const duration=Math.min(.916-start,.09+rand()*.143+length*.00029)
      let dx=x>738?1:-1,dy=(y-205)/290
      if(rand()<.21){dx=-dx;dy=-dy}
      const steps=Math.ceil(length/2.4)
      for(let step=0;step<=steps;step++) {
        if(x<0 || x>=1200 || y<0 || y>=700)break
        const u=x/8,v=y/8,i=Math.floor(u),j=Math.floor(v),k=j*151+i
        const fx=u-i,fy=v-j
        const a=(1-fx)*(1-fy),b=fx*(1-fy),c=(1-fx)*fy,d=fx*fy
        const angle=.5*Math.atan2(a*vy[k]+b*vy[k+1]+c*vy[k+151]+d*vy[k+152],
          a*vx[k]+b*vx[k+1]+c*vx[k+151]+d*vx[k+152])
        let tx=Math.cos(angle),ty=Math.sin(angle)
        if(tx*dx+ty*dy<0){tx=-tx;ty=-ty}
        dx=step ? dx*.4+tx*.6 : tx
        dy=step ? dy*.4+ty*.6 : ty
        const t=step/steps, at=start+duration*t
        const r=width*scale*(.49+.51*Math.sin(t*Math.PI)**.55)*(.94+rand()*.12)
        const cx=x*scale,cy=y*scale
        const left=Math.max(0,Math.floor(cx-r)),right=Math.min(W-1,Math.ceil(cx+r))
        for(let row=Math.max(0,Math.floor(cy-r));row<=Math.min(H-1,cy+r);row++) {
          const yy=(row-cy)**2
          for(let col=left;col<=right;col++) {
            const dd=((col-cx)**2+yy)/(r*r)
            if(dd<=1) {
              const n=row*W+col
              times[n]=Math.min(times[n],at+.026*dd*dd)
            }
          }
        }
        x+=2.4*dx;y+=2.4*dy
      }
    }
    // 先走长笔，再从尚未着色的位置补短笔，直到每个像素都有独立的抵达时间。
    for(let i=0;i<1320;i++)stroke(rand()*1200,rand()*700,3.6+rand()*5,58+rand()*125,0)
    for(let n=0;n<times.length;n++) {
      if(times[n]===1)stroke(n%W/scale,Math.floor(n/W)/scale,4+rand()*5,20+rand()*58,.12)
    }
    return times
  }

  // 只缓存旋涡和星晕的局部油彩。使用原画坐标，横竖屏裁切时仍对准同一笔触。
  let currents
  function makeCurrent(x,y,radius,speed,halo=false) {
    const patch = document.createElement('canvas')
    const size = radius*2
    patch.width = patch.height = size
    const brush = patch.getContext('2d')
    brush.drawImage(source, x-radius,y-radius,size,size, 0,0,size,size)
    const feather = brush.createRadialGradient(radius,radius,0,radius,radius,radius)
    if (halo) {
      feather.addColorStop(0,'transparent')
      feather.addColorStop(.27,'transparent')
      feather.addColorStop(.56,'#000')
    } else {
      feather.addColorStop(0,'#000')
      feather.addColorStop(.42,'#000')
    }
    feather.addColorStop(1,'transparent')
    brush.globalCompositeOperation = 'destination-in'
    brush.fillStyle = feather
    brush.fillRect(0,0,size,size)
    return {x,y,radius,speed,halo,patch}
  }
  function flow(ctx,crop,seconds) {
    if (!seconds) return
    currents ??= [
      makeCurrent(615,326,177,.115), makeCurrent(817,465,113,.17),
      makeCurrent(734,85,66,-.095,true), makeCurrent(852,226,58,.13,true),
      makeCurrent(415,516,78,-.09,true), makeCurrent(279,169,48,.12,true),
      makeCurrent(118,44,53,.105,true), makeCurrent(405,44,43,-.14,true)
    ]
    ctx.save()
    ctx.globalCompositeOperation = 'source-over'
    ctx.translate(-crop.x,crop.top)
    const strength = Math.min(1,seconds/1.25)
    for (const {x,y,radius,speed,halo,patch} of currents) {
      if (x+radius<crop.x || y-radius>crop.h) continue
      ctx.save()
      ctx.translate(x,y)
      if (halo) {
        ctx.globalAlpha = strength*.54
        ctx.rotate(speed*seconds)
        ctx.drawImage(patch,-radius,-radius)
      } else {
        // 两层错开半个周期，在透明时回到起点，让旋涡始终顺流而不扭歪原画。
        const phase = seconds*speed/.42
        for (let i=0;i<2;i++) {
          const t = (phase+i*.5)%1
          ctx.save()
          ctx.globalAlpha = strength*.91*Math.sin(Math.PI*t)**2
          ctx.rotate((t-.5)*.42)
          ctx.drawImage(patch,-radius,-radius)
          ctx.restore()
        }
      }
      ctx.restore()
    }
    ctx.restore()
  }

  return {
    props: ['active'],
    template: '<canvas ref="sky" class="starry-sky" aria-hidden="true"></canvas>',
    setup(props) {
      const sky = Vue.ref(null)
      let requested = false, visible = false, ready = false, disposed = false, frame, observer, resize
      let progress = 0, last = 0, crop, ctx, mask, pixels
      let caption, ink, seconds = 0
      function paintCaption() {
        if (!caption) return
        if (progress >= 1) {
          caption.style.removeProperty('--star-ink')
          return
        }
        // 从天空当前帧取旋涡向左舒展的一束笔触，镜像后顺着阅读方向落到字上。
        if (!ink) {
          const strip = document.createElement('canvas')
          strip.width = 288; strip.height = 44
          ink = strip.getContext('2d')
          ink.setTransform(-1,0,0,1,strip.width,0)
          ink.globalCompositeOperation = 'copy'
        }
        ink.drawImage(mask.canvas,36,145,530,81,0,0,288,44)
        caption.style.setProperty('--star-ink','url('+ink.canvas.toDataURL()+')')
      }
      function prepare() {
        const canvas = sky.value, tall = portrait.matches
        const aspect = canvas.clientWidth / Math.max(1,canvas.clientHeight)
        // 窄屏向右取景，用上方原有的夜空留出导航空间，避免拉长月亮。
        const height = tall ? 690 : Math.min(675,Math.max(480,790/aspect))
        const width = tall ? Math.min(1080,Math.max(705,1060*aspect)) : 1200
        const limit = tall ? Math.min(.66, Math.max(.54, aspect*height/width*1.08 + .055)) : .60
        const offset = tall ? Math.max(0, Math.min(.055, limit - aspect*height/width*1.08)) : 0
        crop = { x:1200-width, w:width, h:height, top:Math.round(height*offset/(limit-offset)) }
        canvas.style.setProperty('--sky-start', (offset*100)+'%')
        canvas.style.setProperty('--sky-end', (limit*100)+'%')
        canvas.width = Math.round(width)
        canvas.height = Math.round(height / (limit-offset))
        ctx = canvas.getContext('2d')
        // 轮廓坐标跟随海岸插图，而非画作的裁切位置。
        const outline = tall ? [[444,662],[447,508],[459,488],[471,508],[474,662]]
          : [[1166,600],[1170,341],[1204,304],[1238,341],[1242,600]]
        ctx.beginPath()
        ctx.rect(0,0,canvas.width,canvas.height)
        outline.forEach(([x,y],i) => {
          const px = x*canvas.width/(tall?600:1600), py = y*canvas.height/1000
          if (i === 0) ctx.moveTo(px,py)
          else ctx.lineTo(px,py)
        })
        ctx.closePath()
        ctx.clip('evenodd')
        if (!mask) {
          const buffer = document.createElement('canvas')
          buffer.width = W; buffer.height = H
          mask = buffer.getContext('2d')
          pixels = mask.createImageData(W,H)
        }
      }
      function paint() {
        const {x,w,h,top} = crop
        ctx.globalCompositeOperation = 'copy'
        ctx.drawImage(source,x,0,w,h,0,top,w,h)
        if (progress >= 1) {
          if (!reduced.matches) flow(ctx,crop,seconds)
          return
        }
        brushTimes ??= tracePainting()
        const data=pixels.data
        for(let i=0;i<brushTimes.length;i++) {
          const t=Math.max(0,Math.min(1,(progress-brushTimes[i])/.052))
          data[i*4+3]=255*t*t*(3-2*t)
        }
        mask.putImageData(pixels,0,0)
        paintCaption()
        ctx.globalCompositeOperation='destination-in'
        ctx.drawImage(mask.canvas,x*scale,0,w*scale,h*scale,0,top,w,h)
      }
      function tick(time) {
        const elapsed = last ? time-last : 0
        frame = requestAnimationFrame(tick)
        // 成画后只更新局部旋涡，限制在约 30 帧，避免重复生成评语蒙版。
        if (progress >= 1 && last && elapsed < 32) return
        last = time
        const delta = Math.min(80,elapsed)
        if (progress < 1) {
          progress = Math.min(1,progress+delta/4400)
          if (progress === 1) {
            paintCaption()
            sky.value.dataset.phase = 'flowing'
          }
        } else seconds += delta/1000
        paint()
      }
      function sync() {
        cancelAnimationFrame(frame)
        last = 0
        const canvas = sky.value
        if (!canvas) return
        if (!props.active) {
          canvas.classList.remove('lit')
          canvas.dataset.phase = 'idle'
          if (reduced.matches || !visible) progress = 0
          return
        }
        if (!requested) {
          requested = true
          if (!source.src) source.src = 'assets/starry-original.jpg'
          source.decode().then(() => { if (!disposed) { ready = true; sync() } }).catch(() => {
            caption?.style.removeProperty('--star-ink')
            caption = null
          })
        }
        if (!ready && caption) caption.style.setProperty('--star-ink','linear-gradient(transparent,transparent)')
        if (!visible || !ready || document.hidden) return
        if (!crop) prepare()
        if (!canvas.classList.contains('lit') && progress && !Number(getComputedStyle(canvas).opacity)) progress = 0
        if (!progress) seconds = 0
        if (reduced.matches) progress = 1
        if (progress === 1) paintCaption()
        canvas.classList.add('lit')
        canvas.dataset.phase = progress < 1 ? 'painting' : reduced.matches ? 'complete' : 'flowing'
        paint()
        if (!reduced.matches) frame = requestAnimationFrame(tick)
      }
      function reset(e) {
        if (!props.active && e.propertyName === 'opacity') progress = 0
      }
      Vue.watch(() => props.active,sync,{flush:'post'})
      Vue.onMounted(() => {
        const canvas = sky.value
        caption = canvas.closest('.opening-stage')?.querySelector('.major')
        sync()
        observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync() })
        observer.observe(canvas)
        resize = new ResizeObserver(() => { crop = null; sync() })
        resize.observe(canvas)
        canvas.addEventListener('transitionend',reset)
        reduced.addEventListener('change',sync)
        document.addEventListener('visibilitychange',sync)
      })
      Vue.onBeforeUnmount(() => {
        disposed = true
        cancelAnimationFrame(frame)
        observer.disconnect(); resize.disconnect()
        sky.value.removeEventListener('transitionend',reset)
        reduced.removeEventListener('change',sync)
        document.removeEventListener('visibilitychange',sync)
      })
      return {sky}
    }
  }
})()
