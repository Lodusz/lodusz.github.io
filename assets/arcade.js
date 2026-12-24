function arcade(root,signal){
 root.innerHTML=`<canvas id="run-screen" width="480" height="245" aria-label="Сларк перепрыгивает мечников на пути к башне"></canvas>
 <div class="game-controls"><span role="status" id="run-status"></span><button data-focus id="jump" class="primary">Начать</button></div>`;
 const canvas=root.querySelector('canvas'),c=canvas.getContext('2d');
 const status=root.querySelector('#run-status'),button=root.querySelector('#jump');
 // Slark, drawn in the 100 x 96 grid of the supplied sprite.
 // Scan-convert each articulated part in game pixels to retain sharp edges.
 function slark(){
  const air=height>0;
  const running=state==='running';
  const gait=running?distance/8:0, stride=running?Math.cos(gait):1;
  const bob=air?-2:running?Math.round(1.6*Math.cos(gait*2)):0;
  const sw=.67,ox=47,oy=Math.floor(ground-64-height);
  const ink='#100c19',purple='#492050',violet='#753a79',lilac='#aa57aa',
   rim='#e0cadd',coal='#241a2d',red='#b21f49',hot='#ed4671',teal='#3f6767',
   skin='#76a5a0',aqua='#abfaff',steel='#506c81',gold='#ffd664',white='#fff7e2';
  let tx=0,ty=0;
  function poly(color,...pts){
   const xy=[];
   for(let i=0;i<pts.length;i+=2)xy.push([ox+sw*(pts[i]+tx),oy+sw*(pts[i+1]+ty)]);
   const ys=xy.map(v=>v[1]);
   for(let y=Math.floor(Math.min(...ys));y<Math.ceil(Math.max(...ys));y++){
    const hits=[];
    for(let i=0;i<xy.length;i++){
     const [a,b]=xy[i],[u,v]=xy[(i+1)%xy.length];
     if((b>y+.5)!==(v>y+.5))hits.push(a+(u-a)*(y+.5-b)/(v-b));
    }
    hits.sort((a,b)=>a-b);
    for(let i=0;i<hits.length;i+=2){
     const x=Math.round(hits[i]);
     rect(x,y,Math.max(1,Math.round(hits[i+1])-x),1,color);
    }
   }
  }
  function dot(x,y,w,h,color){rect(ox+(tx+x)*sw,oy+(ty+y)*sw,w*sw,h*sw,color)}
  function leg(side){
   const swing=side*stride;
   const lift=air?(side===1?19:12):Math.max(0,side*Math.sin(gait))*13;
   const hip=43+side*7,kx=air?(side===1?72:31):44+swing*19+lift*.36;
   const ky=76-lift*.52+bob,ax=air?(side===1?54:15):39+swing*20-lift*.55,ay=94-lift;
   poly(ink,hip-7,64+bob,hip+5,62+bob,kx+7,ky-4,kx+5,ky+4,ax+3,ay-4,ax+11,ay-2,ax+12,ay+1,ax-6,ay+1,ax-5,ay-5,kx-7,ky+4,kx-8,ky-3);
   poly(side===1?teal:'#24414a',hip-5,66+bob,hip+4,64+bob,kx+5,ky-3,kx+2,ky+2,kx-5,ky+2);
   poly(side===1?skin:teal,kx-3,ky-6,kx+5,ky-3,ax+1,ay-5,ax+7,ay-1,ax-4,ay-1,kx-4,ky+2);
   dot(kx,ky-4,4,3,'#a9c39d');dot(ax-2,ay-5,3,3,skin);
  }
  leg(-1);leg(1);
  ty=bob;
  // Belt and chest.
  poly(ink,29,53,45,41,68,46,61,59,68,71,53,74,43,71,30,68);
  poly('#515155',34,61,45,49,60,48,57,63,46,68,36,65);
  poly('#939e92',41,62,47,58,51,60,48,64);
  poly('#965731',31,60,38,65,52,66,50,70,37,69,31,66);
  dot(34,63,3,3,'#de9d60');
  // Forward arm and hooked blade.
  tx=air?3:Math.round(-stride*2);
  poly(aqua,76,68,86,71,95,60,100,41,100,60,92,69,89,75,82,75);
  poly(ink,76,67,86,65,93,57,96,46,99,43,98,60,89,72,84,72);
  poly(steel,80,65,91,60,96,50,95,60,88,69,83,70);
  poly('#bed081',83,64,96,51,94,58,87,64);
  poly(ink,53,55,66,54,71,60,81,59,83,66,75,72,65,70,55,65);
  poly(purple,55,59,65,55,69,67,63,68,56,64);
  poly(steel,67,61,75,61,79,59,80,65,74,70,69,69);
  dot(70,62,6,2,skin);dot(74,67,3,3,gold);dot(78,61,2,4,rim);
  // Near arm, spiked shoulder and the second blade.
  tx=air?-3:Math.round(stride*2);
  poly(aqua,19,28,8,43,5,55,15,62,20,65,15,69,4,63,0,57,1,43,8,34);
  poly(ink,15,34,8,44,7,52,18,56,17,64,10,63,4,57,4,45);
  poly('#91a76a',12,40,9,47,13,51,13,55,8,52,7,45);
  poly(ink,13,58,17,51,23,50,29,52,30,59,24,65,16,63);
  poly(teal,15,58,20,53,26,54,27,59,23,63,17,61);
  dot(18,55,5,2,skin);dot(21,59,2,3,coal);
  poly(red,17,45,17,36,24,23,28,16,25,37);
  poly(ink,14,54,16,48,20,47,23,30,26,27,25,42,31,41,37,47,30,52,28,58,24,53);
  poly(purple,16,51,23,46,25,35,25,44,31,43,34,48,27,52);
  poly(rim,16,52,18,49,26,49,29,52,24,51);
  tx=0;
  poly(ink,30,40,37,32,38,14,40,14,42,30,47,31,53,40,49,52,43,57,36,55);
  poly(violet,31,40,36,35,40,45,46,35,49,38,48,50,43,55,37,52);
  poly(lilac,33,38,36,37,41,47,46,41,45,47,40,50);
  poly(red,38,16,40,16,41,29,44,34,40,42,37,38);
  dot(38,19,1,11,white);
  // Swept red crest, dark dorsal plate and bright cutting edge.
  const wind=running?Math.round(2*Math.sin(gait*2)):0;
  poly(red,35,30,45,22,57,23,44,15+wind,67,20,72,20,57,11,43,9+wind,50,6+wind,68,8,64,3,77,9,85,21,86,35,78,35,60,28,45,27);
  poly(hot,52,8,68,10,78,17,84,25,83,29,74,18);
  poly(ink,57,11,68,12,78,19,84,27,81,37,65,32,59,26,46,25,54,22,71,24,70,20);
  poly(coal,62,13,71,15,82,26,78,33,67,29,72,24,71,19);
  poly(rim,57,11,68,11,76,15,83,24,83,27,74,17,68,13);
  // Jaw, teeth, eye and brow.
  poly(ink,42,24,54,23,58,25,61,23,62,28,70,28,81,34,89,42,83,46,79,47,82,52,87,54,87,57,59,57,54,51,50,39,48,30);
  poly(violet,60,50,78,48,85,55,63,55);
  poly(rim,61,54,84,55,81,56,64,56);
  for(let i=0;i<6;i++)poly(white,65+2.6*i,47,68+2.6*i,47,67+2.6*i,50+(i%2));
  poly(violet,45,26,60,29,66,29,79,35,87,42,83,45,69,46,61,47,57,52,53,47,50,34);
  poly(lilac,49,29,58,32,60,36,60,41,55,37,51,36);
  poly('#562450',60,31,75,35,83,41,73,41,71,43,61,39);
  poly('#99539b',61,29,70,31,83,38,86,42,80,41,72,36,69,37);
  poly(rim,46,26,58,27,61,30,62,28,62,35,60,32,57,29,51,28);
  poly(rim,62,36,74,41,87,41,85,43,73,43);
  poly('#c0a3ba',52,41,59,44,67,44,60,47,59,49,54,46);
  poly(gold,54,37,60,41,66,41,69,44,61,44,57,41);
  dot(63,41,3,3,white);dot(58,41,4,2,gold);
  dot(80,40,2,1,white);
 }
 const knight=[
  '...........rrr.....',
  '.........roooorr...',
  '..........rr.roor..',
  '.......sgggggs.rr..',
  '......sllllldds....',
  '......sldldldds....',
  '.....sggggggggds...',
  '.....ssssslddds....',
  'w....srrrslddds....',
  'lw....sssldddss....',
  '.lw..slllgllllds...',
  '..lw.sddsgdlddds...',
  '...lw.gddgsllls....',
  '...gggsrrrsddds....',
  '....ssrrggrrss.....',
  '......sdds.sdds....',
  '.....sddds.sddds...',
  '.....sssss.sssss...'
 ];
 const palette={s:'#120f27',g:'#e4993f',b:'#295499',c:'#4fe3d2',o:'#ff8a36',y:'#ffed62',r:'#bd293b',w:'#eefff7',l:'#a5a0ba',d:'#494062'};
 const ground=192,finish=2160,speed=143;
 const enemies=[397,647,893,1088,1372,1559,1797,1998];
 let state='ready',distance=0,height=0,velocity=0,frame,last=0;
 function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
 function sprite(rows,x,y){
  const step=state==='running'&&Math.floor(distance/14)%2;
  rows.forEach((row,j)=>[...row].forEach((p,i)=>{
   if(p==='.')return;
   const lift=j>14&&(step?i<10:i>=10)?3:0;
   rect(x+i*2,y+2*j-lift,2,2,palette[p]);
  }));
 }
 function fir(x,y,h,tone){
  rect(x-2,y-h,4,h,tone);
  for(let i=0;i<4;i++){
   for(let j=0;j<h*.34;j+=3){
    const span=j*(.42+.08*i);
    rect(x-span,y-h+i*h*.18+j,span*2,4,tone);
   }
  }
 }
 function tower(x,y,scale,near){
  c.save();c.translate(Math.floor(x),y);c.scale(scale,scale);
  const a=near?'#241832':'#704265',b=near?'#503455':'#925173';
  rect(-16,-80,32,80,a);rect(-9,-75,17,75,b);
  for(let i=0;i<3;i++){
   rect(-21+i*6,-88-i*10,42-i*12,11,a);
   rect(-22+i*6,-90-i*10,44-i*12,3,b);
   rect(-21+i*6,-96-i*10,3,7,a);rect(18-i*6,-96-i*10,3,7,a);
  }
  rect(-2,-128,4,22,a);rect(2,-128,18,8,'#b1293f');rect(14,-125,11,7,'#b1293f');
  for(let i=0;i<3;i++)rect(-5+5*i,-70,2,11,'#ffb859');
  rect(-6,-24,12,24,'#21152f');
  c.restore();
 }
 function flame(x,y,seed){
  const pulse=Math.floor(3*Math.sin(distance*.14+seed));
  rect(x-5,y-10,11,11,'#cc3426');
  rect(x-3,y-14+pulse,6,11,'#fa672a');
  rect(x+2,y-19-pulse,3,14,'#ff9348');
  rect(x-2,y-9,6,10,'#ffd978');
  rect(x,y-5,3,5,'#fff6b8');
  rect(x+4,y-27+pulse*2,2,2,'#ffaf55');
 }
 function deadTree(x,y,h,tone){
  for(let i=0;i<12;i++){
   const off=i<5?0:i<9?i-5:14-i;
   const yy=y-h*i/12;
   rect(x+off*2-5,yy,12-i,h/12+1,tone);
   if(i===5||i===8||i===9){
    const dir=i===8?1:-1;
    for(let j=0;j<7;j++){
     rect(x+off*2+dir*j*4,yy-j*4,6,7,tone);
     if(j===4)rect(x+off*2+dir*j*4,yy-j*4-10,3,12,tone);
    }
   }
  }
 }
 function draw(){
  const sky=c.createLinearGradient(0,0,0,175);
  const danger=Math.max(0,Math.min(1,(distance-500)/1050));
  const mix=(a,b)=>'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*danger)).join(',')+')';
  sky.addColorStop(0,'#17192e');
  sky.addColorStop(.42,mix([47,93,110],[106,43,69]));
  sky.addColorStop(.75,mix([255,161,96],[250,89,48]));
  sky.addColorStop(1,'#ffcd79');
  rect(0,0,480,245,sky);
  for(let j=-35;j<=35;j++){
   const w=Math.round(Math.sqrt(1225-j*j));rect(345-w,88+j,2*w,1,'#ffe6a0');
  }
  const wrap=(v,m)=>(v%m+m)%m;
  for(let i=0;i<24;i++){
   const x=wrap(97*i-distance*.06,590)-91,y=44+i*43%81;
   rect(x,y,18+i*19%77,2,'#ffd99450');rect(x+15,y-2,24,2,'#ffd99448');
  }
  for(let j=0;j<2;j++){
   const ridge=j?mix([42,67,81],[96,41,57]):mix([108,97,109],[151,60,67]);
   for(let i=0;i<480;i+=3){
    const v=i+distance*(j?.24:.12);
    const y=123+j*24+Math.sin(v*.034)*14+Math.cos(v*.075)*4+Math.sin(v*.015)*17;
    rect(i,y,3,193-y,ridge);
   }
   if(!j){
    for(let i=0;i<4;i++)tower(wrap(i*190-distance*.19,760)-35,168,[.83,.57,.99,.69][i],false);
   }
  }
  for(let i=0;i<25;i++){
   const x=wrap(i*51-distance*.45,620)-65;
   const charred=x+distance*.45>762;
   (charred?deadTree:fir)(x,192,42+(i*29)%77,charred?'#45223a':'#173e47');
  }
  for(let i=0;i<10;i++){
   const x=wrap(i*89-distance*.66,890)-96;
   const burnt=x+distance*.66>1000;
   (burnt?deadTree:fir)(x,206,62+(i*41)%98,burnt?'#241328':'#102938');
   if(i%3===0){
    rect(x+36,123,3,72,'#1f172e');
    rect(x+30,128,15,34,burnt?'#921d38':'#137769');rect(x+33,130,2,20,burnt?'#db674c':'#60d6ab');
    if(burnt)flame(x+37,124,i);
    rect(x+35,136,5,5,'#ffb745');rect(x+36,132,3,13,'#ffb745');
   }
  }
  for(let i=0;i<42;i++){
   const x=wrap(43*i-distance*.83,480);
   rect(x,142+19*Math.sin(i*81+distance*.013)+i%17,2,2,'#ffb365');
  }
  for(let x=112-wrap(distance,340);x<490;x+=340){
   rect(x-9,152,18,40,'#302439');rect(x-6,156,5,36,'#654359');
   rect(x-12,148,24,7,'#764659');rect(x-12,147,24,2,'#d28459');
   flame(x,147,x+distance);
  }
  tower(finish+121-distance,ground,1.22,true);
  rect(0,ground,480,56,'#1b142c');
  for(let k=0;k<3;k++){
   for(let i=-wrap(distance+21*k,48);i<480;i+=48){
    const y=ground+16*k;
    rect(i,y,46,14,['#705065','#46324f','#34243e'][k]);
    rect(i,y,46,3,k?'#61405a':i+distance>1140?'#e3926d':'#94ca83');rect(i+30,y+5,9,2,'#332840');
   }
  }
  for(let i=0;i<19;i++){
   const x=wrap(i*53-distance*1.23,530)-25;
   if(x+distance*1.23<1360)fir(x,273,39+(17*i)%33,'#0e2028');
   else{
    for(let j=0;j<12;j++)rect(x+j*2,211+j*3,2+j*3,42-j*3,'#201327');
    rect(x+19,231-i%6,2,3,'#ff663d');
   }
  }
  for(const enemy of enemies){
   const x=enemy-distance;
   if(x<-45||x>481)continue;
   rect(x+9,ground-1,31,3,'#21142b');
   sprite(knight,x,ground-36);
  }
  rect(68,ground-1,28,3,'#21142b');
  slark();
  const score=enemies.filter(x=>x-distance<41).length;
  c.fillStyle='#ffdfad';c.font='bold 12px monospace';c.fillText('БАШНЯ',17,23);
  rect(76,15,343,7,'#1b162c');rect(76,15,343*Math.min(1,distance/finish),7,'#ffa559');
  for(const x of enemies)rect(76+x/finish*343,14,2,9,'#ffdba5');
  c.fillText(score+' / 8',431,23);
  if(state==='won'||state==='lost'){
   rect(128,70,224,45,'#170f28ee');
   c.fillStyle='#ffdfad';c.font='bold 18px monospace';c.textAlign='center';
   c.fillText(state==='won'?'БАШНЯ ВЗЯТА':'ПОПРОБУЙ ЕЩЁ',240,99);c.textAlign='start';
  }
 }
 function tick(time){
  const dt=last?Math.min(.05,(time-last)/1000):0;
  last=time;distance+=speed*dt;
  height=Math.max(0,height+velocity*dt-475*dt*dt);
  velocity=height?velocity-950*dt:0;
  const hit=enemies.some(x=>x-distance<89&&x-distance>41&&height<31);
  if(hit||distance>=finish){
   state=hit?'lost':'won';button.textContent='Ещё раз';
   status.textContent=hit?'Мечник остановил тебя. Прыгай чуть раньше!':'Все восемь мечников позади!';
  }else frame=requestAnimationFrame(tick);
  draw();
 }
 function jump(){
  if(state!=='running'){
   state='running';last=distance=height=velocity=0;
   button.textContent='Прыжок';status.textContent='Пробел, ↑ или клик по экрану';
   frame=requestAnimationFrame(tick);
  }else if(!height)velocity=374;
 }
 status.textContent='Перепрыгни 8 мечников и доберись до башни.';
 button.onclick=canvas.onclick=jump;
 document.addEventListener('keydown',e=>{
  if((e.code==='Space'||e.code==='ArrowUp')&&e.target!==leave){
   e.preventDefault();if(!e.repeat)jump();
  }
 },{signal});
 signal.addEventListener('abort',()=>cancelAnimationFrame(frame),{once:true});
 draw();
}
