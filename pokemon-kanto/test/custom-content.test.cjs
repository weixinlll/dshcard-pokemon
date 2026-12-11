'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../custom-content.cjs');

const enabled = () => structuredClone(content.DEFAULT_CONFIG);
const noEffects = () => ({...enabled(),enabled:true,customMoves:{...enabled().customMoves,enabled:true}});
const effects = () => ({...noEffects(),customMoves:{...noEffects().customMoves,effectsEnabled:true}});
const ability = {id:'tidal-heart',name:'潮汐心',description:'水面战斗时更从容。',rating:3,proposedBy:'model'};
const move = (changes = {}) => ({id:'moon-ripple',name:'月涟漪',type:'water',category:'special',description:'让月光随水波散开。',power:70,accuracy:95,maxPp:10,priority:0,criticalHitStage:0,effect:{kind:'none'},proposedBy:'player',...changes});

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
  assert.equal(content.propose(content.createState(),'ability',ability).reason,'DISABLED');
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
  assert.equal(content.validateMove(move({effect:{kind:'status',status:'par',chancePercent:31,target:'normal'}}),effects()).ok,false);
  assert.equal(content.validateMove(move({effect:{kind:'heal',healingPercent:51,target:'self'}}),effects()).ok,false);
  assert.equal(content.validateMove(move({effect:{kind:'stat',stat:'attack',stages:7,target:'normal'}}),effects()).ok,false);
  assert.equal(content.validateAbility({...ability,rating:6},config).reason,'INVALID_ABILITY');
});

test('批准需确定性代码复核，战斗效果需批准、开关与未消费事件', () => {
  const config = effects();
  const effect = move({effect:{kind:'status',status:'par',chancePercent:20,target:'normal'}});
  const state = approve(config,'move',effect);
  assert.equal(content.isApproved(state,'move',effect.id),true);
  assert.equal(content.battleEffect(state,effect.id,{config:noEffects(),gameId:'g',eventId:'battle:1:round:1'}).reason,'EFFECTS_DISABLED');
  const used = content.battleEffect(state,effect.id,{config,gameId:'g',eventId:'battle:1:round:1'});
  assert.equal(used.ok,true);
  assert.equal(content.battleEffect(used.state,effect.id,{config,gameId:'g',eventId:'battle:1:round:1'}).reason,'STALE_EVENT');
  assert.equal(content.battleEffect(state,effect.id,{config,gameId:'g',eventId:'other'}).ok,false);
  const legalState = approve(config,'move',move({effect:{kind:'heal',healingPercent:50,target:'self'}}));
  assert.equal(content.battleEffect(legalState,move().id,{config,gameId:'g',eventId:'battle:2:round:1'}).ok,true);
});

test('DSHT 默认关闭；启用后无工具、短prompt、JSON校验、超时和失败回退', async t => {
  assert.equal((await content.runTaskInterface({runTask(){assert.fail('不应调用');}})).reason,'DISABLED');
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
  assert.equal((await content.runTaskInterface({__customContentDshtEnabled:true}, {fallback:()=>({text:'无接口回退'})})).text,'无接口回退');
  assert.equal((await content.runTaskInterface({__customContentDshtEnabled:true}, {kind:'dialogue',payload:{text:'x'.repeat(5000)},fallback:()=>({text:'超长回退'})})).reason,'PROMPT_TOO_LONG');
});

test('DSHT 自定义内容输出仍只是提案，不能绕过批准', async () => {
  const result = await content.runTaskInterface({__customContentDshtEnabled:true,runTask(){return {text:JSON.stringify({...move(),proposedBy:'model'})};}}, {kind:'move',config:noEffects()});
  assert.equal(result.reason,'GENERATED');
  assert.equal(content.isApproved(content.createState(),'move',result.proposal.id),false);
  assert.equal(result.json.proposedBy,'model');
  const proposal = content.propose(content.createState(),'move',result.proposal,{config:noEffects()});
  assert.equal(proposal.reason,'PENDING_REVIEW');
});
