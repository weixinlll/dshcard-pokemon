'use strict';

// Read-only scene directions. This module never accepts, advances or settles a quest.
const ordinary = [...require('./public/data/npc-quests.json'), ...require('./public/data/character-duel-quests.json')];
const deep = require('./public/data/deep-quests.json');
const maps = require('./public/data/map.json');
const {characters} = require('./public/data/stage-cast.json');
const audio = require('./public/data/story-audio.json');
const items = [...require('./public/data/items.json'), ...require('./public/data/field-items.json'), ...require('./public/data/special-balls.json')];
const {catalog} = require('./engine.cjs');
const byNode = new Map(maps.map(row => [row.id,row]));
const bySpecies = new Map(catalog.species.map(row => [row.id,row]));
const byItem = new Map(items.map(row => [row.id,row]));
const short = (text, max=160) => typeof text === 'string' ? text.slice(0,max) : '';
const scripts = {...require('./public/data/quest-drama-ordinary.json'),...require('./public/data/quest-drama-deep-a.json'),...require('./public/data/quest-drama-deep-b.json'),...require('./public/data/quest-drama-deep-c.json'),...require('./public/data/quest-drama-sevii.json')};
const actorAliases = {rival_late:'rival',rival_mid:'rival',rival_early:'rival'};
const authoredRows=[...ordinary.map(quest=>({quest,deep:false})),...deep.map(quest=>({quest,deep:true}))]
 .filter(row=>!row.quest.mergedInto);
const byQuest=new Map(authoredRows.map(row=>[row.quest.id,row]));
const ordinaryCount=authoredRows.findIndex(row=>row.deep);
const byActor=new Map();
for(const row of authoredRows){
 const id=row.quest.npcId;
 if(!byActor.has(id))byActor.set(id,[]);
 byActor.get(id).push(row);
}
const shortScenes=new Map();
for(const scene of require('./public/data/journey-short-scenes.json')){
 if(!shortScenes.has(scene.questId))shortScenes.set(scene.questId,scene);
}

function resolveActor(quest) {
 const id=actorAliases[quest?.npcId] || quest?.npcId;
 // An unknown named person must not silently become a famous character.
 const actor=characters.find(row=>row.trainerId===id||row.key===id);
 return actor ? {key:actor.key,figureId:actor.id,name:short(quest.npcName||actor.name,32),generic:actor.generic===true,
  emotions:Object.keys(actor.expressions||{}),poses:(actor.poses||[]).map(p=>({key:'pose-'+p.id,label:p.label}))} : null;
}

const generatedRows=world=>(Array.isArray(world?.委托?.随机委托)?world.委托.随机委托:[]).filter(quest=>!quest.mergedInto).map(quest=>({quest,deep:false}));
function hydrate(world,row){
 if(!row)return null;
 const record=world?.委托?.[row.deep?'深度记录':'记录']?.[row.quest.id];
 return !row.deep&&row.quest.legacyOnly&&!record?null:{...row,record};
}
function rowFor(world,id){
 return hydrate(world,byQuest.get(id)||generatedRows(world).find(row=>row.quest.id===id));
}
function rows(world) {
 return [...authoredRows.slice(0,ordinaryCount),...generatedRows(world),...authoredRows.slice(ordinaryCount)]
  .map(row=>hydrate(world,row)).filter(Boolean);
}

function recentQuestReceipt(world, turn) {
 const receipt=world?.剧情?.委托回执;
 if(!Number.isSafeInteger(turn)||!receipt||!Number.isSafeInteger(receipt.storyTurn)||receipt.storyTurn>turn||receipt.storyTurn<turn-1)return null;
 const row=rowFor(world,receipt.questId),record=row?.record;
 if(!record)return null;
 const valid=receipt.type==='accepted'?['active','ready'].includes(record.status)&&record.acceptedTurn===receipt.storyTurn:
  receipt.type==='stage-advanced'?row.deep&&['active','ready'].includes(record.status)&&currentStage(row)?.index>0&&record.stageTurn===receipt.storyTurn&&(!receipt.currentStage?.title||receipt.currentStage.title===currentStage(row).definition.title):
  receipt.type==='completed'?record.status==='completed'&&record.completedTurn===receipt.storyTurn:
  receipt.type==='partner-rebound'?row.deep&&record.bindingVersion===1&&record.lastReboundTurn===receipt.storyTurn&&record.boundPartnerUid===receipt.boundPartner?.uid:false;
 if(!valid)return null;
 return {类型:receipt.type,任务:row.quest.id,标题:short(row.quest.title,50),委托人:short(row.quest.npcName,24),
  回执轮次:receipt.storyTurn,事实:short(receipt.result,240),当前阶段:short(receipt.currentStage?.title,50)};
}

const kinds={
 'character-duel':'先核对已保存的战前选择与同行伙伴，再以正式战斗回执复盘指挥、换人与胜负。败北可恢复后重试，准备完成不能当作获胜，奖励只在交付后发放。',
 caught:'留意本次真实遭遇中接近和退开的不同反应；收服前停在接近与尝试，不预写结果。',
 'catch-type':'对照实际栖息地和目标属性辨认线索；属性相符不等于已经收服。',
 'catch-species':'先辨认指定物种的真实声音、形态或行动；不能用别的物种代替目标。',
 visit:'沿实际可达路线观察地标与伙伴反应；地图上的标注不能替代亲自到达。',
 deliver:'核对目标物品、购买来源与实际携带数量；未交付前不把物品从背包拿走。',
 camp:'从选营地、分配空间、守夜或收拾营地的一件小事展开，不一句话跳过整夜。',
 care:'给伙伴自己表达疲惫、舒服或不愿意的机会；照料结果由真实记录决定。',
 dex:'比较已经记录的物种与图鉴空白，不把看见或听说直接算为新收服。',
 bond:'展开一个双向的信任试探，允许误读后询问；不自行增加信赖。',
 badges:'从备战方法与对战理念的分歧展开，只依据已保存的徽章记录核对。',
 league:'围绕正式挑战的真实胜场和队伍压力交谈，不预写冠军或以练习赛充数。'
};

function generatedDrama(quest) {
 const actor=resolveActor(quest),profile=scripts.generatedProfiles?.[actor?.key] || {};
 return {motivation:profile.motivation||quest.description,tension:quest.duel?.character||profile.tension||'委托人需要结果，也担心自己的要求挤掉伙伴的选择。让他说明顾虑，接受玩家追问。',
  opening:profile.opening||'从委托人手头的实际工作谈起，让玩家追问为何需要这项帮助，再核对目标与报酬。',
  acceptance:'只在接取回执成功后确认目标、边界和报酬；让委托人回应玩家提出的担心，而不代替玩家保证结果。',
  delivery:'先逐项核对权威目标与正式交付回执，再回应旅途中实际发生的一处细节；不从剧情道具或口头承诺发放第二份报酬。',
  revisit:profile.revisit||'回访先问上次帮助中仍未说清的一处细节，回应真实经历；不自动生成后续任务或再次发奖。',
  stages:[{setup:quest.description,clue:[profile.clue,kinds[quest.objective?.kind]].filter(Boolean).join(''),complication:profile.complication||'若观察与委托人的预期不同，先区分事实与推测，让对方解释自己的立场；不会因此自动改变目标。',
   choice:'玩家可以追问、提出另一种解释或暂缓行动；停下来等回应，不替玩家决定。',verification:'逐项对照任务目标和真实进度，仍有缺项就明确说明，不以口头讲述代替结算。',
   bridge:'保留已经说清与仍待核对的部分，下次交谈从玩家的问题继续。',dialogue:profile.dialogue||[],performance:{emotion:'关心',camera:'全景交代工作环境，关键回应轻推。',music:'延续当前地点音乐',propIds:[],pokemon:[]}}]};
}

function currentStage(row) {
 if(row.deep&&row.record&&!Number.isInteger(row.record.stage))return null;
 const index=row.deep&&Number.isInteger(row.record?.stage)?row.record.stage:0;
 if(row.deep&&(index<0||index>=row.quest.stages.length))return null;
 const original=row.deep?row.quest.stages[index]:row.quest;
 if(!row.deep)return {index,definition:{...original,...require('./npc-quests.cjs').questDisplay(original,row.record)}};
 return {index,definition:row.deep&&row.record&&row.record.bindingVersion!==1&&original.legacyDescription?{...original,description:original.legacyDescription}:original};
}

function matchesField(row, world, planned) {
 const stage=currentStage(row),obj=stage?.definition.objective;
 if(!obj)return false;
 const node=byNode.get(planned?.action==='travel'?planned.payload?.node:world?.地图?.节点);
 if(obj.kind==='visit')return (!planned?.action||planned.action==='travel')&&node?.id===obj.node;
 if(['care','camp','bond'].includes(obj.kind))return planned?.action===obj.kind || obj.kind==='bond'&&['care','camp'].includes(planned?.action);
 if(obj.kind==='badges')return planned?.action==='challenge-gym';
 if(obj.kind==='league')return planned?.action==='special-battle'&&node?.id==='indigo';
 if(obj.kind==='deliver')return ['buy','visit-shop'].includes(planned?.action)&&(!planned.payload?.item||planned.payload.item===obj.item);
 if(!['caught','catch-type','catch-species','dex'].includes(obj.kind))return false;
 if(planned?.action&&planned.action!=='wild')return false;
 const ids=planned?.action==='wild'&&Number.isInteger(planned.payload?.speciesId)?[planned.payload.speciesId]:node?.encounters||[];
 return ids.some(id=>bySpecies.has(id)&&(obj.kind==='catch-type'?bySpecies.get(id).types.includes(obj.type):obj.kind==='catch-species'?id===obj.species:true));
}

function questPresent(world,quest,record){return require('./quest-gadgets.cjs').reportHere(world,quest,record);}

function selectRow(world, planned, input, turn) {
 const list=rows(world),text=String(input||'');
 const steps=planned?.action==='sequence'?(planned.payload?.actions||[]):[planned];
 const explicit=steps.findLast(step=>step?.payload?.questId||step?.payload?.deepQuestId);
 if(explicit)return list.find(row=>row.quest.id===(explicit.payload.questId||explicit.payload.deepQuestId))||null;
 const available=list.filter(row=>currentStage(row)&&(['active','ready','completed'].includes(row.record?.status)||row.quest.location===world?.地图?.节点));
 const named=available.filter(row=>text.includes(row.quest.title)).sort((a,b)=>b.quest.title.length-a.quest.title.length);
 if(named.length)return named[0];
 // An explicit main-story conversation keeps its own actor and scene.
 const focus=world?.剧情?.对话互动?.focus;
 if(focus?.kind==='quest'&&focus.node===world.地图?.节点&&(!planned?.action||planned.action==='story-converse'))return available.find(row=>row.quest.id===focus.id)||null;
 if(planned?.action==='story-converse'||focus)return null;
 const local=available.filter(row=>questPresent(world,row.quest,row.record));
 const active=row=>['active','ready'].includes(row.record?.status);
 const namedActor=local.filter(row=>text.includes(row.quest.npcName)).sort((a,b)=>Number(active(b))-Number(active(a))||(b.record?.acceptedTurn||0)-(a.record?.acceptedTurn||0));
 if(namedActor.length)return namedActor[0];
 const receipt=recentQuestReceipt(world,turn),receiptRow=receipt&&local.find(row=>row.quest.id===receipt.任务);
 if(receiptRow&&(!planned?.action||/quest/u.test(planned.action)))return receiptRow;
 // A past receipt can identify a continuing conversation, but never authorize
 // replaying its acceptance/completion performance after the freshness window.
 const continuing=!planned?.action&&/(?:我|我们|咱们)[^。！？\n]{0,20}(?:问|说|听|回应|回答|点头|摇头|沉默)|继续聊|接着聊|为什么|怎么|你(?:觉得|担心|想|说)/u.test(text);
 const prior=world?.剧情?.委托回执;
 const anchor=continuing&&prior&&Number.isSafeInteger(prior.storyTurn)&&prior.storyTurn<=turn&&local.find(row=>row.quest.id===prior.questId&&row.record);
 if(anchor)return anchor;
 const exploring=!!planned?.action||/观察|沿[^。！？\n]{0,20}看|查看|寻找|调查|辨认|留意|看看|看一看/u.test(text);
 const field=exploring?available.filter(row=>active(row)&&steps.some(step=>matchesField(row,world,step))).sort((a,b)=>(b.record.stageTurn||b.record.acceptedTurn||0)-(a.record.stageTurn||a.record.acceptedTurn||0)):[];
 if(field.length)return field[0];
 if(planned?.action==='quest-inquire')return local.filter(row=>!row.record).sort((a,b)=>Number(b.quest.generated)-Number(a.quest.generated))[0]||local.find(active)||null;
 if(/委托|托付|进展|调查|记录|上次|那件事/u.test(text))return local.find(active)||local.find(row=>row.record?.status==='completed')||null;
 return null;
}

function performancePlan(quest, stage, authored, world, phase, planned, input, turn) {
 const actor=resolveActor(quest),present=questPresent(world,quest,rowFor(world,quest.id)?.record);
 const perf=authored?.performance||{};
 const authoredTrack=String(perf.music||'').replace(/^story-/u,'');
 const musicId=Object.hasOwn(audio.tracks,authoredTrack)?authoredTrack:
  phase==='accepted'||phase==='unaccepted'?'quest-guide':
  phase==='completed'||phase==='revisit'||['care','bond','camp'].includes(stage.objective?.kind)?'camp-epilogue':audio.locations[world?.地图?.节点];
 const nativeMusic=Object.hasOwn(audio.tracks,musicId)?'story-'+musicId:null;
 const preferred=phase==='completed'?/thanks|praise|approve|cheer/u:phase==='unaccepted'||phase==='accepted'?/welcome|greet|guide|explain/u:stage.objective?.kind==='care'?/heal|care|reassure/u:/focus|glasses|explain|report|flower|guide/u;
 const pose=present?actor?.poses.find(p=>preferred.test(p.key)):null;
 const eligible=new Set(['active','pending'].includes(world?.战斗?.状态)?(world?.遭遇?.队伍||[]).map(mon=>mon.uid):[]);
 const party=world?.剧情?.初始御三家已选===true?world?.队伍||[]:[];
 const encounter=['active','pending'].includes(world?.战斗?.状态)?world?.遭遇?.队伍||[]:[];
 const bound=world?.委托?.深度记录?.[quest.id];
 const candidates=bound?.bindingVersion===1&&bound.boundPartnerUid&&['care','bond'].includes(stage.objective?.kind)?party.filter(mon=>mon.uid===bound.boundPartnerUid):[...party,...encounter];
 const obj=stage.objective;
 const addressed=mon=>mon.uid===planned?.payload?.uid||typeof mon.昵称==='string'&&mon.昵称.length>0&&String(input).includes(mon.昵称);
 const pokemon=candidates.filter(mon=>bySpecies.has(mon.图鉴编号)&&(['care','bond','camp'].includes(obj?.kind)?party.includes(mon):obj?.kind==='catch-species'?mon.图鉴编号===obj.species:obj?.kind==='catch-type'?bySpecies.get(mon.图鉴编号)?.types?.includes(obj.type):['caught','dex'].includes(obj?.kind)&&encounter.includes(mon))).sort((a,b)=>Number(addressed(b))-Number(addressed(a))).slice(0,2)
  .map(mon=>({uid:mon.uid,图鉴编号:mon.图鉴编号,名字:short(mon.昵称,24),来源:eligible.has(mon.uid)?'当前遭遇':'同行伙伴',outfit:mon.闪光===true?'shiny':'default',闪光:mon.闪光===true,
   ...(party.includes(mon)?{当前HP:mon.当前HP,状态:short(mon.状态,20)||'正常',伙伴心情:short(world?.羁绊?.伙伴?.[mon.uid]?.心情,24),共同记忆:(world?.羁绊?.伙伴?.[mon.uid]?.共同记忆||[]).filter(row=>!Number.isSafeInteger(row?.故事轮次)||row.故事轮次<=turn).slice(-1).map(row=>short(row?.事件,70)).filter(Boolean)}:{})}));
 const propIds=[...(Array.isArray(perf.propIds)?perf.propIds:[]),...(obj?.kind==='deliver'?[obj.item]:[])];
 const props=[...new Set(propIds)].filter(id=>byItem.has(id)&&Number.isInteger(world?.背包?.物品?.[id])&&world.背包.物品[id]>0).map(id=>({id:'item-'+id,名字:byItem.get(id).name}));
 return {人物:actor?{key:actor.key,figureId:actor.figureId,显示姓名:actor.name,职业立绘:actor.generic}:null,
  在场:present,人物位置:present?'委托人可在本地出场；具体站位仍以正文与宿主场景为准。':'委托人不在当前位置，不瞬移同行、不伪造实时通讯；现场由玩家与真实伙伴观察。',
  情绪意图:short(perf.emotion,24),可用表情:present?actor?.emotions||[]:[],动作意图:present?short(perf.poseIntent,80):'',...(pose?{专属动作:{outfit:pose.key,说明:pose.label,约束:'仅当这个动作确实发生时切换，动作结束恢复default。'}}:{}),
  运镜:short(perf.camera,120)||'wide交代环境，关键回应轻推，结束恢复双方全景。',音乐:nativeMusic||'延续实际地点现有音乐。',音乐约束:'使用已有原生音乐引用；当前已是合适曲目则延续，不每句重启。',
  主节拍演出:({accepted:'kanto-quest-accept',advanced:'kanto-quest-progress',completed:'kanto-quest-complete'})[phase]||null,
  物件:props,宝可梦候选:pokemon,闪光演出:pokemon.some(mon=>mon.闪光)?'kanto-shiny-entrance':null,伙伴互动:pokemon.length?'让其中一位真实伙伴用符合物种与当前状态的小动作表达不同意见或需要；玩家可以回应或暂缓。已有记忆可以呼应，未记录的习惯先观察，不套用所有伙伴都会喜欢的触摸、食物或动作。':null,约束:'候选不是登场命令；只调度正文真正出场者。闪光必须字段严格为true并先切shiny外观；道具展示不增减库存。'};
}

function getQuestDrama(questId, record, {world={},turn=world?.地图?.轮次,input='',planned=null}={}) {
 const found=rowFor(world,questId);
 if(!found)return null;
 const selected=record===undefined?found.record:record;
 const mistyFuture=questId==='misty-water-memory'&&selected?.mistyFlow===2&&selected.stage===0&&selected.status==='ready'&&Number.isSafeInteger(turn)&&world?.委托?.现场记录?.['misty-splash-relay']?.turn>turn;
 const actual=mistyFuture?require('./quest-gadgets.cjs').view(world,{storyTurn:turn}).quests.find(item=>item.id===questId):null;
 const row={...found,record:actual?{...selected,status:actual.status,progress:actual.currentStage.progress}:selected},current=currentStage(row);
 if(!current)return null;
 const {quest}=row,status=row.record?.status||'unaccepted';
 if(!['unaccepted','active','ready','completed'].includes(status))return null;
 if(Number.isSafeInteger(turn)&&['acceptedTurn','stageTurn','completedTurn'].some(key=>Number.isSafeInteger(row.record?.[key])&&row.record[key]>turn))return null;
 const authored=scripts[quest.id]||generatedDrama(quest);
 const source=quest.flowVersion&&row.record&&row.record.flowVersion!==quest.flowVersion?(authored.legacy||generatedDrama(quest)):authored,stage=source.stages?.[current.index];
 if(!stage)return null;
 const receipt=recentQuestReceipt(world,turn),related=receipt?.任务===quest.id?receipt:null;
 const phase=status==='completed'?(related?.类型==='completed'?'completed':'revisit'):status==='unaccepted'?'unaccepted':related?.类型==='accepted'?'accepted':related?.类型==='stage-advanced'?'advanced':status==='ready'?'ready':'field';
 const final=!row.deep||current.index===quest.stages.length-1;
 const selectedChoice=row.deep&&quest.choices.find(choice=>choice.id===row.record?.choiceId);
 const local=questPresent(world,quest,row.record);
 const result={任务:quest.id,地点:local?world.地图.节点:quest.location,标题:quest.title,委托人:quest.npcName,状态:status,情节阶段:phase,当前阶段:current.definition.title||quest.title,
  阶段序号:current.index+1,阶段总数:row.deep?quest.stages.length:1,阶段目标:short(current.definition.description,140),权威目标:current.definition.objective,真实进度:Number.isInteger(row.record?.progress)?row.record.progress:0,报酬约定:short(status === 'completed' && !row.deep ? require('./npc-quests.cjs').rewardReceiptText(row.record) : quest.rewardPreview,140),
  诉求:short(source.motivation),人物冲突:short(source.tension),
  约束:'以下是可展开的原创安排，不是已发生事实；先回应玩家这句话，每轮只展开一处，不替玩家发言、选择或结算。'};
 const ambient=require('./quest-scenes.cjs').ambient(world,{turn});if(ambient.length)result.本地已发生变化=ambient;
 result.节奏='围绕当前发现或分歧充分展开具体过程、数轮自然来往和伙伴反应，在需要玩家决定时留出空隙。不要限定两到四句或等玩家追问才补上必要过程；已核对的目标不重复跑腿，不把全部资料一次念完，关键情绪场景可适度放慢。';
 const asking=String(input||'');
 if(/为什么|为何|担心|意义|非得|目的|值得/u.test(asking))result.本轮回应重点='先解释人物这项诉求背后的具体顾虑，回应质疑；不重新念目标、不强迫玩家认同。';
 else if(/不对|矛盾|依据|线索|另一|别的|比较|误会/u.test(asking))result.本轮回应重点='围绕当前阶段的一处可核实线索讨论不同解读；允许人物承认不确定，下一步能观察即可，不增设隐藏条件。';
 if(phase==='unaccepted'){
  result.当前节拍=short(source.opening,240);result.可追问=short(stage.choice);
  if(row.deep)result.可商议方案=quest.choices.map(choice=>({id:choice.id,说明:short(choice.label,90),费用:choice.cost||{}}));
  result.接取边界='尚未接取；说明目标和真实报酬后等玩家决定，不播接取或完成演出。';
 }else if(phase==='accepted'){
  result.当前节拍=short(source.acceptance,220);result.接下来可探索=short(stage.setup);result.可追问=short(stage.choice);
 }else if(phase==='advanced'){
  result.上一阶段核对=short(source.stages[current.index-1]?.verification);result.当前节拍=short(source.stages[current.index-1]?.bridge);
  result.接下来可探索=short(stage.setup);result.边界='回执只确认上一阶段已报告；新阶段的线索与结果仍未发生。';
 }else if(phase==='ready'){
  result.当前节拍=short(stage.verification,220);result.人物选择=short(stage.choice);
  result.交付边界=final?'目标已达成，尚未最终交付。等待真实completed回执后才演完成与奖励。':'仅当前阶段可报告；不是整项完成，不能发最终奖励。';
 }else if(phase==='completed'||phase==='revisit'){
  result.当前节拍=short(phase==='completed'?source.delivery:source.revisit,240);
  result.交付边界=phase==='completed'?'承接本次真实交付，报酬只复述回执。':'这项已交付；回访从已有经历谈起，不重演交付、不重复发奖。';
 }else{
  result.当前节拍=short(stage.setup);result.可探索线索=short(stage.clue);result.可出现的波折=short(stage.complication);result.可由玩家决定=short(stage.choice);
 }
 const shortScene=shortScenes.get(quest.id);
 if(local&&status==='unaccepted'&&shortScene){
  const invitation=shortScene.steps.find(step=>!step.partner).text;
  result.当前节拍=shortScene.opening;
  result.候选台词=[invitation];
  delete result.可探索线索;
  delete result.可出现的波折;
 }else if(local&&!['completed','revisit'].includes(phase)&&Array.isArray(stage.dialogue))result.候选台词=stage.dialogue.slice(0,2).map(line=>short(line,100));
 if(selectedChoice)result.已选方案={id:selectedChoice.id,说明:short(selectedChoice.label,80),...(status==='completed'?{实际结尾:short(row.record?.mistyRelayDone===true?row.record.ending:selectedChoice.echo,180)}:{边界:'接取时已选定；效果与结尾不能提前当作已发生。'})};
 if(related)result.最近回执=related;
 const relationships=[...(byActor.get(quest.npcId)||[]),...generatedRows(world).filter(row=>row.quest.npcId===quest.npcId)]
  .map(row=>hydrate(world,row)).filter(other=>other&&other.quest.id!==quest.id&&other.record?.status==='completed'&&
    Number.isSafeInteger(other.record.completedTurn)&&other.record.completedTurn<=turn).sort((a,b)=>b.record.completedTurn-a.record.completedTurn).slice(0,1);
 if(relationships.length)result.与此人的已记经历=relationships.map(other=>({任务:other.quest.title,交付轮次:other.record.completedTurn,约束:'可用这一真实共同经历改变这次询问的语气；不编造私交升级、同行承诺或新的奖励。'}));
 const fieldMemories=require('./quest-scenes.cjs').memories(world,{questId:quest.id,turn});
 // The detailed receipts below already carry exact evidence and commitments.
 // Retain the memory index without repeating its prose in the host prompt.
 if(fieldMemories.length)result.真实现场记忆=fieldMemories.map(({consequence,conclusion,said,...memory})=>memory);
 const fieldProgress=require('./quest-scenes.cjs').context(world,{questId:quest.id,turn});
 if(fieldProgress.length){
  result.现场核对=fieldProgress;
  // Authored stage summaries contain possible branches. Once a real field
  // receipt exists, only that receipt may describe what has happened.
  delete result.可探索线索;delete result.可出现的波折;delete result.候选台词;
  if(phase==='advanced'&&fieldMemories.length)result.当前节拍=fieldMemories.at(-1).said;
  const commitment=fieldProgress.findLast(row=>row.consequence)?.consequence;
  if(commitment){result.本轮可追问=commitment.question;result.已说出尚未核实履行=commitment.promise;}
  if(current.definition.objective?.kind==='scene'){
   const currentField=fieldProgress.findLast(row=>row.next);
   if(currentField?.next){result.当前节拍=currentField.next.question;result.可由玩家决定='只执行现场当前选项；自由讨论不改变已保存选择。';}
  }
 }
 if(quest.id==='misty-water-memory'&&row.record?.mistyFlow===2&&(current.index===0||row.record.mistyRelayDone===true)){
  const relay=fieldProgress.find(item=>item.sceneId==='misty-splash-relay');
  result.当前阶段=row.record.mistyRelayDone?'水花接力':'可达鸭的水花接力';
  result.阶段目标=row.record.mistyRelayDone?'按真实接力记录交付。':'选择已有水属性伙伴，在道馆参加浮圈接力；也可走原有捕获路线。';
  if(row.record.mistyRelayDone)result.权威目标={kind:'scene',sceneId:'misty-splash-relay'};
  result.当前节拍=relay?.status==='completed'?'只承接现场已保存的伙伴、动作和反馈；等待实际交付回执。':relay?.status==='active'?'只承接已保存的第一动作和反馈，等待玩家决定当前第二步。':'小霞请玩家选择实际的水属性伙伴及动作；尚未选定前不预演结果。';
  delete result.上一阶段核对;delete result.接下来可探索;delete result.可追问;delete result.人物选择;delete result.可由玩家决定;delete result.候选台词;
  result.边界='只引用现场回执；不得补写新收服、24号道路探访或伙伴照护。';
 }
 if(quest.id==='lavender-care'&&row.record?.flowVersion===2){
  const field=fieldProgress.find(item=>item.sceneId===row.record.fieldScene),followup=field?.followup;
  result.权威目标={kind:'scene',sceneId:row.record.fieldScene};
  if(field?.next){result.当前节拍=field.next.question;result.可由玩家决定='仅执行当前开放的现场选择；谈论照护不会补齐记录。';}
  else if(followup&&!['completed','revisit'].includes(phase))result.当前节拍='现场观察已完成，现在就能向乔伊交付。以后想聊伙伴近况，可以再来。';
  result.阶段目标='和乔伊完成现场观察，然后在紫苑镇交付。';
  result.照护核对={现场完成:Boolean(followup),...(followup?{伙伴:followup.partner,实际照护:followup.care||null}:{})};
  result.边界='现场不治疗、不解除状态、不发奖；care只确认真实照护动作，体力与状态仍以当前MVU为准。乔伊的回访承诺不等于已经履行。';
 }
 if(current.definition.objective?.kind==='character-duel'){
  const review=require('./quest-duels.cjs').reviewLine(world,quest.id,turn);
  if(review){
   result.当前节拍=review;
   if(status!=='completed')result.候选台词=[review];
  }
 }
 if(local&&quest.id==='viridian-poison-study'){
  const comparison=require('./npc-quests.cjs').poisonStudyLine(world,row.record);
  if(comparison){
   result.当前节拍=comparison;
   if(status==='ready')result.候选台词=[comparison];
   if(phase==='revisit')result.本轮可追问='下次遇到一种没见过的伙伴，你会先核对图鉴，还是先看它眼下有没有不舒服？';
  }
 }
 result.舞台=performancePlan(quest,current.definition,stage,world,phase,planned,input,turn);
 if(current.definition.objective?.kind==='field-scene'&&row.record){
  const completed=require('./quest-scenes.cjs').ordinaryCompletion(world,quest.id,row.record,turn);
  result.权威目标={...current.definition.objective,completed:Boolean(completed),...(completed?{partner:completed.partner,choices:completed.choices}: {})};
  result.阶段目标=status==='completed'?result.阶段目标:completed?`现场观察已完成。现在可在这里向${quest.npcName}交付。`:quest.description;
  result.边界='只承接真实现场选择和同UID伙伴的参与；现场不自动增加信赖、改变归属、治疗或消耗物品，聊天不补齐步骤，约定不等于后来已经履行，奖励只在交付回执后发生。';
 }
 return result;
}

function questDrama(world,planned,turn,input='') {
 const row=selectRow(world,planned,input,turn);
 const context=row&&getQuestDrama(row.quest.id,row.record,{world,planned,turn,input});
 const focus=world?.剧情?.对话互动?.focus;
 const talkingQuest=planned?.action==='story-converse'?planned.payload?.questId:!planned?.action&&focus?.kind==='quest'&&focus.node===world?.地图?.节点?focus.id:null;
 // The focused conversation has the same complete field receipts. Refer to
 // them once so a full party and prior dialogue still fit the host budget.
 if(context?.现场核对&&talkingQuest===context.任务&&world.剧情?.初始御三家已选===true&&world.战斗?.状态==='finished'&&questPresent(world,row.quest,row.record)){
  delete context.现场核对;context.现场核对引用='当前剧情互动焦点的fieldContinuity，只有其中记录的动作和承诺可以引用。';
 }
 return context?[context]:[];
}

module.exports={getQuestDrama,questDrama,recentQuestReceipt,resolveActor,definitions:()=>structuredClone(scripts),rows,questPresent};
