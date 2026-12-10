'use strict';

const ONLINE_BOND=6;
const unnamedTrainers=new Set(['训练家','路过的训练家','对手']);
const {meet,trainerLabel,trainerContactId,contactNames}=require('./phone-encounters.cjs');
function trainerKey(name){
  const label=trainerLabel(name).normalize('NFKC');
  return label&&!unnamedTrainers.has(label)?'trainer:'+label:null;
}

function remember(world,encounter,doubleBattle,storyTurn=world.地图?.轮次){
  if(encounter.类型==='wild'||encounter.onlineContactId)return;
  const name=encounter.训练家;
  const sourceContact=(encounter.sourceTrainerBase||encounter.剧情来源?.角色)&&meet(world,{
    name:trainerLabel(name),id:encounter.sourceTrainerBase,portraitId:encounter.npcId||encounter.npc,
  },storyTurn);
  const id=sourceContact||trainerContactId(world,name)||trainerKey(name);
  if(!id)return;
  const book=world.剧情.对战阵容??={};
  const {训练家,队伍,npc,难度应用,openingMove,openingMoves,itemInventory,itemPolicy}=encounter;
  book[id]=structuredClone({训练家,队伍,npc,难度应用,openingMove,openingMoves,itemInventory,itemPolicy,doubleBattle});
}

function read(world,id){
  const book=world.剧情?.对战阵容;
  return book&&Object.hasOwn(book,id)?book[id]:null;
}

function readTrainer(world,name){
  return read(world,trainerContactId(world,name))||read(world,trainerKey(name));
}

function readContact(world,id,contactIndex){
  if(!world.剧情?.对战阵容)return null;
  const saved=read(world,id);
  if(saved)return saved;
  const name=world.剧情?.手机联系人?.[id]?.name;
  const earlier=read(world,trainerKey(name));
  return earlier&&trainerContactId(world,name,contactIndex?.())===id?earlier:null;
}

function contactTeams(world){
  let index;
  const contactIndex=()=>index??=contactNames(world);
  return id=>readContact(world,id,contactIndex);
}

function summary(team){
  return team.队伍.map(mon=>({name:mon.昵称,level:mon.等级}));
}

function invite(world,id,turn,bond){
  if(bond<ONLINE_BOND)throw Error('积累更多好感后可以邀请对方线上对战。');
  const team=readContact(world,id);
  if(!team)throw Error('这位人物还没有在本局登场的对战阵容。');
  if(world.战斗?.状态!=='finished'||world.城市设施?.safari?.status==='active')throw Error('先完成当前遭遇或狩猎再约战。');
  const required=team.doubleBattle?2:1;
  if(!world.剧情?.初始御三家已选||(world.队伍||[]).filter(mon=>mon.当前HP>0).length<required)throw Error(team.doubleBattle?'双打需要两只可出战的伙伴。':'需要一只可出战的伙伴。');
  const {doubleBattle,...roster}=structuredClone(team);
  world.遭遇={...roster,类型:'trainer',onlineContactId:id,title:'线上对战 · '+team.训练家,
    doubleBattle,singleBattle:!doubleBattle};
  world.战斗={轮次:world.地图?.轮次??turn,状态:'pending',操作序号:0,结果:'',摘要:world.遭遇.title};
}

module.exports={ONLINE_BOND,remember,contactTeams,readTrainer,summary,invite};
