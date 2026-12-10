'use strict';

const {Dex,catalog}=require('./engine.cjs');
const clone = value => structuredClone(value);
const RIVAL_ROUTE22='rival-route22';
const retaliation=new Set(['counter','mirrorcoat','bide']);
const STARTER_FAMILY = new Map([[1, 1], [2, 1], [3, 1], [4, 4], [5, 4], [6, 4], [7, 7], [8, 7], [9, 7]]);
const COUNTER_STARTER = Object.freeze({ 1: 4, 4: 7, 7: 1 });
const ENCOUNTERS = Object.freeze([
  { id: 'rival-route22', location: 'route22', requiresBadges: 0, requiresFirstRival: true, trainer: '小茂', title: '22号道路：小茂的再战', theme: 'rival', souvenir: 'route22-rival', clue: '小茂记住了这次在22号道路的较量，约好以后还要认真交手。', fixed: [{ speciesId: 16, level: 9 }, { counterStarter: true, level: 9 }] },
  { id: 'rocket-bridge', location: 'route24', requiresBadges: 1, trainer: '火箭队员', title: '金珠桥：火箭队员的拦路战', theme: 'rocket', souvenir: 'rocket-bridge', clue: '你在金珠桥挫败了火箭队员的拦路行动。', fixed: [{ speciesId: 41, level: 15 }, { speciesId: 23, level: 17 }] },
  { id: 'rocket-celadon', location: 'celadon', requiresBadges: 3, trainer: '火箭队干部', title: '玉虹市：火箭队干部的挑战', theme: 'rocket', souvenir: 'rocket-celadon', clue: '玉虹市的火箭队干部记下了这次交手，火箭队的行动暂时受挫。', fixed: [{ speciesId: 109, level: 25 }, { speciesId: 111, level: 27 }] },
  { id: 'silph-showdown', location: 'saffron', requiresBadges: 4, trainer: '小茂', title: '西尔佛公司：小茂的试炼', theme: 'rival', souvenir: 'silph-showdown', clue: '小茂在西尔佛公司的大厅与你认真较量了一场，约好下次再分高下。', fixed: [{ speciesId: 18, level: 35 }, { speciesId: 65, level: 36 }, { counterStarter: true, level: 37 }] },
  { id: 'rocket-moon', location: 'mt-moon', requiresBadges: 1, trainer: '武藏与小次郎', title: '月见山：火箭队的双人拦截', theme: 'rocket', battleProfile: 'rocket-duo', doubles: true, souvenir: 'rocket-moon', clue: '武藏和小次郎在月见山的双人拦截被你击退，扬言玉虹市再见。', fixed: [{ speciesId: 24, level: 16 }, { speciesId: 110, level: 16 } ] },
  { id: 'ash-cerulean', location: 'cerulean', requiresBadges: 2, trainer: '小智', title: '华蓝市：小智的搭档双打', theme: 'trainer', battleProfile: 'ash-friendship', doubles: true, souvenir: 'ash-cerulean', clue: '小智在华蓝市练习了两边同时指挥，准备继续往浅红市旅行。', fixed: [{ speciesId: 25, level: 21 }, { speciesId: 17, level: 20 }, { speciesId: 1, level: 20 } ] },
  { id: 'ash-cinnabar', location: 'cinnabar', requiresBadges: 7, trainer: '小智', title: '红莲岛：小智的大会前双打', theme: 'trainer', battleProfile: 'ash-friendship', doubles: true, souvenir: 'ash-cinnabar', clue: '小智与你完成了红莲岛的大会前双打练习，下次将带着这份经验走向石英大会。', fixed: [{ speciesId: 25, level: 46 }, { speciesId: 6, level: 47 }, { speciesId: 3, level: 46 }, { speciesId: 9, level: 46 } ] },
  { id: 'brock-tunnel', location: 'rock-tunnel', requiresBadges: 2, trainer: '小刚', title: '岩山隧道：小刚的护路练习', theme: 'trainer', battleProfile: 'brock-road', doubles: false, souvenir: 'brock-tunnel', clue: '小刚与你在岩山隧道练习了稳住阵线的指挥，确认伙伴休息后再继续护路。', fixed: [{ speciesId: 74, level: 23 }, { speciesId: 95, level: 25 } ] },
  { id: 'misty-cape', location: 'route25', requiresBadges: 2, trainer: '小霞', title: '25号道路：小霞的海岬双打', theme: 'trainer', battleProfile: 'misty-road', doubles: true, openingMoves: ['raindance','protect'], souvenir: 'misty-cape', clue: '小霞在海岬与你练习了雨天下的双打，约好继续照看沿路的水系伙伴。', fixed: [{ speciesId: 120, level: 23 }, { speciesId: 54, level: 22 }, { speciesId: 121, level: 24 } ] },
  { id: 'erika-road', location: 'route15', requiresBadges: 4, trainer: '莉佳', title: '15号道路：莉佳的晴日练习', theme: 'trainer', battleProfile: 'erika-road', doubles: true, openingMoves: ['sunnyday','protect'], souvenir: 'erika-road', clue: '莉佳在15号道路与你练习了晴天下的配合，收好路边花草后向你道别。', fixed: [{ speciesId: 71, level: 33 }, { speciesId: 114, level: 32 }, { speciesId: 45, level: 34 } ] },
  { id: 'sabrina-focus', location: 'saffron', requiresBadges: 6, trainer: '娜姿', title: '金黄市：娜姿的专注检验', theme: 'trainer', battleProfile: 'sabrina-road', doubles: false, souvenir: 'sabrina-focus', clue: '娜姿在金黄市与你检验了专注与换位的判断，这次是练习，不再颁发道馆徽章。', fixed: [{ speciesId: 64, level: 41 }, { speciesId: 122, level: 41 }, { speciesId: 65, level: 43 } ] },
]);

const ROAD_OPENINGS = {
  "rocket-moon": [
    {
      "speaker": "武藏",
      "portraitId": "trainer_jessie",
      "emotion": "determined",
      "text": "别只盯着阿柏怪！小次郎，这次两边一起上。"
    },
    {
      "speaker": "小次郎",
      "portraitId": "trainer_james",
      "emotion": "determined",
      "text": "双弹瓦斯，先掩护阿柏怪站稳！"
    }
  ],
  "ash-cerulean": [
    {
      "speaker": "小智",
      "portraitId": "trainer_ash",
      "emotion": "determined",
      "text": "皮卡丘，比比鸟！这次我要同时看清你们两边。你准备好搭档了吗？"
    }
  ],
  "ash-cinnabar": [
    {
      "speaker": "小智",
      "portraitId": "trainer_ash",
      "emotion": "determined",
      "text": "快到大会了。皮卡丘、喷火龙，先别急着抢攻，看搭档的节奏！"
    }
  ],
  "brock-tunnel": [
    {
      "speaker": "小刚",
      "portraitId": "brock",
      "emotion": "determined",
      "text": "隧道里不能只顾着往前冲。让伙伴站稳，再看清下一步。"
    }
  ],
  "misty-cape": [
    {
      "speaker": "小霞",
      "portraitId": "misty",
      "emotion": "determined",
      "text": "海风要变了。海星星，先把雨带起来！你会先打断天气，还是先压住搭档？"
    }
  ],
  "erika-road": [
    {
      "speaker": "莉佳",
      "portraitId": "erika",
      "emotion": "determined",
      "text": "晴日里，花草也会改变步调。请留意大食花与蔓藤怪怎样互相留出机会。"
    }
  ],
  "sabrina-focus": [
    {
      "speaker": "娜姿",
      "portraitId": "sabrina",
      "emotion": "determined",
      "text": "你已经拿到徽章。这次我想看，你会坚持第一道指令，还是在局面变化时换一个判断。"
    }
  ]
};
const byId = new Map(ENCOUNTERS.map(item => [item.id, item]));
const souvenirIds = new Set(ENCOUNTERS.map(item => item.souvenir));
const integer = value => Number.isSafeInteger(value) && value >= 1;

function ensure(world) {
  if (!world || typeof world !== 'object') throw new TypeError('需要关都世界状态。');
  if (!world.剧情 || typeof world.剧情 !== 'object' || Array.isArray(world.剧情)) world.剧情 = {};
  const story = world.剧情;
  if (!integer(story.初始御三家编号)) {
    const starter = [...(world.队伍 || []), ...(world.电脑 || [])].find(mon => mon?.uid === 'starter');
    const family = STARTER_FAMILY.get(starter?.图鉴编号);
    if (family) story.初始御三家编号 = family;
  }
  if (!Array.isArray(story.已完成支线对战)) story.已完成支线对战 = [];
  story.已完成支线对战 = [...new Set(story.已完成支线对战.filter(id => byId.has(id)))];
  if (!Array.isArray(story.支线对战纪念品)) story.支线对战纪念品 = [];
  story.支线对战纪念品 = story.支线对战纪念品.filter(item => item && souvenirIds.has(item.id) && typeof item.name === 'string' && typeof item.description === 'string');
  if (!Array.isArray(story.支线剧情线索)) story.支线剧情线索 = [];
  story.支线剧情线索 = story.支线剧情线索.filter(item => item && byId.has(item.id) && typeof item.text === 'string' && integer(item.storyTurn));
  return world;
}

function readyReason(world, encounter) {
  const badges = Array.isArray(world?.训练家?.徽章) ? world.训练家.徽章.length : 0;
  if (world?.剧情?.初始御三家已选 !== true) return '请先选择最初的伙伴。';
  if(encounter.id==='rocket-celadon')return '玉虹干部战已并入阿波罗救援，请从游戏厅货箱事件继续。';
  if(encounter.id==='silph-showdown'&&world.剧情?.关都事件?.标记?.silphCoSafe!==true)return '先救出西尔佛避难层的人，小茂会在安全层等你进行可选练习。';
  if (encounter.requiresFirstRival && world?.剧情?.首次小茂对战已结束 !== true && world?.剧情?.首次击败小茂 !== true && !(world?.剧情?.已击败训练家 || []).includes('小茂')) return '先在真新镇与小茂完成初次对战，才能约他在22号道路再战。';
  if (badges < encounter.requiresBadges) return `需要至少${encounter.requiresBadges}枚徽章。`;
  if (world?.战斗?.状态 !== 'finished') return '请先完成当前遭遇。';
  if (!(world?.队伍 || []).some(mon => Number.isInteger(mon?.当前HP) && mon.当前HP > 0)) return '队伍全员倒下，请先前往宝可梦中心恢复。';
  if (encounter.doubles && world.队伍.filter(mon => mon.当前HP > 0).length < 2) return '这场双打需要两位可出战的伙伴。';
  return '';
}

function options(world) {
  const node = world?.地图?.节点;
  const completed = Array.isArray(world?.剧情?.已完成支线对战) ? world.剧情.已完成支线对战 : [];
  return ENCOUNTERS.filter(item => item.location === node&&item.id!=='rocket-celadon').map(item => {
    const done = completed.includes(item.id);
    const reason = done ? '这场支线对战已经获胜并留下纪念。' : readyReason(world, item);
    return { id: 'special-battle', label: done ? item.title + '（已完成）' : item.title + (item.doubles ? '（双打）' : '（单打）'), enabled: !reason, ...(reason ? { reason } : {}), payload: { encounterId: item.id } };
  });
}

function definition(id) {
  const item = byId.get(id);
  if (!item) return null;
  const { fixed, ...publicData } = item;
  return clone(publicData);
}

function team(world, id) {
  const item = byId.get(id);
  if (!item) throw new Error('没有这场关都支线对战。');
  const rival = COUNTER_STARTER[world?.剧情?.初始御三家编号] || 4;
  return item.fixed.map(mon => ({ speciesId: mon.counterStarter ? rival + (mon.level >= 36 ? 2 : mon.level >= 16 ? 1 : 0) : mon.speciesId, level: mon.level }));
}

function rivalOpeningLine(world,id,turn){
  const progress=world.剧情;
  let text,portraitId='rival_late';
  if(id===RIVAL_ROUTE22){
    portraitId='rival_early';
    text={
      win:'研究所那场你们赢了。我带了两位伙伴来，这回想多试一个打法。',
      lose:'上次你带伙伴走出了研究所。我也换了打法，今天想试试看。你随时可以说晚一点。',
      draw:'研究所最后那招我们收得一样快。这次我想看看你会让谁先上。',
    }[progress?.首次小茂对战结果]||'你也走到这条路了。要看看我们各自练成了什么吗？';
  }else if(id==='silph-showdown'){
    const hit=rivalBattleMemory(world,turn);
    if(hit){
      const move=catalog.moves[hit.moveId].name;
      text='22号道路最后那记'+move+'，我回去想了好几遍。这次换我先试试你的节奏。';
    }else if(progress?.小茂路上战绩?.[RIVAL_ROUTE22]?.result==='lose'){
      text='22号道路那次结束得太匆忙。我还是想和你比，不过这次等你说准备好了再开始。';
    }else text='这里已经安静下来了。你想歇一会儿，或者让我看看你现在怎么指挥伙伴？';
  }else if(id==='indigo-final'){
    const previous=progress?.小茂路上战绩?.['silph-showdown']?.result;
    text=previous==='win'?'西尔佛那场我输了。今天我想听听，你给第一位伙伴下的是什么指令。':
      previous==='lose'?'西尔佛那次已经结束了。我想看看今天站在这里的你们，准备怎么开始。':'';
  }
  return text?{speaker:'小茂',portraitId,emotion:'坚定',text}:null;
}

function apply(world, encounterId, { storyTurn } = {}) {
  const next = ensure(clone(world)), item = byId.get(encounterId);
  if (!item) throw new Error('没有这场关都支线对战。');
  if (next.地图?.节点 !== item.location) throw new Error('当前位置没有这场支线对战。');
  if (next.剧情.已完成支线对战.includes(item.id)) throw new Error('这场支线对战已经完成。');
  const reason = readyReason(next, item);
  if (reason) throw new Error(reason);
  if (!integer(storyTurn)) throw new Error('需要由宿主提供有效的故事回合。');
  const turn = next.地图.轮次 + 1;
  const party = team(next, item.id);
  const rivalLine=rivalOpeningLine(next,item.id,storyTurn);
  next.地图.轮次 = turn;
  next.遭遇 = {
    类型: 'trainer', 训练家: item.trainer, npc: item.trainer, specialId: item.id, theme: item.theme, title: item.title,
    source: 'kanto-side-story', storyTurn,
    doubleBattle:item.doubles === true, singleBattle:item.doubles !== true,
    ...(item.battleProfile ? {battleProfile:item.battleProfile} : {}),
    ...(item.openingMoves ? {openingMoves:item.openingMoves.slice()} : {}),
    ...(rivalLine ? {openingLines:[rivalLine]} : ROAD_OPENINGS[item.id] ? {openingLines:clone(ROAD_OPENINGS[item.id])} : {}),
    队伍: party.map((mon, index) => {
      const set = item.battleProfile && require('./character-battle-profiles.json').rosters[item.battleProfile]?.[mon.speciesId];
      return {speciesId:mon.speciesId, level:mon.level, uid:`special-${item.id}-${turn}-${index}`,
        ...(set ? {moves:set.moves.slice(), heldItem:set.item} : {})};
    }),
  };
  return next;
}

function directMove(move) {
  return move.exists && move.gen <= 3 && move.num > 0 && move.num <= 354 &&
    move.category !== 'Status' && !move.selfdestruct && !retaliation.has(move.id);
}

function finalRivalHit(battle, encounter) {
  if (!battle?.ended || battle.gameType !== 'singles' || battle.winner !== battle.p1.name ||
      battle.p2.name !== encounter.训练家 || !integer(battle.turn) || !Array.isArray(battle.log)) return null;
  const attacker = battle.p1.active[0], target = battle.p2.faintedThisTurn;
  if (!attacker?.hp || attacker.transformed || !target?.fainted || target !== battle.p2.active[0] ||
      battle.p2.pokemonLeft !== 0 || !encounter.队伍.some(mon => mon.uid === target.set.slotId &&
        mon.图鉴编号 === target.baseSpecies.num)) return null;
  const log = battle.log;
  const moveAt = log.findLastIndex(line => line.startsWith('|move|'));
  if (moveAt < 0) return null;
  const [, , user, moveName, foe, ...details] = log[moveAt].split('|');
  const targetIdent = target.getSlot() + target.fullname.slice(2);
  const move = Dex.moves.get(moveName);
  if (details.length || user !== attacker.toString() || foe !== targetIdent ||
      !directMove(move) || !attacker.baseMoveSlots.some(slot => slot.id === move.id)) return null;
  const terminal = [];
  for (let i = moveAt + 1; i < log.length; i++) {
    const line = log[i];
    if (line === '|split|p2') {
      // The private and public entries agree on the target's fainting damage.
      if (i + 2 >= log.length || log[i+1] !== log[i+2]) return null;
      terminal.push(log[i+1]);
      i += 2;
    } else if (line !== '|' && !line.startsWith('|t:|') && !line.startsWith('|debug|')) {
      terminal.push(line);
    }
  }
  const qualifiers = new Set(['-crit','-supereffective','-resisted'].map(kind => '|' + kind + '|' + targetIdent));
  const decisive = ['|-damage|' + targetIdent + '|0 fnt','|faint|' + targetIdent,'|win|' + battle.p1.name];
  if (terminal.length < decisive.length || terminal.slice(0,-3).some(line => !qualifiers.has(line)) ||
      decisive.some((line,i) => terminal.at(i-3) !== line)) return null;
  return {moveId:move.id,attacker:attacker.baseSpecies.num,target:target.baseSpecies.num,battleTurn:battle.turn};
}

function validRivalHit(world, fact) {
  if (!fact || Object.keys(fact).length !== 4 || typeof fact.moveId !== 'string' || !/^[a-z0-9]{1,24}$/.test(fact.moveId) ||
      !integer(fact.battleTurn) || !integer(fact.attacker) || !integer(fact.target)) return false;
  const move = Dex.moves.get(fact.moveId);
  return move.id === fact.moveId && directMove(move) &&
    catalog.species.some(species => species.id === fact.attacker && species.moves.includes(fact.moveId)) &&
    team(world,RIVAL_ROUTE22).some(mon => mon.speciesId === fact.target);
}

function rivalBattleMemory(world, turn) {
  if (!world.剧情?.已完成支线对战?.includes(RIVAL_ROUTE22)) return null;
  const row = world.剧情.支线剧情线索?.find(clue => clue?.id === RIVAL_ROUTE22 &&
    clue.text === byId.get(RIVAL_ROUTE22).clue && integer(clue.storyTurn) && clue.storyTurn <= turn);
  return validRivalHit(world,row?.finalHit) ? {storyTurn:row.storyTurn,...row.finalHit} : null;
}

function onBattleResult(world, { encounterId, result, storyTurn, hostStoryTurn, location, encounter, battle } = {}) {
  ensure(world);
  const item = byId.get(encounterId);
  if (!item || !['win','lose','draw'].includes(result) || world.剧情.已完成支线对战.includes(encounterId)) return world;
  const expected = team(world, encounterId);
  const actual = Array.isArray(encounter?.队伍) ? encounter.队伍 : [];
  if (location !== item.location || encounter?.specialId !== item.id || encounter?.类型 !== 'trainer' || encounter?.训练家 !== item.trainer || encounter?.npc !== item.trainer || encounter?.theme !== item.theme || encounter?.title !== item.title || actual.length !== expected.length || actual.some((mon, index) => mon?.图鉴编号 !== expected[index].speciesId || mon?.等级 !== expected[index].level)) return world;
  if (encounterId === RIVAL_ROUTE22 && integer(hostStoryTurn)) storyTurn = hostStoryTurn;
  if (!integer(storyTurn)) storyTurn = Math.max(1, world.地图?.轮次 || 1);
  if(encounter.source==='kanto-side-story'&&[RIVAL_ROUTE22,'silph-showdown'].includes(encounterId)){
    const results=world.剧情.小茂路上战绩 ||= {};
    results[encounterId]={result,storyTurn};
  }
  if(result!=='win')return world;
  world.剧情.已完成支线对战.push(encounterId);
  world.剧情.支线对战纪念品.push({ id: item.souvenir, name: item.title, description: '支线对战纪念品；仅作旅程收藏，不提供战斗效果。' });
  if (!world.背包 || typeof world.背包 !== 'object') world.背包 = {};
  if (!Array.isArray(world.背包.关键物品)) world.背包.关键物品 = [];
  const keepsakeId = 'special-' + item.souvenir;
  if (!world.背包.关键物品.some(keepsake => keepsake?.id === keepsakeId)) world.背包.关键物品.push({ id: keepsakeId, 名称: item.title + '纪念', 说明: item.clue + ' 仅作旅程收藏，不提供战斗效果。', 类型: '纪念品' });
  const finalHit = encounterId === RIVAL_ROUTE22 && encounter.source === 'kanto-side-story' &&
    integer(encounter.storyTurn) && encounter.storyTurn <= storyTurn && finalRivalHit(battle,encounter);
  world.剧情.支线剧情线索.push({ id: encounterId, text: item.clue, storyTurn,
    ...(finalHit && validRivalHit(world,finalHit) ? {finalHit} : {}) });
  world.剧情.支线剧情线索 = world.剧情.支线剧情线索.slice(-ENCOUNTERS.length);
  return world;
}

function validate(world) {
  const story = world?.剧情;
  if (!story || story.初始御三家编号 !== undefined && ![1, 4, 7].includes(story.初始御三家编号) || !Array.isArray(story.已完成支线对战) || !Array.isArray(story.支线对战纪念品) || !Array.isArray(story.支线剧情线索)) throw new Error('支线对战进度无效。');
  if (new Set(story.已完成支线对战).size !== story.已完成支线对战.length || story.已完成支线对战.some(id => !byId.has(id))) throw new Error('支线对战完成记录无效。');
  if (story.支线对战纪念品.length > ENCOUNTERS.length || story.支线剧情线索.length > ENCOUNTERS.length) throw new Error('支线对战收藏超过上限。');
  for (const id of story.已完成支线对战) {
    if (!story.支线对战纪念品.some(item => item.id === byId.get(id).souvenir) || !story.支线剧情线索.some(item => item.id === id)) throw new Error('已完成支线对战缺少对应纪念记录。');
  }
  const encounter = world.遭遇;
  if (encounter?.specialId !== undefined&&!encounter.storyEventId) {
    const item = byId.get(encounter.specialId), expected = item && team(world, item.id), actual = encounter.队伍 || [];
    const adjusted=['easy','hard','expert','hell','ai'].includes(encounter.难度应用?.level);
    const anchor=encounter.难度应用?.levelAnchor;
    const matched=Number.isInteger(anchor)&&anchor>=1&&anchor<=100;
    const expectedLevel=matched&&expected?(mon=>require('./encounter-balance.cjs').relativeLevel(anchor,mon.level,Math.max(...expected.map(row=>row.level)))):(mon=>mon.level);
    const wrongLocation = world.战斗?.状态 !== 'finished' && world.地图?.节点 !== item?.location;
    if (!item || wrongLocation || encounter.类型 !== 'trainer' || encounter.训练家 !== item.trainer || encounter.npc !== item.trainer || encounter.theme !== item.theme || encounter.title !== item.title || actual.length !== expected.length || actual.some((mon, index) => mon?.图鉴编号 !== expected[index].speciesId || !adjusted&&mon?.等级 !== expectedLevel(expected[index]))) throw new Error('支线对战遭遇资料无效。');
  }
  return true;
}

module.exports = { ensure, options, apply, onBattleResult, rivalBattleMemory, rivalOpeningLine, definitions: () => ENCOUNTERS.map(item => definition(item.id)), team, validate };
