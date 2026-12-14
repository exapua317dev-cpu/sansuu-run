import assert from 'node:assert/strict';
import {bossTarget,remainingHp,ringVolley,course,clean,problem,grade,armorTier} from '../dist/engine.mjs';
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
assert.deepEqual([0,9,10,19,20,29,30,39,40,49,50,59,60,220].map(armorTier),[0,0,1,1,2,2,3,3,4,4,5,5,6,6]);
console.log('6000 questions, bounds and unique choices; rewards, penalty floor, and difficulty pass');

for(const [limit,count] of [[5,3],[10,5],[20,7]]){
 const {positions,end}=course(limit);
 assert.equal(positions.length,count);
 assert.equal(end-positions[count-1],38);
 for(let i=1;i<count;i++)assert.equal(positions[i]-positions[i-1],46);
}
for(const rings of [0,1,9,10,11,14,15,25,30,59,60,99,200,241,726]){
 const {total,power,shots,finish}=ringVolley(rings);
 assert.equal(total,Math.max(1,rings));
 assert.equal(shots.length,Math.min(total,power+1));
 assert.equal(power,rings>=100?4:rings>=60?3:rings>=15?2:1);
 assert.equal(shots.reduce((n,s)=>n+s.damage,0),total);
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
 const hits=shots.reduce((n,s)=>n+s.damage,0);
 assert.equal(hits,Math.min(stock,30));
 assert.equal(finish,shots.at(-1).hit);
 assert(remainingHp(30,hits-shots.at(-1).damage)>0);
 assert.equal(remainingHp(30,hits),Math.max(0,30-stock));
}
assert.deepEqual([5,10,20].map(limit=>course(limit).runMultiplier),[1,1.15,1.3]);
assert.equal(course(99).positions.length,10);
assert.equal(course(99).runMultiplier,1.5);
assert.equal(bossTarget(99,126,[{c:9801}]),140);
let prev='';
for(let i=0;i<2000;i++){
 const q=problem(99,rng,prev);
 assert(q.a>=11&&q.b>=11&&q.a<=99&&q.b<=99);
 assert(q.c===q.a*q.b&&q.c<=9801);
 assert.equal(new Set(q.numbers).size,3);
 assert(q.numbers.every(n=>n>=121&&n<=9801));
 assert(q.numbers.includes(q.c)&&q.numbers.every(n=>n%10===q.c%10));
 assert.equal(grade(clean(99),q,q.c).state.rings,60);
 assert.notEqual(q.key,prev);
 prev=q.key;
}
assert.equal(course(29).positions.length,10);
assert.equal(course(29).runMultiplier,1.4);
assert.equal(bossTarget(29,126,Array(10).fill({c:891})),509);
for(const random of [rng,()=>0,()=>.999999]){
 let previous='';
 for(let i=0;i<1000;i++){
   const q=problem(29,random,previous);
   assert(q.a>=11&&q.a<=99&&q.b>=2&&q.b<=9);
   assert.equal(q.c,q.a*q.b);
   assert.equal(new Set(q.numbers).size,3);
   assert(q.numbers.includes(q.c)&&q.numbers.every(n=>n>=22&&n<=891));
   assert.notEqual(q.key,previous);
   assert.equal(grade(clean(29),q,q.c).state.rings,60);
   previous=q.key;
 }
}
