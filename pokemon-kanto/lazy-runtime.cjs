'use strict';
const companion=require('./partner-dialogue.cjs');
const {createHash, randomUUID}=require('node:crypto');
const {gzipSync, gunzipSync}=require('node:zlib');
const {readFileSync}=require('node:fs');
const path=require('node:path');
function createRuntime(name) {
const {KantoGame, catalog, Battle, speciesById} = require('./engine.cjs');
const {getBattleRules,resolveBattleRuleChoice}=require('./battle-rules.cjs');
const mvu = require('./mvu.cjs');
const wildObservation = require('./wild-observation.cjs');
const { presentation } = require('./presentation.cjs');
const { manageParty } = require('./party.cjs');
const {parseStoryIntent}=require('./story-intents.cjs');
const {planAction,applyAction,finishStoryAction,reconcileNarrativeEncounter,narrativeEncounter,recoverBattleIntent,naturalTrainerInvitation,reconcileEncounterOffer,acceptEncounterOffer} = require('./story-runtime.cjs');
const {modelOptions,validateModel}=require('./ai-models.cjs');
const npcQuests=require('./npc-quests.cjs');
const mythicalQuests=require('./mythical-quests.cjs');
const director=require('./story-director.cjs');
const stageCast=require('./stage-cast.cjs');
const {serializeContext}=require('./narrative-context.cjs');
const starterConfig=require('./starter-config.cjs');
const gadgets=require('./quest-gadgets.cjs');
const storyLocations=require('./scenes.cjs').locationsView();
const ROOT = __dirname;
function assetRevision(packs){
 const bindings=(packs||[]).map(pack=>({id:pack.id,version:pack.version,baseUrl:pack.baseUrl,integrity:pack.integrity,hash:pack.hash,contentHash:pack.contentHash})).sort((a,b)=>String(a.id).localeCompare(String(b.id)));
 return createHash('sha256').update(JSON.stringify({version:require('./package.json').version,bindings})).digest('hex').slice(0,20);
}
const { createInitialMvu, validateMvu, ensureEncounter, startFromMvu, applyBattleResult, travel, worldView,
  chooseStarter, healAtCenter, buyItem, moveBox, recalculateDerived } = mvu;



const PREFIX = `${name}/`;
const CHANNEL = 'kanto-mvu';
// Explicit shipped titles only; the SDK also restricts each plugin to its owner card.
const ASSET_CARD_NAMES = require('./card-names.json');
const isAssetCard = card => ASSET_CARD_NAMES.includes(card?.name);
const clone = value => structuredClone(value);
const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
const asError = error => ({ message: String(error?.message || '请求失败。').slice(0, 500), ...(error?.code ? { code: String(error.code).slice(0, 80) } : {}) });
const ticketKey = head => `${head?.turn}:${head?.textVersion || ''}`;

const trainerManifest = require('./public/data/trainers.json');
const {nativeAssets} = require('./ui-resources.cjs');
const fxFiles = require('./public/data/fx-assets.json');
const nativeAssetPackId = require('./native-shiny-cast.cjs').NATIVE_PACK_ID;
const ALWAYS_TRAINER_IDS = new Set(['oak', 'red', 'leaf', 'rival_early', 'erika', 'koga', 'sabrina', 'blaine', 'giovanni', 'lorelei', 'bruno', 'agatha', 'lance', 'nurse_joy']);
const MAX_TRAINER_CAST = 24;
const MAX_POKEMON_CAST = 50 - MAX_TRAINER_CAST;
const MAX_MATCHED_TRAINER_CLASSES = MAX_TRAINER_CAST - ALWAYS_TRAINER_IDS.size;
const normalizeCastText = value => String(value || '').toLocaleLowerCase().replace(/[\s\p{P}\p{S}]/gu, '');

function mediaPackFrom(packs) {
  return (Array.isArray(packs) ? packs : []).find(pack => pack?.id === 'kanto-media' && typeof pack.baseUrl === 'string') ||
    (Array.isArray(packs) ? packs : []).find(pack => pack?.format === 'dsh-kanto-media-v1' && typeof pack.baseUrl === 'string') || null;
}
async function mediaPackFor(T, gameId) {
  return mediaPackFrom(typeof T.listCardPacks === 'function' ? await T.listCardPacks({gameId}) : []);
}
function bundledAssetRoot(folder) {
  const plugin = name.split('/').map(encodeURIComponent).join('/');
  return '/api/dsh-tavern/plugin-assets/' + plugin + '/' + folder + '/';
}
const mediaRoot=bundledAssetRoot('kanto-media');
function effectAssetRoot(packs) {
  return packs?.find(pack => pack.id === 'kanto-fx-1027' && typeof pack.baseUrl === 'string')?.baseUrl || bundledAssetRoot('kanto-fx');
}
function nativeAssetRootFor(packs) {
  return packs?.find(pack => pack.id === nativeAssetPackId && typeof pack.baseUrl === 'string')?.baseUrl || '';
}
function nativeAssetUrl(file, trainerRoot) {
  const portrait = trainerRoot && nativeAssets[file];
  return portrait ? trainerRoot + portrait : '';
}
function mediaCss(css, base, nativeRoot) {
  if (!base && !nativeRoot) return css;
  return css.replace(/url\(\s*(["']?)(?:\.\/)?(assets\/[a-z0-9_./-]+)\1\s*\)/gi, (_,quote,file) =>
    `url("${(nativeAssetUrl(file,nativeRoot)||base+file).replace(/\\/g,'\\\\').replace(/"/g,'\\"')}")`);
}

/** Map manifest paths into the card's asset pack, falling back to the plugin's served assets/web/. */
function buildTrainerCastEntries(entries = stageCast.trainers, pluginName = name, pokemonIds = [], nicknames = new Map(), selectedTrainerIds = [], assetBase = '', shinyIds = new Set(), trainerRoot = '') {
  if (!Array.isArray(entries)) return [];
  const base = typeof assetBase === 'string' ? assetBase : '';
  const pluginFile = file => `/api/dsh-tavern/plugin-assets/${pluginName.split('/').map(encodeURIComponent).join('/')}/${file.split('/').map(encodeURIComponent).join('/')}`;
  const selected = new Set([...ALWAYS_TRAINER_IDS, ...(Array.isArray(selectedTrainerIds) ? selectedTrainerIds : [])]);
  const assetUrl = image => {
    if (typeof image !== 'string' || !/^assets\/trainers\/[a-z0-9_./-]+\.(?:png|webp)$/i.test(image) || image.includes('..')) return '';
    return nativeAssetUrl(image, trainerRoot) || (base ? base + image : pluginFile(`kanto-media/${image}`));
  };
  const eligible=new Set(stageCast.trainers.map(entry=>entry.id));
  const cast = entries.filter(entry => eligible.has(entry?.id)&&selected.has(entry?.id)).slice(0, MAX_TRAINER_CAST).flatMap(entry => {
    const avatarUrl = assetUrl(entry?.image);
    if (!avatarUrl || typeof entry?.name !== 'string' || !entry.name.trim()) return [];
    const sprites={neutral:avatarUrl};
    for(const [emotion,source] of Object.entries({neutral:'neutral',joy:'joy',excitement:'excitement',anger:'anger',sadness:'sadness',surprise:'surprise',fear:'fear',disgust:'disgust',nervousness:'nervous',embarrassment:'embarrassed',love:'affection'})){
      const url=assetUrl(entry.expressions?.[source]);if(url)sprites[emotion]=url;
    }
    return [{ name: entry.name.trim(), aliases: Array.isArray(entry.aliases) ? entry.aliases.filter(alias => typeof alias === 'string' && alias.trim()).map(alias => alias.trim()).slice(0, 20) : [], avatarUrl, sprites }];
  });
  const seen = new Set();
  for (const rawId of pokemonIds) {
    const id = Number(rawId), species = speciesById.get(id);
    if (!species || seen.has(id) || cast.length >= 50) continue;
    seen.add(id);
    const image=`assets/pokemon/${shinyIds.has(id)?'shiny/':''}${id}.png`;
    const avatarUrl = base ? base + image : pluginFile(`kanto-media/${image}`);
    const nicknameList = nicknames instanceof Map ? nicknames.get(id) || [] : [];
    const aliases = [...new Set([species.english, species.key, ...nicknameList].filter(value => typeof value === 'string' && value.trim() && value.trim() !== species.name).map(value => value.trim()))].slice(0, 20);
    cast.push({ name: species.name, aliases, avatarUrl, sprites: { neutral: avatarUrl } });
  }
  return cast.slice(0, 50);
}

/** The host source is global, so only offer these portraits to the exact bundled card. */
async function trainerCastEntriesForGame(T, gameId, entries = stageCast.trainers, scopedCard) {
  if (!gameId || typeof T?.getCard !== 'function') return [];
  try {
    const card = scopedCard ?? await T.getCard({ gameId });
    if (!isAssetCard(card)) return [];
    const pokemonIds = [], nicknames = new Map(), seen = new Set(), selectedTrainerIds = new Set(), shinyIds=new Set();
    const addPokemon = (rawId, nickname, shiny=false) => {
      const id = Number(rawId);
      if (!speciesById.has(id)) return;
      if(shiny)shinyIds.add(id);
      if (nickname && typeof nickname === 'string' && nickname.trim()) {
        if (!nicknames.has(id)) nicknames.set(id, []);
        if (!nicknames.get(id).includes(nickname.trim())) nicknames.get(id).push(nickname.trim());
      }
      if (!seen.has(id) && pokemonIds.length < MAX_POKEMON_CAST) { seen.add(id); pokemonIds.push(id); }
    };
    let turn = 0, world = null;
    try {
      const head = typeof T.getTurnState === 'function' ? await T.getTurnState({ gameId }) : null;
      turn = Number.isSafeInteger(head?.turn) && head.turn > 0 ? head.turn : 0;
      if (turn && typeof T.getTurn === 'function') {
        const current = await T.getTurn({ gameId, turn });
        world = current?.variables?.stat_data?.['宝可梦'] || null;
        for (const mon of [...require('./trail-trial.cjs').battleParty(world), ...(Array.isArray(world?.遭遇?.队伍) ? world.遭遇.队伍 : [])]) {
          addPokemon(mon?.图鉴编号, mon?.昵称, mon?.闪光===true);
        }
      }
    } catch {}
    const opening = turn > 0 && turn <= 2 && (!world?.地图?.节点 || world.地图.节点 === 'pallet');
    if (opening) for (const id of [1, 4, 7]) addPokemon(id);
    const addMatchingClasses = rawText => {
      if (selectedTrainerIds.size >= MAX_MATCHED_TRAINER_CLASSES) return;
      const text = normalizeCastText(rawText);
      if (!text) return;
      for (const entry of entries) {
        if (!entry?.id || ALWAYS_TRAINER_IDS.has(entry.id) || selectedTrainerIds.has(entry.id)) continue;
        const needles = [entry.name, ...(Array.isArray(entry.aliases) ? entry.aliases : [])]
          .map(normalizeCastText).filter(value => value.length >= 2);
        if (needles.some(needle => text.includes(needle))) {
          selectedTrainerIds.add(entry.id);
          if (selectedTrainerIds.size >= MAX_MATCHED_TRAINER_CLASSES) break;
        }
      }
    };
    const encounter = world?.遭遇;
    if (encounter) addMatchingClasses([encounter.训练家, encounter.类型, encounter.角色].filter(Boolean).join(' '));
    if (turn && typeof T.getHistory === 'function') {
      try {
        const from = Math.max(1, turn - 7);
        const history = await T.getHistory({ gameId, from, ...(turn ? { to: turn } : {}) });
        for (const item of [...(Array.isArray(history) ? history : [])].reverse()) {
          const text = [item?.text, item?.input, item?.rawText].filter(value => typeof value === 'string').join('\n');
          if (!text) continue;
          addMatchingClasses(text);
          const lowerText=text.toLocaleLowerCase();
          for (const species of catalog.species) {
            if (pokemonIds.length >= MAX_POKEMON_CAST) break;
            if (seen.has(species.id)) continue;
            if ([species.name, species.english, species.key].some(value => value && lowerText.includes(String(value).toLocaleLowerCase()))) addPokemon(species.id);
          }
          if (pokemonIds.length >= MAX_POKEMON_CAST && selectedTrainerIds.size >= MAX_MATCHED_TRAINER_CLASSES) break;
        }
      } catch {}
    }
    const packs = typeof T.listCardPacks === 'function' ? await T.listCardPacks({gameId}).catch(() => []) : [];
    return buildTrainerCastEntries(entries, name, pokemonIds, nicknames, [...selectedTrainerIds], mediaRoot, shinyIds, nativeAssetRootFor(packs));
  } catch {
    return [];
  }
}

function variablesFor(turnData) {
  const variables=turnData?.variables;
  // A stable JSON layout keeps authoritative state ahead of derived mirrors.
  // This changes key order only; every value and non-Pokémon root is preserved.
  return isObject(variables)&&isObject(variables.stat_data)?{stat_data:variables.stat_data,...variables}:variables??null;
}

function parseStarter(input) {
  return starterConfig.parseChoice(input)?.id??null;
}

function initialVariables(variables, turn = 1, {shareStorage=false,projectTasks=true} = {}) {
  const fresh = () => {
    const initialized = createInitialMvu();
    const world = initialized.stat_data['宝可梦'];
    // The greeting is turn 1 and has no settled callback. If initialization
    // first runs on the player's turn (usually turn 2), carry the opening
    // rival encounter forward instead of accidentally spawning a wild battle.
    if (turn > 1) { world.战斗.轮次 = turn; world.地图.轮次 = turn; }
    return initialized;
  };
  if (!isObject(variables)) return fresh();
  if (isObject(variables.stat_data?.['宝可梦'])) {
    const existing=mvu.ensureMvuDefaults(variables,{storyTurn:turn,projectTasks,shareStorage});
    alignOpeningEncounter(existing, turn);
    return existing;
  }
  const initialized = fresh();
  const result = clone(variables);
  if (!isObject(result.stat_data)) result.stat_data = initialized.stat_data;
  else result.stat_data['宝可梦'] = initialized.stat_data['宝可梦'];
  return result;
}

function alignOpeningEncounter(variables, turn) {
  const world = variables?.stat_data?.['宝可梦'];
  if (turn > 1 && world?.地图?.节点 === 'pallet' && world.战斗?.状态 === 'pending' &&
      world.战斗.轮次 === 1 && world.地图.轮次 === 1 && world.遭遇?.类型 === 'trainer' &&
      world.遭遇.训练家 === '小茂') {
    world.战斗.轮次 = turn;
    world.地图.轮次 = turn;
  }
  return variables;
}

function validVariables(variables,options) {
  const normalized = mvu.ensureMvuDefaults(variables,options);
  const result = validateMvu(normalized);
  if (result === false) throw Object.assign(new Error('当前MVU数据无效，未启动战斗。'), { code: 'INVALID_MVU' });
  return normalized;
}

function battleFingerprint(variables,bagKeys=null) {
  const world = variables?.stat_data?.['宝可梦'];
  if (!world) return null;
  const monState = mon => ({ uid: mon.uid, id: mon.图鉴编号, level: mon.等级, exp: mon.经验,
    hp: mon.当前HP, status: mon.状态, stats: mon.能力值,
    heldItem:mon.携带道具||'',ability:mon.特性,...(mon.自创特性?{customAbility:mon.自创特性.id}:{}),nature:mon.性格,shiny:mon.闪光===true,ivs:mon.个体值,evs:mon.努力值,
    moves: (mon.招式 || []).map(move => [move.id, move.PP, move.PP上限]) });
  const state = {
    battle: world.战斗,
    party: (world.队伍 || []).map(monState),
    ...(require('./trail-trial.cjs').isRentalBattle(world)?{rentalTrial:{...world.遭遇.trailTrial,phase:world.剧情.场地服务.trailTrial.phase,team:require('./trail-trial.cjs').rentalParty(world).map(monState)}}:{}),
    encounter: { type: world.遭遇?.类型, trainer: world.遭遇?.训练家, onlineContactId:world.遭遇?.onlineContactId,
      team: (world.遭遇?.队伍 || []).map(monState) },
    bag:bagKeys?Object.fromEntries(bagKeys.map(key=>[key,world.背包?.物品?.[key]])):world.背包?.物品,
  };
  const canonical = value => Array.isArray(value) ? value.map(canonical) : value && typeof value === 'object' ?
    Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])])) : value;
  return createHash('sha256').update(JSON.stringify(canonical(state))).digest('hex');
}

function serializeSession(session, head, variables, {checkpoint=false}={}) {
  const { id, battle, mode, gym, bag, cursor, attempts, caught, escaped } = session.record;
  const simulator = battle.toJSON();
  let data = {
    schema: 1,
    turn: head.turn,
    textVersion: head.textVersion,
    seq: session.seq,
    battleId: id,
    mode,
    gym,
    battleRules:getBattleRules(session.record.battleRules).id,
    playerItemUses:session.record.playerItemUses||0,
    difficulty:session.record.difficulty||'normal',
    aiDecisions:session.record.aiDecisions??session.record.difficulty==='ai',
    aiDialogueEnabled:session.record.aiDialogueEnabled??(session.record.mode!=='wild'&&session.record.difficulty==='ai'),
    lastAIDialogueSeq:session.record.lastAIDialogueSeq??null,lastAIMetrics:session.record.lastAIMetrics||null,
    bondBattleEffects:session.record.bondBattleEffects===true,
    initialWorld:session.record.initialWorld||null,
    doubleBattle:session.record.doubleBattle===true,
    ...(session.record.arenaEvent?{arenaEvent:session.record.arenaEvent}:{}),
    ...(session.record.openingMove ? {openingMove:session.record.openingMove} : {}),
    opponentBag:clone(session.record.opponentBag||{}),itemPolicy:clone(session.record.itemPolicy||{}),trainerItemUses:session.record.trainerItemUses||0,authoredEncounter:clone(session.record.authoredEncounter||null),
    lastActionEvents:clone((session.record.lastActionEvents||[]).slice(-80)),
    lastOpponentDecision:session.record.lastOpponentDecision||null,
    nextOpponentPlan:session.record.nextOpponentPlan||null,
    aiFallbackCount:session.record.aiFallbackCount||0,
    bag: clone(bag),
    cursor,
    attempts,
    caught: caught ? clone(caught) : null,
    escaped: !!escaped,
    caughtUid: session.record.caughtUid ?? null,
    caughtSpecies:clone(session.record.caughtSpecies||[]),
    experienceAwardedFoes:clone(session.record.experienceAwardedFoes||[]),growthRewards:clone(session.record.growthRewards||{}),pendingBattleLearning:clone(session.record.pendingBattleLearning||[]),
    participationByFoe: clone(session.record.participationByFoe||{}),livingByFoeAtDefeat:clone(session.record.livingByFoeAtDefeat||{}),
    heldItemsByFoeAtDefeat:clone(session.record.heldItemsByFoeAtDefeat||{}),moneyMultiplier:session.record.moneyMultiplier===2?2:1,
    rewarded: !!session.record.rewarded,
    ...(session.record.rentalTrial?{rentalTrial:clone(session.record.rentalTrial)}:{}),
    encounterRound: session.record.encounterRound ?? null,
    mvuFingerprint: battleFingerprint(variables),
    simulator,
  };
  if(checkpoint||Buffer.byteLength(JSON.stringify(data),'utf8')<=63*1024)return data;
  data=require('./battle-checkpoint.cjs').trimLogs(data);
  if(Buffer.byteLength(JSON.stringify(data),'utf8')>63*1024)throw Object.assign(new Error('战斗存档超过每轮数据容量，请结束本场对战后继续。'), {code:'STATE_LIMIT'});
  return data;
}

function restoreSession(saved) {
  if (!saved || saved.schema !== 1 || !saved.simulator || typeof saved.battleId !== 'string') return null;
  const game = new KantoGame();
  const battle = Battle.fromJSON(saved.simulator,require('./workshop.cjs').battleDex);
  const record = { id: saved.battleId, battle, mode: saved.mode, gym: saved.gym,
    arenaEvent:saved.arenaEvent,openingMove:saved.openingMove,
    battleRules:getBattleRules(saved.battleRules).id,
    playerItemUses:saved.playerItemUses||0,
    bondBattleEffects:typeof saved.bondBattleEffects==='boolean'?saved.bondBattleEffects:battle.p1.pokemon.some(mon=>mon.set.bondBattleEffects===true),
    difficulty:saved.difficulty||'normal',aiDecisions:saved.aiDecisions??saved.difficulty==='ai',aiDialogueEnabled:saved.aiDialogueEnabled??(saved.mode!=='wild'&&saved.difficulty==='ai'),lastAIDialogueSeq:saved.lastAIDialogueSeq??null,lastAIMetrics:saved.lastAIMetrics||null,initialWorld:saved.initialWorld||null,doubleBattle:saved.doubleBattle===true||battle.gameType==='doubles',opponentBag:clone(saved.opponentBag||{}),itemPolicy:clone(saved.itemPolicy||{}),trainerItemUses:saved.trainerItemUses||0,authoredEncounter:clone(saved.authoredEncounter||null),
    lastActionEvents:clone(saved.lastActionEvents||[]),lastOpponentDecision:saved.lastOpponentDecision||null,nextOpponentPlan:saved.nextOpponentPlan||null,aiFallbackCount:saved.aiFallbackCount||0,
    bag: mvu.inventoryFromRecord(saved.bag), cursor: saved.cursor || 0,
    attempts: saved.attempts || 0, ...(saved.caught ? { caught: clone(saved.caught) } : {}),
    caughtUid: saved.caughtUid ?? undefined, rewarded: !!saved.rewarded,
    caughtSpecies:clone(saved.caughtSpecies||[]),
    experienceAwardedFoes:clone(saved.experienceAwardedFoes||[]),growthRewards:clone(saved.growthRewards||{}),pendingBattleLearning:clone(saved.pendingBattleLearning||[]),
    participationByFoe:clone(saved.participationByFoe||{}),livingByFoeAtDefeat:clone(saved.livingByFoeAtDefeat||{}),
    heldItemsByFoeAtDefeat:clone(saved.heldItemsByFoeAtDefeat||{}),moneyMultiplier:saved.moneyMultiplier===2?2:1,
    encounterRound: saved.encounterRound ?? undefined,
    ...(saved.rentalTrial?{rentalTrial:clone(saved.rentalTrial)}:{}),
    actionSeq: Number.isSafeInteger(saved.seq) ? saved.seq : 0,
    ...(saved.escaped ? { escaped: true } : {}) };
  game.battles.set(record.id, record);
  return { game, record, seq: Number.isSafeInteger(saved.seq) ? saved.seq : 0,
    turn: saved.turn, textVersion: saved.textVersion, dirty: false,
    mvuFingerprint: saved.mvuFingerprint ?? null, workingVariables:saved.workingVariables||null };
}

// Write-ahead journal fits the host's single per-turn storage slot: both
// simulator states are compressed together and selected only by MVU identity.
function battleJournal(previous, next, beforeFingerprint, head) {
  const archive=gzipSync(Buffer.from(JSON.stringify({previous,next})),{level:1}).toString('base64');
  const data={schema:2,turn:head.turn,textVersion:head.textVersion,beforeFingerprint,afterFingerprint:next.mvuFingerprint,archive};
  if(Buffer.byteLength(JSON.stringify(data),'utf8')>63*1024)throw Object.assign(new Error('战斗恢复记录超过容量，本次行动未执行。'),{code:'STATE_LIMIT'});
  return data;
}
function selectJournal(data, variables) {
  if(data?.schema===3)return require('./battle-checkpoint.cjs').decode(data,variables,battleFingerprint);
  if(data?.schema!==2)return data;
  const fingerprint=battleFingerprint(variables);
  if(!fingerprint||![data.beforeFingerprint,data.afterFingerprint].includes(fingerprint))throw Object.assign(new Error('战斗恢复记录与MVU不一致，请保留当前数据。'),{code:'RECOVERY_MISMATCH'});
  let entries;
  try{entries=JSON.parse(gunzipSync(Buffer.from(data.archive,'base64'),{maxOutputLength:2*1024*1024}).toString('utf8'));}
  catch(error){throw Object.assign(new Error('战斗恢复记录损坏，请保留当前数据。',{cause:error}),{code:'RECOVERY_MISMATCH'});}
  const selected=fingerprint===data.afterFingerprint?entries.next:entries.previous;
  if(selected&&(selected.schema!==1||selected.turn!==data.turn||selected.textVersion!==data.textVersion||selected.mvuFingerprint!==fingerprint))throw Object.assign(new Error('战斗恢复记录校验失败。'),{code:'RECOVERY_MISMATCH'});
  return selected||null;
}

function cloneSession(session) {
  const game = new KantoGame();
  const record = { ...session.record, bag: clone(session.record.bag),opponentBag:clone(session.record.opponentBag||{}),itemPolicy:clone(session.record.itemPolicy||{}),authoredEncounter:clone(session.record.authoredEncounter||null),
    experienceAwardedFoes:clone(session.record.experienceAwardedFoes||[]),growthRewards:clone(session.record.growthRewards||{}),pendingBattleLearning:clone(session.record.pendingBattleLearning||[]),
    participationByFoe:clone(session.record.participationByFoe||{}),livingByFoeAtDefeat:clone(session.record.livingByFoeAtDefeat||{}),caughtSpecies:clone(session.record.caughtSpecies||[]),
    heldItemsByFoeAtDefeat:clone(session.record.heldItemsByFoeAtDefeat||{}),
    caught: session.record.caught ? clone(session.record.caught) : undefined,
    battle: Battle.fromJSON(session.record.battle.toJSON(),require('./workshop.cjs').battleDex) };
  game.battles.set(record.id, record);
  return { game, record, seq: session.seq, turn: session.turn,
    textVersion: session.textVersion, dirty: false, mvuFingerprint:session.mvuFingerprint, workingVariables:session.workingVariables };
}

function apply(ctx, queue) {
  const T = ctx?.tavern;
  if (!T || !Number.isInteger(T.apiVersion) || T.apiVersion < 3 || typeof T.handle !== 'function' || typeof T.setVariables !== 'function') return;

  if (typeof T.castAssetSource === 'function' && typeof T.getCard === 'function') {
    T.castAssetSource({ name: 'pokemon-kanto-trainer-portraits', characters: ({ gameId } = {}, scopedCard) => trainerCastEntriesForGame(T, gameId, undefined, scopedCard) });
  }

  const officialMvu=T.apiVersion>=4&&T.capabilities?.mvuSettlementProvider===1&&typeof T.mvuSettlementProvider==='function';
  if(officialMvu)T.mvuSettlementProvider({name:'pokemon-kanto-local',settle:require('./settlement-provider.cjs').settleOfficial});
  const writeVariables=payload=>T.setVariables(officialMvu?{...payload,variables:mvu.storageVariables(payload.variables)}:payload);

  const publicAfterSettlement=typeof T.settlementTask==='function';
  // Only the plain, non-variable phase: local cast display and the after-task
  // own this card's work. A user explicitly enabling posture keeps native AI.
  if(publicAfterSettlement&&!officialMvu&&typeof T.replaceSettlement==='function')T.replaceSettlement({settle:async({tasks,posture})=>{
    if(tasks?.posture)throw Error('本局启用姿势生成，交由本体原生姿势结算。');
    return {posture:''};
  }});
  const localSettlement=require('./settlement-provider.cjs');
  const {enqueue} = queue;
  const sessions = new Map();
  const settled = new Map();
  const playerInputs = new Map();
  const narrativeReads = new Map();
  const readRoutes=new Set(['mvu','state','native-state','presentation','dialogue','battle-dialogue']);
  const independentRoutes=new Set(['dex','view','stage-assets','models','dialogue','battle-dialogue']);
  const pendingActions=new Map();
  let viewSource=null,legacyScripts=null,stageSource=null;

  async function currentPlayerInput(gameId, turn) {
    if (typeof T.getHistory === 'function') {
      try { const input=(await T.getHistory({ gameId, from: turn, to: turn }))?.find(row=>row.turn===turn)?.input;if(typeof input==='string')return input; } catch {}
    }
    return playerInputs.get(`${gameId}:${turn}`);
  }

  async function readBattleStory(gameId,head,material,stageRead=false) {
    material??=await readTurnMaterial(gameId,head);
    const source=material.rawText||material.text||'';
    if(stageRead&&!/(?:对战|战斗|打(?:一)?场|切磋|真打|交手|攻击|挑战)/u.test(source))return {input:undefined,prose:''};
    const history=typeof T.getHistory==='function'?(await T.getHistory({gameId,from:head.turn,to:head.turn}))?.find(row=>row.turn===head.turn):null;
    return {input:history?.input??playerInputs.get(`${gameId}:${head.turn}`),prose:source||history?.rawText||history?.text||''};
  }

  function currentOffer(world,head) {
    const offer=world?.剧情?.遭遇邀约;
    return offer?.状态==='pending'&&offer.故事轮次===head.turn&&offer.正文版本===head.textVersion&&offer.地点===world.地图?.节点?offer:null;
  }

  async function battleEntry(gameId,head,variables,material,{resume=false}={}) {
    const world=variables?.stat_data?.宝可梦;
    if(!head.turn||head.busy||head.generating||head.settling||head.settled!==true||
      !world?.剧情?.初始御三家已选||!require('./trail-trial.cjs').battleParty(world).some(mon=>mon.当前HP>0))return null;
    const ticket={turn:head.turn,textVersion:head.textVersion};
    if(resume&&world.战斗?.状态==='active')return {...ticket,kind:'active'};
    if(world.战斗?.状态==='pending'&&world.遭遇?.队伍?.length)return {...ticket,kind:'pending'};
    if(world.战斗?.状态!=='finished')return null;
    let offer=currentOffer(world,head);
    if(!offer){
      // The official provider already reconciled this exact text against the save.
      if(officialMvu&&localSettlement.hasSettledText(world,head.turn,head.textVersion))return null;
      const {input,prose}=await readBattleStory(gameId,head,material,Boolean(material));
      if(!prose)return null;
      const recovered=reconcileEncounterOffer(variables,input,prose,head.turn,head.textVersion);
      offer=currentOffer(recovered.stat_data.宝可梦,head);
    }
    return offer?{...ticket,kind:'offer',offerId:offer.id,encounter:offer.遭遇}:null;
  }

  async function reconcileStory(gameId,head,variables,text){
    const before=variables.stat_data.宝可梦;
    if(before.剧情?.初始御三家已选&&!before.剧情?.初始伙伴设定&&before.战斗?.状态!=='active'&&typeof T.getHistory==='function'){
      const history=await T.getHistory({gameId,from:1,to:Math.min(head.turn,8)});
      for(const row of history||[]){
        let choice;try{choice=starterConfig.parseChoice(row.input);}catch{continue;}
        if(!choice)continue;
        if(choice.id===before.剧情.初始御三家编号)variables=mvu.restoreStarterOptions(variables,choice.options,row.turn);
        break;
      }
    }
    const world=variables.stat_data.宝可梦,receipt=world.剧情?.叙事同步;
    const material=text===undefined?await T.getTurn({gameId,turn:head.turn}):null;
    if(material&&material.textVersion!==head.textVersion)throw Object.assign(Error('剧情版本已变化，请重新读取。'),{code:'STALE_TURN'});
    const prose=text??material?.rawText??material?.text??'';
    const digest=createHash('sha256').update(prose).digest('hex');
    const same=receipt?.故事轮次===head.turn&&receipt?.正文版本===head.textVersion;
    if(same&&receipt?.遭遇同步版本===2&&receipt?.正文摘要===digest)return variables;
    const input=await currentPlayerInput(gameId,head.turn);
    // Repair only the former client's impossible town-wild fallback before any
    // command was used. A progressed battle or its rewards are never replaced.
    const brokenStart=world.战斗?.状态==='active'&&world.遭遇?.类型==='wild'&&world.战斗.操作序号===0&&storyLocations.find(node=>node.id===world.地图.节点)?.kind==='town';
    if(brokenStart&&narrativeEncounter(variables,input,prose)){
      const oldRound=world.战斗.轮次;variables=clone(variables);
      variables.stat_data.宝可梦.战斗={轮次:oldRound,状态:'finished',操作序号:0};
      variables.stat_data.宝可梦.遭遇=null;
      variables=reconcileNarrativeEncounter(variables,input,prose,head.turn);
      variables.stat_data.宝可梦.战斗.剧情校正={旧轮次:oldRound,原因:'修复旧版城镇野怪误匹配'};
    }
    if(variables.stat_data.宝可梦.战斗?.状态==='active'){
      const next=clone(variables);next.stat_data.宝可梦.剧情.叙事同步={故事轮次:head.turn,正文版本:head.textVersion,遭遇同步版本:2,正文摘要:digest};return next;
    }
    // Legacy receipts can catch up missed scene transitions, but must not replay
    // an encounter already resolved by an explicit battle action in this turn.
    if(same&&!receipt?.遭遇同步版本&&world.战斗?.状态==='finished'&&world.战斗?.已奖励&&world.剧情?.最近行动?.turn===head.turn&&['wild','explore','legendary','trainer-battle','challenge-gym','special-battle','start-battle'].includes(world.剧情.最近行动.action)){
      const next=clone(variables);next.stat_data.宝可梦.剧情.叙事同步={故事轮次:head.turn,正文版本:head.textVersion,遭遇同步版本:2,正文摘要:digest};return next;
    }
    let next=world.剧情?.最近行动?.turn===head.turn||same?variables:finishStoryAction(variables,input,head.turn,{storyText:prose});
    const quiet=companion.wasDialogue(next.stat_data.宝可梦,head.turn);
    if(!quiet&&(!next.stat_data.宝可梦.战斗.剧情来源||next.stat_data.宝可梦.战斗.剧情来源.故事轮次!==head.turn))next=reconcileNarrativeEncounter(next,input,prose,head.turn);
    next.stat_data.宝可梦.剧情.叙事同步={故事轮次:head.turn,正文版本:head.textVersion,遭遇同步版本:2,正文摘要:digest};
    if(!quiet)next=reconcileEncounterOffer(next,input,prose,head.turn,head.textVersion);
    companion.remember(next.stat_data.宝可梦,input,prose,head.turn);
    if(!quiet)require('./conversation-memory.cjs').remember(next.stat_data.宝可梦,{input,storyText:prose,turn:head.turn,focusActor:require('./story-conversation.cjs').view(next.stat_data.宝可梦,head.turn)?.actor});
    require('./phone-encounters.cjs').remember(next.stat_data.宝可梦,prose,head.turn,{input});
    return validVariables(recalculateDerived(next));
  }

  async function ensureLocalSnapshot(gameId,head,{signal}={}) {
    if(!publicAfterSettlement||officialMvu)return null;
    signal?.throwIfAborted();
    if(typeof T.getCard==='function'&&!isAssetCard(await T.getCard({gameId})))return null;
    const entry=await T.getTurn({gameId,turn:head.turn});
    if(!entry||entry.textVersion!==head.textVersion)throw Object.assign(Error('正文版本已变化，本轮未写入。'),{code:'STALE_TURN'});
    const {variables,submission}=localSettlement.settle({baselineVariables:entry.variables,input:await currentPlayerInput(gameId,head.turn),storyText:entry.rawText||entry.text||'',turn:head.turn,textVersion:head.textVersion,signal,includeVariables:true});
    signal?.throwIfAborted();
    const latest=await currentHead(gameId);
    if(latest.turn!==head.turn||latest.textVersion!==head.textVersion||latest.generating)throw Object.assign(Error('正文版本已变化，本轮未写入。'),{code:'STALE_TURN'});
    // settle already validates the candidate and compares it to this snapshot.
    if(submission.operations.length)await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
    return variables;
  }

  async function currentHead(gameId) {
    const head = await T.getTurnState({ gameId });
    const turnZero = head?.turn === 0 && (head.textVersion === null || head.textVersion === undefined);
    if (!head || !Number.isSafeInteger(head.turn) || head.turn < 0 ||
        (!turnZero && (typeof head.textVersion !== 'string' || !head.textVersion))) {
      throw Object.assign(new Error('无法读取当前轮次。'), { code: 'NO_CURRENT_TURN' });
    }
    return head;
  }

  async function assertWritable(gameId, expected = {}) {
    const head = await currentHead(gameId);
    if (head.turn === 0) throw Object.assign(new Error('请先生成开场白，之后才能初始化并修改宝可梦MVU。'), { code: 'NO_CURRENT_TURN' });
    if (head.busy || head.generating || head.settling || head.settled === false) {
      throw Object.assign(new Error('本轮正文或变量结算尚未完成。'), { code: 'TURN_BUSY' });
    }
    if ((expected.turn !== undefined && expected.turn !== head.turn) ||
        (expected.textVersion !== undefined && expected.textVersion !== head.textVersion)) {
      throw Object.assign(new Error('剧情版本已变化，请刷新战斗画面。'), { code: 'STALE_TURN' });
    }
    if(publicAfterSettlement&&head.turn>1)await ensureLocalSnapshot(gameId,head);
    return head;
  }

  async function readTurnMaterial(gameId, head) {
    const turn = await T.getTurn({ gameId, turn: head.turn });
    if (!turn || turn.textVersion !== head.textVersion) {
      throw Object.assign(new Error('当前轮次变量暂不可读。'), { code: 'TURN_UNAVAILABLE' });
    }
    return turn;
  }

  async function readVariables(gameId,head){return variablesFor(await readTurnMaterial(gameId,head));}

  /** 本轮变量还读不到时的只读快照：上一轮的状态，没有就用初值。 */
  async function previousVariables(gameId, head) {
    if (head.turn > 1) {
      try {
        const previous = await T.getTurn({ gameId, turn: head.turn - 1 });
        const value = variablesFor(previous);
        if (isObject(value?.stat_data?.['宝可梦'])) return value;
      } catch {}
    }
    return createInitialMvu();
  }

  async function readSaved(gameId, head, variables) {
    const saved = await T.readTurnData({ gameId, turn: head.turn });
    if (!saved?.data) return null;
    const carry=officialMvu&&saved.data.schema===3&&saved.turn<head.turn&&variables.stat_data.宝可梦.战斗?.状态==='active';
    if(!carry&&(saved.textVersion!==head.textVersion||saved.data.turn!==head.turn||saved.data.textVersion!==head.textVersion))return null;
    return selectJournal(saved.data, variables);
  }

async function loadSession(gameId, head, variables) {
    const world = variables?.stat_data?.['宝可梦'];
    const canDiscardEnded = session => !!(session?.record?.battle?.ended && !session.dirty && !session.workingVariables && (world?.战斗?.状态 === 'finished' || world?.战斗?.状态 === 'pending' && world.战斗.轮次!==session.record.encounterRound || world?.战斗?.最近战斗ID === session.record.id));
    const canDiscardBrokenStart=session=>world?.战斗?.状态==='pending'&&world.战斗.剧情校正?.旧轮次===session?.record?.encounterRound&&(session.seq??session.record.actionSeq??0)===0;
    const inMemory = sessions.get(gameId);
    if(!inMemory&&world?.战斗?.状态!=='active'&&!world?.战斗?.最近战斗ID)return null;
    if (inMemory && inMemory.turn === head.turn && inMemory.textVersion === head.textVersion) {
      const currentFp = variables && inMemory.mvuFingerprint ? battleFingerprint(variables) : null;
      if (variables && inMemory.mvuFingerprint && inMemory.mvuFingerprint !== currentFp) {
        // The authoritative MVU can move ahead of the in-memory checkpoint while a battle is still running (for example a stage read that derives and commits state). If the stored working variables are exactly what the MVU now holds, the memory record is only stale: realign it instead of refusing recovery.
        if (inMemory.workingVariables && battleFingerprint(inMemory.workingVariables) === currentFp) {
          inMemory.mvuFingerprint = currentFp; inMemory.workingVariables = null;
          if(!inMemory.record.battle.ended){
            try { await saveSession(gameId, head, inMemory, variables); } catch (_) { inMemory.dirty = true; }
          }
        } else if (canDiscardEnded(inMemory)||canDiscardBrokenStart(inMemory)) { sessions.delete(gameId); return null; }
        else throw Object.assign(new Error('战斗存档与MVU状态不一致。为避免回滚背包或战果，已停止恢复；请保留当前数据并重新打开剧情。'), { code: 'RECOVERY_MISMATCH' });
      }
      if (inMemory.dirty) {
        try { await saveSession(gameId, head, inMemory, variables); }
        catch (error) {
          throw Object.assign(new Error('战斗结果已写入MVU，但战斗存档尚未保存。请重试保存，暂不要关闭本局。', { cause: error }), { code: 'BATTLE_SAVE_PENDING' });
        }
      }
      if(inMemory.workingVariables&&inMemory.record.battle.ended)await commitDeferred(gameId,head,inMemory,variables);
      return inMemory;
    }
    const saved = await readSaved(gameId, head, variables);
    const restored = restoreSession(saved);
    if (restored) {
      const currentFingerprint = battleFingerprint(variables);
      if (!saved.mvuFingerprint || !currentFingerprint || saved.mvuFingerprint !== currentFingerprint) {
        const savedKeys=Object.keys(saved.initialWorld?.背包?.物品||saved.bag||{}),bag=world?.背包?.物品||{};
        const onlyNewEmptyItems=savedKeys.length>0&&savedKeys.every(key=>Object.hasOwn(bag,key))&&Object.entries(bag).every(([key,count])=>savedKeys.includes(key)||count===0);
        if (!onlyNewEmptyItems || saved.mvuFingerprint!==battleFingerprint(variables,savedKeys)) {
          if (canDiscardEnded(restored)||canDiscardBrokenStart(restored)) { sessions.delete(gameId); return null; }
          throw Object.assign(new Error('战斗存档与MVU状态不一致。为避免回滚背包或战果，已停止恢复；请保留当前数据并重新打开剧情。'), { code: 'RECOVERY_MISMATCH' });
        }
      }
      restored.turn = head.turn;
      restored.textVersion = head.textVersion;
      restored.mvuFingerprint=currentFingerprint;
      sessions.set(gameId, restored);
      if(!restored.record.battle.ended&&(saved.turn!==head.turn||saved.textVersion!==head.textVersion)){
        await saveSession(gameId,head,restored,variables);
      }
      if(restored.workingVariables&&restored.record.battle.ended)await commitDeferred(gameId,head,restored,variables);
      return restored;
    }
    if (world?.战斗?.状态 === 'active') {
      throw Object.assign(new Error('当前MVU标记有未完成战斗，但没有可验证的战斗存档。为避免覆盖战斗结果，已停止恢复。'), { code: 'RECOVERY_MISMATCH' });
    }
    sessions.delete(gameId);
    return null;
  }

  const isBattleView=view=>view==='battle-play-v2'||view==='battle-play';
  function responseState(variables, head, session, snapshot, {stageOnly=false,owned=false,view:requested}={}) {
    const dexLoaded=requested==='battle-play-v2';
    const battleOnly=isBattleView(requested);
    const view = worldView(variables,{storyTurn:head.turn,stageOnly,owned,battleOnly,dexLoaded});
    const art=presentation(view.world,{includeCatalogues:!stageOnly&&!battleOnly,battleOnly});
    return { ...view, settlementMode:(officialMvu||publicAfterSettlement)?'local':'legacy',settlementBackend:officialMvu?'official-mvu':publicAfterSettlement?'public-after':'legacy',turn: head.turn, textVersion: head.textVersion,
      questActionResult:view.world?.剧情?.委托回执||null,
      status: snapshot ? (snapshot.ended ? 'finished' : 'active') : (view?.world?.战斗?.状态 || 'pending'),
      battle: responseSnapshot(snapshot, head, session), seq: session?.seq ?? 0,
      battleId: snapshot?.id || view.world?.战斗?.最近战斗ID || null, writable: head.turn > 0 && head.settled === true && !head.busy && !head.generating && !head.settling,
      presentation: art };
  }

  function responseSnapshot(snapshot, head, session) {
    return snapshot ? { ...snapshot, storyTurn: head.turn, textVersion: head.textVersion, seq: session?.seq ?? 0 } : null;
  }

  async function snapshotWithoutConsuming(session) {
    const record = { ...session.record, bag: clone(session.record.bag),opponentBag:clone(session.record.opponentBag||{}),itemPolicy:clone(session.record.itemPolicy||{}),authoredEncounter:clone(session.record.authoredEncounter||null), cursor: session.record.cursor };
    return session.game.snapshot(record);
  }

  async function state(gameId, args = {}, {presentationOnly=false,openingRead} = {}) {
    const head = openingRead?.head ?? await currentHead(gameId);
    if (args.turn !== undefined && args.turn !== head.turn) throw Object.assign(new Error('页面轮次已过期，请刷新。'), { code: 'STALE_TURN' });
    const travelLite=args.view==='travel-lite-v1';
    const menuOnly=args.view==='stage-menu-v1';
    const openingView=args.view==='opening-stage';
    const stageOnly=openingView||travelLite||menuOnly||args.view==='stage';
    const compactView=travelLite||menuOnly||openingView&&args.compactStorage===true;
    const includeSnapshot=!presentationOnly&&!travelLite&&!menuOnly;
    const writable=head.turn>0&&head.settled===true&&!head.busy&&!head.generating&&!head.settling;
    const present=(variables,session=null,snapshot=null,owned=false)=>{
      if(presentationOnly){
        const normalized=owned?variables:mvu.ensureMvuDefaults(variables,{storyTurn:head.turn});
        validateMvu(normalized);
        return {presentation:presentation(normalized.stat_data.宝可梦)};
      }
      if(openingView||menuOnly){
        const opening=require('./starter-opening.cjs').projectOpening(variables.stat_data?.宝可梦,head);
        if(opening)return opening;
      }
      if(menuOnly)return {...worldView(variables,{storyTurn:head.turn,owned,stageMenuOnly:true}),turn:head.turn,textVersion:head.textVersion,writable};
      if(!travelLite)return responseState(variables,head,session,snapshot,{stageOnly,owned,view:args.view});
      validateMvu(variables);
      const world=variables.stat_data.宝可梦;
      return {schema:'travel-lite-v1',turn:head.turn,textVersion:head.textVersion,
        writable,
        world:{地图:world.地图,战斗:{状态:world.战斗.状态},剧情:{初始御三家已选:world.剧情.初始御三家已选},
          队伍:world.队伍.map(mon=>({uid:mon.uid,昵称:mon.昵称,当前HP:mon.当前HP,能力值:{hp:mon.能力值.hp}}))},
        theater:{forestJourney:require('./forest-journey.cjs').view(world)}};
    };
    // DSH reports turn=0 and textVersion=null before the opening greeting.
    // There is no writable turn yet, so expose a read-only initial scene.
    if (head.turn === 0) return present(createInitialMvu(),null,null,true);
    let variables, material, readOnly = false;
    try {
      material=openingRead?.turn ?? await readTurnMaterial(gameId,head);
      variables=variablesFor(material);
      // API 4 returns null when its variable read fails. A settled, non-greeting
      // turn already has a provider snapshot, so recover the display only.
      if(officialMvu&&head.turn>1&&variables===null){
        variables=await previousVariables(gameId,head);
        readOnly=true;
      }
    } catch (error) {
      // 本轮正文还在写、或后台结算还没落盘：先给上一轮（或初值）的只读快照，
      // 舞台和状态面板因此有画面可显示；结算完成后 watchTurnState 会再拉一次。
      variables = await previousVariables(gameId, head);
      readOnly = true;
    }
    if (readOnly) return { ...present(travelLite?mvu.ensureMvuDefaults(variables,{projectTasks:false}):variables), readOnly: true, writable: false };
    const originalVariables = variables;
    const savedWorld=variables?.stat_data?.宝可梦;
    const hasRoot = isObject(savedWorld);
    const receiptMatches=officialMvu&&stageOnly&&localSettlement.hasSettledText(savedWorld,head.turn,head.textVersion);
    // Finished, current API4 snapshots only produce a compact stage response.
    // Rules can inspect boxed partners, but editable views keep their own copy.
    const compactStage=writable&&receiptMatches&&compactView&&savedWorld.战斗?.状态==='finished'&&Boolean(savedWorld.电脑?.length);
    if(compactStage)variables={stat_data:{宝可梦:savedWorld}};
    // Battle reads only expose pending names. Keep all roots for checkpoint recovery.
    const shareStorage=compactStage||officialMvu&&isBattleView(args.view);
    variables = initialVariables(variables, head.turn, {shareStorage,projectTasks:!travelLite});
    if(head.busy||head.generating||head.settling||head.settled===false){
      return {...present(variables,null,null,true),readOnly:true,writable:false};
    }
    if(hasRoot&&(officialMvu||publicAfterSettlement)){
      // A status read must not rewrite the native variables, trigger another
      // MVU callback, or repeat the provider's already committed action.
      const status=variables.stat_data.宝可梦.战斗?.状态;
      // Stage scenes use the committed result and its quest receipts. An
      // active MVU can still own a deferred result that needs recovery.
      const committedStage=officialMvu&&stageOnly&&(status==='finished'||status==='pending');
      const session=committedStage?null:await loadSession(gameId,head,variables);
      // The exact provider receipt means there is no legacy prose recovery
      // left to do. Reuse the private copy made by initialVariables.
      const hasReceipt=committedStage&&receiptMatches;
      // Only deferred battle variables can come from outside this normalized copy.
      const working=session?.workingVariables;
      const response=present(working||variables,session,session&&includeSnapshot?await snapshotWithoutConsuming(session):null,!working);
      if((args.view==='stage'||openingView)&&response.writable&&response.status==='finished'&&!currentOffer(response.world,head)){
        response.battleEntry=hasReceipt?null:await battleEntry(gameId,head,variables,material).catch(()=>null);
      }
      return response;
    }
    // Recover a missed/cancelled settlement notification on the first settled
    // read. The durable receipt prevents polling or battle results replaying it.
    variables=await reconcileStory(gameId,head,variables);
    if (head.settled === true) {
      const selected = starterConfig.parseChoice(await currentPlayerInput(gameId, head.turn));
      const world = variables.stat_data?.['宝可梦'];
      if (selected && world?.地图?.节点 === 'pallet' && world?.战斗?.状态 === 'pending' && !world?.剧情?.初始御三家已选) {
        variables = chooseStarter(variables, selected.id, selected.options);
      }
    }
    if (!hasRoot) {
      if (head.settled !== true || head.busy || head.generating || head.settling) {
        throw Object.assign(new Error('等待本轮正文结算后初始化宝可梦MVU。'), { code: 'MISSING_MVU' });
      }
      const round = Math.max(1, head.turn);
      variables = ensureEncounter(initialVariables(variables, round), round);
      validVariables(variables);
      const freshHead = await currentHead(gameId);
      if (freshHead.turn !== head.turn || freshHead.textVersion !== head.textVersion || freshHead.busy) {
        throw Object.assign(new Error('剧情版本已变化，请重新读取状态。'), { code: 'STALE_TURN' });
      }
      await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables });
      settled.set(gameId, ticketKey(head));
    } else {
      const derived = recalculateDerived(variables);
      validVariables(derived);
      if (JSON.stringify(derived) !== JSON.stringify(originalVariables)) {
        const freshHead = await currentHead(gameId);
        if (freshHead.turn !== head.turn || freshHead.textVersion !== head.textVersion || freshHead.busy) {
          throw Object.assign(new Error('剧情版本已变化，请重新读取状态。'), { code: 'STALE_TURN' });
        }
        await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables: derived });
        variables = derived;
      }
    }
    const session = await loadSession(gameId, head, variables);
    const snapshot = session&&includeSnapshot ? await snapshotWithoutConsuming(session) : null;
    return present(variables,session,snapshot);
  }

  async function commitDeferred(gameId,head,session,variables,resultFingerprint){
    const next=session.workingVariables;if(!next)return;
    await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables:next});
    session.mvuFingerprint=resultFingerprint??battleFingerprint(next);session.workingVariables=null;
    Object.assign(variables,next);
    // The same checkpoint recognizes the committed result after a restart.
  }
  async function checkpointAction(gameId,head,candidate,variables,nextVariables){
    candidate.workingVariables=nextVariables;
    const serialized=serializeSession(candidate,head,variables,{checkpoint:true});
    candidate.mvuFingerprint=serialized.mvuFingerprint;
    const data=require('./battle-checkpoint.cjs').encode(serialized,variables,nextVariables,battleFingerprint);
    try{await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data});}
    catch(error){sessions.delete(gameId);throw error;}
    sessions.set(gameId,candidate);
    if(candidate.record.battle.ended)await commitDeferred(gameId,head,candidate,variables,data.resultFingerprint);
  }

  async function saveSession(gameId, head, session, variables) {
    const data = serializeSession(session, head, variables,{checkpoint:Boolean(session.workingVariables)});
    session.mvuFingerprint = data.mvuFingerprint;
    const checkpoint=session.workingVariables?require('./battle-checkpoint.cjs').encode(data,variables,session.workingVariables,battleFingerprint):data;
    await T.saveTurnData({ gameId, turn: head.turn, textVersion: head.textVersion, data:checkpoint });
    session.dirty = false;
  }

  async function startBattle(gameId, args = {}, requirePending = false, preflight) {
    const head = preflight?.head ?? await assertWritable(gameId, args);
    const variables = preflight?.variables ?? validVariables(await readVariables(gameId, head));
    const existing = await loadSession(gameId, head, variables);
    if (existing) {
      const current = await snapshotWithoutConsuming(existing);
      return requirePending ? responseState(existing.workingVariables||variables, head, existing, current,{view:args.view}) : responseSnapshot(current, head, existing);
    }
    const status = variables.stat_data.宝可梦.战斗?.状态;
    if(!variables.stat_data.宝可梦.剧情.初始御三家已选)throw Object.assign(new Error('请先在原生剧场选择初始伙伴。'),{code:'STARTER_REQUIRED'});
    if (requirePending && status !== 'pending') throw Object.assign(new Error('当前没有尚未开始的遭遇。'), { code: 'NO_PENDING_ENCOUNTER' });
    const beforeFingerprint = battleFingerprint(variables);
    const game = new KantoGame();
    const snapshot = startFromMvu(game, variables,{storyTurn:head.turn});
    const record = game.battles.get(snapshot?.id);
    if (!record || !snapshot) throw Object.assign(new Error('MVU没有可开始的遭遇。'), { code: 'NO_ENCOUNTER' });
    const session = { game, record, seq: 0, turn: head.turn, textVersion: head.textVersion, dirty: false };
    const nextVariables = applyBattleResult(variables, record, { storyTurn: head.turn });
    const prepared=serializeSession(session,head,nextVariables);
    session.mvuFingerprint=prepared.mvuFingerprint;
    await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data:battleJournal(null,prepared,beforeFingerprint,head)});
    try { await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables: nextVariables }); }
    catch(error) { sessions.delete(gameId); throw error; }
    sessions.set(gameId, session);
    try { await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data:prepared}); }
    catch (error) { session.dirty = true; throw Object.assign(new Error('战斗已写入MVU，恢复记录已保存。请重试读取战斗。', { cause: error }), { code: 'BATTLE_SAVE_PENDING' }); }
    return requirePending ? responseState(nextVariables, head, session, snapshot,{view:args.view}) : responseSnapshot(snapshot, head, session);
  }

  async function prepareAction(gameId, args) {
    const head = await assertWritable(gameId, args);
    const variables = validVariables(await readVariables(gameId, head),{shareStorage:true});
    const session = await loadSession(gameId, head, variables);
    if (!session) throw Object.assign(new Error('本轮遭遇尚未开始。'), { code: 'NO_BATTLE' });
    if (args.battleId !== session.record.id || args.seq !== session.seq) {
      throw Object.assign(new Error('战斗状态已变化，请刷新后再操作。'), { code: 'STALE_ACTION' });
    }
    if(session.record.pendingBattleLearning?.length)throw Object.assign(Error('请先处理新招式，再继续战斗。'),{code:'LEARNING_PENDING'});
    // Capture the detached observation inside the queue. The live simulator
    // stays untouched until the chosen action is checked and applied.
    const decision=(session.record.aiDecisions??session.record.difficulty==='ai')?session.game.enemyChoiceCandidates(session.record.id):null;
    const observation=decision?.options.length&&!decision.plannedTrainerItem?decision:null;
    const context={head,variables,session};
    if(!observation)return {context};
    const plan=session.record.nextOpponentPlan;
    if(plan?.seq===session.seq&&plan.battleTurn===session.record.battle.turn&&observation.options.includes(plan.choice)){
      return {context,enemyChoice:{choice:plan.choice}};
    }
    if(observation.options.length===1)return {context,enemyChoice:{choice:observation.options[0]}};
    return { turn: head.turn, textVersion: head.textVersion, observation,
      modelSelection: clone(variables.stat_data.宝可梦.设置?.对手模型 || null) };
  }

  async function finishAIRound(gameId,args){
    const prepared=await enqueue(gameId,async()=>{
      const head=await assertWritable(gameId,args);
      const variables=validVariables(await readVariables(gameId,head),{shareStorage:true}),session=await loadSession(gameId,head,variables);
      if(!session||session.record.id!==args.battleId||session.seq!==args.seq||session.record.battle.turn!==args.battleTurn)return null;
      const record=session.record;
      const modelDecisions=record.aiDecisions??record.difficulty==='ai';
      if(!modelDecisions&&!record.aiDialogueEnabled)return null;
      const response=responseSnapshot(await snapshotWithoutConsuming(session),head,session);
      response.events=record.lastActionEvents||response.events||[];
      if(record.lastAIDialogueSeq===session.seq)return {response,cached:true,metrics:record.lastAIMetrics,decision:record.lastOpponentDecision};
      const observation=!modelDecisions||record.battle.ended?{options:[],summary:require('./opponent-ai.cjs').getEnemyDecisionSummary(record.battle,{difficulty:record.difficulty})}
        :session.game.enemyChoiceCandidates(record.id);
      const name=variables.stat_data.宝可梦.遭遇?.训练家;
      const actorName=name==='武藏与小次郎'?'武藏':name;
      const speaker=stageCast.characters.find(row=>row.name===actorName||row.aliases?.includes(actorName));
      const completed=response.ended||(response.events||[]).some(line=>typeof line==='string'&&/^\|(?:move|cant|turn)\|/.test(line));
      const settings=variables.stat_data.宝可梦.设置;
      const speak=record.aiDialogueEnabled===true&&(settings.battleText!==false||settings.battleVoice===true)&&Boolean(speaker)&&completed;
      if(!speak&&(!modelDecisions||record.battle.ended))return {response};
      return {response,turn:head.turn,textVersion:head.textVersion,observation,dialogueOnly:!modelDecisions,events:response.events,ended:response.ended,winner:response.winner,
        phase:speak?'round':'plan',playerText:typeof args.text==='string'?[...args.text.trim()].slice(0,80).join(''):'',
        speaker:speaker?{key:speaker.key,name:speaker.name,role:speaker.role,expressions:speaker.expressions}:null,
        modelSelection:clone(variables.stat_data.宝可梦.设置?.对手模型||null)};
    });
    if(!prepared)return {stale:true};
    const {response}=prepared;
    if(prepared.cached)return {...response,lastOpponentDecision:clone(prepared.decision),aiMetrics:clone(prepared.metrics)};
    if(!prepared.observation)return response;
    const reply=await require('./battle-ai.cjs').ask(T,gameId,prepared,prepared.phase);
    const resolved={...response,playerTextConsumed:prepared.phase==='round'};
    if(!reply)return resolved;
    return enqueue(gameId,async()=>{
      const head=await assertWritable(gameId,{turn:prepared.turn,textVersion:prepared.textVersion});
      const variables=validVariables(await readVariables(gameId,head),{shareStorage:true}),session=await loadSession(gameId,head,variables);
      if(!session||session.record.id!==response.id||session.seq!==response.seq)return response;
      session.record.nextOpponentPlan=(session.record.aiDecisions??session.record.difficulty==='ai')&&reply.choice&&!response.ended?{seq:session.seq,battleTurn:session.record.battle.turn,choice:reply.choice}:null;
      if(reply.speech)session.record.lastOpponentDecision={...session.record.lastOpponentDecision,
        speech:{...reply.speech,battleId:response.id,seq:response.seq,storyTurn:head.turn,textVersion:head.textVersion}};
      session.record.lastAIDialogueSeq=session.seq;
      session.record.lastAIInputChars=reply.inputChars;
      session.record.lastAIMetrics={phase:prepared.phase,elapsedMs:reply.elapsedMs,inputChars:reply.inputChars,...(reply.usage?{usage:reply.usage}:{})};
      session.dirty=true;
      try{await saveSession(gameId,head,session,variables);}catch{/* Numeric action is already durable; retry this cosmetic checkpoint on read. */}
      return {...resolved,lastOpponentDecision:clone(session.record.lastOpponentDecision),aiInputChars:reply.inputChars,aiMetrics:clone(session.record.lastAIMetrics)};
    });
  }

  async function action(gameId, args = {}, prepared, enemyChoice, context=null) {
    const head = context?.head||await assertWritable(gameId, {turn: prepared.turn, textVersion: prepared.textVersion});
    const variables = context?.variables||validVariables(await readVariables(gameId, head),{shareStorage:true});
    const session = context?.session||await loadSession(gameId, head, variables);
    if (!session || args.battleId !== session.record.id || args.seq !== session.seq) {
      throw Object.assign(new Error('战斗状态已变化，请刷新后再操作。'), { code: 'STALE_ACTION' });
    }
    const working=session.workingVariables||variables,world=working.stat_data.宝可梦;
    if(session.record.mode==='wild'&&/^capture(?: [a-z]+)?$/.test(args.choice)&&world.队伍.length>=6&&world.电脑.length>=420){
      throw Object.assign(Error('队伍和电脑都满了，腾出一个位置后才能收服。'),{code:'STORAGE_FULL'});
    }
    // Resolve the action on a deserialized copy; failed writes leave the original intact.
    const candidate = cloneSession(session);
    candidate.game.resolveAction({ battleId: candidate.record.id, choice: args.choice,enemyChoice:enemyChoice?.choice,playerInput:args.choice });
    candidate.record.nextOpponentPlan=null;
    candidate.seq++;
    candidate.record.actionSeq = candidate.seq;
    candidate.turn = head.turn;
    candidate.textVersion = head.textVersion;
    const nextVariables = applyBattleResult(working, candidate.record, { storyTurn: head.turn,shareStorage:officialMvu });
    const nextSnapshot = candidate.game.snapshot(candidate.record);
    candidate.record.lastActionEvents=clone(nextSnapshot.events||[]);
    if(officialMvu){
      await checkpointAction(gameId,head,candidate,variables,nextVariables);
      return {...responseSnapshot(nextSnapshot,head,candidate),settlement:'battle-local',
        ...(!nextSnapshot.ended?{localState:Object.fromEntries(['队伍','背包','遭遇','战斗'].map(key=>[key,clone(nextVariables.stat_data.宝可梦[key])]))}:{}),
        ...(nextSnapshot.ended?{rewards:clone(nextVariables.stat_data.宝可梦.战斗.奖励)}:{})};
    }
    const persisted = serializeSession(candidate, head, nextVariables);
    candidate.mvuFingerprint = persisted.mvuFingerprint;

    const previous=serializeSession(session,head,variables);
    await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data:battleJournal(previous,persisted,battleFingerprint(variables),head)});
    try { await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables: nextVariables }); }
    catch(error) { sessions.delete(gameId); throw error; }
    // Only publish the in-memory candidate after setVariables accepted this
    // exact turn/version. The storage write follows the authoritative MVU write.
    sessions.set(gameId, candidate);
    try {
      await T.saveTurnData({ gameId, turn: head.turn, textVersion: head.textVersion, data: persisted });
      candidate.dirty = false;
    } catch (error) {
      candidate.dirty = true;
      throw Object.assign(new Error('行动已写入MVU，恢复记录已保存。请重试读取战斗，不要重复出招。', { cause: error }), { code: 'BATTLE_SAVE_PENDING' });
    }
    return {...responseSnapshot(nextSnapshot, head, candidate),...(nextSnapshot.ended?{rewards:clone(nextVariables.stat_data.宝可梦.战斗.奖励)}: {})};
  }

  async function move(gameId, args = {}) {
    if(args.method==='fly')return updateMvu(gameId,args,'flyToTown',[args.nodeId??args.node]);
    const head = await assertWritable(gameId, args);
    const variables = validVariables(await readVariables(gameId, head));
    const session = await loadSession(gameId, head, variables);
    if (session && !session.record.battle.ended) throw Object.assign(new Error('请先结束当前战斗再移动。'), { code: 'BATTLE_ACTIVE' });
    const node = storyLocations.find(item => item.id === (args.nodeId ?? args.node));
    if (!node) throw Object.assign(new Error('无法前往这个地点。'), { code: 'INVALID_LOCATION' });
    const nextVariables = travel(variables, node.id, {inPlace:true,validated:true});
    validateMvu(nextVariables);
    await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables: nextVariables });
    const latestSession = await loadSession(gameId, head, nextVariables);
    return responseState(nextVariables, head, latestSession, latestSession ? await snapshotWithoutConsuming(latestSession) : null,{stageOnly:args.view==='stage'});
  }

  async function updateMvu(gameId, args, operation, values, checkedHead) {
    const head = checkedHead??await assertWritable(gameId, args);
    const variables = validVariables(await readVariables(gameId, head));
    const session = await loadSession(gameId, head, variables);
    if (session && !session.record.battle.ended) throw Object.assign(new Error('请先结束当前战斗再进行此操作。'), { code: 'BATTLE_ACTIVE' });
    const transform = operation==='manageParty'?manageParty:mvu[operation];
    if (typeof transform !== 'function') throw Object.assign(new Error('此MVU操作暂不可用。'), { code: 'UNAVAILABLE' });
    const walking = operation==='theaterAction' && ['travel','forest-journey-start','forest-journey-continue'].includes(values[0]);
    const departure = walking ? variables.stat_data.宝可梦.地图.节点 : null;
    const nextVariables = walking ? transform(variables,...values,{validated:true}) : transform(variables,...values);
    validateMvu(nextVariables);
    const changed = walking ? nextVariables.stat_data.宝可梦.地图.节点!==departure : nextVariables!==variables;
    if(changed){
      await writeVariables({ gameId, turn: head.turn, textVersion: head.textVersion, variables: nextVariables });
    }
    const latestSession = await loadSession(gameId, head, nextVariables);
    const nativeStage=args.view==='native-stage';
    const result=responseState(nextVariables,head,latestSession,latestSession?await snapshotWithoutConsuming(latestSession):null,{stageOnly:nativeStage||args.view==='stage'});
    return nativeStage?require('./native-stage-state.cjs').projectNativeStageState(result,args):result;
  }

  async function learn(gameId, args = {}) {
    return updateMvu(gameId, args, 'learnMove', [args.uid, args.move, args.slot]);
  }

  async function learnBattle(gameId,args={}) {
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head));
    const session=await loadSession(gameId,head,variables);
    if(!session||args.battleId!==session.record.id||args.seq!==session.seq)throw Object.assign(Error('战斗状态已变化，请重新读取。'),{code:'STALE_ACTION'});
    const candidate=cloneSession(session);
    const nextVariables=mvu.learnBattleMove(session.workingVariables||variables,candidate.record,args.uid,args.move,args.slot);
    candidate.seq++;candidate.record.actionSeq=candidate.seq;
    nextVariables.stat_data.宝可梦.战斗.操作序号=candidate.seq;
    validVariables(nextVariables);
    if(officialMvu){
      await checkpointAction(gameId,head,candidate,variables,nextVariables);
      return responseState(nextVariables,head,candidate,await snapshotWithoutConsuming(candidate));
    }
    const persisted=serializeSession(candidate,head,nextVariables);
    candidate.mvuFingerprint=persisted.mvuFingerprint;
    await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data:battleJournal(serializeSession(session,head,variables),persisted,battleFingerprint(variables),head)});
    try{await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables:nextVariables});}catch(error){sessions.delete(gameId);throw error;}
    sessions.set(gameId,candidate);
    try{await T.saveTurnData({gameId,turn:head.turn,textVersion:head.textVersion,data:persisted});}catch(error){candidate.dirty=true;throw Object.assign(Error('学招已写入MVU，恢复记录已保存，请重新读取战斗。',{cause:error}),{code:'BATTLE_SAVE_PENDING'});}
    return responseState(nextVariables,head,candidate,await snapshotWithoutConsuming(candidate));
  }

  function register(route, handler) {
    T.handle(PREFIX + route, (args, openingRead) => {
      if (!isObject(args) || typeof args.gameId !== 'string' || !args.gameId || args.gameId.length > 256) {
        throw Object.assign(new Error('缺少有效的游戏标识。'), { code: 'INVALID_GAME' });
      }
      // Cold native-state reads already own the game's queue while probing the opening.
      if(openingRead)return handler(args.gameId,args,openingRead);
      const read=readRoutes.has(route),independent=independentRoutes.has(route);
      // A read received after a mutation must queue behind it, even if it
      // has the same turn and view as a read already in flight.
      if(!read&&!independent)queue.invalidate(args.gameId);
      if (route === 'action') {
        const key = JSON.stringify([args.gameId, args.battleId, args.seq, args.turn, args.textVersion, args.choice]);
        if (pendingActions.has(key)) return pendingActions.get(key);
        const running = (async () => {
          const next=await enqueue(args.gameId,async()=>{
            const prepared=await prepareAction(args.gameId,args);
            if(prepared.context)return {response:await action(args.gameId,args,prepared,prepared.enemyChoice,prepared.context)};
            return {prepared};
          });
          const response=Object.hasOwn(next,'response')?next.response:
            await enqueueAfterDecision();
          async function enqueueAfterDecision(){
            const enemyChoice=await require('./battle-ai.cjs').ask(T,args.gameId,next.prepared,'plan');
            return queue.write(args.gameId,()=>action(args.gameId,args,next.prepared,enemyChoice));
          }
          // A dialogue or next-plan failure cannot undo a committed action.
          const completed=response.ended||(response.events||[]).some(line=>typeof line==='string'&&/^\|(?:move|cant|turn)\|/.test(line));
          return {...response,playerTextConsumed:completed,...(((response.aiDecisions??response.difficulty==='ai')||response.aiDialogueEnabled)&&completed?{deferredDialogue:true}:{})};
        })();
        const pending = running.finally(() => { if (pendingActions.get(key) === pending) pendingActions.delete(key); });
        pendingActions.set(key, pending);
        return pending;
      }
      const run=()=>independent?Promise.resolve().then(()=>handler(args.gameId,args)):enqueue(args.gameId,()=>handler(args.gameId,args));
      if(!read)return run();
      const selection=route==='native-state'?[args.eventId,args.chapterId,args.prologue===true,Boolean(args.separateFigures),args.compactStorage===true]:
        route==='battle-dialogue'?[args.battleId,args.seq,args.battleTurn]:[];
      const key=JSON.stringify([route,args.turn,args.view,args.textVersion,selection]);
      return queue.read(args.gameId,key,run);
    });
  }

  register('dex', async () => catalog);
  register('models',async gameId=>{await currentHead(gameId);return modelOptions(T,gameId);});
  register('dialogue',async(gameId,args)=>{
    const empty={enabled:false,annotated:false,nativeCastPresent:false,turn:args.turn,textVersion:args.textVersion,lines:[]};
    if(typeof T.getCard!=='function'||!isAssetCard(await T.getCard({gameId})))return empty;
    const head=await currentHead(gameId),requested=Number(args.turn);
    if(!Number.isSafeInteger(requested)||requested<1||requested>head.turn)return empty;
    const historical=requested<head.turn;
    if(!historical&&(head.textVersion!==args.textVersion||!head.settled||head.busy))return empty;
    const entry=await T.getTurn({gameId,turn:requested});
    if(!entry?.textVersion||args.textVersion&&entry.textVersion!==args.textVersion)return empty;
    const result={...empty,turn:requested,textVersion:entry.textVersion};
    const native=typeof T.getCast==='function'?await T.getCast({gameId,turn:requested}).catch(()=>null):null;
    if(native?.textVersion===entry.textVersion&&native?.lines?.length)return {...result,enabled:true,nativeCastPresent:true};
    const world=entry.variables?.stat_data?.宝可梦;if(!world)return result;
    const lines=require('./dialogue-attribution.cjs').attributions(entry.text||entry.rawText||'',{oakContext:world.地图?.节点==='pallet'});
    const packs=typeof T.listCardPacks==='function'?await T.listCardPacks({gameId}).catch(()=>[]):[];
    const root=mediaRoot,trainerRoot=nativeAssetRootFor(packs);
    return {...result,enabled:true,annotated:lines.length>0,lines:lines.map(({image,...line})=>{
      const avatarUrl=image&&(nativeAssetUrl(image,trainerRoot)||(root?root+image:''));
      return avatarUrl?{...line,avatarUrl}:line;
    })};
  });
  register('mvu', state);
  register('state', state);
  register('native-state', async(gameId,args,openingRead)=>{
    if(args.view==='partner-writing'){
      const head=await currentHead(gameId);
      const material=head.turn>0?await readTurnMaterial(gameId,head):null;
      return companion.view(material?.variables?.stat_data?.宝可梦,head,material?.rawText||material?.text);
    }
    if(args.view==='travel-lite-v1'||args.view==='stage-menu-v1')return state(gameId,args,{openingRead});
    const snapshot=await state(gameId,{...args,view:args.view==='opening-stage'?'opening-stage':'stage'},{openingRead});
    return snapshot.opening?snapshot:require('./native-stage-state.cjs').projectNativeStageState(snapshot,{...args,compactStorage:args.view==='opening-stage'&&args.compactStorage===true});
  });
  register('presentation', async gameId => (await state(gameId,{},{presentationOnly:true})).presentation);
  register('view', async (gameId,args) => {
    // Fixed project-owned files only. A valid DSH game scope is required by
    // currentHead, and no caller-controlled path reaches the filesystem.
    await currentHead(gameId);
    const packs=typeof T.listCardPacks==='function'?await T.listCardPacks({gameId}):[];
    // All roots in this view must come from the same binding snapshot.
    const assetRoot = mediaRoot;
    const fxAssetRoot = effectAssetRoot(packs);
    const bindings={assetRoot,nativeAssetRoot:nativeAssetRootFor(packs),fxAssetRoot,assetRevision:assetRevision(packs)};
    if(args.native===true&&args.bindingsOnly===true)return bindings;
    const {battleView,browserScript}=require('./ui-resources.cjs');
    viewSource ||= battleView();
    // The native player already ships these scripts in its client bundle.
    if(args.native!==true){
      legacyScripts ||= 'window.__KANTO_AUDIO_MANIFEST__=' + readFileSync(path.join(ROOT, 'public', 'data', 'audio.json'), 'utf8') + ';\n' +
        ['stage-fx.js','atelier-art.cjs','journey-fx.js','audio.js','frlg-cry-audio.js','frlg-se-audio.js','battle-fx-map.js','frlg-source-animation.js','move-status-scenes.js','tools-panel.js','cosmetic-fx.js','shiny-fx.js','important-battle.js','battle-camera.js','doubles-ui.js','classic-services-ui.js','app.js'].map(file=>browserScript(file)??readFileSync(path.join(ROOT,'public',file),'utf8')).join('\n');
    }
    return {...viewSource,...(args.native===true?{}:{js:legacyScripts}),...bindings,fxFiles,css:mediaCss(viewSource.css,assetRoot,bindings.nativeAssetRoot)};
  });
  register('stage-assets', async (gameId,args) => {
    await currentHead(gameId);
    const packs=typeof T.listCardPacks==='function'?await T.listCardPacks({gameId}).catch(()=>[]):[];
    const revision=assetRevision(packs);
    if(args.knownRevision===revision)return {unchanged:true,assetRevision:revision};
    const bindings={nativeAssetRoot:nativeAssetRootFor(packs),assetRevision:revision,assetRoot:mediaRoot,fxAssetRoot:effectAssetRoot(packs)};
    if(args.bindingsOnly===true)return bindings;
    stageSource ||= require('./ui-resources.cjs').stageView();
    return {...stageSource,fxFiles,...bindings};
  });
  register('battle', (gameId, args) => startBattle(gameId, args, false));
  register('battle-entry',async(gameId,args)=>{
    const head=await currentHead(gameId);
    if((args.turn!==undefined&&head.turn!==args.turn)||!head.turn||head.settled!==true||head.busy||head.generating||head.settling)return null;
    try{
      const material=await readTurnMaterial(gameId,head);
      return await battleEntry(gameId,head,initialVariables(variablesFor(material),head.turn),material,{resume:args.resume===true});
    }catch(error){if(['STALE_TURN','MISSING_MVU','TURN_UNAVAILABLE'].includes(error.code))return null;throw error;}
  });
  register('enter-battle',async(gameId,args)=>{
    const head=await assertWritable(gameId,args);
    let material=officialMvu?await readTurnMaterial(gameId,head):null;
    if(!isObject(variablesFor(material)?.stat_data?.宝可梦)){
      await state(gameId);
      material=await readTurnMaterial(gameId,head);
    }
    let variables=validVariables(variablesFor(material));
    const w=variables.stat_data.宝可梦;
    const startOffer=async(candidate,id)=>{
      const accepted=acceptEncounterOffer(candidate,id,head.turn,head.textVersion);
      if(accepted===candidate)return startBattle(gameId,args,true,officialMvu?{head,variables:accepted}:undefined);
      await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables:accepted});
      return startBattle(gameId,args,true);
    };
    // A visible invitation already names the frozen encounter. Only older
    // scenes without a stored invitation need to recover it from prose.
    if(args.offerId&&args.naturalQuote===undefined&&
      (w.剧情.遭遇邀约?.id===args.offerId||officialMvu&&localSettlement.hasSettledText(w,head.turn,head.textVersion))){
      return startOffer(variables,args.offerId);
    }
    if(w.战斗.状态!=='finished'){
      if(args.offerId)throw Object.assign(Error('邀战已变化，请查看最新剧情。'),{code:'STALE_TURN'});
      if(args.natural===true&&w.战斗.状态!=='pending')throw Object.assign(Error('请先完成当前遭遇，不能覆盖已有战斗。'),{code:'BATTLE_ACTIVE'});
      return startBattle(gameId,args,true,officialMvu?{head,variables}:undefined);
    }
    const {input,prose}=await readBattleStory(gameId,head,material);
    if(args.natural===true&&args.naturalQuote!==undefined&&(typeof args.naturalQuote!=='string'||args.naturalQuote.length>200||!prose.includes(args.naturalQuote)))throw Object.assign(Error('这段邀请已变化，请查看最新剧情。'),{code:'STALE_TURN'});
    if(args.offerId||args.natural===true){
      if(args.naturalQuote&&!naturalTrainerInvitation(variables,input,prose,args.naturalQuote))throw Object.assign(Error('当前这段话没有可接受的对战邀请。'),{code:'NO_PENDING_ENCOUNTER'});
      variables=reconcileEncounterOffer(variables,input,prose,head.turn,head.textVersion,args.naturalQuote);
      const offer=variables.stat_data.宝可梦.剧情?.遭遇邀约;
      if(args.offerId||offer&&offer.正文版本===head.textVersion&&offer.故事轮次===head.turn)return startOffer(variables,args.offerId||offer.id);
    }
    const requested=args.natural===true?naturalTrainerInvitation(variables,input,prose,args.naturalQuote):args.kind==='wild'?{action:'wild',payload:{speciesId:args.speciesId,scripted:Number.isInteger(args.speciesId),...require('./encounter-traits.cjs').validate(args)}}:args.kind==='trainer'?{action:'trainer-battle',payload:{}}:!w.战斗.已奖励&&!w.战斗.结果&&typeof recoverBattleIntent==='function'?recoverBattleIntent(variables,input,prose):null;
    // Keep turn-wide receipts for legacy saves and use encounter IDs for new invitations.
    const eventKey=args.natural===true&&requested?'invite:'+createHash('sha256').update(JSON.stringify([head.turn,head.textVersion,w.地图.节点,requested.action,requested.payload,args.naturalQuote||''])).digest('hex'):null;
    const legacyEventKey=args.natural===true?createHash('sha256').update(`${head.turn}`).digest('hex'):null;
    if(eventKey&&(w.剧情.叙事对战回执?.includes(eventKey)||w.剧情.叙事对战回执?.includes(legacyEventKey)))throw Object.assign(Error('这段邀请的对战已经处理，请等待新的邀请。'),{code:'NO_PENDING_ENCOUNTER'});
    if(!requested)throw Object.assign(Error('这场战斗已经结束，或剧情中还没有对手。可直接点击野生遭遇或训练家挑战开始新的一场。'),{code:'NO_PENDING_ENCOUNTER'});
    if(eventKey)requested.payload.eventKey=eventKey;
    variables=applyAction(variables,requested.action,requested.payload,head.turn);
    await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
    return startBattle(gameId,args,true);
  });  register('next', (gameId, args) => startBattle(gameId, args, true));
  register('action', action);
  // A separate client request owns the cosmetic work. No detached host task
  // survives an action request, and the numerical result is already durable.
  register('battle-dialogue',(gameId,args)=>finishAIRound(gameId,args).catch(()=>({stale:true})));
  register('travel', move);
  register('starter', (gameId, args) => updateMvu(gameId, args, 'chooseStarter', [args.id ?? args.starter ?? args.pokemonId,args.starterOptions]));
  register('heal', (gameId, args) => updateMvu(gameId, args, 'healAtCenter', []));
  register('shop', (gameId, args) => updateMvu(gameId, args, 'buyItem', [args.item, args.count]));
  register('item', (gameId, args) => updateMvu(gameId, args, 'useItem', [args.item, args.uid,{slot:args.slot,stat:args.stat,mintId:args.mintId,fromStat:args.fromStat,toStat:args.toStat,previewToken:args.previewToken}]));
  register('item-preview',async(gameId,args)=>{
    const head=await currentHead(gameId),variables=validVariables(await readVariables(gameId,head));
    return mvu.previewTraining(variables,args.item,args.uid,args);
  });
  register('box', (gameId, args) => updateMvu(gameId, args, 'moveBox', [args.uids??args.uid, args.direction]));
  register('learn', learn);
  register('learn-battle',learnBattle);
  register('gadget',async(gameId,args)=>{const head=await assertWritable(gameId,args);return updateMvu(gameId,args,'toolAction',[args.action,args.payload||{},head.turn]);});
  register('party',(gameId,args)=>updateMvu(gameId,args,'manageParty',[({keepName:'keepPokemonName',rename:'renamePokemon',arrange:'arrangePokemon',forget:'forgetMove',forgetHm:'forgetHmMove',hold:'holdItem',take:'takeHeldItem',evolve:'evolvePokemon',evolutionConfirm:'confirmEvolution',evolutionCancel:'cancelEvolution',lead:'setLead',release:'releasePokemon'})[args.operation],{uid:args.uid,slot:args.slot,itemId:args.itemId,confirmed:args.confirmed,decisionId:args.decisionId,message:args.message,nickname:args.nickname,destination:args.destination}]));
  register('scene',async(gameId,args)=>{
    if(args.action==='start-battle')return startBattle(gameId,args,true);
    const head=await assertWritable(gameId,args);
    return updateMvu(gameId,args,'theaterAction',[args.action,{...(isObject(args.payload)?args.payload:{}),...args,storyTurn:head.turn}],head);
  });
  register('plan',async(gameId,args)=>{
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head));
    return planAction(variables.stat_data.宝可梦,String(args.action||''),args.payload&&typeof args.payload==='object'?args.payload:{},head.turn);
  });
  register('intent',async(gameId,args)=>{
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head)),world=variables.stat_data.宝可梦;
    const plan=planAction(world,String(args.action||''),args.payload&&typeof args.payload==='object'?args.payload:{},head.turn);
    const edited=args.playerText===undefined?plan.playerText:String(args.playerText).trim();
    if(!edited||edited.length>4000)throw Error('行动草稿需要1到4000个字。');
      let same=plan.action==='partner-dialogue'||edited===plan.playerText;
    if(!same){
      const interpreted=parseStoryIntent(edited,world,{locations:storyLocations,catalog});
      const sameTarget=['eventId','chapterId','questId','fieldSceneId','mythicQuestId','serviceId','encounterUid','prologue'].every(key=>interpreted?.payload?.[key]===plan.payload[key]);
      const conversationEdit=plan.action==='story-converse'&&!/(?:取消|算了|不想(?:再)?聊|不(?:再)?聊了|先不聊|暂不交谈)/.test(edited)&&(!interpreted||interpreted.action==='story-converse'&&sameTarget);
      same=plan.action==='story-converse'?conversationEdit:
        (plan.action==='starter'&&parseStarter(edited)===plan.payload.id)||(interpreted?.action===plan.action&&['node','id','gym','uid','questId','deepQuestId','choiceId','speciesId','mode','encounterId','eventId','chapterId','prologue'].every(key=>plan.payload[key]===undefined||interpreted.payload?.[key]===plan.payload[key]));
    }
    if(!same){
      if(world.剧情.待执行行动?.id){
        world.剧情.待执行行动={};
        await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
      }
      return {queued:false,playerText:edited};
    }
    const intent={...plan,playerText:edited,id:randomUUID(),createdTurn:head.turn,node:world.地图.节点};
    world.剧情.待执行行动=intent;
    await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
    return {...intent,queued:true};
  });
  register('cancel-intent',async(gameId,args)=>{
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head));
    const story=variables.stat_data.宝可梦.剧情;
    if(args.id&&story.待执行行动?.id===args.id){
      story.待执行行动={};
      await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
    }
    return {cancelled:true};
  });
  register('settings',async(gameId,args)=>{
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head)),world=variables.stat_data.宝可梦;
    if(world.战斗.状态==='active')throw Object.assign(new Error('请在战斗结束后修改难度。'),{code:'BATTLE_ACTIVE'});
    if(args.voiceLanguage!==undefined){if(!['zh-CN','en'].includes(args.voiceLanguage))throw Error('请选择有效的配音语言。');world.设置.voiceLanguage=args.voiceLanguage;}
    if(args.difficulty!==undefined){if(!require('./encounter-balance.cjs').LEVELS.includes(args.difficulty))throw Error('未知难度。');world.设置.对手难度=args.difficulty;}
    if(args.bossTier!==undefined){if(!['auto','original','enhanced','extreme'].includes(args.bossTier))throw Error('请选择首领原版、强化或极限强度。');world.设置.bossTier=args.bossTier;}
    if(args.battleMode!==undefined){if(!['singles','doubles','mixed'].includes(args.battleMode))throw Error('请选择有效的对战方式。');world.设置.battleMode=args.battleMode;}
    if(args.battleRules!==undefined)world.设置.battleRules=resolveBattleRuleChoice(args.battleRules);
    if(args.version!==undefined){if(!['firered','leafgreen','fusion'].includes(args.version))throw Error('请选择有效的遭遇版本。');world.设置.版本=args.version;}
    if(args.supplies!==undefined){if(typeof args.supplies!=='boolean')throw Error('补给开关必须为布尔值。');world.设置.战后补给=args.supplies;}
    if(args.bondBattleEffects!==undefined){if(typeof args.bondBattleEffects!=='boolean')throw Error('羁绊战斗效果开关必须为布尔值。');world.设置.bondBattleEffects=args.bondBattleEffects;}
    if(args.aiDecisions!==undefined){if(typeof args.aiDecisions!=='boolean')throw Error('AI出招判断开关必须为布尔值。');world.设置.aiDecisions=args.aiDecisions;}
    for(const key of ['battleText','battleVoice']){
      if(args[key]===undefined)continue;
      if(typeof args[key]!=='boolean')throw Error('对战演出开关须为布尔值。');
      world.设置[key]=args[key];
    }
    if(args.battleDialogue!==undefined){if(typeof args.battleDialogue!=='boolean')throw Error('人物对白开关必须为布尔值。');world.设置.battleDialogue=args.battleDialogue;}
    if(args.aiModel!==undefined)world.设置.对手模型=await validateModel(T,gameId,args.aiModel);
    if(args.levelCap!==undefined){if(typeof args.levelCap!=='boolean')throw Error('等级上限开关必须为布尔值。');world.设置.道馆等级上限=args.levelCap;}
    if(args.gadgetConfig!==undefined)gadgets.applyConfig(world,args.gadgetConfig.key,args.gadgetConfig.value);
    await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});
    if(args.view==='native')return require('./native-stage-state.cjs').projectNativeStageState(await state(gameId,{view:'stage'}),args);
    return state(gameId,{view:args.view});
  });
  async function generateQuests(gameId,args={}){
    const head=await assertWritable(gameId,args),variables=validVariables(await readVariables(gameId,head)),world=variables.stat_data.宝可梦;
    const context=npcQuests.generationContext(world);
    if(!context.eligible)throw Error('请在城镇中、完成当前遭遇后询问委托；当地委托名额也可能已满。');
    if(world.委托?.上次生成故事轮次===head.turn)return state(gameId);
    const list=npcQuests.localGeneratedCandidates(world,{storyTurn:head.turn});
    variables.stat_data.宝可梦=npcQuests.addGeneratedOffers(world,list,{storyTurn:head.turn});
    variables.stat_data.宝可梦.委托.上次生成故事轮次=head.turn;
    variables.stat_data.宝可梦.剧情.委托发布={npcName:context.npc.name,npcId:context.npc.id,turn:head.turn,text:list.map(item=>item.title+'：'+item.description).join('\n')};
    validVariables(variables);await assertWritable(gameId,{turn:head.turn,textVersion:head.textVersion});
    await writeVariables({gameId,turn:head.turn,textVersion:head.textVersion,variables});return state(gameId);
  }
  register('quest-generate',generateQuests);
  if(typeof T.turnSection==='function')T.turnSection({name:'pokemon-kanto-line-expression',position:'after',text:()=>'【本轮逐句表情】已登记人物每句 @bubble 台词的第三栏都填写本人 Variants 里的表情。结合说话人自己的动作和语气：带笑用开心，跃跃欲试用兴奋，明确不认输或认真迎战用坚定，担心用紧张，意外用惊讶。真正平静时用平静。台词提到别人的情绪时仍按说话人表情填写。动作另段；未登记说话人按宿主空栏规则。'});
  if (typeof T.promptSection === 'function') T.promptSection({ name: 'pokemon-kanto-rules', text:
    '关都宝可梦数值只以本插件MVU和战斗结算为准。正文只写剧情，不生成<活动选择>、活动选项列表或菜单；并在合适位置单独写可见入口【进入本轮战斗】；不要输出敌方队伍模板、可执行JSON或数值结算指令。不要总结战果到输入框；战斗结果已经保存在MVU。不要自行增减HP、PP、物品、经验、努力值、金钱或徽章。玩家用自然语言选择初始御三家时，后台插件按玩家原始输入更新MVU。' });

  const observationContext = mon => { const value=wildObservation.context(mon); return value ? {初遇片段:value} : {}; };

  async function readNarrativeWorld(gameId,turn){
    let entry=await T.getTurn({gameId,turn});
    if(!entry?.variables?.stat_data?.宝可梦&&turn>1)entry=await T.getTurn({gameId,turn:turn-1});
    let variables=entry?.variables;
    if(officialMvu&&variables?.stat_data?.宝可梦?.战斗?.状态==='active'){
      const saved=await T.readTurnData({gameId,turn});
      if(saved?.data?.schema===3)variables=selectJournal(saved.data,variables)?.workingVariables||variables;
    }
    return variables?.stat_data?.宝可梦;
  }

  function narrativeWorld(gameId,turn,signal){
    if(!signal)return readNarrativeWorld(gameId,turn);
    const key=`${gameId}:${turn}`;
    const pending=narrativeReads.get(signal);
    if(pending?.key===key)return pending.world;
    const world=readNarrativeWorld(gameId,turn).finally(()=>{
      if(narrativeReads.get(signal)?.world===world)narrativeReads.delete(signal);
    });
    narrativeReads.set(signal,{key,world});
    return world;
  }

  function narrativePlan(world,input,storyTurn){
    const encounter=starterConfig.encounterChoice(input);
    if(encounter&&!world.剧情?.初始御三家已选)return {action:'starter',payload:{id:encounter.id}};
    const queued=world.剧情?.待执行行动;
    if(queued&&String(queued.playerText).trim()===String(input||'').trim())return queued;
    const opening=typeof input==='string'&&require('./free-opening.cjs').interpret(world,input);
    return opening?{action:opening.id,payload:opening.payload,playerText:opening.label}:parseStoryIntent(input,world,{locations:storyLocations,catalog,storyTurn});
  }

  if (typeof T.turnSection === 'function') T.turnSection({ name: 'pokemon-kanto-mvu-context', text: async ({ gameId, turn, input, signal }) => {
    try {
      if (typeof input === 'string') playerInputs.set(`${gameId}:${turn}`, input);
      let world=await narrativeWorld(gameId,turn,signal);
      if (!world) return '';
      const openingProfile=require('./opening-profile.cjs');
      const openingSetting=openingProfile.parse(world,input);
      if(openingSetting)return openingProfile.narrative(openingSetting);
      const profile=world.角色创建?.已登记===true?require('./creator.cjs').profileText(world)+'\n':'';
      const workshop=require('./workshop-actions.cjs');
      const study=workshop.intent(world,input);
      if(study)return profile+'【本轮研习】'+workshop.preview(world,study);
      const opening=starterConfig.encounterChoice(input);
      if(opening&&!world.剧情?.初始御三家已选){
        const name=({1:'妙蛙种子',4:'小火龙',7:'杰尼龟'})[opening.id];
        return profile+'【这次初遇】玩家选择了'+name+'，结算后会成为同行伙伴。玩家本轮输入的初遇手记是场景与性格依据。写出它对眼前动作的回应，把下一步留给玩家。';
      }
      const focus=companion.pending(world,input);
      if(focus)return profile+companion.context(world,focus);
      if(officialMvu)world={...world,任务:mvu.projectTaskRows(world,{directorOnly:false})};
      const party = world.队伍.map(mon => ({ uid: mon.uid, 图鉴编号: mon.图鉴编号, 昵称: mon.昵称, ...(mon.初遇手记?{初遇手记:mon.初遇手记}:{}), ...observationContext(mon), ...require('./journey-memory.cjs').context(mon),
        等级: mon.等级, 经验: mon.经验, HP: `${mon.当前HP}/${mon.能力值.hp}`, 状态: mon.状态 || '正常',
        性格: mon.性格, 特性: mon.自创特性?.name||mon.特性, 闪光:mon.闪光===true, 个体值: mon.个体值, 努力值: mon.努力值, 能力值: mon.能力值,
        招式: mon.招式.map(move => ({ id: move.id, ...(move.自由研习?{名称:catalog.moves[move.id]?.name,来源:'自由研习'}:{}), ...(move.自创?{名称:move.自创.name,效果:move.自创.effect}:{}), pp: `${move.PP}/${move.PP上限}` })),
        ...(mon.待进化?.length?{待确认进化:mon.待进化.map(row=>({id:row.id,kind:row.kind||'level',from:row.from,to:row.to}))}:{}),
        ...(mon.连线回送?{连线回送:{id:mon.连线回送.id,from:mon.连线回送.from,to:mon.连线回送.to,item:mon.连线回送.item,status:mon.连线回送.status}}:{}) }));
      const session = sessions.get(gameId);
      const battle = session && !session.record.battle.ended ? await snapshotWithoutConsuming(session) : null;
      const encounter = world.遭遇 ? { 类型: world.遭遇.类型, 训练家: world.遭遇.训练家,
        道馆: world.遭遇.道馆, 队伍: world.遭遇.队伍.map(mon => ({ uid:mon.uid, 图鉴编号: mon.图鉴编号, 闪光:mon.闪光===true, ...observationContext(mon),
          昵称: mon.昵称, 等级: mon.等级, HP: `${mon.当前HP}/${mon.能力值.hp}`, 状态: mon.状态 || '正常' })) } : null;
      const selected = parseStarter(input);
      const planned=narrativePlan(world,input,turn);
      const focusIds=[...new Set([
        planned?.payload?.questId,planned?.payload?.deepQuestId,planned?.payload?.eventId,
        world.剧情?.对话互动?.focus?.id,
        ...(world.任务||[]).filter(task=>['进行中','可交付'].includes(task.状态)).map(task=>task.questId||task.id?.replace(/^deep-quest:/u,'')),
      ].filter(Boolean))].slice(0,8);
      const summary = { 轮次: turn, 准备行动:planned?{action:planned.action,payload:planned.payload,reason:planned.reason,playerText:String(planned.playerText||'').slice(0,480)}:null,最近行动:world.剧情?.最近行动?{action:world.剧情.最近行动.action,turn:world.剧情.最近行动.turn}:null,行动提示:planned?.reason||world.剧情?.行动提示||'',训练家: world.训练家, 地图: world.地图, 队伍: party,
        世界书定位:{location:world.地图.节点,focusIds},
        ...(world.手机?.pinned?{手机会面计划:world.手机.pinned}:{}),
        电脑数量: world.电脑.length, 背包:{...world.背包,物品:Object.fromEntries(Object.entries(world.背包.物品).filter(([,count])=>count>0))}, 城市服务:{游戏厅:world.城市设施?.gameCorner,百货:{楼层:world.城市设施?.departmentStore?.floor,屋顶兑换:world.城市设施?.departmentStore?.traded},狩猎:world.城市设施?.safari,场地进度:world.剧情?.场地服务}, 任务:(world.任务||[]).map(task=>({id:task.id,标题:task.标题||task.name,状态:task.状态,进度:task.进度,目标:task.目标})), 当前遭遇: encounter, 幻兽委托:mythicalQuests.narrative(world,input),
        战斗结算: {状态:world.战斗.状态,结果:world.战斗.结果,摘要:world.战斗.摘要,奖励:world.战斗.奖励}, battle: battle ? { turn: battle.turn, request: battle.request,
          sides: battle.sides.map(side => ({ name: side.name, team: side.team.map(mon => ({ id: mon.id,
            uid: mon.uid, hp: mon.hp, maxhp: mon.maxhp, status: mon.status, active: mon.active, fainted: mon.fainted })) })) } : null };
      const studyRule=/招式|特性|技能|研习|练习|学会|学习|吸收/u.test(input)?
        '自由研习'+(world.设置?.freeStudy===true?'已开启，可跨物种习得第三世代的已有招式与特性。':'关闭中。图鉴招式速学及跨物种特性需先在自创页开启，条件不足只写练习经过。')+
        '仅当玩家明确要求研习并且剧情成功，另起一行写【研习成果】我让伙伴昵称学会招式「已有招式名」，或【研习成果】我为伙伴昵称创造招式「新招式名」，或【研习成果】我让伙伴昵称获得特性「特性名」。伙伴与名称沿用玩家原话。满四招且玩家未指定替换时只能记下待装备。':'';
      const soloRule=world.队伍.length?'':'此时玩家独自旅行，可以沿已开放道路前进、观察和交谈。不要凭空安排任何伙伴或强制进入战斗。';
      return (profile+'【关都宝可梦权威状态】以下已是本轮最新MVU只读快照；资料齐全时直接续写，不再调用 tavern_read_variables 复读战斗或地图，仅缺失相关字段时定向查询。插件负责本轮遭遇、战斗和结算。玩家准备行动由后台在本轮叙事完成后执行；初遇手记是玩家给这位伙伴写的设定。本轮从手记中的地点、动作与性格接着演，让伙伴作出具体回应并留给玩家接话；后续相处延用它的习惯。请先写路程、人物交流和遭遇铺垫，让动作自然衔接，不要跳过过渡直接宣布传送或战斗胜利。城市交谈不强行生成战斗。玩家明确遭遇某只普通关都精灵时必须保留指定物种、闪光和个体值（如6V表示六项31），不得叙述为普通或随机更换，剧情指定遭遇与原版随机野生表分开；传说仍需对应地点与事件。前往地点以插件校验结果为准，在对手现身时单独写【进入本轮战斗】，然后交给玩家操作；不要替玩家出招。不要输出敌方模板、精灵JSON或任何自行结算的数值变化。玩家初始御三家选择：' + (selected ? `玩家原始输入选择了${({1:'妙蛙种子',4:'小火龙',7:'杰尼龟'})[selected]}，插件会将其写入MVU。` : '暂无明确选择。') + '战斗中的HP、PP、背包、收服和奖励已经由插件结算，不要再次扣除。省略资料只表示未展开，不代表数量为零或能力不存在；相关道具列出实际持有数量和用途，按目录解释，不编造效果。'+soloRule+studyRule+'\n' + serializeContext(summary,7000,input)+companion.recalled(world,input));
    } catch { return ''; }
  } });

  if(typeof T.turnSection==='function')T.turnSection({name:'pokemon-kanto-story-director',text:async({gameId,turn,input,signal})=>{
    try{
      let world=await narrativeWorld(gameId,turn,signal);
      if(world&&require('./opening-profile.cjs').parse(world,input))return '';
      if(world&&!world.剧情?.初始御三家已选&&starterConfig.encounterChoice(input)){
        return '沿用宿主的原生对白格式，从玩家写的地点和当下动作开始。把性格或习惯化成伙伴可以看见、听见的一个具体反应，给玩家留下接近或接话的空间。初遇允许作为回忆展开，研究所是旅程的登记地点。等玩家自己决定何时回应小茂的邀战。';
      }
      if(world&&companion.pending(world,input))return '玩家正在和选定的同行伙伴相处。承接上一句留下的动作、距离和现场变化。伙伴可以主动靠近、犹豫、拒绝或回敬；用它自己的动作和叫声让玩家看见。玩家说起目的地或比试时先听懂语气。留给玩家下一步，不代说、不自动转场或开战。初遇和过去的片段只在眼前情境呼应时自然带出。';
      if(officialMvu&&world)world={...world,任务:mvu.projectTaskRows(world,{directorOnly:true})};
      return world?director.prompt(world,narrativePlan(world,input,turn),input,turn).slice(0,8000):'';
    }catch{return '';}
  }});

  if (typeof T.settlementSection === 'function') T.settlementSection({ name: 'pokemon-kanto-settlement', text:
    '关都宝可梦MVU由宿主插件和本地战斗引擎权威维护。不要生成、修改或返回敌方队伍模板或JSON，也不要自行改写HP、PP、招式、道具、经验、努力值、金钱或徽章。结算说明只用于叙事，不负责宝可梦数据变化。本轮新出现合法对战或玩家明确准备开打时才写【进入本轮战斗】；已存在的野生遭遇继续交流时不重复写战斗入口。' });

  function settleTurnSnapshot(payload,authorizedTask=false) {
    if (!payload || typeof payload.gameId !== 'string' || !Number.isSafeInteger(payload.turn) ||
        typeof payload.textVersion !== 'string' || !payload.textVersion) return;
    queue.invalidate(payload.gameId);
    const battleState=payload.variables?.stat_data?.宝可梦?.战斗?.状态;
    // The official provider already committed this turn. Without a simulator
    // to carry or release, the after-task has no remaining game work.
    if(officialMvu&&(battleState==='finished'||battleState==='pending')&&!sessions.has(payload.gameId))return;
    return enqueue(payload.gameId, async () => {
      const current = await currentHead(payload.gameId);
      if (current.turn !== payload.turn || current.textVersion !== payload.textVersion || (!authorizedTask&&current.busy) || current.settled === false) return;
      const key = ticketKey(current);
      if (settled.get(payload.gameId) === key) return;
      if(authorizedTask&&typeof T.getCard==='function'&&!isAssetCard(await T.getCard({gameId:payload.gameId})))return;
      if(authorizedTask&&!officialMvu){
        const saved=await ensureLocalSnapshot(payload.gameId,current,{signal:payload.signal});
        if(saved)payload={...payload,variables:saved};
      }
      const localReceipt=payload.variables?.stat_data?.宝可梦?.剧情?.本地结算回执;
      // API v4 owns variable validation and atomic commit. The after-task may
      // carry the simulator save, but must never replay or replace MVU state.
      const localCommitted=officialMvu||publicAfterSettlement&&localReceipt?.故事轮次===current.turn&&localReceipt?.正文版本===current.textVersion;
      // The provider already normalized, validated and committed this snapshot.
      // With no live simulator to carry, the after-task only releases the old
      // session; rebuilding the whole save here repeats the completed work.
      const committedWorld=payload.variables?.stat_data?.宝可梦;
      if(localCommitted&&isObject(committedWorld)&&committedWorld.战斗?.状态!=='active'){
        settled.set(payload.gameId,key);sessions.delete(payload.gameId);return;
      }
      const useCommitted=localCommitted&&isObject(committedWorld);
      let variables = useCommitted
        ? payload.variables
        : recalculateDerived(initialVariables(payload.variables,current.turn),{inPlace:true});
      const world = variables.stat_data?.['宝可梦'];
      if(!useCommitted)validateMvu(variables);
      if (!localCommitted&&JSON.stringify(payload.variables) !== JSON.stringify(variables)) {
        await writeVariables({ gameId: payload.gameId, turn: current.turn,
          textVersion: current.textVersion, variables });
      }
      if (world?.战斗?.状态 === 'active') {
        const battleRound = world.战斗.轮次;
        let active = sessions.get(payload.gameId);
        if(officialMvu)active=await loadSession(payload.gameId,current,variables);
        else if (!active || active.workingVariables || active.record.encounterRound !== battleRound || active.record.battle.ended) {
          const latest = await T.readTurnData({ gameId: payload.gameId, turn: current.turn });
          const saved = [2,3].includes(latest?.data?.schema) ? selectJournal(latest.data,variables) : latest?.data;
          if (saved?.encounterRound === battleRound && saved.textVersion === latest.textVersion) active = restoreSession(saved);
          else active = null;
        }
        // A new story turn cannot silently replace an unfinished simulator.
        // Carry its existing request and transcript forward on the new turn's
        // version so players can finish the same fight before another spawns.
        if (active && active.record.encounterRound === battleRound && !active.record.battle.ended &&
            active.mvuFingerprint && active.mvuFingerprint === battleFingerprint(variables)) {
          active.turn = current.turn;
          active.textVersion = current.textVersion;
          active.dirty = false;
          sessions.set(payload.gameId, active);
          await saveSession(payload.gameId, current, active, variables);
        }
        const freshHead = await currentHead(payload.gameId);
        if (freshHead.turn !== current.turn || freshHead.textVersion !== current.textVersion || (!authorizedTask&&freshHead.busy)) return;
        settled.set(payload.gameId, key);
        return;
      }
      if(localCommitted){settled.set(payload.gameId,key);sessions.delete(payload.gameId);return;}
      const input = await currentPlayerInput(payload.gameId, current.turn);
      const selectedStarter = starterConfig.parseChoice(input);
      variables=await reconcileStory(payload.gameId,current,variables,payload.text);
      const afterAction=variables.stat_data?.['宝可梦'];
      if (selectedStarter && afterAction?.地图?.节点 === 'pallet' && afterAction?.战斗?.状态 === 'pending' && !afterAction?.剧情?.初始御三家已选) {
        variables = chooseStarter(variables, selectedStarter.id, selectedStarter.options);
      }
      validVariables(variables);
      const freshHead = await currentHead(payload.gameId);
      if (freshHead.turn !== current.turn || freshHead.textVersion !== current.textVersion || (!authorizedTask&&freshHead.busy)) return;
      const stored = await readVariables(payload.gameId, current);
      if (JSON.stringify(stored) !== JSON.stringify(variables)) {
        await writeVariables({ gameId: payload.gameId, turn: current.turn, textVersion: current.textVersion, variables });
      }
      if(variables.stat_data.宝可梦.剧情?.最近行动?.action==='quest-inquire'){try{await generateQuests(payload.gameId,{turn:current.turn,textVersion:current.textVersion});}catch(error){const hint=variables.stat_data.宝可梦;hint.剧情.行动提示='委托暂未生成：'+String(error.message).slice(0,150);await writeVariables({gameId:payload.gameId,turn:current.turn,textVersion:current.textVersion,variables});}}
      settled.set(payload.gameId, key);
      // A settled story version starts with a new MVU encounter and never
      // inherits the previous turn's simulator or action sequence.
      sessions.delete(payload.gameId);
    });
  }

  if(officialMvu)T.onTurnSettled(payload=>settleTurnSnapshot(payload));
  else if(publicAfterSettlement){
    T.settlementTask({name:'pokemon-mvu-sync',title:'宝可梦后台结算',phase:'after',run:payload=>settleTurnSnapshot(payload,true)});
    if(!officialMvu&&typeof T.manualTask==='function')T.manualTask({name:'pokemon-mvu-repair',title:'同步本轮宝可梦状态',description:'用当前回合的输入和正文恢复尚未写入的宝可梦状态，不调用模型、不重复结算。',run:payload=>settleTurnSnapshot(payload,true)});
  }else T.onTurnSettled(payload=>settleTurnSnapshot(payload));

  function clearGameState({gameId}={}){
    if(typeof gameId!=='string')return;
    sessions.delete(gameId);
    settled.delete(gameId);
    queue.invalidate(gameId);
    for(const key of playerInputs.keys())if(key.startsWith(gameId+':'))playerInputs.delete(key);
  }
  if(typeof T.onTimelineChanged==='function')T.onTimelineChanged(clearGameState);
  if(typeof T.onGameRemoved==='function')T.onGameRemoved(clearGameState);
}

const __hostInternals = { serializeSession, restoreSession, initialVariables, battleFingerprint, CHANNEL };




return {apply,mediaPackFor,mediaCss,buildTrainerCastEntries,trainerCastEntriesForGame,__hostInternals};
}
module.exports={createRuntime};
