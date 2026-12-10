'use strict';
// Old saves use a packed array. Assign free slots without changing any UID.
function storageSlots(pc) {
 const slots=Array(420).fill(null),pending=[];
 for(const mon of pc||[]){const slot=mon.电脑位置;if(Number.isInteger(slot)&&slot>=0&&slot<420&&!slots[slot])slots[slot]=mon;else pending.push(mon);}
 let cursor=0;for(const mon of pending){while(slots[cursor])cursor++;if(cursor>=420)throw Error('电脑最多存放420只伙伴。');slots[cursor]=mon;}
 return slots;
}
function persistSlots(slots){return slots.flatMap((mon,slot)=>{if(!mon)return [];mon.电脑位置=slot;return [mon];});}
module.exports={storageSlots,persistSlots};
