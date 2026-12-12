'use strict';

// Extension writes serialize per game. Model replies recheck their conversation
// before recording into the latest save.
function exchangePrompt(exchange) {
  return JSON.stringify({人物:exchange.person,玩家地点:exchange.place,
    方式:exchange.call?.kind==='video'?'视频':exchange.call?'语音':'留言',
    近期对话:exchange.recent,玩家原话:exchange.text});
}

function createExtensionRuntime(T, name, queue = require('./game-queue.cjs').createGameQueue()) {
  const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  const clone = value => structuredClone(value);
  const crypto = require('node:crypto');
  const fingerprint = variables => crypto.createHash('sha256').update(JSON.stringify(variables || {})).digest('hex');
  const expected = (head, variables) => ({turn: head.turn, textVersion: head.textVersion, variablesHash: fingerprint(variables)});
  const read = async gameId => {
    const head = await T.getTurnState({gameId});
    if (!head || !Number.isSafeInteger(head.turn) || head.turn < 1) throw Error('请先进入本卡的聊天。');
    const turn = await T.getTurn({gameId, turn: head.turn});
    if (!object(turn)) throw Error('当前轮次变量暂不可读。');
    // Older hosts may return the variables directly instead of a turn envelope.
    const variables = Object.hasOwn(turn,'variables') ? turn.variables : turn;
    if (!object(variables) || turn.textVersion !== undefined && turn.textVersion !== head.textVersion) throw Error('当前轮次变量暂不可读。');
    return {head, variables};
  };
  const writable = head => head.settled === true && !head.busy && !head.generating && !head.settling;
  const handle = (route, fn, mode = 'read') => T.handle(name + '/' + route, async args => {
    const gameId = args?.gameId;
    if (typeof gameId !== 'string' || !gameId) throw Error('请先进入本卡的聊天。');
    try {
      if (mode === 'lookup') return {ok: true, data: await fn(args)};
      if (mode === 'read') {
        const snapshot = await queue.enqueue(gameId, () => read(gameId));
        return {ok: true, data: {expected:expected(snapshot.head,snapshot.variables),...(await fn({...args,...snapshot}))}};
      }
      if (!args.expected) throw Error('页面已过期，请重新读取后再操作。');
      return {ok: true, data: await queue.write(gameId, async () => {
        const snapshot = await read(gameId);
        const {head, variables} = snapshot;
        if (!writable(head)) throw Error('正文正在生成或结算，请稍后再操作。');
        if (head.turn !== args.expected.turn || head.textVersion !== args.expected.textVersion ||
            fingerprint(variables) !== args.expected.variablesHash) throw Error('存档已更新，请重新读取后再操作。');
        const result = await fn({...args,...snapshot});
        if (result?.changed) await T.setVariables({gameId, turn: head.turn, textVersion: head.textVersion,
          variables: result.variables});
        return {...(result.data || {}), expected: expected(head, result.variables || variables)};
      })};
    } catch (error) {
      return {ok: false, error: String(error?.message || error).slice(0, 260)};
    }
  });
  const register = () => {
    const lore = require('./lore.cjs');
    const creator = require('./creator.cjs');
    const adapters = require('./y328-adapters.cjs');
    handle('creator-state', ({variables,head}) => creator.view(adapters.worldOf(variables),head));
    handle('creator-preview', ({variables,head,text}) => {
      if(!writable(head))throw Error('请等当前正文结束。');
      const result=require('./opening-profile.cjs').parse(adapters.worldOf(variables),text);
      if(!result||result.error)throw Error(result?.error||'请填写开局输入。');
      return {};
    });
    handle('creator-save', ({variables,head,profile}) => {
      const next = creator.apply(clone(variables),head,profile);
      return {changed:true,variables:next,data:creator.view(next.stat_data.宝可梦,head)};
    }, 'write');
    handle('lore', async args => {
      const result=await lore.lookup(args);
      if(result.status!=='found')return result;
      const entry=result.results[0];
      if(!entry?.content||entry.kind!=='person')return result;
      const rosters=require('./lore/person-rosters.json')[entry.id];
      if(rosters)entry.rosters=rosters;
      const snapshot=await read(args.gameId).catch(()=>null);
      const world=snapshot?.variables.stat_data?.宝可梦;
      if(!world?.剧情?.对战阵容)return result;
      const online=require('./phone-battles.cjs');
      const roster=online.readTrainer(world,entry.title);
      if(roster)entry.lastTeam=online.summary(roster);
      return result;
    }, 'lookup');
    handle('mobile-state', ({variables}) => adapters.mobileView(adapters.worldOf(variables)));
    handle('mobile-action', ({variables, head, action, payload}) => {
      const next = clone(variables), data = adapters.mobileApply(adapters.worldOf(next), action, payload || {},head.turn);
      return {changed:action!=='read-log', variables:next, data};
    }, 'write');
    handle('mobile-exchange', async ({gameId,variables,head,action,payload={},expected:token}) => {
      if(!['message','call-reply'].includes(action))throw Error('未知联络方式。');
      if(!writable(head)||!token||token.turn!==head.turn||token.textVersion!==head.textVersion||token.variablesHash!==fingerprint(variables))throw Error('存档已更新，请刷新手机再发送。');
      const exchange=adapters.freeExchange(adapters.worldOf(variables),action,payload);
      const prompt=exchangePrompt(exchange);
      if(typeof T.member!=='function'||typeof T.runTask!=='function')throw Error('当前 Tavern 未启用 DSHT 后台对话。');
      const member='phone-'+crypto.randomUUID().replaceAll('-','');
      const dispose=T.member({name:member,title:'洛托通讯器',tools:[],system:'你扮演输入所指定的宝可梦世界人物，在游戏内手机留言或通话。只输出 JSON {"text":"回复"}，以此人的第一人称自然回应，最多 200 字。回应玩家刚说的事，可接续最近对话。不要替玩家回复，也不要宣布奖励、战果、规则或关系状态。'});
      let reply;
      try {
        const signal=AbortSignal.timeout(40000);
        const ask=Promise.resolve().then(()=>T.runTask({gameId,member,prompt,tools:[],signal})).catch(error=>{
          if(/no credential|no model|model selection|api key|没有可用.*模型|未配置.*模型|未选择.*模型|请选择.*模型|密钥/u.test(String(error?.message||'').toLowerCase()))throw Error('请先在 Tavern 本局设置中选用可用的文本模型。');
          throw Error('通讯暂时无法回复，请稍后重试。');
        });
        const generated=await Promise.race([ask,
          new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('对方暂时没有回应，请重试。')),{once:true}))]);
        const raw=String(generated?.text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
        let parsed;
        try{parsed=JSON.parse(raw);}catch{throw Error('收到的回复格式有误，请重试。');}
        reply=typeof parsed?.text==='string'?parsed.text.trim():'';
        if(!reply||[...reply].length>200||/[<>\u0000-\u001f]/u.test(reply))throw Error('收到的回复格式有误，请重试。');
      } finally {if(typeof dispose==='function')dispose();}
      return queue.write(gameId,async()=>{
        const current=await read(gameId);
        if(!writable(current.head)||current.head.turn!==token.turn||current.head.textVersion!==token.textVersion)throw Error('对话期间存档已变化，请刷新后再发送。');
        const next=clone(current.variables),world=adapters.worldOf(next);
        const latest=adapters.freeExchange(world,action,payload);
        if(latest.personId!==exchange.personId||latest.lastMessageId!==exchange.lastMessageId||
            latest.node!==exchange.node||exchangePrompt(latest)!==prompt)throw Error('这位联系人的对话已变化，请刷新后再发送。');
        const updated=adapters.recordFreeExchange(world,latest,reply,head.turn);
        await T.setVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables:next});
        return {...updated,expected:expected(head,next)};
      });
    });
    handle('mobile-setting', ({variables, key, value}) => {
      if(!['mobileEnabled','phoneOpenCalls'].includes(key))throw Error('未知手机设置。');
      const next = clone(variables), world=adapters.worldOf(next);
      adapters.customSetting(world,key,value);
      return {changed:true,variables:next,data:adapters.mobileView(world)};
    }, 'write');
    handle('relationship-state', ({variables}) => adapters.relationshipView(adapters.worldOf(variables)));
    handle('relationship-setting', ({variables, key, value}) => {
      if(key!=='relationshipsEnabled')throw Error('未知关系设置。');
      const next = clone(variables), world=adapters.worldOf(next);
      adapters.customSetting(world,key,value);
      return {changed:true,variables:next,data:adapters.relationshipView(world)};
    }, 'write');
    handle('custom-state', ({variables}) => {
      const world=adapters.worldOf(variables);
      return {...adapters.customView(world),library:require('./workshop-actions.cjs').library(world)};
    });
    handle('workshop-equip', ({variables,head,kind,input}) => {
      const mvu=require('./mvu.cjs');
      const next=mvu.ensureMvuDefaults(variables,{projectTasks:false}),world=adapters.worldOf(next);
      const workshop=require('./workshop-actions.cjs');
      const receipt=workshop.apply(world,kind,input,{turn:head.turn});
      mvu.validateMvu(next);
      return {changed:true,variables:next,data:{...adapters.customView(world),receipt,message:receipt&&workshop.receiptText(receipt)}};
    }, 'write');
    handle('custom-proposal', ({variables, kind, value}) => {
      const next = clone(variables), data = adapters.customApply(adapters.worldOf(next), kind, value);
      return {changed: true, variables: next, data};
    }, 'write');
    handle('custom-discard', ({variables, proposalId}) => {
      const next = clone(variables), data = adapters.discardProposal(adapters.worldOf(next),proposalId);
      return {changed:true,variables:next,data};
    }, 'write');
    handle('custom-setting', ({variables, key, value}) => {
      const next = clone(variables),world=adapters.worldOf(next),data=adapters.customSetting(world,key,value);
      if(key==='freeStudy')data.library=require('./workshop-actions.cjs').library(world);
      return {changed: true, variables: next, data};
    }, 'write');
  };
  return {register};
}

module.exports = {createExtensionRuntime};
