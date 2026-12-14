// Each block is [color, x, y, z, width, height, depth]. Positive Z faces the camera.
const ink=0x233054, gold=0xffc441, cream=0xfff4d4;
export const runners=[
 {name:'めばえ',head:0x81de64,coat:0x078969,feet:0x15634f,extras:[
  [0x188656,0,1.91,0,.11,.34,.12],[0x21ae59,-.2,2,0,.38,.17,.29],
  [0xb0f637,.2,2.08,0,.39,.18,.3],[gold,0,1.1,0,.99,.16,.86]]},
 {name:'つぎはぎ',head:0xa991f1,coat:0x50399d,feet:0x352874,extras:[
  [0x62efe0,-.31,1.9,0,.23,.43,.36],[0x62efe0,.31,1.9,0,.23,.43,.36],
  [ink,0,1.55,.412,.7,.045,.04],...[-.2,0,.2].map(x=>[ink,x,1.55,.42,.05,.17,.04]),
  [0xf773a1,0,1.1,0,1,.16,.86]]},
 {name:'パンや',head:0xffb078,coat:0xef543c,feet:0x934633,extras:[
  [0x763b2f,0,1.51,.3,1,.57,.26],[cream,0,1.83,0,1.13,.31,.91],
  [cream,0,2,0,.64,.22,.71],[gold,0,1.73,0,1.15,.1,.93]]}
];
for(const r of runners){
 r.blocks=[
  ...[-1,1].map(s=>[r.feet,s*.21,.21,0,.33,.39,.44]),
  [r.coat,0,.74,0,.78,.76,.57],[r.head,0,1.46,0,1,.74,.8],
  ...[-1,1].flatMap(s=>[[r.coat,s*.49,.8,0,.2,.56,.38],[ink,s*.21,1.48,-.42,.11,.17,.06]]),
  ...r.extras,[ink,0,.75,.33,.5,.52,.14],[gold,0,.76,.42,.33,.32,.05],[ink,0,.76,.46,.15,.14,.04]
 ];
}
const mirror=parts=>[-1,1].flatMap(s=>parts.map(([c,x,...rest])=>[c,x*s,...rest]));
// Rim, enamel, highlight and central jewel, from leather to emerald.
export const armor=[
 ['かわ',0x573022,0xa05a33,0xe9ab65,0xffdf98],
 ['いし',0x403c50,0x797889,0xb2adac,0xd8d4c8],
 ['どう',0x793326,0xd76739,0xffad77,0x49d6ae],
 ['てつ',0x354562,0xb6cde1,0xf1fbff,0x4284e8],
 ['きん',0x954114,0xffaa12,0xffef86,0xd52b48],
 ['ダイヤ',0x164c85,0x00c7e7,0x8ffffb,0xf8ffff],
 ['エメラルド',0x074833,0x00b96c,0x86ffad,0xffed70]
].map((entry,tier)=>{

 const [name,rim,plate,light,jewel]=entry;
 const blocks=[
  [rim,0,.73,.08,.91,.83,.86],[plate,0,.76,.53,.79,.64,.09],
  [rim,0,.78,.6,.43,.46,.07],[light,0,.78,.65,.31,.34,.06],
  [jewel,0,.79,.7,.18,.21,.06],
  ...mirror([[rim,.56,.91,0,.42,.42,.69],[plate,.56,.99,0,.42,.29,.73],
   [light,.56,1.14,0,.39,.07,.68]])
 ];
 if(tier>=2)blocks.push([rim,0,1.56,0,1.1,.31,.92],[plate,0,1.63,0,1.13,.24,.96],
   [light,0,1.76,0,1.12,.06,.96],...mirror([[plate,.5,1.38,0,.13,.32,.9]]));
 if(tier>=3)blocks.push([rim,0,1.63,.51,.32,.33,.1],[jewel,0,1.64,.58,.19,.2,.08],
   ...mirror([[light,.47,1.84,.33,.16,.27,.19]]));
 if(tier>=4)blocks.push(...mirror([[rim,.8,1,.05,.15,.44,.36],[light,.87,1.25,.05,.16,.26,.32]]));
 if(tier===0)return {name,blocks:[
   [rim,0,.73,.07,.84,.75,.88],[plate,0,.74,.54,.73,.61,.08],
   [rim,0,.67,.6,.76,.13,.06],[light,0,.67,.65,.21,.19,.05],
   ...mirror([[plate,.47,.93,0,.2,.31,.54]])]};
 if(tier===6)blocks.push([gold,0,1.78,.51,1.14,.1,.09],
   [gold,0,1.95,.48,.21,.32,.14],[light,0,2.11,.48,.14,.14,.15],
   ...mirror([[gold,.38,1.91,.5,.16,.23,.13],[gold,.76,1.06,.39,.22,.17,.12],
    [plate,.95,1.4,.15,.18,.38,.18],[light,.95,1.61,.15,.14,.09,.14]]));
 return {name,blocks};
});

export const bosses=[
 {name:'かみなりクラゲ',motion:'float',blocks:[
  [0x684bab,0,.3,0,3,1.65,1.65],[0x9470e7,0,1.25,0,2,.52,1.2],
  [gold,0,1.74,0,.43,.57,.6],...mirror([[0x9a71ee,1.6,0,0,.62,.76,1],
  [0x7045bc,1,-1,0,.38,1.3,.53],[gold,1.18,-1.7,0,.63,.35,.5],[0xd282ff,.36,-.95,0,.37,.94,.6]])]},
 {name:'ほしよみの影',motion:'glide',blocks:[
  [0x38285c,0,.05,0,1.06,2.4,.92],[0x56358d,0,1.46,0,1.5,1.35,1.08],
  [ink,0,1.4,.58,1.24,.92,.16],[gold,0,1.45,.71,.58,.56,.13],
  [cream,0,1.47,.81,.26,.27,.1],[gold,0,.39,.55,.35,.35,.15],
  ...mirror([[0x9066ed,.72,.68,0,.52,.46,1.14],[0x342352,.99,-.21,0,.32,1.7,.45],
   [gold,.99,-1.02,0,.42,.16,.55],[0x8764d0,.99,-1.34,0,.43,.46,.52],
   [0x241a43,.32,-1.63,0,.33,1.24,.56],[0xca91ff,.71,1.99,0,.25,.68,.56],
   [0x8654ba,.48,-.93,.1,.4,.83,1],[gold,.52,-.12,.53,.12,.55,.12]])]},
 {name:'あかつきの竜',motion:'soar',blocks:[
  [0x25457e,0,-.64,0,1.56,1.76,1.4],[0xf39749,0,-.78,.78,.86,1.25,.29],
  [0x22679b,0,.52,.27,1.94,1.4,1.4],[0x459abe,0,.03,1.13,1.38,.62,.78],
  [0xf35038,0,1.39,.17,.36,.64,.68],
  ...mirror([[0x102e56,.51,.64,1,.52,.43,.21],[gold,.47,.62,1.13,.26,.26,.1],
   [ink,.38,.1,1.56,.17,.14,.1],[cream,.54,-.38,1.36,.17,.34,.22],
   [gold,.81,1.45,0,.33,.81,.54],[0xff7929,1.47,.15,-.38,1.08,1.65,.28],
   [0xf04d40,2.21,.72,-.38,.55,1.52,.28],[gold,2.63,1.36,-.38,.34,1.12,.31],
   [0x183665,1.25,.41,-.14,.44,1.65,.43],[0x183665,1.84,1.32,-.14,.98,.35,.43],
   [0x183665,2.44,1.68,-.14,.55,.34,.43],[0x24538b,.68,-1.57,.15,.59,.59,.82]])]},
 {name:'ようがん巨人',motion:'bounce',blocks:[
  [0x443b50,0,-.28,0,2.41,2.08,1.51],[0x68556a,0,1.22,0,1.93,1.21,1.45],
  [0x291f33,0,1.1,.78,1.64,.58,.18],[0xff5119,0,-.32,.83,1.1,1.12,.28],
  [gold,0,-.32,1,.73,.74,.18],[cream,0,-.32,1.11,.38,.39,.12],
  ...mirror([[gold,.4,1.11,.93,.46,.23,.15],[0x392c41,1.66,-.36,0,.91,1.87,1.23],
   [0x876273,1.64,.69,0,1.19,.76,1.48],[0xff6924,1.7,-.69,0,1,.24,1.35],
   [0x574558,1.74,-1.23,.11,1.12,.87,1.46],[0x332e42,.68,-1.68,0,.95,1.07,1.1],
   [0xff7c24,1.63,1.35,0,.49,.62,.56],[gold,1.63,1.79,0,.29,.34,.35],
   [0xba7c61,.7,1.94,0,.46,.36,.86]])]}
];
bosses[0].blocks.push(...mirror([[ink,.51,.37,1,.63,.65,.18],[cream,.51,.4,1.11,.29,.33,.09]]));
// One, two or three beats. Tip over after the last beat, then hold the landing.
export function reaction(rings, elapsed, reduced=false){
 const beats=rings>=30?3:rings>=15?2:1;
 const duration=reduced?.65:.65+.45*beats;
 const progress=Math.min(1,Math.max(0,elapsed/duration));
 const phase=progress*Math.PI*beats;
 const pulse=Math.abs(Math.sin(phase));
 const power=.45+.55*Math.min(1,rings/45);
 const hop=power*pulse;
 const sway=power*Math.sin(phase*2)*Math.sin(Math.PI*progress);
 const turn=beats===3?2*Math.PI*progress*progress*(3-2*progress):0;
 const fallTime=reduced?0:.56;
 const fall=reduced?Number(elapsed>=duration):Math.min(1,Math.max(0,(elapsed-duration)/fallTime));
 return {beats,fall,done:elapsed>=duration+fallTime+1.15,hop:reduced?0:hop,sway:reduced?0:sway,turn:reduced?0:turn};
}
