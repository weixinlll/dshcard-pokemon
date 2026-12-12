  // The host's general voice defaults to browser speech. Require a resolved
  // character source before invoking it. Use device speech only for a figure
  // with that source selected in Tavern.
  let stopPluginSpeech;
  function playPluginSpeech(ui,line,{onDevice,onFinish}={}){
    stopPluginSpeech?.();
    const request=new AbortController();
    const stop=()=>{
      if(stopPluginSpeech!==stop)return;
      stopPluginSpeech=null;
      request.abort();
      ui.stopSpeech?.();
    };
    const finish=played=>{
      if(stopPluginSpeech!==stop)return;
      stopPluginSpeech=null;
      onFinish?.(played);
    };
    stopPluginSpeech=stop;
    (async()=>{
      const prefs=globalThis.forkStageAudioDiagnostics?.()?.prefs;
      if(prefs?.muted?.master||prefs?.muted?.voice)return finish(true);
      const response=await fetch('/api/dsh-tavern/openAssetPackVoice',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({sessionId:line.gameId,alias:line.speaker}),signal:request.signal});
      if(!response.ok)return finish(false);
      const source=await response.json();
      if(stopPluginSpeech!==stop)return;
      if(!source.available||!(source.voice||source.browser))return finish(false);
      if(source.browser)onDevice?.();
      finish(Boolean(await ui.speak?.(line)));
    })().catch(()=>finish(false));
    return stop;
  }
  function useBattleVoice(ui,gameId,enabled,onUnavailable){
    const owner=useRef(null),audible=useRef(enabled);audible.current=enabled;
    function stop(){
      owner.current?.();
      owner.current=null;
    }
    useEffect(()=>{if(!enabled)stop();return stop;},[ui,gameId,enabled]);
    function play(line){
      if(!audible.current || !line?.text || !line.speaker)return;
      const key=JSON.stringify([line.battleId,line.storyTurn,line.textVersion,line.seq,line.cue||'ai']);
      const session=sessions.get(gameId)||{};
      if(session.lastBattleVoice===key)return;
      sessions.set(gameId,{...session,lastBattleVoice:key});
      stop();
      owner.current=playPluginSpeech(ui,{gameId,speaker:line.speaker,text:line.text,emotion:line.emotion||'neutral'},
        {onFinish:played=>{owner.current=null;if(!played)onUnavailable?.();}});
    }
    return {play,stop};
  }
  function useQuestSpeech(ui,gameId,scene,lineIndex,enabled,cast=[]){
    const line=enabled&&scene?.questDialogue?(scene.lines?.length?scene.lines[lineIndex]:scene):null;
    const speaker=line?.speaker&&!line.suppressCast?line.speaker:'';
    const person=speaker&&cast.find(row=>[row.id,row.key,row.trainerId].includes(line.portraitId)&&line.portraitId);
    const voiceName=person?.name||speaker;
    const emotion=line?.emotion||'neutral';
    const text=speaker?spokenQuestText(line):'';
    const identity=scene?.key||scene?.id||scene?.questId;
    useEffect(()=>{
      if(text)return playPluginSpeech(ui,{gameId,speaker:voiceName,text,emotion});
    },[ui,gameId,identity,lineIndex,voiceName,text,emotion]);
  }
  function spokenQuestText(line){
    const text=String(line.voiceText??line.text??'').trim();
    if(line.voiceText!==undefined)return text;
    // Scripted scenes can mix an acting direction with spoken dialogue.
    const quoted=[...text.matchAll(/(?:^|[。：！？])\s*“([^”]+)”/gu)].map(match=>match[1]);
    return quoted.length?quoted.join(' '):text.replace(/^([^：\n]+)：/u,(prefix,name)=>name===line.speaker?'':prefix);
  }
  function BattleFrame({ctx,gameId,mode,initialState,onChange,onRefresh,onPrepare,onQuestReceipt,onPreferences,onReturn,onBattleMessage,musicEnabled=true,musicManaged=false,effectsEnabled=true,animationSpeed=1,reducedEffects=false,inline=false,management=false,stageDrawer=false,targetUid=''}){
    const ui=ctx.tavernUi,frame=useRef(null),port=useRef(null),runtime=useRef(null),head=useRef(initialState||{}),handler=useRef(null);
    const nonce=useRef(globalThis.crypto?.randomUUID?.()||`kanto-${Date.now()}-${Math.random()}`);
    const spoken=useBattleVoice(ui,gameId,effectsEnabled && mode==='battle',()=>deliver({channel:CHANNEL,bridge:nonce.current,type:'battle-voice-unavailable'}));
    const momentStop=useRef(null);
    useEffect(()=>()=>{momentStop.current?.();momentStop.current=null;},[gameId]);
    const [bundle,setBundle]=useState(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[connected,setConnected]=useState(false);
    const battle=mode==='battle',query=`?native=1&mvu=1&battle=${battle?1:0}&roster=${battle?0:1}&tab=${encodeURIComponent(mode)}&bridge=${nonce.current}${targetUid?'&target='+encodeURIComponent(targetUid):''}`;
    const audioSettings=useRef({});audioSettings.current={music:musicEnabled,musicManaged,effects:effectsEnabled,speed:animationSpeed,reducedEffects};
    const initialMusicManaged=useRef(musicManaged);
    const initialSnapshot=useRef(initialState);
    const base=ASSET_ROOT+'index.html',doc=useMemo(()=>bundle&&!inline?documentFor(bundle,base,query,initialMusicManaged.current):'',[bundle,base,query,inline]);
    const deliver=data=>{if(runtime.current)runtime.current.deliver(data);else port.current?.postMessage(data);};
    useEffect(()=>{deliver({channel:CHANNEL,bridge:nonce.current,type:'audio-settings',...audioSettings.current});},[musicEnabled,musicManaged,effectsEnabled,animationSpeed,reducedEffects]);
    useEffect(()=>{
      let active=true;setError('');
      const read=()=>inline?readResources(ui,gameId,'battle'):ui.callHost(PLUGIN+'/view',{gameId});
      const load=inline&&!retry?()=>staticRequest('native-view',gameId,read):read;
      freshAssets(gameId,load).then(value=>{if(active)setBundle(value);})
        .catch(error=>{if(active)setError(error.message);});
      return()=>{active=false;};
    },[gameId,retry,inline]);
    useEffect(()=>ui.watchTurnState?.(gameId,value=>{
      const old=head.current;head.current=value||{};
      if(turnStateChanged(old,head.current))deliver({channel:CHANNEL,bridge:nonce.current,type:'mvu-refresh'});
    }),[gameId]);
    handler.current=async(data,reply)=>{
      if(!data||data.channel!==CHANNEL||data.bridge!==nonce.current)return;
      if(data.type==='journey-moment'){
        const parent=frame.current?.closest('.fork-gal-stage,[data-kanto-stage-battle]')||frame.current;
        if(parent){momentStop.current?.();momentStop.current=window.KantoJourneyFx?.present(parent,gameId,data.cue,{speed:animationSpeed,reduced:reducedEffects});}
        return;
      }
      if(data.type==='battle-message'&&inline){onBattleMessage?.(String(data.text||'').slice(0,2000));return;}
      if(data.type==='stage-return'){if(onReturn){onReturn();return;}onChange('story');onRefresh(mode==='battle'?'scene':undefined);return;}
      if(data.type==='story-intent'&&['travel','heal','starter','bond','care','train','camp','quest-accept','quest-turn-in','deep-quest-accept','deep-quest-advance','deep-quest-claim','quest-preview'].includes(data.action)){if(!management||stageDrawer)onChange('story');onPrepare?.({id:data.action,label:data.label||'继续旅程',payload:data.payload||{}});return;}
      if(data.type==='open-battle'){onChange('battle');return;}
      if(data.type==='open-roster'){onChange(modes.has(data.tab)?data.tab:'party');return;}
      if(data.type==='music-cue'&&battle&&musicManaged){
        postStageBattleMusic(gameId,data.key,data.loop!==false,data.battleId);
        return;
      }
      if(data.type==='music-change'){
        if(battle||!musicManaged){
          ui.setMusicEnabled?.(data.enabled);
          onPreferences?.({music:data.enabled});
        }
        return;
      }
      if(data.type==='presentation-change'){onPreferences?.(data);return;}
      if(data.type==='battle-voice' && battle){spoken.play(data.line);return;}
      if(data.type==='battle-voice-stop'){spoken.stop();return;}
      if(data.type==='ui-cue'){playKantoCue(data.cue,effectsEnabled);return;}
      if(typeof data.requestId!=='string'||data.requestId.length>120)return;
      const route=String(data.path||'').replace(/^\/api\//,''),answer=(body,error)=>{try{reply({channel:CHANNEL,bridge:nonce.current,requestId:data.requestId,body,error});}catch{}};
      if(!routes.has(route)){answer(null,{message:'不支持的操作。'});return;}
      try{
        const read=['dex','mvu','state','presentation'].includes(route),body=data.body&&typeof data.body==='object'?data.body:{};
        if(route==='frlg-runtime'){if(body.revision!==bundle?.sourceAnimationRevision||body.runtimeRevision!==bundle?.runtimeRevision)throw new Error('FRLG runtime revision与当前舞台素材版本不符。');answer(await loadFrlgRuntime(body.revision,body.runtimeRevision));return;}
        const request=()=>ui.callHost(PLUGIN+'/'+route,{...body,...(battle&&route==='mvu'?{view:'battle-play-v2'}:{}),...(!read?{turn:head.current.turn,textVersion:head.current.textVersion}:{}),gameId});
        const result=route==='dex'?await staticRequest('dex',gameId,request):await request();
        answer(result);
        if(battle&&route==='mvu'&&result?.battle?.ended&&result.world?.战斗?.状态==='finished')onRefresh?.(route,result.world.战斗);
        if(mode==='quests'&&route==='scene'&&result?.questActionResult?.action===body.action)onQuestReceipt?.(result,body);
        else if(!read&&!['action','battle','battle-dialogue'].includes(route))onRefresh(route);
      }catch(e){answer(null,{message:e.message||'操作失败',code:e.code});}
    };
    useEffect(()=>{
      if(!inline||!bundle)return;
      let active=true,mounted=null,serial=0;
      const lifetime=new AbortController();setConnected(false);
      const transport={
        emit:data=>{if(active)handler.current?.(data,()=>{});},
        request:(path,body,signal)=>new Promise((resolve,reject)=>{
          const signals=signal?[signal,lifetime.signal]:[lifetime.signal];
          const abort=()=>finish(reject,Object.assign(new Error('已返回舞台。'),{name:'AbortError'}));
          const finish=(callback,value)=>{for(const item of signals)item.removeEventListener('abort',abort);callback(value);};
          if(signals.some(item=>item.aborted)){abort();return;}
          for(const item of signals)item.addEventListener('abort',abort,{once:true});
          handler.current?.({channel:CHANNEL,bridge:nonce.current,requestId:'stage-'+(++serial),path,body},reply=>{
            if(reply.error)finish(reject,Object.assign(new Error(reply.error.message),{code:reply.error.code}));else finish(resolve,reply.body);
          });
        })
      };
      // Compile the existing renderer into the card's trusted client at build
      // time. Plugin asset URLs intentionally use octet-stream on older hosts,
      // so importing a separate browser module is not portable there.
      Promise.resolve().then(()=>{
        if(!active)return;
        mounted=mountNativeBattle(frame.current,{bundle,baseUrl:new URL(base,window.location.origin).href,query,musicManaged:initialMusicManaged.current,initialState:initialSnapshot.current,initialDex:staticRequest('dex',gameId,()=>nativeDex(ui,gameId)),transport,stageCss:management?NATIVE_MANAGER_CSS+(stageDrawer?STAGE_DRAWER_RUNTIME_CSS:''):NATIVE_BATTLE_CSS});
        runtime.current=mounted;mounted.deliver({channel:CHANNEL,bridge:nonce.current,type:'audio-settings',...audioSettings.current});setConnected(true);
      }).catch(error=>{if(active)setError(error.message||'战斗演出未能载入。');});
      return()=>{active=false;lifetime.abort();mounted?.dispose();if(runtime.current===mounted)runtime.current=null;};
    },[inline,bundle,base,query,management,stageDrawer]);
    const connect=()=>{
      const node=frame.current,view=node?.ownerDocument?.defaultView;
      if(!view?.MessageChannel){setError('消息通道不可用，请重新载入 DSH。');return;}
      port.current?.close();setConnected(false);const channel=new view.MessageChannel();port.current=channel.port1;
      channel.port1.onmessage=event=>{
        const data=event.data;if(data?.channel!==CHANNEL||data.bridge!==nonce.current)return;
        if(data.type==='bridge-connected'){setConnected(true);channel.port1.postMessage({channel:CHANNEL,bridge:nonce.current,type:'audio-settings',...audioSettings.current});channel.port1.postMessage({channel:CHANNEL,bridge:nonce.current,type:'bridge-ready'});return;}
        handler.current?.(data,payload=>channel.port1.postMessage(payload));
      };
      channel.port1.start();node.contentWindow.postMessage({channel:CHANNEL,bridge:nonce.current,type:'bridge-connect'},'*',[channel.port2]);
    };
    useEffect(()=>{
      if(inline)return;
      const view=frame.current?.ownerDocument?.defaultView||window;
      const receive=event=>{if(event.source===frame.current?.contentWindow)handler.current?.(event.data,payload=>event.source.postMessage(payload,'*'));};
      view.addEventListener('message',receive);return()=>{view.removeEventListener('message',receive);};
    },[bundle,inline]);
    // Listener replacement can run after the next iframe has connected.
    // Only component teardown owns closing the current connection.
    useEffect(()=>()=>{port.current?.close();},[]);
    if(error)return h('div',{role:'alert'},error,' ',h('button',{onClick:()=>{setBundle(null);setError('');setRetry(v=>v+1);}},'重试连接'));
    if(!bundle)return h('p',{role:'status'},'正在读取原生 MVU…');
    return h('div',{style:{height:'100%',minHeight:0,position:'relative'},'data-kanto-connection':connected?'ready':'connecting'},inline
      ?h('div',{ref:frame,'data-kanto-battle-runtime':true,style:{height:'100%',minHeight:0}})
      :h('iframe',{ref:frame,srcDoc:doc,onLoad:connect,title:battle?'剧场内宝可梦战斗':'剧场内训练家状态',allow:'autoplay',style:{border:0,width:'100%',height:'100%',display:'block'}}));
  }
  const NATIVE_BATTLE_CSS=`
:host{display:block;height:100%;min-height:0}
.kanto-runtime-body.native-mode.battle-focus{
  --ink:#24242a;--journey-ink:#24242a;--journey-line:#d3d3dc;
  height:100%;min-height:0;min-width:0;margin:0;background:transparent;overflow:hidden;color:#24242a;font-family:system-ui,"Microsoft YaHei",sans-serif;
  .app-shell,.battle-layout,.main-column{background:transparent;font-family:inherit}
  .main-column{padding:0;gap:8px}
  .battle-layout{padding:0;gap:8px}
  .battle-card{border:0;border-radius:6px;background:transparent;box-shadow:none;isolation:isolate}
  .arena{background:transparent;border:0;min-height:0}
  .arena.field-footing{background:#83c7a1}
  .battle-vignette{opacity:.14}
  .battle-meta{background:#15323cf0;color:#f5ccaa;border:1px solid #8ba5a3;border-radius:6px;padding:5px 12px;height:auto;min-height:30px}
  .battle-meta span:first-child{color:#f1eee0}
  .status-card{background:#edf1e9f5;color:#24242a;border:1px solid #a2b7b3;border-radius:6px;box-shadow:0 4px 16px #20202a20}
  .status-name strong,.hp-caption,.hp-caption b,.status-name span{color:#24242a}
  .hp-track{background:#dddde5}.hp-track i{background:#40c5ac}.hp-track i.low{background:#e5b34c}.hp-track i.critical{background:#dc3469}
  .boost-label,.boost-label.has-boosts{color:#dc3469}.boost-label.has-boosts,.mon-condition{background:#40c5ac30}
  .mon-condition[data-status=""]{color:#686873}
  .dialogue{position:absolute;z-index:12;left:50%;top:38px;bottom:auto;translate:-50% 0;width:min(600px,48%);min-height:0;max-height:92px;overflow:auto;padding:10px 18px;border-radius:7px;border:1px solid #a8bfbd66;background:#132c37ed;box-shadow:0 8px 30px #14222944;color:#f8f1e3;font:500 16px/1.5 system-ui}
  .dialogue p{margin:0}.dialogue-head{display:none}
  .dialogue p{color:#f8f1e3}.event-counter{color:#aebfbe}.dialogue-caret{border-left-color:#edc29a}
  .main-column .action-card{color:#193441;border:1px solid #a8bfbd;border-radius:7px;background:#edf1e9f7;box-shadow:0 8px 28px #152a3840;padding:12px 16px}
  .main-column .battle-result{background:#162e38;border:1px solid #719197;color:#f8f1e3;padding:10px;border-radius:6px}
  .main-column .battle-result>strong{color:#253e3c}
  .main-column .battle-result .battle-growth-detail{color:#3c5349}
  .action-head h2,.action-head-tools,.action-hint,.round-footer p,.battle-panel-hint{color:#24242a}
  button,select,input{font-family:inherit}
  .battle-speed-action,.battle-speed-action select{color:#24242a}
  .battle-speed-action select,.focus-toggle,.battle-command-bar button,.move-button,.tool-button,.battle-bag-item{border:1px solid #d3d3dc;border-radius:5px;background:#f7f7f8;color:#24242a;box-shadow:none}
  .battle-command-bar{background:transparent}
  .battle-command-bar button[data-battle-tab]{background:#1c3843;color:#f7f1e4}
  .battle-command-bar button[data-battle-tab][aria-selected=true]{background:#335761;color:#fff;border-color:#9ab6b5}
  .move-button:hover:not(:disabled){background:#e5eeea;border-color:#719497}
  .move-name,.move-bottom,.move-hint,.move-description{color:#24242a}
  .type-pill{color:#24242a;background:#eeeef3}
  .battle-free-command{background:transparent;border-color:#d3d3dc}
  .battle-free-command input{background:#f7f7f8;color:#24242a;border-color:#40c5ac}
  .battle-free-command button{background:#dc3469;color:#fff;border-color:#40c5ac}
  .battle-free-command p{color:#dc3469}
  @media(max-width:680px){
    .dialogue{top:112px;width:90%}
    .action-card{padding:9px 10px;border-radius:6px;flex-basis:220px;height:220px}
    .status-card{width:min(38%,210px);padding:6px 9px;border-radius:5px}
    .status-name strong{font-size:12px}.status-name span,.hp-caption,.hp-caption b{font-size:10px}
    .mon-condition,.boost-label{font-size:9px}.hp-track{height:6px;margin-top:4px}
    .foe-status{top:5%;left:2%}.player-status{right:2%;bottom:5%}
    .player-sprite{height:44%;width:46%;bottom:5%;left:2%}
    .foe-sprite{height:44%;width:42%;top:4%;right:3%}
  }
}
`;  // 舞台台词取自整轮正文的拆分；宿主没剥干净的初始化变量块在这里兜底。
