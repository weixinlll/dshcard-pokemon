  const SPEECH_VERB='(?:说道|问道|喊道|笑道|答道|回道|低声说|笑着说|说着|回答|提醒道|说|问|喊|答|道)';
  const GENERIC_SPEAKER=/(?:捕虫少年|捕虫者|老汉|老翁|老头|老人家|老人|老妇人|老妇|老奶奶|老爷爷|老太太|男店员|女店员|店员|店主|男研究员|女研究员|研究员|警卫|水手|渔夫|男孩|女孩|小男孩|小女孩|少年|少女|训练家|博士|护士|服务员|父亲|母亲|爸爸|妈妈|乔伊小姐|君莎小姐)/g;
  function knownSpeaker(candidate,stage,trainers,playerName){
    const key=normalizeName(candidate),player=normalizeName(playerName);if(!key)return '';
    const known=[...(stage?.characters||[]),...(trainers||[])].flatMap(item=>[item?.name,...(item?.aliases||[])].filter(Boolean));
    const match=known.filter(name=>{const alias=normalizeName(name);return alias.length>=2&&(key===alias||key.includes(alias));}).sort((a,b)=>normalizeName(b).length-normalizeName(a).length)[0];
    if(match)return normalizeName(match)===player?'':String(match);
    const roles=[...candidate.matchAll(GENERIC_SPEAKER)].map(item=>item[0]).sort((a,b)=>b.length-a.length);
    return roles[0]&&normalizeName(roles[0])!==player?roles[0]:'';
  }
  function quotedSpeech(text,stage,trainers,playerName){
    const value=String(text||'');
    const before=value.match(new RegExp('(?:^|[。！？!?\\n])\\s*([^。！？!?\\n“”「」]{1,64}?)\\s*'+SPEECH_VERB+'[：:,，]?\\s*[“「]([^”」\\n]{1,600})[”」]','u'));
    if(before){const speaker=knownSpeaker(before[1],stage,trainers,playerName);if(speaker)return {speaker,text:before[2].trim(),narration:value.slice(0,before.index).trim()};}
    const after=value.match(new RegExp('[“「]([^”」\\n]{1,600})[”」]\\s*[，,。]?\\s*([^。！？!?\\n“”「」]{1,48}?)\\s*'+SPEECH_VERB,'u'));
    if(after){const speaker=knownSpeaker(after[2],stage,trainers,playerName);if(speaker)return {speaker,text:after[1].trim(),narration:(value.slice(0,after.index)+' '+value.slice(after.index+after[0].length)).trim()};}
    return null;
  }
  function quoteOnly(text){return /^\s*[“「][\s\S]*[”」]\s*[。！？!?，,；;]*\s*$/.test(String(text||''));}
  function inferDialogue(text,beats,index,stage,trainers,playerName){
    const direct=quotedSpeech(text,stage,trainers,playerName);if(direct)return direct;
    if(!quoteOnly(text))return null;
    for(let at=index-1;at>=0;at--){
      const row=beats?.[at],previous=stripStagePayload(row?.text||'');if(!row||!previous)break;
      if(row.speaker&&quoteOnly(previous))return {speaker:String(row.speaker),text:String(text).trim(),narration:''};
      const attributed=quotedSpeech(previous,stage,trainers,playerName);if(attributed)return {speaker:attributed.speaker,text:String(text).trim(),narration:''};
      if(quoteOnly(previous))continue;
      const mention=knownSpeaker(previous,stage,trainers,playerName);if(mention)return {speaker:mention,text:String(text).trim(),narration:''};
      break;
    }
    return null;
  }
  function FieldResponse({scene,busy,submit}){
    const choices=scene.choices.filter(choice=>choice.id==='quest-scene-act');
    const [text,setText]=useState('');
    if(!choices.length)return null;
    const partner=choices[0].payload.choiceId==='partner';
    const placeholder=choices[0].payload.choiceId==='accept-gift'?'比如：谢谢，我收下了':partner?'说出伙伴的名字':choices.some(choice=>choice.payload.choiceId==='block-draft')?'比如：先挡住窗缝':choices.some(choice=>choice.payload.choiceId==='visitor-test')?'比如：让访客自己试':'用一句话说你要怎么做';
    return h('form',{className:'kanto-field-response',onClick:e=>e.stopPropagation(),onSubmit:e=>{
      e.preventDefault();e.stopPropagation();
      if(!text.trim()||busy)return;
      const {sceneId,revision,partnerUid}=choices[0].payload;
      submit({id:'quest-scene-act',payload:{sceneId,revision,partnerUid,response:text.trim()}});
    }},
    h('input',{'aria-label':'自己说出这一步的选择',placeholder,
      maxLength:160,value:text,disabled:busy,onChange:e=>setText(e.target.value)}),
    h('button',{type:'submit',className:'kanto-action',disabled:busy||!text.trim()},'行动'),
    scene.fieldTalk?h('button',{type:'button',className:'kanto-action kanto-field-talk',title:scene.fieldTalk.label,'aria-label':scene.fieldTalk.label,
      disabled:busy,onClick:()=>submit(scene.fieldTalk)},h(NativeMenuIcon,{kind:'talk'})):null);
  }
  function BuoyProp({cue,duckUrl}){
    const rope=cue==='action-a',duck=cue==='action-b';
    const x=rope?28:duck?54:83,y=rope?46:duck?50:57;
    return h('g',{shapeRendering:'crispEdges'},
      rope?h('path',{d:'M0 38h9v3h9v3h9v4h5v4h-7v-4h-9v-3H7v-3H0Z',fill:'#f2c9a0'}):null,
      duck&&duckUrl?h('image',{href:duckUrl,x:83,y:27,width:43,height:43,style:{imageRendering:'pixelated'}}):null,
      h('g',{transform:`translate(${x} ${y})`},
        h('path',{d:'M-14 15h12v2h-12Zm49 0h18v2H35ZM3 21h30v2H3Zm37 4h12v2H40Z',fill:'#c9f6ed',opacity:.7}),
        h('path',{d:'M3 0h27v3h4v10h-4v4H3v-4h-4V3h4Z',fill:'#793738'}),
        h('path',{d:'M4 2h24v3h4v7h-5v3H5v-3H1V5h3Z',fill:'#f4dfa7'}),
        h('path',{d:'M4 2h7v5H4ZM23 10h9v3h-5v2h-4Z',fill:'#dc664d'}),
        h('path',{d:'M12 6h10v5H12Z',fill:rope?'#9c8979':'#377d98'})));
  }
  function StageItemIcon({file,label,ui,assets}){
    const bundled=MEDIA_ROOT+file, preferred=asset(ui,file,assets);
    const [failed,setFailed]=useState('');
    const url=failed===preferred?bundled:preferred;
    const [unavailable,setUnavailable]=useState('');
    return url&&unavailable!==url?h('img',{src:url,alt:'',draggable:false,onError:()=>{
      if(url===bundled)setUnavailable(url);else setFailed(url);
    }}):h('span',null,label);
  }
  function StageLighting({scene,ui,assets}){
    if(!scene)return null;
    const hall=scene.hall,prop=scene.fieldProp,item=scene.inventoryProp;
    if(hall){
      const venue=taggedStageScenery(assets,scene.sceneTag);
      return h('section',{className:'kanto-curtain-call','data-honor':hall.kind,'aria-label':hall.title},
        venue?h('img',{className:'kanto-hall-venue',src:asset(ui,venue.image,assets),alt:'',draggable:false}):null,
        h('header',null,h('small',null,hall.place+'　·　第 '+hall.turns+' 回合落幕'),h('h2',null,hall.title)),
        h('div',{className:'kanto-hall-team'},hall.team.map(member=>h('figure',{key:member.uid,'data-focus':scene.hallFocus===member.uid||undefined},
          h('img',{src:asset(ui,'assets/pokemon/'+(member.shiny?'shiny/':'')+member.speciesId+'.png',assets),alt:'',draggable:false}),
          h('figcaption',null,h('b',null,member.name),h('small',null,member.participated?'决战出场':'随队登记'))))));
    }
    if(item)return h('div',{className:'kanto-gift-light','aria-hidden':true,key:item.key},
      h('div',null,item.icon?h(StageItemIcon,{file:item.icon,label:item.name,ui,assets}):h('span',null,item.name)));
    const cue=prop?'evidence':scene.trainerArrive?'challenge':scene.kind==='starter'?'laboratory':scene.kind==='shiny'?'shiny':null;
    return cue?h('div',{key:cue+':'+(prop?.cue||scene.key||''),className:'kanto-stage-light is-'+cue,'aria-hidden':true}):null;
  }
  function FieldProp({prop,duckUrl,caption=true}){
    const {kind,name,cue,detail,evidence=[],phase}=prop;
    const paper=h('path',{d:'M13 11 130 8 134 70 18 76Z',fill:'#f4e1af',stroke:'#756043',strokeWidth:2});
    let art;
    if(kind==='buoy'){
      art=h(BuoyProp,{cue,duckUrl});
    }else if(kind==='cart'){
      const settled=prop.settled||cue==='action-a'||cue==='action-b';
      art=h('g',null,
        h('path',{d:'M10 74h124',stroke:'#9d876d',strokeWidth:2}),
        h('g',{transform:settled?undefined:'rotate(-9 58 55)'},
          h('path',{d:'M17 55h80l12-14h17v6h-14l-12 15H17z',fill:'#7d6244',stroke:'#493b2f',strokeWidth:2}),
          h('path',{d:'M24 31h65v22H24z',fill:'#ccad78',stroke:'#634e3b',strokeWidth:2}),
          h('path',{d:'M22 27h69v7H22z',fill:'#e5cd98',stroke:'#634e3b',strokeWidth:2}),
          h('circle',{cx:36,cy:63,r:9,fill:'#57493b'}),h('circle',{cx:82,cy:63,r:9,fill:'#57493b'})),
        !settled?h('path',{d:'M83 66h14v7H83zm21-10h15v8h-15z',fill:'#d8eee8',stroke:'#56888a',strokeWidth:2}):null);
    }else if(kind==='rope'){
      art=h('g',null,
        h('path',{d:'M16 61h51V44h61v28H16z',fill:'#7b777f',stroke:'#504b55',strokeWidth:2}),
        h('path',{d:'M26 51h11V36H26zM108 48h9V30h-9z',fill:'#a79a7d',stroke:'#635646',strokeWidth:2}),
        h('path',{d:cue==='action-a'?'M32 37q44 1 79-4l10 1 1 24':'M32 37q17 29 39 10t41-14',fill:'none',stroke:'#e4bc77',strokeWidth:5}),
        cue==='action-b'?h('circle',{cx:70,cy:48,r:7,fill:'none',stroke:'#fff0b4',strokeWidth:3}):null);
    }else if(kind==='bell'){
      art=h('g',null,
        h('path',{d:'M22 68h100M72 12v13',stroke:'#695038',strokeWidth:3}),
        h('path',{d:'M62 25h20v7h6v16l9 7v6H47v-6l9-7V32h6z',fill:'#d3a059',stroke:'#644731',strokeWidth:2}),
        h('path',{d:'M50 57h44M63 34h11',stroke:'#ffe0a3',strokeWidth:2}),
        h('circle',{cx:72,cy:66,r:4,fill:'#88623d'}),
        cue!=='action-b'?h('path',{d:'M39 31l-7-5m6 19H27m78-14 7-5m-6 19h11',stroke:'#a44e39',strokeWidth:3}):null);
    }else if(kind==='lantern'){
      const lit=prop.settled||cue==='action-a'||cue==='action-b';
      art=h('g',null,
        lit?h('path',{d:'M36 29h72v42H36z',fill:'#e6bd65',opacity:.35}):null,
        h('path',{d:'M58 29h28l7 9v25H51V38z',fill:lit?'#edbb5e':'#8d9698',stroke:'#4c4348',strokeWidth:3}),
        h('path',{d:'M62 28v-8h20v8M48 64h48v7H48zM62 40v22m20-22v22',fill:'none',stroke:'#4c4348',strokeWidth:3}),
        h('path',{d:lit?'M69 58q-3-6 5-13 7 8 2 13z':'M70 58h7',fill:'#fff0a3',stroke:'#784d39',strokeWidth:2}));
    }else if(kind==='crate'){
      const holes=phase==='holes'||phase==='visitor';
      art=h('g',null,
        h('path',{d:'M13 25 40 12l91 7-28 14Z',fill:'#c89a65',stroke:'#57402d',strokeWidth:2}),
        h('path',{d:'M20 27 43 20l1 38-22 8Z',fill:'#855832',stroke:'#57402d',strokeWidth:2}),
        h('path',{d:'M43 20l84 7-1 37-82-6Z',fill:'#a96f3f',stroke:'#57402d',strokeWidth:2}),
        h('path',{d:'M48 31 122 37M48 44l73 6',fill:'none',stroke:'#64442c',strokeWidth:2}),
        h('path',{d:'M49 61q16-8 30-5t24-6',fill:'none',stroke:'#f1d29b',strokeWidth:3}),
        h('path',{d:'M58 65q12-5 21-3m18-5 10-4',fill:'none',stroke:'#5a402b',strokeWidth:1.4}),
        h('g',{transform:'rotate(180 87 39)'},
          h('path',{d:'M66 28h41v20H66z',fill:'#f0e1b8',stroke:'#524533',strokeWidth:1.2}),
          h('text',{x:86.5,y:42,textAnchor:'middle',fill:'#473c2c',fontSize:12,fontWeight:700},'丰缘'),
          h('path',{d:'M74 45h24m-4-3 4 3-4 3',fill:'none',stroke:'#a2473d',strokeWidth:1.3})),
        holes?h('g',{'data-crate-holes':true},
          h('path',{d:'M66 27l3-3m34 1 3 3',stroke:'#f0e1b8',strokeWidth:2}),
          h('circle',{cx:70,cy:25,r:2.1,fill:'#34271e'}),h('circle',{cx:103,cy:23,r:2.1,fill:'#34271e'}),
          h('circle',{cx:76,cy:26,r:1.7,fill:'#4a3625'}),h('circle',{cx:97,cy:24,r:1.7,fill:'#4a3625'})):null,
        h('path',{d:'M16 71h114',stroke:'#826747',strokeWidth:1.5}));
    }else if(kind==='cape'){
      const folded=cue!=='cape-stuck',caught=cue==='tube-caught';
      art=h('g',null,
        h('path',{d:folded?'M20 30q18-11 40 0l15 20-9 12H23l-8-13Z':'M17 14q13-7 25 2l21 21 31 20-11 13-33-9-24 7-15-13 12-26Z',fill:'#ad3153',stroke:'#663044',strokeWidth:2}),
        h('path',{d:folded?'M25 41q17 9 34-1M28 51l31 2':'M27 27l15 28M43 34l10 19M21 55l11-4',fill:'none',stroke:'#e5a1ae',strokeWidth:2}),
        h('g',{transform:caught?'rotate(0 105 44)':'rotate(-18 105 44)'},
          h('path',{d:'M84 32h37v25H84z',fill:'#d6b685',stroke:'#765b36',strokeWidth:2}),
          h('ellipse',{cx:121,cy:44.5,rx:5,ry:12.5,fill:'#6f5639',stroke:'#765b36',strokeWidth:2}),
          h('path',{d:'M88 39h24M88 49h24',stroke:'#f2dfba',strokeWidth:1.5})),
        h('path',{d:'M14 74h116',stroke:'#826747',strokeWidth:1.5}));
    }else if(kind==='paper-shadow'){
      art=h('g',null,paper,
        h('path',{d:'M26 61 41 43l6-18 10 12 19-3 13-11 3 21 12 17z',fill:'#4c5069'}),
        h('path',{d:prop.settled?'m74 42 28 14-12 7z':'m84 60 17-13 2 15z',fill:'#fff0c8',stroke:'#8e7756',strokeWidth:2}),
        h('path',{d:'M103 61q14 3 15-7',fill:'none',stroke:'#a7534b',strokeWidth:2}));
    }else if(kind==='ice'){
      art=h('g',null,h('path',{d:'m13 65 9-35 26-18 23 11 25-12 24 13 12 45-32-11-23 7-25-9-26 14Z',fill:'#8dc8d5',stroke:'#456579',strokeWidth:2}),
        h('path',{d:'m23 32 23-15-6 27m34-19 9 14-10 20m33-42-10 21 13 10',fill:'none',stroke:'#e6ffff',strokeWidth:3}),
        h('path',{d:'M40 68q28-18 53-9l28 6',fill:'none',stroke:prop.settled?'#ffce75':'#526e85',strokeWidth:5,strokeLinecap:'round'}));
    }else if(kind==='echo'){
      art=h('g',null,paper,
        h('path',{d:'M17 61 29 33 50 20 62 39 72 28 81 37 101 19 128 58v9H17z',fill:'#797487'}),
        h('path',{d:'M24 62q18-17 33-8t33-9 28-8',stroke:'#f9deb0',strokeWidth:3,strokeDasharray:'4 4',fill:'none'}),
        h('path',{d:'M84 36q10 6 0 11m5-16q16 10 0 21',stroke:'#c1e8ec',strokeWidth:2,fill:'none'}));
    }else if(kind==='grass'){
      art=h('g',null,paper,
        h('path',{d:'M29 55Q37 35 65 25Q63 47 29 55Z M62 55Q77 33 109 30Q96 49 62 55Z',fill:'#56845a',stroke:'#376c4d',strokeWidth:2}),
        h('path',{d:'M30 55 58 33M63 55 102 35M83 61h34',fill:'none',stroke:'#294f3c',strokeWidth:2}),
        cue==='compare'?h('path',{d:'M41 27 57 17 54 26M102 23 87 16 91 25',fill:'none',stroke:'#9b4a3c',strokeWidth:3}):null,
        cue==='distance'?h('circle',{cx:83,cy:61,r:5,fill:'#b44d44'}):null,
        cue==='uncertainty'?h('path',{d:'M79 66h44',stroke:'#a76041',strokeWidth:2,strokeDasharray:'3 3'}):null);
    }else if(kind==='map'){
      art=h('g',null,paper,
        h('path',{d:'M21 47Q48 24 74 29t50-9M24 64q27-17 52-11t50-12',fill:'none',stroke:'#a7a46b',strokeWidth:3}),
        h('path',{d:'M76 43q16-8 29 2 9 7-11 12t-21-5Z',fill:'#78abb5'}),
        h('path',{d:'M33 63 106 29m-13 1 13-1-5 11',fill:'none',stroke:'#a4443e',strokeWidth:3,opacity:cue==='safe-route'?0.27:1}),
        cue==='ground'||cue==='safe-route'?h('path',{d:'M33 63 61 52 56 37 76 22h23',fill:'none',stroke:'#346950',strokeWidth:4,strokeDasharray:cue==='ground'?'2 5':undefined}):null,
        cue==='shade'||cue==='keep-error'?h('path',{d:'M78 23 66 51M93 38l13 16m0-16-13 16',fill:'none',stroke:'#574b42',strokeWidth:3}):null);
    }else if(kind==='ledger'&&name==='双铃与预测记录页'){
      const swapped=cue==='swap-tags',blocked=cue==='block-draft';
      const tag=(x,label)=>h('g',{transform:`translate(${x} 0)`},
        h('path',{d:'M-13 34h26v18l-13 7-13-7Z',fill:'#f4e1af',stroke:'#756043',strokeWidth:1.6}),
        h('text',{x:0,y:49,textAnchor:'middle',fill:'#423a2b',fontSize:14,fontWeight:700},label));
      const bell=(x)=>h('g',{transform:`translate(${x} 0)`},
        h('path',{d:'M-10 34q0-3 3-4 1-9 7-10 6 1 7 10 3 1 3 4Z',fill:'#c78a42',stroke:'#765020',strokeWidth:2}),
        h('path',{d:'M-5 21q5-5 10 0M-8 35h16M-2 38q2 4 4 0',fill:'none',stroke:'#f1c36c',strokeWidth:1.5}),
        h('circle',{cx:0,cy:42,r:2,fill:'#765020'}));
      art=h('g',null,
        h('path',{d:'M8 8h128v68H8Z',fill:'#203c43',stroke:'#725d42',strokeWidth:2}),
        h('path',{d:'M15 14h114v55H15Z',fill:'#b7d1c3',stroke:'#d9c49a',strokeWidth:3}),
        h('path',{d:'M72 14v55M15 43h114',fill:'none',stroke:'#647b70',strokeWidth:2}),
        h('path',{d:'M17 60h112',fill:'none',stroke:'#8a7558',strokeWidth:2}),
        !blocked?h('g',{fill:'none',stroke:'#eff7e7',strokeWidth:2,opacity:.92},
          h('path',{d:'M23 28q8-7 16 0t16 0M86 22q8-7 16 0t16 0'}),
          h('path',{d:'M29 36h14m47-8h13'})):null,
        h('path',{d:'M48 17v9m48-9v9',stroke:'#584936',strokeWidth:2}),
        bell(48),bell(96),
        !blocked?h('g',{fill:'none',stroke:'#a85c39',strokeWidth:1.8},
          h('path',{d:'M33 22q-5-4 0-8m29 8q5-4 0-8M81 22q-5-4 0-8m29 8q5-4 0-8'})):null,
        tag(48,swapped?'西':'东'),tag(96,swapped?'东':'西'),
        blocked?h('g',null,
          h('path',{d:'M19 56h106l-5 13H24Z',fill:'#e7d29c',stroke:'#765d3b',strokeWidth:2}),
          h('path',{d:'M28 63h88',stroke:'#fff0c6',strokeWidth:2})):null,
        h('path',{d:'M12 77h120',stroke:'#816b4b',strokeWidth:2}));
    }else if(kind==='ledger'){
      art=h('g',null,paper,
        h('path',{d:'M27 21h91M29 32h91M29 44h91M29 56h91M29 66h91M62 31v33M92 31v33',fill:'none',stroke:'#a38b66',strokeWidth:2}),
        cue==='seal'?h('path',{d:'M97 39l21-5 5 18-21 5ZM91 44l20-2 2 18-20 2Z',fill:'none',stroke:'#ac4f44',strokeWidth:2}):null,
        cue==='weight'?h('path',{d:'M34 37h22v12H34zM65 48h24v12H65z',fill:'#bc793955',stroke:'#a65f35',strokeWidth:2}):null,
        cue==='separate-identity'?h('path',{d:'M115 48l23 7-5 19-23-6Z',fill:'#d9bd8d',stroke:'#746048',strokeWidth:2}):null,
        cue==='mark-source'?h('path',{d:'M94 50h25v14H94z',fill:'none',stroke:'#4b5b52',strokeWidth:2,strokeDasharray:'3 2'}):null);
    }else if(kind==='stone'){
      const gentle=cue==='slope',marked=cue==='chalk'||cue==='stop-rule';
      art=h('g',null,
        h('path',{d:gentle?'M10 48 129 62 129 73 10 68Z':'M10 32 129 62 129 73 10 63Z',fill:'#847669',stroke:'#5c5148',strokeWidth:3}),
        h('path',{d:'M73 56l-1 13M98 61l-1 10',stroke:marked?'#fff2bd':'#cab89b',strokeWidth:marked?4:2,strokeDasharray:cue==='stop-rule'?'3 2':undefined}),
        h('circle',{className:gentle?'kanto-field-rolling-stone':undefined,cx:gentle?64:44,cy:gentle?49:36,r:11,fill:'#bca68b',stroke:'#5c5148',strokeWidth:2}),
        cue==='keep-attempts'?h('path',{d:'M59 60h8m-4-4v8M110 64h8m-4-4v8',stroke:'#f3d480',strokeWidth:3}):null);
    }else if(kind==='water'&&name==='漂浮圈'){
      const shore=cue==='finish',offset=cue==='retry'?16:cue==='push'?8:0;
      art=h('g',null,
        h('path',{d:'M8 30h128v42H8Z',fill:'#6bacbc',stroke:'#315d70',strokeWidth:2}),
        h('path',{d:'M8 30h31v42H8Z',fill:'#e9d9ab',stroke:'#527f8d',strokeWidth:2}),
        h('path',{d:'M46 48q12-5 24 0t24 0 24 0M57 65q11-4 22 0t22 0',fill:'none',stroke:'#d7f8eb',strokeWidth:2}),
        h('ellipse',{cx:shore?27:78+offset,cy:shore?34:47,rx:20,ry:8,fill:'#f6e7bd',stroke:'#e77c61',strokeWidth:5}),
        h('ellipse',{cx:shore?27:78+offset,cy:shore?34:47,rx:9,ry:3,fill:shore?'#e9d9ab':'#6bacbc'}));
    }else if(kind==='water'){
      const shore=cue==='duck'||cue==='shore-marker';
      art=h('g',null,
        h('path',{d:'M10 32h124v37H10Z',fill:'#6bacbc',stroke:'#315d70',strokeWidth:2}),
        h('path',{d:'M11 40h31v8h25v10h22v10H11Z',fill:'#e9d9ab',stroke:'#527f8d',strokeWidth:2}),
        h('path',{d:'M78 46q9-4 16 0t17 0 17 0M97 60q10-4 20 0',fill:'none',stroke:'#d7f8eb',strokeWidth:2}),
        h('path',{d:shore?'M27 21h47v22H27Z':'M78 17h49v22H78Z',fill:'#edcf7c',stroke:'#765c37',strokeWidth:2}),
        h('path',{d:shore?'M63 32H37l8-6m-8 6 8 6':cue==='steps'||cue==='water-marker'?'M89 26h26m-26 5h19m-19 5h12':'M88 28h27l-7-6m7 6-7 6',fill:'none',stroke:'#40554e',strokeWidth:3}));
    }else return null;
    return h('figure',{className:'kanto-field-prop','data-evidence':cue,'data-evidence-history':evidence.join(','),'data-prop-phase':phase,role:'img','aria-label':detail?name+'，'+detail:name},
      h('svg',{viewBox:'0 0 144 84','aria-hidden':true,strokeLinecap:'round',strokeLinejoin:'round'},art),
      caption?h('figcaption',{'aria-hidden':true},kind==='ledger'&&name==='双铃与预测记录页'?'观察记录：'+(detail||name):kind==='water'&&name==='漂浮圈'?'接力示意：'+(detail||name):detail||name):null);
  }
  function TheaterScene({ctx,gameId,stage,theater,stageAssets,beat,beats,index,advance,footer,notice,onMode,onServiceChoice,sceneRef,scene,service,busy,playerName,reducedMotion=false,onCloseScene}){
    reducedMotion ||= window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
    const dialogueBox=useRef(null);
    useEffect(()=>{
      const box=dialogueBox.current;
      const stage=box?.closest?.('.kanto-native-cutscene .kanto-theater');
      if(!stage)return;
      const placeCast=()=>{
        const floor=stage.getBoundingClientRect().bottom-box.getBoundingClientRect().top+8;
        stage.style.setProperty('--kanto-dialogue-clearance',Math.ceil(floor)+'px');
      };
      placeCast();
      const Observer=stage.ownerDocument.defaultView.ResizeObserver;
      const observer=Observer?new Observer(placeCast):null;
      observer?.observe(box);observer?.observe(stage);
      return ()=>{observer?.disconnect();stage.style.removeProperty('--kanto-dialogue-clearance');};
    },[Boolean(service)]);
    const [entranceReady,setEntranceReady]=useState('');
    const current=service||beat||(beats||[])[index],raw=String(current?.text||''),hidden=isStageDataRow(current,beats);
    const beatText=stripStagePayload(hidden?'':raw),theaterText=String(theater?.dialogue||'').trim();
    let text=beatText||theaterText||'……',narration='';
    const trainers=stageAssets?.trainers||[],explicitSpeaker=String(current?.speaker||'');
    const inferred=!explicitSpeaker&&!service?inferDialogue(beatText,beats,index,stage,trainers,playerName):null;
    let speaker=explicitSpeaker||inferred?.speaker||(!service&&!beatText&&theaterText&&['oak-lab','rival-opening'].includes(theater?.id)?theater?.person?.name:'')||'';
    if(inferred){text=inferred.text||text;narration=inferred.narration||'';}
    const nativeFigures=(service?[]:stage?.stage?.figures||[]).map(item=>item.speaker).filter(Boolean);
    const playerKey=normalizeName(playerName),names=service?.facilityId?[]:[...new Set([...((speaker||service?.castSpeaker)&&normalizeName(speaker||service?.castSpeaker)!==playerKey?[speaker||service.castSpeaker]:[]),...nativeFigures.filter(name=>name!==speaker&&normalizeName(name)!==playerKey&&text.includes(name))])].slice(0,2);
    if(!service&&!names.length&&theater?.person?.name&&(text.includes(theater.person.name)||theater.id==='oak-lab'||theater.id==='rival-opening'))names.push(theater.person.name);
    const actors=names.map(name=>{
      const pool=theater?.pokemon||[];
      const mon=pool.find(item=>normalizeName(item.name)===normalizeName(name))
        ||pool.find(item=>String(item.id)===String(name).replace(/^野生的?/,''))
        ||(stageAssets?.species||[]).find(item=>[item.name,item.english].some(alias=>normalizeName(alias)===normalizeName(name.replace(/^野生的?/,''))));
      // 闪光标记可能只在队伍那一份上：图鉴目录回退时按编号把它找回来。
      const savedVariant=mon?.shiny??mon?.闪光;
      const matches=pool.filter(item=>String(item.id)===String(mon?.id));
      const shiny=Boolean(savedVariant===true||savedVariant===undefined&&matches.length===1&&isShinyMon(matches[0]));
      const explicitId=name===speaker?current?.portraitId:name===service?.castSpeaker?service.castPortraitId:null;
      const explicit=explicitId?trainers.find(entry=>entry.id===explicitId):null;
      const contextualOak=name==='博士'&&(trainerFor(theater?.person?.name,trainers)?.id==='oak'||theater?.id==='oak-lab');
      const portraitIdentity=explicit?.name||(contextualOak?'大木博士':name);
      const person=mon?{name,url:asset(ctx.tavernUi,`assets/pokemon/${shiny?'shiny/':''}${mon.id}.png`,stageAssets),pokemon:true,pixel:true,shiny,shinySeed:mon.uid||mon.id,uid:mon.uid}:portraitFor(portraitIdentity,stage,theater,trainers,ctx.tavernUi,raw,stageAssets?.npcPortraits?.entries||[],gameId+':'+name,name===speaker?String(current?.emotion||current?.mood||''):'',stageAssets);
      return person?{...person,name,entrance:service?.trainerArrive?'trainer':undefined}:null;
    }).filter(Boolean);
    if(['trainer','partner'].includes(service?.encounterFx)&&!actors.length&&service.portraitSpeaker){
      const person=portraitFor(service.portraitSpeaker,stage,theater,trainers,ctx.tavernUi,raw,stageAssets?.npcPortraits?.entries||[],gameId+':'+service.portraitSpeaker,'坚定',stageAssets);
      if(person)actors.push({...person,name:service.portraitSpeaker,entrance:service.encounterFx==='trainer'?'throw':'step-back'});
    }
    const mons=(service?.pokemon??theater?.pokemon??[]).filter(mon=>!actors.some(person=>mon.uid&&person.uid===mon.uid||!mon.uid&&person.pokemon&&person.name===mon.name)).slice(0,actors.length>1?1:2);
    const override=taggedStageScenery(stageAssets,service?.sceneTag);
    const background=override?asset(ctx.tavernUi,override.image,stageAssets):scene?.sceneryImage?asset(ctx.tavernUi,scene.sceneryImage,stageAssets):theater?.backgroundImage?asset(ctx.tavernUi,theater.backgroundImage,stageAssets):String(stage?.background||'');
    const cueMon=service?.encounterFx&&service.encounterFx!=='partner'&&mons.find(mon=>mon.entrance&&mon.side==='opponent');
    const fxReady=cueMon&&entranceReady===cueMon.uid;
    const renderMon=(mon,i)=>{
      const shiny=isShinyMon(mon),id=mon.id||mon;
      const height=stageAssets?.species?.find(row=>row.id===Number(id))?.heightMeters;
      const stageScale=pokemonStageHeight(height)/100;
      const url=asset(ctx.tavernUi,`assets/pokemon/${shiny?'shiny/':''}${id}.png`,stageAssets);
      return h(Portrait,{key:mon.uid||'mon'+i,pokemon:true,reducedMotion,person:{name:mon.name||'',url,pixel:true,shiny,shinySeed:mon.uid||mon.id,uid:mon.uid,
        side:mon.side,entryFx:mon.entryFx,entrance:mon.entrance,stageScale,onEntranceReady:setEntranceReady}});
    };
    const parts=text.split(/(【(?:查看训练家状态|打开背包|打开商店|查看任务|进入本轮战斗)】)/g);
    return h('div',{ref:sceneRef,className:'kanto-theater'+(service?.kind?' kanto-scene-'+service.kind:'')+(fxReady?' kanto-cue-'+service.encounterFx:''),'data-kanto-scene':service?.kind,'data-field-prop':service?.fieldProp?.kind,onClick:()=>advance?.()},
      h('div',{key:background,className:'kanto-theater-bg',style:background?{backgroundImage:`url("${background}")`}:undefined}),
      h('div',{className:'kanto-cast'},actors.map(person=>h(Portrait,{key:person.name,person,pokemon:person.pokemon,reducedMotion})),mons.map(renderMon)),
       service?.fieldProp?h(FieldProp,{key:service.id+':'+service.fieldProp.cue,prop:service.fieldProp,
         duckUrl:service.fieldProp.kind==='buoy'&&service.fieldProp.cue==='action-b'?asset(ctx.tavernUi,'assets/pokemon/54.png',stageAssets):undefined}):null,
      service?.puzzle?h(NativePuzzleBoard,{puzzle:service.puzzle,theater:true}):null,
      service?.inventoryProp?h('figure',{key:service.inventoryProp.key,className:'kanto-field-prop kanto-item-prop is-'+service.inventoryProp.kind},
        service.inventoryProp.icon?h('img',{src:asset(ctx.tavernUi,service.inventoryProp.icon,stageAssets),alt:''}):null,
        h('figcaption',null,service.inventoryProp.name)):null,
      !reducedMotion&&fxReady?h('div',{key:cueMon.uid,className:'kanto-entrance-fx is-'+service.encounterFx+(service.habitat?' is-'+service.habitat:''),'aria-hidden':true},
        Array.from({length:service.encounterFx==='wild'?9:1},(_,i)=>h('i',{key:i,style:{'--dx':(i-4)*3.5+'vw','--dy':(-6-(i%4)*4)+'vh','--spin':(i-4)*58+'deg','--delay':i*13+'ms'}}))):null,
      service?.props?.length?h('div',{className:'kanto-scene-props','aria-label':'场景道具'},service.props.slice(0,3).map(prop=>h('span',{key:prop.id},prop.名字))):null,
      service?.effect?h('span',{key:service.effect.key,className:'kanto-safari-prop is-'+service.effect.kind,style:{animationDuration:service.effect.duration+'ms'},'aria-hidden':true}):null,
      notice?h('p',{className:'kanto-note',role:'status'},notice):null,
      h('div',{ref:dialogueBox,className:'kanto-theater-box',onClick:e=>{
        e.stopPropagation();
        if(service&&!service.trial&&!e.target?.closest?.('button,a,summary,input,textarea,select'))advance?.();
      }},
        speaker?h('span',{className:'kanto-theater-name'},speaker):null,
        service?.summary&&service.summary!==text?h('p',{className:'kanto-service-summary'},service.summary):null,
        narration?h('p',{className:'kanto-theater-text kanto-theater-narration'},narration):null,
        h('p',{className:'kanto-theater-line kanto-theater-text'},parts.map((part,i)=>/^【/.test(part)?h('button',{key:i,type:'button',className:'kanto-action',onClick:()=>onMode(markerMode(part))},part.replace(/[【】]/g,'')):part)),
        service?.trial?h(TrailTrialActions,{scene:service,busy,prepare:onServiceChoice,ui:ctx.tavernUi,stageAssets}):service?.choices?.length?h('div',{className:'kanto-story-choices','aria-busy':busy||false},service.choices.map((choice,i)=>h('span',{key:i},h('button',{type:'button',className:'kanto-action',title:choice.reason||'',disabled:busy||choice.enabled===false,onClick:()=>onServiceChoice?.(choice)},choice.label),storyRewardText(choice.rewardPreview)?h('details',{className:'kanto-story-reward'},h('summary',null,'奖励：'+storyRewardText(choice.rewardPreview)),h('p',{style:{whiteSpace:'pre-wrap'}},storyRewardText(choice.rewardPreview,true))):null))):null,
        service?.choices?.some(choice=>choice.id==='quest-scene-act')?h(FieldResponse,{key:service.id+':'+service.revision,scene:service,busy,submit:onServiceChoice}):null,
        h('div',{className:'kanto-theater-controls'},service?h(R.Fragment,null,
          h('button',{type:'button',disabled:busy,onClick:()=>service.more?advance?.():(onCloseScene||advance)?.()},service.more?'继续':'返回剧情'),
          service.more?h('small',{className:'kanto-screen-hint'},'点击画面继续'):null):footer)));
  }
