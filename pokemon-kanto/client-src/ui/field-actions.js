  function isQuestOffer(option){return ['quest-accept','deep-quest-accept'].includes(option.id)||option.id.startsWith('mythic:accept:');}
  function claimableQuest(option){
    return option.enabled!==false&&(['quest-turn-in','deep-quest-claim'].includes(option.id)||option.id.startsWith('mythic:report:'));
  }
  function QuestOffers({data,options,prepare,busy}){
    const offers=options.filter(isQuestOffer),world=data?.world;
    if(!offers.length)return h('p',{className:'kanto-quest-empty'},'这里暂时没有可接取的委托。');
    return h('div',{className:'kanto-quest-grid'},offers.map(option=>{
      const deep=option.payload?.deepQuestId,id=deep||option.payload?.questId;
      const detail=option.offer||(deep?data.gadgets?.quests?.find(row=>row.id===id):data.mythicalQuests?.quests?.find(row=>row.id===id));
      const task=world?.任务?.find(row=>row.questId===id);
      const reward=detail?.rewardPreview||task?.奖励预告;
      const open=()=>prepare({...option,id:option.id.startsWith('mythic:')?'mythic-preview':'quest-preview',enabled:true});
      return h('article',{key:id,className:'kanto-quest-card'},h('header',null,h('div',null,h('small',null,detail?.npcName||option.payload?.npcName||task?.委托人),h('h3',null,detail?.title||task?.标题||option.label))),
        h('p',null,detail?.description||detail?.objective||task?.描述),
        deep&&detail?.currentStage?.description&&detail.currentStage.description!==detail.description?h('p',null,(detail.currentStage.title?'首阶段 · '+detail.currentStage.title+'：':'首阶段目标：')+detail.currentStage.description):null,
        typeof reward==='string'&&reward?h('small',null,'奖励：'+reward):null,
        h('div',{className:'kanto-quest-offer-actions'},h('button',{type:'button',disabled:busy||!data.writable,onClick:open},'听委托人介绍')));
    }));
  }
  function battleRuleChoices(rules) {
    const option = rule => h('option',{key:rule.id,value:rule.id},rule.label);
    const groups = new Map();
    for(const rule of rules){
      if(!rule.group)continue;
      if(!groups.has(rule.group))groups.set(rule.group,[]);
      groups.get(rule.group).push(rule);
    }
    return [...rules.filter(rule=>!rule.group).map(option),...[...groups].map(([label,members])=>h('optgroup',{key:label,label},members.map(option)))];
  }
  function battleLineupSummary(lineup) {
    if(!lineup)return null;
    const names=(lineup.players||[]).map(mon=>mon.name+' Lv.'+mon.level).join('、');
    return h('p',{'aria-live':'polite'},[names?'出场：'+names:null,lineup.opponentLimit?'对手最多 '+lineup.opponentLimit+' 只':null,lineup.blockedReason].filter(Boolean).join(' · '));
  }
  function battlePreviewCard(preview,assets){
    if(!preview)return null;
    const summary=['赛前情报',preview.opponentName,preview.difficultyName,({singles:'单打',doubles:'双打'})[preview.format]||preview.format,(preview.roster||[]).length+'只'].filter(Boolean).join(' · ');
    return h('section',{className:'kanto-battle-preview','aria-label':'赛前情报',style:{padding:'8px 12px',border:'1px solid currentColor',borderRadius:8,maxWidth:640}},
      h('details',null,h('summary',{style:{cursor:'pointer'}},summary),
        preview.voice&&assets?.nativeAssetRoot?h('div',null,h('p',null,preview.voice.text),h('audio',{key:preview.voice.file,controls:true,preload:'none',src:preview.voice.sample||assets.nativeAssetRoot+preview.voice.file,'aria-label':preview.opponentName+(preview.voice.sample?'的音色试听':'的开场白')})):null,
        h('p',null,'赛制：'+preview.ruleName),
        h('ul',null,(preview.roster||[]).map(mon=>h('li',{key:mon.uid},mon.name+' Lv.'+mon.level+' · '+(mon.types||[]).join('/')))),
        h('p',null,'对手药品：'+((preview.items||[]).map(item=>item.name+' ×'+item.count).join('、')||'无')+'；整场最多使用 '+preview.itemLimit+' 次'),
        (preview.tactics||[]).slice(0,3).map((row,i)=>h('p',{key:i},row.text,row.advice?h('small',{style:{display:'block'}},'应对：'+row.advice):null))),
      preview.blockedReason?h('p',{role:'status'},preview.blockedReason):null);
  }
  function FacilityCounter({scene,busy,prepare}){
    const {counter,choices}=scene,shop=Boolean(counter.floor);
    const [group,setGroup]=useState('coins'),[page,setPage]=useState(0);
    const [tutorId,setTutorId]=useState('');
    const sizes=6;
    const choose=(option,label=option.label)=>h('button',{key:stageOptionKey(option),type:'button',
      disabled:busy||option.enabled===false,onClick:()=>prepare(option)},label,option.reason?h('small',null,option.reason):null);
    const filters=[['coins','买代币'],['items','道具'],['partners','伙伴']];
    const floorActions=choices.filter(row=>row.id==='facility-department-floor');
    const categories={coins:['facility-coin-case','facility-buy-coins'],items:['facility-claim-prize'],partners:['facility-claim-pokemon']};
    const options=shop?choices.filter(row=>row.id==='facility-department-buy'):
      choices.filter(row=>categories[group].includes(row.id)&&!(counter.coinCase&&row.id==='facility-coin-case'));
    const last=Math.max(0,Math.ceil(options.length/sizes)-1),index=Math.min(last,page);
    const tutor=counter.tutor,tutorAction=tutor?.actions.find(action=>action.id===tutorId);
    const teach=(action,index)=>prepare({...action,payload:{uid:action.payload.uid,replaceIndex:index}});
    const rooftop=counter.floor==='rooftop';
    const stock=options.slice(index*sizes,(index+1)*sizes).map(option=>choose(option));
    return h('div',{className:'kanto-facility-counter'},
      h('div',{className:'kanto-counter-nav'},
        shop?h('div',{role:'group','aria-label':'选择百货楼层'},counter.floors.map(floor=>{
          const action=floorActions.find(row=>row.payload.floor===floor.id),label=floor.id==='rooftop'?'顶楼':floor.id;
          return h('button',{key:floor.id,type:'button',title:floor.name,disabled:busy||!action,'aria-current':counter.floor===floor.id?'location':undefined,onClick:()=>prepare(action)},label);
        })):counter.coinCase?h('div',{role:'group','aria-label':'选择兑换种类'},filters.map(([key,label])=>
          h('button',{key,type:'button','aria-pressed':group===key,onClick:()=>{setGroup(key);setPage(0);}},label))):null,
        h('p',{className:'kanto-counter-balance'},'余额 ₽'+counter.balance.toLocaleString('zh-CN'),!shop&&counter.coinCase?'　代币 '+counter.coins:null)),
      counter.floor==='1F'?h('ul',{className:'kanto-floor-guide'},counter.floors.filter(floor=>floor.id!=='1F').map(floor=>h('li',{key:floor.id},floor.name))):null,
      tutor?h('div',{className:'kanto-counter-choices'},
        tutor.used?h('p',null,'导师已完成授课。'):!tutor.actions.length?h('p',null,'带一位可以学习双倍奉还的伙伴来吧。'):null,
        ...tutor.actions.map(action=>h('button',{key:action.id,type:'button',disabled:busy||!action.enabled,
          onClick:()=>action.payload.replaceMoves.length?setTutorId(action.id):teach(action)},
          action.label,action.reason?h('small',null,action.reason):null)),
        tutorAction?h('fieldset',{className:'kanto-tutor-replacement'},h('legend',null,'用双倍奉还替换哪一招？'),
          h('div',{className:'kanto-counter-choices'},...tutorAction.payload.replaceMoves.map(move=>h('button',{key:move.index,type:'button',disabled:busy,onClick:()=>teach(tutorAction,move.index)},move.name)),
            h('button',{type:'button',disabled:busy,onClick:()=>setTutorId('')},'取消'))):null):null,
      rooftop?h('div',{className:'kanto-rooftop-counter'},
        h('section',null,h('h3',null,'自动贩卖机'),h('div',{className:'kanto-counter-choices'},stock)),
        h('section',null,h('h3',null,'饮料兑换'),h('div',{className:'kanto-counter-choices'},choices.filter(option=>option.id==='facility-rooftop-trade').map(option=>{
          const trade=counter.exchange.find(row=>row.drinkId===option.payload.drinkId);
          return choose(option,`${trade.drinkName} → ${trade.rewardName}（持有 ${trade.drinks}）`);
        })))):stock.length?h('div',{className:'kanto-counter-choices'},stock):null,
      last>0?h('nav',{className:'kanto-counter-pages','aria-label':'柜台商品分页'},
        h('button',{type:'button',disabled:!index,onClick:()=>setPage(index-1),'aria-label':'上一页'},'‹'),
        h('span',{role:'status'},(index+1)+' / '+(last+1)),
        h('button',{type:'button',disabled:index>=last,onClick:()=>setPage(index+1),'aria-label':'下一页'},'›')):null);
  }
  function SceneDialogue({scene,paused,canAdvance,advance,children}){
    return h('div',{className:'kanto-scene-panel kanto-reading-window','data-dialogue':true,'data-counter':scene.counter?true:undefined,onClick:event=>{
      if(advance&&!event.target.closest?.('button,a,input,select,textarea,summary,details,[contenteditable=true]'))advance();
    }},
      h('header',{className:'kanto-reading-head'},scene.speaker?h('strong',null,scene.speaker):null,
        h('h2',null,scene.title||scene.summary||'现场互动')),
      h('div',{className:'kanto-scene-dialogue','aria-live':paused?'off':'polite'},
        scene.narration?h('p',null,scene.narration):null,
        scene.text?h('p',null,scene.text):null,
        scene.award?h('div',{className:'kanto-scene-award',role:paused?undefined:'status','aria-label':scene.awardTitle+'的委托回执'},
          scene.award.items?.length?h('strong',null,'已入背包'):null,
          scene.award.items?.length?h('ul',null,scene.award.items.map(item=>h('li',{key:item.id},item.name+' ×'+item.count))):null,
          scene.award.detail?h('span',null,scene.award.detail):null,
          scene.award.gadget?h('small',null,'已解锁 '+scene.award.gadget):null):null),
      canAdvance?h('button',{type:'button',className:'kanto-reading-next','data-kanto-sound':'confirm',disabled:!advance,'aria-label':'继续对白',onClick:advance},
        h('svg',{'aria-hidden':true,viewBox:'0 0 16 16',width:16,height:16},h('path',{d:'m3 6 5 5 5-5',fill:'none',stroke:'currentColor',strokeWidth:2,strokeLinecap:'round',strokeLinejoin:'round'}))):null,
      children);
  }
