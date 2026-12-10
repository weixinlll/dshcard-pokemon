'use strict';

const fs = require('node:fs');
const path = require('node:path');
const DATA = JSON.parse(fs.readFileSync(path.join(__dirname, 'public/data/kanto-field-services.json'), 'utf8'));
const clone = value => structuredClone(value);
const own = (value, key) => Object.prototype.hasOwnProperty.call(value || {}, key);
const isRecord = value => value && typeof value === 'object' && !Array.isArray(value);
const badges = ['岩石徽章', '蓝色徽章', '橙色徽章', '彩虹徽章', '粉红徽章', '金色徽章', '深红徽章', '绿色徽章'];
const fossilItems = new Set(['helixfossil', 'domefossil', 'oldamber', 'rootfossil', 'clawfossil']);
const revived = {
  helixfossil: {speciesId: 138, level: 5, name: '菊石兽'},
  domefossil: {speciesId: 140, level: 5, name: '化石盔'},
  oldamber: {speciesId: 142, level: 5, name: '化石翼龙'},
  rootfossil: {speciesId: 345, level: 5, name: '触手百合'},
  clawfossil: {speciesId: 347, level: 5, name: '太古羽虫'}
};
const hasNationalDex = require('./species-rules.cjs').hasNationalDex;
const feebasBeauty = require('./growth-mechanics.cjs').evolutions(349).find(row => row.method === 'EVO_BEAUTY').param;
const dryBerryTreatPrice = 150;
const cloneWorld = world => clone(world);
const worldOf = value => value?.stat_data?.宝可梦 || value;
const itemAudit = require('./public/data/gen3-item-audit.json').items;
const sourceItems = new Map(itemAudit.map(row => [row.id, row]));
const itemLabels = new Map(require('./public/data/frlg-stage-item-catalog.json').items.map(row => [row.sourceId,row.name]));
const itemNames = new Map(itemAudit.map(row => [row.id,itemLabels.get(row.sourceId)]));
const mapNodes = new Map(require('./public/data/map.json').map(row => [row.id, row]));
const repelSteps = {repel:100,superrepel:200,maxrepel:250};
const escapingNodes = new Set(['mt-moon','rock-tunnel','diglett-cave','pokemon-tower','seafoam','power-plant','victory-road','cerulean-cave']);
const mailIds = new Set(itemAudit.filter(row => row.id.endsWith('mail')).map(row => row.id));
const keyServices = require('./public/data/frlg-key-item-services.json');
const sourceRematches = new Map(keyServices.rematches.map(row=>[row.base,row]));
const seviiServices = require('./frlg-sevii-services.cjs');
const trailTrial = require('./trail-trial.cjs');
const seviiWorld = require('./frlg-sevii-world.cjs');
const orangeRoute = require('./orange-route.cjs');
const encounters = require('./wild-encounter-adapter.cjs');
const fieldItemIds = new Set([...Object.keys(repelSteps),'blackflute','whiteflute','escaperope']);
const countItem = (world, id) => Number.isInteger(world?.背包?.物品?.[id]) ? world.背包.物品[id] : 0;
const itemName = id => itemNames.get(id) || id;

function itemState(world) {
  const state = world.剧情.场地服务;
  return state.items ||= {repelSteps:0,flute:null,searches:0};
}
function describe(world, text, result) {
  world.剧情.场地服务.lastResult = result;
  world.剧情.剧场 = {...(world.剧情.剧场 || {}),地点:node(world),轮次:world.地图.轮次,角色:'',对白:text};
}
function recordTravel(world, from, to) {
  ensure(world);
  seviiServices.leave(world.剧情.场地服务,from,to);
  trailTrial.leave(world,from,to);
  // Preserve the actual last exterior entrance, rather than inventing a safe
  // exit when a legacy save starts inside a cave.
  if (escapingNodes.has(to) && !escapingNodes.has(from)) itemState(world).entrance = {inside:to,outside:from};
  if (from !== to && world.剧情.场地服务.items) world.剧情.场地服务.items.flute = null;
  if (from !== to && world.剧情.场地服务.items) world.剧情.场地服务.items.vsReady = {};
}
function advanceSteps(world, steps, {charge=true}={}) {
  if (!Number.isSafeInteger(steps) || steps < 0) throw Error('步数无效。');
  const state = world?.剧情?.场地服务?.items || (hasKeyItem(world,'vsseeker') ? (ensure(world),itemState(world)) : null);
  if (state?.repelSteps > 0) state.repelSteps = Math.max(0,state.repelSteps - steps);
  if (charge && state && hasKeyItem(world,'vsseeker')) state.vsCharge = Math.min(100,(state.vsCharge || 0) + steps);
  if (charge && state?.vsReady && steps > 0) {
    for (const [id, ready] of Object.entries(state.vsReady)) {
      ready.stepsLeft -= steps;
      if (ready.stepsLeft <= 0) delete state.vsReady[id];
    }
  }
}
function localMapView(world) {
  if (!world?.tileWorld || world.tileWorld.macroNode !== node(world)) return null;
  return require('./tile-world.cjs').view(clone(world));
}
function nearbySourceTrainers(world, radius=1) {
  const view = localMapView(world);
  if (!view || !/^MAP_ROUTE\d+$/.test(view.mapId)) return [];
  return view.interactables.filter(object => object.kind==='object' && (radius===1 ? Math.abs(object.x-view.position.x)+Math.abs(object.y-view.position.y)<=1 : Math.abs(object.x-view.position.x)<=radius&&Math.abs(object.y-view.position.y)<=radius))
    .map(object=>({object,base:keyServices.trainerScripts[object.script]}))
    .filter(row=>sourceRematches.get(row.base)?.mapId===view.mapId);
}
function nextRematch(world, base) {
  const row=sourceRematches.get(base),state=world?.剧情?.场地服务?.items;
  if (!row || !state?.trainersDefeated?.[base]) return null;
  let index=1;
  for (;index<row.stages.length;index++) {
    if (row.stages[index]==='SKIP') continue;
    if (!state.trainersDefeated[row.stages[index]]) break;
  }
  index=Math.min(index,row.stages.length-1);
  const visited=world?.委托?.探访地点 || [];
  const visitedNode=id=>(Array.isArray(visited)&&visited.includes(id)) || world?.剧情?.探访记录?.some?.(row=>row.node===id) || world?.tileWorld?.visited?.[id==='celadon'?'MAP_CELADON_CITY':'MAP_FUCHSIA_CITY'];
  const gates=[true,hasKeyItem(world,'vsseeker'),visitedNode('celadon'),visitedNode('fuchsia'),world?.剧情?.联盟进度>=5,hasFlag(world,['CanLinkWithRS'])||world?.tileWorld?.flags?.FLAG_SYS_CAN_LINK_WITH_RS===true];
  while(index>0&&(!gates[index]||row.stages[index]==='SKIP'))index--;
  return index>0?{index,id:row.stages[index],definition:keyServices.trainers[row.stages[index]]}:null;
}
function observeMapInteraction(world, intent) {
  if (!hasKeyItem(world,'famechecker') || !intent?.script || intent.mapId!==world?.tileWorld?.mapId) return;
  const view=localMapView(world);
  if (!view || !Number.isInteger(intent.x) || Math.abs(view.position.x-intent.x)+Math.abs(view.position.y-intent.y)>1) return;
  if (!view.interactables.some(object=>object.x===intent.x&&object.y===intent.y&&object.script===intent.script)) return;
  const source=keyServices.fameScripts[intent.script];
  if (!source) return;
  const entries=source.entries.map(id=>keyServices.fame.find(row=>row.id===id)).filter(Boolean);
  ensure(world);const state=itemState(world);state.fame ||= {};
  for (const row of entries) state.fame[row.id]={mapId:intent.mapId,script:intent.script,storyTurn:world.地图.轮次};
  const text=entries.map(row=>`${row.name}：${row.textZh}`).join('\n');
  if (text) describe(world,text,{action:'field-fame-observed',entries:entries.map(row=>row.id),text});
}
function mapChanged(world, fromMap, toMap) {
  if (fromMap!==toMap && world?.剧情?.场地服务?.items) {
    world.剧情.场地服务.items.flute=null;
    world.剧情.场地服务.items.vsReady={};
  }
}
function encounterRate(world, baseRate) {
  let rate = Math.max(0,Math.floor(baseRate * 16));
  const flute = world?.剧情?.场地服务?.items?.flute;
  if (flute === 'whiteflute') rate += Math.floor(rate / 2);
  else if (flute === 'blackflute') rate = Math.floor(rate / 2);
  if (world?.队伍?.[0]?.携带道具 === 'cleansetag') rate = Math.floor(rate * 2 / 3);
  return Math.min(1600,rate);
}
function repelAllows(world, level) {
  if (!(world?.剧情?.场地服务?.items?.repelSteps > 0)) return true;
  const lead = (world.队伍 || []).find(mon => mon.当前HP > 0 && !mon.isEgg && !mon.是蛋 && mon.蛋 !== true);
  return Boolean(lead && level >= lead.等级);
}
function validateEncounterMethod(world, method) {
  const reason=seviiWorld.encounterReason(world);if(reason)throw Error(reason);
  if (['oldrod','goodrod','superrod'].includes(method) && !hasKeyItem(world,method)) throw Error('需要真实持有对应钓竿。');
  if (method === 'water') {
    const surf=require('./field-skills.cjs').fieldActions(world).find(action=>action.id==='surf');
    if (!surf?.enabled) throw Error(surf?.reason || '水面探索需要同行伙伴学会冲浪并取得粉红徽章。');
  }
}

function inventoryOptions(world, busy) {
  const options = [], add = (id,label,payload,enabled=true,reason='') => options.push(option(id,label,payload,!busy&&enabled,busy?'请先结束当前遭遇。':reason));
  for (const id of fieldItemIds) if (countItem(world,id) > 0) {
    const state = world?.剧情?.场地服务?.items;
    const enabled = !repelSteps[id] || !(state?.repelSteps > 0);
    const entrance = state?.entrance;
    const canEscape = id !== 'escaperope' || escapingNodes.has(node(world)) && entrance?.inside === node(world) && mapNodes.has(entrance.outside);
    add('field-use-item',`使用${itemName(id)}`,{item:id},enabled&&canEscape,!enabled?'之前的喷雾仍有效。':!canEscape?'需要在可离开的洞窟内，且已有真实入口记录。':'');
  }
  for (const rod of ['oldrod','goodrod','superrod']) if (hasKeyItem(world,rod)) {
    const pool = encounters.habitat(world,node(world),rod);
    if (pool?.species.length) add('field-fish',`使用${itemName(rod)}垂钓`,{item:rod});
  }
  if(encounters.habitat(world,node(world),'water')?.species.length){
    let reason='';try {validateEncounterMethod(world,'water');}catch(error){reason=error.message;}
    add('field-search-wild','按当地遭遇率观察水面',{method:'water'},!reason,reason);
  }
  if (require('./progression-rules.cjs').shopFor(world).available) {
    for (const [id,count] of Object.entries(world?.背包?.物品 || {})) {
      const source = sourceItems.get(id);
      if (count > 0 && source?.sourcePrice > 0 && source.sourcePocket!=='POCKET_KEY_ITEMS' && !/^hm\d+$/.test(id)) add('field-sell-item',`出售${itemName(id)}×1（${Math.floor(source.sourcePrice/2)}元）`,{item:id,count:1});
    }
  }
  for (const id of ['townmap','tmcase','berrypouch','teachytv','powderjar','famechecker']) if (hasKeyItem(world,id)) add('field-read-key-item',`查看${itemName(id)}`,{item:id});
  if (hasKeyItem(world,'vsseeker')) {
    const charge=world?.剧情?.场地服务?.items?.vsCharge||0,trainers=nearbySourceTrainers(world,7);
    if (trainers.length) add('field-use-vs-seeker',`使用对战寻呼器（充能${charge}/100）`,{},charge>=100,`还需实际行走${100-charge}步。`);
  }
  for (const row of nearbySourceTrainers(world)) {
    const defeated=world?.剧情?.场地服务?.items?.trainersDefeated?.[row.base],ready=world?.剧情?.场地服务?.items?.vsReady?.[row.base];
    if (!defeated || ready?.mapId===world.tileWorld.mapId) add('field-challenge-source-trainer',`${defeated?'再战':'挑战'}${keyServices.trainers[row.base].name}`,{trainerId:row.base});
  }
  if (node(world)==='pallet' && hasKeyItem(world,'oaksparcel')) add('field-deliver-oak-parcel','将包裹交给大木博士',{item:'oaksparcel'});
  for (const mon of world.队伍 || []) if (mon.持有邮件) add('field-read-mail',`阅读${mon.昵称}携带的邮件`,{uid:mon.uid});
  return options;
}

function applyInventory(world, action, payload, storyTurn) {
  const id = String(payload.item || ''), state = itemState(world);
  if (action === 'field-use-item') {
    if (!fieldItemIds.has(id) || countItem(world,id) < 1) throw Error('背包中没有可使用的这件场地道具。');
    if (repelSteps[id]) {
      if (state.repelSteps > 0) throw Error('之前的喷雾仍然有效。');
      state.repelSteps = repelSteps[id]; world.背包.物品[id]--;
      describe(world,`${itemName(id)}开始生效，剩余${state.repelSteps}步；较低等级的普通野生遭遇会被阻止。`,{action,item:id,steps:state.repelSteps});
    } else if (id.endsWith('flute')) {
      state.flute = id;
      describe(world,`吹响${itemName(id)}，当地野外观察的遭遇率${id==='blackflute'?'减半':'提高一半'}；切换地点后结束。`,{action,item:id,reusable:true});
    } else {
      const entrance = state.entrance;
      if (!escapingNodes.has(node(world)) || entrance?.inside !== node(world) || !mapNodes.has(entrance.outside)) throw Error('这里无法使用离洞绳，或尚无实际入口记录。');
      const destination = mapNodes.get(entrance.outside);
      world.背包.物品[id]--;world.地图.节点=destination.id;world.地图.地点=destination.name;state.flute=null;delete state.entrance;
      describe(world,`使用离洞绳回到实际进入前的${destination.name}。`,{action,item:id,destination:destination.id});
    }
  } else if (action === 'field-fish' || action === 'field-search-wild') {
    const fishing = action === 'field-fish', version = encounters.version(world);
    if (fishing && (!['oldrod','goodrod','superrod'].includes(id) || !hasKeyItem(world,id))) throw Error('需要真实持有对应钓竿。');
    const method = fishing ? id : payload.method || 'land';
    if (!fishing && !['land','water'].includes(method)) throw Error('普通野外观察只支持陆地或水面；垂钓请使用实际持有的钓竿。');
    validateEncounterMethod(world,method);
    const pool = encounters.habitat(world,node(world),method);
    if (!pool?.species.length) throw Error('当前位置没有这种方式的遭遇池。');
    const sequence = ++state.searches, seed = `${node(world)}:${world.地图.轮次}:${sequence}`;
    const roll = require('node:crypto').createHash('sha256').update(seed).digest().readUInt16LE(0) % 1600;
    // This explicit observation is one encounter check, not an automatic
    // cartridge walking loop. Both paths include unlocked local habitats.
    const selected = encounters.rollHabitat(world,node(world),pool,{seed});
    const found = fishing || roll < encounterRate(world,pool.rate);
    const allowed = fishing || repelAllows(world,selected.level);
    if (!fishing) advanceSteps(world,1,{charge:false});
    if (!found || !allowed) {
      describe(world,allowed?'这次观察没有遇见野生宝可梦。':'喷雾阻止了低于首位可战斗伙伴等级的普通野生遭遇。',{action,encounter:false,repelled:!allowed});
      return true;
    }
    const turn = world.地图.轮次 + 1, mon = require('./mvu.cjs').makeMon(selected.speciesId,selected.level,`field-${method}-${node(world)}-${turn}-${sequence}`,{wild:true});
    world.地图.轮次=turn;world.遭遇={类型:'wild',训练家:'野生宝可梦',版本:version,方法:pool.method,来源地图:pool.sourceMap,队伍:[mon]};
    world.战斗={轮次:turn,状态:'pending',结果:'',摘要:`${fishing?'垂钓时':'观察时'}遇见野生的${mon.昵称}。`,操作序号:0};
    state.lastResult={action,encounter:true,speciesId:selected.speciesId};
  } else if (action === 'field-sell-item') {
    const source = sourceItems.get(id), count = payload.count ?? 1;
    if (!require('./progression-rules.cjs').shopFor(world).available) throw Error('这里没有可收购物品的商店。');
    if (!source || source.sourcePrice <= 0 || source.sourcePocket==='POCKET_KEY_ITEMS' || /^hm\d+$/.test(id)) throw Error('这件物品不能在这里出售。');
    if (!Number.isSafeInteger(count) || count < 1 || count > 99 || countItem(world,id) < count) throw Error('出售数量无效或库存不足。');
    const gain = Math.floor(source.sourcePrice / 2) * count;
    if (world.训练家.金钱 + gain > 999999) throw Error('金钱达到上限，本次没有出售。');
    world.背包.物品[id]-=count;world.训练家.金钱+=gain;
    describe(world,`出售${itemName(id)}×${count}，获得${gain}元。`,{action,item:id,count,coins:gain});
  } else if (action === 'field-read-key-item') {
    if (!hasKeyItem(world,id)) throw Error('需要真实持有对应关键物品。');
    let text;
    if (id === 'townmap') text = [...mapNodes.values()].map(row=>`${row.name}：${row.links.map(link=>mapNodes.get(link)?.name).filter(Boolean).join('、')}`).join('；');
    else if (id === 'tmcase') text = require('./public/data/tmhm.json').filter(row=>countItem(world,row.id)>0).map(row=>`${row.id.toUpperCase()}×${countItem(world,row.id)}`).join('、') || '当前没有已持有的招式学习器。';
    else if (id === 'berrypouch') text = [...sourceItems.values()].filter(row=>row.sourcePocket==='POCKET_BERRY_POUCH'&&countItem(world,row.id)>0).map(row=>`${itemName(row.id)}×${countItem(world,row.id)}`).join('、') || '当前没有已持有的树果。';
    else if (id === 'teachytv') text = '战斗需等待真实行动结算；捕捉仅适用于野生遭遇，先削减体力与施加合法状态可改变成功率；学习招式需核对物种兼容性。';
    else if (id === 'powderjar') text = `当前树果粉末：${seviiServices.powderAmount(state)}。`;
    else if (id === 'famechecker') text = keyServices.fame.map(row=>`${row.name}·${row.index+1}/6：${state.fame?.[row.id]?row.textZh:'尚未收集'}`).join('\n');
    else throw Error('此关键物品尚无可查看的服务。');
    describe(world,`${itemName(id)}：${text}`,{action,item:id,text});
  } else if (action === 'field-use-vs-seeker') {
    if (!hasKeyItem(world,'vsseeker')) throw Error('需要真实持有对战寻呼器。');
    if ((state.vsCharge||0)<100) throw Error('对战寻呼器尚未走满100步充能。');
    const nearby=nearbySourceTrainers(world,7);
    if (!nearby.length) throw Error('当前室外视野内没有原作可再战训练家。');
    state.vsCharge=0;state.vsReady={};state.vsUses=(state.vsUses||0)+1;
    const responses=[];
    for (const row of nearby) {
      const rematch=nextRematch(world,row.base),name=keyServices.trainers[row.base].name;
      if (!state.trainersDefeated?.[row.base]) {responses.push(`${name}：还没有完成首次挑战。`);continue;}
      const random=require('node:crypto').createHash('sha256').update(`${world.地图.轮次}:${state.vsUses}:${row.base}`).digest()[0]%100;
      if (rematch && random>=30) {state.vsReady[row.base]={mapId:world.tileWorld.mapId,trainerId:rematch.id,stepsLeft:100};responses.push(`${name}回应了再战邀请。`);}
      else responses.push(`${name}这次没有接受邀请。`);
    }
    const text=responses.join('\n');describe(world,text,{action,responses,text});
  } else if (action === 'field-challenge-source-trainer') {
    const base=String(payload.trainerId||''),nearby=nearbySourceTrainers(world).find(row=>row.base===base);
    if (!nearby) throw Error('请实际走到这位原作训练家附近。');
    const fought=state.trainersDefeated?.[base],ready=state.vsReady?.[base];
    if (fought && (!ready || ready.mapId!==world.tileWorld.mapId || ready.stepsLeft<=0)) throw Error('这位训练家当前没有有效的寻呼再战回应。');
    const trainerId=fought?ready.trainerId:base,definition=keyServices.trainers[trainerId];
    if (!definition?.team?.length) throw Error('没有可用的原作队伍。');
    const team=definition.team.map(entry=>{
      const iv=Math.floor(entry.iv*31/255);
      return {...entry,moves:entry.moves.length?entry.moves:undefined,ivs:{hp:iv,atk:iv,def:iv,spa:iv,spd:iv,spe:iv}};
    });
    startBattle(world,{trainer:definition.name,title:`${definition.name}的${fought?'再战':'挑战'}`,theme:'trainer',fieldEvent:`source-trainer:${base}`,sourceTrainerId:trainerId,team});
    world.遭遇.sourceTrainerBase=base;world.遭遇.sourceTrainerClass=definition.classId;
    world.遭遇.npcId=({YOUNGSTER:'youngster',BUG_CATCHER:'bug_catcher',LASS:'lass',HIKER:'hiker',PICNICKER:'picnicker',CAMPER:'camper',FISHERMAN:'fisherman',BIRD_KEEPER:'bird_keeper',BEAUTY:'beauty',BIKER:'biker',CUE_BALL:'cue_ball',ENGINEER:'engineer',GAMER:'gambler',ROCKER:'rocker',SAILOR:'sailor',SWIMMER_M:'swimmer_m',SWIMMER_F:'swimmer_f',TAMER:'tamer',PSYCHIC:'psychic',SUPER_NERD:'super_nerd',JUGGLER:'juggler',POKEMANIAC:'pokemaniac',BLACK_BELT:'blackbelt',COOLTRAINER:'cool_trainer_m'})[definition.classId]||'';
    if (ready) delete state.vsReady[base];
  } else if (action === 'field-deliver-oak-parcel') {
    needAt(world,'pallet');
    if (!hasKeyItem(world,'oaksparcel')) throw Error('背包中没有大木博士的包裹。');
    removeKeyItem(world,'oaksparcel');state.parcelDelivered=true;
    describe(world,'大木博士核对并收下包裹。这次交付已记下，已有图鉴与开局物品不会再次发放。',{action,item:'oaksparcel',delivered:true});
  } else if (action === 'field-read-mail') {
    const mon = (world.队伍 || []).find(row=>row.uid===payload.uid), mail = mon?.持有邮件;
    if (!mail || !mailIds.has(mail.itemId)) throw Error('这位同行伙伴没有可阅读的邮件。');
    describe(world,String(mail.message || ''),{action,uid:mon.uid,mail:clone(mail)});
  } else return false;
  return true;
}

function ensure(world) {
  if (!isRecord(world)) throw new TypeError('需要关都世界状态。');
  if (!isRecord(world.剧情)) world.剧情 = {};
  let state = world.剧情.场地服务;
  if (!isRecord(state)) state = world.剧情.场地服务 = {};
  for (const key of ['claimed', 'cleared', 'fossils']) if (!isRecord(state[key])) state[key] = {};
  if (state.giftChosen !== null && ![106, 107].includes(state.giftChosen)) state.giftChosen = null;
  return world;
}

function validate(value) {
  const world = worldOf(value), state = world?.剧情?.场地服务;
  if (!isRecord(state) || !isRecord(state.claimed) || !isRecord(state.cleared) || !isRecord(state.fossils)) throw new Error('场地服务存档结构无效。');
  if (state.giftChosen !== null && ![106, 107].includes(state.giftChosen)) throw new Error('格斗道场礼物选择无效。');
  for (const record of [state.claimed, state.cleared, state.fossils]) {
    for (const val of Object.values(record)) if (typeof val !== 'boolean' && !isRecord(val) && val !== null && typeof val !== 'string') throw new Error('场地服务记录值无效。');
  }
  if (state.fossils.chosen !== undefined && ![null, 'helixfossil', 'domefossil'].includes(state.fossils.chosen)) throw new Error('化石选择记录无效。');
  if (state.fossils.survey !== undefined) {
    const survey = state.fossils.survey;
    if (!isRecord(survey) || !['choose', 'selected', 'completed'].includes(survey.stage)) throw new Error('尼比博物馆化石调查记录无效。');
    if (survey.stage === 'choose' && (survey.route !== null || survey.readyAt !== null)) throw new Error('化石调查分支记录无效。');
    if (['selected', 'completed'].includes(survey.stage) && (!['stabilize', 'expedite'].includes(survey.route) || !Number.isSafeInteger(survey.readyAt) || survey.readyAt < 0)) throw new Error('化石调查路线记录无效。');
  }
  for (const [id, pending] of Object.entries(state.fossils.pending || {})) {
    if (!fossilItems.has(id) || !isRecord(pending) || !Number.isSafeInteger(pending.readyAt) || pending.readyAt < 0 || pending.speciesId !== revived[id]?.speciesId) throw new Error('待领取化石复活记录无效。');
  }
  for (const [id, value] of Object.entries(state.fossils.revived || {})) if (!fossilItems.has(id) || typeof value !== 'boolean') throw new Error('化石复活记录无效。');
  if (state.items!==undefined) {
    const items=state.items;
    if (!isRecord(items) || !Number.isSafeInteger(items.repelSteps) || items.repelSteps<0 || items.repelSteps>250 || ![null,'blackflute','whiteflute'].includes(items.flute) || !Number.isSafeInteger(items.searches) || items.searches<0) throw Error('场地道具效果记录无效。');
    if (items.vsCharge!==undefined && (!Number.isSafeInteger(items.vsCharge)||items.vsCharge<0||items.vsCharge>100)) throw Error('对战寻呼器充能无效。');
    if (items.entrance && (!isRecord(items.entrance)||!escapingNodes.has(items.entrance.inside)||!mapNodes.get(items.entrance.inside)?.links.includes(items.entrance.outside))) throw Error('离洞绳入口记录无效。');
    if (items.fame!==undefined && (!isRecord(items.fame)||Object.keys(items.fame).some(id=>!keyServices.fame.some(row=>row.id===id)))) throw Error('名声感知器记录无效。');
    if (items.trainersDefeated!==undefined && (!isRecord(items.trainersDefeated)||Object.entries(items.trainersDefeated).some(([id,won])=>!keyServices.trainers[id]||won!==true))) throw Error('原作训练家胜场记录无效。');
    if (items.vsReady!==undefined && (!isRecord(items.vsReady)||Object.entries(items.vsReady).some(([id,ready])=>!keyServices.rematches.some(row=>row.base===id&&row.mapId===ready.mapId&&row.stages.includes(ready.trainerId))||!Number.isSafeInteger(ready.stepsLeft)||ready.stepsLeft<1||ready.stepsLeft>100))) throw Error('对战寻呼器回应无效。');
  }
  seviiServices.validate(state);
  trailTrial.validate(world);
  if(state.sevii?.tanoby&&!seviiWorld.validPuzzle(state.sevii.tanoby))throw Error('遗迹岩石谜题存档无效。');
  return true;
}

function hasKeyItem(world, id) {
  const keys = world?.背包?.关键物品;
  if (Array.isArray(keys)) return keys.some(item => String(typeof item === 'string' ? item : item?.id || item?.item || '').toLowerCase() === id.toLowerCase());
  return isRecord(keys) && (keys[id] === true || (Number.isInteger(keys[id]) && keys[id] > 0));
}

function addKeyItem(world, id, name) {
  const bag = world.背包 || (world.背包 = {});
  if (!Array.isArray(bag.关键物品) && !isRecord(bag.关键物品)) bag.关键物品 = [];
  if (hasKeyItem(world, id)) throw new Error(`${name}已经在背包中。`);
  if (Array.isArray(bag.关键物品)) bag.关键物品.push(id);
  else bag.关键物品[id] = true;
}

function removeKeyItem(world, id) {
  const keys = world?.背包?.关键物品;
  if (Array.isArray(keys)) {
    const index = keys.findIndex(item => String(typeof item === 'string' ? item : item?.id || item?.item || '').toLowerCase() === id.toLowerCase());
    if (index < 0) return false;
    keys.splice(index, 1); return true;
  }
  if (isRecord(keys) && hasKeyItem(world, id)) { delete keys[id]; return true; }
  return false;
}

function requireBagRoom(world, id) {
  const count = world?.背包?.物品?.[id];
  if (!Number.isInteger(count)) throw new Error('背包未配置该道具。');
  if (count >= 999) throw new Error('背包中的物品已达到数量上限。');
}
function giveBagItem(world, id) { requireBagRoom(world, id); world.背包.物品[id]++; }
function node(world) { return world?.地图?.节点; }
function caughtSpeciesCount(world) {
  const seen = new Set((world?.统计?.捕获图鉴 || []).filter(id=>Number.isInteger(id)&&id>=1&&id<=151));
  for (const mon of [...(world?.队伍 || []), ...(world?.电脑 || [])]) {
    const id = Number(mon?.收服图鉴编号 || mon?.图鉴编号);
    if (Number.isInteger(id) && id >= 1 && id <= 151) seen.add(id);
  }
  return seen.size;
}

function hasFlag(world, names) {
  const wanted = new Set(names.map(name => name.toLowerCase().replace(/[^a-z]/g, '')));
  const roots = [world?.剧情?.关都事件?.标记, world?.剧情?.关都事件, world?.剧情?.标记, world?.剧情];
  for (const root of roots) if (isRecord(root)) for (const [key, value] of Object.entries(root)) {
    if (wanted.has(key.toLowerCase().replace(/[^a-z]/g, '')) && (value === true || value === 1)) return true;
  }
  return false;
}
function hasMove(world, id) {
  return (world?.队伍 || []).some(mon => (mon?.招式 || []).some(move => String(typeof move === 'string' ? move : move?.id || '').toLowerCase() === id));
}
function hasBadges(world, count) { return (world?.训练家?.徽章 || []).length >= count; }
function canAccessPewterFossilSurvey(world) {
  return hasNationalDex(world) && hasMove(world, 'cut') && (world?.训练家?.徽章 || []).includes('蓝色徽章');
}
function option(id, label, payload = {}, enabled = true, reason = '') {
  return {id, label, enabled, ...(reason ? {reason} : {}), ...(Object.keys(payload).length ? {payload} : {})};
}
function canMakeDryBerryTreat(world) {
  return node(world) === 'water-labyrinth' && world.剧情?.关都事件?.标记?.waterLabyrinthFeebasLog === true;
}
function dryBerryTreatTargets(world) {
  return (world.队伍 || []).filter(mon => mon.图鉴编号 === 349 && (mon.美丽度 ?? 0) < feebasBeauty);
}
function serviceOptions(world, {storyTurn} = {}) {
  const saved = world?.剧情?.场地服务 || {};
  const state = {claimed: {}, cleared: {}, fossils: {}, giftChosen: null, ...saved,
    claimed: isRecord(saved.claimed) ? saved.claimed : {}, cleared: isRecord(saved.cleared) ? saved.cleared : {},
    fossils: isRecord(saved.fossils) ? saved.fossils : {}};
  const at = node(world), out = [];
  const busy = world?.战斗?.状态 !== 'finished';
  const add = entry => out.push(entry);
  if (canMakeDryBerryTreat(world)) {
    const enough = world.训练家.金钱 >= dryBerryTreatPrice;
    for (const mon of dryBerryTreatTargets(world)) {
      add(option('field-feebas-treat', `给${mon.昵称 || '丑丑鱼'}做干味点心 · 美丽度 ${mon.美丽度 ?? 0}/${feebasBeauty} · ₽${dryBerryTreatPrice}`,
        {uid:mon.uid}, enough && !busy, busy ? '请先结束当前遭遇。' : enough ? '' : '金钱不足。'));
    }
  }
  if(at==='celadon'&&!state.claimed.tea&&!hasKeyItem(world,'tea'))add(option('field-claim-tea','从玉虹公馆领取热茶',{item:'tea'},!busy,busy?'请先结束当前遭遇。':''));
  if (at === 'route11' && !state.claimed.itemfinder && !hasKeyItem(world, 'itemfinder')) {
    const enough = caughtSpeciesCount(world) >= 30;
    add(option('field-claim-itemfinder', '领取探宝器', {item: 'itemfinder'}, enough && !busy,
      busy ? '请先结束当前遭遇。' : enough ? '' : `已收服图鉴达到30种后可领取（当前${caughtSpeciesCount(world)}种）。`));
  }
  if (['route12', 'route16'].includes(at)) {
    const event = `snorlax:${at}`, cleared = state.cleared[event] === true;
    if (!cleared) add(option('field-awaken-snorlax', '用宝可梦笛子唤醒卡比兽', {id: at}, hasFlag(world, ['pokeflute', 'pokemonFlute']) && !busy,
      busy ? '请先结束当前遭遇。' : hasFlag(world, ['pokeflute', 'pokemonFlute']) ? '' : '需要持有宝可梦笛子。'));
    const itemKey = `leftovers:${at}`;
    if (cleared && hasKeyItem(world, 'itemfinder') && !state.claimed[itemKey]) add(option('field-search-itemfinder', '用探宝器找到隐藏的剩饭', {item: 'leftovers', id: at}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  if (at === 'pokemon-tower' && hasFlag(world, ['FujiRescued', 'MrFujiRescued']) && hasKeyItem(world, 'itemfinder') && !state.claimed.soothebell) {
    add(option('field-search-itemfinder', '用探宝器找到安抚之铃', {item: 'soothebell'}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  if (at === 'viridian' && hasBadges(world, 8) && hasKeyItem(world, 'itemfinder') && !state.claimed.machobrace) {
    add(option('field-search-itemfinder', '用探宝器找到强制锻炼器', {item: 'machobrace'}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  if (at === 'pewter' && hasMove(world, 'cut') && (world?.训练家?.徽章 || []).includes('蓝色徽章') && !state.claimed.oldamber && !hasKeyItem(world, 'oldamber')) {
    add(option('field-claim-oldamber', '从博物馆后门领取秘密琥珀', {item: 'oldamber'}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  if (at === 'pewter' && hasNationalDex(world)) {
    const survey = state.fossils.survey;
    if (!survey) add(option('field-start-fossil-survey', '协助核对博物馆的丰缘化石样本', {}, canAccessPewterFossilSurvey(world) && !busy,
      busy ? '请先结束当前遭遇。' : canAccessPewterFossilSurvey(world) ? '' : '需要居合斩和蓝色徽章，进入博物馆后勤区。'));
    else if (survey.stage === 'choose') {
      add(option('field-choose-fossil-survey-route', '先稳固湿度箱，保留完整档案', {route: 'stabilize'}, !busy, busy ? '请先结束当前遭遇。' : ''));
      add(option('field-choose-fossil-survey-route', '启用临时干燥间，优先装运', {route: 'expedite'}, !busy, busy ? '请先结束当前遭遇。' : ''));
    } else if (survey.stage === 'selected' && storyNumber(world, storyTurn) >= survey.readyAt) {
      add(option('field-complete-fossil-survey', '完成双化石样本交接', {}, !busy, busy ? '请先结束当前遭遇。' : ''));
    }
  }
  if (at === 'mt-moon' && !state.cleared['fossil-researcher']) add(option('field-challenge-fossil-researcher', '挑战化石研究员', {}, !busy, busy ? '请先结束当前遭遇。' : ''));
  if (at === 'mt-moon' && state.cleared['fossil-researcher'] && !state.fossils.chosen) {
    add(option('field-choose-fossil', '选择贝壳化石', {item: 'helixfossil'}, !busy, busy ? '请先结束当前遭遇。' : ''));
    add(option('field-choose-fossil', '选择甲壳化石', {item: 'domefossil'}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  if (at === 'cinnabar') {
    for (const id of fossilItems) {
      if (hasKeyItem(world, id) && !state.fossils.pending?.[id] && !state.fossils.revived?.[id]) add(option('field-revive-fossil', `交出${DATA.items[id === 'oldamber' ? 'oldamber-fossil' : id].name}复活宝可梦`, {item: id}, !busy, busy ? '请先结束当前遭遇。' : ''));
      const pending = state.fossils.pending?.[id];
      if (pending && storyNumber(world, storyTurn) >= pending.readyAt) add(option('field-claim-revived-fossil', `领取复活的${revived[id].name}`, {item: id}, !busy, busy ? '请先结束当前遭遇。' : ''));
    }
  }
  if (at === 'saffron' && !state.cleared.dojo) add(option('field-challenge-dojo', '挑战格斗道场', {}, !busy && (world?.队伍 || []).some(mon => Number(mon?.当前HP) > 0), busy ? '请先结束当前遭遇。' : '队伍中至少需要一只未倒下的宝可梦。'));
  if (at === 'saffron' && state.cleared.dojo && state.giftChosen === null) {
    add(option('field-choose-dojo-gift', '领取飞腿郎', {id: 106}, !busy, busy ? '请先结束当前遭遇。' : ''));
    add(option('field-choose-dojo-gift', '领取快拳郎', {id: 107}, !busy, busy ? '请先结束当前遭遇。' : ''));
  }
  return out.concat(orangeRoute.options(world,seviiApi),trailTrial.options(world),seviiServices.options(world,seviiApi),seviiWorld.options(world,seviiApi),inventoryOptions(world,busy));
}

function needAt(world, location) { if (node(world) !== location) throw new Error('当前位置无法进行这项场地服务。'); }
function needFinished(world) { if (world?.战斗?.状态 !== 'finished') throw new Error('请先结束当前遭遇。'); }
function storyNumber(world, storyTurn) { return Number.isSafeInteger(storyTurn) && storyTurn >= 0 ? storyTurn : Number(world?.地图?.轮次) || 0; }
function startBattle(world, {type = 'trainer', trainer, title, theme, fieldEvent, fixed = true, team, sourceTrainerId, itemInventory, singleBattle, doubleBattle}) {
  needFinished(world);
  const turn = (Number(world?.地图?.轮次) || 0) + 1, mvu = require('./mvu.cjs');
  const uidPrefix=sourceTrainerId?`source-trainer-${sourceTrainerId}`:`field-${fieldEvent}`;
  const roster = team.map((entry, index) => mvu.makeMon(entry.speciesId, entry.level, `${uidPrefix}-${turn}-${index}`,
    {moves:entry.moves,ivs:entry.ivs,heldItem:entry.heldItem,wild:type==='wild'}));
  world.地图.轮次 = turn;
  world.遭遇 = {类型: type, 训练家: trainer, 队伍: roster, fieldEvent, 固定遭遇: fixed, title, theme, ...(sourceTrainerId?{sourceTrainerId}:{}),
    ...(itemInventory?{itemInventory,itemPolicy:{maxUses:1,allowed:Object.keys(itemInventory)}}:{}),...(singleBattle?{singleBattle:true}:{}),...(doubleBattle?{doubleBattle:true}:{})};
  world.战斗 = {轮次: turn, 状态: 'pending', 结果: '', 摘要: `${title}：${trainer}现身。`, 操作序号: 0};
  return world;
}

const seviiApi = {hasKey:hasKeyItem,addKey:addKeyItem,removeKey:removeKeyItem,hasMove,itemName,addItem:giveBagItem,
  startBattle,moveTo(world,to) {
    recordTravel(world,node(world),to);world.地图.节点=to;world.地图.地点=mapNodes.get(to).name;world.遭遇=null;
  },itemState,caughtCount:caughtSpeciesCount,describe};

function apply(value, action, payload = {}, {storyTurn} = {}) {
  const source = worldOf(value);
  if (!isRecord(source)) throw new TypeError('需要关都世界状态。');
  const next = cloneWorld(source), world = ensure(next), state = world.剧情.场地服务;
  if (action === 'field-trial') {
    trailTrial.apply(world,payload,{startBattle,describe});
    return next;
  }
  needFinished(world);
  if (orangeRoute.apply(world,action,payload,seviiApi)||seviiWorld.apply(world,action,payload,seviiApi)||seviiServices.apply(world,action,payload,seviiApi)||applyInventory(world,action,payload,storyTurn)) return next;
  const id = String(payload?.item || payload?.id || '');
  if (action === 'field-feebas-treat') {
    if (!canMakeDryBerryTreat(world)) throw new Error('请先完成水上迷宫的旧浮标调查。');
    const mon = dryBerryTreatTargets(world).find(candidate => candidate.uid === payload.uid);
    if (!mon) throw new Error('队伍中没有这只需要干味点心的丑丑鱼。');
    if (world.训练家.金钱 < dryBerryTreatPrice) throw new Error('金钱不足。');
    world.训练家.金钱 -= dryBerryTreatPrice;
    mon.美丽度 = Math.min(feebasBeauty, (mon.美丽度 ?? 0) + 45);
    const hint = mon.美丽度 === feebasBeauty ? '下次升级时，它就有机会进化。' : '';
    const text = `引水员把新做的干味树果点心递给${mon.昵称 || '丑丑鱼'}。美丽度 ${mon.美丽度}/${feebasBeauty}。${hint}`;
    describe(world, text, {action,uid:mon.uid,beauty:mon.美丽度,cost:dryBerryTreatPrice,text});
  } else if (action==='field-claim-tea'){
    needAt(world,'celadon');if(state.claimed.tea||hasKeyItem(world,'tea'))throw Error('玉虹公馆的热茶只能领取一次。');
    addKeyItem(world,'tea','热茶');state.claimed.tea=true;
  } else if (action === 'field-claim-itemfinder') {
    needAt(world, 'route11');
    if (state.claimed.itemfinder || caughtSpeciesCount(world) < 30) throw new Error('需在11号道路且已收服至少30种宝可梦；探宝器只能领取一次。');
    addKeyItem(world, 'itemfinder', '探宝器'); state.claimed.itemfinder = true;
  } else if (action === 'field-awaken-snorlax') {
    const at = node(world);
    if (!['route12', 'route16'].includes(at)) throw new Error('这里没有挡路的卡比兽。');
    if (!hasFlag(world, ['pokeflute', 'pokemonFlute'])) throw new Error('需要宝可梦笛子才能唤醒卡比兽。');
    const fieldEvent = `snorlax:${at}`;
    if (state.cleared[fieldEvent]) throw new Error('这只卡比兽已经处理过。');
    const spec = DATA.encounters[`${at}-snorlax`];
    startBattle(world, {type: 'wild', trainer: spec.name, title: '沉睡的卡比兽', theme: 'snorlax', fieldEvent, team: [{speciesId: spec.speciesId, level: spec.level}]});
  } else if (action === 'field-search-itemfinder') {
    const at = node(world);
    if (!hasKeyItem(world, 'itemfinder')) throw new Error('需要先取得探宝器。');
    if (id === 'leftovers') {
      if (!['route12', 'route16'].includes(at)) throw new Error('这里没有可用探宝器发现的剩饭。');
      const event = `snorlax:${at}`, claim = `leftovers:${at}`;
      if (!state.cleared[event] || state.claimed[claim]) throw new Error('需要先处理这里的卡比兽；此处的剩饭只能领取一次。');
      giveBagItem(world, 'leftovers'); state.claimed[claim] = true;
    } else if (id === 'soothebell') {
      needAt(world, 'pokemon-tower');
      if (!hasFlag(world, ['FujiRescued', 'MrFujiRescued']) || state.claimed.soothebell) throw new Error('需要先救出富士老人；安抚之铃只能领取一次。');
      giveBagItem(world, 'soothebell'); state.claimed.soothebell = true;
    } else if (id === 'machobrace') {
      needAt(world, 'viridian');
      if (!hasBadges(world, 8) || state.claimed.machobrace) throw new Error('集齐八枚徽章后才能找到力量头带；此物只能领取一次。');
      giveBagItem(world, 'machobrace'); state.claimed.machobrace = true;
    } else throw new Error('探宝器在此处没有发现对应的隐藏物品。');
  } else if (action === 'field-claim-oldamber') {
    needAt(world, 'pewter');
    if (!hasMove(world, 'cut') || !(world?.训练家?.徽章 || []).includes('蓝色徽章') || state.claimed.oldamber) throw new Error('需要居合斩和蓝色徽章；秘密琥珀只能领取一次。');
    addKeyItem(world, 'oldamber', '秘密琥珀'); state.claimed.oldamber = true;
  } else if (action === 'field-start-fossil-survey') {
    needAt(world, 'pewter');
    if (!canAccessPewterFossilSurvey(world) || state.fossils.survey) throw new Error('需要全国图鉴、居合斩和蓝色徽章；这次馆藏调查只能开始一次。');
    state.fossils.survey = {stage: 'choose', route: null, readyAt: null};
    describe(world, '馆员：尼比市博物馆收到一只封存多年的丰缘样本箱，借展清单与湿度封条对不上。\n古生物研究员：我叫佐野，负责核对这批旧样本。箱内的标签分别写着根化石和爪化石；我想把两块都送到红莲研究所复核，不能只挑一块省事。\n馆员：先决定怎么处理。你可以稳住湿度箱，等下一轮再拆封并保全完整记录；也可以启用临时干燥间，马上装运，但档案只能留下运输摘要，原定展柜也会取消。', {action, stage: 'choice', location: 'pewter'});
  } else if (action === 'field-choose-fossil-survey-route') {
    needAt(world, 'pewter');
    const route = String(payload?.route || '');
    const survey = state.fossils.survey;
    if (!canAccessPewterFossilSurvey(world) || !survey || survey.stage !== 'choose' || !['stabilize', 'expedite'].includes(route)) throw new Error('请在尼比市博物馆开始调查后选择一条处理路线。');
    survey.stage = 'selected'; survey.route = route;
    if (route === 'stabilize') {
      survey.readyAt = storyNumber(world, storyTurn) + 1;
      describe(world, '馆员：我们先加固湿度箱，展柜开放推迟一轮。\n研究员佐野：谢谢你保住了原始封条和完整来源笔记。下一故事轮我会完成双样本交接；两块化石都会送往红莲研究所。', {action, route, readyAt: survey.readyAt, consequence: '完整档案；等待一轮'});
    } else {
      survey.readyAt = storyNumber(world, storyTurn);
      describe(world, '馆员：临时干燥间已经启用，原定展柜取消。\n研究员佐野：我们马上装运两块样本。为了赶上运输，馆内只留运输摘要，不再保留这批样本的现场展出档案；根化石和爪化石都会送往红莲研究所。', {action, route, readyAt: survey.readyAt, consequence: '立即交接；取消展柜并压缩档案'});
    }
  } else if (action === 'field-complete-fossil-survey') {
    needAt(world, 'pewter');
    const survey = state.fossils.survey;
    if (!canAccessPewterFossilSurvey(world) || !survey || survey.stage !== 'selected' || storyNumber(world, storyTurn) < survey.readyAt) throw new Error('调查尚未完成；稳固湿度箱的路线需要等到下一故事轮。');
    for (const [id, name] of [['rootfossil', '根化石'], ['clawfossil', '爪化石']]) if (!hasKeyItem(world, id)) addKeyItem(world, id, name);
    survey.stage = 'completed';
    describe(world, `研究员佐野：交接清单核对完毕。根化石和爪化石都已分别封装，放进你的关键物品栏。\n馆员：这次调查已经结案，重复来访可以查看记录，但不会再次发放样本。请到红莲岛宝可梦研究所提交化石；研究所需要一个故事轮复原样本。\n调查路线：${survey.route === 'stabilize' ? '稳固湿度箱，保留完整档案' : '临时干燥间，取消展柜并保留运输摘要'}。`, {action, fossils: ['rootfossil', 'clawfossil'], oneTime: true, route: survey.route});
  } else if (action === 'field-challenge-fossil-researcher') {
    needAt(world, 'mt-moon');
    if (state.cleared['fossil-researcher']) throw new Error('化石研究员已经被击败。');
    const spec = DATA.encounters['mt-moon-researcher'];
    startBattle(world, {trainer: spec.trainer, title: '月见山化石争夺战', theme: 'fossil', fieldEvent: 'fossil-researcher', team: spec.team});
  } else if (action === 'field-choose-fossil') {
    needAt(world, 'mt-moon');
    if (!state.cleared['fossil-researcher'] || state.fossils.chosen || !['helixfossil', 'domefossil'].includes(id)) throw new Error('击败化石研究员后只能选择一种化石。');
    const item = DATA.items[id]; addKeyItem(world, id, item.name); state.fossils.chosen = id;
    require('./journey-rewards.cjs').grant(world,'mtmoon-fossil:first',{mintvoucher:1});
  } else if (action === 'field-revive-fossil') {
    needAt(world, 'cinnabar');
    if (!fossilItems.has(id) || !hasKeyItem(world, id) || state.fossils.pending?.[id] || state.fossils.revived?.[id]) throw new Error('缺少对应化石，或这块化石已经送去复活。');
    if (['helixfossil', 'domefossil'].includes(id) && state.fossils.chosen !== id) throw new Error('只能复活自己选择的化石。');
    if (['rootfossil', 'clawfossil'].includes(id) && state.fossils.survey?.stage !== 'completed') throw new Error('需要先完成尼比市博物馆的双化石调查。');
    if (!removeKeyItem(world, id)) throw new Error('化石未能从背包移除，本次操作未完成。');
    const species = revived[id]; state.fossils.pending ||= {};
    state.fossils.pending[id] = {speciesId: species.speciesId, readyAt: storyNumber(world, storyTurn) + 1};
  } else if (action === 'field-claim-revived-fossil') {
    needAt(world, 'cinnabar');
    const pending = state.fossils.pending?.[id];
    if (!pending || !revived[id] || storyNumber(world, storyTurn) < pending.readyAt) throw new Error('化石尚未复活，请到下一故事轮后再来领取。');
    const party = Array.isArray(world.队伍) ? world.队伍 : (world.队伍 = []);
    const box = Array.isArray(world.电脑) ? world.电脑 : (world.电脑 = []);
    if (party.length >= 6 && box.length >= 420) throw new Error('队伍已满且电脑容量已达420，本次无法领取。');
    const mvu = require('./mvu.cjs'), species = revived[id];
    const mon = mvu.makeMon(species.speciesId, 5, `fossil-${id}-${pending.readyAt}`);
    mon.收服来源 = 'fossil'; mon.收服图鉴编号 = species.speciesId;
    (party.length < 6 ? party : box).push(mon);
    delete state.fossils.pending[id]; state.fossils.revived ||= {}; state.fossils.revived[id] = true;
  } else if (action === 'field-challenge-dojo') {
    needAt(world, 'saffron');
    if (state.cleared.dojo) throw new Error('格斗道场挑战已经完成。');
    if (!(world.队伍 || []).some(mon => Number(mon?.当前HP) > 0)) throw new Error('至少需要一只未倒下的宝可梦才能挑战。');
    const spec = DATA.encounters['saffron-dojo'];
    startBattle(world, {trainer: spec.trainer, title: '金黄市格斗道场', theme: 'dojo', fieldEvent: 'dojo', team: spec.team});
  } else if (action === 'field-choose-dojo-gift') {
    needAt(world, 'saffron');
    const speciesId = Number(payload?.id ?? payload?.speciesId ?? payload?.item);
    if (!state.cleared.dojo || state.giftChosen !== null || ![106, 107].includes(speciesId)) throw new Error('击败道场馆主后只能选择一只格斗宝可梦。');
    const party = Array.isArray(world.队伍) ? world.队伍 : (world.队伍 = []), box = Array.isArray(world.电脑) ? world.电脑 : (world.电脑 = []);
    if (party.length >= 6 && box.length >= 420) throw new Error('队伍已满且电脑容量已达420，本次无法领取。');
    const mvu = require('./mvu.cjs'), mon = mvu.makeMon(speciesId, 25, `dojo-gift-${speciesId}-${world?.地图?.轮次 || 0}`);
    mon.收服来源 = 'dojo-gift'; mon.收服图鉴编号 = speciesId;
    (party.length < 6 ? party : box).push(mon); state.giftChosen = speciesId;
  } else throw new Error('未知场地服务操作。');
  return next;
}

function onBattleEnd(value) {
  const world = worldOf(value);
  if (!isRecord(world)) return world;
  ensure(world);
  const result = world?.战斗?.结果, fieldEvent = world?.遭遇?.fieldEvent;
  if (typeof fieldEvent !== 'string' || !fieldEvent) return world;
  if (fieldEvent === 'trail-trial') return world;
  if (result==='escaped') seviiServices.onEscape(world.剧情.场地服务,fieldEvent);
  if (!['win','caught'].includes(result)) return world;
  if (result==='win' && keyServices.trainers[world.遭遇?.sourceTrainerId]) {
    const state=itemState(world);state.trainersDefeated ||= {};state.trainersDefeated[world.遭遇.sourceTrainerId]=true;
  }
  world.剧情.场地服务.cleared[fieldEvent] = true;
  return world;
}

module.exports = {DATA, ensure, validate, options: serviceOptions, apply, onBattleEnd, caughtSpeciesCount, recordTravel, advanceSteps, encounterRate, repelAllows, observeMapInteraction, mapChanged, validateEncounterMethod};
