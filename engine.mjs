export function course(limit){
 const count={5:3,10:5,20:7,99:10}[limit];
 if(!count)throw new RangeError('Unknown difficulty');
 const positions=Array.from({length:count},(_,i)=>39+46*i);
 return {runMultiplier:{5:1,10:1.15,20:1.3,99:1.5}[limit],positions,end:positions[count-1]+38};
}
export const clean = (limit=5) => ({limit, question:0, score:0, rings:0});
export function problem(limit, random=Math.random, prev='') {
  const top=limit===99?99:Math.max(5,Math.min(20,limit));
  const min=top===99?30:top===20?11:top===10?6:2;
  const choices=[];
  const start=top===99?11:1;
  const max=top===99?88:10;
  for(let a=start;a<=max;a++)for(let b=start;b<=Math.min(max,top-a);b++){
    if(top===99 && a%10+b%10<10)continue;
    if(a+b>=min && a+'+'+b!==prev)choices.push([a,b]);
  }
  const [a,b]=choices[Math.floor(random()*choices.length)];
  const c=a+b, wrong=[];
  for(let k=0;k<2;k++){
    const candidates=top===99?(k===0?[c-10,c+10]:[c-1,c+1,c-2,c+2]):[c-1,c+1,c-2,c+2];
    const pool=candidates.filter(n=>n>=(min===2?1:min)&&n<=top&& !wrong.includes(n));
    wrong.push(pool[Math.floor(random()*pool.length)]);
  }
  const numbers=[c,...wrong];
  for(let i=2;i>0;i--){const j=Math.floor(random()*(i+1));[numbers[i],numbers[j]]=[numbers[j],numbers[i]]}
  return {a,b,c,numbers,key:a+'+'+b};
}
export function grade(state, p, answer){
  const correct=p.c===answer;
  const rings=Math.max(0,state.rings+(correct?p.c:-1));
  return {correct,state:{...state,rings,question:state.question+1,score:state.score+Number(correct)}};
}

export const armorTier = diamonds => Math.min(6,Math.floor(Math.max(0,diamonds)/10));

// Up to ten volleys. Stagger arrivals within a volley so HP counts down.
export function ringVolley(rings,target=Infinity){
 const total=Math.min(target,Math.max(1,rings));
 const size=Math.min(total,Math.ceil(rings/10)||1);
 const flight=.66;
 const shots=Array.from({length:total},(_,i)=>{
   const slot=i%size;
   const width=Math.min(size,total-i+slot);
   const launch=.55+Math.floor(i/size)*.39;
   // Separate the final hits so even a large volley shows the last HP.
   const hit=launch+flight+.28*slot/width+.12*Math.max(0,i-total+4);
   return {launch,hit,offset:(slot-(width-1)/2)*Math.min(.86,5/width)};
 });
 return {total,size,shots,finish:shots[total-1].hit};
}

// Count parallel rings as alternatives, then add the actual answers for this run.
export function bossTarget(limit,rows,questions){
 const maximum=rows+questions.reduce((sum,q)=>sum+q.c,0);
 const percent={5:55,10:60,20:65,99:75}[limit];
 return Math.ceil(maximum*percent/100);
}
export const remainingHp=(target,hits)=>Math.max(0,target-hits);
