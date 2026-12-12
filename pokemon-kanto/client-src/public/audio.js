(() => {
  'use strict';
  // All sources are bundled media; no synthesized sound is labelled as game audio.
  let manifest = window.__KANTO_AUDIO_MANIFEST__ || null;
  let musicEnabled = true, musicManaged = window.__KANTO_EMBED__?.musicManaged === true, effectsEnabled = true, track = '', currentBattle = null, currentWorld = null;
  let blocked = false, finishedId = '', enabled = false, effectiveness = 'hit';
  let pendingPlay = false, playSerial = 0, nativeCue = '', selectedBattle = '', selectedTrack = '', loopRange = null;
  const bgm = new Audio();
  bgm.preload = 'auto'; bgm.volume = .36;
  const activeEffects = new Set();
  const stateListeners = new Set();
  const status = () => ({ blocked, playing: !bgm.paused, musicEnabled, enabled, track, needsGesture: !musicManaged && blocked && bgm.paused && musicEnabled && enabled && Boolean(track) });
  const label = () => {
    const button = document.getElementById('musicToggle');
    if (!button) return;
    button.setAttribute('aria-pressed', String(!musicEnabled));
    const span = button.querySelector('span:last-child');
    if (span) span.textContent = !musicEnabled ? '音乐 关' : blocked ? '点击播放音乐' : '音乐 开';
    button.title = track && !bgm.paused ? '正在播放：' + (manifest?.bgm?.[track]?.track || track) : '宝可梦游戏与动画原声';
    button.dataset.playing = String(!bgm.paused);
    const current = status(); stateListeners.forEach(listener => { try { listener(current); } catch { /* UI observers are isolated from audio playback. */ } });
  };
  bgm.addEventListener('pause', label);
  bgm.addEventListener('error', () => {
    if (!track || !enabled || !musicEnabled) return;
    pendingPlay = false; blocked = true; label();
  });
  bgm.addEventListener('playing', label);
  bgm.addEventListener('timeupdate',()=>{
    if(loopRange&&bgm.currentTime>=loopRange.end)bgm.currentTime=loopRange.start;
  });
  function url(entry) {
    const file = typeof entry === 'string' ? entry : entry?.file;
    if (typeof file !== 'string' || !/^assets\/audio\/[a-z0-9_./-]+$/i.test(file) || file.includes('..')) return '';
    return window.KantoAssets ? window.KantoAssets.href(file) : new URL('./' + file, document.baseURI).toString();
  }
  function playMusic(key, loop = true) {
    const entry=manifest?.bgm?.[key],source=url(entry);
    if (!source || !enabled || !musicEnabled) return;
    if (musicManaged) { track = key; cueNative(key, loop); return; }
    if (track !== key) { playSerial++; pendingPlay = false; track = key; bgm.src = source; blocked = false; }
    loopRange=loop&&Number.isFinite(entry?.loopStart)&&Number.isFinite(entry?.loopEnd)&&entry.loopEnd>entry.loopStart
      ?{start:entry.loopStart,end:entry.loopEnd}:null;
    bgm.loop = loop;
    if (!bgm.paused || pendingPlay || blocked) return;
    pendingPlay = true;
    const serial = ++playSerial;
    bgm.play().then(() => { if(serial!==playSerial)return;pendingPlay = false;blocked = false;label(); },() => { if(serial!==playSerial)return;pendingPlay = false;blocked = true;label(); });
  }
  function cueNative(key, loop = true) {
    if (!musicManaged) return;
    const battleId = typeof currentBattle?.id === 'string' ? currentBattle.id : '';
    const signature = JSON.stringify([key, loop, battleId]);
    if (signature === nativeCue) return;
    const nonce = new URLSearchParams(window.__KANTO_EMBED__?.query || '').get('bridge');
    if (!nonce || nonce.length > 160 || !window.parent || window.parent === window) return;
    try {
      window.parent.postMessage({channel:'kanto-mvu',bridge:nonce,type:'music-cue',key,loop,battleId}, '*');
      nativeCue = signature;
    } catch { /* A fresh frame or settings synchronization can retry. */ }
  }
  function silence() { playSerial++;pendingPlay=false;blocked=false;loopRange=null;bgm.pause(); cueNative(null, false); track = ''; }
  function battleCategory(snapshot, world) {
    const encounter = world?.遭遇 || {}, name = String(encounter.训练家 || snapshot?.sides?.[1]?.name || '');
    if (encounter.联盟 === 4 || /冠军/.test(name)) return 'champion';
    if (Number.isInteger(encounter.联盟) && encounter.联盟 >= 0 && encounter.联盟 < 4) return 'elite';
    if (/火箭队/.test(name) || encounter.rocketEventId || encounter.火箭队事件) return 'rocket';
    if (encounter.类型 === 'gym' || snapshot?.mode === 'gym') return 'gym';
    const wild=(encounter.类型||snapshot?.mode)==='wild';
    if(wild&&(name==='传说宝可梦'||[144,145,146,150,151].includes(encounter.队伍?.[0]?.图鉴编号)))return 'legendary';
    if(!wild&&(/^(?:小茂|小银|劲敌小茂)(?:[（(].*)?$/u.test(name)||encounter.主题==='rival'))return 'rival';
    if (snapshot?.doubleBattle === true) return 'doubles';
    return wild?'wild':'trainer';
  }
  function chooseBattleMusic(snapshot, world) {
    const id = typeof snapshot?.id === 'string' ? snapshot.id : '';
    // Keep the first decision for this real battle, including later renders
    // whose encounter details or animation cursor have changed.
    if (id && id === selectedBattle && selectedTrack) return selectedTrack;
    const category = battleCategory(snapshot, world);
    const fallback = ({champion:'rival',elite:'gym',rocket:'trainer',gym:'gym',doubles:'trainer',wild:'wild',trainer:'trainer',rival:'trainer',legendary:'wild'})[category];
    const pool = (manifest?.battlePools?.[category] || []).filter(key => url(manifest?.bgm?.[key]));
    let hash = 2166136261;
    for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    const mewtwo=category==='legendary'&&(world?.遭遇?.队伍?.[0]?.图鉴编号===150||world?.遭遇?.固定遭遇==='mewtwo');
    const key=mewtwo&&url(manifest?.bgm?.['frlg-mewtwo'])?'frlg-mewtwo':pool.length?pool[hash%pool.length]:fallback;
    if (id) { selectedBattle = id; selectedTrack = key; }
    return key;
  }
  function sound(entry, volume = .7) {
    const source = url(entry);
    if (!source || !effectsEnabled || document.hidden) return;
    const audio = new Audio(source); audio.volume = volume; activeEffects.add(audio);
    const clear = () => activeEffects.delete(audio);
    audio.addEventListener('ended', clear, {once:true}); audio.addEventListener('error', clear, {once:true});
    audio.play().catch(clear);
  }
  function moveCue(move) {
    // A manifest entry can exist with file:null. Select a playable clip.
    const clip=[manifest?.moves?.[move],manifest?.sfx?.move,manifest?.sfx?.hit].find(entry=>url(entry));
    sound(clip,.45);
  }
  function sync() {
    if (!currentBattle || !enabled) { silence(); return; }
    const mode = currentWorld?.遭遇?.类型 || currentBattle.mode;
    const playerWon = typeof currentBattle.winner === 'string' && currentBattle.winner && ['p1', 'player', '训练家', currentWorld?.训练家?.姓名, currentBattle.sides?.[0]?.name].filter(Boolean).includes(currentBattle.winner);
    if (!currentBattle.ended) {
      finishedId = '';
      playMusic(chooseBattleMusic(currentBattle, currentWorld));
    } else if (finishedId !== currentBattle.id || !track && musicEnabled && playerWon && !currentBattle.caught) {
      finishedId = currentBattle.id;
      if (currentBattle.caught) {
        silence(); sound(manifest?.sfx?.capture);
      } else if (playerWon) {
        const category = battleCategory(currentBattle,currentWorld);
        playMusic(['gym','elite','champion'].includes(category) ? 'gymVictory' : mode === 'wild' ? 'wildVictory' : 'trainerVictory', false);
      } else { silence(); }
    }
  }
  async function init() {
    if (!manifest) {
      try { const response = await fetch(new URL('./data/audio.json', document.baseURI)); if (response.ok) manifest = await response.json(); } catch { /* Text hint stays available if optional media is missing. */ }
    }
    label(); sync();
    return manifest;
  }
  function unlock(event) {
    if (event.target.closest?.('#battleMusicResume,#musicToggle') || !blocked || bgm.error) return;
    blocked = false;
    sync();
  }
  async function resumeMusic() {
    if (!musicEnabled || !enabled || musicManaged) return false;
    if (!track) sync();
    if (!track) return false;
    const wasBlocked = blocked;
    blocked = false;
    if (bgm.error) bgm.load();
    if (pendingPlay && !wasBlocked) return !bgm.paused;
    pendingPlay = true;
    const serial = ++playSerial;
    try { await bgm.play(); if (serial !== playSerial) return false; pendingPlay = false; label(); return true; }
    catch { if (serial === playSerial) { pendingPlay = false; blocked = true; label(); } return false; }
  }
  document.addEventListener('pointerdown', unlock, {passive:true});
  document.addEventListener('keydown', unlock);
  window.addEventListener('pagehide', () => { silence(); activeEffects.forEach(audio => audio.pause()); activeEffects.clear(); });
  window.KantoAudio = {
    init,
    battle(snapshot, world, active = true) { currentBattle = snapshot; currentWorld = world; enabled = active; sync(); },
    music(on) { musicEnabled = Boolean(on); if (!musicEnabled) silence(); else sync(); label(); return musicEnabled; },
    managed(on) { const next=on===true;if(next===musicManaged){sync();label();return;}if(musicManaged)cueNative(null,false);musicManaged=next;nativeCue='';playSerial++;pendingPlay=false;blocked=false;bgm.pause();track='';finishedId='';sync();label(); },
    toggleMusic() { return this.music(!musicEnabled); },
    resumeMusic,
    status,
    watchState(listener) { if (typeof listener !== 'function') return () => {}; stateListeners.add(listener); listener(status()); return () => stateListeners.delete(listener); },
    effects(on) { effectsEnabled = Boolean(on); if (!effectsEnabled) {activeEffects.forEach(audio => audio.pause());activeEffects.clear();} },
    heal() { sound(manifest?.sfx?.heal); },
    moveCue,
    impact(effect,hitIndex=0) {
      const key=effect==='-supereffective'?'superEffective':effect==='-resisted'?'notVeryEffective':'hit';
      sound(manifest?.sfx?.[key]||manifest?.sfx?.hit,hitIndex===0?.56:.36);
    },
    event(line, index, events, deferMoveCue = false) {
      const parts = String(line).split('|'), kind = parts[1];
      if (kind === 'move') {
        effectiveness = 'hit';
        const move = String(parts[3] || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if(!deferMoveCue)moveCue(move);
      } else if (kind === '-supereffective') effectiveness = 'superEffective';
      else if (kind === '-resisted') effectiveness = 'notVeryEffective';
      else if (kind === '-damage' && !parts.some(part => /\[from\]/.test(part))) {
        sound(manifest?.sfx?.[effectiveness] || manifest?.sfx?.hit);
      } else if (['-fail', '-immune', '-miss'].includes(kind)) sound([manifest?.sfx?.fail,manifest?.sfx?.menu,manifest?.sfx?.notVeryEffective].find(entry=>url(entry)),.35);
      else if (kind === '-heal') sound(manifest?.sfx?.healItem, .5);
    },
    stop() { silence();activeEffects.forEach(audio=>audio.pause());activeEffects.clear();currentBattle=null;enabled=false; },
  };
})();
