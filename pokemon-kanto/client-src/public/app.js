(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const els = {
    connection: $('connectionText'), connectionWrap: document.querySelector('.connection'),
    team: $('teamSlots'), teamCount: $('partyCount'), dexSearch: $('dexSearch'), dexResults: $('dexResults'),
    sound: $('soundToggle'), soundLabel: $('soundLabel'), focusHeader: $('focusHeader'), focusBattle: $('focusBattle'), returnStage: $('returnStageButton'), speed: $('animationSpeed'), speedAction: $('animationSpeedAction'), reduceEffects: $('reduceEffects'), log: $('battleLog'), logCounter: $('logCounter'), stage: $('arena'), arenaBackdrop: $('arenaBackdrop'), effectLayer: $('effectLayer'),
    message: $('battleMessage'), counter: $('eventCounter'), mode: $('battleModeLabel'), turn: $('turnLabel'), weather: $('weatherLabel'),
    locationEyebrow: $('locationEyebrow'), trainerSummary: $('trainerSummary'), trainer: $('trainerName'), badges: $('badgeCount'), money: $('moneyText'),
    foeName: $('foeName'), foeLevel: $('foeLevel'), foeHp: $('foeHpBar'), foeHpText: $('foeHpText'), foeSprite: $('foeSprite'), foeCondition: $('foeCondition'), foeBoosts: $('foeBoosts'),
    playerName: $('playerName'), playerLevel: $('playerLevel'), playerHp: $('playerHpBar'), playerHpText: $('playerHpText'), playerSprite: $('playerSprite'), playerCondition: $('playerCondition'), playerBoosts: $('playerBoosts'),
    moves: $('moveGrid'), actionTitle: $('actionTitle'), actionHint: $('actionHint'), switch: $('switchButton'), switchTray: $('switchTray'),
    potion: $('potionButton'), potionCount: $('potionCount'), capture: $('captureButton'), ballCount: $('ballCount'), run: $('runButton'),
    start: $('startBattleButton'), next: $('nextRoundButton'), story: $('storyButton'), storyCopy: $('storyCopy'), roundSummary: $('roundSummary'), inventory: $('inventoryList'), keyItems: $('keyItems'), pcList: $('pcList'), pcCount: $('pcCount'),
    starterPicker: $('starterPicker'), starterOptions: $('starterOptions'), center: $('centerCard'), centerName: $('centerName'), heal: $('healButton'), buyPotion: $('buyPotionButton'), buyBall: $('buyBallButton'),
    starterTitle: $('starterPickerTitle'), starterHint: $('starterChoiceHint'), backStory: $('backStoryButton'), showMvu: $('showMvuButton'), storyScene: $('storyScene'), sceneArt: $('sceneArt'), sceneBackground: $('sceneBackground'), sceneLocation: $('sceneLocation'), sceneRole: $('sceneRole'), sceneText: $('sceneText'), sceneOutcome: $('sceneOutcome'), npcSprite: $('npcSprite'), npcFallback: $('npcFallback'), npcName: $('npcName'), npcRole: $('npcRole'),
    mvuIndicator: $('mvuStateIndicator'), mvuSummary: $('mvuStateSummary'), mvuJson: $('mvuJson'), downloadMvu: $('downloadMvu'), errorPanel: $('errorPanel'), errorText: $('errorText'), retry: $('retryButton'),
    mapSvg: $('mapSvg'), mapTitle: $('mapTitle'), mapCurrent: $('mapCurrent'), mapNote: $('mapNote'), rules: $('rulesNote'), toast: $('toast'),
    hudTrainerName: $('hudTrainerName'), hudMoney: $('hudMoney'), hudBadges: $('hudBadges'), hudLocation: $('hudLocation'), hudProgression: $('hudProgression'), hudTabs: $('hudTabs'), shopItems: $('shopItems'), shopCount: $('shopCount'), shopReturn: $('shopReturnStory'), shopServices: document.querySelector('.service-buttons'), shopQuantity: document.querySelector('.shop-quantity'), tasksList: $('tasksList'), levelCap: $('levelCapBadge'), partySummary: $('partySummary'),
    battleCommandBar: $('battleCommandBar'), battleBagPanel: $('battleBagPanel'), battleBagItems: $('battleBagItems'), battleBagNote: $('battleBagNote'), battleItemConfirm: $('battleItemConfirm'), battleItemTarget: $('battleItemTarget'), battleItemTargetLabel: $('battleItemTargetLabel'), battleItemMove: $('battleItemMove'), battleItemMoveLabel: $('battleItemMoveLabel'), battleItemUse: $('battleItemUse'), battleItemCancel: $('battleItemCancel'), battlePokemonPanel: $('battlePokemonPanel'), battleRunPanel: $('battleRunPanel'), musicResume: $('battleMusicResume'),
    doubleActives: $('doubleActives'), cosmeticPanel: $('cosmeticsPanel'), cosmeticDisclosure: $('cosmeticDisclosure'), classicServices: $('classicServicesPanel'), rocketEvents: $('rocketEventsPanel'), difficulty: $('difficulty'), difficultyNote: $('difficultyNote'), bossTier: $('bossTier'), battleMode: $('battleMode'), battleModeReason: $('battleModeReason'), battleRules: $('battleRules'), battleRulesNote: $('battleRulesNote'), battleLineup: $('battleLineup'), battleBagRules: $('battleBagRules')
  };
  const params = new URLSearchParams(window.__KANTO_EMBED__?.query || location.search);
  const embedded = window.parent !== window;
  let useBridge = params.get('mvu') === '1' && embedded;
  const stageMode = params.get('stage') === '1';
  const battleOverlay = params.get('battle') === '1';
  const rosterMode = params.get('roster') === '1';
  const nativeMode = params.get('native') === '1';
  const bridgeNonce = params.get('bridge') || '';
  if (stageMode) document.body.classList.add('stage-mode');
  if (battleOverlay) document.body.classList.add('battle-overlay');
  if (rosterMode) document.body.classList.add('roster-mode');
  if (nativeMode) document.body.classList.add('native-mode','journey-modern');
  if (nativeMode&&embedded) els.hudTabs?.querySelector('[data-hud-tab=tasks]')?.remove();
  if (rosterMode && !embedded) {
    const home = document.querySelector('.brand');
    home.href = './'; home.title = '返回剧情与战斗';
  }
  const initialHudTab = ({ party: 'team', team: 'team', bag: 'bag', quests: 'tasks', tasks: 'tasks', shop: 'shop', map: 'map', cosmetics:'bag' })[params.get('tab')] || 'team';
  if(params.get('tab')==='cosmetics' && els.cosmeticDisclosure){els.cosmeticDisclosure.open=true;document.body.classList.add('cosmetics-focus');}
  const state = { bagTargetUid:params.get('target')||'', world: null, locations: [], items: {}, shop: null, progression: null, classicServices:null, cosmetics:null, rocketEvents:[], battleSettings:{bossTier:'auto',battleMode:'mixed'}, partyDisclosure:{}, partyTabs:{}, bagDisclosure:{}, cosmeticTargetUid:'',cosmeticRenderKey:'', cosmeticAuras:new Map(), cosmeticAnchors:new Map(), activeCosmeticUids:new Map(), cosmeticBattleId:'', shinyEntryAnchors:new Map(), shinyEntrySeen:new Set(), battle: null, battleBaseline: [], growthSeenBattleId: '', presentation: null, stageBeat: null, cinematicBattleId: '', importantBattleId:'', importantBattleController:null, skipImportantBattleUpdate:false, cinematicNode: null, cinematicTimer: 0, cinematicMoments: new Set(), initialized: false, retryAction: null, dex: null, species: [], moves: {}, types: {}, busy: false, muted: false, reducedEffects: false, battleFocus: false, animationSpeed: 1, boosts: { player: {}, foe: {} }, eventLog: [], starterChosen: false, selectedBattleItem: null, battleActionTab: 'moves', hudTab: initialHudTab, pending: new Map(), serial: 0, toastTimer: 0, mapZoom:1,mapX:0,mapY:0,mapGesture:null };
  const tacticalStates = { player: new Set(), foe: new Set() };
  const protectTimers = { player: null, foe: null };
  function clearProtectTimer(side) { if (protectTimers[side] !== null) clearTimeout(protectTimers[side]); protectTimers[side] = null; }
  let currentWeatherKey = null;
  document.body.dataset.hudTab = state.hudTab;
  const presentationWaiters = new Set();
  const fxLiveNodes = new Set(), fxCleanupTimers = new Set(), fxSpawnTimes = [];
  const FX_NODE_LIMIT = 48, FX_RATE_LIMIT = 96;
  const sourceAudioWaitMs = nativeMode ? 220 : 1800;
  function wait(ms) { return waitReal(Math.min(900,ms)/state.animationSpeed); }
  function waitReal(ms) {
    if(state.fastForward)return Promise.resolve();
    return new Promise(resolve=>{let timer;const finish=()=>{clearTimeout(timer);presentationWaiters.delete(finish);resolve();};presentationWaiters.add(finish);timer=setTimeout(finish,Math.max(0,ms));});
  }
  const statList = [['hp', 'HP'], ['atk', '攻'], ['def', '防'], ['spa', '特攻'], ['spd', '特防'], ['spe', '速']];
  const itemLabels = { potion: '伤药', pokeball: '精灵球', ball: '精灵球', antidote: '解毒药', paralyzeheal: '解麻药', burnheal: '灼伤药', awakening: '解眠药', iceheal: '解冻药', fullheal: '万灵药', revive: '活力碎片', ether: 'PP单项小补剂', maxether: 'PP多项小补剂', rarecandy: '神奇糖果', charcoal:'木炭', leftovers:'吃剩的东西', shellbell:'贝壳之铃', oranberry:'橙橙果', sitrusberry:'文柚果', whiteherb:'白色香草', mentalherb:'心灵香草', choiceband:'专爱头带' };
  const typeFallbacks = { Grass: '草', Poison: '毒', Fire: '火', Water: '水', Electric: '电', Ice: '冰', Psychic: '超能力', Ghost: '幽灵', Normal: '一般', Fighting: '格斗', Flying: '飞行', Ground: '地面', Rock: '岩石', Bug: '虫', Steel: '钢', Dragon: '龙', Dark: '恶' };
  const weatherNames = { none: '无', raindance: '下雨', sunnyday: '晴天', sandstorm: '沙暴', hail: '冰雹' };
  const statusNames = { brn: '灼伤', psn: '中毒', tox: '剧毒', par: '麻痹', slp: '睡眠', frz: '冰冻' };
  let evolutionStonesBySpecies = {};
  let bridgePort = null, bridgeReady = false, bridgeFallback = false, bootstrapEpoch = 0;
  const bridgeWaiters = [];

  function waitForBridge(signal) {
    if(signal?.aborted)return Promise.reject(abortError());
    if (!useBridge || bridgeFallback || (bridgeReady && bridgePort)) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const waiter = { resolve:()=>finish(resolve), timer: 0 };
      const onAbort=()=>finish(reject,abortError());
      function finish(callback, value) {
        clearTimeout(waiter.timer);signal?.removeEventListener('abort',onAbort);
        const index=bridgeWaiters.indexOf(waiter);if(index>=0)bridgeWaiters.splice(index,1);
        callback(value);
      }
      waiter.timer = setTimeout(() => finish(reject,new Error('DSH 消息通道尚未就绪，请重试连接。')),8000);
      bridgeWaiters.push(waiter);signal?.addEventListener('abort',onAbort,{once:true});
      if(signal?.aborted)onAbort();
    });
  }
  function resolveBridgeReady() {
    bridgeReady = true;
    while (bridgeWaiters.length) bridgeWaiters[0].resolve();
  }
  // 通道握手失败不是致命错误：父页面同时监听窗口消息，退回它仍能应答。
  async function ensureTransport(signal) {
    if(window.__KANTO_NATIVE_TRANSPORT__)return true;
    if (!useBridge || bridgeFallback) return true;
    try { await waitForBridge(signal); }
    catch (error) {
      if(signal?.aborted)throw abortError();
      bridgeFallback = true; bridgeReady = false; bridgePort = null;
    }
    return true;
  }
  function sendBridgeMessage(message) {
    const payload = { channel: 'kanto-mvu', bridge: bridgeNonce, ...message };
    if(window.__KANTO_NATIVE_TRANSPORT__){window.__KANTO_NATIVE_TRANSPORT__.emit(payload);return;}
    if (useBridge && !bridgeFallback) {
      if (!bridgeReady || !bridgePort) throw new Error('DSH 消息通道尚未就绪，请重试。');
      bridgePort.postMessage(payload); return;
    }
    if (embedded) window.parent.postMessage(payload, '*');
  }

  function toast(text) {
    els.toast.textContent = String(text || '操作失败。'); els.toast.classList.add('show');
    clearTimeout(state.toastTimer); state.toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2800);
  }
  function setBattleFocus(active) {
    const entering=active&&!state.battleFocus;
    state.battleFocus = Boolean(active); document.body.classList.toggle('battle-focus', state.battleFocus);
    if(!active){state.sourceAnimationController?.abort();state.sourceAnimationController=null;}
    if(entering&&!rosterMode&&!state.reducedEffects){
      // Read the source data while the battle entrance and turn request are loading.
      void Promise.allSettled([window.KantoFrlgAnimation?.load?.(),window.KantoFrlgSeAudio?.load?.()]);
    }
    if (!active) state.camera?.reset();
    window.KantoAudio?.battle(state.battle, state.world, Boolean(active));
    syncBattleMusicButton();
    [els.focusHeader, els.focusBattle].forEach(button => {
      button.setAttribute('aria-pressed', String(state.battleFocus));
      button.textContent = state.battleFocus ? '退出专注' : '专注战斗';
    });
  }
  function setAnimationSpeed(value) {
    state.animationSpeed = Math.max(1, Math.min(4, safeNum(value, 1)));
    const selected = String(state.animationSpeed);
    els.speed.value = selected; if (els.speedAction) els.speedAction.value = selected;
    document.body.style.setProperty('--battle-speed', selected);
    state.camera?.configure({speed:state.animationSpeed,reduced:state.reducedEffects});
    if(typeof nativeMode!=='undefined'&&nativeMode&&embedded)sendBridgeMessage({type:'presentation-change',speed:state.animationSpeed});
  }
  state.musicManaged=window.__KANTO_EMBED__?.musicManaged===true;
  if (state.musicManaged) $('musicToggle').hidden=true;
  function syncBattleMusicButton() {
    if (!els.musicResume) return;
    const status = window.KantoAudio?.status?.();
    const live = state.battleFocus && state.battle && !state.battle.ended;
    const button = els.musicResume;
    button.hidden = !live || !status || state.musicManaged;
    button.textContent = status?.needsGesture ? '播放战斗音乐' : status?.musicEnabled ? '音乐 开' : '音乐 关';
    button.setAttribute('aria-pressed', String(Boolean(status?.musicEnabled)));
    button.title = status?.needsGesture ? '点击继续播放战斗音乐' : '战斗音乐';
    button.dataset.playing = String(Boolean(status?.playing));
  }
  function showPersistentError(message, retryAction) {
    els.errorText.textContent = String(message || '操作失败，请重试。');
    state.retryAction = typeof retryAction === 'function' ? retryAction : null;
    els.retry.disabled = !state.retryAction; els.errorPanel.hidden = false;
  }
  function clearPersistentError() {
    els.errorPanel.hidden = true; els.errorText.textContent = ''; state.retryAction = null; els.retry.disabled = true;
  }
  function setMessage(text) {
    els.message.textContent = text || '';
    syncNativeBattleMessage();
    const commentary=$('turnCommentary');if(commentary)commentary.textContent=text||'';
    if(window.__KANTO_NATIVE_TRANSPORT__)sendBridgeMessage({type:'battle-message',text:els.message.closest('.dialogue')?.hidden?'':String(text||'')});
  }
  function needsReplacement(snapshot) {
    const force=snapshot?.request?.forceSwitch;
    return Array.isArray(force)?force.some(Boolean):force===true;
  }
  function syncNativeBattleMessage(snapshot=state.battle) {
    if(!nativeMode)return;
    const needed=state.presenting||state.busy||needsReplacement(snapshot)||els.errorPanel?.hidden===false;
    const dialogue=els.message.closest('.dialogue');if(dialogue)dialogue.hidden=!needed||!els.message.textContent;
    els.counter.hidden=true;
  }
  function safeNum(value, fallback = 0) { const n = Number(value); return Number.isFinite(n) ? n : fallback; }
  function first(object, keys, fallback = undefined) {
    if (!object) return fallback;
    for (const key of keys) if (object[key] !== undefined && object[key] !== null) return object[key];
    return fallback;
  }
  function mvuRoot(world) { return world?.宝可梦根 || world?.root || world; }
  function dexId(entry) {
    const raw = first(entry, ['图鉴编号', 'id', 'speciesId', 'pokemonId'], '');
    const match = String(raw).match(/\d+/); return match ? Number(match[0]) : 0;
  }
  const speciesIndex=new Map();
  function speciesById(id) { return speciesIndex.get(Number(id)); }
  const moveIndex=new Map();
  function moveById(id) {
    const key=String(id||'').toLowerCase();
    return Object.hasOwn(state.moves,key)?state.moves[key]:moveIndex.get(key);
  }
  function typeName(type) { return state.types[type] || typeFallbacks[type] || type || '一般'; }
  const gen3TypeChart = {
    Normal: { weak: [], resist: ['Rock','Steel'], immune: ['Ghost'] }, Fighting: { weak: ['Normal','Ice','Rock','Dark','Steel'], resist: ['Poison','Flying','Psychic','Bug'], immune: ['Ghost'] },
    Flying: { weak: ['Grass','Fighting','Bug'], resist: ['Electric','Rock','Steel'], immune: [] }, Poison: { weak: ['Grass'], resist: ['Poison','Ground','Rock','Ghost'], immune: ['Steel'] },
    Ground: { weak: ['Fire','Electric','Poison','Rock','Steel'], resist: ['Grass','Bug'], immune: ['Flying'] }, Rock: { weak: ['Fire','Ice','Flying','Bug'], resist: ['Fighting','Ground','Steel'], immune: [] },
    Bug: { weak: ['Grass','Psychic','Dark'], resist: ['Fire','Fighting','Poison','Flying','Ghost','Steel'], immune: [] }, Ghost: { weak: ['Psychic','Ghost'], resist: ['Dark','Steel'], immune: ['Normal'] },
    Steel: { weak: ['Ice','Rock'], resist: ['Fire','Water','Electric','Steel'], immune: [] }, Fire: { weak: ['Grass','Ice','Bug','Steel'], resist: ['Fire','Water','Rock','Dragon'], immune: [] },
    Water: { weak: ['Fire','Ground','Rock'], resist: ['Water','Grass','Dragon'], immune: [] }, Grass: { weak: ['Water','Ground','Rock'], resist: ['Fire','Grass','Poison','Flying','Bug','Dragon','Steel'], immune: [] },
    Electric: { weak: ['Water','Flying'], resist: ['Electric','Grass','Dragon'], immune: ['Ground'] }, Psychic: { weak: ['Fighting','Poison'], resist: ['Psychic','Steel'], immune: ['Dark'] },
    Ice: { weak: ['Grass','Ground','Flying','Dragon'], resist: ['Fire','Water','Ice','Steel'], immune: [] }, Dragon: { weak: ['Dragon'], resist: ['Steel'], immune: [] },
    Dark: { weak: ['Psychic','Ghost'], resist: ['Fighting','Dark','Steel'], immune: [] }
  };
  function typeMultiplier(move, defender) {
    const typeKey=Object.keys(typeFallbacks).find(key=>key.toLowerCase()===String(move?.type||'').toLowerCase());
    const chart=gen3TypeChart[typeKey];
    if(!chart||!defender?.types?.length)return null;
    return defender.types.reduce((product,type)=>{
      const key=Object.keys(typeFallbacks).find(name=>name.toLowerCase()===String(type).toLowerCase())||type;
      return product*(chart.immune.includes(key)?0:chart.weak.includes(key)?2:chart.resist.includes(key)?.5:1);
    },1);
  }
  function moveEffectiveness(move, defender) {
    if (String(move?.category).toLowerCase()==='status') return '变化招式';
    const value=typeMultiplier(move,defender);
    if(move.damageRule&&value!==0){
      if(move.damageRule==='ohko')return '一击必杀';
      if(move.damageRule==='level')return '按使用者等级扣血';
      return typeof move.damageRule==='number'?'固定 '+move.damageRule+' HP':'特殊伤害';
    }
    return value===null?'':value===0?'属性无效':value>1?'属性克制 ×'+value:value<1?'属性抵抗 ×'+value:'属性普通';
  }
  function moveBattleHint(move, attacker, defender, weather) {
    const category = String(move?.category || '').toLowerCase();
    const parts = [category === 'physical' ? '物理' : category === 'special' ? '特殊' : category === 'status' ? '变化' : ''];
    if (Number(move?.power)>0) parts.push('威力 '+move.power);
    if (move?.accuracy === true) parts.push('无命中检定');
    else if (Number.isFinite(Number(move?.accuracy)) && move.accuracy !== '' && move.accuracy != null) parts.push(`基础命中 ${move.accuracy}%`);
    if (Number.isFinite(Number(move?.priority)) && Number(move.priority) !== 0) parts.push(`先制度 ${Number(move.priority) > 0 ? '+' : ''}${Number(move.priority)}`);
    const type = String(move?.type || '').toLowerCase(), typeKey = Object.keys(typeFallbacks).find(key => key.toLowerCase() === type);
    if (category !== 'status' && !move.damageRule && typeKey && Array.isArray(attacker?.types) && attacker.types.some(value => String(value).toLowerCase() === type)) parts.push('本系加成');
    if (category !== 'status') {
      const multiplier = typeMultiplier(move,defender);
      if(move.damageRule&&multiplier!==0)parts.push(moveEffectiveness(move,defender));
      else if (multiplier!==null) {
        parts.push(multiplier === 0 ? '属性相性：无效' : multiplier > 1 ? `属性相性：${multiplier}×弱点` : multiplier < 1 ? `属性相性：${multiplier}×抗性` : '属性普通');
      }
    }
    if (weather && weather !== 'none') parts.push(`天气：${weatherName(weather)}`);
    return parts.filter(Boolean).join(' · ');
  }
  const VARIABLE_TAG = /<\s*\/?\s*(?:initvar|updatevariable|update|variableupdate|json_?patch|mvu-status)\b[^>]*>/i;
  const VARIABLE_PAYLOAD = /"strictSet"\s*:|\{\s*"\$meta"|"宝可梦"\s*:\s*\{/;
  // 变量协议块属于状态而不是台词：宿主若只剥了标签，JSON 内容会留在这里。
  function stripVariablePayload(value) {
    let text = String(value === undefined || value === null ? '' : value);
    if (!text) return '';
    text = text.replace(/<initvar\b[^>]*>[\s\S]*?<\/initvar>/gi, '')
      .replace(/<updatevariable\b[^>]*>[\s\S]*?<\/updatevariable>/gi, '');
    if (VARIABLE_PAYLOAD.test(text)) {
      const start = text.search(/\n?\s*\{\s*"(?:\$meta|宝可梦)"/);
      if (start >= 0) {
        const tail = text.slice(start);
        const end = Math.max(tail.lastIndexOf('}'), tail.lastIndexOf(']'));
        text = text.slice(0, start) + (end >= 0 ? tail.slice(end + 1) : '');
      }
    }
    return text.replace(/<\s*\/?\s*(?:initvar|updatevariable|update|variableupdate|json_?patch|mvu-status)\b[^>]*>/gi, '')
      .replace(/\n{3,}/g, '\n\n').trim();
  }
  /** 只是 JSON 结构的一行：旧宿主把初始化块拆成逐行台词时的兜底判断。 */
  function looksLikeJsonFragment(value) {
    const text = String(value === undefined || value === null ? '' : value).trim();
    if (!text || text.length > 120) return false;
    if (/^[{}\[\],]+\s*$/.test(text)) return true;
    if (/^"\$?[^"]*"\s*:/.test(text)) return true;
    if (/^[{[]\s*"/.test(text)) return true;
    if (/^(?:true|false|null)\s*,?$/.test(text)) return true;
    if (/^-?\d+(?:\.\d+)?\s*,?$/.test(text)) return true;
    if (/^"[^"]*"\s*,?$/.test(text)) return true;
    return false;
  }
  function safeStageText(value, fallback) {
    const raw = value && typeof value === 'object' ? JSON.stringify(value) : String(value || '');
    if (!raw.trim()) return fallback;
    if (/<dsh_battle\b/i.test(raw)) return '本轮遭遇已准备，点击进入战斗。';
    const text = stripVariablePayload(raw);
    if (!text) return fallback;
    if (text.startsWith('{') || text.startsWith('[')) {
      try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === 'object' && ('enemies' in parsed || 'enemy' in parsed || 'opponent' in parsed || 'battle' in parsed)) return '本轮遭遇已准备，点击进入战斗。';
      } catch (_) {
        if (/(?:"enemies"|"enemy"|<dsh_battle)/i.test(text)) return '本轮遭遇已准备，点击进入战斗。';
      }
    }
    return text;
  }
  // 素材（精灵图、背景、人物、音乐）放在人物卡的素材包里，插件只带代码；
  // 宿主把包的基址注入 __KANTO_ASSET_ROOT__（形如 ...&path=），本地试玩时退回同目录相对路径。
  const ASSET_ROOT = String(window.__KANTO_ASSET_ROOT__ || '').trim();
  function assetHref(path) {
    const relative = String(path || '').replace(/^\.?\//, '');
    if (!relative) return '';
    const shared = window.__KANTO_NATIVE_ASSET_ROOT__ && window.__KANTO_NATIVE_ASSETS__?.[relative];
    if (shared) return window.__KANTO_NATIVE_ASSET_ROOT__ + shared;
    return ASSET_ROOT ? ASSET_ROOT + relative : new URL('./' + relative, document.baseURI).href;
  }
  window.KantoAssets = { href: assetHref, root: ASSET_ROOT };
  const regionArtwork=document.querySelector('.map-art');
  if(regionArtwork){regionArtwork.loading='lazy';regionArtwork.onerror=()=>{regionArtwork.onerror=null;regionArtwork.src=assetHref('assets/maps/kanto-region.svg');};regionArtwork.src=assetHref('assets/maps/kanto-region-painted-v1.png');}
  const mapViewport = (() => {
    const wrap = document.querySelector('.map-wrap');
    const svg = els.mapSvg;
    if (!wrap || !svg || !regionArtwork) return null;
    let layer = wrap.querySelector('.map-panzoom-layer');
    if (!layer) {
      layer = document.createElement('div'); layer.className = 'map-panzoom-layer';
      wrap.insertBefore(layer, wrap.firstChild);
      layer.append(regionArtwork, svg);
    }
    let controls = wrap.querySelector('.map-panzoom-controls');
    if (!controls) {
      controls = document.createElement('div'); controls.className = 'map-panzoom-controls'; controls.setAttribute('aria-label', '地图缩放');
      for (const [label, title, delta] of [['−','缩小地图',-1],['＋','放大地图',1]]) {
        const button = document.createElement('button'); button.type = 'button'; button.textContent = label; button.title = title; button.setAttribute('aria-label', title);
        button.addEventListener('click', () => zoomMap(delta, wrap.clientWidth / 2, wrap.clientHeight / 2)); controls.appendChild(button);
      }
      const reset = document.createElement('button'); reset.type='button'; reset.textContent='重置'; reset.title='重置地图视图'; reset.addEventListener('click', resetMapView); controls.appendChild(reset);
      wrap.appendChild(controls);
      wrap.addEventListener('wheel', event => { event.preventDefault(); const rect=wrap.getBoundingClientRect(); zoomMap(event.deltaY < 0 ? 1 : -1,event.clientX-rect.left,event.clientY-rect.top); }, {passive:false});
      wrap.addEventListener('pointerdown', event => {
        if (event.button !== 0 || event.target.closest('.map-node,.map-panzoom-controls')) return;
        state.mapGesture={pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,x:state.mapX,y:state.mapY}; wrap.setPointerCapture(event.pointerId); wrap.classList.add('is-panning');
      });
      wrap.addEventListener('pointermove', event => {
        const g=state.mapGesture;
        if(!g||g.pointerId!==event.pointerId||state.mapZoom===1)return;
        state.mapX=g.x+event.clientX-g.startX;
        state.mapY=g.y+event.clientY-g.startY;
        scheduleMapTransform();
      });
      const end=event=>{if(state.mapGesture?.pointerId===event.pointerId){state.mapGesture=null;wrap.classList.remove('is-panning');}};
      wrap.addEventListener('pointerup',end);wrap.addEventListener('pointercancel',end);wrap.addEventListener('lostpointercapture',end);
    }
    const tabs = document.getElementById('mapRegionTabs');
    return {wrap,layer,tabs};
  })();
  let mapTransformFrame=null;
  function scheduleMapTransform(){
    if(mapTransformFrame!==null)return;
    mapTransformFrame=requestAnimationFrame(()=>{mapTransformFrame=null;applyMapTransform();});
  }
  function applyMapTransform(){
    if(!mapViewport)return;
    if(mapTransformFrame!==null){cancelAnimationFrame(mapTransformFrame);mapTransformFrame=null;}
    const {wrap,layer}=mapViewport,z=state.mapZoom,w=wrap.clientWidth,h=wrap.clientHeight;
    state.mapX=Math.max(w*(1-z),Math.min(0,state.mapX));
    state.mapY=Math.max(h*(1-z),Math.min(0,state.mapY));
    layer.style.transform=`translate(${state.mapX}px,${state.mapY}px) scale(${z})`;
  }
  function zoomMap(direction,x,y){if(!mapViewport)return;const before=state.mapZoom,after=Math.max(1,Math.min(3,before+(direction>0?.2:-.2)));if(after===before)return;const ratio=after/before;state.mapX=x-(x-state.mapX)*ratio;state.mapY=y-(y-state.mapY)*ratio;state.mapZoom=after;applyMapTransform();}
  function resetMapView(){state.mapZoom=1;state.mapX=0;state.mapY=0;applyMapTransform();}
  window.addEventListener('resize',scheduleMapTransform);
  function assetUrl(id, shiny = false, back = false) {
    return assetHref(`assets/pokemon/${shiny ? 'shiny/' : ''}${back ? 'back/' : ''}${encodeURIComponent(String(id))}.png`);
  }
  function isShiny(mon) { return mon?.闪光 === true || mon?.shiny === true; }
  function localResourceUrl(path) {
    const value = String(path || '').trim();
    if (!value || /^(?:https?:|data:|javascript:)/i.test(value)) return '';
    if (!/^(?:\.\/)?assets\//i.test(value) && !/^\/assets\//i.test(value)) return '';
    return assetHref(value.replace(/^\.?\//, ''));
  }

  const bootstrapAbort = new AbortController(), localReadTimeout = Symbol('local-read-timeout');
  const abortError = () => Object.assign(new Error('页面已关闭。'), { name: 'AbortError' });
  window.addEventListener('pagehide', () => bootstrapAbort.abort(), { once: true });
  function bridgeRequest(path, body, signal, overWindow) {
    if (signal?.aborted) return Promise.reject(abortError());
    const requestId = `kanto-${Date.now()}-${++state.serial}`;
    return new Promise((resolve, reject) => {
      let timer;
      const cleanup = () => { clearTimeout(timer); signal?.removeEventListener('abort', onAbort); state.pending.delete(requestId); };
      const onAbort = () => { cleanup(); reject(abortError()); };
      timer = setTimeout(() => { cleanup(); reject(Object.assign(new Error(overWindow?'人物卡没有回应，请刷新舞台后重试。':'人物卡响应超时，请检查 DSH 桥接状态。'),{code:'BRIDGE_TIMEOUT',[localReadTimeout]:true})); }, overWindow?20000:15000);
      state.pending.set(requestId, { resolve, reject, timer, cleanup });
      signal?.addEventListener('abort', onAbort, { once: true });
      if (signal?.aborted) { onAbort(); return; }
      try {
        const message={ channel: 'kanto-mvu', requestId, bridge: bridgeNonce, path, body };
        if(overWindow)window.parent.postMessage(message, '*'); else bridgePort.postMessage(message);
      } catch (error) { cleanup(); reject(new Error(error?.message || 'DSH 消息通道已断开，请重试。')); }
    });
  }
  async function api(path, options = {}) {
    const body = options.body ? JSON.parse(options.body) : {};
    if(window.__KANTO_NATIVE_TRANSPORT__){
      if(options.signal?.aborted)throw abortError();
      const result=await window.__KANTO_NATIVE_TRANSPORT__.request(path,body,options.signal);
      if(options.signal?.aborted)throw abortError();
      clearPersistentError();return result;
    }
    if (useBridge) {
      await ensureTransport(options.signal);
      if(options.signal?.aborted)throw abortError();
      return bridgeRequest(path, body, options.signal, bridgeFallback || !bridgePort);
    }
    if (embedded) return bridgeRequest(path, body, options.signal, true);
    let response;
    try {
      const url = new URL(path, window.location.origin);
      response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    } catch (error) { if(options.signal?.aborted)throw abortError(); if(error?.name==='TimeoutError')throw Object.assign(new Error('人物卡网络请求超时。'),{code:'NETWORK_TIMEOUT',[localReadTimeout]:true}); throw new Error('无法连接人物卡服务，请确认本地游戏与 MVU API 已启动。'); }
    let result; try { result = await response.json(); } catch (_) { result = {}; }
    if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : `请求失败（${response.status}），请稍后重试。`);
    clearPersistentError();
    return result;
  }
  const canBridgeFrlgRuntime=useBridge&&typeof window.__KANTO_SOURCE_ANIMATION_REVISION__==='string'&&/^[0-9a-f]{16}$/.test(window.__KANTO_SOURCE_ANIMATION_REVISION__)&&typeof window.__KANTO_RUNTIME_REVISION__==='string'&&/^[0-9a-f]{64}$/.test(window.__KANTO_RUNTIME_REVISION__);
  if(canBridgeFrlgRuntime)window.__KANTO_FRLG_RUNTIME_REQUEST__=()=>api('/api/frlg-runtime',{body:JSON.stringify({revision:window.__KANTO_SOURCE_ANIMATION_REVISION__,runtimeRevision:window.__KANTO_RUNTIME_REVISION__})});
  function handleBridgeMessage(data) {
    if (!data || data.channel !== 'kanto-mvu' || (bridgeNonce && String(data.bridge || '') !== bridgeNonce)) return;
    if(data.type==='battle-voice-unavailable'){voiceUnavailable();return;}
    if (data.type === 'audio-settings') {
      if(data.effects===false)stopLocalClip();
      if (typeof data.musicManaged === 'boolean') {
        state.musicManaged=data.musicManaged;
        window.KantoAudio?.managed?.(data.musicManaged);
        $('musicToggle').hidden=data.musicManaged;
        if (els.musicResume) els.musicResume.hidden=data.musicManaged;
      }
      if (typeof data.music === 'boolean') window.KantoAudio?.music(data.music);
      if (typeof data.effects === 'boolean') { window.KantoAudio?.effects(data.effects); state.muted=!data.effects; els.sound.setAttribute('aria-pressed',String(state.muted)); els.soundLabel.textContent=state.muted?'音效 关':'音效 开'; }
      if ([1,2,4].includes(data.speed)) { state.animationSpeed=data.speed; els.speed.value=String(data.speed); if (els.speedAction) els.speedAction.value=String(data.speed); document.body.style.setProperty('--battle-speed',String(data.speed)); }
      if (typeof data.reducedEffects === 'boolean') { state.reducedEffects=data.reducedEffects; els.reduceEffects.checked=data.reducedEffects; document.body.classList.toggle('reduce-effects',data.reducedEffects); }
      state.camera?.configure({speed:state.animationSpeed,reduced:state.reducedEffects});
      return;
    }
    if (data.type === 'mvu-refresh' && String(data.bridge || '') === bridgeNonce) {
      if(!state.initialized)bootstrapEpoch++;
      else {
        state.mvuRefreshPending=true;
        flushMvuRefresh();
      }
      return;
    }
    if (stageMode && data.type === 'stage-beat' && String(data.bridge || '') === bridgeNonce) {
      const beat = data.beat && typeof data.beat === 'object' ? data.beat : {};
      // 外层宿主把初始化块拆成逐行台词时，这里自己认出来并跳过，不必等宿主升级。
      const quiet = !String(beat.speaker || '') && looksLikeJsonFragment(beat.text);
      if (quiet) {
        state.payloadStreak = (state.payloadStreak || 0) + 1;
        if (state.payloadStreak <= 200) setTimeout(() => requestStageControl('stage-advance'), 16);
      } else state.payloadStreak = 0;
      state.stageBeat = { speaker: String(beat.speaker || ''), text: quiet ? '' : safeStageText(beat.text, ''), emotion: String(beat.emotion || '') };
      renderStoryScene();
      document.body.classList.toggle('stage-fullscreen', Boolean(data.fullscreen));
      return;
    }
    if (typeof data.requestId !== 'string') return;
    const pending = state.pending.get(data.requestId); if (!pending) return;
    pending.cleanup ? pending.cleanup() : (state.pending.delete(data.requestId), clearTimeout(pending.timer));
    if (data.error) pending.reject(Object.assign(new Error(typeof data.error === 'string' ? data.error : data.error.message || '人物卡操作失败。'), { code: data.error.code }));
    else { clearPersistentError(); pending.resolve(data.body); }
  }
  window.addEventListener('message', event => {
    if (event.source !== window.parent) return;
    const data = event.data;
    if (!data || data.channel !== 'kanto-mvu' || String(data.bridge || '') !== bridgeNonce) return;
    if (data.type === 'bridge-connect' && useBridge) {
      const nextPort = event.ports?.[0];
      if (!nextPort) return;
      if (bridgePort) { bridgePort.onmessage = null; bridgePort.close(); }
      bridgePort = nextPort; bridgeReady = false;
      bridgePort.onmessage = messageEvent => {
        const message = messageEvent.data;
        if (!message || message.channel !== 'kanto-mvu' || String(message.bridge || '') !== bridgeNonce) return;
        if (message.type === 'bridge-ready') { resolveBridgeReady(); return; }
        handleBridgeMessage(message);
      };
      if (typeof bridgePort.start === 'function') bridgePort.start();
      bridgePort.postMessage({ channel: 'kanto-mvu', type: 'bridge-connected', bridge: bridgeNonce });
      return;
    }
    // Retain compatibility for an older parent while keeping source + nonce validation.
    handleBridgeMessage(data);
  });
  window.addEventListener('pagehide', clearCosmeticEffects, { once: true });
  window.addEventListener('pagehide', () => els.cosmeticPanel?.__cosmeticPreviewStop?.(), { once: true });
  window.addEventListener('pagehide', clearShinyEntries, { once: true });
  window.addEventListener('pagehide', stopImportantBattlePresentation, { once: true });

  function hydrateDex(data) {
    state.dexRenderCache = null;
    if (!data || !Array.isArray(data.species) || !data.moves) throw new Error('图鉴数据格式不完整。');
    state.dex = data; state.species = data.species; state.moves = data.moves; state.types = data.types || {};
    moveIndex.clear();
    for(const move of Object.values(data.moves)){
      for(const name of [move.id,move.name,move.english]){
        const key=name?.toLowerCase();
        if(key&&!moveIndex.has(key))moveIndex.set(key,move);
      }
    }
    speciesIndex.clear();
    for(const species of state.species)speciesIndex.set(Number(species.id),species);
    evolutionStonesBySpecies=data.evolutionStonesBySpecies||{};
    const extra = '第三世代物理/特殊按属性划分，幽灵系（暗影球）为物理，火系（火焰拳）为特殊。';
    els.rules.textContent = extra;
    els.rules.title = `${data.rules || ''} 招式说明采用现代中文译文，个别描述可能与第三世代效果有差异。`.trim();
  }
  function applyWorld(data, preferredBattle = undefined) {
    if (!data || typeof data !== 'object') throw new Error('人物卡没有返回有效的 MVU 状态。');
    const view = data.worldView || data;
    state.world = mvuRoot(view.world || view);
    state.writable = data.writable ?? view.writable;
    state.fieldItemOptions = (view.fieldServices?.options || []).filter(option=>option.id==='field-use-item');
    state.mvuJsonWorld = undefined; renderMvuJson();
    state.items = view.extraItems ? state.dex.items.concat(view.extraItems) :
      view.items || data.items || state.world?.items || state.world?.物品目录 || state.items || {};
    state.machines = view.tmhm || data.tmhm || state.machines || [];
    state.shop = view.shop || data.shop || state.shop;
    state.tools=view.tools||data.tools;state.gadgets=view.gadgets||data.gadgets;state.field=view.field||data.field;
    state.companionship=view.companionship||data.companionship;
    state.progression = view.progression || data.progression || state.progression;
    state.classicServices=view.classicServices||data.classicServices||state.classicServices;
    state.cosmetics=view.cosmetics||data.cosmetics||state.cosmetics;
    state.rocketEvents=Array.isArray(view.rocketEvents)?view.rocketEvents:(Array.isArray(data.rocketEvents)?data.rocketEvents:state.rocketEvents);
    state.trailTrial=view.trailTrial||data.trailTrial||null;
    state.trialOptions=(view.fieldServices?.options||data.fieldServices?.options||[]).filter(row=>row.id==='field-trial');
    state.difficultyOptions=view.difficultyOptions||data.difficultyOptions||[];
    state.battlePreview=view.battlePreview||data.battlePreview||null;
    state.battleLineup=view.battleLineup||data.battleLineup||null;
    state.battleRuleOptions=view.battleRuleOptions||data.battleRuleOptions||state.battleRuleOptions||[];
    state.battleRule=view.battleRule||data.battleRule||state.battleRule;
    state.battleSettings={...state.battleSettings,...(state.world?.设置||view.settings||data.settings||{})};
    state.locations = Array.isArray(view.locations) ? view.locations : Array.isArray(data.locations) ? data.locations : [];
    const presentation = data.presentation || view.presentation || view.world?.presentation;
    if (presentation) state.presentation = presentation;
    const current = state.battle;
    let incoming = view.battle || data.battle || preferredBattle || null;
    if (incoming) {
      incoming = { ...incoming, seq: incoming.seq ?? data.seq ?? preferredBattle?.seq,
        storyTurn: incoming.storyTurn ?? data.turn, textVersion: incoming.textVersion ?? data.textVersion };
      if (current?.id === incoming.id && Number.isInteger(current.seq) && (!Number.isInteger(incoming.seq) || current.seq > incoming.seq)) incoming = current;
    } else if (battleOverlay && current && (data.readOnly || current.ended && current.id === state.world?.战斗?.最近战斗ID)) {
      incoming=current;
    }
    state.battle = incoming;
    state.initialized = true;
    renderWorld();
  }
  function getMap() { return state.world?.地图 || {}; }
  function getParty() { return Array.isArray(state.world?.队伍) ? state.world.队伍 : []; }
  function getEncounter() { return state.world?.遭遇 || {}; }
  function getBagItems() { return state.world?.背包?.物品 || {}; }
  function currentNodeId() { return String(first(getMap(), ['节点', 'node', 'id'], '')); }
  function battleStatus() {
    if (state.battle) return state.battle.ended ? 'finished' : 'active';
    const raw = state.world?.战斗?.状态;
    return raw === 'active' || raw === 'finished' ? raw : 'pending';
  }
  function winnerSideIndex(snapshot) {
    const winner=String(snapshot?.winner||'').trim();
    if(winner==='p1')return 0;
    if(winner==='p2')return 1;
    const wanted=winner.toLocaleLowerCase();
    if(!wanted||wanted==='tie')return -1;
    const sides=Array.isArray(snapshot?.sides)?snapshot.sides:[];
    return sides.findIndex(side=>String(side?.name||'').trim().toLocaleLowerCase()===wanted);
  }
  function canEditMvuRoster() { return isTown() && battleStatus() !== 'active' && !state.busy; }
  function canLearnMove() {
    const round = safeNum(first(getMap(), ['轮次', 'turn'], 1), 1);
    return !state.busy && (state.battle?.pendingBattleLearning?.length || battleStatus() === 'finished' || (battleStatus() === 'pending' && round <= 1 && !state.battle));
  }
  function formatMode(mode) {
    return ({ wild: '野生遭遇', trainer: '训练家对战', gym: '道馆挑战', practice: '对练' })[mode] || mode || '本轮遭遇';
  }
  function renderWorld({battleSnapshot=false}={}) {
    if (!state.world) return;
    if(state.mvuRefreshPending)flushMvuRefresh();
    els.retry.disabled = state.busy || !state.retryAction;
    if(!battleSnapshot)renderRoundControls();
    if(!battleOverlay){
      renderTrainer();renderStarterPicker();renderHudTabs();renderEncounterSettings();renderTrailTrial();renderBattlePreview();
    }
    if(battleSnapshot)renderBattle(state.battle);
    else if(state.battleFocus){
      if(state.battle)renderActions(state.battle);
      renderBattleResult(state.battle);
    }
    if(!battleOverlay){
      if(!rosterMode){renderStoryScene();renderEncounterPreview();}
      // Hidden panels used to rebuild the whole party, shop, map, PC and all
      // quest controls twice for every battle action. Build only the shown tab.
      if(state.hudTab==='team'){renderMvuStatus();renderParty();renderPc();renderDex();}
      else if(state.hudTab==='bag'){renderInventory();renderTools();renderCosmetics();void loadInventoryArt();}
      else if(state.hudTab==='tasks'){renderTasks();renderRocketEvents();}
      else if(state.hudTab==='shop'){renderServices();renderShop();renderClassicServices();}
      else if(state.hudTab==='map')renderMap();
    }
  }
  function renderTools(){
    const node=$('toolsPanel');if(!node||!globalThis.KantoTools)return;
    globalThis.KantoTools.render(node,{tools:state.tools,gadgets:state.gadgets,world:state.world,busy:state.busy},{asset:assetHref,moveName:id=>moveById(id)?.name||id,onAction:async(action,payload)=>{
      if(state.busy)return;state.busy=true;renderWorld();try{applyWorld(await api('/api/gadget',{method:'POST',body:JSON.stringify({action,payload})}));toast('工具设置已保存。');}catch(error){showPersistentError(error.message,()=>renderTools());}finally{state.busy=false;renderWorld();}
    },onConfig:async(key,value)=>{if(state.busy)return;state.busy=true;renderWorld();try{applyWorld(await api('/api/settings',{method:'POST',body:JSON.stringify({gadgetConfig:{key,value}})}));toast('经验共享模式已更新。');}catch(error){showPersistentError(error.message);}finally{state.busy=false;renderWorld();}}});
  }
  function renderBattlePreview(){
    const panel=$('battlePreviewPanel');if(!panel)return;
    const preview=battleStatus()==='pending'?state.battlePreview:null;panel.hidden=!preview;panel.replaceChildren();if(!preview)return;
    const add=(parent,tag,text)=>{const node=document.createElement(tag);node.textContent=text;parent.appendChild(node);return node;};
    for(const rule of preview.specialRules||[])add(panel,'p','特殊规则：'+rule);
    const details=document.createElement('details');panel.appendChild(details);
    add(details,'summary',['赛前情报',preview.opponentName,preview.difficultyName,({singles:'单打',doubles:'双打'})[preview.format]||preview.format,(preview.roster||[]).length+'只'].filter(Boolean).join(' · '));
    if(preview.voice){
      add(details,'p',preview.voice.text);
      const audio=add(details,'audio','');audio.controls=true;audio.preload='none';audio.style.maxWidth='100%';
      audio.setAttribute('aria-label',preview.opponentName+(preview.voice.sample?'的音色试听':'的开场白'));
      audio.src=preview.voice.sample||nativeMedia(preview.voice.file);
    }
    add(details,'p','赛制：'+preview.ruleName);
    const roster=document.createElement('ul');details.appendChild(roster);
    for(const mon of preview.roster||[])add(roster,'li',mon.name+' Lv.'+mon.level+' · '+(mon.types||[]).join('/'));
    add(details,'p','对手药品：'+((preview.items||[]).map(item=>item.name+' ×'+item.count).join('、')||'无')+'；整场最多使用 '+preview.itemLimit+' 次');
    for(const row of (preview.tactics||[]).slice(0,3)){const p=add(details,'p',row.text);if(row.advice)add(p,'small','应对：'+row.advice);}
    if(preview.blockedReason)add(panel,'p',preview.blockedReason);
  }
  function renderTrailTrial(){
    const panel=$('trailTrialPanel');if(!panel)return;
    const trial=state.trailTrial;panel.hidden=!trial;if(!trial)return;
    panel.replaceChildren();
    const add=(tag,text,parent=panel)=>{
      const node=document.createElement(tag);
      node.textContent=text;
      parent.appendChild(node);
      return node;
    };
    const idle=trial.phase==='idle',total=trial.totalRounds||3;
    add('strong',idle?'山路挑战 · 三连战 / 星落山径':`${trial.title} · ${trial.wins}/${total} ${trial.variant==='rogue'?'层':'胜'}`);
    if(!idle){
      const progress=add('progress','');
      progress.max=total;
      progress.value=trial.wins;
      progress.setAttribute('aria-label','本次挑战进度');
      add('p',[trial.routeName,`通关奖 ${trial.clearBonus} 金币`].filter(Boolean).join(' · '));
    }
    add('p',trial.statusText);
    if(trial.relics?.length)add('p','星屑印记 · '+trial.relics.join(' / '));
    if(['match','intermission'].includes(trial.phase))for(const mon of trial.team||[]){
      const member=add('details','');
      const status=mon.hp<=0?'已倒下':statusNames[mon.status]||mon.status;
      add('summary',[`${mon.name} Lv.${mon.level}`,`HP ${mon.hp}/${mon.maxHp}`,status].filter(Boolean).join(' · '),member);
      add('span',[mon.itemName,...(mon.moves||[]).map(move=>`${move.name} PP ${move.PP}/${move.PP上限}`)].join(' / '),member);
    }
    for(const option of state.trialOptions||[]){
      let container=panel;
      if(option.payload.step==='withdraw'){
        container=add('details','');
        add('summary','退出本次挑战',container);
      }
      const button=add('button','',container);
      button.className='trail-trial-choice';
      button.dataset.step=option.payload.step;
      button.type='button';
      button.disabled=state.busy||option.enabled===false;
      add('b',option.label,button);
      add('small',option.reason||option.description||'',button);
      button.addEventListener('click',()=>sceneAction('field-trial',option.payload));
    }
    if(!idle&&trial.description){
      const rules=add('details','');
      add('summary',trial.title+'规则',rules);
      add('span',trial.description,rules);
    }
  }
  async function sceneAction(action,payload={}){
    if(state.busy)return false;state.busy=true;renderWorld();
    try{applyWorld(await api('/api/scene',{method:'POST',body:JSON.stringify({action,payload})}));toast(action==='cosmetic-configure'?'特效设置已保存并装备。':action==='cosmetic-clear'?'当前伙伴已卸下全部特效。':'场景操作已记录。');return true;}
    catch(error){showPersistentError(error.message||'场景操作失败。',()=>sceneAction(action,payload));return false;}
    finally{state.busy=false;renderWorld();}
  }
  function renderCosmetics(){
    if(!els.cosmeticPanel)return;
    if(!window.globalKantoCosmetics||!state.cosmetics){els.cosmeticPanel.textContent='读取舞台外观收藏…';return;}
    if(!els.cosmeticDisclosure?.open)return;
    const renderKey=JSON.stringify([state.cosmetics.battlefields?.current,state.cosmetics.inventory,state.cosmetics.equipped,state.cosmetics.parameters,state.cosmetics.party,
      state.busy,state.writable,state.reducedEffects,(state.cosmetics.catalog||[]).map(item=>[item.id,item.unlockReason,item.costReason])]);
    if(renderKey===state.cosmeticRenderKey)return;
    const cosmeticView={...state.cosmetics,selectedUid:state.cosmeticTargetUid,busy:state.busy,
      writable:state.writable!==false&&battleStatus()==='finished',reducedMotion:state.reducedEffects};
    window.globalKantoCosmetics.render(els.cosmeticPanel,cosmeticView,({action,...payload})=>
      sceneAction('cosmetic-'+action,payload));
    const target=els.cosmeticPanel.querySelector('.kanto-cosmetic-target');if(target){state.cosmeticTargetUid=target.value;target.addEventListener('change',()=>{state.cosmeticTargetUid=target.value;});}
    state.cosmeticRenderKey=renderKey;
    if(els.cosmeticDisclosure)els.cosmeticDisclosure.dataset.available='true';
  }
  function renderClassicServices(){
    if(!els.classicServices)return;
    if(!window.KantoClassicServices||!state.classicServices){els.classicServices.replaceChildren();return;}
    window.KantoClassicServices.render(els.classicServices,{view:{classicServices:state.classicServices},world:state.world,busy:state.busy},(action,payload)=>sceneAction(action,payload));
  }
  function renderRocketEvents(){
    if(!els.rocketEvents)return;els.rocketEvents.replaceChildren();
    for(const event of state.rocketEvents||[]){
      const card=document.createElement('article');card.className='rocket-event-card';
      const title=document.createElement('h3');title.textContent=event.title||event.id||'火箭队剧情';card.appendChild(title);
      const status=document.createElement('small');status.textContent=event.locked?`未解锁 · ${event.reason||''}`:event.status==='complete'?'已完成':event.stage?.text||`当前阶段：${event.stage?.id||event.status||'可调查'}`;card.appendChild(status);
      for(const choice of event.choices||[]){const button=document.createElement('button');button.type='button';button.textContent=choice.label||choice.id;button.disabled=state.busy||event.locked||choice.enabled===false;
        button.addEventListener('click',()=>sceneAction(choice.requiresBattle?'rocket-battle':'rocket-story-choice',choice.requiresBattle?{eventId:event.id}:{eventId:event.id,choiceId:choice.id}));card.appendChild(button);}
      els.rocketEvents.appendChild(card);
    }
  }
  function doubleBattleReason(){
    const partyReady=getParty().filter(mon=>safeNum(first(mon,['当前HP','hp'],0))>0).length;
    const opponents=Array.isArray(state.world?.遭遇?.队伍)?state.world.遭遇.队伍:Array.isArray(state.world?.遭遇?.team)?state.world.遭遇.team:[];
    if(partyReady<2)return '双打至少需要两只未倒下的同行伙伴。';
    if(battleStatus()!=='finished'&&opponents.length<2)return '当前遭遇的对手不足两只，暂时不能开启双打。';
    return '';
  }
  function renderEncounterSettings(){
    const settings=state.battleSettings||{},reason=doubleBattleReason();
    for(const key of ['battleText','battleVoice']){
      const input=$(key);
      input.checked=key==='battleText'?settings[key]!==false:settings[key]===true;
      input.disabled=state.busy||battleStatus()==='active';
    }
    const language=$('voiceLanguage');
    if(language){language.value=settings.voiceLanguage||'zh-CN';language.disabled=state.busy||battleStatus()==='active';}
    if(els.difficulty){
      const options=state.difficultyOptions||[];els.difficulty.parentElement.hidden=!options.length;
      if(JSON.stringify(options)!==els.difficulty.dataset.options){els.difficulty.replaceChildren(...options.map(row=>new Option(row.label,row.id)));els.difficulty.dataset.options=JSON.stringify(options);}
      els.difficulty.value=settings.对手难度||'normal';els.difficulty.disabled=state.busy||battleStatus()==='active';
      if(els.difficultyNote)els.difficultyNote.textContent=options.find(row=>row.id===els.difficulty.value)?.description||'';
    }
    if(els.bossTier){els.bossTier.value=['original','enhanced','extreme'].includes(settings.bossTier)?settings.bossTier:'auto';els.bossTier.disabled=state.busy||battleStatus()==='active';}
    if(els.battleMode){els.battleMode.value=['singles','doubles','mixed'].includes(settings.battleMode)?settings.battleMode:'mixed';const option=els.battleMode.querySelector('option[value="doubles"]');if(option)option.disabled=Boolean(reason);els.battleMode.disabled=state.busy||battleStatus()==='active';}
    if(els.battleModeReason)els.battleModeReason.textContent=reason;
    if(els.battleRules){
      const rules=state.battleRuleOptions||[];
      els.battleRules.parentElement.hidden=!rules.length;
      if(els.battleRules.options.length!==rules.length){
        const groups = new Map();
        els.battleRules.replaceChildren();
        for(const rule of rules){
          let parent=els.battleRules;
          if(rule.group){
            if(!groups.has(rule.group)){
              const group=document.createElement('optgroup');group.label=rule.group;
              groups.set(rule.group,group);els.battleRules.appendChild(group);
            }
            parent=groups.get(rule.group);
          }
          parent.appendChild(new Option(rule.label,rule.id));
        }
      }
      els.battleRules.value=String(settings.battleRules||'').startsWith('mono-')?'mono-random':settings.battleRules||'standard';
      els.battleRules.disabled=state.busy||battleStatus()==='active';
      els.battleRulesNote.textContent=String(settings.battleRules||'').startsWith('mono-')?'本次抽签：'+(rules.find(rule=>rule.id==='mono-random')?.drawnLabel||'单属性挑战')+'。只可派出符合属性的伙伴。':rules.find(rule=>rule.id===els.battleRules.value)?.description||'';
    }
  }
  async function updateBattleSetting(key,value){
    if(state.busy||battleStatus()==='active')return;
    if(key==='battleMode'&&value==='doubles'&&doubleBattleReason())return toast(doubleBattleReason());
    state.busy=true;renderWorld();try{applyWorld(await api('/api/settings',{method:'POST',body:JSON.stringify({[key]:value})}));toast(({battleText:'文字对白设置已保存。',battleVoice:'战斗语音设置已保存。',voiceLanguage:'人物配音语言已保存。',difficulty:'对手难度已更新。',bossTier:'首领难度已更新。',battleMode:'对战形式已更新。',battleRules:'对战赛制已更新。'})[key]);}
    catch(error){showPersistentError(error.message||'对战设置更新失败。',()=>updateBattleSetting(key,value));}
    finally{state.busy=false;renderWorld();}
  }
  function renderTrainer() {
    const trainer = state.world?.训练家 || {}, map = getMap();
    const name = first(trainer, ['姓名', 'name'], '训练家'), badges = first(trainer, ['徽章', '徽章列表'], []);
    const location = first(map, ['地点', 'locationName'], '关都');
    const round = first(map, ['轮次', 'turn'], 1);
    els.trainer.textContent = name; els.badges.textContent = `${Array.isArray(badges) ? badges.length : safeNum(badges)} 枚徽章`;
    els.money.textContent = `₽ ${first(trainer, ['金钱', 'money'], '—')}`;
    els.hudTrainerName.textContent = name;
    els.hudMoney.textContent = `₽ ${first(trainer, ['金钱', 'money'], '—')}`;
    const hudBalance=$('hudBalance');if(hudBalance)hudBalance.textContent=els.hudMoney.textContent;
    els.hudBadges.textContent = `徽章 ${Array.isArray(badges) ? badges.length : safeNum(badges)}`;
    els.hudLocation.textContent = `${location} · 第 ${round} 轮`;
    const progression = state.progression || {}, cap = progression.levelCap;
    const hasCap = Number.isFinite(Number(cap)) && cap !== null && cap !== '';
    const badgeTotal = safeNum(progression.badges, Array.isArray(badges) ? badges.length : safeNum(badges));
    const league = progression.leagueProgress;
    const nextGym = progression.nextGym;
    els.levelCap.textContent = hasCap ? `等级上限 Lv. ${cap}` : '等级上限 —';
    const nextGymLabel = nextGym === null ? '道馆挑战完成' : Number.isFinite(Number(nextGym)) ? `下一道馆 ${Number(nextGym) + 1}` : '';
    els.hudProgression.textContent = [hasCap ? `等级上限 Lv. ${cap}` : '', `道馆 ${badgeTotal}/8`, nextGymLabel, league !== undefined && league !== null ? `联盟进度 ${league}` : ''].filter(Boolean).join(' · ');
    els.trainerSummary.textContent = `旅程围绕每轮遭遇推进 · ${location}`;
    els.teamCount.textContent = `${getParty().length} 只同行`;
    const overCap = hasCap ? getParty().filter(mon => safeNum(first(mon, ['等级', 'level'], 0)) > Number(cap)).length : 0;
    els.partySummary.textContent = hasCap
      ? `当前等级上限 Lv. ${cap}${overCap ? ` · ${overCap} 只伙伴已超过上限，保留原等级` : ''}`
      : '同行伙伴的当前状态';
    els.locationEyebrow.textContent = `${first(map, ['区域', 'region'], '关都地区')} · 第 ${round} 轮`;
    els.mapCurrent.textContent = `当前位置：${state.locations.find(node=>node.id===map.节点)?.name||location}`;
    if(state.battle)renderTurnLabel(state.battle.turn??1,state.battle);else els.turn.textContent=`第 ${round} 轮`;
  }
  function renderMvuStatus() {
    const round = safeNum(first(getMap(), ['轮次', 'turn'], 1), 1), status = battleStatus();
    const statusText = ({ pending: '待开始', active: '进行中', finished: '已结束' })[status] || '待开始';
    els.mvuIndicator.textContent = state.initialized ? '已初始化' : '未初始化';
    els.mvuIndicator.classList.toggle('is-ready', state.initialized);
    els.mvuSummary.textContent = state.initialized ? `剧情第 ${round} 轮 · 战斗${statusText} · ${first(getMap(), ['地点', 'locationName'], '关都')}` : '正在连接人物卡…';
    renderMvuJson();
    els.downloadMvu.disabled = !state.world;
  }
  function renderMvuJson() {
    if (!els.mvuJson.parentElement?.open || state.mvuJsonWorld === state.world) return;
    const world=state.world;
    if(!world)els.mvuJson.textContent='等待人物卡状态。';
    else {
      const lines=[];
      const summary=String(world.战斗?.摘要||'').trim();
      if(summary)lines.push(summary.slice(0,180));
      const quests=(world.任务||[]).filter(task=>task.questId);
      const ready=quests.filter(task=>task.状态==='可交付'||task.状态==='可推进').length;
      const active=quests.filter(task=>task.状态==='进行中').length;
      if(active||ready)lines.push(`委托：进行中 ${active} 项，可交付或推进 ${ready} 项。`);
      els.mvuJson.textContent=lines.join('\n')||'暂无战斗或委托进展。';
    }
    state.mvuJsonWorld = state.world;
  }
  function hasStarterChoice() { return Boolean(state.starterChosen || state.world?.剧情?.初始御三家已选); }
  function isOpeningPreparation() {
    const map = getMap(), round = safeNum(first(map, ['轮次', 'turn'], 1), 1), node = currentNodeId();
    const location = state.locations.find(item => String(item.id) === node);
    return !hasStarterChoice() && getEncounter().训练家 === '小茂' && battleStatus() === 'pending' && !state.battle &&
      (node === 'pallet' || String(first(map, ['地点', 'locationName'], '')) === '真新镇' || String(location?.name || '') === '真新镇');
  }
  function normalizeLookup(value) { return String(value || '').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g, ''); }
  function findTrainer(presentation, id, name) {
    const trainers = Array.isArray(presentation?.trainers) ? presentation.trainers : [];
    const wantedId = normalizeLookup(id), wantedName = normalizeLookup(name);
    return trainers.find(trainer => normalizeLookup(trainer.id) === wantedId && wantedId) || trainers.find(trainer => {
      const labels = [trainer.name, trainer.role, ...(Array.isArray(trainer.aliases) ? trainer.aliases : [])].map(normalizeLookup);
      return labels.some(label => label && (label === wantedName || (wantedName && label.includes(wantedName))));
    }) || null;
  }
  function chooseSceneBackground(presentation, scene) {
    const backgrounds = Array.isArray(presentation?.backgrounds) ? presentation.backgrounds : [];
    const node = currentNodeId(), location = String(first(getMap(), ['地点', 'locationName'], ''));
    return backgrounds.find(item => String(item.id) === String(scene?.backgroundId)) || backgrounds.find(item => {
      const locations = Array.isArray(item.locations) ? item.locations.map(String) : [];
      return locations.includes(node) || locations.includes(location);
    }) || null;
  }
  let fieldResize;
  function layoutBattleField() {
    const arena = els.stage, width = arena.clientWidth, height = arena.clientHeight;
    if (!width || !height) return;
    const narrow = width <= 680, doubles = arena.classList.contains('is-doubles');
    const compact = narrow && height < 475;
    const menuHeight = narrow && !compact
      ? safeNum(parseFloat(document.body.style.getPropertyValue('--battle-menu-height'))) : 0;
    const nearY = menuHeight ? Math.min(height * .77, Math.max(height * .50, height - menuHeight - (doubles ? 82 : 65))) : height * (narrow ? .73 : .77);
    const farY = height * (narrow ? (nearY < height * .62 ? .38 : .43) : .48);
    const set = (key, value) => arena.style.setProperty('--field-' + key, Math.round(value) + 'px');
    arena.classList.add('field-footing');
    arena.classList.toggle('field-narrow', narrow);
    arena.classList.toggle('field-compact', compact);
    for (const side of ['near', 'far']) {
      const player = side === 'near';
      const x = width * (player ? (doubles ? .27 : .26) : (doubles ? .73 : .75));
      const y = player ? nearY : farY;
      const size = Math.min(width * (doubles ? (narrow ? .31 : .18) : (player ? .51 : .40)),
        height * (doubles ? (player ? .31 : .24) : (player ? .43 : .263)),
        doubles ? (player ? 231 : 176) : (player ? 445 : 308));
      const spread = width * (narrow ? .20 : .102);
      set(side + '-x', x);
      set(side + '-y', y);
      set(side + '-size', size);
      set(side + '-platform-width', width * (doubles ? (narrow ? .82 : .49) : (player ? .56 : .41)));
      set(side + '-platform-height', height * (player ? .16 : .135));
      for (let slot = 0; slot < 2; slot++) {
        const nudge = slot === 0 ? -1 : 1;
        set(side + '-x-' + slot, narrow ? width * .50 + spread * nudge : x + spread * nudge);
        set(side + '-y-' + slot, y + (player ? -nudge : nudge) * Math.min(height * .016, 12));
      }
      if (narrow && doubles) set(side + '-x', width * .50);
    }
  }
  function renderStoryScene() {
    const presentation = state.presentation || {}, scene = presentation.scene || {}, initial = isOpeningPreparation(), chosen = hasStarterChoice();
    const sceneLocation = first(scene, ['location'], first(getMap(), ['地点', 'locationName'], '关都旅程'));
    const backgrounds = chooseSceneBackground(presentation, scene), backgroundPath = localResourceUrl(scene.sceneryImage || backgrounds?.image || scene.backgroundImage);
    els.sceneBackground.style.backgroundImage = backgroundPath ? `linear-gradient(90deg,rgba(27,42,31,.12),rgba(27,42,31,.34)),url("${backgroundPath}")` : '';
    const beat = state.stageBeat || {};
    const trainerMatch = beat.speaker ? findTrainer(presentation, beat.speaker, beat.speaker) : initial ? findTrainer(presentation, chosen ? 'rival_early' : '', chosen ? '小茂' : '大木') : findTrainer(presentation, scene.npcId, scene.npcName);
    const npcName = trainerMatch?.name || beat.speaker || (initial ? chosen ? '小茂' : '大木博士' : scene.npcName || '关都旅人');
    const npcRole = trainerMatch?.role || beat.emotion || (initial ? chosen ? '劲敌 · 训练家' : '关都宝可梦博士' : '旅程同行者');
    const faceOwner=beat.speaker||npcName;
    const faces=(trainerMatch?.name===faceOwner||trainerMatch?.aliases?.includes(faceOwner)?trainerMatch.faces:null)||(scene.npcName===faceOwner?scene.faces:null);
    const npcPath = faceUrl(faces,beat.emotion)||localResourceUrl(trainerMatch?.art || trainerMatch?.image || scene.npcImage);
    els.npcName.textContent = npcName; els.npcRole.textContent = npcRole;
    els.npcFallback.textContent = npcName;
    els.npcSprite.classList.toggle('portrait-artwork', Boolean(trainerMatch && trainerMatch.spriteType !== 'overworld-frame'));
    els.npcSprite.hidden = !npcPath; els.npcFallback.hidden = Boolean(npcPath);
    if (npcPath) { els.npcSprite.src = npcPath; els.npcSprite.onerror = () => { els.npcSprite.hidden = true; els.npcFallback.hidden = false; }; }
    els.sceneLocation.textContent = `${sceneLocation}${scene.sceneryName ? ` · ${scene.sceneryName}` : backgrounds?.name ? ` · ${backgrounds.name}` : ''}`;
    const encounterTrainer = first(getEncounter(), ['训练家', 'name'], '关都旅程');
    els.sceneRole.textContent = initial ? chosen ? '真新镇 · 首场劲敌对战' : '真新镇 · 大木研究所' : scene.role || (typeof encounterTrainer === 'string' ? encounterTrainer : first(encounterTrainer, ['姓名', 'name'], '关都旅程'));
    const fallbackText = initial ? chosen ? '小茂已经准备好与你进行第一场对战。' : '先从三只关都最初伙伴中选择一只，再开始与小茂对战。' : '剧情与遭遇由人物卡 MVU 推进。';
    els.sceneText.textContent = safeStageText(beat.text || scene.text, fallbackText);
    els.sceneOutcome.hidden = true;
    els.sceneOutcome.textContent = '';
    const backdrop = presentation.battle?.backdrop;
    const arenaPath = new URL(backdrop?.image || 'battle-scenes/meadow-day.png', document.baseURI).href;
    const platformPath = new URL(backdrop?.platform || 'battle-scenes/base-grass.png', document.baseURI).href;
    if (els.arenaBackdrop.dataset.sceneImage !== arenaPath) {
      els.arenaBackdrop.dataset.sceneImage = arenaPath;
      els.arenaBackdrop.style.backgroundImage = `url("${arenaPath}")`;
    }
    els.stage.style.setProperty('--field-platform-image', `url("${platformPath}")`);
    els.stage.classList.toggle('field-water', backdrop?.ground?.surface === 'water');
    if (!fieldResize) {
      fieldResize = new window.ResizeObserver(layoutBattleField);
      fieldResize.observe(els.stage);
      window.addEventListener('pagehide', () => fieldResize.disconnect(), { once:true });
    }
    layoutBattleField();
  }
  async function refreshPresentation() {
    try {
      const presentation = await api('/api/presentation');
      if (presentation && typeof presentation === 'object') state.presentation = presentation;
      renderStoryScene(); return state.presentation;
    } catch (_) { return state.presentation; }
  }
  function downloadWorldJson() {
    if (!state.world) return;
    const blob = new Blob([JSON.stringify(state.world, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob), link = document.createElement('a');
    link.href = url; link.download = 'pokemon-mvu-state.json'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function renderParty() {
    state.partyTabs ||= {};
    const party = getParty(); els.team.replaceChildren();
    if(party.length&&!party.some(mon=>state.partyDisclosure[String(mon.uid??'')]))state.partyDisclosure[String(party[0].uid??'')]=true;
    if (!party.length) { const empty = document.createElement('div'); empty.className = 'team-empty'; empty.textContent = '人物卡队伍为空。请在正文中选择或获得同行宝可梦。'; els.team.appendChild(empty); }
    party.forEach(entry => {
      const id = dexId(entry), species = speciesById(id), name = first(entry, ['昵称', 'name'], species?.name || `No. ${id}`);
      const card = document.createElement('details'); card.className = 'mvu-mon-card'; card.setAttribute('name','party-selection');
      const disclosureKey = String(entry.uid ?? ''); card.open = Boolean(disclosureKey && state.partyDisclosure[disclosureKey]);
      card.addEventListener('toggle', () => { if (disclosureKey) state.partyDisclosure[disclosureKey] = card.open; });
      const head = document.createElement('summary'); head.className = 'mvu-mon-head mvu-mon-summary';
      const portrait = document.createElement('img'); portrait.className = 'mvu-mon-portrait'; portrait.alt = ''; portrait.src = assetUrl(id,isShiny(entry)); portrait.onerror = () => { portrait.hidden = true; };
      const identity = document.createElement('div'); identity.className = 'mvu-mon-identity';
      const title = document.createElement('strong'); title.textContent = name;
      if (entry.体型标记 === 'lighthouse-giant-dratini' && id === 147) { portrait.style.scale = '1.2'; title.textContent += ' · 巨型'; }
      const sub = document.createElement('span'); sub.textContent = `No. ${String(id).padStart(3, '0')} · Lv. ${first(entry, ['等级', 'level'], '—')}`;
      identity.append(title, sub);
      const gender = first(entry, ['性别', 'gender'], ''); if (gender) { const sex = document.createElement('span'); sex.className = 'party-gender'; sex.textContent = ({M:'雄性 ♂',F:'雌性 ♀',male:'雄性 ♂',female:'雌性 ♀',N:'无性别'})[String(gender)] || String(gender); identity.appendChild(sex); }
      const typeTags = document.createElement('div'); typeTags.className = 'party-types'; (species?.types || []).forEach(type => { const tag = document.createElement('span'); tag.className = 'party-type'; tag.dataset.type = String(type).toLowerCase(); tag.textContent = typeName(type); typeTags.appendChild(tag); }); identity.appendChild(typeTags);
      const status = document.createElement('span'); status.className = `party-status${entry.状态 ? ' has-condition' : ''}`; status.textContent = entry.状态 ? (statusNames[entry.状态] || entry.状态) : '正常';
      const summaryMeta = document.createElement('span'); summaryMeta.className = 'mvu-summary-meta';
      const hp = document.createElement('span'); hp.className = 'mvu-summary-hp'; hp.textContent = `HP ${first(entry, ['当前HP', 'hp'], '—')}/${first(entry, ['最大HP', 'maxhp'], first(entry.能力值, ['hp', 'HP'], '—'))}`;
      summaryMeta.appendChild(hp);
      const currentHp=Number(first(entry,['当前HP','hp'],NaN)),maximumHp=Number(first(entry,['最大HP','maxhp'],first(entry.能力值,['hp','HP'],NaN)));
      if(Number.isFinite(currentHp)&&maximumHp>0){const track=document.createElement('span');track.className='party-hp-track';track.setAttribute('aria-hidden','true');const fill=document.createElement('i');const fraction=Math.max(0,Math.min(1,currentHp/maximumHp));fill.setAttribute('style','width:'+(fraction*100)+'%');track.dataset.health=fraction<=.2?'low':fraction<=.5?'medium':'good';track.appendChild(fill);summaryMeta.appendChild(track);}
      summaryMeta.appendChild(status); if(entry===party[0]){const lead=document.createElement('span');lead.className='mvu-summary-badge is-lead';lead.textContent='首发';summaryMeta.appendChild(lead);}
      if (isShiny(entry)) { const shiny = document.createElement('span'); shiny.className = 'mvu-summary-badge is-shiny'; shiny.textContent = '✦ 闪光'; summaryMeta.appendChild(shiny); }
      const heldId = String(first(entry, ['携带道具', 'heldItem', 'heldItemId'], '') || '');
      if (heldId) { const held = document.createElement('span'); held.className = 'mvu-summary-badge'; held.textContent = '持有 · '+itemName(heldId); summaryMeta.appendChild(held); }
      head.append(portrait, identity, summaryMeta); card.appendChild(head);
      const content = document.createElement('div'); content.className = 'mvu-mon-detail'; card.appendChild(content);
      const tabs = document.createElement('div'); tabs.className = 'party-tabs'; tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', `${name}的资料`);
      const pages = document.createElement('div'); pages.className = 'party-pages'; content.append(tabs, pages);
      const pageMap = {}; const tabButtons = {}; const tabKeys = ['profile', 'stats', 'moves', 'manage'];
      const tabKey = disclosureKey || `slot-${party.indexOf(entry)}`;
      const initialPage = tabKeys.includes(state.partyTabs[tabKey]) ? state.partyTabs[tabKey] : 'profile';
      const idBase = `party-${party.indexOf(entry)}-${String(tabKey).replace(/[^a-zA-Z0-9_-]/g, '-')}`;
      function selectPartyPage(key, focus = false) {
        state.partyTabs[tabKey] = key;
        tabKeys.forEach(other => { pageMap[other].hidden = other !== key; tabButtons[other].setAttribute('aria-selected', String(other === key)); tabButtons[other].tabIndex = other === key ? 0 : -1; });
        if (focus) tabButtons[key].focus();
      }
      [['profile','资料'],['stats','能力'],['moves','招式'],['manage','管理']].forEach(([key, label]) => {
        const tab = document.createElement('button'); tab.type = 'button'; tab.className = 'party-tab'; tab.textContent = label; tab.id = `${idBase}-tab-${key}`; tab.setAttribute('role', 'tab'); tab.setAttribute('aria-controls', `${idBase}-panel-${key}`);
        const page = document.createElement('section'); page.className = 'party-page'; page.id = `${idBase}-panel-${key}`; page.setAttribute('role', 'tabpanel'); page.setAttribute('aria-labelledby', tab.id); page.tabIndex = 0;
        tab.addEventListener('click', () => selectPartyPage(key));
        tab.addEventListener('keydown', event => { const index = tabKeys.indexOf(key); let next; if (event.key === 'ArrowRight') next = (index + 1) % tabKeys.length; else if (event.key === 'ArrowLeft') next = (index + tabKeys.length - 1) % tabKeys.length; else if (event.key === 'Home') next = 0; else if (event.key === 'End') next = tabKeys.length - 1; else return; event.preventDefault(); selectPartyPage(tabKeys[next], true); });
        pageMap[key] = page; tabButtons[key] = tab; tabs.appendChild(tab); pages.appendChild(page);
      });
      selectPartyPage(initialPage);
      const profilePage = pageMap.profile, statsPage = pageMap.stats, movesPage = pageMap.moves, managePage = pageMap.manage;
      const profileInfo=document.createElement('p');profileInfo.className='party-profile-types';profileInfo.textContent=(species?.types||[]).map(typeName).join(' / ')+(gender?' · '+(({M:'雄性',F:'雌性',male:'雄性',female:'雌性',N:'无性别'})[String(gender)]||String(gender)):'');profilePage.appendChild(profileInfo);
      if (party.length > 1) {
        const lead = document.createElement('button'); lead.type = 'button'; lead.className = 'roster-button lead-button';
        lead.textContent = party[0].uid === entry.uid ? '首发伙伴' : '设为首发';
        lead.disabled = party[0].uid === entry.uid || state.busy || battleStatus() === 'active' || entry.当前HP <= 0;
        lead.addEventListener('click', () => managePartyAction(entry.uid, 'lead')); managePage.appendChild(lead);
      }
      const nature = first(entry, ['性格', 'nature'], '性格未记录');
      const expLine = document.createElement('p'); expLine.className = 'mon-exp'; expLine.textContent = `经验 ${first(entry, ['经验', 'exp'], '—')} · ${state.dex?.natureNames?.[normalizeLookup(nature)] || nature}${entry.训练性格 ? ' · 薄荷能力修正 '+(state.dex?.natureNames?.[normalizeLookup(entry.训练性格)] || entry.训练性格) : ''}`; profilePage.appendChild(expLine);
      const ability = document.createElement('p'); ability.className = 'mon-ability'; const abilityId = first(entry, ['特性', 'ability'], '未记录'); ability.textContent = `特性 · ${state.dex?.abilityNames?.[normalizeLookup(abilityId)] || abilityId}`; profilePage.appendChild(ability);
      const bondDisclosure = renderCompanionBond(entry, name); if (bondDisclosure) profilePage.appendChild(bondDisclosure);
      const iv = entry.个体值 || {}, ev = entry.努力值 || {}, actual = entry.能力值 || {};
      const readStat = (source, key) => {
        const raw = first(source, [key, key.toUpperCase()], undefined);
        if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) return NaN;
        const value = Number(raw); return Number.isFinite(value) ? value : NaN;
      };
      const stats = document.createElement('div'); stats.className = 'mvu-stats-grid';
      statList.forEach(([key, label]) => {
        const stat = document.createElement('div'); stat.className = 'mvu-stat';
        const statName = document.createElement('b'); statName.textContent = label;
        const actualValue = readStat(actual, key), ivValue = readStat(iv, key), evValue = readStat(ev, key);
        const statValue = document.createElement('span'); statValue.textContent = Number.isFinite(actualValue) ? String(actualValue) : '—';
        const detail = document.createElement('small'); detail.textContent = `IV ${Number.isFinite(ivValue) ? ivValue : '—'}${entry.极限训练===true||entry.极限训练项?.includes(key)?'（训练为31）':''} · EV ${Number.isFinite(evValue) ? evValue : '—'}`;
        stat.append(statName, statValue, detail); stats.appendChild(stat);
      }); statsPage.appendChild(stats);
      const values = statList.map(([key]) => readStat(actual, key));
      if (values.every(Number.isFinite)) {
        const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'); svg.classList.add('party-radar'); svg.setAttribute('viewBox', '-15 -10 190 180'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', '六项能力值雷达图，数值见下方');
        const points = (scale, data) => statList.map((_, i) => { const angle = -Math.PI / 2 + i * Math.PI / 3, radius = 60 * scale * (data ? data[i] : 1); return `${80 + Math.cos(angle) * radius},${80 + Math.sin(angle) * radius}`; }).join(' ');
        statList.forEach(([, label], i) => { const angle = -Math.PI / 2 + i * Math.PI / 3; const line = document.createElementNS(ns, 'line'); line.setAttribute('x1', '80'); line.setAttribute('y1', '80'); line.setAttribute('x2', String(80 + Math.cos(angle) * 60)); line.setAttribute('y2', String(80 + Math.sin(angle) * 60)); line.setAttribute('class', 'party-radar-axis'); svg.appendChild(line); const text = document.createElementNS(ns, 'text'); text.setAttribute('x', String(80 + Math.cos(angle) * 72)); text.setAttribute('y', String(80 + Math.sin(angle) * 72)); text.setAttribute('text-anchor', 'middle'); text.setAttribute('dominant-baseline', 'middle'); text.setAttribute('class', 'party-radar-label'); text.textContent = label; svg.appendChild(text); });
        [0.33, 0.66, 1].forEach(scale => { const ring = document.createElementNS(ns, 'polygon'); ring.setAttribute('points', points(scale)); ring.setAttribute('class', 'party-radar-ring'); svg.appendChild(ring); });
        const shape = document.createElementNS(ns, 'polygon'); const max = Math.max(...values, 1); shape.setAttribute('points', points(1, values.map(value => Math.max(0, value) / max))); shape.setAttribute('class', 'party-radar-value'); svg.appendChild(shape); statsPage.prepend(svg); const radarNote = document.createElement('p'); radarNote.className = 'party-radar-note'; radarNote.textContent = '按这只宝可梦的最高能力值归一，用于比较其自身各项能力。'; svg.after(radarNote);
      }
      const moves = Array.isArray(entry.招式) ? entry.招式 : [];
      const moveList = document.createElement('div'); moveList.className = 'mvu-moves';
      Array.from({ length: Math.max(4, moves.length) }, (_, index) => moves[index] || null).forEach(slot => {
        if (!slot) { const empty = document.createElement('span'); empty.className = 'party-move empty'; empty.textContent = '空招式槽'; moveList.appendChild(empty); return; }
        const move = moveById(slot.id || slot.招式 || slot.name), chip = document.createElement('details'); chip.className = 'party-move'; chip.dataset.type = String(move?.type || '').toLowerCase();
        const summary=document.createElement('summary'); const moveName=document.createElement('strong'); moveName.textContent=move?.name || slot.id || slot.招式 || slot.name; const moveType=document.createElement('span'); moveType.className='party-move-type'; moveType.textContent=typeName(move?.type); const movePp=document.createElement('span'); movePp.className='party-move-pp'; movePp.textContent=`PP ${first(slot,['PP','pp'],'—')}/${first(slot,['PP上限','maxpp'],'—')}`; summary.append(moveName,moveType,movePp);const explanation=document.createElement('p');explanation.textContent=learningMoveDetail(slot.id || slot.招式 || slot.name, slot);chip.append(summary,explanation);
        if (move?.description) chip.title = move.description;
        moveList.appendChild(chip);
      }); movesPage.appendChild(moveList);
      managePage.appendChild(renderMonManagement(entry, moves, id));
      const cosmeticSlots = state.cosmetics?.equipped?.伙伴?.[entry.uid] || state.cosmetics?.equipped?.全局 || {};
      const cosmeticCatalog = [...(state.cosmetics?.inventory || []), ...(state.cosmetics?.catalog || [])];
      const equippedEffects = Object.entries(cosmeticSlots).map(([slot, cosmeticId]) => ({slot, cosmetic:cosmeticCatalog.find(item=>item.id===cosmeticId)})).filter(row=>row.cosmetic);
      if (equippedEffects.length) { const effects = document.createElement('p'); effects.className = 'mon-cosmetic-effects'; effects.textContent = '舞台特效 · '+equippedEffects.map(row=>`${({aura:'光环',entry:'登场',move:'招式',outcome:'胜利'})[row.slot]||row.slot}：${row.cosmetic.name}`).join(' · '); profilePage.appendChild(effects); }
      if (canEditMvuRoster() && party.length > 1 && entry.uid !== undefined) {
        const actions = document.createElement('div'); actions.className = 'roster-actions';
        const deposit = document.createElement('button'); deposit.type = 'button'; deposit.className = 'roster-button'; deposit.textContent = '存入电脑';
        deposit.disabled = state.busy; deposit.addEventListener('click', () => moveBox(entry, 'deposit'));
        actions.appendChild(deposit); managePage.appendChild(actions);
      }
      const pendingMoves = Array.isArray(entry.待学招式) ? entry.待学招式 : [];
      if (pendingMoves.length) {
        const panel = document.createElement('section'); panel.className = 'learn-panel';
        const title = document.createElement('strong'); title.className = 'learn-title'; title.textContent = '待学新招式'+(pendingMoves.length>1?` · 依次处理 ${pendingMoves.length} 招`:''); panel.appendChild(title);
        pendingMoves.slice(0,1).forEach(rawMove => {
          const moveId = String(typeof rawMove === 'string' ? rawMove : first(rawMove, ['id', 'move'], '')).toLowerCase();
          if (!moveId) return;
          const move = moveById(moveId), row = document.createElement('div'); row.className = 'learn-row';
          const label = document.createElement('span'); label.textContent = move?.name || (typeof rawMove === 'string' ? rawMove : moveId);
          const choices = document.createElement('div'); choices.className = 'learn-choices';
          const currentMoves = Array.isArray(entry.招式) ? entry.招式 : [];
          Array.from({ length: 4 }, (_, index) => currentMoves[index] || null).forEach((current, index) => {
            const currentId = current && (current.id || current.招式 || current.name), currentMove = moveById(currentId);
            const button = document.createElement('button'); button.type = 'button'; button.className = 'learn-button';
            button.textContent = `替换 ${index + 1} · ${currentMove?.name || current?.名称 || currentId || '空招式槽'}`;
            button.disabled = !canLearnMove() || entry.uid === undefined || isHmMove(currentId) || index>currentMoves.length;
            button.addEventListener('click', () => learnMove(entry.uid, moveId, index + 1)); choices.appendChild(button);
          });
          const abandon = document.createElement('button'); abandon.type = 'button'; abandon.className = 'learn-button decline'; abandon.textContent = '放弃';
          abandon.disabled = !canLearnMove() || entry.uid === undefined;
          abandon.addEventListener('click', () => learnMove(entry.uid, moveId, 0)); choices.appendChild(abandon);
          row.append(label, choices); panel.appendChild(row);
        });
        if (!canLearnMove()) { const note = document.createElement('small'); note.className = 'learn-note'; note.textContent = '战斗中暂不能学习招式。'; panel.appendChild(note); }
        movesPage.appendChild(panel);
      }
      els.team.appendChild(card);
    });
    for (let index = party.length; index < 6; index++) {
      const emptySlot = document.createElement('div'); emptySlot.className = 'mvu-empty-slot';
      const number = document.createElement('b'); number.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('span'); label.textContent = '空队伍槽';
      emptySlot.append(number, label); els.team.appendChild(emptySlot);
    }
  }
  function renderMonManagement(entry, moves, speciesId) {
    const details = document.createElement('details'); details.className = 'mon-management';
    state.partyManagementDisclosure ||= {};
    const disclosureKey = String(entry.uid ?? '');
    details.open = Boolean(disclosureKey && state.partyManagementDisclosure[disclosureKey]);
    details.addEventListener('toggle', () => { if (disclosureKey) state.partyManagementDisclosure[disclosureKey] = details.open; });
    const summary = document.createElement('summary'); summary.textContent = '管理'; details.appendChild(summary);
    const panel = document.createElement('div'); panel.className = 'mon-management-panel';
    const allowed = battleStatus() !== 'active' && !state.busy && entry.uid !== undefined;
    const guard = document.createElement('small'); guard.className = 'management-note';
    if (battleStatus() === 'active') guard.textContent = '战斗中暂不能管理宝可梦。';
    else if (entry.uid === undefined) guard.textContent = '这只宝可梦没有可写回 MVU 的唯一编号。';
    else guard.textContent = '操作会直接更新人物卡 MVU。';

    const moveSection = document.createElement('div'); moveSection.className = 'management-section';
    const moveTitle = document.createElement('strong'); moveTitle.textContent = '忘掉招式'; moveSection.appendChild(moveTitle);
    const moveRow = document.createElement('div'); moveRow.className = 'management-row';
    const moveSelect = document.createElement('select'); moveSelect.className = 'management-select'; moveSelect.setAttribute('aria-label', nameOfMon(entry, speciesId) + '要忘掉的招式');
    moves.forEach((slot, index) => {
      const id = slot.id || slot.招式 || slot.name, def = moveById(id), option = document.createElement('option');
        option.value = String(index + 1); option.textContent = `${index + 1}. ${def?.name || slot.名称 || id || '招式'}${isHmMove(id)?' · 秘传':''}`;option.disabled=isHmMove(id)&&currentNodeId()!=='fuchsia';moveSelect.appendChild(option);
    });
    if (!moves.length) { const option = document.createElement('option'); option.value = ''; option.textContent = '没有可忘掉的招式'; moveSelect.appendChild(option); }
    const forget = document.createElement('button'); forget.type = 'button'; forget.className = 'management-button'; forget.textContent = '忘掉所选';
    forget.disabled = !allowed || moves.length <= 1 || [...moveSelect.options].every(option=>option.disabled);
    const confirm = document.createElement('div'); confirm.className = 'management-confirm'; confirm.hidden = true;
    const confirmText = document.createElement('span'); confirmText.textContent = '确认忘掉所选招式？队伍至少保留一招。';
    const confirmYes = document.createElement('button'); confirmYes.type = 'button'; confirmYes.className = 'management-button danger'; confirmYes.textContent = '确认忘掉';
    const confirmNo = document.createElement('button'); confirmNo.type = 'button'; confirmNo.className = 'management-button'; confirmNo.textContent = '取消';
    forget.addEventListener('click', () => { if (allowed && moves.length > 1) confirm.hidden = false; });
    confirmYes.disabled = !allowed || moves.length <= 1;
    confirmYes.addEventListener('click', () => { const slot = Number(moveSelect.value); if (confirm.hidden || !slot || slot < 1 || slot > moves.length) return; confirm.hidden = true; managePartyAction(entry.uid, isHmMove(moves[slot-1].id)?'forgetHm':'forget', { slot }); });
    confirmNo.addEventListener('click', () => { confirm.hidden = true; });
    confirm.append(confirmText, confirmYes, confirmNo); moveRow.append(moveSelect, forget); moveSection.append(moveRow, confirm);
    if (moves.length <= 1) { const note = document.createElement('small'); note.className = 'management-note'; note.textContent = '至少保留一招，当前不能忘掉最后一招。'; moveSection.appendChild(note); }
    if(moves.some(move=>isHmMove(move.id))){const note=document.createElement('small');note.className='management-note';note.textContent=currentNodeId()==='fuchsia'?'在浅红市，可请遗忘爷爷删除秘传招式。':'秘传招式须到浅红市找遗忘爷爷删除。';moveSection.appendChild(note);}
    panel.appendChild(moveSection);

    const heldId = String(first(entry, ['携带道具', 'heldItem', 'heldItemId'], '') || '');
    const heldSection = document.createElement('div'); heldSection.className = 'management-section';
    const heldTitle = document.createElement('strong'); heldTitle.textContent = '持有物'; heldSection.appendChild(heldTitle);
    const heldNow = document.createElement('small'); heldNow.className = 'management-note'; heldNow.textContent = `当前：${heldId ? itemName(heldId) : '无'}`; heldSection.appendChild(heldNow);
    const heldRow = document.createElement('div'); heldRow.className = 'management-row';
    const heldSelect = document.createElement('select'); heldSelect.className = 'management-select'; heldSelect.setAttribute('aria-label', nameOfMon(entry, speciesId) + '选择持有物');
    const heldDefault = document.createElement('option'); heldDefault.value = ''; heldDefault.textContent = '选择背包中的持有物'; heldSelect.appendChild(heldDefault);
    catalogEntries().filter(([itemId, def]) => String(first(def, ['category', '类别'], '')).toLowerCase() === 'held' && itemCount([itemId]) > 0).forEach(([itemId]) => {
      const option = document.createElement('option'); option.value = itemId; option.textContent = `${itemName(itemId)} ×${itemCount([itemId])}`; heldSelect.appendChild(option);
    });
    const hold = document.createElement('button'); hold.type = 'button'; hold.className = 'management-button'; hold.textContent = '装备';
    hold.disabled = !allowed || !heldSelect.value;
    const letter=document.createElement('textarea');letter.className='management-select';letter.maxLength=240;letter.rows=3;letter.hidden=true;letter.setAttribute('aria-label','邮件正文');letter.placeholder='写下想让伙伴带去的话（最多240字）';
    heldSelect.addEventListener('change',()=>{hold.disabled=!allowed||!heldSelect.value;letter.hidden=!heldSelect.value.endsWith('mail');});
    hold.addEventListener('click', () => { if (heldSelect.value){if(heldSelect.value.endsWith('mail')&&!letter.value.trim()){toast('请先写下邮件正文。');letter.focus();return;}managePartyAction(entry.uid, 'hold', { itemId: heldSelect.value,...(heldSelect.value.endsWith('mail')?{message:letter.value.trim()}:{}) });} });
    const take = document.createElement('button'); take.type = 'button'; take.className = 'management-button'; take.textContent = '取下'; take.disabled = !allowed || !heldId;
    take.addEventListener('click', () => { if (heldId) managePartyAction(entry.uid, 'take', { itemId: heldId }); });
    heldRow.append(heldSelect, hold, take); heldSection.append(heldRow,letter);
    if(entry.持有邮件?.message){const message=document.createElement('p');message.className='management-note';message.textContent=`${entry.持有邮件.sender||'训练家'}的信：${entry.持有邮件.message}`;heldSection.appendChild(message);}
    panel.appendChild(heldSection);

    const legalStones = Object.entries(evolutionStonesBySpecies).filter(([, ids]) => ids.includes(Number(speciesId))).map(([itemId]) => itemId);
    const availableStones = legalStones.filter(itemId => itemCount([itemId]) > 0);
    if(entry.待进化?.length)panel.appendChild(renderPendingEvolution(entry));
    const evolveSection = document.createElement('div'); evolveSection.className = 'management-section';
    const evolveTitle = document.createElement('strong'); evolveTitle.textContent = '石头进化'; evolveSection.appendChild(evolveTitle);
    const evolveRow = document.createElement('div'); evolveRow.className = 'management-row';
    const stoneSelect = document.createElement('select'); stoneSelect.className = 'management-select'; stoneSelect.setAttribute('aria-label', nameOfMon(entry, speciesId) + '选择进化石');
    if (availableStones.length) {
      availableStones.forEach(itemId => { const option = document.createElement('option'); option.value = itemId; option.textContent = `${itemName(itemId)} ×${itemCount([itemId])}`; stoneSelect.appendChild(option); });
    } else {
      const option = document.createElement('option'); option.value = ''; option.textContent = legalStones.length ? '背包没有适用的进化石' : '没有可用的石头进化'; stoneSelect.appendChild(option);
    }
    const evolve = document.createElement('button'); evolve.type = 'button'; evolve.className = 'management-button'; evolve.textContent = '使用进化石'; evolve.disabled = !allowed || availableStones.length === 0;
    evolve.addEventListener('click', () => { const itemId = stoneSelect.value; if (itemId && availableStones.includes(itemId)) managePartyAction(entry.uid, 'evolve', { itemId }); });
    evolveRow.append(stoneSelect, evolve); evolveSection.appendChild(evolveRow);
    const evolveNote = document.createElement('small'); evolveNote.className = 'management-note';
    evolveNote.textContent = availableStones.length ? '确认使用后消耗一颗石头。进化成关都以外的物种需要先升级全国图鉴。' : legalStones.length ? '背包中没有这只宝可梦适用的进化石。' : '此宝可梦没有可用的石头进化方式。';
    evolveSection.appendChild(evolveNote); panel.appendChild(evolveSection);
    panel.appendChild(renderReleaseControl(entry, allowed));
    panel.appendChild(guard); details.appendChild(panel); return details;
  }
  function renderReleaseControl(entry, allowed) {
    const section=document.createElement('div');section.className='management-section';
    const begin=document.createElement('button');begin.type='button';begin.className='management-button danger';begin.textContent='放生';begin.disabled=!allowed;
    const confirmation=document.createElement('div');confirmation.className='management-confirm';confirmation.hidden=true;
    const label=document.createElement('span');label.textContent=`确认放生${first(entry,['昵称','name'],'这只宝可梦')}？放生后无法找回。`;
    const yes=document.createElement('button');yes.type='button';yes.className='management-button danger';yes.textContent='确认永久放生';yes.disabled=!allowed;
    const no=document.createElement('button');no.type='button';no.className='management-button';no.textContent='取消';
    begin.addEventListener('click',()=>{if(allowed)confirmation.hidden=false;});
    no.addEventListener('click',()=>{confirmation.hidden=true;});
    yes.addEventListener('click',()=>{if(!allowed||confirmation.hidden||state.busy)return;confirmation.hidden=true;managePartyAction(entry.uid,'release',{confirmed:true});});
    confirmation.append(label,yes,no);section.append(begin,confirmation);return section;
  }
  function nameOfMon(entry, speciesId) { return String(first(entry, ['昵称', 'name'], speciesById(speciesId)?.name || '宝可梦')); }
  function renderPendingEvolution(entry) {
    const pending=entry.待进化[0],section=document.createElement('section');section.className='evolution-showcase';
    const before=document.createElement('img');before.src=assetUrl(pending.from,isShiny(entry));before.alt=entry.昵称||'进化前';
    const after=document.createElement('img');after.src=assetUrl(pending.to,isShiny(entry));after.alt=speciesById(pending.to)?.name||'进化后';
    const label=document.createElement('strong');label.textContent=`${entry.昵称||'伙伴'}可以进化为${after.alt}`;
    const yes=document.createElement('button');yes.type='button';yes.textContent='确认进化';
    const no=document.createElement('button');no.type='button';no.textContent='这次不进化';
    yes.disabled=no.disabled=state.busy||battleStatus()==='active';
    yes.addEventListener('click',()=>managePartyAction(entry.uid,'evolutionConfirm',{decisionId:pending.id}));
    no.addEventListener('click',()=>managePartyAction(entry.uid,'evolutionCancel',{decisionId:pending.id}));
    section.append(before,after,label,yes,no);return section;
  }
  async function managePartyAction(uid, operation, extra = {}) {
    if (state.busy || battleStatus() === 'active' || uid === undefined || uid === null) return;
    if (operation === 'forget' && getParty().find(mon => mon.uid === uid)?.招式?.length <= 1) return toast('至少要保留一招。');
    state.busy = true; renderWorld();
    try {
      const result = await api('/api/party', { method: 'POST', body: JSON.stringify({ operation, uid, ...extra }) });
      applyWorld(result);
      const item = extra.itemId ? itemName(extra.itemId) : '';
      toast(({ release:'已放生这只宝可梦。', forget: '已忘掉所选招式。', hold: `已装备${item}。`, take: '已取下持有物。', evolve: `已使用${item}。` })[operation] || '队伍已更新。');
    } catch (error) { showPersistentError(error.message || '队伍管理失败。', () => managePartyAction(uid, operation, extra)); }
    finally { state.busy = false; renderWorld();if(['rename','keepName'].includes(operation)&&state.battle?.ended)renderBattleResult(state.battle); }
  }
  function normalizeItemList(items) {
    if (Array.isArray(items)) return items.map(item => typeof item === 'string' ? [item, 1] : [first(item, ['id', 'key', '名称', 'name'], 'item'), safeNum(first(item, ['数量', 'count', 'quantity'], 1))]);
    if (items && typeof items === 'object') return Object.entries(items).map(([id, count]) => [id, safeNum(typeof count === 'object' ? first(count, ['数量', 'count'], 0) : count)]);
    return [];
  }
  let itemCatalogCache = null;
  function catalogIndex() {
    const catalog = state.items?.items || state.items?.catalog || state.items;
    const machines = state.machines;
    if (itemCatalogCache?.catalog === catalog && itemCatalogCache?.machines === machines) return itemCatalogCache;
    const entries=Array.isArray(catalog)?catalog.map(item => [String(first(item, ['id', 'key', 'item'], '')), item]).filter(([id]) => id):catalog&&typeof catalog==='object'?Object.entries(catalog).map(([id, definition]) => [id, typeof definition === 'object' ? definition : { id, name: itemLabels[id.toLowerCase()] || id }]):[];
    entries.push(...(machines||[]).map(machine=>[String(machine.id),machine]));
    const index = new Map();
    for (const [id, definition] of entries) {
      const keys=[String(id).toLowerCase(),String(first(definition,['id','key'],'')).toLowerCase()];
      for (const key of keys) if (key && !index.has(key)) index.set(key,definition);
    }
    return itemCatalogCache={catalog,machines,entries,index};
  }
  function catalogEntries() { return catalogIndex().entries; }
  function itemDefinition(id) { return catalogIndex().index.get(String(id || '').toLowerCase()) || {}; }
  const chineseText = /[㐀-鿿豈-﫿]/;
  function textValue(value) { return typeof value === 'string' ? value.trim() : ''; }
  function hasChineseText(value) { return chineseText.test(textValue(value)); }
  function preferredText(values, fallback = '') {
    const texts = values.map(textValue).filter(Boolean);
    return texts.find(hasChineseText) || texts[0] || fallback;
  }
  function machineMoveName(def) {
    if (!def || (def.kind !== 'tm' && def.kind !== 'hm')) return '';
    const move = def.move && state.moves ? moveById(def.move) : null;
    const name = preferredText([def.moveNameZh, def.moveName, move?.name]);
    if (!name) return '';
    const number = Number(def.number);
    return Number.isInteger(number) && number > 0 ? `${def.kind === 'hm' ? 'HM' : 'TM'}${String(number).padStart(2, '0')} ${name}` : name;
  }
  function itemName(id) {
    const def = itemDefinition(id), fallback = itemLabels[String(id).toLowerCase()] || id;
    return String(preferredText([def.nameZh, def['中文名'], def['名称'], def.name, def.label, machineMoveName(def), fallback]));
  }
  function itemDescription(id, def = itemDefinition(id)) {
    const definition = def || {};
    const direct = preferredText([definition.descriptionZh, definition.descZh, definition['说明'], definition['中文说明'], definition.description, definition.effectDescription, definition['效果说明']]);
    if (direct) return direct;
    if (definition.kind !== 'tm' && definition.kind !== 'hm') return '';
    const move = definition.move && state.moves ? moveById(definition.move) : null;
    return preferredText([definition.moveDescriptionZh, move?.description]);
  }
  function rewardItemLabel(item) {
    const provided = textValue(first(item, ['名称', 'name', 'label'], ''));
    const id = first(item, ['id', 'key'], '');
    const catalogued = id === '' || id === null || id === undefined ? '' : itemName(id);
    return !hasChineseText(provided) && hasChineseText(catalogued) ? catalogued : provided || catalogued || '道具';
  }
  function renderHudTabs() {
    if (els.hudTabs) els.hudTabs.querySelectorAll('[data-hud-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.hudTab === state.hudTab)));
    document.querySelectorAll('[data-hud-panel]').forEach(panel => { panel.hidden = panel.dataset.hudPanel !== state.hudTab; });
  }
  function selectHudTab(tab) {
    if (!['team', 'bag', 'tasks', 'shop', 'map'].includes(tab)) return;
    state.hudTab = tab; document.body.dataset.hudTab = tab; renderWorld();
  }
  function companionBondFor(entry, world = state.world) {
    if (typeof entry?.uid !== 'string' || !entry.uid || !Object.hasOwn(world?.羁绊?.伙伴 || {}, entry.uid)) return null;
    const record = world.羁绊.伙伴[entry.uid];
    if (!record || typeof record !== 'object') return null;
    return {
      trust: Number.isInteger(record.信赖) ? record.信赖 : null,
      mood: typeof record.心情 === 'string' ? record.心情 : '',
      memories: [...new Set((record.共同记忆 || []).map(item => first(item, ['事件', 'event'], '')).filter(Boolean).reverse())].slice(0, 3),
    };
  }
  function renderCompanionBond(entry, name) {
    const panel = document.createElement('details'); panel.className = 'companion-bond';
    panel.open=state.companionOpen?.[entry.uid]===true;
    panel.addEventListener('toggle',()=>{state.companionOpen={...(state.companionOpen||{}),[entry.uid]:panel.open};});
    const title = document.createElement('summary'); title.className = 'companion-bond-title';
    const current=state.companionship?.benefits?.find(item=>item.uid===entry.uid);
    title.textContent='共同旅程'+(current?` · ${current.currentTier} · 信赖 ${current.trust}/100`:'');panel.appendChild(title);
    const record = companionBondFor(entry);
    if (record) {
      const details = document.createElement('p'); details.className = 'companion-bond-details';
      const trust = record.trust === null ? '信赖尚未记录' : `信赖 ${record.trust}/100`;
      details.textContent = `${trust}${record.mood ? ` · 心情 ${record.mood}` : ''}`; panel.appendChild(details);
      const benefits=state.companionship?.benefits?.find(item=>item.uid===entry.uid);
      if(benefits){
        if(benefits.trust===100){panel.classList.add('is-bond-max');const badge=document.createElement('strong');badge.className='companion-max-badge';badge.textContent='心意相通';panel.appendChild(badge);for(let i=0;i<7;i++){const mote=document.createElement('i');mote.className='companion-bond-mote';mote.setAttribute('aria-hidden','true');mote.style.setProperty('--mote-index',i);panel.appendChild(mote);}}
        const progress=document.createElement('progress');progress.className='companion-trust-progress';progress.max=100;progress.value=benefits.trust;progress.setAttribute('aria-label',`${name}信赖 ${benefits.trust}/100`);panel.appendChild(progress);
        const effect=document.createElement('p');effect.className='companion-benefits';
        effect.textContent=`${benefits.currentTier} · 战后经验 +${benefits.experienceBonusPercent}% · 休憩恢复 ${benefits.campHpPercent}% HP${benefits.campPp?` / 每招 ${benefits.campPp} PP`:''}`;panel.appendChild(effect);
        if(state.world?.设置?.bondBattleEffects!==false&&(benefits.battleEffects?.inboundAccuracyMultiplier<1||benefits.battleEffects?.critStageBonus)){
          const battle=document.createElement('small');battle.className='companion-friendship';const buffs=[];
          if(benefits.battleEffects.inboundAccuracyMultiplier<1)buffs.push(`对手普通命中检定 ×${benefits.battleEffects.inboundAccuracyMultiplier}`);
          if(benefits.battleEffects.critStageBonus)buffs.push(`要害等级 +${benefits.battleEffects.critStageBonus}`);
          battle.textContent='羁绊辅助：'+buffs.join(' · ');panel.appendChild(battle);
        }
        const next=document.createElement('small');next.className='companion-next-tier';next.textContent=benefits.nextThreshold===null?'已达到最高羁绊档位':`距离下一档还差 ${Math.max(0,benefits.nextThreshold-benefits.trust)} 信赖`;panel.appendChild(next);
      }
      if(Number.isInteger(entry.亲密度)){const value=document.createElement('small');value.className='companion-friendship';value.textContent=`亲密度 ${entry.亲密度}/255 · 报恩、迁怒与对应进化`;panel.appendChild(value);}
      if (record.memories.length) {
        const list = document.createElement('ul'); list.className = 'companion-memories';
        record.memories.forEach(memory => { const item = document.createElement('li'); item.textContent = memory; list.appendChild(item); });
        panel.appendChild(list);
      } else {
        const empty = document.createElement('p'); empty.className = 'companion-bond-empty'; empty.textContent = '还没有记录共同记忆。'; panel.appendChild(empty);
      }
    } else {
      const empty = document.createElement('p'); empty.className = 'companion-bond-empty'; empty.textContent = typeof entry?.uid === 'string' && entry.uid ? '还没有羁绊记录。' : '这只宝可梦没有可识别的伙伴 UID。'; panel.appendChild(empty);
    }
    if (nativeMode && embedded && typeof entry?.uid === 'string' && entry.uid) {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'companion-bond-button'; button.textContent = '与伙伴露营 / 休憩';
      button.addEventListener('click', () => {
        try { sendStageStoryIntent('camp', { mode:'rest' }, '与伙伴露营 / 休憩'); }
        catch (error) { toast(error.message || '无法将相处行动写入故事输入框。'); }
      });
      panel.appendChild(button);
    }
    return panel;
  }
  function sendStageStoryIntent(action, payload, label) {
    if (!nativeMode || !embedded) return false;
    sendBridgeMessage({ type: 'story-intent', action, payload, label });
    return true;
  }
  function questActionFor(task, node) {
    if(task?.category==='deep-quest'||String(task?.id||'').startsWith('deep-quest:'))return '';
    if (!task?.questId || task.category !== 'npc-quest' || node?.kind !== 'town') return '';
    const assignedId = String(first(task, ['委托地点ID', 'locationId', 'location'], '') || '').trim();
    const assignedName = String(first(task, ['委托地点', 'locationName'], '') || '').trim();
    if (![String(node.id || ''), String(node.name || '')].some(value => value && (assignedId === value || assignedName === value))) return '';
    const status = String(first(task, ['状态', 'status'], ''));
    if (status === '可交付') return 'quest-turn-in';
    if (status === '未接取' || status === '可接取') return 'quest-accept';
    return '';
  }
  async function performQuestAction(action,payload){
    if(state.busy||battleStatus()==='active')return;
    if(!['quest-accept','quest-turn-in','deep-quest-accept','deep-quest-advance','deep-quest-claim'].includes(action))throw Error('未知委托操作。');
    state.busy=true;renderTasks();
    try{
      const result=await api('/api/scene',{method:'POST',body:JSON.stringify({action,payload})});
      applyWorld(result);const receipt=result.questActionResult||result.world?.剧情?.委托回执;
      const questId=receipt?.questId||payload.deepQuestId||payload.questId;
      const study=window.KantoAtelier?.questProfiles[questId];
      if(!embedded && study && (receipt?.type==='completed'||['deep-quest-claim','quest-turn-in'].includes(action))){
        window.KantoJourneyFx.play(document.body,{kind:'quest',identity:questId,title:receipt?.title||study.name,detail:'工坊解锁「'+study.name+'」'},{reduced:state.reducedEffects});
      }
      toast(receipt?.action===action?receipt.result:'委托记录已更新。');
    }catch(error){showPersistentError(error.message||'委托操作失败。',()=>performQuestAction(action,payload));}
    finally{state.busy=false;renderWorld();}
  }
  function renderQuestDeliveries(container){
    const node=currentLocation(),deliveries=[];
    for(const task of state.world?.任务||[]){
      const deep=deepQuestViewFor(task);
      if(deep?.status==='ready'&&deep.action)deliveries.push({action:deep.action.id,payload:deep.action.payload,label:(deep.action.id==='deep-quest-claim'?'领取奖励：':'报告阶段：')+deep.title,enabled:deep.action.enabled!==false,reason:deep.action.reason});
      else if(questActionFor(task,node)==='quest-turn-in')deliveries.push({action:'quest-turn-in',payload:{questId:task.questId},label:'交付委托：'+(task.标题||task.name),enabled:true});
    }
    if(!deliveries.length)return;
    const section=document.createElement('section');section.className='inventory-quest-deliveries';const title=document.createElement('strong');title.textContent='可交付委托';section.appendChild(title);
    for(const entry of deliveries){const button=document.createElement('button');button.type='button';button.textContent=entry.label;button.title=entry.reason||'';button.disabled=state.busy||!entry.enabled;button.addEventListener('click',()=>performQuestAction(entry.action,entry.payload));section.appendChild(button);}
    container.appendChild(section);
  }
  function deepQuestViewFor(task) {
    if (task?.category !== 'deep-quest' && !String(task?.id || '').startsWith('deep-quest:')) return null;
    const id = String(task.questId || String(task.id || '').replace(/^deep-quest:/, ''));
    const quests = state.gadgets?.quests;
    if (Array.isArray(quests)) return quests.find(quest => String(quest?.id || '') === id) || null;
    if (quests && typeof quests === 'object') return quests[id] || null;
    return null;
  }
  function taskStatusValue(task, deepView = null) {
    const status = deepView?.status;
    if (status === 'active') return '进行中';
    if (status === 'ready') return '可推进';
    if (status === 'completed') return '已完成';
    if (status === 'unaccepted') return '未接取';
    return String(first(task, ['状态', 'status'], '进行中'));
  }
  function taskMatchesLocation(task, deepView, node) {
    if (!node) return false;
    const assigned = [
      first(deepView, ['location'], ''), first(deepView, ['locationName'], ''),
      first(task, ['委托地点ID', 'locationId'], ''), first(task, ['委托地点', 'locationName', 'location'], ''),
    ].map(value => String(value || '').trim()).filter(Boolean);
    return [String(node.id || ''), String(node.name || '')].some(value => value && assigned.includes(value));
  }
  function renderDeepQuestControls(row, quest, title) {
    if (!quest) {
      const note = document.createElement('p'); note.className = 'task-prerequisite';
      note.textContent = '委托详情尚未载入；当前只能查看已记录的任务摘要。'; row.appendChild(note);
      return;
    }
    const questId = String(quest.id || '');
    const stage = quest.currentStage && typeof quest.currentStage === 'object' ? quest.currentStage : null;
    const stageIndex = Number.isInteger(quest.stageIndex) ? quest.stageIndex : null;
    const stageCount = Number.isInteger(quest.stageCount) ? quest.stageCount : null;
    const stageTitle = String(stage?.title || '');
    const stageLine = document.createElement('p'); stageLine.className = 'task-stage-line';
    const stageNumber = stageIndex === null ? '' : `阶段 ${Math.min(stageIndex + 1, stageCount || stageIndex + 1)}${stageCount ? ` / ${stageCount}` : ''}`;
    stageLine.textContent = [stageNumber, stageTitle].filter(Boolean).join(' · ');
    if (stageLine.textContent) row.appendChild(stageLine);
    if (stage?.description) { const detail = document.createElement('p'); detail.className = 'task-stage-description'; detail.textContent = String(stage.description); row.appendChild(detail); }
    if (quest.reason && quest.reason !== '请先选择一项调查方案。') { const reason = document.createElement('p'); reason.className = 'task-prerequisite'; reason.textContent = String(quest.reason); row.appendChild(reason); }
    if (quest.status === 'unaccepted') {
      const choices = Array.isArray(quest.choices) ? quest.choices : [];
      if (choices.length) {
        const choiceList = document.createElement('ul'); choiceList.className = 'task-choice-list';
        choices.forEach(choice => {
          const item = document.createElement('li'); item.textContent = String(choice.label || '委托方案');
          if (choice.echo) { const echo = document.createElement('small'); echo.textContent = String(choice.echo); item.appendChild(echo); }
          if (choice.reason) { const reason = document.createElement('small'); reason.className = 'task-choice-reason'; reason.textContent = String(choice.reason); item.appendChild(reason); }
          const accept=document.createElement('button');accept.type='button';accept.className='task-deep-action';accept.textContent='选择方案并接取';accept.disabled=state.busy||choice.enabled===false||!nativeMode||!embedded;
          accept.addEventListener('click',()=>performQuestAction('deep-quest-accept',{...choice.payload,deepQuestId:questId,choiceId:choice.id}));item.appendChild(accept);
          choiceList.appendChild(item);
        });
        row.appendChild(choiceList);
      }
    } else if (quest.status === 'ready' && quest.action) {
      const action = quest.action, actionId = String(action.id || '');
      if (['deep-quest-advance', 'deep-quest-claim'].includes(actionId)) {
        if (action.reason && action.enabled === false) { const reason = document.createElement('p'); reason.className = 'task-prerequisite'; reason.textContent = String(action.reason); row.appendChild(reason); }
        const button = document.createElement('button'); button.type = 'button'; button.className = 'task-deep-action';
        button.textContent = actionId === 'deep-quest-claim' ? '完成并领取奖励' : '报告并推进阶段';
        button.disabled = state.busy || action.enabled === false || !nativeMode || !embedded;
        if (action.reason) button.title = String(action.reason);
        button.addEventListener('click', () => {
          if (button.disabled || !questId) return;
          const payload = { ...(action.payload || {}), deepQuestId: questId };
          performQuestAction(actionId,payload);
        });
        row.appendChild(button);
      }
    }
  }
  function renderTasks() {
    function appendQuestStageButton(row,payload) {
      const button=document.createElement('button');
      button.type='button';
      button.textContent='在舞台与委托人会面';
      button.disabled=state.busy;
      button.addEventListener('click',()=>sendStageStoryIntent('quest-preview',payload,button.textContent));
      row.appendChild(button);
    }
    const raw = first(state.world || {}, ['任务', 'quests', 'tasks'], []);
    els.tasksList.replaceChildren();
    const tasks = Array.isArray(raw) ? raw : raw && typeof raw === 'object' ? Object.entries(raw).map(([id, value]) => typeof value === 'object' ? { id, ...value } : { id, status: value }) : [];
    if (!tasks.length) { const empty = document.createElement('p'); empty.className = 'team-empty'; empty.textContent = '当前 MVU 没有登记任务。'; els.tasksList.appendChild(empty); return; }
    const node = currentLocation();
    const statusFor = entry => typeof taskStatusValue === 'function' ? taskStatusValue(entry.task, entry.deep) : String(first(entry.task, ['状态', 'status'], '进行中'));
    const matchesLocation = entry => {
      if (typeof taskMatchesLocation === 'function') return taskMatchesLocation(entry.task, entry.deep, node);
      const assigned = [first(entry.task, ['委托地点ID', 'locationId'], ''), first(entry.task, ['委托地点', 'locationName', 'location'], '')].map(value => String(value || '').trim());
      return !!node && [String(node.id || ''), String(node.name || '')].some(value => value && assigned.includes(value));
    };
    const entries = tasks.map(task => ({ task, deep: typeof deepQuestViewFor === 'function' ? deepQuestViewFor(task) : null }))
      .filter(entry => !['未接取', '可接取', 'unaccepted', 'available'].includes(statusFor(entry)));
    const matches = {
      location: matchesLocation,
      active: entry => statusFor(entry) === '进行中',
      ready: entry => ['可交付', '可推进'].includes(statusFor(entry)),
      all: () => true,
    };
    const labels = { location: '当前地点', active: '进行中', ready: '可交付', all: '全部' };
    const counts = Object.fromEntries(Object.entries(matches).map(([key, match]) => [key, entries.filter(match).length]));
    if (!matches[state.taskFilter] || !state.taskFilter) state.taskFilter = counts.active ? 'active' : 'location';
    const filters = document.createElement('div'); filters.className = 'task-filters'; filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', '任务筛选');
    Object.entries(labels).forEach(([key, label]) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'task-filter';
      button.textContent = `${label} ${counts[key]}`; button.setAttribute('aria-pressed', String(state.taskFilter === key));
      button.addEventListener('click', () => { state.taskFilter = key; renderTasks(); });
      filters.appendChild(button);
    });
    els.tasksList.appendChild(filters);
    const visible = entries.filter(matches[state.taskFilter]);
    if (!visible.length) { const empty = document.createElement('p'); empty.className = 'task-empty'; empty.textContent = state.taskFilter === 'location' ? '当前地点没有可显示的任务。' : `没有符合“${labels[state.taskFilter]}”的任务。`; els.tasksList.appendChild(empty); return; }
    visible.forEach(({task, deep}) => {
      const row = document.createElement('article'); row.className = 'task-row';
      const title = document.createElement('strong'); title.textContent = String(first(task, ['标题', '名称', 'name', 'title', 'id'], '旅程任务'));
      const status = document.createElement('span'); status.className = 'task-status';
      status.textContent = String(deep ? ({unaccepted:'未接取',active:'进行中',ready:'可推进',completed:'已完成'}[deep.status] || statusFor({task, deep})) : statusFor({task, deep}));
      const description = document.createElement('p'); description.className = 'task-description'; description.textContent = String(first(deep, ['description'], first(task, ['描述', 'description', '目标', 'objective'], '')));
      row.append(title, status); if (description.textContent) row.appendChild(description);
      if (task.category === 'npc-quest' || task.questId) {
        const details = document.createElement('p'); details.className = 'task-quest-details';
        const npc = String(first(deep, ['npcName'], first(task, ['委托人', 'npcName'], '')) || ''), location = String(first(deep, ['locationName'], first(task, ['委托地点', 'locationName'], '')) || ''), reward = String(first(deep, ['rewardPreview'], first(task, ['奖励预告', 'rewardPreview'], '')) || '');
        const rewardLabel=status.textContent==='已完成'?'奖励记录':'奖励预告';
        details.textContent = [npc && `委托人：${npc}`, location && `交付地点：${location}`, reward && `${rewardLabel}：${reward}`].filter(Boolean).join(' · ');
        if (details.textContent) row.appendChild(details);
        const generated = first(task, ['AI生成', 'aiGenerated', 'generatedByAi', 'ai_generated'], false);
        const generator = first(task, ['生成来源', 'source', 'generatedBy'], '');
        if (generated === true || /(?:ai|模型|generated)/i.test(String(generator || ''))) {
          const marker = document.createElement('small'); marker.className = 'task-ai-marker'; marker.textContent = 'AI 生成委托'; row.appendChild(marker);
        }
      }
      const amount=Number(first(deep?.currentStage, ['progress'], first(task,['进度','progress'],NaN))),goal=Number(first(deep?.currentStage, ['target'], first(task,['目标','target'],NaN)));
      if(Number.isFinite(amount)&&Number.isFinite(goal)&&goal>0){
        const progress=document.createElement('progress');progress.className='task-progress';progress.max=goal;progress.value=Math.min(goal,Math.max(0,amount));progress.setAttribute('aria-label',title.textContent+'进度');
        const count=document.createElement('small');count.className='task-progress-count';count.textContent=Math.min(goal,Math.max(0,amount))+' / '+goal;
        row.append(progress,count);
      }
      if (deep && typeof renderDeepQuestControls === 'function') renderDeepQuestControls(row, deep, title);
      const action = questActionFor(task, node);
      if (action && nativeMode && embedded) {
        const npcName = String(first(task, ['委托人', 'npcName'], '') || ''), questId = String(task.questId);
        const button = document.createElement('button'); button.type = 'button'; button.className = 'task-quest-action';
        button.textContent = action === 'quest-turn-in' ? '交付并领取奖励' : '接取委托';button.disabled=state.busy;
        button.addEventListener('click', () => {
          performQuestAction(action,{questId,npcName});
        });
        row.appendChild(button);
      }
      if(nativeMode&&embedded&&taskMatchesLocation(task,deep,node)&&!['已完成','completed'].includes(taskStatusValue(task,deep))){
        if(deep?.id)appendQuestStageButton(row,{deepQuestId:deep.id});
        else if(task.category==='npc-quest'&&task.questId)appendQuestStageButton(row,{questId:task.questId});
      }
      els.tasksList.appendChild(row);
    });
  }
  async function useMvuItem(item, uid, options={}) {
    const fieldItem=itemDefinition(item).outside?.field;
    if (state.busy || state.writable===false || battleStatus() === 'active' || !item || !fieldItem&&uid==null || !itemCount([item])) return;
    state.busy = true; renderWorld();
    try {
      const result = await api('/api/item', { method: 'POST', body: JSON.stringify({ item, uid, ...options }) });
      applyWorld(result); toast(itemName(item) + '已使用。');
    } catch (error) { showPersistentError(error.message || '道具使用失败。', () => useMvuItem(item, uid, options)); }
    finally { state.busy = false; renderWorld(); }
  }
  async function buyItem(item, requestedCount) {
    if (state.busy || battleStatus() === 'active' || !isTown() || !item) return;
    const count = Math.max(1, Math.min(99, safeNum(requestedCount ?? els.shopCount.value, 1)));
    state.busy = true; renderWorld();
    try {
      const result = await api('/api/shop', { method: 'POST', body: JSON.stringify({ item, count }) });
      applyWorld(result); toast('已购买' + itemName(item) + ' ×' + count + '。');
    } catch (error) { showPersistentError(error.message || '购买失败。', () => buyItem(item, count)); }
    finally { state.busy = false; renderWorld(); }
  }
  function confirmShopPurchase(id,count) {
    if(state.busy||battleStatus()==='active')return;
    const definition=itemDefinition(id),price=Number(first(definition,['price','价格','cost'],NaN)),total=price*count;
    if(!Number.isFinite(total))return;
    const dialog=document.createElement('dialog');dialog.className='shop-confirm';dialog.setAttribute('aria-label','确认购买');
    const heading=document.createElement('h2');heading.textContent='购买'+itemName(id)+'？';
    const content=document.createElement('p');content.textContent=`${count} 个 · 共 ₽${total}`;
    const balance=document.createElement('p');balance.className='shop-confirm-balance';balance.textContent='购买后余额 ₽'+Math.max(0,Number(state.world?.训练家?.金钱||0)-total);
    const form=document.createElement('form');form.method='dialog';
    for(const [value,label]of [['cancel','取消'],['buy','确认购买']]){const button=document.createElement('button');button.type='submit';button.value=value;button.textContent=label;if(value==='cancel')button.autofocus=true;form.appendChild(button);}
    dialog.append(heading,content,balance,form);document.body.appendChild(dialog);
    dialog.addEventListener('close',()=>{const confirmed=dialog.returnValue==='buy';dialog.returnValue='';dialog.remove();if(confirmed)void buyItem(id,count);},{once:true});
    dialog.showModal();
  }
  function renderShop() {
    const shop=state.shop||{},town=isTown(),canShop=town&&shop.available===true&&battleStatus()!=='active';
    const ids=canShop&&Array.isArray(shop.items)?shop.items.map(String):[];
    const entries=ids.map(id=>{
      const def=itemDefinition(id);
      return {id,name:itemName(id),image:def.image||'',price:Number(first(def,['price','价格','cost'],NaN)),effect:itemDescription(id,def)};
    });
    // Inventory counts, money and busy state change frequently. Keep the
    // actual controls until the location's stock or item definitions change.
    const key=JSON.stringify([canShop,entries]);
    let cache=state.shopRenderCache;
    if(!cache||cache.key!==key){
      const note=document.createElement('p');note.className='shop-note';
      els.shopItems.replaceChildren(note);
      cache=state.shopRenderCache={key,note,rows:[]};
      if(!entries.length){cache.empty=document.createElement('p');cache.empty.className='shop-empty';els.shopItems.appendChild(cache.empty);}
      for(const entry of entries){
        const row=document.createElement('div');row.className='shop-item-row';
        const name=document.createElement('strong');name.textContent=entry.name;
        if(entry.image){const icon=document.createElement('img');icon.className='item-sprite';icon.alt='';icon.src=assetHref(entry.image);icon.onerror=()=>{icon.hidden=true;};name.className='item-illustrated';name.appendChild(icon);}
        const detail=document.createElement('span');
        const effect=document.createElement('small');effect.className='item-effect';effect.textContent=entry.effect;
        const receipt=document.createElement('small');receipt.className='shop-receipt';
        const button=document.createElement('button');button.type='button';
        button.addEventListener('click',()=>{
          if(button.getAttribute('aria-disabled')==='true')return;
          confirmShopPurchase(entry.id,Math.max(1,Math.min(99,safeNum(els.shopCount.value,1))));
        });
        row.append(name,detail,effect,receipt,button);els.shopItems.appendChild(row);
        cache.rows.push({...entry,detail,receipt,button});
      }
    }
    const text=(node,value)=>{if(node.textContent!==value)node.textContent=value;};
    text(cache.note,canShop?(shop.title||'挑选旅途需要的物品。'):String(shop.reason||(town?'当前商店暂不可用。':'商店只在城镇开放。')));
    if(els.shopReturn)els.shopReturn.hidden=canShop;
    if(cache.empty)text(cache.empty,canShop?'当前商店没有可购买的物品。':shop.reason?'返回城镇后可再次查看库存。':'当前没有可购买的物品。');
    const quantity=Math.max(1,Math.min(99,safeNum(els.shopCount.value,1))),money=Number(state.world?.训练家?.金钱||0);
    for(const row of cache.rows){
      const total=row.price*quantity,valid=Number.isFinite(row.price),label=money<total?'金币不足':`购买 ×${quantity}`;
      text(row.detail,'₽'+(valid?row.price:'—')+' · 背包 ×'+itemCount([row.id]));
      text(row.receipt,valid?`共 ₽${total} · 购买后 ₽${Math.max(0,money-total)}`:'');
      text(row.button,label);
      const disabled=String(state.busy||!canShop||!valid||money<total),name=label+' '+row.name;
      // Keep keyboard focus while a purchase is settling. The activation
      // handler checks this state, so pointer and keyboard are both blocked.
      if(row.button.getAttribute('aria-disabled')!==disabled)row.button.setAttribute('aria-disabled',disabled);
      if(row.button.getAttribute('aria-label')!==name)row.button.setAttribute('aria-label',name);
    }
  }
  function learningMoveDetail(id, slot) {
    const move=moveById(id)||{}, parts=[move.name||id||'招式'];
    parts.push(typeName(move.type));
    parts.push(({Physical:'物理',Special:'特殊',Status:'变化',physical:'物理',special:'特殊',status:'变化'})[move.category]||move.category||'类别未记录');
    const power=move.power??move.basePower; parts.push(`威力 ${power||'—'}`);
    parts.push(`命中 ${move.accuracy===true?'必中':move.accuracy!=null?move.accuracy+'%':'—'}`);
    parts.push(slot?`PP ${first(slot,['PP','pp'],'—')}/${first(slot,['PP上限','maxpp'],'—')}`:`PP ${move.pp??'—'}`);
    parts.push(move.description||'暂无效果说明'); return parts.join(' · ');
  }
  function renderLearningChoice(mon, moveId, machine, onClose) {
    const panel=document.createElement('section'); panel.className='battle-learn';
    const header=document.createElement('div'); header.className='battle-learn-header';
    const sprite=document.createElement('img'); sprite.src=assetUrl(dexId(mon),isShiny(mon)); sprite.alt=mon.昵称||'宝可梦';
    const heading=document.createElement('strong'); heading.textContent=`${mon.昵称||'宝可梦'}想学习${moveById(moveId)?.name||moveId}！`;
    header.append(sprite,heading); panel.appendChild(header);
    const incoming=document.createElement('p'); incoming.className='battle-learn-new'; incoming.textContent='新招式：'+learningMoveDetail(moveId); panel.appendChild(incoming);
    const prompt=document.createElement('p'); prompt.textContent='选择要忘记的招式，或放弃学习。'; panel.appendChild(prompt);
    const choices=document.createElement('div'); choices.className='battle-learn-choices'; const moves=mon.招式||[];
    Array.from({length:4},(_,index)=>{const current=moves[index],id=current&&(current.id||current.招式||current.name),button=document.createElement('button');
      button.type='button'; button.textContent=current?`忘记 ${learningMoveDetail(id,current)}`:'学习到空招式位';
      button.disabled=state.busy||index>moves.length||Boolean(current&&(current.秘传||isHmMove(id)));
      if(current&&(current.秘传||isHmMove(id)))button.title='秘传招式不能在此替换';
      button.addEventListener('click',()=>{if(machine){onClose();useMvuItem(machine.id,mon.uid,{slot:index+1});}else learnMove(mon.uid,moveId,index+1);}); choices.appendChild(button);});
    const decline=document.createElement('button'); decline.type='button'; decline.className='battle-learn-decline'; decline.textContent='放弃学习'; decline.disabled=state.busy;
    decline.addEventListener('click',()=>{if(machine)onClose();else learnMove(mon.uid,moveId,0);}); choices.appendChild(decline); panel.appendChild(choices); return panel;
  }
  function machineControls(machine){
    const box=document.createElement('div');box.className='machine-controls';
    const moveLabel=machine.moveNameZh||moveById(machine.move)?.name||machine.moveName;
    const note=document.createElement('small');note.textContent=`${moveLabel} · ${machine.consumable?'成功学习后消耗一张':'可反复使用；秘传招式须找遗忘爷爷删除'}`;
    const target=document.createElement('select');target.setAttribute('aria-label','选择学习'+moveLabel+'的宝可梦');
    const eligible=getParty().filter(mon=>machine.learners.includes(dexId(mon))&&!mon.招式?.some(move=>move.id===machine.move));
    for(const mon of eligible){const option=document.createElement('option');option.value=mon.uid;option.textContent=nameOfMon(mon,dexId(mon));target.appendChild(option);}
    if(eligible.some(mon=>String(mon.uid)===state.bagTargetUid))target.value=state.bagTargetUid;
    target.addEventListener('change',()=>{state.bagTargetUid=target.value;els.inventory.querySelectorAll('[data-partner-uid]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.partnerUid===target.value)));});
    const use=document.createElement('button');use.type='button';use.textContent='准备学习'; use.disabled=state.busy||battleStatus()==='active'||!eligible.length;
    use.addEventListener('click',()=>{const mon=eligible.find(entry=>String(entry.uid)===target.value);if(!mon)return;
      const overlay=document.createElement('div');overlay.className='battle-learn-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','学习招式');
      box.querySelector?.('.battle-learn-overlay')?.remove();overlay.appendChild(renderLearningChoice(mon,machine.move,machine,()=>overlay.remove()));box.appendChild(overlay);overlay.scrollIntoView?.({block:'nearest',behavior:'smooth'});
    });
    if(!eligible.length)note.textContent+=' · 队伍中没有可学习的新伙伴'; box.append(note,target,use);return box;
  }
  function isHmMove(id){return(state.machines||[]).some(machine=>machine.kind==='hm'&&machine.move===id);}
  function appendControl(parent,tag,text,className) {
    const element=document.createElement(tag);
    if(text)element.textContent=text;
    if(className)element.className=className;
    parent.appendChild(element);
    return element;
  }
  function renderInventory() {
    const bag=state.world?.背包||{}, items=normalizeItemList(getBagItems()), keyItems=first(bag,['关键物品','keyItems'],[]);
    const groups=[['items','道具'],['key','重要物品'],['balls','精灵球'],['machines','招式学习器'],['berries','树果袋']].map(([key,label])=>({key,label,rows:[]}));
    const keyNames=new Map((Array.isArray(keyItems)?keyItems:[]).map((item,index)=>['key-'+index,typeof item==='string'?item:first(item,['名称','name'],'重要物品')]));
    groups[1].rows=[...keyNames.keys()].map(id=>[id,1]);
    const groupFor=(id,definition)=>{
      const category=String(first(definition,['category','类别','kind'],'')).toLowerCase(),key=String(id).toLowerCase();
      if(definition.kind==='tm'||definition.kind==='hm'||['tm','hm','machine','machine-item'].includes(category)||state.machines?.some(machine=>machine.id===id))return 'machines';
      if(category.includes('ball')||category==='精灵球'||/(?:pok[eé]?ball|greatball|ultraball|masterball)$/.test(key))return 'balls';
      if(key.endsWith('berry')||category.includes('berry')||category.includes('树果'))return 'berries';
      return 'items';
    };
    for(const [id,count] of items){
      if(!(count>0))continue;
      const key=groupFor(id,itemDefinition(id));
      groups.find(group=>group.key===key).rows.push([id,count]);
    }
    const populated=groups.filter(group=>group.rows.length);
    if(!groups.some(group=>group.key===state.bagPocket))state.bagPocket=populated[0]?.key||'items';
    const active=groups.find(group=>group.key===state.bagPocket),rows=active.rows;
    if(!rows.some(([id])=>id===state.bagSelected))state.bagSelected=rows[0]?.[0]||'';
    els.inventory.replaceChildren();els.inventory.className='inventory-list inventory-workspace';
    const pockets=document.createElement('nav');pockets.className='bag-pockets';pockets.setAttribute('aria-label','背包口袋');
    for(const group of groups){
      const button=appendControl(pockets,'button',group.label,'bag-pocket');
      button.type='button';button.dataset.pocket=group.key;button.setAttribute('aria-pressed',String(group===active));
      button.addEventListener('click',()=>{state.bagPocket=group.key;state.bagSelected='';state.bagPage=0;renderInventory();});
    }
    els.inventory.appendChild(pockets);
    const workspace=appendControl(els.inventory,'div','','bag-workspace');
    const partners=appendControl(workspace,'section','','bag-partners');partners.setAttribute('aria-label','同行伙伴');
    appendControl(partners,'h3','同行伙伴');
    const layout=appendControl(workspace,'div','','bag-layout');
    const list=appendControl(layout,'div','','bag-item-list');
    const detail=appendControl(layout,'section','','bag-detail');detail.setAttribute('aria-label','物品详情');list.setAttribute('aria-label',active.label+'物品');
    const listHeading=appendControl(list,'div','','bag-list-heading');appendControl(listHeading,'strong',active.label);appendControl(listHeading,'span',rows.length+'种');
    const pageSize=6,totalPages=Math.max(1,Math.ceil(rows.length/pageSize));
    state.bagPage=Math.min(state.bagPage||0,totalPages-1);
    const page=rows.slice(state.bagPage*pageSize,(state.bagPage+1)*pageSize);
    if(!page.some(([id])=>id===state.bagSelected))state.bagSelected=page[0]?.[0]||'';
    for(const [id,count] of page){
      const button=appendControl(list,'button','','bag-item-choice');button.type='button';button.dataset.itemId=id;button.setAttribute('aria-pressed',String(id===state.bagSelected));
      if(!keyNames.has(id))button.appendChild(inventoryArt(id,itemDefinition(id),'bag-item-thumb'));
      appendControl(button,'strong',keyNames.get(id)||itemName(id));
      appendControl(button,'span',keyNames.has(id)?'':'× '+count);
      button.addEventListener('click',()=>{state.bagSelected=id;showSelectedItem();});
    }
    if(totalPages>1){
      const pages=appendControl(list,'nav','','bag-pages');pages.setAttribute('aria-label','道具列表翻页');
      const previous=appendControl(pages,'button','上一页');appendControl(pages,'span',(state.bagPage+1)+' / '+totalPages);const next=appendControl(pages,'button','下一页');
      previous.type=next.type='button';previous.disabled=state.bagPage===0;next.disabled=state.bagPage===totalPages-1;
      previous.addEventListener('click',()=>{state.bagPage--;renderInventory();});
      next.addEventListener('click',()=>{state.bagPage++;renderInventory();});
    }
    if(!page.length)appendControl(list,'p','这个口袋暂时没有物品。','bag-empty');
    function showSelectedItem(){
      detail.replaceChildren();
      list.querySelectorAll('[data-item-id]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.itemId===state.bagSelected)));
      if(keyNames.has(state.bagSelected))appendControl(detail,'h3',keyNames.get(state.bagSelected));
      else if(state.bagSelected){const selected=page.find(([id])=>id===state.bagSelected);if(selected)renderInventoryRow(selected[0],selected[1],detail);}
      else appendControl(detail,'h3',active.label);
    }
    const party=getParty();
    if(!party.some(mon=>String(mon.uid)===state.bagTargetUid))state.bagTargetUid=String(party[0]?.uid||'');
    for(const mon of party){
      const uid=String(mon.uid),button=appendControl(partners,'button','','bag-partner');button.type='button';button.dataset.partnerUid=uid;
      button.setAttribute('aria-pressed',String(uid===state.bagTargetUid));
      const image=document.createElement('img');image.alt='';image.decoding='async';image.src=assetUrl(dexId(mon),isShiny(mon));image.onerror=()=>{image.hidden=true;};
      const label=document.createElement('span');appendControl(label,'strong',nameOfMon(mon,dexId(mon)));appendControl(label,'small','Lv. '+first(mon,['等级','level'],'—'));
      const hp=appendControl(label,'small',`HP ${first(mon,['当前HP','hp'],'—')} / ${first(mon,['最大HP','maxhp'],mon.能力值?.hp??'—')}`);
      const held=String(mon.携带道具||'');if(held)appendControl(label,'small','携带 '+itemName(held));button.append(image,label);
      button.addEventListener('click',()=>{state.bagTargetUid=uid;partners.querySelectorAll('[data-partner-uid]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.partnerUid===uid)));showSelectedItem();});
    }
    if(!party.length)appendControl(partners,'p','同行伙伴会显示在这里。');
    showSelectedItem();
    list.addEventListener('keydown',event=>{
      const buttons=[...list.querySelectorAll('[data-item-id]')],index=buttons.indexOf(event.target);if(index<0)return;
      let next;if(event.key==='ArrowDown')next=(index+1)%buttons.length;else if(event.key==='ArrowUp')next=(index+buttons.length-1)%buttons.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=buttons.length-1;else return;
      event.preventDefault();buttons[next].focus({preventScroll:true});buttons[next].click();buttons[next].scrollIntoView({block:'nearest'});
    });
    const extra=appendControl(els.inventory,'div','','bag-extra');if(!(nativeMode&&embedded))renderQuestDeliveries(extra);renderStoredMail(extra);
    els.keyItems.replaceChildren();
    els.potionCount.textContent=itemCount(['potion','伤药']);els.ballCount.textContent=itemCount(['pokeball','ball','精灵球']);
  }
  function inventoryArt(id,definition,classname){
    const frame=document.createElement('span');frame.className=classname;frame.setAttribute('aria-hidden','true');
    const fallback=()=>{frame.replaceChildren();const label=document.createElement('span');label.className='bag-art-label';label.textContent=itemName(id);frame.appendChild(label);};
    const file=definition.image||state.itemIconPaths?.get(String(id).toLowerCase())||(/^[a-z0-9_-]+$/i.test(String(id))?`assets/items/${id}.png`:'');
    if(!file){fallback();return frame;}const image=document.createElement('img');image.alt='';image.loading='lazy';image.src=assetHref(file);image.onerror=fallback;frame.appendChild(image);return frame;
  }
  async function loadInventoryArt(){
    if(state.itemIconPaths||state.itemIconLoading||state.itemIconAttempted)return;
    state.itemIconAttempted=true;
    state.itemIconLoading=true;
    try{
      const response=await fetch(new URL('./data/frlg-stage-item-catalog.json',document.baseURI));
      if(!response.ok)throw new Error('物品图鉴读取失败');
      const catalog=await response.json(),paths=new Map();
      for(const item of catalog.items||[]){const id=String(item.gameplayItemId||item.id||'').toLowerCase();if(id&&typeof item.image==='string'&&/^assets\/items\/frlg-source\/[a-z0-9-]+\.png$/.test(item.image)&&!paths.has(id))paths.set(id,item.image);}
      state.itemIconPaths=paths;
      if(state.hudTab==='bag')renderInventory();
      if(state.battle?.doubleBattle&&state.battleActionTab==='moves')els.moves.refreshItemArt?.();
      else if(state.battle&&(!nativeMode||state.battleActionTab==='bag'))renderBattleBag(state.battle);
    }catch{/* The named fallback remains usable when the optional catalogue is unavailable. */}
    finally{state.itemIconLoading=false;}
  }
  function renderStoredMail(container) {
    const mail = state.world?.邮件收纳;
    if (!Array.isArray(mail) || !mail.length) return;
    const disclosure = document.createElement('details');
    disclosure.className = 'inventory-group mail-disclosure';
    disclosure.open = Boolean(state.bagDisclosure.mail);
    disclosure.addEventListener('toggle', () => { state.bagDisclosure.mail = disclosure.open; });
    const summary = document.createElement('summary');
    summary.textContent = `信件收纳 · ${mail.length} 件`;
    disclosure.appendChild(summary);
    mail.forEach(letter => {
      if (!letter || typeof letter !== 'object') return;
      const entry = document.createElement('div'); entry.className = 'inventory-row mail-entry';
      for (const [label, value] of [['信纸', letter.itemId ? itemName(letter.itemId) : ''], ['标题', letter.title], ['发件人', letter.sender], ['正文', letter.message]]) {
        if (typeof value !== 'string' || !value) continue;
        const line = document.createElement('div'); line.textContent = `${label}：${value}`; entry.appendChild(line);
      }
      disclosure.appendChild(entry);
    });
    container.appendChild(disclosure);
  }
  function renderTrainingItemControls(controls,id,selected,canAct) {
    const open=document.createElement('button'),panel=document.createElement('div');
    open.type='button';open.className='inventory-use';open.textContent='选择并预览';open.disabled=!canAct||!selected();
    panel.className='kanto-training-preview';panel.hidden=true;controls.append(open,panel);
    let selection={},revision=0;
    const reset=()=>{revision++;selection={};panel.replaceChildren();panel.hidden=true;open.hidden=false;open.disabled=!canAct||!selected();};
    const read=async()=>{
      const current=++revision,uid=selected()?.uid;open.hidden=true;panel.hidden=false;panel.replaceChildren();
      const message=document.createElement('p');message.setAttribute('aria-live','polite');message.textContent='正在核对效果…';panel.appendChild(message);
      const cancel=document.createElement('button');cancel.type='button';cancel.textContent='取消';cancel.addEventListener('click',reset);panel.appendChild(cancel);
      try {
        const preview=await api('/api/item-preview',{method:'POST',body:JSON.stringify({item:id,uid,...selection})});
        if(current!==revision||!panel.isConnected||selected()?.uid!==uid)return;
        message.textContent=preview.message||'请先选择训练项目。';
        const choose=(key,label)=>{const wrap=document.createElement('label'),select=document.createElement('select');wrap.textContent=label;select.setAttribute('aria-label',label);
          const empty=document.createElement('option');empty.value='';empty.textContent='请选择';select.appendChild(empty);
          for(const choice of preview.choices||[]){const option=document.createElement('option');option.value=choice.id;option.textContent=choice.label;select.appendChild(option);}
          select.value=selection[key]||'';select.addEventListener('change',()=>{selection={...selection,[key]:select.value};read();});wrap.appendChild(select);panel.insertBefore(wrap,message);};
        if(preview.kind==='mint')choose('mintId','想兑换的薄荷');
        if(preview.kind==='stat')choose('stat','训练哪项能力');
        if(preview.kind==='transfer'){choose('fromStat','转出能力');choose('toStat','转入能力');}
        if(preview.valid&&preview.changes?.length){const changes=document.createElement('p');changes.textContent=preview.changes.filter(row=>row.before!==row.after||row.evBefore!==row.evAfter).map(row=>row.name+' '+row.before+' → '+row.after+'（努力值 '+row.evBefore+' → '+row.evAfter+'）').join('；');if(changes.textContent)panel.insertBefore(changes,cancel);}
        const confirm=document.createElement('button');confirm.type='button';confirm.textContent='确认消耗一份';confirm.disabled=!canAct||!preview.valid;
        confirm.addEventListener('click',()=>{if(current!==revision||confirm.disabled)return;confirm.disabled=true;cancel.disabled=true;useMvuItem(id,uid,{...selection,previewToken:preview.token});});panel.insertBefore(confirm,cancel);
      }catch(error){if(current===revision)message.textContent=error.message||'读取训练预览失败，请取消后重试。';}
    };
    open.addEventListener('click',read);return reset;
  }
  function renderInventoryRow(id,count,container) {
    const definition=itemDefinition(id),row=document.createElement('div');row.className='inventory-detail';
    const art=inventoryArt(id,definition,'bag-hero-art'),meta=document.createElement('div');meta.className='bag-detail-meta';
    const type=document.createElement('span');type.className='bag-detail-pocket';type.textContent=({medicine:'药品',balls:'精灵球',berries:'树果',held:'携带物',machines:'学习机',other:'其他物品'})[state.bagPocket]||'物品';
    const name=document.createElement('h3');name.textContent=itemName(id);const amount=document.createElement('b');amount.className='bag-detail-quantity';amount.textContent='持有 × '+count;
    const description=document.createElement('p');description.className='item-effect';description.textContent=itemDescription(id,definition)||'暂无详细说明。';meta.append(type,name,amount,description);row.append(art,meta);
    const controls=document.createElement('div');controls.className='bag-detail-actions';row.appendChild(controls);
    if(definition.kind==='tm'||definition.kind==='hm'){controls.appendChild(machineControls(definition));container.appendChild(row);return;}
    const outside=definition.outside??definition.outsideBattle;
    const usableOutside=Boolean(first(definition,['usableOutsideBattle','可使用'],outside));
    const held=String(first(definition,['category','类别'],'')).toLowerCase()==='held';
    if(usableOutside||held){
      const party=getParty(),canAct=!state.busy&&battleStatus()!=='active'&&state.writable!==false;
      const needsTarget=held||!outside?.field;
      const target=document.createElement('select');
      target.className='item-target';
      target.setAttribute('aria-label',(held?'选择携带':'选择使用')+itemName(id)+'的宝可梦');
      if(needsTarget){
        for(const mon of party){
          const option=document.createElement('option');option.value=String(mon.uid??'');
          option.textContent=first(mon,['昵称','name'],speciesById(dexId(mon))?.name||'宝可梦');target.appendChild(option);
        }
        if(party.some(mon=>String(mon.uid)===state.bagTargetUid))target.value=state.bagTargetUid;
        controls.appendChild(target);
      }
      const selected=()=>party.find(mon=>String(mon.uid)===target.value);
      const needsMove=usableOutside&&!outside?.allMoves&&(outside?.pp!==undefined||outside?.ppUps!==undefined);
      const moveSlot=needsMove?document.createElement('select'):null;
      const training=usableOutside&&Object.keys(outside||{}).some(key=>['clearEvs','raiseIv','mintVoucher','trainingVoucher','transferEv','hyperTrainingStat','hyperTraining','mintNature','trainingEv','resetEv'].includes(key));
      const resetTraining=training?renderTrainingItemControls(controls,id,selected,canAct):null;
      const use=usableOutside&&!training?document.createElement('button'):null;
      if(moveSlot){moveSlot.setAttribute('aria-label','选择使用'+itemName(id)+'的招式');controls.appendChild(moveSlot);}
      if(use){
        use.type='button';use.className='inventory-use';use.textContent='使用';
        use.addEventListener('click',()=>useMvuItem(id,selected()?.uid,moveSlot?{slot:Number(moveSlot.value)}:{}));
        controls.appendChild(use);
      }
      const give=held?document.createElement('button'):null;
      if(give){
        const mail=String(id).endsWith('mail'),letter=document.createElement('textarea');
        letter.className='bag-mail';letter.maxLength=240;letter.rows=3;letter.placeholder='写下想让伙伴带去的话';letter.setAttribute('aria-label','邮件正文');
        if(mail)controls.appendChild(letter);
        give.type='button';give.className='inventory-use';give.textContent='交给伙伴';
        give.addEventListener('click',()=>{
          const mon=selected();if(!mon)return;
          if(mail&&!letter.value.trim()){toast('请先写下邮件正文。');letter.focus();return;}
          managePartyAction(mon.uid,'hold',{itemId:id,...(mail?{message:letter.value.trim()}:{})});
        });
        controls.appendChild(give);
      }
      const note=document.createElement('p');note.className='bag-action-note';controls.appendChild(note);
      const fieldOption=outside?.field?state.fieldItemOptions?.find(option=>option.payload?.item===id):null;
      const update=()=>{
        const mon=selected();
        if(moveSlot){
          moveSlot.replaceChildren();
          for(const [i,entry]of(mon?.招式||[]).entries()){
            const option=document.createElement('option');option.value=String(i+1);
            option.textContent=`${moveById(entry.id)?.name||entry.id} · PP ${entry.PP}/${entry.PP上限}`;moveSlot.appendChild(option);
          }
        }
        if(use)use.disabled=!canAct||needsTarget&&!mon||Boolean(moveSlot&&!moveSlot.value)||fieldOption?.enabled===false;
        const holdReason=give&&mon?.持有邮件?'请先取下伙伴当前携带的邮件。':give&&mon?.携带道具===id?'这位伙伴已经携带此道具。':'';
        if(give)give.disabled=!canAct||!mon||Boolean(holdReason);
        note.textContent=battleStatus()==='active'?'请在战斗结束后从背包操作。':state.writable===false?'等本轮剧情结算后再操作。':fieldOption?.reason||holdReason;
        note.hidden=!note.textContent;
      };
      target.addEventListener('change',()=>{state.bagTargetUid=target.value;resetTraining?.();update();});update();
    }else{const note=document.createElement('p');note.className='bag-action-note';note.textContent=state.bagPocket==='balls'?'可在野生宝可梦对战中使用。':'此物品可在对应的旅途场景中使用。';controls.appendChild(note);}
    container.appendChild(row);
  }
  function renderPc() {
    const pc = Array.isArray(state.world?.电脑) ? state.world.电脑 : [];
    state.pcSelection||=new Set();state.pcPartySelection||=new Set();
    state.pcSearchDraft??='';state.pcSearch??='';state.pcSort??='stored';state.pcType??='';
    const query=state.pcSearch.trim().toLowerCase(),type=state.pcType;
    const numericQuery=/^\d{1,3}$/.test(query)?Number(query):null;
    const filtered=query||type?pc.filter(mon=>{
      const id=dexId(mon);
      if(numericQuery!==null&&id!==numericQuery)return false;
      if(numericQuery!==null&&!type)return true;
      const species=speciesById(id);
      if(type&&!(species?.types||[]).some(value=>String(value).toLowerCase()===type))return false;
      if(!query||numericQuery!==null)return true;
      const label=first(mon,['昵称','name'],species?.name||'');
      return [label,species?.name,species?.id].some(text=>String(text||'').toLowerCase().includes(query));
    }):state.pcSort==='stored'?pc:pc.slice();
    if(state.pcSort==='dex')filtered.sort((a,b)=>dexId(a)-dexId(b));
    else if(state.pcSort==='level')filtered.sort((a,b)=>Number(b.等级||b.level||0)-Number(a.等级||a.level||0));
    const filteredView=Boolean(query||state.pcType||state.pcSort!=='stored'),pages=filteredView?Math.max(1,Math.ceil(filtered.length/30)):14;
    state.pcPage=Math.max(0,Math.min(pages-1,state.pcPage||0));
    const party=getParty(),visible=filtered.slice(state.pcPage*30,state.pcPage*30+30),editable=canEditMvuRoster()&&!state.busy,free=6-party.length;
    const visibleIds=new Set(visible.map(mon=>String(mon.uid))),partyIds=new Set(party.map(mon=>String(mon.uid)));for(const uid of state.pcSelection)if(!visibleIds.has(uid))state.pcSelection.delete(uid);for(const uid of state.pcPartySelection)if(!partyIds.has(uid))state.pcPartySelection.delete(uid);
    const depositOpen=els.pcList.querySelector('details.pc-batch-deposit')?.open===true;
    els.pcList.replaceChildren();els.pcList.classList.add('pc-box-list');els.pcCount.textContent=`${pc.length} / 420 只`;
    const filters=document.createElement('form');filters.className='pc-filter-bar';filters.setAttribute('aria-label','筛选电脑宝可梦');
    const search=document.createElement('input');search.type='search';search.placeholder='名称或图鉴编号';search.setAttribute('aria-label','搜索电脑宝可梦');search.value=state.pcSearchDraft;search.addEventListener('input',()=>{state.pcSearchDraft=search.value;});
    const apply=document.createElement('button');apply.type='submit';apply.className='roster-button';apply.textContent='搜索';filters.addEventListener('submit',event=>{event.preventDefault();state.pcSearch=state.pcSearchDraft;state.pcPage=0;state.pcSelection.clear();renderPc();els.pcList.querySelector('.pc-filter-bar input[type=search]')?.focus({preventScroll:true});});
    const sort=document.createElement('select');sort.setAttribute('aria-label','电脑排序');for(const [key,label]of [['stored','存入顺序'],['dex','图鉴编号'],['level','等级从高到低']]){const option=document.createElement('option');option.value=key;option.textContent=label;sort.appendChild(option);}sort.value=state.pcSort;sort.addEventListener('change',()=>{state.pcSort=sort.value;state.pcPage=0;state.pcSelection.clear();renderPc();});
    const typeFilter=document.createElement('select');typeFilter.setAttribute('aria-label','电脑属性筛选');const allTypes=document.createElement('option');allTypes.value='';allTypes.textContent='全部属性';typeFilter.appendChild(allTypes);const availableTypes=[...new Set(pc.flatMap(mon=>speciesById(dexId(mon))?.types||[]))];for(const type of availableTypes){const option=document.createElement('option');option.value=String(type).toLowerCase();option.textContent=typeName(type);typeFilter.appendChild(option);}typeFilter.value=state.pcType;typeFilter.addEventListener('change',()=>{state.pcType=typeFilter.value;state.pcPage=0;state.pcSelection.clear();renderPc();});
    const count=document.createElement('small');count.textContent=`${filtered.length} 只匹配 · ${pc.length} 只存放`;filters.append(search,apply,sort,typeFilter,count);els.pcList.appendChild(filters);
    const controls=document.createElement('div');controls.className='pc-box-controls';
    const button=(text,handler,disabled=false)=>{const b=document.createElement('button');b.type='button';b.className='roster-button';b.textContent=text;b.disabled=disabled;b.addEventListener('click',handler);return b;};
    const previous=button('上一盒',()=>{state.pcPage--;state.pcSelection.clear();renderPc();},state.pcPage===0||state.busy),next=button('下一盒',()=>{state.pcPage++;state.pcSelection.clear();renderPc();},state.pcPage===pages-1||state.busy),select=document.createElement('select');select.setAttribute('aria-label','选择电脑盒子');
    for(let page=0;page<pages;page++){const opt=document.createElement('option');opt.value=String(page);opt.textContent=`${filteredView?'筛选页':'盒子'} ${page+1} · ${filtered.slice(page*30,page*30+30).length}/30`;select.appendChild(opt);}select.value=String(state.pcPage);select.disabled=state.busy;select.addEventListener('change',()=>{state.pcPage=Number(select.value);state.pcSelection.clear();renderPc();});controls.append(previous,select,next);els.pcList.appendChild(controls);
    const note=document.createElement('p');note.className='pc-box-note';note.textContent=editable?`同行 ${party.length}/6 · 可取出 ${free} 只 · 选中 ${state.pcSelection.size} 只`:'可查看盒子；请在城镇结束战斗后存取。';els.pcList.appendChild(note);
    const grid=document.createElement('div');grid.className='pc-box-grid';
    for(let index=0;index<30;index++){const entry=visible[index],slot=document.createElement(entry?'label':'div');slot.className='pc-box-slot'+(entry?'':' is-empty');
      if(entry){const uid=String(entry.uid),id=dexId(entry),selected=state.pcSelection.has(uid),check=document.createElement('input');check.type='checkbox';check.checked=selected;check.disabled=!editable||!selected&&state.pcSelection.size>=free;check.setAttribute('aria-label',`选择${first(entry,['昵称','name'],speciesById(id)?.name||'宝可梦')}`);check.addEventListener('change',()=>{if(check.checked)state.pcSelection.add(uid);else state.pcSelection.delete(uid);renderPc();});
        const image=document.createElement('img');image.src=assetUrl(id,isShiny(entry));image.alt='';image.onerror=()=>{image.hidden=true;};const name=document.createElement('strong');name.textContent=first(entry,['昵称','name'],speciesById(id)?.name||`No. ${id}`)+(isShiny(entry)?' ✦':'');const detail=document.createElement('small');detail.textContent=`Lv. ${first(entry,['等级','level'],'—')}`;slot.append(check,image,name,detail);slot.classList.toggle('is-selected',selected);
      }else slot.setAttribute('aria-label',`空位 ${index+1}`);grid.appendChild(slot);
    }
    els.pcList.appendChild(grid);const actions=document.createElement('div');actions.className='pc-box-controls';actions.append(button('选满队伍空位',()=>{state.pcSelection=new Set(visible.slice(0,free).map(mon=>String(mon.uid)));renderPc();},!editable||free<1||!visible.length),button('清空选择',()=>{state.pcSelection.clear();renderPc();},!state.pcSelection.size||state.busy),button(`批量取出（${state.pcSelection.size}）`,()=>moveBoxBatch([...state.pcSelection],'withdraw'),!editable||!state.pcSelection.size||state.pcSelection.size>free));els.pcList.appendChild(actions);
    const deposit=document.createElement('details');deposit.className='pc-batch-deposit';const summary=document.createElement('summary');summary.textContent=`批量存入 · 当前队伍 ${party.length} 只`;deposit.appendChild(summary);for(const mon of party){const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=state.pcPartySelection.has(String(mon.uid));check.disabled=!editable;check.addEventListener('change',()=>{if(check.checked)state.pcPartySelection.add(String(mon.uid));else state.pcPartySelection.delete(String(mon.uid));depositButton.textContent=`存入电脑（${state.pcPartySelection.size}）`;depositButton.disabled=!editable||!state.pcPartySelection.size||state.pcPartySelection.size>=party.length||pc.length+state.pcPartySelection.size>420;});label.append(check,document.createTextNode(first(mon,['昵称','name'],speciesById(dexId(mon))?.name||'伙伴')));deposit.appendChild(label);}
    const depositButton=button(`存入电脑（${state.pcPartySelection.size}）`,()=>moveBoxBatch([...state.pcPartySelection],'deposit'),!editable||!state.pcPartySelection.size||state.pcPartySelection.size>=party.length||pc.length+state.pcPartySelection.size>420);deposit.appendChild(depositButton);const reminder=document.createElement('small');reminder.textContent='队伍至少保留一只伙伴。';deposit.appendChild(reminder);els.pcList.appendChild(deposit);
    deposit.open=depositOpen;
    if(visible.length){
      const release=document.createElement('details');release.className='pc-batch-deposit';
      const heading=document.createElement('summary');heading.textContent='放生本盒中的宝可梦';release.appendChild(heading);
      for(const mon of visible){const row=document.createElement('div'),name=document.createElement('strong');name.textContent=first(mon,['昵称','name'],'宝可梦');row.append(name,renderReleaseControl(mon,editable));release.appendChild(row);}
      els.pcList.appendChild(release);
    }
  }
  async function moveBoxBatch(uids,direction){
    if(!canEditMvuRoster()||state.busy||!uids.length)return;state.busy=true;renderWorld();
    try{const result=await api('/api/box',{method:'POST',body:JSON.stringify({uids,direction})});state.pcSelection?.clear();state.pcPartySelection?.clear();applyWorld(result);toast(`已${direction==='deposit'?'存入电脑':'加入队伍'} ${uids.length} 只宝可梦。`);}catch(error){showPersistentError(error.message||'批量存取失败，请重新选择。');}finally{state.busy=false;renderWorld();}
  }
  async function moveBox(entry, direction) {
    if (!canEditMvuRoster() || entry?.uid === undefined) return;
    const count = getParty().length;
    if (direction === 'deposit' && count <= 1) return toast('队伍至少要留下一只宝可梦。');
    if (direction === 'withdraw' && count >= 6) return toast('同行队伍最多六只。');
    state.busy = true; renderWorld();
    try {
      const result = await api('/api/box', { method: 'POST', body: JSON.stringify({ uid: entry.uid, direction }) });
      applyWorld(result); toast(direction === 'deposit' ? '宝可梦已存入电脑。' : '宝可梦已加入队伍。');
    } catch (error) { showPersistentError(error.message || '电脑存取失败。', () => moveBox(entry, direction)); }
    finally { state.busy = false; renderWorld(); }
  }
  async function learnMove(uid, move, slot) {
    if (!canLearnMove() || uid === undefined) return;
    state.busy = true; renderWorld();
    try {
      const activeLearning=state.battle?.pendingBattleLearning?.includes(uid);
      const result = await api(activeLearning?'/api/learn-battle':'/api/learn', { method: 'POST', body: JSON.stringify({ uid, move, slot, ...(activeLearning?{battleId:state.battle.id,seq:state.battle.seq}: {}) }) });
      applyWorld(result); toast(slot === 0 ? '已放弃学习新招式。' : `已学习${moveById(move)?.name || move}。`);
    } catch (error) { showPersistentError(error.message || '招式学习失败。', () => learnMove(uid, move, slot)); }
    finally { state.busy = false; renderWorld(); if (state.battle) renderBattleResult(state.battle); }
  }
  function atInitialLab() {
    return isOpeningPreparation() && !hasStarterChoice();
  }
  function renderStarterPicker() {
    const chosen=hasStarterChoice(),opening=isOpeningPreparation()||chosen&&currentNodeId()==='pallet'&&battleStatus()==='pending'&&!state.battle&&getParty().some(mon=>mon.待命名);
    els.starterPicker.hidden = !opening; els.starterOptions.replaceChildren();els.starterPicker.querySelector('.battle-naming-form')?.remove();
    if (els.starterPicker.hidden) return;
    els.starterTitle.textContent = chosen ? '御三家已选 · 首场对战准备' : '选择你的第一只同行宝可梦';
    [[1, '妙蛙种子'], [4, '小火龙'], [7, '杰尼龟']].forEach(([id, label]) => {
      const species = speciesById(id), button = document.createElement('button'); button.type = 'button'; button.className = 'starter-option'; button.disabled = state.busy || chosen;
      const image = document.createElement('img'); image.src = assetUrl(id); image.alt = ''; image.onerror = () => { image.hidden = true; };
      const name = document.createElement('strong'); name.textContent = species?.name || label;
      const number = document.createElement('small'); number.textContent = `No. ${String(id).padStart(3, '0')} · Lv. 5`;
      button.append(image, name, number); button.addEventListener('click', () => chooseStarter(id)); els.starterOptions.appendChild(button);
    });
    const newcomer=chosen&&getParty().find(mon=>mon.待命名);if(newcomer)els.starterPicker.appendChild(renderPokemonNaming(newcomer));
    els.starterHint.textContent = chosen ? '已从人物卡读取御三家选择。' : '点一位伙伴，写下你们的初遇。';
  }
  function currentLocation() { return state.locations.find(node => String(node.id) === currentNodeId()) || null; }
  function isTown() { const node = currentLocation(); return Boolean(node && kindClass(node.kind) === 'town'); }
  function renderServices() {
    const town = isTown(), show = town && battleStatus() !== 'active';
    els.center.hidden = !show && !rosterMode && state.hudTab !== 'shop';
    const lab = currentNodeId() === 'pallet';
    els.center.querySelector('.eyebrow').textContent = lab ? '大木研究所与镇上补给' : '宝可梦中心与商店';
    els.heal.firstChild.textContent = lab ? '请博士照看伙伴 ' : '宝可梦中心 ';
    els.centerName.textContent = first(currentLocation(), ['name'], first(getMap(), ['地点'], '当前地点'));
    [els.heal, els.buyPotion, els.buyBall].forEach(button => { button.disabled = state.busy || !show || getParty().length === 0; });
    if (els.shopServices) els.shopServices.hidden = !town;
    if (els.shopQuantity) els.shopQuantity.hidden = !town || !state.shop?.available || battleStatus() === 'active';
    const copy = els.center.querySelector('.center-copy');
    if (copy) copy.textContent = lab ? '把精灵球交给大木博士，恢复全队体力和招式次数。' : town ? '补充物资，准备下一段旅程。同行伙伴也可以在这里免费恢复。' : '宝可梦中心与商店需要在城镇使用。';
  }
  const starterNotes=new Map();
  function chooseStarter(id) {
    if(!atInitialLab()||state.busy)return;
    const name=speciesById(id)?.name||'伙伴';
    if(nativeMode&&embedded){sendBridgeMessage({type:'story-intent',action:'starter',payload:{id},label:'选择'+name});return;}
    const form=document.createElement('form'),label=document.createElement('label'),field=document.createElement('textarea');
    const back=document.createElement('button'),send=document.createElement('button');
    label.textContent='初遇'+name+' · 你们在哪里相遇？它有什么脾气或习惯？';
    field.name='encounter';field.rows=4;field.required=true;field.maxLength=1200;field.value=starterNotes.get(id)||'';
    field.addEventListener('input',()=>{starterNotes.set(id,field.value);field.setCustomValidity('');});
    back.type='button';back.textContent='再看看伙伴';back.onclick=()=>renderStarterPicker();
    send.type='submit';send.textContent='开始这段相遇';
    label.append(field);form.append(label,back,send);els.starterOptions.replaceChildren(form);els.starterHint.textContent='';
    form.onsubmit=async event=>{
      event.preventDefault();if(state.busy)return;
      const encounter=field.value.trim();
      if(!encounter){field.setCustomValidity('写一句你们如何相遇。');field.reportValidity();return;}
      send.disabled=back.disabled=true;state.busy=true;
      try{
        const result=await api('/api/starter',{method:'POST',body:JSON.stringify({id,encounter})});
        state.starterChosen=true;starterNotes.clear();applyWorld(result);await refreshPresentation();
      }catch(error){showPersistentError(error.message||'无法保存初遇手记。',()=>chooseStarter(id));}
      finally{state.busy=false;renderWorld();}
    };
    field.focus();
  }
  async function useService(path, body, successText) {
    if (state.busy || battleStatus() === 'active' || !isTown()) return;
    if(nativeMode&&embedded&&path==='/api/heal'){sendBridgeMessage({type:'story-intent',action:'heal',label:currentNodeId()==='pallet'?'请大木博士照看伙伴':'宝可梦中心恢复'});return;}
    state.busy = true; renderServices();
    try { const result = await api(path, { method: 'POST', body: JSON.stringify(body) }); applyWorld(result); if (path === '/api/heal') window.KantoAudio?.heal(); toast(successText); }
    catch (error) { showPersistentError(error.message || '服务暂时无法使用。', () => useService(path, body, successText)); }
    finally { state.busy = false; renderWorld(); }
  }
  function itemCount(aliases) {
    const items = getBagItems();
    for (const alias of aliases) {
      if (Array.isArray(items)) {
        const found = items.find(item => String(typeof item === 'string' ? item : first(item, ['id', 'key', '名称', 'name'], '')).toLowerCase() === alias.toLowerCase());
        if (found !== undefined) return safeNum(typeof found === 'string' ? 1 : first(found, ['数量', 'count', 'quantity'], 0));
      } else if (items && Object.hasOwn(items, alias)) return safeNum(typeof items[alias] === 'object' ? first(items[alias], ['数量', 'count'], 0) : items[alias]);
    }
    if (!Array.isArray(items) && items && typeof items === 'object') {
      const match = Object.keys(items).find(id => aliases.some(alias => String(id).toLowerCase() === String(alias).toLowerCase()));
      if (match !== undefined) return safeNum(typeof items[match] === 'object' ? first(items[match], ['数量', 'count', 'quantity'], 0) : items[match]);
    }
    return 0;
  }
  function renderMap() {
    const svg=els.mapSvg,current=currentNodeId(),all=state.locations,travel=state.field?.travel;
    const status=battleStatus(),badges=state.world?.训练家?.徽章?.length||0,busy=state.busy;
    const routesOpen=state.field?.walkingRoutes||{};
    const key=[all,travel,current,state.mapRegion,status,badges,busy,state.writable,state.species];
    if(state.mapRenderKey?.every((value,i)=>value===key[i]))return;
    const focused=svg.contains(document.activeElement)?document.activeElement.getAttribute('data-node'):null;
    svg.replaceChildren();
    const currentNode=all.find(node=>String(node.id)===current);
    const islands = [...new Set(all.map(node => Number(node.seviiIsland)).filter(Number.isFinite))].sort((a,b)=>a-b);
    const homeRegion=currentNode?.region==='orange'?'orange':currentNode?.seviiIsland?`island-${currentNode.seviiIsland}`:'kanto';
    const selected=state.mapRegion ||= homeRegion;
    const islandNames=['一之岛','二之岛','三之岛','四之岛','五之岛','六之岛','七之岛','脐岩','诞生之岛'];
    const inSevii=selected==='sevii'||selected.startsWith('island-');
    const selectRegion=region=>{
      state.mapRegion=region;
      state.mapSelected=null;
      resetMapView();
      renderMap();
    };
    const tabs=mapViewport?.tabs;
    if(tabs && tabs.dataset.region!==selected){
      tabs.dataset.region=selected;
      const groups=[['kanto','关都'],['sevii','七岛'],['orange','橘子群岛']];
      tabs.replaceChildren(...groups.map(([region,label])=>{
        const button=document.createElement('button');
        button.type='button';
        button.textContent=label;
        button.setAttribute('aria-pressed',String(region==='sevii'?inSevii:selected===region));
        button.addEventListener('click',()=>selectRegion(region));
        return button;
      }));
      if(inSevii){
        const selector=document.createElement('select');
        selector.setAttribute('aria-label','选择七岛地图');
        selector.add(new Option('群岛总览','sevii'));
        for(const island of islands)selector.add(new Option(islandNames[island-1]||`${island}之岛`,`island-${island}`));
        selector.value=selected;
        selector.addEventListener('change',()=>selectRegion(selector.value));
        tabs.appendChild(selector);
      }
    }
    const singleIsland=selected.startsWith('island-');
    if(mapViewport?.wrap)mapViewport.wrap.dataset.region=selected;
    key[3]=state.mapRegion;
    state.mapRenderKey=key;
    const visible = all.filter(node => selected==='kanto' ? !node.seviiIsland&&node.region!=='orange' : selected==='orange' ? node.region==='orange' : selected==='sevii' ? !!node.seviiIsland : Number(node.seviiIsland)===Number(selected.slice(7)));
    const localIds=new Set(visible.map(node=>String(node.id)));
    const travelNeighbors = singleIsland
      ?all.filter(node=>!localIds.has(String(node.id))&&((node.links||[]).some(link=>localIds.has(String(link)))||visible.some(local=>(local.links||[]).some(link=>String(link)===String(node.id)))))
      :[];
    travelNeighbors.forEach(node=>{if(!visible.some(item=>String(item.id)===String(node.id)))visible.push(node);});
    const nodeMap = new Map(visible.map(node => [String(node.id), node]));
    const ns = 'http://www.w3.org/2000/svg';
    const coords = new Map();
    if (selected==='kanto'||selected==='orange') visible.forEach(n=>coords.set(String(n.id),{x:safeNum(n.x),y:safeNum(n.y)}));
    else {
      const islandsToPlace = selected==='sevii' ? islands : [Number(selected.slice(7))];
      islandsToPlace.forEach((island, islandIndex)=>{
        const bucket=visible.filter(n=>Number(n.seviiIsland)===island);
        if(singleIsland)bucket.sort((a,b)=>safeNum(b.y)-safeNum(a.y));
        bucket.forEach((n,i)=>{const x=singleIsland?50:8+islandIndex*12+(i%2)*4.5,y=singleIsland?(bucket.length===1?50:12+i*(76/(bucket.length-1))):8+Math.floor(i/2)*5;coords.set(String(n.id),{x,y});});
      });
    }
    const offRegionNodes = visible.filter(node=>!coords.has(String(node.id)));
    offRegionNodes.forEach((node,index)=>coords.set(String(node.id),{x:singleIsland&&Number(node.seviiIsland)<Number(selected.slice(7))?8:92,y:offRegionNodes.length===1?50:12+index*(76/(offRegionNodes.length-1))}));
    const edgeGroup = document.createElementNS(ns, 'g'); edgeGroup.setAttribute('class', 'map-edges');
    const edgesByPair = new Map();
    for(const node of visible){
      for(const link of node.links||[]){
        const other=nodeMap.get(String(link));
        if(!other)continue;
        const pair=[String(node.id),String(other.id)].sort().join('|');
        if(edgesByPair.has(pair))continue;
        const a=coords.get(String(node.id)),b=coords.get(String(other.id));
        const edge=document.createElementNS(ns,'line');
        edge.setAttribute('x1',a.x);edge.setAttribute('y1',a.y);
        edge.setAttribute('x2',b.x);edge.setAttribute('y2',b.y);
        edgesByPair.set(pair,edge);
        edgeGroup.appendChild(edge);
      }
    }
    svg.appendChild(edgeGroup);
    const neighborIds = new Set((currentNode?.links || []).map(String));
    const button=$('mapTravel'),selectedTitle=$('mapSelected'),nearby=$('mapNearby'),markers=new Map();
    const destination=$('mapDestination');
    destination.replaceChildren(new Option('选择地点',''),...visible.map(place=>new Option(place.name,place.id)));
    destination.onchange=()=>{const place=nodeMap.get(destination.value);if(place)inspect(place);};
    destination.options[0].disabled=true;
    const inspect=node=>{
      const id=String(node.id),isCurrent=id===current,neighbor=neighborIds.has(id);
      const access=travel?.find(item=>item.node===id);
      const reason=mapAccessReason({node,isCurrent,neighbor,status,busy,badges,access});
      const steps=[];
      for(let at=id;at&&at!==current&&Object.hasOwn(routesOpen,at);at=routesOpen[at])steps.unshift(at);
      const next=all.find(place=>place.id===steps[0]);
      const canMove=next&&state.writable!==false&&!busy&&status==='finished';
      state.mapSelected=id;
      destination.value=nodeMap.has(id)?id:'';
      selectedTitle.textContent=node.name;
      els.mapNote.textContent=!isCurrent&&state.world?.城市设施?.safari?.status==='active'?'先结束本次狩猎，再从入口出发。':
        steps.length>1?'从'+currentNode.name+'出发，全程 '+steps.length+' 段路。':
        !isCurrent&&status==='finished'&&!next&&!neighbor?'按当前通行条件，还没有通往这里的步行路线。':reason;
      const itinerary=$('mapItinerary');
      itinerary.replaceChildren(...(steps.length>1?steps:[]).map(step=>{
        const stop=document.createElement('li');
        stop.textContent=all.find(place=>place.id===step)?.name||step;
        return stop;
      }));
      for(const line of edgeGroup.children)line.classList.remove('on-itinerary');
      let prior=current;
      for(const step of steps){
        const edge=edgesByPair.get([prior,step].sort().join('|'));
        edge?.classList.add('on-itinerary');
        prior=step;
      }
      renderFieldnotes(node);
      button.hidden=!canMove;
      button.textContent=next?(steps.length>1?'先前往':'前往')+next.name:'前往';
      button.onclick=canMove?()=>travelTo(next):null;
      for(const [key,marker] of markers)marker.classList.toggle('is-selected',key===id);
      for(const option of nearby.querySelectorAll('button'))option.setAttribute('aria-pressed',String(option.dataset.node===id));
    };
    const nodeGroup = document.createElementNS(ns, 'g'); nodeGroup.setAttribute('class', 'map-nodes');
    visible.forEach(node => {
      const id = String(node.id), {x,y} = coords.get(id), isCurrent = id === current,boundary=singleIsland&&!localIds.has(id);
      const access=neighborIds.has(id)?travel?.find(item=>item.node===id):null;
      const canMove=routesOpen[id]===current&&!busy&&state.writable!==false;
      const g = document.createElementNS(ns, 'g'); g.setAttribute('class', `map-node kind-${kindClass(node.kind)}${isCurrent ? ' is-current' : ''}${boundary?' is-boundary':''}${canMove ? ' can-move' : !isCurrent ? ' is-locked' : ''}`);
      const reason=mapAccessReason({node,isCurrent,neighbor:neighborIds.has(id),status,busy,badges,access});
      g.setAttribute('transform', `translate(${x} ${y})`); g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('data-node',id); g.setAttribute('aria-label', `${node.name}，${reason}`);
      const title = document.createElementNS(ns, 'title');
      title.textContent = `${node.name} · ${reason}`;
      g.appendChild(title);
      g.addEventListener('click',()=>inspect(node));
      g.addEventListener('keydown',event=>{
        if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();if(embedded&&nativeMode)sendBridgeMessage({type:'ui-cue',cue:'choice'});inspect(node);}
      });
      markers.set(id,g);
      const circle = document.createElementNS(ns, 'circle'); circle.setAttribute('r', isCurrent ? '1.6' : node.kind==='town'?'1.2':'.85'); g.appendChild(circle);
      const label = document.createElementNS(ns, 'text');
      const showLabel=singleIsland?!boundary&&(visible.length<=10||node.kind==='island'||node.kind==='town'||isCurrent||canMove):node.kind==='town'||node.kind==='island'||isCurrent||canMove;
      label.setAttribute('y',singleIsland?'1':y>93?'-3':node.kind==='town'?'4.5':'3.8');
      if(singleIsland){label.setAttribute('x',boundary?(x<50?'3':'-3'):'3');label.setAttribute('text-anchor',boundary&&x>=50?'end':'start');}
      label.textContent=node.name;label.setAttribute('class',showLabel?'map-label-visible':'map-label-hover');g.appendChild(label);
      nodeGroup.appendChild(g);
    });
    svg.appendChild(nodeGroup);
    const controls=mapViewport?.wrap?.querySelector('.map-panzoom-controls');
    if(controls){
      controls.querySelector('[data-map-current-return]')?.remove();
      if(currentNode&&!localIds.has(current)){
        const back=document.createElement('button');back.type='button';back.dataset.mapCurrentReturn='true';back.textContent='当前位置';back.title='回到'+currentNode.name;
        back.addEventListener('click',()=>selectRegion(homeRegion));controls.appendChild(back);
      }
    }
    if (!state.locations.length) { els.mapNote.textContent = '人物卡尚未提供关都地点节点。'; return; }
    const title = selected==='kanto'?'关都地区':selected==='orange'?'橘子群岛':selected==='sevii'?'七岛群岛':islandNames[Number(selected.slice(7))-1]||`${selected.slice(7)}之岛`;
    els.mapTitle.textContent=title; svg.setAttribute('aria-label',`${title}路线图`);
    const mapArt=selected==='kanto'?'kanto-region-painted-v1.png':selected==='orange'?'orange-navigation-v1.png':selected==='sevii'?'sevii-navigation-v1.png':selected.startsWith('island-')?`sevii-island-${Number(selected.slice(7))}-navigation-v1.png`:null;
    const artwork=document.querySelector('.map-art');
    if(artwork){
      artwork.hidden=!mapArt;
      if(mapArt&&artwork.dataset.region!==selected){
        artwork.dataset.region=selected;
        artwork.onerror=()=>{artwork.onerror=null;if(selected==='kanto')artwork.src=assetHref('assets/maps/kanto-region.svg');else artwork.hidden=true;};
        artwork.src=assetHref('assets/maps/'+mapArt);
      }
    }
    nearby.replaceChildren();
    const routes=all.filter(node=>node.id!==current&&neighborIds.has(node.id));
    if(routes.length){
      const heading=document.createElement('h3');
      heading.textContent='邻近地点';
      nearby.append(heading);
      for(const node of routes){
        const option=document.createElement('button');
        option.type='button';
        option.dataset.node=node.id;
        option.textContent=node.name;
        option.addEventListener('click',()=>inspect(node));
        nearby.append(option);
      }
    }
    const chosen=nodeMap.get(state.mapSelected)||routes.find(node=>node.id===state.mapSelected)||nodeMap.get(current);
    if(chosen)inspect(chosen);
    else{
      selectedTitle.textContent='选择地图地点';
      els.mapNote.textContent=currentNode?'可查看当地路线，或回到当前位置。':'';
      button.hidden=true;
      $('mapItinerary').replaceChildren();
      $('mapFieldnotes').hidden=true;
    }
    if(focused)markers.get(focused)?.focus({preventScroll:true});
  }
  function renderFieldnotes(node) {
    const panel=$('mapFieldnotes');
    panel.replaceChildren();
    const text=(tag,value)=>{const el=document.createElement(tag);el.textContent=value;return el;};
    const book=state.world?.统计?.旅行册||{};
    const encounters=node.encounters||[],caught=new Set(state.world?.统计?.捕获图鉴||[]),seen=new Set(state.world?.统计?.见过图鉴||[]);
    if(encounters.length){
      const records=encounters.filter(id=>caught.has(id)||seen.has(id)||book[id]?.firstSeen);
      panel.append(text('h4','野外手记'),text('p','当地出没 '+encounters.length+' 种 · 图鉴已遇见 '+records.length+' 种'));
      const list=document.createElement('ul');
      for(const id of records){
        const species=speciesIndex.get(id);
        if(!species)continue;
        const entry=text('li',species.name+(caught.has(id)?' · 已结伴':''));
        const image=document.createElement('img');
        image.alt='';image.loading='lazy';image.src=assetUrl(id);image.onerror=()=>{image.hidden=true;};
        entry.prepend(image);list.append(entry);
      }
      if(list.childElementCount)panel.append(list);
    }
    const opponents=(state.field?.rematches||[]).filter(row=>row.location===node.id);
    const notes=Object.entries(book).filter(([,entry])=>entry?.fieldNote?.node===node.id);
    if(notes.length){
      const journal=document.createElement('details');
      journal.append(text('summary','翻看观察手记 · '+notes.length));
      for(const [id,entry] of notes){
        const note=entry.fieldNote;
        journal.append(text('strong',(speciesIndex.get(Number(id))?.name||'野外观察')+' · 第 '+note.turn+' 轮'),text('p',note.text));
      }
      panel.append(journal);
    }
    if(opponents.length){
      panel.append(text('h4','当地重赛'),text('p','首胜纪念 '+opponents.filter(row=>row.cleared).length+' / '+opponents.length));
      const list=document.createElement('ul');
      for(const row of opponents)list.append(text('li',row.name+' · '+(row.cleared?'已首胜':'待首胜')));
      panel.append(list);
    }
    panel.hidden=!panel.childElementCount;
  }
  function mapAccessReason({node,isCurrent,neighbor,status,busy,badges,access}) {
    if(isCurrent)return '当前位置';
    if(!neighbor)return '与当前位置不相邻，请沿相连道路前进。';
    if(status==='active')return '战斗进行中，结束后才能移动。';
    if(status!=='finished')return '先完成当前待进行的战斗。';
    if(busy)return '正在处理行动，请稍候。';
    if(badges<(node.requiresBadges||0))return `需要${node.requiresBadges}枚徽章，当前有${badges}枚。`;
    if(access?.allowed===false)return access.reason||'道路尚未开放，请先完成此处的通行条件。';
    return '相邻地点，可以前往。';
  }
  function kindClass(kind) {
    const value = String(kind || '').toLowerCase();
    if (value.includes('gym') || value.includes('道馆')) return 'gym';
    if (value.includes('cave') || value.includes('洞')) return 'cave';
    if (value.includes('route') || value.includes('路线')) return 'route';
    return 'town';
  }
  async function travelTo(node) {
    if (state.busy || battleStatus() !== 'finished') return;
    if(nativeMode&&embedded){sendBridgeMessage({type:'story-intent',action:'travel',payload:{node:node.id},label:'前往'+node.name});return;}
    state.busy = true; renderMap();
    try { const result = await api('/api/travel', { method: 'POST', body: JSON.stringify({ node: node.id }) }); applyWorld(result); toast(`已移动到${node.name}`); }
    catch (error) { showPersistentError(error.message || '移动失败，请重试。', () => travelTo(node)); }
    finally { state.busy = false; renderWorld(); }
  }
  function renderDex() {
    const query = els.dexSearch.value.trim().toLowerCase();
    const shinySeen = state.world?.统计?.闪光见过图鉴 || [];
    const journeyBook=state.world?.统计?.旅行册||{};
    const journeyKey=JSON.stringify(journeyBook)+JSON.stringify([...getParty(),...(state.world?.电脑||[])].map(mon=>[mon.uid,mon.昵称,mon.旅程记录]));
    const shinyKey = shinySeen.join(',')+journeyKey;
    const cache = state.dexRenderCache;
    if (cache && cache.query === query && cache.species === state.species && cache.types === state.types && cache.shinyKey === shinyKey) return;
    state.dexRenderCache = {query, species:state.species, types:state.types, shinyKey};
    const shinyIds = new Set(shinySeen);
    els.dexResults.replaceChildren();
    const results = state.species.filter(p => !query || String(p.id).includes(query) || String(p.name || '').toLowerCase().includes(query) || String(p.key || '').toLowerCase().includes(query));
    if (!results.length) { const empty = document.createElement('div'); empty.className = 'no-results'; empty.textContent = '没有找到匹配的宝可梦。'; els.dexResults.appendChild(empty); return; }
    results.forEach(p => {
      const row = document.createElement('div'); row.className = 'dex-result';
      const image = document.createElement('img'); image.src = assetUrl(p.id); image.alt = ''; image.onerror = () => { image.hidden = true; };
      const info = document.createElement('span'), name = document.createElement('strong'), id = document.createElement('small');
      name.textContent = p.name;
      id.textContent = `No. ${String(p.id).padStart(3, '0')} · ${(p.types || []).map(typeName).join(' / ')}${shinyIds.has(Number(p.id))?' · ✦ 已目击闪光':''}`;
      info.append(name, id);
      const record=journeyBook[p.id];
      if(record){
        if(record.fieldNote){
          const entry=document.createElement('small');
          entry.style.display='block';entry.textContent='观察手记 · '+record.fieldNote.place+'　'+record.fieldNote.text;
          info.appendChild(entry);
        }
        for(const [key,label]of [['firstSeen','初次见到'],['firstObtained','初次结伴']]){
          const fact=record[key];if(!fact)continue;
          const line=document.createElement('small');line.style.display='block';line.textContent=label+'：'+fact.place+' · 第 '+fact.turn+' 轮'+(key==='firstObtained'?' · '+fact.name:'');info.appendChild(line);
        }
      }
      const partners=[...getParty(),...(state.world?.电脑||[])].filter(mon=>Number(dexId(mon))===Number(p.id)&&mon.旅程记录?.uid===mon.uid);
      for(const mon of partners){
        for(const entry of mon.旅程记录.events||[]){
          const line=document.createElement('small');line.style.display='block';line.textContent=mon.昵称+'：'+entry.title+(entry.actor?' · '+entry.actor:'')+(entry.quote?'：“'+entry.quote+'”':'');info.appendChild(line);
        }
      }
      row.append(image, info); els.dexResults.appendChild(row);
    });
  }
  function encounterName() {
    const encounter = getEncounter();
    if(encounter?.hellRematchKey)return encounter.训练家+' · '+encounter.title;
    const kind = first(encounter, ['类型', 'type'], 'wild');
    return first(encounter, ['训练家', 'name'], '') ? `${first(encounter, ['训练家', 'name'], '')} · ${formatMode(kind)}` : formatMode(kind);
  }
  function renderEncounterPreview() {
    const trial=state.world?.剧情?.场地服务?.trailTrial,match=getEncounter().trailTrial;
    const party = ['pending','active'].includes(state.world?.战斗?.状态)&&trial?.mode==='rental'&&match?.attempt===trial.attempt&&match?.round===trial.round?trial.rentalTeam:getParty();
    const firstPlayer = party.find(mon=>mon.当前HP>0)||party[0], opponent = getEncounter().队伍?.[0];
    if (state.battle) { renderBattle(state.battle); return; }
    els.mode.textContent = encounterName(); setWeather('none');
    if (firstPlayer) {
      const id = dexId(firstPlayer), species = speciesById(id), mon = { id, name: first(firstPlayer, ['昵称'], species?.name || '宝可梦'), shiny:firstPlayer.闪光===true, level: first(firstPlayer, ['等级'], '—') };
      els.playerName.textContent = mon.name; els.playerLevel.textContent = `Lv. ${mon.level}`; setSprite(els.playerSprite, mon, true);
      const hp = safeNum(first(firstPlayer, ['当前HP', 'hp'], 0)), max = safeNum(first(firstPlayer, ['最大HP', 'maxhp'], first(firstPlayer.能力值, ['hp', 'HP'], 1)), 1); updateHp('player', hp, max); setCondition(els.playerCondition, first(firstPlayer, ['状态'], ''));
    }
    if (opponent) {
      const id = dexId(opponent), species = speciesById(id), mon = { id, name: first(opponent, ['昵称'], species?.name || '遭遇宝可梦'), shiny:opponent.闪光===true, level: first(opponent, ['等级'], '—') };
      els.foeName.textContent = mon.name; els.foeLevel.textContent = `Lv. ${mon.level}`; setSprite(els.foeSprite, mon, false);
      const hp = safeNum(first(opponent, ['当前HP', 'hp'], first(opponent, ['最大HP', 'maxhp'], 1))), max = safeNum(first(opponent, ['最大HP', 'maxhp'], first(opponent.能力值, ['hp', 'HP'], 1)), 1); updateHp('foe', hp, max); setCondition(els.foeCondition, first(opponent, ['状态'], ''));
    }
    setMessage(battleStatus() === 'pending' ? `第 ${first(getMap(), ['轮次'], 1)} 轮遭遇已准备。进入本轮战斗。` : '人物卡尚未提供当前遭遇。');
  }
  function renderRoundControls() {
    const status = battleStatus();
    const opening = isOpeningPreparation(), chosen = hasStarterChoice();
    const outcome=String(state.world?.战斗?.结果||'');
    els.roundSummary.textContent=status==='finished'?(outcome==='win'?'本轮胜利 · MVU 奖励已结算。':outcome==='caught'?'收服成功 · MVU 奖励已结算。':outcome==='escaped'?'已脱离野生对战。':outcome==='lose'?'本轮战斗结束 · 查看 MVU 奖励。':'本轮战斗已结算。'):'等待本轮结算。';
    const resumeOnStage = stageMode && useBridge && status === 'active';
    const lineup=status==='pending'?{...state.battleLineup,blockedReason:state.battleLineup?.blockedReason||state.battlePreview?.blockedReason}:null;
    if(els.battleLineup){
      const names=(lineup?.players||[]).map(mon=>mon.name+' Lv.'+mon.level).join('、');
      els.battleLineup.textContent=[names?'出场：'+names:'',lineup?.opponentLimit?'对手最多 '+lineup.opponentLimit+' 只':'',lineup?.blockedReason].filter(Boolean).join(' · ');
      els.battleLineup.hidden=!els.battleLineup.textContent;
    }
    els.start.hidden = status !== 'pending' && !resumeOnStage; els.start.disabled = state.busy || getParty().length === 0 || (opening && !chosen && !resumeOnStage) || Boolean(lineup?.blockedReason);
    els.start.textContent = state.busy ? '正在进入本轮…' : resumeOnStage ? '继续本轮战斗' : opening ? chosen ? '开始与小茂对战' : '先选择一只御三家' : '进入本轮战斗';
    els.next.hidden = embedded || status !== 'finished'; els.next.disabled = state.busy;
    els.returnStage.hidden = !(stageMode && !battleOverlay && status === 'finished' && state.battleFocus);
    els.returnStage.disabled = state.busy;
    els.story.disabled = true;
    els.story.textContent = embedded ? '完成战斗后回正文继续' : '独立预览：完成战斗后点击「下一轮」';
    els.storyCopy.textContent = embedded ? '战斗结果会写回 MVU 人物卡。完成本轮后回正文继续。' : '此页用于独立预览。每轮遭遇来自 MVU，完成后可生成下一轮。';
    els.actionTitle.textContent = status === 'active' ? '本轮战斗进行中' : status === 'finished' ? '本轮战斗已结算' : '本轮遭遇待开始';
    els.actionHint.textContent = status === 'active' ? '每个行动都会写回人物卡' : status === 'finished' ? '本轮已经完成' : '开始人物卡安排的遭遇';
    if (status === 'finished') {
      els.moves.replaceChildren(); const done = document.createElement('div'); done.className = 'empty-actions'; done.textContent = embedded ? '战斗结算已同步。回正文继续旅程。' : '战斗结算已同步到 MVU。'; els.moves.appendChild(done);
      setMessage('本轮战斗已结束，奖励与成长已保存。');
    } else if (status === 'pending') {
      els.moves.replaceChildren(); const empty = document.createElement('div'); empty.className = 'empty-actions'; empty.textContent = '本轮战斗会读取人物卡队伍、招式和状态。'; els.moves.appendChild(empty);
    }
  }
  function updateHp(side, hp, maxhp) {
    const bar = side === 'foe' ? els.foeHp : els.playerHp, text = side === 'foe' ? els.foeHpText : els.playerHpText;
    const maximum = Math.max(1, safeNum(maxhp, 1)), current = Math.max(0, Math.min(maximum, safeNum(hp, 0))), pct = Math.round(current / maximum * 100);
    bar.style.width = `${pct}%`; bar.classList.toggle('low', pct <= 50 && pct > 20); bar.classList.toggle('critical', pct <= 20); text.textContent = `${current} / ${maximum}`;
  }
  function setCondition(node, status) {
    const icons = { brn: '🔥', psn: '☠', tox: '☠', par: 'ϟ', slp: 'Zz', frz: '❄' };
    node.textContent = status ? `${icons[status] || '✦'} ${statusNames[status] || status}` : '正常';
    node.classList.toggle('has-condition', Boolean(status));
    node.dataset.status = status || '';
  }
  function activeMon(side) { return side?.team?.find(mon => mon.active) || side?.team?.find(mon => !mon.fainted) || side?.team?.[0] || null; }
  function activeMonAt(side,slot){
    if (Array.isArray(side?.activeUIDs)) {
      const uid = side.activeUIDs[slot];
      return uid == null || uid === '' ? null : side.team?.find(mon => String(mon.uid) === String(uid)) || null;
    }
    return side?.team?.filter(mon=>mon.active)[slot]||null;
  }
  function renderDoubleActives(snapshot){
    const active=Boolean(snapshot?.doubleBattle&&els.doubleActives);
    if (els.stage.classList.contains('is-doubles') !== active) {
      els.stage.classList.toggle('is-doubles', active);
      layoutBattleField();
    }
    document.body.classList.toggle('double-battle',active);
    if(!els.doubleActives)return;
    const statusLayer = $('doubleActiveStatus');
    els.doubleActives.hidden = statusLayer.hidden = !active;
    if (!active) {
      els.doubleActives.replaceChildren();
      statusLayer.replaceChildren();
      delete els.doubleActives.dataset.signature;
      return;
    }
    const rows=[];
    for(const [sideIndex,side]of(snapshot.sides||[]).entries())for(let slot=0;slot<2;slot++){
      const mon=activeMonAt(side,slot);if(mon)rows.push({side:sideIndex===0?'player':'foe',slot,mon});
    }
    const signature=rows.map(row=>`${row.side}:${row.slot}:${row.mon.uid||row.mon.id}`).join('|');
    if(els.doubleActives.dataset.signature!==signature){
      els.doubleActives.replaceChildren();
      statusLayer.replaceChildren();
      for(const sideName of ['player','foe']){
        const group=document.createElement('div');group.className='double-active-side';group.dataset.side=sideName;
        for(const row of rows.filter(item=>item.side===sideName)){
          const card=document.createElement('article');card.className='double-active-card';card.dataset.uid=String(row.mon.uid||'');card.dataset.side=row.side;card.dataset.slot=String(row.slot);
          const sprite=document.createElement('img');sprite.className='double-active-sprite';sprite.alt='';
          const name=document.createElement('strong'),detail=document.createElement('small'),track=document.createElement('span'),bar=document.createElement('i'),condition=document.createElement('small');
          name.textContent=row.mon.name||'宝可梦';detail.textContent=`Lv. ${row.mon.level}`;track.className='double-active-hp';bar.className='double-active-hp-fill';track.appendChild(bar);condition.className='double-active-condition';condition.textContent=row.mon.status?(statusNames[row.mon.status]||row.mon.status):'正常';
          const hud=document.createElement('div');hud.className='double-active-status';
          const hp=document.createElement('small');hp.className='double-active-hp-number';
          const statusCard = card.cloneNode(false);
          hud.append(name,detail,track,condition,hp);
          statusCard.append(hud);
          statusLayer.append(statusCard);
          card.append(sprite);
          group.appendChild(card);
        }
        els.doubleActives.appendChild(group);
      }
      els.doubleActives.dataset.signature=signature;
    }
    for(const row of rows){
      const card=[...els.doubleActives.querySelectorAll('.double-active-card')].find(item=>item.dataset.side===row.side&&Number(item.dataset.slot)===row.slot);if(!card)continue;
      const statusCard = statusLayer.querySelector(`[data-side="${row.side}"][data-slot="${row.slot}"]`);
      statusCard.dataset.displayHp=String(row.mon.hp);
      const bar = statusCard.querySelector('.double-active-hp-fill');
      const condition = statusCard.querySelector('.double-active-condition');
      const name = statusCard.querySelector('strong');
      setSprite(card.querySelector('.double-active-sprite'), row.mon, row.side === 'player');
      if(bar)bar.style.width=`${Math.max(0,Math.min(100,safeNum(row.mon.hp)/Math.max(1,safeNum(row.mon.maxhp))*100))}%`;
      card.classList.toggle('is-fainted',row.mon.fainted||row.mon.hp<=0);
      statusCard.classList.toggle('is-fainted', row.mon.fainted || row.mon.hp <= 0);
      statusCard.classList.toggle('is-low', row.mon.hp / Math.max(1, row.mon.maxhp) <= .25);
      if(condition)condition.textContent=row.mon.fainted||row.mon.hp<=0?'已倒下':row.mon.status?(statusNames[row.mon.status]||row.mon.status):'';
      statusCard.querySelector('.double-active-hp-number').textContent=row.side==='player'?row.mon.hp+' / '+row.mon.maxhp:'';
      if(name)name.textContent=(row.mon.name||'宝可梦')+(isShiny(row.mon)?' ✦':'');
    }
  }
  function renderBattleLineup(snapshot) {
    const root=$('battleLineupMarkers');
    root.hidden=!nativeMode||snapshot.mode==='wild';
    if(root.hidden)return;
    const sides=snapshot.sides||[];
    const key=sides.map(side=>side.team.map(mon=>mon.fainted||mon.hp<=0?'out':mon.active?'active':'ready').join(','));
    const signature=key.join('|');
    if(root.dataset.lineup===signature)return;
    root.dataset.lineup=signature;
    root.replaceChildren(...key.map((side,index)=>{
      const group=document.createElement('div');
      group.className='battle-lineup-side '+(index?'is-opponent':'is-player');
      const statuses=side.split(',');
      group.setAttribute('aria-label',`${index?'对手':'我方'} ${statuses.filter(status=>status!=='out').length} / ${statuses.length} 可战`);
      for(const status of statuses){
        const marker=document.createElement('i');
        marker.dataset.state=status;
        marker.setAttribute('aria-hidden','true');
        group.append(marker);
      }
      return group;
    }));
  }
  function cosmeticItem(uid,slot){
    if(!getParty().some(mon=>String(mon.uid)===String(uid)))return null;
    const equipped=state.cosmetics?.equipped||{},own=equipped.伙伴?.[uid],id=own&&Object.hasOwn(own,slot)?own[slot]:equipped.全局?.[slot];
    const item=(state.cosmetics?.catalog||[]).find(item=>item.id===id);if(!item)return null;
    const p=state.cosmetics.parameters?.[uid]?.[slot];return {...item,effect:window.globalKantoCosmetics.resolveEffect(item.effect,p?.id===id?p:null)};
  }
  function clearCosmeticKey(key){const stop=state.cosmeticAuras.get(key);if(stop){stop();state.cosmeticAuras.delete(key);}const anchor=state.cosmeticAnchors.get(key);if(anchor){anchor.remove();state.cosmeticAnchors.delete(key);}}
  function clearCosmeticEffects(){for(const stop of state.cosmeticAuras.values())stop();state.cosmeticAuras.clear();for(const anchor of state.cosmeticAnchors.values())anchor.remove();state.cosmeticAnchors.clear();window.globalKantoCosmetics?.stopAll?.();}
  function clearShinyEntry(key){
    const entry=state.shinyEntryAnchors.get(key);if(!entry)return;
    if(entry.timer)clearTimeout(entry.timer);
    entry.stop?.();window.KantoShinyFx?.stopEntry?.(entry.anchor);entry.anchor.remove();state.shinyEntryAnchors.delete(key);
  }
  function clearShinyEntries(){for(const key of [...state.shinyEntryAnchors.keys()])clearShinyEntry(key);window.KantoShinyFx?.stopAll?.();}
  function createShinyEntryAnchor(uid,side,slot,key){
    const stage=state.camera?.world||els.stage,stageRect=stage?.getBoundingClientRect?.(),actor=cosmeticActorElement(uid,side,slot),rect=actor?.getBoundingClientRect?.();
    if(!stageRect?.width||!stageRect?.height||!rect?.width||!rect?.height)return null;
    const width=Math.min(Math.max(rect.width*.95,stageRect.width*.2),stageRect.width*.46),height=Math.min(Math.max(rect.height*.9,stageRect.height*.24),stageRect.height*.48);
    const centerX=rect.left+rect.width*.5,centerY=rect.top+rect.height*(side==='player'?.64:.58),anchor=document.createElement('div');
    anchor.className='kanto-shiny-entry';anchor.dataset.uid=String(uid);anchor.dataset.side=side;anchor.dataset.slot=String(slot);anchor.dataset.shinyEntryKey=key;anchor.setAttribute('aria-hidden','true');
    anchor.style.position='absolute';anchor.style.pointerEvents='none';anchor.style.left=`${(centerX-stageRect.left-width/2)/stageRect.width*100}%`;anchor.style.top=`${(centerY-stageRect.top-height/2)/stageRect.height*100}%`;anchor.style.width=`${width/stageRect.width*100}%`;anchor.style.height=`${height/stageRect.height*100}%`;
    stage.appendChild(anchor);return anchor;
  }
  function playShinyEntry(token,snapshot,reportedSpecies=''){
    if(state.reducedEffects||state.fastForward||!snapshot?.id||!window.KantoShinyFx?.playEntry)return false;
    const side=actorSide(token);if(!side)return false;
    const slot=actorSlot(token),sideIndex=side==='player'?0:1,team=snapshot.sides?.[sideIndex],mon=activeMonAt(team,slot);
    if(!mon||!isShiny(mon)||mon.fainted||safeNum(mon.hp)<=0)return false;
    const reported=speciesByEnglish(reportedSpecies);if(reported&&Number(reported.id)!==Number(mon.id))return false;
    const uid=team?.activeUIDs?.[slot]||mon.uid||`${snapshot.id}:${side}:${slot}:${mon.id}`;
    if(mon.uid&&String(mon.uid)!==String(uid))return false;
    const stamp=`${snapshot.id}:${snapshot.seq??snapshot.turn??0}:${side}:${slot}:${uid}`;
    if(state.shinyEntrySeen.has(stamp))return false;
    state.shinyEntrySeen.add(stamp);if(state.shinyEntrySeen.size>96)state.shinyEntrySeen.delete(state.shinyEntrySeen.values().next().value);
    const key=`${side}:${slot}`;clearShinyEntry(key);
    const anchor=createShinyEntryAnchor(uid,side,slot,key);if(!anchor)return false;
    const stop=window.KantoShinyFx.playEntry(anchor,{uid,side:side==='player'?'player':'opponent',seed:stamp,speed:state.animationSpeed,reducedMotion:false});
    if(typeof stop!=='function'){anchor.remove();return false;}
    const entry={anchor,stop,timer:0};state.shinyEntryAnchors.set(key,entry);
    entry.timer=setTimeout(()=>{entry.timer=0;clearShinyEntry(key);},Math.round(900/Math.max(.5,Math.min(3,safeNum(state.animationSpeed,1)))+220));
    return true;
  }
  function cosmeticActorElement(uid,side,slot){
    if(state.battle?.doubleBattle||els.stage.classList.contains('is-doubles')){
      const cards=els.doubleActives?.querySelectorAll?.('.double-active-card')||[];
      const card=[...cards].find(item=>item.dataset.uid===String(uid)&&item.dataset.side===side&&item.dataset.slot===String(slot))||[...cards].find(item=>item.dataset.side===side&&item.dataset.slot===String(slot));
      return card?.querySelector?.('.double-active-sprite')||null;
    }
    return spriteFor(side);
  }
  function createCosmeticAnchor(uid,side,slot,key){
    const stage=state.camera?.world||els.stage,stageRect=stage?.getBoundingClientRect?.(),actor=cosmeticActorElement(uid,side,slot),rect=actor?.getBoundingClientRect?.();
    if(!stageRect?.width||!stageRect?.height||!rect?.width||!rect?.height)return null;
    const bounds=window.globalKantoCosmetics?.anchorBounds?.(stageRect,rect,side);if(!bounds)return null;const anchor=document.createElement('div');
    anchor.className='kanto-cosmetic-anchor';anchor.dataset.uid=String(uid);anchor.dataset.side=side;anchor.dataset.slot=String(slot);anchor.dataset.cosmeticKey=key;
    for(const [key,value]of Object.entries(bounds))anchor.style[key]=`${value}%`;stage.appendChild(anchor);state.cosmeticAnchors.set(key,anchor);return anchor;
  }
  function playCosmetic(method,uid,slot,key=String(uid||slot)){
    if(state.reducedEffects||!els.stage||!window.globalKantoCosmetics)return;
    const item=cosmeticItem(uid,slot);if(!item)return;
    clearCosmeticKey(key);
    const keyParts=key.split(':'),side=['move','outcome'].includes(keyParts[0])?keyParts[1]:keyParts[0],slotMatch=key.match(/:(\d+)(?::|$)/),battleSlot=slotMatch?Number(slotMatch[1]):0,anchor=createCosmeticAnchor(uid,side,battleSlot,key);if(!anchor)return;
    const duration=method==='playMove'?900:method==='playOutcome'?1750:1550;
    const stop=window.globalKantoCosmetics[method]?.(anchor,item.effect,{duration,loop:slot==='aura'});
    if(typeof stop==='function'){
      const remove=()=>{stop();anchor.remove();state.cosmeticAnchors.delete(key);};
      remove.react=stop.react;state.cosmeticAuras.set(key,remove);
    }
    else {anchor.remove();state.cosmeticAnchors.delete(key);}
  }
  function actorSlot(token){const match=String(token||'').match(/^p[12]([a-z])/i);return match?match[1].toLowerCase().charCodeAt(0)-97:0;}
  function cosmeticUidForActor(token,snapshot){const side=actorSide(token),index=side==='player'?0:side==='foe'?1:-1;if(index<0)return null;const team=snapshot?.sides?.[index];return team?.activeUIDs?.[actorSlot(token)]||activeMonAt(team,actorSlot(token))?.uid||null;}
  function playCosmeticEntry(token,snapshot){
    const side=actorSide(token),key=`${side}:${actorSlot(token)}`,uid=cosmeticUidForActor(token,snapshot);
    clearCosmeticKey(key);clearCosmeticKey(`${key}:aura`);clearCosmeticKey(`move:${side}:${actorSlot(token)}`);if(uid===null||uid===undefined)return;
    playCosmetic('playEntry',uid,'entry',key);playCosmetic('playEntry',uid,'aura',`${key}:aura`);
  }
  function playCosmeticMove(token,snapshot){const uid=cosmeticUidForActor(token,snapshot);if(uid!==null&&uid!==undefined)playCosmetic('playMove',uid,'move',`move:${actorSide(token)}:${actorSlot(token)}`);}
  function playCosmeticOutcome(snapshot){for(const side of ['player','foe'])for(let slot=0;slot<2;slot++){clearCosmeticKey(`${side}:${slot}`);clearCosmeticKey(`${side}:${slot}:aura`);clearCosmeticKey(`move:${side}:${slot}`);clearCosmeticKey(`outcome:${side}:${slot}`);}const winnerIndex=winnerSideIndex(snapshot),winner=winnerIndex===0?'player':winnerIndex===1?'foe':null;if(!winner)return;const side=snapshot.sides?.[winnerIndex];for(let slot=0;slot<2;slot++){const mon=activeMonAt(side,slot);if(mon?.uid!==undefined)playCosmetic('playOutcome',mon.uid,'outcome',`outcome:${winner}:${slot}`);}}
  function syncCosmeticBattle(snapshot){
    if(!snapshot?.id)return;
    if(state.cosmeticBattleId!==snapshot.id){clearCosmeticEffects();clearShinyEntries();state.shinyEntrySeen.clear();state.activeCosmeticUids.clear();state.cosmeticBattleId=snapshot.id;}
    if(state.reducedEffects){clearCosmeticEffects();return;}
    if(snapshot.ended){for(const side of ['player','foe'])for(let slot=0;slot<2;slot++){clearCosmeticKey(`${side}:${slot}`);clearCosmeticKey(`${side}:${slot}:aura`);clearCosmeticKey(`move:${side}:${slot}`);}return;}
    for(const side of ['player','foe'])for(let slot=0;slot<2;slot++){
      const key=`${side}:${slot}`,uid=cosmeticUidForActor(side==='player'?`p1${String.fromCharCode(97+slot)}`:`p2${String.fromCharCode(97+slot)}`,snapshot);
      const previous=state.activeCosmeticUids.get(key);
      const changed=previous!==undefined&&String(previous)!==String(uid);
      if(changed){clearCosmeticKey(key);clearCosmeticKey(`${key}:aura`);clearCosmeticKey(`move:${side}:${slot}`);}
      if(uid!==null&&uid!==undefined)state.activeCosmeticUids.set(key,uid);else state.activeCosmeticUids.delete(key);
      if(side==='player'&&uid!==null&&uid!==undefined&&(previous===undefined||changed))playCosmetic('playEntry',uid,'aura',`${key}:aura`);
    }
  }
  // Some Flying-type pixel sprites are drawn standing, such as Pidgey.
  const airborneSpriteIds = new Set([12,15,41,42,49,81,82,92,93,109,110,151,165,166,169,176,187,188,189,200,201,207,292,329,330,333,334,337,338,343,344,351,353,354,355,356,358,380,381]);
  const spriteFootings = new Map();
  let spritePixels;
  function alignLoadedSprite(img) {
    const width = img.naturalWidth, height = img.naturalHeight, source = img.currentSrc || img.src;
    if (!width || !height) return;
    let padding = spriteFootings.get(source);
    if (!padding) {
      const size = Math.max(width, height);
      let left = width, right = -1, top = height, bottom = -1;
      try {
        spritePixels ||= document.createElement('canvas').getContext('2d', {willReadFrequently:true});
        spritePixels.canvas.width = width;
        spritePixels.canvas.height = height;
        spritePixels.drawImage(img, 0, 0);
        const {data} = spritePixels.getImageData(0, 0, width, height);
        for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
          if (data[(y * width + x) * 4 + 3] < 128) continue;
          left = Math.min(left, x);
          right = Math.max(right, x);
          top = Math.min(top, y);
          bottom = y;
        }
      } catch {
        // Assets outside the current origin can still use the image's lower edge.
      }
      padding = bottom < 0 ? [0, 0, .56, 1] : [
        (width - left - right - 1) / 2 / size,
        (height - bottom - 1) / size,
        Math.max(.20, (right - left + 1) / size * .62),
        Math.max(1, Math.min(1.42, .76 * size / Math.max(right - left + 1, bottom - top + 1))),
        [left / width, top / height, (right + 1) / width, (bottom + 1) / height],
      ];
      spriteFootings.set(source, padding);
    }
    img.style.setProperty('--sprite-padding-x', (padding[0] * 100) + '%');
    img.style.setProperty('--sprite-padding-y', (padding[1] * 100) + '%');
    img.style.setProperty('--sprite-pixel-scale', padding[3]);
    const shadow = img.closest('.double-active-card') || els.stage.querySelector(img === els.playerSprite ? '.battle-single-shadow.is-player' : '.battle-single-shadow.is-opponent');
    shadow?.style.setProperty('--sprite-shadow-width', padding[2] * padding[3]);
    img.dataset.footReady = '';
  }
  function setSprite(img, mon, player) {
    if (!mon||mon.fainted||mon.hp===0) { img.hidden = true; return; }
    if (!img.classList.contains('double-active-sprite') || img.hidden) img.classList.remove('faint-out', 'enter-in', 'recall-out');
    img.dataset.speciesId = String(mon.id);
    const owned = getParty().find(entry => entry.uid != null && String(entry.uid) === String(mon.uid));
    img.style.setProperty('--sprite-species-scale', owned?.体型标记 === 'lighthouse-giant-dratini' && dexId(owned) === 147 ? '1.2' : '1');
    const shiny = isShiny(mon);
    img.classList.toggle('is-shiny', shiny);
    const doll = mon.volatiles?.includes('substitute') === true;
    const id = mon.appearanceId || mon.id;
    const requestKey = `${id}|${shiny}|${player}|${doll}`;
    if (img.dataset.spriteRequestKey !== requestKey) {
      const candidates = [];
      if (doll) {
        if (player) candidates.push({url:assetHref('assets/pokemon/substitute-back.png'), doll:true});
        candidates.push({url:assetHref('assets/pokemon/substitute-front.png'), doll:true, mirror:player});
      }
      if (player) candidates.push({url:assetUrl(id, shiny, true)});
      candidates.push({url:assetUrl(id, shiny), mirror:player});
      let next = 0;
      img.dataset.spriteRequestKey = requestKey;
      img.dataset.spriteFailed = '';
      img.hidden = false;
      const loadNext = () => {
        const sprite = candidates[next++];
        if (!sprite) {
          img.dataset.spriteFailed = 'true';
          img.hidden = true;
          return;
        }
        delete img.dataset.footReady;
        img.classList.toggle('faces-right', Boolean(sprite.mirror));
        img.classList.toggle('substitute-doll', Boolean(sprite.doll));
        img.classList.toggle('field-airborne', !sprite.doll && airborneSpriteIds.has(Number(id)));
        img.src = sprite.url;
        if (img.complete && img.naturalWidth) alignLoadedSprite(img);
      };
      img.onload = () => alignLoadedSprite(img);
      img.onerror = loadNext;
      loadNext();
    } else img.hidden = img.dataset.spriteFailed === 'true';
    img.alt = doll ? '替身人偶' : mon.name || '宝可梦';
  }
  function setBattleSpriteStyle() {
    if (state.battle) { const player = activeMon(state.battle.sides?.[0]), foe = activeMon(state.battle.sides?.[1]); setSprite(els.playerSprite, player, true); setSprite(els.foeSprite, foe, false); if(els.doubleActives)els.doubleActives.dataset.signature='';renderDoubleActives(state.battle); }
  }
  function syncTacticalSnapshot(snapshot) {
    const flags={leechseed:'leechseed',confusion:'confusion',substitute:'substitute',protect:'protect',twoturnmove:'charged',mustrecharge:'recharge',encore:'encore',taunt:'taunt',perishsong:'perishsong'};
    for(const [index,side] of ['player','foe'].entries()){
      const mon=activeMon(snapshot?.sides?.[index]);if(!Array.isArray(mon?.volatiles))continue;
      clearProtectTimer(side); tacticalStates[side].clear();for(const id of mon.volatiles)if(flags[id])tacticalStates[side].add(flags[id]);
      const sprite=spriteFor(side);for(const [id,cls] of Object.entries({leechseed:'volatile-seed',confusion:'volatile-confusion',substitute:'volatile-substitute',protect:'volatile-protect',twoturnmove:'volatile-preparing'}))sprite.classList.toggle(cls,mon.volatiles.includes(id));
    }
    const panel=$('battleFieldState');if(!panel)return;
    const names={reflect:'反射壁',lightscreen:'光墙',safeguard:'神秘守护',mist:'白雾',spikes:'撒菱',futuresight:'未来攻击'};
    panel.textContent=(snapshot?.sides||[]).flatMap((side,i)=>(side.conditions||[]).filter(id=>names[id]).map(id=>(i===0?'我方':'对方')+' · '+names[id])).join('　');
    panel.hidden=!panel.textContent;
  }
  function renderTurnLabel(turn,snapshot){
    let text='第 '+turn+' 回合';
    const cue=snapshot?.arenaEvent;
    if(cue&&!snapshot.ended&&turn<=cue.turn){
      text+=' · '+(turn===cue.turn?'已触发':'第'+cue.turn+'回合')+cue.name;
      els.turn.title=cue.rule;
    }else els.turn.removeAttribute('title');
    els.turn.textContent=text;
  }
  function renderBattle(snapshot) {
    if (!snapshot) { renderActionsOnEmpty('当前没有进行中的战斗，请返回剧情选择遭遇。'); return; }
    if(nativeMode&&state.commandBattleId!==snapshot.id){state.commandBattleId=snapshot.id;state.battleActionTab='main';}
    state.battle = snapshot;
    if(!rosterMode&&window.KantoBattleCamera){if(!state.camera)state.camera=window.KantoBattleCamera.attach(els.stage,{speed:state.animationSpeed,reduced:state.reducedEffects});}
    window.KantoAudio?.battle(snapshot, state.world, Boolean(state.battleFocus && !rosterMode));
    syncBattleMusicButton();
    const player = activeMon(snapshot.sides?.[0]), foe = activeMon(snapshot.sides?.[1]);
    renderDoubleActives(snapshot);
    syncTacticalSnapshot(snapshot);
    els.mode.textContent = encounterName()+(snapshot.rules?.id!=='standard'&&snapshot.rules?.label?' · '+snapshot.rules.label:''); renderTurnLabel(snapshot.turn??1,snapshot);
    renderBattleLineup(snapshot);
    setWeather(snapshot.weather);
    if (player) { els.playerName.textContent = player.name+(isShiny(player)?' ✦':''); els.playerLevel.textContent = `Lv. ${player.level}`; updateHp('player', player.hp, player.maxhp); setSprite(els.playerSprite, player, true); setCondition(els.playerCondition, player.status); state.boosts.player = { ...(player.boosts || {}) }; renderBoosts('player', state.boosts.player); }
    if (foe) { els.foeName.textContent = foe.name+(isShiny(foe)?' ✦':''); els.foeLevel.textContent = `Lv. ${foe.level}${foe.overcap?' · 突破':''}`;els.foeLevel.title=foe.overcap?`地狱训练家：IV ${foe.overcap.iv}，每项EV ${foe.overcap.evPerStat}（总${foe.overcap.evTotal}）`:'敌方精灵等级'; updateHp('foe', foe.hp, foe.maxhp); setSprite(els.foeSprite, foe, false); if (snapshot.mode === 'wild' && snapshot.caught) els.foeSprite.hidden = true; setCondition(els.foeCondition, foe.status); state.boosts.foe = { ...(foe.boosts || {}) }; renderBoosts('foe', state.boosts.foe); }
    renderActions(snapshot); renderRoundControls(); renderBattleResult(snapshot);
    syncCosmeticBattle(snapshot);
    updateImportantBattle(snapshot);
  }
  function renderGrowthRecap(snapshot, reward) {
    const awards = (Array.isArray(reward?.经验) ? reward.经验 : []).filter(entry => safeNum(entry?.获得) > 0 || safeNum(entry?.升级) > 0 || (Array.isArray(entry?.升级) && entry.升级.length));
    if (!awards.length) return null;
    const battleId = String(snapshot?.id || state.world?.战斗?.最近战斗ID || ''), resultReady = state.world?.战斗?.状态 === 'finished' && Boolean(state.world?.战斗?.奖励);
    if (!battleId || !resultReady) return null;
    const section = document.createElement('section'); section.className = 'growth-recap';
    const title = document.createElement('strong'); title.className = 'growth-recap-title'; title.textContent = '战后成长'; section.appendChild(title);
    let persistedSeen = false;
    try { persistedSeen = typeof window !== 'undefined' && window.sessionStorage?.getItem(`kanto-growth:${battleId}`) === 'shown'; } catch { /* Private contexts may disable session storage. */ }
    const unseen = state.growthSeenBattleId !== battleId && !persistedSeen;
    const animate = Boolean(unseen && !state.reducedEffects);
    if (unseen) {
      state.growthSeenBattleId = battleId;
      try { if (typeof window !== 'undefined') window.sessionStorage?.setItem(`kanto-growth:${battleId}`, 'shown'); } catch { /* In-memory guard still prevents duplicate reveals. */ }
    }
    section.classList.add(animate ? 'is-revealing' : 'is-complete');
    const currentMons = [...getParty(), ...(Array.isArray(state.world?.电脑) ? state.world.电脑 : [])];
    awards.forEach((award, index) => {
      const uid = String(award?.uid || ''), mon = currentMons.find(item => String(item?.uid || '') === uid);
      const row = document.createElement('article'); row.className = 'growth-row'; row.style.setProperty('--growth-delay', `${animate ? index * 120 / Math.max(1, state.animationSpeed) : 0}ms`);
      const identity = document.createElement('div'); identity.className = 'growth-identity';
      const name = document.createElement('strong'); name.textContent = String(mon?.昵称 || award?.昵称 || '宝可梦'); identity.appendChild(name);
      const gained = safeNum(award?.获得); if (gained > 0) { const xp = document.createElement('span'); xp.textContent = `经验 +${gained}`; identity.appendChild(xp); }
      const levelDelta = Array.isArray(award?.升级) ? null : safeNum(award?.升级);
      const legacyTarget = Array.isArray(award?.升级) ? award.升级.map(value => safeNum(value)).filter(value => value > 0).at(-1) : null;
      const level = legacyTarget || (levelDelta > 0 ? safeNum(mon?.等级) : 0);
      if (level) { const badge = document.createElement('b'); badge.className = 'growth-level'; badge.textContent = `升至 Lv. ${level}`; identity.appendChild(badge); }
      else if (levelDelta > 0) { const badge = document.createElement('b'); badge.className = 'growth-level'; badge.textContent = `提升 ${levelDelta} 级`; identity.appendChild(badge); }
      row.appendChild(identity);
      if(mon?.待进化?.length)row.appendChild(renderPendingEvolution(mon));
      const before = state.battleBaseline.find(item => String(item?.uid || '') === uid);
      if (before && mon && String(before.图鉴编号) !== String(mon.图鉴编号)) {
        const evolution = document.createElement('div'); evolution.className = 'evolution-showcase';
        const oldSprite = document.createElement('img'); oldSprite.src = assetUrl(before.图鉴编号,isShiny(before)); oldSprite.alt = before.昵称 || '进化前';
        const arrow = document.createElement('span'); arrow.textContent = '→'; arrow.setAttribute('aria-hidden', 'true');
        const newSprite = document.createElement('img'); newSprite.src = assetUrl(mon.图鉴编号,isShiny(mon)); newSprite.alt = mon.昵称 || '进化后';
        const label = document.createElement('strong'); label.textContent = `${before.昵称 || '伙伴'}进化为${mon.昵称 || '新形态'}`;
        evolution.append(oldSprite, arrow, newSprite, label); row.appendChild(evolution);
      }
      section.appendChild(row);
    });
    const note = document.createElement('small'); note.className = 'growth-writeback'; note.textContent = '本次成长已保存。'; section.appendChild(note);
    if (animate) {
      const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'growth-continue'; skip.textContent = '继续';
      const finish = () => { section.classList.remove('is-revealing'); section.classList.add('is-complete'); skip.hidden = true; };
      skip.addEventListener('click', finish); section.appendChild(skip);
      setTimeout(finish, Math.max(150, 1050 / Math.max(1, state.animationSpeed)));
    }
    return section;
  }
  function renderPokemonNaming(mon) {
    const form=document.createElement('form'),title=document.createElement('strong'),label=document.createElement('label'),input=document.createElement('input'),save=document.createElement('button'),skip=document.createElement('button');
    form.className='battle-naming-form';form.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px;background:#fff;color:#263849;border-radius:8px';
    form.setAttribute('aria-label','给新伙伴起昵称');title.textContent='要给'+mon.昵称+'起个昵称吗？';title.style.width='100%';
    input.id='nickname-'+mon.uid;input.name='nickname';input.enterKeyHint='done';input.value=mon.昵称;input.maxLength=24;input.required=true;input.style.cssText='font:inherit;padding:8px;max-width:100%;min-width:0;box-sizing:border-box';label.htmlFor=input.id;label.textContent='伙伴昵称（1–12个字）';
    save.type='submit';save.textContent='确认昵称';skip.type='button';skip.textContent='保留原名';
    input.addEventListener('input',()=>{save.disabled=state.busy||!input.value.trim()||[...input.value.trim()].length>12;});
    save.disabled=skip.disabled=state.busy;
    form.addEventListener('submit',event=>{event.preventDefault();managePartyAction(mon.uid,'rename',{nickname:input.value});});
    skip.addEventListener('click',()=>managePartyAction(mon.uid,'keepName'));
    form.append(title,label,input,save,skip);return form;
  }
  function renderBattleResult(snapshot) {
    const panel=$('battleResult'),actions=$('battleActionBody');
    if(!panel||!actions)return;
    const pending=snapshot?.pendingBattleLearning?.length;
    const settled=Boolean(snapshot?.ended||battleOverlay&&!snapshot&&state.world?.战斗?.状态==='finished');
    const card=panel.closest('.action-card');
    panel.hidden=!settled&&!pending; actions.hidden=Boolean(settled||pending);
    card.dataset.result=settled?'ended':pending?'learning':'';
    els.stage.classList.toggle('result-without-snapshot',settled&&!snapshot);
    if(nativeMode)renderBattleCommandTabs(snapshot,settled);else els.battleCommandBar.hidden=actions.hidden;
    if(pending&&!settled){panel.replaceChildren();const learner=getParty().find(mon=>snapshot.pendingBattleLearning.includes(mon.uid)&&mon.待学招式?.length);if(learner)panel.appendChild(renderLearningChoice(learner,learner.待学招式[0]));return;}
    if(!settled)return;
    panel.replaceChildren();
    const result=state.world?.战斗?.结果||(snapshot?.caught?'caught':snapshot?.escaped?'escaped':snapshot?.winner==='tie'?'draw':winnerSideIndex(snapshot)===0?'win':'');
    const reward=snapshot?.rewards||state.world?.战斗?.奖励;
    panel.dataset.result=result;
    const title=document.createElement('strong');title.textContent=({win:'赢得了这场对战！',lose:'这次没能战胜对手',caught:'收服成功！',escaped:'安全离开了战斗',draw:'本场对战平局'})[result]||'本场战斗结束';panel.appendChild(title);
    if(reward){
      if(reward.殿堂){
        const honor=reward.殿堂,section=document.createElement('section');section.className='battle-hall-record';
        const heading=document.createElement('h3');heading.textContent=honor.title;section.appendChild(heading);
        const result=document.createElement('p');result.textContent='冠军决战 · 对手 '+honor.opponent+' · '+honor.turns+' 回合';section.appendChild(result);
        for(const member of honor.team||[]){const line=document.createElement('p');line.textContent=member.name+' Lv.'+member.level+' · '+(member.participated?'实际登场':'随队登记，本场未登场');section.appendChild(line);}
        const note=document.createElement('small');note.textContent='已存入伙伴资料的旅行册。';section.appendChild(note);panel.appendChild(section);
      }
      if(reward.金币){
        const money=document.createElement('p');
        money.textContent=`金币 ${reward.金币>0?'+':''}${reward.金币}`;
        panel.appendChild(money);
      }
      if(reward.聚宝功金币>0){
        const coins=document.createElement('p');
        coins.textContent=`捡起了聚宝功散落的 ${reward.聚宝功金币} 枚金币。`;
        panel.appendChild(coins);
      }
      const growth=renderGrowthRecap(snapshot,reward);
      if(growth&&nativeMode){
        const gained=(reward.经验||[]).reduce((sum,entry)=>sum+safeNum(entry.获得),0);
        const detail=appendControl(panel,'details','','battle-growth-detail');
        appendControl(detail,'summary','经验 +'+gained+' · 查看成长');detail.appendChild(growth);
      }else if(growth)panel.appendChild(growth);
      if(!growth)for(const entry of reward.经验||[]){const line=document.createElement('p');line.textContent=`${entry.昵称} · 经验 +${entry.获得}${entry.升级?` · 提升 ${entry.升级} 级`:''}`;panel.appendChild(line);}
      if(reward.联盟整备?.length)appendControl(panel,'p','联盟整备 · '+reward.联盟整备.join('、'));
      const items=(reward.物品||[]).map(item=>`${rewardItemLabel(item)} ×${item.数量}`),badges=reward.徽章||[];
      const cosmetics=(Array.isArray(reward.外观)?reward.外观:[]).map(item=>item?.名称||item?.name||item?.id).filter(Boolean);
      if(items.length||badges.length||cosmetics.length){
        const awards=appendControl(panel,'ul','','battle-awards');
        awards.setAttribute('aria-label','对战奖励');
        for(const badge of badges){
          const entry=appendControl(awards,'li',badge+' · 已收入徽章盒','battle-badge');
          const index=window.KantoJourneyFx?.badgeNames?.indexOf(badge) ?? -1;
          if(index>=0)entry.prepend(window.KantoJourneyFx.emblem(document,'badge',index));
        }
        for(const item of items)appendControl(awards,'li',item);
        for(const cosmetic of cosmetics)appendControl(awards,'li','已获得外观：'+cosmetic);
      }
    }
    const newcomer=[...getParty(),...(state.world?.电脑||[])].find(mon=>mon.待命名&&mon.捕获战斗ID===(snapshot?.id||state.world?.战斗?.最近战斗ID));
    if(result==='caught'&&newcomer)panel.appendChild(renderPokemonNaming(newcomer));
    const learner=getParty().find(mon=>mon.待学招式?.length);
    if(learner && canLearnMove()) panel.appendChild(renderLearningChoice(learner, learner.待学招式[0]));
    if(nativeMode){const back=document.createElement('button');back.type='button';back.className='return-story-result';back.dataset.kantoSound='close';back.textContent='返回冒险';back.addEventListener('click',returnToStage);panel.appendChild(back);}
  }
  const boostNames = { atk: '攻', def: '防', spa: '特攻', spd: '特防', spe: '速', accuracy: '命中', evasion: '闪避' };
  function renderBoosts(side, boosts = {}) {
    const label = side === 'player' ? els.playerBoosts : els.foeBoosts;
    const rows = Object.entries(boosts || {}).filter(([, value]) => safeNum(value) !== 0).map(([key, value]) => `${boostNames[key] || key}${safeNum(value) > 0 ? '↑' : '↓'}${Math.abs(safeNum(value))}`);
    const states = [...(tacticalStates[side] || [])];
    const tacticalLabels = { charged: '蓄力中', recharge:'需要休息', encore:'再来一次', taunt:'挑衅', perishsong:'灭亡之歌', substitute: '替身', protect: '保护中', leechseed: '寄生种子', confusion: '混乱' };
    const tacticalText = states.map(key => tacticalLabels[key] || key);
    const parts = [];
    if (rows.length) parts.push(`能力阶数 ${rows.join(' ')}`);
    if (tacticalText.length) parts.push(`战术状态 ${tacticalText.join(' · ')}`);
    label.textContent = parts.join('　');
    label.classList.toggle('has-boosts', rows.length > 0 || tacticalText.length > 0);
  }
  function setWeather(weather) {
    const key = String(weather || 'none').toLowerCase();
    const classes = ['weather-rain', 'weather-sun', 'weather-sand', 'weather-hail'];
    els.stage.classList.remove(...classes);
    if (key === 'raindance' || key === 'rain') els.stage.classList.add('weather-rain');
    else if (key === 'sunnyday' || key === 'sun') els.stage.classList.add('weather-sun');
    else if (key === 'sandstorm' || key === 'sand') els.stage.classList.add('weather-sand');
    else if (key === 'hail' || key === 'snow') els.stage.classList.add('weather-hail');
    els.weather.textContent = `天气 ${weatherNames[key] || weather || '无'}`;
    const changed = currentWeatherKey !== null && currentWeatherKey !== key;
    currentWeatherKey = key;
    if (changed && !state.reducedEffects) {
      els.stage.classList.remove('weather-change'); void els.stage.offsetWidth;
      els.stage.classList.add('weather-change');
      setTimeout(() => els.stage.classList.remove('weather-change'), 620 / state.animationSpeed);
    }
  }
  function renderActions(snapshot) {
    const opponentTalk=$('battleOpponentTalk'),opponentText=$('battleOpponentText');
    const canTalk=(state.battleSettings.battleText!==false||state.battleSettings.battleVoice===true)&&(snapshot?.aiDialogueEnabled??snapshot?.difficulty==='ai')&&!snapshot.ended;
    if(opponentTalk)opponentTalk.hidden=!canTalk;
    if(opponentText){
      if(opponentText.dataset.battleId!==(snapshot?.id||'')){
        opponentText.value='';
        opponentText.dataset.battleId=snapshot?.id||'';
        if(opponentTalk)opponentTalk.open=canTalk;
      }
      opponentText.disabled=!canTalk||state.busy||snapshot?.request?.wait===true;
    }
    const request = snapshot?.request || {}, moves = Array.isArray(request.moves) ? request.moves : [];
    els.moves.replaceChildren();
    if (snapshot?.ended) {
      const empty = document.createElement('div'); empty.className = 'empty-actions'; empty.textContent = '本轮战斗已结束，结果已写回人物卡。'; els.moves.appendChild(empty);
    } else if (snapshot.doubleBattle && window.KantoDoubles?.render) {
      if(!nativeMode||needsReplacement(snapshot))state.battleActionTab='moves';
      els.switchTray.hidden=true;
      window.KantoDoubles.render(els.moves,{snapshot,busy:state.busy,onSubmit:takeAction,typeName,moveEffectiveness,spriteUrl:mon=>assetUrl(mon.id,isShiny(mon)),itemArt:id=>inventoryArt(id,itemDefinition(id),'doubles-choice-art')});
    } else if (request.forceSwitch===true) {
      const empty = document.createElement('div'); empty.className = 'empty-actions'; empty.textContent = '当前宝可梦无法继续战斗，请选择同行替补。'; els.moves.appendChild(empty);
    } else if (moves.length) {
      moves.slice(0, 4).forEach((move, i) => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'move-button'; button.dataset.type=String(move.type||moveById(move.id)?.type||'normal').toLowerCase(); button.disabled = Boolean(move.disabled) || state.busy || request.wait;
        const top = document.createElement('span'); top.className = 'move-top'; const name = document.createElement('span'); name.className = 'move-name'; name.textContent = move.name || moveById(move.id)?.name || move.id || '招式';
        const type = document.createElement('span'); type.className = 'type-pill'; type.title = typeName(move.type || moveById(move.id)?.type); type.setAttribute('role','img'); type.setAttribute('aria-label',type.title); top.append(name);
        const bottom = document.createElement('span'); bottom.className = 'move-bottom';
        const info = document.createElement('span'); info.textContent = moveEffectiveness(move,activeMon(snapshot.sides?.[1]));
        const pp = document.createElement('span'); pp.className='move-pp'; pp.textContent = `${move.pp ?? '—'} / ${move.maxpp ?? '—'}`;
        bottom.append(info);
        const hintText = [moveBattleHint(move, activeMon(snapshot.sides?.[0]), activeMon(snapshot.sides?.[1]), snapshot.weather), window.KantoDoubles?.tacticalHint(move,snapshot)].filter(Boolean).join(' · ');
        const hint = document.createElement('span'); hint.className = 'move-hint'; hint.textContent = hintText;
        button.title = [moveById(move.id)?.description,hintText].filter(Boolean).join('\n'); button.setAttribute('aria-keyshortcuts',String(i+1)); button.append(type,top,bottom,pp); if (!nativeMode&&hintText) button.appendChild(hint); button.addEventListener('click', () => takeAction(`move ${i + 1}`)); els.moves.appendChild(button);
      });
    } else { const empty = document.createElement('div'); empty.className = 'empty-actions'; empty.textContent = request.wait ? '等待对手行动…' : '当前没有可用招式。'; els.moves.appendChild(empty); }
    const switches = Array.isArray(request.switches) ? request.switches : [];
    els.switch.disabled = state.busy || Boolean(snapshot.ended) || request.trapped&&request.forceSwitch!==true || !switches.some(mon => !mon.active && !mon.fainted);
    els.switchTray.replaceChildren();
    switches.forEach(mon => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'switch-option';
      const image = document.createElement('img'); image.src = assetUrl(mon.id,isShiny(mon)); image.alt = ''; image.width = 48; image.height = 48;
      const info = document.createElement('span');
      const name = document.createElement('strong'); name.textContent = `${mon.name}${mon.active ? ' · 出战中' : mon.fainted ? ' · 已倒下' : ''}`;
      const hp = document.createElement('small'); hp.textContent = `Lv. ${mon.level} · ${mon.types.map(typeName).join("/")} · ${mon.hp} / ${mon.maxhp}${mon.status ? ' · '+(statusNames[mon.status]||mon.status) : ''}`;
      button.dataset.fainted=String(Boolean(mon.fainted)); button.dataset.active=String(Boolean(mon.active));
      const bar = document.createElement('i'); bar.className = 'switch-hp'; bar.style.setProperty('--hp', Math.max(0, Math.min(100, mon.hp / Math.max(1, mon.maxhp) * 100))+'%');
      info.append(name, hp, bar); button.append(image, info);
      button.disabled = state.busy || mon.active || mon.fainted || request.trapped&&request.forceSwitch!==true; button.title=request.trapped&&request.forceSwitch!==true?'当前受到束缚，无法换下场。':''; button.addEventListener('click', () => takeAction(`switch ${mon.slot}`)); els.switchTray.appendChild(button);
    });
    const itemsAvailable = !snapshot.ended && !request.wait && request.forceSwitch!==true && !(Array.isArray(request.forceSwitch)&&request.forceSwitch.some(Boolean));
    els.potion.disabled = state.busy || !itemsAvailable || snapshot.rules?.remainingItems === 0 || itemCount(['potion', '伤药']) <= 0;
    els.capture.disabled = state.busy || !itemsAvailable || snapshot.mode !== 'wild' || itemCount(['pokeball', 'ball', '精灵球']) <= 0;
    const runner=switches.find(mon=>mon.active)||activeMon(snapshot.sides?.[0]);
    const escapeBypass=runner?.heldItem==='smokeball'||['runaway','Run Away','逃跑','逃足'].includes(runner?.abilityId||runner?.ability);
    els.run.disabled = state.busy || !itemsAvailable || snapshot.mode !== 'wild' || request.trapped&&!escapeBypass;
    els.run.title=snapshot.mode!=='wild'?'训练家对战不能逃跑。':request.trapped&&!escapeBypass?'当前受到束缚，无法逃跑。':escapeBypass?'携带烟雾球或具有逃跑特性，可以脱离野生对战。':'逃跑失败会消耗一次行动。';
    if (request.forceSwitch===true) { state.battleActionTab = 'pokemon'; els.switchTray.hidden = false; }
    renderBattleCommandTabs(snapshot);
    if(!nativeMode||state.battleActionTab==='bag')renderBattleBag(snapshot);
  }
  function ensureNativeBattleMenu() {
    if(!nativeMode||$('battleToolsDrawer'))return;
    const card=els.battleCommandBar.closest('.action-card'),main=card.parentElement;
    const back=appendControl($('battleActionBody'),'button','‹ 返回指令','battle-command-back');
    back.type='button';back.id='battleCommandBack';back.dataset.kantoSound='cancel';
    back.addEventListener('click',()=>{
      if(state.battleActionTab==='guide'){setBattleActionTab('moves');els.moves.querySelector('button:not(:disabled)')?.focus();return;}
      const previous=els.moves.querySelector('.doubles-game-controls [data-back]:not(:disabled)');
      if(state.battle?.doubleBattle&&previous){previous.click();return;}
      const tab=state.battleActionTab;
      setBattleActionTab('main');els.battleCommandBar.querySelector('[data-battle-tab="'+tab+'"]')?.focus({preventScroll:true});
    });
    const notes=appendControl($('battleActionBody'),'section','','battle-move-guide');
    notes.id='battleMoveGuide';notes.setAttribute('aria-label','本回合招式说明');notes.tabIndex=0;notes.hidden=true;
    card.addEventListener('keydown',event=>{
      const control=event.target.closest?.('button');
      if(!control||event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
      const group=control.closest('.battle-command-bar,#moveGrid');
      if(!group||group.querySelector('.doubles-game-controls'))return;
      const choices=[...group.querySelectorAll('button:not(:disabled)')].filter(item=>item.getClientRects().length);
      if(choices.length<2||!choices.includes(control))return;
      const columns=getComputedStyle(group).display==='grid'?getComputedStyle(group).gridTemplateColumns.split(' ').length:1;
      const direction={ArrowDown:columns,ArrowUp:-columns,ArrowRight:1,ArrowLeft:-1}[event.key];
      if(!direction)return;
      event.preventDefault();event.stopPropagation();
      const next=(choices.indexOf(control)+direction+choices.length)%choices.length;
      if(choices[next]!==control){choices[next].focus({preventScroll:true});if(!state.muted)sendBridgeMessage({type:'ui-cue',cue:'move'});}
    });
    const prompt=appendControl(card,'p','','kanto-command-prompt');
    prompt.id='commandActor';card.insertBefore(prompt,els.battleCommandBar);
    for(const [panel,tab,label] of [[els.battleBagPanel,'bag','战斗道具'],[els.battlePokemonPanel,'pokemon','选择上场伙伴'],[els.battleRunPanel,'run','离开战斗']]){
      const header=document.createElement('div');header.className='battle-pocket-header';
      const icon=els.battleCommandBar.querySelector(`[data-battle-tab=${tab}] .battle-action-icon`).cloneNode(true);header.append(icon);appendControl(header,'strong',label);panel.prepend(header);
    }
    const tools=appendControl(main,'details','','battle-tools-drawer');tools.id='battleToolsDrawer';
    appendControl(tools,'summary','战斗信息');
    const panel=appendControl(tools,'div','','battle-tools-panel');
    const guide=appendControl(panel,'button','?','battle-guide-toggle');
    guide.id='battleGuideButton';guide.type='button';guide.setAttribute('aria-controls','battleMoveGuide');
    guide.addEventListener('click',()=>{
      tools.open=false;
      setBattleActionTab(state.battleActionTab==='guide'?'moves':'guide');
      if(state.battleActionTab==='guide')notes.focus();else els.battleCommandBar.querySelector('[data-battle-tab=moves]').focus();
    });
    for(const node of [els.weather,els.sceneryStyle,els.speedAction?.closest('label'),document.querySelector('.battle-log-card')])if(node)panel.appendChild(node);
    const commentary=appendControl(card,'p','','league-turn-line');commentary.id='turnCommentary';commentary.setAttribute('aria-hidden','true');
    if(window.ResizeObserver){
      const observer=new window.ResizeObserver(()=>{
        document.body.style.setProperty('--battle-menu-height',Math.ceil(card.getBoundingClientRect().height)+'px');
        if (els.stage.classList.contains('field-narrow')) layoutBattleField();
      });
      observer.observe(card);window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
    }
  }
  function setBattleActionTab(tab) {
    if (!['moves', 'bag', 'pokemon', 'run', ...(nativeMode?['main','guide']:[])].includes(tab)) return;
    if(state.battle?.doubleBattle&&['pokemon','bag','moves'].includes(tab)&&!(state.battleActionTab==='guide'&&tab==='moves')){
      state.battleActionTab='moves';
      if(tab==='bag')void loadInventoryArt();
      els.moves.chooseAction?.(tab==='bag'?'item':tab==='pokemon'?'switch':'move');
      renderBattleCommandTabs(state.battle);
      return;
    }
    state.battleActionTab = tab;
    if(tab==='main')state.selectedBattleItem=null;
    if(nativeMode&&tab==='bag')renderBattleBag(state.battle);
    if (tab === 'pokemon') els.switchTray.hidden = false;
    renderBattleCommandTabs(state.battle);
  }
  function renderBattleCommandTabs(snapshot,settled=snapshot?.ended) {
    const request = snapshot?.request || {};
    ensureNativeBattleMenu();
    syncNativeBattleMessage(snapshot);
    els.battleCommandBar.querySelectorAll('[data-battle-tab]').forEach(button => {
      button.setAttribute('aria-selected', String(button.dataset.battleTab === state.battleActionTab));
      button.hidden=Boolean(snapshot&&button.dataset.battleTab==='run'&&snapshot.mode!=='wild');
      const nativeForce=request.forceSwitch===true;
      const doubleForce=Boolean(snapshot?.doubleBattle&&Array.isArray(request.forceSwitch)&&request.forceSwitch.some(Boolean));
      button.disabled = !snapshot || Boolean(snapshot.ended) || Boolean(request.wait) || state.busy || snapshot.doubleBattle&&button.dataset.battleTab==='run' || (nativeForce && button.dataset.battleTab !== 'pokemon') || (doubleForce&&button.dataset.battleTab!=='moves');
    });
    const card=els.battleCommandBar.closest('.action-card');card.dataset.tab=state.battleActionTab;card.dataset.double=String(Boolean(snapshot?.doubleBattle));card.dataset.wild=String(snapshot?.mode==='wild');
    if(nativeMode){
      const result=Boolean(settled||snapshot?.pendingBattleLearning?.length),atMain=state.battleActionTab==='main';
      const reading=state.battleActionTab==='guide';
      const guide=$('battleGuideButton'),notes=$('battleMoveGuide');
      guide.hidden=result||!(reading||state.battleActionTab==='moves')||!snapshot||needsReplacement(snapshot);
      guide.title=reading?'返回招式':'招式说明';guide.setAttribute('aria-label',guide.title);guide.setAttribute('aria-expanded',String(reading));
      const back=$('battleCommandBack');
      back.hidden=result||atMain||needsReplacement(snapshot);back.disabled=state.busy;
      back.textContent=reading?'‹ 返回招式':'‹ 返回指令';
      notes.hidden=!reading||result;
      if(reading&&!result){
        notes.replaceChildren();
        for(const actor of request.activeCommands||[]){
          if(actor.fainted||!actor.moves.length)continue;
          if(snapshot.doubleBattle)appendControl(notes,'h3',actor.name);
          const owner=snapshot.sides[0].team.find(mon=>mon.uid===actor.uid);
          for(const move of actor.moves){
            const row=appendControl(notes,'article');
            appendControl(row,'strong',move.name||moveById(move.id)?.name||move.move);
            appendControl(row,'small',[typeName(move.type),moveBattleHint(move,owner,snapshot.doubleBattle?null:activeMon(snapshot.sides[1]),snapshot.weather)].join(' · '));
            appendControl(row,'p',move.description||moveById(move.id)?.description||'');
          }
        }
      }
      const lead=activeMon(snapshot?.sides?.[0]);
      $('commandActor').textContent=snapshot?.doubleBattle?'本回合的配合':lead?.name?lead.name+'，怎么行动？':'选择行动';
      els.battleCommandBar.hidden=result;
      $('battleActionBody').hidden=result||atMain;
    }
    els.moves.hidden = state.battleActionTab !== 'moves';
    els.battleBagPanel.hidden = state.battleActionTab !== 'bag';
    els.battlePokemonPanel.hidden = state.battleActionTab !== 'pokemon';
    els.battleRunPanel.hidden = state.battleActionTab !== 'run';
  }
  function battleItemActionKey(id, definition = itemDefinition(id)) {
    if(Object.hasOwn(definition,'battle')&&!definition.battle)return '';
    const raw = String(first(definition, ['actionKey', 'action', '战斗行动'], '') || '').trim();
    const key = String(id).toLowerCase();
    if (raw) return raw;
    if (String(definition.category || '').toLowerCase() === 'ball') return `capture ${key === 'ball' || key === '精灵球' ? 'pokeball' : key}`;
    if (key === 'potion' || key === '伤药') return 'item potion';
    if (['pokeball', 'ball', '精灵球'].includes(key)) return 'capture pokeball';
    return '';
  }
  function battleItemEffect(definition) {
    const effect = first(definition, ['battle', 'effect'], {});
    return effect && typeof effect === 'object' ? effect : {};
  }
  function isBattleBall(id, definition, actionKey) {
    return String(definition.category || '').toLowerCase() === 'ball' || actionKey.startsWith('capture') || /(?:pok[eé]?ball|精灵球|^ball$)/i.test(String(id));
  }
  function eligibleBattleItemTargets(definition, switches) {
    const effect = battleItemEffect(definition), statuses = Array.isArray(effect.status) ? effect.status.map(String) : null;
    return switches.filter(mon => {
      const hp = safeNum(mon.hp), maxhp = safeNum(mon.maxhp), fainted = Boolean(mon.fainted) || hp <= 0;
      if(effect.pp!==undefined){const moves=mon.moves||[];return moves.some(move=>Number(move.pp??move.PP)<Number(move.maxpp??move.PP上限));}
      if (effect.revive !== undefined && effect.revive !== null) return fainted;
      if (fainted) return false;
      if(effect.heal!==undefined||statuses)return(effect.heal!==undefined&&maxhp>0&&hp<maxhp)||(statuses&&statuses.includes(String(mon.status||'')));
      return true;
    });
  }
  function renderBattleBag(snapshot) {
    if(nativeMode)void loadInventoryArt();
    const request = snapshot?.request || {}, rules = snapshot?.rules;
    const bagDisabled = rules?.itemLimit === 0 || rules?.remainingItems === 0;
    const usable = snapshot && !snapshot.ended && !request.wait && !request.forceSwitch && !state.busy && !bagDisabled;
    if(els.battleBagRules){
      els.battleBagRules.textContent=rules?.itemLimit===0?'本场禁止使用背包道具。':Number.isInteger(rules?.remainingItems)?'本场剩余道具次数：'+rules.remainingItems:rules?.id!=='standard'&&rules?.label?'赛制：'+rules.label:'';
      els.battleBagRules.hidden=!els.battleBagRules.textContent;
    }
    els.battleBagItems.replaceChildren();
    const bag = normalizeItemList(getBagItems()).filter(([id,count]) => count>0&&battleItemActionKey(id));
    els.battleBagNote.textContent='';
    if (!bag.length) {
      appendControl(els.battleBagItems,'p','背包里没有可用道具。','team-empty');
      els.battleItemConfirm.hidden=true;
      return;
    }
    const pageSize=4,totalPages=Math.ceil(bag.length/pageSize);
    state.battleBagPage=Math.min(state.battleBagPage||0,totalPages-1);
    const visible=bag.slice(state.battleBagPage*pageSize,(state.battleBagPage+1)*pageSize);
    for(const [id,count] of visible){
      const def=itemDefinition(id),actionKey=battleItemActionKey(id,def);
      const choose=appendControl(els.battleBagItems,'button','','battle-item-choice');
      choose.type='button';choose.title=itemDescription(id,def);
      choose.appendChild(inventoryArt(id,def,'bag-item-thumb'));
      appendControl(choose,'strong',itemName(id));appendControl(choose,'span','× '+count);
      choose.disabled=!usable||isBattleBall(id,def,actionKey)&&snapshot.mode!=='wild';
      choose.setAttribute('aria-pressed',String(state.selectedBattleItem===id));
      choose.addEventListener('click',()=>{state.selectedBattleItem=id;renderBattleBag(snapshot);});
    }
    if(totalPages>1){
      const pages=appendControl(els.battleBagItems,'nav','','bag-pages');pages.setAttribute('aria-label','战斗背包翻页');
      for(const [step,label] of [[-1,'上一页'],[1,'下一页']]){
        const page=appendControl(pages,'button',label);page.type='button';
        page.disabled=state.battleBagPage+step<0||state.battleBagPage+step>=totalPages;
        page.addEventListener('click',()=>{state.battleBagPage+=step;state.selectedBattleItem=null;renderBattleBag(snapshot);});
      }
    }
    if (!state.selectedBattleItem) { els.battleItemConfirm.hidden = true; return; }
    const selected = bag.find(([id]) => id === state.selectedBattleItem);
    if (!selected) { state.selectedBattleItem = null; els.battleItemConfirm.hidden = true; return; }
    const [id] = selected, def = itemDefinition(id), actionKey = battleItemActionKey(id, def);
    const detail=$('battleItemDetail');
    if(detail){detail.replaceChildren(inventoryArt(id,def,'battle-item-detail-art'));const text=appendControl(detail,'div','');appendControl(text,'strong',itemName(id));appendControl(text,'p',itemDescription(id,def));}
    const isBall = isBattleBall(id, def, actionKey);
    const needsTarget = !isBall && Boolean(first(def, ['target', 'requiresTarget', '需要目标'], /potion|heal|revive|antidote|item/i.test(actionKey)));
    const party = eligibleBattleItemTargets(def, request.switches || []);
    els.battleItemTarget.replaceChildren();
    party.forEach((mon, index) => {
      const option = document.createElement('option');
      const slot = Number(mon.slot);
      option.value = String(Number.isInteger(slot) && slot > 0 ? slot : index + 1);
      option.textContent = mon.name + ' · ' + mon.hp + '/' + mon.maxhp + ' HP';
      els.battleItemTarget.appendChild(option);
    });
    els.battleItemTarget.hidden = !needsTarget||!party.length; els.battleItemTargetLabel.hidden = els.battleItemTarget.hidden;
    if(els.battleItemMove){
      const singlePP=def.battle?.pp!==undefined&&!def.battle.allMoves;
      els.battleItemMove.hidden=!singlePP;els.battleItemMoveLabel.hidden=!singlePP;
      const update=()=>{els.battleItemMove.replaceChildren();const mon=party.find(entry=>Number(entry.slot)===Number(els.battleItemTarget.value));for(const[i,move]of(mon?.moves||[]).entries()){const option=document.createElement('option');option.value=String(i+1);option.textContent=`${moveById(move.id)?.name||move.name||move.id} · PP ${move.pp}/${move.maxpp}`;option.disabled=move.pp>=move.maxpp;els.battleItemMove.appendChild(option);}};
      els.battleItemTarget.onchange=update;update();
    }
    els.battleItemConfirm.hidden = false;
    els.battleBagNote.textContent = isBall && snapshot.mode !== 'wild' ? '训练家对战中不能使用精灵球。' : needsTarget && !party.length ? '没有适合使用此道具的伙伴。' : '使用道具会消耗本回合。';
    els.battleItemUse.textContent = isBall ? '投出精灵球' : '使用' + itemName(id);
    els.battleItemUse.disabled = !usable || !actionKey || (needsTarget && !party.length) || (isBall && snapshot.mode !== 'wild');
    els.battleItemCancel.disabled = state.busy;
  }
  function confirmBattleItem() {
    const id = state.selectedBattleItem, rules = state.battle?.rules;
    if (!id || !state.battle || state.busy || rules?.itemLimit === 0 || rules?.remainingItems === 0) return;
    const def = itemDefinition(id), actionKey = battleItemActionKey(id, def);
    if (!actionKey) return toast('这个道具不能在战斗中使用。');
    if (isBattleBall(id, def, actionKey)) {
      if (state.battle.mode !== 'wild') return toast('训练家对战中不能使用精灵球。');
      takeAction(actionKey); return;
    }
    const needsTarget = Boolean(first(def, ['target', 'requiresTarget', '需要目标'], /potion|heal|revive|antidote|item/i.test(actionKey)));
    const target = safeNum(els.battleItemTarget.value, 0);
    if (needsTarget && !target) return toast('请选择使用对象。');
    const singlePP=def.battle?.pp!==undefined&&!def.battle.allMoves;
    const slot=singlePP?Number(els.battleItemMove?.value):0;
    if(singlePP&&!slot)return toast('请选择需要恢复PP的招式。');
    const choice = actionKey + (needsTarget ? ' ' + target : '')+(singlePP?' '+slot:'');
    takeAction(choice);
  }
  function describeBattleChoice(choice) {
    const parts = String(choice || '').trim().split(/\s+/), verb = (parts.shift() || '').toLowerCase();
    if (verb === 'move') { const index = Math.max(0, Number(parts[0]) - 1), move = state.battle?.request?.moves?.[index]; return move ? `使用「${move.name || moveById(move.id)?.name || '招式'}」` : '使用招式'; }
    if (verb === 'switch') { const slot = Number(parts[0]), mon = state.battle?.request?.switches?.find(entry => Number(entry.slot) === slot); return `换上${mon?.name || '替补宝可梦'}`; }
    if (verb === 'run') return '尝试逃跑';
    if (verb.startsWith('capture')) return '投出精灵球';
    if (verb === 'potion') return '使用伤药';
    const item = verb === 'use' ? parts[0] : verb;
    return item && item !== 'pass' ? `使用${itemName(item)}` : '继续本回合';
  }
  function canonicalMove(raw) {
    const text = String(raw || '').trim();
    return moveById(text)||null;
  }
  function actorSide(token) { return /^p1/i.test(token || '') ? 'player' : /^p2/i.test(token || '') ? 'foe' : null; }
  function protocol(line) { return String(line).split('|'); }
  function speciesByEnglish(name) {
    const clean = String(name || '').split(',')[0].trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if(!clean)return null;
    return state.species.find(p => [p.english, p.key].some(value => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '') === clean));
  }
  function arenaPoint(element, fx = .5, fy = .5) {
    const arena = (state.camera?.world||els.stage).getBoundingClientRect(), rect = element?.getBoundingClientRect?.();
    if (arena.width > 0 && arena.height > 0 && rect?.width > 0 && rect?.height > 0) {
      const bounds = spriteFootings.get(element.currentSrc || element.src)?.[4];
      if (bounds) {
        const [left, top, right, bottom] = bounds;
        const point = left + (right - left) * fx;
        fx = element.classList.contains('faces-right') ? 1 - point : point;
        fy = top + (bottom - top) * fy;
      }
      return { x: Math.max(0, Math.min(1, (rect.left - arena.left + rect.width * fx) / arena.width)), y: Math.max(0, Math.min(1, (rect.top - arena.top + rect.height * fy) / arena.height)) };
    }
    const player = element === els.playerSprite;
    return { x: player ? .28 : .72, y: player ? .68 : .37 };
  }
  function spritePoint(side, fx = .5, fy = .5) { return arenaPoint(spriteFor(side), fx, fy); }
  function actorSprite(token, fallbackSide) {
    const side=actorSide(token)||fallbackSide,slot=actorSlot(token);
    if(state.battle?.doubleBattle){
      const card=[...(els.doubleActives?.querySelectorAll('.double-active-card')||[])].find(node=>node.dataset.side===side&&Number(node.dataset.slot)===slot);
      if(card)return card.querySelector('.double-active-sprite');
    }
    return spriteFor(side);
  }
  function sourcePartnerAnchor(side, slot){
    if(!state.battle?.doubleBattle)return undefined;
    const card=[...(els.doubleActives?.querySelectorAll('.double-active-card')||[])].find(node=>node.dataset.side===side&&Number(node.dataset.slot)!==slot);
    const element=card?.querySelector('.double-active-sprite');
    if(!element)return undefined;
    const point=arenaPoint(element,.5,.5);
    return {element,side,right:Number(card.dataset.slot)===1,x:point.x*els.stage.clientWidth,y:point.y*els.stage.clientHeight};
  }

  function arenaVector(from, to, fraction = 1) {
    return { dx: (to.x - from.x) * els.stage.clientWidth * fraction, dy: (to.y - from.y) * els.stage.clientHeight * fraction };
  }
  function pointAlong(from, to, t, offset = 0) {
    return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t + offset };
  }
  const originalEffectSprites = {
    'fire-stream': { file: 'fire_plume.png', frames: 5, width: 32, height: 32, rotate: 90 },
    'lightning-bolt': { file: 'electricity.png', frames: 4, width: 32, height: 32 },
    'claw-mark': { file: 'claw_slash.png', frames: 5, width: 32, height: 32 },
    'impact-ring': { file: 'impact.png', frames: 1, width: 32, height: 32 },
    'switch-capsule': { file: 'pokeball.png', frames: 1, width: 16, height: 16 },
    'water-impact': { file: 'water_impact.png', frames: 1, width: 32, height: 32 }
  };
  function attachOriginalSprite(node, name) {
    const spec = originalEffectSprites[name]; if (!spec) return;
    const url = assetHref(`assets/effects/${spec.file}`);
    const image = new Image();
    image.onload = () => {
      if (!node.isConnected) return;
      node.classList.add('fx-original', `fx-original-${name}`);
      node.style.width = `${spec.width}px`; node.style.height = `${spec.height}px`;
      const sheet = document.createElement('span'); sheet.className = 'original-effect-sheet';
      sheet.style.backgroundImage = `url("${url}")`;
      sheet.style.setProperty('--frame-height', `${spec.height}px`);
      sheet.style.setProperty('--sheet-frames', spec.frames);
      sheet.style.animationDuration='inherit';sheet.style.animationDelay='inherit';
      if (spec.rotate) sheet.style.setProperty('--sheet-rotation', `rotate(${spec.rotate}deg)`);
      node.appendChild(sheet);
    };
    image.src = url;
  }
  function scheduleFxCleanup(callback, delay) {
    let timer = 0;
    timer = setTimeout(() => { if (timer) fxCleanupTimers.delete(timer); callback(); }, Math.max(0, delay));
    fxCleanupTimers.add(timer); return timer;
  }
  function clearFxEffects() {
    state.sourceAnimationController?.abort();state.sourceAnimationController=null;
    for (const timer of fxCleanupTimers) clearTimeout(timer);
    fxCleanupTimers.clear();
    for (const node of fxLiveNodes) node.remove();
    fxLiveNodes.clear(); fxSpawnTimes.length = 0;
    els.stage?.classList?.remove('damage-impact','quake-stage','shake-stage','impact-super','impact-critical');
    els.stage?.style?.removeProperty?.('--impact-origin');
    els.effectLayer?.replaceChildren();
  }
  window.addEventListener('pagehide',clearFxEffects,{once:true});
  function emitFx(name, x, y, dx = 0, dy = 0, duration = 560, delay = 0, options = null) {
    if (!els.effectLayer || state.fastForward) return null;
    options ||= {};
    duration = Math.max(60, Math.min(1200, safeNum(duration, 560)));
    delay = Math.max(0, Math.min(1200, safeNum(delay)));
    const now = Date.now();
    while (fxSpawnTimes.length && now - fxSpawnTimes[0] > 1000) fxSpawnTimes.shift();
    if (fxSpawnTimes.length >= FX_RATE_LIMIT) return null;
    while (fxLiveNodes.size >= FX_NODE_LIMIT) {
      const oldest = fxLiveNodes.values().next().value;
      if (!oldest) break;
      oldest.remove(); fxLiveNodes.delete(oldest);
    }
    fxSpawnTimes.push(now);
    const node = document.createElement('i'); node.className = `fx fx-${name}`;
    const speed = Math.max(.25, safeNum(state.animationSpeed, 1));
    attachOriginalSprite(node, name);
    node.style.left = `${x * 100}%`; node.style.top = `${y * 100}%`;
    node.style.setProperty('--dx', `${dx}px`); node.style.setProperty('--dy', `${dy}px`);
    node.style.setProperty('--beam-length', `${Math.hypot(dx,dy)}px`);
    node.style.setProperty('--beam-angle', `${Math.atan2(dy,dx)}rad`);
    if (options.color) node.style.setProperty('--fx-color', options.color);
    if (options.scale) node.style.setProperty('--phase-scale', String(options.scale));
    if (options.phase) node.dataset.phase = options.phase;
    if (options.trajectory) node.dataset.trajectory = String(options.trajectory).replace(/[^a-z0-9-]/gi, '');
    if (options.critical) node.classList.add('critical');
    if (options.reduced) node.classList.add('still');
    node.style.animationDelay = `${delay / speed}ms`;
    node.style.animationDuration = `${duration / speed}ms`;
    els.effectLayer.appendChild(node); fxLiveNodes.add(node);
    scheduleFxCleanup(() => { node.remove(); fxLiveNodes.delete(node); }, (duration + delay) / speed + 150);
    return node;
  }
  function emitMoveChoreography(profile, from, target, allowImpact, critical = false) {
    const phases = profile?.choreography?.phases;
    if (!Array.isArray(phases) || !from || !target) return;
    const travelPoint = pointAlong(from, target, .48);
    const vector = arenaVector(from, target, .76);
    const get = name => phases.find(phase => phase.phase === name);
    const prepare = get('prepare'), travel = get('travel'), impact = get('impact'), settle = get('settle');
    const emitPhase = (phase, point, delay, count, phaseCritical = false) => {
      if (!phase || count < 1) return;
      for (let index = 0; index < count; index++) {
        const t = count === 1 ? 0 : (index - (count - 1) / 2) * .035;
        const dx = phase.phase === 'travel' ? vector.dx * (index % 2 ? .88 : 1) : (index - (count - 1) / 2) * 6;
        const dy = phase.phase === 'travel' ? vector.dy * (index % 2 ? .88 : 1) : -Math.abs(index - (count - 1) / 2) * 4;
        const x = point.x + (phase.phase === 'travel' ? t : 0), y = point.y + (phase.phase === 'travel' ? t * .3 : 0);
        emitFx('move-phase', x, y, dx, dy, phase.duration, delay, {
          color:phase.color, phase:phase.phase, trajectory:profile.choreography.trajectory,
          critical:phaseCritical, scale:phaseCritical ? 1.35 : 1,
          reduced:state.reducedEffects
        });
      }
    };
    const prepDelay = 0, travelDelay = Math.max(65, prepare.duration * .55), impactDelay = travelDelay + Math.max(85, travel.duration * .54);
    const settleDelay = impactDelay + Math.max(75, (impact?.duration || 0) * .56);
    emitPhase(prepare, from, prepDelay, 1);
    emitPhase(travel, travelPoint, travelDelay, Math.min(3, Math.max(1, Math.ceil(travel.particles / 5))));
    if (allowImpact) emitPhase(impact, target, impactDelay, Math.min(5, Math.max(1, Math.ceil(impact.particles / 3))), critical);
    emitPhase(settle, allowImpact ? target : from, allowImpact ? settleDelay : impactDelay, 1, false);
  }
  function moveActorName(token) {
    const raw=(token||'').split(':').slice(1).join(':').trim();
    return speciesByEnglish(raw)?.name || raw;
  }
  function showMoveBanner(parts, facts) {
    const move = facts?.customMove || canonicalMove(parts?.[3]); if (!move || !els.effectLayer) return;
    const type = typeName(move.type), typeKey = String(move.type || 'normal').toLowerCase().replace(/[^a-z0-9-]/g, '');
    const duration = Math.max(1050, 1650 / state.animationSpeed);
    const banner = document.createElement('div'); banner.className = `battle-move-banner type-${typeKey}`;
    banner.dataset.type = typeKey;
    const name = document.createElement('strong'); name.textContent = move.name || parts[3];
    const typeLabel = document.createElement('small');
    typeLabel.textContent = move.id==='magnitude'&&Number.isInteger(facts?.magnitude)
      ? type+' · 震级 '+facts.magnitude : type;
    const who = document.createElement('span'); who.className='move-banner-actor';
    const names = [moveActorName(parts[2])];
    if (parts[4] && parts[4] !== parts[2]) names.push(moveActorName(parts[4]));
    who.textContent=names.filter(Boolean).join(' → ');
    const result=document.createElement('span');result.className='move-banner-result';
    banner.dataset.side=actorSide(parts[2])||'player';
    banner.append(who,name,typeLabel,result); els.effectLayer.appendChild(banner);
    return {banner,result,until:performance.now()+duration,notes:new Set()};
  }
  const moveNotes={'-crit':'击中要害','-supereffective':'效果拔群','-resisted':'效果不好','-immune':'没有效果','-miss':'未命中','-fail':'招式失败','-prepare':'蓄力中'};
  function annotateMove(card,parts) {
    const note=moveNotes[parts[1]] || (parts[1]==='-hitcount'? '命中 '+parts[3]+' 次':parts[1]==='-status'?statusNames[parts[3]]:parts[1]==='-activate'&&/protect/i.test(parts[3])?'守住了':'');
    if (!card || !note) return;
    const target=state.battle?.doubleBattle?moveActorName(parts[1]==='-miss'?parts[3]:parts[2]):'';
    const label=target?target+' · '+note:note;
    if(card.notes.has(label))return;
    card.notes.add(label);card.result.textContent=[...card.notes].join(' · ');
    card.until=Math.max(card.until,performance.now()+700);
  }
  async function finishMoveCard(card) {
    if(!card)return;
    const left=card.until-performance.now();
    if(left>0) await waitReal(left);
    card.banner.remove();
  }
  function clearBattleCinematic() {
    clearTimeout(state.cinematicTimer); state.cinematicTimer = 0;
    state.cinematicNode?.remove(); state.cinematicNode = null;
  }
  function stopImportantBattlePresentation(){
    window.KantoImportantBattle?.stopAll?.(els.stage);
    state.importantBattleController=null;state.importantBattleId='';
  }
  function updateImportantBattle(snapshot){
    const quiet=state.skipImportantBattleUpdate||(nativeMode&&snapshot?.ended===true);state.skipImportantBattleUpdate=false;
    if(!snapshot?.id||state.importantBattleId!==String(snapshot.id)||!window.KantoImportantBattle?.update)return;
    window.KantoImportantBattle.update(els.stage,snapshot,{speed:state.animationSpeed,reduced:state.reducedEffects,playerSide:'p1',quiet});
  }
  function playerTrainerPresentation(){
    const name=String(state.world?.训练家?.姓名||state.world?.训练家?.name||'').trim();
    const trainers=state.presentation?.trainers||[];
    const match=trainers.find(trainer=>[trainer?.name,trainer?.id,...(trainer?.aliases||[])].some(label=>String(label||'').trim()===name));
    return {side:'p1',...(match?.art||match?.image?{art:match.art||match.image}:{})};
  }
  function showCinematicCard({ kind = 'moment', title = '', eyebrow = '', detail = '', accent = '#638770', portrait = '', badge = '', theme = '', themeDuration = 0, duration = 820 } = {}) {
    clearBattleCinematic();
    const card = document.createElement('div'); card.className = `battle-cinematic battle-cinematic-${kind}${state.reducedEffects ? ' reduced' : ''}`;
    if (theme) card.classList.add(`theme-${String(theme).replace(/[^a-z0-9-]/gi, '')}`);
    card.style.setProperty('--cinematic-accent', accent); card.setAttribute('role', 'status');
    const rule = document.createElement('i'); rule.className = 'battle-cinematic-rule';
    if (portrait) {
      const image = document.createElement('img'); image.className = 'battle-cinematic-portrait'; image.alt = '';
      image.src = localResourceUrl(portrait); image.onerror = () => { image.hidden = true; }; card.appendChild(image);
    }
    const copy = document.createElement('div'); copy.className = 'battle-cinematic-copy';
    const eyebrowLabel = document.createElement('small'); eyebrowLabel.textContent = eyebrow || (kind === 'intro' ? '对战开幕' : '战况变化');
    const heading = document.createElement('strong'); heading.textContent = title;
    copy.append(eyebrowLabel, heading);
    if (detail) { const text = document.createElement('span'); text.textContent = detail; copy.appendChild(text); }
    if (badge) { const medal = document.createElement('b'); medal.className = 'battle-cinematic-badge'; medal.textContent = `目标 · ${badge}`; copy.appendChild(medal); }
    card.append(rule, copy);
    els.stage.appendChild(card); state.cinematicNode = card;
    const scaledDuration = Math.max(240, (themeDuration || duration) / Math.max(1, safeNum(state.animationSpeed, 1)));
    state.cinematicTimer = setTimeout(clearBattleCinematic, scaledDuration);
    return card;
  }
  let openingVoice=null;
  const presentedLines=new Set();
  let lineBattle='',lastReactionTurn=-4,voiceNoticeShown=false;
  function nativeMedia(file){
    return file?(window.__KANTO_NATIVE_ASSET_ROOT__||'/native-assets/')+file:'';
  }
  function faceMood(faces,emotion){
    const mood=({'微笑':'joy','开心':'joy','高兴':'joy','失落':'sadness','关心':'affection','温柔':'affection','担心':'nervous','紧张':'nervous','坚定':'determined','认真':'determined','严肃':'determined','惊讶':'surprise','愤怒':'anger','激动':'excitement'})[emotion]||emotion;
    const related={affection:'joy',excitement:'joy',disgust:'anger',fear:'nervous',embarrassed:'nervous'};
    return faces?.[mood]?mood:faces?.[related[mood]]?related[mood]:'neutral';
  }
  function faceUrl(faces,emotion){
    return nativeMedia(faces?.[faceMood(faces,emotion)]);
  }
  function stopLocalClip(){
    if(openingVoice){openingVoice.pause();openingVoice=null;}
  }
  function stopOpeningVoice(){
    stopLocalClip();
    els.stage?.querySelector('.cast-subtitle')?.remove();
  }
  window.addEventListener('pagehide',stopOpeningVoice,{once:true});
  function voiceUnavailable(){
    if(voiceNoticeShown)return;
    voiceNoticeShown=true;
    recordEvent('人物对白已显示为字幕。可在酒馆的舞台配音设置中连接 Fish Audio。');
  }
  function presentBattleLine(snapshot,cue,line,englishCue){
    const theme=state.presentation?.battle;
    if(!snapshot||!theme||!line?.text||!line.speaker)return;
    const showText=state.battleSettings.battleText!==false;
    const playVoice=state.battleSettings.battleVoice===true&&!state.muted;
    if(!showText&&!playVoice)return;
    if(lineBattle!==snapshot.id){presentedLines.clear();lineBattle=snapshot.id;lastReactionTurn=-4;}
    const key=JSON.stringify([snapshot.seq,cue]);
    if(presentedLines.has(key))return;
    presentedLines.add(key);
    const speaker=theme.voiceAliases?.includes(line.speaker)?theme.voiceName:line.speaker;
    const emotion=line.emotion||'neutral';
    const recording=theme.englishCues?.[speaker]?.[englishCue];
    const text=recording?.text||line.text;
    stopOpeningVoice();
    const faces=theme.portraits?.[speaker];
    const face=faceUrl(faces,emotion);
    if(face||showText){
      const card=document.createElement('div');
      card.className='cast-subtitle';card.dataset.emotion=emotion;card.dataset.speaker=speaker;
      if(face){
        const portrait=document.createElement('img');
        portrait.alt='';
        const frame=document.createElement('div');
        frame.className='cast-face';frame.hidden=true;
        frame.appendChild(portrait);card.appendChild(frame);
        if(!showText)card.hidden=true;
        const neutral=nativeMedia(faces?.neutral);
        portrait.onload=()=>{frame.hidden=false;card.hidden=false;};
        portrait.onerror=()=>{
          if(neutral&&portrait.getAttribute('src')!==neutral){portrait.src=neutral;return;}
          frame.remove();
          if(!showText)card.remove();
        };
        portrait.src=face;
      }
      if(showText){
        const copy=document.createElement('div');
        appendControl(copy,'strong',speaker);appendControl(copy,'span',text);
        card.appendChild(copy);card.setAttribute('role','status');
        battleDialogueHistory(snapshot.id,speaker+'：「'+text+'」');
      }
      els.stage.appendChild(card);
    }
    if(!playVoice)return;
    if(recording){
      sendBridgeMessage({type:'battle-voice-stop'});
      const clip=new Audio(nativeMedia(recording.file));
      openingVoice=clip;clip.volume=.84;
      clip.onended=()=>{if(openingVoice===clip)openingVoice=null;};
      clip.play().catch(()=>{if(openingVoice===clip){openingVoice=null;toast('这段英语录音未能播放。');}});
    }else if(window.__KANTO_NATIVE_TRANSPORT__||useBridge||embedded){
      sendBridgeMessage({type:'battle-voice',line:{battleId:snapshot.id,storyTurn:snapshot.storyTurn,textVersion:snapshot.textVersion,seq:snapshot.seq,cue,speaker,text,emotion}});
    }else voiceUnavailable();
  }
  function battleDialogueHistory(id,entry){
    const log=$('battleDialogueLog');
    if(!log)return;
    const storageKey='kanto-battle-reactions:'+id+':dialogue';
    if(entry){
      appendControl(log,'li',entry,'battle-dialogue-record');
      try{window.sessionStorage.setItem(storageKey,JSON.stringify([...log.children].map(row=>row.textContent)));}catch{}
    }else{
      log.replaceChildren();
      if(state.battleSettings.battleText===false)return;
      try{
        const rows=JSON.parse(window.sessionStorage.getItem(storageKey)||'[]');
        for(const row of rows)if(typeof row==='string')appendControl(log,'li',row,'battle-dialogue-record');
      }catch{}
    }
  }
  function playOpeningVoice(snapshot){
    const theme=state.presentation?.battle;
    if(!theme?.voiceName||snapshot.ended||snapshot.turn>1)return;
    const line=theme.reactions?.lines?.entrance;
    presentBattleLine(snapshot,'entrance',{speaker:line?.speaker||theme.voiceName,emotion:line?.emotion||theme.introEmotion||'determined',text:theme.rematchIntro||line?.text||theme.introCaption},'line');
  }
  function playRoundReaction(snapshot,lines){
    const theme=state.presentation?.battle;
    if(!theme?.voiceName||theme.reactions||snapshot.deferredDialogue||state.fastForward)return;
    if(!snapshot.ended&&snapshot.turn-lastReactionTurn<3)return;
    let kind;
    if(snapshot.ended)kind=winnerSideIndex(snapshot)===0?'loss':winnerSideIndex(snapshot)===1?'turnaround':null;
    else if(lines.some(line=>/^\|(?:faint|-crit)\|p2/.test(line)))kind='pressure';
    else if(lines.some(line=>/^\|faint\|p1/.test(line)))kind='turnaround';
    if(!kind)return;
    const emotion={loss:'sadness',pressure:'nervous',turnaround:'joy'}[kind];
    presentBattleLine(snapshot,kind,{speaker:theme.voiceName,emotion,text:theme.voiceCaptions[kind]},kind);
    lastReactionTurn=snapshot.turn;
  }
  function presentImportantLine(snapshot,key,event,line){
    const englishCue=({victory:'loss',defeat:'turnaround',draw:'loss',ownFaint:'pressure',ownLow:'pressure',ownSwitch:'line',playerSwitch:'pressure',playerFaint:'turnaround',playerLow:'turnaround'})[event];
    presentBattleLine(snapshot,key.startsWith('ai:')?'ai':key,line,englishCue);
  }
  function showBattleEntrance(snapshot = state.battle) {
    const battleId = String(snapshot?.id || ''); if (!battleId) return;
    const isNewBattle=state.cinematicBattleId!==battleId;
    const theme = state.presentation?.battle;
    if(!isNewBattle&&state.importantBattleId===battleId)return;
    if(isNewBattle){state.cinematicBattleId=battleId;stopImportantBattlePresentation();battleDialogueHistory(battleId);}
    let seen = false;
    try { seen = window.sessionStorage?.getItem(`kanto-battle-intro:${battleId}`) === 'shown'; } catch { /* Storage may be disabled in embedded views. */ }
    if(isNewBattle&&!seen){state.camera?.entry();playOpeningVoice(snapshot);}
    if((theme?.important||snapshot.aiDialogueEnabled||snapshot.difficulty==='ai')&&window.KantoImportantBattle?.enter){
      try{
        const controller=window.KantoImportantBattle.enter(els.stage,state.presentation,{onLine:presentImportantLine,opponentFace:faceUrl(theme?.faces?.[theme.voiceName],'determined'),assetHref:localResourceUrl,speed:state.animationSpeed,reduced:state.reducedEffects,playerSide:playerTrainerPresentation(),opponentUid:state.presentation?.scene?.npcId,snapshot,replay:!seen});
        if(controller){state.importantBattleController=controller;state.importantBattleId=battleId;if(!seen)try{window.sessionStorage?.setItem(`kanto-battle-intro:${battleId}`,'shown');}catch{/* Storage may be unavailable in the embedded view. */}return;}
      }catch{/* Keep the existing intro card as a fallback if the standalone layer cannot mount. */}
    }
    if (!isNewBattle || seen) return;
    try { window.sessionStorage?.setItem(`kanto-battle-intro:${battleId}`, 'shown'); } catch { /* In-memory guard prevents repeats during this view. */ }
    if (theme?.important) {
      showCinematicCard({ kind:'intro', title:theme.opponent || theme.title, eyebrow:theme.title || '对战开幕', detail:theme.voiceName?'':theme.line, accent:theme.accent, portrait:theme.portrait, badge:theme.badge, theme:theme.key, themeDuration:state.reducedEffects ? 420 : Math.min(1000,theme.duration), duration:1000 });
      return;
    }
    if (!state.reducedEffects && els.effectLayer) {
      const curtain = document.createElement('div'); curtain.className = 'fx-battle-intro'; curtain.setAttribute('aria-hidden', 'true');
      const duration=740/Math.max(1,safeNum(state.animationSpeed,1));
      curtain.style.setProperty('--cut-time',duration+'ms');
      const foe=activeMon(snapshot.sides?.[1]);
      if(foe?.name){
        const print=appendControl(curtain,'strong',snapshot.mode==='wild'?foe.name:(theme?.opponent||foe.name),'kanto-wild-print');
        const label=document.createElement('small');label.textContent=snapshot.mode==='wild'?'野生遭遇':'训练家对战';print.prepend(label);
      }
      els.effectLayer.appendChild(curtain);scheduleFxCleanup(()=>curtain.remove(),duration+80);
    }
  }
  function showBattleMoment(key, title, detail, accent = '#e4ad4d') {
    if (!key || state.cinematicMoments.has(key)) return;
    if (state.presentation?.battle?.reactions && state.importantBattleController && /^(?:low-hp-|last-mon-|result-)/.test(key)) return;
    state.cinematicMoments.add(key);
    showCinematicCard({ kind:'moment', title, detail, accent, duration:state.reducedEffects ? 420 : 880 });
  }
  function markLowHpMoment(side, line) {
    const values = String(line || '').split('/'), hp = parseFloat(values[0]), max = parseFloat(values[1]);
    if (!Number.isFinite(hp) || !Number.isFinite(max) || max <= 0 || hp <= 0 || hp / max > .25) return;
    const oldText = (side === 'player' ? els.playerHpText : els.foeHpText).textContent.split('/');
    const oldHp = parseFloat(oldText[0]), oldMax = parseFloat(oldText[1]);
    if (!Number.isFinite(oldHp) || !Number.isFinite(oldMax) || oldMax <= 0 || oldHp / oldMax <= .25) return;
    const name = side === 'player' ? els.playerName.textContent : els.foeName.textContent;
    showBattleMoment(`low-hp-${side}`, `${name}体力告急`, `HP ${hp} / ${max}`, side === 'player' ? '#cf654f' : '#b14c49');
  }
  function markLastPokemonMoment(side, snapshot) {
    const index = side === 'player' ? 0 : 1, previous = state.battle?.sides?.[index]?.team || [], current = snapshot?.sides?.[index]?.team || [];
    const alive = team => team.filter(mon => !mon.fainted && safeNum(mon.hp) > 0).length;
    if (alive(previous) > 1 && alive(current) === 1) {
      const last = activeMon(current);
      showBattleMoment(`last-mon-${side}`, `${side === 'player' ? '最后一只伙伴' : '对手的最后一只宝可梦'}`, last?.name || '', side === 'player' ? '#668fc0' : '#bd7951');
    }
  }
  function markBattleOutcome(line, snapshot) {
    const event = protocol(line)[1];
    if (!snapshot?.ended || !['win', 'tie'].includes(event)) return;
    state.camera?.finish();
    if(nativeMode){clearBattleCinematic();return;}
    if(snapshot.escaped||snapshot.caught||['escaped','caught','avoided'].includes(state.world?.战斗?.结果))return;
    const winner=winnerSideIndex(snapshot),title=event==='tie'?'本场平局':winner===0?'本场胜利':winner===1?'本场失利':'本场结束';
    showBattleMoment(`result-${winner===0?'p1':winner===1?'p2':event}`, title, winner===0?'对手已无力继续战斗。':winner===1?'队伍需要恢复后再战。':'战斗已经结束。', winner===0?'#62a477':'#bd6756');
  }
  function impactCamera(kind, side, point = null) {
    if (state.reducedEffects || !['super', 'critical'].includes(kind)) return;
    if(state.camera){state.camera.impact(side,{critical:kind==='critical'});return;}
    const cls = `impact-${kind}`; els.stage.classList.remove('impact-super', 'impact-critical'); void els.stage.offsetWidth;
    els.stage.style.setProperty('--impact-origin', point?`${point.x*100}% ${point.y*100}%`:side === 'foe' ? '72% 34%' : '30% 68%');
    els.stage.classList.add(cls);
    scheduleFxCleanup(() => { els.stage.classList.remove(cls); els.stage.style.removeProperty('--impact-origin'); }, (kind === 'critical' ? 430 : 330) / Math.max(1, safeNum(state.animationSpeed, 1)));
  }
  async function animateMove(parts, allowImpact = true, outcome = null) {
    const move = outcome?.customMove || canonicalMove(parts[3]) || { id: parts[3], type: 'Normal', category: 'Physical', power: 40 }, attacker = actorSide(parts[2]), target = actorSide(parts[4]) || (attacker === 'player' ? 'foe' : 'player');
    if (!attacker) return;
    const source = actorSprite(parts[2],attacker), targetSprite=actorSprite(parts[4],target), rawKey = String(move.id || move.english || parts[3]).toLowerCase().replace(/[^a-z0-9]/g, '');
    const selfTarget = (actorSide(parts[4])===attacker&&actorSlot(parts[4])===actorSlot(parts[2])) || ['swordsdance', 'calmmind', 'agility', 'barrier', 'focusenergy', 'meditate', 'withdraw', 'defensecurl', 'bellydrum', 'rest', 'synthesis', 'moonlight'].includes(rawKey) || String(move.target || '').toLowerCase() === 'self';
    const from = arenaPoint(source, .52, .48), intendedHit = selfTarget ? from : arenaPoint(targetSprite, .5, .53);
    const hit = allowImpact ? intendedHit : pointAlong(from, intendedHit, .82), vector = arenaVector(from, intendedHit, .84);
    const profile = globalThis.KantoBattleFx?.resolve(move, selfTarget) || { type: move.type || 'Normal', mode: 'projectile', cue: null };
    if(!state.fastForward)state.camera?.attack(attacker,selfTarget?attacker:target,{power:move.power||move.basePower,self:selfTarget,miss:!allowImpact,physical:String(move.category).toLowerCase()==='physical',critical:Boolean(outcome?.critical),attackerPoint:from,targetPoint:intendedHit});
    const physical = String(move.category || '').toLowerCase() === 'physical';
    const lunge = () => {
      if (!physical || state.reducedEffects) return;
      source.classList.remove('lunge-forward', 'lunge-back');
      source.style.setProperty('--lunge-x', `${vector.dx * .45}px`); source.style.setProperty('--lunge-y', `${vector.dy * .45}px`);
      source.classList.add('lunge-vector');
    };
    const cuePrep = ({'hypnosis-rings':'hypnosis-windup','dream-drain':'dream-eater-windup',afterimage:'double-team-windup','substitute-pop':'substitute-windup','phase-blink':'teleport-windup','morph-shift':'transform-windup','metronome-orbit':'metronome-orbit'})[profile.cue];
    const prepCue = cuePrep || ({hypnosis:'hypnosis-windup', dreameater:'dream-eater-windup', doubleteam:'double-team-windup', substitute:'substitute-windup', teleport:'teleport-windup', transform:'transform-windup', metronome:'metronome-orbit'})[rawKey];
    const critical = Boolean(outcome && typeof outcome === 'object' && outcome.critical);
    if (state.reducedEffects) {
      outcome?.playMoveCue?.();
      const phase = allowImpact ? profile.choreography?.phases?.find(item => item.phase === 'impact') : profile.choreography?.phases?.find(item => item.phase === 'prepare');
      const point = allowImpact ? hit : from;
      if (phase) emitFx('move-phase', point.x, point.y, 0, 0, 120, 0, { color:phase.color, phase:allowImpact ? 'impact' : 'prepare', trajectory:profile.choreography.trajectory, critical:allowImpact && critical, scale:allowImpact && critical ? 1.2 : 1, reduced:true });
      else if (prepCue) emitFx('flash', from.x, from.y, 0, 0, 140);
      await wait(120); return;
    }
    const animationId=outcome?.customMove?move.animation:rawKey;
    if (animationId && !state.fastForward && globalThis.KantoFrlgAnimation?.play) {
      const controller=new AbortController();state.sourceAnimationController?.abort();state.sourceAnimationController=controller;
      let emphasized=false;
      const power=outcome?.sourcePower??(Number(move.power||move.basePower)||0);
      const heavy=critical||power>=80;
      const impactThreshold=rawKey==='leafblade'?6:rawKey==='guillotine'?2:0;
      const emphasize=()=>{
        if(emphasized||!allowImpact||selfTarget||controller.signal.aborted||String(move.category).toLowerCase()==='status')return;
        emphasized=true;if(outcome)outcome.sourceImpact=parts[4];
        outcome?.onContact?.();
        const angle=Math.atan2(hit.y-from.y,hit.x-from.x);
        const stopLens=window.KantoJourneyFx?.strike(state.camera?.world||els.stage,{x:hit.x,y:hit.y,type:move.type,angle,critical,power,speed:state.animationSpeed});
        if(stopLens)scheduleFxCleanup(stopLens,700/Math.max(1,state.animationSpeed));
        state.camera?.impact(target,{critical,power,targetPoint:intendedHit});
        if(heavy&&!stopLens){
          const color=profile.choreography?.phases?.find(phase=>phase.phase==='impact')?.color;
          emitFx('impact-ring',hit.x,hit.y,0,0,critical?420:300);
          if(color)emitFx('move-phase',hit.x,hit.y,0,0,critical?330:250,0,{color,phase:'impact',trajectory:profile.choreography.trajectory,critical,scale:critical?1.35:1.18});
        }
      };
      try{
        let transformImage=null;
        if(rawKey==='transform'&&allowImpact&&outcome?.transformedMon){
          const transformed=outcome.transformedMon;
          transformImage=new Image();
          transformImage.src=assetUrl(transformed.appearanceId,isShiny(transformed),attacker==='player');
          try{await transformImage.decode();}catch{transformImage=null;}
        }
        let rolePlayImage=null;
        if(rawKey==='roleplay'&&allowImpact&&outcome?.copiedMon){
          const mon=outcome.copiedMon;
          rolePlayImage=new Image();
          rolePlayImage.src=assetUrl(mon.appearanceId||mon.id,isShiny(mon),attacker==='player');
          try{await rolePlayImage.decode();}catch{rolePlayImage=null;}
        }
        // Showdown reports Destiny Bond as a self move. The source effect travels
        // from that actor's feet to every visible opposing battler.
        const shadowTarget=rawKey==='destinybond';
        const visualSide=shadowTarget?(attacker==='player'?'foe':'player'):target;
        const visualSlot=shadowTarget?0:actorSlot(parts[4]);
        const visualSprite=shadowTarget?actorSprite('',visualSide):targetSprite;
        const visualPoint=shadowTarget?arenaPoint(visualSprite,.5,.53):intendedHit;
        const result=await globalThis.KantoFrlgAnimation.play({moveId:animationId,transformImage,rolePlayImage,stage:els.stage,signal:controller.signal,speed:state.animationSpeed,audioWaitMs:sourceAudioWaitMs,reducedMotion:state.reducedEffects,muted:()=>state.muted,
          waterJetAnchors:animationId==='hydropump'?()=>{
            const right=intendedHit.x>=from.x;
            const face=source?.classList.contains('faces-right')?!right:right;
            return [arenaPoint(source,face?.86:.14,.36),arenaPoint(visualSprite,.5,.50)];
          }:undefined,
          onAudioReady:hasSourceAudio=>{if(!hasSourceAudio)outcome?.playMoveCue?.();},
          attacker:{element:source,side:attacker,right:actorSlot(parts[2])===1,x:from.x*els.stage.clientWidth,y:from.y*els.stage.clientHeight},
          target:{element:visualSprite,side:visualSide,right:visualSlot===1,x:visualPoint.x*els.stage.clientWidth,y:visualPoint.y*els.stage.clientHeight},
          attackerPartner:sourcePartnerAnchor(attacker,actorSlot(parts[2])),targetPartner:sourcePartnerAnchor(visualSide,visualSlot),
          context:{allowImpact,crySpecies:outcome?.sourceCrySpecies,cryDisplaySpecies:outcome?.sourceCryDisplaySpecies,battleTerrain:outcome?.sourceTerrain,attackerHp:outcome?.sourceHp,attackerMaxHp:outcome?.sourceMaxHp,movePower:power,moveDamage:outcome?.sourceDamage,combo:outcome?.sourceCombo,healing:outcome?.sourceHealing,weather:outcome?.sourceWeather,friendship:outcome?.friendship,charging:outcome?.charging===true,...(Number.isInteger(outcome?.sourceMoveTurn)?{moveTurn:outcome.sourceMoveTurn}:{})},
          onDefenderMotion:allowImpact?defender=>{
            if(defender&&Math.max(Math.abs(defender.x),Math.abs(defender.y))>impactThreshold)emphasize();
          }:undefined});
        if(result.handled&&outcome)outcome.sourcePlayback=true;
        if(result.handled||result.canceled||controller.signal.aborted)return;
      }catch{/* Unsupported source callbacks keep the existing authored presentation. */}
      finally{if(state.sourceAnimationController===controller)state.sourceAnimationController=null;}
    }
    outcome?.playMoveCue?.();
    if(outcome?.charging){emitFx('charge-glow',from.x,from.y,0,0,450);await wait(360);return;}
    if (!prepCue && globalThis.KantoMoveStatusScenes?.play(profile,{from,hit:intendedHit,vector,selfTarget,allowImpact,emitFx,source,destination:spriteFor(target)})) {
      await wait(allowImpact ? (nativeMode ? 720 : 1050) : 320); return;
    }
    emitMoveChoreography(profile, from, intendedHit, allowImpact, critical);
    if (prepCue) emitFx(prepCue, from.x, from.y, 0, -12, prepCue === 'metronome-orbit' ? 620 : 380);
    if(move.category!=='Status'&&safeNum(move.power)>0){
      const element=String(move.type||'normal').toLowerCase();
      emitFx('focus-'+element,from.x,from.y,0,0,safeNum(move.power)>=90?480:280);
      if(safeNum(move.power)>=90){emitFx('charge-orbit',from.x,from.y,0,0,410);for(let n=0;n<3;n++)emitFx('charge-mote',from.x+Math.cos(n*2.1)*.065,from.y+Math.sin(n*2.1)*.07,-Math.cos(n*2.1)*30,-Math.sin(n*2.1)*24,320,n*35);}
    }
    lunge();
    if (rawKey === 'swordsdance') {
      for (let i = 0; i < 3; i++) emitFx('sword-glint', from.x, from.y, Math.cos(i * 2.09) * 54, Math.sin(i * 2.09) * 42, 540, i * 100);
      emitFx('ability-aura', from.x, from.y, 0, 0, 420, 80);
    } else if (rawKey === 'growl') {
      for (let i = 0; i < 4; i++) { const p = pointAlong(from, hit, .16 + i * .17); emitFx('sound-wave', p.x, p.y, vector.dx * .1, 0, 470, i * 70); }
    } else if (rawKey === 'tailwhip') {
      for (let i = 0; i < 3; i++) emitFx('tail-whip', from.x, from.y + (i - 1) * .035, vector.dx * .5, vector.dy * .5, 400, i * 65);
    } else if (rawKey === 'sleeppowder') {
      for (let i = 0; i < 12; i++) { const p = pointAlong(from, hit, .12 + i * .064, (Math.random() - .5) * .08); emitFx('sleep-spore', p.x, p.y, vector.dx * .12, vector.dy * .12 - 12, 650, i * 32); }
    } else if (rawKey === 'leechseed') {
      emitFx('seed-vine', from.x, from.y, vector.dx * .16, vector.dy * .16, 430);
    } else if (['hypnosis','dreameater','doubleteam','substitute','teleport','transform','metronome'].includes(rawKey)) {
      // Target-side effects wait for the corresponding protocol state/damage event.
    } else if (move.category === 'Status' || !safeNum(move.power)) {
      // A status animation at the target reads as a confirmed effect. Keep failed,
      // protected and missed actions on the actor until protocol confirms state.
      if (allowImpact) emitFx('status-pulse', selfTarget ? from.x : hit.x, selfTarget ? from.y : hit.y, 0, 0, 420);
      else emitFx('charge-glow', from.x, from.y, 0, 0, 300);
    } else if (profile.cue === 'fire-vortex' || rawKey === 'firespin') {
      const mid = pointAlong(from, hit, .56);
      emitFx('fire-vortex', mid.x, mid.y, vector.dx * .08, vector.dy * .08, 760);
      emitFx('fire-stream', from.x, from.y, vector.dx * .82, vector.dy * .82, 540, 100);
      if (allowImpact) emitFx('fire-ring', hit.x, hit.y, 0, 0, 500, 340);
    } else if (rawKey === 'flamethrower' || rawKey === 'fireblast' || rawKey === 'ember') {
      emitFx('fire-charge', from.x, from.y, 0, 0, rawKey === 'fireblast' ? 300 : 210);
      const pieces = rawKey === 'ember' ? 5 : 8;
      for (let i = 0; i < pieces; i++) { const p = pointAlong(from, hit, i / pieces, Math.sin(i * .75) * .025); emitFx('fire-stream', p.x, p.y, vector.dx / pieces * 1.3, vector.dy / pieces * 1.3, 500, 75 + i * 24); }
      if (rawKey === 'flamethrower') for (let i = 0; i < 3; i++) { const p = pointAlong(from, hit, .38 + i * .19, (i - 1) * .025); emitFx('ember', p.x, p.y, vector.dx * .08, -12, 350, 170 + i * 55); }
      if (rawKey === 'fireblast' && allowImpact) { emitFx('fire-sigil', hit.x, hit.y, 0, 0, 520, 240); emitFx('fire-ring', hit.x, hit.y, 0, 0, 500, 340); emitFx('fire-ring', hit.x, hit.y, 0, 0, 500, 430); }
      else if (rawKey === 'ember' && allowImpact) for (let i = 0; i < 4; i++) emitFx('ember', hit.x + (i - 1.5) * .025, hit.y - .04, 0, 10, 450, i * 45);
    } else if (rawKey === 'surf') {
      const leftward = attacker === 'foe', x = leftward ? .94 : .06, dx = (leftward ? -1 : 1) * els.stage.clientWidth * .88;
      const reach = allowImpact ? 1 : .76;
      emitFx('surf-wave', x, .69, dx * reach, -12, 790); emitFx('surf-wave', leftward ? .98 : .02, .76, dx * reach * .9, -6, 790, 90);
    } else if (rawKey === 'watergun' || rawKey === 'hydropump' || (outcome?.customMove && move.type==='Water' && move.power>0)) {
      emitFx('water-charge', from.x, from.y, 0, 0, rawKey === 'hydropump' ? 290 : 180);
      emitFx('water-jet', from.x, from.y, vector.dx * (allowImpact ? 1 : .82), vector.dy * (allowImpact ? 1 : .82), rawKey === 'hydropump' ? 650 : 480, rawKey === 'hydropump' ? 120 : 55);
      if(outcome?.customMove){
        for(let n=0;n<6;n++){
          const lane=(n%3-1)*.026;
          emitFx('workshop-water',from.x,from.y+lane,vector.dx,vector.dy,400,45+n*27);
        }
      }
      if (allowImpact) { emitFx('water-impact', hit.x, hit.y, 0, 0, 440, rawKey === 'hydropump' ? 470 : 160); emitFx('ripple', hit.x, hit.y, 0, 0, 380, rawKey === 'hydropump' ? 500 : 190); for (let i = 0; i < 7; i++) emitFx('drop', hit.x, hit.y, (Math.random() - .5) * 60, (Math.random() - .5) * 45, 430, 190 + i * 25); }
    } else if (['thunderbolt','thunder','thundershock','zapcannon'].includes(rawKey)) {
      if (rawKey === 'thundershock') {
        emitFx('electric-arc', from.x, from.y, vector.dx * .62, vector.dy * .62, 420);
      } else if (rawKey === 'zapcannon') {
        emitFx('electric-charge', from.x, from.y, 0, 0, 350);
        emitFx('electric-arc', from.x, from.y, vector.dx * (allowImpact ? 1 : .72), vector.dy * (allowImpact ? 1 : .72), 560, 120);
      } else {
        if (rawKey === 'thunder') emitFx('storm-flash', .5, .08, 0, 0, 210);
        {
          const strike = allowImpact ? intendedHit : pointAlong(from, intendedHit, .7, (Math.random() - .5) * .22);
          emitFx('electric-arc', from.x, from.y, (strike.x - from.x) * els.stage.clientWidth * .36, (strike.y - from.y) * els.stage.clientHeight * .36, 250);
          emitFx(rawKey === 'thunder' ? 'storm-bolt' : 'lightning-bolt', strike.x + (Math.random() - .5) * (rawKey === 'thunder' ? .1 : .08), .02, 0, Math.max(0, strike.y * els.stage.clientHeight - 50), rawKey === 'thunder' ? 360 : 270, 85);
        }
      }
      if (allowImpact) { emitFx('electric-ring', hit.x, hit.y, 0, 0, 360, 130); for (let i = 0; i < 3; i++) emitFx('activate-spark', hit.x + (i - 1) * .035, hit.y - .025, (i - 1) * 12, -9, 250, 170 + i * 35); }
    } else if (['vinewhip', 'petaldance', 'absorb', 'megadrain'].includes(rawKey)) {
      if (rawKey === 'petaldance') {
        for (let i = 0; i < 9; i++) { const p = pointAlong(from, hit, i / 9, Math.sin(i * .9) * .045); emitFx('razor-leaf', p.x, p.y, vector.dx * .08, vector.dy * .08 - 8, 530, i * 28); }
      } else if (rawKey === 'leechseed') {
        for (let i = 0; i < 5; i++) emitFx('seed-vine', hit.x + (i - 2) * .035, hit.y + .02, 0, 0, 520, i * 45);
      } else {
        emitFx('vine-whip', from.x, from.y, vector.dx * (allowImpact ? 1 : .82), vector.dy * (allowImpact ? 1 : .82), 490);
        if (rawKey === 'megadrain' || rawKey === 'absorb') { if (allowImpact) { emitFx('heal-sparkle', hit.x, hit.y, vector.dx * -.12, -18, 520, 300); emitFx('seed-vine', hit.x, hit.y, vector.dx * -.15, vector.dy * -.12, 520, 150); } }
        else if (allowImpact) emitFx('vine-whip', from.x, from.y + .025, vector.dx * .92, vector.dy * .92, 490, 90);
      }
    } else if (rawKey === 'razorleaf') {
      for (let i = 0; i < 8; i++) { const p = pointAlong(from, hit, i / 8, (i - 3.5) * .018); emitFx('razor-leaf', p.x, p.y, vector.dx / 8 * 1.5, vector.dy / 8 * 1.5, 520, i * 32); }
      if (allowImpact) { emitFx('leaf-impact', hit.x, hit.y, 0, 0, 360, 280); emitFx('impact-ring', hit.x, hit.y, 0, 0, 330, 310); }
    } else if (rawKey === 'magicalleaf' || rawKey === 'leafblade') {
      if (rawKey === 'leafblade') {
        emitFx('leaf-blade', from.x, from.y, vector.dx * .9, vector.dy * .9, 420);
        if (allowImpact) emitFx('leaf-impact', hit.x, hit.y, 0, 0, 360, 180);
      } else {
        for (let i = 0; i < 5; i++) { const p = pointAlong(from, hit, .2 + i * .12, Math.sin(i * 1.2) * .07); emitFx('homing-leaf', p.x, p.y, (hit.x - p.x) * els.stage.clientWidth, (hit.y - p.y) * els.stage.clientHeight, 470, i * 48); }
        if (allowImpact) emitFx('leaf-impact', hit.x, hit.y, 0, 0, 360, 260);
      }
    } else if (rawKey === 'icebeam' || rawKey === 'aurorabeam' || rawKey === 'blizzard' || rawKey === 'icywind' || rawKey === 'powdersnow') {
      if (rawKey === 'blizzard') {
        emitFx('ice-blizzard', from.x, from.y, vector.dx, vector.dy, 680);
        for (let i = 0; i < 13; i++) { const p = pointAlong(from, hit, .16 + i * .055, (Math.random() - .5) * .18); emitFx('ice-crystal', p.x, p.y, vector.dx * .1, 16 + Math.random() * 22, 560, i * 22); }
        if (allowImpact) emitFx('ice-impact', hit.x, hit.y, 0, 0, 500, 180);
      } else if (rawKey === 'icywind' || rawKey === 'powdersnow') {
        const count = rawKey === 'icywind' ? 9 : 7;
        for (let i = 0; i < count; i++) { const p = pointAlong(from, hit, .16 + i * .07, (i % 2 ? 1 : -1) * .08); emitFx('ice-flurry', p.x, p.y, vector.dx / 7, vector.dy / 7 + (i % 2 ? 9 : -9), 440, i * 30); }
        if (allowImpact) emitFx('ice-impact', hit.x, hit.y, 0, 0, 440, 160);
      } else if (rawKey === 'aurorabeam') {
        emitFx('aurora-beam', from.x, from.y, vector.dx, vector.dy, 600);
        for (let i = 0; i < 5; i++) { const p = pointAlong(from, hit, .25 + i * .12, Math.sin(i * 1.25) * .035); emitFx('ice-crystal', p.x, p.y, vector.dx * .04, vector.dy * .04, 430, 100 + i * 38); }
        if (allowImpact) emitFx('ice-impact', hit.x, hit.y, 0, 0, 460, 300);
      } else {
        emitFx('frost-beam', from.x, from.y, vector.dx * (allowImpact ? 1 : .82), vector.dy * (allowImpact ? 1 : .82), 620);
        if (allowImpact) { emitFx('ice-impact', hit.x, hit.y, 0, 0, 460, 330); for (let i = 0; i < 9; i++) emitFx('ice-crystal', hit.x, hit.y, (Math.random() - .5) * 58, (Math.random() - .5) * 52, 540, 350 + i * 22); }
      }
    } else if (rawKey === 'psychic' || rawKey === 'psybeam' || rawKey === 'confusion' || rawKey === 'extrasensory') {
      const windup = pointAlong(from, hit, .22);
      emitFx('mind-charge', windup.x, windup.y, vector.dx * .04, vector.dy * .04, 360);
      if (allowImpact) {
        emitFx('mind-crush', hit.x, hit.y, 0, 0, rawKey === 'psychic' ? 520 : 400, 250);
        const rings = rawKey === 'psychic' ? 5 : rawKey === 'extrasensory' ? 4 : 3;
        for (let i = 0; i < rings; i++) emitFx('mind-ripple', hit.x, hit.y, 0, 0, 600, 250 + i * 75);
        emitFx(rawKey === 'confusion' ? 'mind-orbit' : rawKey === 'extrasensory' ? 'sense-flare' : 'mind-glint', hit.x, hit.y, 0, 0, 470, 390);
      }
    } else if (rawKey === 'shadowball' || rawKey === 'nightshade' || rawKey === 'lick') {
      emitFx(rawKey === 'lick' ? 'ghost-claw' : 'shadow-orb', from.x, from.y, vector.dx, vector.dy, 610);
      emitFx('shadow-trail', from.x, from.y, vector.dx * .82, vector.dy * .82, 570, 80);
    } else if (['earthquake', 'dig', 'bonemerang', 'mudslap', 'rockthrow', 'rocktomb', 'mudshot'].includes(rawKey)) {
      if (rawKey === 'earthquake') {
        const serial=state.presentationSerial;
        for (let i = 0; i < 3; i++) { scheduleFxCleanup(() => { if (!state.reducedEffects && serial===state.presentationSerial) { els.stage.classList.remove('quake-stage'); void els.stage.offsetWidth; els.stage.classList.add('quake-stage'); } }, i * 135 / state.animationSpeed); }
        for (let i = 0; i < 9; i++) emitFx('quake-crack', .08 + i * .105, .76 + (i % 2) * .03, (Math.random() - .5) * 5, -4, 400, i * 23);
      } else if (rawKey === 'rockthrow' || rawKey === 'rocktomb') {
        const count = rawKey === 'rockthrow' ? 2 : 4;
        for (let i = 0; i < count; i++) { const p = pointAlong(from, hit, .22 + i * .14, (i - (count - 1) / 2) * .055); emitFx('stone-projectile', p.x, p.y - .08, (hit.x - p.x) * els.stage.clientWidth, (hit.y - p.y) * els.stage.clientHeight + 12, 440, i * 55); }
        if (allowImpact) emitFx('rock-impact', hit.x, hit.y, 0, 0, 420, 230);
      } else if (rawKey === 'mudshot' || rawKey === 'mudslap') {
        emitFx('mud-sling', from.x, from.y, vector.dx * (allowImpact ? .9 : .72), vector.dy * (allowImpact ? .9 : .72), 470);
        if (allowImpact) for (let i = 0; i < 5; i++) emitFx('mud-splatter', hit.x, hit.y, (Math.random() - .5) * 35, (Math.random() - .5) * 28, 330, i * 24);
      } else {
        emitFx(rawKey === 'dig' ? 'ground-bore' : 'quake-crack', from.x, .76, vector.dx * (allowImpact ? 1 : .78), -10, 460);
        if (allowImpact) { emitFx('ground-burst', hit.x, hit.y, 0, 0, 430, 130); for (let i = 0; i < 5; i++) emitFx('ground-chip', hit.x, hit.y, (Math.random() - .5) * 55, -18 - Math.random() * 26, 380, i * 28); }
      }
    } else if (rawKey === 'hyperbeam') {
      emitFx('hyperbeam-charge', from.x, from.y, 0, 0, 300);
      emitFx('sunbeam', from.x, from.y, vector.dx, vector.dy, 660, 170);
      if (allowImpact) emitFx('hyperbeam-impact', hit.x, hit.y, 0, 0, 500, 560);
    } else if (rawKey === 'solarbeam') {
      emitFx('solar-charge', from.x, from.y, vector.dx * .12, vector.dy * .12, 460);
      emitFx('sunbeam', from.x, from.y, vector.dx, vector.dy, 660, 250);
      if (allowImpact) emitFx('solar-impact', hit.x, hit.y, 0, 0, 480, 620);
    } else if (rawKey === 'rockslide') {
      for (let i = 0; i < 4; i++) {
        const p = pointAlong(from, hit, .3 + i * .15, (i - 1.5) * .055);
        emitFx('falling-rock', p.x, .08 + i * .035, (hit.x - p.x) * els.stage.clientWidth, (hit.y - p.y) * els.stage.clientHeight, 520, i * 95);
      }
      if (allowImpact) { emitFx('rock-impact', hit.x, hit.y, 0, 0, 460, 430); emitFx('impact-ring', hit.x, hit.y, 0, 0, 420, 490); }
    } else if (rawKey === 'dragonrage') {
      emitFx('dragon-orb', from.x, from.y, vector.dx, vector.dy, 580);
      if (allowImpact) emitFx('dragon-impact', hit.x, hit.y, 0, 0, 460, 430);
    } else if (['tackle', 'quickattack', 'scratch', 'slash'].includes(rawKey)) {
      if (!allowImpact) emitFx('speed-streak', from.x, from.y, vector.dx * .72, vector.dy * .72, 300);
      else if (rawKey === 'slash' || rawKey === 'scratch') { for (let i = 0; i < (rawKey === 'slash' ? 3 : 2); i++) emitFx('claw-mark', hit.x, hit.y + (i - 1) * .05, 0, 0, 300, i * 75); emitFx('impact-ring', hit.x, hit.y, 0, 0, 360, 90); }
      else if (rawKey === 'quickattack') emitFx('speed-streak', hit.x, hit.y, 0, 0, 300);
      else { emitFx('impact-ring', hit.x, hit.y, 0, 0, 420); emitFx('speed-streak', from.x, from.y, vector.dx * .56, vector.dy * .56, 260, 70); }
    } else if (allowImpact) {
      if (profile.mode === 'buff' || profile.mode === 'healing') {
        emitFx(profile.mode === 'healing' ? 'heal-sparkle' : 'ability-aura', selfTarget ? from.x : hit.x, selfTarget ? from.y : hit.y, 0, -18, 480);
      } else if (profile.mode === 'debuff') emitFx('status-pulse', hit.x, hit.y, vector.dx * .12, 0, 460);
      else if (profile.mode === 'field' || profile.mode === 'weather') emitFx('field-pulse', .5, .57, 0, 0, 520);
      else if (profile.mode === 'contact' || profile.mode === 'slash') emitFx(profile.mode === 'slash' ? 'claw-mark' : 'impact-ring', hit.x, hit.y, 0, 0, 400);
      else if (profile.mode === 'multi') for (let i = 0; i < 3; i++) emitFx('impact-ring', hit.x, hit.y, 0, 0, 300, i * 75);
      else if (profile.mode === 'beam') emitFx('beam-generic', from.x, from.y, vector.dx, vector.dy, 500);
      else emitFx('projectile-generic', from.x, from.y, vector.dx, vector.dy, 500);
    } else {
      emitFx('speed-streak', from.x, from.y, vector.dx * .65, vector.dy * .65, 340);
    }
    await wait(470); source.classList.remove('lunge-vector'); source.style.removeProperty('--lunge-x'); source.style.removeProperty('--lunge-y');
  }
  function burst(type, x, y) {
    const key = String(type || 'Normal').toLowerCase();
    const add = (kind, left, top, dx = 0, dy = 0, delay = 0) => {
      const node = document.createElement('i'); node.className = `fx fx-${kind}`; node.style.left = `${left * 100}%`; node.style.top = `${top * 100}%`;
      node.style.setProperty('--dx', `${dx}px`); node.style.setProperty('--dy', `${dy}px`); node.style.animationDelay = `${delay / state.animationSpeed}ms`; node.style.animationDuration = `${650 / state.animationSpeed}ms`; els.effectLayer.appendChild(node); scheduleFxCleanup(() => node.remove(), 950 / state.animationSpeed);
    };
    if (key === 'fire') { for (let i = 0; i < 7; i++) add('flame', x - .13 + i * .04, y + (Math.random() - .5) * .2, 34 + Math.random() * 25, (Math.random() - .5) * 36, i * 20); add('flare', x, y, 0, 0, 90); }
    else if (key === 'water') { add('ripple', x, y); add('ripple', x, y, 0, 0, 130); add('splash', x, y, 0, 0, 90); for (let i = 0; i < 7; i++) add('drop', x, y, (Math.random() - .5) * 92, -18 - Math.random() * 48, i * 20); }
    else if (key === 'electric') { for (let i = 0; i < 4; i++) add('arc', x - .1 + i * .07, y + (Math.random() - .5) * .2, 12 + Math.random() * 20, (Math.random() - .5) * 26, i * 24); add('flash', x, y); }
    else if (key === 'grass') { add('vine', x - .16, y + .08, 46, -10); add('vine', x - .12, y - .05, 38, 12, 80); for (let i = 0; i < 8; i++) add('leaf', x + (Math.random() - .5) * .25, y, (Math.random() - .5) * 78, -22 - Math.random() * 44, i * 22); }
    else if (key === 'psychic') { add('ring', x, y); add('ring', x, y, 0, 0, 150); add('ring', x, y, 0, 0, 300); for (let i = 0; i < 8; i++) add('spark', x, y, Math.cos(i * Math.PI / 4) * 48, Math.sin(i * Math.PI / 4) * 38, i * 20); }
    else if (key === 'ice') { for (let i = 0; i < 8; i++) add('shard', x, y, (Math.random() - .5) * 92, (Math.random() - .5) * 78, i * 20); add('ring', x, y); }
    else { for (let i = 0; i < 8; i++) add('impact', x, y, Math.cos(i * Math.PI / 4) * (30 + Math.random() * 18), Math.sin(i * Math.PI / 4) * (30 + Math.random() * 18), i * 12); }

  }
  function weatherName(value) { return weatherNames[String(value || 'none').toLowerCase()] || value || '无'; }
  function formatEvent(line) {
    const p = protocol(line), kind = p[1], actor = p[2] || '', value = p[3] || '';
    const actorName = actor.includes(':') ? actor.slice(actor.indexOf(':') + 1).trim() : actor;
    if (kind === 'move') return `${actorName || '宝可梦'}使出了${canonicalMove(value)?.name || value || '招式'}！`;
    if (kind === '-damage') return `${actorName || '宝可梦'}受到了伤害！`;
    if (kind === '-heal') {
      const ability=p.find(part=>part.startsWith('[from] ability: '))?.slice('[from] ability: '.length);
      if(ability){
        const name=state.dex?.abilityNames?.[normalizeLookup(ability)]||ability;
        return `${actorName||'宝可梦'}的特性「${name}」发动，恢复了体力！`;
      }
      const item = String(p.slice(4).join('|').match(/\[from\]\s*item:\s*([^|\]]+)/i)?.[1] || '').trim();
      if (item) return `${actorName || '宝可梦'}借助${itemName(normalizeLookup(item))}恢复了体力。`;
      return `${actorName || '宝可梦'}恢复了体力。`;
    }
    if (kind === 'switch' || kind === 'drag') return `${speciesByEnglish(value)?.name || actorName || '宝可梦'}上场了！`;
    if (kind === 'faint') return `${actorName || '宝可梦'}倒下了！`;
    if (kind === '-status') return `${actorName || '宝可梦'}陷入了${statusNames[value] || value}状态。`;
    if (kind === '-curestatus' || kind === '-cureteam') return `${actorName || '宝可梦'}的状态恢复了。`;
    if (kind === '-boost' || kind === '-unboost') {
      const stat = ({atk:'攻击',def:'防御',spa:'特攻',spd:'特防',spe:'速度',accuracy:'命中率',evasion:'闪避率'})[value] || value;
      const amount = Math.abs(safeNum(p[4], 1)); return `${actorName || '宝可梦'}的${stat}${kind === '-boost' ? '提高' : '降低'}了 ${amount} 阶。`;
    }
    if (kind === 'win') return `${actor || '训练家'}赢得了对战！`;
    if(kind==='turn')return `第 ${Math.max(1,safeNum(actor,1))} 回合。请选择行动。`;
    if(['start','gametype','gen','tier','teamsize','poke','clearpoke','rule','player','upkeep','inactive','inactiveoff'].includes(kind))return '';
    if (kind === 'tie') return '对战以平局结束。';
    if (kind === '-weather') return String(actor).toLowerCase() === 'none' ? '天气恢复平静。' : `天气变为${weatherName(actor)}。`;
    if (kind === 'cant') {const reason=({slp:'正在睡觉',frz:'身体被冰封了',par:'因为麻痹无法动弹',flinch:'畏缩了',recharge:'需要恢复力气',nopp:'已经没有PP',truant:'正在偷懒',recoil:'受到了行动限制'})[value];return `${actorName || '宝可梦'}${reason||'无法行动'}。`;}
    if (kind === '-item') return `${actorName || '宝可梦'}获得了${itemName(normalizeLookup(value))}。`;
    if (kind === '-enditem') {
      const id = normalizeLookup(value), name = itemName(id);
      return /\[eat\]/i.test(line) ? `${actorName || '宝可梦'}吃掉了${name}。` : `${actorName || '宝可梦'}消耗了${name}。`;
    }
    if (kind === '-clearnegativeboost') return `${actorName || '宝可梦'}的能力下降被全部消除了。`;
    if (kind === '-sidestart' || kind === '-sideend') {const key=String(value).replace(/^move:\s*/i,'');return `${actorName||'这一侧'}的${canonicalMove(key)?.name||key}${kind==='-sideend'?'效果结束了':'开始生效'}。`;}
    if (kind === '-miss') return '招式没有命中。';
    if (kind === '-immune') return `${actorName || '宝可梦'}完全免疫了这次攻击！`;
    if (kind === '-supereffective') return '效果拔群！';
    if (kind === '-resisted') return '效果不太理想…';
    if (kind === '-crit') return '击中了要害！';
    if (kind === '-hitcount') return `连续命中 ${Math.max(1, safeNum(p[3], 1))} 次！`;
    if (kind === '-fieldactivate' && /^move: Pay Day$/i.test(actor)) return '金币散落在了场上！';
    if (kind === '-fail') return '招式没有产生效果。';
    if (kind === '-start' || kind === '-end') {
      const detail = String(value).replace(/^move:\s*/i, '').replace(/^ability:\s*/i, '特性：');
      const end = kind === '-end';
      if (/leech seed/i.test(value)) return `${actorName}的寄生种子${end ? '效果结束了' : '缠住了目标'}。`;
      if (/confusion/i.test(value)) return `${actorName}${end ? '从混乱中清醒了' : '陷入混乱了'}。`;
      if (/substitute/i.test(value)) return `${actorName}的替身${end ? '消失了' : '出现了'}！`;
      if (/protect/i.test(value)) return `${actorName}${end ? '的保护消失了' : '被保护起来了'}。`;
      const itemCure = line.match(/\[from\]\s*item:\s*([^|\]]+)/i)?.[1]?.trim();
      const moveEffect = canonicalMove(String(value).replace(/^move:\s*/i, '').trim())?.name;
      if (/^attract$/i.test(String(value).replace(/^move:\s*/i, '').trim())) return itemCure
        ? `${actorName}摆脱了迷人效果，${itemName(normalizeLookup(itemCure))}发挥了作用。`
        : `${actorName}${end ? '不再受到' : '被'}迷人效果影响。`;
      if (moveEffect) return `${actorName}${end ? '摆脱了' : '受到'}${moveEffect}效果。`;
      return `${actorName}${end ? '失去了' : '获得了'}${detail}效果。`;
    }
    if (kind === '-activate' || kind === '-singleturn') {
      const key = String(value).replace(/^(?:move|item):\s*/i, '').trim(), label = canonicalMove(key)?.name || itemName(normalizeLookup(key));
      if(kind==='-activate'&&normalizeLookup(key)==='magnitude'&&/^(?:[4-9]|10)$/.test(p[4]||''))return '震级 '+p[4]+'！';
      const ability = String(value).match(/^ability:\s*(.+)$/i)?.[1];
      const shown = ability ? (state.dex?.abilityNames?.[normalizeLookup(ability)] || ability) : label;
      return `${actorName}${kind === '-singleturn' ? '准备使用' : '发动了'}${shown}！`;
    }
    if (kind === '-ability') return `${actorName}发动了特性「${state.dex?.abilityNames?.[normalizeLookup(value)] || value}」！`;
    if (kind === '-prepare') { const prepared = String(value).replace(/^move:\s*/i, '').trim(); return `${actorName}正在为${canonicalMove(prepared)?.name || prepared}蓄力！`; }
    if (kind === 'capture') return `精灵球摇晃了 ${safeNum(p[3])} 次。`;
    if (kind === 'run') return p[2] === 'success' ? '成功逃离了野生对战。' : p[2] === 'failed' ? '没能逃走！' : '';
    if (kind === 'message') return p.slice(2).join(' ').trim();
    if (kind === '-transform') return `${actorName}变身成了对手的样子！`;
    if (kind === '-mustrecharge') return `${actorName}需要蓄力休息一回合。`;
    if (kind === 'detailschange' || kind === '-formechange') return `${actorName}的形态发生了变化。`;
    return kind ? `战斗记录：${p.slice(1).filter(Boolean).join(' · ')}` : '';
  }
  function heldItemCue(line, previousItemEvent = '') {
    const p = protocol(line), kind = p[1], side = actorSide(p[2]);
    if (!side) return null;
    if (kind === '-heal') {
      const item = p.slice(4).join('|').match(/\[from\]\s*item:\s*([^|\]]+)/i)?.[1]?.trim() || '';
      if (/leftovers/i.test(item)) return { cue:'leftovers-glow', side };
      if (/shell bell/i.test(item)) return { cue:'shell-bell-drain', side, sourceSide:actorSide(p.slice(4).join('|').match(/\[of\]\s*([^|]+)/i)?.[1] || '') };
      if (/berry/i.test(item)) return { cue:'berry-heal-glow', side };
    }
    if (kind === '-enditem') {
      const id = normalizeLookup(p[3]);
      if (/\[eat\]/i.test(line)) return { cue:'berry-spark', side };
      if (id === 'whiteherb' || id === 'mentalherb') return { cue:'herb-consume-glow', side };
    }
    if (kind === '-clearnegativeboost') {
      const prior = protocol(previousItemEvent);
      if (prior[1] === '-enditem' && normalizeLookup(prior[3]) === 'whiteherb' && actorSide(prior[2]) === side) return { cue:'herb-cleanse', side };
    }
    return null;
  }
  function choiceBandLockMessage(line, snapshot) {
    const p = protocol(line);
    if (p[1] !== 'move') return null;
    const side = actorSide(p[2]); if (!side) return null;
    const team = snapshot?.sides?.[side === 'player' ? 0 : 1]?.team || [];
    const mon = team.find(entry => entry.active) || team.find(entry => entry.uid && entry.uid === snapshot?.sides?.[side === 'player' ? 0 : 1]?.team?.find(member => member.active)?.uid);
    if (String(mon?.heldItem || '').toLowerCase() !== 'choiceband' || !mon?.volatiles?.includes('choicelock')) return null;
    const rawMove = String(p[3] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const move = canonicalMove(p[3]);
    return { side, moveId:rawMove, text:`${mon.name || '宝可梦'}受专爱头带影响，招式锁定为${move?.name || p[3]}。` };
  }
  function heldTypeBoostCue(move, snapshot) {
    if (!move?.attacker) return null;
    const types = { charcoal:'fire', mysticwater:'water', miracleseed:'grass', magnet:'electric', nevermeltice:'ice', blackbelt:'fighting', poisonbarb:'poison', sharpbeak:'flying', twistedspoon:'psychic', spelltag:'ghost', dragonfang:'dragon', silverpowder:'bug', hardstone:'rock', softsand:'ground' };
    const team = snapshot?.sides?.[move.attacker === 'player' ? 0 : 1]?.team || [];
    const mon = team.find(entry => entry.active), item = String(mon?.heldItem || '').toLowerCase();
    if (!types[item] || types[item] !== String(move.type || '').toLowerCase()) return null;
    return { side:move.attacker, item, label:itemName(item), type:types[item] };
  }
  function applyHpEvent(line, hitGroup) {
    const p = protocol(line), kind = p[1]; if (!['-damage', '-heal', 'switch', 'drag'].includes(kind)) return;
    const side = actorSide(p[2]); if (!side) return;
    const hpText = kind === 'switch' || kind === 'drag' ? p[4] : p[3]; if (!hpText) return;
    const [currentRaw, maxRaw] = hpText.split('/'), current = parseFloat(currentRaw), max = parseFloat(maxRaw);
    if (!Number.isFinite(current)) return;
    const slot=actorSlot(p[2]),mon=activeMonAt(state.battle?.sides?.[side==='player'?0:1],slot);
    const card=state.battle?.doubleBattle?$('doubleActiveStatus')?.querySelector('[data-side="'+side+'"][data-slot="'+slot+'"]'):null;
    const display=side==='player'?els.playerHpText:els.foeHpText;
    const before=Number.parseFloat(card?card.dataset.displayHp:display.textContent);
    const maximum=Number.isFinite(max)&&max>0?max:mon?.maxhp;
    if(!maximum)return;
    const hp=Number.isFinite(max)?current:Math.round(maximum*current/100);
    if(card){
      card.dataset.displayHp=String(hp);
      const bar=card.querySelector('.double-active-hp-fill');
      if(bar)bar.style.width=Math.min(100,100*hp/maximum)+'%';
      card.classList.toggle('is-low',hp/maximum<=.25);
      if(side==='player')card.querySelector('.double-active-hp-number').textContent=hp+' / '+maximum;
    }else updateHp(side,hp,maximum);
    if(!['-damage','-heal'].includes(kind)||!Number.isFinite(before)||hp===before)return;
    const key=side+':'+slot, amount=Math.abs(before-hp);
    let total=amount,hits=1;
    if(hitGroup){
      const prior=hitGroup[key];total+=(prior?.total||0);hits+=(prior?.hits||0);
      hitGroup[key]={total,hits};
    }
    els.effectLayer.querySelector('[data-hp-target="'+key+'"]')?.remove();
    const point=arenaPoint(actorSprite(p[2],side),.65,.28),value=document.createElement('span');
    value.dataset.hpTarget=key;
    value.className='kanto-damage-number'+(kind==='-heal'?' is-heal':'');
    value.textContent=(hits>1?hits+'连击 · ':'')+(kind==='-heal'?'+':'−')+total;
    value.style.left=Math.max(14,Math.min(86,point.x*100))+'%';
    value.style.top=Math.max(10,Math.min(90,point.y*100))+'%';
    const duration=Math.max(900,1350/state.animationSpeed);
    value.style.setProperty('--read-hp',duration+'ms');
    els.effectLayer.appendChild(value);scheduleFxCleanup(()=>value.remove(),duration);
  }
  function spriteFor(side) { return side === 'player' ? els.playerSprite : els.foeSprite; }
  function statusFx(side, status, actor) {
    const point = arenaPoint(actorSprite(actor,side),.58,.34), x = point.x, y = point.y;
    const map = { slp: ['status-zzz', 'Zz'], par: ['status-zap', 'ϟ'], frz: ['status-ice', '❄'], psn: ['status-poison', '●'], tox: ['status-poison', '●'], brn: ['status-burn', '✦'] };
    const [kind, glyph] = map[status] || ['status-star', '✦'];
    if (state.reducedEffects) return emitFx('flash', x, y, 0, 0, 160);
    emitFx(kind, x, y, 0, -24, 720); emitFx('status-glyph', x, y, 0, -22, 720);
    const node = els.effectLayer.lastElementChild; if (node) node.textContent = glyph;
  }
  function statusAnimationForEvent(parts) {
    const kind=parts[1],status=parts[3];
    if(kind==='-status'&&['slp','par','frz','psn','tox','brn'].includes(status))return status==='tox'?'psn':status;
    if(kind==='cant'&&['slp','par','frz'].includes(status))return status;
    const volatile=String(status||'').replace(/^move: /i,'').toLowerCase();
    if((kind==='-start'||kind==='-activate')&&volatile==='confusion')return 'confusion';
    if(kind==='-activate'&&volatile==='attract')return 'attract';
    if(kind==='-damage'){
      const source=parts.slice(4).find(part=>part.startsWith('[from] '))?.slice(7).replace(/^move: /i,'').toLowerCase();
      if(['psn','brn','curse','nightmare'].includes(source))return source;
    }
    return '';
  }
  async function animateStatus(actor,side,status) {
    if(state.fastForward)return;
    const element=actorSprite(actor,side);
    if(!element||element.hidden||element.classList.contains('substitute-doll'))return;
    const animation=window.KantoFrlgAnimation;
    if(state.reducedEffects||!animation?.play){statusFx(side,status,actor);return;}
    const point=arenaPoint(element,.5,.53);
    const anchor={element,side,right:actorSlot(actor)===1,x:point.x*els.stage.clientWidth,y:point.y*els.stage.clientHeight};
    const controller=new AbortController();
    state.sourceAnimationController?.abort();
    state.sourceAnimationController=controller;
    try{
      const result=await animation.play({statusId:status,stage:els.stage,attacker:anchor,target:anchor,
        speed:state.animationSpeed,audioWaitMs:sourceAudioWaitMs,signal:controller.signal,muted:()=>state.muted});
      if(!result.handled&&!result.canceled&&!controller.signal.aborted)statusFx(side,status,actor);
    }catch{
      if(!controller.signal.aborted)statusFx(side,status,actor);
    }finally{
      if(state.sourceAnimationController===controller)state.sourceAnimationController=null;
    }
  }
  function damageHitFx(side, hitIndex = 0, target = null, details = null) {
    if (state.reducedEffects) return;
    const point = target?arenaPoint(target,.5,.54):spritePoint(side,.5,.54), delay = Math.min(hitIndex, 5) * 35;
    if(!details?.sourceImpact)state.camera?.impact(side,{power:details?.power,critical:details?.critical,targetPoint:point});
    if(details?.sourceImpact)return;
    emitFx('hit-star',point.x,point.y,0,-4,175,delay);
    if(details?.critical||details?.power>=85)emitFx('impact-ring',point.x,point.y,0,0,245,delay);

  }
  function companionBondFx(mon,kind='entry'){
    if(state.reducedEffects||state.fastForward||!mon?.uid)return;
    const record=state.world?.羁绊?.伙伴?.[mon.uid];
    if(!record||record.信赖<100)return;
    const point=spritePoint('player',.5,.5);
    emitFx('bond-halo',point.x,point.y,0,0,680);
    for(let n=0;n<8;n++)emitFx('bond-particle',point.x,point.y,Math.cos(n*Math.PI/4)*65,Math.sin(n*Math.PI/4)*44-12,650,n*22);
    if(kind==='entry')showBattleMoment('bond-entry-'+mon.uid,'心意相通',`${mon.name||'伙伴'}回头与你交换了一个熟悉的眼神。`,'#d9b665');
  }
  async function animateSwitch(side, mon, kind, sprite) {
    const landing = arenaPoint(sprite, .5, .55), oldId = Number(sprite.dataset.speciesId || 0);
    if (kind === 'switch') state.camera?.switchIn(side, landing);
    const card = sprite.closest('.double-active-card');
    const alreadyVisible = !sprite.hidden && oldId === Number(mon.id) && (!card || card.dataset.uid === String(mon.uid || ''));
    const start = side === 'player' ? { x: .035, y: .78 } : { x: .965, y: .22 };
    const travel = arenaVector(start, landing, 1);
    if (kind === 'switch' && !alreadyVisible && !sprite.hidden) {
      const recallPoint = arenaPoint(sprite, .5, .55);
      const trainer = side === 'player' ? { x: .035, y: .78 } : { x: .965, y: .22 };
      const recall = arenaVector(recallPoint, trainer, 1);
      sprite.classList.remove('enter-in', 'faint-out'); sprite.classList.add('recall-out');
      emitFx('switch-capsule', recallPoint.x, recallPoint.y, recall.dx, recall.dy, 230);
      await wait(190); sprite.hidden = true; sprite.classList.remove('recall-out');
    }
    emitFx('switch-capsule', start.x, start.y, travel.dx, travel.dy, 280);
    await wait(170);
    setSprite(sprite, mon, side === 'player');
    card?.classList.remove('is-fainted');
    sprite.classList.add('enter-in');
    await wait(220); sprite.classList.remove('enter-in');
    if(side==='player'&&typeof companionBondFx==='function')companionBondFx(mon,'entry');
  }
  function captureOutcome(parts, snapshot) {
    const reportedShakes = safeNum(parts[3]), shakes = Math.max(0, Math.min(3, reportedShakes));
    // Three visible shakes can be either a final failed check or a successful catch.
    return { shakes, success: Number.isInteger(reportedShakes)&&reportedShakes>=0&&reportedShakes<=3&&Boolean(snapshot?.caught) && Boolean(snapshot?.ended) };
  }
  async function animateCapture(parts, snapshot) {
    const { shakes, success } = captureOutcome(parts, snapshot), target = els.foeSprite;
    if (!target || target.hidden) return;
    const contact = spritePoint('foe', .5, .55), footing = spritePoint('foe', .5, .94);
    const reduced = state.reducedEffects || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ball = document.createElement('i');
    ball.className = 'fx fx-capture-ball';
    ball.setAttribute('aria-hidden','true');
    const place = point => {
      ball.style.left = `${point.x * 100}%`;
      ball.style.top = `${point.y * 100}%`;
    };
    const phase = (name, duration) => {
      ball.dataset.phase = name;
      ball.style.animationDuration = `${Math.round(duration / state.animationSpeed)}ms`;
      return wait(duration);
    };
    const origin = {x:.055,y:.77}, travel = arenaVector(origin,contact), drop = arenaVector(contact,footing);
    ball.style.setProperty('--dx',`${travel.dx}px`);
    ball.style.setProperty('--dy',`${travel.dy}px`);
    ball.style.setProperty('--arc',`${Math.max(28,Math.min(86,els.stage.clientHeight*.19))}px`);
    ball.style.setProperty('--drop-x',`${drop.dx}px`);
    ball.style.setProperty('--drop-y',`${drop.dy}px`);
    place(reduced?footing:origin);
    els.effectLayer.appendChild(ball);
    try {
      if(reduced){await wait(180);return;}
      await phase('toss',480);
      if(state.fastForward)return;
      place(contact);
      target.style.animationDuration = `${Math.round(250 / state.animationSpeed)}ms`;
      target.classList.add('capture-absorb');
      await phase('seal',250);
      if(state.fastForward)return;
      target.hidden = true;
      target.classList.remove('capture-absorb');
      await phase('drop',330);
      if(state.fastForward)return;
      place(footing);
      for(let i=0;i<shakes;i++){
        await phase('rest',170);
        if(state.fastForward)return;
        await phase('shake',255);
        if(state.fastForward)return;
      }
      if(success){
        for(let i=0;i<5;i++)emitFx('capture-star',footing.x,footing.y,Math.cos(i*Math.PI*.4)*35,Math.sin(i*Math.PI*.4)*24-10,330,i*18);
        await phase('success',430);
      }else{
        await phase('break',145);
        if(state.fastForward)return;
        target.hidden=false;
        target.style.animationDuration = `${Math.round(290 / state.animationSpeed)}ms`;
        target.classList.add('capture-release');
        await wait(290);
      }
    } finally {
      ball.remove();
      target.hidden=success;
      target.classList.remove('capture-absorb','capture-release');
      target.style.removeProperty('animation-duration');
    }
  }
  async function animateRun(parts, snapshot) {
    const success = parts[2] === 'success' && Boolean(snapshot?.ended) && Boolean(snapshot?.escaped);
    if (!success && parts[2] !== 'failed') return;
    const point = spritePoint('player', .48, .55), duration = state.reducedEffects ? 180 : 380;
    if (state.reducedEffects) {
      emitFx(success ? 'run-mark' : 'run-stop', point.x, point.y, 0, 0, duration);
      await wait(duration); return;
    }
    if (success) {

      const dx = -Math.max(130, els.stage.clientWidth * .3);
      for (let i = 0; i < 3; i++) emitFx('run-streak', point.x, point.y + (i - 1) * .045, dx, 0, duration, i * 48);
    } else emitFx('run-stop', point.x, point.y, 0, 0, duration);
    await wait(duration);
  }
  function showVolatile(side, kind, active) {
    const sprite = spriteFor(side), classes = { seed: 'volatile-seed', confusion: 'volatile-confusion', substitute: 'volatile-substitute', protect: 'volatile-protect', preparing: 'volatile-preparing', ability: 'volatile-ability' };
    const cls = classes[kind]; if (!cls) return;
    if (kind === 'protect') clearProtectTimer(side);
    sprite.classList.toggle(cls, active);
    const tacticalKey = { seed: 'leechseed', confusion: 'confusion', substitute: 'substitute', protect: 'protect', preparing: 'charged' }[kind];
    if (tacticalKey) {
      if (active) tacticalStates[side]?.add(tacticalKey); else tacticalStates[side]?.delete(tacticalKey);
      renderBoosts(side, state.boosts[side] || {});
    }
    if (kind === 'protect' && active) protectTimers[side] = setTimeout(() => { protectTimers[side] = null; sprite.classList.remove(cls); tacticalStates[side]?.delete('protect'); renderBoosts(side, state.boosts[side] || {}); }, 1800 / state.animationSpeed);
  }
  function applyBoostEvent(parts) {
    const side = actorSide(parts[2]); if (!side) return;
    const stat = String(parts[3] || ''), delta = Math.abs(safeNum(parts[4], 1)) * (parts[1] === '-unboost' ? -1 : 1);
    state.boosts[side][stat] = Math.max(-6, Math.min(6, safeNum(state.boosts[side][stat]) + delta));
    renderBoosts(side, state.boosts[side]);
    const point = spritePoint(side, .5, .36); emitFx(delta > 0 ? 'boost-up' : 'boost-down', point.x, point.y, 0, -16, 420);
  }
  function recordEvent(text) {
    if (!text) return;
    state.eventLog.push(text);
    const item=document.createElement('li');item.textContent=text;els.log.appendChild(item);
    els.logCounter.textContent = `${state.eventLog.length} 条记录`;
  }
  function inspectMoveResult(lines, index, attacker, target, category = '') {
    const remaining = lines.slice(index + 1), nextMove = remaining.findIndex(event => typeof event === 'string' && protocol(event)[1] === 'move');
    const tail = nextMove < 0 ? remaining : remaining.slice(0, nextMove);
    const charging = tail.some(event => { const e = protocol(event); return e[1] === '-prepare' && actorSide(e[2]) === attacker; });
    const failed = tail.some(event => { const e = protocol(event); return e[1] === '-fail' && (!actorSide(e[2]) || actorSide(e[2]) === attacker); });
    const missed = tail.some(event => { const e = protocol(event); return e[1] === '-miss' && (actorSide(e[3]) === target || actorSide(e[2]) === target); });
    const immune = tail.some(event => { const e = protocol(event); return e[1] === '-immune' && (actorSide(e[2]) === target || actorSide(e[3]) === target); });
    const protectedTarget = tail.some(event => {
      const e = protocol(event), actor = actorSide(e[2]), detail = `${e[3] || ''} ${e.slice(4).join(' ')}`;
      return actor === target && (e[1] === '-activate' || e[1] === '-singleturn' || e[1] === '-start') && /protect/i.test(detail);
    });
    const critical = tail.some(event => protocol(event)[1] === '-crit');
    const moveId=String(protocol(lines[index])[3]||'').toLowerCase().replace(/[^a-z0-9]/g,'');
    const targetSlot=String(protocol(lines[index])[4]||'').split(':')[0];
    const turnBoundary=tail.findIndex(event=>['upkeep','turn'].includes(protocol(event)[1]));
    const confirmedDrag=['roar','whirlwind'].includes(moveId)&&Boolean(targetSlot)&&
      tail.slice(0,turnBoundary<0?tail.length:turnBoundary).some(event=>{
        const e=protocol(event);return e[1]==='drag'&&String(e[2]||'').split(':')[0]===targetSlot;
      });
    const confirmedEffect = ['roar','whirlwind'].includes(moveId) ? confirmedDrag : tail.some(event => {
      const e = protocol(event), kind = e[1], side = actorSide(e[2]);
      if(kind==='-ability'&&['roleplay','skillswap'].includes(moveId)&&side===attacker)return true;
      if(kind==='-singlemove'&&moveId==='destinybond'&&side===attacker)return true;
      return (kind === '-status' && side === target) || (['-boost','-unboost','-start','-singleturn','-weather','-fieldstart','-sidestart','-transform','-clearallboost','-curestatus','-cureteam','-clearboost','-clearnegativeboost','-copyboost','-sethp','-activate','-heal','-nothing'].includes(kind) && (side === attacker || side === target || !side));
    });
    let outcome = failed ? 'fail' : missed ? 'miss' : immune ? 'immune' : protectedTarget ? 'protected' : 'hit';
    if (String(category).toLowerCase() === 'status' && outcome === 'hit' && !confirmedEffect) outcome = 'unconfirmed';
    const brokeScreen = tail.some(event => {
      const e = protocol(event);
      return e[1] === '-sideend' && actorSide(e[2]) === target && /^(?:move: )?(?:Reflect|Light Screen)$/i.test(e[3]||'');
    });
    const transformed=tail.some(event=>{const e=protocol(event);return e[1]==='-transform'&&actorSide(e[2])===attacker;});
    const presentHeal=moveId==='present'&&tail.some(event=>{
      const e=protocol(event);
      return e[1]==='-heal'&&e[2]===protocol(lines[index])[4]&&!e.slice(4).some(part=>part.startsWith('[from]'));
    });
    const ghostCurse=moveId==='curse'&&tail.some(event=>{const e=protocol(event);return e[1]==='-start'&&/^(?:move: )?Curse$/i.test(e[3]||'');});
    const damages=tail.filter(line=>protocol(line)[1]==='-damage');
    const targetToken=protocol(lines[index])[4],damage=damages.length===1&&protocol(damages[0]);
    const directDamageLine=damage&&damage[2]===targetToken&&damage.length===4?damages[0]:null;
    const effectiveness=tail.map(line=>protocol(line)[1]).find(kind=>kind==='-supereffective'||kind==='-resisted');
    return { charging, outcome, critical, confirmedEffect, directDamageLine,effectiveness, ...(transformed?{transformed:true}:{}), ...(brokeScreen?{brokeScreen:true}:{}), ...(ghostCurse?{ghostCurse:true}:{}), ...(presentHeal?{presentHeal:true}:{}) };
  }
  function doomDesireLands(lines,index,target){
    for(let next=index+1;next<lines.length;next++){
      const event=protocol(lines[next]),kind=event[1];
      if(['move','turn','upkeep'].includes(kind)||kind==='-end'&&/^(?:move: )?(?:Future Sight|Doom Desire)$/i.test(event[3]||''))return false;
      if(kind==='-miss'&&event[3]===target)return false;
      if(event[2]!==target)continue;
      if(kind==='-damage'&&event.slice(4).every(part=>!part.startsWith('[from]')||/Doom Desire/i.test(part)))return true;
      if((kind==='-activate'&&event.includes('[damage]')||kind==='-end')&&/^(?:move: )?Substitute$/i.test(event[3]||''))return true;
    }
    return false;
  }
  function isDirectMoveDamage(parts, move) {
    if (!move) return false;
    if (move.parts?.[2]===parts[2]) return false;
    const annotations = parts.slice(4).join('|');
    return !/\[(?:from|partiallytrapped|of)\]/i.test(annotations);
  }
  function confirmedMoveCue(line, currentMove) {
    const p = protocol(line), kind = p[1], side = actorSide(p[2]), cue = currentMove?.cue;
    const text = `${p[3] || ''} ${p.slice(4).join(' ')}`;
    if (cue === 'phase-blink' && kind === 'run' && p[2] === 'success' && currentMove.attacker) return { cue:'phase-blink', side:currentMove.attacker };
    if (!side) return null;
    if (kind === 'move' && /\[from\]\s*Metronome/i.test(p.slice(5).join(' '))) return { cue:'metronome-release', side:actorSide(p[2]) };
    if (cue === 'hypnosis-rings' && kind === '-status' && p[3] === 'slp') return { cue:'hypnosis-rings', side };
    if (cue === 'dream-drain') {
      if (kind === '-damage' && side !== currentMove.attacker && isDirectMoveDamage(p, currentMove)) return { cue:'dream-drain', side };
      if (kind === '-heal' && side === currentMove.attacker && /\[from\]\s*drain/i.test(text) && /\[of\]/i.test(text)) return { cue:'dream-return', side };
    }
    if (cue === 'afterimage' && kind === '-boost' && side === currentMove.attacker && p[3] === 'evasion') return { cue:'afterimage', side };
    if (cue === 'substitute-pop' && !currentMove.result?.sourcePlayback && kind === '-start' && /substitute/i.test(p[3] || '')) return { cue:'substitute-pop', side };
    if (cue === 'phase-blink' && (kind === 'switch' || kind === 'drag') && side === currentMove.attacker) return { cue:'phase-blink', side };
    if (cue === 'morph-shift' && !currentMove.result?.sourcePlayback && kind === '-transform') return { cue:'morph-shift', side };
    if (cue === 'hyperbeam-charge' && kind === '-prepare' && /hyper beam/i.test(text)) return { cue:'hyperbeam-charge', side };
    if (cue === 'hyperbeam-charge' && kind === '-mustrecharge') return { cue:'hyperbeam-recharge', side };
    if (cue === 'metronome-orbit' && kind === 'move') return { cue:'metronome-orbit', side:currentMove.attacker };
    return null;
  }
  function emitConfirmedMoveCue(result) {
    if (!result?.cue || !result.side) return;
    const point = spritePoint(result.side, .5, .48);
    if (state.reducedEffects) emitFx('flash', point.x, point.y, 0, 0, 140);
    else emitFx(result.cue, point.x, point.y, 0, -10, 520);
  }
  async function processEvents(events, nextSnapshot) {
    state.presenting=true;state.fastForward=false;document.body.classList.add('league-turn-playback');
    state.presentationSerial=(state.presentationSerial||0)+1;
    try{
    if (nextSnapshot?.id && state.eventBattleId !== nextSnapshot.id) {
      clearFxEffects();
      state.eventBattleId = nextSnapshot.id; state.eventLog = []; state.battleChoiceLocks = {};state.sourceMoveCharges={}; els.log.replaceChildren(); els.logCounter.textContent = '0 条记录';
      clearCosmeticEffects();state.activeCosmeticUids.clear();state.cosmeticBattleId=nextSnapshot.id;
      state.cinematicMoments = new Set();
      for (const activeSide of ['player', 'foe']) {
        clearProtectTimer(activeSide); tacticalStates[activeSide].clear();
        spriteFor(activeSide).classList.remove('volatile-seed', 'volatile-confusion', 'volatile-substitute', 'volatile-protect', 'volatile-preparing', 'volatile-ability');
        renderBoosts(activeSide, state.boosts[activeSide] || {});
      }
    }
    const lines = Array.isArray(events) ? events : []; let moveCard=null; let count = 0, currentMove = null, previousItemEvent = '', feedbackUntil=0; const damageHits = Object.create(null), pendingImpact = Object.create(null);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]; if (typeof line !== 'string') continue;
      if(state.fastForward){const text=formatEvent(line);if(text){setMessage(text);recordEvent(text);}count++;continue;}
      const p = protocol(line), kind = p[1], side = actorSide(p[2]), text = formatEvent(line);
      if(kind==='move'){
        if(moveCard)await finishMoveCard(moveCard);
        const remaining=feedbackUntil-performance.now();
        if(remaining>0)await waitReal(remaining);
        moveCard=null;
      }
      annotateMove(moveCard,p);
      const directImpact=kind==='-damage'&&side&&isDirectMoveDamage(p,currentMove);
      if(!directImpact)window.KantoAudio?.event(line,i,lines,true);
      const statusAnimation=statusAnimationForEvent(p);
      const bondEffect=nextSnapshot?.bondEffect;
      if(bondEffect&&((kind==='-miss'&&bondEffect.type==='dodge')||(kind==='-crit'&&bondEffect.type==='critical'&&currentMove?.attacker==='player'))){
        const partner=(state.world?.队伍||[]).find(mon=>mon.uid===bondEffect.uid),point=spritePoint('player',.5,.48);
        if(partner){
          showBattleMoment(`bond-${bondEffect.type}-${nextSnapshot.id}-${nextSnapshot.seq}`,bondEffect.type==='dodge'?'默契闪避':'心意相通 · 要害',`${partner.昵称||'伙伴'}与你的呼吸合拍。`,'#d4b574');
          if(!state.reducedEffects){emitFx(bondEffect.type==='dodge'?'bond-dodge':'bond-halo',point.x,point.y,0,0,480);for(let n=0;n<4;n++)emitFx('bond-particle',point.x,point.y,Math.cos(n*Math.PI/2)*45,Math.sin(n*Math.PI/2)*30,430,n*35);}
        }
      }
      emitConfirmedMoveCue(confirmedMoveCue(line, currentMove));
      const itemCue = heldItemCue(line, previousItemEvent);
      previousItemEvent = kind === '-enditem' ? line : kind === '-clearnegativeboost' ? '' : '';
      if (itemCue && !state.reducedEffects) {
        const point = spritePoint(itemCue.side, .5, .4);
        if (itemCue.cue === 'shell-bell-drain' && itemCue.sourceSide) {
          const origin = spritePoint(itemCue.sourceSide, .5, .45), vector = arenaVector(origin, point, .8);
          emitFx(itemCue.cue, origin.x, origin.y, vector.dx, vector.dy, 460);
          emitFx('item-heal-glow', point.x, point.y, 0, -18, 430, 180);
        } else emitFx(itemCue.cue, point.x, point.y, 0, -18, itemCue.cue === 'herb-cleanse' ? 500 : 440);
      }
      if (kind === '-damage' && side) markLowHpMoment(side, p[3]);
      if (kind === 'faint' || kind === 'switch' || kind === 'drag') {
        markLastPokemonMoment(side,nextSnapshot);
        if(state.sourceMoveCharges)delete state.sourceMoveCharges[p[2]];
      }
      if ((kind === 'switch' || kind === 'drag') && actorSide(p[2])==='player') playCosmeticEntry(p[2],nextSnapshot);
      if (kind === 'win' || kind === 'tie') {markBattleOutcome(line, nextSnapshot);playCosmeticOutcome(nextSnapshot);}
      if (kind === 'capture') await animateCapture(p, nextSnapshot);
      if (kind === 'run') await animateRun(p, nextSnapshot);
      if (kind === '-weather') setWeather(p[2]);
      if (kind === '-boost' || kind === '-unboost') applyBoostEvent(p);
      if (kind === '-status' && side) setCondition(side === 'player' ? els.playerCondition : els.foeCondition, p[3]);
      if (kind === '-curestatus' && side) setCondition(side === 'player' ? els.playerCondition : els.foeCondition, '');
      if (kind === '-cureteam') { setCondition(els.playerCondition, ''); setCondition(els.foeCondition, ''); }
      if (kind === '-start' || kind === '-end') {
        const detail = String(p[3] || '').toLowerCase(), active = kind === '-start';
        const point = side ? spritePoint(side, .52, .5) : { x: .5, y: .5 }, x = point.x, y = point.y;
        if (side && /leech seed/.test(detail)) { showVolatile(side, 'seed', active); emitFx(active ? 'seed-vine' : 'impact-ring', x, y, 0, 0, 500); }
        else if (side && /confusion/.test(detail)) { showVolatile(side, 'confusion', active); if(!active)emitFx('activate-spark', x, y, 0, 0, 480); }
        else if (side && /substitute/.test(detail)) {
          showVolatile(side, 'substitute', active);
          const mon=activeMonAt(state.battle?.sides?.[side==='player'?0:1],actorSlot(p[2]));
          if(mon){
            const volatiles=(mon.volatiles||[]).filter(id=>id!=='substitute');
            if(active)volatiles.push('substitute');
            setSprite(actorSprite(p[2],side),{...mon,volatiles},side==='player');
          }
          if(!active||currentMove?.id!=='substitute')emitFx(active?'substitute-pop':'substitute-break',x,y,0,0,480);
        }
        else if (side && /protect/.test(detail)) { showVolatile(side, 'protect', active); if (!active) emitFx('immune-ring', x, y, 0, 0, 480); }
      }
      if (kind === '-singleturn' && /protect/i.test(p[3] || '')) { const point = side ? spritePoint(side) : { x: .5, y: .5 }; showVolatile(side, 'protect', true); emitFx('protect-shield', point.x, point.y, 0, 0, 460); }
      if (kind === '-activate') {
        if (/protect/i.test(p[3] || '')) showVolatile(side, 'protect', true);
        else if (side&&!statusAnimation) { const point = spritePoint(side); emitFx('activate-spark', point.x, point.y, 0, -20, 450); }
      }
      if (kind === '-ability' && side) { const point = spritePoint(side); showVolatile(side, 'ability', true); emitFx('ability-aura', point.x, point.y, 0, 0, 600); scheduleFxCleanup(() => showVolatile(side, 'ability', false), 900 / state.animationSpeed); }
      if (kind === '-prepare' && side) { const point = spritePoint(side); showVolatile(side, 'preparing', true); if (currentMove?.id !== 'hyperbeam') emitFx('charge-glow', point.x, point.y, 0, 0, 620); }
      if (kind === '-immune' && side) { const point = spritePoint(side); emitFx('immune-ring', point.x, point.y, 0, 0, 480); }
      if (kind === '-crit' && side) pendingImpact[p[2]] = { ...(pendingImpact[p[2]] || {}), critical: true };
      if ((kind === '-supereffective' || kind === '-resisted') && side) pendingImpact[p[2]] = { ...(pendingImpact[p[2]] || {}), effectiveness: kind };
      if (kind === '-miss') { const targetSide = actorSide(p[3]); if (targetSide) { const point = spritePoint(targetSide); emitFx('speed-streak', point.x, point.y, targetSide === 'foe' ? -24 : 24, -8, 260); } }
      if (text) { setMessage(text); recordEvent(text); }
      if(side&&statusAnimation)await animateStatus(p[2],side,statusAnimation);
      if(kind==='-end'&&side&&/^(?:move: )?Doom Desire$/i.test(p[3]||'')&&doomDesireLands(lines,i,p[2])){
        const actor=side==='player'?'p2a':'p1a',parts=['','move',actor,'Doom Desire',p[2]];
        const result={sourceMoveTurn:2};
        currentMove={id:'doomdesire',type:'steel',category:'Physical',attacker:actorSide(actor),parts,result};
        damageHits[p[2]]=0;
        await animateMove(parts,true,result);
      }
      if (kind === 'move') {
        const facts=nextSnapshot?.moveAnimation?.[i];
        if(side==='player')playCosmeticMove(p[2],nextSnapshot);
        if(!nativeMode)moveCard=showMoveBanner(p,facts);
        const resolvedMove = facts?.customMove || canonicalMove(p[3]);
        currentMove = { id: String(resolvedMove?.id || p[3]).toLowerCase().replace(/[^a-z0-9]/g, ''), cue:globalThis.KantoBattleFx?.resolve(resolvedMove)?.cue || null, type: String(resolvedMove?.type || '').toLowerCase(), category:resolvedMove?.category || '', attacker: side, attackerSlot:actorSlot(p[2]), name: p[3] };
        if (side) showVolatile(side, 'preparing', false);
        const targetSide = actorSide(p[4]) || (side === 'player' ? 'foe' : 'player');
        const choiceLock = choiceBandLockMessage(line, nextSnapshot);
        if (choiceLock && state.battleChoiceLocks?.[side] !== choiceLock.moveId) {
          state.battleChoiceLocks ||= {}; state.battleChoiceLocks[side] = choiceLock.moveId;
          setMessage(choiceLock.text); recordEvent(choiceLock.text);
        } else if (!choiceLock && state.battleChoiceLocks) delete state.battleChoiceLocks[side];
        damageHits[p[4]]=0;
        const moveResult = inspectMoveResult(lines, i, side, targetSide, resolvedMove?.category);
        if(facts?.customMove)moveResult.customMove=facts.customMove;
        let moveCuePlayed=false;
        const soundMoveId=currentMove.id;
        moveResult.playMoveCue=()=>{
          if(moveCuePlayed||state.fastForward)return;
          moveCuePlayed=true;
          window.KantoAudio?.moveCue?.(soundMoveId);
        };
        if(typeof facts?.weather==='string')moveResult.sourceWeather=({sunnyday:1,raindance:2,sandstorm:3,hail:4})[facts.weather]??0;
        if(Number.isInteger(facts?.combo))moveResult.sourceCombo=facts.combo;
        if(Number.isFinite(facts?.power))moveResult.sourcePower=facts.power;
        if(Number.isFinite(facts?.damage))moveResult.sourceDamage=facts.damage;
        if(Number.isInteger(facts?.hp))moveResult.sourceHp=facts.hp;
        if(Number.isInteger(facts?.maxhp))moveResult.sourceMaxHp=facts.maxhp;
        if(Number.isInteger(facts?.terrain))moveResult.sourceTerrain=facts.terrain;
        if(Number.isInteger(facts?.crySpecies))moveResult.sourceCrySpecies=facts.crySpecies;
        if(Number.isInteger(facts?.cryDisplaySpecies))moveResult.sourceCryDisplaySpecies=facts.cryDisplaySpecies;
        if(currentMove.id==='present')moveResult.sourceHealing=Boolean(moveResult.presentHeal);
        const sourceSide=state.battle?.sides?.[side==='player'?0:1];
        const sourceActor=sourceSide?activeMonAt(sourceSide,actorSlot(p[2])):null;
        if(Number.isInteger(sourceActor?.friendship))moveResult.friendship=sourceActor.friendship;
        if((currentMove.id==='transform'&&moveResult.transformed&&sourceActor)||currentMove.id==='roleplay'){
          const copy=activeMonAt(state.battle?.sides?.[targetSide==='player'?0:1],actorSlot(p[4]));
          if(copy){
            if(currentMove.id==='roleplay')moveResult.copiedMon=copy;
            else moveResult.transformedMon={...sourceActor,appearanceId:copy.appearanceId||copy.id};
          }
        }
        const charged=state.sourceMoveCharges?.[p[2]]===currentMove.id;
        state.sourceMoveCharges||={};
        if(moveResult.charging){moveResult.sourceMoveTurn=0;state.sourceMoveCharges[p[2]]=currentMove.id;}
        else if(charged||resolvedMove?.flags?.charge||currentMove.id==='bide'){
          moveResult.sourceMoveTurn=1;delete state.sourceMoveCharges[p[2]];
        }else if(currentMove.id==='curse')moveResult.sourceMoveTurn=moveResult.ghostCurse?0:1;
        else if(currentMove.id==='doomdesire')moveResult.sourceMoveTurn=0;
        else if(currentMove.id==='brickbreak')moveResult.sourceMoveTurn=moveResult.brokeScreen?1:0;
        else if(['spitup','swallow'].includes(currentMove.id)&&Number.isInteger(sourceActor?.stockpileLayers)){
          moveResult.sourceMoveTurn=sourceActor.stockpileLayers;
          if(currentMove.id==='spitup')moveResult.sourcePower=100*sourceActor.stockpileLayers;
        }else if(resolvedMove?.multihit)moveResult.sourceMoveTurn=0;
        currentMove.parts=p;currentMove.result=moveResult;currentMove.multiHit=Boolean(resolvedMove?.multihit);

        pendingImpact[p[4]] = {};
        // A confirmed single-target hit can show the real HP change on contact.
        // Leave spread, substitute and multi-hit sequences to protocol playback.
        if(moveResult.directDamageLine&&!currentMove.multiHit&&moveResult.outcome==='hit'){
          moveResult.onContact=()=>{
            applyHpEvent(moveResult.directDamageLine);
            window.KantoAudio?.impact?.(moveResult.effectiveness,0);
            moveResult.contactShown=true;
          };
        }
        if(!state.reducedEffects&&!state.fastForward&&['scratch','tackle','pound','quickattack'].includes(currentMove.id)){
          const actor=actorSprite(p[2],side),dir=side==='player'?1:-1;
          actor?.animate?.([{rotate:'0deg'},{rotate:(-dir*5)+'deg',offset:.42},
            {rotate:(dir*3)+'deg',offset:.76},{rotate:'0deg'}],
            {duration:250/state.animationSpeed,easing:'ease-in-out'});
        }
        if (moveResult.outcome !== 'fail') { await wait(nativeMode ? 40 : 75); await animateMove(p, !moveResult.charging&&moveResult.outcome === 'hit', moveResult); }
        else moveResult.playMoveCue();
      }
      if(kind==='-transform'&&side&&currentMove?.result?.transformedMon)setSprite(actorSprite(p[2],side),currentMove.result.transformedMon,side==='player');
      if(kind==='-damage'&&side&&currentMove?.multiHit&&isDirectMoveDamage(p,currentMove)&&(damageHits[p[2]]||0)>0){
        const parts=[...currentMove.parts];parts[4]=p[2];
        const repeat={...currentMove.result,sourceImpact:null,sourceMoveTurn:damageHits[p[2]],critical:Boolean(pendingImpact[p[2]]?.critical)};
        await animateMove(parts,true,repeat);currentMove.result.sourceImpact=repeat.sourceImpact;
      }
      if(currentMove?.multiHit && directImpact)currentMove.hitTotals ||= {};
      const contactShown=currentMove?.result?.contactShown&&line===currentMove.result.directDamageLine;
      if(!contactShown)applyHpEvent(line, directImpact && currentMove?.hitTotals);
      if (kind === '-damage' && side) {
        const directHit = isDirectMoveDamage(p, currentMove);
        if (directHit) {
          const heldBoost = heldTypeBoostCue(currentMove, nextSnapshot);
          if (heldBoost && currentMove && !currentMove.heldBoostShown) {
            currentMove.heldBoostShown = true;
            const boostText = `${activeMon(nextSnapshot?.sides?.[heldBoost.side === 'player' ? 0 : 1])?.name || '宝可梦'}的${heldBoost.label}强化了这次${heldBoost.type}属性攻击。`;
            setMessage(boostText); recordEvent(boostText);
            if (!state.reducedEffects) { const point = spritePoint(heldBoost.side, .5, .4); emitFx('held-item-boost', point.x, point.y, 0, -18, 420); }
          }
          const sprite=actorSprite(p[2],side),point=arenaPoint(sprite,.5,.54);
          const hitKey=p[2],hitIndex=damageHits[hitKey]||0;damageHits[hitKey]=hitIndex+1;
          if(!currentMove.auraResponded&&!state.reducedEffects&&!state.fastForward){
            currentMove.auraResponded=true;
            state.cosmeticAuras.get(currentMove.attacker+':'+currentMove.attackerSlot+':aura')?.react?.('strike');
          }
          if(!hitIndex&&!state.reducedEffects&&!state.fastForward)state.cosmeticAuras.get(side+':'+actorSlot(p[2])+':aura')?.react?.('guard');
          const impact=pendingImpact[p[2]]||{},sourceImpact=currentMove.result?.sourceImpact===p[2];
          if(!contactShown)window.KantoAudio?.impact?.(impact.effectiveness,hitIndex);
          if(!sourceImpact&&!state.reducedEffects&&!state.fastForward&&sprite?.animate){
            sprite.animate([{filter:'brightness(1.5)'},{filter:'brightness(1)'}],
              {duration:Math.max(110,185/state.animationSpeed),easing:'ease-out'});
          }
          damageHitFx(side,hitIndex,sprite,{critical:impact.critical,power:currentMove.result?.customMove?.power??canonicalMove(currentMove.id)?.power,sourceImpact});
          if(!state.camera&&(impact.critical||impact.effectiveness==='-supereffective'))impactCamera(impact.critical?'critical':'super',side,point);
          if (impact.critical) for (let n = 0; n < (state.reducedEffects ? 1 : 4); n++) emitFx('hit-star', point.x, point.y, Math.cos(n * Math.PI / 2) * 26, Math.sin(n * Math.PI / 2) * 20, 280, n * 30);
          if (impact.effectiveness === '-supereffective') emitFx('impact-ring', point.x, point.y, 0, 0, 430);
          if (impact.effectiveness === '-resisted') emitFx('immune-ring', point.x, point.y, 0, 0, 430);
          delete pendingImpact[p[2]];
          if (!sourceImpact && !state.reducedEffects && currentMove.type === 'water' && currentMove.attacker !== side) emitFx('water-impact', point.x, point.y, 0, 0, 380, hitIndex * 40);
        }
      }
      if (kind === '-heal' && side && !itemCue) {
        const point=arenaPoint(actorSprite(p[2],side),.5,.45);
        if(!state.reducedEffects&&p.some(part=>part.startsWith('[from] ability: '))){
          emitFx('ability-aura',point.x,point.y,0,0,480);
        }
        const donor=p.find(part=>part.startsWith('[of] '))?.slice(5);
        if(currentMove?.result?.customMove && !state.reducedEffects && p.includes('[from] drain') && actorSide(donor)){
          const origin=arenaPoint(actorSprite(donor,actorSide(donor)),.5,.45);
          const path=arenaVector(origin,point,1);
          for(let n=0;n<4;n++)emitFx('workshop-drain',origin.x,origin.y+(n-1.5)*.018,path.dx,path.dy,450,n*48);
          emitFx('heal-sparkle',point.x,point.y,0,-20,550,340);
          await wait(380);
        }else emitFx('heal-sparkle',point.x,point.y,0,-20,550);
      }
      if (kind === 'turn') {
        renderTurnLabel(Number(p[2])||state.battle?.turn||1,state.battle);
        for (const activeSide of ['player', 'foe']) {
          clearProtectTimer(activeSide); tacticalStates[activeSide].delete('protect'); spriteFor(activeSide).classList.remove('volatile-protect');
          renderBoosts(activeSide, state.boosts[activeSide] || {});
        }
      }
      if(nativeMode&&['-damage','-heal','-status','-boost','-unboost','-miss','-fail','-immune','-prepare','cant'].includes(kind)){
        // Hold once for the move's result. HP, hit effects and text settle together.
        feedbackUntil=performance.now()+170/state.animationSpeed;
      }else if(!nativeMode&&text&&kind!=='move')await wait(85);
      if (kind === 'faint' && side) {
        const sprite = actorSprite(p[2], side);
        sprite.classList.add('faint-out');
        await wait(360);
        sprite.hidden = true;
      }
      if (kind === 'switch' || kind === 'drag') {
        const side = actorSide(p[2]), species = speciesByEnglish(p[3]), party = nextSnapshot?.sides?.[side === 'player' ? 0 : 1];
        const finalMon = nextSnapshot?.doubleBattle ? activeMonAt(party, actorSlot(p[2])) : activeMon(party);
        if (side && state.battleChoiceLocks) delete state.battleChoiceLocks[side];
        const mon = finalMon && (!species || Number(finalMon.id) === Number(species.id)) ? finalMon : species ? { id: species.id, appearanceId: species.id, name: species.name, level: Number((p[3] || '').match(/L(\d+)/)?.[1]) || 5 } : null;
        if (mon && side) {
          clearProtectTimer(side);
          const img = actorSprite(p[2], side);
          img.classList.remove('volatile-seed', 'volatile-confusion', 'volatile-substitute', 'volatile-protect', 'volatile-preparing', 'volatile-ability');
          tacticalStates[side].clear();
          renderBoosts(side, state.boosts[side] || {});
          await animateSwitch(side, mon, kind, img);
          playShinyEntry(p[2], nextSnapshot, p[3]);
        }
      }
      count++;
    }
    if(moveCard)await finishMoveCard(moveCard);
    const remaining=feedbackUntil-performance.now();
    if(remaining>0)await waitReal(remaining);
    els.counter.textContent = count ? `${count} 条战斗记录` : '';
    if(lines.length)playRoundReaction(nextSnapshot,lines);
    }finally{
      const skipped=state.fastForward;state.presenting=false;state.fastForward=false;document.body.classList.remove('league-turn-playback');
      for(const finish of [...presentationWaiters])finish();
      if(skipped){clearBattleCinematic();clearFxEffects();els.stage.classList.remove('damage-impact','quake-stage','shake-stage');for(const side of ['player','foe']){const sprite=spriteFor(side);sprite.classList.remove('capture-absorb','capture-release','lunge-vector','hit-flash','enter-in','recall-out','faint-out');sprite.style.removeProperty('animation-duration');}}
    }
  }
  let worldRefresh=null;
  function flushMvuRefresh() {
    if(state.busy||!state.mvuRefreshPending)return;
    state.mvuRefreshPending=false;
    refreshMvu().catch(error=>showPersistentError(error.message,()=>refreshMvu()));
  }
  async function refreshMvu(preferredBattle = undefined) {
    if(!worldRefresh)worldRefresh=api('/api/mvu').finally(()=>{worldRefresh=null;});
    const data = await worldRefresh; applyWorld(data, preferredBattle);
    els.connection.textContent = useBridge ? '旅程记录已连接' : '旅程记录已读取'; els.connectionWrap.classList.add('ready');
    return data;
  }
  function restoreActiveBattle(snapshot = state.battle) {
    setBattleFocus(true);
    if (snapshot && Array.isArray(snapshot.sides)) {
      renderBattle(snapshot);
      showBattleEntrance(snapshot);
      setMessage('战斗已恢复，请选择下一步行动。');
      return true;
    }
    setMessage('人物卡标记本轮战斗进行中，但没有返回可恢复的战斗状态。请重新读取人物卡。');
    return false;
  }
  async function beginBattle() {
    if(battleStatus()==='pending'&&(state.battleLineup?.blockedReason||state.battlePreview?.blockedReason))return toast(state.battleLineup?.blockedReason||state.battlePreview.blockedReason);
    if (stageMode && useBridge && !battleOverlay) {
      if (!state.busy && ['pending', 'active'].includes(battleStatus())) sendBridgeMessage({ type: 'open-battle' });
      return;
    }
    if (state.busy || battleStatus() !== 'pending' || getParty().length === 0 || (!battleOverlay && isOpeningPreparation() && !hasStarterChoice())) return;
    if(state.battleSettings?.battleMode==='doubles'&&doubleBattleReason())return toast(doubleBattleReason());
    if (battleStatus() === 'pending') state.battleBaseline = getParty().map(mon => ({ uid: mon.uid, 闪光:mon.闪光===true, 图鉴编号: mon.图鉴编号, 昵称: mon.昵称, 等级: mon.等级, 经验: mon.经验 }));
    setBattleFocus(true); state.busy = true; renderRoundControls(); setMessage('正在载入人物卡遭遇…');
    try {
      const snapshot = await api('/api/battle', { method: 'POST', body: '{}' });
      if (!snapshot || !Array.isArray(snapshot.sides)) throw new Error('本轮战斗没有返回有效状态。');
      state.battle = snapshot; await refreshPresentation(); renderStoryScene(); renderBattle(snapshot); showBattleEntrance(snapshot);
      if (Array.isArray(snapshot.events) && snapshot.events.length) { try { await processEvents(snapshot.events, snapshot); } catch (error) { console.warn('Battle presentation failed:', error); } }
      else {
        [els.playerSprite, els.foeSprite].forEach(sprite => { sprite.classList.add('enter-in'); });
        setMessage('野生宝可梦出现了！准备战斗！'); recordEvent('遭遇开始，双方宝可梦登场！'); await wait(380);
      }
      await refreshMvu(snapshot);
      if (!snapshot.events?.length) setMessage('本轮战斗开始。请选择行动。');
    } catch (error) { showPersistentError(error.message || '无法开始本轮战斗。', () => beginBattle()); setMessage('本轮战斗尚未开始。可使用上方重试按钮。'); }
    finally { state.busy = false; renderWorld(); }
  }
  async function requestBattleDialogue(snapshot,text) {
    if(!snapshot.deferredDialogue)return;
    if(state.battleSettings.battleText===false&&state.battleSettings.battleVoice!==true&&!snapshot.aiDecisions)return;
    const controller=new AbortController();
    const abort=()=>controller.abort();bootstrapAbort.signal?.addEventListener('abort',abort,{once:true});
    try{
      const reply=await api('/api/battle-dialogue',{method:'POST',signal:controller.signal,body:JSON.stringify({battleId:snapshot.id,seq:snapshot.seq,battleTurn:snapshot.turn,turn:snapshot.storyTurn,textVersion:snapshot.textVersion,...(text?{text}:{})})});
      if(controller.signal.aborted||state.busy||reply?.stale||state.battle?.id!==snapshot.id||state.battle.seq!==snapshot.seq||state.battle.storyTurn!==snapshot.storyTurn||state.battle.textVersion!==snapshot.textVersion)return;
      const line=reply.lastOpponentDecision?.speech;
      if(line && line.battleId===snapshot.id && line.seq===snapshot.seq && line.storyTurn===snapshot.storyTurn && line.textVersion===snapshot.textVersion){
        presentBattleLine(snapshot,'ai',line);
      }
      state.battle={...state.battle,lastOpponentDecision:reply.lastOpponentDecision,aiInputChars:reply.aiInputChars};
      renderBattle(state.battle);
    }catch{/* Dialogue failure never changes the committed battle. */}
    finally{bootstrapAbort.signal?.removeEventListener('abort',abort);}
  }
  async function takeAction(choice) {
    if (!state.battle || state.battle.ended || state.busy) return false;
    const opponentText=$('battleOpponentText');
    const text=(state.battle.aiDialogueEnabled??state.battle.difficulty==='ai')?[...String(opponentText?.value||'').trim()].slice(0,80).join(''):'';
    sendBridgeMessage({type:'battle-voice-stop'});
    stopOpeningVoice();
    let accepted=false,localCommitted=false;
    state.importantBattleController?.dismiss?.();
    clearBattleCinematic();
    state.busy = true; els.switchTray.hidden = true; renderActions(state.battle);
    const description = describeBattleChoice(choice),modelThinking=state.battle.aiDecisions??state.world?.设置?.对手难度==='ai';
    setMessage(text?`你：「${text}」`:`已提交：${description}。`);
    els.actionTitle.textContent = '回合处理中'; els.actionHint.textContent = modelThinking?'模型超时会自动改用本地战术，不等待剧情变量结算。':'战斗内即时计算；本场结束后统一写回 MVU。';
    try {
      const snapshot = await api('/api/action', { method: 'POST', body: JSON.stringify({ battleId: state.battle.id, choice, seq: state.battle.seq,...(text?{text}:{}) }) });
      if (!snapshot || !Array.isArray(snapshot.sides)) throw new Error('战斗服务没有返回有效状态。');
      accepted=true;
      if(opponentText&&snapshot.playerTextConsumed!==false)opponentText.value='';
      if(text)$('battleOpponentTalk').open=true;
      const wasForcedSwitch = needsReplacement(state.battle);
      if(text&&snapshot.playerTextConsumed!==false)recordEvent(`你：「${text}」`);
      try { await processEvents(snapshot.events, snapshot); } catch (error) { console.warn('Battle presentation failed:', error); }
      state.battle = snapshot; state.selectedBattleItem = null;
      if(nativeMode&&!needsReplacement(snapshot))state.battleActionTab=snapshot.doubleBattle?'moves':'main';
      localCommitted=snapshot.settlement==='battle-local'&&Boolean(snapshot.localState)&&!snapshot.ended;
      if(localCommitted)Object.assign(state.world,snapshot.localState);
      else{renderBattle(snapshot);await refreshMvu(snapshot);}
      void requestBattleDialogue(snapshot,text);
      if (needsReplacement(snapshot) && !snapshot.ended) { els.switchTray.hidden = snapshot.doubleBattle; setMessage('请选择一只未倒下的同行宝可梦上场。'); }
    } catch (error) {
      const reload = async () => { await refreshMvu(); renderBattle(state.battle); setMessage('已读取最新战况，请重新选择行动。'); };
      if (['STALE_ACTION', 'STALE_TURN'].includes(error.code)) {
        try { await reload(); toast('战况已更新，请重新选择行动。'); }
        catch (refreshError) { showPersistentError(refreshError.message, reload); }
      } else {
        showPersistentError(error.message || '行动失败，请重试。', reload);
        setMessage('请重新读取战况后选择行动。');
      }
    }
    finally { state.busy = false; renderWorld({battleSnapshot:localCommitted}); }
    return accepted;
  }
  async function nextRound() {
    if (embedded || state.busy || battleStatus() !== 'finished') return;
    state.busy = true; renderRoundControls();
    try { const data = await api('/api/next', { method: 'POST', body: '{}' }); state.battle = null; applyWorld(data); setMessage('下一轮遭遇已载入。'); }
    catch (error) { showPersistentError(error.message || '无法推进到下一轮。', () => nextRound()); }
    finally { state.busy = false; renderWorld(); }
  }
  async function returnToStage() {
    if (!(stageMode || battleOverlay)) return;
    if (embedded && battleOverlay) {
      // Leaving this surface pauses the view, not the authoritative battle.
      sendBridgeMessage({ type: 'stage-return' });
      return;
    }
    if (battleStatus() !== 'finished') return;
    clearFxEffects();clearCosmeticEffects();clearShinyEntries();stopImportantBattlePresentation();state.camera?.stop();state.camera=null;state.activeCosmeticUids.clear();
    await refreshPresentation(); document.body.classList.remove('mvu-open'); setBattleFocus(false); renderWorld();
    els.storyScene.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function requestStageControl(type) {
    if (!(stageMode || battleOverlay && type === 'stage-return') || !embedded || !bridgeNonce || !['stage-advance', 'stage-return'].includes(type)) return;
    sendBridgeMessage({ type });
  }
  function renderActionsOnEmpty(text) {
    els.moves.replaceChildren(); const empty = document.createElement('div'); empty.className = 'empty-actions'; empty.textContent = text; els.moves.appendChild(empty);
  }
  function onDexSearch() { if (state.dex) renderDex(); }
  function showMvuPanel() {
    if (stageMode && useBridge) {
      try { sendBridgeMessage({ type: 'open-roster', tab: 'party' }); }
      catch (error) { showPersistentError(error.message, () => showMvuPanel()); }
      return;
    }
    document.body.classList.add('mvu-open');
    $('mvuPanel').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function backToStory() {
    document.body.classList.remove('mvu-open');
    els.storyScene.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function returnFromShop() {
    if (embedded && (stageMode || rosterMode)) { sendBridgeMessage({ type: 'stage-return' }); return; }
    backToStory();
  }
  els.dexSearch.addEventListener('input', onDexSearch);
  if(embedded&&nativeMode)document.body.addEventListener('click',event=>{
    const control=event.target.closest?.('button,summary,[role=button]');
    if(!control||control.disabled||control.getAttribute('aria-disabled')==='true'||!event.isTrusted||state.muted)return;
    let cue=control.dataset.kantoSound||(control.hasAttribute('aria-pressed')?'toggle':'confirm');
    if(control.closest('.action-card')){
      if(cue==='cancel'||control.matches('[data-prev],#battleItemCancel'))cue='battleback';
      else if(control.matches('[data-field="target"],[data-field="item-target"]'))cue='battletarget';
      else if(control.matches('.move-button,[data-confirm],#battleItemUse,#runButton'))cue='battlelock';
      else cue='battlepage';
    }
    sendBridgeMessage({type:'ui-cue',cue});
  },true);
  els.start.addEventListener('click', beginBattle); els.next.addEventListener('click', nextRound);
  els.focusHeader.addEventListener('click', () => setBattleFocus(!state.battleFocus));
  els.focusBattle.addEventListener('click', () => setBattleFocus(!state.battleFocus));
  els.returnStage.addEventListener('click', returnToStage);
  els.backStory.addEventListener('click', () => { requestStageControl('stage-return'); backToStory(); });
  $('sceneDialogue').addEventListener('click', () => requestStageControl('stage-advance'));
  els.showMvu.addEventListener('click', showMvuPanel);
  els.hudTabs.addEventListener('click', event => {
    const button = event.target.closest('[data-hud-tab]');
    if (button) selectHudTab(button.dataset.hudTab);
  });
  els.retry.addEventListener('click', () => { if (state.retryAction) state.retryAction(); });
  els.downloadMvu.addEventListener('click', downloadWorldJson);
  els.mvuJson.parentElement?.addEventListener('toggle', renderMvuJson);
  els.heal.addEventListener('click', () => useService('/api/heal', {}, currentNodeId()==='pallet'?'大木博士照看过了，同行伙伴已恢复。':'同行队伍已在宝可梦中心恢复。'));
  els.shopCount.addEventListener('change',renderShop);
  els.buyPotion.addEventListener('click', () => useService('/api/shop', { item: 'potion', count: 1 }, '已购买伤药，花费 ₽300。'));
  els.buyBall.addEventListener('click', () => useService('/api/shop', { item: 'pokeball', count: 1 }, '已购买精灵球，花费 ₽200。'));
  els.switch.addEventListener('click', () => { if (state.battle?.request?.switches?.length) els.switchTray.hidden = !els.switchTray.hidden; });
  els.battleCommandBar.addEventListener('click', event => {
    const button = event.target.closest('[data-battle-tab]');
    if (button && !button.disabled) setBattleActionTab(button.dataset.battleTab);
  });
  els.battleItemUse.addEventListener('click', confirmBattleItem);
  els.battleItemCancel.addEventListener('click', () => { state.selectedBattleItem = null; if (state.battle) renderActions(state.battle); });
  els.run.addEventListener('click', () => takeAction('run'));
  els.sound.addEventListener('click', () => { state.muted = !state.muted; if(state.muted){stopLocalClip();sendBridgeMessage({type:'battle-voice-stop'});} window.KantoAudio?.effects(!state.muted); els.sound.setAttribute('aria-pressed', String(state.muted)); els.soundLabel.textContent = state.muted ? '音效 关' : '音效 开'; if(nativeMode&&embedded)sendBridgeMessage({type:'presentation-change',effects:!state.muted}); });
  $('musicToggle').addEventListener('click', () => {
    if (state.musicManaged) return;
    const enabled = window.KantoAudio?.toggleMusic();
    if (embedded && typeof enabled === 'boolean') sendBridgeMessage({ type: 'music-change', enabled });
  });
  els.musicResume?.addEventListener('click', async () => {
    const audio = window.KantoAudio;
    if (!audio || state.musicManaged) return;
    if (audio.status().needsGesture) await audio.resumeMusic();
    else {
      const enabled = audio.toggleMusic();
      if (enabled) void audio.resumeMusic();
      if (embedded) sendBridgeMessage({type:'music-change', enabled});
    }
    syncBattleMusicButton();
  });
  window.KantoAudio?.watchState?.(syncBattleMusicButton);
  els.speed.addEventListener('change', () => setAnimationSpeed(els.speed.value));
  els.speedAction?.addEventListener('change', () => setAnimationSpeed(els.speedAction.value));
  els.shopReturn?.addEventListener('click', returnFromShop);
  els.reduceEffects.addEventListener('change', () => { state.reducedEffects = els.reduceEffects.checked; document.body.classList.toggle('reduce-effects', state.reducedEffects); if(state.reducedEffects){clearCosmeticEffects();clearShinyEntries();} state.camera?.configure({speed:state.animationSpeed,reduced:state.reducedEffects}); if(nativeMode&&embedded)sendBridgeMessage({type:'presentation-change',reducedEffects:state.reducedEffects}); });
  for(const key of ['battleText','battleVoice'])$(key).addEventListener('change',event=>updateBattleSetting(key,event.target.checked));
  $('voiceLanguage')?.addEventListener('change',e=>updateBattleSetting('voiceLanguage',e.target.value));
  els.difficulty?.addEventListener('change',()=>updateBattleSetting('difficulty',els.difficulty.value));
  els.bossTier?.addEventListener('change',()=>updateBattleSetting('bossTier',els.bossTier.value));
  els.battleMode?.addEventListener('change',()=>updateBattleSetting('battleMode',els.battleMode.value));
  els.battleRules?.addEventListener('change',()=>updateBattleSetting('battleRules',els.battleRules.value));
  els.cosmeticDisclosure?.addEventListener('toggle',()=>{
    if(els.cosmeticDisclosure.open){state.cosmeticRenderKey='';renderCosmetics();}
    else els.cosmeticPanel?.__cosmeticPreviewStop?.();
  });
  document.addEventListener('keydown', event => {
    if (event.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '')) { event.preventDefault(); els.dexSearch.focus(); }
    if (event.key !== 'Escape'||event.isComposing)return;
    if(nativeMode&&battleOverlay){
      event.preventDefault();event.stopImmediatePropagation();
      if(document.activeElement?.matches('input,textarea,select'))document.activeElement.blur();
      else if(!state.busy&&!state.battle?.ended){
        const previous=els.moves.querySelector('.doubles-game-controls [data-back]:not(:disabled)');
        if(state.battleActionTab==='guide')setBattleActionTab('moves');
        else if(previous){sendBridgeMessage({type:'ui-cue',cue:'cancel'});previous.click();}
        else if(state.battleActionTab!=='main'&&!needsReplacement(state.battle)){sendBridgeMessage({type:'ui-cue',cue:'cancel'});setBattleActionTab('main');}
      }
      return;
    }
    els.dexSearch.blur();
    els.switchTray.hidden = true;
    if(nativeMode && embedded && (rosterMode || battleOverlay))sendBridgeMessage({type:'stage-return'});
  });
  document.addEventListener('keydown', event => {
    if (!state.battleFocus || !state.battle || state.battle.ended || state.busy || /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
    if (state.battle.doubleBattle || needsReplacement(state.battle) && event.key.toLowerCase()!=='p') return;
    if (/^[1-4]$/.test(event.key) && state.battleActionTab==='moves' && !state.battle.request?.forceSwitch) {
      const index=Number(event.key)-1,move=state.battle.request?.moves?.[index];
      if(move&&!move.disabled){event.preventDefault();takeAction('move '+(index+1));}
    } else if(event.key.toLowerCase()==='b'){event.preventDefault();setBattleActionTab('bag');}
    else if(event.key.toLowerCase()==='p'){event.preventDefault();setBattleActionTab('pokemon');}
    else if(event.key==='Escape'&&!state.battle.request?.forceSwitch){setBattleActionTab('moves');}
  });

  let initPromise = null;
  function init() {
    if (bootstrapAbort.signal.aborted) return Promise.resolve();
    if (initPromise) return initPromise;
    const run = new AbortController();
    const cancel = () => run.abort();
    bootstrapAbort.signal.addEventListener('abort', cancel, { once:true });
    const attempt = initialize(run.signal,run).finally(() => { bootstrapAbort.signal.removeEventListener('abort', cancel); if(initPromise===attempt)initPromise=null; });
    initPromise = attempt;
    return attempt;
  }
  async function bootstrapRead(path, signal) {
    for (let attempt=0; attempt<2; attempt++) {
      if(signal.aborted)throw abortError();
      try { return await api(path,{signal}); }
      catch(error) { if(signal.aborted || error?.[localReadTimeout]!==true || attempt===1)throw error; }
    }
  }
  async function initialize(signal, controller) {
    setBattleSpriteStyle();
    try {
      await ensureTransport(signal);
      if(signal.aborted)throw abortError();
      await window.KantoAudio?.init();
      if(signal.aborted)throw abortError();
      const readEpoch=bootstrapEpoch;
      const [dex, initialMvu] = await Promise.all([
        window.__KANTO_INITIAL_DEX__ || bootstrapRead('/api/dex',signal),
        window.__KANTO_INITIAL_STATE__ || bootstrapRead('/api/mvu',signal)
      ]);
      window.__KANTO_INITIAL_STATE__ = null;
      window.__KANTO_INITIAL_DEX__ = null;
      let mvu=initialMvu;
      if(bootstrapEpoch!==readEpoch){
        const refreshEpoch=bootstrapEpoch; mvu=await bootstrapRead('/api/mvu',signal);
        if(bootstrapEpoch!==refreshEpoch)throw new Error('剧情状态仍在变化，请重新读取人物卡。');
      }
      if(signal.aborted)throw abortError();
      state.presentation = mvu.presentation || mvu.worldView?.presentation || state.presentation;
      hydrateDex(dex); applyWorld(mvu);
      els.connection.textContent = useBridge ? '旅程记录已连接' : '旅程记录已读取'; els.connectionWrap.classList.add('ready');
      if (battleOverlay) {
        setBattleFocus(true);
        renderStoryScene();
        if (battleStatus() === 'pending') await beginBattle();
        else if (battleStatus() === 'active') restoreActiveBattle();
        else if(state.battle?.ended)renderBattle(state.battle);
        else renderBattleResult(null);
      } else if (!stageMode && !rosterMode && battleStatus() === 'active' && state.battle) restoreActiveBattle();
    } catch (error) {
      if(signal.aborted)return;
      controller.abort();
      els.connection.textContent = '人物卡连接失败'; els.connectionWrap.classList.add('error');
      els.mvuIndicator.textContent = '连接失败'; els.mvuIndicator.classList.remove('is-ready'); els.mvuSummary.textContent = '人物卡 MVU 未初始化。请查看上方错误并重试。';
      els.team.replaceChildren(); const note = document.createElement('div'); note.className = 'team-empty'; note.textContent = error.message || '无法载入 MVU 人物卡。'; els.team.appendChild(note);
      els.inventory.replaceChildren(); els.dexResults.replaceChildren(); state.dexRenderCache = null;
      renderActionsOnEmpty('无法读取本轮行动。请使用页面上方的重试按钮。'); setMessage('页面已就绪，但人物卡 MVU 尚未连接。');
      showPersistentError(error.message || 'MVU 初始化失败。', () => init());
    }
  }
  init();
})();
