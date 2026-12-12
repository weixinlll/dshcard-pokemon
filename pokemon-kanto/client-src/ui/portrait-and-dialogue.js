  const VARIABLE_TAG=/<\s*\/?\s*(?:initvar|updatevariable|update|variableupdate|json_?patch)\b[^>]*>/i;
  const VARIABLE_PAYLOAD=/"strictSet"\s*:|\{\s*"\$meta"|"宝可梦"\s*:\s*\{/;
  function stripStagePayload(value){
    let text=String(value===undefined||value===null?'':value);
    if(!text)return '';
    text=text.replace(/<initvar\b[^>]*>[\s\S]*?<\/initvar>/gi,'').replace(/<updatevariable\b[^>]*>[\s\S]*?<\/updatevariable>/gi,'')
      .replace(/^[\t ]*【研习成果】[^\r\n]*(?:\r?\n|$)/gmu,'');
    if(VARIABLE_PAYLOAD.test(text)){
      const start=text.search(/\n?\s*\{\s*"(?:\$meta|宝可梦)"/);
      if(start>=0){const tail=text.slice(start);const end=Math.max(tail.lastIndexOf('}'),tail.lastIndexOf(']'));text=text.slice(0,start)+(end>=0?tail.slice(end+1):'');}
    }
    return text.replace(/<\s*\/?\s*(?:initvar|updatevariable|update|variableupdate|json_?patch|mvu-status)\b[^>]*>/gi,'').replace(/\n{3,}/g,'\n\n').trim();
  }
  const carriesStagePayload=value=>VARIABLE_TAG.test(String(value||''))||VARIABLE_PAYLOAD.test(String(value||''));
  // 模型偶尔把思考过程写进正文；整段英文、又没有中文的，不当台词。
  const REASONING_HINT=/\b(?:Write the ending|Hmm\b|I think|Let me|Wait,|That's (?:fine|acceptable|safer)|the player will|narrative|pre-empt|guidance)\b/i;
  function looksLikeReasoning(text){
    const source=String(text||'');
    if(source.length<40)return false;
    const latin=(source.match(/[A-Za-z]/g)||[]).length,cjk=(source.match(/[\u4e00-\u9fff]/g)||[]).length;
    if(latin>=40&&cjk<=latin/8)return true;
    return REASONING_HINT.test(source)&&latin>cjk*2;
  }
  function isStageDataRow(row,rows=[]){
    if(!row)return false;
    const text=String(row.text||'').trim();
    if(!row.speaker&&looksLikeReasoning(text))return true;
    if(row.speaker)return false;
    if(carriesStagePayload(text)||/^(?:[{}\[\],]+|"[^"\n]+"\s*:[\s\S]*)$/.test(text))return true;
    return rows.some(item=>carriesStagePayload(item?.text))&&(!text||/^(?:"(?:[^"\\]|\\.)*"[,]?|(?:true|false|null|-?\d+(?:\.\d+)?)[,]?)$/.test(text));
  }
  function readableStageFooter(footer,rows,index){
    if(!footer?.props||typeof R.cloneElement!=='function'||!rows?.length)return footer;
    const visible=rows.map((row,i)=>isStageDataRow(row,rows)?-1:i).filter(i=>i>=0);
    const children=[].concat(footer.props.children||[]).map(child=>{
      if(!child?.props)return child;
      if(child.props.className==='dsh-tavern-stage-progress')return R.cloneElement(child,{},`${visible.filter(i=>i<=index).length} / ${visible.length}`);
      const back=child.props['data-action']==='back'||child.props['aria-label']==='上一句',next=child.props['aria-label']==='下一句';
      if(!back&&!next)return child;
      const target=back?visible.filter(i=>i<index).at(-1):visible.find(i=>i>index);
      return R.cloneElement(child,{disabled:target===undefined,onClick:event=>{if(target!==undefined)for(let n=0;n<Math.min(400,Math.abs(target-index));n++)child.props.onClick?.(event);}});
    });
    return R.cloneElement(footer,{},...children);
  }


  const THEATER_CSS=`
.dsh-tavern-stage-overlay:has([data-kanto-native-stage][data-kanto-mode]:not([data-kanto-mode="story"]))>.dsh-tavern-stage-choices,.dsh-tavern-stage-overlay:has([data-kanto-native-stage][data-kanto-mode]:not([data-kanto-mode="story"]))>.dsh-tavern-stage-wait{display:none!important;pointer-events:none!important}
.kanto-theater{position:relative;height:100%;min-height:0;overflow:hidden;background:#17392e;cursor:pointer}
.kanto-theater-bg{position:absolute;inset:0;background-size:cover;background-position:center;animation:kanto-reveal .5s ease}
.kanto-theater-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,24,28,.02) 35%,rgba(10,24,28,.5))}
.kanto-cast{position:absolute;inset:2% 4% 9%;display:flex;align-items:flex-end;justify-content:space-evenly;gap:3%;pointer-events:none}
.kanto-actor{position:relative;display:flex;align-items:flex-end;justify-content:center;height:94%;max-height:720px;width:38%;min-width:0;filter:drop-shadow(0 8px 12px #10282077);animation:kanto-arrive .45s ease}
.kanto-actor > svg,.kanto-actor > img{image-rendering:auto;width:100%;height:100%;object-fit:contain;object-position:center bottom;overflow:visible}
.kanto-actor.is-muted{filter:brightness(.76) drop-shadow(0 6px 12px #10282055);height:88%}
.kanto-actor.is-pokemon{height:43%;max-height:310px;width:25%;margin-bottom:10%;image-rendering:auto}
.kanto-theater-box{position:absolute;left:clamp(12px,4%,80px);right:clamp(12px,4%,80px);bottom:3%;max-height:44%;overflow:auto;background:rgba(14,33,43,.94);border:1px solid #e0eddb88;border-top:3px solid #cfe0ac;border-radius:12px;padding:14px 20px 10px;color:#fffdf4;box-shadow:0 8px 28px #081c2866;backdrop-filter:blur(8px)}
.kanto-theater-name{display:inline-block;margin:0 0 7px;color:#f3d18b;font-weight:800;font-size:16px}
.kanto-theater-text{margin:0;font-size:clamp(15px,1.3vw,21px);line-height:1.75;min-height:2.8em;white-space:pre-wrap}
.kanto-service-summary{margin:0 0 7px;padding:8px 10px;border-left:3px solid #d2af63;border-radius:0 6px 6px 0;background:#ffffff12;color:#e8eee1;font-size:13px;line-height:1.5;white-space:pre-wrap}
.kanto-story-choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr));gap:7px;max-height:min(30vh,260px);overflow-y:auto;overscroll-behavior:contain;padding:3px 4px 6px;margin:8px 0;scrollbar-width:thin}
.kanto-story-choices .kanto-action{min-height:36px;text-align:left;white-space:normal}
.kanto-theater-controls{display:flex;gap:7px;align-items:center;margin-top:12px;flex-wrap:wrap;font-size:13px}
.kanto-theater-controls{position:sticky;bottom:0;padding:6px 0 2px;background:linear-gradient(180deg,transparent,rgba(14,33,43,.98) 30%)}
.kanto-theater-controls button{font:inherit;padding:4px 10px;border:1px solid #cadbc555;border-radius:6px;background:#ffffff12;color:inherit;cursor:pointer}

.kanto-actor.is-entrance-pending{opacity:0;animation:none}
.kanto-actor.is-encounter-reaction.is-entrance-ready{animation:kanto-reaction .52s ease-in-out both}
@keyframes kanto-reaction{0%,100%{transform:none}36%{transform:translateY(-5%) rotate(-5deg)}}
.kanto-actor.is-encounter-wild.is-entrance-ready{animation:kanto-wild-reveal .82s cubic-bezier(.18,.75,.26,1) both}
.kanto-actor.is-encounter-send.is-entrance-ready{animation:kanto-sent-reveal .7s .36s cubic-bezier(.17,.86,.27,1) both}
.kanto-actor.is-encounter-throw.is-entrance-ready{animation:kanto-trainer-throw .58s ease-in-out both}
.kanto-actor.is-encounter-step-back.is-entrance-ready{animation:kanto-step-back .55s ease-out both}
.kanto-actor.is-encounter-companion.is-entrance-ready{animation:kanto-companion-drop .64s cubic-bezier(.17,.7,.32,1) both}
@keyframes kanto-trainer-throw{0%,100%{transform:none}27%{transform:translateX(-3%) rotate(-6deg)}54%{transform:translateX(6%) rotate(7deg)}}
@keyframes kanto-step-back{0%{transform:translateX(9%) scale(1.05)}58%{transform:translateX(-3%) scale(.97)}100%{transform:none}}
@keyframes kanto-companion-drop{0%{opacity:0;transform:translate(-26vw,-15vh) scale(.58)}16%{opacity:1}61%{transform:translate(-4vw,-5vh) scale(.96)}86%{transform:translateY(4%) scaleY(.92)}100%{transform:none}}
.kanto-actor.is-encounter-trainer.is-entrance-ready{animation:kanto-trainer-reveal .67s cubic-bezier(.16,.68,.24,1) both}
.kanto-entrance-fx{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}
.kanto-entrance-fx i{position:absolute;display:block}
.kanto-entrance-fx.is-wild i{left:67%;top:65%;width:clamp(7px,1.3vw,21px);height:clamp(8px,1.6vw,24px);border-radius:85% 0;background:#b9df72;box-shadow:0 0 9px #335a36;animation:kanto-wild-leaf .78s var(--delay) ease-out both}
.kanto-entrance-fx.is-water i{border-radius:50%;background:#a9edff;box-shadow:0 0 9px #4792bf}
.kanto-entrance-fx.is-cave i{border-radius:35%;background:#dac5a5;box-shadow:0 0 9px #6f5037}
.kanto-entrance-fx.is-trainer i{left:28%;top:45%;width:22px;height:22px;border:2px solid #202532;border-radius:50%;background:linear-gradient(#e64949 0 43%,#202532 44% 57%,#fff7e9 58%);box-shadow:0 0 16px #ffffe6;animation:kanto-trainer-ball .65s cubic-bezier(.36,.45,.52,1) both}
@keyframes kanto-wild-reveal{0%{opacity:0;transform:translate(18%,38%) scale(.72)}40%{opacity:1;transform:translate(-3%,-14%) scale(1.06)}71%{transform:translateY(4%) scale(.98)}100%{transform:none}}
@keyframes kanto-sent-reveal{0%{opacity:0;filter:brightness(3);transform:translateY(11%) scale(.25)}37%{opacity:1;filter:brightness(1.7);transform:translateY(-9%) scale(1.12)}100%{filter:none;transform:none}}
@keyframes kanto-trainer-reveal{0%{opacity:0;transform:translateX(-58%) skewX(-6deg)}70%{opacity:1;transform:translateX(4%)}100%{transform:none}}
@keyframes kanto-wild-leaf{0%{opacity:0;transform:scale(.1)}17%{opacity:1}100%{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--spin)) scale(.7)}}
@keyframes kanto-trainer-ball{0%{opacity:0;transform:translate(0,24px) rotate(0)}13%{opacity:1}62%{transform:translate(30vw,-15vh) rotate(300deg)}80%{opacity:1}100%{opacity:0;transform:translate(40vw,18vh) rotate(500deg) scale(1.8)}}
@media (prefers-reduced-motion:reduce){.kanto-entrance-fx{display:none}.kanto-actor.is-encounter-wild,.kanto-actor.is-encounter-send,.kanto-actor.is-encounter-trainer}
.kanto-screen-hint{font-size:12px;color:#b7d3d3}
.kanto-theater-controls button:disabled{opacity:.4;cursor:default}
.kanto-theater-controls .dsh-tavern-stage-controls{display:flex;align-items:center;gap:7px;flex-wrap:wrap;width:100%;color:inherit}
.kanto-theater-controls .dsh-tavern-spacer{flex:1}
.kanto-note{position:absolute;left:4%;top:14px;max-width:90%;margin:0;font-size:13px;color:#fff;background:#132e40d9;padding:6px 12px;border-radius:6px;pointer-events:none}
.kanto-safari-prop{position:absolute;left:22%;top:53%;z-index:3;pointer-events:none;width:32px;height:32px;border-radius:50%;background:linear-gradient(#61945a 0 43%,#172e36 44% 56%,#fcf8de 57%);border:2px solid #172e36;box-shadow:0 0 20px #fff5;animation:kanto-safari-arc .85s cubic-bezier(.2,.6,.55,1) both}
.kanto-safari-prop.is-bait{width:23px;height:20px;background:#ba8b4e;border-color:#6a4b2e;border-radius:30%}
.kanto-safari-prop.is-rock{width:29px;height:25px;background:#a5a8a3;border-color:#5e6868;border-radius:45% 30% 38% 25%}
@keyframes kanto-safari-arc{0%{opacity:0;transform:translate(0,80px) rotate(0)}15%{opacity:1}55%{transform:translate(32vw,-18vh) rotate(250deg)}90%{opacity:1}100%{opacity:0;transform:translate(42vw,5vh) rotate(540deg)}}
.kanto-stage-shell .kanto-stage-header{flex-wrap:wrap;gap:8px;flex-shrink:0}
.kanto-stage-shell .kanto-stage-meta{flex-wrap:wrap;gap:8px}
.kanto-stage-shell .kanto-stage-meta label{display:flex;align-items:center;gap:5px;font-size:12px;white-space:nowrap}
.kanto-stage-shell .kanto-stage-meta select{border:1px solid #b7c6b8;border-radius:5px;padding:4px;color:#183149;background:#fffdf5}
.kanto-stage-shell .kanto-stage-viewport{overflow:hidden;scrollbar-gutter:auto}
.kanto-stage-shell.is-fullscreen[data-kanto-mode] .kanto-stage-viewport{height:0;min-height:0;flex:1 1 auto}
.kanto-stage-shell.is-fullscreen[data-kanto-mode]{overflow:hidden}
.kanto-stage-shell .kanto-stage-dock{overflow:auto;max-height:38vh;flex-shrink:0;padding:8px 16px;gap:6px}
.kanto-stage-shell .kanto-stage-actions .kanto-action{min-height:34px;padding:6px 12px;font-size:14px}
.kanto-stage-shell .kanto-stage-nav .kanto-action{min-height:32px;padding:4px 12px;font-size:13px}
.kanto-stage-shell .kanto-stage-prompt{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 14px;border-left:4px solid #34785e;background:#edf2e4;border-radius:6px}
.kanto-stage-shell .kanto-stage-prompt p{flex:1 1 380px;margin:0;font-size:14px}
.kanto-stage-shell .kanto-stage-rewards{font-size:12px;color:#536a63}
.kanto-stage-shell .kanto-stage-rewards p{margin:4px 0}
.kanto-stage-shell .kanto-stage-prompt{display:block;padding:12px 16px;background:#e7eee7}.kanto-draft-label{display:block;font-size:13px;font-weight:700;color:#355a4c}.kanto-draft-label textarea{display:block;width:100%;height:92px;resize:vertical;margin:6px 0 9px;padding:10px 12px;border:1px solid #8aa99a;border-radius:7px;background:#fffef7;color:#173849;font:inherit;font-size:15px;line-height:1.65}.kanto-draft-actions,.kanto-social-tabs,.kanto-social-options{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.kanto-draft-actions small{flex:1;color:#527062}.kanto-social-tabs{justify-content:center}.kanto-quest-offers{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:8px;max-height:45vh;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable}.kanto-quest-offers article{padding:10px 14px;border:1px solid #abc1b4;border-radius:8px;background:#f3f5eb}.kanto-quest-offers article p{margin:6px 0;font-size:14px;line-height:1.5}.kanto-quest-offers article small{display:block;color:#80622d;margin-bottom:8px}.kanto-person-missing{display:grid;place-content:center;gap:8px;min-width:180px;min-height:220px;padding:25px;border:1px solid #bdd2ca66;border-radius:50% 50% 12px 12px;background:linear-gradient(160deg,#214455aa,#183f3299);color:#e4ece8;text-align:center}.kanto-person-missing small{font-size:12px;color:#b9cec4}.kanto-person-missing button{justify-self:center;padding:7px 13px;border:1px solid #9db5a8;border-radius:6px;background:#f1f2e8;color:#173f38;font:inherit;font-size:13px;cursor:pointer}
@keyframes kanto-arrive{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes kanto-reveal{from{opacity:.35}to{opacity:1}}
@media(max-width:680px){.kanto-theater-box{left:10px;right:10px;padding:10px 13px;bottom:10px;max-height:48%}.kanto-theater-text{font-size:15px}.kanto-cast{inset:2% 1% 16%;gap:0}.kanto-actor{width:48%;height:96%}.kanto-actor.is-pokemon{width:32%}.kanto-stage-shell .kanto-stage-dock{padding:6px 8px;max-height:32vh}.kanto-stage-shell .kanto-stage-meta{justify-content:flex-start}.kanto-stage-shell .kanto-stage-brand{flex:1}.kanto-stage-shell .kanto-stage-header{min-height:46px}}
@media(prefers-reduced-motion:reduce){.kanto-theater *{animation:none!important}}
`;
  // Keep the native stage legible while stage-assets CSS is unavailable.
  const STAGE_SHELL_FALLBACK_CSS=`
.kanto-stage-shell{display:flex;flex-direction:column;box-sizing:border-box;overflow:hidden;color:#24372e;background:#f3f1e8;font:14px/1.45 system-ui,sans-serif}
.kanto-stage-shell *{box-sizing:border-box}
.kanto-stage-header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 14px;background:#e6eadf;border-bottom:1px solid #c6d0c2;z-index:1}
.kanto-stage-brand,.kanto-stage-meta{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.kanto-stage-brand{min-width:0}.kanto-stage-location{color:#52665b}
.kanto-stage-viewport{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;background:#17392e}
.kanto-stage-dock{flex:0 0 auto;max-height:38vh;overflow:auto;padding:10px 14px;background:#edf0e8;border-top:1px solid #c6d0c2}
.kanto-stage-shell .kanto-action,.kanto-stage-dock button{padding:6px 11px;border:1px solid #82998c;border-radius:6px;background:#f8f8ef;color:#193c32;font:inherit;cursor:pointer}
.kanto-stage-shell button:disabled{opacity:.5;cursor:default}
.kanto-stage-action-groups,.kanto-stage-actions,.kanto-stage-nav,.kanto-social-tabs{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.kanto-stage-action-group{margin:5px 0}.kanto-action-group-label{display:block;color:#52665b;margin-bottom:4px}
`;
  const normalizeName=name=>String(name||'').replace(/[·•・\s]/g,'').toLowerCase();
  const isShinyMon=mon=>Boolean(mon&&(mon.shiny===true||mon.闪光===true));
  function trainerFor(name,trainers){
    const key=normalizeName(name);if(!key)return null;
    return trainers.find(item=>normalizeName(item.name)===key)
      || trainers.find(item=>(item.aliases||[]).some(alias=>normalizeName(alias)===key))
      || trainers.filter(item=>[item.name,...(item.aliases||[])].some(alias=>normalizeName(alias).length>=2&&key.includes(normalizeName(alias)))).sort((a,b)=>b.name.length-a.name.length)[0]
      || null;
  }
  function portraitFor(name,stage,theater,trainers,ui,hint='',profiles=[],identity='',lineEmotion='',resources=null){
    if(/^(?:旁白|叙述者|系统|环境)$/.test(name))return null;
    const cast=(stage?.characters||[]).find(item=>[item.name,...(item.aliases||[])].some(alias=>normalizeName(alias)===normalizeName(name)));
    const roleText=[name,hint,cast?.gender,cast?.age,cast?.role,cast?.description,cast?.appearance].filter(Boolean).join(' ').slice(0,420);
    const manifest=trainerFor(name,trainers)||trainerFor([cast?.role,cast?.description].filter(Boolean).join(' '),trainers);
    const traits=portraitTraits(name,roleText,{...(manifest||{}),gender:['male','female'].includes(cast?.gender)?cast.gender:manifest?.gender,age:cast?.age||manifest?.age});
    const pixelArt=source=>{
      if(!source)return false;
      if(source.stagePixel===true||source.visualStyle==='pixel'||source.pixelArt===true||/^(?:front|back|sprite)(?:[-_ ]|$)/i.test(String(source.spriteType||'')))return true;
      if(Number(source.width)>0&&Number(source.width)<=128||Number(source.height)>0&&Number(source.height)<=128)return true;
      const image=source.stageArt||source.art||source.image;
      const matching=(trainers||[]).find(item=>item!==source&&[item.stageArt,item.art,item.image].includes(image));
      if(matching)return matching.stagePixel===true||matching.pixelArt===true||/^(?:front|back|sprite)(?:[-_ ]|$)/i.test(String(matching.spriteType||''))||Number(matching.width)>0&&Number(matching.width)<=128||Number(matching.height)>0&&Number(matching.height)<=128;
      return false;
    };
    const rawEmotion=String(lineEmotion||stage?.stage?.figures?.find(f=>f.speaker===name)?.emotion||'neutral').toLowerCase();
    const emotion=({happy:'joy',happiness:'joy','开心':'joy','高兴':'joy','喜悦':'joy','笑':'joy','微笑':'joy',angry:'anger','生气':'anger','愤怒':'anger',concern:'nervous',concerned:'nervous',worried:'nervous','担心':'nervous','担忧':'nervous','忧虑':'nervous','严肃':'determined','认真':'determined','坚定':'determined','好奇':'neutral',curiosity:'neutral',curious:'neutral',serious:'determined',focused:'determined',caring:'affection',gentle:'affection','关心':'affection','关切':'affection','温柔':'affection','惊讶':'surprise','紧张':'nervous','失落':'sadness','释然':'joy','平静':'neutral','中性':'neutral'})[rawEmotion]||rawEmotion;
    const custom=cast?.avatars?.[emotion]||cast?.sprites?.[emotion]||cast?.avatars?.neutral||cast?.sprites?.neutral||cast?.avatarUrl;
    const generated=custom&&((/plugin-assets\/dsh-card-pokemon/.test(custom)||/[?&]pack=kanto-media(?:&|$)/.test(custom))||(resources?.assetRoot&&custom.startsWith(resources.assetRoot))||/^assets\//.test(custom));
    const sourceProfiles=Array.isArray(profiles)?profiles:[];
    const safeProfile=item=>Boolean(item?.image&&item.displayEligible!==false&&!(item.tags||[]).some(tag=>['visual-reference-only','visual-reference'].includes(tag))&&!/(?:^|_)reference(?:_|$)/.test(item.id||'')&&(!traits.gender||item.gender===traits.gender)&&ageGroup(item.age,item.roles)===traits.age);
    const roleProfiles=sourceProfiles.filter(item=>safeProfile(item)&&(item.roles||[]).some(role=>traits.roles.includes(role)));
    const sameBracket=sourceProfiles.filter(safeProfile).filter(item=>traits.role==='rocket'||traits.role==='swimmer'||traits.role==='fighter'||!(item.roles||[]).some(role=>/rocket|aqua|magma|swimmer|thug|villain/.test(role)));
    const typedCustom=cast&&['male','female'].includes(cast.gender)&&['child','teen','adult','elder'].includes(cast.age)&&Number(cast.width)>128&&Number(cast.height)>128&&!/^(?:front|back|sprite)(?:[-_ ]|$)/i.test(String(cast.spriteType||''));
    const customSource=custom&&!generated&&typedCustom?{image:custom,bounds:null,fullBody:true,width:cast.width,height:cast.height,spriteType:cast.spriteType,external:!custom.startsWith('assets/'),id:'stage-custom'}:null;
    const profileSource=item=>({image:item.expressions?.[emotion]||item.expressions?.neutral||item.stageArt||item.art||item.image,bounds:pixelArt(item)?null:item.displayCrop||item.artBounds,fullBody:item.fullBody,scale:item.stageScale,id:item.id,pixel:pixelArt(item)});
    const manifestPixel=Boolean(manifest&&(pixelArt(manifest)||manifest.visualStyle==='pixel'||String(manifest.image||'').includes('/pixel-unified/')));
    const knownSource=manifest?{image:manifest.expressions?.[emotion]||manifest.expressions?.neutral||manifest.stageArt||manifest.art||manifest.image,bounds:manifestPixel?null:manifest.displayCrop||manifest.artBounds,fullBody:manifestPixel?true:manifest.fullBody,scale:manifestPixel?undefined:manifest.stageScale,id:manifest.id,pixel:manifestPixel}:null;
    const neutralSource=knownSource&&{...knownSource,image:manifest.expressions?.neutral||manifest.stageArt||manifest.art||manifest.image};
    const ordered=manifest?[knownSource,neutralSource]:customSource?[customSource]:[];
    let remembered=portraitAssignments.get(identity);if(!remembered){try{remembered=window.localStorage?.getItem('kanto-npc-portrait:'+identity);}catch{}}
    const matches=(items)=>items.map(item=>({item,score:Math.max(0,...(item.roles||[]).map(role=>{const at=traits.roles.indexOf(role);return at<0?0:traits.specific?Math.max(10,100-at*15):10;}))+(pixelArt(item)?1000:0)+((item.tags||[]).includes('project-original')?1:0)}));
    const classMatches=matches(roleProfiles).sort((a,b)=>b.score-a.score||String(a.item.id).localeCompare(String(b.item.id))).slice(0,3).map(entry=>profileSource(entry.item));
    const bracketMatches=matches(sameBracket).sort((a,b)=>b.score-a.score||String(a.item.id).localeCompare(String(b.item.id))).slice(0,5).map(entry=>profileSource(entry.item));
    const trainerBracket=(trainers||[]).filter(item=>item!==manifest&&(item.stageArt||item.art||item.image)&&(!traits.gender||item.gender===traits.gender)&&ageGroup(item.age||item.ageGroup,item.portraitRoles)===traits.age&&(traits.role||!(item.portraitRoles||[]).some(role=>/rocket|aqua|magma|swimmer|thug|villain/.test(role))));
    const trainerMatches=matches(trainerBracket.map(item=>({...item,roles:item.portraitRoles||[]}))).sort((a,b)=>b.score-a.score||String(a.item.id).localeCompare(String(b.item.id))).slice(0,4).map(({item})=>profileSource(item));
    if(!manifest){
      let pool=roleProfiles;
      if(!pool.length)pool=sameBracket;
      if(remembered&&pool.some(item=>item.id===remembered))pool=[pool.find(item=>item.id===remembered),...pool.filter(item=>item.id!==remembered)];
      ordered.push(...matches(pool).sort((a,b)=>b.score-a.score||String(a.item.id).localeCompare(String(b.item.id))).map(entry=>profileSource(entry.item)));
      ordered.push(...bracketMatches,...trainerMatches,customSource);
    }
    const sources=[];
    const addSource=source=>{
      if(!source?.image)return;
      const isExternal=source.external||/^https?:\/\//i.test(source.image)||source.image.startsWith('/');
      const primary=isExternal?source.image:asset(ui,source.image,resources);
      if(primary&&!sources.some(item=>item.url===primary))sources.push({url:primary,bounds:source.bounds,fullBody:source.fullBody,scale:source.scale,pixel:source.pixel,portraitId:source.id});
      // Retry this exact URL once with a cache buster, then move to another
      // matching portrait instead of probing a second asset root per identity.
      if(!isExternal){
        const retryUrl=primary+(primary.includes('?')?'&':'?')+'v='+VERSION+'&retry=1';
        if(!sources.some(item=>item.url===retryUrl))sources.push({url:retryUrl,bounds:source.bounds,fullBody:source.fullBody,scale:source.scale,pixel:source.pixel,portraitId:source.id});
      }
    };
    const nativeActor=resources?.castVoices?.people?.find(row=>row.name===name||row.aliases?.includes(name));
    const portrait=nativeActor?.faces?.[emotion]||nativeActor?.faces?.neutral;
    if(lineEmotion&&resources?.nativeAssetRoot&&portrait)addSource({image:resources.nativeAssetRoot+portrait,external:true,id:nativeActor.id,pixel:true});
    for(const source of ordered)addSource(source);
    if(!sources.length&&!manifest){
      // The catalogue is expected to cover every ordinary age/gender bracket;
      // this final exact-bracket lookup prevents an empty actor if roles drift.
      for(const item of sameBracket)addSource(profileSource(item));
    }
    let chosenId=sources.find(source=>source.portraitId)?.portraitId;
    if(!manifest&&sources.length&&identity){portraitAssignments.set(identity,chosenId||'');try{window.localStorage?.setItem('kanto-npc-portrait:'+identity,chosenId||'');}catch{}if(portraitAssignments.size>1000)portraitAssignments.delete(portraitAssignments.keys().next().value);}
    const primary=sources[0]||{url:'',bounds:null,fullBody:true};
    const {portraitId:_portraitId,...primaryView}=primary;
    const generic=!manifest;
    return {name,...primaryView,sources: sources.length?sources:[primary],fallbacks:sources.slice(1),generic,...(generic&&chosenId?{portraitId:chosenId}:{}),unmatched:!primary.url};
  }
  function ageGroup(age,roles=[]){
    if(['elder','senior','older-adult'].includes(age))return 'elder';
    if(['teen','teenager','youth'].includes(age)||age==='girl'&&(roles||[]).some(role=>['lass','teen-trainer','punk-girl'].includes(role))||age==='boy'&&(roles||[]).some(role=>['camper','youngster','teen-trainer'].includes(role)))return 'teen';
    return ['boy','girl','child','preschooler'].includes(age)?'child':'adult';
  }
  function portraitTraits(name,text,manifest=null){
    const title=String(name||''),source=String(text||'');
    const roles=[
      [/老奶奶|老婆婆|老太太|老妇人|老妇|祖母|外婆|老人女性|老人妇女|老年女性|老年妇女/,['elder','citizen'],'female','elder'],
      [/老爷爷|老汉|老头|老者|大爷|老人家|老人男性|老人男子|老农|老先生|老伯|年长男性|年长男子|老年男性|老年男子|绅士|老绅士/,['elder','gentleman','citizen'],'male','elder'],
      [/母亲|妈妈|妇人/,['mother','citizen','beauty','adult-female'],'female','adult'],[/乔伊|护士/,['nurse'],'female','adult'],
      [/女店员|女职员/,['shop-clerk','office-clerk','clerk','citizen','ace-trainer'],'female','adult'],[/男店员|男职员/,['shop-clerk','office-clerk','clerk','citizen','collector','ace-trainer'],'male','adult'],
      [/捕虫|男孩|小男孩|男童|小男童|短裤小子/,['bug-catcher','youngster','child-trainer'],'male','child'],[/小女孩|女孩|女童|幼儿园|女童训练家/,['preschooler','child-trainer'],'female','child'],
      [/少女|女学生|女少年|女训练家少年/,['lass','ace-trainer','teen-trainer'],'female','teen'],[/少年|男学生|男训练家少年/,['camper','youngster','teen-trainer'],'male','teen'],
      [/女士|小姐|女性|女人|女子|美女|女训练家|阿姨|婶婶|大姐|成年女性|女青年/,['beauty','citizen','ace-trainer'],'female','adult'],[/男士|男性|男人|男子|大叔|男训练家|成年男性|男青年/,['citizen','collector','ace-trainer'],'male','adult'],
      [/研究员|科学家|助手/,['scientist','researcher'],null,'adult'],[/钓鱼|渔夫|钓客|渔民/,['fisherman','outdoors'],'male','adult'],
      [/培育|育儿|饲育|饲养|育幼/,['breeder','day-care-worker'],null,'adult'],[/登山|攀岩/,['hiker','outdoors'],null,'adult'],
      [/店员|售货|店主|职员/,['shop-clerk','office-clerk','clerk','citizen','collector','beauty'],null,'adult'],
      [/水手|船员/,['sailor','outdoors','trainer'],'male','adult'],[/野餐少女|野餐者/,['camper','outdoors','trainer'],'female','teen'],[/理科男|理科生/,['scientist','researcher','trainer'],'male','adult'],[/精灵迷|宝可梦迷/,['collector','hobbyist','trainer'],'male','adult'],
      [/暴走族|机车族/,['street-thug','urban','trainer'],'male','adult'],[/祈祷师|灵媒/,['channeler','spiritualist','citizen'],'female','adult'],[/超能力者(?:（女）|\(女\))|女性超能力者|女超能力者/,['psychic','trainer','citizen'],'female','adult'],[/超能力者(?:（男）|\(男\))|男性超能力者|男超能力者/,['psychic','trainer','citizen'],'male','adult'],
      [/小偷|窃贼/,['burglar','urban','thug'],'male','adult'],[/鸟宝可梦训练家|鸟类训练家/,['bird-keeper','outdoors','trainer'],'male','adult'],[/路霸/,['street-thug','thug','trainer'],'male','adult'],[/工程师/,['engineer','scientist','worker'],'male','adult'],[/魔术师|杂耍师/,['juggler','entertainer','trainer'],'male','adult'],
      [/火箭队/,['team-rocket','rocket-grunt','rocket'],null,'adult'],[/泳装|游泳|泳者/,['swimmer'],null,'adult'],[/格斗|空手道/,['black-belt','fighter'],null,'adult'],
      [/训练家|训练者|对手/,['trainer','ace-trainer','citizen'],null,'adult'],[/外套|夹克|来客|居民|路人/,['citizen','ace-trainer','collector'],null,'adult']
    ];
    const chosen=roles.find(([pattern])=>pattern.test(title+' '+source));
    let gender=chosen?.[2]||(['female','male'].includes(manifest?.gender)?manifest.gender:null);
    if(!gender){
      if(/老奶奶|老婆婆|老太太|老妇|外婆|奶奶|小黄|老年女性|老年妇女|女(?:研究员|科学家|助手|工人|训练家|培育家|店员|职员|子|人|性|青年|学生)|女人|女子|女性|女士|少女|女孩|女童|她(?:的|说|问|看|笑|点头|站|坐|走|提|拿|拄|朝|向|在|把|正)/u.test(title+' '+source))gender='female';
      else if(/老爷爷|老汉|老头|老者|大爷|老伯|老先生|老年男性|老年男子|男(?:研究员|科学家|助手|工人|训练家|培育家|店员|职员|子|人|性|青年|学生)|男人|男子|男性|男士|少年|男孩|男童|他(?:的|说|问|看|笑|点头|站|坐|走|提|拿|拄|朝|向|在|把|正)/u.test(title+' '+source))gender='male';
    }

    let age=chosen?.[3]||manifest?.age||manifest?.ageGroup||null;
    if(!age){
      if(/(?:老年|年迈|年长|老人|长者|老人家|老汉|老奶奶|老妇|老爷爷)/u.test(title+' '+source))age='elder';
      else if(/(?:小孩|兒童|儿童|男童|女童|男孩|女孩|幼儿园|小黄儿童)/u.test(title+' '+source))age='child';
      else if(/(?:少年|少女|青少年|中学生|学生)/u.test(title+' '+source))age='teen';
      else age='adult';
    }
    return {gender,specific:Boolean(chosen),age,roles:chosen?.[1]||manifest?.portraitRoles||['citizen','ace-trainer','beauty','collector','trainer'],role:/火箭队/u.test(title+' '+source)?'rocket':/泳/u.test(title+' '+source)?'swimmer':/格斗|空手道/u.test(title+' '+source)?'fighter':null};
  }
  function Portrait({person,pokemon=false,reducedMotion=false}){
    const sources=Array.isArray(person.sources)&&person.sources.length?person.sources:[person];
    const [sourceIndex,setSourceIndex]=useState(0),[failed,setFailed]=useState(false),[loadedUrl,setLoadedUrl]=useState(''),actorRef=useRef(null);
    useEffect(()=>{setSourceIndex(0);setFailed(false);},[sources.map(source=>source.url).join('|')]);
    const source=sources[Math.min(sourceIndex,sources.length-1)]||person,b=source.bounds;
    const ready=Boolean(source.url&&loadedUrl===source.url&&!failed);
    const shiny=Boolean(pokemon&&person.shiny);
    const onLoad=()=>{
      setLoadedUrl(source.url);
      if(person.entrance&&pokemon)person.onEntranceReady?.(person.uid);
    };
    useEffect(()=>{
      if(!pokemon||!actorRef.current||!ready||!shiny||person.entryFx===false)return;
      const actor=actorRef.current,play=window.KantoShinyFx?.playEntry;
      if(reducedMotion){actor.classList?.add('kanto-shiny-reduced-motion');return()=>actor.classList?.remove('kanto-shiny-reduced-motion');}
      if(typeof play==='function')return play.call(window.KantoShinyFx,actor,{seed:person.shinySeed||person.uid||person.name,side:person.side,uid:person.uid,reducedMotion,speed:person.speed||1});
      actor.classList?.add('kanto-shiny-entry');return()=>actor.classList?.remove('kanto-shiny-entry');
    },[pokemon,ready,shiny,person.entryFx,person.shinySeed,person.uid,person.name,person.side,reducedMotion,window.KantoShinyFx]);
    const onError=()=>{if(sourceIndex+1<sources.length)setSourceIndex(sourceIndex+1);else setFailed(true);};
    const retry=()=>{setFailed(false);setSourceIndex(0);};
    const accessibleName=shiny?`闪光${person.name}，宝可梦`:person.name;
    return h('div',{ref:actorRef,className:'kanto-actor'+(pokemon?' is-pokemon':' is-muted')+(shiny?' kanto-shiny-pokemon':'')+(!reducedMotion&&person.entrance?' is-encounter-'+person.entrance+(ready?' is-entrance-ready':failed?'':' is-entrance-pending'):'')+(person.side==='player'?' is-staged-partner':''),'data-speaker':person.name,'data-shiny':shiny||undefined,role:shiny?'img':undefined,'aria-label':shiny?accessibleName:undefined,style:person.stageScale?{'--pokemon-stage-size':Math.round(person.stageScale*100)+'%'}:source.scale?{height:Math.round(source.scale*100)+'%'}:source.fullBody===false?{height:'62%',maxHeight:'440px'}:undefined,title:shiny?accessibleName:person.generic?person.name+'（通用训练家立绘）':person.name},
      failed||!source.url?h('div',{className:'kanto-person-missing',role:'status'},h('span',null,person.name),h('small',null,'立绘加载失败'),h('button',{type:'button',onClick:retry,'aria-label':`重试载入${person.name}的立绘`},'重试立绘')):b?h('svg',{viewBox:`${b.x} ${b.y} ${b.width} ${b.height}`,preserveAspectRatio:'xMidYMax meet',role:'img','aria-label':accessibleName},h('image',{href:source.url,width:b.canvasWidth,height:b.canvasHeight,onError,onLoad,style:source.pixel?{imageRendering:'pixelated'}:undefined}))
        :h('img',{key:source.url,src:source.url,alt:accessibleName,draggable:false,onError,onLoad,style:source.pixel?{imageRendering:'pixelated'}:undefined}));
  }
