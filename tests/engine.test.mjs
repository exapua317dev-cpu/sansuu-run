import assert from 'node:assert/strict';
import {clean,problem,grade,runnerScale} from '../dist/engine.mjs';
let seed=311;
const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2**32);
for(let limit=5;limit<=10;limit++){
 let last='';
 for(let i=0;i<1000;i++){
  const p=problem(limit,rng,last);
  assert(p.a>=1&&p.b>=1&&p.c<=limit);
  assert.equal(p.a+p.b,p.c);assert(p.numbers.includes(p.c));
  assert.equal(new Set(p.numbers).size,3);assert.notEqual(p.key,last);
  assert.equal(grade({...clean(),rings:7},p,p.c).state.rings,7+p.a+p.b);
  last=p.key;
 }
}
let s=clean(),q=problem(5,rng);
assert.equal(grade(s,q,0).state.rings,0);
for(let k=0;k<3;k++) s=grade(s,q,q.c).state;
assert.deepEqual(s,{limit:6,streak:0,question:3,score:3,rings:3*q.c});
s=grade(s,q,0).state;assert.equal(s.limit,5);assert.equal(s.rings,3*q.c-1);
for(let n=0;n<100;n++){
 assert(runnerScale(n+1)>runnerScale(n));
 assert(runnerScale(n+1)<1.4);
}
console.log('6000 questions, bounds and unique choices; rewards, penalty floor, and difficulty pass');
