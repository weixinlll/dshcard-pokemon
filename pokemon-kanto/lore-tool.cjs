'use strict';
const name = 'kanto_lookup_lore';
const {lookup,kinds} = require('./lore.cjs');

function attachLoreTool(ctx) {
  const T = ctx?.tavern;
  if (!T || typeof T.registerTool !== 'function') return;
  T.registerTool({
    name,
    description:'按需查关都世界书。知道标题、别名或剧情 ID 用 read；只知道关键词用 search；要看当地人物或线索用 list + location + kind。当前任务或事件的 ID 用 focusIds 带入，只读当前需要的一幕。人物条目可查训练家队伍和剧情。是否解锁、当前进度和奖励以当轮 MVU 为准。',
    modes:['story','script'],
    parameters:{type:'object',additionalProperties:false,properties:{
      action:{type:'string',enum:['read','search','list'],description:'默认 read'},
      query:{type:'string',description:'名称、完整标题、#全国图鉴编号或关键词，最多100字'},
      kind:{type:'string',enum:Object.keys(kinds),description:'限定人物、图鉴、招式、道具、地点、委托或剧情'},
      location:{type:'string',description:'地图节点 ID 或地名，用于查询该地点的剧情与委托'},
      focusIds:{type:'array',items:{type:'string'},maxItems:12,description:'权威上下文中正在进行或当前选中的委托／事件 ID'},
      page:{type:'integer',minimum:1,description:'search/list 的页码'},
    }},
    output:{schema:{type:'string'},render:(_args,value)=>[{type:'text',text:value}]},
    async execute(args,{agent,signal}={}) {
      if (!agent?.session?.id) throw Error('请从本卡的游玩会话查阅资料。');
      const result = await lookup(args || {}, signal);
      return JSON.stringify(result);
    },
  });
}
module.exports = {attachLoreTool,kinds,name};
