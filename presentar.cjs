// Solo archivos de la presentación en la interfaz de bucle local.
const http=require('node:http'), fs=require('node:fs'), path=require('node:path')
const host='127.0.0.1',port=8056,origen='http://'+host+':'+port,url=origen+'/?presentar'
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'text/javascript',wasm:'application/wasm',task:'application/octet-stream',jpg:'image/jpeg',svg:'image/svg+xml',webp:'image/webp',png:'image/png',ttf:'font/ttf'}
const archivos=new Set(fs.readdirSync(__dirname).filter(f=>mime[path.extname(f).slice(1)]))
const servidor=http.createServer((req,res)=>{
 if(req.headers.host!==host+':'+port||!['GET','HEAD'].includes(req.method))return res.writeHead(403).end()
 const ruta=req.url.split('?')[0]
 if(ruta==='/version')return res.writeHead(200,{'Content-Type':'text/plain'}).end('Turistea-Orbita-v18')
 const f=ruta==='/'?'index.html':ruta==='/plaza'?'plaza.html':ruta.slice(1)
 if(!archivos.has(f))return res.writeHead(404).end()
 res.setHeader('Permissions-Policy','camera=(self), microphone=()')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Cross-Origin-Resource-Policy','same-origin')
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type',mime[path.extname(f).slice(1)])
 const archivo=path.join(__dirname,f)
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(archivo).on('error',()=>res.destroy()).pipe(res)
})
function abrir(){
 console.log('Turistea With Us  |  '+url)
 if(process.argv.includes('--abrir')){
  const navegadores=[path.join(process.env.ProgramFiles||'C:/Program Files','Google/Chrome/Application/chrome.exe'),path.join(process.env['ProgramFiles(x86)']||'C:/Program Files (x86)','Microsoft/Edge/Application/msedge.exe')]
  const navegador=navegadores.find(p=>fs.existsSync(p))
  if(navegador)require('node:child_process').spawn(navegador,['--new-window',url],{detached:true,stdio:'ignore'}).unref()
  else console.log('Abre la direccion anterior en Chrome o Edge.')
 }
}
servidor.on('error',async e=>{
 if(e.code==='EADDRINUSE'){
  try{
   let r=await fetch(origen+'/version',{redirect:'error',signal:AbortSignal.timeout(2200)})
   if(await r.text()==='Turistea-Orbita-v18'){abrir();return}
  }catch{}
 }
 console.error('No se pudo iniciar la presentacion local. '+e.code);process.exitCode=1
})
servidor.listen(port,host,()=>{abrir();console.log('Deja esta ventana abierta. Para terminar, pulsa Ctrl+C.')})
