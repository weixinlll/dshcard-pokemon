  function gymLessonOption(data,scene){
    if(!Number.isInteger(scene?.gymLesson))return null;
    return data.theater?.options?.find(option=>option.id==='challenge-gym'&&option.payload?.gym===scene.gymLesson)||null;
  }
  function fieldSceneService(data,scene,partnerUid){
    const party=scene.partnerPrompt?data.world.队伍.filter(mon=>mon.当前HP>0):[];
    const partner=party.find(mon=>mon.uid===partnerUid)||party[0];
    const quest=data.gadgets?.quests?.find(row=>row.id===scene.questId);
    const report=scene.status==='completed'&&quest?.action?.enabled?quest.action:null;
    const local=scene.status==='completed'?data.theater?.options||[]:[];
    const duelChoices=local.filter(option=>option.id.startsWith('quest-duel-')&&option.payload?.questId===scene.questId);
    const duel=duelChoices[0];
    const turnIn=local.find(option=>option.id==='quest-turn-in'&&option.payload?.questId===scene.questId&&option.enabled);
    const gym=gymLessonOption(data,scene);
    const next=duel?duelChoices:report?[{...report,label:scene.id==='misty-splash-relay'?'告诉小霞接力的结果':
      scene.id==='journey-misty-water-memory'?'把浮标交给小霞':scene.id==='journey-joy-triage-ledger'?'请乔伊清点药包':'向'+quest.npcName+'报告当前阶段',immediate:true}]:
      [...(turnIn?[{...turnIn,immediate:true}]:[]),...(gym?.enabled?[{...gym,label:gym.label+'（可选）'}]:[])];
    const reason=duel?.reason||gym?.reason;
    const lines=reason?[...scene.lines,{speaker:'',text:reason}]:scene.lines;
    const fieldTalk=scene.status==='active'&&scene.speaker&&!scene.choices.some(choice=>choice.id==='story-converse')
      ?{id:'story-converse',label:'和'+scene.speaker+'自由交谈',payload:{fieldSceneId:scene.id}}:null;
    if(party.length>1){
      const choices=scene.choices.map(option=>option.id==='quest-scene-act'?
        {...option,payload:{...option.payload,partnerUid:partner.uid}}:option);
      choices.push({id:'field-partner-menu',label:'换同行伙伴 · '+partner.昵称,payload:{sceneId:scene.id}});
      const pokemon=[{id:partner.图鉴编号,uid:partner.uid,name:partner.昵称,shiny:partner.闪光===true,entryFx:false},
        ...scene.pokemon.slice(1)];
      scene={...scene,choices,pokemon};
    }
    return {...scene,questDialogue:true,key:'field:'+data.turn+':'+scene.id+':'+scene.revision,
      lines,fieldTalk,choices:[...next,...scene.choices.filter(choice=>!next.some(option=>option.id===choice.id&&
        option.payload?.deepQuestId===choice.payload?.deepQuestId&&option.payload?.questId===choice.payload?.questId))]};
  }
  function mythicalQuestService(data,questId,after=false){
    const quest=data?.mythicalQuests?.quests?.find(row=>row.id===questId);if(!quest)return null;
    const world=data.world,record=quest.record,local=quest.node===world?.地图?.节点;
    const receipt=after&&world.剧情?.幻兽回执?.questId===questId?world.剧情.幻兽回执:null;
    const stage=local?quest.stage:null,lines=[];
    if(receipt?.message){
      const action=receipt.action||'';
      if(action.startsWith('mythic:choice:')&&receipt.message.includes('\n')){
        const [choice,...response]=receipt.message.split('\n');
        lines.push({speaker:world.训练家?.姓名||'你',text:choice,suppressCast:true});
        lines.push({speaker:receipt.speaker||'',portraitId:receipt.npcId,text:response.join('\n'),emotion:'认真',...receipt.performance});
      }else{
        const narration=/^mythic:(?:encounter|observe|leave):/.test(action);
        lines.push({speaker:narration?'':receipt.speaker||'',portraitId:narration?null:receipt.npcId,text:receipt.message,emotion:quest.emotion||'认真'});
      }
    }
    const narrated=quest.returning||Boolean(record&&!record.result&&!stage);
    const speaker=narrated?'':stage?.speaker||quest.npcName,portraitId=narrated?null:stage?.npcId||quest.npcId;
    const settled=record?.result&&record.battleId===world.战斗?.最近战斗ID&&world.战斗?.状态==='finished';
    const text=local?(quest.sceneText||quest.title):[settled?world.战斗.摘要:'',quest.objective].filter(Boolean).join('\n');
    if(stage?.stageLines?.length)lines.push(...stage.stageLines);
    else if(!lines.length||stage)lines.push({speaker:local?speaker:'',portraitId:local?portraitId:null,emotion:stage?.emotion||quest.emotion||'neutral',text});
    const choices=(quest.options||[]).filter(option=>!option.id.startsWith('mythic:revisit:')||
      quest.returning&&option.id!==receipt?.action).map(option=>({...option,immediate:true}));
    const encounter=world.遭遇,source=encounter?.队伍?.[0],pending=quest.pendingEncounter&&source?.uid===quest.encounterUid;
    const mon=pending?source:record?.result==='caught'?[...(world.队伍||[]),...(world.电脑||[])].find(row=>row.uid===record.caughtUid):null;
    if(pending){
      const battle=data.theater?.options?.find(option=>option.id==='start-battle');if(battle)choices.push({...battle,immediate:true});
    }
    if(quest.canConverse)choices.push({id:'story-converse',label:record?.status==='completed'?`和${speaker}聊聊这次调查（可选）`:`和${speaker}继续交谈`,payload:{mythicQuestId:quest.id}});
    else if(pending)choices.push({id:'story-converse',label:'试着与它交流',payload:{encounterUid:source.uid}});
    return {questId,questDialogue:true,mythicQuestId:questId,mythicRevision:record?.revision||0,mythicNode:world.地图.节点,key:'mythic:'+questId+':'+(record?.revision||0)+':'+world.地图.节点+':'+(after?'receipt':'view'),title:quest.title,
      sceneryId:data.presentation?.scene?.sceneryId,backgroundId:data.presentation?.scene?.backgroundId,
      summary:[quest.title,quest.objective].filter(Boolean).join(' · '),objective:quest.objective,speaker:local?speaker:'',portraitId:local?portraitId:null,
      text,lines,choices,kind:record?.status==='completed'&&!quest.returning?'complete':'clue',musicEvent:record?.status==='completed'&&!quest.returning?'questComplete':'questBriefing',
      pokemon:mon?[{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true}]:[]};
  }
  function encounterMythicalQuest(data){
    const uid=data?.world?.遭遇?.队伍?.[0]?.uid;if(!uid)return null;
    return data?.mythicalQuests?.quests?.find(quest=>quest.record&&(quest.record.status!=='completed'||quest.returning||quest.record.firstResult)&&!quest.stage&&quest.encounterUid===uid)||null;
  }
  function questService(data,action,payload={},after=false){
    const world=data?.world||{},deep=Boolean(payload.deepQuestId),id=payload.deepQuestId||payload.questId;
    const detail=deep?data?.gadgets?.quests?.find(quest=>quest.id===id):data.theater?.options?.find(option=>option.id==='quest-accept'&&option.payload?.questId===id)?.offer;
    const task=world.任务?.find(task=>deep?task.id==='deep-quest:'+id:task.category==='npc-quest'&&task.questId===id);
    const stored=data?.questActionResult||world.剧情?.委托回执;
    const receipt=after&&stored?.action===action&&stored?.questId===id?stored:null;
    const record=deep?world.委托?.深度记录?.[id]:world.委托?.记录?.[id];
    const choices=[];
    if(deep&&detail?.status==='unaccepted')for(const choice of detail.choices||[])choices.push({id:'deep-quest-accept',label:detail.choices.length===1?'答应帮忙':choice.label,enabled:choice.enabled,reason:choice.reason,payload:{...choice.payload,deepQuestId:id,choiceId:choice.id},immediate:true});
    if(deep&&detail?.bindingChoices?.length)choices.push(...detail.bindingChoices.map(choice=>({...choice,immediate:true})));
    else if(deep&&detail?.status==='ready'&&detail.action)choices.push({...detail.action,label:detail.action.label||(detail.action.id==='deep-quest-claim'?'完成并领取委托奖励':'报告当前阶段'),immediate:true});
    const drama=data?.questScenes?.find(scene=>scene.任务===id);
    const stage=detail?.currentStage,completed=record?.status==='completed';
    const newBuoy=id==='misty-water-memory'&&record?.mistyFlow!==2;
    const field=data.fieldScenes?.find(scene=>scene.questId===id);
    const gift=completed&&field?.choices.find(option=>option.payload?.choiceId==='accept-gift');
    if(gift)choices.push(gift);
    if(!deep&&!after)choices.push(...(data?.theater?.options||[]).filter(option=>option.payload?.questId===id).map(option=>({...option,label:option.id==='quest-accept'?'接取委托':option.label,immediate:true})));
    const localField=field&&field.status!=='completed'?field:null;
    if(localField&&!gift)choices.push({id:'quest-scene-open',label:id==='oak-route1-survey'?'去岔口帮忙':(localField.optional?'可选：':'')+localField.title,payload:{sceneId:localField.id}});
    const gym=completed&&gymLessonOption(data,data.fieldScenes?.find(scene=>scene.questId===id));
    if(gym?.enabled)choices.push({...gym,label:gym.label+'（可选）'});
    const followup=completed&&data?.storyEvents?.events?.find(event=>event.afterQuestId===id&&event.status!=='locked');
    if(followup?.status==='available')choices.push({id:'kanto-story-event',label:followup.followupLabel,enabled:true,payload:{eventId:followup.id}});
    else choices.push({id:'story-converse',label:completed?'聊聊后来的事（可选）':'和委托人再聊一轮（可选）',
      payload:followup?{eventId:followup.id}:{questId:id}});
    const authored=drama?.候选台词||[];
    const actor={emotion:drama?.舞台?.情绪意图||'认真',speaker:drama?.委托人||detail?.npcName||task?.委托人||receipt?.npcName||payload.npcName,portraitId:drama?.舞台?.人物?.key||detail?.npcId||receipt?.npcId||payload.npcId};
    if(detail?.performance&&!completed)Object.assign(actor,detail.performance);
    const routeBrief=id==='oak-route1-survey'&&!completed&&(!['active','ready'].includes(record?.status)||after&&action==='quest-accept');
    const lines=routeBrief?[{...actor,text:after?'岔口就在前面。你愿意现在过去，我就在那儿等你。':
      '雨后有块路牌歪了，抱着球盒的孩子还等在岔口。你愿意过去看看吗？先帮哪件事，到现场再决定。'}]:
      completed?[]:authored.slice(0,after?1:2).map(text=>({...actor,text}));
    if(!after&&id==='oak-field-notes'&&!lines.length&&!completed)lines.push({...actor,
      text:'旅行时，多留意那些愿意跟你走的野生宝可梦。等你遇见三只、和它们成了伙伴，就挑一只带回研究所。我想听听你们是怎么认识的。'});
    const objective=stage?.description||detail?.description||drama?.阶段目标||task?.描述;
    if(objective&&!completed&&!routeBrief&&!lines.some(line=>line.text===objective))lines.push({speaker:'',text:objective});
    if(detail?.boundPartner){const bound=detail.boundPartner;lines.push({speaker:'',text:bound.present?(bound.inParty?'这次继续观察的伙伴是':'伙伴'+bound.name+'暂时在电脑里。先把它带回来，我们再继续。')+(bound.inParty?(bound.shiny?'闪光':'')+bound.name+'。':'' ):'原来一起观察的伙伴已经离队。你可以选另一位凯西重新开始照料记录。'});}
    const latestEvidence=drama?.现场核对?.flatMap(row=>row.evidence||[]).at(-1);
    if(!completed)for(const memory of (drama?.真实现场记忆||[]).slice(-1))if(latestEvidence?.observed)lines.push({speaker:'',text:'你和'+memory.actor+'在现场看到的最后一条证据：'+latestEvidence.observed});
    const award=receipt?.award||(receipt?.type==='completed'&&receipt.rewardPreview?{detail:receipt.rewardPreview}:null);
    if(receipt?.result&&!award&&!routeBrief)lines.unshift({text:receipt.result});
    const routeEnding=completed&&id==='oak-route1-survey'&&after?'这张图我会抄一份送到常青市宝可梦中心。下场雨再来，有人就能走对路了。':null;
    if(completed){
      const ending=field?.lines?.find(line=>line.speaker)?.text||receipt?.ending||record?.ending;
      lines.push(routeEnding||ending?{...actor,text:routeEnding||ending}:{speaker:'',text:'已交付「'+(receipt?.title||detail?.title||task?.标题||'委托')+'」。'});
      if(gift)lines.push(field.lines.at(-1));

    }
    if(award&&lines.length){
      lines[0].award=award;
      lines[0].awardTitle=receipt.title;
    }
    const performance=drama?.舞台?.主节拍演出;

    const text=[receipt?.result,!after&&(detail?.description||task?.描述),action==='deep-quest-accept'&&after&&record?.choiceEcho,stage&&!completed&&stage.description,completed&&(receipt?.ending||record?.ending)].filter(Boolean).join('\n');
    const summary=[detail?.title||task?.标题||receipt?.title||'委托',stage&&!completed&&`当前阶段：${stage.title}`,completed?'已完成':task?.状态,!completed&&(detail?.rewardPreview||task?.奖励预告||receipt?.rewardPreview)].filter(Boolean).join(' · ');
    const rocket=/rocket|silph/.test(id||''),camp=/camp/.test(id||'');
    const relay=record?.mistyRelayDone===true&&id==='misty-water-memory',relayUid=world.委托?.现场记录?.['misty-splash-relay']?.uid;
    const relayPartner=relay&&(world.队伍||[]).find(mon=>mon.uid===relayUid&&mon.当前HP>0);
    const relayPokemon=relay?[{id:54,uid:'field-misty-psyduck',name:'可达鸭',owner:'小霞',shiny:false},...(relayPartner?[{id:relayPartner.图鉴编号,uid:relayPartner.uid,name:relayPartner.昵称,shiny:relayPartner.闪光===true}]:[])]:null;
    return {questId:id,questDialogue:true,title:detail?.title||task?.标题||receipt?.title,...actor,sceneTag:field?.sceneTag||(id==='oak-field-notes'?'oak-lab':newBuoy||relay?'gym:cerulean':id==='joy-triage-ledger'?'stage-cave':rocket?'rocket-base':camp?'camp':undefined),musicEvent:field?.musicEvent||(relay?'gymInterior':rocket?'rocketInvestigation':camp?'campRest':'questBriefing'),
      musicKey:drama?.舞台?.音乐?.startsWith('story-')?drama.舞台.音乐:null,
      ...(field?{fieldProp:routeEnding?{...field.fieldProp,detail:''}:field.fieldProp}:newBuoy&&detail?.status==='unaccepted'?{fieldProp:{kind:'buoy',cue:'opening',name:'漂走的浮标'}}:{}),
      props:drama?.舞台?.物件,pokemon:field?.pokemon||relayPokemon||(drama?.舞台?.宝可梦候选||[]).map(mon=>({id:mon.图鉴编号,uid:mon.uid,name:mon.名字,shiny:mon.闪光})),
      kind:performance==='kanto-quest-complete'?'complete':performance==='kanto-quest-progress'?'clue':performance==='kanto-quest-accept'?'promise':'clue',
      text:text||objective||'委托记录已更新，可在任务页查看当前目标。',summary,lines,choices};
  }
