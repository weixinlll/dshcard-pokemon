  function serviceScene(data,action,label){
    const world=data?.world,theater=data?.theater,scene=world?.剧情?.剧场;
    const current=scene?.最近动作===action?scene:null;
    const lead=theater?.pokemon?.[0]?.name;
    if(action==='free-opening'&&current?.角色==='mother'){
      const lines=current.对白.split('\n').map(text=>text.startsWith('妈妈：')?
        {speaker:'妈妈',portraitId:'mother',emotion:'affection',text:text.slice(3)}:{speaker:'',text});
      return {kind:'complete',summary:'真新镇 · 家门口',speaker:'妈妈',portraitId:'mother',sceneryId:'village',
        text:lines[0].text,lines,choices:[stageQuestion('跟妈妈聊聊近况','我留在家门口，想和妈妈聊聊这段时间发生的事。')]};
    }
    if(action.startsWith('forest-journey-')&&current?.对白){
      return {kind:'clue',summary:theater.title,text:current.对白,pokemon:theater.pokemon,
        sceneryId:data.presentation?.scene?.sceneryId,sceneTag:data.presentation?.scene?.sceneTag,
        choices:roadsideChoices(data)};
    }
    const orange=world?.剧情?.场地服务?.lastResult;
    if(action==='field-orange-event'&&current&&orange?.action===action&&orange.stageLines?.length)
      return {kind:'complete',summary:'两群岛的航行记录',sceneryId:data.presentation?.scene?.sceneryId,
        text:current.对白,lines:orange.stageLines};
    if(['party-lead','party-evolve'].includes(action)&&current?.对白){
      const mon=world.队伍?.find(row=>row.uid===current.登场伙伴);
      if(mon)return {kind:action==='party-evolve'?'complete':'promise',summary:action==='party-evolve'?'伙伴进化':'同行队形',
        text:current.对白,pokemon:[{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true,
          entryFx:action==='party-evolve',entrance:action==='party-evolve'?'send':'reaction'}]};
    }
    if(action==='heal'&&world?.地图?.节点==='pallet')return {kind:'complete',summary:'大木研究所',speaker:'大木博士',portraitId:'oak',sceneTag:'oak-lab',musicEvent:'oakSpeaks',
      text:'好啦，体力和招式次数都恢复了。来，让它自己走两步试试。',choices:roadsideChoices(data)};
    if(action==='heal')return {kind:'complete',summary:'宝可梦中心',speaker:'乔伊小姐',portraitId:'nurse_joy',sceneTag:'pokemon-center',musicEvent:'pokemonCenter',
      text:'我检查过了。大家的体力、异常状态和招式次数都恢复了。',
      lines:[{speaker:'乔伊小姐',portraitId:'nurse_joy',emotion:'关心',text:lead?`来，让${lead}先休息一下。我现在帮你检查全队。`:'来，把伙伴交给我检查一下。'},
        {speaker:'乔伊小姐',portraitId:'nurse_joy',emotion:'释然',text:'检查完了。大家的体力、异常状态和招式次数都恢复了。'}],
      choices:[stageQuestion('问乔伊小姐，路上该留意什么','我问乔伊小姐：“按我队伍现在的情况，离开中心后最该留意什么？”'),...(theater?.forestJourney?.options||[])]};
    if(action==='visit-shop'||action==='buy')return {kind:'clue',summary:'友好商店',speaker:'店员',portraitId:'gentleman',sceneTag:'mart',musicEvent:'mart',
      text:action==='buy'?'我把你买的物品装好了。出发前也检查一下同行伙伴的状态。':'欢迎！告诉我你打算去哪里，我可以帮你看看哪样补给派得上用场。',
      choices:[{id:'open-shop',label:'查看商品货架'},stageQuestion('向店员打听路上的补给','我问店员：“我下一段路要备些什么？”')]};
    if(['camp','bond','care','train'].includes(action)){
      const matches=entry=>entry.storyTurn===data.turn&&(!entry.action||entry.action===action);
      const recent=(world?.队伍||[]).map(mon=>data?.companionship?.benefits?.find(row=>row.uid===mon.uid))
        .filter(row=>row?.memories?.some(matches));
      const memory=recent[0]?.memories?.findLast(matches)?.text;
      const restored=recent.flatMap(row=>{
        const gains=row.memories.findLast(matches)?.restored;
        if(!gains)return [];
        const changes=[gains.hp&&('HP +'+gains.hp),gains.pp&&('PP +'+gains.pp),gains.cured&&'异常解除'].filter(Boolean);
        return changes.length?[row.name+'　'+changes.join(' · ')]:[];
      });
      const names=new Set(recent.map(row=>row.uid));
      const pokemon=(world?.队伍||[]).filter(mon=>names.has(mon.uid)).slice(0,2).map(mon=>({id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true}));
      const partner=pokemon[0]?.name||lead;
      const camp=action==='camp';
      return {kind:'promise',summary:camp?world.地图.地点+' · 歇脚':'与伙伴相处',musicEvent:camp?'campRest':undefined,
        pokemon,text:[memory||'你留出一点时间，和伙伴待在一起。',...restored].join('\n'),
        choices:partner?[stageQuestion(`看看${partner}想做什么`,`我先停下手上的动作，等${partner}自己决定下一步想做什么。`)]:[]};
    }
    if(action==='talk'&&current?.对白){
      const name=theater?.person?.name;
      return {kind:'clue',summary:'在这里聊一会儿',speaker:name,portraitId:current.角色,
        text:name?current.对白.replace(name+'：',''):current.对白,
        choices:name?[stageQuestion('再问一句',`我问${name}：“这件事后来怎么样了？”`)]:[]};
    }
    if(action==='quest-inquire'&&world?.剧情?.委托发布?.turn===data.turn){
      const offer=world.剧情.委托发布;
      const generated=(theater?.options||[]).filter(option=>option.payload?.questId?.startsWith('gen-'));
      return {kind:'clue',questDialogue:true,summary:'听听城里人想托付的事',speaker:offer.npcName,portraitId:offer.npcId,musicEvent:'questBriefing',
        text:offer.text,choices:generated.map(option=>({...option,label:option.label.replace(/^接取委托：/u,'了解委托：')}))};
    }
    if(action==='kanto-story-event'){
      const receipt=world?.剧情?.关都事件?.记录?.findLast(row=>row.故事轮次===data.turn);
      const questReceipt=data.storyEvents?.questReceipt;
      if(questReceipt&&receipt?.id===questReceipt.eventId)return storyEventReceipt(data,receipt.id,undefined);
      const following=data?.storyEvents?.events?.find(event=>event.id===receipt?.id&&event.status==='available');
      if(following&&current?.对白){
        const next=storyService(data,action,{eventId:following.id});
        return {...next,text:current.对白,lines:[{text:current.对白},...(next.lines?.length?next.lines:[{speaker:next.speaker,portraitId:next.portraitId,text:next.text}])]};
      }
    }
    if(action==='travel')return {kind:'arrival',summary:theater?.title||world.地图.地点,
      text:[current?.对白||`抵达${world.地图.地点}。`,theater?.forestJourney?.detail,...(theater?.ambient||[])].filter(Boolean).join('\n'),choices:arrivalChoices(data)};
    if(action==='avoid-encounter')return {kind:'arrival',summary:'放轻脚步',text:world?.战斗?.摘要,
      choices:theater?.forestJourney?.paused?roadsideChoices(data):[]};
    return current?.对白?{kind:'clue',speaker:theater?.person?.name,portraitId:current.角色,sceneTag:current.sceneTag,musicEvent:current.musicEvent,text:current.对白}:
      label?{kind:'clue',summary:label,text:label+'已记录。'}:null;
  }
  const challengeLines={
    小智:['期待','皮卡丘，我们先看看对方怎么站。准备好就一起上！'],
    小茂:['坚定','选好伙伴了？那就让我看看你怎么指挥它。'],
    小刚:['认真','脚跟站稳。岩石场地上，一脚踩错就会露出破绽。'],
    小霞:['坚定','水面下的动静和水面上不一样。盯紧你真正想打的目标！'],
    马志士:['坚定','站好了。听见电流之前，你就该想好下一步。'],
    捕虫少年:['开心','它刚才还躲在叶子下。现在可轮到我们露一手啦！'],
    短裤小子:['期待','这段路我每天都走。来，我和伙伴给你露一手！'],
    登山男:['开心','这块地挺平。站稳了，我们就在这儿比划两招。']
  };
  function hallScene(entry){
    const league=entry.kind==='league';
    const lines=[
      {speaker:'',text:league?'殿堂的门在身后合上。隔着厚门，你还能听见看台上最后一阵掌声。记录仪亮起一盏小灯。':'终场哨响了两遍，看台上的人仍在喊。小茂把帽檐往下一拉，先走过中线，向你伸出手。'},
      {speaker:'小茂',portraitId:'rival_late',emotion:'微笑',text:league?'第一次等你选伙伴的时候，我嫌你慢。今天记录仪等着呢，你慢慢叫，一个都别漏。':'刚才我在那条线后面想了半天，输了要说句什么。算了。手给我，冠军。'}
    ];
    if(entry.chapterMemory)lines.push({speaker:'',text:'翻开旅程簿，最近一章还留着这行字。'+entry.chapterMemory});
    if(entry.fieldMemory){
      const m=entry.fieldMemory;
      lines.push({speaker:'',hallFocus:m.uid,text:'翻到「'+m.title+'」，页角记着同行的'+m.name+'。'+(m.quote?(m.actor||'当时的人')+'那天说过：“'+m.quote+'”':'那一页还留着一路翻阅的折痕。')});
    }
    for(const member of entry.team){
      const text=member.lastMove?member.name+'上前一步。大屏幕停在它使出「'+member.lastMove+'」的那一刻。它偏过头去，像是在看另一个自己。':
        member.metPlace?'记录员念到'+member.name+'的名字，翻出你们在'+member.metPlace+'结伴的那一页。'+(member.participated?'决战出场的印记，正好盖在日期旁边。':'它也在今天的随队名单里。你把身旁的位置让给它。'):
        member.participated?member.name+'走进灯圈。记录员把决战出场的印章盖在它的名字旁，示意它留下来一起拍照。':
        '轮到'+member.name+'。它在决战时守在场边，合照的位置也给它留着。';
      lines.push({speaker:'',hallFocus:member.uid,text});
    }
    lines.push({speaker:league?'大木博士':'小茂',portraitId:league?'oak':'rival_late',emotion:'微笑',text:league?'好，都到齐了。看这边！……拍好了。照片我留一份在研究所，下一个来选伙伴的孩子也能看到你们。':'照片洗出来也给我一张。下一站去联盟的时候，我想记得今天站在这儿的我们。'});
    return {key:'hall:'+entry.kind+':'+entry.battleId,kind:'complete',hall:entry,summary:entry.title,resultLabel:'观看'+entry.title,
      musicEvent:league?'hallOfFame':'tournament',sceneTag:league?'elite:champion':'tournament:final',pokemon:[],text:lines[0].text,lines,choices:[]};
  }
  function settledStageScene(data,directBattle=false){
    const scene=settledStoryScene(data,directBattle),world=data?.world;
    const items=world?.剧情?.道具演出;
    if(directBattle||!data?.writable||world?.战斗?.状态==='active'||items?.turn!==data.turn||!Array.isArray(items.cues)||!items.cues.length)return scene;
    const inventory=items.cues.slice(0,12).map((cue,index)=>({speaker:'',text:cue.text,summary:'同行补给',
      pokemon:[{...cue.pokemon,entryFx:false,entrance:'reaction'}],
      inventoryProp:{key:index,icon:cue.icon,name:cue.itemName,kind:cue.kind},
      suppressCast:true,encounterFx:null,fieldProp:null,effect:null,props:[]}));
    const later=scene?(scene.lines?.length?scene.lines:[{speaker:scene.speaker,text:scene.text}]):[];
    return {...(scene||{kind:'complete',choices:[]}),key:'supplies:'+data.turn+':'+(scene?.key||'end'),lines:[...inventory,...later]};
  }
  function settledStoryScene(data){
    const world=data?.world,story=world?.剧情,round=world?.战斗,turn=data?.turn,theater=data?.theater;
    if(!data?.writable||!story?.初始御三家已选||round?.状态==='active')return null;
    const mythic=encounterMythicalQuest(data);
    const mythicReceipt=story.幻兽回执;
    const currentReceipt=mythicReceipt?.storyTurn===turn&&story.剧场?.最近动作===mythicReceipt.action&&mythicReceipt.action?.startsWith('mythic:');
    if(mythic&&(round?.状态==='pending'||mythic.record.result&&mythic.record.battleId===round?.最近战斗ID)){
      const observed=round.状态==='pending'&&currentReceipt&&mythicReceipt.action.startsWith('mythic:observe:');
      const scene=mythicalQuestService(data,mythic.id,Boolean(observed));
      const wildFocus=round.状态==='pending'&&data.storyConversation?.kind==='encounter'&&data.storyConversation.id===mythic.encounterUid;
      if(wildFocus){
        const text=scene.pokemon[0]?.name+'还在原处，留意着你和伙伴的动静。';
        return {...scene,key:scene.key+':conversation:'+turn,text,lines:[{text}],wildFocus};
      }
      return scene;
    }
    if(currentReceipt)return mythicalQuestService(data,mythicReceipt.questId,true);
    const receipt=story.委托回执;
    const storedOffer=story.遭遇邀约;
    const recovered=data.battleEntry?.kind==='offer'?{id:data.battleEntry.offerId,状态:'pending',故事轮次:data.battleEntry.turn,正文版本:data.battleEntry.textVersion,遭遇:data.battleEntry.encounter}:null;
    const offer=storedOffer?.状态==='pending'&&storedOffer.故事轮次===turn&&storedOffer.正文版本===data.textVersion&&storedOffer.地点===world.地图?.节点?storedOffer:recovered;
    const pending=round?.状态==='pending',invited=offer?.状态==='pending'&&offer.故事轮次===turn&&offer.正文版本===data.textVersion;
    const current=story.剧场,watching=current?.最近动作==='wild-interact'&&current.故事轮次===turn;
    const endOptions=(theater?.options||[]).filter(row=>['start-battle','wild-interact','avoid-encounter','opening-duel-defer'].includes(row.id));
    if(pending||invited){
      const encounter=pending?world.遭遇:offer.遭遇,foe=encounter?.队伍?.[0],wild=encounter?.类型==='wild';
      if(!foe)return null;
      const wildFocus=pending&&wild&&data.storyConversation?.kind==='encounter'&&data.storyConversation.id===foe.uid;
      const mon={id:foe.图鉴编号,uid:foe.uid,name:foe.昵称,shiny:foe.闪光===true,side:'opponent',entryFx:!watching&&!wildFocus,entrance:watching||wildFocus?'reaction':wild?'wild':'send'};
      const lead=theater?.pokemon?.[0];
      const second=encounter.doubleBattle===true&&encounter.队伍[1];
      const openingDuel=world.地图?.节点==='pallet'&&encounter.训练家==='小茂';
      const participants=(wild||openingDuel)&&lead?[{...lead,side:'player',entryFx:false},mon]:second?
        [mon,{...mon,id:second.图鉴编号,uid:second.uid,name:second.昵称,shiny:second.闪光===true}]:[mon];
      const name=wild?(mon.shiny?'闪光':'')+mon.name:encounter.训练家;
      const method=encounter.方法,scenery=theater?.backgroundImage||'';
      const habitat=/water|rod/i.test(method||'')?'water':/cave|tunnel|moon|cavern/i.test(scenery)?'cave':undefined;
      const node=world.地图?.节点,sceneTag=(encounter.bossProfileId&&encounter.sceneTag)||data.presentation?.scene?.sceneTag||encounter.sceneTag||(encounter.类型==='gym'?'gym:'+node:habitat?'stage-'+habitat:
        /^(?:route|viridian-forest|safari)/.test(node||'')?'stage-grass':undefined);
      const [mood,call]=Object.hasOwn(challengeLines,name)?challengeLines[name]:['坚定','准备好了？让我看看你和伙伴的配合！'];
      const authored=encounter.openingLines?.length?encounter.openingLines:data.presentation?.scene?.openingLines;
      const portraitId=wild?undefined:authored?.[0]?.portraitId||data.presentation?.scene?.npcId||encounter.npc||encounter.npcId;
      const entranceLines=authored?.length?authored.map(line=>({...line,portraitId:line.portraitId||(line.speaker===name?portraitId:undefined),pokemon:[],encounterFx:undefined,trainerArrive:true})):
        [{speaker:name,portraitId,emotion:mood,pokemon:[],encounterFx:undefined,trainerArrive:true,text:call}];
      const alongside=name==='小智'&&Number(mon.id)===25;
      if(alongside)mon.entrance='companion';
      const revealed=watching?current.对白:wildFocus?`${mon.name}还在原处，留意着你和伙伴的动静。`:wild?(mon.shiny?`星芒沿着${mon.name}的轮廓散开。是闪光${mon.name}！`:
        habitat==='water'?`水面一荡，${mon.name}探出身子。`:habitat==='cave'?`碎石滚落，${mon.name}从暗处现身。`:`草叶一抖，${mon.name}从近处跳了出来。`):
        second?`${participants.map(row=>(row.shiny?'闪光':'')+row.name).join('和')}各自在场边站定！`:
        alongside?'皮卡丘从小智肩头跳了下来，轻轻一跃，稳稳落地。':
          `${name}抛出精灵球，${mon.shiny?'闪光':''}${mon.name}落在你面前！`;
      return {key:`encounter:${pending?round.轮次:offer.id}:${mon.uid}${watching?':watch:'+turn:wildFocus?':conversation:'+turn:''}`,kind:watching||wildFocus?'clue':mon.shiny?'shiny':'entrance',
        summary:wild?(watching?'近距离观察':'野外相遇'):'训练家挑战',pokemon:participants,encounterFx:watching||wildFocus?undefined:wild?'wild':alongside?'partner':'trainer',habitat,sceneTag,wildFocus,
        speaker:wild?undefined:name,portraitId,emotion:wild?undefined:'坚定',
        lines:wild?undefined:[...entranceLines,{speaker:'',trainerArrive:false,text:revealed}],
        text:revealed,
        choices:pending?[...endOptions,
          ...(wild?[{id:'story-converse',label:wildFocus?'继续与它交流':'试着与它交流',payload:{encounterUid:mon.uid}}]:[])]:[{id:'start-battle',label:'接受剧情对战',natural:true,offerId:offer.id,
          enabled:world.队伍?.some(mon=>mon.当前HP>0),reason:world.队伍?.some(mon=>mon.当前HP>0)?'':'队伍需要有能出战的伙伴。'}]};
    }
    const honor=round?.奖励?.殿堂;
    if(round?.状态==='finished'&&honor?.battleId&&honor.battleId===round.最近战斗ID&&honor.turn===turn&&honor.node===world.地图?.节点)return hallScene(honor);
    const duel=data.questDuelReview;
    if(duel){
      const scene=questService(data,'quest-preview',{questId:duel.questId});
      const speaker=duel.speaker||duel.trainer;
      const options=scene.choices.filter(option=>duel.ready?option.id==='quest-turn-in':option.id.startsWith('quest-duel-'));
      const handoff=duel.handoff;
      const choices=handoff?options.map(option=>({...option,label:'向'+handoff.name+'交付委托'})):options;
      const retry=options.find(option=>option.id==='quest-duel-battle'),local=data.theater?.options||[];
      const recovery=retry?.needsHealing&&(local.find(option=>option.id==='heal'&&option.enabled)||
        (world.地图?.节点==='route1'&&local.find(option=>option.id==='travel'&&option.payload?.node==='viridian'&&option.enabled)));
      const lines=[{speaker,portraitId:scene.portraitId,text:duel.text}];
      if(retry?.reason)lines.push({speaker:'',text:retry.reason});
      return {...scene,key:'quest-duel:'+duel.battleId,kind:'clue',speaker,text:duel.text,
        ...(handoff?{summary:'委托交付 · '+handoff.location}:{}),
        resultLabel:duel.ready?'复盘并交付委托':'查看委托战结果',
        lines,choices:recovery?[{...recovery,duelRecovery:duel.questId,
          label:recovery.id==='travel'?'去常青市的宝可梦中心':recovery.label},...choices]:choices};
    }
    const demo=data.gymLessonReview;
    if(demo&&demo.turn===turn&&round.状态==='finished'){
      const report=theater?.options?.find(option=>option.id==='quest-turn-in'&&option.payload?.questId===demo.questId&&option.enabled);
      return {...demo,questDialogue:true,key:'gym-lesson:'+round.最近战斗ID,kind:'clue',resultLabel:'回看'+demo.speaker+'的开场',
        choices:report?[{...report,immediate:true}]:[]};
    }
    const fieldReceipt=story.现场回执,fieldScene=data.fieldScenes?.find(scene=>scene.id===fieldReceipt?.sceneId);
    const fieldClaim=receipt?.storyTurn===turn&&receipt.type==='completed'&&receipt.questId===fieldScene?.questId;
    if(fieldReceipt?.turn===turn&&fieldScene&&!fieldClaim)return fieldSceneService(data,fieldScene);
    if(receipt?.storyTurn===turn&&receipt.questId&&typeof receipt.action==='string')return {...questService(data,receipt.action,receipt.action.startsWith('deep-')?{deepQuestId:receipt.questId}:{questId:receipt.questId},true),key:`quest:${turn}:${receipt.questId}:${receipt.action}`};
    const scene=story.剧场,action=story.最近行动?.turn===turn?story.最近行动.action:null;
    if(scene?.最近动作==='opening-duel-result'&&scene.地点===world.地图?.节点&&scene.轮次===world.地图?.轮次){
      const reply=scene.对白.replace(/^小茂：/u,'');
      const partner=world.队伍.find(mon=>mon.uid==='starter')||world.队伍[0];
      const exhausted=partner?.当前HP===0;
      const choices=[theater?.options?.find(row=>row.id==='heal'&&row.enabled),...roadsideChoices(data).filter(row=>row.id!=='heal'&&(!exhausted||row.id==='campaign-prologue'))].filter(Boolean);
      return {key:'opening-result:'+round.最近战斗ID,kind:'complete',resultLabel:'听听小茂和博士怎么说',summary:'初次对战 · 大木研究所',sceneTag:'oak-lab',
        text:reply,lines:[{speaker:'小茂',portraitId:'rival_early',text:reply},
          {speaker:'大木博士',portraitId:'oak',text:exhausted?'它累坏了。如果你愿意，我可以帮它恢复。':
            '先别忙着走。让我看看你的伙伴？镇北就是1号道路，什么时候出发，由你们俩决定。'}],choices};
    }
    if(scene?.地点===world.地图?.节点&&scene.轮次===world.地图?.轮次&&round.状态==='finished'){
      if(scene.最近动作==='forest-practice-result')return {key:'practice:'+round.最近战斗ID,kind:'complete',resultLabel:'回看林间练习',summary:'林间练习结束',
        speaker:world.遭遇?.训练家,portraitId:scene.角色,text:scene.对白.split('：').slice(1).join('：')||scene.对白,choices:roadsideChoices(data)};
      if(scene.最近动作==='gym-badge-result'){
        const choices=(theater?.options||[]).filter(row=>row.enabled&&['campaign-choice','heal'].includes(row.id));
        return {key:'badge:'+round.最近战斗ID,kind:'complete',resultLabel:'回看授章时刻',summary:round.奖励?.徽章?.[0]||'道馆首胜',sceneTag:scene.sceneTag,
          text:scene.对白,choices};
      }
    }
    if(scene?.最近动作==='rival-tournament-result'&&scene.地点===world.地图?.节点&&scene.轮次===world.地图?.轮次){
      return {key:'rival-final:'+round.最近战斗ID,kind:'complete',summary:'石英大会决赛',speaker:'小茂',
        portraitId:'rival_late',sceneTag:scene.sceneTag,musicEvent:scene.musicEvent,text:scene.对白.replace(/^小茂：/u,'')};
    }
    if(theater?.forestJourney?.paused&&['forest-journey-start','forest-journey-continue','avoid-encounter'].includes(scene?.最近动作)){
      const text=scene.最近动作==='avoid-encounter'?round.摘要:scene.对白||theater.forestJourney.detail;
      return {key:'forest-route:'+world.剧情.森林行程.revision,kind:'clue',summary:theater.title,
        text,pokemon:theater.pokemon,sceneryId:data.presentation?.scene?.sceneryId,choices:roadsideChoices(data)};
    }
    const partnerAction=['partner-entrance','partner-recall'].includes(scene?.最近动作)&&scene.故事轮次===turn;
    if(partnerAction){
      const ids=scene.登场伙伴们||[scene.登场伙伴],partners=(world.队伍||[]).filter(mon=>ids.includes(mon.uid));
      const recalled=scene.最近动作==='partner-recall',active=world.剧情?.同行舞台?.伙伴||[];
      const mons=recalled?(world.队伍||[]).filter(mon=>active.includes(mon.uid)):partners;
      return {key:`partner:${turn}:${scene.最近动作}:${ids.join(',')}`,kind:!recalled&&partners.some(mon=>mon.闪光===true)?'shiny':'entrance',
        summary:recalled?'伙伴回球':'伙伴登场',pokemon:mons.map(mon=>({id:mon.图鉴编号,name:mon.昵称,uid:mon.uid,shiny:mon.闪光===true,
          entrance:recalled?undefined:'send'})),text:scene.对白};
    }
    const result=story.行动提示;
    if(result&&(story.行动提示轮次===undefined||story.行动提示轮次===turn))return {key:`hint:${story.行动提示轮次??'prior'}:${result}`,kind:'clue',summary:'行动提示',text:result};
    if(!action||action==='story-converse')return null;
    const played=serviceScene(data,action);
    return played?{...played,key:`story:${turn}:${action}`}:null;
  }
  function serviceReceiptText(action,result,payload={},label=''){
    const world=result?.world||{},fac=result?.facilities||{},safari=fac.safari||world?.城市设施?.safari||{},receipt=facilityReceipt(result,action,payload);
    if(receipt==='safari-steps-expired')return '本次狩猎的步数已用完。你沿着指示牌回到了浅红市。';
    if(action.startsWith('field-')){const actual=world.剧情?.场地服务?.lastResult?.text||world.剧情?.场地服务?.lastResult||world.剧情?.剧场?.对白;if(typeof actual==='string'&&actual)return actual;}
    const target=safari.encounter?`目标：${safari.encounter.name||'图鉴 '+safari.encounter.speciesId}，Lv.${safari.encounter.level}。`:'';
    if(action==='facility-buy-coins')return `购买完成：当前代币 ${fac.gameCorner?.coins??world?.城市设施?.gameCorner?.coins??0} 枚；余额 ₽${world?.训练家?.金钱??0}。`;
    if(action==='facility-coin-case')return '代币盒已领取。';
    if(action==='facility-claim-prize')return `${label||'兑换完成'}，剩余代币 ${fac.gameCorner?.coins??world?.城市设施?.gameCorner?.coins??0} 枚。`;
    if(action==='facility-claim-pokemon')return `${label||'兑奖宝可梦'}已加入队伍或电脑；剩余代币 ${fac.gameCorner?.coins??0} 枚。`;
    if(action==='facility-department-buy')return `购买完成，物品已加入背包。余额 ₽${world?.训练家?.金钱??0}。`;
    if(action==='facility-rooftop-trade')return '饮料已交给小女孩，学习器已放入背包。这份礼物只能领取一次。';
    if(action==='facility-safari-enter')return `进入狩猎地带：${safari.balls??0} 个狩猎球，${safari.steps??0} 步。`;
    if(action==='facility-safari-step')return receipt.startsWith('safari-encounter-')?`发现野生宝可梦（图鉴 ${receipt.slice('safari-encounter-'.length)}，Lv.${safari.encounter?.level??'?' }）。剩余 ${safari.steps??0} 步。`:receipt==='safari-no-encounter'?`这次没有遇见宝可梦。剩余 ${safari.steps??0} 步。`: `本次狩猎已结束。剩余 ${safari.steps??0} 步。`;
    if(action==='facility-safari-throw'){
      const all=[...(world?.队伍||[]),...(world?.电脑||[])];
      const caught=safari.lastCaughtUid?all.find(mon=>mon.uid===safari.lastCaughtUid):all.filter(mon=>mon?.捕获地点==='safari'&&(mon.收服来源==='wild'||String(mon.uid||'').startsWith('caught-safari-'))).at(-1);
      return receipt==='safari-caught'?`成功收服图鉴 ${caught?.图鉴编号??'目标'}！狩猎球剩余 ${safari.balls??0} 个，步数剩余 ${safari.steps??0}。`:receipt==='safari-target-fled'?`目标逃走了。狩猎球剩余 ${safari.balls??0} 个，步数剩余 ${safari.steps??0}。`:`没有收服目标。${target}狩猎球剩余 ${safari.balls??0} 个，步数剩余 ${safari.steps??0}。`;
    }
    if(action==='facility-safari-bait'||action==='facility-safari-rock'||action==='facility-safari-watch')return receipt==='safari-target-fled'?`目标逃走了。狩猎球剩余 ${safari.balls??0} 个，步数剩余 ${safari.steps??0}。`:`行动结果：${action==='facility-safari-bait'?'已投下诱饵':action==='facility-safari-rock'?'已投出石头':'已经观察目标'}。${target}狩猎球 ${safari.balls??0} 个，剩余 ${safari.steps??0} 步。`;
    if(action==='facility-safari-run')return `已从遭遇中离开。狩猎球 ${safari.balls??0} 个，剩余 ${safari.steps??0} 步。`;
    if(action==='facility-safari-exit')return '本次狩猎结束，已返回浅红市。';
    const hiddenNames={leftovers:'剩饭',soothebell:'安抚之铃',machobrace:'强制锻炼器'};
    const fieldReceipts={'field-claim-tea':'公馆的老妇人递给你一杯热茶：请带给金黄市门口辛苦值守的警卫。热茶已放入关键物品。','field-claim-itemfinder':'探宝器已放入关键物品。','field-search-itemfinder':`找到${hiddenNames[payload.item]||label||payload.item||'隐藏物品'}。`,'field-claim-oldamber':'秘密琥珀已放入关键物品。','field-choose-fossil':`已选择${payload.item==='helixfossil'?'贝壳化石':'甲壳化石'}。`,'field-revive-fossil':'化石已交给研究员，下一故事轮可以回来领取。','field-claim-revived-fossil':`${label||'复活宝可梦'}已加入队伍或电脑。`,'field-choose-dojo-gift':`${label||'格斗宝可梦'}已加入队伍或电脑。`};
    return fieldReceipts[action]||label||world?.剧情?.剧场?.对白||'服务状态已更新。';
  }
