// Only public project settings belong in this file.
const url='https://kkbfxkvwmzcorgcjojoc.supabase.co';
const key='sb_publishable_yiE-d3nTmOENQCmtn-XMcA_FKG9PRwE';
export const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)&&key.startsWith('sb_publishable_');

async function rpc(fn,body){
 if(!configured)throw new Error('Not configured');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
   const response=await fetch(url+'/rest/v1/rpc/'+fn,{
     method:'POST',headers:{apikey:key,'Content-Type':'application/json'},
     body:JSON.stringify(body),signal:controller.signal
   });
   if(!response.ok)throw new Error('Ranking unavailable');
   if(fn.startsWith('sansuu_top'))return await response.json();
 }finally{clearTimeout(timer)}
}
export async function top(level){
 const rows=await rpc(level===29?'sansuu_top29':'sansuu_top',{p_level:level});
 return rows.slice(0,10).map(row=>({...row,date:row.played}));
}
export function submit(entry){
 return rpc('sansuu_submit',entry);
}
