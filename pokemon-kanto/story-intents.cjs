'use strict';
const scenes = require('./scenes.cjs');
const quests = require('./npc-quests.cjs');
const specials = require('./special-encounters.cjs');
const deepQuests = require('./quest-gadgets.cjs');
const storyEvents = require('./kanto-story-events.cjs');
const campaign = require('./story-campaign.cjs');
const wildEncounters=require('./wild-encounter-adapter.cjs');
const encounterTraits=require('./encounter-traits.cjs');
const storyConversation=require('./story-conversation.cjs');
const namedTrainerChallenge=require('./named-trainer-challenge.cjs');
const {mentionRole}=require('./road-trainers.cjs');
const mythicalIntents=require('./mythical-quest-intents.cjs');
const itemCatalog=require('./public/data/items.json');
const {shopFor}=require('./progression-rules.cjs');
const {isLegendary}=require('./species-rules.cjs');

const GYM_LEADERS = ['小刚', '小霞', '马志士', '莉佳', '阿桔', '娜姿', '夏伯', '坂木'];
const HYPOTHETICAL = /如果|假如|要是|万一|将来|以后|有一天|总有一天/u;
const WISH = /希望/u;
const WISH_PRESENT = /(?:希望[^。！？；;\n]{0,16}(?:现在|马上|立刻|立即|这就|今天|今日))|(?:(?:现在|马上|立刻|立即|今天|今日)[^。！？；;\n]{0,8}希望)/u;
const NEGATION = /不要|不去|不打|不战|不挑战|不迎战|不应战|不想|不选|不决定|不采用|不采纳|不接受|不答应|别(?:去|打|挑战|进入|买)|不能|禁止|取消|算了|暂不|拒绝|不如/u;
const PAST = /记得|回忆|刚才|昨天|曾经|上次|那天|当时/u;
const REPORTED_SPEECH = /听说|据说|有人说|他说|她说/u;
const NON_ACTION = new RegExp([NEGATION.source, REPORTED_SPEECH.source, '如果', '假如', '要是'].join('|'), 'u');
const TRAINER_CLASSES=[['乔伊小姐',/乔伊(?:小姐)?/u],['捕虫少年',/捕虫(?:少年|小子|男孩)?/u],['短裤小子',/短裤小子|短裤少年/u],['登山男',/登山男|登山家|攀岩者/u],['水手',/水手|船员/u],['迷你裙',/迷你裙|少女训练家/u],
  ['暴走族',/暴走族|机车族/u],['超能力者（女）',/(?:女性|女)超能力者|超能力者[（(]女[）)]/u],['超能力者（男）',/超能力者/u],['训练家',/训练家|训练者|对手/u]];

function hypothetical(input) {
  const text = String(input || '');
  return HYPOTHETICAL.test(text) || (WISH.test(text) && !WISH_PRESENT.test(text));
}

// A natural-language turn is often several clauses. Negation, past narration,
// and reported speech only apply to their own clause; one negated clause must
// not suppress a later committed action (and vice versa).
const authoredNames=[
 ...[...require('./public/data/mythical-quest-stories.json'),...require('./public/data/legendary-quest-stories.json'),...require('./public/data/celebi-return-quest.json')].flatMap(row=>[row.title,...row.stages.flatMap(stage=>stage.choices.flatMap(choice=>[choice.label,...(choice.intentPhrases||[])]))]),
 ...deepQuests.definitions.map(row=>row.title),
 ...quests.quests.map(row=>row.title),
 ...storyEvents.EVENTS.flatMap(row=>[row.title,...row.stages.flatMap(stage=>stage.choices.flatMap(choice=>[choice.label,...(choice.intentPhrases||[])]))]),
 ...require('./quest-scenes.cjs').definitions.flatMap(scene=>[scene.title,...scene.steps.flatMap(step=>(step.choices||[]).map(choice=>choice.label))])
].filter(text=>typeof text==='string'&&/[，,；;\n]|然后|接着|随后|之后|但是|可是|不过|而是/u.test(text)).sort((a,b)=>b.length-a.length);
function actionClauses(input,world) {
  const original=String(input||'');
  // finishStoryAction splits on commas before consulting the shared parser.
  // Keep an exact chapter choice intact through that first pass as well.
  if (campaignChoiceIntent(original,world)) return [original];
  let source=original.replace(/(出来吧|上场吧|就决定是你了|回来吧|回球吧)[，,！!]\s*(?=[\p{Script=Han}a-z0-9])/giu,'$1 ')
    .replace(/((?:我(?:向|对|跟|和))[^，,。！？]{1,24}(?:说明|解释|说清楚))[，,]\s*(?=重新(?:选择|绑定|观察|开始))/gu,'$1 ');
  const protectedWords=[...authoredNames,...(world?.委托?.随机委托||[]).map(quest=>quest.title).filter(name=>typeof name==='string'&&/[，,；;]/u.test(name)),...(world?.队伍||[]).map(mon=>mon.昵称).filter(name=>typeof name==='string'&&/[，,；;]/u.test(name))],tokens=[];
  for(const name of protectedWords)if(source.includes(name)){
    const token='\uE000'+tokens.length+'\uE001';tokens.push([token,name]);source=source.split(name).join(token);
  }
  const clauses=source.split(/(?:[，,；;\n]+|然后|接着|随后|之后|但是|可是|不过|而是|而(?=[要去前到往进]))/u)
    .map(text=>{for(const [token,name]of tokens)text=text.split(token).join(name);return text.trim();}).filter(Boolean).slice(0,12);
  const merged=[];
  for(const clause of clauses){
    const descriptor=clause.normalize('NFKC');
    if(/遇到|遇见|遭遇|碰到|碰见|发现野生|寻找|搜寻/u.test(merged.at(-1)||'')&&
      /^(?:要|是)?(?:(?:闪光|异色|非闪光|普通|(?:6|六)\s*v|个体值(?:全满|拉满))[\s、和且]*)+[。！!]*$/iu.test(descriptor)){
      merged[merged.length-1]+='，'+clause;
    }else merged.push(clause);
  }
  return merged.filter((part,i)=>!(/^(?:我(?:和伙伴|带着伙伴)?\s*)?(?:继续)?(?:探索|查看|观察|走进|进入|钻进)(?:附近的?|这片)?(?:草丛|长草|草地|洞穴|洞窟|野外)$/u.test(part)&&/^(?:我)?(?:遇到|遇见|遭遇|碰到|碰见|发现野生)/u.test(merged[i+1]||'')));
}

function nonAction(input) {
  const text = String(input || '').trim();
  if (!text) return true;
  // A refusal prefix governs the whole following option, not just its first
  // comma-separated phrase (for example, “我决定不搬椅子，而是…”).
  if (/^(?:我(?:们)?|咱们)?(?:还是|就|先|现在|这次|决定|选择|打算|准备|暂时|最终)*\s*(?:不|别|没)/u.test(text)) return true;
  // A contrast explicitly ends a hypothetical or wish: the following clause
  // can be a committed present action. Do not split ordinary conditionals.
  const contrasts = text.split(/但是|可是|不过|而是/u).map(part => part.trim()).filter(Boolean);
  if (contrasts.length > 1 && !/["“”‘’「」『』《》]/u.test(text)) return contrasts.every(nonAction);
  if (hypothetical(text)) return true;
  const quoted = /["“”‘’「」『』《》]/u.test(text);
  if (quoted) {
    if (NON_ACTION.test(text) || PAST.test(text)) return true;
    const unquoted = text.replace(/["“”‘’「」『』《》][^"“”‘’「」『』《》]*["“”‘’「」『』《》]/gu, '');
    return !/(?:我|我们|咱们)[^。！？；;\n]{0,40}(?:前往|去往|赶往|走到|移动到|返回|回到|进入|到达|抵达|来到|出发|动身|遇到|遇见|遭遇|碰到|挑战|切磋|打一场|接受挑战)/u.test(unquoted);
  }
  return actionClauses(text).every(clause => NON_ACTION.test(clause) || PAST.test(clause) || reportedMovementOnly(clause));
}

function reportedMovementOnly(text) {
  const reportPattern=/(?:说|说道|表示|建议|提醒|告诉(?:我|你)?)[^。！？；;]*(?:前往|去往|赶往|走到|移动到|返回|回到|进入|到达|抵达|来到|到了|去|到)[^。！？；;]*/u;
  const source=String(text||'');
  const hasReportedVerb=reportPattern.test(source);
  if(!hasReportedVerb)return false;
  const unquoted=source.replace(/["“”‘’「」『』《》][^"“”‘’「」『』《》]*["“”‘’「」『』《》]/gu,'');
  const reported=unquoted.replace(/(?:说|说道|表示|建议|提醒|告诉(?:我|你)?)[^。！？；;]*(?:前往|去往|赶往|走到|移动到|返回|回到|进入|到达|抵达|来到|到了|去|到)[^。！？；;]*/gu,'');
  const playerCommit=/(?:我|我们|咱们)[^。！？；;\n]{0,50}(?:前往|去往|赶往|去|走到|移动到|返回|回到|进入|到达|抵达|来到|出发|动身|听从|照做)/u;
  return !playerCommit.test(reported);
}

function normalizeName(value) {
  return String(value || '').trim().toLocaleLowerCase();
}
function trainerNameMention(text){return namedTrainerChallenge.mention(text)||mentionRole(text)||TRAINER_CLASSES.find(([,pattern])=>pattern.test(String(text||'')))?.[0]||null;}
function partnerTargets(text,world,partnerUid){
  const party=world.队伍||[];
  if(/全队|所有(?:的)?(?:宝可梦|伙伴|精灵)|大家/u.test(text))return {mons:party};
  const {mentionedPartners,appearancePreference}=require('./partner-mentions.cjs');
  const mentioned=mentionedPartners(party,text,{includeUid:true});
  let candidates=mentioned;
  if(!candidates.length&&partnerUid&&/^(?:它|这位伙伴|这只宝可梦)$/u.test(text)){
    candidates=party.filter(mon=>mon.uid===partnerUid);
  }
  const ordinal=/第([一二三四五六1-6])只/u.exec(text);
  if(ordinal){const slot=Number(ordinal[1])||'一二三四五六'.indexOf(ordinal[1])+1;candidates=(mentioned.length?mentioned:party).slice(slot-1,slot);}
  if(!candidates.length&&/^(?:首发|领队|第一个伙伴)(?:宝可梦|伙伴)?$/u.test(text))candidates=party.slice(0,1);
  const appearance=appearancePreference(text);
  if(appearance!==undefined)candidates=candidates.filter(mon=>(mon.闪光===true)===appearance);
  if(!candidates.length)return {reason:'队伍里没有找到这位伙伴。请叫它的昵称。'};
  if(candidates.length>1&&!/两只|三只|都|一起|全部/u.test(text)){
    const name=candidates[0].昵称;
    return {reason:candidates.some(mon=>mon.闪光===true)&&candidates.some(mon=>mon.闪光!==true)?
      `有两只叫${name}的伙伴，说“闪光${name}”或“普通${name}”就能区分。`:
      `有几位伙伴都符合。可以说“第一只${name}”或“第二只${name}”。`};
  }
  return {mons:candidates};
}


function purchaseCount(input, item) {
  const source = String(input || '');
  const numberPattern = '(\\d+|[一二两三四五六七八九十]{1,3})';
  const afterVerb = new RegExp(`(?:购买|购入|买)\\s*${numberPattern}`, 'u').exec(source)?.[1];
  const itemName = [item?.name, item?.id].find(name => name && normalizeName(source).includes(normalizeName(name)));
  const itemAt = itemName ? normalizeName(source).indexOf(normalizeName(itemName)) : -1;
  const afterItem = itemAt < 0 ? null : new RegExp(`^\\s*${numberPattern}`, 'u').exec(source.slice(itemAt + itemName.length))?.[1];
  const raw = afterVerb || afterItem;
  if (!raw) return 1;
  if (/^\d+$/u.test(raw)) return Number(raw);
  const digits = {一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
  if (raw === '十') return 10;
  if (!raw.includes('十')) return digits[raw] ?? NaN;
  const parts = raw.split('十');
  if (parts.length !== 2 || (parts[0] && !digits[parts[0]]) || (parts[1] && !digits[parts[1]])) return NaN;
  return (parts[0] ? digits[parts[0]] : 1) * 10 + (parts[1] ? digits[parts[1]] : 0);
}

function speciesMention(input, catalog) {
  const species = Array.isArray(catalog?.species) ? catalog.species : [];
  const text = normalizeName(input);
  const found = [];
  for (const entry of species) {
    const id = Number(entry?.id);
    if (!Number.isInteger(id) || id < 1 || !species.some(candidate=>Number(candidate?.id)===id)) continue;
    const names = [...new Set([entry.name, entry.english].filter(Boolean).map(String))];
    let match = null;
    for (const name of names) {
      const normalized = normalizeName(name);
      if (!normalized) continue;
      const latin = /^[a-z0-9 .'-]+$/i.test(normalized);
      const escaped = normalized.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = latin ? new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i') : new RegExp(escaped, 'i');
      const result = pattern.exec(text);
      if (result) {
        const start = result.index + (latin && !/^[a-z0-9]/i.test(result[0]) ? 1 : 0);
        const length = name.length;
        if (!match || length > match.length) match = {id, name, start, length};
      }
    }
    const number = new RegExp(`#\\s*0*${id}(?!\\d)`, 'i').exec(text);
    if (number && (!match || String(number[0]).length > match.length)) match = {id, name: `#${id}`, start: number.index, length: number[0].length};
    if (match) found.push(match);
  }
  return found.sort((a, b) => b.length - a.length || a.start - b.start)[0] || null;
}

function currentNode(world, locations) {
  return (Array.isArray(locations) ? locations : []).find(node => node?.id === world?.地图?.节点) || null;
}

function encounterTarget(input, catalog) {
  // Resolve the encounter clause, so a carried partner is not mistaken for the opponent.
  const cues = [...input.matchAll(/遇到|遇见|遭遇|碰到|碰见|发现野生|野生(?:宝可梦|精灵)?/gu)];
  const cue = cues.at(-1) || /调查|寻找|搜寻|找(?:到)?|挑战|开始战斗|进入战斗|开始对战|开战|应战/u.exec(input);
  if (!cue) return null;
  return speciesMention(input.slice(cue.index + cue[0].length).split(/[，,。;；！!？?]/u)[0], catalog);
}

function isBattleActive(world) { return world?.战斗?.状态 === 'active'; }
function hasStarter(world) { return world?.剧情?.初始御三家已选 === true; }
function result(action, payload, playerText, extra = {}) {
  return {action, payload, playerText, ...extra};
}
function refusal(playerText, reason, extra = {}) {
  return {action: null, payload: {}, playerText, reason, ...extra};
}

function asksDirections(text){
  return /(?:怎么|怎样|如何|该怎么|要怎么)(?:才能|才|能|可以|能夠|能够)?(?:去|前往|走|到|进|回)|(?:去|前往|通往|到).{0,18}(?:怎么走|哪条路|往哪走|有多远)|(?:问路|打听.{0,18}(?:路线|道路|的路))|(?:能不能|可不可以|可以|能)(?:从.{1,9})?(?:去|到|进入).{1,20}(?:吗|么|[？?])/u.test(text);
}

function travelPlan(input,locations,node){
  if(asksDirections(input))return null;
  const verbs=[...input.matchAll(/前往|去往|赶往|走到|移动到|返回|回到|进入|到达|抵达|来到|去|到/gu)]
    .filter(match=>!(match[0]==='到'&&input[match.index-1]==='遇'));
  const verb=verbs.at(-1);if(!verb)return null;
  const after=input.slice(verb.index+verb[0].length);
  const encounterAt=after.search(/遇到|遇见|遭遇|碰到|碰见|发现野生|寻找|搜寻|找(?:到)?/u);
  const targetText=encounterAt<0?after:after.slice(0,encounterAt);
  const names=(Array.isArray(locations)?locations:[]).flatMap(location=>location?.id&&location?.name?
    [{location,name:location.name},...(location.id==='viridian'?[{location,name:'长青市'},{location,name:'常青市'}]:[]),...(location.id==='viridian-forest'?[{location,name:'长青森林'}]:[])]:[]);
  const destination=names.filter(entry=>targetText.includes(entry.name))
    .sort((a,b)=>b.name.length-a.name.length)[0]?.location;
  if(!destination||destination.id===node?.id)return null;
  return {action:'travel',payload:{node:destination.id}};
}

function parseClauseIntent(input, world, {locations = [], catalog = {species: [], gyms: []},partnerUid,storyTurn,checkedMythic=false} = {}) {
  if (typeof input !== 'string' || !input.trim() || !world || typeof world !== 'object') return null;
  const playerText = input.trim();
  const {openingDuel,openingDuelIntent}=require('./scene-context.cjs');
  const openingAction=openingDuelIntent(world,playerText);
  if(openingAction)return result(openingAction,{},playerText);
  const forestAction=require('./forest-journey.cjs').interpret(world,playerText);
  if(forestAction)return forestAction;
  if(!checkedMythic){const mythic=mythicalIntents.interpret(playerText,world);if(mythic.matched){if(mythic.intent)return mythic.intent;const conversation=storyConversation.detect(world,playerText);return conversation?result('story-converse',conversation,playerText):null;}}
  // A player's addressed line may contain movement, refusal, or a question in
  // quotation marks. Bind the conversation without executing the quoted text.
  if (/["“”‘’「」『』《》]/u.test(playerText)) {
    const conversation = storyConversation.detect(world,playerText);
    if (conversation) return result('story-converse',conversation,playerText);
  }
  if (nonAction(playerText)||reportedMovementOnly(playerText)) return null;
  if(world.地图?.节点==='route3'){
    const trial=require('./trial-dialogue.cjs').interpret(world,playerText);
    if(trial)return trial;
  }

  const status = world?.战斗?.状态;
  const startBattle = /(?:开始战斗|进入战斗|进入本轮战斗|开始对战|开战|应战|开始(?:这场)?战斗)/u.test(playerText);
  if (status === 'pending' && startBattle) return result('start-battle', {}, playerText);
  const offer=world?.剧情?.遭遇邀约;
  if(status==='finished'&&offer?.状态==='pending'&&offer.地点===world.地图?.节点&&
    (/^(?:我(?:就|先)?\s*)?(?:应战|接受(?:这场)?(?:对战|挑战|邀战|邀请)|同意(?:对战|切磋)|答应(?:这场)?(?:对战|挑战))\s*[。！!]*$/u.test(playerText)||
      (offer.角色&&playerText.includes(offer.角色)&&/(?:接受|应战|答应|同意)/u.test(playerText)&&/(?:对战|邀战|邀请|挑战|切磋)/u.test(playerText)))){
    return result('accept-story-offer',{offerId:offer.id},playerText);
  }
  if(status==='pending'&&world.遭遇?.类型==='wild'&&!(world.战斗?.操作序号>0)){
    const wildName=world.遭遇.队伍?.[0]?.昵称;
    const wildScope=wildName&&playerText.includes(wildName)||/(?:这只|那只|野生|草丛里)/u.test(playerText);
    if(/^(?:我(?:们|和伙伴)?(?:先|慢慢|悄悄)?)?(?:放轻脚步.{0,12})?(?:离开|退开|绕过)(?:草丛|这里|这只|它|野生)/u.test(playerText))return result('avoid-encounter',{},playerText);
    const conversation=storyConversation.detect(world,playerText);
    if(conversation)return result('story-converse',conversation,playerText);
    if(wildScope&&/(?:蹲下|观察|安抚|轻声|招手|慢慢靠近|等它|陪它|朝它伸手)/u.test(playerText)&&!/(?:捕捉|收服|扔球|投球|攻击|挑战)/u.test(playerText)){
      const mode=/安抚|轻声|陪它/u.test(playerText)?'reassure':/靠近|伸手/u.test(playerText)?'approach':'observe';
      return result('wild-interact',{mode},playerText);
    }
  }
  // An active battle cannot be restarted, moved away from, or overwritten.
  if (isBattleActive(world)) return null;
  if (openingDuel(world)==='offered'){
    const departure=travelPlan(playerText,locations,currentNode(world,locations));
    if(departure)return result('travel',departure.payload,playerText);
  }
  // Do not overwrite an unresolved pending encounter with a different scene action.
  const replacePending=status==='pending'&&world.遭遇?.类型==='wild'&&(world.战斗?.操作序号||0)===0;
  if (status === 'pending'&&!replacePending) return null;

  // Bill's single-player link return can be requested in plain language as
  // well as through the stage menu. Bind it to one explicitly named party
  // member; never infer a partner when the party contains duplicates.
  if(status==='finished'&&/(?:正辉|连线|交换|回送)/u.test(playerText)&&/(?:连线|交换|回送)/u.test(playerText)){
    const service=require('./trade-evolution.cjs').view(world);
    if(service.available){
      const selected=partnerTargets(playerText,world,partnerUid);
      if(selected.mons?.length===1){
        const candidate=service.candidates.find(row=>row.uid===selected.mons[0].uid);
        if(candidate?.branches.length)return candidate.action.enabled
          ?result('classic-link-return',candidate.action.payload,playerText)
          :refusal(playerText,candidate.action.reason);
      }
      if(selected.reason)return refusal(playerText,selected.reason);
    }
  }

  const node = currentNode(world, locations);
  const badges = Array.isArray(world?.训练家?.徽章) ? world.训练家.徽章 : [];
  const catalogGyms = Array.isArray(catalog?.gyms) ? catalog.gyms : [];
  const requested=encounterTarget(playerText,catalog);
  const hasExplicitEncounter=/(?:遇到|遇见|遭遇|碰到|碰见|发现野生|寻找|搜寻|找(?:到)?)/u.test(playerText);
  const travelToEncounter=travelPlan(playerText,locations,node);
  const encounterNode=travelToEncounter?currentNode({...world,地图:{...world?.地图,节点:travelToEncounter.payload.node}},locations):node;
  const nationalSpeciesHasLocalPool=requested?.id<=151||requested&&wildEncounters.habitat(world,encounterNode?.id)?.species.includes(requested.id);
  if((status==='finished'||replacePending)&&hasStarter(world)&&node&&requested?.id>151&&!isLegendary(requested.id)&&hasExplicitEncounter&&!nationalSpeciesHasLocalPool){
    return refusal(playerText,`${requested.name}不在${encounterNode?.name||node.name}的本地野生遭遇池中。`,{requestedSpecies:requested.id});
  }
  if((status==='finished'||replacePending)&&hasStarter(world)&&node&&['route','cave','coast'].includes(node.kind)&&requested&&!isLegendary(requested.id)&&hasExplicitEncounter&&nationalSpeciesHasLocalPool){
    const wild={action:'wild',payload:{speciesId:requested.id,scripted:true,start:true,...(replacePending?{replacePending:true}:{}),...encounterTraits.parse(playerText)},requestedSpecies:requested.id};
    if(travelToEncounter)return result('sequence',{actions:[travelToEncounter,wild]},playerText,{requestedSpecies:requested.id});
    return result('wild',wild.payload,playerText,{requestedSpecies:requested.id});
  }
  if(status==='pending')return null;
  const duel = require('./quest-duels.cjs').options(world).find(option =>
    playerText.includes(option.label) || /(?:挑战|开始|应战|对战|交手|较量)/u.test(playerText) &&
    quests.quests.some(quest => quest.id === option.payload.questId &&
      (playerText.includes(quest.title) || playerText.includes(quest.npcName))));
  if (duel) return duel.enabled ? result(duel.id, duel.payload, playerText) : refusal(playerText, duel.reason);
  if(/(?:挑战|迎战|应战|交手|对战|较量|回应.*挑战)/u.test(playerText)){
    const special=specials.definitions().find(item=>item.location===node?.id&&(playerText.includes(item.title)||playerText.includes(item.trainer)));
    if(special){try{const selected=scenes.applyTheaterChoice(world,'special-battle',{encounterId:special.id});return result('special-battle',selected.payload,playerText);}catch(error){return refusal(playerText,error.message);}}
  }
  // Specific social actions precede generic center and travel wording.
  if(hasStarter(world)&&status==='finished'){
    const summoned=/^(?:我)?(?:让|叫|放出)([^。！？!?]{1,60}?)(?:从球里出来|出来|出球|登场|跟着我|跟在身边)[。！!]*$/u.exec(playerText)||
      /^(?:(?:我)?放出|出来吧|上场吧|就决定是你了)[，,！!：:\s]*([^。！？!?]{1,60})[。！!]*$/u.exec(playerText);
    const recalled=/^(?:我(?:把|让)?|把|让)([^。！？!?]{1,60}?)(?:收回(?:精灵球里|球里)?|回球|回到(?:精灵球|球)里)[。！!]*$/u.exec(playerText)||
      /^(?:回来吧|回球吧)[，,！!：:\s]*([^。！？!?]{1,60})[。！!]*$/u.exec(playerText);
    const lead=/^(?:我)?(?:让|把)([^。！？!?]{1,60}?)(?:设为首发|作为首发|做首发|打头阵|走在最前面)[。！!]*$/u.exec(playerText);
    if(summoned||recalled||lead){
      const target=partnerTargets((lead||recalled||summoned)[1].trim(),world,partnerUid);
      if(target.reason)return refusal(playerText,target.reason);
      if(lead&&target.mons.length!==1)return refusal(playerText,'请指定一位首发伙伴。');
      return result(lead?'party-lead':recalled?'partner-recall':'partner-entrance',target.mons.length===1?{uid:target.mons[0].uid}:{uids:target.mons.map(mon=>mon.uid)},playerText);
    }
    if(/(?:重新(?:选择|绑定|观察|开始)|换(?:一只|成|为)|继续观察：与)/u.test(playerText)&&!/[?？]/u.test(playerText)){
      const choices=quests.options(world,{storyTurn}).filter(option=>option.id==='deep-quest-rebind');
      const scoped=choices.filter(option=>{const quest=deepQuests.definitions.find(row=>row.id===option.payload.deepQuestId);return quest&&(playerText.includes(quest.title)||playerText.includes(quest.npcName)||playerText.includes(option.label));});
      if(scoped.length){
        const target=partnerTargets(playerText,{...world,队伍:[...(world.队伍||[]),...(world.电脑||[])]});
        const selected=!target.reason&&target.mons?.length===1?scoped.find(option=>option.payload.partnerUid===target.mons[0].uid):null;
        return selected?.enabled?result(selected.id,selected.payload,playerText):refusal(playerText,selected?.reason||target.reason||'请明确选择本次继续观察的凯西。');
      }
    }
    const commitment=!/[?？]|(?:能否|是否|要不要|可以吗|怎么办)/u.test(playerText);
    const questCommand=/(?:接取|接下|接受|承接|报告|汇报|提交进展|推进|交付|交还|领取报酬|领报酬)/u;
    const questChoices=commitment&&questCommand.test(playerText)?quests.options(world,{storyTurn}).filter(row=>{
      const def=deepQuests.definitions.find(quest=>quest.id===row.payload?.deepQuestId);
      if(!def||!playerText.includes(def.title))return false;
      return row.id==='deep-quest-accept'?/(?:接取|接下|接受|承接)/u.test(playerText):
        row.id==='deep-quest-advance'?/(?:报告|汇报|提交进展|推进)/u.test(playerText):
        row.id==='deep-quest-claim'&&/(?:交付|交还|领取报酬|领报酬)/u.test(playerText);
    }):[];
    if(questChoices.length&&new Set(questChoices.map(option=>option.payload.deepQuestId)).size===1){
      const option=questChoices.find(row=>row.enabled)||questChoices[0];
      if(!option.enabled)return refusal(playerText,option.reason);
      if(option.id!=='deep-quest-accept'){
        if(questChoices.some(choice=>choice.payload.partnerUid)){
          const all=[...(world.队伍||[]),...(world.电脑||[])];
          const named=partnerTargets(playerText,{...world,队伍:all});
          const selected=!named.reason&&named.mons?.length===1?questChoices.find(choice=>choice.payload.partnerUid===named.mons[0].uid):null;
          if(selected)return result(selected.id,selected.payload,playerText);
          if(questChoices.length>1||/凯西|闪光|普通|第一|第二|第三/u.test(playerText))return refusal(playerText,'请明确说明要和哪一位伙伴继续观察，普通和闪光可以分别指定。'+(named.reason||''));
        }
        return result(option.id,option.payload,playerText);
      }
      const definition=deepQuests.definitions.find(row=>row.id===option.payload.deepQuestId);
      const named=questChoices.filter(row=>{
        const label=definition.choices.find(choice=>choice.id===row.payload.choiceId)?.label;
        return label&&playerText.includes(label);
      });
      if(named.length===1)return named[0].enabled?result(option.id,named[0].payload,playerText):refusal(playerText,named[0].reason);
      return result('story-converse',{questId:option.payload.deepQuestId},playerText);
    }
    if(commitment){
      const explicitChoice=/(?:我选|我选择|决定|同意采用|我采用)/u.test(playerText);
      const directChoice=text=>text.trim().replace(/^(?:我(?:们)?)?(?:(?:先|就|现在)\s*)*/u,'').replace(/[。！!]+$/u,'').trim();
      const chapters=campaign.options(world).flatMap(option=>
        (option.payload?.choices||[]).map(choice=>({option,choice})));
      const events=storyEvents.view(world).events.filter(event=>event.status==='available').flatMap(event=>
        event.choices.filter(choice=>choice.enabled).map(choice=>({option:{id:'kanto-story-event',payload:{eventId:event.id}},choice})));
      const candidates=[...chapters,...events].filter(({choice})=>[choice.label,...(choice.intentPhrases||[])]
        .some(phrase=>phrase&&(explicitChoice?playerText.includes(phrase):directChoice(playerText)===directChoice(phrase))));
      if(candidates.length===1){
        const {option,choice}=candidates[0];
        return result(option.id,{...option.payload,...choice.payload,choiceId:choice.id},playerText);
      }
    }
    const questAction=/(?:交付|交还|提交|领取报酬|领报酬)/u.test(playerText)?'quest-turn-in':/(?:接取|接受|接下|承接)/u.test(playerText)?'quest-accept':null;
    const questId=commitment&&questAction?quests.matchLocalTitle(world,node?.id,playerText):null;
    if(questId){try{const selected=scenes.applyTheaterChoice(world,questAction,{questId,storyTurn});return result(questAction,selected.payload,playerText);}catch(error){return refusal(playerText,error.message);}}
    if(commitment&&world.剧情?.对话互动?.focus?.kind==='quest'){
      const reply=playerText.replace(/[。！!]+$/u,'').trim();
      const accept=/^(?:(?:我(?:们)?)?(?:(?:接下|接取|接受|承接)了?(?:这(?:个|份|项)(?:委托|任务))?|来帮忙|愿意帮忙|愿意帮你|答应帮忙)|这(?:件事|个忙|份委托|项任务)(?:就)?交给我(?:们)?吧?)$/u;
      const deliver=/^(?:我(?:们)?)?(?:交给你|交还给你|(?:已经)?(?:做好|完成)了|(?:来)?(?:交|交付|提交)(?:委托|任务)|领取报酬|收下谢礼)$/u;
      const focusedAction=accept.test(reply)?'quest-accept':deliver.test(reply)?'quest-turn-in':null;
      const focus=focusedAction&&storyConversation.view(world,storyTurn);
      if(focus&&focus.node===node?.id){
        const option=quests.options(world,{storyTurn}).find(row=>row.id===focusedAction&&row.payload?.questId===focus.id);
        if(option)return option.enabled?result(option.id,option.payload,playerText):refusal(playerText,option.reason||'这项委托当前还不能这样处理。');
      }
    }
    const discussion=storyConversation.detect(world,playerText);
    if(discussion)return result('story-converse',discussion,playerText);
    if(node?.kind==='town'&&/(?:委托|任务|帮忙的事|帮忙的事情)/u.test(playerText)&&/(?:询问|问问|打听|有没有|有什么|寻找|帮忙)/u.test(playerText))return result('quest-inquire',{},playerText);
    const namedPartner=(world.队伍||[]).filter(mon=>playerText.includes(mon.昵称||'\u0000')).sort((a,b)=>(b.昵称||'').length-(a.昵称||'').length)[0];
    const partner=namedPartner||(world.队伍||[])[0],partnerScope=!!namedPartner||/(?:伙伴|宝可梦|精灵)/u.test(playerText);
    const social=/(?:露营|扎营|搭帐篷|营火旁休息)/u.test(playerText)?['camp',{}]:
      partnerScope&&/(?:照料|梳理|检查身体|安抚|照顾)/u.test(playerText)?['care',{uid:partner?.uid,mode:'comfort'}]:
      partnerScope&&/(?:练习配合|练习手势|配合练习|默契训练)/u.test(playerText)?['train',{uid:partner?.uid,mode:'practice'}]:
      /(?:和|与).*(?:聊聊|玩耍|陪伴|倾听)/u.test(playerText)&&partner&&partnerScope?['bond',{uid:partner.uid,mode:'talk'}]:null;
    if(social){try{const selected=scenes.applyTheaterChoice(world,...social);return result(social[0],selected.payload,playerText);}catch(error){return refusal(playerText,error.message);}}
  }
  if (requested && isLegendary(requested.id)) {
    const namedLocation = locations.find(location => location?.name && playerText.includes(location.name) && location.id !== node?.id);
    if (namedLocation) return null;
    try {
      const option = scenes.applyTheaterChoice(world, 'legendary', {id: requested.id});
      return result('legendary', option.payload, playerText, {requestedSpecies: requested.id});
    } catch (error) {
      return refusal(playerText, `传说宝可梦遭遇尚不可用：${error.message}`, {requestedSpecies: requested.id});
    }
  }

  if (/(?:道馆战|挑战赛|挑战道馆)/u.test(playerText)||GYM_LEADERS.some(name=>playerText.includes(name)&&/(?:挑战|迎战|应战)/u.test(playerText))) {
    const leaderIndex = GYM_LEADERS.findIndex(name => playerText.includes(name));
    const gym = Number.isInteger(node?.gym) ? node.gym : -1;
    if (leaderIndex < 0 || node?.kind !== 'town' || gym !== leaderIndex) return null;
    const expected = catalogGyms[gym]?.name || GYM_LEADERS[gym];
    if (expected && expected !== GYM_LEADERS[gym] && !playerText.includes(expected)) return null;
    if (badges.length !== gym || badges.includes(world?.训练家?.徽章?.[gym])) {
      return refusal(playerText, '道馆挑战顺序或徽章状态不满足。');
    }
    return result('challenge-gym', {gym}, playerText);
  }

  const trainerInvite=/(?:来一场(?:对战|战斗|切磋)?|切磋|打一场(?:对战)?|进行一场(?:友谊)?对战|友谊对战|接受(?:.{0,8})?挑战|接受训练家挑战|应战|挑战|对战)/u.test(playerText);
  const trainerName=trainerNameMention(playerText);
  if(hasStarter(world)&&status==='finished'&&node?.kind&&trainerInvite&&(trainerName||(node.kind!=='town'&&/来一场(?:对战|战斗|切磋)?/u.test(playerText))))return result('trainer-battle',{trainerName:trainerName||'训练家'},playerText);

  if (/(?:宝可梦中心|精灵中心|乔伊小姐|医院|看医生|就医|治疗队伍|恢复健康|恢复队伍)/u.test(playerText)&&
      /(?:去|前往|进入|到|请|帮我|给我|使用|治疗|恢复|就医|看医生)/u.test(playerText)&&
      !/[?？]|是否|可以吗|哪里有/u.test(playerText)&&hasStarter(world)) {
    const plannedTravel=travelPlan(playerText,locations,node);
    const destination=plannedTravel&&locations.find(row=>row.id===plannedTravel.payload.node);
    if(status!=='finished')return refusal(playerText,'先处理眼前的遭遇，之后可以去宝可梦中心。');
    if(destination){
      if(destination.kind!=='town')return refusal(playerText,'宝可梦中心在城镇，请选择有中心的目的地。');
      return result('sequence',{actions:[plannedTravel,{action:'heal',payload:{}}]},playerText);
    }
    if(node?.kind==='town')return result('heal',{},playerText);
    const neighbors=locations.filter(row=>node?.links?.includes(row.id)&&row.kind==='town'&&badges.length>=(row.requiresBadges||0));
    const closest=neighbors.find(row=>row.id!=='pallet')||neighbors[0];
    return closest?result('sequence',{actions:[{action:'travel',payload:{node:closest.id}},{action:'heal',payload:{}}]},playerText):
      refusal(playerText,'附近没有可达的宝可梦中心。请说出要前往的城镇，或先给伙伴使用背包里的伤药。');
  }

  if(/(?:买|购买|购入)/u.test(playerText)){
    const itemText=normalizeName(playerText),item=itemCatalog.filter(entry=>itemText.includes(normalizeName(entry.name))||itemText.includes(normalizeName(entry.id)))
      .sort((a,b)=>b.name.length-a.name.length)[0];
    if(item){
      const shop=shopFor(world),count=purchaseCount(playerText,item);
      if(!shop.available)return refusal(playerText,'这里没有城镇商店。');
      if(!shop.items.includes(item.id))return refusal(playerText,`这家商店没有出售${item.name}。`);
      if(!Number.isSafeInteger(count)||count<1||count>99)return refusal(playerText,'购买数量需为 1 到 99。');
      return result('buy',{item:item.id,count},playerText);
    }
  }

  if (/(?:商店|友好商店|百货|补给站)/u.test(playerText) && /(?:去|前往|进入|到|逛|打开)/u.test(playerText)) {
    if (node?.kind !== 'town') return null;
    return result('visit-shop', {}, playerText);
  }

  if(hasStarter(world)&&status==='finished'&&!/[?？]|能否|是否/u.test(playerText)){
    const fieldScenes=require('./quest-scenes.cjs'),fieldViews=fieldScenes.view(world);
    const theater=scenes.buildTheater(world,{fieldScenes:fieldViews,optionsOnly:true}),available=[...theater.options,...fieldViews.flatMap(scene=>scene.choices)];
    const normalized=value=>String(value||'').replace(/[\s·。！!，,：:]/gu,'');
    const request=normalized(playerText);
    const direct=available.filter(option=>option.id!=='travel'&&option.payload?.choiceId!=='accept-gift'&&option.label&&request.includes(normalized(option.label)));
    const elite=available.find(option=>option.id==='challenge-elite'&&
      ['科拿','希巴','菊子','阿渡','冠军小茂'].some(name=>playerText.includes(name))&&/(?:挑战|迎战|应战|交手)/u.test(playerText));
    const tournament=/(?:石英大会|联盟大会)/u.test(playerText)&&/(?:报名|参赛|参加)/u.test(playerText)?
      available.find(option=>option.id==='campaign-register-tournament'):
      /(?:开始比赛|进入下一轮|挑战下一轮|参加下一轮)/u.test(playerText)?available.find(option=>option.id==='campaign-enter-round'):null;
    const directPhrase=request.replace(/^(?:我|我们)?(?:先|就|现在)*/u,'');
    const fieldPhrases=fieldViews.flatMap(scene=>{
      const authored=fieldScenes.definitions.find(row=>row.id===scene.id);
      return scene.choices.filter(choice=>(authored?.phrasing?.[choice.payload?.choiceId]||[]).some(phrase=>normalized(phrase).replace(/^(?:我|我们)?(?:先|就|现在)*/u,'')===directPhrase));
    });
    const eventPhrases=storyEvents.view(world).events.filter(event=>event.status==='available'||event.status==='deferred').flatMap(event=>event.choices.filter(choice=>choice.enabled&&[choice.label,...(choice.intentPhrases||[])].some(phrase=>phrase.length>=3&&request.includes(normalized(phrase)))).map(choice=>({id:'kanto-story-event',enabled:true,payload:choice.payload})));
    const selected=direct.length===1?direct[0]:fieldPhrases.length===1?fieldPhrases[0]:eventPhrases.length===1?eventPhrases[0]:elite||tournament;
    if(selected)return selected.enabled?result(selected.id,selected.payload||{},playerText):refusal(playerText,selected.reason);
  }

  const travel=travelPlan(playerText,locations,node), destination=locations.find(location=>location.id===travel?.payload.node);
  if (travel && destination) {
    if (status !== 'finished'&&!require('./free-opening.cjs').empty(world) || !node || !Array.isArray(node.links)) return null;
    if(destination.id==='viridian-forest'&&!badges.length){
      const leg=require('./forest-journey.cjs').view(world)?.options.find(row=>row.id!=='forest-journey-observe');
      if(leg)return result(leg.id,leg.payload,playerText);
    }
    if(node.links.includes(destination.id)&&badges.length<(destination.requiresBadges||0))return refusal(playerText,`前往${destination.name}需要更多徽章。`);
    return result('travel', travel.payload, playerText);
  }

  if(hasStarter(world)&&status==='finished'&&node?.kind==='town'&&/(?:跟|和|与|向|找).{0,10}(?:居民|市民|路人|镇上的人).{0,12}(?:交谈|聊天|聊聊|问|打听)/u.test(playerText))return result('talk',{},playerText);
  const conversationTarget=storyConversation.detect(world,playerText);
  if(conversationTarget)return result('story-converse',conversationTarget,playerText);
  const encounterVerb = /(?:遇到|遇见|遭遇|碰到|碰见|发现野生|野生(?:宝可梦|精灵)?|开始战斗|进入战斗|开始对战|开战|应战)/u;
  const searchingSpecies = /(?:寻找|搜寻|找(?:到)?)/u.test(playerText) && requested && !isLegendary(requested.id);
  const sceneCue = /(?:草丛|草地|森林|洞窟|山洞|道路|水道|野外|野生)/u.test(playerText) ||
    (!!node && (node.kind === 'route' || node.kind === 'cave' || node.kind === 'coast') && playerText.includes(node.name));
  if ((!encounterVerb.test(playerText) && !searchingSpecies) || (!sceneCue && !searchingSpecies)) {
    if(hasStarter(world)&&status==='finished'&&['route','cave','coast'].includes(node?.kind)&&/(?:深入探索|探索草丛|寻找野生|寻找宝可梦|(?:走进|走入|进入|钻入|钻进|踏入|去|到)[^。！？；;\n]{0,8}(?:草丛|长草)|(?:草丛|长草)[^。！？；;\n]{0,12}(?:找|探索|转转|看看|走走)|向洞穴深处|向洞窟深处|继续探索|在森林.*继续前进|沿着.*小路.*探索)/u.test(playerText))return result('explore',{},playerText);
    return null;
  }
  if (status !== 'finished' || !node || !['route', 'cave', 'coast'].includes(node.kind)) return null;
  if (!hasStarter(world)) return null;
  const namedLocation = (Array.isArray(locations) ? locations : [])
    .filter(location => location?.name && playerText.includes(location.name))
    .sort((a, b) => String(b.name).length - String(a.name).length)[0];
  if (namedLocation && namedLocation.id !== node.id) return null;

  const method=/(?:水面|海上|水中|冲浪时)/u.test(playerText)?'water':'auto';
  if ((encounterVerb.test(playerText)||searchingSpecies||sceneCue) && status === 'finished' && node && ['route','cave','coast'].includes(node.kind)) {
    return result('wild', {speciesId: requested?.id, ...(method!=='auto'?{method}:{}),start: true,...encounterTraits.parse(playerText)}, playerText,
      requested ? {requestedSpecies: requested.id} : {});
  }
  return null;
}

function inventoryIntent(input,world,partnerUid){
  const text=String(input||'').trim();
  if(/["“”‘’「」『』《》?？]/u.test(text)||/不要|不想|不能|别|没有|没用|不再|曾经|刚才|昨天|上次|已经|是否|能否|可以吗|要不要|如果|假如|听说|据说/u.test(text))return null;
  const clean=text.replace(/[。！!]+$/u,'').trim();
  let match=/^(?:我)?给(.+?)(?:使用|喂|用)(.+)$/u.exec(clean),action='inventory-use';
  if(!match){const reverse=/^(?:我)?(?:使用|用)(.+?)(?:给|帮)(.+?)(?:恢复|治疗|使用)?$/u.exec(clean);if(reverse)match=[reverse[0],reverse[2],reverse[1]];}
  if(!match){match=/^(?:我)?让(.+?)携带(.+)$/u.exec(clean);action='inventory-hold';}
  if(!match){match=/^(?:我)?取下(.+?)的携带道具$/u.exec(clean);action='inventory-take';}
  if(!match)return null;
  const target=partnerTargets(match[1].trim(),world,partnerUid);
  if(target.reason||target.mons.length!==1)return {reason:target.reason||'这项操作需要指定一位伙伴。'};
  const payload={uid:target.mons[0].uid};
  if(action!=='inventory-take'){
    const name=match[2].trim(),items=itemCatalog.filter(item=>(item.id===name||item.name===name)&&(action==='inventory-use'?(item.category==='medicine'&&item.outside||item.category==='evolution'):item.category==='held'));
    if(items.length!==1)return {reason:'请使用明确的背包物品名称。'};
    payload.itemId=items[0].id;
    if(action==='inventory-use'&&items[0].category==='evolution')action='party-evolve';
  }
  return result(action,payload,text);
}

// Pure matching: no nonAction/actionClauses calls, so protecting an intact
// option cannot recurse through the sentence parser.
function campaignChoiceIntent(playerText, world) {
  if (world?.战斗?.状态 !== 'finished') return null;
  const normalize = text => String(text || '').normalize('NFKC').replace(/[\s。！!，,；;：:]/gu, '');
  const request = normalize(playerText).replace(/^(?:我(?:们)?|咱们)?(?:先|就|现在|这次|最终)*(?:我?选择|我?决定|我?打算|我?准备|我?要|同意采用|采用|同意|选择|决定|采纳)/u, '');
  const chapters = campaign.options(world).filter(option => option.id === 'campaign-choice' && option.enabled !== false)
    .flatMap(option => (option.payload?.choices || []).map(choice => ({ option, choice })));
  const candidates = chapters.filter(({ choice }) => [choice.label, ...(choice.intentPhrases || [])]
    .some(phrase => phrase && normalize(phrase) === request));
  if (candidates.length !== 1) return null;
  const { option, choice } = candidates[0];
  return result(option.id, { ...option.payload, choiceId: choice.id }, playerText);
}

function parseStoryIntent(input, world, options = {}) {
  if (typeof input !== 'string' || !input.trim() || !world || typeof world !== 'object') return null;
  const playerText = input.trim();
  const campaignChoice = !nonAction(playerText) && campaignChoiceIntent(playerText, world);
  if (campaignChoice) return campaignChoice;
  if (hypothetical(playerText)) {
    const deferred = storyEvents.deferredChoice(world, playerText, options.storyTurn);
    if (deferred) return result('kanto-story-event', deferred, playerText);
  }
  const early=require('./early-journey.cjs').interpret(world,playerText,options);if(early)return early;
  const fieldAction=require('./quest-scenes.cjs').interpret(world,playerText,options);if(fieldAction)return fieldAction;
  const authoredAction=storyEvents.authoredIntent(world,playerText,options.storyTurn);if(authoredAction)return authoredAction;
  const mythic=mythicalIntents.interpret(playerText,world);if(mythic.matched){if(mythic.intent)return mythic.intent;const conversation=storyConversation.detect(world,playerText);return conversation?result('story-converse',conversation,playerText):null;}
  if(storyConversation.vocative(playerText)){
    const conversation=storyConversation.detect(world,playerText);
    return conversation?result('story-converse',conversation,playerText):null;
  }
  // Quotations keep their sentence-level handling: a first-person commitment
  // outside the quote may still bind it, while pure or reported quotes never do.
  if (/["“”‘’「」『』《》]/u.test(playerText)) return parseClauseIntent(playerText, world, {...options,checkedMythic:true});
  const clauses = actionClauses(playerText,world);
  if (clauses.length <= 1) return inventoryIntent(clauses[0]||playerText,world,options.partnerUid)||parseClauseIntent(playerText, world, {...options,checkedMythic:true});
  const actions = [];
  let partnerUid=options.partnerUid;
  for (const clause of clauses) {
    const candidate = inventoryIntent(clause,world,partnerUid)||parseClauseIntent(clause,world,{...options,partnerUid});
    if (!candidate) continue;
    if (!candidate.action) {
      if (candidate.reason) return {...candidate, playerText};
      continue;
    }
    const steps = candidate.action === 'sequence' ? candidate.payload.actions : [candidate];
    actions.push(...steps);
    if(candidate.payload?.uid)partnerUid=candidate.payload.uid;
  }
  if (!actions.length) return null;
  if (actions.length === 1) return {...actions[0], playerText};
  return result('sequence', {actions}, playerText);
}

module.exports = {parseStoryIntent,asksDirections,nonAction,encounterTarget,trainerNameMention,actionClauses};
