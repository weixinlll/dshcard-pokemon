'use strict';
const species=require('./public/data/locales.json').species;
const {mentionedPartners}=require('./partner-mentions.cjs');
const name=mon=>mon.昵称||species[mon.图鉴编号]||'伙伴';

function excerpt(text,limit=320){
 const lines=String(text||'').replace(/<(think|thinking)\b[^>]*>[\s\S]*?<\/\1>/gi,'').split(/<(?:initvar|UpdateVariable|think|thinking|活动选择)(?:\s[^>]*)?>/i)[0]
  .split(/\r?\n/).map(line=>line.trim()).filter(Boolean).flatMap(line=>{
   const bubble=/^@bubble:([^|]*)\|([^|]*)\|[^\[]*\[([\s\S]*)\]$/i.exec(line);
   if(bubble)return [(bubble[2]?bubble[2]+'：':'')+bubble[3]];
   return /^[@<]|^【进入本轮战斗】/.test(line)?[]:[line];
  });
 const value=lines.join('\n');
 if(value.length<=limit)return value;
 const tail=value.slice(-limit),boundary=tail.search(/[。！？\n]/u);
 return '…'+(boundary>=0&&boundary<limit/2?tail.slice(boundary+1).trimStart():tail);
}
function pending(world,input){
 const p=world.剧情?.待执行行动;
 return p?.action==='partner-dialogue'&&p.node===world.地图?.节点&&p.playerText===String(input||'').trim()
  ?world.队伍?.find(mon=>mon.uid===p.payload.uid):null;
}
function wasDialogue(world,turn){const last=world.剧情?.最近行动;return last?.turn===turn&&last.action==='partner-dialogue';}
function remember(world,input,story,turn){
 const last=world.剧情?.最近行动, opening=require('./starter-config.cjs').encounterChoice(input);
 const mon=wasDialogue(world,turn)?world.队伍.find(m=>m.uid===last.uid):
  opening&&world.队伍.find(m=>m.uid==='starter'&&m.图鉴编号===opening.id&&m.初遇手记===opening.options.encounter);
 if(!mon)return;
 const scene=excerpt(story);
 if(!scene)return;
 const rows=mon.同行片段||[];
 mon.同行片段=[...rows.filter(x=>x.turn!==turn),{turn,place:world.地图?.地点||'',line:wasDialogue(world,turn)?String(input).trim():mon.初遇手记,scene}].slice(-5);
}
function view(world,head,prose){
 return {turn:head.turn,textVersion:head.textVersion,writable:head.turn>0&&head.settled===true&&!head.generating&&!head.busy&&!head.settling,
  battleBeat:world?.战斗?.状态==='finished'&&world.战斗.结算故事轮次===head.turn?world.战斗.摘要:'',
  battling:world?.战斗?.状态==='active',place:world?.地图?.地点||'',scene:excerpt(prose),
  party:(world?.剧情?.初始御三家已选?world.队伍:[]).map(m=>({uid:m.uid,name:name(m),id:m.图鉴编号,level:m.等级,shiny:m.闪光===true,hp:m.当前HP,maxHp:m.能力值?.hp,last:m.同行片段?.at(-1)||null}))};
}
function context(world,mon){
 return '【和'+name(mon)+'相处】\n'+JSON.stringify({对象:name(mon),物种:species[mon.图鉴编号],登记地点:world.地图?.地点,
  HP:mon.当前HP+'/'+mon.能力值?.hp,状态:mon.当前HP===0?'倒下':mon.状态||'正常',初遇:mon.初遇手记,最近相处:mon.同行片段?.slice(-3),最近战果:world.战斗?.状态==='finished'?world.战斗.摘要:undefined});
}
function recalled(world,input){
 const mons=mentionedPartners(world.队伍||[],input);
 const last=mons.length===1&&mons[0].同行片段?.at(-1);
 if(mons.length!==1)return '';
 const mon=mons[0],opening=mon.初遇手记;
 if(!opening&&!last)return '';
 return '\n【提到的伙伴】'+name(mon)+(opening&&opening!==last?.line?'的初遇手记：「'+opening+'」。':'')+
  (last?'上次相处时，玩家写下「'+last.line+'」，当时的场景是「'+last.scene+'」。':'');
}
module.exports={pending,wasDialogue,remember,view,context,recalled};
