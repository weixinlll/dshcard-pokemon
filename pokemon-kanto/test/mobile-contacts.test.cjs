'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {existsSync} = require('node:fs');
const {join} = require('node:path');
const content = require('../custom-content.cjs');
const relationships = require('../relationships.cjs');
const mobile = require('../mobile-contacts.cjs');

const enabled = () => structuredClone(content.DEFAULT_CONFIG);
const noEffects = () => ({...enabled(),enabled:true,customMoves:{...enabled().customMoves,enabled:true}});
const effects = () => ({...noEffects(),customMoves:{...noEffects().customMoves,effectsEnabled:true}});
const ability = {id:'tidal-heart',name:'潮汐心',description:'水面战斗时更从容。',rating:3,proposedBy:'model'};
const move = (changes = {}) => ({id:'moon-ripple',name:'月涟漪',type:'water',category:'special',description:'让月光随水波散开。',power:70,accuracy:95,maxPp:10,priority:0,criticalHitStage:0,effect:{kind:'none'},proposedBy:'player',...changes});
const enabledRelationships = {enabled:true,limits:{min:0,max:100,delta:20,eventIdChars:160}};

function approve(config, type, proposal) {
  const pending = content.propose(content.createState(),type,proposal,{config});
  assert.equal(pending.ok,true);
  return content.approve(pending.state,pending.proposal.proposalId,{config,approvedBy:'code'}).state;
}

test('默认配置与状态：所有开关关闭，模型没有直接批准通道', () => {
  const config = content.normalizeConfig();
  assert.equal(config.enabled,false);
  assert.equal(config.customMoves.enabled,false);
  assert.equal(config.customMoves.effectsEnabled,false);
  assert.equal(content.stateStatus(content.createState(),config).enabled,false);
  const p = content.propose(content.createState(),'ability',ability);
  assert.equal(p.reason,'DISABLED');
  const on = content.propose(content.createState(),'move',move(),{config:noEffects()});
  assert.equal(on.ok,true);
  assert.equal(content.approve(on.state,on.proposal.proposalId,{config:noEffects(),approvedBy:'model'}).reason,'UNAUTHORIZED_APPROVER');
  assert.equal(content.isApproved(on.state,'move',move().id),false);
});

test('非法数值、未知字段与禁用效果均被拒绝', () => {
  const config = noEffects();
  for (const changes of [{power:121},{power:-1},{power:70.5},{accuracy:101},{maxPp:21},{priority:4},{criticalHitStage:3},{type:'shadow'},{category:'magic'},{description:'x'.repeat(301)},{id:'../../bad'}]) {
    assert.equal(content.validateMove(move(changes),config).ok,false,JSON.stringify(changes));
  }
  assert.equal(content.validateMove(move({extra:'x'}),config).ok,false);
  assert.equal(content.validateMove(move({effect:{kind:'heal',healingPercent:50,target:'self'}}),config).ok,true);
  assert.equal(content.propose(content.createState(),'move',move({effect:{kind:'heal',healingPercent:50,target:'self'}}),{config}).reason,'EFFECTS_DISABLED');
  const numericEffect = move({effect:{kind:'status',status:'par',chancePercent:31,target:'normal'}});
  assert.equal(content.validateMove(numericEffect,effects()).ok,false);
  assert.equal(content.validateMove(move({effect:{kind:'heal',healingPercent:51,target:'self'}}),effects()).ok,false);
  assert.equal(content.validateMove(move({effect:{kind:'stat',stat:'attack',stages:7,target:'normal'}}),effects()).ok,false);
  assert.equal(content.validateAbility({...ability,rating:6},config).reason,'INVALID_ABILITY');
});

test('批准需确定性代码复核，战斗效果需批准、开关与未消费事件', () => {
  const config = effects();
  const effect = move({effect:{kind:'status',status:'par',chancePercent:20,target:'normal'}});
  const state = approve(config,'move',effect);
  assert.equal(content.isApproved(state,'move',effect.id),true);
  const denied = content.battleEffect(state,effect.id,{config:noEffects(),gameId:'g',eventId:'battle:1:round:1'});
  assert.equal(denied.reason,'EFFECTS_DISABLED');
  const used = content.battleEffect(state,effect.id,{config,gameId:'g',eventId:'battle:1:round:1'});
  assert.equal(used.ok,true);
  assert.equal(content.battleEffect(used.state,effect.id,{config,gameId:'g',eventId:'battle:1:round:1'}).reason,'STALE_EVENT');
  assert.equal(content.battleEffect(state,effect.id,{config,gameId:'g',eventId:'other'}).ok,false);
  const legalState = approve(config,'move',move({effect:{kind:'heal',healingPercent:50,target:'self'}}));
  const legal = content.battleEffect(legalState,move().id,{config,gameId:'g',eventId:'battle:2:round:1'});
  assert.equal(legal.ok,true);
});

test('DSHT 默认关闭；启用后无工具、短prompt、JSON校验、超时和失败回退', async t => {
  const disabled = await content.runTaskInterface({runTask(){assert.fail('不应调用');}});
  assert.equal(disabled.reason,'DISABLED');
  let taskArgs;
  const generated = await content.runTaskInterface({__customContentDshtEnabled:true,member(){return 'text-member';},runTask(args){taskArgs=args;return {text:'```json\n{"text":"今晚一起看水吗？"}\n```'};}}, {kind:'dialogue',payload:{},fallback:()=>({text:'安全回退'})});
  assert.equal(generated.reason,'GENERATED');
  assert.deepEqual(taskArgs.tools,[]);
  assert.ok(taskArgs.prompt.length < 4000);
  const invalid = await content.runTaskInterface({__customContentDshtEnabled:true,runTask(){return {text:'{"status":"won"}'};}}, {kind:'dialogue',fallback:()=>({text:'安全回退'})});
  assert.equal(invalid.reason,'FALLBACK');
  assert.equal(invalid.text,'安全回退');
  // Node 22 can exit while the production deadline is unref'ed and the stub has no I/O.
  const keepAlive = setTimeout(() => {},1000);
  t.after(() => clearTimeout(keepAlive));
  const timeout = await content.runTaskInterface({__customContentDshtEnabled:true,runTask(){return new Promise(()=>{});}}, {kind:'dialogue',timeoutMs:100,fallback:()=>({text:'超时回退'})});
  assert.equal(timeout.reason,'FALLBACK');
  assert.equal(timeout.text,'超时回退');
  const absent = await content.runTaskInterface({__customContentDshtEnabled:true}, {fallback:()=>({text:'无接口回退'})});
  assert.equal(absent.text,'无接口回退');
  const tooLong = await content.runTaskInterface({__customContentDshtEnabled:true}, {kind:'dialogue',payload:{text:'x'.repeat(5000)},fallback:()=>({text:'超长回退'})});
  assert.equal(tooLong.reason,'PROMPT_TOO_LONG');
});

test('好感仅由事件ID结算：正文重复、事件重复不重复加值', () => {
  const settings = enabledRelationships;
  const event = {eventId:'story:misty:gift:1',characterId:'misty',delta:20};
  const first = relationships.apply(undefined,event,{settings});
  assert.equal(first.ok,true);
  assert.equal(first.affection,20);
  const duplicate = relationships.apply(first.profile,{...event,storyText:'同一句正文。'.repeat(20)},{settings});
  assert.equal(duplicate.reason,'DUPLICATE_EVENT');
  const other = relationships.apply(first.profile,{...event,eventId:'story:misty:gift:2',storyText:'同一句正文。'.repeat(20)},{settings});
  assert.equal(other.affection,40);
  const clamped = relationships.apply(other.profile,{...event,eventId:'story:misty:gift:3',delta:100},{settings});
  assert.equal(clamped.reason,'INVALID_EVENT');
  const disabled = relationships.apply(undefined,event);
  assert.equal(disabled.reason,'DISABLED');
});

test('六名角色使用随卡发布的头像，并保留姓名回退', () => {
  const phone = mobile.normalizeConfig();
  for (const id of relationships.CHARACTER_IDS) {
    const portrait = relationships.portraitFor(id);
    assert.equal(portrait.alt,relationships.NAMES[id]);
    assert.equal(portrait.src,`contact-portraits/${id}.webp`);
    assert.ok(existsSync(join(__dirname,'../assets/web',portrait.src)));
    assert.equal(relationships.portraitFor(id,{portraits:{[id]:phone.contacts[id].portrait}}).src,portrait.src);
  }
  assert.equal(relationships.portraitFor('iris',{portraits:{iris:''}}).src,null);
  assert.equal(relationships.portraitFor('iris').fallback,'梨花');
});

test('手机默认关闭，好感门槛与关系一致性阻止越权拨打', () => {
  assert.equal(mobile.normalizeConfig().enabled,false);
  const empty = mobile.createState();
  assert.equal(mobile.call(empty,'misty',{eventId:'call:1',outcome:'dialed'}).reason,'DISABLED');
  const profile = relationships.apply(undefined,{eventId:'bond:misty:1',characterId:'misty',delta:20},{settings:enabledRelationships}).profile;
  const on = mobile.createState({...mobile.DEFAULT_CONFIG,enabled:true});
  const state = mobile.syncRelationships(on,profile,{relationshipSettings:enabledRelationships}).state;
  assert.equal(mobile.call(state,'misty',{eventId:'call:1',outcome:'dialed'}).reason,'AFFECTION_LOCKED');
  const locked = mobile.call(state,'cynthia',{eventId:'call:1',outcome:'dialed'});
  assert.equal(locked.reason,'AFFECTION_LOCKED');
  const mismatch = mobile.call(state,'misty',{eventId:'call:1',outcome:'dialed'},{relationships:undefined});
  assert.equal(mismatch.reason,'RELATIONSHIP_MISMATCH');
  const allowedProfile = relationships.apply(profile,{eventId:'bond:misty:2',characterId:'misty',delta:20},{settings:enabledRelationships}).profile;
  const allowedState = mobile.syncRelationships(state,allowedProfile,{relationshipSettings:enabledRelationships}).state;
  assert.equal(mobile.call(allowedState,'misty',{eventId:'call:1',outcome:'dialed'}).reason,'DIALING');
});

test('手机状态迁移：拨号→通话→结束，忙线与未接、最近通话与历史', () => {
  const profile = relationships.apply(undefined,{eventId:'bond:nessa:1',characterId:'nessa',delta:20},{settings:enabledRelationships}).profile;
  const config = {...mobile.DEFAULT_CONFIG,enabled:true};
  let state = mobile.createState(config);
  state = mobile.syncRelationships(state,profile,{relationshipSettings:enabledRelationships}).state;
  let result = mobile.call(state,'nessa',{eventId:'call:nessa:1',outcome:'dialed',at:'2026-12-07T10:00:00.000Z'});
  assert.equal(result.reason,'DIALING');
  state = result.state;
  assert.equal(mobile.call(state,'nessa',{eventId:'call:nessa:2',outcome:'dialed'}).reason,'ACTIVE_CALL');
  result = mobile.updateCall(state,{eventId:'call:nessa:1:answer',callId:result.callId,action:'answer'});
  assert.equal(result.reason,'ACTIVE');
  state = result.state;
  result = mobile.updateCall(state,{eventId:'call:nessa:1:end',callId:result.callId,action:'hangup',text:'下次再一起对战。'});
  assert.equal(result.reason,'ENDED');
  state = result.state;
  assert.equal(state.activeCall,null);
  assert.equal(state.callHistory[0].text,'下次再一起对战。');
  assert.equal(state.recentCalls[0].status,'ended');
  assert.equal(mobile.updateCall(state,{eventId:'call:nessa:1:end2',callId:result.callId,action:'hangup'}).reason,'NO_ACTIVE_CALL');
  result = mobile.call(state,'nessa',{eventId:'call:nessa:2',outcome:'dialed'});
  assert.equal(result.ok,true);
  state = result.state;
  result = mobile.updateCall(state,{eventId:'call:nessa:2:missed',callId:result.callId,action:'missed'});
  assert.equal(result.reason,'MISSED');
  state = result.state;
  assert.equal(state.contacts.nessa.missedCalls,1);
  assert.equal(state.recentCalls[0].status,'missed');
  result = mobile.call(state,'nessa',{eventId:'call:nessa:3',busy:true});
  assert.equal(result.reason,'BUSY');
  state = result.state;
  assert.equal(state.recentCalls[0].status,'busy');
  assert.equal(mobile.call(state,'nessa',{eventId:'call:nessa:3',busy:true}).reason,'DUPLICATE_EVENT');
  assert.equal(mobile.missCall(state,'nessa',{eventId:'call:nessa:4',outcome:'missed'}).reason,'MISSED');
});
