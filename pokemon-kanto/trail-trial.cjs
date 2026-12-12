'use strict';

const {speciesById} = require('./engine.cjs');
const {getBattleRules, selectBattleTeam} = require('./battle-rules.cjs');
const rogue = require('./rogue-trail.cjs');
const rentals = require('./rental-draft.cjs');
const {standard:RENTALS, candidates:rentalCandidates}=rentals;

const LOCATION = 'route3';
const TITLE = '山路三连战';
const ACTIVE_PHASES = new Set(['draft', 'match', 'intermission']);
const PHASES = new Set(['draft', 'match', 'intermission', 'cleared', 'lost', 'withdrawn']);
const DESCRIPTION = '连续击败三位训练家，体力和招式 PP 延续到下一场。首胜后可补给一次，或走高奖路线。离开3号道路会结束本次连战。';
const ROSTERS = {
  first: {trainer:'捕虫少年',text:'捕虫少年把捕虫网倒扣在路标上。网里传来细碎的振翅声。“听见了吗？这儿的风会把鳞粉吹到山顶。想上去，先过我这关！”',
    team:[{speciesId:12,moves:['stunspore','gust','confusion']},{speciesId:15,moves:['twineedle','focusenergy','furyattack']}]},
  rest: {trainer:'登山男',text:'登山男拧紧水壶盖，脚下的碎石滚了两级才停。“喝够了？那就站稳。我的伙伴一跺脚，这段石阶可全都会动。”',
    team:[{speciesId:27,moves:['sandattack','dig','slash']},{speciesId:74,moves:['defensecurl','rockthrow','magnitude']}]},
  press: {trainer:'山路训练家青叶',text:'青叶合上急救箱，从你鞋带上摘下一粒带刺的种子。“走陡坡的人都赶时间。可只要让我的寄生种子扎下根，拖得越久，你就越吃亏。”',
    team:[{speciesId:1,moves:['leechseed','protect','vinewhip']},{speciesId:43,moves:['sleeppowder','absorb','acid']}]},
  final: {trainer:'山路领队阿岚',text:'山顶的风把一点鳞粉送到阿岚掌心。他朝山脚挥挥手，捕虫少年举起网来回应。“到了。最后这段路，看看谁能抢到先手！”',
    team:[{speciesId:58,moves:['bite','ember','roar']},{speciesId:17,moves:['wingattack','quickattack','sandattack']}]}
};

const RENTAL_ROSTERS = {
  first:[{speciesId:12,moves:['psychic','sleeppowder','gigadrain','silverwind']},
    {speciesId:15,moves:['twineedle','sludgebomb','agility','brickbreak']},
    {speciesId:18,moves:['wingattack','quickattack','featherdance','steelwing']}],
  rest:[{speciesId:28,moves:['earthquake','rockslide','slash','sandattack']},
    {speciesId:75,moves:['rockslide','earthquake','defensecurl','tackle']},
    {speciesId:67,moves:['brickbreak','rockslide','bulkup','seismictoss']}],
  press:[{speciesId:3,moves:['leechseed','protect','razorleaf','sleeppowder']},
    {speciesId:71,moves:['sludgebomb','razorleaf','sleeppowder','swordsdance']},
    {speciesId:103,moves:['psychic','gigadrain','reflect','stunspore']}],
  final:[{speciesId:59,moves:['flamethrower','extremespeed','bite','sunnyday']},
    {speciesId:18,moves:['wingattack','quickattack','steelwing','featherdance']},
    {speciesId:131,moves:['surf','icebeam','bodyslam','confuseray']}]
};
const RENTAL_DESCRIPTION = '从六位50级候选中按出场顺序选三位，进行单打三连战。双方禁用背包道具，携带物照常生效；体力、异常状态、携带物和 PP 延续。整轮可在胜场间隙换将一次，新伙伴以完整状态接替原位置，其余伙伴状态保留。首胜后可补给一次或走高奖路线；对手50级起，按所选难度调整。原有队伍不参战、不获经验、不消耗物品，离开3号道路会结束本次连战。';
const ROSTER_NAMES=Object.fromEntries(Object.entries(ROSTERS).map(([id,roster])=>[id,{
  standard:roster.team.map(mon=>speciesById.get(mon.speciesId).name).join('、'),
  rental:RENTAL_ROSTERS[id].map(mon=>speciesById.get(mon.speciesId).name).join('、')
}]));
function matchLevel(record, round, route=record.route) {
  return Math.min(100,record.level+round-1+(route==='press'?2:0));
}
function nextOpponent(record, rosterId, round, route=record.route) {
  return `下一场：${ROSTERS[rosterId].trainer}，${ROSTER_NAMES[rosterId][record.mode==='rental'?'rental':'standard']}，基准Lv.${matchLevel(record,round,route)}；实际强度按所选难度调整。`;
}
function rentalParty(world) {
  const record=saved(world);
  return record?.mode==='rental' && Array.isArray(record.rentalTeam) ? record.rentalTeam : [];
}
function currentMatch(world) {
  const record=saved(world),match=world.遭遇?.trailTrial;
  return match && record && record.attempt===match.attempt && record.round===match.round ? record : null;
}
function isRentalBattle(world) {
  const record=currentMatch(world);
  return record?.mode==='rental' && !['draft','withdrawn'].includes(record.phase) && record.rentalTeam?.length===3;
}
function battleParty(world) { return isRentalBattle(world) && world.战斗?.状态!=='finished' ? rentalParty(world) : world?.队伍 || []; }

function saved(world) { return world?.剧情?.场地服务?.trailTrial; }
function eligible(world) { return world.地图?.节点 === LOCATION && world.训练家?.徽章?.includes('岩石徽章'); }
function bonus(record) { return record?.route === 'press' ? 1800 : 1000; }
function trialRule(record) { return getBattleRules(record?.ruleId); }
function title(record) {
  if (record?.variant==='rogue') return rogue.title(record);
  if (record?.mode==='rental') return '租借三连战';
  return record?.ruleId ? trialRule(record).typeName + '属性三连战' : TITLE;
}
function previewRules(world) {
  const record=currentMatch(world);
  if (record?.phase!=='match') return [];
  const rules=[];
  if (record.mode==='rental') rules.push('租借队六选三，固定单打，双方禁用背包。原有队伍在营地休息。');
  if (record.ruleId) rules.push(`本轮只派出${trialRule(record).typeName}属性的伙伴，中途更改设置不会改变报名属性。`);
  const expedition=record.variant==='rogue'?rogue.view(record):null;
  const total=expedition?.totalRounds||3;
  rules.push(`${title(record)} · 第${record.round}场 · 已胜${record.wins}/${total}场。体力和招式 PP 延续到下一场。`);
  if (expedition) {
    if (expedition.relics.length) rules.push('星屑印记 · '+expedition.relics.join('、'));
    rules.push(`走完星落山径可获 ${expedition.clearBonus} 金币，首次通关解锁「彗星罗盘」。`);
  } else if (record.route) {
    rules.push((record.route==='press'?'高奖路线':'补给路线')+`，三场全胜可获${bonus(record)}金币，途中不再补给。`);
  } else rules.push('首胜后可选择补给一次，或保留伤势和 PP 进入高奖路线。');
  if (record.round===total) rules.push('这是最后一场，获胜后领取通关奖金。');
  return rules;
}
function eligibleTeam(world, rule) {
  return selectBattleTeam(world.队伍 || [], rule, {typeOf:mon => speciesById.get(mon.图鉴编号).types, isReady:mon => mon.当前HP > 0})
    .filter(mon => mon.当前HP > 0);
}
function battleRuleId(world) {
  if(world.遭遇?.campaignId==='indigo-tournament'&&world.遭遇.battleRuleId==='tournament-three')return 'tournament-three';
  if(world.遭遇?.hellRematchKey)return 'no-items';
  if(world.遭遇?.questDuelId && ['three-mon','standard'].includes(world.遭遇.battleRuleId)) return world.遭遇.battleRuleId;
  const record = currentMatch(world);
  const selected = world.设置.battleRules;
  if (record?.phase !== 'match') return selected;
  if (record.mode === 'rental') return 'no-items';
  // Only the dedicated monotype bracket locks an element for all three rounds.
  return record.ruleId || (getBattleRules(selected).monotype ? 'standard' : selected);
}
function payload(record, step) { return {step, attempt:record?.attempt || 0, round:record?.round || 0, ...(record?.mode==='rental'&&['draft','intermission'].includes(record.phase)?{revision:record.draftRevision}:{})}; }

function validate(world) {
  const record = saved(world);
  if (record === undefined) return;
  if (record?.variant==='rogue') return rogue.validate(record);
  if (!record || !PHASES.has(record.phase) || !Number.isSafeInteger(record.attempt) || record.attempt < 1 ||
    !Number.isInteger(record.round) || record.round < 1 || record.round > 3 ||
    !Number.isInteger(record.wins) || record.wins < 0 || record.wins > 3 ||
    !Number.isSafeInteger(record.clears) || record.clears < 0 ||
    !Number.isInteger(record.level) || record.level < 12 || record.level > 97 ||
    ![null, 'rest', 'press'].includes(record.route) ||
    record.ruleId !== undefined && !getBattleRules(record.ruleId).monotype) throw Error('山路连战记录无效。');
  if (record.mode!==undefined && record.mode!=='rental') throw Error('山路连战模式无效。');
  if (record.mode==='rental') {
    if (record.swapUsed !== undefined && typeof record.swapUsed !== 'boolean') throw Error('租借换将记录无效。');
    rentals.validate(record,RENTALS);
  } else if (record.phase==='draft') throw Error('只有租借连战可以选择候选队伍。');
}

function classicView(record,phase) {
  let statusText = '阿岚把路牌转向你。“想和老搭档一起上山，就走三连战。想试试新搭档？挑三颗租借球，沿着星屑走到第五层。”';
  if (phase === 'draft') statusText = `已选${record.selection.length}/3位，选择顺序就是出场顺序。选满后确认开赛；点已选伙伴可撤回。`;
  if (phase === 'match') statusText = `第${record.round}场已准备，已胜${record.wins}场。`;
  if (phase === 'intermission') statusText = record.wins === 1 ?
    '首战获胜。选择补给恢复，或不补给走向更强的对手。' : '已经连胜两场。终点还有最后一位领队。';
  if (phase === 'cleared') statusText = `三场全部获胜，本次通关奖金${record.lastBonus}金币已领取。`;
  if (phase === 'lost') statusText = `本次止步第${record.round}场。${record.mode==='rental'?'租借伙伴已交还领队，可以重新选队报名。':'准备好队伍后可以重新报名。'}`;
  if (phase === 'withdrawn') statusText = record.mode==='rental'?'本次租借连战已结束，可以重新选队报名。':'本次连战已结束。准备好后可以重新报名。';
  return {title:title(record), description:(record?.mode==='rental'?RENTAL_DESCRIPTION:DESCRIPTION) + (record?.ruleId ? ` 本次锁定${trialRule(record).typeName}属性，双属性符合即可；中途调整赛制不会改变本次参赛属性。` : ''),
    routeName:record?.route === 'press' ? '高奖路线' : record?.route === 'rest' ? '补给路线' : '',
    statusText:statusText+(record?.mode==='rental'&&phase==='intermission'?(record.swapUsed?' 本轮换将机会已使用。':' 继续前可换将一次。新伙伴满状态，其余伙伴保持原样。'):''), clearBonus:bonus(record),totalRounds:3,
    ...(record?.mode==='rental'?{selection:record.selection.map(index=>RENTALS[index].speciesId)}:{})};
}

function view(world) {
  if (!eligible(world)) return null;
  const record=saved(world),phase=record?.phase||'idle';
  const data=record?.variant==='rogue'?rogue.view(record):classicView(record,phase);
  if(record?.mode==='rental'){
    data.rental=true;
    data.team=rentalParty(world).map(rentals.describe);
  }
  return {...data,phase,round:record?.round||0,wins:record?.wins||0,clears:record?.clears||0};
}

function options(world) {
  if (!eligible(world)) return [];
  const record = saved(world), out = [], finished = world.战斗?.状态 === 'finished';
  const rule = trialRule(record), rental = record?.mode==='rental' && ACTIVE_PHASES.has(record.phase);
  const minimum = !rental && world.设置.battleMode==='doubles' ? 2 : 1;
  const ready = rental ? rentalParty(world).some(mon=>mon.当前HP>0) :
    eligibleTeam(world, ACTIVE_PHASES.has(record?.phase) ? rule : getBattleRules('standard')).length >= minimum;
  const add = (step, label, description, enabled, reason = '',candidate) => out.push({id:'field-trial', label, description,
    payload:payload(record, step), enabled, ...(enabled ? {} : {reason}), ...(candidate?{candidate}:{})});
  const reason = !finished ? '请先结束当前遭遇。' : !ready ? `请先恢复至少${minimum===2?'两':'一'}位${record?.ruleId?rule.typeName+'属性':''}伙伴的体力。` : '';
  if (!ACTIVE_PHASES.has(record?.phase)) {
    add('start-moon', '星落山径 · 随机五连战', rogue.DESCRIPTION, finished, '请先结束当前遭遇。');
    const selectedRule = getBattleRules(world.设置.battleRules);
    const monoReady = selectedRule.monotype && eligibleTeam(world, selectedRule).length >= minimum;
    add('start-daily', '每日星图 · 固定路线', rogue.dailyOffer(world.剧情.场地服务), finished, '请先结束当前遭遇。');
    add('start-rental', '报名租借三连战，六选三', RENTAL_DESCRIPTION, finished, '请先结束当前遭遇。');
    add('start', record ? '重新报名山路三连战' : '报名山路三连战', selectedRule.monotype ? '普通组不限属性。'+DESCRIPTION : DESCRIPTION, finished && ready, reason);
    add('start-mono', selectedRule.monotype ? `报名${selectedRule.typeName}属性三连战` : '报名单属性三连战',
      '在对战设置选择单属性队后报名；三场锁定该属性，双属性符合即可，补给与奖金规则相同。',
      finished && Boolean(monoReady), !finished ? '请先结束当前遭遇。' : !selectedRule.monotype ? '请先在对战设置中选择一种单属性队。' :
        `本次${world.设置.battleMode === 'doubles' ? '双打' : '单打'}至少需要${minimum}位可出战的${selectedRule.typeName}属性伙伴。`);
    return out;
  }
  if (record.phase==='draft') {
    rentals.options(record,record.variant==='rogue'?rogue.draft(record):RENTALS,add,finished);
  } else if (record.variant==='rogue') rogue.options(record,add,finished);
  else {
    if (record.mode==='rental' && record.phase==='intermission' && !record.swapUsed) {
      const candidates=rentalCandidates();
      for (const [slot,mon] of rentalParty(world).entries()) for (const candidate of candidates) {
        if (record.selection.includes(candidate.index)) continue;
        add(`swap-${slot}-${candidate.index}`, `换将：${mon.昵称} → ${candidate.name}`,
          `接替第${slot+1}位 · Lv.50 · ${candidate.itemName} · ${candidate.moves.map(move=>move.name).join(' / ')}`, finished,
          '请先结束当前遭遇。');
      }
    }
    if (record.phase === 'intermission' && record.wins === 1) {
      add('rest', '在山路补给，再战登山男', '本次仍能参赛的伙伴恢复一半最大体力，每招恢复3 PP。通关奖1000金币。'+nextOpponent(record,'rest',2,'rest'), finished && ready, reason);
      add('press', '不补给，挑战青叶的高奖路线', '保留现有伤势和 PP，对手等级更高。通关奖1800金币。'+nextOpponent(record,'press',2,'press'), finished && ready, reason);
    }
    if (record.phase === 'intermission' && record.wins === 2) {
      add('final', '挑战山路领队，完成第三战', `本场获胜可领取${bonus(record)}金币通关奖。`+nextOpponent(record,'final',3), finished && ready, reason);
    }
  }
  const canWithdraw = finished || world.战斗?.状态 === 'pending' && currentMatch(world);
  add('withdraw', '结束本次连战', '本轮进度到此为止，全胜后才能领取通关奖。', Boolean(canWithdraw), '请先完成正在进行的战斗。');
  return out;
}

function prepareMatch(world, record, rosterId, {startBattle, describe}) {
  const roster = ROSTERS[rosterId], team = record.mode==='rental' ? RENTAL_ROSTERS[rosterId] : roster.team;
  const level = matchLevel(record,record.round);
  startBattle(world, {trainer:roster.trainer, title:`${title(record)} · 第${record.round}场`, theme:'trainer',
    fieldEvent:'trail-trial', ...(record.mode==='rental'?{singleBattle:true}:{}), team:team.map(mon => ({...mon, level}))});
  world.遭遇.trailTrial = {attempt:record.attempt, round:record.round};
  record.phase = 'match';
  describe(world, roster.text, {action:'field-trial', text:roster.text});
}

function resolveChoice(world, choice) {
  if (!eligible(world)) throw Error('取得岩石徽章后，请到3号道路参加山路连战。');
  const offered = options(world).find(option => option.payload.step === choice.step);
  if (!offered?.enabled || choice.attempt !== offered.payload.attempt || choice.round !== offered.payload.round || choice.revision !== offered.payload.revision) {
    throw Error(offered?.reason || '连战进度已变化，请查看最新赛程。');
  }
  return offered;
}

function apply(world, choice, api) {
  resolveChoice(world,choice);
  const current=saved(world);
  if (choice.step==='start-rental') {
    const record={attempt:(current?.attempt || 0)+1,phase:'draft',round:1,wins:0,route:null,level:50,clears:current?.clears || 0,
      mode:'rental',selection:[],draftRevision:0,rentalTeam:[]};
    world.剧情.场地服务.trailTrial=record;
    const text='阿岚打开六颗租借球，逐一说明配招和携带物：“按出场顺序挑三位。你的伙伴在旁边休息，这次只用租借队。”';
    api.describe(world,text,{action:'field-trial',text});return;
  }
  if (choice.step.startsWith('pick-')) {
    const index=Number(choice.step.slice(5)),at=current.selection.indexOf(index);
    if(at<0) current.selection.push(index);else current.selection.splice(at,1);
    current.draftRevision++;return;
  }
  if (choice.step==='start-moon'||choice.step==='start-daily'||
      current?.variant==='rogue'&&ACTIVE_PHASES.has(current.phase)&&choice.step!=='withdraw') {
    return rogue.apply(world,choice,api);
  }
  if (choice.step==='confirm-rental') {
    current.rentalTeam=current.selection.map(index=>rentals.make(current,index));
    prepareMatch(world,current,'first',api);return;
  }
  if (choice.step.startsWith('swap-')) {
    const [,slotText,indexText]=choice.step.split('-'),slot=Number(slotText),index=Number(indexText);
    const outgoing=current.rentalTeam[slot].昵称;
    current.rentalTeam[slot]=rentals.make(current,index);
    current.selection[slot]=index;
    current.swapUsed=true;
    current.draftRevision++;
    const text=`阿岚接回${outgoing}，把${current.rentalTeam[slot].昵称}的租借球交给你：“还是第${slot+1}位。这次换将用过了，后面就靠你们三位配合。”其余伙伴的体力、状态和招式PP保持原样。`;
    api.describe(world,text,{action:'field-trial',text});return;
  }
  if (choice.step === 'start' || choice.step === 'start-mono') {
    const rule = getBattleRules(choice.step === 'start-mono' ? world.设置.battleRules : 'standard');
    const level = Math.max(...eligibleTeam(world, rule).map(mon => mon.等级));
    const record = {attempt:(current?.attempt || 0) + 1, phase:'match', round:1, wins:0, route:null,
      level:Math.max(12, Math.min(97, level)), clears:current?.clears || 0, ...(rule.monotype ? {ruleId:rule.id} : {})};
    world.剧情.场地服务.trailTrial = record;
    prepareMatch(world, record, 'first', api);
    return;
  }
  if (choice.step === 'withdraw') {
    current.phase = 'withdrawn';
    if (world.战斗.状态 === 'pending') {
      world.遭遇 = null;
      world.战斗 = {轮次:world.地图.轮次, 状态:'finished', 结果:'', 摘要:'你结束了本次山路连战。', 操作序号:0};
    }
    const text = '领队收起赛程表。你可以带着伙伴继续赶路，准备好再来报名。';
    api.describe(world, text, {action:'field-trial', text});
    return;
  }
  if (choice.step === 'rest' || choice.step === 'press') {
    current.route = choice.step;
    current.round = 2;
    if (choice.step === 'rest') {
      for (const mon of (current.mode==='rental'?rentalParty(world).filter(mon=>mon.当前HP>0):eligibleTeam(world,trialRule(current)))) {
        mon.当前HP = Math.min(mon.能力值.hp, mon.当前HP + Math.ceil(mon.能力值.hp / 2));
        for (const move of mon.招式) move.PP = Math.min(move.PP上限, move.PP + 3);
      }
    }
    prepareMatch(world, current, choice.step, api);
    return;
  }
  current.round = 3;
  prepareMatch(world, current, 'final', api);
}

function onBattleEnd(world) {
  const record = currentMatch(world);
  if (record?.phase !== 'match') return 0;
  if (!['win', 'lose', 'draw'].includes(world.战斗?.结果)) return 0;
  if (record.variant==='rogue') return rogue.onBattleEnd(world,record);
  if (world.战斗.结果 !== 'win') {
    record.phase = 'lost';
    recordBattleFeedback(world, record.mode==='rental'?'领队收起赛程表，把租借伙伴接回休息。这次到这里，想试别的组合随时可以重新选队。':'领队走来收起赛程表。先照顾好伙伴吧，准备好了随时可以重新报名。');
    return 0;
  }
  record.wins++;
  if (record.wins < 3) {
    record.phase = 'intermission';
    const text = record.wins === 1 ? '捕虫少年取下网，露出两支箭头。“石阶那边有水喝，能补体力和 PP。陡坡上是青叶，没得歇，通关奖金多八百。你走哪条？”' :
      record.route === 'press' ? '青叶让开藤蔓，山顶就在眼前。“连补给都没用就赢了我……小心阿岚，他最擅长在你出手前抢攻。”' :
      '登山男捡起滚落的碎石，垒在路旁的小石堆上。“第二场也过了。瞧，上面那堆是阿岚垒的。小心他的先制招式！”';
    recordBattleFeedback(world, text);
    return 0;
  }
  record.phase = 'cleared';
  record.clears++;
  const award = Math.min(bonus(record), Math.max(0, 9999999 - world.训练家.金钱));
  world.训练家.金钱 += award;
  record.lastBonus = award;
  recordBattleFeedback(world, `阿岚收回最后一只伙伴，把${award}金币交到你手里。三场全胜，${record.mode==='rental'?'租借伙伴已经交还领队，你的队伍一直在场边休息。':'这是你和伙伴一起走完这段山路的奖金。'}`);
  return award;
}

function recordBattleFeedback(world, text) {
  world.剧情.场地服务.lastResult = {action:'field-trial', text};
  world.剧情.剧场 = {地点:world.地图.节点, 轮次:world.地图.轮次, 角色:'', 对白:text};
}

function leave(world, from, to) {
  const record = saved(world);
  if (from === LOCATION && to !== from && record && ACTIVE_PHASES.has(record.phase)) record.phase = 'withdrawn';
}

module.exports = {rentalParty, battleParty, isRentalBattle, rentalCandidates, battleRuleId, previewRules, title, options, resolveChoice, view, apply, validate, leave, onBattleEnd};
