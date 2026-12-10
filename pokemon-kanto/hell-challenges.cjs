'use strict';
// Read existing victory evidence; do not create a second progression database.
const {fights,partyAnchor,rematchLevel}=require('./league-rematches.cjs');
const bosses=require('./boss-profiles.cjs');
const specials=require('./special-encounters.cjs');
const rocket=require('./rocket-boss-events.cjs');
const GYMS=['brock','misty','lt_surge','erika','koga','sabrina','blaine','giovanni'];
const TOWNS=['pewter','cerulean','vermilion','celadon','fuchsia','saffron','cinnabar','viridian'];
const LEAGUE=['lorelei','bruno','agatha','lance','champion'];
const names=new Map(bosses.definitions().map(boss=>[boss.id,boss.name]));
const DEFINITIONS=[
 ...GYMS.map((key,gym)=>({key,gym,location:TOWNS[gym],name:names.get(key)})),
 ...LEAGUE.map((key,league)=>({key,league,location:'indigo',name:names.get(key)})),
 {key:'rival',location:'pallet',name:'小茂·初战',opponent:'小茂'},
 ...specials.definitions().filter(item=>item.id!=='rocket-celadon').map(item=>({key:item.id,specialId:item.id,location:item.location,name:item.title,opponent:item.trainer})),
 ...rocket.EVENTS.map(item=>({key:item.bossId,location:item.node,name:item.speaker,rocketEvent:item.id}))
];
const byKey=new Map(DEFINITIONS.map(row=>[row.key,row]));
function keyFor(encounter){
 if(!encounter||encounter.类型==='wild')return null;
 if(encounter.hellRematchKey)return encounter.hellRematchKey;
 const key=encounter.storyEventId?encounter.bossProfileId:encounter.specialId||encounter.bossProfileId|| (encounter.类型==='gym'?GYMS[encounter.道馆]:encounter.联盟!==undefined?LEAGUE[encounter.联盟]:encounter.训练家==='小茂'?'rival':null);
 return byKey.has(key)?key:null;
}
function isChampion(world){
 return (world.剧情?.联盟进度||0)>=5 || world.统计?.成就?.includes('kanto-champion')===true || !!world.剧情?.殿堂记录?.league?.team?.length;
}
function assertUnlocked(world,encounter){
 if(!encounter?.hellRematchKey)return;
 if(!byKey.has(encounter.hellRematchKey))throw new Error('找不到这场地狱重赛。');
 if(!isChampion(world))throw new Error('取得关都联盟冠军后，各地才会开放地狱重赛。');
}
function entryProblem(world,row){
 const ready=world.队伍.filter(mon=>mon.当前HP>0).length;
 if(world.战斗?.状态!=='finished')return '请先完成当前战斗。';
 if(!ready)return '请先恢复队伍。';
 if(fights[row.key].format==='doubles'&&ready<2)return '这场双打需要两只可出战的伙伴。';
 return '';
}
function circuit(world){
 if(!isChampion(world))return [];
 const owned=new Set(world.外观?.已拥有||[]);
 return DEFINITIONS.map(row=>({key:row.key,location:row.location,name:row.opponent||row.name,title:fights[row.key].title,
   cleared:owned.has('hell-'+row.key.replaceAll('_','-'))}));
}
function options(world){
 if(!isChampion(world))return [];
 const anchor=partyAnchor(world);
 return DEFINITIONS.filter(row=>row.location===world.地图?.节点).map(row=>{
  const reason=entryProblem(world,row);
  return {id:'hell-rematch',label:`地狱重赛 · ${fights[row.key].title}（${row.opponent||row.name} · Lv.${anchor}${anchor<100?'–'+rematchLevel(anchor,5):''} · ${fights[row.key].format==='doubles'?'双打':'单打'}）`,enabled:!reason,...(reason?{reason}:{}),payload:{key:row.key}};
 });
}
function prepare(world,key){
 const row=byKey.get(key);if(!row||row.location!==world.地图?.节点)throw new Error('请前往对应特殊对手的所在地再挑战。');
 assertUnlocked(world,{hellRematchKey:key});
 const reason=entryProblem(world,row);if(reason)throw new Error(reason);
 return row;
}
module.exports={keyFor,isChampion,circuit,assertUnlocked,options,prepare,definitions:()=>DEFINITIONS.map(row=>({...row}))};
