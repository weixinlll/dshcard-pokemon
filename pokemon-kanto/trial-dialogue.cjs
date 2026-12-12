'use strict';

const trial = require('./trail-trial.cjs');
const commands = new Map([
  ['报名山路三连战','start'], ['报名租借三连战','start-rental'], ['报名单属性三连战','start-mono'],
  ['走高奖路线','press'], ['走补给路线','rest'], ['挑战山路领队','final'],
  ['报名星落山径','start-moon'], ['挑战星落山径','start-moon'], ['报名每日星图','start-daily'],
  ['挑战每日星图','start-daily'], ['确认租借队','confirm-rental'], ['登上星落山径','confirm-rental'],
  ['走月光缓坡','moon-rest'], ['走缓坡','moon-rest'], ['走陡峭星脊','moon-press'], ['走险路','moon-press'],
  ['结束本次连战','withdraw']
]);

// Only bind an explicit choice to an option currently offered by the trial.
function interpret(world, input) {
  if (world.地图?.节点 !== 'route3') return null;
  const text=input.replace(/^(?:我(?:们)?|咱们)?(?:决定|就|要|先)?/u,'').replace(/[。！!]+$/u,'');
  const record=world.剧情?.场地服务?.trailTrial;
  const exit=record&&text.startsWith('退出')&&(
    text==='退出'+trial.title(record)||
    text==='退出星落山径'&&record.variant==='rogue'||
    text==='退出每日星图'&&record.day!==undefined
  );
  if(text==='登上星落山径'&&record?.variant!=='rogue')return null;
  const step=exit?'withdraw':commands.get(text);
  const pick=/^(选择|选|拿走|拿|取走|撤回)(.{1,12})$/u.exec(text);
  if (!step && !pick) return null;
  const option=trial.options(world).find(({label,payload,candidate})=>{
    if (step) return payload.step===step;
    if (payload.step.startsWith('moon-relic-')) return pick[1]!=='撤回' && pick[2]===label;
    return candidate?.name===pick[2] && candidate.selected===(pick[1]==='撤回');
  });
  if (!option) return null;
  return option.enabled ? {action:option.id,payload:option.payload,playerText:input} :
    {action:null,reason:option.reason,playerText:input};
}

function cue(world,plan) {
  if (world.地图?.节点 !== 'route3') return '';
  const record=world.剧情?.场地服务?.trailTrial;
  const active=record?.variant==='rogue' && ['draft','match','intermission'].includes(record.phase);
  if (plan?.action!=='field-trial' && (!active || plan?.action)) return '';
  const offers=trial.options(world).filter(row=>row.enabled);
  const choice=plan?.action==='field-trial' && offers.find(row=>row.payload.step===plan.payload.step);
  if(choice) return '【山路挑战】玩家选择了'+choice.label+'。'+choice.description+' 描写这一步，下一步交给玩家。';
  if(!active)return '';
  const data=trial.view(world);
  return '【'+data.title+'】'+data.statusText+' 本轮星屑：'+(data.relics.join('、')||'暂无')+
    '。租借队：'+(data.team.map(mon=>mon.name+' '+mon.hp+'/'+mon.maxHp).join('、')||'选队中')+
    '。当前可选：'+offers.map(row=>row.label).join('、')+'。写阿岚或对手当下的反应，沿用实际战果。';
}

module.exports={interpret,cue};
