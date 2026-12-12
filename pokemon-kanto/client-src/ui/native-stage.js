  function NativeStage({ctx,gameId,stageRoot,menuTarget,stageLeaseBus,stageChoiceBus,stage,beats,index,beat,fullscreen,advance,footer,sceneRef,nativeHost=false,embedded=false,stageReady=true,stageTurn,atEnd,setStageInteractive,setStageMusic,setStageScene,close,nativeLease,managementOverlay=false,managementMode='party',onManagementPrepare,stageDock=false,cardPanel=false,settingsOnly=false,onSettingsSaved,onStorySent}){
    const stageHud=Boolean(nativeLease||stageDock),nativeState=stageHud||managementOverlay;
    const integrated=Boolean(stageRoot);
    const [pageMode,setPageMode]=useState(managementMode);
    const ui=ctx.tavernUi,[data,setData]=useState(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[revision,setRevision]=useState(0),[,paint]=useState(0);
    const [assetFailed,setAssetFailed]=useState(false),[assetAttempt,setAssetAttempt]=useState(0);
    const [modelCatalog,setModelCatalog]=useState(null),[socialOpen,setSocialOpen]=useState(false),[questsOpen,setQuestsOpen]=useState(false),[stageAssets,setStageAssets]=useState(null),[musicEnabled,setMusic]=useState(()=>sessions.get(gameId)?.preferences?.music??(ui.getMusicState?.()?.enabled!==false)),[effectsEnabled,setEffects]=useState(()=>sessions.get(gameId)?.preferences?.effects!==false);
    const speciesNames=useMemo(()=>stageDock&&stageAssets?Object.fromEntries((stageAssets.species||[]).map(({id,name})=>[id,name])):null,[stageDock,stageAssets]);
    const [animationSpeed,setSpeed]=useState(()=>sessions.get(gameId)?.preferences?.speed||1),[reducedEffects,setReduced]=useState(()=>sessions.get(gameId)?.preferences?.reducedEffects??preferReducedMotion());
    const head=useRef({}),initialReply=useRef(null),mounted=useRef(true),submittingStory=useRef(false),choosing=useRef(false),recoveringGame=useRef(null),readFailureRetried=useRef(false),shared=sessions.get(gameId)||{},mode=managementOverlay?pageMode:shared.mode||'story';
    const battleMode=mode==='battle';
    const viewKind=managementOverlay&&mode==='map'?'travel-lite-v1':(integrated||cardPanel)&&mode==='story'&&!shared.settingsOpen?'opening-stage':'stage';
    const needStageAssets=viewKind!=='opening-stage'||Boolean(data&&!data.opening);
    const preview=shared.actionDraft||null;
    const settingsOpen=shared.settingsOpen===true&&mode==='story';
    const toggleSettings=()=>{
      sessions.set(gameId,{...(sessions.get(gameId)||{}),settingsOpen:!settingsOpen});
      notify(gameId);
    };
    const setPreview=actionDraft=>{
      sessions.set(gameId,{...(sessions.get(gameId)||{}),actionDraft});
      notify(gameId);
    };
    const encounterDrafts=()=>{
      const session=sessions.get(gameId)||{},key=data.turn+':'+data.textVersion;
      if(session.encounterDrafts?.key===key)return session.encounterDrafts;
      const drafts={key,texts:{}};
      sessions.set(gameId,{...session,encounterDrafts:drafts});
      return drafts;
    };
    const isSubmittedTurn=value=>{
      const submitted=sessions.get(gameId)?.submittedTurn;
      return Boolean(submitted&&submitted.turn===value?.turn&&submitted.textVersion===value?.textVersion);
    };
    const stageReading=useRef(false);
    const [menuOpen,setMenuOpen]=useState(false),[dismissed,setDismissedState]=useState(()=>stageDock?shared.dockDismissed||'':''),[reading,setReadingState]=useState(()=>stageDock?shared.dockReading||null:null),[questNotice,setQuestNotice]=useState('');
    const setDismissed=key=>{
      if(stageDock)sessions.set(gameId,{...(sessions.get(gameId)||{}),dockDismissed:key});
      setDismissedState(key);
    };
    const setReading=next=>{
      if(stageDock)sessions.set(gameId,{...(sessions.get(gameId)||{}),dockReading:next});
      setReadingState(next);
    };
    const refresh=()=>setRevision(v=>v+1);
    const applyBattleResult=result=>{
      if(!result)return refresh();
      setData(previous=>previous?.world?{...previous,status:'finished',world:{...previous.world,战斗:result}}:previous);
    };
    const change=next=>{
      const previous=sessions.get(gameId)||{};
      sessions.set(gameId,{...previous,mode:next,...(stageHud&&next==='battle'?{nativeMenuOpen:true,serviceScene:null}:{})});notify(gameId);
      if(previous.mode==='battle'&&next==='story')refresh();
    };
    useEffect(()=>{const fn=id=>{if(id===gameId)paint(v=>v+1);};listeners.add(fn);return()=>listeners.delete(fn);},[gameId]);
    useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
    useEffect(()=>{
      if(!nativeLease&&!managementOverlay&&!embedded)return;
      const callbacks=nativeRefreshCallbacks.get(gameId)||new Set();
      callbacks.add(applyBattleResult);
      nativeRefreshCallbacks.set(gameId,callbacks);
      return()=>{
        callbacks.delete(applyBattleResult);
        if(!callbacks.size)nativeRefreshCallbacks.delete(gameId);
      };
    },[gameId,nativeLease,managementOverlay,embedded]);
    useEffect(()=>{sessions.set(gameId,{...(sessions.get(gameId)||{}),preferences:{speed:animationSpeed,effects:effectsEnabled,reducedEffects,music:musicEnabled}});},[gameId,animationSpeed,effectsEnabled,reducedEffects,musicEnabled]);
    useEffect(()=>{
      let active=true;
      if(!needStageAssets)return;
      setAssetFailed(false);
      freshAssets(gameId,()=>loadStageAssets(ui,gameId)).then(value=>{
        if(active){setStageAssets(value);}
      }).catch(()=>{if(active)setAssetFailed(true);});
      return()=>{active=false;};
    },[gameId,assetAttempt,needStageAssets]);
    useEffect(()=>ui.watchMusic?.(value=>setMusic(value.enabled!==false)),[gameId]);
    useEffect(()=>ui.watchTurnState?.(gameId,value=>{
      const previous=head.current;head.current=value||{};
      if(previous.textVersion&&previous.textVersion!==head.current.textVersion){
        sessions.set(gameId,{...(sessions.get(gameId)||{}),serviceScene:null,actionDraft:null});
        notify(gameId);
      }
      if((previous.turn!==undefined||!stageReading.current&&initialReply.current!==null)&&turnStateChanged(previous,head.current)&&!battleSurfaces.has(gameId))refresh();
    }),[gameId]);
    useEffect(()=>{
      // The inline renderer owns the combat snapshot until the stage resumes.
      if(battleSurfaces.has(gameId)||battleMode&&stageHud)return;
      let active=true,timer;
      stageReading.current=true;
      const retry=()=>{
        // Start the delay after the read completes. A slow response must be
        // allowed to restore the panel before the next scheduled read.
        if(recoveringGame.current===gameId)timer=setTimeout(refresh,4000);
      };
      (nativeState?readNativeState(ui,gameId,viewKind):ui.callHost(PLUGIN+'/mvu',{gameId,view:viewKind})).then(view=>{
        if(!active)return;
        stageReading.current=false;
        const waiting=isSubmittedTurn(view);
        initialReply.current??=`${view.turn}:${view.textVersion}`;
        recoveringGame.current=waiting||!view.writable&&(view.readOnly||typeof ui.watchTurnState!=='function')?gameId:null;
        readFailureRetried.current=false;
        const saved=sessions.get(gameId);
        if(saved?.submittedTurn&&!waiting&&view.writable&&view.turn>saved.submittedTurn.turn){
          sessions.set(gameId,{...saved,submittedTurn:null});
        }
        setData(view);
        setError('');
        retry();
      }).catch(error=>{
        if(!active)return;
        stageReading.current=false;
        setError(error.message);
        setData(previous=>previous?{...previous,writable:false}:previous);
        if(!readFailureRetried.current){
          readFailureRetried.current=true;
          timer=setTimeout(refresh,1200);
        }
      });
      return()=>{active=false;stageReading.current=false;clearTimeout(timer);};
    },[gameId,revision,nativeState,viewKind,battleMode,stageHud]);
    const retryStageRead=()=>{readFailureRetried.current=false;setError('');refresh();};
    const waitingForReply=isSubmittedTurn(data);
    const world=data?.world,theater=data?.theater,options=waitingForReply?[]:theater?.options||[],starters=(theater?.options||[]).filter(option=>option.id==='starter');
    const difficulty=world?.设置?.对手难度||'normal';
    const showModelPicker=((world?.设置?.aiDecisions??difficulty==='ai')||(world?.设置?.battleDialogue??difficulty==='ai'))&&(settingsOnly||settingsOpen)&&!managementOverlay;
    useEffect(()=>{
      setModelCatalog(null);
      if(!showModelPicker)return;
      let active=true;
      ui.callHost(PLUGIN+'/models',{gameId}).then(models=>{if(active)setModelCatalog(models);}).catch(()=>{});
      return()=>{active=false;};
    },[gameId,showModelPicker]);
    const canProjectScene=embedded&&stageReady&&Boolean(nativeLease||atEnd!==false&&(stageTurn===undefined||stageTurn===data?.turn));
    const automatic=useMemo(()=>canProjectScene?settledStageScene(data):null,[data,canProjectScene]);
    let serviceCard=shared.serviceScene?.facilityId==='bill-link-return'?tradeEvolutionService(data):shared.serviceScene;
    if(data?.writable&&String(serviceCard?.key||'').startsWith('quest-duel:')&&
      serviceCard.key!=='quest-duel:'+data.questDuelReview?.battleId)serviceCard=null;
    if(serviceCard?.mythicQuestId&&data){
      const latest=data.mythicalQuests?.quests?.find(row=>row.id===serviceCard.mythicQuestId);
      if(latest&&((latest.record?.revision||0)!==serviceCard.mythicRevision||serviceCard.mythicNode!==world?.地图?.节点))serviceCard=mythicalQuestService(data,serviceCard.mythicQuestId);
    }
    // The native HUD can be mounted while a settled reply is still being read.
    // Only the host can tell us its dialogue ended. Offer a deliberate result
    // view on hosts that do not yet provide that cursor, leaving playback alone.
    const pendingResult=automatic?.key!==dismissed?automatic:null;
    const preserveReply=integrated||Boolean(nativeLease&&data?.turn>1);
    const sceneCard=(mode==='story'||stageDock&&['party','bag','shop','map','quests'].includes(mode))&&!waitingForReply&&(!preview||stageHud)
      ? serviceCard||(stageAssets&&!preview&&!preserveReply?pendingResult:null)
      : null;
    const sceneKey=sceneCard?.key||sceneCard,lineIndex=reading?.key===sceneKey?(reading?.index||0):0;
    const currentLine=sceneCard?.lines?.[lineIndex],more=lineIndex+1<(sceneCard?.lines?.length||0);
    const priorLines=sceneCard?.lines||[];
    let castLine=sceneCard;
    if(!sceneCard?.encounterFx)for(let index=lineIndex;index>=0;index--){
      if(priorLines[index]?.speaker){castLine=priorLines[index];break;}
    }
    const sceneView=sceneCard?{...sceneCard,...currentLine,visitId:sceneCard.visitId||data?.turn+':'+(sceneCard.key||sceneCard.id||sceneCard.title||'scene'),contactSpeaker:sceneCard.speaker,contactPortraitId:sceneCard.portraitId,castSpeaker:currentLine?.suppressCast?'':castLine?.speaker,castPortraitId:castLine?.portraitId,castEmotion:castLine?.emotion,portraitSpeaker:['trainer','partner'].includes(sceneCard.encounterFx)?sceneCard.speaker:undefined,more,choices:more&&!integrated?[]:sceneCard.choices}:null;
    const closeScene=()=>{
      if(automatic?.key)setDismissed(automatic.key);
      sessions.set(gameId,{...(sessions.get(gameId)||{}),serviceScene:null,dockMenu:'',...(integrated?{nativeMenuOpen:false}:{})});
      setReading(null);notify(gameId);
    };
    const nextLine=()=>{if(busy)return;if(more)setReading({key:sceneKey,index:Math.min(lineIndex+1,sceneCard.lines.length-1)});else closeScene();};
    useEffect(()=>{if(stageHud||!embedded||typeof setStageInteractive!=='function')return;setStageInteractive(!managementSurfaces.has(gameId)&&!battleSurfaces.has(gameId)&&(mode!=='story'||Boolean(sceneCard)||Boolean(preview)||settingsOpen),{hideFigures:mode!=='story'});return()=>setStageInteractive(false);},[stageHud,embedded,mode,Boolean(sceneCard),Boolean(preview),settingsOpen,setStageInteractive]);
    const finished=!waitingForReply&&world?.战斗?.状态==='finished';
    // Native stage scenes own their score. Menus never start a second player.
    const hasOwnSoundtrack=!stageHud&&!cardPanel&&!managementOverlay&&!settingsOnly;
    const stageMusicControl=hasOwnSoundtrack&&typeof setStageMusic==='function';
    const localSoundtrack=hasOwnSoundtrack&&!stageMusicControl;
    const track=localSoundtrack?storyTrack(data,stageAssets?.audio,sceneCard||beat):null;
    const trackUrl=track?asset(ui,track.file,stageAssets):'';
    useEffect(()=>{
      if(!stageMusicControl)return;
      setStageMusic(battleMode?BATTLE_STAGE_HOLD:null,{loop:true});
      return()=>setStageMusic(null);
    },[gameId,stageMusicControl,battleMode,setStageMusic]);
    useEffect(()=>{
      if(!localSoundtrack)return;
      if(!musicEnabled||battleMode||!trackUrl)ui.stopMusic?.();
      else ui.playMusic?.({url:trackUrl,title:track.track,volume:.42});
    },[gameId,localSoundtrack,musicEnabled,battleMode,trackUrl,track?.track,ui]);
    useEffect(()=>localSoundtrack?()=>ui.stopMusic?.():undefined,[gameId,localSoundtrack,ui]);
    const hiddenNow=isStageDataRow(beat,beats);
    const advanceScene=()=>{if(sceneCard){nextLine();return;}if((sessions.get(gameId)||{}).serviceScene){closeScene();return;}let target=index+1;while(target<(beats?.length||0)-1&&isStageDataRow(beats[target],beats))target++;for(let n=0;n<Math.min(400,Math.max(1,target-index));n++)advance?.();};
    useEffect(()=>{if(hiddenNow&&mode==='story'&&index<(beats?.length||0)-1)advanceScene();},[index,hiddenNow,mode]);
    useEffect(()=>{
      if(stageDock&&!integrated&&!cardPanel&&mode==='battle'&&!battleSurfaces.has(gameId)&&typeof ui.openOverlay==='function'){
        openBattleSurface(ctx,gameId,stage,{fromStage:true});
      }else if(!stageDock&&mode==='battle'&&starters.length)change('story');
    },[gameId,stageDock,integrated,cardPanel,mode,starters.length]);
    useEffect(()=>{
      const view=sceneRef?.current?.ownerDocument?.defaultView||window;
      const escape=event=>{if(event.key!=='Escape'||event.defaultPrevented||event.isComposing||busy||mode==='battle')return;if(/INPUT|SELECT|TEXTAREA/.test(event.target?.tagName||'')){event.target.blur?.();return;}if(mode!=='story'){change('story');event.preventDefault();}else if(sceneCard){closeScene();event.preventDefault();}};
      view.addEventListener('keydown',escape);return()=>view.removeEventListener('keydown',escape);
    },[mode,gameId,busy,Boolean(sceneCard)]);
    const button=(label,click,disabled=false,className='kanto-action')=>h('button',{type:'button',className,onClick:e=>{e.stopPropagation();click();},disabled},label);
    const assetNotice=assetFailed?h('span',{role:'alert'},'舞台素材暂时读不到。 ',button('重试加载素材',()=>setAssetAttempt(value=>value+1))):null;
    const showService=(scene,nextMode)=>{
      if(!mounted.current||nativeLease&&surfaces.get(gameId)?.lease!==nativeLease)return;
      setMenuOpen(false);
      setReading(null);
      sessions.set(gameId,{...(sessions.get(gameId)||{}),serviceScene:scene?{...scene,visitId:`${data?.turn??0}:${Date.now()}:${++stageVisitSequence}`}:null,...(nextMode?{mode:nextMode}:{}),...(stageHud?{nativeMenuOpen:true}:{})});
      notify(gameId);
    };
    const showNativeResult=()=>{
      sessions.set(gameId,{...(sessions.get(gameId)||{}),nativeMenuOpen:true});
      showService(pendingResult);
    };
    const prepareStageTalk=async(option,text)=>{
      if(busy||choosing.current||submittingStory.current||isSubmittedTurn(data)||!data?.writable)throw Error('舞台正在处理上一项操作，请稍后再试。');
      const turn=head.current.turn??data.turn,textVersion=head.current.textVersion??data.textVersion;
      const intent=await ui.callHost(PLUGIN+'/intent',{gameId,action:option.id,payload:option.payload||{},playerText:text.replace(/\|/g,'｜'),turn,textVersion});
      if(intent?.queued&&intent.id)return ()=>ui.callHost(PLUGIN+'/cancel-intent',{gameId,id:intent.id,turn,textVersion});
    };
    const sceneViewMode=stageHud?'native-stage':'stage';
    const showQuestReceipt=(result,option,scene,fromCurrentStage=false)=>{
      if(option.stayInJournal||!scene)closeScene();
      else if(automatic?.key)setDismissed(automatic.key);
      setData(result);setPreview(null);
      if(option.stayInJournal){
        const id=option.payload?.deepQuestId||option.payload?.questId;
        const title=result.world?.任务?.find(row=>row.questId===id)?.标题||scene?.title;
        setQuestNotice(title?'已接取「'+title+'」。':'委托已接取。');
        setDismissed(settledStageScene(result)?.key||'');
      }else if(scene){showService(scene,'story');}
      if(!fromCurrentStage||stageReading.current||stageHud&&!result.native)refresh();
    };
    const prepare=async (option,{reportFailure=false}={})=>{
      if(busy||choosing.current||submittingStory.current||isSubmittedTurn(data)||preview||!data?.writable){
        if(reportFailure)throw Error('舞台正在处理上一项操作，请稍后再试。');
        return;
      }
      choosing.current=true;
      try{await applyChoice(option,reportFailure);}finally{choosing.current=false;}
    };
    const applyChoice=async (option,reportFailure)=>{
      if(option.enabled===false&&!(option.id==='deep-quest-accept'&&!option.immediate)){setError(option.reason||'当前条件尚未满足。');return;}
      if(option.id==='hall-replay'){
        const entry=data.world?.剧情?.殿堂记录?.[option.payload.kind];
        if(entry)showService(hallScene(entry),'story');
        return;
      }
      if(option.id==='field-trial-menu'){const scene=trailTrialService(data);if(scene)showService(scene);return;}
      if(option.id==='field-trial'){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:'field-trial',payload:option.payload||{},turn:data.turn,textVersion:data.textVersion});
          setData(result);setPreview(null);
          const pending=result.world?.战斗?.状态==='pending';
          const presentation=pending?settledStageScene(result,true):null;
          showService(presentation?{...presentation,choices:[...(presentation.choices||[]),{id:'field-trial-menu',label:trailTrialMenu(result.trailTrial||data.trailTrial),enabled:true}]}:trailTrialService(result));
          if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){setError(error.message||'山路挑战操作暂未完成。');}finally{setBusy(false);}
        return;
      }
      if(option.id==='start-battle')return option.natural?acceptStoryBattle(option.offerId):requestMode('battle');
      if(option.id==='campaign-revisit'){
        const revisit=data?.campaign?.context?.revisits?.find(row=>row.id===option.payload?.chapterId);
        if(revisit)showService({id:'campaign-revisit:'+revisit.id,kind:'clue',summary:revisit.title,sceneTag:revisit.sceneTag,musicEvent:revisit.musicEvent,
          text:revisit.lines[0].text,lines:revisit.lines,choices:[{id:'story-converse',label:'再聊聊这件事',payload:option.payload}]});
        return;
      }
      if(option.id==='story-revisit'){
        const event=data?.storyEvents?.events?.find(row=>row.id===option.payload?.eventId&&row.revisit);
        if(event)showService({id:'story-revisit:'+event.id,title:event.revisit.label,kind:'clue',
          speaker:event.speaker,portraitId:event.portraitId,sceneTag:event.sceneTag,musicEvent:event.musicEvent,text:event.revisit.text,
          choices:[{id:'story-converse',label:'继续交谈',payload:option.payload}]},'story');
        return;
      }
      if(option.id==='starter'){
        setError('');
        if(integrated&&world?.剧情?.开局模式==='free-stage'&&world.剧情.开局地点==='oak-lab'){
          setBusy(true);
          try{
            const result=await ui.callHost(PLUGIN+'/starter',{gameId,view:sceneViewMode,id:option.payload.id,turn:data.turn,textVersion:data.textVersion});
            setData(result);
            const encounter=settledStageScene(result);
            if(encounter)showService(encounter);
          }catch(error){
            if(reportFailure)throw error;
            setError(error.message||'暂时无法登记这只伙伴。');
          }finally{setBusy(false);}
          return;
        }
        setPreview({...option,free:true,text:encounterDrafts().texts[option.payload.id]||''});
        return;
      }
      if(option.id.startsWith('forest-journey-')){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload,turn:data.turn,textVersion:data.textVersion});
          if(integrated&&result.world?.地图?.节点!==world?.地图?.节点)await placeTravelScene(gameId,result,stageAssets?.audio).catch(()=>{});
          closeScene();setData(result);
          const scene=result.world?.战斗?.状态==='pending'?settledStageScene(result):serviceScene(result,option.id);
          if(scene)showService(scene,'story');
          if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){setError(error.message||'路线暂时无法继续。');}finally{setBusy(false);}
        return;
      }
      if(option.duelRecovery&&['travel','heal'].includes(option.id)){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:data.turn,textVersion:data.textVersion});
          if(integrated&&option.id==='travel'&&result.world?.地图?.节点!==world?.地图?.节点)await placeTravelScene(gameId,result,stageAssets?.audio).catch(()=>{});
          const local=(result.theater?.options||[]).filter(row=>row.enabled);
          const next=local.find(row=>row.id==='quest-duel-battle'&&row.payload?.questId===option.duelRecovery)||
            (option.id==='travel'?local.find(row=>row.id==='heal'):
              option.duelRecovery==='route1-youngster-first-call'?local.find(row=>row.id==='travel'&&row.payload?.node==='route1'):null);
          setData(result);
          showService({...serviceScene(result,option.id,option.label),choices:next?[{...next,duelRecovery:option.duelRecovery}]:[]});
          if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){setError(error.message||'还没能让伙伴恢复。');}
        finally{setBusy(false);}
        return;
      }
      if(option.id==='mythic-preview'||option.id.startsWith('mythic:')&&!option.immediate){
        const scene=mythicalQuestService(data,option.payload?.questId);if(scene)showService(scene,'story');return;
      }
      if(option.id.startsWith('mythic:')){
        setBusy(true);setError('');setQuestNotice('');
        try{const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});
          showQuestReceipt(result,option,mythicalQuestService(result,option.payload?.questId,true),true);
        }catch(error){setError(error.message||'这段委托尚未推进。');}finally{setBusy(false);}return;
      }
      if(option.id==='open-shop'){requestMode('shop');return;}
      if(option.id==='visit-shop'){showService(serviceScene(data,'visit-shop'));return;}
      if(option.id==='open-link-return'){const scene=tradeEvolutionService(data);if(scene)showService(scene);return;}
      if(option.id==='classic-link-return'){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:head.current.turn??data.turn,textVersion:head.current.textVersion??data.textVersion});
          setData(result);setPreview(null);
          const scene=tradeEvolutionService(result);if(scene)showService(scene);if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){setError(error.message||'连线回送尚未完成。');}finally{setBusy(false);}return;
      }
      if(option.id==='story-question'){
        if(!stageHud)closeScene();setMenuOpen(true);setPreview({...option,free:true,text:option.playerText});return;
      }
      if(option.id==='story-converse'){
        setBusy(true);setError('');
        try{
          const plan=await ui.callHost(PLUGIN+'/plan',{gameId,action:option.id,payload:option.payload||{},turn:head.current.turn??data.turn,textVersion:head.current.textVersion??data.textVersion});
          if(!stageHud)closeScene();setMenuOpen(true);setPreview({...option,payload:plan.payload,text:option.playerText||plan.playerText});
        }catch(error){setError(error.message||'暂时无法准备这段交谈。');}finally{setBusy(false);}
        return;
      }
      if(['avoid-encounter','wild-interact','heal','talk','camp','bond','care','train','opening-duel-defer','opening-duel-resume'].includes(option.id)||option.id==='free-opening'&&['home','lab','street'].includes(option.payload?.step)){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:data.turn,textVersion:data.textVersion});
          const step=option.id==='free-opening'?option.payload?.step:null;
          if(integrated&&step==='street')await placeTravelScene(gameId,result,stageAssets?.audio).catch(()=>{});
          closeScene();setData(result);
          const [labNarration,labDialogue]=step==='lab'
            ?String(result.theater?.dialogue||'').split(/\n+大木博士[：:]/u,2):[];
          const presentation=step==='lab'?{
            key:'oak-lab-arrival',kind:'starter',summary:'大木研究所',sceneTag:'oak-lab',pokemon:[],
            speaker:'大木博士',portraitId:'oak',
            lines:[{speaker:'大木博士',portraitId:'oak',text:(labDialogue||labNarration||'').trim(),
              narration:labDialogue?labNarration.trim():''}],
            choices:(result.theater?.options||[]).filter(row=>row.id==='starter'||row.id==='free-opening'&&row.payload?.step==='street'),
          }:step==='street'&&integrated?{
            kind:'complete',summary:'真新镇',text:result.theater?.dialogue||option.label,
            sceneryId:result.presentation?.scene?.sceneryId,sceneTag:result.presentation?.scene?.sceneTag,
          }:step==='street'?null:['wild-interact','opening-duel-resume'].includes(option.id)?settledStageScene(result):
            serviceScene(result,option.id,option.label);
          if(presentation)showService(presentation);if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){setError(error.message);}finally{setBusy(false);}
        return;
      }
      if(option.id==='field-partner-menu'||option.id==='field-partner-pick'){
        const field=data.fieldScenes?.find(row=>row.id===option.payload.sceneId);
        if(!field?.partnerPrompt){setError('现场已经有新进展，请重新查看委托。');return;}
        if(option.id==='field-partner-pick'){
          showService(fieldSceneService(data,field,option.payload.uid),'story');
          return;
        }
        const choices=data.world.队伍.filter(mon=>mon.当前HP>0).map(mon=>({
          id:'field-partner-pick',label:(mon.闪光?'闪光':'')+mon.昵称+' · Lv.'+mon.等级,
          payload:{sceneId:field.id,uid:mon.uid}
        }));
        showService({...field,choices,lines:[{speaker:field.speaker,portraitId:field.portraitId,text:field.partnerPrompt}]},'story');
        return;
      }
      if(option.id==='quest-scene-open'){
        const scene=data.fieldScenes?.find(scene=>scene.id===option.payload?.sceneId);
        if(scene){
          const visit=scene.status==='revisit'&&scene.lines.some(line=>line.inventoryProp?.kind==='gift')
            ?{...scene,lines:scene.lines.filter(line=>line.inventoryProp?.kind!=='gift')}:scene;
          showService(fieldSceneService(data,visit),'story');
        }
        else setError('这段现场调查当前不在这里开放。');
        return;
      }
      if(option.id==='quest-scene-act'){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload,
            turn:head.current.turn??data.turn,textVersion:head.current.textVersion??data.textVersion});
          closeScene();
          setData(result);
          const scene=result.fieldScenes?.find(scene=>scene.id===option.payload?.sceneId);
          if(scene)showService(fieldSceneService(result,scene));
          if(stageReading.current||stageHud&&!result.native)refresh();
        }catch(error){
          if(reportFailure)throw error;
          setError(error.message||'这一步现场互动暂未完成。');
        }
        finally{setBusy(false);}
        return;
      }
      if(option.id==='field-sevii-local-menu'){
        showService({facilityId:'sevii-local',summary:data?.world?.地图?.地点,title:'此地的人与事',speaker:'',text:'沿路看看有什么人愿意交谈，或有什么值得停下来的地方。',choices:(data?.fieldServices?.options||[]).filter(row=>['field-sevii-pickup','field-sevii-battle','field-sevii-triangle','field-sevii-puzzle'].includes(row.id)).map(row=>({...row,immediate:true}))});return;
      }
      if(option.id==='field-stock-menu'){
        showService({facilityId:'item-stock',title:'整理与出售',speaker:'商店收购',text:'挑选要出售的物品。数量、收购价和余额会在成交时核对。',choices:(data?.fieldServices?.options||[]).filter(row=>row.id==='field-sell-item').map(row=>({...row,immediate:true}))});return;
      }
      if(option.id==='facility-info'){
        const scene=facilityService(data,option);
        if(!scene){setError('这个设施目前没有可打开的本地服务。');return;}
        showService(scene);return;
      }
      if(option.id==='rocket-scene'){
        showService(rocketStageScene(option),'story');return;
      }
      if(!option.immediate&&['kanto-story-event','campaign-choice','campaign-prologue'].includes(option.id)){
        const scene=storyService(data,option.id,option.payload);if(scene)showService(scene,'story');else setError('这段剧情资料还未载入，请重新读取。');return;
      }
      if(!option.immediate&&['quest-accept','quest-turn-in','deep-quest-accept','deep-quest-advance','deep-quest-claim','quest-preview','deep-quest-rebind'].includes(option.id)){
        showService(questService(data,option.id,option.payload),'story');return;
      }
      if(option.id==='quest-duel-rebind'){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload,turn:data.turn,textVersion:data.textVersion});
          const scene=questService(result,'quest-preview',option.payload);
          const partner=result.world.委托.记录[option.payload.questId].duelPartner;
          scene.text=`好，这次就请${partner.shiny?'闪光':''}${partner.name}先上。之前约好的打法照旧。`;
          scene.lines=[{speaker:scene.speaker,portraitId:scene.portraitId,text:scene.text}];
          showQuestReceipt(result,option,scene,true);
        }catch(error){setError(error.message||'暂时无法更换出战伙伴。');}
        finally{setBusy(false);}
        return;
      }
      if(['quest-accept','quest-turn-in','deep-quest-accept','deep-quest-advance','deep-quest-claim','deep-quest-rebind'].includes(option.id)){
        setBusy(true);setError('');setQuestNotice('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});
          const fieldId=({'misty-water-memory':'journey-misty-water-memory','joy-triage-ledger':'journey-joy-triage-ledger'})[option.payload?.deepQuestId];
          const field=option.id==='deep-quest-accept'&&fieldId&&result.fieldScenes?.find(row=>row.id===fieldId&&row.status==='active');
          const scene=field?fieldSceneService(result,field):questService(result,option.id,option.payload,true);
          const nextId=option.id==='quest-turn-in'&&option.payload?.questId==='oak-route1-survey'?'roads-that-point-home':
            option.id==='deep-quest-claim'&&option.payload?.deepQuestId==='vermilion-harbor-triage'?'harbor-two-ways-home':null;
          const lead=nextId&&result.storyEvents?.journey?.find(row=>row.id===nextId&&!row.completed);
          if(scene&&lead){
            scene.lines=[...(scene.lines||[]),{speaker:'',text:lead.text+'。'}];
            if(lead.local)scene.choices=[...(scene.choices||[]),{id:'kanto-story-event',label:'见'+lead.actor,payload:{eventId:lead.id}}];
          }
          showQuestReceipt(result,option,scene,true);
        }
        catch(error){setError(error.message||'委托操作未能完成。');}finally{setBusy(false);}return;
      }
      // 训练家挑战和道馆挑战本身就是战斗入口：先备好这一场，再当场开打，不写草稿。
      if(['explore','wild','legendary','rocket-battle','trainer-battle','challenge-gym','special-battle','quest-duel-battle','hell-rematch','campaign-enter-round','challenge-elite','field-awaken-snorlax','field-challenge-fossil-researcher','field-challenge-dojo','field-fish','field-search-wild','field-challenge-source-trainer','field-sevii-battle','field-orange-battle'].includes(option.id)){
        setBusy(true);setError('');
        try{
          const currentStage=stageHud||option.id==='quest-duel-battle'||option.id==='challenge-gym';
          const prepared=await ui.callHost(PLUGIN+'/scene',{gameId,...(currentStage?{view:sceneViewMode}:{}),action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});
          setData(prepared);setPreview(null);
          const pending=prepared?.world?.战斗?.状态==='pending';
          const presentation=pending?settledStageScene(prepared,option.id!=='field-search-wild'):null;
          if(presentation)showService(presentation);
          else if(!pending)showService({kind:'clue',summary:'野外观察',pokemon:[],text:serviceReceiptText(option.id,prepared,option.payload||{},option.label),
            choices:(prepared?.fieldServices?.options||[]).filter(item=>item.id===option.id&&item.payload?.method===option.payload?.method).map(item=>({...item,label:'再观察一次'}))});
          if(!currentStage||stageReading.current||stageHud&&!prepared.native)refresh();
        }catch(error){setError(error.message||'未能进入战斗。');}
        finally{setBusy(false);}
        return;
      }
      if(option.id==='national-trade-visit'){
        const scene=nationalTradeService(data,option.payload?.tradeId);if(scene){change('story');showService(scene);}return;
      }
      if(option.id==='national-trade'){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});setData(result);
          showService(nationalTradeService(result,option.payload?.tradeId,true));refresh();
        }catch(error){setError(error.message||'这次交换未能完成。');}finally{setBusy(false);}return;
      }
      if(option.id.startsWith('togepi-gift-')){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});setData(result);
          showService(togepiGiftService(result));refresh();
        }catch(error){setError(error.message||'蛋的托付未能完成。');}finally{setBusy(false);}return;
      }
      if(option.id.startsWith('facility-')||option.id.startsWith('field-')||option.id.startsWith('classic-tutor-counter-')){
        setBusy(true);setError('');
        try{
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});setData(result);
          const eevee=eeveeGiftService(result,option.id,option.payload);
          if(eevee){showService(eevee);refresh();return;}
          const previous=(sessions.get(gameId)||{}).serviceScene,facilityId=previous?.facilityId|| (option.id.startsWith('facility-safari-')?'safari-zone':null);
          let scene=facilityId?facilityService(result,{payload:{facilityId}}):null;
          if(!scene){
            const choices=(result?.fieldServices?.options||[]).filter(item=>facilityId==='item-stock'?item.id==='field-sell-item':option.id.startsWith('field-sevii-')?item.id.startsWith('field-sevii-')||['field-search-wild','field-fish'].includes(item.id):option.id.startsWith('field-powder-')?item.id.startsWith('field-powder-'):true).map(item=>({...item,immediate:true}));
            scene={facilityId:facilityId==='item-stock'?'item-stock':'field-service',title:facilityId==='item-stock'?'整理与出售':'场地调查',speaker:facilityId==='item-stock'?'商店收购':'场地调查',summary:result?.facilities?.context||'',choices};
          }
          if(option.id.startsWith('classic-tutor-counter-'))scene.text='双倍奉还已经学会。';
          else if(option.id!=='facility-department-floor')scene.text=serviceReceiptText(option.id,result,option.payload||{},option.label);
          if(option.id==='facility-safari-throw'&&result.facilities?.safari?.status==='finished')scene.text+=' 狩猎球已用完，你回到了浅红市。';
          scene.puzzle=result.sevii?.puzzle;
          if(result.sevii?.location)scene.summary=result.sevii.location;
          if(option.id.startsWith('facility-safari-')){
            const target=result.facilities?.safari?.encounter,arrival=option.id==='facility-safari-step'&&Boolean(target);
            if(target)scene.pokemon=[{id:target.speciesId,name:target.name||'野生宝可梦',uid:target.uid||'safari:'+result.facilities.safari.encounters+':'+target.speciesId,shiny:target.shiny===true,
              side:'opponent',entrance:arrival?'wild':undefined}];
            if(!target&&option.id==='facility-safari-throw'&&facilityReceipt(result,option.id,option.payload)==='safari-caught'){
              const uid=result.facilities?.safari?.lastCaughtUid,mon=[...(result.world?.队伍||[]),...(result.world?.电脑||[])].find(row=>row.uid===uid);
              if(mon){scene.kind='complete';scene.pokemon=[{id:mon.图鉴编号,uid:mon.uid,name:mon.昵称,shiny:mon.闪光===true}];}
            }
            if(arrival){scene.kind='entrance';scene.encounterFx='wild';scene.text=`草丛窸窣一响，${scene.pokemon[0].name}跳了出来！`;}
          }
          if(!reducedEffects&&['facility-safari-throw','facility-safari-bait','facility-safari-rock'].includes(option.id))scene.effect={key:option.id+':'+option.payload?.revision,duration:850/animationSpeed,kind:option.id==='facility-safari-throw'?'ball':option.id==='facility-safari-bait'?'bait':'rock'};
          const localField=option.id==='field-sevii-walk'?result.fieldScenes?.find(row=>row.status!=='completed'):null;
          showService(localField?fieldSceneService(result,localField):scene);refresh();return;
        }catch(error){setError(error.message||'这项设施服务暂时无法完成。');}
        finally{setBusy(false);}
        return;
      }
      setBusy(true);setError('');
      try{
        if(['kanto-story-event','rocket-story-choice','campaign-choice','campaign-prologue','campaign-register-tournament'].includes(option.id)){
          const result=await ui.callHost(PLUGIN+'/scene',{gameId,view:sceneViewMode,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});setData(result);
          if(option.id==='rocket-story-choice'){
            const next=result.theater?.options?.find(row=>row.id==='rocket-scene'&&row.payload.eventId===option.payload.eventId);
            const text=result.theater?.dialogue||option.label;
            showService(next?rocketStageScene(next,text):{kind:'complete',summary:option.label,text,lines:[{speaker:'',text}],choices:[]});
            return;
          }
          if(option.id==='kanto-story-event'){
            showService(storyEventReceipt(result,option.payload?.eventId,option.label));
            if(stageReading.current||stageHud&&!result.native)refresh();return;
          }
          const revisited=result.campaign?.context?.revisits?.find(row=>row.id===option.payload?.chapterId);
          const registering=option.id==='campaign-register-tournament';
          const text=option.id==='campaign-prologue'?'你把博士给的伤药收进外袋，仔细扣好球盒。':registering?
            '石英大会报名完成。下一场是和小智的八强赛。按队伍顺序派出前三只可战伙伴，记得赛前安排携带物。':
            revisited?.lines[0]?.text||result.theater?.dialogue||option.label;
          const registrationEcho=registering?result.campaign?.context?.scene?.stageLines?.filter(line=>!line.speaker):null;
          const lines=revisited?.lines?.length?revisited.lines:[...(registrationEcho||[]),{speaker:'',text}];
          showService({id:'campaign-result:'+(option.payload?.chapterId||option.id),kind:'complete',summary:option.label,
            sceneTag:revisited?.sceneTag,musicEvent:revisited?.musicEvent,text,lines,
            choices:[]});
          if(stageReading.current||stageHud&&!result.native)refresh();return;
        }
        if(option.id==='claim-machine'){const result=await ui.callHost(PLUGIN+'/scene',{gameId,action:option.id,...option.payload,turn:head.current.turn,textVersion:head.current.textVersion});setData(result);const giftText={hm05:'这些观察记录很细致。请收下秘传学习器05「闪光」，让伙伴学会后，黑暗的洞窟也会变得容易探索。',expshare:'你已经记录了如此多不同的宝可梦。请收下学习装置：让携带它的伙伴分享战斗经验。',amuletcoin:'四十种不同的伙伴都留下了拥有记录。请收下护符金币：让携带它的宝可梦参加训练家对战，获胜后的奖金便会增加。'};sessions.set(gameId,{...(sessions.get(gameId)||{}),serviceScene:{speaker:'大木博士的助手',portraitId:'scientist',text:giftText[option.payload?.item]||option.label+'，已交给你。'},notice:option.label+'，已放入背包。'});notify(gameId);refresh();return;}
        const plan=await ui.callHost(PLUGIN+'/plan',{gameId,action:option.id,payload:option.payload||{},turn:head.current.turn,textVersion:head.current.textVersion});
        setPreview({...option,payload:plan.payload||option.payload||{},text:plan.playerText||`我在${world?.地图?.地点}，${option.label}。`});
      }catch(error){setError(error.message||'当前无法准备这次行动。');
      }finally{setBusy(false);}
    };
    const confirm=async(encounterText,draft=preview)=>{
      if(!draft||busy||submittingStory.current||isSubmittedTurn(data))return;
      const turn=head.current.turn??data.turn,textVersion=head.current.textVersion??data.textVersion;
      const submittedTurn={turn,textVersion};
      submittingStory.current=true;setBusy(true);setError('');let queued;
      try{
        if(typeof ui.submitInput!=='function')throw Error('请从剧场输入框发送这次行动，后台会在剧情结束后执行。');
        sessions.set(gameId,{...(sessions.get(gameId)||{}),submittedTurn,actionDraft:null});
        notify(gameId);
        if(!draft.free)queued=await ui.callHost(PLUGIN+'/intent',{gameId,action:draft.id,payload:draft.payload||{},playerText:draft.text,turn,textVersion});
        const text=draft.id==='starter'?'我选择'+draft.label.replace(/^选择/,'')+'作为最初的伙伴。'+(encounterText?'\n初遇手记：'+encounterText:''):draft.text;
        const sending=ui.submitInput({gameId,text});
        if(stageHud){
          // Let the host deliver the new AI reply. Replaying the authored
          // service lines here would cover its live textbox and speaker.
          sessions.set(gameId,{...(sessions.get(gameId)||{}),nativeMenuOpen:false});
          setMenuOpen(false);
        }
        closeScene();
        await sending;
        if(cardPanel)onStorySent?.();
        refresh();
      }catch(e){
        if(queued?.id)await ui.callHost(PLUGIN+'/cancel-intent',{gameId,id:queued.id,turn,textVersion}).catch(()=>{});
        const latest=sessions.get(gameId);
        if(latest?.submittedTurn===submittedTurn){
          const sameReply=!head.current.textVersion||head.current.textVersion===textVersion;
          sessions.set(gameId,{...latest,submittedTurn:null,...(sameReply?{actionDraft:draft,...(stageHud?{nativeMenuOpen:true}:{})}:{})});
          notify(gameId);
        }
        setError(e.message||'剧情未发送，请从输入框继续。');
      }finally{submittingStory.current=false;setBusy(false);}
    };
    const requestMode=next=>{
      if(managementOverlay){
        if(next==='story')close?.();
        else setPageMode(next);
        return;
      }
      if(!stageDock&&typeof ui.openOverlay==='function'&&(managementPages.has(next)||!nativeLease&&embedded&&next==='shop')){
        openManagementSurface(ctx,gameId,next,prepare);return;
      }
      if(next==='battle'){
        // 「进入本轮战斗」是战斗入口：能打就直接开打，不再让玩家在输入框确认一次。
        if(busy||!data?.writable){setError('这一轮还在生成，等它完成再进战斗。');return;}
        if(world?.战斗?.状态==='pending'&&(data?.battleLineup?.blockedReason||data?.battlePreview?.blockedReason)){setError(data.battleLineup?.blockedReason||data.battlePreview.blockedReason);return;}
        setBusy(true);setError('');
        prepareBattleFiles(effectsEnabled&&!reducedEffects);
        // Enter the encounter shown by this stage snapshot.
        ui.callHost(PLUGIN+'/enter-battle',{gameId,view:'battle-play-v2',turn:data.turn,textVersion:data.textVersion}).then(result=>{
          if(result?.world?.战斗?.状态==='finished')throw Error('这场对战已经结算，请从旅途操作选择下一场。');
          setData(result);setPreview(null);closeScene();
          if(embedded&&!integrated&&!nativeLease&&!cardPanel&&typeof ui.openOverlay==='function')openBattleSurface(ctx,gameId,stage,{fromStage:stageDock,initialState:result});
          else change('battle');
          if(!result?.world||stageReading.current)refresh();
        })
          .catch(error=>{if(['STALE_TURN','NO_PENDING_ENCOUNTER'].includes(error.code))refresh();setError(error.message||'未能进入战斗。');})
          .finally(()=>setBusy(false));
        return;
      }
      if(sceneCard&&!stageDock)closeScene();
      if(next==='shop')change('shop');else change(next);
    };
    const acceptStoryBattle=async(offerId)=>{
      if(busy||!data?.writable)return;
      prepareBattleFiles(effectsEnabled&&!reducedEffects);
      setBusy(true);setError('');
      try{
        const ready=offerId?{kind:'offer',offerId,turn:data.turn,textVersion:data.textVersion}
          :await ui.callHost(PLUGIN+'/battle-entry',{gameId,turn:head.current.turn??data.turn});
        if(!ready){closeScene();setError('这段对战邀请已结束或发生变化。');refresh();return;}
        const result=await ui.callHost(PLUGIN+'/enter-battle',{gameId,view:'battle-play-v2',turn:ready.turn,textVersion:ready.textVersion,
          ...(ready.kind==='offer'?{natural:true,offerId:ready.offerId}:{})});
        if(result?.world)setData(result);
        setPreview(null);sessions.set(gameId,{...(sessions.get(gameId)||{}),serviceScene:null});
        if(embedded&&!integrated&&!nativeLease&&!cardPanel&&typeof ui.openOverlay==='function')openBattleSurface(ctx,gameId,stage,{fromStage:stageDock,initialState:result});
        else change('battle');
        if(!result?.world||stageReading.current)refresh();
      }catch(error){
        if(['STALE_TURN','NO_PENDING_ENCOUNTER'].includes(error.code)){closeScene();refresh();}
        setError(error.message||'当前剧情没有可进入的对战。');
      }
      finally{setBusy(false);}
    };
    const setting=async body=>{
      if(busy||!data?.writable)return;
      setBusy(true);setError('');
      try{setData(await ui.callHost(PLUGIN+'/settings',{gameId,...body,view:stageHud?'native':'stage',turn:data.turn,textVersion:data.textVersion}));onSettingsSaved?.();}
      catch(e){setError(e.message);}finally{setBusy(false);}
    };
    const pendingNickname=mode==='story'&&!preview&&!starters.length&&world?.战斗?.状态!=='active'?[...(world?.队伍||[]),...(world?.电脑||[])].find(mon=>mon.待命名):null;
    const namePartner=async(nickname)=>{
      if(busy||!data?.writable||!pendingNickname)return;
      setBusy(true);setError('');
      try{const result=await ui.callHost(PLUGIN+'/party',{gameId,operation:nickname===undefined?'keepName':'rename',uid:pendingNickname.uid,...(nickname===undefined?{}:{nickname}),turn:data.turn,textVersion:data.textVersion});setData(result);}
      catch(error){setError(error.message||'昵称未保存，请再试一次。');}
      finally{setBusy(false);}
    };
    const namingPrompt=pendingNickname?h(PokemonNamingForm,{key:pendingNickname.uid,R,mon:pendingNickname,busy:busy||!data?.writable,error,onSave:namePartner,onSkip:()=>namePartner()}):null;
    const {companionOptions,questOptions,storyReminders,actionGroups}=useMemo(()=>{
      const actionsDuringInvitation=theater?.id==='rival-opening'?['forest-journey-start','travel','talk']:[];
      const freeOpening=world?.剧情?.开局模式==='free-stage'&&!world?.队伍?.length;
      const visibleOptions=(starters.length&&!freeOpening)||world?.战斗?.状态==='active'?[]:options.filter(option=>!['buy','starter'].includes(option.id)&&(world?.战斗?.状态!=='pending'||['start-battle','wild-interact','avoid-encounter','opening-duel-defer',...actionsDuringInvitation].includes(option.id)||option.id.startsWith('mythic:')||option.id==='heal'&&!world.队伍?.some(mon=>mon.当前HP>0)));
      const companionOptions=visibleOptions.filter(option=>['camp','bond','care','train'].includes(option.id));
      const questActions=['quest-accept','quest-turn-in','deep-quest-accept','deep-quest-advance','deep-quest-claim','deep-quest-rebind'];
      const listedQuests=visibleOptions.filter(option=>questActions.includes(option.id)||option.id==='quest-duel-battle'||option.id.startsWith('mythic:')).map(option=>{
        if(!option.id.startsWith('mythic:'))return option;
        const quest=data?.mythicalQuests?.quests?.find(row=>row.id===option.payload?.questId);
        const label=option.id.startsWith('mythic:revisit:')?option.label:
          (quest?.returning?'查看再相遇的地点：':quest?.record?'继续委托：':'了解：')+(quest?.title||option.label);
        return {...option,label,payload:{...option.payload,npcName:quest?.npcName,npcId:quest?.npcId}};
      });
      const listedIds=new Set(listedQuests.map(option=>option.payload?.deepQuestId||option.payload?.questId));
      const questOptions=[...new Map([...listedQuests].sort((a,b)=>Number(a.enabled)-Number(b.enabled)).map(option=>[(option.payload?.deepQuestId||option.payload?.questId),option])).values(),
        ...(!finished?[]:(data?.questScenes||[]).filter(row=>row.地点===world?.地图?.节点&&!listedIds.has(row.任务)&&['active','ready'].includes(row.状态)).map(row=>({id:'quest-preview',label:row.标题,enabled:true,payload:world?.委托?.深度记录?.[row.任务]?{deepQuestId:row.任务}:{questId:row.任务}})))];
      const mainOptions=[...new Map(visibleOptions.filter(option=>!option.id.startsWith('mythic:')&&!option.id.startsWith('facility-department-')&&option.id!=='facility-rooftop-trade'&&!['camp','bond','care','train',...questActions,'facility-coin-case','facility-buy-coins','facility-claim-prize','facility-claim-pokemon'].includes(option.id)).map(option=>{const key=option.id==='kanto-story-event'?option.id+option.payload?.eventId:option.id+JSON.stringify(option.payload||{});const label=option.id==='kanto-story-event'?data?.storyEvents?.events?.find(event=>event.id===option.payload?.eventId)?.title:null;return[key,label?{...option,label}:option];})).values()];
      const islandLocal=new Set(['field-sevii-pickup','field-sevii-battle','field-sevii-triangle','field-sevii-puzzle']);
      const completedEvents=finished?(data?.storyEvents?.events||[]).filter(event=>event.status==='completed'):[];
      const localQuests=data?.writable&&finished?localQuestStageOptions(data):[];
      const localEventIds=new Set(localQuests.map(option=>option.payload?.eventId).filter(Boolean));
      const localSceneIds=new Set(localQuests.map(option=>option.payload?.sceneId).filter(Boolean));
      const compactOptions=mainOptions.filter(option=>!['field-sell-item','quest-duel-rebind','field-trial'].includes(option.id)&&!islandLocal.has(option.id)&&
        !(option.id==='quest-scene-open'&&localSceneIds.has(option.payload?.sceneId))&&
        !(option.id==='kanto-story-event'&&(localEventIds.has(option.payload?.eventId)||completedEvents.some(event=>event.id===option.payload?.eventId))));
      if(data?.trailTrial&&world.战斗.状态!=='active')compactOptions.push({id:'field-trial-menu',label:trailTrialMenu(data.trailTrial),enabled:true});
      compactOptions.push(...completedEvents.filter(event=>event.completionTalkLabel).map(event=>({id:'story-converse',label:event.completionTalkLabel,enabled:true,payload:{eventId:event.id}})));
      compactOptions.push(...completedEvents.filter(event=>event.revisit).map(event=>({id:'story-revisit',label:event.revisit.label,enabled:true,payload:{eventId:event.id}})));
      if(mainOptions.some(option=>islandLocal.has(option.id)))compactOptions.push({id:'field-sevii-local-menu',label:'此地的人与事',enabled:true});
      if(finished&&data?.shop?.available)compactOptions.push({id:'visit-shop',label:'走进友好商店',enabled:true});
      if(finished&&data?.tradeEvolution?.available)compactOptions.push({id:'open-link-return',label:'拜访正辉 · 连线回送',enabled:true});
      if(mainOptions.some(option=>option.id==='field-sell-item'))compactOptions.push({id:'field-stock-menu',label:'整理与出售物品',enabled:true});
      if(integrated&&automatic?.choices?.length){
        const known=new Set(compactOptions.map(stageOptionKey));
        for(const option of automatic.choices){
          if(option.enabled===false)continue;
          const key=stageOptionKey(option);
          if(known.has(key))continue;
          known.add(key);
          compactOptions.push(option);
        }
      }
      const storyReminders=integrated&&finished&&data?.writable?currentStoryReminders(data,compactOptions):[];
      const travelOptions=[],hereOptions=[];
      for(const option of compactOptions){
        const group=['travel','field-sevii-walk','field-sevii-sail','field-orange-sail'].includes(option.id)?travelOptions:hereOptions;
        group.push(option);
      }
      const actionGroups=[
        {id:'quests',label:'当地委托',options:localQuests},
        {id:'here',label:'此处',options:hereOptions},
        {id:'travel',label:'旅途',options:travelOptions},
      ].filter(group=>group.options.length);
      return {companionOptions,questOptions,storyReminders,actionGroups};
    },[data,waitingForReply,integrated,automatic]);
    const renderLocalOption = (option,index) => h('span',{
      key:option.id+':'+index,title:option.reason||''
    },button(option.label,()=>prepare(option),busy||!data?.writable||!option.enabled,
      'kanto-action'+(['start-battle','explore','challenge-gym','special-battle','campaign-enter-round','challenge-elite'].includes(option.id)?' is-primary':'')),
      !option.enabled&&option.reason?h('small',null,option.reason):null);
    const journal=String(world?.剧情?.行动提示||shared.notice||'').trim();
    const collapsedDuel=pendingResult?.resultLabel&&(stageDock?shared.nativeMenuOpen!==true:shared.nativeMenuOpen===false);
    const onShowResult=pendingResult&&!preview&&mode==='story'&&(integrated||(preserveReply&&!sceneView)||collapsedDuel||shared.dockMenu==='actions')?showNativeResult:null;
    const resultLabel=pendingResult?.resultLabel||(data?.storyConversation?.kind==='encounter'?'继续这场相遇':'查看本轮结果');
    const settingsCard=(settingsOnly||settingsOpen)?h(StageBattleSettings,{ctx,ui,gameId,assets:stageAssets,data,busy,error,difficulty,modelCatalog,setting,animationSpeed,setSpeed,effectsEnabled,setEffects,reducedEffects,setReduced,close:settingsOnly?close:toggleSettings}):null;
    const stageHeader=h('header',{className:'kanto-stage-header',onClick:event=>event.stopPropagation()},
      h('div',{className:'kanto-stage-brand'},h('strong',null,'宝可梦 · 关都'),h('span',{className:'kanto-stage-location'},theater?.title||'关都旅程')),
      h('div',{className:'kanto-stage-meta'},close?button('返回舞台',close):null));
    const battleCoversStage=stageDock&&!nativeLease&&battleSurfaces.has(gameId);
    useEffect(()=>{
      if(!battleCoversStage)return;
      setStageInteractive?.(true,{hideFigures:true});
      return()=>setStageInteractive?.(false);
    },[battleCoversStage,setStageInteractive]);
    const encounterEditor=preview?.id==='starter'&&data?h(StarterEncounter,{key:preview.payload.id,draft:{...preview,text:encounterDrafts().texts[preview.payload.id]??preview.text},
      remember:text=>{encounterDrafts().texts[preview.payload.id]=text;},back:()=>{
        const id=preview.payload.id;setError('');setPreview(null);
        requestAnimationFrame(()=>document.querySelector('[data-starter-id="'+id+'"] button')?.focus({preventScroll:true}));
      },send:confirm,busy:busy||!data.writable}):null;
    if(settingsOnly)return h('div',{className:'kanto-settings-fallback',onClickCapture:event=>playKantoControl(event,effectsEnabled),onChangeCapture:event=>{if(event.target.matches('input[type=checkbox],select'))playKantoCue('toggle',effectsEnabled);}},h('style',null,STAGE_SETTINGS_CSS+STAGE_ATLAS_CSS),settingsCard);
    if(embedded&&!nativeLease&&battleSurfaces.has(gameId))return null;
    const moments=integrated||data?.opening?null:h(StageMoments,{ui,gameId,data,stageAssets,speed:animationSpeed,reduced:reducedEffects,questTitle:sceneView?.title,mode,opening:!managementOverlay,questOnStage:stageHud?sceneCard?.questId:undefined});
    if(stageHud||managementOverlay)return h(R.Fragment,null,managementOverlay?null:moments,h(NativeSceneHud,{stageRoot,menuTarget,stageLeaseBus,stageChoiceBus,onReadLine:index=>{if(index!==lineIndex)setReading({key:sceneKey,index});},encounterEditor,onStorySent,key:shared.menuVisit||0,ctx,gameId,data,audio:stageAssets?.audio,stageAssets,speciesNames,onShowResult,resultLabel,waitingForReply,assetNotice,effectsEnabled,reducedEffects,lease:nativeLease,stageDock,cardPanel,setStageInteractive,onStageMusic:setStageMusic,onStageScene:setStageScene,mode,scene:preview?null:sceneView,retainedScene:preview?sceneView:null,serviceScene:shared.serviceScene,lineIndex,onState:setData,onMode:requestMode,onOpenSettings:!managementOverlay?toggleSettings:undefined,settingsPanel:settingsCard,prepareStageTalk,prepare:managementOverlay?(onManagementPrepare|| (async option=>{await prepare(option);if(sessions.get(gameId)?.actionDraft){close?.();ui.showStage?.(gameId);}})):prepare,nextLine,previousLine:()=>{if(!busy&&lineIndex>0)setReading({key:sceneKey,index:lineIndex-1});},closeScene,close:()=>{closeScene();setPreview(null);if(stageDock){sessions.set(gameId,{...(sessions.get(gameId)||{}),nativeMenuOpen:false});notify(gameId);}close?.();},preview,setPreview,confirm,parentBusy:busy||waitingForReply,parentError:error||shared.nativeSceneError,onRetryRead:retryStageRead,notice:questNotice,actionGroups,questOptions,starters,storyReminders,invitationScene:automatic?.choices?.some(option=>option.natural)?automatic:null,collapsed:!serviceCard&&(stageDock?shared.nativeMenuOpen!==true:shared.nativeMenuOpen===false),onOpen:()=>{sessions.set(gameId,{...(sessions.get(gameId)||{}),nativeMenuOpen:true});notify(gameId);}}));
    return h('div',{'data-kanto-native-stage':true,'data-kanto-mode':mode,role:embedded&&mode!=='story'?'dialog':undefined,'aria-modal':embedded&&mode!=='story'?true:undefined,'aria-label':embedded&&mode!=='story'?'训练家菜单':undefined,onKeyDown:embedded?e=>{if(mode!=='story'){e.stopPropagation();if(e.key==='Escape'){e.preventDefault();change('story');setMenuOpen(false);}}}:undefined,className:'kanto-stage-shell'+(fullscreen?' is-fullscreen':'')+(nativeHost?' is-native-host':'')+(embedded?' is-embedded':'')+(menuOpen?' is-dock-open':''),style:{height:'100%',minHeight:0,flex:'1 1 auto'}},
      moments,
      embedded?h('nav',{className:'kanto-native-toolbar','aria-label':'舞台训练家菜单',onClick:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation()},
        h('strong',null,world?.地图?.地点||'关都旅程'),world?h('small',null,`₽ ${world.训练家?.金钱??0}`):null,
        mode!=='story'?button('返回剧情',()=>{change('story');setMenuOpen(false);}):null,
        menuOpen&&mode==='story'&&!starters.length?['party','bag','quests','map'].map(tab=>h('span',{key:tab,'data-stage-menu':tab},button(({party:'精灵',bag:'背包',quests:'任务',map:'地图'})[tab],()=>requestMode(tab),busy||!data))):null,
        mode==='story'&&['pending','active'].includes(world?.战斗?.状态)&&!starters.length?button(world.战斗.状态==='active'?'继续对战':'进入对战',()=>requestMode('battle'),busy||!data?.writable,'kanto-action is-primary'):null,
        menuOpen&&mode==='story'?button('对战设置',toggleSettings,!data):null,
        mode==='story'?button(starters.length?'选择伙伴':menuOpen?'收起操作':'旅途操作',()=>setMenuOpen(v=>!v),!data):null):null,
      stageHeader,
      embedded&&mode==='story'&&world?.战斗?.状态==='pending'&&data?.battlePreview?h('aside',{className:'kanto-embedded-prep',style:{pointerEvents:'auto',alignSelf:'flex-start',maxHeight:'35vh',overflow:'auto',background:'#203d35',color:'#e8dcc7',padding:'8px 12px',borderRadius:10}},
        (data.battlePreview.specialRules||[]).map((text,i)=>h('small',{key:i,style:{display:'block'}},'特殊规则：'+text)),battlePreviewCard(data.battlePreview,stageAssets),battleLineupSummary(data.battleLineup),namingPrompt):embedded&&namingPrompt?h('aside',{className:'kanto-embedded-prep',style:{pointerEvents:'auto',alignSelf:'flex-start',maxHeight:'45vh',overflow:'auto'}},namingPrompt):null,
      h('div',{className:'kanto-stage-viewport'},mode==='story'
        ?(embedded?null:
        (nativeHost&&!shared.serviceScene?h('section',{className:'kanto-native-journey'},
          h('small',null,'关都旅程 · 原生舞台联动'),h('h2',null,world?.地图?.地点||'读取旅程…'),
          h('p',null,theater?.dialogue||'剧情、立绘与音乐由 DSH 原生舞台控制。'),
          world?.剧情?.初始御三家已选===true?h('div',{className:'kanto-native-partners'},(world?.队伍||[]).map(mon=>h('div',{key:mon.uid},
            h('img',{src:stageAssets?asset(ui,`assets/pokemon/${mon.闪光?'shiny/':''}${mon.图鉴编号}.png`,stageAssets):undefined,alt:mon.昵称}),
            h('strong',null,mon.昵称),h('span',null,`Lv.${mon.等级} · HP ${mon.当前HP}/${mon.能力值?.hp||'—'}`)))):null,
          ['active','pending'].includes(world?.战斗?.状态)&&!starters.length?h('section',{className:'kanto-native-encounter'},
            h('small',null,world.战斗.状态==='active'?'未完成的对战':'当前遭遇'),
            h('h3',null,world?.遭遇?.训练家||'野生宝可梦'),
            h('p',null,(world?.遭遇?.队伍||[]).map(mon=>`${mon.闪光?'✦ 闪光 ':''}${mon.昵称} Lv.${mon.等级}${Object.values(mon.个体值||{}).length===6&&Object.values(mon.个体值).every(n=>n===31)?' · 6V':''}`).join(' / ')),
            button(world.战斗.状态==='active'?'继续这场对战':'进入这场对战',()=>requestMode('battle'),busy||!data?.writable,'kanto-action is-primary')):null,
          close?button('返回原生舞台',close,false,'kanto-action is-primary'):null)
          :h(TheaterScene,{ctx,gameId,stage,theater,stageAssets,beat,beats,index,scene:data?.presentation?.scene,service:sceneView,busy,reducedMotion:reducedEffects||!effectsEnabled,playerName:world?.训练家?.姓名,onServiceChoice:prepare,advance:advanceScene,footer:readableStageFooter(footer,beats,index),notice:journal,onMode:requestMode,sceneRef})))
        :h(BattleFrame,{key:gameId,ctx,gameId,mode,musicEnabled,effectsEnabled,animationSpeed,reducedEffects,onChange:change,onRefresh:refresh,onPrepare:prepare,onQuestReceipt:(result,request)=>showQuestReceipt(result,{payload:request.payload},questService(result,request.action,request.payload,true)),onReturn:nativeHost?close:undefined,onPreferences:value=>{if(typeof value.music==='boolean')setMusic(value.music);if([1,2,4].includes(value.speed))setSpeed(value.speed);if(typeof value.effects==='boolean')setEffects(value.effects);if(typeof value.reducedEffects==='boolean')setReduced(value.reducedEffects);}})),
      embedded&&sceneView?h('section',{className:'kanto-native-cutscene'+(reducedEffects||!effectsEnabled?' is-reduced':''),'aria-label':sceneView.summary||'关都剧场',tabIndex:0,onClick:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation(),
        onKeyDown:e=>{if((e.key==='Enter'||e.key===' ')&&!e.target?.closest?.('button,a,summary,input,textarea,select')){e.preventDefault();e.stopPropagation();nextLine();}}},
        h(TheaterScene,{ctx,gameId,stageAssets,theater,scene:data?.presentation?.scene,service:{kind:'clue',...sceneView},notice:error,busy,reducedMotion:reducedEffects||!effectsEnabled,playerName:world?.训练家?.姓名,onServiceChoice:prepare,advance:nextLine,onCloseScene:closeScene,onMode:requestMode})):null,
      settingsCard,
      h('div',{className:'kanto-stage-dock',onClick:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation()},
        assetNotice,!embedded?namingPrompt:null,
        mode==='story'&&!preview&&world?.战斗?.状态==='pending'?h(R.Fragment,null,
          (data?.battlePreview?.specialRules||[]).map((rule,index)=>h('p',{key:index,className:'kanto-stage-notice'},rule)),
          battlePreviewCard(data?.battlePreview),battleLineupSummary(data?.battleLineup)):null,
        waitingForReply?h('p',{role:'status',className:'kanto-stage-notice'},'已发送，等待剧情回应…'):null,
        mode==='story'&&preview?encounterEditor||h('div',{className:'kanto-stage-prompt',role:'region','aria-label':'准备行动'},h('label',{className:'kanto-draft-label'},'编辑这次行动',h('textarea',{'aria-label':'行动草稿',value:preview.text,maxLength:4000,onChange:e=>setPreview({...preview,text:e.target.value}),disabled:busy})),h('div',{className:'kanto-draft-actions'},h('small',null,'可以改写。只有点发送，剧情才会继续。'),button(busy?'正在发送…':'发送并继续剧情',confirm,busy||!data?.writable||!preview.text.trim(),'kanto-action is-primary'),button('放到输入框',()=>{ui.setInput?.({gameId,text:preview.text});setPreview(null);}),button('取消',()=>setPreview(null)))):null,
        mode==='story'&&!preview&&starters.length?h('div',{className:'kanto-stage-starters','aria-label':'选择最初的伙伴'},starters.map(option=>starterCard(option,prepare,busy||!data?.writable||!option.enabled,stageAssets?.assetRoot?asset(ui,`assets/pokemon/${option.payload.id}.png`,stageAssets):undefined))):null,
        mode==='story'&&!preview&&actionGroups.length?h('div',{className:'kanto-stage-action-groups'},actionGroups.map(group=>{
          const available=group.options.filter(option=>option.enabled);
          const unavailable=group.options.filter(option=>!option.enabled);
          return h('div',{key:group.id,className:'kanto-action-group',role:'group','aria-label':group.label},
            h('small',{className:'kanto-action-group-label'},group.label),
            h('div',{className:'kanto-stage-actions'},available.map(renderLocalOption),
              unavailable.length?h('details',{className:'kanto-unavailable-actions'},
                h('summary',null,`暂不可用 · ${unavailable.length}`),
                h('div',null,unavailable.map(renderLocalOption))):null));
        })):null,
        mode==='story'&&!preview&&!starters.length?h('div',{className:'kanto-social-tabs'},companionOptions.length?button(companionOptions[0].label,()=>prepare(companionOptions[0]),busy||!data?.writable||!companionOptions[0].enabled):null,questOptions.length?button(questsOpen?'收起当地委托':`当地委托 · ${questOptions.length}`,()=>{setQuestsOpen(v=>!v);setSocialOpen(false);}):null):null,
        mode==='story'&&!preview&&questsOpen?h('div',{className:'kanto-quest-offers'},questOptions.map(option=>{
          const deepId=option.payload?.deepQuestId,id=deepId||option.payload?.questId;
          const card=world?.任务?.find(item=>deepId?item.id==='deep-quest:'+id:item.questId===id);
          const detail=deepId?data.gadgets?.quests?.find(item=>item.id===id):data.mythicalQuests?.quests?.find(item=>item.id===id);
          const reward=detail?.rewardPreview||card?.奖励预告;
          return h('article',{key:option.id+':'+id},
            h('strong',null,detail?.title||card?.标题||option.label),
            h('small',null,detail?.npcName||option.payload?.npcName||card?.委托人||'当地委托'),
            h('p',null,detail?.description||detail?.objective||card?.描述||card?.description||option.label),
            deepId&&detail?.currentStage?.description?h('p',null,detail.currentStage.description):null,
            reward?h('small',null,typeof reward==='string'?reward:JSON.stringify(reward)):null,
            option.reason?h('small',null,option.reason):null,
            button(deepId&&option.id==='deep-quest-accept'?'了解委托与调查方案':option.label,()=>prepare({...option,enabled:deepId&&option.id==='deep-quest-accept'?true:option.enabled}),busy||(!option.enabled&&option.id!=='deep-quest-accept')));
        })):null,
        h('nav',{className:'kanto-stage-nav','aria-label':'训练家菜单'},mode!=='story'?button('返回剧情',()=>change('story')):null,
          mode==='story'&&finished&&!starters.length&&automatic?.choices?.some(option=>option.natural)?button(busy?'正在进入对战…':'接受剧情对战',()=>acceptStoryBattle(),busy||!data?.writable,'kanto-action is-primary'):null,
          world?.战斗?.状态==='active'&&mode!=='battle'?button('继续战斗',()=>change('battle'),false,'kanto-action is-primary'):null,
          mode!=='battle'&&!starters.length&&!embedded?['party','bag','quests',...(data?.shop?.available?['shop']:[]),'map'].map(tab=>h('span',{key:tab,'data-stage-menu':tab},button(({party:'精灵',bag:'背包',quests:'任务',shop:'走进商店',map:'地图'})[tab],()=>requestMode(tab),busy))):null,
          null),
        world?.战斗?.奖励?h('details',{className:'kanto-stage-rewards'},h('summary',null,'本场结算 · 金币 +',world.战斗.奖励.金币||0),h('p',null,(world.战斗.奖励.经验||[]).map(item=>`${item.昵称} 经验 +${item.获得}${item.升级?`，升${item.升级}级`:''}`).join('；')||'经验 +0'),world.战斗.奖励.联盟整备?.length?h('p',null,'联盟整备 · '+world.战斗.奖励.联盟整备.join('、')):null,h('p',null,'物品：',(world.战斗.奖励.物品||[]).map(item=>`${item.名称} ×${item.数量}`).join('、')||'无','；徽章：',(world.战斗.奖励.徽章||[]).join('、')||'无')):null,
        !data?.writable?h('p',{className:'kanto-stage-notice',role:'status'},'DSH 正在生成或后台结算，完成后可继续操作。'):null,
        error?h('p',{className:'kanto-stage-notice',role:'alert'},error,' ',button('重新读取',retryStageRead)):null),
      embedded&&error?h('p',{role:'alert',className:'kanto-native-alert',onClick:e=>e.stopPropagation()},error,' ',button('重试',retryStageRead)):null,
      h('style',null,STAGE_SHELL_FALLBACK_CSS+(stageAssets?.css||'')+THEATER_CSS+(embedded?NATIVE_DOCK_CSS:'')+STAGE_ATLAS_CSS));
  }
