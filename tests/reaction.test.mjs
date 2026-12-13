import assert from 'node:assert/strict';
import {reaction} from '../dist/cast.mjs';
for(const [rings,beats] of [[1,1],[14,1],[15,2],[29,2],[30,3],[80,3]]){
 const mid=reaction(rings,(.65+.45*beats)/2);
 assert.equal(mid.beats,beats);
 assert.equal(mid.turn,beats===3?Math.PI:0);
 assert.equal(reaction(rings,3).done,true);
 const still=reaction(rings,.32,true);
 assert.equal(Math.abs(still.hop)+Math.abs(still.sway)+Math.abs(still.turn),0);
}
