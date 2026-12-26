import * as T from './three.js'
const { BoxGeometry, Vector3 }=T;

const _tempNormal = new Vector3();

function getUv( faceDirVector, normal, uvAxis, projectionAxis, radius, sideLength ) {

	const totArcLength = 2 * Math.PI * radius / 4;

	// length of the planes between the arcs on each axis
	const centerLength = Math.max( sideLength - 2 * radius, 0 );
	const halfArc = Math.PI / 4;

	// Get the vector projected onto the Y plane
	_tempNormal.copy( normal );
	_tempNormal[ projectionAxis ] = 0;
	_tempNormal.normalize();

	// total amount of UV space alloted to a single arc
	const arcUvRatio = 0.5 * totArcLength / ( totArcLength + centerLength );

	// the distance along one arc the point is at
	const arcAngleRatio = 1.0 - ( _tempNormal.angleTo( faceDirVector ) / halfArc );

	if ( Math.sign( _tempNormal[ uvAxis ] ) === 1 ) {

		return arcAngleRatio * arcUvRatio;

	} else {

		// total amount of UV space alloted to the plane between the arcs
		const lenUv = centerLength / ( totArcLength + centerLength );
		return lenUv + arcUvRatio + arcUvRatio * ( 1.0 - arcAngleRatio );

	}

}

class RoundedBoxGeometry extends BoxGeometry {

	constructor( width = 1, height = 1, depth = 1, segments = 2, radius = 0.1 ) {

		// ensure segments is odd so we have a plane connecting the rounded corners
		segments = segments * 2 + 1;

		// ensure radius isn't bigger than shortest side
		radius = Math.min( width / 2, height / 2, depth / 2, radius );

		super( 1, 1, 1, segments, segments, segments );

		// if we just have one segment we're the same as a regular box
		if ( segments === 1 ) return;

		const geometry2 = this.toNonIndexed();

		this.index = null;
		this.attributes.position = geometry2.attributes.position;
		this.attributes.normal = geometry2.attributes.normal;
		this.attributes.uv = geometry2.attributes.uv;

		//

		const position = new Vector3();
		const normal = new Vector3();

		const box = new Vector3( width, height, depth ).divideScalar( 2 ).subScalar( radius );

		const positions = this.attributes.position.array;
		const normals = this.attributes.normal.array;
		const uvs = this.attributes.uv.array;

		const faceTris = positions.length / 6;
		const faceDirVector = new Vector3();
		const halfSegmentSize = 0.5 / segments;

		for ( let i = 0, j = 0; i < positions.length; i += 3, j += 2 ) {

			position.fromArray( positions, i );
			normal.copy( position );
			normal.x -= Math.sign( normal.x ) * halfSegmentSize;
			normal.y -= Math.sign( normal.y ) * halfSegmentSize;
			normal.z -= Math.sign( normal.z ) * halfSegmentSize;
			normal.normalize();

			positions[ i + 0 ] = box.x * Math.sign( position.x ) + normal.x * radius;
			positions[ i + 1 ] = box.y * Math.sign( position.y ) + normal.y * radius;
			positions[ i + 2 ] = box.z * Math.sign( position.z ) + normal.z * radius;

			normals[ i + 0 ] = normal.x;
			normals[ i + 1 ] = normal.y;
			normals[ i + 2 ] = normal.z;

			const side = Math.floor( i / faceTris );

			switch ( side ) {

				case 0: // right

					// generate UVs along Z then Y
					faceDirVector.set( 1, 0, 0 );
					uvs[ j + 0 ] = getUv( faceDirVector, normal, 'z', 'y', radius, depth );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
					break;

				case 1: // left

					// generate UVs along Z then Y
					faceDirVector.set( - 1, 0, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'y', radius, depth );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'z', radius, height );
					break;

				case 2: // top

					// generate UVs along X then Z
					faceDirVector.set( 0, 1, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
					uvs[ j + 1 ] = getUv( faceDirVector, normal, 'z', 'x', radius, depth );
					break;

				case 3: // bottom

					// generate UVs along X then Z
					faceDirVector.set( 0, - 1, 0 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'z', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'z', 'x', radius, depth );
					break;

				case 4: // front

					// generate UVs along X then Y
					faceDirVector.set( 0, 0, 1 );
					uvs[ j + 0 ] = 1.0 - getUv( faceDirVector, normal, 'x', 'y', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
					break;

				case 5: // back

					// generate UVs along X then Y
					faceDirVector.set( 0, 0, - 1 );
					uvs[ j + 0 ] = getUv( faceDirVector, normal, 'x', 'y', radius, width );
					uvs[ j + 1 ] = 1.0 - getUv( faceDirVector, normal, 'y', 'x', radius, height );
					break;

			}

		}

	}

}

const $=id=>document.getElementById(id),pi=Math.PI,{cos,sin}=Math,cl=x=>Math.min(1,Math.max(0,x)),S=(a,b,p)=>{let k=cl((p-a)/(b-a));return k*k*(3-2*k)},pulse=(a,b,c,d,p)=>S(a,b,p)*(1-S(c,d,p)),pad=n=>('0'+n).slice(-2)
let seed=10925;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const assets=window.recursos||{},url=k=>assets[k]||k,files=['equipo.webp','logo.png','red_brick_03_diff_1k.jpg',...Array.from({length:18},(_,i)=>'p'+(i+1)+'.webp')]
let imgs={},count=0;const load=Promise.all(files.map(async k=>{let im=new Image;im.src=url(k);try{await im.decode();imgs[k]=im}catch{}count++}))
let tm=performance.now(),ready=false
const oficios=['Front-end Developers','3D Artists','Designers','Illustrators','Project Managers','turistea®.']
function carga(ms){
 let v=Math.min(ready?1:.9*(count+2)/(files.length+2),Math.max(0,(ms-tm)/2700))
 $('cifra').innerText=String(Math.floor(v*100)).padStart(3,'0')
 $('prof').innerText=oficios[Math.floor(v*5)];$('prof').style.fontStyle=v===1?'italic':'normal'
 if(v>.55)$('carga').style.background='#164b68'
 if(v>=1){$('loadtxt').textContent='READY — STEP OUTSIDE THE FRAME';setTimeout(()=>$('carga').style.opacity=0,340)}else requestAnimationFrame(carga)
}
requestAnimationFrame(carga)
const jobs=['Fave1.com','Kakao AI Sail','American Express Germany','FILA Speed Tempo','Smart Keeper','Lumen AI Backbone map','Helping AI Conference 2025','Beat × Frame','LX Trendship 2025','Joguman Studio','HYBE IM — Drimage','Naevis Official','Hanwha Ocean','ASTRA','Lotte Castle Eastpole','Hanwha Space Hub','Samsung Semiconductor','Galaxy Unpacked']
const des=['Interfaz de aplicaciones sobre una página web.','Una travesía visual a través de la inteligencia artificial.','Sistema de páginas para una marca global.','Una zapatilla de competición en movimiento.','Un recorrido virtual en varios idiomas.','Rutas de datos a escala continental.','Identidad digital para un encuentro sobre IA.','Ritmo, forma y movimiento en una interfaz.','Un encuentro entre tendencias y arquitectura.','Historias ilustradas que cobran vida.','Una identidad para un estudio de juegos.','Escenario digital de una artista virtual.','Ingeniería naval en una experiencia interactiva.','Un viaje por un universo de imágenes.','Una maqueta arquitectónica navegable.','Exploración espacial con gráficos en tiempo real.','Catálogo de tecnología para distintos mercados.','Una serie de lanzamientos de dispositivos.']
const years=jobs.map((_,i)=>i<5?'2026':i<11?'2025':i<13?'2024':i<16?'2023':i==16?'2022–23':'2015–22')
const ejercicios=['Plano secuencia de una cuadra','Un minuto en vertical','Vender una idea ante la cámara','Editar una conversación','Diseñar un personaje','Puesta en escena para dos','Entrenar la mirada','Dibujar la fachada de tu casa','Hacer un afiche a dos tintas','Animar un recorrido','Poner voz a una historia','Fondo y figura en movimiento','Ensayar variaciones con IA','Preparar una entrevista','Retrato en cinco planos','Representar el barrio','Muestra de proyectos']
$('lab').innerHTML=ejercicios.map((s,i)=>'<li>'+s+' ↗　<code>'+['#Video #Montaje','#Expresión #Cámara','#Teatro #Escena','#Ilustración #Composición','#Animación #IA'][i%5]+'</code></li>').join('')
$('log').innerHTML=jobs.map((s,i)=>'<li>'+years[i]+' · '+s+'　'+des[i]+'　<code>#Diseño　#WebGL　#Interacción</code></li>').join('')
$('convoca').innerHTML=['Presencia ante cámara y actuación','Video para redes sociales','Ilustración y animación'].map((t,i)=>'<aside>🎬　<b>'+t+'</b><br>　　 '+['Ensaya con alguien más y graba un encuentro.','Monta una pieza para un negocio de tu barrio.','Haz un boceto y dale movimiento.'][i]+'</aside>📌　Fechas y cupos por confirmar.').join('')
const nombres='One Satang Simon Psy Bottle Chloe Girgir Cu Rowan Bibi Dori Peter Aspyn Camila Hye'.split(' '),roles=['Dirección creativa','Ilustración','Actuación','Cámara','Montaje','Animación','Diseño de sonido','Guion','Dirección de arte','Producción','Fotografía','Tecnología','Dibujo','Escenografía','Comunicación']
const filosofia=[['Nos gustan<br>las personas.','Una herramienta sirve cuando alguien descubre qué puede hacer con ella. Por eso empezamos por escuchar a las personas que viven en la cuadra.'],['Ser diferente<br>no es un error.','Una misma frase cambia con una pausa o una mirada. Ensayamos varias formas de contar la misma historia para encontrar una voz propia.'],['Es nuestro<br>trabajo.','De la primera idea al último corte, aprendemos a elegir qué conservar, qué cambiar y cuándo una herramienta de inteligencia artificial puede ayudarnos.']]
$('roll').innerHTML=jobs.map((n,i)=>'<div data-j="'+i+'"><small>'+years[i]+'</small>'+n+(i===17?'<sup> ×20</sup>':'')+'</div>').join('')
$('tics').innerHTML=Array.from({length:5},(_,i)=>'<span>0'+(i+1)+'</span>').join('')
const gto=$('gato')
gto.innerHTML='<svg width="100%" height="100%" viewBox="0 0 90 68"><g fill="none" stroke="#ef9348" stroke-width="10" stroke-linecap="round"><path id="cola" d="M33 47Q9 52 8 26"/><path id="pies" d="M32 46v14m13-15v16m14-15v15"/></g><g fill="#ffa658"><rect x="22" y="31" width="52" height="25" rx="13"/><path d="M52 31L54 6l10 10 10-2L82 5l2 26Q73 50 52 31"/></g><path d="M32 32l4 10m5-11 4 10m6-9 2 10M62 17l2 5m6-6 1 5" stroke="#ca6732" stroke-width="3"/><path d="M64 26v4m14-5v4m-9 2h4l-2 2Z" stroke="#432839" stroke-width="2"/></svg>'
function lienzo(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);return a}
function tx(a){let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const grain=lienzo(240,240,(c,w,h)=>{let b=c.createImageData(w,h);for(let i=0;i<b.data.length;i+=4){let v=rand()*255;b.data.set([v,v,v,255],i)}c.putImageData(b,0,0)})
$('grano').style.backgroundImage='url('+grain.toDataURL()+')'
await Promise.all([load,document.fonts.ready])
const renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:true,powerPreference:'high-performance'}),cam=new T.PerspectiveCamera(50,1,.014,920),room=new T.Scene,space=new T.Scene
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap
const geo=[new T.BoxGeometry(),new T.SphereGeometry(.5,22,16),new T.CylinderGeometry(.5,.5,1,26),new T.ConeGeometry(.5,1,28),new T.PlaneGeometry(),new RoundedBoxGeometry(1,1,1,3,.12),new T.TorusGeometry(.42,.069,10,44)]
const mat=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.84,...props}),lit=(color,props={})=>new T.MeshBasicMaterial({color,...props}),sticker=(a,props={})=>lit(0xffffff,{map:a.isTexture?a:tx(a),...props})
const plain=mat(0xffffff),lam=lit(0xffffff),parts=new Map(),dummy=new T.Object3D()
function obj(g,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,parent=room){
 let q=new T.Mesh(typeof g==='number'?geo[g]:g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz,'YXZ');q.scale.set(w,h,d);parent.add(q);return q
}
function inst(g,col,x,y,z,w,h,d,rx=0,ry=0,rz=0,litup=false){let key=g+(litup?10:0);if(!parts.has(key))parts.set(key,[]);parts.get(key).push([col,x,y,z,w,h,d,rx,ry,rz])}
function bake(parent,sh=true){
 for(let [k,l] of parts){let q=new T.InstancedMesh(geo[k%10],k>=10?lam:plain,l.length)
 l.forEach(([co,x,y,z,w,h,d,a,b,c],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(a,b,c,'YXZ');dummy.scale.set(w,h,d);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,new T.Color(co))})
 q.castShadow=sh&&k<10;q.receiveShadow=k<10;parent.add(q)}parts.clear()
}
const B=(...a)=>inst(0,...a),C=(co,x,y,z,w,h)=>inst(2,co,x,y,z,w,h,w),E=(co,x,y,z,w,h=w,d=w)=>inst(1,co,x,y,z,w,h,d),P=(...a)=>inst(5,...a)
const white=0xfff9ee,blush=0xe9c4bd,lav=0xc3bddd,aqua=0x007b9f,coral=0xd62568,ink=0x29283c,gold=0xd6a058,paper=0xffeee4
const pastel=[white,blush,lav,aqua,0x966ba2,0xf5a7b8,0x7aa6a9],pick=()=>pastel[Math.floor(rand()*pastel.length)]
function letras(txt,w=800,h=240,size=135,color='#125479',bg='',font='Instrument'){return lienzo(w,h,(c)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}c.font=size+'px '+font;c.fillStyle=color;c.textBaseline='middle';c.textAlign='center';c.fillText(txt,w/2,h*.51,w*.94)})}
const radial=tx(lienzo(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);[1,.74,.41,.2,.04,0].forEach((v,i)=>a.addColorStop(i/5,'rgba(255,255,255,'+v+')'));c.fillStyle=a;c.fillRect(0,0,128,128)}))
const shadow=lit(0x4e3d60,{map:radial,transparent:true,opacity:.56,depthWrite:false}),glow=lit(0xffc774,{map:radial,transparent:true,opacity:.58,blending:T.AdditiveBlending,depthWrite:false})
const shade=(x,y,z,w,h)=>obj(4,shadow,x,y,z,w,h,1,-pi/2)
const ambience=new T.HemisphereLight(0xfff4fe,0xc8badd,1.8);room.add(ambience)
const sun=new T.DirectionalLight(0xffe0bc,2.04);sun.position.set(16,24,16);room.add(sun)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-19,right:19,top:21,bottom:-19,far:85});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00028;sun.shadow.normalBias=.016
const fill=new T.DirectionalLight(0xb6c4ff,1.14);fill.position.set(1,4,6);room.add(fill)
room.background=new T.Color(0xe3dff3);room.fog=new T.FogExp2(0xe5dbec,.013)
function lamp(x,y,z,w){inst(1,0xfff9e5,x,y,z,w,w,w,0,0,0,true);obj(4,glow,x,y,z+.1,w*3,w*3)}
function plant(x,y,z,h){
 C(white,x,y+.142*h,z,.31*h,h*.286);C(0x765663,x,y+.279*h,z,.27*h,.02);C(0x699883,x,y+.55*h,z,.025*h,h*.57)
 for(let i=0;i<16;i++){let a=i*2.4,r=(.079+rand()*.065)*h;inst(1,[0x739997,0x96b49e,0xc3cfb7][i%3],x+r*sin(a),y+(.36+i*.039)*h,z+r*cos(a),.125*h,.31*h,.045*h,.99,a)}
 shade(x,y+.012,z,.67*h,.51*h)
}
function archShape(w,h,t){
 let r=w/2,path=new T.Shape();path.moveTo(-r,0);path.lineTo(-r,h-r);path.absarc(0,h-r,r,pi,0,true);path.lineTo(r,0);path.lineTo(r-t,0);path.lineTo(r-t,h-r);path.absarc(0,h-r,r-t,0,pi,false);path.lineTo(-r+t,0);return new T.ExtrudeGeometry(path,{depth:.13,bevelEnabled:false,curveSegments:28})
}
function archPanel(w,h){let r=w/2,s=new T.Shape;s.moveTo(-r,0);s.lineTo(-r,h-r);s.absarc(0,h-r,r,pi,0,true);s.lineTo(r,0);s.lineTo(-r,0);return new T.ShapeGeometry(s)}
const brick=tx(imgs['red_brick_03_diff_1k.jpg']);brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(6,2)
const estuco=tx(lienzo(960,960,(c,w,h)=>{
 c.drawImage(brick.image,0,0,w,h)
 c.fillStyle='#ffdfcde0';c.fillRect(0,0,w,h)
}))
estuco.wrapS=estuco.wrapT=T.RepeatWrapping;estuco.repeat.set(5,1.8)
const ladrillo=mat(0xf8e4e2,{map:estuco,emissive:0xb98592,emissiveIntensity:.11,bumpMap:brick,bumpScale:.003})
let muro=obj(0,ladrillo,0,2.8,-5.19,16.25,5.65,.23);muro.receiveShadow=true
B(0xc2bad3,0,-.11,-.55,16.25,.22,9.7);B(white,0,5.65,-.4,16.4,.2,10)
// Vigas vistas y vanos con dintel curvo
for(let i=0;i<5;i++){
 let z=-4.65+i*2.13
 B(0xe3dada,0,5.362,z,16.07,.433,.385)
 B(0xc0b2c2,0,5.52,z+.21,16.07,.079,.078)
 B(white,0,5.178,z,16.07,.055,.407)
}
B(0xe5b8a8,8.1,2.8,-.56,.25,5.6,9.7)

for(let i=0;i<3;i++){
 let x=-4.89+2.48*i,y=3.58+.114*(i%2)
 C(ink,x,(y+5.57)/2,-.64,.017,5.57-y);lamp(x,y,-.64,.363)
 C(gold,x,y+.19,-.64,.075,.059)
}
const movil=new T.Group;room.add(movil);movil.position.set(.38,5.4,-2.81)
obj(2,mat(ink),0,-.465,0,.012,.93,.012,0,0,0,movil)
for(let i=0;i<4;i++){
 let y=-.9-.293*i,x=.49-i*.067
 obj(2,mat(ink),0,y,0,.012,2*x,.012,0,i*1.18,pi/2-.06,movil)
 for(let k of [-1,1]){
  obj(2,mat(ink),x*k*cos(i*1.18),y-.109+.019*k,-x*k*sin(i*1.18),.008,.235,.008,0,0,0,movil)
  obj(2,mat([0xffad89,0x497cb9,0x87b7bf,0xf285af,0xffc749][i+(k>0)]),x*k*cos(i*1.18),y-.265,-x*k*sin(i*1.18),.173,.021,.173,pi/2,i*.7,0,movil)
 }
}
for(let [x,z,r,col] of [[-7.07,1.52,.506,0xa093c5],[-6.31,1.75,.314,0xfaad9d],[-7.12,-1.57,.42,0xffcaad]]){
 torno([[.56,0],[.93,.48],[1,.96],[.94,1.32],[.54,1.73],[.47,2.08],[.56,2.13],[.56,2.2],[.443,2.18],[.436,1.75]].map(q=>q.map(v=>v*r)),col,x,0,z,room,{roughness:.37})
 C(0x59445b,x,1.878*r,z,.91*r,.01)
 shade(x,.012,z,3.8*r,2.72*r)
}
for(let i=0;i<10;i++){
 let a=i*2.4,r=.28+i*.032,dy=.905+.109*i
 let u=-7.12+r*sin(a),v=-1.57+r*cos(a)
 inst(2,0x517459,(-7.12+u)/2,.752+dy*.5,(-1.57+v)/2,.015,Math.hypot(r,dy),.015,Math.atan(r/dy),a)
 inst(1,[0x417466,0x72a579,0x92bc99][i%3],u,.797+dy,v,.312,.816,.049,.92,a,.12)
}

// Mesa, terrazo y portátil
bake(room)
const inicioMesa=room.children.length,primerPlano=new T.Group()
const terrazo=tx(lienzo(1600,650,(c,w,h)=>{c.fillStyle='#f2e6e7';c.fillRect(0,0,w,h);for(let i=0;i<5040;i++){let x=rand()*w,y=rand()*h,r=rand()**3*15+1.2;c.fillStyle=['#acd3da','#d9b1c4','#dba5af','#8caec9','#8cc5cc','#c3b7da','#444363'][i%7];c.globalAlpha=.24+.65*rand();c.beginPath();for(let j=0;j<5;j++)c.lineTo(x+cos(j*1.22)*r*rand(),y+sin(j*1.22)*r);c.fill()}}))
let mesa=obj(0,mat(white,{map:terrazo,roughness:.46,bumpMap:terrazo,bumpScale:.0015}),0,.78,0,6.42,.15,2.48);mesa.receiveShadow=true
for(let k of [-1,1]){B(blush,2.16*k,.38,0,.55,.79,2.22);for(let j=-1;j<2;j++){let x=1.64*j;C(j===0?aqua:lav,x,.42,k*1.76,.65,.125);torno([[.275,0],[.293,.026],[.122,.209],[.267,.351]],j?lav:0x85c0c8,x,.007,k*1.76)}}
shade(0,.009,0,8.6,4.2)
P(ink,0,.878,.29,.92,.034,.631);P(ink,0,1.157,0,.925,.594,.039)
B(0x47445a,0,.9,.252,.837,.012,.32);for(let j=0;j<5;j++)for(let k=0;k<14;k++)B(ink,(k-6.5)*.0575,.909,.129+j*.059,.052,.01,.051)
B(0x514f60,0,.9,.502,.299,.007,.147)
const lap=tx(lienzo(960,600,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#ededf2';c.fillRect(0,0,w,34);c.fillStyle='#383942';c.font='bold 24px Geist';c.fillText('Turistea With Us',323,88);for(let i=0;i<13;i++){c.fillStyle=i%5?'#c8c9cc':'#878596';c.fillRect(325,114+i*31,135+rand()*185,5)}c.fillStyle='#eee';c.fillRect(320,390,328,48);c.fillStyle='#343941';c.font='bold 19px Geist';c.fillText('¿Quieres participar?',324,337);c.fillText('Contacto',324,477);c.font='14px Geist';c.fillText('Turistea With Us · El Rincón, Suba',324,511);c.fillText('Bogotá, Colombia',324,538);c.fillText('Convocatoria en preparación.',348,420);c.fillStyle='#00789d';c.fillRect(0,0,960,5);for(let j=0;j<3;j++){c.fillStyle=['#ed665e','#f1c749','#78bd65'][j];c.beginPath();c.arc(17+j*16,20,5,0,pi*2);c.fill()};c.fillStyle='#d8e0e3';c.fillRect(0,566,w,34);for(let i=0;i<17;i++){c.fillStyle='#'+pick().toString(16);c.fillRect(302+i*21,572,17,17)}}))
const macScreen=obj(4,sticker(lap),0,1.157,.021,.875,.548),sheet=tx(lienzo(16,16,c=>{c.fillStyle='#fff';c.fillRect(0,0,16,16)}))
// Al almuerzo. Los perfiles se tornean alrededor de Y, con el origen en la mesa.
function torno(perfil,color,x,y,z,parent=room,props={}){
 const g=new T.LatheGeometry(perfil.map(([r,h])=>new T.Vector2(r,h)),48)
 return obj(g,mat(color,{side:T.DoubleSide,...props}),x,y,z,1,1,1,0,0,0,parent)
}
function filete(x,y,z,d,t,color){
 const grosor=t*.067
 obj(new T.TorusGeometry(d/2,grosor,8,48),mat(color,{roughness:.33}),x,y,z,1,1,1,pi/2)
}
const cafe=-.94, vidrio=-2.15, sopa=-1.55
function pocillo(x,z){
 const azul=0x005479
 C(white,x,.874,z,.46,.035);filete(x,.893,z,.384,.08,azul)
 torno([[.067,0],[.105,.035],[.124,.167],[.131,.197],[.117,.197],[.107,.15]],white,x,.892,z,room,{roughness:.27})
 inst(6,azul,x+.138,1,z,.164,.175,.183)
 filete(x,1.087,z,.25,.19,azul)
 C(0x371913,x,1.067,z,.228,.014)
 filete(x,1.075,z,.207,.098,0xbe773f)
 for(let j=0;j<14;j++)E(0xefc079,x+.094*cos(j*.22),1.076,z+.094*sin(j*.22),.005+j%4*.002,.003,.006)
 for(let j=0;j<18;j++){let a=j*pi/9;inst(1,j%3?azul:coral,x+.117*sin(a),1,z+.117*cos(a),.022,.061,.009,0,a,.45)}
 shade(x,.857,z,.69,.58)
}
// Tres almuerzos. Las piezas comparten el punto de apoyo, no el tamaño.
function mini(x,z,s,ox,oz,fn){
 const inicio=room.children.length,g=new T.Group
 fn()
 for(let o of room.children.slice(inicio))g.add(o)
 bake(g,false)
 g.scale.setScalar(s)
 g.position.set(x-s*ox,.856*(1-s),z-s*oz)
 room.add(g)
 return g
}
bake(room)
mini(-1.05,-.76,.557,cafe,.41,()=>pocillo(cafe,.41))
mini(1.49,.68,.567,cafe,.41,()=>pocillo(cafe,.41))
const menus=[mini(-1.466,-.05,.489,sopa,-.16,()=>{
 const x=sopa,z=-.16, barro=0x793523, miel=0xd77d38
 C(0xaf6344,x,.868,z,.91,.022)
 for(let i=0;i<4;i++)filete(x,.883,z,.876-i*.048,.101,i%2?0x84402c:0xd99b5d)
 torno([[.18,0],[.25,.008],[.315,.07],[.355,.174],[.367,.226],[.346,.238],[.326,.205],[.317,.173]],barro,x,.882,z,room,{roughness:.28})
 for(let s of [-1,1])inst(6,barro,x+.371*s,1.046,z,.174,.234,.25,pi/2)
 filete(x,1.108,z,.71,.235,miel);filete(x,1.075,z,.72,.085,0xffd689)
 C(0xedb757,x,1.063,z,.647,.024)
 for(let i=0;i<68;i++){
  let a=i*2.4,r=.294*Math.sqrt(i/68),u=x+r*cos(a),v=z+r*sin(a)
  if(i%7===0)P(i%2?0xffdf8b:0xffefbb,u,1.076,v,.069,.045,.08,0,a)
  else if(i%3===0)inst(1,0xffefd4,u,1.09,v,.091,.02,.022,0,a*.2)
  else E(i%2?0x4d722c:0x94a33f,u,1.084,v,.031,.012,.021)
 }
 // Mazorca, hojas de guasca y alcaparras
 for(let j=-3;j<=3;j++)for(let k=0;k<10;k++){
  let a=k*pi/9
  E((j+k)%3?0xffc019:0xffdd45,x-.123+j*.038,1.088+.093*sin(a),z-.092+.091*cos(a)+j*.01,.042,.041,.053)
 }
 for(let i=0;i<12;i++){let a=i*2.4;inst(1,i%2?0x43823c:0x77aa25,x+.104+.04*sin(a),1.12,z+.081+.04*cos(a),.047,.027,.096,.34,a)}
 for(let i=0;i<6;i++)E(0x585126,x-.12+.052*cos(i*2.3),1.102,z+.14+.035*sin(i*2.3),.036)
 shade(x,.857,z,1.2,1.18)
})]
mini(-1.278,.551,.487,-1.527,.654,()=>{
 B(0xfff1d1,-1.527,.864,.654,.67,.012,.267,0,-.17)
 for(let i=0;i<3;i++)B([0xe99528,0x226383,0xc24343][i],-1.528,.872,.552+i*.02,.66,.002,.011,0,-.17)
 const metal=mat(0xd1dae0,{roughness:.23,metalness:.34})
 obj(1,metal,-1.742,.899,.615,.216,.039,.136,0,-.17)
 obj(5,metal,-1.416,.894,.67,.487,.022,.045,0,-.17)
})
mini(-1.765,.61,.504,vidrio,.421,()=>{
 const x=vidrio,z=.421
 const glass={roughness:.15,opacity:.24,transparent:true,depthWrite:false}
 torno([[.11,0],[.115,.04],[.148,.457],[.144,.48],[.136,.48],[.103,.047]],0xaef3ff,x,.86,z,room,glass)
 torno([[.107,0],[.13,.322],[0,.322]],0xe3e877,x,.906,z,room,{roughness:.31,transparent:true,opacity:.82})
 const glint=mat(0xdeffff,{...glass,opacity:.46})
 for(let i=0;i<14;i++){
  let a=i*pi/7
  obj(5,glint,x+.128*sin(a),1.072,z+.128*cos(a),.013,.366,.012,.074,a)
 }
 for(let i=0;i<5;i++)obj(5,glint,x+.072*cos(i*2.4),1.231,z+.074*sin(i*2.4),.086,.084,.088,.3,i,.5)
 filete(x,1.34,z,.284,.072,0xe4ffff);filete(x,.885,z,.225,.149,0xafced5)
 inst(2,aqua,x+.059,1.278,z,.017,.428,.017,0,0,-.195)
 // Rodaja de limón
 let u=x-.104
 for(let [d,c,k] of [[.198,0x679326,0],[.175,0xfff9bf,1],[.154,0xd8eb56,2]])inst(2,c,u,1.327,z+.066+.003*k,d,.025,d,pi/2)
 for(let i=0;i<4;i++)B(0xfff6bd,u,1.327,z+.087,.16,.006,.005,0,0,i*pi/4)
 shade(x,.859,z,.54,.53)
})
for(let n of [1,2])menus.push(mini(-1.466,-.05,1,0,0,()=>{
 shade(0,.857,0,.71,.68)
 torno([[0,0],[.17,0],[.243,.029],[.253,.041],[.242,.048],[.156,.024],[0,.024]],white,0,.857,0)
 filete(0,.902,0,.481,.07,n===1?aqua:coral)
 filete(0,.893,0,.427,.05,gold)
 if(n===1){
  C(0xe49335,0,.912,0,.373,.056)
  C(0xfac561,0,.942,0,.361,.01)
  for(let i=0;i<42;i++){let a=i*2.4,r=Math.sqrt(i/42)*.171;E(i%3?0xb96028:0xffe5ac,r*cos(a),.949,r*sin(a),.012,.004,.018)}
  for(let i=0;i<9;i++)E(0xfff8db,.044*cos(i*.72),.955,.05*sin(i*.72),.17,.025,.151)
  E(0xff9708,-.017,.982,.005,.12,.061,.12)
  for(let i=0;i<18;i++)P(i%4?0xdf4623:0x57a431,.141*cos(i*.195),.967,.123*sin(i*.195),.033,.02,.026,0,i)
 }else{
  for(let i=0;i<8;i++)inst(1,i%2?0x668434:0x386237,.098*cos(i*.78),.924,.098*sin(i*.78),.142,.018,.32,.21,pi/2-i*.78)
  E(0xe4ad57,0,.954,0,.33,.108,.273)
  for(let i=0;i<12;i++){let a=i*1.81;P([0xec671f,0xffdd98,0xe09e6b,0x629546][i%4],.098*cos(a),1.004,.084*sin(a),.053,.022,.034,0,i)}
  E(white,-.019,1.026,0,.1,.02,.124);E(0xffb42f,-.019,1.037,0,.058,.009,.065)
 }
}))
// Apuntes a mano. Cada letra tiene su propio trazo a escala de cuadrícula.
const tintaMano={
 a:'M8 5C4 1 0 7 1 11Q2 15 8 7M8 4Q7 13 10 12',
 b:'M2 0L1 12C3 1 11 3 9 8Q7 14 2 12',
 c:'M8 5C4 1 -2 11 3 12Q6 13 9 10',
 d:'M8 5C4 1 -1 10 2 12Q6 13 8 6L9 0Q7 11 9 12',
 e:'M1 9C12 8 9 1 4 5C-2 10 2 15 9 11',
 f:'M2 16Q2 -3 8 1M0 6L7 5',
 g:'M8 5C2 1 -1 13 3 12Q6 12 8 6Q9 19 1 16',
 h:'M2 0L1 12Q9 -3 8 11L9 12',
 i:'M3 5L2 12M3 1L3.3 1',
 j:'M6 4Q7 20 0 16M6 1L6.2 1',
 k:'M2 0L1 12M8 4L2 9L9 13',
 l:'M3 0Q1 12 3 12',
 m:'M1 5L1 12Q6 -3 7 12Q12 -2 13 12',
 n:'M1 4L1 12Q8 -3 9 12',
 o:'M6 4C0 3 -1 13 5 12C11 11 9 4 5 4',
 p:'M2 4L1 16M2 7C11 -3 13 13 2 12',
 q:'M8 5C1 2 -1 13 4 12Q7 11 8 5L8 16',
 r:'M1 5L1 12Q2 4 8 4',
 s:'M8 5Q3 2 1 6Q1 7 6 9Q11 13 1 12',
 t:'M5 1Q1 16 9 11M1 6L8 5',
 u:'M1 4Q0 20 8 6L8 4L9 12',
 v:'M1 5L4 12L9 4',
 y:'M1 5Q2 18 9 4Q9 17 2 16',
 z:'M1 5L9 4L1 12L10 11',
 A:'M0 12L6 0L11 12M2 8L9 7',
 E:'M9 0L1 1L1 12L10 11M2 6L8 6',
 L:'M2 0L1 12L10 12',
 M:'M0 12L2 0L7 8L13 0L14 12',
 S:'M9 2C4 -1 -2 3 4 6C16 11 3 14 0 11',
 T:'M0 1L12 0M6 1L5 12',
 U:'M1 0C-1 16 11 16 11 1',
 V:'M0 1L5 12L11 0',
 '¿':'M5 5L5 5.3M5 8C5 11 -1 10 1 15Q4 19 9 14',
 '?':'M1 3C3 -3 13 1 6 6L5 8M5 12L5 12.3',
 '.':'M2 12L2.3 12'
}
// Bitácora de Suba. Las tres cabeceras son dibujos en tinta, con una segunda
// pasada de pincel sobre los trazos descendentes.
const rotulos=[
 ['M7 32C32 59 84 -2 57 10C42 18 39 115 6 118C-5 97 52 122 83 111M97 75C71 47 47 138 80 109L103 68Q81 139 128 94 M196 78C207 44 167 67 158 97S188 121 216 87M222 63C200 144 233 113 260 62Q232 144 289 88M316 75C300 40 256 115 281 116Q296 117 320 65Q297 149 352 87M380 71C372 42 325 101 346 115C370 129 400 4 412 11Q369 138 405 106L429 64M423 107Q426 68 464 64L451 82M508 75C495 41 446 112 475 117Q489 117 511 65C486 140 538 110 570 72','M49 34Q39 88 25 104M98 75L92 106M179 69Q162 80 161 104M220 71L213 100M256 72L249 106M314 76L307 106M390 69L380 104M428 78L422 103M506 77L500 106'],
 ['M-3 123Q123 -87 82 112M2 89Q67 73 108 78M103 91C160 59 181 -34 140 24C117 57 83 173 158 94M186 67Q174 169 239 68Q236 106 264 74M263 70C234 164 289 100 305 63Q278 151 349 86M331 98C388 92 385 46 351 75C309 117 368 149 413 64C451 -13 405 4 387 91Q376 144 448 82M458 67C424 63 410 129 444 116C483 104 477 46 448 74Q473 109 513 66','M88 28L81 111M138 33Q115 78 113 104M187 75L191 107M263 72L256 100M302 75L296 102M346 78L334 104M400 52L387 103M440 78L429 103'],
 ['M0 50Q74 -27 40 44C-36 184 76 130 127 19Q66 180 153 78M150 66L135 116Q186 26 180 88C162 133 202 110 218 84M260 25C215 120 219 141 279 85M211 63L305 53M286 68Q247 157 324 81M302 28L298 32M324 65L304 117Q367 23 351 95C345 135 381 106 410 51M424 20C371 129 392 137 455 81M375 64L478 53M486 66C436 58 426 139 469 113C513 82 477 37 468 74Q502 102 544 63','M42 43Q9 107 34 117M116 47L98 104M148 75L137 110M175 82L172 104M250 51L231 103M280 76L271 104M319 78L307 110M352 80L346 105M417 39L397 101M460 75L447 98']
]
const relatos=[
 ['La cuadra','El Rincón',['la tienda','el parque','la casa azul'],'nos vemos aquí'],
 ['Al vuelo','los cerros',['una vara','dos pliegues','mucho hilo'],'suelta un poco'],
 ['Un tinto','la pausa',['agua al fuego','café molido','dos pocillos'],'uno para ti']
]
const tintaCuaderno={...tintaMano,R:'M1 12L2 1C14 -2 12 7 2 7L10 13','í':'M3 5L2 12M2 2L6 -1','é':tintaMano.e+'M4 2L9 -1','ó':tintaMano.o+'M4 2L9 -1'}
const azulPapel='#143c52',frambuesa='#c91457',mar='#007b94',miel='#e98536',hoja='#fff8e9'
function pluma(c,d,color=azulPapel,w=6,f){
 const p=new Path2D(d)
 if(f){c.fillStyle=f;c.fill(p)}
 c.lineCap=c.lineJoin='round'
 if(w){c.lineWidth=w;c.strokeStyle=color;c.stroke(p)}
}
function mano(c,s,x,y,esc,col=azulPapel,ang=0){
 c.save();c.translate(x,y);c.rotate(ang);c.scale(esc,esc)
 for(let i=0;i<s.length;i++){
  const ch=s[i],a=i*3.29+y
  if(tintaCuaderno[ch]){
   c.save();c.translate(0,.52*sin(a));c.rotate(.059*cos(2.7*a));c.transform(1,0,-.104,1+.07*sin(a*4),0,0)
   pluma(c,tintaCuaderno[ch],col,1.65+.19*cos(a));c.restore()
  }
  c.translate(ch===' '?6:'ilí'.includes(ch)?5.4:ch==='m'?15:10.6,0)
 }
 c.restore()
}
function sello(c,x,y,r,col,oscuro=azulPapel){
 c.save();c.translate(x,y)
 for(let k=0;k<13;k++){c.rotate(2*pi/13);pluma(c,'M0 '+r*1.23+'l0 '+(r*(.35+.15*sin(k))),col,.096*r)}
 c.fillStyle=col;c.beginPath();c.arc(0,0,r,0,2*pi);c.fill()
 c.scale(r/50,r/50);pluma(c,'M-14 -8l-1 8M16 -8l-1 8M-17 13Q0 32 19 11',oscuro,5);c.restore()
}
function postal(c,j){
 const p=(d,f,w=6,col=azulPapel)=>pluma(c,d,col,w,f)
 const t=(d,col=azulPapel,w=4)=>p(d,null,w,col)
 c.save();c.rotate(-.027)
 if(j===0){
  // Tienda de esquina, alero de lona y cables.
  p('M85 319L86 87L320 53L496 111L493 317Z','#ffddaa')
  p('M320 54L318 320L493 316L497 110Z','#e98959')
  p('M67 95L66 66L321 29L512 94L511 121L321 67Z',hoja)
  t('M322 29L320 68M99 111L97 165L162 154L166 101ZM131 107L130 159M218 94L218 149L284 141L284 85ZM247 89V144M353 95L351 144L394 159L395 108ZM432 120L431 172L474 182V132Z',azulPapel,7)
  p('M113 315V223L207 217V316ZM225 227L295 220L296 317L226 318Z',mar)
  t('M131 242L191 237M130 263L190 259M252 251L250 274M266 245L265 264',hoja,5)
  p('M83 173L321 149L335 201L53 227Z',hoja)
  for(let k=0;k<5;k++){c.save();c.translate(85+k*50,173-k*5);p('M0 0L26 -2L15 48L-18 53Z',frambuesa,0);c.restore()}
  t('M51 227L335 201M335 202L320 151M363 207L477 230L475 279L359 264Z',azulPapel,5)
  mano(c,'pan',377,218,2.4,azulPapel,.14)
  t('M21 325L570 316M106 340L276 336M484 330L537 329M28 79L35 314M5 96L53 88M30 92Q103 133 199 47M323 34Q457 104 563 41M321 34Q434 106 564 58M424 63q11 -9 19 3q6 -10 15 -3')
  p('M21 312L15 270L65 268L56 314Z',miel)
  t('M39 269Q-8 195 24 216Q42 230 41 263Q51 200 67 226Q71 243 45 269M46 259Q92 224 70 256L54 266',mar,7)
  // Un gato espera sobre el andén.
  p('M364 316Q347 293 364 275L365 256L380 266L397 254L400 280Q429 305 415 316Z',hoja,5)
  t('M413 311Q451 309 428 282M373 278l1 2M391 278v2',azulPapel,6)
 }else if(j===1){
  p('M0 281Q93 226 160 277Q301 197 454 251L572 229L573 293L1 316Z','#9bd2c0',4)
  t('M10 310L109 303L153 282L236 311L310 279L485 304L561 289M30 327L503 323',azulPapel,6)
  p('M143 79L335 7L439 126L249 250Z',miel)
  p('M143 79L308 106L335 7Z',frambuesa)
  p('M308 106L440 126L249 250Z',mar)
  t('M143 79L440 126M335 7L249 250M248 250C62 213 157 102 25 175M309 105Q281 212 494 279M424 39Q460 12 542 47M467 50L547 72')
  for(let [x,y] of [[190,225],[132,171],[71,164]]){c.save();c.translate(x,y);c.rotate(.62);p('M-16 -18L18 13L23 -11L-20 16Z',frambuesa,3);c.restore()}
 }else{
  p('M68 277C54 200 514 222 514 267C525 356 88 354 68 277Z','#bee4db')
  p('M383 136C558 65 495 289 372 245L375 217C463 221 483 121 386 170Z',hoja)
  p('M130 127Q133 298 266 300Q394 308 405 130Z',hoja)
  p('M130 125C125 59 405 77 405 130C398 177 128 176 130 125Z','#813c2a')
  t('M139 171Q248 220 394 177M160 218Q254 269 372 231',mar,10)
  t('M206 107C177 80 256 65 211 31M270 119C245 91 322 55 271 2M339 119Q311 103 351 69',azulPapel,6)
  t('M248 214Q267 245 288 213M251 203v2M278 205v2M19 273L50 275M460 320L572 311',frambuesa,6)
  p('M54 178Q-7 205 54 245Q108 227 54 178Z',miel);t('M54 180Q38 201 56 243')
 }
 c.restore()
}
function papelFibra(c,w,h,id){
 let s=5291+id
 const dado=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
 c.save()
 for(let i=0;i<w*h/34;i++){
  c.fillStyle=i%2?'rgba(65,36,11,.069)':'rgba(255,255,235,.24)'
  c.fillRect(w*dado(),h*dado(),1+dado()*4,.5+dado()*2.2)
 }
 c.restore()
}
const libretas=relatos.map(([nombre,lugar,lista,nota],j)=>tx(lienzo(1536,928,(c,w,h)=>{
 c.fillStyle=hoja;c.fillRect(0,0,w,h)
 for(let x=40;x<w;x+=29)for(let y=39;y<h;y+=29){c.fillStyle='#36698528';c.fillRect(x,y,2.6,2.6)}
 const p=(d,col=azulPapel,l=4)=>pluma(c,d,col,l)
 const tipo=(s,x,y,n,col=azulPapel)=>{c.fillStyle=col;c.font='500 '+n+'px Mono,monospace';c.fillText(s,x,y)}
 tipo('SUBA    /    BOGOTÁ',78,88,28)
 tipo('Nº 0'+(j+1),548,88,27,frambuesa)
 p('M78 112L658 111M856 111L1455 110',azulPapel,2.5)
 c.save();c.translate(77,189);c.rotate(-.058)
 p(rotulos[j][0],azulPapel,12);p(rotulos[j][1],azulPapel,19)
 p('M8 157Q195 132 465 150M152 163Q295 150 375 156',frambuesa,6)
 c.restore()
 mano(c,lugar,91,365,4.2,mar,-.024)
 sello(c,613,368,41,miel)
 c.save();c.translate(82,464);postal(c,j);c.restore()
 tipo('TURISTEA   /   APUNTES DE CAMPO',81,874,22)
 tipo(['EL PASEO','PARA VOLAR','LA RECETA'][j],862,87,28,frambuesa)
 // Sello postal con los cerros y matasellos.
 c.save();c.translate(1335,57);c.rotate(.107)
 c.fillStyle='#ffebca';c.fillRect(-18,-18,145,159);c.setLineDash([5,7]);p('M-17 -17H127V141H-17Z',frambuesa,4);c.setLineDash([])
 pluma(c,'M-3 95L33 41L61 72L85 52L112 94V116H-3Z',mar,4,mar);sello(c,78,18,19,miel)
 for(let i=0;i<3;i++)p('M-104 '+(69+i*14)+'q32 -13 67 0t67 0',azulPapel,3)
 c.restore()
 lista.forEach((s,i)=>{
  let y=222+i*149
  c.save();c.translate(918,y+35);c.rotate(.07*cos(i*2))
  p('M-33 2C-32 -44 32 -43 34 -1C35 47 -35 43 -33 2Z',frambuesa,5);tipo(String(i+1),-12,15,42,frambuesa);c.restore()
  mano(c,s,987,y,Math.min(7.4,392/(s.length*10.1)),azulPapel,-.037+.024*sin(i*4))
  p('M878 '+(y+103)+'q291 -6 540 -3','#579aad94',3)
 })
 c.save();c.translate(892,704);c.rotate(-.051)
 pluma(c,'M0 20L472 14L463 91L-6 93Z',null,0,'#ffd88b')
 mano(c,nota,16,28,j===2?3.68:3.03,azulPapel)
 p('M470 132Q554 131 534 69L545 80M534 69L522 85',frambuesa,6);c.restore()
 tipo('0'+(2*j+2),1413,878,26)
 papelFibra(c,w,h,j)
 let grad=c.createLinearGradient(0,0,w,0)
 ;[[0,.047],[.33,0],[.46,.035],[.493,.175],[.5,.36],[.502,.15],[.52,.035],[.64,0],[1,.046]].forEach(([k,v])=>grad.addColorStop(k,'rgba(70,32,33,'+v+')'))
 c.fillStyle=grad;c.fillRect(0,0,w,h)
 for(let i=0;i<5;i++)p('M768 '+(70+i*180)+'l0 46','#7c514e',3)
})))

const hojas=new T.PlaneGeometry(.916,.623,80,14)
const arruga=hojas.attributes.position
for(let i=0;i<arruga.count;i++){const u=Math.abs(arruga.getX(i))/.458,v=arruga.getY(i)/.312;arruga.setZ(i,.019*Math.sin(pi*u**.6)-.002*u+.006*u**6*v**4+.0018*sin(u*11+v*3))}
hojas.computeVertexNormals()
const libreta=obj(hojas,mat(white,{map:libretas[0]}),-2.38,.884,-.026,1,1,1,-pi/2,-.061)
P(0x124d5c,-2.38,.863,-.026,.947,.014,.65,0,-.061)
for(let i=0;i<4;i++)B(i%2?0xfff1d2:0xe3ceaf,-2.38,.872+i*.003,-.026,.918-.002*i,.003,.622-.001*i,0,-.061)
B(coral,-2.573,.869,.325,.042,.002,.099,0,-.16)
shade(-2.44,.859,.398,.67,.087)
for(let [x,len,color,diam] of [[0,.396,0x00789c,.026],[.203,.031,gold,.028],[.237,.043,0xff7a89,.026],[-.204,.04,0xe3b37e,.023],[-.233,.017,ink,.012]]){
 inst(2,color,-2.419+x,.872,.399-x*.146,diam,len,diam,0,.146,pi/2)
}
const gx=-2.833,gz=-.794
shade(gx,.858,gz,.62,.456)
C(0x8a5031,gx,.883,gz,.336,.051);C(gold,gx,.91,gz,.311,.023)
filete(gx,.886,gz,.332,.071,0xffcf77)
C(white,gx,.931,gz,.262,.037)
B(0xffbb56,gx,.995,gz,.116,.104,.104)
for(let k of [-1,1])B(coral,gx+k*.035,1.063,gz,.105,.016,.142,0,0,-k*.58)
B(aqua,gx, .975,gz+.053,.028,.056,.004)
for(let k of [-1,1])inst(3,0x478371,gx+k*.088,1,gz-.016,.073,.164,.077)
obj(1,mat(0xbbe7ff,{transparent:true,opacity:.263,roughness:.094,depthWrite:false}),gx,1.057,gz,.377,.377,.377)
obj(1,lit(white,{opacity:.74,transparent:true}),gx-.053,1.154,gz+.143,.032,.074,.014,-.62,-.42,-.39)
for(let i=0;i<52;i++){
 const a=i*2.39996,dy=.253*((i*31)%52)/52-.097,r=Math.sqrt(.172**2-dy*dy)
 inst(1,white,gx+r*sin(a),1.059+dy,gz+r*cos(a),.005,.005,.005,0,0,0,true)
}
const brilloGlobo=obj(4,lit(0xffdbbf,{map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),gx,.858,gz-.121,.806,.75,1,-pi/2)
bake(room,false)

const vapor=[]
for(let j=0;j<9;j++){
 let q=new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,depthWrite:false,color:0xfff8ef}))
 room.add(q);vapor.push(q)
}
function vaporMesa(t){
 vapor.forEach((q,i)=>{
  let u=(i*.381+t*.47)%1,esCafe=i>5,s=esCafe?.32:.47
  q.position.set((esCafe?-1.05:-1.466)+s*(.091*sin(i*3+u*4)+.088*u),.99+s*u*.72,esCafe?-.76:-.05+.051*cos(i))

  q.scale.set(s*(.071+u*.29),s*(.22+u*.34),1)
  q.material.opacity=Math.sin(u*pi)*.36
 })
}

// Postales y tapas impresas a dos tintas.
function tapa(x,y,z,a,n,w,h){
 const lamina=lienzo(398,520,(c,w,h)=>{
  let fondo=[mar,frambuesa,'#ffac59'][n],trazo=[hoja,hoja,azulPapel][n]
  c.fillStyle=fondo;c.fillRect(0,0,w,h);c.fillStyle=trazo;c.font='22px Mono,monospace';c.fillText('TURISTEA    Nº 0'+(n+1),54,54)
  c.save();c.translate(50,105);c.scale(.565,.565);pluma(c,rotulos[n][0],trazo,13);pluma(c,rotulos[n][1],trazo,20);c.restore()
  sello(c,213,318,76,[miel,'#ffb94c',hoja][n])
  c.fillStyle=azulPapel+'88';c.fillRect(14,0,6,h);c.fillRect(29,0,2,h)
  c.fillStyle=trazo;c.fillRect(53,463,310,3)
  papelFibra(c,w,h,n)
 })
 obj(4,sticker(lamina),x,y,z,w,h,1,-pi/2,a)
}
for(let j=0;j<6;j++){
 const x=.81+j%3*.55,z=-.63+Math.floor(j/3)*.52,r=(rand()-.5)*.62
 const imagen=lienzo(576,370,(c,w,h)=>{
  c.fillStyle=[hoja,'#bfdfdc','#ffd1b9','#f7a1ad','#fed58c','#125269'][j];c.fillRect(0,0,w,h)
  if(j<3){c.translate(21,33);c.scale(.935,.91);postal(c,j)}
  else{
   sello(c,300,141,69,hoja)
   for(let k=0;k<3;k++){
    const y=152+k*62
    pluma(c,'M-5 '+y+'q100 -52 175 0t189 11t239 -18V410H-5Z',null,0,[[frambuesa,miel,azulPapel],['#e68856',mar,azulPapel],['#75d5d5',mar,frambuesa]][j-3][k])
   }
   for(let i=0;i<12;i++){
    let x=i*52,y=223+29*sin(i*.8+j*3)
    c.fillStyle=i%2?hoja:'#ffd19b';c.fillRect(x,y,44,105)
    pluma(c,'M'+x+' '+y+'l22 -20l22 20Z',frambuesa,4,frambuesa)
    c.fillStyle=azulPapel;c.fillRect(x+8,y+10,10,16);c.fillRect(x+25,y+10,9,16)
   }
   c.fillStyle=azulPapel;c.fillRect(0,309,576,61)
   c.font='25px Mono,monospace';c.fillStyle=hoja;c.fillText('SUBA    /    BOGOTÁ     0'+(j-2),42,350)
  }
  papelFibra(c,w,h,j)
 })
 B(white,x,.866+j*.003,z,.493,.012,.392,0,r)
 obj(4,sticker(imagen),x,.873+j*.003,z-.016,.452,.302,1,-pi/2,r)
}
for(let j=0;j<3;j++){
 const y=.896+j*.081,a=j*.087
 pick()
 B(0xffefd1,2.62,y,.29,.479,.066,.648,0,a)
 for(let l of [-1,1])P([0xca1459,0xffac59,aqua][j],2.62,y+.037*l,.29,.507,.009,.679,0,a)
 if(j===2)tapa(2.62,y+.042,.29,a,0,.50,.668)
}


bake(room)
for(let [x,z,w,d] of [[-2.43,.1,1.48,.92],[0,.29,1.68,1.12],[2.61,.3,1.3,1.31]])shade(x,.859,z,w,d)
for(const o of room.children.slice(inicioMesa))primerPlano.add(o)
room.add(primerPlano)
// Rincón de lectura y portal óptico
P(lav,-5.65,.51,-3.93,3.37,.54,1.29);P(lav,-5.65,1.02,-4.48,3.35,1.34,.33)
for(let i=-1;i<2;i++){P(white,-5.65+i*1.01,.819,-3.92,1,.198,.94);P(lav,-5.65+i*1.01,1.256,-4.213,1.02,.83,.32,-.13)}
for(let k of [-1,1]){P(lav,-5.65+k*1.605,.81,-3.91,.29,.878,1.32);P(k===1?aqua:blush,-5.65+k*1.169,1.24,-3.94,.69,.69,.31,-.19,-k*.2,k*.144)}
shade(-5.65,.012,-3.91,5,2.61)
C(0x8ba8c0,-5.1,.014,-2.84,4.23,.018)
const mesita=obj(2,mat(white,{map:terrazo}),-5.49,.466,-2.18,1.49,.116,1.49)
torno([[.36,0],[.367,.061],[.194,.117],[.101,.219],[.133,.32],[.356,.389]],white,-5.49,.024,-2.18)
filete(-5.49,.435,-2.18,1.48,.16,0xad8ca2)
for(let i=0;i<2;i++){
 let x=-5.675+i*.076,y=.546+.056*i,z=-2.08-i*.08,a=.41-.57*i
 B(white,x,y,z,.417,.037,.524,0,a)
 for(let k of [-1,1])B(i?0x098ba3:0xeb6893,x,y+k*.023,z,.436,.01,.535,0,a)
 tapa(x,y+.029,z,a,i+1,.426,.524)
}
C(white,-5.13,.54,-2.157,.375,.035)
C(0xffb036,-5.13,.637,-2.157,.224,.172)
C(0x642f25,-5.13,.726,-2.157,.206,.008)
inst(6,0xffb036,-5.015,.638,-2.157,.138,.151,.117)
shade(-5.49,.033,-2.18,1.32,.965)

obj(2,mat(0xfce8dc),-5.79,3.14,-4.99,1.86,.081,1.86,pi/2)
C(gold,-3.62,1.082,-3.846,.039,2.16);C(gold,-3.62,.06,-3.846,.56,.09);lamp(-3.62,2.256,-3.846,.443)
const portal=new T.Group;room.add(portal);portal.position.set(-2.24,2.16,-4.86)
B(white,-2.24,.16,-4.62,3.2,.31,.72)

for(const [x,y,w,h] of [[-1.115,0,.219,3.93],[1.115,-.61,.219,2.71],[-.42,1.86,1.59,.22],[0,-1.86,2.43,.22]])obj(0,mat(0x00769a),x,y,.04,w,h,.191,0,0,0,portal)
// Espejo. Las coordenadas locales mantienen las proporciones al girar la cámara.
const tiempoVidrio={value:0}
const superficie=new T.ShaderMaterial({
 uniforms:{time:tiempoVidrio},
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 st;
 uniform float time;
 void main(){
   vec2 p=(st-.5)*vec2(2.11,3.62);
   // La esquina ausente deja ver el ladrillo. Su borde refracta la luz.
   vec2 d=p-vec2(1.11,1.76);
   float a=atan(d.y,d.x);
   float cut=length(d)-.94-.068*sin(a*6.+time*1.65)-.042*sin(13.*a-time*1.8)-.019*cos(25.*a+time*2.8);
   if(cut<0.)discard;
   vec2 foco=vec2(.30+.041*cos(.64*time),-.115+.049*sin(time*.55));
   vec2 v=p-foco;
   float halo=exp(-1.76*dot(v,v));
   vec3 fondo=mix(vec3(.022,.019,.093),vec3(.16,.052,.24),.55+.45*cos(p.y*2.+time*.52));
   vec3 col=fondo;
   float twist=.49+.25*cos(.18*time);
   for(int i=0;i<14;i++){
     float k=float(i)/13.;
     float u=pow(k,.89);
     float ang=twist*u+.036*sin(time*.41+u*3.);
     vec2 q=p-u*foco;
     q=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*q;
     vec2 b=abs(q)-vec2(1.,1.76)*(1.-u*.682);
     float dist=abs(max(b.x,b.y));
     float ancho=(.029-.014*u);
     float aa=max(.002,fwidth(dist)*.54);
     float l=1.-smoothstep(ancho-aa,ancho+aa,dist);
     float pulso=.5+.5*cos(7.4*k-time*1.44+p.y*.34);
     vec3 luz=mix(vec3(.12,.38,.94),vec3(1.,.19,.62),.58+.37*sin(4.8*k+time*.57));
     luz=mix(luz,vec3(1.,.79,.91),pulso*.83);
     col+=luz*(.088*exp(-dist*20.)+.013*exp(-dist*6.));
     col=mix(col,luz*(.96-.73*k)+.04,l);
   }
   col+=vec3( .292,.058,.472)*halo+vec3(1.,.67,.92)*exp(-6.2*dot(v,v));
   col+=vec3(1.,.35,.89)*(.64*exp(-cut*10.)+2.8*exp(-cut*63.));
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
 }`
})
obj(4,superficie,0,0,.094,2.11,3.62,1,0,0,0,portal)
let fragmentos=[]
for(let j=0;j<11;j++){
 const lado=j<5
 let q=obj(0,mat(j%5?aqua:coral),lado?.36+rand()*.48:1.12+rand()*.57,lado?1.98+rand()*.37:.68+rand()*.54,.21+rand()*.39,.064,.078,.067,0,0,0,portal)
 fragmentos.push(q)
}
const roto=new T.Group;portal.add(roto);roto.position.set(1.63,2.06,.12)
for(let j=0;j<2;j++)obj(0,mat(aqua),j?0:-.353,j?-.405:0,0,j?.21:.91,j?1.12:.21,.218,0,0,0,roto)
E(aqua,-3.79,3.73,-4.56,.47)
// Miniaturas modeladas con elipsoides, a tres profundidades, detrás de la perla.
const liebres=[0xe01766,0xff8827,0x02b4de].map((color,i)=>{
 const g=new T.Group;portal.add(g)
 const piezas=[[color,0,-.21,0,.51,.71,.42],[color,0,.16,.04,.64,.53,.52],[white,-.255,-.34,-.12,.23,.23,.23]]
 for(let s of [-1,1]){
   piezas.push([color,.154*s,.566,.014,.157,.58,.136,-.22*s],[0xffdad4,.16*s,.571,.075,.066,.417,.049,-.22*s],
    [color,.267*s,-.125,.03,.151,.391,.167,-1.03*s],[color,.164*s,-.521,.062,.196,.224,.26,-.33*s],
    [ink,.12*s,.182,.28,.053,.065,.05])
 }
 const m=new T.InstancedMesh(geo[1],new T.MeshBasicMaterial(),piezas.length)
 piezas.forEach(([col,x,y,z,w,h,d,a=0],j)=>{
   dummy.rotation.set(0,0,a);dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.updateMatrix()
   m.setMatrixAt(j,dummy.matrix);m.setColorAt(j,new T.Color(col))
 })
 g.add(m)
 return g
})
const cristal=obj(new T.IcosahedronGeometry(.397,30),new T.ShaderMaterial({
 uniforms:{time:tiempoVidrio},
 vertexShader:`uniform float time;varying vec3 vp;
 void main(){
   vec3 n=normalize(position);
   float t=time*.95;
   float w=.155*cos(3.4*n.x+t)*sin(3.4*n.y-.81*t)+.09*sin(n.z*4.2+1.2*t)*cos(n.x*3.3-t);
   vec3 p=position*(1.+w);
   p.xy+=.06*vec2(sin(4.*n.y+t),cos(3.*n.x+t*.76));
   vec4 v=modelViewMatrix*vec4(p,1.);vp=v.xyz;gl_Position=projectionMatrix*v;
 }`,
 fragmentShader:`varying vec3 vp;uniform float time;
 void main(){
   vec3 n=normalize(cross(dFdx(vp),dFdy(vp))),e=normalize(-vp);
   float f=1.-clamp(dot(e,n),0.,1.);
   vec3 r=reflect(-e,n);
   float s=smoothstep(-.66,.7,n.y-.54*n.x);
   vec3 pearl=mix(vec3(.81,.65,.79),vec3(1.,.996,.98),s);
   vec3 iri=.61+.39*cos(vec3(.2,2.25,4.4)+f*12.+r.y*3.5+.52*time);
   pearl=mix(pearl,iri,.54*smoothstep(.12,.76,f));
   pearl+=vec3(.44,.23,.31)*pow(f,3.)+.34*pow(max(0.,dot(n,normalize(vec3(-.46,.42,1.)))),8.);
   gl_FragColor=vec4(pearl,1.);
 }`
}),.226,0,.62,1,1,1,0,0,0,portal)
function infinito(t){
 if(reduced)t=2
 tiempoVidrio.value=t
 cristal.rotation.set(.23*t,.392*t,.142*t)
 cristal.position.set(.207+.06*cos(.794*t),-.022+.141*sin(.765*t),.677)
 roto.rotation.set(.09,.21+.19*sin(t*.8),-.372+.072*cos(t*.83))
 fragmentos.forEach((q,j)=>{q.rotation.set(t+j,.7*t+j,j+.6*t);q.position.z=.36+.12*sin(j+t)})
 liebres.forEach((g,j)=>{
   const u=t*.78+j*2.25,k=.129+.017*cos(u)
   g.scale.setScalar(k);g.rotation.set(.15*sin(u),.46*sin(u*.74),[-.21,1.13,.32][j]+.38*sin(u*.72))
   g.position.set([-.226,.047,.684][j]+.147*sin(u),[.49,-.437,-.76][j]+.129*cos(.72*u),.223+.054*cos(u))
 })
}

// Lámina colectiva
B(white,7.89,2.7,-1.41,.136,3.03,4.5)
const teamPoster=lienzo(1032,690,(c,w,h)=>{c.fillStyle='#efbed3';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){c.fillStyle='#00759565';c.fillRect(x,y,3,3)}c.drawImage(imgs['equipo.webp'],48,15,w-96,h-44)})
obj(4,sticker(teamPoster),7.81,2.7,-1.41,4.25,2.8,1,0,-pi/2)
P(blush,7.43,.374,-1.41,.95,.743,5.26)
for(let i=0;i<2;i++){let y=2.4+i*.86;B(white,.014,y,-4.847,1.84,.068,.354);for(let j=0;j<5;j++){let hh=.24+.26*rand();B(pick(),-.724+j*.117,y+.041+hh/2,-4.821,.1,hh,.22,0,0,-j*.034)}E(blush,.58,y+.21,-4.827,.33,.42,.33)}
// Escritorio y monitor
B(white,1.72,.884,-4.263,3.53,.121,1.25)
for(let k of [-1,1]){B(paper,1.72+1.61*k,.42,-4.26,.087,.87,1.16);P(white,1.72+k*1.23,1.163,-4.1,.298,.481,.291);inst(2,ink,1.72+k*1.23,1.147,-3.944,.199,.029,.199,pi/2)}
B(lav,1.717,1.119,-4.318,.149,.343,.087);B(lav,1.72,.963,-4.291,.719,.046,.32)
B(ink,1.72,1.727,-4.266,1.798,1.042,.072)
const ps=jobs.map((_,i)=>tx(imgs['p'+(i+1)+'.webp'])),monitor=obj(4,sticker(ps[0]),1.72,1.726,-4.221,1.749,.993)
// El haz recorre el monitor sin mover ni el marco ni la cámara.
const notas=tx(lienzo(640,360,()=>{})), tv={prev:{value:ps[0]},nextTex:{value:ps[0]},k:{value:1},phase:{value:0}}
let ultimaNota=-1, inicioTV=-5
monitor.material=new T.ShaderMaterial({uniforms:tv,
 vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D prev,nextTex;
 uniform float k,phase;
 void main(){
   if(k>=1.){gl_FragColor=texture2D(nextTex,st); }
   else{
    float env=sin(3.14159*k),y=st.y+1.58*k-1.31;
    float pulse=exp(-22.*y*y),mask=smoothstep(-.17,.22,y+.053*sin(phase+st.x*4.));
    vec2 u=st-.5;
    u*=1.-.26*env*(1.-dot(u,u)*2.);
    u.x+=env*(.028*sin(27.*y)+.048*sin(11.*y)+.012*sin(53.*y));
    u.y+=env*(.048*sin(15.*y+st.x*4.)+.018*sin(41.*y));
    vec2 a=clamp(u+.5,.001,.999);
    vec2 d=vec2(.009+.018*pulse,.004)*env;
    vec3 c=mix(texture2D(prev,a).rgb,texture2D(nextTex,a).rgb,mask);
    c.r=mix(texture2D(prev,a+d).r,texture2D(nextTex,a+d).r,mask);
    c.b=mix(texture2D(prev,a-d).b,texture2D(nextTex,a-d).b,mask);
    c+=env*(.067+.033*sin(y*138.)+pulse*vec3(.66,.51,.493));
    gl_FragColor=vec4(c,1.);
   }
   #include <colorspace_fragment>
 }`
})
function ponerMonitor(p,t){
 if(p>=21.84&&p<=28.48){
  tv.nextTex.value=ps[active];tv.k.value=reduced?1:cl((t-inicioTV)/.61);tv.phase.value=active
  return
 }
 tv.nextTex.value=notas;tv.k.value=1
 if(p<28.95)apunte(t,noche)

}

const apuntes=[
 [['¿Viste el taxi?','Era amarillo.'],'M15 55L16 33L36 29L53 7L106 8L131 30L154 39L159 53H137M39 55H108M38 29H129M81 9L80 29M42 56C40 37 15 39 16 55C17 71 40 74 42 56M136 55C132 39 110 39 110 55C110 72 135 71 136 55M7 38H-21M6 49H-12M70 5V0H88V6'],
 [['Al gato le gusta','el sol.'],'M48 37L44 5L67 21Q80 18 92 20L114 6L112 40C124 84 32 78 48 37M62 39Q67 44 70 38M92 39Q97 43 100 38M77 45L82 49L85 45ZM81 50Q75 59 71 53M81 50Q86 59 91 54M57 50L30 47M57 54L25 58M103 49L132 46M102 53L125 59M121 11L136 0M129 21L147 16'],
 [['Mira al cielo.','Una cometa.'],'M13 13L67 1L88 36L49 64ZM67 1L49 64M13 13L88 36M49 64Q102 90 128 39T174 44M110 56L122 49L132 58M8 32L-9 44M22 41L9 52'],
 [['Una cuadra.','Mil historias.'],'M6 31L44 5L78 32L113 11L152 32M17 28L18 70L143 68L143 29M78 33L77 69M37 69L36 44H52L54 69M97 39L128 38L129 56L98 57ZM114 40V54M97 48L129 47M2 71H161']
]
function apunte(t,n){
 const f=reduced?59:Math.floor(t*12),luz=Math.round(n*18)/18
 if(ultimaNota===f+':'+luz)return
 ultimaNota=f+':'+luz
 const c=notas.image.getContext('2d'),turno=Math.floor(f/84)%4,[lineas,dibujo]=apuntes[turno],u=f%84
 c.save()
 c.fillStyle='#e8e6ed';c.fillRect(0,0,640,360)
 c.fillStyle='#d7d6e0';c.fillRect(0,0,640,15)
 c.fillStyle='#9391a2';c.font='8px Mono';c.fillText('NOTAS     /    SUBA   0'+(turno+1),19,11)
 for(let i=0;i<3;i++)c.fillRect(595+11*i,6,5,3)
 c.globalAlpha=1-S(77,84,u)
 c.lineCap=c.lineJoin='round'
 let num=0
 lineas.forEach((linea,j)=>{
  let x=49
  c.strokeStyle=j?'#56508e':'#353b55'
  for(let letra of linea){
   let d=tintaMano[letra]
   if(d&&num<u*.91){
    c.save();c.translate(x,63+j*65+Math.sin(num*3.77)*1.65)
    c.rotate(.054*Math.cos(num*4.9))
    c.transform(2.19,0,-.127,2.34,0,0)
    c.lineWidth=1.23+.079*cos(num*9)
    c.stroke(new Path2D(d));c.restore()
   }
   num++;x+=letra===' '?15:/[il.]/.test(letra)?14:letra==='M'?36:26
  }
  if(j){
   c.lineWidth=2.7
   let largo=(x-51)*S(num/.91,num/.91+6,u)
   c.beginPath();c.moveTo(49,176);c.quadraticCurveTo(49+largo*.51,173,49+largo,175);c.stroke()
  }
 })
 c.save();c.strokeStyle='#494763';c.lineWidth=3.45
 c.translate(392,230);c.rotate(-.033)
 c.setLineDash([1200]);c.lineDashOffset=1200*(1-S(31,53,u));c.stroke(new Path2D(dibujo))
 c.restore();c.restore()
 c.fillStyle='rgba(65,59,99,'+(.048+.345*luz)+')';c.fillRect(0,0,640,360)
 notas.needsUpdate=true
}


B(white,1.726,.97,-3.84,1.085,.054,.273);for(let i=0;i<15;i++)for(let j=0;j<4;j++)B(lav,1.273+i*.063,.999,-3.914+j*.05,.058,.01,.043)
for(let j=0;j<3;j++){B(paper,2.881,.152+j*.27,-4.33,.764,.256,1.143);B(gold,2.881,.156+j*.27,-3.742,.25,.026,.021)}
B(gold,3.26,1.55,-4.401,.024,1.21,.027);B(gold,3.134,2.06,-4.281,.363,.024,.024,0,.47,.31);inst(3,aqua,2.995,1.85,-4.103,.305,.249,.305)
C(aqua,.84,1.062,-3.814,.142,.227);E(white,2.424,1.014,-3.83,.125,.069,.209)
P(lav,.15,.58,-3.159,.562,.096,.572);P(lav,.15,.87,-2.933,.582,.613,.079);C(0x72667c,.15,.283,-3.16,.087,.571);C(0x706779,.15,.044,-3.16,.469,.067)
obj(4,sticker(letras('Break the frame.',990,230,146,'#067998','', 'Instrument'),{transparent:true}),1.7,3.85,-5.041,2.88,.69)
shade(1.72,.02,-4.05,5.2,2.113)
// Proscenio
B(blush,5.72,.186,-3.439,4.243,.369,3.169)
obj(archShape(3.1,4.45,.206),mat(white),5.39,.37,-4.972)
const arco=obj(archPanel(2.76,4.24),new T.ShaderMaterial({uniforms:{time:{value:0}},vertexShader:'varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 pos;uniform float time;void main(){vec2 p=pos*2.;float w=time*.45; for(int i=1;i<6;i++){float f=float(i);p+=.52/f*vec2(sin(f*p.y+w),cos(f*p.x-.51*w));}float k=.55+.27*sin(p.x+p.y+w)+.18*cos(p.y*2.-w);gl_FragColor=vec4(mix(vec3(.093,.14,.465),vec3(.44,.724,.951),k),1.);}`}),5.39,.37,-4.918)
C(white,5.38,.411,-3.466,1.88,.104);C(aqua,5.38,.467,-3.466,1.544,.015);shade(5.4,.479,-3.44,1.63,.83)
B(white,6.637,.835,-2.839,.916,.92,.814);B(ink,6.637,1.299,-2.839,.794,.034,.681)
const fichas=[0,1].map(i=>obj(new T.CapsuleGeometry(.046,.098,6,18),mat(i?0x0098bf:0xf12430,{roughness:.23,metalness:.14,emissive:i?0x002b3b:0x720510}),6.45+i*.36,1.44,-2.824))
plant(7.37,.37,-4.01,2.61);E(blush,3.974,.628,-3.618,.51)
const persona=tx(lienzo(400,760,()=>{})),actor=obj(4,sticker(persona,{transparent:true,alphaTest:.08,side:T.DoubleSide}),5.36,1.777,-3.48,1.28,2.45)
function traje(i){
 const c=persona.image.getContext('2d');c.clearRect(0,0,400,760);c.lineWidth=5;c.lineJoin=c.lineCap='round';c.strokeStyle='#1b1923'
 function path(d,co){let p=new Path2D(d);if(co){c.fillStyle=co;c.fill(p)}c.stroke(p)}
 function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,pi*2);c.fill();c.stroke()}
 const n='#181722',b='#fffefa',v=i%2?n:b,k=i%2?b:n
 path('M113 370 L285 376 L312 690 L239 690 L198 452 L163 690 L95 690Z',k)
 path('M97 679L151 679L142 723Q89 748 52 733Q41 710 97 679 M241 679L302 679Q367 718 344 737L244 725Z',n)
 if(i%3===1)oval(197,155,109,143,n)
 path('M173 144L170 191Q110 198 102 218L110 398Q201 421 295 397L297 219Q281 202 229 189L226 144Z',v)
 oval(198,104,74,83,b)
 path(['M123 125Q71 50 136 36C170 -12 261 3 277 49L285 82Q179 77 155 53L138 128Z','M121 130Q86 30 159 20Q252 -17 279 76L202 46Q157 96 138 134Z','M123 99Q90 24 165 31Q196 -7 245 20L293 47L257 78L232 53L154 86L141 121Z'][i%3],n)
 if(i%5===0)path('M98 43Q196 -29 262 31L292 61L86 61Z',aqua===0?'':b)
 oval(170,107,3,6,n);oval(230,107,3,6,n);path('M199 108L194 128L204 128M182 146Q204 162 218 143')
 if(i%3===0){oval(168,108,25,22,'#ffffff33');oval(231,108,25,22,'#ffffff33');path('M193 108h13')}
 if(i%3==1)path('M112 216Q31 352 100 374L275 286L260 252L130 297L157 240 M289 216Q360 315 282 355L113 295L135 254L262 289L240 236',v)
 else{path('M117 207Q72 223 69 343L128 424L158 393L122 322L144 260',v);path(i%2?'M287 212L333 265L345 179L378 184Q397 415 269 306':'M287 212Q340 237 341 349L283 418L253 379L291 310L265 248',v)}
 if(i%4===2)path('M171 192L204 236L230 192M204 236V382');persona.needsUpdate=true
}
bake(room)

// Impresos, acabados y sombras de contacto


for(let i=0;i<24;i++){
 let a=i*pi/12;B(0x634658,-5.79+.797*sin(a),3.14+.797*cos(a),-4.943,.019,.086,.017,0,0,-a)
}
let relojA=obj(0,mat(ink),-5.79,3.14,-4.92,.019,1.29,.024)
B(ink,-5.59,3.32,-4.896,.55,.035,.017,0,0,.73);E(coral,-5.79,3.14,-4.86,.098)
for(let i=0;i<10;i++){
 let x=1.72+(i-4.5)*.12
 B(0x777080,x,1.262,-4.227,.056,.008,.008)
}
shade(1.72,.01,-3.84,5,3)
shade(5.38,.54,-3.39,1.85,1)
for(let k=0;k<3;k++){
 let x=1.591+.09*k
 B(white,x,1.315,-4.206,.031,.012,.011)
}
bake(room)

// La pared del portal queda contra la iglesia. Los dos ventanales comparten
// los ejes de fachada. El zaguán queda libre para pasar con la cámara.
const estudio=new T.Group()
estudio.rotation.y=pi/2;estudio.position.set(-2.8,0,-3.72)
estudio.updateMatrix()
for(const o of room.children.slice())if(!o.isLight)estudio.add(o)
room.add(estudio)
function alFrente(x,y,z,X,Y,Z){return [z-2.8,y,-x-3.72,Z-2.8,Y,-X-3.72]}
const frenteSala=new T.Group;room.add(frenteSala)
{
 const nogal=0x764435,herrajes=0x134f58,yeso=0xffeee3
 const vidrio=mat(0xa1d8e0,{transparent:true,opacity:.095,depthWrite:false,side:T.DoubleSide})
 for(let x of [-6,-2,2,6]){
  // Un único hueco con moldura interior y exterior y dintel macizo.
  const r=1.56,h=3.01,forma=new T.Shape
  forma.moveTo(-r,h);forma.absarc(0,h,r,pi,0,true);forma.lineTo(r,5.54);forma.lineTo(-r,5.54);forma.closePath()
  obj(new T.ExtrudeGeometry(forma,{depth:.409,bevelEnabled:false,curveSegments:26}),mat(0xe5a888),x,0,4.071,1,1,1,0,0,0,frenteSala)
  obj(archShape(3.48,4.774,.194),mat(0xffe6c7),x,.013,4.5,1,1,1,0,0,0,frenteSala)
  obj(archShape(3.45,4.74,.196),mat(yeso),x,.011,3.946,1,1,1,0,0,0,frenteSala)
  for(let s of [-1,1]){
   B(0xe7a283,x+1.78*s,2.775,4.276,.448,5.55,.404)
   B(yeso,x+1.78*s,2.775,4.067,.451,5.55,.042)
   B(0xffe2c3,x+s*1.73,3.02,4.58,.35,.154,.31)
   B(0x945843,x+s*1.73,.32,4.57,.39,.66,.32)
  }
  B(0xffe2c3,x,4.78,4.59,.44,.39,.22)
  if(x!==2){
   obj(archPanel(3.13,4.55),vidrio,x,.02,4.31,1,1,1,0,0,0,frenteSala)
   B(herrajes,x,2.28,4.27,.064,4.56,.132)
   for(let y of [1.01,3.01])B(herrajes,x,y,4.27,3.12,.073,.129)
   B(yeso,x,.16,4.28,3.14,.32,.48)
   B(0xe2c3aa,x,.34,4.24,3.25,.09,.74)
   for(let d of [-1,1])B(herrajes,x+.54*d,3.56,4.27,.049,1.56,.068,0,0,-d*pi/4)
  }else{
   B(nogal,x,3.18,4.27,3.14,.123,.184)
   for(let s of [-1,1]){
    B(nogal,x+s*1.453,1.56,4.317,.19,3.12,.23)
    B(nogal,x+s*1.344,1.57,4.965,.113,3.14,1.386)
    B(herrajes,x+s*1.273,1.79,4.966,.043,2.298,1.122)
    B(0xae7053,x+s*1.24,1.79,4.966,.034,2.115,.957)
    C(gold,x+s*1.167,1.37,5.41,.049,.725)
    for(let y of [1.04,1.71])B(gold,x+s*1.199,y,5.41,.154,.043,.052)
   }
   B(0xb89370,x,.009,4.29,2.73,.026,.44)
  }
 }
 // Continuidad del piso y del cielorraso al costado del zaguán.
 B(0xc2bad3,4.775,-.11,-3.69,6.56,.22,16.28)
 B(white,4.722,5.65,-3.69,6.72,.2,16.28)
 B(0xe5b8a8,4.82,2.8,-11.82,6.57,5.6,.25)
 B(0xffdecd,8.08,2.8,-3.79,.22,5.6,16.14)
 for(let j=0;j<3;j++)B(0xe3dada,2.94+2.13*j,5.362,-3.72,.385,.433,16.07)
 for(let j=0;j<15;j++)B(0xca9076,7.87,2.51,2.83-.334*j,.123,5.02,.124)
 B(0x64424a,6.56,.256,.21,2.61,.51,1.08)
 P(0xf4b299,6.56,.574,.22,2.639,.248,1.104)
 for(let k=0;k<3;k++)P(k===1?0xffdd9b:0x41898d,5.76+k*.78,1.067,-.145,.74,.82,.312,-.15)
 for(let j=0;j<2;j++){
  let x=5.56+j*1.14
  C(ink,x,4.88,1.15,.021,1.42)
  inst(1,0xffedd6,x,4.135,1.15,.48,.48,.48,0,0,0,true)
 }
}
// Pequeña biblioteca de postales, al fondo del zaguán.
B(0xe8baaa,1.496,2.788,-11.82,.214,5.575,.269)
B(0xeee0cb,4.76,.156,-11.625,6.56,.302,.11)
B(0xa66951,4.36,.627,-11.24,4.59,1.029,.84)
B(0xf4cc98,4.36,1.17,-11.22,4.74,.113,.95)
for(let s of [-1,1]){
 B(0x764435,4.36+s*1.98,.099,-11.27,.158,.212,.653)
 for(let j=0;j<14;j++)B(0xc68868,4.36+s*(.092+.156*j),.616,-10.796,.082,.859,.054)
}
for(let j=0;j<3;j++){
 const x=2.71+j*1.67
 const dibujo=tx(lienzo(640,820,(c,w,h)=>{
  c.fillStyle=['#ffcd92','#f8ede0','#8ccdcc'][j];c.fillRect(0,0,w,h)
  c.fillStyle='#0e4857';c.font='bold 24px Mono';c.fillText('SUBA     /    0'+(j+1),39,64)
  c.fillRect(39,89,562,3)
  c.save();c.translate(41,174);c.scale(.96,.96);postal(c,j);c.restore()
  c.font='112px Instrument';c.fillText(['La esquina','El barrio','El viaje'][j],34,721,566)
 }))
 B(0x825242,x,2.766,-11.629,1.473,1.884,.109)
 obj(4,mat(white,{map:dibujo}),x,2.766,-11.564,1.386,1.787,1,0,0,0,frenteSala)
}
for(let j=0;j<6;j++)B([0x307b81,0xffc778,0xbb5b53][j%3],3.16,1.28+j*.082,-11.26,.73,.078,.57,0,j*.125)
P(0xb97055,7.07,.43,-9.88,1.12,.86,1.12)
for(let j=0;j<13;j++){
 let a=j*2.4
 inst(1,j%2?0x478263:0x7da16f,7.07+.373*sin(a),1.22+.072*j,-9.88+.373*cos(a),.414,1.51,.077,.55,a)
}
obj(2,mat(0xb89798),5.657,.014,-5.76,3.97,.022,4.92,0,0,0,frenteSala)
C(0x764435,5.53,.395,-5.61,.531,.741);C(0xffddb4,5.53,.783,-5.61,1.76,.102)
for(let i=0;i<3;i++)B([0x257785,0xffba70,0xc05452][i],5.53,.873+i*.061,-5.61,.61,.055,.454,0,i*.21)
for(let k of [-1,1]){
 const z=-5.61+k*1.42
 P(0x29717b,5.53,.542,z,1.041,.331,.943)
 P(0x3c858c,5.53,1.038,z+.352*k,1.041,.86,.246,k*.12)
 for(let dx of [-.319,.319])for(let dz of [-.311,.311])C(0x764435,5.53+dx,.218,z+dz,.078,.437)
}


bake(frenteSala)


const ventanas=[]
const fachada=new T.Group()
room.add(fachada)
const inicioFrente=room.children.length

// Fachada, calle y manzanas
const sky=new T.Group;room.add(sky)
const teja=0xd2927e,crema=0xffe5cf,cristalino=0x42536b
geo.push(new T.ConeGeometry(.5,1,8),new T.CylinderGeometry(.5,.5,1,8),new T.DodecahedronGeometry(.5,0))
// Plaza Fundacional. Origen en el estudio. El eje +Z cruza la calzada hacia el parque.
const arcosLit=[],lucesPlaza=[]
// El frente combina una caja de bronce escalonada, un óvalo de esmalteMarca
// y las letras originales de Turistea With Us, con su proporción intacta.
const placaMarca=tx(lienzo(1536,672,(c,w,h)=>{
 const logo=imgs['logo.png'],alto=562,ancho=alto*logo.naturalWidth/logo.naturalHeight
 const papel=c.createLinearGradient(0,0,0,h)
 papel.addColorStop(0,'#fffbed');papel.addColorStop(1,'#f9e6c8')
 c.fillStyle=papel;c.fillRect(0,0,w,h)
 c.drawImage(logo,(w-ancho)*.5,(h-alto)*.5,ancho,alto)
}))
const esmalteMarca=0x0a4554,bronce=0xc59458
const fileteMarca=mat(0xe3ad65,{metalness:.33,roughness:.37,emissive:0xcb7931})
function placaFrente(w,h,r,z,d,m){
 const a=w/2,b=h/2,s=new T.Shape()
 s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r)
 s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b)
 s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r)
 s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b)
 const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:24})
 const uv=g.attributes.uv,p=g.attributes.position
 for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5)
 return obj(g,m,0,6.021,z)
}
P(0x3b332e,0,5.959,4.975,13.72,1.35,.255)
P(esmalteMarca,0,5.959,5.09,13.63,1.29,.276)
for(let lado of [-1,1]){
 for(let k=0;k<12;k++){
  let x=(3.562+k*.264)*lado
  P(k%2?0x21616a:0x205864,x,5.965,5.219,.168,1.183,.107)
 }
 for(let k of [-1,1])B(bronce,4.916*lado,5.959+k*.623,5.256,3.727,.051,.069)
 for(let k of [-1,0,1]){
  let largo=k?1.78:2.32
  P(bronce,(3.225+largo/2)*lado,5.948+k*.177,5.321,largo,.079,.089)
 }
 // Destello de cuatro puntas.
 const forma=new T.Shape()
 forma.moveTo(0,.434)
 for(let k=0;k<4;k++){
  const a=k*pi/2
  forma.quadraticCurveTo(.08*(sin(a)+cos(a)),.08*(cos(a)-sin(a)),.434*cos(a),-.434*sin(a))
 }
 obj(new T.ExtrudeGeometry(forma,{depth:.066,bevelEnabled:false}),fileteMarca,lado*6.063,5.95,5.306)
}
placaFrente(7.12,2.88,1.32,5.175,.249,mat(esmalteMarca))
placaFrente(7.01,2.759,1.275,5.427,.054,fileteMarca)
placaFrente(6.84,2.612,1.181,5.482,.046,mat(esmalteMarca))
const rotulo=placaFrente(6.624,2.405,1.103,5.53,.049,sticker(placaMarca))
const haloMarca=obj(4,lit(0xffbf79,{map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,6.03,5.41,13.56,5.028)



const plazaSeed=seed
{
const cal=0xfff1d5,bordo=0x9c3f3c,ocre=0xd99b48,nogal=0x633936,hierro=0x293c48,mar=0x2077be,anil=0x135391,nieve=0xe6f3fc,vidrio=0x34495b
const panel=(g,color,x,y,z)=>{const m=obj(g,mat(color),x,y,z);m.receiveShadow=true;m.castShadow=true;return m}
function poligono(pts){const s=new T.Shape;pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new T.ShapeGeometry(s)}
function linea(col,x,y,X,Y,z,t=.12,esp=.12){B(col,(x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+t*.28,t,esp,0,0,Math.atan2(Y-y,X-x))}
const ceramica=tx(lienzo(512,512,c=>{
 for(let j=0;j<12;j++)for(let i=0;i<22;i++){
  const x=i*512/22,y=j*512/12,r=rand()*15
  const d=c.createLinearGradient(x,y,x+23.4,y)
  ;[0,.16,.53,.76,1].forEach((u,k)=>{let v=r+[0,31,64,47,8][k];d.addColorStop(u,'rgb('+(116+v)+','+(48+v*.88)+','+(36+.74*v)+')')})
  c.fillStyle=d;c.fillRect(x,y,24,44);c.fillStyle='#3a1d2480';c.fillRect(x,y,24,3)
 }
}))
ceramica.wrapS=ceramica.wrapT=T.RepeatWrapping
function tejas(x,y,z,w,d,rise,giro=0){
 const map=ceramica.clone();map.repeat.set(w/5.75,d/10);map.needsUpdate=true
 const m=mat(z<-7?0xd5c1aa:0xffe8df,{map,bumpMap:map,bumpScale:.045})
 const a=Math.atan2(rise,d*.5)
 for(let s of [-1,1]){
  const q=obj(0,m,x+s*d*.25*sin(giro),y+rise*.5,z+s*d*.25*cos(giro),w,.205,Math.hypot(d*.5,rise)+.12,s*a,giro)
  q.castShadow=q.receiveShadow=true
  B(nogal,x+s*d*.497*sin(giro),y-.11,z+s*d*.497*cos(giro),w,.22,.18,0,giro)
 }
 B(0xaf5c40,x,y+rise+.12,z,w+.13,.25,.32,0,giro)
}
function vano(x,y,z,w,h,litOn){
 B(ocre,x,y,z,w+.4,h+.42,.27);B(nogal,x,y,z+.12,w+.14,h+.16,.16)
 B(vidrio,x,y,z+.2,w,h,.052)
 if(litOn)ventanas.push([x,y,z+.236,w-.036,h-.024,.01])
 for(let a of [-1,0,1])B(hierro,x+w*a*.255,y,z+.266,.043,h,.054)
 for(let a of [-1,1])B(hierro,x,y+h*a*.185,z+.28,w,.058,.05)
 B(ocre,x,y+h/2+.223,z+.046,w+.64,.16,.49);B(ocre,x,y-h/2-.173,z+.08,w+.52,.19,.5)
 B(nogal,x,y+h/2+.34,z+.18,w+.71,.073,.29)
}

// Turistea conserva la planta baja y crece hasta cuatro pisos.
// Ventanas altas, zaguán de arcos, balcones franceses y remate de teja.
{
 const ladrillo=0xc47764,arena=0xffe7ce,verde=0x275566,acero=0x263d47
 const pared=brick.clone();pared.repeat.set(3.8,2.94);pared.needsUpdate=true
 const muro=mat(0xffd8c5,{map:pared,bumpMap:pared,bumpScale:.039})
 const bloque=obj(0,muro,0,12.98,-.445,16.27,12.49,10.07)
 bloque.receiveShadow=bloque.castShadow=true
 for(let h of [6.76,10.93,14.94,19.15]){
  B(0x955140,0,h-.148,-.43,16.48,.142,10.29)
  B(arena,0,h,-.43,16.67,.183,10.56)
 }
 for(let s of [-1,1]){
  B(arena,7.901*s,12.954,4.67,.408,12.56,.243)
  for(let k=0;k<19;k++)B(arena,7.846*s,7.15+.637*k,4.735,.617,.277,.26)
 }
 for(let j=0;j<3;j++){
  const y=8.794+4.05*j
  for(let x of [-5.76,-1.92,1.92,5.76]){
   const f=y-1.351
   if(j===2){
    obj(archPanel(2.57,3.342),mat(arena),x,f-.129,4.71)
    obj(archPanel(2.178,3.004),mat(verde),x,f,4.744)
    B(arena,x,y+1.794,4.8,.335,.422,.173)
    for(let i=-2;i<=2;i++){
     let a=i*pi/6
     linea(arena,x,y+.568,x+1.05*sin(a),y+.568+1.05*cos(a),4.82,.055,.069)
    }
   }else{
    B(arena,x,y,4.68,2.365,2.91,.216)
    B(verde,x,y,4.813,2.126,2.669,.088)
    B(arena,x,y+1.502,4.746,2.65,.127,.418)
   }
   const alto=j===2?1.907:2.51,centro=f+alto/2+.046
   B(0x385465,x,centro,4.864,1.931,alto,.059)
   if((Math.round(x*2)+j+15)%3)ventanas.push([x,centro,4.902,1.892,alto-.051,.016])
   for(let i=-1;i<=1;i++)B(i?verde:arena,x+i*.969,centro,4.971,.072,alto+.074,.106)
   B(arena,x,centro+alto*.239,4.979,1.99,.059,.085)
   B(arena,x,f-.025,4.834,2.62,.168,.546)
   if(j===1){
    B(acero,x,f+.057,5.143,2.68,.116,.698)
    B(acero,x,f+.985,5.46,2.667,.071,.076)
    for(let k=-6;k<=6;k++)B(acero,x+.201*k,f+.512,5.466,.036,.906,.046)
    for(let k of [-1,1])B(acero,x+1.303*k,f+.983,5.24,.071,.07,.496)
   }
  }
  for(let s of [-1,1])for(let z of [-3.51,-.46,2.59]){
   B(arena,s*8.14,y,z,.193,2.81,1.969)
   B(verde,s*8.25,y,z,.12,2.548,1.727)
   B(arena,s*8.33,y,z,.081,2.569,.078)
   B(arena,s*8.33,y+.59,z,.081,.074,1.74)
   B(arena,s*8.245,y-1.36,z,.39,.139,2.15)
  }
 }
 for(let j=0;j<26;j++)B(arena,-7.88+j*.63,19.343,4.913,.161,.267,.495)
 B(arena,0,19.54,-.4,16.96,.201,10.82)
 tejas(0,19.77,-.445,16.96,11.15,1.699)
 for(let s of [-1,1]){
  const g=panel(poligono([[-5.39,0],[0,1.73],[5.39,0]]),ladrillo,s*8.099,19.64,-.445)
  g.rotation.y=s*pi/2;g.material.side=T.DoubleSide
 }
}

B(0xe7a687,0,5.93,4.63,16.39,1.36,.39)
B(cal,0,5.19,4.65,16.57,.18,.46);B(cal,0,6.68,4.65,16.57,.2,.61)
for(let x of [-4,0,4]){
 B(hierro,x,3.58,4.72,.13,.23,.48)
 B(hierro,x,3.45,4.97,.36,.11,.33)
 B(gold,x,3.17,4.97,.21,.49,.19)
 B(hierro,x,2.91,4.97,.29,.073,.26)
}
for(const [x,w,n,alto] of [[18.4,20.4,5,11],[34.6,12,3,11]]){
 if(x){B(cal,x,alto/2-.08,-.41,w,alto+.16,10);B(bordo,x,.47,4.66,w,1.14,.21);B(bordo,x,5.97,4.62,w,.22,.27)}
 for(let i=0;i<n;i++){
  let u=x-w/2+(i+.5)*w/n
  vano(u,8.67,4.64,1.72,2.49,(i+x)%3<1.5)
  if(x)vano(u,3.19,4.65,1.69,2.65,i%3)
 }
 for(let i=0;i<=n;i++)if(i%2===0||i===n){
  let a=x-w/2+i*w/n,base=x===0?6.79:0
  B(bordo,a,(alto+base)*.5,4.73,.46,alto-base,.32);B(0x813637,a,alto-.3,4.8,.66,.24,.46)
 }
 B(ocre,x,alto-.077,4.57,w,.22,.46)
 for(let i=0;i<w;i++)B(nogal,x-w/2+i+.5,alto+.11,4.83,.13,.24,1.03)
 tejas(x,alto+.32,-.42,w+.08,11.81,2.03)
}
for(let s of [-1,1]){P(crema,s*7.4,.4,5.67,1.19,.94,1.17);for(let j=0;j<15;j++)E(j%2?0x497e68:0x75a584,s*7.4+rand()*.74-.37,1.16+rand()*.75,5.67+rand()*.71-.36,.61,.68,.61)}
// Arcos apuntados de la portada, vitrales y campanarios.
function ojiva(x,y,z,w,h,c,t=.145){
 const r=w/2,s=new T.Shape(),k=h-w*.65
 s.moveTo(-r,0);s.lineTo(-r,k);s.quadraticCurveTo(-r,k+.34*w,0,h)
 s.quadraticCurveTo(r,k+.34*w,r,k);s.lineTo(r,0);s.closePath()
 return panel(new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false,curveSegments:14}),c,x,y,z)
}
// Vidrio emplomado. El relleno sigue exactamente el contorno del vano.
function vitral(x,y,z,w,h){
 const g=ojiva(x,y,z,w,h,vidrio,.12),m=g.material
 const textura=tx(lienzo(192,576,(c,W,H)=>{
  c.fillStyle='#294163';c.fillRect(0,0,W,H)
  for(let i=-1;i<10;i++)for(let j=-1;j<20;j++){
   let u=i*24+(j%2)*12,v=j*32
   c.fillStyle=['#35567e','#7398ad','#4c7199','#426090','#b88168','#e1b978'][(i*9+j*7+1000)%17<2?5:((i+3)*9+(j+2)*13)%5]
   c.beginPath();c.moveTo(u,v-27);c.lineTo(u+11,v);c.lineTo(u,v+27);c.lineTo(u-11,v);c.fill()
  }
  c.lineWidth=6;c.strokeStyle='#192943'
  for(let i=0;i<4;i++)c.strokeRect(3+46*i,0,47,H)
 }))
 const uv=g.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/w+.5,uv.getY(i)/h)
 m.map=m.emissiveMap=textura;m.emissive.setHex(0xffdcaa);m.emissiveIntensity=0;arcosLit.push(m)
}

// El atrio de la iglesia está a la cota del salón.
bake(fachada)
const primerTemplo=room.children.length
const templo=-16.4,azul=0x1b5ea9,sombraAzul=0x153f7c,bisel=0x358bd2,laton=0xe3bc70
const relieve=(x,y,z,r,c)=>inst(2,c,x,y,z,2*r,.075,2*r,pi/2)
function cruz(x,y,z,s){
 B(0x946536,x,y,z,.118*s,1.32*s,.105*s);B(laton,x,y+.235*s,z,.82*s,.125*s,.13*s)
 B(laton,x,y,z+.046,.079*s,1.3*s,.063*s)
}
function roseta(x,y,z,r,clase=0){
 relieve(x,y,z,r,0x947046);relieve(x,y,z+.052,r*.935,laton)
 relieve(x,y,z+.093,r*.816,clase===1?white:0x2d3541)
 inst(6,0xffdf88,x,y,z+.142,r*1.84,r*1.84,r*.42)
 if(clase===1){
  obj(4,mat(white,{map:tx(letras('IHS',256,256,152,'#926420','','Georgia')),transparent:true}),x,y,z+.16,r*1.47,r*1.47)
 }else for(let j=0;j<8;j++){
  const a=j*pi/4
  B(clase===2?0x99795d:laton,x+.405*r*sin(a),y+.405*r*cos(a),z+.15,(clase===2?.033:.106)*r,.775*r,.04,0,0,-a)
 }
}
function ranura(x,y,z,w,h,angulo=0){
 const a=sin(angulo),b=cos(angulo)
 for(let [i,c] of [azul,0xc9dcf0,0x393435].entries()){
  let f=i*.086
  ojiva(x+f*a,y+.07*i,z+f*b,w-i*.155,h-.207*i,c,.083).rotation.y=angulo
 }
 for(let i=1;i<6;i++)B(0x9e8862,x+.265*a,y+i*(h-w*.56)/5.54,z+.265*b,w-.33,.041,.035,0,angulo)
 B(azul,x+.165*a,y-.076,z+.165*b,w+.3,.19,.38,0,angulo)
}
// Nave más alta que las capillas laterales, teja de barro y contrafuertes.
B(nieve,templo,7.21,-12.77,11.94,14.71,34.26)
tejas(templo,14.73,-12.83,34.83,12.42,3.54,pi/2)
B(nieve,templo,8.53,4.42,7.56,17.21,1.17)
panel(poligono([[-4,0],[0,3.91],[4,0]]),nieve,templo,17.08,5.012)
B(0xb88752,templo,.53,5.291,16.09,1.071,.38)

B(0xc09865,templo,1.92,5.237,16.13,1.83,.47)
for(let s of [-1,1]){
 const x=templo+s*5.9
 B(nieve,templo+s*6.91,4.17,-14.53,2.17,8.59,29.87)
 B(azul,templo+s*7.94,8.3,-14.53,.36,.27,29.93)
 B(0xb57c48,templo+s*7.964,1.315,-14.65,.19,2.99,29.61)
 B(bisel,templo+s*7.987,2.85,-14.62,.25,.15,29.62)
 B(azul,templo+s*5.963,14.38,-14.52,.26,.29,29.89)
 const map=ceramica.clone();map.repeat.set(5,1);map.needsUpdate=true
 obj(0,mat(0xf5dacc,{map}),templo+6.99*s,8.98,-14.6,30,.183,2.79,.393*s,pi/2)
 for(let j=0;j<6;j++){
  let z=-2.22-j*4.87
  B(0xd5e2ed,templo+s*7.999,5.49,z-2.27,.3,5.26,.31)
  for(let v of [-1,1]){
   let u=templo+s*5.99
   ojiva(u,10.17,z+v*.62,1.15,2.91,azul,.134).rotation.y=s*pi/2
   ojiva(u+.139*s,10.25,z+v*.62,.875,2.59,vidrio,.05).rotation.y=s*pi/2
  }
  B(azul,templo+s*6.1,10.1,z,.39,.158,2.84)
  if(j<2)ranura(templo+s*7.99,3.36,z,2.1,4.84,s*pi/2)
  else ojiva(templo+s*7.99,4.61,z,.84,2.18,vidrio,.06).rotation.y=s*pi/2
 }
 linea(azul,templo+s*4,17.08,templo,21.01,5.054,.34,.43)
 linea(bisel,templo+s*3.86,16.67,templo,20.47,5.137,.135,.22)
 B(nieve,x,8.91,2.92,4.49,18.08,4.85)
 for(let a of [-1,1]){
  let u=x+a*1.854
  B(0xd3e2f1,u,10.31,5.41,.641,15.17,.32)
  B(nieve,u,10.3,5.573,.428,15.15,.11)
  for(let y of [6.25,9.94,12.68,15.76])B(0xbccfe4,u,y,5.634,.163,y===6.25?5.93:1.68,.02)
  B(0xd4e2f0,x+s*2.252,10.28,2.93+a*1.974,.32,15.14,.63)
  for(let h of [2.86,9.14,11.04,14.17,17.74]){
   B(azul,u,h,5.49,.798,.207,.57);B(bisel,u,h+.118,5.49,.83,.057,.6)
  }
 }
 for(let h of [2.86,9.14,11.04,14.17,17.74]){
  B(sombraAzul,x,h-.104,2.95,4.72,.183,5.17)
  B(azul,x,h+.026,2.94,4.82,.161,5.29)
  B(bisel,x,h+.11,2.94,4.84,.056,5.35)
 }
 for(let k=0;k<4;k++)for(let j=0;j<6;j++){
  const c=[0xb48049,0xc28f56,0xcd9c5a,0xb9824e,0xca9859][(j*3+k*4)%5]
  B(c,templo+s*(2.704+.99*j),1.248+.439*k,5.537,.984,.431,.29)
  B(c,x+s*2.27,1.248+.439*k,.816+.831*j,.25,.431,.827)
 }
 ranura(x,3.59,5.363,2.37,5.16)
 ranura(x+s*2.25,3.56,2.96,2.25,5.17,s*pi/2)
 for(let j=-3;j<=3;j++)B(0xc5d5e6,x+j*.339,3.274,5.45,.166,.29,.316)
 roseta(x,10.08,5.38,.443)
 roseta(x,12.61,5.38,1.027,2)
 inst(2,laton,x+s*2.29,12.61,2.95,1.93,.13,1.93,0,0,pi/2)
 inst(2,vidrio,x+s*2.36,12.61,2.95,1.65,.13,1.65,0,0,pi/2)
 B(nieve,x,18.64,2.94,3.65,1.84,3.87)
 ojiva(x,14.28,5.368,2.91,5.28,azul,.121)
 ojiva(x,14.31,5.498,2.53,4.94,nieve,.105)
 vitral(x,14.39,5.615,1.957,4.37)
 for(let a of [-1,1]){
  for(let j=0;j<2;j++){
   const u=x+a*(1.54+.409*j)
   C(laton,u,14.86,5.744,.294,1.14)
   inst(7,0xbc873f,u,15.68,5.75,.496,.669,.495)
  }
 }
 inst(8,nieve,x,20.15,2.94,3.72,2.13,3.72,0,pi/8)
 inst(8,azul,x,19.28,2.94,4.07,.249,4.07,0,pi/8)
 for(let j=0;j<4;j++){
  const a=j*pi/2,u=x+1.749*sin(a),v=2.94+1.749*cos(a)
  ojiva(u,19.58,v,1.27,1.99,azul,.078).rotation.y=a
  ojiva(u+.087*sin(a),19.62,v+.087*cos(a),1.017,1.716,0x445469,.065).rotation.y=a
  for(let k=0;k<8;k++)B(0xc8d3d7,u+.175*sin(a),19.74+.155*k,v+.175*cos(a),.99,.062,.07,0,a)
 }
 inst(8,sombraAzul,x,21.09,2.94,4.218,.21,4.218,0,pi/8)
 inst(7,0x2376c4,x,24.01,2.94,4.36,5.91,4.36,0,pi/8)
 for(let j=0;j<8;j++){
  const a=j*pi*.25+pi/8
  B(0x18589a,x+1.097*sin(a),24.015,2.94+1.097*cos(a),.073,6.31,.075,-.354,a)
  if(j%2===0)for(let k=1;k<=7;k++)inst(9,laton,x+2.22*(1-k/8)*sin(a),21.056+.741*k,2.94+2.22*(1-k/8)*cos(a),.105,.119,.105)
 }
 E(laton,x,27,2.94,.295);cruz(x,27.667,2.94,1.04)
}
cruz(templo,21.64,5.03,1.07)
ojiva(templo,9.05,5.038,7.29,10.7,sombraAzul,.123)
ojiva(templo,9.07,5.166,6.944,10.42,azul,.121)
ojiva(templo,9.08,5.297,6.55,10.048,nieve,.115)
for(let s of [-1,1]){
 let x=templo+s*1.242
 ojiva(x,9.23,5.43,2.62,7.11,azul,.128)
 ojiva(x,9.27,5.57,2.224,6.76,nieve,.114)
 vitral(x,9.39,5.71,1.924,6.37)
 for(let k=0;k<4;k++)B(0x8a7451,x,9.86+k*1.296,5.842,1.88,.055,.065)
}
for(let i=-1;i<=1;i++){
 let x=templo+i*2.46
 C(azul,x,12.09,5.85,.296,5.68);C(bisel,x,14.76,5.85,.38,.142)
 B(sombraAzul,x,14.97,5.85,.49,.166,.498)
}
roseta(templo,17.38,5.44,.788,2);roseta(templo,19.824,5.05,.336)
panel(poligono([[-3.54,0],[0,4.037],[3.54,0]]),nieve,templo,6.63,6.024)
B(nieve,templo,3.918,5.747,6.87,5.81,.574)
for(let s of [-1,1]){
 linea(azul,templo+s*3.6,6.68,templo,10.81,6.08,.29,.36)
 linea(bisel,templo+s*3.45,6.46,templo,10.48,6.18,.086,.21)
 C(azul,templo+s*3.288,3.863,6.156,.269,5.66)
}
cruz(templo,11.484,6.088,1.335)
roseta(templo,9.05,6.149,.699,1)
for(let [i,c] of [sombraAzul,azul,nieve,azul,laton].entries())ojiva(templo,1.017,6.049+.067*i,6.156-.393*i,7.341-.241*i,c,.065)
// Reja en dos hojas. El dibujo también cubre el tímpano apuntado.
const reja=ojiva(templo,1.017,6.394,4.345,6.278,white,.055)
const forja=tx(lienzo(768,1152,(c,w,h)=>{
 c.fillStyle='#171e29';c.fillRect(0,0,w,h)
 function aro(x,y,r,n){c.beginPath();c.arc(x,y,r,0,2*pi);c.lineWidth=n;c.stroke()}
 for(let i=0;i<2;i++){
  c.save();c.translate(384,0);c.scale(i?1:-1,1)
  for(let j=0;j<8;j++){
   let x=24+48*j;c.fillStyle='#817454';c.fillRect(x,0,4,h)
   for(let k=0;k<20;k++){
    const y=28+58*k;c.strokeStyle=(j+k)%2?'#d3b67b':'#a7a6a1';aro(x,y,19,3)
    c.beginPath();c.moveTo(x-21,y+29);c.lineTo(x+21,y-29);c.lineWidth=3;c.stroke()
   }
  }
  c.strokeStyle='#cfaf75';c.lineWidth=8;c.strokeRect(9,522,363,617)
  for(let y of [536,785,1116]){c.fillStyle='#907951';c.fillRect(0,y,384,8)}
  c.fillStyle='#20232a';c.beginPath();c.ellipse(192,828,129,221,0,0,2*pi);c.fill()
  c.strokeStyle='#e2c78d';c.lineWidth=7;c.stroke()
  for(let k=0;k<12;k++){c.save();c.translate(192,828);c.scale(.58,1);c.rotate(pi*k/6);c.beginPath();c.ellipse(0,88,32,108,0,0,2*pi);c.lineWidth=4;c.stroke();c.restore()}
  aro(192,828,36,11);aro(54,838,17,9);c.restore()
 }
 c.save();c.translate(384,323)
 for(let i=0;i<16;i++){c.rotate(pi/8);c.fillStyle='#26313c';c.beginPath();c.ellipse(0,72,23,94,0,0,2*pi);c.fill();c.strokeStyle='#ecd59b';c.lineWidth=4;c.stroke()}
 aro(0,0,46,10);aro(0,0,172,8);c.restore()
}))
const uvReja=reja.geometry.attributes.uv
for(let i=0;i<uvReja.count;i++)uvReja.setXY(i,uvReja.getX(i)/4.345+.5,uvReja.getY(i)/6.278)
reja.material.map=forja
B(0x9d855e,templo,2.782,6.48,.066,3.53,.07)
for(let x of [templo-5.9,templo,templo+5.9])lucesPlaza.push([x,1.34,6.73,4.14],[x,14.34,5.94,1.98])
const capilla=new T.Group();fachada.add(capilla);bake(capilla)
for(let child of room.children.slice(primerTemplo))capilla.add(child)
capilla.position.y=-1.08
for(let luz of lucesPlaza)if(luz[0]<-8)luz[1]-=1.08
for(let x of [-6.06,6.06])lucesPlaza.push([x,5.95,5.42,1.37])

// El predio del colegio se prolonga por encima del cruce en T.
B(0xd6c8b5,45,-.397,-18.91,140,.54,45.28)
B(0x9b765d,45,1.83,-31.28,140,4.45,1.53)
B(0xd5bfaa,80.55,-.69,6.44,70.28,1.22,4.02)
for(let [x,z,w,d,h] of [[6.41,-26,29.16,7,11.8],[17.85,-13.93,6.28,17.4,10.05],[43.1,-26,43.96,7,11.55],[52.99,-.41,24.53,10,10.85]]){
 const galeria=x===43.1
 B(cal,x,h/2-.09,z,w,h+.18,d)
 if(galeria){
  for(let s of [-1,1])B(0xbd3f46,x,h+.461,z+s*1.911,w+.83,.215,4.053,s*.247)
  B(0xe96864,x,h+.986,z,w+.95,.15,.32)
  for(let y of [2.22,5.71,9.32]){
   B(0x593e38,x,y,z+3.58,w-1.48,2.13,.18)
   B(0x93995f,x,y-.556,z+3.76,w-1.32,.32,.24)
   for(let i=-4;i<=4;i++)B(cal,x+i*4.524,y,z+3.83,.466,2.95,.98)
  }
 }else{
  tejas(x,h+.13,z,Math.max(w,d),Math.min(w,d)+1.13,d>w?1.55:1.84,d>w?pi/2:0)
  for(let j=1.76;j<Math.max(w,d)-.5;j+=3.63){
   if(x===52.99){
    vano(x+j-w*.5,8.1,4.66,1.6,2.33,j<10)
    vano(x+j-w*.5,3.75,4.66,1.61,2.3,false)
    B(vidrio,x+j-w*.5,1.011,4.633,1.18,.68,.14)
   }else for(let y of [2.23,5.61,8.93]){
    if(w>d)B(vidrio,x-w/2+j,y,z+3.59,1.52,2.12,.14)
    else B(vidrio,x-3.18,y,z-d/2+j,.19,2.08,1.68)
   }
  }
 }
}
for(let x of [41,48,55,62,65])B(bordo,x,5.42,4.683,.44,10.9,.317)
for(let y of [.36,1.7,5.91])B(bordo,53,y,4.71,24.4,.21,.267)

// Cancha escolar, dos galerías, patio del claustro.
B(0xb96b55,43.1,-.073,-13.93,43.94,.075,16.85)
B(0x4681af,42,-.02,-13.9,31.21,.051,15.53)
B(0x43966e,42,.013,-13.9,26.03,.024,12.4)
B(white,42,.039,-13.9,.072,.023,12.47)
inst(6,white,42,.053,-13.9,4.2,4.2,.061,pi/2)
for(let s of [-1,1]){
 B(white,42+s*13,.034,-13.9,.099,.044,12.5)
 B(white,42,.035,-13.9+6.2*s,26,.044,.092)
 B(0xcb5348,42+s*10.82,.051,-13.9,4.29,.037,4.15)
 B(white,42+s*13.58,1.69,-13.9,.103,3.42,.11)
 B(white,42+s*12.68,3.32,-13.9,.12,.919,1.51)
}
B(0xb6aaa3,0,5.8,-8.62,16.23,.29,6.81)
for(let x of [-8,8])B(0xf4d7c3,x,5.97,-8.61,.215,.54,6.82)
B(0xf4d7c3,0,5.97,-11.95,16.21,.54,.28)
for(let j=0;j<2;j++){
 B(0x775f5e,-4.15+j*7.93,5.96,-8.55,4.56,.22,2.74)
 for(let i=-2;i<3;i++)B(0x73919d,-4.15+j*7.93+.86*i,6.1,-8.55,.809,.071,2.49)
}
B(0xb4a79d,3,-.09,-13.84,17.86,.11,15.34)

}
for(let child of room.children.slice(inicioFrente))if(child!==sky)fachada.add(child)
bake(fachada)

// Un solo trazado para la circulación, los andenes y los predios de las esquinas.
// En la plaza, la iglesia queda a la derecha de la carrera x = -30.
const redSuba={
 ejeX:i=>-30+75*i,ejeZ:j=>12.5+50*j,
 anden:4.18, retiro:5.64,
 carril(eje,via,dir){
  if(eje)return this.ejeX(via)-1.66*dir
  // Hay una franja de aparcamiento junto al estudio.
  if(via===0)return dir===1?14.65:12.18
  return this.ejeZ(via)+1.66*dir
 },
 centro(eje,dir,indice,t){
  // Los dos sentidos de una misma calle avanzan en la misma fase.
  // Las transversales pasan por los cruces medio periodo después.
  const n=eje?8:6, paso=eje?50:75
  const fase=(t/13.8+indice+(eje?.5:0))%n
  return (eje?12.5:7.5)+dir*(fase-n/2)*paso+(eje?0:-37.5*dir)
 }
}
// Carrera 90 y 91 hacia -X. Calle 146C Bis hacia +Z, calle 147 hacia -Z.
// El giro físico sigue el arco y atraviesa la misma malla de nivel que el asfalto.
function rutaSuba(auto,t){
 const {eje,via,dir,indice,fijo}=auto
 if(fijo!==null)return [fijo,9.757,pi]
 if(eje&&via===1){
  // Desde el carril sur de la carrera 90 se dobla a la izquierda en la T.
  const R=4.4,x=43.53,z=14.42
  let u=redSuba.centro(0,-1,indice,t)
  if(u< -183)u+=450
  const s=x+R-u
  if(s<=0)return [u,z,pi]
  if(s<R*pi/2){let a=s/R;return [x+R-R*sin(a),z+R*(1-cos(a)),pi+a]}
  const d=s-R*pi/2
  const limite=112.5+x+R-45-R*pi/2
  const v=(62.5-z-R)/limite
  return [x,z+R+(d<limite?d*v+(2/3-v)*d*(1-d/limite)*(1-2*d/limite):62.5-z-R+(d-limite)*2/3),-pi/2]
 }
 if(eje&&via===0){
  // La calle 147 desemboca en la 89. El tramo recto superior es peatonal.
  let u=redSuba.centro(1,-1,indice,t)
  if(u< -166)u+=400
  const x=-28.59,z=-36.03,R=5.27,d=z+R-u
  if(d<=0)return [x,u,pi/2]
  if(d<R*pi/2){
   let a=d/R
   return [x-R*(1-cos(a)),z+R-R*sin(a),pi/2+a]
  }
  const s=d-R*pi/2
  const distancia=s<42?s-12*(1-cos(pi*s/42))/2:s<60?30+s-42+(s-42)**2/72:52.5+1.5*(s-60)
  return [x-R-distancia,z,pi]
 }
 const u=redSuba.centro(eje,dir,indice,t),lateral=redSuba.carril(eje,via,dir)
 return eje?[lateral,u,-dir*pi/2]:[u,lateral,dir===1?0:pi]
}


const farolesSuba=[]
// Coordenadas del plano base. Se mantiene la fase de cada cruce aun cuando
// se alarga la manzana. Un único perfil determina la vía y sus vehículos.
const relieveSuba={
 z(z){return z+.46*Math.max(0,Math.min(41,z-17))},
 desvio(z){return -6.6*S(-17,-57,z)},
 curva(x){return 1.98*S(-34,-23,x)*(1-S(-20,-6,x))},
 // Z crece cuesta abajo. Las carreras se nivelan en toda su anchura.
 cota(j){return -.87-4.86*j-(j>0?2.34:0)},
 nivel(z){
  const j=Math.floor((z-12.5)/50),u=(z-17-50*j)/41
  if(u>=1)return this.cota(j+1)
  return this.cota(j)+(this.cota(j+1)-this.cota(j))*this.rampa(u)
 },
 desdeMundo(z){return z<17?z:z<76.86?17+(z-17)/1.46:z-18.86},
 plaza(x,z){return -3.29-.1035*(z-31)-.003*(x-7.5)},
 rampa(t){t=cl(t);const s=Math.min(t,1-t),m=s<.085?s*s/.17:s-.0425;return t<.5?m/.915:1-m/.915},
 punto(x,z){return [x+this.desvio(z)*(1-S(-31,116,x)),this.nivel(z)-.634,this.z(z)-.251*S(-40,-29,x)*(1-S(-14,-5,x))*S(9.8,12,z)*(1-S(12.5,14.45,z))+this.curva(x)*S(4,9,z)*(1-S(17,26,z))]},
 coche(a,t){
  const [x,z,ang]=rutaSuba(a,t),u=cos(ang)*.27,v=-sin(ang)*.27
  const [X,Y,Z]=this.punto(x,z),p=this.punto(x+u,z+v),q=this.punto(x-u,z-v)
  return [X,Y,Z,Math.atan2(q[2]-p[2],p[0]-q[0]),Math.atan2(p[1]-q[1],Math.hypot(p[0]-q[0],p[2]-q[2]))]
 }
}
const RS=relieveSuba
// Superficies continuas de calzada, andén y terrazas. Las juntas se
// comparten en el perfil, incluidos los cambios de pendiente.
const acerasUnidas={v:[],i:[]}
function superficieSuba(grupo,m,n,k,pos,du=1,dv=1){
 const g=new T.BufferGeometry(),vertices=[],uv=[],indices=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/k
  vertices.push(...pos(u,v));uv.push(u*du,v*dv)
  if(i<n&&j<k){const a=j*(n+1)+i,b=a+n+1;indices.push(a,b,a+1,b,b+1,a+1)}
 }
 
 if(grupo===sky&&m===baldosin){
  const base=acerasUnidas.v.length/3
  acerasUnidas.v.push(...vertices)
  for(const index of indices)acerasUnidas.i.push(base+index)
  return
 }
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals()
 const q=new T.Mesh(g,m);q.receiveShadow=true;grupo.add(q);return q
}
const asfalto=mat(0x797783,{side:T.DoubleSide}),baldosin=mat(0xdecbb6,{side:T.DoubleSide})
// La altura del asfalto solo depende de la distancia entre carreras.
// El patio del estudio y la cancha forman una terraza detrás de la iglesia.
for(const [a,b] of [[-360,-25.819],[-25.819,40.821],[40.821,115.81],[115.81,360]]){
 superficieSuba(sky,asfalto,1,1440,(u,v)=>{
  const z=v*720-360
  let h=RS.nivel(z)-.64
  if(a===-25.819)h-=1.85*S(18,24,z)*(1-S(44,58,z))
  if((a===-25.819||a===40.821)&&z>-32.8&&z<7)h=Math.min(h,-.74)
  return [a+(b-a)*u,h,RS.z(z)]
 })
}

function aceraBarrio(x,z,w,d,bahia=false){
 const tramos=24
 const nivel=(u,v,h)=>{let b=z+d*(v-.5);if(bahia)b+=1.62*(1-v)*S(89,99,x+w*(u-.5))*(1-S(130,136,x+w*(u-.5)));return [x+w*(u-.5)+RS.desvio(b)*(1-S(-31,116,x+w*(u-.5))),RS.nivel(b)+h,RS.z(b)]}
 superficieSuba(sky,baldosin,bahia?90:1,tramos,(u,v)=>nivel(u,v,-.11))
 for(let j=0;j<2;j++){
  superficieSuba(sky,baldosin,1,tramos,(u,v)=>nivel(j,v,-.11-u*.562))
  superficieSuba(sky,baldosin,bahia?90:1,1,(u,v)=>nivel(u,j,-.11-v*.562))
 }
}
function raya(c,x,z,w,d){
 const [X,Y,Z]=RS.punto(x,z),a=RS.punto(x-w/2,z-d/2),b=RS.punto(x+w/2,z+d/2)
 const recta=w>d,dx=b[0]-a[0],dz=b[2]-a[2]
 const ang=recta?-Math.atan2(RS.punto(x+w/2,z)[2]-RS.punto(x-w/2,z)[2],w):Math.atan2(RS.desvio(z+d/2)-RS.desvio(z-d/2),dz)
 B(c,X,Y+.018,Z,w,.024,recta?d:Math.hypot(dz,dx-w),recta?0:Math.atan2(a[1]-b[1],dz),ang)
}



for(let u of [-1,1]){
  let x=u===-1?-25.59:10.37
 C(ink,x,2.34,7.91,.088,7.31);C(ink,x,-.607,7.91,.22,1.28)
 B(ink,x,5.94,8.64,.094,.09,1.49);P(white,x,5.825,9.35,.57,.21,1.03)
}
shade(3,-.115,-.5,32,20)

// Andenes, escalinata diagonal y jardín de la plaza.
seed=plazaSeed
const parque=new T.Group();sky.add(parque)
{
const andes=0x61504b,metal=0x34465a,limon=0x92ac69,arcilla=0xb96343
const r=rand
function zona(p,y,color){
 const g=new T.Shape();p.forEach(([x,z],i)=>i?g.lineTo(x,-z):g.moveTo(x,-z));g.closePath()
 let q=obj(new T.ShapeGeometry(g),mat(color),0,y,0,1,1,1,-pi/2,0,0,parque)
 q.receiveShadow=true
}
function borde(a,b,t,y,h,color){
 const [x,z]=a,[u,v]=b
 B(color,(x+u)/2,y,(z+v)/2,Math.hypot(x-u,z-v),h,t,0,Math.atan2(z-v,u-x))
}
function jardin(p,c=limon){
 zona(p,-.258,c)
 p.forEach((a,i)=>borde(a,p[(i+1)%p.length],.21,-.281,.35,0xddd1b7))
}
function tronco(x,z,h,c,delta=0){
 inst(8,c,x,h*.5-.27,z,h*.074,h,h*.079,0,0,delta)
}
function arbol(x,z,H,base=-.22,palma=false){
 const a=H*.45
 obj(4,shadow,x,base+.035,z,a*2.81,a*2.43,1,-pi/2+(z>27?.103:0),0,0,parque)
 if(palma){
  inst(8,0x9d9380,x,base+H*.415,z,.38,H*.83,.38)
  for(let j=0;j<17;j++){
   const t=j*2.4,r=H*.152,q=.51+(j%5)*.277
   inst(9,j%2?0x608b6b:0x82a488,x+r*sin(t),H*.828+base+H*.103*cos(q),z+r*cos(t),.55,H*.399,.51,q,t)
  }
  return
 }
 let b=r()*6
 inst(8,andes,x,base+H*.27,z,H*.058,H*.56,H*.056)
 for(let j=0;j<6;j++){
  const t=j*2.4+b,R=a*(.305+.29*r()),Y=H*(.64+.24*r())
  inst(8,andes,x+R*.5*sin(t),base+H*.49,z+R*.5*cos(t),.218,Math.hypot(H*.39,R),.21,Math.atan2(R,H*.39),t)
  for(let k=0;k<6;k++){
   let v=k*2.93+t,u=k?a*r()*.444:0
   inst(9,[0x639464,0x547e61,0x398476,0x86a666,0x659b76,0x507d59][(k+j)%6],x+R*sin(t)+u*sin(v),base+Y+H*(r()-.53)*.19,z+R*cos(t)+u*cos(v),a*(.63+r()*.4),a*(.51+r()*.37),a*(.59+r()*.51),.09,t)
  }
 }
}
function asiento(x,z,theta=0,base=-.47){
 const parte=(col,u,y,v,w,h,d)=>B(col,x+cos(theta)*u+sin(theta)*v,base+y,z-sin(theta)*u+cos(theta)*v,w,h,d,0,theta)
 for(let i=0;i<4;i++)parte(0xae704c,0,.47,i*.158-.23,2.88,.075,.132)
 for(let j=0;j<3;j++)parte(0xbb8057,0,.71+j*.164,-.309,2.88,.123,.086)
 for(let u of [-1.12,1.12]){parte(metal,u,.136,0,.078,.708,.58);parte(metal,u,.73,-.34,.083,.85,.08)}
}
function farola(x,z,y,h=5.26){
 C(metal,x,y+h/2,z,.092,h);C(metal,x,y+.41,z,.245,.9)
 C(metal,x,y+h-.61,z,.25,.11);C(0xffd098,x,y+h-.31,z,.43,.56)
 inst(7,metal,x,y+h+.114,z,.74,.32,.74)
 lucesPlaza.push([x,y+h-.32,z,3.26,y+.056])
}
// La carrera, el andén bajo y la plataforma continua frente al salón.
const piedra=mat(0x9b9489,{side:T.DoubleSide})
const losa=mat(0xd4c7b5,{side:T.DoubleSide})
const tablon=mat(0xbcad9e,{side:T.DoubleSide})
const cotaAlta=-.063,cotaBaja=-1.201
const fila=(x0,x1,z0,z1,y,c)=>B(c,(x0+x1)*.5,(y-1.57)/2,(z0+z1)*.5,x1-x0,1.57+y,z1-z0)
fila(-23.73,45.38,3.91,7.43,cotaAlta,0xd9cbb9)
for(let i=0;i<58;i++){
 let x=-23.73+i*1.19
 for(let k=0;k<3;k++)B([0xd6c9ba,0xd9cebd,0xcebfad][(i+k*7)%3],x+.591,-.051,5.073+.933*k,1.179,.032,.915)
}
for(let i=0;i<48;i++){
 const x=-8.17+i*1.114
 if(x>11.44&&x<15.02)continue
 B(0xc9bfad,x+.556,-.112,7.451,1.113,.143,.238)
 for(let k=0;k<4;k++)for(let j=0;j<2;j++){
  const w=k%2?(j?.64:.474):.557
  B([0x7c7469,0x91867a,0x70685f,0x9b9081,0x837567][(i*7+j*2+k*3)%5],x+(j?1.114-w*.5:w*.5),-.32-k*.257,7.467,w-.015,.247,.069+.038*sin(i*13+k*7+j))
 }
}
superficieSuba(parque,losa,95,1,(u,v)=>{
 const x=-25.79+71.17*u
 return [x,cotaBaja,4.4+v*(4.139+RS.curva(x))]
})
superficieSuba(parque,tablon,95,1,(u,v)=>{
 const x=-25.79+71.17*u
 return [x,cotaBaja-.339*v,8.539+RS.curva(x)]
})
for(let i=0;i<68;i++){
 const x=-25.5+1.04*i
 B(0xdbcebb,x,-1.269,8.505+RS.curva(x),1.051,.155,.132,0,-Math.atan(RS.curva(x+.5)-RS.curva(x-.5)))
}
// Siete huellas con el extremo redondeado alrededor de la esquina.
const frenteTemplo=-8.169
function bordeAtrio(u,k,y){
 const radio=2.41+.334*k
 const a=Math.min(1,u*3.6)*pi/2
 const tramo=Math.max(0,(u-1/3.6)/(1-1/3.6))
 return [-21.321-radio*cos(a)+tramo*(frenteTemplo+21.321),y,5.011+radio*sin(a)]
}
for(let k=0;k<7;k++){
 const y=cotaAlta-k*(cotaAlta-cotaBaja)/7
 superficieSuba(parque,k%2?losa:tablon,54,1,(u,v)=>bordeAtrio(u,k+v,y))
 superficieSuba(parque,piedra,54,1,(u,v)=>bordeAtrio(u,k+1,y-v*.168))
 superficieSuba(parque,losa,54,1,(u,v)=>bordeAtrio(u,k+1,y-.038*v+.003))
 for(let u of [0,1])superficieSuba(parque,piedra,1,1,(a,v)=>bordeAtrio(u,k+a,y-v*(y-cotaBaja)))
}
fila(-23.73,-8.17,4.91,7.424,cotaAlta,0xd0c3af)
for(let k=0;k<6;k++){
 const f=k/6,top=cotaAlta-f*(cotaAlta-cotaBaja)
 fila(11.86,15.211,7.425,7.586+.152*k,top,k%2?0x928579:0xa49987)
}
for(let i=0;i<9;i++){
 const z=7.709+.087*i
 B(0xb8ab98,40.75+i*.523,-.135-i*.135,z,.565,.157,.987,0,0,-.245)
}
// La acera de la calle 147 sube hasta la esquina posterior.
superficieSuba(parque,baldosin,1,65,(u,v)=>{
 let z=5.1-87.8*v
 return [-25.81+RS.desvio(z)+u*(1.94-RS.desvio(z)),RS.nivel(z)-.244,z]
})
superficieSuba(parque,tablon,1,65,(u,v)=>{
 let z=5.1-87.8*v
 return [-25.81+RS.desvio(z),RS.nivel(z)-.244-.426*u,z]
})
for(let j=0;j<10;j++){
 let z=4.5-j*.51,h=RS.nivel(z)-.244
 for(let x of [-24.91,-25.24])C(0xb68443,x,h+.381,z,.056,.812)
 B(0xc39746,-25.08,h+.781,z,.39,.069,.07)
}



// Remate peatonal de la 147. En la esquina se dobla por la 89.
// Tres tramos con descansos, taludes de césped y un muro pintado.
{
 const pie=-41.69,origen=RS.nivel(pie)-.64
 const linea=z=>-30+RS.desvio(z)
 const peldaños=42,desnivel=.187,huella=.546
 function distancia(i){return i*huella+1.69*Math.floor(i/10)}
 const altura=v=>origen+v*desnivel
 const talud=mat(0x80a653,{side:T.DoubleSide})
 for(let k=0;k<peldaños;k++){
  let inicio=pie-distancia(k),fin=pie-distancia(k+1),z=(inicio+fin)*.5,x=linea(z),y=altura(k+1),d=inicio-fin
  B(k%2?0x847e74:0x968e85,x,(y+origen)*.5-.028,z,2.72,y-origen+.06,d+.024)
  B(0xd4c1a4,x,y+.004,inicio-.056,2.72,.021,.101)
  for(let lado of [-1,1]){
   const borde=lado>0?4.09:4.18
   const X=x+lado*1.443
   B(0xc2b8a2,X,y+.044,z,.163,.177,d+.025,Math.atan(desnivel/d))
   superficieSuba(parque,talud,1,1,(u,v)=>{
    const Z=inicio-d*v;return [linea(Z)+lado*(1.49+(borde-1.49)*u),altura(k+v)+.046,Z]
   })
   if(k%4===0)C(metal,X,y+.489,inicio,.056,1.07)
   B(metal,X,y+.95,z,.068,.068,Math.hypot(d,desnivel)+.045,Math.atan(desnivel/d),0)
   const pared=lado===1
   let h=y-origen+(pared?2.91:1.63)
   B(pared?0xbfafa0:0x537848,x+lado*4.127,origen+h/2,z,.468,h,d+.1)
   if(!pared)inst(9,k%2?0x578451:0x3a6749,x-3.986,y+1.21,z,.98,1.37,1.83,0,k)
   else{
    B(0x645c52,x+3.942,y+2.92,z,.61,.125,d+.1)
    B([0x5798a2,0xd58472,0x467d84,0xe7aa5d][Math.floor(k/4)%4],x+3.874,y+1.21,z,.066,1.12+.71*sin(k*.47),d+.04)
   }
  }
 }
 let cima=pie-distancia(peldaños),y=altura(peldaños)
 B(0x85a365,-36.6,(y+origen)/2,cima-5.34,8.32,y-origen,10.71)
 // El pequeño descanso superior vuelve a unirse con la acera del fondo.
 superficieSuba(parque,talud,1,14,(u,v)=>{
  let z=cima-10.68-5.5*v
  return [-40.74+8.28*u,y+(RS.nivel(z)-.14-y)*v,z]
 })
 for(let i=0;i<5;i++)arbol(-39.4+i*1.41,cima-3.4-i%2*2.6,6+i*.64,y)
 for(let k of [6,16,26,36]){
  let z=pie-distancia(k)
  farola(linea(z)-2.61,z,altura(k),4.82)
 }
 for(let k=0;k<13;k++){
  let z=-17-k*1.66
  if(z<-33)break
  C(metal,-25.04+RS.desvio(z),RS.nivel(z)+.046,z,.131,.641)
 }
 B(0x1b4460,-29.98,origen+2.25,-41.63,3.48,4.49,.27)
 for(let k=0;k<14;k++)B(0x2d5967,-31.51+k*.236,origen+2.25,-41.481,.039,4.27,.062)
 for(let x of [-31.72,-28.24])for(let j=0;j<9;j++)B(j%2?0xe6b63c:0x383b3c,x,origen+.32+.445*j,-41.48,.177,.441,.098)
 for(let j=0;j<4;j++)B(0xe7c25c,-33.84,origen+.018,-40.71+j*.93,.429,.046,.343)
 for(let j=0;j<6;j++)B(0x505762,-30,RS.nivel(1.3+j*.09)-.612,1.3+j*.09,6.18,.051,.052,0,0,0)
}


const baldosa=tx(lienzo(512,512,c=>{
 c.fillStyle='#ac9785';c.fillRect(0,0,512,512)
 for(let i=0;i<32;i++)for(let j=-1;j<16;j++){let v=r()*23;c.fillStyle='rgb('+(202+v)+','+(178+v)+','+(152+v)+')';c.fillRect(j*32+16*(i%2),i*16,31,15)}
}))
baldosa.wrapS=baldosa.wrapT=T.RepeatWrapping;baldosa.repeat.set(1.22,1.34)
// Plaza. Terraza sobre la carrera, gradería diagonal y explanada con
// caída suave hacia la carrera 91. Las calles laterales bajan más deprisa.
const pisoPlaza=(x,z)=>RS.plaza(x,z)
const anchoParque=66.65,fondoParque=RS.z(58.27),inicioX=-25.823
const gradaZ=x=>25.98-.102*(x+19)
const terraza=-1.19
const adoquin=mat(white,{map:baldosa,bumpMap:baldosa,bumpScale:.022,side:T.DoubleSide})
const granito=mat(0x94877a,{side:T.DoubleSide})
function franjas(x0,x1,n,k,fn,material){return superficieSuba(parque,material,n,k,(u,v)=>{let x=x0+(x1-x0)*u;return [x,...fn(x,v)]},(x1-x0)/7,6)}
franjas(inicioX,40.827,80,1,(x,v)=>[terraza,16.62+RS.curva(x)+v*(gradaZ(x)-16.61-RS.curva(x))],losa)
franjas(inicioX,40.827,80,1,(x,v)=>[terraza-.373*v,16.62+RS.curva(x)],piedra)
const escalones=9,paso=.537,finEscala=x=>gradaZ(x)+escalones*paso
function cotaEscala(x,k){return terraza+(pisoPlaza(x,finEscala(x))-terraza)*k/escalones}
for(let k=0;k<escalones;k++){
 const tira=(x,v)=>[cotaEscala(x,k),gradaZ(x)+paso*(k+v)]
 franjas(-19.6,33.7,1,1,tira,k%2?tablon:piedra)
 franjas(-19.6,33.7,1,1,(x,v)=>[cotaEscala(x,k+v),gradaZ(x)+paso*(k+1)],granito)
 franjas(-19.6,33.7,1,1,(x,v)=>[cotaEscala(x,k)+.019,gradaZ(x)+(k+.857+.14*v)*paso],mat([0xcba655,0xb1494a,0x35786f,0x466184][k%4],{side:T.DoubleSide}))

}
for(let [a,b] of [[inicioX,-19.6],[33.7,40.827]]){
 franjas(a,b,1,1,(x,v)=>[cotaEscala(x,v*escalones),gradaZ(x)+escalones*paso*v],mat(0x85a16b,{side:T.DoubleSide}))
}
franjas(inicioX,40.827,1,1,(x,v)=>{
 const z=finEscala(x)+(fondoParque-finEscala(x))*v
 return [pisoPlaza(x,z),z]
},adoquin)
for(let x of [inicioX,40.827]){
 let z0=16.62+RS.curva(x)
 superficieSuba(parque,piedra,1,86,(u,v)=>{
  let z=z0+(fondoParque-z0)*v
  let h=z<gradaZ(x)?terraza:z<finEscala(x)?cotaEscala(x,(z-gradaZ(x))/paso):pisoPlaza(x,z)
  return [x,h+u*(RS.nivel(17+(z-17)/1.46)-.684-h),z]
 })
}
franjas(inicioX,40.827,1,1,(x,v)=>[pisoPlaza(x,fondoParque)-v*.832,fondoParque],granito)
function cinta(x,z,u,v,w,y,c){
 const a=pisoPlaza(x,z)+y,b=pisoPlaza(u,v)+y,t=Math.hypot(x-u,z-v)
 B(c,(x+u)/2,(a+b)/2,(z+v)/2,t+.04,.032,w,0,Math.atan2(z-v,u-x),Math.atan2(b-a,t))
}
// El parque se recorre entre jardineras separadas. Los bordes de color
// siguen la pendiente de la plaza y se ensanchan al pie de cada talud.
const musgo=0x789757,menta=0x4ca892,mostaza=0xe0b355,rojo=0xc95351,azul=0x4286ae
const cesped=mat(0x7ca15b,{side:T.DoubleSide}),bordes=new Map()
function jardinera(p,tintes,H=.49,Y=pisoPlaza){
 const centro=p.reduce((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0])
 const fuera=p.map(([x,z])=>[x+Math.sign(x-centro[0])*.29,z+Math.sign(z-centro[1])*.29])
 const lerp=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]
 const punto=(p,h)=>[p[0],Y(...p)+h,p[1]]
 for(let j=0;j<p.length;j++){
  let k=(j+1)%p.length,c=Array.isArray(tintes)?tintes[j%tintes.length]:tintes
  if(!bordes.has(c))bordes.set(c,mat(c,{side:T.DoubleSide}))
  superficieSuba(parque,cesped,1,1,(u,v)=>punto(lerp(lerp(p[j],p[k],u),centro,v),H))
  superficieSuba(parque,bordes.get(c),1,1,(u,v)=>punto(lerp(lerp(fuera[j],fuera[k],u),lerp(p[j],p[k],u),v),H*v))
  let a=punto(p[j],H),b=punto(p[k],H),l=Math.hypot(a[0]-b[0],a[2]-b[2])
  B(c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,l+.086,.08,.14,0,Math.atan2(a[2]-b[2],b[0]-a[0]),Math.atan2(b[1]-a[1],l))
 }
}
function matera(x,z,w,d,a,c,h=.49,Y=pisoPlaza){
 jardinera([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[x+(w*i*cos(a)+d*j*sin(a))/2,z+(-w*i*sin(a)+d*j*cos(a))/2]),c,h,Y)
}
// Adoquín, cenefas y los paños que cruzan la explanada.
for(let j=0;j<5;j++)cinta(-25.5,35.587+j*7.86,40.48,27.58+j*7.86,.204,.017,0x78675d)
for(let [x,z,u,v] of [[-25.2,73.78,40.09,73.78],[-24.6,31.99,-24.6,74.1],[38.05,26,38.05,76.9],[-18.34,69.9,33.9,36.78],[11.14,52.11,29.85,76.5]])cinta(x,z,u,v,.168,.019,0x928172)
// Jardín de la 91, sendero transversal y dos islas de la calle 146C Bis.
jardinera([[-16.75,72.31],[10.6,54.88],[15.12,54.32],[26.24,72.31]],[menta,rojo,rojo,mostaza])
jardinera([[16.96,51.38],[34.36,39.88],[37,40.44],[37,65.59],[27.83,65.59]],[rojo,rojo,menta,azul,menta])
matera(32.58,70.42,7.71,3.65,0,[menta,mostaza,rojo,menta])
matera(-18.66,59.96,5.28,3.71,.49,rojo)
matera(-11.55,62.64,4.1,3.31,.53,mostaza)
matera(-21.94,35.61,4.85,4.02,.09,mostaza)
for(let [x,z,h] of [[-21.87,35.49,10.3],[-11.44,62.89,8.34],[-8.4,69.02,8.59],[.5,68.68,10],[8,69.86,11.92],[12.65,58.32,10],[21.55,69.66,11],[32.73,70.37,12.42],[29.2,61.71,12.25],[34.84,47.01,11.21],[33,57.32,12],[25.3,49.5,9.8]])arbol(x,z,h,pisoPlaza(x,z)+.49)
for(let [x,z,h] of [[-10.1,70,6.87],[-4.33,66.17,7.8],[1.15,62.83,8.36],[6.82,59.35,7.19],[10.23,60.15,7.4],[20.96,50.71,7.6],[30.53,44.45,8.65]])arbol(x,z,h,pisoPlaza(x,z)+.49,true)
for(let i=0;i<24;i++){
 const x=2.5+i*.584,z=65.6+sin(i*1.8)*.335
 inst(9,i%2?0x477d4e:0x5c8b4e,x,pisoPlaza(x,z)+1.02,z,1.3,1.13,1.67,0,i)
}
for(let k=0;k<19;k++){
 let x=-18.66+sin(k*1.7)*1.9,z=59.96+cos(k*2.05)*.98
 inst(9,k%3?0x517d4b:0x7fa153,x,pisoPlaza(x,z)+.76,z,.67,.83,.52,0,k)
 if(k%2)E(0xe99c55,x,pisoPlaza(x,z)+1.18,z,.205)
}
for(let [x,z,h,col] of [[-21,22.79,9.14,rojo],[-4.57,21.46,4.51,azul],[23.16,18.98,8.82,menta],[35.52,18.1,7.7,menta]]){
 matera(x,z,4.39,x>10?1.87:3.02,.042,col,.44,()=>terraza)
 arbol(x,z,h,terraza+.44)
}
for(let i=0;i<5;i++){
 let x=-7.22+i*4.45,z=63.55-i*2.88
 asiento(x,z,pi+.57,pisoPlaza(x,z))
}
for(let x of [22.11,26.36,30.61,34.86]){
 let z=45.76-(x-22.11)*.62;asiento(x,z,pi+.56,pisoPlaza(x,z))
}
for(let z of [40.15,44.11,48.07,52.03])asiento(-22.6,z,pi/2,pisoPlaza(-22.6,z))
for(let x of [-14.02,-10.04,-6.06,1.39,6.43])asiento(x,18.39+RS.curva(x),pi,terraza)
asiento(-4,6.58,0,-.041)
for(let [x,z] of [[-24,32],[-22.5,65],[3,54],[17,46.4],[37.5,28],[38.6,64],[9.45,75.54]])farola(x,z,pisoPlaza(x,z)+.037,6.49)
for(let x of [-18.91,18.6,32])farola(x,18.94+RS.curva(x),terraza+.032,6.02)
// Bolardos cortos, papeleras dobles y aparcabicicletas en los accesos.
function bolardo(x,z,y){
 inst(7,metal,x,y+.149,z,.269,.31,.269,pi)
 C(metal,x,y+.352,z,.264,.126);C(0xc7bfaa,x,y+.416,z,.226,.018)
}
for(let i=-12;i<21;i++){
 const x=2.05*i,z=RS.curva(x)
 bolardo(x,16.97+z,terraza)
 if(x>-8&&x<40&&(x<11.5||x>15.5)){C(metal,x,-.98,8.21+z,.177,.447);C(0xc8b18a,x,-.763,8.21+z,.167,.044)}
 if(i<20)bolardo(x,76.64,pisoPlaza(x,76.64))
}
for(let x of [-25.37,40.37])for(let i=0;i<22;i++){
 const z=31.86+i*2.04;bolardo(x,z,pisoPlaza(x,z))
}
for(let [x,z] of [[-23.83,25],[12.13,18.37],[-23.09,62.72],[1.48,74.75],[35.56,74.5],[38.6,39.32],[14.41,49.4]]){
 const y=z<26?terraza:pisoPlaza(x,z)
 for(let s of [-1,1]){
  C(metal,x+s*.55,y+.55,z,.054,1.14)
  C(s>0?0x417564:0x556377,x+s*.243,y+.689,z,.428,.711)
  C(0xbdc0b1,x+s*.243,y+.977,z,.435,.083)
  C(0x263038,x+s*.243,y+1.054,z,.377,.025)
 }
}
for(let [a,b] of [[35.25,33.24],[-18.69,68.42]])for(let j=0;j<6;j++){
 let x=a+j*.68,y=pisoPlaza(x,b)
 for(let s of [-1,1])C(metal,x,y+.452,b+s*.547,.059,.901)
 B(metal,x,y+.91,b,.059,.059,1.13)
}
// Letras de Bogotá en la terraza superior, legibles desde la plaza.
const bogota=tx(lienzo(1536,404,(c,w,h)=>{
 c.fillStyle='#ffffff';c.font='1000 345px Geist';c.textAlign='center'
 c.fillText('BOGOTÁ',768,348,1511)
}))
for(let i=0;i<4;i++)obj(4,mat(i===3?0xde3243:0x99253c,{map:bogota,transparent:false,side:T.DoubleSide,alphaTest:.35}),-11.79,terraza+1.308,22.32+i*.085,9.46,2.49,1,0,.076,0,parque)
for(let [x,y,d] of [[-7.86,3.23,.925],[-8.98,3.81,.364],[-6.88,3.62,.316]]){
 let star=new T.Shape()
 for(let i=0;i<10;i++){let a=i*pi/5,R=i%2?.433*d:d;star[i?'lineTo':'moveTo'](R*sin(a),R*cos(a))}
 star.closePath()
 obj(new T.ExtrudeGeometry(star,{depth:.16,bevelEnabled:false}),mat(0xffb820),x,terraza+y,22.09,1,1,1,0,.076,0,parque)
}
B(0x766557,-11.79,terraza+.172,22.42,9.87,.34,1.14,0,.076)
B(0xd9cbbb,-11.79,terraza+.338,22.42,9.97,.087,1.19,0,.076)


for(let i=0;i<11;i++){
 let x=-11.6+r()*6,z=39+r()*4,y=pisoPlaza(x,z)
 inst(9,0x6c747e,x,y+.15,z,.34,.25,.185,.17,i)
 E(0x35404c,x+.122*cos(i),y+.296,z-.116*sin(i),.132)
}
for(let i=-13;i<21;i++)raya(0xe9daa8,i*2,12.99,1.19,.092)
for(let z of [12.51,62.43])for(let x of [-24,38])for(let j=-4;j<=4;j++)raya(white,x,z+.737*j,1.92,.331)
for(let [x,z] of [[-30,13],[-30,62.5],[45,13],[45,62.5]])for(let i=-4;i<=4;i++)raya(white,x+i*.673,z+(z<20?5:-5),.32,1.69)


}
bake(parque)
seed=plazaSeed

// Techos por paños. Cada faldón conserva su pendiente, sus aleros y su
// modulación en metros. Se dibujan por material, no por vivienda.
const calles=new T.Group(),lejos=new T.Group()
sky.add(calles,lejos)
const baseUrbana={inst,obj}
{
// Una cota por edificio mantiene horizontales los dinteles y los tejados.
// Las bases se entierran en el lado alto y afloran en el lado bajo.
let centroPredio=null,rigido=false
const anclar=(x,z)=>{centroPredio=[x,z]}
const liberar=()=>{centroPredio=null}
function transformar(x,y,z){
 const [u,v]=centroPredio||[x,z]
 const lateral=RS.desvio(v)*(1-S(-31,116,u))
 return [x+lateral,RS.nivel(v)+y,rigido?z:RS.z(z)]
}
function modulo(x,z,w,d,t,c){
 anclar(x,z)
 const fondo=Math.abs(w*sin(t))+Math.abs(d*cos(t))
 const h=Math.abs(RS.nivel(z+fondo*.5)-RS.nivel(z-fondo*.5))*.62+.25
 B(c,x,-h*.5-.036,z,w+.011,h+.069,d+.01,0,t)
}
function placaEscolar(){
 // Carrera 91, frente al jardín triangular. Cubiertas metálicas claras
 // y aulas alrededor de un patio pavimentado tras el cerramiento.
 for(let j=0;j<32;j++)B(0xc2ac94,7.5,-.187,68.78+1.21*j,63.88,.363,1.217)
 for(let [x,z,w,d,h,techo,tipo] of [
  [-14.4,78.41,19.96,10.17,4.56,0xa4bfc2,1],
  [-15.66,91,17.48,13.46,8.81,0x64b7cc,1],
  [-15.55,101.67,17.61,7.64,8.81,0x84c9d4,1],
  [2.88,86.14,16.54,8.29,5.11,0xc1cbd1,1],
  [15.83,76.98,23.27,16.72,5.64,0x99513f,3],
  [33.42,85.91,11.55,35.49,6.93,0xa14e36,0],
  [11.18,102.11,32.22,8.93,6.17,0x94a2a9,1]
 ]){
  modulo(x,z,w,d,0,0x997b69)
  B(h>6?0xb57254:0xead9c6,x,h*.5-.075,z,w,h+.12,d)
  const rot=d>w?pi/2:0
  cubierta(x,z,rot,Math.max(w,d),Math.min(w,d),h,tipo,techo,tipo===1?.87:2.11,true)
  for(let i=1.73;i<w-1;i+=3.21)for(let y=2.07;y<h-.753;y+=3.121){
   const a=x-w*.5+i
   for(let s of [-1,1]){
    const b=z+s*(d*.5+.039)
    B(0x324b5b,a,y,b,1.65,1.76,.089)
    B(0xd3d3c3,a,y,b+s*.053,.063,1.77,.068)
    B(0xf0e2cf,a,y-.927,b+s*.075,1.869,.135,.231)
   }
  }
  liberar()
 }
 B(0x918980,10.52,.081,93.59,32.7,.081,7.21)
 B(0x84a8af,-.75,.081,76.32,7.43,.093,11.34)
 B(0x806451,-10.34,.42,68.239,28.03,.895,.26)
 for(let i=0;i<76;i++)B(0x43555c,-24.27+.371*i,1.56,68.198,.046,1.66,.07)
 for(let x of [-19,-12,-5,2.14])B(0x9c6447,x,1.35,68.21,.462,2.89,.44)
 B(0x445659,-10.34,2.31,68.207,28.08,.065,.1)
}

const nivelObjeto=(z)=>z>17&&z<58?1.46:1
function adaptar(g,c,x,y,z,w,h,d,a=0,t=0,b=0,lit=false){
 const escalado=rigido?1:nivelObjeto(z)
 if(g===0){
  if(Math.abs(sin(t))>.71)w*=escalado
  else d*=escalado
 }
 baseUrbana.inst(g,c,...transformar(x,y,z),w,h,d,a,t,b,lit)
}
const B=(...a)=>adaptar(0,...a),C=(c,x,y,z,w,h)=>adaptar(2,c,x,y,z,w,h,w),inst=adaptar
function obj(g,m,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,parent=room){
 const k=nivelObjeto(z)
 return baseUrbana.obj(g,m,...transformar(x,y,z),w*(Math.abs(sin(ry))>.7?k:1),h,d,rx,ry,rz,parent)
}
function ventana(x,y,z,w,h,d){ventanas.push([...transformar(x,y,z),w,h,d*nivelObjeto(z)])}

const r=rand,azar=lista=>lista[Math.floor(r()*lista.length)],saturar=(a,b,c)=>Math.max(b,Math.min(c,a))
const terracota=[0xae593e,0xb87259,0xcc7046,0x945849,0x944833,0xd98655,0xa7634a,0xc6805a,0xbb6041]
const zinc=[0xb6c0bf,0xeee9dc,0x94a5ae,0x9d9e9a,0x81969c,0xd6dae0,0xeae8dd,0xa6998a,0xa7b9be,0x7f9eaa,0x75b7c7,0x778a90]
const concreto=[0xb9b4ac,0xc7b8a8,0x999a9c,0xaaa5a3,0xdad6c9,0xc7c6c2]
const ladrillos=[0xb86c4f,0xcc8a65,0x9e5946,0xbc7957,0x9c5948,0xc68b71,0xd0936a]
const panete=[0xf4eee2,0xf6e7ce,0xf4f2e9,0xe1b67f,0xc99170,0xe8e2d0,0xe0d3bd,0xd9a65d,0xc5ccbd]
const tejaCanal=tx(lienzo(512,512,c=>{
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){
  const x=i*32,y=j*51.2,v=5+Math.floor(r()*28)
  let a=c.createLinearGradient(x,y,x+32,y)
  ;[0,.18,.41,.65,.87,1].forEach((u,k)=>{const n=[126,159,220,226,177,127][k]+v;a.addColorStop(u,'rgb('+n+','+(n-4)+','+(n-6)+')')})
  c.fillStyle=a;c.fillRect(x,y,32.5,52.2)
  c.fillStyle='#43221d70';c.fillRect(x,y,32,3)
  c.fillStyle='#fff5e737';c.fillRect(x,y+3,32,2.3)
 }
}))
const lamina=tx(lienzo(512,512,c=>{
 c.fillStyle='#ebebeb';c.fillRect(0,0,512,512)
 for(let i=0;i<32;i++){c.fillStyle=i%6?'#d0d0d0':'#a6a6a6';c.fillRect(16*i,0,4,512);c.fillStyle='#fff';c.fillRect(16*i+4,0,4,512)}
 for(let y=0;y<512;y+=256){c.fillStyle='#aaa';c.fillRect(0,y,512,2)}
}))
const placa=tx(lienzo(256,256,c=>{
 c.fillStyle='#eceae7';c.fillRect(0,0,256,256);c.drawImage(grain,0,0,256,256)
 c.fillStyle='#f8f7f4dd';c.fillRect(0,0,256,256)
 c.fillStyle='#a2a2a2';c.fillRect(0,0,256,1);c.fillRect(0,0,1,256)
}))
const texturas=[tejaCanal,lamina,placa]
for(let m of texturas){m.wrapS=m.wrapT=T.RepeatWrapping;m.needsUpdate=true}
let lotesTecho
function comenzar(){lotesTecho=texturas.map(()=>({pos:[],uv:[],color:[]}))}
function enviar(grupo){
 lotesTecho.forEach(({pos,uv,color},i)=>{
  if(!pos.length)return
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(color,3))
  g.computeVertexNormals()
  const q=new T.Mesh(g,mat(white,{map:texturas[i],vertexColors:true,side:T.DoubleSide,roughness:i===1?.6:.95}))
  q.receiveShadow=true;q.castShadow=grupo===calles;grupo.add(q)
 })
}
function paño(tipo,tinte,a,b,c,d){
 const l=lotesTecho[tipo],color=new T.Color(tinte)
 for(let p of (d?[a,b,c,a,c,d]:[a,b,c])){
  l.pos.push(...transformar(p[0],p[1],p[2]));l.uv.push(p[3]/4,p[4]/4);l.color.push(color.r,color.g,color.b)
 }
}
// t es la orientación de la fachada. La profundidad se mide hacia la calle.
function cubierta(x,z,t,w,d,h,tipo,col,pend,detalle){
 const co=cos(t),si=sin(t)
 const punto=(u,y,v,U=u,V=v)=>[x+co*u+si*v,h+y,z-si*u+co*v,U,V]
 const caja=(color,u,y,v,a,b,c,rx=0)=>B(color,x+co*u+si*v,h+y,z-si*u+co*v,a,b,c,rx,t)
 const techo=tipo===2?2:tipo===1||tipo===4?1:0
 const W=w*.5+(tipo===2?0:.042),D=d*.5+(tipo===2?0:.319)
 if(tipo===2){
  paño(2,col,punto(-W,.018,D),punto(W,.018,D),punto(W,.018,-D),punto(-W,.018,-D))
  if(!detalle)return
  for(let s of [-1,1]){
   caja(0xddd5c6,0,.173,s*(D-.094),w,.35,.18)
   caja(0xcac4bc,s*(W-.086),.169,0,.168,.35,d)
  }
  if(w>5&&d>6&&r()<.84){
   const u=(r()-.5)*.84*W,v=-D*.42,ancho=Math.min(4.5,w*.46)
   caja(azar(ladrillos),u,.853,v,ancho,1.69,2.86)
   caja(azar(zinc),u,1.8,v,ancho+.24,.18,3.17,.064)
   if(r()>.46){
    const a=u+ancho*.23,b=v+.38
    C(0x405866,x+a*co+b*si,h+2.31,z-a*si+b*co,.99,.97)
    C(0x263641,x+a*co+b*si,h+2.817,z-a*si+b*co,1.03,.1)
   }
  }
  if(w>6&&d>6){
   caja(0xa3a8a5,W*.46,.33,D*.38,w*.36,.13,d*.36,-.14)
   for(let s of [-1,1])caja(0x797873,W*.46+s*w*.145,.18,D*.36,.077,.49,d*.35)
   caja(0xe1e4de,W*.46,.407,D*.38,.12,.02,d*.338,-.14)
  }
  if(r()<.61)caja(0xc8dce3,-W*.38,.085,D*.51,1.4,.14,1.57)
  return
 }
 const A=tipo===3?Math.min(D*.9,W*.77):0
 const y=pend,remate=tipo===4?-D:0
 for(let s of [1,-1]){
  if(tipo===4&&s<0)continue
  const a=punto(-W,0,s*D,-W,0),b=punto(W,0,s*D,W,0),c=punto(W-A,y,remate,W-A,D-s*remate),e=punto(-W+A,y,remate,-W+A,D-s*remate)
  paño(techo,col,a,b,c,e)
  if(A)paño(0,col,punto(s*W,0,-D,-D,0),punto(s*W,0,D,D,0),punto(s*(W-A),y,0,0,A))
  if(detalle)caja(techo?0x707578:0x7d4736,0,-.065,s*D,W*2,.149,.13)
 }
 if(!A){
  for(let s of [-1,1]){
   const U=s*(W-.051)
   paño(2,techo?0xc9bead:0xbf8462,punto(U,0,-D,-D,0),punto(U,0,D,D,0),punto(U,y,remate,0,y))
  }
 }
 if(detalle){
  caja(techo?0xb9bec1:0xb97050,0,y+.03,remate,2*(W-A)+.072,.144,.206)
  if(tipo===4)caja(0xbcbcb4,0,y/2,-D+.12,w,y,.15)
  let ang=Math.atan2(y,D-remate)
  if(techo&&w>6&&r()<.68)for(let i=-1;i<=1;i++){
   let f=.37
   caja(0xdce6e5,i*w*.282,y*f+.045,D-(D-remate)*f,.57,.05,(D-remate)*.54,ang)
  }
  if(!techo&&w>5){
    for(let j=0;j<Math.floor(w/1.46);j++)caja(0x673f34,-W+.51+j*1.46,-.149,D-.254,.14,.206,.66)
    if(w>8.2&&tipo===0){
     for(let u of [-.58,-.24,.1])caja(0xc0b8ac,u*W,y*.55+.061,-D*.45,.5,.056,D*.38,-ang)
    }
  }
  if(!techo&&w>7&&r()<.16)caja(0x97664e,.53*W,y*.86,-D*.43,.58,1.1,.67)
 }
}

const ejes=redSuba
const PARED=0x824936, madera=0x5a3832
const perfiles=[
 [0xf0dcad,0xa65c35,0x5f463e],[0xf4e7d3,0x536961,0x395950],[0xe7af47,0x843c2d,0x6c3729],[0xfff3e0,0x495453,0x474342],
 [0xc98e6d,0x774438,0x513732],[0xe0bc84,0x9b4338,0x61322b],[0xede9dc,0x766759,0x513f3e],[0xacc5b8,0x406e6d,0x395d5c],[0xcb5946,0x67312b,0x4a3733]
]
function arbolBarrio(x,z,h){
 inst(8,0x705145,x,h*.31,z,.33,h*.67,.3)
 for(let k=0;k<4;k++)inst(9,azar([0x537458,0x738e59,0x548370,0x7a9c6e]),x+.71*sin(k*2),h*(.58+r()*.28),z+.75*cos(k*2),h*.49,h*.55,h*.44,.2,k)
}
function espEsquina(perfil,x,z){return perfil===2&&x< -35&&x> -45&&z>68&&z<78}
function vivienda(x,z,t,w,d,pisos,tipo,estilo,detalle,especial=-1,esquina=0){
 const co=cos(t),si=sin(t)
 const cx=(u,v)=>x+co*u+si*v,cz=(u,v)=>z-si*u+co*v
 const caja=(c,u,y,v,a,b,g,rx=0)=>B(c,cx(u,v),y,cz(u,v),a,b,g,rx,t)
 const patrimonial=estilo===0, local=estilo===1, apto=estilo===3
 const [yeso,franja,puerta]=especial>=0?perfiles[especial]:azar(perfiles)
 const piel=patrimonial?yeso:estilo===2||apto?azar(ladrillos):azar(panete)
 const piso=patrimonial?3.46:3.02
 const H=pisos*piso+(patrimonial?.63:.32)+r()*.21,F=d*.5
 const techo=(tipo===2?azar(concreto):tipo===1||tipo===4?azar(zinc):azar(terracota))
 const pendiente=tipo===2?0:tipo===4?.55+r()*.46:(tipo===1?.084:.15)*d*(.83+r()*.37)
 modulo(x,z,w,d,t,patrimonial?franja:piel)
 caja(piel,0,H/2-.11,0,w,H+.22,d)
 cubierta(x,z,t,w,d,H,tipo,techo,pendiente,detalle)
 if(!detalle){
  if(pisos>=3&&Math.abs(z)<170&&Math.abs(x)<195){
   for(let j=1;j<pisos;j++)for(let i=-1;i<=1;i++){
    caja(0x53606a,i*w*.27,j*piso+1.87,F+.025,w*.153,1.49,.088)
    if(j>2&&esquina)caja(0x53606a,esquina*w*.5,j*piso+1.87,i*d*.275,.055,1.44,d*.13)
   }
  }
  liberar();return
 }
 const marco=patrimonial?franja:azar([0xd7c6b4,0xe7d9ca,0xab735b,0x5c5d61])
 const hueco=azar([0x39505b,0x494656,0x3a4650,0x425865])
 const n=Math.max(2,Math.round(w/(patrimonial?3.29:3.07))),mod=w/n
 const entrada=~~(r()*n),comercio=local||patrimonial&&r()<.43
 const moldura=patrimonial&&r()<.63
 caja(marco,0,.252,F+.047,w,.707,.106)
 if(patrimonial){
  if(espEsquina(especial,x,z))caja(0xbd8060,0,H*.753,0,w+.016,H*.495,d+.016)
  caja(madera,0,H-.19,F+.063,w,.153,.22)
  if(moldura)for(let s of [-1,1])caja(franja,(w/2-.18)*s,H*.47,F+.08,.34,H*.94,.19)
  for(let k=0;k<w;k+=.94)caja(0x71453b,k-w*.5+.21,H-.19,F+.18,.109,.151,.45)
 }
 for(let j=0;j<pisos;j++){
  if(j>0&&(local||apto||patrimonial))caja(patrimonial?franja:0xe5d8c8,0,j*piso+.32,F+.134,w,.152,.34)
  for(let i=0;i<n;i++){
   const u=mod*(i-(n-1)*.5),esPuerta=j===0&&(i===entrada||comercio&&i===n-1)
   let a=esPuerta?Math.min(mod*.75,comercio?2.39:1.58):mod*(patrimonial?.5:.67)
   let b=esPuerta?2.77:patrimonial?1.82:1.6
   let y=esPuerta?1.28:j*piso+1.99
   let c=esPuerta&&!comercio?puerta:hueco
   caja(marco,u,y,F+.073,a+.24,b+.23,.16)
   caja(c,u,y,F+.167,a,b,.069)
   if(!esPuerta&&r()<.48){
    const xf=cx(u,F+.212),zf=cz(u,F+.212)
    ventana(xf,y,zf,Math.abs(co)>.5?a-.06:.01,b-.06,Math.abs(co)>.5?.01:a-.06)
   }
   caja(patrimonial?puerta:marco,u,y,F+.23,.074,b,.07)
   if(patrimonial||local){
    caja(patrimonial?puerta:marco,u,y+b*.24,F+.23,a,.064,.06)
    caja(patrimonial?franja:0xeeeeea,u,y+b/2+.134,F+.15,a+.42,.138,.342)
    if(!esPuerta)caja(marco,u,y-b/2-.11,F+.156,a+.38,.158,.37)
   }
   if(esPuerta&&comercio){
    const color=azar([0x833634,0x235865,0x976048,0x4d745c])
    caja(color,u,2.82,F+.433,a+.39,.14,.911,.27)
    caja(color,u,2.63,F+.848,a+.41,.213,.081)
   }
   if(j===1&&pisos>1&&i===entrada&&r()>.48){
    caja(0xe8cfb3,u,y-1.05,F+.52,a+.6,.123,1.08)
    for(let k=-3;k<=3;k++)caja(0x3e3d41,u+k*(a+.47)/6,y-.59,F+1,.043,.95,.06)
    caja(0x3e3d41,u,y-.13,F+1,a+.56,.073,.075)
   }
  }
 }
 // Una casa de esquina tiene dos frentes. Los laterales interiores conservan las culatas de ladrillo.
 if(esquina&&Math.abs(si)>.5){
  const u=esquina*w*.5
  caja(marco,u,.218,0,.175,.69,d)
  caja(patrimonial?madera:marco,u,H-.178,0,.19,.166,d)
  for(let j=0;j<pisos;j++)for(let k=-1;k<2;k++){
   const v=k*d*.293,y=j*piso+1.88,an=Math.min(1.45,d*.197)
   caja(marco,u+esquina*.05,y,v,.137,2.03,an+.23)
   caja(hueco,u+esquina*.134,y,v,.073,1.81,an)
   caja(marco,u+esquina*.186,y-.94,v,.285,.143,an+.44)
   caja(marco,u+esquina*.18,y,v,.054,1.82,.075)
   if((k+j+pisos)%3===0)ventana(cx(u+esquina*.177,v),y,cz(u+esquina*.177,v),an-.046,1.75,.012)
  }
 }else if(pisos>=3){
  for(let s of [-1,1])for(let k=0;k<2;k++){
   caja(hueco,s*(w*.5+.01),H-1.24,d*(k-.5)*.35,.085,1.29,1.34)
   caja(marco,s*(w*.5+.05),H-1.92,d*(k-.5)*.35,.18,.091,1.47)
  }
 }
 if(pisos>2)for(let j=1;j<pisos;j++)for(let i=-1;i<=1;i++)caja(hueco,i*w*.279,j*piso+1.94,-F-.02,w*.145,1.54,.065)
 liberar()
}
// La alineación de los locales de la plaza es continua. Hacia los patios
// varían las profundidades, el número de pisos y las ampliaciones.
function frente(x,z,t,longitud,prof,detalle,perfil='',torre=false){
 const co=cos(t),si=sin(t)
 const px=(u,v)=>x+u*co-v*si,pz=(u,v)=>z-u*si-v*co
 const plaza=!!perfil,antiguo=plaza&&perfil!=='colegio'
 let pos=-longitud/2,k=0
 const lotes=plaza?[.19,.18,.247,.167,.216]:null
 const tejas=antiguo?1:.23+r()*.26
 while(pos<longitud*.5-.3){
  const rem=longitud*.5-pos
  let an=plaza?longitud*lotes[k]:Math.min(rem,(torre?17:detalle?6.4:9.4)+r()*(torre?9:6.3))
  if(rem-an<5.7)an=rem
  const u=pos+an*.5
  let d=prof*(.61+r()*.37),retranqueo=plaza?.08:.15+r()*.47
  if(!(x===ejes.ejeX(0)-ejes.retiro&&z===87.5&&k===0)&&!plaza&&!torre&&r()<.072){
   B(0x879660,px(u,prof*.5),-.059,pz(u,prof*.5),an-.12,.09,prof,0,t)
   if(detalle){arbolBarrio(px(u,prof*.45),pz(u,prof*.45),5.2+r()*4);B(0x986446,px(u,1),.49,pz(u,1),an,.94,.19,0,t)}
  }else{
   let estilo=torre?3:r()<tejas?0:r()<.48?1:2
   let pisos=torre?4+~~(r()*3):estilo===0?r()<.72?1:2:1+~~(r()*3.46)
   let tipo=estilo===0?r()<.64?0:3:torre?2:azar([2,2,1,4,1,2,0])
   const claves={
    oeste:[[1,0,3],[1,0,2],[1,0,1],[1,0,2],[1,3,8]],
    iglesia:[[1,2,3],[1,3,4],[3,2,-1],[2,1,-1],[2,0,6]],
    oriente:[[2,3,3],[2,0,3],[2,3,0],[1,0,1],[2,0,6]],
    frente:[[1,0,1],[1,3,3],[1,0,3],[1,0,5],[1,3,2]],
    colegio:[[3,1,-1],[3,2,-1],[2,0,6],[3,2,-1],[2,1,-1]]
   }
   let esp=-1
   if(plaza){[pisos,tipo,esp]=claves[perfil][k];estilo=esp>=0?0:2}
   if(x===ejes.ejeX(0)-ejes.retiro&&z===87.5&&k===0){pisos=2;tipo=2;estilo=0;esp=2}
    const z0=retranqueo+d/2
   vivienda(px(u,z0),pz(u,z0),t,an-.12,d,pisos,tipo,estilo,detalle,esp,k===0?-1:rem-an<.2?1:0)
   const resto=prof-retranqueo-d
   if(resto>2.8&&r()>.33){
    const dz=retranqueo+d+resto*.51
    const v=u+(r()-.5)*an*.29,alto=2.35+r()*.58,a=an*(.49+r()*.24)
    B(azar(ladrillos),px(v,dz),alto*.5-.08,pz(v,dz),a,alto+.16,resto-.38,0,t)
    cubierta(px(v,dz),pz(v,dz),t,a,resto-.38,alto,4,azar(zinc),.48,false)
   }
  }
  pos+=an;k++
 }
}
// Los pabellones y el campo trasero ocupan la manzana sin abrir una calle
// entre los dos patios. Los bordes urbanos se mantienen sobre el andén.
function entornoColegio(){
 for(let j=0;j<50;j++)B(0x87a273,49,-.315,-32.89-j*1.024,132.4,.478,1.035)
 B(0xcbbdae,90.41,-.091,-9.62,50.45,.081,28.24)
 for(let j=0;j<28;j++)B(0xcac0b8,5,-.09,-31.8-j*1.08,44.92,.161,1.09)
 for(const [x,z,w,d,h,c,t] of [
  [-11,-36,26,10,8,0x9c5748,3],[-6,-52,36,13,9.4,0x489c97,1],
  [15,-36,25.7,10,5.1,0x737b83,1],[2,-67,40,10.9,10.1,0x519182,1],
  [74.12,-.31,17.63,9.52,4.23,0x9e6351,0],[100,-1,29,10.81,4.18,0x81bdb0,1],
  [89.5,-15.63,49,7,3.21,0x9fabb3,1]
 ]){
  modulo(x,z,w,d,0,0xa2806e)
  B(h>7?0xc18361:0xe7dac4,x,h*.5-.1,z,w,h+.2,d)
  cubierta(x,z,0,w,d,h,t,c,t===1?.767:1.75,true)
  for(let u=1.73;u<w-.41;u+=3.43)for(let y=1.84;y<h-.54;y+=3.23){
   B(0x445460,x-w*.5+u,y,z+d/2+.06,1.97,1.81,.129)
   B(0xe9d9be,x-w*.5+u,y-.96,z+d/2+.115,2.23,.142,.21)
  }
  liberar()
 }
 anclar(35,-39.83)
 B(0x45979e,35,-.069,-39.83,12,.05,18)
 anclar(89,-53.65)
 B(0x946e54,89,-2.51,-40.2,49,4.78,32)
 B(0x668b4c,89,-.085,-40.2,49,.079,32)
 for(let i=-3;i<=3;i++)B(0x729850,89+i*6.8,-.036,-40.2,3.4,.024,31)
 for(let a of [-1,1]){
  B(0xe6dfc1,89+22.95*a,-.009,-40.2,.144,.025,28.77)
  B(0xe6dfc1,89,-.009,-40.2+a*14.39,46,.025,.15)
  B(0xf1eee3,89+22.79*a,1.71,-40.2,.17,.181,4.6)
  for(let k of [-1,1])B(white,89+22.79*a,.819,-40.2+k*2.27,.126,1.82,.131)
 }
 B(white,89,-.009,-40.2,.128,.02,28.72)
 inst(6,0xece4c9,89,.023,-40.2,8,8,.075,pi/2)
 liberar()
 for(let i=0;i<84;i++){
  let x=27+r()*83,z=-79+r()*21
  if(x<60)z+=r()*23
  arbolBarrio(x,z,5.89+r()*5)
 }
}
// Casas de la plaza. Los vanos se orientan hacia la acera correspondiente.
function casona(x,z,t,w,d,nombre,tipo){
 const si=sin(t),co=cos(t),X=(u,v)=>x+u*co+v*si,Z=(u,v)=>z-u*si+v*co
 const b=(c,u,y,v,a,h,e)=>B(c,X(u,v),y,Z(u,v),a,h,e,0,t)
 const arcada=tipo===1,participacion=tipo===2,H=arcada?5.17:4.62
 const cal=0xf5eddb,marco=arcada?0x403533:participacion?0xcdbfa4:0x48604e
 modulo(X(0,-d/2),Z(0,-d/2),w,d,t,marco)
 b(cal,0,H/2-.11,-d/2,w,H+.22,d)
 cubierta(X(0,-d/2),Z(0,-d/2),t,w,d,H,3,participacion?0xaa6043:0x98503c,1.784,true)
 b(marco,0,.29,.065,w,.842,.16)
 b(0x653934,0,H-.136,.123,w,.174,.311)
// Letras de latón y mural del frente de la calle 147.
if(participacion){
 const tono=0x262a2a
 b(tono,0,.39,.099,w,.987,.215)
 b(tono,0,H-.135,.141,w,.195,.427)
 const mural=tx(lienzo(512,384,(c,W,H)=>{
  c.fillStyle='#ebc9a5';c.fillRect(0,0,W,H)
  const p=(path,fill)=>{const a=new Path2D(path);c.fillStyle=fill;c.fill(a)}
  p('M0 247Q103 38 218 98T512 51V0H0Z','#7e9ca0')
  p('M0 285L107 71 165 176 336 38 512 246 512 350Z','#af8573')
  p('M34 270Q146 57 291 128T500 273L383 361 156 334Z','#738685')
  p('M30 24Q56 85 172 39L247 77Q175 74 139 117Q88 88 30 24M508 33Q456 94 383 39L300 76Q381 69 414 133Q478 112 508 33','#a73655')
  for(const [u,v,col,s] of [[103,169,'#e4d9bf',-.52],[212,181,'#393042',.23],[302,153,'#e9dfbf',-.33],[399,177,'#462a41',.53]]){
   c.save();c.translate(u,v);c.rotate(s)
   c.fillStyle=col;c.beginPath();c.arc(0,0,17,0,pi*2);c.fill()
   p('M-22 23L-91 -50 -76 -57 -6 35 77 -41 83 -28 23 49 14 85 51 170 33 167 0 98 -45 166 -53 155 -15 76Z',col);c.restore()
  }
  c.strokeStyle='#f7e0b5';c.lineWidth=4
  for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,i*9+96);c.bezierCurveTo(190,-65,354,202,512,82+i*7);c.stroke()}
 }))
 const estampa=(map,u,y,a,h)=>obj(4,mat(white,{map,transparent:true}),X(u,.318),y,Z(u,.318),a,h,1,0,t,0,calles)
 estampa(mural,1.094,1.94,2.86,2.12)
 for(const [linea,y,an] of [['CASA DE',4.105,1.98],['LA PARTICIPACIÓN',3.574,4.269]]){
  const placa=tx(lienzo(768,116,(c,W,H)=>{
   c.shadowColor='#361d0a';c.shadowOffsetY=4;c.shadowBlur=4;c.fillStyle='#c19a51'
   c.font='94px Geist';c.textAlign='center';c.textBaseline='middle';c.fillText(linea,W/2,H*.46,W*.982)
  }))
  estampa(placa,1.094,y,an,.579)
 }
 for(let [u,a,puerta] of [[-5.27,1.54,true],[-3.226,1.986,false],[-.996,1.74,true],[4.21,2.84,false]]){
  const fondo=puerta?-.106:.969
  b(tono,u,(2.764+fondo)/2,.162,a+.273,2.764-fondo,.24)
  for(let j=0;j<2;j++)inst(2,j?0x171c20:tono,X(u,.218+j*.12),2.74,Z(u,.218+j*.12),a+.282-.289*j,.18,1.23-.33*j,pi/2,t)
  b(0x171d22,u,(2.752+fondo)/2,.313,a,2.752-fondo,.134)
  if(puerta){
   for(let s of [-1,1])for(let k=0;k<4;k++){
    b(0x433d35,u+s*a*.25,.296+k*.67,.393,a*.434,.532,.07)
    b(0x262524,u+s*a*.25,.296+k*.67,.434,a*.35,.431,.051)
   }
   for(let s of [-1,1])b(0xc3a464,u+s*.113,1.281,.482,.069,.244,.082)
  }else{
   for(let j=-4;j<=4;j++)b(0x4a504b,u+j*.104*a,1.987,.42,.044,2.027,.057)
   for(let y of [1.29,2.38,2.807])b(0x474747,u,y,.424,a,.046,.08)
   b(0x53948a,u,.89,.288,a,.156,.166)
  }
 }
 for(let u of [-5.947,-4.382,-2.106,3.86,5.98]){
  b(tono,u,3.864,.287,.211,.326,.29)
  b(0xdebb7b,u,3.863,.443,.149,.221,.028)
 }
 for(let s of [-1,1]){
  b(tono,s*(w*.5-.101),2.19,.227,.122,4.65,.131)
  b(tono,s*(w*.5+.018),.376,-d*.49,.078,.942,d*.982)
 }
 const U=w*.5+.056
 b(tono,-U,1.46,-d*.47,.14,3.17,2.079)
 for(let a of [-1,1])b(0x443934,-U-.1,1.38,-d*.47+.464*a,.107,2.87,.835)
 liberar();return
}
 const n=arcada?6:5,m=w/n
 for(let j=0;j<n;j++){
  let u=(j-(n-1)/2)*m,puerta=j===2||arcada&&j<=2
  if(arcada&&j<=2){
   const G=archPanel(m*.91,3.983)
   obj(G,mat(0x352f2c),X(u,.145),-.03,Z(u,.145),1,1,1,0,t,0,calles)
   b(0x605345,u,1.42,.22,1.44,2.953,.162)
   for(let s of [-1,1])b(0xc9bb9d,u+m*.46*s,2.362,.26,.319,.172,.246)
  }else if(arcada&&j===3)continue
  else{
   const a=puerta?m*.738:m*.444,h=puerta?3.38:2.14,y=puerta?1.564:2.19
   b(marco,u,y,.101,a+.32,h+.32,.166);b(puerta?0x4f4038:0x526160,u,y,.209,a,h,.081)
   if(!arcada){for(let v of [-1,1]){b(0x292a2b,u,y+.308*v,.306,a,.041,.073);if(puerta){b(0x7c5740,u+v*.24*a,y,.379,.42*a,2.43,.08);b(0x573b2c,u+v*.24*a,y,.427,.36*a,2.273,.042);b(0xe4b875,u+.091*v,1.329,.475,.071,.28,.062)}}if(!puerta){b(0x995940,u,.977,.421,a+.32,.268,.46);for(let k=-2;k<=2;k++)inst(9,k%2?0xa53b54:0x688753,X(u+.23*k,.448),1.256,Z(u+.23*k,.448),.363,.351,.428)}}
   for(let k=-2;k<=2;k++)b(0x222a30,u+k*.18*a,y,.292,.047,h,.063)
   b(cal,u,y+h/2+.199,.144,a+.44,.125,.31)
   b(marco,u,y-h/2-.105,.177,a+.386,.182,.348)
  }
 }
 if(nombre){
  const u=arcada?m*.5:0,v=.335
  const map=tx(letras(nombre,1024,128,83,'#2d332e','#efe8d6','Geist'))
  obj(4,mat(white,{map}),X(u,v),arcada?3.1:3.993,Z(u,v),arcada?m*.99:4.711,.497,1,0,t,0,calles)
 }
 if(arcada){
  for(let i=0;i<3;i++)b(0x948070,-w*.243,.015+i*.102,.875-.235*i,w*.501,.218,1.5-.43*i)
  for(let i=0;i<=24;i++)b(0x373337,w*i/48,.68,1.06,.041,1.57,.053)
  b(0x303332,w*.25,1.48,1.06,w/2,.086,.071)
  b(0xb6a090,w*.25,-1.283,.578,w/2,2.42,1.09)
  b(0xe4d7be,w*.25,-.118,.583,w/2,.18,1.205)
  b(0xe4d7be,w*.25,.269,1.06,w/2,.717,.216)
 }
 liberar()
}
// Carrera 90 al oriente del parque. El recinto no tiene vía pasante.
function tramoOriental(){
 aceraBarrio(152.94,-37.5,75.71,91.64)
 // Continuidad de la tapia del colegio, portón y ventanas enrejadas.
 anclar(92,5)
 B(0x9f8770,93,1.78,4.87,55.72,5.42,.62)
 B(0x893c41,93,.165,5.21,55.72,2.03,.125)
 B(0x604333,93,4.5,4.89,55.9,.19,.91)
 for(let j=0;j<22;j++){
  let x=66.6+j*2.52
  B(0xbca68b,x,2.77,5.208,.095,3.36,.064)
  if(j<6){
   B(0xd5af74,x,2.91,5.28,1.62,2.48,.171)
   B(0x31404a,x,2.91,5.37,1.35,2.23,.1)
   for(let k=-2;k<=2;k++)B(0x716664,x+k*.24,2.91,5.44,.035,2.24,.05)
   B(0x958473,x,3.28,5.44,1.37,.059,.05)
  }
 }
 B(0x402b2c,86.7,1.78,5.42,5.08,5.21,.21)
 for(let j=-6;j<=6;j++)B(0x69423b,86.7+j*.372,1.71,5.55,.334,5,.08)
 for(let x of [96,110]){
  B(0xeee5cd,x,2.86,5.36,6.18,2.33,.14)
  B(0x416d60,x,2.13,5.46,5.98,.61,.078)
  B(0x9ac092,x-.89,2.68,5.46,4.21,.53,.078)
  for(let k=-2;k<=2;k++)B(0x547460,x+k*.94,3.53,5.46,.84,.134,.052)
 }
 liberar()
 superficieSuba(calles,mat(0x849663,{side:T.DoubleSide}),1,190,(u,v)=>{
  const z=-82.84+86.49*v
  return [115.32+74.98*u,RS.nivel(z)+.012,z]
 })
 // Sendero, talud y baranda de la terraza residencial.
 for(let j=0;j<10;j++){
  let x=123.5+j*6.33
  B(0x9b5546,x,.169,3.88,6.33,.914,.577)
  B(0xd6bc95,x,.655,3.88,6.34,.086,.64)
  C(0x4c4841,x-3,1.287,3.9,.11,1.27)
  for(let y of [1.23,1.84])B(0x43473a,x,y,3.89,6.35,.069,.058)
  inst(9,0x627946,x,1.062,2.63,5.89,1.83,1.62)
 }
 for(let x of [121.7,149.36,175,186.36])arbolBarrio(x,1.3,7.82)
 for(let x of [119,165,184])for(let j=0;j<5;j++)B(0xddc3a0,x,.057,-3.72-2.04*j,1.99,.143,2.12)
 for(let j=0;j<5;j++)B(0xb8a998,131.57,-.053+j*.055,7.73-j*.421,20.6,.153,.465)
 for(let [x,z,w,d,n] of [[149,-8,53,13,6],[176,-33,14,31,5],[137,-40,31,11,5],[154,-72,56,13,5]]){
  modulo(x,z,w,d,0,0x905946)
  B(0xb67455,x,1.5*n,z,w,n*3,d)
  B(0x736767,x,n*3+.06,z,w+.48,.35,d+.5)
  for(let u=-w/2+2;u<w/2-.8;u+=3.25){
   let gal=Math.floor((u+w/2)/3.25)%4===1
   if(gal)B(0xc28464,x+u,1.5*n,z+d/2,3.2,n*3,.94)
   for(let y=1.63;y<n*3;y+=3){
    B(0x4e5864,x+u,y,z+d/2+(gal?.51:.05),2.38,1.72,.1)
    B(0xe0bc96,x+u,y-.89,z+d/2+(gal?.57:.11),2.52,.136,.22)
    B(0xbebbb0,x+u,y,z+d/2+(gal?.6:.14),.07,1.75,.05)
   }
  }
  liberar()
 }
 for(let j=0;j<17;j++)arbolBarrio(121+((j*19)%62),-19-(j%5)*8,6+j%4)
 // La obra cerrada en lámina, la bodega blanca y su zona de descargue.
 anclar(76,17)
 B(0xb2aa9d,75.46,1.08,18.327,30.18,3.37,.2)
 for(let i=0;i<74;i++)B(0x827e7b,60.61+i*.407,1.064,18.224,.081,3.34,.075)
 for(let i=0;i<8;i++)B(0x7e6559,60.51+i*4.25,1.14,18.19,.16,3.77,.18)
 B(0xc68465,114.61,-.604,18.47,39.9,.21,1.05)
 for(let x=91;x<134;x+=1.1)B(0xa86855,x,-.489,18.47,.032,.024,1.05)
 liberar()
 for(let [x,w,h] of [[96.32,11.1,7.68],[109.6,15.32,9.1],[126.03,17.24,8.66]]){
  modulo(x,23.31,w,8.62,0,0x9c857c)
  B(0xece4da,x,h/2+.27,23.31,w,h+.54,8.62)
  B(0x776e68,x,h+.61,23.31,w+.34,.25,8.9)
  B(0xc0b8af,x,h+.85,19.04,w+.12,.47,.21)
  for(let u=x-w*.5+2;u<x+w*.5-1;u+=3.53){
   for(let j=0;j<3;j++){
    const y=1.75+j*2.83
    B(0x555a61,u,y,18.899,2.08,2.19,.181)
    B(0xefe9dc,u,y-1.13,18.823,2.33,.117,.366)
    B(0xd8d0c9,u,y+.47,18.78,2.1,.086,.065)
    for(let k=-3;k<=3;k++)B(0xb8b5ae,u+k*.262,y,18.78,.039,2.19,.043)
   }
  }
  if(x<110){
   B(0x813d37,x,1.707,18.673,5.7,3.58,.18)
   B(x<100?0x3d979b:0xa53b43,x,3.69,18.416,6.31,.67,.87)
   for(let i=-3;i<=3;i++)B(0xd9c79f,x+i*.81,3.69,17.954,.64,.099,.08)
  }
  liberar()
 }
 // Parqueadero al otro lado de la 146B, poste de entrada a franjas.
 for(let x of [145.78,151.64,157.5,163.36,169.22,175.08]){
  B(0x453338,x,1.26,18.32,.58,3.48,.47)
  for(let j=0;j<6;j++)B(0xe1ab41,x,.08+j*.485,18.06,.701,.227,.081,0,0,-.51)
  if(x>151){
   B(0x917975,x-2.93,.18,18.36,5.86,.92,.25)
   for(let k=1;k<=12;k++)B(0x8b4242,x-.45*k,1.71,18.37,.059,2.37,.073)
   B(0x7f3d36,x-2.93,2.85,18.37,5.89,.1,.13)
  }
 }
 anclar(161,23.8);B(0x94785d,161,2.71,23.8,23,.197,6.34,.088)
 for(let x of [151,161,171])for(let z of [21,26])C(0x41393a,x,.95,z,.17,3.78)
 liberar();for(let x of [137,138.6,140.2,141.8,143.4])raya(0xe6dfcc,x,17.99,.58,1.43)
 for(let k=0;k<9;k++){
  let x=144.8+k*1.22
  B(0xe8a440,x,-.21,10.86,.123,.82,.123)
  B(white,x,.031,10.86,.125,.098,.126)
 }
 // Caseta del parqueadero y tejido aéreo de la carrera.
 anclar(149,17)
 B(0x915d59,148.69,1.38,19.34,4.99,3.54,2.02)
 B(0x513f51,148.69,1.49,18.26,4.08,2.76,.184)
 for(let i=0;i<17;i++)B(0x7d7281,148.69,.17+i*.15,18.141,4.059,.043,.056)
 B(0xd9ab52,148.69,2.874,18.076,5.09,.519,.42)
 B(0x964b50,148.69,3.292,18.98,5.51,.141,3.497,-.1)
 for(let x of [146.39,150.97])C(0xe5b453,x,1.41,17.72,.181,3.26)
 liberar()
 for(let x of [53,79,105,131,157]){
  const z=x>90&&x<154?18.44:17.11
  C(0x7b7267,x,4.11,z,.197,9.95)
  B(0x56483d,x,8.56,z,.127,.133,2.178)
  if(x<157)for(let k of [-.59,.64]){
   let dz=x===79?1.33:x===131?-1.33:0
   for(let j=0;j<8;j++){
    const u=(j+.5)/8,phi=u*pi
    B(0x39393b,x+26*u,8.63-.89*sin(phi),z+dz*u+k,3.29,.033,.035,0,-Math.atan2(1.46*dz,26),-.107*cos(phi))
   }
  }
 }
 // Camión azul de reparto. La cabina mira hacia la plaza.
 rigido=true;anclar(119,15.98)
 const Tinta=0x122a42,azul=0x205380
 B(0x292d34,119,.076,17.235,7.89,.387,2.105)
 B(azul,120.18,1.55,17.235,5.58,2.81,2.277)
 B(0x345a7d,120.18,2.998,17.235,5.67,.12,2.32)
 B(azul,116.2,.856,17.235,2.16,2.07,2.24)
 B(0x465e6a,115.1,1.294,17.235,.105,.919,2.06)
 B(Tinta,115.02,1.294,17.235,.056,.935,.053)
 B(0x98a9aa,115.01,1.757,17.235,.055,.064,2.17)
 B(0xbeb5a1,115.024,.24,17.235,.155,.689,1.31)
 for(let k=0;k<5;k++)B(Tinta,114.932,.028+k*.119,17.235,.055,.071,1.19)
 B(0xbdb4aa,114.991,-.118,17.235,.298,.228,2.32)
 B(0xecaf42,114.823,-.118,17.235,.055,.148,.461)
 for(let s of [-1,1]){
  B(0xf8dab1,114.99,.21,17.235+s*.885,.163,.315,.383)
  B(0x486273,116.05,1.286,17.235+s*1.126,1.395,.91,.04)
  B(Tinta,115.28,1.353,17.235+s*1.253,.181,.38,.138)
  B(Tinta,116.66,.639,17.235+s*1.128,.24,.067,.041)
  B(0xc8ced2,115.28,1.395,17.235+s*1.329,.117,.244,.062)
  for(let k=0;k<14;k++)B(0x32608c,117.62+.389*k,1.58,17.235+s*1.147,.064,2.59,.051)
  for(let y of [.31,2.86])B(0xc4b297,120.18,y,17.235+s*1.171,5.58,.109,.058)
  for(let x of [116.14,121.61]){
   inst(2,0x252933,x,-.144,17.235+s,1,.308,1,pi/2)
   inst(2,0x9c9b93,x,-.144,17.235+s*1.165,.546,.065,.546,pi/2)
   inst(2,0x646060,x,-.144,17.235+s*1.212,.236,.042,.236,pi/2)
  }
 }
 for(let s of [-1,1])B(0x758295,123,1.58,17.235+s*.54,.122,2.61,1.034)
 // Canastas apiladas con botellas y carretilla.
 for(let k=0;k<14;k++){
  let x=123.85+(k%7)*.761,z=16.49+Math.floor(k/7)*.693
  for(let j=0;j<1+(k*7)%5;j++){
   let y=-.636+.329*j+.16,c=[0xdca626,0x9a3039,0x21614a,0x234988,0xf1bc3d][(k+j)%5]
   B(c,x,y,z,.65,.319,.473)
   for(let s of [-1,1]){
    B(0x463538,x,y+.032,z+s*.24,.306,.078,.023)
    B(c,x,y+.144,z+s*.24,.69,.04,.048)
    if(j===(k*7)%5)for(let p=-1;p<2;p++)C(0x474431,x+p*.18,y+.2,z+s*.104,.082,.17)
   }
  }
 }
 for(let s of [-1,1]){
  inst(2,0x2d3036,129.58,-.49,16.47+s*.27,.319,.098,.319,pi/2)
  B(0x963533,129.63,.062,16.47+s*.239,.059,1.32,.057,0,0,-.17)
 }
 rigido=false;for(let j=0;j<4;j++)B(0x973937,129.55+j*.046,-.387+j*.31,16.47,.06,.062,.55)
 liberar()
}

function casasPlaza(){
 tramoOriental()
// Ochava ocre, franjas de ladrillo y balcón sobre el muro pintado.
const muralEsquina=tx(lienzo(1024,288,(c,w,h)=>{
 c.fillStyle='#235675';c.fillRect(0,0,w,h)
 for(let j=0;j<3;j++){
  c.save();c.translate(98+333*j,139);c.rotate(j%2?.296:-.43)
  for(let k=0;k<12;k++){
   c.rotate(pi/6);c.fillStyle=['#5ca6a2','#c65635','#e39741','#ecb055'][(k+j)%4]
   c.beginPath();c.ellipse(79,0,72,20,0,0,2*pi);c.fill()
  }
  c.fillStyle='#99374b';c.beginPath();c.arc(0,0,41,0,pi*2);c.fill()
  c.restore()
 }
}))
anclar(55.44,21.67)
obj(4,mat(white,{map:muralEsquina}),55.44,1.338,18.184,9.507,2.863,1,0,pi,0,calles)
B(0x94542f,55.44,2.83,18.134,9.59,.116,.22)
for(let y of [4.341,7.832])for(let x of [52.44,55.44,58.44]){
 B(0xb8722f,x,y,18.144,1.579,2.015,.214)
 B(0x34393b,x,y,18.018,1.341,1.824,.084)
 B(0x312e34,x,y,17.946,.078,1.85,.079)
 B(0x352a28,x,y+.399,17.945,1.422,.068,.082)
 B(0x513d31,x,y-.975,17.858,1.837,.145,.581)
 if(x===55.44){
  for(let k=-5;k<=5;k++)B(0x26292b,x+.17*k,y-.513,17.608,.052,.895,.049)
  B(0x26292b,x,y-.102,17.611,1.84,.083,.096)
 }
}
liberar()
for(let j=0;j<4;j++)for(let k=0;k<9;k++){
 const x=-32.69+.686*k,z=39.48+.438*j
 inst(8,0xf6edd5,x,-.614,z,.132,.05,.132)
}
for(let k=0;k<10;k++){
 const z=33.76+2.31*k
 for(let x of [-34.36,49.5]){
  inst(7,0x3e4245,x,.018,z,.291,.692,.286)
  inst(8,0x4c4848,x,.168,z,.239,.216,.24)
  inst(8,0xb1a28a,x,.275,z,.24,.045,.245)
 }
}

 entornoColegio()
 casona(50.65,43.98,-pi/2,24.53,10.19,'ALCALDÍA LOCAL DE SUBA',1)
 vivienda(55.44,21.67,-pi/2,6.9,9.53,3,3,0,true,2,-1)
 vivienda(55.44,28.42,-pi/2,6.43,9.53,1,0,0,true,3)
 casona(-35.68,50.45,pi/2,12.618,10.21,'CASA DE LA PARTICIPACIÓN',2)
 casona(-54.42,6.76,0,13.77,10.01,'CASA DE LA CULTURA',0)
 placaEscolar()

}

function barrio(i,j,detalle){
 const limite=k=>ejes.ejeX(k)+(k===2&&j>=0?20:0)
 const a=limite(i),ancho=limite(i+1)-a,b=ejes.ejeZ(j),x=a+ancho/2,z=b+25
 const carga=j===0&&i===1,parqueadero=j===0&&i===2
 const R=ejes.retiro,W=ancho-2*R,D=50-2*R,A=ejes.anden
 // Dos manzanas centrales modeladas a mano.
 if((i>=0&&i<=2)&&(j===-1||j===-2)||i===0&&j===0)return
 aceraBarrio(x,z,ancho-A*2,50-A*2,carga)
 if(i===0&&j===1)return

 const torre=!detalle&&r()<.26
 const regular=i===-1&&j===-1||i===0&&j===1||i===1&&j===0||i===-1&&j===0,l=regular?11:10.4+r()*3.2,q=regular?11:10.4+r()*3.2
 const ladoOeste=i===-1&&j===0?'oeste':i===-1&&j===-1?'iglesia':''
 const ladoEste=i===1&&j===0?'oriente':''
 if(!ladoEste&&!parqueadero)frente(a+R,z+(i===0&&j===1?6.51:0),-pi/2,D-(i===0&&j===1?13.02:0),l,detalle,ladoEste,torre)
 if(!carga)frente(a+ancho-R,z-(ladoOeste==="oeste"?6.51:0),pi/2,D-(ladoOeste==="oeste"?13.02:0),q,detalle,ladoOeste,torre)
 const centro=x+(l-q)/2,w=W-l-q-.44
 const p1=11.1+r()*4.8,p2=11.2+r()*4.66
 if(!carga&&!parqueadero&&(i!==0||j!==1))frente(centro,b+R,pi,w,p1,detalle,i===0&&j===1?'frente':'',torre)
 const corta=i===-1&&j===-1?14.93:0
 frente(centro-corta/2+(carga?q/2:parqueadero?-l/2:0),b+50-R,0,w-corta+(carga?q:parqueadero?l:0),p2,detalle,i===0&&j===-2?'colegio':'',torre)
 const fondo=D-p1-p2-.6,zPatio=z+(p1-p2)/2
 if(parqueadero){for(let j=0;j<12;j++)B(0xebe2ca,148+2.85*j,-.09,32,.097,.051,5.21)}else if(i===1&&j===0||i===-1&&j===0){
  B(0x93a772,centro,-.08,zPatio,w-.3,.042,fondo)
  for(let u of [-.35,.24])arbolBarrio(centro+w*u,zPatio,6.29)
  for(let u of [-.13,.41]){
   const x0=centro+w*u,d=fondo*.86,c=i===1?0xab6045:0x879e9e
   B(0xd4b796,x0,1.6,zPatio,w*.16,3.47,d)
   cubierta(x0,zPatio,pi/2,d,w*.16,3.345,i===1?0:1,c,.86,true)
  }
  for(let u of [-.28,.044,.32])B(0x977160,centro+w*u,.56,zPatio,.19,1.39,fondo)
 }else if(i===0&&j===-2){
  B(0x609a9e,centro,-.066,zPatio,w-.4,.063,fondo)
  for(let k of [-1,1])B(white,centro+w*.419*k,-.021,zPatio,.104,.036,fondo*.86)
 }else{
  let u=-w/2
  while(u<w/2-1.2){
   let an=Math.min(w/2-u,6+r()*10),alto=2.62+r()*1.48
   let v=centro+u+an*.5
   if(r()<.8){
    B(azar(ladrillos),v,alto/2-.09,zPatio,an-.3,alto+.18,fondo-.41)
    cubierta(v,zPatio,0,an-.3,fondo-.41,alto,1,azar(zinc),.89,detalle)
   }else{
    B(0x849669,v,-.059,zPatio,an-.14,.063,fondo)
    if(detalle)arbolBarrio(v,zPatio,6.61)
   }
   u+=an
  }
 }
 if(detalle){
  for(let s of [-1,1]){
   for(let m=0;m<2;m++){
    let u=x+s*(12+m*13)
    farolesSuba.push([u,-.59,b+3.1,6,6],[u,-.59,b+46.97,6,6])
   }
   farolesSuba.push([a+3,-.59,z+12*s,6,6],[a+ancho-3,-.59,z+12*s,6,6])
  }
 }
}
for(let cerca of [true,false]){
 comenzar();if(cerca)casasPlaza()
 for(let i=-4;i<=3;i++)for(let j=-6;j<=5;j++){
  const contigua=(i>=-2&&i<=1&&j>=-2&&j<=1)
  if(contigua===cerca)barrio(i,j,cerca)
 }
 const grupo=cerca?calles:lejos
 enviar(grupo)
 bake(grupo,cerca)
}
for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
 if(i===2&&j<0)continue
  const x=ejes.ejeX(i)+(i===2?20:0),z=ejes.ejeZ(j)
 if(!(i>=0&&i<2&&(j===-1))&&!(i===0&&j===0))for(let k=0;k<(i===1?24:i===2?12:18);k++)raya(0xdfd4bc,x+7+k*3.53,z,1.51,.091)
 if(!(i===1&&(j===-1||j===-2)||i===0&&j===-2))for(let k=0;k<11;k++)raya(0xd6d4ce,x,z+7+k*3.53,.094,1.52)
 if(i===2&&j===0)continue
  if(j===-1&&(i===0||i===1||i===2))continue
 if((i===0||i===1)&&(j===0||j===1))continue
 for(let k=-4;k<=4;k++){
  raya(0xece1ce,x+6.1,z+k*.712,1.57,.28)
  if(!(i===1&&j===-2))raya(0xece1ce,x+k*.712,z-6.1,.31,1.41)
 }
}
bake(calles,false)
{
 // Un solo lote para el pavimento de todas las manzanas.
 const malla=new T.BufferGeometry()
 malla.setAttribute('position',new T.Float32BufferAttribute(acerasUnidas.v,3))
 malla.setIndex(acerasUnidas.i);malla.computeVertexNormals()
 const aceras=new T.Mesh(malla,baldosin);aceras.receiveShadow=true;sky.add(aceras)
 acerasUnidas.v.length=acerasUnidas.i.length=0
}
}
seed=plazaSeed

sky.visible=false
// Tránsito. Todos los vehículos de un mismo eje comparten ciclo y carriles.
// Los flujos perpendiculares cruzan con media fase de diferencia.
const movilidad=new T.Group(),faros=new T.Group()
room.add(movilidad);movilidad.add(faros)
const rayo=lit(0xffdda4,{map:radial,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
const reflejo=rayo.clone(),colaLuz=rayo.clone()
colaLuz.color.set(0xff2923)
// Carrocerías por secciones transversales. La nariz de cada modelo mira a +X.
const carroceria=new RoundedBoxGeometry(1,1,1,1,.18)
const llanta=new T.CylinderGeometry(.5,.5,1,24)
const lotes=new Map(),autos=[],esmalte=mat(0xffffff,{roughness:.38,metalness:.11})
const vidrioAuto=mat(0xffffff,{roughness:.23,metalness:.24})
const aluminio=mat(0xffffff,{roughness:.24,metalness:.3})
const cromo=0xe1e5e5,carbon=0x151e27,cristales=0x355261
function moldeAuto(secciones){
 const pts=[],indices=[]
 for(let [x,y,h,w] of secciones){
  for(let [a,b] of [[0,-.78],[.11,-.96],[.31,-1],[.79,-.985],[.96,-.89],[1,-.61],[1,.61],[.96,.89],[.79,.985],[.31,1],[.11,.96],[0,.78]])pts.push(x,y+a*h,w*b)
 }
 const k=(secciones.length-1)*12
 for(let i=0;i<k;i++){
  let j=i%12===11?i-11:i+1
  indices.push(i,i+12,j,j,i+12,j+12)
 }
 for(let i=1;i<11;i++)indices.push(0,i,i+1,k,k+i+1,k+i)
 const geom=new T.BufferGeometry
 geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.setIndex(indices.reverse())
 geom.computeVertexNormals()
 return geom
}
const lineasAuto=[
 // Descapotable de dos plazas.
 [[-2.27,.43,.49,.69],[-2.14,.33,.65,.86],[-1.53,.29,.77,.93],[-.83,.29,.63,.897],[.42,.265,.68,.873],[1.44,.29,.74,.92],[2.15,.36,.58,.824],[2.23,.44,.452,.711]],
 // Cupé de techo inclinado.
 [[-2.23,.46,.44,.716],[-2.11,.335,.67,.848],[-1.61,.315,.73,.92],[.42,.281,.69,.897],[1.41,.304,.616,.91],[2.06,.37,.391,.849],[2.19,.48,.237,.73]],
 // Compacto y taxi.
 [[-1.843,.39,.601,.748],[-1.74,.287,.782,.853],[-.854,.271,.801,.882],[.927,.28,.691,.88],[1.678,.306,.578,.776],[1.87,.415,.36,.684]],
 // Camioneta de techo alto.
 [[-2.276,.421,.717,.847],[-2.14,.331,.874,.927],[-1.35,.314,.896,.953],[.956,.337,.806,.955],[2.163,.397,.689,.933],[2.267,.471,.523,.825]]
].map(moldeAuto)
const cabinasAuto=[null,
 [[-1.86,1,.024,.797],[-.96,.991,.477,.709],[-.63,.964,.56,.708],[.126,.94,.582,.708],[1.087,.948,.023,.771]],
 [[-1.73,1.03,.06,.774],[-1.29,1.02,.537,.692],[-.97,1,.625,.683],[.32,.976,.623,.694],[1.053,.942,.058,.787]],
 [[-2.136,1.161,.058,.864],[-1.907,1.156,.713,.763],[-1.75,1.152,.81,.756],[.391,1.136,.796,.752],[1.136,1.122,.033,.835]]
].map(v=>v&&moldeAuto(v))
const aroRadio=new T.TorusGeometry(.444,.041,6,22)
const radioRueda=new T.CylinderGeometry(.5,.5,1,8)
function vehiculo(eje,via,dir,indice,n,fijo=null){
 const aparcado=fijo!==null,tipo=aparcado?n:n%6===0||n%6===4?3:n%6===1?1:2
 const taxi=!aparcado&&tipo===2&&n%3===2
 const pintura=aparcado?(tipo?0x638076:0x143e54):taxi?0xe8b452:[0xdee1d7,0x895054,0x447481,0xc6bdb5,0x415466,0x975847,0x88a5a1][n%7]
 const coche={eje,via,dir,indice,fijo,matriz:new T.Matrix4()}
 autos.push(coche)
 function pieza(g,color,x,y,z,a,b,c,rz=0,material=plain,rx=0,ry=0){
  if(!lotes.has(material))lotes.set(material,new Map())
  const lote=lotes.get(material)
  if(!lote.has(g))lote.set(g,[])
  dummy.position.set(x,y,z);dummy.scale.set(a,b,c);dummy.rotation.set(rx,ry,rz,'YXZ');dummy.updateMatrix()
  lote.get(g).push([coche,dummy.matrix.clone(),new T.Color(color)])
 }
 const bloque=(col,...args)=>pieza(geo[0],col,...args)
 const chasis=[2.226,2.177,1.846,2.245][tipo],base=[1.45,1.41,1.145,1.451][tipo],ancho=[.91,.909,.87,.955][tipo],radio=[.357,.346,.323,.399][tipo]
 const alto=[.939,.969,1.011,1.154][tipo]
 pieza(lineasAuto[tipo],pintura,0,0,0,1,1,1,0,esmalte)
 if(tipo===0){
  pieza(carroceria,0x493739,-.319,.944,0,1.788,.048,1.473)
  for(let s of [-1,1]){
   pieza(carroceria,0xc88c64,-.732,1.061,s*.365,.219,.507,.602,.14)
   pieza(carroceria,0xe6b48c,-.799,1.339,s*.365,.14,.179,.372,.14)
   for(let m=-1;m<=1;m++)bloque(0x896048,-.601,1.085,s*.365+m*.103,.027,.268,.018,.14)
   bloque(cromo,.412,1.219,s*.724,.046,.644,.043,.39,aluminio)
   pieza(carroceria,pintura,1.42,.912,s*.674,1.518,.272,.394,-.08,esmalte)
   pieza(carroceria,pintura,-1.525,.891,s*.683,1.368,.284,.393,.097,esmalte)
   bloque(cromo,.18,.874,s*.914,3.59,.046,.022)
  }
  pieza(geo[0],0x587888,.417,1.217,0,.032,.59,1.442,.39,vidrioAuto)
  bloque(cromo,.291,1.503,0,.047,.048,1.52,0,aluminio)
  pieza(aroRadio,carbon,.066,1.136,.37,.374,.374,.374,0,plain,0,pi/2)
  bloque(cromo,1.363,1.009,0,1.58,.027,.038,-.046)
  pieza(carroceria,cromo,2.232,.706,0,.149,.62,.896,0,aluminio)
  pieza(carroceria,carbon,2.292,.704,0,.065,.522,.783)
  for(let k=-5;k<=5;k++)bloque(cromo,2.332,.707,k*.065,.034,.481,.025,0,aluminio)
  pieza(geo[1],0xcb125e,2.354,.766,0,.032,.133,.114,0,lam)
 }else{
  const cab=[null,[-.266,1.518,.949,1.323],[-.385,1.614,1.444,1.38],[-.724,1.947,2.355,1.563]][tipo]
  const [cx,cy,l,d]=cab
  pieza(cabinasAuto[tipo],cristales,0,0,0,1,1,1,0,vidrioAuto)
  pieza(carroceria,pintura,cx,cy,0,l,.091,d,0,esmalte)
  for(let s of [-1,1]){
   bloque(carbon,cx,alto+(cy-alto)*.5,s*(d/2+.047),.097,cy-alto,.083)
   const marcoAuto=(x0,x1)=>{
    const delta=cy-alto
    bloque(pintura,(x0+x1)/2,alto+delta*.5,s*(d/2+.052),.079,Math.hypot(delta,x1-x0),.074,Math.atan2(x0-x1,delta),esmalte)
   }
   marcoAuto(tipo===1?1.12:1.07,cx+l*.51)
   marcoAuto([-1,-1.819,-1.727,-2.128][tipo],cx-l*.475)
   bloque(cromo,-.264,alto,s*(ancho-.06),tipo===3?3.25:2.729,.044,.056,-.031,aluminio)
   if(tipo===3){bloque(carbon,-1.461,1.537,.798*s,.109,.741,.04);bloque(carbon,-.71,2.016,.59*s,2.252,.061,.065)}
  }
  if(tipo===1)pieza(carroceria,0x1d3038,-.233,cy+.043,0,.614,.044,1.081,0,vidrioAuto)
  if(taxi){pieza(carroceria,white,-.31,cy+.128,0,.308,.184,.643);bloque(ink,-.31,cy+.13,.324,.209,.063,.016)}
  pieza(carroceria,carbon,chasis,.559,0,.085,tipo===3?.389:.218,.918)
  bloque(cromo,chasis+.046,.622,0,.024,.023,.901,0,aluminio)
 }
 for(let s of [-1,1]){
  pieza(carroceria,pintura,tipo===0?.448:.853,alto+.064,s*(ancho+.031),.233,.14,.188,0,esmalte)
  bloque(cromo,-.54,alto-.136,s*(ancho-.003),.198,.043,.047,0,aluminio)
  bloque(carbon,0,.357,s*(ancho-.042),base*1.58,.084,.059)
  for(let j of [-1,1]){
   const x=j*base,z=s*ancho
   pieza(llanta,0x20212c,x,radio,z-s*.069,radio*2,.225,radio*2,0,plain,pi/2)
   pieza(llanta,cromo,x,radio,z+s*.051,radio*1.389,.023,radio*1.389,0,aluminio,pi/2)
   pieza(llanta,0x384250,x,radio,z+s*.068,radio*1.14,.021,radio*1.14,0,plain,pi/2)
   if(aparcado)for(let k=0;k<6;k++)bloque(cromo,x,radio,z+s*.084,.045,.415,.022,k*pi/6,aluminio)
   pieza(radioRueda,aparcado?cromo:0xb5bdc1,x,radio,z+s*.099,.16,.041,.16,0,aluminio,pi/2)
  }
  const y=[.805,.664,.681,.887][tipo]
  if(tipo===0){
   pieza(geo[1],cromo,2.17,y,s*.66,.278,.306,.31,0,aluminio)
   pieza(geo[1],0xfff3ce,2.261,y,s*.66,.144,.233,.229,0,lam)
   pieza(geo[1],mielAuto,2.232,.572,s*.651,.129,.092,.09)
  }else{
   pieza(carroceria,0xfff1d8,chasis-.038,y,s*.61,.117,.127,.368,0,lam)
  }
  pieza(carroceria,0xbe2635,-chasis+.019,y+.03,s*.603,.123,.165,.332,0,lam)
  bloque(cromo,s*chasis,.432,0,.131,.078,1.641,0,aluminio)
  bloque(0xffb330,s*(chasis+.096),.504,0,.042,.111,.344)
  if(!aparcado){
   pieza(geo[4],white,chasis+.095,y,s*.606,1.13,1.13,1,0,reflejo,0,pi/2)
   pieza(geo[4],white,chasis+2.52,.039,s*.578,6.66,2.84,1,0,rayo,-pi/2)
  }
 }
 if(!aparcado)pieza(geo[4],white,-2.38,.032,0,2.95,2.8,1,0,colaLuz,-pi/2)
 pieza(geo[4],white,0,.017,0,6.41,3.34,1,0,shadow,-pi/2)
 pieza(geo[4],white,0,.021,0,5.33,2.48,1,0,shadow,-pi/2)
}
const mielAuto=0xec9a51
// El carril de estacionamiento se reserva a estos dos modelos.
vehiculo(0,0,-1,0,0,.17)
vehiculo(0,0,-1,0,1,6.68)
let numero=0
for(let eje of [0,1])for(let v=-2;v<=2;v++)for(let dir of [-1,1]){
 if(!eje&&v===-1 || (v===0||v===1)&&dir!==(eje&&v===1?1:-1))continue
 const principal=v===0||v===1
 const intervalos=principal?(eje?(v===1?[0,1,2,3,4]:[0,1,2,3,4,5,6,7]):[0,1,2,3,4,5]):(eje?[1,5]:[1,4])
 for(let i of intervalos){
  const semilla=principal?(eje&&v===1?.043:-.064):(v+2)*.009+dir*.043
  vehiculo(eje,eje&&v===2?3:v,dir,i+(dir<0?1:0)+semilla,numero++)
 }
}
const flota=[]
for(let [material,tipos] of lotes)for(let [g,datos] of tipos){
 const m=new T.InstancedMesh(g,material,datos.length)
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false
 datos.forEach((a,i)=>m.setColorAt(i,a[2]))
 const brilla=[rayo,reflejo,colaLuz].includes(material)
 ;(brilla?faros:movilidad).add(m);flota.push({m,datos,brilla})
}
function trafico(t,noche){
 faros.visible=noche>.001
 rayo.opacity=.96*noche;reflejo.opacity=.94*noche;colaLuz.opacity=.68*noche
 for(let a of autos){

  const [X,Y,Z,giro,pendiente]=RS.coche(a,t)
  dummy.rotation.set(0,giro,pendiente,"YXZ");a.matriz.makeRotationFromEuler(dummy.rotation).setPosition(X,Y,Z)

 }
 for(let {m,datos,brilla} of flota){
  if(brilla&&!faros.visible)continue
  for(let i=0;i<datos.length;i++){
   let [a,b]=datos[i]
   dummy.matrix.multiplyMatrices(a.matriz,b)
   m.setMatrixAt(i,dummy.matrix)
  }
  m.instanceMatrix.needsUpdate=true
 }
}

// Iluminación. Las lámparas locales conservan la luz cálida del estudio.
const luzMesa=new T.PointLight(0xffded0,0,7,2),luzPortal=new T.PointLight(0xad86ff,0,6,2),luzFondo=new T.PointLight(0xffd6b0,0,6,2)
luzMesa.position.set(-.91,2.91,.16);luzPortal.position.set(-3.64,2.25,-3.58);luzFondo.position.set(2.44,2.96,-3.39)
estudio.add(luzMesa,luzFondo,luzPortal)
const barrioNoche=new T.Group()
sky.add(barrioNoche)
const encendido=lit(white,{transparent:true,depthWrite:false})
const iluminadas=new T.InstancedMesh(geo[0],encendido,ventanas.length)
ventanas.forEach(([x,y,z,w,h,d],i)=>{
 dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,d)
 dummy.updateMatrix();iluminadas.setMatrixAt(i,dummy.matrix)
 iluminadas.setColorAt(i,new T.Color([0xffd797,0xffede1,0xecaf8e,0xffc58e,0x95b4fc][i%5]))
})
barrioNoche.add(iluminadas)
const luzAcera=lit(0xffce8e,{map:radial,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const alumbrado=farolesSuba.map(([x,y,z,w,d])=>{const [a,h,b]=RS.punto(x,z);return [a,h+.033,b,w,d]})

for(let [x,y,z,r,suelo] of lucesPlaza)if(suelo!==undefined||y<7)alumbrado.push([x,suelo??-.015,z,6.6,5.77])
const charcos=new T.InstancedMesh(geo[4],luzAcera,alumbrado.length)
alumbrado.forEach(([x,y,z,w,d],i)=>{
 dummy.rotation.set(-pi/2+(z>26&&z<77&&x>-25.8&&x<40.83?.103:0),0,0);dummy.position.set(x,y,z);dummy.scale.set(w,d,1);dummy.updateMatrix();charcos.setMatrixAt(i,dummy.matrix)
})
barrioNoche.add(charcos)
for(let x of [-25.59,10.37,-4,0,4]){
 let poste=Math.abs(x)>8,y=poste?5.69:3.18,z=poste?9.35:4.96
 obj(1,encendido,x,y,z,.29,.28,.27,0,0,0,barrioNoche)
 let luz=new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,depthWrite:false,color:0xffcb8b,blending:T.AdditiveBlending}))
 luz.position.set(x,y,z);luz.scale.setScalar(poste?2.68:1.71);barrioNoche.add(luz)
}
for(let [x,y,z,w] of lucesPlaza){
 let luz=new T.Sprite(new T.SpriteMaterial({map:radial,transparent:true,depthWrite:false,color:y>8?0x80caff:0xffcb8b,opacity:y>8?.46:.69,blending:T.AdditiveBlending}))
 luz.position.set(x,y,z+.27);luz.scale.setScalar(w);barrioNoche.add(luz)
}
const estGeom=new T.BufferGeometry(),puntos=[]
for(let i=0;i<1500;i++){
 let a=i*2.4,b=.045+1.46*rand()
 puntos.push(300*cos(a)*cos(b),300*sin(b),300*sin(a)*cos(b))
}
estGeom.setAttribute('position',new T.Float32BufferAttribute(puntos,3))
const astros=new T.Points(estGeom,new T.PointsMaterial({size:1.37,color:0xfff5ed,transparent:true,fog:false,sizeAttenuation:false,depthWrite:false}))
barrioNoche.add(astros)
const cieloDia=new T.Color(0xe4e9f0),cieloNoche=new T.Color(0x171737),brumaDia=new T.Color(0xeae4e6),brumaNoche=new T.Color(0x292453)
const blancoSol=sun.color.clone(),azulLuna=new T.Color(0x8baaff),baseLuz=ambience.color.clone(),azulAire=new T.Color(0x98b0ff)
function iluminar(n,p){
 const interior=1-S(28.6,30.4,p)
 room.background.copy(cieloDia).lerp(cieloNoche,n)
 room.fog.color.copy(brumaDia).lerp(brumaNoche,n)
 sun.color.copy(blancoSol).lerp(azulLuna,n);sun.intensity=2.04-1.59*n
 ambience.color.copy(baseLuz).lerp(azulAire,n);ambience.intensity=1.8-n*1.23
 fill.intensity=1.14-.91*n
 ladrillo.emissiveIntensity=.11-.051*n
 luzMesa.intensity=12*n;luzPortal.intensity=9.5*n;luzFondo.intensity=6.7*n
 glow.opacity=.38+n*.59
 brilloGlobo.material.opacity=.32+n*.67
 encendido.opacity=n*.93;luzAcera.opacity=n*.53
 barrioNoche.visible=n>.003;astros.material.opacity=n*.76*interior+n*.78*pulse(28.6,30.4,31.55,32,p)
 for(let m of barrioNoche.children)if(m.isSprite)m.material.opacity=n*(m.position.y>8?.46:.74)
 rotulo.material.color.setScalar(.99+.075*n);haloMarca.material.opacity=.02+.235*n;fileteMarca.emissiveIntensity=.22+1.06*n
 un.night.value=n
}

// Miniaturas en una escena con profundidad propia, entre las nubes y el título.
const vuelo=new T.Scene, camVuelo=new T.PerspectiveCamera(40,1,.1,38)
const solVuelo=new T.DirectionalLight(0xffe7cd,2.4),ambVuelo=new T.HemisphereLight(0xfff8ef,0xccaadb,2)
solVuelo.position.set(-4,7,6);vuelo.add(solVuelo,ambVuelo)
const miniaturas=[]
function juguete(nombre,x,y,tamano,fase,construye){
 const g=new T.Group()
 g.name=nombre;vuelo.add(g);construye(g);bake(g,false)
 miniaturas.push({g,x,y,tamano,fase})
}
{
 const madera=0xb38762,crema=0xe6d9c8,menta=0xaac1b9,pino=0x4e736d,uva=0x70576b,melon=0xc98961
 juguete('Trompo',.783,.855,.086,.117,g=>{
  torno([[.012,-.67],[.065,-.52],[.35,-.089],[.41,.08],[.381,.215],[.306,.286],[.114,.391],[.088,.48],[.132,.49],[.132,.552],[0,.56]],madera,0,0,0,g,{roughness:.42})
  for(let [y,r,c,h] of [[-.29,.22,pino,.06],[-.19,.287,menta,.062],[-.1,.348,crema,.079],[0,.395,menta,.058],[.08,.412,pino,.073],[.19,.394,crema,.053],[.261,.339,pino,.044]])C(c,0,y,0,2*r,h)
  for(let j=0;j<10;j++)obj(new T.TorusGeometry(.088+j*.012,.012,6,24),mat(crema),0,-.501+j*.018,0,1,1,1,pi/2,0,0,g)
  inst(3,ink,0,-.613,0,.1,.231,.1,pi)
  for(let j=0;j<18;j++)E(white,.408*sin(j*pi/9),.08,.408*cos(j*pi/9),.041)
 })
 juguete('Chiva de madera',.445,.196,.073,.04,g=>{
  const rojo=0xa76351,amarillo=0xd5ab75,verde=0x325b65,turquesa=0x739a9f
  P(verde,0,-.18,0,1.53,.29,.625);P(rojo,.085,.022,0,1.34,.305,.603)
  B(amarillo,-.045,.165,0,1.081,.352,.462);B(ink,-.056,.188,0,1.113,.26,.493)
  P(turquesa,-.068,.374,0,1.28,.096,.695)
  P(rojo,.592,-.053,0,.443,.321,.579);B(amarillo,.819,-.067,0,.044,.198,.36)
  for(let s of [-1,1]){
   B(amarillo,0,-.15,s*.318,1.51,.057,.029)
   B(verde,-.065,.315,s*.312,1.21,.054,.052)
   for(let k=0;k<5;k++)B(rojo,-.622+k*.273,.18,s*.302,.051,.353,.06)
   for(let k=0;k<7;k++)B(k%2?white:amarillo,-.57+k*.15,-.009,s*.312,.089,.089,.035,0,0,pi/4)
   for(let j of [-1,1]){
    inst(2,ink,j*.501,-.302,s*.285,.354,.168,.354,pi/2)
    inst(2,amarillo,j*.501,-.302,s*.379,.189,.027,.189,pi/2)
    inst(2,rojo,j*.501,-.302,s*.399,.095,.027,.095,pi/2)
   }
   E(white,.82,0,s*.213,.083)
   B(madera,-.08,.517,s*.312,1.17,.044,.043)
   for(let j of [-1,1])B(madera,-.08+j*.564,.451,s*.312,.04,.14,.04)
  }
  for(let i=0;i<3;i++)P([0xb89699,melon,menta][i],-.412+i*.341,.526,0,.311,.231,.491)
 })
 juguete('Coca',.631,.265,.084,.079,g=>{
  torno([[.041,-.57],[.082,-.531],[.054,-.35],[.091,-.21],[.248,-.144],[.269,.162],[.24,.21],[.114,.21],[.094,.016],[0,.01]],uva,-.149,0,0,g)
  for(let j=0;j<4;j++)C([0xb09cab,crema,uva,0xb09cab][j],-.149,-.071+j*.071,0,.54,.061)
  E(melon,.32,.445,0,.396);C(crema,.32,.447,0,.402,.052)
  let curva=new T.CatmullRomCurve3([[-.15,-.49,0],[.252,-.65,0],[.59,-.207,.03],[.32,.4,0]].map(v=>new T.Vector3(...v)))
  obj(new T.TubeGeometry(curva,36,.014,7,false),mat(white),0,0,0,1,1,1,0,0,0,g)
 })
 juguete('Cometa',.156,.59,.061,.12,g=>{
  const vertices=[[0,.81,0],[-.46,.344,0],[0,-.29,0],[.46,.344,0]]
  for(let i=0;i<4;i++){
   const f=new T.BufferGeometry()
   f.setAttribute('position',new T.Float32BufferAttribute([0,.34,.081,...vertices[i],...vertices[(i+1)%4]],3));f.computeVertexNormals()
   obj(f,mat([0xb87a8b,0x607b91,menta,0xd3a47d][i],{side:T.DoubleSide}),0,0,0,1,1,1,0,0,0,g)
  }
  B(madera,0,.25,-.01,.019,1.1,.021);B(madera,0,.344,-.01,.938,.021,.021)
  let puntos=[]
  for(let k=0;k<=18;k++){
   let x=.1*sin(k*.34),y=-.28-k*.036
   puntos.push(new T.Vector3(x,y,0))
   if(k%4===2)for(let j of [-1,1])inst(3,[0xb87a8b,0x607b91,0xd3a47d][k%3],x+j*.047,y,0,.083,.103,.054,0,0,j*pi/2)
  }
  obj(new T.TubeGeometry(new T.CatmullRomCurve3(puntos),40,.008,6,false),mat(uva),0,0,0,1,1,1,0,0,0,g)
 })
 juguete('Yoyó',.514,.83,.095,.175,g=>{
  for(let s of [-1,1]){
   inst(2,0xac6376,0,0,s*.163,.834,.244,.834,pi/2)
   inst(2,crema,0,0,s*.297,.713,.036,.713,pi/2)
   inst(2,0x734656,0,0,s*.328,.506,.04,.506,pi/2)
   for(let j=0;j<8;j++){const a=j*pi/4;inst(1,0xe3c2b8,.146*sin(a),.146*cos(a),s*.354,.075,.16,.033,0,0,-a)}
   inst(2,crema,0,0,s*.352,.125,.036,.125,pi/2)
  }
  inst(2,madera,0,0,0,.307,.173,.307,pi/2)
  for(let i=0;i<7;i++)inst(6,white,0,0,-.052+.017*i,.52,.52,.152)
 })
}
// El tamaño se expresa en fracciones de la altura del plano. Los juguetes se
// reúnen sobre la posición proyectada de Bogotá cuando aparece el horizonte.
const anclaAndina=new T.Vector3()
function volar(p,t,n){
 camVuelo.aspect=w/h;camVuelo.updateProjectionMatrix()
 solVuelo.intensity=1.93-.14*n;ambVuelo.intensity=1.96+.18*n
 beacon.getWorldPosition(anclaAndina).project(cam)
 const ax=.5+.5*anclaAndina.x,ay=.5-.5*anclaAndina.y
 const recoger=S(35.16,36.37,p),retirar=S(36.43,37.06,p)
 const tiempo=reduced?0:t
 miniaturas.forEach(({g,x,y,tamano,fase},i)=>{
  const revelar=S(34.68+fase,35.03+fase,p)
  g.visible=revelar>.002&&retirar<.999
  if(!g.visible)return
  const z=4.25+2.15*recoger+fase*2,alto=2*z*Math.tan(pi/9)
  const escala=tamano*(short?.69:1)*revelar*(1-retirar)*(1-.31*recoger)
  g.scale.setScalar(alto*escala)
  const dx=[.16,-.151,-.071,-.248,-.105][i],dy=[.021,-.153,-.196,-.07,.062][i]
  let tx=x+(ax+dx-x)*recoger,ty=y+(ay+dy-y)*recoger
  if(short){
   const avance=S(35.13,36.13,p)
   tx=[.82,.797,.127,.235,.805][i]+[.024,-.048,.004,.026,-.008][i]*avance
   ty=[.683,.238,.343,.588,.548][i]+[-.014,-.014,.104,.052,-.036][i]*avance
  }else{
   tx+=[0,.012,-.005,0,-.055][i]*sin(pi*recoger)
   if(!i)ty+=.02*sin(pi*recoger)
  }
  tx+=.009*sin(i+tiempo*.60)+.021*mx*(1+i*.18)
  ty+=.014*cos(tiempo*.79+i)+.018*my
  g.position.set((tx-.5)*alto*w/h,(.5-ty)*alto,-z)
  const giro=i===0?tiempo*2.29:i===4?.83*tiempo:i===3?.24*sin(tiempo*.48):.55*sin(tiempo*.63+i)
  g.rotation.set(.19+.17*sin(i+tiempo*.67),giro+recoger*(i===3?.52:2.54),.18*sin(.94*tiempo+i)+.18*(i%2?1:-1),'ZXY')
 })
 renderer.autoClear=false;renderer.clearDepth();renderer.render(vuelo,camVuelo);renderer.autoClear=true
}
const letrasAltura=[...document.querySelectorAll('.capital span')],pieAltura=document.querySelector('.origen')
let inicioBrillo=-1
function tipografiaAltura(p,t){
 const alfa=pulse(34.84,35.09,36.53,36.97,p)
 op('andina',alfa)
 if(!alfa){inicioBrillo=-1;return}
 const subir=S(35.21,36.04,p),salir=S(36.4,36.88,p)
 const titular=p>=35.23&&p<36.61
 if(titular&&inicioBrillo<0)inicioBrillo=t
 if(!titular)inicioBrillo=-1
 const reloj=testing?(p-35.23)*5:inicioBrillo<0?0:t-inicioBrillo
 const fase=((reloj%6.24)+6.24)%6.24
 letrasAltura.forEach((el,i)=>{
  const entrada=S(34.88+i*.17,35.25+i*.22,p)
  const fin=S(36.4+i*.067,36.83+i*.066,p)
  el.style.transform='translate3d(0,'+((1-entrada-fin)*108)+'%,0)'
  const dy=i?(short?9:26)*(1-subir):0
  el.parentElement.style.transform='translate3d('+((i?1:-1)*subir*.53+(reduced?0:mx*.73))+'vw,'+(dy-3.4*salir+(reduced?0:my*1.08))+'vh,0)'
  // Un solo destello que recorre ambas palabras, seguido de una pausa.
  const a=(fase-.45-i*.61)/1.12
  const activo=titular&&!reduced&&a>=0&&a<=1
  el.classList.toggle('tornasol',activo)
  if(activo)el.style.backgroundPosition=(100-100*a)+'% 50%'
 })
 pieAltura.style.transform='translate3d(0,'+((1-S(34.84,35.13,p))*5-1.6*subir-5*salir)+'vh,0)'
 pieAltura.style.opacity=String(1-salir)
}

// Vista orbital. Los continentes de Natural Earth se proyectan en una esfera.
// Todas las texturas de atmósfera se calculan aquí, también sin conexión.
const earthData={"type":"FeatureCollection","name":"ne_110m_land","crs":{"type":"name","properties":{"name":"urn:ogc:def:crs:OGC:1.3:CRS84"}},"features":[{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-66.290031,-81.000327,-59.572095,-79.628679],"geometry":{"type":"Polygon","coordinates":[[[-59.572095,-80.040179],[-59.865849,-80.549657],[-60.159656,-81.000327],[-62.255393,-80.863178],[-64.488125,-80.921934],[-65.741666,-80.588827],[-65.741666,-80.549657],[-66.290031,-80.255773],[-64.037688,-80.294944],[-61.883246,-80.39287],[-61.138976,-79.981371],[-60.610119,-79.628679],[-59.572095,-80.040179]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-163.712896,-79.634209,-159.208184,-78.223338],"geometry":{"type":"Polygon","coordinates":[[[-159.208184,-79.497059],[-161.127601,-79.634209],[-162.439847,-79.281465],[-163.027408,-78.928774],[-163.066604,-78.869966],[-163.712896,-78.595667],[-163.712896,-78.595667],[-163.105801,-78.223338],[-161.245113,-78.380176],[-160.246208,-78.693645],[-159.482405,-79.046338],[-159.208184,-79.497059]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":0},"bbox":[-54.164259,-81.025442,-43.333267,-77.831476],"geometry":{"type":"Polygon","coordinates":[[[-45.154758,-78.04707],[-43.920828,-78.478103],[-43.48995,-79.08556],[-43.372438,-79.516645],[-43.333267,-80.026123],[-44.880537,-80.339644],[-46.506174,-80.594357],[-48.386421,-80.829485],[-50.482107,-81.025442],[-52.851988,-80.966685],[-54.164259,-80.633528],[-53.987991,-80.222028],[-51.853134,-79.94773],[-50.991326,-79.614623],[-50.364595,-79.183487],[-49.914131,-78.811209],[-49.306959,-78.458569],[-48.660616,-78.047018],[-48.660616,-78.047019],[-48.151396,-78.04707],[-46.662857,-77.831476],[-45.154758,-78.04707]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-122.621735,-74.08881,-118.724143,-73.324619],"geometry":{"type":"Polygon","coordinates":[[[-121.211511,-73.50099],[-119.918851,-73.657725],[-118.724143,-73.481353],[-119.292119,-73.834097],[-120.232217,-74.08881],[-121.62283,-74.010468],[-122.621735,-73.657778],[-122.621735,-73.657777],[-122.406245,-73.324619],[-121.211511,-73.50099]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-127.28313,-73.873268,-124.031882,-73.246226],"geometry":{"type":"Polygon","coordinates":[[[-125.559566,-73.481353],[-124.031882,-73.873268],[-124.619469,-73.834097],[-125.912181,-73.736118],[-127.28313,-73.461769],[-127.28313,-73.461768],[-126.558472,-73.246226],[-125.559566,-73.481353]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-102.330725,-72.521205,-96.20035,-71.717792],"geometry":{"type":"Polygon","coordinates":[[[-98.98155,-71.933334],[-97.884743,-72.070535],[-96.787937,-71.952971],[-96.20035,-72.521205],[-96.983765,-72.442864],[-98.198083,-72.482035],[-99.432013,-72.442864],[-100.783455,-72.50162],[-101.801868,-72.305663],[-102.330725,-71.894164],[-102.330725,-71.894164],[-101.703967,-71.717792],[-100.430919,-71.854993],[-98.98155,-71.933334]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-75.012625,-72.503842,-68.333834,-68.87874],"geometry":{"type":"Polygon","coordinates":[[[-68.451346,-70.955823],[-68.333834,-71.406493],[-68.510128,-71.798407],[-68.784297,-72.170736],[-69.959471,-72.307885],[-71.075889,-72.503842],[-72.388134,-72.484257],[-71.8985,-72.092343],[-73.073622,-72.229492],[-74.19004,-72.366693],[-74.953895,-72.072757],[-75.012625,-71.661258],[-73.915819,-71.269345],[-73.915819,-71.269344],[-73.230331,-71.15178],[-72.074717,-71.190951],[-71.780962,-70.681473],[-71.72218,-70.309196],[-71.741791,-69.505782],[-71.173815,-69.035475],[-70.253252,-68.87874],[-69.724447,-69.251017],[-69.489422,-69.623346],[-69.058518,-70.074016],[-68.725541,-70.505153],[-68.451346,-70.955823]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-180,-90,180,-63.27066],"geometry":{"type":"Polygon","coordinates":[[[-58.614143,-64.152467],[-59.045073,-64.36801],[-59.789342,-64.211223],[-60.611928,-64.309202],[-61.297416,-64.54433],[-62.0221,-64.799094],[-62.51176,-65.09303],[-62.648858,-65.484942],[-62.590128,-65.857219],[-62.120079,-66.190326],[-62.805567,-66.425505],[-63.74569,-66.503847],[-64.294106,-66.837004],[-64.881693,-67.150474],[-65.508425,-67.58161],[-65.665082,-67.953887],[-65.312545,-68.365335],[-64.783715,-68.678908],[-63.961103,-68.913984],[-63.1973,-69.227556],[-62.785955,-69.619419],[-62.570516,-69.991747],[-62.276736,-70.383661],[-61.806661,-70.716768],[-61.512906,-71.089045],[-61.375809,-72.010074],[-61.081977,-72.382351],[-61.003661,-72.774265],[-60.690269,-73.166179],[-60.827367,-73.695242],[-61.375809,-74.106742],[-61.96337,-74.439848],[-63.295201,-74.576997],[-63.74569,-74.92974],[-64.352836,-75.262847],[-65.860987,-75.635124],[-67.192818,-75.79191],[-68.446282,-76.007452],[-69.797724,-76.222995],[-70.600724,-76.634494],[-72.206776,-76.673665],[-73.969536,-76.634494],[-75.555977,-76.712887],[-77.24037,-76.712887],[-76.926979,-77.104802],[-75.399294,-77.28107],[-74.282876,-77.55542],[-73.656119,-77.908112],[-74.772536,-78.221633],[-76.4961,-78.123654],[-77.925858,-78.378419],[-77.984666,-78.789918],[-78.023785,-79.181833],[-76.848637,-79.514939],[-76.633224,-79.887216],[-75.360097,-80.259545],[-73.244852,-80.416331],[-71.442946,-80.69063],[-70.013163,-81.004151],[-68.191646,-81.317672],[-65.704279,-81.474458],[-63.25603,-81.748757],[-61.552026,-82.042692],[-59.691416,-82.37585],[-58.712121,-82.846106],[-58.222487,-83.218434],[-57.008117,-82.865691],[-55.362894,-82.571755],[-53.619771,-82.258235],[-51.543644,-82.003521],[-49.76135,-81.729171],[-47.273931,-81.709586],[-44.825708,-81.846735],[-42.808363,-82.081915],[-42.16202,-81.65083],[-40.771433,-81.356894],[-38.244818,-81.337309],[-36.26667,-81.121715],[-34.386397,-80.906172],[-32.310296,-80.769023],[-30.097098,-80.592651],[-28.549802,-80.337938],[-29.254901,-79.985195],[-29.685805,-79.632503],[-29.685805,-79.260226],[-31.624808,-79.299397],[-33.681324,-79.456132],[-35.639912,-79.456132],[-35.914107,-79.083855],[-35.77701,-78.339248],[-35.326546,-78.123654],[-33.896763,-77.888526],[-32.212369,-77.65345],[-30.998051,-77.359515],[-29.783732,-77.065579],[-28.882779,-76.673665],[-27.511752,-76.497345],[-26.160336,-76.360144],[-25.474822,-76.281803],[-23.927552,-76.24258],[-22.458598,-76.105431],[-21.224694,-75.909474],[-20.010375,-75.674346],[-18.913543,-75.439218],[-17.522982,-75.125698],[-16.641589,-74.79254],[-15.701491,-74.498604],[-15.40771,-74.106742],[-16.46532,-73.871614],[-16.112784,-73.460114],[-15.446855,-73.146542],[-14.408805,-72.950585],[-13.311973,-72.715457],[-12.293508,-72.401936],[-11.510067,-72.010074],[-11.020433,-71.539767],[-10.295774,-71.265416],[-9.101015,-71.324224],[-8.611381,-71.65733],[-7.416622,-71.696501],[-7.377451,-71.324224],[-6.868232,-70.93231],[-5.790985,-71.030289],[-5.536375,-71.402617],[-4.341667,-71.461373],[-3.048981,-71.285053],[-1.795492,-71.167438],[-0.659489,-71.226246],[-0.228637,-71.637745],[0.868195,-71.304639],[1.886686,-71.128267],[3.022638,-70.991118],[4.139055,-70.853917],[5.157546,-70.618789],[6.273912,-70.462055],[7.13572,-70.246512],[7.742866,-69.893769],[8.48711,-70.148534],[9.525135,-70.011333],[10.249845,-70.48164],[10.817821,-70.834332],[11.953824,-70.638375],[12.404287,-70.246512],[13.422778,-69.972162],[14.734998,-70.030918],[15.126757,-70.403247],[15.949342,-70.030918],[17.026589,-69.913354],[18.201711,-69.874183],[19.259373,-69.893769],[20.375739,-70.011333],[21.452985,-70.07014],[21.923034,-70.403247],[22.569403,-70.697182],[23.666184,-70.520811],[24.841357,-70.48164],[25.977309,-70.48164],[27.093726,-70.462055],[28.09258,-70.324854],[29.150242,-70.20729],[30.031583,-69.93294],[30.971733,-69.75662],[31.990172,-69.658641],[32.754053,-69.384291],[33.302443,-68.835642],[33.870419,-68.502588],[34.908495,-68.659271],[35.300202,-69.012014],[36.16201,-69.247142],[37.200035,-69.168748],[37.905108,-69.52144],[38.649404,-69.776205],[39.667894,-69.541077],[40.020431,-69.109941],[40.921358,-68.933621],[41.959434,-68.600514],[42.938702,-68.463313],[44.113876,-68.267408],[44.897291,-68.051866],[45.719928,-67.816738],[46.503343,-67.601196],[47.44344,-67.718759],[48.344419,-67.366068],[48.990736,-67.091718],[49.930885,-67.111303],[50.753471,-66.876175],[50.949325,-66.523484],[51.791547,-66.249133],[52.614133,-66.053176],[53.613038,-65.89639],[54.53355,-65.818049],[55.414943,-65.876805],[56.355041,-65.974783],[57.158093,-66.249133],[57.255968,-66.680218],[58.137361,-67.013324],[58.744508,-67.287675],[59.939318,-67.405239],[60.605221,-67.679589],[61.427806,-67.953887],[62.387489,-68.012695],[63.19049,-67.816738],[64.052349,-67.405239],[64.992447,-67.620729],[65.971715,-67.738345],[66.911864,-67.855909],[67.891133,-67.934302],[68.890038,-67.934302],[69.712624,-68.972791],[69.673453,-69.227556],[69.555941,-69.678226],[68.596258,-69.93294],[67.81274,-70.305268],[67.949889,-70.697182],[69.066307,-70.677545],[68.929157,-71.069459],[68.419989,-71.441788],[67.949889,-71.853287],[68.71377,-72.166808],[69.869307,-72.264787],[71.024895,-72.088415],[71.573285,-71.696501],[71.906288,-71.324224],[72.454627,-71.010703],[73.08141,-70.716768],[73.33602,-70.364024],[73.864877,-69.874183],[74.491557,-69.776205],[75.62756,-69.737034],[76.626465,-69.619419],[77.644904,-69.462684],[78.134539,-69.07077],[78.428371,-68.698441],[79.113859,-68.326216],[80.093127,-68.071503],[80.93535,-67.875546],[81.483792,-67.542388],[82.051767,-67.366068],[82.776426,-67.209282],[83.775331,-67.30726],[84.676206,-67.209282],[85.655527,-67.091718],[86.752359,-67.150474],[87.477017,-66.876175],[87.986289,-66.209911],[88.358411,-66.484261],[88.828408,-66.954568],[89.67063,-67.150474],[90.630365,-67.228867],[91.5901,-67.111303],[92.608539,-67.189696],[93.548637,-67.209282],[94.17542,-67.111303],[95.017591,-67.170111],[95.781472,-67.385653],[96.682399,-67.248504],[97.759646,-67.248504],[98.68021,-67.111303],[99.718182,-67.248504],[100.384188,-66.915346],[100.893356,-66.58224],[101.578896,-66.30789],[102.832411,-65.563284],[103.478676,-65.700485],[104.242557,-65.974783],[104.90846,-66.327527],[106.181561,-66.934931],[107.160881,-66.954568],[108.081393,-66.954568],[109.15864,-66.837004],[110.235835,-66.699804],[111.058472,-66.425505],[111.74396,-66.13157],[112.860378,-66.092347],[113.604673,-65.876805],[114.388088,-66.072762],[114.897308,-66.386283],[115.602381,-66.699804],[116.699161,-66.660633],[117.384701,-66.915346],[118.57946,-67.170111],[119.832924,-67.268089],[120.871,-67.189696],[121.654415,-66.876175],[122.320369,-66.562654],[123.221296,-66.484261],[124.122274,-66.621462],[125.160247,-66.719389],[126.100396,-66.562654],[127.001427,-66.562654],[127.882768,-66.660633],[128.80328,-66.758611],[129.704259,-66.58224],[130.781454,-66.425505],[131.799945,-66.386283],[132.935896,-66.386283],[133.85646,-66.288304],[134.757387,-66.209963],[135.031582,-65.72007],[135.070753,-65.308571],[135.697485,-65.582869],[135.873805,-66.033591],[136.206705,-66.44509],[136.618049,-66.778197],[137.460271,-66.954568],[138.596223,-66.895761],[139.908442,-66.876175],[140.809421,-66.817367],[142.121692,-66.817367],[143.061842,-66.797782],[144.374061,-66.837004],[145.490427,-66.915346],[146.195552,-67.228867],[145.999699,-67.601196],[146.646067,-67.895131],[147.723263,-68.130259],[148.839629,-68.385024],[150.132314,-68.561292],[151.483705,-68.71813],[152.502247,-68.874813],[153.638199,-68.894502],[154.284567,-68.561292],[155.165857,-68.835642],[155.92979,-69.149215],[156.811132,-69.384291],[158.025528,-69.482269],[159.181013,-69.599833],[159.670699,-69.991747],[160.80665,-70.226875],[161.570479,-70.579618],[162.686897,-70.736353],[163.842434,-70.716768],[164.919681,-70.775524],[166.11444,-70.755938],[167.309095,-70.834332],[168.425616,-70.971481],[169.463589,-71.20666],[170.501665,-71.402617],[171.20679,-71.696501],[171.089227,-72.088415],[170.560422,-72.441159],[170.109958,-72.891829],[169.75737,-73.24452],[169.287321,-73.65602],[167.975101,-73.812806],[167.387489,-74.165498],[166.094803,-74.38104],[165.644391,-74.772954],[164.958851,-75.145283],[164.234193,-75.458804],[163.822797,-75.870303],[163.568239,-76.24258],[163.47026,-76.693302],[163.489897,-77.065579],[164.057873,-77.457442],[164.273363,-77.82977],[164.743464,-78.182514],[166.604126,-78.319611],[166.995781,-78.750748],[165.193876,-78.907483],[163.666217,-79.123025],[161.766385,-79.162248],[160.924162,-79.730482],[160.747894,-80.200737],[160.316964,-80.573066],[159.788211,-80.945395],[161.120016,-81.278501],[161.629287,-81.690001],[162.490992,-82.062278],[163.705336,-82.395435],[165.095949,-82.708956],[166.604126,-83.022477],[168.895665,-83.335998],[169.404782,-83.825891],[172.283934,-84.041433],[172.477049,-84.117914],[173.224083,-84.41371],[175.985672,-84.158997],[178.277212,-84.472518],[180,-84.71338],[180,-90],[-180,-90],[-180,-84.71338],[-179.942499,-84.721443],[-179.058677,-84.139412],[-177.256772,-84.452933],[-177.140807,-84.417941],[-176.861993,-84.333812],[-176.523952,-84.231811],[-176.230303,-84.143203],[-176.084673,-84.099259],[-175.934101,-84.101591],[-175.829882,-84.117914],[-174.382503,-84.534323],[-173.116559,-84.117914],[-172.889106,-84.061019],[-169.951223,-83.884647],[-168.999989,-84.117914],[-168.530199,-84.23739],[-167.022099,-84.570497],[-164.182144,-84.82521],[-161.929775,-85.138731],[-158.07138,-85.37391],[-155.192253,-85.09956],[-150.942099,-85.295517],[-148.533073,-85.609038],[-145.888918,-85.315102],[-143.107718,-85.040752],[-142.892279,-84.570497],[-146.829068,-84.531274],[-150.060732,-84.296146],[-150.902928,-83.904232],[-153.586201,-83.68869],[-153.409907,-83.23802],[-153.037759,-82.82652],[-152.665637,-82.454192],[-152.861517,-82.042692],[-154.526299,-81.768394],[-155.29018,-81.41565],[-156.83745,-81.102129],[-154.408787,-81.160937],[-152.097662,-81.004151],[-150.648293,-81.337309],[-148.865998,-81.043373],[-147.22075,-80.671045],[-146.417749,-80.337938],[-146.770286,-79.926439],[-148.062947,-79.652089],[-149.531901,-79.358205],[-151.588416,-79.299397],[-153.390322,-79.162248],[-155.329376,-79.064269],[-155.975668,-78.69194],[-157.268302,-78.378419],[-158.051768,-78.025676],[-158.365134,-76.889207],[-157.875474,-76.987238],[-156.974573,-77.300759],[-155.329376,-77.202728],[-153.742832,-77.065579],[-152.920247,-77.496664],[-151.33378,-77.398737],[-150.00195,-77.183143],[-148.748486,-76.908845],[-147.612483,-76.575738],[-146.104409,-76.47776],[-146.143528,-76.105431],[-146.496091,-75.733154],[-146.20231,-75.380411],[-144.909624,-75.204039],[-144.322037,-75.537197],[-142.794353,-75.34124],[-141.638764,-75.086475],[-140.209007,-75.06689],[-138.85759,-74.968911],[-137.5062,-74.733783],[-136.428901,-74.518241],[-135.214583,-74.302699],[-134.431194,-74.361455],[-133.745654,-74.439848],[-132.257168,-74.302699],[-130.925311,-74.479019],[-129.554284,-74.459433],[-128.242038,-74.322284],[-126.890622,-74.420263],[-125.402082,-74.518241],[-124.011496,-74.479019],[-122.562152,-74.498604],[-121.073613,-74.518241],[-119.70256,-74.479019],[-118.684145,-74.185083],[-117.469801,-74.028348],[-116.216312,-74.243891],[-115.021552,-74.067519],[-113.944331,-73.714828],[-113.297988,-74.028348],[-112.945452,-74.38104],[-112.299083,-74.714198],[-111.261059,-74.420263],[-110.066325,-74.79254],[-108.714909,-74.910103],[-107.559346,-75.184454],[-106.149148,-75.125698],[-104.876074,-74.949326],[-103.367949,-74.988497],[-102.016507,-75.125698],[-100.645531,-75.302018],[-100.1167,-74.870933],[-100.763043,-74.537826],[-101.252703,-74.185083],[-102.545337,-74.106742],[-103.113313,-73.734413],[-103.328752,-73.362084],[-103.681289,-72.61753],[-102.917485,-72.754679],[-101.60524,-72.813436],[-100.312528,-72.754679],[-99.13738,-72.911414],[-98.118889,-73.20535],[-97.688037,-73.558041],[-96.336595,-73.616849],[-95.043961,-73.4797],[-93.672907,-73.283743],[-92.439003,-73.166179],[-91.420564,-73.401307],[-90.088733,-73.322914],[-89.226951,-72.558722],[-88.423951,-73.009393],[-87.268337,-73.185764],[-86.014822,-73.087786],[-85.192236,-73.4797],[-83.879991,-73.518871],[-82.665646,-73.636434],[-81.470913,-73.851977],[-80.687447,-73.4797],[-80.295791,-73.126956],[-79.296886,-73.518871],[-77.925858,-73.420892],[-76.907367,-73.636434],[-76.221879,-73.969541],[-74.890049,-73.871614],[-73.852024,-73.65602],[-72.833533,-73.401307],[-71.619215,-73.264157],[-70.209042,-73.146542],[-68.935916,-73.009393],[-67.956622,-72.79385],[-67.369061,-72.480329],[-67.134036,-72.049244],[-67.251548,-71.637745],[-67.56494,-71.245831],[-67.917477,-70.853917],[-68.230843,-70.462055],[-68.485452,-70.109311],[-68.544209,-69.717397],[-68.446282,-69.325535],[-67.976233,-68.953206],[-67.5845,-68.541707],[-67.427843,-68.149844],[-67.62367,-67.718759],[-67.741183,-67.326845],[-67.251548,-66.876175],[-66.703184,-66.58224],[-66.056815,-66.209963],[-65.371327,-65.89639],[-64.568276,-65.602506],[-64.176542,-65.171423],[-63.628152,-64.897073],[-63.001394,-64.642308],[-62.041686,-64.583552],[-61.414928,-64.270031],[-60.709855,-64.074074],[-59.887269,-63.95651],[-59.162585,-63.701745],[-58.594557,-63.388224],[-57.811143,-63.27066],[-57.223582,-63.525425],[-57.59573,-63.858532],[-58.614143,-64.152467]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-74.66253,-55.61183,-65.05,-52.5183],"geometry":{"type":"Polygon","coordinates":[[[-67.75,-53.85],[-66.45,-54.45],[-65.05,-54.7],[-65.5,-55.2],[-66.45,-55.25],[-66.95992,-54.89681],[-67.29103,-55.30124],[-68.14863,-55.61183],[-69.2321,-55.49906],[-69.95809,-55.19843],[-71.00568,-55.05383],[-72.2639,-54.49514],[-73.2852,-53.95752],[-74.66253,-52.83749],[-73.8381,-53.04743],[-72.43418,-53.7154],[-71.10773,-54.07433],[-70.59178,-53.61583],[-70.26748,-52.93123],[-69.34565,-52.5183],[-68.63411,-52.63625],[-68.63401,-52.63637],[-68.25,-53.1],[-67.75,-53.85]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[-61.2,-52.3,-57.75,-51.1],"geometry":{"type":"Polygon","coordinates":[[[-58.55,-51.1],[-57.75,-51.55],[-58.05,-51.9],[-59.4,-52.2],[-59.85,-51.85],[-60.7,-52.3],[-61.2,-51.85],[-60,-51.25],[-59.15,-51.5],[-58.55,-51.1]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[68.72,-49.775,70.56,-48.625],"geometry":{"type":"Polygon","coordinates":[[[70.28,-49.71],[68.745,-49.775],[68.72,-49.2425],[68.8675,-48.83],[68.935,-48.625],[69.58,-48.94],[70.525,-49.065],[70.56,-49.255],[70.28,-49.71]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[144.718071,-43.634597,148.359865,-40.703975],"geometry":{"type":"Polygon","coordinates":[[[145.397978,-40.792549],[146.364121,-41.137695],[146.908584,-41.000546],[147.689259,-40.808258],[148.289068,-40.875438],[148.359865,-42.062445],[148.017301,-42.407024],[147.914052,-43.211522],[147.564564,-42.937689],[146.870343,-43.634597],[146.663327,-43.580854],[146.048378,-43.549745],[145.43193,-42.693776],[145.29509,-42.03361],[144.718071,-41.162552],[144.743755,-40.703975],[145.397978,-40.792549]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[166.509144,-46.641235,174.248517,-40.493962],"geometry":{"type":"Polygon","coordinates":[[[173.020375,-40.919052],[173.247234,-41.331999],[173.958405,-40.926701],[174.247587,-41.349155],[174.248517,-41.770008],[173.876447,-42.233184],[173.22274,-42.970038],[172.711246,-43.372288],[173.080113,-43.853344],[172.308584,-43.865694],[171.452925,-44.242519],[171.185138,-44.897104],[170.616697,-45.908929],[169.831422,-46.355775],[169.332331,-46.641235],[168.411354,-46.619945],[167.763745,-46.290197],[166.676886,-46.219917],[166.509144,-45.852705],[167.046424,-45.110941],[168.303763,-44.123973],[168.949409,-43.935819],[169.667815,-43.555326],[170.52492,-43.031688],[171.12509,-42.512754],[171.569714,-41.767424],[171.948709,-41.514417],[172.097227,-40.956104],[172.79858,-40.493962],[173.020375,-40.919052]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[172.636005,-41.688308,178.517094,-34.450662],"geometry":{"type":"Polygon","coordinates":[[[174.612009,-36.156397],[175.336616,-37.209098],[175.357596,-36.526194],[175.808887,-36.798942],[175.95849,-37.555382],[176.763195,-37.881253],[177.438813,-37.961248],[178.010354,-37.579825],[178.517094,-37.695373],[178.274731,-38.582813],[177.97046,-39.166343],[177.206993,-39.145776],[176.939981,-39.449736],[177.032946,-39.879943],[176.885824,-40.065978],[176.508017,-40.604808],[176.01244,-41.289624],[175.239567,-41.688308],[175.067898,-41.425895],[174.650973,-41.281821],[175.22763,-40.459236],[174.900157,-39.908933],[173.824047,-39.508854],[173.852262,-39.146602],[174.574802,-38.797683],[174.743474,-38.027808],[174.697017,-37.381129],[174.292028,-36.711092],[174.319004,-36.534824],[173.840997,-36.121981],[173.054171,-35.237125],[172.636005,-34.529107],[173.007042,-34.450662],[173.551298,-35.006183],[174.32939,-35.265496],[174.612009,-36.156397]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[164.029606,-22.399976,167.120011,-20.105646],"geometry":{"type":"Polygon","coordinates":[[[167.120011,-22.159991],[166.740035,-22.399976],[166.189732,-22.129708],[165.474375,-21.679607],[164.829815,-21.14982],[164.167995,-20.444747],[164.029606,-20.105646],[164.459967,-20.120012],[165.020036,-20.459991],[165.460009,-20.800022],[165.77999,-21.080005],[166.599991,-21.700019],[167.120011,-22.159991]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[177.28504,-18.28799,178.71806,-17.33992],"geometry":{"type":"Polygon","coordinates":[[[178.3736,-17.33992],[178.71806,-17.62846],[178.55271,-18.15059],[177.93266,-18.28799],[177.38146,-18.16432],[177.28504,-17.72465],[177.67087,-17.38114],[178.12557,-17.50481],[178.3736,-17.33992]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[178.596839,-17.012042,180,-16.067133],"geometry":{"type":"Polygon","coordinates":[[[179.364143,-16.801354],[178.725059,-17.012042],[178.596839,-16.63915],[179.096609,-16.433984],[179.413509,-16.379054],[180,-16.067133],[180,-16.555217],[179.364143,-16.801354]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-180,-16.555217,-179.79332,-16.020882],"geometry":{"type":"Polygon","coordinates":[[[-179.917369,-16.501783],[-180,-16.555217],[-180,-16.067133],[-179.79332,-16.020882],[-179.917369,-16.501783]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[167.180008,-16.59785,167.844877,-15.891846],"geometry":{"type":"Polygon","coordinates":[[[167.844877,-16.466333],[167.515181,-16.59785],[167.180008,-16.159995],[167.216801,-15.891846],[167.844877,-16.466333]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[166.629137,-15.740021,167.270028,-14.626497],"geometry":{"type":"Polygon","coordinates":[[[167.107712,-14.93392],[167.270028,-15.740021],[167.001207,-15.614602],[166.793158,-15.668811],[166.649859,-15.392704],[166.629137,-14.626497],[167.107712,-14.93392]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[43.254187,-25.601434,50.476537,-12.040557],"geometry":{"type":"Polygon","coordinates":[[[50.056511,-13.555761],[50.217431,-14.758789],[50.476537,-15.226512],[50.377111,-15.706069],[50.200275,-16.000263],[49.860606,-15.414253],[49.672607,-15.710204],[49.863344,-16.451037],[49.774564,-16.875042],[49.498612,-17.106036],[49.435619,-17.953064],[49.041792,-19.118781],[48.548541,-20.496888],[47.930749,-22.391501],[47.547723,-23.781959],[47.095761,-24.94163],[46.282478,-25.178463],[45.409508,-25.601434],[44.833574,-25.346101],[44.03972,-24.988345],[43.763768,-24.460677],[43.697778,-23.574116],[43.345654,-22.776904],[43.254187,-22.057413],[43.433298,-21.336475],[43.893683,-21.163307],[43.89637,-20.830459],[44.374325,-20.072366],[44.464397,-19.435454],[44.232422,-18.961995],[44.042976,-18.331387],[43.963084,-17.409945],[44.312469,-16.850496],[44.446517,-16.216219],[44.944937,-16.179374],[45.502732,-15.974373],[45.872994,-15.793454],[46.312243,-15.780018],[46.882183,-15.210182],[47.70513,-14.594303],[48.005215,-14.091233],[47.869047,-13.663869],[48.293828,-13.784068],[48.84506,-13.089175],[48.863509,-12.487868],[49.194651,-12.040557],[49.543519,-12.469833],[49.808981,-12.895285],[50.056511,-13.555761]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[113.338953,-39.035757,153.569469,-10.668186],"geometry":{"type":"Polygon","coordinates":[[[143.561811,-13.763656],[143.922099,-14.548311],[144.563714,-14.171176],[144.894908,-14.594458],[145.374724,-14.984976],[145.271991,-15.428205],[145.48526,-16.285672],[145.637033,-16.784918],[145.888904,-16.906926],[146.160309,-17.761655],[146.063674,-18.280073],[146.387478,-18.958274],[147.471082,-19.480723],[148.177602,-19.955939],[148.848414,-20.39121],[148.717465,-20.633469],[149.28942,-21.260511],[149.678337,-22.342512],[150.077382,-22.122784],[150.482939,-22.556142],[150.727265,-22.402405],[150.899554,-23.462237],[151.609175,-24.076256],[152.07354,-24.457887],[152.855197,-25.267501],[153.136162,-26.071173],[153.161949,-26.641319],[153.092909,-27.2603],[153.569469,-28.110067],[153.512108,-28.995077],[153.339095,-29.458202],[153.069241,-30.35024],[153.089602,-30.923642],[152.891578,-31.640446],[152.450002,-32.550003],[151.709117,-33.041342],[151.343972,-33.816023],[151.010555,-34.31036],[150.714139,-35.17346],[150.32822,-35.671879],[150.075212,-36.420206],[149.946124,-37.109052],[149.997284,-37.425261],[149.423882,-37.772681],[148.304622,-37.809061],[147.381733,-38.219217],[146.922123,-38.606532],[146.317922,-39.035757],[145.489652,-38.593768],[144.876976,-38.417448],[145.032212,-37.896188],[144.485682,-38.085324],[143.609974,-38.809465],[142.745427,-38.538268],[142.17833,-38.380034],[141.606582,-38.308514],[140.638579,-38.019333],[139.992158,-37.402936],[139.806588,-36.643603],[139.574148,-36.138362],[139.082808,-35.732754],[138.120748,-35.612296],[138.449462,-35.127261],[138.207564,-34.384723],[137.71917,-35.076825],[136.829406,-35.260535],[137.352371,-34.707339],[137.503886,-34.130268],[137.890116,-33.640479],[137.810328,-32.900007],[136.996837,-33.752771],[136.372069,-34.094766],[135.989043,-34.890118],[135.208213,-34.47867],[135.239218,-33.947953],[134.613417,-33.222778],[134.085904,-32.848072],[134.273903,-32.617234],[132.990777,-32.011224],[132.288081,-31.982647],[131.326331,-31.495803],[129.535794,-31.590423],[128.240938,-31.948489],[127.102867,-32.282267],[126.148714,-32.215966],[125.088623,-32.728751],[124.221648,-32.959487],[124.028947,-33.483847],[123.659667,-33.890179],[122.811036,-33.914467],[122.183064,-34.003402],[121.299191,-33.821036],[120.580268,-33.930177],[119.893695,-33.976065],[119.298899,-34.509366],[119.007341,-34.464149],[118.505718,-34.746819],[118.024972,-35.064733],[117.295507,-35.025459],[116.625109,-35.025097],[115.564347,-34.386428],[115.026809,-34.196517],[115.048616,-33.623425],[115.545123,-33.487258],[115.714674,-33.259572],[115.679379,-32.900369],[115.801645,-32.205062],[115.689611,-31.612437],[115.160909,-30.601594],[114.997043,-30.030725],[115.040038,-29.461095],[114.641974,-28.810231],[114.616498,-28.516399],[114.173579,-28.118077],[114.048884,-27.334765],[113.477498,-26.543134],[113.338953,-26.116545],[113.778358,-26.549025],[113.440962,-25.621278],[113.936901,-25.911235],[114.232852,-26.298446],[114.216161,-25.786281],[113.721255,-24.998939],[113.625344,-24.683971],[113.393523,-24.384764],[113.502044,-23.80635],[113.706993,-23.560215],[113.843418,-23.059987],[113.736552,-22.475475],[114.149756,-21.755881],[114.225307,-22.517488],[114.647762,-21.82952],[115.460167,-21.495173],[115.947373,-21.068688],[116.711615,-20.701682],[117.166316,-20.623599],[117.441545,-20.746899],[118.229559,-20.374208],[118.836085,-20.263311],[118.987807,-20.044203],[119.252494,-19.952942],[119.805225,-19.976506],[120.85622,-19.683708],[121.399856,-19.239756],[121.655138,-18.705318],[122.241665,-18.197649],[122.286624,-17.798603],[122.312772,-17.254967],[123.012574,-16.4052],[123.433789,-17.268558],[123.859345,-17.069035],[123.503242,-16.596506],[123.817073,-16.111316],[124.258287,-16.327944],[124.379726,-15.56706],[124.926153,-15.0751],[125.167275,-14.680396],[125.670087,-14.51007],[125.685796,-14.230656],[126.125149,-14.347341],[126.142823,-14.095987],[126.582589,-13.952791],[127.065867,-13.817968],[127.804633,-14.276906],[128.35969,-14.86917],[128.985543,-14.875991],[129.621473,-14.969784],[129.4096,-14.42067],[129.888641,-13.618703],[130.339466,-13.357376],[130.183506,-13.10752],[130.617795,-12.536392],[131.223495,-12.183649],[131.735091,-12.302453],[132.575298,-12.114041],[132.557212,-11.603012],[131.824698,-11.273782],[132.357224,-11.128519],[133.019561,-11.376411],[133.550846,-11.786515],[134.393068,-12.042365],[134.678632,-11.941183],[135.298491,-12.248606],[135.882693,-11.962267],[136.258381,-12.049342],[136.492475,-11.857209],[136.95162,-12.351959],[136.685125,-12.887223],[136.305407,-13.29123],[135.961758,-13.324509],[136.077617,-13.724278],[135.783836,-14.223989],[135.428664,-14.715432],[135.500184,-14.997741],[136.295175,-15.550265],[137.06536,-15.870762],[137.580471,-16.215082],[138.303217,-16.807604],[138.585164,-16.806622],[139.108543,-17.062679],[139.260575,-17.371601],[140.215245,-17.710805],[140.875463,-17.369069],[141.07111,-16.832047],[141.274095,-16.38887],[141.398222,-15.840532],[141.702183,-15.044921],[141.56338,-14.561333],[141.63552,-14.270395],[141.519869,-13.698078],[141.65092,-12.944688],[141.842691,-12.741548],[141.68699,-12.407614],[141.928629,-11.877466],[142.118488,-11.328042],[142.143706,-11.042737],[142.51526,-10.668186],[142.79731,-11.157355],[142.866763,-11.784707],[143.115947,-11.90563],[143.158632,-12.325656],[143.522124,-12.834358],[143.597158,-13.400422],[143.561811,-13.763656]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[161.319797,-10.826367,162.398646,-10.204751],"geometry":{"type":"Polygon","coordinates":[[[162.119025,-10.482719],[162.398646,-10.826367],[161.700032,-10.820011],[161.319797,-10.204751],[161.917383,-10.446701],[162.119025,-10.482719]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[118.967808,-10.25865,120.775502,-9.36134],"geometry":{"type":"Polygon","coordinates":[[[120.715609,-10.239581],[120.295014,-10.25865],[118.967808,-9.557969],[119.90031,-9.36134],[120.425756,-9.665921],[120.775502,-9.969675],[120.715609,-10.239581]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[159.640003,-9.89521,160.852229,-9.24295],"geometry":{"type":"Polygon","coordinates":[[[160.852229,-9.872937],[160.462588,-9.89521],[159.849447,-9.794027],[159.640003,-9.63998],[159.702945,-9.24295],[160.362956,-9.400304],[160.688518,-9.610162],[160.852229,-9.872937]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[160.579997,-9.784312,161.679982,-8.320009],"geometry":{"type":"Polygon","coordinates":[[[161.679982,-9.599982],[161.529397,-9.784312],[160.788253,-8.917543],[160.579997,-8.320009],[160.920028,-8.320009],[161.280006,-9.120011],[161.679982,-9.599982]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[123.459989,-10.359987,127.335928,-8.273345],"geometry":{"type":"Polygon","coordinates":[[[124.43595,-10.140001],[123.579982,-10.359987],[123.459989,-10.239995],[123.550009,-9.900016],[123.980009,-9.290027],[124.968682,-8.89279],[125.086246,-8.656887],[125.947072,-8.432095],[126.644704,-8.398247],[126.957243,-8.273345],[127.335928,-8.397317],[126.967992,-8.668256],[125.925885,-9.106007],[125.08852,-9.393173],[124.43595,-10.140001]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[116.740141,-9.040895,119.126507,-8.095681],"geometry":{"type":"Polygon","coordinates":[[[117.900018,-8.095681],[118.260616,-8.362383],[118.87846,-8.280683],[119.126507,-8.705825],[117.970402,-8.906639],[117.277731,-9.040895],[116.740141,-9.032937],[117.083737,-8.457158],[117.632024,-8.449303],[117.900018,-8.095681]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[119.920929,-8.933666,122.903537,-8.094234],"geometry":{"type":"Polygon","coordinates":[[[122.903537,-8.094234],[122.756983,-8.649808],[121.254491,-8.933666],[119.924391,-8.810418],[119.920929,-8.444859],[120.715092,-8.236965],[121.341669,-8.53674],[122.007365,-8.46062],[122.903537,-8.094234]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[158.21115,-8.53829,159.917402,-7.320018],"geometry":{"type":"Polygon","coordinates":[[[159.875027,-8.33732],[159.917402,-8.53829],[159.133677,-8.114181],[158.586114,-7.754824],[158.21115,-7.421872],[158.359978,-7.320018],[158.820001,-7.560003],[159.640003,-8.020027],[159.875027,-8.33732]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[156.491358,-7.404767,157.538426,-6.599338],"geometry":{"type":"Polygon","coordinates":[[[157.538426,-7.34782],[157.33942,-7.404767],[156.90203,-7.176874],[156.491358,-6.765943],[156.542828,-6.599338],[157.14,-7.021638],[157.538426,-7.34782]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[105.365486,-8.751817,115.705527,-5.895919],"geometry":{"type":"Polygon","coordinates":[[[108.623479,-6.777674],[110.539227,-6.877358],[110.759576,-6.465186],[112.614811,-6.946036],[112.978768,-7.594213],[114.478935,-7.776528],[115.705527,-8.370807],[114.564511,-8.751817],[113.464734,-8.348947],[112.559672,-8.376181],[111.522061,-8.302129],[110.58615,-8.122605],[109.427667,-7.740664],[108.693655,-7.6416],[108.277763,-7.766657],[106.454102,-7.3549],[106.280624,-6.9249],[105.365486,-6.851416],[106.051646,-5.895919],[107.265009,-5.954985],[108.072091,-6.345762],[108.486846,-6.421985],[108.623479,-6.777674]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[134.112776,-6.895238,134.727002,-5.445042],"geometry":{"type":"Polygon","coordinates":[[[134.724624,-6.214401],[134.210134,-6.895238],[134.112776,-6.142467],[134.290336,-5.783058],[134.499625,-5.445042],[134.727002,-5.737582],[134.724624,-6.214401]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[154.514114,-6.919991,156.019965,-5.042431],"geometry":{"type":"Polygon","coordinates":[[[155.880026,-6.819997],[155.599991,-6.919991],[155.166994,-6.535931],[154.729192,-5.900828],[154.514114,-5.139118],[154.652504,-5.042431],[154.759991,-5.339984],[155.062918,-5.566792],[155.547746,-6.200655],[156.019965,-6.540014],[155.880026,-6.819997]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[148.318937,-6.317754,152.338743,-4.14879],"geometry":{"type":"Polygon","coordinates":[[[151.982796,-5.478063],[151.459107,-5.56028],[151.30139,-5.840728],[150.754447,-6.083763],[150.241197,-6.317754],[149.709963,-6.316513],[148.890065,-6.02604],[148.318937,-5.747142],[148.401826,-5.437756],[149.298412,-5.583742],[149.845562,-5.505503],[149.99625,-5.026101],[150.139756,-5.001348],[150.236908,-5.53222],[150.807467,-5.455842],[151.089672,-5.113693],[151.647881,-4.757074],[151.537862,-4.167807],[152.136792,-4.14879],[152.338743,-4.312966],[152.318693,-4.867661],[151.982796,-5.478063]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[125.989034,-3.790983,127.249215,-3.129318],"geometry":{"type":"Polygon","coordinates":[[[127.249215,-3.459065],[126.874923,-3.790983],[126.183802,-3.607376],[125.989034,-3.177273],[127.000651,-3.129318],[127.249215,-3.459065]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[127.898891,-3.858472,130.834836,-2.802154],"geometry":{"type":"Polygon","coordinates":[[[130.471344,-3.093764],[130.834836,-3.858472],[129.990547,-3.446301],[129.155249,-3.362637],[128.590684,-3.428679],[127.898891,-3.393436],[128.135879,-2.84365],[129.370998,-2.802154],[130.471344,-3.093764]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[150.66205,-4.766427,153.140038,-2.500002],"geometry":{"type":"Polygon","coordinates":[[[153.140038,-4.499983],[152.827292,-4.766427],[152.638673,-4.176127],[152.406026,-3.789743],[151.953237,-3.462062],[151.384279,-3.035422],[150.66205,-2.741486],[150.939965,-2.500002],[151.479984,-2.779985],[151.820015,-2.999972],[152.239989,-3.240009],[152.640017,-3.659983],[153.019994,-3.980015],[153.140038,-4.499983]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[130.519558,-10.652476,150.801628,-0.369538],"geometry":{"type":"Polygon","coordinates":[[[134.143368,-1.151867],[134.422627,-2.769185],[135.457603,-3.367753],[136.293314,-2.307042],[137.440738,-1.703513],[138.329727,-1.702686],[139.184921,-2.051296],[139.926684,-2.409052],[141.00021,-2.600151],[142.735247,-3.289153],[144.583971,-3.861418],[145.27318,-4.373738],[145.829786,-4.876498],[145.981922,-5.465609],[147.648073,-6.083659],[147.891108,-6.614015],[146.970905,-6.721657],[147.191874,-7.388024],[148.084636,-8.044108],[148.734105,-9.104664],[149.306835,-9.071436],[149.266631,-9.514406],[150.038728,-9.684318],[149.738798,-9.872937],[150.801628,-10.293687],[150.690575,-10.582713],[150.028393,-10.652476],[149.78231,-10.393267],[148.923138,-10.280923],[147.913018,-10.130441],[147.135443,-9.492444],[146.567881,-8.942555],[146.048481,-8.067414],[144.744168,-7.630128],[143.897088,-7.91533],[143.286376,-8.245491],[143.413913,-8.983069],[142.628431,-9.326821],[142.068259,-9.159596],[141.033852,-9.117893],[140.143415,-8.297168],[139.127767,-8.096043],[138.881477,-8.380935],[137.614474,-8.411683],[138.039099,-7.597882],[138.668621,-7.320225],[138.407914,-6.232849],[137.92784,-5.393366],[135.98925,-4.546544],[135.164598,-4.462931],[133.66288,-3.538853],[133.367705,-4.024819],[132.983956,-4.112979],[132.756941,-3.746283],[132.753789,-3.311787],[131.989804,-2.820551],[133.066845,-2.460418],[133.780031,-2.479848],[133.696212,-2.214542],[132.232373,-2.212526],[131.836222,-1.617162],[130.94284,-1.432522],[130.519558,-0.93772],[131.867538,-0.695461],[132.380116,-0.369538],[133.985548,-0.78021],[134.143368,-1.151867]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[118.767769,-5.6734,125.240501,1.643259],"geometry":{"type":"Polygon","coordinates":[[[125.240501,1.419836],[124.437035,0.427881],[123.685505,0.235593],[122.723083,0.431137],[121.056725,0.381217],[120.183083,0.237247],[120.04087,-0.519658],[120.935905,-1.408906],[121.475821,-0.955962],[123.340565,-0.615673],[123.258399,-1.076213],[122.822715,-0.930951],[122.38853,-1.516858],[121.508274,-1.904483],[122.454572,-3.186058],[122.271896,-3.5295],[123.170963,-4.683693],[123.162333,-5.340604],[122.628515,-5.634591],[122.236394,-5.282933],[122.719569,-4.464172],[121.738234,-4.851331],[121.489463,-4.574553],[121.619171,-4.188478],[120.898182,-3.602105],[120.972389,-2.627643],[120.305453,-2.931604],[120.390047,-4.097579],[120.430717,-5.528241],[119.796543,-5.6734],[119.366906,-5.379878],[119.653606,-4.459417],[119.498835,-3.494412],[119.078344,-3.487022],[118.767769,-2.801999],[119.180974,-2.147104],[119.323394,-1.353147],[119.825999,0.154254],[120.035702,0.566477],[120.885779,1.309223],[121.666817,1.013944],[122.927567,0.875192],[124.077522,0.917102],[125.065989,1.643259],[125.240501,1.419836]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[127.39949,-0.899996,128.688249,2.174596],"geometry":{"type":"Polygon","coordinates":[[[128.688249,1.132386],[128.635952,0.258486],[128.12017,0.356413],[127.968034,-0.252077],[128.379999,-0.780004],[128.100016,-0.899996],[127.696475,-0.266598],[127.39949,1.011722],[127.600512,1.810691],[127.932378,2.174596],[128.004156,1.628531],[128.594559,1.540811],[128.688249,1.132386]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[95.293026,-5.873285,106.108593,5.479821],"geometry":{"type":"Polygon","coordinates":[[[105.817655,-5.852356],[104.710384,-5.873285],[103.868213,-5.037315],[102.584261,-4.220259],[102.156173,-3.614146],[101.399113,-2.799777],[100.902503,-2.050262],[100.141981,-0.650348],[99.26374,0.183142],[98.970011,1.042882],[98.601351,1.823507],[97.699598,2.453184],[97.176942,3.308791],[96.424017,3.86886],[95.380876,4.970782],[95.293026,5.479821],[95.936863,5.439513],[97.484882,5.246321],[98.369169,4.26837],[99.142559,3.59035],[99.693998,3.174329],[100.641434,2.099381],[101.658012,2.083697],[102.498271,1.3987],[103.07684,0.561361],[103.838396,0.104542],[103.437645,-0.711946],[104.010789,-1.059212],[104.369991,-1.084843],[104.53949,-1.782372],[104.887893,-2.340425],[105.622111,-2.428844],[106.108593,-3.061777],[105.857446,-4.305525],[105.817655,-5.852356]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[108.952658,-4.106984,119.181904,6.928053],"geometry":{"type":"Polygon","coordinates":[[[117.875627,1.827641],[118.996747,0.902219],[117.811858,0.784242],[117.478339,0.102475],[117.521644,-0.803723],[116.560048,-1.487661],[116.533797,-2.483517],[116.148084,-4.012726],[116.000858,-3.657037],[114.864803,-4.106984],[114.468652,-3.495704],[113.755672,-3.43917],[113.256994,-3.118776],[112.068126,-3.478392],[111.703291,-2.994442],[111.04824,-3.049426],[110.223846,-2.934032],[110.070936,-1.592874],[109.571948,-1.314907],[109.091874,-0.459507],[108.952658,0.415375],[109.069136,1.341934],[109.66326,2.006467],[110.396135,1.663775],[111.168853,1.850637],[111.370081,2.697303],[111.796928,2.885897],[112.995615,3.102395],[113.712935,3.893509],[114.204017,4.525874],[114.599961,4.900011],[115.45071,5.44773],[116.220741,6.143191],[116.725103,6.924771],[117.129626,6.928053],[117.643393,6.422166],[117.689075,5.98749],[118.347691,5.708696],[119.181904,5.407836],[119.110694,5.016128],[118.439727,4.966519],[118.618321,4.478202],[117.882035,4.137551],[117.313232,3.234428],[118.04833,2.28769],[117.875627,1.827641]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[121.919928,5.581003,126.537424,9.760335],"geometry":{"type":"Polygon","coordinates":[[[126.376814,8.414706],[126.478513,7.750354],[126.537424,7.189381],[126.196773,6.274294],[125.831421,7.293715],[125.363852,6.786485],[125.683161,6.049657],[125.396512,5.581003],[124.219788,6.161355],[123.93872,6.885136],[124.243662,7.36061],[123.610212,7.833527],[123.296071,7.418876],[122.825506,7.457375],[122.085499,6.899424],[121.919928,7.192119],[122.312359,8.034962],[122.942398,8.316237],[123.487688,8.69301],[123.841154,8.240324],[124.60147,8.514158],[124.764612,8.960409],[125.471391,8.986997],[125.412118,9.760335],[126.222714,9.286074],[126.306637,8.782487],[126.376814,8.414706]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[79.695167,5.96837,81.787959,9.824078],"geometry":{"type":"Polygon","coordinates":[[[81.21802,6.197141],[80.348357,5.96837],[79.872469,6.763463],[79.695167,8.200843],[80.147801,9.824078],[80.838818,9.268427],[81.304319,8.564206],[81.787959,7.523055],[81.637322,6.481775],[81.21802,6.197141]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-61.95,10,-60.895,10.89],"geometry":{"type":"Polygon","coordinates":[[[-60.935,10.11],[-61.77,10],[-61.95,10.09],[-61.66,10.365],[-61.68,10.76],[-61.105,10.89],[-60.895,10.855],[-60.935,10.11]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[122.380055,9.022189,124.077936,11.232726],"geometry":{"type":"Polygon","coordinates":[[[123.982438,10.278779],[123.623183,9.950091],[123.309921,9.318269],[122.995883,9.022189],[122.380055,9.713361],[122.586089,9.981045],[122.837081,10.261157],[122.947411,10.881868],[123.49885,10.940624],[123.337774,10.267384],[124.077936,11.232726],[123.982438,10.278779]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[117.174275,8.3675,119.689677,11.369668],"geometry":{"type":"Polygon","coordinates":[[[118.504581,9.316383],[117.174275,8.3675],[117.664477,9.066889],[118.386914,9.6845],[118.987342,10.376292],[119.511496,11.369668],[119.689677,10.554291],[119.029458,10.003653],[118.504581,9.316383]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[121.883548,10.441017,123.120217,11.891755],"geometry":{"type":"Polygon","coordinates":[[[121.883548,11.891755],[122.483821,11.582187],[123.120217,11.58366],[123.100838,11.165934],[122.637714,10.741308],[122.00261,10.441017],[121.967367,10.905691],[122.03837,11.415841],[121.883548,11.891755]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[124.266762,10.134679,125.783465,12.557761],"geometry":{"type":"Polygon","coordinates":[[[125.502552,12.162695],[125.783465,11.046122],[125.011884,11.311455],[125.032761,10.975816],[125.277449,10.358722],[124.801819,10.134679],[124.760168,10.837995],[124.459101,10.88993],[124.302522,11.495371],[124.891013,11.415583],[124.87799,11.79419],[124.266762,12.557761],[125.227116,12.535721],[125.502552,12.162695]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[120.323436,12.20556,121.527394,13.466413],"geometry":{"type":"Polygon","coordinates":[[[121.527394,13.06959],[121.26219,12.20556],[120.833896,12.704496],[120.323436,13.466413],[121.180128,13.429697],[121.527394,13.06959]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[119.883773,12.536677,124.181289,18.505227],"geometry":{"type":"Polygon","coordinates":[[[121.321308,18.504065],[121.937601,18.218552],[122.246006,18.47895],[122.336957,18.224883],[122.174279,17.810283],[122.515654,17.093505],[122.252311,16.262444],[121.662786,15.931018],[121.50507,15.124814],[121.728829,14.328376],[122.258925,14.218202],[122.701276,14.336541],[123.950295,13.782131],[123.855107,13.237771],[124.181289,12.997527],[124.077419,12.536677],[123.298035,13.027526],[122.928652,13.55292],[122.671355,13.185836],[122.03465,13.784482],[121.126385,13.636687],[120.628637,13.857656],[120.679384,14.271016],[120.991819,14.525393],[120.693336,14.756671],[120.564145,14.396279],[120.070429,14.970869],[119.920929,15.406347],[119.883773,16.363704],[120.286488,16.034629],[120.390047,17.599081],[120.715867,18.505227],[121.321308,18.504065]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-67.242428,17.946553,-65.591004,18.520601],"geometry":{"type":"Polygon","coordinates":[[[-65.591004,18.228035],[-65.847164,17.975906],[-66.599934,17.981823],[-67.184162,17.946553],[-67.242428,18.37446],[-67.100679,18.520601],[-66.282434,18.514762],[-65.771303,18.426679],[-65.591004,18.228035]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-78.337719,17.701116,-76.199659,18.524218],"geometry":{"type":"Polygon","coordinates":[[[-76.902561,17.868238],[-77.206341,17.701116],[-77.766023,17.861597],[-78.337719,18.225968],[-78.217727,18.454533],[-77.797365,18.524218],[-77.569601,18.490525],[-76.896619,18.400867],[-76.365359,18.160701],[-76.199659,17.886867],[-76.902561,17.868238]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-74.458034,17.598564,-68.317943,19.915684],"geometry":{"type":"Polygon","coordinates":[[[-72.579673,19.871501],[-71.712361,19.714456],[-71.587304,19.884911],[-70.806706,19.880286],[-70.214365,19.622885],[-69.950815,19.648],[-69.76925,19.293267],[-69.222126,19.313214],[-69.254346,19.015196],[-68.809412,18.979074],[-68.317943,18.612198],[-68.689316,18.205142],[-69.164946,18.422648],[-69.623988,18.380713],[-69.952934,18.428307],[-70.133233,18.245915],[-70.517137,18.184291],[-70.669298,18.426886],[-70.99995,18.283329],[-71.40021,17.598564],[-71.657662,17.757573],[-71.708305,18.044997],[-72.372476,18.214961],[-72.844411,18.145611],[-73.454555,18.217906],[-73.922433,18.030993],[-74.458034,18.34255],[-74.369925,18.664908],[-73.449542,18.526053],[-72.694937,18.445799],[-72.334882,18.668422],[-72.79165,19.101625],[-72.784105,19.483591],[-73.415022,19.639551],[-73.189791,19.915684],[-72.579673,19.871501]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[108.626217,18.197701,111.010051,20.101254],"geometry":{"type":"Polygon","coordinates":[[[110.339188,18.678395],[109.47521,18.197701],[108.655208,18.507682],[108.626217,19.367888],[109.119056,19.821039],[110.211599,20.101254],[110.786551,20.077534],[111.010051,19.69593],[110.570647,19.255879],[110.339188,18.678395]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[-156.07347,18.91619,-154.80741,20.26721],"geometry":{"type":"Polygon","coordinates":[[[-155.54211,19.08348],[-155.68817,18.91619],[-155.93665,19.05939],[-155.90806,19.33888],[-156.07347,19.70294],[-156.02368,19.81422],[-155.85008,19.97729],[-155.91907,20.17395],[-155.86108,20.26721],[-155.78505,20.2487],[-155.40214,20.07975],[-155.22452,19.99302],[-155.06226,19.8591],[-154.80741,19.50871],[-154.83147,19.45328],[-155.22217,19.23972],[-155.54211,19.08348]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-156.71055,20.57241,-155.99566,21.01249],"geometry":{"type":"Polygon","coordinates":[[[-156.07926,20.64397],[-156.41445,20.57241],[-156.58673,20.783],[-156.70167,20.8643],[-156.71055,20.92676],[-156.61258,21.01249],[-156.25711,20.91745],[-155.99566,20.76404],[-156.07926,20.64397]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-157.32521,21.06873,-156.75824,21.21958],"geometry":{"type":"Polygon","coordinates":[[[-156.75824,21.17684],[-156.78933,21.06873],[-157.32521,21.09777],[-157.25027,21.21958],[-156.75824,21.17684]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-158.29265,21.26442,-157.65283,21.71696],"geometry":{"type":"Polygon","coordinates":[[[-157.65283,21.32217],[-157.70703,21.26442],[-157.7786,21.27729],[-158.12667,21.31244],[-158.2538,21.53919],[-158.29265,21.57912],[-158.0252,21.71696],[-157.94161,21.65272],[-157.65283,21.32217]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-159.80051,21.88299,-159.34512,22.23618],"geometry":{"type":"Polygon","coordinates":[[[-159.34512,21.982],[-159.46372,21.88299],[-159.80051,22.06533],[-159.74877,22.1382],[-159.5962,22.23618],[-159.36569,22.21494],[-159.34512,21.982]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-84.974911,19.855481,-74.178025,23.188611],"geometry":{"type":"Polygon","coordinates":[[[-79.679524,22.765303],[-79.281486,22.399202],[-78.347434,22.512166],[-77.993296,22.277194],[-77.146422,21.657851],[-76.523825,21.20682],[-76.19462,21.220565],[-75.598222,21.016624],[-75.67106,20.735091],[-74.933896,20.693905],[-74.178025,20.284628],[-74.296648,20.050379],[-74.961595,19.923435],[-75.63468,19.873774],[-76.323656,19.952891],[-77.755481,19.855481],[-77.085108,20.413354],[-77.492655,20.673105],[-78.137292,20.739949],[-78.482827,21.028613],[-78.719867,21.598114],[-79.285,21.559175],[-80.217475,21.827324],[-80.517535,22.037079],[-81.820943,22.192057],[-82.169992,22.387109],[-81.795002,22.636965],[-82.775898,22.68815],[-83.494459,22.168518],[-83.9088,22.154565],[-84.052151,21.910575],[-84.54703,21.801228],[-84.974911,21.896028],[-84.447062,22.20495],[-84.230357,22.565755],[-83.77824,22.788118],[-83.267548,22.983042],[-82.510436,23.078747],[-82.268151,23.188611],[-81.404457,23.117271],[-80.618769,23.10598],[-79.679524,22.765303]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-78.40848,23.71,-77.53466,25.2103],"geometry":{"type":"Polygon","coordinates":[[[-77.53466,23.75975],[-77.78,23.71],[-78.03405,24.28615],[-78.40848,24.57564],[-78.19087,25.2103],[-77.89,25.17],[-77.54,24.34],[-77.53466,23.75975]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[120.106189,21.970571,121.951244,25.295459],"geometry":{"type":"Polygon","coordinates":[[[121.175632,22.790857],[120.74708,21.970571],[120.220083,22.814861],[120.106189,23.556263],[120.69468,24.538451],[121.495044,25.295459],[121.951244,24.997596],[121.777818,24.394274],[121.175632,22.790857]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-78.98,26.42,-77.82,26.87],"geometry":{"type":"Polygon","coordinates":[[[-77.82,26.58],[-78.91,26.42],[-78.98,26.79],[-78.51,26.87],[-77.85,26.84],[-77.82,26.58]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-77.79,25.87918,-77,27.04],"geometry":{"type":"Polygon","coordinates":[[[-77,26.59],[-77.17255,25.87918],[-77.35641,26.00735],[-77.34,26.53],[-77.78802,26.92516],[-77.79,27.04],[-77,26.59]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[132.363115,32.704567,134.766379,34.364931],"geometry":{"type":"Polygon","coordinates":[[[134.638428,34.149234],[134.766379,33.806335],[134.203416,33.201178],[133.79295,33.521985],[133.280268,33.28957],[133.014858,32.704567],[132.363115,32.989382],[132.371176,33.463642],[132.924373,34.060299],[133.492968,33.944621],[133.904106,34.364931],[134.638428,34.149234]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[32.256667,34.571869,34.576474,35.671596],"geometry":{"type":"Polygon","coordinates":[[[34.576474,35.671596],[33.900804,35.245756],[33.973617,35.058506],[34.004881,34.978098],[32.979827,34.571869],[32.490296,34.701655],[32.256667,35.103232],[32.73178,35.140026],[32.802474,35.145504],[32.946961,35.386703],[33.667227,35.373216],[34.576474,35.671596]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[23.514978,34.919988,26.290003,35.705004],"geometry":{"type":"Polygon","coordinates":[[[23.69998,35.705004],[24.246665,35.368022],[25.025015,35.424996],[25.769208,35.354018],[25.745023,35.179998],[26.290003,35.29999],[26.164998,35.004995],[24.724982,34.919988],[24.735007,35.084991],[23.514978,35.279992],[23.69998,35.705004]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[12.431004,36.619987,15.520376,38.231155],"geometry":{"type":"Polygon","coordinates":[[[15.520376,38.231155],[15.160243,37.444046],[15.309898,37.134219],[15.099988,36.619987],[14.335229,36.996631],[13.826733,37.104531],[12.431004,37.61295],[12.570944,38.126381],[13.741156,38.034966],[14.761249,38.143874],[15.520376,38.231155]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[8.159998,38.906618,9.809975,41.209991],"geometry":{"type":"Polygon","coordinates":[[[9.210012,41.209991],[9.809975,40.500009],[9.669519,39.177376],[9.214818,39.240473],[8.806936,38.906618],[8.428302,39.171847],[8.388253,40.378311],[8.159998,40.950007],[8.709991,40.899984],[9.210012,41.209991]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[129.408463,31.029579,141.914263,41.37856],"geometry":{"type":"Polygon","coordinates":[[[140.976388,37.142074],[140.59977,36.343983],[140.774074,35.842877],[140.253279,35.138114],[138.975528,34.6676],[137.217599,34.606286],[135.792983,33.464805],[135.120983,33.849071],[135.079435,34.596545],[133.340316,34.375938],[132.156771,33.904933],[130.986145,33.885761],[132.000036,33.149992],[131.33279,31.450355],[130.686318,31.029579],[130.20242,31.418238],[130.447676,32.319475],[129.814692,32.61031],[129.408463,33.296056],[130.353935,33.604151],[130.878451,34.232743],[131.884229,34.749714],[132.617673,35.433393],[134.608301,35.731618],[135.677538,35.527134],[136.723831,37.304984],[137.390612,36.827391],[138.857602,37.827485],[139.426405,38.215962],[140.05479,39.438807],[139.883379,40.563312],[140.305783,41.195005],[141.368973,41.37856],[141.914263,39.991616],[141.884601,39.180865],[140.959489,38.174001],[140.976388,37.142074]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[8.544213,41.380007,9.560016,43.009985],"geometry":{"type":"Polygon","coordinates":[[[9.560016,42.152492],[9.229752,41.380007],[8.775723,41.583612],[8.544213,42.256517],[8.746009,42.628122],[9.390001,43.009985],[9.560016,42.152492]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[139.817544,41.569556,145.543137,45.551483],"geometry":{"type":"Polygon","coordinates":[[[143.910162,44.1741],[144.613427,43.960883],[145.320825,44.384733],[145.543137,43.262088],[144.059662,42.988358],[143.18385,41.995215],[141.611491,42.678791],[141.067286,41.584594],[139.955106,41.569556],[139.817544,42.563759],[140.312087,43.333273],[141.380549,43.388825],[141.671952,44.772125],[141.967645,45.551483],[143.14287,44.510358],[143.910162,44.1741]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-64.39261,45.96818,-62.01208,47.03601],"geometry":{"type":"Polygon","coordinates":[[[-63.6645,46.55001],[-62.9393,46.41587],[-62.01208,46.44314],[-62.50391,46.03339],[-62.87433,45.96818],[-64.1428,46.39265],[-64.39261,46.72747],[-64.01486,47.03601],[-63.6645,46.55001]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-64.51912,49.08717,-61.806305,49.95718],"geometry":{"type":"Polygon","coordinates":[[[-61.806305,49.10506],[-62.29318,49.08717],[-63.58926,49.40069],[-64.51912,49.87304],[-64.17322,49.95718],[-62.85829,49.70641],[-61.835585,49.28855],[-61.806305,49.10506]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-128.444584,48.370846,-123.510002,50.770648],"geometry":{"type":"Polygon","coordinates":[[[-123.510002,48.510011],[-124.012891,48.370846],[-125.655013,48.825005],[-125.954994,49.179996],[-126.850004,49.53],[-127.029993,49.814996],[-128.059336,49.994959],[-128.444584,50.539138],[-128.358414,50.770648],[-127.308581,50.552574],[-126.695001,50.400903],[-125.755007,50.295018],[-125.415002,49.950001],[-124.920768,49.475275],[-123.922509,49.062484],[-123.510002,48.510011]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-59.419494,46.618292,-52.648099,51.632094],"geometry":{"type":"Polygon","coordinates":[[[-56.134036,50.68701],[-56.795882,49.812309],[-56.143105,50.150117],[-55.471492,49.935815],[-55.822401,49.587129],[-54.935143,49.313011],[-54.473775,49.556691],[-53.476549,49.249139],[-53.786014,48.516781],[-53.086134,48.687804],[-52.958648,48.157164],[-52.648099,47.535548],[-53.069158,46.655499],[-53.521456,46.618292],[-54.178936,46.807066],[-53.961869,47.625207],[-54.240482,47.752279],[-55.400773,46.884994],[-55.997481,46.91972],[-55.291219,47.389562],[-56.250799,47.632545],[-57.325229,47.572807],[-59.266015,47.603348],[-59.419494,47.899454],[-58.796586,48.251525],[-59.231625,48.523188],[-58.391805,49.125581],[-57.35869,50.718274],[-56.73865,51.287438],[-55.870977,51.632094],[-55.406974,51.588273],[-55.600218,51.317075],[-56.134036,50.68701]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-133.239664,52.180433,-131.179043,54.169975],"geometry":{"type":"Polygon","coordinates":[[[-132.710008,54.040009],[-132.710009,54.040009],[-132.710008,54.040009],[-132.710008,54.040009],[-131.74999,54.120004],[-132.04948,52.984621],[-131.179043,52.180433],[-131.57783,52.182371],[-132.180428,52.639707],[-132.549992,53.100015],[-133.054611,53.411469],[-133.239664,53.85108],[-133.180004,54.169975],[-132.710008,54.040009]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[141.594076,45.966755,144.654148,54.365881],"geometry":{"type":"Polygon","coordinates":[[[143.648007,50.7476],[144.654148,48.976391],[143.173928,49.306551],[142.558668,47.861575],[143.533492,46.836728],[143.505277,46.137908],[142.747701,46.740765],[142.09203,45.966755],[141.906925,46.805929],[142.018443,47.780133],[141.904445,48.859189],[142.1358,49.615163],[142.179983,50.952342],[141.594076,51.935435],[141.682546,53.301966],[142.606934,53.762145],[142.209749,54.225476],[142.654786,54.365881],[142.914616,53.704578],[143.260848,52.74076],[143.235268,51.75666],[143.648007,50.7476]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-9.977086,51.669301,-5.661949,55.17286],"geometry":{"type":"Polygon","coordinates":[[[-6.788857,52.260118],[-8.561617,51.669301],[-9.977086,51.820455],[-9.166283,52.864629],[-9.688525,53.881363],[-8.327987,54.664519],[-7.572168,55.131622],[-6.733847,55.17286],[-5.661949,54.554603],[-6.197885,53.867565],[-6.032985,53.153164],[-6.788857,52.260118]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[10.903914,54.800015,12.690006,56.111407],"geometry":{"type":"Polygon","coordinates":[[[12.690006,55.609991],[12.089991,54.800015],[11.043543,55.364864],[10.903914,55.779955],[12.370904,56.111407],[12.690006,55.609991]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-154.670993,56.734677,-152.141147,57.968968],"geometry":{"type":"Polygon","coordinates":[[[-153.006314,57.115842],[-154.00509,56.734677],[-154.516403,56.992749],[-154.670993,57.461196],[-153.76278,57.816575],[-153.228729,57.968968],[-152.564791,57.901427],[-152.141147,57.591059],[-153.006314,57.115842]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-6.149981,49.96,1.681531,58.635],"geometry":{"type":"Polygon","coordinates":[[[-3.005005,58.635],[-4.073828,57.553025],[-3.055002,57.690019],[-1.959281,57.6848],[-2.219988,56.870017],[-3.119003,55.973793],[-2.085009,55.909998],[-1.114991,54.624986],[-0.430485,54.464376],[0.184981,53.325014],[0.469977,52.929999],[1.681531,52.73952],[1.559988,52.099998],[1.050562,51.806761],[1.449865,51.289428],[0.550334,50.765739],[-0.787517,50.774989],[-2.489998,50.500019],[-2.956274,50.69688],[-3.617448,50.228356],[-4.542508,50.341837],[-5.245023,49.96],[-5.776567,50.159678],[-4.30999,51.210001],[-3.414851,51.426009],[-4.984367,51.593466],[-5.267296,51.9914],[-4.222347,52.301356],[-4.770013,52.840005],[-4.579999,53.495004],[-3.09208,53.404441],[-2.945009,53.985],[-3.630005,54.615013],[-4.844169,54.790971],[-5.082527,55.061601],[-4.719112,55.508473],[-5.047981,55.783986],[-5.586398,55.311146],[-5.644999,56.275015],[-6.149981,56.78501],[-5.786825,57.818848],[-5.009999,58.630013],[-4.211495,58.550845],[-3.005005,58.635]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-167.455277,59.754441,-165.579164,60.38417],"geometry":{"type":"Polygon","coordinates":[[[-165.579164,59.909987],[-166.19277,59.754441],[-166.848337,59.941406],[-167.455277,60.213069],[-166.467792,60.38417],[-165.67443,60.293607],[-165.579164,59.909987]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-80.36215,61.63308,-79.26582,62.3856],"geometry":{"type":"Polygon","coordinates":[[[-79.26582,62.158675],[-79.65752,61.63308],[-80.09956,61.7181],[-80.36215,62.01649],[-80.315395,62.085565],[-79.92939,62.3856],[-79.52002,62.36371],[-79.26582,62.158675]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-83.99367,62.15922,-81.87699,62.91409],"geometry":{"type":"Polygon","coordinates":[[[-81.89825,62.7108],[-83.06857,62.15922],[-83.77462,62.18231],[-83.99367,62.4528],[-83.25048,62.91409],[-81.87699,62.90458],[-81.89825,62.7108]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-171.791111,62.976931,-168.689439,63.782515],"geometry":{"type":"Polygon","coordinates":[[[-171.731657,63.782515],[-171.114434,63.592191],[-170.491112,63.694975],[-169.682505,63.431116],[-168.689439,63.297506],[-168.771941,63.188598],[-169.52944,62.976931],[-170.290556,63.194438],[-170.671386,63.375822],[-171.553063,63.317789],[-171.791111,63.405846],[-171.731657,63.782515]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":0.5},"bbox":[-87.221983,63.052379,-80.103451,65.738778],"geometry":{"type":"Polygon","coordinates":[[[-85.161308,65.657285],[-84.975764,65.217518],[-84.464012,65.371772],[-83.882626,65.109618],[-82.787577,64.766693],[-81.642014,64.455136],[-81.55344,63.979609],[-80.817361,64.057486],[-80.103451,63.725981],[-80.99102,63.411246],[-82.547178,63.651722],[-83.108798,64.101876],[-84.100417,63.569712],[-85.523405,63.052379],[-85.866769,63.637253],[-87.221983,63.541238],[-86.35276,64.035833],[-86.224886,64.822917],[-85.883848,65.738778],[-85.161308,65.657285]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-24.326184,63.496383,-13.609732,66.526792],"geometry":{"type":"Polygon","coordinates":[[[-14.508695,66.455892],[-14.739637,65.808748],[-13.609732,65.126671],[-14.909834,64.364082],[-17.794438,63.678749],[-18.656246,63.496383],[-19.972755,63.643635],[-22.762972,63.960179],[-21.778484,64.402116],[-23.955044,64.89113],[-22.184403,65.084968],[-22.227423,65.378594],[-24.326184,65.611189],[-23.650515,66.262519],[-22.134922,66.410469],[-20.576284,65.732112],[-19.056842,66.276601],[-17.798624,65.993853],[-16.167819,66.526792],[-14.508695,66.455892]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-77.2364,67.09873,-75.10333,68.28721],"geometry":{"type":"Polygon","coordinates":[[[-75.86588,67.14886],[-76.98687,67.09873],[-77.2364,67.58809],[-76.81166,68.14856],[-75.89521,68.28721],[-75.1145,68.01036],[-75.10333,67.58202],[-75.21597,67.44425],[-75.86588,67.14886]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-180,64.25269,-169.89958,68.963636],"geometry":{"type":"Polygon","coordinates":[[[-175.01425,66.58435],[-174.33983,66.33556],[-174.57182,67.06219],[-171.85731,66.91308],[-169.89958,65.97724],[-170.89107,65.54139],[-172.53025,65.43791],[-172.555,64.46079],[-172.95533,64.25269],[-173.89184,64.2826],[-174.65392,64.63125],[-175.98353,64.92288],[-176.20716,65.35667],[-177.22266,65.52024],[-178.35993,65.39052],[-178.90332,65.74044],[-178.68611,66.11211],[-179.88377,65.87456],[-179.43268,65.40411],[-180,64.979709],[-180,68.963636],[-177.55,68.2],[-174.92825,67.20589],[-175.01425,66.58435]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-99.797401,68.75704,-95.647681,70.14354],"geometry":{"type":"Polygon","coordinates":[[[-95.647681,69.10769],[-96.269521,68.75704],[-97.617401,69.06003],[-98.431801,68.9507],[-99.797401,69.40003],[-98.917401,69.71003],[-98.218261,70.14354],[-97.157401,69.86003],[-96.557401,69.68003],[-96.257401,69.49003],[-95.647681,69.10769]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[178.7253,70.78114,180,71.515714],"geometry":{"type":"Polygon","coordinates":[[[180,70.832199],[178.903425,70.78114],[178.7253,71.0988],[180,71.515714],[180,70.832199]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-180,70.832199,-177.577945,71.55762],"geometry":{"type":"Polygon","coordinates":[[[-178.69378,70.89302],[-180,70.832199],[-180,71.515714],[-179.871875,71.55762],[-179.02433,71.55553],[-177.577945,71.26948],[-177.663575,71.13277],[-178.69378,70.89302]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-168.110474,-53.856384,-34.72998,71.920471],"geometry":{"type":"Polygon","coordinates":[[[-90.547119,69.497681],[-90.551514,68.475098],[-89.215088,69.258728],[-88.019592,68.615112],[-88.317505,67.873474],[-87.350098,67.19873],[-86.306091,67.921509],[-85.576599,68.784485],[-85.521912,69.88208],[-84.100769,69.805481],[-82.622498,69.658325],[-81.280396,69.162109],[-81.220215,68.66571],[-81.964294,68.132507],[-81.259277,67.59729],[-81.386475,67.110901],[-83.344482,66.411682],[-84.735413,66.257324],[-85.769409,66.558289],[-86.067627,66.056274],[-87.031372,65.213074],[-87.323181,64.775696],[-88.48291,64.099121],[-89.914429,64.032715],[-90.703979,63.610291],[-90.77002,62.960327],[-91.933411,62.835083],[-93.156982,62.024719],[-94.241516,60.898682],[-94.629272,60.110291],[-94.684509,58.948914],[-93.215027,58.782104],[-92.764587,57.845703],[-92.296997,57.087097],[-90.897705,57.284729],[-89.03949,56.851685],[-88.039795,56.47168],[-87.324219,55.999084],[-86.071228,55.723877],[-85.01178,55.302673],[-83.360474,55.244873],[-82.272827,55.148315],[-82.436218,54.282288],[-82.125,53.2771],[-81.400696,52.157898],[-79.912903,51.208496],[-79.143005,51.533875],[-78.601929,52.562073],[-79.124207,54.141479],[-79.82959,54.667725],[-78.228699,55.136475],[-77.095581,55.837524],[-76.541382,56.534302],[-76.623108,57.202698],[-77.302185,58.052124],[-78.516907,58.804688],[-77.33667,59.852722],[-77.772705,60.757874],[-78.106812,62.319702],[-77.410583,62.550476],[-75.696228,62.278503],[-74.668213,62.181091],[-73.839905,62.443909],[-72.908508,62.105103],[-71.677002,61.52533],[-71.373718,61.137085],[-69.590393,61.061523],[-69.6203,60.221313],[-69.287903,58.957275],[-68.374512,58.801086],[-67.64978,58.212097],[-66.201782,58.767273],[-65.245178,59.870728],[-64.583496,60.335693],[-63.804687,59.442688],[-62.50238,58.167114],[-61.396484,56.967529],[-61.798584,56.339478],[-60.468506,55.775513],[-59.56958,55.204102],[-57.975098,54.945496],[-57.333191,54.626526],[-56.93689,53.780273],[-56.158081,53.647522],[-55.756287,53.270508],[-55.683289,52.146729],[-56.40918,51.770691],[-57.126892,51.419678],[-58.77478,51.06427],[-60.033081,50.24292],[-61.723572,50.080505],[-63.862488,50.291077],[-65.363281,50.298279],[-66.398987,50.228882],[-67.236328,49.511475],[-68.511108,49.068481],[-69.953613,47.744873],[-71.104492,46.821716],[-70.255188,46.986084],[-68.650024,48.30011],[-66.552429,49.133118],[-65.056213,49.23291],[-64.171021,48.742493],[-65.115479,48.070923],[-64.798523,46.993103],[-64.472107,46.238525],[-63.173279,45.739075],[-61.520691,45.883911],[-60.518127,47.007874],[-60.448608,46.282715],[-59.802795,45.920471],[-61.039795,45.26532],[-63.2547,44.670288],[-64.246582,44.265503],[-65.364075,43.545288],[-66.123413,43.618713],[-66.161682,44.465088],[-64.425476,45.292114],[-66.026001,45.259277],[-67.13739,45.137512],[-66.9646,44.809692],[-68.032471,44.325317],[-69.059998,43.980103],[-70.116089,43.684082],[-70.690002,43.03009],[-70.81488,42.865295],[-70.825012,42.335083],[-70.494995,41.805115],[-70.080017,41.78009],[-70.184998,42.145081],[-69.884888,41.922913],[-69.965027,41.637085],[-70.640015,41.475098],[-71.1203,41.494507],[-71.859985,41.320129],[-72.294983,41.270081],[-72.876404,41.220703],[-73.710022,40.931091],[-72.241211,41.119507],[-71.945007,40.930115],[-73.34491,40.630127],[-73.981995,40.628113],[-73.952271,40.750671],[-74.256714,40.473511],[-73.962402,40.427673],[-74.178406,39.70929],[-74.906006,38.939514],[-74.980408,39.196472],[-75.200012,39.248474],[-75.528076,39.498474],[-75.320007,38.960083],[-75.083496,38.781311],[-75.056702,38.404114],[-75.37738,38.015503],[-75.940186,37.216919],[-76.031189,37.256714],[-75.721985,37.937073],[-76.232788,38.319275],[-76.349976,39.150085],[-76.542725,38.717712],[-76.329285,38.083313],[-76.960022,38.23291],[-76.301575,37.918091],[-76.258728,36.966492],[-75.971802,36.897278],[-75.867981,36.551331],[-75.727478,35.55072],[-76.363098,34.808472],[-77.397583,34.512085],[-78.054871,33.925476],[-78.554321,33.861328],[-79.060608,33.49408],[-79.203491,33.158508],[-80.30127,32.509277],[-80.86499,32.033325],[-81.336304,31.440491],[-81.490417,30.730103],[-81.313721,30.035522],[-80.97998,29.180115],[-80.535583,28.472107],[-80.530029,28.0401],[-80.056519,26.880127],[-80.088013,26.205688],[-80.13147,25.816895],[-80.380981,25.206299],[-80.679993,25.080078],[-81.172119,25.201294],[-81.330017,25.640076],[-81.710022,25.870117],[-82.23999,26.730103],[-82.705078,27.495117],[-82.855286,27.886292],[-82.650024,28.55011],[-82.929993,29.100098],[-83.709595,29.936707],[-84.099976,30.090088],[-85.108826,29.636292],[-85.287781,29.686096],[-85.77301,30.15271],[-86.400024,30.400085],[-87.530273,30.274475],[-88.417786,30.384888],[-89.180481,30.316101],[-89.604919,30.176331],[-89.413696,29.894287],[-89.429993,29.488708],[-89.21759,29.291077],[-89.408203,29.159729],[-89.779297,29.307129],[-90.154602,29.117493],[-90.880188,29.148682],[-91.626709,29.677124],[-92.499084,29.552307],[-93.226379,29.783875],[-93.848389,29.713684],[-94.690002,29.480103],[-95.600281,28.738708],[-96.593994,28.307495],[-97.140015,27.830078],[-97.369995,27.380127],[-97.380005,26.690125],[-97.330017,26.210083],[-97.140198,25.869507],[-97.138611,25.86792],[-97.141785,25.865906],[-97.528076,24.992126],[-97.702881,24.272278],[-97.776001,22.932678],[-97.872375,22.444275],[-97.698975,21.898682],[-97.388977,21.411072],[-97.18927,20.635498],[-96.525513,19.89093],[-96.292114,19.320496],[-95.900879,18.828125],[-94.838989,18.562683],[-94.42572,18.144287],[-93.548584,18.423889],[-92.786072,18.524902],[-92.037292,18.704712],[-91.407898,18.876099],[-90.77179,19.284119],[-90.533508,19.867493],[-90.451477,20.70752],[-90.278625,20.999878],[-89.601318,21.261719],[-88.543884,21.493713],[-87.658386,21.458923],[-87.05188,21.543518],[-86.812012,21.331482],[-86.845886,20.849915],[-87.383301,20.255493],[-87.620972,19.646484],[-87.436707,19.472473],[-87.586487,19.0401],[-87.837219,18.259888],[-88.090576,18.516724],[-88.299988,18.500122],[-88.296326,18.353271],[-88.106812,18.348694],[-88.123413,18.076721],[-88.285278,17.644287],[-88.197876,17.489502],[-88.302612,17.131714],[-88.239502,17.036072],[-88.355408,16.530884],[-88.551819,16.265503],[-88.732422,16.233704],[-88.930603,15.887329],[-88.604614,15.706482],[-88.518311,15.85553],[-88.224976,15.727722],[-88.121094,15.688721],[-87.901794,15.864502],[-87.615601,15.878906],[-87.522888,15.797302],[-87.367676,15.846924],[-86.903198,15.756714],[-86.440918,15.782898],[-86.119202,15.893494],[-86.001892,16.005493],[-85.683289,15.953674],[-85.44397,15.885681],[-85.182373,15.909302],[-84.983704,15.995911],[-84.526978,15.8573],[-84.368225,15.835083],[-84.062988,15.648315],[-83.773987,15.424072],[-83.4104,15.270874],[-83.147217,14.995911],[-83.233215,14.899902],[-83.28418,14.676697],[-83.182129,14.31073],[-83.412476,13.970093],[-83.519775,13.567688],[-83.552185,13.127075],[-83.498474,12.869324],[-83.473328,12.419128],[-83.626099,12.320923],[-83.719604,11.893127],[-83.650879,11.629089],[-83.855408,11.373291],[-83.808899,11.103088],[-83.655579,10.938904],[-83.402283,10.395508],[-83.015686,9.993103],[-82.546204,9.566284],[-82.187073,9.20752],[-82.207581,8.995728],[-81.808594,8.950684],[-81.714111,9.032104],[-81.439209,8.786316],[-80.947327,8.858521],[-80.521912,9.111084],[-79.914612,9.312683],[-79.573303,9.611694],[-79.021179,9.552917],[-79.058411,9.454712],[-78.500916,9.420471],[-78.055908,9.247681],[-77.729492,8.946899],[-77.353271,8.670471],[-76.836609,8.638672],[-76.086304,9.336914],[-75.674622,9.443298],[-75.664673,9.774109],[-75.480408,10.61908],[-74.906921,11.08313],[-74.276672,11.102112],[-74.197205,11.310486],[-73.414673,11.227112],[-72.627808,11.732117],[-72.23822,11.955688],[-71.754089,12.437317],[-71.39978,12.376099],[-71.13739,12.113098],[-71.331604,11.776306],[-71.359985,11.5401],[-71.947021,11.423279],[-71.620789,10.969482],[-71.632996,10.446472],[-72.074097,9.865723],[-71.695618,9.072327],[-71.264587,9.137329],[-71.039978,9.860107],[-71.350098,10.211914],[-71.400574,10.969116],[-70.155212,11.375488],[-70.293823,11.846924],[-69.943176,12.162292],[-69.58429,11.459717],[-68.882996,11.443481],[-68.233276,10.885681],[-68.194092,10.554688],[-67.296204,10.545898],[-66.227783,10.648682],[-65.655212,10.200928],[-64.890381,10.077271],[-64.329407,10.389709],[-64.317993,10.641479],[-63.079285,10.701721],[-61.88092,10.715698],[-62.730103,10.420288],[-62.388489,9.948303],[-61.588684,9.873108],[-60.830505,9.381287],[-60.671204,8.580322],[-60.150085,8.602905],[-59.758301,8.367126],[-59.101685,7.999329],[-58.48291,7.347717],[-58.454895,6.832886],[-58.078125,6.809082],[-57.542175,6.321289],[-57.1474,5.973083],[-55.94928,5.772888],[-55.841797,5.953125],[-55.033203,6.02533],[-53.958008,5.756531],[-53.618408,5.646484],[-52.88208,5.409912],[-51.823303,4.565918],[-51.657776,4.156311],[-51.317078,4.203491],[-51.069702,3.650513],[-50.508789,1.901489],[-49.973999,1.736511],[-49.947083,1.046326],[-50.69928,0.223083],[-50.388184,-0.078369],[-48.620483,-0.235413],[-48.584412,-1.237793],[-47.82489,-0.581604],[-46.566589,-0.940979],[-44.905701,-1.551697],[-44.417603,-2.137695],[-44.581604,-2.691284],[-43.418701,-2.383118],[-41.472595,-2.911987],[-39.978577,-2.872986],[-38.500305,-3.700623],[-37.223206,-4.820923],[-36.452881,-5.109375],[-35.597778,-5.149475],[-35.235413,-5.464905],[-34.895996,-6.73822],[-34.72998,-7.343201],[-35.128174,-8.996399],[-35.636902,-9.649292],[-37.046509,-11.04071],[-37.683594,-12.171204],[-38.423889,-13.038086],[-38.673889,-13.057678],[-38.953186,-13.793396],[-38.882324,-15.666992],[-39.161011,-17.208374],[-39.267273,-17.867676],[-39.583496,-18.262207],[-39.760803,-19.599121],[-40.774719,-20.90448],[-40.944702,-21.937317],[-41.754089,-22.370605],[-41.988281,-22.970093],[-43.074707,-22.967712],[-44.647827,-23.35199],[-45.352112,-23.796814],[-46.472107,-24.088989],[-47.648987,-24.885193],[-48.495483,-25.877014],[-48.640991,-26.623718],[-48.47467,-27.175903],[-48.661499,-28.186096],[-48.888428,-28.674072],[-49.58728,-29.224487],[-50.696899,-30.984375],[-51.576172,-31.77771],[-52.256104,-32.2453],[-52.712097,-33.196594],[-53.373596,-33.768311],[-53.806396,-34.39679],[-54.935791,-34.952576],[-55.674011,-34.752686],[-56.21521,-34.859802],[-57.139709,-34.430481],[-57.81781,-34.462524],[-58.427002,-33.909485],[-58.495422,-34.431519],[-57.225769,-35.288025],[-57.362305,-35.977417],[-56.737488,-36.413086],[-56.788208,-36.901489],[-57.749084,-38.183899],[-59.231812,-38.720215],[-61.237427,-38.928406],[-62.335876,-38.827698],[-62.125793,-39.424072],[-62.330505,-40.172607],[-62.145996,-40.67688],[-62.745789,-41.028687],[-63.770508,-41.166809],[-64.732117,-40.802612],[-65.117981,-41.06427],[-64.978577,-42.057983],[-64.303406,-42.359009],[-63.75592,-42.043701],[-63.458008,-42.56311],[-64.378784,-42.873474],[-65.181824,-43.4953],[-65.328796,-44.501282],[-65.565186,-45.036804],[-66.509888,-45.039612],[-67.293823,-45.55188],[-67.580505,-46.301697],[-66.596985,-47.033875],[-65.640991,-47.236084],[-65.985107,-48.133301],[-67.166199,-48.697327],[-67.816101,-49.86969],[-68.728699,-50.264221],[-69.138489,-50.732483],[-68.815491,-51.771118],[-68.150024,-52.349976],[-68.571472,-52.299377],[-69.461304,-52.29187],[-69.942688,-52.537903],[-70.845093,-52.89917],[-71.006287,-53.833191],[-71.42981,-53.856384],[-72.557922,-53.531372],[-73.702698,-52.835083],[-74.946777,-52.262695],[-75.26001,-51.629272],[-74.976624,-51.043396],[-75.479675,-50.378296],[-75.607971,-48.673706],[-75.182678,-47.711914],[-74.126587,-46.939209],[-75.644409,-46.647583],[-74.692078,-45.763977],[-74.351685,-44.103027],[-73.240295,-44.454895],[-72.717712,-42.383301],[-73.388916,-42.117493],[-73.701294,-43.365784],[-74.331909,-43.224976],[-74.017883,-41.7948],[-73.677124,-39.9422],[-73.21759,-39.258606],[-73.505493,-38.282898],[-73.588013,-37.156311],[-73.166687,-37.123779],[-72.553101,-35.508789],[-71.861694,-33.909119],[-71.438477,-32.418884],[-71.668701,-30.920593],[-71.369995,-30.095703],[-71.489807,-28.861389],[-70.90509,-27.640381],[-70.724976,-25.705872],[-70.403992,-23.628906],[-70.091187,-21.393311],[-70.164429,-19.756409],[-70.372498,-18.3479],[-71.375183,-17.773804],[-71.461975,-17.363403],[-73.444519,-16.359375],[-75.237793,-15.265686],[-76.009216,-14.649292],[-76.423401,-13.823181],[-76.259216,-13.534973],[-77.106201,-12.222717],[-78.092102,-10.377686],[-79.036926,-8.386597],[-79.445923,-7.930786],[-79.760498,-7.194275],[-80.537476,-6.541687],[-81.25,-6.13678],[-80.92627,-5.690491],[-81.410889,-4.736694],[-81.099609,-4.036377],[-80.30249,-3.404785],[-79.770203,-2.657471],[-79.986511,-2.220703],[-80.368713,-2.685181],[-80.967712,-2.246887],[-80.764771,-1.965027],[-80.933594,-1.057373],[-80.583313,-0.906677],[-80.399292,-0.283691],[-80.020813,0.360474],[-80.090576,0.768494],[-79.542786,0.98291],[-78.855286,1.38092],[-78.990906,1.691284],[-78.617798,1.766479],[-78.662109,2.267273],[-78.427612,2.6297],[-77.931519,2.696716],[-77.510376,3.325073],[-77.127686,3.84967],[-77.496277,4.087708],[-77.307617,4.668091],[-77.533203,5.582886],[-77.318787,5.845276],[-77.476685,6.691101],[-77.881592,7.223877],[-78.214905,7.512329],[-78.429077,8.052124],[-78.182007,8.319275],[-78.435486,8.387695],[-78.62207,8.718079],[-79.1203,8.996094],[-79.5578,8.932495],[-79.760498,8.584473],[-80.16449,8.333313],[-80.382629,8.298523],[-80.480713,8.090271],[-80.003601,7.547485],[-80.276611,7.419678],[-80.421082,7.271484],[-80.886414,7.22052],[-81.059509,7.817871],[-81.189697,7.647888],[-81.51947,7.706726],[-81.721313,8.108887],[-82.131409,8.175476],[-82.390869,8.29248],[-82.820007,8.290894],[-82.850891,8.073914],[-82.965698,8.225098],[-83.508423,8.446899],[-83.711487,8.656921],[-83.596313,8.830505],[-83.632629,9.051514],[-83.909912,9.290894],[-84.303406,9.487488],[-84.647583,9.615479],[-84.713379,9.908081],[-84.975586,10.086731],[-84.911377,9.796082],[-85.110901,9.557129],[-85.339478,9.834473],[-85.660706,9.933289],[-85.797424,10.134888],[-85.791687,10.43927],[-85.659302,10.754272],[-85.941711,10.895325],[-85.712524,11.088501],[-86.058411,11.403503],[-86.525879,11.806885],[-86.745911,12.144104],[-87.16748,12.458313],[-87.668518,12.909912],[-87.557495,13.064697],[-87.392395,12.914124],[-87.316589,12.98468],[-87.48938,13.297485],[-87.793091,13.384521],[-87.904114,13.149109],[-88.483276,13.163879],[-88.843201,13.259705],[-89.256714,13.458679],[-89.812378,13.520691],[-90.095581,13.735474],[-90.608582,13.909912],[-91.232422,13.927917],[-91.689697,14.126282],[-92.227722,14.538879],[-93.359375,15.615479],[-93.875183,15.940308],[-94.691589,16.201111],[-95.250183,16.128296],[-96.053406,15.752075],[-96.557373,15.653503],[-97.263611,15.917114],[-98.013,16.1073],[-98.947693,16.566101],[-99.697388,16.706299],[-100.829529,17.171082],[-101.666077,17.649109],[-101.918518,17.916077],[-102.478088,17.975891],[-103.500977,18.292297],[-103.91748,18.748718],[-104.992004,19.316284],[-105.492981,19.946899],[-105.731384,20.434082],[-105.397705,20.531677],[-105.50061,20.816895],[-105.270691,21.076294],[-105.265808,21.422119],[-105.603088,21.871277],[-105.69342,22.269104],[-106.028687,22.773682],[-106.909912,23.767883],[-107.915405,24.548889],[-108.401917,25.172302],[-109.260193,25.580688],[-109.444092,25.82489],[-109.291626,26.442871],[-109.801392,26.676086],[-110.391724,27.162109],[-110.640991,27.859924],[-111.178894,27.941284],[-111.759583,28.468079],[-112.22821,28.954529],[-112.27179,29.266907],[-112.809509,30.021118],[-113.163818,30.786926],[-113.148682,31.171082],[-113.871887,31.567688],[-114.205688,31.524109],[-114.776428,31.799683],[-114.936707,31.393494],[-114.771179,30.913696],[-114.673889,30.16272],[-114.330994,29.750488],[-113.588806,29.061707],[-113.424011,28.826294],[-113.271912,28.754883],[-113.140015,28.411316],[-112.96228,28.425293],[-112.761597,27.780273],[-112.457886,27.525879],[-112.244873,27.171875],[-111.616516,26.662903],[-111.284607,25.732727],[-110.987793,25.294678],[-110.710022,24.826111],[-110.655029,24.298706],[-110.172791,24.265686],[-109.77179,23.811279],[-109.409119,23.364685],[-109.433411,23.18573],[-109.854187,22.818298],[-110.031311,22.82312],[-110.294983,23.431091],[-110.949524,24.001099],[-111.670593,24.484497],[-112.182007,24.738525],[-112.148987,25.470276],[-112.30072,26.012085],[-112.777283,26.322083],[-113.4646,26.768311],[-113.59668,26.639526],[-113.848877,26.900085],[-114.465698,27.14209],[-115.055115,27.722717],[-114.982178,27.798279],[-114.570312,27.741516],[-114.19928,28.115112],[-114.161987,28.566101],[-114.931824,29.27948],[-115.518677,29.556274],[-115.88739,30.180908],[-116.258301,30.836487],[-116.721497,31.635681],[-117.127686,32.535278],[-117.295898,33.046326],[-117.943909,33.621277],[-118.410583,33.740906],[-118.519897,34.027893],[-119.080994,34.078125],[-119.438782,34.348511],[-120.367798,34.447083],[-120.622803,34.608521],[-120.744324,35.156921],[-121.7146,36.161682],[-122.547485,37.55188],[-122.512024,37.783508],[-122.953186,38.113708],[-123.727112,38.951721],[-123.865112,39.76709],[-124.39801,40.313293],[-124.178772,41.14209],[-124.213684,41.999695],[-124.532776,42.766113],[-124.14209,43.708496],[-123.898926,45.523499],[-124.07959,46.864685],[-124.395691,47.720276],[-124.687195,48.184509],[-124.566101,48.3797],[-123.119995,48.0401],[-122.58728,47.09613],[-122.340027,47.360107],[-122.5,48.180115],[-122.840027,49.000122],[-122.974182,49.002686],[-124.910217,49.98468],[-125.624573,50.416687],[-127.435608,50.830688],[-127.992676,51.715881],[-127.850281,52.329712],[-129.1297,52.755493],[-129.305176,53.561707],[-130.514893,54.28772],[-130.536072,54.802673],[-131.085815,55.178894],[-131.967224,55.497925],[-132.25,56.370117],[-133.539185,57.178894],[-134.078003,58.123108],[-135.038208,58.187683],[-136.627991,58.21228],[-137.799988,58.500122],[-139.867798,59.537903],[-140.825195,59.727478],[-142.574402,60.084473],[-143.958801,59.999329],[-145.925476,60.458679],[-147.11438,60.884705],[-148.224304,60.673096],[-148.018005,59.978271],[-148.570801,59.914307],[-149.727783,59.705688],[-150.608215,59.368286],[-151.716309,59.155884],[-151.859375,59.745117],[-151.409729,60.725891],[-150.346924,61.033691],[-150.621094,61.284485],[-151.895813,60.727295],[-152.578308,60.061707],[-154.019104,59.350281],[-153.287476,58.864685],[-154.232483,58.146484],[-155.307495,57.727905],[-156.308289,57.422913],[-156.556091,56.980103],[-158.117187,56.463684],[-158.433289,55.99408],[-159.603271,55.566711],[-160.289673,55.643677],[-161.223022,55.364685],[-162.237793,55.024292],[-163.069397,54.68988],[-164.785583,54.404297],[-164.9422,54.572327],[-163.848328,55.03949],[-162.869995,55.348083],[-161.804199,55.895081],[-160.563599,56.008118],[-160.070496,56.418091],[-158.684387,57.016724],[-158.461121,57.216919],[-157.722778,57.570129],[-157.550293,58.328308],[-157.041687,58.918884],[-158.194702,58.615906],[-158.517212,58.787903],[-159.058594,58.424316],[-159.711609,58.931519],[-159.981201,58.572693],[-160.355286,59.071106],[-161.35498,58.670898],[-161.968811,58.671692],[-162.054993,59.266907],[-161.874084,59.633728],[-162.518005,59.989685],[-163.818298,59.798096],[-164.66217,60.267517],[-165.346375,60.507507],[-165.350769,61.073914],[-166.121399,61.500122],[-165.734375,62.075073],[-164.919189,62.633118],[-164.5625,63.146484],[-163.753296,63.219482],[-163.0672,63.059509],[-162.260498,63.54187],[-161.534424,63.455872],[-160.772522,63.766113],[-160.958313,64.2229],[-161.518005,64.402893],[-160.77771,64.788696],[-161.391907,64.777283],[-162.453003,64.559509],[-162.757813,64.338684],[-163.546387,64.559082],[-164.960815,64.447083],[-166.425293,64.686707],[-166.844971,65.088928],[-168.110474,65.670105],[-166.7052,66.088318],[-164.47467,66.576721],[-163.652527,66.576721],[-163.788513,66.077271],[-161.677795,66.116089],[-162.489685,66.735474],[-163.719727,67.116516],[-164.430908,67.616272],[-165.390198,68.042908],[-166.764404,68.358887],[-166.204712,68.883118],[-164.430786,68.915527],[-163.168579,69.371094],[-162.930481,69.858093],[-161.908875,70.333313],[-160.934814,70.447693],[-159.039185,70.891724],[-158.11969,70.824707],[-156.580811,71.35791],[-155.06781,71.147888],[-154.344177,70.696472],[-153.900024,70.890076],[-152.210022,70.830078],[-152.27002,70.600098],[-150.73999,70.430115],[-149.719971,70.53009],[-147.613281,70.214111],[-145.690002,70.120117],[-144.919983,69.990112],[-143.589417,70.152527],[-142.07251,69.851929],[-140.985901,69.712097],[-139.120483,69.47113],[-137.546387,68.990112],[-136.503601,68.898071],[-135.625671,69.315125],[-134.414612,69.627502],[-132.929199,69.50531],[-131.431274,69.944519],[-129.794678,70.193726],[-129.107727,69.779297],[-128.361511,70.012878],[-128.138184,70.483887],[-127.447083,70.377319],[-125.756287,69.480713],[-124.424805,70.158508],[-124.289612,69.399719],[-123.061096,69.563721],[-122.683411,69.85553],[-121.47229,69.797913],[-119.94281,69.37793],[-117.6026,69.011292],[-116.226379,68.841492],[-115.246887,68.905884],[-113.897888,68.398926],[-115.30481,67.90271],[-113.497192,67.688293],[-110.797913,67.806091],[-109.946106,67.981079],[-108.880188,67.381531],[-107.792419,67.887512],[-108.812988,68.311707],[-108.167175,68.653931],[-106.950012,68.700073],[-106.150024,68.80011],[-105.342773,68.561279],[-104.337891,68.018127],[-103.221069,68.0979],[-101.454285,67.646912],[-99.901978,67.805725],[-98.443176,67.781677],[-98.558594,68.403931],[-97.669495,68.578674],[-96.119873,68.239502],[-96.125793,67.293518],[-95.48938,68.090698],[-94.684998,68.063904],[-94.232788,69.069092],[-95.304077,69.68573],[-96.471313,70.089905],[-96.391113,71.194885],[-95.208801,71.920471],[-93.889893,71.760071],[-92.878113,71.318726],[-91.519592,70.191284],[-92.406921,69.700073],[-90.547119,69.497681]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-119.40199,68.53554,-100.98078,73.31459],"geometry":{"type":"Polygon","coordinates":[[[-114.16717,73.12145],[-114.66634,72.65277],[-112.44102,72.9554],[-111.05039,72.4504],[-109.92035,72.96113],[-109.00654,72.63335],[-108.18835,71.65089],[-107.68599,72.06548],[-108.39639,73.08953],[-107.51645,73.23598],[-106.52259,73.07601],[-105.40246,72.67259],[-104.77484,71.6984],[-104.46476,70.99297],[-102.78537,70.49776],[-100.98078,70.02432],[-101.08929,69.58447],[-102.73116,69.50402],[-102.09329,69.11962],[-102.43024,68.75282],[-104.24,68.91],[-105.96,69.18],[-107.12254,69.11922],[-109,68.78],[-111.9668,68.60446],[-113.3132,68.53554],[-113.85496,69.00744],[-115.22,69.28],[-116.10794,69.16821],[-117.34,69.96],[-116.67473,70.06655],[-115.13112,70.2373],[-113.72141,70.19237],[-112.4161,70.36638],[-114.35,70.6],[-116.48684,70.52045],[-117.9048,70.54056],[-118.43238,70.9092],[-116.11311,71.30918],[-117.65568,71.2952],[-119.40199,71.55859],[-118.56267,72.30785],[-117.86642,72.70594],[-115.18909,73.31459],[-114.16717,73.12145]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1.5},"bbox":[-106.94,72.76,-104.5,73.64],"geometry":{"type":"Polygon","coordinates":[[[-104.5,73.42],[-105.38,72.76],[-106.94,73.46],[-106.6,73.6],[-105.26,73.64],[-104.5,73.42]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[-80.876099,72.742203,-76.251404,73.75972],"geometry":{"type":"Polygon","coordinates":[[[-76.34,73.102685],[-76.251404,72.826385],[-77.314438,72.855545],[-78.39167,72.876656],[-79.486252,72.742203],[-79.775833,72.802902],[-80.876099,73.333183],[-80.833885,73.693184],[-80.353058,73.75972],[-78.064438,73.651932],[-76.34,73.102685]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-90.20516,61.930897,-61.851981,73.803816],"geometry":{"type":"Polygon","coordinates":[[[-86.562179,73.157447],[-85.774371,72.534126],[-84.850112,73.340278],[-82.31559,73.750951],[-80.600088,72.716544],[-80.748942,72.061907],[-78.770639,72.352173],[-77.824624,72.749617],[-75.605845,72.243678],[-74.228616,71.767144],[-74.099141,71.33084],[-72.242226,71.556925],[-71.200015,70.920013],[-68.786054,70.525024],[-67.91497,70.121948],[-66.969033,69.186087],[-68.805123,68.720198],[-66.449866,68.067163],[-64.862314,67.847539],[-63.424934,66.928473],[-61.851981,66.862121],[-62.163177,66.160251],[-63.918444,64.998669],[-65.14886,65.426033],[-66.721219,66.388041],[-68.015016,66.262726],[-68.141287,65.689789],[-67.089646,65.108455],[-65.73208,64.648406],[-65.320168,64.382737],[-64.669406,63.392927],[-65.013804,62.674185],[-66.275045,62.945099],[-68.783186,63.74567],[-67.369681,62.883966],[-66.328297,62.280075],[-66.165568,61.930897],[-68.877367,62.330149],[-71.023437,62.910708],[-72.235379,63.397836],[-71.886278,63.679989],[-73.378306,64.193963],[-74.834419,64.679076],[-74.818503,64.389093],[-77.70998,64.229542],[-78.555949,64.572906],[-77.897281,65.309192],[-76.018274,65.326969],[-73.959795,65.454765],[-74.293883,65.811771],[-73.944912,66.310578],[-72.651167,67.284576],[-72.92606,67.726926],[-73.311618,68.069437],[-74.843307,68.554627],[-76.869101,68.894736],[-76.228649,69.147769],[-77.28737,69.76954],[-78.168634,69.826488],[-78.957242,70.16688],[-79.492455,69.871808],[-81.305471,69.743185],[-84.944706,69.966634],[-87.060003,70.260001],[-88.681713,70.410741],[-89.51342,70.762038],[-88.467721,71.218186],[-89.888151,71.222552],[-90.20516,72.235074],[-89.436577,73.129464],[-88.408242,73.537889],[-85.826151,73.803816],[-86.562179,73.157447]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-102.5,71.27285,-96.54,73.84389],"geometry":{"type":"Polygon","coordinates":[[[-100.35642,73.84389],[-99.16387,73.63339],[-97.38,73.76],[-97.12,73.47],[-98.05359,72.99052],[-96.54,72.56],[-96.72,71.66],[-98.35966,71.27285],[-99.32286,71.35639],[-100.01482,71.73827],[-102.5,72.51],[-102.48,72.83],[-100.43836,72.70588],[-101.54,73.36],[-100.35642,73.84389]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[139.86312,73.20544,143.60385,73.85758],"geometry":{"type":"Polygon","coordinates":[[[143.60385,73.21244],[142.08763,73.20544],[140.038155,73.31692],[139.86312,73.36983],[140.81171,73.76506],[142.06207,73.85758],[143.48283,73.47525],[143.60385,73.21244]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[-96.033745,72.024596,-90.509793,74.134907],"geometry":{"type":"Polygon","coordinates":[[[-93.196296,72.771992],[-94.269047,72.024596],[-95.409856,72.061881],[-96.033745,72.940277],[-96.018268,73.43743],[-95.495793,73.862417],[-94.503658,74.134907],[-92.420012,74.100025],[-90.509793,73.856732],[-92.003965,72.966244],[-93.196296,72.771992]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-125.92896,70.90164,-115.51081,74.44893],"geometry":{"type":"Polygon","coordinates":[[[-120.46,71.4],[-123.09219,70.90164],[-123.62,71.34],[-125.92896,71.86868],[-125.59271,72.19452],[-124.80729,73.02256],[-123.94,73.68],[-124.91775,74.29275],[-121.53788,74.44893],[-120.10978,74.24135],[-117.55564,74.18577],[-116.58442,73.89607],[-115.51081,73.47519],[-116.76794,73.22292],[-119.22,72.52],[-120.46,71.82],[-120.46,71.4]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":1},"bbox":[146.11919,74.68892,150.73167,75.49682],"geometry":{"type":"Polygon","coordinates":[[[150.73167,75.08406],[149.575925,74.68892],[147.977465,74.778355],[146.11919,75.17298],[146.358485,75.49682],[148.22223,75.345845],[150.73167,75.08406]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-96.820932,74.592347,-93.612756,75.647218],"geometry":{"type":"Polygon","coordinates":[[[-93.612756,74.979997],[-94.156909,74.592347],[-95.608681,74.666864],[-96.820932,74.927623],[-96.288587,75.377828],[-94.85082,75.647218],[-93.977747,75.29649],[-93.612756,74.979997]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[136.97439,74.61148,145.086285,76.13676],"geometry":{"type":"Polygon","coordinates":[[[145.086285,75.562625],[144.3,74.82],[140.61381,74.84768],[138.95544,74.61148],[136.97439,75.26167],[137.51176,75.94917],[138.831075,76.13676],[141.471615,76.09289],[145.086285,75.562625]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-102.56552,74.89744,-97.704415,76.72],"geometry":{"type":"Polygon","coordinates":[[[-98.5,76.72],[-97.735585,76.25656],[-97.704415,75.74344],[-98.16,75],[-99.80874,74.89744],[-100.88366,75.05736],[-100.86292,75.64075],[-102.50209,75.5638],[-102.56552,76.3366],[-101.48973,76.30537],[-99.98349,76.64634],[-98.57699,76.58859],[-98.5,76.72]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-117.7104,74.39427,-105.70498,76.79417],"geometry":{"type":"Polygon","coordinates":[[[-108.21141,76.20168],[-107.81943,75.84552],[-106.92893,76.01282],[-105.881,75.9694],[-105.70498,75.47951],[-106.31347,75.00527],[-109.7,74.85],[-112.22307,74.41696],[-113.74381,74.39427],[-113.87135,74.72029],[-111.79421,75.1625],[-116.31221,75.04343],[-117.7104,75.2222],[-116.34602,76.19903],[-115.40487,76.47887],[-112.59056,76.14134],[-110.81422,75.54919],[-109.0671,75.47321],[-110.49726,76.42982],[-109.5811,76.79417],[-108.54859,76.67832],[-108.21141,76.20168]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[51.455754,70.632743,68.852211,76.939697],"geometry":{"type":"Polygon","coordinates":[[[57.535693,70.720464],[56.944979,70.632743],[53.677375,70.762658],[53.412017,71.206662],[51.601895,71.474759],[51.455754,72.014881],[52.478275,72.229442],[52.444169,72.774731],[54.427614,73.627548],[53.50829,73.749814],[55.902459,74.627486],[55.631933,75.081412],[57.868644,75.60939],[61.170044,76.251883],[64.498368,76.439055],[66.210977,76.809782],[68.15706,76.939697],[68.852211,76.544811],[68.180573,76.233642],[64.637326,75.737755],[61.583508,75.260885],[58.477082,74.309056],[56.986786,73.333044],[55.419336,72.371268],[55.622838,71.540595],[57.535693,70.720464]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-97.121379,74.392307,-79.833933,77.161389],"geometry":{"type":"Polygon","coordinates":[[[-94.684086,77.097878],[-93.573921,76.776296],[-91.605023,76.778518],[-90.741846,76.449597],[-90.969661,76.074013],[-89.822238,75.847774],[-89.187083,75.610166],[-87.838276,75.566189],[-86.379192,75.482421],[-84.789625,75.699204],[-82.753445,75.784315],[-81.128531,75.713983],[-80.057511,75.336849],[-79.833933,74.923127],[-80.457771,74.657304],[-81.948843,74.442459],[-83.228894,74.564028],[-86.097452,74.410032],[-88.15035,74.392307],[-89.764722,74.515555],[-92.422441,74.837758],[-92.768285,75.38682],[-92.889906,75.882655],[-93.893824,76.319244],[-95.962457,76.441381],[-97.121379,76.751078],[-96.745123,77.161389],[-94.684086,77.097878]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":0.5},"bbox":[-122.854925,75.900019,-116.198587,77.645287],"geometry":{"type":"Polygon","coordinates":[[[-116.198587,77.645287],[-116.335813,76.876962],[-117.106051,76.530032],[-118.040412,76.481172],[-119.899318,76.053213],[-121.499995,75.900019],[-122.854924,76.116543],[-122.854925,76.116543],[-121.157535,76.864508],[-119.103939,77.51222],[-117.570131,77.498319],[-116.198587,77.645287]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-17.625,-34.819092,180,77.697876],"geometry":{"type":"Polygon","coordinates":[[[106.970276,76.974304],[107.240112,76.480103],[108.153931,76.723328],[111.077271,76.710083],[113.331482,76.22229],[114.134277,75.847717],[113.885498,75.327881],[112.779297,75.031921],[110.151306,74.476685],[109.400085,74.180115],[110.640076,74.0401],[112.119324,73.78772],[113.01947,73.976929],[113.529724,73.335083],[113.968872,73.59491],[115.567871,73.75293],[118.776306,73.587708],[119.020081,73.120117],[123.200684,72.971313],[123.257874,73.735107],[125.380127,73.56012],[126.976501,73.565491],[128.591309,73.038696],[129.051697,72.398682],[128.460083,71.980103],[129.716125,71.193115],[131.288696,70.787109],[132.253479,71.836304],[133.857727,71.386475],[135.562073,71.655273],[137.497681,71.347717],[138.234131,71.628113],[139.869873,71.487915],[139.147888,72.416321],[140.468079,72.849487],[149.500122,72.200073],[150.351318,71.606506],[152.968872,70.842285],[157.006897,71.031494],[158.997925,70.866699],[159.830322,70.453308],[159.708679,69.722107],[160.940674,69.437317],[162.279114,69.64209],[164.05249,69.668274],[165.940491,69.472107],[167.835693,69.582703],[169.577698,68.693909],[170.816895,69.013672],[170.008301,69.652893],[170.453491,70.097107],[173.643921,69.817505],[175.724121,69.877319],[178.600098,69.400085],[180,68.963722],[180,64.979584],[179.99292,64.974304],[178.707275,64.534912],[177.411316,64.608276],[178.31311,64.075928],[178.908325,63.252075],[179.370483,62.982727],[179.486511,62.569092],[179.228271,62.304077],[177.364319,62.521912],[174.569275,61.769287],[173.680115,61.65271],[172.150085,60.950073],[170.698486,60.336304],[170.330872,59.881897],[168.900513,60.573486],[166.295105,59.788696],[165.840088,60.160095],[164.876892,59.731689],[163.539307,59.868713],[163.217102,59.211121],[162.017273,58.243286],[162.053101,57.839111],[163.191895,57.615112],[163.057922,56.159302],[162.1297,56.122314],[161.701477,55.285706],[162.117493,54.855286],[160.368896,54.344482],[160.021729,53.202698],[158.530884,52.958679],[158.231323,51.942688],[156.789917,51.011108],[156.420105,51.700073],[155.991882,53.158875],[155.433716,55.381104],[155.91449,56.767883],[156.758301,57.364685],[156.810486,57.832092],[158.364319,58.055725],[160.150696,59.31488],[161.87207,60.343079],[163.669678,61.14093],[164.473694,62.55072],[163.258484,62.466309],[162.657898,61.642517],[160.121521,60.544312],[159.302307,61.774109],[156.720703,61.434509],[154.218079,59.758301],[155.043884,59.145081],[152.81189,58.883911],[151.265686,58.780884],[151.338074,59.504089],[149.783691,59.655701],[148.544922,59.16449],[145.487305,59.336487],[142.197876,59.0401],[138.958496,57.088074],[135.126282,54.729675],[136.701721,54.603699],[137.193481,53.977295],[138.164673,53.755127],[138.804688,54.2547],[139.901489,54.189697],[141.345276,53.089722],[141.379272,52.238892],[140.597473,51.239685],[140.513123,50.045471],[140.062073,48.446716],[138.554688,46.999695],[138.219727,46.307922],[136.862305,45.143494],[135.51532,43.989075],[134.869507,43.398315],[133.536926,42.811523],[132.906311,42.798523],[132.278076,43.284485],[130.935913,42.552673],[130.78009,42.220093],[130.400085,42.28009],[129.965881,41.941284],[129.66748,41.601074],[129.705322,40.882874],[129.18811,40.661926],[129.010498,40.485474],[128.633484,40.18988],[127.967529,40.025513],[127.533508,39.756897],[127.502075,39.323914],[127.385498,39.213501],[127.783325,39.050903],[128.34967,38.612305],[129.212891,37.432495],[129.46051,36.784302],[129.468323,35.63208],[129.091492,35.08252],[128.185913,34.890503],[127.386475,34.475708],[126.485718,34.390076],[126.373901,34.934692],[126.559326,35.684692],[126.117493,36.725525],[126.860291,36.893921],[126.174683,37.749695],[125.689087,37.940125],[125.568481,37.752075],[125.27533,37.669128],[125.240112,37.8573],[124.981079,37.948914],[124.71228,38.108276],[124.986084,38.548523],[125.221924,38.665894],[125.132874,38.848694],[125.386719,39.387878],[125.321106,39.551514],[124.737488,39.660278],[124.265686,39.928528],[122.867676,39.637878],[122.131531,39.170471],[121.054688,38.897522],[121.586121,39.360901],[121.376892,39.750305],[122.168701,40.422485],[121.640503,40.946472],[120.768677,40.593506],[119.639709,39.898071],[119.023499,39.252319],[118.042725,39.204285],[117.532715,38.737671],[118.059692,38.061523],[118.878296,37.897278],[118.911682,37.448486],[119.702881,37.156494],[120.823486,37.870483],[121.711304,37.481079],[122.35791,37.454529],[122.520081,36.930725],[121.104309,36.651306],[120.637085,36.111511],[119.664673,35.609924],[119.151306,34.909912],[120.227478,34.360474],[120.620483,33.376709],[121.229126,32.460327],[121.908081,31.692322],[121.891907,30.94928],[121.264282,30.676331],[121.503479,30.142883],[122.092102,29.83252],[121.938477,29.018127],[121.684509,28.225525],[121.125671,28.135681],[120.395508,27.053284],[119.58551,25.740906],[118.656921,24.547485],[117.281677,23.624512],[115.890686,22.782898],[114.763916,22.668091],[114.152527,22.223877],[113.806885,22.548279],[113.241089,22.051514],[111.843689,21.550476],[110.785522,21.397278],[110.444092,20.341125],[109.889893,20.282471],[109.627686,21.008301],[109.864502,21.395081],[108.522888,21.715271],[108.050293,21.55249],[106.715088,20.696899],[105.881714,19.752075],[105.662109,19.058289],[106.42688,18.004089],[107.361877,16.69751],[108.26947,16.079712],[108.877075,15.276672],[109.335327,13.426086],[109.200073,11.66687],[108.366089,11.008301],[107.220886,10.364502],[106.40509,9.530884],[105.158325,8.59967],[104.795288,9.241089],[105.076294,9.918518],[104.334473,10.486694],[103.497314,10.63269],[103.090698,11.153687],[102.585083,12.186707],[101.687073,12.645874],[100.831909,12.627075],[100.978516,13.41272],[100.0979,13.406921],[100.018677,12.307129],[99.478882,10.846497],[99.153687,9.963074],[99.222473,9.239319],[99.873901,9.207886],[100.279724,8.295288],[100.45929,7.429687],[101.017273,6.856873],[101.623108,6.740723],[102.141296,6.22168],[102.371277,6.128296],[102.961731,5.524475],[103.381287,4.855103],[103.438721,4.181702],[103.332092,3.726685],[103.429504,3.382874],[103.502502,2.791077],[103.854675,2.515503],[104.247925,1.631287],[104.228882,1.293091],[103.519714,1.226318],[102.57373,1.967102],[101.390686,2.760925],[101.273682,3.270325],[100.695496,3.939087],[100.557495,4.767273],[100.196716,5.3125],[100.306274,6.04071],[100.085876,6.464478],[99.690674,6.848328],[99.519714,7.343506],[98.988281,7.908081],[98.503906,8.382324],[98.339722,7.794495],[98.150085,8.350098],[98.259277,8.973877],[98.553528,9.933105],[98.457275,10.675293],[98.764526,11.441284],[98.428284,12.033081],[98.509705,13.122498],[98.103699,13.640503],[97.77771,14.83728],[97.597107,16.100708],[97.164673,16.928711],[96.50592,16.427307],[95.369324,15.714478],[94.808472,15.803528],[94.188904,16.038086],[94.533508,17.277283],[94.32489,18.213501],[93.541077,19.366516],[93.66333,19.727112],[93.078308,19.855286],[92.36853,20.670898],[92.082886,21.192322],[92.02533,21.701721],[91.8349,22.182922],[91.417114,22.765076],[90.496094,22.805115],[90.587097,22.392883],[90.272888,21.836487],[89.847473,22.039124],[89.702087,21.857117],[89.418884,21.966309],[89.032104,22.055725],[88.888916,21.690674],[88.208496,21.703308],[86.975708,21.495483],[87.033081,20.743286],[86.499329,20.151672],[85.060303,19.478699],[83.941101,18.302124],[83.18927,17.671326],[82.192871,17.016724],[82.191284,16.556702],[81.692688,16.310303],[80.792114,15.952087],[80.32489,15.899292],[80.025085,15.136475],[80.233276,13.835876],[80.286316,13.006287],[79.862488,12.056274],[79.858093,10.3573],[79.340515,10.308899],[78.885498,9.546082],[79.189697,9.216675],[78.278076,8.933105],[77.941284,8.25293],[77.539917,7.965515],[76.593079,8.899292],[76.130127,10.299683],[75.746521,11.308289],[75.396118,11.781311],[74.864929,12.741882],[74.616699,13.992676],[74.443909,14.61731],[73.534302,15.990723],[73.119873,17.928711],[72.820923,19.208313],[72.824524,20.419495],[72.630676,21.356079],[71.175293,20.757507],[70.47052,20.877319],[69.164124,22.089294],[69.644897,22.450684],[69.34967,22.843323],[68.176697,23.692078],[67.443726,23.944885],[67.145508,24.663696],[66.372925,25.425293],[64.530518,25.237122],[62.905701,25.218506],[61.497498,25.078308],[59.616089,25.380127],[58.525879,25.610107],[57.397278,25.739929],[56.970886,26.966125],[56.492126,27.143311],[55.723694,26.964722],[54.715088,26.480713],[53.493103,26.8125],[52.483704,27.580872],[51.520874,27.865723],[50.853088,28.814514],[50.115112,30.147888],[49.576904,29.985718],[48.941284,30.317078],[48.568115,29.92688],[47.974487,29.975891],[48.183289,29.534485],[48.093872,29.306274],[48.416077,28.552124],[48.807678,27.689697],[49.299683,27.461304],[49.470886,27.110107],[50.152527,26.689697],[50.213074,26.2771],[50.113281,25.944092],[50.239929,25.608093],[50.527527,25.327881],[50.660706,24.999878],[50.81012,24.754883],[50.743896,25.482483],[51.013489,26.00708],[51.286499,26.114685],[51.589111,25.801086],[51.606689,25.215698],[51.389709,24.627502],[51.579529,24.245483],[51.757507,24.294128],[51.794495,24.019897],[52.577087,24.17749],[53.404114,24.151306],[54.008118,24.121887],[54.693115,24.797913],[55.439087,25.439087],[56.070923,26.055481],[56.362122,26.395874],[56.485718,26.309082],[56.391479,25.896118],[56.261108,25.714722],[56.396912,24.924683],[56.845276,24.241699],[57.403503,23.878723],[58.137085,23.747925],[58.729309,23.565674],[59.180481,22.992493],[59.450073,22.660278],[59.808105,22.533691],[59.806274,22.310486],[59.442322,21.714478],[59.282471,21.433899],[58.861084,21.114075],[58.488098,20.429077],[58.034302,20.481506],[57.826477,20.243103],[57.665894,19.736084],[57.788696,19.067688],[57.694519,18.944702],[57.234314,18.94812],[56.60968,18.57428],[56.512329,18.087097],[56.283508,17.876099],[55.661499,17.884277],[55.270081,17.632324],[55.274902,17.228271],[54.791077,16.950684],[54.239319,17.045105],[53.570496,16.707703],[53.108704,16.651123],[52.385315,16.382507],[52.191711,15.938477],[52.168274,15.597473],[51.172485,15.175293],[49.574707,14.708679],[48.679321,14.003296],[48.239075,13.94812],[47.938904,14.007324],[47.354492,13.592285],[46.717102,13.399719],[45.877686,13.3479],[45.625122,13.291077],[45.406494,13.026917],[45.144287,12.953918],[44.989685,12.699707],[44.49469,12.72168],[44.17511,12.585876],[43.483093,12.636902],[43.2229,13.220886],[43.251526,13.7677],[43.088074,14.062683],[42.892273,14.802307],[42.604919,15.213318],[42.805115,15.262085],[42.702515,15.718872],[42.82373,15.911682],[42.77948,16.3479],[42.649719,16.774719],[42.348083,17.075928],[42.270874,17.47467],[41.754517,17.83313],[41.221497,18.671692],[40.93927,19.486511],[40.247681,20.174683],[39.801697,20.338928],[39.139526,21.29187],[39.023682,21.986877],[39.066284,22.579712],[38.49292,23.688477],[38.023926,24.078674],[37.483704,24.285522],[37.154907,24.858521],[37.209473,25.084473],[36.931702,25.603088],[36.639709,25.826294],[36.249084,26.570129],[35.64032,27.376526],[35.13031,28.063477],[34.632324,28.058472],[34.787903,28.607483],[34.832275,28.95752],[34.956116,29.356689],[34.922729,29.501282],[34.641724,29.099487],[34.426697,28.344116],[34.15448,27.823303],[33.921509,27.648682],[33.588074,27.971497],[33.136902,28.417725],[32.423279,29.851074],[32.320496,29.760498],[32.734924,28.705322],[33.348877,27.69989],[34.104675,26.142273],[34.473877,25.598694],[34.795105,25.033875],[35.692505,23.926697],[35.493713,23.752502],[35.526123,23.102478],[36.690674,22.204895],[36.866272,22.000122],[37.188721,21.018921],[36.969482,20.837524],[37.114685,19.808105],[37.481873,18.614075],[37.862671,18.36792],[38.410095,17.998291],[38.990723,16.840698],[39.266113,15.922729],[39.81427,15.43573],[41.179321,14.491089],[41.734924,13.921082],[42.276917,13.344116],[42.589722,13.000488],[43.081299,12.699707],[43.317871,12.390076],[43.286499,11.974915],[42.715881,11.735718],[43.145325,11.462097],[43.470703,11.27771],[43.666687,10.864319],[44.11792,10.445679],[44.614319,10.442322],[45.556885,10.69812],[46.645508,10.816528],[47.525696,11.127319],[48.021729,11.193115],[48.378906,11.375488],[48.948303,11.410706],[49.267883,11.430481],[49.728699,11.578918],[50.258911,11.679688],[50.732117,12.021912],[51.111328,12.024719],[51.133911,11.748291],[51.041504,11.166504],[51.045288,10.64093],[50.83429,10.279724],[50.55249,9.19873],[50.070923,8.081726],[49.452698,6.804688],[48.594482,5.339111],[47.740906,4.219482],[46.56488,2.855286],[45.564087,2.045898],[44.068298,1.052917],[43.136108,0.292297],[42.041687,-0.919189],[41.811096,-1.446411],[41.585083,-1.683228],[40.884888,-2.08252],[40.637878,-2.499817],[40.263123,-2.57312],[40.121277,-3.27771],[39.80011,-3.681091],[39.604919,-4.346497],[39.202271,-4.676697],[38.740479,-5.908875],[38.799683,-6.475586],[39.440125,-6.840027],[39.470093,-7.099976],[39.194702,-7.703918],[39.252075,-8.007812],[39.186523,-8.485474],[39.535889,-9.112305],[39.949707,-10.098389],[40.316711,-10.317078],[40.478516,-10.765381],[40.437317,-11.761719],[40.560913,-12.639099],[40.59967,-14.201904],[40.775513,-14.691711],[40.477295,-15.406311],[40.089294,-16.100708],[39.452698,-16.720886],[38.53833,-17.101013],[37.411072,-17.586304],[36.281311,-18.659607],[35.896484,-18.842285],[35.198486,-19.552795],[34.786499,-19.783997],[34.701904,-20.497009],[35.176086,-21.254272],[35.373474,-21.84082],[35.385925,-22.140015],[35.562683,-22.090027],[35.533875,-23.070801],[35.371887,-23.535278],[35.607483,-23.706482],[35.458679,-24.12262],[35.04071,-24.478271],[34.215881,-24.816284],[33.013306,-25.357483],[32.574707,-25.727295],[32.660278,-26.148499],[32.916077,-26.215881],[32.830078,-26.742188],[32.580322,-27.470093],[32.46228,-28.301025],[32.203491,-28.75238],[31.521118,-29.257385],[31.325684,-29.401978],[30.901672,-29.909912],[30.622925,-30.423706],[30.055725,-31.140198],[28.925476,-32.171997],[28.219727,-32.771912],[27.464722,-33.22699],[26.419495,-33.614929],[25.909729,-33.666992],[25.780701,-33.94458],[25.172913,-33.796875],[24.677917,-33.987183],[23.594116,-33.794495],[22.988281,-33.916382],[22.57428,-33.864075],[21.542908,-34.258789],[20.689087,-34.417175],[20.071289,-34.795105],[19.616516,-34.819092],[19.193298,-34.462585],[18.855286,-34.444275],[18.424683,-33.997803],[18.377502,-34.136475],[18.244507,-33.867676],[18.250122,-33.281372],[17.925293,-32.611206],[18.247925,-32.429077],[18.22168,-31.661621],[17.566895,-30.725708],[17.064514,-29.878601],[17.062927,-29.875977],[16.345093,-28.576721],[15.601929,-27.821228],[15.21051,-27.090881],[14.989685,-26.11731],[14.743286,-25.392883],[14.408081,-23.853027],[14.385681,-22.656677],[14.25769,-22.111206],[13.868713,-21.698975],[13.352478,-20.872803],[12.826904,-19.673096],[12.608704,-19.045288],[11.794922,-18.069092],[11.734314,-17.30188],[11.640076,-16.673096],[11.778687,-15.793823],[12.123718,-14.878296],[12.17572,-14.449097],[12.500122,-13.547729],[12.738525,-13.137878],[13.312927,-12.483582],[13.633728,-12.038574],[13.738708,-11.297791],[13.686523,-10.731079],[13.387329,-10.373596],[13.121094,-9.766907],[12.875488,-9.16687],[12.929077,-8.959106],[13.236511,-8.562622],[12.933105,-7.596497],[12.728271,-6.927124],[12.227478,-6.294373],[12.32251,-6.100098],[12.182312,-5.789917],[11.9151,-5.037903],[11.093689,-3.978821],[10.066284,-2.969482],[9.405273,-2.144287],[8.798096,-1.111328],[8.830078,-0.778992],[9.048523,-0.45929],[9.291321,0.268677],[9.49292,1.010071],[9.305725,1.160889],[9.649292,2.283875],[9.795288,3.073486],[9.40448,3.734497],[8.94812,3.904114],[8.744873,4.352295],[8.488892,4.495728],[8.500305,4.772095],[7.462097,4.412109],[7.082703,4.464722],[6.69812,4.240723],[5.898315,4.262512],[5.362915,4.888123],[5.033691,5.611877],[4.325684,6.270691],[3.57428,6.258301],[2.691711,6.258911],[1.865295,6.142273],[1.06012,5.928894],[-0.507629,5.343506],[-1.063599,5.000488],[-1.964722,4.71051],[-2.856079,4.994507],[-3.311096,4.984314],[-4.008789,5.179871],[-4.649902,5.168274],[-5.834412,4.993713],[-6.528687,4.705078],[-7.518921,4.338318],[-7.712097,4.364685],[-7.974121,4.355896],[-9.004822,4.83252],[-9.913391,5.593689],[-10.765381,6.140686],[-11.438782,6.785889],[-11.708191,6.860107],[-12.428101,7.262878],[-12.948975,7.798706],[-13.124023,8.163879],[-13.246521,8.903076],[-13.685181,9.494873],[-14.073975,9.886292],[-14.330078,10.015686],[-14.579712,10.214478],[-14.693176,10.656311],[-14.839478,10.876709],[-15.13031,11.040527],[-15.664185,11.458496],[-16.085205,11.524719],[-16.314697,11.806519],[-16.308899,11.958679],[-16.61377,12.170898],[-16.677429,12.384888],[-16.841492,13.151489],[-16.713684,13.595093],[-17.126099,14.373474],[-17.625,14.729675],[-17.185181,14.919495],[-16.700684,15.621521],[-16.463013,16.135071],[-16.549683,16.673889],[-16.270508,17.167114],[-16.146301,18.108521],[-16.256897,19.09668],[-16.377625,19.593872],[-16.277771,20.092529],[-16.536316,20.567871],[-17.063416,20.999878],[-17.020386,21.422302],[-16.973206,21.885681],[-16.589111,22.158325],[-16.261902,22.679321],[-16.326416,23.017883],[-15.982605,23.723511],[-15.426025,24.359131],[-15.089294,24.520325],[-14.824585,25.103516],[-14.800903,25.636292],[-14.43988,26.254517],[-13.773804,26.618896],[-13.139893,27.640076],[-12.618774,28.03833],[-11.688904,28.148682],[-10.900879,28.832275],[-10.399597,29.098694],[-9.564819,29.933716],[-9.814697,31.177673],[-9.434814,32.038086],[-9.30072,32.564697],[-8.65741,33.240295],[-7.654175,33.697083],[-6.912476,34.110474],[-6.244324,35.145874],[-5.929993,35.760071],[-5.193787,35.75531],[-4.591003,35.330688],[-3.640076,35.399902],[-2.604309,35.179077],[-2.169922,35.168518],[-1.208618,35.714905],[-0.12738,35.888672],[0.503906,36.301331],[1.466919,36.605713],[3.161682,36.783875],[4.815674,36.865112],[5.320129,36.716492],[6.261902,37.110718],[7.330505,37.11853],[7.737122,36.885681],[8.421082,36.946472],[9.510071,37.350098],[10.210083,37.230103],[10.180725,36.724121],[11.028931,37.092102],[11.100098,36.900085],[10.600098,36.410095],[10.593323,35.94751],[10.939514,35.699097],[10.807922,34.833496],[10.149719,34.330688],[10.339722,33.785889],[10.856873,33.768677],[11.108521,33.293274],[11.488892,33.137085],[12.66333,32.792908],[13.083313,32.878906],[13.918701,32.712097],[15.245728,32.265076],[15.713928,31.376282],[16.611694,31.182312],[18.021118,30.763489],[19.086487,30.266479],[19.574097,30.525879],[20.053284,30.985901],[19.820312,31.751892],[20.134094,32.238281],[20.854492,32.706909],[21.543091,32.843323],[22.895874,32.638489],[23.236877,32.191528],[23.609131,32.187317],[23.92749,32.016724],[24.921082,31.899475],[25.164917,31.569275],[26.4953,31.585693],[27.457703,31.321289],[28.4505,31.025879],[28.913513,30.870117],[29.683472,31.18689],[30.095093,31.473511],[30.976929,31.555908],[31.68811,31.429688],[31.96051,30.933716],[32.192505,31.260315],[32.993896,31.024109],[33.773499,30.967529],[34.265503,31.219482],[34.556519,31.548889],[34.488098,31.60553],[34.752686,32.072876],[34.955505,32.827515],[35.098511,33.080688],[35.126099,33.090881],[35.4823,33.905518],[35.979675,34.610107],[35.998474,34.644897],[35.90509,35.410095],[36.149902,35.821472],[35.782104,36.275085],[36.160889,36.650696],[35.551086,36.565491],[34.714478,36.795471],[34.026917,36.220093],[32.509277,36.107483],[31.699707,36.644287],[30.621704,36.677917],[30.391113,36.263123],[29.700073,36.144287],[28.73291,36.67688],[27.641296,36.658875],[27.048889,37.653503],[26.318298,38.20813],[26.804688,38.985901],[26.170898,39.463684],[27.28009,40.420105],[28.820129,40.460083],[29.240112,41.220093],[31.145874,41.087708],[32.348083,41.736328],[33.513306,42.019104],[35.167725,42.040283],[36.913086,41.33551],[38.347717,40.94873],[39.512695,41.102905],[40.373474,41.013672],[41.554077,41.535706],[41.703308,41.963074],[41.453491,42.645081],[40.875488,43.013672],[40.321472,43.128723],[39.955078,43.43512],[38.680115,44.28009],[37.539124,44.657288],[36.675476,45.24469],[37.40332,45.40448],[38.233093,46.240906],[37.673706,46.636719],[39.147705,47.044678],[39.121277,47.263489],[38.223694,47.102295],[37.42511,47.022278],[36.759888,46.69873],[35.82373,46.645874],[34.96228,46.273315],[35.020874,45.651306],[35.510071,45.410095],[36.53009,45.470093],[36.334717,45.113281],[35.240112,44.940125],[33.882507,44.361511],[33.326477,44.56488],[33.546875,45.034912],[32.454285,45.327515],[32.63092,45.519287],[33.588074,45.851685],[33.298706,46.080688],[31.74408,46.333496],[31.675293,46.706299],[30.748901,46.58313],[30.377686,46.032471],[29.603271,45.293274],[29.626526,45.035522],[29.141724,44.820312],[28.837891,44.913879],[28.558105,43.70752],[28.039124,43.293274],[27.673889,42.577881],[27.996704,42.007507],[28.115479,41.622925],[28.988525,41.299927],[28.806519,41.054871],[27.61908,40.999878],[27.192505,40.690674],[26.358093,40.1521],[26.043274,40.617676],[26.056885,40.824097],[25.447693,40.852478],[24.925903,40.947083],[23.714905,40.687073],[24.408081,40.125122],[23.900085,39.962097],[23.343079,39.961121],[22.814087,40.476074],[22.626282,40.256531],[22.84967,39.659302],[23.350098,39.190125],[22.973083,38.970886],[23.53009,38.510071],[24.025085,38.220093],[24.0401,37.65509],[23.115112,37.920105],[23.410095,37.410095],[22.775085,37.305115],[23.154297,36.422485],[22.490112,36.410095],[21.670105,36.845093],[21.295105,37.645081],[21.120117,38.310303],[20.730103,38.770081],[20.217712,39.340271],[20.150085,39.625122],[19.980103,39.695129],[19.960083,39.9151],[19.406128,40.250916],[19.319092,40.727295],[19.403687,41.409485],[19.5401,41.720093],[19.371887,41.877686],[19.162476,41.955078],[18.88208,42.281494],[18.450073,42.480103],[17.509888,42.850098],[16.930115,43.210083],[16.015503,43.507324],[15.1745,44.243286],[15.376282,44.317871],[14.920288,44.738525],[14.901672,45.076111],[14.258728,45.233887],[13.952271,44.802124],[13.657104,45.137085],[13.679504,45.484131],[13.715088,45.500305],[13.937683,45.591125],[13.141724,45.736694],[12.328674,45.381897],[12.383911,44.885498],[12.261475,44.600525],[12.589294,44.091492],[13.526917,43.587708],[14.029907,42.761108],[15.1427,41.955078],[15.926331,41.961304],[16.169922,41.740295],[15.889282,41.541077],[16.785095,41.179688],[17.519287,40.877075],[18.376709,40.355713],[18.480286,40.168884],[18.293518,39.810913],[17.738525,40.27771],[16.86969,40.442322],[16.44873,39.795471],[17.171509,39.424683],[17.052917,38.902893],[16.635071,38.843689],[16.101074,37.985901],[15.684082,37.908875],[15.68811,38.214722],[15.89209,38.750916],[16.109314,38.964478],[15.718872,39.544128],[15.413696,40.048279],[14.998474,40.173096],[14.703308,40.604675],[14.06073,40.786499],[13.628113,41.188293],[12.888123,41.253113],[12.106689,41.704529],[11.191895,42.35553],[10.512085,42.931519],[10.200073,43.920105],[9.702515,44.036316],[8.888916,44.366272],[8.428711,44.231323],[7.850891,43.767273],[7.435303,43.693909],[6.529297,43.128906],[4.556885,43.399719],[3.100525,43.075317],[2.986084,42.473083],[3.03949,41.89209],[2.091919,41.226074],[0.810486,41.014709],[0.721313,40.678284],[0.106689,40.124084],[-0.278687,39.31012],[0.111328,38.738525],[-0.467102,38.29248],[-0.683411,37.642273],[-1.438293,37.443115],[-2.146423,36.674072],[-3.41571,36.658875],[-4.368896,36.677917],[-4.995178,36.324707],[-5.377075,35.946899],[-5.866394,36.029907],[-6.236694,36.367676],[-6.520203,36.942871],[-7.453674,37.0979],[-7.855591,36.838318],[-8.382812,36.978882],[-8.898804,36.868896],[-8.746094,37.651489],[-8.840027,38.266296],[-9.287476,38.358521],[-9.526489,38.737488],[-9.446899,39.39209],[-9.048279,39.755127],[-8.977295,40.159302],[-8.768677,40.760681],[-8.790771,41.184326],[-8.990784,41.543518],[-9.03479,41.880676],[-8.984375,42.592896],[-9.392883,43.026672],[-7.97821,43.748474],[-6.754517,43.567871],[-5.411804,43.57428],[-4.347778,43.403503],[-3.517517,43.455872],[-1.901306,43.422913],[-1.384216,44.022705],[-1.193787,46.014893],[-2.225708,47.064514],[-2.963196,47.570312],[-4.491577,47.955078],[-4.592285,48.684082],[-3.295776,48.901672],[-1.616516,48.64447],[-1.933411,49.776489],[-0.98938,49.347473],[1.338684,50.127319],[1.639099,50.946716],[2.513489,51.148499],[3.315125,51.345886],[3.830322,51.620483],[4.706116,53.091919],[6.07428,53.510498],[6.905273,53.4823],[7.100525,53.693909],[7.936279,53.748291],[8.121704,53.527893],[8.80072,54.020874],[8.572083,54.395691],[8.526306,54.962891],[8.1203,55.5177],[8.090088,56.5401],[8.256714,56.81012],[8.543518,57.110107],[9.4245,57.172119],[9.775696,57.447876],[10.580078,57.730103],[10.546082,57.215881],[10.250122,56.890076],[10.370117,56.610107],[10.912292,56.458679],[10.667908,56.081482],[10.370117,56.190125],[9.650085,55.470093],[9.921875,54.983093],[9.939697,54.59668],[10.950073,54.363708],[10.939514,54.008728],[11.956299,54.196472],[12.518494,54.47052],[13.647522,54.0755],[14.11969,53.75708],[14.802917,54.05072],[16.363525,54.513306],[17.622925,54.851685],[18.620911,54.682678],[18.696289,54.438721],[19.660706,54.426086],[19.888489,54.866089],[21.268494,55.190491],[21.055908,56.031128],[21.090515,56.783875],[21.581909,57.411926],[22.524475,57.753479],[23.318481,57.006287],[24.120728,57.025696],[24.312927,57.793518],[24.429077,58.383484],[24.061279,58.257507],[23.426697,58.612671],[23.339905,59.187317],[24.604309,59.465881],[25.864319,59.611084],[26.94928,59.445923],[27.981079,59.475525],[29.117676,60.028076],[28.070129,60.503479],[26.25531,60.423889],[24.496704,60.057312],[22.86969,59.846497],[22.290894,60.391907],[21.322327,60.720276],[21.544922,61.705322],[21.059326,62.607483],[21.536072,63.18988],[22.442688,63.817871],[24.73053,64.902283],[25.398071,65.111511],[25.294128,65.534485],[23.903503,66.006897],[22.183289,65.723877],[21.213501,65.026123],[21.36969,64.413696],[19.778931,63.60968],[17.8479,62.749512],[17.11969,61.341309],[17.831482,60.636719],[18.78772,60.081909],[17.869324,58.953918],[16.829285,58.71991],[16.447693,57.041077],[15.879883,56.104309],[14.666687,56.200928],[14.100708,55.407898],[12.942871,55.361877],[12.625122,56.307129],[11.788086,57.441895],[11.027283,58.856079],[10.356689,59.46991],[8.38208,58.313293],[7.048889,58.078918],[5.665894,58.588074],[5.308289,59.66333],[4.992126,61.97113],[5.912903,62.614502],[8.553528,63.454102],[10.52771,64.486084],[12.358276,65.8797],[14.761292,67.81073],[16.435913,68.563293],[19.184082,69.817505],[21.378479,70.25531],[23.023682,70.202087],[24.546692,71.030518],[26.370117,70.986328],[28.165527,71.185486],[31.293518,70.453918],[30.005493,70.186279],[31.101074,69.558105],[32.13269,69.905884],[33.775513,69.301514],[36.514099,69.063477],[40.29248,67.932495],[41.059875,67.457275],[41.126099,66.791687],[40.01593,66.266296],[38.382874,65.999512],[33.918701,66.759705],[33.184509,66.632507],[34.81488,65.900085],[34.943909,64.41449],[36.231323,64.109497],[37.012878,63.849915],[37.14209,64.334717],[36.5177,64.780273],[37.176086,65.143311],[39.593506,64.520874],[40.43573,64.764526],[39.762695,65.496887],[42.093079,66.476318],[43.016113,66.418701],[43.94989,66.069092],[44.532288,66.756287],[43.698486,67.352478],[44.187927,67.9505],[43.452881,68.570923],[46.250122,68.250122],[46.821289,67.68988],[45.555298,67.566528],[45.562073,67.010071],[46.349121,66.667725],[47.894287,66.884521],[48.138672,67.522522],[50.227722,67.998718],[53.717529,68.857483],[54.47168,68.808289],[53.485901,68.201294],[54.726318,68.097107],[55.442688,68.438721],[57.317078,68.466309],[58.802124,68.88092],[59.941528,68.278503],[61.077881,68.940674],[60.03009,69.520081],[60.55011,69.850098],[63.504089,69.547485],[64.888123,69.234924],[68.512085,68.092285],[69.180725,68.615723],[68.16449,69.144287],[68.135315,69.356506],[66.930115,69.454712],[67.259888,69.928711],[66.724915,70.708923],[66.694702,71.029114],[68.5401,71.934509],[69.196289,72.843506],[69.940125,73.0401],[72.587524,72.776306],[72.796082,72.220093],[71.848083,71.409119],[72.470093,71.090271],[72.79187,70.391113],[72.564697,69.020874],[73.667908,68.407898],[73.238708,67.740479],[71.28009,66.320129],[72.423096,66.172729],[72.820679,66.532715],[73.921082,66.78949],[74.186523,67.284302],[75.052124,67.760498],[74.469299,68.329102],[74.935913,68.989319],[73.842285,69.071472],[73.601929,69.627686],[74.399902,70.631897],[73.101074,71.447083],[74.89093,72.121277],[74.659302,72.832275],[75.158081,72.855103],[75.683472,72.300476],[75.289124,71.335693],[76.359131,71.152893],[75.903076,71.874084],[77.576721,72.267273],[79.6521,72.320129],[81.500122,71.750122],[80.610718,72.582886],[80.511108,73.648315],[82.250122,73.850098],[84.655273,73.805908],[86.822327,73.93689],[86.009705,74.459717],[87.16687,75.116516],[88.315674,75.143921],[90.260071,75.640076],[92.900696,75.773315],[93.234314,76.047302],[95.860107,76.140076],[96.678284,75.915527],[98.922485,76.446899],[100.759705,76.430298],[101.035278,76.861877],[101.990906,77.287476],[104.351685,77.697876],[106.066711,77.373901],[104.705078,77.127502],[106.970276,76.974304]],[[49.110291,41.282288],[49.618896,40.572876],[50.0849,40.526306],[50.392883,40.256531],[49.569275,40.176086],[49.395325,39.399475],[49.223328,39.049316],[48.856506,38.815491],[48.883301,38.320313],[49.199707,37.582886],[50.147888,37.374695],[50.842285,36.872925],[52.264099,36.7005],[53.825928,36.965088],[53.921692,37.198914],[53.735474,37.906128],[53.88092,38.952087],[53.101074,39.29071],[53.35791,39.975281],[52.694092,40.033691],[52.915283,40.876526],[53.858276,40.631104],[54.736877,40.951111],[54.008301,41.551331],[53.72168,42.123291],[52.916687,41.868103],[52.814697,41.135498],[52.502502,41.783325],[52.446289,42.027283],[52.692078,42.443909],[52.501526,42.792297],[51.342529,43.133118],[50.891296,44.031128],[50.339111,44.284119],[50.305725,44.609924],[51.278503,44.514893],[51.316895,45.246094],[52.16748,45.408508],[53.040894,45.259094],[53.220886,46.23468],[53.042725,46.853088],[52.042114,46.804687],[51.192078,47.048706],[50.034119,46.609131],[49.101318,46.399475],[48.645508,45.806274],[47.675903,45.641479],[46.682129,44.609314],[47.590881,43.660278],[47.492493,42.986694],[48.584473,41.808899],[49.110291,41.282288]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-96.436304,77.491343,-93.720656,77.834629],"geometry":{"type":"Polygon","coordinates":[[[-93.840003,77.519997],[-94.295608,77.491343],[-96.169654,77.555111],[-96.436304,77.834629],[-94.422577,77.820005],[-93.720656,77.634331],[-93.840003,77.519997]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-113.534279,77.409229,-109.854452,78.152956],"geometry":{"type":"Polygon","coordinates":[[[-110.186938,77.697015],[-112.051191,77.409229],[-113.534279,77.732207],[-112.724587,78.05105],[-111.264443,78.152956],[-109.854452,77.996325],[-110.186938,77.697015]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[20.72601,77.44493,24.72412,78.45494],"geometry":{"type":"Polygon","coordinates":[[[24.72412,77.85385],[22.49032,77.44493],[20.72601,77.67704],[21.41611,77.93504],[20.8119,78.25463],[22.88426,78.45494],[23.28134,78.07954],[24.72412,77.85385]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1.5},"bbox":[-112.542091,78.40692,-109.663146,78.849994],"geometry":{"type":"Polygon","coordinates":[[[-109.663146,78.601973],[-110.881314,78.40692],[-112.542091,78.407902],[-112.525891,78.550555],[-111.50001,78.849994],[-110.963661,78.804441],[-109.663146,78.601973]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[-98.631984,77.850597,-95.559278,78.87193],"geometry":{"type":"Polygon","coordinates":[[[-95.830295,78.056941],[-97.309843,77.850597],[-98.124289,78.082857],[-98.552868,78.458105],[-98.631984,78.87193],[-97.337231,78.831984],[-96.754399,78.765813],[-95.559278,78.418315],[-95.830295,78.056941]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":0.5},"bbox":[-105.492289,77.907545,-99.670939,79.301594],"geometry":{"type":"Polygon","coordinates":[[[-100.060192,78.324754],[-99.670939,77.907545],[-101.30394,78.018985],[-102.949809,78.343229],[-105.176133,78.380332],[-104.210429,78.67742],[-105.41958,78.918336],[-105.492289,79.301594],[-103.529282,79.165349],[-100.825158,78.800462],[-100.060192,78.324754]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0.5},"bbox":[99.43814,77.921,105.37243,79.34641],"geometry":{"type":"Polygon","coordinates":[[[105.07547,78.30689],[99.43814,77.921],[101.2649,79.23399],[102.08635,79.34641],[102.837815,79.28129],[105.37243,78.71334],[105.07547,78.30689]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[10.44453,76.77045,21.54383,80.05086],"geometry":{"type":"Polygon","coordinates":[[[18.25183,79.70175],[21.54383,78.95611],[19.02737,78.5626],[18.47172,77.82669],[17.59441,77.63796],[17.1182,76.80941],[15.91315,76.77045],[13.76259,77.38035],[14.66956,77.73565],[13.1706,78.02493],[11.22231,78.8693],[10.44453,79.65239],[13.17077,80.01046],[13.71852,79.66039],[15.14282,79.67431],[15.52255,80.01608],[16.99085,80.05086],[18.25183,79.70175]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[17.368015,79.400012,27.407506,80.657144],"geometry":{"type":"Polygon","coordinates":[[[25.447625,80.40734],[27.407506,80.056406],[25.924651,79.517834],[23.024466,79.400012],[20.075188,79.566823],[19.897266,79.842362],[18.462264,79.85988],[17.368015,80.318896],[20.455992,80.598156],[21.907945,80.357679],[22.919253,80.657144],[25.447625,80.40734]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":1,"min_zoom":1},"bbox":[44.846958,80.010181,51.522933,80.918885],"geometry":{"type":"Polygon","coordinates":[[[51.136187,80.54728],[49.793685,80.415428],[48.894411,80.339567],[48.754937,80.175468],[47.586119,80.010181],[46.502826,80.247247],[47.072455,80.559424],[44.846958,80.58981],[46.799139,80.771918],[48.318477,80.78401],[48.522806,80.514569],[49.09719,80.753986],[50.039768,80.918885],[51.522933,80.699726],[51.136187,80.54728]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[91.18107,78.7562,100.186655,81.2504],"geometry":{"type":"Polygon","coordinates":[[[99.93976,78.88094],[97.75794,78.7562],[94.97259,79.044745],[93.31288,79.4265],[92.5454,80.14379],[91.18107,80.34146],[93.77766,81.0246],[95.940895,81.2504],[97.88385,80.746975],[100.186655,79.780135],[99.93976,78.88094]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-96.70972,78.21533,-85.81435,81.25739],"geometry":{"type":"Polygon","coordinates":[[[-87.02,79.66],[-85.81435,79.3369],[-87.18756,79.0393],[-89.03535,78.28723],[-90.80436,78.21533],[-92.87669,78.34333],[-93.95116,78.75099],[-93.93574,79.11373],[-93.14524,79.3801],[-94.974,79.37248],[-96.07614,79.70502],[-96.70972,80.15777],[-96.01644,80.60233],[-95.32345,80.90729],[-94.29843,80.97727],[-94.73542,81.20646],[-92.40984,81.25739],[-91.13289,80.72345],[-89.45,80.509322],[-87.81,80.32],[-87.02,79.66]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-91.58702,76.17812,-61.85,83.23324],"geometry":{"type":"Polygon","coordinates":[[[-68.5,83.106322],[-65.82735,83.02801],[-63.68,82.9],[-61.85,82.6286],[-61.89388,82.36165],[-64.334,81.92775],[-66.75342,81.72527],[-67.65755,81.50141],[-65.48031,81.50657],[-67.84,80.9],[-69.4697,80.61683],[-71.18,79.8],[-73.2428,79.63415],[-73.88,79.430162],[-76.90773,79.32309],[-75.52924,79.19766],[-76.22046,79.01907],[-75.39345,78.52581],[-76.34354,78.18296],[-77.88851,77.89991],[-78.36269,77.50859],[-79.75951,77.20968],[-79.61965,76.98336],[-77.91089,77.022045],[-77.88911,76.777955],[-80.56125,76.17812],[-83.17439,76.45403],[-86.11184,76.29901],[-87.6,76.42],[-89.49068,76.47239],[-89.6161,76.95213],[-87.76739,77.17833],[-88.26,77.9],[-87.65,77.970222],[-84.97634,77.53873],[-86.34,78.18],[-87.96192,78.37181],[-87.15198,78.75867],[-85.37868,78.9969],[-85.09495,79.34543],[-86.50734,79.73624],[-86.93179,80.25145],[-84.19844,80.20836],[-83.408696,80.1],[-81.84823,80.46442],[-84.1,80.58],[-87.59895,80.51627],[-89.36663,80.85569],[-90.2,81.26],[-91.36786,81.5531],[-91.58702,81.89429],[-90.1,82.085],[-88.93227,82.11751],[-86.97024,82.27961],[-85.5,82.652273],[-84.260005,82.6],[-83.18,82.32],[-82.42,82.86],[-81.1,83.02],[-79.30664,83.13056],[-76.25,83.172059],[-75.71878,83.06404],[-72.83153,83.23324],[-70.665765,83.169781],[-68.5,83.106322]]]}},{"type":"Feature","properties":{"featurecla":"Land","scalerank":0,"min_zoom":0},"bbox":[-73.297,60.03676,-12.20855,83.64513],"geometry":{"type":"Polygon","coordinates":[[[-27.10046,83.51966],[-20.84539,82.72669],[-22.69182,82.34165],[-26.51753,82.29765],[-31.9,82.2],[-31.39646,82.02154],[-27.85666,82.13178],[-24.84448,81.78697],[-22.90328,82.09317],[-22.07175,81.73449],[-23.16961,81.15271],[-20.62363,81.52462],[-15.76818,81.91245],[-12.77018,81.71885],[-12.20855,81.29154],[-16.28533,80.58004],[-16.85,80.35],[-20.04624,80.17708],[-17.73035,80.12912],[-18.9,79.4],[-19.70499,78.75128],[-19.67353,77.63859],[-18.47285,76.98565],[-20.03503,76.94434],[-21.67944,76.62795],[-19.83407,76.09808],[-19.59896,75.24838],[-20.66818,75.15585],[-19.37281,74.29561],[-21.59422,74.22382],[-20.43454,73.81713],[-20.76234,73.46436],[-22.17221,73.30955],[-23.56593,73.30663],[-22.31311,72.62928],[-22.29954,72.18409],[-24.27834,72.59788],[-24.79296,72.3302],[-23.44296,72.08016],[-22.13281,71.46898],[-21.75356,70.66369],[-23.53603,70.471],[-24.30702,70.85649],[-25.54341,71.43094],[-25.20135,70.75226],[-26.36276,70.22646],[-23.72742,70.18401],[-22.34902,70.12946],[-25.02927,69.2588],[-27.74737,68.47046],[-30.67371,68.12503],[-31.77665,68.12078],[-32.81105,67.73547],[-34.20196,66.67974],[-36.35284,65.9789],[-37.04378,65.93768],[-38.37505,65.69213],[-39.81222,65.45848],[-40.66899,64.83997],[-40.68281,64.13902],[-41.1887,63.48246],[-42.81938,62.68233],[-42.41666,61.90093],[-42.86619,61.07404],[-43.3784,60.09772],[-44.7875,60.03676],[-46.26364,60.85328],[-48.26294,60.85843],[-49.23308,61.40681],[-49.90039,62.38336],[-51.63325,63.62691],[-52.14014,64.27842],[-52.27659,65.1767],[-53.66166,66.09957],[-53.30161,66.8365],[-53.96911,67.18899],[-52.9804,68.35759],[-51.47536,68.72958],[-51.08041,69.14781],[-50.87122,69.9291],[-52.013585,69.574925],[-52.55792,69.42616],[-53.45629,69.283625],[-54.68336,69.61003],[-54.75001,70.28932],[-54.35884,70.821315],[-53.431315,70.835755],[-51.39014,70.56978],[-53.10937,71.20485],[-54.00422,71.54719],[-55,71.406537],[-55.83468,71.65444],[-54.71819,72.58625],[-55.32634,72.95861],[-56.12003,73.64977],[-57.32363,74.71026],[-58.59679,75.09861],[-58.58516,75.51727],[-61.26861,76.10238],[-63.39165,76.1752],[-66.06427,76.13486],[-68.50438,76.06141],[-69.66485,76.37975],[-71.40257,77.00857],[-68.77671,77.32312],[-66.76397,77.37595],[-71.04293,77.63595],[-73.297,78.04419],[-73.15938,78.43271],[-69.37345,78.91388],[-65.7107,79.39436],[-65.3239,79.75814],[-68.02298,80.11721],[-67.15129,80.51582],[-63.68925,81.21396],[-62.23444,81.3211],[-62.65116,81.77042],[-60.28249,82.03363],[-57.20744,82.19074],[-54.13442,82.19962],[-53.04328,81.88833],[-50.39061,82.43883],[-48.00386,82.06481],[-46.59984,81.985945],[-44.523,81.6607],[-46.9007,82.19979],[-46.76379,82.62796],[-43.40644,83.22516],[-39.89753,83.18018],[-38.62214,83.54905],[-35.08787,83.64513],[-27.10046,83.51966]]]}}],"bbox":[-180,-90,180,83.64513]}

const atlas=tx(lienzo(4096,2048,(c,w,h)=>{
 c.fillStyle='#000';c.fillRect(0,0,w,h);c.fillStyle='#fff'
 for(let f of earthData.features){
  let poly=f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates
  for(let rings of poly){c.beginPath();for(let r of rings){r.forEach(([x,y],i)=>c[i?'lineTo':'moveTo']((x+180)/360*w,(90-y)/180*h));c.closePath()}c.fill('evenodd')}
 }
}))
atlas.colorSpace=T.NoColorSpace
let bola=new T.Group;space.add(bola)
let randomTexture=new T.DataTexture(Uint8Array.from({length:256*256},()=>rand()*256),256,256,T.RedFormat)
randomTexture.wrapT=randomTexture.wrapS=T.RepeatWrapping;randomTexture.magFilter=randomTexture.minFilter=T.LinearFilter;randomTexture.needsUpdate=true
const un={night:{value:0},noiseMap:{value:randomTexture},coast:{value:atlas},clockT:{value:0},rise:{value:0},fogLevel:{value:0},journey:{value:0},asp:{value:1},center:{value:new T.Vector2(.5,.5)},radius:{value:.31}}
const noiseGL=`
uniform sampler2D noiseMap;uniform float night,clockT,rise,asp,journey,fogLevel,radius;uniform vec2 center;
float noise(vec2 p){vec2 f=fract(p);return texture2D(noiseMap,(floor(p)+f*f*(3.-2.*f)+.5)/256.).x;}
float fbm(vec2 p){
 mat2 m=mat2(1.72,-1.19,1.19,1.72);float a=.51,s=0.;
 for(int i=0;i<7;i++){s+=a*noise(p);p=m*p+vec2(4.12,7.72);a*=.496;}
 return s;
}
`
const flatVS='varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}'
function layer(parent,shader,alpha){
 let mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:un,transparent:alpha,depthTest:false,depthWrite:false,vertexShader:flatVS,fragmentShader:noiseGL+'varying vec2 uv0;'+shader}))
 mesh.frustumCulled=false;mesh.renderOrder=alpha?1000:-999;parent.add(mesh);return mesh
}
layer(space,`
void main(){
 vec2 xy=(uv0-center)*vec2(asp,1.);
 float d=length(xy)-radius;
 vec2 p=uv0*vec2(asp,1.);
 float haze=fbm(p*2.1+vec2(clockT*.012,3.));
 vec3 col=mix(vec3(.027,.066,.153),vec3(.067,.29,.38),smoothstep(-.4,1.25,haze-.4*length(xy)));
 col+=vec3(.048,.169,.217)*exp(-1.92*length(xy))+.09*vec3(.94,.35,.53)*haze;
 col+=vec3(.208,.335,.391)*exp(-max(d,0.)*11.);
 col+=vec3(.73,.86,1.)*exp(-max(d,0.)*124.)*.36;
 col+=vec3(.11,.021,.054)*exp(-length(xy-vec2(-.45,radius)) * 1.8)*(1.-rise);
 vec2 sun=xy-vec2(-.45,sqrt(max(0.,radius*radius-.2025)));
 col+=vec3(1.,.72,.8)*(exp(-length(sun)*12.)+.62*exp(-length(sun*vec2(1.,12.))*6.))*(1.-rise);
 vec2 st=p*11.;vec2 cell=floor(st);float star=noise(cell*2.13);
 float dst=length(fract(st)-vec2(noise(cell+39.),noise(cell-7.)));
 col+=step(.80,star)*(.62+.3*sin(clockT*1.3+100.*star))*(.9*exp(-dst*108.)+.26*exp(-dst*33.));
 col=mix(col,col*vec3(.69,.29,.69)+vec3(.048,.008,.055)+vec3(.22,.039,.169)*pow(haze,2.)+vec3(.322,.132,.24)*exp(-max(d,0.)*37.),night);gl_FragColor=vec4(col,1.);
}`,false)
const globeVS=`
varying vec2 coords;varying vec3 normV;varying vec3 eye;varying vec3 nLocal;
void main(){coords=uv;nLocal=normal;normV=normalize(normalMatrix*normal);
 vec4 vp=modelViewMatrix*vec4(position,1.);eye=-vp.xyz;gl_Position=projectionMatrix*vp;}
`
const globeHeader=noiseGL+'uniform sampler2D coast; varying vec2 coords;varying vec3 normV; varying vec3 eye; varying vec3 nLocal;'
let sph=new T.SphereGeometry(1,192,128)
let planet=new T.Mesh(sph,new T.ShaderMaterial({uniforms:un,vertexShader:globeVS,fragmentShader:globeHeader+`
void main(){
 vec3 n=normalize(normV),v=normalize(eye);vec3 L=normalize(vec3(-.86,.92,.39));
 float f=clamp(dot(n,v),0.,1.);
 float a=texture2D(coast,coords).r;
 vec2 D=vec2(.00032,.00064);
 float b=texture2D(coast,coords+D).r,c=texture2D(coast,coords-D).r;
 float shore=(b-c)*.12;
 vec2 p=coords*vec2(630.,315.);
 float tex=fbm(p)*.087+noise(p*27.)*.026;
 float lam=smoothstep(-.49,1.,dot(n,L)+shore);
 vec3 sea=mix(vec3(.035,.087,.18),vec3(.052,.31,.398),lam);
 vec3 land=mix(vec3(.274,.252,.37),vec3(1.,.931,.90),lam);
 vec3 col=mix(sea,land,a)+shore+(tex-.048)*(.39+a);
 float spec=max(0.,dot(n,normalize(L+v)));
 col+=pow(spec,55.)*vec3(.57,.65,.74)*(1.-.81*a);
 col+=vec3(.09,.13,.22)*pow(1.-f,1.9);
 col+=vec3(.54,.65,.72)*pow(1.-f,4.35)*(.45+.66*lam);
 col+=vec3(.10,.15,.26)*smoothstep(.72,1.,1.-f);
 vec3 cercano=mix(vec3(.258,.473,.556),vec3(.956,.895,.873),a)+shore+(tex-.05)*.79;
 col=mix(mix(cercano,col*.82+vec3(.145,.16,.187),smoothstep(.48,.97,1.-f)),col,rise);
vec3 oceano=mix(vec3(.025,.038,.127),vec3(.171,.189,.44),lam);
 vec3 tierra=mix(vec3(.151,.105,.315),vec3(.675,.507,.649),lam);
 float filo=pow(1.-f,3.);
 vec3 nocturno=mix(oceano,tierra,a)+shore*.64+(tex-.05)*(.23+a*.78);
 // Grupos de luces fijos sobre los continentes. Los puntos giran con el atlas.
 float barrios=fbm(p*.239+19.);
 float red=noise(p*1.9);
 float calles=texture2D(noiseMap,(p*3.05+.5)/256.,0.).r;
 float franja=abs(texture2D(coast,coords+vec2(.004,.003)).r-texture2D(coast,coords-vec2(.004,.003)).r);
 float densidad=smoothstep(.455,.78,barrios+.145*franja+.114*red);
 float ciudad=a*densidad*(1.-smoothstep(.29,.44,abs(coords.y-.54)));
 nocturno+=vec3(1.,.47,.123)*ciudad*(.13+.41*red*red+1.64*smoothstep(.595,.927,calles));
 nocturno+=vec3(.36,.321,.89)*filo+vec3(.74,.371,.273)*pow(1.-f,7.)*(.37+lam);
 col=mix(col,nocturno,night);

 gl_FragColor=vec4(col,1.);
}`}))
bola.add(planet)
const mist=new T.Mesh(sph,new T.ShaderMaterial({uniforms:un,vertexShader:globeVS,transparent:true,depthWrite:false,fragmentShader:globeHeader+`
void main(){
 vec3 n=normalize(normV),v=normalize(eye);
 vec2 p=vec2(atan(nLocal.z,nLocal.x),nLocal.y)*vec2(4.8,9.)+vec2(9.,1.);
 p+=vec2(.32*fbm(p*1.31),.39*fbm(p*1.53+27.)+.48*sin(p.x*1.31)+.15*nLocal.z);
 float m=fbm(p+vec2(.013*clockT,0.));m=mix(m,fbm(vec2(nLocal.z*6.,nLocal.y*8.)+19.),smoothstep(.45,.905,-nLocal.x/max(.0001,length(nLocal.xz))));
 float lane=exp(-pow(abs(nLocal.y+.265+.075*sin(nLocal.x*7.+nLocal.z*5.))*3.7,2.));
 float al=smoothstep(.417,.76,m+lane*.117)*(.31+.71*lane);
 al*=smoothstep(0.,.24,dot(n,v))*(1.-.7*smoothstep(.05,.22,nLocal.y));
 float s=smoothstep(-.35,.8,dot(n,normalize(vec3(-1.,.74,.67))));
 gl_FragColor=vec4(mix(vec3(.76,.645,.875),vec3(1.,.985,.995),s)+.2*(m-.5),al*(1.-.76*night));
}`}))
mist.scale.setScalar(1.021);mist.renderOrder=2;bola.add(mist)
const cloudPass=new T.Scene
layer(cloudPass,`
void main(){
 vec2 st=(uv0-.5)*vec2(asp,1.);
 float dens=0.,borde=0.;
 for(int i=0;i<3;i++){
  float k=float(i),q=clamp((journey-k*.21)*1.77,0.,1.);
  float peso=smoothstep(.0,.31,q)*(1.-smoothstep(.64,1.,q));
  vec2 p=st*(1.45+6.2*q)+vec2(k*31.+.39*q+clockT*(.016+k*.007),k*17.-.26*q);
  float m=fbm(p+vec2(.38*noise(p*1.66),.45*noise(p+17.)));
  float a=smoothstep(.34,.71,m+length(st)*.069);
  dens+=peso*a;
  borde+=peso*(m-.51);
 }
 vec3 col=mix(vec3(.937,.945,.962),vec3(.227,.261,.47),night)+borde*.37;
 float total=mix(min(.96,dens*.87),1.,fogLevel);
 gl_FragColor=vec4(col,total);

}`,true)
function gl(lat,lon){let a=lat*pi/180,b=lon*pi/180;return new T.Vector3(cos(a)*cos(b),sin(a),-cos(a)*sin(b))}
const origen=gl(4.74,-74.1),beacon=new T.Group()
beacon.position.copy(origen).multiplyScalar(1.005);beacon.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),origen);bola.add(beacon)
const rutaGrupo=new T.Group();bola.add(rutaGrupo)
let rutas=[],rings=[]
for(let i=0;i<4;i++)obj(0,lit(i%2?0xfb84ba:0x087eae),0,.001*i,0,.064,.002,.064,0,.28*i,0,beacon)
obj(2,lit(0xedf9ff),0,.009,0,.043,.01,.043,0,0,0,beacon)
obj(3,mat(0xfff3eb),0,.057,0,.022,.093,.022,0,0,0,beacon)
for(let i=0;i<4;i++)obj(2,lit(i%2?0xff80a4:0xffffff),0,.038+i*.018,0,.018-i*.004,.005,.018-i*.004,0,0,0,beacon)
obj(1,lit(0xffffff),0,.105,0,.009,.009,.009,0,0,0,beacon)
for(let i=0;i<3;i++)rings.push(obj(new T.RingGeometry(.91,1,96),lit(0xfeebff,{transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),0,.013,0,1,1,1,pi/2,0,0,beacon))
for(let [u,v] of [[37,127],[46,2],[51,-1],[19,-99],[-34,-58],[40,-74],[36,140],[-23,-47],[64,-151],[34,-119]]){
 let a=gl(u,v),len=a.distanceTo(origen),points=Array.from({length:121},(_,i)=>origen.clone().lerp(a,i/120).normalize().multiplyScalar(1.01+(.21+.13*len)*sin(i*pi/120)))
 let line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0xffdbf3,transparent:true,opacity:.6,depthWrite:false}));rutaGrupo.add(line)
 let dot=obj(1,lit(0xffffff),0,0,0,.014,.014,.014,0,0,0,rutaGrupo)
 let aura=new T.Sprite(new T.SpriteMaterial({map:radial,color:0xff96dd,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));aura.scale.setScalar(.114);rutaGrupo.add(aura)
 rutas.push([points,dot,aura,line])
}
let aro=new T.Group,rotura=new T.Group;space.add(aro);aro.add(rotura)
space.add(new T.HemisphereLight(0xfff6fc,0x778dd3,1.87))
let sol=new T.DirectionalLight(0xffebdf,2.96);sol.position.set(-5,5,3);space.add(sol)
const porcelana=mat(0xffe7dc,{roughness:.51}),corte=mat(0xfab2ca)
const tinte=new T.Color(0x363366)
function dintel(g,x,y,w,h){return obj(0,porcelana,x,y,0,w,h,.32,0,0,0,g)}
dintel(aro,-.94,0,.177,3.1);dintel(aro,0,-1.47,1.79,.17);dintel(aro,.94,-.615,.177,1.88);dintel(aro,-.41,1.47,1.02,.17)
dintel(rotura,.94,1,.177,1.11);dintel(rotura,.594,1.47,.526,.17)
let trozos=[]
for(let i=0;i<17;i++){
 let s=.016+rand()**2*.094
 let v=obj(0,i%4===0?corte:porcelana,i<10?.2+.52*rand():.99+rand()*.4,i<10?1.43+rand()*.42:.28+rand()*.36,rand()*.6-.3,s,s,s,rand(),rand(),rand(),aro)
 trozos.push([v,v.position.clone()])
}
function orbita(p,t){
const z=S(34.81,36.15,p),e=S(36.34,37.28,p),end=S(37.17,38.26,p),show=S(36.4,37.28,p)
 const extra=short?Math.max(0,2.61/(.84*w/h)-4.2):0
 let dist=1.155+.30*z+(2.045+extra)*e+.89*end
 cam.position.set(0,0,dist);cam.lookAt(0,0,0);cam.fov=42
 const focal=1/(2*Math.tan(21*pi/180)),radius=focal/Math.sqrt(dist*dist-1)
 const subida=S(35.14,36.24,p),cambio=S(36.32,37.17,p)
 // Resolver la inclinación a partir de la altura deseada de la baliza y del limbo.
 const base=.51+(short?.166:.244)*S(35.24,35.99,p)
 const horizonte=.37*subida-.61*(1-subida)
 const centro=base+(radius+horizonte-base)*S(35.08,35.82,p)
 const k=(centro-base)/focal
 const inclinacion=Math.asin(cl(k*dist/(1.005*Math.hypot(1,k))))-Math.atan(k)
 let cy=centro*(1-cambio)+.5*cambio,cx=.483+.092*S(35.62,36.18,p)*(1-cambio)+.017*cambio
 cx-=.033*mx*(.35+.65*subida);cy-=.026*my*(.35+.65*subida)
 un.center.value.set(cx,1-cy);un.radius.value=radius;un.asp.value=w/h;un.clockT.value=t;un.rise.value=show
 if(p<36.95)spaceTime=t
 let spin=reduced?0:Math.max(0,t-spaceTime-3)*.129
 porcelana.color.setHex(0xffe7dc).lerp(tinte,noche);corte.color.setHex(0xfab2ca).lerp(tinte,noche*.84)
 bola.rotation.set(.0827-inclinacion*(1-cambio)-.307*cambio+tilt*e,-.2775+(.025+angle+spin)*e,.046*e,'YXZ')
 mist.rotation.y=t*.006
 beacon.scale.setScalar(.135+.36*subida+.505*show)

 rings.forEach((o,i)=>{let phase=(t*.58+i/3)%1;o.scale.setScalar(.028+phase*.083);o.material.opacity=(1-phase)**2*.96})
 rutaGrupo.visible=show>.01
 rutas.forEach(([path,o,halo,line],i)=>{let f=(t*.19+i*.19)%1;line.material.opacity=.51+.15*sin(t+i);line.geometry.setDrawRange(0,Math.ceil(121*show));o.visible=halo.visible=f<show;o.position.copy(path[Math.floor(f*120)]);halo.position.copy(o.position)})
 aro.visible=show>0
 aro.position.set(-.07,.163,-1.01);aro.scale.setScalar(.82+.103*show)
 aro.rotation.set(.08+.024*sin(t*.34),-.66+.065*cos(t*.21)+mx*.072,-.36+.34*end+.047*cos(t*.38),'YXZ')
 rotura.position.set(.024+.034*sin(t*.46),.05+.15*end+.06*cos(t*.49),.13+.16*end);rotura.rotation.set(-.12,.17,-.26*end)
 trozos.forEach(([o,b],i)=>{o.rotation.set(t*.44+i,t*.53-i,t*.38);o.position.copy(b);o.position.y+=.068*sin(t*.89+i);o.position.z+=.16*cos(i+t*.52)})
 return [cx,cy]
}

$('names').innerHTML=nombres.map((n,i)=>'<span data-n="'+i+'">'+n+'<sup>'+pad(i+1)+'</sup></span>').join(',  ')
const track=[
[5.8,0,1.157,.563,0,1.157,0,50,.5,.5],
[6.6,.16,1.31,1.12,0,1.12,0,53,.5,.5],
[7.37,1.53,1.74,3.05,0,1.31,-.61,59,.5,.5],
[8.24,4.294,2.352,5.11,-.485,1.901,-1.645,58,.5,.5],
[8.79,4.524,2.39,5.37,-.52,1.897,-1.726,58,.5,.5],
[9.105,2.82,2.361,4.94,-.69,1.49,-1.269,54,.503,.502],
[9.31,2.34,2.385,4.37,-.716,1.43,-1.12,53,.502,.497],
[9.606,.595,2.468,3.26,-.901,1.066,-.12,51,.525,.5],

[10.09,-1.537,2.018,2.14,-2.031,.864,-.058,44,.5,.5],
[10.36,-1.698,2.06,1.985,-2.065,.865,-.04,43,.5,.5],


[10.84,-1.32,1.69,1.65,-3.62,1.14,-3.46,56,.54,.506],
[11.52,-1.07,1.82,1.51,-2.24,2.16,-4.86,54,.743,.5],
[13.64,-1.16,1.81,1.35,-2.24,2.16,-4.86,54,.741,.498],

[14.06,-1.54,1.60,.65,-2.24,2.16,-4.86,52,.597,.503],
[14.34,-1.64,1.61,.96,-.23,2.42,-4.86,51.5,.5,.5],
[14.59,-.89,1.67,1.33,2.34,2.37,-4.42,54,.513,.5],
[14.88,-.01,1.70,1.45,5.22,2.36,-4.73,54,.498,.5],
[15.37,2.28,1.74,1.43,7.81,2.7,-1.41,52,.699,.472],
[16.32,2.46,1.76,1.34,7.81,2.7,-1.41,53,.704,.47],


[17.59,3.94,1.46,.59,5.36,1.77,-3.48,56,.612,.477],
[18.26,3.34,1.38,1.11,5.36,1.82,-3.48,53,.621,.457],
[20.22,4.27,1.4,1.23,5.36,1.82,-3.48,53,.657,.427],
[20.93,3.63,1.58,-.13,1.72,1.725,-4.22,50,.706,.5],
[21.61,3.06,1.63,-.43,1.72,1.725,-4.22,50,.706,.5],
[22.39,1.422,1.427,-1.213,1.72,1.726,-4.22,53,.696,.478],
[27.8,1.934,1.483,-1.393,1.72,1.726,-4.22,52,.701,.481],
[28.19,-.71,2.026,-5.03,-6.73,1.8,-5.15,61,.583,.48],
[28.57,1.74,2.39,-.56,-3.89,1.71,-4.21,65,.505,.5],
[28.77,1.99,2.062,4.28,-1.39,1.81,-2.47,66,.5,.5],
[28.98,2.25,2.26,9.1,1.95,2,3.9,65,.5,.5],
[29.58,6.7,4.39,24.55,0,4.83,4.5,51,.673,.517],
[29.96,12.1,7.53,37.51,0,9.41,4.5,51,.718,.516],
[31.31,12.9,7.82,38.89,0,9.52,4.5,50,.714,.516],
[31.88,7.43,12.33,40.59,-4.74,11.04,5.6,53,.541,.51],
[32.23,7.13,24.33,48.61,-3,8.34,8,56,.524,.52],
[32.72,7.42,76.51,56.2,1.35,1.6,21,58,.507,.473],
[33.12,5.76,129.9,54.75,4,-1,19.35,56,.5,.483],
[33.9,1.91,168,27.73,3,0,12,53,.5,.5],

[35.1,-8,338,21,0,0,4,47,.5,.5]]
let w,h,short,fin=38.3,target=0,pos=0,mx=0,my=0,px=innerWidth/2,py=innerHeight/2,rx=px,ry=py,cat=innerWidth*.837,dir=1,over=-1,hoverName=-1,active=-1,chosen=-1,fil=-1,drag=false,dx=0,dy=0,angle=0,tilt=0,last=0,scrollMax,innerH,heroH,offsetBadge
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,testing=location.search.includes('test')
const panel=$('panel'),form=$('consulta')
for(let [id,nom,opciones] of [['servicios','Servicios',['Video','Talleres','Ilustración','Animación','Diseño web','Otro']],['presupuesto','Presupuesto',['Hasta $2 M','$2 a $5 M','$5 a $10 M','Más de $10 M','Por definir']]]){
 for(let valor of opciones){
  let l=document.createElement('label'),i=document.createElement('input')
  i.name=nom;i.type=id==='servicios'?'checkbox':'radio';i.value=valor
  l.append(i,valor);$(id).append(l)
 }
}
for(let trigger of document.querySelectorAll('#empezar,#sello,.ctas small:first-child')){
 trigger.setAttribute('role','button');trigger.tabIndex=0;trigger.setAttribute('aria-label','Empezar un proyecto');trigger.setAttribute('aria-haspopup','dialog')
 trigger.onclick=()=>{drag=false;panel.showModal();document.documentElement.style.overflow='hidden';$('estado').textContent='';document.body.classList.remove('cursor')}
 trigger.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trigger.click()}}
}
$('cerrar').onclick=()=>panel.close()
panel.onclose=()=>{document.documentElement.style.overflow=''}
panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()}
function carta(){
 const d=new FormData(form)
 return 'Hola, Turistea.\n\n'+Array.from(new Set(d.keys())).map(k=>[k,d.getAll(k).map(v=>v.trim()).filter(Boolean).join(', ')]).filter(a=>a[1]).map(a=>a.join(' · ')).join('\n')
}
form.onsubmit=e=>{
 e.preventDefault()
 $('estado').textContent='Confirma el envío en tu correo. Si no se abre, copia la consulta.'
 location.href='mailto:turisteawithus@gmail.com?subject=Nuevo%20proyecto%20Turistea&body='+encodeURIComponent(carta())
}
$('copiar').onclick=async()=>{
 try{await navigator.clipboard.writeText(carta());$('estado').textContent='Consulta copiada.'}
 catch{let a=$('resumen');a.hidden=false;a.value=carta();a.select();$('estado').textContent='Selecciona Copiar o pulsa Ctrl+C.'}
}
form.oninput=()=>{$('resumen').hidden=true;$('estado').textContent=''}
const lente=$('lente'),canales=[$('cR'),$('cG'),$('cB')]
$('campo').setAttribute('href',lienzo(192,192,(c,w,h)=>{
 let d=c.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let a=(x-96)/96,b=(y-96)/96,r=Math.hypot(a,b),e=(1-S(.06,.99,r))
  d.data.set([127.5-195*a*e,127.5-195*b*e,128,255],(y*w+x)*4)
 }
 c.putImageData(d,0,0)
}).toDataURL())
let fuerza=0
function efectoRaton(dt){
 const v=Math.hypot(px-rx,py-ry)
 fuerza+= (cl(v/66)-fuerza)*(1-Math.exp(-26*dt))
 lente.style.transform='translate3d('+(rx*.4+px*.6-96)+'px,'+(ry*.4+py*.6-96)+'px,0)'
 if(!reduced&&fuerza>.01&&!panel.open&&document.body.classList.contains('cursor')){
  lente.style.display='block';canales.forEach((c,i)=>c.setAttribute('scale',String(Math.round(fuerza*(62+i*7)))))
 }else lente.style.display='none'
}
gto.innerHTML+='<svg id="dormido" viewBox="0 0 90 68"><g fill="#ffab59"><ellipse cx="39" cy="43" rx="35" ry="20"/><path d="M50 49L51 22L61 33L73 31L83 21L84 49Q70 66 50 49"/></g><path d="M14 29l5 10m5-14 4 11m7-12 3 11m21-1 1 5m7-5 1 5" fill="none" stroke="#cc672b" stroke-width="3"/><path d="M56 44q3 4 6 0m11-1q4 4 6-1m-14 6h4l-2 2Z" fill="none" stroke="#512736" stroke-width="2"/><path d="M12 47Q15 62 51 58" fill="none" stroke="#f39644" stroke-width="9" stroke-linecap="round"/></svg>'
let gatoY=0,saltos=[]
function medirSaltos(){
 const art=document.querySelector('article')
 const altoEnArticulo=n=>{let alto=0;while(n&&n!==$('inner')){alto+=n.offsetTop;n=n.offsetParent}return alto}
 const borde=Math.max(36,(w-art.offsetWidth)/2-32)
 saltos=[[0,short?.819:.632,heroH*.5],[.26,short?.19:.364,heroH*.5]]
 for(let [selector,der,alto] of [['article h1',false,.51],['.team',true,.42],['article h2',false,.53],['article aside',true,.49],['.twins',false,.45],['#lab',true,.39],['#lab li:nth-child(9)',true,.51],['#log',false,.46],['#log li:nth-child(10)',false,.49],['#convoca',true,.5],['article hr',false,.61]]){
  const box=document.querySelector(selector)
  let piso=altoEnArticulo(box)-2,p=5.82*(piso-alto*h)/innerH
  if(p>saltos.at(-1)[0]+.131&&p<5.5)saltos.push([p,der?1-borde/w:borde/w,piso])
 }
}
gto.addEventListener('pointerenter',()=>gto.classList.add('habla'))
gto.addEventListener('pointerleave',()=>gto.classList.remove('habla'))
function seguirGato(p,t,dt,y){
 let dormir=p>=5.78,mini=short?.55:Math.min(.696,h*.00117)
 let dest=Math.max(73,w*.079),top=Math.min(95,Math.max(short?70:81,h*.121))
  if(!short&&p>33.5){const ir=pulse(33.56,34.67,36.71,37.6,p);top+=(.706*h-top)*ir;dest+=(.068*w-dest)*ir}
 if(!dormir){
  const puntos=[...saltos,[5.78,dest/w,innerH+top]]
  let i=0;while(puntos[i+1][0]<p)i++
  let a=puntos[i],b=puntos[i+1],k=S(a[0],b[0],p)
  dest=w*(a[1]+k*(b[1]-a[1]))
  top=Math.min(h-24,Math.max(77,a[2]+k*(b[2]-a[2])-y-61*sin(pi*k)))
 }
 let delta=dest-cat
 if(Math.abs(delta)>3)dir=Math.sign(delta)
 const f=testing||reduced||!gatoY?1:1-Math.exp(-dt*9)
 cat+=delta*f;gatoY+=(top-gatoY)*f
 const moving=Math.abs(delta)>4&&!dormir
 gto.classList.toggle('walk',moving);gto.classList.toggle('sleep',dormir)
 gto.style.transform='translate('+(cat-42)+'px,'+(gatoY-65-(moving?Math.abs(sin(t*12))*5:0))+'px) scale('+((dormir?1:dir)*mini)+','+mini+')'
 $('cola').setAttribute('transform','rotate('+sin(t*4)*25+' 32 47)');$('pies').setAttribute('transform','rotate('+(moving?sin(t*15)*8:0)+' 47 48)')
 op('huella',1);op('gato',1-.98*pulse(33.6,33.81,34.35,34.61,p)-.98*pulse(36.8,37.06,37.38,37.59,p));gto.classList.toggle('izquierda',dir<0&&!dormir);if(!gto.dataset.voz||gto.classList.contains('habla'))gto.dataset.voz=dormir?'Zzz…':p<1?'¡Vamos!':'¡Mira!'
}

lente.style.backdropFilter='url(#cristalCursor)'

let vuelta=location.search.includes("test")?Math.max(1,Math.min(3,parseInt(new URLSearchParams(location.search).get("vuelta"))||1)):1,retorno=0,modoNoche=false,noche=0
// El movimiento de la página ya incorpora la dirección del gesto táctil.
// Se ignoran los rebotes breves, los saltos del menú y los cambios de tamaño.
function controlCodigo(){
 let sentido=1,acumulado=0,ultimo=-Infinity,hasta=Infinity,desdeRoja=-Infinity
 let nivel=0,origen=0,cambio=0,meta=0,retrocesoActivo=false
 function amplitud(t){
  const u=cl((t-cambio)/(meta?.63:.55))
  return origen+(meta-origen)*u*u*(3-2*u)
 }
 function mover(delta,t,umbral){
  if(!delta)return
  if(t-ultimo>.35)acumulado=0
  ultimo=t
  if(Math.sign(delta)===sentido){acumulado=0;return}
  acumulado+=Math.abs(delta)
  if(acumulado<umbral)return
  sentido=-sentido;acumulado=0
  hasta=t+(sentido<0?.52:.32)
 }
 return {
  mover,
  retrocede:()=>sentido<0,
  pulso(t){desdeRoja=t},
  valor(t){
   if(t>=hasta)retrocesoActivo=sentido<0
   const objetivo=Number(retrocesoActivo||t-desdeRoja<2.38)
   nivel=amplitud(t)
   if(meta!==objetivo){cambio=t;origen=nivel;meta=objetivo}
   return nivel
  },
  limpiar(){retrocesoActivo=false;sentido=1;acumulado=0;ultimo=desdeRoja=-Infinity;hasta=Infinity;nivel=origen=meta=cambio=0}
 }
}
const codigoViaje=controlCodigo()
const roja=$('roja'),pista=$('pista'),lugar=new T.Vector3(),foco=new T.Vector2(.5,.5)
let antes=0,inicioCodigo=-Infinity,inicioSala=-Infinity
let inicioPista=-Infinity,flotando=false,avisoDado=false,visibleDesde=null
function cancelarCodigo(){
 codigoViaje.limpiar()
 inicioCodigo=inicioPista=-Infinity;visibleDesde=null;flotando=false
 roja.hidden=pista.hidden=true
}
function tomarRoja(t){
 if(t-inicioCodigo<2.95)return
 codigoViaje.pulso(t);inicioCodigo=t;avisoDado=true;inicioPista=-Infinity
 foco.set((lugar.x+1)*.5,(lugar.y+1)*.5)
 roja.hidden=pista.hidden=true
}
roja.onclick=()=>{tomarRoja(last);if(testing){codigoViaje.valor(last);frame(Number(location.hash.slice(1)),last+.78)}}
roja.onpointerenter=()=>flotando=true
roja.onpointerleave=()=>flotando=false
function capsula(p,t){
 const alFrente=p>=16.88&&p<18.42
 if(p<15.96||p>21.2)avisoDado=false
 antes=p
 const alzar=Math.max(S(0,.63,t-inicioPista)*Number(Number.isFinite(inicioPista)),1-S(0,.42,t-inicioCodigo))
 fichas.forEach((o,i)=>{
  const vuelo=i?0:alzar
  o.rotation.set(.56+.18*cos(t*1.7+i),.29*sin(t*1.4+i),i?1.21:.84+.18*sin(t*1.7))
  o.position.y=1.413+.058*sin(t*2.1+i)+.326*vuelo
  o.scale.setScalar(1+vuelo*.32)
 })
 let accesible=p>15.27&&p<20.75&&t-inicioCodigo>=2.95&&!panel.open&&!indiceT.open&&!retorno
 if(accesible){
  cam.updateMatrixWorld()
  fichas[0].getWorldPosition(lugar).project(cam)
  accesible=lugar.z<1&&lugar.z>0&&Math.abs(lugar.x)<.976&&Math.abs(lugar.y)<.94
 }
 const mostrar=accesible&&alFrente&&!testing&&!reduced&&!codigoViaje.retrocede()&&!avisoDado
 if(!mostrar){visibleDesde=null;inicioPista=-Infinity}
 else{
  if(visibleDesde===null)visibleDesde=t
  if(t-visibleDesde>.32&&!Number.isFinite(inicioPista))inicioPista=t
 }
 roja.hidden=!accesible
 if(!accesible){pista.hidden=true;flotando=false;return}
 const x=(1+lugar.x)*w/2,y=(1-lugar.y)*h/2
 roja.style.transform='translate3d('+(x-24)+'px,'+(y-24)+'px,0)'
 const decir=Number.isFinite(inicioPista)
 pista.hidden=!(decir||flotando||document.activeElement===roja)
 if(!pista.hidden){
  const ancho=Math.min(w-32,short?211:245),izq=Math.max(16,Math.min(w-ancho-16,x-ancho*.54)),debajo=y<190
  pista.style.width=ancho+'px'
  pista.style.setProperty('--punta',Math.max(18,Math.min(ancho-18,x-izq))+'px')
  pista.classList.toggle('debajo',debajo)
  pista.style.transform='translate3d('+izq+'px,'+(debajo?y+37:y-37)+'px,0) translateY('+(debajo?'0':'-100%')+')'
 }
 if(decir&&t-inicioPista>1.16)tomarRoja(t)
}

// Cada línea del título se descubre por separado y conserva el ajuste del navegador.
const tituloSala=document.querySelector('#about h2'),bloquesSala=Array.from(document.querySelectorAll('.cuatro p,#datos span'))
const palabrasSala=tituloSala.textContent.trim().split(/\s+/).map(palabra=>{
 let caja=document.createElement('span'),texto=document.createElement('span')
 texto.textContent=palabra;caja.append(texto);return caja
})
tituloSala.replaceChildren(...palabrasSala.flatMap(el=>[el,' ']))
function medirTexto(){
 let fila=-1,alto=-1
 for(let el of palabrasSala){
  if(el.offsetTop!==alto){fila++;alto=el.offsetTop}
  el.linea=fila
 }
}
function presentarSala(p,t,ab){
 if(!ab){inicioSala=-Infinity;return}
 if(!Number.isFinite(inicioSala))inicioSala=t
 const reloj=testing||reduced?3:t-inicioSala
 for(const el of palabrasSala){
  let demora=.045+el.linea*.143
  el.firstChild.style.transform='translateY('+((1-S(demora,demora+.5,reloj))*113)+'%)'
 }
 for(const [i,el] of bloquesSala.entries()){
  let demora=.18+i*.085,f=S(demora,demora+.36,reloj)
  el.style.opacity=f;el.style.transform='translateY('+((1-f)*2.55)+'vh)'
 }
}

const luna=$('luna'),volver=$('volver')
$('vuelta').textContent='↻ VUELTA '+pad(vuelta)
function cambiarLuz(){
 modoNoche=!modoNoche
 document.body.classList.toggle('noche',modoNoche)
 luna.setAttribute('aria-pressed',String(modoNoche))
 luna.title=modoNoche?'Cambiar a día':'Cambiar a noche'
 if(testing)frame(Number(location.hash.slice(1)),12)
}
luna.onclick=cambiarLuz
const foto=tx(lienzo(1024,640,()=>{}))
let quiereVolver=false,ultimaY=0
function otraVuelta(){
 if(retorno||(panel.open||indiceT.open))return

 quiereVolver=true
 if(testing){cancelarCodigo();vuelta++;quiereVolver=false;location.hash='8.52'}
}
addEventListener('touchstart',e=>ultimaY=e.touches[0].clientY,{passive:true})
addEventListener('touchend',e=>{
 if(!(panel.open||indiceT.open)&&pos>38.25&&performance.now()-ended>720&&ultimaY-e.changedTouches[0].clientY>42)otraVuelta()
},{passive:true})

volver.onclick=otraVuelta
addEventListener('keydown',e=>{
 if((panel.open||indiceT.open)||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='Escape'){cancelarCodigo();avisoDado=true;if(testing)frame(Number(location.hash.slice(1)),12)}
 else if((e.key==='ArrowDown'||e.key==='PageDown')&&pos>38.25&&performance.now()-ended>720)otraVuelta()
})
addEventListener('wheel',e=>{
 if((panel.open||indiceT.open)||e.ctrlKey)return
 if(retorno){e.preventDefault();return}
 if(pos>38.25&&e.deltaY>0&&performance.now()-ended>720){e.preventDefault();otraVuelta()}
},{passive:false})
const letrasVerdes=tx(lienzo(256,256,c=>{
 c.fillStyle='#000';c.fillRect(0,0,256,256)
 c.fillStyle='white';c.font='bold 27px Mono';c.textAlign='center'
 const abc='TURISTEA01BOGOTA23456789SUBA+/<>=*#@%?COLOMBIAABCDEFGHKLMNPQXYZ•'
 for(let i=0;i<64;i++)c.fillText(abc[i%abc.length],16+i%8*32,26+32*Math.floor(i/8))
}))
const lluviaGL=`
 uniform sampler2D letras;
 float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 vec2 lluvia(vec2 p,float t){
  vec2 id=floor(p);
  float v=hash21(vec2(id.x,7.));
  float fase=fract(id.y/42.+t*(.136+.34*v)+v*18.);
  float simbolo=floor(64.*hash21(id+floor(t*2.+v*4.)));
  vec2 uv=(vec2(mod(simbolo,8.),7.-floor(simbolo/8.))+fract(p))/8.;
  float signo=texture2D(letras,uv).r;
  return vec2(signo*(.07+.93*pow(1.-fase,5.)),signo*step(fase,.025));
 }
`
const codigo={value:letrasVerdes},tiempoFX={value:0}
const arcoDia=arco.material,arcoCodigo=new T.ShaderMaterial({
 uniforms:{letras:codigo,t:tiempoFX},
 vertexShader:'varying vec2 pos;void main(){pos=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:lluviaGL+`
 varying vec2 pos; uniform float t;
 void main(){vec2 l=lluvia(pos*vec2(12.,10.),t);
 gl_FragColor=vec4(vec3(.01,.061,.04)+l.x*vec3(.09,.95,.53)+l.y*.53,1.);}`
})
const barrido=new T.Scene,bufferFX=new T.WebGLRenderTarget(1,1),pixel=new T.Vector2()
const efecto=new T.ShaderMaterial({
 uniforms:{foco:{value:foco},orb:{value:0},letras:codigo,t:tiempoFX,mapa:{value:bufferFX.texture},px:{value:pixel},porcion:{value:0},tam:{value:new T.Vector2()}},
 depthTest:false,depthWrite:false,vertexShader:flatVS,fragmentShader:lluviaGL+`
 varying vec2 uv0;
 uniform sampler2D mapa;
 uniform float t,porcion,orb;
 uniform vec2 px,tam,foco;
 vec3 muestra(vec2 d){return sqrt(max(vec3(0.),texture2D(mapa,uv0+px*d).rgb));}
 void main(){
  vec3 src=muestra(vec2(0.));
  vec2 coord=uv0*tam;
  vec2 celda=floor(coord/12.);
  float radio=length(max(foco,1.-foco)*tam)+.12*tam.y;
  float umbral=clamp(.89*length(celda*12.-tam*foco)/radio+.11*hash21(celda),0.,1.);
  float k=smoothstep(umbral*.879,umbral*.879+.121,porcion);
  vec3 dx=muestra(vec2(1.,0.))-muestra(vec2(-1.,0.));
  vec3 dy=muestra(vec2(0.,1.))-muestra(vec2(0.,-1.));
  float lineas=length(dx)+length(dy);
  float halo=length(src-muestra(vec2(2.5,2.5)))+length(src-muestra(vec2(-2.5,-2.5)));
  vec2 lluvia1=lluvia(coord/vec2(9.,12.),t);
  vec2 lluvia2=lluvia(coord/vec2(6.,8.)+8.,t*.63);
  float valor=.034+.79*smoothstep(.037,.84,lineas)+.16*halo+.41*lluvia1.x+.23*lluvia2.x;
  valor*=.83+.17*sin(coord.y*2.41);
  vec3 col=vec3(.002,.019,.013)+src.g*vec3(.007,.062,.025)+vec3(.12,.95,.56)*valor+vec3(.51,.71,.55)*lluvia1.y;
  gl_FragColor=vec4(mix(mix(pow(src,vec3(.91)),src*src,orb),col,k),1.);
 }`
})
const pantallaFX=new T.Mesh(new T.PlaneGeometry(2,2),efecto)
pantallaFX.frustumCulled=false;barrido.add(pantallaFX)
function dibujarEscena(p,t,sp){
 const fx=S(5.85,6.46,p)*codigoViaje.valor(t)
 efecto.uniforms.orb.value=sp?1:0
 tiempoFX.value=reduced?0:t
 arco.material=fx>.5?arcoCodigo:arcoDia
 document.body.classList.toggle('matrix',fx>.47)
 if(fx<.001){mundo3D(p,t,sp);return}
 const factor=Math.min(renderer.getPixelRatio(),1.25,Math.sqrt(1600000/(w*h)))
 bufferFX.setSize(Math.round(w*factor),Math.round(h*factor))
 pixel.set(1.19/bufferFX.width,1.19/bufferFX.height)
 efecto.uniforms.tam.value.set(w,h);efecto.uniforms.porcion.value=fx
 renderer.setRenderTarget(bufferFX);mundo3D(p,t,sp)
 renderer.setRenderTarget(null);renderer.render(barrido,cam)
}
function mundo3D(p,t,sp){renderer.render(sp?space:room,cam)
 if(p>33.2&&p<35.31){
  un.fogLevel.value=pulse(33.68,34.28,34.46,34.98,p);un.asp.value=w/h;un.clockT.value=reduced?0:t;un.journey.value=(p-33.2)/2.11
  renderer.autoClear=false;renderer.render(cloudPass,cam);renderer.autoClear=true
 }
 if(p>34.18&&p<37.08)volar(p,t,noche)

}

// Poses interiores y exteriores en un solo sistema mundial.
for(const pose of track)if(pose[0]<=27.8)pose.splice(1,6,...alFrente(...pose.slice(1,7)))
const ritmo=[[0,0],[5.82,5.82],[8.886,9.2],[9.433,11.42],[10.9,13.25],[14.1,16.69],[15.37,18.29],[22.39,25.61],[27.8,31.52],[28.98,33.07],[29.96,34.55],[31.31,36.13],[32.23,37.91],[33.12,39.47],[34.39,40.92],[36.15,42.96],[38.3,45.24]]
function convertirValor(v,origen){
 const i=1-origen
 let j=1;while(j<ritmo.length-1&&v>ritmo[j][origen])j++
 let a=ritmo[j-1],b=ritmo[j]
 return a[i]+(b[i]-a[i])*cl((v-a[origen])/(b[origen]-a[origen]))
}
function leerRecorrido(){return convertirValor(ritmo.at(-1)[1]*scrollY/Math.max(1,scrollMax),1)}
function pixeles(p){return scrollMax*convertirValor(p,0)/ritmo.at(-1)[1]}

function resize(){
 const tramoAnterior=scrollMax>0?target:null
 w=innerWidth;h=innerHeight;short=w/h<1.15
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.45,Math.sqrt(2050000/w/h)));renderer.setSize(w,h,false);renderer.shadowMap.needsUpdate=true
 innerH=$('inner').offsetHeight-h;heroH=$('hero').offsetHeight;offsetBadge=(w-$('inner').querySelector('article').offsetWidth)/2-7
 $('longitud').style.height=Math.round(Math.max(innerH,5*h)+h*(ritmo.at(-1)[1]-4.82))+'px'
 scrollMax=document.documentElement.scrollHeight-h
 // Conservar la sección al girar el teléfono o redimensionar la ventana.
 if(tramoAnterior!==null)scrollTo(0,pixeles(tramoAnterior))
 target=leerRecorrido()
 medirSaltos()
 medirTexto()
}
resize();addEventListener('resize',resize)
addEventListener('scroll',()=>{
 const anterior=pixeles(target)
 target=leerRecorrido()
 // Comparar con el destino anterior equivale a medir el scroll real. Los
 // enlaces internos fijan el destino antes de mover la página.
 const delta=pixeles(target)-anterior
 if(target>5.79&&Math.abs(delta)>.8&&!testing&&!reduced&&!retorno&&!panel.open&&!indiceT.open){
  codigoViaje.mover(delta,performance.now()*.001,Math.min(65,Math.max(32,h*.058)))
  if(codigoViaje.retrocede()&&last-inicioCodigo>3)foco.set(.5,.5)
 }
 over=hoverName=-1;document.body.classList.remove('sobre')
},{passive:true})
let urbanLight=false,ended=0,spaceTime=0

addEventListener('pointermove',e=>{
 if((panel.open||indiceT.open))return;px=e.clientX;py=e.clientY
 if(drag){angle+=(px-dx)*.006;tilt=Math.min(.92,Math.max(-.92,tilt+(py-dy)*.006));dx=px;dy=py}
 if(e.pointerType!=='mouse')return
 if(!document.body.classList.contains('cursor')){rx=px;ry=py}document.body.classList.add('cursor')
 let row=e.target.closest('[data-j]'),name=e.target.closest('[data-n]')
 over=row?Number(row.dataset.j):-1;hoverName=name?Number(name.dataset.n):-1
 document.body.classList.toggle('sobre',!!(row||name||e.target.closest('#gato,nav *,#sello,.sub,#roja')||pos>35.6))
 
})
addEventListener('pointerdown',e=>{if((panel.open||indiceT.open)||e.target.closest("button,#sello,#empezar"))return;if(pos>35.4){drag=true;dx=e.clientX;dy=e.clientY}else if(e.pointerType==='touch'){let n=e.target.closest('[data-n]'),j=e.target.closest('[data-j]');if(n)hoverName=Number(n.dataset.n);if(j)over=Number(j.dataset.j)}})
addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false)
addEventListener('mouseout',e=>{if(!e.relatedTarget){document.body.classList.remove('cursor');over=hoverName=-1}})
const timeB=new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false})
function reloj(){document.querySelector('time').textContent='BOGOTÁ　'+timeB.format(new Date())}
reloj();setInterval(reloj,1000)
function op(id,v){let s=$(id).style;s.visibility=v<.001?'hidden':'visible';s.opacity=v}
function seleccion(p){
 let i=hoverName>=0?hoverName:Math.floor(cl((p-18.38)/1.88)*14.99)
 if(i!==chosen){
 chosen=i;traje(i);$('nom').textContent=nombres[i];$('nn').textContent=pad(i+1)+' / 15';$('rol').innerHTML='<b>PERSONAJE '+pad(i+1)+'</b>'+roles[i]
 Array.from($('names').children).forEach((n,k)=>n.classList.toggle('act',i===k))
 $('nom').animate([{opacity:0,transform:'translateY(.1em)'},{opacity:1,transform:'translateY(0)'}],{duration:185})
 }
 let r=cl((p-22.45)/5.31),j=over<0?Math.floor(r*17.999):over
 if(j!==active){
 tv.prev.value=ps[Math.max(active,0)];inicioTV=active<0||testing?-5:last;active=j;$('pn').textContent=pad(j+1)+' / 18';$('pmeta').textContent=jobs[j]+' — '+years[j];$('pdesc').textContent=des[j]
 Array.from($('roll').children).forEach((n,k)=>n.classList.toggle('act',j===k))
 }
 $('roll').style.transform='translateY('+((.88-r*(short?12:9.8))*(short?4.85:6.55))+'vh)'
}
const directoSuba=document.documentElement.hasAttribute('data-plaza')
const vistasSuba=[
 ['Subida 147',[-29.71,-4.06,84.81,-30.9,.18,6.14,61]],
 ['Subida 146C Bis',[44.95,-4.16,85.4,44.1,.77,12.9,60]],
 ['Perfil de Suba',[85,39.4,52,-22.5,.2,28,62]],
 ['Plaza',[8.1,90,67,7.12,0,35,60]],
 ['Desde la sala',[-3.2,2.1,-1.75,-3.49,1.81,6.31,67]],
 ['Turistea',[4.58,3.58,21.04,-.64,3.91,4.84,41]],
 ['Desde la puerta',[1.94,1.84,5.84,6,-1.39,32,64]],
 ['Parque',[9.2,53.24,78,7.5,-1.72,42.6,69]],
 ['Jardines',[25.2,-4.59,76.29,13.64,-.58,47.41,75]],
 ['Palmas',[-21.31,-2.52,54.19,5.78,-1.97,61.16,67]],
 ['Bogotá',[-10.93,.14,38.79,-11.79,5.62,20.31,64]],
 ['Escaleras 147',[-33.57,5.81,-29.29,-37.05,6.57,-44.3,63]],
 ['Giro a la 89',[-37.48,41.2,-26.7,-36.35,5.4,-41.9,60]],

 ['Iglesia',[-13.9,7.55,31.48,-16.4,12.79,5.4,64]],
 ['Portada',[-12.4,3.44,17.73,-16.4,6.72,5.41,68]],
 ['Calle 147',[-33.9,9.56,25.89,-25.49,10.3,-1.76,73]],
 ['Cruce en T',[43.6,37.74,24.72,44.1,1.02,13.54,60]],
 ['Alcaldía',[38.72,-2.61,70.31,50.62,-2.68,56.19,62]],
 ['Participación',[-23.01,-1.81,55.6,-35.65,-4.23,65.57,63]],
 ['Cultura',[-48.01,4.56,17.84,-54.4,2.68,6.89,60]],
 ['Andén',[29.6,2.77,13.86,-7.55,.78,6.67,51]],
 ['Gradería',[2.2,-1.55,44.1,-2,3.2,12.2,65]],
 ['Pendiente',[-24.11,-2.9,61.6,-40.65,-.7,33.98,66]],
 ['Curva',[-33,33.11,3.71,-31,1.33,-22.84,63]],
 ['Carrera 91',[1.6,44.1,50.14,3.9,-4.57,88,67]],
 ['Colegio',[9,92,42,15,0,-13,58]],
 ['Manzana larga',[105,94,50,102,0,-1,62]],
 ['Carrera 90',[42.94,1.58,12.23,75,2.81,11.98,65]],
 ['Muro del colegio',[75.2,1.29,11.52,102.6,1.86,12.35,61]],
 ['Descargue',[110.3,2.29,8.98,119.3,.63,17.3,55]],
 ['Canastas',[124.73,1.24,12.22,126.29,-.21,17.63,55]],
 ['Calle 146B',[135.54,6.12,2.52,139.33,-.68,23.65,65]]
]
vistasSuba.unshift(vistasSuba.splice(3,1)[0])
let vistaSuba=0,selectorSuba
if(directoSuba){
 selectorSuba=document.createElement('select')
 selectorSuba.id='puntosSuba'
 selectorSuba.setAttribute('aria-label','Vista de la plaza')
 for(let [i,[nombre]] of vistasSuba.entries())selectorSuba.add(new Option(nombre,i))
 selectorSuba.onchange=()=>{cancelarCodigo();vistaSuba=Number(selectorSuba.value);pos=target=antes=32.564;scrollTo(0,pixeles(pos));selectorSuba.blur()}
 document.body.appendChild(selectorSuba)
}
function encuadreSuba(p){
 if(!directoSuba)return null
 const ver=p>31.94&&p<33.58
 selectorSuba.hidden=!ver
 if(vistaSuba&&Math.abs(p-32.564)>.033){vistaSuba=0;selectorSuba.value='0'}

 return ver&&(vistaSuba||Math.abs(p-32.564)<.033)?vistasSuba[vistaSuba][1]:null
}

// Índice de escenas con postales renderizadas desde la propia maqueta.
const indiceT=$('indiceT'),abrirIndice=$('abrirIndice'),cerrarIndice=$('cerrarIndice')
const lugares=[
 ['Inicio','Donde empieza el viaje',0,[.1,2.51,4.26,-.78,1.42,-1.34,52]],
 ['Quiénes somos','El Rincón, Suba',12.28,[-1.49,1.83,1.45,-2.39,2.23,-4.86,54]],
 ['Filosofía','Aprender haciendo',15.83,[-1.68,2.14,2.01,-2.02,.86,-.03,43]],
 ['Equipo','Detrás de la cámara',19.17,null],
 ['Proyectos','Historias del barrio',22.54,[2.8,1.98,-1.68,1.73,1.54,-4.12,48]],
 ['Contacto','El estudio en Suba',30.55,[11.7,9.33,35.67,-.41,9.61,4.66,51]],
 ['Hablemos','De Suba al mundo',38.27,[-14,42.1,48.3,-7,6,14,58]]
]
let postalActiva=-1,cierreIndice=false
const postales=[],fotosIndice=$('fotosIndice'),listaIndice=$('listaIndice')
function pintarPostal(i){
 const canvas=postales[i],cfg=lugares[i][3]
 if(!cfg||canvas.dataset.luz===String(modoNoche))return
 const [x,y,z,X,Y,Z,fov]=cfg,W=canvas.width,H=canvas.height
 const camara=new T.PerspectiveCamera(fov,W/H,.04,410)
 const pose=i<5?alFrente(x,y,z,X,Y,Z):[x,y,z,X,Y,Z];camara.position.set(...pose.slice(0,3));camara.lookAt(...pose.slice(3))
 const rt=new T.WebGLRenderTarget(W,H,{colorSpace:T.SRGBColorSpace,depthBuffer:true})
 const objetos=[sky,fachada,lejos,movilidad,actor],antes=objetos.map(g=>g.visible)
 const anterior=renderer.getRenderTarget(),fondo=room.background
 try{
  sky.visible=true;fachada.visible=lejos.visible=movilidad.visible=i>=5;actor.visible=false
  room.background=new T.Color(modoNoche?0x192541:0xc6dfe9)
  renderer.setRenderTarget(rt);renderer.render(room,camara)
  const data=new Uint8Array(W*H*4);renderer.readRenderTargetPixels(rt,0,0,W,H,data)
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(W,H)
  for(let k=0;k<H;k++)pixels.data.set(data.subarray(k*W*4,(k+1)*W*4),(H-1-k)*W*4)
  ctx.putImageData(pixels,0,0);canvas.dataset.luz=String(modoNoche)
 }finally{
  renderer.setRenderTarget(anterior);rt.dispose();room.background=fondo;objetos.forEach((g,j)=>g.visible=antes[j])
 }
}
function destacar(i,real=true){
 listaIndice.classList.toggle('seleccion',real)
 for(let [j,b] of Array.from(listaIndice.children).entries())b.classList.toggle('elegida',real&&j===i)
 if(i===postalActiva)return
 postalActiva=i
 requestAnimationFrame(()=>{
  if(i!==postalActiva||!indiceT.open)return
  pintarPostal(i)
  for(let [j,f] of postales.entries())f.classList.toggle('activa',i===j)
  $('nPostal').textContent=pad(i+1)+' / 07'
  $('postalT').style.setProperty('--angulo',[5,-4,3,-3,4,-5,0][i]+'deg')
  $('postalT').style.setProperty('--salto',(i-3)*1.27+'vh')
 })
}
function ocultarIndice(ir){
 if(cierreIndice||!indiceT.open)return
 cierreIndice=true;indiceT.classList.remove('abierto');abrirIndice.setAttribute('aria-expanded','false')
 if(typeof ir==='number'){
  vistaSuba=0;if(selectorSuba)selectorSuba.value='0'
  retorno=0;quiereVolver=false;cancelarCodigo();avisoDado=false;over=hoverName=-1
  pos=target=antes=ir;scrollTo(0,pixeles(ir));if(testing)frame(ir,12)
 }
 setTimeout(()=>{
  indiceT.close();cierreIndice=false;document.documentElement.style.overflow=''
  if(ir==='consulta')$('empezar').click()
  else abrirIndice.focus({preventScroll:true})
 },reduced?0:635)
}
for(let [i,[nombre,pista,destino,camera]] of lugares.entries()){
 const boton=document.createElement('button');boton.type='button';boton.style.setProperty('--i',i)
 boton.innerHTML='<small>('+pad(i+1)+')</small><span>'+nombre+'</span><small>'+pista+'</small>'
 boton.onpointerenter=()=>destacar(i);boton.onfocus=()=>destacar(i)
 boton.onclick=()=>ocultarIndice(destino)
 listaIndice.append(boton)
 const postal=document.createElement(camera?'canvas':'img')
 if(camera){postal.width=414;postal.height=462}else{postal.src=url('equipo.webp');postal.alt=''}
 postales.push(postal);fotosIndice.append(postal)
}
listaIndice.onpointerleave=()=>destacar(Math.max(0,postalActiva),false)
abrirIndice.onclick=()=>{
 if(indiceT.open||panel.open)return
 drag=false;document.body.classList.remove('cursor')
 document.documentElement.style.overflow='hidden'
 abrirIndice.setAttribute('aria-expanded','true')
 indiceT.showModal();cerrarIndice.focus({preventScroll:true});postalActiva=-1
 $('luzIndice').setAttribute('aria-pressed',String(modoNoche))
 destacar(0,false)
 requestAnimationFrame(()=>indiceT.classList.add('abierto'))
}
indiceT.oncancel=e=>{e.preventDefault();ocultarIndice()}
cerrarIndice.onclick=()=>ocultarIndice()
$('irPlaza').onclick=()=>ocultarIndice(32.564)
$('inicioIndice').onclick=()=>ocultarIndice(0)
$('luzIndice').onclick=()=>{cambiarLuz();$('luzIndice').setAttribute('aria-pressed',String(modoNoche));setTimeout(()=>{if(indiceT.open)pintarPostal(postalActiva)},430)}
for(let boton of indiceT.querySelectorAll('[data-consulta]'))boton.onclick=()=>ocultarIndice('consulta')
indiceT.onpointermove=e=>{
 $('cursorIndice').style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0)'
}

function frame(p,t){
 let dt=Math.max(.001,Math.min(.073,t-last||.017));last=t
 noche=testing||reduced?Number(modoNoche):noche+(Number(modoNoche)-noche)*(1-Math.exp(-dt*6))
 if(Math.abs(noche-Number(modoNoche))<.002)noche=Number(modoNoche)
 if(p<6.03)document.body.classList.remove('matrix')
 if(p<38.25)ended=performance.now()
 if(p<37.89)quiereVolver=false
 if(p<5.79){antes=p;cancelarCodigo()}

 let pre=p<6.03&&!(p>=5.8&&vuelta>1),sp=p>=34.39,y=innerH*cl(p/5.82),out=S(5.82,6.53,p)
 document.body.classList.toggle('pre',pre);document.body.classList.toggle('claro',y<heroH-56);document.body.classList.toggle('globo',p>=35.82)
 document.body.classList.toggle("mapaAlto",p>=34.96&&p<36.64)
 document.body.classList.toggle("calleVista",p>29&&p<32);document.body.classList.toggle("panorama",p>31.33&&p<33.97)
 $('inner').style.transform='translate3d(0,'+(-y)+'px,0)'
 let b=S(.04,.55,p);$('insignia').style.transform='translate('+b*(w*.024+22-offsetBadge-(short?46:61))+'px,'+b*(y-heroH+22+h*.0295)+'px) scale('+(1-b*(short?.5:.61))+')'
 op('insignia',pre?1:0);op('marca',pre?0:1);if(pre&&p>5.82){op('insignia',1-S(5.82,5.95,p))}
 $('papel').style.transform='scale('+(1-out*.54)+')';op('papel',1-S(6.49,6.64,p))
 if(vuelta>1&&p>=5.8&&p<6.71){op('papel',0);op('insignia',0);op('marca',1)}
 $('progreso').style.transform='scaleX('+p/fin+')'
 let br=pulse(6.97,7.7,8.775,9.06,p);op('rompe',br)
 document.querySelectorAll('#rompe span').forEach((n,i)=>n.style.transform='translateY('+(1-S(6.94+i*.18,7.73+i*.17,p)-S(8.73+i*.059,9.014+i*.059,p))*114+'%)')
 let ab=pulse(10.98,11.44,13.64,14.06,p),a=pulse(14.84,15.34,16.29,16.91,p),c=pulse(17.04,17.52,18.09,18.31,p),d=pulse(20.41,20.78,21.59,22.09,p),people=pulse(18.31,18.53,20.22,20.41,p),pr=pulse(22.09,22.4,27.9,28.46,p),ct=pulse(29.34,29.93,31.35,31.79,p)
 op('about',ab);op('filo',a+c+d);op('casting',people);op('lista',pr);op('det',pr);op('contact',ct);op('barrio',directoSuba&&Math.abs(p-32.564)<.033?0:pulse(32.42,32.9,33.45,33.95,p));if(p>32.36&&p<34)$('barrio').style.translate='0 '+((1-S(32.42,32.94,p)-S(33.45,33.95,p))*6)+'vh';op('mundo',S(37.09,37.83,p));if(p>36.95)$('mundo').style.translate='0 '+((1-S(37.09,37.83,p))*4.3)+'vh'
 const rotuloSala=pulse(9.012,9.12,9.32,9.479,p)
 op('sala',rotuloSala);op('sombraSala',rotuloSala)
 $('fraseSala').style.transform='translateY('+((1-rotuloSala)*107)+'%)'
 if($('subruta').dataset.ciclo!==String(vuelta)){$('subruta').dataset.ciclo=vuelta;$('subruta').lastChild.textContent=vuelta>1?' FUERA DE CADA MARCO, OTRO MARCO.':' ROMPE ESQUEMAS, DIMENSIONES, LÍMITES.'}op('subruta',pulse(7.55,7.99,8.805,9.021,p))
 tipografiaAltura(p,t)

 presentarSala(p,t,ab)

 $('ft').style.clipPath='inset(0 0 '+(1-a-c-d)*100+'% 0)'
 document.documentElement.style.setProperty('--pct',100*cl(p<16.94?(p-15)/1.63:p<20.4?(p-17)/1.33:(p-20.49)/1.45)+'%')
 op('velo',Math.max(.12*br,ab*(short?1:.815),a,pulse(17.04,17.52,27.9,28.46,p),ct,pulse(32.4,32.85,33.67,34,p)*.09))
 let j=p<16.94?0:p<20.4?1:2
 if(j!==fil){fil=j;$('ft').innerHTML=filosofia[j][0];$('fp').textContent=filosofia[j][1];$('fnum').textContent='NUESTRA FILOSOFÍA　 /　0'+(j+1);$('fh').textContent=['01　ESCUCHAR AL BARRIO','02　EXPLORAR OTRAS VOCES','03　HACER Y COMPARTIR'][j];document.documentElement.style.setProperty('--pct',((j+1)/3*100)+'%')}
 let stage=p<6?1:p<28.9?2:p<31.83?3:p<34.39?4:5
 Array.from($('tics').children).forEach((n,k)=>n.classList.toggle('on',k+1===stage))
 
 rx+=(px-rx)*(1-Math.exp(-10.3*dt));ry+=(py-ry)*(1-Math.exp(-10.3*dt));mx+=(rx/w-.5-mx)*.06;my+=(ry/h-.5-my)*.06
 $('point').style.transform='translate('+px+'px,'+py+'px)';$('ring').style.transform='translate('+rx+'px,'+ry+'px)'
 seguirGato(p,t,dt,y);efectoRaton(dt)

 $('pieLuz').style.opacity=String(pulse(5.88,6.03,11.03,11.45,p));if(p<5.79)return
 seleccion(p)
 if(p<32){ponerMonitor(p,t);movil.rotation.y=.53*sin(t*.55);menus.forEach((g,i)=>g.visible=i===(vuelta-1)%3);libreta.material.map=libretas[(vuelta-1)%3]}
 let k=0;while(k<track.length-2&&track[k+1][0]<p)k++
 let l=track[k],r=track[k+1],q=cl((p-l[0])/(r[0]-l[0])),v=.3*q+.7*q*q*(3-2*q)
 let [,x,yc,z,X,Y,Z,fov,fx,fy]=l.map((n,i)=>n+(r[i]-n)*v)
 if(p>=13.64&&p<15.37||p>=28.57&&p<33.9){
  const antes=track[k-1],despues=track[k+2],paso=r[0]-l[0]
  const pendiente=(a,b,c,i)=>{
   const u=(b[i]-a[i])/(b[0]-a[0]),v=(c[i]-b[i])/(c[0]-b[0])
   return u*v>0?2*u*v/(u+v):0
  }
  ;[,x,yc,z,X,Y,Z,fov,fx,fy]=l.map((n,i)=>{
   const a=l[0]===13.64?0:pendiente(antes,l,r,i)
   const b=r[0]===15.37?0:pendiente(l,r,despues,i)
   return n+(r[i]-n)*q*q*(3-2*q)+paso*q*(1-q)*((1-q)*a-q*b)
  })
 }
 actor.visible=p>18.03&&p<22.13;let m=pulse(6.4,7.1,31,33,p)*(reduced?0:1)
 let textOn=Math.max(ab,a,pulse(17.04,17.52,27.9,28.46,p),ct)
 if(!short){fx+=cl((1.8-w/h)*.14)*ct;fov+=Math.min(16,Math.max(0,(1.84-w/h)*25))*ct}
 if(short){fx+=(.5-fx)*textOn;fy+=(.245-fy)*textOn;fov+=Math.min(50,(1.15-w/h)*75)*(.52+.48*textOn)}
 if(short){
  const plaza=pulse(29.02,29.96,31.31,32.06,p)
  fx+=.15*plaza;fy+=.04*plaza
  fov+=Math.max(0,.49-w/h)*82*plaza
  const vertical=cl((.83-w/h)/.37),salaMovil=pulse(7.07,8.06,8.86,9.44,p),comidaMovil=pulse(9.43,10.13,10.31,10.85,p)
  fov+=vertical*(salaMovil*9+comidaMovil*21)
  fx+=vertical*(salaMovil*.235-comidaMovil*.02)
 }
 if(!short){const amplia=cl((w/h-1.56)/.65)*pulse(7.11,8.12,8.89,9.082,p);fx+=amplia*.036;fy-=amplia*.071;fov-=amplia*3.6}
 if(short){
   const volarPlaza=pulse(31.44,31.94,33.14,33.84,p)
   fx+=.029*volarPlaza;fy-=.065*volarPlaza
   fov+=volarPlaza*cl((.75-w/h)*3)*14
 }
 if(short){let taller=pulse(8.88,9.085,9.325,9.73,p);fy-=.105*taller;fx+=.104*taller;fov+=taller*11}
 else{const pano=cl((w/h-1.65)/.56)
  const mesaAmplia=pulse(9.01,9.14,9.31,9.665,p)
  fov-=pano*mesaAmplia*4.3
  fy-=mesaAmplia*.036
  fx+=mesaAmplia*.034*pano
  fx+=.028*(1-pano)*ab;fov-=pano*pulse(10.86,11.57,13.62,14.45,p)*3.75
 }
 const toma=encuadreSuba(p)
 if(toma){[x,yc,z,X,Y,Z,fov]=toma;fx=fy=.5;m=0;if(short)fov+=Math.max(0,1-w/h)*49}
 cam.position.set(x+mx*.22*m,yc+my*.145*m,z);cam.lookAt(X,Y,Z);fx-=mx*.068*m;fy-=my*.058*m;cam.fov=fov;cam.aspect=w/h
 // Retirar el primer plano con el giro para mantener completo el borde de la mesa.
 primerPlano.position.y=-1.14*pulse(10.68,11.44,15.93,16.98,p)
 sky.visible=(p>6.34&&p<14.64||p>27.84)&&p<34.4
 lejos.visible=p>28.08
 fachada.visible=p>27.84&&p<34.4
 movilidad.visible=sky.visible
 if(!sp){
  iluminar(noche,p);for(let m of arcosLit)m.emissiveIntensity=noche*1.26
  if(sky.visible)trafico(reduced?5.7:t,noche)
  if(p<15)vaporMesa(reduced?2:t)
 }else un.night.value=noche
 if(!sp||!spaceTime)spaceTime=t
 if(fachada.visible!==urbanLight){
  urbanLight=fachada.visible
  let sz=urbanLight?83:19
  Object.assign(sun.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,far:urbanLight?330:85})
  sun.shadow.camera.updateProjectionMatrix();sun.position.set(...(urbanLight?[45,129,114]:[16,24,16]))
  renderer.shadowMap.needsUpdate=true
 }
 if(sp){
 ;[fx,fy]=orbita(p,t)
 }else{
 room.fog.density=.011-.004*S(28.45,30,p)-.0058*S(31,33,p)
 relojA.rotation.z=-t*pi/30;if(p<28.82)infinito(t);arcoDia.uniforms.time.value=t
 actor.position.y=1.727+.033*sin(t*2.7);actor.rotation.z=.015*sin(t*1.6)

  actor.rotation.y=.66*(1-S(18.03,18.53,p));actor.scale.x=1.28*S(18.03,18.49,p)
 }
 const altCam=toma?Math.max(0.1,yc-(z>28&&z<77.2&&x>-25.8&&x<40.84?RS.plaza(x,z):RS.nivel(RS.desdeMundo(z)))):yc;let alt=sp?Math.round(1480+970*S(34.39,35.15,p)+23542*S(35.8,38.3,p)).toLocaleString('de-DE')+' KM':(altCam*(toma?1:1+2.3*S(32,33.1,p))).toFixed(2).replace('.',',')+' M'
 $('alt').textContent='FRAME 0'+stage+'/05　'+(short?'':'—　'+['PÁGINA','OFICINA','ESTUDIO','PLAZA DE SUBA','TIERRA'][stage-1]+'　 ALT '+alt+(w>1050?'　 4.74° N  74.10° O':''))
 cam.setViewOffset(w,h,(.5-fx)*w,(.5-fy)*h,w,h);cam.updateProjectionMatrix()
 capsula(p,t)
 macScreen.material.map=p<6.64?sheet:lap;macScreen.material.color.setRGB(1-.82*noche,1-.78*noche,1-.69*noche)
if(vuelta>1&&p>5.79){
  macScreen.material.map=foto;macScreen.material.color.setScalar(1)
  const llenar=1-S(5.82,6.64,p)
  macScreen.scale.x=.875+llenar*Math.max(0,.548*w/h-.875)
  macScreen.scale.y=.548+llenar*Math.max(0,.875*h/w-.548)
 }

 if(p<6.71){
  cam.updateMatrixWorld()
  let cellW=Math.min(.875,.548*w/h),cellH=Math.min(.548,.875*h/w)
  let plane=new T.Matrix4().set(cellW/w,0,0,-cellW/2,0,-cellH/h,0,1.157+cellH/2,0,0,1,.0215,0,0,0,1)
  let pix=new T.Matrix4().set(w/2,0,0,w/2,0,-h/2,0,h/2,0,0,1,0,0,0,0,1)
  let map=pix.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(estudio.matrix).multiply(plane).elements
  let norm=map[15],mix=S(5.82,6.15,p)
  let arr=map.map((v,i)=>(i%5===0?1-mix:0)+mix*v/norm)
  arr[2]=arr[6]=arr[14]=arr[8]=arr[9]=arr[11]=0;arr[10]=1
  $('papel').style.transform='matrix3d('+arr.join(',')+')'
 }
 dibujarEscena(p,t,sp)
if(quiereVolver&&sp&&!(panel.open||indiceT.open)){
  const conCodigo=codigoViaje.valor(t)>.001
  if(conCodigo)renderer.render(space,cam)
  let c=foto.image.getContext('2d')
  c.drawImage(renderer.domElement,0,0,1024,640);c.fillStyle='#fff';c.font='65px Instrument';c.fillText("Let’s talk.",31,236)
  c.font='bold 19px Geist';c.fillText('Turistea',26,41)
  c.font='10px Mono';c.fillText('DE SUBA AL MUNDO',30,149);c.fillText('EMPEZAR UN PROYECTO     +    MENU',790,30)
  c.fillStyle='#ffb2c8';c.beginPath();c.arc(932,384,51,0,pi*2);c.fill();c.fillStyle='#1d2746';c.font='41px Geist';c.fillText('→',913,397)
  foto.needsUpdate=true
  if(conCodigo)dibujarEscena(p,t,sp)
  vuelta++;cancelarCodigo();avisoDado=false;drag=false;angle=tilt=0
  $('vuelta').textContent='↻ VUELTA '+pad(vuelta)
  quiereVolver=false;retorno=performance.now();volver.blur()
  pos=target=5.82;scrollTo(0,pixeles(pos))
 }

}
function ciclo(ms){
 let diff=target-pos;pos+=diff*(reduced?1:1-Math.exp(-Math.min(.082,Math.max(.003,ms/1000-last))*5.3))
 if(Math.abs(diff)<.0009)pos=target
if(retorno){
  const f=reduced?1:cl((ms-retorno)/3120)
  pos=target=5.82+(8.52-5.82)*S(0,1,f)
  if(f===1){retorno=0;cancelarCodigo();scrollTo(0,pixeles(pos))}
 }

 frame(pos,ms/1000);requestAnimationFrame(ciclo)
}
traje(0);infinito(0);renderer.render(room,cam);renderer.shadowMap.needsUpdate=true;ready=true
if(!testing&&(location.hash==='#plaza'||document.documentElement.hasAttribute('data-plaza'))){
 pos=target=antes=document.documentElement.hasAttribute('data-plaza')?32.564:31.918
 scrollTo(0,pixeles(pos))
 $('carga').style.display='none'
}
if(testing){$('carga').style.display='none';window.probar=p=>frame(p,12);frame(Number(location.hash.slice(1))||0,12);addEventListener('hashchange',()=>frame(Number(location.hash.slice(1)),12))}else requestAnimationFrame(ciclo)
