'use strict';

const {catalog}=require('./engine.cjs');
const {items:sourceItems}=require('./public/data/frlg-stage-item-catalog.json');
const {items:audit}=require('./public/data/gen3-item-audit.json');
const baseItems=new Map(catalog.items.map(item=>[item.id,item]));
const battleItemIds=catalog.items.filter(item=>item.battle).map(item=>item.id);
const itemNames=new Map(sourceItems.flatMap(item=>[[item.id,item.name],[item.gameplayItemId,item.name]]).filter(([id])=>id));
const itemAudit=new Map(audit.map(item=>[item.id,item]));
const extraHeld=new Set(['cleansetag','everstone','stardust','redscarf','bluescarf','pinkscarf','greenscarf','yellowscarf']);
const extraItems=[];
for(const row of audit){
  if(baseItems.has(row.id)||row.sourcePocket==='POCKET_KEY_ITEMS'||row.sourcePocket==='POCKET_TM_CASE')continue;
  const held=row.id.endsWith('mail')||extraHeld.has(row.id);
  extraItems.push({id:row.id,name:itemNames.get(row.id)||row.id,category:held?'held':'field',
    price:row.sourcePrice||0,description:row.note||'第三世代道具。'});
}
const itemCatalog=[...catalog.items,...extraItems];
const machines=require('./public/data/tmhm.json').filter(item=>item.id!=='hm08');
const tmhmCatalog=machines.map(item=>{
  const moveNameZh=catalog.moves[item.move]?.name||item.moveName;
  return {...item,moveNameZh,nameZh:`${item.kind==='hm'?'HM':'TM'}${String(item.number).padStart(2,'0')} ${moveNameZh}`};
});
const itemsById=new Map(itemCatalog.map(item=>[item.id,item]));
for(const machine of tmhmCatalog)itemsById.set(machine.id,{...machine,category:'machine'});
const battleMachines=tmhmCatalog.filter(item=>item.kind==='hm');
// The battle client already hydrated the static dex. HM checks use only the move id.
const compactBattleItems={
  extraItems:extraItems.map(({id,name})=>({id,name})),
  tmhm:battleMachines.map(({id,move,kind,nameZh})=>({id,move,kind,nameZh}))
};
const battleItems={items:itemCatalog,tmhm:battleMachines};
module.exports={baseItems,battleItemIds,itemNames,itemAudit,itemCatalog,machines,tmhmCatalog,itemsById,battleItems,compactBattleItems};
