'use strict';
// Old saves use a packed array. Assign free slots without changing any UID.
function storageSlots(pc) {
 const slots=Array(420).fill(null),pending=[];
 for(const mon of pc||[]){const slot=mon.电脑位置;if(Number.isInteger(slot)&&slot>=0&&slot<420&&!slots[slot])slots[slot]=mon;else pending.push(mon);}
 let cursor=0;for(const mon of pending){while(slots[cursor])cursor++;if(cursor>=420)throw Error('电脑最多存放420只伙伴。');slots[cursor]=mon;}
 return slots;
}
function persistSlots(slots){return slots.flatMap((mon,slot)=>{if(!mon)return [];mon.电脑位置=slot;return [mon];});}
// Only the party and captures awaiting a name appear on stage or in battle.
// Keep this projection separate from the authoritative save and box management.
function compactStorage(state){
 const world=state.world;
 if(!world?.电脑?.length)return state;
 const waiting=structuredClone(world.电脑.filter(mon=>mon.待命名));
 const projected={...world,电脑:waiting};
 const bonds=world.羁绊?.伙伴;
 if(bonds){
  const members=[...world.队伍,...waiting].filter(mon=>Object.hasOwn(bonds,mon.uid));
  projected.羁绊={...world.羁绊,伙伴:Object.fromEntries(members.map(mon=>[mon.uid,bonds[mon.uid]]))};
 }
 return {...state,world:projected,storedCount:world.电脑.length};
}
module.exports={storageSlots,persistSlots,compactStorage};
