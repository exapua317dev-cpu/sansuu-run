import * as T from './vendor/three.module.min.js';
import {clean,problem,grade} from './engine.mjs';
const $=id=>document.getElementById(id), panels=['start','quiz','result','boss','win'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const laneX=[-2.38,0,2.38], gateColors=[0xf9b1ca,0xffde87,0xa9ead5], gateCSS=['#f9bbd2','#ffe6a0','#bcefe0'];
const positions=[39,85,131], end=169;
let state=clean(), mode='start', lane=1, distance=0, p=null, last='', rings=[], gates=[], timer=0, fx=0, captured=0,bossTime=0,popUntil=0;
let renderer, gameOk=true;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});}
catch{renderer=fallbackRenderer();}
const scene=new T.Scene();scene.background=new T.Color('#78d6f3');scene.fog=new T.FogExp2(0xc0f0fc,0.016);
const camera=new T.PerspectiveCamera(54,1,.18,125);
const mats=new Map(), geos={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,16,12),torus:new T.TorusGeometry(0.76,.23,9,21),cone:new T.ConeGeometry(.6,1,5),cyl:new T.CylinderGeometry(1,1,1,18),ico:new T.IcosahedronGeometry(1,0)};
function shape(type,color,xyz,scale,group=scene){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color, roughness:.67}));
  const obj=new T.Mesh(geos[type],mats.get(color));obj.position.set(...xyz);obj.scale.set(...scale);group.add(obj);return obj;
}
function group(x,y,z,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
scene.add(new T.HemisphereLight(0xf6fcff,0x7bb6c0,2.5));
const light=new T.DirectionalLight(0xfff2d1,2.25);light.position.set(-4,9,5);scene.add(light);
const world=group(0,0,0);
for(let n=0;n<18;n++){
  const z=5-n*12, section=Math.floor(n/4);
  shape('box',[0xf6af87,0xb59bea,0x75cfb2,0xeb9bb8,0xf9bf77][section], [0,-.60,z],[8.25,1,12],world);
  shape('box',n%2?0xffedc4:0xfff2d1,[0,-.085,z],[7.88,.19,12.01],world);
  for(const x of [-4,4])shape('box',[0xf68a9f,0x9f8bdb,0x65c4af][n%3],[x,.09,z],[.25,.25,12],world);
  for(const x of [-1.18,1.18])for(let k=0;k<4;k++)shape('box',0xe6c484,[x,.017,z-4.7+k*3],[.075,.018,1.13],world);
  for(const s of [-1,1]){
    const x=s*(6.8+(n*3)%5),j=(n%4)*.33;
    const island=group(x,-.3,z+2,world);
    shape('cone',n%2?0x957ce0:0xf096a6,[0,-1.35,0],[4,2.6,4],island).rotation.z=Math.PI;
    shape('cyl',n%2?0x90e0bf:0xffd064,[0,.08,0],[2.47,.4,2.47],island);
    shape('cyl',0xf4e2a4,[0,.71,0],[.22,1.6,.22],island);
    shape('sphere',n%2?0x72c9ed:0xe986bf,[0,1.94+j,0],[1.13,1.22+j,1.12],island);
    shape('sphere',0xffffff,[.7,2.3+j,.53],[.22,.22,.20],island);
    const cloud=group(s*(12+(n*7)%10),1+n%5,z-7,world);
    for(let k=0;k<4;k++)shape('sphere',0xf1faff,[k*1.25,Math.sin(k*1.4)*.39,0],[1.25, .58+(k%2)*.38,1.03],cloud);
  }
}
const hero=group(0,0,0), toy=group(0,0,0,hero);
shape('sphere',0x5fbcc4,[0,.009,0],[.63,.025,.46],hero);
shape('sphere',0x27bdb0,[0,.81,0],[.53,.51,.40],toy);
shape('sphere',0xffe682,[0,1.52,-.025],[.53,.46,.44],toy);
shape('sphere',0xffa858,[-.37,1.9,-.02],[.19,.19,.17],toy);
shape('sphere',0xffa858,[.37,1.9,-.02],[.19,.19,.17],toy);
shape('box',0x842c9a,[0,.84,.34],[.47,.54,.24],toy);
shape('torus',0xffc43b,[0,.88,.48],[.22,.22,.21],toy);
for(const s of [-1,1]){
 shape('sphere',0x183c57,[s*.18,1.54,-.414],[.055,.08,.033],toy);
 shape('sphere',0xf99fb8,[s*.3,1.42,-.37],[.09,.062,.036],toy);
}
const limbs=[];
for(const s of [-1,1])limbs.push(shape('sphere',0xffbb55,[s*.25,.26,0],[.196,.18,.3],toy));
const cloudBoss=group(0,0,-end-5);
shape('cyl',0x9885df,[0,.2,0],[3.7,.32,3.7],cloudBoss);shape('cyl',0xffdc8f,[0,.43,0],[3.55,.15,3.55],cloudBoss);
const cloud=group(0,3,0,cloudBoss);
for(const [x,y,s] of [[-1.32,-.12,1.02],[1.32,-.12,1.02],[-.74,.54,1.08],[.71,.62,1.03],[0,-.18,1.51]])shape('sphere',0xfff8f5,[x,y,0],[s,s*.79,s*.72],cloud);
for(const s of [-1,1]){
 shape('sphere',0x293968,[s*.49,.09,1.02],[.13,.20,.08],cloud);
 shape('sphere',0xf8a6c9,[s*.82,-.28,.90],[.22,.12,.09],cloud);
}
const smile=shape('torus',0x8d5979,[0,-.32,1.03],[.26,.15,.16],cloud);smile.geometry=new T.TorusGeometry(.76,.23,9,21,Math.PI);smile.rotation.z=Math.PI;
shape('cyl',0xffc84a,[0,1.65,0],[.69,.33,.55],cloud);
for(const x of [-.45,0,.45])shape('cone',0xffcf56,[x,2,0],[.47,.53,.56],cloud);
const particles=group(0,0,0);
const spark=[];
for(let n=0;n<24;n++){const m=shape(n%3===0?'torus':'ico',[0xffcb45,0xff83aa,0x55d5be,0xf9f0ab,0x9b83f8][n%5],[0,0,0],[.16,.16,.16],particles);spark.push(m)}
particles.visible=false;
function numberSprite(n){
  const cv=document.createElement('canvas');cv.width=128;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle='#fff9ed'; c.beginPath();c.arc(64,64,57,0,Math.PI*2);c.fill();
  c.fillStyle='#173f60';c.font='800 73px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(n,64,67);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false}));sprite.scale.set(1.02,1.02,1);sprite.position.set(0,2.97,0);return sprite;
}
function buildGate(i){
 const g=group(0,0,-positions[i]);
 for(let j=0;j<3;j++){
   const arch=group(laneX[j],0,0,g);
   for(const s of [-1,1])shape('box',gateColors[j],[s*.95,1.29,0],[.24,2.55,.39],arch);
   shape('box',gateColors[j],[0,2.58,0],[2.14,.33,.38],arch);
   shape('box',gateColors[j],[0,.03,0],[2,.066,.91],arch);
 }
 gates.push(g);
}
positions.forEach((_,i)=>buildGate(i));
const palette=[0xffb938,0xff70ad,0x64dcdb,0xc592f3,0xff8d5e];
function populate(){
  rings.forEach(o=>scene.remove(o.m));rings=[];
  let prev=1;
  const ends=[34,80,126,164], starts=[6,42,88,134];
  for(let i=0;i<4;i++){
    for(let z=starts[i];z<=ends[i];z+=3.4){
      if(Math.random()<.38)prev=Math.min(2,Math.max(0,prev+(Math.random()<.5?1:-1)));
      addRing(z,prev);
      if(Math.random()<.24 && prev!==1)addRing(z,1);
    }
  }
  function addRing(z,l){const m=shape('torus',palette[rings.length%5],[laneX[l],.8,-z],[.48,.48,.43]);rings.push({m,z,l,taken:false})}
}
const marker=document.createElement('div');
marker.id='laneMarker';
marker.setAttribute('aria-hidden','true');
$('view').append(marker);
function show(m){
 mode=m;document.body.dataset.mode=m;
 panels.forEach(id=>$(id).hidden=id!==m);
 marker.hidden=m!=='quiz';
 resize();
 $('control').hidden=m!=='run';
}
function counter(){ $('count').textContent=state.rings;[...$('trail').children].forEach((el,i)=>el.classList.toggle('done',i<state.question||i===3&&mode==='win'))}
function flash(str){$('pop').textContent=str;popUntil=timer+.85}
function begin(){
 if(!gameOk)return;
 const {limit,streak}=state;
 state={...clean(),limit,streak};distance=0;lane=1;hero.position.x=0;captured=0;bossTime=0;
 cloud.rotation.set(0,0,0);cloud.scale.setScalar(1);particles.visible=false;fx=0;
 gates.forEach(g=>{g.visible=true;g.userData.numbers=null;g.children.forEach(a=>{const s=a.children.find(ch=>ch.isSprite);if(s){s.material.map.dispose();s.material.dispose();a.remove(s)}})});
 new ResizeObserver(()=>{if(mode==='quiz')resize()}).observe($('quiz'));
 populate();show('run');counter();$('pop').textContent='';
}
function chooseLane(n){
 lane=Math.min(2,Math.max(0,n));
 if(mode==='quiz')[...$('answers').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(lane===i)));
}
function quiz(){
 p=problem(state.limit,Math.random,last);last=p.key;gates[state.question].userData.numbers=p.numbers;
 $('question').textContent=p.a+' ＋ '+p.b+' ＝ ？';
 $('quizBadge').textContent='たしざんゲート '+(state.question+1)+' / 3';
 $('dots').replaceChildren();
 [p.a,p.b].forEach((n,i)=>{
   if(i)$('dots').append(document.createTextNode('＋'));
   const span=document.createElement('span');span.className='dots-row';if(n<=5)span.dataset.small='';
   for(let k=0;k<n;k++)span.append(document.createElement('i'));
   $('dots').append(span);
 });
 $('answers').replaceChildren();
 p.numbers.forEach((v,j)=>{
   const b=document.createElement('button');b.textContent=v;b.style.setProperty('--gate',gateCSS[j]);
   b.onclick=()=>{chooseLane(j);answer()};$('answers').append(b);
   gates[state.question].children[j].add(numberSprite(v));
 });
 show('quiz');chooseLane(lane);$('pop').textContent='';
}
function answer(){
 if(mode!=='quiz')return;
 const {correct,state:next}=grade(state,p,p.numbers[lane]);
 state=next;
 if(correct){captured=Math.max(captured,state.rings);burst(laneX[lane],1,-distance,1)}
 $('resultBadge').textContent=correct?'せいかい！':'つぎも だいじょうぶ';
 $('equation').textContent=p.a+' ＋ '+p.b+' ＝ '+p.c;
 $('resultText').textContent=correct?'わっかが 3つ ふえたよ！':'こたえは '+p.c+'。わっかは また ひろえるよ。';
 show('result');counter();
 $('next').onclick=()=>show('run');
}
function burst(x,y,z,scale){particles.position.set(x,y,z);particles.visible=true;fx=1;particles.scale.setScalar(scale);}
$('play').onclick=begin;$('replay').onclick=begin;$('choose').onclick=answer;
$('left').onclick=()=>chooseLane(lane-1);$('right').onclick=()=>chooseLane(lane+1);
$('power').onclick=()=>{
 if(mode!=='boss')return;bossTime=.001;$('power').disabled=true;
 $('bossText').textContent='くもの おうさまに  とどけ！';
 if(state.rings===0)state.rings=1;
 captured=state.rings;counter();
};
let gesture=null;
const field=document.querySelector('main');
field.addEventListener('pointerdown',e=>{
 if(!['run','quiz'].includes(mode)||e.target.closest('button'))return;
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY};
 field.setPointerCapture?.(e.pointerId);
});
field.addEventListener('pointermove',e=>{
 if(gesture?.id!==e.pointerId)return;
 const dx=e.clientX-gesture.x;
 if(Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(e.clientY-gesture.y)*.9){
   chooseLane(lane+Math.sign(dx)); gesture.x=e.clientX;gesture.y=e.clientY;
 }
});
for(const event of ['pointerup','pointercancel','lostpointercapture'])field.addEventListener(event,()=>{gesture=null});
window.addEventListener('keydown',e=>{
 if(!['run','quiz'].includes(mode))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();chooseLane(lane+(e.key==='ArrowLeft'?-1:1))}
 if(e.key==='Enter'&&mode==='quiz'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();answer()}
});
const ringBeam=group(0,1.1,0);
for(let i=0;i<7;i++)shape('torus',palette[i%5],[0,0,0],[.43,.43,.33],ringBeam);
ringBeam.visible=false;
function frame(dt){
 timer+=dt;
 if(popUntil<timer&&$('pop').textContent)$('pop').textContent='';
 if(mode==='run'){
   const old=distance;distance+=dt*(reduced?6.4:9.1);
   const gate=positions[state.question];
   gates.forEach((g,i)=>{if(positions[i]+1<distance)g.visible=false});
   for(const o of rings){
      if(!o.taken&&o.l===lane&&Math.abs(o.z-distance)<1&&o.z>old-1&&Math.abs(hero.position.x-laneX[o.l])<.95){
        o.taken=true;o.m.visible=false;state.rings++;captured=Math.max(captured,state.rings);
        counter();flash('わっか ＋1');burst(laneX[lane],.75,-distance,.72);
      }
   }
   if(gate!==undefined&&distance>=gate-4.4){distance=gate-4.4;quiz()}
   else if(distance>=end-2.9){
     distance=end-2.9;show('boss');$('power').disabled=false;
     $('bossText').textContent=state.rings?'わっかの ちからを とどけよう！':'おうえんの わっかで チャレンジ！';
   }
 }
 hero.position.x+=(laneX[lane]-hero.position.x)*Math.min(1,dt*14);
 hero.position.z=-distance;
 const run=mode==='run';
 toy.position.y=run&&!reduced?Math.abs(Math.sin(timer*15))*.12:0;
 toy.rotation.z=run&&!reduced?(hero.position.x-laneX[lane])*.12:0;
 limbs.forEach((m,i)=>{m.position.z=run&&!reduced?Math.sin(timer*15+i*Math.PI)*.17:0});
 for(const o of rings){o.m.rotation.y=reduced?.12:Math.sin(timer*2+o.z)*.38;o.m.visible=!o.taken&&Math.abs(distance-o.z)<68;}
 cloud.position.y=3+(reduced?0:Math.sin(timer*2.2)*.18);
 if(fx>0){
  fx=Math.max(0,fx-dt*(reduced?3:2.1));particles.visible=fx>0;
  spark.forEach((m,i)=>{const f=(1-fx)*2.35,g=i*2.399;m.position.set(Math.cos(g)*f,.4+Math.sin(g)*f,Math.cos(i)*f*.4);m.scale.setScalar(.16*fx+.025)});
 }
 if(bossTime>0&&mode==='boss'){
   bossTime+=dt;
   const n=Math.min(1,bossTime/(reduced?.55:1.25));ringBeam.visible=n<1;
   ringBeam.children.forEach((m,i)=>{
    const t=Math.max(0,Math.min(1,n*1.5-i*.06));m.position.set(hero.position.x*(1-t),1.2+t*1.95+Math.sin(t*Math.PI)*1.6,-distance-(end+5-distance)*t);
    m.rotation.y=t*2.2+i*.4;
   });
   if(n===1&&state.rings>0){state.rings=0;counter();burst(0,3,-end-5,2.4);}
   if(n===1){
      cloud.rotation.z=reduced?0:Math.sin(bossTime*7)*.1;
      cloud.scale.setScalar(1+.14*Math.sin(Math.min(1,(bossTime-(reduced?.55:1.25))*2.25)*Math.PI));
      $('bossText').textContent='おうさまに かった！';
   }
   if(bossTime>(reduced?.95:1.9)){
      ringBeam.visible=false;$('winText').textContent='とどけた わっか '+captured+'こ！ たしざん '+state.score+'もん せいかい！';show('win');counter();
   }
 }
 const isQuiz=mode==='quiz';
 const portrait=isQuiz||camera.aspect<1;
 camera.position.set(hero.position.x*.15,portrait?7.7:6.8,-distance+(portrait?9.8:9));
 const lookAhead=isQuiz?3.5:mode==='boss'||mode==='win'?12:9;
 camera.lookAt(hero.position.x*.07,1.1,-distance-lookAhead);
 if(isQuiz){
   camera.updateMatrixWorld();
   const target=new T.Vector3(laneX[lane],3.85,-positions[state.question]).project(camera);
   marker.style.left=(1+target.x)*50+'%';
   marker.style.top=(1-target.y)*50+'%';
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
   const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#68d2f1');sky.addColorStop(1,'#e7fcf6');c.fillStyle=sky;c.fillRect(0,0,w,h);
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
   function discRing(x,y,z,r,color){const q=xy(x,y,z),edge=xy(x+r,y,z);if(!q||!edge)return;const s=Math.abs(edge[0]-q[0]);c.beginPath();c.strokeStyle=color;c.lineWidth=Math.max(2,s*.42);c.ellipse(q[0],q[1],s,s*1.03,0,0,7);c.stroke()}
   for(let i=0;i<12;i++){
     const x=(i*131%Math.max(1,w))+10,y=45+i%4*h*.055,r=18+i%3*7;
     for(let j=0;j<3;j++)oval(x+j*r*.94,y+(j%2)*r*.23,r,r*.6,'#f2fcfe');
   }
   const nearest=distance-5, far=distance+97;
   for(let d=Math.floor(far);d>nearest;d-=3){
     const n=Math.max(nearest,d-3);
     quad(-4.15,4.15,n,d,'#f2ba94');
     quad(-3.92,3.92,n,d,d%2?'#ffedbb':'#fff2d1');
     for(const x of [-4,4])quad(x-.1,x+.1,n,d,d%2?'#ed8caa':'#a38be1');
     for(const x of [-1.18,1.18])quad(x-.038,x+.038,n,n+Math.min(d-n,1.1),'#d9b87a');
     if(d%4===0)for(const sign of [-1,1]){
       const x=sign*(8+Math.abs(d)%5),z=-d;
       disk(x,-.75,z,1.7,d%8?'#94dbc0':'#c4a8ee');
       disk(x,1.25,z,.88,d%8?'#ed91b6':'#77cce6');
     }
   }
   const queue=[];
   for(const o of rings)if(!o.taken&&o.z>distance-3&&o.z<far)queue.push([o.z,()=>discRing(laneX[o.l],.78,-o.z,.38,'#'+o.m.material.color.getHexString())]);
   gates.forEach((g,i)=>{ const z=-positions[i];if(g.visible&&positions[i]>distance-3&&positions[i]<far)
     queue.push([positions[i],()=>g.children.forEach((_,j)=>{
       const x=laneX[j],col=gateCSS[j];for(const t of [-.95,.95])poly([xy(x+t-.12,0,z),xy(x+t+.12,0,z),xy(x+t+.12,2.6,z),xy(x+t-.12,2.6,z)],col);
       poly([xy(x-1.06,2.45,z),xy(x+1.06,2.45,z),xy(x+1.06,2.8,z),xy(x-1.06,2.8,z)],col);
       if(g.userData.numbers){const q=xy(x,3.17,z),e=xy(x+.38,3.17,z);if(!q||!e)return;const s=Math.abs(q[0]-e[0]);oval(...q,s,s,'#fff8e4');c.textAlign='center';c.textBaseline='middle';c.font='bold '+Math.max(10,s*1.35)+'px system-ui';c.fillStyle='#173f60';c.fillText(g.userData.numbers[j],...q)}
     })]);
   });
   if(end-distance<far-nearest)queue.push([end+5,()=>{
     const z=-end-5,y=cloud.position.y,scale=cloud.scale.x;
     for(const [x,dy,r] of [[-1.2,-.15,1],[1.2,-.15,1],[-.7,.51,.95],[.7,.56,.95],[0,0,1.26]])disk(x*scale,y+dy*scale,z,r*scale,'#fff8f4');
     for(const x of [-.47,.47]){disk(x,y+.16,z+1,.13,'#263957');disk(x*1.7,y-.24,z+1,.18,'#f5a2c6')}
     disk(0,y+1.56,z,.58,'#ffce51');disk(0,y-.36,z+1,.125,'#a46786');
   }]);
   queue.push([distance,()=>{
    const x=hero.position.x,z=-distance,a=toy.position.y;
    for(const s of [-1,1])disk(x+s*.24,.23+a,z,.18,'#ffbb55');
    disk(x,.81+a,z,.49,'#2abaac');
    disk(x,1.45+a,z,.47,'#ffdf77');
    for(const s of [-1,1])disk(x+s*.34,1.8+a,z,.17,'#fda859');
    disk(x,.89+a,z+.28,.32,'#8d49ac');discRing(x,.88+a,z+.34,.19,'#ffcf4c');
   }]);queue.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
   if(ringBeam.visible)ringBeam.children.forEach((m,i)=>discRing(m.position.x,m.position.y,m.position.z,.36,palette[i%5]!==undefined?'#'+palette[i%5].toString(16):'#ffd54a'));
   if(particles.visible)spark.forEach(m=>disk(particles.position.x+m.position.x,particles.position.y+m.position.y,particles.position.z+m.position.z,.12*fx,'#'+m.material.color.getHexString()));
 }};
 canvas.dataset.renderer='canvas';
 return api;
}

function resize(){
 const view=$('view');
 const quiz=mode==='quiz';
 view.style.height=quiz?($('quiz').offsetTop-6)+'px':'';
 const {clientWidth:w,clientHeight:h}=$('view');if(!w||!h)return;
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.setSize(w,h,false);camera.aspect=w/h;
 // Keep all three arches in frame on tall screens and leave room below the runner.
 camera.fov=quiz?2*Math.atan(Math.max(.34,.27/camera.aspect))*180/Math.PI:54;
 camera.updateProjectionMatrix();
}
if(gameOk){
 renderer.outputColorSpace=T.SRGBColorSpace;
 if(!renderer.domElement.dataset.renderer)renderer.domElement.dataset.renderer='three';
 $('view').append(renderer.domElement);resize();window.addEventListener('resize',resize);
 new ResizeObserver(()=>{if(mode==='quiz')resize()}).observe($('quiz'));
 populate();show('start');counter();
 let before=performance.now();renderer.setAnimationLoop(now=>{const dt=Math.min(.04,Math.max(0,(now-before)/1000));before=now;frame(dt)});
}
