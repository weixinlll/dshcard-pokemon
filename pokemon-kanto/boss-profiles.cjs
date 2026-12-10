'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {Dex,catalog}=require('./engine.cjs');
const growth=require('./growth-mechanics.cjs');
const STAGES=require('./boss-stage-teams.json');
const CHAPTER_TACTICS={
 brock:'小拳石与大岩蛇用岩石招式和防御迎战；抓住束缚与变招的空隙。',
 misty:'海星星和宝石海星擅长速度与回复；挑战版会加入雨天配合。',
 lt_surge:'电击与麻痹控制速度；地面属性能改变双方的进攻机会。',
 erika:'草系伙伴用催眠、寄生或晴天互相配合，注意留出换人机会。',
 koga:'毒伤与烟幕制造压力；用能承受状态的伙伴打开进攻窗口。',
 sabrina:'超能力进攻与屏障支援交替；别给强化手太多空闲。',
 blaine:'晴天强化火力，风速狗负责爆发与先制收尾。',
 giovanni:'地面核心各有覆盖招式；留意猫老大的高速干扰。',
 lorelei:'冰水伙伴分工进攻、回复与布场，拉普拉斯是最后的支点。',
 bruno:'格斗主力正面施压，岩石招式帮助应对飞行伙伴。',
 agatha:'前后两只耿鬼承担催眠和进攻职责，不必用同一种办法应对。',
 lance:'龙与飞行伙伴轮换进攻；控制招式与速度能打断连续压制。',
 champion:'御三家分支决定火、水、草的完整覆盖，六位伙伴各司其职。',
 apollo:'毒系干扰掩护进攻；尽快处理最容易突破的位置。',
 athena:'猫老大的假动作与同伴的状态手段交错，把握转换回合。',
 lance_rocket:'阿利多斯牵制换人，引梦貘人用催眠和反射壁拖慢节奏。',
 lambda:'诱饵、耐久与突然进攻并用，袋兽负责正面突破。',
 rocket_viridian:'猫老大牵制，地面核心断后；据点战与道馆战使用不同阵容。'
};
const DATA=JSON.parse(fs.readFileSync(path.join(__dirname,'boss-profiles.json'),'utf8'));
const speciesById=new Map(catalog.species.map(item=>[item.id,item]));
const itemById=new Map([...require('./public/data/items.json'),...require('./public/data/field-items.json')].filter(item=>item.category==='held').map(item=>[item.id,item]));
const plans=Object.freeze({
  'stone-control':['sandstorm','rockslide','earthquake','toxic','protect','roar','rest'],
  'rain-current':['raindance','surf','hydropump','thunder','icebeam','recover','toxic','protect'],
  'paralysis-voltage':['thunderwave','thunderbolt','thunder','hiddenpower','brickbreak','irontail','quickattack','protect'],
  'sleep-garden':['sleeppowder','leechseed','gigadrain','solarbeam','sunnyday','synthesis','sludgebomb','protect'],
  'toxic-veil':['toxic','sludgebomb','protect','substitute','minimize','doubleteam','explosion','shadowball'],
  'calm-mind':['calmmind','psychic','recover','reflect','thunderwave','shadowball','icebeam','firepunch'],
  'sunfire':['sunnyday','fireblast','overheat','flamethrower','solarbeam','willowisp','earthquake','quickattack'],
  'sand-trap':['sandstorm','earthquake','rockslide','roar','toxic','substitute','crunch','slash'],
  'ice-trap':['icebeam','blizzard','surf','thunderbolt','psychic','reflect','sing','toxic'],
  'counter-momentum':['bulkup','brickbreak','crosschop','rockslide','earthquake','counter','rest','sleeptalk'],
  'ghost-status':['willowisp','toxic','hypnosis','dreameater','shadowball','meanlook','curse','confuseray'],
  'dragon-weather':['dragonclaw','dragondance','earthquake','surf','flamethrower','icebeam','thunderwave','aerialace'],
  'balanced-counter':['earthquake','surf','icebeam','thunderbolt','flamethrower','psychic','shadowball','brickbreak'],
  'toxic-ledger':['toxic','sludgebomb','protect','pursuit','thief','doubleteam','shadowball','explosion'],
  'dark-feint':['fakeout','taunt','sleeppowder','sludgebomb','pursuit','bite','protect','gigadrain'],
  'trap-pursuit':['taunt','meanlook','pursuit','toxic','shadowball','sludgebomb','roar','substitute'],
  'adaptive-decoy':['substitute','counter','mirrorcoat','protect','toxic','surf','earthquake','shadowball'],
  'sand-judgment':['sandstorm','earthquake','rockslide','roar','crunch','toxic','protect','substitute']
});
const TIER_DELTA=Object.freeze({original:0,enhanced:2,extreme:6});
const STAGE_VERSION=5;
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function bossDefinition(id){return DATA.bosses.find(boss=>boss.id===id)||null;}
function trainerId(name){
  const label=name.normalize('NFKC').trim();
  if(/^火箭队首领\s*坂木$/u.test(label))return 'rocket_viridian';
  const canonical=label==='阿渡'?'渡':label.replace(/^火箭队(?:干部|首领)\s*/u,'');
  return DATA.bosses.find(boss=>boss.name===canonical)?.id;
}
function tierTeam(boss,tier){
  if(tier==='original')return boss.original.map(mon=>[...mon]);
  const base=boss.original.map(mon=>[...mon]),reserve=boss.reserve.map(mon=>[...mon]);
  const count=tier==='enhanced'?(boss.id==='brock'?3:Math.min(6,Math.max(4,base.length+1))):6;
  return [...base,...reserve].slice(0,count);
}
function resolveLevel(raw,tier,partyLevel,badgeIndex=0){
  let level=raw+TIER_DELTA[tier];
  if(Number.isFinite(partyLevel))level=Math.max(level,Math.round(partyLevel+({original:0,enhanced:2,extreme:5}[tier])));
  return clamp(level,1,100);
}
function chooseMoves(id,level,style,monIndex){
  const species=speciesById.get(id);if(!species)throw new Error(`图鉴${id}不在关都151内。`);
  const legal=species.moves.filter(move=>catalog.moves[move]?.generation<=3&&growth.canKnowMove(id,move));
  const preferences=plans[style]||[],shift=preferences.length?(monIndex*2)%preferences.length:0;
  const ordered=[...preferences.slice(shift),...preferences.slice(0,shift),...growth.levelMoves(id).filter(entry=>entry.level<=level).map(entry=>entry.move)];
  const picked=[];for(const move of ordered)if(legal.includes(move)&&!picked.includes(move)&&catalog.moves[move]?.pp>0){picked.push(move);if(picked.length===4)break;}
  if(picked.length<4){
    const abilityId=species.abilities[0],ability=String(abilityId||'');
    const candidates=legal.filter(move=>!picked.includes(move)&&catalog.moves[move]?.pp>0).map(move=>{const row=catalog.moves[move],stab=species.types.includes(row.type)?1.5:1,power=row.basePower||0;return {move,score:power*stab+(row.category==='status'?style==='toxic-veil'||style==='sleep-garden'?52:8:0)};}).sort((a,b)=>b.score-a.score||a.move.localeCompare(b.move));
    for(const row of candidates){picked.push(row.move);if(picked.length===4)break;}
    void ability;void monIndex;
  }
  if(!picked.length)throw new Error(`${species.name}没有可用的第三世代招式。`);return picked;
}
function statsFor(id,role,tier){
  const stats=speciesById.get(id).stats;
  const physical=stats.atk>=stats.spa;
  const wall=/control|trap|veil|ledger|status|ice/.test(role);
  const main={original:0,enhanced:128,extreme:252}[tier];
  const extra={original:0,enhanced:4,extreme:6}[tier];
  if(wall)return {hp:main,def:main,spd:extra,atk:0,spa:0,spe:0};
  return physical?{hp:extra,atk:main,def:0,spa:0,spd:0,spe:main}:{hp:extra,atk:0,def:0,spa:main,spd:0,spe:main};
}
const typeItems={Fire:'charcoal',Water:'mysticwater',Grass:'miracleseed',Electric:'magnet',Ice:'nevermeltice',Fighting:'blackbelt',Poison:'poisonbarb',Ground:'softsand',Flying:'sharpbeak',Psychic:'twistedspoon',Bug:'silverpowder',Rock:'hardstone',Ghost:'spelltag',Dragon:'dragonfang',Dark:'blackglasses',Steel:'metalcoat',Normal:'silkscarf'};
function heldItemFor(species,moves,tier,excluded){
  const rows=moves.map(id=>Dex.moves.get(id)),attacks=rows.filter(move=>move.category!=='Status');
  const physical=attacks.filter(move=>move.category==='Physical');
  const statusCount=rows.length-attacks.length;
  const preferred=[];
  if(tier==='original')preferred.push('oranberry');
  if(moves.includes('rest')&&!moves.includes('sleeptalk'))preferred.push('chestoberry');
  if(tier==='extreme'&&physical.length>=3&&statusCount===0&&species.stats.atk>=species.stats.spa)preferred.push('choiceband');
  if(statusCount>=2||moves.some(move=>['protect','recover','synthesis','leechseed','substitute','rest'].includes(move)))preferred.push('leftovers');
  if(moves.some(move=>['swordsdance','dragondance','bulkup','calmmind'].includes(move)))preferred.push('lumberry');
  const stab=attacks.filter(move=>species.types.includes(move.type));
  const typeCounts=new Map();
  for(const move of stab)typeCounts.set(move.type,(typeCounts.get(move.type)||0)+1);
  const mainType=[...typeCounts].sort((a,b)=>b[1]-a[1])[0]?.[0];
  if(mainType)preferred.push(typeItems[mainType]);
  preferred.push('sitrusberry','leftovers','lumberry','oranberry');
  return preferred.find(id=>itemById.has(id)&&!excluded.has(id))||null;
}
function natureFor(id,role){const s=speciesById.get(id);if(/control|trap|veil|ledger|status|ice/.test(role))return s.stats.def>=s.stats.spd?'Bold':'Calm';return s.stats.atk>=s.stats.spa?(s.stats.spe>=70?'Jolly':'Adamant'):'Timid';}
function buildLegacy(id,tier='original',options={}){
  if(typeof tier==='object'){options=tier;tier=options.tier||'original';}
  const boss=bossDefinition(id);if(!boss)throw new Error('没有这个首领配置。');if(!Object.hasOwn(TIER_DELTA,tier))throw new Error('首领难度须为 original、enhanced 或 extreme。');
  const sourceTeam=tierTeam(boss,tier);
  if(boss.id==='champion'&&Number.isInteger(options.starterId)&&sourceTeam.length===6){sourceTeam[5][0]=options.starterId<=3?6:options.starterId<=6?9:3;}
  const excludedItems=new Set(options.usedItems||[]);
  const roster=sourceTeam.map(([speciesId,baseLevel],index)=>{
    const level=resolveLevel(baseLevel,tier,options.partyLevel,boss.badgeIndex),species=speciesById.get(speciesId);if(!species)throw new Error(`${boss.id}包含不支持的宝可梦${speciesId}。`);
    const moves=boss.sets?.[speciesId]?.slice()||chooseMoves(speciesId,level,boss.style,index);
    const item=heldItemFor(species,moves,tier,excludedItems),iv=tier==='original'?15:tier==='enhanced'?20:31;
    return {uid:`boss-${boss.id}-${tier}-${index+1}`,speciesId,name:species.name,level,iv:{hp:iv,atk:iv,def:iv,spa:iv,spd:iv,spe:iv},ev:statsFor(speciesId,boss.style,tier),nature:natureFor(speciesId,boss.style),ability:species.abilities[0],heldItem:item,moves};
  });
  const inventory={...boss.items};if(tier==='enhanced')for(const key of Object.keys(inventory))inventory[key]=Math.min(2,inventory[key]+1);if(tier==='extreme')for(const key of Object.keys(inventory))inventory[key]=Math.min(3,inventory[key]+2);
  return {id:boss.id,name:boss.name,role:boss.role,style:boss.style,tier,requiredBadges:boss.badgeIndex,team:roster,tactic:boss.tactic,itemInventory:inventory,itemPolicy:{...DATA.itemPolicy,maxUses:tier==='original'?1:tier==='enhanced'?2:3,allowed:Object.keys(inventory).filter(item=>inventory[item]>0)},playerLevel:Number.isFinite(options.partyLevel)?options.partyLevel:null,rewardCosmetic:`kfx-${String((BOSS_IDS.indexOf(id)*7)%100+21).padStart(3,'0')}`};
}
// Story challenges are fixed to the chapter. Only an explicitly requested rematch
// uses the late-game roster. Kept separately from difficulty to avoid double scaling.
function build(id,tier='original',options={}){
 if(typeof tier==='object'){options=tier;tier=options.tier||'original';}
 if(options.legacy===true)return buildLegacy(id,tier,options);
 const boss=bossDefinition(id);if(!boss||!Object.hasOwn(TIER_DELTA,tier))throw Error('首领或难度配置不存在。');
 const rematch=options.purpose==='rematch',key=rematch?'rematch':tier;
 const baseRows=STAGES.bosses[id]?.[key];if(!baseRows)throw Error('缺少首领阶段队伍。');
 const stageVersion=options.stageVersion??STAGE_VERSION;
 const reserves=stageVersion>=5?STAGES.reinforcements[id]?.[key]:null;
 const rows=reserves?[...baseRows.slice(0,-1),...reserves,baseRows.at(-1)]:baseRows;
 const anchor=rematch?undefined:options.levelAnchor;
 const peak=Number.isFinite(anchor)?Math.max(...rows.map(row=>row.level)):null;
 const excluded=new Set(options.usedItems||[]);
 const trials=require('./league-rematches.cjs');
 const team=rematch?trials.teamFor(id,options.starterId,options.partyLevel).map(mon=>({...mon,name:speciesById.get(mon.speciesId).name})):rows.map((row,index)=>{
  if(id==='lance_rocket'&&stageVersion<4){
   if(index===0)row={...row,speciesId:42,moves:['wingattack','sludgebomb','confuseray','taunt']};
   if(index===1&&key==='original')row={...row,speciesId:109,moves:['sludgebomb','smokescreen','toxic','flamethrower']};
  }
  if(stageVersion===2){
   const previous=require('./rocket-previous-slots.json')[id]?.[key];if(previous?.slot===index)row=previous.row;
  }
  let speciesId=row.speciesId;
  const moves=row.moves.slice();
  if(id==='champion'&&Number.isInteger(options.starterId)){
   // Swap the complete Fire/Water/Grass coverage, not just the final starter.
   const branch=options.starterId<=3?'grass':options.starterId<=6?'fire':'water';
   const replacements={grass:{},fire:{103:59,130:103,6:9},water:{103:59,130:130,6:3}}[branch];
   if(replacements[speciesId]){speciesId=replacements[speciesId];const replacement=Object.values(STAGES.bosses).flatMap(stages=>stages.rematch).find(mon=>mon.speciesId===speciesId);moves.splice(0,moves.length,...replacement.moves);}
  }
  const species=speciesById.get(speciesId),iv=rematch?31:({original:15,enhanced:20,extreme:31}[tier]);
  const effectiveTier=rematch?'extreme':boss.badgeIndex<3?'original':tier;
  const ev=statsFor(speciesId,boss.style,effectiveTier);
  const level=peak===null?row.level:clamp(anchor+({original:0,enhanced:2,extreme:4}[tier])+Math.max(-4,row.level-peak),1,100);
  return {uid:`boss-${id}-${key}-${index+1}`,speciesId,name:species.name,level,moves,
   iv:{hp:iv,atk:iv,def:iv,spa:iv,spd:iv,spe:iv},ev,nature:natureFor(speciesId,boss.style),ability:species.abilities[0],
   heldItem:row.heldItem||heldItemFor(species,moves,boss.badgeIndex<3&&!rematch?'original':tier,excluded)};
 });
 const inventory=rematch?{}:{...boss.items};
 return {id:boss.id,name:boss.name,role:boss.role,style:boss.style,tier,purpose:rematch?'rematch':'story',stageAuthored:true,requiredBadges:boss.badgeIndex,
  team,tactic:rematch?trials.fights[id].plan:CHAPTER_TACTICS[id]||boss.tactic,
  itemInventory:inventory,itemPolicy:{...DATA.itemPolicy,maxUses:rematch?0:tier==='original'?1:2,allowed:Object.keys(inventory)},
  levelPolicy:rematch?'按队伍最高等级计算的重赛':peak===null?'章节固定等级':'按同行队伍等级浮动',rewardCosmetic:`kfx-${String((BOSS_IDS.indexOf(id)*7)%100+21).padStart(3,'0')}`};
}
const BOSS_IDS=DATA.bosses.map(boss=>boss.id);
function select(id,options={}){
  if(typeof options==='string')options={tier:options};const boss=bossDefinition(id);if(!boss)throw new Error('没有这个首领配置。');
  let tier=options.tier||'original';if(tier==='auto')tier='original';
  const profile=build(id,tier,options);return {...profile,availableTiers:Object.keys(TIER_DELTA),label:`${boss.name} · ${tier}`,portraitKey:boss.id};
}
function validate(){
  for(const boss of DATA.bosses){for(const tier of Object.keys(TIER_DELTA)){const profile=build(boss.id,tier);if(profile.team.length>6||profile.team.some(mon=>mon.level<1||mon.level>100))throw new Error(`首领队伍无效：${boss.id}/${tier}`);for(const mon of profile.team){if(mon.speciesId<1||mon.speciesId>386||!speciesById.has(mon.speciesId))throw new Error('首领使用了前三世代图鉴外宝可梦。');if(mon.moves.length>4||mon.moves.some(move=>!growth.canKnowMove(mon.speciesId,move)||!catalog.moves[move]||catalog.moves[move].generation>3))throw new Error(`首领招式不属于FRLG可用的第三世代招式：${boss.id}/${mon.speciesId}`);if(!speciesById.get(mon.speciesId)?.abilities.includes(mon.ability))throw new Error(`首领特性不合法：${boss.id}/${mon.speciesId}`);if(mon.heldItem&&!itemById.has(mon.heldItem))throw new Error(`首领携带道具不合法：${boss.id}/${mon.heldItem}`);if(Object.values(mon.iv).some(value=>value!==({original:15,enhanced:20,extreme:31}[tier]))||Object.values(mon.ev).reduce((sum,value)=>sum+value,0)!==(boss.badgeIndex<3?0:({original:0,enhanced:260,extreme:510}[tier])))throw new Error(`首领个体值/努力值无效：${boss.id}/${mon.speciesId}`);}}}
  return true;
}
module.exports={select,build,trainerId,validate,definitions:()=>DATA.bosses.map(boss=>({...boss,tiers:Object.keys(TIER_DELTA)})),tiers:Object.keys(TIER_DELTA),STAGE_VERSION};
