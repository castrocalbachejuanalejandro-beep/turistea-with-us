// Se usan los mismos bytes tanto en la entrega autónoma como en GitHub Pages.
// Ningún script secundario necesita resolver rutas desde un worker blob.
function detectorLocal(){
 let motor=null,cerrado=false,marca=-1
 return {
  async abrir(datos,canvas){
   self.Module={wasmBinary:new Uint8Array(datos.wasm)}
   try{
    motor=await self.TuristeaVision.HandLandmarker.createFromOptions({wasmLoaderPath:'',wasmBinaryPath:'vision.wasm'},{
     baseOptions:{modelAssetBuffer:new Uint8Array(datos.modelo),delegate:'CPU'},
     ...(canvas?{canvas}:{}),runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.53,
     minHandPresenceConfidence:.5,minTrackingConfidence:.55})
    if(cerrado){motor.close();motor=null}
   }finally{self.Module=undefined}
  },
  procesar(imagen,t){
   // Un callback de animación pendiente puede ser anterior al fotograma de prueba.
   marca=Math.max(marca+1,t)
   return motor.detectForVideo(imagen,marca).landmarks[0]||null
  },
  cerrar(){cerrado=true;motor?.close();motor=null}
 }
}
function tareaLocal(){
 const motor=detectorLocal()
 self.onmessage=async({data:m})=>{
  try{
   if(m.modelo){await motor.abrir(m);self.postMessage({listo:true})}
   else self.postMessage({puntos:motor.procesar(m.imagen,m.t)})
  }catch(e){self.postMessage({error:String(e),etapa:m.modelo?'inicio':'fotograma'})}
  finally{m.imagen?.close()}
 }
}

function geometriaMano(){
 const resta=(a,b)=>({x:a.x-b.x,y:a.y-b.y}),cruz=(a,b)=>a.x*b.y-a.y*b.x
 function valida(q){
  if(q.length!==4)return false
  return q.every((p,i)=>cruz(resta(q[(i+1)%4],p),resta(q[(i+3)%4],p))>.007)
 }
 // Invertir el cuadrilátero de alcance, incluyendo inclinación y perspectiva.
 function mapa([a,b,c,d],p){
  const e=resta(b,a),f=resta(d,a),g=resta(resta(c,b),f),h=resta(p,a)
  let x=.5,y=.5
  for(let i=0;i<6;i++){
   const u={x:e.x+y*g.x,y:e.y+y*g.y},v={x:f.x+x*g.x,y:f.y+x*g.y}
   const l={x:h.x-x*u.x-y*f.x,y:h.y-x*u.y-y*f.y},det=cruz(u,v)
   if(Math.abs(det)<.001)break
   x+=cruz(l,v)/det;y+=cruz(u,l)/det
  }
  return {x:Math.min(1,Math.max(0,x)),y:Math.min(1,Math.max(0,y))}
 }
 function leer(m,aspecto){
  const distancia=(a,b)=>Math.hypot((m[a].x-m[b].x)*aspecto,m[a].y-m[b].y)
  // La muñeca y los nudillos permanecen visibles al cerrar la mano.
  const base=[0,5,9,13,17]
  const p={x:1-base.reduce((s,i)=>s+m[i].x,0)/5,y:base.reduce((s,i)=>s+m[i].y,0)/5}
  const tam=Math.max(.009,distancia(0,9),distancia(5,17),distancia(0,5)*.88)
  const dedos=[8,12,16,20]
  const extendidos=dedos.filter(i=>distancia(i,0)>distancia(i-2,0)+.16*tam&&distancia(i,i-3)>1.24*distancia(i-2,i-3)).length
  const alto=Math.min(...dedos.map(i=>m[i].y),m[5].y,m[9].y)
  const pulgar=extendidos<=1&&(alto-m[4].y)>.235*tam&&
   m[2].y-m[4].y>.45*tam&&m[3].y-m[4].y>.12*tam&&distancia(4,5)>.44*tam&&
   (m[2].y-m[4].y)>.61*distancia(2,4)
  return {p,tam,pulgar,abierta:!pulgar&&extendidos>=2}
 }
 // Un barrido se mide en fracciones del alcance calibrado por segundo.
 // Se comprueba la trayectoria reciente para ignorar el temblor de la mano.
 function movimiento(){
  let historial=[],ultimo=null,direccion=0,extremo=0,marca=0
  function soltar(){historial=[];ultimo=null;direccion=0;marca=0}
  function paso(p,t,umbral=1){
   if(ultimo&&(t-ultimo.t>205||t<=ultimo.t))soltar()
   const a={...p,t}
   if(!ultimo){ultimo=a;historial=[a];return {dy:0,barrido:false}}
   const prev=ultimo;ultimo=a
   historial.push(a)
   while(historial.length>2&&t-historial[0].t>212)historial.shift()
   const b=historial[0],dx=a.x-b.x,dy=b.y-a.y,dt=t-b.t
   const rapido=dt>=74&&Math.abs(dy)>Math.max(.113,dt*.00103)*umbral&&Math.abs(dy)>Math.abs(dx)*1.67
   const delta=prev.y-a.y
   if(direccion){
    const avance=(extremo-a.y)*direccion
    if(avance>.009){
     marca=t;extremo=a.y
     return {dy:avance*direccion,barrido:true}
    }
    if(avance<-.055&&delta*direccion<-.022){
     direccion*=-1;marca=t;extremo=a.y;historial=[a]
     return {dy:delta,barrido:true}
    }
    if(t-marca<145)return {dy:0,barrido:true}
    soltar();historial=[a];ultimo=a
   }else if(rapido&&delta*dy>0){
    direccion=Math.sign(dy);marca=t;extremo=a.y
    return {dy:dy*.84,barrido:true}
   }
   return {dy:0,barrido:false}
  }
  return {paso,soltar}
 }
 // Una sola selección por pulgar. Hay que abrir la mano para rearmarla.
 function seleccion(){
  let anclado=null,candidato=null,desde=0,visto=0,comienzo=null,lecturas=0,bloqueo=false,abriendo=null
  function limpiar(){
   candidato=anclado=null;comienzo=abriendo=null;lecturas=0;bloqueo=false
  }
  function apuntar(el,t,x,y){
   comienzo=null;lecturas=0
   if(abriendo===null)abriendo=t
   if(t-abriendo>150)bloqueo=false
   if(candidato!==el){candidato=el;desde=t}
   if(el&&t-desde>=120&&!bloqueo){anclado={el,x,y};visto=t}
   if(t-visto>320)anclado=null
   return !!el&&anclado?.el===el
  }
  function cerrar(pulgar,t){
   abriendo=null
   if(bloqueo)return {clic:false}
   if(!pulgar){comienzo=null;lecturas=0}
   if(!anclado||t-visto>1150)return {clic:false}
   if(pulgar){
    if(comienzo===null)comienzo=t
    lecturas++
    if(t-comienzo>=205&&lecturas>=3){
     const objetivo=anclado;limpiar();bloqueo=true
     return {...objetivo,clic:true}
    }
   }
   return {...anclado,clic:false}
  }
  return {limpiar,apuntar,cerrar}
 }
 return {valida,mapa,leer,movimiento,seleccion}
}
// Zoom digital sobre los píxeles originales. El detector sigue recibiendo
// una sola imagen por muestra y devuelve coordenadas del encuadre completo.
function encuadreMano(){
 let busca=0,foco=null,perdidas=0
 function reiniciar(){busca=perdidas=0;foco=null}
 function zona(w,h){
  if(foco){
   const lado=Math.min(w,h,Math.round(Math.max(.49*h,foco.tam*h*8.2)))
   if(lado<Math.min(w,h)*.93){
    const x=Math.round(Math.max(0,Math.min(w-lado,foco.x*w-lado/2)))
    const y=Math.round(Math.max(0,Math.min(h-lado,foco.y*h-lado/2)))
    return [x,y,lado,lado]
   }
   return [0,0,w,h]
  }
  const k=(busca++)%9
  if(k===0||k===5||Math.min(w,h)<320)return [0,0,w,h]
  const lado=Math.round(Math.min(w,h)*.655)
  const [u,v]=[[.5,.5],[.5,.5],[.13,.14],[.87,.14],[.5,0],[.5,.5],[.13,.87],[.87,.87],[.5,1]][k]
  return [Math.round((w-lado)*u),Math.round((h-lado)*v),lado,lado]
 }
 function convertir(p,[x,y,a,b],w,h){
  if(!p){
   if(++perdidas>=2)foco=null
   return null
  }
  const m=p.map(r=>({x:(x+a*r.x)/w,y:(y+b*r.y)/h}))
  const palma=[0,5,9,13,17]
  const tam=Math.max(...[5,9,17].map(i=>Math.hypot((m[0].x-m[i].x)*w/h,m[0].y-m[i].y)))
  const cx=palma.reduce((s,i)=>s+m[i].x,0)/5,cy=palma.reduce((s,i)=>s+m[i].y,0)/5
  foco={x:cx,y:cy,tam};perdidas=0;busca=0
  return m
 }
 return {reiniciar,zona,convertir}
}

;(()=>{
 const $g=id=>document.getElementById(id),g=$g('gestos'),v=$g('camG'),estado=$g('estadoG'),inicio=$g('activarG'),datos=$g('ajustesG'),sel=$g('fuenteG'),paso=$g('objetivoG'),dot=$g('puntoG'),otra=$g('repetirG'),off=$g('pararG'),btn=$g('abrirG'),puntero=$g('manoG'),barra=$g('barraG'),mensaje=$g('accionG'),geo=geometriaMano()
 let stream,worker,raf,serie=0,urls=[],espera,ocupado=false,modo='off',puntos=[],estabilidad,desde=0,demora=0,ultima=0,x,y,previo=null,ultimaMano=0
 const seleccion=geo.seleccion(),brazo=geo.movimiento(),lupa=encuadreMano()
 const objetivos=[[.11,.15,'arriba a la izquierda'],[.89,.15,'arriba a la derecha'],[.89,.85,'abajo a la derecha'],[.11,.85,'abajo a la izquierda']]
 const situar=(el,u,w)=>{el.style.left=u*100+'%';el.style.top=w*100+'%'}
 const decir=s=>{if(mensaje.textContent!==s)mensaje.textContent=s}
 function reiniciar(){
  brazo.soltar();seleccion.limpiar();estabilidad=null
  previo?.dispatchEvent(new PointerEvent('pointerleave'));previo=null
  puntero.classList.remove('barrido','seleccion')
  x=y=undefined;dot.hidden=puntero.hidden=true;paso.style.setProperty('--g','0%')
 }
 function interfaz(activa){
  $g('probarG').hidden=activa;btn.setAttribute('aria-pressed',String(activa))
  off.hidden=!activa;otra.hidden=datos.hidden=!activa
  $g('guiaG').hidden=activa;inicio.disabled=false
  if(!activa)inicio.textContent='Activar cámara　↗'
 }
 let reanudar=null
 function apagar(){
  reanudar=null
  lupa.reiniciar();++serie;clearTimeout(espera);cancelAnimationFrame(raf)
  worker?.terminate();worker=null;canal?.cerrar();canal=null;stream?.getTracks().forEach(t=>t.stop());stream=null
  urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
  v.pause();v.srcObject=null;interfaz(false);reiniciar();puntos=[];modo='off';ocupado=false
  barra.hidden=paso.hidden=true;document.body.classList.remove('enGestos')
 }
 function salir(){apagar();g.close()}
 function abrir(){
  if(!g.open)g.showModal()
  g.scrollTop=0
  if(modo==='activo'){
   reiniciar();modo='ajuste';barra.hidden=true
   estado.textContent='Si se desplaza la página al apuntar, elige un barrido más rápido. Recalibra si cambias de posición.'
   inicio.textContent='Continuar　→'
  }else if(modo==='off')estado.textContent='Coloca la cámara de frente, arriba o abajo. Debe ver tu mano en las cuatro esquinas de tu alcance.'
 }
 btn.onclick=abrir;$g('configG').onclick=abrir;$g('finG').onclick=off.onclick=$g('salirG').onclick=salir
 g.oncancel=e=>{e.preventDefault();salir()}
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(g.open||modo!=='off')){e.preventDefault();e.stopImmediatePropagation();salir()}
 },true)
 addEventListener('pagehide',apagar)
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&modo!=='off'&&(stream||modo!=='cargando'))salir()})
 function fallo(t){
  apagar();estado.textContent=t
  if(!g.open&&!document.querySelector('dialog[open]'))g.showModal()
 }
 function archivo(f,tipo){
  const base=document.getElementById('datos-'+f)
  if(!base)return new URL(f,location.href).href
  const bin=atob(base.textContent.trim()),a=new Uint8Array(bin.length)
  for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i)
  if(!tipo)return a.buffer
  return crearURL(a,tipo)
 }
 function crearURL(b,tipo){const url=URL.createObjectURL(new Blob([b],{type:tipo}));urls.push(url);return url}
 function siguiente(){
  estabilidad=null;paso.hidden=false;demora=performance.now()+390
  const [u,w,nombre]=objetivos[puntos.length]
  situar(paso,u,w);paso.style.setProperty('--g','0%')
  estado.textContent=(puntos.length+1)+'/4 · Lleva la palma abierta '+nombre+'. Mantenla quieta un segundo en tu límite cómodo.'
 }
 function calibrar(){
  reiniciar();modo='calibrar';puntos=[];inicio.disabled=true;inicio.textContent='Calibrando…';siguiente()
  if(innerWidth<701)$g('visorG').scrollIntoView({block:'center'})
 }
 otra.onclick=calibrar
 function medir(h,t){
  situar(dot,h.p.x,h.p.y);dot.hidden=false
  if(t<demora)return
  if(!h.abierta){
   estabilidad=null;paso.style.setProperty('--g','0%');return
  }
  const p=h.p,q=puntos.at(-1),i=puntos.length
  if(q&&[0,p.x-q.x,p.y-q.y,q.x-p.x][i]<.087){estabilidad=null;paso.style.setProperty('--g','0%');return}
  if(!estabilidad||Math.hypot(p.x-estabilidad.x,p.y-estabilidad.y)>Math.min(.033,Math.max(.014,h.tam*.33))){estabilidad=p;desde=t}
  const tiempo=(t-desde)/860
  paso.style.setProperty('--g',Math.min(100,tiempo*100)+'%')
  if(tiempo<1)return
  puntos.push({x:(p.x+estabilidad.x)/2,y:(p.y+estabilidad.y)/2})
  if(puntos.length<4){siguiente();return}
  if(!geo.valida(puntos)){
   calibrar();estado.textContent='Amplía el recorrido. Empieza arriba a la izquierda y sigue en sentido horario.';return
  }
  activar()
 }
 function activar(){
  g.close();modo='activo';reiniciar();paso.hidden=true;document.body.classList.add('enGestos')
  barra.hidden=false;demora=performance.now()+620;decir('Mueve la palma')
 }
 function capa(){
  const d=document.querySelector('#indiceT[open],#panel[open]')||document.body
  if(puntero.parentNode!==d)d.append(puntero,barra)
  return d
 }
 function objetivo(d){
  const cerca='button:not([disabled]),#sello,#empezar,.ctas small:first-child,#puntosSuba'
  const nodo=document.elementFromPoint(x,y)?.closest(cerca)
  if(nodo&&d.contains(nodo)&&!nodo.matches('form button'))return nodo
  let min=19,elegido=null
  for(let el of d.querySelectorAll(cerca)){
   const r=el.getBoundingClientRect()
   if(el.matches('form button')||!r.width||!r.height||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))continue
   const dist=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom))
   if(dist<min){min=dist;elegido=el}
  }
  return elegido
 }
 function posicion(a,b){
  x=a;y=b;puntero.hidden=false
  puntero.style.left=x+'px';puntero.style.top=y+'px'
 }
 function interactuar(h,t){
  if(t<demora)return
  const d=capa()
  if(!h.abierta){
   brazo.soltar()
   const r=seleccion.cerrar(h.pulgar,t)
   if(r.el&&r.el.isConnected&&d.contains(r.el)){
    posicion(r.x,r.y);puntero.classList.add('seleccion')
    if(r.clic){
     // La página puede haber cambiado desde que se fijó el punto.
     if(objetivo(d)===r.el&&!r.el.matches('form button')){
      if(r.el.id==='puntosSuba'){
       r.el.selectedIndex=(r.el.selectedIndex+1)%r.el.options.length
       r.el.dispatchEvent(new Event('change'))
      }else r.el.click()
      decir('Listo · abre la mano')
     }else decir('Vuelve a apuntar')
    }else decir(h.pulgar?'Confirmando…':'Pulgar arriba')
   }else{
    puntero.classList.remove('seleccion')
    decir(h.pulgar?'Abre la mano':'Pausa')
   }
   return
  }
  const u=geo.mapa(puntos,h.p)
  const mov=brazo.paso(u,t,Number($g('umbralG').value))
  if(mov.barrido){
   seleccion.limpiar()
   if(previo){previo.dispatchEvent(new PointerEvent('pointerleave'));previo=null}
   puntero.classList.remove('seleccion')
   puntero.classList.add('barrido')
   if(mov.dy){
    const dy=mov.dy*innerHeight*2.35*Number($g('ritmoG').value)
    decir(dy>0?'↓ Avanzando':'↑ Volviendo')
    if(d===document.body){
     if(dy>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-2)
      window.dispatchEvent(new WheelEvent('wheel',{deltaY:dy}))
     else window.scrollBy(0,dy)
    }else d.scrollBy(0,dy)
   }
   return
  }
  puntero.classList.remove('barrido')
  const px=u.x*(innerWidth-4)+2,py=u.y*(innerHeight-4)+2
  const dist=x==null?Infinity:Math.hypot(px-x,py-y)
  const al=x==null?1:dist<3?0:Math.min(.85,.19+dist/167)
  posicion((x??px)*(1-al)+px*al,(y??py)*(1-al)+py*al)
  const el=objetivo(d)
  const listo=seleccion.apuntar(el,t,x,y)
  if(el!==previo){
   previo?.dispatchEvent(new PointerEvent('pointerleave'));previo=el
   el?.dispatchEvent(new PointerEvent('pointerenter',{clientX:x,clientY:y,pointerType:'mouse'}))
  }
  puntero.classList.toggle('seleccion',!!listo)
  const bajo=document.elementFromPoint(x,y)
  bajo?.dispatchEvent(new PointerEvent('pointermove',{clientX:x,clientY:y,bubbles:true,pointerType:'mouse'}))
  decir(listo?'Pulgar arriba para elegir':el?'Apunta un instante':'Palma · apuntando')
 }
 function recibir(p){
  const t=performance.now()
  if(modo==='activo')capa()
  if(!p){
   brazo.soltar()
   if(t-ultimaMano>220){
    reiniciar()
    if(modo==='activo')decir('Sin mano · pausa')
    if(modo==='calibrar'&&t-demora>1700)estado.textContent='Muestra la palma completa '+objetivos[puntos.length][2]+'. Si el punto no aparece, mejora la luz o acércate.'
   }
   return
  }
  ultimaMano=t
  const h=geo.leer(p,v.videoWidth/v.videoHeight)
  if(modo==='calibrar')medir(h,t)
  if(modo==='activo')interactuar(h,t)
 }

 const rutaLocal=location.protocol==='file:'
 function consejo(){
  return rutaLocal?'Abre «Turistea V18 con cámara.cmd» en la carpeta de la entrega para probar en Chrome desde este equipo.':'En Chrome, abre los controles del sitio junto a la dirección, permite Cámara y recarga la página.'
 }
 function errorCamara(e){
  if(e.name==='NotAllowedError'||e.name==='SecurityError'){
   if(/system|operating|sistema/i.test(e.message))return 'El sistema impidió usar la cámara. Revisa Configuración → Privacidad y seguridad → Cámara y el acceso para aplicaciones de escritorio.'
   return 'El navegador no entregó la imagen de la cámara. '+consejo()
  }
  if(e.name==='NotFoundError'||e.name==='OverconstrainedError')return 'No se encontró la cámara seleccionada. Comprueba la conexión y prueba de nuevo con la cámara predeterminada.'
  if(e.name==='NotReadableError'||e.name==='AbortError')return 'La cámara no pudo iniciarse. Cierra otras aplicaciones que puedan estar usándola y comprueba el obturador físico.'
  return 'No se pudo iniciar la cámara. '+consejo()
 }
 async function conectar(id){
  apagar();$g('probarG').hidden=true;modo='cargando';const n=serie
  inicio.disabled=true;inicio.textContent='Conectando…';estado.textContent='Autoriza el uso de la cámara en tu navegador.'
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)return fallo('La vista actual no ofrece acceso a cámara. '+consejo())
  const politica=document.permissionsPolicy||document.featurePolicy
  if(politica?.allowsFeature?.('camera')===false)return fallo('Esta vista bloquea el acceso a la cámara. '+consejo())
  let media
  try{
   media=await navigator.mediaDevices.getUserMedia({audio:false,video:id?{deviceId:{exact:id}}:true})
  }catch(e){
   if(n===serie)fallo(errorCamara(e)+' ('+e.name+')')
   return
  }
  if(n!==serie||document.hidden){
   media.getTracks().forEach(a=>a.stop())
   if(n===serie)fallo('La pestaña estaba oculta. Con la página en primer plano, vuelve a activar la cámara.')
   return
  }
  stream=media
  const track=media.getVideoTracks()[0]
  if(!track||track.readyState==='ended')return fallo('La cámara se desconectó antes de recibir imagen.')
  // Preferencias opcionales una vez obtenido el permiso, sin exigir HD.
  track.applyConstraints?.({width:{ideal:1280},height:{ideal:720},frameRate:{ideal:30}})?.catch(()=>{})
  track.onended=()=>{if(n===serie)fallo('Se desconectó la cámara. Vuelve a conectarla e intenta de nuevo.')}
  v.muted=true;v.defaultMuted=true;v.playsInline=true;v.autoplay=true;v.srcObject=media
  off.hidden=false
  const reproducir=async()=>{
   reanudar=null;inicio.disabled=true
   estado.textContent='Acceso concedido. Esperando la imagen de la cámara…'
   espera=setTimeout(()=>{if(n===serie)fallo('La cámara está autorizada, pero no llega imagen. Revisa el obturador y cierra otras aplicaciones de video.')},12000)
   try{await v.play()}catch(e){
    if(n!==serie)return
    clearTimeout(espera)
    if(e.name==='NotAllowedError'){
     estado.textContent='Cámara autorizada. Pulsa Mostrar video para iniciar la vista previa.'
     inicio.disabled=false;inicio.textContent='Mostrar video';reanudar=reproducir
    }else fallo('Hay permiso, pero no se pudo reproducir la imagen. ('+e.name+')')
    return
   }
   if(n!==serie)return
   clearTimeout(espera)
   cargarDetector(n,track)
  }
  await reproducir()
 }
 async function cargarDetector(n,track){
  try{
   let equipos=[]
   try{equipos=await navigator.mediaDevices.enumerateDevices()}catch{}
   if(n!==serie)return
   sel.replaceChildren()
   for(const a of equipos.filter(q=>q.kind==='videoinput'))sel.add(new Option(a.label||'Cámara '+(sel.options.length+1),a.deviceId))
   if(!sel.options.length)sel.add(new Option(track.label||'Cámara activa',''))
   sel.disabled=sel.options.length<2
   sel.value=track.getSettings?.().deviceId||sel.options[0]?.value
   $g('visorG').style.aspectRatio=v.videoWidth+'/'+v.videoHeight
   $g('guiaG').hidden=true;off.hidden=false
   await preparar(n)
  }catch(e){if(n===serie)fallo('No se pudo preparar la vista previa. '+String(e.message||e).slice(0,120))}
 }
 let canal=null
 async function recurso(f){
  const base=document.getElementById('datos-'+f)
  if(base)return archivo(f)
  const respuesta=await fetch(new URL('./'+f,document.baseURI))
  if(!respuesta.ok)throw Error(f+' · HTTP '+respuesta.status)
  return respuesta.arrayBuffer()
 }
 async function preparar(n,prueba=false,forzar=false){
  const vigente=()=>n===serie
  let etapa='archivos',datos,fuente,captura,contexto
  function terminarError(e){
   if(!vigente())return
   console.warn('Detector · '+etapa,String(e))
   const detalle=String(e.message||e).replace(/blob:[^ ]+/g,'recurso local').slice(0,125)
   fallo((prueba?'Prueba':'Cámara autorizada')+' · '+etapa+' · '+detalle+'. '+(etapa==='archivos'?'Comprueba la descarga de los archivos del sitio.':'Prueba en Chrome o Edge con aceleración gráfica.'))
  }
  try{
   estado.textContent='Cargando el detector de manos…'
   const [a,b,wasm,modelo]=await Promise.all(['vision_bundle.js','vision_wasm_internal.js','vision_wasm_internal.wasm','hand_landmarker.task'].map(recurso))
   if(!vigente())return
   if(!WebAssembly.validate(wasm))throw Error('WebAssembly incompatible o incompleto')
   if(modelo.byteLength<7000000)throw Error('Modelo de manos incompleto')
   datos={wasm,modelo}
   const dec=new TextDecoder()
   fuente='(function(exports){\n'+dec.decode(a)+'\nself.TuristeaVision=exports;\n})({});\n'+dec.decode(b)+'\nself.ModuleFactory=ModuleFactory;\n'
   captura=document.createElement('canvas');captura.width=320;captura.height=240
   contexto=captura.getContext('2d',{alpha:false})
   contexto.fillStyle='#154550';contexto.fillRect(0,0,320,240)
  }catch(e){terminarError(e);return}
  let recorte=null,videoAnterior=-1,primera=true,ruta='worker'
  function resultados(puntos){
   if(!vigente())return
   ocupado=false
   if(primera){
    primera=false;clearTimeout(espera)
    if(prueba){
     const texto='Detector listo · '+(ruta==='worker'?'en segundo plano':'modo compatible')+' · fotograma procesado sin cámara.'
     apagar();estado.textContent=texto;return
    }
    interfaz(true);calibrar();raf=requestAnimationFrame(ciclo);return
   }
   recibir(lupa.convertir(puntos,...recorte))
  }
  function ciclo(t){
   if(!vigente())return
   raf=requestAnimationFrame(ciclo)
   if(ocupado||t-ultima<(ruta==='worker'?38:70)||videoAnterior===v.currentTime||v.readyState<2)return
   const w=v.videoWidth,h=v.videoHeight
   if(!w||!h)return
   ocupado=true;ultima=t;videoAnterior=v.currentTime
   try{
    const r=lupa.zona(w,h)
    recorte=[r,w,h]
    const escala=Math.min(1,768/Math.max(r[2],r[3]))
    const cw=Math.max(1,Math.round(r[2]*escala)),ch=Math.max(1,Math.round(r[3]*escala))
    if(captura.width!==cw||captura.height!==ch){captura.width=cw;captura.height=ch}
    contexto.drawImage(v,...r,0,0,cw,ch)
    procesar(t)
   }catch(e){recuperar(e)}
  }
  function procesar(t){
   etapa=primera?'prueba inicial':'lectura de la mano'
   if(ruta==='compatible'){
    try{resultados(canal.procesar(captura,t))}catch(e){terminarError(e)}
    return
   }
   const actual=worker
   createImageBitmap(captura).then(imagen=>{
    if(!vigente()||actual!==worker){imagen.close();return}
    actual.postMessage({imagen,t},[imagen])
   }).catch(e=>{if(actual===worker)recuperar(e)})
  }
  async function recuperar(e){
   if(!vigente())return
   if(ruta==='compatible'){terminarError(e);return}
   if(e)console.warn('Detector en segundo plano',etapa,String(e))
   ruta='compatible';primera=true
   worker?.terminate();worker=null;cancelAnimationFrame(raf);clearTimeout(espera)
   reiniciar();ocupado=false;barra.hidden=true;modo='cargando';paso.hidden=true
   if(!g.open&&!document.querySelector('dialog[open]'))g.showModal()
   inicio.disabled=true;inicio.textContent='Conectando…'
   estado.textContent='Iniciando el detector en modo compatible…'
   etapa='biblioteca'
   espera=setTimeout(()=>terminarError(Error('Tiempo de espera agotado')),32000)
   try{
    const script=document.createElement('script')
    script.src=crearURL(fuente,'text/javascript')
    await new Promise((ok,fail)=>{
     script.onload=()=>{script.remove();ok()}
     script.onerror=()=>{script.remove();fail(Error('No se pudo cargar MediaPipe'))}
     document.head.appendChild(script)
    })
    if(!vigente())return
    etapa='modelo de manos'
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=1
    canal=detectorLocal()
    await canal.abrir(datos,canvas)
    if(vigente())procesar(performance.now())
   }catch(err){terminarError(err)}
  }
  if(forzar||parametros.has('compatible')||typeof OffscreenCanvas==='undefined'||typeof createImageBitmap!=='function'){recuperar();return}
  try{
   etapa='inicio en segundo plano'
   const codigo=fuente+'\n'+detectorLocal.toString()+'\n('+tareaLocal.toString()+')()'
   const actual=worker=new Worker(crearURL(codigo,'text/javascript'))
   espera=setTimeout(()=>recuperar(Error('Inicio demasiado lento')),16000)
   actual.onerror=e=>{if(actual===worker){e.preventDefault();recuperar(Error(e.message||'Worker no disponible'))}}
   actual.onmessage=({data:a})=>{
    if(!vigente()||actual!==worker)return
    if(a.error){recuperar(Error(a.etapa+' · '+a.error));return}
    if(a.listo)procesar(performance.now())
    else resultados(a.puntos)
   }
   actual.postMessage(datos)
  }catch(e){recuperar(e)}
 }

 sel.onchange=()=>conectar(sel.value)
 inicio.onclick=()=>reanudar?reanudar():modo==='ajuste'?activar():conectar()
 const parametros=new URLSearchParams(location.search)
 function probar(){
  apagar();$g('probarG').hidden=true;modo='prueba';inicio.disabled=true;inicio.textContent='Probando…'
  preparar(serie,true,parametros.has('compatible'))
 }
 $g('probarG').onclick=probar
 if(parametros.has('presentar')||parametros.has('diagnostico'))abrir()
 if(parametros.has('diagnostico'))probar()
})()
