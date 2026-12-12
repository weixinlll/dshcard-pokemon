  function NativeMenuIcon({kind}){
    if(kind==='phone')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},
      h('path',{d:'M8 3h8l3 3v13l-2 2H7l-2-2V6l3-3Zm1 3h6m-4 12h2M5 10l-2 2m16-2 2 2'}));
    if(kind==='video')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},
      h('path',{d:'M4 6h12v12H4zM16 10l5-3v10l-5-3'}));
    if(kind==='back')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},h('path',{d:'M19 12H5m7-7-7 7 7 7'}));
    if(kind==='journey')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},
      h('path',{d:'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14M6 9l3 1m6 0 3-1'}));
    if(kind==='actions')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},
      h('path',{d:'M5 6h2m4 0h8M5 12h2m4 0h8M5 18h2m4 0h8'}));
    if(kind==='talk')return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24',width:20,height:20,fill:'none',stroke:'currentColor',strokeWidth:1.8,'aria-hidden':true},
      h('path',{d:'M20 10.5a7.5 7.5 0 0 1-7.5 7.5H9l-5 3v-5a7.5 7.5 0 0 1 5-13h3.5a7.5 7.5 0 0 1 7.5 7.5ZM8 10.5h.1m3.9 0h.1m3.9 0h.1',strokeLinecap:'round',strokeLinejoin:'round'}));
    const paths={party:h(R.Fragment,null,h('circle',{cx:12,cy:12,r:8}),h('path',{d:'M4 12h5m6 0h5'}),h('circle',{cx:12,cy:12,r:3})),bag:h(R.Fragment,null,h('rect',{x:6,y:6,width:12,height:15,rx:3}),h('path',{d:'M9 6V4a3 3 0 0 1 6 0v2M6 14h12M9 11h6'})),quests:h(R.Fragment,null,h('rect',{x:5,y:3,width:14,height:18,rx:2}),h('path',{d:'m8 9 2 2 4-4M8 16h8'})),map:h('path',{d:'m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2V5Zm6-2v16m6-14v16'}),settings:h('path',{d:'M4 6h7m4 0h5M4 12h2m4 0h10M4 18h10m4 0h2M11 3v6M6 9v6m8 0v6'})};
    return h('svg',{className:'kanto-menu-icon',viewBox:'0 0 24 24','aria-hidden':true},paths[kind]||paths.party);
  }
  function NativePuzzleBoard({puzzle,theater=false}){
    const at=([x,y])=>'translate('+x+' '+y+')';
    return h('figure',{className:theater?'kanto-tanoby-board kanto-puzzle-sheet':'kanto-puzzle-sheet','aria-label':'岩石谜题'},
      h('svg',{viewBox:'0 0 '+puzzle.width+' '+puzzle.height,role:'img','aria-label':'朱红旗是你，岩石的目标是绿色凹槽'},
        puzzle.collision.map((wall,i)=>h('g',{key:'cell'+i,transform:at([i%puzzle.width,Math.floor(i/puzzle.width)])},
          h('rect',{width:1,height:1,fill:wall?'#394f43':'#e7d9b4',stroke:wall?'#526151':'#c6b997',strokeWidth:.035}),
          wall?h('path',{d:'M.05.8.32.52.48.63.85.26M.38.86.84.39',stroke:'#73806a',strokeWidth:.045,fill:'none'}):null)),
        puzzle.goals.map((pos,i)=>h('g',{key:'goal'+i,transform:at(pos)},h('rect',{x:.12,y:.12,width:.76,height:.76,fill:'#b7c59b',stroke:'#42624a',strokeWidth:.05}),h('path',{d:'m.5.26.23.24-.23.24-.23-.24Z',fill:'none',stroke:'#486550',strokeWidth:.045}))),
        puzzle.boulders.map((pos,i)=>h('g',{key:'rock'+i,transform:at(pos)},h('path',{d:'m.09.66.07-.34.25-.19.31.05.18.29-.05.26-.24.13-.34-.02Z',fill:'#9f967d',stroke:'#514d40',strokeWidth:.055}),h('path',{d:'m.16.43.27-.19.24.03.13.16m-.62.22.21.09.27-.01',fill:'none',stroke:'#e1d4b5',strokeWidth:.05}))),
        h('g',{transform:at(puzzle.player)},h('path',{d:'m.23.78.52.01M.38.79V.15l.47.12-.47.23',stroke:'#573f33',strokeWidth:.065,fill:'#b04c37'}))),
      h('figcaption',null,'把岩石推入绿色凹槽。朱红旗是你，可随时重新摆放。'));
  }
  const endMenuSelector='.fork-gal-endpanel[role=menu]';
  const cardStageSelector='.fork-gal-stage:is([data-card-page-menu~="kanto-actions"],[data-fk-skin="kanto-trainer-stage"])';
  const stageOptionKey=option=>option.natural?'story-battle:'+option.offerId:option.id+':'+JSON.stringify(option.payload);
  const stageModes={party:'伙伴',bag:'背包',map:'地图',settings:'设置'};
  const stageLeaseOwner=PLUGIN+':story';
  const battleMusicOwner=PLUGIN+':battle-music';
  let stageVisitSequence=0;
  function TavernSceneHud({lines,title,controls,read,displayed,onReadLine,onFree,error,nativeCommands}){
    const last=lines.at(-1),shown=lines.find(line=>line.id===displayed?.lineId);
    useEffect(()=>{
      if(!shown)return;
      onReadLine(shown.sourceIndex);
    },[shown?.id]);
    const ready=read?.unread===0&&displayed?.lineId===last?.id;
    if(nativeCommands&&!(ready&&controls))return null;
    return h('section',{className:'kanto-native-scene-actions','aria-label':title,onClick:event=>event.stopPropagation(),onWheel:event=>event.stopPropagation()},
      !nativeCommands&&shown?.award?h('p',{role:'status'},stageAwardText(shown.award)):null,
      ready&&controls?h('div',{className:'kanto-native-scene-choices'},controls):null,
      !nativeCommands&&error?h('p',{role:'alert'},error):null,
      nativeCommands||!onFree||!ready?null:h('div',{className:'kanto-native-scene-footer'},
        h('button',{type:'button',onClick:onFree},'自由输入')));
  }
  function TavernSceneLease({bus,gameId,scene,hud}){
    useEffect(()=>()=>bus.release(gameId,stageLeaseOwner),[bus,gameId]);
    useEffect(()=>{
      const current=bus.get(gameId);
      if(bus.attached(gameId)&&(!current||current.owner===stageLeaseOwner)){
        bus.publish(gameId,{owner:stageLeaseOwner,scene,hud:TavernSceneHud,props:hud});
      }
    },[bus,gameId,scene,hud]);
    return null;
  }

  const stopStageClick=event=>event.stopPropagation();
  const journeyPageSize=3;
  const choiceMenuOwner=stageLeaseOwner+':choices';
  const stageServiceActions=new Set(['facility-info','visit-shop','field-stock-menu','open-link-return']);
  function useStageCommandRows(bus,gameId,rows,focus){
    const latest=useRef(new Map());
    const presentation=JSON.stringify(rows.map(({id,label,disabled,reason})=>({id,label,disabled,reason})));
    R.useLayoutEffect(()=>{
      latest.current=new Map(rows.map(row=>[row.id,row]));
    });
    useEffect(()=>{if(bus)return()=>bus.release(gameId,choiceMenuOwner);},[bus,gameId]);
    useEffect(()=>{
      if(!bus)return;
      const commands=JSON.parse(presentation).map(row=>({...row,run:()=>{
        const current=latest.current.get(row.id);
        if(current&&!current.disabled)return current.run?.();
      }}));
      bus.publish(gameId,{owner:choiceMenuOwner,props:{rows:commands,focus}});
    },[bus,gameId,presentation,focus]);
  }
  function StageOptions({target,choiceBus,groups,starters,storyReminders,resultLabel,onShowResult,partner,onWrite,onName,canName,prepare,busy,activeBattle,world,onBattle,onTool,gameId,ctx,stageRoot,data,assets}){
    const [section,setSection]=useState(''),[page,setPage]=useState(0),[focus,setFocus]=useState(null);
    const [actionsOpen,setActionsOpen]=useState(false);
    const [actionGroup,setActionGroup]=useState('');
    const actionTool=useRef(null),actionPanel=useRef(null);
    const [journeyOpen,setJourneyOpen]=useState('');
    const journeyTool=useRef(null),phoneTool=useRef(null);
    useEffect(()=>{
      setSection('');
      setPage(0);
      setFocus(null);
      setActionsOpen(false);
    },[data?.turn,data?.textVersion,world?.地图?.节点]);
    const closeJourney=()=>{
      setJourneyOpen('');
      requestAnimationFrame(()=>(journeyOpen==='phone'?phoneTool:journeyTool).current?.focus({preventScroll:true}));
      refreshStage(gameId);
    };
    const actionId=R.useId();
    const slot=useMemo(()=>{
      if(!target)return null;
      const node=target.ownerDocument.createElement('div');
      node.className=choiceBus?'kanto-stage-options is-native':'kanto-stage-options';
      return node;
    },[target,choiceBus]);
    R.useLayoutEffect(()=>{
      if(!slot)return;
      target.prepend(slot);
      return()=>slot.remove();
    },[target,slot]);

    const closeActions=(restore=false)=>{
      setActionsOpen(false);
      if(restore)actionTool.current?.focus({preventScroll:true});
    };
    R.useLayoutEffect(()=>{
      if(!actionsOpen)return;
      const panel=actionPanel.current;
      (panel?.querySelector('.kanto-action-filters [aria-pressed=true]')||panel?.querySelector('.kanto-stage-action:enabled')||panel?.querySelector('header button'))?.focus({preventScroll:true});
    },[actionsOpen]);
    useEffect(()=>{
      if(!actionsOpen||!target)return;
      const outside=event=>{
        if(!actionPanel.current?.contains(event.target)&&!actionTool.current?.contains(event.target))closeActions();
      };
      const doc=target.ownerDocument;
      doc.addEventListener('pointerdown',outside,true);
      return()=>doc.removeEventListener('pointerdown',outside,true);
    },[actionsOpen,target]);

    const closeSection=restore=>{
      setSection('');
      setFocus(restore?{id:section}:null);
    };
    const show=key=>{closeActions();setSection(key);setPage(0);setFocus({});};
    const openHandbook=(tab='lore')=>{closeActions();setJourneyOpen(tab);};
    const action=(label,run,id,disabled=busy,reason)=>({id,label,disabled,reason,run});
    const fromOption=(option,close)=>action(option.label,()=>{
      close();
      return prepare(option);
    },stageOptionKey(option),busy||option.enabled===false,option.reason);
    const remaining=groups.flatMap(group=>group.options);
    const battleOptions=remaining.filter(option=>option.id==='start-battle');
    const battle=battleOptions.find(option=>option.enabled!==false);
    const outdoorOpening=world?.剧情?.开局地点==='pallet-outdoors'&&starters.length>0;
    const solo=world?.剧情?.开局模式==='free-stage'&&!world?.队伍?.length;
    const sceneChoices=(data?.theater?.options||[]).filter(option=>option.id==='free-opening'&&['stay','invite','leave'].includes(option.payload?.step));
    const labChoice=(data?.theater?.options||[]).find(option=>option.id==='free-opening'&&option.payload?.step==='lab');
    const streetChoice=(data?.theater?.options||[]).find(option=>option.id==='free-opening'&&option.payload?.step==='street');
    const openRoad=solo&&(data?.theater?.options||[]).find(option=>option.id==='travel'&&option.payload?.node==='route1'&&option.enabled);
    const lookout=solo&&(data?.theater?.options||[]).find(option=>option.id==='free-opening'&&option.payload?.step==='observe');
    const soloWithStory=solo&&storyReminders.length>0&&!sceneChoices.length&&!activeBattle&&!battle&&!data?.creator?.canDraft;
    const offer=option=>option&&fromOption(option,()=>closeSection(false));
    const inLab=world?.剧情?.开局地点==='oak-lab'&&starters.length>0;
    const featured=inLab?[...starters,...(streetChoice?[streetChoice]:[])].map(offer):data?.creator?.canDraft?[
      action('自定义开局',()=>openHandbook('opening'),'creator'),offer(labChoice)
    ].filter(Boolean):outdoorOpening?[
      ...sceneChoices.slice(0,2).map(offer),...(!sceneChoices.length?[offer(openRoad),!soloWithStory&&offer(lookout)]:[]),
      ...(labChoice?[offer(labChoice)]:[action('查看研究所的伙伴',()=>show('starters'),'starters')]),
      !solo&&data?.creator?.canCreate&&action('创建我的人物',()=>openHandbook('creator'),'creator',false),
    ].filter(Boolean):activeBattle?[action('继续对战',onBattle,'continue-battle')]:
      (battle?[battle]:sceneChoices.length?sceneChoices:lookout&&!soloWithStory?[lookout]:[...starters,...(streetChoice?[streetChoice]:[])]).map(offer);
    const quests=groups.find(group=>group.id==='quests')?.options||[];
    const featuredKeys=new Set(featured.map(row=>row.id));
    const story=activeBattle||battle||data?.creator?.canDraft?[]:
      storyReminders.filter(option=>!featuredKeys.has(stageOptionKey(option)));
    const activeSection=(section==='quests'&&quests.length)||(section==='story'&&story.length)||(section==='starters'&&outdoorOpening)?section:'';
    const items=activeSection==='quests'?quests:activeSection==='starters'?starters:story;
    const last=Math.max(0,Math.ceil(items.length/journeyPageSize)-1),currentPage=Math.min(last,page);
    const links=[
      story.length>1&&action('剧情（'+story.length+'）',()=>show('story'),'story',false),
      quests.length&&action('委托',()=>show('quests'),'quests',false),
    ].filter(Boolean);
    const toStage=option=>fromOption(option,()=>closeSection(false));
    const commandRows=activeSection?items.slice(currentPage*journeyPageSize,(currentPage+1)*journeyPageSize).map(toStage):
      [...featured,...(story.length===1?story.map(toStage):[]),...links];
    useStageCommandRows(choiceBus,gameId,commandRows,focus);

    const walksToRouteOne=world?.地图?.节点==='pallet'&&remaining.some(option=>
      ['forest-journey-start','forest-journey-continue'].includes(option.id)&&option.enabled!==false);
    const storyKey=option=>option.id==='kanto-story-event'?'story:'+option.payload?.eventId:stageOptionKey(option);
    const storyIds=new Set(story.map(storyKey));
    const localOnly=option=>
      !(option.id==='start-battle'&&(activeBattle||battle))&&
      !(walksToRouteOne&&option.id==='travel'&&option.payload?.node==='route1')&&
      !storyIds.has(storyKey(option));
    const localGroups=groups.filter(group=>group.id!=='quests').map(({id,label,options})=>({id,label,options:options.filter(localOnly)}));
    const inactiveOptions=actionsOpen?localGroups.flatMap(group=>group.options.filter(option=>option.enabled===false)):[];
    const services=actionsOpen?localGroups.flatMap(group=>group.options.filter(option=>option.enabled!==false&&stageServiceActions.has(option.id))):[];
    const hasActions=Boolean(target&&(onShowResult||canName||partner||localGroups.some(group=>group.options.length)));
    const runFromPanel=run=>()=>{closeActions();return run();};
    const personal=[
      canName&&action('给伙伴起昵称',runFromPanel(onName),'nickname'),
      partner&&action('和'+partner.昵称+'相处',runFromPanel(onWrite),'partner'),
    ].filter(Boolean);
    const changePage=next=>{setPage(next);setFocus({});};
    const menuFocus=useRef(null);
    R.useLayoutEffect(()=>{
      if(choiceBus||!focus)return;
      const buttons=[...(menuFocus.current?.querySelectorAll('button[data-kanto-section]:enabled')||[])];
      const next=focus.id?buttons.find(button=>button.dataset.kantoSection===focus.id):buttons[0];
      (next||target?.querySelector('[data-action="free"]'))?.focus({preventScroll:true});
    },[focus,choiceBus,target]);
    const menuButton=row=>h('button',{key:row.id,type:'button',role:'menuitem',className:'kanto-stage-action',
      'data-kanto-section':row.id,disabled:row.disabled,title:row.reason,onClick:row.run},row.label);
    const panelButton=row=>h('button',{key:row.id,type:'button',className:'kanto-stage-action',disabled:row.disabled,onClick:row.run},
      row.label,row.disabled&&row.reason?h('small',null,row.reason):null);
    const localActions=id=>(localGroups.find(group=>group.id===id)?.options||[])
      .filter(option=>option.enabled!==false&&!stageServiceActions.has(option.id))
      .map(option=>fromOption(option,closeActions));
    const result=onShowResult?[action(resultLabel,runFromPanel(onShowResult),'result')]:[];
    const actionGroups=actionsOpen?[
      {id:'here',label:'此处',rows:[...result,...personal,...localActions('here')]},
      {id:'travel',label:'出行',rows:localActions('travel')},
      {id:'services',label:'服务',rows:services.map(option=>fromOption(option,closeActions))},
    ].filter(group=>group.rows.length):[];
    const activeGroup=actionGroups.find(group=>group.id===actionGroup)||actionGroups[0];
    const actionList=actionsOpen&&hasActions&&(activeGroup||inactiveOptions.length)?h('section',{ref:actionPanel,id:actionId,className:'kanto-stage-action-list',
      'aria-label':'行动',onClick:stopStageClick,onWheel:stopStageClick,onKeyDown:event=>{
        if(['Enter',' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))event.stopPropagation();
      }},
      h('header',null,h('strong',null,'行动'),h('button',{type:'button','data-kanto-actions-close':'','aria-label':'收起行动',title:'收起行动',
        onClick:()=>closeActions(true)},'×')),
      actionGroups.length>1?h('div',{className:'kanto-action-filters',role:'group','aria-label':'行动分类'},
        actionGroups.map(({id,label})=>h('button',{key:id,type:'button',
          'aria-pressed':activeGroup?.id===id,'aria-controls':actionId+'-rows',onClick:()=>setActionGroup(id)},label))):null,
      h('div',{key:activeGroup?.id,id:actionId+'-rows',className:'kanto-stage-action-rows',role:'group','aria-label':activeGroup?.label||'行动'},
        activeGroup?.rows.map(panelButton),
        inactiveOptions.length?h('details',null,h('summary',null,'查看未开放的行动'),inactiveOptions.map(option=>panelButton(fromOption(option,closeActions)))):null)):null;
    const sectionLabel=({story:'剧情',quests:'委托',starters:'初始伙伴'})[activeSection];
    const navigation=activeSection?h('div',{className:'kanto-stage-pagination',
      role:'group','aria-label':sectionLabel},
      h('button',{type:'button','data-kanto-action-back':'','aria-label':'返回选项',title:'返回选项',onClick:()=>closeSection(true)},'↶'),
      h('span',{'aria-live':'polite'},sectionLabel,last?' '+(currentPage+1)+' / '+(last+1):null),
      last?h(R.Fragment,null,
        h('button',{type:'button','aria-label':'上一页',title:'上一页',disabled:!currentPage,onClick:()=>changePage(currentPage-1)},'‹'),
        h('button',{type:'button','aria-label':'下一页',title:'下一页',disabled:currentPage===last,onClick:()=>changePage(currentPage+1)},'›')):null):null;
    const toolFace=(kind,label)=>h(R.Fragment,null,h(NativeMenuIcon,{kind}),
      h('span',{className:'kanto-stage-tool-label','aria-hidden':true},label));
    return h(R.Fragment,null,
      h('nav',{className:'kanto-stage-tools','aria-label':'旅程功能',onClick:stopStageClick},
        hasActions?h('button',{type:'button',ref:actionTool,'data-stage-key':'actions','aria-label':'行动','aria-expanded':actionsOpen,
          'aria-controls':actionList?actionId:undefined,title:'行动（J）',onClick:()=>{
            if(actionsOpen)closeActions(true);else {closeSection(false);setActionGroup('');setActionsOpen(true);}
          }},toolFace('actions','行动')):null,
        h('button',{type:'button',ref:phoneTool,'data-stage-key':'phone','aria-label':'手机',title:'手机','aria-haspopup':'dialog',
          'aria-expanded':journeyOpen==='phone',onClick:()=>openHandbook('phone')},toolFace('phone','手机')),
        h('button',{type:'button',ref:journeyTool,'data-stage-key':'y328','aria-label':'旅程手册',title:'旅程手册','aria-haspopup':'dialog','aria-expanded':journeyOpen==='lore',onClick:()=>openHandbook('lore')},toolFace('journey','手册')),
        Object.entries(stageModes).map(([key,name])=>h('button',{key,type:'button','data-stage-key':key,'aria-label':name,title:name,
          onClick:()=>onTool(key)},toolFace(key,name)))),
      actionList,
      journeyOpen?createPortal(h(Y328StageDialog,{ctx,gameId,data,assets,close:closeJourney,onBattle,
        openingOnly:journeyOpen==='opening',phoneOnly:journeyOpen==='phone',initialTab:journeyOpen==='opening'?'creator':journeyOpen}),stageRoot):null,
      slot&&(!choiceBus||navigation)?createPortal(h('div',{ref:menuFocus,onClick:stopStageClick},navigation,
        choiceBus?null:commandRows.map(menuButton)),slot):null);
  }
