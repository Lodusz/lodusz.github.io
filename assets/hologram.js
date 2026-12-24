// The CRT and lightweight layout share one particle scene. No camera or network input.
const contactDisplay=(()=>{
 const canvas=document.createElement('canvas');
 canvas.width=768;canvas.height=576;canvas.setAttribute('aria-hidden','true');
 const c=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const plane=new Path2D(document.querySelector('#plane path').getAttribute('d'));
 const clamp=x=>Math.max(0,Math.min(x,1));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const points=[],tones=[];
 let step;
 const teal=c.createRadialGradient(364,274,12,368,264,435);
 teal.addColorStop(0,'#274437');teal.addColorStop(.63,'#122923');teal.addColorStop(1,'#0c1919');
 for(let i=0;i<64;i++){
  const t=i/63;
  tones.push('rgb('+Math.round(65+186*t)+','+Math.round(135+120*t)+','+Math.round(112+132*t)+')');
 }

 function prepare(){
  // Five-bit light samples from Maxim's portrait. Dots are empty space.
  const scan=[
   '....................................................',
   '........................1111........................',
   '..................33311012122233....................',
   '................335533313213323333..................',
   '...............11677453120032233122.................',
   '.............110010122321122233221233...............',
   '............0000000000111112124222222...............',
   '...........100000111331111221232222222..............',
   '..........110000000033101012222222222112............',
   '..........0100000000000010011122222232222...........',
   '.........00000000000000010300012122222222...........',
   '.........000000000004EGFDDED51111222222223..........',
   '........1100000016DFINNOONLMKFA62111223222..........',
   '........1100017CHLNNNNMNNNMNMLMIEB721112223.........',
   '........00003BIKKMLMNOONMNOONMNNMMHC5212222.........',
   '........0003BGJLLMLNPQQPONPPOONMMOLJB721222.........',
   '........0009EHLMNMNNPPQQOPQPONNNONMKGC60122.........',
   '.......1103GGJMNNNNOOPPRQQQOONNNOONLJIA3122.........',
   '.......1106HHKNNNOOOOOORRRRPOOONNNNMKKG7122.........',
   '........006GHJMNNOOPOOPQRRRPOOONNMNLKKHA212.........',
   '........006FIJLMNNOPOOQQRRRQONNNMMMLKIHC312.........',
   '........018FIILMMOPQPQQRSRRQOONNMNMLKJID423.........',
   '........018FIIKMMOPQRQRRRSSRRQPONONKKKJ9323.........',
   '........007HIJMOPPRSRSSRRTTSTTTRQQPMLLK7223.........',
   '........008JJLNPQSTSTSTSTTUUTUTRRRMLNLL6233.........',
   '........00FKIEBA547ENRTTSRTSJC610378DGK9023.........',
   '........02LG400000004INPQPRJ40000000008I322.........',
   '........04M5024AGID98DKOQQRJACFKQPKFD33J612.........',
   '.........3L99HMQPMGDEDINQQQHDEDFFKLOOJEJA02.........',
   '.........9LHJHA3008BCCFLQQOCFGDD0003CIHJD0..D.......',
   '......FF0CLHE30J00PTEEEKPQMEKEIR24P809GIF0FFDD......',
   '.....CEN0DKHA0BLCCPIFKIJPQLFNJGLIFD76BHIG0LQF.......',
   '......FM3GKJGEFFHLKJKJJLPRMHJLJJKKKKIIJIG1KRF.......',
   '......FO6HKKJLMMLKKKKJKLPROHJKMKKMNMLKKIHALQF.......',
   '......FOCIKKKLMNMMOOMKIIOQPGINOPONOONNMJGHQPF.......',
   '......FNIHJKLJMNNOPPOLHLQSQJGOOPOOPOONMIEFQQF.......',
   '......FQIGJKLMMOOPPPPIIPSTSMDOQQPPPPPOMIEGRF........',
   '.......FGGKKLNOOPPPPPFKPTVUMFMSQPPQPONKHDEKF........',
   '.......FFFJJLNOPOOPRPGJGNOKDHLSRPPPONLKHELKF........',
   '........FHKKLMOPOOPRPFD0DG57FOTRPPPOMLJGDKF.........',
   '........FGJKLMNOOPPRQJGIKJJJKQSQPOOOLKJFENF.........',
   '........FHIJKLNOOOOPPONORQROPQPPOONMKIHEFF..........',
   '........FGHJJLNNNMMNONNQSSTPOQPONNMLJIHF............',
   '.........CHHJLMNMMLNNNOQRRSQOPPNMMMLIIHC............',
   '..........CHIKLMLKKMNOQRRQSRPPPNLLLKJIFC............',
   '...........CIJLMLKKNOPNLLOLLOQPMKLKKJIC.............',
   '...........CHJKLLJIHHFDEDDC99BDIKLLKJHC.............',
   '............CILNNJHA59BBAACCCCGKKMMJIHC.............',
   '............CIKMMLLMKKOPPPPMLNOMKLLIHFC.............',
   '.............7JLLKLNMKMMLMMLNMMMLKJHFAC3............',
   '.............7JKKKLNLJKHCDEHLMLLKJIHB9G34...........',
   '.............5JJJJKLKKLKKKJMNMMLKJIE9EH45...........',
   '............00FHHIKMLKLNPRQPOOOMKIE9BGH456..........',
   '............009AFJKNMNPQSTTSRPPMID9AEIG456..........',
   '...........100D59GKNNNOPQRRSQOOKC77DGJG5566.........',
   '...........100EB37GKMLNOONOPQONF56BEHKF5566.........',
   '...........100CFA44AHJKLLMLLKID67DFHIMF5676.........',
   '..........22107ECA6238ABAAA96438DFGIKJ757767........',
   '..........12102EEDA951222332237CFGHKMC5677777.......',
   '..........001005FFCA8664555668CFGIJMH567777776......',
   '........010011006IHEA9AAAABBBCDFHJLK5577777777666...',
   '.....0000210010002GHEDCCDCECDEHIJLN936777777777666..',
   '...1100101110002001DIHEEDCEEFGHIKNI457777777777777..',
   '.2221000100100011000BJHHFEGGGHIKML4267777777777777..',
   '.222220100011110100004FIHHIIIIKMG11256667777777777..',
   '.3332212100011100000000777777777001246677777777777..'
  ];
  let seed=251;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  step=528/scan.length;
  for(let j=0;j<scan.length;j++)for(let i=0;i<scan[j].length;i++){
   const code=scan[j][i];
   if(code==='.')continue;
   const x=(i+.5-scan[j].length/2)*step,y=24+(j+.5)*step;
   const shade=j<11 ? .06 : Math.round(parseInt(code,32)*12/31)/12;
   // Only the two eye regions change shade during a blink.
   const eye=Math.min(Math.abs(i-16),Math.abs(i-33));
   const lid=eye<=3&&j>=29&&j<=31 ? (j===31 ? .12 : eye===3 ? .48 : .6) : shade;
   // Rounded head and a shallow raised ridge for the nose give nearby
   // points more parallax than the ears and the edges of the silhouette.
   const head=Math.sqrt(clamp(1-(x/163)**2-((y-251)/246)**2));
   const nose=Math.exp(-((x/33)**2+((y-302)/49)**2));
   const z=head*100+52*nose-54;
   const scatter=noise();
   points.push({x,y,z,shade,lid,sx:(noise()-.5)*644,sy:(noise()-.5)*368,delay:scatter});
  }
  // Sample the same plane cutout as the Telegram button, then pair the
  // two shapes once. A reversal follows the exact same paths home.
  const slots=[];
  const radius=30;
  for(let j=-radius;j<=radius;j++)for(let i=-radius;i<=radius;i++){
   if(i*i+j*j<radius*radius&&!c.isPointInPath(plane,12+i*12/radius,12+j*12/radius))
    slots.push([i*169/radius,j*169/radius]);
  }
  for(let i=points.length-1;i>0;i--){
   const j=Math.floor(noise()*(i+1));
   [points[i],points[j]]=[points[j],points[i]];
  }
  points.forEach((p,i)=>{p.to=slots[Math.floor(i*slots.length/points.length)]});
 }

 function emblem(x,y,r){
  c.save();
  c.translate(x,y);
  c.fillStyle='#0c1919';c.beginPath();c.arc(0,0,r+7,0,Math.PI*2);c.fill();
  c.fillStyle='#d5f6df';c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
  c.scale(r/12,r/12);c.translate(-12,-12);c.fillStyle='#15312a';c.fill(plane);
  c.restore();
 }
 let refresh=null,start=0,last=0,timer=0,frame=0;
 let morph=0,target=0,px=0,py=0,amount=0,onGlass=false,wake=0;
 let overLink=false,feedbackTimer=0;
 function paint(now){
  const reduced=motion.matches;
  const dt=Math.max(0,Math.min(now-last,80));
  last=now;
  const age=now-start;
  const arrival=reduced?1:clamp(age/970);
  morph=reduced?target:morph+Math.sign(target-morph)*Math.min(Math.abs(target-morph),dt/490);
  const blend=smooth(morph);
  const active=onGlass&&!reduced?1:0;
  amount+=(active-amount)*(1-Math.exp(-dt/86));
  if(Math.abs(active-amount)<.01)amount=active;
  wake*=Math.exp(-dt/135);
  if(wake<.02||reduced)wake=0;
  const sweep=reduced?Infinity:age%5600;
  const scanY=(sweep-200)*.72;
  const blink=smooth((sweep-2920)/80)*(1-smooth((sweep-3020)/130));
  const nod=smooth((sweep-2680)/345)*(1-smooth((sweep-3025)/530));
  const lift=nod*4;
  const yaw=(px-384)*.00057*amount,pitch=(py-288)*.00051*amount+.031*nod;
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);
  c.fillStyle=teal;c.fillRect(0,0,768,576);

  // Small viewfinder marks stay fixed while the cloud moves.
  c.fillStyle='#99c7ab';c.globalAlpha=.72*(1-blend);
  for(const x of [128,640])for(const y of [83,477]){
   c.fillRect(x,y,x<384?42:-42,5);
   c.fillRect(x,y,5,y<288?40:-36);
  }
  c.globalAlpha=1;
  for(const p of points){
   const forming=1-smooth((arrival-p.delay*.27-p.y*.00061)/.43);
   const m=smooth((morph-p.delay*.25)/.75);
   const drift=forming+m*(1-m)*.85;
   let x=384+p.x*cy+p.z*sy;
   let y=270+(p.y-270)*cx+(p.z*cy-p.x*sy)*sx+lift;
   const d=amount*wake*clamp(1-((x-px)**2+(y-py)**2)/6600);
   const glow=clamp(1-Math.abs(scanY-y)/59);
   const ripple=d*d*.046;
   x+=(x-px)*d*.22+p.sx*ripple;
   y+=(y-py)*d*.22+p.sy*ripple;
   x+=(384+p.to[0]-x)*m+p.sx*drift;
   y+=(225+p.to[1]-y)*m+p.sy*drift;
   const tone=p.shade+(p.lid-p.shade)*blink;
   const light=clamp(tone**1.28+.18*glow+.17*d);
   const size=(step*(.84+.12*light)*(1-m)+5.4*m)*(1-forming*.78);
   const ink=tone<.15&&m<.01;
   c.fillStyle=ink?'#0c201e':tones[Math.round((light+(1-light)*m)*63)];
   c.globalAlpha=ink ? .88 : (.34+.66*light)*(1-m)+m;
   c.fillRect(x-size/2,y-size/2,size,size);
  }
  if(blend<1){
   c.globalAlpha=1-blend;
   emblem(582,431,72+amount*6);
  }
  if(blend>0){
   c.globalAlpha=blend;
   c.fillStyle='#e2f6e5';c.textAlign='center';c.font='bold 69px "Courier New",monospace';
   c.fillText('@continuzzz',384,491+20*(1-blend));
  }
  c.globalAlpha=1;
  refresh();
  if(reduced)return;
  // Rest between interactions, phosphor sweeps and blinks.
  if(morph!==target||amount!==active||wake||arrival<1)queue();
  else if(blend<1){
   if(sweep<1110)timer=setTimeout(queue,38);
   else if(sweep<2680)timer=setTimeout(queue,2680-sweep);
   else if(sweep<3550)queue();
   else timer=setTimeout(queue,5600-sweep+120);
  }
 }
 function queue(){
  clearTimeout(timer);
  if(!refresh||frame||document.hidden)return;
  frame=requestAnimationFrame(now=>{frame=0;paint(now)});
 }
 function connect(fn){
  if(fn&&refresh)return;
  cancelAnimationFrame(frame);clearTimeout(timer);frame=0;
  clearTimeout(feedbackTimer);feedbackTimer=0;overLink=false;
  refresh=fn;
  if(!fn)return;
  if(!points.length)prepare();
  start=last=performance.now();
  amount=morph=target=wake=0;onGlass=false;
  paint(start);
 }
 function point(u,v){
  if(!refresh||motion.matches)return;
  if(u===undefined&&!onGlass)return;
  onGlass=u!==undefined;
  if(onGlass){
   const x=u*canvas.width,y=v*canvas.height;
   wake=clamp(wake+Math.hypot(x-px,y-py)/85);
   px=x;py=y;
  }
  queue();
 }
 function telegram(){
  if(!refresh)return;
  target=overLink||feedbackTimer||document.querySelector('#telegram:focus-visible,#copy:focus-visible')?1:0;
  queue();
 }
 function copied(){
  if(!refresh||overLink)return;
  clearTimeout(feedbackTimer);
  feedbackTimer=setTimeout(()=>{feedbackTimer=0;telegram()},1700);
  telegram();
 }
 for(const button of document.querySelectorAll('#telegram,#copy')){
  button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){overLink=true;telegram()}});
  button.addEventListener('pointerleave',()=>{overLink=false;telegram()});
  button.addEventListener('focus',telegram);
  button.addEventListener('blur',telegram);
 }
 motion.addEventListener('change',queue);
 document.addEventListener('visibilitychange',queue);
 return {canvas,connect,point,copied};
})();
