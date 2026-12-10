'use strict';
const {createHash}=require('node:crypto');
const tables=require('./frlg-encounters.cjs');
const nationalEcology=require('./national-ecology.cjs');
const locations=require('./public/data/map.json');
const byNode=new Map(locations.map(node=>[node.id,node]));
const {isLegendary,hasNationalDex}=require('./species-rules.cjs');
const version=world=>world?.设置?.版本||'fusion';

function habitat(world,nodeId=world.地图.节点,method='auto'){
 const node=byNode.get(nodeId);if(!node)return null;
 const original=tables.pool(nodeId,{version:version(world),method});
 const actualMethod=original?.method||(method==='auto'?'land':method);
 const additions=hasNationalDex(world)?nationalEcology.entries(nodeId,actualMethod,world):[];
 if(original){
  const originalSlots=original.slots.filter(slot=>!isLegendary(slot.id));
  const slots=[...originalSlots,...additions];
  return {...original,method:actualMethod,slots,species:[...new Set(slots.map(slot=>slot.id??slot.speciesId))]};
 }
 if(additions.length){
  // A habitat without an original table still uses the normal local search
  // frequency for its method. Fishing is guaranteed to select a slot.
  const rate=actualMethod==='land'?21:actualMethod==='water'?2:null;
  return {sourceMap:null,method:actualMethod,rate,slots:additions,species:[...new Set(additions.map(slot=>slot.speciesId))]};
 }
 if(method!=='auto')return null;
 return {sourceMap:null,method:'auto',rate:null,species:(node.encounters||[]).filter(id=>!isLegendary(id)),slots:[]};
}

function rollCombined(table,{nodeId,versionName,method,speciesId,seed}){
 const slots=table.slots.filter(slot=>speciesId===undefined?(slot.id||slot.speciesId):((slot.id||slot.speciesId)===speciesId));
 if(!slots.length)throw new RangeError('指定宝可梦不在该版本与方法的遭遇池中。');
 const total=slots.reduce((sum,slot)=>sum+slot.weight,0);
 if(!Number.isSafeInteger(total)||total<=0)throw new Error('遭遇权重数据无效。');
 const bytes=createHash('sha256').update(`${nodeId}|${versionName}|${method}|${seed}|${speciesId??'any'}`).digest();
 const integer=bytes.readUInt32BE(0),point=(integer/0x100000000)*total;
 let cursor=point,chosen=slots[slots.length-1];
 for(const slot of slots){cursor-=slot.weight;if(cursor<0){chosen=slot;break;}}
 const species=chosen.id||chosen.speciesId;
 const span=chosen.maxLevel-chosen.minLevel+1;
 const level=chosen.minLevel+(bytes.readUInt32BE(4)%span);
 return {speciesId:species,level,...(chosen.routeId?{provenance:'original-addition',routeId:chosen.routeId}:{provenance:'pret-frlg-encounter'})};
}

function rollHabitat(world,nodeId,table,{speciesId,seed}){
 const versionName=version(world);
 if(table.slots.some(slot=>slot.routeId))return rollCombined(table,{nodeId,versionName,method:table.method,speciesId,seed});
 return table.sourceMap?tables.roll(nodeId,{version:versionName,method:table.method,speciesId,seed}):null;
}

function choose(world,turn,{speciesId,method='auto'}={}){
 const node=byNode.get(world.地图.节点);if(!node||!['route','cave','coast'].includes(node.kind))throw Error('只有野外路线和洞窟可以探索野生遭遇。');
 const table=habitat(world,node.id,method);if(!table?.species.length||speciesId&&!table.species.includes(speciesId))throw Error('这种宝可梦不在当前版本与探索方式的当地遭遇池中。');
 const seed=`${node.id}:${turn}`;
 const chosen=rollHabitat(world,node.id,table,{speciesId,seed});
 const bytes=createHash('sha256').update(seed).digest();
 const fallback={speciesId:speciesId||table.species[bytes[0]%table.species.length],level:Math.max(2,(node.level||3)+(bytes[1]%3)-1),provenance:'map-fallback'};
 return {...(chosen||fallback),method:table.method,version:version(world),sourceMap:table.sourceMap};
}
module.exports={version,habitat,choose,rollHabitat};
