'use strict';

const {trainers, powder, prices} = require('./public/data/frlg-sevii-services.json');
const islands = ['one','two','three','four','five','six','seven'].map(id => 'sevii-' + id);
const tickets = {'navel-rock':'mysticticket', 'birth-island':'auroraticket'};
const destinations = new Set([...islands, ...Object.keys(tickets)]);
const islandNames = new Map(require('./public/data/map.json').filter(row => destinations.has(row.id)).map(row => [row.id,row.name]));
const maxPowder = 99999;
const triangle = [[15,12],[11,14],[15,8],[19,14],[12,11],[18,11],[15,14],[11,14],[19,14],[15,15],[15,10]];
const triangleStepCaps = [4,8,8,8,4,4,4,6,3,3];
const dottedPath = ['上','左','右','下'];
const bikers = ['BIKER_GOON','BIKER_GOON_2','BIKER_GOON_3','CUE_BALL_PAXTON'];
const ember = ['TEAM_ROCKET_GRUNT_43','TEAM_ROCKET_GRUNT_44'];
const warehouse = ['TEAM_ROCKET_GRUNT_42','TEAM_ROCKET_GRUNT_47','TEAM_ROCKET_GRUNT_48','TEAM_ROCKET_ADMIN','TEAM_ROCKET_ADMIN_2','SCIENTIST_GIDEON'];
const battleNames = {CUE_BALL_PAXTON:'暴走族头目帕克斯顿',SCIENTIST_GIDEON:'科学家基甸',
  TEAM_ROCKET_ADMIN:'火箭队干部',TEAM_ROCKET_ADMIN_2:'火箭队仓库负责人'};
const bikerName = id => battleNames[id] || '暴走族';
const bikerTeams = bikers.map(id => ({name:bikerName(id),team:trainers[id].team}));
const hasBerry = bag => Object.keys(powder).some(id => bag?.[id] > 0);
const powderAmount = items => Number.isSafeInteger(items?.berryPowder) && items.berryPowder >= 0 ? items.berryPowder : 0;

function validate(state) {
  if (state.sevii !== undefined) {
    const record = state.sevii;
    if (!record || typeof record !== 'object' || Array.isArray(record)) throw Error('七岛调查记录无效。');
    for (const [key, limit] of [['dotted',dottedPath.length],['triangle',triangle.length]]) {
      if (record[key] !== undefined && (!Number.isInteger(record[key]) || record[key] < 0 || record[key] > limit)) throw Error('岛屿谜题进度无效。');
    }
  }
  if (state.items?.berryPowder !== undefined && powderAmount(state.items) !== state.items.berryPowder) throw Error('树果粉末记录无效。');
}

function offers(world, api) {
  const {hasKey,addKey,removeKey,hasMove,itemName,addItem,startBattle,moveTo,itemState,caughtCount} = api;
  const at = world.地图?.节点;
  const bag = world.背包?.物品 || {};
  const {claimed = {}, cleared = {}, sevii = {}, items} = world.剧情?.场地服务 || {};
  const saved = () => world.剧情.场地服务.sevii ||= {};
  const has = id => hasKey(world,id);
  const add = id => { if (!has(id)) addKey(world,id,itemName(id)); };
  const mark = id => { world.剧情.场地服务.claimed[id] = true; };
  const balance = powderAmount(items);
  const rainbow = has('rainbowpass');
  const regularPass = rainbow || has('tripass');
  const visitedOne = regularPass || claimed['sevii-intro'];
  const detour = rainbow || claimed['sevii-detour'] || has('ruby') || has('tripass')&&!claimed['sevii-intro']&&!has('meteorite');
  const national = rainbow || claimed['sevii-national'] || has('ruby');
  const champion = world.剧情?.联盟进度 >= 5 || world.统计?.成就?.includes('kanto-champion');
  const teamReady = (world.队伍 || []).some(mon => mon.当前HP > 0 && !mon.蛋);
  const needsTeam = teamReady ? '' : '需要至少一只可战斗的宝可梦。';
  const busy = world.战斗?.状态 !== 'finished';
  const result = [];
  const offer = (id,label,payload,run,reason='') => {
    result.push({id,label,payload,run,enabled:!busy&&!reason,...(busy||reason?{reason:busy?'请先结束当前遭遇。':reason}:{})});
  };
  const event = (eventId,label,run,reason) => offer('field-sevii-event',label,{eventId},run,reason);
  const battle = (encounterId,label,spec,payload={}) => offer('field-sevii-battle',label,{encounterId,...payload},() => {
    startBattle(world,{fieldEvent:encounterId,title:label,singleBattle:true,...spec});
    return world.战斗.摘要;
  },needsTeam);
  const trainerBattle = (id,label,theme) => {
    const spec = trainers[id];
    battle('sevii:'+id,label,{trainer:theme==='rocket'?(battleNames[id]||'火箭队队员'):bikerName(id),team:spec.team,theme,
      sourceTrainerId:'TRAINER_'+id,itemInventory:spec.items});
  };
  const nextTrainer = ids => ids.find(id => !cleared['sevii:'+id]);
  const wild = (eventId,label,trainer,speciesId,level,theme='legendary',payload) =>
    battle('sevii:'+eventId,label,{type:'wild',trainer,team:[{speciesId,level}],theme},payload);

  if (at==='cinnabar' && !visitedOne && !claimed['sevii-detour']) {
    event('bill','接受正辉的七岛邀请',() => {
      add('tripass');add('meteorite');add('townmap');mark('sevii-intro');moveTo(world,'sevii-one');
      return '正辉带你来到一之岛。阿锦交给你三岛通行证。把陨石送给二之岛欢乐游戏城的店主。';
    },world.训练家?.徽章?.includes('深红徽章')?'':'击败夏伯并取得深红徽章后，正辉会来邀请你。');
  }
  if (at==='pallet' && visitedOne && champion && !national) {
    event('national','向大木博士升级全国图鉴',() => {
      mark('sevii-national');
      return '大木博士确认了你的收服记录，将关都图鉴升级为全国图鉴。一之岛的阿锦有事找你。';
    },caughtCount(world)>=60?'':'关都图鉴需要登记至少 60 种已收服的宝可梦。');
  }
  if (regularPass && (at==='vermilion'||islands.includes(at))) {
    const stops = [...islands.slice(0,rainbow?7:3)];
    if (at!=='vermilion' && detour) stops.push('vermilion');
    if (rainbow && at==='vermilion') {
      for (const [port,ticket] of Object.entries(tickets)) {
        if (has(ticket)) stops.push(port);
        else if (!claimed[ticket]) event('claim-'+ticket,'领取'+itemName(ticket)+'（本地活动）',() => {
          add(ticket);mark(ticket);
          return '枯叶港的活动柜台交给你'+itemName(ticket)+'，现在可以搭船前往'+islandNames.get(port)+'。';
        });
      }
    }
    for (const port of stops) {
      if (port===at) continue;
      const name = islandNames.get(port)||'枯叶市';
      offer('field-sevii-sail','搭乘高速船前往'+name,{from:at,destination:port},() => {
        moveTo(world,port);return '高速船靠岸了。你抵达'+name+'。';
      },at==='vermilion'&&!detour?'请先随正辉完成三岛初访。':'');
    }
  }
  if (Object.hasOwn(tickets,at)) {
    offer('field-sevii-sail','搭乘高速船返回枯叶市',{from:at,destination:'vermilion'},() => {
      moveTo(world,'vermilion');return '高速船载你返回枯叶市。';
    });
  }

  if (at==='sevii-two' && (!detour || cleared['sevii:hypno']&&!claimed['sevii-rescue-berry'])) {
    if (!claimed['sevii-missing']) event('missing','去欢乐游戏城交陨石',() => {
      mark('sevii-missing');return '店主急着找女儿小迷。她最后往三之岛的树果森林去了。陨石先留在你这里。';
    },has('meteorite')?'':'请先拿到正辉托付的陨石。');
    if (cleared['sevii:hypno']) {
      if (!claimed['sevii-rescue-berry']) event('rescue-berry','收下小迷送的芭亚果',() => {
        addItem(world,'iapapaberry');mark('sevii-rescue-berry');return '小迷已经平安回家，把一颗芭亚果交给了你。';
      });
      if (!claimed['sevii-meteorite']) event('meteorite','把陨石交给游戏城店主',() => {
        addItem(world,'moonstone');
        if (!removeKey(world,'meteorite')) throw Error('背包中没有陨石。');
        mark('sevii-meteorite');return '店主收下陨石，回赠一块月之石。回一之岛向正辉和阿锦报平安。';
      },has('meteorite')?'':'背包中没有陨石。');
    }
  }
  if (at==='sevii-three' && claimed['sevii-missing']) {
    const biker = nextTrainer(bikers);
    if (biker) trainerBattle(biker,'阻止三之岛的暴走族','trainer');
    else {
      if (!claimed['sevii-biker-reward']) event('biker-reward','收下镇民赠送的全满药',() => {
        addItem(world,'fullrestore');mark('sevii-biker-reward');return '镇民感谢你的帮助，赠送了一份全满药。';
      });
      // The forest encounter is reached through Bond Bridge.

    }
  }
  if(at==='berry-forest'&&claimed['sevii-missing']&&!cleared['sevii:hypno'])wild('hypno','救出躲在林中的小迷','引梦貘人',97,30,'wild');
  if(at==='mt-ember-summit'&&!cleared['sevii:moltres'])wild('moltres','靠近山顶的火焰','火焰鸟',146,50);
  if (at==='sevii-one') {
    if (claimed['sevii-meteorite'] && !detour) event('report','向正辉报告小迷已经回家',() => {
      mark('sevii-detour');moveTo(world,'cinnabar');return '正辉和阿锦送你回红莲岛。今后可从枯叶港乘船往返前三座岛。';
    });
    if (detour && national && !rainbow) {
      if (!claimed['sevii-ruby-request']&&!has('ruby')) event('ruby-request','和阿锦谈网络机缺少的宝石',() => {
        mark('sevii-ruby-request');return '阿锦请你去灯火山寻找红宝石。火箭队似乎也在调查山洞。';
      });
      if (has('ruby')) event('deliver-ruby','把红宝石交给阿锦',() => {
        removeKey(world,'ruby');
        if (has('tripass')) removeKey(world,'tripass');
        add('rainbowpass');mark('sevii-ruby-delivered');
        return '阿锦装上红宝石，把三岛通行证换成七岛通行证，并请你去寻找蓝宝石。';
      });
    }
    if (rainbow && has('sapphire') && !claimed['sevii-network']) event('deliver-sapphire','把蓝宝石交给阿锦',() => {
      removeKey(world,'sapphire');mark('sevii-network');
      return '蓝宝石已装入网络机。关都与丰缘的连线在剧情中建立。';
    });
  }
  if(at==='mt-ember'&&claimed['sevii-ruby-request']&&!claimed['sevii-ruby-found']){
    const grunt=nextTrainer(ember);if(grunt)trainerBattle(grunt,'在灯火山阻止火箭队','rocket');
  }
  if(at==='ruby-path'&&claimed['sevii-ruby-request']&&!claimed['sevii-ruby-found']&&!has('ruby')&&ember.every(id=>cleared['sevii:'+id])){
    event('ruby-found','拾取洞窟深处的红宝石',()=>{
      add('ruby');mark('sevii-ruby-found');return '你取得红宝石。火箭队的第一道口令是 GOLDEEN NEED LOG。把红宝石带回一之岛交给阿锦。';
    });
  }
  if (rainbow && at==='icefall-back' && !cleared['sevii:TEAM_ROCKET_GRUNT_45']) {
    trainerBattle('TEAM_ROCKET_GRUNT_45','在冻瀑洞窟协助科拿','rocket');
  }
  if (rainbow && ['ruin-valley','dotted-hole'].includes(at) && cleared['sevii:TEAM_ROCKET_GRUNT_45'] && !claimed['sevii-sapphire-stolen'] && !has('sapphire')) {
    if (at==='ruin-valley'&&!claimed['sevii-cut-door']) {
      event('cut-door','按照盲文提示用居合斩开启点之穴',() => {
        mark('sevii-cut-door');return '石门打开了。每层盲文会指出下一处落穴。';
      },hasMove(world,'cut')&&world.训练家.徽章.includes('蓝色徽章')?'':'需要学会居合斩的同行宝可梦和蓝色徽章。');
    } else if(at==='dotted-hole') {
      const step = sevii.dotted || 0;
      if (step<dottedPath.length) for (const direction of ['上','下','左','右']) {
        offer('field-sevii-dotted','落入'+direction+'方的洞',{step,direction},() => {
          const next = direction===dottedPath[step]?step+1:0;
          saved().dotted=next;
          return next===0?'你落回入口。第一层的盲文指向上方。':
            next===dottedPath.length?'你抵达最深处，蓝宝石就在眼前。':'你落到下一层。这里的盲文指向'+dottedPath[next]+'方。';
        });
      }
      else event('sapphire-stolen','调查点之穴中的蓝宝石',() => {
        mark('sevii-sapphire-stolen');
        return '基甸抢走蓝宝石并说出第二道口令：YES, NAH, CHANSEY。去五之岛仓库追他。';
      });
    }
  }
  if (rainbow && at==='rocket-warehouse' && !claimed['sevii-network'] && !has('sapphire')) {
    if (claimed['sevii-sapphire-stolen']) {
      const foe = nextTrainer(warehouse);
      if (foe) trainerBattle(foe,'在火箭队仓库追查蓝宝石','rocket');
      else if (!claimed['sevii-sapphire-recovered']) event('sapphire-recovered','从基甸手中取回蓝宝石',() => {
        add('sapphire');mark('sevii-sapphire-recovered');return '你取回蓝宝石。把它带回一之岛交给阿锦。';
      });
    }
  }
  if (at==='navel-rock' && has('mysticticket')) {
    if (!cleared['sevii:ho-oh'] && !sevii.hoOhFled) wild('ho-oh','登上肚脐岩顶峰','凤王',250,70);
    if (!cleared['sevii:lugia'] && !sevii.lugiaFled) wild('lugia','进入肚脐岩底层','洛奇亚',249,70);
    if (cleared['sevii:ho-oh'] && has('itemfinder') && !claimed['sevii-sacred-ash']) event('sacred-ash','用探宝器调查凤王原先站立的位置',() => {
      addItem(world,'sacredash');mark('sevii-sacred-ash');return '探宝器有了反应。你找到了一份圣灰。';
    });
  }
  if (at==='birth-island' && has('auroraticket') && !cleared['sevii:deoxys'] && !sevii.deoxysFled) {
    const step = sevii.triangle || 0;
    if (step===triangle.length) wild('deoxys','靠近已经通红的三角石','代欧奇希斯',386,30,'legendary',{step});
    else if (step===0) offer('field-sevii-triangle','调查诞生岛的三角石',{step,distance:0},() => {
      saved().triangle=1;return '三角石移到（'+triangle[1].join('，')+'）。沿最短路靠近，绕路会让它复位。';
    });
    else {
      const [x,y]=triangle[step], [prevX,prevY]=triangle[step-1];
      const shortest=triangleStepCaps[step-1];
      for (const distance of [shortest-1,shortest,shortest+1]) offer('field-sevii-triangle','从（'+prevX+'，'+prevY+'）走 '+distance+' 步到（'+x+'，'+y+'）',{step,distance},() => {
        saved().triangle=distance===shortest?step+1:0;
        if (distance!==shortest) return '三角石复位了。重新调查它可以再试。';
        if (step+1===triangle.length) return '三角石已经通红，里面传来动静。';
        return '三角石移到（'+triangle[step+1].join('，')+'）。';
      });
    }
  }

  if (at==='cerulean' && !has('powderjar') && !claimed.powderjar) {
    offer('field-powder-jar','去树果民居领取粉末罐',{item:'powderjar'},() => {
      add('berrypouch');add('powderjar');mark('powderjar');
      return '华蓝市的树果爱好者交给你粉末罐。在宝可梦中心可以把已有树果磨成粉，再回这里兑换。';
    },has('berrypouch')||hasBerry(bag)?'':'需要树果袋，首次捡到树果即可获得。');
  }
  if (has('powderjar') && (at==='cerulean'||at==='sevii-one')) {
    for (const [item,yieldAmount] of Object.entries(powder)) if (bag[item]>0) {
      offer('field-powder-crush','研磨'+itemName(item)+'（+'+yieldAmount+' 粉末）',{item,stock:bag[item],balance},() => {
        bag[item]--;itemState(world).berryPowder=balance+yieldAmount;
        return '用一颗'+itemName(item)+'研磨出 '+yieldAmount+' 份粉末。当前粉末 '+(balance+yieldAmount)+'。';
      },balance+yieldAmount<=maxPowder?'':'粉末罐容量不足，请先兑换。');
    }
    if (at==='cerulean') for (const [item,cost] of Object.entries(prices)) {
      offer('field-powder-exchange','用 '+cost+' 粉末兑换'+itemName(item),{item,stock:bag[item],balance},() => {
        addItem(world,item);itemState(world).berryPowder=balance-cost;
        return '兑换了'+itemName(item)+'。当前粉末 '+(balance-cost)+'。';
      },balance<cost?'粉末不足。':bag[item]>=999?'背包中该物品已满。':'');
    }
  }
  return result;
}

function options(world,api) {
  return offers(world,api).map(({run,...option}) => option);
}

function apply(world,action,payload,api) {
  if (!action.startsWith('field-sevii-')&&!action.startsWith('field-powder-')) return false;
  const selected=offers(world,api).find(row=>row.id===action&&Object.entries(row.payload).every(([key,value])=>payload[key]===value));
  if (!selected) throw Error('该选项当前不可用，请刷新剧场后重试。');
  if (!selected.enabled) throw Error(selected.reason);
  const text=selected.run();
  api.describe(world,text,{action,...selected.payload,text});
  return true;
}

function leave(state,from,to) {
  if (from===to||!state.sevii) return;
  if (from==='navel-rock') { delete state.sevii.hoOhFled;delete state.sevii.lugiaFled; }
  if (from==='tanoby-key'&&!state.claimed['sevii-tanoby']) delete state.sevii.tanoby;
  if (from==='birth-island') { delete state.sevii.deoxysFled;delete state.sevii.triangle; }
  if (from==='dotted-hole' && !state.claimed['sevii-sapphire-stolen']) delete state.sevii.dotted;
}

function onEscape(state,event) {
  const key={'sevii:ho-oh':'hoOhFled','sevii:lugia':'lugiaFled','sevii:deoxys':'deoxysFled'}[event];
  if (key) (state.sevii ||= {})[key]=true;
}

module.exports = {options,apply,validate,leave,onEscape,powderAmount,destinations,bikerTeams};
