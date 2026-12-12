'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {spawnSync}=require('node:child_process');
const {createExtensionRuntime}=require('../y328-runtime.cjs');
const creator=require('../creator.cjs');
const mvu=require('../mvu.cjs');
const starterConfig=require('../starter-config.cjs');
const {projectOpening}=require('../starter-opening.cjs');

const valid=overrides=>({route:'starter',name:'阿岚',gender:'female',identityId:'traveler',identity:'旅行者',age:20,stage:'经验训练家',
  place:'关都地区·真新镇',appearance:'短发被海风吹乱，眼神明亮。',motivation:'寻找传说中的宝可梦。',speech:'说话简洁，遇到朋友会先笑。',
  battleMode:'mixed',partner:{id:4,nickname:'小火'},...overrides});
const opening=()=>{
  const variables=mvu.createInitialMvu();
  const world=variables.stat_data.宝可梦;
  world.地图.轮次=0;world.战斗.状态='pending';
  return variables;
};
const head=overrides=>({turn:1,textVersion:'v1',settled:true,busy:false,generating:false,settling:false,...overrides});
function fixture(variables=opening(),state=head()){
  let current=structuredClone(variables),headValue={...state},writes=0;
  const handlers=new Map();
  const host={getTurnState:async()=>headValue,getTurn:async()=>structuredClone(current),setVariables:async({variables})=>{current=structuredClone(variables);writes++;},
    handle:(name,fn)=>handlers.set(name,fn)};
  createExtensionRuntime(host,'test').register();
  return {call:async(route,args={})=>handlers.get('test/'+route)({gameId:'creator-test',...args}),world:()=>current.stat_data.宝可梦,
    variables:()=>current,head:headValue,writes:()=>writes};
}

test('合法配置完成归一化、兼容字段同步且不改队伍、HP、奖励或主线',()=>{
  const variables=opening(),world=variables.stat_data.宝可梦;
  world.队伍[0].当前HP=7;world.战斗.奖励={金钱:99,徽章:['boulder']};world.剧情.联盟进度=3;
  const before=JSON.parse(JSON.stringify({party:world.队伍,stats:world.统计,bag:world.背包,quests:world.任务,
    campaign:world.剧情.关都主线,battle:world.战斗.奖励,progress:world.剧情.联盟进度}));
  assert.strictEqual(creator.apply(variables,head(),valid()),variables);
  const profile=world.角色创建;
  assert.equal(profile.已登记,true);assert.equal(profile.锁定,true);assert.equal(profile.姓名,'阿岚');
  assert.deepEqual(profile.初始伙伴,{编号:4,名称:'小火龙',昵称:'小火',仅意向:true});
  for(const key of ['姓名','性别','身份','年龄','训练家阶段','来自','外貌','动机','说话风格','对战模式'])assert.equal(world.训练家[key],profile[key]);
  assert.equal(world.设置.battleMode,'mixed');assert.equal(world.剧情.初始御三家已选,false);
  assert.deepEqual({party:world.队伍,stats:world.统计,bag:world.背包,quests:world.任务,campaign:world.剧情.关都主线,battle:world.战斗.奖励,progress:world.剧情.联盟进度},before);
});

test('年龄与训练家阶段二选一，默认阶段随年龄归一',()=>{
  assert.equal(creator.normalize(valid({age:null,stage:'新晋训练家'})).训练家阶段,'新晋训练家');
  assert.equal(creator.normalize(valid({age:18,stage:''})).训练家阶段,'新晋训练家');
  assert.equal(creator.normalize(valid({age:30,stage:''})).训练家阶段,'经验训练家');
  for(const age of [17,101,20.5,'20',NaN,Infinity])assert.throws(()=>creator.normalize(valid({age})),/年龄/);
  assert.throws(()=>creator.normalize(valid({age:null,stage:''})),/年龄或选择训练家阶段/);
  assert.throws(()=>creator.normalize(valid({stage:'冠军'})),/训练家阶段/);
});

test('对战模式只接受现有枚举，说明保留实际解锁条件',()=>{
  for(const mode of ['singles','doubles','mixed'])assert.equal(creator.normalize(valid({battleMode:mode})).对战模式,mode);
  assert.throws(()=>creator.normalize(valid({battleMode:'tag'})),/对战模式/);
  assert.match(creator.profileText({角色创建:{...creator.normalize(valid({battleMode:'doubles'})),已登记:true}}),/两只可用宝可梦/);
});

test('旧存档回退为未登记，不伪装成已创建也不虚构伙伴',()=>{
  const world=opening().stat_data.宝可梦;
  const profile=creator.readProfile(world);
  assert.equal(profile.已登记,false);assert.equal(profile.锁定,false);assert.equal(profile.旧存档回退,true);
  assert.equal(profile.初始伙伴,null);assert.equal(profile.姓名,'训练家');
  assert.match(creator.profileText(world),/尚未登记/);
  assert.equal(creator.view(world,head()).canCreate,true);
  const legacy=opening().stat_data.宝可梦;legacy.训练家.姓名='旧名字';legacy.设置.battleMode='singles';
  assert.equal(creator.readProfile(legacy).姓名,'旧名字');assert.equal(creator.readProfile(legacy).对战模式,'singles');
});

test('只有开局、未选伙伴、无战斗且已结算时允许登记',()=>{
  const base=opening();
  assert.equal(creator.openingEligible(base.stat_data.宝可梦,head()).ok,true);
  const cases=[
    ['地点',world=>world.地图.节点='ceruleon'],['已选伙伴',world=>world.剧情.初始御三家已选=true],
    ['战斗',world=>world.战斗.状态='active'],['遭遇结束',world=>world.战斗.状态='finished'],
    ['待执行行动',world=>world.剧情.待执行行动={id:'pending'}],['后续轮次',world=>world.地图.轮次=2],
  ];
  for(const [label,change] of cases){const variables=structuredClone(base);change(variables.stat_data.宝可梦);assert.equal(creator.openingEligible(variables.stat_data.宝可梦,head()).ok,false,label);}
  for(const state of [head({settled:false}),head({busy:true}),head({generating:true}),head({settling:true}),head({turn:2})]){
    const variables=structuredClone(base);const before=JSON.stringify(variables);assert.throws(()=>creator.apply(variables,state,valid()));assert.equal(JSON.stringify(variables),before);
  }
});

test('三条开局路线归一化不同，伙伴字段按路线严格区分',()=>{
  const starter=creator.normalize(valid());
  const travel=creator.normalize(valid({route:'travel',partner:null}));
  const special=creator.normalize(valid({route:'special',partner:{id:133,nickname:'月伊'}}));
  assert.equal(starter.路线,'starter');assert.equal(starter.初始伙伴.编号,4);
  assert.equal(travel.路线,'travel');assert.equal(travel.初始伙伴,null);assert.equal(travel.路线名称,'先旅行路线');
  assert.equal(special.路线,'special');assert.deepEqual(special.初始伙伴,{编号:133,名称:'伊布',昵称:'月伊',仅意向:true});
  assert.throws(()=>creator.normalize(valid({route:'starter',partner:{id:133}})),/御三家路线/);
  assert.throws(()=>creator.normalize(valid({route:'special',partner:{id:4}})),/白名单/);
  assert.throws(()=>creator.normalize(valid({route:'travel',partner:{id:1}})),/不能指定伙伴/);
  assert.throws(()=>creator.normalize(valid({route:'unknown'})),/开局路线/);
  assert.throws(()=>creator.starterInput(special),/不经过御三家/);
  assert.match(creator.storyInput(special),/特别邂逅/);
});

test('特别邂逅白名单严格且物种均由现有权威工厂生成',()=>{
  assert.deepEqual(creator.SPECIAL_IDS,[25,133,58,54,280]);
  const variables=opening(),world=variables.stat_data.宝可梦,otherRoot={keep:true};
  variables.other_root=otherRoot;world.other_field={keep:true};
  const beforeRewards=JSON.stringify({battle:world.战斗.奖励,quests:world.任务,campaign:world.剧情.关都主线});
  creator.apply(variables,head(),valid({route:'special',partner:{id:25,nickname:'电光'}}));
  const mon=world.队伍[0];
  assert.equal(world.队伍.length,1);assert.equal(mon.图鉴编号,25);assert.equal(mon.昵称,'皮卡丘');
  assert.equal(mon.能力值.hp>0,true);assert.equal(mon.当前HP,mon.能力值.hp);assert.equal(mon.等级,5);
  assert.equal(world.战斗.状态,'finished');assert.equal(world.遭遇,null);assert.equal(world.剧情.特别邂逅已登记,25);
  assert.equal(world.队伍[0].uid,'special-opening');assert.notEqual(world.队伍[0].uid,'starter');
  assert.equal(world.剧情.初始伙伴来源,'encounter');assert.equal(world.剧情.初始御三家已选,true);
  assert.equal(world.角色创建.初始伙伴.昵称,'电光');assert.equal(mon.昵称,'皮卡丘');
  const tasks=mvu.ensureMvuDefaults(variables).stat_data.宝可梦.任务;
  assert.equal(tasks.find(row=>row.id==='choose-starter').状态,'已完成');
  assert.notEqual(tasks.find(row=>row.id==='choose-starter').状态,'进行中');
  assert.equal(variables.other_root,otherRoot);assert.deepEqual(world.other_field,{keep:true});
  assert.equal(JSON.stringify({battle:world.战斗.奖励,quests:world.任务,campaign:world.剧情.关都主线}),beforeRewards);
  assert.doesNotThrow(()=>mvu.validateMvu(variables));
  assert.match(creator.profileText(world),/特别邂逅.*皮卡丘/);assert.match(creator.profileText(world),/昵称尚未应用/);
  assert.equal(projectOpening(world,head()),null);
  const recovered=mvu.ensureEncounter(variables,2).stat_data.宝可梦;
  assert.equal(recovered.战斗.状态,'finished');assert.equal(recovered.遭遇,null);assert.equal(recovered.队伍[0].uid,'special-opening');
  assert.throws(()=>mvu.chooseStarter(variables,4),/已经离开初始伙伴选择阶段/);
  assert.throws(()=>creator.apply(variables,head(),valid({route:'special',partner:{id:133}})),/锁定/);
});

test('先旅行登记真实空队伍，通过权威校验且不生成战斗或遭遇',()=>{
  const variables=opening(),world=variables.stat_data.宝可梦;
  creator.apply(variables,head(),valid({route:'travel',partner:null}));
  assert.equal(world.队伍.length,0);assert.equal(world.角色创建.路线,'travel');assert.equal(world.角色创建.已登记,true);
  assert.equal(world.战斗.状态,'pending');assert.equal(world.遭遇,null);assert.equal(world.剧情.首只伙伴待获得,true);
  assert.doesNotThrow(()=>mvu.validateMvu(variables));
  assert.equal(creator.assertEmptyPartyDoesNotSummonBattle(world),true);
  const projected=projectOpening(world,head());assert.equal(projected.firstPartner.required,true);assert.equal(projected.theater.options.length,3);
  const recovered=mvu.ensureEncounter(variables,2),recoveredWorld=recovered.stat_data.宝可梦;
  assert.equal(recoveredWorld.队伍.length,0);assert.equal(recoveredWorld.战斗.状态,'pending');assert.equal(recoveredWorld.遭遇,null);
  assert.equal(recoveredWorld.地图.轮次,2);assert.match(recoveredWorld.战斗.摘要,/尚未获得首只伙伴/);
  assert.throws(()=>creator.apply(variables,head(),valid({route:'starter'})),/锁定/);
});

test('先旅行可通过既有 starter 流程获得首只伙伴并恢复小茂遭遇',()=>{
  const variables=opening();creator.apply(variables,head(),valid({route:'travel',partner:null}));
  const next=mvu.chooseStarter(variables,4),world=next.stat_data.宝可梦;
  assert.equal(world.队伍.length,1);assert.equal(world.队伍[0].图鉴编号,4);assert.equal(world.队伍[0].uid,'starter');
  assert.equal(world.剧情.初始御三家已选,true);assert.equal(world.剧情.初始伙伴来源,'starter-after-travel');
  assert.equal(world.角色创建.初始伙伴.名称,'小火龙');assert.equal(world.遭遇.训练家,'小茂');assert.equal(world.战斗.状态,'pending');
  assert.equal(projectOpening(world,head()),null);assert.doesNotThrow(()=>mvu.validateMvu(next));
});

test('未登记、伪造或进行中的空队伍仍被 validateMvu 拒绝',()=>{
  const travelOpening=()=>{
    const variables=opening(),world=variables.stat_data.宝可梦;
    world.队伍=[];world.遭遇=null;world.地图.节点='pallet';world.战斗.状态='pending';
    world.角色创建={版本:2,已登记:true,锁定:true,路线:'travel',姓名:'阿岚'};
    return {variables,world};
  };
  const unregistered=travelOpening();delete unregistered.world.角色创建;
  assert.throws(()=>mvu.validateMvu(unregistered.variables),/空队伍/); // 缺少登记
  const unlocked=travelOpening();unlocked.world.角色创建.锁定=false;
  assert.throws(()=>mvu.validateMvu(unlocked.variables),/空队伍/); // 缺少锁定
  const wrongRoute=travelOpening();wrongRoute.world.角色创建.路线='starter';
  assert.throws(()=>mvu.validateMvu(wrongRoute.variables),/空队伍/); // 错误路线
  const away=travelOpening();away.world.地图.节点='ceruleon';
  assert.throws(()=>mvu.validateMvu(away.variables),/空队伍/); // 非真新镇
  const active=travelOpening();active.world.战斗.状态='active';
  assert.throws(()=>mvu.validateMvu(active.variables),/空队伍/); // 进行中的战斗
  const encounter=travelOpening();encounter.world.遭遇={类型:'trainer',训练家:'小茂',队伍:[]};
  assert.throws(()=>mvu.validateMvu(encounter.variables),/空队伍/); // 存在遭遇
  const legal=travelOpening();assert.doesNotThrow(()=>mvu.validateMvu(legal.variables)); // 合法对照
});

test('旧存档默认兼容为未登记，不显示已登记路线',()=>{
  const profile=creator.readProfile(opening().stat_data.宝可梦);
  assert.equal(profile.已登记,false);assert.equal(profile.路线,'starter');assert.equal(profile.初始伙伴,null);
  assert.match(creator.profileText({}),/尚未登记/);
});

test('非法输入全部拒绝且失败写不污染快照',()=>{
  const changes=[{name:''},{name:'x'.repeat(25)},{name:'   '},{name:'<script>'},{name:'a\0b'},{gender:'unknown'},
    {identityId:'custom',identity:''},{identityId:'traveler',identity:'研究员'},{identity:null},{place:''},{place:12},
    {appearance:''},{motivation:'{motivation}'},{speech:'x'.repeat(161)},{partner:null},{partner:{id:25,nickname:'x'}},
    {partner:{id:4,nickname:'x'.repeat(13)}},{partner:{id:4,nickname:'“小火”'}},{partner:{id:4,nickname:'小\u200b火'}},
    {partner:{id:4,nickname:'<img src=x>'}},{partner:{id:4,nickname:7}}];
  for(const change of changes){const variables=opening();const before=JSON.stringify(variables);assert.throws(()=>creator.apply(variables,head(),valid(change)),JSON.stringify(change));assert.equal(JSON.stringify(variables),before);}
  for(const input of [null,[],1,'x'])assert.throws(()=>creator.normalize(input));
});

test('重复提交与锁定后修改均被拒绝',()=>{
  const variables=opening();creator.apply(variables,head(),valid());
  const locked=JSON.stringify(variables);
  assert.throws(()=>creator.apply(variables,head(),valid({name:'别人'})),/锁定/);
  assert.throws(()=>creator.apply(variables,head(),valid()),/锁定/);
  assert.equal(JSON.stringify(variables),locked);
});

test('性别与身份使用不同文案，不把身份当成性别',()=>{
  const male=creator.profileText({角色创建:{...creator.normalize(valid({gender:'male',identityId:'researcher',identity:'宝可梦研究员'})),已登记:true}});
  const female=creator.profileText({角色创建:{...creator.normalize(valid({gender:'female',identityId:'traveler',identity:'旅行者'})),已登记:true}});
  const other=creator.profileText({角色创建:{...creator.normalize(valid({gender:'other',identityId:'custom',identity:'遗迹记录员'})),已登记:true}});
  assert.match(male,/性别：男；身份：宝可梦研究员/);assert.match(female,/性别：女；身份：旅行者/);assert.match(other,/性别：其他；身份：遗迹记录员/);
  assert.notEqual(male,female);assert.doesNotMatch(male,/研究员.*男/);
});

test('伙伴昵称为纯文本意向，不向队伍注入且不能改变 starter 解析',()=>{
  const variables=opening(),world=variables.stat_data.宝可梦,teamBefore=JSON.stringify(world.队伍);
  creator.apply(variables,head(),valid({name:'阿岚',partner:{id:4,nickname:'小火'}}));
  assert.equal(JSON.stringify(world.队伍),teamBefore);assert.equal(world.队伍[0].昵称,'妙蛙种子');
  const summary=creator.profileText(world);assert.match(summary,/希望称为小火/);assert.match(summary,/昵称尚未应用/);
  assert.equal(creator.starterInput(world.角色创建),'我选择小火龙作为最初的伙伴。');
  assert.equal(starterConfig.parseChoice(creator.starterInput(world.角色创建)).id,4);
  assert.throws(()=>creator.normalize(valid({partner:{id:4,nickname:'小火？'}})),/保留字符/);
  assert.throws(()=>creator.normalize(valid({partner:{id:4,nickname:'x\u202ey'}})),/控制字符/);
});

test('创建后既有 starter 流程仍能选择伙伴并保留人物资料',()=>{
  const variables=opening();creator.apply(variables,head(),valid());
  const selected=starterConfig.parseChoice(creator.starterInput(variables.stat_data.宝可梦.角色创建));
  const next=mvu.chooseStarter(variables,selected.id,selected.options),world=next.stat_data.宝可梦;
  assert.equal(world.剧情.初始御三家已选,true);assert.equal(world.队伍[0].图鉴编号,4);
  assert.equal(world.训练家.姓名,'阿岚');assert.equal(world.角色创建.已登记,true);assert.equal(world.角色创建.初始伙伴.昵称,'小火');
  assert.equal(creator.openingEligible(world,head()).ok,false);
});

test('开局投影暴露创建入口，入口不会修改权威世界',()=>{
  const variables=opening(),before=JSON.stringify(variables),projected=projectOpening(variables.stat_data.宝可梦,head());
  assert.equal(projected.creator.canCreate,true);assert.equal(projected.creator.profile.已登记,false);
  assert.equal(JSON.stringify(variables),before);
});

test('creator-state / creator-save 返回 expected，过期快照与生成中写入被拒绝',async()=>{
  const f=fixture();const initial=await f.call('creator-state');assert.equal(initial.ok,true,initial.error);
  assert(initial.data.expected.variablesHash);const stale=structuredClone(initial.data.expected);
  const saved=await f.call('creator-save',{expected:initial.data.expected,profile:valid()});assert.equal(saved.ok,true,saved.error);
  assert.equal(saved.data.expected.turn,1);assert.notEqual(saved.data.expected.variablesHash,initial.data.expected.variablesHash);
  assert.equal(saved.data.expected.variablesHash,require('node:crypto').createHash('sha256').update(JSON.stringify(f.variables())).digest('hex'));
  assert.equal(f.writes(),1);
  const repeated=await f.call('creator-save',{expected:saved.data.expected,profile:valid()});assert.equal(repeated.ok,false);assert.match(repeated.error,/锁定/);
  const old=await f.call('creator-save',{expected:stale,profile:valid()});assert.equal(old.ok,false);assert.match(old.error,/存档已更新/);assert.equal(f.writes(),1);
  const g=fixture();g.head.generating=true;const busy=await g.call('creator-save',{expected:(await g.call('creator-state')).data.expected,profile:valid()});assert.equal(busy.ok,false);assert.equal(g.writes(),0);
  const h=fixture();const missing=await h.call('creator-save',{profile:valid()});assert.equal(missing.ok,false);assert.match(missing.error,/页面已过期/);assert.equal(h.writes(),0);
  const readOnly=fixture();const snapshot=JSON.stringify(readOnly.variables());const fallback=await readOnly.call('creator-state');assert.equal(fallback.data.profile.已登记,false);assert.equal(JSON.stringify(readOnly.variables()),snapshot);
});

test('并行 creator-save 只允许一次确定性写入',async()=>{
  const f=fixture();const initial=await f.call('creator-state');
  const results=await Promise.all([f.call('creator-save',{expected:initial.data.expected,profile:valid()}),f.call('creator-save',{expected:initial.data.expected,profile:valid({name:'阿岚二号'})})]);
  assert.equal(results.filter(row=>row.ok).length,1);assert.equal(f.writes(),1);
});

// Execute the existing h() harness rather than introducing a React test dependency.
function uiHarness(overrides={}){
  const effects=[],calls=[];
  const state=[];let cursor=0;
  const h=(type,props,...children)=>({type,props:props||{},children:children.flat(Infinity)});
  const context={h,PLUGIN:'test',useState(initial){const index=cursor++;if(!state[index])state[index]=typeof initial==='function'?initial():initial;return [state[index],value=>{state[index]=typeof value==='function'?value(state[index]):value;}];},
    useEffect(fn){effects.push(fn);return ()=>{};},useRef(initial){const index=cursor++;if(!state[index])state[index]={current:initial};return state[index];}};
  const sandbox={...context,...overrides};vm.createContext(sandbox);
  const client=fs.readFileSync(path.join(__dirname,'../client.js'),'utf8');
  const panels=client.match(/\/\/ BEGIN Y3\.28 CREATOR UI\r?\n([\s\S]*?)\/\/ END Y3\.28 CREATOR UI/u)[1];
  vm.runInContext(panels,sandbox);
  return {sandbox,render(props={}){cursor=0;effects.length=0;return sandbox.Y328CreatorPanel({ctx:{h,tavernUi:{callHost:async(route,args)=>{calls.push([route,args]);return sandbox.response(route,args);},...overrides.tavernUi}},gameId:'g',close(){},...props});},effects,calls,state};
}
const defaultResponse=()=>({expected:{turn:1,variablesHash:'a'},canCreate:true,reason:'',summary:'已保存摘要',storyInput:'我选择小火龙作为最初的伙伴。',modeNote:'模式说明',
  profile:{已登记:false,路线:'starter',姓名:'训练家',性别:'unspecified',身份:'新晋训练家',身份ID:'new-trainer',年龄:null,训练家阶段:'新晋训练家',来自:'关都地区·真新镇',对战模式:'mixed',初始伙伴:null},
  options:{genders:creator.GENDERS,identities:creator.IDENTITIES,stages:creator.STAGES,modes:creator.MODES,routes:creator.ROUTES,
    partners:[{id:1,name:'妙蛙种子'},{id:4,name:'小火龙'},{id:7,name:'杰尼龟'}],specialPartners:creator.SPECIAL}});
const descendants=node=>!node||typeof node!=='object'?[]:[node,...(node.children||[]).flatMap(descendants)];
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const byName=(node,name)=>descendants(node).find(row=>row.props?.name===name);

test('创建页自动读取、默认外貌/动机/说话风格可保存，保存使用返回的 expected',async()=>{
  let response=defaultResponse();const ui=uiHarness({response:()=>response});
  const first=ui.render();await Promise.all(ui.effects.map(fn=>fn()));await settle();const tree=ui.render();const form=byName(tree,'name');
  assert.equal(byName(tree,'appearance').props.value,'目光明朗，带着初出远行的朝气。');
  assert.equal(byName(tree,'motivation').props.value,'认识宝可梦与更大的世界。');assert.equal(byName(tree,'speech').props.value,'真诚、直接，遇到疑问会先观察。');
  const nameInput=byName(tree,'name');nameInput.props.onChange({target:{value:'阿岚'}});
  response={...response,canCreate:false,profile:{...response.profile,已登记:true},expected:{turn:1,variablesHash:'fresh'}};
  let second=ui.render();const submit=descendants(second).find(row=>row.type==='form');submit.props.onSubmit({preventDefault(){}});await new Promise(setImmediate);second=ui.render();
  const save=ui.calls.find(([route])=>route==='test/creator-save');assert(save);assert.deepEqual(save[1].expected,{turn:1,variablesHash:'a'});
  assert.equal(save[1].profile.name,'阿岚');assert.equal(ui.state[0].expected.variablesHash,'fresh');
});

test('旧存档回退显示未登记表单，不显示锁定摘要或带入故事',async()=>{
  const response=defaultResponse();response.profile.旧存档回退=true;response.summary='尚未登记';
  const ui=uiHarness({response:()=>response});ui.render();await Promise.all(ui.effects.map(fn=>fn()));await settle();const tree=ui.render();
  assert.equal(byName(tree,'name')!==undefined,true);assert.equal(descendants(tree).some(row=>row.children?.includes('人物已保存并锁定')),false);
  assert.equal(descendants(tree).some(row=>row.children?.includes('带入故事')),false);
});

test('带入故事防重复点击，提交失败保留可见错误且不关闭',async()=>{
  const response=defaultResponse();response.profile={...response.profile,已登记:true,初始伙伴:{编号:4,名称:'小火龙',昵称:'小火'}};response.canCreate=false;
  let resolveSubmit,submissions=0,closed=0;
  const ui=uiHarness({response:()=>response,tavernUi:{submitInput:()=>{submissions++;return new Promise(resolve=>{resolveSubmit=resolve;});}}});
  ui.sandbox.window={confirm:()=>true};
  const renderLocked=async()=>{ui.render();await Promise.all(ui.effects.map(fn=>fn()));await settle();const tree=ui.render();return descendants(tree).find(row=>row.children?.includes('带入故事'));};
  const button=await renderLocked();button.props.onClick();const sameFrameButton=await renderLocked();sameFrameButton.props.onClick();assert.equal(submissions,1);
  resolveSubmit();await new Promise(setImmediate);assert.equal(closed,0);
  const errorUi=uiHarness({response:()=>response,tavernUi:{submitInput:async()=>{throw Error('发送失败');}}});
  errorUi.sandbox.window={confirm:()=>true};errorUi.render();await Promise.all(errorUi.effects.map(fn=>fn()));await settle();const failing=descendants(errorUi.render()).find(row=>row.children?.includes('带入故事'));failing.props.onClick();await new Promise(setImmediate);
  assert.equal(descendants(errorUi.render()).some(row=>row.props?.role==='alert'&&row.children?.includes('发送失败')),true);
});

test('创建页展示三条路线，特别邂逅使用白名单且先旅行可选',async()=>{
  const response=defaultResponse(),ui=uiHarness({response:()=>response});ui.render();await Promise.all(ui.effects.map(fn=>fn()));await settle();let tree=ui.render();
  assert.equal(byName(tree,'route')!==undefined,true);
  const travel=descendants(tree).find(row=>row.type==='option'&&row.props.value==='travel');assert.equal(travel.props.disabled,false);
  byName(tree,'route').props.onChange({target:{value:'special'}});tree=ui.render();
  const partnerValues=descendants(tree).filter(row=>row.type==='option'&&creator.SPECIAL_IDS.includes(Number(row.props.value))).map(row=>Number(row.props.value));
  assert.deepEqual(partnerValues,creator.SPECIAL_IDS);
  byName(tree,'route').props.onChange({target:{value:'travel'}});tree=ui.render();assert.equal(byName(tree,'partnerId'),undefined);
  ui.render();await Promise.all(ui.effects.map(fn=>fn()));await settle();tree=ui.render();const submit=descendants(tree).find(row=>row.type==='form');submit.props.onSubmit({preventDefault(){}});await settle();
  const save=ui.calls.find(([route])=>route==='test/creator-save');assert(save);assert.equal(save[1].profile.route,'travel');assert.equal(save[1].profile.partner,null);
});

test('旅程面板在源码重复构建和成品客户端中只注册一次',()=>{
  const root=path.resolve(__dirname,'../..');
  const clientPath=path.resolve(__dirname,'../client.js');
  const source=fs.readFileSync(clientPath,'utf8');
  if (!source.includes('// KANTO INCLUDE ')) {
    for (const marker of ['function Y328Panel(', 'function Y328CreatorPanel(', 'const y328Rules=']) {
      assert.equal(source.split(marker).length,2,marker);
    }
    assert.doesNotMatch(source,/Filled by the release build/);
    return;
  }
  const script=`
from pathlib import Path
from tempfile import TemporaryDirectory
from scripts import build_card as build

with TemporaryDirectory() as directory:
    client = Path(directory) / 'client.js'
    plugin = build.REPO / 'pokemon-kanto'
    client.write_bytes((plugin / 'client.js').read_bytes())
    build.update_client(client, plugin)
    first = client.read_bytes()
    build.update_client(client, plugin)
    assert first == client.read_bytes()
    source = first.decode('utf-8')
    assert source.count('function Y328Panel(') == 1
    assert source.count('function Y328CreatorPanel(') == 1
    assert source.count('const y328Rules=') == 1
`;
  const result=spawnSync('python',['-X','utf8','-c',script],{cwd:root,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr||result.stdout);
});
