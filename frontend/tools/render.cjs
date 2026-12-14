const { chromium } = require(process.env.SITE_PLAYWRIGHT || 'playwright')
const fs = require('node:fs')
;(async()=>{
  const browser = await chromium.launch({executablePath: process.env.EDGE_PATH || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'})
  try {
    const page = await browser.newPage()
    await page.addScriptTag({path:'tools/landscape.js'})
    const seasons=process.argv.includes('--seasons')?['spring','autumn','winter','rain']:['summer']
    for(const season of seasons) for(const night of (process.argv.includes('--night')?[true]:[false,true])) for(const narrow of [false,true]) {
      const image = await page.evaluate(args=>landscape(...args),[narrow,night,season])
      fs.writeFileSync(`assets/${night?'night-':''}${season==='summer'?(narrow?'portrait':'summer'):season+(narrow?'-portrait':'')}.webp`,Buffer.from(image.split(',')[1],'base64'))
    }
    if (process.argv.includes('--audio')) {
      const music=fs.readFileSync('assets/background-music.mp3')
      const bytes=await page.evaluate(async data=>{
        const player = new OfflineAudioContext(1,1,24000)
        const samples = await player.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
        const left=samples.getChannelData(0),right=samples.getChannelData(samples.numberOfChannels-1)
        const n=2048, re=new Float32Array(n),im=new Float32Array(n)
        const bands=[35,85,140,220,350,550,850,1300,2100,3500,5500,8400,11500].map(f=>Math.round(f*n/samples.sampleRate))
        let out=''
        // 每秒采样 30 次，汉宁窗加快速傅里叶变换，保存十二个频段的峰值。
        for(let t=0;t<left.length;t+=800){
          for(let i=0,j=0;i<n;i++) {
            let k=t+i-n/2
            re[j]=((left[k]||0)+(right[k]||0))*.25*(1-Math.cos(2*Math.PI*i/n));im[j]=0
            let h=n>>1;while(j&h){j^=h;h>>=1}j^=h
          }
          for(let m=2;m<=n;m*=2){
            for(let j=0;j<m/2;j++){
              const c=Math.cos(2*Math.PI*j/m),s=-Math.sin(2*Math.PI*j/m)
              for(let i=j;i<n;i+=m){
                const k=i+m/2,a=re[k]*c-im[k]*s,b=re[k]*s+im[k]*c
                re[k]=re[i]-a;im[k]=im[i]-b;re[i]+=a;im[i]+=b
              }
            }
          }
          for(let i=0;i<12;i++){
            let peak=0
            for(let k=bands[i];k<bands[i+1];k++)peak=Math.max(peak,re[k]**2+im[k]**2)
            out+=String.fromCharCode(Math.max(0,Math.min(255,Math.round((10*Math.log10(peak/(n*n/4))+78)*255/66))))
          }
        }
        return btoa(out)
      }, music.toString('base64'))
      fs.writeFileSync('assets/spectrum.js',`window.summerSpectrum='${bytes}'\n`)
      console.log('音频分析完成，帧数：',Buffer.from(bytes,'base64').length/12)
    }
  } finally {await browser.close()}
})().catch(e=>{console.error(e); process.exitCode=1})
