'use strict';
const {catalog, speciesById}=require('./engine.cjs');
const {baseItems:items}=require('./item-catalog.cjs');
const moveName=id=>catalog.moves[id]?.name||id;

// A saved draft refers to positions. Keep both orders stable across versions.
const classic=[
  [134,'leftovers',['surf','icebeam','toxic','protect']],
  [135,'magnet',['thunderbolt','bite','thunderwave','substitute']],
  [59,'charcoal',['flamethrower','extremespeed','bite','sunnyday']],
  [3,'miracleseed',['razorleaf','sleeppowder','leechseed','protect']],
  [123,'sharpbeak',['wingattack','slash','swordsdance','quickattack']],
  [28,'softsand',['earthquake','rockslide','swordsdance','aerialace']]
];
const expanded=[
  [6,'charcoal'], [3,'miracleseed'], [65,'twistedspoon'], [149,'dragonfang'],
  ...classic.filter(([id])=>id!==3),
  [131,'nevermeltice',['surf','icebeam','bodyslam','confuseray']],
  [143,'leftovers'], [94,'spelltag']
];
function candidate([speciesId,heldItem,moves]){
  const species=speciesById.get(speciesId);
  return {speciesId,heldItem,name:species.name,moves:moves||species.defaultMoves,itemName:items.get(heldItem).name};
}
const standard=classic.map(candidate);
const pool=expanded.map(candidate);

function candidates(team=standard){
  return team.map((row,index)=>({...row,index,moves:row.moves.map(id=>({id,name:moveName(id)}))}));
}
function options(record,team,add,finished){
  const {selection}=record;
  for(const [index,mon] of team.entries()){
    const position=selection.indexOf(index);
    const label=position<0?'选择'+mon.name:`撤回${mon.name}（第${position+1}位）`;
    add('pick-'+index,label,`Lv.50 · ${mon.itemName} · ${mon.moves.map(moveName).join(' / ')}`,
      finished&&(position>=0||selection.length<3),finished?'已选满三位，可撤回后再选。':'请先结束当前遭遇。',
      {speciesId:mon.speciesId,name:mon.name,selected:position>=0});
  }
  const button=record.variant==='rogue'?'登上星落山径':'确认租借队，开始三连战';
  add('confirm-rental',button,selection.map(index=>team[index].name).join(' → '),
    finished&&selection.length===3,finished?'请先选满三位租借伙伴。':'请先结束当前遭遇。');
}
function make(record,index,team=standard){
  const {speciesId,moves,heldItem}=team[index];
  return require('./mvu.cjs').makeMon(speciesId,50,`rental-${record.attempt}-${index}`,{moves,heldItem,starter:true});
}
function validate(record,team){
  const {selection,rentalTeam,draftRevision,phase,attempt}=record;
  if(record.ruleId!==undefined||!Number.isSafeInteger(draftRevision)||draftRevision<0||
     !Array.isArray(selection)||selection.length>3||new Set(selection).size!==selection.length||
     selection.some(index=>!Number.isInteger(index)||!team[index])||!Array.isArray(rentalTeam))
    throw Error('租借选队记录无效。');
  if(!rentalTeam.length&&(phase==='draft'||phase==='withdrawn'))return;
  if(phase==='draft'||selection.length!==3||rentalTeam.length!==3||rentalTeam.some((mon,i)=>
    mon.uid!==`rental-${attempt}-${selection[i]}`||mon.图鉴编号!==team[selection[i]].speciesId||mon.等级!==50))
    throw Error('租借队伍记录无效。');
}
function describe(mon){
  return {uid:mon.uid,speciesId:mon.图鉴编号,name:mon.昵称,level:mon.等级,hp:mon.当前HP,maxHp:mon.能力值.hp,
    heldItem:mon.携带道具||'',itemName:items.get(mon.携带道具)?.name||'无携带物',status:mon.状态||'',
    moves:mon.招式.map(move=>({...move,name:moveName(move.id)}))};
}
module.exports={standard,pool,candidates,options,make,validate,describe};
