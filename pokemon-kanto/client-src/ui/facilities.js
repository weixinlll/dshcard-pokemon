  const MARKER=/【(?:查看训练家状态|打开背包|打开商店|查看任务|进入本轮战斗)】/g;
  function markerMode(marker){return ({'【查看训练家状态】':'party','【打开背包】':'bag','【打开商店】':'shop','【查看任务】':'quests'})[marker]||'battle';}
  function actionOptions(data){
    const all=[...(data?.facilities?.options||[]),...(data?.fieldServices?.options||[]),...(data?.theater?.options||[])];
    const seen=new Set();return all.filter(option=>/^facility-|^field-/.test(option?.id||'')).filter(option=>{
      const key=option.id+':'+JSON.stringify(option.payload||{});if(seen.has(key))return false;seen.add(key);return true;
    });
  }
  function findFacilityPrimary(facility, data){
    let target=String(facility?.primaryAction||'');
    if(facility?.id==='fighting-dojo')target='field-challenge-dojo';
    const available=[...(data?.theater?.options||[]),...(data?.fieldServices?.options||[]),...(data?.facilities?.options||[])];
    if(target.startsWith('challenge-gym:')){
      const gym=Number(target.split(':')[1]);return available.find(option=>option.id==='challenge-gym'&&Number(option.payload?.gym)===gym)||null;
    }
    return available.find(option=>option.id===target||option.payload?.eventId===target||option.payload?.deepQuestId===target)||null;
  }
  function facilityService(data, facilityOption){
    const facility=(data?.facilities?.facilities||[]).find(item=>item.id===facilityOption?.payload?.facilityId);
    if(!facility)return null;
    const safari=data?.facilities?.safari;
    if(facility.kind==='safari'&&safari?.status==='finished'&&data?.world?.地图?.节点==='fuchsia'){
      return {facilityId:facility.id,kind:'complete',title:'浅红市',speaker:'',sceneryId:data?.presentation?.scene?.sceneryId||'village-alt',
        backgroundId:data?.presentation?.scene?.backgroundId,choices:[]};
    }
    const id=facility.id;
    if(id==='department-store'||id==='game-corner'){
      const {departmentStore,gameCorner,options}=data.facilities;
      const shop=id==='department-store',balance=data.world.训练家.金钱;
      const counter=shop?{...departmentStore,balance}:
        {coins:gameCorner.coins,coinCase:gameCorner.coinCase,balance};
      const choices=options.filter(({id})=>shop?id.startsWith('facility-department-')||id==='facility-rooftop-trade':
        ['facility-coin-case','facility-buy-coins','facility-claim-prize','facility-claim-pokemon'].includes(id));
      const floor=shop?departmentStore.floors.find(row=>row.id===departmentStore.floor):null;
      return {facilityId:id,title:floor?facility.name+' · '+floor.name:facility.name,sceneTag:facility.sceneTag,musicEvent:shop?'mart':'gameCorner',counter,
        choices,text:shop?floor?.description:
          (gameCorner.coinCase?'可以买代币，也可以兑换奖品。':'先领取代币盒，就可以在柜台买代币。')};
    }
    const local=actionOptions(data),primary=findFacilityPrimary(facility,data),serviceChoices=[];
    const add=option=>{if(option&&!serviceChoices.some(item=>item.id===option.id&&JSON.stringify(item.payload||{})===JSON.stringify(option.payload||{})))serviceChoices.push({...option,immediate:!['kanto-story-event','campaign-choice','deep-quest-accept'].includes(option.id)});};
    add(primary);
    if(facility.kind==='safari')local.filter(option=>option.id.startsWith('facility-safari-')).forEach(add);
    if(facility.kind==='dojo')local.filter(option=>option.id==='field-challenge-dojo'||option.id==='challenge-gym').forEach(add);
    local.filter(option=>option.id.startsWith('field-')||option.id.startsWith('facility-claim-')&&option.id===facility.primaryAction).forEach(add);
    const parts=[facility.description,data?.facilities?.context].filter(Boolean);
    if(facility.kind==='safari'&&safari)parts.push(safari.status==='active'?`狩猎进行中：${safari.balls} 个狩猎球，剩余 ${safari.steps} 步。${safari.encounter?`当前目标 Lv.${safari.encounter.level}（图鉴 ${safari.encounter.speciesId}）。`:'当前没有野生遭遇。'}`:`狩猎状态：${safari.status==='finished'?'本次已结束':'尚未入园'}。`);
    const target=facility.kind==='safari'?safari?.encounter:null;
    const safariStatus=facility.kind==='safari'&&safari?.status==='active'?{
      area:{center:'中央区',east:'东区',north:'北区',west:'西区'}[safari.area]||'中央区',steps:safari.steps,balls:safari.balls,
    }:null;
    const choices=safariStatus?serviceChoices.map(option=>['facility-safari-step','facility-safari-throw'].includes(option.id)?
      {...option,label:option.label.replace(/（剩余\d+[步球]）$/u,'')}:option):serviceChoices;
    return {facilityId:id,title:facility.name,speaker:facility.name,sceneTag:facility.sceneTag||(facility.kind==='harbor'?'harbor-overlook':undefined),musicEvent:facility.kind==='safari'?'safariZone':undefined,text:'请选择一项服务。',summary:parts.join('\n'),choices,
      safariStatus,
      ...(target?{pokemon:[{id:target.speciesId,uid:target.uid,name:target.name,shiny:target.shiny===true,side:'opponent'}]}:{})};
  }
  function tradeEvolutionService(data){
    const service=data?.tradeEvolution;if(!service?.available)return null;
    const latest=service.candidates.find(row=>row.uid===service.latestUid)||service.candidates.filter(row=>row.receipt).sort((a,b)=>b.receipt.turn-a.receipt.turn).at(0),status=latest?.receipt?.status;
    const receiptText=status==='returned'?'回送完成了，回来的仍是'+latest.name+'。它的样子还没有改变；等你确认，我们再见证下一步。':status==='cancelled'?'这次先保留原来的样子，携带物也留着。等你和'+latest.name+'准备好了，再来找我。':status==='completed'?'连线与进化记录都核对好了。'+latest.name+'还是和你一起走到这里的那位伙伴。':'';
    return {facilityId:'bill-link-return',key:'bill-link:'+service.revision+':'+service.candidates.map(row=>row.uid+':'+row.receipt?.status).join('|'),title:service.title,summary:service.summary,speaker:service.speaker,portraitId:service.portraitId,
      sceneryId:data.presentation?.scene?.sceneryId,backgroundId:data.presentation?.scene?.backgroundId,
      pokemon:latest?[{id:latest.speciesId,uid:latest.uid,name:latest.name,shiny:latest.shiny===true,entryFx:false}]:[],
      text:receiptText||service.text,lines:receiptText?[{speaker:service.speaker,portraitId:service.portraitId,emotion:status==='completed'?'开心':'关心',text:receiptText}]:[{speaker:service.speaker,portraitId:service.portraitId,emotion:'关心',text:'把想连线的伙伴交给我之前，先看看它的回应。两端都会留下同一个体的记录，回来的仍是它。'},
        {speaker:service.speaker,portraitId:service.portraitId,emotion:'认真',text:service.rules}],
      choices:service.candidates.filter(candidate=>candidate.branches.length).map(candidate=>({...candidate.action,immediate:true,
        label:candidate.action.label+(candidate.target?' → '+candidate.target.name:''),
        description:candidate.branches.map(branch=>branch.name+(branch.itemName?' · 需要携带'+branch.itemName:' · 无需携带物')).join('；')})).concat([
          {id:'story-converse',label:'和正辉聊聊这次回送',payload:{serviceId:'bill-link-return'}}])};
  }
  function eeveeGiftService(data,action,payload={}){
    const world=data?.world,text=world?.剧情?.剧场?.对白;
    if(!['facility-eevee-visit','facility-eevee-claim'].includes(action)||typeof text!=='string')return null;
    const mon=action==='facility-eevee-claim'?[...(world.队伍||[]),...(world.电脑||[])].find(row=>row.uid===`celadon-eevee-${payload.revision}`):null;
    const spoken=text.replace(/^公寓住客[:：]\s*/u,'');
    return {facilityId:'celadon-eevee',key:action+':'+data.facilities?.revision,title:'玉虹公寓屋顶',summary:'伊布的托付',kind:mon?'complete':'promise',
      speaker:'公寓住客',portraitId:'gentleman',text:spoken,
      lines:[{speaker:'公寓住客',portraitId:'gentleman',emotion:mon?'开心':'认真',text:spoken}],
      pokemon:mon?[{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true,entryFx:true}]:[],
      choices:(data.facilities?.options||[]).filter(option=>option.id==='facility-eevee-claim').map(option=>({...option,immediate:true}))};
  }
  function nationalTradeService(data,tradeId,after=false){
    const trade=data?.nationalTrades?.trades?.find(row=>row.id===tradeId);if(!trade)return null;
    const receipt=after?trade.receipt:null,world=data.world;
    const mon=receipt?[...(world.队伍||[]),...(world.电脑||[])].find(row=>row.uid===receipt.toUid):null;
    const text=receipt?receipt.text:trade.text;
    return {facilityId:'national-trade:'+trade.id,key:trade.id+':'+data.nationalTrades.revision,title:trade.title,summary:trade.place,
      kind:receipt?'complete':'promise',speaker:trade.speaker,portraitId:trade.portraitId,text,
      lines:(receipt?trade.receivedLines:trade.lines)||[{speaker:receipt?trade.speaker:'',portraitId:trade.portraitId,text}],
      pokemon:mon?[{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true,entryFx:true}]:[],
      choices:receipt?[]:trade.actions.map(option=>({...option,immediate:true,
        label:option.enabled?'确认'+option.label:option.label+(option.reason?' · '+option.reason:'')}))};
  }
  function togepiGiftService(data){
    const gift=data?.togepiGift;if(!gift)return null;
    return {facilityId:'togepi-gift',key:'togepi-gift:'+gift.status,title:'研究所的蛋托付',summary:'先约定照护，再等待孵化',
      kind:gift.status==='claimed'?'complete':'promise',speaker:gift.speaker,portraitId:gift.portraitId,text:gift.text,lines:gift.lines,
      choices:gift.options.map(option=>({...option,immediate:true}))};
  }
  function facilityReceipt(result, action, payload={}){
    const world=result?.world||{},state=world?.城市设施||{},rev=payload?.revision;
    const row=Number.isSafeInteger(rev)?state.receipts?.[`r${rev}`]:null;
    return row?.action===action?row.result:'';
  }
