// Prueba sin solicitar dispositivos físicos.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(require('node:path').join(__dirname,'gestos.js'),'utf8')
async function caso(nombre){
 const elementos={},get=id=>elementos[id]??={style:{setProperty(){}},hidden:true,classList:{remove(){}},setAttribute(){},pause(){},showModal(){this.open=true},close(){this.open=false},options:[],replaceChildren(){},add(o){this.options.push(o)}}
 let intentos=0,ceses=0,play=0,envios=0
 const video=get('camG'),btn=get('activarG'),estado=get('estadoG')
 for(const f of ['hand_landmarker.task','vision_bundle.js','vision_wasm_internal.js','vision_wasm_internal.wasm'])get('datos-'+f).textContent=''
 video.play=async()=>{if(nombre==='autoplay'&&!play++)throw new DOMException('autoplay','NotAllowedError')}
 const t={stop(){ceses++},getSettings(){return {deviceId:'webcam'}}}
 const context={
  URL,URLSearchParams,Blob,location:new URL('http://127.0.0.1:8056/?presentar'),
  document:{getElementById:get,addEventListener(){},querySelector(){return null},body:get('body'),permissionsPolicy:{allowsFeature:()=>nombre!=='policy'}},
  navigator:{mediaDevices:{async getUserMedia(c){intentos++;assert.equal(c.audio,false)
   if(nombre==='denied')throw new DOMException('Not allowed','NotAllowedError')
   if(nombre==='busy')throw new DOMException('Busy','NotReadableError')
   return {getVideoTracks:()=>[t],getTracks:()=>[t]}
  },async enumerateDevices(){if(nombre==='list')throw new DOMException('no list','NotAllowedError');return []}}},
  Worker:class{postMessage(){envios++}terminate(){}},Option:class{},window:{isSecureContext:true},
  performance,addEventListener(){},atob(){return ''},clearTimeout(){},setTimeout(){},cancelAnimationFrame(){},console
 }
 vm.runInNewContext(src.replace('await preparar(n)','window.preparado=true'),context);envios=Number(!!context.window.preparado)
 await btn.onclick()
 if(nombre==='autoplay'){assert.match(estado.textContent,/autorizada/);assert.equal(ceses,0);await btn.onclick()}
 await new Promise(setImmediate)
 assert.equal(intentos,nombre==='policy'?0:1)
 if(nombre==='denied')assert.match(estado.textContent,/navegador/)
 else if(nombre==='busy')assert.match(estado.textContent,/obturador/)
 else if(nombre==='policy')assert.match(estado.textContent,/bloquea/)
 else {assert.equal(context.window.preparado,true);get('pararG').onclick();assert.equal(ceses,1)}
 console.log(nombre,'OK')
}
;(async()=>{for(let c of ['normal','autoplay','list','denied','policy','busy'])await caso(c)})()

async function verificarTiempos(){
 const sample=[]
 const self={TuristeaVision:{HandLandmarker:{async createFromOptions(){return {
  detectForVideo(imagen,t){sample.push(t);return {landmarks:[]}},close(){}
 }}}}}
 const detector=new Function('self',src.slice(0,src.indexOf('function tareaLocal'))+'return detectorLocal()')(self)
 await detector.abrir({wasm:new ArrayBuffer(1),modelo:new ArrayBuffer(1)})
 for(const t of [5956.3,5617.4,5956.3,6100,6100])detector.procesar({},t)
 detector.cerrar()
 assert.ok(sample.every((v,i)=>!i||v>sample[i-1]))
 console.log('Orden de fotogramas al iniciar la cámara OK')
}
verificarTiempos()
