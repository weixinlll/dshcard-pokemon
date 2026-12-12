'use strict';
const {createHash}=require('node:crypto');
const {DataMove}=require('./vendor/showdown/sim/dex-moves.js');
const {Ability}=require('./vendor/showdown/sim/dex-abilities.js');
const {toID}=require('./vendor/showdown/sim/dex.js');

const TYPES={normal:'一般',fire:'火',water:'水',electric:'电',grass:'草',ice:'冰',fighting:'格斗',poison:'毒',ground:'地面',flying:'飞行',psychic:'超能力',bug:'虫',rock:'岩石',ghost:'幽灵',dragon:'龙',dark:'恶',steel:'钢'};
const MOVE_EFFECTS={
  none:'无附加效果',brn:'灼伤',par:'麻痹',psn:'中毒',tox:'剧毒',slp:'睡眠',frz:'冰冻',confusion:'混乱',
  flinch:'畏缩',drain:'吸取体力',recoil:'反伤',heal:'恢复体力',guard:'守住',pivot:'击中后换人',multi:'连续攻击',
  atkUp:'提升自身攻击',defUp:'提升自身防御',spaUp:'提升自身特攻',spdUp:'提升自身特防',speUp:'提升自身速度',
  atkDown:'降低对方攻击',defDown:'降低对方防御',spaDown:'降低对方特攻',spdDown:'降低对方特防',speDown:'降低对方速度',
  rain:'祈雨',sun:'大晴天',sand:'沙暴',hail:'冰雹',reflect:'反射壁',lightScreen:'光墙',
  seed:'寄生种子',taunt:'挑衅',encore:'再来一次',focus:'聚气',spikes:'撒菱',safeguard:'神秘守护',mist:'白雾',
  accuracyDown:'降低对方命中',evasionUp:'提升自身闪避'
};
const ABILITY_EFFECTS={boost:'强化指定属性招式',resist:'减轻指定属性伤害',absorb:'吸收指定属性并回复',entry:'入场提升速度',
  regeneration:'每回合少量恢复',statusGuard:'免疫指定异常',copy:'吸收已有特性',
  rally:'入场提升攻击',shell:'入场提升防御',surge:'入场提升特攻',ward:'入场提升特防'};
const ENTRY_STATS={entry:'spe',rally:'atk',shell:'def',surge:'spa',ward:'spd'};
// Only visual cues without a second turn, transformation or persistent sprite state.
const ANIMATIONS=['flamethrower','fireblast','hydropump','surf','thunderbolt','thunder','icebeam','blizzard',
  'razorleaf','petaldance','psychic','shadowball','dragonclaw','earthquake','rockslide','aerialace','sludgebomb',
  'metalclaw','megahorn','brickbreak','crunch','swift','hyperbeam','gigadrain','recover','calmmind','swordsdance','protect'];
const STATUS=new Set(['brn','par','psn','tox','slp','frz']);
const FIELD={rain:'raindance',sun:'sunnyday',sand:'sandstorm',hail:'hail'};
const SCREENS={reflect:'reflect',lightScreen:'lightscreen',safeguard:'safeguard',mist:'mist'};
const VOLATILES={seed:'leechseed',taunt:'taunt',encore:'encore',focus:'focusenergy'};
const STATS=/^(atk|def|spa|spd|spe|accuracy|evasion)(Up|Down)$/u;
const CUSTOM=/^kanto[ma][a-f0-9]{16}$/u;
const statusOnly=new Set(['heal','guard','spikes',...Object.keys(FIELD),...Object.keys(SCREENS),...Object.keys(VOLATILES)]);
const damageOnly=new Set(['drain','recoil','pivot','multi','flinch','none']);
const title=value=>value[0].toUpperCase()+value.slice(1);

function number(value,min,max,label){
  if(!Number.isInteger(value)||value<min||value>max)throw Error(label+'须在 '+min+' 到 '+max+' 之间。');
  return value;
}
function text(value,limit,label){
  if(typeof value!=='string'||!value.trim()||[...value.trim()].length>limit||/[<>|\u0000-\u001f\u007f]/u.test(value))
    throw Error(label+'为空、过长或含有不适合战报的字符。');
  return value.trim();
}

function definition(kind,input,dex){
  if(!['move','ability'].includes(kind)||!input||typeof input!=='object')throw Error('请选择招式或特性。');
  const base={name:text(input.name,24,'名称'),description:text(input.description||input.name,180,'说明'),effect:input.effect};
  let rule;
  if(kind==='move'){
    const {type,category,effect}=input, status=category==='status';
    if(!Object.hasOwn(TYPES,type)||!['physical','special','status'].includes(category)||!Object.hasOwn(MOVE_EFFECTS,effect))throw Error('招式属性、类别或效果无效。');
    if(status&&damageOnly.has(effect)||!status&&statusOnly.has(effect))throw Error('该效果与招式类别不兼容。');
    const self=status&&(effect==='heal'||effect==='guard'||effect==='focus'||/Up$/u.test(effect));
    rule={...base,type,category,power:status?0:number(input.power,20,120,'威力'),accuracy:number(input.accuracy??100,50,100,'命中'),
      pp:number(input.pp??10,5,20,'PP'),priority:number(input.priority??(effect==='guard'?3:0),-3,3,'先制度'),
      target:self?'self':Object.hasOwn(FIELD,effect)?'all':Object.hasOwn(SCREENS,effect)?'allySide':effect==='spikes'?'foeSide':input.target==='spread'?'allAdjacentFoes':'normal',
      chance:status?100:number(input.chance??30,5,50,'附加效果概率')};
    if(input.animation){
      if(!ANIMATIONS.includes(input.animation))throw Error('请选择列表中的演出。');
      rule.animation=input.animation;
    }
    if(input.critical&&!status)rule.critical=number(input.critical,1,3,'会心等级');
    if(input.contact===true&&!status)rule.contact=true;
  } else {
    const {type,effect}=input;
    if(!Object.hasOwn(ABILITY_EFFECTS,effect))throw Error('请选择能够在回合制中触发的特性效果。');
    rule={...base};
    if(['boost','resist','absorb'].includes(effect)){
      if(!Object.hasOwn(TYPES,type))throw Error('请选择影响的招式属性。');
      rule.type=type;
    }else if(effect==='statusGuard'){
      if(!STATUS.has(input.status))throw Error('请选择要免疫的异常。');
      rule.status=input.status;
    }else if(effect==='copy'){
      const id=toID(input.source), source=dex.abilities.getByID(id);
      if(!source.exists||source.gen>3||id==='noability'||source.isNonstandard)throw Error('找不到可吸收的第三世代特性。');
      rule.source=id;
    }
  }
  const id='kanto'+kind[0]+createHash('sha256').update(JSON.stringify(rule)).digest('hex').slice(0,16);
  return {kind,id,...rule};
}

function verified(spec,dex){
  if(!CUSTOM.test(spec?.id||''))throw Error('自创战技编号无效。');
  const clean=definition(spec.kind,spec.target==='allAdjacentFoes'?{...spec,target:'spread'}:spec,dex);
  if(clean.id!==spec.id)throw Error('自创战技资料与登记内容不符。');
  return clean;
}
function moveData(spec){
  const move=new DataMove({name:spec.name,placeholderFor:spec.id,exists:true,gen:3,type:title(spec.type),
    category:title(spec.category),basePower:spec.power,accuracy:spec.accuracy,priority:spec.priority,pp:spec.pp,
    target:spec.target,flags:spec.target==='self'?{}:{protect:1,mirror:1}});
  const effect=spec.effect, status=spec.category==='status', boost=STATS.exec(effect);
  if(spec.animation)move.frlgAnimation=spec.animation;
  if(spec.contact)move.flags.contact=1;
  if(spec.critical)move.critRatio=spec.critical;
  if(STATUS.has(effect)||effect==='confusion'||effect==='flinch'||boost){
    const result=boost ? {boosts:{[boost[1]]:boost[2]==='Up'?1:-1}} :
      STATUS.has(effect)?{status:effect}:{volatileStatus:effect};
    const action=boost?.[2]==='Up'&&!status?{self:result}:result;
    if(status)Object.assign(move,action);
    else move.secondaries=[{chance:spec.chance,...action}];
  }else if(effect==='heal')move.heal=[1,2];
  else if(effect==='drain')move.drain=[1,2];
  else if(effect==='recoil')move.recoil=[1,4];
  else if(effect==='pivot')move.selfSwitch=true;
  else if(effect==='multi')move.multihit=[2,3];
  else if(effect==='guard'){
    move.stallingMove=true;move.volatileStatus='protect';move.self={volatileStatus:'stall'};
    move.onPrepareHit=function(pokemon){ return !!this.queue.willAct()&&this.runEvent('StallMove',pokemon); };
  }else if(Object.hasOwn(FIELD,effect))move.weather=FIELD[effect];
  else if(Object.hasOwn(SCREENS,effect))move.sideCondition=SCREENS[effect];
  else if(effect==='spikes')move.sideCondition='spikes';
  else if(Object.hasOwn(VOLATILES,effect))move.volatileStatus=VOLATILES[effect];
  return move;
}
function abilityData(spec){
  const ability=new Ability({name:spec.name,exists:true,gen:3});
  ability.id=spec.id;
  const type=spec.type&&title(spec.type);
  if(spec.effect==='boost')ability.onBasePower=function(power,source,target,move){if(move.type===type)return this.chainModify(1.25);};
  else if(spec.effect==='resist')ability.onSourceModifyDamage=function(damage,target,source,move){if(move.type===type)return this.chainModify(0.75);};
  else if(spec.effect==='absorb')ability.onTryHit=function(target,source,move){
    if(target!==source&&move.type===type&&move.category!=='Status'){
      this.add('-activate',target,ability.fullname);
      this.heal(target.baseMaxhp/4,target);
      return null;
    }
  };
  else if(Object.hasOwn(ENTRY_STATS,spec.effect))ability.onStart=function(target){this.boost({[ENTRY_STATS[spec.effect]]:1},target);};
  else if(spec.effect==='regeneration'){
    ability.onResidualOrder=5;ability.onResidualSubOrder=2;
    ability.onResidual=function(target){this.heal(target.baseMaxhp/16,target);};
  }else if(spec.effect==='statusGuard')ability.onSetStatus=function(status,target){
    if(status.id===spec.status){this.add('-immune',target,'[from] '+ability.fullname);return false;}
  };
  return ability;
}
function battleDex(dex,specs) {
  if(!Array.isArray(specs)||!specs.length)return dex;
  if(specs.length>30)throw Error('本场自创战技超过上限。');
  const entries={move:new Map(),ability:new Map()};
  for(const raw of specs){
    const spec=verified(raw,dex);
    if(spec.kind==='ability'&&spec.effect==='copy')continue;
    entries[spec.kind].set(spec.id,spec.kind==='move'?moveData(spec):abilityData(spec));
  }
  if(!entries.move.size&&!entries.ability.size)return dex;
  const overlay=Object.create(dex);
  overlay.moves=Object.create(dex.moves);
  overlay.abilities=Object.create(dex.abilities);
  overlay.moves.getByID=id=>entries.move.get(id)||dex.moves.getByID(id);
  overlay.abilities.getByID=id=>entries.ability.get(id)||dex.abilities.getByID(id);
  return overlay;
}
function abilityId(spec){return spec.effect==='copy'?spec.source:spec.id;}
function basePP(slot,catalog){return slot.自创?.pp??catalog.moves[slot.id]?.pp;}
function moveRow(dex,id){
  if(!CUSTOM.test(id))return {};
  const move=dex.moves.getByID(id);
  if(!move.exists)return {};
  return {name:move.name,type:move.type,category:move.category,power:move.basePower,accuracy:move.accuracy,pp:move.pp,priority:move.priority};
}
function movePresentation(dex,id){
  const row=moveRow(dex,id);
  if(!row.name)return null;
  const move=dex.moves.getByID(id);
  return {id,...row,target:move.target,multihit:move.multihit??null,animation:move.frlgAnimation,
    flags:{...move.flags},heal:Boolean(move.heal),weather:move.weather||''};
}
module.exports={TYPES,MOVE_EFFECTS,ABILITY_EFFECTS,ANIMATIONS,statusOnly,damageOnly,definition,verified,battleDex,abilityId,basePP,moveRow,movePresentation};
