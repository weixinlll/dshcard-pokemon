'use strict';

const locations = new Map(require('./public/data/map.json').map(node => [node.id, node]));
const corridor = ['pallet', 'route1', 'viridian', 'route2', 'viridian-forest'];
const destination = corridor.at(-1);
const actions = new Set(['forest-journey-start', 'forest-journey-continue', 'forest-journey-observe']);
const stops = {
  pallet: {title:'研究所门口', detail:'镇子北面的篱笆有个缺口，出去就是1号道路。', label:'从镇北走上1号道路'},
  route1: {title:'1号道路的草丛', detail:'路边的草比鞋面还高。往北再走一段，就能看见常青市的屋顶。', label:'沿1号道路走到常青市'},
  viridian: {title:'常青市的路口', detail:'路口一边挂着宝可梦中心的招牌，另一边是商店。北出口通往2号道路，西边的岔路通往22号道路。', label:'从常青市北口前往2号道路'},
  route2: {title:'2号道路的林口', detail:'路面到了树荫下变成了泥地。再往前几步，路标就藏进枝叶里了。', label:'穿过林口，进入常青森林'},
  'viridian-forest': {title:'常青森林', detail:'走过入口，树冠合拢了。前面有一小块空地，树底下拉着一根白线。'},
};

function routeFrom(node) {
  const index = corridor.indexOf(node);
  return index < 0 || index === corridor.length - 1 ? [] : corridor.slice(index + 1);
}

function current(world) {
  const journey = world.剧情?.森林行程;
  return journey?.status === 'paused' && journey.at === world.地图?.节点 ? journey : null;
}

function view(world) {
  const journey = current(world);
  const here = world.地图?.节点;
  const path = journey ? journey.path.slice(journey.next) : routeFrom(here);
  if (!path.length || world.剧情?.初始御三家已选 !== true ||
      world.战斗?.状态 !== 'finished' && require('./scene-context.cjs').openingDuel(world)!=='offered') return null;
  if (world.城市设施?.safari?.status === 'active') return null;
  const revision = world.剧情.森林行程?.revision || 0;
  const choice = (id, label) => ({id, label, enabled:true, payload:{node:here, revision}});
  const stop=stops[here];
  const options = [choice(journey?'forest-journey-continue':'forest-journey-start',stop.label)];
  if (journey?.opportunity === 'grass' && world.队伍.some(mon => mon.当前HP > 0)) {
    options.unshift(choice('forest-journey-observe', '停下查看草丛'));
  }
  return {
    paused: Boolean(journey),
    route: [here, ...path].map(node => locations.get(node).name),
    title:stop.title,detail:stop.detail,
    options,
  };
}

function replay(world, action, payload) {
  const journey = world.剧情?.森林行程;
  const command = journey?.last;
  return command && world.地图?.节点 === journey.at && command.action === action &&
    command.node === payload.node && command.revision === payload.revision;
}

function apply(variables, action, payload, mvu, {validated=false} = {}) {
  const getWorld = snapshot => snapshot.stat_data.宝可梦;
  const world = getWorld(variables);
  if (replay(world, action, payload)) return variables;
  const selected = view(world)?.options.find(option => option.id === action &&
    option.payload.node === payload.node && option.payload.revision === payload.revision);
  if (!selected) throw Error('行程已变化，请从当前位置重新查看路线。');
  const active = current(world);
  const journey = active ? structuredClone(active) : {
    origin: payload.node, path: routeFrom(payload.node), next:0, steps:[],
  };
  journey.revision = payload.revision + 1;
  journey.last = {action, node:payload.node, revision:payload.revision};
  journey.opportunity = null;
  let next = variables;
  let text;
  if (action === 'forest-journey-observe') {
    next = mvu.theaterAction(variables, 'explore', {storyTurn:payload.storyTurn});
    text = getWorld(next).战斗.状态 === 'pending'
      ? getWorld(next).战斗.摘要
      : '草尖晃了一会儿，又慢慢平静下来。';
  } else {
    const node = journey.path[journey.next];
    const from = world.地图.节点;
    next = mvu.travel(variables,node,{inPlace:validated,validated,storyTurn:payload.storyTurn});
    journey.next++;
    journey.steps.push({from,node});
    if (node === 'route1' && !world.剧情.森林草丛已遇见) {
      journey.opportunity = 'grass';
      getWorld(next).剧情.森林草丛已遇见 = true;
    }
    text = journey.opportunity
      ? '1号道路边的草叶朝两侧分开。你的伙伴停在路沿，转过头等你。'
      : stops[node].detail;
  }
  const arrived = getWorld(next);
  journey.at = arrived.地图.节点;
  journey.status = journey.at === destination ? 'arrived' : 'paused';
  arrived.剧情.森林行程 = journey;
  arrived.剧情.剧场 = {...arrived.剧情.剧场, 地点:journey.at, 轮次:arrived.地图.轮次, 最近动作:action, 角色:'', sceneTag:'', musicEvent:'', 对白:text};
  if (!validated) mvu.validateMvu(next);
  return next;
}

function interrupt(world) {
  const journey = world.剧情?.森林行程;
  if (journey?.status === 'paused') {
    journey.status = 'interrupted';
    journey.last = null;
  }
}

function interpret(world, text) {
  const input = text.trim().replace(/[。！!]+$/u, '');
  const local=view(world)?.options.find(option=>input===option.label||input==='我'+option.label);
  if(local)return {action:local.id,payload:local.payload,playerText:text};
  const action = /^(?:我(?:们|和伙伴)?(?:先)?)?(?:沿路线前往|出发去|现在去)常青森林$/u.test(input) ? 'forest-journey-start'
    : /^(?:我(?:们|和伙伴)?)?继续(?:前往|去)常青森林$/u.test(input) ? 'forest-journey-continue'
    : /^(?:我(?:们|和伙伴)?(?:先)?)?(?:停下查看|停下来看看|蹲下来观察)草丛$/u.test(input) ? 'forest-journey-observe'
    : null;
  const option = action && view(world)?.options.find(option => option.id === action);
  return option ? {action, payload:option.payload, playerText:text} : null;
}

const practiceBouts=[
  {title:'树下的起跑线',trainer:'捕虫少年阿卓',portraitId:'bug_catcher',team:[[10,4]],line:'看见那根白线了吗？我数到三才放开绿毛虫。要是你先到终点，这颗神奇糖果就归你的伙伴。'},
  {title:'谁来接第二棒',trainer:'捕虫少女杏',portraitId:'lass',team:[[13,5],[10,6]],line:'我带了两只。第一只退下时，你要让首发撑住，还是趁机换伙伴？'},
  {title:'白线旁的铁甲蛹',trainer:'捕虫少年阿卓',portraitId:'bug_catcher',team:[[11,7,['harden','tackle','stringshot']]],openingMove:'harden',line:'你认出来了吗？它还拴着那根白线。我差点把它抱回家，它却自己挪回了场上。它会先变硬，你可以试试火花，或换个伙伴来接招。'},
];
function nextPractice(world){
  if(world.地图.节点!=='viridian-forest'||world.训练家.徽章.length)return null;
  const index=world.剧情.森林练习胜场||0;
  return practiceBouts[index]?{...practiceBouts[index],round:index+1}:null;
}
module.exports = {nextPractice,actions, view, apply, interrupt, interpret};
