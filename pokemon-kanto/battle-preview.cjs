'use strict';

const {Dex, catalog, speciesById} = require('./engine.cjs');
const {DIFFICULTY_OPTIONS} = require('./encounter-balance.cjs');
const {baseItems:itemsById}=require('./item-catalog.cjs');

function tacticsFor(team, doubleBattle = false) {
  const moves = team.flatMap(mon => mon.招式).filter(move => move.PP > 0).map(move => Dex.moves.get(move.id));
  const ids = new Set(moves.map(move => move.id));
  const tactics = [];
  const add = (text, advice) => tactics.push({text, advice});
  if (doubleBattle && team.some((guard,index)=>guard.招式.some(move=>['protect','detect'].includes(move.id)&&move.PP>0)&&team.some((attacker,other)=>other!==index&&attacker.招式.some(slot=>slot.PP>0&&Dex.moves.get(slot.id).category!=='Status'&&Dex.moves.get(slot.id).target==='allAdjacent')))) add('有守住掩护群攻的双打配合。', '留意搭档守住时另一侧的群攻；先压制攻击手，或用守住应对；地震可利用飞行属性、飘浮免疫。');
  if (ids.has('raindance')) add('会用求雨改变天气。', '雨天水招更强，留意电系的打雷。');
  if (ids.has('sunnyday')) add('会用晴天支援进攻。', '晴天火招更强，日光束无需蓄力。');
  if (ids.has('sandstorm')) add('会用沙暴持续消耗体力。', '留意每回合的额外损伤，岩石、地面和钢属性不受沙暴伤害。');
  if (ids.has('leechseed')) add(ids.has('protect') ? '会用寄生种子配合守住消耗。' : '会用寄生种子持续吸取体力。',
    '换人可以摆脱种子，草属性伙伴免疫种子。');
  if (ids.has('reflect') || ids.has('lightscreen')) add('会架起防护墙降低伤害。',
    '反射壁减轻物攻，光墙减轻特攻，劈瓦可以破墙。');
  if (ids.has('toxic')) add('会用剧毒拖长战斗。', '及时换人，或用毒属性、钢属性伙伴应对。');
  if (moves.some(move => move.status === 'slp')) add('有催眠手段。', '可以准备解眠果，或用不眠特性的伙伴应对。');
  if (ids.has('spikes')) add('会在我方场地撒菱。', '频繁换人会损失体力，飞行属性或飘浮特性可避开撒菱。');
  if (moves.some(move => move.target === 'self' && move.boosts && Object.values(move.boosts).some(value => value > 0))) {
    add('有强化能力的招式。', '留意强化回合，可用黑雾、挑衅或及时压低体力打断。');
  }
  if (!tactics.length && moves.some(move => move.priority > 0 && move.category !== 'Status')) {
    add('有抢先行动的攻击。', '低体力伙伴换入前，先考虑对手的先制招式。');
  }
  return tactics.slice(0, 3);
}

function createBattlePreview(world, encounter, rule, {doubleBattle, blockedReason = ''}) {
  const challenges=require('./league-rematches.cjs');
  const fight=challenges.fights[encounter.hellRematchKey];
  const difficulty = fight?'hell':world.设置.对手难度;
  const team = encounter.队伍.filter(mon => mon.当前HP > 0);
  const roster = (rule.teamLimit ? team.slice(0, rule.teamLimit) : team).map(mon => ({
    uid:mon.uid, id:mon.图鉴编号, name:mon.昵称, level:mon.等级,
    types:speciesById.get(mon.图鉴编号).types.map(type => catalog.types[type] || type)
  }));
  const allowed = new Set(encounter.itemPolicy?.allowed || Object.keys(encounter.itemInventory || {}));
  const items = Object.entries(encounter.itemInventory || {})
    .filter(([id, count]) => count > 0 && allowed.has(id))
    .map(([id, count]) => ({id, name:itemsById.get(id)?.name || id, count}));
  const totalItems = items.reduce((sum, item) => sum + item.count, 0);
  const itemLimit = Math.min(totalItems, encounter.itemPolicy?.maxUses ?? totalItems, rule.itemLimit ?? totalItems);
  const specialRules = fight ? [
    fight.title+' · 对手已锁定为 Lv.'+[...new Set(roster.map(mon=>mon.level))].join(' / ')+'，双方禁用背包。携带物有效。',
    ...(challenges.events[fight.event]?[challenges.events[fight.event].rule]:[])
  ] : [];
  if(!fight && (encounter.forestPractice||encounter.类型==='gym'||encounter.联盟!==undefined)){
    const lead=world.队伍.find(mon=>mon.当前HP>0),foe=team[0];
    if(lead && foe){
      const options=lead.招式.filter(slot=>slot.PP>0).map(slot=>Dex.moves.get(slot.id)).filter(move=>move.basePower && move.category!=='Status');
      const types=speciesById.get(foe.图鉴编号).types;
      const useful=options.find(move=>Dex.getImmunity(move.type,types)&&Dex.getEffectiveness(move.type,types)>0);
      const name=useful&&catalog.moves[useful.id]?.name;
      if(name)specialRules.push('首发对位：'+lead.昵称+'的「'+name+'」克制'+foe.昵称+'的属性。');
      if(encounter.联盟!==undefined)specialRules.push('联盟备战：'+foe.昵称+'的面板速度为 '+foe.能力值.spe+'，己方首发为 '+lead.能力值.spe+'。优先度、道具与场地会改变先后手。');
    }
  }
  if (rule.id === 'tournament-three') specialRules.push('按队伍顺序派出前三只可战伙伴。双方禁用背包，携带物照常生效。');
  specialRules.push(...require('./trail-trial.cjs').previewRules(world));
  return {
    ...(fight?{voice:require('./cast-audio.cjs').battleVoice(world,encounter)?.preview}:{}),
    opponentName:encounter.训练家, difficultyName:fight?'地狱重赛':DIFFICULTY_OPTIONS.find(option => option.id === difficulty)?.label || '原版',
    format:doubleBattle ? '双打' : '单打', ruleName:rule.label, roster,
    items:itemLimit > 0 ? items : [], itemLimit,
    tactics:fight?[{text:fight.plan,advice:fight.counter}]:[...(encounter.tactic?[{text:encounter.tactic}]:[]),...tacticsFor(rule.teamLimit ? team.slice(0, rule.teamLimit) : team, doubleBattle)].slice(0,3), specialRules,
    ...(blockedReason ? {blockedReason} : {})
  };
}

module.exports = {createBattlePreview};
