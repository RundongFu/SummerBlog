// 离线绘制海角：天空、水彩云、海面、灯塔、草甸和印刷纸纹。
function landscape(mobile,night=false,season='summer'){
  const spring=season==='spring',autumn=season==='autumn',winter=season==='winter',rain=season==='rain'
  const sky={spring:['#89cdf8','#bae7ff','#ffe9e5','#fff4cf'],autumn:['#7cb7db','#ffd3a1','#ffdfac','#fff5cd'],winter:['#7eabd5','#b9d7ee','#e6f4ff','#fff3ec'],rain:['#829fb9','#a5bbc8','#c2d5de','#e4ebeb']}
  const water={spring:['#589bc9','#4fcad6','#8ce5cb','#229dac'],autumn:['#719fb5','#79b4bf','#fce1b6','#4697a0'],winter:['#4c85b6','#75b9d5','#b2d7e9','#75a6d4'],rain:['#53788e','#648da4','#8cb9be','#507787']}
  const canvas=document.createElement('canvas'), c=canvas.getContext('2d',{willReadFrequently:true})
  const w=mobile?540:1440,h=900,ySea=mobile?606:559
  canvas.width=w*2; canvas.height=h*2;c.scale(2,2)
  let seed=413
  const r=()=> (seed=Math.imul(16807,seed)>>>0)/4294967296
  const rand=(a,b)=>a+(b-a)*r(), pick=a=>a[Math.floor(r()*a.length)]
  const {sin,cos,PI}=Math
  function grad(y,end,...colors){const g=c.createLinearGradient(0,y,0,end);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
  function dot(x,y,a,b,color,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,PI*2);c.fillStyle=color;c.fill()}
  function rect(x,y,a,b,color){c.fillStyle=color;c.fillRect(x,y,a,b)}
  function poly(col,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fillStyle=col;c.fill()}
  function line(col,width,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
  rect(0,0,w,ySea+1,grad(0,ySea,...(sky[season]||['#67bef5','#96dafb','#c4efff','#fffadf'])))
  const glow=c.createRadialGradient(.22*w,345,0,.22*w,345,620)
  glow.addColorStop(0,'#fffff299');glow.addColorStop(1,'#fff0');rect(0,0,w,ySea,glow)
  for(let i=0;i<450;i++)dot(r()*w,r()*500,rand(15,195),rand(.2,3),'#ffffff0c',-.18)
  function cloud(x,y,size){
    c.save();c.translate(x,y);c.scale(size,size)
    const clusters=[]
    for(let i=0;i<36;i++){
      let pos=rand(-230,230),s=rand(.48,1)*(32+90*Math.exp(-((pos/110)**2)))
      clusters.push([pos,-s*.69-r()*15,s])
    }
    for(const [X,Y,s] of clusters){
      dot(X,Y,s*1.24,s,'#fffef1')
      for(let j=0;j<40;j++){
        let a=rand(PI,PI*2),k=s*rand(.03,.29)
        dot(X+cos(a)*s*1.18,Y+sin(a)*s,k*1.24,k,'#fffef4')
      }
    }
    for(const [X,Y,s] of clusters){
      for(let j=0;j<95;j++){
        let u=rand(-1,1),v=rand(-1,1),k=rand(.04,.34)*s
        if(u*u+v*v>1)continue
        dot(X+(u*.87+.17)*s,Y+(v*.77+.26)*s,k*1.45,k,pick(['#b5d9f035','#ffecd854','#a8cff438','#ffffff44','#d0edff55']),-.22)
      }
    }
    for(let i=0;i<110;i++)dot(rand(-265,245),rand(-23,22),rand(5,90),rand(.4,8),pick(['#fffef681','#fff9e656','#bfdcef56']),-.03)
    c.restore()
  }
  if(!mobile){cloud(1380,350,1.32);cloud(1090,455,.96);cloud(830,495,.52);cloud(-84,273,.58);cloud(130,540,.46);cloud(590,549,.21)}
  else {cloud(560,472,.85);cloud(272,567,.37);cloud(-60,524,.53)}
  if(rain){
    rect(0,0,w,ySea,grad(0,ySea,'#667e97f5','#88a6bbc9','#b0c7d7ae','#dbedf586'))
    for(let i=0;i<130;i++){
      const x=r()*w,y=rand(-65,260)
      dot(x,y,rand(100,340),rand(15,66),pick(['#475f760d','#c4d6e514','#516a830f']),-.09)
    }
    for(let i=0;i<95;i++){
      const x=r()*w,y=rand(130,370);poly(grad(y,ySea,'#efffff00','#edffff18','#efffff00'),x,y,x+rand(3,60),y,x-120,ySea,x-160,ySea)
    }
  }
  function ridge(x,width,height,color){let y=0;for(let j=0;j<width;j++){y=y*.97+rand(-1.7,1.7);const a=Math.max(0,Math.sin(j/width*PI)*(height*(.76+.18*cos(j/32)+.06*sin(j/9))+y));rect(x+j,ySea-a,1.2,a+1,color)}}
  ridge(-145,390,48,'#95cbe0');ridge(-110,236,32,'#69aecb');ridge(w*.45,w*.64,52,'#93cede');ridge(w*.57,w*.6,41,'#559dbd')
  rect(0,ySea,w,900-ySea,grad(ySea,805,...(water[season]||['#479acb','#32b6d9','#69dbd4','#0a88a5'])))
  for(let i=0;i<4800;i++){
    const x=r()*w,y=r()**1.6*230,b=.3+y/140
    dot(x,y+ySea,r()*35+2,r()*b,pick(['#fff9df91','#137eb051','#e3fffc85','#308fc590','#9bf4eb8a']),-.015)
  }
  for(let j=0;j<600;j++){let y=rand(0,200);dot(.36*w+rand(-1,1)*(180+y),y+ySea,rand(1,11),rand(.4,1.6),'#fffdebca')}
  function ship(x,y,s){c.save();c.translate(x,y);c.scale(s,s);poly('#fffdeb',-1,-39,-1,-5,-16,-5);poly('#fffae9',1,-34,11,-6,1,-5);poly('#275677',-17,-3,13,-3,11,0,-12,0);dot(-3,2,21,1,'#fff9e1');c.restore()}
  ship(w*.39,ySea+58,.85);ship(w*.26,ySea+24,.4);ship(w*.54,ySea+17,.32)
  const tx=mobile?413:1084,ty=mobile?625:562,ts=mobile?.65:1
  // 灯塔和守塔小屋
  c.save();c.translate(tx,ty);c.scale(ts,ts)
  const red='#e85137',rust='#ad3833',ink='#224d66',white='#fffeec',shade='#99c6db'
  poly(white,-37,12,-21,-218,21,-218,37,12);poly(shade,3,-218,21,-218,37,12,5,12);poly('#669cbf',15,-218,21,-218,37,12,27,12)
  for(const y of [-174,-78]){let a=36+.069*y;poly(red,-a,y,a,y,a+2.7,y+38,-a-2.7,y+38);poly(rust,4,y,a,y,a+2.7,y+38,4,y+38)}
  for(let y=-188;y<-5;y+=48){rect(-11,y,7,14,ink);rect(-10,y+3,2,10,'#4d8399');rect(-13,y+14,11,2,white)}
  poly(ink,-31,-222,31,-222,21,-209,-21,-209);rect(-32,-226,64,5,'#173f5c');rect(-17,-258,34,32,ink);rect(-14,-254,28,21,'#ffeca0');rect(-4,-254,3,21,ink);rect(7,-254,3,21,ink)
  for(let j=-30;j<=30;j+=10)rect(j,-237,1.5,12,ink);rect(-31,-239,62,2,ink)
  rect(-22,-261,44,4,ink);dot(0,-261,19,14,red);poly(rust,0,-275,20,-261,3,-261);rect(-1,-297,2,24,ink);dot(0,-279,3,3,ink)
  for(let i=0;i<3;i++){
    c.save();c.translate([71,146,-56][i],[-2,12,14][i]);c.scale([1,.68,.79][i],[1,.68,.79][i])
    rect(-35,-51,85,58,white);rect(9,-51,41,58,shade);poly(white,-36,-51,-13,-79,11,-51);rect(24,-86,10,26,white);poly(red,-14,-80,38,-80,59,-48,11,-48);line(rust,5,-40,-47,-14,-80,11,-48,59,-48)
    if(winter){line('#f8fcff',8,-39,-49,-14,-80,38,-80,59,-48);line('#eef9ff',5,-14,-80,11,-48,59,-48)}
    for(let j=0;j<4;j++)rect(-31+j*21,-37,9,15,ink);rect(-11,-25,13,29,ink);c.restore()
  }
  c.restore()
  // 海岬、树丛和草地
  const palette=({"spring":["fbabc1 f383a0 ffd4da ffe5ed e68f9c","85bd64 d0e579 fee6d5 70ac5a add769","61ad66 a9d76e d0e678 92ce5b 6cb556 bde672","2c8865 5db254 a3ce5c 377e5a 609b52 c9de70","378f64 74b650 9acb60 347c5e 5ca752 c3e579","ff8fac fffbfb ffffff ffbbcf fff7fa"],"autumn":["b5482c e87924 a43a26 f3aa39 d56221","cc792f f1b832 f5d367 b75e25 e7af3b","cb792f eea536 f6d466 d78b2c b75a23 ffbe42","8d3928 b85a24 dd922a 8d4525 b95521 ffbe42","a5441c d68528 e69a29 883929 b3541f f1bb4c","ef7625 ffdb82 ffd360 dc4c24 fff4c8"],"winter":["7c97b2 b8d3e4 81a6c3 e1f3ff c3e0f8","d2e6f9 fffbff f8fdff b5cde3 ebfbff","ebf6ff ffffff d8edff fffaf9 e2f4ff f5fdff","b1cde8 ddecff def0ff 9bbbd7 cce3fb e1edff","8aafcd b6d2ea def3ff e7f4ff 9cb7d4 d4efff","ffffff"],"rain":["2e5e59 476853 255655 618361 3e6648","608962 9bb772 b4c58a 4f7c5e 70995e","396f57 6d9459 91aa61 608654 4e7754 769452","22564e 396244 618255 1e5451 386749 86a363","285343 5e8755 729546 29594d 45693b 899854","dee6e3 e0ebf5 f6d67a f4ba56 e8ebec"]})[season]?.map(row=>row.split(' ').map(hex=>'#'+hex)) || [["#287363","#39795c","#195d59","#6a993d","#488345"],["#83ac36","#c1d845","#e0e95c","#59983c","#aac63f"],["#519937","#89b538","#c4d639","#71ac29","#549136","#9bc532"],["#227655","#3d913f","#7bb137","#125f52","#398449","#aed542"],["#1e6947","#5ea337","#8fb735","#18624a","#428c39","#adc93c"],["#fffcdf","#fffdf6","#ffe036","#ffb61c","#fffdf6"]]
  const hill=x=>ty-10+Math.max(0,tx-x)**1.43*.035+13*sin((x-tx)/69)
  for(let x=0;x<w;x+=2){const y=hill(x);if(y>730)continue;rect(x,y+rand(-5,6),3,Math.max(1,728-y),pick(['#376680','#457783','#244f69','#4d8179']));if(r()<.16)poly(pick(['#6f8c7b','#33536b','#5c897f']),x,y,x+29,y+3,x-24,y+84,x-55,y+93)}
  for(let i=0;i<1100;i++){
    const x=tx+rand(-234,420)*ts,y=hill(x)+rand(-18,8)*ts-(x>tx+165*ts?rand(0,45)*ts:0)
    if(y<705&&Math.abs(tx-x)>88*ts)dot(x,y,rand(4,28)*ts,rand(3,16)*ts,pick(palette[0]))
  }
  if(winter){
    for(let i=0;i<70;i++){
      const x=tx+pick([rand(-209,-108),rand(183,417)])*ts,y=hill(x)+12*ts,l=rand(26,103)*ts
      if(y>695)continue
      for(let j=0;j<4;j++){
        const a=l*(.24-j*.035),b=y-j*l*.19
        poly('#3e627e',x-a,b,x,b-l*.5,x+a,b);poly('#e0eff8',x-a*.88,b-l*.06,x,b-l*.5,x+a*.6,b-l*.12,x-a*.13,b-l*.2)
      }
    }
  }
  function field(base,colors,density,depth){
    for(let x=0;x<w;x++){let y=base(x);if(y<h)rect(x,y,1.2,h-y,colors[0])}
    for(let j=0;j<density;j++){
      let x=r()*w,t=r(),y=base(x)+t*depth
      if(y>950)continue
      let len=rand(2,10)*(1+t*1.6)*depth/200
      dot(x,y,len,rand(.5,2.5)*(1+t),pick(colors),rand(-.7,.22))
    }
  }
  field(x=>hill(x)+8,palette[1],16000,105)
  const front=x=>(mobile?735:682)+sin(x/w*5.5)*57-95*x/w+24*cos(x/172)
  field(front,palette[2],35000,152)
  const near=x=>(mobile?792:751)+46*sin(x/w*6.5-.9)-22*cos(x/96)
  field(near,palette[3],20000,260)
  for(let i=0;i<(winter?460:23000);i++){
    let x=r()*w,t=r(),y=near(x)+t*256,l=rand(8,46)*(.44+t)
    poly(pick(palette[4]),x,y,x+l*rand(.12,1),y-l,x+rand(2,6),y)
  }
  for(let i=0;i<(winter?0:2600);i++){
    let x=r()*w,y=front(x)+r()*320
    if(y>918)continue
    const big=y>=near(x),s=big?rand(1,5.6):rand(.5,2.4),color=pick(palette[5])
    if(autumn&&big){line('#a85624',1.3,x,y,x-12,y+s*9);dot(x,y,s*.7,s*2.6,color,.46)}
    else if(s>3.05){line('#83a533',1.6,x,y,x-6,y+s*8,x-18,y+s*13);for(let k=0;k<7;k++){let a=2*k*PI/7;dot(x+cos(a)*s,y+sin(a)*s*.69,s*.97,s*.43,color,a)}dot(x,y,s*.54,s*.48,'#f7a51b')}
    else dot(x,y,s*1.4,s,color,-.42)
  }
  // 海风吹向右侧的近景枝条与花叶。
  if(spring||autumn||winter){
    c.save();c.translate(mobile?w:0,mobile?335:238);c.scale(mobile?-.27:.51,mobile?.39:.7)
    function branch(x,y,len,angle,level){
      const X=x+cos(angle)*len,Y=y+sin(angle)*len
      line(winter?'#50637a':'#764637',1+level**2*.72,x,y,X,Y)
      if(winter&&level>1)line('#f5fcff',level*1.6,x,y-level*1.6,X,Y-level*1.6)
      if(level){branch(X,Y,len*.72,angle+rand(-.28,.4),level-1);branch(X,Y,len*.56,angle+pick([-1,1])*rand(.45,1.18),level-1);return}
      for(let j=0;j<(winter?2:16);j++){
        const u=X+rand(-24,24),v=Y+rand(-19,19),a=rand(-1,1),k=rand(2.6,6.3)
        if(spring){for(let n=0;n<5;n++)dot(u+k*cos(n*1.257),v+k*sin(n*1.257),k*.88,k*.69,pick(['#ffd6df','#fff5fa','#ffb4ca','#ffebf0']),n*1.257);dot(u,v,k*.37,k*.37,'#db6286')}
        else if(autumn){c.save();c.translate(u,v);c.rotate(a);c.scale(k,k);poly(pick(['#ffbf36','#e7541b','#ff8d17','#b83d13','#fac849']),0,2,-1.6,.6,-.7,.65,-1.1,-.8,-.3,0,0,-1.9,.5,-.1,1.4,-.8,1,.65,1.8,.5);c.restore()}
        else dot(X+rand(-5,5),Y,k*.7,k*.8,'#ce4941')
      }
    }
    branch(-36,60,130,-.44,5);branch(-55,45,95,.27,5);c.restore()
  }
  const im=c.getImageData(0,0,w*2,h*2),d=im.data
  for(let i=0;i<d.length;i+=4){const v=(r()+r()-1)*15;d[i]+=v;d[i+1]+=v;d[i+2]+=v}
  if(night){
    // 用原画的明度和色差区分云、浪、山坡与建筑，再分别调成月光下的颜色。
    for(let i=0;i<d.length;i+=4){
      const x=i/4%(w*2)/2,y=Math.floor(i/4/(w*2))/2
      const R=d[i],G=d[i+1],B=d[i+2],L=(R*.25+G*.58+B*.17)/255
      const mist=y/ySea,grain=rand(-3,3)
      let a,b,e
      if(winter && y>=Math.min(front(x),hill(x)+8)-3 && B>R-12){a=24+L*76;b=50+L*93;e=88+L*110}
      else if(autumn && R>G*1.12 && B<G*.79 && (y>front(x)-3 || x<410&&y<370 || y>=hill(x)-35)){a=R*.6;b=G*.43;e=43+B*.29}
      else if(spring && R>G+9 && B>125){a=R*.61;b=G*.42;e=B*.65}
      else if(rain && y<ySea && B>R+5 && L>.43){a=12+L*34;b=21+L*53;e=42+L*66}
      else if(G>B+16 && R<G*1.27 && y>ty-85){
        a=3+R*.086;b=9+G*.26;e=26+G*.22+B*.09
      }else if(y<ySea && B>R+4 && B>G-6){
        const f=Math.pow(mist,2.35),cloud=Math.max(0,1-(B-R)/Math.max(8,121-92*mist))
        a=10+f*70+cloud*26;b=22+f*73+cloud*33;e=57+f*88+cloud*41
        if(y>ySea-66&&L<.83){a=12+L*25;b=20+L*47;e=43+L*74}
      }else if(y<ySea && L>.82 && B>175){
        a=32+mist*68+L*13;b=49+mist*53+L*16;e=93+mist*47+L*24
      }else if(y>=ySea && B>=G-24 && B>R+22){
        a=3+R*.11;b=6+G*.28;e=20+B*.4
      }else if(R>G*1.38){a=R*.57;b=G*.34;e=52+B*.4}
      else{a=7+R*.25;b=13+G*.31;e=35+B*.36}
      d[i]=a+grain;d[i+1]=b+grain;d[i+2]=e+grain
    }
  }
  c.putImageData(im,0,0)
  if(night){
    const mx=mobile?365:840,my=mobile?161:149,mr=mobile?27:37
    function light(x,y,s,col){const a=c.createRadialGradient(x,y,0,x,y,s);a.addColorStop(0,col);a.addColorStop(1,'#ffdf8300');dot(x,y,s,s,a)}
    if(!rain){
    for(let i=0;i<(mobile?155:340);i++){
      const x=r()*w,y=r()**1.3*ySea*.87,s=.35+r()**4*1.55
      if((x-mx)**2+(y-my)**2<mr**2*1.65)continue
      dot(x,y,s,s,pick(['#fffddf','#fffefd9c','#a4edffd5','#ffffff80']))
      if(i%19===0){light(x,y,10,'#bfeeff66');dot(x,y,.7,4,'#fffbe4');dot(x,y,3,.6,'#fffbe4')}
    }
    light(mx,my,mr*4.6,'#ffefaa63');light(mx,my,mr*1.65,'#ffecaa89')
    dot(mx,my,mr,mr,grad(my-mr,my+mr,'#fffff5','#ffecb6'))
    for(let j=0;j<38;j++){
      const a=rand(0,PI*2),s=r()*mr*.85,k=rand(.6,mr*.14)
      dot(mx+s*cos(a),my+s*sin(a),k,k,'#ebbc670f')
    }
    for(let j=0;j<150;j++){
      const y=r()*64,x=mx+rand(-1,1)*(y*1.05+18)
      if(y+ySea<Math.min(hill(x),front(x)))dot(x,ySea+y,.5+r()*11,.3+r()*.8,'#ffefb075')
    }
    }
    c.save();c.translate(tx,ty);c.scale(ts,ts)
    for(const y of [-188,-140,-92,-44]){rect(-11,y,7,14,'#ffce70');light(-8,y+6,18,'#ffb02594')}
    for(let i=0;i<3;i++){
      c.save();c.translate([71,146,-56][i],[-2,12,14][i]);c.scale([1,.68,.79][i],[1,.68,.79][i])
      for(let j=0;j<4;j++){rect(-31+j*21,-37,9,15,'#ffd682');light(-27+j*21,-30,15,'#ffb13777')}c.restore()
    }
    light(0,-244,108,'#ffd35e75');light(0,-244,48,'#ffcf65e6');rect(-14,-254,28,21,'#ffffc5');light(0,-244,21,'#fffef8');c.restore()
  }
  return canvas.toDataURL('image/webp',season==='summer'?.93:.84)
}
