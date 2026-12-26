const fs=require('fs'),src=fs.readFileSync(require('path').join(__dirname,'app.js'),'utf8')
const part=(a,b)=>{let k=src.indexOf(a),l=src.indexOf(b,k);if(k<0||l<0)throw Error(a);return src.slice(k,l)}
const run=`
const cl=x=>Math.min(1,Math.max(0,x)),S=(a,b,p)=>{let k=cl((p-a)/(b-a));return k*k*(3-2*k)}, pi=Math.PI, {cos,sin}=Math, white=0xffffff, baldosin=null,grain=null, plazaSeed=11211, ventanas=[],geo=[],sky={add(){}}
const cajas=[],B=(c,x,y,z,w,h,d,a=0,t=0)=>{if(y+h/2<RS.nivel(RS.desdeMundo(z))-.6||y-h/2>2.19+RS.nivel(RS.desdeMundo(z)))return
let X=(w*Math.abs(cos(t))+d*Math.abs(sin(t)))/2,Z=(d*Math.abs(cos(t))+w*Math.abs(sin(t)))/2
cajas.push([x-X,x+X,z-Z,z+Z])}
const obj=()=>{},archPanel=()=>{},letras=()=>{},inst=(g,...args)=>{if(!g)B(...args)},C=()=>{},bake=()=>{},lienzo=(w,h)=>{if(w===512&&h===512&&!consumido){consumido=true;for(let i=0;i<160;i++)rand()}},tx=()=>({}),mat=()=>{}
const T={Color:class{},BufferAttribute:class{},Float32BufferAttribute:class{},BufferGeometry:class{setAttribute(){}setIndex(){}computeVertexNormals(){}},Mesh:class{},Group:class{add(){}}}
let consumido=false,seed=plazaSeed;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
`+part('const redSuba=', 'function superficieSuba(')+ 'function superficieSuba(){}function aceraBarrio(){}function raya(){}\n'+part('const calles=new T.Group(),lejos','sky.visible=false')+`
const autos=[]
function vehiculo(eje,via,dir,indice,n,fijo=null){autos.push({eje,via,dir,indice,fijo})}
`+part('vehiculo(0,0,-1,0,0,.17)','const flota=')+`

// Envolventes máximas del atrio, claustro y parque. Las otras casas
// proceden de ejecutar directamente los generadores de la página.
cajas.push([-24.76,-8.17,-30.6,7.43],[-8.18,8.22,-6,7.45],[8.19,66,-30,7.81],[-25.82,40.83,18.62,RS.z(58.27)])
for(let x=-26;x<41;x+=.5){let d=RS.curva(x+.25);cajas.push([x,x+.5,16.62+d,19],[x,x+.5,7.44,8.539+d])}cajas.push([-24.31,-8.2,5.02,9.77])
cajas.push([-40.7,-31.5,-80,-41.61])
const sectores=new Map()
function key(x,z){return Math.floor(x/8)*1000+Math.floor(z/8)}
for(const c of cajas){
 for(let i=Math.floor((c[0]-3)/8);i<=Math.floor((c[1]+3)/8);i++)
 for(let j=Math.floor((c[2]-3)/8);j<=Math.floor((c[3]+3)/8);j++){
 const k=i*1000+j;if(!sectores.has(k))sectores.set(k,[]);sectores.get(k).push(c)
 }
}
const sentidos=[0,0,0,0,0];let fallos=0,choques=0,giros=0,saltos=0,prev=[]

const walls=new Set()
function seCruzan(a,b){
 const [x,z,,,t]=a,[X,Z,,,q]=b
 for(let ang of [t,q,t+pi/2,q+pi/2]){
  let radio=k=>2.43*Math.abs(cos(k-ang))+1.12*Math.abs(sin(k-ang))
  if(Math.abs((X-x)*cos(ang)-(Z-z)*sin(ang))>=radio(t)+radio(q))return false
 }
 return true
}
for(let f=0;f<3312;f++){
 const posiciones=autos.map(a=>{
   let [x,y,z,t,pendiente]=RS.coche(a,f/20);if(!Number.isFinite(x+y+z+t+pendiente))throw Error("Coordenadas inválidas")
   if(a.eje===1&&a.via===1&&t< -pi/2-.01&&t>-pi+.01)giros++
   if(a.fijo===null){
    let i=-1
    if(x>-23&&x<38&&z>9&&z<17)i=0
    if(x>-23&&x<38&&z>77.3&&z<85.4)i=1
    if(z>22&&z<74&&x>41&&x<49)i=2
    if((z> -26&&z<7||z>21&&z<74)&&x> -35&&x< -26)i=3
    if(x< -43&&x>-88&&z< -33&&z> -42)i=4
    if(i>=0){
     if((i===2?-sin(t):i===3?sin(t):-cos(t))<.8)throw Error('Contravía en tramo '+i)
     sentidos[i]++
    }
   }
   let C=Math.abs(cos(t)),S=Math.abs(sin(t))
   return [x,z,2.43*C+1.12*S,2.43*S+1.12*C,t]
 })
 for(let i=0;i<posiciones.length;i++){
  const [x,z,w,d]=posiciones[i]
  if(f&&Math.abs(x)<150&&Math.abs(z)<145&&Math.hypot(x-prev[i][0],z-prev[i][1])>.418)saltos++
  for(const [l,r,u,v] of sectores.get(key(x,z))||[]){
   const a=-posiciones[i][4],dx=x-(l+r)/2,dz=z-(v+u)/2,ax=(r-l)/2,az=(v-u)/2
   if(x+w>l&&x-w<r&&z+d>u&&z-d<v&&Math.abs(dx*cos(a)+dz*sin(a))<2.43+ax*Math.abs(cos(a))+az*Math.abs(sin(a))&&Math.abs(-dx*sin(a)+dz*cos(a))<1.12+ax*Math.abs(sin(a))+az*Math.abs(cos(a))&&(walls.add([l,r,u,v].join()),++fallos<3))console.log('muro',autos[i],[x,z,w,d],[l,r,u,v])
  }
  for(let j=0;j<i;j++){
   let b=posiciones[j]
   if(Math.abs(x-b[0])<w+b[2]&&Math.abs(z-b[1])<d+b[3]&&seCruzan(posiciones[i],b)&&++choques<3)console.log('choque',autos[i],autos[j],[x,z,w,d],b)
  }
 }
 prev=posiciones
}
console.log('Muestras en sentido correcto por tramo',sentidos);if(sentidos.includes(0))throw Error('Tramo sin vehículos');console.log([...walls].slice(0,12));console.log({cajas:cajas.length,ventanas:ventanas.length,vehiculos:autos.length,fallos,choques,giros,saltos})
if(fallos||choques||saltos||!giros)throw Error("Revisar vías")
`
new Function(run)()



