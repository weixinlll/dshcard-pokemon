'use strict';

const {catalog}=require('./engine.cjs');
const species=new Map(catalog.species.map(row=>[row.id,row]));
const DIFFICULTY_INFO=Object.freeze({
  easy:'训练家等级降低约一成，个体值最多 12，道具和换人压力较小。适合主要想体验剧情的训练家。',
  normal:'敌方使用章节固定等级，按属性克制出招。道馆保留关都招牌伙伴，升级与收服都能带来优势。',
  hard:'对手开始布场、回复和掩护搭档。首领引入城都或丰缘的战术伙伴，路线训练家按所在地组队。',
  expert:'对手会评估换人和收尾时机。首领沿用章节等级曲线，后期强化配招和训练分工。'
});
const LEVELS=Object.freeze(Object.keys(DIFFICULTY_INFO));
const DIFFICULTY_OPTIONS=Object.freeze(LEVELS.map((id,i)=>({id,label:['轻松','旅程','挑战','战术大师'][i],description:DIFFICULTY_INFO[id]})));
function openCityJourney(world){
  const {开局模式:mode,开局地点:start,开局路线:route}=world.剧情||{};
  return mode==='free-stage'&&route!=='oak-lab'&&Boolean(start)&&!['pallet','pallet-outdoors','oak-lab'].includes(start);
}
function matchLevel(world){
  if(!openCityJourney(world)||!world.队伍?.length)return undefined;
  const levels=world.队伍.map(mon=>mon.等级).sort((a,b)=>b-a).slice(0,3);
  const average=levels.reduce((sum,level)=>sum+level,0)/levels.length;
  return Math.round((levels[0]+average)/2);
}
function relativeLevel(anchor,level,peak,offset=0){
  return Math.max(1,Math.min(100,anchor+offset+Math.max(-4,level-peak)));
}
function train(mon,difficulty){
  const easy=difficulty==='easy';
  for(const stat of Object.keys(mon.个体值)){
    mon.个体值[stat]=easy?Math.min(12,mon.个体值[stat]):difficulty==='hard'?Math.max(20,mon.个体值[stat]):31;
    mon.努力值[stat]=0;
  }
  if(easy){mon.等级=Math.max(1,Math.floor(mon.等级*.9));return;}
  const base=species.get(mon.图鉴编号).stats;
  const investment=difficulty==='expert'?Math.min(252,mon.等级*4):Math.min(96,mon.等级*2);
  mon.努力值[base.atk>=base.spa?'atk':'spa']=investment;
  mon.努力值[base.spe>=70?'spe':'hp']=investment;
}
function applyEncounterDifficulty(world){
  const encounter=world?.遭遇;
  if(!encounter||world.战斗?.状态!=='pending'||encounter.难度应用)return world;
  const foe=structuredClone(encounter),difficulty=foe.hellRematchKey?'hell':world.设置?.对手难度||'normal';
  const trainer=foe.类型!=='wild'&&!foe.hellRematchKey&&!foe.originalEventId;
  const match=trainer&&!foe.stageAuthored&&!foe.trailTrial&&!foe.openingDuel?matchLevel(world):undefined;
  if(trainer&&(difficulty!=='normal'||match!==undefined)){
    const mvu=require('./mvu.cjs');
    const peak=match===undefined?0:Math.max(...foe.队伍.map(mon=>mon.等级));
    const offset=({hard:1,expert:3,hell:3,ai:1})[difficulty]||0;
    for(const mon of foe.队伍){
      if(foe.stageAuthored&&difficulty!=='easy')continue;
      const old=mon.能力值.hp,alive=mon.当前HP>0;
      if(match!==undefined)mon.等级=relativeLevel(match,mon.等级,peak,offset);
      if(difficulty!=='normal')train(mon,difficulty);
      mon.经验=mvu.expAt(mon.等级,mon.图鉴编号);
      mon.能力值=mvu.stats(mon);
      mon.当前HP=alive?Math.max(1,Math.min(mon.能力值.hp,mon.当前HP+mon.能力值.hp-old)):0;
    }
    if(difficulty==='easy'){foe.itemInventory={};foe.itemPolicy={maxUses:0,allowed:[]};}
    else if(difficulty!=='normal')require('./character-battle-profiles.cjs').apply(foe,difficulty);
  }
  foe.难度应用={version:2,level:difficulty,...(match!==undefined?{levelAnchor:match}:{}),
    explanation:DIFFICULTY_INFO[difficulty]||'地狱重赛 · 固定阵容与场地规则'};
  return {...world,遭遇:foe};
}
module.exports={LEVELS,DIFFICULTY_INFO,DIFFICULTY_OPTIONS,applyEncounterDifficulty,openCityJourney,matchLevel,relativeLevel};
