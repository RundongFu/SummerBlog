import {createServer} from 'node:http'
import {createReadStream,watch} from 'node:fs'
import {stat,readFile} from 'node:fs/promises'
import {extname} from 'node:path'

const root=new URL('../',import.meta.url)
const types={'.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.txt':'text/plain','.svg':'image/svg+xml','.png':'image/png'}
const clients=new Set()
const reload='<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>'
let timer
// 不存在的路径返回自定义 404 页面，与线上托管的行为一致。
async function notFound(res){
  try{
    const html=await readFile(new URL('404.html',root),'utf8')
    res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(html.replace('</body>',reload+'</body>'))
  }catch{if(!res.headersSent)res.writeHead(404);res.end()}
}
for(const folder of ['./','assets/']){
  watch(new URL(folder,root),(_,file)=>{
    if(folder==='./'&&!['index.html','404.html','app.js','style.css'].includes(file))return
    clearTimeout(timer)
    timer=setTimeout(()=>{for(const res of clients)res.write('data: reload\n\n')},120)
  })
}
const server=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  res.setHeader('Cache-Control','no-store')
  if(!['GET','HEAD'].includes(req.method))return res.writeHead(405).end()
  if(path==='/__reload'){
    res.writeHead(200,{'Content-Type':'text/event-stream'})
    res.write(': ready\n\n');clients.add(res);res.on('close',()=>clients.delete(res));return
  }
  try{
    if(path==='/'||path==='/index.html'){
      const html=await readFile(new URL('index.html',root),'utf8')
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html.replace('</body>',reload+'</body>'));return
    }
    const type=types[extname(path)]
    if(!type||!/^\/(app\.js|style\.css|assets\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*)$/.test(path))return notFound(res)
    const file=new URL(path.slice(1),root),{size}=await stat(file)
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'')
    const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
    if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
    res.setHeader('Accept-Ranges','bytes')
    if(range)res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)
    res.writeHead(range?206:200,{'Content-Type':type,'Content-Length':end-start+1})
    if(req.method==='HEAD')return res.end()
    const stream=createReadStream(file,{start,end})
    res.on('close',()=>stream.destroy());stream.on('error',()=>res.destroy()).pipe(res)
  }catch{notFound(res)}
})
let port=5173
function start(){server.listen(port,'127.0.0.1')}
server.on('error',err=>{if(err.code==='EADDRINUSE'&&port<5183){port++;start()}else throw err})
server.on('listening',()=>console.log('本地预览：http://127.0.0.1:'+port+'/   按 Ctrl+C 停止'))
start()
