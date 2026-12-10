'use strict';

const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.join(__dirname, 'public', 'data');
const read = name => JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8').replace(/^\uFEFF/, ''));
const QUEST_FOLLOWUPS = read('route-sign-events.json');
const QUEST_FOLLOWUP_IDS = new Set(QUEST_FOLLOWUPS.map(event=>event.id));
const EVENTS = [...read('kanto-story-events.json'), ...read('rocket-order-scene.json'), ...read('sevii-lorelei-followup.json'), ...read('nessa-after-camera.json'), ...read('lillie-care-observation.json'), ...read('cynthia-after-tea.json'), ...read('character-relationship-events.json'), ...read('character-city-events.json'), ...QUEST_FOLLOWUPS, ...read('character-personal-events.json'), ...read('character-wardrobe-revisits.json'), ...require('./character-encounters.cjs')];
const LOCALE = read('locales.json');
const LOCATIONS = new Map(read('map.json').map(node => [node.id, node]));
const ITEMS = new Map([...read('items.json'), ...read('field-items.json'), ...read('tmhm.json')].map(item => [item.id, item]));
const BY_ID = new Map(EVENTS.map(event => [event.id, event]));
const JOURNEY_EVENTS = EVENTS.filter(event => event.journal);
// Static indexes keep new dialogue out of unrelated locations' hot reads.
const EVENTS_BY_NODE = new Map(), RELATIONSHIP_EVENTS = new Map();
for (const event of EVENTS) {
  for (const node of new Set([event.node, ...event.stages.map(stage => stage.node).filter(Boolean)])) {
    if (!EVENTS_BY_NODE.has(node)) EVENTS_BY_NODE.set(node, []);
    EVENTS_BY_NODE.get(node).push(event);
  }
  if (event.stages.some(stage => stage.choices.some(choice => choice.relationship))) {
    if (!RELATIONSHIP_EVENTS.has(event.portraitId)) RELATIONSHIP_EVENTS.set(event.portraitId, []);
    RELATIONSHIP_EVENTS.get(event.portraitId).push(event);
  }
}
const MAX_RECORDS = 40;
const CHAPTERS = new Map(read('kanto-campaign.json').chapters.map(row => [row.id,row]));
const CAST = read('stage-cast.json').characters;
const CAST_KEYS = new Set(CAST.map(row => row.key));
const ORDINARY_QUESTS = new Set([...read('npc-quests.json'),...read('character-duel-quests.json')].map(quest => quest.id));
const DEEP_QUESTS = new Map(read('deep-quests.json').map(quest => [quest.id, quest.title]));
const ROCKET_EVENTS = new Map(read('rocket-boss-events.json').events.map(event => [event.id, event.title]));
const {hasNationalDex,isLegendary}=require('./species-rules.cjs');
// New declarations must resolve to authored data, never invented flag names.
for (const event of EVENTS) {
  if (event.requires?.completedOrdinaryQuest && !ORDINARY_QUESTS.has(event.requires.completedOrdinaryQuest.id)) throw new Error('未知的委托前置：' + event.id);
  if (event.requires?.completedDeepQuest && !DEEP_QUESTS.has(event.requires.completedDeepQuest)) throw new Error('未知的深度委托前置：' + event.id);
  if (event.requires?.completedRocketEvent && !ROCKET_EVENTS.has(event.requires.completedRocketEvent)) throw new Error('未知的火箭队前置：' + event.id);
  for (const id of event.requires?.completedEvents || []) if (!BY_ID.has(id)) throw new Error('未知的事件前置：'+id);
  for (const [id, choices] of Object.entries(event.requires?.completedEventChoices || {})) {
    const source = BY_ID.get(id);
    if (!source || !Array.isArray(choices) || !choices.length || choices.some(choiceId =>
      !source.stages.some(stage => stage.choices.some(choice => choice.id === choiceId && choice.success && !choice.nextStage))))
      throw new Error('未知的事件选择前置：'+id);
  }
  for (const [id,ids] of Object.entries(event.requires?.campaignChoices || {})) if (!CHAPTERS.has(id) || !Array.isArray(ids) || !ids.length || ids.some(choice => !CHAPTERS.get(id).choices.some(row => row.id === choice))) throw new Error('未知的章节选择前置：'+id);
  for (const id of event.memorySources?.events || []) if (!BY_ID.has(id)) throw new Error('未知的事件记忆：'+id);
  for (const id of event.memorySources?.chapters || []) if (!CHAPTERS.has(id)) throw new Error('未知的章节记忆：'+id);
  for (const id of event.canonicalIds || []) if (!CAST_KEYS.has(id)) throw new Error('未知的人物：'+id);
  for (const [id,lines] of Object.entries(event.chapterEchoes || {})) {
    if (!(event.memorySources?.chapters || []).includes(id) || !CHAPTERS.has(id) ||
      Object.entries(lines).some(([choice,text])=>!CHAPTERS.get(id).choices.some(row=>row.id===choice)||typeof text!=='string')) throw new Error('未知的章节回响：'+id);
  }
  for (const stage of event.stages) for (const choice of stage.choices) if (choice.wildEncounter) {
    const encounter=choice.wildEncounter;
    if (!choice.success || choice.nextStage || !Number.isInteger(encounter.speciesId) || encounter.speciesId<1 || encounter.speciesId>386 || isLegendary(encounter.speciesId) ||
      (encounter.partnerSpeciesId!==undefined&&(!Number.isInteger(encounter.partnerSpeciesId)||encounter.partnerSpeciesId<1||encounter.partnerSpeciesId>386||isLegendary(encounter.partnerSpeciesId))) || !Number.isInteger(encounter.level) || encounter.level<2 || encounter.level>100) throw new Error('原创剧情遭遇资料无效：'+event.id);
  }
}
const clone = value => structuredClone(value);
const plainObject = value => value && typeof value === 'object' && !Array.isArray(value);
const storyStarted = world => world?.剧情?.初始御三家已选 === true ||
  ['free', 'travel'].includes(world?.剧情?.开局路线);

function definitionFor(world, event) {
  if (typeof event === 'string') event = BY_ID.get(event);
  return event;
}
function eventChoices(world, stage) {
  return (stage?.choices || []).flatMap(choice => choice.partnerAction
    ? (world.队伍 || []).filter(mon=>mon.当前HP>0).map(mon=>({...choice,
      label:choice.label.replaceAll('{name}',(mon.闪光?'闪光':'')+mon.昵称),partnerUid:mon.uid})) : [choice]);
}
function isDeferred(world,event) {
  const saved=world?.剧情?.关都事件?.进度?.[event.id];
  return Number.isSafeInteger(saved?.deferredMapTurn) && !saved.完成;
}

function ensure(world) {
  if (!world || typeof world !== 'object') throw new TypeError('需要关都世界状态。');
  if (!plainObject(world.剧情)) world.剧情 = {};
  const existing = world.剧情.关都事件;
  if (!plainObject(existing)) world.剧情.关都事件 = {版本: 1, 进度: {}, 标记: {}, 记录: []};
  const state = world.剧情.关都事件;
  if (state.版本 !== 1) state.版本 = 1;
  if (!plainObject(state.进度)) state.进度 = {};
  if (!plainObject(state.标记)) state.标记 = {};
  if (!Array.isArray(state.记录)) state.记录 = [];
  state.记录 = state.记录.filter(row => plainObject(row) && typeof row.id === 'string' && Number.isSafeInteger(row.故事轮次)).slice(-MAX_RECORDS);
  for (const [id, progress] of Object.entries(state.进度)) {
    if (!BY_ID.has(id) || !plainObject(progress)) { delete state.进度[id]; continue; }
    const def = definitionFor(world,id);
    if (progress.阶段 !== undefined && !def.stages.some(stage => stage.id === progress.阶段)) delete progress.阶段;
    progress.完成 = progress.完成 === true;
    if (progress.结果 !== undefined && typeof progress.结果 !== 'string') delete progress.结果;
    if (progress.rewardClaimed !== undefined && typeof progress.rewardClaimed !== 'boolean') delete progress.rewardClaimed;
    if (progress.eventBaseline !== undefined && (!Number.isSafeInteger(progress.eventBaseline) || progress.eventBaseline < 0)) delete progress.eventBaseline;
  }
  for (const [key, value] of Object.entries(state.标记)) if (!/^[a-z][a-zA-Z0-9]{0,63}$/.test(key) || typeof value !== 'boolean') delete state.标记[key];
  return world;
}

function requirements(world, event, stage = phaseFor(world, event), storyTurn=Infinity) {
  const state = world?.剧情?.关都事件 || {};
  const required = event.requires || {};
  const unmet = [];
  const ordinary = required.completedOrdinaryQuest;
  if (ordinary && !completedOrdinaryQuest(world, ordinary.id, storyTurn)) unmet.push(ordinary.reason);
  if(required.fieldClaim && !world?.剧情?.场地服务?.claimed?.[required.fieldClaim.id]) unmet.push(required.fieldClaim.reason);
  if(required.fieldClear && !world?.剧情?.场地服务?.cleared?.[required.fieldClear.id]) unmet.push(required.fieldClear.reason);
  if(required.rivalDefeated && !world?.剧情?.首次小茂对战已结束 && !world?.剧情?.首次击败小茂 && !world?.统计?.首次击败小茂 && !world?.剧情?.已击败训练家?.includes('小茂')) unmet.push('先完成与小茂的首次对战。');
  const deliveredDuel=required.deliveredCharacterDuel;
  if(deliveredDuel){
    const quest=require('./public/data/character-duel-quests.json').find(row=>row.id===deliveredDuel.questId);
    const duels=require('./quest-duels.cjs');
    const record=world?.委托?.记录?.[quest.id],receipt=record?.duelReceipt;
    const field=record&&require('./quest-scenes.cjs').ordinaryCompletion(world,quest.id,record,storyTurn);
    if(record?.status!=='completed'||!Number.isSafeInteger(record.completedTurn)||record.completedTurn>storyTurn||
      !duels.completed(world,quest,record)||!Number.isSafeInteger(receipt?.turn)||receipt.turn>record.completedTurn||
      !field||(deliveredDuel.choiceId&&!field.choices.includes(deliveredDuel.choiceId))||field.completedTurn>receipt.turn||
      receipt.partnerUid!==duels.battlePartner(record,field,receipt.turn)?.uid||receipt.doubles!==false)
      unmet.push('先完成并交付'+deliveredDuel.label+'。');
  }
  if(required.completedDeepQuest){
    const record=world?.委托?.深度记录?.[required.completedDeepQuest];
    if(record?.status!=='completed'||!Number.isSafeInteger(record.completedTurn)||record.completedTurn<1||record.completedTurn>storyTurn)unmet.push('先完成并交付“'+DEEP_QUESTS.get(required.completedDeepQuest)+'”。');
  }
  if(required.completedRocketEvent && world?.剧情?.火箭队剧情?.progress?.[required.completedRocketEvent]?.complete !== true)
    unmet.push('先完成“'+ROCKET_EVENTS.get(required.completedRocketEvent)+'”。');
  if(required.nationalDex===true&&!hasNationalDex(world))unmet.push('先升级全国图鉴，再核对跨地区调查记录。');
  if(required.seviiAccess===true){
    const keys=new Set((world?.背包?.关键物品||[]).map(item=>typeof item==='string'?item:item?.id));
    if(!world?.剧情?.场地服务?.claimed?.['sevii-intro']&&!keys.has('tripass')&&!keys.has('rainbowpass'))unmet.push('先开启七岛航线，再核对这批海运货箱。');
  }
  for (const id of required.completedEvents || []) if (!completedChoice(world,id,event.hideUntilReady?storyTurn:Infinity)) unmet.push('先完成“'+BY_ID.get(id).title+'”。');
  for (const [id, choices] of Object.entries(required.completedEventChoices || {})) {
    if (!choices.includes(completedChoice(world, id, storyTurn)?.choiceId)) unmet.push('先在“'+BY_ID.get(id).title+'”中完成对应的相处选择。');
  }
  for (const [id,ids] of Object.entries(required.campaignChoices || {})) if (!ids.includes(world?.剧情?.关都主线?.choices?.[id])) unmet.push('先完成“'+CHAPTERS.get(id).title+'”的真实选择。');
  for (const [key, value] of Object.entries(required.flags || {})) {
    if (state.标记?.[key] !== value) unmet.push(value ? `先完成“${key}”相关的前置事件。` : `前置状态${key}不满足。`);
  }
  if (Number.isInteger(required.badges) && (world?.训练家?.徽章?.length || 0) < required.badges) {
    unmet.push(`至少需要${required.badges}枚徽章。`);
  }
  for (const [itemId, count] of Object.entries(required.items || {})) {
    const item = ITEMS.get(itemId);
    const label = item?.kind === 'hm'
      ? `HM${String(item.number).padStart(2, '0')}${LOCALE.moves?.[item.move] || item.moveName || item.name}`
      : item?.name || itemId;
    if ((world?.背包?.物品?.[itemId] || 0) < count) unmet.push(`需要先取得${label}。`);
  }
  for (const [action, count] of Object.entries(stage?.requiresEvents || {})) {
    const baseline = state.进度?.[event.id]?.eventBaseline || 0;
    const actual = (world?.委托?.事件 || []).filter(row => row.serial > baseline && row.action === action).length;
    if (!Number.isSafeInteger(count) || count < 1 || actual < count) {
      const label = action === 'camp' ? '伙伴露营/休整' : action === 'care' ? '伙伴照护' : action;
      unmet.push(`需要先完成${label}记录（${Math.max(0, count - actual)}/${count}）。`);
    }
  }
  return unmet;
}

function completedOrdinaryQuest(world, id, storyTurn=Infinity) {
  const record=world?.委托?.记录?.[id];
  return record?.status==='completed'&&Number.isSafeInteger(record.completedTurn)&&record.completedTurn>0&&record.completedTurn<=storyTurn?record:null;
}

function completedChoice(world,id,storyTurn=Infinity){
  const progress=world?.剧情?.关都事件?.进度?.[id],event=definitionFor(world,id);
  const stage=stageVariant(world,event?.stages.find(row=>row.id===progress?.阶段),storyTurn);
  const choice=stage?.choices.find(row=>row.id===progress?.结果&&row.success&&!row.nextStage);
  return progress?.完成===true&&choice&&(!Number.isFinite(storyTurn)||Number.isSafeInteger(progress.完成故事轮次)&&progress.完成故事轮次<=storyTurn)?{eventId:id,stageId:stage.id,choiceId:choice.id,text:choice.text}:null;
}
function relationshipFor(world, portraitId, storyTurn = Infinity) {
  let current = null;
  // Relationship history comes from saved event endings, independent of the
  // bounded dialogue log. Reading a save does not change it.
  for (const event of RELATIONSHIP_EVENTS.get(portraitId) || []) {
    const ending = completedChoice(world, event.id, storyTurn);
    const turn = world?.剧情?.关都事件?.进度?.[event.id]?.完成故事轮次;
    if (!ending || !Number.isSafeInteger(turn) || turn < 1 || turn > storyTurn || current && turn < current.turn) continue;
    const outcome = event.stages.find(stage => stage.id === ending.stageId)?.choices.find(choice => choice.id === ending.choiceId)?.relationship;
    if (outcome) current = {...outcome, eventId:event.id, choiceId:ending.choiceId, turn};
  }
  return current && {...current, boundary:'只依据实际选择描述当前关系；暧昧不等于交往，朋友回答不应被劝改，聊天和表情不自动升级关系。'};
}
function eventMemory(world,event,storyTurn){
  if(!event.memorySources)return null;
  const events=(event.memorySources.events||[]).map(id=>completedChoice(world,id,storyTurn)).filter(Boolean);
  const chapters=(event.memorySources.chapters||[]).flatMap(id=>{
    const choice=CHAPTERS.get(id)?.choices.find(row=>row.id===world?.剧情?.关都主线?.choices?.[id]);
    return choice?[{chapterId:id,choiceId:choice.id,text:choice.echo}]:[];
  });
  const port=events.find(row=>row.eventId==='vermilion-rocket-promise'),trio=events.find(row=>row.eventId==='celadon-rocket-trio-ledger'),garden=chapters.find(row=>row.chapterId==='celadon-greenhouse');
  const remarks=[port&&!event.eventEchoes?.[port.eventId]?port.choiceId==='leave-choice-open'?'港口那次你让路留着，我还记得。今天这幕布偏偏把出口缝上了！':'港口那次答应公开补偿，我可没忘。今天先别叫港口的人来看这场！':null,
    trio?trio.choiceId==='escort-partner'?'上回你陪它走到接应点，这回先陪我走出这个纸筒。':trio.choiceId==='leave-choice-open'?'上回你清路等它自己走，这回小次郎倒真想走——得先解开幕布。':trio.choiceId==='exchange-redacted-code'?'上次的编号能换来接应点，这套退场机关可不是拿来换佣金的。': '上次你把编号交给了警方，我没把没公开的事拿来编进台词。今天只演这个破纸筒。':null,
    garden?garden.choiceId==='check-evidence'?'温室那次你先核签收，这回也先拆机关。别又让我一张嘴就把它说成成功了。':'温室那次先修苗床，我和小次郎都动过手。今天保证不拿活花盆当烟雾弹！':null].filter(Boolean);
  remarks.push(...events.map(row=>event.eventEchoes?.[row.eventId]?.[row.choiceId]).filter(Boolean));
  remarks.push(...chapters.map(row=>event.chapterEchoes?.[row.chapterId]?.[row.choiceId]).filter(Boolean));
  return {events,chapters,remarks,boundary:event.memoryBoundary||'章节是当前已存选择，不补作旧对话。旧伙伴是否归队未有记录；回忆不让旧伙伴或远方人物到场，不宣布火箭队已解散。'};
}
function memoryConversation(conversation,memory){
  if(!memory)return conversation;
  const lines=[...memory.events.map(row=>row.eventId+':'+row.choiceId),...memory.chapters.map(row=>row.chapterId+':'+row.choiceId)];
  return {...conversation,focus:'真实旧选择 '+lines.join('；')+'。'+memory.boundary+' '+(conversation?.focus||''),
    beats:conversation?.beats||[]};
}

function stageVariant(world,stage,storyTurn=Infinity){
  if(!stage)return stage;
  const drinkRecord=world?.剧情?.关都事件?.进度?.['nessa-after-camera'];
  const drinks={'sit-now':'柠檬水','sit-berry':'树果汁','sit-water':'白水'};
  const taste=drinkRecord?.完成===true&&drinkRecord.完成故事轮次<=storyTurn?drinks[drinkRecord.结果]:null;
  if(stage.id==='bring-in-the-buoys'&&taste)stage={...stage,text:stage.text+' 露璃娜想起港边那次：“上次你选的'+taste+'，今天还想喝吗？也可以换一种。”',stageLines:[...(stage.stageLines||[]),{speaker:'露璃娜',portraitId:'nessa',emotion:'喜悦',text:'上次那杯'+taste+'，还喝吗？今天想换一种也行。'}]};
  const meal=world?.剧情?.关都事件?.进度?.['lorelei-an-evening-off']?.meal;
  if(stage.id==='after-supper'&&meal?.turn<=storyTurn)stage={...stage,text:stage.text+' 今天一起做的是'+meal.dish+'。'};
  const friendRoots={'space-on-the-bench':'cynthia-between-the-lines','say-it-clearly':'cynthia-between-the-lines','waiting-by-the-railing':'nessa-without-the-lens','ask-for-the-next-time':'nessa-without-the-lens','two-bowls':'lorelei-after-the-ledger','choose-vegetable':'lorelei-after-the-ledger','after-supper':'lorelei-after-the-ledger'};
  const friend=world?.剧情?.关都事件?.进度?.[friendRoots[stage.id]];
  if(friend?.完成&&friend.结果==='stay-friends'&&friend.完成故事轮次<=storyTurn){
    const names={'cynthia-between-the-lines':'竹兰','nessa-without-the-lens':'露璃娜','lorelei-after-the-ledger':'科拿'},name=names[friendRoots[stage.id]];
    const ending=stage.choices.find(choice=>choice.id==='choose-friendship');
    const greeting=stage.id==='waiting-by-the-railing'
      ?'我带了上回说的两张照片。一张有船，一张有满栏杆的海鸟。哪个贴在道馆门口，你会停下来看？'
      :'上次说好的相处，今天就当朋友一起休息一会儿。';
    stage={...stage,stageLines:[{speaker:name,portraitId:stage.id==='waiting-by-the-railing'?'nessa':undefined,emotion:'微笑',text:ending?'今天就先到这里。朋友相聚，不用每次重新谈关系。':greeting}],
      conversation:{...stage.conversation,focus:'双方已明确为朋友；只进行朋友相处，不再次表白或追问关系。'},
      ...(ending?{text:'这次相处结束，你们收好东西，约好以后有空再见。'+(meal?.turn<=storyTurn&&name==='科拿'?'今天一起做的是'+meal.dish+'。':''),choices:[{...ending,label:'向朋友道别，结束今天的相处',text:'你们以朋友身份结束这次相处。'+name+'记得先前的约定，没有再次试探关系。'}]}:{})};
  }
  const variant=stage.variants?.find(row=>row.afterChoice ? (world?.剧情?.关都事件?.记录||[]).some(record=>record.id===row.afterChoice.eventId&&record.阶段===row.afterChoice.stageId&&record.选择===row.afterChoice.choiceId&&record.结果==='继续'&&Number.isSafeInteger(record.故事轮次)&&record.故事轮次<=storyTurn) : world?.剧情?.关都事件?.标记?.[row.flag]===true);
  if(!variant)return stage;
  const byChoice=new Map((variant.choices||[]).map(choice=>[choice.id,choice]));
  return {...stage,...(typeof variant.text==='string'?{text:variant.text}:{}),...(Array.isArray(variant.stageLines)?{stageLines:variant.stageLines}:{}),
    ...(variant.fieldProp?{fieldProp:variant.fieldProp}:{}),
    choices:stage.choices.map(choice=>({...choice,...byChoice.get(choice.id)}))};
}

function phaseFor(world, event, storyTurn) {
  event = definitionFor(world,event);
  const progress = world?.剧情?.关都事件?.进度?.[event.id];
  if (progress?.完成) return null;
  return stageVariant(world,event.stages.find(stage => stage.id === progress?.阶段) || event.stages[0],storyTurn);
}
function nodeFor(world,event){return (phaseFor(world,event)||event.stages.at(-1))?.node||event.node;}
function visibleEvent(world,event,storyTurn=Infinity){
  if(event.mergedInto)return false;
  if(event.requires?.completedOrdinaryQuest&&!completedOrdinaryQuest(world,event.requires.completedOrdinaryQuest.id,storyTurn))return false;
  if (Object.entries(event.requires?.completedEventChoices || {}).some(([id, choices]) => !choices.includes(completedChoice(world,id,storyTurn)?.choiceId))) return false;
  if (event.hideUntilReady && requirements(world,event,phaseFor(world,event,storyTurn),storyTurn).length) return false;
  return !event.requires?.rivalDefeated || Boolean(world?.剧情?.初始御三家已选===true && world?.战斗?.状态==='finished' && (world?.剧情?.首次小茂对战已结束 || world?.剧情?.首次击败小茂 || world?.统计?.首次击败小茂 || world?.剧情?.已击败训练家?.includes('小茂')));
}

function journalEntries(world, storyTurn, followupsOnly=false) {
  const candidates=followupsOnly?JOURNEY_EVENTS.filter(event=>QUEST_FOLLOWUP_IDS.has(event.id)):JOURNEY_EVENTS;
  return candidates.filter(event=>visibleEvent(world,event,storyTurn)).map(event=>{
    const saved=world.剧情?.关都事件?.进度?.[event.id], stage=phaseFor(world,event,storyTurn);
    const current=stage||event.stages.find(row=>row.id===saved?.阶段),node=current?.node||event.node;
    return {id:event.id,title:event.title,questFollowup:QUEST_FOLLOWUP_IDS.has(event.id),completed:saved?.完成===true,local:Boolean(stage&&node===world.地图?.节点),
      place:LOCATIONS.get(node)?.name,actor:current?.speaker||event.speaker,
      after:Object.keys(event.requires?.completedEventChoices||{}),
      text:saved?.完成?completedChoice(world,event.id,storyTurn)?.text:stage?.journal};
  });
}

const PORTRAITS = new Map(CAST.flatMap(row => [[row.key,row], [row.trainerId,row]]));
const CAST_NAMES = new Set(CAST.flatMap(row => [row.name,...(row.aliases||[])]));

function authoredIntent(world, input, storyTurn) {
  const text=require('./scene-action-text.cjs').currentActionText(input);
  if(!text||/想问|问问|讨论一下|商量一下|是不是|是否|要不要|可否|不如|她说|他说|她让|他让/u.test(text)||
    !storyStarted(world)||world?.战斗?.状态!=='finished')return null;
  const addressee=/^([^，、]+)[，、]/u.exec(text)?.[1];
  const rows=[];
  for(const event of EVENTS_BY_NODE.get(world.地图?.节点)||[]){
    if(!visibleEvent(world,event,storyTurn)||nodeFor(world,event)!==world.地图?.节点)continue;
    const stage=phaseFor(world,event,storyTurn);
    if(!stage||(!event.authoredChoices&&!stage.choices.some(choice=>choice.intentGroups))||requirements(world,event,stage,storyTurn).length)continue;
    const profile=PORTRAITS.get(stage.portraitId||event.portraitId);
    const names=[stage.speaker||event.speaker,profile?.name,...(profile?.aliases||[])].filter(Boolean).sort((a,b)=>b.length-a.length);
    const vocative=names.find(name=>text.startsWith(name)&&/^[，、\s]/u.test(text.slice(name.length)));
    if(!vocative&&CAST_NAMES.has(addressee))continue;
    const plain=(vocative?text.slice(vocative.length).replace(/^[，、\s]+/u,''):text).replace(/^我(?:决定|选择|选)\s*/u,'');
    if(isDeferred(world,event)){
      if(event.authoredChoices&&vocative&&/^我?(?:们)?(?:想|来)?继续(?:刚才的?(?:话题|相处|约会|谈话)|这段(?:相处|谈话)|[这那]个约定)$/u.test(plain))
        rows.push({eventId:event.id,choiceId:'resume',named:true});
      continue;
    }
    const declaration=/^我(?:愿意|答应|想)(?:从今天(?:起|开始))?\s*[和跟与](.{1,20}?)(?:正式)?(?:交往|成为恋人|确定恋人关系)$/u.exec(plain);
    const target=declaration?.[1];
    for(const choice of stage.choices){
      const exact=event.authoredChoices&&[choice.label,...(choice.intentPhrases||[])].includes(plain);
      const dating=event.authoredChoices&&choice.relationship?.stage==='dating'&&(target==='你'||names.includes(target));
      if(exact||dating||choice.intentGroups?.every(words=>words.some(word=>plain.includes(word))))
        rows.push({eventId:event.id,choiceId:choice.id,named:Boolean(vocative||target&&names.includes(target))});
    }
  }
  if(!rows.length)return null;
  const named=rows.filter(row=>row.named);
  const focus=world.剧情?.对话互动?.focus;
  const focused=focus?.kind==='event'?rows.filter(row=>row.eventId===focus.id):[];
  const candidates=named.length?named:focused.length?focused:rows;
  const {eventId,choiceId}=candidates[0];
  return candidates.length===1?{action:'kanto-story-event',payload:{eventId,choiceId},playerText:input}:
    {action:null,payload:{},playerText:input,reason:'这句话可以对应多个选择。请说清要做哪一件事，或称呼在场的人。'};
}

function optionRows(world, event, storyTurn) {
  event = definitionFor(world,event);
  if(isDeferred(world,event))return [{id:'kanto-story-event',label:'继续：'+event.title,enabled:true,payload:{eventId:event.id,choiceId:'resume'}}];
  const progress = world?.剧情?.关都事件?.进度?.[event.id];
  if (progress?.完成) return [{id: 'kanto-story-event', label: `${event.title}（已完成）`, enabled: false,
    reason: '这段事件已经记录完成，奖励不会重复领取。', payload: {eventId: event.id}}];
  const stage = phaseFor(world, event, storyTurn);
  const unmet = requirements(world, event, stage, storyTurn);
  if (unmet.length) return [{id: 'kanto-story-event', label: event.title, enabled: false,
    reason: unmet.join(' '), payload: {eventId: event.id}}];
  return eventChoices(world,stage).map(choice => ({id: 'kanto-story-event', label: `${event.title}：${choice.label}`,
    enabled: true, rewardPreview: rewardDetails(choice, world), payload: {eventId: event.id, choiceId: choice.id,...(choice.partnerUid?{partnerUid:choice.partnerUid}:{})}}));
}

function options(world, {storyTurn} = {}) {
  ensure(world);
  const node = world?.地图?.节点;
  if (!storyStarted(world) || world?.战斗?.状态 !== 'finished') return [];
  return (EVENTS_BY_NODE.get(node) || []).filter(event => visibleEvent(world,event,storyTurn) && nodeFor(world,event) === node).flatMap(event => optionRows(world, event, storyTurn));
}

function deferredChoice(world, input, storyTurn) {
  if (!storyStarted(world) || world?.战斗?.状态 !== 'finished') return null;
  const text = String(input || '').trim().replace(/^(?:我(?:们)?(?:决定|选择|选))\s*/u, '').replace(/[。！!]+$/u, '').trim();
  const matches = [];
  for (const event of EVENTS_BY_NODE.get(world.地图?.节点) || []) {
    if (nodeFor(world, event) !== world.地图?.节点) continue;
    const stage = phaseFor(world, event, storyTurn);
    const choice = stage?.choices.find(row => row.defer === true && [row.label, ...(row.intentPhrases || [])].includes(text));
    if (choice && requirements(world, event, stage, storyTurn).length === 0) {
      matches.push({eventId: event.id, choiceId: choice.id});
    }
  }
  return matches.length === 1 ? matches[0] : null;
}

function validate(world) {
  const state = world?.剧情?.关都事件;
  if (!plainObject(state) || state.版本 !== 1 || !plainObject(state.进度) || !plainObject(state.标记) || !Array.isArray(state.记录) || state.记录.length > MAX_RECORDS) {
    throw new Error('关都剧情事件资料无效。');
  }
  for (const [id, progress] of Object.entries(state.进度)) {
    const event = definitionFor(world,id);
    if (!event || !plainObject(progress) || typeof progress.完成 !== 'boolean' ||
      (progress.完成 && !event.stages.some(stage => stage.id === progress.阶段)) ||
      (progress.阶段 !== undefined && !event.stages.some(stage => stage.id === progress.阶段)) ||
      (progress.rewardClaimed !== undefined && typeof progress.rewardClaimed !== 'boolean') || (progress.rewardClaimed && !progress.完成) ||
      (progress.newlyGranted !== undefined && (!plainObject(progress.newlyGranted) || !Array.isArray(progress.newlyGranted.gadgetIds) || !plainObject(progress.newlyGranted.items)))) throw new Error('关都剧情事件进度无效。');
    if (progress.newlyGranted) {
      const gadgetDefs = require('./quest-gadgets.cjs').gadgets;
      if (progress.newlyGranted.gadgetIds.some(gadgetId => typeof gadgetId !== 'string' || !Object.hasOwn(gadgetDefs,gadgetId))) throw new Error('关都事件机制奖励记录无效。');
      for (const [itemId,count] of Object.entries(progress.newlyGranted.items)) if (!ITEMS.has(itemId) || !Number.isSafeInteger(count) || count < 1) throw new Error('关都事件物品奖励记录无效。');
    }
  }
  for (const [key, value] of Object.entries(state.标记)) if (!/^[a-z][a-zA-Z0-9]{0,63}$/.test(key) || typeof value !== 'boolean') throw new Error('关都剧情标记无效。');
  for (const progress of Object.values(state.进度)) if (progress.eventBaseline !== undefined && (!Number.isSafeInteger(progress.eventBaseline) || progress.eventBaseline < 0)) throw new Error('关都剧情事件基线无效。');
  for (const row of state.记录) if (!plainObject(row) || !BY_ID.has(row.id) || !Number.isSafeInteger(row.故事轮次) || row.故事轮次 < 1 || typeof row.结果 !== 'string') throw new Error('关都剧情事件记录无效。');
  return true;
}

function appendRecord(state, row) {
  state.记录.push(row);
  if (state.记录.length > MAX_RECORDS) state.记录.splice(0, state.记录.length - MAX_RECORDS);
}

function rewardDetails(choice, world) {
  const reward = plainObject(choice?.reward) ? choice.reward : {};
  const gadgetIds = Array.isArray(reward.gadgetIds) ? reward.gadgetIds : [];
  const allItems = {...(plainObject(choice?.items) ? choice.items : {}), ...(plainObject(reward.items) ? reward.items : {})};
  const already = new Set(Array.isArray(world?.机制奖励?.已解锁) ? world.机制奖励.已解锁 : []);
  const gadgets = gadgetIds.map(id => ({id, ...(require('./quest-gadgets.cjs').gadgets[id] || {}), alreadyUnlocked: already.has(id)}));
  const items = Object.entries(allItems).map(([id, count]) => ({id, name: ITEMS.get(id)?.name || id, count}));
  const alternatives = gadgetIds.filter(id => already.has(id)).flatMap(id => Object.entries(reward.fallbackItemsByGadget?.[id] || {}).map(([itemId, count]) => ({gadgetId:id,id:itemId,name:ITEMS.get(itemId)?.name||itemId,count,alternative:true})));
  const egg = reward.lighthouseEgg === true ? {name:'灯塔救护的迷你龙蛋', description:'较大的蛋壳带海浪般蓝色纹路；孵化为巨型迷你龙，体型仅影响外观；与雾中来客无已证实关联。'} : null;
  return gadgets.length || items.length || alternatives.length || egg ? {gadgets, items, alternatives, ...(egg ? {egg} : {})} : null;
}

function grantReward(world, choice) {
  const reward = choice.reward === undefined ? {} : choice.reward;
  if (!plainObject(reward)) throw new Error('剧情机制奖励资料无效。');
  const gadgetIds = reward.gadgetIds === undefined ? [] : reward.gadgetIds;
  if (!Array.isArray(gadgetIds) || gadgetIds.some(id => typeof id !== 'string') || new Set(gadgetIds).size !== gadgetIds.length) throw new Error('剧情机制奖励清单无效。');
  const questGadgets = gadgetIds.length ? require('./quest-gadgets.cjs') : null;
  const definitions = questGadgets?.gadgets || {};
  for (const id of gadgetIds) if (!Object.hasOwn(definitions, id)) throw new Error('剧情机制奖励含有未登记的能力。');
  const fallback = reward.fallbackItemsByGadget === undefined ? {} : reward.fallbackItemsByGadget;
  if (!plainObject(fallback) || Object.keys(fallback).some(id => !gadgetIds.includes(id) || !plainObject(fallback[id]))) throw new Error('机制奖励替代物品定义无效。');
  for (const rows of Object.values(fallback)) for (const [id,count] of Object.entries(rows)) if (!ITEMS.has(id) || !Number.isSafeInteger(count) || count < 1) throw new Error('机制奖励替代必须是已登记物品和正整数数量。');
  const itemCounts = {};
  for (const source of [choice.items || {}, reward.items || {}]) {
    if (!plainObject(source)) throw new Error('剧情物品奖励资料无效。');
    for (const [id,count] of Object.entries(source)) itemCounts[id]=(itemCounts[id]||0)+count;
  }
  const prior = new Set(Array.isArray(world?.机制奖励?.已解锁) ? world.机制奖励.已解锁 : []), newlyGranted = [];
  for (const id of gadgetIds) {
    if (prior.has(id)) {
      for (const [itemId,count] of Object.entries(fallback[id] || {})) itemCounts[itemId]=(itemCounts[itemId]||0)+count;
    } else newlyGranted.push(id);
  }
  for (const [id,count] of Object.entries(itemCounts)) {
    if (!ITEMS.has(id) || !Number.isSafeInteger(count) || count < 1) throw new Error('剧情奖励必须是已登记物品和正整数数量。');
    if (!Number.isInteger(world.背包?.物品?.[id])) throw new Error('背包未配置'+id+'。');
    if (world.背包.物品[id] + count > 999) throw new Error('背包中的剧情奖励已达到数量上限。');
  }
  if (reward.lighthouseEgg === true) require('./classic-services.cjs').grantLighthouseEgg(world);
  for (const id of newlyGranted) questGadgets.unlock(world, id);
  for (const [id,count] of Object.entries(itemCounts)) world.背包.物品[id]+=count;
  return {gadgets:newlyGranted,items:itemCounts};
}

function stagePresentation(event, stage) {
  const prop=stage?.fieldProp||event.fieldProp;
  return {
    speaker: stage?.speaker || event.speaker,
    actor: stage?.speaker || event.speaker,
    portraitId: stage?.portraitId || event.portraitId,
    sceneTag: stage?.sceneTag || event.sceneTag,
    musicEvent: stage?.musicEvent || event.musicEvent,
    conversation: stage?.conversation || event.conversation,
    performance: stage?.performance,
    stageLines:stage?.stageLines || [],
    ...(prop?{fieldProp:{kind:prop.kind,name:prop.name,cue:prop.cue,phase:stage?.id,detail:prop.detail||prop.clues?.[stage?.id]||''}}:{}),
    ...(Array.isArray(stage?.pokemon||event.pokemon)?{pokemon:clone(stage?.pokemon||event.pokemon)}:{}),
    stageId: stage?.id || event.stages[0]?.id,
  };
}

function writeScene(world, event, stage, text, storyTurn) {
  const scene = stagePresentation(event, stage);
  require('./phone-encounters.cjs').meet(world,{name:scene.speaker,id:scene.portraitId,offstage:stage?.offstage},storyTurn);
  world.剧情.剧场 = {
    ...(plainObject(world.剧情.剧场) ? world.剧情.剧场 : {}),
    地点: world.地图.节点,
    轮次: Number.isSafeInteger(world.地图?.轮次) ? world.地图.轮次 : 0,
    故事轮次: storyTurn,
    最近动作: 'kanto-story-event',
    角色: scene.portraitId,
    对白: `${scene.speaker}：${text}`,
    sceneTag: scene.sceneTag,
    musicEvent: scene.musicEvent,
  };
}

function apply(world, action, payload = {}, {storyTurn} = {}) {
  const next = ensure(clone(world));
  if (action !== 'kanto-story-event') throw new Error('未知的关都剧情事件操作。');
  if (!Number.isSafeInteger(storyTurn) || storyTurn < 1) throw new Error('需要由宿主提供有效的故事回合。');
  if (!storyStarted(next)) throw new Error('请先完成开局设定。');
  if (next.战斗?.状态 !== 'finished') throw new Error('请先完成当前遭遇，再继续剧情互动。');
  const event = definitionFor(next,payload?.eventId);
  if(event?.mergedInto)throw new Error('这件事已并入'+event.mergedInto+'，从该救援事件继续即可。');
  if (!event || nodeFor(next,event) !== next.地图?.节点) throw new Error('当前地点没有这段剧情事件。');
  const state = next.剧情.关都事件;
  const progress = state.进度[event.id] || {阶段: event.stages[0].id, 完成: false,...(event.flowVersion?{flowVersion:event.flowVersion}:{})};
  if (progress.完成) throw new Error('这段事件已经完成，奖励不会重复领取。');
  if(payload.choiceId==='resume'&&isDeferred(next,event)) {
    delete progress.deferredMapTurn;state.进度[event.id]=progress;
    writeScene(next,event,phaseFor(next,event), event.id==='yellow-forest-listening'?'小黄把工具放到你面前：“那我们继续。”':`${event.speaker}接着刚才的话题，等你说出接下来怎么做。`,storyTurn);
    return next;
  }
  if(isDeferred(next,event))throw new Error('这件事已经暂缓，请先选择继续。');
  const unmet = requirements(next, event,phaseFor(next,event),storyTurn);
  if (unmet.length) throw new Error(unmet.join(' '));
  const stage = stageVariant(next,event.stages.find(row => row.id === progress.阶段),storyTurn);
  let choice = stage?.choices.find(row => row.id === payload?.choiceId);
  const partner=choice?.partnerAction?(next.队伍||[]).find(mon=>mon.uid===payload.partnerUid&&mon.当前HP>0):null;
  if(choice?.partnerAction&&!partner)throw new Error('请选择一位当前能够同行的真实伙伴，或使用小黄的工具。');
  if(partner)choice={...choice,text:choice.text.replaceAll('{name}',(partner.闪光?'闪光':'')+partner.昵称)};
  if (!choice) throw new Error('当前剧情阶段没有这个选择。');

  if(choice.relationship?.stage==='dating'){
    const other=[...RELATIONSHIP_EVENTS.keys()].filter(id=>id!==event.portraitId).map(id=>({id,relation:relationshipFor(next,id,storyTurn)})).find(row=>row.relation?.stage==='dating');
    if(other)throw Error('你已有正式交往关系。先把已有关系说清楚，再确认新的交往；也可以继续了解或选择朋友。');
  }
  if (!choice.success) {
    if (!choice.defer) progress.尝试次数 = (progress.尝试次数 || 0) + 1;
    const result = choice.defer ? '暂缓' : '未成功';
    progress.上次结果 = result;
    if(choice.defer)progress.deferredMapTurn=next.地图.轮次;
    state.进度[event.id] = progress;
    appendRecord(state, {id: event.id, 阶段: stage.id, 选择: choice.id, 故事轮次: storyTurn, 结果: result});
    writeScene(next, event, stage, choice.text, storyTurn);
    return next;
  }

  for (const [key, value] of Object.entries(choice.flags || {})) {
    if (typeof value !== 'boolean') throw new Error('事件奖励标记必须为布尔值。');
    state.标记[key] = value;
  }
  if(event.id==='lorelei-an-evening-off'&&['cook-radish','cook-greens'].includes(choice.id))progress.meal={dish:choice.id==='cook-radish'?'萝卜蔬菜汤':'青菜汤',turn:storyTurn};
  if (choice.nextStage) {
    if (!event.stages.some(row => row.id === choice.nextStage)) throw new Error('事件数据中的后续阶段无效。');
    progress.阶段 = choice.nextStage;
    progress.eventBaseline = next.委托?.事件序号 || 0;
    progress.上次结果 = '继续';
    state.进度[event.id] = progress;
  } else {
    const granted = grantReward(next, choice);
    progress.完成 = true;
    progress.rewardClaimed = true;
    progress.结果 = choice.id;
    progress.完成故事轮次 = storyTurn;
    progress.奖励 = [...Object.keys(granted.items), ...granted.gadgets];
    progress.newlyGranted = {gadgetIds: granted.gadgets, items: granted.items};
    if(event.id==='yellow-forest-listening'&&progress.flowVersion===2)progress.memory={
      eventId:event.id,targetSpeciesId:13,outcome:'rope-removed',method:choice.id,
      partnerUid:partner?.uid||null,partnerName:partner?.昵称||null,turn:storyTurn,rewardKey:event.id+':first'};
    if(progress.memory?.partnerUid)require('./journey-memory.cjs').event(next,progress.memory.partnerUid,{id:event.id,title:'和小黄解救独角虫',actor:'小黄',quote:'你陪着独角虫，让我们能慢慢解开绳结。谢谢你。',turn:storyTurn});
    state.进度[event.id] = progress;
  }
  appendRecord(state, {id: event.id, 阶段: stage.id, 选择: choice.id, 故事轮次: storyTurn, 结果: choice.nextStage ? '继续' : '成功'});
  if(next.设置?.relationshipSystemEnabled===true){
    const relationships=require('./relationships.cjs');
    const characterId=event.portraitId==='trainer_karen'?'iris':event.portraitId;
    if(relationships.CHARACTER_IDS.includes(characterId)){
      const result=relationships.apply(next.关系好感,{characterId,eventId:'kanto:'+event.id+':'+stage.id,delta:choice.nextStage?10:20},
        {settings:{enabled:true,limits:{min:0,max:100,delta:20,eventIdChars:160}}});
      if(result.ok)next.关系好感=result.profile;
    }
  }
  writeScene(next, event, stage, choice.text, storyTurn);
  return next;
}

function view(world, {storyTurn, readOnly = false, eventId} = {}) {
  if (readOnly) {
    // Event normalization edits only its own saved progress.
    world = {...world, 剧情:{...world?.剧情, 关都事件:clone(world?.剧情?.关都事件)}};
  }
  ensure(world);
  const node = world?.地图?.节点;
  const candidates = eventId ? [BY_ID.get(eventId)].filter(Boolean) : EVENTS_BY_NODE.get(node) || [];
  const relationships = new Map();
  const events = candidates.map(event=>definitionFor(world,event)).filter(event => visibleEvent(world,event,storyTurn) && nodeFor(world,event) === node).map(event => {
    const progress = world?.剧情?.关都事件?.进度?.[event.id];
    const stage = phaseFor(world, event,storyTurn) || stageVariant(world,event.stages.find(row=>row.id===progress?.阶段)||event.stages.at(-1),storyTurn);
    const scene = stagePresentation(event, stage);
    const fullMemory = eventMemory(world,event,storyTurn);
    const memory = fullMemory ? {events:fullMemory.events,chapters:fullMemory.chapters,boundary:fullMemory.boundary} : null;
    const conversation = memoryConversation(scene.conversation,memory);
    const drink=world.剧情?.关都事件?.进度?.['nessa-after-camera'];
    const drinkNames={'sit-now':'柠檬水','sit-berry':'树果汁','sit-water':'白水','sit-no-drink':'当时没有喝饮料'};
    if(event.portraitId==='nessa'&&drink?.完成&&drinkNames[drink.结果]&&drink.完成故事轮次<=storyTurn)conversation.focus=(conversation.focus||'')+' 玩家在港边实际选择：'+drinkNames[drink.结果]+'。再次买饮料仍由玩家决定。';
    const meal=world.剧情?.关都事件?.进度?.['lorelei-an-evening-off']?.meal;
    if(event.portraitId==='lorelei'&&meal?.turn<=storyTurn)conversation.focus=(conversation.focus||'')+' 实际一起做过的菜：'+meal.dish+'。';
    const sourceQuest=stage?.questEchoes&&event.requires?.completedOrdinaryQuest?.id;
    const sourceRecord=sourceQuest&&completedOrdinaryQuest(world,sourceQuest,storyTurn);
    const sourceChoice=sourceRecord&&require('./quest-scenes.cjs').ordinaryCompletion(world,sourceQuest,sourceRecord,storyTurn)?.choices.at(-1);
    const questEcho=stage?.questEchoes?.[sourceChoice]||stage?.questEchoes?.default;
    if(questEcho){
      scene.stageLines=[...scene.stageLines,{speaker:scene.speaker,portraitId:scene.portraitId,text:questEcho}];
      conversation.focus=[conversation.focus,questEcho].filter(Boolean).join(' ');
    }
    if(memory&&stage?.id===event.stages[0].id) scene.stageLines=[...scene.stageLines,...fullMemory.remarks.map(text=>({speaker:scene.speaker,portraitId:scene.portraitId,text,...(event.eventEchoes?{}:{emotion:'得意'})}))];
    const unmet = requirements(world, event,stage,storyTurn??Infinity);
    const deferred=isDeferred(world,event);
    const choices = deferred?[{id:'resume',label:'继续：'+event.title,enabled:true,payload:{eventId:event.id,choiceId:'resume'}}]:stage ? eventChoices(world,stage).map(choice => ({id: choice.id, label: choice.label,
      enabled: !unmet.length && !progress?.完成, reason: unmet.join(' '), payload: {eventId: event.id, choiceId: choice.id,...(choice.partnerUid?{partnerUid:choice.partnerUid}:{})},
      ...(choice.intentPhrases ? {intentPhrases: [...choice.intentPhrases]} : {}), rewardPreview: rewardDetails(choice, world)})) : [];
    const ending=progress?.完成?completedChoice(world,event.id,storyTurn??Infinity):null;
    const authoredEnding=event.authoredChoices&&ending&&stage?.choices.find(choice=>choice.id===ending.choiceId);
    const revisit=authoredEnding?.returnLine&&event.revisitLabel&&progress.完成故事轮次<(storyTurn??Infinity)
      ?{label:event.revisitLabel,text:authoredEnding.returnLine}:null;
    if (!relationships.has(event.portraitId)) relationships.set(event.portraitId, relationshipFor(world, event.portraitId, storyTurn ?? Infinity));
    const relationship = relationships.get(event.portraitId);
    let text = progress?.完成 ? ending?.text || '这段事件已记录完成。' : stage?.text || '';
    if(progress?.memory)text=text.replaceAll('{name}',progress.memory.partnerName||'当时的伙伴');
    if(deferred)text='这件事已暂缓。想继续时，可以从旅行记录主动恢复。';
    const focus = world.剧情.对话互动?.focus;
    const followupUsed = progress?.续谈故事轮次 <= (storyTurn ?? Infinity) ||
      (focus?.kind === 'event' && focus.id === event.id && focus.lastTurn <= (storyTurn ?? Infinity) && focus.startedTurn >= progress?.完成故事轮次) ||
      (progress?.完成 && require('./conversation-memory.cjs').view(world,scene.speaker,storyTurn).some(row=>
        row.turn >= progress.完成故事轮次 && row.player.includes(event.title)));
    return {id: event.id, title: event.title, questFollowup:QUEST_FOLLOWUP_IDS.has(event.id), status: progress?.完成 ? 'completed' : deferred ? 'deferred' : unmet.length ? 'locked' : 'available',
      ...(authoredEnding?.spokenReply?{endingReply:authoredEnding.spokenReply}:{}),
      ...(revisit?{revisit}:{}),
      ...(progress?.完成&&ending&&event.followupPrompt&&!followupUsed?{completionTalkLabel:event.completionTalkLabel}:{}),
      ...(event.followupLabel?{afterQuestId:event.requires.deliveredCharacterDuel.questId,followupLabel:event.followupLabel}:{}),
      ...(relationship ? {relationship} : {}),
      speaker: scene.speaker, actor: scene.actor, portraitId: scene.portraitId, text, choices, reason: unmet.join(' '), openQuestions: clone(scene.conversation?.questions || []),
      sceneTag: scene.sceneTag, musicEvent: scene.musicEvent, stageLines:clone(scene.stageLines), stageId: scene.stageId, conversation: clone(conversation),performance:clone(scene.performance),...(scene.fieldProp?{fieldProp:clone(scene.fieldProp)}:{}),...(scene.pokemon&&!progress?.完成?{pokemon:clone(scene.pokemon)}:{}),...(memory?{memory,canonicalIds:clone(event.canonicalIds)}:{})};
  });
  const active = events.find(event => event.status==='available' && world?.剧情?.关都事件?.进度?.[event.id]?.阶段 && !world?.剧情?.关都事件?.进度?.[event.id]?.完成) || events.find(event => event.status === 'available') || events.find(event => event.status === 'locked') || events.find(event=>event.status==='completed') || null;
  const scene = world.剧情.剧场;
  const last = scene?.地点===node&&scene.最近动作==='kanto-story-event'&&
    stateQuestReceipt(world,scene.故事轮次,storyTurn??Infinity);
  return {events, scene: active ? {eventId: active.id, title: active.title, status: active.status, speaker: active.speaker, portraitId: active.portraitId,
    stageId: active.stageId, text: active.text, ...(active.relationship ? {relationship:active.relationship} : {}), stageLines:clone(active.stageLines), choices: active.choices, reason: active.reason, actor: active.actor, conversation: clone(active.conversation),performance:clone(active.performance),openQuestions: clone(active.openQuestions || []),
    sceneTag: active.sceneTag, musicEvent: active.musicEvent,...(active.memory?{memory:clone(active.memory),canonicalIds:clone(active.canonicalIds)}:{})} : null,
    completed: Object.entries(world?.剧情?.关都事件?.进度 || {}).filter(([, progress]) => progress?.完成).map(([id]) => id),
    flags: {...(world?.剧情?.关都事件?.标记 || {})},journey:journalEntries(world,storyTurn??Infinity),...(last?{questReceipt:last}:{})};
}

function stateQuestReceipt(world,receiptTurn,storyTurn){
  if(!Number.isSafeInteger(receiptTurn)||receiptTurn>storyTurn)return null;
  const row=world.剧情.关都事件.记录.findLast(record=>record.故事轮次===receiptTurn);
  if(!row||!QUEST_FOLLOWUP_IDS.has(row.id))return null;
  const event=BY_ID.get(row.id),stage=event.stages.find(stage=>stage.id===row.阶段);
  const choice=stage?.choices.find(choice=>choice.id===row.选择);
  const speaker=stage?.speaker||event.speaker;
  if(!choice?.voiceReply||world.剧情.剧场.对白!==speaker+'：'+choice.text)return null;
  return {eventId:event.id,title:event.title,speaker,portraitId:stage.portraitId||event.portraitId,text:choice.voiceReply};
}

function prompt(world) {
  const state = world?.剧情?.关都事件;
  if (!state) return '';
  const recent = (state.记录 || []).slice(-6).map(row => ({event: BY_ID.get(row.id)?.title || row.id,
    stage: row.阶段, choice: row.选择, result: row.结果}));
  const current = view(world).scene;
  if (!recent.length && !current) return '';
  const active = current ? {eventId: current.eventId, title: current.title, status: current.status,
    stageId: current.stageId, speaker: current.speaker, text: current.text,
    conversation: current.conversation, ...(current.relationship ? {relationship:current.relationship} : {}), reason: current.reason} : null;
  return '【关都剧情事件记录】只呈现当前事件和当前阶段的对话设计；玩家自由交谈不会自动选择分支、推进状态或发奖，只有宿主确认的事件操作才会推进。一次只演当前场景的一个节拍，不替玩家作答，停在自然的回应空隙。已完成事件不重复呈现。当前对话：' +
    JSON.stringify({active, recent, flags: state.标记 || {}}).slice(0, 3800);
}

// Only local encounter lifecycle writers create this small receipt. Readers
// reconstruct meaning from canonical definitions and validate clock/identity.
function encounterOutcome(world,eventId,storyTurn){
 const p=world?.剧情?.关都事件?.进度?.[eventId],r=p?.encounterReceipt,e=BY_ID.get(eventId);
 if(!e?.stages.some(s=>s.choices.some(c=>c.wildEncounter)))return null;
 const c=e?.stages.find(s=>s.id===p?.阶段)?.choices.find(c=>c.id===p?.结果&&c.success&&!c.nextStage);
 if(!c||p.完成!==true||!Number.isSafeInteger(p.完成故事轮次)||p.完成故事轮次>storyTurn)return null;
 if(!c.wildEncounter)return {status:'declined',choiceId:c.id,text:'按本事件真实选择让它离开，没有开始这次野生相遇。'};
 const unknown={status:'unknown',text:'旧存档或回执不足，不能确认这次野生相遇的后续结果。'};
 if(!r||r.eventId!==eventId||r.speciesId!==c.wildEncounter.speciesId||r.sourceUid!==`story-wild-${eventId}`||
 !Number.isSafeInteger(r.createdTurn)||r.createdTurn!==p.完成故事轮次||!Number.isSafeInteger(r.turn)||r.turn<r.createdTurn||r.turn>storyTurn||
 !Number.isSafeInteger(r.round)||r.round<1)return unknown;
 if(world.战斗?.轮次===r.round&&!['pending','active'].includes(r.status)){const expected=['caughtParty','caughtPC'].includes(r.status)?'caught':r.status;if(world.战斗.状态!=='finished'||world.战斗.结果!==expected||r.battleId&&world.战斗.最近战斗ID!==r.battleId)return unknown;}
 const encounter=world.遭遇;
 if(['pending','active'].includes(r.status)){
  if(encounter?.originalEventId!==eventId||!encounter.队伍?.some(m=>m.uid===r.sourceUid&&m.图鉴编号===r.speciesId)||world.战斗?.轮次!==r.round||world.战斗?.状态!==r.status)return unknown;
 }else if(['caughtParty','caughtPC'].includes(r.status)){
  if(typeof r.battleId!=='string')return unknown;
  const legacyIdentity=r.caughtUid===`caught-${r.battleId}`;
  if(!legacyIdentity&&r.caughtUid!==r.sourceUid)return unknown;
  const party=world.队伍?.find(m=>m.uid===r.caughtUid),pc=world.电脑?.find(m=>m.uid===r.caughtUid),mon=party||pc;
  if(!['pokeball','greatball','ultraball','masterball','premierball','netball','diveball','nestball','repeatball','timerball','luxuryball','safariball'].includes(r.ball))return unknown;
  if(!mon||mon.收服图鉴编号!==r.speciesId||mon.收服来源!=='wild'||mon.捕获球!==r.ball||!legacyIdentity&&mon.捕获战斗ID!==r.battleId)return unknown;
  return {...clone(r),currentSpeciesId:mon.图鉴编号,status:party?'caughtParty':'caughtPC',text:party?'这次相遇已实际捕获，当前同行队伍中可核对该个体。':'这次相遇已实际捕获，当前存入电脑，可核对该个体。'};
 }else if(!['avoided','escaped','lose','win','draw'].includes(r.status)||r.status!=='avoided'&&typeof r.battleId!=='string')return unknown;
 return {...clone(r),text:({pending:'当前是可观察或离开的待战相遇，尚未捕获。',active:'这次野生战斗正在进行，尚未结算。',avoided:'已经主动离开这次相遇，没有捕获。',escaped:'已经从这次野生战斗逃离，没有捕获。',lose:'这次野生战斗已经败北，没有捕获。',win:'这次野生战斗已经战胜对手，没有捕获。',draw:'这次野生战斗已结束为平局，没有捕获。'})[r.status]};
}

function encounterFor(world,eventId,storyTurn){
  const completed=completedChoice(world,eventId,storyTurn),progress=world?.剧情?.关都事件?.进度?.[eventId];
  if(!completed||progress.完成故事轮次!==storyTurn)return null;
  const choice=BY_ID.get(eventId).stages.find(row=>row.id===completed.stageId)?.choices.find(row=>row.id===completed.choiceId);
  return choice?.wildEncounter?clone(choice.wildEncounter):null;
}

module.exports = {EVENTS: clone(EVENTS), definitionFor, ensure, validate, options, deferredChoice, authoredIntent, apply, prompt, view,encounterFor,encounterOutcome,relationshipFor,
  localQuestFollowups:(world,storyTurn)=>journalEntries(world,storyTurn??Infinity,true).filter(row=>row.local&&!row.completed)};
