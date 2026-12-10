'use strict';

const {compileNativeDialogue}=require('./native-dialogue-expressions.cjs');
const {projectPokemonCast,pokemonFigureId,NATIVE_PACK_ID}=require('./native-shiny-cast.cjs');
const {characters}=require('./stage-cast.cjs');
const items=[...require('./public/data/items.json'),...require('./public/data/field-items.json'),...require('./public/data/special-balls.json')];
const {catalog,Dex}=require('./engine.cjs');
const nativeCatalogue=require('./public/data/native-stage-catalogue.json');
const speciesById=new Map(catalog.species.map(row=>[row.id,row]));
const itemsById=new Map();
for(const item of items)if(!itemsById.has(item.id))itemsById.set(item.id,item);
const {toID}=require('./vendor/showdown/sim/dex.js');
const locale=require('./public/data/locales.json');
const abilityDescriptions=require('./public/data/ability-descriptions-zh.json');
const machines=require('./public/data/tmhm.json').filter(row=>row.id!=='hm08');
const {HOLDABLE_SET}=require('./party.cjs');
const itemAudit=new Map(require('./public/data/gen3-item-audit.json').items.map(row=>[row.id,row]));
const itemNames=new Map(require('./public/data/frlg-stage-item-catalog.json').items.flatMap(item=>[[item.id,item.name],[item.gameplayItemId,item.name]]).filter(([id])=>id));
const locations=new Map(require('./public/data/map.json').map(row=>[row.id,row]));

function catalogueIndex(catalogue) {
  const figures=catalogue.figures || [],packId=catalogue.packId || NATIVE_PACK_ID;
  const byFigure=new Map(figures.filter(row=>row.enabled!==false).map(row=>[row.ref?.figureId,row]));
  const pokemonFigures={};
  for(const {id} of [...catalog.species,...require('./gen3-guest-species.cjs').appearances]) {
    const row=byFigure.get(pokemonFigureId(id));
    if(row?.ref?.packId===packId)pokemonFigures[id]=row.ref;
  }
  const cast=characters.flatMap(character=>{
    const row=byFigure.get(character.id);
    if(row?.ref?.packId!==packId)return [];
    const nativeFigure=row.figure || row;
    return [{id:character.id,key:character.key,trainerId:character.trainerId,name:character.name,aliases:character.aliases || [],
      heightCm:nativeFigure.heightCm,
      ...(character.portraitSource ? {portraitSource:character.portraitSource,portraitSourceId:character.portraitSourceId} : {}),
      actorKey:row.actorKey,ref:row.ref,defaultOutfitKey:nativeFigure.outfits?.find(outfit=>outfit.enabled)?.key || 'default',
      emotions:(nativeFigure.emotions || []).map(({id,label})=>({id,label})),
      outfits:(nativeFigure.outfits || []).filter(outfit=>outfit.enabled).map(({key,label,defaultEmotion})=>({key,label,defaultEmotion}))}];
  });
  return {figures,packId,byFigure,cast,pokemonFigures:Object.freeze(pokemonFigures)};
}
const nativeIndex=catalogueIndex(nativeCatalogue);

// A pure presentation of the one responseState snapshot. No SDK call, queue,
// narrative rewrite or MVU commit belongs here.
function projectNativeStageState(state, selection={}, catalogue=nativeCatalogue) {
  if(selection.compactStorage&&state.world?.电脑?.length){
    // Keep unnamed captures for the stage naming prompt. The management
    // surface requests the full roster and its catalog separately.
    const {电脑:stored,...rest}=state.world;
    const waiting=structuredClone(stored.filter(mon=>mon.待命名));
    const onStage=new Set([...rest.队伍,...waiting].map(mon=>mon.uid));
    const bonds=rest.羁绊?.伙伴;
    if(bonds)rest.羁绊={...rest.羁绊,伙伴:Object.fromEntries(Object.entries(bonds).filter(([uid])=>onStage.has(uid)))};
    state={...state,world:{...rest,电脑:waiting},storedCount:stored.length};
  }
  const world=state.world;
  const {figures,packId,byFigure,cast,pokemonFigures}=catalogue===nativeCatalogue?nativeIndex:catalogueIndex(catalogue);
  const focus=state.storyConversation;
  const eventId=selection.eventId || (focus?.kind==='event' ? focus.id : null);
  const chapterId=selection.chapterId || (focus?.kind==='chapter' ? focus.id : null);
  const prologue=selection.prologue===true || focus?.kind==='prologue';
  let scene=null, sceneIdentity=null;
  const diagnostics=[];
  if(state.status!=='active') {
    if(eventId) {
      const event=state.storyEvents?.events?.find(row=>row.id===eventId && row.status==='available');
      if(event){scene=event;sceneIdentity={kind:'event',id:event.id,stageId:event.stageId};}
      else diagnostics.push({code:'scene-unavailable',id:eventId});
    } else if(chapterId || prologue) {
      const current=state.campaign?.context;
      const candidate=current?.scene;
      if(candidate && ((chapterId && current.phase==='chapter' && candidate.id===chapterId) || (prologue && current.phase==='prologue')) &&
        (candidate.location===world?.地图?.节点 || prologue && ['pallet','route1'].includes(world?.地图?.节点))) {
        scene=candidate;sceneIdentity={kind:current.phase,id:candidate.id};
      } else {
        const revisit=chapterId&&current?.revisits?.find(row=>row.id===chapterId);
        if(revisit){
          scene={stageLines:revisit.lines};
          sceneIdentity={kind:'chapter',id:revisit.id};
        }else diagnostics.push({code:'scene-unavailable',id:chapterId || focus?.id || 'prologue'});
      }
    } else {
      // Only a labelled current spoken line is a neutral fallback. Narration,
      // battle summaries and merely available events do not appoint a speaker.
      const text=String(state.theater?.dialogue || ''), colon=text.search(/[：:]/);
      if(colon>0) {
        const speaker=text.slice(0,colon).trim();
        const identity=characters.filter(row=>row.name===speaker || row.aliases?.includes(speaker));
        if(identity.length===1) {
          scene={stageLines:[{speaker,portraitId:identity[0].id,text:text.slice(colon+1).trim()}]};
          sceneIdentity={kind:'theater',id:state.theater.id};
        }
      }
    }
  }
  const dialogue={...compileNativeDialogue(scene,{characters,figures,packId}),scene:sceneIdentity};
  dialogue.diagnostics.push(...diagnostics);
  const humanActors=[...new Map(dialogue.lines.flatMap(line=>[line,...(line.reactions || [])]).map(line=>[line.actorKey,{
    instanceId:line.actorKey,ref:line.speakerRef,outfitKey:line.outfitKey || cast.find(row=>row.actorKey===line.actorKey)?.defaultOutfitKey || 'default',visible:true,role:'speaker',size:.65
  }])).values()];
  const actorDiagnostics=[];
  const pokemonActors=(monsters,view,side)=>projectPokemonCast(monsters,{view}).flatMap(mon=>{
    const row=byFigure.get(mon.figure.figureId);
    if(!row || row.ref.packId!==mon.figure.packId) {
      actorDiagnostics.push({code:'appearance-unavailable',uid:mon.uid,ref:mon.figure,outfitKey:mon.outfitKey});return [];
    }
    const outfits=(row.figure || row).outfits || [];
    let outfitKey=mon.outfitKey;
    if(!outfits.some(outfit=>outfit.enabled && outfit.key===outfitKey)) {
      actorDiagnostics.push({code:'appearance-unavailable',uid:mon.uid,ref:mon.figure,outfitKey});
      const front=mon.shiny?'shiny':'default';
      if(view!=='back'||!outfits.some(outfit=>outfit.enabled && outfit.key===front))return [];
      outfitKey=front;
    }
    const source=monsters.find(row=>row.uid===mon.uid),hp=source?.hp??source?.当前HP;
    return [{instanceId:mon.uid,uid:mon.uid,id:mon.id,appearanceId:mon.appearanceId,name:mon.name,shiny:mon.shiny,
      ref:mon.figure,outfitKey,visible:typeof hp!=='number'||hp>0,role:'pokemon',...(side ? {side} : {})}];
  });
  const party=world?.剧情?.初始御三家已选===true ? require('./trail-trial.cjs').battleParty(world) : [];
  const lead=party.find(mon=>mon.当前HP>0) || party[0];
  const actualMonsters=new Map([...party,...(world?.遭遇?.队伍 || [])].map(mon=>[mon.uid,mon]));
  const staged=(state.theater?.pokemon || []).flatMap(mon=>mon.uid && actualMonsters.has(mon.uid) ? [actualMonsters.get(mon.uid)] : []);
  const actors=[...humanActors,...pokemonActors(staged.length?staged:lead?[lead]:[],'front')];
  actors.forEach((actor,index)=>{actor.x=(index+1)/(actors.length+1);});
  const battleActors=[];
  if(state.battle && (state.status==='active' || state.battle.ended)) {
    for(const [sideIndex,side] of (state.battle.sides || []).entries()) {
      const team=side.team||[];
      const activeUIDs=Array.isArray(side.activeUIDs)?side.activeUIDs:team.filter(mon=>mon.active===true).map(mon=>mon.uid);
      const byUid=new Map(team.map(mon=>[mon.uid,mon]));
      const active=activeUIDs.map(uid=>uid?byUid.get(uid):null).filter(Boolean);
      const player=sideIndex===0;
      const members=pokemonActors(active,player?'back':'front',player?'player':'opponent');
      members.forEach(actor=>{
        const slot=activeUIDs.indexOf(actor.uid),mon=byUid.get(actor.uid);
        actor.x=player ? .24+slot*.12 : .76-slot*.12;
        actor.visible=!mon.fainted && mon.hp>0 && !(sideIndex===1 && state.battle.caught?.snapshot?.uid===mon.uid);
      });
      battleActors.push(...members);
    }
  }
  const shopItemIds=new Set((state.shop?.items || []).map(item=>typeof item==='string'?item:item.id));
  const neededItems=new Set([...Object.entries(world?.背包?.物品 || {}).filter(([,count])=>Number(count)>0).map(([id])=>id),...shopItemIds,
    ...[...(world?.队伍 || []),...(world?.电脑 || [])].map(mon=>mon.携带道具).filter(Boolean)]);
  const heldItems={};
  for(const id of neededItems) {
    let item=itemsById.get(id);
    if(!item && itemAudit.has(id)) {
      const row=itemAudit.get(id);
      item={id,name:itemNames.get(id)||id,price:row.sourcePrice||0,description:row.note||'第三世代道具。'};
    }
    if(item)heldItems[id]={...item,holdable:HOLDABLE_SET.has(id),mail:id.endsWith('mail')&&HOLDABLE_SET.has(id)};
  }
  const partySpecies=new Set((world?.队伍 || []).map(mon=>mon.图鉴编号));
  const tmhm=Object.fromEntries(machines.filter(machine=>Number(world?.背包?.物品?.[machine.id])>0).map(machine=>{
    const move=catalog.moves[machine.move],name=`${machine.kind==='hm'?'秘传学习机':'招式学习机'}${String(machine.number).padStart(2,'0')} · ${move?.name||machine.moveName}`;
    const value={...machine,name,moveName:move?.name||machine.moveName,description:move?.description||'',category:'machine',
      learners:machine.learners.filter(id=>partySpecies.has(id))};
    heldItems[machine.id]=value;return [machine.id,value];
  }));
  const moves={},seenMoves=new Set();
  const addMove=value=>{
    const label=typeof value==='string'?value:value?.id || value?.move || value?.name;
    if(seenMoves.has(label))return;
    seenMoves.add(label);
    const id=toID(label),move=catalog.moves[id];
    if(move&&!Object.hasOwn(moves,id))moves[id]={id,name:move.name,type:move.type,typeName:locale.types?.[move.type]||move.type,
      description:move.description,power:move.power,accuracy:move.accuracy,pp:move.pp,category:move.category};
  };
  const species={},natures={},abilities={};
  const speciesIds=new Set(),natureNames=new Set(),abilityNames=new Set();
  for(const group of [world?.队伍 || [],world?.电脑 || []])for(const mon of group){
    speciesIds.add(mon.图鉴编号);
    natureNames.add(mon.性格);
    if(mon.训练性格)natureNames.add(mon.训练性格);
    abilityNames.add(mon.特性);
    for(const move of mon.招式 || [])addMove(move);
    for(const move of mon.待学招式 || [])addMove(move);
  }
  for(const id of speciesIds){
    const row=speciesById.get(id);
    if(row)species[row.id]={name:row.name,types:row.types,heightMeters:row.heightMeters};
  }
  for(const name of natureNames){
    const nature=Dex.natures.get(name);
    natures[nature.id]={name:catalog.natureNames[nature.id]||nature.name,plus:nature.plus||null,minus:nature.minus||null};
  }
  for(const name of abilityNames){
    const ability=Dex.abilities.get(name);
    abilities[ability.id]={name:catalog.abilityNames[ability.id]||ability.name,description:abilityDescriptions[ability.id]||ability.shortDesc||ability.desc||''};
  }
  for(const machine of Object.values(tmhm))addMove(machine.move);
  for(const move of state.battle?.request?.moves || [])addMove(move);
  for(const command of state.battle?.request?.activeCommands || [])for(const move of command.moves || [])addMove(move);
  for(const event of state.battle?.events || []) {
    if(typeof event!=='string')continue;
    const fields=event.split('|');
    if(['move','-prepare','-anim'].includes(fields[1]))addMove(fields[3]);
    if(fields[1]==='cant')addMove(fields[4]);
    for(const field of fields){const source=/^(?:\[from\]\s*)?move:\s*(.+)$/i.exec(field);if(source)addMove(source[1]);}
  }
  const storageAvailable=['town','island'].includes(locations.get(world?.地图?.节点)?.kind)&&world?.战斗?.状态!=='active';
  const cosmeticView=state.cosmetics||require('./cosmetics.cjs').view(world,{includeWorld:false});
  const cosmetics={inventory:cosmeticView.inventory,equipped:cosmeticView.equipped,parameters:cosmeticView.parameters,catalog:cosmeticView.inventory,
    rewards:cosmeticView.catalog.filter(item=>!item.owned&&!item.archived&&!item.unlockReason&&['quest','local-quest'].includes(item.unlock.kind))
      .map(({id,name,unlock})=>({id,name,unlock}))};
  return {...state,native:{version:1,packId,...(selection.separateFigures&&catalogue===nativeCatalogue?{separateFigures:true}:{cast,pokemonFigures,backgrounds:catalogue.backgrounds||[]}),items:heldItems,tmhm,moves,species,natures,abilities,types:catalog.types,cosmetics,companions:world?.羁绊?.伙伴,bondBenefits:state.companionship?.benefits,hall:world?.剧情?.殿堂记录,
    storage:{available:storageAvailable,reason:storageAvailable?'':'请在城镇或岛屿的宝可梦中心、战斗外存取。',capacity:420},actors,dialogue,battle:{actors:battleActors},
    source:{turn:state.turn,textVersion:state.textVersion},diagnostics:actorDiagnostics}};
}

module.exports={projectNativeStageState,stageFigures:{cast:nativeIndex.cast,pokemonFigures:nativeIndex.pokemonFigures,backgrounds:nativeCatalogue.backgrounds||[]}};
