'use strict';

const {sets, fights} = require('./league-rematches.json');
const events = {
  sand:  {turn:3, name:'沙暴', weather:'sandstorm', rule:'第三回合起刮三回合沙暴。'},
  rain:  {turn:3, name:'阵雨', weather:'raindance', rule:'第三回合起下三回合雨。'},
  sun:   {turn:3, name:'烈日', weather:'sunnyday', rule:'第三回合起放晴三回合。'},
  hail:  {turn:3, name:'冰雹', weather:'hail', rule:'第三回合起下三回合冰雹。'},
  bell:  {turn:3, name:'醒神铃', rule:'第三回合开始时，唤醒双方场上所有睡眠伙伴。'},
  sweep: {turn:4, name:'场地换气', rule:'第四回合开始时，清除双方场上的撒菱、反射壁与光墙。'},
  brace: {turn:3,name:'支柱合拢',screen:'reflect',rule:'第三回合支柱合拢，双方获两回合反射壁。可用特攻穿过或用劈瓦拆除。'},
  ward: {turn:3,name:'金桥警戒',screen:'safeguard',rule:'第三回合起双方获两回合神秘守护，阻止新异常；已中的麻痹或毒会保留。'},
  relay: {turn:3,name:'交棒号响',rule:'第三回合双方在场伙伴解除混乱、挑衅、再来一次和定身法。'},
  reset: {turn:4, name:'能力归零', rule:'第四回合开始时，双方在场伙伴的能力阶级全部归零。'}
};
const abilities = {26:'Static',51:'Arena Trap',53:'Limber',103:'Chlorophyll',119:'Swift Swim',171:'Volt Absorb',189:'Chlorophyll',197:'Synchronize',230:'Swift Swim',272:'Swift Swim',275:'Chlorophyll',310:'Lightning Rod',350:'Marvel Scale'};
const spreads = {
  wall: {hp:252,def:128,spd:128}, fast:{hp:120,atk:64,spa:72,spe:252},
  physical:{hp:4,atk:252,spe:252}, special:{hp:4,spa:252,spe:252}, rain:{hp:120,spa:252,spe:136}
};
function partyAnchor(world){
  return Math.max(1,...world.队伍.map(mon=>mon.等级));
}
function rematchLevel(anchor,slot){
  return Math.min(100,anchor+(slot<2?0:slot<5?1:2));
}
function teamFor(key,starterId=1,anchor=68){
  return fights[key].team.map((slot,i)=>{
    const set=sets[slot==='starter'?(starterId<=3?6:starterId<=6?9:3):slot];
    const species=require('./engine.cjs').catalog.species.find(row=>row.id===set.species);
    const nature={wall:species.stats.atk>species.stats.spa?'Impish':'Bold',fast:'Hasty',physical:'Adamant',special:'Modest',rain:'Modest'}[set.role];
    return {speciesId:set.species,level:rematchLevel(anchor,i),uid:'hell-'+key+'-'+i,
      moves:[...set.moves],heldItem:set.item,ability:abilities[set.species]||species.abilities[0],nature,
      iv:{hp:31,atk:31,def:31,spa:31,spd:31,spe:31},ev:{hp:0,atk:0,def:0,spa:0,spd:0,spe:0,...spreads[set.role]}};
  });
}
function encounter(row,world,makeMon){
  const fight=fights[row.key],starter=world.剧情.初始御三家编号||world.队伍[0]?.图鉴编号;
  const team=teamFor(row.key,starter,partyAnchor(world)).map(mon=>makeMon(mon.speciesId,mon.level,mon.uid,{...mon,ivs:mon.iv,evs:mon.ev}));
  return {类型:row.gym!==undefined?'gym':'trainer',训练家:row.opponent||row.name,队伍:team,
    ...(row.gym!==undefined?{道馆:row.gym}:{}),...(row.league!==undefined?{联盟:row.league}:{}),
    ...(row.specialId?{npc:row.opponent}:{}),...(row.rocketEvent||row.gym!==undefined||row.league!==undefined?{bossProfileId:row.key}:{}),
    openingLines:[{speaker:row.opponent||row.name,text:fight.line}],
    adaptiveLevels:true,
    title:fight.title,hellRematchKey:row.key,stageAuthored:true,tactic:fight.plan,
    singleBattle:fight.format==='singles',doubleBattle:fight.format==='doubles',
    itemInventory:{},itemPolicy:{maxUses:0,allowed:[],canRevive:false}};
}
function trigger(battle,key){
  const event=events[key];
  if (!event || battle.ended || battle.turn!==event.turn) return;
  battle.add('message',event.name+'！'+event.rule);
  if(event.weather){
    const source=battle.getAllActive().find(mon=>mon.hp);
    if(battle.field.weather===event.weather || battle.field.setWeather(event.weather,source,battle.dex.moves.get(event.weather))){
      battle.field.weatherState.duration=3;
    }
  }else if(event.screen){
    for(const side of battle.sides){
      const source=side.active.find(mon=>mon?.hp);
      const existing=side.sideConditions[event.screen];
      if(existing)existing.duration=Math.max(existing.duration,2);
      else if(source && side.addSideCondition(event.screen,source,battle.dex.moves.get(event.screen))){
        side.sideConditions[event.screen].duration=2;
      }
    }
  }else if(key==='relay'){
    for(const mon of battle.getAllActive())for(const id of ['confusion','taunt','encore','disable'])mon.removeVolatile(id);
  }else if(key==='sweep'){
    for(const side of battle.sides)for(const effect of ['spikes','reflect','lightscreen'])side.removeSideCondition(effect);
  }else{
    for(const mon of battle.getAllActive()){
      if(key==='bell'&&mon.status==='slp')mon.cureStatus();
      if(key==='reset')mon.clearBoosts();
    }
  }
  // The simulator already prepared this turn's request before the arena signal.
  if(battle.requestState==='move')battle.makeRequest('move');
}
module.exports={fights,events,partyAnchor,rematchLevel,teamFor,encounter,trigger};
