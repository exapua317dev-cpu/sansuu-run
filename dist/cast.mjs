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
export const bosses=[
 {name:'かみなりクラゲ',motion:'float',blocks:[
  [0x684bab,0,.3,0,3,1.65,1.65],[0x9470e7,0,1.25,0,2,.52,1.2],
  [gold,0,1.74,0,.43,.57,.6],...mirror([[0x9a71ee,1.6,0,0,.62,.76,1],
  [0x7045bc,1,-1,0,.38,1.3,.53],[gold,1.18,-1.7,0,.63,.35,.5],[0xd282ff,.36,-.95,0,.37,.94,.6]])]},
 {name:'つきのフクロウ',motion:'glide',blocks:[
  [0x283667,0,0,0,2.5,2.9,1.6],[0x7376bf,0,-.89,.8,1.4,.88,.25],
  ...mirror([[0x424982,1,1.54,0,.54,.69,.8],[0x515491,1.55,-.3,0,.64,1.82,1],
  [gold,.54,.36,.85,.94,.99,.2]]),[gold,0,-.33,.98,.34,.42,.32]]},
 {name:'ひのこドラゴン',motion:'soar',blocks:[
  [0xe64737,0,.14,0,2.34,2.23,1.65],[0xff833d,0,-.52,1,1.66,.78,.79],
  ...mirror([[gold,.8,1.47,0,.43,.94,.61],[0xc13b44,1.5,.09,-.22,.87,1.22,.38],
  [0xff8135,2,.6,-.22,.49,1.52,.41],[cream,.55,-1,1.12,.24,.43,.33],[ink,.4,-.45,1.42,.18,.16,.09]])]},
 {name:'こはくゴーレム',motion:'bounce',blocks:[
  [0x326b72,0,-.75,0,2.4,1.74,1.48],[0x4a9895,0,.62,0,2,1.26,1.6],
  [gold,0,-.9,.8,.77,.77,.3],[cream,0,-.9,1,.38,.38,.13],
  ...mirror([[0x204b61,1.64,-.28,0,.87,1.73,1.1],[0x59ceb2,1.64,.63,0,1,.65,1.3],
  [gold,1.68,1.18,0,.34,.69,.6],[0x7ce4cc,.44,1.34,0,.48,.55,.7]])]}
];
for(const b of bosses)b.blocks.push(...mirror([[ink,.51,.37,1,.63,.65,.18],[cream,.51,.4,1.11,.29,.33,.09]]));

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
