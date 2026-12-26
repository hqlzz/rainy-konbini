import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const renderer=new T.WebGLRenderer({antialias:true,alpha:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,10,-10,.1,100)
document.body.append(renderer.domElement)
const ctl=new OrbitControls(camera,renderer.domElement)
ctl.target.set(0,1.95,0);camera.position.set(14,16,27)
Object.assign(ctl,{enableDamping:true,minZoom:.72,maxZoom:6,minPolarAngle:.22,maxPolarAngle:1.52})
function resize(){
 let a=innerWidth/innerHeight,h=Math.max(6.95,10.35/a)
 Object.assign(camera,{left:-h*a,right:h*a,top:h,bottom:-h})
 camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(innerWidth,innerHeight)
}
onresize=resize;resize()
let seed=233,rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const pi=Math.PI,V=T.Vector3,ink=0x12152e,iron=0x526080,silver=0xa1b4cc,teal=0x00cfbf,red=0xff5255,milk=0xffeece
const parts=[],edges=[],cube=new T.BoxGeometry(),solid=new T.MeshBasicMaterial({vertexColors:true})
function put(g,m,x,y,z,p=scene){
 const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o
}
function shape(g,x,y,z,w,h,d,c,line=true){
 const o=new T.Mesh(g);o.position.set(x,y,z);o.scale.set(w,h,d);parts.push([o,c,line]);return o
}
function b(x,y,z,w,h,d,c,line=Math.min(w,h,d)>.045){return shape(cube,x,y,z,w,h,d,c,line)}
function cylinder(x,y,z,r,h,c,n=16){return shape(new T.CylinderGeometry(r,r,h,n),x,y,z,1,1,1,c,r>.07)}
function rod(a,b,r,c,n=8){
 let u=new V(...a),v=new V(...b),mid=u.clone().lerp(v,.5),o=cylinder(...mid.toArray(),r,u.distanceTo(v),c,n)
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return o
}
function hoop(x,y,z,r,t,c){return shape(new T.TorusGeometry(r,t,6,32),x,y,z,1,1,1,c,false)}
function bake(){
 const gs=[]
 for(let [o,col,line] of parts){
 o.updateMatrix();let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix)
 if(line){let e=new T.EdgesGeometry(g,30);edges.push(...e.attributes.position.array)}
 let n=g.attributes.normal,c=new T.Color(col),arr=[]
 for(let i=0;i<n.count;i++){
 let f=typeof col==='string'?1:.73+.26*n.getY(i)-.22*n.getX(i)+.13*n.getZ(i)
 arr.push(c.r*f,c.g*f,c.b*f)}
 g.setAttribute('color',new T.Float32BufferAttribute(arr,3));g.deleteAttribute('uv');g.deleteAttribute('normal');gs.push(g)
 }
 put(mergeGeometries(gs),solid,0,0,0)
 let e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(edges,3))
 scene.add(new T.LineSegments(e,new T.LineBasicMaterial({color:0x090d25,transparent:true,opacity:.54})))
 parts.length=0
}
function tex(w,h,draw){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h)
 let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
function face(x,y,z,w,h,map,a=0,p=scene){
 let o=put(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.02}),x,y,z,p)
 o.rotation.y=a;return o
}
function txt(g,s,x,y,size,c,max=9999){
 g.fillStyle=c;g.font='1000 '+size+'px "Arial Black","Meiryo","Microsoft YaHei",sans-serif';g.textBaseline='middle';g.textAlign='center';g.fillText(s,x,y,max)
}
function label(s,bg,fg='#fff',w=512,h=128){return tex(w,h,g=>{g.fillStyle=bg;g.fillRect(0,0,w,h);txt(g,s,w/2,h*.53,h*.71,fg,w*.92)})}
const halo=tex(128,128,g=>{let l=g.createRadialGradient(64,64,0,64,64,64);[1,.52,.14,0].forEach((v,i)=>l.addColorStop([0,.16,.49,1][i],'rgba(255,255,255,'+v+')'));g.fillStyle=l;g.fillRect(0,0,128,128)})
function glow(x,y,z,w,h,color,opacity=.5){
 let o=new T.Sprite(new T.SpriteMaterial({map:halo,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));o.position.set(x,y,z);o.scale.set(w,h,1);scene.add(o);return o
}
function shade(x,y,z,w,d,opacity=.85){
 let o=face(x,y,z,w,d,halo);o.rotation.x=-pi/2;Object.assign(o.material,{opacity,depthWrite:false});o.material.color.set(0x08071e);return o
}
function cat(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 g.fillStyle='#ff5341';g.beginPath();g.arc(0,0,49,0,7);g.fill()
 g.fillStyle='#fffadf';g.beginPath();g.moveTo(-35,0);g.lineTo(-32,-32);g.lineTo(-14,-20);g.lineTo(14,-20);g.lineTo(32,-32);g.lineTo(35,0);g.bezierCurveTo(46,41,-46,41,-35,0);g.fill()
 g.strokeStyle='#152443';g.lineWidth=4;g.lineCap='round'
 for(let i of [-1,1]){g.beginPath();g.arc(i*16,3,5,pi,2*pi);g.stroke();g.beginPath();g.arc(i*4,10,4,0,pi);g.stroke()}
 g.restore()
}
const logo=tex(1200,160,g=>{
 g.fillStyle='#fffedb';g.fillRect(0,0,1200,160)
 for(let y of [0,133]){g.fillStyle='#00d2ba';g.fillRect(0,y,1200,27);g.fillStyle='#ff5746';g.fillRect(0,y?122:31,1200,7)}
 g.fillStyle='#fffedb';g.fillRect(288,0,615,160);cat(g,365,80,1.42)
 txt(g,'にゃんマート',658,68,80,'#11344d',437);txt(g,'N Y A N   M A R T    •    2 4 H',660,128,24,'#029f94')
})
const beacon=tex(512,560,g=>{
 g.fillStyle='#fffaca';g.fillRect(0,0,512,560);cat(g,256,175,3.14)
 txt(g,'にゃんマート',256,385,75,'#162641',483);g.fillStyle='#00bba7';g.fillRect(0,448,512,112);txt(g,'OPEN  24h',256,510,77,'#fffddb')
})
const ads=['おにぎり','珈 琲','新発売','おでん','夏 祭 り'].map((s,i)=>tex(300,430,g=>{
 let c=['#167970','#7e3929','#f24b40','#ff7723','#374495'][i]
 g.fillStyle=c;g.fillRect(0,0,300,430);txt(g,s,150,66,62,'#fff5c9',278)
 g.fillStyle='#ffc64e';g.beginPath();g.arc(150,220,110,0,7);g.fill()
 if(!i){g.fillStyle='white';g.lineJoin='round';g.strokeStyle='white';g.lineWidth=44;g.beginPath();g.moveTo(150,151);g.lineTo(78,273);g.lineTo(222,273);g.closePath();g.stroke();g.fill();g.fillStyle='#1c2634';g.fillRect(110,229,80,67)}
 else if(i==1){g.fillStyle='#fff';g.fillRect(93,157,114,135);g.fillStyle=c;g.fillRect(80,146,140,23);cat(g,150,219,.76)}
 else cat(g,150,220,1.85)
 txt(g,['120円','COFFEE','20% OFF','あつあつ','花火大会'][i],150,379,49,'#fff')
}))
// Store envelope
b(-1.5,1.78,-5.17,8.4,3.26,.2,iron)
b(-5.6,1.78,-2.1,.2,3.26,6.1,iron)
b(2.6,1.78,-3.95,.2,3.26,2.5,iron)
b(-1.5,1.77,-5.05,8.1,3.1,.045,'#ffd8a1')
b(-5.48,1.77,-2.1,.04,3.1,6,'#ffdb98')
b(2.48,1.77,-3.95,.04,3.1,2.5,'#ffd8a1')
b(-1.5,.19,-2.08,8.4,.08,6.16,0xc58b63)
for(let i=0;i<12;i++)for(let j=0;j<9;j++)b(-5.35+i*.7,.23,-4.81+j*.68,.69,.02,.67,rand()>.5?'#ffda9f':'#ffe1b1')
b(-1.5,3.36,-2,8.6,.24,6.5,ink)
b(-1.5,3.49,-1.86,8.86,.25,7.04,iron)
b(-1.5,3.98,-1.86,8.88,.93,7.06,ink)
b(-1.5,4.46,-1.86,8.97,.09,7.15,0x627798)
let sign=face(-1.5,3.98,1.682,8.8,.86,logo)
face(2.95,3.98,-1.86,7,.86,logo,pi/2)
b(-1.5,3.33,1.34,8.69,.06,.56,'#ffdd92')
for(let x=-5;x<2.6;x+=1.4){b(x,3.29,1.43,.86,.03,.16,'#fffdd9');glow(x,3.24,1.53,2,1,0xffac4b,.35)}
for(let s of [-1,1]){
 b(-1.5,4.62,-1.86+s*3.46,8.92,.25,.15,iron)
 b(-1.5+s*4.385,4.62,-1.86,.15,.25,6.8,iron)
}
for(let i=0;i<14;i++)b(-5.53+.62*i,4.52,-1.86,.611,.025,6.74,0x364669)
const glass=new T.MeshBasicMaterial({color:0x7fdfff,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide})
function windowPane(x,z,w,a=0){
 let o=put(new T.PlaneGeometry(w,2.96),glass,x,1.76,z);o.rotation.y=a
 for(let [y,h,c] of [[.38,.31,iron],[.58,.055,teal],[1.42,.045,0xffe39e],[1.49,.06,teal],[2.87,.065,ink],[3.16,.28,iron]])
 b(x,y,z,a?.11:w,h,a?w:.11,c)
}
for(let x of [-5.59,-4,-2.42,-.52,1.03,2.61])b(x,1.74,1,.115,3.06,.16,ink)
for(let z of [-.84,-2.68])b(2.61,1.74,z,.16,3.06,.115,ink)
windowPane(-4,1,3.18);windowPane(1.05,1,3.1);windowPane(2.61,-.84,3.68,pi/2)
b(-1.47,2.99,1,1.94,.47,.24,ink)
face(-1.47,2.98,1.125,1.58,.28,label('いらっしゃいませ','#006d71'))
const doors=[-1,1].map(i=>{
 let p=new T.Group();scene.add(p);p.position.set(-1.47+i*.47,.24,1.1)
 put(new T.PlaneGeometry(.94,2.52),glass,0,1.26,0,p)
 function bar(x,y,w,h,c=ink){let o=put(cube,new T.MeshBasicMaterial({color:c}),x,y,0,p);o.scale.set(w,h,.065)}
 for(let j of [-1,1]){bar(.445*j,1.26,.05,2.52);bar(0,1.26+j*1.21,.94,.1)}
 bar(0,1.2,.92,.11,teal);face(0,1.52,.04,.41,.123,label(i<0?'◀ 自動':'自動 ▶','#254263'),0,p);return p
})
for(let [x,i] of [[-3.53,0],[.04,1],[1.88,2]])face(x,2.23,1.098,.55,.78,ads[i])
face(2.701,2.12,-1.35,.66,.93,ads[3],pi/2)
b(-1.47,.179,1.72,2,.035,1.16,ink)
face(-1.47,.2,1.72,1.85,.82,label('N Y A N   M A R T','#126469','#ffdf96',512,208)).rotation.x=-pi/2

// Stock and merchandising
const colors=[0xff6044,0xffc534,0x4bd19f,0xfff2c9,0x57bdef,0xf68654,0xef4258,0xffeca2]
function stock(x,z,w,rows,fridge=false){
 let h=rows*.39+.22
 b(x,.24+h/2,z,w,h,.48,fridge?ink:0xbd7147)
 if(fridge)b(x,.24+h/2,z+.25,w-.07,h-.14,.02,'#c5ffff')
 for(let j=0;j<rows;j++){
 let y=.4+.39*j
 b(x,y,z+.34,w,.052,.38,milk)
 b(x,y,z+.54,w,.055,.025,j%2?0xff9046:0xffcf74)
 let n=Math.floor(w/.158)
 for(let i=0;i<n;i++){
 let xx=x-w/2+(i+.5)*w/n,c=colors[(Math.floor(i/2)+j*3)%8]
 b(xx,y,z+.557,.09,.034,.006,'#fff7ca')
 if(fridge){
 cylinder(xx,y+.157,z+.388,.062,.25,c,8)
 cylinder(xx,y+.293,z+.388,.037,.049,0xffe9bb,8)
 b(xx,y+.153,z+.45,.093,.064,.01,milk)
 }else if(!j){
 cylinder(xx,y+.137,z+.4,.112,.128,milk,3).rotation.x=pi/2
 b(xx,y+.095,z+.47,.073,.111,.02,ink)
 }else{
 let h=.18+rand()*.119
 b(xx,y+h/2+.03,z+.39,.146,h,.173,c,false)
 b(xx,y+.15,z+.48,.096,.061,.01,milk)
 }
 }}
 if(fridge){
 b(x,h+.24,z+.32,w,.16,.42,'#ffffde')
 for(let i of [-1,1])b(x+i*(w/2-.018),h/2+.24,z+.59,.034,h,.05,iron)
 }
}
for(let i=0;i<5;i++)stock(-4.79+i*1.31,-4.75,1.3,5,true)
b(1.84,1.38,-4.98,1.12,2.31,.12,0x936549)
face(1.84,1.89,-4.91,.77,.2,label('STAFF ONLY','#544032'))
face(-2.15,2.82,-4.38,5.9,.34,label('冷たいドリンク　 •　 COLD DRINKS　 •　 お茶','#049999'))
for(let z of [-3,-1.54]){stock(-3.72,z,2.57,4);stock(.4,z,2.11,3)}
stock(-3.81,.01,2.28,2)
for(let i=0;i<4;i++)face(-4.59+i*.51,.84,.587,.432,.56,ads[i])
b(.88,.68,.087,2.8,.88,.74,0xcf7840);b(.88,1.155,.087,2.92,.088,.83,milk)
b(.88,.916,.46,2.79,.093,.025,teal)
b(.55,1.315,.09,.51,.24,.37,iron);b(.55,1.545,.12,.51,.32,.086,ink)
b(.55,1.545,.165,.44,.235,.014,'#7ffff4')
b(1.81,1.599,.01,.56,.8,.53,0x493345);b(1.81,1.53,.28,.41,.38,.045,ink)
cylinder(1.81,1.41,.34,.08,.16,milk)
face(1.81,1.862,.284,.5,.16,label('COFFEE','#ff6835'))
b(-.1,1.297,.08,.72,.195,.55,0xc08244)
for(let i=0;i<3;i++)for(let j=0;j<2;j++)cylinder(-.32+i*.22,1.4,-.05+j*.25,.094,.04,0xffce67)
b(-.1,1.69,.08,.72,.053,.55,'#ffbb4b')
for(let x of [-.42,.22])b(x,1.54,.29,.025,.28,.035,iron)
face(-.1,1.62,.36,.67,.17,label('おでん','#dc4823'))
for(let x of [-4,-1,1.4])for(let z of [-3.7,-1.2,.66])b(x,3.176,z,1.64,.06,.19,'#ffffe3')
for(let x of [-3.8,.41])face(x,2.69,-1.39,1.76,.33,label(x<0?'お弁当  •  おにぎり':'お菓子  •  パン','#ff6333'))
// Air conditioning, conduit and rooftop
function ac(x,y,z){
 b(x,y+.465,z,1.36,.87,.73,0x8798b6)
 b(x,y+.47,z+.38,1.22,.74,.04,0x374768)
 rod([x-.19,y+.47,z+.38],[x-.19,y+.47,z+.43],.33,ink,28)
 for(let r=.08;r<.36;r+=.06)hoop(x-.19,y+.47,z+.45,r,.012,iron)
 for(let i=-2;i<=2;i++)b(x+.385,y+.477+i*.115,z+.41,.3,.043,.03,silver)
 b(x,y+.927,z,1.41,.059,.77,silver);shade(x,y+.004,z,2.7,2)
}
ac(-4.34,4.535,-3.82);ac(-2.82,4.535,-3.82)
for(let z of [-4.46,-4.21]){
 rod([-4,4.63,z],[1.79,4.63,z],.063,silver)
 rod([1.79,4.63,z],[1.79,4.63,-2],.063,silver)
}
b(1.79,4.691,-1.95,1.09,.32,.91,iron)
for(let i=0;i<7;i++)b(1.4+i*.13,4.861,-1.95,.063,.036,.78,ink)
for(let i=0;i<3;i++){b(-3.7+i*2.1,1.55,-5.29,.075,2.8,.12,ink);ac(-3.7+i*2.1,.16,-5.91)}
// Vending machine, recycling and umbrellas
b(-5.05,1.32,1.609,1.27,2.25,.849,0xec2847)
shade(-5.05,.166,1.7,2.6,2)
b(-5.05,1.763,2.04,1.137,1.14,.052,'#ceffff')
for(let j=0;j<3;j++){
 let y=1.32+j*.36
 for(let i=0;i<7;i++){
 let x=-5.506+i*.151
 cylinder(x,y+.066,2.107,.056,.197,colors[(i+j*3)%8],10)
 cylinder(x,y+.173,2.107,.033,.04,milk)
 b(x,y+.058,2.164,.082,.062,.008,'#fffad8')
 b(x,y-.075,2.174,.092,.033,.021,'#30eaff')
 }
 b(-5.05,y-.109,2.127,1.095,.034,.096,ink)
}
b(-5.05,.485,2.05,.8,.235,.055,ink);b(-4.68,.949,2.064,.329,.361,.075,ink)
b(-4.68,1.025,2.106,.235,.073,.01,'#50ffb3')
face(-5.254,.918,2.069,.59,.213,label('SODA','#eb2345'))
glow(-5.03,1.81,2.22,2.46,2.11,0x57dcff)
for(let i=0;i<2;i++){
 let x=-4.05+i*.509
 b(x,.64,1.56,.474,.94,.54,silver);b(x,1.012,1.56,.49,.243,.565,i?teal:iron)
 b(x,1.04,1.85,.3,.1,.03,ink);face(x,.77,1.842,.376,.125,label(i?'ペット':'カン','#21697e'))
}
b(-2.83,.416,1.434,.625,.5,.366,iron)
for(let i=0;i<4;i++){
 let x=-3.056+i*.15,h=1.19+rand()*.21
 shape(new T.CylinderGeometry(.079,.02,.61,8),x,h-.45,1.438,1,1,1,[red,teal,0xffac33,silver][i])
 cylinder(x,h-.079,1.438,.014,.25,ink)
 hoop(x+.038,h+.04,1.438,.041,.015,ink)
}
// City bike
let bz=2.35
shade(1.31,.169,bz,2.84,.72)
for(let x of [.64,1.98]){
 hoop(x,.577,bz,.391,.049,ink);hoop(x,.577,bz,.339,.017,silver)
 for(let i=0;i<10;i++)rod([x,.577,bz],[x+.34*Math.sin(i*.628),.577+.34*Math.cos(i*.628),bz],.006,silver,4)
}
let bike=[[.64,.577],[1.247,.558],[1.085,1.176],[1.77,1.11],[1.98,.577],[1.713,1.43]]
for(let [i,j] of [[0,1],[0,2],[1,2],[1,3],[2,3],[4,5]])rod([...bike[i],bz],[...bike[j],bz],.032,0xff9850)
b(1.054,1.2,bz,.338,.085,.174,ink);hoop(1.247,.558,bz+.04,.14,.022,iron)
rod([1.71,1.43,2.04],[1.71,1.43,2.66],.028,ink)
for(let y=1.03;y<1.34;y+=.082)b(2.038,y,bz,.45,.024,.382,iron)
for(let j of [-1,1])for(let i=0;i<=5;i++)b(1.83+i*.084,1.175,bz+.19*j,.013,.32,.018,ink)

// Utility poles, slack wires
for(let [x,z] of [[-6.33,2.65],[-6.33,-6.1],[3.59,-6.1]]){
 cylinder(x,3.53,z,.11,6.98,iron)
 for(let h of [.63,.95,1.27,1.59])cylinder(x,h,z,.119,.158,0xffaa27)
 for(let h of [5.18,6.54]){
 b(x,h,z,1.21,.094,.096,ink)
 for(let i of [-1,0,1])cylinder(x+i*.49,h+.147,z,.049,.265,silver)
 }
 cylinder(x+.27,5.83,z,.21,.77,iron)
 for(let h of [5.45,6.19])cylinder(x+.27,h,z,.224,.05,ink)
 b(x,4.53,z+.14,.33,.47,.23,ink)
}
for(let i=0;i<5;i++){
 let y=i<3?6.79:5.41,dx=(i%3-1)*.49
 for(let j=0;j<2;j++){
 function pt(t){return [-6.33+dx+(j?9.92*t:0),y-(.51+i*.113)*Math.sin(t*pi),j?-6.1:2.65-8.75*t]}
 for(let k=0;k<20;k++)rod(pt(k/20),pt((k+1)/20),i==3?.034:.018,0x0b1023,5)
 }}
rod([-6.33,4.91,2.65],[-6.33,5.245,3.92],.059,iron)
b(-6.33,5.22,4.03,.37,.14,.814,iron);b(-6.33,5.12,4.03,.315,.081,.74,'#fff6bb')
glow(-6.33,5.02,4.06,3.6,3.1,0xffb04f,.88)
face(-6.33,2.5,2.795,1.24,.416,label('月見坂  →','#1662b5'))
// Totem and traffic lights
cylinder(3.57,2.83,-1.99,.107,5.34,iron)
b(3.57,5.313,-1.99,1.698,1.895,.37,ink)
face(3.57,5.313,-1.79,1.58,1.756,beacon)
face(3.57,5.313,-2.19,1.58,1.756,beacon,pi)
glow(3.57,5.23,-1.721,3,3,0xffaf52,.32)
cylinder(3.65,1.81,3.08,.073,3.39,iron)
b(4.37,3.37,3.08,1.58,.082,.088,iron)
b(4.91,3.356,3.16,1.42,.539,.32,ink)
const lights=[0x27ffd0,0xffbb23,0xff3153].map((c,i)=>{
 let x=4.464+i*.44
 b(x,3.61,3.4,.38,.047,.35,iron)
 let lamp=put(new T.CircleGeometry(.178,24),new T.MeshBasicMaterial(),x,3.36,3.331)
 return {lamp,c,flare:glow(x,3.36,3.49,1.52,1.52,c)}
})
rod([3.65,2.25,3.08],[3.65,2.25,3.229],.453,milk,3).rotation.z=pi
face(3.65,2.25,3.241,.79,.75,tex(240,240,g=>{g.fillStyle='#f93340';g.beginPath();g.moveTo(4,22);g.lineTo(235,22);g.lineTo(120,223);g.fill();txt(g,'止まれ',120,81,45,'white')}))
for(let [x,z] of [[-5.21,3.239],[1.34,3.239]]){
 for(let h of [.52,.905])b(x,h,z,2.478,.064,.066,silver)
 for(let j of [-1,0,1]){
 cylinder(x+j*1.2,.53,z,.049,.785,silver)
 cylinder(x+j*1.2,.828,z,.057,.125,0xff9728)}
}
b(2.728,1.66,-3.782,.14,1.357,1.87,ink)
for(let j=0;j<3;j++)face(2.807,1.66,-3.193-j*.597,.57,1.1,ads[j+2],pi/2)
for(let i=0;i<25;i++){
 let x=i<14?-6.31:-5.68+(i-14)*.76,z=i<14?1.75-i*.59:-6.54
 for(let k=0;k<10;k++){
 let s=.17+rand()*.25
 shape(new T.IcosahedronGeometry(1,0),x+rand()*.52-.26,.35+rand()*.68,z+rand()*.38-.19,s,s*1.28,s,[0x155667,0x258173,0x174063,0x32957c][k%4],false)
 }}
bake()
const decor=scene.children.slice()
b(0,-.34,0,14,.656,14,0x273051);b(0,-.676,0,13.85,.134,13.85,ink)
b(0,-.514,0,14.017,.049,14.017,0x49608f)
b(-1.5,.07,-1.75,11,.153,10.5,iron)
for(let i=0;i<22;i++)b(-6.75+i*.5,.099,3.408,.487,.16,.183,0x8491b4)
for(let i=0;i<21;i++)b(3.91,.099,-6.75+i*.5,.176,.16,.488,0x8491b4)
for(let x of [-5.23,-.2,3.08]){
 b(x,.009,3.71,.817,.015,.34,ink)
 for(let i=-5;i<=5;i++)b(x+i*.069,.022,3.71,.032,.021,.317,iron)
}
cylinder(-3.86,.006,5.95,.493,.016,ink,36)
for(let i=1;i<6;i++)hoop(-3.86,.018,5.95,i*.084,.012,iron).rotation.x=pi/2
edges.length=0;bake()
const mirror=new T.WebGLRenderTarget(1024,768),time={value:0}
function ground(x,y,z,w,d,sidewalk){
 let o=put(new T.PlaneGeometry(w,d),new T.ShaderMaterial({
 uniforms:{ref:{value:mirror.texture},time,walk:{value:sidewalk}},
 vertexShader:`varying vec3 p;varying vec2 screen;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);screen=gl_Position.xy*.5+.5;}`,
 fragmentShader:`uniform sampler2D ref;uniform float time;uniform bool walk;
 varying vec3 p;varying vec2 screen;
 float hash(vec2 a){vec3 b=fract(a.xyx*.1031);b+=dot(b,b.yzx+33.33);return fract((b.x+b.y)*b.z);}
 float n(vec2 a){vec2 f=fract(a);a=floor(a);f=f*f*(3.-2.*f);return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);}
 float box(vec2 pos,vec2 size){vec2 q=abs(p.xz-pos)-size*.5;return 1.-smoothstep(-.014,.014,max(q.x,q.y));}
 void main(){
 vec2 a=p.xz;float x=a.x,z=a.y;
 float grain=hash(floor(a*148.)),water=n(a*vec2(1.4,3.8))+.29*n(a*13.);
 float wet=smoothstep(.52,.61,water);
 vec3 col=vec3(.012,.022,.067)*(1.+grain*.6+n(a*.6));
 if(walk){
 vec2 tile=fract(a*1.5);col+=vec3(.057,.062,.103)*smoothstep(0.,.035,min(tile.x,tile.y));
 col+=vec3(.42,.177,.052)*exp(-.69*pow(z-1.,2.))*box(vec2(-1.5,1.),vec2(8.55,5.));
 col+=vec3(.04,.26,.36)*exp(-dot(a-vec2(-5.,2.),a-vec2(-5.,2.)));
 }else{
 float paint=0.;
 for(int i=0;i<6;i++)paint+=box(vec2(2.49,3.97+float(i)*.514),vec2(2.08,.299));
 paint+=box(vec2(.94,5.28),vec2(.143,3.16))+box(vec2(-3.,3.964),vec2(7.95,.085));
 paint+=box(vec2(4.38,-1.79),vec2(.076,10.38));
 for(int i=0;i<3;i++)paint+=box(vec2(5.69,-6.6+float(i)*2.31),vec2(2.52,.086));
 col+=vec3(.33,.42,.55)*paint*(.53+.4*grain);
 col+=vec3(.34,.137,.037)*exp(-.42*dot(a-vec2(-6.,4.),a-vec2(-6.,4.)));
 }
 vec2 shift=vec2(n(a*vec2(6.,42.)+time*.47),n(a*vec2(2.,25.)-time*.54))-.5;
 vec3 light=vec3(0.);
 for(int i=-3;i<=3;i++)light+=texture2D(ref,screen+shift*vec2(.019,.042)+vec2(0.,float(i)*.004)).rgb/7.;
 gl_FragColor=vec4(col*(1.-wet*.39)+light*(.13+wet*.33+grain*.094),1.);
 #include <colorspace_fragment>
 }`
 }),x,y,z)
 o.rotation.x=-pi/2
}
ground(0,0,0,14,14,false);ground(-1.5,.16,-1.75,11,10.5,true)

const bottom=scene.children.slice(decor.length)
let drops=Array.from({length:1810},(_,i)=>{
 let x=rand()*13.8-6.9,z=rand()*13.8-6.9
 if(i<80)return [-5.5+rand()*8,1.1,.58,2.25,.09,.19*rand(),rand()]
 if(i<114)return [-5.8+rand()*8.5,1.72,.17,3,.11,1.4,rand()]
 let floor=x>-6&&x<3&&z<1.7&&z>-5.48?4.55:x<4&&z<3.5?.18:.04
 return [x,z,floor,9-floor,.08+rand()*.27,.73+rand()*.39,rand()]
})
const rainGeo=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(drops.length*6),3)
rainGeo.setAttribute('position',pos)
let rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xaddfff,transparent:true,opacity:.29,depthWrite:false}))
rain.frustumCulled=false;scene.add(rain)
const rings=Array.from({length:108},()=>{
 let o=put(new T.RingGeometry(.94,1,28),new T.MeshBasicMaterial({color:0xbdedff,transparent:true,depthWrite:false}),rand()*13.6-6.8,.03,3.67+rand()*3.1)
 o.rotation.x=-pi/2;return o
})
function tick(ms){
 let t=time.value=ms*.001;ctl.update()
 doors.forEach((o,i)=>o.position.x=-1.47+(i?1:-1)*(.47+.86*T.MathUtils.smoothstep(1.86-Math.abs(t%14-6),0,.98)))
 sign.material.color.setScalar(.98+.02*Math.sin(t*6)-(t%11<.13?.16:0))
 lights.forEach(({lamp,c,flare},i)=>{
 let on=i===(t%19<9?2:t%19<17?0:1)
 lamp.material.color.set(c).multiplyScalar(on?1:.058);flare.visible=on
 })
 drops.forEach(([x,z,f,h,l,v,r],i)=>{
 let y=f+h*(1-(t*v+r)%1)
 pos.setXYZ(i*2,x,y,z);pos.setXYZ(i*2+1,x+(i<114?0:l*.138),y+l,z)
 })
 pos.needsUpdate=true
 rings.forEach((o,i)=>{let f=(i*.618+t*1.4)%1;o.scale.setScalar(.02+f*.236);o.material.opacity=.58*(1-f)})
 for(let o of bottom)o.visible=false
 scene.scale.y=-1;renderer.setRenderTarget(mirror);renderer.render(scene,camera)
 scene.scale.y=1;for(let o of bottom)o.visible=true
 renderer.setRenderTarget(null);renderer.render(scene,camera)
}
renderer.setAnimationLoop(tick)