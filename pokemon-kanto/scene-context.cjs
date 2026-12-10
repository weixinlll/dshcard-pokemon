'use strict';
const campaign=require('./story-campaign.cjs');
const battleScenes=require('./public/data/kanto-campaign.json').battleScenes||{};
function openingOpponent(encounter){
 return encounter?.类型==='trainer'&&encounter.训练家==='小茂'&&!encounter.specialId&&!encounter.originalEventId&&
  !encounter.campaignId&&!encounter.storyEventId&&encounter.队伍?.length===1&&encounter.队伍[0].uid==='rival-1';
}
function openingDuel(world){
 if(world?.地图?.节点!=='pallet'||world.剧情?.初始御三家已选!==true||world.剧情.首次小茂对战已结束)return null;
 if(world.战斗?.状态==='pending'&&openingOpponent(world.遭遇)&&!(world.战斗.操作序号>0))return 'offered';
 const invitation=world.剧情.开局约战;
 if(world.战斗?.状态==='finished'&&invitation?.status==='deferred'&&openingOpponent(invitation.encounter))return 'deferred';
 return null;
}
function openingDuelIntent(world,input){
 if(typeof input!=='string')return null;
 const phase=openingDuel(world),text=input.trim();
 if(phase==='offered'){
  if(/^(?:我)?(?:先推迟小茂的约战|(?:先|暂时)不(?:和|跟)小茂(?:对战|打(?:一场)?))[。！!]*$/u.test(text))return 'opening-duel-defer';
  if(/^(?:我)?(?:接受小茂的邀战|答应小茂的邀战|和小茂打一场)[。！!]*$/u.test(text))return 'start-battle';
 }
 if(phase==='deferred'&&/^(?:我)?(?:回复小茂的约战|回来和小茂对战|现在和小茂打一场)[。！!]*$/u.test(text))return 'opening-duel-resume';
 return null;
}
function isOpeningLab(world){
 if(world?.地图?.节点!=='pallet')return false;
 if(world?.剧情?.初始御三家已选===false)return world.剧情.开局地点!=='pallet-outdoors';
 const here=world.剧情?.剧场;
 if(openingDuel(world)==='offered'||here?.地点==='pallet'&&here.轮次===world.地图?.轮次&&['opening-duel-defer','opening-duel-result','heal','campaign-prologue'].includes(here.最近动作))return true;
 if(world?.剧情?.初始御三家已选!==true||world?.战斗?.轮次!==1)return false;
 const saved=world.剧情.剧场;
 return !saved||saved.地点!==world.地图.节点||saved.轮次!==world.地图.轮次||!saved.最近动作||['starter','start-battle'].includes(saved.最近动作);
}
function sceneContext(world){
 const encounter=world?.遭遇,status=world?.战斗?.状态;
 if(encounter?.campaignId&&status!=='finished'){
  const round=campaign.data().tournament.rounds.find(row=>row.number===encounter.tournamentRound);
  return{sceneTag:encounter.sceneTag||round?.sceneTag||'tournament',musicEvent:'tournament'};
 }
 if(Number.isInteger(encounter?.联盟)&&status!=='finished'){
  const elite=['lorelei','bruno','agatha','lance','champion'][encounter.联盟];
  if(elite)return{sceneTag:'elite:'+elite,musicEvent:elite==='champion'?'tournament':'gymInterior',openingLines:battleScenes['elite:'+elite]||[]};
 }
 if(encounter?.类型==='gym'&&status!=='finished')return{sceneTag:'gym:'+world.地图.节点,musicEvent:'gymInterior'};
 if(isOpeningLab(world))return{sceneTag:'oak-lab',musicEvent:world.剧情?.剧场?.最近动作==='heal'?'oakSpeaks':'opening'};
 const opening=world?.剧情?.剧场;
 if(opening?.最近动作==='custom-opening'&&opening.地点===world.地图?.节点&&opening.轮次===world.地图?.轮次)
  return{sceneTag:require('./opening-backdrops.json')[opening.地点]};
 if(world?.地图?.节点==='indigo'&&status==='finished')return{sceneTag:'tournament-lobby',musicEvent:'tournament'};
 if(world?.地图?.节点==='safari'&&world?.城市设施?.safari?.status==='active')return{sceneTag:'safari-zone'};
 const saved=world?.剧情?.剧场;if(!saved||saved.地点!==world.地图?.节点||saved.轮次!==world.地图?.轮次)return{};
 if(saved.最近动作==='heal')return{sceneTag:'pokemon-center',musicEvent:'pokemonCenter'};
 if(['visit-shop','buy'].includes(saved.最近动作))return{sceneTag:'mart',musicEvent:'mart'};
 if(saved.最近动作?.startsWith('facility-department-')||saved.最近动作==='facility-rooftop-trade')return{sceneTag:'department-store',musicEvent:'mart'};
 if(saved.最近动作==='camp')return{musicEvent:'campRest'};
 if(saved.最近动作==='gym-badge-result')return{sceneTag:'gym:'+world.地图.节点,musicEvent:'quietReflection'};
 if(['quest-scene-open','quest-scene-act'].includes(saved.最近动作)&&saved.sceneTag)return{sceneTag:saved.sceneTag,musicEvent:saved.musicEvent};
 if(saved.最近动作==='kanto-story-event'){
  if(typeof saved.sceneTag==='string'&&typeof saved.musicEvent==='string')return{sceneTag:saved.sceneTag,musicEvent:saved.musicEvent};
  const id=world.剧情.关都事件?.记录?.at(-1)?.id||'';
  if(id==='ss-anne-captain')return{sceneTag:'ss-anne',musicEvent:'ssAnne'};
  if(/rocket|silph/.test(id))return{sceneTag:'rocket-base',musicEvent:id.includes('silph')?'silphCo':'rocketBase'};
  if(id==='cinnabar-mansion-key')return{sceneTag:'cave',musicEvent:'pokemonMansion'};
 }
 if(saved.最近动作?.startsWith('campaign-')){const view=campaign.view(world);return{sceneTag:view.scene?.sceneTag,musicEvent:view.scene?.musicEvent};}
 return{};
}
module.exports={sceneContext,isOpeningLab,openingOpponent,openingDuel,openingDuelIntent};
