'use strict';
const workshop=require('./workshop.cjs');
const {Dex,catalog}=require('./engine.cjs');

function view(world){
  return {
    rules:{types:workshop.TYPES,moveEffects:workshop.MOVE_EFFECTS,abilityEffects:workshop.ABILITY_EFFECTS},
    abilities:Dex.abilities.all().filter(row=>row.gen<=3&&row.num>0&&!row.isNonstandard)
      .map(row=>({id:row.id,name:catalog.abilityNames[row.id]||row.name})),
    party:(world.队伍||[]).map(mon=>({uid:mon.uid,name:mon.昵称,
      ability:mon.自创特性?.name||catalog.abilityNames[mon.特性]||mon.特性,customAbility:mon.自创特性||null,
      pending:mon.自创待装||[],
      moves:mon.招式.map(move=>({id:move.id,name:move.自创?.name||catalog.moves[move.id]?.name||move.id,
        pp:move.PP,maxPp:move.PP上限,custom:move.自创||null,locked:isHmMove(move.id)}))})),
    blocked:world.战斗?.状态==='active'
  };
}
const {isHmMove}=require('./growth-mechanics.cjs');

function apply(world,kind,input,{turn,source='workshop'}={}){
  if(world.战斗?.状态==='active')throw Error('请在回合制战斗结束后研习战技。');
  const mon=world.队伍.find(mon=>mon.uid===input?.uid);
  if(!mon)throw Error('请选择当前队伍中的伙伴。');
  if(kind==='restore'){
    if(!mon.自创特性)throw Error('这位伙伴当前使用原有特性。');
    mon.自创特性=null;
    return;
  }
  const stored=kind==='equip-pending'||kind==='discard-pending';
  if(stored&&!mon.自创待装?.some(row=>row.id===input.id))throw Error('这份招式记录已经更新。');
  if(kind==='discard-pending'){
    mon.自创待装=mon.自创待装.filter(row=>row.id!==input.id);
    return;
  }
  const spec=stored?workshop.verified(mon.自创待装.find(row=>row.id===input.id),Dex):
    workshop.definition(kind,input.auto===true?defaults(mon,kind,input):input,Dex);
  let pending=false;
  if(spec.kind==='move'){
    const sameName=row=>row?.id===spec.id||row?.name===spec.name;
    if(mon.招式.some(row=>sameName(row.自创)))throw Error('这位伙伴已掌握同名招式。');
    if(!stored&&mon.自创待装?.some(sameName))throw Error('同名招式已记录，打开自创页即可装备。');
    const slot=input.slot;
    const entry={id:spec.id,PP:spec.pp,PP上限:spec.pp,自创:spec};
    if(slot!==undefined&&slot!==null){
      if(!Number.isInteger(slot)||slot<1||slot>mon.招式.length)throw Error('请选择要替换的招式。');
      if(isHmMove(mon.招式[slot-1].id))throw Error('秘传招式需要请遗忘爷爷处理。');
      mon.招式[slot-1]=entry;
    }else if(mon.招式.length<4)mon.招式.push(entry);
    else if(stored)throw Error('请选择要替换的招式。');
    else {
      mon.自创待装??=[];
      if(mon.自创待装.length>=8)throw Error('待装备的招式已有 8 招，请先在自创页整理。');
      mon.自创待装.push(spec);
      pending=true;
    }
    if(stored)mon.自创待装=mon.自创待装.filter(row=>row.id!==spec.id);
  }else mon.自创特性=spec;
  const receipt={uid:mon.uid,name:spec.name,kind:spec.kind,source,pending,turn:turn??world.地图.轮次};
  world.剧情.最近研习=receipt;
  if(source==='story'){
    const line=mon.昵称+(pending?'研习出了':spec.kind==='move'?'掌握了自创新招':'获得了新特性')+'「'+spec.name+'」。'+
      (pending?'招式已记下，打开旅程手册的「自创」页可以选择替换。':'');
    world.剧情.剧场={地点:world.地图.节点,轮次:world.地图.轮次,故事轮次:turn,最近动作:'workshop',角色:'',登场伙伴:mon.uid,对白:line};
  }
  return receipt;
}

const typeNames=Object.entries(workshop.TYPES).sort((a,b)=>b[1].length-a[1].length);
const moveHints=[
  ['drain',/吸取|吸血/u],['recoil',/反伤|反冲/u],['heal',/治疗|治愈|回复|恢复(?:自身|体力|HP)/iu],
  ['guard',/守住|护盾|挡住本回合/u],['pivot',/换人|换下/u],['multi',/连击|连续攻击/u],
  ['brn',/灼烧|烧伤/u],['frz',/冻结/u]
];
const moveNames=Object.entries(workshop.MOVE_EFFECTS).filter(([id])=>id!=='none');
const accuracyField=/命中(?:率)?\s*(?:为|[：:])?\s*(\d+)\s*[%％]?|(\d+)\s*[%％]\s*命中(?:率)?/u;
const nameTypes=[
  ['electric',/雷|电/u],['fire',/火|焰|炎/u],['water',/水|潮|浪|瀑/u],['ice',/冰|霜|雪/u],
  ['flying',/风|羽|翼/u],['grass',/草|藤|叶|花/u],['rock',/石|岩/u],['ground',/沙|地裂/u],
  ['ghost',/魂|幽/u],['dark',/暗|影/u],['poison',/毒/u],['steel',/钢|铁/u],['dragon',/龙/u],
  ['psychic',/念|梦|幻/u],['fighting',/拳|踢/u]
];
function defaults(mon,kind,input){
  const name=String(input.name||''),oldType=catalog.species.find(row=>row.id===mon.图鉴编号)?.types[0]?.toLowerCase();
  const type=input.type||nameTypes.find(([,pattern])=>pattern.test(name))?.[0]||oldType||'normal';
  const known=kind==='ability'&&Dex.abilities.get(sourceAbility(name)),copy=known?.exists&&known.gen<=3&&!known.isNonstandard&&known.id!=='noability';
  const effect=kind==='ability'?(copy?'copy':/再生|愈|复苏/u.test(name)?'regeneration':/疾行|迅捷/u.test(name)?'entry':'boost'):
    input.category||input.power?'none':/疗愈|治疗|治愈/u.test(name)?'heal':/屏障|护盾/u.test(name)?'guard':
    /连击/u.test(name)?'multi':/麻痹/u.test(name)?'par':/灼烧/u.test(name)?'brn':'none';
  const resolved=input.effect||effect;
  return {...input,type,effect:resolved,source:input.source||(copy?known.id:undefined),
    category:input.category||(['heal','guard'].includes(resolved)?'status':/斩|爪|拳|踢|撞/u.test(name)?'physical':'special'),power:input.power??55};
}
function sourceAbility(name){
  const entry=Object.entries(catalog.abilityNames).find(([,label])=>label===name.trim());
  return entry?.[0]||name.trim();
}
function slotNumber(text){
  const slot=/(?:替换|忘掉)第?([1-4一二三四])(?:个|项)?(?:招式|招|格)/u.exec(text)?.[1];
  if(slot)return Number(slot)||'一二三四'.indexOf(slot)+1;
}
function intent(world,value){
  const input=String(value||'').trim();
  if(!input||/[?？]|假如|如果|想象|不要|不再|先不/u.test(input))return null;
  const command=/^(?:(?:我(?:们)?(?:让|为|给)|让|为|给)([^。！？「『“]{1,30}?)|我(?:们)?)?(创造|自创|创出|研发|习得|学会|吸收|获得)(?:了)?(?:一个|一项|一招)?\s*(招式|技能|特性)?\s*(?:[「『“《]([^」』”》]{1,24})[」』”》]|([^\s：:，,。！？]{1,24}?))\s*(招式|技能|特性)?\s*(?:(?:[：:,，]|\s)\s*(.*))?[。！!]*$/u.exec(input);
  if(!command)return null;
  const [,identity,verb,before,quoted,bare,after,description='']=command,name=quoted||bare,label=before||after||'';
  if(!quoted&&!label&&verb!=='吸收')return null;
  if(!label&&!['创造','自创','创出','研发','吸收'].includes(verb))return null;
  const party=world.队伍||[];
  const who=identity?.trim();
  const matches=party.filter(mon=>who===mon.昵称);
  const candidates=matches.length?matches:party.filter(mon=>who===catalog.species.find(row=>row.id===mon.图鉴编号)?.name);
  const mon=!who||['首发','首发伙伴','伙伴'].includes(who)?party[0]:candidates.length===1?candidates[0]:null;
  if(!mon)return {error:party.length?'请用队伍里能唯一辨认的伙伴昵称指明谁要研习。':'先和一位伙伴结伴，再一起研习战技。'};
  const type=typeNames.find(([,label])=>description.includes(label+'系')||description.includes(label+'属性'))?.[0];
  const detail=description.replace(/^[\s：:]+|[。！!\s]+$/gu,'');
  const common={uid:mon.uid,name,...(detail?{description:detail}:{}),type};
  if(label==='特性'||verb==='吸收'){
    const status=Object.entries(workshop.MOVE_EFFECTS).find(([id,word])=>['brn','par','psn','tox','slp','frz'].includes(id)&&detail.includes(word))?.[0];
    const effect=/免疫|不会陷入/u.test(detail)&&status?'statusGuard':
      /吸收.*(?:系|属性)/u.test(detail)?'absorb':/减轻|减伤|抵御/u.test(detail)&&type?'resist':
      /强化|增强|增幅/u.test(detail)&&type?'boost':/入场|登场/u.test(detail)&&/速度/u.test(detail)?'entry':
      /每回合|每轮/u.test(detail)&&/回复|恢复/u.test(detail)?'regeneration':verb==='吸收'?'copy':null;
    return effect?{kind:'ability',input:{...common,effect,status,source:sourceAbility(name)}}:
      !detail?{kind:'ability',input:defaults(mon,'ability',common)}:
      {error:'请描述特性触发条件，例如入场提升速度、吸收水属性攻击或免疫灼伤。'};
  }
  const effect=moveHints.find(([,pattern])=>pattern.test(detail))?.[0]||moveNames.find(([,label])=>detail.includes(label))?.[0];
  const power=/威力\s*(?:为|[：:])?\s*(\d+)/u.exec(detail)?.[1];
  const hit=accuracyField.exec(detail),accuracy=hit?.[1]??hit?.[2];
  const chance=effect?/(\d+)\s*[%％]/u.exec(detail.replace(accuracyField,''))?.[1]:undefined;
  const category=/变化|辅助|状态招式/u.test(detail)?'status':/物理/u.test(detail)?'physical':/特殊/u.test(detail)?'special':
    workshop.statusOnly.has(effect)||effect&&!power&&!chance&&!workshop.damageOnly.has(effect)?'status':undefined;
  const pp=/PP\s*(?:为|[：:])?\s*(\d+)/iu.exec(detail)?.[1];
  const priority=/先制度?\s*(?:为|[：:])?\s*([+-]?\d+)/u.exec(detail)?.[1];
  return {kind:'move',input:defaults(mon,'move',{...common,category,
    power:power?Number(power):undefined,accuracy:accuracy?Number(accuracy):undefined,pp:pp?Number(pp):undefined,
    priority:priority?Number(priority):undefined,chance:chance?Number(chance):undefined,effect,
    target:/群体|命中全体|所有对手/u.test(detail)?'spread':'normal',slot:slotNumber(detail)})};
}

function proseIntent(world,value,prose){
  const request=String(value||'').trim();
  if(/[?？]|如果|假如|不要|先不/u.test(request))return null;
  const effort=/^(?:我(?:们)?(?:想|打算|试着)?(?:让|和|与|跟|为)|让)([^。！？]{1,24}?)(?:一起|继续)?(?:练习|研习|尝试|研究|开发|创造|学习|吸收)([^。！？]*)/u.exec(request);
  if(!effort||!/(?:新招|招式|技能|特性)/u.test(effort[2]))return null;
  const result=String(prose||'').split(/\r?\n/u).find(line=>line.trim().startsWith('【研习成果】'));
  if(!result)return null;
  const outcome=intent(world,result.trim().slice('【研习成果】'.length));
  if(!outcome||outcome.error)return null;
  const mon=world.队伍.find(row=>row.uid===outcome.input.uid);
  if(effort[1].trim()!==mon?.昵称&&effort[1].trim()!==catalog.species.find(row=>row.id===mon?.图鉴编号)?.name)return null;
  if((effort[2].includes('特性')?'ability':'move')!==outcome.kind)return null;
  const requestedName=/[「『“《]([^」』”》]+)[」』”》]/u.exec(effort[2])?.[1]?.trim();
  if(requestedName&&requestedName!==outcome.input.name)return null;
  const slot=slotNumber(request);
  if(outcome.kind==='move')outcome.input.slot=slot;
  return outcome;
}

module.exports={view,apply,intent,proseIntent};
