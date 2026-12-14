// 海湾昼夜两层仅在尺寸变化时重绘，切换时由样式控制淡入淡出，频谱仅改变水面光点的不透明度。
function drawProfileBay(canvas, night) {
  const w=canvas.clientWidth, h=canvas.clientHeight
  if(!w || !h) return
  const dpr=Math.min(2,devicePixelRatio,Math.sqrt(5500000/(w*h)))
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  const c=canvas.getContext('2d')
  c.scale(dpr,dpr)
  let seed=70231
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {sin,cos,PI}=Math
  const narrow=w<780, edge=Math.max(w*.07,(w-950)/2)
  const horizon=h-Math.min(h*.165,narrow?185:155)
  const moonX=w-Math.min(edge*.54,w*.155), moonY=narrow?72:Math.min(152,h*.15)
  const radius=Math.max(12,Math.min(edge*.26,w*.025,41))
  const grad=(a,b,...colors)=>{
    const g=c.createLinearGradient(0,a,0,b)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
  }
  function oval(x,y,a,b,col,angle=0){
    c.beginPath();c.ellipse(x,y,a,b,angle,0,PI*2);c.fillStyle=col;c.fill()
  }
  function line(points,color,size=1){
    c.beginPath();for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);c.strokeStyle=color;c.lineWidth=size;c.stroke()
  }
  function bloom(x,y,rx,ry,color,tilt=0){
    c.save();c.translate(x,y);c.rotate(tilt);c.scale(rx,ry)
    const glow=c.createRadialGradient(0,0,0,0,0,1)
    glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00')
    c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore()
  }
  c.fillStyle=night?grad(0,horizon,'#101a36','#112544','#143451','#28587a'):grad(0,horizon,'#fffdf4','#e5f7ff','#caf0ff','#fff4d7')
  c.fillRect(0,0,w,horizon+1)
  bloom(w*.46,h*.44,w*.54,h*.68,night?'#0c1835dc':'#fffff9e0')
  bloom(0,h*.63,w*.35,h*.49,night?'#087d9270':'#67cefa77')
  bloom(w,h*.25,w*.28,h*.56,night?'#7958bc55':'#6ecdf863')
  const clear=(x,y)=>x>edge-12 && x<w-edge+12 && y>h*.077 && y<horizon-10
  if(night){
    // 银河的微小星尘和两侧较亮的星座。
    for(let i=0;i<Math.min(w*1.45,3100);i++){
      const x=rand()*w,y=rand()*horizon
      if((clear(x,y)&&rand()<.965)||Math.hypot(x-moonX,y-moonY)<radius*1.3)continue
      const size=.26+rand()**6*1.38
      c.globalAlpha=(clear(x,y)?.15:1)*(.27+rand()*.67)
      if(size>1.4)bloom(x,y,7,7,'#7fdfff8a')
      oval(x,y,size,size,rand()>.19?'#cceeff':'#ffe7ae')
    }
    c.globalAlpha=1
    function star(x,y,s){
      bloom(x,y,s*2,s*2,'#99e3ff82');oval(x,y,s*.28,s*.28,'#fffce9')
      oval(x,y,s,.52,'#f5fffe');oval(x,y,.55,s*1.22,'#ffffed')
    }
    if(edge>105){
      const points=[]
      for(const [u,v] of [[.12,.3],[.38,.235],[.62,.275],[.81,.205],[.68,.12],[.44,.155],[.38,.235]])points.push(u*edge,horizon*v)
      line(points,'#a8daff42');for(let i=0;i<points.length-2;i+=2)star(points[i],points[i+1],i%4?3:5.2)
      star(w-edge*.68,horizon*.49,5);star(w-edge*.31,horizon*.57,3.5)
      for(const [x,y,len] of [[w*.69,h*.065,87],[edge*.7,h*.47,64]]){
        const g=c.createLinearGradient(x,y,x+len,y-len*.46);g.addColorStop(0,'#d4ffffe8');g.addColorStop(1,'#89ddff00');line([x,y,x+len,y-len*.46],g,1.25);star(x,y,2.4)
      }
    }
    bloom(moonX,moonY,radius*4.6,radius*4.6,'#ffeaac40')
    bloom(moonX,moonY,radius*1.7,radius*1.7,'#ffeac348')
    c.save();c.translate(moonX,moonY);c.rotate(-.41);c.scale(radius,radius)
    c.beginPath();c.arc(0,0,1,-PI/2,PI/2,true);c.bezierCurveTo(-.73,.42,-.73,-.48,0,-1);c.fillStyle='#fff1bd';c.fill();c.restore()
    star(moonX+radius*.55,moonY-radius*.6,radius*.18)
  }else{
    bloom(moonX,moonY,radius*4,radius*4,'#ffd67485');oval(moonX,moonY,radius,radius,'#ffd270')
    for(const [x,y,s] of [[0,.28,1],[1,.38,.83],[.015,.75,.72],[.97,.74,.5]]){
      const span=Math.min(edge*1.2,340)*s
      for(let i=0;i<75;i++){
        const u=rand()*2-1, a=span*(.08+rand()*.23)
        oval(w*x+span*u,horizon*y-rand()*.17*span*(1-u*u),a,a*rand()*.56,'#ffffff6a')
      }
    }
    for(const [x,y,s] of [[.35,.15,10],[.56,.21,15],[.19,.24,8]]){
      const u=x*edge,v=y*horizon
      c.beginPath();c.moveTo(u-s,v);c.quadraticCurveTo(u-s*.4,v-2,u,v+s*.27);c.quadraticCurveTo(u+s*.42,v-3,u+s,v-2);c.strokeStyle='#457b98';c.lineWidth=1.5;c.stroke()
    }
  }
  // 越靠近文字，远山越低，画面中间留出水天交界线。
  const ridges=night?['#244768','#183855','#0c273e']:['#9dcfde','#78bacb','#4998ae']
  for(let j=0;j<3;j++){
    let drift=0
    c.beginPath();c.moveTo(0,horizon+3)
    for(let x=0;x<=w;x++){
      const distance=Math.min(x,w-x),k=Math.max(0,1-distance/(edge*(1.36-j*.26)+40))
      const height=(.62+.12*sin(x/49+j)+.09*cos(x/23)+.04*sin(x/9))*Math.min(220,h*.22)*(1-j*.17)
      drift=drift*.93+rand()*3-1.5
      const y=horizon-k*(height+drift)-Math.max(0,4*sin(x/51+j)+5*cos(x/116))
      c.lineTo(x,y)
    }
    c.lineTo(w,horizon+3);c.fillStyle=ridges[j];c.fill()
  }
  c.fillStyle=night?grad(horizon,h,'#285b7e','#103b58','#09243b'):grad(horizon,h,'#8bd5e8','#51bdd6','#3896b5')
  c.fillRect(0,horizon,w,h-horizon)
  for(let i=0;i<w*1.75;i++){
    const x=rand()*w,u=rand(),y=horizon+(h-horizon)*u
    oval(x,y,rand()*w*.024+1,.24+rand()*.58,rand()>.53?'#c4fbff28':'#16477235')
  }
  for(let i=0;i<200;i++){
    const v=rand(),x=moonX+(rand()+rand()-1)*(22+v*100)
    oval(x,horizon+(h-horizon)*v,1+rand()*14,.3+rand()*.65,night?'#ffdfa375':'#ffffd59c')
  }
  // 在海平线上留一艘小帆船。
  const sx=w*.59,sy=horizon+(h-horizon)*.23,scale=narrow?.68:1
  c.save();c.translate(sx,sy);c.scale(scale,scale)
  c.fillStyle=night?'#a4d8e7':'#fff9e9';c.beginPath();c.moveTo(-2,-41);c.lineTo(-2,-6);c.lineTo(-19,-6);c.quadraticCurveTo(-9,-18,-2,-41);c.fill()
  c.beginPath();c.moveTo(1,-34);c.lineTo(14,-6);c.lineTo(1,-6);c.fillStyle=night?'#ffe6a6':'#fff7d1';c.fill()
  line([-20,-2,17,-2,12,1,-14,1,-20,-2],'#102e48',2);oval(0,5,22,.8,'#c5fcffb8');oval(-5,9,15,.6,'#c5fcff59');c.restore()
}
