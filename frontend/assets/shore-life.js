// 海岸节日：远景、头饰、岸边道具与互动共用一个主题。
const shoreFestivals={
  newyear:{name:'跨年与元旦',pair:['crown','top'],colors:['#ffe395','#89ccff'],sky:'fireworks',prop:'gift',drop:'star'},
  eve:{name:'除夕',pair:['lion','cap'],colors:['#fa4c39','#ffcc64'],sky:'lantern',prop:'lantern',drop:'knot'},
  spring:{name:'春节',pair:['lion','lion'],colors:['#ff4033','#ffb329'],sky:'fireworks',prop:'drum',drop:'lantern'},
  lantern:{name:'元宵节',pair:['rabbit','blossom'],colors:['#ff8766','#ffd18b'],sky:'lantern',prop:'lantern',drop:'lantern'},
  love:{name:'情人节',pair:['rose','bow'],colors:['#ec4264','#ff94b0'],sky:'heart',prop:'letter',drop:'heart'},
  easter:{name:'复活节',pair:['rabbit','rabbit'],colors:['#bda3ff','#ff9fae'],sky:'flower',prop:'eggs',drop:'egg'},
  dragon:{name:'端午节',pair:['bamboo','bamboo'],colors:['#56c49a','#ffe094'],sky:'boat',prop:'rice',drop:'leaf'},
  qixi:{name:'七夕',pair:['crown','moon'],colors:['#ffe790','#ff95ca'],sky:'bridge',prop:'letter',drop:'star'},
  greenDay:{name:'8 月 6 日 · 绿猫生日',pair:['bow','party'],colors:['#82efca','#fff19c'],sky:'balloon',prop:'cake',drop:'star'},
  cats:{name:'8 月 8 日 · 国际猫咪日',pair:['fish','bow'],colors:['#ffb864','#82e8ed'],sky:'paw',prop:'yarn',drop:'paw'},
  moon:{name:'中秋节',pair:['moon','rabbit'],colors:['#ffe188','#fff6cf'],sky:'moon',prop:'mooncake',drop:'flower'},
  nation:{name:'国庆节',pair:['bow','crown'],colors:['#f23836','#ffe073'],sky:'fireworks',prop:'flags',drop:'star'},
  halloween:{name:'万圣节',pair:['witch','pumpkin'],colors:['#ffa02c','#a77bf3'],sky:'bat',prop:'bucket',drop:'candy'},
  blackDay:{name:'11 月 19 日 · 黑猫生日',pair:['party','bow'],colors:['#ffa5bb','#ffdb7e'],sky:'balloon',prop:'cake',drop:'star'},
  christmas:{name:'平安夜与圣诞节',pair:['santa','deer'],colors:['#ed414b','#67c998'],sky:'snow',prop:'tree',drop:'snow'}
};
function shoreEaster(year){
  // 公历复活节的月、日。
  const floor=Math.floor,a=year%19,b=floor(year/100),c=year%100;
  const h=(19*a+b-floor(b/4)-floor((b-floor((b+8)/25)+1)/3)+15)%30;
  const l=(32+2*(b%4)+2*floor(c/4)-h-c%4)%7;
  const n=h+l-7*floor((a+11*h+22*l)/451)+114;
  return `${floor(n/31)}-${n%31+1}`;
}
const shoreSeasons = {
  spring:{pair:['flower','flower'],colors:['#ffa1b2','#ffebdd']},
  summer:{pair:['star','flower'],colors:['#71e8ed','#ffc44b']},
  autumn:{pair:['leaf','leaf'],colors:['#f3aa45','#d97137']},
  winter:{pair:['snow','snow'],colors:['#fffaff','#defaff']}
};
function shoreHoliday(date) {
  const [year,month,day]=date.split('-').map(Number);
  const keyDate=`${month}-${day}`;
  const special={'8-6':'greenDay','8-8':'cats','11-19':'blackDay'}[keyDate];
  if(special)return special;
  const noon=Date.UTC(year,month-1,day,4);
  // 部分运行时把 2027 年正月初一算到了次日，按北京时间固定这一段边界。
  if(year===2027 && month===2){
    if(day===5) return 'eve';
    if(day>=6 && day<=8) return 'spring';
    if(day===20) return 'lantern';
  }
  // 取次日是否为正月初一，兼顾大小月及闰月。
  try {
    const fmt=new Intl.DateTimeFormat('en-u-ca-chinese',{month:'numeric',day:'numeric',timeZone:'Asia/Shanghai'});
    if (fmt.resolvedOptions().calendar==='chinese') {
      const key=ms=>{
        const parts=Object.fromEntries(fmt.formatToParts(ms).map(p=>[p.type,p.value]));
        return `${parts.month}-${parts.day}`;
      };
      if(key(noon+86400000)==='1-1') return 'eve';
      const lunar={'1-1':'spring','1-2':'spring','1-3':'spring','1-15':'lantern','5-5':'dragon','7-7':'qixi','8-15':'moon'}[key(noon)];
      if(lunar && !(year===2027 && month===2)) return lunar;
    }
  } catch { /* 不支持农历的浏览器仍可使用公历与手动预览。 */ }
  if(keyDate===shoreEaster(year))return 'easter';
  return {'1-1':'newyear','2-14':'love','10-1':'nation','10-31':'halloween','12-24':'christmas','12-25':'christmas','12-31':'newyear'}[keyDate] || '';
}
function useShore(weather,night,starry,active){
  const preview=Vue.ref('auto');
  const today=Vue.computed(()=>shoreHoliday(weather.date));
  const scene=Vue.computed(()=>({
    season:shoreSeasons[weather.current.view]?weather.current.view:weather.season,
    view:weather.current.view, windy:weather.current.windy, night:night.value, starry:starry.value,
    active:active.value, holiday:preview.value==='auto'?today.value:preview.value
  }));
  return Vue.reactive({festivals:shoreFestivals,today,preview,scene});
}

// 以 24 × 24 为基准的手绘配饰。局部坐标跟随头骨，远景复用同一套轮廓。
const shorePaths = new Map();
function shoreCharm(c,kind,x,y,size,color,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/24,size/24);
  c.lineJoin='round'; c.lineCap='round';
  const gold='#ffda80',cream='#fff5df',red='#da3439';
  function path(d,fill,line='#633b4e54',width=1){
    if(!shorePaths.has(d))shorePaths.set(d,new Path2D(d));
    const p=shorePaths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  function dot(x,y,r,fill){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill()}
  switch(kind){
    case 'flower':
      for(let i=0;i<5;i++){path('M0 0C-10 -7 -3 -14 0 -10C4 -14 9 -6 0 0',color);c.rotate(Math.PI*.4)}
      dot(0,0,4,gold);dot(-1,-1,1.8,cream);break;
    case 'leaf': case 'willow':
      path('M-9 8Q-17 -6 10 -11Q13 7 -9 8',color);path('M-12 11L6 -6M-4 3L-4 -3',null,cream,1.4);break;
    case 'holly': case 'sprout':
      path('M0 6Q-14 6 -12 -9Q0 -7 0 6Q0 -9 12 -10Q12 4 0 6',color);
      if(kind==='holly'){dot(-3,4,4,red);dot(4,5,4,'#ff6041');dot(0,0,3.5,'#ff3e46');dot(-1,-1,1,cream)}break;
    case 'snow':
      for(let i=0;i<6;i++){path('M0 0V-11M-3 -8L0 -5L3 -8',null,color,2.2);c.rotate(Math.PI/3)}break;
    case 'star':path('M0 -12L4 -4L12 -3L6 3L8 11L0 7L-8 11L-6 3L-12 -3L-4 -4Z',color,cream,1.3);break;
    case 'heart':path('M0 10C-25 -6 -5 -15 0 -6C6 -15 23 -6 0 10',color,cream);break;
    case 'lantern':
      path('M-1 5V13M2 6V12',null,gold,2);path('M0 -10C-14 -10 -13 7 0 7S14 -10 0 -10',color);
      path('M0 -9C-6 -8 -6 6 0 6S6 -9 0 -9M-4 -10H4M-4 7H4',null,gold,1.6);break;
    case 'knot':path('M-5 13L0 6L5 13',null,red,3);path('M0 -12L10 -2L0 8L-10 -2Z',color,gold,2);path('M0 -6L4 -2L0 2L-4 -2Z',gold);break;
    case 'rabbit':path('M-6 -2C-16 -16 -5 -20 -2 -3H2C3 -21 15 -15 6 -2C17 12 -17 12 -6 -2',color);dot(-3,2,1,'#704755');dot(3,2,1,'#704755');break;
    case 'moon':path('M5 -11A12 12 0 1 0 12 5Q-4 7 5 -11',color,cream);break;
    case 'rice':path('M-10 4L-1 -11Q1 -13 3 -10L11 6Q11 11 6 11H-7Q-13 10 -10 4',color);path('M-7 -1L9 7M-10 6L7 -1',null,gold,2);break;
    case 'pinwheel':for(let i=0;i<4;i++){path('M0 0L-4 -11L5 -8Z',i%2?gold:color);c.rotate(Math.PI/2)}dot(0,0,2.5,cream);break;
    case 'kite':path('M0 9Q6 17 0 21T3 29',null,cream);path('M0 -12L10 -4L0 11L-10 -4Z',color);path('M0 -12V11L-10 -4Z',gold);break;
    case 'ribbon':path('M0 -3Q-15 -16 -11 7L0 3Q16 15 11 -8Z',color);dot(0,0,4,gold);break;
    case 'pumpkin':path('M0 -4L2 -11',null,'#648a50',3);path('M0 -7C-16 -12 -14 12 0 9C14 12 16 -12 0 -7',color);path('M-7 1L-5 -3L-2 1ZM2 1L5 -3L7 1ZM-5 4Q0 10 5 4','#592c41');break;
    case 'hat':path('M-13 6L-8 4L-2 -10L8 -14L4 -9L9 4L14 7Q0 12 -13 6',color);path('M-7 2H7',null,gold,3);break;
    case 'cap':path('M-10 5Q-6 -16 8 -9L14 -3L7 -4L10 6Z',color);path('M-10 6Q0 3 10 6',null,cream,5);dot(14,-3,3.6,cream);break;
    case 'bat':path('M0 0Q-6 -8 -13 -6Q-8 -3 -9 2Q-4 0 0 7Q4 0 9 2Q8 -3 13 -6Q6 -8 0 0','#353352');break;
    case 'balloon':path('M0 6Q-3 11 1 17',null,cream);path('M0 7C-18 -10 3 -17 7 -7Q9 0 0 7',color);dot(-3,-5,2,cream);break;
  }
  c.restore();
}

// 两个角色共用坐标系。落点取坐骨而非透明图边缘：黑猫尾尖与绿猫脚掌不参与平移。
const shoreBones = [
  {x:0,y:7,w:154,h:184.8,cx:65,cy:59,neck:87,hip:143,pin:[41,45]},
  {x:102,y:25,w:124,h:124*260/229,cx:168,cy:83,neck:109,hip:143,pin:[195,76]}
];
const shoreEase=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
function shorePose(i,season,time,elapsed,windy){
  const phase=time*1.65+i*1.9, direction=i?-1:1;
  const sway=Math.sin(phase), perk=Math.max(0,Math.sin(.95*time-i*.48))**6;
  const bend=season==='autumn'||windy?Math.sin(time*2.1-i*.5)*1.6:0;
  const peek=season==='spring'?perk:0, doze=season==='summer'?perk:0;
  const breathe=season==='winter'?1.6:1;
  const idle={dx:bend+sway*.7+direction*peek*2,dy:sway*breathe-peek*2.8+doze*2.4,angle:(sway+bend-direction*peek*4+direction*doze*3)*.01745};
  if(elapsed<0 || elapsed>=2.8) return idle;
  // 黑猫先低头，绿猫再抬头迎上。贴合中两次重心交换，离开时肩膀慢半拍复位。
  const u=elapsed-i*.095;
  const pulse=(a,b,c,d)=>shoreEase((u-a)/(b-a))*(1-shoreEase((u-c)/(d-c)));
  const ready=pulse(0,.23,.24,.57), lean=pulse(.22,1.02,1.96,2.65);
  const rub=pulse(.94,1.22,1.23,1.52)+.73*pulse(1.51,1.79,1.80,2.11);
  const lag=pulse(.14,.63,2.2,2.67);
  return {
    dx:idle.dx*(1-lean)+direction*((i?10.5:14.5)*lean-1.45*ready+.85*rub),
    dy:idle.dy*(1-lean)+ready*1.9+(i?-4:6)*lean+direction*(rub*3.25-1.1*lag),
    angle:idle.angle*(1-lean)+direction*(lean*(i?.118:.15)+rub*.047-ready*.046),
    lag:direction*lag*1.2
  };
}
function shoreSkin(c,texture,b,pose){
  const {dx,dy,angle,lag=0}=pose;
  // 头骨刚性旋转，颈到骨盆按平滑权重蒙皮。每段共享相邻端点，肩部不会断开。
  const sin=Math.sin(angle),cos=Math.cos(angle);
  function joint(y){
    const f=(y-b.neck)/(b.hip-b.neck), weight=1-shoreEase(f);
    return {x:b.cx+weight*(dx-sin*(y-b.cy))+lag*weight*(1-weight)*4,
      y:y+weight*(dy+(cos-1)*(y-b.cy)), tilt:sin*weight, scale:1+weight*(cos-1)};
  }
  let y=b.y, a=joint(y);
  const step=(b.hip-b.neck)/22;
  function strip(end){
    const z=joint(end), height=end-y;
    const scale=(a.scale+z.scale)*.5, tilt=(a.tilt+z.tilt)*.5;
    c.save();c.transform(scale,tilt,(z.x-a.x)/height,(z.y-a.y)/height,a.x,a.y);
    const extra=Math.min(.65+Math.abs(z.tilt-a.tilt)*b.w*.27,b.y+b.h-end);
    c.drawImage(texture,0,(y-b.y)/b.h*texture.height,texture.width,(height+extra)/b.h*texture.height,b.x-b.cx,0,b.w,height+extra);
    c.restore();a=z;y=end;
  }
  strip(b.neck);
  for(let j=1;j<=22;j++)strip(b.neck+step*j);
  strip(b.y+b.h);
}
// 使用本地矢量图案，头饰跟随猫咪的头骨，道具固定在岸边。
function shoreIllustration(c,kind,x,y,size,col,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(size/60,size/60);c.lineJoin='round';c.lineCap='round';
  const ink='#40284b',cream='#fff4d8',gold='#ffcc62',red='#df3843',mint='#43a883';
  function path(d,fill,stroke=ink,width=1.5){
    if(!shorePaths.has(d))shorePaths.set(d,new Path2D(d));const p=shorePaths.get(d);
    if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  function oval(x,y,a,b,fill,stroke=null,rot=0){c.beginPath();c.ellipse(x,y,a,b,rot,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}}
  function grad(a,b){const g=c.createLinearGradient(-10,-24,9,24);g.addColorStop(0,a);g.addColorStop(1,b);return g}
  const charm=(type,x,y,w,color,rot=0)=>shoreCharm(c,type,x,y,w,color,rot);
  const item=(type,x,y,w,color,rot=0)=>shoreIllustration(c,type,x,y,w,color,rot);
  function both(draw){for(const side of [-1,1]){c.save();c.scale(side,1);draw();c.restore()}}
  switch(kind){
    case 'party':
      path('M-21 9L0 -34L21 9Q2 23 -21 9',grad(cream,col));
      path('M-15 -3L9 -16L13 -8L-19 6ZM-7 -19L3 -26L6 -21L-11 -12Z','#e45c79',null);
      path('M-21 9Q0 20 21 9',null,cream,5);charm('star',0,-34,16,gold);charm('star',6,3,10,cream);break;
    case 'witch':
      path('M-22 6Q-12 -19 -3 -29Q2 -36 23 -25L10 -22L17 5Z',grad('#815499','#251845'));
      path('M-19 -1Q-4 4 15 -6L18 3Q-6 13 -22 7Z','#ff8e26');
      path('M-32 3Q-11 13 30 0Q35 14 9 16Q-28 21 -32 3',grad('#9a74b9','#38204f'));
      charm('moon',-4,-13,12,gold);charm('star',9,4,13,gold);break;
    case 'pumpkin':case 'bucket':
      if(kind==='bucket'){path('M-22 0C-26 -41 24 -41 22 0',null,ink,4);item('candy',-9,-12,25,'#a778ed',.55);item('candy',9,-14,23,gold,-.4)}
      else path('M-3 -12Q-7 -26 5 -25L8 -20L3 -13',mint);
      for(const i of [-1,1,0])oval(i*11,4,15,19,grad('#ffda56',i?'#dc490e':'#ff8616'),'#a6441c');
      path('M-18 4L-12 -5L-5 4ZM5 4L12 -5L18 4ZM-17 8L-9 11L-7 8L-3 12L5 12L7 9L9 11L17 7Q5 25 -17 8',kind==='bucket'?'#ffef87':ink,'#632642',2);
      if(kind==='pumpkin'){charm('leaf',10,-18,21,mint,.4);path('M-25 15Q0 26 25 15',null,'#723faa',4)}break;
    case 'wrapper':case 'candy':
      both(()=>path('M7 0L27 -14L24 -4L30 2L24 5L26 13Z',col,'#693457',2));
      if(kind==='wrapper'){path('M-13 0L-6 -6L1 -2L10 -7L13 4L3 8L-7 3Z',cream);path('M-23 -6L-13 1M14 2L23 7',null,cream,2)}
      else{oval(0,0,15,14,col,ink);path('M-8 -9Q-12 4 0 12M1 -12Q-2 2 9 9',null,cream,5)}break;
    case 'santa':
      path('M-23 7Q-13 -37 12 -23Q22 -19 28 -5L14 -11L21 9Z',grad('#ff7660','#bb1639'));
      path('M-21 9Q0 3 20 9',null,cream,11);oval(28,-4,7,7,cream);charm('holly',-11,5,19,mint);break;
    case 'deer':
      both(()=>{path('M11 7Q23 -7 16 -26M18 -10Q28 -13 27 -21M18 -15L10 -21',null,'#713b2b',6);path('M11 7Q23 -7 16 -26M18 -10Q28 -13 27 -21M18 -15L10 -21',null,'#efb570',3)});
      path('M-23 11Q0 -2 23 11',null,red,6);charm('holly',0,4,22,mint);break;
    case 'rabbit':
      both(()=>{oval(10,-10,8,21,cream,ink,.27);oval(10,-10,4,15,'#ffabaf',null,.27)});
      path('M-22 11Q0 1 22 11',null,col,6);charm('flower',12,5,20,col);break;
    case 'lion':
      both(()=>oval(20,-10,9,10,col,cream));oval(0,-1,25,18,col,ink);
      both(()=>{oval(12,-4,10,10,cream,ink);oval(12,-3,6,6,ink);oval(10,-5,2,2,cream)});
      path('M-23 11Q-14 6 0 10Q14 6 23 11',null,cream,6);oval(0,6,6,4,red,ink);charm('flower',0,-18,18,gold);break;
    case 'rose':case 'blossom':case 'bamboo':
      both(()=>charm('leaf',14,-4,27,mint,.19));charm(kind==='bamboo'?'rice':'flower',0,0,35,col);charm('flower',17,7,17,cream);
      path('M9 11Q8 19 16 25M17 10Q22 16 23 21',null,gold,2);oval(16,25,3,3,cream);break;
    case 'bow':
      path('M-5 2L-18 22L-7 19L-2 24L1 6L11 25L14 18L23 19L8 0',col);
      both(()=>{path('M0 -3Q32 -31 24 6Q23 17 0 4',grad(cream,col));path('M5 0L17 -5',null,col,3)});charm('heart',0,1,19,gold);break;
    case 'top':path('M-18 -25H18L15 6H-15Z',grad('#624579','#1d1e42'));path('M-15 -2H15',null,gold,6);oval(0,7,25,6,ink,gold);charm('star',9,-4,13,cream);break;
    case 'crown':path('M-21 11L-27 -16L-12 -6L0 -25L12 -6L27 -16L21 11Q0 17 -21 11',grad(cream,gold));charm('heart',0,0,17,red);both(()=>oval(25,-16,4,4,cream));break;
    case 'fish':path('M-14 0L-29 -14L-27 13Z',col);oval(3,0,21,13,grad(cream,col),ink);oval(15,-3,3,3,ink);path('M5 -10Q-3 0 5 10',null,col,3);break;
    case 'paw':oval(0,7,17,13,col,cream);for(let i=0;i<4;i++)oval(-20+13*i,-8-(i%3?8:0),6,8,col,cream);break;
    case 'egg':oval(0,0,17,24,grad(cream,col),ink);path('M-15 -5L-8 2L0 -6L8 2L16 -6M-13 10H13',null,cream,4);charm('flower',0,-12,10,col);break;
    case 'eggs':item('egg',-13,-3,37,'#879eee',-.4);item('egg',9,-4,39,col,.25);path('M-26 1H26L18 20H-18Z',gold);charm('ribbon',0,8,28,col);break;
    case 'gift':path('M-21 -13H21V21H-21Z',grad(col,red));path('M-24 -16H24V-6H-24Z',col);path('M0 -13V21',null,gold,7);charm('ribbon',0,-16,33,gold);break;
    case 'cake':
      oval(0,22,29,6,cream,ink);path('M-23 -4V18Q0 28 23 18V-4Z',grad(cream,col));
      path('M-23 -4Q0 -12 23 -4V5Q17 14 12 5Q7 1 3 9Q-1 15 -5 6Q-10 0 -15 7Q-20 12 -23 5Z',cream);
      for(let i=-1;i<=1;i++){const x=i*12;oval(x,-5,4,4,red);if(!i){path('M0 -7V-21',null,'#64b3cf',5);oval(0,-25,3,6,gold)}}break;
    case 'tree':path('M0 -29L19 -4H12L25 10H17L31 23H-31L-17 10H-25L-12 -4H-19Z',grad('#26977b','#105142'));path('M-12 -9Q2 -1 14 -6M-19 4Q0 14 19 3',null,gold,2);charm('star',0,-29,16,gold);for(let i=0;i<7;i++)oval((i%2?-1:1)*(i+5),i*5-12,2.5,2.5,i%2?red:cream);break;
    case 'letter':path('M-25 -14H25V18H-25Z',cream);path('M-25 -14L0 7L25 -14',null,'#d68c8b');charm('heart',0,5,22,col);break;
    case 'yarn':oval(0,1,21,21,col,ink);path('M-20 -4Q-5 -16 16 -11M-21 2Q-5 -10 20 -6M-14 16Q-9 2 16 -6M-8 19Q0 1 21 0M-1 20Q11 5 21 6Q23 23 35 18',null,cream,2.5);break;
    case 'drum':path('M-24 -14H24V17Q0 27 -24 17Z',red);oval(0,-14,24,7,cream,ink);charm('knot',0,4,21,gold);both(()=>path('M6 -13L23 -26',null,gold,4));break;
    case 'mooncake':oval(0,8,25,15,'#b05d27',ink);oval(0,2,25,15,gold,ink);charm('flower',0,0,28,'#c87f28');break;
    case 'flags':both(()=>{path('M0 23L13 -23',null,gold,3);path('M13 -23L30 -16L25 0L9 -7Z',red);charm('star',17,-14,8,gold)});break;
    default:charm(kind,0,0,51,col);
  }
  c.restore();
}
function shoreProps(c,scene,t,elapsed,alpha,front){
  const f=shoreFestivals[scene.holiday];if(!alpha||!f)return;
  c.save();c.globalAlpha=alpha;
  const {prop,colors,drop}=f;
  const p=Math.min(1,Math.max(0,(elapsed-.35)/2.24)),wave=Math.sin(Math.PI*p);
  const item=(kind,x,y,w,hue=colors[0],angle=0)=>shoreIllustration(c,kind,x,y,w,hue,angle);
  if(!front){
    for(const x of [-10,241]){c.fillStyle='#1f203d54';c.beginPath();c.ellipse(x,162,36,6,0,0,Math.PI*2);c.fill()}
    if(prop==='tree'){item('tree',235,115,108);item('gift',-6,144,50,'#f45942')}
    else if(prop==='bucket'){item('pumpkin',247,140,57);item('pumpkin',267,151,32,'#d1692f',.19)}
    else if(prop==='cake'){item('gift',247,138,59,colors[1]);item('gift',221,150,33,colors[0],-.15)}
    else if(prop==='yarn'){item('fish',248,151,49,colors[1],-.26)}
    else {item(prop==='rice'?'bamboo':drop,244,137+Math.sin(t*2)*4,50,colors[1],.27);item(drop,260,155,23,colors[0],-.24)}
  }else{
    if(prop==='bucket'){
      for(let i=0;i<9;i++)item(i%4?'wrapper':'candy',[-39,-15,5,26,44,193,218,246,265][i],167+Math.sin(i*5)*7,16+(i%3)*3,['#ff8e32','#b39aff','#f6c8ee','#77d9cf'][i%4],i*1.7);
    }
    if(prop==='cake'){item('cake',-9,137,66+wave*4);item('gift',13,155,33,colors[1],.14)}
    else if(prop==='yarn')item(prop,-12+wave*197,151+wave*17,48,colors[0],p*12);
    else if(prop==='tree'){item('gift',16,152,36,colors[1],.12);item('gift',244,145,42,'#f45942')}
    else item(prop,-9,136-wave*5,prop==='bucket'?72:62,colors[0],Math.sin(p*Math.PI*4)*wave*.23);
    if(p>0&&p<1){
      for(let i=0;i<7;i++){
        const a=Math.min(1,Math.max(0,(p-i*.048)/.7)),arc=Math.sin(a*Math.PI);
        const from=i%2&&prop!=='bucket'?245:-10;
        const x=from+(118+(i-3)*24-from)*a;
        const y=124-arc*(104+i%3*21)+a*25;
        c.globalAlpha=alpha*arc;item(drop,x,y,(drop==='candy'?26:20)*(.55+.45*arc),[colors[0],colors[1],'#ffdc87'][i%3],a*5+i);
      }
    }
  }
  c.restore();
  
}

// 一组共享的远景笔刷，在原有画布里绘制，不另开动画定时器。
function shoreBrush(c){
  function paint(d,fill,stroke,width=1){
    let p=shorePaths.get(d);
    if(!p){p=new Path2D(d);shorePaths.set(d,p)}
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function dot(x,y,r,col){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()}
  function mist(x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  function glowStar(x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    paint('M0 -1Q.09 -.1 .76 0Q.1 .09 0 1Q-.09 .1 -.76 0Q-.1 -.1 0 -1',col);c.restore();
  }
  return {paint,dot,mist,glowStar};
}

// 圣诞老人的雪橇朝右飞行。缰绳的端点跟着两只鹿的胸口走。
function shoreSleigh(c,t,night){
  const {paint,dot,mist,glowStar}=shoreBrush(c);
  const ink='#2b233b',gold='#ffd180',snow='#fff6de',red='#c03340';
  c.lineJoin=c.lineCap='round';
  const bob=i=>Math.sin(t*4.3-i*.93)*2.5;
  let px=-27,py=2;
  for(let i=0;i<2;i++){
    const x=8+i*55,y=bob(i)-i*5;
    c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+25,py+12,x+10,y-2);
    c.strokeStyle=gold;c.lineWidth=1.25;c.stroke();px=x+10;py=y-2;
    c.save();c.translate(x,y);c.rotate(-.08+Math.cos(t*4.3-i*.93)*.05);
    // 前后腿在腾空与收腿时反向摆动。
    for(const side of [-1,1])for(const depth of [1,0]){
      c.save();c.translate(side*9,2);c.scale(side,1);
      c.rotate(-.59+.52*Math.sin(t*4.3-i*.93+depth*1.8));
      paint('M0 0L2 8L10 12L12 15',null,depth?ink:'#64373b',2.8);c.restore();
    }
    paint('M-12 -3Q-19 -10 -20 -6Q-20 -1 -12 1',snow,ink,1);
    paint('M-14 -3Q-10 -8 4 -5L12 -17L17 -13Q15 -2 11 4Q3 9 -11 5Q-17 4 -14 -3Z','#995237',ink,1.4);
    paint('M5 3Q13 -1 13 -11L16 -10Q14 6 5 5',snow);
    paint('M14 -15Q6 -22 7 -30M9 -22L3 -23L0 -27M8 -26L12 -31M15 -17L17 -26L15 -30M17 -25L22 -29',null,night?'#ffda91':'#522b36',1.9);
    paint('M12 -14Q4 -13 5 -19L11 -18Q15 -23 20 -17L25 -14Q26 -9 18 -10L13 -10','#b86b44',ink,1.35);
    dot(18,-15,1.25,ink);dot(24,-13,2,ink);
    if(i===1){mist(25,-13,11,'#ff6e36cf');dot(25,-13,2.7,'#ff483b');dot(25.5,-14,.95,snow)}
    paint('M8 -9L15 -5',null,red,3.4);dot(14,-4,2,gold);c.restore();
  }
  c.save();c.translate(-59,0);c.rotate(-.065);
  // 礼物袋、圣诞帽、白胡子和挥手的袖口。
  paint('M-27 3Q-40 -11 -24 -21L-30 -28L-14 -26L-19 -21Q-3 -16 -5 5Z','#8f3037',ink,1.7);
  paint('M-26 -21L-17 -20',null,gold,2.5);
  paint('M-14 5Q-14 -16 0 -16Q15 -14 11 6Z',red,ink,1.6);
  c.save();c.translate(7,-9);c.rotate(.28+.42*Math.sin(t*4));
  paint('M0 0Q7 2 12 -10',null,red,7);dot(13,-13,4,'#173c41');paint('M8 -10L15 -7',null,snow,4);c.restore();
  dot(1,-20,9,ink);dot(1,-20,8,'#ffba85');dot(5,-20,1.1,ink);dot(9,-18,2.4,'#fa9671');
  paint('M-7 -21Q-4 -15 4 -17L10 -15Q12 -6 4 -4Q-7 -6 -7 -21',snow);
  paint('M-10 -24Q-8 -39 -22 -30Q-2 -46 8 -25Z',red,ink,1.3);
  paint('M-9 -23Q-3 -27 8 -24',null,snow,4.8);dot(-22,-30,3.6,snow);
  paint('M-21 10L-18 18M18 10L15 18M-38 18H25Q43 17 35 10Q32 8 31 12',null,gold,2.5);
  paint('M-37 -7Q-23 -9 -17 1Q8 6 27 -5L32 -6Q29 10 18 12H-18Q-30 10 -37 -7Z','#a52139',ink,1.8);
  paint('M-36 -7Q-23 -9 -17 1Q8 6 30 -6M-22 9Q3 16 25 8',null,gold,2);
  glowStar(1,7,5,snow);mist(29,-5,13,'#ffd77caa');dot(29,-5,2.6,snow);c.restore();
}

function shorePassage(c,w,h,t,scene,sky){
  const {paint,dot,mist,glowStar}=shoreBrush(c),small=w<=h;
  const santa=sky==='snow',witch=sky==='bat',moon=sky==='moon';
  const duration=small?10:13,phase=(t+2.4)%(duration+14),p=phase/duration;
  if(p>1)return;
  const size=Math.min(w/(small?525:960),h/610,1.8);
  const x=-112*size+(w+224*size)*p;
  const y=h*(small?.212:.208)+size*(Math.sin(p*Math.PI*2+.55)*10+3*Math.sin(t*1.5));
  c.save();c.translate(x,y);c.scale(size,size);c.rotate(-.03+.065*Math.cos(p*Math.PI*2));
  const light=scene.night?'#ffebaf':'#fff9dd',base=c.globalAlpha;
  const tail=santa?94:witch?46:24;
  for(let j=0;j<38;j++){
    const k=(j*.619+t*.65)%1,dx=-tail-172*k,dy=10+Math.sin(k*5)*9+Math.cos(j*13)*k*23;
    c.globalAlpha=base*(1-k)**1.4;
    if(j%6===0){mist(dx,dy,10,'#ffcd7790');glowStar(dx,dy,4+Math.sin(t*4+j)*2,light)}
    else dot(dx,dy,1+j%3*.35,light);
  }
  c.globalAlpha=base;
  if(santa)shoreSleigh(c,t,scene.night);
  else if(witch){
    // 戴巫师帽的小黑猫骑着扫帚掠过月亮。
    const ink='#251932';
    paint('M-26 10L-52 4L-46 12L-53 19L-25 16Z','#c28443',ink,1.5);
    paint('M-38 13L45 5',null,'#744637',4);paint('M-30 9L-29 17',null,'#f3bb66',3);
    paint('M-5 8Q-25 5 -23 -4Q-25 -15 -36 -7',null,ink,5);
    paint('M-13 10Q-12 -7 -5 -8L-9 -20L3 -16L15 -22L14 -9Q23 6 10 9Z',ink);
    shoreIllustration(c,'witch',0,-22,41,'#9763d8',-.14);
    dot(5,-9,2,'#ffbd4f');dot(13,-10,1.7,'#ffbd4f');mist(44,6,13,'#ff9e37a0');glowStar(44,6,5,light);
  }else if(moon){
    const hop=Math.abs(Math.sin(t*2.4));c.translate(0,-hop*19);
    mist(0,0,41,'#ffdfa361');paint('M-20 3Q-17 -12 -2 -7L9 0L14 6H-18Z','#fff7db');
    dot(-19,0,5,'#fff7db');shoreCharm(c,'rabbit',8,-7,24,'#fff7db',-.39);
    shoreCharm(c,'flower',-2,-5,10,'#ffbf55');
  }
  c.restore();
}

function shoreDecor(c,w,h,t,scene,f){
  const {colors,sky,prop}=f,small=w<=h,u=Math.min(w,h),base=c.globalAlpha;
  const halloween=sky==='bat',xmas=sky==='snow',party=sky==='balloon';
  const spring=['eve','spring','lantern'].includes(scene.holiday);
  const {mist,dot,glowStar,paint}=shoreBrush(c);
  // 只染天空，保留海、积雪和塔身本来的颜色。
  const tint=c.createLinearGradient(0,0,0,h*.65);
  const hue=halloween?'#612470':xmas?'#102f60':spring?'#912b42':sky==='moon'?'#382d72':'#463c80';
  tint.addColorStop(0,hue+(scene.starry?'10':scene.night?'87':'3a'));tint.addColorStop(1,hue+'00');
  c.fillStyle=tint;c.fillRect(0,0,w,h*.65);
  if(xmas){
    // 柔光像薄雾一样靠近地平线，避免照白文字。
    const haze=c.createLinearGradient(0,h*.15,0,h*.65);
    haze.addColorStop(0,'#7edeee00');haze.addColorStop(.66,'#67d3dd2c');haze.addColorStop(1,'#c4e6fb00');
    c.fillStyle=haze;c.fillRect(0,h*.15,w,h*.5);
    mist(w*.79,h*.6,u*.21,'#ffbc6c42');
    for(let j=0;j<(small?68:135);j++){
      const depth=(j*.387)%1,rate=.022+depth*.046;
      const x=((j*.618+t*rate*(scene.windy?.74:.19))%1)*w+Math.sin(t*.63+j)*9;
      const y=((j*.791+t*rate)%1)*h;
      c.globalAlpha=base*(.25+depth*.62)*Math.min(1,y/25,(h-y)/25);
      if(j%19===0)shoreCharm(c,'snow',x,y,7+depth*5,'#fff9eb',t*.36+j);
      else dot(x,y,.5+depth*depth*1.85,'#f6fcff');
    }
    c.globalAlpha=base;
  }
  // 屏幕两侧的松枝、灯笼和南瓜都挂在近处，不跨过导航与标题。
  if(xmas||halloween||spring||party||sky==='fireworks')for(const edge of [0,1]){
    c.save();if(edge){c.translate(w,0);c.scale(-1,1)}
    const span=Math.min(w*(small?.24:.21),h*.43),lift=Math.min(h*.173,span*.83);
    const yAt=k=>lift*(1-k*k)-10;
    c.beginPath();c.moveTo(0,yAt(0));c.quadraticCurveTo(span*.5,yAt(0),span,-10);
    c.lineWidth=xmas?6:1.3;c.strokeStyle=xmas?'#143c42':'#50334fac';c.stroke();
    if(xmas)for(let j=0;j<32;j++){
      const k=j/32;c.save();c.translate(k*span,yAt(k));c.rotate(-Math.atan(2*lift*k/span)+Math.sin(j)*.18);c.scale(small?.65:1,small?.65:1);
      paint('M5 -1L-13 -14L-10 -7L-21 -10L-15 -3L-29 0L-14 4L-22 11L-11 8L-15 16L6 1',j%2?'#175150':'#236563');
      paint('M-20 -1L4 0L-12 9M-9 -7L1 0',null,'#79bda28a',1.2);c.restore();
    }
    for(let j=0;j<15;j++){
      const k=(j+.5)/15,x=span*k,y=yAt(k)+3,col=xmas?'#ffce79':j%3?colors[j%2]:'#ffe191';
      const r=2.25+.52*Math.sin(t*1.6+j);mist(x,y,4.5*r,col+'d4');dot(x,y,r,'#fff4ca');
      if((j===1||j===5&&!small||j===9&&!small)&&y>15){
        const size=Math.min(34,u*.049),len=size*(.65+.19*Math.sin(j*2));
        c.save();c.translate(x,y);c.rotate(.065*Math.sin(t+j));
        c.beginPath();c.moveTo(0,0);c.lineTo(0,len);c.strokeStyle='#e8bd75';c.lineWidth=1;c.stroke();
        mist(0,len,size*.84,col+'8f');
        if(xmas){
          const ball=j===5?'#e4ac51':'#b6323e';
          dot(0,len,size*.33,'#ffdc8a');dot(0,len,size*.30,ball);dot(-size*.12,len-size*.14,size*.057,'#fffad7');
          glowStar(0,len,size*.17,'#ffdfa4');
        }else shoreIllustration(c,halloween?'pumpkin':spring?'lantern':'star',0,len+size*.15,size,colors[0]);
        c.restore();
      }
    }
    c.restore();
  }
  // 港湾灯火和碎金色倒影。
  for(let j=0;j<28;j++){
    const k=j/28,x=w*(small?.43+.58*k:.59+.42*k),y=h*(small?.72-.11*k:.68-.09*k)+Math.sin(j*.5)*3;
    const col=j%3||xmas?'#ffdc86':colors[0];mist(x,y,6+3*Math.sin(j+t*2),col+'a9');
    dot(x,y,1.12,'#fff4c8');
    if(!small&&j%5===1){c.globalAlpha=base*.32;c.fillStyle=col;for(let z=0;z<5;z++)c.fillRect((j/63)*w+7*Math.sin(t*2+z+j),h*(.639+.013*Math.sin(j))+z*4,3+z,1);c.globalAlpha=base}
  }
  if(halloween){
    c.save();c.strokeStyle='#fff5f27f';c.lineWidth=.8;c.translate(w,h*.30);c.scale(-1,1);
    for(let i=0;i<=6;i++){const a=i*Math.PI/12;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*u*.137,-Math.sin(a)*u*.137);c.stroke()}
    for(let i=1;i<=5;i++){c.beginPath();c.arc(0,0,u*.024*i,-Math.PI/2,0);c.stroke()}c.restore();
  }
  if(!xmas)for(let j=0;j<24;j++){
    const x=w*((j*.618+t*.008)%1),y=h*((j*.379+t*.017)%1);
    c.globalAlpha=base*(.25+.55*Math.sin(t*1.3+j)**2);
    if(halloween||spring){mist(x,y,7,'#ffac5470');dot(x,y,1.35,'#ffd689')}
    else glowStar(x,y,2+j%4,'#fff4d4');
  }
  c.globalAlpha=base;
}

// 生日流星与猫咪日星座，不依赖额外图片或请求。
function shoreStarlight(c,w,h,t,sky,colors){
  const {dot,mist,glowStar}=shoreBrush(c),base=c.globalAlpha;
  if(sky==='paw'){
    const points=[[-39,3],[-36,-26],[-16,-13],[13,-15],[33,-31],[37,1],[25,18],[0,25],[-23,19],[-39,3]];
    const phase=t%17,progress=Math.min(1,phase/3.5),r=Math.min(w/670,h/600);
    c.save();c.translate(w*.57,h*.205);c.scale(r,r);c.globalAlpha*=shoreEase((13-phase)/3);
    c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++){
      const f=Math.min(1,Math.max(0,progress*9-i+1)),[x,y]=points[i-1];
      c.lineTo(x+(points[i][0]-x)*f,y+(points[i][1]-y)*f);
    }
    c.strokeStyle='#fff2cbbf';c.lineWidth=1.25;c.stroke();
    points.slice(0,Math.floor(progress*9)+1).forEach(([x,y],i)=>{mist(x,y,10,'#ffc77696');glowStar(x,y,4+Math.sin(t*3+i),'#fffadb')});
    if(progress===1){dot(-13,2,2,'#ffedbb');dot(12,1,2,'#ffedbb');dot(0,7,1.5,'#ffedbb')}
    c.restore();return;
  }
  for(let i=0;i<3;i++){
    const k=(t+15-i*1.21)%15/2.8;if(k>1)continue;
    const x=w*(.99-k*.60-i*.12),y=h*(.082+k*.19+i*.021);
    c.globalAlpha=base*Math.sin(k*Math.PI);const color=colors[i%2];
    const streak=c.createLinearGradient(x,y,x+w*.145,y-h*.046);
    streak.addColorStop(0,color);streak.addColorStop(1,color+'00');
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w*.145,y-h*.046);c.strokeStyle=streak;c.lineWidth=1.8;c.stroke();
    mist(x,y,15,color+'bb');glowStar(x,y,7,'#ffffdc');
  }
  c.globalAlpha=base;
}

function shoreCats(c,textures,config,t,elapsed,previous,blend){
  c.clearRect(-54,-55,348,250);
  shoreProps(c,previous,t,elapsed,1-blend,false);shoreProps(c,config,t,elapsed,blend,false);
  for(const [i,b] of shoreBones.entries()){
    const x=b.cx, y=160;
    c.save();c.translate(x,y);c.scale(1,.17);
    const shadow=c.createRadialGradient(0,0,0,0,0,51);
    shadow.addColorStop(0,'#12203795');shadow.addColorStop(1,'#17283f00');c.fillStyle=shadow;c.fillRect(-52,-52,104,104);c.restore();
    const pose=shorePose(i,config.season,t,elapsed,config.windy);
    const oldPose=shorePose(i,previous.season,t,elapsed,previous.windy);
    for(const key of ['dx','dy','angle'])pose[key]=oldPose[key]+(pose[key]-oldPose[key])*blend;
    // 两只猫轮流回应道具，接触时仍以原来的头部关节为准。
    const festival=shoreFestivals[config.holiday];
    if(festival && elapsed>=0){
      const {prop}=festival,leader=config.holiday==='greenDay'?1:0;
      const reaction=(mid,width)=>Math.exp(-(((elapsed-mid)/width)**2));
      const follow=reaction(.34+i*.15,.18)+reaction(2.26+i*.15,.18);
      const bounce=reaction(1.31+(i===leader?0:.24),.18);
      if(prop==='cake'){pose.dy+=bounce*(leader===i?5:-4);pose.angle+=follow*(i?.16:-.16)}
      else if(prop==='bucket'||prop==='yarn'){
        pose.angle+=follow*(i?.14:-.14);pose.dy+=follow*(prop==='bucket'?-6:5)-bounce*3;
        pose.dx+=follow*(i?2:-2);
      }else if(['letter','mooncake','lantern'].includes(prop)){
        pose.dy+=3*bounce;pose.angle+=follow*(i?-.11:.11);
      }else{pose.dy-=follow*5;pose.angle+=bounce*(i?-.08:.08)}
    }
    shoreSkin(c,textures[i],b,pose);
    c.save();c.translate(x+pose.dx,b.cy+pose.dy);c.rotate(pose.angle);c.translate(-x,-b.cy);
    function outfit(scene,opacity){
      if(!opacity)return;
      c.save();c.globalAlpha=opacity;
      const festival=shoreFestivals[scene.holiday], style=festival||shoreSeasons[scene.season];
      const kind=style.pair[i];
      if(festival){
        const pin=['rose','blossom','bamboo','bow','moon','fish'].includes(kind);
        const x=pin?b.pin[0]:(i?174:60), y=pin?b.pin[1]:(i?49:32);
        const tilt=(i?.16:-.16)+Math.sin(t*2.3+i)*.039;
        shoreIllustration(c,kind,x,y,pin?36:kind==='party'?63:55,style.colors[i],tilt);
      }else shoreCharm(c,kind,b.pin[0],b.pin[1],15,style.colors[i],(i?.28:-.28)+Math.sin(t*2.3+i)*.09);
      if(scene.season==='winter'){
        const p=(t*.245+i*.43)%1;
        c.globalAlpha*=Math.sin(Math.PI*p)**3*.85;
        c.translate(x+(i?1:-1)*(37+p*18),b.cy+8-24*p);c.scale(1+p,.65+.75*p);
        const fog=c.createRadialGradient(0,0,0,0,0,13);fog.addColorStop(0,'#ffffffcd');fog.addColorStop(1,'#ffffff00');
        c.fillStyle=fog;c.fillRect(-14,-14,28,28);
      }
      c.restore();
    }
    outfit(previous,1-blend);outfit(config,blend);c.restore();
  }
  // 春天追蝶，夏夜萤光，秋叶顺风掠过。与人物同层，不影响页面点击。
  function visitor(season,alpha){
    if(!alpha || season==='winter')return;
    c.save();c.globalAlpha=alpha;
    if(season==='spring'){
      c.translate(117+Math.sin(t*.95)*78,18+9*Math.cos(t*2.4));c.rotate(Math.cos(t*.95)*.5);
      c.scale(.58+.4*Math.sin(t*10),1);shoreCharm(c,'ribbon',0,0,17,'#fff3b2');
    }else if(season==='summer'){
      for(let i=0;i<4;i++){
        const x=30+i*58+14*Math.sin(t+i),y=96+31*Math.cos(t*.8+i*2);
        c.globalAlpha=alpha*(.5+.45*Math.sin(t*2+i));
        const g=c.createRadialGradient(x,y,0,x,y,8);g.addColorStop(0,'#fffda0');g.addColorStop(.25,'#faff7eae');g.addColorStop(1,'#eeff6600');
        c.fillStyle=g;c.fillRect(x-8,y-8,16,16);
      }
    }else if(season==='autumn'){
      const f=t*.14%1;c.globalAlpha=alpha*Math.sin(Math.PI*f);
      shoreCharm(c,'leaf',224-208*f,12+142*f+12*Math.sin(t*2),14,'#ffac41',t*1.6);
    }
    c.restore();
  }
  if(!previous.holiday)visitor(previous.season,1-blend);
  if(!config.holiday)visitor(config.season,blend);
  shoreProps(c,previous,t,elapsed,1-blend,true);shoreProps(c,config,t,elapsed,blend,true);

}
const shoreNuzzle = {
  mounted(button,{value}){
    const canvas=button.querySelector('canvas'),hearts=button.querySelector('.shore-hearts');
    const c=canvas.getContext('2d'), motion=matchMedia('(prefers-reduced-motion: reduce)');
    const events=new AbortController(),options={signal:events.signal};
    const images=Array.from(button.querySelectorAll('img'));
    let config=value,previous=value,changed=-1000,visible=false,frame,timer,start=-5000,last=0,textures;
    canvas.width=696;canvas.height=500;
    Object.assign(canvas.style,{left:'-22.5%',top:'-30.5556%',width:'145%',height:'138.8889%'});
    c.setTransform(2,0,0,2,108,110);
    function tick(now){
      if(!textures||!visible||document.hidden)return;
      const elapsed=(now-start)/1000, moving=config.active&&!motion.matches;
      const touching=elapsed<2.8&&!motion.matches;
      const blend=moving?shoreEase((now-changed)/690):1;
      if(!last||touching||now-last>=40||blend<1){
        shoreCats(c,textures,config,moving?now/1000:0,touching?elapsed:-1,previous,blend);
        button.classList.add('rigged');last=now;
      }
      if(moving||touching)frame=requestAnimationFrame(tick);
    }
    function wake(){cancelAnimationFrame(frame);last=0;tick(performance.now())}
    function clear(){button.classList.remove('nuzzling');hearts.replaceChildren();clearTimeout(timer);start=-5000}
    button.addEventListener('click',()=>{
      if(button.classList.contains('nuzzling'))return;
      start=performance.now();button.classList.add('nuzzling');
      for(const [i,drift] of [-31,-12,13,32].entries()){
        const heart=document.createElement('span');heart.textContent='♥';
        heart.style.setProperty('--drift',`${drift}px`);
        heart.style.setProperty('--delay',`${1010+i*125}ms`);
        heart.style.setProperty('--tilt',`${drift*.38}deg`);hearts.append(heart);
      }
      timer=setTimeout(clear,motion.matches?800:2920);wake();
    },options);
    const intersection=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()});
    intersection.observe(button);
    document.addEventListener('visibilitychange',wake,options);motion.addEventListener('change',wake,options);
    // 复用开场图，矢量猫仅栅格化一次。解码未完成时保留静态图。
    Promise.all(images.map(async img=>{
      try{await img.decode()}catch(error){
        if(!img.complete)await new Promise((resolve,reject)=>{
          img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true});
        });
        if(!img.naturalWidth)throw error;
      }
      const tex=document.createElement('canvas');tex.width=img.naturalWidth;tex.height=img.naturalHeight;
      tex.getContext('2d').drawImage(img,0,0);return tex;
    })).then(result=>{if(!events.signal.aborted){textures=result;wake()}}).catch(()=>{});
    button.updateNuzzle=next=>{previous=config;config=next;changed=performance.now();wake()};
    button.stopNuzzle=()=>{events.abort();intersection.disconnect();cancelAnimationFrame(frame);clear()};
  },
  updated(button,{value,oldValue}){if(value!==oldValue)button.updateNuzzle(value)},
  unmounted(button){button.stopNuzzle()}
};

function shoreFestivalSky(c,w,h,t,scene,opacity){
  const festival=shoreFestivals[scene.holiday];
  if(!festival||!opacity)return;
  const {sky,colors}=festival,small=w<h,unit=Math.min(w,h),pi=Math.PI;
  c.save();c.globalAlpha=opacity;
  shoreDecor(c,w,h,t,scene,festival);
  function glow(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
  }
  const line=(x,y,a,b,color,width)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()};
  if(['snow','moon','bat'].includes(sky))shorePassage(c,w,h,t,scene,sky);
  if(sky==='balloon'||sky==='paw')shoreStarlight(c,w,h,t,sky,colors);
  if(sky==='fireworks'){
    for(let i=0;i<3;i++){
      const age=(t*.255+i*.344)%1, x=w*(.18+i*.325), y=h*(small?.22+i%2*.32:.20+i%2*.05);
      const radius=Math.min(w*.125,h*.118),color=[colors[0],colors[1],'#ffce78'][i];
      if(age<.22){const py=y+(1-age/.22)**2*h*.32;line(x,py,x,py+13,'#ffd387b0',1.4);glow(x,py,5,'#ffffcfff');continue}
      const f=(age-.22)/.78;
      glow(x,y,radius*.75,color+'33');
      for(let j=0;j<48;j++){
        const a=j*2*pi/48,r=radius*(.48+(j*.37%1)*.54),dx=r*Math.cos(a),dy=r*Math.sin(a);
        const tail=Math.max(0,f-.085),s=1-(1-f)**3,s0=1-(1-tail)**3;
        c.globalAlpha=opacity*(1-f*f)*(.64+.36*Math.cos(j+t*13));
        line(x+s0*dx,y+s0*dy+tail*tail*radius*.48,x+s*dx,y+s*dy+f*f*radius*.48,j%3?color:'#fff2b8',1.6-f*.9);
      }
      c.globalAlpha=opacity;
    }
  }else if(sky==='moon'){
    // 夜景已有一轮月，只给云层和海面补金光。
    const x=w*(small?.56:.58);
    glow(x,h*.21,unit*.32,'#ffda803e');
    for(let i=0;i<23;i++){
      const px=x+Math.sin(i*16+t*.6)*unit*.056,py=h*(.632+i*.004);
      line(px,py,px+Math.sin(t+i)*16,py,'#ffdc9490',1.6);
    }
    for(let i=0;i<9;i++)shoreCharm(c,'flower',w*((i*.61+t*.012)%1),h*(.21+Math.sin(i+t*.6)*.081),8,'#ffcc66',i+t);
  }else if(sky==='boat'){
    const x=((t*.026+.07)%.57-.09)*w,y=h*(small?.71:.697)+Math.sin(t*2)*1.8;
    c.save();c.translate(x,y);c.scale(unit/560,unit/560);
    c.fillStyle='#a04934';c.fill(new Path2D('M-48 -9Q0 0 38 -9L43 -19L52 -15L48 -10L44 -11L34 1H-36Z'));
    for(let i=-3;i<=3;i++)line(i*9,-8,i*9+6*Math.sin(t*4),4,'#f5b452',2);
    line(-12,-8,-12,-30,'#7b4d3a',1.6);c.fillStyle='#e45332';c.fill(new Path2D('M-12 -30L-30 -25L-12 -22Z'));c.restore();
  }else if(sky==='bridge'){
    for(let i=0;i<77;i++){
      const f=i/76,x=w*(.28+f*.56),y=h*(.245-.103*Math.sin(pi*f))+(i%5)*1.5;
      glow(x,y,2+Math.sin(t+i),'#ffefd7cc');
      if(i===11||i===65)shoreCharm(c,'star',x,y,16+Math.sin(t*2)*2,colors[i===11?0:1]);
    }
  }else if(sky!=='snow'&&sky!=='paw'){
    const climb=['lantern','balloon','kite','bat'].includes(sky);
    const count=climb?(sky==='balloon'?5:7):9;
    for(let i=0;i<count;i++){
      const f=(i*.377+t*(climb?.023:.04))%1;
      const x=w*(.065+(i*.617%1)*.86)+Math.sin(t*.48+i)*14;
      const y=h*(climb?.61-.53*f:.05+.67*f);
      c.globalAlpha=opacity*Math.sin(f*pi)*.87;
      if(sky==='lantern')glow(x,y,24,'#ffb05168');
      shoreIllustration(c,sky,x,y,(climb?27:14)+i%4*3,colors[i%2],climb?Math.sin(i+t)*.2:t*.6+i);
    }
  }
  c.restore();
}

// 每组依次为塔尖、栏杆两端、塔身正面的装饰。灯光与沿岸使用同一调色盘。
const shoreTowerTrim={
  newyear:['star','star','crown'], eve:['knot','lantern','knot'],
  spring:['knot','lantern','lion'], lantern:['rabbit','lantern','flower'],
  love:['heart','heart','bow'], easter:['flower','egg','rabbit'],
  dragon:['pinwheel','rice','bamboo'], qixi:['moon','star','heart'],
  greenDay:['star','balloon','bow'], cats:['paw','fish','paw'],
  moon:['moon','lantern','rabbit'], nation:['star','star','ribbon'],
  halloween:['bat','pumpkin','bat'], blackDay:['star','balloon','bow'],
  christmas:['star','holly','bow']
};
const towerIcons=new Set(['bow','paw','fish','egg','lion','crown','bamboo','pumpkin']);
function shoreTower(c,w,h,t,scene,opacity){
  const id=scene.holiday, theme=shoreFestivals[id];
  if(!theme || !opacity || !w || !h)return;
  const [finial,pendant,crest]=shoreTowerTrim[id];
  const [a,b]=theme.colors, gold='#ffdf83', white='#fff5ce';
  const party=theme.sky==='balloon', fir=id==='christmas', spooky=id==='halloween';
  const breeze=Math.sin(t*(scene.windy?2.5:1.35))*(scene.windy?.23:.105);
  // 画布的原点是灯室中心。电缆随塔身伸缩，挂件单独校正宽高比。
  const sx=w/124, sy=h/270, unit=Math.sqrt(sx*sy);
  c.save();c.globalAlpha=opacity;c.scale(sx,sy);c.translate(62,75);c.lineCap='round';
  function icon(kind,x,y,size,color,angle=0){
    c.save();c.translate(x,y);c.scale(unit/sx,unit/sy);
    const paint=towerIcons.has(kind)?shoreIllustration:shoreCharm;
    paint(c,kind,0,0,size,color,angle);c.restore();
  }
  function halo(x,y,r,color,intensity){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.save();c.globalAlpha*=intensity*(scene.night?1:.48);c.fillStyle=g;
    c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function cable(x,y,cx,cy,ex,ey,color,width){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(cx,cy,ex,ey);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  const tip=fir||id==='nation'?gold:a;
  halo(0,-46,22,tip,.79);icon(finial,0,-46,spooky?32:20,tip,finial==='pinwheel'?t*1.4:breeze*.55);
  // 三条斜绕的小灯带穿过塔窗之间的空白，近侧弧度更大。
  for(const [row,width,y] of [[0,28,21],[1,22,63],[2,25,103],[3,27,143]]){
    const tilt=row?7:0, arc=row?8:6;
    const cord=fir?'#145346':spooky?'#462858':'#734438';
    cable(-width,y-tilt,0,y+2*arc,width,y+tilt,cord,fir?5:2.1);
    cable(-width,y-tilt-1,0,y+2*arc-1,width,y+tilt-1,fir?'#4d9c72':gold,.8);
    const count=row?7:9;
    for(let j=0;j<count;j++){
      const u=j*2/(count-1)-1,x=u*width,cy=y+tilt*u+arc*(1-u*u);
      const color=[a,gold,b,white][(row+j)%4];
      const pulse=.73+.25*Math.sin(t*2.15-j*.8+row);
      if(fir)icon('leaf',x,cy,8,'#21805e',u*.5+.9);
      if((party||id==='nation'||id==='newyear')&&row===0&&j%2===1){
        c.fillStyle=j%4===1?a:b;c.beginPath();c.moveTo(x-4,cy);c.lineTo(x+4,cy);
        c.lineTo(x+breeze*7,cy+10);c.closePath();c.fill();
      }
      halo(x,cy,9,color,pulse);
      c.fillStyle=color;c.beginPath();c.arc(x,cy,2.15*pulse+.3,0,2*Math.PI);c.fill();
      c.fillStyle=white;c.beginPath();c.arc(x-.3,cy-.4,.95,0,2*Math.PI);c.fill();
    }
  }
  for(const side of [-1,1]){
    const x=side*28, drift=breeze*16+side*2, color=party&&side===1?b:a;
    if(party){
      const bx=side*44+drift, by=-8+side*5+Math.sin(t*1.7+side)*2;
      cable(x,22,bx,16,bx,by+4,white,1);
      icon('balloon',bx,by,22,color,side*.22+breeze);
    }else{
      const px=x+drift,py=46+side*1.5;
      cable(x,21,x,30,px,py-4,gold,1.45);
      halo(px,py,17,color,.78);icon(pendant,px,py,spooky?22:19,color,-breeze);
    }
  }
  halo(0,70,18,b,.57);icon(crest,0,70,spooky?27:21,id==='moon'?white:a,breeze*.4);
  c.restore();
}

const shoreEffects = {
  mounted(canvas, {value,arg}) {
    const tower=arg==='tower';
    const ctx = canvas.getContext('2d');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const events = new AbortController();
    let config = value, visible = false, frame, last = 0, time = 0, w, h;
    let before=value, fade=1, start=0, lastStart=0;
    const colors = {spring:'#ffd1dc',autumn:'#ffcb84'};
    function ellipse(x,y,rx,ry,color){
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      ctx.fill();
    }
    function draw(t) {
      ctx.clearRect(0,0,w,h);
      if(tower){
        const mix=shoreEase(fade);
        if(mix<1) shoreTower(ctx,w,h,t,before,1-mix);
        shoreTower(ctx,w,h,t,config,mix);
        return;
      }
      if (config.starry) {
        shoreFestivalSky(ctx,w,h,t-lastStart,before,1-shoreEase(fade));
        shoreFestivalSky(ctx,w,h,t-start,config,shoreEase(fade));return;
      }
      const portrait = w < h;
      const seaX = portrait ? .24 : .33;
      const seaY = portrait ? .71 : .698;
      for (let i=0;i<14;i++) {
        const x = (.04 + (i*.371%1)*seaX*1.65)*w + Math.sin(t*.65+i)*9;
        const y = (seaY-.043+(i*.617%1)*.082)*h;
        ellipse(x,y,3+i%5*2, .55, `rgba(224,246,255,${.03+.16*(.5+.5*Math.sin(t*2+i))})`);
      }
      const phase = (t+1.1)%8;
      if(phase < 1.28) {
        const p=phase/1.28, x=w*(seaX-.09+p*.13), y=h*seaY;
        const arc=Math.sin(Math.PI*p)*Math.min(39,h*.06);
        if (p>.08 && p<.92) {
          ctx.save();ctx.translate(x,y-arc);ctx.rotate((p-.5)*1.55);
          ellipse(0,0,6,2.4,'#d5eef4');
          ctx.fillStyle='#adcfdc';ctx.beginPath();ctx.moveTo(-4,0);ctx.lineTo(-10,-3);ctx.lineTo(-9,3);ctx.fill();ctx.restore();
        }
        if(p>.57) {
          const r=(p-.57)/.43;
          ctx.strokeStyle=`rgba(220,246,255,${(1-r)*.66})`;
          ctx.beginPath();ctx.ellipse(w*(seaX+.03),y,2+19*r,1+4*r,0,0,Math.PI*2);ctx.stroke();
          for(let i=0;i<4;i++) ellipse(x+(i-1.5)*r*14,y-Math.sin(r*Math.PI)*(7+i%2*6),1,1,ctx.strokeStyle);
        }
      }
      if (colors[config.season] && config.view !== 'rain') {
        ctx.globalAlpha=.62;
        for(let i=0;i<9;i++) {
          const x=((i*.383+t*(config.season==='autumn'?.037:.017))%1)*w;
          const y=((i*.617+t*.045)%1)*h;
          ctx.save();ctx.translate(x,y);ctx.rotate(t+i);ellipse(0,0,2.8,1.55,colors[config.season]);ctx.restore();
        }
        ctx.globalAlpha=1;
      }
      shoreFestivalSky(ctx,w,h,t-lastStart,before,1-shoreEase(fade));
      shoreFestivalSky(ctx,w,h,t-start,config,shoreEase(fade));
    }
    function tick(now) {
      if (!last) last=now;
      if(now-last>=31){const dt=Math.min(.09,(now-last)/1000);time+=dt;fade=Math.min(1,fade+dt/1.1);last=now;draw(time);}
      if((!tower&&!config.starry)||config.holiday||fade<1)frame=requestAnimationFrame(tick);
    }
    function update(next=config) {
      if(next.holiday!==config.holiday){lastStart=start;start=time}
      if(next.holiday!==config.holiday || (tower && next.night!==config.night)){before=config;fade=0}
      config=next;
      cancelAnimationFrame(frame);
      last=0;
      if(!visible || document.hidden || ((tower || config.starry) && !config.holiday && fade===1)) {
        ctx.clearRect(0,0,w,h);
        return;
      }
      if(!config.active || motion.matches){
        fade=1;if(tower){draw(1.6);return}
        ctx.clearRect(0,0,w,h);shoreFestivalSky(ctx,w,h,3.5,config,1);return;
      }
      draw(time);
      frame=requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      w=canvas.clientWidth;h=canvas.clientHeight;
      const scale=tower?Math.min(3,Math.max(2,devicePixelRatio)):Math.min(1.3,devicePixelRatio,Math.sqrt(1500000/(w*h || 1)));
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      update();
    });
    const intersection = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});
    resize.observe(canvas);intersection.observe(canvas);
    document.addEventListener('visibilitychange',()=>update(),{signal:events.signal});
    motion.addEventListener('change',()=>update(),{signal:events.signal});
    canvas.updateShore=update;
    canvas.stopShore=()=>{cancelAnimationFrame(frame);resize.disconnect();intersection.disconnect();events.abort();};
  },
  updated(canvas,{value,oldValue}) {
    if(Object.keys(value).some(key=>value[key]!==oldValue[key])) canvas.updateShore(value);
  },
  unmounted(canvas) { canvas.stopShore(); }
};

