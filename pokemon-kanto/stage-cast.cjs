'use strict';
const {characters}=require('./public/data/stage-cast.json');
const trainers=characters.map(c=>({id:c.trainerId,figureId:c.id,key:c.key,name:c.name,aliases:c.aliases,role:c.role,gender:c.gender,age:c.age,
 image:'assets/trainers/'+c.expressions.neutral,expressions:Object.fromEntries(Object.entries(c.expressions).map(([k,v])=>[k,'assets/trainers/'+v])),
 ...(c.poses?.length?{poses:Object.fromEntries(c.poses.map(p=>['pose-'+p.id,Object.fromEntries(Object.entries(p.expressions).map(([k,v])=>[k,'assets/trainers/'+v]))]))}:{}),
 namedNpc:c.namedNpc===true,generic:c.generic===true,stagePixel:true,visualStyle:'pixel',width:c.nativeResolution,height:c.nativeResolution,fullBody:true}));
const profiles=characters.filter(c=>c.generic&&c.profile).map(c=>({...c.profile,name:c.name}));
const namedPortraits=characters.filter(c=>c.portraitSource||c.namedNpc).map(c=>c.name).join('、');
const challengeRoles=new Map(Object.entries({
 '香气姐姐':'beauty','赌徒':'gentleman','垂钓者':'elder_fisherman','养鸟人':'camper','骑行者':'biker',
 '泳者':'swimmer_m','精英训练家':'cool_trainer_m','遗迹调查员':'scientist','灵媒':'channeler',
 '挖洞小子':'super_nerd','宝可梦爱好者':'pokemaniac','超能力者（男）':'scientist',
 '超能力者（女）':'channeler','空手道王':'cool_trainer_m',
}));
function challengePortrait(encounter){
 const line=encounter?.openingLines?.[0];
 const id=line?.portraitId||encounter?.npc||encounter?.npcId;
 const name=encounter?.训练家;
 const speaker=trainer=>trainer.name===name||trainer.aliases?.includes(name);
 const role=encounter?.trainerRole||name;
 return trainers.find(trainer=>trainer.namedNpc&&speaker(trainer))||
  trainers.find(trainer=>id&&[trainer.id,trainer.key,trainer.figureId].includes(id))||
  trainers.find(speaker)||trainers.find(trainer=>trainer.name===role||trainer.id===challengeRoles.get(role))||
  trainers.find(trainer=>trainer.generic&&name?.startsWith(trainer.name))||null;
}
const dialogueFallback='若宿主未提供对白格式，台词按 姓名：「台词」 独立成行，不用 @姓名 [情绪] 简写；旁白与无声反应另段。';
function prompt(){
 return '\n【舞台人物配型】具名角色使用宿主提供的本人 handle。'+dialogueFallback+(namedPortraits?'已绑定的剧情人物包括'+namedPortraits+'；他们与素材职业角色是不同身份。':'')+'人物第一次来到现场时，在台词前写一个可见的入场动作；在场者可以旁听，回忆里提到的人和画外声音不入场。未绑定的具名路人按宿主未登记说话人的格式保留姓名。只以职业称呼的路人可使用对应职业 handle。职业参考：'+characters.filter(c=>c.generic).map(c=>`${c.name}（${c.aliases.filter(a=>!a.startsWith('npc_')).join('、')}）`).join('；')+'。';
}
module.exports={characters,trainers,profiles,namedPortraits,dialogueFallback,prompt,challengePortrait};
