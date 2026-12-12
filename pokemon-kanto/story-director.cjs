'use strict';
const quests=require('./npc-quests.cjs');
const campaign=require('./story-campaign.cjs');
const storyEvents=require('./kanto-story-events.cjs');
const storyConversation=require('./story-conversation.cjs');
const {questDrama,recentQuestReceipt}=require('./quest-drama.cjs');
const eventDefinitions=new Map(storyEvents.EVENTS.map(event=>[event.id,event]));
const chapterDefinitions=new Map(campaign.data().chapters.map(chapter=>[chapter.id,chapter]));
const sideDefinitions=new Map(require('./special-encounters.cjs').definitions().map(encounter=>[encounter.id,encounter]));
const short=(value,max=120)=>typeof value==='string'?value.slice(0,max):'';
const number=value=>Number.isSafeInteger(value)?value:null;
const deepQuests=require('./quest-gadgets.cjs').definitions;
const stageCast=require('./stage-cast.cjs');
function canonicalEchoes(world){
 const state=world?.剧情?.关都主线;
 return (Array.isArray(state?.echoes)?state.echoes:[]).flatMap(row=>{
  const choice=chapterDefinitions.get(row?.chapterId)?.choices.find(choice=>choice.id===row.choiceId);
  return choice&&state.choices?.[row.chapterId]===choice.id?[{chapterId:row.chapterId,choiceId:choice.id,text:choice.echo,followup:choice.followup}]:[];
 });
}
function recordedEvent(world,row,turn){
 if(!row||!Number.isSafeInteger(row.故事轮次)||row.故事轮次<1||row.故事轮次>turn)return null;
 const event=eventDefinitions.get(row.id),stage=event?.stages.find(stage=>stage.id===row.阶段),choice=stage?.choices.find(choice=>choice.id===row.选择);
 const progress=world?.剧情?.关都事件?.进度?.[row.id];
 if(!choice||!progress||!event.stages.some(stage=>stage.id===progress.阶段))return null;
 const expected=!choice.success?'未成功':choice.nextStage?'继续':'成功';
 if(row.结果!==expected)return null;
 const reaches=(from,to,seen=new Set())=>{if(from===to)return true;if(seen.has(from))return false;seen.add(from);return event.stages.find(stage=>stage.id===from)?.choices.some(choice=>choice.success&&choice.nextStage&&reaches(choice.nextStage,to,seen))||false;};
 if(!reaches(stage.id,progress.阶段)||choice.nextStage&&!reaches(choice.nextStage,progress.阶段))return null;
 if(expected==='成功'&&!(progress.完成===true&&progress.结果===choice.id&&progress.完成故事轮次===row.故事轮次))return null;
 return {事件:short(event.title,50),结果:expected,经过:short(choice.text,140)};
}
function questRows(world){
 return [...quests.quests,...(Array.isArray(world?.委托?.随机委托)?world.委托.随机委托:[])].map(quest=>({quest,record:world?.委托?.记录?.[quest.id]}))
  .concat(deepQuests.map(quest=>({quest,record:world?.委托?.深度记录?.[quest.id],deep:true})));
}
function shinyStageFacts(world){
 const party=world?.剧情?.初始御三家已选===true&&Array.isArray(world.队伍)?world.队伍:[];
 const encounter=['pending','active'].includes(world?.战斗?.状态)&&Array.isArray(world?.遭遇?.队伍)?world.遭遇.队伍:[];
 return [...party.map(mon=>({mon,来源:'同行伙伴'})),...encounter.map(mon=>({mon,来源:'当前遭遇'}))]
  .filter(row=>row.mon.闪光===true).map(({mon,来源})=>({来源,图鉴编号:mon.图鉴编号,名字:short(mon.昵称,24),闪光:true}));
}
function continuity(world,turn){
 const current=Number.isSafeInteger(turn)?turn:Number.MAX_SAFE_INTEGER;
 const chosen=world?.剧情?.初始御三家已选===true;
 const members=chosen&&Array.isArray(world?.队伍)?world.队伍.slice(0,6):[];
 const clues=Array.isArray(world?.羁绊?.短期线索)?world.羁绊.短期线索:[];
 const party=members.map(mon=>{
  const record=world?.羁绊?.伙伴?.[mon.uid],memories=Array.isArray(record?.共同记忆)?record.共同记忆:[];
  return {名字:short(mon.昵称,24),图鉴编号:mon.图鉴编号,闪光:mon.闪光===true,状态:mon.当前HP===0?'已倒下':short(mon.状态,16)||'正常',
   HP:typeof mon.当前HP==='number'&&typeof mon.能力值?.hp==='number'?`${mon.当前HP}/${mon.能力值.hp}`:undefined,心情:short(record?.心情,16),
   信赖:number(record?.信赖),共同记忆:memories.filter(item=>item&&(item.故事轮次===undefined||Number.isSafeInteger(item.故事轮次)&&item.故事轮次>=0&&item.故事轮次<=current)).slice(-2).map(item=>short(item?.事件,80)).filter(Boolean),
   近期线索:clues.filter(item=>item?.UID===mon.uid&&item.到期故事轮次>=current).slice(-1).map(item=>short(item.内容,60)).filter(Boolean)};
 });
 const definitions=[...(Array.isArray(quests.quests)?quests.quests:[]),...(Array.isArray(world?.委托?.随机委托)?world.委托.随机委托:[])];
 const records=world?.委托?.记录||{};
 const active=definitions.filter(quest=>['active','ready'].includes(records[quest.id]?.status)).slice(0,4).map(quest=>{
  const record=records[quest.id],{description,objective}=quests.questDisplay(quest,record);
  return {标题:short(quest.title,50),委托人:short(quest.npcName,24),地点:short(quest.location,24),说明:short(description,120),
   状态:record.status,进度:number(record.progress),目标:number(objective.target),报酬约定:short(quest.rewardPreview,70)};
 });
 const local=chosen?definitions.filter(quest=>!quest.legacyOnly&&quest.location===world?.地图?.节点&&!records[quest.id]).slice(0,2)
  .map(quest=>({标题:short(quest.title,50),委托人:short(quest.npcName,24),说明:short(quests.questDisplay(quest).description,100)})):[];
 const tasks=Array.isArray(world?.任务)?world.任务:[];
 const deep=tasks.filter(task=>task?.category==='deep-quest'&&['进行中','可推进'].includes(task.状态)).slice(0,4).map(task=>({
  标题:short(task.标题,50),委托人:short(task.委托人,24),地点:short(task.委托地点,24),状态:short(task.状态,12),
  当前阶段:short(task.stageTitle,50),阶段:short(task.阶段,12),说明:short(task.描述,100),进度:number(task.进度),目标:number(task.目标)}));
 const main=tasks.filter(task=>!task?.category&&!task?.questId&&task?.状态==='进行中').slice(0,2).map(task=>({标题:short(task.标题,50),说明:short(task.说明||task.描述,60)}));
 const history=Array.isArray(world?.剧情?.关都事件?.记录)?world.剧情.关都事件.记录:[];
 const echoes=canonicalEchoes(world);
 const side=Array.isArray(world?.剧情?.支线剧情线索)?world.剧情.支线剧情线索:[];
 const battle=world?.战斗;
 const recentBattle=battle?.状态==='finished'&&battle.已奖励===true&&battle.最近战斗ID?{
  对手:short(world?.遭遇?.训练家,32),结果:battle.结果,概要:short(battle.摘要,90)
 }:undefined;
 if(recentBattle?.结果==='caught'){
  const caught=[...members,...(world.电脑||[])].find(mon=>mon.捕获战斗ID===battle.最近战斗ID);
  if(caught)recentBattle.收服={名字:short(caught.昵称,24),图鉴编号:caught.收服图鉴编号,闪光:caught.闪光===true};
 }
 return {地点:short(world?.地图?.地点,60),地图节点:short(world?.地图?.节点,40),伙伴:party,最近已结算对战:recentBattle,
  委托:{进行中:active,深度:deep,本地未接取:local,主线:main,最近回执:recentQuestReceipt(world,current),
   已交付回访:questRows(world).filter(row=>row.record?.status==='completed'&&Number.isSafeInteger(row.record.completedTurn)&&row.record.completedTurn<=current)
    .sort((a,b)=>b.record.completedTurn-a.record.completedTurn).slice(0,2).map(({quest,record})=>({标题:short(quest.title,50),委托人:short(quest.npcName,24),交付轮次:record.completedTurn,后续:short(quest.afterimage,100)}))},
  已记录事件:history.map(row=>recordedEvent(world,row,current)).filter(Boolean).slice(-2),
  已选主线回响:echoes.slice(-2).map(row=>short(row.text,100)).filter(Boolean),
  已完成支线线索:side.filter(row=>Number.isSafeInteger(row?.storyTurn)&&row.storyTurn>=1&&row.storyTurn<=current&&(world?.剧情?.已完成支线对战||[]).includes(row.id)&&sideDefinitions.has(row.id)).slice(-2).map(row=>short(sideDefinitions.get(row.id).clue,100)).filter(Boolean)};
}
function campaignContext(world){
 const safe={...world,剧情:structuredClone(world.剧情||{})};
 if(safe.剧情.关都主线)safe.剧情.关都主线.echoes=canonicalEchoes(world);
 return campaign.prompt(safe).replace(/\n选择：[\s\S]*?(?=\n关系羁绊：)/u,'\n剧情分支由插件根据玩家的自然语言行动记录；正文不列出分支选项。');
}
function eventContext(world,turn){
 if(!world?.剧情?.关都事件)return '';
 const scene=storyConversation.eventDrama(world,undefined,turn);
 if(!scene)return '';
 const conversation=scene.conversation||{};
 const lead={标题:short(scene.title,60),人物:short(scene.actor,40),当前阶段:scene.stageId,状态:scene.status,当前情境:short(scene.text,180),
  人物顾虑:short(conversation.focus,350),可能线索:(conversation.beats||[]).slice(0,4).map(beat=>short(beat,160)),
  待回应问题:(conversation.questions||[]).slice(0,2).map(question=>short(question,120)),未来回访:short(conversation.revisit,160),舞台:scene.performance,
  ...(scene.encounterOutcome?{真实相遇结果:scene.encounterOutcome}:{}),已核实经历:scene.history.map(row=>({...row,text:short(row.text,120)})),...(scene.actualBranch?{实际分支:{...scene.actualBranch,text:short(scene.actualBranch.text,180)}}:{})};
 return '【当地可用的剧情线索】仅在和玩家行动相关时采用，不代表已经接取或发生：'+JSON.stringify(lead);
}
function boundedLines(value,limit){
 const result=[];let length=0;
 for(const line of String(value||'').split('\n'))if(length+line.length+1<=limit){result.push(line);length+=line.length+1;}
 return result.join('\n');
}
const listenerDirection = '关键对白旁可用一句旁白点明在场人物的无声反应。换到新的交谈对象时，交代镜头离开上一组人物，留住本场确实参与的人。说话时用本人的静态表情。';
const speakerVariantDirection = '当前说话人的 Variants 列表有可用值时，每句必须原样填写一个贴合当句的情绪，不得整轮留空或始终用默认表情。想表达的情绪不在列表时，选最接近的现有项，细微差别用旁白动作表现；可重复合适的表情。列表无可用项时按宿主格式留空。';
// Keep factual JSON and the current scene whole under the host's 8k limit.
function fitPrompt(text){
 const concise=[
  ['委托在舞台上的表现','诉求、分歧与报酬以权威任务为准，询问不自动接取，正式交付才发奖。只按当轮真实回执播一处短演出，wide交代双方，关键处轻推，留给玩家回应。'],
  ['人物表演','遵循宿主dialogue_format与本人handle，台词逐句独立@bubble，动作另段。每句表情须填该角色现有Variants，不得全留空；未匹配情绪映射到最接近项。在场听者可有无声反应。人物可打趣、关心、质疑或拒绝，关系依据真实互动。'],
  ['特别相遇与回访','稀有外观、捕获、约定、回访与新地点只依据真实记录。伙伴动作符合物种结构。'],
  ['舞台演出','只用已有素材与真实在场人物，每轮一个重点动作，背景与归属正确后再运镜。配音须实际配置，物品数值由插件结算。'],
 ['舞台人物配型','用本人handle。'+stageCast.dialogueFallback+'入场先写可见动作，回忆与画外声音不入场。未绑定人物保留姓名，职业路人可用职业handle。训练家和所属伙伴同场进退。'],
 ['闪光说明','严格true且本次实际登场才用shiny外观和星芒，缺对应素材时保留真实叙述。清单不自动调度全部伙伴，星芒不产生捕获。'],
  ['关都旅程叙事导演','写原创旅行小说，先回应玩家，普通旅行或人物交流以约600—1000字的充实程度为参考，重要场景可更充分，不硬凑字数；用数个完整段落写清过程、数轮人物来往、神情与伙伴反应，重要场景充分展开，留一个需要玩家回应的停顿；不要把整轮压成两三句，也不硬凑字数。简单服务可短写；战斗短对白省token规则不用于剧情。尊重拒绝、疑问和伙伴主动表达，不替玩家决定。预设不当作历史。行动、胜负、捕获、治疗和奖励由插件核定，模型不写数值补丁、JSON、菜单或自造按钮。合法待战才单独写【进入本轮战斗】，战果不用再次提交。']
 ];
 for(const [label,body]of concise){if(text.length<=7900)break;text=text.replace(new RegExp('【'+label+'】[^\\n]*','u'),'【'+label+'】'+body);}
 if(text.length>7900)text=text.replace(/\n每轮围绕当前状态[^\n]*/u,'').replace(/\n以上资料是当前 MVU 的事实[^\n]*/u,'');
 if(text.length>7900)text=text.replace(/【当前剧情互动焦点】[^\n]*?焦点资料：/u,
  '【当前剧情互动焦点】沿当前人物与场景接话。currentScene、history、actualBranch 是事实，节拍只是线索。允许玩家拒绝、追问或转话题。焦点资料：');
 return text;
}
function fieldStageCue(world,turn){
 const receipt=world.剧情?.现场回执;
 if(receipt?.sceneId!=='sevii-ice-home'||receipt.turn!==turn||receipt.revision!==1)return '';
 const scene=require('./quest-scenes.cjs').view(world,{storyTurn:turn}).find(row=>row.id===receipt.sceneId),last=scene?.history.at(-1);
 if(scene?.revision!==1||last?.choiceId!=='rewrite'||last.turn!==turn)return '';
 return '\n【现场舞台提示】'+JSON.stringify({背景:'lorelei-home',可选短演出:'kanto-lorelei-ledger',已发生:last.text,调度:'宿主目录含此演出时，可在这次实际改写后短暂聚焦桌上的归还册，再恢复科拿与伙伴全景。保留对白，本轮只用这一处重点；回访不重播，不补写其他称呼、履约或奖励。'});
}
function postgameDirectorContext(world){
 const context=campaign.postgameCampaignContext(world);
 if(!context)return '';
 return '\n【冠军后日谈·规则约束】本段候选完全来自插件 authored 数据，模型只能演绎，不得自创任务、条件、奖励或后续地点。当前可用：'+(context.current?.title||'无')+
  '；可选任务：'+JSON.stringify(context.tasks)+'。前置不满足时只表达人物回应和前往条件，不推进任务；任务完成和奖励只认后台回执。可随时结束交谈继续正常冒险。';
}
function prompt(world,planned,input,turn){
 // Event view normalizes legacy story records; do that on a private story
 // snapshot so a prompt preview cannot modify the caller's MVU state.
 const previewWorld={...world,剧情:structuredClone(world.剧情||{})};
 const focus=planned?.action;
 const gift=focus==='quest-scene-act'&&require('./quest-scenes.cjs').pendingGift(world,planned.payload,turn);
 const trialCue=world.地图?.节点==='route3'&&require('./trial-dialogue.cjs').cue(world,planned);
 const guidance=trialCue?trialCue:gift?`玩家已决定收下私人赠礼「${gift.name}」。顺着对方的动作写交接：${gift.receipt} 让这句话成为对上次约定的回应。背包由本轮后台结算，不重复发放委托报酬。`:
 focus==='wild-interact'?'观察、安抚和靠近都要让眼前那只宝可梦作出一个符合物种的具体反应，再让玩家接话。当前遭遇仍在，保留退开、继续观察与应战的选择，不自动捕获、交战或增加信赖。':
 focus==='camp'?'在当前地点歇脚，让一位实际同行的伙伴先动。用刚才记录的地点、状态和具体反应接话，时间和天气沿用当前剧情。':
 ['care','bond','train'].includes(focus)?'把所选伙伴放在场景中心，写非语言回应、身体结构与习性、具体的小习惯；尊重它疲惫与受伤的状态，不把所有精灵写成宠物狗。':
 ['challenge-gym','special-battle'].includes(focus)?'馆主应有与属性和城市相符的个性、场地与理念。通过裁判、观众和对手准备营造压迫；正式对战开始前停下，招式由现有对战按钮选择，自由输入只用来和对手说话。':
 ['quest-accept','quest-turn-in','quest-inquire','deep-quest-accept','deep-quest-advance','deep-quest-claim'].includes(focus)?'从眼前具名人物正在做的事展开，用这个人的习惯、小失误、玩笑或分歧邀请玩家参与。已完成或回访时，回应真实选过的方案和后续牵挂。采用权威任务清单，报酬和完成状态依实际回执。':'先回应玩家刚才的意思，再让当前人物依据自己的目的接话。可用斗嘴、小把戏、意外失手或安静相处承接真实经历；一位实际登场的伙伴也能改变这段来往的节奏。';
 const actions=planned?.action==='sequence'?planned.payload?.actions||[]:[planned];
 const declared=actions.filter(step=>step?.action==='wild'&&step.payload?.speciesId).map(step=>{
  const mon=require('./engine.cjs').speciesById.get(step.payload.speciesId);
  return {宝可梦:mon?.name||step.payload.speciesId,...(step.payload.shiny!==undefined?{闪光:step.payload.shiny}:{}),...(step.payload.ivs?{个体值:step.payload.ivs}:{})};
 });
 const road=require('./forest-journey.cjs').view(world);
 const routeCue=road&&(!world.训练家.徽章.length||road.paused)?
   '【眼前这一站】'+world.地图.地点+'。'+road.detail+' 沿路出发时，走到相邻的'+road.route[1]+'就停下。只谈方向或刚打完比赛时，留在原地等玩家决定。':'';
 const encounterGuidance=routeCue+(declared.length?'\n【玩家指定遭遇】'+JSON.stringify(declared)+'。这是明确行动设定，不是随机抽签；保留闪光外观与指定个体条件。不自行替换物种。':'');
 const focusedConversation=storyConversation.prompt(previewWorld,planned?.action==='story-converse'?planned.payload:null,turn);
 const remembered=focusedConversation?'':require('./conversation-memory.cjs').context(world,{input,turn});
 const duelContext=require('./quest-duels.cjs').context(previewWorld);
 const storyContext=(focusedConversation?'\n'+focusedConversation:'\n'+boundedLines(campaignContext(previewWorld),1500)+'\n'+eventContext(previewWorld,turn))+fieldStageCue(world,turn)+
   (duelContext.length?'\n【角色对战委托】'+JSON.stringify(duelContext):'')+postgameDirectorContext(previewWorld);
 return fitPrompt(encounterGuidance+'【关都旅程叙事导演】用关都旅途的口吻继续。第一段直接回应玩家刚才的动作或问题。普通剧情按场景自然展开，常规旅行或人物互动通常以约600—1000字的充实程度为参考，重要场景可更充分；字数只是尺度参考，不强行凑字。用数个完整段落写清行动过程、数轮自然来往、人物神情和伙伴反应；重要相遇或委托转折充分展开，不把整轮压成两三句话，也不硬凑字数或重复环境。简单确认、购买或治疗等短操作按需要自然收束。战斗内即时短对白的省token规则不适用于剧情正文。每轮仍在需要玩家回应或选择的位置停下。写眼前的角色或伙伴实际做了什么。保留玩家自己的台词和重大选择。玩家用自然语言继续与当前人物交谈时，先回应玩家刚才的意思，再让人物依据自己的目的、顾虑和已有经历自然回应；玩家拒绝、追问或转话题时不要强推预设进度。这轮只推进一个具体节拍，不替玩家回答、不擅自选择剧情分支、不自动完成事件或宣布关系和解；留下人物真实回应和可供玩家接话的停顿，允许同一场互动持续多轮。对话设计中的悬念和开放问题应分轮展开，未来回访线索要记住人物在意的细节；让同行伙伴各有反应，不齐声总结。人物不是菜单服务员，精灵不是只会点头的工具。让相遇、道别、约定与共同记忆在以后回响；节奏有平静与紧张，不把每次散步写成生死危机。随机性用于日常事件、情绪、社会关系和合法生态，不用于编造奖励、宝可梦数值或任意传送。玩家的自然语言选择和行动由插件解析、校验并更新 MVU；模型只续写叙事，不输出或提交宝可梦数值补丁、JSON 或 operations。正文不生成 <活动选择...>、活动选择列表、活动菜单或自创剧情按钮；不要用按钮列表代替情节。唯一可输出的剧情操作标记是【进入本轮战斗】，且只用于插件上下文确认的合法待操作战斗；日常轮次可以没有战斗。不要生成战果摘要或要求玩家再次提交战果。'+guidance+
 '\n【人物表演】遵循宿主原生舞台的对白格式，不生成新的气泡开关或替代界面。若宿主给出 <dialogue_format>，每句人物台词必须按其中的 @bubble 格式独立输出，使用宿主提供的人物 handle 与情绪字段；台词外的叙述和动作另起段落。不要退回只有引号的台词段落，不自行猜测 handle；宿主关闭对白格式时也不得自行启用。'+speakerVariantDirection+'女性人物和其他角色一样有具体目的、个性与界限，允许她主动关心、开玩笑、质疑或拒绝，让玩家能真正追问和回应，关系依已有互动循序变化。动作写具体且短小，例如欲言又止、收起笑意、抬手解释；不替玩家说台词。'+listenerDirection+'表情是这一句的表演，不是信赖或亲密度的自动增减。NPC可以追问、拒绝、提出交换条件，先回应玩家刚才的意思，并保留可继续接话的空间。'+
 stageCast.prompt()+
 '\n【舞台演出】只调用宿主列出的原生功能和素材引用。先有正确的背景、人物和道具，再按情节选运镜：交代场地用远景，关键回应缓慢推进，交锋时在双方之间切换视线与站位，结束后恢复全景。每轮只突出一个重要动作；不要每句闪光、震屏或换背景。道具展示与当前叙述的物品一致；背包数量和获得、失去由宝可梦插件结算，不由演出改写。精灵登场用对应物种和闪光外观。明确写谁的伙伴、从哪里出场或随谁退场。同种多只用各自昵称或普通、闪光区分。小智在场、皮卡丘随行时写清它的名字与动作。小茂带伙伴走时交代它一起离开。尝试投球先写出手，收服成功等真实战斗结算。只有对白和语音实际播放时才称人物在说话，不虚构已配置配音。'+
 '\n【委托在舞台上的表现】把委托当作人与人的具体托付：先说委托人的困难、牵挂与为什么找你，再在对话中确认目标、地点和已记录的报酬。询问或听说委托不等于接取；只有后台接取回执成功，才写出接下托付的动作并使用“委托约定·展笺”。寻找过程写实际观察、伙伴的反应和能够追问的线索，用“线索发现·聚焦”强调一处细节；只有权威进度真的变化时才用“委托推进·足迹相连”，不把光点或足迹数量写成任务计数。交付先让委托人核对物件、位置或完成的事情，记录已completed且有成功回执后才能用“委托交付·回响”，再展示本轮确实发放的奖励物品及数量。未完成、暂时失败或条件不符时，保留委托人的具体回应和下一步线索，可用“失落与受阻·余页”，不自行扣奖励、不把active任务改成失败。委托面板上的任务名、委托人、目标、状态、进度和报酬是事实来源；舞台只表现，不结算。镜头先wide呈现双方和环境，关键托付时轻推到委托人，发现物件时跟随人物视线并用正确props，交付后回到双方全景。单轮只选择一套最重要的短演出，避免接受、发现、交付在一句话里连续播完。'+
 '\n【特别相遇与回访】闪光或稀有相遇必须已经由遭遇资料确认，才可使用“特别相遇·星芒定格”；星芒不代表捕获成功。人物说出的真实约定可以配“双线相系”，下次见面记得回应那件具体的事；不自动增加好感或信赖。第一次抵达重要新地点可用“路标揭幕”，地点名称仍用实际地图地点。人物和伙伴的动作应体现身份、性格、体型与习性，使用其已有专属动作或原生动作，不给蛇、鱼或四足伙伴套人类握手。'+
 '\n【闪光登场依据】'+JSON.stringify({明确闪光:shinyStageFacts(world)})+'\n【闪光说明】只有清单中的宝可梦本次实际进入舞台，且宿主提供对应闪光立绘时，才可先切正确闪光外观、再播放“闪光登场·星环绽放”；普通宝可梦、未选择的御三家和已经结束的旧遭遇不得播放闪光演出。清单不是自动登场命令，不让所有伙伴一起上台；缺少闪光外观时如实保留叙述，不拿普通配色加星星冒充。'+
 '\n【委托剧情节拍】'+JSON.stringify(questDrama(world,planned,turn,input))+'\n每轮围绕当前状态只展开一处互动；未来阶段是结构参考，不代表已经发生。最近回执只承接本轮或上一轮的真实结果，不在之后每轮重播接取或交付。'+
 '\n【旅程连续性】'+JSON.stringify(continuity(world,turn))+
 (remembered?'\n【先前真实对话】'+JSON.stringify(remembered):'')+'\n以上资料是当前 MVU 的事实，相关时自然呼应；未接取的委托只是线索。聊到战斗时可回应实得战果或伙伴当前状况，没有记录的招式和受伤经过留白。信赖与原版亲密度独立，战斗数值、状态、委托进度与奖励均由后台结算，不能在叙事中自行改变或宣布完成。'+storyContext);
}
module.exports={prompt};
