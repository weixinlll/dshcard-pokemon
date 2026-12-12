'use strict';
const {createHash,randomUUID} = require('node:crypto');
const mobile = require('./mobile-contacts.cjs');
const online=require('./phone-battles.cjs');
const directory=require('./phone-directory.json');
const placeNames=new Map(require('./public/data/map.json').map(({id,name})=>[id,name]));
const custom = require('./custom-content.cjs');
const relationships = require('./relationships.cjs');
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const clone = value => JSON.parse(JSON.stringify(value));
const worldOf = variables => {
  if (!object(variables?.stat_data) || !object(variables.stat_data.宝可梦)) throw Error('请先进入本卡的聊天并完成首次变量结算。');
  return variables.stat_data.宝可梦;
};
const bool = (value, fallback=false) => typeof value === 'boolean' ? value : fallback;

function relationshipContext(world) {
  return {enabled:bool(world.设置?.relationshipSystemEnabled),limits:{min:0,max:100,delta:20,eventIdChars:160}};
}
function customConfig(world) {
  const config = clone(custom.DEFAULT_CONFIG), settings = world.设置?.customContent || {};
  config.enabled = bool(settings.enabled);
  config.customMoves.enabled = bool(settings.moves);
  config.customMoves.effectsEnabled = bool(settings.effects);
  return config;
}
function relationshipView(world) {
  const settings = relationshipContext(world), profile = relationships.getProfile(world.关系好感);
  return {settings,people:relationships.CHARACTER_IDS.map(id=>{
    const row=profile.characters[id]||relationships.blank(),portrait=relationships.portraitFor(id);
    return {id,name:relationships.NAMES[id],avatar:portrait.src,fallback:portrait.fallback,affection:row.affection,
      stage:row.affection>=80?'知己':row.affection>=50?'亲近':row.affection>=20?'熟悉':'初识',note:portrait.src?'':'暂缺独立头像，以姓名显示'};
  })};
}
const CALL_STATUS={dialing:'拨号中',active:'通话中',ended:'已结束',busy:'忙线',missed:'未接通',cancelled:'已取消'};
const CALL_LINES={
  misty:'是你啊。道馆刚安静下来，我正要出去透透气。你今天走到哪儿了？',
  sabrina:'我正在休息。你慢慢说，我在听。',
  lorelei:'冰还没化，茶也刚好。旅途上有没有什么事，你想慢慢说？',
  nessa:'我在水边，风有点大。听得清吗？你那边天气怎么样？',
  iris:'我正准备收工。既然来电了，就说说今天碰见的趣事吧。',
  cynthia:'我刚把书签夹好。你旅途中有没有遇到一件想弄明白的事？',
};
const TOPICS={chat:'报个平安',tip:'请教旅途建议',meet:'约下次见面'};
const VIDEO_BOND=3;
function phoneBond(world,id){
  const met=world.剧情?.手机联系人?.[id];
  return (met?.bond??Number(Boolean(met)))+Math.floor((world.关系好感?.characters?.[id]?.affection||0)/10)+
    (world.手机?.bonds?.[id]?.points||0);
}
const openCallContacts=Object.fromEntries(Object.entries(mobile.DEFAULT_CONFIG.contacts).map(([id,contact])=>[id,{...contact,callAffection:0}]));
const phoneAvailable=(world,id,discovered)=>{
  const met=Object.hasOwn(world.剧情?.手机联系人||{},id)?world.剧情.手机联系人[id]:null;
  if(met)return (met.bond??1)>0;
  if(Object.hasOwn(discovered,id))return true;
  if(!Object.hasOwn(mobile.DEFAULT_CONFIG.contacts,id))return false;
  if(relationships.CHARACTER_IDS.includes(id)||world.设置?.phoneOpenCalls===true)return true;
  const node=directory[id]?.node;
  return node==='pallet'||node===world.地图?.节点||world.委托?.探访地点?.includes(node)||(world.委托?.探访次数?.[node]||0)>0;
};
function meetingLocation(id,met){
  const entry=directory[id];
  return entry?.meet?entry:met||entry;
}
function phoneText(world,id,topic,location){
  const entry=directory[id]||{},place=location?.place||placeNames.get(location?.node);
  const greeting=entry.greeting||CALL_LINES[id]||'收到你的消息了。今天旅途怎么样？';
  if(topic==='tip')return entry.tip||'挑时间和伙伴歇一歇。下次碰面再跟我讲讲一路上的见闻。';
  if(topic==='meet')return entry.meet||(place?'下次到'+place+'时，给我发条消息。':'等我确定行程，再告诉你在哪里碰面。');
  return greeting+(world.地图?.地点?' 我记下了，你现在在'+world.地图.地点+'。':'');
}
function phoneState(world) {
  const met=world.剧情?.手机联系人||{};
  const fixed=mobile.DEFAULT_CONFIG.contacts;
  const known=Object.keys(met).filter(id=>Object.hasOwn(fixed,id));
  const contacts=world.设置?.phoneOpenCalls===true?openCallContacts:
    known.length?{...fixed,...Object.fromEntries(known.map(id=>[id,openCallContacts[id]]))}:fixed;
  const config={...mobile.DEFAULT_CONFIG,enabled:bool(world.设置?.mobileEnabled,require('./free-opening.cjs').free(world)),
    contacts};
  const context=mobile.cardContext(config,require('./phone-encounters.cjs').directory(world),
    world.关系好感||{characters:{}},relationshipContext(world));
  const stored=world.手机||mobile.createState(config);
  const state={...stored,enabled:config.enabled};
  const synced=mobile.syncRelationships(state,context.relationships,context);
  return {context,state:synced.ok?synced.state:state};
}
function mobileView(world,{context,state}=phoneState(world)) {
  const settings={phoneOpenCalls:world.设置?.phoneOpenCalls===true};
  if(!context.config.enabled)return {enabled:false,contacts:[],settings};
  const view=mobile.listContacts(state,context);
  if(!view.ok)throw Error('无法读取联系人，请刷新后重试。');
  const contactName=id=>(context.config.contacts[id]||context.discovered[id])?.name||id;
  const label=(row,status=row.status)=>({...row,name:contactName(row.characterId),
    status,statusLabel:CALL_STATUS[status]||status});
  const encounters=world.剧情?.手机联系人||{};
  const contactTeam=online.contactTeams(world);
  const contacts=view.contacts.map(contact=>{
    const met=encounters[contact.id], location=meetingLocation(contact.id,met);
    const place=location?.place||placeNames.get(location?.node),lastSeen=met?.place;
    const bond=phoneBond(world,contact.id),canChat=bond>=1;
    const available=canChat||phoneAvailable(world,contact.id,context.discovered);
    const roster=canChat&&contactTeam(contact.id);
    const row={...contact,place:place||'外地',videoScene:directory[contact.id]?.videoScene||met?.node||location?.node,
      available,canCall:available&&contact.canCall,bond,canChat,canVideo:canChat&&bond>=VIDEO_BOND,videoBond:VIDEO_BOND};
    if(met){row.metTurn=met.turn;row.lastSeen=lastSeen||placeNames.get(met.node);}
    if(roster)row.online={ready:bond>=online.ONLINE_BOND,bond:online.ONLINE_BOND,team:online.summary(roster)};
    if(!available)row.reason=met?'在舞台交谈后开通联络':'抵达'+(place||'联系人所在地区')+'后开通';
    return row;
  });
  if(Object.keys(encounters).length)contacts.sort((a,b)=>Number(b.available)-Number(a.available)||(encounters[b.id]?.turn??-1)-(encounters[a.id]?.turn??-1));
  return {enabled:true,settings,contacts,topics:TOPICS,calls:state.recentCalls.map(row=>label(row)),
    activeCall:state.activeCall?label(state.activeCall):null,
    messages:(state.messages||[]).map(row=>({...row,name:contactName(row.characterId)})),
    pinned:state.pinned||null,
    history:state.callHistory.slice().reverse().map(row=>label(row,state.activeCall?.callId===row.callId?state.activeCall.status:row.status))};
}
function freeExchange(world,action,payload){
  const {context,state}=phoneState(world);
  const call=action==='call-reply'?state.activeCall:null;
  if(action==='call-reply'&&(call?.status!=='active'||call.callId!==payload.callId))throw Error('这通电话已经结束。');
  const personId=call?.characterId||payload.personId;
  const person=Object.hasOwn(context.config.contacts,personId)?context.config.contacts[personId]:context.discovered[personId];
  if(!context.config.enabled)throw Error('请先打开手机。');
  if(!person||phoneBond(world,personId)<1)throw Error('先与这位人物交谈，积累一点好感再联系。');
  if(world.战斗?.状态==='active')throw Error('请在这场对战结束后联系。');
  const text=typeof payload.text==='string'?payload.text.trim():'';
  if(!text||[...text].length>160||/[\u0000-\u001f\u007f]/u.test(text))throw Error('请输入一条不超过 160 字的消息。');
  const messages=(state.messages||[]).filter(row=>row.characterId===personId).slice(-4);
  const recent=messages.map(({text,reply})=>[text,reply]);
  return {state,context,personId,text,call,recent,lastMessageId:messages.at(-1)?.id,person:person.name,place:world.地图?.地点,
    meet:payload.meet===true,node:meetingLocation(personId,world.剧情?.手机联系人?.[personId])?.node||null};
}
function recordFreeExchange(world,exchange,reply,turn){
  const {state,context,personId,text,call,meet,node}=exchange;
  const via=call?'call':'message',topic=meet?'meet':'chat';
  const message={id:randomUUID(),characterId:personId,topic,text,reply,node,turn,via};
  const points=state.bonds?.[personId]?.points||0;
  const bonds=points>=100?state.bonds:{...state.bonds,[personId]:{points:points+1,turn}};
  world.手机={...state,bonds,messages:[...(state.messages||[]),message].slice(-48),...(call?{activeCall:{...call,text:reply}}:{})};
  return mobileView(world,{state:world.手机,context});
}
function mobileApply(world, action, payload={},turn=world.地图?.轮次) {
  if(action==='read-log')return mobileView(world);
  const {context,state}=phoneState(world), active=state.activeCall;
  if(action==='online-battle'){
    if(!context.config.enabled)throw Error('请先打开手机。');
    if(active)throw Error('请先结束当前通话。');
    online.invite(world,payload.personId,turn,phoneBond(world,payload.personId));
    return mobileView(world,{context,state});
  }
  let result;
  if(action==='message'||action==='call-topic'){
    if(!context.config.enabled)throw Error('请先打开手机。');
    const personId=action==='call-topic'?active?.characterId:payload.personId;
    if(action==='call-topic'&&(active?.status!=='active'||payload.callId!==active.callId))throw Error('这通电话已经结束。');
    if(!phoneAvailable(world,personId,context.discovered))throw Error('尚未交换联系方式。');
    if(world.战斗?.状态==='active')throw Error('请在这场对战结束后联系。');
    if(!Object.hasOwn(TOPICS,payload.topic))throw Error('请选择联络话题。');
    const draft=typeof payload.text==='string'?payload.text.trim():'';
    if([...draft].length>160||/[\u0000-\u001f\u007f]/u.test(draft))throw Error('消息请控制在 160 字以内，并写成一行。');
    const location=meetingLocation(personId,world.剧情?.手机联系人?.[personId]);
    const reply=phoneText(world,personId,payload.topic,location);
    const message={id:randomUUID(),characterId:personId,topic:payload.topic,text:draft||TOPICS[payload.topic],reply,
      node:location?.node||null,turn,via:action==='message'?'message':'call'};
    const last=state.messages?.at(-1);
    if(last&&['characterId','topic','text','turn','via'].every(key=>last[key]===message[key]))throw Error('这条联络已经记录。');
    world.手机={...state,messages:[...(state.messages||[]),message].slice(-48)};
    if(action==='call-topic')world.手机.activeCall={...active,text:reply};
    return mobileView(world,{context,state:world.手机});
  }else if(action==='pin'||action==='unpin'){
    if(!context.config.enabled)throw Error('请先打开手机。');
    const message=state.messages?.find(row=>row.id===payload.id&&row.topic==='meet'&&row.node);
    if(action==='pin'&&!message)throw Error('这条消息没有可追踪的会面地点。');
    world.手机={...state,pinned:action==='unpin'?null:{id:message.id,name:(context.config.contacts[message.characterId]||context.discovered[message.characterId]).name,
      node:message.node,text:message.reply}};
    return mobileView(world,{context,state:world.手机});
  }else if(action==='call'||action==='video-call'||action==='voice-call') {
    if(action==='call'){
      if(!phoneAvailable(world,payload.personId,context.discovered))throw Error('尚未交换联系方式。');
    }else{
      const bond=phoneBond(world,payload.personId);
      if(bond<1)throw Error('先与这位人物交谈，积累一点好感再联系。');
      if(action==='video-call'&&bond<VIDEO_BOND)throw Error('再多相处一阵，就能开启视频通话。');
      if(world.战斗?.状态==='active')throw Error('请在这场对战结束后联系。');
    }
    result=mobile.call(state,payload.personId,{eventId:randomUUID(),outcome:'dialed'},context);
    if(result.ok&&action!=='call'){
      result.state.activeCall.kind=action==='video-call'?'video':'voice';
      result=mobile.updateCall(result.state,{eventId:randomUUID(),callId:result.callId,action:'answer',
        text:phoneText(world,payload.personId,'chat')},context);
    }
  } else {
    if(!active || payload.callId&&active.callId!==payload.callId)throw Error('当前通话已变化，请刷新手机。');
    const transition={'answer-call':world.战斗?.状态==='active'?'busy':'answer','hangup-call':'hangup','miss-call':'missed','cancel-call':'cancel'}[action];
    if(!transition)throw Error('未知手机操作。');
    result=mobile.updateCall(state,{eventId:randomUUID(),callId:active.callId,action:transition,
      text:transition==='answer'?phoneText(world,active.characterId,'chat'):undefined},context);
  }
  if(!result.ok)throw Error(({DISABLED:'请先在设置中打开手机与联系人。',AFFECTION_LOCKED:'好感还不够拨通这通电话。',RELATIONSHIP_MISMATCH:'关系状态尚未同步，请刷新。',ACTIVE_CALL:'已有通话正在进行。',BUSY:'对方正在忙。',NO_ACTIVE_CALL:'当前没有通话。'})[result.reason]||'操作未完成。');
  world.手机=result.state;
  return mobileView(world,{context,state:result.state});
}
function customView(world) {
  const config=customConfig(world),state=world.自创内容||custom.createState();
  return {settings:{enabled:config.enabled,moves:config.customMoves.enabled,effects:config.customMoves.effectsEnabled,
    relationshipsEnabled:relationshipContext(world).enabled,mobileEnabled:bool(world.设置?.mobileEnabled)},proposals:state.pending.map(row=>({proposalId:row.proposalId,type:row.type,summary:row.proposal.name+'：'+row.proposal.description})),
    approved:state.approved,enabled:config.enabled,movesEnabled:config.customMoves.enabled,effectsEnabled:config.customMoves.effectsEnabled,
    workshop:require('./workshop-actions.cjs').view(world)};
}
function parseProposal(kind,value) {
  if(typeof value==='string') {
    const raw=value.trim();
    if(!raw)throw Error('请填写提案内容。');
    if(raw.startsWith('{'))return parseProposal(kind,JSON.parse(raw));
    const prefix=/^([^：:\r\n]{1,24})[：:\r\n]([\s\S]+)$/u.exec(raw);
    const name=Array.from(prefix?.[1].trim()||raw).slice(0,24).join('');
    const id='custom-'+createHash('sha256').update(kind+'\0'+raw).digest('hex').slice(0,16);
    return {id,name,description:(prefix?.[2].trim()||raw).replace(/[\r\n\t]+/gu,' '),proposedBy:'player',
      ...(kind==='ability'?{rating:3}:{}),
      ...(kind==='move'?{type:'normal',category:'status',power:0,accuracy:100,maxPp:10,priority:0,criticalHitStage:0,effect:{kind:'none'}}:{})};
  }
  if(!object(value))throw Error('提案内容无效。');
  return {...value,proposedBy:value.proposedBy==='model'?'model':'player'};
}
function customApply(world,kind,value) {
  if(!['ability','move'].includes(kind))throw Error('请选择特性或招式。');
  const config=customConfig(world);
  const result=custom.propose(world.自创内容||custom.createState(),kind,parseProposal(kind,value),{config});
  if(!result.ok)throw Error(({DISABLED:'自定义内容默认关闭，请先在自创页开启。',EFFECTS_DISABLED:'战斗效果尚未开启，本次只保存文字提案。',DUPLICATE_PROPOSAL:'相同提案已经保存。',PENDING_LIMIT:'待审提案已达到上限。'})[result.reason]||'提案未通过校验。');
  world.自创内容=result.state;
  return customView(world);
}
function discardProposal(world,proposalId) {
  const result=custom.reject(world.自创内容||custom.createState(),proposalId,{approvedBy:'code',config:customConfig(world)});
  if(!result.ok)throw Error('该提案已处理或不存在。');
  world.自创内容=result.state;
  return customView(world);
}
function customSetting(world,key,value) {
  if(typeof value!=='boolean')throw Error('设置值无效。');
  const settings=world.设置||(world.设置={});
  if(key==='enabled')settings.customContent={...(settings.customContent||{}),enabled:value};
  else if(key==='moves')settings.customContent={...(settings.customContent||{}),moves:value};
  else if(key==='effects')settings.customContent={...(settings.customContent||{}),effects:value};
  else if(key==='freeStudy'){
    if(world.战斗?.状态==='active')throw Error('对战结束后才能切换自由研习。');
    settings.freeStudy=value;
  }
  else if(key==='relationshipsEnabled')settings.relationshipSystemEnabled=value;
  else if(key==='mobileEnabled')settings.mobileEnabled=value;
  else if(key==='phoneOpenCalls')settings.phoneOpenCalls=value;
  else throw Error('未知设置。');
  if(key==='mobileEnabled'&&value&&!world.手机)world.手机=mobile.createState({...mobile.DEFAULT_CONFIG,enabled:true});
  return customView(world);
}
module.exports={worldOf,relationshipView,mobileView,mobileApply,freeExchange,recordFreeExchange,customView,customApply,discardProposal,customSetting,relationshipContext,customConfig};
