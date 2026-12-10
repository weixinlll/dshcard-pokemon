'use strict';

const quests = [...require('./public/data/character-duel-quests.json'),...require('./public/data/deep-quests.json').filter(quest=>quest.duel).map(quest=>({...quest,questKind:'deep'}))];
const questRecord=(world,quest)=>world.委托?.[quest?.questKind==='deep'?'深度记录':'记录']?.[quest?.id];
const byId = new Map(quests.map(quest => [quest.id, quest]));
const profiles = require('./character-battle-profiles.cjs');

function preparation(world, quest, turn) {
  const record = questRecord(world,quest);
  if (!record || !['active', 'ready'].includes(record.status)) return null;
  return quest.questKind==='deep'?require('./quest-scenes.cjs').deepPreparation(world,quest.id,record,turn):require('./quest-scenes.cjs').ordinaryCompletion(world, quest.id, record, turn);
}

function battlePartner(record, field, turn) {
  return record?.duelPartner?.turn <= turn ? record.duelPartner : field?.partner;
}

function isOpponent(quest,name){
  return name===quest.duel.trainer || (quest.id==='route1-youngster-first-call' && name==='短裤小子');
}

function completed(world, quest, record, storyTurn = Number.MAX_SAFE_INTEGER) {
  const receipt = record.duelReceipt;
  return Boolean(receipt?.result === 'win' && receipt.acceptedTurn === record.acceptedTurn &&
    isOpponent(quest,receipt.trainer) && typeof receipt.battleId === 'string' &&
    receipt.partnerParticipated === true && !(receipt.turn > storyTurn));
}

function options(world, {storyTurn = Number.MAX_SAFE_INTEGER} = {}) {
  if (world.战斗?.状态 !== 'finished') return [];
  return quests.flatMap(quest => {
    const record = questRecord(world,quest);
    if (quest.location !== world.地图?.节点 || !record || record.status === 'completed' || completed(world, quest, record, storyTurn)) return [];
    const field = preparation(world, quest, storyTurn);
    if (!field) return [];
    const doubles = quest.duel.doubles === true || field.choices.includes('doubles');
    const agreed = battlePartner(record, field, storyTurn);
    const partner = world.队伍.find(mon => mon.uid === agreed.uid);
    const needsSecond = doubles && world.队伍.filter(mon => mon.当前HP > 0).length < 2;
    let reason = '', needsHealing = false, replacements = [];
    if (!partner) {
      if (world.电脑.some(mon => mon.uid === agreed.uid)) reason = `先从电脑把约定出战的${agreed.name}带回队伍。`;
      else if (world.经典设施?.daycare?.parents?.includes(agreed.uid)) reason = `先从培育屋领回约定出战的${agreed.name}。`;
      else {
        replacements = world.队伍.filter(mon => mon.当前HP > 0).map(mon => ({
          id: 'quest-duel-rebind', label: `改由${mon.闪光 ? '闪光' : ''}${mon.昵称}首发`, enabled: true,
          payload: {questId: quest.id, partnerUid: mon.uid}
        }));
        reason = `约定出战的${agreed.name}已经离队。` + (replacements.length ? '选一位队伍里的伙伴接替它。' : '先让一位队伍里的伙伴恢复体力。');
        needsHealing = !replacements.length;
      }
    } else if (partner.当前HP === 0) {
      reason = `${partner.昵称}已经倒下，先让它恢复体力。`;
      needsHealing = true;
    } else if (needsSecond) {
      reason = '这场双打需要两位可出战的伙伴。';
      needsHealing = world.队伍.length > 1;
    }
    const action = record.duelReceipt ? '再打一场' : '开始';
    return [{id: 'quest-duel-battle', label: `与${quest.duel.trainer}${action}${doubles ? '双打' : '单打'}：${quest.title}`,
      enabled: !reason, ...(reason ? {reason} : {}), ...(needsHealing ? {needsHealing} : {}), payload: {questId: quest.id}}, ...replacements];
  });
}

function prepare(world, questId, storyTurn) {
  const quest = byId.get(questId);
  if (!Number.isSafeInteger(storyTurn) || storyTurn < 1) throw new Error('需要有效的故事回合。');
  const option = options(world, {storyTurn}).find(row => row.id === 'quest-duel-battle' && row.payload.questId === questId);
  if (!quest || !option?.enabled) throw new Error(option?.reason || '请先完成这场角色对战的战前约定。');
  const next = structuredClone(world);
  const field = preparation(world, quest, storyTurn);
  const agreed = battlePartner(questRecord(world,quest), field, storyTurn);
  const doubles = quest.duel.doubles === true || field.choices.includes('doubles');
  const partnerIndex = next.队伍.findIndex(mon => mon.uid === agreed.uid);
  const [partner] = next.队伍.splice(partnerIndex, 1);
  next.队伍.unshift(partner);
  const badges = next.训练家.徽章.length;
  const level = quest.duel.baseLevel + Math.max(0, badges - quest.duel.badges) * 3;
  const round = next.地图.轮次 + 1;
  const makeMon = require('./mvu.cjs').makeMon;
  const {lead,move,moves}=quest.duel.openings?.[field.choices[0]]||{};
  const openingMove=doubles?null:move,openingMoves=doubles?moves:null;
  const team = lead ? [lead, ...quest.duel.team.filter(id => id !== lead)] : quest.duel.team;
  const shortLength=profiles.questTeamLength(quest.id,badges) || quest.duel.shortTeamSize;
  const shortTeam=shortLength&&!(quest.id==='red-seventh-island-pause'&&field.choices[0]==='ask')
    ? team.slice(0,shortLength) : team;
  const roster = shortTeam.map((id, index) => {
    const mon = makeMon(id, Math.min(100, level), `quest-duel-${quest.id}-${round}-${index}`, profiles.questMemberSet(quest.id,id,badges));
    const opening = openingMoves?.[index] || (index===0 ? openingMove : null);
    if (opening && !mon.招式.some(move => move.id === opening)) {
      const pp = require('./engine.cjs').catalog.moves[opening].pp;
      mon.招式 = [...mon.招式.slice(0,3),{id:opening,PP:pp,PP上限:pp}];
    }
    return mon;
  });
  const openingLines = questId === 'jessie-two-spotlights' ? [
    {speaker:'武藏',portraitId:'trainer-jessie',outfitKey:'pose-spotlights',emotion:'determined',text:field.choices[0]==='lead'
      ? '阿柏怪，听我的手势，两边一起打！'
      : '阿柏怪，先守住。小次郎，头一拍归你。'},
    ...(field.choices.includes('quiet-doubles')?[]:[
      {speaker:'小次郎',portraitId:'trainer-james',emotion:'认真',text:'灯摆好了！这次请留意我们两边。'}
    ])
  ] : null;
  next.地图.轮次 = round;
  next.遭遇 = {类型: 'trainer', 训练家: quest.duel.trainer, npc: quest.duel.trainer,
    questDuelId: quest.id, questAcceptedTurn: questRecord(next,quest).acceptedTurn,
    questPartnerUid: agreed.uid, chapterTeam:true, doubleBattle: doubles, singleBattle: !doubles,
    ...(quest.duel.shortTeamSize ? {battleRuleId:shortTeam.length===3?'three-mon':'standard'} : {}),
    ...(openingMove ? {openingMove} : {}),
    ...(openingMoves ? {openingMoves} : {}),
    ...(openingLines ? {openingLines} : {}),
    theme: quest.duel.theme, title: quest.title,
    队伍: roster};
  next.战斗 = {轮次: round, 状态: 'pending', 结果: '', 摘要: `${quest.duel.trainer}确认了战前约定，准备正式交手。`, 操作序号: 0};
  return next;
}

function rebind(world, {questId, partnerUid}, storyTurn) {
  if (!Number.isSafeInteger(storyTurn) || storyTurn < 1) throw new Error('需要有效的故事回合。');
  const option = options(world, {storyTurn}).find(row => row.id === 'quest-duel-rebind' &&
    row.payload.questId === questId && row.payload.partnerUid === partnerUid);
  if (!option) throw new Error('只能在原地请一位可出战的伙伴接替已经离队的伙伴。');
  const quest=byId.get(questId),mon = world.队伍.find(row => row.uid === partnerUid);
  questRecord(world,quest).duelPartner = {uid:mon.uid, name:mon.昵称, speciesId:mon.图鉴编号, shiny:mon.闪光===true, turn:storyTurn};
}

function onBattleResult(world, record, storyTurn) {
  const encounter = world.遭遇;
  const quest = byId.get(encounter?.questDuelId);
  const saved = quest && questRecord(world,quest);
  const battle = record.battle;
  if (!saved || saved.status === 'completed' || !battle.ended ||
      encounter.questAcceptedTurn !== saved.acceptedTurn || !isOpponent(quest,encounter.训练家) ||
      record.encounterRound !== world.战斗.轮次 || battle.p2.name !== encounter.训练家) return;
  const partner = battle.p1.pokemon.find(mon => mon.set.slotId === encounter.questPartnerUid);
  saved.duelReceipt = {battleId: record.id, acceptedTurn: saved.acceptedTurn, trainer: encounter.训练家,
    result: world.战斗.结果, partnerUid: encounter.questPartnerUid,
    partnerParticipated: Boolean(partner && (partner.isActive || partner.previouslySwitchedIn > 0 || partner.activeTurns > 0)),
    doubles: battle.gameType === 'doubles', turn: storyTurn,
    ...(quest.id === 'nessa-harbor-afterglow' ? {openingLead:encounter.队伍[0].昵称} : {}),
    moments: require('./battle-report.cjs').duelMoments(battle)};
  if(saved.duelReceipt.result==='win'&&saved.duelReceipt.partnerParticipated)require('./journey-memory.cjs').event(world,encounter.questPartnerUid,{id:'duel:'+quest.id,title:'与'+encounter.训练家+'的伙伴对战',actor:encounter.训练家,quote:reviewLine(world,quest.id,storyTurn),turn:storyTurn});
}

function openingLine(receipt) {
  const moves=receipt.moments?.filter(row=>row.side==='opponent'&&row.turn===1)
    .map(row=>row.actor+'用了'+row.move).join('，');
  return moves?'开场时，'+moves+'。':'';
}

function reviewLine(world, questId, turn) {
  const quest = byId.get(questId);
  const record = questRecord(world,quest);
  const receipt = record?.duelReceipt;
  if (!quest || quest.location !== world.地图?.节点 || world.战斗?.状态 !== 'finished' ||
      !receipt || receipt.turn > turn) return '';
  const moment = receipt.moments?.find(row => row.side === 'player');
  if (questId === 'route1-youngster-first-call') {
    const opening = receipt.moments?.find(row => row.side === 'opponent' && row.turn === 1);
    const observed = (opening ? `小拉达一开场使出了${opening.move}。` : '') +
      (moment ? `第${moment.turn}回合，${moment.actor}使出了${moment.move}。我把那声口令记在了便条上。` : '');
    if (receipt.result !== 'win') return observed + '先让伙伴歇会儿。想再试一场，就回来找我。';
    if (!receipt.partnerParticipated) return observed + '这次赢了。便条上那位伙伴还没上场，等它准备好了，我们再试一次。';
    return '你赢了！' + observed + '你发口令前，是先看自己的伙伴，还是先看小拉达？';
  }
  if (questId === 'jessie-two-spotlights') {
    const observed=moment?'你让'+moment.actor+'使出'+moment.move+'的那一下，我也看见了。':'';
    const response=receipt.result==='win'
      ? '这场算你们赢。小次郎，刚才我有给你留位置吧？'
      : '先看看伙伴们都怎么样。小次郎，下一场换你先说。';
    return openingLine(receipt)+observed+response;
  }
  if (!moment) {
    const response = receipt.result !== 'win' ? '先让伙伴休息。想再来一场，我在这里等你。'
      : receipt.partnerParticipated ? '这场你赢了。开场时你留意到了什么？'
        : '这场你赢了。等约好的伙伴也准备好，我们再试一次。';
    return openingLine(receipt) + response;
  }
  const {actor, move} = moment;
  const played = actor + '使出' + move + '的时候';
  if (receipt.result !== 'win') {
    return questId === 'red-seventh-island-pause'
      ? played + '，我也停了一下。等你们准备好，再来。'
      : '我记得' + played + '。先让伙伴休息。想再来一场，我在这里等你。';
  }
  const field = preparation(world,quest,turn);
  const choices = field?.choices || [];
  if (questId === 'ash-between-commands') {
    const first=receipt.moments?.find(row=>row.side==='opponent'&&row.turn===1&&row.actor==='皮卡丘');
    const opening=first?'皮卡丘先用了'+first.move+'。':'';
    return opening+'我记得'+actor+'使出了'+move+'。那一刻你看见了什么，才决定出手？';
  }
  if (questId === 'red-seventh-island-pause') return played + '，我重新看了一眼场地。你那时看到了什么？';
  if (questId === 'nessa-harbor-afterglow') {
    const lead=receipt.openingLead ? '我先派了'+receipt.openingLead+'。' : '';
    const opening=openingLine(receipt);
    const seen=(opening||lead)+'我记得'+played+'。';
    const bench=world.剧情?.关都事件?.进度?.['nessa-after-camera'];
    if(bench?.完成===true&&bench.完成故事轮次<=turn){
      if(bench.结果==='sit-now')return seen+'我还记得上次坐在长椅上听见的汽笛。今天还想聊聊那场比赛吗？';
      if(bench.结果==='say-goodbye')return seen+'上次我们在码头就道别了。你今天要是想聊那场比赛，我很乐意。';
    }
    return choices.includes('singles-sunset')
      ? seen+'要是想坐会儿，长椅上留着你的位置。'
      : seen+'你还记得自己什么时候决定出手吗？我想听听，你当时在看什么。';
  }
  if (questId === 'marnie-fuchsia-quiet-call') {
    return openingLine(receipt)+'我看见'+actor+'使出了'+move+'。'+(choices.includes('disrupt')
      ? '抢下第一拍以后，你是怎么决定下一步的？'
      : '口令已经说出口了，你还在留意哪一位伙伴？')+
      (choices.includes('singles-walk')?'先照看伙伴吧。沿街走走的事，等会儿再决定。':'今天就先聊这场练习。');
  }
  if (questId === 'karen-lavender-favorite-partner') {
    return openingLine(receipt)+'我看见'+actor+'使出了'+move+'。'+(choices.includes('sunshine')
      ? '天气变了，你也没有停在最初的打算里。喜欢的伙伴，更值得替它多准备一种办法。'
      : '月亮伊布让你临时作判断了吧。愿意等伙伴回应，也得知道什么时候该换一种做法。')+
      (choices.includes('singles-walk')?'先让伙伴休息。镇口那段路，我们等会儿再决定。':'今天就先把这场聊清楚。');
  }
  if (questId === 'diantha-island-rehearsal') {
    return openingLine(receipt)+'我记得'+actor+'使出了'+move+'。'+(choices.includes('keep-script')
      ? '接上这段脚本的时候，你在看场地，还是在看搭档？'
      : '开场留了空拍，你最先留意到谁的动作？');
  }
  if (questId === 'cynthia-sevii-reading') {
    const opening=receipt.moments?.find(row=>row.side==='opponent'&&row.turn===1);
    const observed=opening?opening.actor+'开场用了'+opening.move+'。':'';
    const battleMemory=observed+'我记得'+actor+'使出了'+move+'。';
    const tea=world.剧情?.关都事件?.进度?.['cynthia-second-cup'];
    if(tea?.完成===true&&tea.完成故事轮次<=turn){
      if(tea.结果==='take-a-seat')return battleMemory+'喝茶时，我们给那页记号留了两种读法。你现在再想起那一招，会有另一种解释吗？';
      if(tea.结果==='say-goodbye')return battleMemory+'那天我们在桌边道了别。你的伙伴后来休息得怎么样？';
    }
    const response=choices.includes('history')
      ? '我想把两处记号再并排看一遍。你是从哪一刻开始改主意的？'
      : '我在等你先做决定。你当时看见了什么？';
    return battleMemory+response+
      (choices.includes('singles-tea')?'茶还可以再泡一杯，想休息的话我们就改天。':'');
  }
  return '我记得' + played + '。你愿意说说当时的想法吗？';
}

function currentReview(world, turn) {
  const id=world.遭遇?.questDuelId,quest=byId.get(id),record=questRecord(world,quest);
  const receipt=record?.duelReceipt;
  if(!quest||!receipt||record.status==='completed'||world.战斗?.状态!=='finished'||
    receipt.battleId!==world.战斗.最近战斗ID||quest.location!==world.地图?.节点||receipt.turn>turn)return null;
  const ready=completed(world,quest,record,turn);
  return {questId:id,battleId:receipt.battleId,trainer:quest.duel.trainer,ready,
    ...(ready?{handoff:{name:quest.npcName,location:world.地图.地点}}:{}),
    ...(quest.npcName!==quest.duel.trainer?{speaker:quest.npcName}:{}),
    text:reviewLine(world,id,turn)||(ready?'这场对战已经记下。我们就在这里核对结果。':'这场对战已经记下。准备好后可以再试一次。')};
}

function context(world) {
  return quests.flatMap(quest => {
    const record = questRecord(world,quest);
    if (!record || quest.location !== world.地图?.节点 && world.遭遇?.questDuelId !== quest.id) return [];
    const field = preparation(world,quest,Number.MAX_SAFE_INTEGER);
    return [{title: quest.title, trainer: quest.duel.trainer, status: record.status,
      preparation: field, ...(record.duelPartner?{replacement:record.duelPartner}:{}), battle: record.duelReceipt || null, character: quest.duel.character,
      boundary: '从回执选一处实际出招回应，别猜命中、伤害或用招理由。replacement 只替换下一场的出战伙伴。败北可重试，奖励依正式交付。等玩家决定是否赴约。'}];
  });
}

module.exports = {options, prepare, rebind, completed, battlePartner, onBattleResult, reviewLine, currentReview, context};
