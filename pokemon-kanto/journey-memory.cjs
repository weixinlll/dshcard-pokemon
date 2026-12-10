'use strict';
// Facts are written at committed encounters, acquisitions and event outcomes.
// Reading an old party must never invent a place or a past achievement.
const places = new Map(require('./public/data/map.json').map(row => [row.id, row.name]));
const owned = world => [...(world.队伍 || []), ...(world.电脑 || [])];
function location(world, turn) {
 return {node:world.地图?.节点 || '',place:places.get(world.地图?.节点) || world.地图?.地点 || world.地图?.节点 || '地点未记录',turn:Number.isSafeInteger(turn)&&turn>0?turn:world.地图?.轮次 || 1};
}
function observe(world, mons, {obtained=false,source='',turn}={}) {
 for(const mon of mons || []) {
  if(!mon?.uid || !Number.isInteger(mon.图鉴编号))continue;
  const at=location(world,turn),fact={...at,uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号};
  world.统计 ||= {};const book=world.统计.旅行册 ||= {};
  const entry=book[mon.图鉴编号] ||= {};
  if(!entry.firstSeen)entry.firstSeen={...fact};
  const memory=mon.旅程记录 ||= {uid:mon.uid,events:[]};
  if(memory.uid!==mon.uid)continue;
  if(!memory.firstSeen)memory.firstSeen={...fact};
  if(obtained) {
   if(!memory.obtained)memory.obtained={...fact,source};
   if(!entry.firstObtained)entry.firstObtained={...fact,source};
  }
 }
}
function event(world,uid,{id,title,actor='',quote='',turn}={}) {
 const mon=owned(world).find(row=>row.uid===uid);if(!mon||!id)return;
 const memory=mon.旅程记录 ||= {uid:mon.uid,events:[]};
 if(memory.uid!==uid)return;
 memory.events ||= [];if(memory.events.some(row=>row.id===id))return;
 memory.events.push({id,title:String(title||'').slice(0,100),actor:String(actor).slice(0,30),quote:String(quote).slice(0,220),...location(world,turn)});
 // These are authored milestones, bounded independently of dialogue logs.
 memory.events=memory.events.slice(-24);
}
function honor(world,record,{kind,turn}={}) {
 if(!['league','tournament'].includes(kind)||world.战斗?.结果!=='win')return null;
 world.剧情 ||= {};const hall=world.剧情.殿堂记录 ||= {};
 if(hall[kind])return null;
 const battle=record.battle;
 const fought=new Set(Object.values(record.participationByFoe||{}).flat());
 const partyByUid=new Map(world.队伍.map(mon=>[mon.uid,mon]));
 const moveNames=require('./engine.cjs').catalog.moves;
 const team=battle.p1.pokemon.slice(0,6).map(p=>{
  const mon=partyByUid.get(p.set?.slotId);if(!mon)return null;
  const participated=fought.has(mon.uid)||p.isActive===true||p.previouslySwitchedIn>0||p.activeTurns>0;
  const move=participated&&moveNames[p.lastMove?.id]?.name,met=mon.旅程记录?.obtained?.place;
  return {uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,level:mon.等级,shiny:mon.闪光===true,participated,
    ...(move?{lastMove:move}:{}),...(met?{metPlace:met}:{})};
 }).filter(Boolean);
 if(!team.length)return null;
 const title=kind==='league'?'关都联盟冠军殿堂':'石英大会冠军纪念';
 const entry={kind,title,battleId:record.id,opponent:world.遭遇?.训练家,turns:battle.turn,...location(world,turn),team};
 // Save these moments before later travel or a rematch changes the party.
 const chapters=world.剧情.关都主线?.echoes||[];
 const chapter=chapters.at(-1);
 if(chapter?.consequence)entry.chapterMemory=chapter.consequence;
 const memories=team.flatMap(member=>(partyByUid.get(member.uid).旅程记录?.events||[])
  .filter(moment=>moment.id.startsWith('scene:')&&moment.turn<=entry.turn)
  .map(moment=>({uid:member.uid,name:member.name,title:moment.title,actor:moment.actor,quote:moment.quote,turn:moment.turn})));
 const latest=memories.sort((a,b)=>b.turn-a.turn)[0];
 if(latest)entry.fieldMemory=latest;
 hall[kind]=entry;
 for(const mon of team)event(world,mon.uid,{id:'honor:'+kind,title,actor:'大会记录员',quote:mon.participated?'冠军决战中实际登场。':'冠军决战登记队伍成员，本场未登场。',turn});
 return entry;
}
function context(mon) {
 const memory=mon?.旅程记录;if(memory?.uid!==mon?.uid)return {};
 return {旅途记忆:{结伴:memory.obtained?{地点:memory.obtained.place,来源:memory.obtained.source}:undefined,经历:(memory.events||[]).slice(-2).map(row=>({事件:row.title,人物:row.actor,地点:row.place,回应:row.quote.slice(0,90)}))}};
}
function evolved(world,mon,from) {
 observe(world,[mon]);
 event(world,mon.uid,{id:'evolved:'+from+':'+mon.图鉴编号,title:'进化成为'+mon.昵称,quote:'仍然是与你一起旅行的同一位伙伴。'});
}
module.exports={observe,event,honor,context,owned,evolved};
