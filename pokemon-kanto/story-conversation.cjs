'use strict';

const campaign = require('./story-campaign.cjs');
const storyEvents = require('./kanto-story-events.cjs');
const eventDefinitions = require('./kanto-story-events.cjs').EVENTS;
const stageCast = require('./public/data/stage-cast.json').characters;
const stageAudio = require('./public/data/story-audio.json').tracks;
const {vocative}=require('./conversation-memory.cjs');

// Bound the saved counters, while a valid conversation can continue until the
// player leaves, selects another scene or explicitly ends it.
const MAX_TURNS = 12;
const clone = value => structuredClone(value);
const isObject = value => value && typeof value === 'object' && !Array.isArray(value);

function cleanState(world, create = false) {
  if (!isObject(world?.剧情)) {
    if (!create) return null;
    world.剧情 = {};
  }
  const state = isObject(world.剧情.对话互动) ? world.剧情.对话互动 : create ? (world.剧情.对话互动 = {}) : null;
  if (!state) return null;
  state.version = 1;
  const focus = state.focus;
  if (!isObject(focus) || !['event', 'chapter', 'prologue', 'quest','field','mythic','service','encounter'].includes(focus.kind) ||
      typeof focus.id !== 'string' || !Number.isSafeInteger(focus.turns) || focus.turns < 0 || focus.turns > MAX_TURNS ||
      !Number.isSafeInteger(focus.beat) || focus.beat < 0 || focus.beat > MAX_TURNS || !Number.isSafeInteger(focus.startedTurn) || focus.startedTurn < 0 ||
      !Number.isSafeInteger(focus.lastTurn) || focus.lastTurn < 0 || typeof focus.node !== 'string') {
    state.focus = null;
  } else {
    state.focus = {kind:focus.kind,id:focus.id,node:focus.node,startedTurn:focus.startedTurn,lastTurn:focus.lastTurn,turns:focus.turns,beat:focus.beat};
  }
  return state;
}
function stateFor(world) { return cleanState(world, true); }
function ensure(world) { cleanState(world, false); return world; }

function eventDrama(world, eventId, turn) {
  // The legacy event view normalizes its argument. Keep this projection wholly
  // read-only, including when a caller supplies an old, partially saved world.
  // Map turns and host story turns are separate clocks. Prefer the supplied
  // host turn; otherwise use only saved clock fields, never the records being
  // validated (which would let a future record validate itself).
  const limit = Number.isSafeInteger(turn) && turn >= 0 ? turn : Math.max(0,...[
    world?.地图?.轮次,world?.剧情?.剧场?.故事轮次,world?.剧情?.对话互动?.focus?.lastTurn,world?.剧情?.最近行动?.turn
  ].filter(value=>Number.isSafeInteger(value)&&value>=0));
  const view = storyEvents.view(world,{storyTurn:limit,readOnly:true,eventId});
  const scene = eventId ? view.events.find(row => row.id === eventId) : view.scene;
  if (!scene || !['available','completed'].includes(scene.status)) return null;
  const definition = storyEvents.definitionFor(world,scene.id || scene.eventId);
  const stage = definition?.stages.find(row => row.id === scene.stageId);
  if (!stage || (stage.node || definition.node) !== world?.地图?.节点) return null;
  const progress = world?.剧情?.关都事件?.进度?.[definition.id];
  const rows = world?.剧情?.关都事件?.记录 || [];
  const reaches = (from, to, seen=new Set()) => {
    if (from === to) return true;
    if (seen.has(from)) return false;
    seen.add(from);
    return definition.stages.find(row => row.id === from)?.choices.some(choice => choice.success && choice.nextStage && reaches(choice.nextStage,to,seen)) || false;
  };
  const history = rows.filter(row => row.id === definition.id && Number.isSafeInteger(row.故事轮次) && row.故事轮次 > 0 && row.故事轮次 <= limit).flatMap(row => {
    const at = definition.stages.find(candidate => candidate.id === row.阶段);
    const choice = at?.choices.find(candidate => candidate.id === row.选择);
    if (!choice || !reaches(at.id,stage.id)) return [];
    const expected = choice.defer ? '暂缓' : !choice.success ? '未成功' : choice.nextStage ? '继续' : '成功';
    if (row.结果 !== expected) return [];
    if (choice.nextStage && !reaches(choice.nextStage,stage.id)) return [];
    if (expected === '成功' && !(progress?.完成 === true && progress.阶段 === at.id && progress.结果 === choice.id && progress.完成故事轮次 === row.故事轮次)) return [];
    return [{stageId:at.id,choiceId:choice.id,turn:row.故事轮次,result:expected,text:choice.text}];
  }).slice(-4);
  const completed = progress?.完成 === true;
  const loggedFinal=completed&&history.findLast(row=>row.result==='成功'&&row.choiceId===progress.结果);
  const hasFinalReceipt=rows.some(row=>row.id===definition.id&&(row.结果==='成功'||definition.stages.find(at=>at.id===row.阶段)?.choices.some(choice=>choice.id===row.选择&&choice.success&&!choice.nextStage)));
  const savedFinal=completed&&!hasFinalReceipt&&stage.choices.find(choice=>choice.id===progress.结果&&choice.success&&!choice.nextStage);
  // The bounded log may have evicted the receipt. The canonical saved ending
  // remains authoritative; project only that ending, never missing middle steps.
  const final=loggedFinal||(savedFinal&&Number.isSafeInteger(progress.完成故事轮次)&&progress.完成故事轮次>0&&progress.完成故事轮次<=limit ?
    {stageId:stage.id,choiceId:savedFinal.id,text:savedFinal.text,turn:progress.完成故事轮次,source:'saved-completion'}:null);
  if (completed && !final) return null;
  // The event view has already resolved the real earlier branch's variant.
  // Raw stage choices may contain only a generic ending for that same choice.
  if (final) final.text = scene.text;
  const authored = scene.conversation || stage.conversation || definition.conversation || {};
  const conversation = completed ? {
    focus:'这件事已经完成。用已确认的选择承接人物的近况，聊完这一点就自然收束。'+(scene.memory ? '真实旧选择：'+[...scene.memory.events.map(r=>r.eventId+':'+r.choiceId),...scene.memory.chapters.map(r=>r.chapterId+':'+r.choiceId)].join('；')+'。'+scene.memory.boundary : ''),
    ...(definition.followupPrompt ? {playerPrompt:definition.followupPrompt} : {}),
    beats:[], questions:[], revisit:authored.revisit,
    pacing:'先回应玩家的问题，围绕具体行动和伙伴反应自然展开，在需要选择时留白；旧线索只作为已记录的记忆，不自动生成后续进度。'
  } : clone(authored);
  const figure = stageCast.find(row => row.trainerId === (stage.portraitId || definition.portraitId) || row.key === (stage.portraitId || definition.portraitId));
  const perf = scene.performance || stage.performance || {};
  const performance = {
    emotion:String(perf.emotion || '').slice(0,60),poseIntent:String(perf.poseIntent || '').slice(0,140),
    camera:String(perf.camera || '').slice(0,180),music:Object.hasOwn(stageAudio,perf.music) ? perf.music : null,
    nativeMusic:Object.hasOwn(stageAudio,perf.music) ? 'story-'+perf.music : null,
    ...(figure ? {figureId:figure.id,emotions:Object.keys(figure.expressions || {}),poses:(figure.poses || []).map(pose => ({outfit:'pose-'+pose.id,label:pose.label}))} : {}),
    constraint:'只调用实际在场人物、当前表情和已有动作；poseIntent是意图，不是新增动作ID。音乐合适则延续，不逐句重启。回忆不把远方人物瞬移到当前位置。'
  };
  const stageStartedTurn = history.findLast(row => row.result === '继续' && definition.stages.find(s=>s.id===row.stageId)?.choices.find(c=>c.id===row.choiceId)?.nextStage === stage.id)?.turn || 0;
  return {kind:'event',id:definition.id,node:stage.node || definition.node,title:definition.title,
    actor:stage.speaker || definition.speaker,stageId:stage.id,status:completed?'revisit':'available',
    text:completed ? final.text : scene.text,conversation,performance,history,stageStartedTurn,
    ...(scene.relationship ? {relationship:scene.relationship} : {}),
    ...(storyEvents.encounterOutcome(world,definition.id,limit)?{encounterOutcome:storyEvents.encounterOutcome(world,definition.id,limit)}:{}),
    ...(scene.memory ? {memory:clone(scene.memory),canonicalIds:clone(scene.canonicalIds)} : {}),
    ...(completed ? {actualBranch:{stageId:stage.id,choiceId:final.choiceId,text:final.text,turn:final.turn,...(final.source?{source:final.source}:{})}} : {}),
    constraint:'仅当前阶段；编排不是历史，未选线索和未来阶段不算发生。深入追问可选，不新增跑腿、隐藏计数、强制对白或奖励。'};
}

function locate(world, kind, id, turn) {
  const node = world?.地图?.节点;
  if(kind==='encounter'){
    const encounter=world?.遭遇,mon=encounter?.队伍?.[0];
    if(world?.战斗?.状态!=='pending'||encounter?.类型!=='wild'||!id||mon?.uid!==id)return null;
    const commission=require('./mythical-quests.cjs').encounterContext(world,id);
    return {kind,id,node,title:'眼前的'+mon.昵称,actor:mon.昵称,
      wildContext:{uid:id,species:mon.图鉴编号,shiny:mon.闪光===true,observed:require('./wild-observation.cjs').context(mon),...(commission?{commission}:{})}};
  }
  if(kind==='service'){
    const service=require('./trade-evolution.cjs').view(world);
    if(id!==service.id||!service.available||world.战斗?.状态!=='finished')return null;
    return {kind,id,node,title:service.title,actor:service.speaker,
      serviceContext:{rules:service.rules,partners:service.candidates.map(mon=>({uid:mon.uid,name:mon.name,speciesId:mon.speciesId,shiny:mon.shiny,heldItem:mon.heldItem,receipt:mon.receipt,pending:mon.pending}))},
      conversation:{focus:'正辉先回应玩家关于回送、进化或同个体的疑问，再按这次真实记录解释。伙伴可以暂缓，谈话不触发回送或进化，也不代替玩家接受。',
        beats:[],questions:[],pacing:'围绕当前场景充分展开交流和具体反应，给玩家或伙伴留出回应，不限定对白句数。'}};
  }
  if(kind==='mythic')return require('./mythical-quests.cjs').dialogue(world,id)[0]||null;
  if (kind === 'event') {
    return eventDrama(world,id,turn);
  }
  if(kind==='field'){
    const scene=require('./quest-scenes.cjs').view(world,{storyTurn:turn}).find(scene=>scene.id===id);
    if(!scene)return null;
    const fieldContinuity=require('./quest-scenes.cjs').context(world,{questId:scene.questId,turn});
    const current=fieldContinuity.find(row=>row.sceneId===id);
    return {kind,id,node,title:scene.title,actor:scene.speaker,actualFieldHistory:scene.history,
     fieldContinuity,conversation:{
      focus:(scene.status!=='active'?'承接这段真实完成的现场互动。若有personalGift，用人物自己的语气递出，在玩家收下后按背包回执续写。':'现场尚未完成，只承接actualFieldHistory内已发生的动作。玩家可以观察新细节、问为什么、提出另一种办法或先停一停。人物根据自己的处境回应这个想法，给出能继续试探的线索或条件。余下步骤由玩家亲自决定。')+'先回应玩家刚才的话。人物记得玩家选的观察方式和参与伙伴，不把别的分支当作发生。',
      beats:[],questions:[current?.next?.question||current?.consequence?.question].filter(Boolean),pacing:'让人物充分回应当前话题，允许分歧、追问或告别，不限定对白句数，不继续派跑腿任务。'
    }};
  }
  if(kind==='quest'){
    const scene=require('./quest-drama.cjs').getQuestDrama(id,undefined,{world,turn});
    if(scene?.地点!==node||world?.战斗?.状态!=='finished'||world.剧情?.初始御三家已选!==true)return null;
    const nessa=id==='nessa-harbor-afterglow'&&scene.状态==='completed'
      ? require('./quest-scenes.cjs').ordinaryCompletion(world,id,world.委托?.记录?.[id],turn) : null;
    const playerPrompt=nessa&&(nessa.choices.includes('singles-sunset')
      ? '我问露璃娜：“现在还想去长椅边看一会儿落日吗？”'
      : '我问露璃娜：“刚才你是从哪一刻开始觉得可以抢回主动的？”');
    const gift=scene.现场核对?.find(row=>row.personalGift)?.personalGift;
    const focus=scene.状态!=='completed'?[scene.诉求,scene.人物冲突,scene.阶段目标].filter(Boolean).join(' '):
      nessa?'委托已交付。只回应当下的邀请或实战问题，长椅边的相处还没有发生。':
      gift?.status==='可以当面收下'?'委托报酬已结清。回应玩家对这份私人赠礼的态度，尚未表态时给他留出决定的余地。':
      '委托已交付。承接现场留下的变化，聊聊同行伙伴或委托人的近况。已领过的谢礼不再递出。';
    return {kind,id,node,title:scene.标题,actor:scene.委托人,...(scene.现场核对?{fieldContinuity:scene.现场核对}:{}),conversation:{
      focus,
      beats:[scene.当前节拍,scene.可探索线索||scene.接下来可探索].filter(Boolean),
      questions:[scene.本轮可追问||scene.可追问||scene.可由玩家决定||scene.人物选择].filter(Boolean),
      pacing:scene.节奏,...(playerPrompt?{playerPrompt}:{})
    }};
  }
  const view = campaign.view(world);
  if (kind === 'prologue') {
    const scene = view.phase === 'prologue' && view.scene?.id === id ? view.scene : null;
    return scene && (node===scene.location||node==='route1') ? {kind,id,node,actor:scene.actor,title:scene.title,conversation:scene.conversation} : null;
  }
  if (kind === 'chapter') {
    const scene = view.phase === 'chapter' && view.scene?.id === id ? view.scene : null;
    if(scene && node === scene.location)return {kind,id,node,actor:scene.actor,title:scene.title,conversation:scene.conversation};
    const revisit=view.revisits.find(row=>row.id===id);
    return revisit ? {kind,id,node,actor:revisit.actor,title:revisit.title,
      conversation:{focus:'回顾上次共同处理的事情',beats:revisit.lines.map(line=>line.text),questions:[]}} : null;
  }
  return null;
}

function resolve(world, focus, turn) {
  if (!focus || focus.node !== world?.地图?.节点) return null;
  return locate(world, focus.kind, focus.id,turn);
}

function targetOf(input) {
  const targets=[['event',input?.eventId],['chapter',input?.chapterId],['quest',input?.questId],['field',input?.fieldSceneId],['mythic',input?.mythicQuestId],['service',input?.serviceId],['encounter',input?.encounterUid],['prologue',input?.prologue===true?campaign.data().prologue.id:null]]
    .filter(([,id])=>typeof id==='string'&&id);
  return targets.length===1?targets[0]:null;
}
function targetPayload({kind,id}) {
  return kind==='prologue'?{prologue:true}:kind==='field'?{fieldSceneId:id}:kind==='mythic'?{mythicQuestId:id}:kind==='encounter'?{encounterUid:id}:{[kind+'Id']:id};
}

function begin(world, target, storyTurn = world?.地图?.轮次 || 0) {
  if (!isObject(target)) throw new Error('请选择一段当前开放的剧情对话。');
  const requested=targetOf(target);
  if(!requested)throw Error('剧情对话目标无效；请选择一段当前开放的剧情或委托。');
  const [kind,id]=requested;
  const resolved = locate(world, kind, id,storyTurn);
  if (!resolved) throw new Error('这段剧情当前不在当前位置开放；请先前往对应地点或满足前置条件。');
  const turn = Number.isSafeInteger(storyTurn) && storyTurn >= 0 ? storyTurn : 0;
  const state = stateFor(world), prior = state.focus;
  const same = prior?.kind === kind && prior.id === id && prior.node === resolved.node;
  if (!same) state.focus = {kind,id,node:resolved.node,startedTurn:turn,lastTurn:turn,turns:0,beat:0};
  else if(prior.lastTurn<turn)advance(world,turn);
  if (kind==='event' && resolved.status==='revisit') {
    const record=world.剧情.关都事件.进度[id];
    record.续谈故事轮次 ??= turn;
  }
  return {focus:view(world),playerText:playerText(resolved, state.focus)};
}

function playerText(target, focus) {
  const actor = typeof target.actor === 'string' ? target.actor : target.actor?.name;
  if(target.kind==='encounter')return `我对${actor}轻声说：「我会留在这里，等你决定要不要靠近。」`;
  if(target.conversation?.playerPrompt)return target.conversation.playerPrompt;
  const name = actor || '眼前的人物';
  return `我想继续和${name}聊聊${target.title}这件事，问问对方最在意什么。`;
}

function advance(world, storyTurn, input) {
  const state = cleanState(world, false), focus = state?.focus;
  if (!focus || !Number.isSafeInteger(storyTurn) || storyTurn < 0 || focus.lastTurn >= storyTurn) return false;
  const target = resolve(world, focus,storyTurn);
  if (!target) { state.focus = null; return false; }
  // A story turn is not automatically a conversation beat. Quiet observation,
  // unrelated narration and hypothetical questions cannot consume this focus.
  // Omitted input keeps the explicit low-level advance API backwards compatible.
  if (input !== undefined && !continuesConversation(input)) return false;
  if (target.stageStartedTurn > focus.startedTurn) {
    focus.startedTurn=target.stageStartedTurn;focus.turns=0;focus.beat=0;
  }
  const beatCount = Math.max(1, target.conversation?.beats?.length || 1);
  focus.turns = Math.min(focus.turns + 1, MAX_TURNS);
  focus.beat = Math.min(focus.beat + 1, beatCount);
  focus.lastTurn = storyTurn;
  return true;
}

function continuesConversation(input) {
  const text=String(input||'').trim();
  if (!text || text.length>4000) return false;
  const outside=text.replace(QUOTE_SEGMENTS,'');
  if(!outside.trim()&&QUOTED.test(text))return true;
  if (MOVEMENT.test(outside)||ENCOUNTER.test(outside)||HEAL.test(outside)||
      /如果|假如|要是|万一|听说|据说|昨天|曾经|回忆/u.test(outside)) return false;
  return DIRECT_CUE.test(outside)||PLAYER_ADDRESS.test(outside)||/^(?:为什么|为何|怎么|那(?:你|这|它)|真的吗|能具体说说|我明白了|我不同意)/u.test(outside)||
    /(?:我|我们|咱们)[^。！？\n]{0,18}(?:听(?:她|他|对方|小黄|下去)|继续听|追问|回应|回答|点头|摇头|保持沉默)/u.test(outside);
}

function clear(world) {
  const state = cleanState(world, false);
  if (!state) return false;
  const changed = state.focus !== null;
  state.focus = null;
  return changed;
}

function view(world, turn) {
  const focus = world?.剧情?.对话互动?.focus;
  if(Number.isSafeInteger(turn)&&focus?.lastTurn>turn)return null;
  const fallbackTurn = ['quest','field'].includes(focus?.kind) ? focus.lastTurn : undefined;
  const target = resolve(world, focus,turn ?? fallbackTurn);
  if (!target) return null;
  return conversationView(world,target,focus,turn);
}

function conversationView(world,target,focus,turn){
  const projected=focusView(target,focus);
  return target.kind==='encounter'?projected:{...projected,rememberedDialogue:require('./conversation-memory.cjs').context(world,{actor:typeof target.actor==='string'?target.actor:target.actor?.name,turn})};
}
function focusView(target, focus) {
  const stageChanged=target.stageStartedTurn > focus.startedTurn;
  const beat=stageChanged ? 0 : focus.beat;
  const beats = Array.isArray(target.conversation?.beats) ? target.conversation.beats : [];
  const questions = Array.isArray(target.conversation?.questions) ? target.conversation.questions : [];
  return {
    kind:focus.kind,id:focus.id,node:focus.node,turns:stageChanged?0:focus.turns,beat,
    title:String(target.title || '').slice(0,120),
    actor:typeof target.actor === 'string' ? target.actor.slice(0,80) : String(target.actor?.name || '').slice(0,80),
    focus:String(target.conversation?.focus || '').slice(0,700),
    beatText:String(beats[beat] || '').slice(0,400),
    openQuestion:String(questions[beat] || '').slice(0,240),
    revisit:String(target.conversation?.revisit || '').slice(0,280),
    ...(target.stageId ? {stageId:target.stageId,status:target.status,currentScene:String(target.text||'').slice(0,600),performance:clone(target.performance),history:target.history.map(row=>({...row,text:row.text.slice(0,180)})),...(target.actualBranch?{actualBranch:clone(target.actualBranch)}:{})} : {}),
    ...(target.relationship?{relationship:clone(target.relationship)}:{}),
    ...(target.encounterOutcome?{encounterOutcome:clone(target.encounterOutcome)}:{}),
    ...(target.mythicContext?{mythicContext:clone(target.mythicContext)}:{}),
    ...(target.serviceContext?{serviceContext:clone(target.serviceContext)}:{}),
    ...(target.wildContext?{wildContext:clone(target.wildContext)}:{}),
    ...(target.actualFieldHistory?{actualFieldHistory:clone(target.actualFieldHistory)}:{}),
    ...(target.fieldContinuity?{fieldContinuity:clone(target.fieldContinuity)}:{}),
    ...(target.conversation?.pacing ? {pacing:target.conversation.pacing} : {}),
  };
}

function preview(world, requested, turn) {
  if (!requested) return null;
  const identity=targetOf(requested);
  if(!identity)return null;
  const [kind,id]=identity;
  const target = locate(world,kind,id,turn);
  return target ? conversationView(world,target,{kind,id,node:target.node,turns:0,beat:0,startedTurn:0,lastTurn:0},turn) : null;
}

function prompt(world, requested, turn) {
  const current = preview(world,requested,turn) || view(world,turn);
  if (!current) return '';
  if(current.kind==='encounter'){
    const continuity=current.wildContext.commission?'专属委托只沿用现场和已选方案。人物的过往回应是记忆，除非当下正文确认他仍在场，否则别让他发言。':'';
    return '【眼前的野生宝可梦】继续同一只个体的相遇。用符合物种的叫声、姿态或距离回应玩家刚说的话，避免替它说人话。不要重演初次现身、另刷个体、写战斗按钮、代替玩家投球或改变信赖。保留已有观察，给下一次回应留空间。'+continuity+'现场：'+JSON.stringify(current);
  }
  const exhausted = !current.beatText;
  return '【当前剧情互动焦点】玩家已选择当前人物与场景，优先续谈，不切默认事件或主线。先回应玩家最新的话。闲聊可以简短，探索、救援与发现允许把眼前动作和结果写清，不强制压成2—4句。玩家转移话题时顺势接话，已问过的问题留到玩家主动提起。聊天不选择分支、不结算、不发奖。currentScene与history是当前已经确认的事实，不能退回入场或重演已经做完的动作。'+(current.status==='revisit'?'承接actualBranch与history中已经发生的事。给当前话题一句自然收尾，留给玩家决定还聊什么。':exhausted?'预设节拍已尽；依据玩家的话自由续谈，不循环重演。':'当前节拍只是人物可能关注的线索；不强推预设，不把未选或跳过的节拍当作已发生。')+'焦点资料：' + JSON.stringify(current);
}

const DIRECT_CUE=/(?:聊聊|聊天|交谈|谈谈|询问|问问|问一问|问|打听|请教|了解)/u;
const EXCLUDED_WORDS=/(?:不要|不去|不打|不战|不想|别(?:去|打|挑战|进入|买)|不能|禁止|取消|算了|如果|假如|要是|万一|希望|以后|将来|听说|据说|有人说|他说|她说)/u;
const RECOLLECTION=/(?:记得|回忆|刚才|昨天|曾经|上次)/u;
const QUOTED=/["“”‘’「」『』《》]/u;
const QUOTE_SEGMENTS=/["“”‘’「」『』《》][^"“”‘’「」『』《》]*["“”‘’「」『』《》]/gu;
const PLAYER_ADDRESS=/(?:我|我们|咱们)(?:先|再|轻声|耐心|认真|直接|小声|缓缓)*(?:(?:询问|问问|问一问|请教|打听|问)([^，,。！？；;：:\n]{1,30})|(?:向|对|跟|与|和)([^，,。！？；;：:\n]{1,20})(?:交谈|询问|请教|打听|问|说|讲|聊|谈))/u;
const MOVEMENT=/(?:前往|去往|赶往|走到|移动到|返回|回到|抵达|到达|出发|动身|进入(?:城市|道路|森林|洞穴|洞窟|岛|道馆|中心))/u;
const ENCOUNTER=/(?:遇到|遇见|遭遇|捕捉|收服|开始战斗|进入战斗|开始对战|开战|应战|迎战|挑战道馆|打一场|来一场(?:对战|战斗|切磋)?|切磋|挑战训练家)/u;
const HEAL=/(?:去|前往|进入|请|帮我|给我|使用).{0,10}(?:宝可梦中心|精灵中心|乔伊小姐)|(?:恢复队伍|治疗队伍)/u;
function endedByPlayer(input) {
  const text=String(input||'').replace(QUOTE_SEGMENTS,'');
  if(/(?:如果|假如|要是|万一|会不会|会怎样|听说|据说|有人说|他说|她说|回忆|曾经)/u.test(text))return false;
  return /(?:(?:先不|暂不|暂时不|不想|不再|不)(?:再|继续)?(?:和|与|跟)?[^，,。！？；;\n]{0,16}(?:聊|交谈|说话|讨论)|(?:结束|中止)(?:这段|这次|当前)?(?:聊天|交谈|谈话|对话)|(?:和|与|跟)[^，,。！？；;\n]{1,16}(?:告别|道别))/u.test(text);
}
function isExcludedInput(input) {
  const text=String(input||'').trim();
  const quoted=QUOTED.test(text), outside=quoted?text.replace(QUOTE_SEGMENTS,''):text;
  // Quoted words describe dialogue, not committed movement or combat. Only
  // an explicit first-person speaking action may bind an actor from outside
  // the quotation; pure quotes and third-party speech stay unbound.
  const addressed=PLAYER_ADDRESS.exec(outside);
  const direct=vocative(outside);
  return !text || text.length>4000 || (quoted&&!addressed&&!direct) || EXCLUDED_WORDS.test(outside) ||
    (RECOLLECTION.test(outside)&&addressed?.index!==0&&!direct) || MOVEMENT.test(outside) || ENCOUNTER.test(outside) || HEAL.test(outside);
}

function currentTargets(world) {
  const targets=require('./quest-drama.cjs').rows(world).filter(({quest,record})=>require('./quest-drama.cjs').questPresent(world,quest,record))
    .map(({quest})=>({kind:'quest',id:quest.id,title:quest.title,actors:[quest.npcName]}));
  for(const scene of require('./quest-scenes.cjs').view(world))targets.push({kind:'field',id:scene.id,title:scene.title,actors:[scene.speaker]});
  for(const scene of require('./mythical-quests.cjs').dialogue(world))targets.push({kind:scene.kind,id:scene.id,title:scene.title,topic:scene.title.split('：')[0],actors:[scene.actor]});
  const link=require('./trade-evolution.cjs').view(world);
  if(link.available)targets.push({kind:'service',id:link.id,title:link.title,actors:[link.speaker]});
  for(const scene of storyEvents.view(world,{readOnly:true}).events||[]) if(scene.status==='available'||scene.status==='completed'&&eventDrama(world,scene.id)) targets.push({kind:'event',id:scene.id,title:scene.title,actors:[scene.actor,scene.speaker].filter(Boolean)});
  const active=campaign.view(world);
  if(active.scene&&(active.phase==='prologue'||active.phase==='chapter')){
    targets.push({kind:active.phase==='prologue'?'prologue':'chapter',id:active.scene.id,title:active.scene.title,
      actors:(active.scene.speakers||[]).map(person=>person.name).filter(Boolean)});
  }
  for(const revisit of active.revisits)targets.push({kind:'chapter',id:revisit.id,title:revisit.title,actors:[revisit.actor.name]});
  return targets;
}
function actorAliases(name) {
  const value=String(name||'').replace(/\s+/gu,'');
  const bare=value.replace(/[（(](?:特别篇|劲敌|冠军|火箭队)?[）)]/gu,'');
  return [...new Set([value,bare].filter(alias=>alias.length>=2))];
}
function detect(world,input) {
  const text=String(input||'').trim();
  const quoted=QUOTED.test(text),outside=quoted?text.replace(QUOTE_SEGMENTS,''):text;
  const addressed=quoted?PLAYER_ADDRESS.exec(outside):null,direct=vocative(outside);
  const subject=direct?.name||(quoted?(addressed?.[1]||addressed?.[2]||''):outside);
  if(world?.战斗?.状态==='pending'){
    const wild=locate(world,'encounter',world?.遭遇?.队伍?.[0]?.uid);
    if(!wild||endedByPlayer(text)||isExcludedInput(text))return null;
    const actor=actorAliases(wild.actor),spoken=addressed||PLAYER_ADDRESS.exec(outside);
    const named=direct&&actor.includes(direct.name)||spoken&&[spoken[1],spoken[2]].some(part=>part&&(actor.some(name=>part.includes(name))||/^(?:它|这只|那只)(?:野生)?(?:宝可梦)?(?:轻声|小声)?$/u.test(part.trim())));
    const talking=/(?:说|交谈|交流|聊|询问|问|打听)/u.test(outside);
    return named&&talking||direct&&named?{encounterUid:wild.id}:null;
  }
  if(isExcludedInput(text)||(!DIRECT_CUE.test(outside)&&!addressed&&!direct)||world?.战斗?.状态==='active'||world?.战斗?.状态==='pending')return null;
  const targets=currentTargets(world);
  const titleMatches=targets.filter(target=>typeof target.title==='string'&&target.title.length>=3&&subject.includes(target.title));
  if(titleMatches.length===1)return targetPayload(titleMatches[0]);
  if(titleMatches.length>1)return null;
  const actorMatches=targets.filter(target=>target.actors.some(actor=>actorAliases(actor).some(alias=>subject.includes(alias))));
  const topicMatches=actorMatches.filter(target=>target.topic&&text.includes(target.topic));
  if(topicMatches.length===1)return targetPayload(topicMatches[0]);
  const focus=world?.剧情?.对话互动?.focus;
  const matchingFocus=actorMatches.find(target=>target.kind===focus?.kind&&target.id===focus.id);
  const stories=actorMatches.filter(target=>target.kind!=='quest');
  const target=matchingFocus||(actorMatches.length===1?actorMatches[0]:stories.length===1?stories[0]:null);
  return target?targetPayload(target):null;
}

function prune(world, receipt) {
  const focus = world?.剧情?.对话互动?.focus;
  // A receipt advances this conversation to a new quest phase. Looking it
  // up at the previous dialogue turn would discard it as a future event.
  if (receipt && focus?.kind==='quest' && focus.id===receipt.questId && receipt.storyTurn>=focus.lastTurn) {
    focus.lastTurn=receipt.storyTurn;
    focus.beat=0;
  }
  const fallbackTurn = ['quest','field'].includes(focus?.kind) ? focus.lastTurn : undefined;
  if (focus && !resolve(world,focus,fallbackTurn)) return clear(world);
  return false;
}

module.exports = {MAX_TURNS,ensure,locate,begin,advance,clear,view,preview,prompt,prune,detect,isExcludedInput,endedByPlayer,eventDrama,vocative};
