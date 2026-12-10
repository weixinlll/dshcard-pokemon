'use strict';
const mvu = require('./mvu.cjs');
const party = require('./party.cjs');
const {createHash}=require('node:crypto');
const scenes = require('./scenes.cjs');
const {catalog} = require('./engine.cjs');
const {trainerId:bossTrainerId}=require('./boss-profiles.cjs');
const {parseStoryIntent,nonAction,encounterTarget,trainerNameMention,actionClauses} = require('./story-intents.cjs');
const {shopFor} = require('./progression-rules.cjs');
const quests = require('./npc-quests.cjs');
const specials = require('./special-encounters.cjs');
const starterConfig = require('./starter-config.cjs');
const classicServices=require('./classic-services.cjs');
const wildEncounters=require('./wild-encounter-adapter.cjs');
const encounterTraits=require('./encounter-traits.cjs');
const {isLegendary}=require('./species-rules.cjs');
const storyConversation=require('./story-conversation.cjs');
const storyEvents=require('./kanto-story-events.cjs');
const mythicalIntentOptions=require('./mythical-quest-intents.cjs');
const inventoryActions=new Set(['inventory-use','inventory-hold','inventory-take']);
const items=new Map(require('./public/data/items.json').map(item=>[item.id,item]));
const locations = scenes.locationsView();
const byLocation = new Map(locations.map(node => [node.id,node]));
const names = new Map(catalog.species.map(mon=>[mon.id,mon.name]));
const speciesIdsByName=new Map(catalog.species.map(mon=>[mon.name,mon.id]));
const escapePattern=text=>text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const speciesPattern=[...speciesIdsByName.keys()].sort((a,b)=>b.length-a.length).map(escapePattern).join('|');
const openingSpeciesPattern=new RegExp('^('+speciesPattern+')','u');
const speciesToken=new RegExp(speciesPattern,'gu');
const rosterList=`(?:一只\\s*)?(?:${speciesPattern})(?:\\s*(?:[、，,]|和|与|以及)\\s*(?:一只\\s*)?(?:${speciesPattern}))*`;
const explicitRoster='(?:队伍|阵容)(?:里有|包括|由|共有|是|有|为|[:：])';
const selfRoster=new RegExp(`(?:^|[，。！？；])\\s*我(?:的)?${explicitRoster}\\s*(${rosterList})`,'u');
const currentBattleScene=text=>String(text||'').replace(/<(initvar|updatevariable)\b[^>]*>[\s\S]*?<\/\1>/giu,'')
  .split(/\n\s*(?:——+|—{2,}|\*{3,}|-{3,})\s*\n/u).at(-1).slice(-2200);
function storyBattleMode(text){
  const mode=String(text||'').match(/(?:双打|二对二|2\s*[vV对]\s*2|单打|一对一|1\s*[vV对]\s*1)/gu)?.at(-1);
  return mode&&(/^(?:双|二|2)/u.test(mode)?'doubles':'singles');
}

function planAction(world, action, payload={},storyTurn) {
  if(world.战斗?.状态==='active')throw Error('请先完成正在进行的战斗。');
  if(action==='free-opening'){
    const row=require('./free-opening.cjs').options(world).find(row=>row.payload.step===payload.step&&row.payload.speciesId===payload.speciesId);
    if(!row)throw Error('这段初遇已变化，请查看舞台当前选项。');
    return {action,payload:row.payload,playerText:row.label};
  }
  if(action==='partner-dialogue'){
    if(!world.剧情?.初始御三家已选||!world.队伍.some(mon=>mon.uid===payload.uid))throw Error('这位伙伴暂时没有同行。');
    return {action,payload:{uid:payload.uid},playerText:''};
  }
  if(action==='classic-link-return'){
    const service=require('./trade-evolution.cjs').view(world);
    const selected=service.actions.find(row=>row.payload.uid===payload.uid&&row.payload.revision===payload.revision);
    if(!selected?.enabled)throw Error(selected?.reason||'连线回送选项已更新，请重新选择伙伴。');
    return {action,payload:structuredClone(selected.payload),playerText:selected.label};
  }
  if(action.startsWith('mythic:')){
    const row=mythicalIntentOptions.availableOptions(world,storyTurn,action.startsWith('mythic:encounter:')).find(option=>option.id===action && option.enabled && option.payload.questId===payload.questId && option.payload.revision===payload.revision && (!option.payload.choiceId || option.payload.choiceId===payload.choiceId));
    if(!row)throw Error('委托选项已变化，请查看当前进度。');
    return {action,payload:structuredClone(row.payload),playerText:row.label};
  }
  if(action==='story-converse'){
    const keys=['eventId','chapterId','questId','fieldSceneId','mythicQuestId','serviceId','encounterUid'];
    const target=Object.fromEntries(keys.filter(key=>typeof payload[key]==='string').map(key=>[key,payload[key]]));
    if(payload.prologue===true)target.prologue=true;
    const savedTurns=[world.地图?.轮次,world.剧情?.剧场?.故事轮次,world.剧情?.对话互动?.focus?.lastTurn,world.剧情?.最近行动?.turn].filter(Number.isSafeInteger);
    const preview=storyConversation.begin(structuredClone(world),target,Number.isSafeInteger(storyTurn)?storyTurn:Math.max(0,...savedTurns));
    return {action,payload:target,playerText:preview.playerText};
  }
  if(action==='wild-interact'){
    const target=world.遭遇?.队伍?.[0];
    const mode=payload.mode||'observe';
    if(world.战斗?.状态!=='pending'||world.遭遇?.类型!=='wild'||!target||!['observe','approach','reassure'].includes(mode))throw Error('眼前没有可以观察的野生宝可梦。');
    return {action,payload:{mode},playerText:`我在和${target.昵称}保持距离的地方${{observe:'蹲下来，观察它的动作',approach:'慢慢靠近，等它自己决定要不要退开',reassure:'放轻声音，等它作出反应'}[mode]}。`};
  }
  if(action==='partner-entrance'||action==='partner-recall'){
    const uids=payload.uids||[payload.uid];
    if(!Array.isArray(uids)||!uids.length||uids.length>6||new Set(uids).size!==uids.length||
      !world.剧情?.初始御三家已选||world.战斗?.状态!=='finished')throw Error('请在当前遭遇结束后安排同行伙伴。');
    const mons=uids.map(uid=>world.队伍?.find(mon=>mon.uid===uid));
    if(mons.some(mon=>!mon))throw Error('这位伙伴已经不在队伍里。');
    return {action,payload:uids.length===1?{uid:uids[0]}:{uids},playerText:action==='partner-recall'?
      `回来吧，${mons.map(mon=>mon.昵称).join('、')}！`:`出来吧，${mons.map(mon=>mon.昵称).join('、')}！`};
  }
  if(action==='quest-inquire'){
    if(locations.find(node=>node.id===world.地图?.节点)?.kind!=='town'||world.战斗?.状态!=='finished'||world.剧情?.初始御三家已选!==true)throw Error('请在城镇中完成当前遭遇后，再询问当地委托。');
    return {action,payload:{},playerText:`我在${world.地图.地点}和当地居民聊起近况，问问有没有需要训练家和宝可梦一起帮忙的事情。`};
  }
  if(action==='visit-shop'){
    if(!shopFor(world).available)throw Error('这里没有城镇商店。');
    return {action,payload:{},playerText:`我走进${world.地图.地点}的商店，向店员询问这里出售的物品。`};
  }
  if(action==='buy'){
    const item=require('./public/data/items.json').find(entry=>entry.id===payload.item);
    const count=Math.max(1,Math.min(99,Number(payload.count)||1));
    if(!item||!shopFor(world).items.includes(item.id))throw Error(`这里没有出售${item?.name||'这件物品'}。`);
    return {action,payload:{item:item.id,count},playerText:`我在${world.地图.地点}购买${count}份${item.name}。`};
  }
  if(action==='trainer-battle'&&payload.trainerName)return {action,payload:{trainerName:String(payload.trainerName),...(payload.narrative===true?{narrative:true}:{})}};
  if(action==='wild'){
    const node=locations.find(item=>item.id===world.地图.节点);
    if(!node||!['route','cave','coast'].includes(node.kind)||world.战斗.状态!=='finished'&&!(payload.replacePending===true&&world.战斗.状态==='pending'&&world.遭遇?.类型==='wild'&&(world.战斗.操作序号||0)===0))throw Error('请在野外且当前遭遇结束后探索。');
    const id=Number(payload.speciesId)||undefined,scripted=payload.scripted===true;
    const method=payload.method||'auto';
    if(scripted&&(!id||isLegendary(id)))throw Error('剧情指定遭遇仅支持本包普通野生宝可梦。');
    if(id&&!scripted&&!wildEncounters.habitat(world,node.id,method)?.species.includes(id))throw Error('这种宝可梦当前不能从本版本的这片野外触发。');
    return {action,payload:{...(id?{speciesId:id}:{}),...(scripted?{scripted:true}:{}),method,start:true,...(payload.replacePending===true?{replacePending:true}:{}),...encounterTraits.validate(payload)},playerText:`我在${node.name}探索${method==='water'?'附近的水面':id?'，遇见一只'+(payload.shiny===true?'闪光':payload.shiny===false?'普通':'')+(payload.ivs&&Object.values(payload.ivs).length===6&&Object.values(payload.ivs).every(n=>n===31)?'6V':'')+names.get(id):'附近的草丛或洞穴'}，准备与野生宝可梦对战。`};
  }
  if(action==='travel'){
    const node=locations.find(item=>item.id===payload.node);
    if(!node)throw Error('地图上没有这个目的地。');
    const solo=require('./free-opening.cjs').empty(world);
    if(!solo&&world.战斗?.状态!=='finished'&&require('./scene-context.cjs').openingDuel(world)!=='offered')throw Error('请先完成本轮战斗，再移动地图。');
    return {action,payload:{node:node.id},playerText:`我${solo?'独自':'和伙伴'}从${world.地图.地点}出发，沿着道路前往${node.name}。`};
  }
  const option=scenes.applyTheaterChoice(world,action,{...payload,storyTurn:storyTurn??payload.storyTurn}),args=option.payload||{};
  if(action==='starter'&&payload.starterOptions)args.starterOptions=starterConfig.validateOptions(payload.starterOptions);
  const node=locations.find(item=>item.id===args.node);
  const partner=world.队伍?.find(mon=>mon.uid===args.uid)?.昵称||'伙伴';
  const quest=quests.definitions(world).find(item=>item.id===args.questId);
  const special=specials.definitions().find(item=>item.id===args.encounterId);
  const texts={starter:`我选择${names.get(args.id)}作为最初的伙伴，接过大木博士递来的精灵球。`,
    camp:`我和伙伴在${world.地图.地点}找个地方歇脚，放下背包，看看大家的状态。`,
    bond:`我放慢脚步，和${partner}聊聊，耐心等它用自己的方式回应。`,
    care:`我仔细照料${partner}，检查它是否疲惫或不舒服，留出让它安心的时间。`,
    train:`我和${partner}练习配合，从熟悉的手势和节奏开始，不急着挑战更强的对手。`,
    'quest-accept':`我向${quest?.npcName||'委托人'}接取委托：${quest?.title||'当地的委托'}，仔细确认需要完成的事情和约定的报酬。`,
    'quest-turn-in':`我回到${quest?.npcName||'委托人'}面前，交付委托：${quest?.title||'当地的委托'}，请对方核对我完成的事情。`,
    travel:`我和伙伴从${world.地图.地点}出发，沿着道路前往${node?.name||'相邻地点'}。`,
    heal:world.地图.节点==='pallet'?'我把伙伴带回研究所，请大木博士帮大家恢复体力。':`我带伙伴走进${world.地图.地点}的宝可梦中心，请乔伊小姐帮大家恢复体力。`,
    talk:`我在${world.地图.地点}停下脚步，和附近的居民聊聊这里的生活与旅途。`,
    explore:`我和伙伴在${world.地图.地点}继续探索，留意草丛、脚步声和野生宝可梦的动静。`,
    legendary:`我和伙伴在${world.地图.地点}循着线索调查${names.get(args.id)}的踪迹，谨慎靠近并准备应战。`,
    'special-battle':`我在${world.地图.地点}走近${special?.trainer||'眼前的训练家'}，回应这场挑战：${special?.title||'特别对战'}。在正式交手前，我先确认伙伴的状态。`,
    'trainer-battle':`我和${world.地图.地点}的${args.trainerName||'训练家'}打招呼，提出进行一场友谊对战。`,
    'challenge-gym':`我走进${world.地图.地点}的道馆，向${catalog.gyms[args.gym]?.name||'馆主'}正式提出徽章挑战。`,
    'start-battle':`我握住伙伴的精灵球，向${world.遭遇?.训练家||'眼前的对手'}应战。`,
    'avoid-encounter':`我放轻脚步，和伙伴离开草丛，暂时不惊动这只野生宝可梦。`};
  return {action,payload:args,playerText:texts[action]||option.label};
}

function applyAction(variables, action, payload={}, turn=1) {
  if(action==='workshop'){
    const next=mvu.ensureMvuDefaults(variables);
    require('./workshop-actions.cjs').apply(rootWorld(next),payload.kind,payload.input,{turn,source:'story'});
    mvu.validateMvu(next);
    return next;
  }
  if(action==='free-opening'){
    const next=mvu.ensureMvuDefaults(variables);
    require('./free-opening.cjs').apply(rootWorld(next),payload,turn,mvu);
    mvu.validateMvu(next);
    return next;
  }
  if(action==='quest-scene-act'&&require('./quest-scenes.cjs').replayAutoPartner(rootWorld(variables),payload,turn))return variables;
  if(inventoryActions.has(action)){
    if(rootWorld(variables).战斗?.状态==='active')throw Error('战斗中不能使用背包或改变携带道具。');
    if(action==='inventory-use')return mvu.useItem(variables,payload.itemId,payload.uid);
    return party.manageParty(variables,action==='inventory-hold'?'holdItem':'takeHeldItem',payload);
  }
  if(action==='party-lead'||action==='party-evolve'){
    if(rootWorld(variables).战斗?.状态!=='finished')throw Error('请先处理眼前的遭遇。');
    const next=party.manageParty(variables,action==='party-lead'?'setLead':'evolvePokemon',payload);
    const world=rootWorld(next),mon=world.队伍.find(mon=>mon.uid===payload.uid);
    world.剧情.剧场={...(world.剧情.剧场||{}),地点:world.地图.节点,故事轮次:turn,最近动作:action,角色:'',登场伙伴:mon.uid,
      对白:action==='party-lead'?mon.昵称+'走到了队伍前面，回头确认你是否跟上。':mon.昵称+'在光芒里舒展身体，完成了这次进化。'};
    return next;
  }
  if(action==='accept-story-offer'){
    const offer=rootWorld(variables).剧情?.遭遇邀约;
    return acceptEncounterOffer(variables,payload.offerId,offer?.故事轮次,offer?.正文版本);
  }
  if(action==='narrative-trainer'){
    if(typeof payload.trainerName!=='string'||!payload.trainerName||payload.trainerName.length>20)throw Error('剧情没有提供可验证的训练家。');
    const ids=payload.speciesIds|| (payload.speciesId?[payload.speciesId]:[]);
    if(!Array.isArray(ids)||ids.length>6||ids.some(id=>!names.has(id)))throw Error('剧情中的宝可梦无法识别。');
    const next=applyAction(variables,'trainer-battle',{trainerName:payload.trainerName,narrative:true},turn),world=rootWorld(next);
    applyNarrativeRoster(world,ids,payload,turn);
    if(payload.eventKey)world.剧情.叙事对战回执=[...new Set([...(world.剧情.叙事对战回执||[]),payload.eventKey])].slice(-50);
    return next;
  }
  // Battle-marker recovery can return a user-authored ordered sequence (for
  // example, travel to a named habitat and then encounter a specific species).
  // Apply it to a private snapshot so an invalid later step never leaks a
  // partial map move or other state change to the caller.
  if(action==='sequence'){
    const steps=payload?.actions;
    if(!Array.isArray(steps)||!steps.length)throw Error('剧情行动序列为空或格式无效。');
    let next=structuredClone(variables);
    for(const step of steps){
      if(!step||typeof step.action!=='string')throw Error('剧情行动序列包含无效步骤。');
      next=applyAction(next,step.action,step.payload||{},turn);
    }
    mvu.validateMvu(next);return next;
  }
  // A recovered named encounter may carry the habitat location described by
  // the story. Move through the legal route first, then create the encounter
  // there; do not silently substitute a random encounter from the old node.
  if(action==='wild'&&payload?.node){
    let arrived=variables;
    if(rootWorld(variables).地图.节点!==payload.node)arrived=travelByLegalRoute(variables,payload.node);
    const {node:_node,...encounterPayload}=payload;
    return applyAction(arrived,'wild',encounterPayload,turn);
  }
  if(action==='wild'){
    const id=Number(payload.speciesId??payload.id),world=rootWorld(variables),node=locations.find(item=>item.id===world.地图.节点);
    if(id>151&&!isLegendary(id)&&!wildEncounters.habitat(world,node?.id,payload.method||'auto')?.species.includes(id))
      throw Error('这种宝可梦不在当前版本与探索方式的当地遭遇池中。');
  }
  const plan=planAction(variables.stat_data.宝可梦,action,payload,turn);
  // Delegated scene and travel mutations already return a working snapshot.
  const writesHere=['visit-shop','quest-inquire','partner-entrance','partner-recall','start-battle'].includes(action);
  let next=writesHere?structuredClone(variables):variables,world=next.stat_data.宝可梦;
  if(action==='visit-shop')world.剧情.剧场={...(world.剧情.剧场||{}),地点:world.地图.节点,轮次:world.地图.轮次,最近动作:action,角色:'gentleman',对白:'店员：欢迎光临，看看本店的货架吧。'};
  else if(action==='quest-inquire')world.剧情.剧场={...(world.剧情.剧场||{}),地点:world.地图.节点,轮次:world.地图.轮次,最近动作:action,对白:'你和当地人聊起了旅途，留意有哪些力所能及的事情。'};
  else if(action==='partner-entrance'||action==='partner-recall'){
    const ids=plan.payload.uids||[plan.payload.uid],mons=world.队伍.filter(mon=>ids.includes(mon.uid));
    const previous=world.剧情.同行舞台?.地点===world.地图.节点?world.剧情.同行舞台.伙伴||[]:[];
    const active=action==='partner-entrance'?[...new Set([...previous,...ids])]:previous.filter(uid=>!ids.includes(uid));
    world.剧情.同行舞台={地点:world.地图.节点,故事轮次:turn,伙伴:active.filter(uid=>world.队伍.some(mon=>mon.uid===uid))};
    world.剧情.剧场={...(world.剧情.剧场||{}),地点:world.地图.节点,轮次:world.地图.轮次,故事轮次:turn,最近动作:action,
      登场伙伴:action==='partner-entrance'?ids[0]:'',登场伙伴们:ids,角色:'',sceneTag:'',musicEvent:'',
      对白:action==='partner-entrance'?`${mons.map(mon=>(mon.闪光?'闪光':'')+mon.昵称).join('、')}从精灵球的光里现身，来到你身边。`:
        `${mons.map(mon=>mon.昵称).join('、')}回应了你的呼唤，化作一道光回到球里。`};
  }
  else if(action==='travel')next=travelByLegalRoute(next,plan.payload.node,turn);
  else if(action==='buy')next=mvu.theaterAction(next,'buy',plan.payload);
  else if(action==='trainer-battle'){
    next=mvu.theaterAction(next,action,{...plan.payload,storyTurn:turn});
    const world=rootWorld(next),name=String(plan.payload.trainerName||'').trim();
    if(name&&world.遭遇?.类型==='trainer'){world.遭遇.训练家=name;world.战斗.摘要=`${name}向你发起了友谊挑战。`;}
  }
  else if(action!=='start-battle')next=mvu.theaterAction(next,action,{...plan.payload,storyTurn:turn});
  world=next.stat_data.宝可梦;
  if(['wild','explore','legendary','trainer-battle','challenge-gym','special-battle','start-battle'].includes(action)&&world.战斗.状态==='pending')world.战斗.剧情入场=true;
  mvu.validateMvu(next);return next;
}

function shortestCandidate(origin,destination){
  const queue=[{node:origin,path:[]}],visited=new Set([origin]);
  for(let index=0;index<queue.length;index++){
    const {node,path}=queue[index];
    if(node===destination)return path;
    for(const link of byLocation.get(node)?.links||[]){
      if(visited.has(link))continue;
      visited.add(link);
      queue.push({node:link,path:[...path,link]});
    }
  }
  return null;
}

function travelByLegalRoute(variables,destinationId,storyTurn){
  const origin=variables.stat_data.宝可梦.地图.节点;
  if(origin===destinationId)throw Error('你已经在这个地点。');
  const candidate=shortestCandidate(origin,destinationId);
  if(candidate){
    try{return candidate.reduce((snapshot,node)=>mvu.travel(snapshot,node,{storyTurn}),variables);}
    catch{/* The state-aware search retains alternate routes and the original gate feedback. */}
  }
  const queue=[variables],seen=new Set([origin]);
  let firstGateReason='',destinationGateReason='';
  while(queue.length){
    const current=queue.shift(),world=current.stat_data.宝可梦,node=byLocation.get(world.地图.节点);
    if(!node)continue;
    for(const nextId of node.links||[]){
      // A successfully visited node already has its shortest path queued.
      // Skip the expensive world clone/validation for back-edges.
      if(seen.has(nextId))continue;
      let moved;
      try{moved=mvu.travel(current,nextId,{storyTurn});}catch(error){const reason=String(error.message||'这条道路目前无法通行。');if(!firstGateReason)firstGateReason=reason;if(nextId===destinationId&&!destinationGateReason)destinationGateReason=reason;continue;}
      if(nextId===destinationId)return moved;
      seen.add(nextId);queue.push(moved);
    }
  }
  throw Error(destinationGateReason||firstGateReason||`从${variables.stat_data.宝可梦.地图.地点}没有已开放的合法路线可前往${locations.find(item=>item.id===destinationId)?.name||'目的地'}。`);
}

function rootWorld(variables){return variables.stat_data.宝可梦;}
function inventoryPerformance(before,after,plan){
  const previous=before.队伍.find(mon=>mon.uid===plan.payload.uid);
  const mon=after.队伍.find(mon=>mon.uid===plan.payload.uid);
  if(!previous||!mon)return null;
  const id=plan.payload.itemId||previous.携带道具,item=items.get(id);
  const name=item?.name||'携带道具',recovered=mon.当前HP-previous.当前HP;
  let text;
  if(plan.action==='inventory-hold'){
    text=previous.携带道具===id?mon.昵称+'已经带着'+name+'。':mon.昵称+'带上了'+name+'。';
    if(previous.携带道具&&previous.携带道具!==id)text+='原先的'+(items.get(previous.携带道具)?.name||'携带道具')+'已放回背包。';
  }else if(plan.action==='inventory-take'){
    text='你从'+mon.昵称+'身上取下'+name+(previous.持有邮件?'，收进了邮件夹。':'，放回了背包。');
  }else{
    const changes=[];
    if(recovered>0)changes.push('HP '+previous.当前HP+' → '+mon.当前HP);
    if(previous.状态&&!mon.状态)changes.push('异常状态已解除');
    if(mon.等级>previous.等级)changes.push('升到 Lv.'+mon.等级);
    const previousPP=previous.招式.reduce((sum,move)=>sum+move.PP,0),currentPP=mon.招式.reduce((sum,move)=>sum+move.PP,0);
    if(currentPP>previousPP)changes.push('招式总 PP '+previousPP+' → '+currentPP);
    text=mon.昵称+'使用了'+name+(changes.length?'。'+changes.join('，')+'。':'。');
  }
  return {kind:plan.action,icon:item?.image||'',itemName:name,text,pokemon:{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true}};
}
function finishStoryAction(variables,input,turn,{inPlace=false,storyText}={}) {
  // Settlement already owns a working copy. Individual actions still return
  // new snapshots, so a later failed clause can discard the whole sequence.
  const base=inPlace?variables:structuredClone(variables),initial=rootWorld(base),pending=initial.剧情?.待执行行动;
  const hadIntent=Object.hasOwn(initial.剧情,'待执行行动');
  if(hadIntent)initial.剧情.待执行行动={};
  const text=String(input||'').slice(0,1200);
  if(initial.剧情?.最近行动?.turn===turn&&initial.剧情.最近行动.text===text)return base;
  if(pending?.action==='partner-dialogue'&&turn>pending.createdTurn&&pending.node===initial.地图.节点&&pending.playerText===String(input||'').trim()){
    const mon=initial.队伍.find(m=>m.uid===pending.payload.uid);
    if(mon){
      initial.剧情.最近行动={action:'partner-dialogue',turn,text,id:pending.id,uid:mon.uid};
      initial.剧情.行动提示='';
    }
    return base;
  }
  let next=base,last=null,partnerUid;
  const itemPerformances=[];
  const failedAction=message=>{
    const failed=inPlace?variables:structuredClone(variables),story=rootWorld(failed).剧情;
    if(hadIntent)story.待执行行动={};
    story.行动提示=String(message||'当前剧情无法执行这次行动。');story.行动提示轮次=turn;
    return failed;
  };
  const execute=(candidate,clause)=>{
    if(!candidate)return;
    if(!candidate.action)throw Error(candidate.reason);
    const plans=candidate.action==='sequence'?candidate.payload.actions:[candidate];
    for(let plan of plans){
      if(plan.action==='wild')plan={...plan,payload:{...plan.payload,...encounterTraits.parse(clause)}};
      if(plan.action==='starter'){
        const chosen=starterConfig.parseChoice(clause);
        if(chosen?.id===plan.payload.id)plan={...plan,payload:{...plan.payload,starterOptions:chosen.options}};
      }
      const before=rootWorld(next);
      next=applyAction(next,plan.action,plan.payload,turn);
      if(inventoryActions.has(plan.action)){
        const cue=inventoryPerformance(before,rootWorld(next),plan);
        if(cue)itemPerformances.push(cue);
      }
      last=plan;
      if(plan.payload?.uid)partnerUid=plan.payload.uid;
    }
  };
  const quotedInput=typeof input==='string'&&/["“”‘’「」『』《》]/u.test(input);
  const quotedMythic=quotedInput&&mythicalIntentOptions.interpret(input,initial).intent;
  const directConversation=typeof input==='string'&&(quotedInput||storyConversation.vocative(input))&&storyConversation.detect(initial,input);
  try{
    const openingProfile=require('./opening-profile.cjs');
    const opening=openingProfile.parse(initial,input);
    if(opening?.error)throw Error(opening.error);
    if(opening){
      next=openingProfile.apply(structuredClone(base),opening,turn,require('./mvu.cjs'));
      rootWorld(next).剧情.最近行动={action:'custom-opening',turn,text};
      return next;
    }
    const workshop=require('./workshop-actions.cjs');
    const study=workshop.intent(initial,input)||workshop.proseIntent(initial,input,storyText);
    if(study?.error)throw Error(study.error);
    const isNonAction=nonAction(input)&&!require('./scene-context.cjs').openingDuelIntent(initial,input);
    const deferredEvent=isNonAction&&typeof input==='string'&&storyEvents.deferredChoice(initial,input,turn);
    const authoredResume=!isNonAction&&typeof input==='string'&&input.includes('继续')&&storyEvents.authoredIntent(initial,input,turn);
    const encounter=starterConfig.encounterChoice(input);
    const starter=initial.地图.节点==='pallet'&&!initial.剧情.初始御三家已选&&(encounter||starterConfig.parseChoice(input));
    if(study)execute({action:'workshop',payload:study},input);
    else if(starter){
      execute({action:'starter',payload:{id:starter.id,starterOptions:starter.options}},input);
    }else if(encounter)return base;
    else if(pending&&String(pending.playerText).trim()===String(input||'').trim()&&pending.node===initial.地图.节点&&turn>pending.createdTurn)execute(pending,input);
    else if(deferredEvent)execute({action:'kanto-story-event',payload:deferredEvent},input);
    else if(authoredResume?.payload?.choiceId==='resume')execute(authoredResume,input);
    else if(typeof input==='string'&&(!isNonAction||directConversation||quotedMythic)){
      // Later clauses resolve against the preceding results on this private
      // snapshot. Nothing commits until every recognized step has succeeded.
      const clauses=directConversation||quotedMythic?[input]:actionClauses(input,initial);
      let scenePrefix='';
      for(const clause of clauses){
        const world=rootWorld(next),options={locations,catalog,partnerUid,storyTurn:turn};
        const opening=require('./free-opening.cjs').interpret(world,clause);
        let candidate=opening?{action:opening.id,payload:opening.payload}:parseStoryIntent(clause,world,options);
        // A companion-only clause can qualify the next scene action. Resolve
        // it before committing that action, without pulling names backwards
        // from later independent actions such as using medicine.
        if(scenePrefix&&['quest-scene-act','kanto-story-event'].includes(candidate?.action)){
          const contextual=scenePrefix+'，'+clause;
          candidate=require('./early-journey.cjs').interpret(world,contextual,options)||require('./quest-scenes.cjs').interpret(world,contextual,options)||candidate;
        }
        execute(candidate,clause);
        scenePrefix=candidate?.action?'':[scenePrefix,clause].filter(Boolean).join('，');
      }
    }
    if(!last){
      if(typeof input==='string'&&input.trim()){
        if(storyConversation.endedByPlayer(input))storyConversation.clear(initial);
        else storyConversation.advance(initial,turn,input);
      }
      classicServices.advanceDaycareTurn(initial,{storyTurn:turn,ownedWorld:true});
      return base;
    }
    const world=rootWorld(next);
    if(last.action==='trainer-battle'&&last.payload.trainerName&&storyText){
      const trainer=world.遭遇?.训练家;
      const mode=storyBattleMode(input);
      const requested=trainer&&narrativeTrainerPlan(trainer,currentBattleScene(storyText),'',mode);
      if(requested&&(requested.payload.speciesIds?.length||mode)){
        applyNarrativeRoster(world,requested.payload.speciesIds||[],requested.payload,turn);
        mvu.validateMvu(next);
      }
    }
    // Existing host schemas can require the id introduced by a queued action.
    // Clear its value for direct input instead of deleting the required key.
    const previousAction=world.剧情.最近行动;
    world.剧情.最近行动={action:last.action,turn,text,...(Object.hasOwn(previousAction||{},'uid')?{uid:''}:{}),...(pending?.id?{id:pending.id}:Object.hasOwn(previousAction||{},'id')?{id:''}:{})};
    if(itemPerformances.length)world.剧情.道具演出={turn,cues:itemPerformances};
    world.剧情.行动提示='';
    classicServices.advanceDaycareTurn(world,{storyTurn:turn,ownedWorld:true});
    return next;
  }catch(error){
    return failedAction(error.message);
  }
}

function narrativeEncounter(variables,input,text){
  const world=variables.stat_data.宝可梦,node=locations.find(item=>item.id===world.地图?.节点);
  if(require('./opening-profile.cjs').isInput(input))return null;
  if(world.城市设施?.safari?.status==='active')return null;
  if(!world.剧情?.初始御三家已选||!node||/(?:不要|不去|不打|不战|不想|别(?:去|打|挑战|进入)|暂不|拒绝|取消|算了|如果|假如|要是|听说|据说|有人说|他说|她说)/u.test(String(input||'')))return null;
  const source=String(text||'').replace(/<initvar\b[^>]*>[\s\S]*?<\/initvar>/gi,'').replace(/<updatevariable\b[^>]*>[\s\S]*?<\/updatevariable>/gi,'').replace(/```[\s\S]*?```/g,'');
  const marker=/【进入本轮战斗】|^\s*进入本轮战斗\s*$/mu.exec(source);
  if(!marker)return null;
  const prose=source.slice(0,marker.index);
  // A settled scene may have walked into a named adjacent habitat. Explanations
  // about distant routes do not move the player; the final scene must show travel.
  const scene=prose.split(/\n\s*(?:——+|—{2,}|\*{3,}|-{3,})\s*\n/u).at(-1).slice(-2200);
  const declared=parseStoryIntent(String(input||''),world,{locations,catalog});
  const plans=declared?.action==='sequence'?declared.payload.actions:[declared];
  const directed=plans.findLast(plan=>plan?.action==='travel')?.payload.node;
  if(!plans.some(plan=>plan?.action&&plan.action!=='story-converse')&&require('./story-intents.cjs').asksDirections(input))return null;
  const nodes=[node,...locations.filter(item=>item.id===directed&&node.links?.includes(item.id)&&scene.includes(item.name))]
    .filter(item=>['route','cave','coast'].includes(item.kind));
  const explicit=encounterTarget(String(input||''),catalog);
  if(explicit){
    if(isLegendary(explicit.id)||!nodes.length)return null;
    const spoken=speciesMentionInText(scene,explicit.id);
    // The player's named Pokémon is authoritative. If the generated story
    // names a different one, leave the scene unsettled rather than silently
    // substituting a random opponent; direct recovery can use the input.
    if(!spoken)return null;
    const location=nodes.find(item=>item.id===spoken.node)||nodes[0];
    return {type:'wild',id:explicit.id,speciesId:explicit.id,node:location.id,scripted:true,...encounterTraits.parse(input)};
  }
  if(declared?.action==='trainer-battle')return {type:'trainer',trainerName:declared.payload.trainerName||'训练家'};
  if(declared?.action==='challenge-gym'||declared?.action==='special-battle')return null;
  const found=[];
  for(const mon of catalog.species){
    if(isLegendary(mon.id))continue;
    const habitat=nodes.find(item=>wildEncounters.habitat(world,item.id)?.species.includes(mon.id));if(!habitat)continue;
    const pattern=new RegExp('(?:一只|野生的?|那只|这只|对面的?|眼前的?)\\s*'+mon.name,'gu');
    for(const match of scene.matchAll(pattern)){
      const prefix=scene.slice(Math.max(0,match.index-18),match.index).split(/[，,。！？\n]/u).at(-1);
      if(/(?:我的|你的|伙伴|收服的|队伍里的|回忆|听说|研究|记录|寻找|捕获)[^。！？\n]{0,8}$/u.test(prefix))continue;
      found.push({type:'wild',id:mon.id,speciesId:mon.id,index:match.index,node:habitat.id,scripted:false});
    }
  }
  const target=found.sort((a,b)=>b.index-a.index)[0];
  if(target)return target;
  const trainerName=trainerNameMention(prose),challengeCue=/(?:挑战|切磋|对战|友谊赛|比试|邀请.{0,6}(?:对战|切磋)|发起.{0,6}挑战)/u.test(prose);
  return trainerName&&challengeCue?{type:'trainer',trainerName}:null;
}

function describedExchange(world,scene){
  if(/(?:对战|战斗|比试)(?:已经|已|就此)?(?:结束|取消|作罢)|胜负已分|握手言和/u.test(scene.slice(-600)))return null;
  const commands=[...scene.matchAll(/^\s*@bubble:[^|\r\n]+\|([^|\r\n]+)\|[^|\r\n]*\|\[([^\]\r\n]*)\]/gmu)]
    .filter(row=>/(?:别躲|你先|用.{0,12}(?:挡|攻)|使出|迎上去|接下来.{0,8}(?:招|攻击))/u.test(row[2]));
  const ownIds=new Set((world.队伍||[]).map(mon=>mon.图鉴编号));
  const candidates=[...new Set(commands.map(row=>row[1].trim()))].filter(name=>name&&name.length<=20&&name!==world.训练家?.姓名&&!catalog.species.some(mon=>mon.name===name));
  if(candidates.length!==1||!/(?:对手|对面|藤鞭|火花|攻击|撞击|爪|招式)/u.test(scene)||!/(?:迎|挡|躲|冲|扑|伸|收回|划过|碰|蓄)/u.test(scene))return null;
  const name=candidates[0],escaped=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const mentioned=catalog.species.filter(mon=>scene.includes(mon.name));
  if(!mentioned.some(mon=>ownIds.has(mon.id)))return null;
  const foreign=mentioned.filter(mon=>!ownIds.has(mon.id));
  // An explicitly associated opponent may have the same species as ours.
  // Only use the species-difference heuristic when ownership is ambiguous.
  const associated=mentioned.filter(mon=>new RegExp(`(?:${mon.name}[^。！？\\n]{0,18}(?:从|在|是|属于)?${escaped}(?:的)?(?:脚边|身边|身旁)|${escaped}[^。！？\\n]{0,18}(?:的|放出|派出)${mon.name})`,'u').test(scene));
  let ids=associated.map(mon=>mon.id);
  if(!ids.length){
    const boss=bossTrainerId(name);
    const defaults=storyTrainerRoster(world,name)||(boss?mvu.bossEncounter(world,boss).队伍.map(mon=>mon.图鉴编号):null);
    ids=defaults?.filter(id=>foreign.some(mon=>mon.id===id));
  }
  if(!ids?.length)return null;
  return {action:'narrative-trainer',payload:{trainerName:name,speciesIds:ids,leadOnly:true}};
}

function naturalTrainerInvitation(variables,input,text,selectedQuote){
  const world=variables?.stat_data?.宝可梦;
  if(!world?.剧情?.初始御三家已选||world.战斗?.状态!=='finished')return null;
  const inputClause=String(input||'').split(/[。！？；;\n]/u).filter(Boolean).at(-1)||'';
  if(/^(?:[我先暂\s]*(?:算了|不打|不战|不接受|拒绝|取消)|如果|假如|要是)|(?:不要|别|不想|不愿).{0,8}(?:打|应战|对战|战斗|切磋|挑战|赴约|接受邀请)/u.test(inputClause))return null;
  const scene=currentBattleScene(text);
  const invitePattern=/(?:真打(?:一个|一场)|来(?:一场|打一场|一局)(?:.{0,8})?(?:对战|战斗|切磋)|(?:和我|跟我|与你|和你|跟你).{0,8}(?:对战|打(?:一)?场|切磋))/u;
  const bubbles=[...scene.matchAll(/^[\t ]*@bubble(?:-voice)?[\t ]*[:：][\t ]*([^|｜\r\n]+)[|｜]([^|｜\r\n]+)[|｜]([^|｜\r\n]*)[|｜][\t ]*[\[［]([^\]］\r\n]*)[\]］]/gmu)]
    .filter(match=>(!selectedQuote||match[4].trim()===selectedQuote)&&invitePattern.test(match[4]));
  if(bubbles.length>1)return null;
  const invitations=[...scene.matchAll(/[“「『"＂][^”」』"＂\n]{0,100}(?:真打(?:一个|一场)|来(?:一场|打一场|一局)(?:.{0,8})?(?:对战|战斗|切磋)|(?:和我|跟我|与你|和你).{0,8}(?:对战|打一场|切磋))[^”」』"＂\n]*[”」』"＂]/gu)];
  const preparedPattern=/([\u4e00-\u9fa5]{2,4}?)(?:准备|摆出|拿出|握住)[^。！？\r\n]{0,35}(?:与你|和你|跟你|对你)[^。！？\r\n]{0,12}(?:对战|战斗|交手)/u;
  const prepared=selectedQuote&&!/[“”「」『』"＂]/u.test(selectedQuote)&&preparedPattern.test(selectedQuote)?scene.indexOf(selectedQuote):-1;
  // Narration can already be describing the opening exchange without a formal
  // invitation. Require a named trainer actively directing a named Pokémon and
  // an explicit opponent or combat action in the same current scene.
  const ongoingPattern=/([\u4e00-\u9fa5]{2,4}?)(?:指挥|命令|操纵|让|叫)([^。！？\n]{0,25})(?:对战|交手|攻击|进攻|使出|使用|迎战|发起攻击)/u;
  const ongoing=ongoingPattern.exec(scene);
  const ongoingId=ongoing&&speciesIdsByName.get(ongoing[2].trimStart().match(openingSpeciesPattern)?.[1]);
  const ongoingAllowed=ongoingId&&(!selectedQuote||scene.includes(selectedQuote));
  const invitation=bubbles[0]||invitations.find(match=>!selectedQuote||match[0]===selectedQuote)||(prepared>=0?Object.assign([selectedQuote],{index:prepared}):null)||(ongoingAllowed?ongoing:null);if(!invitation)return selectedQuote?null:describedExchange(world,scene);
  const before=scene.slice(Math.max(0,invitation.index-180),invitation.index);
  const spoken=bubbles.length?bubbles[0][4]:invitation[0];
  const after=scene.slice(invitation.index+invitation[0].length);
  if(/(?:拒绝(?:了)?(?:这场|对战|挑战|邀请)|(?:对战|战斗|比试|挑战)(?:已经|已|就此)?(?:结束|取消|作罢)|(?:胜负已分|战斗结束|对战结束))/u.test(after))return null;
  if(/如果|假如|要是|拒绝|不(?:会|想|能|要|再)?(?:打|战|对战|挑战)/u.test(spoken)||/(?:回忆|回想|曾经|听说|据说)[^。！？\n]{0,24}(?:说|道|喊|问|[：:])\s*$/u.test(before))return null;
  const speaker=bubbles.length?bubbles[0][2].trim():invitation===ongoing?ongoing[1]:prepared>=0?preparedPattern.exec(selectedQuote)?.[1]:/(?:^|[。！？\n])\s*(?:训练家|少年|少女)?\s*([\u4e00-\u9fa5]{2,4}?)(?:笑着|认真地|兴奋地|微笑着|抬头|转身|开口)?(?:说|说道|喊|问|道|邀请)[：:]?\s*$/u.exec(before)?.[1]
    || /(叶子)(?:[^。！？\n]{0,45})$/u.exec(before)?.[1];
  if(!speaker||speaker===world.训练家?.姓名||/^(?:她|他|你|我|我们|他们|对方|那个|一位|一个|少年|少女|训练家|笑着|然后|接着|突然|她笑着|他笑着)/u.test(speaker))return null;
  return narrativeTrainerPlan(speaker,scene,spoken,storyBattleMode(spoken),invitation===ongoing?ongoingId:undefined);
}

function narrativeTrainerPlan(trainerName,scene,quote='',battleMode,openingSpecies){
  const speaker=escapePattern(trainerName);
  const declared=quote.match(selfRoster)||
    scene.match(new RegExp(`${speaker}(?:的)?${explicitRoster}\\s*(${rosterList})`,'u'));
  const leading=new RegExp(`${speaker}[^，,。！？\\n]{0,18}?(?:派出|放出|身边|身旁|脚边|搭档是|伙伴是)\\s*(${rosterList})|(${speciesPattern})是${speaker}的(?:宝可梦|搭档|伙伴)`,'gu');
  const found=declared?[declared[1]]:[...scene.matchAll(leading)].map(match=>match[1]||match[2]);
  const ids=found.flatMap(list=>[...list.matchAll(speciesToken)].map(match=>speciesIdsByName.get(match[0])));
  if(!declared&&openingSpecies)ids.unshift(openingSpecies);
  const speciesIds=[...new Set(ids)];
  if(speciesIds.length>6)return null;
  return {action:'narrative-trainer',payload:{trainerName,...(speciesIds.length?{speciesIds,leadOnly:!declared}:{}),...(battleMode?{battleMode}:{})}};
}

function applyNarrativeRoster(world,ids,payload,turn){
  const {trainerName,leadOnly,battleMode}=payload,encounter=world.遭遇;
  if(encounter.specialId||encounter.tournamentRound||encounter.storyEventId)return;
  const road=require('./road-trainers.cjs').hasProgression(trainerName);
  const boss=bossTrainerId(trainerName);
  if(boss){
    Object.assign(encounter,mvu.bossEncounter(world,boss),{title:trainerName+'的切磋',npc:trainerName});
    world.战斗.摘要=encounter.title;
    delete encounter.openingLines;
  }
  const story=boss||trainerName==='小智'?null:storyTrainerRoster(world,trainerName);
  const base=encounter.队伍,configuredIds=story||base.map(mon=>mon.图鉴编号);
  const useProfile=boss||road||story||encounter.friendshipChallenge;
  const team=ids.length?(leadOnly&&useProfile?
    [...ids,...configuredIds.filter(id=>!ids.includes(id))].slice(0,6):ids):configuredIds;
  if(ids.length||story||!useProfile){
    const level=boss?base[0].等级:(require('./encounter-balance.cjs').matchLevel(world)??Math.max(3,Math.min(70,Math.max(
      base[0]?.等级||5,...world.队伍.map(mon=>mon.等级),5+world.训练家.徽章.length*5))));
    const remaining=base.slice();
    encounter.队伍=team.map((id,i)=>{
      const found=remaining.findIndex(mon=>mon.图鉴编号===id);
      if(found>=0&&useProfile)return remaining.splice(found,1)[0];
      return mvu.makeMon(id,level,`story-trainer-${turn}-${i}`);
    });
  }
  if(ids.length&&ids[0]!==base[0]?.图鉴编号){
    delete encounter.openingLines;
    delete encounter.tactic;
    delete encounter.openingMove;
    delete encounter.openingMoves;
  }
  const canDouble=encounter.队伍.length>1&&world.队伍.filter(mon=>mon.当前HP>0).length>1;
  if(battleMode==='doubles'&&canDouble){
    encounter.singleBattle=false;
    encounter.doubleBattle=true;
  }else if(battleMode==='singles'||!canDouble){
    encounter.singleBattle=true;
    encounter.doubleBattle=false;
  }
  encounter.剧情来源={故事轮次:turn,角色:trainerName,...(ids.length===1?{物种:ids[0]}:{})};
}

// Leaf is a project adaptation; existing named encounters and gym data remain
// authoritative where available. These choices only affect a new invitation.
function storyTrainerRoster(world,speaker){
  const badges=world.训练家?.徽章?.length||0;
  const special=specials.definitions().find(item=>item.trainer===speaker&&item.location===world.地图?.节点&&badges>=(item.requiresBadges||0));
  if(special)return specials.team(world,special.id).map(mon=>mon.speciesId);
  if(speaker==='叶子')return badges>=6?[18,38,134,3]:badges>=3?[17,37,2]:badges>=1?[16,2]:[1];
  if(speaker==='小茂'){
    const base={1:4,4:7,7:1}[world.剧情?.初始御三家编号]||4;
    const starter=base+(badges>=5?2:badges>=2?1:0);
    return badges>=5?[18,65,112,starter]:badges>=2?[17,64,starter]:badges>=1?[16,starter]:[starter];
  }
  return null;
}

function speciesMentionInText(text,id){
  const match=catalog.species.find(mon=>mon.id===id);if(!match)return null;
  const namePattern=new RegExp(`(?:一只|野生的?|那只|这只|对面的?|眼前的?)\\s*${match.name}`,'u');
  if(!namePattern.test(text)&&!new RegExp(`(?:野生|草丛中|草丛里|洞口处|眼前)(?:的)?\\s*${match.name}`,'u').test(text))return null;
  const matchNode=[...locations].filter(item=>['route','cave','coast'].includes(item.kind)&&text.includes(item.name)).at(-1);
  return {node:matchNode?.id};
}

function recoverBattleIntent(variables,input,prose){
  const world=variables?.stat_data?.宝可梦;if(!world)return null;
  const described=narrativeEncounter(variables,input,prose);
  if(described?.type==='wild')return {type:'wild',action:'wild',payload:{speciesId:described.speciesId,scripted:described.scripted===true,...encounterTraits.parse(input),...(described.node?{node:described.node}:{})}};
  if(described?.type==='trainer')return {type:'trainer',action:'trainer-battle',payload:{trainerName:described.trainerName}};
  const plan=parseStoryIntent(input,world,{locations,catalog});
  if(plan?.action==='sequence')return {type:'sequence',action:'sequence',payload:plan.payload};
  if(plan?.action==='wild'||plan?.action==='trainer-battle')return {type:plan.action==='wild'?'wild':'trainer',action:plan.action,payload:plan.payload};
  if(world.战斗?.状态==='pending')return {type:'pending',action:'start-battle',payload:{}};
  return null;
}
function reconcileNarrativeEncounter(variables,input,text,turn){
  const world=variables.stat_data.宝可梦;
  if(world.战斗?.状态!=='finished')return variables;
  const target=narrativeEncounter(variables,input,text);if(!target)return variables;
  if(target.type!=='wild')return variables;
  let next=target.node===world.地图.节点?variables:travelByLegalRoute(variables,target.node);
  next=applyAction(next,'wild',{speciesId:target.id,scripted:target.scripted===true,...encounterTraits.parse(input)},turn);
  next.stat_data.宝可梦.战斗.剧情来源={故事轮次:turn,物种:target.id,地点:target.node};
  return next;
}
// Freeze the complete encounter at settlement time; reads never mutate it.
function reconcileEncounterOffer(variables,input,text,turn,textVersion,selectedQuote,{inPlace=false}={}){
  const world=rootWorld(variables),action=world.剧情?.最近行动;
  const deferred=action?.action==='opening-duel-defer'&&action.turn===turn||require('./opening-profile.cjs').isInput(input);
  const requested=deferred?null:naturalTrainerInvitation(variables,input,text,selectedQuote);
  const prior=world.剧情?.遭遇邀约;
  // Moving without a new story version cannot relocate an existing challenge.
  if(prior&&prior.故事轮次===turn&&prior.正文版本===textVersion&&prior.地点!==world.地图.节点){
    if(prior.状态==='pending'){const next=inPlace?variables:structuredClone(variables);rootWorld(next).剧情.遭遇邀约.状态='expired';return next;}
    return variables;
  }
  if(!requested){
    const offer=world.剧情?.遭遇邀约;
    if(offer?.状态==='pending'&&(offer.正文版本!==textVersion||offer.故事轮次!==turn||offer.地点!==world.地图.节点)){
      const next=inPlace?variables:structuredClone(variables);rootWorld(next).剧情.遭遇邀约.状态='expired';return next;
    }
    return variables;
  }
  const id='offer:'+createHash('sha256').update(JSON.stringify([turn,textVersion,world.地图.节点,requested])).digest('hex');
  const existing=world.剧情?.遭遇邀约;
  if(existing?.id===id)return variables;
  const prepared=applyAction(variables,requested.action,requested.payload,turn),frozen=rootWorld(prepared);
  const next=inPlace?variables:structuredClone(variables);
  rootWorld(next).剧情.遭遇邀约={id,地点:world.地图.节点,故事轮次:turn,正文版本:textVersion,角色:requested.payload.trainerName,状态:world.剧情.叙事对战回执?.includes(id)?'resolved':'pending',遭遇:structuredClone(frozen.遭遇),战斗:structuredClone(frozen.战斗)};
  return next;
}
function acceptEncounterOffer(variables,offerId,turn,textVersion){
  const world=rootWorld(variables),offer=world.剧情?.遭遇邀约;
  if(!offer||offer.id!==offerId||offer.故事轮次!==turn||offer.正文版本!==textVersion||offer.地点!==world.地图.节点)throw Object.assign(Error('邀战已变化，请查看最新剧情。'),{code:'STALE_TURN'});
  if(offer.状态==='accepted'&&world.战斗?.状态!=='finished'){
    const lead=offer.遭遇?.队伍?.[0]?.uid;
    if(lead&&lead===world.遭遇?.队伍?.[0]?.uid)return variables;
    throw Object.assign(Error('邀战已变化，请查看最新剧情。'),{code:'STALE_TURN'});
  }
  if(offer.状态!=='pending')throw Object.assign(Error('这段邀请的对战已经处理。'),{code:'NO_PENDING_ENCOUNTER'});
  if(world.战斗?.状态!=='finished')throw Object.assign(Error('请先完成当前遭遇。'),{code:'BATTLE_ACTIVE'});
  const next=structuredClone(variables),w=rootWorld(next),row=w.剧情.遭遇邀约;
  w.地图.轮次++;w.遭遇=structuredClone(row.遭遇);w.战斗=structuredClone(row.战斗);w.战斗.轮次=w.地图.轮次;
  row.状态='accepted';w.剧情.叙事对战回执=[...new Set([...(w.剧情.叙事对战回执||[]),row.id])].slice(-50);
  mvu.validateMvu(next);return next;
}
module.exports={planAction,applyAction,finishStoryAction,reconcileNarrativeEncounter,narrativeEncounter,recoverBattleIntent,naturalTrainerInvitation,reconcileEncounterOffer,acceptEncounterOffer};
