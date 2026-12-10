'use strict';
const definitions=new Map([...require('./public/data/items.json'),...require('./public/data/field-items.json')].map(row=>[row.id,row]));
// Called only by authoritative completion paths, inside the world's saved transaction.
function grant(world,key,items={},gadgetIds=[]){
 const receipts=world.剧情.旅程奖励||{};
 if(receipts[key])return null;
 for(const [id,count]of Object.entries(items)){
  if(!definitions.has(id)||!Number.isSafeInteger(count)||count<1)throw Error('旅程奖励物品无效。');
  if((world.背包.物品[id]||0)+count>999)throw Error(definitions.get(id).name+'已满，请先整理背包后重试。');
 }
 for(const id of gadgetIds)if(!Object.hasOwn(require('./quest-gadgets.cjs').gadgets,id))throw Error('旅程设施奖励无效。');
 for(const [id,count]of Object.entries(items))world.背包.物品[id]=(world.背包.物品[id]||0)+count;
 for(const id of gadgetIds)require('./quest-gadgets.cjs').unlock(world,id);
 const receipt={key,items:{...items},gadgetIds:[...gadgetIds]};
 (world.剧情.旅程奖励||={})[key]=receipt;return receipt;
}
function rocket(world,eventId,turn){
 const bundles={
  'rocket-celadon-ledger':[{silverbottlecap:1},['fieldRadarPlus']],
  'rocket-silph-rescue':[{mintvoucher:1},[]],
  'rocket-transit-manifest':[{evtransfervoucher:1},[]],
  'rocket-power-plant-intercept':[{silverbottlecap:1},[]],
  'rocket-viridian-finale':[{silverbottlecap:1},[]],
 };
 const bundle=bundles[eventId];if(!bundle)return null;
 const receipt=grant(world,eventId+':first',...bundle);
 const state=world.剧情.关都事件||={版本:1,进度:{},标记:{},记录:[]};
 if(eventId==='rocket-celadon-ledger'){
  Object.assign(state.标记,{rocketHideoutCleared:true,silphScope:true});
  if(!world.背包.关键物品.some(x=>x.id==='silphscope'))world.背包.关键物品.push({id:'silphscope',名称:'检视镜',说明:'辨认宝可梦塔内的幽灵。',类型:'工具'});
 }
 if(eventId==='rocket-silph-rescue')Object.assign(state.标记,{silphCoSafe:true});
 const merged={'rocket-celadon-ledger':'celadon-rocket-hideout','rocket-silph-rescue':'saffron-silph-rescue','rocket-viridian-finale':'rocket-celadon-saffron-viridian'}[eventId];
 if(merged){
  const event=require('./public/data/kanto-story-events.json').find(row=>row.id===merged),stage=event.stages.at(-1),choice=stage.choices.find(row=>row.success&&!row.nextStage);
  state.进度[merged]={阶段:stage.id,完成:true,结果:choice.id,完成故事轮次:turn,rewardClaimed:true,mergedInto:eventId,newlyGranted:{gadgetIds:[],items:{}}};
  Object.assign(state.标记,choice.flags||{});
 }
 return receipt;
}
function battle(world,encounter){
 const awarded=[];
 const add=(key,items)=>{const receipt=grant(world,key,items);if(receipt)awarded.push(receipt);};
 if(world.战斗.结果!=='win')return awarded;
 if(encounter.联盟===4&&!encounter.hellRematchKey)add('league-champion:first',{goldbottlecap:1});
 const hell=world.外观?.已拥有||[];
 const gym=['brock','misty','lt_surge','erika','koga','sabrina','blaine','giovanni'].filter(id=>hell.includes('hell-'+id.replaceAll('_','-'))).length;
 if(gym>=2)add('hell-gym:2',{trainingvoucher20:2});
 if(gym>=4)add('hell-gym:4',{mintvoucher:1});
 if(gym>=8)add('hell-gym:8',{silverbottlecap:1});
 if(['lorelei','bruno','agatha','lance','champion'].every(id=>hell.includes('hell-'+id)))add('hell-finale:all',{goldbottlecap:1});
 if(['apollo','athena','lambda','lance-rocket','rocket-viridian'].every(id=>hell.includes('hell-'+id)))add('hell-rocket:all',{mintvoucher:1});
 // Road battles and their companion scenes share the rare teaching reward.
 // Rematches keep their ordinary prize money, never another first-clear award.
 if(encounter.specialId&&!encounter.hellRematchKey){
  const road={
   'rival-route22':{trainingvoucher10:1},'rocket-bridge':{nugget:1},
   'silph-showdown':{trainingvoucher20:1},'rocket-moon':{mintvoucher:1},
   'ash-cerulean':{trainingvoucher20:1},'ash-cinnabar':{mintvoucher:1},
   'brock-tunnel':{trainingvoucher20:1},'misty-cape':{mintvoucher:1},
   'erika-road':{mintvoucher:1},'sabrina-focus':{trainingvoucher20:1}
  }[encounter.specialId];
  const key={'rocket-moon':'mtmoon-fossil:first','misty-cape':'teaching-misty:first','erika-road':'teaching-erika:first'}[encounter.specialId]||encounter.specialId+':first';
  if(road)add(key,road);
  if(encounter.specialId==='sabrina-focus')add('teaching-sabrina:first',{mintvoucher:1});
 }
 const field=encounter.fieldEvent;
 if(field==='orange:harbor')add('orange:harbor:first',{trainingvoucher20:1});
 if(field==='orange:reef')add('orange:reef:first',{mintvoucher:1});
 if(field==='orange:nessa-pairs')add('orange:nessa-pairs:first',{silverbottlecap:1});
 return awarded;
}
function questItems(world,quest){
 const items={...(quest.reward.items||{})},milestone=quest.reward.milestone;
 if(milestone&&!world.剧情?.旅程奖励?.[milestone.key])for(const [id,count]of Object.entries(milestone.items))items[id]=(items[id]||0)+count;
 return items;
}
module.exports={grant,rocket,battle,questItems};
