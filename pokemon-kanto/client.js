(function(){
const loadBundledStagePixi=()=>null; // Filled by the release build.
// The Tavern and the isolated battle each instantiate their own effects.
function installStageEffects(window) {
// KANTO INCLUDE PUBLIC stage-fx.js
}
function installAtelierArt(window) {
// KANTO INCLUDE SHARED atelier-art.cjs
}
function installJourneyEffects(window) {
// KANTO INCLUDE PUBLIC journey-fx.js
}
function installShinyEffects(window) {
// KANTO INCLUDE PUBLIC shiny-fx.js
}
if(!window.KantoStageFx){
installStageEffects(window);

}
if(!window.KantoJourneyFx){
installAtelierArt(window);
installJourneyEffects(window);

}
if(!window.KantoShinyFx){
installShinyEffects(window);

}
// Keep Tavern's native story stage; interactive battles and inventory use its public surface.
window.__ModuleLoader__.load({id:'dsh-card-pokemon-frlg-stage-1877a830a5e055366fcd1364',factory:require=>{
  const R=require('react'),h=R.createElement,{useEffect,useMemo,useRef,useState}=R;
  const PLUGIN='dsh-card-pokemon-frlg-stage-1877a830a5e055366fcd1364',CHANNEL='kanto-mvu';
  const PLUGIN_ASSETS='/api/dsh-tavern/plugin-assets/'+PLUGIN+'/';
  const ASSET_ROOT=PLUGIN_ASSETS+'web/',MEDIA_ROOT=PLUGIN_ASSETS+'kanto-media/',VERSION='2.1.0';
  const {createRoot}=require('react-dom/client'),{createPortal}=require('react-dom');
  const KANTO_UI_GAIN={move:.18,choice:.7,close:.45,confirm:.6,cancel:.4,open:.55,toggle:.35,battlepage:.54,battlelock:.70,battletarget:.62,battleback:.50};
  const kantoUiSounds=new Map();
  let lastKantoUiSound=-Infinity;
  function playKantoCue(cue,enabled=true){
    if(!enabled||!Object.hasOwn(KANTO_UI_GAIN,cue)||document.hidden)return;
    let mixer;
    try{mixer=JSON.parse(window.localStorage.getItem('dsh-tavern-stage-audio')||'null');}catch{}
    if(mixer?.muted?.master||mixer?.muted?.ui)return;
    const volume=KANTO_UI_GAIN[cue]*(mixer?.master??1)*(mixer?.ui??1),now=performance.now();
    if(!Number.isFinite(volume)||volume<=0||now-lastKantoUiSound<(cue==='move'?140:55))return;
    let sound=kantoUiSounds.get(cue);
    if(!sound){sound=new Audio(ASSET_ROOT+'kanto-ui/'+cue+'.wav?v='+VERSION);kantoUiSounds.set(cue,sound);}
    lastKantoUiSound=now;
    sound.volume=Math.min(1,volume);
    if(!sound.paused)sound.currentTime=0;
    void sound.play().catch(()=>{});
  }
  function playKantoControl(event,enabled){
    const control=event.target.closest?.('button,summary');
    if(!control||control.disabled||control.getAttribute('aria-disabled')==='true')return;
    playKantoCue(control.dataset.kantoSound||(control.hasAttribute('aria-pressed')?'toggle':'confirm'),enabled);
  }
  const sessions=new Map(),listeners=new Set(),portraitAssignments=new Map(),staticRequests=new Map();
  const nativeDialogueCallbacks=new Map();
  const nativeRefreshCallbacks=new Map(),battleSurfaces=new Map();
  function refreshStage(gameId, battleResult){
    for(const refresh of nativeRefreshCallbacks.get(gameId)||[])refresh(battleResult);
  }
// The mature battle renderer runs inside the stage HUD. Its DOM, globals and
// lifetime belong to this mount, rather than the Tavern document or an iframe.
const CRIMSON_RUNTIME_CSS = `
/* Applied to the stage's shadow-root views and their standalone fallback. */
@media(pointer:coarse){.kanto-runtime-body{-webkit-tap-highlight-color:transparent}}
.kanto-runtime-body.native-mode {
  --crimson-chrome: #202329;
  --crimson-ink: #202329;
  --crimson-muted: #51535a;
  --crimson-paper: #fafafa;
  --crimson-panel: #f1f1f2;
  --crimson-line: #85858b;
  --crimson-rule: #d2d2d5;
  --crimson-active: #c90844;
  --crimson-tint: #f8e7e5;
  accent-color: var(--crimson-active);
}

.kanto-runtime-body.native-mode.roster-mode.journey-modern {
  --journey-paper: var(--crimson-paper);
  --journey-ink: var(--crimson-ink);
  --journey-line: var(--crimson-rule);
  --journey-muted: var(--crimson-muted);
  --journey-red: var(--crimson-active);
  color: var(--crimson-ink);
  background: var(--crimson-panel);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.inventory-card,.map-card,.shop-card,.classic-services-card) {
  background: var(--crimson-paper);
  color: var(--crimson-ink);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-detail,.inventory-detail,.map-details,.shop-confirm,.shop-item-row) {
  background-color: var(--crimson-paper);
  color: var(--crimson-ink);
  border-color: var(--crimson-rule);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-detail,.map-details,.shop-confirm) {
  border-inline-start: 3px solid var(--crimson-active);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-detail-meta,.bag-list-heading,.map-nearby,.shop-note) { color: var(--crimson-muted); }
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-pocket,.map-region-tabs button):not([aria-pressed=true]) {
  color: var(--crimson-ink);
  background: var(--crimson-paper);
  border-color: var(--crimson-rule);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-pocket,.bag-item-choice,.bag-partner,.map-region-tabs button)[aria-pressed=true] {
  color: #fff;
  background: var(--crimson-active);
  border-color: var(--crimson-active);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-item-choice,.bag-partner)[aria-pressed=true] :is(small,strong,span) { color: #fff; }
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-detail-actions button,.shop-item-row button,.shop-confirm button[type=submit]):enabled {
  color: #fff;
  background: var(--crimson-active);
  border-color: var(--crimson-active);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .map-fieldnotes {
  background: var(--crimson-panel);
  color: var(--crimson-ink);
  border-color: var(--crimson-active);
}
.kanto-runtime-body.native-mode.battle-focus .battle-meta,
.kanto-runtime-body.native-mode.battle-focus .dialogue {
  background: var(--crimson-chrome);
  border-color: #737780;
  color: #fff;
}
.kanto-runtime-body.native-mode.battle-focus .dialogue p,
.kanto-runtime-body.native-mode.battle-focus .battle-meta span:first-child { color: #fff; }
.kanto-runtime-body.native-mode.battle-focus .dialogue-caret { border-left-color: #ffaaa2; }
.kanto-runtime-body.native-mode.battle-focus .status-card,
.kanto-runtime-body.native-mode.battle-focus .main-column .action-card,
.kanto-runtime-body.native-mode.battle-focus .main-column .battle-result {
  background: var(--crimson-paper);
  border-color: var(--crimson-line);
  color: var(--crimson-ink);
}
.kanto-runtime-body.native-mode.battle-focus .status-card {
  border-top: 2px solid var(--crimson-chrome);
}
.kanto-runtime-body.native-mode.battle-focus .main-column .battle-result
  :is(strong,p,.battle-growth-detail) { color: var(--crimson-ink); }
.kanto-runtime-body.native-mode.battle-focus .battle-command-bar button[data-battle-tab] {
  background: var(--crimson-chrome);
  color: #fff;
  border-color: var(--crimson-chrome);
}
.kanto-runtime-body.native-mode.battle-focus .battle-command-bar button[data-battle-tab]:is([aria-selected=true],:hover):enabled {
  background: var(--crimson-active);
  border-color: var(--crimson-active);
}
.kanto-runtime-body.native-mode.battle-focus .move-button:hover:not(:disabled) {
  background: var(--crimson-tint);
  border-color: var(--crimson-active);
}
.kanto-runtime-body.native-mode :is(button,input,select,textarea,summary):focus-visible {
  outline: 2px solid var(--crimson-active);
  outline-offset: 2px;
}
/* Keep screen geometry and battle layout adapter intact. */
.kanto-runtime-body.native-mode.roster-mode.journey-modern :is(.bag-pockets,.map-region-tabs) button[aria-pressed=true] {
  box-shadow: inset 0 -2px #792018;
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column
  :is(.bag-item-choice,.bag-partner)[aria-pressed=true] {
  background: #202329;
  box-shadow: inset 3px 0 var(--crimson-active);
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .shop-item-row button:enabled {
  min-block-size: 36px;
}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .kanto-workshop-header {
  border-bottom-width: 2px;
}

.kanto-runtime-body.native-mode.battle-focus .main-column .battle-meta {
  border: 1px solid #3d4048;
  border-inline-start: 3px solid var(--crimson-active);
  border-radius: 4px;
  background: #202329;
}
.kanto-runtime-body.native-mode.battle-focus .main-column .dialogue {
  border-color: #4f535c;
  border-radius: 4px;
  border-inline-start: 3px solid var(--crimson-active);
  background: #202329;
}
.kanto-runtime-body.native-mode.battle-focus .main-column :is(.status-card,.double-active-status) {
  --plate-accent: #50535c;
}
.kanto-runtime-body.native-mode.battle-focus .main-column :is(.status-card,.double-active-status)::after {
  background-color: #fafafa;
  background-image: none;
}
.kanto-runtime-body.native-mode.battle-focus .main-column
  :is(.foe-status,.double-active-card[data-side=foe] .double-active-status) {
  --plate-accent: var(--crimson-active);
}
.kanto-runtime-body.native-mode.battle-focus .main-column
  :is(.foe-status,.double-active-card[data-side=foe] .double-active-status)::after {
  border-inline-start: 10px solid var(--crimson-active);
}
.kanto-runtime-body.native-mode.battle-focus .main-column .action-card :is(#battleBagPanel,#battlePokemonPanel,#battleRunPanel) {
  --menu-accent: var(--crimson-active);
  border-top-width: 3px;
  border-radius: 4px;
}
.kanto-runtime-body.native-mode.battle-focus .main-column .battle-item-detail-art {
  background: #eeeef0;
}
.kanto-runtime-body.native-mode.battle-focus .main-column .action-card .battle-menu-back {
  border-color: #4f535c;
  border-radius: 4px;
  background: #202329;
  color: #fff;
}
.kanto-runtime-body.native-mode.battle-focus .main-column .action-card .battle-menu-back:hover:enabled {
  background: #a5251d;
}
@media (pointer: coarse) {
  .kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .shop-item-row button:enabled {
    min-block-size: 44px;
  }
}
`;
function createBattleEnvironment(container, options) {
  const owner = container.ownerDocument, view = owner.defaultView;
  const root = container.shadowRoot || container.attachShadow({mode:'open'}), template = owner.createElement('template');
  const html = options.bundle.html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1] || '';
  template.innerHTML = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
  const style = owner.createElement('style');
  style.textContent = options.bundle.css.replace(/(^|[{},\s>+~(])html(?=[\s.#:[,{>+~]|$)/g,'$1:host')
    .replace(/(^|[{},\s>+~(])body(?=[\s.#:[,{>+~]|$)/g,'$1.kanto-runtime-body').replace(/:root\b/g,'.kanto-runtime-body')
    + '\n' + options.stageCss + '\n' + CRIMSON_RUNTIME_CSS;
  const body = owner.createElement('div'), head = owner.createElement('div');
  const query = new URLSearchParams(options.query || '');
  body.className = 'kanto-runtime-body native-mode ' + (query.get('battle') === '1' ? 'battle-focus' : 'roster-mode');
  body.tabIndex = -1;
  body.append(template.content);root.replaceChildren(style,head,body);
  let disposed = false;
  const timers = new Set(), intervals = new Set(), frames = new Set(), audio = new Set(), contexts = new Set(), removers = [];
  const lifetime = new view.AbortController(), events = new view.EventTarget();
  const later = (fn,delay,...args) => {
    if(disposed)return 0;
    const id = view.setTimeout(()=>{timers.delete(id);if(!disposed)fn(...args);},delay);timers.add(id);return id;
  };
  const cancelLater = id => {timers.delete(id);view.clearTimeout(id);};
  const repeat = (fn,delay,...args) => {if(disposed)return 0;const id=view.setInterval(()=>{if(!disposed)fn(...args);},delay);intervals.add(id);return id;};
  const cancelRepeat = id => {intervals.delete(id);view.clearInterval(id);};
  const animate = fn => {if(disposed)return 0;const id=view.requestAnimationFrame(time=>{frames.delete(id);if(!disposed)fn(time);});frames.add(id);return id;};
  const cancelFrame = id => {frames.delete(id);view.cancelAnimationFrame(id);};
  const listen = (target,type,fn,settings) => {target.addEventListener(type,fn,settings);removers.push(()=>target.removeEventListener(type,fn,settings));};
  const localDocument = new Proxy(owner, {get(target,key) {
    if(key==='body'||key==='documentElement')return body;
    if(key==='head')return head;
    if(key==='baseURI')return options.baseUrl;
    if(key==='defaultView')return localWindow;
    if(key==='activeElement')return root.activeElement || body;
    if(['getElementById','querySelector','querySelectorAll'].includes(key))return root[key].bind(root);
    if(key==='addEventListener')return (type,fn,settings)=>listen(type==='visibilitychange'?owner:root,type,fn,settings);
    if(key==='removeEventListener')return (type,fn,settings)=>(type==='visibilitychange'?owner:root).removeEventListener(type,fn,settings);
    const value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;
  }});
  class LocalAudio extends view.Audio {constructor(...args){super(...args);audio.add(this);}}
  const AudioContext = view.AudioContext || view.webkitAudioContext;
  const LocalAudioContext = AudioContext ? class extends AudioContext {constructor(...args){super(...args);contexts.add(this);}} : undefined;
  const globals = {document:localDocument,Audio:LocalAudio,AudioContext:LocalAudioContext,webkitAudioContext:LocalAudioContext,
    setTimeout:later,clearTimeout:cancelLater,setInterval:repeat,clearInterval:cancelRepeat,requestAnimationFrame:animate,cancelAnimationFrame:cancelFrame,
    __KANTO_NATIVE_TRANSPORT__:options.transport,__KANTO_EMBED__:{query:options.query,musicManaged:options.musicManaged},
    __KANTO_INITIAL_STATE__:options.initialState,
    __KANTO_INITIAL_DEX__:options.initialDex,
    __KANTO_ASSET_ROOT__:options.bundle.assetRoot || '',
    __KANTO_NATIVE_ASSET_ROOT__:options.bundle.nativeAssetRoot || '',
    __KANTO_FX_ASSET_ROOT__:options.bundle.fxAssetRoot || '',
    __KANTO_FX_FILES__:options.bundle.fxFiles,__KANTO_SOURCE_ANIMATION_REVISION__:options.bundle.sourceAnimationRevision,
    __KANTO_RUNTIME_REVISION__:options.bundle.runtimeRevision,
    ...options.bundle.nativeRuntimeData};
  const parent = {postMessage:message=>{if(!disposed)options.transport.emit(message);}};
  const localWindow = new Proxy(globals,{get(target,key){
    if(key==='window'||key==='self'||key==='globalThis')return localWindow;
    if(key==='parent')return parent;
    if(key==='addEventListener')return (type,fn,settings)=>listen(type==='resize'?view:events,type,fn,settings);
    if(key==='removeEventListener')return (type,fn,settings)=>(type==='resize'?view:events).removeEventListener(type,fn,settings);
    if(key==='fetch')return (url,settings={})=>view.fetch(url,{...settings,signal:settings.signal?view.AbortSignal.any([settings.signal,lifetime.signal]):lifetime.signal});
    if(Object.hasOwn(target,key))return target[key];
    const value=view[key];return typeof value==='function' && !/^[A-Z]/.test(String(key))?value.bind(view):value;
  }});
  // Keyboard commands belong to the battle while it has focus, including Escape.
  // Stop propagation after the renderer's own listeners, before the GAL director.
  const containKeys = event=>event.stopPropagation();
  container.addEventListener('keydown',containKeys);
  function dispose(){
    if(disposed)return;
    events.dispatchEvent(new view.Event('pagehide'));
    disposed=true;lifetime.abort();
    for(const id of timers)view.clearTimeout(id);for(const id of intervals)view.clearInterval(id);for(const id of frames)view.cancelAnimationFrame(id);
    timers.clear();intervals.clear();frames.clear();
    for(const item of audio){item.pause();item.removeAttribute('src');item.load();}audio.clear();
    for(const context of contexts)void context.close().catch(()=>{});contexts.clear();
    for(const remove of removers)remove();removers.length=0;
    container.removeEventListener('keydown',containKeys);root.replaceChildren();
  }
  return {window:localWindow,document:localDocument,body,dispose,
    deliver(data){if(disposed)return;const event=new view.Event('message');Object.defineProperties(event,{source:{value:parent},data:{value:data}});events.dispatchEvent(event);},
    focus(){if(!disposed)body.focus({preventScroll:true});},
    status:()=>({disposed,timers:timers.size,intervals:intervals.size,frames:frames.size,audio:audio.size,contexts:contexts.size,listeners:removers.length})};
}

function mountNativeBattle(container, options) {
  const environment=createBattleEnvironment(container,options);
  const window=environment.window, globalThis=window, document=environment.document;
  const {setTimeout,clearTimeout,setInterval,clearInterval,requestAnimationFrame,cancelAnimationFrame,Audio,AudioContext,webkitAudioContext,fetch}=window;
  try {
installStageEffects(window);

installAtelierArt(window);
installJourneyEffects(window);



// KANTO INCLUDE PUBLIC audio.js



// KANTO INCLUDE PUBLIC frlg-cry-audio.js

// KANTO INCLUDE PUBLIC frlg-se-audio.js

// KANTO INCLUDE PUBLIC battle-fx-map.js

// KANTO INCLUDE PUBLIC frlg-source-animation.js

// KANTO INCLUDE PUBLIC move-status-scenes.js

// KANTO INCLUDE PUBLIC tools-panel.js

// KANTO INCLUDE PUBLIC cosmetic-fx.js

installShinyEffects(window);

// KANTO INCLUDE PUBLIC important-battle.js

// KANTO INCLUDE PUBLIC battle-camera.js


// KANTO INCLUDE PUBLIC doubles-ui.js

// KANTO INCLUDE PUBLIC classic-services-ui.js

(() => {
  const api = {};
  const atlasCache = new Map();
  const focusByContainer = new WeakMap();
  const CACHE_LIMIT = 16;
  const mapNames = Object.freeze({
    PALLET_TOWN: '真新镇', VIRIDIAN_CITY: '常青市', PEWTER_CITY: '尼比市', CERULEAN_CITY: '华蓝市',
    VERMILION_CITY: '枯叶市', LAVENDER_TOWN: '紫苑镇', CELADON_CITY: '玉虹市', FUCHSIA_CITY: '浅红市',
    SAFFRON_CITY: '金黄市', CINNABAR_ISLAND: '红莲岛', INDIGO_PLATEAU: '石英高原', VIRIDIAN_FOREST: '常青森林',
    SEAFOAM_ISLANDS: '双子岛', VICTORY_ROAD: '冠军之路', ROCKET_HIDEOUT: '火箭队基地', SILPH_CO: '西尔佛公司',
    POKEMON_TOWER: '宝可梦塔', POKEMON_MANSION: '宝可梦屋', SAFARI_ZONE: '狩猎地带',
  });

  function mapTitle(view) {
    if (/[^\u0000-\u007f]/u.test(String(view.name || ''))) return view.name;
    const id = String(view.mapId || '').replace(/^MAP_/, '');
    const route = /(?:^|_)ROUTE_?(\d+)/u.exec(id);
    if (route) return `${route[1]}号道路`;
    for (const [key, value] of Object.entries(mapNames)) if (id.includes(key)) {
      const suffix = id.includes('_GYM') ? '道馆' : id.includes('POKEMON_CENTER') ? '宝可梦中心' : id.includes('MART') ? '商店' : '';
      return value + suffix;
    }
    return '原版地图';
  }

  function cacheSet(key, value) {
    atlasCache.delete(key);
    atlasCache.set(key, value);
    while (atlasCache.size > CACHE_LIMIT) atlasCache.delete(atlasCache.keys().next().value);
  }

  async function loadAtlas(spec, opts) {
    if (!spec) return null;
    const source = typeof opts.asset === 'function' ? opts.asset('/' + spec.asset) : '/' + spec.asset;
    let decoded = atlasCache.get(source);
    if (decoded) {
      atlasCache.delete(source);
      atlasCache.set(source, decoded);
    } else {
      decoded = (async () => {
        const image = new Image();
        image.src = source;
        await image.decode();
        const temp = document.createElement('canvas');
        temp.width = image.width;
        temp.height = image.height;
        const context = temp.getContext('2d', {willReadFrequently: true});
        context.drawImage(image, 0, 0);
        return {width: temp.width, height: temp.height, pixels: context.getImageData(0, 0, temp.width, temp.height)};
      })();
      cacheSet(source, decoded);
      decoded.catch(() => { if (atlasCache.get(source) === decoded) atlasCache.delete(source); });
    }
    return {...await decoded, spec};
  }

  function render(container, view, opts = {}) {
    if (!container || !view) return null;
    const doc = container.ownerDocument || document;
    const previousFocus = focusByContainer.get(container) || null;
    container.replaceChildren();

    const root = doc.createElement('section');
    root.className = 'kanto-tile-world';
    root.tabIndex = 0;
    const header = doc.createElement('header');
    header.className = 'ktw-head';
    const title = doc.createElement('strong');
    title.textContent = mapTitle(view);
    const coord = doc.createElement('span');
    coord.textContent = `${view.position.x}, ${view.position.y}`;

    const fire = (action, payload = {}) => opts.onAction?.(action, {...payload, expectedRevision: view.revision});
    const button = (label, focusKey, onClick, disabled = false) => {
      const element = doc.createElement('button');
      element.type = 'button';
      element.textContent = label;
      element.disabled = disabled;
      element.dataset.ktwFocus = focusKey;
      element.addEventListener('focus', () => focusByContainer.set(container, focusKey));
      element.addEventListener('click', () => { focusByContainer.set(container, focusKey); onClick(); });
      element.style.minWidth = '42px';
      element.style.minHeight = '38px';
      return element;
    };

    const back = button('返回区域地图', 'return-area', () => {
      const disclosure = container.closest?.('details');
      if (disclosure) disclosure.open = false;
      else fire('returnArea');
    });
    header.append(title, coord, back);

    const stage = doc.createElement('div');
    stage.className = 'ktw-stage';
    const canvas = doc.createElement('canvas');
    canvas.className = 'ktw-canvas';
    canvas.width = view.width * 32;
    canvas.height = view.height * 32;
    canvas.style.width = `${canvas.width}px`;
    const context = canvas.getContext('2d');
    context.imageSmoothingEnabled = false;

    const drawOverlay = () => {
      for (const event of view.interactables || []) {
        if (!Number.isInteger(event.x) || !Number.isInteger(event.y)) continue;
        const x = event.x * 32 + 16, y = event.y * 32 + 16;
        context.fillStyle = event.kind === 'hiddenItem' ? '#ffd166' : event.kind === 'warp' ? '#7bdff2' : '#fff';
        context.beginPath(); context.arc(x, y, 5, 0, Math.PI * 2); context.fill();
      }
      const position = view.position;
      context.fillStyle = '#ff5f6d'; context.beginPath(); context.arc(position.x * 32 + 16, position.y * 32 + 16, 10, 0, Math.PI * 2); context.fill();
      context.strokeStyle = '#fff'; context.lineWidth = 2; context.stroke();
    };

    const drawTile = (atlas, word, destination, x, y) => {
      const index = word & 0x3ff, paletteIndex = (word >>> 12) & 15, flipX = (word & 0x400) !== 0, flipY = (word & 0x800) !== 0;
      const sx = (index % 16) * 8, sy = Math.floor(index / 16) * 8;
      const palette = atlas.spec.palettes?.[paletteIndex] || atlas.spec.palettes?.[0] || [];
      const output = destination.createImageData(8, 8), source = atlas.pixels.data;
      for (let py = 0; py < 8; py++) for (let px = 0; px < 8; px++) {
        const sourceIndex = ((sy + py) * atlas.width + sx + px) * 4;
        const targetIndex = ((flipY ? 7 - py : py) * 8 + (flipX ? 7 - px : px)) * 4;
        const colorIndex = Math.max(0, Math.min(15, Math.round(source[sourceIndex] / 17)));
        const rgb = palette[colorIndex] || [source[sourceIndex], source[sourceIndex + 1], source[sourceIndex + 2]];
        output.data[targetIndex] = rgb[0]; output.data[targetIndex + 1] = rgb[1]; output.data[targetIndex + 2] = rgb[2];
        output.data[targetIndex + 3] = colorIndex === 0 || source[sourceIndex + 3] === 0 ? 0 : 255;
      }
      const tile = doc.createElement('canvas'); tile.width = 8; tile.height = 8; tile.getContext('2d').putImageData(output, 0, 0);
      return tile;
    };

    let destroyed = false;
    async function drawMap() {
      const primary = await loadAtlas(view.tilesets?.primary, opts), secondary = await loadAtlas(view.tilesets?.secondary, opts);
      if (destroyed) return;
      if (!primary || !secondary) {
        context.fillStyle = '#151e2b'; context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = '#fff'; context.fillText('地图图块素材暂不可用', 12, 24); drawOverlay(); return;
      }
      const scratch = doc.createElement('canvas'); scratch.width = 8; scratch.height = 8;
      const scratchContext = scratch.getContext('2d'), metaCache = new Map();
      const meta = (which, id) => {
        const key = `${which}:${id}`;
        if (metaCache.has(key)) return metaCache.get(key);
        const atlas = which === 'primary' ? primary : secondary, entries = atlas.spec.metatiles[id] || [];
        const tileMap = doc.createElement('canvas'); tileMap.width = 16; tileMap.height = 16;
        const tileContext = tileMap.getContext('2d');
        for (let index = 0; index < 8; index++) {
          const tile = drawTile(atlas, entries[index] || 0, scratchContext);
          tileContext.drawImage(tile, (index % 2) * 8, (Math.floor(index / 2) % 2) * 8);
        }
        metaCache.set(key, tileMap); return tileMap;
      };
      for (let y = 0; y < view.height; y++) for (let x = 0; x < view.width; x++) {
        const tileId = view.tiles[y * view.width + x];
        context.drawImage(meta(tileId < 640 ? 'primary' : 'secondary', tileId < 640 ? tileId : tileId - 640), x * 32, y * 32, 32, 32);
      }
      drawOverlay();
    }
    drawMap().catch(() => {
      if (destroyed) return;
      context.fillStyle = '#111827'; context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = '#fff'; context.fillText('地图绘制失败', 12, 24); drawOverlay();
    });

    canvas.addEventListener('click', event => {
      const bounds = canvas.getBoundingClientRect();
      const x = Math.floor((event.clientX - bounds.left) * view.width / bounds.width);
      const y = Math.floor((event.clientY - bounds.top) * view.height / bounds.height);
      const dx = x - view.position.x, dy = y - view.position.y;
      fire('move', {direction: Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down'), target: {x, y}});
    });
    stage.append(canvas);

    const minimap = doc.createElement('aside');
    minimap.className = 'ktw-minimap'; minimap.setAttribute('aria-label', '附近地图');
    const miniCanvas = doc.createElement('canvas'); miniCanvas.width = view.width; miniCanvas.height = view.height;
    const miniContext = miniCanvas.getContext('2d');
    for (let y = 0; y < view.height; y++) for (let x = 0; x < view.width; x++) {
      const index = y * view.width + x; miniContext.fillStyle = view.collision?.[index] ? '#202b3b' : '#718096'; miniContext.fillRect(x, y, 1, 1);
    }
    miniContext.fillStyle = '#fc6471'; miniContext.fillRect(view.position.x, view.position.y, 1, 1); minimap.append(miniCanvas); stage.append(minimap);

    const controls = doc.createElement('nav'); controls.className = 'ktw-controls'; controls.setAttribute('aria-label', '逐格地图操作');
    controls.style.display = 'grid'; controls.style.gridTemplateColumns = 'repeat(3, minmax(42px, auto))'; controls.style.gap = '5px';
    controls.style.justifyContent = 'start'; controls.style.marginTop = '8px';
    const blank = doc.createElement('span');
    controls.append(blank, button('↑', 'move-up', () => fire('move', {direction: 'up'})), doc.createElement('span'));
    controls.append(button('←', 'move-left', () => fire('move', {direction: 'left'})), button('互动', 'interact', () => fire('interact')),
      button('→', 'move-right', () => fire('move', {direction: 'right'})));
    controls.append(button('推巨石', 'push-boulder', () => fire('pushBoulder', {}), !(view.availableActions || []).includes('pushBoulder')),
      button('↓', 'move-down', () => fire('move', {direction: 'down'})),
      button('使用门', 'use-door', () => fire('useDoor', {})));

    const hint = doc.createElement('small'); hint.className = 'ktw-hint';
    hint.textContent = '可点方向按钮或地图移动；互动与使用门按钮无需键盘。';
    root.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.closest('button')) return;
      const directions = {ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down', ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right'};
      if (directions[event.key]) { event.preventDefault(); fire('move', {direction: directions[event.key]}); }
      else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fire('interact'); }
      else if (event.key === 'e' || event.key === 'E') { event.preventDefault(); fire('useDoor'); }
      else if (event.key === 'Escape') {
        const disclosure = container.closest?.('details');
        if (disclosure) disclosure.open = false;
      }
    });

    root.append(header, stage, controls, hint); container.append(root);
    const focusable = [...root.querySelectorAll('button')].find(item => item.dataset.ktwFocus === previousFocus);
    if (focusable) focusable.focus({preventScroll: true});
    else if (!previousFocus) root.focus({preventScroll: true});
    stage.scrollLeft = Math.max(0, view.position.x * 32 - stage.clientWidth / 2);
    stage.scrollTop = Math.max(0, view.position.y * 32 - stage.clientHeight / 2);
    return {destroy() { destroyed = true; root.remove(); }};
  }

  api.render = render;
  globalThis.KantoTileWorld = api;
})();

// KANTO INCLUDE PUBLIC app.js
    environment.focus();return environment;
  } catch(error) { environment.dispose();throw error; }
}

function NativeCompanionPanel({R,party=[],pc=[],selectedUid,onSelect,renderActions,renderBondActions,native={},definitions={},assetUrl,mutate,busy=false}) {
  const h=R.createElement,[collection,setCollection]=R.useState('party'),[detail,setDetail]=R.useState('info'),[boxIndex,setBoxIndex]=R.useState(0);
  const [moving,setMoving]=R.useState(''),[editing,setEditing]=R.useState(null),[message,setMessage]=R.useState('');
  const dragged=R.useRef(''),movingLock=R.useRef(false),nicknameId=R.useId();
  const stats=[['hp','HP'],['atk','攻击'],['def','防御'],['spa','特攻'],['spd','特防'],['spe','速度']];
  const key=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]/g,'');
  const lookup=(source,id)=>Array.isArray(source)?source.find(row=>row.id===id||row.id===Number(id)||key(row.id)===key(id)):source?.[id]||source?.[key(id)];
  const numeric=value=>{
    if(typeof value==='string'&&!value.trim())return NaN;
    if(typeof value!=='number'&&typeof value!=='string')return NaN;
    const number=Number(value);return Number.isFinite(number)?number:NaN;
  };
  const value=(source,id)=>{const number=numeric(source?.[id]);return Number.isFinite(number)?number:'—';};
  const inPc=collection==='pc',boxSize=30,boxCount=Math.ceil((native.storage?.capacity||420)/boxSize);
  const slots=Array(420).fill(null),unplaced=[];
  for(const row of pc){const slot=row.电脑位置;if(Number.isInteger(slot)&&slot>=0&&slot<420&&!slots[slot])slots[slot]=row;else unplaced.push(row);}
  let cursor=0;for(const row of unplaced){while(slots[cursor])cursor++;slots[cursor]=row;}
  const mons=inPc?slots.slice(boxIndex*boxSize,(boxIndex+1)*boxSize):party;
  const canMove=!busy&&native.canManage===true&&native.storage?.available===true;
  const move=async(uid,destination,slot)=>{
    if(!canMove||!uid||movingLock.current)return;movingLock.current=true;
    try{const result=await mutate?.('party',{operation:'arrange',uid,destination,slot});if(result!==false){setMoving('');onSelect?.(uid);setMessage('已更新伙伴位置。');}}
    finally{movingLock.current=false;dragged.current='';}
  };
  const destination=(where,slot,m)=>({
    'data-storage-destination':where+':'+slot,
    onDragOver:event=>{if(canMove&&dragged.current){event.preventDefault();event.dataTransfer.dropEffect='move';event.currentTarget.dataset.drop='true';}},
    onDragLeave:event=>{delete event.currentTarget.dataset.drop;},
    onDrop:event=>{event.preventDefault();delete event.currentTarget.dataset.drop;move(dragged.current,where,slot);},
    onClick:()=>moving?move(moving,where,slot):m&&onSelect?.(m.uid),
  });
  const draggable=m=>({draggable:Boolean(canMove&&m),onDragStart:event=>{if(!canMove||!m){event.preventDefault();return;}dragged.current=m.uid;event.dataTransfer.setData('text/plain',m.uid);event.dataTransfer.effectAllowed='move';},onDragEnd:()=>{dragged.current='';}});
  const selectedFromParty=inPc&&party.some(row=>row.uid===selectedUid),selectedInPc=inPc&&!selectedFromParty;
  const mon=(selectedFromParty?party:mons).find(row=>row?.uid===selectedUid)||mons.find(Boolean);
  R.useEffect(()=>{if(inPc){const slot=slots.findIndex(row=>row?.uid===selectedUid);if(slot>=0)setBoxIndex(Math.floor(slot/boxSize));}},[inPc,selectedUid,pc.length]);
  const showBox=index=>{setBoxIndex(index);if(!moving)onSelect?.(slots.slice(index*boxSize,(index+1)*boxSize).find(Boolean)?.uid||'');};
  const species=lookup(native.species,mon?.图鉴编号)||{},nature=lookup(native.natures,mon?.训练性格||mon?.性格),natureId=key(mon?.训练性格||mon?.性格);
  // Same plus/minus table as Showdown Gen III; native.natures can also supply it.
  const natureEffects={adamant:['atk','spa'],bold:['def','atk'],brave:['atk','spe'],calm:['spd','atk'],careful:['spd','spa'],gentle:['spd','def'],hasty:['spe','def'],impish:['def','spa'],jolly:['spe','spa'],lax:['def','spd'],lonely:['atk','def'],mild:['spa','def'],modest:['spa','atk'],naive:['spe','spd'],naughty:['atk','spd'],quiet:['spa','spe'],rash:['spa','spd'],relaxed:['def','spe'],sassy:['spd','spe'],timid:['spe','atk'],bashful:[],docile:[],hardy:[],quirky:[],serious:[]};
  const effects=nature?[nature.plus,nature.minus]:natureEffects[natureId],statName=id=>stats.find(row=>row[0]===id)?.[1]||id;
  const natureName=mon?.性格?(lookup(native.natures,mon.性格)?.name||native.natureNames?.[key(mon.性格)]||mon.性格):'未记录';
  const trainingNatureName=mon?.训练性格?(nature?.name||native.natureNames?.[natureId]||mon.训练性格):null;
  const ability=mon?.自创特性||lookup(native.abilities,mon?.特性),abilityName=ability?.name||native.abilityNames?.[key(mon?.特性)]||mon?.特性||'未记录';
  const typeColors={Fire:'#bd4c3d',Water:'#3976b8',Grass:'#4c8954',Electric:'#a17b13',Ice:'#398e9b',Psychic:'#b74a78',Fighting:'#9a5b37',Poison:'#8755a2',Ground:'#94764a',Flying:'#647ea6',Bug:'#768332',Rock:'#8f7e4c',Ghost:'#6d608f',Dragon:'#5a65ac',Dark:'#66616a',Steel:'#647b83',Normal:'#7b7f86'};
  const typeName=type=>native.types?.[type]||({Normal:'一般',Fire:'火',Water:'水',Electric:'电',Grass:'草',Ice:'冰',Fighting:'格斗',Poison:'毒',Ground:'地面',Flying:'飞行',Psychic:'超能力',Bug:'虫',Rock:'岩石',Ghost:'幽灵',Dragon:'龙',Dark:'恶',Steel:'钢'})[type]||type;
  const statusName=state=>({brn:'灼伤',par:'麻痹',slp:'睡眠',frz:'冰冻',psn:'中毒',tox:'剧毒'})[state]||state||'正常';
  const bond=native.companions?.[mon?.uid]||{},bondBenefit=(native.bondBenefits||[]).find(row=>row.uid===mon?.uid),memories=[...new Map((bond.共同记忆||[]).map(memory=>[memory.事件,memory])).values()].sort((a,b)=>b.故事轮次-a.故事轮次);
  const friendship=Number.isFinite(mon?.亲密度)?mon.亲密度+' / 255':'未记录',trust=Number.isFinite(bond.信赖)?bond.信赖+' / 100':'未记录';
  const row=(label,content)=>h('div',{className:'kanto-companion-fact',key:label},h('dt',null,label),h('dd',null,content??'未记录'));
  const css=`
.kanto-companion-panel{--kp-ink:#20242b;--kp-paper:#f6f7f8;--kp-muted:#606977;--kp-line:#dce1e6;--kp-blue:#277fa8;--kp-red:#d54652;display:grid;grid-template-columns:minmax(190px,23%) minmax(0,1fr);gap:18px;height:100%;min-height:0;overflow:hidden;color:var(--kp-ink);font:16px/1.5 'Segoe UI','Microsoft YaHei',sans-serif;padding:20px;background:linear-gradient(113deg,#d54652 0 27%,#f2d8dc 27% 30%,#edf0f3 30%);container-type:inline-size;isolation:isolate}
.kanto-companion-panel *{box-sizing:border-box;min-width:0}.kanto-companion-panel button,.kanto-companion-panel select{font:inherit;line-height:1.4}.kanto-companion-panel button{cursor:pointer}.kanto-companion-panel :is(button,select):focus-visible{outline:3px solid var(--kp-red);outline-offset:3px}.kanto-companion-panel button:disabled{cursor:default;opacity:.5}
.kanto-companion-roster{min-height:0;overflow:auto;overscroll-behavior:contain;padding:4px;color:#fff}.kanto-companion-switch{display:flex;gap:6px;margin-bottom:18px}.kanto-companion-panel .kanto-companion-switch button{min-height:44px;flex:1;border:0!important;border-radius:5px!important;padding:8px 14px!important;background:#fff4!important;color:#fff!important;box-shadow:none!important;font-size:15px!important;font-weight:700}.kanto-companion-panel .kanto-companion-switch button[aria-pressed=true]{background:#24272e!important;color:#fff!important}
.kanto-companion-list{display:grid;gap:10px}.kanto-companion-panel .kanto-companion-member{display:grid!important;grid-template-columns:62px minmax(0,1fr);gap:10px;align-items:center;width:100%;min-height:84px;text-align:left;border:2px solid transparent!important;border-radius:48px 8px 8px 48px!important;padding:8px 12px 8px 4px!important;box-shadow:none!important;background:#fff!important;color:var(--kp-ink)!important}.kanto-companion-panel .kanto-companion-member[aria-pressed=true]{background:#24272e!important;color:#fff!important;border-color:#fff!important}.kanto-companion-member img{width:62px;height:62px;object-fit:contain;image-rendering:pixelated}.kanto-companion-member strong{display:block;font-size:16px}.kanto-companion-member small{display:block;font-size:12px;margin-top:3px;opacity:.8}
.kanto-companion-sheet{height:100%;min-height:0;overflow:auto;overscroll-behavior:contain;background:#fff;border-radius:8px;padding:22px 26px;scrollbar-color:#afb6bf #f4f5f6}.kanto-companion-hero{display:grid;grid-template-columns:minmax(160px,38%) minmax(0,1fr);gap:26px;align-items:center;padding-bottom:16px;border-bottom:1px solid var(--kp-line)}.kanto-companion-portrait{display:grid;place-items:center;aspect-ratio:1.3;background:radial-gradient(ellipse at 50% 80%,#f2d8dc,transparent 65%);position:relative}.kanto-companion-portrait img{width:100%!important;height:220px!important;object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 12px 8px #20242b16)}.kanto-companion-number{color:var(--kp-muted);font-size:14px;font-variant-numeric:tabular-nums}.kanto-companion-panel .kanto-companion-name{color:var(--kp-ink)!important;font-size:clamp(1.6rem,1.2rem + 1.5vw,2.6rem)!important;line-height:1.2!important;margin:6px 0 14px!important}.kanto-companion-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}.kanto-companion-tag{padding:4px 12px;border-radius:4px;background:#e9edf2;color:#415164;font-size:13px}.kanto-companion-tag.is-shiny{background:#fff0d1;color:#835b0c;border:1px solid #dfbd6b}
.kanto-companion-hp{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-variant-numeric:tabular-nums;margin-bottom:7px}.kanto-companion-meter{height:8px;background:#e6e9ed;border-radius:4px;overflow:hidden}.kanto-companion-meter span{display:block;height:100%;background:#35bda6}.kanto-companion-facts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin:18px 0}.kanto-companion-fact dt{font-size:12px;color:var(--kp-muted);margin-bottom:5px}.kanto-companion-fact dd{margin:0;font-size:15px;font-weight:600;overflow-wrap:anywhere}.kanto-companion-subtle{font-size:12px;line-height:1.6;color:var(--kp-muted)}
.kanto-companion-tabs{display:flex;gap:4px;border-bottom:2px solid var(--kp-ink);margin-top:18px}.kanto-companion-panel .kanto-companion-tabs button{flex:1;min-height:44px;padding:10px 16px!important;border:0!important;border-radius:6px 6px 0 0!important;background:#eef0f3!important;color:var(--kp-muted)!important;font-size:15px!important;font-weight:700;box-shadow:none!important}.kanto-companion-panel .kanto-companion-tabs button[aria-pressed=true]{background:var(--kp-ink)!important;color:#fff!important}.kanto-companion-section{padding-top:16px;margin-top:16px;border-top:1px solid var(--kp-line)}.kanto-companion-panel h3{margin:0 0 12px!important;font-size:17px!important;color:var(--kp-ink)!important}.kanto-companion-section p{margin:6px 0 12px!important;font-size:14px!important;line-height:1.7!important;color:#46515f!important}.kanto-companion-panel details summary{cursor:pointer;min-height:44px;padding:8px 0;font-size:15px;font-weight:600}
.kanto-companion-stats{display:grid;grid-template-columns:minmax(170px,.8fr) minmax(0,1.2fr);gap:22px;align-items:center}.kanto-companion-radar{display:block;width:100%;max-width:260px;margin:auto;overflow:visible}.kanto-companion-radar text{fill:#45566a;font:11px 'Segoe UI','Microsoft YaHei',sans-serif}.kanto-companion-radar-grid{fill:none;stroke:#d0dae3;stroke-width:.8}.kanto-companion-radar-value{fill:#d5465230;stroke:#c13443;stroke-width:2}.kanto-companion-table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.kanto-companion-table :is(th,td){padding:7px 5px!important;border-bottom:1px solid #e5eaf0;text-align:right;background:transparent!important;color:var(--kp-ink)!important}.kanto-companion-table th:first-child{text-align:left}.kanto-companion-table thead th{font-size:12px;color:var(--kp-muted)!important;font-weight:500}.kanto-companion-table caption{text-align:left;margin-bottom:8px}.kanto-companion-nature-marker{display:block;font-size:11px;color:var(--kp-red);font-weight:500}
.kanto-companion-moves{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.kanto-companion-move{padding:12px 14px;background:#f4f5f7;border-left:4px solid var(--kp-red);border-radius:4px}.kanto-companion-move-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:16px}.kanto-companion-move-head span{white-space:nowrap;font-size:12px;color:var(--kp-muted)}.kanto-companion-move small{display:block;font-size:12px;margin:5px 0;color:var(--kp-muted)}.kanto-companion-memory{border-left:3px solid var(--kp-red);padding-left:12px;margin-top:12px}.kanto-companion-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.kanto-companion-panel .kanto-companion-actions button{min-height:44px;font-size:14px!important;padding:10px 16px!important;border:0!important;border-radius:5px!important;box-shadow:none!important;background:#e9edf1!important;color:var(--kp-ink)!important}.kanto-companion-panel .kanto-companion-actions button:first-child{background:var(--kp-ink)!important;color:#fff!important}.kanto-companion-empty{display:grid;place-items:center;padding:20px;text-align:center;color:var(--kp-muted)}
.kanto-companion-panel.is-pc{grid-template-columns:minmax(260px,36%) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:16px;background:#eeeef0}.is-pc .kanto-companion-roster{grid-column:2;grid-row:1;display:flex;flex-direction:column;overflow:hidden;padding:14px 18px;border-radius:8px;background:#fff;color:var(--kp-ink)}.is-pc .kanto-companion-switch{margin-bottom:12px}.is-pc .kanto-companion-switch button{background:#eeeef0!important;color:var(--kp-ink)!important}.is-pc .kanto-companion-sheet{grid-column:1;grid-row:1;padding:18px}.is-pc .kanto-companion-hero{grid-template-columns:1fr;gap:8px}.is-pc .kanto-companion-portrait{aspect-ratio:2}.is-pc .kanto-companion-portrait img{height:165px!important}.is-pc .kanto-companion-facts{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.is-pc .kanto-companion-stats{grid-template-columns:1fr}.is-pc .kanto-companion-radar{max-width:200px}.is-pc .kanto-companion-moves{grid-template-columns:1fr}
.kanto-pc-header{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px;margin:0 0 14px}.kanto-pc-header :is(button,select){min-height:44px;border:0!important;border-radius:5px!important;background:#eeeef0!important;color:var(--kp-ink)!important;padding:8px 12px;font-size:14px}.kanto-pc-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(5,minmax(0,1fr));gap:8px;flex:1;min-height:0;padding:14px;border-radius:6px;background:repeating-linear-gradient(0deg,#d6d6d9 0 1px,transparent 1px 20%),repeating-linear-gradient(90deg,#d6d6d9 0 1px,#f2f2f3 1px 16.666%)}.kanto-pc-grid .kanto-pc-slot{display:grid;place-items:center;min-height:0;overflow:hidden;padding:0;border:2px solid transparent!important;border-radius:8px!important;background:#ffffff8c!important;box-shadow:none!important}.kanto-companion-panel [draggable=true]{cursor:grab}.kanto-companion-panel [data-drop=true]{outline:3px solid var(--kp-red);outline-offset:1px}.kanto-pc-transfer{flex-wrap:wrap}.kanto-companion-edit{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.kanto-companion-edit input{font:inherit;max-width:100%;padding:8px;border:1px solid #8b9eac;border-radius:4px}.kanto-pc-grid button:hover{background:#fff!important}.kanto-pc-grid button[aria-pressed=true]{border-color:var(--kp-red)!important;background:#fff!important}.kanto-pc-grid .is-empty{background:transparent!important}.kanto-pc-slot img{width:100%;height:100%;max-height:86px;object-fit:contain;image-rendering:pixelated}.kanto-pc-note{font-size:13px;color:var(--kp-muted);margin:10px 0 0}
.kanto-pc-footer>.kanto-pc-note{margin:0;padding:6px 12px;background:#fff;border-radius:6px;color:#415164}.kanto-pc-footer{grid-column:1/-1;display:grid;gap:8px}.kanto-pc-transfer{display:flex;justify-content:space-between;align-items:center;gap:12px;background:#fff;padding:8px 14px;border-radius:6px;font-size:14px}.kanto-pc-transfer>button{min-height:44px;border:0;border-radius:5px;padding:8px 20px;background:#20242b;color:#fff;font:inherit}.kanto-pc-party{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px;min-height:82px;padding:8px 12px;background:#fff;border-radius:8px}.kanto-pc-party button{display:flex;align-items:center;justify-content:center;gap:8px;min-height:64px;padding:6px 8px;border:2px solid transparent!important;border-radius:6px!important;background:#f1f1f2!important;color:var(--kp-ink)!important;box-shadow:none!important;font-size:14px}.kanto-pc-party button[aria-pressed=true]{background:#20242b!important;color:#fff!important;border-color:#fff!important}.kanto-pc-party img{width:50px;height:50px;object-fit:contain;image-rendering:pixelated}.kanto-pc-party small{display:block;font-size:11px;opacity:.7}
@container(max-width:780px){.kanto-companion-hero{grid-template-columns:130px minmax(0,1fr);gap:14px}.kanto-companion-portrait img{height:170px!important}.kanto-companion-facts{grid-template-columns:repeat(2,minmax(0,1fr))}.kanto-companion-stats{grid-template-columns:1fr}.kanto-companion-radar{max-width:220px}.kanto-companion-moves{grid-template-columns:1fr}.kanto-companion-sheet{padding:18px}.kanto-pc-party button{flex-direction:column;gap:0}.kanto-pc-party small{display:none}.kanto-pc-party img{height:40px;width:40px}}
@media(max-width:640px){.kanto-companion-panel{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr);padding:10px;gap:10px;background:linear-gradient(115deg,#d54652 0 40%,#f2d8dc 40% 44%,#edf0f3 44%)}.kanto-companion-roster{overflow:hidden;padding:0}.kanto-companion-switch{margin-bottom:8px}.kanto-companion-list{display:flex;overflow:auto;gap:8px;padding:2px}.kanto-companion-panel .kanto-companion-member{width:162px;flex:none;min-height:72px;grid-template-columns:46px minmax(0,1fr)}.kanto-companion-member img{height:46px;width:46px}.kanto-companion-member strong{font-size:14px}.kanto-companion-member small{font-size:11px}.kanto-companion-sheet{padding:14px}.kanto-companion-hero{grid-template-columns:115px minmax(0,1fr);gap:12px}.kanto-companion-portrait img{height:150px!important}.kanto-companion-tags{margin-bottom:10px}.kanto-companion-tag{font-size:11px;padding:3px 7px}.kanto-companion-panel .kanto-companion-name{font-size:24px!important}.kanto-companion-fact dd{font-size:14px}.kanto-companion-panel.is-pc{grid-template-columns:1fr;grid-template-rows:minmax(290px,1fr) minmax(150px,.7fr) auto;padding:8px;gap:8px}.is-pc .kanto-companion-roster{grid-column:1;grid-row:1;padding:10px}.is-pc .kanto-companion-sheet{grid-column:1;grid-row:2}.is-pc .kanto-companion-hero{grid-template-columns:100px minmax(0,1fr);gap:12px}.is-pc .kanto-companion-portrait img{height:110px!important}.is-pc .kanto-companion-facts{margin:10px 0}.kanto-pc-grid{padding:8px;gap:4px}.kanto-pc-header{gap:4px;margin-bottom:8px}.kanto-pc-header :is(button,select){padding:6px;font-size:12px}.kanto-pc-note{font-size:11px;margin-top:5px}.kanto-pc-footer>.kanto-pc-note{margin:0;padding:6px 12px;background:#fff;border-radius:6px;color:#415164}.kanto-pc-footer{grid-column:1;grid-row:3;gap:4px}.kanto-pc-transfer{padding:5px 10px;font-size:12px}.kanto-pc-transfer>button{min-height:40px;padding:7px 14px}.kanto-pc-party{gap:3px;min-height:58px;padding:4px}.kanto-pc-party button{font-size:10px;min-height:50px;padding:2px}.kanto-pc-party img{width:32px;height:32px}.kanto-companion-tabs{margin-top:12px}}
.kanto-companion-panel .kanto-companion-hero{
  position:relative;isolation:isolate;background:linear-gradient(112deg,#e1e9e9 0 35%,#f8faf8 35%);
  border:0;border-bottom:3px solid #b73650;border-radius:0;padding:clamp(10px,2vw,22px);
}
.kanto-companion-panel .kanto-companion-portrait{position:relative;isolation:isolate;background:transparent}
.kanto-companion-panel .kanto-companion-portrait:before{
  content:"";position:absolute;z-index:-1;width:min(90%,170px);aspect-ratio:1;left:50%;top:50%;
  transform:translate(-50%,-50%) rotate(-28deg);border:3px solid #b0c2c7;border-radius:50%;
  background:radial-gradient(circle,#f8faf8 0 13%,#b0c2c7 13.5% 16%,transparent 16.5%),
    linear-gradient(transparent 48%,#b0c2c7 48% 52%,transparent 52%);
}
.kanto-companion-panel .kanto-companion-tabs{gap:5px;border-bottom:2px solid #aabcc2}
.kanto-companion-panel .kanto-companion-fact{padding-inline:8px;border-inline-start:2px solid #c9d6d9}
@media(prefers-reduced-motion:no-preference){.kanto-companion-member,.kanto-companion-tabs button,.kanto-pc-slot{transition:background-color 120ms ease,border-color 120ms ease}}
`;  function radar(){
    const values=stats.map(([id])=>numeric(mon.个体值?.[id])),complete=values.every(n=>Number.isFinite(n)&&n>=0&&n<=31);
    const point=(i,factor)=>{const angle=-Math.PI/2+i*Math.PI/3;return [120+Math.cos(angle)*72*factor,110+Math.sin(angle)*72*factor];};
    const points=factors=>factors.map((factor,i)=>point(i,factor).map(n=>n.toFixed(3)).join(',')).join(' ');
    return h('div',null,h('svg',{className:'kanto-companion-radar',viewBox:'0 0 240 220',role:'img','aria-label':complete?'个体值雷达，固定上限31；'+stats.map(([id,label],i)=>label+' '+values[i]).join('，'):'个体值未完整记录；各项数值见表格','data-iv-max':31},
      h('title',null,'个体值 · 0—31'),[8,16,24,31].map(n=>h('polygon',{key:n,points:points(stats.map(()=>n/31)),className:'kanto-companion-radar-grid'})),
      stats.map(([id,label],i)=>{const [x,y]=point(i,1.32),[ax,ay]=point(i,1);return h('g',{key:id},h('line',{x1:120,y1:110,x2:ax,y2:ay,className:'kanto-companion-radar-grid'}),h('text',{x,y,textAnchor:'middle',dominantBaseline:'middle'},label),h('text',{x,y:y+13,textAnchor:'middle'},value(mon.个体值,id)));}),
      complete?h('polygon',{className:'kanto-companion-radar-value','data-iv-values':values.join(','),points:points(values.map(n=>n/31))}):null),
      h('div',{className:'kanto-companion-subtle',style:{textAlign:'center'}},'个体值雷达 · 各轴固定 0—31'));
  }
  const image=(m,hero=false)=>{const src=assetUrl?.(m,hero);return src?h('img',{src,alt:(m.闪光===true?'闪光':'')+(m.昵称||'宝可梦'),loading:hero?'eager':'lazy',decoding:'async',draggable:false}):null;};
  const hp=mon?.当前HP,maxhp=mon?.能力值?.hp,hpRatio=Number.isFinite(hp)&&maxhp>0?Math.max(0,Math.min(1,hp/maxhp)):0;
  return h('div',{className:'kanto-companion-panel'+(inPc?' is-pc':''),'aria-label':'宝可梦个体资料'},h('style',null,css),
    h('aside',{className:'kanto-companion-roster'},h('div',{className:'kanto-companion-switch','aria-label':'伙伴存放位置'},[['party','同行',party],['pc','电脑',pc]].map(([id,label,list])=>h('button',{key:id,type:'button','aria-pressed':collection===id,onClick:()=>{
      setCollection(id);
      if(id==='pc'){const slot=slots.findIndex(m=>m?.uid===selectedUid);if(slot>=0)setBoxIndex(Math.floor(slot/boxSize));else showBox(boxIndex);}
      else if(!party.some(m=>m.uid===selectedUid))onSelect?.(party[0]?.uid||'');
    }},label+' '+list.length))),
      inPc?h(R.Fragment,null,
        h('div',{className:'kanto-pc-header'},
          h('button',{type:'button',disabled:boxIndex===0,onClick:()=>showBox(boxIndex-1)},'上一箱'),
          h('select',{'aria-label':'选择电脑箱子',value:boxIndex,onChange:event=>showBox(Number(event.target.value))},Array.from({length:boxCount},(_,index)=>h('option',{key:index,value:index},`箱子 ${index+1} · ${slots.slice(index*boxSize,(index+1)*boxSize).filter(Boolean).length}/${boxSize}`))),
          h('button',{type:'button',disabled:boxIndex>=boxCount-1,onClick:()=>showBox(boxIndex+1)},'下一箱')),
        h('div',{className:'kanto-pc-grid','aria-label':`箱子 ${boxIndex+1}`},Array.from({length:boxSize},(_,index)=>{
          const m=mons[index];
          return m?h('button',{key:m.uid,type:'button',className:'kanto-pc-slot','aria-pressed':m.uid===mon?.uid,'aria-label':m.昵称+' · Lv.'+m.等级+(m.闪光===true?' · 闪光':''),...destination('pc',boxIndex*boxSize+index,m),...draggable(m)},image(m))
            :h('button',{key:'empty-'+index,type:'button',className:'kanto-pc-slot is-empty','aria-label':`箱子 ${boxIndex+1} 空位 ${index+1}`,disabled:!canMove,...destination('pc',boxIndex*boxSize+index,null)});
        })),
        h('p',{className:'kanto-pc-note'},`电脑共 ${pc.length} / ${boxCount*boxSize} 只`),
        native.storage?.reason?h('p',{className:'kanto-pc-note'},native.storage.reason):null)
      :h('div',{className:'kanto-companion-list'},party.length?party.map(m=>h('button',{key:m.uid,type:'button',className:'kanto-companion-member','aria-pressed':m.uid===mon?.uid,onClick:()=>onSelect?.(m.uid)},image(m),h('span',null,h('strong',null,m.昵称),h('small',null,'Lv.'+(m.等级??'—')+(m.闪光===true?' · 闪光':'')),h('small',null,'HP '+(m.当前HP??'—')+'/'+(m.能力值?.hp??'—')+(m.当前HP===0?' · 已倒下':''))))):h('p',{className:'kanto-companion-empty'},'这里暂时没有伙伴。'))),
    mon?h('article',{className:'kanto-companion-sheet','data-companion-uid':mon.uid},
      h('header',{className:'kanto-companion-hero'},h('div',{className:'kanto-companion-portrait'},image(mon,true)),h('div',null,
        h('div',{className:'kanto-companion-number'},'No. '+String(mon.图鉴编号??'—').padStart(3,'0')+' · Lv.'+(mon.等级??'—')),
        h('h2',{className:'kanto-companion-name'},mon.昵称||species.name||'宝可梦'),
        h('div',{className:'kanto-companion-tags'},(species.types||mon.属性||[]).map(type=>h('span',{className:'kanto-companion-tag',key:type,style:{background:typeColors[type]||'#677586',color:'#fff'}},typeName(type))),mon.闪光===true?h('span',{className:'kanto-companion-tag is-shiny'},'闪光'):null,h('span',{className:'kanto-companion-tag'},mon.当前HP===0?'已倒下':statusName(mon.状态))),
        h('div',{className:'kanto-companion-hp'},h('span',null,'体力'),h('span',null,(hp??'—')+' / '+(maxhp??'—'))),h('div',{className:'kanto-companion-meter','aria-hidden':true},h('span',{style:{width:hpRatio*100+'%'}})),
        h('div',{className:'kanto-companion-subtle',style:{marginTop:7}},!selectedInPc&&party[0]?.uid===mon.uid?'正在领队':selectedInPc?'存放于电脑':'同行伙伴'))),
      h('dl',{className:'kanto-companion-facts'},row('性格',h(R.Fragment,null,natureName,trainingNatureName?h('div',{className:'kanto-companion-subtle'},'薄荷能力修正：'+trainingNatureName):null,h('div',{className:'kanto-companion-subtle'},effects?effects[0]&&effects[1]?statName(effects[0])+' +10% · '+statName(effects[1])+' −10%':'能力无修正':'能力修正未返回'))),row('特性',abilityName),row('携带道具',mon.携带道具?lookup(definitions,mon.携带道具)?.name||mon.携带道具:'无'),row('亲密与羁绊',h(R.Fragment,null,h('div',null,'亲密度 '+friendship),h('div',{className:'kanto-companion-subtle'},'信赖 '+trust+' · '+(bond.心情||'心情未记录'))))),
      mon.图鉴编号===349||Number.isFinite(mon.美丽度)?h('dl',{className:'kanto-companion-facts'},row('美丽度',mon.美丽度??0)):null,
      ability?.description?h('p',{className:'kanto-companion-subtle'},ability.description):h('div',{className:'kanto-companion-subtle'},'特性说明未返回'),
      h('div',{className:'kanto-companion-tabs','aria-label':'资料分类'},[['info','资料'],['battle','能力与招式']].map(([id,label])=>h('button',{key:id,type:'button','aria-pressed':detail===id,onClick:()=>setDetail(id)},label))),
      detail==='battle'?h('section',{className:'kanto-companion-section',style:{borderTop:0,marginTop:0}},h('h3',null,'个体与能力'),h('div',{className:'kanto-companion-stats'},radar(),h('table',{className:'kanto-companion-table'},h('caption',{className:'kanto-companion-subtle'},'当前能力 / 个体值 IV / 努力值 EV'),h('thead',null,h('tr',null,['能力','当前','IV','EV'].map(text=>h('th',{key:text,scope:'col'},text)))),h('tbody',null,stats.map(([id,label])=>h('tr',{key:id},h('th',{scope:'row'},label,effects?.[0]===id?h('span',{className:'kanto-companion-nature-marker'},'性格 +10%'):effects?.[1]===id?h('span',{className:'kanto-companion-nature-marker'},'性格 −10%'):null),h('td',null,value(mon.能力值,id)),h('td',null,value(mon.个体值,id),mon.极限训练===true||mon.极限训练项?.includes(id)?'（训练为31）':''),h('td',null,value(mon.努力值,id))))))),
        h('div',{className:'kanto-companion-subtle',style:{marginTop:10}},'累计经验 '+(mon.经验??'未记录')+' · 已分配努力值 '+(stats.every(([id])=>Number.isFinite(numeric(mon.努力值?.[id])))?stats.reduce((sum,[id])=>sum+numeric(mon.努力值[id]),0)+' / 510':'未完整记录'))):null,
      detail==='battle'?h('section',{className:'kanto-companion-section',style:{borderTop:0,marginTop:0}},h('h3',null,'招式'),h('div',{className:'kanto-companion-moves'},Array.from({length:4},(_,i)=>{
        const slot=mon.招式?.[i];
        if(!slot)return h('div',{key:i,className:'kanto-companion-move kanto-companion-subtle'},'空招式槽');
        const id=typeof slot==='string'?slot:slot.id,custom=slot.自创;
        const move=custom?{...custom,type:custom.type[0].toUpperCase()+custom.type.slice(1),category:custom.category[0].toUpperCase()+custom.category.slice(1)}:lookup(native.moves,id)||{};
        return h('div',{key:i,className:'kanto-companion-move'},
          h('div',{className:'kanto-companion-move-head'},h('strong',null,move.name||id),h('span',null,'PP '+(slot.PP??'—')+'/'+(slot.PP上限??'—'))),
          h('small',null,[move.typeName||typeName(move.type),({Physical:'物理',Special:'特殊',Status:'变化'})[move.category],move.power>0?'威力 '+move.power:move.power===0?'威力 —':null,move.accuracy===true?'必中':Number.isFinite(move.accuracy)?'命中 '+move.accuracy:null].filter(Boolean).join(' · ')),
          h('p',null,move.description||'招式说明未返回'));
      }))):null,
      detail==='info'?h('details',{className:'kanto-companion-section',style:{borderTop:0,marginTop:0},'aria-label':'伙伴旅行册'},
        h('summary',null,'我们的旅途'),
        mon.初遇手记?h('section',null,h('h4',null,'初遇手记'),h('p',{style:{whiteSpace:'pre-wrap'}},mon.初遇手记)):null,
        (mon.同行片段||[]).slice().reverse().map(entry=>h('article',{key:entry.turn,className:'kanto-companion-memory'},
          h('strong',null,(entry.line===mon.初遇手记?'初遇 · ':'')+'第 '+entry.turn+' 轮 · '+entry.place),entry.line!==mon.初遇手记?h('p',null,entry.line):null,h('p',{className:'kanto-companion-subtle'},entry.scene))),
        mon.旅程记录?.uid===mon.uid?h(R.Fragment,null,
          h('dl',{className:'kanto-companion-facts'},...['firstSeen','obtained'].map(key=>{const fact=mon.旅程记录[key];return row(key==='firstSeen'?'初次相遇':'成为伙伴',fact?fact.place+' · 第 '+fact.turn+' 轮'+(fact.source?' · '+fact.source:''):'尚无地点记录');})),
          (mon.旅程记录.events||[]).length?mon.旅程记录.events.map(entry=>h('article',{className:'kanto-companion-memory',key:entry.id},h('strong',null,entry.title),h('div',{className:'kanto-companion-subtle'},entry.place+' · 第 '+entry.turn+' 轮'+(entry.actor?' · '+entry.actor:'')),entry.quote?h('p',null,entry.quote):null)):(mon.同行片段?.length?null:h('p',null,'下一段共同经历会记在这里。'))):(mon.同行片段?.length?null:h('p',null,'尚未记录这位伙伴的旅途经历。')),
        ...Object.values(native.hall||{}).filter(entry=>entry.team?.some(member=>member.uid===mon.uid)).map(entry=>h('article',{className:'kanto-companion-memory',key:entry.kind},h('h3',null,entry.title),h('p',null,'冠军决战 · '+entry.opponent+' · '+entry.turns+' 回合'),...entry.team.map(member=>h('div',{key:member.uid},member.name+' Lv.'+member.level+' · '+(member.participated?'实际登场':'随队登记，本场未登场')))))):null,
      detail==='info'?h('section',{className:'kanto-companion-section',style:{borderTop:0,marginTop:0},'aria-label':'羁绊与同行'},h('h3',null,'羁绊与同行'),
        h('dl',{className:'kanto-companion-facts'},row('亲密度',friendship),row('伙伴信赖',trust),row('当前心情',bond.心情||'未记录'),row('同行状态',bondBenefit?.currentTier||'未记录')),

        h('div',{className:'kanto-companion-actions'},renderBondActions?.(mon,selectedInPc)),
        memories.length?h('details',{key:mon.uid+'-memories',className:'kanto-companion-section'},h('summary',null,'共同记忆 · '+memories.length),memories.map((memory,i)=>h('div',{key:i,className:'kanto-companion-memory'},h('div',{className:'kanto-companion-subtle'},'故事轮次 '+memory.故事轮次),h('p',null,memory.事件)))):null):null,
      detail==='info'&&mon.野外初遇?.uid===mon.uid&&mon.野外初遇.beats?.length?h('section',{className:'kanto-companion-section'},h('h3',null,'初遇 · '+mon.野外初遇.place),mon.野外初遇.beats.slice(-3).map((beat,i)=>h('div',{key:i,className:'kanto-companion-memory'},h('div',{className:'kanto-companion-subtle'},'故事轮次 '+beat.turn),h('p',null,beat.player+'。'+beat.reply)))):null,
      detail==='info'&&mon.持有邮件?.message?h('details',{className:'kanto-companion-section'},h('summary',null,'携带的信'),h('p',null,mon.持有邮件.message)):null,
      detail==='info'?h('details',{className:'kanto-companion-section'},h('summary',null,'个体记录'),h('dl',{className:'kanto-companion-facts'},row('个体编号',mon.uid),row('性别',({M:'雄性',F:'雌性',N:'无性别',male:'雄性',female:'雌性'})[mon.性别]||mon.性别||'未记录'),row('来源',mon.收服来源||'未记录'),row('当前物种',species.name||'No. '+mon.图鉴编号))):null,
      h('div',{className:'kanto-companion-actions'},h('button',{type:'button',disabled:busy||!native.canManage,onClick:()=>setEditing({uid:mon.uid,value:mon.昵称})},'编辑昵称')),
      editing?.uid===mon.uid?h('form',{className:'kanto-companion-edit',onSubmit:async event=>{event.preventDefault();const result=await mutate?.('party',{operation:'rename',uid:mon.uid,nickname:editing.value});if(result!==false){setEditing(null);setMessage('昵称已保存。');}}},h('label',{htmlFor:nicknameId},'伙伴昵称'),h('input',{id:nicknameId,value:editing.value,maxLength:24,required:true,onChange:event=>setEditing({...editing,value:event.target.value}),disabled:busy}),h('button',{type:'submit',disabled:busy||!editing.value.trim()||[...editing.value.trim()].length>12},'保存昵称'),h('button',{type:'button',disabled:busy,onClick:()=>setEditing(null)},'取消编辑')):null,
      !inPc?h('div',{className:'kanto-companion-actions'},renderActions?.(mon,party.indexOf(mon),false)):null)
    :h('div',{className:'kanto-companion-sheet kanto-companion-empty'},inPc?'这一箱是空的。选择下方同行伙伴即可存入电脑。':'选择第一位伙伴后，这里会显示它的详细资料。'),
    inPc?h('footer',{className:'kanto-pc-footer'},
      h('p',{className:'kanto-pc-note',role:'status'},moving?'已拿起伙伴：点击目标格移动或交换，也可切换箱子。':message||'拖动伙伴到箱子或同行位置；也可先点「移动 / 交换」，再点目标格。'),
      h('div',{className:'kanto-pc-transfer'},h('span',null,mon?(mon.昵称+' · '+(selectedInPc?'电脑中':'同行中')):'选择一位伙伴'),
        moving?h('button',{type:'button',disabled:busy,onClick:()=>setMoving('')},'取消移动'):mon?h('button',{type:'button',disabled:!canMove,onClick:()=>{setMoving(mon.uid);setMessage('');}},'移动 / 交换'):null,
        mon?renderActions?.(mon,(selectedInPc?mons:party).indexOf(mon),selectedInPc,true):null),
      h('div',{className:'kanto-pc-party','aria-label':'同行队伍'},Array.from({length:6},(_,index)=>{const m=party[index];return h('button',{key:m?.uid||'empty-party-'+index,type:'button',disabled:!m&&!canMove,'aria-label':m?m.昵称+' · 同行位置 '+(index+1):'同行空位 '+(index+1),'aria-pressed':Boolean(m&&selectedFromParty&&m.uid===mon?.uid),...destination('party',index,m),...draggable(m)},m?image(m):null,h('span',null,m?m.昵称:'空位',m?h('small',null,'Lv.'+m.等级):null));}))):null);

}


function PokemonNamingForm({R,mon,busy=false,error,onSave,onSkip,onBack}) {
 const h=R.createElement,[nickname,setNickname]=R.useState(mon.昵称||''),id=R.useId();
 const value=nickname.trim(),valid=value.length>0&&[...value].length<=12;
 return h('form',{onKeyDown:event=>event.stopPropagation(),className:'kanto-naming-form','aria-labelledby':id+'-title',
  onClick:event=>event.stopPropagation(),onSubmit:event=>{event.preventDefault();if(valid&&!busy)onSave(value);}},
  h('style',null,NAMING_STYLE),
  h('h2',{id:id+'-title'},'给'+mon.昵称+'起昵称'),
  h('label',{htmlFor:id},'伙伴昵称（1–12 个字）'),
  h('input',{id,value:nickname,maxLength:24,required:true,disabled:busy,autoFocus:Boolean(onBack),
   onChange:event=>setNickname(event.target.value),name:'nickname',enterKeyHint:'done'}),
  error?h('p',{role:'alert'},error):null,
  h('div',{className:'kanto-name-actions'},
   h('button',{type:'submit',disabled:busy||!valid},'确认昵称'),
   h('button',{type:'button',disabled:busy,onClick:onSkip},'保留原名'),
   onBack?h('button',{type:'button',className:'kanto-name-return',onClick:onBack},'返回舞台'):null));
}
const NAMING_STYLE=`
.kanto-encounter-dock .kanto-naming-form{width:min(100%,450px);margin-inline:auto}
.kanto-naming-form.kanto-naming-form{box-sizing:border-box;display:grid;gap:10px;min-width:0;padding:clamp(14px,3vw,23px);border:1px solid #aab3bd;border-block-start:4px solid #b73650;border-radius:6px;background:#fff;color:#202731;text-align:start;font:15px/1.5 system-ui,sans-serif;pointer-events:auto}
.kanto-naming-form h2{margin:0 0 4px;color:inherit;font:700 22px/1.24 system-ui,sans-serif}
.kanto-naming-form label{font:600 14px/1.35 system-ui,sans-serif;color:#4b5564}
.kanto-naming-form input{box-sizing:border-box;width:100%;min-height:44px;padding:7px 10px;border:1px solid #aab3bd;border-radius:4px;background:#f6f7fa;color:inherit;font:16px/1.4 system-ui,sans-serif}
.kanto-naming-form [role=alert]{margin:0;color:#a52036}
.kanto-name-actions{display:flex;gap:7px;flex-wrap:wrap;margin-top:4px}
.kanto-naming-form .kanto-name-actions button{min-height:44px;padding:6px 11px;border:1px solid #aab3bd;border-radius:4px;background:#f6f7fa;color:#202731;font:650 14px/1.35 system-ui,sans-serif;cursor:pointer}
.kanto-naming-form .kanto-name-actions button[type=submit]{background:#202731;border-color:#202731;color:#fff}
.kanto-naming-form .kanto-name-actions .kanto-name-return{background:transparent;border-color:transparent;margin-inline-start:auto}
.kanto-naming-form :is(button,input):focus-visible{outline:2px solid #b73650;outline-offset:2px}
.kanto-naming-form button:disabled{opacity:.58;cursor:default}
`;
  function StageMoments({ui,gameId,data,stageAssets,speed,reduced,questTitle,mode,questOnStage,opening}){
    const marker=useRef(null),director=useRef(null),visuals=useRef(null),latest=useRef(null);
    const loadView=()=>staticRequest('native-view',gameId,()=>readResources(ui,gameId,'battle'));
    latest.current={world:data?.world,settings:{speed,reduced,questTitle,questOnStage,opening,battleResult:data?.world?.战斗?.奖励,catalog:data?.cosmetics?.catalog||[...(data?.native?.cosmetics?.catalog||[]),...(data?.native?.cosmetics?.rewards||[])],
      loadArtwork:async id=>{
        const view=stageAssets||await loadView();
        const file=view.fxFiles?.[id+'.png'];
        return view.fxAssetRoot&&file?view.fxAssetRoot+file:null;
      },
      loadOpening:async()=>{
        const view=stageAssets||await loadView(),base=view.assetRoot;
        return {map:base+'assets/maps/kanto-region-painted-v1.png',
          partners:[{id:1,name:'妙蛙种子',color:'#76bfa282'},{id:4,name:'小火龙',color:'#e29b6e91'},{id:7,name:'杰尼龟',color:'#7bbddc91'}]
            .map(item=>({...item,src:ASSET_ROOT+'kanto-ui/partner-'+item.id+'.webp'}))};
      }}};
    useEffect(()=>{
      if(!window.KantoJourneyFx||!marker.current)return;
      const parent=marker.current.closest('.fork-gal-stage')||marker.current.parentElement;
      visuals.current=window.KantoStageFx?.mount(parent);
      const host=parent.ownerDocument.createElement('div');host.className='kanto-journey-moments';
      Object.assign(host.style,{position:'absolute',inset:'0',zIndex:'80',pointerEvents:'none',overflow:'hidden'});parent.appendChild(host);
      director.current=window.KantoJourneyFx.watch(host,gameId);
      director.current.update(latest.current.world,latest.current.settings);
      return()=>{director.current?.dispose();director.current=null;visuals.current?.dispose();visuals.current=null;host.remove();};
    },[gameId]);
    useEffect(()=>{director.current?.update(latest.current.world,latest.current.settings);},[data,speed,reduced,questTitle,questOnStage,opening]);
    const location=data?.world?.地图;
    useEffect(()=>{
      visuals.current?.update({mode,reduced,locationId:location?.节点,locationName:location?.地点});
    },[mode,location?.节点,location?.地点,reduced]);
    return h('span',{ref:marker,hidden:true,'data-kanto-moment-anchor':true});
  }
  const STATIC_REQUEST_LIMIT=24;
  function turnStateChanged(previous,next){
    return previous.turn!==next.turn||previous.textVersion!==next.textVersion||
      previous.busy!==next.busy||previous.generating!==next.generating||
      previous.settling!==next.settling||previous.settled!==next.settled;
  }
  const frlgRuntimeRequests=new Map();
  function loadFrlgRuntime(revision,runtimeRevision,priority='auto'){
    if(typeof revision!=='string'||! /^[0-9a-f]{16}$/.test(revision)||typeof runtimeRevision!=='string'||! /^[0-9a-f]{64}$/.test(runtimeRevision))return Promise.reject(new Error('FRLG runtime revision无效。'));
    const assetBase=new URL(ASSET_ROOT,window.location.origin).href;
    const url=new URL('data/frlg-animation-runtime.json',assetBase).href,key=revision+'\n'+runtimeRevision;
    let entry=frlgRuntimeRequests.get(key);if(entry){frlgRuntimeRequests.delete(key);frlgRuntimeRequests.set(key,entry);return entry.promise;}
    entry={promise:null};
    const canVerifyHash=typeof globalThis.crypto?.subtle?.digest==='function';
    const controller=typeof AbortController==='function'?new AbortController():null;
    const timer=controller?setTimeout(()=>controller.abort(),2500):null;
    const settings={signal:controller?.signal,priority};
    const request=(async()=>{
      if(typeof DecompressionStream==='function'){
        try{
          const packed=await fetch(url+'.gz?v='+runtimeRevision,settings);
          if(packed.ok)return await new Response(packed.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        }catch(error){if(controller?.signal.aborted)throw error;}
      }
      const response=await fetch(url,{...settings,cache:'no-cache'});
      if(!response.ok)throw new Error('FRLG runtime HTTP '+response.status);
      return response.arrayBuffer();
    })();
    entry.promise=request.then(async bytes=>{
      if(canVerifyHash){
        const digest=await globalThis.crypto.subtle.digest('SHA-256',bytes);
        const actual=[...new Uint8Array(digest)].map(value=>value.toString(16).padStart(2,'0')).join('');
        if(actual!==runtimeRevision)throw new Error('FRLG runtime SHA-256 mismatch');
      }
      return JSON.parse(new TextDecoder().decode(bytes));
    }).then(data=>{
      if(data?.format!=='dsh-frlg-animation-runtime/1'||data.runtimeVersion!==2||data.source?.revision!=='ce6406d8c2eaf46d543c8a2606de0c3cb1951982'||!Array.isArray(data.nodes)||data.nodes.length!==8847||!data.assets||Object.keys(data.assets).length!==193)throw new Error('FRLG runtime schema/revision mismatch');
      if(!canVerifyHash&&frlgRuntimeRequests.get(key)===entry)frlgRuntimeRequests.delete(key);
      return data;
    }).finally(()=>{if(timer)clearTimeout(timer);}).catch(error=>{if(frlgRuntimeRequests.get(key)===entry)frlgRuntimeRequests.delete(key);throw error;});
    frlgRuntimeRequests.set(key,entry);while(frlgRuntimeRequests.size>4)frlgRuntimeRequests.delete(frlgRuntimeRequests.keys().next().value);return entry.promise;
  }
  // The battle player owns BGM until the native overlay closes.
  const BATTLE_STAGE_HOLD={packId:'833588b3-1d04-592d-91c0-670e1f19599b',kind:'music',assetId:'kanto-battle-audio-hold'};
  const battleTrackIds={wildVictory:'wildvictory',trainerVictory:'trainervictory',gymVictory:'gymvictory'};
  function postStageBattleMusic(gameId,key,loop,battleId){
    const alias=typeof key==='string'&&/^[a-z][a-z0-9-]*$/i.test(key)?battleTrackIds[key]||key:'';
    const ref=alias?{...BATTLE_STAGE_HOLD,assetId:'battle-'+alias}:BATTLE_STAGE_HOLD;
    window.dispatchEvent(new CustomEvent('kanto-battle-music',{detail:{gameId,ref,loop:alias?loop:true,playbackKey:battleId||''}}));
  }
  const modes=new Set(['story','battle','party','bag','quests','shop','map']);
  const managementPages=new Set(['party','bag','map']);
  const routes=new Set(['frlg-runtime','dex','mvu','state','presentation','battle','action','battle-dialogue','item-preview','travel','starter','heal','shop','item','box','learn','learn-battle','party','scene','settings','gadget']);
  // 素材包的基址（view / stage-assets 返回）。有它就从包取图，没有才退回插件目录。
  const assetRevisions=new Map();
  const asset=(ui,file,resources)=>{
    if(!(typeof file==='string'&&/^assets\/[a-z0-9_./-]+$/i.test(file)&&!file.includes('..')))return '';
    const compact=/^assets\/trainers\/compact-stage\/([a-f0-9]{64}\.webp)$/u.exec(file);
    const shared=resources?.nativeAssetRoot&&(resources.nativeAssets?.[file]||(compact&&'media/'+compact[1]));
    const url=shared?resources.nativeAssetRoot+shared:(resources?.assetRoot||MEDIA_ROOT)+file;
    return url+(url.includes('?')?'&':'?')+'kantoRev='+encodeURIComponent(resources?.assetRevision||VERSION);
  };
  function storyTrack(data,manifest,beat){
    const world=data?.world,theater=data?.theater;if(!world||!manifest)return null;
    let key=manifest.locations?.[world.地图?.节点]||'pallet';
    const action=world.剧情?.剧场?.最近动作,dialogue=String(theater?.dialogue||''),speaker=String(beat?.speaker||'');
    if(theater?.id==='oak-lab')key=manifest.events?.opening;
    else if(world.战斗?.状态==='pending'&&theater?.id==='rival-opening')key=manifest.events?.rivalAppears;
    else if(action==='heal'&&/乔伊|中心|恢复/.test(speaker+String(beat?.text||'')))key=manifest.events?.pokemonCenter;
    else if(action==='challenge-gym'&&world.战斗?.状态!=='finished')key=manifest.events?.gymInterior;
    if(/圣特安努|圣安奴/.test(dialogue))key=manifest.events?.ssAnne||key;
    else if(/西尔佛公司/.test(dialogue))key=manifest.events?.silphCo||key;
    else if(/宝可梦大宅|宝可梦屋/.test(dialogue))key=manifest.events?.pokemonMansion||key;
    else if(world.战斗?.状态==='pending'&&/火箭队/.test(theater?.person?.name||speaker))key=manifest.events?.rocketAppears||key;
    const event=beat?.musicEvent||data?.presentation?.scene?.musicEvent;if(event&&manifest.events?.[event])key=manifest.events[event];
    return manifest.tracks?.[key]?{id:key,...manifest.tracks[key]}:null;
  }
  const notify=id=>listeners.forEach(fn=>fn(id));
  const stageBundles=new Map();
  const resourceReads=new Map();
  function publicResource(kind,priority='auto'){
    if(!resourceReads.has(kind)){
      const task=fetch(ASSET_ROOT+'data/'+kind+'.json.gz?v='+VERSION,{priority}).then(response=>{
        if(!response.ok)throw Error('资料读取失败');
        return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
      }).catch(error=>{resourceReads.delete(kind);throw error;});
      resourceReads.set(kind,task);
    }
    return resourceReads.get(kind);
  }
  async function readNativeState(ui,gameId,view){
    const request={gameId,view,...(view==='opening-stage'?{compactStorage:true}:{})};
    const call=args=>ui.callHost(PLUGIN+'/native-state',args);
    if(typeof DecompressionStream!=='function')return call(request);
    const state=await call({...request,separateFigures:true});
    return withNativeFigures(ui,gameId,state,view);
  }
  async function withNativeFigures(ui,gameId,state,view){
    if(!state?.native?.separateFigures)return state;
    try{
      const figures=await publicResource('figures');
      return {...state,native:{...state.native,...figures}};
    }catch{return ui.callHost(PLUGIN+'/native-state',{gameId,view,...(view==='opening-stage'?{compactStorage:true}:{})});}
  }
  function prepareBattleFiles(preloadAnimation=false){
    if(typeof DecompressionStream!=='function')return;
    publicResource('battle','low').then(bundle=>{
      if(preloadAnimation)return loadFrlgRuntime(bundle.sourceAnimationRevision,bundle.runtimeRevision,'low');
    }).catch(()=>{});
    publicResource('dex','low').catch(()=>{});
  }
  function nativeDex(ui,gameId){
    const fallback=()=>ui.callHost(PLUGIN+'/dex',{gameId});
    return typeof DecompressionStream==='function'?publicResource('dex').catch(fallback):fallback();
  }
  async function readResources(ui,gameId,kind,previous){
    const route=PLUGIN+(kind==='stage'?'/stage-assets':'/view');
    const request={gameId,...(kind==='stage'?{knownRevision:previous?.assetRevision}:{native:true})};
    const fallback=()=>ui.callHost(route,request);
    if(typeof DecompressionStream!=='function')return fallback();
    const bindingRead=ui.callHost(route,{...request,bindingsOnly:true});
    const readFiles=()=>publicResource(kind).catch(()=>null);
    const [bindings,prefetched]=await Promise.all([bindingRead,previous?null:readFiles()]);
    if(bindings.unchanged)return bindings;
    const files=previous?await readFiles():prefetched;
    if(!files)return fallback();
    const bundle={...files,...bindings};
    if(kind==='battle'){
      const native=files.nativeRuntimeData.__KANTO_NATIVE_ASSETS__,base=bindings.assetRoot;
      bundle.css=files.css.replace(/url\(\s*(["']?)(?:\.\/)?(assets\/[a-z0-9_./-]+)\1\s*\)/gi,(_,quote,file)=>{
        const url=bindings.nativeAssetRoot&&native[file]?bindings.nativeAssetRoot+native[file]:base+file;
        return 'url("'+url.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'")';
      });
    }
    return bundle;
  }
  async function loadStageAssets(ui,gameId){
    const previous=stageBundles.get(gameId);
    const result=await readResources(ui,gameId,'stage',previous);
    if(previous&&result.unchanged&&result.assetRevision===previous.assetRevision)return previous;
    stageBundles.delete(gameId);stageBundles.set(gameId,result);
    if(stageBundles.size>4)stageBundles.delete(stageBundles.keys().next().value);
    return result;
  }
  async function freshAssets(gameId,load){
    const bundle=await load(),key=String(gameId),revision=bundle?.assetRevision||VERSION;
    if(assetRevisions.get(key)!==revision){
      for(const cacheKey of staticRequests.keys())if(cacheKey.endsWith(':'+key))staticRequests.delete(cacheKey);
      assetRevisions.set(key,revision);
    }
    return bundle;
  }
  function staticRequest(kind,gameId,load){
    const key=VERSION+':'+(assetRevisions.get(String(gameId))||'unbound')+':'+kind+':'+String(gameId);let entry=staticRequests.get(key);
    if(entry){staticRequests.delete(key);staticRequests.set(key,entry);return entry.promise;}
    entry={promise:null};entry.promise=Promise.resolve().then(load).catch(error=>{if(staticRequests.get(key)===entry)staticRequests.delete(key);throw error;});
    staticRequests.set(key,entry);while(staticRequests.size>STATIC_REQUEST_LIMIT)staticRequests.delete(staticRequests.keys().next().value);
    return entry.promise;
  }
  function documentFor(bundle,base,query,musicManaged=false){
    const q=value=>String(value).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    const boot=JSON.stringify({query,musicManaged}).replace(/</g,'\\u003c');
    // 素材在人物卡的素材包里；插件页面本身仍从 plugins/<插件>/assets/web/ 读。
    const assetRoot=String(bundle.assetRoot||'');
    const assetBoot=`window.__KANTO_SOURCE_ANIMATION_REVISION__=${JSON.stringify(bundle.sourceAnimationRevision||'')};window.__KANTO_RUNTIME_REVISION__=${JSON.stringify(bundle.runtimeRevision||'')};window.__KANTO_ASSET_ROOT__=${JSON.stringify(assetRoot).replace(/</g,'\\u003c')};window.__KANTO_FX_ASSET_ROOT__=${JSON.stringify(String(bundle.fxAssetRoot||'')).replace(/</g,'\\u003c')};window.__KANTO_FX_FILES__=${JSON.stringify(bundle.fxFiles||{}).replace(/</g,'\\u003c')};`;
    const nativeAssetBoot=`window.__KANTO_NATIVE_ASSET_ROOT__=${JSON.stringify(bundle.nativeAssetRoot||'').replace(/</g,'\\u003c')};window.__KANTO_NATIVE_ASSETS__=${JSON.stringify(bundle.nativeRuntimeData?.__KANTO_NATIVE_ASSETS__||{}).replace(/</g,'\\u003c')};`;
    return bundle.html.replace(/<script src="\.\/atelier-art\.cjs" defer><\/script>/gi,'').replace(/<link\b[^>]*href=["']\.\/(?:style|battle-theme|tools-panel|cosmetic-fx|shiny-fx|important-battle|battle-camera|doubles-ui|classic-services|tile-world-ui|map-panzoom|journey-ui|party-summary|battle-readability|journey-modern|field-guide)\.css["'][^>]*>/gi,'')
      .replace(/<script\b[^>]*src=["']\.\/(?:app|audio|stage-fx|atelier-art|journey-fx|battle-fx-map|frlg-cry-audio|frlg-se-audio|frlg-source-animation|move-status-scenes|tools-panel|cosmetic-fx|shiny-fx|important-battle|battle-camera|doubles-ui|classic-services-ui|tile-world-ui|map-panzoom)\.js["'][^>]*><\/script>/gi,'')
      .replace(/<head>/i,()=>`<head><base href="${q(base)}"><style>${bundle.css.replace(/<\/style/gi,'<\\/style')}</style><script>${assetBoot}${nativeAssetBoot}window.__KANTO_EMBED__=${boot};<\/script>`)
      .replace(/<\/body>/i,()=>`<script>${bundle.js.replace(/<\/script/gi,'<\\/script')}<\/script></body>`);
  }
// KANTO INCLUDE UI battle-frame.js
// KANTO INCLUDE UI portrait-and-dialogue.js
// KANTO INCLUDE UI facilities.js
// KANTO INCLUDE UI quest-dialogue.js
// KANTO INCLUDE UI story-dialogue.js
// KANTO INCLUDE UI scene-routing.js
// KANTO INCLUDE UI theater.js

// KANTO INCLUDE UI stage-adapter.js
// KANTO INCLUDE UI scene-styles.js
// KANTO INCLUDE UI stage-commands.js
// KANTO INCLUDE UI field-actions.js
// KANTO INCLUDE UI trial-ui.js
// KANTO INCLUDE UI scene-hud.js

// KANTO INCLUDE UI stage-settings.js
// KANTO INCLUDE UI native-stage.js

// KANTO INCLUDE UI dock-styles.js
  const surfaces=new Map();
// KANTO INCLUDE UI integrated-styles.js
  const managementSurfaces=new Map();
  function openManagementSurface(ctx,id,mode,prepare){
    if(managementSurfaces.has(id))return;
    const handle=ctx.tavernUi.openOverlay({gameId:id,dismissible:true,
      render:({close})=>h(NativeStage,{ctx,gameId:id,nativeHost:true,managementOverlay:true,managementMode:mode,
        onManagementPrepare:prepare?option=>{close();prepare(option);}:undefined,close}),
      onClose:()=>{managementSurfaces.delete(id);refreshStage(id);}});
    managementSurfaces.set(id,handle);
  }
  function sceneProtocol(ui){
    const capabilities=ui.getCapabilities?.()||{};
    if(capabilities.stageScene>=1&&typeof ui.openStageScene==='function')return {open:ui.openStageScene,provider:capabilities.stageSceneProvider>=1?ui.registerStageSceneProvider:null};
    return typeof ui.openCandidateStageScene==='function'?{open:ui.openCandidateStageScene,provider:ui.registerCandidateStageSceneProvider}:null;
  }
  function HostSurface({ctx,gameId,close,fullscreen=true,embedded=false,stageReady=true,stageTurn,atEnd,setStageInteractive,setStageMusic,setStageScene,stageDock=false,settingsOnly=false,onSettingsSaved}){
    const [stage,setStage]=useState(null);
    useEffect(()=>{
      if(settingsOnly||stageDock)return;
      let active=true;
      const stop=ctx.tavernUi.watchStage?.(gameId,value=>{if(active)setStage(value);});
      if(!stop)ctx.tavernUi.getStage?.(gameId)?.then(value=>{if(active)setStage(value);}).catch(()=>{});
      return()=>{active=false;stop?.();};
    },[gameId]);
    return h('div',{'data-kanto-stage-owner':gameId,style:{display:'contents'}},h(NativeStage,{ctx,gameId,stage,nativeHost:true,fullscreen,embedded,stageReady,stageTurn,atEnd,setStageInteractive,setStageMusic,setStageScene,close,stageDock,settingsOnly,onSettingsSaved}));
  }
  const companionDrafts=new Map();
  function CompanionPage({ctx,gameId,close,onSent=close,initialUid=''}){
    const ui=ctx.tavernUi, [view,setView]=useState(null),[uid,setUid]=useState(initialUid||sessions.get(gameId)?.writingPartner||''),[error,setError]=useState('');
    const [retry,setRetry]=useState(0),[sending,setSending]=useState(false);
    const lock=useRef(false),editor=useRef(null);
    useEffect(()=>{
      let active=true,seq=0,last='';
      const read=async head=>{
        const key=head&&JSON.stringify([head.turn,head.textVersion,head.busy,head.settled,head.generating,head.settling]);
        if(key&&key===last)return;
        last=key;const serial=++seq;
        try{
          const value=await ui.callHost(PLUGIN+'/native-state',{gameId,view:'partner-writing'});
          if(!active||seq!==serial)return;
          setView(value);setError('');
          setUid(previous=>value.party.some(m=>m.uid===previous)?previous:value.party[0]?.uid||'');
        }catch(e){if(active&&seq===serial)setError(e.message||'暂时读不到当前场景。');}
      };
      const stop=ui.watchTurnState?.(gameId,read);
      if(!last)read();
      return ()=>{active=false;stop?.();};
    },[ui,gameId,retry]);
    const mon=view?.party.find(m=>m.uid===uid);
    const key=JSON.stringify([gameId,uid]);
    useEffect(()=>{if(mon&&view.writable&&!view.battling)editor.current?.focus({preventScroll:true});},[uid,view?.writable,view?.battling]);
    const submit=async event=>{
      event.preventDefault();
      const text=editor.current?.value.trim();
      if(lock.current||!view?.writable||!text||!mon)return;
      lock.current=true;setSending(true);setError('');
      const stamp={turn:view.turn,textVersion:view.textVersion,gameId};let intent;
      try{
        intent=await ui.callHost(PLUGIN+'/intent',{...stamp,action:'partner-dialogue',payload:{uid},playerText:text});
        if(!intent?.queued)throw Error('伙伴状态已变化，请重新打开。');
        await ui.submitInput({gameId,text});
        sessions.set(gameId,{...(sessions.get(gameId)||{}),writingPartner:uid});
        companionDrafts.delete(key);onSent();
      }catch(e){
        if(intent?.id)await ui.callHost(PLUGIN+'/cancel-intent',{...stamp,id:intent.id}).catch(()=>{});
        setError(e.message||'发送未完成，你写的内容已保留。');
      }finally{lock.current=false;setSending(false);}
    };
    const latest=mon?.last;
    const scene=view?.battleBeat||view?.scene||latest?.scene;
    const art=mon&&([1,4,7].includes(mon.id)&&!mon.shiny?ASSET_ROOT+'kanto-ui/partner-'+mon.id+'.webp':'/api/dsh-tavern/plugin-assets/'+PLUGIN+'/kanto-media/assets/pokemon/'+(mon.shiny?'shiny/':'')+mon.id+'.png');
    return h('div',{className:'kanto-writing-wrap'},art&&!view.battling&&mon.hp>0?h('div',{className:'kanto-writing-partner','aria-hidden':true},h('img',{key:mon.uid,src:art,alt:'',draggable:false})):null,h('form',{className:'kanto-writing',onSubmit:submit},
      h('header',null,
        h('div',null,view?.place?h('small',null,'地图 · '+view.place):null,h('h2',null,mon?'和'+mon.name+'相处':'和伙伴相处'))),
      view?.party.length>1?h('label',null,'同行伙伴',h('select',{value:uid,disabled:sending,onChange:e=>setUid(e.target.value)},view.party.map((m,i)=>h('option',{key:m.uid,value:m.uid},m.name+' · Lv.'+m.level+' · 队伍 '+(i+1))))):null,
      error?h('p',{role:'alert'},error,' ',h('button',{type:'button',onClick:()=>setRetry(n=>n+1)},'重读场景')):null,
      !view?h('p',{role:'status'},'正在读这一幕…'):view.battling?h('p',null,'你们正在对战。战斗结束后，可以在这里接着聊。'):!mon?h('p',null,'在研究所遇见最初的伙伴后，就能在这里接着写。'):
      h(R.Fragment,null,
        scene?h('section',{className:'kanto-writing-scene'},h('h3',null,view.battleBeat?'对战刚刚结束':view.scene?'刚才那一幕':'上次相处'),h('p',null,scene),view.battleBeat?h('small',null,mon.name+'　HP '+mon.hp+' / '+mon.maxHp):null):null,
        h('label',{htmlFor:'kanto-companion-line'},'你想说什么，或做什么？'),
        h('textarea',{id:'kanto-companion-line',key,ref:editor,defaultValue:companionDrafts.get(key)||'',maxLength:1200,required:true,readOnly:sending,
          placeholder:'可以说一句话，也可以只写一个动作。',onInput:e=>{const value=e.currentTarget.value;if(value)companionDrafts.set(key,value);else companionDrafts.delete(key);}}),
        h('div',{className:'kanto-writing-actions'},h('button',{type:'button',disabled:sending,onClick:close},'返回场景'),
          h('button',{type:'submit',disabled:sending||!view.writable},sending?'正在发送…':view.writable?'接着写':'等待本轮结算'))),
      view&&(!mon||view.battling)?h('button',{type:'button',onClick:close},'返回场景'):null));
  }


  function mountNativeScene(ctx,id){
    if(surfaces.get(id)?.native)return {ok:true,close:surfaces.get(id).close,owned:false};
    let lease;
    const reset=()=>{sessions.set(id,{...(sessions.get(id)||{}),nativeMenuOpen:false,mode:'story',serviceScene:null,actionDraft:null,settingsOpen:false,nativeSceneError:''});notify(id);};
    function Hud({playback}={}){
      return h(NativeStage,{ctx,gameId:id,nativeHost:true,embedded:true,nativeLease:lease,stageTurn:playback?.turn,atEnd:playback?.atEnd,close:reset});
    }
    lease=sceneProtocol(ctx.tavernUi).open.call(ctx.tavernUi,{gameId:id,renderHud:Hud,onDialogueAdvance:({delta})=>nativeDialogueCallbacks.get(id)?.(delta),onClose:()=>{if(surfaces.get(id)?.lease===lease){surfaces.delete(id);reset();}},onError:info=>{sessions.set(id,{...(sessions.get(id)||{}),nativeSceneError:info.code==='FIGURE_UNAVAILABLE'?'舞台角色库尚未更新到当前版本。请更新「关都与七岛」角色库后重新打开舞台。':info.message});notify(id);}});
    if(lease.ok){surfaces.set(id,{native:true,lease,close:()=>lease.close()});return {...lease,owned:true};}
    return lease;
  }
  function DedicatedBattleSurface({ctx,gameId,close,inline=false,managedMusic=false,initialState}){
    const ui=ctx.tavernUi,preferences=sessions.get(gameId)?.preferences||{},[settings,setSettings]=useState(preferences);
    const [settled,setSettled]=useState(false);
    useEffect(()=>ui.watchMusic?.(value=>setSettings(current=>({...current,music:value.enabled!==false}))),[gameId,ui]);
    const preference=value=>{const next={...settings,...value};setSettings(next);sessions.set(gameId,{...(sessions.get(gameId)||{}),preferences:next});};
    return h('section',{'aria-label':'宝可梦对战','data-kanto-stage-battle':inline||undefined,'data-kanto-game-id':gameId,style:{display:'flex',flexDirection:'column',...(inline?{position:'absolute',inset:0,pointerEvents:'auto'}:{height:'100%'}),minHeight:0,background:inline?'transparent':'#102637'}},
      !settled?h('button',{type:'button',onClick:()=>{playKantoCue('close',settings.effects!==false);close();},style:{position:'absolute',right:12,top:12,zIndex:30,font:'700 13px SimSun,serif',minHeight:42,padding:'7px 13px',border:'1px solid #8b8066',borderRadius:0,color:'#f5e9cd',background:'#2a413b'}},'返回冒险'):null,
      h('div',{style:{flex:'1 1 auto',minHeight:0}},h(BattleFrame,{ctx,gameId,mode:'battle',initialState,inline:true,musicManaged:managedMusic,musicEnabled:settings.music!==false,effectsEnabled:settings.effects!==false,animationSpeed:settings.speed||1,reducedEffects:settings.reducedEffects??preferReducedMotion(),onPreferences:preference,onChange:next=>{if(next==='story')close();},onReturn:close,onRefresh:(_route,result)=>{if(result)setSettled(true);refreshStage(gameId,result);}})));
  }
  function stageRootFor(id){
    const owner=[...document.querySelectorAll('[data-kanto-stage-owner]')].find(node=>node.dataset.kantoStageOwner===String(id));
    return owner?.closest('.fork-gal-stage')||null;
  }
  function openBattleSurface(ctx,id,initialStage,{fromStage=false,initialState}={}){
    if(battleSurfaces.has(id))return;
    let stageRoot=fromStage?stageRootFor(id):null;
    let observer,detachTimer;
    const handle=ctx.tavernUi.openOverlay({gameId:id,dismissible:!fromStage,render:({close})=>h(DedicatedBattleSurface,{ctx,gameId:id,close,initialState,inline:fromStage,managedMusic:fromStage}),onClose:()=>{
      observer?.disconnect();clearTimeout(detachTimer);
      battleSurfaces.delete(id);
      if(fromStage)window.dispatchEvent(new CustomEvent('kanto-battle-input',{detail:{gameId:id,active:false}}));
      sessions.set(id,{...(sessions.get(id)||{}),mode:'story',nativeMenuOpen:fromStage,serviceScene:null});
      refreshStage(id);notify(id);
    }});
    if(stageRoot){
      observer=new MutationObserver(()=>{
        if(stageRoot.isConnected&&!detachTimer)return;
        const rebound=stageRootFor(id);
        if(rebound){stageRoot=rebound;clearTimeout(detachTimer);detachTimer=null;return;}
        if(stageRoot.isConnected||detachTimer)return;
        // The host can replace a stage during the same session's refresh.
        // Rebind only to this game's dock; a different chat never owns this battle.
        detachTimer=setTimeout(()=>{detachTimer=null;const current=stageRootFor(id);if(current)stageRoot=current;else handle.close();},500);
      });
      observer.observe(stageRoot.ownerDocument.body,{childList:true,subtree:true});
    }
    battleSurfaces.set(id,handle);notify(id);
    if(fromStage){
      window.dispatchEvent(new CustomEvent('kanto-battle-input',{detail:{gameId:id,active:true}}));
      postStageBattleMusic(id,null,true,'');
    }
  }
  function open(ctx,id,mode='battle',initialState,options={}){
    if(stageRootFor(id)?.querySelector('.kanto-integrated-stage')){
      sessions.set(id,{...(sessions.get(id)||{}),mode:mode==='quests'?'story':mode,settingsOpen:false,actionDraft:null,serviceScene:null});
      notify(id);refreshStage(id);
      if(mode==='quests')requestAnimationFrame(()=>stageRootFor(id)?.querySelector('[data-stage-command="quests"],[data-kanto-section="quests"]')?.click());
      return;
    }
    if(managementPages.has(mode)&&typeof ctx.tavernUi.openOverlay==='function'){openManagementSurface(ctx,id,mode);return;}
    if(mode==='battle'&&ctx.tavernUi.getCapabilities?.()?.stageDock>=1){
      sessions.set(id,{...(sessions.get(id)||{}),actionDraft:null,nativeSceneError:''});
      const fromStage=options.fromStage??Boolean(stageRootFor(id));
      openBattleSurface(ctx,id,null,{fromStage,initialState});
      return;
    }
    if(mode==='battle'&&sceneProtocol(ctx.tavernUi)){
      sessions.set(id,{...(sessions.get(id)||{}),mode:'battle',nativeMenuOpen:true,serviceScene:null,nativeSceneError:''});notify(id);
      const lease=mountNativeScene(ctx,id);if(lease.ok)return;
      if(lease.reason==='stage-unavailable'){openBattleSurface(ctx,id);return;}
      throw Error('请先打开当前对话的舞台，再进入对战。');
    }
    sessions.set(id,{...(sessions.get(id)||{}),mode:modes.has(mode)?mode:'story',nativeSceneError:'',nativeMenuOpen:true});notify(id);
    if(sceneProtocol(ctx.tavernUi)){
      const lease=mountNativeScene(ctx,id);if(lease.ok)return;
      if(lease.reason!=='stage-unavailable')throw Error(lease.reason==='busy'?'舞台正在进行其他互动，请先结束当前互动。':'当前人物卡无法使用舞台互动。');
      // Ordinary cards may not have a candidate scene; use the public overlay
      // for management rather than reopening the small stage dock.
    }
    if(typeof ctx.tavernUi.registerStageDock==='function'&&typeof ctx.tavernUi.showStage==='function'){
      if(!document.querySelector('.fork-gal-stage .fork-gal-plugin-dock [data-kanto-native-scene]'))ctx.tavernUi.showStage(id);
      return;
    }
    if(mode==='shop'&&typeof ctx.tavernUi.openOverlay==='function'){openManagementSurface(ctx,id,mode);return;}
    if(surfaces.has(id))return;
    if(typeof ctx.tavernUi.openOverlay!=='function')throw Error('请更新 DSH，以支持宝可梦对战界面。');
    const handle=ctx.tavernUi.openOverlay({gameId:id,dismissible:true,
      render:({close})=>h(HostSurface,{ctx,gameId:id,close}),
      onClose:()=>{surfaces.delete(id);}});
    surfaces.set(id,handle);
  }
  function Entry({ctx,gameId,turn,label,mode='battle',natural=false,naturalQuote=''}){
    const [busy,setBusy]=useState(false),[error,setError]=useState('');
    const enter=async e=>{e.stopPropagation();if(busy)return;if(mode!=='battle'){open(ctx,gameId,mode);return;}setBusy(true);setError('');
      try{
        const ui=ctx.tavernUi;
        const ready=Number(ui.apiVersion)>=7?await ui.callHost(PLUGIN+'/battle-entry',{gameId,turn,resume:true}):null;
        if(Number(ui.apiVersion)>=7&&!ready){setError('这一轮没有待进行的对战。请在舞台的旅途操作中选择下一场。');return;}
        const result=await ui.callHost(PLUGIN+'/enter-battle',{gameId,view:'battle-play-v2',turn,...(ready?{textVersion:ready.textVersion}:{}),
          ...(ready?.kind==='offer'?{natural:true,offerId:ready.offerId}:natural?{natural:true,naturalQuote}:{})});sessions.set(gameId,{...(sessions.get(gameId)||{}),actionDraft:null});open(ctx,gameId,'battle',result,{fromStage:false});}
      catch(error){setError(error.message||'暂时无法进入战斗，请稍后重试。');}finally{setBusy(false);}};
    return h('span',null,h('button',{type:'button',disabled:busy,onClick:enter,style:{padding:'8px 14px',cursor:'pointer'}},busy?'正在进入战斗…':label||'进入本轮战斗'),error?h('span',{role:'alert',style:{display:'block',color:'#a23a31'}},error):null);
  }
// BEGIN Y3.28 CREATOR UI
async function y328Call(ui,route,args){
  const reply=await ui.callHost(PLUGIN+'/'+route,args);
  if(reply?.ok===false)throw Error(reply.error||'操作未完成。');
  return reply?.ok===true?reply.data:reply;
}

function Y328CreatorPanel({ctx,gameId,close,data,active=true}){
  const ui=ctx.tavernUi;
  const [view,setView]=useState(null),[form,setForm]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const sending=useRef(false),sent=useRef(false);
  const load=async()=>{setBusy(true);setError('');try{const next=await y328Call(ui,'creator-state',{gameId});setView(next);setForm(previous=>previous||{
    route:next.profile.路线||'starter',name:next.profile.姓名==='训练家'?'':next.profile.姓名,gender:next.profile.性别,
    identityId:next.profile.身份ID||'new-trainer',identity:next.profile.身份==='新晋训练家'?'':next.profile.身份,
    age:next.profile.年龄??'',stage:next.profile.训练家阶段||'新晋训练家',place:next.profile.来自||'关都地区·真新镇',
    appearance:next.profile.外貌||'目光明朗，带着初出远行的朝气。',motivation:next.profile.动机||'认识宝可梦与更大的世界。',
    speech:next.profile.说话风格||'真诚、直接，遇到疑问会先观察。',battleMode:next.profile.对战模式||'mixed',
    partnerId:next.profile.初始伙伴?.编号||1,nickname:''
  });}catch(e){setError(e.message||'读取失败。');}finally{setBusy(false);}};
  useEffect(()=>{if(active)void load();},[active,gameId,data?.turn,data?.textVersion]);
  const change=(key,value)=>setForm(previous=>({...previous,[key]:value}));
  const selectRoute=e=>{
    const route=e.target.value;
    const choices=route==='special'?view.options.specialPartners:view.options.partners;
    setForm(previous=>({...previous,route,
      partnerId:route==='travel'||choices.some(row=>row.id===Number(previous.partnerId))?previous.partnerId:choices[0].id}));
  };
  const save=async()=>{if(busy||!view?.canCreate||!form)return;setBusy(true);setError('');try{
    const identityId=form.identityId,preset=view.options.identities.find(row=>row.id===identityId),route=view.options.routes[form.route];
    if(!route?.available)throw Error(route?.description||'请选择开局路线。');
    const next=await y328Call(ui,'creator-save',{gameId,expected:view.expected,profile:{...form,
      identity:identityId==='custom'?form.identity:preset.label,age:form.age===''?null:Number(form.age),
      partner:form.route==='travel'?null:{id:Number(form.partnerId),nickname:form.nickname}}});
    setView(next);
  }catch(e){setError(e.message||'保存未完成。');}finally{setBusy(false);}};
  const send=async()=>{if(busy||sending.current||sent.current||!view?.profile?.已登记)return;
    if(!window.confirm('现在把【开局配置】带入故事？'))return;
    sending.current=true;setBusy(true);setError('');try{
      if(typeof ui.submitInput!=='function')throw Error('当前宿主不支持直接发送，请复制配置摘要到正文输入框。');
      await ui.submitInput({gameId,text:view.storyInput});
      sent.current=true;close();
    }catch(e){setError(e.message||'带入故事未完成。');}finally{sending.current=false;setBusy(false);}};
  const copy=async()=>{if(busy||!view?.profile?.已登记)return;
    const text=view.storyInput||view.summary;
    try{
      if(!navigator.clipboard?.writeText)throw Error();
      await navigator.clipboard.writeText(text);
      setError('');setCopied(true);
    }catch{
      const field=document.createElement('textarea');
      field.value=text;field.className='kanto-y328-copy-buffer';
      (document.querySelector('.kanto-y328-dialog[open]')||document.body).append(field);
      const focus=document.activeElement;
      try{
        field.select();
        if(!document.execCommand('copy'))throw Error();
        setError('');setCopied(true);
      }catch{setError('复制未完成，可以手动选择摘要复制。');}
      finally{field.remove();focus?.focus();}
    }
  };
  const [copied,setCopied]=useState(false);
  if(view&&(view.options.opening||view.profile.版本===3))return h(Y331OpeningForm,{key:view.profile.版本||0,ctx,gameId,close,view,reload:load});
  const locked=view?.profile?.已登记===true;
  return h('section',{className:'kanto-y328-creator','aria-labelledby':'kanto-y328-creator-title'},
    h('div',{className:'kanto-y328-body'},
      h('h3',{id:'kanto-y328-creator-title'},'创建人物'),
      h('p',{className:'kanto-y328-muted'},'保存时锁定人物设定。你可以稍后再把开局配置带入故事。'),
      error?h('div',{className:'kanto-y328-message'},h('p',{role:'alert'},error),h('button',{type:'button',onClick:()=>void load()},'重新读取')):null,
      busy?h('p',{role:'status'},'正在处理…'):copied?h('p',{role:'status'},'已复制开局配置。'):null,
      view&&!locked&&!view.canCreate?h('p',{role:'status'},view.reason):null,
      view&&!locked&&form?h('form',{onSubmit:e=>{e.preventDefault();void save();}},
        h('label',null,'开局路线',h('select',{name:'route',value:form.route,onChange:selectRoute},
          Object.entries(view.options.routes).map(([id,route])=>h('option',{key:id,value:id,disabled:!route.available},route.label)))),
        view.options.routes[form.route]?h('p',{className:'kanto-y328-muted'},view.options.routes[form.route].description):null,
        h('label',null,'姓名',h('input',{name:'name',required:true,maxLength:24,value:form.name,onChange:e=>change('name',e.target.value)})),
        h('label',null,'性别',h('select',{name:'gender',value:form.gender,onChange:e=>change('gender',e.target.value)},Object.entries(view.options.genders).map(([id,label])=>h('option',{key:id,value:id},label)))),
        h('label',null,'身份预设',h('select',{name:'identityId',value:form.identityId,onChange:e=>change('identityId',e.target.value)},view.options.identities.map(row=>h('option',{key:row.id,value:row.id},row.label)))),
        form.identityId==='custom'?h('label',null,'自定义身份',h('input',{name:'identity',required:true,maxLength:40,value:form.identity,onChange:e=>change('identity',e.target.value)})):null,
        h('details',{className:'kanto-y328-creator-details',onInvalid:e=>{e.currentTarget.open=true;}},
          h('summary',null,'细化人物与对战偏好'),
          h('label',null,'年龄（18—100，可留空）',h('input',{name:'age',type:'number',min:18,max:100,step:1,value:form.age,onChange:e=>change('age',e.target.value)})),
          h('label',null,'训练家阶段',h('select',{name:'stage',value:form.stage,onChange:e=>change('stage',e.target.value)},view.options.stages.map(id=>h('option',{key:id,value:id},id)))),
          h('label',null,'来自地区 / 城市',h('input',{name:'place',required:true,maxLength:80,value:form.place,onChange:e=>change('place',e.target.value)})),
          h('label',null,'外貌或气质',h('textarea',{name:'appearance',required:true,maxLength:160,value:form.appearance,onChange:e=>change('appearance',e.target.value)})),
          h('label',null,'旅行动机',h('textarea',{name:'motivation',required:true,maxLength:240,value:form.motivation,onChange:e=>change('motivation',e.target.value)})),
          h('label',null,'说话风格',h('textarea',{name:'speech',required:true,maxLength:160,value:form.speech,onChange:e=>change('speech',e.target.value)})),
          h('label',null,'对战模式',h('select',{name:'battleMode',value:form.battleMode,onChange:e=>change('battleMode',e.target.value)},Object.entries(view.options.modes).map(([id,label])=>h('option',{key:id,value:id},label))))),
        form.route!=='travel'?h('label',null,form.route==='starter'?'意向伙伴':'特别邂逅伙伴',
          h('select',{name:'partnerId',value:form.partnerId,onChange:e=>change('partnerId',e.target.value)},
            (form.route==='starter'?view.options.partners:view.options.specialPartners).map(row=>h('option',{key:row.id,value:row.id},row.name)))):null,
        form.route!=='travel'?h('label',null,'意向昵称（可选）',h('input',{name:'nickname',maxLength:12,value:form.nickname,onChange:e=>change('nickname',e.target.value)})):null,
        h('button',{type:'submit',disabled:busy||!view.canCreate},'保存人物')):null,
      locked?h('article',null,h('h3',null,'人物已保存并锁定'),h('pre',null,view.summary),
        h('p',{className:'kanto-y328-muted'},'伙伴昵称只是希望昵称，尚未应用；不会在保存时修改昵称。保存不会发送正文。'),
        view.storyInput?h('button',{type:'button',disabled:busy||sent.current,onClick:()=>void send()},busy?'正在带入…':'带入故事'):null,
        h('button',{type:'button',disabled:busy,onClick:()=>void copy()},view.storyInput?'复制开局输入':'复制人物设定')):null));
}

function Y331OpeningForm({ctx,gameId,close,view,reload}){
  const profile=view.profile,opening=view.options.opening,isOpening=Boolean(opening);
  const [form,setForm]=useState(()=>({name:isOpening?'':profile.姓名,identity:isOpening?'':profile.身份,
    town:'pallet',alias:'',mode:'solo',partnerId:'',nickname:'',shiny:false,scene:'',
    gender:profile.性别,stage:profile.训练家阶段,age:profile.年龄??'',place:isOpening?'':profile.来自,
    appearance:profile.外貌,motivation:profile.动机,speech:profile.说话风格,battleMode:profile.对战模式}));
  const [query,setQuery]=useState(''),[draft,setDraft]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const sending=useRef(false);
  const change=(key,value)=>setForm(current=>({...current,[key]:value}));
  const changeMode=(mode,id='')=>setForm(current=>({...current,mode,partnerId:id,nickname:'',shiny:false}));
  const partners=opening?.species||[],partner=partners.find(row=>String(row.id)===form.partnerId);
  const search=query.trim().toLowerCase();
  const results=search?partners.filter(row=>row.name.includes(search)||row.english.toLowerCase().includes(search)||String(row.id)===search).slice(0,20):[];
  const input=(label,name,maxLength)=>h('label',null,label,h('input',{name,maxLength,value:form[name],onChange:e=>change(name,e.target.value)}));
  const select=(label,name,choices)=>h('label',null,label,h('select',{name,value:form[name],onChange:e=>change(name,e.target.value)},
    choices.map(([id,label])=>h('option',{key:id,value:id},label))));
  const preview=()=>{
    const town=opening.towns.find(row=>row.id===form.town);
    const row=(key,value)=>value?.trim()?key+'：'+value.trim().replace(/[\r\n]+/g,' '):'';
    setDraft(['【自定义开局】',row('姓名',form.name),row('身份',form.identity),row('地点',form.alias||town.name),
      form.alias&&row('地图落点',town.name),row('伙伴',partner?.name||'无'),row('昵称',partner&&form.nickname),
      partner&&form.shiny?'闪光：是':'',form.gender!=='unspecified'?row('性别',form.gender):'',row('年龄',String(form.age)),
      row('来自',form.place),row('外貌',form.appearance),row('动机',form.motivation),row('说话风格',form.speech),
      form.battleMode!=='mixed'?row('对战',form.battleMode):'',form.scene&&'场景：'+form.scene.trim().replace(/[\r\n]+/g,' ')].filter(Boolean).join('\n'));
  };
  const commit=async event=>{
    event.preventDefault();
    if(sending.current)return;
    setError('');
    if(isOpening&&draft===null){preview();return;}
    sending.current=true;setBusy(true);
    try{
      if(isOpening){
        const text=draft.trim();
        if(!text)throw Error('请填写开场输入。');
        const openingText=/^(?:【(?:自定义)?开局】|(?:自定义)?开局\s*[:：])/u.test(text)?text:'【自定义开局】\n'+text;
        await y328Call(ctx.tavernUi,'creator-preview',{gameId,text:openingText});
        await ctx.tavernUi.submitInput({gameId,text:openingText});
      }else{
        await y328Call(ctx.tavernUi,'creator-save',{gameId,expected:view.expected,profile:{...form,age:form.age===''?null:Number(form.age)}});
      }
      close();
    }catch(e){setError(e.message||'操作未完成。');}
    finally{sending.current=false;setBusy(false);}
  };
  const shownTown=opening?.towns.find(row=>row.id===form.town);
  return h('section',{className:'kanto-y328-creator kanto-opening-form'},
    h('div',{className:'kanto-y328-body'},
      h('h3',null,isOpening?'自定义开局':'人物资料'),
      error?h('div',{className:'kanto-y328-message'},h('p',{role:'alert'},error),!isOpening?h('button',{type:'button',onClick:reload},'重新读取'):null):null,
      h('form',{onSubmit:commit},
        draft!==null?h('label',null,'开局输入',h('textarea',{className:'kanto-opening-draft',required:true,maxLength:1200,value:draft,onChange:e=>setDraft(e.target.value)})):
          h(R.Fragment,null,
            h('fieldset',null,h('legend',null,'人物'),h('div',{className:'kanto-y330-fields'},input('姓名','name',24),input('身份','identity',40))),
            isOpening?h(R.Fragment,null,
              h('fieldset',null,h('legend',null,'从哪里开始'),h('div',{className:'kanto-y330-fields'},
                select('关都城镇','town',opening.towns.map(row=>[row.id,row.name])),input('自定义地点名（可选）','alias',40)),
                form.alias?h('small',null,'出行使用'+shownTown?.name+'的道路。'):null),
              h('fieldset',null,h('legend',null,'同行伙伴'),
                h('div',{className:'kanto-opening-options'},
                  h('button',{type:'button','aria-pressed':form.mode==='solo',onClick:()=>changeMode('solo')},'独自出发'),
                  ...view.options.partners.map(row=>h('button',{key:row.id,type:'button','aria-pressed':form.mode==='starter'&&form.partnerId===String(row.id),onClick:()=>changeMode('starter',String(row.id))},row.name)),
                  h('button',{type:'button','aria-pressed':form.mode==='search',onClick:()=>{if(form.mode!=='search')changeMode('search');}},'搜索图鉴')),
                form.mode==='search'?h('div',{className:'kanto-opening-search'},
                  h('label',null,'按名称或编号搜索',h('input',{type:'search',value:query,onChange:e=>setQuery(e.target.value)})),
                  h('label',null,'选择伙伴',h('select',{required:true,value:form.partnerId,onChange:e=>change('partnerId',e.target.value)},
                    h('option',{value:''},search&&!results.length?'没有找到伙伴':'请选择'),[...results,...(partner&&!results.some(row=>row.id===partner.id)?[partner]:[])].map(row=>h('option',{key:row.id,value:row.id},row.name+' #'+row.id))))):null,
                partner?h('div',{className:'kanto-y330-fields'},input('昵称（可选）','nickname',12),
                  h('label',{className:'kanto-y328-setting'},h('input',{type:'checkbox',checked:form.shiny,onChange:e=>change('shiny',e.target.checked)}),'闪光个体')):null),
              h('label',null,'第一幕（可选）',h('textarea',{maxLength:420,placeholder:'写下你在做什么，或希望这一幕从哪里接起',value:form.scene,onChange:e=>change('scene',e.target.value)}))):null,
            h('details',{className:'kanto-y328-creator-details'},h('summary',null,'人物细节'),
              h('div',{className:'kanto-y330-fields'},select('性别','gender',Object.entries(view.options.genders)),
                h('label',null,'年龄（可选）',h('input',{type:'number',min:18,max:100,value:form.age,onChange:e=>change('age',e.target.value)}))),
              input('来自','place',80),input('外貌或气质','appearance',160),input('旅行动机','motivation',240),input('说话风格','speech',160),
              select('对战偏好','battleMode',Object.entries(view.options.modes)))),
        h('div',{className:'kanto-opening-actions'},
          draft!==null?h('button',{type:'button',disabled:busy,onClick:()=>setDraft(null)},'返回修改'):null,
          h('button',{type:'submit',disabled:busy||!isOpening&&!view.canEdit},busy?'正在提交…':isOpening?(draft===null?'预览开局输入':'发送并开始'):'保存人物资料')))));
}

const Y328_TABS=[['lore','百科'],['relations','关系'],['custom','自创']];
const Y328_READ_ROUTES={phone:'mobile-state',relations:'relationship-state',custom:'custom-state'};
const Y328_SETTING_LABELS={enabled:'启用自创内容',moves:'允许提交自创招式'};
const Y328_LORE_KINDS=[['','全部'],['person','人物'],['species','宝可梦'],['move','招式'],['item','道具'],['location','地点'],['quest','委托'],['event','剧情']];

function Y328Button({children,...props}){
  return h('button',{type:'button',...props},children);
}

function Y328Roster({stage}){
  const single=stage.teams.length===1&&stage.teams[0].label==='阵容';
  return h('section',{className:'kanto-lore-roster'},
    h('h4',null,stage.label),
    h('div',null,stage.teams.map((team,index)=>h('div',{key:index,className:'kanto-lore-team'},
      single?null:h('strong',null,team.label),
      h('ul',{className:'kanto-lore-members'},team.members.map((mon,slot)=>h('li',{key:slot},
        h('img',{src:MEDIA_ROOT+'assets/pokemon/'+mon.speciesId+'.png',alt:'',width:32,height:32,loading:'lazy'}),
        h('span',null,mon.name,mon.level!=null?h('small',null,'Lv.'+mon.level):null)))),
      team.plan?h('p',{className:'kanto-lore-plan'},team.plan):null))));
}

function Y328Lore({ctx,gameId}){
  const [kind,setKind]=useState('person'),[query,setQuery]=useState('');
  const [listing,setListing]=useState(null),[entry,setEntry]=useState(null),[lookup,setLookup]=useState(null);
  const [busy,setBusy]=useState(true),[error,setError]=useState('');
  const request=useRef(0);
  const fetchLore=async(args,onData)=>{
    const current=++request.current;
    setBusy(true);setError('');
    try{
      const value=await y328Call(ctx.tavernUi,'lore',{gameId,...args});
      if(current===request.current)onData(value);
    }catch(e){if(current===request.current)setError(e.message||'百科读取失败。');}
    finally{if(current===request.current)setBusy(false);}
  };
  const browse=(nextKind,phrase='',page=1)=>{
    setEntry(null);setLookup({kind:nextKind,phrase,page});
    return fetchLore({action:phrase?'search':'list',kind:nextKind||undefined,query:phrase||undefined,page},setListing);
  };
  useEffect(()=>{void browse('person');return()=>{request.current++;};},[gameId]);
  const read=row=>fetchLore({action:'read',query:row.id||row.title,kind:row.kind},value=>{
    if(value.results?.[0]?.content)setEntry(value.results[0]);
    else setError('暂时找不到这条正文。');
  });
  const submit=e=>{
    e.preventDefault();
    const phrase=query.trim();
    if(!/^#\s*\d+$/.test(phrase)){void browse(kind,phrase);return;}
    setEntry(null);
    void fetchLore({action:'read',query:phrase,kind:['species','move'].includes(kind)?kind:undefined},value=>{
      if(value.status==='found'){setEntry(value.results[0]);return;}
      setLookup(null);setListing(value);
    });
  };
  const last=listing?.pageSize?Math.ceil(listing.total/listing.pageSize):0;
  return h('div',{className:'kanto-y328-body kanto-lore-body','aria-busy':busy},
    h('form',{className:'kanto-y328-search',role:'search',onSubmit:submit},
      h('label',null,'分类',h('select',{name:'kind',value:kind,onChange:e=>{const next=e.target.value;setKind(next);setQuery('');void browse(next);}},
        Y328_LORE_KINDS.map(([id,label])=>h('option',{key:id,value:id},label)))),
      h('label',null,'百科查询',h('input',{name:'query',type:'search',value:query,maxLength:100,placeholder:'小霞、#0025、华蓝市或委托名',onChange:e=>setQuery(e.target.value)})),
      h('button',{type:'submit'},'查询')),
    error?h('p',{role:'alert'},error):null,
    busy?h('p',{role:'status'},'正在读取百科…'):null,
    entry?h('article',{key:entry.id,className:'kanto-y328-entry'},
      h('header',{className:'kanto-lore-heading'},
        h('h3',null,entry.title),
        h(Y328Button,{onClick:()=>setEntry(null)},'返回目录')),
      entry.lastTeam?h('p',{className:'kanto-lore-last-team'},h('strong',null,'本局最近交手'),
        entry.lastTeam.map(mon=>mon.name+' Lv.'+mon.level).join('、')):null,
      entry.rosters?.length?h(R.Fragment,null,
        h('p',{className:'kanto-y328-muted'},'这里显示章节等级。其他城镇自由开局时，多数对手会按你的队伍调整。'),
        entry.rosters.map((stage,index)=>h(Y328Roster,{key:index,stage})),
        h('details',{className:'kanto-lore-profile'},h('summary',null,'完整人物资料'),h('pre',null,entry.content)))
        :h('pre',null,entry.content)):null,
    !entry&&listing?h(R.Fragment,null,
      h('p',{className:'kanto-y328-muted',role:'status'},listing.total?'共 '+listing.total+' 条':'没有找到资料。'),
      h('ul',{className:'kanto-y328-entries'},listing.results.map(row=>h('li',{key:row.id||row.title},
        h(Y328Button,{onClick:()=>void read(row)},h('strong',null,row.title),row.summary?h('small',null,row.summary):null)))),
      lookup&&last>1?h('nav',{className:'kanto-y328-pagination','aria-label':'百科分页'},
        h(Y328Button,{disabled:busy||lookup.page===1,onClick:()=>void browse(lookup.kind,lookup.phrase,lookup.page-1)},'上一页'),
        h('span',null,lookup.page+' / '+last),
        h(Y328Button,{disabled:busy||lookup.page>=last,onClick:()=>void browse(lookup.kind,lookup.phrase,lookup.page+1)},'下一页')):null):null);
}

function Y328Portrait({person,ctx,assets,video=false}){
  const [failed,setFailed]=useState([]);
  const file=person.portrait||person.avatar||'';
  const thumbnail=/^contact-portraits\/[a-z]+\.webp$/.test(file)?ASSET_ROOT+file+'?v='+VERSION:asset(ctx.tavernUi,file,assets);
  const actor=video&&assets?.castVoices?.people?.find(row=>row.name===person.name||row.aliases?.includes(person.name));
  const face=assets?.nativeAssetRoot&&actor?.portraits?.neutral;
  const portrait=face?assets.nativeAssetRoot+face:'';
  const src=[portrait,thumbnail].find(url=>url&&!failed.includes(url));
  return h('span',{className:'kanto-y328-portrait'+(src&&src===portrait?' is-stage-portrait':''),'aria-hidden':true},src?
    h('img',{key:src,src,alt:'',loading:video?'eager':'lazy',onError:()=>setFailed(previous=>[...previous,src])}):person.fallback||person.name);
}

function Y328Setting({label,checked,disabled,onChange}){
  return h('label',{className:'kanto-y328-setting'},
    h('input',{type:'checkbox',checked,disabled,onChange:e=>onChange(e.target.checked)}),label);
}

function Y328Phone({ctx,gameId,close,assets,view,busy,act,onBattle}){
  const [search,setSearch]=useState(''),[meet,setMeet]=useState(false);
  const [metOnly,setMetOnly]=useState(false),[visibleCount,setVisibleCount]=useState(20);
  const [personId,setPerson]=useState(''),[text,setText]=useState(''),[callText,setCallText]=useState('');
  const [storyBusy,setStoryBusy]=useState(false),[storyError,setStoryError]=useState('');
  const [replay,setReplay]=useState(0),[audioStatus,setAudioStatus]=useState('idle');
  const searchField=useRef(null),personHeading=useRef(null),stopVoice=useRef(null);
  const call=view.activeCall,transition=async action=>{
    if(await act('mobile-action',{action,payload:{callId:call.callId}}))setCallText('');
  };
  const caller=call&&view.contacts.find(row=>row.id===call.characterId);
  const video=call?.kind==='video';
  const backdrop=video&&taggedStageScenery(assets,caller?.videoScene);
  const speech=call?.status==='active'?call.text:'';
  const voiceLineId=speech?(view.messages||[]).findLast(row=>row.characterId===call.characterId&&row.via==='call')?.id:null;
  const voiceUi=useRef(ctx.tavernUi);
  voiceUi.current=ctx.tavernUi;
  useEffect(()=>{
    if(!speech){setAudioStatus('idle');return;}
    setAudioStatus('playing');
    stopVoice.current=playPluginSpeech(voiceUi.current,{gameId,speaker:call.name,text:speech,emotion:'neutral'},
      {onDevice:()=>setAudioStatus('device'),onFinish:played=>setAudioStatus(played?'idle':'unavailable')});
    return stopVoice.current;
  },[gameId,call?.callId,call?.name,speech,voiceLineId,replay]);
  const playing=audioStatus==='playing'||audioStatus==='device';
  const toggleVoice=()=>{
    if(!playing){setReplay(value=>value+1);return;}
    stopVoice.current?.();
    setAudioStatus('idle');
  };
  const setting=(key,value)=>act('mobile-setting',{key,value});
  const history=view.history||[];
  const contacts=useMemo(()=>{
    const query=search.trim().normalize('NFKC').toLowerCase();
    return (view.contacts||[]).filter(row=>(!metOnly||row.metTurn!==undefined)&&
      (!query||[row.name,row.place,row.lastSeen,row.number].some(value=>value?.normalize('NFKC').toLowerCase().includes(query))));
  },[view.contacts,search,metOnly]);
  const hasMet=view.contacts?.some(row=>row.metTurn!==undefined);
  const person=view.contacts?.find(row=>row.id===personId);
  const action=(action,payload)=>act('mobile-action',{action,payload});
  const challenge=async()=>{
    if(await action('online-battle',{personId})){close();onBattle();}
  };
  const latest=(view.messages||[]).filter(row=>row.characterId===personId).slice(-8);
  const choose=id=>{
    setPerson(id);setText('');setMeet(false);setStoryError('');
    requestAnimationFrame(()=>id?personHeading.current?.focus({preventScroll:true}):searchField.current?.focus({preventScroll:true}));
  };
  const send=async event=>{
    event.preventDefault();
    if(text.trim()&&await act('mobile-exchange',{action:'message',payload:{personId,meet,text}})){
      setText('');setMeet(false);
    }
  };
  const sendCall=async event=>{
    event.preventDefault();
    if(callText.trim()&&await act('mobile-exchange',{action:'call-reply',payload:{callId:call.callId,text:callText}}))setCallText('');
  };
  const continueOnStage=async row=>{
    if(storyBusy||typeof ctx.tavernUi.submitInput!=='function')return;
    setStoryBusy(true);setStoryError('');
    try{
      await ctx.tavernUi.submitInput({gameId,text:'我打开手机，继续和'+row.name+'聊刚才的话题。我的消息是「'+row.text+'」，对方刚说「'+row.reply+'」。我等对方自己接话。'});
      close();
    }catch(error){setStoryError(error.message||'舞台对话未发送。');}
    finally{setStoryBusy(false);}
  };
  if(call){
    const dialing=call.status==='dialing';
    return h('section',{className:'kanto-phone-call','aria-label':video?'视频通话':'语音通话'},
      h('div',{className:video?'kanto-phone-video':'kanto-phone-voice'},
        backdrop&&!dialing?h('img',{className:'kanto-phone-video-backdrop',src:asset(ctx.tavernUi,backdrop.image,assets),alt:'',onError:event=>{event.currentTarget.hidden=true;}}):null,
        caller&&(!video||!dialing)?h(Y328Portrait,{person:caller,ctx,assets,video}):null,
        h('header',{className:'kanto-phone-call-bar'},
          h('strong',null,call.name),h('small',{role:'status'},call.statusLabel))),
      h('div',{className:'kanto-phone-call-reply'},
        h('p',{'aria-live':'polite'},call.text),
        audioStatus==='device'||audioStatus==='unavailable'?h('small',{role:'status'},
          audioStatus==='device'?'设备语音':'语音暂不可用，可重播。'):null),
      h('footer',{className:'kanto-phone-call-controls'},
        dialing?h(Y328Button,{disabled:busy,onClick:()=>void transition('answer-call')},'接通'):
          h('form',{className:'kanto-phone-compose',onSubmit:sendCall},
            h('label',null,h('span',{className:'kanto-phone-sr'},'通话输入'),
              h('input',{value:callText,maxLength:160,placeholder:'说点什么…',onChange:event=>setCallText(event.target.value)})),
            h('button',{type:'submit',disabled:busy||!callText.trim()},'发送')),
        h('div',{className:'kanto-phone-call-actions'},
          speech?h(Y328Button,{onClick:toggleVoice},playing?'停止语音':'重播语音'):null,
          h(Y328Button,{className:'kanto-phone-hangup',disabled:busy,onClick:()=>void transition(dialing?'cancel-call':'hangup-call')},dialing?'取消拨号':'结束通话'))));
  }
  const pinned=view.pinned&&view.pinned.name===person?.name?h('section',{className:'kanto-y328-current-call'},
    h('strong',null,'追踪会面 · '+view.pinned.name),h('p',null,view.pinned.text),
    h(Y328Button,{disabled:busy,onClick:()=>void action('unpin',{})},'取消追踪')):null;
  const settings=h(Y328Setting,{label:'启用手机',checked:view.enabled,disabled:busy||Boolean(call),onChange:value=>setting('mobileEnabled',value)});
  if(!view.enabled)return h('div',{className:'kanto-phone-settings'},settings);
  return h('section',{className:'kanto-phone-app','aria-label':'通讯器'},
      h('div',{className:'kanto-phone-layout'+(person?' has-contact':'')},
        h('section',{className:'kanto-phone-directory','aria-label':'联系人'},
          h('div',{className:'kanto-phone-directory-tools'},h('label',null,'联系人',
            h('input',{ref:searchField,type:'search',placeholder:'姓名、地点或号码',value:search,onChange:event=>{setSearch(event.target.value);setVisibleCount(20);}})),
            hasMet?h(Y328Button,{'aria-pressed':metOnly,onClick:()=>{setMetOnly(!metOnly);setVisibleCount(20);}},'已相遇'):null),
          h('div',{className:'kanto-phone-contacts'},contacts.slice(0,visibleCount).map(row=>h(Y328Button,{key:row.id,className:'kanto-phone-contact',
            'aria-pressed':row.id===personId,onClick:()=>choose(row.id)},h(Y328Portrait,{person:row,ctx,assets}),
            h('span',null,h('strong',null,row.name),h('small',null,row.reason||(row.lastSeen?'见于'+row.lastSeen:row.place))))),
          contacts.length>visibleCount?h(Y328Button,{onClick:()=>setVisibleCount(visibleCount+20)},`显示更多联系人（${contacts.length-visibleCount}）`):null),
          !contacts.length?h('p',null,'没有匹配的联系人。'):null,
          history.length?h('details',{className:'kanto-phone-recent'},
            h('summary',null,'通话记录'),h('ul',{className:'kanto-phone-history'},history.map(row=>h('li',{key:row.callId},
              h(Y328Button,{onClick:()=>choose(row.characterId)},row.name+' · '+row.statusLabel),
              row.text?h('p',null,row.text):null)))):null,
          h('details',{className:'kanto-phone-recent'},h('summary',null,'通讯设置'),settings)),
        h('section',{className:'kanto-phone-thread','aria-label':person?.name||'通讯内容'},
          person?h('header',{className:'kanto-phone-thread-head'},h(Y328Button,{className:'kanto-phone-back',onClick:()=>choose(''),'aria-label':'返回联系人'},'‹'),
            h(Y328Portrait,{person,ctx,assets}),h('div',{className:'kanto-phone-person'},
              h('strong',{tabIndex:-1,ref:personHeading},person.name),
              h('small',{title:person.number},[person.lastSeen?'最近见于'+person.lastSeen:'','好感 '+person.bond].filter(Boolean).join(' · '))),
            person.canChat?h('div',{className:'kanto-phone-person-actions','aria-label':'联络方式'},
              h(Y328Button,{disabled:busy||!person.canCall,onClick:()=>void action('voice-call',{personId})},
                h(NativeMenuIcon,{kind:'phone'}),'语音通话'),
              h(Y328Button,{disabled:busy||!person.canVideo||!person.canCall,onClick:()=>void action('video-call',{personId})},
                h(NativeMenuIcon,{kind:'video'}),person.canVideo?'视频通话':`视频 · 好感 ${person.videoBond}`)):null):
            h('p',{className:'kanto-y328-muted'},'选择一位联系人。'),
          person&&!person.canChat?h('p',null,person.reason||'再和这位人物交谈一次，就能在手机里联系。'):null,
          person?.canChat?h(R.Fragment,null,
            person.online&&onBattle?h('details',{className:'kanto-phone-rematch'},
              h('summary',null,person.online.ready?'线上对战':`线上对战 · 好感 ${person.online.bond}`),
              h('p',null,person.online.team.map(mon=>mon.name+' Lv.'+mon.level).join('、')),
              h(Y328Button,{disabled:busy||!person.online.ready,onClick:()=>void challenge()},'开始对战')):null,
            pinned,
              h('div',{className:'kanto-phone-messages'},latest.map(row=>
                h('article',{key:row.id,className:'kanto-phone-message'},h('p',{className:'is-sent'},row.text),h('p',{className:'is-reply'},row.reply),
                  h('div',{className:'kanto-y328-phone-tools'},
                    row.topic==='meet'&&row.node?h(Y328Button,{disabled:busy||view.pinned?.id===row.id,onClick:()=>void action('pin',{id:row.id})},
                      view.pinned?.id===row.id?'追踪中':'追踪会面'):null,
                    row.id===latest.at(-1)?.id&&typeof ctx.tavernUi.submitInput==='function'?
                      h(Y328Button,{disabled:busy||storyBusy,onClick:()=>void continueOnStage(row)},'在舞台继续聊'):null)))),
              h('form',{className:'kanto-phone-compose',onSubmit:send},
                h(Y328Button,{className:'kanto-phone-meet','aria-pressed':meet,disabled:busy,onClick:()=>setMeet(!meet),
                  'aria-label':meet?'取消会面邀约':'约见面',title:meet?'取消会面邀约':'约见面'},h(NativeMenuIcon,{kind:'map'})),
                h('label',null,h('span',{className:'kanto-phone-sr'},meet?'邀约留言':'消息'),
                  h('input',{value:text,maxLength:160,placeholder:meet?'想约在哪里见面？':'你想说什么？',onChange:event=>setText(event.target.value)})),
                h('button',{type:'submit',disabled:busy||!text.trim()},meet?'发出邀约':'发送')),
              storyError?h('p',{role:'alert'},storyError):null):null)));
}

function Y328Custom({view,busy,act}){
  const [kind,setKind]=useState('ability'),[proposal,setProposal]=useState('');
  const settings=view.settings;
  const submit=async e=>{
    e.preventDefault();
    if(!proposal.trim())return;
    if(await act('custom-proposal',{kind,value:proposal.trim()}))setProposal('');
  };
  return h(R.Fragment,null,
    Object.entries(Y328_SETTING_LABELS).map(([key,label])=>h(Y328Setting,{key,label,checked:settings[key],disabled:busy||key==='moves'&&!settings.enabled,
      onChange:value=>act('custom-setting',{key,value})})),
    settings.enabled?h('form',{className:'kanto-y328-proposal',onSubmit:submit},
      h('label',null,'提案类型',h('select',{name:'kind',value:kind,onChange:e=>setKind(e.target.value)},
        h('option',{value:'ability'},'特性'),h('option',{value:'move',disabled:!settings.moves},'招式'))),
      h('label',null,'提案内容',h('textarea',{name:'proposal',required:true,maxLength:300,value:proposal,
        placeholder:'名称：设想的触发条件与效果',onChange:e=>setProposal(e.target.value)})),
      h('button',{type:'submit',disabled:busy||kind==='move'&&!settings.moves},'保存提案')):null,
    h('h3',null,'已保存提案'),
    view.proposals.length?h('ul',{className:'kanto-y328-proposals'},view.proposals.map(row=>h('li',{key:row.proposalId},
      h('p',null,row.summary),h(Y328Button,{disabled:busy,onClick:()=>act('custom-discard',{proposalId:row.proposalId})},'撤回')))):h('p',null,'暂无提案。'),
    h('p',{className:'kanto-y328-muted'},'提案保存到本局，战斗规则由本地引擎维护。'));
}

// KANTO INCLUDE UI study-ui.js

function Y328RemoteTab({ctx,gameId,close,data,assets,tab,onBattle}){
  const [view,setView]=useState(null),[busy,setBusy]=useState(true),[error,setError]=useState('');
  const [status,setStatus]=useState('');
  const request=useRef(0);
  const call=async(route,payload)=>{
    const current=++request.current;
    setBusy(true);setError('');setStatus(route==='mobile-exchange'?'等对方回复…':'');
    try{
      const value=await y328Call(ctx.tavernUi,route,{gameId,...payload});
      if(current!==request.current)return false;
      setView(previous=>tab==='custom'?{library:previous?.library,...value}:value);
      setStatus(value.message||(payload&&tab!=='phone'?'已更新。':''));
      return true;
    }catch(e){if(current===request.current){setError(e.message||'操作未完成。');setStatus('');}return false;}
    finally{if(current===request.current)setBusy(false);}
  };
  const read=()=>call(Y328_READ_ROUTES[tab]);
  useEffect(()=>{void read();return()=>{request.current++;};},[gameId,tab,data?.turn,data?.textVersion]);
  const act=(route,payload)=>busy?false:call(route,{expected:view.expected,...payload});
  return h('div',{className:'kanto-y328-body','aria-busy':busy},
    error?h('div',{className:'kanto-y328-message'},h('p',{role:'alert'},error),h(Y328Button,{onClick:()=>void read()},'刷新状态')):null,
    busy||status?h('p',{role:'status',className:tab==='custom'?'study-receipt':undefined},status||'正在读取…'):null,
    view&&tab==='phone'?h(Y328Phone,{ctx,gameId,close,assets,view,busy,act,onBattle}):null,
    view&&tab==='relations'?h(R.Fragment,null,
      h(Y328Setting,{label:'记录人物好感',checked:view.settings.enabled,disabled:busy,onChange:value=>act('relationship-setting',{key:'relationshipsEnabled',value})}),
      h('p',{className:'kanto-y328-muted'},'开启后，人物事件的有效选择会留下好感记录。交往仍由剧情中的明确选择决定。'),
      view.settings.enabled?h('div',{className:'kanto-y328-contacts'},view.people.map(person=>h('article',{key:person.id,className:'kanto-y328-contact'},
        h(Y328Portrait,{person,ctx,assets}),h('div',null,h('strong',null,person.name),h('small',null,person.stage+' · 好感 '+person.affection))))):null):null,
    view&&tab==='custom'?h(R.Fragment,null,
      h(Y330Workshop,{view,busy,act}),
      h('details',{className:'kanto-y328-history'},h('summary',null,'文字草稿'),h(Y328Custom,{view,busy,act}))):null);
}

function Y328Panel({ctx,gameId,close,data,assets,initialTab,openingOnly,phoneOnly,onBattle}){
  const [tab,setTab]=useState(initialTab);
  const creator=initialTab==='creator';
  const title=openingOnly?'开局设定':phoneOnly?'洛托通讯器':creator?'创建人物':'旅程手册';
  return h('section',{className:'kanto-y328-panel','aria-label':title},
    h('div',{className:'kanto-y328-top'},
      h('header',null,h('strong',{id:'kanto-y328-title'},phoneOnly?h(NativeMenuIcon,{kind:'phone'}):null,title),
        phoneOnly?h('span',{className:'kanto-phone-lights','aria-hidden':true}):null,
        h(Y328Button,{onClick:close,'aria-label':'关闭'+title},'×')),
      creator||phoneOnly?null:h('nav',{className:'kanto-y328-tabs','aria-label':'旅程手册页签'},Y328_TABS.map(([id,label])=>
        h(Y328Button,{key:id,'aria-pressed':tab===id,onClick:()=>setTab(id)},label)))),
    creator?h(Y328CreatorPanel,{ctx,gameId,close,data,active:true}):null,
    tab==='lore'?h(Y328Lore,{ctx,gameId}):null,
    tab in Y328_READ_ROUTES?h(Y328RemoteTab,{key:tab,ctx,gameId,close,data,assets,tab,onBattle}):null);
}

function Y328StageDialog(props){
  const ref=useRef(null);
  const close=useRef(props.close);
  close.current=props.close;
  R.useLayoutEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    const keydown=event=>{
      if(!dialog.open||event.key!=='Escape'||event.isComposing)return;
      event.preventDefault();
      event.stopImmediatePropagation();
      close.current();
    };
    dialog.ownerDocument.defaultView.addEventListener('keydown',keydown,true);
    return()=>{
      dialog.ownerDocument.defaultView.removeEventListener('keydown',keydown,true);
      if(dialog.open)dialog.close();
    };
  },[]);
  return h('dialog',{ref,className:'kanto-y328-dialog'+(props.phoneOnly?' kanto-phone-shell':''),'aria-labelledby':'kanto-y328-title','aria-modal':true,'data-kanto-input-owner':true,
    onCancel:e=>{e.preventDefault();e.stopPropagation();props.close();},
    onClick:e=>{e.stopPropagation();if(e.target===e.currentTarget)props.close();},
    onKeyDown:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation()},h(Y328Panel,props));
}

// END Y3.28 CREATOR UI
  return{name:PLUGIN,inject:['tavernUi'],apply(ctx){
    const ui=ctx.tavernUi;
    function stageLeases(){
      // The installed stage consumes this bridge for stage game modes.
      // Older Tavern builds keep the card's in-stage scene reader.
      try{
        const bus=ctx.get?.('tavernStageFrontend')?.stageLeases;
        return bus&&['get','attached','publish','release'].every(name=>typeof bus[name]==='function')?bus:null;
      }catch{return null;}
    }
    // Card pages capture Escape on window before the battle's shadow root receives it.
    const battleBackKey=event=>{
      if(event.key!=='Escape'||event.isComposing)return;
      const body=event.composedPath().find(node=>node.classList?.contains('kanto-runtime-body'));
      const back=body?.querySelector('#battleCommandBack');
      if(!back||back.hidden||!body.classList.contains('battle-focus'))return;
      event.preventDefault();event.stopImmediatePropagation();
      const focused=body.getRootNode().activeElement;
      if(focused?.matches('input,textarea,select'))focused.blur();
      else if(!back.disabled)back.click();
    };
    window.addEventListener('keydown',battleBackKey,true);
    ctx.effect?.(()=>()=>window.removeEventListener('keydown',battleBackKey,true));
    let owner;
    const sceneRetrySelector='[data-action="reload-scene"]';
    const openingSheetSelector='.fork-gal-status-sheet[aria-label="开局设定"]';
    const watchedStageElements=[cardStageSelector,endMenuSelector,sceneRetrySelector,openingSheetSelector].join(',');
    const bundledPixiStages=new WeakSet();
    function recoverPixi(event){
      const script=event.target;
      if(window.PIXI||script?.tagName!=='SCRIPT'||new URL(script.src,document.baseURI).pathname!=='/api/dsh-tavern/vendor/runtime-assets/pixi/pixi.min.js')return;
      const stage=document.querySelector(cardStageSelector);
      if(!stage||bundledPixiStages.has(stage))return;
      const pixi=loadBundledStagePixi();
      if(!pixi)return;
      window.PIXI=pixi;
      bundledPixiStages.add(stage);
    }
    document.addEventListener('error',recoverPixi,true);
    ctx.effect?.(()=>()=>document.removeEventListener('error',recoverPixi,true));
    function updateCardStage(){
      const stage=document.querySelector(cardStageSelector);
      const gameId=ui.getCurrentGameId?.();
      if(owner&&(owner.stage!==stage||owner.gameId!==gameId)){
        owner.root.unmount();owner.mount.remove();owner=null;
      }
      if(!stage||!gameId)return;
      // Tavern requests its own copy only when the renderer is absent.
      if(!window.PIXI){const pixi=loadBundledStagePixi();if(pixi)window.PIXI=pixi;}
      const retry=stage.querySelector(sceneRetrySelector);
      if(retry&&bundledPixiStages.delete(stage))retry.click();
      if(stage.querySelector(openingSheetSelector)){
        if(owner){owner.root.unmount();owner.mount.remove();owner=null;}
        return;
      }
      if(!owner){
        const mount=document.createElement('div');
        mount.className='kanto-integrated-stage';
        mount.dataset.kantoStageOwner=gameId;
        stage.append(mount);
        owner={stage,gameId,mount,root:createRoot(mount)};
      }
      const menu=stage.querySelector(endMenuSelector),turn=Number(stage.dataset.forkStageTurn);
      if(owner.menu===menu&&owner.turn===turn)return;
      Object.assign(owner,{menu,turn});
      owner.root.render(h(NativeStage,{key:gameId,ctx,gameId,stageRoot:stage,menuTarget:menu,stageLeaseBus:stageLeases(),stageChoiceBus:stage.dataset.stageNativeChoices?ctx.get?.('tavernStageFrontend')?.stageChoiceCommands:null,nativeHost:true,
        embedded:true,stageDock:true,atEnd:Boolean(menu),stageTurn:turn,close:()=>{}}));
    }
    let frame;
    const menuObserver=new MutationObserver(changes=>{
      if(!owner?.stage.isConnected||changes.some(change=>!owner?.mount.contains(change.target)&&
        (change.type==='attributes'||[...change.addedNodes,...change.removedNodes].some(node=>node.nodeType===1&&
          (node.matches(watchedStageElements)||node.querySelector(watchedStageElements)))))){
        cancelAnimationFrame(frame);
        frame=requestAnimationFrame(updateCardStage);
      }
    });
    menuObserver.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-fork-stage-turn','data-card-page-menu']});
    updateCardStage();
    ctx.effect?.(()=>()=>{menuObserver.disconnect();cancelAnimationFrame(frame);owner?.root.unmount();owner?.mount.remove();});
    const cardKeys=event=>{
      if(!owner?.stage.isConnected||event.isComposing||event.defaultPrevented)return;
      const {stage,mount,gameId}=owner;
      if(stage.querySelector('.kanto-y328-dialog[open]'))return;
      if(stage.matches('.is-menu,.is-config,.is-backlog,.is-film,.is-picture,.is-ui-hidden'))return;
      const editing=event.target?.closest?.('input, textarea, select, [contenteditable=true]');
      const openJourney=mount.querySelector('[data-kanto-actions-close]')||owner.menu?.querySelector('[data-kanto-action-back]');
      const leaveScene=mount.querySelector('[data-kanto-scene-exit]');
      const returnControl=openJourney||leaveScene;
      if(event.key==='Escape'&&!event.repeat&&!editing&&returnControl?.getClientRects().length){
        event.preventDefault();event.stopImmediatePropagation();returnControl.click();
        return;
      }
      const ownsInput=Boolean(mount.querySelector('[data-kanto-input-owner]'));
      if(event.key==='Escape'&&ownsInput&&!event.target?.closest?.('.kanto-runtime-body, input, textarea, select')){
        const back=mount.querySelector('.kanto-workspace-header>button, .kanto-settings-card header>button, .kanto-encounter footer>button, .kanto-writing-actions button[type=button], .kanto-name-return');
        if(back){event.preventDefault();event.stopImmediatePropagation();back.click();}
        return;
      }
      if(event.ctrlKey||event.metaKey||event.altKey||editing)return;
      const key=event.key.toLowerCase();
      const button=key==='q'?owner.menu?.querySelector('[data-stage-command="quests"],[data-kanto-section="quests"]'):
        mount.querySelector('.kanto-stage-tools button[data-stage-key="'+({j:'actions',p:'party',b:'bag',m:'map',d:'settings'}[key]||'none')+'"]');
      if(button?.getClientRects().length){
        event.preventDefault();event.stopImmediatePropagation();
        button.click();
      }else if(ownsInput&&!mount.contains(event.target)&&gameId===ui.getCurrentGameId?.()&&['Enter',' ','ArrowLeft','ArrowRight'].includes(event.key)){
        event.preventDefault();event.stopImmediatePropagation();
      }
    };
    window.addEventListener('keydown',cardKeys,true);
    ctx.effect?.(()=>()=>window.removeEventListener('keydown',cardKeys,true));
    const stageRules=document.createElement('style');
    stageRules.textContent=INTEGRATED_STAGE_CSS;
    document.head.append(stageRules);
    ctx.effect?.(()=>()=>stageRules.remove());
    // Host text markers run before its bubble parser: replacing any slice of
    // a spoken line breaks @bubble. Only a standalone control line is ours;
    // natural invitations use the message action and the native stage dock.
    ui.registerTextMarker?.({pattern:/^[\t ]*(?:【(?:查看训练家状态|打开背包|打开商店|查看任务|进入本轮战斗)】|进入本轮战斗)[\t ]*\r?$/gm,render:({gameId,turn,streaming,match})=>streaming?h('span',null,match):h(Entry,{ctx,gameId,turn,label:String(match).trim().replace(/[【】]/g,''),mode:markerMode(match)})});
    ui.registerMessageAction?.({id:'kanto-check-battle-1877a830a5e055366fcd1364',label:'接受剧情对战',
      when:({gameId,turn,settled,text})=>Boolean(gameId&&turn&&settled&&text&&!/【进入本轮战斗】/u.test(text)&&
        /(?:真打(?:一个|一场)|来(?:一场|一局).{0,8}(?:对战|战斗|切磋)|(?:和我|跟我|与你|和你|跟你).{0,8}(?:打(?:一)?场|对战|切磋)|向你.{0,6}(?:发起|提出).{0,6}(?:挑战|对战))/u.test(text)&&
        !/(?:拒绝(?:了)?这场|胜负已分|(?:战斗|对战)(?:已经|已|就此)?(?:结束|取消|作罢))/u.test(text.slice(-300))),
      check:async({gameId,turn})=>Boolean(await ui.callHost(PLUGIN+'/battle-entry',{gameId,turn}).catch(()=>null)),
      run:async({gameId,turn})=>{
        const ready=await ui.callHost(PLUGIN+'/battle-entry',{gameId,turn}).catch(()=>null);
        if(!ready){sessions.set(gameId,{...(sessions.get(gameId)||{}),notice:'这段剧情当前没有可接受的对战。'});open(ctx,gameId,'story');return;}
        const result=await ui.callHost(PLUGIN+'/enter-battle',{gameId,view:'battle-play-v2',turn:ready.turn,textVersion:ready.textVersion,...(ready.kind==='offer'?{natural:true,offerId:ready.offerId}:{})});
        sessions.set(gameId,{...(sessions.get(gameId)||{}),actionDraft:null,notice:''});open(ctx,gameId,'battle',result,{fromStage:false});
      }});
  }};
}});
})();
