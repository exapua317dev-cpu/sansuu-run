(() => {
 const version=new URL(document.currentScript.src).searchParams.get('v');
 const refresh=document.getElementById('refresh');
 const retry=document.getElementById('updateReady');
 let checking=false;
 function reload(){
   location.replace('./index.html?refresh='+Date.now());
 }
 refresh.onclick=retry.onclick=reload;
 async function check(){
   if(checking || document.hidden)return;
   checking=true;
   try{
     const response=await fetch('./index.html?check='+Date.now(),{cache:'no-store'});
     if(!response.ok)return;
     const latest=(await response.text()).match(/update\.js\?v=([a-f0-9]{10})"/)?.[1];
     if(!latest || latest===version)return;
     // Never interrupt a run or clear the final review.
     if(document.body.dataset.mode==='start' && !refreshed){
       reload();
     }else{
       refresh.textContent='最新版に更新';
       retry.hidden=false;
     }
   }catch{
     // A connection failure must not prevent play.
   }finally{checking=false;refreshed=false}
 }
 let refreshed=location.search.includes('refresh=');
 if(refreshed)history.replaceState(null,'',location.pathname);
 window.addEventListener('pageshow',check);
 document.addEventListener('visibilitychange',check);
})();
