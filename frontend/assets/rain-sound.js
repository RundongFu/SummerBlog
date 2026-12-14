function useRainSound(current){
  const key='xiamo-rain-volume',volume=Vue.ref(20)
  try{
    const saved=localStorage.getItem(key)
    if(saved!==null && /^\d{1,3}$/.test(saved))volume.value=Math.min(100,Number(saved))
  }catch{}
  let ctx,bus,source,stopTimer,unlocked=false
  // 两声道分别合成近处落滴、远处雨幕，循环首尾用环形索引重叠。
  function createRain(){
    const rate=24000,n=rate*11,buffer=ctx.createBuffer(2,n,rate)
    for(let ch=0;ch<2;ch++){
      const samples=buffer.getChannelData(ch)
      let soft=0,low=0
      for(let i=0;i<n;i++){
        const white=Math.random()*2-1
        soft+=(white-soft)*.23;low+=(soft-low)*.038
        samples[i]=(soft-low)*.69+white*.026+low*.42
      }
      for(let j=0;j<1800;j++){
        const at=Math.floor(Math.random()*n),tone=.16+Math.random()*.7,gain=.015+.23*Math.random()**4
        for(let i=0;i<1100;i++){
          const tap=Math.sin(tone*i*(1+.00055*i))*.55+Math.random()-.5
          samples[(at+i)%n]+=tap*gain*Math.min(1,i/20)*Math.exp(-i/195)
        }
      }
    }
    source=ctx.createBufferSource();source.buffer=buffer;source.loop=true
    bus=ctx.createGain();bus.gain.value=0
    source.connect(bus).connect(ctx.destination);source.start()
  }
  function update(){
    const scene=current.value,wet=scene.view==='rain'&&!document.hidden
    const level=wet?volume.value/100*(scene.lightRain?.32:scene.effect==='storm'?.74:.53):0
    if(!ctx){
      const Audio=window.AudioContext||window.webkitAudioContext
      if(!unlocked||!level||!Audio)return
      try{ctx=new Audio();createRain()}catch{ctx?.close();ctx=null;return}
    }
    clearTimeout(stopTimer)
    if(level&&ctx.state!=='running')ctx.resume().catch(()=>{})
    const now=ctx.currentTime
    bus.gain.setTargetAtTime(level,now,level&&bus.gain.value>.001?.06:wet?.12:.29)
    source.playbackRate.setTargetAtTime(scene.effect==='storm'?1.1:scene.lightRain?.83:1,now,.5)
    if(!level)stopTimer=setTimeout(()=>{bus.gain.setValueAtTime(0,ctx.currentTime);ctx.suspend().catch(()=>{})},wet?700:1700)
  }
  function unlock(){
    if(!unlocked||ctx?.state==='suspended'){
      unlocked=true;update()
    }
  }
  Vue.watch(volume,v=>{try{localStorage.setItem(key,String(v))}catch{};update()})
  Vue.watch(current,update)
  const gestures=['pointerdown','keydown','click']
  Vue.onMounted(()=>{
    for(const name of gestures)document.addEventListener(name,unlock,true)
    document.addEventListener('visibilitychange',update)
  })
  Vue.onBeforeUnmount(()=>{
    clearTimeout(stopTimer);ctx?.close()
    for(const name of gestures)document.removeEventListener(name,unlock,true)
    document.removeEventListener('visibilitychange',update)
  })
  return volume
}
