const fs=require('fs'),assert=require('node:assert/strict')
const src=fs.readFileSync(require('path').join(__dirname,'gestos.js'),'utf8')
const geo=new Function(src.slice(src.indexOf('function geometriaMano'),src.indexOf(';(()=>'))+'return geometriaMano()')()
for(const q of [[[.12,.16],[.83,.21],[.77,.89],[.25,.79]],[[.29,.15],[.67,.18],[.92,.76],[.13,.81]],[[.3,.3],[.56,.31],[.57,.62],[.29,.65]]]){
 const quad=q.map(([x,y])=>({x,y}))
 assert.ok(geo.valida(quad))
 for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
  let u=i/10,v=j/10
  const lerp=k=>q[0][k]*(1-u)*(1-v)+q[1][k]*u*(1-v)+q[2][k]*u*v+q[3][k]*(1-u)*v
  const p=geo.mapa(quad,{x:lerp(0),y:lerp(1)})
  assert.ok(Math.hypot(p.x-u,p.y-v)<.0001)
 }
}
assert.ok(!geo.valida(Array(4).fill({x:.32,y:.32})))
const zonas=new Function(src.slice(src.indexOf('function encuadreMano'),src.indexOf(';(()=>'))+'return encuadreMano()')()
function mano(tam,tipo,signo=1,x=.5,y=.5){
 const a=16/9
 const m=Array.from({length:21},()=>({x,y}))
 const punto=(j,u,v)=>m[j]={x:x+u*tam*signo/a,y:y+v*tam}
 punto(0,0,.55)
 for(let i=0;i<4;i++){
  const k=5+i*4,u=(i-1.5)*.255
  punto(k,u,-.41)
  punto(k+1,u,-.73)
  punto(k+2,u,-.92)
  punto(k+3,u,tipo==='palma'?-1.18:-.19)
 }
 punto(2,-.46,-.14);punto(3,-.57,-.48)
 punto(4,-.59,tipo==='pulgar'?-1.16:tipo==='puño'?-.26:-.55)
 return m
}
for(const tam of [.033,.065,.1,.19])for(const s of [-1,1]){
 const [a,b,c]=['palma','pulgar','puño'].map(x=>geo.leer(mano(tam,x,s),16/9))
 assert.ok(a.abierta&&!a.pulgar&&b.pulgar&&!b.abierta&&!c.pulgar&&!c.abierta)
 assert.deepEqual(a.p,b.p)
 const m=mano(tam,'palma',s)
 m[8].x+=.15
 assert.deepEqual(geo.leer(m,16/9).p,a.p)
}
const exploracion=Array.from({length:9},()=>zonas.zona(1280,720))
for(const r of exploracion){
 const [x,y,w,h]=r
 assert.ok(x>=0&&x+w<=1280&&y>=0&&y+h<=720)
 const m=mano(.045,'palma')
 const sim=m.map(p=>({x:(p.x*1280-x)/w,y:(p.y*720-y)/h}))
 const real=zonas.convertir(sim,r,1280,720)
 for(let i=0;i<21;i++)assert.ok(Math.hypot(real[i].x-m[i].x,real[i].y-m[i].y)<1e-6)
 assert.ok(zonas.zona(1280,720)[2]<720)
 zonas.convertir(null,r,1280,720);zonas.convertir(null,r,1280,720)
}
for(const dt of [33,50,66,83,100,125]){
 function barrido(dy,dx,ms,umbral=1){
  const b=geo.movimiento()
  let suma=0
  for(let t=0;t<=ms;t+=dt){
   const p=b.paso({x:.5+dx*t/ms,y:.5+dy*t/ms},t,umbral)
   suma+=p.dy
  }
  return suma
 }
 assert.equal(barrido(.5,0,990),0)
 assert.equal(barrido(-.45,.45,290),0)
 assert.ok(barrido(-.5,.012,300)>.21)
 assert.ok(barrido(.5,.012,300)<-.21)
 assert.equal(barrido(.45,0,360,1.4),0)
 const b=geo.movimiento()
 let t=0
 for(let j=0;j<5;j++)b.paso({x:.5,y:.9-.19*j},t+=dt)
 for(let j=0;j<12;j++)assert.equal(b.paso({x:.5,y:.14+.002*Math.cos(j)},t+=dt).dy,0)
 b.soltar();assert.equal(b.paso({x:.5,y:.8},t+dt).dy,0)
}
const c=geo.seleccion(),boton={},otro={}
assert.ok(!c.cerrar(true,1).clic)
assert.ok(!c.apuntar(boton,2,55,22))
assert.ok(c.apuntar(boton,189,55,22))
c.apuntar(otro,201,64,28)
assert.ok(!c.cerrar(false,240).clic)
let total=0
for(let i=0;i<20;i++){
 let a=c.cerrar(true,300+i*60)
 if(a.clic){total++;assert.equal(a.el,boton);assert.equal(a.x,55)}
}
assert.equal(total,1)
c.apuntar(otro,1700,18,19);c.apuntar(otro,1890,18,19)
c.cerrar(true,1900);c.cerrar(true,2000);assert.equal(c.cerrar(true,2160).el,otro)
console.log('OK · 363 puntos, palma y pulgar a 4 escalas en ambas manos, recortes, 6 frecuencias, apuntado vertical, barridos, reposo y clic único')
