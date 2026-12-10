'use strict';
const {randomUUID}=require('node:crypto');
const {Dex}=require('./vendor/showdown/sim/dex.js');
const dex=Dex.mod('gen3');
const SYSTEM='只处理宝可梦当前战斗，不读取剧情或聊天历史。只输出JSON。choice从options选，或从commands每个槽各选一条，用逗号空格连接，换人不重复。只用summary判断下一步。phase=plan时仅输出choice。phase=round时输出speech和emotion，有候选指令时才额外输出choice。dialogue.playerText是玩家在本回合出招前说的原话，有这句话就先自然接话。round是本回合已经发生的战况，结合它和summary中的当前血量，以dialogue角色的口吻回应一句，最多32字。先判断这一刻是吃惊、得意、担心，还是重新稳住，再从给定列表选emotion。按这个情绪说一句可以当面说出口的话，给对手或伙伴一个明确回应。战况平稳时才用平静的口吻。不编造招式、胜负或奖励。';
const voices={lance:'沉得住气，遇到漂亮一招会干脆地叫好，指令短而明确',brock:'先护住伙伴，关键处一句点明',giovanni:'声音克制，失势时句子越短',bruno:'直接叫伙伴站稳、抓时机',blaine:'像在揭谜底，给对手半拍反应',misty:'直率好胜，敏锐地谈水系节奏',erika:'温柔从容，偶尔轻轻打趣',sabrina:'冷静寡言，观察敏锐',lorelei:'成熟镇定，善于掌握节奏',agatha:'锋利老练，偶有挖苦','trainer-cynthia':'从容好奇，尊重对手','trainer-nessa':'清爽自信，重视节奏','trainer-marnie':'寡言认真，含蓄鼓励',rival:'自信好胜，略带调侃',ash:'热情直接，信任伙伴'};

function compactSummary(summary={}){
  const mon=(row,index,own)=>({slot:index+1,name:String(row.name||'').slice(0,16),hp:[row.hp,row.maxhp],
    ...(row.status?{status:row.status}:{}),types:row.types,active:row.active,
    ...(row.active&&own?{moves:(row.moves||[]).map((m,slot)=>{const move=dex.moves.get(m.id);return [slot+1,m.id,move.type,move.basePower||0,m.pp];})}:{}),
  });
  return {turn:summary.turn,forcedSwitch:summary.forcedSwitch,
    enemy:(summary.enemy||[]).map((row,index)=>mon(row,index,true)),
    player:(summary.player||[]).filter(row=>row.active).map((row,index)=>mon(row,index,false)),
    ...(summary.weather?{weather:summary.weather}:{})};
}
function roundFacts(events=[]){
  return events.filter(line=>typeof line==='string'&&/^\|(?:move|-damage|-heal|-crit|-supereffective|-resisted|-immune|-miss|-status|-curestatus|faint)\|/.test(line)).slice(-12);
}
function requestData(prepared,phase){
  const observation=prepared.observation||{options:[],summary:prepared.summary||{}};
  const options=observation.options||[];
  const commands=Array.from({length:Math.max(1,observation.summary?.activeCommands?.length||1)},(_,slot)=>
    [...new Set(options.map(choice=>choice.split(', ')[slot]).filter(Boolean))]);
  const speaker=prepared.speaker;
  const summary=compactSummary(observation.summary);
  if(prepared.dialogueOnly){summary.enemy=summary.enemy.filter(mon=>mon.active).map(({moves,...mon})=>mon);}
  return {phase,...(prepared.dialogueOnly?{}:options.length<=16?{options}:{commands}),summary,
    ...(phase==='round'?{round:roundFacts(prepared.events),
      ...(prepared.ended?{ended:true,winner:prepared.winner}:{}),
      dialogue:speaker?{speaker:speaker.name,voice:voices[speaker.key]||speaker.role,emotions:Object.keys(speaker.expressions),
        ...(prepared.playerText?{playerText:prepared.playerText}:{})}:null}: {})};
}
async function ask(T,gameId,prepared,phase){
  // A disposable member owns only this short prefix. The default task API adds
  // the character card, world book and recent chat, even with an empty tools list.
  if(typeof T.member!=='function'||typeof T.runTask!=='function')return null;
  const payload=requestData(prepared,phase),prompt='当前战况\n'+JSON.stringify(payload);
  const started=performance.now();
  const member='battle-'+randomUUID().replaceAll('-','');
  const dispose=T.member({name:member,title:'宝可梦 · 本轮判断',system:SYSTEM,tools:[]});
  const signal=AbortSignal.timeout(phase==='round'?3500:4500);
  try{
    const result=await Promise.race([
      T.runTask({gameId,member,prompt,tools:[],signal,selection:prepared.modelSelection??undefined}),
      new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('AI超时')),{once:true}))
    ]);
    const parsed=JSON.parse(String(result.text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));
    const choice=(prepared.observation?.options||[]).includes(parsed.choice)?parsed.choice:undefined;
    const text=typeof parsed.speech==='string'?parsed.speech.trim():'';
    const valid=phase==='round'&&prepared.speaker&&text&&[...text].length<=32&&
      !/[\r\n<>|\[\]{}]|@bubble|获胜|赢了|输了|击败|打败|捕获|收服|奖励|获得.*(?:元|币|道具)/u.test(text);
    const emotion=Object.hasOwn(prepared.speaker?.expressions||{},parsed.emotion)?parsed.emotion:'neutral';
    const elapsedMs=Math.round((performance.now()-started)*100)/100;
    const raw=result.usage,usage={};
    for(const [key,aliases]of Object.entries({inputTokens:['inputTokens','input_tokens','prompt_tokens'],outputTokens:['outputTokens','output_tokens','completion_tokens']})){
      const value=aliases.map(alias=>raw?.[alias]).find(value=>Number.isSafeInteger(value)&&value>=0);if(value!==undefined)usage[key]=value;
    }
    return {choice,inputChars:SYSTEM.length+prompt.length,elapsedMs,...(Object.keys(usage).length?{usage}:{}),...(valid?{speech:{text,speaker:prepared.speaker.name,emotion,
      portrait:'assets/trainers/'+prepared.speaker.expressions[emotion]}}:{})};
  }catch{return null;}
  finally{if(typeof dispose==='function')dispose();}
}
module.exports={ask,requestData,compactSummary,roundFacts,SYSTEM};
