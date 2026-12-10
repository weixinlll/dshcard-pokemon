'use strict';
const mythical=require('./mythical-quests.cjs');
const {currentActionText}=require('./scene-action-text.cjs');
const definitions=[...require('./public/data/mythical-quest-stories.json'),...require('./public/data/legendary-quest-stories.json'),...require('./public/data/celebi-return-quest.json')];
const blocked=/[?？]|(?:是否|能否|可不可以|能不能|要不要|如何|怎么|怎样|为什么|吗(?:[。！!\s]|$)|如果|假如|要是|听说|据说|有人说|他说|她说|记得|回忆|刚才|刚刚|昨天|曾经|上次|那天|当时|此前|以前|之前|早已|我(?:已经|曾)(?:接|选|观察|离开|报告)|不(?:选择|选|接取|接下|接受|观察|离开|报告|汇报|靠近|接近|寻找)|别靠近|别接近|我不|我们不|不要|暂不|拒绝|取消|算了|别(?:接|选|观察|离开|报告|汇报|交付))/u;
const command={encounter:/(?:走近|靠近|接近|寻找|搜寻|寻觅|调查踪迹|准备(?:与|和|同|跟).{0,16}(?:战斗|对战|交手)|准备(?:战斗|对战).{0,12})/u,accept:/(?:接取|接下(?!去|来)|接受|承接|答应)(?:.{0,16})?(?:委托|任务|调查)|(?:接取|接下(?!去|来)|接受|承接)(?:.{0,18})/u,report:/(?:报告|汇报|交付|提交)(?:.{0,20})/u,observe:/(?:观察|看看|留意)(?:.{0,12})/u,leave:/(?:离开|退开|撤离|暂时离去)(?:.{0,12})/u};
function availableOptions(world,storyTurn,includeEncounter=false){
 const snapshot=structuredClone(world);
 if(!includeEncounter)return mythical.options(snapshot,{storyTurn});
 const fieldOptions=require('./kanto-field-services.cjs').options(snapshot,{storyTurn});
 const encounterOptions=[...fieldOptions,...require('./scenes.cjs').legendaryOptions(snapshot)];
 return mythical.options(snapshot,{storyTurn,fieldOptions,encounterOptions});
}
function interpret(input,world){
 const raw=String(input||'').trim();
 const explicitChoice=/^(?:我|我们|咱们)(?:决定|选择|选)\s*[“「『"]/u.test(raw);
 const text=currentActionText(explicitChoice?raw.replace(/[“”「」『』"]/gu,''):raw);if(!text||!world)return {matched:false,intent:null};
 const actionWords=/(?:接取|接下|接受|承接|答应|报告|汇报|交付|提交|观察|看看|留意|离开|退开|撤离|暂时离去|走近|靠近|接近|寻找|搜寻|寻觅|调查踪迹|准备)/u.test(text);
 const optionWords=definitions.some(def=>def.stages.some(stage=>stage.choices.some(choice=>[choice.label,...(choice.intentPhrases||[])].some(phrase=>typeof phrase==='string' && phrase.length>=2 && text.includes(phrase)))));
 if(!actionWords&&!optionWords)return {matched:false,intent:null};
 // Read current options from a private snapshot; this never mutates the caller.
 const available=availableOptions(world,undefined,command.encounter.test(text));
 const candidates=[];
 for(const option of available){
  if(!option.enabled)continue;
  const [namespace,type]=option.id.split(':');if(namespace!=='mythic'||!['accept','choice','observe','leave','report','encounter'].includes(type))continue;
  const def=definitions.find(row=>row.id===option.payload.questId);if(!def)continue;
  const record=world.剧情?.幻兽委托?.[def.id];
  const subject=def.title.split(/[：:]/u)[0];
  const named=[def.title,subject].filter(x=>x&&text.includes(x)).length>0;
  let match=false;
  if(type==='choice'){
   const stage=def.stages[record?.stage||0],choice=stage?.choices?.find(row=>row.id===option.payload.choiceId);
   const phrases=[choice?.label,...(choice?.intentPhrases||[])].filter(x=>typeof x==='string'&&x.length>=2);
   match=phrases.some(phrase=>text.includes(phrase));
  } else if(type==='encounter')match=named && command.encounter.test(text);
  else if(type==='accept')match=(named || text.includes(def.contact.npcName) && /委托|任务|调查/u.test(text)) && command.accept.test(text);
  else if(type==='report')match=(named || text.includes(def.contact.npcName)) && command.report.test(text);
  else match=command[type].test(text) && (named || /(?:它|眼前|这只|那只|这里|先|再)/u.test(text) || /^(?:我(?:们)?\s*)?(?:观察|离开)[。！!\s]*$/u.test(text));
  if(match)candidates.push(option);
 }
 if(!candidates.length){
  const attempted=command.encounter.test(text)&&definitions.some(def=>{const rec=world.剧情?.幻兽委托?.[def.id],name=def.title.split(/[：:]/u)[0];return rec && rec.status!=='completed' && !rec.result && (rec.stage||0)>=def.stages.length && world.地图?.节点===def.encounterNode && name && text.includes(name);});
  return {matched:Boolean(attempted),intent:null};
 }
 if(blocked.test(text)||candidates.length!==1)return {matched:true,intent:null};
 const option=candidates[0];return {matched:true,intent:{action:option.id,payload:structuredClone(option.payload),playerText:raw}};
}
module.exports={interpret,availableOptions};
