  const STAGE_SETTINGS_CSS=`
.kanto-settings-fallback{height:100%;position:relative;background:#17303a}
.kanto-settings-card{position:absolute;z-index:5;top:72px;right:16px;width:min(420px,calc(100% - 32px));max-height:calc(100% - 96px);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;pointer-events:auto;background:#edf0e7;color:#213943;border:1px solid #8ba6a5;border-radius:7px;padding:14px 16px;font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;box-shadow:0 8px 28px #10252b50;backdrop-filter:none}
.kanto-settings-fallback .kanto-settings-card{top:16px;max-height:calc(100% - 32px);right:50%;transform:translateX(50%)}
.kanto-settings-card header{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:12px}
.kanto-settings-card h2{font-size:20px;margin:0;color:inherit}.kanto-settings-card p{margin:7px 0;color:#4d6466;font-size:13px}
.kanto-settings-card .kanto-setting-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:8px 0;border-top:1px solid #a6bab279}
.kanto-settings-card select,.kanto-settings-card button{font:inherit;border:1px solid #9aafa8;border-radius:5px;background:#f7f5e9;color:#213943;padding:6px 9px;max-width:62%;min-height:40px}
.kanto-settings-card header button{background:#23424c;border-color:#23424c;color:#f8f1e3;min-width:58px}
.kanto-settings-card button:hover:not(:disabled){border-color:#497773}.kanto-settings-card select:focus-visible,.kanto-settings-card button:focus-visible{outline:2px solid #2875ab;outline-offset:2px}
.kanto-settings-card :disabled{opacity:.5}
.kanto-settings-card details{margin-top:12px;padding-top:10px;border-top:1px solid #a6bab279}.kanto-settings-card summary{cursor:pointer;color:#213943;font-weight:600}
.kanto-settings-card .kanto-setting-row:has(input[type=checkbox]){min-block-size:44px;cursor:pointer}
.kanto-settings-card input[type=checkbox]{appearance:none;display:grid;align-items:center;flex:none;inline-size:36px;block-size:20px;margin:0;border:1px solid #728f87;border-radius:10px;background:#d5e2d8;cursor:pointer}
.kanto-settings-card input[type=checkbox]::before{content:'';display:block;inline-size:12px;block-size:12px;margin-inline:3px;border-radius:50%;background:#496e68}
.kanto-settings-card input[type=checkbox]:checked{background:#2d5f58;border-color:#2d5f58}
.kanto-settings-card input[type=checkbox]:checked::before{justify-self:end;background:#f5f1df}
@media(forced-colors:active){.kanto-settings-card input[type=checkbox]{appearance:auto}}
.kanto-settings-card input[type=checkbox]:focus-visible{outline:3px solid #2377ce;outline-offset:3px}
.kanto-settings-card .kanto-setting-defaults{font-size:12px;color:#4d6466;border-left:2px solid #af594d;padding:4px 9px;margin:4px 0 10px}
.kanto-settings-card [role=alert]{color:#b42b50}
@media(max-width:640px){.kanto-settings-card{right:8px;top:68px;width:calc(100% - 16px);max-height:calc(100% - 84px);padding:12px 14px}}
`;
  function CastVoiceShelf({ui,gameId,assets,language,setting,locked}){
    const voices=assets?.castVoices?.people||[];
    const [selection,select]=useState(''),[take,setTake]=useState('line');
    const [status,setStatus]=useState(''),[sampleFallback,setSampleFallback]=useState(false);
    const request=useRef(null);
    function stopAudition(){
      if(request.current){request.current=null;ui.stopSpeech?.();}
    }
    useEffect(()=>stopAudition,[ui,gameId]);
    const voice=voices.find(row=>row.id===selection)||voices[0];
    if(!voice||!assets?.nativeAssetRoot)return h('p',{role:'status'},'正在读取人物声音库…');
    const role=language==='en'?assets.castVoices.englishRoles[voice.englishRole]:null;
    const labels={line:'登场',pressure:'受到压制',turnaround:'抓住机会',loss:'落败'};
    const fish=assets.castVoices.fishVoices[voice.fishVoice];
    const clips=role?.cues||voice.auditions;
    const selectedTake=clips?.[take]?take:'line';
    const clip=clips?.[selectedTake];
    const live=Boolean(!role&&clip&&ui.speak);
    const url=role?assets.nativeAssetRoot+clip.file:fish.sample;
    function resetAudition(){
      stopAudition();
      setStatus('');
      setSampleFallback(false);
    }
    async function playAudition(){
      if(request.current){resetAudition();return;}
      const ticket={};
      request.current=ticket;
      setSampleFallback(false);
      setStatus('正在请求配音…');
      let played=false;
      try{played=await ui.speak({gameId,speaker:voice.name,text:clip.text,emotion:clip.emotion});}
      catch{}
      if(request.current!==ticket)return;
      request.current=null;
      setSampleFallback(!played);
      setStatus(played?'':'这句暂时没能生成。也可以播放下方的公开样音。');
    }
    return h('section',{'aria-label':'配音试听'},
      h('label',{className:'kanto-setting-row'},'配音语言',h('select',{value:language,disabled:locked,onChange:e=>{resetAudition();setting({voiceLanguage:e.target.value});}},h('option',{value:'zh-CN'},'普通话'),h('option',{value:'en'},'英语（固定对白）'))),
      h('label',{className:'kanto-setting-row'},'试听人物',h('select',{value:voice.id,onChange:e=>{resetAudition();select(e.target.value);setTake('line');}},voices.map(row=>h('option',{key:row.id,value:row.id},row.name)))),
      (role||live)&&Object.keys(clips).length>1?h('label',{className:'kanto-setting-row'},'试听片段',h('select',{value:selectedTake,onChange:e=>{resetAudition();setTake(e.target.value);}},Object.keys(clips).map(id=>h('option',{key:id,value:id},labels[id])))):null,
      h('p',null,role||live?clip.text:'Fish Audio 音色试听 · '+fish.name),
      live?h('button',{type:'button',onClick:playAudition},request.current?'停止试听':'试听这句'):null,
      h('div',{role:'status'},status),
      !live||sampleFallback?h('audio',{key:voice.id+url,controls:true,preload:'none',style:{width:'100%'},src:url,
        'aria-label':voice.name+(role?'的英语对白':'的公开样音')}):null,
      h('small',null,role?'英语游戏录音 · '+role.author:'音色发布者 · '+fish.creator),
      h('p',{className:'kanto-ai-setting-note'},'普通话和 AI 即兴对白使用酒馆的舞台配音。英语固定对白可离线播放。'));
  }
  function preferReducedMotion(){
    return window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches===true||window.navigator?.connection?.saveData===true;
  }
  function StageBattleSettings({ctx,ui,gameId,assets,data,busy,error,difficulty,modelCatalog,setting,animationSpeed,setSpeed,effectsEnabled,setEffects,reducedEffects,setReduced,close}){
    const done=useRef(null),[section,setSection]=useState('rules');
    useEffect(()=>{done.current?.focus({preventScroll:true});},[]);
    const world=data?.world,preferences=world?.设置||{},locked=busy||!data?.writable||world?.战斗?.状态==='active';
    const difficulties=(data?.difficultyOptions||[]).filter(option=>option.id!=='ai');
    const selectedDifficulty=difficulty==='ai'?'hard':difficulty;
    const modelDecisions=preferences.aiDecisions??difficulty==='ai',modelDialogue=preferences.battleDialogue??difficulty==='ai';
    const tier={easy:'章节队伍',normal:'章节队伍',hard:'挑战队伍',expert:'大师队伍'}[selectedDifficulty]||'章节队伍';
    const usesDefaults=preferences.版本==='fusion'&&preferences.battleMode==='mixed'&&preferences.bossTier==='auto';
    const row=(label,control)=>h('label',{className:'kanto-setting-row'},label,control);
    const check=(label,checked,action,disabled=false)=>row(label,h('input',{type:'checkbox',checked,disabled,onChange:event=>action(event.target.checked)}));
    return h('section',{className:'kanto-settings-card','aria-label':'旅程设置',onClick:event=>event.stopPropagation(),onWheel:event=>event.stopPropagation(),onKeyDown:event=>{
      event.stopPropagation();
      if(event.key==='Escape'){event.preventDefault();close?.();}
    }},
      h('style',null,STAGE_SETTINGS_CSS+STAGE_ATLAS_CSS),
      h('header',null,h('h2',null,'旅程设置'),close?h('button',{type:'button',ref:done,'data-kanto-sound':'close',onClick:close},'完成'):null),
      h('nav',{className:'kanto-settings-nav','aria-label':'设置分类'},[['rules','赛制'],['opponent','对手'],['show','演出与辅助'],['voices','人物配音'],['custom','自创']].map(([id,label])=>h('button',{key:id,type:'button','aria-pressed':id===section,onClick:()=>setSection(id)},label))),
      section==='custom'?h('div',{className:'kanto-y328-panel'},h(Y328RemoteTab,{ctx,gameId,data,assets,tab:'custom'})):null,
      section==='rules'?h(R.Fragment,null,row('旅程难度',h('select',{'aria-label':'旅程难度',value:selectedDifficulty,disabled:locked||!difficulties.length,onChange:event=>setting({difficulty:event.target.value,bossTier:'auto',aiDecisions:modelDecisions,battleDialogue:modelDialogue})},difficulties.map(({id,label})=>h('option',{key:id,value:id},id==='ai'?'AI 出招判断':label)))),
      h('p',{className:'kanto-setting-defaults'},usesDefaults?'火红＋叶绿 · 单双打混合 · 首领'+tier:'当前为旧规则，可切换到融合规则。'),
      data&&!usesDefaults?h('button',{type:'button',disabled:locked,onClick:()=>setting({version:'fusion',battleMode:'mixed',bossTier:'auto'})},'应用融合规则'):null,
      difficulties.find(option=>option.id===selectedDifficulty)?.description?h('p',null,difficulties.find(option=>option.id===selectedDifficulty).description):null,
      h('p',null,'夺得联盟冠军后，29 场地狱重赛可在原地反复挑战。报名时按队伍最高等级定级，中坚高 1 级、王牌高 2 级，最高 100 级。每场首胜只发一次纪念。'),
      data?.battleRuleOptions?.length?row('对战赛制',h('select',{'aria-label':'对战赛制',value:String(preferences.battleRules||'').startsWith('mono-')?'mono-random':preferences.battleRules||'standard',disabled:locked,onChange:event=>setting({battleRules:event.target.value})},battleRuleChoices(data.battleRuleOptions))):null,
      String(preferences.battleRules||'').startsWith('mono-')?h('p',{role:'status',className:'kanto-rule-draw'},'本次抽签：'+(data?.battleRuleOptions?.find(rule=>rule.id==='mono-random')?.drawnLabel||'单属性挑战')+'。只可派出符合属性的伙伴。'):null):null,
      section==='opponent'?h(R.Fragment,null,check('AI 出招判断',modelDecisions,value=>setting({aiDecisions:value}),locked),
      check('AI 即兴对白',modelDialogue,value=>setting({battleDialogue:value}),locked),
      h('p',{className:'kanto-ai-setting-note'},'只开对白时仍用本地战术；角色在本回合结算后接话，不读取剧情历史。'),
      (modelDecisions||modelDialogue)?h(R.Fragment,null,
        modelCatalog?.available?row('对手模型',h('select',{'aria-label':'对手模型',value:preferences.对手模型?JSON.stringify(preferences.对手模型):'',disabled:locked,onChange:event=>setting({aiModel:event.target.value?JSON.parse(event.target.value):null})},
          h('option',{value:''},'本局后台模型'),(modelCatalog.groups||[]).map(group=>h('optgroup',{key:group.provider,label:group.providerName||group.provider},group.models.map(model=>h('option',{key:model.id,value:JSON.stringify({provider:group.provider,model:model.id})},model.name||model.id)))))):
          row('对手模型',h('span',null,modelCatalog?.current?.model||'本局后台模型')),
        h('p',{className:'kanto-ai-setting-note'},'出招判断与人物对白各自启用；对白生成不阻挡下一次行动。')):null):null,
      section==='voices'?h(R.Fragment,null,
        check('战斗文字对白',preferences.battleText!==false,value=>setting({battleText:value}),locked),
        check('战斗语音',preferences.battleVoice===true,value=>setting({battleVoice:value}),locked),
        h(CastVoiceShelf,{ui,gameId,assets,language:preferences.voiceLanguage||'zh-CN',setting,locked})):null,
      section==='show'?h(R.Fragment,null,
        row('演出速度',h('select',{value:animationSpeed,onChange:event=>setSpeed(Number(event.target.value))},[1,2,4].map(value=>h('option',{key:value,value},value+'×')))),
        check('音效',effectsEnabled,setEffects),check('减少动态',reducedEffects,setReduced),
        check('战后补给',preferences.战后补给!==false,value=>setting({supplies:value}),locked),
        check('羁绊战斗辅助',preferences.bondBattleEffects!==false,value=>setting({bondBattleEffects:value}),locked),
        check('道馆等级上限',preferences.道馆等级上限!==false,value=>setting({levelCap:value}),locked)):null,
      error?h('p',{role:'alert'},error):null);
  }
