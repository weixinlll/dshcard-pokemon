  const TRAIL_TRIAL_CSS=`
.kanto-trial-actions{display:grid;gap:8px;margin-block:6px;font:600 14px/1.45 system-ui,"Microsoft YaHei",sans-serif;color:#192337;overflow-wrap:anywhere}
.kanto-trial-actions *{box-sizing:border-box}
.kanto-trial-progress{display:flex;align-items:center;gap:10px;background:linear-gradient(115deg,#161e34 65%,#283452 65%);color:white;border-left:5px solid #f53664;border-radius:3px 14px 3px 3px;padding:9px 12px;font-variant-numeric:tabular-nums}
.kanto-trial-progress>div{display:flex;gap:3px;flex:1;transform:skewX(-18deg)}
.kanto-trial-progress i{height:9px;background:#737f96;flex:1}
.kanto-trial-progress i[data-won]{background:#69ebec}
.kanto-trial-progress span{color:#ffe094;font-size:12px}
.kanto-trial-relics{display:flex;gap:5px;flex-wrap:wrap;align-items:center;font-size:13px}
.kanto-trial-relics span{padding:3px 9px;background:#e6e7ff;color:#443380;border-radius:2px 10px 2px 2px;border-left:3px solid #644acd}
.kanto-trial-actions .kanto-trial-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,172px),1fr));gap:7px}
.kanto-trial-actions[data-phase=draft] .kanto-trial-choices{grid-template-columns:repeat(auto-fit,minmax(min(100%,133px),1fr))}
.kanto-trial-actions button.kanto-trial-choice{display:flex;flex-direction:column;align-items:stretch;justify-content:center;gap:4px;min-height:48px;width:100%;text-align:left;background:#fff;color:#192337;border:1px solid #b5c2ce;border-left:4px solid #227797;border-radius:3px 13px 3px 3px;padding:9px 11px;white-space:normal;font:inherit;cursor:pointer}
.kanto-trial-actions button.kanto-trial-choice span{font-size:12px;line-height:1.45;font-weight:450}
.kanto-trial-choice[data-step^=pick] b{display:flex;align-items:center;gap:4px;line-height:1.3}
.kanto-trial-choice[data-step^=pick] small{margin-left:auto;min-width:18px;text-align:center;background:#00695c;color:white;font:800 12px/19px system-ui;border-radius:2px 7px 2px 2px}
.kanto-trial-choice img{image-rendering:pixelated;object-fit:contain;flex:none}
.kanto-trial-actions .kanto-trial-choice[data-step^=moon-relic]{border-left-color:#785acf}
.kanto-trial-actions .kanto-trial-choice[data-step$=press]{border-left-color:#e62651}
.kanto-trial-actions .kanto-trial-choice[data-step$=rest]{border-left-color:#008d65}
.kanto-trial-actions .kanto-trial-choice:is([data-step=start-moon],[data-step=confirm-rental],[data-step=start-battle]){background:linear-gradient(115deg,#172039 60%,#293456 60%);color:#fff;border:0;border-left:5px solid #fe3564;grid-column:1/-1}
.kanto-trial-actions .kanto-trial-choice[data-step=start-moon] b:before{content:"✦";color:#ffdb63;margin-right:7px}
.kanto-trial-actions .kanto-trial-choice[data-step=start-daily]{background:#e4e4ff;color:#392467;border-color:#9479dd;grid-column:1/-1}
.kanto-trial-actions .kanto-trial-choice[aria-pressed=true]{background:#d9f9f4;color:#064f4b;border-color:#018d7b}
.kanto-trial-actions button.kanto-trial-choice:is(:focus-visible,:hover):not(:disabled){background:#20324d;color:white;border-color:#fb3462;transform:none}
.kanto-trial-actions button.kanto-trial-choice:disabled{background:#edf0f5;border-color:#bdc3cb;color:#536173;opacity:1;cursor:default}
.kanto-trial-actions .kanto-trial-reason{color:#97304d}
.kanto-trial-actions details{color:#26334b;background:#f1f4f9;padding:0 9px;border-radius:4px}
.kanto-trial-actions details[open]{padding-bottom:7px}
.kanto-trial-actions details summary{color:inherit;cursor:pointer;padding-block:8px;min-height:40px}
.kanto-trial-actions .kanto-trial-exit{color:#9c2441}
.kanto-trial-team details{border-bottom:1px solid #cdd7df}
.kanto-trial-actions .kanto-trial-team summary{display:flex;align-items:center;gap:6px;padding:4px 0;min-height:44px;font-size:13px}
.kanto-trial-team summary::-webkit-details-marker{display:none}
.kanto-trial-team summary:after{content:"＋";color:#5a6881}
.kanto-trial-team details[open] summary:after{content:"−"}
.kanto-trial-team img{image-rendering:pixelated;object-fit:contain}
.kanto-trial-team em{font:600 12px system-ui;color:#a31d43;margin-left:6px}
.kanto-trial-hp{margin-left:auto;font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}
.kanto-trial-hp progress{display:block;width:100%;height:7px}
.kanto-trial-team details div{display:flex;justify-content:space-between;gap:6px;font-size:13px}
.kanto-scene-hud .kanto-scene-stack>.kanto-field-controls:has(.kanto-trial-actions){padding:5px 10px;background:#fff;color:#192337;overflow:auto;overscroll-behavior:contain}
@media(max-width:640px){.kanto-scene-hud .kanto-scene-stack>.kanto-field-controls:has(.kanto-trial-actions){width:calc(100% - 24px);max-height:48dvh}}
`;
  function trailTrialProgress(trial){
    return `${trial.wins}/${trial.totalRounds||3} ${trial.variant==='rogue'?'层':'胜'}`;
  }
  function trailTrialMenu(trial){
    return ['match','intermission','draft'].includes(trial?.phase)
      ?trial.title+' · '+trailTrialProgress(trial)+' · 进度与退出'
      :'山路挑战 · 三连战 / 星落山径';
  }
  function trailTrialService(data){
    const trial=data?.trailTrial;if(!trial)return null;
    const choices=(data.fieldServices?.options||[]).filter(row=>row.id==='field-trial').map(row=>({...row,immediate:true}));
    if(trial.phase==='match'&&data.world?.战斗?.状态==='pending'){
      choices.unshift({id:'start-battle',enabled:true,label:'进入第 '+trial.round+' 战',payload:{step:'start-battle'}});
    }
    const team=['match','intermission'].includes(trial.phase)?trial.team:undefined;
    const pokemon=team?.filter(mon=>mon.hp>0).map(mon=>({id:mon.speciesId,uid:mon.uid,name:mon.name}));
    return {facilityId:'trail-trial',trial,title:trial.phase==='idle'?'山路挑战':trial.title,sceneTag:'stage-grass',pokemon,
      text:trial.statusText,choices};
  }
  function TrailTrialActions({scene,busy,prepare,ui,stageAssets}){
    const {trial,choices}=scene;
    const starting=trial.phase==='idle';
    const regular=[],swapping=[];
    let withdraw;
    for(const option of choices){
      const step=option.payload.step;
      if(step==='withdraw')withdraw=option;
      else if(step.startsWith('swap-'))swapping.push(option);
      else regular.push(option);
    }
    const renderChoice=option=>{
      const step=option.payload.step;
      const {candidate}=option;
      const rank=candidate?.selected?trial.selection.indexOf(candidate.speciesId)+1:0;
      return h('button',{key:step,type:'button',className:'kanto-trial-choice','data-step':step,
        disabled:busy||option.enabled===false,'aria-pressed':candidate?.selected,
        'aria-label':candidate?option.label+' '+option.description:undefined,
        'data-kanto-sound':'choice',onClick:()=>prepare(option)},
        h('b',null,candidate?h('img',{src:asset(ui,'assets/pokemon/'+candidate.speciesId+'.png',stageAssets),
          alt:'',width:36,height:36}):null,candidate?.name||option.label,rank?h('small',null,rank):null),
        option.description?h('span',null,option.description):null,
        !candidate&&!option.enabled&&option.reason?h('span',{className:'kanto-trial-reason'},option.reason):null);
    };
    const showTeam=trial.team?.length&&['match','intermission'].includes(trial.phase);
    const statusNames={brn:'灼伤',psn:'中毒',tox:'剧毒',par:'麻痹',slp:'睡眠',frz:'冰冻'};
    const member=mon=>{
      const status=mon.hp<=0?'已倒下':statusNames[mon.status]||mon.status;
      const health=mon.hp/mon.maxHp;
      return h('details',{key:mon.uid},
        h('summary',null,
          h('img',{src:asset(ui,'assets/pokemon/'+mon.speciesId+'.png',stageAssets),alt:'',width:34,height:34}),
          h('span',null,mon.name,status?h('em',null,status):null),
          h('span',{className:'kanto-trial-hp'},`HP ${mon.hp}/${mon.maxHp}`,
            h('progress',{value:mon.hp,max:mon.maxHp,'aria-label':mon.name+'体力',
              style:{accentColor:health<=.2?'#cc304d':health<=.5?'#be7800':'#04876a'}}))),
        h('div',null,'Lv.'+mon.level+' · '+mon.itemName),
        (mon.moves||[]).map(move=>h('div',{key:move.id},move.name,h('span',null,`PP ${move.PP}/${move.PP上限}`))));
    };
    return h('div',{className:'kanto-trial-actions','data-phase':trial.phase,'aria-busy':busy||false},
      h('style',null,TRAIL_TRIAL_CSS),
      starting?null:h('div',{className:'kanto-trial-progress','aria-live':'polite'},
        h('b',null,trailTrialProgress(trial)),
        h('div',{'aria-hidden':true},Array.from({length:trial.totalRounds||3},(_,i)=>h('i',{key:i,'data-won':i<trial.wins||undefined}))),
        h('span',null,'通关奖 '+trial.clearBonus+' 金币')),
      trial.routeName?h('b',null,trial.routeName):null,
      trial.relics?.length?h('div',{className:'kanto-trial-relics'},'星屑印记',trial.relics.map((name,i)=>h('span',{key:i},name))):null,
      showTeam?h('section',{'aria-label':'本轮租借队',className:'kanto-trial-team'},trial.team.map(member)):null,
      h('div',{className:'kanto-trial-choices'},regular.map(renderChoice)),
      swapping.length?h('details',{className:'kanto-trial-swap'},h('summary',null,'查看可换伙伴'),
        h('div',{className:'kanto-trial-choices'},swapping.map(renderChoice))):null,
      !starting&&trial.description?h('details',{className:'kanto-trial-rules'},h('summary',null,trial.title+'规则'),h('p',null,trial.description)):null,
      withdraw?h('details',{className:'kanto-trial-exit'},h('summary',null,'退出本次挑战'),renderChoice(withdraw)):null);
  }
