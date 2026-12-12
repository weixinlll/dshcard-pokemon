  function storyRewardText(reward,detail=false){
    if(typeof reward==='string')return reward;
    if(!reward)return '';
    const gadgets=(reward.gadgets||[]).map(item=>`${item.name||item.id}${item.alreadyUnlocked?'（已拥有）':''}${detail&&item.description?'：'+item.description:''}`);
    const items=(reward.items||[]).map(item=>`${item.name||item.id} ×${item.count}`);
    const alternatives=(reward.alternatives||[]).map(item=>`已有机制替代：${item.name||item.id} ×${item.count}`);
    return [...gadgets,...items,...alternatives].join(detail?'\n':' · ');
  }
  function rocketStageScene(option,leadIn){
    const {eventId,text,choices,lines,speaker,portraitId,sceneTag}=option.payload;
    const dialogue=lines||[{speaker:'',text}];
    return {id:'rocket-scene:'+eventId,kind:'clue',summary:option.label,questDialogue:true,
      text,sceneTag,contactSpeaker:speaker,contactPortraitId:portraitId,choices,
      lines:leadIn&&leadIn!==dialogue[0].text?[{speaker:'',text:leadIn},...dialogue]:dialogue};
  }
  function storyService(data,action,payload={}){
    if(action==='kanto-story-event'){
      const event=data?.storyEvents?.events?.find(item=>item.id===payload.eventId);if(!event)return null;
      const completed=event.status==='completed';
      const authoredInvitation=event.sceneTag==='vermilion-breakwater'&&event.choices?.length>0;
      const encounter=data?.world?.战斗?.状态==='pending'&&data?.world?.遭遇?.originalEventId===event.id?data.world.遭遇:null;
      const visitor=encounter?.队伍?.[0];
      return {id:'kanto-story-event:'+event.id,questDialogue:event.questFollowup,speaker:event.speaker,portraitId:event.portraitId,text:event.text,summary:event.title,kind:'clue',
        sceneTag:event.sceneTag,sceneryId:data.presentation?.scene?.sceneryId,musicEvent:event.musicEvent,lines:!completed&&event.stageLines?.length?event.stageLines:undefined,
        ...(event.fieldProp?{fieldProp:{...event.fieldProp,phase:event.stageId}}:{}),
        ...(visitor?{pokemon:[{id:visitor.图鉴编号,uid:visitor.uid,name:visitor.昵称,shiny:visitor.闪光===true,side:'opponent',entryFx:false}]}:!completed&&event.pokemon?.length?{pokemon:event.pokemon.map(mon=>({...mon,entryFx:false}))}:{}),
        choices:[...(visitor?(data.theater?.options||[]).filter(row=>['wild-interact','start-battle','avoid-encounter'].includes(row.id)):[]),
          ...(!authoredInvitation&&(event.status==='available'||event.completionTalkLabel)?[{id:'story-converse',label:event.completionTalkLabel||'和'+event.speaker+'继续交谈',payload:{eventId:event.id}}]:[]),
          ...(completed||authoredInvitation?[]:(event.openQuestions||[]).slice(0,1).map(text=>({id:'story-converse',label:text,payload:{eventId:event.id},playerText:`我问${event.speaker}：“${text}”`})) ),
          ...(completed?[]:(event.choices||[]).map(choice=>({id:action,label:choice.label,enabled:choice.enabled,reason:choice.reason,rewardPreview:choice.rewardPreview,payload:{eventId:event.id,...choice.payload,choiceId:choice.id},immediate:true})))]};
    }
    if(action==='campaign-prologue'&&data.world?.地图?.节点==='pallet'&&data.world?.训练家?.徽章?.length){
      const offer=data.theater?.options?.find(row=>row.id===action);
      return offer?{id:'campaign-lab-pickup',kind:'clue',summary:offer.label,speaker:'大木博士',portraitId:'oak',sceneTag:'oak-lab',musicEvent:'oakSpeaks',
        text:'你的球盒看着旧了不少呀。出发时给你留的两瓶伤药还在抽屉里，今天可记得带上。',
        choices:[{...offer,label:'收好伤药',immediate:true}]}:null;
    }
    const scene=data?.campaign?.context?.scene;
    if(!scene)return null;
    const prologue=action==='campaign-prologue',target=prologue?{prologue:true}:{chapterId:payload.chapterId};
    if(!prologue&&scene.id!==payload.chapterId)return null;
    const nearby=['pallet','route1'].includes(data.world?.地图?.节点);
    const canTalk=!prologue||nearby;
    const speakers=scene.speakers||[];
    const lines=scene.stageLines?.length?scene.stageLines:[{speaker:scene.actor?.name,portraitId:scene.actor?.portraitId,text:scene.summary||scene.trigger}];
    const questions=(scene.openQuestions||[]).slice(0,2).map(text=>({id:'story-converse',label:text,payload:target,playerText:`我问${scene.actor?.name||'对方'}：“${text}”`}));
    return {id:prologue?'campaign-prologue':'campaign:'+scene.id,
      speaker:scene.actor?.name||speakers[0]?.name,portraitId:scene.actor?.portraitId||scene.actor?.id||speakers[0]?.portraitId,
      sceneTag:prologue&&data.world?.地图?.节点==='pallet'?'oak-lab':prologue?undefined:scene.sceneTag,
      musicEvent:scene.musicEvent,text:scene.summary||scene.trigger,summary:scene.title,kind:'promise',lines,
      choices:[...(canTalk?[{id:'story-converse',label:'继续这段交谈',payload:target},...questions]:[]),...(prologue?[{id:action,label:'把博士的伤药收进背包',payload,rewardPreview:scene.rewardPreview,immediate:true}]:(scene.choices||[]).map(choice=>({id:action,label:choice.label+(choice.tradeoff?' · '+choice.tradeoff:''),payload:{chapterId:scene.id,choiceId:choice.id},rewardPreview:choice.rewardPreview,immediate:true})))]};
  }
  function storyEventReceipt(data,eventId,label){
    const event=data?.storyEvents?.events?.find(row=>row.id===eventId);
    const next=event?storyService(data,'kanto-story-event',{eventId}):null;
    const raw=String(data?.world?.剧情?.剧场?.对白||'');
    const prefix=event?.speaker&&event.speaker+'：';
    const receipt=(prefix&&raw.startsWith(prefix)?raw.slice(prefix.length):raw)||next?.text||label;
    const match=eventId?.startsWith('nessa-')&&receipt.match(/^([^“”]*)“([^“”]+)”([^“”]*)$/u);
    const spoken=data?.storyEvents?.questReceipt;
    const lines=match?[
      ...(match[1].trim()?[{speaker:'',text:match[1].trim().replace(/：$/u,'。')}]:[]),
      {speaker:event?.speaker||'露璃娜',portraitId:event?.portraitId||'nessa',emotion:'关心',outfitKey:'pose-harbor-tide',text:match[2]},
      ...(match[3].trim()?[{speaker:'',text:match[3].trim()}]:[])
    ]:spoken?.eventId===eventId?[
      {speaker:spoken.speaker,portraitId:spoken.portraitId,narration:raw.replace(/^[^：]+：/u,''),text:spoken.text}
    ]:[{speaker:'',text:receipt}];
    if(event?.endingReply)lines.push({speaker:event.speaker,portraitId:event.portraitId,text:event.endingReply});
    const journey=data?.storyEvents?.journey||[];
    const questDialogue=event?.questFollowup||journey.some(row=>row.id===eventId&&row.questFollowup);
    const onward=journey.find(row=>!row.completed&&((row.id===eventId&&!row.local)||row.after?.includes(eventId)));
    if(onward)lines.push({speaker:'',text:onward.text+'。'});
    if(event?.status==='available'&&next){
      if(next.lines?.length)lines.push(...next.lines);
      else if(next.text&&next.text!==receipt)lines.push({speaker:'',text:next.text});
    }
    const continueHere=onward?.local?[{id:'kanto-story-event',label:'见'+onward.actor,payload:{eventId:onward.id}}]:[];
    return {...next,id:'kanto-story-event:'+eventId,questDialogue,sceneTag:next?.sceneTag||data?.world?.剧情?.剧场?.sceneTag,summary:next?.summary||spoken?.title||label,
      kind:['available','deferred'].includes(event?.status)||onward?'clue':'complete',text:receipt,lines,
      choices:[...(next?.choices||[]),...continueHere]};
  }
  function stageQuestion(label,playerText){
    return {id:'story-question',label,playerText};
  }
  const ENCOUNTER_STYLE=`
.kanto-encounter{position:relative;box-sizing:border-box;margin:0 auto;width:min(100%,660px);max-height:min(80dvh,600px);overflow:auto;background:#ffffff;color:#171921;border:1px solid #20232b;border-radius:2px 16px 2px 2px;padding:clamp(14px,2vw,24px);text-align:left;box-shadow:0 4px 20px #172f3922}
.kanto-encounter header{display:flex;align-items:center;gap:13px;margin-bottom:10px}
.kanto-encounter img{width:58px;height:58px;object-fit:contain;background:#edf0f4;border-radius:50%}
.kanto-encounter label{font:700 clamp(18px,2.2vw,24px)/1.35 system-ui;color:#171921}
.kanto-encounter p{margin:3px 0;font:14px/1.45 system-ui;color:#4b5564}
.kanto-encounter .kanto-encounter-inspire{background:transparent;border:0;border-bottom:1px dotted currentColor;padding:4px 0;color:#88313e;font:600 13px/1.3 system-ui;cursor:pointer}
.kanto-encounter textarea{display:block;box-sizing:border-box;width:100%;min-height:84px;max-height:26dvh;resize:vertical;font:16px/1.6 system-ui;color:#1c2029;background:#f6f7fa;border:1px solid #9aa4ae;border-radius:6px;padding:9px 12px}
.kanto-encounter textarea:focus{outline:2px solid #202633;outline-offset:1px}
.kanto-encounter footer{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px}
.kanto-encounter footer button{font:600 15px/1.3 system-ui;min-height:44px;padding:8px 14px;border:1px solid #aab3bd;border-radius:6px;background:#ffffff;color:#272b34;cursor:pointer}
.kanto-encounter footer button[type=submit]{color:white;background:#191b22;border-color:#191b22}
.kanto-encounter footer button:disabled{opacity:.65}
.kanto-encounter-dock{position:absolute;inset:0;z-index:4;box-sizing:border-box;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;overflow:auto;padding:16px 12px max(16px,env(safe-area-inset-bottom));pointer-events:auto;background:linear-gradient(transparent 40%,#17192144)}
.kanto-encounter-error{box-sizing:border-box;width:min(100%,660px);margin:4px 0 0;background:#fff3dc;color:#792b22;padding:8px 12px;border-radius:6px}
`;
  const encounterExamples={
    1:'我推开温室的门，它正用藤鞭扶起一株倒下的小苗……',
    4:'雨停了，它还缩在站台长椅下，拿尾巴替波波烘干翅膀……',
    7:'码头涨潮时，它把我的鞋推回岸边，又装作什么也没发生……'
  };
  function StarterEncounter({draft,remember,send,back,busy}){
    const name=draft.label.replace(/^选择/,'');
    const [hintIndex,setHintIndex]=useState(0);
    const editor=useRef(null);
    const firstHint={1:'你先看见它，还是先看见从草丛伸出来的藤鞭？',4:'你靠近时，它把尾巴上的火护在身后，还是朝你举了起来？',7:'你蹲下的时候，它从壳里探出头，第一眼看的是什么？'};
    const hints=['你在哪里遇见它？写下它的脾气、习惯，或你对它说的第一句话。',firstHint[draft.payload.id],'它做了哪件小事，让你记住了它的脾气？','你们谁先靠近了半步？对方有什么反应？'];
    return h('form',{className:'kanto-encounter','aria-label':'初遇手记',onSubmit:event=>{
      event.preventDefault();
      const field=event.currentTarget.elements.encounter,text=field.value.trim();
      send(text);
    }},h('style',null,ENCOUNTER_STYLE),
      h('header',null,h('img',{src:ASSET_ROOT+'kanto-ui/partner-'+draft.payload.id+'.webp',alt:''}),
        h('div',null,h('label',{htmlFor:'kanto-encounter-text'},'初遇'+name+'（可选）'),
          h('p',{id:'kanto-encounter-hint','aria-live':'polite'},hints[hintIndex]),
          h('button',{className:'kanto-encounter-inspire',type:'button',disabled:busy,onClick:()=>{
            setHintIndex(n=>n%(hints.length-1)+1);
            editor.current?.focus({preventScroll:true});
          }},hintIndex?'换个角度':'找点灵感'))),
      h('textarea',{id:'kanto-encounter-text',name:'encounter',ref:editor,rows:3,autoFocus:true,maxLength:1200,
        'aria-describedby':'kanto-encounter-hint',placeholder:encounterExamples[draft.payload.id],defaultValue:draft.text,disabled:busy,
        onInput:e=>{e.target.setCustomValidity('');remember(e.target.value);},onKeyDown:e=>e.stopPropagation()}),
      h('footer',null,h('button',{type:'button',onClick:back,disabled:busy},'再看看伙伴'),
        h('button',{type:'submit',disabled:busy},busy?'正在进入剧情…':'开始这段相遇')));
  }
  function starterCard(option, prepare, disabled, image){
    if([1,4,7].includes(Number(option.payload.id))) image=ASSET_ROOT+'kanto-ui/partner-'+option.payload.id+'.webp';
    return h('div',{key:option.payload.id,'data-starter-id':option.payload.id},h('button',{type:'button',className:'kanto-starter','aria-label':option.label,disabled,onClick:()=>prepare(option)},
      h('small',{className:'kanto-dex-number','aria-hidden':true},'No.'+String(option.payload.id).padStart(3,'0')),
      image?h('img',{src:image,alt:''}):null,h('span',null,option.label.replace(/^选择/,'')),h('small',{className:'starter-type'},({1:'草／毒',4:'火',7:'水'})[option.payload.id])),
      h('details',null,h('summary',null,'观察'+option.label.slice(2)),h('p',null,option.inspection)));
  }
  function localQuestStageOptions(data){
    const world=data?.world;
    if(world?.剧情?.初始御三家已选!==true||world.战斗?.状态!=='finished')return [];
    const byQuest=new Map();
    const add=(key,option,actor,title,verb)=>{
      if(!key||byQuest.has(key))return;
      byQuest.set(key,{...option,enabled:true,optional:true,
        label:actor?verb+actor+' · '+title:title});
    };
    for(const row of data.storyEvents?.journey||[]){
      if(!row.questFollowup||!row.local||row.completed)continue;
      add(row.id,{id:'kanto-story-event',payload:{eventId:row.id}},row.actor,row.title,'见');
    }
    const options=(data.theater?.options||[]).filter(option=>option.enabled);
    const stageOption=(option,verb)=>{
      const {questId,deepQuestId,npcName}=option.payload||{},id=deepQuestId||questId;
      const mythic=option.id.startsWith('mythic:');
      const detail=(deepQuestId?data.gadgets?.quests:mythic?data.mythicalQuests?.quests:[])?.find(row=>row.id===id)||option.offer;
      const task=world.任务?.find(row=>row.questId===id||row.id==='deep-quest:'+id);
      const title=detail?.title||task?.标题||option.label;
      add(id,{...option,id:mythic?'mythic-preview':'quest-preview'},detail?.npcName||npcName||task?.委托人,title,verb);
    };
    for(const option of options.filter(option=>claimableQuest(option)||option.id==='deep-quest-advance'))
      stageOption(option,'找');
    for(const field of data.fieldScenes||[]){
      if(field.status!=='active'||!field.choices?.some(choice=>choice.enabled!==false))continue;
      add(field.questId,{id:'quest-scene-open',payload:{sceneId:field.id}},field.speaker,field.title,'找');
    }
    for(const field of data.fieldScenes||[]){
      if(field.status!=='revisit'||!field.choices?.some(choice=>choice.enabled!==false))continue;
      add(field.questId,{id:'quest-scene-open',payload:{sceneId:field.id}},null,field.revisitLabel||'再见'+field.speaker+' · '+field.title);
    }
    for(const option of options.filter(isQuestOffer))stageOption(option,'听');
    return [...byQuest.values()];
  }
  function currentStoryReminders(data,options){
    const available=options.filter(option=>option.enabled!==false);
    const chapter=available.find(option=>option.id==='campaign-choice');
    const prologue=available.find(option=>option.id==='campaign-prologue');
    const earlyPrologue=prologue&&!data.world.训练家?.徽章?.length;
    const availableEvents=new Set(available.filter(option=>option.id==='kanto-story-event').map(option=>option.payload?.eventId));
    const events=(data.storyEvents?.events||[]).filter(event=>event.status==='available'&&availableEvents.has(event.id));
    const current=events.find(event=>event.id===data.storyEvents?.scene?.eventId);
    const storyOptions=[current,...events.filter(event=>event!==current)].filter(Boolean).map(event=>{
      const actor=event.speaker||event.actor?.name;
      return {id:'kanto-story-event',label:actor?actor+' · '+event.title:event.title,payload:{eventId:event.id}};
    });
    const home=data.turn===1&&data.world.剧情?.剧场?.角色!=='mother'&&!events.some(event=>event.id==='mother-window-light')&&
      available.find(option=>option.id==='free-opening'&&option.payload?.step==='home');
    return [chapter,...available.filter(option=>option.id==='rocket-scene'),earlyPrologue&&{...prologue,label:'和大木博士聊聊出发'},home,...storyOptions,!earlyPrologue&&prologue].filter(Boolean);
  }
  function arrivalChoices(data){
    return [...localQuestStageOptions(data).slice(0,2),...roadsideChoices(data)];
  }
  function roadsideChoices(data){
    const theater=data.theater,here=data.world.地图.节点;
    const options=(theater?.options||[]).filter(row=>row.enabled!==false);
    const pick=id=>options.find(row=>row.id===id);
    const walk=theater?.forestJourney?.options||[];
    if(here==='pallet'){
      const ready=data.world.队伍.some(mon=>mon.当前HP>0);
      return [!ready&&pick('heal'),pick('campaign-prologue'),...(ready?walk:[])].filter(Boolean);
    }
    if(here==='viridian')return [pick('heal'),data.shop?.available&&{id:'visit-shop',label:'去商店看看补给'},...walk].filter(Boolean);
    if(here==='route1'||here==='route2')return [...(walk.some(row=>row.id==='forest-journey-observe')?[]:[pick('explore')]),...walk].filter(Boolean);
    if(here==='viridian-forest')return [
      options.find(row=>row.payload?.eventId==='yellow-forest-listening'),
      !data.world.训练家.徽章.length&&(data.world.剧情.森林练习胜场||0)<3&&pick('trainer-battle'),
      options.find(row=>row.id==='travel'&&row.payload.node==='pewter')
    ].filter(Boolean);
    return [];
  }
