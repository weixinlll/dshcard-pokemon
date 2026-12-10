import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
export const name = 'dsh-card-pokemon-frlg-stage-1877a830a5e055366fcd1364';
export const inject = ['tavern'];
const PREFIX = `${name}/`;
let runtime;
function loadRuntime() {
  if (!runtime) runtime = require('./lazy-runtime.cjs').createRuntime(name);
  return runtime;
}
export const mediaPackFor = (...args) => loadRuntime().mediaPackFor(...args);
export const mediaCss = (...args) => loadRuntime().mediaCss(...args);
export const buildTrainerCastEntries = (...args) => loadRuntime().buildTrainerCastEntries(...args);
export const trainerCastEntriesForGame = (...args) => loadRuntime().trainerCastEntriesForGame(...args);
export const __hostInternals = Object.freeze({
  serializeSession: (...args) => loadRuntime().__hostInternals.serializeSession(...args),
  restoreSession: (...args) => loadRuntime().__hostInternals.restoreSession(...args),
  initialVariables: (...args) => loadRuntime().__hostInternals.initialVariables(...args),
  battleFingerprint: (...args) => loadRuntime().__hostInternals.battleFingerprint(...args),
  CHANNEL: 'kanto-mvu',
});
const ROUTES = ['dex','models','dialogue','mvu','state','native-state','presentation','view','stage-assets','battle','battle-entry','enter-battle','next','action','battle-dialogue','item-preview','travel','starter','heal','shop','item','box','learn','learn-battle','gadget','party','scene','plan','intent','cancel-intent','settings','quest-generate'];
const RULES = '关都宝可梦数值只以本插件MVU和战斗结算为准。正文只写剧情，不生成<活动选择>、活动选项列表或菜单；并在合适位置单独写可见入口【进入本轮战斗】；不要输出敌方队伍模板、可执行JSON或数值结算指令。不要总结战果到输入框；战斗结果已经保存在MVU。不要自行增减HP、PP、物品、经验、努力值、金钱或徽章。玩家用自然语言选择初始御三家时，后台插件按玩家原始输入更新MVU。';
const SETTLEMENT = '关都宝可梦MVU由宿主插件和本地战斗引擎权威维护。不要生成、修改或返回敌方队伍模板或JSON，也不要自行改写HP、PP、招式、道具、经验、努力值、金钱或徽章。结算说明只用于叙事，不负责宝可梦数据变化。有合法待操作遭遇或玩家明确准备的战斗时才写【进入本轮战斗】，城市闲聊不写战斗入口。玩家人物设定以stat_data.宝可梦.角色创建为准：已登记时严格保持姓名、性别、身份、年龄或阶段、来自、外貌、动机、说话风格、开局路线与伙伴昵称意向一致；御三家由既有starter流程确认，特别邂逅由权威工厂登记。先旅行路线中，队伍为空就从真新镇开始，不替玩家领取伙伴或安排战斗。未登记时不得虚构玩家姓名或身份，也不要把伙伴昵称意向当作已应用的宝可梦数值。';
const ASSET_CARD_NAMES = new Set(['宝可梦·关都','宝可梦·火红叶绿：关都旅程 · 舞台版','宝可梦·火红叶绿：关都与七岛旅程 · 舞台版']);

export function apply(ctx) {
  const T=ctx?.tavern;
  if (!T || !Number.isInteger(T.apiVersion) || T.apiVersion<3 || typeof T.handle!=='function' || typeof T.setVariables!=='function') return;
  const queue=require('./game-queue.cjs').createGameQueue();
  const extensions=require('./y328-runtime.cjs').createExtensionRuntime(T,name,queue);
  extensions.register();
  let captured;
  function initialize() {
    if(captured)return captured;
    const next={routes:new Map(),entries:new Map()};
    const single=new Set(['onTurnSettled','onTimelineChanged','onGameRemoved']);
    const declarations=new Set(['castAssetSource','mvuSettlementProvider','replaceSettlement','promptSection','turnSection','settlementSection','settlementTask','manualTask']);
    const proxy=new Proxy(T,{get(target,key){
      if(key==='handle')return (route,fn)=>next.routes.set(route,fn);
      if(single.has(key)&&typeof target[key]==='function')return fn=>next.entries.set(key,fn);
      if(declarations.has(key)&&typeof target[key]==='function')return entry=>next.entries.set(key+':'+(entry.name||''),entry);
      const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
    }});
    loadRuntime().apply({tavern:proxy},queue);captured=next;return next;
  }
  const invoke=(kind,key,prop)=>(...args)=>{
    const entry=initialize()[kind].get(key);
    const fn=prop?entry?.[prop]:entry;
    if(typeof fn!=='function')throw new Error('宝可梦插件入口不可用：'+key);
    return fn(...args);
  };
  const officialMvu=T.apiVersion>=4&&T.capabilities?.mvuSettlementProvider===1&&typeof T.mvuSettlementProvider==='function';
  for(const route of ROUTES){
    const handler=invoke('routes',PREFIX+route);
    if(route!=='native-state'){T.handle(PREFIX+route,handler);continue;}
    T.handle(PREFIX+route,args=>{
      // The first click only needs a settled, version-matched opening snapshot.
      // Older saves, in-flight turns and other panels use normal state recovery.
      if(captured||!officialMvu||!(['partner-writing','opening-stage'].includes(args?.view)||args?.view==='stage-menu-v1'&&args.turn===1)||
        typeof args.gameId!=='string'||!args.gameId||args.gameId.length>256)return handler(args);
      return queue.enqueue(args.gameId,async()=>{
        if(captured)return handler(args,{});
        const head=await T.getTurnState({gameId:args.gameId});
        if(Number.isSafeInteger(head?.turn)&&head.turn>0&&typeof head.textVersion==='string'&&head.textVersion&&
          (args.turn===undefined||args.turn===head.turn)&&head.settled&&!head.busy&&!head.generating&&!head.settling){
          const turn=await T.getTurn({gameId:args.gameId,turn:head.turn}).catch(()=>null);
          if(turn?.textVersion===head.textVersion){
            if(args.view==='partner-writing')return require('./partner-dialogue.cjs').view(turn.variables?.stat_data?.宝可梦,head,turn.rawText||turn.text);
            const opening=require('./starter-opening.cjs').projectOpening(turn.variables?.stat_data?.宝可梦,head);
            return opening||handler(args,{head,turn});
          }
        }
        return handler(args,{});
      });
    });
  }
  if(typeof T.castAssetSource==='function'&&typeof T.getCard==='function')T.castAssetSource({name:'pokemon-kanto-trainer-portraits',characters:async ({gameId}={})=>{
    if(!gameId)return [];
    let card;
    try{card=await T.getCard({gameId});}catch{return []}
    if(!ASSET_CARD_NAMES.has(card?.name))return [];
    return invoke('entries','castAssetSource:pokemon-kanto-trainer-portraits','characters')({gameId},card);
  }});
  const publicAfterSettlement=typeof T.settlementTask==='function';
  if(officialMvu)T.mvuSettlementProvider({name:'pokemon-kanto-local',settle:invoke('entries','mvuSettlementProvider:pokemon-kanto-local','settle')});
  if(publicAfterSettlement&&!officialMvu&&typeof T.replaceSettlement==='function')T.replaceSettlement({settle:invoke('entries','replaceSettlement:','settle')});
  if(typeof T.promptSection==='function')T.promptSection({name:'pokemon-kanto-rules',text:RULES});
  if(typeof T.turnSection==='function'){
    for(const id of ['pokemon-kanto-mvu-context','pokemon-kanto-story-director'])T.turnSection({name:id,text:invoke('entries','turnSection:'+id,'text')});
    if(typeof T.settlementSection==='function')T.settlementSection({name:'pokemon-kanto-character-creation',text:async({gameId,turn,signal}={})=>{
      try{
        const head=await T.getTurnState({gameId});
        if(!head||head.turn!==(turn??head.turn))return '';
        const current=await T.getTurn({gameId,turn:head.turn,signal});
        return require('./creator.cjs').profileText(current?.variables?.stat_data?.宝可梦||current?.stat_data?.宝可梦);
      }catch{return '';}
    }});
    const name='pokemon-kanto-line-expression';
    T.turnSection({name,position:'after',text:invoke('entries','turnSection:'+name,'text')});
  }
  if(typeof T.settlementSection==='function')T.settlementSection({name:'pokemon-kanto-settlement',text:SETTLEMENT});
  if(officialMvu)T.onTurnSettled(invoke('entries','onTurnSettled'));
  else if(publicAfterSettlement){
    T.settlementTask({name:'pokemon-mvu-sync',title:'宝可梦后台结算',phase:'after',run:invoke('entries','settlementTask:pokemon-mvu-sync','run')});
    if(!officialMvu&&typeof T.manualTask==='function')T.manualTask({name:'pokemon-mvu-repair',title:'同步本轮宝可梦状态',description:'用当前回合的输入和正文恢复尚未写入的宝可梦状态，不调用模型、不重复结算。',run:invoke('entries','manualTask:pokemon-mvu-repair','run')});
  }else T.onTurnSettled(invoke('entries','onTurnSettled'));
  for(const event of ['onTimelineChanged','onGameRemoved'])if(typeof T[event]==='function')T[event]((...args)=>{if(captured)return captured.entries.get(event)?.(...args)});
  if(typeof T.registerTool==='function')require('./lore-tool.cjs').attachLoreTool(ctx);
}
