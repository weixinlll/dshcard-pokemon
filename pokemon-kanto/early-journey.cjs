'use strict';

const {currentActionText}=require('./scene-action-text.cjs');

// Small, factual bridges between the first forest visit and the laboratory.
function careerCatches(world) {
  const owned = [...(world.队伍 || []), ...(world.电脑 || [])]
    .filter(mon => mon.收服来源 === 'wild' || String(mon.uid || '').startsWith('caught-')).length;
  return Math.max(owned, ...[world.统计?.捕获次数, world.剧情?.捕获次数]
    .filter(value => Number.isSafeInteger(value) && value >= 0));
}

function rescueMemory(world, uid) {
  const record = world.剧情?.关都事件?.进度?.['yellow-forest-listening'];
  return record?.完成 === true && record.flowVersion === 2 && record.memory?.partnerUid === uid
    ? record.memory : null;
}

function oakPartner(world, mon) {
  const name = (mon.闪光 ? '闪光' : '') + mon.昵称;
  const champion=world.剧情?.殿堂记录?.league?.team?.find(row=>row.uid===mon.uid);
  const introduced=world.委托?.记录?.['oak-field-notes']?.introducedPartner?.uid===mon.uid;
  return {
    text: `你把${name}叫到桌边，向博士介绍它。它凑近闻了闻点心，大木赶紧把盘子往里挪。`,
    reply: introduced&&champion?.participated
      ? `是当年那个盯着点心的小家伙呀，${mon.昵称}。这次冠军决战，我看见你登场了！`
      : rescueMemory(world, mon.uid)
      ? `原来和小黄一起帮独角虫的就是你呀，${mon.昵称}！先别急，这盘是我的点心，给你的在这边。`
      : `${mon.昵称}，很高兴见到你！等等，你盯的是点心呀？我还以为你对图鉴有兴趣呢。`,
  };
}

function oakReady(world) {
  return world.委托?.记录?.['oak-field-notes']?.status === 'completed';
}

function finishOak(world, turn, partner) {
  const old = world.委托?.深度记录?.['oak-open-field'];
  if (old && old.status !== 'completed') {
    old.status = 'completed'; old.stage = 2; old.progress = 2; old.completedTurn = turn;
    old.mergedInto = 'oak-field-notes';
    old.ending = '大木把经验分享装置交给你。森林和研究所的经历已经接上，不必再抓两只或反复休整。';
  }
  if (partner) {
    world.委托.记录['oak-field-notes'].introducedPartner = {...partner};
    require('./journey-memory.cjs').event(world,partner.uid,{id:'oak-field-notes:claimed',title:'向大木博士介绍伙伴',actor:'大木博士',quote:'给伙伴的点心在这边。经验分享装置也带上吧。',turn});
  }
}

// This parser only proposes actions from the current authored scene. The
// ordinary story runtime still validates and commits them in its write queue.
function interpret(world,input,{partnerUid}={}) {
  if(world?.战斗?.状态!=='finished'||world?.剧情?.初始御三家已选!==true)return null;
  const text=currentActionText(input);if(!text)return null;
  const result=(action,payload)=>({action,payload,playerText:text});
  const refusal=reason=>({action:null,payload:{},playerText:text,reason});
  const choosePartner=()=>{
    const catalog=require('./engine.cjs').catalog.species;
    const {mentionedPartners,appearancePreference}=require('./partner-mentions.cjs');
    const named=mentionedPartners(world.队伍||[],text),appearance=appearancePreference(text);
    const selected=named.filter(mon=>appearance===undefined||(mon.闪光===true)===appearance);
    if(selected.length>1)return {reason:'有几位同名伙伴，请说明普通、闪光或唯一昵称。'};
    if(selected.length===1)return selected[0].当前HP>0?{mon:selected[0]}:{reason:'这位伙伴需要先休息，可以先用现场工具。'};
    if(named.length&&!selected.length)return {reason:'同行伙伴中没有符合普通或闪光描述的这一只，请叫它的昵称。'};
    if(partnerUid){const mon=(world.队伍||[]).find(mon=>mon.uid===partnerUid&&mon.当前HP>0);if(mon)return {mon};}
    if(catalog.some(mon=>text.includes(mon.name)))return {reason:'这位伙伴目前没有同行，请选择队伍里的伙伴，或用小黄的工具。'};
    return {reason:'请说明让哪位同行伙伴帮忙；也可以直接用小黄的工具。'};
  };
  if(world.地图?.节点==='viridian-forest'){
    const record=world.剧情?.关都事件?.进度?.['yellow-forest-listening'];
    if(record?.完成)return null;
    const scoped=/小黄|独角虫|网绳|绳结|树根|枝条/u.test(text)||world.剧情?.对话互动?.focus?.id==='yellow-forest-listening';
    if(!scoped)return null;
    if(record?.deferredMapTurn===world.地图.轮次){
      return /继续|回来帮|开始帮/u.test(text)?result('kanto-story-event',{eventId:'yellow-forest-listening',choiceId:'resume'}):null;
    }
    if(/烧(?:掉|断|开)?(?:绳|网)|(?:火焰|喷火|点火).{0,8}(?:绳|网)/u.test(text))return refusal('绳子贴着独角虫，不能用火烧。可以照亮树根后慢慢解结，或用小黄的工具。');
    const solve=/解开|解绳|松开|松结|挑松|解结|剪开|剪断/u.test(text);
    const inspect=/查看|检查|看看|观察|绕到|绕过去|拨开|找出/u.test(text);
    if((record?.阶段||'notice')==='notice')return solve||inspect?result('kanto-story-event',{eventId:'yellow-forest-listening',choiceId:'inspect-rope'}):null;
    if(!solve&&!/安抚|照亮|陪着它/u.test(text))return null;
    const withPartner=/让.{1,20}(?:安抚|照亮|陪|帮)|伙伴.{0,12}(?:安抚|照亮|陪|帮)/u.test(text);
    if(withPartner){const selected=choosePartner();return selected.reason?refusal(selected.reason):result('kanto-story-event',{eventId:'yellow-forest-listening',choiceId:'calm-partner',partnerUid:selected.mon.uid});}
    return result('kanto-story-event',{eventId:'yellow-forest-listening',choiceId:'loosen-rope'});
  }
  if(world.地图?.节点==='pallet'&&/介绍|叫到桌边|带到博士面前|给博士看看/u.test(text)){
    const field=require('./quest-scenes.cjs').view(world).find(scene=>scene.id==='oak-first-partner');
    const candidates=field?.choices.filter(choice=>choice.payload?.choiceId==='partner')||[];
    if(candidates.length){const selected=choosePartner();if(selected.reason)return refusal(selected.reason);const option=candidates.find(c=>c.payload.uid===selected.mon.uid);if(option)return result(option.id,option.payload);}
  }
  return null;
}
module.exports = {careerCatches, rescueMemory, oakPartner, oakReady, finishOak, interpret};
