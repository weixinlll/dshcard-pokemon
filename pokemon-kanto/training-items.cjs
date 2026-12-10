'use strict';
const {createHash}=require('node:crypto');
const {Dex}=require('./engine.cjs');
const items=require('./public/data/field-items.json');
const byId=new Map(items.map(item=>[item.id,item]));
const KEYS=['hp','atk','def','spa','spd','spe'];
const names={hp:'体力',atk:'攻击',def:'防御',spa:'特攻',spd:'特防',spe:'速度'};
const trained=(mon,key)=>mon.极限训练===true||mon.极限训练项?.includes(key)||mon.个体值[key]===31;
const supported=item=>!!item?.outside&&['clearEvs','raiseIv','mintVoucher','trainingVoucher','transferEv','hyperTrainingStat','hyperTraining','mintNature','trainingEv','resetEv'].some(key=>item.outside[key]);

function selections(itemId){
 const effect=byId.get(itemId)?.outside||{};
 if(effect.mintVoucher)return {kind:'mint',choices:items.filter(item=>item.outside?.mintNature).map(item=>{
  const nature=Dex.natures.get(item.outside.mintNature);
  return {id:item.id,label:item.name+' · '+(nature.plus&&nature.minus?`${names[nature.plus]} +10%，${names[nature.minus]} −10%`:'能力无修正')};
 })};
 if(effect.clearEvs)return {kind:'stat',choices:[...KEYS.map(id=>({id,label:'清空'+names[id]})),{id:'all',label:'清空全部六项'}]};
 if(effect.transferEv)return {kind:'transfer',choices:KEYS.map(id=>({id,label:names[id]}))};
 if(effect.trainingVoucher||effect.raiseIv||effect.hyperTrainingStat)return {kind:'stat',choices:KEYS.map(id=>({id,label:names[id]}))};
 return {kind:'confirm',choices:[]};
}

// Pure preparation shared by preview and commit; nothing is consumed here.
function prepare(world,itemId,uid,options,calculate){
 const item=byId.get(itemId),effect=item?.outside;
 if(!supported(item))throw Error('这件道具不属于训练道具。');
 if(world.战斗?.状态!=='finished')throw Error('请结束当前遭遇后再安排训练。');
 const stock=world.背包?.物品?.[itemId]||0;
 if(stock<1)throw Error('这件道具已经用完。');
 let mon=null,grant=null,message='';
 const original=(world.队伍||[]).find(mon=>mon.uid===uid);
 if(effect.mintVoucher){
  const mint=byId.get(options.mintId),nature=Dex.natures.get(mint?.outside?.mintNature||'');
  if(!mint?.outside?.mintNature||!nature.exists)throw Error('请选择一枚已登记的性格薄荷。');
  if((world.背包.物品[mint.id]||0)>=999)throw Error('这种薄荷已达到背包上限。');
  grant={itemId:mint.id,count:1};
  message=`兑换${mint.name}×1。`+(nature.plus&&nature.minus?`${names[nature.plus]} +10%，${names[nature.minus]} −10%。`:'能力无修正。')+'兑换后可从背包选择伙伴使用。';
 }else{
  if(!original)throw Error('请从队伍中选择一位伙伴。');
  mon=structuredClone(original);
  if(effect.clearEvs){
   const keys=options.stat==='all'?KEYS:[options.stat];
   if(keys.some(key=>!KEYS.includes(key)))throw Error('请选择要清空的努力值。');
   const removed=keys.reduce((sum,key)=>sum+mon.努力值[key],0);
   if(!removed)throw Error('所选努力值已经为零。');
   for(const key of keys)mon.努力值[key]=0;
   message=(keys.length===1?names[keys[0]]:'六项')+'努力值清除 '+removed+' 点。';
  }else if(effect.raiseIv){
   const key=options.stat;
   if(!KEYS.includes(key))throw Error('请选择一项原始个体值。');
   const before=mon.个体值[key],after=Math.min(31,before+effect.raiseIv);
   if(before===after)throw Error('这项原始个体值已满。');
   mon.个体值[key]=after;
   message=names[key]+'原始个体值：'+before+' → '+after+'。培育与觉醒力量采用新值。';
  }else if(effect.hyperTrainingStat){
   if(!KEYS.includes(options.stat))throw Error('请选择一项极限训练能力。');
   if(trained(mon,options.stat))throw Error('这项能力已经按个体值31计算，无需消耗银冠。');
   mon.极限训练项=[...new Set([...(mon.极限训练项||[]),options.stat])];
   message=`${names[options.stat]}按个体值31计算，其他项目保持原样。`;
  }else if(effect.hyperTraining){
   const changes=KEYS.filter(key=>!trained(mon,key));
   if(!changes.length)throw Error('六项能力都已达到极限训练效果。');
   mon.极限训练=true;
   message=changes.map(key=>`${names[key]}：${mon.个体值[key]} → 按31计算`).join('；')+'。需要保留低攻击或低速度时，可以取消并改用银冠。';
  }else if(effect.mintNature){
   if((mon.训练性格||mon.性格)===effect.mintNature)throw Error('当前能力修正已经相同。');
   mon.训练性格=effect.mintNature;
   const nature=Dex.natures.get(effect.mintNature);
   message=nature.plus&&nature.minus?`${names[nature.plus]} +10%，${names[nature.minus]} −10%。`:'能力无修正。';
  }else if(effect.transferEv){
   const {fromStat,toStat}=options;
   if(!KEYS.includes(fromStat)||!KEYS.includes(toStat)||fromStat===toStat)throw Error('请选择两项不同的能力。');
   const amount=Math.min(effect.transferEv,mon.努力值[fromStat],252-mon.努力值[toStat]);
   if(amount<=0)throw Error('来源没有可转移的努力值，或目标已经达到252。');
   mon.努力值[fromStat]-=amount;mon.努力值[toStat]+=amount;
   message=`${names[fromStat]}转出${amount}，${names[toStat]}增加${amount}；总努力值保持不变。`;
  }else if(effect.trainingVoucher||effect.trainingEv){
   const stat=effect.trainingEv||options.stat;
   if(!KEYS.includes(stat))throw Error('请选择要训练的能力。');
   const total=KEYS.reduce((sum,key)=>sum+mon.努力值[key],0);
   const gain=Math.min(effect.trainingVoucher||10,252-mon.努力值[stat],510-total);
   if(gain<=0)throw Error('该项努力值已达到252，或总努力值已达到510。');
   mon.努力值[stat]+=gain;message=`${names[stat]}努力值增加${gain}。`;
  }else if(effect.resetEv){
   const stat=effect.resetEv;
   if(!mon.努力值[stat])throw Error('该项努力值已经为零。');
   const amount=Math.min(10,mon.努力值[stat]);mon.努力值[stat]-=amount;message=`${names[stat]}努力值减少${amount}。`;
  }
  const oldMax=original.能力值.hp;mon.能力值=calculate(mon);
  if(mon.当前HP>0)mon.当前HP=Math.max(1,Math.min(mon.能力值.hp,mon.当前HP+mon.能力值.hp-oldMax));

 }
 const token=createHash('sha256').update(JSON.stringify([itemId,stock,uid,original,options.stat,options.mintId,options.fromStat,options.toStat,grant&&world.背包.物品[grant.itemId]])).digest('hex');
 const changes=mon?KEYS.map(key=>({stat:key,name:names[key],before:original.能力值[key],after:mon.能力值[key],evBefore:original.努力值[key],evAfter:mon.努力值[key]})):[];
 return {itemId,uid:uid||null,mon,grant,message,changes,token};
}
function commit(world,prepared){
 if(prepared.mon){const index=world.队伍.findIndex(mon=>mon.uid===prepared.uid);world.队伍[index]=prepared.mon;}
 if(prepared.grant)world.背包.物品[prepared.grant.itemId]=(world.背包.物品[prepared.grant.itemId]||0)+prepared.grant.count;
 world.背包.物品[prepared.itemId]--;
}
module.exports={supported,selections,prepare,commit};
