import assert from 'node:assert/strict';
import {bossTarget,remainingHp,ringVolley,course,clean,problem,grade,runnerScale} from '../dist/engine.mjs';
let seed=311;
const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
for(const [min,limit] of [[2,5],[6,10],[11,20]]){
 let last='';
 for(let i=0;i<2000;i++){
  const p=problem(limit,rng,last);
  assert(p.a>=1&&p.b>=1&&p.a<=10&&p.b<=10&&p.c>=min&&p.c<=limit);
  assert(p.numbers.every(n=>n>=1&&n<=limit));
  assert.equal(grade(clean(limit),p,0).state.limit,limit);
  assert.equal(p.a+p.b,p.c);assert(p.numbers.includes(p.c));
  assert.equal(new Set(p.numbers).size,3);assert.notEqual(p.key,last);
  assert.equal(grade({...clean(),rings:7},p,p.c).state.rings,7+p.a+p.b);
  last=p.key;
 }
}
let s=clean(),q=problem(5,rng);
assert.equal(grade(s,q,0).state.rings,0);
for(let k=0;k<3;k++) s=grade(s,q,q.c).state;
assert.deepEqual(s,{limit:5,question:3,score:3,rings:3*q.c});
s=grade(s,q,0).state;assert.equal(s.limit,5);assert.equal(s.rings,3*q.c-1);
assert(runnerScale(0)>=1 && runnerScale(20)>1.4);
for(let n=0;n<100;n++){
 assert(runnerScale(n+1)>runnerScale(n));
 assert(runnerScale(n+1)<1.73);
}
console.log('6000 questions, bounds and unique choices; rewards, penalty floor, and difficulty pass');

for(const [limit,count] of [[5,3],[10,5],[20,7]]){
 const {positions,end}=course(limit);
 assert.equal(positions.length,count);
 assert.equal(end-positions[count-1],38);
 for(let i=1;i<count;i++)assert.equal(positions[i]-positions[i-1],46);
}
for(const rings of [0,1,9,10,11,25,30,99,200,241]){
 const {total,size,shots,finish}=ringVolley(rings);
 assert.equal(total,Math.max(1,rings));
 assert.equal(shots.length,total);
 assert.equal(shots.filter(s=>s.launch===shots[0].launch).length,size);
 assert(finish<5.4);
 shots.forEach(({launch,hit},i)=>{
   assert(launch<hit);
   if(i)assert(hit>shots[i-1].hit);
 });
}
for(const [limit,rows,sum,hp] of [[5,42,12,30],[10,66,41,65],[20,90,98,123]]){
 const target=bossTarget(limit,rows,[{c:sum-4},{c:4}]);
 assert.equal(target,hp);
 assert.equal(remainingHp(target,hp-1),1);
 assert.equal(remainingHp(target,hp),0);
 assert.equal(remainingHp(target,hp+10),0);
}
for(const stock of [1,29,30,31,99,220]){
 const {shots,finish}=ringVolley(stock,30);
 assert.equal(shots.length,Math.min(stock,30));
 assert.equal(finish,shots.at(-1).hit);
 if(stock>=30){
   assert.equal(remainingHp(30,shots.filter(s=>s.hit<=finish-.08).length),1);
   assert.equal(remainingHp(30,shots.length),0);
 }
}
assert.deepEqual([5,10,20].map(limit=>course(limit).runMultiplier),[1,1.15,1.3]);
