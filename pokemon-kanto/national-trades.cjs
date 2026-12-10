'use strict';

// Authored visitor exchanges, separate from the canonical FRLG NPC trade table.
// Read paths do not initialize records; confirmation replaces one selected slot
// on a clone, so a full party/PC does not require a temporary extra slot.
const {randomUUID}=require('node:crypto');
const {hasNationalDex}=require('./species-rules.cjs');
const {catalog}=require('./engine.cjs');
const data=require('./public/data/national-trades.json');
const ACTION='national-trade',trades=data.trades;
const species=new Map(catalog.species.map(row=>[row.id,row]));
const state=world=>world.剧情?.全国交换||{version:1,revision:0,completed:{}};
const egg=mon=>mon?.isEgg||mon?.是蛋||mon?.蛋===true;
const ready=mon=>!egg(mon)&&Number(mon?.当前HP)>0;
function validate(world){
 const record=world.剧情?.全国交换;if(record===undefined)return true;
 if(!record||record.version!==1||!Number.isSafeInteger(record.revision)||record.revision<0||
  !record.completed||typeof record.completed!=='object'||Array.isArray(record.completed))throw Error('全国访客交换记录无效。');
 for(const [id,receipt]of Object.entries(record.completed)){
  const trade=trades.find(row=>row.id===id);
  if(!trade||!receipt||receipt.tradeId!==id||receipt.requested!==trade.requested||receipt.species!==trade.species||
   typeof receipt.fromUid!=='string'||!receipt.fromUid||typeof receipt.toUid!=='string'||!receipt.toUid||receipt.fromUid===receipt.toUid||
   !Number.isSafeInteger(receipt.turn)||receipt.turn<0||!['party','box'].includes(receipt.storage))throw Error('全国访客交换回执无效。');
 }
 return true;
}
function reasonFor(world,trade,entry){
 if(!hasNationalDex(world))return '请先升级全国图鉴。';
 if(world.地图?.节点!==trade.location)return '请到'+trade.place+'拜访这位访客。';
 if(world.剧情?.初始御三家已选!==true)return '请先选择最初的伙伴。';
 if(world.战斗?.状态!=='finished')return '请先处理当前遭遇，再来交换。';
 if(state(world).completed[trade.id])return '这位访客已经完成过交换。';
 if(!Array.isArray(world.队伍)||world.队伍.length<1||world.队伍.length>6||!Array.isArray(world.电脑)||world.电脑.length>420)return '请先核对同行队伍和电脑容量。';
 if(!entry)return '请明确选择队伍或电脑中的一只'+species.get(trade.requested).name+'。';
 const mon=entry.mon;
 if(mon.图鉴编号!==trade.requested||egg(mon))return '这次只接受'+species.get(trade.requested).name+'，宝可梦蛋不能交换。';
 if(mon.携带道具||mon.持有邮件)return '请先取下并收好携带道具或邮件。';
 if(mon.待进化?.length||mon.待学招式?.length||mon.待蜕壳)return '请先处理这位伙伴待确认的成长事项。';
 if(entry.storage==='party'&&ready(mon)&&(world.队伍||[]).filter(ready).length<=1)return '不能交出队伍最后一只可战斗的伙伴。';
 return '';
}
function entries(world){
 return ['party','box'].flatMap(storage=>(storage==='party'?world.队伍||[]:world.电脑||[]).map((mon,index)=>({storage,index,mon})));
}
function view(world){
 validate(world);const saved=state(world),unlocked=hasNationalDex(world);
 const local=unlocked?trades.filter(row=>row.location===world.地图?.节点):[];
 const rows=local.map(trade=>{
  const requestedName=species.get(trade.requested).name,speciesName=species.get(trade.species).name;
  const candidates=entries(world).filter(entry=>entry.mon.图鉴编号===trade.requested&&!egg(entry.mon)).map(entry=>{
   const {mon,storage}=entry,reason=reasonFor(world,trade,entry);
   return {uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,level:mon.等级,shiny:mon.闪光===true,storage,enabled:!reason,reason,
    action:{id:ACTION,label:`${trade.speaker}：交${mon.昵称}${mon.闪光===true?'（闪光）':''}（${requestedName}·Lv.${mon.等级}·${storage==='party'?'同行':'电脑'}）换${speciesName}`,
     enabled:!reason,reason,description:trade.text,payload:{tradeId:trade.id,uid:mon.uid,revision:saved.revision}}};
  });
  const reason=reasonFor(world,trade,null);
  return {...trade,requestedName,speciesName,used:Boolean(saved.completed[trade.id]),receipt:saved.completed[trade.id]?structuredClone(saved.completed[trade.id]):null,
   label:`${trade.speaker}：${requestedName}换${speciesName}`,candidates,
   actions:candidates.length?candidates.map(row=>row.action):[{id:ACTION,label:`${trade.speaker}：${requestedName}换${speciesName}`,enabled:false,reason,description:trade.text,payload:{tradeId:trade.id,revision:saved.revision}}]};
 });
 return {id:'national-visitor-trades',title:'城都访客的托付',source:data.source,description:data.description,unlocked,available:local.length>0,revision:saved.revision,trades:rows,actions:rows.flatMap(row=>row.actions)};
}
function options(world){return view(world).actions;}
function apply(world,action,payload={},context={}){
 if(action!==ACTION)throw Error('未知的全国访客交换操作。');
 validate(world);const trade=trades.find(row=>row.id===payload.tradeId);
 if(!trade)throw Error('找不到这位交换访客。');
 const matching=entries(world).filter(entry=>typeof payload.uid==='string'&&entry.mon.uid===payload.uid);
 const entry=matching.length===1?matching[0]:null,reason=reasonFor(world,trade,entry);if(reason)throw Error(reason);
 if(payload.revision!==state(world).revision)throw Error('访客交换记录已更新，请重新选择具体伙伴。');
 const turn=context.storyTurn??world.地图?.轮次??0;if(!Number.isSafeInteger(turn)||turn<0)throw Error('交换轮次无效。');
 const next=structuredClone(world),api=require('./mvu.cjs');
 const received=api.makeMon(trade.species,trade.level,`national-trade:${trade.id}:${randomUUID()}`);
 Object.assign(received,{原训练家:trade.ot,原训练家编号:trade.otId,原训练家性别:trade.otGender,
  交换来源:data.source,收服来源:'trade',收服图鉴编号:trade.species,
  访客交换:{tradeId:trade.id,location:trade.location,turn,visitor:trade.speaker}});
 const target=entry.storage==='party'?next.队伍:next.电脑;target[entry.index]=received;
 const receipt={tradeId:trade.id,requested:trade.requested,species:trade.species,fromUid:entry.mon.uid,toUid:received.uid,
  fromName:entry.mon.昵称,fromShiny:entry.mon.闪光===true,storage:entry.storage,turn,originalTrainer:trade.ot,text:trade.receivedText};
 next.剧情 ||= {};next.剧情.全国交换 ||= {version:1,revision:0,completed:{}};
 next.剧情.全国交换.completed[trade.id]=receipt;next.剧情.全国交换.revision++;
 api.updateDexStats(next,{seen:[trade.species],caught:[trade.species]});
 validate(next);return next;
}
module.exports={ACTION,trades,view,options,apply,validate};
