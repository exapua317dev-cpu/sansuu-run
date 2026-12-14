// Short original chimes. Pitch in Hz, spacing and decay in seconds.
const cues={
 equip:[[523,784,1047,1568],.075,.22,.08],
 start:[[392,523,784],.085,.19,.09],
 gem:[[1047,1568],.046,.11,.045],
 right:[[659,784,1047],.10,.26,.10],
 retry:[[494,392],.15,.28,.085],
 reset:[[330,220,147,98],.07,.21,.13],
 shuffle:[[164,98,65],.04,.22,.16],
 rattle:[[587,880,1175],.036,.15,.08],
 hover:[[523,392,311,196],.048,.22,.09],
 win:[[523,659,784,1047,1319],.105,.34,.1],
 finish:[[392,494,587],.14,.31,.085]
};
export function playCue(ctx,output,name){
 const [notes,step,duration,volume]=cues[name];
 const now=ctx.currentTime;
 notes.forEach((freq,i)=>{
   const at=now+i*step,osc=ctx.createOscillator(),gain=ctx.createGain();
   osc.type=name==='gem'?'sine':'triangle';
   osc.frequency.value=freq;
   gain.gain.setValueAtTime(0,at);
   gain.gain.linearRampToValueAtTime(volume,at+.008);
   gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
   osc.connect(gain).connect(output);
   osc.start(at);
   osc.stop(at+duration+.01);
 });
}
export function setupSound(button){
 let ctx,master,enabled=true,lastHit=-1;
 const Audio=window.AudioContext||window.webkitAudioContext;
 try{enabled=localStorage.getItem('sansuu.audio')!=='off'}catch{}
 const tracks=new Map();
 let mode='start',source,bus,current;
 function sync(){
   if(!master)return;
   const track=!enabled||document.hidden||['start','win','done'].includes(mode)?null:
     mode==='boss'?'battle':'run';
   if(track!==current){
     const now=ctx.currentTime;
     if(source){
       bus.gain.setTargetAtTime(0,now,.02);
       source.stop(now+.12);
       source=null;
     }
     current=track;
     if(track){
       if(!tracks.has(track))tracks.set(track,musicBuffer(ctx,track==='battle'));
       source=ctx.createBufferSource();
       source.buffer=tracks.get(track);
       source.loop=true;
       bus=ctx.createGain();
       bus.gain.value=0;
       source.connect(bus).connect(master);
       source.start();
     }
   }
   if(source)bus.gain.setTargetAtTime(['quiz','cross'].includes(mode)?.24:.63,ctx.currentTime,.06);
 }
 play.music=value=>{mode=value;sync()};
 document.addEventListener('visibilitychange',sync);
 function display(){
   button.textContent=enabled?'🔊':'🔇';
   button.setAttribute('aria-pressed',String(enabled));
 }
 function unlock(){
   if(!enabled||!Audio)return;
   try{
     if(!ctx){
       ctx=new Audio();
       master=ctx.createGain();
       master.connect(ctx.destination);
     }
     if(ctx.state!=='running')ctx.resume().catch(()=>{});
   }catch{button.hidden=true}
 }
 function play(name){
   if(!enabled||!master||document.hidden)return;
   if(name==='hit'){
     if(ctx.currentTime-lastHit<.12)return;
     lastHit=ctx.currentTime;
   }
   playCue(ctx,master,name);
 }
 button.hidden=!Audio;
 display();
 button.onclick=()=>{
   enabled=!enabled;
   display();
   try{localStorage.setItem('sansuu.audio',enabled?'on':'off')}catch{}
   unlock();
   if(master)master.gain.setTargetAtTime(enabled?1:0,ctx.currentTime,.006);
   sync();
   play('gem');
   button.blur();
 };
 // Resume interrupted audio on the next user gesture, including on iOS.
 document.addEventListener('click',unlock,true);
 document.addEventListener('touchend',unlock,{passive:true});
 return play;
}

// Four bars of melody, bass and offbeat harmony, rendered once per track.
export function musicBuffer(ctx,battle){
 const step=battle?.195:.26,rate=24000;
 const buffer=ctx.createBuffer(1,Math.round(32*step*rate),rate);
 const data=buffer.getChannelData(0);
 const tune=battle?
 [62,65,69,0,72,69,65,64,58,62,65,69,70,0,69,65,60,64,67,72,76,72,67,64,69,0,73,76,79,76,73,69]:
 [72,0,76,79,81,0,79,76,74,0,71,74,79,0,0,0,69,72,76,0,81,79,76,72,74,0,77,76,74,71,67,0];
 const roots=battle?[38,34,36,33]:[36,31,33,31];
 function note(i,midi,length,level){
   const offset=Math.round(i*step*rate),n=Math.floor(length*step*rate);
   const omega=2*Math.PI*440*2**((midi-69)/12)/rate;
   for(let k=0;k<n;k++){
     const phase=k*omega;
     data[offset+k]+=level*Math.min(1,k/120)*(1-k/n)**2*
       (Math.sin(phase)+.22*Math.sin(phase*3));
   }
 }
 tune.forEach((pitch,i)=>{
   const root=roots[i>>3];
   if(pitch)note(i,pitch,.96,.039);
   if(battle||i%2===0)note(i,root+(i%4===2?7:0),battle?.86:1.7,.057);
   if(i%2)note(i,root+19,.72,.021);
 });
 return buffer;
}
