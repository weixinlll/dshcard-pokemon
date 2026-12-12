  // These are contributions to the host's scene, not another scene renderer.
  function nativeLineReactions(actors,lines,index){
    const line=lines[index],reactions=new Map((line?.reactions||[]).map(row=>[row.actorKey,row]));
    return actors.map(actor=>{
      if(actor.role==='pokemon'||actor.pokemon)return actor;
      const reaction=reactions.get(actor.instanceId),speaking=actor.instanceId===line?.actorKey;
      return {...actor,outfitKey:(speaking?line.outfitKey:null)||actor.outfitKey,emotion:speaking?line.emotion:reaction?.emotion||'neutral'};
    });
  }
  function nativeServiceContribution(data,scene,mode,lineIndex=0){
    const native=data?.native;if(!native)return null;
    if(mode==='battle'){
      // The stage owns the backdrop/music and HUD; the existing renderer owns
      // the active monsters and effects. Do not draw a second cast underneath.
      const backgroundRef=nativeBackgroundRef(native,data.presentation?.scene);
      return {actors:[],replaceActors:true,dialogue:null,interactive:true,...(backgroundRef?{backgroundRef}:{})};
    }
    let actors=(native.actors||[]).map(actor=>({...actor}));
    if(!scene){
      const opening=data?.world?.剧情?.剧场;
      const backgroundRef=opening?.最近动作==='custom-opening'&&opening.故事轮次===data.turn?
        nativeBackgroundRef(native,data.presentation?.scene):null;
      return {actors:actors.filter(actor=>actor.role==='pokemon'),replaceActors:false,dialogue:null,...(backgroundRef?{backgroundRef}:{})};
    }
    const cast=native.cast||[];
    const identify=line=>{
      const speaker=normalizeName(line.speaker);
      const matches=row=>speaker&&[row.name,...(row.aliases||[])].some(name=>normalizeName(name)===speaker);
      const named=cast.find(row=>row.portraitSource&&matches(row)&&
        (!line.portraitId||[row.key,row.id,row.portraitSource,row.portraitSourceId].includes(line.portraitId)));
      if(named)return named;
      if(line.portraitId){const found=cast.filter(row=>[row.key,row.id,row.trainerId].includes(line.portraitId));if(found.length===1)return found[0];}
      const exact=cast.filter(row=>speaker&&normalizeName(row.name)===speaker);
      if(exact.length===1)return exact[0];
      const found=cast.filter(matches);return found.length===1?found[0]:null;
    };
    const source=scene.lines?.length?scene.lines:[scene];
    // An authored offstage voice keeps its name, but a reaction or the scene
    // contact must not pull that character into the visible cast.
    const offstageActors=new Set(source.filter(line=>line.offstage===true).map(line=>identify(line)?.actorKey).filter(Boolean));
    const identifyOnStage=line=>{
      const person=identify(line);
      return person&&!offstageActors.has(person.actorKey)?person:null;
    };
    const lines=source.map(line=>{const person=line.suppressCast||line.offstage?null:identifyOnStage(line),reactions=(line.reactions||[]).flatMap(reaction=>{
      const listener=identifyOnStage(reaction);return listener&&listener.actorKey!==person?.actorKey?[{actorKey:listener.actorKey,speakerRef:listener.ref,emotion:reaction.emotion||'neutral'}]:[];
    });return {speakerRef:person?.ref||null,actorKey:person?.actorKey,displayName:line.speaker||'',text:String(line.text||''),emotion:line.emotion||'neutral',...(line.outfitKey&&person?.outfits?.some(outfit=>outfit.key===line.outfitKey)?{outfitKey:line.outfitKey}:{}),...(reactions.length?{reactions}:{})};});
    const contact=identifyOnStage({speaker:scene.contactSpeaker,portraitId:scene.contactPortraitId});
    const castLines=lines.flatMap(line=>[line,...(line.reactions||[])]);
    if(contact&&!castLines.some(line=>line.actorKey===contact.actorKey))castLines.push({actorKey:contact.actorKey,speakerRef:contact.ref});
    const people=[...new Map(castLines.filter(line=>line.speakerRef).map(line=>[line.actorKey,line])).values()];
    const lab=scene.sceneTag==='oak-lab';
    if(lab&&scene.kind==='entrance'){
      const oak=cast.find(person=>person.id==='oak'||person.name==='大木博士');
      if(oak&&!people.some(person=>person.actorKey===oak.actorKey))people.unshift({actorKey:oak.actorKey,speakerRef:oak.ref});
    }
    // A local service owns its cast. Previous story speakers must not crowd a
    // new clinic/shop scene or exceed the host's four-actor scene limit.
    actors=actors.filter(actor=>actor.role==='pokemon'||actor.pokemon);
    for(const [i,line] of people.entries())if(!actors.some(actor=>actor.instanceId===line.actorKey))actors.push({instanceId:line.actorKey,ref:line.speakerRef,outfitKey:'default',x:lab?(cast.find(person=>person.actorKey===line.actorKey)?.name==='小茂'?.77:.23)
      :people.length===1?(scene.pokemon?.length ? .24 : .39):i/(people.length-1)*.48+.16,visible:true,size:.65});
    if(Array.isArray(scene.pokemon)){
      actors=actors.filter(actor=>actor.role!=='pokemon'&&!actor.pokemon);
      for(const [i,mon] of scene.pokemon.entries()){
        const appearanceId=mon.appearanceId||mon.id||mon.图鉴编号;
        const ref=native.pokemonFigures?.[appearanceId];if(!ref)continue;
        actors.push({instanceId:String(mon.uid||'scene-pokemon:'+i),appearanceId,ref,outfitKey:(mon.shiny??mon.闪光)===true?'shiny':'default',x:lab?(mon.side==='player'?.39:.64):scene.pokemon.length===1?.53:.37+i*.28,visible:true,pokemon:true});
      }
    }
    const index=Math.min(lineIndex,Math.max(0,lines.length-1));
    const backgroundRef=nativeBackgroundRef(native,scene)||nativeBackgroundRef(native,data?.presentation?.scene);
    return {actors:nativeLineReactions(actors,lines,index),replaceActors:true,dialogue:{lines,index},...(backgroundRef?{backgroundRef}:{})};
  }
  function stageDockScene(data,contribution,speciesNames){
    if(!data?.native||!contribution)return null;
    const cast=data.native.cast||[],speaking=contribution.dialogue?.lines?.[contribution.dialogue.index]?.actorKey;
    const actors=(contribution.actors||[]).flatMap(actor=>{
      const person=cast.find(row=>row.actorKey===actor.instanceId);
      if(person)return [{id:actor.instanceId,name:person.name,alias:person.actorKey,outfitKey:actor.outfitKey,emotion:actor.emotion,focus:person.actorKey===speaking}];
      const name=speciesNames?.[actor.appearanceId]||data.native.species?.[actor.appearanceId]?.name;
      return name?[{id:actor.instanceId,name,outfitKey:actor.outfitKey,emotion:actor.emotion,pokemon:true}]:[];
    }).slice(0,4);
    return {actors,...(contribution.backgroundRef?{background:{background:contribution.backgroundRef,timeOfDay:null}}:{})};
  }
  function stageAwardText(award){
    const content=[...(award?.items||[]).map(item=>item.name+' ×'+item.count),award?.detail,award?.gadget].filter(Boolean);
    return content.length?'已领取 '+content.join(' · '):'';
  }
  function tavernDialogueScene(scene,contribution,sceneProjection,visit,drawCompanions){
    const source=scene.lines?.length?scene.lines:[scene];
    const lines=source.flatMap((line,index)=>{
      const text=String(line.text||line.narration||'').trim();
      const narration=String(line.narration||'').trim();
      const normalized=contribution?.dialogue?.lines?.[index];
      if(!text)return [];
      const row={id:visit+':'+index,sourceIndex:index,speaker:line.speaker||'',text,emotion:normalized?.emotion||line.emotion||'neutral',award:line.award};
      const context=narration&&!narration.includes(text)&&!text.includes(narration)?
        [{id:row.id+':context',sourceIndex:index,speaker:'',text:narration}]:[];
      const reward=stageAwardText(line.award);
      return [...context,row,...(reward?[{id:row.id+':reward',sourceIndex:index,speaker:'',text:reward}]:[])];
    });
    if(!lines.length)return null;
    const details=[['clue',scene.fieldProp?.detail],['objective',scene.mythicQuestId&&scene.objective]];
    for(const [id,text] of details){
      if(typeof text==='string'&&text.trim()&&!lines.some(line=>line.text.includes(text.trim()))){
        lines.push({id:visit+':'+id,sourceIndex:lines.at(-1).sourceIndex,speaker:'',text:text.trim()});
      }
    }
    const actors=(sceneProjection?.actors||[]).filter(actor=>!drawCompanions||!actor.pokemon)
      .map(({name,emotion,focus,pokemon})=>({name,emotion,focus:focus||pokemon}));
    const contact=scene.contactSpeaker||lines.find(line=>line.speaker)?.speaker;
    const contactName=normalizeName(contact);
    const resolvedContact=contribution?.dialogue?.lines?.some(line=>line.actorKey&&normalizeName(line.displayName)===contactName);
    if(contact&&!resolvedContact&&!actors.some(actor=>normalizeName(actor.name)===contactName)&&actors.length<4)actors.unshift({name:contact});
    return {actors,lines,...(sceneProjection?.background?{background:sceneProjection.background}:{})};
  }
  function taggedStageScenery(stageAssets,tag){
    if(!tag)return null;
    return stageAssets?.scenery?.find(item=>item.id===tag)||stageAssets?.scenery?.filter(item=>item.sceneTags?.includes(tag))
      .sort((a,b)=>(b.scenePriority||0)-(a.scenePriority||0)||Number(!!b.generated)-Number(!!a.generated))[0];
  }
  function stageDockPortraits(data, contribution, stageAssets, speciesNames){
    if(!stageAssets?.assetRoot)return null;
    const cast=data.native.cast||[];
    const actors=(contribution.actors||[]).filter(actor=>actor.visible!==false);
    const isPokemon=actor=>actor.pokemon||actor.role==='pokemon';
    const ordered=[...actors.filter(actor=>!isPokemon(actor)),...actors.filter(isPokemon)].slice(0,4);
    const portraits=ordered.map(actor=>{
      const person=cast.find(row=>row.actorKey===actor.instanceId);
      if(person){
        const trainer=stageAssets.trainers?.find(row=>row.figureId===person.id);
        if(!trainer)return null;
        const mood=String(actor.emotion||'neutral').trim().toLowerCase();
        const emotion=person.emotions?.find(row=>row.id===mood||row.label===mood)?.id
          ||({高兴:'joy',喜悦:'joy',严肃:'anger',关心:'neutral',温柔:'neutral',认真:'determined',坚定:'determined',惊讶:'surprise',紧张:'nervous',担心:'nervous',失落:'sadness',释然:'joy'})[mood]||mood;
        const expressions=actor.outfitKey==='default'?trainer.expressions:trainer.poses?.[actor.outfitKey];
        const images=[expressions?.[emotion],expressions?.neutral,trainer.expressions?.[emotion],trainer.expressions?.neutral].filter(Boolean);
        return images.length?{id:actor.instanceId,name:person.name,x:actor.x,height:person.heightCm||165,images:[...new Set(images.map(file=>asset(null,file,stageAssets)).filter(Boolean))],pokemon:false}:null;
      }
      const id=actor.appearanceId;
      const name=speciesNames?.[id]||data.native.species?.[id]?.name;
      if(!name||!Number.isInteger(Number(id)))return null;
      const file=`assets/pokemon/${actor.outfitKey==='shiny'?'shiny/':''}${id}.png`;
      const species=stageAssets.species?.find(row=>row.id===Number(id));
      return {id:actor.instanceId,name,x:actor.x,height:(species?.heightMeters||.65)*100,
        images:[asset(null,file,stageAssets)],pokemon:true};
    });
    return portraits.filter(Boolean);
  }
  function pokemonStageHeight(meters=.65){
    return Math.min(65,Math.max(36,27+25*Math.sqrt(meters)));
  }
  const decodedDockPortraits=new Set();
  function StageDockPortrait({person,index,total,onUnavailable,leaseCompanion=false}){
    const [shown,setShown]=useState(()=>person.images.find(source=>decodedDockPortraits.has(source))||'');
    const sources=person.images.join('|');
    useEffect(()=>{
      let active=true;
      const load=async()=>{
        for(const source of sources.split('|').filter(Boolean)){
          if(decodedDockPortraits.has(source)){setShown(source);return;}
          const image=new Image();image.src=source;
          try{
            await image.decode();
            decodedDockPortraits.add(source);
            if(decodedDockPortraits.size>96)decodedDockPortraits.delete(decodedDockPortraits.values().next().value);
            if(active)setShown(source);
            return;
          }catch{if(!active)return;}
        }
        if(active){setShown('');onUnavailable?.();}
      };
      void load();
      return()=>{active=false;};
    },[sources]);
    const x=leaseCompanion?[23,77,34,66][index]:Number.isFinite(person.x)?person.x*100:total===1?50:16+(index+.5)*68/total;
    const height=person.pokemon?pokemonStageHeight(person.height/100):Math.min(120,person.height*.58);
    return shown?h('img',{className:'kanto-dock-portrait'+(person.pokemon?' is-pokemon':''),src:shown,alt:person.name,
      style:{left:x+'%','--kanto-cast-height':height+'%'},draggable:false,onError:()=>{decodedDockPortraits.delete(shown);onUnavailable?.();}}):null;
  }
  function nativeBackgroundRef(native,scene={}){
    const backgroundId=({'gym:pewter':'pewter-gym','gym:cerulean':'cerulean-pool','safari-zone':'safari','harbor-overlook':'external-harbor-overlook','vermilion-breakwater':'stage-island-orange-daigan',
      'stage-grass':'forest','stage-cave':'cave','stage-water':'coast','camp':'forest-evening',
      'tournament-lobby':'league-entrance','gym:celadon':'league-grass-court','elite:bruno':'league-stone-court','elite:lorelei':'league-ice-court',
      'gym:vermilion':'league-metal-court','elite:agatha':'league-shadow-hall','gym:saffron':'league-shadow-hall','elite:lance':'league-dragon-hall',
      'tournament:final':'league-final-court','elite:champion':'league-final-court','rocket-warehouse':'rocket-loading-bay'})[scene.sceneTag]||scene.sceneTag;
    const island=scene.sceneryId?.startsWith('stage-island-')&&(!scene.sceneTag||['coast','stage-water','stage-cave'].includes(scene.sceneTag));
    const ids=(island?[scene.sceneryId,backgroundId,scene.backgroundId]:[backgroundId,scene.sceneryId,scene.backgroundId]).filter(Boolean).map(id=>({
      'oaks-lab':'oak-lab','illustrated-indoor-classroom':'classroom','masters-downtown-alt-1':'downtown-alt'
    })[id]||id.replace(/^(?:illustrated-|masters-)/,''));
    for(const id of ids){const ref=native.backgrounds?.find(row=>row.id===id)?.ref;if(ref)return ref;}
    return undefined;
  }
  async function placeTravelScene(gameId,state,audio){
    const background=state.native&&nativeBackgroundRef(state.native,state.presentation?.scene);
    const track=audio?.locations?.[state.world?.地图?.节点];
    if(!background&&!track)return;
    // Keep the destination in Tavern's own scene history, so closing a local
    // arrival or quest restores the destination's backdrop and music.
    const scene={cast:[],...(background?{background:background.assetId}:{}),...(track?{music:'story-'+track}:{})};
    await fetch('/api/dsh-tavern/setStagePluginScene',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({sessionId:gameId,scene}),
    });
  }
