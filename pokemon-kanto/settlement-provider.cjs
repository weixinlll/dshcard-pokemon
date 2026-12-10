'use strict';
const companion=require('./partner-dialogue.cjs');

const {createHash}=require('node:crypto');
const mvu=require('./mvu.cjs');
const runtime=require('./story-runtime.cjs');
const starterConfig=require('./starter-config.cjs');
const classicServices=require('./classic-services.cjs');

const RECEIPT_KEY='本地结算回执';
const RECEIPT_VERSION=1;
const FORBIDDEN_KEYS=new Set(['__proto__','prototype','constructor']);

function clone(value){return structuredClone(value);}
function object(value){return value!==null&&typeof value==='object'&&!Array.isArray(value);}
function abortIfNeeded(signal){
 if(signal?.aborted){const error=new Error('Settlement was aborted.');error.name='AbortError';throw error;}
}
function hash(value){return createHash('sha256').update(String(value??''),'utf8').digest('hex');}
function pointerPart(value){return String(value).replace(/~/g,'~0').replace(/\//g,'~1');}
function assertSafeKey(key){if(FORBIDDEN_KEYS.has(String(key)))throw new Error(`Unsafe JSON object key: ${key}`);}
function assertSafeTree(value){
 if(Array.isArray(value)){for(const item of value)assertSafeTree(item);return;}
 if(!object(value))return;
 for(const [key,item] of Object.entries(value)){assertSafeKey(key);assertSafeTree(item);}
}

function withInitialWorld(baselineVariables,turn,projectTasks){
 // ensureMvuDefaults clones an existing variables tree itself. Avoid cloning
 // that tree once more before handing it over, especially for large saves.
 if(object(baselineVariables?.stat_data?.宝可梦))return mvu.ensureMvuDefaults(baselineVariables,{projectTasks});
 const baseline=object(baselineVariables)?clone(baselineVariables):{};
 if(!object(baseline.stat_data))baseline.stat_data={};

 const fresh=mvu.createInitialMvu();
 const world=fresh.stat_data.宝可梦;
 if(Number.isInteger(turn)&&turn>1){world.地图.轮次=turn;world.战斗.轮次=turn;}
 baseline.stat_data={...baseline.stat_data,...fresh.stat_data};
 return baseline;
}

function restoreOpeningEncounter(variables,turn){
 const world=variables.stat_data.宝可梦;
 if(world.地图?.节点!=='pallet'||world.剧情?.初始御三家已选||world.战斗?.状态==='active'||require('./free-opening.cjs').free(world))return variables;
 if(world.战斗?.状态==='finished'&&!world.遭遇){
  let next=mvu.ensureEncounter(variables,1);
  const nextWorld=next.stat_data.宝可梦;
  if(Number.isInteger(turn)&&turn>1&&nextWorld.遭遇?.类型==='trainer'&&nextWorld.遭遇.训练家==='小茂'){
   nextWorld.地图.轮次=turn;nextWorld.战斗.轮次=turn;
  }
  return next;
 }
 return variables;
}

function applyStarterInput(variables,input,turn){
 const world=variables.stat_data.宝可梦;
 if(world.战斗?.状态==='active')return variables;
 const choice=starterConfig.parseChoice(input);
 if(!choice)return variables;
 if(!world.剧情?.初始御三家已选&&world.地图?.节点==='pallet'&&world.战斗?.状态==='pending'){
  return mvu.chooseStarter(variables,choice.id,choice.options);
 }
 if(world.剧情?.初始御三家已选&&!world.剧情?.初始伙伴设定&&world.战斗?.状态!=='active'&&choice.id===world.剧情?.初始御三家编号){
  return mvu.restoreStarterOptions(variables,choice.options,turn);
 }
 return variables;
}

function makeReceipt(input,storyText,turn,textVersion,hostVersioned){
 const receipt={版本:RECEIPT_VERSION,故事轮次:Number.isInteger(turn)?turn:null,正文版本:textVersion??null,输入哈希:hash(input)};
 if(!hostVersioned)receipt.正文哈希=hash(storyText);
 return receipt;
}
function sameJson(left,right){
 if(Object.is(left,right))return true;
 if(Array.isArray(left)||Array.isArray(right))return Array.isArray(left)&&Array.isArray(right)&&left.length===right.length&&left.every((item,index)=>sameJson(item,right[index]));
 if(object(left)||object(right)){
  if(!object(left)||!object(right))return false;
  const leftKeys=Object.keys(left),rightKeys=Object.keys(right);
  return leftKeys.length===rightKeys.length&&leftKeys.every(key=>Object.hasOwn(right,key)&&sameJson(left[key],right[key]));
 }
 return false;
}
function sameReceipt(previous,next,hostVersioned){
 return object(previous)&&previous.版本===RECEIPT_VERSION&&previous.故事轮次===next.故事轮次&&
  previous.正文版本===next.正文版本&&previous.输入哈希===next.输入哈希&&(hostVersioned||previous.正文哈希===next.正文哈希);
}

function hasSettledText(world,turn,textVersion){
 const receipt=world?.剧情?.[RECEIPT_KEY];
 return receipt?.版本===RECEIPT_VERSION&&receipt.故事轮次===turn&&receipt.正文版本===textVersion;
}

function diffJson(before,after,path,emit,allowAppend){
 // Compare object fields while walking them instead of recursively comparing
 // the entire subtree at every level.
 if(Object.is(before,after))return;
 const beforeObject=object(before),afterObject=object(after);
 if(beforeObject&&afterObject){
  // MVU infers required keys from earlier saves. Replace the changed record
  // as a unit when its shape changes (for example, a new battle has no reward
  // or opponent inventory yet). Scalar updates can still use small patches.
  const beforeKeys=Object.keys(before),afterKeys=Object.keys(after);
  if(beforeKeys.length!==afterKeys.length||afterKeys.some(key=>!Object.hasOwn(before,key))){
   emit({op:'replace',path,value:clone(after)},before,after);return;
  }
  for(const key of beforeKeys.sort()){
   assertSafeKey(key);
   diffJson(before[key],after[key],`${path}/${pointerPart(key)}`,emit,allowAppend);
  }
  return;
 }
 if(Array.isArray(before)&&Array.isArray(after)){
  if(sameJson(before,after))return;
  if(allowAppend&&after.length>before.length&&before.every((item,index)=>sameJson(item,after[index]))){
   for(let index=before.length;index<after.length;index++)emit({op:'add',path:`${path}/${index}`,value:clone(after[index])});
   return;
  }
 }
 if(path==='/')throw new Error('The JSON patch root cannot be replaced.');
 if(before===undefined)emit({op:'add',path,value:clone(after)},before,after);
 else if(after===undefined)emit({op:'remove',path},before,after);
 else emit({op:'replace',path,value:clone(after)},before,after);
}

// The host limits the number of leaf differences it displays while auditing a
// submitted batch. A large array or newly populated bag can consume that limit
// before another valid operation is seen. In that rare case, submit the same
// atomic Pokémon-root value as one operation; never change unrelated roots.
function exceedsLeafBudget(changes,budget=160){
 let remaining=budget;
 const visit=(left,right)=>{
  if(remaining<=0||Object.is(left,right))return;
  const leftObject=left!==null&&typeof left==='object',rightObject=right!==null&&typeof right==='object';
  if(leftObject&&rightObject&&Array.isArray(left)===Array.isArray(right)){
   for(const key of new Set([...Object.keys(left),...Object.keys(right)])){visit(left[key],right[key]);if(remaining<=0)break;}
  }else remaining--;
 };
 for(const [before,after] of changes){
  visit(before,after);
  if(remaining<=0)return true;
 }
 return false;
}

function jsonPatch(before,after,{hostAudit=true}={}){
 if(!object(before)||!object(after))throw new TypeError('Settlement variables must be JSON objects.');
 const beforeStat=object(before.stat_data)?before.stat_data:{};
 const afterStat=object(after.stat_data)?after.stat_data:{};
 const previousWorld=beforeStat.宝可梦;
 const nextWorld=afterStat.宝可梦;
 if(!object(nextWorld))throw new Error('Settlement did not produce a valid Pokémon root.');
 if(!object(previousWorld)){
  assertSafeTree(nextWorld);
  return [{op:'add',path:'/stat_data/宝可梦',value:clone(nextWorld)}];
 }
 const operations=[],changes=[];
 diffJson(previousWorld,nextWorld,'/stat_data/宝可梦',(operation,left,right)=>{
  operations.push(operation);
  if(hostAudit)changes.push([left,right]);
 },!hostAudit);
 // Operations cover disjoint changed paths. Count their leaves without
 // walking unchanged party, PC, or quest records a second time.
 if(hostAudit&&(operations.length>180||(operations.length>1&&exceedsLeafBudget(changes)))){
  assertSafeTree(nextWorld);
  return [{op:'replace',path:'/stat_data/宝可梦',value:clone(nextWorld)}];
 }
 for(const operation of operations)assertSafeTree(operation.value);
 return operations;
}

function settle({baselineVariables,input='',storyText='',turn=1,textVersion=0,signal,includeVariables=false,trustedTextVersion=false,projectTasks=true}={}){
 abortIfNeeded(signal);
 // Keep the supplied snapshot read-only. Both normalization paths create a
 // working copy before changing anything, so copying here duplicates a full
 // save (including the PC and story history) on every settlement and retry.
 const before=object(baselineVariables)?baselineVariables:{};
 const existingWorld=before.stat_data?.宝可梦;
 const hostVersioned=trustedTextVersion&&typeof textVersion==='string'&&textVersion.length>0;
 const incomingReceipt=makeReceipt(input,storyText,turn,textVersion,hostVersioned);
 if(object(existingWorld)&&sameReceipt(existingWorld.剧情?.[RECEIPT_KEY],incomingReceipt,hostVersioned)){
  // The official host already committed this input and text version. A retry
  // can return an empty patch without reading or rewriting the rest of the save.
  if(hostVersioned&&!includeVariables)return {handled:true,submission:{operations:[]}};
  // A retry cannot repeat the player's action. A version upgrade may still
  // add safe missing defaults (e.g. the daycare's turn counter) to an old save.
  const normalized=mvu.ensureMvuDefaults(before,{projectTasks});
  mvu.validateMvu(normalized);
  abortIfNeeded(signal);
  const stored=projectTasks?normalized:mvu.storageVariables(normalized);
  return {handled:true,submission:{operations:jsonPatch(before,stored)},...(includeVariables?{variables:stored}:{})};
 }
 let variables=withInitialWorld(before,turn,projectTasks);
 // The current provider already validates its committed world. Rebuild older
 // or unverified snapshots before gameplay reads their derived stats.
 if(!hostVersioned||existingWorld?.剧情?.[RECEIPT_KEY]?.版本!==RECEIPT_VERSION){
  variables=mvu.recalculateDerived(variables,{inPlace:true});
 }
 let world=variables.stat_data.宝可梦;

 const receipt=incomingReceipt;
 const previousReceipt=world.剧情?.[RECEIPT_KEY];
 // A regenerated assistant response may carry a new text version while the
 // already-committed player action is unchanged. Do not buy, travel, or award
 // twice when the host supplies the previously committed state as baseline.
 // When the host rolls back to the pre-turn snapshot, its receipt differs and
 // the action is applied normally.
 const actionAlreadyApplied=object(previousReceipt)&&previousReceipt.版本===RECEIPT_VERSION&&
  previousReceipt.故事轮次===receipt.故事轮次&&previousReceipt.输入哈希===receipt.输入哈希;

 if(!actionAlreadyApplied&&world.战斗?.状态!=='active'){
  variables=restoreOpeningEncounter(variables,turn);
  world=variables.stat_data.宝可梦;
  if(world.战斗?.状态!=='active'){
   variables=runtime.finishStoryAction(variables,input,turn,{inPlace:true,storyText});
   // A queued choice already selects the starter. Recover free-text/legacy
   // settings afterwards so the queued action never runs against its own result.
   if(!companion.wasDialogue(variables.stat_data.宝可梦,turn))variables=applyStarterInput(variables,input,turn);
   world=variables.stat_data.宝可梦;
   if(!companion.wasDialogue(world,turn)&&world.战斗?.状态==='finished')variables=runtime.reconcileNarrativeEncounter(variables,input,storyText,turn);
  }
 }
 if(!companion.wasDialogue(variables.stat_data.宝可梦,turn))variables=runtime.reconcileEncounterOffer(variables,input,storyText,turn,textVersion,undefined,{inPlace:true});
 world=variables.stat_data.宝可梦;
 classicServices.advanceDaycareTurn(world,{storyTurn:turn,ownedWorld:true});
 companion.remember(world,input,storyText,turn);
 if(!actionAlreadyApplied)require('./phone-encounters.cjs').remember(world,storyText,turn,{input});
 if(!companion.wasDialogue(world,turn))require('./conversation-memory.cjs').remember(world,{input,storyText,turn,focusActor:()=>{
  const conversation=require('./story-conversation.cjs').view(world,turn);
  return conversation?.kind==='encounter'?undefined:conversation?.actor;
 }});
 world.剧情[RECEIPT_KEY]=receipt;

 abortIfNeeded(signal);
 mvu.ensureMvuDefaults(variables,{inPlace:true,projectTasks});
 // Keep the slot an object so the host accepts the consumed intent.
 const settledStory=variables.stat_data.宝可梦.剧情;
 if(Object.hasOwn(existingWorld?.剧情||{},'待执行行动')&&!Object.hasOwn(settledStory,'待执行行动'))settledStory.待执行行动={};
 const stored=projectTasks?variables:mvu.storageVariables(variables);
 mvu.validateMvu(variables);
 return {handled:true,submission:{operations:jsonPatch(before,stored)},...(includeVariables?{variables:stored}:{})};
}

function calculate(options){return settle({...options,includeVariables:true}).variables;}
// DSH API v4 supplies currentVariables and accepts { operations } directly.
// Keep the older pure calculator contract private to legacy-host recovery.
function settleOfficial({currentVariables,...context}={}){
 if(!object(currentVariables))throw new TypeError('官方 MVU 未提供当前变量快照。');
 // API4 supplies the canonical pending-text key and rechecks it before commit.
 // Reuse that identity instead of hashing the whole story a second time.
 const result=settle({...context,baselineVariables:currentVariables,trustedTextVersion:true,projectTasks:false});
 const {operations}=result.submission;
 return operations.length?{operations}:{operations,unchanged:true};
}
module.exports={settle,calculate,settleOfficial,jsonPatch,hasSettledText};
