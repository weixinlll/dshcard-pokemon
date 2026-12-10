'use strict';

const data=require('./public/data/frlg-sevii-world.json');
const locations=data.locations;
const dirs={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const hasKey=(world,id)=>(world.背包?.关键物品||[]).some(item=>(typeof item==='string'?item:item.id)===id);
const hasMove=(world,id)=>(world.队伍||[]).some(mon=>(mon.招式||[]).some(move=>(typeof move==='string'?move:move.id)===id));
const badgeFor={surf:'粉红徽章',strength:'彩虹徽章',waterfall:'绿色徽章'};
const moveNames={surf:'冲浪',strength:'怪力',waterfall:'攀瀑'};
const own=world=>world.剧情?.场地服务||{};
const cleared=(world,id)=>own(world).cleared?.['sevii:'+id];
const national=world=>own(world).claimed?.['sevii-national']||hasKey(world,'rainbowpass');
const specialTrainers=new Set(Object.keys(require('./public/data/frlg-sevii-services.json').trainers));
const token=point=>point.join(',');

function travelAccess(world,to,from=world.地图?.节点) {
  const source=locations[from],target=locations[to];
  if(!source||!target)return null;
  const link=source.links.find(row=>row.node===to);
  if(!link)return {allowed:false,reason:'这里没有通往那个地点的道路。'};
  const flags=own(world).claimed||{};
  let reason='';
  // Return paths stay usable after the original event has been completed.
  if(target.kind!=='island'&&link.gate==='ruby'&&(!flags['sevii-ruby-request']||!cleared(world,'TEAM_ROCKET_GRUNT_43')||!cleared(world,'TEAM_ROCKET_GRUNT_44')))reason='阿锦委托后，先解决灯火山入口的两名火箭队员。';
  if(to==='bond-bridge'&&link.gate==='bikers'&&!cleared(world,'CUE_BALL_PAXTON'))reason='请先帮镇民赶走三之岛的暴走族。';
  if(to==='dunsparce-tunnel'&&link.gate==='national'&&!national(world))reason='升级全国图鉴后，采掘者才会挖通这条通道。';
  if(to==='rocket-warehouse'&&link.gate==='warehouse'&&!flags['sevii-sapphire-stolen'])reason='需要先在灯火山和点之穴听到仓库的两道口令。';
  if(to==='dotted-hole'&&link.gate==='cut-door'&&!flags['sevii-cut-door'])reason='先协助科拿，再用居合斩打开盲文石门。';
  if(!reason&&link.move&&(!hasMove(world,link.move)||!world.训练家?.徽章?.includes(badgeFor[link.move])))reason='需要学会'+moveNames[link.move]+'的同行宝可梦和'+badgeFor[link.move]+'。';
  return {allowed:!reason,method:link.move||'walk',reason};
}

function encounterReason(world) {
  const at=world.地图?.节点;
  if(/^tanoby-(?:monean|liptoo|weepth|dilford|scufib|rixy|viapois)$/.test(at)&&!own(world).claimed?.['sevii-tanoby'])return '石室中还没有宝可梦。先在阿斯卡纳的钥匙里把七块岩石推到凹槽。';
  return '';
}

function puzzle(world) {
  const saved=own(world).sevii?.tanoby;
  return saved?structuredClone(saved):{player:[...data.tanoby.player],boulders:structuredClone(data.tanoby.boulders),revision:0};
}
function validPuzzle(state) {
  const layout=data.tanoby;
  const open=([x,y])=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<layout.width&&y<layout.height&&layout.collision[y*layout.width+x]===0;
  return state&&Number.isSafeInteger(state.revision)&&state.revision>=0&&Array.isArray(state.player)&&open(state.player)&&
    Array.isArray(state.boulders)&&state.boulders.length===7&&state.boulders.every(open)&&new Set(state.boulders.map(token)).size===7&&!state.boulders.some(point=>token(point)===token(state.player));
}
function puzzleBoard(state) {
  const layout=data.tanoby,rocks=new Set(state.boulders.map(token)),goals=new Set(layout.goals.map(token));
  const rows=[];
  for(let y=1;y<layout.height-1;y++){
    let row='';
    for(let x=2;x<layout.width-2;x++){
      const cell=token([x,y]);
      row+=cell===token(state.player)?'人':rocks.has(cell)?goals.has(cell)?'◆':'●':goals.has(cell)?'○':layout.collision[y*layout.width+x]?'■':'·';
    }
    rows.push(row);
  }
  return rows.join('\n');
}

function offers(world,api) {
  const at=world.地图?.节点,location=locations[at],state=own(world),out=[];
  if(!location)return out;
  const busy=world.战斗?.状态!=='finished';
  const add=(id,label,payload,run,reason='')=>out.push({id,label,payload,run,enabled:!busy&&!reason,...(busy||reason?{reason:busy?'请先结束当前遭遇。':reason}:{})});
  for(const link of location.links) {
    const access=travelAccess(world,link.node);
    add('field-sevii-walk',link.direction?'走'+link.direction+'侧通道':'前往'+locations[link.node].name,
      {from:at,node:link.node,...(link.direction?{direction:link.direction}:{})},()=>{
        api.moveTo(world,link.node);
        return link.node===at?'通道把你带回了同一间石室。': '你抵达'+locations[link.node].name+'。';
      },access.reason);
  }
  const ready=(world.队伍||[]).some(mon=>mon.当前HP>0&&!mon.蛋);
  for(const trainer of data.trainers[at]||[]) {
    if(specialTrainers.has(trainer.id)||cleared(world,trainer.id))continue;
    add('field-sevii-battle','挑战'+trainer.name,{encounterId:'sevii:'+trainer.id},()=>{
      api.startBattle(world,{trainer:trainer.name,title:location.name+'的训练家',theme:'trainer',fieldEvent:'sevii:'+trainer.id,
        team:trainer.team,sourceTrainerId:'TRAINER_'+trainer.id,itemInventory:trainer.items,singleBattle:!trainer.doubleBattle,doubleBattle:trainer.doubleBattle});
      world.遭遇.sourceTrainerClass=trainer.classId.replace('TRAINER_CLASS_','');
      return world.战斗.摘要;
    },!ready?'队伍中需要至少一只可战斗的宝可梦。':trainer.doubleBattle&&(world.队伍||[]).filter(mon=>mon.当前HP>0&&!mon.蛋).length<2?'双打需要两只可以出战的伙伴。':'');
  }
  for(const item of data.pickups[at]||[]) {
    if(state.claimed?.[item.id]||world.tileWorld?.flags?.[item.id]||world.tileWorld?.collected?.[item.eventId])continue;
    add('field-sevii-pickup',(item.hidden?'用探宝器寻找':'拾取')+api.itemName(item.item),{from:at,eventId:item.id},()=>{
      api.addItem(world,item.item);
      state.claimed[item.id]=true;
      if(world.tileWorld){world.tileWorld.flags[item.id]=true;world.tileWorld.collected[item.eventId]=true;}
      return '在'+location.name+'找到'+api.itemName(item.item)+'，已放入背包。';
    },item.hidden&&!hasKey(world,'itemfinder')?'需要持有探宝器。':'');
  }
  if(at==='ember-spa')add('field-sevii-event','在温泉中恢复体力',{eventId:'spa-heal'},()=>{
    for(const mon of world.队伍){
      mon.当前HP=mon.能力值.hp;mon.状态='';
      for(const move of mon.招式)move.PP=move.PP上限;
    }
    return '温热的泉水洗去了旅途的疲劳。同行伙伴的体力、状态和招式点数都恢复了。';
  });
  if(at==='dunsparce-tunnel'&&national(world)&&!state.claimed?.['sevii-dunsparce-nugget'])add('field-sevii-event','和挖通山壁的采掘者交谈',{eventId:'dunsparce-nugget'},()=>{
    api.addItem(world,'nugget');state.claimed['sevii-dunsparce-nugget']=true;
    return '采掘者分享了挖通隧道的喜悦，交给你一颗金珠。';
  });
  if(at==='memorial-pillar'&&!state.claimed?.['sevii-memorial'])add('field-sevii-event','在大岩蛇的墓前放一瓶柠檬汁',{eventId:'memorial'},()=>{
    api.addItem(world,'tm42');world.背包.物品.lemonade--;state.claimed['sevii-memorial']=true;
    return '你把柠檬汁放在墓前。大岩蛇的主人感谢你的心意，回赠招式学习器42「硬撑」。';
  },world.背包?.物品?.lemonade>0?'':'需要携带一瓶柠檬汁。');
  if(at==='tanoby-key'&&!state.claimed?.['sevii-tanoby']){
    const board=puzzle(world);
    add('field-sevii-puzzle','开始推动岩石',{revision:board.revision,direction:'look'},()=>{
      (state.sevii ||= {}).tanoby=board;
      return '把七块岩石推到七个凹槽中。';
    });
    for(const direction of Object.keys(dirs))add('field-sevii-puzzle',({up:'向上',down:'向下',left:'向左',right:'向右'})[direction],{revision:board.revision,direction},()=>{
      const next=structuredClone(board),[dx,dy]=dirs[direction],[x,y]=next.player,dest=[x+dx,y+dy],rock=next.boulders.findIndex(point=>token(point)===token(dest));
      const free=([xx,yy])=>xx>=0&&yy>=0&&xx<data.tanoby.width&&yy<data.tanoby.height&&data.tanoby.collision[yy*data.tanoby.width+xx]===0;
      if(!free(dest))throw Error('石壁挡住了去路。');
      if(rock>=0){
        const target=[dest[0]+dx,dest[1]+dy];
        if(!free(target)||next.boulders.some(point=>token(point)===token(target)))throw Error('岩石无法向这个方向推动。');
        next.boulders[rock]=target;
      }
      next.player=dest;next.revision++;(state.sevii ||= {}).tanoby=next;
      if(data.tanoby.goals.every(goal=>next.boulders.some(point=>token(goal)===token(point)))){
        state.claimed['sevii-tanoby']=true;
        return '七块岩石都落入凹槽。远处的遗迹传来一阵低沉的轰鸣，石室里有了动静。';
      }
      return rock>=0?'岩石向前移动了一格。':'你向前走了一步。';
    });
    add('field-sevii-puzzle','重新摆放岩石',{revision:board.revision,direction:'reset'},()=>{
      const fresh={player:[...data.tanoby.player],boulders:structuredClone(data.tanoby.boulders),revision:board.revision+1};
      (state.sevii ||= {}).tanoby=fresh;return '岩石恢复到进入洞窟时的位置。';
    });
  }
  return out;
}
function options(world,api){return offers(world,api).map(({run,...row})=>row);}
function apply(world,action,payload,api){
  if(!['field-sevii-walk','field-sevii-pickup','field-sevii-puzzle'].includes(action)&&!(action==='field-sevii-battle'&&Object.values(data.trainers).flat().some(row=>'sevii:'+row.id===payload.encounterId&&!specialTrainers.has(row.id)))&&!(action==='field-sevii-event'&&['spa-heal','dunsparce-nugget','memorial'].includes(payload.eventId)))return false;
  const option=offers(world,api).find(row=>row.id===action&&Object.entries(row.payload).every(([key,value])=>payload[key]===value));
  if(!option)throw Error('当前地点没有这个选项，请刷新剧场后再试。');
  if(!option.enabled)throw Error(option.reason);
  const text=option.run();
  api.describe(world,text,{action,...option.payload,text});return true;
}
function view(world) {
  const at=world.地图?.节点,location=locations[at];
  if(!location)return null;
  return {location:location.name,island:location.island,
    ...(at==='tanoby-key'&&!own(world).claimed?.['sevii-tanoby']?{puzzle:{...puzzle(world),width:data.tanoby.width,height:data.tanoby.height,
      collision:data.tanoby.collision,goals:data.tanoby.goals}}:{})};
}
module.exports={locations,travelAccess,encounterReason,options,apply,validPuzzle,puzzle,puzzleBoard,view};
