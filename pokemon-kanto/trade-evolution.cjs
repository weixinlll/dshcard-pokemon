'use strict';

// An authored single-player convenience, not an original FRLG NPC trade or a
// network transport. Bill returns the same individual. The canonical FRLG table
// decides the target; the existing pending-evolution transaction decides when
// to evolve and consume a required held item.
const growth=require('./growth-mechanics.cjs');
const {catalog}=require('./engine.cjs');
const {hasNationalDex}=require('./species-rules.cjs');
const species=new Map(catalog.species.map(row=>[row.id,row]));
const items=new Map([...require('./public/data/items.json'),...require('./public/data/field-items.json')].map(row=>[row.id,row]));
const LOCATION='route25',ACTION='classic-link-return';
const branches=id=>growth.evolutions(id).filter(row=>row.method==='EVO_TRADE'||row.method==='EVO_TRADE_ITEM');
function pendingBranch(mon,decision){
 const receipt=mon.连线回送;
 if(!decision||decision.kind!=='trade'||!receipt||receipt.version!==1||receipt.uid!==mon.uid||receipt.id!==decision.id||
  receipt.status!=='returned'||receipt.from!==mon.图鉴编号||receipt.from!==decision.from||receipt.to!==decision.to||
  !Number.isSafeInteger(receipt.turn)||receipt.turn<1||!Number.isInteger(decision.level)||decision.level<1||decision.level>mon.等级)throw Error('连线回送记录与待进化事项不符。');
 const branch=branches(receipt.from).find(row=>row.target===receipt.to&&row.method===receipt.method&&
  (row.method==='EVO_TRADE_ITEM'?row.param===receipt.item:receipt.item===''));
 if(!branch)throw Error('连线回送不符合火红叶绿的交换进化条件。');
 return branch;
}
function reasonFor(world,mon){
 if(world.地图?.节点!==LOCATION)return '请到25号道路拜访正辉。';
 if(world.剧情?.初始御三家已选!==true)return '请先选择最初的伙伴。';
 if(world.战斗?.状态!=='finished')return '请先处理当前遭遇。';
 if(mon.isEgg||mon.是蛋||mon.蛋===true)return '宝可梦蛋不能参加连线回送。';
 if(mon.待进化?.length)return '请先处理这位伙伴的待确认进化。';
 if(mon.待学招式?.length||mon.待蜕壳)return '请先处理这位伙伴的待学招式。';
 if(mon.持有邮件)return '请先取下并收好邮件。';
 if(mon.携带道具==='everstone')return '携带不变之石时不会进化，请先取下。';
 const options=branches(mon.图鉴编号);
 if(!options.length)return '这位伙伴没有火红叶绿的交换进化分支。';
 const held=options.find(row=>row.method==='EVO_TRADE'||row.param===mon.携带道具);
 if(!held)return '需要先携带'+options.map(row=>items.get(row.param)?.name||row.param).join('或')+'。';
 if(held.target>151&&!hasNationalDex(world))return '需要先升级全国图鉴，才能完成这次进化。';
 return '';
}
function view(world){
 const available=world.地图?.节点===LOCATION;
 const candidates=(world.队伍||[]).filter(mon=>branches(mon.图鉴编号).length||mon.连线回送).map(mon=>{
  const pending=mon.待进化?.[0]?.kind==='trade'?mon.待进化[0]:null;
  const reason=pending?(available&&world.战斗?.状态==='finished'?'':'请先到25号道路并处理当前遭遇。'):reasonFor(world,mon),target=growth.evolutionAtTrade(mon.图鉴编号,mon.携带道具,{nationalDex:hasNationalDex(world)});
  const action={id:ACTION,label:pending?'查看'+mon.昵称+'回送后的进化':'请正辉连线回送'+mon.昵称+(mon.闪光===true?'（闪光）':''),enabled:!reason,reason,
   payload:{uid:mon.uid,revision:world.经典设施?.revision||0}};
  return {uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true,heldItem:mon.携带道具||'',
   branches:branches(mon.图鉴编号).map(row=>({method:row.method,target:row.target,name:species.get(row.target)?.name,
    item:row.method==='EVO_TRADE_ITEM'?row.param:'',itemName:row.method==='EVO_TRADE_ITEM'?items.get(row.param)?.name:''})),
   target:target?{id:target.target,name:species.get(target.target)?.name}:null,
   receipt:mon.连线回送?structuredClone(mon.连线回送):null,pending:mon.待进化?.[0]?.kind==='trade'?structuredClone(mon.待进化[0]):null,action};
 });
 return {id:'bill-link-return',available,location:LOCATION,title:'正辉的连线回送',speaker:'正辉',portraitId:'bill',
  latestUid:world.经典设施?.receipts?.findLast(row=>row.action===ACTION)?.detail?.uid||null,
  summary:'正辉的连线回送',
  text:'正辉把两端的记录灯调到同一拍：“以前研究传送时，我给自己添过不少麻烦。这次先选一位同行伙伴，让它看看记录灯。等它准备好，我连线后把它送回来。”',
  rules:'按交换进化条件核对携带物与图鉴。回送保留同一个体、原训练家与成长，确认进化时消耗所需携带物，取消后可以稍后再来。',
  revision:world.经典设施?.revision||0,candidates,actions:candidates.map(row=>row.action)};
}
function prepare(world,{uid,revision}={}, {storyTurn,serial}={}){
 if(world.地图?.节点!==LOCATION)throw Error('请到25号道路拜访正辉。');
 if(world.战斗?.状态!=='finished')throw Error('请先处理当前遭遇。');
 const mon=(world.队伍||[]).find(row=>typeof uid==='string'&&row.uid===uid);
 if(!mon)throw Error('请明确选择当前同行队伍中的一位伙伴。');
 if(mon.待进化?.[0]?.kind==='trade'){
  pendingBranch(mon,mon.待进化[0]);return {receipt:mon.连线回送,reused:true};
 }
 if(revision!==(world.经典设施?.revision||0))throw Error('正辉的连线记录已更新，请重新选择伙伴。');
 if(!Number.isSafeInteger(storyTurn)||storyTurn<1||!Number.isSafeInteger(serial)||serial<1)throw Error('连线回送需要有效的当前轮次与设施记录。');
 const reason=reasonFor(world,mon);if(reason)throw Error(reason);
 const branch=growth.evolutionAtTrade(mon.图鉴编号,mon.携带道具,{nationalDex:hasNationalDex(world)});
 const id=`link:${serial}:${mon.uid}:${mon.图鉴编号}:${branch.target}`;
 const receipt={version:1,id,uid:mon.uid,from:mon.图鉴编号,to:branch.target,method:branch.method,
  item:branch.method==='EVO_TRADE_ITEM'?branch.param:'',turn:storyTurn,status:'returned'};
 mon.连线回送=receipt;
 mon.待进化=[{id,kind:'trade',from:receipt.from,to:receipt.to,level:mon.等级}];
 return {receipt,reused:false};
}
function resolve(world,mon,decision,accept){
 const branch=pendingBranch(mon,decision);
 if(accept){
  const current=growth.evolutionAtTrade(mon.图鉴编号,mon.携带道具,{nationalDex:hasNationalDex(world)});
  if(!current||current.target!==branch.target)throw Error('当前不满足这次交换进化条件；请核对携带物与全国图鉴。');
  if(branch.method==='EVO_TRADE_ITEM')mon.携带道具='';
 }
 mon.连线回送.status=accept?'completed':'cancelled';
 return branch;
}
module.exports={ACTION,LOCATION,view,prepare,pendingBranch,resolve};
