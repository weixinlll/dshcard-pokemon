'use strict';

const {catalog} = require('./engine.cjs');
const {getBattleRules, selectBattleTeam} = require('./battle-rules.cjs');
const speciesById = new Map(catalog.species.map(mon => [mon.id, mon]));
const itemsById = new Map(catalog.items.map(item => [item.id,item]));

const LOCATION = 'route3';
const TITLE = '山路三连战';
const ACTIVE_PHASES = new Set(['draft', 'match', 'intermission']);
const PHASES = new Set(['draft', 'match', 'intermission', 'cleared', 'lost', 'withdrawn']);
const DESCRIPTION = '连续击败三位训练家，体力和招式 PP 延续到下一场。首胜后可补给一次，或走高奖路线。离开3号道路会结束本次连战。';
const ROSTERS = {
  first: {trainer:'捕虫少年',text:'捕虫少年在山路口拦住你，把两颗精灵球放上路边的木桩。先试着稳稳打完这一场，再决定要不要走陡坡。',
    team:[{speciesId:12,moves:['stunspore','gust','confusion']},{speciesId:15,moves:['twineedle','focusenergy','furyattack']}]},
  rest: {trainer:'登山男',text:'登山男在石阶边等你。补给点已经用过了，后面还得留出一场的体力。',
    team:[{speciesId:27,moves:['sandattack','dig','slash']},{speciesId:74,moves:['defensecurl','rockthrow','magnitude']}]},
  press: {trainer:'山路训练家青叶',text:'青叶收起急救箱，示意你走进草木围成的场地。这里没有战间补给，她的伙伴会用寄生种子拖住进攻。',
    team:[{speciesId:1,moves:['leechseed','protect','vinewhip']},{speciesId:43,moves:['sleeppowder','absorb','acid']}]},
  final: {trainer:'山路领队阿岚',text:'阿岚在山路终点抛出精灵球。已经走到这里，把前两场留下的判断用在最后一战吧。',
    team:[{speciesId:58,moves:['bite','ember','roar']},{speciesId:17,moves:['wingattack','quickattack','sandattack']}]}
};

const RENTALS = [
  {speciesId:134, heldItem:'leftovers', moves:['surf','icebeam','toxic','protect']},
  {speciesId:135, heldItem:'magnet', moves:['thunderbolt','bite','thunderwave','substitute']},
  {speciesId:59, heldItem:'charcoal', moves:['flamethrower','extremespeed','bite','sunnyday']},
  {speciesId:3, heldItem:'miracleseed', moves:['razorleaf','sleeppowder','leechseed','protect']},
  {speciesId:123, heldItem:'sharpbeak', moves:['wingattack','slash','swordsdance','quickattack']},
  {speciesId:28, heldItem:'softsand', moves:['earthquake','rockslide','swordsdance','aerialace']}
];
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
const moveName = id => catalog.moves[id]?.name || id;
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
function rentalCandidates() {
  return RENTALS.map((row,index)=>({...row,index,name:speciesById.get(row.speciesId).name,
    moves:row.moves.map(id=>({id,name:moveName(id)})),itemName:itemsById.get(row.heldItem)?.name || row.heldItem}));
}
function rentalParty(world) {
  const record=saved(world);
  return record?.mode==='rental' && Array.isArray(record.rentalTeam) ? record.rentalTeam : [];
}
function isRentalBattle(world) {
  const record=saved(world),match=world?.遭遇?.trailTrial;
  return record?.mode==='rental' && !['draft','withdrawn'].includes(record.phase) && record.rentalTeam?.length===3 && match?.attempt===record.attempt && match.round===record.round;
}
function battleParty(world) { return isRentalBattle(world) && world.战斗?.状态!=='finished' ? rentalParty(world) : world?.队伍 || []; }

function saved(world) { return world?.剧情?.场地服务?.trailTrial; }
function eligible(world) { return world.地图?.节点 === LOCATION && world.训练家?.徽章?.includes('岩石徽章'); }
function bonus(record) { return record?.route === 'press' ? 1800 : 1000; }
function trialRule(record) { return getBattleRules(record?.ruleId); }
function title(record) { return record?.mode==='rental' ? '租借三连战' : record?.ruleId ? trialRule(record).typeName + '属性三连战' : TITLE; }
function eligibleTeam(world, rule) {
  return selectBattleTeam(world.队伍 || [], rule, {typeOf:mon => speciesById.get(mon.图鉴编号).types, isReady:mon => mon.当前HP > 0})
    .filter(mon => mon.当前HP > 0);
}
function battleRuleId(world) {
  if(world.遭遇?.campaignId==='indigo-tournament'&&world.遭遇.battleRuleId==='tournament-three')return 'tournament-three';
  if(world.遭遇?.hellRematchKey)return 'no-items';
  if(world.遭遇?.questDuelId && ['three-mon','standard'].includes(world.遭遇.battleRuleId)) return world.遭遇.battleRuleId;
  const record = saved(world), match = world.遭遇?.trailTrial;
  if (record?.phase==='match' && isRentalBattle(world)) return 'no-items';
  return record?.ruleId && record.phase === 'match' && match?.attempt === record.attempt && match.round === record.round
    ? record.ruleId : world.设置.battleRules;
}
function payload(record, step) { return {step, attempt:record?.attempt || 0, round:record?.round || 0, ...(record?.mode==='rental'&&['draft','intermission'].includes(record.phase)?{revision:record.draftRevision}:{})}; }

function makeRental(record, index) {
  const row=RENTALS[index];
  return require('./mvu.cjs').makeMon(row.speciesId,50,`rental-${record.attempt}-${index}`,{moves:row.moves,heldItem:row.heldItem,
    ivs:{hp:25,atk:25,def:25,spa:25,spd:25,spe:25}});
}

function validate(world) {
  const record = saved(world);
  if (record === undefined) return;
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
    if (!Array.isArray(record.selection) || record.selection.length>3 || new Set(record.selection).size!==record.selection.length ||
      record.selection.some(index=>!Number.isInteger(index)||!RENTALS[index]) || !Number.isSafeInteger(record.draftRevision) || record.draftRevision<0 ||
      !Array.isArray(record.rentalTeam) || (record.phase==='draft' ? record.rentalTeam.length!==0 : record.phase!=='withdrawn' && record.rentalTeam.length!==3) ||
      record.rentalTeam.length && (record.selection.length!==3 || record.rentalTeam.length!==3 || record.rentalTeam.some((mon,i)=>
        mon.uid!==`rental-${record.attempt}-${record.selection[i]}` || mon.图鉴编号!==RENTALS[record.selection[i]].speciesId || mon.等级!==50)) || record.ruleId!==undefined) throw Error('租借队伍记录无效。');
  } else if (record.phase==='draft') throw Error('只有租借连战可以选择候选队伍。');
}

function view(world) {
  if (!eligible(world)) return null;
  const record = saved(world), phase = record?.phase || 'idle';
  let statusText = '三位训练家在山路上等候。通关奖金为1000金币，高奖路线为1800金币。';
  if (phase === 'draft') statusText = `已选${record.selection.length}/3位，选择顺序就是出场顺序。选满后确认开赛；点已选伙伴可撤回。`;
  if (phase === 'match') statusText = `第${record.round}场已准备，已胜${record.wins}场。`;
  if (phase === 'intermission') statusText = record.wins === 1 ?
    '首战获胜。选择补给恢复，或不补给走向更强的对手。' : '已经连胜两场。终点还有最后一位领队。';
  if (phase === 'cleared') statusText = `三场全部获胜，本次通关奖金${record.lastBonus}金币已领取。`;
  if (phase === 'lost') statusText = `本次止步第${record.round}场。${record.mode==='rental'?'租借伙伴已交还领队，可以重新选队报名。':'准备好队伍后可以重新报名。'}`;
  if (phase === 'withdrawn') statusText = record.mode==='rental'?'本次租借连战已结束，可以重新选队报名。':'本次连战已结束。准备好后可以重新报名。';
  return {title:title(record), description:(record?.mode==='rental'?RENTAL_DESCRIPTION:DESCRIPTION) + (record?.ruleId ? ` 本次锁定${trialRule(record).typeName}属性，双属性符合即可；中途调整赛制不会改变本次参赛属性。` : ''), phase, round:record?.round || 0, wins:record?.wins || 0,
    routeName:record?.route === 'press' ? '高奖路线' : record?.route === 'rest' ? '补给路线' : '',
    statusText:statusText+(record?.mode==='rental'&&phase==='intermission'?(record.swapUsed?' 本轮换将机会已使用。':' 继续前可换将一次。新伙伴满状态，其余伙伴保持原样。'):''), clearBonus:bonus(record), clears:record?.clears || 0,
    ...(record?.mode==='rental'?{rental:true,selection:record.selection.map(index=>RENTALS[index].speciesId),
      team:rentalParty(world).map(mon=>({uid:mon.uid,speciesId:mon.图鉴编号,name:mon.昵称,level:mon.等级,hp:mon.当前HP,maxHp:mon.能力值.hp,heldItem:mon.携带道具 || '',itemName:itemsById.get(mon.携带道具)?.name || '无携带物',status:mon.状态 || '',moves:mon.招式.map(move=>({...move,name:moveName(move.id)}))}))}:{})};
}

function options(world) {
  if (!eligible(world)) return [];
  const record = saved(world), out = [], finished = world.战斗?.状态 === 'finished';
  const rule = trialRule(record), rental = record?.mode==='rental' && ACTIVE_PHASES.has(record.phase);
  const minimum = !rental && world.设置.battleMode==='doubles' ? 2 : 1;
  const ready = rental ? rentalParty(world).some(mon=>mon.当前HP>0) :
    eligibleTeam(world, ACTIVE_PHASES.has(record?.phase) ? rule : getBattleRules('standard')).length >= minimum;
  const add = (step, label, description, enabled, reason = '') => out.push({id:'field-trial', label, description,
    payload:payload(record, step), enabled, ...(enabled ? {} : {reason})});
  const reason = !finished ? '请先结束当前遭遇。' : !ready ? `请先恢复至少${minimum===2?'两':'一'}位${record?.ruleId?rule.typeName+'属性':''}伙伴的体力。` : '';
  if (!ACTIVE_PHASES.has(record?.phase)) {
    const selectedRule = getBattleRules(world.设置.battleRules);
    const monoMinimum = world.设置.battleMode === 'doubles' ? 2 : 1;
    const monoReady = selectedRule.monotype && eligibleTeam(world, selectedRule).length >= monoMinimum;
    add('start-rental', '报名租借三连战，六选三', RENTAL_DESCRIPTION, finished, '请先结束当前遭遇。');
    add('start', record ? '重新报名山路三连战' : '报名山路三连战', DESCRIPTION, finished && ready, reason);
    add('start-mono', selectedRule.monotype ? `报名${selectedRule.typeName}属性三连战` : '报名单属性三连战',
      '在对战设置选择单属性队后报名；三场锁定该属性，双属性符合即可，补给与奖金规则相同。',
      finished && Boolean(monoReady), !finished ? '请先结束当前遭遇。' : !selectedRule.monotype ? '请先在对战设置中选择一种单属性队。' :
        `本次${world.设置.battleMode === 'doubles' ? '双打' : '单打'}至少需要${monoMinimum}位可出战的${selectedRule.typeName}属性伙伴。`);
  } else {
    if (record.phase==='draft') {
      for (const candidate of rentalCandidates()) {
        const selected=record.selection.includes(candidate.index), allowed=selected || record.selection.length<3;
        add('pick-'+candidate.index, `${selected?'撤回':'选择'}租借${candidate.name}${selected?'（第'+(record.selection.indexOf(candidate.index)+1)+'位）':''}`,
          `Lv.50 · ${candidate.itemName} · ${candidate.moves.map(move=>move.name).join(' / ')}`, finished && allowed,
          !finished?'请先结束当前遭遇。':'已经选满三位；先撤回一位再换人。');
      }
      add('confirm-rental','确认租借队，开始三连战',record.selection.map(index=>speciesById.get(RENTALS[index].speciesId).name).join(' → '),
        finished && record.selection.length===3, !finished?'请先结束当前遭遇。':'请先选满三位租借伙伴。');
    }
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
    const canWithdraw = finished || world.战斗?.状态 === 'pending' && world.遭遇?.trailTrial?.attempt === record.attempt;
    add('withdraw', '结束本次连战', '保留已取得的战果，通关奖需要三场全部获胜。', canWithdraw, '请先完成正在进行的战斗。');
  }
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

function apply(world, choice, api) {
  if (!eligible(world)) throw Error('取得岩石徽章后，请到3号道路参加山路连战。');
  const current = saved(world), offered = options(world).find(option => option.payload.step === choice.step);
  if (!offered || !offered.enabled || choice.attempt !== offered.payload.attempt || choice.round !== offered.payload.round || choice.revision !== offered.payload.revision) {
    throw Error(offered?.reason || '连战进度已变化，请查看最新赛程。');
  }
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
  if (choice.step==='confirm-rental') {
    current.rentalTeam=current.selection.map(index=>makeRental(current,index));
    prepareMatch(world,current,'first',api);return;
  }
  if (choice.step.startsWith('swap-')) {
    const [,slotText,indexText]=choice.step.split('-'),slot=Number(slotText),index=Number(indexText);
    const outgoing=current.rentalTeam[slot].昵称;
    current.rentalTeam[slot]=makeRental(current,index);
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
  const record = saved(world), match = world.遭遇?.trailTrial;
  if (!record || record.phase !== 'match' || !match || match.attempt !== record.attempt || match.round !== record.round) return 0;
  if (!['win', 'lose', 'draw'].includes(world.战斗?.结果)) return 0;
  if (world.战斗.结果 !== 'win') {
    record.phase = 'lost';
    recordBattleFeedback(world, record.mode==='rental'?'领队收起赛程表，把租借伙伴接回休息。这次到这里，想试别的组合随时可以重新选队。':'领队走来收起赛程表。先照顾好伙伴吧，准备好了随时可以重新报名。');
    return 0;
  }
  record.wins++;
  if (record.wins < 3) {
    record.phase = 'intermission';
    const text = record.wins === 1 ? '捕虫少年收回伙伴，让开山路。你赢了。前面可以去补给点歇一下，也可以直接找青叶打高奖路线。' :
      record.route === 'press' ? '青叶收起精灵球，朝山顶指了指。带着前一场的伤势，你也打赢了我们。最后一场是领队阿岚，留心他的先制攻击。' :
      '登山男让开石阶。补给后的这一场也拿下了，再上去就是领队阿岚。把剩下的体力和招式 PP 留好。';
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

module.exports = {rentalParty, battleParty, isRentalBattle, rentalCandidates, battleRuleId, options, view, apply, validate, leave, onBattleEnd};
