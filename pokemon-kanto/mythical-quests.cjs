'use strict';

// Original story additions. The existing field-service remains the sole owner of Deoxys.
const {hasNationalDex}=require('./species-rules.cjs');
const {encounterReason}=require('./frlg-sevii-world.cjs');
const STORIES=[...require('./public/data/mythical-quest-stories.json'),...require('./public/data/legendary-quest-stories.json'),...require('./public/data/celebi-return-quest.json')];
const stories=()=>STORIES;
const STORIES_BY_ID=new Map(STORIES.map(story=>[story.id,story]));
const nodeNames=new Map(require('./public/data/map.json').map(row=>[row.id,row.name]));
const clone=value=>structuredClone(value);
const byId=id=>STORIES_BY_ID.get(id);
const at=(world,node)=>world.地图?.节点===node;
const idle=world=>world.战斗?.状态==='finished';
const followupReady=(story,prior)=>prior?.status==='completed' && (['caught','defeated','fled','observed'].includes(prior.result) || story.allowPriorDefeat===true && prior.result==='lost');
const eligible=(world,story)=>(!story.followupOf || followupReady(story,world.剧情?.幻兽委托?.[story.followupOf])) && (!story.gates?.fieldClaim || world.剧情?.场地服务?.claimed?.[story.gates.fieldClaim]===true) && (!story.gates?.nationalDex||hasNationalDex(world)) && (world.剧情?.联盟进度||0)>=(story.gates?.league||0) && (world.训练家?.徽章?.length||0)>=(story.gates?.badges||0);
const uid=story=>`mythic-${story.id}`;
function choiceNotes(record,notes){
 return (record?.choices||[]).map(choice=>notes?.[choice.choiceId]).filter(Boolean).join(' ');
}
function choiceHistory(story,record){
 return (record?.choices||[]).map(choice=>{
  const current=story.stages.find(stage=>stage.id===choice.stageId)?.choices.find(row=>row.id===choice.choiceId);
  return current?{...choice,text:current.text,reply:current.reply}:choice;
 });
}
function stageText(stage,record){
 return [stage.text,choiceNotes(record,stage.choiceNotes)].filter(Boolean).join(' ');
}
function approachText(story,record){
 const finalStage=story.stages.at(-1);
 const picked=(record?.choices||[]).findLast(choice=>choice.stageId===finalStage?.id);
 return finalStage?.choices.find(choice=>choice.id===picked?.choiceId)?.text||story.encounter.approachText;
}
function reportText(story,record){
 if(record.result==='lost'&&!story.aftermath.lost)return '你说明了这场战斗以败北结束。'+story.contact.npcName+'收好这次记录，请你先照顾伙伴，等休息好再聊当时的经过。';
 return [story.aftermath[record.result],choiceNotes(record,story.reportChoiceNotes)].filter(Boolean).join(' ');
}
function canReturn(story,record){
 return record?.status==='completed' && ['observed','fled'].includes(record.result) &&
  record.encounterMon?.uid===uid(story) && !encounterDefinition(story);
}
function originalEncounterPending(world,story){
 return world.战斗?.状态==='pending' && world.遭遇?.storyEventId===`mythic:${story.id}` &&
  world.遭遇?.队伍?.[0]?.uid===uid(story);
}
function reportNode(story,world){
 return story.fieldReportPrompt&&at(world,story.encounterNode)?story.encounterNode:story.contact.node;
}
function reportPrompt(story,world){
 return at(world,story.encounterNode)&&story.fieldReportPrompt||story.reportPrompt||'你回来了。把这次相遇的经过说给我听吧。';
}
function pendingReportText(story, record, world, target) {
 return record.result==='lost' ? story.followupOf ? '那次相遇的战斗以败北结束。'+reportPrompt(story,world) : '这场战斗以败北结束。'+target.objective : reportPrompt(story,world);
}
function destination(story,rec,world){
 const stage=rec&&!rec.result&&rec.status!=='completed'?story.stages[rec.stage||0]:null;
 const node=stage?.node||(!rec?story.contact.node:rec.result||rec.status==='completed'?reportNode(story,world):story.encounterNode);
 const nodeName=nodeNames.get(node)||node;
 const objective=!rec?`在${nodeName}与${story.contact.npcName}了解这件事。`:rec.status==='completed'?`相遇已记下；可去${nodeName}聊聊，也可继续旅行。`:rec.result?`相遇结果已记录，可在${nodeName}聊聊。`:stage?`前往${nodeName}，与${stage.speaker}继续交谈。`:`前往${nodeName}寻找${story.title.split('：')[0]}；可观察或离开。`;
 const returnHint=canReturn(story,rec)?`也可回${nodeNames.get(story.encounterNode)}再看看它。`:'';
 return {stage,node,nodeName,objective:objective+returnHint};
}
function localSpeaker(world,story,record,target){
 if(!idle(world)||!at(world,target.node))return null;
 if(target.stage)return target.stage.speaker;
 if(record?.result||record?.status==='completed'||!record&&eligible(world,story))return story.contact.npcName;
 return null;
}
function dialogue(world,questId){
 return stories().flatMap(story=>{
  if(questId&&story.id!==questId)return [];
  const record=world.剧情?.幻兽委托?.[story.id],target=destination(story,record,world);
  const actor=localSpeaker(world,story,record,target);
  if(!actor)return [];
  const finished=record?.status==='completed';
  const encounterOutcome=record?.result?{result:record.result,
   ...(record.caughtUid?{caughtUid:record.caughtUid}:{}),
   ...(record.sourceUid||record.encounterMon?.uid?{sourceUid:record.sourceUid||record.encounterMon.uid}:{})}:null;
  const focus=target.stage?stageText(target.stage,record):!record?story.opening:finished?reportText(story,record):pendingReportText(story,record,world,target);
  return [{kind:'mythic',id:story.id,node:target.node,title:story.title,actor,
   ...(encounterOutcome?{encounterOutcome}:{}),
   mythicContext:{status:!record?'offered':finished?'completed':record.result?'awaiting-report':'active',
    ...(record?.firstResult?{firstReportedResult:record.firstResult}:{}),
    choices:choiceHistory(story,record).slice(-3).map(({text,reply})=>({choice:text,reply}))},
   conversation:{focus,beats:[],questions:[],pacing:'先回答眼前的话，可质疑、拒绝或继续追问。聊天不接取、不选方案、不提交报告；已知遭遇结果只按回执复述。'}}];
 });
}
function encounterContext(world,sourceUid){
 const encounter=world.遭遇;
 if(!sourceUid||world.战斗?.状态!=='pending'||encounter?.队伍?.[0]?.uid!==sourceUid)return null;
 for(const [id,record] of Object.entries(world.剧情?.幻兽委托||{})){
  if((record.sourceUid||record.encounterMon?.uid)!==sourceUid)continue;
  const story=byId(id);
  if(!story||!at(world,story.encounterNode))continue;
  const bound=encounterDefinition(story)?encounterMatches(story,encounter):originalEncounterPending(world,story);
  if(!bound)continue;
  return {
   title:story.title,
   scene:canReturn(story,record)?reencounterText(story):story.encounter.text,
   choices:choiceHistory(story,record).slice(-2).map(({text,reply})=>({text,reply})),
   ...(record.observed===true?{previousObservation:story.encounter.observeText}:{})
  };
 }
 return null;
}
function taskRows(world){
 const records=world.剧情?.幻兽委托||{},rows=[];
 for(const story of stories()){
  const rec=records[story.id]; if(!rec)continue;
  const status=rec.status==='completed'?'已完成':rec.result?'可交付':'进行中';
  const target=destination(story,rec,world);
  rows.push({id:`mythic:${story.id}`,questId:story.id,category:'mythic-quest',标题:story.title,name:story.title,描述:target.objective,description:target.objective,委托人:story.contact.npcName,委托地点:nodeNames.get(story.contact.node)||story.contact.node,状态:status,进度:(rec.stage||0)+(rec.result?1:0),目标:story.stages.length+1});
 }
 return rows;
}
function ensure(world,{projectTasks=true}={}){
 if(!world || typeof world!=='object') throw Error('需要世界状态。');
 world.剧情 ||= {}; world.剧情.幻兽委托 ||= {};
 if(projectTasks){
  const oldTasks=Array.isArray(world.任务)?world.任务:[];
  world.任务=[...oldTasks.filter(row=>!row?.id?.startsWith('mythic:')),...taskRows(world)];
 }
 return world;
}
function previousDeoxys(world){
 const encounter=world.遭遇;
 if(world.战斗?.状态==='finished' && encounter?.fieldEvent==='sevii:deoxys' && encounter.队伍?.[0]?.图鉴编号===386){
  const result=({caught:'caught',win:'defeated',escaped:'fled',run:'fled'})[world.战斗.结果];
  if(result)return {result,sourceUid:encounter.队伍[0].uid||null};
 }
 const caught=[...(world.队伍||[]),...(world.电脑||[])].find(mon=>mon.图鉴编号===386 && mon.收服来源==='wild' && typeof mon.捕获战斗ID==='string' && mon.捕获战斗ID);
 return caught ? {result:'caught',caughtUid:caught.uid,battleId:caught.捕获战斗ID} : null;
}
function encounterDefinition(story){
 return story.existingEncounter || (story.speciesId===386 ? {id:'field-sevii-battle',payload:{encounterId:'sevii:deoxys'}} : null);
}
function encounterMatches(story,encounter){
 const spec=encounterDefinition(story);
 if(!spec || !encounter)return false;
 return spec.id==='legendary' ? encounter.固定遭遇===spec.payload.key : encounter.fieldEvent===spec.payload.encounterId;
}
function existingOption(story,rows){
 const spec=encounterDefinition(story);
 return (rows||[]).find(row=>row.id===spec.id && row.enabled===true && Object.entries(spec.payload).every(([key,value])=>row.payload?.[key]===value)) || null;
}
function previousExisting(world,story){
 if(story.speciesId===386)return previousDeoxys(world);
 const encounter=world.遭遇;
 if(world.战斗?.状态==='finished' && encounterMatches(story,encounter) && encounter.队伍?.[0]?.uid){
  const result=({caught:'caught',win:'defeated',escaped:'fled',run:'fled'})[world.战斗.结果];
  if(result)return {result,sourceUid:encounter.队伍[0].uid};
 }
 const spec=encounterDefinition(story);
 const prefix=spec.id==='legendary'?`legend-${spec.payload.key}-`:`field-${spec.payload.encounterId}-`;
 const caught=[...(world.队伍||[]),...(world.电脑||[])].find(mon=>typeof mon.uid==='string' && mon.uid.startsWith(prefix) && mon.收服来源==='wild' && typeof mon.捕获战斗ID==='string' && mon.捕获战斗ID);
 return caught ? {result:'caught',sourceUid:caught.uid,caughtUid:caught.uid,battleId:caught.捕获战斗ID} : null;
}
function options(world,{storyTurn,fieldOptions=[],encounterOptions=[],menuOnly=false}={}){
 ensure(world); const out=[]; const records=world.剧情.幻兽委托;
 if(world.战斗?.状态==='active')return out;
 const add=(id,label,extra={})=>{const rec=records[extra.questId];out.push({id,label,enabled:true,...extra,payload:{questId:extra.questId,revision:rec?.revision||0,...(extra.choiceId?{choiceId:extra.choiceId}:{})}});};
 for(const story of stories()){
  const rec=records[story.id];
  if(!rec){if(at(world,story.contact.node)&&eligible(world,story))add(`mythic:accept:${story.id}`,`接受：${story.title}`,{questId:story.id});continue;}
  const returning=canReturn(story,rec);
  if(!menuOnly&&rec.status==='completed'&&at(world,reportNode(story,world))&&idle(world))add(`mythic:revisit:${story.id}`,`聊聊那次相遇（可选）：${story.title}`,{questId:story.id});
  if(rec.status==='completed'&&!returning)continue;
  const stage=story.stages[rec.stage||0];
  if(stage){if(!menuOnly&&at(world,stage.node||story.contact.node))for(const choice of stage.choices||[])add(`mythic:choice:${story.id}:${choice.id}`,choice.label,{questId:story.id,stageId:stage.id,choiceId:choice.id});continue;}
  if(rec.result&&!returning){if(at(world,reportNode(story,world))&&idle(world))add(`mythic:report:${story.id}`,`报告：${story.title}`,{questId:story.id});continue;}
  if(menuOnly||!at(world,story.encounterNode))continue;
  if(encounterDefinition(story)){
   if(world.战斗?.状态==='pending' && encounterMatches(story,world.遭遇) && world.遭遇?.队伍?.[0]?.uid){
    add(`mythic:observe:${story.id}`,'观察',{questId:story.id});add(`mythic:leave:${story.id}`,'离开',{questId:story.id});
   } else {const existingAction=existingOption(story,[...encounterOptions,...fieldOptions]);if(existingAction)add(`mythic:encounter:${story.id}`,existingAction.label,{questId:story.id,existingAction:{id:existingAction.id,payload:clone(existingAction.payload)}});}
   continue;
  }
  if(originalEncounterPending(world,story)){
   add(`mythic:observe:${story.id}`,'观察',{questId:story.id});add(`mythic:leave:${story.id}`,'离开',{questId:story.id});
  }else if(idle(world)&&(returning||!rec.encountered)){
   const reason=encounterReason(world);
   add(`mythic:encounter:${story.id}`,returning?`再去寻找${story.title.split('：')[0]}`:'寻找并靠近',{questId:story.id,enabled:!reason,...(reason?{reason}:{})});
  }
 }
 return out;
}
function view(world,context={}){
 const available=options(world,context);
 const offered=new Set(available.map(row=>row.questId));
 const quests=stories().filter(story=>world.剧情.幻兽委托[story.id]||offered.has(story.id)).map(story=>{
  const record=world.剧情.幻兽委托[story.id]||null;
  const own=available.filter(row=>row.payload.questId===story.id);
  const returning=canReturn(story,record)&&at(world,story.encounterNode);
  const target=returning?{stage:null,node:story.encounterNode,nodeName:nodeNames.get(story.encounterNode),objective:'重访此前相遇的地点。'}:destination(story,record,world),stage=target.stage;
  const blockedApproach=own.find(row=>!row.enabled);
  if(blockedApproach?.reason)target.objective=blockedApproach.reason;
  const source=world.遭遇,sourceMatches=encounterDefinition(story)?encounterMatches(story,source):source?.storyEventId===`mythic:${story.id}`;
  const encounterUid=sourceMatches?source?.队伍?.[0]?.uid:record?.sourceUid||record?.encounterMon?.uid||null;
  const publicRecord=record?Object.fromEntries(['status','stage','revision','acceptedTurn','result','sourceUid','caughtUid','battleId','observed','firstResult'].filter(key=>record[key]!==undefined).map(key=>[key,record[key]])):null;
  const pendingEncounter=sourceMatches&&world.战斗?.状态==='pending';
  const sceneText=returning?(pendingEncounter?reencounterText(story):story.encounter.approachText||target.objective):record?.result
   ? (record.status==='completed'?reportText(story,record):pendingReportText(story,record,world,target))
   : stage?stageText(stage,record):!record?story.opening:pendingEncounter?story.encounter.text:approachText(story,record)||target.objective;
  const emotion=record?.status==='completed'?story.aftermathEmotions?.[record.result]:record?.result?story.reportEmotion:!record?story.openingEmotion:undefined;
  return {id:story.id,title:story.title,speciesId:story.speciesId,status:record?.status||'available',npcName:story.contact.npcName,npcId:story.contact.npcId,...(emotion?{emotion}:{}),...target,stage:stage?clone({...stage,text:sceneText}):null,record:clone(publicRecord),memories:choiceHistory(story,record),encounterUid,pendingEncounter,returning,options:clone(own),canReport:own.some(row=>row.id.startsWith('mythic:report:')),canConverse:!returning&&Boolean(localSpeaker(world,story,record,target)),sceneText};
 });
 return {quests,offers:available};
}
function reencounterText(story){
 return story.encounter.returnText||`你回到${nodeNames.get(story.encounterNode)}，再次遇见了上次的${story.title.split('：')[0]}。`;
}
function apply(world,action,payload={},context={}){
 world=clone(world);
 const id=typeof action==='string'?action:action?.id;
 const option=options(world,context).find(row=>row.id===id);
 if(option && (payload.questId!==option.payload.questId || payload.revision!==option.payload.revision || (option.payload.choiceId && payload.choiceId!==option.payload.choiceId)))throw Error('委托选项已更新，请重新选择。');
 if(!option)throw Error('当前地点或进度不能执行这个幻兽委托行动。');
 if(!option.enabled)throw Error(option.reason);
 const story=byId(option.questId), records=world.剧情.幻兽委托;
 const type=id.split(':')[1]; let rec=records[story.id], message='';
 if(type==='accept') {rec=records[story.id]={status:'active',stage:0,choices:[],revision:0,acceptedTurn:context.storyTurn||0};message=story.opening;}
 else if(type==='choice') {const stage=story.stages[rec.stage],choice=stage.choices.find(row=>row.id===option.choiceId); rec.choices.push({stageId:stage.id,choiceId:choice.id,text:choice.text,reply:choice.reply});rec.stage++;if(story.followupOf && rec.stage>=story.stages.length){const prior=records[story.followupOf];if(followupReady(story,prior)){rec.result=prior.result;rec.sourceUid=prior.sourceUid||prior.encounterMon?.uid||null;if(prior.caughtUid)rec.caughtUid=prior.caughtUid;if(prior.battleId)rec.battleId=prior.battleId;}}if(encounterDefinition(story) && rec.stage>=story.stages.length){const past=previousExisting(world,story);if(past)Object.assign(rec,past); }message=[choice.text,choice.reply].filter(Boolean).join('\n');}
 else if(type==='encounter') {
  if(encounterDefinition(story))return {world,existingAction:option.existingAction,message:story.encounter.text};
  if(!rec.encounterMon){
   if(typeof context.makeMon!=='function')throw Error('缺少遭遇创建函数。');
   rec.encounterMon=clone(context.makeMon(story.speciesId,story.level,uid(story),{wild:true}));
  }
  const mon=clone(rec.encounterMon);
  world.遭遇={类型:'wild',训练家:'野生宝可梦',storyEventId:`mythic:${story.id}`,来源地图:story.encounterNode,队伍:[mon]};
  message=canReturn(story,rec)?reencounterText(story):story.encounter.text;
  world.战斗={轮次:context.storyTurn||0,状态:'pending',结果:'',摘要:message,操作序号:0};
  rec.encountered=true;
 }
 else if(type==='observe') {if(encounterDefinition(story))rec.sourceUid ||= world.遭遇?.队伍?.[0]?.uid;rec.observed=true;message=story.encounter.observeText;}
 else if(type==='leave') {
  if(encounterDefinition(story))rec.sourceUid ||= world.遭遇?.队伍?.[0]?.uid;
  world.遭遇=null;world.战斗={...world.战斗,状态:'finished',结果:'escaped',摘要:story.encounter.leaveText};
  if(rec.status==='completed')rec.encountered=false;
  else rec.result=rec.observed?'observed':'fled';
  message=story.encounter.leaveText;
 }
 else if(type==='report') {rec.status='completed';message=reportText(story,rec);}
 else if(type==='revisit') message=reportText(story,rec);
 if(story.autoComplete&&rec.result&&rec.result!=='lost')rec.status='completed';
 if(type!=='revisit')rec.revision=(rec.revision||0)+1;
 awardMemory(world,story,rec);ensure(world);return {world,message,questId:story.id,record:clone(rec)};
}
function bindEncounter(world,questId,encounter){
 ensure(world);
 const story=byId(questId),rec=world.剧情.幻兽委托[questId];
 const sourceUid=encounter?.队伍?.[0]?.uid;
 if(!story || !rec || rec.status==='completed' || rec.result || (rec.stage||0)<story.stages.length || !encounterMatches(story,encounter) || typeof sourceUid!=='string' || !sourceUid)return false;
 rec.sourceUid=sourceUid;rec.revision=(rec.revision||0)+1;awardMemory(world,story,rec);ensure(world);return true;
}
function awardMemory(world,story,rec){
 if(rec?.status!=='completed'||!rec.result||rec.result==='lost')return;
 const reward=require('./cosmetics.cjs').definitions().find(row=>row.unlock?.kind==='mythic'&&row.unlock.id===story.id);
 if(reward){world.外观||={};world.外观.已拥有||=[];if(!world.外观.已拥有.includes(reward.id))world.外观.已拥有.push(reward.id);}
 rec.memoryReceipt||={eventId:story.id,result:rec.result,sourceUid:rec.sourceUid||rec.encounterMon?.uid||null};
}
function onBattleEnd(world,{battleId,sourceUid,result,fieldEvent,fixedEncounter,caughtUid}={}){
 ensure(world);
 const story=stories().find(row=>{const spec=encounterDefinition(row);return spec ? Boolean(sourceUid) && (spec.id==='legendary' ? fixedEncounter===spec.payload.key : fieldEvent===spec.payload.encounterId) : sourceUid===uid(row);});
 if(!story)return false;
 const rec=world.剧情.幻兽委托[story.id],returning=canReturn(story,rec);
 if(!rec||!returning&&(rec.status==='completed'||rec.result))return false;
 if((rec.stage||0)<story.stages.length)return false;
 if(!encounterDefinition(story)&&!rec.encountered)return false;
 if(encounterDefinition(story)){if(rec.sourceUid && rec.sourceUid!==sourceUid)return false;rec.sourceUid ||= sourceUid;}
 const outcome=({caught:'caught',win:'defeated',escaped:'fled',fled:'fled',run:'fled'})[result];
 if(returning){
  if(result!=='lose'&&!outcome)return false;
  if(outcome==='caught'&&caughtUid!==sourceUid)return false;
  rec.encountered=false;
  if(outcome==='caught'||outcome==='defeated'){
   rec.firstResult=rec.result;
   rec.result=outcome;
   rec.battleId=battleId;
   if(outcome==='caught')rec.caughtUid=caughtUid;
  }
  rec.revision++;
  awardMemory(world,story,rec);ensure(world);
  return true;
 }
 if(result==='lose'){
  rec.lastResult='lost';rec.encountered=false;
  rec.battleId=battleId||null;rec.revision=(rec.revision||0)+1;ensure(world);return true;
 }
 if(!outcome)return false;
 rec.result=outcome;if(story.autoComplete)rec.status='completed';rec.battleId=battleId||null;if(outcome==='caught' && caughtUid)rec.caughtUid=caughtUid;rec.revision=(rec.revision||0)+1;awardMemory(world,story,rec);ensure(world);return true;
}
function narrative(world,input=''){
 const relevance=story=>(String(input).includes(story.title.split('：')[0])?8:0)+(at(world,destination(story,world.剧情.幻兽委托[story.id],world).node)?4:0)+(world.剧情.幻兽委托[story.id].status==='completed'?0:2);
 return stories().filter(story=>world.剧情?.幻兽委托?.[story.id]).sort((a,b)=>relevance(b)-relevance(a)).slice(0,3).map(story=>{
  const rec=world.剧情.幻兽委托[story.id],target=destination(story,rec,world);
  let topic;
  if(at(world,target.node)){
   if(target.stage)topic=stageText(target.stage,rec);
   else if(rec.status==='completed')topic=reportText(story,rec);
   else if(rec.result&&idle(world))topic=pendingReportText(story,rec,world,target);
  }
  return {标题:story.title,委托人:story.contact.npcName,状态:rec.status,当前目标:target.objective,当前话题:topic,已选方案:rec.choices.slice(-2).map(choice=>({选择:choice.text,对方回应:choice.reply})),真实遭遇结果:rec.result||'尚无结算',...(rec.firstResult?{最初报告结果:rec.firstResult}:{}),同个体UID:rec.sourceUid||rec.encounterMon?.uid||null,收服UID:rec.caughtUid||null};
 });
}
function menu(world,storyTurn){
 const offers=options(world,{storyTurn,menuOnly:true});
 return {offers,quests:offers.map(({questId})=>{
   const story=byId(questId);
   return {id:story.id,title:story.title,npcName:story.contact.npcName};
 })};
}
module.exports={ensure,taskRows,options,view,menu,apply,bindEncounter,onBattleEnd,narrative,dialogue,encounterContext};
