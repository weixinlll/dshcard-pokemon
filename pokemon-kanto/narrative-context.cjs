'use strict';
const items=require('./public/data/items.json').map(item=>({...item,mention:new RegExp('(?:^|[^a-z])'+item.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:$|[^a-z])','i')}));

// Keep complete facts rather than cutting JSON halfway through a Pokémon or
// action. Optional history must not crowd the current party out of the prompt.
function serializeContext(summary, budget = 7000, input = '') {
  const text = (value, max = 160) => typeof value === 'string' ? value.slice(0, max) : value;
  const pick = (value, keys) => Object.fromEntries(keys.filter(key => value?.[key] !== undefined).map(key => [key, value[key]]));
  const action = summary.准备行动 ? pick(summary.准备行动, ['action','payload','reason']) : null;
  if(action?.action==='sequence' && Array.isArray(action.payload?.actions))
    action.payload={actions:action.payload.actions.map(step=>pick(step,['action','payload','reason']))};
  const current = {
    轮次: summary.轮次,
    准备行动: action,
    最近行动: summary.最近行动,
    行动提示: text(summary.行动提示, 240),
    训练家: pick(summary.训练家, ['姓名','名字','性别','金钱','徽章']),
    地图: pick(summary.地图, ['节点','地点','轮次']),
    队伍: (summary.队伍 || []).slice(0, 6),
    当前遭遇: summary.当前遭遇,
    战斗结算: pick(summary.战斗结算, ['状态','结果','摘要']),
    电脑数量: summary.电脑数量,
  };
  const omitted = [];
  const append = (key, value) => {
    if (value === undefined) return;
    const candidate = {...current, [key]: value};
    if (JSON.stringify(candidate).length <= budget - 180) current[key] = value;
    else omitted.push(key);
  };
  const addressed=String(input || '').slice(0,4000).toLowerCase();
  const related=items.filter(item=>addressed.includes(item.name)||item.mention.test(addressed)).slice(0,8)
    .map(item=>({id:item.id,名字:item.name,数量:summary.背包?.物品?.[item.id]||0,用途:text(item.description,140)}));
  if(related.length)append('相关道具',related);
  // This is a bounded projection, not the engine's full request/team dump.
  append('battle', summary.battle ? pick(summary.battle, ['turn','sides']) : null);
  append('幻兽委托', summary.幻兽委托);
  append('任务', [...(summary.任务 || [])].sort((a,b) => Number(/完成|失败/.test(a.状态 || '')) - Number(/完成|失败/.test(b.状态 || ''))).slice(0,12));
  append('背包', summary.背包);
  append('城市服务', summary.城市服务);
  append('战斗奖励', summary.战斗结算?.奖励);
  if (JSON.stringify(current).length > budget - 180) {
    // Modded or very old saves can have much larger stat objects. Identity,
    // shiny state, HP and moves survive for all six companions.
    current.队伍 = current.队伍.map(mon => pick(mon, ['uid','图鉴编号','昵称','等级','HP','状态','性格','特性','闪光','招式','待确认进化','连线回送','初遇片段','初遇手记','旅途记忆']));
    omitted.push('详细能力值');
  }
  if (JSON.stringify(current).length > budget - 180) {
    current.队伍=current.队伍.map(mon=>({...mon,...(mon.旅途记忆?{旅途记忆:{结伴:mon.旅途记忆.结伴,经历:(mon.旅途记忆.经历||[]).slice(-1).map(row=>({事件:row.事件,人物:row.人物}))}}:{})}));
    omitted.push('较早旅途记忆');
  }
  if (omitted.length) current.省略资料 = omitted;
  const result = JSON.stringify(current);
  // An invalid oversized action should not silently create an incomplete fact.
  if (result.length > budget) throw new Error('叙事状态超出上下文预算。');
  return result;
}

module.exports = {serializeContext};
