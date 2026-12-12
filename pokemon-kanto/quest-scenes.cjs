'use strict';

const {catalog,speciesById}=require('./engine.cjs');
const {currentActionText}=require('./scene-action-text.cjs');
const mistyRelay=require('./misty-splash-relay.cjs');
const shortScenes=require('./public/data/journey-short-scenes.json');
const shortIds=new Set(shortScenes.map(scene=>scene.id));
const definitions=[
 ...require('./public/data/ordinary-field-scenes.json'),
 ...require('./public/data/character-duel-scenes.json'),
 ...shortScenes
];
const campaignEchoes=require('./public/data/quest-campaign-echoes.json');
function campaignEcho(world,scene){
 const source=campaignEchoes[scene.questId];
 if(!source)return null;
 const choiceId=world?.剧情?.关都主线?.choices?.[source.chapterId];
 if(!Object.hasOwn(source.lines,choiceId))return null;
 return {chapterId:source.chapterId,choiceId,text:source.lines[choiceId]};
}
const byId=new Map(definitions.map(scene=>[scene.id,scene]));
const scenesByNode=Map.groupBy(definitions,scene=>scene.node);
const shortByNode=Map.groupBy(shortScenes,scene=>scene.node);
const scenesByQuest=Map.groupBy(definitions,scene=>scene.questId);
const scenesByActor=Map.groupBy(definitions,scene=>scene.actor);
function matchingScenes(questId,actor){
 return (questId?scenesByQuest.get(questId):actor&&scenesByActor.get(actor))||[];
}
const deepScenes=new Map(definitions.filter(scene=>scene.questKind!=='ordinary').map(scene=>[scene.questId+':'+scene.stage,scene]));
const deepScene=(questId,stage)=>deepScenes.get(questId+':'+stage);
const hasAutoPartner=id=>byId.get(id)?.autoPartner===true;
const copy=value=>structuredClone(value);
const recordFor=(world,id)=>world?.委托?.现场记录?.[id];
const questRecord=(world,scene)=>scene.questKind==='ordinary'?world?.委托?.记录?.[scene.questId]:world?.委托?.深度记录?.[scene.questId];
const questStage=(scene,quest)=>scene.questKind==='ordinary'?0:quest?.stage;
function matchesQuest(scene,quest){
 if(scene.questId==='misty-water-memory'&&quest?.mistyFlow===2)return false;
 return scene.questKind!=='ordinary'||
  scene.optional===true&&quest&&quest.flowVersion===undefined&&quest.fieldScene===undefined||
  quest?.flowVersion===scene.flowVersion&&quest?.fieldScene===scene.id;
}
const availableMons=world=>(world.队伍||[]).filter(mon=>mon.当前HP>0);
function alternativeFor(questId,stage){
 const scene=deepScene(questId,stage);
 return scene?{sceneId:scene.id,title:scene.title,description:scene.description}:null;
}
function eligible(world,scene){
 const quest=questRecord(world,scene);
 if(scene.requiresClear&&world.剧情?.场地服务?.cleared?.[scene.requiresClear]!==true)return false;
 if(scene.id==='oak-forest-traces')return false; // Merged into the actual Yellow rescue.
 if(scene.id==='oak-first-partner'&&require('./early-journey.cjs').careerCatches(world)<3)return false;
 return world?.剧情?.初始御三家已选===true&&world.战斗?.状态==='finished'&&world.地图?.节点===scene.node&&
  ['active','ready'].includes(quest?.status)&&matchesQuest(scene,quest)&&questStage(scene,quest)===scene.stage&&availableMons(world).length>0;
}
function validHistory(scene,record){
 if(scene.questKind==='ordinary'&&(record?.questKind!=='ordinary'||record.questFlowVersion!==scene.flowVersion||
  record.status==='completed'&&(!Number.isSafeInteger(record.completedEventSerial)||record.completedEventSerial<0)))return false;
 if(!record||record.version!==1||record.questId!==scene.questId||record.questStage!==scene.stage||
  !Number.isSafeInteger(record.questAcceptedTurn)||record.questAcceptedTurn<1||!Number.isSafeInteger(record.revision)||
  !Array.isArray(record.history)||record.history.length>scene.steps.length||record.revision!==record.history.length)return false;
 let turn=record.questAcceptedTurn;
 for(const [index,entry]of record.history.entries()){
  if(!entry||entry.stepId!==scene.steps[index].id||!Number.isSafeInteger(entry.turn)||entry.turn<turn||
   typeof entry.text!=='string'||entry.text.length>700||typeof entry.reply!=='string'||entry.reply.length>350)return false;
  turn=entry.turn;
  if(scene.steps[index].partner){
   if(entry.choiceId!=='partner'||typeof entry.uid!=='string'||!entry.uid||entry.uid!==record.partner?.uid||
    typeof record.partner.name!=='string'||!Number.isInteger(record.partner.speciesId)||
    !speciesById.has(record.partner.speciesId)||typeof record.partner.shiny!=='boolean')return false;
  }else{
   const authored=scene.steps[index].choices.find(choice=>choice.id===entry.choiceId);
   if(!authored||entry.uid!==undefined)return false;
  }
 }
 if(record.outcome!==undefined){
  const expected=scene.continuity?.outcomes?.[record.history.at(-1)?.choiceId];
  if(record.status!=='completed'||!expected||!record.outcome||Object.keys(record.outcome).length!==Object.keys(expected).length||
   Object.entries(expected).some(([key,value])=>record.outcome[key]!==value))return false;
 }
 return record.status==='active'&&record.history.length<scene.steps.length||
  record.status==='completed'&&record.history.length===scene.steps.length&&record.completedTurn===turn;
}
function completedRecord(world,scene,turn){
 if(!scene)return null;
 const record=recordFor(world,scene.id),quest=questRecord(world,scene);
 return matchesQuest(scene,quest)&&validHistory(scene,record)&&record.status==='completed'&&record.questAcceptedTurn===quest?.acceptedTurn&&questStage(scene,quest)>=scene.stage&&record.completedTurn<=turn?record:null;
}
function ordinaryCompletion(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=definitions.find(row=>row.questKind==='ordinary'&&row.questId===questId&&row.id===quest?.fieldScene);
 if(!scene||!matchesQuest(scene,quest))return null;
 const record=completedRecord(world,scene,turn);
 return record?{sceneId:scene.id,completedTurn:record.completedTurn,partner:copy(record.partner),choices:record.history.map(row=>row.choiceId)}:null;
}
const gymLessons=new Map([
 [1,{sceneId:'misty-pausing-place',badge:'蓝色徽章',review:'站在池边看，和站在对面等那一招，感觉不一样吧？下次示范，我会让来的人先挑好位置。',choices:{
  'tell-whole-class':{move:'waterpulse',reply:'轮到我们的道馆单打时，我会先用水之波动示范一遍。你可以先看看水花落在哪里，再决定怎么应对。'},
  'private-check':{move:'protect',reply:'轮到我们的道馆单打时，我先用守住留一拍。你可以趁这时候看看场地，再决定怎么打。'}
 }}],
 [3,{sceneId:'erika-garden-margins',badge:'彩虹徽章',review:'庭园里有些差异要慢慢看。在场上也一样。先看清光照和站位，再决定下一步。',choices:{
  'share-conditions':{move:'sunnyday',reply:'公开的记录先从光照说起吧。想打道馆单打的话，大食花会先用大晴天。你那边的火系招式也会变强，这点也该写上。',opening:'大食花，让日光照进来。晴天对我们双方都有影响，看看你会怎么用。'},
  'keep-open':{move:'protect',reply:'我们给还看不清的角落留一拍。想打道馆单打的话，大食花会先用守住。你可以趁这一拍观察，也可以按自己的节奏出手。',opening:'大食花，先守住。给对面的伙伴留一拍，让它自己决定怎么开场。'}
 }}],
 [5,{sceneId:'sabrina-unspoken-invitation',badge:'金色徽章',review:'我说的是我准备怎么出招。你和伙伴怎样应对，得等你们真的出手，我才知道。',
  opening:name=>`勇基拉，第一招用${name}。我会先按说好的做。你们怎样应对，由你们决定。`,choices:{
  'private-stop':{move:'reflect',reply:'停步牌就留在桌内侧。你愿意打道馆单打的话，我请勇基拉先用反射壁，挡住一部分物理攻势。第一拍留给你看看，再决定怎么应对。'},
  'public-pause':{move:'psybeam',reply:'既然把话写到了门口，我也把开场招式先说清楚。你愿意打道馆单打的话，勇基拉会先用幻象光线。知道我要做什么，你可以按自己的打法接。'}
 }}]
]);
const gymByLessonScene=new Map([...gymLessons].map(([gym,lesson])=>[lesson.sceneId,gym]));
function gymLesson(world,gym,turn=Number.MAX_SAFE_INTEGER){
 const lesson=gymLessons.get(gym);
 if(!lesson||world.设置?.battleMode==='doubles'||world.训练家?.徽章?.includes(lesson.badge))return null;
 const scene=byId.get(lesson.sceneId),record=completedRecord(world,scene,turn);
 const choice=lesson.choices[record?.history.at(-1).choiceId];
 if(!choice)return null;
 const name=catalog.moves[choice.move].name;
 const opening=choice.opening||lesson.opening?.(name);
 return {...choice,name,openingLine:opening?{speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:opening}:null};
}
function recordGymLesson(world,battle,turn){
 const encounter=world.遭遇;
 if(encounter.类型!=='gym'||!encounter.openingMove||!gymLessons.has(encounter.道馆))return;
 const first=require('./battle-report.cjs').duelMoments(battle).find(row=>row.side==='opponent'&&row.turn===1);
 if(first)world.战斗.道馆示范={gym:encounter.道馆,actor:first.actor,move:first.move,turn};
}
function gymLessonReview(world,turn){
 const round=world.战斗;
 if(round?.状态!=='finished')return null;
 const demo=round.道馆示范||(round.华蓝示范?{...round.华蓝示范,gym:1}:round.金黄示范?{...round.金黄示范,gym:5}:null);
 if(!demo||demo.turn!==turn)return null;
 const lesson=gymLessons.get(demo.gym),scene=byId.get(lesson?.sceneId);
 if(!scene||scene.node!==world.地图?.节点)return null;
 return {turn:demo.turn,questId:scene.questId,speaker:scene.actor,portraitId:scene.portraitId,sceneTag:scene.sceneTag,
  text:`刚才${demo.actor}先用了${demo.move}。`+lesson.review};
}
function echoRecord(world,scene,record,turn){
 const firstTurn=scene.echo?.followThrough&&record?.history[0]?.turn;
 return scene.echo&&completedRecord(world,byId.get(scene.echo.from),firstTurn?Math.min(turn,firstTurn):turn);
}
function availableChoices(step,history){
 return step.choices.filter(choice=>!choice.requires||history.some(entry=>entry.choiceId===choice.requires));
}
function stepQuestion(scene,step,record,earlier){
 if(step.partner)return scene.continuity?.probes?.[record?.history[0]?.choiceId]||step.text;
 if(earlier&&step===scene.steps.at(-1))return scene.echo.followThrough?.[earlier.history.at(-1).choiceId]||step.text;
 return step.text;
}
function battleEcho(world,scene,turn){
 if(!scene.battleEcho)return null;
 const fact=require('./special-encounters.cjs').rivalBattleMemory(world,turn);
 if(!fact)return null;
 const attacker=speciesById.get(fact.attacker).name;
 const target=speciesById.get(fact.target).name;
 const move=catalog.moves[fact.moveId].name;
 return {...fact,encounterId:'rival-route22',text:scene.battleEcho.replace('{attacker}',attacker).replace('{target}',target).replace('{move}',move)};
}
function observedText(scene,entry){
 const authored=scene.steps.at(-1).choices?.find(choice=>choice.id===entry.choiceId);
 return entry.text===authored?.legacyText?authored.legacyObserved:entry.text;
}
function credit(world,questId,quest,turn=world?.地图?.轮次){
 if(questId==='misty-water-memory'&&quest?.mistyFlow===2)return mistyRelay.credit(world,turn);
 if(!quest||!Number.isSafeInteger(quest.acceptedTurn))return false;
 const scene=deepScene(questId,quest.stage),record=scene&&recordFor(world,scene.id);
 return Boolean(scene&&validHistory(scene,record)&&record.status==='completed'&&record.questAcceptedTurn===quest.acceptedTurn&&
  record.completedTurn>=Math.max(quest.acceptedTurn,quest.stageTurn||0));
}
// Only the explicitly versioned ordinary commission uses this follow-up. Scene
// completion records an event cursor, so earlier care (even in the same turn)
// cannot be credited after a player later finishes the observation.
function careFollowup(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=definitions.find(row=>row.questKind==='ordinary'&&row.questId===questId&&matchesQuest(row,quest));
 const record=scene&&completedRecord(world,scene,turn);
 if(!record||record.completedEventSerial<(quest.baseline?.eventSerial||0)||record.completedEventSerial>(world.委托?.事件序号||0))return null;
 const care=(world.委托?.事件||[]).find(event=>event.action==='care'&&event.sourceAction==='care'&&event.uid===record.partner.uid&&
  event.serial>record.completedEventSerial&&event.serial>(quest.baseline?.eventSerial||0)&&event.storyTurn>=record.completedTurn&&event.storyTurn<=turn);
 return {sceneId:scene.id,partner:copy(record.partner),completedTurn:record.completedTurn,...(care?{care:copy(care)}:{})};
}
function reaction(mon,scene){
 const {node,id}=scene;
 const species=speciesById.get(mon.图鉴编号),name=(mon.闪光?'闪光':'')+mon.昵称;
 if(mon.当前HP<mon.能力值.hp/2)return {text:name+'在近处停下，先把身体靠稳。你也停下来，给它留出休息的位置。',reply:'这也是结果。先照看它，我们用已经看清的部分继续。'};
 if(scene.partnerText)return {text:scene.partnerText.replaceAll('{name}',name),reply:scene.partnerReply};
 if(id==='brock-balance-mark')return {
  text:name+(species?.types.includes('Flying')?'飞到石台外沿，沿粉线掠过一圈，再落回安全的位置。':'在石台旁停下来。石块经过磨痕时，它朝外挪开，把停步线让出来。'),
  reply:'好，我看见它让开的那一下了。以后练习就从这条线外开始。'};
 if(id==='misty-waterline')return species?.types.includes('Water')?{
  text:name+'沿最浅的一级靠近。发现水深变化，它转回台阶边，停下来等你。',
  reply:'它记得退路。浮标再让开一点，这段才够两只伙伴并排回来。'
 }:{
  text:name+'在干燥的栏杆旁停下。水纹撞上台阶时，它往回退了一点，等你把视线移到那一级。',
  reply:'站岸上也能看出来。我把观察点留在这边，谁想看都可以。'
 };
 if(species?.types.includes('Flying'))return {text:name+'轻轻振翅，换到稍高的位置看了一眼，又落回你伸手够得到的地方。',reply:node==='lavender'?'它没有急着追那个声音。先确认这里安全，再收好记录。':'从高处看到的和地面不一样。两边都留着，比只认一条线强。'};
 if(species?.types.includes('Water'))return {text:name+'先试了试脚下的湿地，沿着边缘挪了半步。你顺着它留出的空隙看过去。',reply:'它在试脚下的条件。等它站稳，我们再往前一步。'};
 return {text:name+'在你面前走了两步，又回头看你。你放慢脚步，沿着它停下的位置重新观察。',reply:node==='lavender'?'你们都没有急着冲出去。把看见的和猜到的分开，接下来才有得查。':'它不是照着纸上的箭头走。先记下它在哪里停过。'};
}
function project(world,scene,{storyTurn=Number.MAX_SAFE_INTEGER}={}){
 const quest=questRecord(world,scene),saved=recordFor(world,scene.id);
 const record=matchesQuest(scene,quest)&&validHistory(scene,saved)&&saved.questAcceptedTurn===quest?.acceptedTurn&&saved.history.every(entry=>entry.turn<=storyTurn)?saved:null;
 const completed=record?.status==='completed';
 const nextIndex=record?.history.length||0;
 const enrol=scene.autoPartner&&scene.steps[nextIndex]?.partner&&scene.steps[nextIndex+1];
 const step=enrol||scene.steps[nextIndex];
 const last=record?.history.at(-1),revision=record?.revision||0;
 const selected=record?.partner?.uid&&(world.队伍||[]).find(mon=>mon.uid===record.partner.uid);
 const partner=selected||availableMons(world)[0];
 const actorLine=(emotion,text,outfitKey=scene.outfitKey)=>({speaker:scene.actor,portraitId:scene.portraitId,emotion,
  ...(outfitKey?{outfitKey}:{}),text});
 const intro=record?.history.length?[]:[{speaker:'',text:scene.opening}];
 if(scene.questId==='oak-custodian-protocol'&&selected){
  const rescue=require('./early-journey.cjs').rescueMemory(world,selected.uid);
  const first=world.委托?.现场记录?.['oak-first-partner'];
  const champion=world.剧情?.殿堂记录?.league?.team?.find(row=>row.uid===selected.uid);
  if(first?.partner?.uid===selected.uid&&champion?.participated)intro.push(actorLine('微笑',require('./early-journey.cjs').oakPartner(world,selected).reply));
  else if(rescue)intro.push(actorLine('关心',selected.昵称+'，小黄那次解绳有你帮忙。今天也给你留个位置。'));
  else if(first?.status==='completed'&&first.partner?.uid===selected.uid)intro.push(actorLine('微笑',selected.昵称+'，上回来桌边介绍自己的也是你呀。'));
 }

 const earlier=echoRecord(world,scene,record,storyTurn);
 const campaign=campaignEcho(world,scene);
 if(intro.length&&campaign)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:campaign.text});
 if(intro.length&&scene.echo){
  const echo=earlier&&scene.echo.lines[earlier.history.at(-1).choiceId];
  if(echo)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:echo});
 }
 const previousBattle=intro.length&&battleEcho(world,scene,storyTurn);
 if(previousBattle)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:previousBattle.text});
 const cue=record?.history.findLast(entry=>scene.prop.clues[entry.choiceId])?.choiceId;
 const fieldCue=scene.id==='sabrina-bell-ledger'?record?.history.find(entry=>entry.choiceId==='swap-tags'||entry.choiceId==='block-draft')?.choiceId||cue:cue;
 const fieldEvidence=record?.history.map(entry=>entry.choiceId).filter(id=>scene.prop.clues[id])||[];
 const fieldProp={kind:scene.prop.kind,name:scene.prop.name,settled:completed,cue:fieldCue||'opening',detail:scene.prop.clues[fieldCue]||scene.prop.clues[cue]||'',evidence:fieldEvidence};
 const replyChoice=last&&scene.steps[record.history.length-1].choices?.find(choice=>choice.id===last.choiceId);
 const reply=last?.reply&&(replyChoice?.replySpeaker?{speaker:replyChoice.replySpeaker,text:last.reply}:
  actorLine(replyChoice?.replyEmotion||'关心',last.reply));
 const entrance=scene.autoPartner&&record?.history.length===2&&record.history[0].stepId==='partner'?record.history[0].text:'';
 const lines=last?[{speaker:'',text:[entrance,observedText(scene,last)].filter(Boolean).join('\n')},...(reply?[reply]:[])]:[];
 if(completed&&record.outcome)lines.push(actorLine('认真',record.outcome.cost+' '+record.outcome.promise));
 if(completed&&scene.id==='ash-rain-route'&&earlier&&world.委托?.记录?.['ash-between-commands']?.status!=='completed'){
  lines.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'好奇',text:'小黄的这页笔记我想再试一次。以后你路过常青市，来空地找我和皮卡丘吧。我们打一场，看看换成对战还有没有用。'});
 }
 const lessonGym=gymByLessonScene.get(scene.id),lesson=completed&&gymLesson(world,lessonGym,storyTurn);
 if(lesson)lines.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:lesson.reply});
 if(step){
  const stakes=step.choices&&scene.continuity?.outcomes&&step.choices.every(choice=>scene.continuity.outcomes[choice.id])?step.choices.map(choice=>scene.continuity.outcomes[choice.id].cost).join(' '):'';
  lines.push(actorLine(step.emotion,[stepQuestion(scene,step,record,earlier),stakes].filter(Boolean).join(' '),step.outfitKey));
 }
 const choices=completed?[]:step.partner?availableMons(world).map(mon=>({
  id:'quest-scene-act',label:'让'+(mon.闪光?'闪光':'')+mon.昵称+'来试试',enabled:true,
  payload:{sceneId:scene.id,revision,choiceId:'partner',uid:mon.uid}
 })):availableChoices(step,record?.history||[]).map(choice=>({id:'quest-scene-act',label:choice.label,enabled:true,payload:{sceneId:scene.id,revision,choiceId:choice.id}}));
 if(completed&&scene.id==='oak-first-partner')choices.push({id:'quest-turn-in',label:'收下围巾与经验分享装置',enabled:true,payload:{questId:scene.questId}});
 if(completed&&scene.id!=='oak-first-partner'&&(scene.questKind==='ordinary'||shortIds.has(scene.id)||quest?.status==='ready')){
   const deep=scene.questKind!=='ordinary';
   const definition=deep?require('./public/data/deep-quests.json').find(q=>q.id===scene.questId):null;
   if(definition?.duel&&!require('./quest-duels.cjs').completed(world,definition,quest,storyTurn))choices.push(...require('./quest-duels.cjs').options(world,{storyTurn}).filter(option=>option.payload.questId===scene.questId));
   else choices.push({id:deep?'deep-quest-claim':'quest-turn-in',label:'收下谢礼',enabled:true,payload:deep?{deepQuestId:scene.questId,choiceId:quest.choiceId}:{questId:scene.questId}});
 }
 if(completed)choices.push({id:'story-converse',label:'和'+scene.actor+'聊聊刚才的选择（可选）',payload:{fieldSceneId:scene.id}});
 return {id:scene.id,questId:scene.questId,title:scene.title,...(scene.optional===true?{optional:true}:{}),kind:completed?'complete':'clue',summary:scene.title,
  speaker:scene.actor,portraitId:scene.portraitId,sceneTag:scene.sceneTag,musicEvent:scene.musicEvent,fieldProp,
  ...(enrol?{partnerPrompt:scene.steps[nextIndex].text}:{}),
  history:record?.history.map(entry=>({...entry,text:observedText(scene,entry)}))||[],text:step?.text||last?.reply||scene.opening,lines:[...intro,...lines],choices,status:completed?'completed':'active',revision,
  ...(lesson?{gymLesson:lessonGym}:{}),
  pokemon:[...(partner?[{id:partner.图鉴编号,uid:partner.uid,name:partner.昵称,shiny:partner.闪光===true,entryFx:false,entrance:last?.uid?'reaction':undefined}]:[]),...(scene.actor==='小智'?[{id:25,uid:'field-ash-pikachu',name:'皮卡丘',shiny:false,owner:'小智',entryFx:false,entrance:revision===0?'companion':undefined}]:[]),
    ...(scene.actor==='小刚'?[{id:74,uid:'field-brock-geodude',name:'小拳石',shiny:false,owner:'小刚',entryFx:false}]:[]),
    ...(scene.actor==='小霞'?[{id:54,uid:'field-misty-psyduck',name:'可达鸭',shiny:false,owner:'小霞',entryFx:false}]:[]),
    ...(scene.companions||[]).map(mon=>({...mon,entryFx:false}))],
  ...(completed?{memory:{actor:scene.actor,turn:record.completedTurn,node:scene.node,partner:record.partner,choices:record.history.map(row=>row.choiceId),text:last.reply}}:{})};
}
function view(world,options={}){
 const aftermath=localAftermath(world,options.storyTurn);
 return [...(scenesByNode.get(world.地图?.节点)||[]).filter(scene=>eligible(world,scene)).map(scene=>project(world,scene,options)),
  ...mistyRelay.view(world,options),...aftermath];
}
function options(world,{storyTurn,fieldScenes}={}){
 return (fieldScenes??view(world,{storyTurn})).filter(scene=>scene.status!=='completed').map(scene=>({
  id:'quest-scene-open',label:scene.revisitLabel||(scene.status==='revisit'?'回到华蓝池边':(scene.optional?'可选：':'')+scene.title),
  enabled:true,payload:{sceneId:scene.id}}));
}
function aftermathFor(world,scene,turn){
 if(scene.node!==world.地图?.节点||world.战斗?.状态!=='finished')return null;
 const quest=questRecord(world,scene);
 if(quest?.status!=='completed'||quest.completedTurn>turn)return null;
 const record=completedRecord(world,scene,turn);
 if(!record)return null;
 const decision=record.history.findLast(entry=>entry.stepId==='act');
 const chosen=scene.steps.find(step=>step.id==='act')?.choices.find(choice=>choice.id===decision?.choiceId);
 const gift=scene.gift;
 const returning=(world.委托.探访次数[scene.node]||0)>record.completedVisit;
 if(!returning&&quest.completedTurn!==turn&&record.giftTurn!==turn&&(!gift||record.giftTurn))return null;
 const outcome=project(world,scene,{storyTurn:turn});
 const choices=outcome.choices.filter(choice=>choice.id==='story-converse');
 const revisit=returning&&chosen?.revisit;
 const text=revisit||decision?.reply||outcome.text;
 const lines=[!revisit&&chosen?.replySpeaker&&decision?.reply?{speaker:chosen.replySpeaker,text}:
  {speaker:scene.actor,portraitId:scene.portraitId,text}];
 if(gift){
  if(record.giftTurn){
   if(record.giftTurn===turn)lines.push({speaker:'',fieldProp:null,inventoryProp:{key:gift.item,kind:'gift',icon:'assets/items/'+gift.item+'.png',name:gift.name},text:gift.receipt+' 已收下'+gift.name+' ×1。'});
  }else{
   lines.push({speaker:scene.actor,portraitId:scene.portraitId,text:gift.offer});
   choices.unshift({id:'quest-scene-act',enabled:true,label:'收下'+gift.name,payload:{sceneId:scene.id,revision:record.revision,choiceId:'accept-gift'}});
  }
 }
 return {...outcome,kind:'clue',status:'revisit',revisitLabel:gift?(record.giftTurn?'回访'+scene.actor+' · 礼物已领取':'见'+scene.actor+' · 收下'+gift.name):'再见'+scene.actor+' · '+scene.title,text:lines.at(-1).text,lines,choices,
  revision:record.revision+(record.giftTurn?1:0)};
}
function localAftermath(world,turn=Number.MAX_SAFE_INTEGER){
 return (shortByNode.get(world.地图?.节点)||[]).map(scene=>aftermathFor(world,scene,turn)).filter(Boolean);
}
function pendingGift(world,payload,turn){
 const scene=byId.get(payload?.sceneId);
 if(!scene?.gift||payload.choiceId!=='accept-gift')return null;
 const offer=aftermathFor(world,scene,turn)?.choices.find(option=>option.payload?.choiceId==='accept-gift');
 return offer&&offer.payload.revision===payload.revision?scene.gift:null;
}
const giftReplies={
 'journey-joy-triage-ledger':['这瓶我带着','把好伤药装进背包','收下你随身带的那瓶'],
 'journey-victoryroad-safety-rope':['咱俩一人一块','那我拿一块','接过纸包','收下一块'],
 'oak-route1-return-arrow':['给备用球腾个空位','接过备用球','接过这颗备用球','把球扣进空槽','扣好搭扣'],
 'journey-viridian-poison-study':['把解毒药放进外袋','把解毒药放在外袋','这瓶就放外袋'],
 'journey-misty-water-memory':['带它去看看外面的世界','带它去见见水面以外的地方','接住飞来的超级球'],
 'journey-sevii-ice-names':['把万灵药收进口袋','把药瓶收进口袋','接稳药瓶'],
};
function acceptsGift(scene,text){
 const {gift,actor}=scene;
 const reply=text.replace(/^(?:我(?:们)?)?(?:就|决定|会)?/u,'');
 if(giftReplies[scene.id]?.includes(reply))return true;
 if(/^(?:收了|拿上|把它放进背包|放进背包|收下|接过|接住)$/u.test(reply))return true;
 const match=/^(?:收下|接过|接下|接住|拿上|收好)了?(.+)$/u.exec(reply);
 if(!match)return false;
 let item=match[1];
 if(item.startsWith(actor))item=item.slice(actor.length).replace(/^(?:递来|递给我|送给我)?的/u,'');
 item=item.replace(/^(?:这|那|一)[瓶颗块份只个]/u,'');
 return item===gift.name||item==='礼物'||item==='赠礼';
}
function resolveResponse(world,{sceneId,revision,response,storyTurn,partnerUid}={},visibleScenes){
 if(sceneId===mistyRelay.ID)return mistyRelay.resolve(world,{revision,response,storyTurn});
 const scene=(visibleScenes??view(world,{storyTurn})).find(row=>row.id===sceneId);
 if(!scene||scene.revision!==revision||scene.status==='completed')throw Error('现场的选项已变化，请查看当前这一步。');
 const choices=scene.choices.filter(row=>row.id==='quest-scene-act'&&row.enabled);
 const clean=value=>String(value||'').normalize('NFKC').replace(/[\s，,。！!、]/gu,'');
 const text=currentActionText(response);
 const negatedBell=scene.id==='sabrina-bell-ledger'&&(/先别|别先/u.test(text)||/^(?:请你?|我)?别/u.test(text));
 if(!text||negatedBell)
  throw Error('请直接说你现在要做什么，或说“选第一个”。');
 const normalized=clean(text);
 const ordinal=/^(?:我)?(?:选|选择)?第([一二三四五六1-6])(?:个|项|种)$/u.exec(normalized);
 if(ordinal){
  const slot=Number(ordinal[1])||'一二三四五六'.indexOf(ordinal[1])+1;
  if(choices[slot-1])return choices[slot-1];
 }
 if(choices.length===1&&choices[0].payload.choiceId==='accept-gift'){
  if(acceptsGift(byId.get(sceneId),normalized))return choices[0];
  throw Error('这份礼物还在等你的答复，可以说“'+choices[0].label+'”。');
 }
 const localPhrasing=byId.get(sceneId)?.phrasing||{};
 let matches=choices.filter(row=>[row.label,...(localPhrasing[row.payload.choiceId]||[])].some(word=>normalized.includes(clean(word))));
 const {mentionedPartners,appearancePreference}=require('./partner-mentions.cjs');
 const appearance=appearancePreference(text),named=mentionedPartners(world.队伍||[],text);
 const selected=named.filter(mon=>appearance===undefined||(mon.闪光===true)===appearance);
 const partnerError=message=>{throw Object.assign(Error(message),{code:'SCENE_PARTNER_UNCLEAR'});};
 const selectedPartner=()=>{
  if(selected.length>1)partnerError('有几位同行伙伴都符合，请叫它的唯一昵称，或说明普通、闪光。');
  if(named.length&&!selected.length)partnerError('同行伙伴中没有符合普通或闪光描述的这一只，请叫它的昵称。');
  const mon=selected[0]||(partnerUid?(world.队伍||[]).find(mon=>mon.uid===partnerUid):null);
  if(mon&&mon.当前HP<=0)partnerError('这位伙伴需要先休息，请选择能够同行的伙伴。');
  return mon;
 };
 if(choices[0]?.payload.choiceId==='partner'&&named.length){
  const mon=selectedPartner();matches=choices.filter(row=>row.payload.uid===mon?.uid);
 }
 if(matches.length===1){
  if(byId.get(sceneId)?.autoPartner){
   const mon=selectedPartner();if(mon)return {...matches[0],payload:{...matches[0].payload,partnerUid:mon.uid}};
  }
  return matches[0];
 }
 throw Error(matches.length?'这句对应多个选择，请说出普通、闪光或选项次序。':'这句还不能确定选择。可以换个说法，或点下面的选项。');
}
function interpret(world,input,{storyTurn=world?.地图?.轮次,partnerUid}={}){
 const text=currentActionText(input);
 if(!text)return null;
 const active=view(world,{storyTurn}).filter(scene=>scene.status==='active'||scene.choices.some(option=>option.payload?.choiceId==='accept-gift'));
 const focus=world.剧情?.对话互动?.focus;
 const scoped=active.filter(scene=>{
  const gift=byId.get(scene.id)?.gift;
  return focus?.id===scene.id||focus?.fieldSceneId===scene.id||focus?.kind==='quest'&&focus.id===scene.questId||
   text.includes(scene.title)||text.includes(scene.speaker)||gift&&text.includes(gift.name);
 });
 const pool=scoped.length?scoped:active.length===1?active:[];
 for(const scene of pool){
  try{
   const option=resolveResponse(world,{sceneId:scene.id,revision:scene.revision,response:text,storyTurn,partnerUid},active);
   return {action:option.id,payload:option.payload,playerText:text};
  }catch(error){
   if(error.code==='SCENE_PARTNER_UNCLEAR')return {action:null,payload:{},playerText:text,reason:error.message};
  }
 }
 return null;
}
function replayAutoPartner(world,payload,storyTurn){
 const scene=byId.get(payload?.sceneId);
 if(!scene?.autoPartner||payload.revision!==0||!Number.isSafeInteger(storyTurn)||!eligible(world,scene))return false;
 const record=completedRecord(world,scene,storyTurn);
 if(record?.revision!==2||record.completedTurn!==storyTurn||
    record.history.find(entry=>entry.choiceId!=='partner')?.choiceId!==payload.choiceId)return false;
 if(payload.partnerUid===undefined||payload.partnerUid===record.partner?.uid)return true;
 const partyIndex=(world.队伍||[]).findIndex(mon=>mon.uid===record.partner?.uid);
 const name=(record.partner?.shiny?'闪光':'')+(record.partner?.name||'原先的同行伙伴');
 const position=partyIndex>=0?`（队伍第 ${partyIndex+1} 位）`:'';
 throw Error(`这段现场已经由${name}${position}同行完成。请查看刚才的对白。`);
}
function apply(world,payload,{storyTurn}={}){
 if(payload?.sceneId===mistyRelay.ID)return mistyRelay.apply(world,payload,{storyTurn});
 const scene=byId.get(payload?.sceneId);
 if(payload?.choiceId==='accept-gift'&&scene?.gift){
  const gift=pendingGift(world,payload,storyTurn);
  if(!gift)throw Error('这份礼物目前不能领取。');
  const record=recordFor(world,scene.id);
  require('./journey-rewards.cjs').grant(world,'field-gift:'+scene.id,{[gift.item]:1});
  record.giftTurn=storyTurn;
  world.剧情.现场回执={sceneId:scene.id,turn:storyTurn,revision:record.revision+1,gift:{actor:scene.actor,item:gift.item,name:gift.name,count:1}};
  return world;
 }
 if(!scene||!eligible(world,scene))throw Error('这段现场调查当前不在这里开放。');
 if(!Number.isSafeInteger(storyTurn)||storyTurn<1||storyTurn<questRecord(world,scene).acceptedTurn)throw Error('现场互动需要当前故事轮次。');
 if(replayAutoPartner(world,payload,storyTurn))return world;
 const quest=questRecord(world,scene),prior=recordFor(world,scene.id);
 const record=validHistory(scene,prior)&&prior.questAcceptedTurn===quest.acceptedTurn?copy(prior):
  {version:1,questId:scene.questId,questStage:scene.stage,questAcceptedTurn:quest.acceptedTurn,status:'active',revision:0,history:[]};
 if(scene.questKind==='ordinary'){record.questKind='ordinary';record.questFlowVersion=scene.flowVersion;}
 if(payload.revision===record.revision-1&&record.history.at(-1)?.choiceId===payload.choiceId&&record.history.at(-1)?.uid===(payload.uid||undefined)&&record.history.at(-1)?.turn===storyTurn)return world;
 if(storyTurn<(record.history.at(-1)?.turn||0)||!Number.isInteger(payload.revision)||payload.revision!==record.revision||record.status==='completed')throw Error('现场已经有新的进展，请看当前的对白。');
 const enrollPartner=()=>{
  const step=scene.steps[record.history.length];if(!scene.autoPartner||!step?.partner)return;
  const mons=availableMons(world),mon=payload.partnerUid!==undefined?mons.find(mon=>mon.uid===payload.partnerUid):mons[0];
  if(!mon)throw Error('指定的伙伴当前无法同行，请重新选择能够同行的伙伴。');
  const reacted=reaction(mon,scene),last=record.history.at(-1);
  record.history.push({stepId:step.id,choiceId:'partner',turn:storyTurn,uid:mon.uid,text:last?last.text+'\n'+reacted.text:reacted.text,reply:last?.reply||reacted.reply});record.revision++;
  record.partner={uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true};
 };
 if(scene.steps[record.history.length]?.partner&&payload.choiceId!=='partner')enrollPartner();
 const step=scene.steps[record.history.length],mon=step?.partner?availableMons(world).find(mon=>mon.uid===payload.uid):null;
 const choice=step.partner?payload.choiceId==='partner'&&mon?(scene.id==='oak-first-partner'?require('./early-journey.cjs').oakPartner(world,mon):reaction(mon,scene)):null:availableChoices(step,record.history).find(choice=>choice.id===payload.choiceId);
 if(!choice)throw Error(step.partner?'请选择一位当前能够同行的伙伴。':'请选择眼前这一步的回应。');
 const entry={stepId:step.id,choiceId:payload.choiceId,turn:storyTurn,text:choice.text,reply:choice.reply,...(mon?{uid:mon.uid}:{})};
 record.history.push(entry);record.revision++;
 if(mon)record.partner={uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true};
 enrollPartner();
 if(record.history.length===scene.steps.length){
  record.status='completed';record.completedTurn=storyTurn;record.completedVisit=world.委托?.探访次数?.[scene.node]||0;
  if(record.partner)require('./journey-memory.cjs').event(world,record.partner.uid,{id:'scene:'+scene.id,title:scene.title||scene.id,actor:scene.speaker||scene.actor||'',quote:record.history.at(-1)?.reply||'',turn:storyTurn});
  if(scene.questKind==='ordinary')record.completedEventSerial=world.委托.事件序号||0;
  if(scene.continuity?.outcomes?.[payload.choiceId])record.outcome=copy(scene.continuity.outcomes[payload.choiceId]);
 }
 world.委托.现场记录={...(world.委托.现场记录||{}),[scene.id]:record};
 world.剧情.现场回执={sceneId:scene.id,turn:storyTurn,revision:record.revision};
 return world;
}
const kantoLegacyContinuity=new Set(['oak-forest-traces','ash-rain-route','rocket-missing-column','brock-balance-mark','misty-waterline']);
function consequenceFor(scene,record){
 if(record.outcome)return copy(record.outcome);
 if(record.status!=='completed'||!kantoLegacyContinuity.has(scene.id))return null;
 const authored=scene.continuity?.outcomes?.[record.history.at(-1)?.choiceId];
 return authored?{stance:authored.stance,question:authored.question,legacy:true}:null;
}
function memories(world,{questId,actor,turn=Number.MAX_SAFE_INTEGER}={}){
 return matchingScenes(questId,actor).flatMap(scene=>{
  const record=completedRecord(world,scene,turn);
  return record?[{
   sceneId:scene.id,questId:scene.questId,title:scene.title,actor:scene.actor,node:scene.node,turn:record.completedTurn,
   partner:copy(record.partner),choices:record.history.map(entry=>entry.choiceId),conclusion:observedText(scene,record.history.at(-1)),said:record.history.at(-1).reply,
   ...(consequenceFor(scene,record)?{consequence:consequenceFor(scene,record)}:{})
  }]:[];
 });
}
function context(world,{questId,actor,turn=Number.MAX_SAFE_INTEGER}={}){
 return [...mistyRelay.context(world,{questId,actor,turn}),...matchingScenes(questId,actor).flatMap(scene=>{
  const saved=recordFor(world,scene.id),quest=questRecord(world,scene);
  const current=eligible(world,scene)&&quest.acceptedTurn<=turn&&(quest.stageTurn||0)<=turn;
  const record=saved||current&&{status:'available',history:[]};
  if(!matchesQuest(scene,quest)||!record||saved&&(!validHistory(scene,record)||record.questAcceptedTurn!==quest?.acceptedTurn||questStage(scene,quest)<scene.stage||record.history.some(row=>row.turn>turn)))return [];
  if(!current&&!record.history.length)return [];
  const nextIndex=record.history.length;
  const step=scene.steps[nextIndex]?.partner&&scene.autoPartner?scene.steps[nextIndex+1]:scene.steps[nextIndex];
  const earlier=(current||scene.echo?.followThrough&&record.history.length)&&echoRecord(world,scene,record,turn);
  const echo=earlier&&scene.echo.lines[earlier.history.at(-1).choiceId];
  const previousBattle=current&&battleEcho(world,scene,turn);
  const campaign=current&&campaignEcho(world,scene);
  return [{sceneId:scene.id,actor:scene.actor,node:scene.node,status:record.status,
   ...(record.history.length||current?{sceneOpening:scene.opening}:{}),
   ...(record.history.length&&scene.prop?.creator?{fieldObject:{name:scene.prop.name,creator:scene.prop.creator,recipient:scene.prop.recipient}}:{}),
   ...(scene.optional===true?{optional:true,boundaryForQuest:'这是自愿补充现场，不是委托交付门槛；委托目标与奖励仍按原记录核对。'}:{}),
   evidence:record.history.filter(row=>row.choiceId!=='partner').map(row=>({choiceId:row.choiceId,turn:row.turn,observed:observedText(scene,row),reply:row.reply})),
   ...(scene.gift&&quest?.status==='completed'?{personalGift:{from:scene.actor,item:scene.gift.name,count:1,
    status:record.giftTurn&&record.giftTurn<=turn?'已放入背包':'可以当面收下',words:record.giftTurn&&record.giftTurn<=turn?scene.gift.receipt:scene.gift.offer}}:{}),
   ...(record.partner?{partner:copy(record.partner)}:{}),
   ...(consequenceFor(scene,record)?{consequence:consequenceFor(scene,record)}:{}),
   ...(scene.questKind==='ordinary'&&record.status==='completed'?scene.questId==='lavender-care'?{followup:careFollowup(world,scene.questId,quest,turn),boundaryAfterScene:'现场观察已完成，可以就地交付。想照料伙伴或再和乔伊聊聊，可另行选择。'}:{boundaryAfterScene:'现场只记录实际选择、参与伙伴和约定，不改变归属、体力或物品；奖励仍需玩家正式交付后结算。'}:{}),
   ...(echo?{previousChoice:{sceneId:scene.echo.from,choiceId:earlier.history.at(-1).choiceId,question:echo}}:{}),
   ...(previousBattle?{previousBattle}:{}),
   ...(campaign?{previousCampaign:{...campaign,boundary:'仅承接当前已有主线选择；未记轮次，不补写为旧现场已经谈过。'}}:{}),
   ...(current&&step?{next:{question:stepQuestion(scene,step,record,earlier),choices:step.partner?'明确选择当前能同行的伙伴':availableChoices(step,record.history).map(row=>({id:row.id,label:row.label,...(scene.continuity?.outcomes?.[row.id]?{tradeoff:scene.continuity.outcomes[row.id].cost}:{})}))}}:{}),
   boundary:record.status==='completed'?(record.outcome||!kantoLegacyContinuity.has(scene.id)?'现场已完成；约定只是已说出的承诺，履约、回信、第三人反应和奖励均未因此自动发生。':'现场已完成；旧记录只确认所选行动，未保存的承诺不能补作已经说出。'):'只发生了evidence内动作；下一步尚未发生，口头补述不能补齐现场或结算。'}];
 })];
}
function deepPreparation(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=deepScene(questId,quest.stage);
 const record=completedRecord(world,scene,turn);
 return record?{sceneId:scene.id,completedTurn:record.completedTurn,partner:copy(record.partner),choices:record.history.map(row=>row.choiceId)}:null;
}
function ambient(world,{turn=Number.MAX_SAFE_INTEGER}={}){
 return localAftermath(world,turn).slice(-2).map(scene=>scene.lines[0].text);
}
module.exports={hasAutoPartner,ambient,interpret,deepPreparation,alternativeFor,credit,careFollowup,ordinaryCompletion,gymLesson,recordGymLesson,gymLessonReview,view,options,apply,memories,context,pendingGift,resolveResponse,replayAutoPartner,get definitions(){return copy(definitions);}};
