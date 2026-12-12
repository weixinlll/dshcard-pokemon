  function NativeSceneHud({stageRoot,menuTarget,stageLeaseBus,stageChoiceBus,onReadLine,encounterEditor,onStorySent,ctx,gameId,data,audio,stageAssets,speciesNames,lease,stageDock,cardPanel,setStageInteractive,mode,scene,retainedScene,serviceScene,lineIndex,onState,onMode,prepare,prepareStageTalk,nextLine,previousLine,closeScene,close,preview,setPreview,confirm,parentBusy,parentError,onRetryRead,assetNotice,notice,actionGroups,questOptions,starters,storyReminders,collapsed=false,onOpen,onOpenSettings,settingsPanel,onStageMusic,onStageScene,invitationScene,onShowResult,resultLabel,waitingForReply,effectsEnabled,reducedEffects}){
    const ui=ctx.tavernUi,[working,setWorking]=useState(false),[error,setError]=useState(''),[selectedUid,setSelectedUid]=useState(''),[questTab,setQuestTab]=useState(null);
    // Tavern can briefly detach the dock while it updates the active stage.
    // The journey menu and cursor belong to this session during that swap.
    const nativeMenu=Boolean(stageDock||lease);
    const [menu,setMenu]=useState(()=>nativeMenu?sessions.get(gameId)?.dockMenu||'':'');
    const navExpanded=menu==='nav',expanded=menu==='actions'&&!(cardPanel&&starters.length);
    const updateMenu=next=>{
      if(nativeMenu)sessions.set(gameId,{...(sessions.get(gameId)||{}),dockMenu:next});
      setMenu(next);
    };
    const setNavExpanded=value=>updateMenu((typeof value==='function'?value(navExpanded):value)?'nav':'');
    const [unavailablePortraits,setUnavailablePortraits]=useState({});
    const [loadedBackdrop,setLoadedBackdrop]=useState('');
    const [freeVisit,setFreeVisit]=useState('');
    const alive=useRef(true),native=useRef(null),lastBackdrop=useRef(null);if(data?.native)native.current=data.native;
    const current=data?{...data,native:data.native||native.current}:null,world=data?.world,battle=data?.battle,busy=working||parentBusy;
    const [writingUid,setWritingUid]=useState(''),[nameOpen,setNameOpen]=useState(false);
    const integrated=Boolean(stageRoot);
    const choosingStarter=mode==='story'&&!scene&&!expanded&&!settingsPanel&&starters.length>0;
    const showLabChoices=integrated&&choosingStarter&&!menuTarget&&!preview&&world?.剧情?.开局地点==='oak-lab';
    const pendingName=mode==='story'?world?.队伍?.find(mon=>mon.待命名):null;
    const openingEncounter=scene?.kind==='entrance'&&world?.遭遇?.训练家==='小茂'&&world?.地图?.节点==='pallet';
    const naturalBattleOffer=invitationScene?.choices.find(option=>option.natural&&option.enabled!==false);
    const battleAhead=mode==='story'&&Boolean(naturalBattleOffer||!collapsed&&(openingEncounter||world?.遭遇?.openingDuel&&pendingName));
    useEffect(()=>{if(battleAhead)prepareBattleFiles();},[battleAhead]);
    const resumeBattle=stageDock&&mode==='story'&&world?.战斗?.状态==='active'&&!battleSurfaces.has(gameId);
    const openingPanel=Boolean(!integrated&&stageDock&&!lease&&!preview&&!expanded&&!settingsPanel&&mode==='story'&&(choosingStarter||pendingName||openingEncounter||resumeBattle));
    const canAdvanceScene=mode==='story'&&Boolean(scene)&&Boolean(scene.more||!scene.choices?.length);
    useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
    const menuContext=useRef({mode,serviceScene});
    useEffect(()=>{
      const previous=menuContext.current;
      menuContext.current={mode,serviceScene};
      if(previous.mode!==mode||previous.serviceScene!==serviceScene)updateMenu('');
    },[mode,serviceScene]);
    const manager=['party','bag','shop','map'].includes(mode);
    const menuLayer=nativeMenu&&!choosingStarter&&!preview&&(navExpanded||expanded||manager||mode==='quests'||settingsPanel);
    const savedDock=stageDock?sessions.get(gameId):null;
    const menuButton=useRef(null),menuContents=useRef(null),readingWindow=useRef(null),choiceFocus=useRef(savedDock?.dockChoice),returnFocus=useRef(savedDock?.dockFocus||'');
    const focusKey=JSON.stringify([scene?.key||scene?.id||scene?.questId,lineIndex]);
    const saveDockFocus=(patch)=>{if(stageDock)sessions.set(gameId,{...(sessions.get(gameId)||{}),...patch});};
    const focusOnReturn=target=>{returnFocus.current=target;saveDockFocus({dockFocus:target});};
    const clickSound=event=>playKantoControl(event,effectsEnabled);
    const changeSound=event=>{if(event.target.matches('input[type=checkbox],select'))playKantoCue('toggle',effectsEnabled);};
    const moveFocus=(event,selector)=>{
      const delta={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[event.key];
      if(!delta||!event.target.matches(selector))return;
      const items=[...event.currentTarget.querySelectorAll(selector)].filter(button=>!button.disabled);
      if(items.length<2)return;
      event.preventDefault();event.stopPropagation();
      items[(items.indexOf(event.target)+delta+items.length)%items.length].focus({preventScroll:true});
      playKantoCue('move',effectsEnabled);
    };
    useEffect(()=>{
      if(navExpanded){menuContents.current?.querySelector('button:not(:disabled)')?.focus({preventScroll:true});return;}
      if(menuLayer||mode!=='story'||preview||!returnFocus.current)return;
      const frame=requestAnimationFrame(()=>{
        const target=returnFocus.current==='scene'&&choiceFocus.current?.key===focusKey
          ?readingWindow.current?.querySelector(`[data-kanto-choice="${choiceFocus.current.index}"]`):null;
        (target||menuButton.current)?.focus({preventScroll:true});
        focusOnReturn('');
      });
      return()=>cancelAnimationFrame(frame);
    },[navExpanded,Boolean(menuLayer),mode,Boolean(preview),focusKey]);
    const managerReturn=useRef(null),wasManaging=useRef(false),stageReturnKey=useRef('');
    useEffect(()=>{
      if(manager&&!wasManaging.current)managerReturn.current?.focus({preventScroll:true});
      wasManaging.current=manager;
    },[manager]);
    useEffect(()=>{
      if(!integrated||manager||settingsPanel||!stageReturnKey.current)return;
      stageRoot.querySelector(`[data-stage-key="${stageReturnKey.current}"]`)?.focus({preventScroll:true});
      stageReturnKey.current='';
    },[manager,Boolean(settingsPanel),integrated,stageRoot]);
    const dismissMenu=()=>{
      if(settingsPanel){onOpenSettings();return;}
      if(mode!=='story'){onMode('story');return;}
      updateMenu('');
    };
    useEffect(()=>{
      if(!menuLayer&&mode!=='quests')return;
      const exit=event=>{
        if(battleSurfaces.has(gameId)||event.key!=='Escape'||event.isComposing)return;
        if(event.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;
        playKantoCue('cancel',effectsEnabled);
        event.preventDefault();event.stopPropagation();dismissMenu();
      };
      window.addEventListener('keydown',exit,true);
      return()=>window.removeEventListener('keydown',exit,true);
    },[menuLayer,mode,Boolean(settingsPanel),onMode,onOpenSettings,effectsEnabled]);
    const menuExitRef=useRef(null);
    useEffect(()=>{if(menuLayer)menuExitRef.current?.focus({preventScroll:true});},[Boolean(menuLayer),mode]);
    const ownsInput=(!integrated&&choosingStarter)||mode!=='story'||Boolean(settingsPanel)||(!collapsed&&Boolean(scene||retainedScene||preview||navExpanded||expanded));
    const hideFigures=mode==='battle'||manager&&!stageDock;
    // Keep the host's final page mounted. This host removes the dock when a
    // presentation switch repaginates that page; the local shield owns input.
    useEffect(()=>{if(!stageDock)setStageInteractive?.(ownsInput,{hideFigures});},[stageDock,setStageInteractive,ownsInput,hideFigures]);
    useEffect(()=>()=>setStageInteractive?.(false),[setStageInteractive]);
    const openingPrompt=choosingStarter?{key:'oak-lab-choice',sceneTag:'oak-lab',kind:'starter',summary:'选择最初的伙伴',
      speaker:'大木博士',text:'想从哪一只说起？我想听听你们是怎么遇见的。',
      lines:[{speaker:'大木博士',text:'我想听听你们是怎么遇见的。',reactions:[{speaker:'小茂',emotion:'joy'}]}],pokemon:[]}:null;
    const resumePrompt=resumeBattle?{key:'resume-battle',summary:'对战暂歇',
      sceneTag:data?.presentation?.scene?.sceneTag,
      text:'进度已保存。准备好后可以继续当前对战。'}:null;
    const selectedScene=openingPanel
      ? openingPrompt||resumePrompt||(scene?{...scene,sceneTag:'oak-lab',
        pokemon:pendingName&&Array.isArray(scene.pokemon)?scene.pokemon.filter(mon=>mon.side!=='opponent'):scene.pokemon}:null)
      : collapsed||mode!=='story'&&!menuLayer?null:scene||retainedScene;
    const stageScene=selectedScene;
    const sceneContribution=nativeServiceContribution(current,stageScene,mode,choosingStarter?0:lineIndex);
    // The host dialogue lease resolves people by name and always uses their default outfit.
    // Use the existing stage reader when the script calls for a different outfit.
    const authoredOutfit=stageScene?.lines?.some(line=>line.outfitKey&&line.outfitKey!=='default');
    const existingStageLease=integrated?stageLeaseBus?.get(gameId):null;
    const canBorrowStage=stageLeaseBus?.attached(gameId)&&(!existingStageLease||existingStageLease.owner===stageLeaseOwner);
    const battleMusicBus=integrated&&mode==='battle'&&stageLeaseBus?.attached(gameId)&&
      (!existingStageLease||[stageLeaseOwner,battleMusicOwner].includes(existingStageLease.owner))?stageLeaseBus:null;
    useEffect(()=>{
      if(!battleMusicBus)return;
      let music;
      const publish=ref=>{
        if(music?.assetId===ref?.assetId&&music!==undefined)return;
        music=ref;
        battleMusicBus.publish(gameId,{owner:battleMusicOwner,scene:{actors:[],lines:[],textbox:false,music:ref}});
      };
      const cue=event=>{if(event.detail?.gameId===gameId)publish(event.detail.ref);};
      window.addEventListener('kanto-battle-music',cue);
      publish(null);
      return()=>{
        window.removeEventListener('kanto-battle-music',cue);
        battleMusicBus.release(gameId,battleMusicOwner);
      };
    },[battleMusicBus,gameId]);
    const sceneLayer=canBorrowStage?stageRoot.querySelector(':scope > .fork-gal-scene'):null;
    const sceneHud=useRef(null);
    const sparkle=stageScene && mode==='story' && !menuLayer && !preview && !reducedEffects
      ? window.KantoAtelier?.sceneProfile(stageScene.questId,stageScene.id,stageScene.contactSpeaker || stageScene.speaker)
      : null;
    useEffect(()=>{
      if(sparkle)return window.KantoAtelier.sceneSpark(sceneLayer || sceneHud.current || stageRoot,sparkle);
    },[sparkle,stageScene?.visitId,sceneLayer,stageRoot]);
    const drawCompanions=Boolean(sceneLayer&&stageAssets?.nativeAssetRoot);
    const borrowedScene=integrated&&canBorrowStage&&scene&&mode==='story'&&!menuLayer&&!preview&&!writingUid&&!(nameOpen&&pendingName)&&
      !authoredOutfit&&(!scene.encounterFx||scene.portraitSpeaker)&&!scene.hall&&!scene.counter&&(scene.questDialogue||scene.questId||scene.lines?.length||scene.speaker)
      ?tavernDialogueScene(scene,sceneContribution,stageDockScene(current,sceneContribution,speciesNames),scene.visitId,drawCompanions):null;
    const nativeSceneChoices=Boolean(borrowedScene&&!scene.trial&&!scene.puzzle);
    const nativeConversation=nativeSceneChoices&&stageRoot.dataset.stageNativeConversation==='1';
    useQuestSpeech(ui,gameId,stageScene,lineIndex,!borrowedScene&&mode==='story'&&!menuLayer&&!preview&&effectsEnabled,current?.native?.cast);
    const scenePlate=taggedStageScenery(stageAssets,stageScene?.sceneryId)||taggedStageScenery(stageAssets,stageScene?.sceneTag);
    const localLandscape=integrated&&stageScene?(scenePlate?.image||
      (stageScene.sceneryId||stageScene.sceneTag?data?.presentation?.scene?.backgroundImage:'')):'';
    const visualUrl=localLandscape?asset(ui,localLandscape,stageAssets):'';
    const trainerEncounter=Boolean(stageScene?.portraitSpeaker);
    const drawLocalCast=integrated&&(trainerEncounter||visualUrl&&loadedBackdrop===visualUrl);
    const candidates=!lease&&(onStageScene||drawLocalCast||authoredOutfit)&&stageScene&&current?.native&&sceneContribution?stageDockPortraits(current,sceneContribution,stageAssets,speciesNames)||[]:[];
    const portraitKey=person=>[stageAssets?.assetRoot,...person.images].join('|');
    const dockPortraits=candidates.filter(person=>unavailablePortraits[person.id]!==portraitKey(person));
    const dockScene=stageScene?stageDockScene(current,sceneContribution,speciesNames):null;
    if(dockScene){
      const drawn=new Set(dockPortraits.map(person=>person.id));
      dockScene.actors=dockScene.actors.filter(({id})=>!drawn.has(id)).map(({id,...actor})=>actor);
    }
    // Keep the authored plate visible while Tavern prepares the same dock scene again.
    const localBackdrop=integrated?visualUrl:stageDock&&!lease&&dockScene?.actors.length===0&&scenePlate?asset(ui,scenePlate.image,stageAssets):'';
    const dockSceneKey=JSON.stringify(dockScene);
    useEffect(()=>{if(!lease)onStageScene?.(dockScene);},[lease,onStageScene,dockSceneKey]);
    useEffect(()=>()=>onStageScene?.(null),[onStageScene]);
    const localTrack=stageScene?storyTrack(data,audio,stageScene):null;
    const battleOwnsMusic=mode==='battle'||battleSurfaces.has(gameId);
    const stageMusicRef=battleOwnsMusic?BATTLE_STAGE_HOLD:localTrack?{packId:BATTLE_STAGE_HOLD.packId,kind:'music',assetId:'story-'+localTrack.id}:null;
    useEffect(()=>{
      if(lease||!onStageMusic)return;
      onStageMusic(stageMusicRef,{loop:true});
      return()=>onStageMusic(null);
    },[lease,onStageMusic,stageMusicRef?.assetId]);
    const contribution=mode==='battle'?{...sceneContribution,interactive:true,captureWheel:true,presentation:'battle',...(lastBackdrop.current?{backgroundRef:lastBackdrop.current}:{}),dialogue:null,musicRef:BATTLE_STAGE_HOLD,musicLoop:true}:manager?{...sceneContribution,interactive:true,captureWheel:true,presentation:'battle',dialogue:null}:{...sceneContribution,interactive:ownsInput,captureWheel:ownsInput,...(stageMusicRef?{musicRef:stageMusicRef,musicLoop:true}:{})},signature=lease?JSON.stringify(contribution):'';
    useEffect(()=>{if(mode!=='battle')lastBackdrop.current=contribution?.backgroundRef||null;if(lease&&contribution&&Array.isArray(contribution.actors))lease.update(contribution);},[lease,signature]);
    useEffect(()=>{
      if(!lease)return;
      const advance=delta=>{
        if(battleSurfaces.has(gameId)||collapsed||mode!=='story'||busy||settingsPanel||navExpanded)return;
        if(scene){if(delta<0)previousLine?.();else nextLine();}
      };
      nativeDialogueCallbacks.set(gameId,advance);
      return()=>{if(nativeDialogueCallbacks.get(gameId)===advance)nativeDialogueCallbacks.delete(gameId);};
    },[lease,gameId,collapsed,mode,busy,scene,lineIndex,Boolean(settingsPanel),navExpanded]);
    useEffect(()=>{
      if(lease||borrowedScene||collapsed||mode!=='story'||busy||menuLayer||!scene)return;
      const advance=event=>{
        if(battleSurfaces.has(gameId)||event.defaultPrevented||event.repeat||event.altKey||event.ctrlKey||event.metaKey||![' ','Enter','ArrowRight','ArrowLeft'].includes(event.key))return;
        if(event.target?.closest?.('button,a,input,select,textarea,summary,[contenteditable=true]'))return;
        const backwards=event.key==='ArrowLeft';
        if(backwards?!lineIndex:!canAdvanceScene)return;
        event.preventDefault();event.stopPropagation();playKantoCue(backwards?'move':'confirm',effectsEnabled);
        if(backwards)previousLine();else nextLine();
      };
      window.addEventListener('keydown',advance,true);
      return()=>window.removeEventListener('keydown',advance,true);
    },[lease,Boolean(borrowedScene),collapsed,mode,busy,Boolean(menuLayer),canAdvanceScene,lineIndex,scene,effectsEnabled]);
    async function mutate(route,body){
      if(busy||!data?.writable)return false;setWorking(true);setError('');
      try{
        const result=await ui.callHost(PLUGIN+'/'+route,{gameId,...body,...(route==='settings'?{view:'native'}:route==='party'?{view:'native-stage',separateFigures:typeof DecompressionStream==='function'}:{}),turn:data.turn,textVersion:data.textVersion});
        const value=result?.native?await withNativeFigures(ui,gameId,result,'stage'):await readNativeState(ui,gameId,'stage');
        if(alive.current)onState(value);return true;
      }catch(e){if(alive.current)setError(e.message||'操作未完成，请重新读取。');return false;}
      finally{if(alive.current)setWorking(false);}
    }
    const button=(label,click,disabled=false,primary=false,key)=>h('button',{key,type:'button',disabled:busy||disabled,onClick:click,className:primary?'is-primary':undefined},label);
    const previewInfo=world?.战斗?.状态==='pending'?data?.battlePreview:null;
    const lineup=world?.战斗?.状态==='pending'?{...data?.battleLineup,blockedReason:data?.battleLineup?.blockedReason||previewInfo?.blockedReason}:null;
    const closeNaming=()=>{
      setNameOpen(false);
      if(integrated)requestAnimationFrame(()=>stageRoot.querySelector('[data-stage-command="quests"],[data-kanto-section="quests"]')?.focus({preventScroll:true}));
    };
    const finishNaming=async nickname=>{
      const ok=await mutate('party',{operation:nickname?'rename':'keepName',uid:pendingName.uid,nickname});
      if(ok)closeNaming();
      if(ok&&menu==='actions'&&world.遭遇?.openingDuel)updateMenu('');
      return ok;
    };
    const namingForm=pendingName?h(PokemonNamingForm,{key:pendingName.uid,R,mon:pendingName,busy:busy||!data?.writable,error,
      onSave:finishNaming,onSkip:()=>finishNaming(),onBack:integrated?closeNaming:undefined}):null;
    const prepDock=!openingPanel&&mode==='story'&&!starters.length&&previewInfo?h('aside',{className:'kanto-prep-dock','aria-label':'赛前情报'},
      (previewInfo.specialRules||[]).map((text,i)=>h('p',{key:i,className:'kanto-prep-special'},'特殊规则：'+text)),
      battlePreviewCard(previewInfo,stageAssets),battleLineupSummary(lineup),namingForm):null;
    const definitions=current?.native?.items||{},party=world?.队伍||[];
    // Learning and evolution use the same authoritative write/refresh path as
    // the other HUD actions. Only the head of each saved learning queue is offered.
    const battleLearning=Boolean(battle&&!battle.ended&&battle.pendingBattleLearning?.length);
    const outsideBattle=world?.战斗?.状态!=='active';
    const hmMoves=new Set(['cut','fly','surf','strength','flash','rocksmash','waterfall']);
    const moveName=(id,entry)=>entry?.自创?.name||current?.native?.moves?.[id]?.name||entry?.名称||entry?.name||id;
    function renderLearning(mon,inBattle=false){
      const move=mon.待学招式?.[0];if(!move)return null;
      const known=mon.招式||[],canLearn=data?.writable&&(inBattle||outsideBattle);
      const choose=slot=>mutate(inBattle?'learn-battle':'learn',{uid:mon.uid,move,slot,...(inBattle?{battleId:battle.id,seq:battle.seq}:{})});
      return h('section',{key:mon.uid+':learn',className:'kanto-scene-row','aria-label':mon.昵称+'的新招式'},
        h('h3',null,mon.昵称+'想学习'+moveName(move)),h('p',null,'选择替换一招，或放弃这次学习。'),
        h('div',{className:'kanto-scene-actions'},Array.from({length:4},(_,index)=>{
          const old=known[index],oldId=typeof old==='string'?old:old?.id;
          return button(`替换 ${index+1} · ${oldId?moveName(oldId,old):'空招式槽'}`,()=>choose(index+1),!canLearn||index>known.length||hmMoves.has(oldId));
        }),button('放弃学习'+moveName(move),()=>choose(0),!canLearn)));
    }
    function renderEvolution(mon){
      const pending=mon.待进化?.[0];if(!pending)return null;
      const returned=data?.tradeEvolution?.candidates?.find(row=>row.uid===mon.uid),target=returned?.branches?.find(row=>row.target===pending.to),
        item=returned?.receipt?.item,itemName=current?.native?.items?.[item]?.name||target?.itemName||item;
      const decide=operation=>mutate('party',{operation,uid:mon.uid,decisionId:pending.id});
      return h('section',{key:mon.uid+':evolve',className:'kanto-scene-row','aria-label':mon.昵称+'的进化'},
        h('h3',null,mon.昵称+'可以进化了'),
        pending.kind==='trade'?h('p',null,'连线回送已完成，回来的仍是同一位伙伴。'+(target?'这次可以进化为'+target.name+'。':'')+(item?'确认进化会消耗它携带的'+itemName+'；取消会保留。':'取消后可以稍后再次请正辉连线。')):null,
        h('div',{className:'kanto-scene-actions'},button('确认进化',()=>decide('evolutionConfirm'),!data?.writable||!outsideBattle,true),
          button('这次不进化',()=>decide('evolutionCancel'),!data?.writable||!outsideBattle)));
    }
    const growthParty=battleLearning?party.filter(mon=>battle.pendingBattleLearning.includes(mon.uid)):outsideBattle?party.filter(mon=>mon.待学招式?.length||mon.待进化?.length):[];
    const learningPanel=(battleLearning||outsideBattle&&['story','party','battle'].includes(mode))&&growthParty.length
      ?h(R.Fragment,null,h('h2',null,battleLearning?'先处理新招式':'伙伴成长'),growthParty.map(mon=>h(R.Fragment,{key:mon.uid},renderLearning(mon,battleLearning),!battleLearning?renderEvolution(mon):null)))
      :battleLearning?h('p',{role:'status'},'正在读取待学招式，请稍候…'):null;
    const pc=world?.电脑||[],storage=current?.native?.storage,canManage=outsideBattle&&data?.writable;
    function renderPartyMon(mon,index,inPc=false,storageOnly=false){
      const held=mon.携带道具,known=mon.招式||[];
      const storageAction=button(inPc?'取回同行队伍':'存入电脑',()=>mutate('box',{uid:mon.uid,direction:inPc?'withdraw':'deposit'}),
        !canManage||!storage?.available||Boolean(mon.待蜕壳)||(inPc?party.length>=6:party.length<=1||pc.length>=(storage?.capacity||420)));
      if(storageOnly)return storageAction;
      return h('article',{key:mon.uid,className:'kanto-scene-row'},
        mon.持有邮件?.message?h('details',null,h('summary',null,'查看携带的信'),h('p',null,mon.持有邮件.message)):null,
        !inPc?renderLearning(mon):null,!inPc?renderEvolution(mon):null,
        h('div',{className:'kanto-scene-actions'},!inPc?button(index===0?'正在领队':'设为领队',()=>mutate('party',{operation:'lead',uid:mon.uid}),index===0||!canManage||mon.当前HP<=0):null,
          !inPc?button('在背包中照料',()=>{setSelectedUid(mon.uid);onMode('bag');}):null,
          held?button(mon.持有邮件?'取下并收好邮件':'取回携带道具',()=>mutate('party',{operation:'take',uid:mon.uid}),!canManage):null,
          storageAction));
    }
    let panel=null;
    if(choosingStarter&&!preview){
      const choose=option=>{if(menu==='actions')updateMenu('');prepare(option);};
      panel=h(R.Fragment,null,cardPanel?null:h('h2',null,'选择最初的伙伴'),h('div',{className:'kanto-scene-actions','aria-label':'选择最初的伙伴'},starters.map(option=>starterCard(option,choose,busy||!data?.writable||!option.enabled,stageAssets?.assetRoot?asset(ui,'assets/pokemon/'+option.payload.id+'.png',stageAssets):undefined))));
    }
    else if(learningPanel&&mode==='story'&&!menuLayer){panel=learningPanel;}
    else if(mode==='story'&&preview){
      panel=encounterEditor||h(R.Fragment,null,h('h2',null,preview.label||'继续交谈'),h('textarea',{'aria-label':'你的话',value:preview.text,onChange:e=>setPreview({...preview,text:e.target.value})}),h('div',{className:'kanto-scene-actions'},button('发送并继续剧情',confirm,!data?.writable||!preview.text.trim(),true),button('取消',()=>setPreview(null))));
    }else if(mode==='story'&&scene&&!menuLayer){
      const fieldDetail=!nativeSceneChoices&&!scene.more&&scene.fieldProp?.detail;
      const objective=!nativeSceneChoices&&scene.mythicQuestId&&scene.objective;
      // Older Tavern versions lease the dialogue but do not render its commands.
      const localChoices=!nativeConversation&&!scene.more&&!scene.counter?scene.choices:[];
      const hasSceneControls=Boolean(scene.trial||scene.puzzle||fieldDetail||objective||localChoices?.length);
      panel=!hasSceneControls?null:h(R.Fragment,null,
        objective?h('p',{className:'kanto-mythic-objective'},objective):null,
        scene.puzzle?h(NativePuzzleBoard,{puzzle:scene.puzzle}):null,
        fieldDetail?h('details',{className:'kanto-field-clue'},h('summary',null,'查看'+scene.fieldProp.name),h('p',null,fieldDetail)):null,
        scene.trial?h(TrailTrialActions,{scene,busy:busy||!data?.writable,prepare,ui,stageAssets}):localChoices?.length?h('div',{className:'kanto-scene-actions'},localChoices.map((option,i)=>h('div',{key:i,className:'kanto-scene-choice'},h('button',{type:'button','data-kanto-choice':i+1,'aria-label':option.label,'data-kanto-sound':'choice',disabled:busy||option.enabled===false,title:option.reason||'',onClick:()=>prepare(option)},option.label),option.enabled===false&&option.reason?h('small',null,option.reason):null))):null,
        localChoices?.some(option=>option.id==='quest-scene-act')?h(FieldResponse,{key:scene.id+':'+scene.revision,scene,busy:busy||!data?.writable,submit:prepare}):null);
    }else if(mode==='party'){
      panel=!world?h('p',{role:'status'},'正在读取伙伴资料…'):h(NativeCompanionPanel,{R,party,pc,selectedUid,onSelect:setSelectedUid,native:{...current?.native,hall:world.剧情?.殿堂记录,canManage},definitions,assetUrl:(mon,hero)=>asset(ui,`assets/pokemon/${mon.闪光===true?'shiny/':''}${mon.图鉴编号}.png`,stageAssets),mutate,busy,renderActions:renderPartyMon,
        renderBondActions:(mon,inPc)=>h('div',{className:'kanto-scene-actions'},button('和'+mon.昵称+'相处',()=>setWritingUid(mon.uid),inPc||busy||!data?.writable||world.战斗.状态==='active',true),['bond','care','train'].map(action=>button(({bond:'与伙伴互动',care:'照护伙伴',train:'一起训练'})[action],()=>{onMode('story');prepare({id:action,label:({bond:'与伙伴互动',care:'照护伙伴',train:'一起训练'})[action],payload:{uid:mon.uid,mode:({bond:'talk',care:'comfort',train:'practice'})[action]}});},inPc||!canManage||world.战斗.状态!=='finished',false,action)),button('同行露营',()=>{onMode('story');prepare({id:'camp',label:'与伙伴露营',payload:{}});},inPc||!canManage))});
    }else if(mode==='quests'&&!world){
      panel=h('p',{role:'status'},'正在读取委托簿…');
    }else if(mode==='quests'){
      const accepted=(world?.任务||[]).filter(task=>{
        const id=task.questId||String(task.id||'').replace(/^(?:npc-quest:|deep-quest:|mythic:)/,'');
        return Boolean(world?.委托?.记录?.[id]||world?.委托?.深度记录?.[id]||world?.剧情?.幻兽委托?.[id]);
      });
      const activeQuests=accepted.filter(task=>!['已完成','completed'].includes(task.状态||task.status));
      const completedQuests=accepted.filter(task=>['已完成','completed'].includes(task.状态||task.status));
      const guide=data.theater?.guide;
      const localOffers=questOptions.filter(isQuestOffer);
      const readyIds=new Set(questOptions.filter(claimableQuest).map(row=>row.payload?.deepQuestId||row.payload?.questId));
      const selectedTab=questTab||(readyIds.size?'active':localOffers.some(row=>row.enabled!==false)?'local':activeQuests.length?'active':'local');
      const taskId=task=>task.questId||String(task.id||'').replace(/^(?:npc-quest:|deep-quest:|mythic:)/,'');
      const rows=selectedTab==='done'?completedQuests:activeQuests.sort((a,b)=>Number(readyIds.has(taskId(b)))-Number(readyIds.has(taskId(a))));
      const journey=['active','main','done'].includes(selectedTab)
        ? (data.storyEvents?.journey||[]).filter(row=>row.completed===(selectedTab==='done')) : [];
      panel=h(R.Fragment,null,h('header',{className:'kanto-journal-heading'},h('h2',null,'旅行委托簿'),h('span',null,world.地图.地点)),h('nav',{className:'kanto-quest-tabs','aria-label':'委托分类'},[['local','当地委托',localOffers.filter(row=>row.enabled!==false).length],['active','已接取',activeQuests.length],['done','已完成',completedQuests.length],['main','当前旅程',null]].map(([key,label,count])=>h('button',{key,'aria-pressed':selectedTab===key,onClick:()=>setQuestTab(key)},count===null?label:label+' · '+count))),
        selectedTab==='main'?h('section',{className:'kanto-journal-route'},h('strong',null,'关都徽章　'+(world.训练家?.徽章?.length||0)+' / 8'),
          h('div',{className:'kanto-route-ticks','aria-hidden':true},Array.from({length:8},(_,i)=>h('i',{key:i,'data-won':i<(world.训练家?.徽章?.length||0)||undefined}))),
          Object.values(world.剧情?.殿堂记录||{}).map(entry=>h('button',{key:entry.kind,type:'button',onClick:()=>prepare({id:'hall-replay',payload:{kind:entry.kind}})},'重看'+entry.title))):null,
        notice?h('p',{role:'status',className:'kanto-quest-notice'},notice):null,
        journey.map(row=>
          h('article',{key:row.id,className:'kanto-quest-card'},h('header',null,h('h3',null,row.title),!row.completed?h('small',null,row.place+' · '+row.actor):null),
            h('p',null,row.text),
            row.local?h('button',{type:'button',disabled:busy||!data.writable||world.战斗?.状态!=='finished',
              onClick:()=>prepare({id:'kanto-story-event',payload:{eventId:row.id}})},'见'+row.actor):null)),
        selectedTab==='main'&&guide?h('article',{className:'kanto-quest-card'},h('h3',null,guide.title),h('p',null,guide.text),
          guide.action?h('button',{type:'button',disabled:busy||!data.writable||guide.action.enabled===false,onClick:()=>{onMode('story');prepare(guide.action);}},guide.action.label):null,
          guide.action?.reason?h('small',null,guide.action.reason):null,
          world.战斗?.状态==='active'?button('继续战斗',()=>onMode('battle'),!data.writable):null,
          !guide.action&&world.战斗?.状态==='finished'?h('button',{type:'button',onClick:()=>onMode('map')},'查看地图'):null):
        selectedTab==='local'?h(QuestOffers,{data,options:localOffers,busy,prepare}):rows.length?h('div',{className:'kanto-quest-grid'},rows.map(task=>{
          const id=task.questId||String(task.id||'').replace(/^(?:npc-quest:|deep-quest:|mythic:)/,''),deep=String(task.id||'').startsWith('deep-quest:'),mythic=String(task.id||'').startsWith('mythic:');
          const option=questOptions.find(option=>(option.payload?.questId||option.payload?.deepQuestId)===id);
          const label=task.状态||task.status,memories=mythic?data?.mythicalQuests?.quests?.find(quest=>quest.id===id)?.memories||[]:[];
          const duel=task.objective?.kind==='character-duel'&&label!=='已完成';
          const field=data?.fieldScenes?.find(scene=>scene.questId===id&&scene.status!=='completed');
          const visit=Object.values(world.委托?.现场记录||{}).find(record=>record.questId===id&&record.history?.length);
          const actions=visit?.history.filter(entry=>entry.choiceId!=='partner')||[];
          const duelOption=duel&&(option?.id==='quest-duel-battle'||option?.id==='quest-turn-in')
            ? option : duel&&field ? {id:'quest-scene-open',payload:{sceneId:field.id},label:'查看战前约定'} : null;
          const canRebind=duel&&(data?.theater?.options||[]).some(row=>row.id==='quest-duel-rebind'&&row.payload?.questId===id);
          const openDuel=()=>prepare(duelOption.id==='quest-duel-battle'?{id:'quest-preview',payload:{questId:id}}:duelOption);
          return h('article',{key:task.id,className:'kanto-quest-card'},h('header',null,h('h3',null,task.标题||task.name||task.title),h('small',null,readyIds.has(id)?'可交付':label)),
            task.委托人?h('small',null,task.委托人+' · '+(task.委托地点||world.地图.地点)):null,h('p',null,task.描述||task.description),
            actions.length?h('details',{className:'kanto-quest-memory'},h('summary',null,(visit.partner?.name?visit.partner.name+'的现场记录':'现场记录')+' · '+actions.length),
              actions.map(entry=>h('section',{key:entry.stepId},h('p',null,entry.text),entry.reply?h('blockquote',null,entry.reply):null)),
              visit.giftTurn?h('p',null,'已当面收下礼物。'):null):null,
            memories.length?h('details',{className:'kanto-quest-memory'},h('summary',null,'选择记录 · '+memories.length),memories.map(memory=>h('section',{key:memory.stageId},h('p',null,memory.text),memory.reply?h('p',null,memory.reply):null))):null,
            Number.isFinite(task.进度)&&Number.isFinite(task.目标)?h(R.Fragment,null,h('small',null,task.进度+' / '+task.目标),h('progress',{max:task.目标||1,value:task.进度,'aria-label':'完成进度'})):null,
            task.奖励预告?h('small',null,(label==='已完成'?'奖励记录：':'奖励：')+(typeof task.奖励预告==='string'?task.奖励预告:JSON.stringify(task.奖励预告))):null,
            readyIds.has(id)?h('div',{className:'kanto-scene-actions'},button('找委托人交付',()=>prepare({id:mythic?'mythic-preview':'quest-preview',payload:option.payload}),busy||!data.writable,true))
              :duel?(duelOption?h('div',{className:'kanto-scene-actions'},button(canRebind?'更换出战伙伴':duelOption.id==='quest-duel-battle'?'查看开战安排':duelOption.label,openDuel,duelOption.enabled===false&&!canRebind,true),duelOption.reason?h('small',null,duelOption.reason):null)
              :task.委托地点!==world?.地图?.地点?h('small',null,'去'+task.委托地点+'找'+task.委托人+'。'):null)
              :field?h('div',{className:'kanto-scene-actions'},button(field.status==='revisit'?'回去见'+field.speaker:'继续现场 · '+field.title,()=>prepare({id:'quest-scene-open',payload:{sceneId:field.id}}),busy,true))
              :mythic?h('div',{className:'kanto-scene-actions'},button('查看与继续',()=>prepare({id:'mythic-preview',enabled:true,payload:{questId:id}}),world?.战斗?.状态==='active')):String(task.id||'').includes('quest:')?h('div',{className:'kanto-scene-actions'},button(option?.id==='quest-turn-in'?'返回委托人交付':option?.id==='deep-quest-claim'?'完成并领取':'查看与继续',()=>prepare({...option,id:'quest-preview',enabled:true,payload:deep?{deepQuestId:id}:{questId:id}}),world?.战斗?.状态!=='finished')):null);
        })):journey.length||selectedTab==='main'&&guide?null:h('p',{className:'kanto-quest-empty'},selectedTab==='done'?'还没有完成的委托。':selectedTab==='main'?'当前没有待推进的旅程。':'还没有已接取的委托。'));
    }else if(mode==='story'&&(expanded||(cardPanel&&data&&!settingsPanel)||starters.length)){
      const selectAction=option=>{updateMenu('');prepare(option);};
      const hasBattle=['pending','active'].includes(world?.战斗?.状态);
      panel=h(R.Fragment,null,h('h2',null,'旅途行动'),
        world?.剧情?.初始御三家已选&&world.队伍?.length&&world.战斗?.状态!=='active'?button('和伙伴相处',()=>setWritingUid(world.队伍[0].uid),busy||!data?.writable,true):null,
        onShowResult?button(resultLabel,()=>{updateMenu('');onShowResult();},busy,true):null,
        !starters.length&&hasBattle?button(world.战斗.状态==='active'?'继续战斗':'进入对战',()=>onMode('battle'),busy||!data?.writable||Boolean(lineup?.blockedReason),true):naturalBattleOffer?button('接受剧情对战',()=>selectAction(naturalBattleOffer),busy||!data?.writable,true):null,
        prepDock,starters.length?h('div',{className:'kanto-scene-actions'},starters.map(option=>h('button',{key:option.payload.id,disabled:busy||!data?.writable||!option.enabled,onClick:()=>selectAction(option)},option.label))):null,actionGroups.map(group=>h('section',{key:group.id},h('h3',null,group.label),h('div',{className:'kanto-scene-actions'},group.options.filter(option=>option.enabled!==false&&!(hasBattle&&option.id==='start-battle')).map((option,i)=>h('button',{key:i,disabled:busy||!data?.writable,onClick:()=>selectAction(option)},option.label))))));
    }
    const leaveWriting=()=>setWritingUid('');
    const freeInput=()=>{
      closeScene();
      const reopen=(retries=60)=>{
        if(!stageRoot?.isConnected||ui.getCurrentGameId?.()!==gameId)return;
        const trigger=stageRoot.querySelector('.fork-gal-endpanel:not([data-hidden]) [data-action="free"]');
        if(trigger&&!trigger.disabled&&trigger.getClientRects().length&&getComputedStyle(trigger).visibility==='visible')trigger.click();
        else if(retries)requestAnimationFrame(()=>reopen(retries-1));
      };
      requestAnimationFrame(()=>reopen());
    };
    const place=data?.presentation?.scene,savedOpening=world?.剧情?.剧场;
    const openingBackdrop=integrated&&stageAssets?.assetRoot&&world?.剧情?.开局模式==='free-stage'&&world?.剧情?.初始御三家已选!==true&&
      place?.node==='pallet'&&(place.sceneTag==='oak-lab'||savedOpening?.最近动作==='free-opening')&&
      asset(ui,place.sceneryImage||place.backgroundImage,stageAssets);
    const storyLayer=integrated&&mode==='story'&&!scene&&!preview&&!settingsPanel&&!waitingForReply&&
      data?.turn===Number(stageRoot.dataset.forkStageTurn)&&stageAssets?.assetRoot&&
      stageRoot.querySelector(':scope > .fork-gal-scene');
    const labPortraits=useMemo(()=>{
      if(!openingBackdrop||place?.sceneTag!=='oak-lab'||!current?.native?.cast)return [];
      const oak=current.native.cast.find(row=>row.trainerId==='oak');
      return oak?stageDockPortraits(current,{actors:[{instanceId:oak.actorKey,outfitKey:oak.defaultOutfitKey,x:.19}]},stageAssets,speciesNames)||[]:[];
    },[openingBackdrop,place?.sceneTag,current?.native,stageAssets,speciesNames]);
    const storyBackdrop=storyLayer&&!openingBackdrop&&asset(ui,place?.sceneryImage||place?.backgroundImage,stageAssets);
    const invitationCast=useMemo(()=>{
      if(!storyLayer||!invitationScene||!current?.native)return [];
      const contribution=nativeServiceContribution(current,invitationScene,'story');
      const portraits=stageDockPortraits(current,contribution,stageAssets,speciesNames)||[];
      let slot=0;
      return portraits.map(person=>({...person,x:person.pokemon?(slot++===0?.76:.89):.24}));
    },[storyLayer,invitationScene,data,stageAssets,speciesNames]);
    const stageExtras=integrated&&mode==='story'&&!settingsPanel&&!preview&&!scene&&!writingUid&&!(nameOpen&&pendingName)?
      h(R.Fragment,null,openingBackdrop?createPortal(labPortraits.length?h('div',{className:'kanto-opening-lab'},
        h('img',{className:'kanto-dock-backdrop',src:openingBackdrop,alt:''}),
        h('div',{className:'kanto-dock-cast'},labPortraits.map((person,index)=>h(StageDockPortrait,{key:person.id,person,index,total:labPortraits.length})))):
        h('img',{className:'kanto-opening-backdrop',src:openingBackdrop,alt:'',onError:event=>{event.currentTarget.hidden=true;}}),stageRoot):null,
      storyLayer&&(storyBackdrop||invitationCast.length)?createPortal(h('div',{className:'kanto-lease-standby kanto-story-standby'},
        storyBackdrop?h('img',{className:'kanto-dock-backdrop',src:storyBackdrop,alt:'',draggable:false}):null,
        h('div',{className:'kanto-dock-cast'},invitationCast.map((person,index)=>h(StageDockPortrait,{key:person.id,person,index,total:invitationCast.length})))),storyLayer):null,
      h(StageOptions,{key:gameId,target:menuTarget,choiceBus:stageChoiceBus,groups:actionGroups,starters,storyReminders,resultLabel,onShowResult,world,gameId,ctx,stageRoot,data,assets:stageAssets,
        onTool:key=>{stageReturnKey.current=key;if(key==='settings')onOpenSettings();else onMode(key);},
        partner:world?.战斗?.状态!=='active'?world?.队伍?.[0]:null,onWrite:()=>setWritingUid(world.队伍[0].uid),
        canName:Boolean(pendingName),onName:()=>setNameOpen(true),prepare,busy:busy||!data?.writable,
        activeBattle:world?.战斗?.状态==='active',onBattle:()=>onMode('battle')}),
      showLabChoices?h('section',{className:'kanto-lab-choices','aria-label':'选择最初的伙伴',onClick:stopStageClick},
        starters.map(option=>starterCard(option,prepare,busy||!data.writable||!option.enabled)),
        (error||parentError)&&h('p',{role:'alert'},error||parentError)):null):null;
    if(writingUid)return h('div',{className:'kanto-writing-layer','data-kanto-input-owner':true},h(CompanionPage,{ctx,gameId,initialUid:writingUid,close:leaveWriting,onSent:()=>{leaveWriting();closeScene?.();if(onStorySent)onStorySent();else close?.();}}));
    if(integrated&&nameOpen&&pendingName)return h('div',{className:'kanto-encounter-dock','data-kanto-input-owner':true},
      h('style',null,ENCOUNTER_STYLE),namingForm);
    if(mode==='battle')return h('div',{className:'kanto-scene-hud','data-kanto-native-scene':true,'data-kanto-input-owner':true,'data-mode':'battle',onWheel:event=>event.stopPropagation()},h('style',null,NATIVE_SCENE_HUD_CSS+STAGE_ATLAS_CSS),h(DedicatedBattleSurface,{ctx,gameId,inline:true,initialState:data?.status==='active'&&(data.items||data.extraItems)&&data.battle?.sides?data:undefined,managedMusic:Boolean(battleMusicBus||lease||onStageMusic),close:()=>onMode('story')}));
    const forest=mode==='map'?data?.theater?.forestJourney:null;
    const workspace=manager?h('section',{className:'kanto-workspace'+(integrated?' kanto-stage-fullscreen':stageDock?' kanto-stage-drawer':''),'data-kanto-native-scene':!stageDock||undefined,'data-kanto-input-owner':!stageDock||undefined,'data-mode':mode,role:integrated?'dialog':undefined,'aria-modal':integrated||undefined,'aria-label':stageModes[mode]||'友好商店',onClickCapture:stageDock?undefined:clickSound,onChangeCapture:stageDock?undefined:changeSound,onWheel:e=>e.stopPropagation()},!stageDock?h('style',null,NATIVE_SCENE_HUD_CSS+NATIVE_WORKSPACE_CSS+STAGE_ATLAS_CSS):null,
      h('header',{className:'kanto-workspace-header'},h('strong',null,world?.地图?.地点||'关都旅程'),h('nav',{'aria-label':'旅程功能'},['party','bag','map'].map(key=>h('button',{key,'aria-current':mode===key?'page':undefined,'data-kanto-sound':'open',onClick:()=>onMode(key)},stageModes[key]))),h('button',{type:'button',ref:managerReturn,'data-kanto-sound':'close',onClick:()=>onMode('story')},'返回舞台')),
      h('div',{className:'kanto-workspace-content'+(forest?' has-route-preview':'')},
        forest?h('details',{className:'kanto-forest-preview'},h('summary',null,'常青森林路线'),h('p',null,forest.route.join(' → ')),h('p',null,forest.detail),
          h('div',{className:'kanto-scene-actions'},forest.options.map(option=>h('button',{key:option.id,type:'button',disabled:busy||!data?.writable,onClick:()=>prepare(option)},option.label)))):null,
        ['bag','map','shop'].includes(mode)?h(BattleFrame,{key:mode,ctx,gameId,mode,inline:true,management:true,stageDrawer:stageDock&&!integrated,musicManaged:true,effectsEnabled,reducedEffects,targetUid:selectedUid,onReturn:()=>onMode('story'),onChange:onMode,onPrepare:prepare,onRefresh:()=>refreshStage(gameId)}):h('div',{className:'kanto-workspace-page'},panel,error||parentError?h('p',{role:'alert'},error||parentError):null))):null;
    if(encounterEditor)return h('div',{className:'kanto-encounter-dock','data-kanto-input-owner':true,onClick:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation()},
      encounterEditor,parentError?h('p',{className:'kanto-encounter-error',role:'alert'},parentError):null);
    const fieldReply=nativeSceneChoices&&scene.choices?.find(option=>option.id==='quest-scene-act'&&option.enabled!==false);
    const sceneOptions=nativeSceneChoices?[...(scene.choices||[]),...(scene.fieldTalk?[scene.fieldTalk]:[])]:[];
    const talkOption=nativeConversation&&sceneOptions.find(option=>option.id==='story-converse'&&!option.playerText&&option.enabled!==false);
    const talkSpeaker=scene?.contactSpeaker||scene?.speaker;
    const talkPlaceholder=talkSpeaker?'对'+talkSpeaker+'说点什么…':'你想说什么？';
    const sceneReturn=integrated&&scene&&mode==='story'&&!menuLayer&&!preview?h('div',{className:'kanto-stage-tools kanto-stage-return'},
      h('button',{type:'button','data-kanto-scene-exit':'','aria-label':'返回舞台','aria-keyshortcuts':'Escape',title:'返回舞台（Esc）',disabled:busy,
        onClick:event=>{event.stopPropagation();closeScene();}},h(NativeMenuIcon,{kind:'back'}))):null;
    const nativeCommands=nativeConversation?{
      rows:sceneOptions.filter(option=>option!==talkOption||fieldReply).map(option=>({
        id:stageOptionKey(option),label:option.label,reason:option.reason,
        disabled:busy||option.enabled===false,run:()=>prepare(option),
        ...(option.id==='story-converse'?{input:{text:option.playerText,placeholder:talkPlaceholder,prepare:text=>prepareStageTalk(option,text)}}:{}),
      })),
      error:error||parentError,onSent:closeScene,
      ...(fieldReply?{placeholder:'用一句话说你要怎么做',submitText:response=>prepare({
        id:'quest-scene-act',payload:{sceneId:fieldReply.payload.sceneId,revision:fieldReply.payload.revision,partnerUid:fieldReply.payload.partnerUid,response:response.slice(0,160)},
      },{reportFailure:true})}:talkOption?{placeholder:talkPlaceholder,prepareText:text=>prepareStageTalk(talkOption,text)}:{}),
    }:null;
    if(borrowedScene){
      const stagePortraits=stageDockPortraits(current,sceneContribution,stageAssets,speciesNames)||[];
      const companions=drawCompanions?stagePortraits.filter(person=>person.pokemon):[];
      const standby=sceneLayer&&!sceneLayer.hasAttribute('data-canvas-ready');
      const writing=freeVisit===scene.visitId;
      const blocked=sceneOptions.filter(option=>option.enabled===false&&option.reason);
      if(nativeConversation&&!writing){
        const enabled=sceneOptions.filter(option=>option.enabled!==false);
        borrowedScene.choices=enabled.map(option=>({id:stageOptionKey(option),label:option.label}));
        borrowedScene.onChoice=id=>{
          const selected=enabled.find(option=>stageOptionKey(option)===id);
          if(selected&&!busy)return prepare(selected);
        };
      }
      if(writing){
        borrowedScene.input={key:freeVisit,placeholder:'你想怎么做？',submitLabel:'发送',
          actions:[{id:'back',label:'继续阅读',onSelect:()=>setFreeVisit('')}],
          onSubmit:text=>confirm(undefined,{free:true,text:text.trim(),label:'自由输入'})};
      }
      const leaseControls=panel||((fieldReply||blocked.length)?h(R.Fragment,null,
        blocked.length?h('details',{className:'kanto-native-unavailable'},h('summary',null,'暂不可选'),
          h('ul',null,blocked.map(option=>h('li',{key:stageOptionKey(option)},option.label+'：'+option.reason)))):null,
        fieldReply?h('details',{className:'kanto-native-unavailable'},h('summary',null,'自己说出做法'),
          h(FieldResponse,{key:scene.id+':'+scene.revision,scene:{...scene,fieldTalk:null},busy:busy||!data?.writable,submit:prepare})):null):null);
      return h(R.Fragment,null,
      sceneReturn,
      h(TavernSceneLease,{bus:stageLeaseBus,gameId,scene:borrowedScene,hud:{lines:borrowedScene.lines,
        title:scene.title||scene.summary||'旅途对白',controls:writing?null:leaseControls,error:error||parentError,onReadLine,
        onFree:writing?null:typeof ui.submitInput==='function'?()=>setFreeVisit(scene.visitId):freeInput,nativeCommands}}),
      sceneLayer&&(standby||companions.length)?createPortal(h(R.Fragment,null,
        standby?h('div',{className:'kanto-lease-standby'},
          localBackdrop?h('img',{className:'kanto-dock-backdrop',src:localBackdrop,alt:'',draggable:false}):null,
          h('div',{className:'kanto-dock-cast'},stagePortraits.filter(person=>!drawCompanions||!person.pokemon)
            .map((person,index,cast)=>h(StageDockPortrait,{key:person.id,person,index,total:cast.length})))):null,
        companions.length?h('div',{className:'kanto-dock-cast kanto-lease-companions'},
          companions.map((person,index)=>h(StageDockPortrait,{key:person.id,person,index,total:companions.length,leaseCompanion:true}))):null),sceneLayer):null,
      h('div',{className:'kanto-scene-hud','data-kanto-lease-props':true},h('style',null,NATIVE_SCENE_HUD_CSS+STAGE_ATLAS_CSS),
        h(StageLighting,{scene:stageScene,ui,assets:stageAssets}),
        stageScene.fieldProp?h('div',{className:'kanto-stage-prop','data-stage-prop':stageScene.fieldProp.kind},
          h(FieldProp,{prop:stageScene.fieldProp,caption:!nativeSceneChoices,duckUrl:stageScene.fieldProp.kind==='buoy'&&stageScene.fieldProp.cue==='action-b'?asset(ui,'assets/pokemon/54.png',stageAssets):undefined})):null));
    }
    if(manager&&!stageDock)return workspace;
    const sentNotice=waitingForReply?h('span',{role:'status'},'已发送，等待剧情回应…'):null;
    if(nativeMenu&&collapsed&&!openingPanel&&!settingsPanel&&!manager&&!expanded&&mode==='story'&&!preview){
      return h('div',{className:'kanto-scene-hud','data-kanto-native-scene':true,'data-kanto-passive':true},
        stageExtras,sentNotice||assetNotice||parentError?h('div',{className:'kanto-scene-nav'},h('style',null,NATIVE_SCENE_HUD_CSS),sentNotice,assetNotice,parentError?h('span',{role:'alert'},parentError,onRetryRead?button('重新读取',onRetryRead):null):null):null);
    }
    const localLine=!menuLayer&&!lease&&!preview&&stageScene&&(stageScene.text||stageScene.narration);
    const openingContent=openingPanel
      ? choosingStarter?h('div',{className:'kanto-opening-choices','data-starter-picker':true},panel)
        : resumeBattle?h('div',{className:'kanto-opening-actions'},button('继续战斗',()=>onMode('battle'),!data?.writable,true))
        : pendingName?namingForm
        : panel?h('div',{className:'kanto-opening-actions kanto-field-controls'},panel):null
      : null;
    const fieldControls=!openingPanel&&mode==='story'&&scene&&!preview&&!menuLayer&&panel;
    const centeredChoices=integrated&&localLine&&fieldControls&&!stageScene.facilityId&&!stageScene.trial&&!stageScene.puzzle;
    const canContinue=Boolean(stageScene&&(stageScene.more||!stageScene.choices?.length));
    return h('div',{ref:sceneHud,className:'kanto-scene-hud','data-mode':mode,'data-kanto-allow-menu':nativeMenu&&mode==='story'&&!busy&&!preview&&!settingsPanel&&!menuLayer&&!pendingName||undefined,'data-settings-open':settingsPanel?true:undefined,'data-kanto-native-scene':true,'data-kanto-input-owner':ownsInput||undefined,'data-kanto-menu-layer':menuLayer?true:undefined,'data-kanto-conversation-menu':menuLayer&&!stageScene&&data?.storyConversation?.actor?true:undefined,'data-kanto-local-line':localLine||openingPanel?true:undefined,'data-kanto-opening':openingPanel||undefined,'data-kanto-reduced':reducedEffects||undefined,onClickCapture:clickSound,onChangeCapture:changeSound,onClick:event=>event.stopPropagation(),onWheel:ownsInput?event=>event.stopPropagation():undefined},h('style',null,NATIVE_SCENE_HUD_CSS+(mode==='quests'||manager?NATIVE_WORKSPACE_CSS:'')+(menuLayer?STAGE_DRAWER_CSS:'')+STAGE_ATLAS_CSS),
      localBackdrop?h('img',{key:localBackdrop,className:'kanto-dock-backdrop',src:localBackdrop,alt:'',draggable:false,fetchPriority:'high',
        style:{visibility:loadedBackdrop===localBackdrop?'visible':'hidden'},onLoad:()=>setLoadedBackdrop(localBackdrop),onError:()=>setLoadedBackdrop('')}):null,
      mode==='story'&&!menuLayer&&!preview?h(StageLighting,{scene:stageScene,ui,assets:stageAssets}):null,
      stageScene?.safariStatus&&!menuLayer?h('div',{className:'kanto-safari-status',role:'status','aria-label':'狩猎状态'},
        h('span',null,stageScene.safariStatus.area),h('span',null,`剩余 ${stageScene.safariStatus.steps} 步`),h('span',null,`狩猎球 ${stageScene.safariStatus.balls}`)):null,
      dockPortraits.length&&!stageScene?.hall?h('div',{className:'kanto-dock-cast'},dockPortraits.map((person,index)=>h(StageDockPortrait,{key:person.id,person,index,total:dockPortraits.length,onUnavailable:()=>setUnavailablePortraits(previous=>({...previous,[person.id]:portraitKey(person)}))}))):null,
      !lease&&ownsInput?canAdvanceScene&&!menuLayer?h('button',{className:'kanto-scene-tap',type:'button','aria-label':'点击画面继续','data-kanto-sound':'confirm',tabIndex:-1,onClick:event=>{event.stopPropagation();nextLine();}}):h('div',{className:'kanto-stage-input-shield','aria-hidden':true,onClick:menuLayer?dismissMenu:undefined}):null,
      stageExtras,sceneReturn,settingsPanel,workspace,
      stageScene?.fieldProp?h('div',{className:'kanto-stage-prop','data-stage-prop':stageScene.fieldProp.kind,key:stageScene.fieldProp.kind+':'+stageScene.fieldProp.cue},h(FieldProp,{prop:stageScene.fieldProp,
        duckUrl:stageScene.fieldProp.kind==='buoy'&&stageScene.fieldProp.cue==='action-b'?asset(ctx.tavernUi,'assets/pokemon/54.png',stageAssets):undefined})):null,
      localLine||fieldControls||openingPanel?h('section',{className:'kanto-scene-stack','data-host-line':lease||undefined,'aria-label':'旅程操作',ref:readingWindow,onKeyDown:event=>moveFocus(event,'[data-kanto-choice]'),onFocusCapture:event=>{
        if(!event.target.dataset.kantoChoice)return;
        choiceFocus.current={key:focusKey,index:event.target.dataset.kantoChoice};
        saveDockFocus({dockChoice:choiceFocus.current});
      },onWheel:event=>event.stopPropagation()},
        stageScene?.hall&&stageScene.more?h('button',{type:'button',className:'kanto-hall-exit',onClick:closeScene},'收起纪念册'):null,
        fieldControls?h('div',{className:'kanto-scene-panel kanto-field-controls'+(centeredChoices?' kanto-centered-choices':'')},fieldControls):null,
        localLine||openingPanel?h(SceneDialogue,{scene:stageScene||{summary:'给新伙伴起昵称'},paused:Boolean(menuLayer),
          canAdvance:canContinue&&!choosingStarter&&!pendingName&&!resumeBattle,advance:!menuLayer&&canContinue&&!busy?nextLine:undefined},
          stageScene?.counter?h(FacilityCounter,{key:stageScene.facilityId+':'+(stageScene.counter.floor||''),scene:stageScene,busy:busy||!data?.writable,prepare}):null,
          stageScene&&!stageScene.questDialogue&&world?.战斗?.状态==='finished'&&world.战斗.结算故事轮次===data?.turn&&world.队伍?.length&&!menuLayer?h('button',{className:'kanto-aftertalk',type:'button',onClick:event=>{event.stopPropagation();setWritingUid(world.队伍[0].uid);}},'和'+world.队伍[0].昵称+'相处'):null,
          integrated&&stageScene?h('div',{className:'kanto-scene-return'},button('自由输入',freeInput)):null,
          openingContent,
          openingPanel&&busy?h('small',{className:'kanto-opening-status',role:'status'},'正在保存…'):null):null):null,
      !nativeMenu&&!manager?h('nav',{className:'kanto-scene-nav kanto-menu','aria-label':'舞台冒险菜单'},
        mode==='quests'?h('button',{type:'button',className:'kanto-menu-toggle','data-kanto-sound':'close',onClick:()=>{setNavExpanded(false);onMode('story');}},'返回剧情'):h('button',{type:'button',ref:menuButton,className:'kanto-menu-toggle','aria-expanded':navExpanded,'data-kanto-sound':navExpanded?'close':'open',onClick:()=>{focusOnReturn('menu');setNavExpanded(value=>!value);}},navExpanded?'收起菜单':'旅程菜单'),
        h('div',{className:'kanto-menu-content',ref:menuContents,onKeyDown:event=>moveFocus(event,'button'),hidden:!navExpanded||choosingStarter||mode==='quests'},h('strong',null,world?.地图?.地点||'关都旅程'),(data?.theater?.ambient||[]).map((text,i)=>h('p',{key:'ambient-'+i},text)),onShowResult?button(resultLabel,onShowResult,false,true):null,
          mode!=='story'?button('返回剧情',()=>{setNavExpanded(false);onMode('story');}):!starters.length?button('旅途操作',()=>updateMenu('actions')):null,
          mode!=='battle'&&!starters.length?['party','bag','quests','map'].map(key=>h('button',{key,'aria-current':mode===key?'page':undefined,'data-kanto-sound':'open',disabled:busy,onClick:()=>{focusOnReturn('scene');setNavExpanded(false);onMode(key);}},h(NativeMenuIcon,{kind:key}),({party:'伙伴',bag:'背包',quests:'委托',map:'地图'})[key])):null,
          !scene&&mode==='story'&&['pending','active'].includes(world?.战斗?.状态)&&!starters.length?button(world.战斗.状态==='active'?'继续战斗':'进入对战',()=>onMode('battle'),!data?.writable||Boolean(lineup?.blockedReason),true):null,
          data?.trailTrial&&mode==='story'&&world?.战斗?.状态!=='active'?button(trailTrialMenu(data.trailTrial),()=>prepare({id:'field-trial-menu',enabled:true}),!data?.writable):null,onOpenSettings&&mode==='story'?button('对战设置',()=>{setNavExpanded(false);onOpenSettings();},!data):null,
          !lease&&lineIndex>0&&stageScene?.lines?.length?h('details',{className:'kanto-local-history'},h('summary',null,'本幕履历'),stageScene.lines.slice(0,lineIndex+1).map((line,index)=>h('p',{key:index},line.speaker?h('b',null,line.speaker+'　'):null,[line.narration,line.text].filter(Boolean).join('\n')))):null,
          !stageDock?button('回到舞台',()=>{setNavExpanded(false);close();}):null)):null,
      !nativeMenu&&!navExpanded&&!menuLayer?prepDock:null,
      !manager&&(!navExpanded||choosingStarter)&&(!openingPanel&&!fieldControls&&panel||error||parentError||sentNotice||assetNotice)?h('section',{className:'kanto-scene-panel','data-starter-picker':choosingStarter||undefined,'data-quest-journal':mode==='quests'?true:undefined,'aria-label':localLine||fieldControls?'旅程状态':'旅程操作',onWheel:event=>event.stopPropagation()},!openingPanel&&!fieldControls?h(R.Fragment,null,(expanded||mode==='quests')?h('button',{type:'button',className:'kanto-page-exit',ref:menuExitRef,onClick:dismissMenu},'返回舞台'):null,panel):null,assetNotice,error||parentError?h('p',{role:'alert',className:'kanto-scene-error'},error||parentError,parentError&&onRetryRead?button('重新读取',onRetryRead):null):null,sentNotice||(!data?.writable?h('p',{role:'status'},'等待当前剧情生成与结算完成…'):null)):null);
  }
