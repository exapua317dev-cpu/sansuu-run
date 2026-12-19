import {configured,top as onlineTop,submit} from './online.mjs?v=31f49e2cac';
import {setupSound} from './sound.mjs?v=31f49e2cac';
const sound=setupSound(document.getElementById('sound'));
import {armor,runners,bosses,reaction} from './cast.mjs?v=31f49e2cac';
import * as T from './vendor/three.module.min.js';
import {bossTarget,remainingHp,ringVolley,course,clean,problem,grade,armorTier} from './engine.mjs?v=31f49e2cac';
const $=id=>document.getElementById(id), panels=['start','quiz','result','boss','win'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const laneX=[-2.38,0,2.38], gateColors=[0xf9b1ca,0xffde87,0xa9ead5], gateCSS=['#f9bbd2','#ffe6a0','#bcefe0'];
const longest=course(99);
let {positions,end,runMultiplier}=course(5);
let state=clean(), mode='start', lane=1, distance=0, p=null, last='', rings=[], gates=[], timer=0, fx=0, captured=0,bossTime=0,popUntil=0;
let renderer, gameOk=true;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}
catch{renderer=fallbackRenderer();}
const scene=new T.Scene();scene.background=new T.Color('#64b6fa');scene.fog=new T.FogExp2(0xc0f0fc,0.016);
const camera=new T.PerspectiveCamera(54,1,.18,125);
const mats=new Map(), geos={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,16,12),gem:new T.OctahedronGeometry(1),cone:new T.ConeGeometry(.6,1,5),cyl:new T.CylinderGeometry(1,1,1,18),ico:new T.IcosahedronGeometry(1,0)};
function shape(type,color,xyz,scale,group=scene){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color, roughness:.67}));
  const obj=new T.Mesh(geos[type],mats.get(color));obj.position.set(...xyz);obj.scale.set(...scale);group.add(obj);return obj;
}
function group(x,y,z,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
scene.add(new T.HemisphereLight(0xf6fcff,0x7bb6c0,2.5));
const light=new T.DirectionalLight(0xfff2d1,2.25);light.position.set(-4,9,5);scene.add(light);
const world=group(0,0,0), islands=[];
for(let n=0;n<Math.ceil((longest.end+45)/12);n++){
  const z=5-n*12;
  shape('box',0x825237,[0,-.64,z],[9,1,12],world);
  for(let k=0;k<4;k++){
    const t=z-4.5+k*3;
    shape('box',k%2?0xd5a363:0xe2b576,[0,-.09,t],[7.48,.2,2.96],world);
    for(const s of [-1,1]){
      shape('box',0x976437,[s*1.18,.017,t],[.10,.018,1.15],world);
      shape('box',k%2?0x68af37:0x87c537,[s*4.2,.01,t],[.92,.32,3],world);
      shape('box',0xb8df54,[s*4.13,.18,t+.55],[.35,.04,.42],world);
    }
  }
  for(const s of [-1,1]){
    const island=group(s*(7.6+n%3),-.15,z+2*s,world);
    islands.push(island);
    const block=(col,x,y,t,w,h,d)=>shape('box',col,[x,y,t],[w,h,d],island);
    block(0x525464,0,-2.3,0,3,1.8,3);
    block(0x925637,0,-1,0,5,1.5,5);
    block(0x71ba34,0,-.05,0,5.2,.55,5.2);
    block(0x38e4dd,-.6,-2,1.52,.6,.5,.1);
    block(0x38e4dd,.02,-2.5,1.52,.42,.46,.1);
    const autumn=(n+s)%4===0;
    block(0x714424,0,1.7,0,.94,3,.94);
    block(autumn?0xd76221:0x237640,0,3,0,3.6,1.6,3.4);
    block(autumn?0xffaa20:0x54a536,0,4.3,0,2.6,1.1,2.6);
    block(autumn?0xffcf36:0x90cf32,0,5.1,0,1.4,.6,1.4);
    block(0xffedd2,-s*1.55,.52,1.4,.38,.65,.38);
    block(0xe84229,-s*1.55,.94,1.4,.9,.36,.9);
    block(0xfaffff,s*6,6+n%4,-5,8,.65,3);
    block(0xfaffff,s*7,6.6+n%4,-5,3,.6,3);
  }
}
// Batch static terrain into one draw call while retaining the island models for Canvas.
if(renderer.isWebGLRenderer){
  const tiles=[];
  world.traverse(o=>{if(o.isMesh)tiles.push(o)});
  world.updateMatrixWorld(true);
  const terrain=new T.InstancedMesh(geos.box,new T.MeshLambertMaterial(),tiles.length);
  tiles.forEach((o,i)=>{terrain.setMatrixAt(i,o.matrixWorld);terrain.setColorAt(i,o.material.color)});
  scene.remove(world);
  scene.add(terrain);
}
const hero=group(0,0,0), toy=group(0,0,0,hero);
shape('sphere',0x5fbcc4,[0,.009,0],[.63,.025,.46],hero);
function makeModel(parent,blocks){
 const model=group(0,0,0,parent);
 for(const [color,x,y,z,w,h,d] of blocks)shape('box',color,[x,y,z],[w,h,d],model);
 model.visible=false;
 return model;
}
const figures=runners.map(r=>makeModel(toy,r.blocks));
hero.scale.setScalar(1.18);
const suits=armor.map(item=>makeModel(toy,item.blocks));
let tier=0,armorUntil=0;
suits[tier].visible=true;
function equip(){
 const next=armorTier(state.rings);
 if(next===tier)return;
 suits[tier].visible=false;
 suits[next].visible=true;
 if(next>tier){
   armorUntil=timer+1.25;
   flash(armor[next].name+'の よろい！');
   popUntil=armorUntil;
   if(timer>=quietUntil)sound('equip');
 }
 tier=next;
}
let gait=runners[0].gait,runner=figures[0],opponent,enemy;
runner.visible=true;
runners.forEach(({name,blocks},i)=>{
 const label=document.createElement('label');
 label.innerHTML='<input name="runner" type="radio" value="'+i+'"><span><canvas width="108" height="116"></canvas>'+name+'</span>';
 label.firstChild.checked=i===0;
 const ctx=label.querySelector('canvas').getContext('2d');
 for(const [color,x,y,z,w,h] of [...blocks].sort((a,b)=>b[3]-a[3])){
   ctx.fillStyle='#'+color.toString(16).padStart(6,'0');
   ctx.fillRect(54-(x+w/2)*36,113-(y+h/2)*36,w*36,h*36);
 }
 $('runners').append(label);
});
const cloudBoss=group(0,0,-end-5);
shape('box',0x394759,[0,.2,0],[7.4,.32,7.4],cloudBoss);shape('box',0xf9be42,[0,.43,0],[7.1,.15,7.1],cloudBoss);
const cloud=group(0,3,0,cloudBoss);
const opponents=bosses.map(b=>makeModel(cloud,b.blocks));
function pickCast(){
 runner.visible=false;
 const index=Number(document.querySelector('input[name=runner]:checked').value);
 runner=figures[index];
 gait=runners[index].gait;
 runner.visible=true;
 const pool=bosses.filter(b=>b!==enemy);
 enemy=pool[Math.floor(Math.random()*pool.length)];
 if(opponent)opponent.visible=false;
 opponent=opponents[bosses.indexOf(enemy)];
 opponent.visible=true;
 $('boss').querySelector('h2').textContent=enemy.name;
}
const particles=group(0,0,0);
const spark=[];
for(let n=0;n<24;n++){const m=shape(n%3===0?'gem':'box',[0xffcb45,0xff83aa,0x55d5be,0xf9f0ab,0x9b83f8][n%5],[0,0,0],[.16,.16,.16],particles);spark.push(m)}
particles.visible=false;
const archHeight=4.1, postX=1.12, postWidth=.16;
function buildGate(i){
 const g=group(0,0,-longest.positions[i]);
 for(let j=0;j<3;j++){
   const arch=group(laneX[j],0,0,g);
   for(const s of [-1,1])shape('box',gateColors[j],[s*postX,archHeight/2,0],[postWidth,archHeight,.39],arch);
   shape('box',gateColors[j],[0,archHeight,0],[2.38,.33,.38],arch);
   shape('box',gateColors[j],[0,.03,0],[2,.066,.91],arch);
 }
 gates.push(g);
}
longest.positions.forEach((_,i)=>buildGate(i));
function selectCourse(limit){
 ({positions,end,runMultiplier}=course(limit));
 cloudBoss.position.z=-end-5;
 gates.forEach((g,i)=>g.visible=i<positions.length);
 const trail=$('trail');
 trail.replaceChildren(...positions.map(()=>document.createElement('i')));
 const goal=document.createElement('i');
 goal.className='goal';
 trail.append(goal);
}
for(const option of document.querySelectorAll('input[name=level]')){
 const limit=Number(option.value);
 option.nextElementSibling.querySelector('b').append('・'+course(limit).positions.length+'もん');
 option.onchange=()=>{selectCourse(limit);counter()};
}
selectCourse(5);
const gemColor=0x00dafa;
const traps=[];
let resetUntil=0,quietUntil=0;
function addTrap(z,l){
  const m=group(laneX[l],0,-z);
  shape('box',0xe62620,[0,.76,0],[1.45,1.52,1.45],m);
  shape('box',0x832221,[0,1.54,0],[1.52,.15,1.52],m);
  shape('box',0xffdb41,[0,.78,0],[1.52,.47,1.52],m);
  traps.push({m,z,l,taken:false});
}
function populate(){
  traps.forEach(o=>scene.remove(o.m));traps.length=0;
  resetUntil=quietUntil=0;
  rings.forEach(o=>scene.remove(o.m));rings=[];
  let prev=1;
  const ends=[...positions,end].map(z=>z-5), starts=[6,...positions.map(z=>z+3)];
  for(let i=0;i<ends.length;i++){
    for(let z=starts[i];z<=ends[i];z+=3.4){
      if(Math.random()<.38)prev=Math.min(2,Math.max(0,prev+(Math.random()<.5?1:-1)));
      // Keep the diamond route clear and leave two safe lanes.
      if(i<positions.length && i%2===0 && Math.abs(z-starts[i]-(i?17:10.2))<.01){
        const hazard=prev===1?(Math.random()<.5?0:2):1;
        addTrap(z,hazard);
        addRing(z,prev);
        continue;
      }
      addRing(z,prev);
      if(Math.random()<.24 && prev!==1)addRing(z,1);
    }
  }
  function addRing(z,l){const m=shape('gem',gemColor,[laneX[l],.8,-z],[.48,.58,.43]);rings.push({m,z,l,taken:false})}
}
const approach=20, fullLabelDistance=4.4;
let stride=0,resultUntil=0, runSpeed=0, cameraBlend=0;
const pointOnGate=new T.Vector3();
function show(m){
 sound.music(m);
 if(!['run','quiz','cross'].includes(m))gesture=null;
 mode=m;document.body.dataset.mode=m;
 panels.forEach(id=>$(id).hidden=id!==m && !(id==='quiz'&&m==='cross'));
 $('control').hidden=m!=='run';
}
function counter(){
 if(mode!=='boss'&&mode!=='win')equip();
 const count=$('count');
 if(!reduced && state.rings>Number(count.textContent)){
   count.animate([{transform:'scale(1)'},{transform:'scale(1.18)'},{transform:'scale(1)'}],260);
 }
 count.textContent=state.rings;
 [...$('trail').children].forEach((el,i)=>el.classList.toggle('done',i<state.question||i===positions.length&&mode==='win'))}
function flash(str){$('pop').textContent=str;popUntil=timer+.85}
const nickname=$('nickname'),nameKey='sansuu.nickname.v1';
let playerName;
try{nickname.value=(localStorage.getItem(nameKey)||'').slice(0,nickname.maxLength)}catch{}
function saveName(){
 const name=nickname.value.trim();
 try{
   if(name)localStorage.setItem(nameKey,name);
   else localStorage.removeItem(nameKey);
 }catch{}
}
nickname.addEventListener('input',saveName);
nickname.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.isComposing)nickname.blur();
});
function begin(){ sound('start');
 playerName=nickname.value.trim()||'ゲスト';
 saveName();
 if(!gameOk)return;
 pickCast();
 $('mistakes').replaceChildren();
 $('review').hidden=true;
 state=clean(Number(document.querySelector('input[name=level]:checked').value));
 distance=0;runSpeed=0;lane=1;hero.position.x=0;armorUntil=0;captured=0;bossTime=0;
 cloud.position.set(0,3,0);cloud.rotation.set(0,0,0);cloud.scale.setScalar(1);particles.visible=false;fx=0;
 selectCourse(state.limit);
 populate();
 questions=positions.map(()=>{
   const q=problem(state.limit,Math.random,last);
   last=q.key;
   return q;
 });
 target=bossTarget(state.limit,new Set(rings.map(o=>o.z)).size,questions);
 $('goalCount').textContent='もくひょう '+target+'こ';
 show('run');counter();$('pop').textContent='';
}
function chooseLane(n){
 lane=Math.min(2,Math.max(0,n));
 if(mode==='quiz'||mode==='cross')[...$('answers').children].forEach((b,i)=>b.setAttribute('aria-current',String(lane===i)));
}
function quiz(){
 p=questions[state.question];
 $('question').textContent=state.limit>=29?p.a+'×'+p.b+'＝？':p.a+' ＋ '+p.b+' ＝ ？';
 $('quizBadge').textContent=(state.limit===99?'鬼 ':state.limit===29?'ゲキムズ ':'たしざんゲート ')+(state.question+1)+' / '+positions.length;
 $('dots').hidden=state.limit>=29;
 $('dots').replaceChildren();
 if(state.limit<29)[p.a,p.b].forEach((n,i)=>{
   if(i)$('dots').append(document.createTextNode('＋'));
   const span=document.createElement('span');span.className='dots-row';if(n<=5)span.dataset.small='';
   for(let k=0;k<n;k++)span.append(document.createElement('i'));
   $('dots').append(span);
 });
 $('answers').replaceChildren();
 p.numbers.forEach((v,j)=>{
   const b=document.createElement('span');b.textContent=v;b.style.setProperty('--gate',gateCSS[j]);
   $('answers').append(b);
 });
 show('quiz');chooseLane(lane);$('pop').textContent='';
}
function moveForward(){
 if(mode!=='quiz')return;
 passedLane=null;
 show('cross');
}
function finishGate(passedLane){
 gates[state.question].visible=false;
 const {correct,state:next}=grade(state,p,p.numbers[passedLane]); sound(correct?'right':'retry');
 const change=next.rings-state.rings;
 quietUntil=timer+.55;
 const upgraded=armorTier(next.rings)>tier;
 state=next;
 if(correct){burst(laneX[lane],1,-distance,1)}
 show('run');
 counter();
 runSpeed=6.8*runMultiplier;
 resultUntil=timer+2.8;
 const choice=p.numbers[passedLane];
 $('result').dataset.correct=String(correct);
 $('resultBadge').textContent=correct?'○ せいかい！':'× おしい！';
 $('correction').hidden=correct;
 $('correction').textContent=correct?'':choice+' を えらんだね';
 const sum=document.createElement('strong');
 sum.textContent=p.c;
 const formula=state.limit>=29?p.a+'×'+p.b+'＝':p.a+' ＋ '+p.b+' ＝ ';
 $('equation').replaceChildren(formula,sum);
 $('countAgain').hidden=correct||state.limit>=29;
 if(!correct){
   $('countAgain').replaceChildren(...$('dots').childNodes);
   const row=document.createElement('div');
   row.append(formula,sum.cloneNode(true));
   $('mistakes').append(row);
   $('review').hidden=false;
 }
 $('resultText').textContent=change===0?'ダイヤ 0こ':'ダイヤ '+(correct?'＋':'−')+Math.abs(change)+'こ';
 if(upgraded)$('resultText').textContent+=' ・ '+armor[tier].name+'の よろい！';
 $('result').hidden=false;
}
function burst(x,y,z,scale){particles.position.set(x,y,z);particles.visible=true;fx=1;particles.scale.setScalar(scale);}
$('settings').onclick=()=>{state=clean();show('start');counter()};
$('play').onclick=begin;$('replay').onclick=begin;
$('left').onclick=()=>chooseLane(lane-1);$('right').onclick=()=>chooseLane(lane+1);
let gesture=null, passedLane=null;
const field=document.querySelector('main');
// Keep quiz swipes from synthesizing clicks on the following screen.
$('quiz').addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function canSteer(){
 return mode==='run'||mode==='quiz'||(mode==='cross'&&passedLane===null);
}
// Match the projected spacing: distant gates are closer together than the
// lanes at the runner's feet, especially on a tablet in landscape.
function laneAt(x,y){
 const bounds=field.getBoundingClientRect();
 const atGate=(mode==='quiz'||mode==='cross') && y<bounds.top+bounds.height*.6;
 const centers=atGate ? [...$('answers').children].map(label=>{
   const box=label.getBoundingClientRect();
   return box.left+box.width/2;
 }) : laneX.map(worldX=>{
   const pos=pointOnGate.set(worldX,1,-distance).project(camera);
   return bounds.left+(1+pos.x)*bounds.width/2;
 });
 return x<(centers[0]+centers[1])/2?0:x>(centers[1]+centers[2])/2?2:1;
}
field.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||!canSteer()||e.target.closest('button,input,label'))return;
 // In wait mode an upward stroke can start anywhere without changing lane.
 gesture={id:e.pointerId,x:e.clientX};
 field.setPointerCapture?.(e.pointerId);
 chooseLane(laneAt(e.clientX,e.clientY));
});
function steer(e){
 if(gesture?.id!==e.pointerId||!canSteer())return;
 const dx=e.clientX-gesture.x;
 if(Math.abs(dx)>=6){
   chooseLane(laneAt(e.clientX,e.clientY));
   gesture.x=e.clientX;
 }
}
field.addEventListener('pointermove',steer);
field.addEventListener('pointerup',steer);
for(const event of ['pointerup','pointercancel','lostpointercapture']){
 field.addEventListener(event,e=>{if(gesture?.id===e.pointerId)gesture=null});
}
window.addEventListener('keydown',e=>{
 if(!canSteer())return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();chooseLane(lane+(e.key==='ArrowLeft'?-1:1))}
});
const effects=group(0,0,0);
effects.visible=false;
let volley, hp, target, questions;
function showHealth(value){
 hp=value;
 $('hp').textContent=value;
 $('hpBar').style.transform='scaleX('+(value/target)+')';
}
const attackNames={shuffle:'ギガスタンプ',rattle:'ボーンタワー',hover:'ブラックホール'};
function specialMove(){
 const {power,shots,finish}=volley;
 const last=shots.filter(s=>bossTime>=s.hit);
 const hits=last.reduce((n,s)=>n+s.damage,0);
 const used=shots.reduce((n,s)=>n+(bossTime>=s.launch?s.damage:0),0);
 const remaining=Math.max(0,captured-used);
 if(state.rings!==remaining){state.rings=remaining;counter()}
 const newHp=remainingHp(target,hits);
 if(newHp!==hp){
   const damage=hp-newHp;
   showHealth(newHp);
   if(!hp)sound.music('done');
   sound(hp?gait:'win');
   $('bossText').textContent=attackNames[gait]+'！  −'+damage;
   if(!reduced)burst(0,3,-end-4,.45+.12*power);
 }
 // Reuse the same block pool for both renderers.
 let active=0;
 function block(color,x,y,z,w,h,d,angle=0){
   const m=effects.children[active++]??shape('box',color,[0,0,0],[1,1,1],effects);
   if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}));
   m.material=mats.get(color);
   m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=angle;m.visible=true;
 }
 const z=-end-5,age=bossTime-(last.at(-1)?.hit??-1);
 const next=shots[last.length];
 const wind=next?Math.max(0,1-(next.hit-bossTime)/.53):0;
 const fade=Math.min(1,bossTime*3,Math.max(0,(finish+.35-bossTime)*3));
 const pulse=Math.max(0,1-age/.35);
 const wave=Math.sin(Math.PI*wind);
 const still=reduced?0:1;
 if(gait==='shuffle'){
   const grow=fade*(.10+.075*power)*still;
   toy.scale.setScalar(1+grow);
   toy.position.z=grow*.7;
   toy.position.y+=still*wave*.38;
   toy.rotation.x=still*(wave*.18-pulse*.85);
   if(age<.34){
     const radius=1+(1-pulse)*(1.5+.45*power);
     for(let i=0;i<12+power*4;i++){
       const a=i*2*Math.PI/(12+power*4);
       block(i%2?0xff8420:0xffdf44,Math.cos(a)*radius,.46+pulse*.45,z+Math.sin(a)*radius+1,.65,.18+pulse*.6,.62);
     }
   }
 }else if(gait==='rattle'){
   toy.rotation.z=still*wave*.23;
   const rise=Math.max(pulse,Math.max(0,wind*2-1));
   if(rise>0)for(let i=0;i<power+1;i++)for(const side of [-1,1]){
     const x=side*(1.07+i*.48),h=rise*(2.7+i*.55);
     const depth=z+1.35-i*.24;
     block(0xfff4d4,x,h/2,depth,.28,h,.34);
     for(const k of [-1,1])block(0xfff9ec,x+k*.15,h,depth,.32,.42,.48);
     block(0x3ee4ff,x,h*.64,depth,.32,.19,.4);
   }
 }else{
   toy.position.y+=still*fade*.42;
   const r=fade*(1.55+power*.27+.3*wave);
   if(r>.02){
     for(let i=0;i<4;i++)block(0x160d30,0,3,z-1.9,r*1.68,r*1.68,.14,i*Math.PI/8);
     for(let i=0;i<24;i++){
       const a=i*Math.PI/12+still*bossTime*2;
       block(i%3?0xae57ff:0xf09dff,r*Math.cos(a),3+r*Math.sin(a),z-1.65,r*.3,.18,.24,a+Math.PI/2);
     }
     for(let i=0;i<4*power;i++){
       const a=i*2.4-still*bossTime*4,d=r*(1.35-.7*((i/7+still*bossTime)%1));
       block(i%2?0x63faff:0xff7ccc,d*Math.cos(a),3+d*Math.sin(a),z-1.4,.21,.21,.21,a);
     }
   }
   cloud.scale.setScalar(bossTime<finish?1-still*(wave*.15+pulse*.22):1);
 }
 if(bossTime<finish)cloud.rotation.z=still*pulse*.14*(last.length%2?1:-1);
 for(let i=active;i<effects.children.length;i++)effects.children[i].visible=false;
 effects.visible=active>0;
}
function recordKey(){
 return 'sansuu.score.v1.'+document.querySelector('input[name=level]:checked').value;
}
function readRecord(){
 try{
   const data=JSON.parse(localStorage.getItem(recordKey()));
   if(Number.isInteger(data?.best)){
     // Older versions kept only the best and last scores.
     if(!Array.isArray(data.rows)){
       data.rows=[...new Set([data.best,data.last])].filter(Number.isInteger).map(points=>({points}));
     }
     return data;
   }
 }catch{}
 return {best:0,rows:[]};
}
let extraOnline=false;
if(configured)onlineTop(29).then(()=>{extraOnline=true}).catch(()=>{});
function onlineReady(level){return configured&&(level!==29||extraOnline)}
function openRanking(){
 const level=document.querySelector('input[name=level]:checked').nextElementSibling.firstChild.textContent;
 $('rankLevel').textContent=level;
 $('rankTabs').hidden=!onlineReady(Number(document.querySelector('input[name=level]:checked').value));
 showRanks(false);
 $('ranking').showModal();
}
let viewId=0,submission;
async function showRanks(shared){
 const request=++viewId;
 $('localTab').setAttribute('aria-pressed',String(!shared));
 $('netTab').setAttribute('aria-pressed',String(shared));
 $('scope').textContent=(shared?'みんな':'このブラウザ')+'の 上位10けん';
 $('leaders').replaceChildren();
 $('empty').hidden=false;
 $('empty').textContent='読み込み中…';
 let rows;
 try{
   rows=shared?await onlineTop(Number(document.querySelector('input[name=level]:checked').value)):readRecord().rows;
 }catch{
   if(request===viewId)$('empty').textContent='通信できません。「みんな」で再試行';
   return;
 }
 if(request!==viewId)return;
 $('empty').textContent='まだ きろくが ないよ';
 $('empty').hidden=rows.length>0;
 $('leaders').replaceChildren(...rows.map((row,i)=>{
   const li=document.createElement('li');
   const detail=document.createElement('span');
   detail.textContent=row.date?row.date+'　'+row.runner:'以前のきろく';
   const score=document.createElement('b');
   score.textContent=row.points+'点';
   const who=document.createElement('div');
   const name=document.createElement('bdi');
   name.textContent=row.name||'ゲスト';
   who.append(name,detail);
   li.append((i+1)+'位',who,score);
   return li;
 }));
}
$('localTab').onclick=()=>showRanks(false);
$('netTab').onclick=()=>showRanks(true);
$('submitRun').onclick=async()=>{
 const entry=submission;
 if(!entry)return;
 const button=$('submitRun');
 button.disabled=true;
 button.textContent='送信中…';
 try{
   await submit(entry);
   if(entry===submission)button.textContent='公開しました';
 }catch{
   if(entry!==submission)return;
   button.textContent='通信エラー・再送する';
   button.disabled=false;
 }
};
document.querySelectorAll('.rankOpen:not(#submitRun)').forEach(button=>button.onclick=openRanking);
function showRecord(){
 const {best,last}=readRecord();
 $('record').textContent=last===undefined?'':'ベスト '+best+'点・前回 '+last+'点';
}
$('levels').addEventListener('change',showRecord);
showRecord();
function finishBattle(){ if(hp)sound('finish');
 const points=100*state.score+captured;
 $('shareRun').hidden=true;
 if(onlineReady(state.limit)&&window.crypto?.randomUUID){
   submission={p_id:crypto.randomUUID(),p_level:state.limit,p_name:playerName,
     p_runner:runners[figures.indexOf(runner)].name,p_points:points};
   $('shareRun').hidden=false;
   $('notice').textContent='「'+playerName+'」と点数・キャラ・難易度・日付がネットで公開されます。本名は使わないでね。';
   $('submitRun').disabled=false;
   $('submitRun').textContent='この記録を公開する';
 }
 const old=readRecord();
 const best=Math.max(old.best,points);
 let label=points>old.best?'新きろく！':'ベスト '+best+'点';
 try{
   const entry={points,name:playerName,runner:runners[figures.indexOf(runner)].name,date:new Date().toLocaleDateString('ja-JP')};
   const rows=[entry,...old.rows].sort((a,b)=>b.points-a.points).slice(0,10);
   const rank=rows.indexOf(entry)+1;
   localStorage.setItem(recordKey(),JSON.stringify({best,last:points,rows}));
   if(rank&&points<=old.best)label='第'+rank+'位！';
   showRecord();
 }catch{label='保存できません'}
 $('points').textContent=points+'点　'+label;

 effects.visible=false;
 $('win').querySelector('h2').textContent=hp===0?'ボスを たおした！':'あと '+hp+'こ だったよ！';
 $('winText').textContent='ダイヤ '+captured+'こ ／ もくひょう '+target+'こ\n'+positions.length+'もん ちゅう '+state.score+'もん せいかい！';
 show('win');
 counter();
}
function reactToRings({hop,sway,turn,fall}){
 let x=0, rise=0, roll=0, stretch=0;
 switch(enemy.motion){
   case 'float': rise=1.65*hop; stretch=.18*hop; roll=.3*sway; break;
   case 'glide': x=1.65*sway; rise=.85*hop; roll=-.58*sway; break;
   case 'soar': x=.85*sway; rise=1.8*hop; roll=.55*sway; break;
   case 'bounce': rise=1.2*hop; stretch=-.23*hop; roll=.23*sway; break;
 }
 const tip=fall*fall;
 cloud.position.x=x+.65*tip;
 cloud.position.y=T.MathUtils.lerp(cloud.position.y+rise,1.85,tip);
 cloud.rotation.z=roll+turn-tip*Math.PI/2;
 cloud.scale.z=1;
 cloud.scale.set((1-stretch*.6)*(1-.32*tip),1+stretch,1);
}
function frame(dt){
 timer+=dt;
 if(!$('result').hidden && timer>=resultUntil)$('result').hidden=true;
 if(popUntil<timer&&$('pop').textContent)$('pop').textContent='';
 const gate=positions[state.question];
 const cruiseSpeed=state.limit>=29?3.2:6;
 const old=distance;
 if(mode==='run'){
   // Only accelerate between questions, keeping the same time to choose a gate.
   const topSpeed=(reduced?6.4:9.1)*runMultiplier;
   const blend=gate===undefined?1:T.MathUtils.smoothstep(gate-distance-approach,0,9);
   runSpeed=T.MathUtils.damp(runSpeed,T.MathUtils.lerp(cruiseSpeed,topSpeed,blend),9,dt);
   distance+=dt*runSpeed;
   if(gate!==undefined && distance>=gate-approach)quiz();
 }else if(mode==='quiz'){
   distance+=dt*cruiseSpeed;
   if(distance>=gate-1.6)moveForward();
 }else if(mode==='cross'){
   const speed=distance>=gate?6.8:cruiseSpeed;
   distance+=dt*speed;
   // Complete even a last-frame lane change at the gate.
   if(old<gate && distance>=gate){
     hero.position.x=laneX[lane];
     passedLane=lane;
   }
   if(distance>=gate+1.6)finishGate(passedLane);
 }
 if(distance>old){
   for(const trap of traps){
     if(!trap.taken&&old<trap.z&&distance>=trap.z){
       trap.taken=true;
       trap.m.visible=false;
       if(Math.abs(hero.position.x-laneX[trap.l])<1.1){
         state.rings=0;
         counter();
         document.getElementById("pop").textContent='';
         resetUntil=timer+1.25;quietUntil=timer+.48; sound('reset');
         burst(laneX[trap.l],1,-distance,1);
       }
     }
   }
   for(const o of rings){
      if(!o.taken&&o.l===lane&&Math.abs(o.z-distance)<1&&o.z>old-1&&Math.abs(hero.position.x-laneX[o.l])<.95){
        for(const other of rings)if(other.z===o.z){other.taken=true;other.m.visible=false}
        state.rings++; if(timer>=quietUntil&&armorTier(state.rings)===tier)sound('gem');
        resetUntil=0;counter();if(timer>=armorUntil)flash('ダイヤ ＋1');burst(laneX[lane],.75,-distance,.72);
      }
   }
   if(distance>=end-2.9){
     distance=end-2.9;
     show('boss');
     captured=state.rings;
     volley=ringVolley(captured,target);
     showHealth(target);
     bossTime=0;
     $('bossText').textContent=state.rings?attackNames[gait]+' Lv.'+volley.power+'！':'おうえんの ダイヤが きたよ！';
     state.rings=captured;
     counter();
   }
 }
 const remaining=mode==='cross'?Math.max(0,gate-distance):Infinity;
 const follow=Math.max(1-Math.exp(-22*dt),1-Math.min(1,remaining/1.5));
 hero.position.x+=(laneX[lane]-hero.position.x)*follow;
 hero.position.z=-distance;
 const run=distance>old;
 // Animate the costume only. Steering and pickup tests use the hero root.
 const moving=run&&!reduced;
 const hover=gait==='hover',rattle=gait==='rattle';
 if(moving)stride+=dt*(rattle?19:12)*(mode==='run'?runMultiplier:1);
 const step=moving&&!hover?Math.sin(stride):0;
 toy.position.y=hover?.16+(reduced?0:.11*Math.sin(timer*4)):Math.abs(step)*(rattle?.16:.08);
 toy.scale.setScalar(1);toy.position.z=0;
 toy.rotation.x=moving&&gait==='shuffle'?-.09:0;
 toy.rotation.z=(moving?(hero.position.x-laneX[lane])*.12:0)+
   (hover&&!reduced?.05*Math.sin(timer*3):step*(rattle?.035:.075));
 for(let i=0;i<2;i++){
   const foot=runner.children[i];
   foot.position.z=(i?1:-1)*step*(rattle?.24:.16);
   foot.rotation.x=rattle?step*(i?.38:-.38):0;
 }
 for(const o of rings){o.m.rotation.y=reduced?.12:Math.sin(timer*2+o.z)*.38;o.m.visible=!o.taken&&Math.abs(distance-o.z)<68;}
 if(mode!=='win')cloud.position.y=3+(reduced?0:Math.sin(timer*2.2)*.18);
 if(fx>0){
  fx=Math.max(0,fx-dt*(reduced?3:2.1));particles.visible=fx>0;
  spark.forEach((m,i)=>{const f=(1-fx)*2.35,g=i*2.399;m.position.set(Math.cos(g)*f,.4+Math.sin(g)*f,Math.cos(i)*f*.4);m.scale.setScalar(.16*fx+.025)});
 }
 if(mode==='boss'){
   const impact=volley.finish;
   const previous=bossTime;
   bossTime+=dt;
   specialMove();
   if(bossTime>=impact && hp>0){
     if(previous<impact)$('bossText').textContent='あと '+hp+'こ で たおせるよ！';
     if(!reduced)cloud.rotation.z=.12*Math.sin((bossTime-impact)*12)*Math.max(0,1-(bossTime-impact)*2);
     if(bossTime>=impact+1.6)finishBattle();
   }else if(bossTime>=impact){
     const pose=reaction(captured,bossTime-impact,reduced);
     if(previous<impact){
       burst(0,3,-end-5,1+.45*pose.beats);
       $('bossText').textContent=volley.total+'こ ヒット！';
     }
     reactToRings(pose);
     if(pose.fall===1&&$('bossText').textContent!=='たおした！'){
       $('bossText').textContent='たおした！';
       if(!reduced)burst(.65,1,-end-5,1.5);
     }
     if(pose.done)finishBattle();
   }
 }
 const isQuiz=mode==='quiz'||mode==='cross';
 cameraBlend=T.MathUtils.damp(cameraBlend,Number(isQuiz),9,dt);
 const gateFov=2*Math.atan(Math.max(.52,.30/camera.aspect))*180/Math.PI;
 // Keep the outer runner inside the viewport even on tall phones.
 const runFov=2*Math.atan(Math.max(.51,.274/camera.aspect))*180/Math.PI;
 camera.fov=T.MathUtils.lerp(runFov,gateFov,cameraBlend);
 camera.updateProjectionMatrix();
 const portrait=camera.aspect<1?1:cameraBlend;
 camera.position.set(hero.position.x*.15,6.8+.9*portrait,-distance+(9+.8*portrait));
 const lookAhead=mode==='boss'||mode==='win'?12:9-2*cameraBlend;
 camera.lookAt(hero.position.x*.07,1.1,-distance-lookAhead);
 const warning=$('warning');
 const nearby=traps.find(t=>!t.taken&&t.z-distance<19&&t.z>=distance);
 warning.hidden=mode!=='run'||(!nearby&&timer>=resetUntil);
 if(!warning.hidden){
   camera.updateMatrixWorld();
   const pos=nearby&&pointOnGate.set(laneX[nearby.l],1.7,-nearby.z).project(camera);
   warning.textContent=nearby?'⚠ TNT':'TNT！ ダイヤ 0こに！';
   warning.style.left=pos?(1+pos.x)*50+'%':'50%';
   warning.style.top=pos?(1-pos.y)*50+'%':'62%';
 }
 if(isQuiz){
   camera.updateMatrixWorld();
   const progress=Math.min(1,(approach-gate+distance)/(approach-fullLabelDistance));
   $('sign').style.transform='translate(-50%, '+(reduced?0:12*progress)+'%) scale('+(reduced?1:.65+.35*progress)+')';
   for(let i=0;i<3;i++){
     const pos=pointOnGate.set(laneX[i],archHeight,-gate).project(camera);
     const label=$('answers').children[i];
     label.style.left=(1+pos.x)*50+'%';
     label.style.top=(1-pos.y)*50+'%';
     label.style.width=(44+progress*16)+'px';
     if(state.limit>=29){
       const width=62+progress*12;
       const center=field.clientWidth/2;
       const spacing=Math.min(center-width/2-6,Math.max(width+10,Math.abs(pos.x)*center));
       label.style.left=(center+(i-1)*spacing)+'px';
       label.style.width=width+'px';
       label.style.fontSize=(20+progress*4)+'px';
     }
   }
 }
 renderer.render(scene,camera);
}
function fallbackRenderer(){
 const canvas=document.createElement('canvas'), c=canvas.getContext('2d');
 let ratio=1,w=0,h=0;
 const point=new T.Vector3(), inverse=new T.Vector3();
 const api={domElement:canvas,setAnimationLoop(fn){function loop(t){fn(t);requestAnimationFrame(loop)}requestAnimationFrame(loop)},setPixelRatio(n){ratio=n},setSize(x,y){w=x;h=y;canvas.width=w*ratio;canvas.height=h*ratio},
 render(_,cam){
   cam.updateMatrixWorld(true);
   c.setTransform(ratio,0,0,ratio,0,0);
   const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#519ef5');sky.addColorStop(1,'#e7fcf6');c.fillStyle=sky;c.fillRect(0,0,w,h);
   function xy(x,y,z){
     inverse.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
     if(inverse.z>-.3)return null;
     point.set(x,y,z).project(cam);
     return [(point.x*.5+.5)*w,(.5-point.y*.5)*h];
   }
   function poly(points,color){if(points.some(p=>!p))return;c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
   function quad(x1,x2,n,f,col){poly([xy(x1,0,-f),xy(x2,0,-f),xy(x2,0,-n),xy(x1,0,-n)],col)}
   function oval(x,y,rx,ry,col){c.beginPath();c.fillStyle=col;c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,7);c.fill()}
   function disk(x,y,z,r,color){const q=xy(x,y,z),edge=xy(x+r,y,z);if(!q||!edge)return;const s=Math.abs(edge[0]-q[0]);oval(q[0],q[1],s,s,color)}
   function diamond(x,y,z,r){
     const top=xy(x,y+r*1.2,z),bottom=xy(x,y-r*1.2,z);
     const left=xy(x-r,y,z),right=xy(x+r,y,z),center=xy(x,y,z);
     poly([left,top,center],'#a5ffff');
     poly([right,top,center],'#14e3fa');
     poly([left,bottom,center],'#00afda');
     poly([right,bottom,center],'#0666b9');
   }
   const nearest=distance-5, far=distance+97;
   for(let d=Math.ceil(far/3)*3;d>nearest;d-=3){
     const n=Math.max(nearest,d-3);
     quad(-4.65,4.65,n,d,d%2?'#78bd3a':'#99d442');
     quad(-3.74,3.74,n,d,'#956533');
     quad(-3.74,3.74,n,d-.04,d%2?'#e6b878':'#f2cd92');
     for(const x of [-1.18,1.18])quad(x-.05,x+.05,n,n+Math.min(d-n,1.1),'#ab763f');
   }
   const queue=[];
   for(const t of traps)if(!t.taken&&t.z<far)queue.push([t.z,()=>drawModel(t.m)]);
   for(const island of islands){
     const d=-island.position.z;
     if(d>nearest&&d<far)queue.push([d,()=>drawModel(island)]);
   }
   for(const o of rings)if(!o.taken&&o.z>distance-3&&o.z<far)queue.push([o.z,()=>diamond(laneX[o.l],.8,-o.z,.48)]);
   gates.forEach((g,i)=>{ const z=-positions[i];if(g.visible&&positions[i]>distance-3&&positions[i]<far)
     queue.push([positions[i],()=>g.children.forEach((_,j)=>{
       const x=laneX[j],col=gateCSS[j];for(const t of [-postX,postX])poly([xy(x+t-postWidth/2,0,z),xy(x+t+postWidth/2,0,z),xy(x+t+postWidth/2,archHeight,z),xy(x+t-postWidth/2,archHeight,z)],col);
       poly([xy(x-1.19,archHeight-.165,z),xy(x+1.19,archHeight-.165,z),xy(x+1.19,archHeight+.165,z),xy(x-1.19,archHeight+.165,z)],col);
     })]);
   });
   // Project the same blocks used by WebGL, painting distant faces first.
   function drawModel(model){
     model.updateWorldMatrix(true,true);
     const parts=model===runner?[...model.children,...suits[tier].children]:model.children;
     if(model===runner)suits[tier].updateWorldMatrix(true,true);
     const pieces=parts.filter(m=>m.visible).map(mesh=>{
       const center=new T.Vector3().setFromMatrixPosition(mesh.matrixWorld);
       return {mesh,depth:center.applyMatrix4(cam.matrixWorldInverse).z};
     });
     for(const {mesh} of pieces.sort((a,b)=>a.depth-b.depth)){
       const corners=[];
       for(let i=0;i<8;i++){
         point.set((i&1)-.5,((i>>1)&1)-.5,(i>>2)-.5).applyMatrix4(mesh.matrixWorld);
         corners.push(xy(point.x,point.y,point.z));
       }
       const color=mesh.material.color;
       const face=(ids,shade)=>poly(ids.map(i=>corners[i]),'#'+color.clone().multiplyScalar(shade).getHexString());
       face([0,2,6,4],.68);
       face([1,3,7,5],.76);
       face([2,3,7,6],1.25);
       face([4,5,7,6],1);
     }
   }
   if(opponent&&end-distance<far-nearest)queue.push([end+5,()=>drawModel(opponent)]);
   if(effects.visible)queue.push([end+(gait==='hover'?7:3),()=>drawModel(effects)]);
   queue.push([distance,()=>drawModel(runner)]);
   queue.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
   if(particles.visible)spark.forEach(m=>disk(particles.position.x+m.position.x,particles.position.y+m.position.y,particles.position.z+m.position.z,.12*fx,'#'+m.material.color.getHexString()));
 }};
 canvas.dataset.renderer='canvas';
 return api;
}

function resize(){
 const {clientWidth:w,clientHeight:h}=$('view');if(!w||!h)return;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.setSize(w,h,false);camera.aspect=w/h;

}
if(gameOk){
 renderer.outputColorSpace=T.SRGBColorSpace;
 if(!renderer.domElement.dataset.renderer)renderer.domElement.dataset.renderer='three';
 $('view').append(renderer.domElement);resize();window.addEventListener('resize',resize);

 populate();show('start');counter();
 let before=performance.now();renderer.setAnimationLoop(now=>{const dt=Math.min(.04,Math.max(0,(now-before)/1000));before=now;frame(dt)});
}
