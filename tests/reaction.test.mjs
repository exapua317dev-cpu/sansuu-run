import assert from 'node:assert/strict';
import {reaction} from '../dist/cast.mjs';
for(const [rings,beats] of [[0,1],[1,1],[14,1],[15,2],[29,2],[30,3],[80,3]]){
 const mid=reaction(rings,(.65+.45*beats)/2);
 assert.equal(mid.beats,beats);
 assert.equal(mid.turn,beats===3?Math.PI:0);
 const landed=reaction(rings,.65+.45*beats+.6);
 assert.equal(landed.fall,1);
 assert.equal(landed.done,false);
 assert.equal(reaction(rings,4).done,true);
 assert.equal(reaction(rings,1,true).fall,1);
 const still=reaction(rings,.32,true);
 assert.equal(Math.abs(still.hop)+Math.abs(still.sway)+Math.abs(still.turn),0);
}
