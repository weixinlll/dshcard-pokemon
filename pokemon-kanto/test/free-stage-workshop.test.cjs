'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const mvu=require('../mvu.cjs');
const story=require('../story-runtime.cjs');
const actors=require('../y328-adapters.cjs');
const workshop=require('../workshop.cjs');
const {KantoGame,Battle,Dex}=require('../engine.cjs');
const worldOf=variables=>variables.stat_data.宝可梦;

function opening(){
  const variables=mvu.createInitialMvu();
  const world=worldOf(variables);
  Object.assign(world.剧情,{开局地点:'pallet-outdoors',开局模式:'free-stage',首只伙伴待获得:true});
  world.队伍=[];world.遭遇=null;world.战斗.状态='finished';
  return variables;
}

test('reopening a settled adventure reads the opening probe and stage from one turn snapshot',async()=>{
  const plugin=await import('../index.mjs');
  const variables=mvu.chooseStarter(opening(),4);
  const world=worldOf(variables);
  Object.assign(world.地图,{节点:'viridian',地点:'常青市',轮次:3});
  world.战斗.状态='finished';world.遭遇=null;
  const head={turn:3,textVersion:'viridian-3',settled:true};
  const handlers=new Map();
  let reads=0;
  plugin.apply({tavern:{
    apiVersion:4,capabilities:{mvuSettlementProvider:1},mvuSettlementProvider(){},onTurnSettled(){},
    handle:(name,fn)=>handlers.set(name,fn),getTurnState:async()=>head,
    getTurn:async()=>{reads++;return {...head,variables:structuredClone(variables)};},
    setVariables:async()=>assert.fail('Reopening the stage must not change the save'),
  }});
  const result=await handlers.get(plugin.name+'/native-state')({gameId:'resume-viridian',view:'opening-stage',compactStorage:true});
  assert.equal(reads,1);
  assert.equal(result.world.地图.节点,'viridian');
  assert.equal(result.world.队伍[0].图鉴编号,4);
  assert.equal(result.native.source.textVersion,head.textVersion);
});

test('空队伍可以略过研究所，在1号道路结伴并继续旅行',()=>{
  let variables=story.finishStoryAction(opening(),'前往1号道路',2);
  assert.equal(worldOf(variables).地图.节点,'route1');
  assert.equal(worldOf(variables).遭遇,null);
  assert.deepEqual(worldOf(variables).队伍,[]);
  variables=story.finishStoryAction(variables,'观察波波',3);
  assert.equal(worldOf(variables).剧情.野外初遇.speciesId,16);
  variables=story.finishStoryAction(variables,'在波波身旁坐一会儿',4);
  variables=story.finishStoryAction(variables,'邀请波波成为伙伴',5);
  assert.equal(worldOf(variables).队伍[0].昵称,'波波');
  assert.equal(worldOf(variables).剧情.初始伙伴来源,'field-bond');
  assert.equal(worldOf(variables).遭遇,null);
  assert.equal(worldOf(story.finishStoryAction(variables,'前往常青市',6)).地图.节点,'viridian');
});

test('经典研究所开局保留原场景，可出门、回来选伙伴并推迟邀战',()=>{
  const provider=require('../settlement-provider.cjs');
  let variables=provider.calculate({baselineVariables:opening(),input:'【自定义开局】\n路线：大木研究所\n姓名：青枝',
    turn:1,textVersion:'lab-1',storyText:'大木博士：选好再告诉我。'});
  let world=worldOf(variables);
  assert.equal(world.训练家.姓名,'青枝');
  assert.equal(require('../scene-context.cjs').sceneContext(world).sceneTag,'oak-lab');
  assert.match(world.剧情.剧场.对白,/小茂伸手按住盒角/u);
  assert.equal(world.遭遇,null);
  variables=mvu.theaterAction(variables,'free-opening',{step:'street',storyTurn:2});
  assert.equal(worldOf(variables).剧情.开局地点,'pallet-outdoors');
  variables=mvu.theaterAction(variables,'free-opening',{step:'lab',storyTurn:3});
  world=worldOf(variables);
  assert.equal(require('../opening-profile.cjs').waiting(world),false);
  const lab=mvu.theaterView(variables,{storyTurn:3}).theater;
  assert.match(lab.dialogue,/小茂伸手按住盒角/u);
  assert.equal(lab.options.filter(row=>row.id==='starter').length,3);
  assert(lab.options.some(row=>row.payload?.step==='street'));
  assert(!lab.options.some(row=>row.payload?.step==='lab'));
  variables=story.finishStoryAction(variables,'选择小火龙',4);
  world=worldOf(variables);
  assert.equal(world.队伍[0].图鉴编号,4);
  assert.equal(world.遭遇.训练家,'小茂');
  world=worldOf(story.finishStoryAction(variables,'先推迟小茂的约战',5));
  assert.equal(require('../scene-context.cjs').openingDuel(world),'deferred');
});

test('玩家要求的剧情研习写入招式位，存档恢复后实际出招和消耗PP',()=>{
  let variables=mvu.createInitialMvu(7);
  const start=worldOf(variables);
  start.剧情.初始御三家已选=true;
  start.战斗.状态='finished';start.遭遇=null;
  const prose='杰尼龟一次次调整节奏，终于掌握了雷羽。\n【研习成果】我为杰尼龟创造招式「雷羽」：电系特殊，威力65，命中率100%，30%麻痹。';
  assert.equal(worldOf(story.finishStoryAction(variables,'我在休息',2,{storyText:prose})).队伍[0].招式.some(row=>row.自创),false);
  variables=story.finishStoryAction(variables,'我和杰尼龟一起研习新招式「雷羽」',2,{storyText:prose});
  variables=story.finishStoryAction(variables,'我让杰尼龟吸收「蓄电」特性。',3);
  const world=worldOf(variables);
  const slot=world.队伍[0].招式.find(row=>row.自创?.name==='雷羽');
  assert(slot);
  assert.equal(slot.自创.chance,30);
  assert.equal(world.队伍[0].自创特性.source,'voltabsorb');
  Object.assign(world.地图,{节点:'route1',地点:'1号道路'});
  world.战斗={轮次:3,状态:'pending',结果:'',摘要:'',操作序号:0};
  world.遭遇={类型:'wild',训练家:'野生宝可梦',队伍:[mvu.makeMon(16,5,'wild-pidgey',{moves:['tackle']})]};
  const game=new KantoGame();
  const snapshot=mvu.startFromMvu(game,variables), record=game.battles.get(snapshot.id);
  const command=snapshot.request.moves.find(row=>row.id===slot.id);
  assert.equal(command.name,'雷羽');
  assert.equal(snapshot.sides[0].team[0].abilityId,'voltabsorb');
  assert.equal(Dex.moves.get(slot.id).exists,false);
  record.battle=Battle.fromJSON(JSON.stringify(record.battle.toJSON()),workshop.battleDex);
  const result=game.act({battleId:snapshot.id,choice:'move '+command.slot});
  assert(result.events.some(line=>line.startsWith('|move|')&&line.includes('|雷羽|')));
  assert(result.events.some(line=>line.startsWith('|-damage|p2')));
  assert.equal(result.sides[0].team[0].moves.find(row=>row.id===slot.id).pp,9);
});

test('剧情明确指定物理或治疗时，默认威力和恢复效果实际进入回合制',()=>{
  const provider=require('../settlement-provider.cjs');
  let variables=mvu.chooseStarter(mvu.createInitialMvu(),7);
  const start=worldOf(variables);
  start.战斗.状态='finished';start.遭遇=null;
  const settle=(input,turn)=>provider.calculate({baselineVariables:variables,input,turn,textVersion:'workshop-'+turn,
    storyText:'杰尼龟停下动作，看向训练家。'});
  variables=settle('我为杰尼龟创造招式「炎甲拳」：火系物理，95%命中，20%灼伤。',2);
  variables=settle('我为杰尼龟创造招式「缓泉」：水系变化，恢复体力。',3);
  variables=settle('我让杰尼龟吸收蓄电特性。',4);
  const world=worldOf(variables),mon=world.队伍[0];
  const attack=mon.招式.find(row=>row.自创?.name==='炎甲拳').自创;
  const heal=mon.招式.find(row=>row.自创?.name==='缓泉').自创;
  assert.deepEqual([attack.category,attack.power,attack.accuracy,attack.effect,attack.chance],['physical',55,95,'brn',20]);
  assert.deepEqual([heal.category,heal.effect,heal.target],['status','heal','self']);
  mon.当前HP=4;
  Object.assign(world.地图,{节点:'route1',地点:'1号道路'});
  world.战斗={轮次:4,状态:'pending',结果:'',摘要:'',操作序号:0};
  world.遭遇={类型:'wild',训练家:'野生宝可梦',队伍:[mvu.makeMon(25,5,'wild-pikachu',{moves:['thundershock']})]};
  const game=new KantoGame(),battle=mvu.startFromMvu(game,variables);
  const command=battle.request.moves.find(row=>row.id===heal.id);
  const result=game.act({battleId:battle.id,choice:'move '+command.slot});
  assert(result.events.some(line=>line.startsWith('|move|')&&line.includes('|缓泉|')));
  assert(result.events.some(line=>line.startsWith('|-heal|p1')&&line.includes('Volt Absorb')));
  assert(result.sides[0].team[0].hp>4+Math.floor(mon.能力值.hp/2));
});

test('新联系人随到访开通，消息和会面线索随手机存档',()=>{
  const world=worldOf(opening());
  assert.equal(actors.mobileView(world).contacts.length,18);
  assert.equal(actors.mobileView(world).contacts.find(row=>row.id==='joy').canCall,false);
  const moved=worldOf(story.finishStoryAction({stat_data:{宝可梦:world}},'前往常青市',2));
  const message=actors.mobileApply(moved,'message',{personId:'joy',topic:'meet'},2).messages.at(-1);
  assert.equal(message.name,'乔伊小姐');
  assert.equal(message.node,'viridian');
  const pinned=actors.mobileApply(moved,'pin',{id:message.id},2);
  assert.equal(pinned.pinned.node,'viridian');
  assert.equal(actors.mobileView(JSON.parse(JSON.stringify(moved))).messages.at(-1).id,message.id);
  const provider=require('../settlement-provider.cjs');
  const settled=provider.calculate({baselineVariables:{stat_data:{宝可梦:moved}},input:'我停下来听眼前的人说话。',
    turn:3,textVersion:'contact-3',storyText:'@bubble:|岚舟|平静|[下次来常青市，再一起走那条路。]\n> @bubble:|旧信里的小秋|平静|[我来过。]'});
  const saved=worldOf(JSON.parse(JSON.stringify(settled)));
  const contact=actors.mobileView(saved).contacts.find(row=>row.name==='岚舟');
  assert(contact?.canCall);
  assert(!actors.mobileView(saved).contacts.some(row=>row.name==='旧信里的小秋'));
  const call=actors.mobileApply(saved,'call',{personId:contact.id},3).activeCall;
  assert.equal(actors.mobileApply(saved,'answer-call',{callId:call.callId},3).activeCall.status,'active');
  const phone=require('../phone-encounters.cjs');
  phone.meet(saved,{name:'正辉',id:'bill'},4);
  const bill=actors.mobileView(saved).contacts.find(row=>row.id==='bill');
  assert.equal(bill.lastSeen,'常青市');
  assert.equal(bill.canCall,true);
  const meetup=actors.mobileApply(saved,'message',{personId:'bill',topic:'meet'},4).messages.at(-1);
  assert.equal(meetup.node,'route25');
  assert.match(meetup.reply,/二十五号道路/u);
});

test('已经有伙伴也能回家，舞台和手机使用同一个妈妈身份',()=>{
  const variables=story.finishStoryAction(opening(),'开局：从真新镇出发，带着杰尼龟。',2);
  const world=worldOf(variables);
  const home=mvu.theaterView(variables).theater.options.find(row=>row.payload?.step==='home');
  assert(home?.enabled);
  const visited=worldOf(mvu.theaterAction(variables,home.id,{...home.payload,storyTurn:2}));
  assert.match(visited.剧情.剧场.对白,/杰尼龟[\s\S]*妈妈：/u);
  assert.deepEqual(visited.战斗,world.战斗);
  assert.equal(visited.剧情.手机联系人.mom.actorId,'mother');
});

test('收录现场正文里的具名角色，不把电话、回忆或内心独白当成会面',()=>{
  const provider=require('../settlement-provider.cjs');
  const variables=provider.calculate({baselineVariables:opening(),input:'我到了桥头，停下来听他们说话。',turn:4,textVersion:'phone-meeting',
    storyText:[
      '你先看了一遍日记。', '@bubble:qiuyin|秋音||[桥已经修好了。]',
      '你合上日记，来到河堤。', '@bubble:sailor|河澄||[从石阶下去，别踩浮木。]',
      '**宁低声说**：“等我拴好船。”', '你在石阶边遇见了「绘图员岑雨」。',
      '@bubble:lance|渡||[我刚从联盟回来。]', '@bubble:xiaowan|小晚||[*我还是不要开口。*]',
    ].join('\n')});
  const world=worldOf(variables),phone=require('../phone-encounters.cjs');
  const contacts=actors.mobileView(world).contacts;
  assert.deepEqual(contacts.filter(row=>row.metTurn===4).map(row=>row.name).sort(),['宁','河澄','绘图员岑雨','阿渡'].sort());
  const contact=contacts.find(row=>row.name==='河澄');
  assert.equal(world.剧情.手机联系人[contact.id].actorId,'sailor');
  const call=actors.mobileApply(world,'call',{personId:contact.id},4).activeCall;
  assert.equal(actors.mobileApply(world,'answer-call',{callId:call.callId},4).activeCall.name,'河澄');
  const introduced=contacts.find(row=>row.name==='绘图员岑雨');
  assert.equal(introduced.canCall,false);
  phone.remember(world,'绘图员岑雨：“这回画完了，欢迎你来看。”',5);
  assert.equal(actors.mobileView(world).contacts.find(row=>row.id===introduced.id).canCall,true);
  phone.remember(world,'@bubble:sailor|河澄||[听得清吗？]',5,{input:'我打开手机，继续和河澄聊刚才的话题。'});
  assert.equal(world.剧情.手机联系人[contact.id].turn,4);
});

test('开局输入经官方结算带入自定义人物、地图节点与同行伙伴',()=>{
  const provider=require('../settlement-provider.cjs');
  const baseline=opening();
  const input='【自定义开局】\n姓名：青枝\n身份：走访各地的绘图师\n地点：旧水闸\n地图落点：华蓝市\n伙伴：伊布\n昵称：尺子\n闪光：是\n场景：我蹲在水边画地图。';
  const result=provider.calculate({baselineVariables:baseline,input,turn:2,textVersion:'opening-2',
    storyText:'你在水边摊开地图。\n@bubble:|见习船工阿澄|平静|[等水位降下来，我带你看旧水闸。]'});
  const world=worldOf(result);
  assert.equal(world.地图.节点,'cerulean');
  assert.equal(world.地图.地点,'旧水闸');
  assert.equal(world.训练家.身份,'走访各地的绘图师');
  const contact=actors.mobileView(world).contacts.find(row=>row.name==='见习船工阿澄');
  assert.equal(contact.place,'旧水闸');
  assert.equal(actors.mobileApply(world,'message',{personId:contact.id,topic:'meet'},2).messages.at(-1).node,'cerulean');
  assert.deepEqual(world.队伍.map(mon=>[mon.图鉴编号,mon.昵称,mon.等级,mon.闪光]),[[133,'尺子',5,true]]);
  assert.equal(world.遭遇,null);
  assert.equal(require('../presentation.cjs').presentation(world).scene.sceneTag,'downtown-alt');
  const creator=require('../creator.cjs');
  const edited=worldOf(creator.apply(result,{settled:true,turn:2},{name:'青枝',identity:'水路测绘员',place:'华蓝市',
    gender:'unspecified',stage:'新晋训练家',battleMode:'mixed'}));
  assert.equal(edited.训练家.身份,'水路测绘员');
  assert.equal(edited.队伍[0].昵称,'尺子');
  assert.equal(edited.地图.节点,'cerulean');
  assert.equal(worldOf(baseline).队伍.length,0);
});

test('华蓝市自选开局可以先挑战小霞，路人和道馆按出战伙伴等级匹配',()=>{
  const provider=require('../settlement-provider.cjs');
  const baseline=provider.calculate({baselineVariables:opening(),input:'开局：从华蓝市出发，带着杰尼龟。',turn:2,textVersion:'cerulean-gym',storyText:'你在桥边看水。'});
  const world=worldOf(baseline);
  assert.equal(world.地图.节点,'cerulean');
  const option=mvu.theaterView(baseline).theater.options.find(row=>row.id==='challenge-gym');
  assert(option?.enabled);
  const rival=worldOf(mvu.theaterAction(baseline,'challenge-gym',option.payload)).遭遇;
  assert.equal(rival.训练家,'小霞');
  assert.deepEqual(rival.队伍.map(mon=>mon.图鉴编号),[120,121]);
  assert.equal(Math.max(...rival.队伍.map(mon=>mon.等级)),world.队伍[0].等级);
  const route=worldOf(mvu.theaterAction(baseline,'trainer-battle',{trainerName:'捕虫少年'})).遭遇;
  assert(route.队伍.every(mon=>[10,13].includes(mon.图鉴编号)));
  const joy=worldOf(story.finishStoryAction(baseline,'我邀请乔伊小姐进行一场友谊对战。',3)).遭遇;
  assert.equal(joy?.队伍[0]?.图鉴编号,175);
  world.设置.对手难度='hard';
  world.队伍[0]=mvu.makeMon(7,10,world.队伍[0].uid);
  const harder=worldOf(mvu.theaterAction(baseline,'trainer-battle',{trainerName:'捕虫少年'})).遭遇;
  assert.deepEqual(harder.队伍.map(mon=>mon.图鉴编号),[167,283]);
  world.队伍[0]=mvu.makeMon(7,40,world.队伍[0].uid);
  const veteran=worldOf(mvu.theaterAction(baseline,'trainer-battle',{trainerName:'捕虫少年'})).遭遇;
  assert.deepEqual(veteran.队伍.map(mon=>mon.图鉴编号),[168,284,214]);
});

test('金黄市开局用自由输入约战，超能力者按难度和进度换队',()=>{
  const provider=require('../settlement-provider.cjs');
  const baseline=provider.calculate({baselineVariables:opening(),input:'开局：从金黄市出发，带着杰尼龟。',turn:2,textVersion:'saffron-start',storyText:'你走出金黄市的车站。'});
  const world=worldOf(baseline);
  const invite=()=>worldOf(story.finishStoryAction(baseline,'我邀请女性超能力者切磋。',3)).遭遇;
  const first=invite();
  assert.equal(first.训练家,'超能力者（女）');
  assert.deepEqual(first.队伍.map(mon=>[mon.图鉴编号,mon.等级]),[[280,5]]);
  world.设置.对手难度='hard';
  world.队伍[0]=mvu.makeMon(9,40,world.队伍[0].uid);
  const veteran=invite();
  assert.deepEqual(veteran.队伍.map(mon=>mon.图鉴编号),[282,326,124]);
  assert(Math.abs(Math.max(...veteran.队伍.map(mon=>mon.等级))-40)<=2);
});

test('剧情邀战保留已登场的首发、自成队形的名单顺序及单打约定',()=>{
  const provider=require('../settlement-provider.cjs');
  const variables=provider.calculate({baselineVariables:opening(),input:'开局：从金黄市出发，带着杰尼龟。',turn:2,textVersion:'saffron',storyText:'你到达金黄市。'});
  const world=worldOf(variables);
  world.设置.对手难度='hard';
  world.设置.battleMode='doubles';
  world.队伍[0]=mvu.makeMon(9,40,world.队伍[0].uid);
  const lead='超能力者（女）派出宝石海星。\n@bubble:psychic_f|超能力者（女）|平静|[这次先不用双打，和我来一场单打切磋吧。]';
  const settled=provider.calculate({baselineVariables:variables,input:'我在车站休息片刻。',storyText:lead,turn:3,textVersion:'lead'});
  const offer=worldOf(settled).剧情.遭遇邀约;
  const accepted=story.acceptEncounterOffer(settled,offer.id,3,'lead');
  const encounter=worldOf(accepted).遭遇;
  assert.deepEqual(encounter.队伍.map(mon=>mon.图鉴编号),[121,282,326,124]);
  assert(encounter.队伍[1].招式.some(move=>move.id==='lightscreen'));
  const battle=mvu.startFromMvu(new KantoGame(),accepted);
  assert.equal(battle.sides[1].team[0].name,'宝石海星');
  assert.equal(battle.doubleBattle,false);
  const full='@bubble:psychic_f|超能力者（女）|平静|[我的阵容是宝石海星和拉鲁拉丝。和我来一场单打切磋吧。]';
  const fullOffer=worldOf(story.reconcileEncounterOffer(variables,'我在车站等。',full,3,'full')).剧情.遭遇邀约;
  assert.deepEqual(fullOffer.遭遇.队伍.map(mon=>mon.图鉴编号),[121,280]);
  const direct=story.finishStoryAction(variables,'我邀请女性超能力者单打切磋。',3,{storyText:'超能力者（女）的队伍是宝石海星。'});
  assert.deepEqual(worldOf(direct).遭遇.队伍.map(mon=>mon.图鉴编号),[121]);
  const doubles=lead.replace('这次先不用双打，和我来一场单打','和我来一场双打');
  const doublesOffer=worldOf(story.reconcileEncounterOffer(variables,'我在车站等。',doubles,3,'doubles')).剧情.遭遇邀约;
  assert.equal(doublesOffer.遭遇.singleBattle,true);
});

test('正文首领邀战沿用难度阵容，并允许正文指定完整名单',()=>{
  const profiles=require('../boss-profiles.cjs');
  const baseline=story.finishStoryAction(opening(),'开局：从枯叶市出发，带着杰尼龟。',2);
  worldOf(baseline).队伍[0]=mvu.makeMon(7,24,'starter');
  function accept(name,difficulty,roster=''){
    const variables=structuredClone(baseline);
    worldOf(variables).设置.对手难度=difficulty;
    const prose='@bubble:trainer|'+name+'|平静|['+roster+'和我来一场单打切磋吧。]';
    const offered=story.reconcileEncounterOffer(variables,'我走到对战场边。',prose,3,'boss-offer');
    return story.acceptEncounterOffer(offered,worldOf(offered).剧情.遭遇邀约.id,3,'boss-offer');
  }
  const easy=worldOf(accept('科拿','easy')).遭遇;
  const hard=accept('科拿','expert'),elite=worldOf(hard).遭遇;
  const bossTeam=profiles.build('lorelei','extreme',{levelAnchor:24}).team;
  assert(easy.队伍.length<elite.队伍.length);
  assert.deepEqual(elite.队伍.map(mon=>[mon.图鉴编号,mon.等级,mon.招式.map(move=>move.id)]),
    bossTeam.map(mon=>[mon.speciesId,mon.level,mon.moves]));
  assert.equal(mvu.startFromMvu(new KantoGame(),hard).sides[1].team.length,6);
  const executiveTeams=['阿波罗','雅典娜','火箭队干部兰斯','拉姆达'].map(name=>
    worldOf(accept(name,'expert')).遭遇.队伍.map(mon=>mon.图鉴编号));
  assert(executiveTeams.every(team=>team.length===6));
  assert.equal(new Set(executiveTeams.flat()).size,24);
  const explicit=worldOf(accept('科拿','expert','我的队伍是皮卡丘和杰尼龟。')).遭遇;
  assert.deepEqual(explicit.队伍.map(mon=>mon.图鉴编号),[25,7]);
});

test('异地开局的支线双打沿用原阵容、匹配等级并结算支线',()=>{
  const provider=require('../settlement-provider.cjs');
  const baseline=provider.calculate({baselineVariables:opening(),input:'开局：从华蓝市出发，带着杰尼龟。',turn:2,textVersion:'cerulean-double',storyText:'你来到华蓝市的桥边。'});
  const world=worldOf(baseline);
  world.训练家.徽章=['岩石徽章','蓝色徽章'];
  world.队伍.push(mvu.makeMon(16,6,'pidgey'));
  const accepted=mvu.theaterAction(baseline,'special-battle',{encounterId:'ash-cerulean',storyTurn:2});
  const game=new KantoGame(),snapshot=mvu.startFromMvu(game,accepted);
  const encounter=worldOf(accepted).遭遇;
  assert.deepEqual(encounter.队伍.map(mon=>mon.图鉴编号),[25,17,1]);
  assert.deepEqual(encounter.队伍.map(mon=>mon.等级),[6,5,5]);
  const record=game.battles.get(snapshot.id);
  record.battle.win(record.battle.p1);
  const finished=worldOf(mvu.applyBattleResult(accepted,record,{storyTurn:2}));
  assert(finished.剧情.已完成支线对战.includes('ash-cerulean'));
});

test('兰斯在发电厂使用自己的队伍，旧版未结算对战仍可完成',()=>{
  const rocket=require('../rocket-boss-events.cjs'),bosses=require('../boss-profiles.cjs');
  const contacts=require('../phone-encounters.cjs');
  const variables=story.finishStoryAction(opening(),'开局：从枯叶市出发，带着杰尼龟。',2);
  const world=worldOf(variables),eventId='rocket-power-plant-intercept';
  Object.assign(world.地图,{节点:'power-plant',地点:'无人发电厂'});
  world.训练家.徽章=['岩石徽章','蓝色徽章','橙色徽章','彩虹徽章','粉红徽章','金色徽章'];
  rocket.ensure(world);
  world.剧情.火箭队剧情.flags.rocketLedgerCopy=true;
  contacts.meet(world,{name:'兰斯',id:'proton'},3);
  assert.equal(contacts.trainerContactId(world,'火箭队干部兰斯'),contacts.trainerContactId(world,'兰斯'));
  const discovery=mvu.theaterView(variables).theater.options.find(row=>row.id==='rocket-scene');
  assert.equal(discovery.payload.eventId,eventId);
  assert.equal(discovery.payload.sceneTag,'power-plant');
  assert.deepEqual(discovery.payload.lines.map(line=>line.speaker),['','惠桐','兰斯']);
  const approach=discovery.payload.choices.find(row=>row.payload.choiceId==='protect-workers');
  const investigated=worldOf(mvu.theaterAction(variables,approach.id,{...approach.payload,storyTurn:3}));
  assert.equal(rocket.stageOptions(investigated)[0].payload.choices[0].id,'rocket-battle');
  const {world:pending,encounter}=rocket.startBattle(investigated,eventId,{storyTurn:3});
  assert.deepEqual(encounter.队伍.map(mon=>mon.图鉴编号),[168,262,97]);
  const old=structuredClone(encounter);
  const previous=bosses.build('lance_rocket','original',{stageVersion:3});
  old.队伍=previous.team.map(mon=>({图鉴编号:mon.speciesId,等级:mon.level,uid:mon.uid,招式:mon.moves,特性:mon.ability,携带道具:mon.heldItem}));
  pending.剧情.火箭队剧情.progress[eventId].pending.profileVersion=3;
  const settled=rocket.onBattleResult(pending,{eventId,encounter:old,storyTurn:3,result:'win'});
  assert.equal(settled.剧情.火箭队剧情.progress[eventId].stage,'resolution');
});

test('自由输入可走不同城镇和无伙伴开场，错误落点保留原始状态',()=>{
  const town=story.finishStoryAction(opening(),'开局：我是港口的见习船员，从枯叶市出发，带着杰尼龟。',2);
  assert.equal(worldOf(town).地图.节点,'vermilion');
  assert.equal(worldOf(town).队伍[0].图鉴编号,7);
  let solo=story.finishStoryAction(opening(),'开局：从石英高原出发，独自旅行。',2);
  assert.equal(worldOf(solo).队伍.length,0);
  for(const id of ['victory-road','route23','route22'])solo=mvu.travel(solo,id);
  assert.equal(worldOf(solo).地图.节点,'route22');
  assert.deepEqual(worldOf(solo).训练家.徽章,[]);
  assert.throws(()=>mvu.travel(solo,'route23'),/徽章/u);
  const bad=worldOf(story.finishStoryAction(opening(),'开局：\n地点：白桥镇\n伙伴：小火龙',2));
  assert.equal(bad.地图.节点,'pallet');
  assert.equal(bad.队伍.length,0);
  assert.match(bad.剧情.行动提示,/地图落点/u);
});

test('独自开局后可在原地读完妈妈的剧情，研究所仍可留给以后',()=>{
  const solo=story.finishStoryAction(opening(),'开局：从真新镇出发，独自旅行。',2);
  const eventId='mother-window-light';
  const option=mvu.theaterView(solo).theater.options.find(row=>row.id==='kanto-story-event'&&row.payload.eventId===eventId);
  assert.equal(option.enabled,true);
  const next=mvu.theaterAction(solo,option.id,{...option.payload,storyTurn:3});
  const world=worldOf(next);
  assert.equal(world.剧情.关都事件.进度[eventId].完成,true);
  assert.equal(world.剧情.初始御三家已选,false);
  assert.equal(world.队伍.length,0);
  assert(mvu.theaterView(next).theater.options.some(row=>row.id==='free-opening'&&row.payload.step==='lab'));
});

test('只写名字可研习，满格待装备后实际进入回合制',()=>{
  const actions=require('../workshop-actions.cjs');
  let variables=story.finishStoryAction(opening(),'开局：\n地点：真新镇\n伙伴：皮卡丘',2);
  let world=worldOf(variables);
  world.队伍[0].招式=mvu.makeMon(25,18,'practice').招式;
  assert.equal(world.队伍[0].招式.length,4);
  variables=story.finishStoryAction(variables,'创造技能雷羽',3);
  variables=story.finishStoryAction(variables,'我让皮卡丘吸收蓄电特性。',4);
  world=worldOf(variables);
  const mon=world.队伍[0],spec=mon.自创待装[0];
  assert.equal(spec.name,'雷羽');
  assert.equal(spec.type,'electric');
  assert.equal(mon.自创特性.source,'voltabsorb');
  assert.equal(mon.招式.length,4);
  actions.apply(world,'equip-pending',{uid:mon.uid,id:spec.id,slot:1});
  assert.equal(mon.自创待装.length,0);
  Object.assign(world.地图,{节点:'route1',地点:'1号道路'});
  world.战斗={轮次:4,状态:'pending',结果:'',摘要:'',操作序号:0};
  world.遭遇={类型:'wild',训练家:'野生宝可梦',队伍:[mvu.makeMon(16,5,'wild-pidgey',{moves:['tackle']})]};
  const game=new KantoGame(), battle=mvu.startFromMvu(game,variables);
  const move=battle.request.moves.find(row=>row.id===spec.id);
  const result=game.act({battleId:battle.id,choice:'move '+move.slot});
  assert(result.events.some(line=>line.includes('|雷羽|')));
  assert.equal(result.sides[0].team[0].moves.find(row=>row.id===spec.id).pp,9);
});
