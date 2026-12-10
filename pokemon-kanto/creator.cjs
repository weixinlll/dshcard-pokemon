'use strict';

// Character creation is deliberately independent of MVU normalization: it must
// not touch party, HP, rewards or campaign progress, including on invalid input.
const fs=require('node:fs');
const path=require('node:path');
const schema=JSON.parse(fs.readFileSync(path.join(__dirname,'creator.json'),'utf8'));
const GENDERS=Object.freeze({male:'男',female:'女',other:'其他',unspecified:'不指定'});
const IDENTITIES=Object.freeze([
  {id:'new-trainer',label:'新晋训练家'},{id:'researcher',label:'宝可梦研究员'},
  {id:'challenger',label:'道馆挑战者'},{id:'traveler',label:'旅行者'},{id:'custom',label:'自定义身份'},
]);
const MODES=Object.freeze({singles:'单打',doubles:'双打',mixed:'混合'});
const STAGES=Object.freeze(['新晋训练家','经验训练家','资深训练家']);
const STARTERS=Object.freeze([1,4,7]);
const STARTER_NAMES=Object.freeze({1:'妙蛙种子',4:'小火龙',7:'杰尼龟'});
const SPECIAL=schema.routes.special.partners;
const SPECIAL_IDS=Object.freeze(SPECIAL.map(row=>row.id));
const SPECIAL_NAMES=Object.freeze(Object.fromEntries(SPECIAL.map(row=>[row.id,row.name])));
const ROUTES=Object.freeze({starter:schema.routes.starter,travel:schema.routes.travel,special:schema.routes.special});
const LIMITS=Object.freeze({name:24,identity:40,place:80,appearance:160,motivation:240,speech:160});
const FORBIDDEN=/[<>{}\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u2069]/u;
const object=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const text=(value,key,max,required=false)=>{
  if(value===undefined||value===null||value===''){
    if(required)throw Error('请填写'+({name:'姓名',identity:'身份',place:'来自地区或城市',appearance:'外貌或气质',motivation:'旅行动机',speech:'说话风格'}[key]||key)+'。');
    return '';
  }
  if(typeof value!=='string')throw Error('人物字段必须为文本。');
  const result=value.trim().replace(/[\r\n\t]+/g,' ');
  if(!result&&required)throw Error('必填项不能只有空白。');
  if([...result].length>max)throw Error('人物字段过长（'+key+'最多'+max+'字）。');
  if(FORBIDDEN.test(result))throw Error('人物字段不能包含控制字符或 < > { } 等标记字符。');
  return result;
};
const oneOf=(value,options,label)=>{if(!Object.hasOwn(options,value))throw Error('请选择有效的'+label+'。');return value;};

function normalize(input={}){
  if(!object(input))throw Error('人物配置必须为对象。');
  const route=oneOf(input.route||'starter',{starter:'御三家路线',travel:'先旅行路线',special:'特别邂逅路线'},'开局路线');
  const gender=oneOf(input.gender,GENDERS,'性别');
  const identityId=oneOf(input.identityId||(input.identity==='自定义身份'?'custom':''),Object.fromEntries(IDENTITIES.map(row=>[row.id,row.label])),'身份预设');
  const identity=text(input.identity,'identity',LIMITS.identity,true);
  const preset=IDENTITIES.find(row=>row.id===identityId);
  if(identityId!=='custom'&&identity!==preset.label)throw Error('预设身份与身份文本不一致；自定义请选择“自定义身份”。');
  const age=input.age===undefined||input.age===null||input.age===''?null:input.age;
  if(age!==null&&(!Number.isInteger(age)||age<18||age>100))throw Error('本卡成年主角设定要求年龄为18至100岁。');
  const stage=input.stage===undefined||input.stage===null||input.stage===''?'':input.stage;
  if(stage&&!STAGES.includes(stage))throw Error('请选择有效的训练家阶段。');
  if(age===null&&!stage)throw Error('请填写年龄或选择训练家阶段。');
  const partner=input.partner;
  let normalizedPartner=null;
  if(route!=='travel'){
    if(!object(partner))throw Error('请选择初始伙伴。');
    if(route==='starter'){
      if(!STARTERS.includes(partner.id))throw Error('御三家路线只能选择妙蛙种子、小火龙或杰尼龟。');
    }else if(!SPECIAL_IDS.includes(partner.id))throw Error('特别邂逅只能选择白名单中的伙伴。');
    const name=route==='starter'?STARTER_NAMES[partner.id]:SPECIAL_NAMES[partner.id];
    const nickname=text(partner.nickname,'nickname',12)||name;
    if(/[“”「」『』"'？?]|不选|不要|不想|还没|取消|如果|假如|以后|曾经|听说|他说|她说/u.test(nickname))throw Error('伙伴昵称含现有解析器保留字符，请换一个。');
    normalizedPartner={编号:partner.id,名称:name,昵称:nickname,仅意向:true};
  }else if(partner!==undefined&&partner!==null&&(partner.id!==undefined&&partner.id!==null&&partner.id!==''||partner.nickname))throw Error('先旅行路线不能指定伙伴或昵称。');
  const mode=oneOf(input.battleMode,MODES,'对战模式');
  return {
    姓名:text(input.name,'name',LIMITS.name,true),性别:gender,身份:identity,身份ID:identityId,
    年龄:age,训练家阶段:stage||(age===18?'新晋训练家':'经验训练家'),
    来自:text(input.place,'place',LIMITS.place,true),外貌:text(input.appearance,'appearance',LIMITS.appearance,true),
    动机:text(input.motivation,'motivation',LIMITS.motivation,true),说话风格:text(input.speech,'speech',LIMITS.speech,true),
    路线:route,路线名称:ROUTES[route].label,对战模式:mode,初始伙伴:normalizedPartner,
  };
}

function defaultProfile(){
  return normalize({name:'训练家',gender:'unspecified',identityId:'new-trainer',identity:'新晋训练家',
    stage:'新晋训练家',place:'关都地区·真新镇',appearance:'目光明朗，带着初出远行的朝气。',
    motivation:'认识宝可梦与更大的世界。',speech:'真诚、直接，遇到疑问会先观察。',battleMode:'mixed',partner:{id:1}});
}
function fallback(world){
  const profile=defaultProfile(),trainer=object(world?.训练家)?world.训练家:{};
  return {版本:1,已登记:false,锁定:false,登记故事轮次:null,姓名:typeof trainer.姓名==='string'&&trainer.姓名.trim()?trainer.姓名:profile.姓名,
    性别:'unspecified',身份:'新晋训练家',身份ID:'new-trainer',年龄:null,训练家阶段:'新晋训练家',来自:'关都地区·真新镇',
    外貌:'',动机:'',说话风格:'',路线:'starter',路线名称:ROUTES.starter.label,对战模式:world?.设置?.battleMode==='doubles'?'doubles':world?.设置?.battleMode==='singles'?'singles':'mixed',
    初始伙伴:null,旧存档回退:true};
}
function readProfile(world){
  if(world?.角色创建?.已登记===true)return structuredClone(world.角色创建);
  return fallback(world);
}
function openingEligible(world,head){
  if(!object(world)||!object(head)||head.settled!==true||head.busy||head.generating||head.settling)return {ok:false,reason:'正文正在生成或结算，请稍后再登记。'};
  if(world.地图?.节点!=='pallet'||world.剧情?.初始御三家已选!==false)return {ok:false,reason:'只有真新镇尚未选择初始伙伴时可以登记。'};
  if(world.战斗?.状态==='active')return {ok:false,reason:'当前有进行中的战斗，不能创建人物。'};
  const free=require('./free-opening.cjs').empty(world);
  if(world.战斗?.状态!=='pending'&&!free)return {ok:false,reason:'当前没有可登记的开局状态。'};
  if(world.剧情?.待执行行动?.id||world.剧情?.待执行行动?.action)return {ok:false,reason:'已有待执行行动，请先完成或取消。'};
  const storyTurn=Number.isSafeInteger(world.地图?.轮次)?world.地图.轮次:0;
  // The card's initvar starts at map turn 1 while the greeting is host turn 1.
  if(!free&&(head.turn!==1||![0,1].includes(storyTurn)))return {ok:false,reason:'人物创建仅限剧情开局阶段。'};
  return {ok:true};
}
function routeReason(route){
  if(route==='travel'&&!ROUTES.travel.available)return ROUTES.travel.blockedBy+'；尚未授权修改受限模块，不能保存空队伍。';
  return '';
}
function apply(variables,head,raw,dependencies={}){
  if(!object(variables?.stat_data?.宝可梦))throw Error('请先进入本卡的聊天并完成首次变量结算。');
  const world=variables.stat_data.宝可梦;
  if(world.角色创建?.版本===3){
    if(!head?.settled||head.busy||head.generating||head.settling||world.战斗?.状态==='active')throw Error('请在当前正文或对战结束后修改人物资料。');
    const profile=normalize({...raw,route:'travel',partner:null,identityId:'custom',
      appearance:raw.appearance||'随剧情展开',motivation:raw.motivation||'随剧情展开',speech:raw.speech||'随剧情展开'});
    const {路线,路线名称,初始伙伴,...identity}=profile;
    Object.assign(world.角色创建,identity,{外貌:raw.appearance?identity.外貌:'',动机:raw.motivation?identity.动机:'',说话风格:raw.speech?identity.说话风格:''});
    applyTrainer(world,world.角色创建);
    return variables;
  }
  if(world.角色创建?.已登记===true)throw Error('人物已经保存并锁定，不能重复或修改登记。');
  const eligible=openingEligible(world,head);
  if(!eligible.ok)throw Error(eligible.reason);
  const profile=normalize(raw),blocked=routeReason(profile.路线);
  if(blocked)throw Error(blocked);
  // Special encounter: the existing authoritative factory owns every derived
  // field. Validate the exact resulting snapshot before committing it.
  if(profile.路线==='special'){
    if(!require('./free-opening.cjs').empty(world)&&(world.队伍?.length!==1||world.队伍[0]?.uid!=='starter'))throw Error('特别邂逅仅能在尚未获得伙伴时登记。');
    const mvu=dependencies.mvu||require('./mvu.cjs');
    const mon=mvu.makeMon(profile.初始伙伴.编号,5,'special-opening',{starter:true});
    mon.能力值=mvu.stats(mon);mon.当前HP=mon.能力值.hp;
    const next=structuredClone(variables),nextWorld=next.stat_data.宝可梦;
    nextWorld.队伍=[mon];nextWorld.剧情.初始御三家已选=true;
    nextWorld.剧情.首只伙伴待获得=false;nextWorld.剧情.野外初遇=null;
    nextWorld.剧情.开局路线='special';nextWorld.剧情.初始伙伴来源='encounter';nextWorld.剧情.特别邂逅已登记=profile.初始伙伴.编号;
    nextWorld.战斗={轮次:head.turn,状态:'finished',结果:'',摘要:profile.初始伙伴.名称+'与你特别邂逅，尚未进行对战。',操作序号:0};
    nextWorld.遭遇=null;
    mvu.validateMvu(mvu.ensureMvuDefaults(next,{inPlace:false,projectTasks:false}));
    // Commit only the validated authoritative fields, preserving every
    // unrelated stat_data root and the caller-owned snapshot contract.
    world.队伍=nextWorld.队伍;world.剧情=nextWorld.剧情;world.战斗=nextWorld.战斗;world.遭遇=nextWorld.遭遇;
  }else if(profile.路线==='travel'){
    const empty=require('./free-opening.cjs').empty(world);
    if(!empty&&(world.队伍?.length!==1||world.队伍[0]?.uid!=='starter'))throw Error('先旅行路线只能在尚未获得伙伴时登记。');
    const next=structuredClone(variables),nextWorld=next.stat_data.宝可梦;
    nextWorld.队伍=[];nextWorld.剧情.开局路线='travel';nextWorld.剧情.首只伙伴待获得=true;nextWorld.剧情.初始伙伴来源=null;
    nextWorld.战斗={轮次:nextWorld.地图.轮次,状态:empty?'finished':'pending',结果:'',摘要:'你可以独自出发，在旅途中决定是否结伴。',操作序号:0};
    nextWorld.遭遇=null;
    nextWorld.角色创建={版本:2,已登记:true,锁定:true,路线:'travel',姓名:profile.姓名};
    const mvu=dependencies.mvu||require('./mvu.cjs');
    mvu.validateMvu(mvu.ensureMvuDefaults(next,{inPlace:false,projectTasks:false}));
    world.队伍=nextWorld.队伍;world.剧情=nextWorld.剧情;world.战斗=nextWorld.战斗;world.遭遇=nextWorld.遭遇;
  }
  const committedWorld=variables.stat_data.宝可梦;
  committedWorld.角色创建={版本:2,已登记:true,锁定:true,登记故事轮次:Number(committedWorld.地图?.轮次)||0,
    登记宿主轮次:head.turn,登记正文版本:head.textVersion,...profile};
  applyTrainer(committedWorld,profile);
  return variables;
}
function applyTrainer(committedWorld,profile){
  const trainer=object(committedWorld.训练家)?committedWorld.训练家:(committedWorld.训练家={});
  Object.assign(trainer,{姓名:profile.姓名,性别:profile.性别,身份:profile.身份,年龄:profile.年龄,训练家阶段:profile.训练家阶段,
    来自:profile.来自,外貌:profile.外貌,动机:profile.动机,说话风格:profile.说话风格,对战模式:profile.对战模式});
  if(!object(committedWorld.设置))committedWorld.设置={};
  committedWorld.设置.battleMode=profile.对战模式;
}
function modeNote(profile){
  if(profile.对战模式==='doubles')return '双打需对战双方至少各有两只可用宝可梦；条件不足或野生遭遇仍按现有规则保持单打。';
  if(profile.对战模式==='mixed')return '混合模式由现有规则按遭遇与可用队伍判断单双打，不跳过解锁条件。';
  return '单打模式只影响后续常规对战；特殊遭遇仍以现有规则为准。';
}
function profileText(world){
  const profile=readProfile(world);
  if(!profile.已登记)return '【玩家人物设定】尚未登记，沿用旧存档兼容回退，不虚构姓名、身份或伙伴昵称。';
  const route=profile.路线||'starter';
  const partner=profile.初始伙伴;
  const chosen=world.剧情?.初始御三家已选===true;
  if(route==='free'){
    return ['【玩家人物设定】','姓名 '+profile.姓名+'，身份 '+profile.身份+'，性别 '+GENDERS[profile.性别]+(profile.年龄?'，'+profile.年龄+'岁':''),
      '来自 '+profile.来自,'最初从'+profile.起点.地点+'出发。'+(partner?'开局同行伙伴是'+partner.昵称+'（'+partner.名称+'）。':'开局时独自出发。'),
      profile.外貌&&'外貌 '+profile.外貌,profile.动机&&'动机 '+profile.动机,profile.说话风格&&'说话风格 '+profile.说话风格,
      '当前同行伙伴与所在地以实时旅程记录为准。'].filter(Boolean).join('\n');
  }
  const routeText=route==='travel'?(chosen?'开局路线：先旅行，后来在旅途中获得首只伙伴。':'开局路线：先旅行。当前没有宝可梦，可以沿开放道路旅行，在野外慢慢建立信任，也可以回真新镇选择御三家。'):
    route==='special'?'开局路线：特别邂逅。'+partner.名称+'已通过现有权威工厂登记，来源为 encounter，不经过御三家解析器，也不强制再选御三家。':
    '开局路线：御三家。'+(chosen?'玩家已确认首只伙伴，实际种类以旅程记录为准。':partner.名称+'是玩家意向，仍须由开局流程确认。');
  return ['【玩家人物设定（已锁定，后续剧情必须一致）】',
    '姓名：'+profile.姓名+'；性别：'+GENDERS[profile.性别]+'；身份：'+profile.身份,
    '年龄：'+(profile.年龄===null?'未指定':profile.年龄+'岁')+'；训练家阶段：'+profile.训练家阶段,
    '来自：'+profile.来自,'外貌或气质：'+profile.外貌,'旅行动机：'+profile.动机,'说话风格：'+profile.说话风格,
    '对战模式意向：'+MODES[profile.对战模式]+'。'+modeNote(profile),routeText,
    partner?'伙伴昵称意向：'+(partner.昵称!==partner.名称?'希望称为'+partner.昵称:'沿用种族名')+'。昵称尚未应用，须由既有命名流程处理。':'不虚构伙伴或伙伴昵称。',
    '以上是玩家人物与叙事偏好，不是数值授权；不得直接修改队伍、HP、奖励或主线。'].join('\n');
}
function starterInput(profile){
  if(profile.路线!=='starter')throw Error('该路线不经过御三家 starter 解析器。');
  const partner=profile.初始伙伴;
  return '我选择'+partner.名称+'作为最初的伙伴。';
}
function storyInput(profile){
  if(profile.路线==='starter')return starterInput(profile);
  if(profile.路线==='special')return '我选择与'+profile.初始伙伴.名称+'特别邂逅，从真新镇开始旅程。'+(profile.初始伙伴.昵称!==profile.初始伙伴.名称?'\n伙伴昵称意向：'+profile.初始伙伴.昵称:'');
  return '我不携带宝可梦，从真新镇空地开始旅行。';
}
function assertEmptyPartyDoesNotSummonBattle(world){
  if(!Array.isArray(world.队伍)||world.队伍.length!==0)throw Error('先旅行路线要求真正的空队伍。');
  if(world.战斗?.状态!=='pending'||world.遭遇!==null)throw Error('先旅行路线必须保持 pending 且无遭遇，不能生成开局战斗。');
  return true;
}
function view(world,head){
  const state=readProfile(world),eligible=state.已登记?{ok:false,reason:'人物已经保存并锁定。'}:openingEligible(world,head);
  const opening=require('./opening-profile.cjs');
  const canDraft=opening.waiting(world);
  const canEdit=state.版本===3&&head?.settled===true&&!head.busy&&!head.generating&&!head.settling&&world.战斗?.状态!=='active';
  const canIntroduce=state.已登记&&head?.turn===state.登记宿主轮次&&head?.settled===true&&!head.busy&&!head.generating&&!head.settling&&
    (state.路线==='special'||world.剧情?.初始御三家已选!==true);
  return {profile:state,summary:profileText(world),storyInput:state.版本!==3&&canIntroduce?storyInput(state):'',
    canCreate:eligible.ok,canDraft,canEdit,reason:eligible.reason,
    modeNote:modeNote(state),options:{genders:GENDERS,identities:IDENTITIES,stages:STAGES,modes:MODES,routes:ROUTES,
      partners:STARTERS.map(id=>({id,name:STARTER_NAMES[id]})),specialPartners:SPECIAL,...(canDraft?{opening:opening.options}:{})}};
}
module.exports={schema,GENDERS,IDENTITIES,MODES,STAGES,STARTERS,STARTER_NAMES,SPECIAL,SPECIAL_IDS,SPECIAL_NAMES,ROUTES,LIMITS,
  normalize,defaultProfile,fallback,readProfile,openingEligible,routeReason,apply,applyTrainer,profileText,starterInput,storyInput,assertEmptyPartyDoesNotSummonBattle,view};
