'use strict';
const {starterOptions}=require('./starter-opening.cjs');

const fs = require('node:fs');
const path = require('node:path');
const companionship = require('./companionship.cjs');
const npcQuests = require('./npc-quests.cjs');
const mythicalQuests = require('./mythical-quests.cjs');
const specialEncounters = require('./special-encounters.cjs');
const hellChallenges = require('./hell-challenges.cjs');
const campaign=require('./story-campaign.cjs');
const {isOpeningLab,openingDuel}=require('./scene-context.cjs');
const storyEvents=require('./kanto-story-events.cjs');
const fieldSkills=require('./field-skills.cjs');
const wildEncounters=require('./wild-encounter-adapter.cjs');
const wildObservation=require('./wild-observation.cjs');
const machineAcquisitions = require('./machine-acquisitions.cjs');
const cityFacilities=require('./city-facilities.cjs');
const fieldServices=require('./kanto-field-services.cjs');
const DATA = path.join(__dirname, 'public', 'data');
const read = file => JSON.parse(fs.readFileSync(path.join(DATA, file), 'utf8').replace(/^\uFEFF/, ''));
const locations = read('map.json');
const trainers = read('trainers.json');
const backgrounds = read('backgrounds.json');
const locationById = new Map(locations.map(item => [item.id, item]));
const backgroundFor = node => backgrounds.find(item => item.locations?.includes(node));
const stageTrainers = require('./stage-cast.cjs').trainers.filter(trainer=>trainer.namedNpc);
const trainerById = new Map([...trainers,...stageTrainers].map(item => [item.id, item]));
const GYMS = [
  { id: 'brock', name: '小刚', badge: '岩石徽章' }, { id: 'misty', name: '小霞', badge: '蓝色徽章' },
  { id: 'lt_surge', name: '马志士', badge: '橙色徽章' }, { id: 'erika', name: '莉佳', badge: '彩虹徽章' },
  { id: 'koga', name: '阿桔', badge: '粉红徽章' }, { id: 'sabrina', name: '娜姿', badge: '金色徽章' },
  { id: 'blaine', name: '夏伯', badge: '深红徽章' }, { id: 'giovanni', name: '坂木', badge: '绿色徽章' },
];
const LEGENDARY_TRACKS = Object.freeze({
  seafoam: { key: 'articuno', speciesId: 144, name: '急冻鸟', level: 50, requiresLeague: 0 },
  'power-plant': { key: 'zapdos', speciesId: 145, name: '闪电鸟', level: 50, requiresLeague: 0 },
  'cerulean-cave': { key: 'mewtwo', speciesId: 150, name: '超梦', level: 70, requiresLeague: 5 },
});
// Short, location-specific lines use only portraits shipped in trainers.json.
// The linked places and badge hints below match the local Kanto map data.
const TOWN_DIALOGUES = {
  pallet: { person: 'scientist', lines: [
    '大木博士的研究室就在镇上。沿1号道路向北可以抵达常青市。',
    '镇南码头对面是红莲岛。要过21号水道，得带上能载你冲浪的伙伴。',
    '关都图鉴还等着新的记录呢。常青森林在尼比市附近，不要走错方向。',
  ] },
  viridian: { person: 'gentleman', lines: [
    '向北经过2号道路和常青森林就是尼比市，小刚在那里守着第一枚徽章。',
    '西边22号道路通往石英高原，不过要先集齐八枚徽章。',
    '常青市道馆排在最后。先从尼比、华蓝一路挑战上来吧。',
  ] },
  pewter: { person: 'hiker', lines: [
    '小刚的岩石道馆就在尼比市。往东走3号道路可以前往月见山。',
    '往南穿过常青森林，再走2号道路，就能回到常青市。',
    '月见山出口接着4号道路，往东便是华蓝市和小霞的道馆。',
  ] },
  cerulean: { person: 'lass', lines: [
    '小霞的道馆就在城里。向北沿24号道路还能遇见更多训练家。',
    '西边4号道路连着月见山，南边5号道路通往金黄市。',
    '从华蓝往东走9号道路会通向岩山隧道一带，准备好照明和补给。',
  ] },
  vermilion: { person: 'sailor', lines: [
    '那片海是港口。想找马志士？他的道馆就在城里，先别上船。',
    '北边6号道路通往金黄市，东边11号道路还有不少训练家。',
    '地鼠洞连接枯叶市与2号道路附近，是返回常青森林一带的近路。',
  ] },
  lavender: { person: 'channeler', lines: [
    '宝可梦塔就在紫苑镇。向西经8号道路可以到玉虹市。',
    '沿12号道路向南可抵达浅红市，沿10号道路则通向岩山隧道。',
    '要去金黄市可以走西边8号道路；那里有娜姿的超能力道馆。',
  ] },
  celadon: { person: 'beauty', lines: [
    '莉佳的草系道馆就在玉虹市。向东走7号道路可到金黄市。',
    '西北的16号道路通向自行车道，之后可以接上浅红市方向。',
    '玉虹百货有旅行用品。金黄市在东边，华蓝与紫苑也能沿道路相连。',
  ] },
  fuchsia: { person: 'swimmer_f', lines: [
    '浅红市南侧连接19号水道，向西的18号道路接着自行车道。',
    '狩猎地带就在城边；阿桔的毒系道馆也在浅红市。',
    '沿15号道路向东可回到玉虹与紫苑方向，旅途中注意伙伴状态。',
  ] },
  saffron: { person: 'psychic_f', lines: [
    '金黄市连接5、6、7、8号道路，是关都交通的中心。',
    '娜姿的道馆就在城里。挑战前要先取得前面的徽章。',
    '南门外是6号道路，通往枯叶市。去玉虹市要走西门的7号道路。',
  ] },
  cinnabar: { person: 'scientist', lines: [
    '红莲岛由20号水道和21号水道连接，海上路程不短。',
    '夏伯的道馆就在岛上。先从浅红一侧的19号水道出发，再沿海到双子岛。',
    '21号水道通往真新镇附近；回到关都大陆后记得整理队伍。',
  ] },
  indigo: { person: 'cool_trainer_m', lines: [
    '冠军之路从石英高原向东延伸，集齐八枚徽章后再进入。',
    '联盟会连续进行四天王与冠军挑战，建议先在宝可梦中心整备。',
    '要回常青市，先下冠军之路，出了关卡才接上22号道路。',
  ] },
};
const clone = value => structuredClone(value);
const option = (id, label, enabled = true, reason = '', payload = {}) => ({ id, label, enabled, ...(reason ? { reason } : {}), ...(Object.keys(payload).length ? { payload } : {}) });

function trainerForEncounter(world) {
  const encounter = world?.遭遇;
  if (world?.地图?.节点 === 'pallet' && !world?.剧情?.初始御三家已选) return trainerById.get('oak');
  if (encounter?.类型 === 'gym' && Number.isInteger(encounter.道馆)) return trainerById.get(GYMS[encounter.道馆]?.id) || null;
  if (encounter?.训练家 === '小茂') return trainerById.get(world?.剧情?.联盟进度 ? 'rival_late' : 'rival_early');
  if (encounter?.训练家) {
    const appearance=require('./stage-cast.cjs').challengePortrait(encounter);
    if(appearance)return appearance;
    const name = String(encounter.训练家);
    return stageTrainers.find(entry=>entry.name===name||entry.aliases?.includes(name)) ||
      trainers.find(entry => [entry.name, entry.role, ...(entry.aliases || [])].some(alias => alias && (name.includes(alias) || alias.includes(name)))) || null;
  }
  if (locationById.get(world?.地图?.节点)?.kind === 'town') return trainerById.get('nurse_joy');
  return null;
}

function canTravel(world) {
  return world?.战斗?.状态 === 'finished' || openingDuel(world)==='offered'||require('./free-opening.cjs').empty(world);
}
function gymOption(world, node, storyTurn) {
  if (!Number.isInteger(node?.gym)) return null;
  const gym = GYMS[node.gym];
  if (!gym) return null;
  if (world?.训练家?.徽章?.includes(gym.badge)) return option('challenge-gym', `已获得${gym.badge}`, false, '这座道馆的徽章已取得。');
  if ((world?.训练家?.徽章?.length || 0) !== node.gym&&!require('./encounter-balance.cjs').openCityJourney(world)) {
    const missing = GYMS[(world?.训练家?.徽章?.length || 0)]?.badge || '前置徽章';
    return option('challenge-gym', `挑战${gym.name}`, false, `按关都道馆顺序，需要先取得${missing}。`);
  }
  const battleReady = world?.战斗?.状态 === 'finished';
  const teamReady = (world?.队伍 || []).some(mon => mon.当前HP > 0);
  const ready = battleReady && teamReady;
  const reason = !battleReady ? '请先完成当前遭遇。' : !teamReady ? '队伍全员倒下，请先在宝可梦中心恢复。' : '';
  const lesson=require('./quest-scenes.cjs').gymLesson(world,node.gym,storyTurn);
  return option('challenge-gym', `挑战${gym.name}${lesson?'（开场示范'+lesson.name+'）':''}`, ready, reason, { gym: node.gym });
}
function legendaryOption(world, node) {
  const special = LEGENDARY_TRACKS[node?.id];
  if (!special) return null;
  const badges = world?.训练家?.徽章?.length || 0;
  const triggered = Array.isArray(world?.剧情?.特殊遭遇已触发) && world.剧情.特殊遭遇已触发.includes(special.key);
  const battleReady = world?.战斗?.状态 === 'finished';
  const teamReady = (world?.队伍 || []).some(mon => mon.当前HP > 0);
  let reason = '';
  if (triggered) reason = '这次特殊遭遇已经触发过。';
  else if (badges < 8) reason = '取得八枚徽章后，才能调查传说宝可梦的踪迹。';
  else if ((world?.剧情?.联盟进度 || 0) < special.requiresLeague) reason = '战胜关都冠军后，华蓝洞窟才会开放这条线索。';
  else if (!battleReady) reason = '请先完成当前遭遇。';
  else if (!teamReady) reason = '队伍全员倒下，请先前往宝可梦中心恢复。';
  return option('legendary', triggered ? `已调查${special.name}踪迹` : `调查${special.name}的踪迹`, !reason, reason,
    { id: special.speciesId, key: special.key });
}

const gymCities=locations.filter(node=>Number.isInteger(node.gym)).sort((a,b)=>a.gym-b.gym);
const gymAdvice = [
  '小拳石和大岩蛇都怕水和草。让掌握这两类攻击的伙伴首发。',
  '水属性招式打进水里威力会减半。草和电属性攻击能抓住小霞队伍的弱点。',
  '地面属性伙伴可以挡下电击。飞行属性伙伴换入前先看体力。',
  '莉佳擅长草属性。火和飞行属性招式都能打出优势，背包里可以留一份解毒药。',
  '阿桔擅用毒属性伙伴，超能力攻击很有用。碰到会飘浮的瓦斯弹，地面招式会落空。',
  '娜姿的超能力招式很强。恶属性伙伴可以挡下这类招式，虫与幽灵攻击也值得带上。',
  '夏伯的火属性怕水。来红莲时用过的冲浪，在道馆里也能派上用场。',
  '坂木的地面属性伙伴不怕电。把水、草或冰属性攻击留给这场道馆战。',
];
function firstGymAdvice(world){
  const moves=world.队伍.flatMap(mon=>mon.当前HP>0?mon.招式.filter(move=>move.PP>0).map(move=>move.id):[]);
  if(moves.includes('vinewhip')||moves.includes('bubble')||moves.includes('watergun'))return gymAdvice[0];
  if(moves.includes('lowkick'))return '让会踢倒的伙伴出场。对手越重，这一招越有力，大岩蛇尤其怕它。';
  if(world.队伍.some(mon=>mon.图鉴编号===56&&mon.等级<6))return '让猴怪练到6级学会踢倒。对手越重威力越高，留些体力给小刚的大岩蛇。';
  if(world.队伍.some(mon=>mon.图鉴编号===56))return '留意猴怪的格斗招式和剩余次数。缺少体力或招式次数时，可以先去中心恢复。';
  if(world.剧情.初始御三家编号===4)return '火花打岩石会受阻。常青市西侧的22号道路能遇到猴怪，它在6级学会踢倒，可以和小火龙轮换。';
  return gymAdvice[0];
}
function centerRoute(world, options) {
  const here=world.地图.节点,seen=new Set([here]),queue=[];
  for(const action of options.filter(row=>row.id==='travel'&&row.enabled)){
    queue.push({node:action.payload.node,action});
    seen.add(action.payload.node);
  }
  for(let i=0;i<queue.length;i++){
    const {node,action}=queue[i],place=locationById.get(node);
    if(['town','island'].includes(place.kind))return {place,action};
    const from={...world,地图:{...world.地图,节点:node}};
    for(const next of place.links){
      if(seen.has(next)||!fieldSkills.validateTravel(from,next).allowed)continue;
      seen.add(next);queue.push({node:next,action});
    }
  }
  return null;
}
function journeyGuide(world, options, forest, routes) {
  const here=world.地图.节点, badges=world.训练家.徽章.length, plot=world.剧情;
  const pick=(id,predicate=()=>true)=>options.find(row=>row.id===id&&predicate(row));
  const stop=(title,text,action)=>({title,text,...(action?{action}:{})});
  const toward=destination=>{
    const parents=routes||fieldSkills.walkingRoutes(world);
    let next=destination;
    while(parents[next] && parents[next]!==here)next=parents[next];
    return pick('travel',row=>row.payload.node===next&&row.enabled&&parents[next]===here);
  };
  if(!plot.初始御三家已选){
    if(require('./free-opening.cjs').empty(world)&&!isOpeningLab(world))return stop('寻找同行伙伴','可以继续旅行，在附近观察野生宝可梦，或者回真新镇拜访大木博士。',pick('free-opening',row=>row.payload.step==='observe'));
    return stop('真新镇研究所','从三颗精灵球中选一位伙伴，也可以先到外面走走。');
  }
  if(world.战斗.状态==='active')return stop('继续当前对战','返回舞台后可以从上一次保存的回合继续。');
  if(!world.队伍.some(mon=>mon.当前HP>0)){
    const heal=pick('heal',row=>row.enabled);
    if(heal)return stop('先让伙伴恢复','附近的宝可梦中心可以恢复全队体力、异常状态和招式次数。',heal);
    const leave=pick('avoid-encounter',row=>row.enabled);
    if(leave)return stop('先带伙伴离开草丛','队伍里已经没有能出战的伙伴。先离开这次遭遇，再回中心。',leave);
    if(world.战斗.状态==='finished'&&world.城市设施?.safari?.status!=='active'){
      const route=centerRoute(world,options);
      if(route)return stop('回'+route.place.name+'恢复','伙伴们都需要休息。沿这条路前往'+route.place.name+'的宝可梦中心。',route.action);
    }
  }
  if(world.战斗.状态==='pending')return stop(world.遭遇?.训练家||'眼前的相遇',world.遭遇?.openingDuel?'小茂正在等你的回答。可以迎战，也可以先去旅行。':'先处理眼前的相遇，再继续赶路。',pick('start-battle'));
  if(world.城市设施?.safari?.status==='active')return stop('狩猎地带','这趟游园还在进行中。回到入口后可以继续关都旅程。',pick('facility-safari-exit'));
  const chapter=pick('campaign-choice');
  if(chapter)return stop(chapter.label.replace(/^剧情：/u,''),'这段故事发生在'+world.地图.地点+'。趁还在当地，可以听听当事人的说法。',chapter);
  if(hellChallenges.isChampion(world)){
    const home=pick('campaign-revisit',row=>row.payload?.chapterId==='habitat-ledger');
    const circuit=hellChallenges.circuit(world),remaining=circuit.filter(row=>!row.cleared);
    const local=pick('hell-rematch',row=>row.enabled&&remaining.some(fight=>fight.key===row.payload.key));
    if(!home&&local)return stop('冠军回访 · '+world.地图.地点,
      '重赛纪念已收集 '+(circuit.length-remaining.length)+' / '+circuit.length+'。这里还有首胜等着你。可以先看看对方的阵容与场地。',local);
    return stop('冠军之后',home?'博士在等你把沿途的记录摊开。':plot.关都主线?.choices?.['viridian-cedar']?'带记录簿回真新镇找博士，或在当地接下新的委托。':'旅途中还有人等你回访。可以看看当地委托，或回曾挑战过的城镇补完章回。',home);
  }
  if(badges<8){
    const city=gymCities[badges],gym=GYMS[badges];
    if(!badges&&forest){
      const action=pick(forest.paused?'forest-journey-continue':'forest-journey-start');
      return stop(forest.title,forest.detail,action);
    }
    const practice=here==='viridian-forest'&&pick('trainer-battle',row=>row.enabled);
    if(!badges&&practice&&require('./forest-journey.cjs').nextPractice(world)){
      return stop('常青森林的赛前练习','林间有三场单打，每场结束都能就地恢复队伍。首场获胜得一颗神奇糖果，最后一场首胜再得两颗。也可以从地图直接前往尼比市。',practice);
    }
    const action=here===city.id?pick('challenge-gym',row=>row.payload?.gym===badges):toward(city.id)||pick('travel',row=>row.payload?.node===city.id);
    const hint=city.id==='celadon'?'从紫苑镇往西，经 8 号道路的地下通路可到 7 号道路。':city.id==='vermilion'?'从华蓝市向南，5 号道路的地下通路通往 6 号道路。':city.id==='saffron'?'守卫若拦路，先去玉虹公馆领热茶。':city.id==='cinnabar'?'可以从真新镇向南走 21 号水路。让会冲浪的伙伴同行。':'';
    const nextStop=action?.enabled&&locationById.get(action.payload?.node);
    return stop(city.name+'道馆 · '+gym.name,here===city.id?(badges?gymAdvice[badges]:firstGymAdvice(world)):
      (nextStop?'从'+world.地图.地点+'出发，下一站是'+nextStop.name+'。':'')+'馆主'+gym.name+'在'+city.name+'等候。'+(!nextStop?hint:'')+(!badges&&here==='route22'?firstGymAdvice(world):''),action);
  }
  const tour=plot.关都主线?.tournament;
  const atPlateau=here==='indigo',approach=!atPlateau&&toward('indigo');
  if(!campaign.canEnterElite(world)){
    const active=tour?.status==='active',action=pick(active?'campaign-enter-round':'campaign-register-tournament');
    const text=active?'赛前可以调整首发和替补。':tour?.status==='eliminated'?'上届赛程已经结束。准备好队伍，可以重新报名。':'八枚徽章已经集齐。先在大会从八强打到决赛，优胜后取得四天王挑战资格。';
    return stop(active?(action?.label||'继续石英大会'):'石英大会检录',text+(atPlateau?'':' 检录处在石英高原。'),atPlateau?action:approach);
  }
  const opponent=campaign.leagueOpponent(world);
  return stop('联盟挑战 · '+opponent,(plot.联盟进度===4?'四天王已经全部战胜。':'已战胜四天王中的 '+(plot.联盟进度||0)+' 位。')+(atPlateau?'检查体力和招式次数，再向'+opponent+'发起挑战。':'回石英高原继续挑战。'),atPlateau?pick('challenge-elite'):approach);
}

function buildTheater(world,{storyTurn,fieldOffers,mythicalOffers,fieldScenes,routes,facilityOptions,optionsOnly=false}={}) {
  if (!world || typeof world !== 'object') throw new TypeError('需要关都世界状态。');
  const nodeId = String(world.地图?.节点 || 'pallet');
  const node = locationById.get(nodeId) || locationById.get('pallet');
  const story = world.剧情 || {};
  const status = world.战斗?.状态 || 'finished';
  const encounter = world.遭遇;
  const opening = nodeId === 'pallet' && story.初始御三家已选 !== true;
  const duel=openingDuel(world);
  const rivalIntro=duel==='offered';
  const savedScene = story.剧场;
  const savedSceneCurrent = savedScene && savedScene.地点 === nodeId && savedScene.轮次 === world.地图?.轮次 && status !== 'active';
  const savedPerson = savedSceneCurrent && savedScene.对白 && typeof savedScene.角色 === 'string' ? trainerById.get(savedScene.角色) : null;
  const arrived=savedSceneCurrent&&['custom-opening','travel','forest-journey-start','forest-journey-continue'].includes(savedScene.最近动作)&&status==='finished';
  const outdoorOpening=opening&&story.开局地点==='pallet-outdoors';
  const npc = savedPerson || (arrived||outdoorOpening?null:trainerForEncounter(world));
  const insideGym=encounter?.类型==='gym'&&savedSceneCurrent&&savedScene.最近动作==='challenge-gym';
  const background = (insideGym?backgrounds.find(item=>item.sceneTags?.includes(`gym:${nodeId}`)):null) || (nodeId === 'pallet' ? backgrounds.find(item=>item.id===(isOpeningLab(world) ? 'oaks-lab' : 'pallet-town')) : backgroundFor(nodeId)) || null;
  const party = require('./trail-trial.cjs').battleParty(world);
  const lead = party.find(mon => mon.当前HP > 0) || party[0];
  let dialogue;
  if (opening) dialogue = outdoorOpening?'真新镇的街道向北延伸。你可以先在镇里走走，或到研究所看看。':'大木博士：想先看看哪一只？等你选好了，我再把它的球交给你。';
  else if (rivalIntro) dialogue = '小茂：要试试我们刚选的伙伴吗？你准备好了再来。';
  else if (status === 'pending' && encounter?.训练家) dialogue = `${encounter.训练家}正在等待本轮对战。`;
  else if (status === 'active') dialogue = `正在与${encounter?.训练家 || '对手'}进行本轮战斗。`;
  else if (status === 'finished' && world.战斗?.摘要) dialogue = world.战斗.摘要;
  else dialogue = `${node.name}。可以查看城镇服务或前往相邻地点。`;
  if (savedSceneCurrent && savedScene.对白) dialogue = String(savedScene.对白);
  const ambient=!optionsOnly&&status==='finished'?require('./quest-scenes.cjs').ambient(world,{turn:storyTurn}):[];
  if((!savedSceneCurrent||arrived)&&ambient.length)dialogue+='\n'+ambient.join('\n');

  const options = [],fieldOptions=status==='finished'&&!opening?fieldOffers??fieldServices.options(world,{storyTurn}):[];
  const forestJourney=require('./forest-journey.cjs').view(world);
  if(forestJourney)options.push(...forestJourney.options);
  if(status==='finished'&&!opening){options.push(...(facilityOptions??cityFacilities.options(world)),...fieldOptions);}
  if (status !== 'active') for (const acquisition of machineAcquisitions.available(world)) {
    options.push(option('claim-machine', acquisition.label, true, '', {item: acquisition.id}));
  }
  const practice=require('./forest-journey.cjs').nextPractice(world);
  if(!opening)options.push(option('trainer-battle',practice?'森林练习 '+practice.round+'/3 · '+practice.title:'挑战训练家',status==='finished'&&party.some(mon=>mon.当前HP>0),'请先完成当前战斗并恢复队伍。'));
  if (opening) {
    options.push(...starterOptions());
  }
  options.push(...require('./free-opening.cjs').options(world));
  if (status === 'pending'&&encounter) {
    const teamReady = party.some(mon => mon.当前HP > 0);
    options.push(option('start-battle', rivalIntro?'接受小茂的邀战':'进入本轮战斗', teamReady&&!opening, opening?'请先选择初始伙伴。':teamReady ? '' : '队伍全员倒下，请先前往宝可梦中心恢复。'));
    if(rivalIntro)options.push(option('opening-duel-defer','先推迟小茂的约战',true));
    if(encounter?.类型==='wild'&&!encounter.storyEventId?.startsWith('mythic:')){
      const observed=wildObservation.observedModes(encounter.队伍?.[0]);
      if(!observed.includes('observe'))options.push(option('wild-interact',world.统计?.旅行册?.[encounter.队伍?.[0]?.图鉴编号]?.fieldNote?'先观察它':'停步观察，记入手记',true,'',{mode:'observe'}));
      if(observed.includes('observe')){
        if(!observed.includes('approach'))options.push(option('wild-interact','缓慢靠近半步',true,'',{mode:'approach'}));
        if(!observed.includes('reassure'))options.push(option('wild-interact','留在原地，轻声回应',true,'',{mode:'reassure'}));
      }
      options.push(option('avoid-encounter','悄悄离开草丛',true));
    }
  }
  if(duel==='deferred')options.push(option('opening-duel-resume','回复小茂的约战',true));
  const outsideBattle = status !== 'active';
  if (['town','island'].includes(node.kind)) options.push(option('heal',nodeId==='pallet'?'请大木博士照看伙伴':'宝可梦中心恢复',outsideBattle,outsideBattle?'':'战斗中不能使用中心服务。'));
  if (node.kind === 'town') {
    options.push(option('buy', '商店购买伤药', outsideBattle, outsideBattle ? '' : '战斗中不能购物。', { item: 'potion', count: 1 }));
    options.push(option('buy', '商店购买精灵球', outsideBattle, outsideBattle ? '' : '战斗中不能购物。', { item: 'pokeball', count: 1 }));
    const gym = gymOption(world, node, storyTurn); if (gym) options.push(gym);
    const talkEnabled = status !== 'active';
    options.push(option('talk', '与市民交谈', talkEnabled, talkEnabled ? '' : '战斗中无法交谈。'));
  }
  if (node.kind === 'route' || node.kind === 'cave' || node.kind==='coast') {
    const battleReady = status === 'finished', teamReady = party.some(mon => mon.当前HP > 0), ready = battleReady && teamReady;
    const reason = !battleReady ? '请先完成当前遭遇，不能覆盖已有战斗。' : !teamReady ? '队伍全员倒下，请先前往宝可梦中心恢复。' : '';
    options.push(option('explore', '寻找野生宝可梦', ready, reason));
    if(wildEncounters.habitat(world,node.id,'water'))options.push(option('explore','在水面寻找野生宝可梦',ready&&fieldSkills.fieldActions(world).some(action=>action.id==='surf'&&action.enabled),reason||'同行伙伴须学会冲浪并获得粉红徽章。',{method:'water'}));
    const special = legendaryOption(world, node); if (special) options.push(special);
  }
  for (const link of node.links || []) {
    const destination = locationById.get(link);
    if (!destination) continue;
    const access=fieldSkills.validateTravel(world,destination.id);
    const enabled = canTravel(world) && access.allowed;
    const reason = !canTravel(world) ? '请先完成当前遭遇。' : !access.allowed?access.reason:'';
    options.push(option('travel', (access.method==='underpass'?'穿过地下通路前往':'前往')+destination.name, enabled, reason, { node: destination.id }));
  }
  options.push(...companionship.options(world));
  options.push(...npcQuests.options(world,{storyTurn}));
  if(!opening&&status!=='active')options.push(...(mythicalOffers??mythicalQuests.options(world,{storyTurn,fieldOptions,encounterOptions:options.filter(row=>row.id==='legendary')})));
  if(status==='finished')options.push(...require('./quest-scenes.cjs').options(world,{storyTurn,fieldScenes}));
  options.push(...specialEncounters.options(world));
  options.push(...require('./quest-duels.cjs').options(world,{storyTurn}));
  options.push(...require('./togepi-gift.cjs').view(world).options);
  options.push(...require('./national-trades.cjs').view(world).trades.filter(trade=>!trade.used).map(trade=>({
    id:'national-trade-visit',label:trade.title+' · '+trade.requestedName+'换'+trade.speciesName,enabled:true,payload:{tradeId:trade.id}})));
  options.push(...hellChallenges.options(world));
  if(status==='finished'){
    options.push(...campaign.options(world),...storyEvents.options(world,{storyTurn}),...require('./rocket-boss-events.cjs').stageOptions(world));
    if(nodeId==='indigo'&&(world.训练家?.徽章?.length||0)===8&&(world.剧情?.联盟进度||0)<5)options.push(option('challenge-elite','挑战'+campaign.leagueOpponent(world),campaign.canEnterElite(world),campaign.canEnterElite(world)?'':'先赢得石英大会优胜，才能取得四天王挑战资格。'));
  }
  const visibleOptions=world.城市设施?.safari?.status==='active'?options.filter(option=>option.id.startsWith('facility-safari-')||option.id==='kanto-story-event'&&!world.城市设施.safari.encounter):options;
  if(optionsOnly)return {options:visibleOptions};
  const gym = Number.isInteger(encounter?.道馆) ? GYMS[encounter.道馆] : null;
  return {
    id: opening&&!outdoorOpening ? 'oak-lab' : rivalIntro ? 'rival-opening' : status === 'active' ? 'battle' : `location-${nodeId}`,
    location: nodeId, title: node.name, backgroundId: background?.id || null, backgroundImage: background?.image || null,
    person: npc ? { id: npc.id, name: npc.name, role: npc.role, image: npc.image } : null,
    pokemon: opening ? [{id:1,name:'妙蛙种子'},{id:4,name:'小火龙'},{id:7,name:'杰尼龟'}] : [...(lead?[lead]:[]),...(status==='pending'&&encounter?.类型==='wild'?encounter.队伍:[])].map(mon=>({uid:mon.uid,id:mon.图鉴编号,name:mon.昵称,level:mon.等级,shiny:mon.闪光===true})).concat(world.城市设施?.safari?.status==='active'&&world.城市设施.safari.encounter?[{id:world.城市设施.safari.encounter.speciesId,level:world.城市设施.safari.encounter.level}]:[]),
    dialogue, ambient, forestJourney, guide:journeyGuide(world,options,forestJourney,routes), options:visibleOptions, encounter: encounter ? { type: encounter.类型, trainer: encounter.训练家 || '', npc: encounter.npc || encounter.训练家 || '', gym: encounter.道馆,
      specialId: encounter.specialId || null, theme: encounter.theme || null, title: encounter.title || null } : null,
    gym: gym ? { id: gym.name, badge: gym.badge } : null,
  };
}

function applyTheaterChoice(world, action, args = {}) {
  if(action==='field-trial')return require('./trail-trial.cjs').resolveChoice(world,args);
  if(action==='quest-scene-act'){
    const fields=require('./quest-scenes.cjs');
    if(Object.hasOwn(args,'response'))return fields.resolveResponse(world,args);
    const entries=fields.view(world,{storyTurn:args.storyTurn}).flatMap(scene=>scene.choices);
    const selected=entries.find(entry=>entry.payload.sceneId===args.sceneId&&entry.payload.choiceId===args.choiceId&&
      entry.payload.revision===args.revision&&entry.payload.uid===args.uid);
    if(!selected)throw Error('现场的选项已变化，请查看当前这一步。');
    if(args.partnerUid!==undefined){
      if(!fields.hasAutoPartner(args.sceneId))throw Error('请使用现场当前的伙伴选项。');
      const mon=(world.队伍||[]).find(mon=>mon.uid===args.partnerUid);
      if(!mon||mon.当前HP<=0)throw Error('指定的伙伴当前无法同行，请重新选择能够同行的伙伴。');
      return {...selected,payload:{...selected.payload,partnerUid:mon.uid}};
    }
    return selected;
  }
  const theater = buildTheater(world,{storyTurn:args.storyTurn});
  const exactField = action.startsWith('field-orange-') || action.startsWith('field-sevii-') || action.startsWith('field-powder-');
  const matches = item => item.id === action && (action !== 'hell-rematch' || item.payload.key === args.key) &&
    (!exactField || Object.entries(item.payload || {}).every(([key,value]) => args[key] === value)) &&
    (!args.node || item.payload?.node === args.node) && (!args.item || item.payload?.item === args.item) &&
    (!args.id || item.payload?.id === args.id) && (!args.uid || item.payload?.uid === args.uid) &&
    (!args.partnerUid || item.payload?.partnerUid === args.partnerUid) &&
    (!args.mode || item.payload?.mode === args.mode) && (!args.method || item.payload?.method === args.method) && (!args.questId || item.payload?.questId === args.questId) &&
    (!args.encounterId || item.payload?.encounterId === args.encounterId) &&
    (!args.facilityId || item.payload?.facilityId === args.facilityId) &&
    (!args.itemId || item.payload?.itemId === args.itemId) &&
    (!args.speciesId || item.payload?.speciesId === args.speciesId) &&
    (args.coins === undefined || item.payload?.coins === args.coins) &&
    (args.revision === undefined || item.payload?.revision === args.revision) &&
    (!args.deepQuestId || item.payload?.deepQuestId === args.deepQuestId) &&
    (!args.chapterId || item.payload?.chapterId === args.chapterId) &&
    (!args.eventId || item.payload?.eventId === args.eventId) &&
    (!args.sceneId || item.payload?.sceneId === args.sceneId) &&
    (!args.choiceId || item.payload?.choiceId===args.choiceId || item.payload?.choices?.some(choice=>choice.id===args.choiceId));
  const selected = theater.options.find(item => item.enabled && matches(item));
  if (!selected) {
    const disabled = theater.options.find(item => !item.enabled && matches(item));
    throw new Error(disabled?.reason || '当前场景不允许这个操作。');
  }
  if (action === 'campaign-choice' && args.choiceId && selected.payload?.choices?.some(choice => choice.id === args.choiceId)) {
    return {...selected, payload: {...selected.payload, choiceId: args.choiceId}};
  }
  return selected;
}

function citizenDialogue(nodeId, count = 0) {
  const entry = TOWN_DIALOGUES[nodeId] || { person: 'nurse_joy', lines: ['旅行途中请照顾好同行的宝可梦。'] };
  const index = Number.isInteger(count) && count >= 0 ? count : 0;
  const npc = trainerById.get(entry.person);
  return { personId: entry.person, speaker: npc?.name || '市民', text: entry.lines[index % entry.lines.length] };
}

function locationsView() { return clone(locations); }

module.exports = { legendaryOptions:world=>{const row=legendaryOption(world,locationById.get(world.地图?.节点));return row?[row]:[];}, buildTheater, applyTheaterChoice, citizenDialogue, locationsView, townDialogues: clone(TOWN_DIALOGUES), gyms: clone(GYMS), legendaryForNode: nodeId => LEGENDARY_TRACKS[nodeId] ? {...LEGENDARY_TRACKS[nodeId]} : null };
