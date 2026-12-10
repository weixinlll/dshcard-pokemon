'use strict';

const classicServices=require('./classic-services.cjs');
const {hasNationalDex}=require('./species-rules.cjs');
const INTRO='这枚波克比的蛋正在慢慢长大。旅途中请让它保持温暖，等它自己破壳；孵化后也请耐心照顾它。你愿意带着它一起走吗？';
const RECEIVED='谢谢你。蛋已放入培育屋的蛋收容区，等它准备好，就可以在那里孵化。';
function view(world){
 const state=world?.剧情?.波克比托付?.状态;
 const available=world?.地图?.节点==='pallet'&&world?.战斗?.状态==='finished';
 const full=(world?.经典设施?.daycare?.eggs?.length||0)>=99;
 const unlocked=hasNationalDex(world);
 const options=!available||state==='claimed'?[]:state==='offered'
  ?[{id:'togepi-gift-claim',label:'接受波克比蛋的托付',enabled:unlocked&&!full,reason:!unlocked?'请先升级全国图鉴':full?'蛋的收容空间已满':''}]
  :[{id:'togepi-gift-visit',label:'拜访大木研究所助手',enabled:unlocked,reason:unlocked?'':'请先升级全国图鉴'}];
 const text=state==='claimed'?RECEIVED:INTRO;
 return {status:state||'unvisited',speaker:'研究员',portraitId:'scientist',text,
  lines:[{speaker:'',text:state==='claimed'?'助手把蛋交给培育屋收容。':'研究所助手小心地托起一枚蛋。'},
   {speaker:'研究员',portraitId:'scientist',text}],options};
}
function apply(world,action){
 const next=structuredClone(world);
 if(next?.地图?.节点!=='pallet'||next?.战斗?.状态!=='finished')throw Error('请在真新镇、战斗结束后拜访大木研究所。');
 if(!hasNationalDex(next))throw Error('请先升级全国图鉴。');
 next.剧情 ||= {};
 const state=next.剧情.波克比托付?.状态;
 if(action==='togepi-gift-visit'){
  if(state==='claimed')throw Error('波克比蛋已经托付。');
  next.剧情.波克比托付={状态:'offered'};
 }else if(action==='togepi-gift-claim'){
  if(state!=='offered')throw Error('请先听完助手的照护约定。');
  const uid=classicServices.grantTogepiEgg(next);
  next.剧情.波克比托付={状态:'claimed',蛋UID:uid};
 }else throw Error('未知波克比蛋托付行动。');
 return next;
}
module.exports={view,apply};
