// 优先分析正在播放的音频。本地文件用原曲频谱，避免浏览器将跨源媒体节点静音。
function useRhythm(audio, playing, playerOpen, night, song) {
  const scene = Vue.ref(null), halo = Vue.ref(null), bars = Vue.ref(null)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const portrait = matchMedia('(max-aspect-ratio: 1/1)')
  const reactiveArt = Vue.ref(!motion.matches)
  // 实时分析可用时不下载预计算频谱；本地预览或分析不可用时按曲目补载。
  const offline = Vue.shallowRef('')
  const requested = new Set()
  function loadOffline(){
    const id = song.value.id
    const original = id === 'original'
    const data = original ? window.summerSpectrum : window.coastLevels?.[id]
    if (data) { offline.value = atob(data); return }
    const src = original ? 'assets/spectrum.js' : 'assets/music/levels.js'
    if (requested.has(src)) return
    requested.add(src)
    const script = document.createElement('script')
    script.src = src
    script.onload = () => { if (playing.value) loadOffline() }
    script.onerror = () => requested.delete(src)
    document.head.append(script)
  }
  Vue.watch([playing,song],()=>{
    offline.value = ''
    if (playing.value && !(analyser && ctx.state==='running')) loadOffline()
  })
  const levels = new Float32Array(12)
  let ctx, analyser, fft, edges, observer, frame, last = 0
  const visible = new Set()
  function connect() {
    if (location.protocol === 'file:' || !window.AudioContext) return
    if (analyser && ctx.state === 'running') return
    try {
      if (!ctx) ctx = new AudioContext()
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => { if (ctx.state === 'running' && audio.value && !analyser) connect() }).catch(()=>{})
        return
      }
      if (!analyser) {
        const node = ctx.createAnalyser()
        node.fftSize = 4096
        node.smoothingTimeConstant = .4
        fft = new Float32Array(node.frequencyBinCount)
        edges = [35,85,140,220,350,550,850,1300,2100,3500,5500,8400,11500].map(f=>Math.round(f*node.fftSize/ctx.sampleRate))
        node.connect(ctx.destination)
        ctx.createMediaElementSource(audio.value).connect(node)
        analyser = node
      }
    } catch { /* 没有音频分析接口时沿用本地频谱 */ }
  }
  function sample(t,active,dt) {
    const live=active && analyser && ctx.state==='running'
    if(live) analyser.getFloatFrequencyData(fft)
    const step=t*30, f=Math.floor(step), mix=step-f
    for(let i=0;i<12;i++) {
      let v=0
      if(live){
        let db=-Infinity
        for(let k=edges[i];k<edges[i+1];k++) db=Math.max(db,fft[k])
        v=Math.max(0,Math.min(1,(db+80)/66))
      } else if(active){
        const p=f*12+i
        v=((offline.value.charCodeAt(p)||0)*(1-mix)+(offline.value.charCodeAt(p+12)||0)*mix)/255
      }
      v=Math.min(1,Math.max(0,(v-.13)*1.38))**1.55
      levels[i]+=(v-levels[i])*(1-Math.exp(-dt/(v>levels[i]?32:125)))
    }
  }
  function size(el){
    const d=Math.min(2,devicePixelRatio), w=el.clientWidth,h=el.clientHeight
    if(!w||!h)return
    el.width=Math.round(w*d);el.height=Math.round(h*d)
    el.getContext('2d').scale(d,d)
  }
  function sparkle(c,x,y,s){
    c.beginPath();c.moveTo(x,y-s*1.55);c.quadraticCurveTo(x,y,x+s,y);c.quadraticCurveTo(x,y,x,y+s*1.55);c.quadraticCurveTo(x,y,x-s,y);c.quadraticCurveTo(x,y,x,y-s*1.55);c.fill()
  }
  // 预绘荧光，避免每帧为每一只流萤重复计算模糊阴影。
  const lights = ['#ddff66','#ffdc58','#54ffce'].map(color=>{
    const sprite=document.createElement('canvas')
    sprite.width=sprite.height=64
    const brush=sprite.getContext('2d'),g=brush.createRadialGradient(32,32,0,32,32,32)
    for(const [at,tint] of [[0,'#ffffea'],[.09,'#ffffb3'],[.15,color],[.3,color+'80'],[1,color+'00']])g.addColorStop(at,tint)
    brush.fillStyle=g;brush.fillRect(0,0,64,64)
    return sprite
  })
  function fireflies(c,w,h,time,amount){
    c.save();c.globalCompositeOperation='lighter'
    const n=portrait.matches?57:108
    for(let i=0;i<n;i++){
      const band=i%12, energy=levels[band]*amount
      const u=(i*.618034+.04)%1, v=(i*.307821+.27)%1
      const x=w*u+Math.sin(time*.54+i*5.3)*(9+energy*14)
      const base=.615+.39*v-.09*u
      const y=h*base+Math.cos(time*.73+i*2.2)*10-energy*(12+v*39)
      const size=(.65+v*.6)*(10+13*((i*.331)%1)+energy*31)
      c.globalAlpha=Math.min(1,.32+.2*Math.sin(i+time*1.8)+energy*1.15)
      c.drawImage(lights[i%5===0?2:i%2],x-size/2,y-size/2,size,size)
    }
    c.restore()
  }
  function sea(el,t,amount){
    const c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
    c.clearRect(0,0,w,h)
    if(night.value) fireflies(c,w,h,reactiveArt.value?t:0,amount)
    if(!amount)return
    const y=h*(portrait.matches?.709:.656), bass=(levels[0]+levels[1]+levels[2])/3
    c.lineWidth=1.6
    for(let j=0;j<4;j++){
      c.beginPath()
      for(let x=0;x<w*.58;x+=3){
        const u=x/(.58*w), a=Math.sin(u*Math.PI), wave=Math.sin(u*14-t*2+j*.7)+.45*Math.sin(u*29+t*3)
        c.lineTo(x,y+h*.009*j+wave*a*h*.028*(.06+bass)*amount)
      }
      c.strokeStyle=`rgba(220,249,255,${amount*(.32+bass*.6)*(night.value?.52:1)})`;c.stroke()
    }
    for(let i=night.value?58:0;i<86;i++){
      const p=levels[i%12],u=(i*.618034)%1,v=(i*.37213)%1
      const x=w*u+Math.sin(i+t*.57)*13, base=i<58?.78+v*.25:.15+v*.5
      if(base<.6 && u<.46) continue
      const cy=h*base-(12+32*v)*p*amount+Math.cos(i+t*.6)*12
      const s=(1+p*7)*amount
      c.globalAlpha=Math.min(1,(.3+p*1.4)*amount)
      c.fillStyle=i%3?'#fffde5':'#ffe563';c.shadowBlur=10;c.shadowColor='#ffed62'
      if(i%3===0) sparkle(c,x,cy,s)
      else {c.beginPath();c.arc(x,cy,s*.43,0,Math.PI*2);c.fill()}
    }
    c.globalAlpha=1;c.shadowBlur=0
  }
  function ring(el,amount){
    const c=el.getContext('2d'),w=el.clientWidth,R=w/2
    c.clearRect(0,0,w,w);c.save();c.translate(R,R);c.lineCap='round';c.lineWidth=w/135
    for(let i=0;i<108;i++){
      const a=i*Math.PI/54, p=5.5+5.5*Math.sin(3*a),j=Math.floor(p)
      const val=levels[j]*(1-p+j)+levels[Math.min(11,j+1)]*(p-j)
      c.strokeStyle=i%9<3?'#ffb633':'#63bcdb';c.beginPath();c.moveTo(R*.73,0);c.lineTo(R*(.75+val*.22*amount),0);c.stroke();c.rotate(Math.PI/54)
    }
    c.restore()
  }
  function meter(el){
    const c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight
    c.clearRect(0,0,w,h);c.lineCap='round';c.lineWidth=w/14;c.strokeStyle=night.value?'#78e7ef':'#1887ab'
    for(let j=0;j<7;j++){
      const x=(j+.5)*w/7, v=h*(.04+(motion.matches?0:levels[j+1]*.4))
      c.beginPath();c.moveTo(x,h/2-v);c.lineTo(x,h/2+v);c.stroke()
    }
  }
  function wake(){if(!frame)frame=requestAnimationFrame(draw)}
  function draw(now){
    frame=0
    const t=audio.value.currentTime,active=playing.value&&!audio.value.muted&&audio.value.volume>0&&!audio.value.paused
    sample(t,active,Math.min(100,now-last));last=now
    const moving=reactiveArt.value && (active||levels.some(v=>v>.005))
    if(visible.has(scene.value)) sea(scene.value,t,moving?Math.min(1,Math.max(...levels)*2.7):0)
    if(visible.has(bayCanvas)) {
      const shimmer = moving ? (levels[6]+levels[8]+levels[10])/3 : 0
      glints.style.opacity = (.17+.8*shimmer).toFixed(2)
    }
    if(visible.has(halo.value)) ring(halo.value,moving?1:0)
    if(playerOpen.value)meter(bars.value)
    if((active||moving||levels.some(v=>v>.005)) && (reactiveArt.value || (playerOpen.value&&!motion.matches)))wake()
  }
  function preference(){reactiveArt.value=!motion.matches;wake()}
  let resize, bayResize, bayCanvas, glints
  Vue.onMounted(()=>{
    bayCanvas=document.querySelector('#contact-area .bay canvas')
    const nightCanvas=bayCanvas.parentElement.querySelector('.bay-night')
    glints=bayCanvas.parentElement.querySelector('i')
    const repaint=()=>{
      drawProfileBay(bayCanvas,false)
      drawProfileBay(nightCanvas,true)
    }
    bayResize=new ResizeObserver(repaint)
    bayResize.observe(bayCanvas)
    observerSetup()
  })
  function observerSetup(){
    observer=new IntersectionObserver(entries=>{for(const e of entries)e.isIntersecting?visible.add(e.target):visible.delete(e.target);wake()})
    resize=new ResizeObserver(entries=>{for(const e of entries)size(e.target);wake()})
    for(const el of [scene.value,halo.value,bars.value]){size(el);resize.observe(el);observer.observe(el)}
    motion.addEventListener('change',preference)
    audio.value.addEventListener('volumechange',wake)
    observer.observe(bayCanvas)
    Vue.watch([playing,reactiveArt,playerOpen,night],wake)
  }
  Vue.onBeforeUnmount(()=>{cancelAnimationFrame(frame);resize.disconnect();bayResize.disconnect();observer.disconnect();motion.removeEventListener('change',preference);audio.value?.removeEventListener('volumechange',wake);ctx?.close()})
  return {scene,halo,bars,reactiveArt,connect}
}
