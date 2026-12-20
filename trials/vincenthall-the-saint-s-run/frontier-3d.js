'use strict';
const $ = id => document.getElementById(id);
const canvas = $('world'), c = canvas.getContext('2d');
const stages = [
  {name:'San Diego',region:'California coast',sky:'#8fc8d2',haze:'#ffdfae',road:'#c9905d',ground:'#b4a068',rock:'#aa7053'},
  {name:'Painted Canyon',region:'Arizona desert',sky:'#88b7c9',haze:'#fbd49e',road:'#c57e54',ground:'#b5694d',rock:'#9a503a'},
  {name:'High Divide',region:'Rocky Mountains',sky:'#89b5c8',haze:'#e8e9cf',road:'#ab9272',ground:'#82916b',rock:'#737e7a'},
  {name:'Tallgrass Trail',region:'Great Plains',sky:'#9bc6c7',haze:'#f5dd9f',road:'#ba935c',ground:'#a3a059',rock:'#a8895c'},
  {name:'Atlantic Shore',region:'Eastern seaboard',sky:'#92bdce',haze:'#e7dab9',road:'#b69e7a',ground:'#849a70',rock:'#7e8b80'}
];
const riders=[
  {name:'June Calder',stand:'Copper Kite',color:'#dc843c',ability:'gust'},
  {name:'Moss Vale',stand:'Glass Hart',color:'#42ad9f',ability:'snare'},
  {name:'Kit Rowan',stand:'Blue Bell',color:'#5688cb',ability:'pulse'}
];
const relics=['Finger bone','Rib fragment','Vertebra','Heel bone','Heartstone'];
const keys=new Set(),heldPointers=new Map();
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rand=i=>{const t=Math.sin(i*127.1+43)*43758.5453;return t-Math.floor(t)};
const center=z=>5*Math.sin(z*.019)+9*Math.sin(z*.007);
const ground=z=>1.2*Math.sin(z*.028)+1.8*Math.sin(z*.011);
let mode,stage,miles,z,x,stamina,rank,time,boost,stun,fireCD,invuln,passes,drift,travelled;
let racers,objects,shots,found,nextSpawn,relicDue,spawnIndex,chatCD,camX,camY,camZ,last=0,uiTick=0,audio,sound=false;
let attackCount=0,sceneWidth=960,sceneHeight=560,focal=570,horizon=165;
const labels={ready:'AT THE GATE',play:'RACING',pause:'PAUSED',win:'FINISHED',lose:'RACE OVER'};
function say(title,detail){$('message').textContent=title;$('hint').textContent=detail}
function tone(hz,dur=.12){
  if(!sound||!audio)return;
  const oscillator=audio.createOscillator(),gain=audio.createGain();
  oscillator.frequency.value=hz;oscillator.frequency.exponentialRampToValueAtTime(Math.max(60,hz*.6),audio.currentTime+dur);
  gain.gain.setValueAtTime(.035,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+dur);
  oscillator.connect(gain);gain.connect(audio.destination);oscillator.start();oscillator.stop(audio.currentTime+dur);
}
function newRacer(i,dist,side){
  return {kind:i%3,z:z+dist,x:side,lane:side,speed:15.2+rand(i+2)*4,phase:rand(i+3)*6,cd:4+i*1.8,stun:0,ally:0};
}
function seedStage(){
  racers=[newRacer(0,14,-2.8),newRacer(1,23,2.2),newRacer(2,40,-.5)];
  shots=[];objects=[{type:'boost',x:-.9,z:z+34},{type:'trap',x:2,z:z+53}];
  nextSpawn=z+74;relicDue=185;spawnIndex=stage*51;
}
function reset(){
  mode='ready';stage=miles=z=x=time=boost=stun=fireCD=invuln=passes=drift=travelled=chatCD=attackCount=0;
  rank=2400;stamina=100;keys.clear();heldPointers.clear();found=new Set();seedStage();
  say('Ready to ride?','Green arrows boost speed. Avoid red spikes and collect the gold relic in each stage.');ui();draw();
}
function ui(){
  $('status').textContent=labels[mode];$('go').textContent={ready:'Start race  →',play:'Pause  Ⅱ',pause:'Resume  →',win:'Race again  ↻',lose:'Try again  ↻'}[mode];
  $('stageNum').textContent='STAGE 0'+(stage+1)+' / 05';$('location').textContent=stages[stage].name;
  $('rank').innerHTML=rank.toLocaleString()+' <em>/ 2,400</em>';
  $('distance').textContent=Math.floor(miles).toLocaleString();
  $('stamina').innerHTML=Array.from({length:10},(_,i)=>'<i style="opacity:'+(i<Math.ceil(stamina/10)?1:.18)+'"></i>').join('');
  $('stamina').setAttribute('aria-label','Stamina '+Math.ceil(stamina)+' percent');
  $('stages').innerHTML=stages.map((s,i)=>'<li class="'+(i===stage?'active':i<stage?'done':'')+'"><span class="num">'+(i<stage?'✓':'0'+(i+1))+'</span><div><strong>'+s.name+'</strong><small>'+s.region+'</small></div></li>').join('');
  $('count').textContent=found.size+' / 5';$('slots').innerHTML=relics.map((s,i)=>'<span class="slot '+(found.has(i)?'found':'')+'" title="'+s+'">'+['✧','❖','✥','✣','✦'][i]+'</span>').join('');
  const near=mode==='play'&&neighbor();$('combatHud').innerHTML='VIOLET SWIFT <b>'+(boost>0?'BOOST '+Math.ceil(boost)+'s':near?'E · TALK TO '+riders[near.kind].name.toUpperCase():'∞ SPIN NAILS')+'</b>';
}
function toggle(){
  if(mode==='win'||mode==='lose')reset();
  if(mode==='play'){mode='pause';keys.clear();say('Race paused','Resume to return to the trail.')}
  else{mode='play';$('go').blur();say('Violet Swift rides with you','Steer toward a rival and hold Space to fire spinning nails.');tone(360)}
  ui();draw();
}
function neighbor(){return racers.filter(r=>Math.abs(r.z-z)<18&&Math.abs(r.x-x)<4.8).sort((a,b)=>Math.abs(a.z-z)-Math.abs(b.z-z))[0]}
function talk(){
  if(chatCD>0)return;const r=neighbor();
  if(!r){say('Ride alongside a racer','Press E when a rider is close enough to hear you.');return}
  chatCD=3;const n=riders[r.kind];if(r.ally>0){say(n.name,'“Stay close. My Stand will hold its fire.”');return}
  r.ally=12;boost=Math.max(boost,2.8);say(n.name+' shares a slipstream','“Ride with me!” Speed boost gained. '+n.stand+' holds fire for 12 seconds.');tone(600);
}
function target(){
  return racers.filter(r=>r.z>z+1&&r.z<z+55&&Math.abs(r.x-x)<2.1).sort((a,b)=>a.z-b.z)[0];
}
function fire(){
  if(fireCD>0)return;
  const r=target(),dist=r?r.z-z:24;const side=x-1.05;
  shots.push({type:'nail',x:side,z:z+.6,dx:((r?r.x:x)-side)*61/Math.max(4,dist),vz:79,life:1.45});
  fireCD=.24;attackCount++;tone(390,.06);
}
function press(k){if(mode!=='play')return;keys.add(k);if(k==='KeyE')talk();if(k==='Space')fire()}
const valid=new Set(['ArrowLeft','ArrowRight','KeyA','KeyD','Space','ShiftLeft','ShiftRight','KeyE','KeyP']);
window.addEventListener('keydown',e=>{
  if(!valid.has(e.code)||e.code==='Space'&&e.target.tagName==='BUTTON')return;
  e.preventDefault();if(e.repeat)return;
  if(e.code==='KeyP'&&['play','pause'].includes(mode))toggle();else press(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{if(mode==='play')toggle()});
document.querySelectorAll('[data-key]').forEach(b=>{
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);heldPointers.set(e.pointerId,b.dataset.key);press(b.dataset.key)};
  b.onlostpointercapture=e=>{keys.delete(heldPointers.get(e.pointerId));heldPointers.delete(e.pointerId)};
});
$('go').onclick=toggle;$('restart').onclick=reset;
$('sound').onclick=()=>{sound=!sound;if(sound){audio??=new AudioContext();audio.resume();tone(440)}$('sound').textContent=sound?'♫':'♪';$('sound').setAttribute('aria-pressed',sound);$('sound').title=$('sound').ariaLabel=sound?'Mute sound':'Enable sound';$('sound').blur()};
function hurt(title,amount){
  if(invuln>0)return;stamina-=amount;invuln=1.3;stun=1.1;boost=0;tone(108,.24);
  say(title,'Steer away from hazards. Release gallop to recover stamina.');
}
function step(dt){
  time+=dt;for(const r of racers){r.ally=Math.max(0,r.ally-dt);r.stun=Math.max(0,r.stun-dt)}
  boost=Math.max(0,boost-dt);fireCD=Math.max(0,fireCD-dt);chatCD=Math.max(0,chatCD-dt);invuln=Math.max(0,invuln-dt);stun=Math.max(0,stun-dt);
  const running=keys.has('ShiftLeft')||keys.has('ShiftRight');
  const speed=stun>0?10:boost>0?31:running?24:18;
  const steer=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  x=clamp(x+(steer*6.5+drift)*dt,-4.6,4.6);drift*=Math.exp(-3*dt);
  if(keys.has('Space'))fire();
  const oldZ=z;z+=speed*dt;travelled+=speed*dt;miles=Math.min((stage+1)*640,miles+speed*dt*1.65);
  stamina=clamp(stamina+(running&&boost<=0?-3.8:1.5)*dt,0,100);
  for(let i=0;i<racers.length;i++){
    let r=racers[i];r.z+=(r.stun?4:r.speed)*dt;
    r.x=clamp(r.lane+Math.sin(time*.64+r.phase)*.9,-4.4,4.4);r.cd-=dt;
    if(r.z>z+5&&r.z<z+44&&r.cd<=0&&r.ally<=0&&r.stun<=0){
      r.cd=5.4+i;const ability=riders[r.kind].ability;
      if(ability==='snare')objects.push({type:'snare',x:r.x,z:r.z-1});
      else shots.push({type:ability,x:r.x,z:r.z,dx:(x-r.x)*30/Math.max(6,r.z-z),vz:-12,life:3.5});
    }
    if(r.z<z-9||r.z>z+82){if(r.z<z-9)passes++;racers[i]=newRacer(i+stage*3,40+rand(passes+i)*18,[-2.8,2.7,-.3][i])}
  }
  for(const s of shots){
    const prev=s.z;s.z+=s.vz*dt;s.x+=s.dx*dt;s.life-=dt;
    if(s.type==='nail'){
      const r=racers.find(r=>prev-1<=r.z&&s.z+1>=r.z&&Math.abs(r.x-s.x)<1.15);
      if(r){r.stun=2.3;r.ally=0;r.cd=3;s.life=0;say('Direct hit · '+riders[r.kind].name,'Your spinning nail staggered the rider. Gallop past!');tone(225)}
    }else if(prev>=oldZ-1&&s.z<=z+1&&Math.abs(s.x-x)<1.15){if(s.type==='gust')drift=s.x>x?-5:5;hurt(s.type==='gust'?'Copper Kite’s crosswind!':'Blue Bell’s echo pulse!',12);s.life=0}
  }
  shots=shots.filter(s=>s.life>0);
  while(nextSpawn<z+90){objects.push({type:spawnIndex%3===0?'boost':'trap',x:(rand(spawnIndex+33)*2-1)*3.9,z:nextSpawn});nextSpawn+=15+rand(spawnIndex)*13;spawnIndex++}
  if(miles-stage*640>=relicDue&&!found.has(stage)&&!objects.some(o=>o.type==='relic')){
    objects.push({type:'relic',x:[1.4,-2,2.5,-1,0][stage],z:z+47});relicDue=Math.min(600,relicDue+115);
    say('Saint’s relic ahead','Ride through the gold diamond to collect it.');
  }
  for(const o of objects){
    if(o.z<oldZ-1.2||o.z>z+1.2||Math.abs(o.x-x)>(o.type==='relic'?1.45:1.05))continue;
    o.used=true;
    if(o.type==='boost'){boost=3.5;say('Trail boost','Your horse surges forward for a short sprint.');tone(630)}
    else if(o.type==='relic'){found.add(stage);stamina=Math.min(100,stamina+14);say(relics[stage]+' recovered','Follow the trail to the next stage.');tone(780,.4)}
    else hurt(o.type==='snare'?'Glass Hart’s binding roots!':'Spike trap!',16);
  }
  objects=objects.filter(o=>!o.used&&o.z>z-8);
  rank=Math.max(1,Math.round(2400-2325*miles/3200-passes*2));
  if(stamina<=0){mode='lose';stamina=0;say('Your horse needs rest','Try again and use green boost pads to save stamina.')}
  else if(miles>=(stage+1)*640&&found.has(stage)){
    if(stage===4){mode='win';say('You reached the Atlantic!','Five relics recovered. Finished '+rank.toLocaleString()+' of 2,400.');tone(880,.5)}
    else{stage++;seedStage();stamina=Math.min(100,stamina+20);say('Entering '+stages[stage].name,'Look for the next relic. Your horse recovered some stamina.');tone(540)}
  }
}
// A perspective camera projects world-space vertices. Mesh faces are shaded and
// sorted by depth, so the game runs offline without a rendering dependency.
let faces=[],palette,camAim;
const shadeCache=new Map();
function shade(hex,light){
  const level=Math.round(clamp(light,.5,1.28)*28),key=hex+level;
  if(shadeCache.has(key))return shadeCache.get(key);
  const n=parseInt(hex.slice(1),16),a=level/28;
  const channels=[n>>16,(n>>8)&255,n&255];
  const color='#'+channels.map(v=>clamp(Math.round(v*a),0,255).toString(16).padStart(2,'0')).join('');
  shadeCache.set(key,color);return color;
}
function project(p){
  const d=p[2]-camZ;
  return [sceneWidth*.5+focal*((p[0]-camX)/d-camAim),horizon-focal*(p[1]-camY)/d,d];
}
function face(pts,color){
  if(pts.some(p=>p[2]<camZ+.45))return;
  const pp=pts.map(project);
  if(pp.every(p=>p[0]<-4)||pp.every(p=>p[0]>sceneWidth+4)||pp.every(p=>p[1]>sceneHeight+4))return;
  faces.push({p:pp,col:color,d:pp.reduce((s,p)=>s+p[2],0)/pp.length});
}
function fillFace(a){
  c.beginPath();c.moveTo(a.p[0][0],a.p[0][1]);for(let i=1;i<a.p.length;i++)c.lineTo(a.p[i][0],a.p[i][1]);
  c.closePath();c.fillStyle=a.col;c.fill();
}
function flush(){faces.sort((a,b)=>b.d-a.d);for(const f of faces)fillFace(f);faces.length=0}
function mesh(a,y,b,rx,ry,rz,color,n=7,twist=0){
  let rings=[];for(const h of [-.53,.42]){
    const rad=Math.sqrt(1-h*h);
    rings.push(Array.from({length:n},(_,i)=>{let t=i*2*Math.PI/n+twist;return [a+rx*rad*Math.cos(t),y+h*ry,b+rz*rad*Math.sin(t)]}));
  }
  for(let i=0;i<n;i++){let j=(i+1)%n,light=.85+.2*Math.cos(i*2*Math.PI/n+twist+2.4);
    face([[a,y-ry,b],rings[0][i],rings[0][j]],shade(color,light*.82));
    face([rings[0][i],rings[0][j],rings[1][j],rings[1][i]],shade(color,light));
    face([rings[1][i],rings[1][j],[a,y+ry,b]],shade(color,light+.14));
  }
}
function column(a,y,b,rb,rt,h,color,n=6,ox=0,oz=0){
  let top=[],bottom=[];
  for(let i=0;i<n;i++){const t=2*Math.PI*i/n,cs=Math.cos(t),sn=Math.sin(t);
    bottom.push([a+rb*cs,y,b+rb*sn]);top.push([a+ox+rt*cs,y+h,b+oz+rt*sn])}
  for(let i=0;i<n;i++){const j=(i+1)%n;face([bottom[i],bottom[j],top[j],top[i]],shade(color,.86+.2*Math.cos(i*2*Math.PI/n+2.4)))}
  if(rt>.001)face(top,shade(color,1.12));
}
function shadow(a,b,rx,rz){const yy=ground(b)+.035;face(Array.from({length:9},(_,i)=>[a+Math.cos(i*.698)*rx,yy,b+Math.sin(i*.698)*rz]),shade(palette.road,.78))}
function sky(){
  const w=sceneWidth,h=sceneHeight;
  const grad=c.createLinearGradient(0,0,0,horizon+60);grad.addColorStop(0,palette.sky);grad.addColorStop(1,palette.haze);c.fillStyle=grad;c.fillRect(0,0,w,h);
  c.fillStyle='#fff1c5';c.beginPath();c.arc(w*.79,horizon*.46,Math.max(17,w*.032),0,Math.PI*2);c.fill();
  for(let i=0;i<9;i++){
    const xx=((rand(i+11)*1.4*w-time*(.7+rand(i)))%(w*1.4)+w*1.4)%(w*1.4)-w*.2,yy=12+rand(i+27)*horizon*.53;
    c.fillStyle='#fff1d3aa';c.beginPath();c.moveTo(xx,yy);c.lineTo(xx+28,yy-2);c.lineTo(xx+37,yy-7);c.lineTo(xx+53,yy-6);c.lineTo(xx+63,yy-2);c.lineTo(xx+97,yy+1);c.closePath();c.fill();
  }
  for(let l=0;l<2;l++){
    c.beginPath();c.moveTo(-10,h);
    for(let i=-2;i<=42;i++){const xx=i*w/40;const n=i+Math.floor(z/(110+l*110));
      const yy=horizon+13+l*15-(rand(n+10*l)*.65+.35*Math.sin(n*.6))*(stage===2?95:52);
      c.lineTo(xx-(z%(110+l*110))/(110+l*110)*w/40,yy)}
    c.lineTo(w+50,h);c.closePath();c.fillStyle=l?'#a99c80':'#bcb29b';c.fill();
  }
}
function terrain(){
  const start=Math.floor(camZ/4)*4;
  for(let b=start;b<z+170;b+=4){
    const a=Math.max(b,camZ+.48),end=b+4;if(end<=a)continue;
    const g=ground(a),h=ground(end),m=center(a),n=center(end);
    const bands=[-220,-19,-6,-5.25,-4.92,-2.55,-2.37,2.37,2.55,4.92,5.25,6,19,220];
    for(let k=0;k<bands.length-1;k++){
      const u=bands[k],v=bands[k+1];let color=k<3||k>9?palette.ground:palette.road;
      const tire=k===5||k===7,edge=k===3||k===9;
      const light=(tire?.87:edge?1.14:1)+.035*rand(k+Math.floor(b/4))+.05*Math.sin(b*.03);
      const tilt=d=>Math.abs(d)>6?.023*(Math.min(Math.abs(d),35)-6):0;
      face([[m+u,g+tilt(u),a],[m+v,g+tilt(v),a],[n+v,h+tilt(v),end],[n+u,h+tilt(u),end]],shade(color,light));
    }
  }
  flush();
}
function tree(a,yy,b,h){
  column(a,yy,b,h*.08,h*.056,h*.52,'#674e38');
  for(let i=0;i<3;i++)column(a,yy+h*(.23+.2*i),b,h*(.31-.066*i),.02,h*(.51-.06*i),['#425f4c','#507455','#68825c'][i],6);
}
function scenery(){
  const i0=Math.floor((camZ+1)/7);
  for(let i=i0;i<i0+23;i++){
    for(const side of [-1,1]){
      const seed=i*3+side,b=i*7+rand(seed)*2.8;if(b<camZ+1)continue;
      const offset=6.2+rand(seed+47)*12,a=center(b)+side*offset,yy=ground(b)+.03*(offset-6);
      const v=rand(seed+21),h=1.8+rand(seed+64)*3.3;
      if(stage<2&&v>.62){
        column(a,yy,b,.28,.18,h,'#516e51',6);
        for(const d of [-1,1]){column(a+d*.27,yy+h*(d<0?.41:.58),b,.2,.15,.36,'#557852',5,d*.28);column(a+d*.55,yy+h*(d<0?.41:.58)+.28,b,.16,.12,.59,'#5e8056',5)}
      }else if((stage===2||stage===4)&&v>.32)tree(a,yy,b,h*1.65);
      else if(v<.33)mesh(a,yy+.24,b,.65+v,.55+v,.83,palette.rock,5);
      else for(let j=-1;j<=1;j++)column(a+j*.21,yy,b,.18,0,.5+v,'#8a9059',3,j*.22);
      if(i%4===0&&stage<3){
        const bx=center(b)+side*(24+rand(seed+31)*15),bh=5+h*(stage===2?2.7:1.6);
        column(bx,yy-1,b,9,stage===2?1.8:5,bh,palette.rock,7);
        column(bx,yy+bh-1,b,stage===2?1.85:5,stage===2?0:4,2.3,stage===2?'#eadfc8':'#cb9064',7);
      }
    }
  }
}
function horse(side,b,kind,hero,staggered){
  const a=center(b)+side, floor=ground(b),phase=(mode==='ready'?0:time)*(staggered?3:11)+kind*2;
  const y=floor+.055*Math.sin(phase*2),coat=hero?'#aa673f':['#80533c','#be8760','#6e5851'][kind];
  const shirt=hero?'#365f61':['#b56a3d','#5e7859','#485d7f'][kind];
  shadow(a,b,.83,1.45);
  for(const dx of [-.32,.32])for(const dz of [-.76,.68]){
    const swing=.25*Math.sin(phase+(dx*dz>0?0:Math.PI));
    column(a+dx,floor+.11,b+dz+swing,.105,.145,.89,coat,5,0,-swing);
    mesh(a+dx,floor+.12,b+dz+swing,.13,.14,.18,'#423b35',5);
  }
  mesh(a,y+1.12,b,.57,.57,1.19,coat,8);
  mesh(a,y+1.43,b+.77,.39,.75,.45,coat,7);
  mesh(a,y+1.98,b+1.03,.31,.36,.52,coat,7);
  for(const d of [-1,1])column(a+.19*d,y+2.16,b+.88,.11,.022,.31,coat,4);
  mesh(a,y+1.61,b+.65,.15,.5,.37,'#493a31',6);
  mesh(a+.075*Math.sin(phase),y+.88,b-1.02,.19,.57,.27,'#45362c',6);
  mesh(a,y+1.49,b-.12,.51,.22,.61,'#653c2c',7);
  for(const d of [-1,1]){mesh(a+d*.42,y+1.35,b-.05,.16,.38,.26,'#444d4b',6);mesh(a+d*.45,y+1.05,b-.08,.13,.28,.22,'#4c372d',6)}
  mesh(a,y+1.96,b-.04,.39,.55,.31,shirt,7);
  for(const d of [-1,1])mesh(a+d*.31,y+1.9,b+.14,.13,.27,.31,shirt,5);
  column(a,y+2.28,b,.19,.24,.15,hero?'#ad5136':'#c6a476',7);
  mesh(a,y+2.57,b,.235,.29,.22,'#bd9066',7);
  column(a,y+2.72,b,.49,.48,.065,hero?'#d9b77a':'#665647',9);
  column(a,y+2.77,b,.27,.21,.19,hero?'#c6a367':'#806b52',8);
}
function spirit(side,b,kind,hero){
  const a=center(b)+side+(hero?-1.12:1),y=ground(b)+(hero?2.28:2.5)+.18*Math.sin(time*3.8+kind);
  const color=hero?'#9e68d8':riders[kind].color, dark=hero?'#60468f':shade(color,.7);
  const scale=hero?1:.77, flap=Math.sin(time*6+kind)*.22;
  mesh(a,y,b,.25*scale,.44*scale,.27*scale,dark,6);
  mesh(a,y+.4*scale,b+.12,.27*scale,.29*scale,.24*scale,color,6);
  for(const d of [-1,1]){
    const wing=[[a+d*.12*scale,y+.14*scale,b],[a+d*.62*scale,y+(.65+flap)*scale,b-.04],[a+d*.99*scale,y+(.43+flap)*scale,b-.27],[a+d*.47*scale,y+.01,b-.28]];
    face(wing,color);face([wing[1],wing[2],[a+d*.52*scale,y+.24*scale,b-.31]],hero?'#ccb1ed':'#ebdcb8');
    if(hero||kind===1)column(a+d*.13,y+.58*scale,b+.1,.083,0,.32*scale,color,4,d*.12);
    mesh(a+d*.14*scale,y+.42*scale,b-.07,.047,.045,.035,'#ffe3a2',4);
  }
  if(!hero&&kind===2)column(a,y-.45,b,.38,.14,.46,color,8);
  if(hero&&fireCD>.16)mesh(a,y-.03,b+.45,.17,.16,.45,'#f5d9ff',5);
}
function pickup(o){
  const a=center(o.z)+o.x,b=o.z,y=ground(b)+.065;
  if(o.type==='relic'){
    const hover=y+1.45+Math.sin(time*3)*.17;
    column(a,hover-.64,b,0,.46,.64,'#ffd769',6);
    column(a,hover,b,.46,0,.66,'#fff09d',6);
    for(let i=0;i<3;i++){let t=time*2+i*2.094;mesh(a+Math.cos(t)*.68,hover,b+Math.sin(t)*.68,.09,.09,.09,'#fff6c7',4)}
  }else if(o.type==='boost'){
    face([[a-1,y,b-1.45],[a+1,y,b-1.45],[a+1,y,b+1.45],[a-1,y,b+1.45]],'#377b65');
    for(const d of [-.65,.35])face([[a-.77,y+.025,b+d-.35],[a,y+.025,b+d+.38],[a+.77,y+.025,b+d-.35],[a+.77,y+.025,b+d+.05],[a,y+.025,b+d+.77],[a-.77,y+.025,b+d+.05]],'#baff99');
  }else{
    const root=o.type==='snare';
    face([[a-1,y,b-.65],[a+1,y,b-.65],[a+1,y,b+.65],[a-1,y,b+.65]],root?'#376d62':'#924634');
    for(const d of [-.62,0,.62])column(a+d,y,b,.22,.01,.83,root?'#68cead':'#dc7953',5,root?.26:0);
  }
}
function bullet(s){
  const a=center(s.z)+s.x,b=s.z,y=ground(b)+(s.type==='nail'?1.94:1.65);
  if(s.type==='nail'){
    mesh(a,y,b,.105,.105,.61,'#e7d8f6',6);
    const t=time*29+s.z*.15;
    for(let i=0;i<4;i++){let h=t+i*1.57;mesh(a+Math.cos(h)*.15,y+Math.sin(h)*.15,b-.35+i*.14,.09,.09,.17,'#b27de9',4)}
  }else mesh(a,y,b,.36,.34,.5,s.type==='gust'?'#ffac5d':'#8cceff',7,time*5);
}
function draw(){
  const box=canvas.getBoundingClientRect(),w=Math.max(1,box.width),h=Math.max(1,box.height);
  const ratio=Math.min(window.devicePixelRatio||1,1.5,1250/w);
  const pw=Math.max(1,Math.round(w*ratio)),ph=Math.max(1,Math.round(h*ratio));
  if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph}
  sceneHeight=560;sceneWidth=560*w/h;c.setTransform(pw/sceneWidth,0,0,ph/sceneHeight,0,0);
  focal=sceneWidth<640?420:540;horizon=148;palette=stages[stage];camZ=z-7.4;
  camY=ground(z)+4.55;camX=center(z)+x*.79+1.15;camAim=(center(z+18)+x*.28-camX)/30;
  sky();terrain();scenery();
  for(const o of objects)pickup(o);
  for(const s of shots)bullet(s);
  for(const r of racers){if(r.z<camZ+2)continue;horse(r.x,r.z,r.kind,false,r.stun>0);spirit(r.x,r.z,r.kind,false)}
  horse(x,z,0,true,stun>0);spirit(x,z,0,true);flush();
  const selected=mode==='play'?target():null;
  for(const r of racers){
    if(r.z<z+3||r.z>z+32)continue;
    const p=project([center(r.z)+r.x,ground(r.z)+3.4,r.z]);
    const txt=(r===selected?'⌖  ':'')+riders[r.kind].name;
    c.font='bold 12px monospace';c.textAlign='center';const width=c.measureText(txt).width+14;
    c.fillStyle=r===selected?'#66478d':'#293931cf';c.fillRect(p[0]-width/2,p[1]-13,width,19);c.fillStyle='#fff3d9';c.fillText(txt,p[0],p[1]+1);
  }
  if(invuln>0){c.fillStyle='rgba(180,60,37,'+(invuln*.105)+')';c.fillRect(0,0,sceneWidth,sceneHeight)}
}
function frame(now){
  const dt=Math.min(.045,Math.max(0,(now-last)/1000));last=now;
  if(mode==='play'){step(dt);uiTick+=dt;if(uiTick>.13||mode!=='play'){ui();uiTick=0}draw()}
  requestAnimationFrame(frame);
}
window.addEventListener('resize',draw);
reset();requestAnimationFrame(frame);
                                                                       
