const studyPresets=[
  {name:'潮汐回响',type:'water',category:'special',effect:'drain',power:70,animation:'hydropump'},
  {name:'疾电破空',type:'electric',category:'physical',effect:'par',power:55,priority:1,contact:true,animation:'thunderbolt'},
  {name:'霜风过境',type:'ice',category:'special',effect:'speDown',power:65,target:'spread',animation:'blizzard'},
  {name:'暗藤结界',type:'grass',category:'status',effect:'seed',animation:'gigadrain'},
  {name:'星轨连斩',type:'steel',category:'physical',effect:'multi',power:35,critical:2,animation:'metalclaw'},
  {name:'破晓之歌',type:'normal',category:'status',effect:'safeguard',animation:'calmmind'},
  {name:'引潮灯',type:'water',category:'status',effect:'rain',animation:'surf'},
  {name:'烬火折返',type:'fire',category:'physical',effect:'pivot',power:60,contact:true,animation:'flamethrower'},
  {name:'响岩落',type:'rock',category:'physical',effect:'flinch',power:55,chance:25,target:'spread',animation:'rockslide'},
  {name:'逆羽屏障',type:'flying',category:'status',effect:'guard',priority:3,animation:'protect'},
  {name:'月影错步',type:'ghost',category:'status',effect:'confusion',accuracy:90,animation:'shadowball'},
  {name:'星砂回春',type:'psychic',category:'status',effect:'heal',pp:5,animation:'recover'}
];
const studyDraft={name:'',description:'',type:'normal',category:'special',effect:'none',power:65,accuracy:100,
  pp:10,priority:0,chance:30,target:'normal',critical:1,contact:false,animation:''};
const moveClasses={physical:'物理',special:'特殊',status:'变化'};

function StudySelect({label,options,value,change}){
  return h('label',null,label,h('select',{value,onChange:e=>change(e.target.value)},
    options.map(([id,name])=>h('option',{key:id,value:id},name))));
}
function StudyLibrary({library,rules,ability,mon,submit,disabled}){
  const [query,setQuery]=useState(''),[filter,setFilter]=useState(''),[choice,setChoice]=useState(''),[page,setPage]=useState(0);
  const list=ability?library.abilities:library.moves;
  const needle=query.trim().toLowerCase().replaceAll('蓄水','储水').replaceAll('储电','蓄电');
  const rows=list.filter(row=>(!filter||row.type===filter)&&(row.name.includes(needle)||row.id.includes(needle)));
  const start=page*6,visible=rows.slice(start,start+6);
  const selected=visible.find(row=>row.id===choice)||visible[0];
  const known=selected&&(ability?(mon.customAbility?mon.customAbility.source:mon.originalId)===selected.id:
    mon.moves.some(row=>row.id===selected.id||row.name===selected.name));
  const pending=selected&&!ability&&mon.pending.some(row=>row.moveId===selected.id||row.name===selected.name);
  return h('div',{className:'study-library'},
    h('div',{className:'study-search'},
      h('input',{type:'search','aria-label':ability?'搜索特性':'搜索招式',placeholder:ability?'搜索特性，如蓄水':'搜索招式，如冰冻光束',
        value:query,onChange:e=>{setQuery(e.target.value);setPage(0);setChoice('');}}),
      !ability?h(StudySelect,{label:'属性',value:filter,change:value=>{setFilter(value);setPage(0);setChoice('');},
        options:[['','全部'],...Object.entries(rules.types)]}):null),
    selected?h(R.Fragment,null,
      h('div',{className:'study-results'},visible.map(row=>h(Y328Button,{key:row.id,'aria-pressed':row===selected,
        onClick:()=>setChoice(row.id)},row.name,row.type?h('small',{'data-element':row.type},rules.types[row.type]):null))),
      rows.length>6?h('div',{className:'study-pages'},
        h(Y328Button,{disabled:page===0,onClick:()=>setPage(page-1)},'上一页'),
        h('span',null,(page+1)+' / '+Math.ceil(rows.length/6)+' · '+rows.length+' 项'),
        h(Y328Button,{disabled:start+6>=rows.length,onClick:()=>setPage(page+1)},'下一页')):null,
      h('div',{className:'study-detail'},h('strong',null,selected.name),
        !ability?h('span',null,[moveClasses[selected.category],'威力 '+(selected.power||'—'),
          '命中 '+(selected.accuracy===true?'必中':selected.accuracy),'PP '+selected.pp].join(' · ')):null,
        h('p',null,selected.description)),
      h(Y328Button,{className:'study-action',disabled:disabled||known||pending,onClick:()=>submit(ability?
        {name:selected.name,description:selected.description,effect:'copy',source:selected.id}:{moveId:selected.id})},
        known?(ability?'已装备':'已掌握'):pending?'已记入待装备':(ability?'装备':'研习')+'「'+selected.name+'」')
    ):h('p',{role:'status'},'没有找到匹配项，试试别的名字或属性。'));
}

function Y330Workshop({view,busy,act}){
  const {workshop,library}=view;
  const [mode,setMode]=useState('move'),[uid,setUid]=useState(''),[draft,setDraft]=useState(studyDraft);
  const [manual,setManual]=useState(false),[selected,setSelected]=useState('');
  if(!workshop?.party.length)return h('p',null,'和第一位伙伴结伴后，就可以一起研习战技。');
  const {rules,enabled,party,blocked}=workshop,disabled=busy||blocked;
  const mon=party.find(row=>row.uid===uid)||party[0];
  const slot=mon.moves.findIndex(row=>row.id===selected&&!row.locked)+1;
  const chosen=mon.moves[slot-1];
  const kind=mode==='ability'||mode==='dexAbility'?'ability':'move';
  const isMove=kind==='move',status=draft.category==='status';
  const set=(key,value)=>setDraft(current=>{
    const next={...current,[key]:value};
    if(isMove&&key==='category'&&(value==='status'?rules.damageOnly:rules.statusOnly).includes(current.effect)){
      next.effect=value==='status'?'brn':'none';
    }
    if(current.effect!==next.effect){
      if(next.effect==='guard')next.priority=3;
      else if(current.effect==='guard'&&Number(current.priority)===3)next.priority=0;
    }
    return next;
  });
  const select=(label,key,options,value=draft[key])=>h(StudySelect,{label,options,value,change:next=>set(key,next)});
  const number=(label,key,min,max)=>h('label',null,label,h('input',{type:'number',required:true,min,max,value:draft[key],
    onChange:event=>set(key,event.target.value)}));
  const effects=Object.entries(isMove?rules.moveEffects:rules.abilityEffects)
    .filter(([id])=>isMove?!(status?rules.damageOnly:rules.statusOnly).includes(id):id!=='copy'||enabled&&!!library);
  const effect=effects.some(([id])=>id===draft.effect)?draft.effect:effects[0][0];
  const hasChance=!status&&(effect==='flinch'||!rules.damageOnly.includes(effect));
  const submit=async (fields,action=kind)=>{
    const input={...fields,uid:mon.uid,slot:slot||undefined};
    if(await act('workshop-equip',{kind:action,input})){
      setSelected('');
      if(!action.endsWith('pending'))setDraft(studyDraft);
    }
  };
  const modes=[['move','创招'],['ability','创特性']];
  if(enabled&&library)modes.push(['dexMove','招式库'],['dexAbility','特性库']);
  const location=chosen?'将替换「'+chosen.name+'」':mon.moves.length===4?'满四招，先记下待装备':'添加到空位';
  const selectMode=next=>{setMode(next);setSelected('');setDraft(studyDraft);setManual(false);};
  const chooseDraft=event=>{
    event.preventDefault();
    if(!manual)return submit({name:draft.name,auto:true});
    const fields={...draft,effect};
    for(const key of ['power','accuracy','pp','priority','chance','critical'])fields[key]=Number(draft[key]);
    if(fields.critical===1)delete fields.critical;
    return submit(fields);
  };
  return h('section',{className:'kanto-study'},
    h('div',{className:'study-partner'},
      h('img',{width:56,height:56,alt:'',src:MEDIA_ROOT+'assets/pokemon/'+mon.speciesId+'.png'}),
      h(StudySelect,{label:'研习伙伴 · Lv.'+mon.level,options:party.map(row=>[row.uid,row.name]),value:mon.uid,
        change:next=>{setUid(next);setSelected('');}}),
      h('div',null,h('small',null,'当前特性'),h('strong',null,mon.ability),
        mon.customAbility?h(Y328Button,{disabled,onClick:()=>submit({},'restore')},'恢复'+mon.original):null)),
    h('div',{className:'study-switch'},
      h(Y328Setting,{label:'自由研习',checked:enabled,disabled,onChange:async value=>{
        if(await act('custom-setting',{key:'freeStudy',value}))selectMode(value?'dexMove':'move');
      }}),
      h('small',null,enabled?'可跨物种学习。关闭后保留已学成果。':'开启后可选用图鉴招式与跨物种特性。')),
    blocked?h('p',{role:'status'},'对战中只能查看，战斗结束后可继续研习。'):null,
    h('nav',{'aria-label':'战技分类',className:'study-modes'},modes.map(([id,label])=>
      h(Y328Button,{key:id,'aria-pressed':mode===id,onClick:()=>selectMode(id)},label))),
    isMove?h(R.Fragment,null,
      h('div',{className:'study-slots'},mon.moves.map(row=>
        h(Y328Button,{key:row.id,disabled:row.locked||disabled,'aria-pressed':chosen===row,
          onClick:()=>setSelected(chosen===row?'':row.id)},h('strong',null,row.name),
          h('small',null,row.locked?'秘传锁定':(row.studied?'研习 · ':row.custom?'自创 · ':'')+'PP '+row.pp+'/'+row.maxPp)))),
      h('p',{className:'study-hint'},location+' · '+(chosen?'再点一次取消':'点选招式可替换')),
      ...mon.pending.map(spec=>h('div',{key:spec.id,className:'study-pending'},
        h('strong',null,spec.name+' · 待装备'),
        h(Y328Button,{disabled:disabled||!slot&&mon.moves.length===4||!!spec.moveId&&!enabled,
          onClick:()=>submit({id:spec.id},'equip-pending')},spec.moveId&&!enabled?'需开启自由研习':'装备'),
        h(Y328Button,{disabled,onClick:()=>submit({id:spec.id},'discard-pending')},'移除')))):null,
    enabled&&library&&mode.startsWith('dex')?
      h(StudyLibrary,{key:mode,library,rules,ability:!isMove,mon,submit,disabled}):
    h('form',{className:'study-editor',onSubmit:chooseDraft},
      isMove?h('details',null,h('summary',null,'招式灵感 · 选一招继续改'),
        h('div',{className:'study-results'},studyPresets.map(preset=>h(Y328Button,{key:preset.name,
          onClick:()=>{setManual(true);setDraft({...studyDraft,...preset});}},preset.name,h('small',{'data-element':preset.type},rules.types[preset.type]))))):null,
      h('label',null,isMove?'招式名称':'特性名称',h('input',{value:draft.name,required:true,maxLength:24,placeholder:isMove?'例如 潮汐回响':'例如 逆风之翼',
        onChange:event=>set('name',event.target.value)})),
      h(Y328Setting,{label:'手动设置回合效果与演出',checked:manual,disabled,onChange:setManual}),
      manual?h(R.Fragment,null,h('div',{className:'kanto-y330-fields'},
        isMove?select('类别','category',Object.entries(moveClasses)):null,
        select('回合效果','effect',effects,effect),
        isMove||['boost','resist','absorb'].includes(effect)?select('属性','type',Object.entries(rules.types)):null,
        !isMove&&effect==='statusGuard'?select('免疫异常','status',[['','请选择'],...['brn','par','psn','tox','slp','frz'].map(id=>[id,rules.moveEffects[id]])],draft.status||''):null,
        !isMove&&effect==='copy'?select('吸收来源','source',[['','请选择'],...library.abilities.map(row=>[row.id,row.name])],draft.source||''):null,
        isMove?select('特效演出','animation',[['','随属性自动匹配'],...rules.animations]):null,
        isMove&&!status?number('威力','power',20,120):null,isMove?number('PP','pp',5,20):null),
        h('details',null,h('summary',null,'进阶参数与设定'),
          isMove?h('div',{className:'kanto-y330-fields'},number('命中','accuracy',50,100),number('先制度','priority',-3,3),
            hasChance?number('追加效果概率 %','chance',5,50):null,
            !status?number('会心等级','critical',1,3):null,
            !status||!rules.statusOnly.includes(effect)&&!effect.endsWith('Up')?select('作用范围','target',[['normal','单一目标'],['spread','全体对手（双打）']]):null,
            !status?h(Y328Setting,{label:'接触对手',checked:draft.contact,disabled,onChange:value=>set('contact',value)}):null):null,
          h('label',null,'设定',h('input',{value:draft.description,maxLength:180,onChange:event=>set('description',event.target.value)})))):null,
      h('button',{type:'submit',className:'study-action',disabled},isMove?'研习招式':'装备特性')),
    h('p',{className:'kanto-y328-muted'},'舞台输入示例「'+(isMove?
      (enabled?'我让'+mon.name+'学会冰冻光束，替换第二招':'我为'+mon.name+'创造招式『雷羽』'):
      (enabled?'我让'+mon.name+'获得蓄水特性':'我为'+mon.name+'创造特性『疾行』'))+'」。'));
}
