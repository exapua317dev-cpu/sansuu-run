export const clean = () => ({limit:5, streak:0, question:0, score:0, rings:0});
export function problem(limit, random=Math.random, prev='') {
  const top=Math.max(5,Math.min(10,limit));
  let choices=[];
  for(let a=1;a<top;a++)for(let b=1;b<=top-a;b++)if(a+'+'+b!==prev) choices.push([a,b]);
  const [a,b]=choices[Math.floor(random()*choices.length)];
  const c=a+b, wrong=[];
  for(let k=0;k<2;k++){
    const pool=[c-1,c+1,c-2,c+2].filter(n=>n>=1&&n<=top&& !wrong.includes(n));
    wrong.push(pool[Math.floor(random()*pool.length)]);
  }
  const numbers=[c,...wrong];
  for(let i=2;i>0;i--){const j=Math.floor(random()*(i+1));[numbers[i],numbers[j]]=[numbers[j],numbers[i]]}
  return {a,b,c,numbers,key:a+'+'+b};
}
export function grade(state, p, answer){
  const correct=p.c===answer;
  const rings=Math.max(0,state.rings+(correct?p.c:-1));
  let streak=correct?state.streak+1:0,limit=state.limit;
  if(!correct)limit=Math.max(5,limit-1);
  else if(streak>=3){limit=Math.min(10,limit+1);streak=0}
  return {correct,state:{...state,rings,streak,limit,question:state.question+1,score:state.score+Number(correct)}};
}

// Grow quickly at first, then taper off so the runner always fits the arch.
export const runnerScale = rings => .8 + .6 * rings / (rings + 10);
