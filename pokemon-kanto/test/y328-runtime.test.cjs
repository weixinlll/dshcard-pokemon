'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {createExtensionRuntime} = require('../y328-runtime.cjs');

function fixture(host={}) {
  let variables = {stat_data:{宝可梦:{设置:{mobileEnabled:true,relationshipSystemEnabled:true},
    关系好感:{characters:{nessa:{affection:20,appliedEvents:[]}}}}}};
  const head = {turn:4,textVersion:'v4',settled:true,busy:false,generating:false,settling:false};
  const handlers = new Map();
  const T = {
    getTurnState:async()=>head,
    getTurn:async()=>structuredClone(variables),
    setVariables:async({variables:next})=>{variables=structuredClone(next);},
    handle:(name,fn)=>handlers.set(name,fn),
    ...host,
  };
  createExtensionRuntime(T,'test').register();
  const call = async(route,args={}) => handlers.get('test/'+route)({gameId:'g',...args});
  return {call,variables:()=>variables,handlers,head};
}

test('the model selected from the Tavern catalog reaches the background battle task',async()=>{
  const {modelOptions,validateModel}=require('../ai-models.cjs');
  const {ask}=require('../battle-ai.cjs');
  const current={provider:'p',model:'default'};
  const selection={provider:'p',model:'battle'};
  const T={taskModels:async()=>({catalog:[{provider:'p',models:[{id:'battle'}]}],background:current}),
    member:()=>()=>{},runTask:async request=>{
      assert.deepEqual(request.selection,selection);
      return {text:'{"choice":"move 1"}'};
    }};
  assert.deepEqual((await modelOptions(T,'g')).current,current);
  const modelSelection=await validateModel(T,'g',selection);
  const reply=await ask(T,'g',{modelSelection,observation:{options:['move 1']}},'plan');
  assert.equal(reply?.choice,'move 1');
});

test('mobile mutations require the latest complete variable snapshot',async()=>{
  const f=fixture();
  const initial=await f.call('mobile-state');
  assert.equal(initial.ok,true);
  assert(initial.data.expected.variablesHash);
  const stale=structuredClone(initial.data.expected);
  const first=await f.call('mobile-action',{expected:initial.data.expected,action:'call',payload:{personId:'nessa'}});
  assert.equal(first.ok,true,first.error);
  const second=await f.call('mobile-action',{expected:stale,action:'call',payload:{personId:'nessa'}});
  assert.equal(second.ok,false);
  assert.match(second.error,/存档已更新/);
});

test('a phone change survives a simultaneous stage settings save',async()=>{
  const plugin=await import('../index.mjs');
  let variables=require('../mvu.cjs').createInitialMvu(7);
  const world=variables.stat_data.宝可梦;
  world.战斗.状态='finished';
  world.遭遇=null;
  world.设置.mobileEnabled=true;
  const head={turn:4,textVersion:'v4',settled:true};
  const routes=new Map(), started=Promise.withResolvers(), release=Promise.withResolvers();
  let writes=0;
  plugin.apply({tavern:{
    apiVersion:4,capabilities:{mvuSettlementProvider:1},mvuSettlementProvider(){},onTurnSettled(){},
    handle:(name,fn)=>routes.set(name,fn),getTurnState:async()=>head,
    getTurn:async()=>({...head,variables:structuredClone(variables)}),
    setVariables:async({variables:next})=>{
      if(++writes===1){started.resolve();await release.promise;}
      variables=structuredClone(next);
    },
  }});
  const call=(name,args={})=>routes.get(plugin.name+'/'+name)({gameId:'combined',...args});
  const {data:{expected}}=await call('mobile-state');
  const mobile=call('mobile-setting',{key:'mobileEnabled',value:false,expected});
  await started.promise;
  const stage=call('settings',{battleText:false,view:'stage',...head});
  await new Promise(resolve=>setImmediate(resolve));
  release.resolve();
  const [phoneResult]=await Promise.all([mobile,stage]);
  assert.equal(phoneResult.ok,true,phoneResult.error);
  assert.equal(variables.stat_data.宝可梦.设置.mobileEnabled,false);
  assert.equal(variables.stat_data.宝可梦.设置.battleText,false);
});

test('free phone chat uses DSHT and continues inside a video call',async()=>{
  const requests=[];
  let disposed=0;
  const f=fixture({
    member:member=>{assert.deepEqual(member.tools,[]);return ()=>disposed++;},
    runTask:async request=>{
      assert.deepEqual(request.tools,[]);
      requests.push(JSON.parse(request.prompt));
      return {text:JSON.stringify({text:'我看见海面上的灯了。'})};
    },
  });
  let {data:view}=await f.call('mobile-state');
  const act=async(route,args)=>{
    const result=await f.call(route,{...args,expected:view.expected});
    assert.equal(result.ok,true,result.error);
    return (view=result.data);
  };
  const locked=await f.call('mobile-action',{action:'video-call',payload:{personId:'nessa'},expected:view.expected});
  assert.match(locked.error,/视频通话/);
  const text='码头灯塔今晚几点亮？';
  const before=view.expected.variablesHash;
  await act('mobile-exchange',{action:'message',payload:{personId:'nessa',text}});
  assert.equal(requests[0].玩家原话,text);
  assert.equal(requests[0].方式,'留言');
  assert.notEqual(view.expected.variablesHash,before);
  const contact=()=>view.contacts.find(row=>row.id==='nessa');
  assert.equal(contact().bond,3);
  assert.equal(contact().canVideo,true);
  await act('mobile-action',{action:'video-call',payload:{personId:'nessa'}});
  assert.equal(view.activeCall.status,'active');
  assert.equal(view.activeCall.kind,'video');
  assert.equal(contact().bond,3);
  await act('mobile-exchange',{action:'call-reply',payload:{callId:view.activeCall.callId,text:'那是你吗？'}});
  assert.deepEqual(requests[1].近期对话,[[text,'我看见海面上的灯了。']]);
  assert.equal(requests[1].方式,'视频');
  assert.equal(view.activeCall.text,'我看见海面上的灯了。');
  assert.equal(contact().bond,4);
  assert.equal(f.variables().stat_data.宝可梦.关系好感.characters.nessa.affection,20);
  assert.equal(f.variables().stat_data.宝可梦.手机.messages.length,2);
  assert.equal(disposed,2);
});

test('a phone reply cannot overwrite a new turn while DSHT is generating',async()=>{
  const f=fixture({
    member:()=>()=>{},
    runTask:async()=>{
      f.head.turn+=1;
      return {text:'{"text":"下次海边见。"}'};
    },
  });
  const {data:view}=await f.call('mobile-state');
  const result=await f.call('mobile-exchange',{action:'message',payload:{personId:'nessa',text:'晚上见'},expected:view.expected});
  assert.match(result.error,/对话期间存档已变化/);
  assert.equal(f.variables().stat_data.宝可梦.手机,undefined);
});

test('phone replies keep unrelated saves and reject an intervening reply from the same contact',async()=>{
  const generated=[Promise.withResolvers(),Promise.withResolvers()];
  const started=Promise.withResolvers();
  let requests=0;
  const f=fixture({member:()=>()=>{},runTask:()=>{
    const result=generated[requests++];
    if(requests===2)started.resolve();
    return result.promise;
  }});
  const {data:{expected}}=await f.call('mobile-state');
  const send=text=>f.call('mobile-exchange',{action:'message',payload:{personId:'nessa',text},expected});
  const first=send('在码头等你'), second=send('记得带雨伞');
  await started.promise;
  const setting=await f.call('mobile-setting',{expected,key:'phoneOpenCalls',value:true});
  assert.equal(setting.ok,true,setting.error);
  generated[0].resolve({text:'{"text":"等我一会儿。"}'});
  const reply=await first;
  assert.equal(reply.ok,true,reply.error);
  generated[1].resolve({text:'{"text":"我带伞了。"}'});
  assert.match((await second).error,/联系人的对话已变化/);
  const world=f.variables().stat_data.宝可梦;
  assert.equal(world.设置.phoneOpenCalls,true);
  assert.deepEqual(world.手机.messages.map(row=>row.text),['在码头等你']);
});

test('online rematch reuses the story team and preserves campaign resources',()=>{
  const mvu=require('../mvu.cjs');
  const {KantoGame}=require('../engine.cjs');
  const adapters=require('../y328-adapters.cjs');
  let variables=mvu.ensureMvuDefaults(mvu.createInitialMvu());
  let world=adapters.worldOf(variables);
  Object.assign(world.剧情,{初始御三家已选:true,首只伙伴待获得:false});
  world.设置.mobileEnabled=true;
  world.队伍=[mvu.makeMon(7,18,'starter')];
  world.遭遇={类型:'trainer',训练家:'小霞',singleBattle:true,队伍:[mvu.makeMon(120,14,'misty-staryu')]};
  world.战斗.状态='pending';
  const game=new KantoGame();
  const fight=mvu.startFromMvu(game,variables);
  const storyTeam=fight.sides[1].team;
  world.战斗.状态='finished';
  world.关系好感={characters:{misty:{affection:50,appliedEvents:[]}}};
  assert.throws(()=>adapters.mobileApply(world,'online-battle',{personId:'misty'},3),/好感/);
  world.关系好感.characters.misty.affection=60;
  adapters.mobileApply(world,'online-battle',{personId:'misty'},3);
  world.设置.battleRules='mono-fire';
  const preview=mvu.worldView(variables,{stageOnly:true});
  assert.equal(preview.battleRule.id,'standard');
  assert.equal(preview.battleLineup,undefined);
  const before=structuredClone({party:world.队伍,bag:world.背包.物品,money:world.训练家.金钱,badges:world.训练家.徽章});
  const rematch=mvu.startFromMvu(game,variables);
  assert.deepEqual(rematch.sides[1].team,storyTeam);
  const record=game.battles.get(rematch.id);
  record.battle.p1.pokemon[0].hp=1;
  record.battle.win(record.battle.p1);
  variables=mvu.applyBattleResult(variables,record,{storyTurn:3});
  world=adapters.worldOf(variables);
  assert.equal(world.战斗.结果,'win');
  assert.deepEqual({party:world.队伍,bag:world.背包.物品,money:world.训练家.金钱,badges:world.训练家.徽章},before);
});

test('赛后第一次交换号码的联系人可以在线重用已经交过手的队伍',()=>{
  const mvu=require('../mvu.cjs'),adapters=require('../y328-adapters.cjs');
  const world=adapters.worldOf(mvu.createInitialMvu());
  Object.assign(world.剧情,{初始御三家已选:true,首只伙伴待获得:false});
  world.设置.mobileEnabled=true;
  world.战斗.状态='finished';
  world.队伍=[mvu.makeMon(7,10,'starter')];
  require('../phone-battles.cjs').remember(world,{
    类型:'trainer',训练家:'阿澄',队伍:[mvu.makeMon(121,10,'azumi-starmie')],
  },false);
  const people=require('../phone-encounters.cjs');
  for(let turn=1;turn<=6;turn++)people.meet(world,{name:'阿澄',id:'azumi'},turn);
  const contact=adapters.mobileView(world).contacts.find(row=>row.name==='巡护员·阿澄');
  assert(contact.online.ready);
  adapters.mobileApply(world,'online-battle',{personId:contact.id},7);
  assert.deepEqual(world.遭遇.队伍.map(mon=>[mon.昵称,mon.等级]),[['宝石海星',10]]);
});

test('只有旁白点名的对手也会进入手机，并沿用实际交手的队伍',()=>{
  const mvu=require('../mvu.cjs'),adapters=require('../y328-adapters.cjs');
  const story=require('../story-runtime.cjs'),{KantoGame}=require('../engine.cjs');
  let variables=mvu.createInitialMvu(7);
  let world=adapters.worldOf(variables);
  Object.assign(world.剧情,{初始御三家已选:true,首只伙伴待获得:false});
  Object.assign(world.地图,{节点:'vermilion',地点:'枯叶市',轮次:7});
  world.战斗.状态='finished';
  world.遭遇=null;
  world.设置.mobileEnabled=true;
  const prose='梁澈的队伍是海星星和宝石海星。梁澈指挥海星星迎战。';
  variables=story.reconcileEncounterOffer(variables,'我站到对战线边。',prose,8,'v8');
  const offer=adapters.worldOf(variables).剧情.遭遇邀约;
  variables=story.acceptEncounterOffer(variables,offer.id,8,'v8');
  world=adapters.worldOf(variables);
  const game=new KantoGame();
  const first=mvu.startFromMvu(game,variables,{storyTurn:8});
  const contact=adapters.mobileView(world).contacts.find(row=>row.name==='梁澈');
  assert.equal(contact.bond,1);
  assert.equal(contact.online.ready,false);
  const fight=game.battles.get(first.id);
  fight.battle.win(fight.battle.p1);
  variables=mvu.applyBattleResult(variables,fight,{storyTurn:8});
  world=adapters.worldOf(variables);
  for(let turn=9;turn<=13;turn++){
    const exchange=adapters.freeExchange(world,'message',{personId:contact.id,text:'下次到港口再切磋。'});
    adapters.recordFreeExchange(world,exchange,'到时见。',turn);
  }
  adapters.mobileApply(world,'online-battle',{personId:contact.id},14);
  assert.deepEqual(mvu.startFromMvu(game,variables).sides[1].team,first.sides[1].team);
});

test('extension read routes expose a version token without mutating',async()=>{
  const f=fixture();
  const before=JSON.stringify(f.variables());
  const response=await f.call('mobile-state');
  assert.equal(response.ok,true);
  assert(response.data.expected);
  assert.equal(response.data.contacts.find(row=>row.id==='nessa').canCall,true);
  assert.equal(JSON.stringify(f.variables()),before);
});

test('phone permission, dialogue, history and cancellation use one persisted call',async()=>{
  const f=fixture();
  const read=async()=> (await f.call('mobile-state')).data;
  let view=await read();
  const update=async(action,payload)=>{
    const reply=await f.call('mobile-action',{expected:view.expected,action,payload});
    assert.equal(reply.ok,true,reply.error);
    view=reply.data;
  };
  const open=await f.call('mobile-setting',{expected:view.expected,key:'phoneOpenCalls',value:true});
  assert.equal(open.ok,true,open.error);
  view=open.data;
  await update('call',{personId:'misty'});
  const callId=view.activeCall.callId;
  await update('answer-call',{callId});
  assert.match(view.activeCall.text,/道馆/);
  await update('hangup-call',{callId});
  assert.equal(view.history[0].status,'ended');
  assert.match(view.history[0].text,/道馆/);
  await update('call',{personId:'sabrina'});
  await update('cancel-call',{callId:view.activeCall.callId});
  assert.equal(view.history[0].status,'cancelled');
  assert.equal(view.activeCall,null);
});

test('text proposals save, deduplicate and withdraw through public routes',async()=>{
  const f=fixture();
  let {data:view}=await f.call('custom-state');
  const apply=async(route,args)=>{
    const reply=await f.call(route,{...args,expected:view.expected});
    assert.equal(reply.ok,true,reply.error);
    return (view=reply.data);
  };
  await apply('custom-setting',{key:'enabled',value:true});
  await apply('custom-setting',{key:'moves',value:true});
  for(const kind of ['ability','move']){
    const payload={kind,value:'巡风：在风中辨识同伴的位置。'};
    await apply('custom-proposal',payload);
    const repeat=await f.call('custom-proposal',{...payload,expected:view.expected});
    assert.equal(repeat.ok,false);
    assert.match(repeat.error,/已经保存/);
    await apply('custom-discard',{proposalId:view.proposals[0].proposalId});
    assert.equal(view.proposals.length,0);
  }
});

test('lore queries use the offline index and load the save only for a biography',async()=>{
  let reads=0;
  const world={剧情:{对战阵容:{misty:{队伍:[{昵称:'海星星',等级:14}]}}}};
  require('../phone-battles.cjs').remember(world,{
    类型:'trainer',训练家:'超能力者（女）',队伍:[{昵称:'宝石海星',等级:20}],
  },false);
  const f=fixture({getTurn:async()=>{
    reads++;
    return {stat_data:{宝可梦:world}};
  }});
  const response=await f.call('lore',{action:'read',query:'#0025'});
  assert.equal(response.ok,true,response.error);
  assert.equal(response.data.status,'found');
  const found=await f.call('lore',{action:'search',kind:'species',query:'皮卡丘'});
  assert.match(found.data.results[0].title,/皮卡丘/);
  assert.equal(reads,0);
  const misty=await f.call('lore',{action:'read',kind:'person',query:'小霞'});
  assert.deepEqual(misty.data.results[0].lastTeam,[{name:'海星星',level:14}]);
  assert(misty.data.results[0].rosters.some(stage=>stage.teams.some(team=>team.members.some(mon=>mon.speciesId===120))));
  assert.equal(reads,1);
  const psychic=await f.call('lore',{action:'read',kind:'person',query:'超能力者（女）'});
  assert.deepEqual(psychic.data.results[0].lastTeam,[{name:'宝石海星',level:20}]);
  assert.equal(psychic.data.results[0].rosters[0].teams[0].members[0].name,'拉鲁拉丝');
});

test('a real authored choice records affection only when enabled',()=>{
  const events=require('../kanto-story-events.cjs');
  const world=require('../mvu.cjs').createInitialMvu().stat_data.宝可梦;
  Object.assign(world.地图,{节点:'vermilion',轮次:8});
  world.剧情.初始御三家已选=true;
  world.战斗.状态='finished';
  const advance=()=>events.apply(world,'kanto-story-event',{
    eventId:'vermilion-butterfree-migration',choiceId:'clear-the-cable',
  },{storyTurn:8});
  assert.equal(advance().关系好感,undefined);
  world.设置={...world.设置,relationshipSystemEnabled:true};
  assert.deepEqual(advance().关系好感.characters.misty,{
    affection:10,appliedEvents:['kanto:vermilion-butterfree-migration:watch-the-tide'],
  });
});
