'use strict';
const {catalog}=require('./engine.cjs');
const ID='misty-splash-relay', QUEST='misty-water-memory';
const roster=w=>[...(w.队伍||[])].filter(m=>m&&typeof m.uid==='string'&&catalog.species.find(s=>s.id===m.图鉴编号)?.types.includes('Water'));
const partyMon=(w,uid)=>(w.队伍||[]).find(m=>m?.uid===uid);
const quest=w=>w.委托?.深度记录?.[QUEST];
const saved=w=>w.委托?.现场记录?.[ID];
const valid=(w,r)=>Boolean(r&&r.version===1&&r.questAcceptedTurn===quest(w)?.acceptedTurn&&Number.isSafeInteger(r.questAcceptedTurn)&&r.questAcceptedTurn>0&&['active','completed'].includes(r.status)&&Number.isSafeInteger(r.turn)&&Number.isSafeInteger(r.firstTurn)&&r.firstTurn>=r.questAcceptedTurn&&r.turn>=r.firstTurn&&typeof r.uid==='string'&&r.uid&&quest(w)?.mistyRelayUid===r.uid&&typeof r.name==='string'&&Number.isInteger(r.speciesId)&&catalog.species.find(s=>s.id===r.speciesId)?.types.includes('Water')&&typeof r.shiny==='boolean'&&['push','rest'].includes(r.choice)&&Number.isFinite(r.hp)&&r.hp>=0&&Number.isFinite(r.maxHp)&&r.maxHp>0&&r.hp<=r.maxHp&&(r.choice!=='push'||r.hp>0)&&(r.status==='active'?r.final===undefined:['finish','retry'].includes(r.final)&&typeof r.finalName==='string'&&Number.isInteger(r.finalSpeciesId)&&catalog.species.some(s=>s.id===r.finalSpeciesId)&&typeof r.finalShiny==='boolean'&&(r.final!=='retry'||r.choice==='push'&&r.hp*2>=r.maxHp)));
const present=w=>w?.剧情?.初始御三家已选===true&&w.战斗?.状态==='finished'&&w.地图?.节点==='cerulean'&&quest(w)?.mistyFlow===2&&quest(w)?.stage===0&&['active','ready'].includes(quest(w)?.status);
const outcome=r=>r.choice==='rest'?`${r.name}留在岸边休息。浮圈还在浅水边晃着；小霞笑了：“休息也算接力的一棒。可达鸭，你那棒是把圈顶跑了！”`:r.hp*2<r.maxHp?`${r.name}轻轻推了一下浮圈，随后回到岸边。小霞示意停一停：“这就够了，今天不比谁撑得久。”`:`${r.name}轻轻推着浮圈靠近可达鸭；可达鸭一头把圈顶歪了。小霞笑着捞回圈：“好吧，这棒算你即兴发挥。”`;
const finalText=r=>r.final==='retry'?`${r.finalName}按放宽后的目标又轻推了浮圈；圈仍没有走直线，小霞在岸边接住它。她笑着说：“可达鸭，你这回的歪倒是有用。”`:`你把浮圈收回岸边，小霞也停下了接力。她看了看${r.finalName}：“到这里就好，不用替我的直线勉强。”`;
function view(w,{storyTurn=Number.MAX_SAFE_INTEGER}={}){
 const r=saved(w),seen=valid(w,r)&&r.turn<=storyTurn,done=seen&&r.status==='completed';
 const current=seen?partyMon(w,r.uid):null,available=current&&current.当前HP>0;
 if(!present(w)||r&&!seen)return [];
 const choices=done?[]:seen&&!available?[]:seen?['finish',...(r.choice==='push'&&r.hp*2>=r.maxHp&&current.当前HP*2>=current.能力值?.hp?['retry']:[])].map(c=>({id:'quest-scene-act',label:c==='finish'?'收起浮圈，到这里为止':'放宽目标，再轻推一次',enabled:true,payload:{sceneId:ID,revision:1,choiceId:c,uid:r.uid}})):roster(w).flatMap(m=>m.当前HP>0?['push','rest'].map(c=>({id:'quest-scene-act',label:`${m.昵称}：${c==='push'?'轻推浮圈':'留在岸边休息'}`,enabled:true,payload:{sceneId:ID,revision:0,choiceId:c,uid:m.uid}})):[{id:'quest-scene-act',label:`${m.昵称}濒死：请先恢复后参加`,enabled:false,reason:'濒死的伙伴不能参加现场；请先恢复。',payload:{sceneId:ID,revision:0,choiceId:'unavailable',uid:m.uid}}]).concat((w.电脑||[]).filter(m=>catalog.species.find(s=>s.id===m.图鉴编号)?.types.includes('Water')).map(m=>({id:'quest-scene-act',label:`${m.昵称}在电脑中：请先取出加入队伍`,enabled:false,reason:'实体接力需要这位伙伴实际在队伍中。',payload:{sceneId:ID,revision:0,choiceId:'unavailable',uid:m.uid}})));
 return [{id:ID,questId:QUEST,title:'可达鸭的水花接力',kind:done?'complete':'clue',summary:'可达鸭的水花接力',speaker:'小霞',portraitId:'misty',sceneTag:'gym:cerulean',musicEvent:'gymInterior',fieldProp:{kind:'water',name:'漂浮圈',cue:done?r.final:seen?r.choice:'opening',detail:done?(r.final==='finish'?'收圈':'再推'):seen?(r.choice==='rest'?'岸边歇息':'轻推'):'准备接力',evidence:seen?[r.choice,...(done?[r.final]:[])]:[]},history:[],text:done?finalText(r):seen&&!available?(current?'原伙伴已濒死，请先恢复后再继续；现场记录仍保留。':'请将原伙伴重新带入队伍再继续；现场记录仍保留。'):seen?outcome(r):'选一位水属性伙伴，决定轻推浮圈还是留在岸边休息。电脑里的伙伴须先取出并加入队伍。',lines:[{speaker:'小霞',portraitId:'misty',outfitKey:'pose-bridge',emotion:done?(r.final==='retry'?'joy':'neutral'):seen?(available?'embarrassed':'neutral'):'determined',text:done?finalText(r):seen&&!available?(current?'先照顾好伙伴，等它恢复后再继续。':'先把这位伙伴带回队伍，我们再继续。'):seen?outcome(r)+' 小霞看着歪掉的圈：“是我太想让它走直线了。还要继续吗？”':'可达鸭刚才把浮圈顶歪了！这次让你的水边伙伴决定节奏：轻轻推一下，或在岸边休息。'}],choices,status:done?'completed':'active',revision:done?2:seen?1:0,pokemon:[{id:54,uid:'field-misty-psyduck',name:'可达鸭',owner:'小霞',shiny:false,entryFx:false},...(available?[{id:current.图鉴编号,uid:current.uid,name:current.昵称,shiny:current.闪光===true,entryFx:false}]:[])]}];
}
function apply(w,p,{storyTurn}={}){
 if(!present(w)||!Number.isSafeInteger(storyTurn)||storyTurn<quest(w).acceptedTurn)throw Error('水花接力当前不开放。');
 const old=saved(w);
 if(old){
  if(!valid(w,old)||old.turn>storyTurn||old.status!=='active'||p.revision!==1||p.uid!==old.uid||!['finish','retry'].includes(p.choiceId))throw Error('水花接力的选项已变化。');
  const mon=partyMon(w,old.uid);
  if(!mon)throw Error('请先让原伙伴回到队伍再继续现场。');
  if(!(mon.当前HP>0))throw Error('原伙伴已濒死，请先恢复后再继续。');
  if(p.choiceId==='retry'&&(old.choice!=='push'||old.hp*2<old.maxHp||!mon||mon.当前HP*2<mon.能力值.hp))throw Error('伙伴现在需要休息，请收圈。');
  const r={...old,status:'completed',final:p.choiceId,finalName:mon.昵称,finalSpeciesId:mon.图鉴编号,finalShiny:mon.闪光===true,turn:storyTurn};
  w.委托.现场记录={...(w.委托.现场记录||{}),[ID]:r};w.剧情.现场回执={sceneId:ID,turn:storyTurn,revision:2};return w;
 }
 if(p.revision!==0)throw Error('水花接力已经有新的进展。');
 const mon=roster(w).find(m=>m.uid===p.uid),choice=p.choiceId;
 if(!mon||!['push','rest'].includes(choice)||!Number.isFinite(mon.当前HP)||!Number.isFinite(mon.能力值?.hp)||mon.能力值.hp<=0||mon.当前HP<0||mon.当前HP>mon.能力值.hp||mon.当前HP<=0)throw Error('请选择当前可参加的水属性伙伴及其动作。');
 quest(w).mistyRelayUid=mon.uid;
 const r={version:1,questAcceptedTurn:quest(w).acceptedTurn,status:'active',turn:storyTurn,firstTurn:storyTurn,uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true,choice,hp:mon.当前HP,maxHp:mon.能力值.hp};
 w.委托.现场记录={...(w.委托.现场记录||{}),[ID]:r};w.剧情.现场回执={sceneId:ID,turn:storyTurn,revision:1};return w;
}
function resolve(w,{revision,response,storyTurn}={}){
 const text=typeof response==='string'?response.trim():'';
 if(!text||text.length>160||/[?？“”‘’「」『』《》"]/u.test(text)||/如果|假如|要是|万一|听说|据说|已经|刚才|曾经|昨天/u.test(text))throw Error('请直接说现在要做什么。');
 const v=view(w,{storyTurn})[0];if(!v||revision!==v.revision||v.status==='completed')throw Error('现场的选项已变化。');
 const normalized=text.normalize('NFKC').replace(/[\s，,。！!、]/gu,'');
 const ordinal=/^(?:我)?(?:选|选择)?第([一二三四五六1-6])(?:个|项|种)$/u.exec(normalized);
 if(ordinal){const n=Number(ordinal[1])||'一二三四五六'.indexOf(ordinal[1])+1;if(v.choices[n-1]?.enabled)return v.choices[n-1];}
 const clauses=text.split(/[，,；;。！!\n]+|但是|可是|不过|而是|然后|接着|但/u).map(c=>c.trim()).filter(Boolean);
 const positives=clauses.filter(c=>!/不|未|别|取消|没|禁止|算了|拒绝/u.test(c));
 const found=new Set();
 for(const part of positives){
  if(revision===1){if(/收圈|收起浮圈|收起圈|到这里为止/u.test(part))found.add('finish');if(/再试|再轻推|放宽目标/u.test(part))found.add('retry');}
  else {if(/轻推|推浮圈|推圈/u.test(part))found.add('push');if(/休息|歇会|歇一会|留在岸边/u.test(part))found.add('rest');}
 }
 if(found.size!==1)throw Error('请明确选择一个当前动作。');
 const choiceId=[...found][0],choices=v.choices.filter(c=>c.enabled&&c.payload.choiceId===choiceId);
 if(revision===1){if(choices.length===1)return choices[0];throw Error('当前不能这样继续。');}
 const positive=positives.join('');
 const matches=choices.filter(c=>{const mon=roster(w).find(m=>m.uid===c.payload.uid),species=catalog.species.find(s=>s.id===mon?.图鉴编号);return [mon?.昵称,species?.name].some(name=>name&&positive.includes(name));});
 if(matches.length!==1)throw Error('请明确说出伙伴和动作，或选择选项次序。');return matches[0];
}
function credit(w,turn=w?.地图?.轮次){return quest(w)?.mistyFlow===2&&valid(w,saved(w))&&saved(w).status==='completed'&&saved(w).turn<=turn;}
function context(w,{questId,actor,turn=Number.MAX_SAFE_INTEGER}={}){
 if(questId!==QUEST&&(!actor||actor!=='小霞'))return [];
 const r=saved(w);if(valid(w,r)&&r.turn<=turn)return [{sceneId:ID,actor:'小霞',node:'cerulean',status:r.status,partner:{uid:r.uid,name:r.name,speciesId:r.speciesId,shiny:r.shiny},evidence:[{choiceId:r.choice,turn:r.firstTurn,observed:outcome(r)},...(r.status==='completed'?[{choiceId:r.final,turn:r.turn,observed:finalText(r)}]:[])],...(r.status==='active'?{next:{question:!partyMon(w,r.uid)?'原伙伴不在队伍中；先把它带回队伍再继续。':!(partyMon(w,r.uid).当前HP>0)?'原伙伴已濒死；请先恢复后再继续。':r.choice==='push'&&r.hp*2>=r.maxHp&&partyMon(w,r.uid)?.当前HP*2>=partyMon(w,r.uid)?.能力值?.hp?'收圈结束，还是按伙伴当前体力放宽目标再试？':'伙伴已停下；现在可以收圈结束。'}}:{}),boundary:'回执是过去发生的动作，不证明伙伴现在在场；当前队伍外的伙伴不能画在岸边。不补写捕获、赠送、后续履约或奖励。'}];
 if(present(w)&&quest(w).acceptedTurn<=turn&&!r)return [{sceneId:ID,actor:'小霞',node:'cerulean',status:'available',evidence:[],next:{question:'选择实际的水属性伙伴，轻推浮圈或在岸边休息。'},boundary:'尚未发生接力；不可代替玩家选择或宣布结果。'}];return [];
}
module.exports={ID,view,apply,resolve,credit,context};
