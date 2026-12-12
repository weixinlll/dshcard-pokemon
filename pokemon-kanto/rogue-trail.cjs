'use strict';

const {randomInt} = require('node:crypto');
const {speciesById} = require('./engine.cjs');
const rentals = require('./rental-draft.cjs');
const TITLE = '星落山径';
const ROUNDS = 5;
const DESCRIPTION = '六选三组建租借队，挑战五场单打。前四场获胜各选一枚星屑，再选缓坡或险路。禁用背包，体力和 PP 延续。通关奖 2000 金币，每走一段险路加 400。首次登顶解锁彗星罗盘。离开 3 号道路即结束探险。';
const DAY_BONUS = 800;
const dayNumber = () => Math.floor((Date.now()+8*3600000)/86400000);
const daySeed = day => Math.imul(day,0x9e3779b1)>>>0;
const title = record => record.day===undefined ? TITLE : TITLE+' · 每日星图';
function dailyOffer(state) {
  const claimed=state?.starTrailLastDay>=dayNumber();
  return '每天北京时间零点更新。当天的六位候选、沿途对手和同选法下的星屑相同。'+
    (claimed?'今日首通奖已领，重玩仍有通关奖。':'当天首次通关再得 '+DAY_BONUS+' 金币。');
}
const STOPS = [
  ['捕虫少年小彻',[12,15],'草丛里亮起两点微光。小彻把网藏到身后。“猜猜看，哪一点是星屑，哪一点是我伙伴的眼睛？”'],
  ['登山客岩井',[95,75],'岩井贴着石壁听了一会儿。“石头记得每一场落星。听，它们要把那天的声音还给你了。”'],
  ['观星员小满',[36,40],'一张手绘星图蒙住了路灯。小满眨眨眼。“关了灯，才看得清谁在偷偷往月亮上爬。”'],
  ['巡山员凪',[18,78],'山风把一条红围巾挂在了树梢。凪吹响口哨。“要去追星星，先让我看看你追不追得上风！”'],
  ['化石研究员知树',[139,141],'知树用袖口擦亮一块石头。“这座山以前是海。你脚下的贝壳，可还记得怎么掀起浪花。”'],
  ['背包客青叶',[45,103],'青叶摊开手，掌心那颗星屑居然长了芽。“你带上来的是光，我带上来的是一整个春天。”']
];
const BOSS = ['守峰人弦月',[142,131,149],'最后一枚星屑飞回夜空。弦月合上怀表。“流星划过山顶要三秒。让我的三位伙伴，替你把这一刻留久一点。”'];
// Each card can be taken once. Four picks stay below the EV cap.
const RELICS = [
  {name:'双芒石', text:'全队攻击、特攻各 +8', evs:{atk:64,spa:64}},
  {name:'琥珀甲', text:'全队防御、特防各 +8', evs:{def:64,spd:64}},
  {name:'彗尾羽', text:'全队速度 +15', evs:{spe:120}},
  {name:'月长石', text:'全队最大 HP +15，存活伙伴同步回血', evs:{hp:120}},
  {name:'星泉瓶', text:'全队恢复一半 HP，倒下的伙伴也能复起', heal:0.5, revive:true},
  {name:'清辉铃', text:'解除异常，存活伙伴恢复 40% HP，每招恢复 5 PP', heal:0.4, pp:5},
  {name:'萤石灯', text:'全队速度、最大 HP 各 +7，每招恢复 3 PP', evs:{spe:56,hp:56}, pp:3}
];

// Use independent streams so drawing a team or reopening a menu never rerolls a reward.
function draw(seed, stream, pool, count) {
  let state = (seed ^ Math.imul(stream, 0x9e3779b9)) >>> 0;
  const deck = pool.slice();
  for (let i = 0; i < count; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = i + Math.floor(state / 4294967296 * (deck.length - i));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count);
}
function create(attempt, clears = 0, seed = randomInt(0x100000000)) {
  return {attempt, clears, seed, phase:'draft', round:1, wins:0, route:null, level:50, mode:'rental',
    variant:'rogue', selection:[], draftRevision:0, rentalTeam:[], relics:[], risks:0};
}
const draft = record => draw(record.seed, 1, rentals.pool, 6);
const bonus = record => 2000 + record.risks * 400 + (record.dailyBonus||0);
const stop = (record, round) => round === ROUNDS ? BOSS : draw(record.seed, 2, STOPS, ROUNDS - 1)[round - 1];
const cards = record => draw(record.seed, 2 + record.round, RELICS.filter(card => !record.relics.includes(card.name)), 3);
const picking = record => record.relics.length < record.wins;
const level = (round, risk) => 44 + round * 2 + (risk ? 3 : 0);

function validate(record) {
  const {attempt, clears, seed, mode, round, wins, phase, route, risks, relics, day, dailyBonus} = record;
  const count = (value, max) => Number.isSafeInteger(value) && value >= 0 && value <= max;
  if (day!==undefined && (!count(day,0xffffffff) || daySeed(day)!==seed) ||
      dailyBonus!==undefined && (day===undefined || ![0,DAY_BONUS].includes(dailyBonus)))
    throw Error('每日星图的日期与路线不一致。');
  if (mode !== 'rental' || !count(seed,0xffffffff) ||
      !count(attempt,Number.MAX_SAFE_INTEGER) || !attempt || !count(clears,Number.MAX_SAFE_INTEGER) ||
      !count(round,ROUNDS) || !round || !count(risks,round-1) ||
      ![null,'press','rest'].includes(route) || !['draft','match','intermission','lost','cleared','withdrawn'].includes(phase) ||
      ![round-1,round].includes(wins) || phase==='intermission' && (wins!==round || round===ROUNDS) ||
      phase==='cleared' && wins!==ROUNDS || phase==='match' && wins!==round-1 ||
      !Array.isArray(relics) || ![round-1,Math.min(wins,ROUNDS-1)].includes(relics.length) ||
      new Set(relics).size!==relics.length || relics.some(name=>!RELICS.some(card=>card.name===name))) {
    throw Error('星落山径的行程记录无效。');
  }
  rentals.validate(record,draft(record));
}

function view(record) {
  const {phase, round, wins, seed, relics, selection, route} = record;
  const team = draft(record);
  const statusText = {
    draft:`已选 ${selection.length}/3 位，按选择顺序上场。再次点选可撤回。`,
    match:`第 ${round}/5 战 · ${stop(record, round)[0]}`,
    intermission:picking(record) ? `已胜 ${wins} 场。挑一枚星屑，带到山顶。` : `已获得${relics.at(-1)}，请选择下段山路。`,
    cleared:`五战全胜，走过 ${record.risks} 段险路，领到 ${record.lastBonus} 金币。`,
    lost:`第 ${round} 战止步。租借伙伴已回营。`+(record.day===undefined?'重新报名可遇到新的队伍。':'今天再试，还能见到这六位伙伴。'),
    withdrawn:'你沿着路标回到了营地，租借伙伴已交还。'
  }[phase];
  return {title:title(record), description:DESCRIPTION, variant:'rogue', totalRounds:ROUNDS, seed, relics:[...relics],
    selection:selection.map(index=>team[index].speciesId), statusText, clearBonus:bonus(record),
    routeName:route==='press'?'陡峭星脊':route==='rest'?'月光缓坡':''};
}

function options(record, add, finished) {
  if (record.phase==='intermission') {
    const {round}=record;
    if (picking(record)) {
      cards(record).forEach((card,index)=>add('moon-relic-'+index,card.name,card.text,finished,'请先结束当前遭遇。'));
      return;
    }
    const [trainer, ids] = stop(record,round+1);
    const foes = trainer+' · '+ids.map(id=>speciesById.get(id).name).join('、');
    add('moon-rest','月光缓坡 · 扎营',`存活伙伴恢复 35% HP，解除异常，每招 +3 PP。下战 ${foes}，基准 Lv.${level(round+1,false)}。`,finished,'请先结束当前遭遇。');
    add('moon-press','陡峭星脊 · 奖金 +400',`不补给，对手升 3 级。下战 ${foes}，基准 Lv.${level(round+1,true)}。`,finished,'请先结束当前遭遇。');
  }
}

function grant(record, card) {
  const {stats} = require('./mvu.cjs');
  for (const mon of record.rentalTeam) {
    if (card.evs) {
      for (const [stat, points] of Object.entries(card.evs)) mon.努力值[stat] += points;
      const oldHP = mon.能力值.hp;
      mon.能力值 = stats(mon);
      if (mon.当前HP>0) mon.当前HP += mon.能力值.hp-oldHP;
    }
    if (card.heal && (mon.当前HP>0 || card.revive)) {
      mon.当前HP = Math.min(mon.能力值.hp, mon.当前HP + Math.ceil(card.heal*mon.能力值.hp));
      if (card.pp) mon.状态 = '';
    }
    if (card.pp) for (const move of mon.招式) move.PP = Math.min(move.PP上限, move.PP+card.pp);
  }
}

function apply(world, {step}, {startBattle, describe}) {
  const state = world.剧情.场地服务, record = state.trailTrial;
  const say = text => describe(world,text,{action:'field-trial',text});
  if (step==='start-moon'||step==='start-daily') {
    const day=step==='start-daily'?dayNumber():undefined;
    const next=create((record?.attempt||0)+1,record?.clears,day===undefined?undefined:daySeed(day));
    state.trailTrial=next;
    if (day!==undefined) {
      next.day=day;
      next.dailyBonus=state.starTrailLastDay>=day?0:DAY_BONUS;
      return say('阿岚把今夜的星图压在灯下。“今天上山的人，都从这六位里选。就算走同一条路，带上不同的伙伴，看到的风景也不一样。”');
    }
    return say('阿岚拉开帐篷。六颗租借球在星图上滚来滚去。“山顶有颗星星掉下来了。挑三个旅伴，把碎片送回夜空吧。”');
  }
  if (step==='confirm-rental') {
    const team=draft(record);
    record.rentalTeam=record.selection.map(index=>rentals.make(record,index,team));
  } else if (step.startsWith('moon-relic-')) {
    const card = cards(record)[Number(step.at(-1))];
    grant(record,card);
    record.relics.push(card.name);
    record.draftRevision++;
    return say(`星屑在掌心凝成「${card.name}」。${card.text}。`);
  } else {
    record.route = step==='moon-press'?'press':'rest';
    if (record.route==='press') record.risks++;
    else grant(record,{heal:0.35,pp:3});
    record.round++;
  }
  const {round, attempt, route} = record;
  const [trainer, ids, text] = stop(record,round);
  const team = ids.map(speciesId=>({speciesId,level:level(round,route==='press'),moves:speciesById.get(speciesId).defaultMoves}));
  startBattle(world,{trainer, title:`${title(record)} · ${round===ROUNDS?'首领战':'第'+round+'战'}`, theme:'trainer', fieldEvent:'trail-trial', singleBattle:true, team});
  world.遭遇.trailTrial = {attempt,round};
  record.phase = 'match';
  say(text);
}

function onBattleEnd(world, record) {
  const state = world.剧情.场地服务;
  let text, award = 0;
  if (world.战斗.结果!=='win') {
    record.phase = 'lost';
    text = '阿岚提着灯来接你。租借伙伴在帐篷里睡熟了，星图上留着你走过的路。';
  } else if (++record.wins===ROUNDS) {
    record.phase = 'cleared';
    record.clears++;
    if (record.day!==undefined) {
      if (state.starTrailLastDay>=record.day) record.dailyBonus=0;
      else state.starTrailLastDay=record.day;
    }
    award = Math.min(bonus(record), Math.max(0,9999999-world.训练家.金钱));
    world.训练家.金钱 += award;
    record.lastBonus = award;
    const firstClear=!state.cleared['star-trail'];
    state.cleared['star-trail'] = true;
    text = `弦月让开一步。你手中的星屑在夜空里连成了三位旅伴的轮廓。下山时，阿岚把 ${award} 金币放进你手心。“谢谢你，星星回家了。”`;
    if (record.dailyBonus && award===bonus(record)) text+=' 奖金中含每日星图首通奖 '+DAY_BONUS+' 金币。';
    if (firstClear) text+=' 背包的演出收藏已解锁「星落山径 · 彗星罗盘」。';
  } else {
    record.phase = 'intermission';
    text = `第 ${record.wins} 战获胜。三枚星屑落在脚边，只有一枚能借你力量。`;
  }
  state.lastResult = {action:'field-trial',text};
  world.剧情.剧场 = {地点:world.地图.节点,轮次:world.地图.轮次,角色:'',对白:text};
  return award;
}

module.exports = {TITLE, DESCRIPTION, ROUNDS, title, dailyOffer, create, draft, options, apply, validate, view, onBattleEnd};
