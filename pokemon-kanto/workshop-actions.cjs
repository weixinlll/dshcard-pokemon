'use strict';
const workshop=require('./workshop.cjs');
const {Dex,catalog,speciesById,teachableMove}=require('./engine.cjs');
const {toID}=require('./vendor/showdown/sim/dex.js');
const {isHmMove}=require('./growth-mechanics.cjs');
const abilityInfo=require('./public/data/ability-descriptions-zh.json');
const abilities=Dex.abilities.all().filter(row=>row.gen<=3&&row.num>0&&!row.isNonstandard)
  .map(({id,name})=>({id,name:catalog.abilityNames[id]||name,description:abilityInfo[id]}));
const abilityIds=new Map(abilities.map(row=>[row.name,row.id]));
abilityIds.set('蓄水','waterabsorb');
abilityIds.set('储电','voltabsorb');
const moves=Object.values(catalog.moves).filter(row=>teachableMove(row.id)).sort((a,b)=>a.number-b.number)
  .map(({id,name,type,category,power,accuracy,pp,description})=>({id,name,type:type.toLowerCase(),
    category:category.toLowerCase(),power,accuracy,pp,description}));
const moveIds=new Map(moves.map(row=>[row.name,row.id]));
const rules={types:workshop.TYPES,moveEffects:workshop.MOVE_EFFECTS,abilityEffects:workshop.ABILITY_EFFECTS,
  statusOnly:[...workshop.statusOnly],damageOnly:[...workshop.damageOnly],
  animations:workshop.ANIMATIONS.map(id=>[id,catalog.moves[id].name])};
const freeStudy=world=>world.设置?.freeStudy===true;
const lockedMessage='请先在「自创」页开启自由研习，再选用图鉴招式或跨种特性。';
const pendingId=row=>row.moveId||row.id;
const abilityName=mon=>catalog.abilityNames[toID(mon.特性)]||mon.特性;
const moveName=row=>row.自创?.name||catalog.moves[row.id]?.name||row.id;

function view(world){
  const enabled=freeStudy(world);
  return {rules,enabled,party:(world.队伍||[]).map(mon=>({
    uid:mon.uid,speciesId:mon.图鉴编号,name:mon.昵称,level:mon.等级,
    originalId:toID(mon.特性),original:abilityName(mon),
    ability:mon.自创特性?.name||abilityName(mon),customAbility:mon.自创特性||null,
    pending:(mon.自创待装||[]).map(row=>row.moveId?{...teachableMove(row.moveId),moveId:row.moveId}:row),
    moves:mon.招式.map(move=>({id:move.id,name:moveName(move),pp:move.PP,maxPp:move.PP上限,
      custom:move.自创||null,studied:move.自由研习===true,locked:isHmMove(move.id)}))
  })),blocked:world.战斗?.状态==='active'};
}

// Send the immutable library on opening or enabling the tab, never on every equip.
function library(world){
  return freeStudy(world)?{moves,abilities}:null;
}

function equipMove(mon,spec,slot,stored){
  const native=spec.moveId!==undefined;
  const move=native?teachableMove(spec.moveId):spec;
  if(!move)throw Error('请选择图鉴里的招式。');
  if(mon.招式.some(row=>row.id===move.id||moveName(row)===move.name))throw Error('这位伙伴已经掌握了「'+move.name+'」。');
  if(mon.待学招式?.includes(move.id))throw Error('这招正在等待升级学习，请先在队伍页处理。');
  const waiting=mon.自创待装||[];
  if(!stored&&waiting.some(row=>pendingId(row)===move.id||(row.name||teachableMove(row.moveId)?.name)===move.name))
    throw Error('同名招式已记录，打开自创页即可装备。');
  const entry={id:move.id,PP:move.pp,PP上限:move.pp,...(native?{自由研习:true}:{自创:spec})};
  let pending=false,replaced='';
  if(slot!=null){
    if(!Number.isInteger(slot)||slot<1||slot>mon.招式.length)throw Error('请选择要替换的招式。');
    const old=mon.招式[slot-1];
    if(isHmMove(old.id))throw Error('秘传招式需要请遗忘爷爷处理。');
    replaced=moveName(old);
    mon.招式[slot-1]=entry;
  }else if(mon.招式.length<4)mon.招式.push(entry);
  else{
    if(stored)throw Error('请选择要替换的招式。');
    if(waiting.length>=8)throw Error('待装备的招式已有 8 招，请先在自创页整理。');
    mon.自创待装=[...waiting,spec];
    pending=true;
  }
  if(stored)mon.自创待装=waiting.filter(row=>pendingId(row)!==move.id);
  return {kind:'move',name:move.name,pending,replaced};
}

function apply(world,kind,input,{turn,source='workshop'}={}){
  if(world.战斗?.状态==='active')throw Error('请在回合制战斗结束后研习战技。');
  const mon=world.队伍.find(row=>row.uid===input?.uid);
  if(!mon)throw Error('请选择当前队伍中的伙伴。');
  if(kind==='restore'){
    if(!mon.自创特性)throw Error('这位伙伴当前使用原有特性。');
    mon.自创特性=null;
    return;
  }
  const stored=kind==='equip-pending'||kind==='discard-pending';
  let spec;
  if(stored){
    const record=mon.自创待装?.find(row=>pendingId(row)===input.id);
    if(!record)throw Error('这份招式记录已经更新。');
    if(kind==='discard-pending'){
      mon.自创待装=mon.自创待装.filter(row=>pendingId(row)!==input.id);
      return;
    }
    spec=record.moveId?{moveId:record.moveId}:workshop.verified(record,Dex);
  }else if(kind==='move'&&input.moveId!==undefined){
    spec={moveId:input.moveId};
  }else{
    spec=workshop.definition(kind,input.auto===true?defaults(mon,kind,input):input,Dex);
  }
  let result;
  if(spec.kind==='ability'){
    if(spec.effect==='copy'&&!freeStudy(world)&&!speciesById.get(mon.图鉴编号).abilities.some(name=>toID(name)===spec.source))
      throw Error(lockedMessage);
    mon.自创特性=spec;
    result={kind,name:spec.name,pending:false};
  }else{
    if(spec.moveId!==undefined&&!freeStudy(world))throw Error(lockedMessage);
    result=equipMove(mon,spec,input.slot,stored);
  }
  const receipt={uid:mon.uid,partner:mon.昵称,...result,source,turn:turn??world.地图.轮次};
  world.剧情.最近研习=receipt;
  if(source==='story'){
    world.剧情.剧场={地点:world.地图.节点,轮次:world.地图.轮次,故事轮次:turn,最近动作:'workshop',角色:'',登场伙伴:mon.uid,对白:receiptText(receipt)};
  }
  return receipt;
}

function receiptText({partner,name,kind,pending,replaced}){
  if(pending)return partner+'的四个招式位都满了。「'+name+'」已记在自创页，等你决定替换哪一招。';
  if(kind==='ability')return partner+'的特性变成了「'+name+'」。';
  return partner+(replaced?'用「'+name+'」替换了「'+replaced+'」':'学会了「'+name+'」')+'。';
}

const typeNames=Object.entries(workshop.TYPES).sort((a,b)=>b[1].length-a[1].length);
const moveHints=[
  ['drain',/吸取|吸血/u],['recoil',/反伤|反冲/u],['heal',/治疗|治愈|回复|恢复(?:自身|体力|HP)/iu],
  ['guard',/守住|护盾|挡住本回合/u],['pivot',/换人|换下/u],['multi',/连击|连续攻击/u],
  ['brn',/灼烧|烧伤/u],['frz',/冻结/u]
];
const moveNames=Object.entries(workshop.MOVE_EFFECTS).filter(([id])=>id!=='none');
const entryEffects=Object.entries(workshop.ABILITY_EFFECTS)
  .filter(([,label])=>label.startsWith('入场提升')).map(([id,label])=>[id,label.slice('入场提升'.length)]);
const accuracyField=/命中(?:率)?\s*(?:为|[：:])?\s*(\d+)\s*[%％]?|(\d+)\s*[%％]\s*命中(?:率)?/u;
const nameTypes=[
  ['electric',/雷|电/u],['fire',/火|焰|炎/u],['water',/水|潮|浪|瀑/u],['ice',/冰|霜|雪/u],
  ['flying',/风|羽|翼/u],['grass',/草|藤|叶|花/u],['rock',/石|岩/u],['ground',/沙|地裂/u],
  ['ghost',/魂|幽/u],['dark',/暗|影/u],['poison',/毒/u],['steel',/钢|铁/u],['dragon',/龙/u],
  ['psychic',/念|梦|幻/u],['fighting',/拳|踢/u]
];
function defaults(mon,kind,input){
  const name=String(input.name||''),oldType=speciesById.get(mon.图鉴编号)?.types[0]?.toLowerCase();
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
  return abilityIds.get(name.trim())||name.trim();
}
function slotNumber(text){
  const slot=/(?:替换|忘掉)第?([1-4一二三四])(?:个|项)?(?:招式|招|格)/u.exec(text)?.[1];
  if(slot)return Number(slot)||'一二三四'.indexOf(slot)+1;
}
function intent(world,value){
  const input=String(value||'').trim().replace(/^请(?:帮我)?/u,'')
    .replace(/^(我)?(?:把|将)(.{1,24}?)的特性(?:换成|改成|改为|换为|变成)/u,'让$2获得特性')
    .replace(/^(?:我)?(?:给|为|让)(.{1,24}?)(?:换上|装上|装备)/u,'让$1获得')
    .replace(/^(我)?(?:教给|教)(.{1,24}?)(?:学会|学习|使用|招式)/u,'让$2学会招式');
  if(!input||/[?？]|假如|如果|想象|不要|不再|先不|不想|不学|别让|放弃|能不能|可不可以/u.test(input))return null;
  const command=/^(?:(?:我(?:们)?(?:让|为|给)|让|为|给)([^。！？「『“]{1,30}?)|我(?:们)?)?(创造|自创|创出|研发|习得|学会|学习|吸收|获得)(?:了)?(?:一个|一项|一招)?\s*(招式|技能|特性)?\s*(?:[「『“《]([^」』”》]{1,24})[」』”》]|([^\s：:，,。！？]{1,24}?))\s*(招式|技能|特性)?\s*(?:(?:[：:,，]|\s)\s*(.*))?[。！!]*$/u.exec(input);
  if(!command)return null;
  const [,identity,verb,before,quoted,bare,after,description='']=command,name=quoted||bare;
  const learn=['习得','学会','学习'].includes(verb);
  const label=before||after||(identity&&(learn||verb==='获得')&&abilityIds.has(name)?'特性':'');
  const moveId=moveIds.get(name)||name.toLowerCase().replaceAll(' ','');
  const known=learn&&label!=='特性'&&teachableMove(moveId);
  if(!known&&!quoted&&!label&&verb!=='吸收')return null;
  if(!known&&!label&&!['创造','自创','创出','研发','吸收'].includes(verb))return null;
  const party=world.队伍||[];
  const who=identity?.trim();
  const matches=party.filter(mon=>who===mon.昵称);
  const candidates=matches.length?matches:party.filter(mon=>who===speciesById.get(mon.图鉴编号)?.name);
  const mon=!who||['首发','首发伙伴','伙伴'].includes(who)?party[0]:candidates.length===1?candidates[0]:null;
  if(!mon)return {error:party.length?'请用队伍里能唯一辨认的伙伴昵称指明谁要研习。':'先和一位伙伴结伴，再一起研习战技。'};
  if(known)return {kind:'move',input:{uid:mon.uid,name:known.name,moveId:known.id,slot:slotNumber(description)}};
  if(learn&&label!=='特性')return {error:'图鉴里找不到这招。要设计新的招式，请明确说「创造招式」和招式名。'};
  const type=typeNames.find(([,label])=>description.includes(label+'系')||description.includes(label+'属性'))?.[0];
  const detail=description.replace(/^[\s：:]+|[。！!\s]+$/gu,'');
  const common={uid:mon.uid,name,...(detail?{description:detail}:{}),type};
  if(label==='特性'||verb==='吸收'){
    const source=sourceAbility(name);
    if(abilityIds.has(name)||Object.hasOwn(abilityInfo,source)){
      return {kind:'ability',input:{uid:mon.uid,name,effect:'copy',source,description:abilityInfo[source]}};
    }
    if(learn||verb==='获得'||verb==='吸收'){
      return {error:'第三世代图鉴里找不到这项特性。要设计新效果，请明确说「创造特性」和特性名。'};
    }
    const status=Object.entries(workshop.MOVE_EFFECTS).find(([id,word])=>['brn','par','psn','tox','slp','frz'].includes(id)&&detail.includes(word))?.[0];
    const effect=/免疫|不会陷入/u.test(detail)&&status?'statusGuard':
      /吸收.*(?:系|属性)/u.test(detail)?'absorb':/减轻|减伤|抵御/u.test(detail)&&type?'resist':
      /强化|增强|增幅/u.test(detail)&&type?'boost':
      /入场|登场/u.test(detail)?entryEffects.find(([,stat])=>detail.includes(stat))?.[0]:
      /每回合|每轮/u.test(detail)&&/回复|恢复/u.test(detail)?'regeneration':null;
    return effect?{kind:'ability',input:{...common,effect,status,source}}:
      !detail?{kind:'ability',input:defaults(mon,'ability',common)}:
      {error:'请描述特性触发条件，例如入场提升速度、吸收水属性攻击或免疫灼伤。'};
  }
  const animationCue=/(?:特效|演出|动画)(?:采用|使用|用|为|像|[：:])\s*[「『“《]?([^\s」』”》，,。！]+)/u.exec(detail);
  const mechanics=animationCue?detail.replace(animationCue[0],''):detail;
  if(animationCue){
    const animationName=animationCue[1];
    const animation=moveIds.get(animationName)||toID(animationName);
    if(!workshop.ANIMATIONS.includes(animation))return {error:'这段演出暂时不可用，请从自创页的特效演出列表里选择。'};
    common.animation=animation;
  }
  if(/接触对手|接触招式/u.test(detail)&&!/(?:不|非)接触/u.test(detail))common.contact=true;
  const critical=/会心(?:等级)?\s*(?:为|[：:])?\s*(\d+)/u.exec(detail)?.[1];
  if(critical)common.critical=Number(critical);
  const effect=moveHints.find(([,pattern])=>pattern.test(mechanics))?.[0]||moveNames.find(([,label])=>mechanics.includes(label))?.[0];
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
    target:/群体|命中全体|所有对手|全体对手|对手全体|波及双目标/u.test(detail)?'spread':'normal',slot:slotNumber(detail)})};
}

// Preview with exactly the same validation and replacement rules as settlement.
function preview(world,study){
  if(study.error)return '本轮无法完成研习。'+study.error;
  const mon=world.队伍.find(row=>row.uid===study.input.uid);
  const trial={...world,队伍:[structuredClone(mon)],剧情:{}};
  try{
    const receipt=apply(trial,study.kind,study.input);
    const result=receiptText(receipt);
    if(receipt.pending)return result+'只演到记下练习要领，别让伙伴在战斗中使出这招。';
    const partner=trial.队伍[0];
    const spec=receipt.kind==='move'?partner.招式.find(row=>moveName(row)===receipt.name):null;
    const effect=spec?spec.自创?rules.moveEffects[spec.自创.effect]:catalog.moves[spec.id].description:
      abilityInfo[partner.自创特性.source]||rules.abilityEffects[partner.自创特性.effect];
    return result+'实际效果为'+effect.replace(/。$/u,'')+'。写一次试招的动作、伙伴的反应和训练家的应对，留出接话的空隙。';
  }catch(error){return '本轮无法完成研习。'+error.message+' 让伙伴停在练习阶段，说明还差哪一步。';}
}

function proseIntent(world,value,prose){
  const request=String(value||'').trim();
  if(!prose||/[?？]|如果|假如|不要|先不|不想|别让|不学|放弃/u.test(request))return null;
  const effort=/^(?:我(?:们)?(?:想|打算|试着)?(?:让|和|与|跟|为)|让|和|与|跟)([^。！？]{1,24}?)(?:一起|继续)?(?:练习|研习|尝试|研究|开发|创造|学习|吸收)([^。！？]*)/u.exec(request);
  if(!effort)return null;
  const who=effort[1].trim(),detail=effort[2];
  const quoted=/[「『“《]([^」』”》]+)[」』”》]/u.exec(detail)?.[1]?.trim();
  const bare=detail.split(/[，。！,]/u,1)[0].trim().replace(/^(?:招式|技能|特性)/u,'').replace(/(?:招式|技能|特性)$/u,'').trim();
  const requestedName=quoted||(moveIds.has(bare)||abilityIds.has(bare)?bare:'');
  if(!requestedName&&!/(?:新招|招式|技能|特性)/u.test(detail))return null;
  const kind=detail.includes('特性')||abilityIds.has(requestedName)&&!moveIds.has(requestedName)?'ability':'move';
  const result=String(prose).split(/\r?\n/u).find(line=>line.trim().startsWith('【研习成果】'));
  let outcome;
  if(result)outcome=intent(world,result.trim().slice('【研习成果】'.length));
  else if(requestedName){
    // Dialogue can confirm the requested technique but cannot rename it or choose a slot.
    const names=[requestedName];
    if(kind==='ability'&&abilityIds.has(requestedName)){
      const id=abilityIds.get(requestedName);
      for(const [alias,source] of abilityIds)if(source===id&&alias!==requestedName)names.push(alias);
    }
    const success=kind==='move'?/学会了|掌握了|领悟了/u:/获得了|觉醒了|掌握了|学会了/u;
    const confirmed=String(prose).split(/[。！!\n]/u).some(line=>{
      const verb=success.exec(line);
      if(!verb||/吗|[?？]/u.test(line))return false;
      const prefix=line.slice(0,verb.index);
      const subject=prefix.lastIndexOf(who);
      if(subject<0||/没|未|不|别|如果|假如|要是|似乎|也许|希望|就能|就会|是否/u.test(prefix))return false;
      // A partner can watch another Pokémon learn the move without learning it.
      const between=prefix.slice(subject+who.length);
      if(/看着|看到|看见|听说|听到|告诉|转述|说[道着：:]|回忆/u.test(between)||
        catalog.species.some(row=>between.includes(row.name))||
        world.队伍.some(mon=>mon.昵称&&between.includes(mon.昵称)))return false;
      const learned=line.slice(verb.index+verb[0].length).replace(/^\s*(?:新?(?:招式|技能|特性))?\s*[「『“《]?/u,'');
      return names.some(name=>learned.startsWith(name)&&/^(?:$|招式|特性|技能|[\s」』”》，、,：:…])/u.test(learned.slice(name.length)));
    });
    if(confirmed){
      const verb=kind==='ability'?'获得特性':moveIds.has(requestedName)?'学会招式':'创造招式';
      outcome=intent(world,'让'+who+verb+'「'+requestedName+'」');
    }
  }
  if(!outcome||outcome.error||kind!==outcome.kind)return null;
  const mon=world.队伍.find(row=>row.uid===outcome.input.uid);
  if(who!==mon?.昵称&&who!==speciesById.get(mon?.图鉴编号)?.name)return null;
  if(requestedName&&requestedName!==outcome.input.name&&
    (kind!=='ability'||sourceAbility(requestedName)!==outcome.input.source))return null;
  if(kind==='move'){
    // A mismatched creation tag must not turn a requested dex move into a namesake.
    if(moveIds.has(requestedName))outcome.input.moveId=moveIds.get(requestedName);
    outcome.input.slot=slotNumber(request);
  }
  return outcome;
}

module.exports={view,library,apply,intent,proseIntent,preview,receiptText};
