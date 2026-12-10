'use strict';

// Project-authored link between the two archipelagos. It is not the anime League.
const NODES = new Set(['orange-daigan','orange-yuzu','orange-pummelo']);
const NAMES = {'sevii-one':'一之岛','orange-daigan':'岱柑岛港口','orange-yuzu':'柚子岛海岸','orange-pummelo':'榴柑岛会场'};
const LINKS = {'sevii-one':['orange-daigan'],'orange-daigan':['sevii-one','orange-yuzu'],
  'orange-yuzu':['orange-daigan','orange-pummelo'],'orange-pummelo':['orange-yuzu']};
const MATCHES = {
  'orange-daigan':{id:'orange:harbor',trainer:'港口训练家阿潮',portraitId:'trainer-achao',outfitKey:'pose-chart',level:55,
    intro:'阿潮把一枚浮标放在场边：“逆风时别只顾着进攻。先和我的海刺龙打一场，再决定下一段航程怎么走。”',
    expertIntro:'阿潮把浮标系得紧了一格：“海刺龙进化以后，我改练了雨天换位。先读风，再看刺龙王什么时候进场。”',
    expertPlan:'刺龙王起雨，电灯怪借雨打雷，乐天河童补雨并处理水系，镰刀盔抓住换位后的空档进攻。',
    challenge:{speciesId:171,moves:['raindance','thunder','surf','thunderwave']},
    expert:[
      {speciesId:226,moves:['surf','wingattack','confuseray','protect']},
      {speciesId:272,moves:['surf','gigadrain','icebeam','raindance']},
      {speciesId:141,moves:['rockslide','brickbreak','swordsdance','surf']}
    ],
    expertLead:{speciesId:230,moves:['raindance','surf','icebeam','protect']},
    team:[{speciesId:117,moves:['surf','smokescreen','agility']},{speciesId:9,moves:['surf','protect','bite']}]},
  'orange-yuzu':{id:'orange:reef',trainer:'海岸巡护员阿澄',portraitId:'ranger-acheng',outfitKey:'pose-chart',level:57,
    intro:'阿澄指向礁石间忽明忽暗的水道：“保护岸边不靠蛮力。看清我的伙伴怎样配合，再把判断带到海上。”',
    challenge:{speciesId:195,moves:['yawn','earthquake','surf','protect']},
    expertIntro:'阿澄让太阳珊瑚贴着低礁布阵：“先照顾好身边的伙伴。沼王会盯住电招，等你换人，我们就有空把礁滩守住。”',
    expertPlan:'太阳珊瑚用反射壁保护队友，沼王接电招并用哈欠逼换，毒刺水母清理撒菱，摇篮百合守住后半场。',
    expert:[
      {speciesId:346,moves:['ingrain','ancientpower','gigadrain','toxic']},
      {speciesId:73,moves:['surf','rapidspin','toxic','protect']},
      {speciesId:365,moves:['icebeam','surf','encore','protect']}
    ],
    team:[{speciesId:222,moves:['surf','recover','reflect']},{speciesId:226,moves:['surf','wingattack','confuseray']}]},
  'orange-pummelo':{id:'orange:relay-final',trainer:'航线领队海岚',portraitId:'captain-hailan',outfitKey:'pose-logbook',level:60,
    intro:'海岚在会场边展开从一之岛寄来的航图：“今天这场航线联络赛，要检验我们能不能把两边的旅程真正接起来。”',
    challenge:{speciesId:205,moves:['spikes','rapidspin','explosion','protect']},
    expertIntro:'海岚收起航图：“佛烈托斯会在换位路上做记号。你要是一直换人，大钢蛇就跟上。准备好了，我们就开场。”',
    expertPlan:'佛烈托斯布置撒菱，大钢蛇用吼叫叠加换入伤害，电龙用电磁波和双墙给快龙创造收尾机会。',
    expert:[
      {speciesId:181,moves:['thunderbolt','thunderwave','lightscreen','reflect']},
      {speciesId:208,moves:['earthquake','roar','irontail','protect']}
    ],
    team:[{speciesId:131,moves:['surf','icebeam','confuseray']},{speciesId:94,moves:['shadowball','hypnosis','dreameater']},
      {speciesId:149,moves:['dragonclaw','wingattack','thunderwave']}]}
};
const NESSA_PLAN='nessa-orange-two-in-the-tide', NESSA_MATCH='orange:nessa-pairs';
const NESSA_TEAM=[
  {speciesId:350,moves:['surf','icebeam','recover','protect'],heldItem:'mysticwater'},
  {speciesId:171,moves:['surf','thunder','raindance','protect'],heldItem:'magnet'},
  {speciesId:121,moves:['surf','psychic','swift','protect'],heldItem:'twistedspoon'},
  {speciesId:367,moves:['surf','crunch','icywind','protect'],heldItem:'mysticwater'}
];
const difficultyTiers=[['normal','标准'],['hard','挑战'],['expert','战术大师']];
function matchTeam(match,difficulty){
  const expert=['expert','hell'].includes(difficulty);
  const challenge=expert||['hard','ai'].includes(difficulty);
  const [lead,...support]=match.team;
  return [expert&&match.expertLead||lead,...support,...(challenge?[match.challenge]:[]),...(expert?match.expert:[])]
    .map(mon=>({...mon,level:match.level}));
}
function nessaTeam(tempo){
  return (tempo?[...NESSA_TEAM.slice(2),...NESSA_TEAM.slice(0,2)]:NESSA_TEAM).map(mon=>({...mon,level:60}));
}
function battleProfiles(){
  return [
    ...Object.entries(MATCHES).map(([node,match])=>({portraitId:match.portraitId,title:NAMES[node]+'联络赛',
      teams:difficultyTiers.map(([difficulty,label])=>({label,team:matchTeam(match,difficulty),
        ...(difficulty==='expert'?{plan:match.expertPlan}:{})}))})),
    {portraitId:'nessa',title:'柚子岛·潮汐双打',teams:[{label:'守住与求雨',team:nessaTeam(false)},{label:'高速星星',team:nessaTeam(true)}]},
  ];
}
function routeAccess(world, to, from=world.地图?.节点) {
  if (!NODES.has(from) && !NODES.has(to)) return null;
  return {allowed:false,method:'ferry',reason:'岛间航段请从剧场的联络船选项乘船；航段会随联络赛战果开放。'};
}
function offers(world,api) {
  const at=world.地图?.节点;
  if (!LINKS[at]) return [];
  const {claimed={},cleared={}}=world.剧情.场地服务, out=[];
  const busy=world.战斗?.状态!=='finished';
  const add=(id,label,payload,run,reason='')=>out.push({id,label,payload:{from:at,...payload},run,
    enabled:!busy&&!reason,...(busy||reason?{reason:busy?'请先结束当前遭遇。':reason}:{})});
  if(at==='sevii-one'&&!claimed['orange-briefing']) add('field-orange-event','向阿锦询问橘子群岛联络航线',{event:'briefing'},()=>{
    claimed['orange-briefing']=true;
    return '阿锦把接通后的通讯记录递给你：“岱柑岛回信了。你可以带伙伴过去，帮两边的训练家试走这条航线。每座岛都有一场联络赛；想停下来就乘返航船，不必一口气打完。”';
  },claimed['sevii-network']?'':'先将红宝石和蓝宝石交给阿锦，让七岛网络连通。');
  for(const to of LINKS[at]) {
    const reason=at==='sevii-one'&&!claimed['orange-briefing']?'先向阿锦了解航线。':
      at==='orange-daigan'&&to==='orange-yuzu'&&!cleared['orange:harbor']?'先完成岱柑岛的港口联络赛。':
      at==='orange-yuzu'&&to==='orange-pummelo'&&!cleared['orange:reef']?'先完成柚子岛的海岸联络赛。':'';
    add('field-orange-sail','乘联络船前往'+NAMES[to],{destination:to},()=>{
      api.moveTo(world,to);
      return `联络船从${NAMES[at]}驶向${NAMES[to]}。`+(to==='orange-daigan'?'阿潮在码头核对浮标，向你招了招手。':to==='orange-yuzu'?'巡护员阿澄正在礁岸观察潮水。':to==='orange-pummelo'?'海岚留好了场地，等你准备好再开始最后的联络赛。':'阿锦接过航图。你可以补给，也可以继续七之岛原来的旅程。');
    },reason);
  }
  const match=MATCHES[at];
  if(match&&!cleared[match.id]) add('field-orange-battle','参加'+NAMES[at]+'联络赛',{encounterId:match.id},()=>{
    const difficulty=world.设置.对手难度;
    const intro=match.expertIntro&&['expert','hell'].includes(difficulty)?match.expertIntro:match.intro;
    api.startBattle(world,{trainer:match.trainer,title:NAMES[at]+'联络赛',theme:'trainer',fieldEvent:match.id,
      team:matchTeam(match,difficulty),singleBattle:true});
    world.遭遇.openingLines=[{speaker:match.trainer,portraitId:match.portraitId,emotion:'determined',outfitKey:match.outfitKey,text:intro.split('“')[1].slice(0,-1)}];
    return intro;
  },world.队伍.some(mon=>mon.当前HP>0&&!mon.蛋)?'':'请先恢复至少一位伙伴的体力。');
  const plan=world.剧情.关都事件?.进度?.[NESSA_PLAN];
  if(at==='orange-yuzu'&&claimed['orange-relay-award']&&plan?.完成===true&&
    plan.阶段==='choose-the-pair'&&['steady','tempo'].includes(plan.结果)&&!cleared[NESSA_MATCH]) {
    const tempo=plan.结果==='tempo';
    add('field-orange-battle','与露璃娜进行潮汐双打（'+(tempo?'高速星星开场':'守住与求雨开场')+'）',
      {encounterId:NESSA_MATCH,opening:plan.结果},()=>{
        api.startBattle(world,{trainer:'露璃娜',title:'柚子岛·潮汐双打',theme:'water',fieldEvent:NESSA_MATCH,doubleBattle:true,
          team:nessaTeam(tempo)});
        world.遭遇.openingMoves=tempo?['swift','icywind']:['protect','raindance'];
        return tempo?'露璃娜让宝石海星与猎斑鱼并肩站好：“照刚才约定的，先用高速星星和冰冻之风压住两边。后面就看你怎么接了。”':
          '露璃娜把美纳斯留在电灯怪身边：“照刚才约定的，美纳斯先守住，电灯怪求雨。你也看看自己的两位伙伴，别只盯着一边。”';
      },world.队伍.filter(mon=>mon.当前HP>0&&!mon.蛋).length>=2?'':'双打需要至少两位能出战的伙伴；可以先在岛上恢复。');
  }
  if(at==='orange-pummelo'&&cleared['orange:relay-final']&&!claimed['orange-relay-award']) add('field-orange-event','与海岚交换两群岛的航行记录',{event:'award'},()=>{
    require('./journey-rewards.cjs').grant(world,'orange-relay:first',{goldbottlecap:1}); claimed['orange-relay-award']=true;
    return '海岚把双方写过批注的航图留给你看，交来一枚金色王冠：“航线不是赢一次就结束了。想念那边的人，就带着伙伴坐船回来。”联络赛已经完成；七之岛与橘子群岛之间的船仍可往返。';
  });
  return out;
}
function options(world,api){return offers(world,api).map(({run,...row})=>row);}
function apply(world,action,payload,api) {
  if(!action.startsWith('field-orange-'))return false;
  const option=offers(world,api).find(row=>row.id===action&&Object.entries(row.payload).every(([key,value])=>payload[key]===value));
  if(!option)throw Error('当前地点没有这项航线行动，请查看最新选项。');
  if(!option.enabled)throw Error(option.reason);
  const text=option.run();
  const stageLines=option.payload.event==='award'?[{
    speaker:'航线领队·海岚',portraitId:'captain-hailan',emotion:'determined',outfitKey:'pose-logbook',
    text:'你看，两边都在这张航图上写了批注。下次来时，码头还会有人等船。'
  },{
    speaker:'航线领队·海岚',portraitId:'captain-hailan',emotion:'joy',
    text:'这枚金色王冠带好，训练前先看看它会改变哪些能力。想念那边的人，就带着伙伴坐船回来。'
  }]:null;
  api.describe(world,text,{action,...option.payload,text,...(stageLines?{stageLines}:{})});
  world.剧情.剧场.最近动作=action;
  return true;
}
module.exports={options,apply,routeAccess,battleProfiles};
