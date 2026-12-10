'use strict';

const locations=require('./public/data/map.json');
const towns=locations.filter(row=>row.kind==='town');
const {catalog}=require('./engine.cjs');
const species=catalog.species.map(({id,name,english,types})=>({id,name,english,types}));
const townByName=new Map(towns.flatMap(town=>[[town.id,town],[town.name,town]]));
const speciesByName=new Map(species.flatMap(mon=>[[String(mon.id),mon],[mon.name,mon],[mon.english.toLowerCase(),mon]]));
const prefix=/^(?:【(?:自定义)?开局】|(?:自定义)?开局\s*[:：])\s*/u;
const defaultName='训练家';
const options={towns:towns.map(({id,name})=>({id,name})),species};

function waiting(world){
  return world?.剧情?.开局模式==='free-stage'&&world.地图?.节点==='pallet'&&
    !require('./free-opening.cjs').inLab(world)&&
    !world.角色创建?.已登记&&require('./free-opening.cjs').empty(world)&&
    !world.剧情.最近行动?.action;
}

function parse(world,input){
  const raw=typeof input==='string'?input.trim():'';
  if(!prefix.test(raw))return null;
  if(!waiting(world))return {error:'自定义起点和初始伙伴只在旅程开始前生效。'};
  try{
    const creator=require('./creator.cjs');
    const content=raw.replace(prefix,'');
    if(!content||content.length>1200)throw Error('请写下开局设定，最多 1200 字。');
    const fields=Object.fromEntries(content.split(/[\r\n；;]+/u).flatMap(line=>{
      const match=/^\s*(路线|姓名|身份|地点|地图落点|伙伴|昵称|闪光|性别|年龄|来自|外貌|动机|说话风格|对战|场景)\s*[:：]\s*(.*?)\s*$/u.exec(line);
      return match?[[match[1],match[2]]]:[];
    }));
    const routePrefix=/^(?:走|选择|选)?(?:经典)?大木研究所(?:路线)?(?:$|[，。；\s]+)/u.exec(fields.路线||content);
    const lab=Boolean(routePrefix||!fields.路线&&(/^(?:真新镇的?)?大木(?:博士的?)?研究所$/u.test(fields.地点||'')||
      /(?:^|[，。；])\s*(?:我)?(?:想)?(?:从|在)(?:真新镇的?)?大木(?:博士的?)?研究所(?:出发|开始|开局)/u.test(content)));
    const prose=Object.keys(fields).length?fields.场景||'':content.slice(routePrefix?.[0].length||0).trim();
    const hint=pattern=>pattern.exec(prose)?.[1]?.trim();
    const from=hint(/(?:从|在)([^，。；\n]{1,32}?)(?:出发|开始|醒来|开局)/u);
    const namedTown=towns.find(town=>(from||prose).includes(town.name));
    const place=fields.地点||(lab?'大木研究所':from||namedTown?.name||'');
    const node=fields.地图落点||place;
    const town=lab?townByName.get('pallet'):node?townByName.get(node)||(!fields.地图落点&&namedTown):towns[0];
    if(!town)throw Error('请为「'+place+'」指定关都地图落点，例如「地图落点：华蓝市」。');
    const explicit=fields.伙伴??hint(/(?:伙伴(?:是|为)|带着|带上|选择|身边是)([^，。；\n]{1,30})/u);
    const solo=explicit!==undefined&&/^(?:无|没有|空手|独自|暂无|无伙伴|无宝可梦)$/u.test(explicit)||
      explicit===undefined&&/空手|独自|没有(?:初始)?伙伴|不带(?:任何)?宝可梦/u.test(prose);
    const partnerTerm=explicit?.replace(/^(?:一只|我的|自己的|闪光的?|异色的?)+|(?:作为|当作)(?:起始|开局|初始)?伙伴.*$/gu,'').trim();
    const partner=lab||solo?null:explicit!==undefined?speciesByName.get(partnerTerm?.toLowerCase()):
      species.filter(mon=>prose.includes(mon.name)).sort((a,b)=>b.name.length-a.name.length)[0];
    if(!lab&&explicit!==undefined&&!solo&&!partner)throw Error('图鉴里找不到「'+explicit+'」。请使用种族名、图鉴编号，或填写「伙伴：无」。');
    const appearance=fields.外貌||'',motivation=fields.动机||'',speech=fields.说话风格||'';
    const gender=Object.entries(creator.GENDERS).find(([,label])=>label===fields.性别)?.[0]||fields.性别||'unspecified';
    const battleMode=Object.entries(creator.MODES).find(([,label])=>label===fields.对战)?.[0]||fields.对战||'mixed';
    const profile=creator.normalize({route:'travel',name:fields.姓名||hint(/我(?:的名字是|叫)([^，。；\n]{1,24})/u)||defaultName,
      gender,identityId:'custom',identity:fields.身份||hint(/我是(?:一名|一个)?([^，。；\n]{1,40})/u)||'旅行者',
      age:fields.年龄?Number(fields.年龄):null,stage:'新晋训练家',place:fields.来自||'关都地区',
      appearance:appearance||'随剧情展开',motivation:motivation||'随剧情展开',speech:speech||'随剧情展开',battleMode});
    const nickname=partner?(fields.昵称||hint(/(?:昵称(?:是|叫)|叫它)([^，。；\n]{1,12})/u)||partner.name):'';
    if(nickname.length>12||/[<>{}|\u0000-\u001f]/u.test(nickname))throw Error('伙伴昵称最多 12 字，请去掉控制字符和标记符。');
    const label=place&&place!==town.id?place:town.name;
    if(label.length>40||/[<>{}|\u0000-\u001f]/u.test(label))throw Error('开局地点最多 40 字，请去掉控制字符和标记符。');
    return {...profile,外貌:appearance,动机:motivation,说话风格:speech,路线:'free',路线名称:lab?'大木研究所':'自定义开局',
      起点:{节点:town.id,地点:label},开场:prose,
      初始伙伴:partner?{编号:partner.id,名称:partner.name,昵称:nickname,闪光:fields.闪光==='是'||/闪光|异色/u.test(explicit||''),仅意向:false}:null};
  }catch(error){return {error:error.message};}
}

function apply(variables,profile,turn,mvu){
  const world=variables.stat_data.宝可梦;
  if(!waiting(world))throw Error('旅程已经开始，开局配置已失效。');
  const {节点:node,地点:place}=profile.起点,partner=profile.初始伙伴;
  const lab=profile.路线名称==='大木研究所';
  const mon=partner?mvu.makeMon(partner.编号,5,'custom-opening-partner',{starter:true,shiny:partner.闪光}):null;
  if(mon)mon.昵称=partner.昵称;
  const line=lab?require('./free-opening.cjs').labText:mon?'你和'+mon.昵称+'在'+place+'开始旅程。':'你在'+place+'开始旅程，眼下独自一人。';
  Object.assign(world.地图,{节点:node,地点:lab?'真新镇':place});
  world.队伍=mon?[mon]:[];
  world.遭遇=null;
  world.战斗={轮次:world.地图.轮次,状态:'finished',结果:'',摘要:line,操作序号:0};
  Object.assign(world.剧情,{开局地点:lab?'oak-lab':node==='pallet'?'pallet-outdoors':node,开局路线:lab?'oak-lab':'free',初始御三家已选:!!mon,
    首只伙伴待获得:!mon,初始伙伴来源:mon?'custom-opening':null,野外初遇:null,
    剧场:{地点:node,轮次:world.地图.轮次,故事轮次:turn,最近动作:'custom-opening',角色:lab?'oak':'',对白:line}});
  world.角色创建={...profile,版本:3,已登记:true,锁定:false,登记故事轮次:world.地图.轮次,登记宿主轮次:turn};
  require('./creator.cjs').applyTrainer(world,profile);
  require('./story-conversation.cjs').clear(world);
  require('./npc-quests.cjs').recordVisit(world,node);
  if(mon){
    const memory=require('./journey-memory.cjs');
    memory.observe(world,[mon],{obtained:true,source:'自定义开局',turn});
    mvu.updateDexStats(world);
  }
  mvu.validateMvu(variables);
  return variables;
}

function narrative(profile){
  if(profile.error)return '【开局待确认】'+profile.error+'。请在舞台用一句话请玩家补齐该项目，保持原地和空队伍。';
  const partner=profile.初始伙伴;
  if(profile.路线名称==='大木研究所')return ['【玩家选择了大木研究所路线】',
    '姓名 '+profile.姓名+'，身份 '+profile.身份+'。在真新镇大木研究所展开原生舞台第一幕。沿用这段开场：',
    require('./free-opening.cjs').labText,
    profile.开场?'玩家写下的情境：'+profile.开场:'',
    '用原生对白气泡演出，把御三家的最终选择留给玩家。小茂可以在场，此时没有邀战或战斗。'].filter(Boolean).join('\n');
  return ['【玩家已提交开场】直接在指定地点写第一幕，承接玩家写的动作，以一个可继续回应的场景收尾。',
    '姓名 '+profile.姓名+'，身份 '+profile.身份+'，开局地点 '+profile.起点.地点+'，'+
    (partner?'同行 '+partner.名称+(partner.昵称!==partner.名称?'（昵称 '+partner.昵称+'）':'')+(partner.闪光?'，是闪光个体。':'。'):'独自出发。'),
    profile.外貌,profile.动机,profile.说话风格,profile.开场?'玩家写下的情境：'+profile.开场:'',
    '尽量体现地点和身份的差异。沿用宿主原生对白格式。除非玩家写了相应情境，否则不安排研究所、邀战或新增伙伴。'].filter(Boolean).join('\n');
}

const isInput=input=>typeof input==='string'&&prefix.test(input.trim());
module.exports={options,waiting,parse,apply,narrative,isInput};
