function workstation(canvas) {
const T=THREE;
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,1,.1,65);
const vec=(x,y,z)=>new T.Vector3(x,y,z);
const TAU=Math.PI*2;
let seed=3319;
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
function place(root,mesh,x=0,y=0,z=0){root.add(mesh);mesh.position.set(x,y,z);return mesh}
const group=(root,...pos)=>place(root,new T.Group(),...pos);
const pivot=group(scene),world=group(pivot,0,0,-.8);
const mats=new Map(),geos=new Map();
function material(tone){
 if(typeof tone!=='string')return tone;
 if(!mats.has(tone))mats.set(tone,new T.MeshStandardMaterial({color:tone,roughness:.72}));
 return mats.get(tone);
}
function mesh(root,geo,tone,...pos){
 const m=place(root,new T.Mesh(geo,material(tone)),...pos);m.castShadow=true;m.receiveShadow=true;return m;
}
// The shared rounded shells keep every edge smooth without loading a model file.
function shape(w,h,d,r,n=3){
 r=Math.min(w/2-.00001,h/2-.00001,d/2-.00001,r);
 const id=[w,h,d,r,n].join('/');
 if(geos.has(id))return geos.get(id);
 const k=r>0?2*n+1:1;
 const g=new T.BoxGeometry(w,h,d,k,k,k);
 if(r>0){
 const p=g.attributes.position,q=g.attributes.normal;
 for(let i=0;i<p.count;i++){
  const clamp=(a,b)=>Math.max(-b,Math.min(b,a));
  const ax=vec(p.getX(i)/w,p.getY(i)/h,p.getZ(i)/d);
  const c=vec(Math.sign(ax.x)*(w/2-r),Math.sign(ax.y)*(h/2-r),Math.sign(ax.z)*(d/2-r));
  const face=t=>Math.sign(t)*clamp((Math.abs(t)*k-.5)/n,1);
  const normal=vec(face(ax.x),face(ax.y),face(ax.z)).normalize();
  q.setXYZ(i,normal.x,normal.y,normal.z);
  p.setXYZ(i,c.x+r*normal.x,c.y+r*normal.y,c.z+r*normal.z);
 }
 }
 geos.set(id,g);return g;
}
function box(root,w,h,d,r,color,x=0,y=0,z=0,n=3){return mesh(root,shape(w,h,d,r,n),color,x,y,z)}
function cylinder(root,top,bot,h,mat,x,y,z,s=40){return mesh(root,new T.CylinderGeometry(top,bot,h,s),mat,x,y,z)}
function tube(root,points,r,color,closed=false){
 const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)),closed);
 return mesh(root,new T.TubeGeometry(path,Math.max(16,points.length*14),r,8,closed),color)
}
function texture(w,h,paint){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 paint(c.getContext('2d'),w,h);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex
}
const cream='#ece4cf',ivory='#fff4dc',edge='#b6af9d',trim='#766d5c',ink='#292823',orange='#ff5422',coffee='#524738';
function decal(root,x,y,z,w,h,paint,side=false){
 const map=texture(512,Math.max(48,Math.round(512*h/w)),paint);
 const a=mesh(root,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.8}),x,y,z);
 a.castShadow=false;if(side)a.rotation.y=Math.PI/2;
 return a;
}
function shade(root,x,y,z,w,h,strength,vertical=false,blur=.25){
 const map=texture(128,128,c=>{
  c.filter='blur('+Math.round(blur*32)+'px)';c.fillStyle='#fff';c.fillRect(64*blur,64*blur,128*(1-blur),128*(1-blur));
 });
 const plane=mesh(root,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:'#2a1a0e',transparent:true,opacity:strength,depthWrite:false}),x,y,z);
 if(!vertical)plane.rotation.x=-Math.PI/2;
 plane.castShadow=plane.receiveShadow=false;
 return plane
}
const keyLight=place(scene,new T.DirectionalLight('#fff5eb',2.18),-5,8,4);
keyLight.castShadow=true;keyLight.shadow.mapSize.set(1024,1024);
Object.assign(keyLight.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:23});
keyLight.shadow.normalBias=.018;keyLight.shadow.bias=-.0002;
const sky=place(scene,new T.HemisphereLight('#fff8f1','#c4bbaf',1.69));
const rim=place(scene,new T.DirectionalLight('#fff5dc',1.34),2,5,-4);
const fill=place(scene,new T.DirectionalLight('#ceedff',.36),4,2,6);
const glow=place(world,new T.PointLight('#6dffe3',0,4),-.15,2.35,2.54);
const baseShadow=shade(world,.35,.002,-.18,7.7,6.35,.20,false,.51);
shade(world,0,.005,0,5.25,4.35,.36,false,.30);
shade(world,0,.007,0,4.16,3.54,.6,false,.15);
const pc=group(world,0,.06,0);
pc.name='screen';
box(pc,3.43,.32,2.66,.08,trim,0,.17,-.03);
box(pc,3.63,.32,2.84,.09,edge,0,.24,-.05);
box(pc,3.74,4.06,2.38,.235,'#d7cdb5',0,2.23,-.33,6);
box(pc,3.76,4.065,.33,.13,'#c9bda4',0,2.23,.69,4);
box(pc,3.74,4.04,.18,.07,'#756951',0,2.23,.812);
box(pc,3.83,4.14,.79,.18,cream,0,2.24,1.246,6);
// A recessed bezel is made of rounded rectangular rings with varying depths.
function ring(root,cy,levels,tones){
 const pts=[],uv=[],indices=[];
 let segments=0;
 for(const [w,h,r,z] of levels){
  segments=0;
  for(let corner=0;corner<4;corner++){
   const a=corner*Math.PI/2;
   const cx=Math.sign(Math.cos(a+Math.PI/4))*(w/2-r),yy=Math.sign(Math.sin(a+Math.PI/4))*(h/2-r);
   for(let i=0;i<=12;i++){
    const angle=a+i*Math.PI/24,x=cx+Math.cos(angle)*r,y=yy+Math.sin(angle)*r;
    pts.push(x,y+cy,z);uv.push(x/w+.5,y/h+.5);segments++;
   }
  }
 }
 const geo=new T.BufferGeometry();
 for(let j=0;j<levels.length-1;j++){
  const start=indices.length;
  for(let k=0;k<segments;k++){
   let a=j*segments+k,b=j*segments+(k+1)%segments;
   indices.push(a,b,b+segments,a,b+segments,a+segments);
  }
  geo.addGroup(start,indices.length-start,j)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(indices);geo.computeVertexNormals();
 return mesh(root,geo,tones.map(material));
}
const sy=2.66;
ring(pc,sy,[[3.48,2.73,.27,1.642],[3.43,2.68,.255,1.69],[3.36,2.61,.245,1.704],[3.15,2.4,.22,1.66],[3.09,2.34,.216,1.65],[3.00,2.25,.214,1.658]],['#ede5d0','#f4e9d4','#a79e89','#484238','#151710']);
const screenTex=texture(768,576,()=>{});
const display=screenTex.image.getContext('2d');
const glass=new T.MeshBasicMaterial({map:screenTex});
const screenGeo=new T.PlaneGeometry(3.022,2.272,52,40);
const positions=screenGeo.attributes.position;
for(let i=0;i<positions.count;i++){
 let x=positions.getX(i), y=positions.getY(i);
 const ox=Math.max(0,Math.abs(x)-1.29),oy=Math.max(0,Math.abs(y)-.915);
 if(ox>0&&oy>0){const t=Math.max(ox,oy)/Math.sqrt(ox*ox+oy*oy);x=Math.sign(x)*(1.29+ox*t);y=Math.sign(y)*(.915+oy*t)}
 positions.setXYZ(i,x,y,.113*(1-(x/1.53)**2)*(1-(y/1.15)**2));
}
const monitor=mesh(pc,screenGeo,glass,0,sy,1.66);monitor.castShadow=false;
const lightMat=new T.MeshBasicMaterial({color:0xb6fc41});
box(pc,.157,.069,.015,.007,trim,1.41,.4,1.643);
box(pc,.124,.038,.019,.008,lightMat,1.41,.4,1.65);
box(pc,1.83,.21,.062,.03,'#988d77',.705,.898,1.648);
box(pc,1.79,.154,.064,.03,'#403932',.705,.905,1.662);
box(pc,1.71,.091,.063,.029,'#11100f',.705,.923,1.673);
box(pc,.29,.118,.053,.022,trim,1.435,.623,1.648);
const eject=box(pc,.257,.088,.09,.024,orange,1.435,.625,1.681);eject.name='eject';
for(let j=0;j<10;j++)box(pc,.045,.30,.03,.014,'#504c41',-1.534+j*.092,.568,1.64);
decal(pc,-1.099,1.007,1.645,.972,.294,(c,w,h)=>{
 c.fillStyle='#fa5017';for(let i=0;i<3;i++){c.beginPath();c.moveTo(i*42,121);c.lineTo(i*42+44,27);c.lineTo(i*42+75,27);c.lineTo(i*42+31,121);c.fill()}
 c.font='900 62px Arial';c.fillStyle='#302a28';c.fillText('LO-DZ',188,96);
});
for(let i=0;i<11;i++){
 const z=-1.145+i*.123;
 box(pc,.018,.812,.068,.009,'#73695a',1.868,3.53,z,1);
 box(pc,.02,.755,.035,.01,'#332f27',1.869,3.549,z-.013,1);
 box(pc,.66,.018,.065,.008,'#584e43',1.131,4.26,z,1);
}
for(let i=0;i<12;i++)box(pc,.018,.36,.065,.008,'#52483b',1.869,.723,-1.18+i*.122,1);
for(let y of [.5,3.92])for(let x of [-1.52,1.52]){const screw=cylinder(pc,.064,.065,.03,coffee,x,y,-1.527,16);screw.rotation.x=Math.PI/2}
box(pc,2.4,1,.04,.019,edge,0,1.07,-1.531);
for(let i=0;i<8;i++)box(pc,1.9,.055,.04,.018,coffee,0,1.4-i*.105,-1.56);
decal(pc,1.873,1.36,.293,.828,.335,(c,w,h)=>{
 c.fillStyle='#efebdc';c.fillRect(0,0,w,h);c.fillStyle='#24241f';
 for(let i=16;i<490;i+=4+rand()*12)c.fillRect(i,20,2+rand()*5,95);
 c.font='bold 43px monospace';c.fillText('MM-2025   2GIS',23,171);
},true);
const cable='#756b5a';
const mouseCord=[[1.25,.47,-1.56],[2.25,.075,-2.36],[3.41,.072,-1.81],[3.38,.065,.11],[3.17,.045,1.08],[3.75,.054,1.69],[3.61,.045,2.32],[2.71,.185,2.326]];
tube(world,mouseCord,.038,cable);
const cordShadow=tube(world,mouseCord.map(([x,y,z])=>[x+.026,.009,z-.028]),.054,new T.MeshBasicMaterial({color:'#3c2c19',opacity:.14,transparent:true,depthWrite:false}));
cordShadow.scale.y=.12;cordShadow.castShadow=false;
tube(world,[[-1.31,.53,-1.52],[-2.4,.05,-1.86],[-2.8,.046,-.06],[-2.38,.05,1.2],[-1.86,.137,2.16]],.04,cable);
const kb=group(world,-.34,.075,2.887);kb.rotation.y=.088;kb.name='keys';
shade(kb,0,-.063,.01,5.5,2.42,.39,false,.275);
shade(kb,0,-.06,.02,4.55,1.78,.53,false,.14);
const topKeys=group(kb,0,.123,0);topKeys.rotation.x=.088;
box(topKeys,4.08,.245,1.511,.082,'#d1c5ae',0,0,0,4);
box(topKeys,4,.171,1.456,.056,cream,0,.092,0);
box(topKeys,3.829,.093,1.264,.038,'#746857',0,.159,0);
const keycaps=[];
const keyLetters=new Map();
const keyboardRows=['','QWERTYUIOP[]','ASDFGHJKL;', 'ZXCVBNM,./'];
const rows=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1.6],[1.5,1,1,1,1,1,1,1,1,1,1,1,1,2.1],[1.8,1,1,1,1,1,1,1,1,1,1,1,2.8],[2.3,1,1,1,1,1,1,1,1,1,1,3.3],[1.5,1.3,1.25,7.5,1.25,1.4,1.4]];
rows.forEach((row,j)=>{
 const unit=3.765/row.reduce((a,b)=>a+b),z=(j-2)*.239;
 let x=-1.8825;
 row.forEach((v,i)=>{
  const w=v*unit-.022;
  const color=j===0&&i===0||j===2&&i===row.length-1?orange:v>1&&v<6?'#ada593':ivory;
  const key=box(topKeys,w,.15,.214,.031,color,x+w/2+.011,.258,z,2);
  keycaps.push(key);
  if(j>0&&j<4&&v===1&&keyboardRows[j][i-1])keyLetters.set(key,keyboardRows[j][i-1]);
  x+=v*unit;
 });
});
const legends=decal(topKeys,0,.334,0,3.765,1.195,(ctx,w,h)=>{
 const symbols=['~1234567890-=⌫','QWERTYUIOP[]','ASDFGHJKL;', 'ZXCVBNM,./'];
 ctx.font='bold 11px Arial';ctx.fillStyle='#594d3d';
 rows.forEach((row,j)=>{
  let x=0,unit=w/row.reduce((a,b)=>a+b),i=0;
  for(const key of row){
   if(key===1)ctx.fillText(symbols[j][i++]||'',x+6,13+j*h/5);
   if(key===2.8){ctx.fillStyle='#fff9dc';ctx.fillText('ENTER',x+8,15+j*h/5);ctx.fillStyle='#594d3d'}
   x+=unit*key;
  }
 });
});
legends.rotation.x=-Math.PI/2;
const mouse=group(world,2.64,.06,2.83);mouse.rotation.y=-.12;mouse.name='mouse';
shade(mouse,0,-.049,0,1.19,1.56,.36,false,.29);
box(mouse,.697,.271,1.064,.132,'#948774',0,.113,0,5);
box(mouse,.716,.27,1.059,.13,cream,0,.173,0,6);
for(let i of [-1,1])box(mouse,.31,.095,.395,.044,'#d4cbb8',i*.164,.276,-.253);
box(mouse,.027,.02,.35,.01,coffee,0,.314,-.254);
const lamp=group(world,2.9,0,-.8);
lamp.name='lamp';
shade(lamp,0,.013,0,2.15,1.9,.45,false,.31);
const lampPaint='#d45225';
cylinder(lamp,.56,.63,.12,'#705542',0,.085,0,48);
cylinder(lamp,.51,.56,.125,lampPaint,0,.181,0,48);
cylinder(lamp,.15,.19,.38,'#9b4626',0,.346,0,36);
tube(lamp,[[0,.40,0],[.09,1.05,-.05],[.45,2.32,-.17],[.57,3.38,-.16],[.27,3.74,.06],[.01,3.74,.15]],.061,lampPaint);
const head=group(lamp,-.02,3.66,.25);
head.rotation.z=-.34;
head.rotation.x=-.24;
cylinder(head,.285,.62,.56,lampPaint,0,-.21,0,56);
cylinder(head,.623,.625,.065,'#aa4425',0,-.501,0,56);
const lampLens=new T.MeshStandardMaterial({color:'#fff1d2',emissive:'#ffb76d',emissiveIntensity:0,roughness:.65});
cylinder(head,.564,.57,.036,lampLens,0,-.543,0,56);
cylinder(head,.117,.154,.14,'#923c20',0,.12,0,32);
box(lamp,.39,.066,.31,.042,'#3a3028',0,.264,.363);
const switchPivot=group(lamp,0,.323,.363);
switchPivot.name='lamp-switch';
box(switchPivot,.328,.085,.244,.029,'#ede1cc');
box(switchPivot,.139,.007,.035,.003,'#51453a',0,.044,-.068);
const switchLamp=new T.MeshStandardMaterial({color:'#62351f',emissive:'#ff9a49',emissiveIntensity:0});
box(switchPivot,.137,.007,.042,.003,switchLamp,0,.044,.063);
const lampLight=place(world,new T.PointLight('#ffc080',0,8,2),2.71,3.07,-.32);
tube(world,[[2.9,.11,-1.34],[3.32,.042,-1.94],[2.65,.042,-2.61],[1.84,.041,-2.4]],.027,cable);
// Project cartridges: labelled on both the loose stack and the inserted disk.
const colors=['#ff5721','#2755b3','#20846d','#f2aa25'];
function floppy(root,index,x,y,z,rot){
 const g=group(root,x,y,z);g.rotation.y=rot;g.name='disk'+index;
 box(g,1.53,.083,1.525,.038,colors[index]);
 box(g,.93,.039,.461,.014,'#9b948b',.071,.041,-.509);
 box(g,.178,.017,.359,.005,ink,.31,.061,-.51);
 const label=decal(g,0,.045,.322,1.22,.793,(c,w,h)=>{
  c.fillStyle='#fff8e4';c.fillRect(0,0,w,h);c.fillStyle=colors[index];c.fillRect(0,0,w,46);
  c.fillStyle='#252321';c.font='bold 59px monospace';c.fillText(['TAKT','EVO','CLOUD','BOT'][index],26,141);
  c.font='bold 48px monospace';c.fillText('0'+(index+1),404,140);
  c.fillRect(28,172,449,4);c.fillRect(28,252,449,4);
 });
 label.rotation.x=-Math.PI/2;
 for(const i of [-1,1])box(g,.078,.013,.082,.004,ink,.686*i,.044,.626);
 return g
}
const stack=group(world,-2.82,.051,.985);
shade(stack,0,-.042,0,2.59,2.39,.27,false,.34);
floppy(stack,1,-.078,.02,-.28,-.33);
floppy(stack,0,0,.125,0,-.06);
const disks=colors.map((_,i)=>floppy(pc,i,.69,.923,2.59,0));
disks.forEach(g=>g.visible=false);

let view='home',current=0,mode=0,night=false,animStart=-10000,press=-1,pressTime=0;
let tilt=.015,turn=-.399,targetTurn=turn,targetTilt=tilt,hoverX=0,hoverY=0,drag=null;
let activeDisk=-1;
let zoom=0, zoomTarget=0, zoomFrom=0, zoomStarted=0;
let switchAngle=-.32, switchTarget=-.32;
switchPivot.rotation.x=switchAngle;
const low=matchMedia('(prefers-reduced-motion: reduce)').matches;
const c=display;
function crtText(text,y,size,color){
 c.font='bold '+size+'px "Courier New",monospace';c.textAlign='center';c.fillStyle=color;c.fillText(text,384,y)
}
function screenPaint(t){
 const cyan='#8cffe1',mint='#84ffb1',amber='#ff9f56';
 const green=c.createRadialGradient(400,220,16,384,294,467);
 green.addColorStop(0,night?'#093344':'#163b38');green.addColorStop(1,'#0b1115');
 c.fillStyle=green;c.fillRect(0,0,768,576);
 const pixel=(x,y,w,h,tone)=>{c.fillStyle=tone;c.fillRect(x,y,w,h)};
 c.save();
 c.shadowColor='#12ffb0';c.shadowBlur=15;
 if(view==='home'&&mode===0){
  const closed=!low&&t%4800<152;
  const dx=hoverX*23,dy=hoverY*17;
  c.translate(dx,dy);
  for(const x of [234,486])pixel(x,closed?217:153,51,closed?18:114,cyan);
  for(let i=0;i<5;i++){
   const h=[0,1,2,2,3][i];
   pixel(203+i*29,306+22*h,30,30,cyan);
   pixel(536-i*29,306+22*h,30,30,cyan)
  }
  pixel(319,372,136,30,cyan);
  c.shadowBlur=8;c.shadowColor='#ff6b5b';
  for(let x of [135,560])for(let i=0;i<3;i++){
   pixel(x+i*29,290,13,16,'#ff815e');pixel(x+i*29-8,303,13,16,'#ff815e')
  }
 }else if(view==='home'&&mode===1){
  c.shadowBlur=0;const g=c.createLinearGradient(0,0,0,460);
  g.addColorStop(0,'#084ace');g.addColorStop(1,'#79d5f8');c.fillStyle=g;c.fillRect(0,0,768,576);
  for(let [x,y,k] of [[74,116,1.3],[520,76,.85],[340,246,.52],[604,194,.69]]){
   c.save();c.translate(x,y);c.scale(k,k);
   for(let j=0;j<13;j++){const h=22+Math.round(4*Math.sin(j/12*Math.PI)**2+.95*Math.sin(j*1.65))*14;pixel(j*19,110-h,20,h,'#fffbef');pixel(j*19,98,20,13,'#c4ddfe')}
   c.restore()
  }
  for(let x=0;x<768;x+=6){
   const y=358-Math.round(Math.sin(x*.006+4)*9)*6;
   pixel(x,y,6,320,'#90cb2e');pixel(x,y+21,6,280,'#72b628');pixel(x,430+Math.round(Math.cos(x*.006+3)*11)*5,6,300,'#50982a')
  }
  pixel(0,521,768,55,'#1b59d1');pixel(0,521,148,55,'#319f35');
  c.font='bold italic 33px Arial';c.fillStyle='white';c.fillText('пуск',45,558)
 }else if(view==='home'){
  crtText('MAXIM OS',155,64,cyan);crtText('SYSTEM READY',278,45,mint);
  crtText('> HELLO, WORLD_',413,56,cyan)
 }else if(view==='projects'){
  const dt=t-animStart;
  if(!low&&dt<790){
   crtText('READING DISK',256,55,mint);pixel(154,311,466,45,'#387767');pixel(154,311,466*Math.min(1,dt/690),45,cyan)
  }else{
   c.shadowBlur=7;crtText('A:/PROJECTS/0'+(current+1),108,37,'#a1ecd2');
   if(current===0){
    c.shadowColor='#ff8538';crtText('25:00',347,169,'#ffdb93');
    for(let i=0;i<37;i++)pixel(126+14*i,399,6,i%4?12:26,'#ff8645');
   }else if(current===1){
    for(let j=0;j<2;j++){let x=j?319:150,y=j?300:166;
     pixel(x,y,290,107,j?mint:cyan);pixel(x+(j?228:27),y+105,31,21,j?mint:cyan);
     for(let i=0;i<3;i++)pixel(x+78+i*54,y+41,25,25,'#143332')
    }
   }else if(current===2){
    for(let j=0;j<3;j++){pixel(211,165+j*89,349,69,cyan);pixel(236,186+j*89,30,25,'#18443a');pixel(369,186+j*89,155,25,'#18443a')}
   }else{
    pixel(241,201,286,154,mint);pixel(369,147,30,65,mint);pixel(349,142,70,30,mint);pixel(291,242,40,52,'#13342b');pixel(437,242,40,52,'#13342b');pixel(336,318,96,11,'#13342b');pixel(208,238,24,76,cyan);pixel(536,238,24,76,cyan)
   }
   crtText(['TAKT.EXE','EVO MESSENGER','MINI CLOUD','TASK BOT'][current],505,49,cyan)
  }
 }else if(view==='skills'){
  crtText('> WHOAMI',135,49,cyan);crtText('GO + JAVA',305,104,mint);crtText('BACKEND @ 2GIS',431,49,cyan)
 }else{
  c.lineWidth=19;c.strokeStyle=cyan;c.strokeRect(205,109,358,230);c.beginPath();c.moveTo(210,119);c.lineTo(384,254);c.lineTo(559,119);c.stroke();crtText('@continuzzz',467,69,mint)
 }
 c.restore();
 const dark=c.createRadialGradient(384,297,153,384,294,467);dark.addColorStop(0,'#00000000');dark.addColorStop(.85,'#00040b33');dark.addColorStop(1,'#00040bbb');c.fillStyle=dark;c.fillRect(0,0,768,576);
 for(let y=1;y<576;y+=5)pixel(0,y,768,2,'rgba(4,17,22,.20)');
 const shine=c.createLinearGradient(0,0,130,320);
 shine.addColorStop(0,'#ffffff3b');shine.addColorStop(.68,'#e1fff809');shine.addColorStop(1,'#ffffff00');
 c.fillStyle=shine;c.beginPath();c.moveTo(12,285);c.quadraticCurveTo(8,19,65,21);c.quadraticCurveTo(387,-13,769,40);c.lineTo(769,119);c.quadraticCurveTo(284,146,12,285);c.fill();
 screenTex.needsUpdate=true;
}
let dirty=true,screenDirty=true,lastBlink=false,scheduled=0,blinkTimer;
function draw(t){
 scheduled=0;
 const zoomTime=low?1:Math.min(1,Math.max(0,(t-zoomStarted)/890));
 const zoomMoving=zoomFrom!==zoomTarget&&zoomTime<1;
 const smooth=zoomTime*zoomTime*(3-2*zoomTime);
 zoom=zoomFrom+(zoomTarget-zoomFrom)*smooth;
 const switchMoving=Math.abs(switchTarget-switchAngle)>.002;
 switchAngle=switchMoving&&!low?switchAngle+(switchTarget-switchAngle)*.24:switchTarget;
 switchPivot.rotation.x=switchAngle;
 const diff=targetTurn+hoverX*.055-turn,vertical=targetTilt+hoverY*.025-tilt;
 const moving=Math.abs(diff)+Math.abs(vertical)>.0005;
 const delta=t-animStart;
 if(moving){turn+=diff*(low?1:.155);tilt+=vertical*(low?1:.155)}
 pivot.rotation.y=turn;
 const diskMoving=!low&&delta<940&&activeDisk>=0;
 if(activeDisk>=0){
  const disk=disks[activeDisk];
  const p=low?1:Math.min(1,Math.max(0,delta/910));
  if(view==='projects'){
   disk.visible=true;
   disk.position.z=3.08-1.08*(1-Math.pow(1-p,3));
   disk.position.y=.923-.25*(1-p)**3;
   disk.rotation.x=.22*(1-p)**3;
  }else{
   disk.position.z=2+1.23*p;
   disk.position.y=.923-.63*p*p;
   disk.rotation.x=.43*p;
   if(p>=1){disk.visible=false;activeDisk=-1}
  }
 }
 if(press>=0){
  const elapsed=t-pressTime;
  keycaps[press].position.y=.258-.06*Math.sin(Math.PI*Math.min(1,elapsed/240));
  if(elapsed>=240)press=-1;
 }
 const blink=!low&&t%4800<152;
 const updateScreen=screenDirty||lastBlink!==blink||diskMoving;
 if(updateScreen){screenPaint(t);screenDirty=false;lastBlink=blink}
 const camAngle=.338+tilt;
 const side=Math.min(1,Math.abs(Math.sin(turn+.399))+.5*Math.abs(1-Math.cos(turn+.399)));
 const steep=Math.min(1,Math.max(0,tilt-.04)*2.1);
 const focus=1.575-.42*steep;
 const dist=Math.max(17.25+side*.87+steep*2.9,(21.75+side*2.9)/camera.aspect);
 camera.position.set(0,focus+Math.sin(camAngle)*dist,Math.cos(camAngle)*dist);
 const aim=vec(0,focus,0);
 if(zoom>.001){
  world.updateWorldMatrix(true,true);
  const screenPosition=monitor.getWorldPosition(vec(0,0,0));
  const approach=screenPosition.clone().add(vec(0,.04,Math.max(3.9,5.4/camera.aspect)));
  camera.position.lerp(approach,zoom);
  aim.lerp(screenPosition,zoom);
 }
 camera.lookAt(aim);
 if(moving||diskMoving||press>=0||switchMoving)renderer.shadowMap.needsUpdate=true;
 if(dirty||moving||updateScreen||press>=0)renderer.render(scene,camera);
 dirty=false;
 if(moving||diskMoving||press>=0||zoomMoving||switchMoving){dirty=true;scheduled=requestAnimationFrame(draw)}
 else if(!low&&view==='home'&&mode===0)blinkTimer=setTimeout(invalidate,Math.max(25,(blink?153:4801)-t%4800));
}
function invalidate(){
 clearTimeout(blinkTimer);dirty=true;
 if(!scheduled&&!document.hidden)scheduled=requestAnimationFrame(draw);
}
function change(page,index){
 const wasProject=view==='projects';
 view=page;current=index;
 if(view==='projects'){
  disks.forEach(g=>g.visible=false);
  activeDisk=current;animStart=performance.now();
  targetTurn=-.26;targetTilt=.04;
 }else{
  if(wasProject)animStart=performance.now();
  reset()
 }
 screenDirty=true;invalidate()
}
function reset(){targetTurn=-.399;targetTilt=.015;hoverX=hoverY=0;invalidate()}
function light(on){
 night=on;sky.intensity=on?.55:1.69;sky.color.set(on?'#8297ff':'#fff8f1');
 keyLight.intensity=on?.7:2.18;keyLight.color.set(on?'#92beff':'#fff5eb');
 fill.intensity=on?.28:.36;
 rim.intensity=on?2.45:1.34;rim.color.set(on?'#ff8148':'#fff5dc');
 glow.intensity=on?3.1:0;
 lampLight.intensity=on?13:0;
 lampLens.emissiveIntensity=on?1.1:0;
 switchTarget=on?.32:-.32;
 switchLamp.color.set(on?'#f7b172':'#62351f');
 switchLamp.emissiveIntensity=on?.8:0;
 screenDirty=true;invalidate()
}
const ray=new T.Raycaster();
function pick(e){
 const r=canvas.getBoundingClientRect();
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-2*(e.clientY-r.top)/r.height),camera);
 for(const hit of ray.intersectObjects(world.children,true)){
  if(hit.object.material.depthWrite===false)continue;
  let m=hit.object;while(m&&m!==world){
   if(!m.visible)break;
   if(m.name)return [m.name,hit.object];
   m=m.parent
  }
 }
 return [];
}
function click(e){
 const [name,obj]=pick(e);
 if(name==='lamp'||name==='lamp-switch'){document.getElementById('lightKey').click();return}
 if(name==='keys'){
  if(press>=0)keycaps[press].position.y=.258;
  press=keycaps.indexOf(obj);pressTime=performance.now();
  window.monitorKey?.(keyLetters.get(obj));
  window.tickSound();
  invalidate();
  return;
 }
 if(name==='screen'){
  if(view==='home'){mode=(mode+1)%3;screenDirty=true;invalidate()}
  else if(view==='projects')window.openMonitor?.('promo');
  else window.pageTo('home')
 }else if(name==='eject'||name==='mouse'||name?.startsWith('disk')){
  if(view==='projects')window.projectNext();else window.pageTo('projects');
 }
 if(name)window.tickSound()
}
const titles={screen:'Нажми на экран',keys:'Клавиатура',lamp:'Сменить освещение','lamp-switch':'Переключить лампу',mouse:'Открыть проекты',eject:'Сменить дискету'};
let hoverFrame;
function targetHint(e){
 if(hoverFrame)return;
 hoverFrame=requestAnimationFrame(()=>{
  hoverFrame=0;
  if(drag||!canvas.matches(':hover'))return;
  const [name]=pick(e);
  const hint=name&&name.startsWith('disk')?'Открыть проекты':titles[name];
  canvas.title=hint||'Потяни, чтобы повернуть';
  canvas.parentNode.classList.toggle('active-target',!!hint);
 })
}
function resize(){
 let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65,1500/Math.max(w,h)));
 renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();invalidate()
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;
 drag=[e.clientX,e.clientY,targetTurn,targetTilt];canvas.setPointerCapture(e.pointerId)
};
canvas.onpointermove=e=>{
 const b=canvas.getBoundingClientRect();
 if(drag){
  targetTurn=drag[2]+(e.clientX-drag[0])*.009;
  targetTilt=Math.max(-.285,Math.min(.62,drag[3]+(e.clientY-drag[1])*.004));
  invalidate()
 }else if(e.pointerType==='mouse'){
  targetHint(e);
  if(low)return;
  hoverX=(e.clientX-b.left)/b.width*2-1;hoverY=(e.clientY-b.top)/b.height*2-1;
  screenDirty=true;invalidate()
 }
};
canvas.onpointerup=e=>{
 if(drag&&Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)click(e);
 drag=null;
};
canvas.onpointercancel=()=>drag=null;
canvas.onpointerleave=()=>{hoverX=hoverY=0;screenDirty=true;invalidate()};
canvas.onkeydown=e=>{
 if(['ArrowRight','ArrowLeft','Enter','Home'].includes(e.key))e.preventDefault();
 if(e.key==='ArrowRight')targetTurn+=.32;
 if(e.key==='ArrowLeft')targetTurn-=.32;
 if(e.key==='Home')reset();
 if(e.key==='Enter'){if(view==='projects')window.openMonitor?.('promo');else{mode=(mode+1)%3;screenDirty=true}}
 invalidate();
};
new ResizeObserver(resize).observe(canvas);
document.addEventListener('visibilitychange',invalidate);resize();
return {change,reset,light,zoom(on){
 zoomFrom=zoom;
 zoomStarted=performance.now();
 zoomTarget=on?1:0;
 if(on){targetTurn=0;targetTilt=-.19;hoverX=hoverY=0}
 else reset();
 invalidate();
}};
}
