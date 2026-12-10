'use strict';

const {createHash}=require('node:crypto');
const {characters}=require('./public/data/stage-cast.json');
const {catalog}=require('./engine.cjs');
const authored=new Map(),castKeys=new Map();
const normalize=name=>String(name||'').normalize('NFKC').trim();
const generic=new Set(['旁白','系统','我','你','他','她','它','训练家','野生宝可梦','路人','店员','还不认识的训练家','公寓住客']);
for(const actor of characters){
  for(const key of [actor.key,actor.id,actor.trainerId].filter(Boolean))castKeys.set(key,actor);
  for(const label of [actor.name,...(actor.aliases||[])]){
    const key=normalize(label);
    if(actor.generic)generic.add(key);
    else if(!authored.has(key))authored.set(key,actor);
  }
}
for(const mon of catalog.species)generic.add(normalize(mon.name));
const fixedIds=new Map(Object.entries(require('./mobile-contacts.cjs').DEFAULT_CONFIG.contacts).map(([id,row])=>{
  const name=normalize(row.name);
  return [(authored.get(name)||castKeys.get(id))?.key||name,id];
}));
const locationNames=new Map(require('./public/data/map.json').map(row=>[row.id,row.name]));
const allowedName=/^[\p{L}][\p{L}\p{M}\p{N}·・ .()\-]{0,27}$/u;
const namedBubble=/^@bubble(?:-voice)?\s*[:：]\s*([^|｜]*)[|｜]([^|｜]+)[|｜][^|｜]*[|｜]\s*[\[［]([^\]］]*)[\]］]/u;
const namedQuote=/^(?:〔([^·〕]+)·[^〕]+〕|(?:\*\*)?([^:："“「『]{1,28}?)(?:低声说|轻声说|说道|回答|说)?(?:\*\*)?[:：])\s*["“「『]([^"”」』]+)/u;
const namedMeeting=/^(?:你|我)(?:在[^，。！？；：]{1,18})?(?:碰见|遇见|遇到)(?:了)?\s*[「『“]([^」』”]{1,28})[」』”]/u;
const quotedScene=/(?:电话那头|电话里|(?:手机|通讯器)(?:屏幕|上|里|中)|(?:读|翻看|重看|看)[^，。！？；：]{0,12}(?:留言|来信|纸条|短信|日记|信件)|(?:留言|纸条|信上)(?:写着|写道|说)|(?:回想|想起|忆起).{0,16}(?:说过|那句话|的声音|时的对白))/u;
const anonymous=/^(?:不知名的?|无名的?|陌生的?|兜帽|戴斗笠的)(?:训练家|少年|少女|青年|男子|女子|旅客|路人)$/u;

function remember(world,storyText,turn,{input=''}={}){
  if(/^我打开手机，继续和[^。\n]+聊刚才的话题。/u.test(input))return;
  const script=String(storyText||'').replace(/<(initvar|updatevariable|flashback)\b[^>]*>[\s\S]*?<\/\1>/giu,'');
  const seen=new Set();
  let fence='',indirect=false;
  for(const raw of script.split(/\r?\n/u)){
    const line=raw.trim();
    const marker=/^(```|~~~)/u.exec(line)?.[1];
    if(marker){if(!fence||marker===fence)fence=fence?'':marker;continue;}
    if(fence||!line||line.startsWith('>'))continue;
    const bubble=namedBubble.exec(line),quoted=bubble?null:namedQuote.exec(line);
    if(bubble||quoted){
      const speech=(bubble?.[3]||quoted?.[3]||'').trim();
      if(!indirect&&speech&&!/^\*[^*]+\*$/u.test(speech)){
        const id=bubble?.[1].trim(),name=normalize(bubble?.[2]||quoted?.[1]||quoted?.[2]);
        const key=(id||'')+'|'+name;
        if(!seen.has(key)){seen.add(key);meet(world,{id,name},turn);}
      }
    }else if(!line.startsWith('@')){
      indirect=quotedScene.test(line);
      const encounter=!indirect&&namedMeeting.exec(line);
      if(encounter)meet(world,{name:encounter[1],introducedOnly:true},turn);
    }
  }
}

function meet(world,speaker,turn){
  if(!speaker.name||speaker.offstage===true)return;
  const spoken=normalize(speaker.name),template=castKeys.get(speaker.id);
  const actor=authored.get(spoken)||(template?.generic?null:template);
  const portrait=actor||template||castKeys.get(speaker.portraitId);
  const name=actor?.name||spoken;
  if(!allowedName.test(normalize(name))||(!actor&&(generic.has(spoken)||anonymous.test(spoken))))return;
  if(spoken===normalize(world.训练家?.姓名)||[...(world.队伍||[]),...(world.遭遇?.队伍||[])].some(mon=>spoken===normalize(mon.昵称)))return;
  const node=world.地图?.节点,place=world.地图?.地点;
  const identity=actor?.key||name.toLowerCase();
  const contacts=world.剧情.手机联系人??={};
  const keyOf=value=>'met-'+createHash('sha256').update(value).digest('hex').slice(0,16);
  const primary=fixedIds.get(actor?.key||name)||keyOf(identity);
  const handle=!actor&&!template?speaker.id:undefined;
  const id=handle&&contacts[primary]?.handle&&contacts[primary].handle!==handle?keyOf(identity+'|'+handle):primary;
  const previous=contacts[id];
  if((previous?.turn??-1)>turn)return id;
  const bond=previous?.bond??Number(Boolean(previous));
  const interactedOn=previous?.interactedOn??(previous?.bond===undefined?previous?.turn:undefined);
  const interacted=!speaker.introducedOnly&&interactedOn!==turn;
  contacts[id]={name,node,place,turn,bond:Math.min(100,bond+Number(interacted)),
    ...((interacted||interactedOn!==undefined)?{interactedOn:interacted?turn:interactedOn}:{}),
    ...(portrait||previous?.actorId?{actorId:portrait?.key||previous.actorId}:{}),...(handle||previous?.handle?{handle:handle||previous.handle}:{})};
  return id;
}

function directory(world){
  return Object.fromEntries(Object.entries(world.剧情?.手机联系人||{}).filter(([id])=>id.startsWith('met-')).map(([id,row])=>{
    const place=row.place||locationNames.get(row.node);
    const portrait=castKeys.get(row.actorId)?.file;
    return [id,{...row,place,number:'关都 '+id.slice(-6).toUpperCase(),callAffection:0,...(portrait?{portrait:'assets/trainers/'+portrait}:{})}];
  }));
}
function trainerLabel(name){
  const spoken=normalize(name).replace(/^(?:火箭队(?:干部|首领)|冠军)(?=\S)/u,'');
  return authored.get(spoken)?.name||spoken;
}
function trainerContactId(world,name,contactsByName){
  const canonical=trainerLabel(name);
  const fixed=fixedIds.get(authored.get(canonical)?.key||canonical);
  if(fixed)return fixed;
  if(contactsByName)return contactsByName.get(canonical)||null;
  const matches=Object.entries(world.剧情?.手机联系人||{}).filter(([,row])=>row.name===canonical);
  return matches.length===1?matches[0][0]:null;
}
function contactNames(world){
  const index=new Map();
  for(const [id,{name}] of Object.entries(world.剧情?.手机联系人||{})){
    index.set(name,index.has(name)?null:id);
  }
  return index;
}
module.exports={remember,meet,directory,trainerLabel,trainerContactId,contactNames};
