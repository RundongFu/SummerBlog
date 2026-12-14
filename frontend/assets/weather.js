// 大连市中心，所有日期和时刻按北京时间计算。
function useDalianWeather(timeNight) {
  const {ref,computed,onMounted,onBeforeUnmount}=Vue
  const clock=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10)
  const date=ref(clock()), data=ref(null), pending=ref(false), failed=ref(false)
  const open=ref(false), selection=ref('auto'), box=ref(null)
  const names={auto:'自动',spring:'春日',summer:'盛夏',autumn:'金秋',winter:'冬雪',rain:'雨景',storm:'雷雨',wind:'大风',starry:'星月夜'}
  const seasons=['winter','spring','summer','autumn']
  const season=computed(()=>seasons[Math.floor((Number(date.value.slice(5,7))%12)/3)])
  const conditions={0:'晴',1:'晴间多云',2:'多云',3:'阴',45:'雾',48:'雾凇',51:'毛毛雨',53:'细雨',55:'细雨',56:'冻雨',57:'冻雨',61:'小雨',63:'中雨',65:'大雨',66:'冻雨',67:'冻雨',71:'小雪',73:'中雪',75:'大雪',77:'雪粒',80:'阵雨',81:'阵雨',82:'强阵雨',85:'阵雪',86:'强阵雪',95:'雷雨',96:'雷雨伴冰雹',99:'强雷雨伴冰雹'}
  const key='xiamo-dalian-v2', interval=15*60000
  const endpoint='https://api.open-meteo.com/v1/forecast?latitude=38.914&longitude=121.615&timezone=Asia%2FShanghai&forecast_days=1&current=temperature_2m,weather_code,rain,showers,snowfall,wind_speed_10m,wind_gusts_10m&wind_speed_unit=kmh&daily=temperature_2m_max,temperature_2m_min'
  function parse(raw){
    const {current:c,daily:d}=raw
    if(!c||!d||d.time?.[0]!==clock()||c.time?.slice(0,10)!==clock()||!Number.isFinite(Date.parse(c.time+'+08:00')))return null
    const code=c.weather_code,hi=d.temperature_2m_max?.[0],lo=d.temperature_2m_min?.[0]
    if(![code,c.temperature_2m,hi,lo].every(Number.isFinite))return null
    const snow=c.snowfall>0||[71,73,75,77,85,86].includes(code)
    const rain=c.rain>0||c.showers>0||(code>=51&&code<=67)||(code>=80&&code<=82)||code>=95
    const wind=Number.isFinite(c.wind_speed_10m)?c.wind_speed_10m:null
    const windy=wind>=39||c.wind_gusts_10m>=62
    const icon=code>=95?'storm':snow?'snow':rain?'rain':windy?'wind':code<=1?'sun':code===45||code===48?'fog':'cloud'
    return {time:c.time.slice(11,16),day:d.time[0],icon,code,wind,windy,text:icon==='wind'?'大风':conditions[code]||'天气未分类',temp:Math.round(c.temperature_2m),hi:Math.round(hi),lo:Math.round(lo)}
  }
  let lastSuccess=0,next=0,timer,controller,disposed=false
  try{
    const saved=JSON.parse(localStorage.getItem(key))
    if(saved && saved.at<=Date.now() && Date.now()-saved.at<3600000){
      data.value=parse(saved.raw)
      if(data.value){ lastSuccess=saved.at;next=lastSuccess+interval;failed.value=Date.now()>=next }
    }
  }catch{ /* 缓存不可用时直接联网 */ }
  function syncDay(){
    if(date.value!==clock()){date.value=clock();data.value=null;failed.value=false;next=0}
    if(data.value&&Date.now()-lastSuccess>=3600000)data.value=null
  }
  async function refresh(force=false){
    syncDay()
    if(disposed||pending.value||(!force&&Date.now()<next))return
    pending.value=true
    controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),9000)
    try{
      const res=await fetch(endpoint,{signal:controller.signal,cache:'no-store',referrerPolicy:'no-referrer'})
      if(!res.ok)throw Error('天气服务暂不可用')
      const raw=await res.json(),result=parse(raw)
      if(!result)throw Error('天气数据不完整或日期不符')
      if(disposed)return
      syncDay();data.value=result;failed.value=false;lastSuccess=Date.now();next=lastSuccess+interval
      try{localStorage.setItem(key,JSON.stringify({raw,at:lastSuccess}))}catch{ /* 浏览器禁用存储 */ }
    }catch{
      if(!disposed){syncDay();failed.value=true;next=Date.now()+180000}
    }finally{clearTimeout(timeout);pending.value=false}
  }
  const phenomenon=computed(()=>data.value?.icon)
  const specialDate=computed(()=>['08-06','11-19'].includes(date.value.slice(5)))
  const starry=computed(()=>selection.value==='starry'||(selection.value==='auto'&&timeNight.value&&specialDate.value))
  const effect=computed(()=>{
    if(selection.value==='starry')return season.value
    if(selection.value!=='auto')return selection.value
    return ['storm','wind','rain','snow'].includes(phenomenon.value)?phenomenon.value:season.value
  })
  const view=computed(()=>({storm:'rain',wind:season.value,snow:'winter'})[effect.value]||effect.value)
  const windy=computed(()=>['wind','storm'].includes(effect.value)||(selection.value==='auto'&&!!data.value?.windy))
  const art=computed(()=>{
    const base=view.value,vertical=base==='summer'?'portrait':base+'-portrait'
    const file=name=>'assets/'+name+'.webp'
    return {day:file(base),night:file('night-'+base),portrait:file(vertical),darkPortrait:file('night-'+vertical)}
  })
  // 同一幅画的日夜版本都准备好再叠到旧画面上。只接受最后一次选择的加载结果。
  const lightRain=computed(()=>effect.value==='rain' && selection.value==='auto' && [51,53,56,61].includes(data.value?.code))
  // 初次挂载只解码轻量底图。高清图加载成功后沿用原来的双层渐变。
  function snapshot(id, preview=false){
    const images=Object.fromEntries(Object.entries(art.value).map(([key,url])=>[key,preview?url.replace('assets/','assets/preview/'):url]))
    const background=Object.fromEntries(Object.entries(images).map(([key,url])=>['--coast-'+key,'url('+url+')']))
    return {id,preview,windy:windy.value,view:view.value,art:images,background,effect:effect.value,lightRain:lightRain.value}
  }
  const layers=Vue.shallowRef([snapshot(0,true)])
  const current=computed(()=>layers.value[layers.value.length-1])
  const portrait=matchMedia('(max-aspect-ratio: 1/1)')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  let request=0
  function settle(id){
    const index=layers.value.findIndex(layer=>layer.id===id)
    if(index>0)layers.value=layers.value.slice(index)
  }
  async function changeScene(skipBeam=false){
    const next=snapshot(++request)
    if(!current.value.preview && next.view===current.value.view && next.windy===current.value.windy && next.effect===current.value.effect && next.lightRain===current.value.lightRain)return
    const sources=portrait.matches?[next.art.portrait,next.art.darkPortrait]:[next.art.day,next.art.night]
    const images=sources.map(src=>{const img=new Image();img.src=src;return img})
    try{await Promise.all(images.map(img=>img.decode()))}
    catch{ return } // 网络中断时继续显示已加载的海岸。
    if(disposed || next.id!==request)return
    // 记录请求发起时的转场类型。退出星月夜后，即使底图晚到也不补播扫光。
    next.skipBeam=skipBeam===true
    layers.value=reduced.matches?[next]:[...layers.value,next]
  }
  Vue.watch([starry,view,effect,lightRain,windy],([lit],[wasLit])=>changeScene(lit||wasLit))
  onMounted(()=>{
    window.addEventListener('arrival-end',upgrade,{once:true})
    portrait.addEventListener('change',changeScene)
    window.addEventListener('online',changeScene)
  })
  onBeforeUnmount(()=>{
    window.removeEventListener('arrival-end',upgrade)
    portrait.removeEventListener('change',changeScene)
    window.removeEventListener('online',changeScene)
  })
  function upgrade(){
    if(!navigator.connection?.saveData && current.value.preview)changeScene(true)
    tick()
  }
  function tick(){if(!document.hidden && !document.getElementById('arrival'))refresh()}
  function online(){refresh(true)}
  function dismiss(e){if(!box.value?.contains(e.target))open.value=false}
  function hide(){open.value=false}
  function escape(){hide();box.value.querySelector('button').focus({preventScroll:true})}
  onMounted(()=>{
    if(!document.getElementById('arrival'))upgrade()
    timer=setInterval(tick,30000)
    window.addEventListener('online',online);window.addEventListener('pageshow',tick)
    document.addEventListener('visibilitychange',tick);document.addEventListener('pointerdown',dismiss)
    document.addEventListener('focusin',dismiss);window.addEventListener('scroll',hide,{passive:true})
  })
  onBeforeUnmount(()=>{
    disposed=true;clearInterval(timer);controller?.abort()
    window.removeEventListener('online',online);window.removeEventListener('pageshow',tick)
    document.removeEventListener('visibilitychange',tick);document.removeEventListener('pointerdown',dismiss)
    document.removeEventListener('focusin',dismiss);window.removeEventListener('scroll',hide)
  })
  // 手动预览跟随海岸场景，自动模式按大连实况细分；天气不可用时仍显示当季短句。
  const captions={
    spring:['春风捎来一封花信','花香沿着晚风来了'],
    summer:['海风正好，来踩浪吧','夏夜有风，也有萤火'],
    autumn:['捡片秋叶当书签','秋风把月光吹进海里'],
    winter:['一起去看海边的雪','雪落无声，灯塔未眠'],
    rain:['听海边的雨，也听一首歌','雨敲着窗，歌慢慢放'],
    storm:['远雷在给海浪打拍子','闪电照亮了整片海'],
    wind:['风大，抓紧你的帽子','风追着浪跑了一夜'],
    sun:['晴空正好，去看海吧','今夜晴，抬头数星星'],
    cloud:['云影在海面散步','云朵藏起了半片月光'],
    fog:['海雾给远山蒙了纱','循着灯光穿过海雾'],
    snow:['雪花落进了浪花里','听雪落在灯塔屋顶']
  }
  const details={
    1:'云朵和海浪捉迷藏',3:'灰蓝的海，适合听歌',48:'枝头结了一层白霜',
    51:'雨丝轻得像海雾',53:'细雨把海面绣成了网',55:'细雨织了一帘海色',
    56:'雨在枝头凝成冰',57:'檐下挂起了水晶帘',61:'小雨轻敲着窗沿',63:'雨点在海上画圈',
    65:'大雨盖过了潮声',66:'一滴雨，一颗冰珠',67:'屋檐下的雨冻住了',
    71:'几片雪，落在肩头',73:'雪花慢慢铺白海岸',75:'大雪给灯塔戴了顶帽子',77:'雪粒在窗外跳舞',
    80:'借一首歌，等阵雨停',81:'一阵雨，一阵潮声',82:'骤雨急，先来躲躲吧',
    85:'风送来一阵雪',86:'雪幕里亮着一盏灯',96:'冰雹和雷声在合奏',99:'雷声滚过，冰雹敲窗'
  }
  const caption=computed(()=>{
    if(starry.value)return '星河在笔尖打了个旋'
    const live=selection.value==='auto'&&data.value
    const key=live?live.icon:current.value.effect
    if(live&&key!=='wind'&&details[live.code])return details[live.code]
    return captions[key][timeNight.value?1:0]
  })
  const rainVolume=useRainSound(current)
  return Vue.reactive({date,season,caption,starry,rainVolume,data,failed,pending,open,selection,names,specialDate,layers,current,settle,refresh,escape,box})
}

// 用一层透明画布绘制天气，和音乐频谱各自控制、独立暂停。
const CoastAir={
  props:['layer','reactiveArt','night'],
  setup(props){
    const air=useCoastAir(props.layer,Vue.toRef(props,'reactiveArt'),Vue.toRef(props,'night'))
    return {air}
  },
  template:`<div class="ocean-air" aria-hidden="true" :class="{windy:layer.windy,still:!reactiveArt}" :style="layer.background" :data-effect="layer.effect">
    <div class="cloud-bank"><div><i></i></div></div>
    <canvas ref="air"></canvas>
  </div>`
}
function getCloudVeil(){
  if(getCloudVeil.texture)return getCloudVeil.texture
  // 横向周期噪声，边缘可无缝拼接；同一份云絮纹理供两个页面复用。
  const c=document.createElement('canvas'),w=c.width=640,h=c.height=144
  const context=c.getContext('2d'),pixels=context.createImageData(w,h),field=new Float32Array(w*h)
  const smooth=t=>t*t*(3-2*t)
  for(let f=1;f<=32;f*=2){
    const cols=6*f,rows=3*f,grid=Float32Array.from({length:cols*(rows+1)},()=>Math.random()-.5)
    for(let y=0;y<h;y++){
      const v=y*rows/h,offset=Math.floor(v)*cols,b=smooth(v%1)
      for(let x=0;x<w;x++){
        const u=x*cols/w,i=Math.floor(u),j=(i+1)%cols,a=smooth(u%1)
        const row=r=>grid[r+i]*(1-a)+grid[r+j]*a
        field[y*w+x]+=(row(offset)*(1-b)+row(offset+cols)*b)*f**(-.73)
      }
    }
  }
  for(let i=0;i<field.length;i++){
    const t=Math.floor(i/w)/h,shade=field[i],color=186+shade*58-90*t
    pixels.data.set([color-18,color,color+21,255*Math.max(0,.95-t*1.42+shade*.87)],i*4)
  }
  context.putImageData(pixels,0,0);getCloudVeil.texture=c;return c
}

function makeBolt(x,y,length){
  const main=new Path2D(),branches=new Path2D()
  function branch(path,x,y,size,tilt,fork){
    path.moveTo(x,y)
    for(let i=0;i<38;i++){
      x+=size*(tilt+(Math.random()-.5)*.09);y+=size*(.01+Math.random()*.033)
      path.lineTo(x,y)
      if(fork&&i%9===4)branch(branches,x,y,size*(.15+.26*Math.random()),Math.random()>.5?.016:-.016,false)
    }
  }
  branch(main,x,y,length,-.004,true)
  return {x,y,main,branches}
}

function useCoastAir(weather,reactiveArt,night){
  const air=Vue.ref(null),motion=matchMedia('(prefers-reduced-motion: reduce)'),portrait=matchMedia('(max-aspect-ratio: 1/1)')
  const storm=weather.effect==='storm',rain=weather.view==='rain',wind=weather.windy
  const spring=weather.view==='spring',snow=weather.view==='winter',autumn=weather.view==='autumn'
  const random=Math.random,wrap=(x,n)=>((x%n)+n)%n
  let canvas,ctx,w,h,frame,resize,observer,visible=false,particles=[],foam=[],last=0,time=0,drift=0
  let flashAt=2.6,bolt=null,dark=night.value?1:0
  function reset(){
    const density=rain?(storm?535:weather.lightRain?125:295):snow?(weather.effect==='snow'?145:74):wind?66:spring||autumn?24:0
    const count=Math.ceil(density*Math.min(1.5,w*h/990000+.3))
    const seed=()=>({x:random(),y:random(),z:.27+.73*random(),a:random()*Math.PI*2})
    particles=Array.from({length:count},seed);foam=Array.from({length:wind?136:63},seed)
    bolt=null;wake()
  }
  function clouds(){
    if(!wind&&!rain&&dark>.98)return
    ctx.save()
    if(!wind&&!rain)ctx.globalCompositeOperation='screen'
    const veil=getCloudVeil(),wide=Math.max(w*1.25,h*1.4)
    for(const scale of [1,.63]){
      const offset=wrap(drift/scale,wide)
      ctx.globalAlpha=(storm?.47:rain?.22:wind?.17:.22)*(1-(wind||rain?.44:1)*dark)*scale
      for(let x=-offset;x<w;x+=wide)ctx.drawImage(veil,x,0,wide,h*(portrait.matches?.57:.44)*scale)
    }
    ctx.restore()
  }
  function lightning(){
    if(time<flashAt)return
    if(!bolt)bolt=makeBolt(w*(.36+random()*.29),h*.085,h*(.3+.16*random()))
    const age=time-flashAt
    if(age>.84){flashAt=time+6+random()*11;bolt=null;return}
    const pulse=(1-Math.exp(-age*46))*Math.exp(-age*5.8)
    const {x,y,main,branches}=bolt
    ctx.save();ctx.globalCompositeOperation='screen'
    const light=ctx.createRadialGradient(x,y,0,x,y,h*.62)
    light.addColorStop(0,'#edf7ff');light.addColorStop(.46,'#9bbcff99');light.addColorStop(1,'#668aff00')
    ctx.globalAlpha=pulse*.78;ctx.fillStyle=light;ctx.fillRect(0,0,w,h)
    ctx.strokeStyle='#eefaff';ctx.shadowBlur=9;ctx.shadowColor='#b8dfff';ctx.lineWidth=1.55;ctx.stroke(main)
    ctx.lineWidth=.65;ctx.globalAlpha=pulse*.57;ctx.stroke(branches);ctx.restore()
  }
  function sea(){
    const horizon=portrait.matches?.681:.625
    ctx.lineCap='round'
    for(const {x,y,z,a} of foam){
      const ripple=(1+Math.sin(time*(wind?4:1.6)+a))/2
      const X=wrap(x*w-drift*z*(wind?.73:.2),w*.52),Y=h*(horizon+y*(portrait.matches?.048:.088))
      const len=(wind?29:13)*z*(.35+ripple)
      ctx.globalAlpha=ripple*z*(wind?.77:.53)*(1-.55*dark);ctx.strokeStyle=dark>.55?'#b6dcff':'#fffdf0'
      ctx.lineWidth=.45+z*y;ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+len*.5,Y-z*(wind?3:1),X+len,Y);ctx.stroke()
    }
  }
  function paint(t){
    frame=0
    const moving=reactiveArt.value&&!motion.matches
    const dt=moving?Math.min(.06,Math.max(0,t-last)/1000):0
    time+=dt;last=t
    dark=moving?dark+((night.value?1:0)-dark)*Math.min(1,dt*2):Number(night.value)
    const gust=wind?1+.36*Math.sin(time*1.35)+.15*Math.sin(time*3.3):1
    const speed=wind?98*gust:rain?22:9
    drift+=dt*speed
    ctx.clearRect(0,0,w,h);ctx.globalAlpha=1;clouds();sea()
    if(storm&&moving)lightning()
    for(const {x,y,z,a} of particles){
      const fall=rain?(storm?955:770):snow?70:42
      const dx=rain?(wind?5.8:8):wind?3.35:3.6
      const X=wrap(x*(w+100)-drift*z*dx+(rain?0:Math.sin(time*1.2+a)*26),w+100)-50
      const Y=wrap(y*(h+90)+time*z*fall+(wind&&!rain?Math.sin(time*2+a)*28:0),h+90)-45
      ctx.globalAlpha=(rain?.13+.34*z:.34+.56*z)*(X<w*.61&&Y<h*.6?.53:1)
      if(rain){
        const len=(storm?32:22)*z
        ctx.strokeStyle='#e0efff';ctx.lineWidth=z*1.2;ctx.beginPath();ctx.moveTo(X,Y);ctx.lineTo(X-speed*dx*len/fall,Y+len);ctx.stroke()
        if(x<.45){
          const f=(a+time*1.5)%1
          ctx.globalAlpha=(1-f)*.47;ctx.beginPath();ctx.ellipse(x*w,h*((portrait.matches?.681:.628)+y*(portrait.matches?.047:.09)),f*13+1,f*1.8+.3,0,0,Math.PI*2);ctx.stroke()
        }
      }else if(snow||spring||autumn){
        ctx.fillStyle=snow?'#fff':spring?(a<3?'#ff94bd':'#fff4fa'):(a<3?'#eb6322':'#ffb427')
        ctx.beginPath();ctx.ellipse(X,Y,z*(snow?2.8:7),z*(snow?2.8:1+3*Math.abs(Math.cos(a+time))),a+time*(wind?2.2:1)+gust,0,Math.PI*2);ctx.fill()
      }else{
        ctx.globalAlpha*=.62;ctx.fillStyle=a<2?'#b5d97a':'#fffef1';ctx.beginPath();ctx.ellipse(X,Y,6*z,1.6*z,Math.sin(time*3+a)*.5,0,Math.PI*2);ctx.fill()
      }
    }
    if(moving)frame=requestAnimationFrame(paint)
  }
  function wake(){
    cancelAnimationFrame(frame);last=performance.now()
    if(visible&&w&&h&&!document.hidden)paint(last)
  }
  Vue.onMounted(()=>{
    canvas=air.value;ctx=canvas.getContext('2d')
    resize=new ResizeObserver(()=>{
      w=canvas.clientWidth;h=canvas.clientHeight
      const scale=Math.min(devicePixelRatio,1.5)
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);ctx.setTransform(scale,0,0,scale,0,0);reset()
    });resize.observe(canvas)
    observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});observer.observe(canvas)
    document.addEventListener('visibilitychange',wake);motion.addEventListener('change',wake)
    Vue.watch([reactiveArt,night],wake)
  })
  Vue.onBeforeUnmount(()=>{
    cancelAnimationFrame(frame);resize.disconnect();observer.disconnect()
    document.removeEventListener('visibilitychange',wake);motion.removeEventListener('change',wake)
  })
  return air
}
