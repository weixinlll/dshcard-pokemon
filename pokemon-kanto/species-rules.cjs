'use strict';
// National catalogue membership does not grant a wild encounter or story reward.
const MAX_NATIONAL_DEX=386;
const TRAINER_GUEST_SPECIES=require('./gen3-guest-species.cjs').ids;
function isSupportedSpecies(id){
 return Number.isInteger(id)&&(id>=1&&id<=MAX_NATIONAL_DEX||TRAINER_GUEST_SPECIES.includes(id));
}
const LEGENDARY_SPECIES=Object.freeze([144,145,146,150,151,243,244,245,249,250,251,377,378,379,380,381,382,383,384,385,386]);
const legends=new Set(LEGENDARY_SPECIES);
function isLegendary(id){return legends.has(Number(id));}
function hasNationalDex(world){
 const claimed=world?.剧情?.场地服务?.claimed;
 const keys=new Set((world?.背包?.关键物品||[]).map(item=>typeof item==='string'?item:item?.id));
 return Boolean(claimed?.['sevii-national']||keys.has('rainbowpass')||keys.has('ruby'));
}
module.exports={MAX_NATIONAL_DEX,TRAINER_GUEST_SPECIES,isSupportedSpecies,LEGENDARY_SPECIES,isLegendary,hasNationalDex};
