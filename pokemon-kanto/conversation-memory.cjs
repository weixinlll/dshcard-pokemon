'use strict';
// These are verbatim utterances, never evidence for a reward, item or event.
const characters=require('./public/data/stage-cast.json').characters;
const MAX_ACTORS=16,MAX_ROWS=4;
const clean=(value,max)=>typeof value==='string'?value.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/gu,'').trim().slice(0,max):'';
const aliases=actor=>[actor.name,actor.name.replace(/[（(]特别篇[）)]/gu,''),...(actor.aliases||[])].filter(Boolean);
function identity(name){
 const value=clean(name,80);if(!value)return null;
 const exact=characters.filter(actor=>aliases(actor).includes(value));
 return exact.length===1?{id:exact[0].key,name:exact[0].name}:null;
}
function vocative(input){
 const match=/^([^，,：:\r\n]{2,24})[，,：:]\s*(?:你|您)/u.exec(String(input||'').trim());
 return match?identity(match[1].trim()):null;
}
function addressed(input){
 const outside=String(input||'').replace(/[“「『][^”」』]*[”」』]/gu,'');
 const direct=vocative(outside);if(direct)return direct;
 if(/如果|假如|要是|有人说|他说|她说|听说|回忆|曾经|昨天/u.test(outside))return null;
 const found=/(?:我|我们|咱们)(?:先|再|轻声|认真|直接|小声|耐心)*(?:(?:问问|询问|请教|问|打听)([^，,。！？；;：:\n]{1,24})|(?:对|向|跟|和|与)([^，,。！？；;：:\n]{1,24})(?:说|问|讲|聊|交谈|谈))/u.exec(outside);
 const subject=found?.[1]||found?.[2];if(!subject)return null;
 const matches=characters.filter(actor=>aliases(actor).some(name=>name.length>=2&&subject.includes(name)));
 return matches.length===1?{id:matches[0].key,name:matches[0].name}:null;
}
function validRow(row,turn){
 return row&&Number.isSafeInteger(row.turn)&&row.turn>0&&row.turn<=turn&&typeof row.node==='string'&&row.node.length<=60&&
  typeof row.player==='string'&&row.player.length>0&&row.player.length<=240&&typeof row.reply==='string'&&row.reply.length<=320;
}
function view(world,actor,turn=Number.MAX_SAFE_INTEGER){
 const person=identity(actor);if(!person)return [];
 const state=world?.剧情?.人物对话记忆;
 const rows=Array.isArray(state)?state.find(entry=>entry?.actorId===person.id)?.rows:null;
 return (Array.isArray(rows)?rows:[]).filter(row=>validRow(row,turn)).slice(-MAX_ROWS).map(row=>({...row}));
}
function remember(world,{input,storyText,turn,focusActor}={}){
 if(!world?.剧情||!Number.isSafeInteger(turn)||turn<1||typeof input!=='string'||!input.trim()||input.length>4000)return false;
 const direct=addressed(input);
 // A focused world action is not a spoken exchange. Resolve the existing
 // scene only for an indirect continuation that can enter dialogue memory.
 if(!direct&&!/(?:问|说|聊|谈|为什么|怎么|听|回应|回答|点头|摇头|沉默|明白|同意|[？?“「『])/u.test(input))return false;
 const person=direct||identity(typeof focusActor==='function'?focusActor():focusActor);
 if(!person)return false;
 const script=String(storyText||'');
 const speech=[...script.matchAll(/^[\t ]*@bubble(?:-voice)?[\t ]*[:：][\t ]*[^|｜\r\n]+[|｜]([^|｜\r\n]+)[|｜][^|｜\r\n]*[|｜][\t ]*[\[［]([^\]］\r\n]*)[\]］]/gmu),
  ...script.matchAll(/^[\t ]*([^:：\r\n]{2,24}?)(?:低声说|说道|回答|说)?[:：][\t ]*["“「『]([^"”」』\r\n]+)["”」』][\t ]*$/gmu)]
  .sort((a,b)=>a.index-b.index)
  .filter(match=>identity(match[1].trim())?.id===person.id).map(match=>match[2].trim()).filter(Boolean);
 if(!direct&&!speech.length)return false;
 const state=Array.isArray(world.剧情.人物对话记忆)?world.剧情.人物对话记忆:[];
 const existing=state.find(entry=>entry?.actorId===person.id);
 const rows=(Array.isArray(existing?.rows)?existing.rows:[]).filter(row=>validRow(row,turn)&&row.turn!==turn).slice(-(MAX_ROWS-1));
 rows.push({turn,node:clean(world.地图?.节点,60),player:clean(input,240),reply:clean(speech.join(' '),320)});
 world.剧情.人物对话记忆=[...state.filter(entry=>entry?.actorId!==person.id&&characters.some(actor=>actor.key===entry?.actorId)&&Array.isArray(entry.rows))
  .map(entry=>({actorId:entry.actorId,rows:entry.rows.filter(row=>validRow(row,turn)).slice(-MAX_ROWS)})).filter(entry=>entry.rows.length).slice(-(MAX_ACTORS-1)),
  {actorId:person.id,rows}];
 return true;
}
function context(world,{actor,input,turn}={}){
 const person=addressed(input)||identity(actor);if(!person)return null;
 const rows=view(world,person.name,turn).filter(row=>row.turn<turn).slice(-2);
 return rows.length?{人物:person.name,对话片段:rows.map(row=>({轮次:row.turn,地点:row.node,玩家原话:row.player.slice(0,110),人物原话:row.reply.slice(0,140)})),
  边界:'这些是已说过的话，可能含提问、猜想或承诺，不证明物品、任务、关系或战果已经改变。只在相关时呼应其中一个具体细节，不复述整段。'}:null;
}
module.exports={remember,view,context,identity,vocative,MAX_ACTORS,MAX_ROWS};
