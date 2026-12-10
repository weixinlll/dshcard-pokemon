'use strict';

const meetings = {
  pallet: {16:'一只波波停在篱笆上，叼着一截掉落的草茎。',19:'小拉达在路边拖一粒谷子，拖两步就抬头看你。'},
  route1: {16:'波波落在路牌上，歪着头等你靠近。',19:'小拉达把半粒种子推到路边，退开了几步。'},
  route2: {10:'绿毛虫从矮枝上垂下来，伸长身体去够下一片叶子。',13:'独角虫停在叶背，等路上的脚步声过去。'},
  'viridian-forest': {10:'绿毛虫让出一块长了嫩芽的树皮。',25:'皮卡丘松开抱着的树果，向你挪近了一点。'}
};
const names={10:'绿毛虫',13:'独角虫',16:'波波',19:'小拉达',25:'皮卡丘'};
const map=new Map(require('./public/data/map.json').map(row=>[row.id,row]));
const fieldSpecies=new Map(require('./engine.cjs').catalog.species.map(row=>[row.id,row.name]));
const outings = {
  lab:{label:'去大木研究所',text:'真新镇的夏风穿过研究所。桌上的球盒被窗边的风掀起一角，一只精灵球沿桌面滚了两圈。小茂伸手按住盒角，把球拨回原位。\n\n大木博士：想先看看哪一只？说说你们在哪儿遇见，它又是怎么认出你的。'},
  street:{label:'回真新镇街道',text:'你把门带上。夏风还在街上，北边的路牌在叶子的影子里晃了两下。'},
  home:{label:'回家和妈妈聊聊',text:'妈妈听见脚步声，提着水壶从家里出来。\n妈妈：想走多远都由你。来，把水装满。累了就回来吃饭。'},
  square:{label:'去镇口看看',text:'镇口的路旁晒着几张手绘地图。有人顺着北边的脚印走了回来，鞋上还沾着草籽。'}
};
const free = world => world?.剧情?.开局模式==='free-stage';
const inLab = world => world?.地图?.节点==='pallet'&&world.剧情?.开局地点==='oak-lab';
const empty = world => Array.isArray(world?.队伍)&&world.队伍.length===0&&world.剧情?.初始御三家已选===false&&
  ['pending','finished'].includes(world.战斗?.状态)&&!world.遭遇&&(free(world)||(
    world.角色创建?.已登记===true&&world.角色创建?.锁定===true&&world.角色创建.路线==='travel'&&
    world.角色创建.版本===2&&Boolean(world.角色创建.姓名?.trim())));
const local = world => world.剧情?.野外初遇?.node===world.地图.节点 ? world.剧情.野外初遇 : null;
const nameOf=id=>names[id]||fieldSpecies.get(id);
function localSpecies(node){
  if(meetings[node])return Object.keys(meetings[node]).map(Number);
  const place=map.get(node);
  const neighbors=(place?.links||[]).filter(id=>!['safari','cerulean-cave'].includes(id)).map(id=>map.get(id));
  return [...new Set([...(place?.encounters||[]),...neighbors.flatMap(row=>row?.encounters||[])])].filter(id=>fieldSpecies.has(id)).slice(0,2);
}

function options(world) {
  const node=world.地图.节点, rows=[];
  const add=(step,label,speciesId)=>rows.push({id:'free-opening',label,enabled:true,payload:{step,...(speciesId?{speciesId}:{})}});
  const first=empty(world);
  if(node==='pallet'&&(first?!inLab(world):world.战斗.状态==='finished'))add('home',outings.home.label);
  if(!first)return rows;
  const encounter=local(world);
  if(node==='pallet'&&inLab(world)&&free(world)){
    add('street',outings.street.label);
    return rows;
  }
  if(node==='pallet')for(const step of ['lab','square']){
    if(step==='lab'&&!free(world))continue;
    add(step,outings[step].label);
  }
  if(encounter) {
    const name=nameOf(encounter.speciesId);
    if(!encounter.invitable)add('stay','在'+name+'身旁坐一会儿',encounter.speciesId);
    else add('invite','邀请'+name+'成为伙伴',encounter.speciesId);
    add('leave','挥手道别',encounter.speciesId);
  } else for(const speciesId of localSpecies(node))add('observe','观察'+nameOf(speciesId),speciesId);
  return rows;
}

function interpret(world,text) {
  if(!empty(world)&&world.地图?.节点!=='pallet')return null;
  const input=text.trim().replace(/[。！!]+$/u,'');
  if(/[？?]|(?:不要|不想|先不|假如|如果)/u.test(input))return null;
  return options(world).find(row=>input===row.label||
    (row.payload.step==='lab'&&/^(?:我)?(?:先|现在)?(?:去|前往|进入|回|到)(?:真新镇的?)?大木(?:博士的?)?研究所(?:看看)?$/u.test(input))||
    (row.payload.step==='home'&&/^(?:我)?(?:先|想)?回家(?:(?:找|看看|和|跟)?妈妈)(?:聊聊|说说话|见个面)?$/u.test(input))||
    (row.payload.step==='observe'&&input.replace(/^(?:我)?(?:想|先)?(?:寻找|去找|观察|看看)(?:附近的|野生的)?/u,'')===nameOf(row.payload.speciesId))
  );
}

function apply(world,{step,speciesId},turn,mvu){
  const row=options(world).find(o=>o.payload.step===step&&o.payload.speciesId===speciesId);
  if(!row)throw Error('这段初遇已变化，请查看舞台当前选项。');
  const node=world.地图.节点, name=nameOf(speciesId);
  let line=outings[step]?.text, character='';
  if(step==='lab'||step==='street'){
    world.剧情.开局地点=step==='lab'?'oak-lab':'pallet-outdoors';
    world.剧情.野外初遇=null;
    character=step==='lab'?'oak':'';
    require('./story-conversation.cjs').clear(world);
  }
  if(step==='home'){
    if(world.队伍.length)line='门轴吱呀一响。妈妈手里还拿着抹布，先低头看了看你身旁的'+world.队伍[0].昵称+'。\n妈妈：锅里还有热的。你俩回来得正好。等坐下了，拣一件你最想讲的事说给我听。';
    world.剧情.剧场={地点:node,轮次:world.地图.轮次,故事轮次:turn,最近动作:'free-opening',角色:'mother',对白:line};
    require('./phone-encounters.cjs').meet(world,{id:'mother',name:'妈妈'},turn);
    return world;
  }
  if(step==='observe') {
    world.剧情.野外初遇={node,speciesId,invitable:false};
    line=(meetings[node]?.[speciesId]||'你发现一只'+name+'。它听见脚步声，警觉地抬起头。')+' 你停在原地，给它留出离开的路。';
  } else if(step==='stay'){
    world.剧情.野外初遇.invitable=true;
    line=name+'见你耐心地等着，自己慢慢走到你旁边。';
  } else if(step==='leave'||step==='invite') {
    world.剧情.野外初遇=null;
    if(step==='invite'){
      const mon=mvu.makeMon(speciesId,5,'first-wild-partner',{starter:true});
      world.队伍.push(mon);
      Object.assign(world.剧情,{初始御三家已选:true,首只伙伴待获得:false,初始伙伴来源:'field-bond',初遇伙伴编号:speciesId});
      require('./journey-memory.cjs').observe(world,[mon],{obtained:true,source:'野外初遇同行'});
      mvu.updateDexStats(world);
      line=name+'跟上了你的脚步，成为了同行伙伴。';
    } else line=name+'退回草木间，临走前回头看了你一眼。';
  }
  world.战斗={轮次:world.地图.轮次,状态:'finished',结果:'',摘要:line,操作序号:0};
  world.剧情.剧场={地点:node,轮次:world.地图.轮次,故事轮次:turn,最近动作:'free-opening',角色:character,对白:line};
  return world;
}
module.exports={free,inLab,empty,local,options,interpret,apply,labText:outings.lab.text};
