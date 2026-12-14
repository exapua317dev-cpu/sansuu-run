export function course(limit){
 const count={5:3,10:5,20:7,29:10,99:10}[limit];
 if(!count)throw new RangeError('Unknown difficulty');
 const positions=Array.from({length:count},(_,i)=>39+46*i);
 return {runMultiplier:{5:1,10:1.15,20:1.3,29:1.4,99:1.5}[limit],positions,end:positions[count-1]+38};
}
export const clean = (limit=5) => ({limit, question:0, score:0, rings:0});
export function problem(limit, random=Math.random, prev='') {
  const multiply=limit===29||limit===99;
  let a,b,c,pool;
  if(multiply){
    a=11+Math.floor(random()*89);
    const [min,max]=limit===29?[2,9]:[11,99];
    b=min+Math.floor(random()*(max-min+1));
    if(a+'×'+b===prev)b=b===max?min:b+1;
    c=a*b;
    // Nearby choices share the units digit so it cannot give away the answer.
    pool=[-100,-20,-10,10,20,100].map(d=>c+d).filter(n=>n>=11*min&&n<=99*max);
  }else{
    const min=limit===20?11:limit===10?6:2;
    const choices=[];
    for(let x=1;x<=10;x++)for(let y=1;y<=10;y++){
      if(x+y>=min&&x+y<=limit&&x+'+'+y!==prev)choices.push([x,y]);
    }
    [a,b]=choices[Math.floor(random()*choices.length)];
    c=a+b;
    pool=[c-1,c+1,c-2,c+2].filter(n=>n>=(min===2?1:min)&&n<=limit);
  }
  const wrong=[];
  for(let k=0;k<2;k++)wrong.push(...pool.splice(Math.floor(random()*pool.length),1));
  const numbers=[c,...wrong];
  for(let i=2;i>0;i--){const j=Math.floor(random()*(i+1));[numbers[i],numbers[j]]=[numbers[j],numbers[i]]}
  return {a,b,c,numbers,key:a+(multiply?'×':'+')+b};
}
const reward=(limit,q)=>limit===29||limit===99?60:q.c;
export function grade(state, p, answer){
  const correct=p.c===answer;
  const rings=Math.max(0,state.rings+(correct?reward(state.limit,p):-1));
  return {correct,state:{...state,rings,question:state.question+1,score:state.score+Number(correct)}};
}

export const armorTier = diamonds => Math.min(6,Math.floor(Math.max(0,diamonds)/10));

// Split damage across a bounded number of impacts, including the remainder.
export function ringVolley(rings,target=Infinity){
 const total=Math.min(target,Math.max(1,rings));
 const power=rings>=100?4:rings>=60?3:rings>=15?2:1;
 const count=Math.min(power+1,total);
 const shots=Array.from({length:count},(_,i)=>{
   const damage=Math.floor((i+1)*total/count)-Math.floor(i*total/count);
   const launch=.45+i*.91;
   return {launch,hit:launch+.53,damage};
 });
 return {total,power,shots,finish:shots.at(-1).hit};
}

// Count parallel rings as alternatives, then add the possible rewards for this run.
export function bossTarget(limit,rows,questions){
 const maximum=rows+questions.reduce((sum,q)=>sum+reward(limit,q),0);
 const percent={5:55,10:60,20:65,29:70,99:75}[limit];
 return Math.ceil(maximum*percent/100);
}
export const remainingHp=(target,hits)=>Math.max(0,target-hits);
