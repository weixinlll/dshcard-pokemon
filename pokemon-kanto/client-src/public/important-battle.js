/* A small, standalone presentation layer for important Kanto battles. */
(function installImportantBattle(global, factory) {
  const api = factory(global);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (global) global.KantoImportantBattle = api;
})(typeof globalThis === 'object' ? globalThis : this, function createImportantBattle(global) {
  'use strict';

  const controllers = new Set();
  const byArena = new WeakMap();
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const safeAccent = value => /^#[0-9a-f]{3,8}$/i.test(String(value || '')) ? String(value) : '#6b8a71';

  function unwrap(presentation) {
    return presentation?.battle && typeof presentation.battle === 'object' ? presentation.battle : presentation || {};
  }

  function trainerFor(presentation, id) {
    if (!id || !Array.isArray(presentation?.trainers)) return null;
    const key = String(id).toLocaleLowerCase();
    return presentation.trainers.find(trainer => String(trainer?.id || '').toLocaleLowerCase() === key) || null;
  }

  function assetUrl(value, resolver) {
    const path = typeof value === 'string' ? value : '';
    if (!path) return '';
    try {
      if (typeof resolver === 'function') return String(resolver(path) || '');
      if (typeof resolver === 'string' && resolver) return `${resolver.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
    } catch { /* Missing asset adapters must not break battle presentation. */ }
    return path;
  }

  function imageSource(value, trainers, resolver) {
    let path = '';
    if (typeof value === 'string') {
      path = /^(?:assets\/|\/|https?:\/\/)/i.test(value) ? value : trainerFor({ trainers }, value)?.art || trainerFor({ trainers }, value)?.image || '';
    } else if (value && typeof value === 'object') path = value.art || value.image || value.portrait || '';
    return assetUrl(path, resolver);
  }

  function resolveDuration(descriptor, options) {
    const reduced = options.reduced === true || global?.window?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches === true;
    const speed = clamp(Number(options.speed) || 1, .25, 4);
    const raw = Number(descriptor.duration) || 1260;
    return { reduced, speed, entrance: reduced ? 300 : clamp(raw / speed, 360, 1500) };
  }

  function createNode(document, tag, className) {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }

  function snapshotState(snapshot, options) {
    const playerSide = options.playerSide && typeof options.playerSide === 'object'
      ? options.playerSide.battleSide || options.playerSide.side || options.playerSide
      : options.playerSide;
    const playerIndex = ['p2', 'right', 1, 2].includes(playerSide) ? 1 : 0;
    const sides = Array.isArray(snapshot?.sides) ? snapshot.sides : [];
    const active = sides.map((side, index) => {
      const team = Array.isArray(side?.team) ? side.team : [];
      const activeUids = Array.isArray(side?.activeUIDs) ? side.activeUIDs.filter(Boolean).map(String)
        : team.filter(mon => mon?.active).map(mon => String(mon.uid || '')).filter(Boolean);
      const activeSet = new Set(activeUids);
      const mons = team.filter(mon => mon && ((mon.uid && activeSet.has(String(mon.uid))) || (!activeUids.length && mon.active)));
      return { index, activeUids, mons, team };
    });
    const hp = new Map();
    for (const [index, side] of sides.entries()) for (const mon of side?.team || []) {
      if (!mon?.uid) continue;
      const max = Number(mon.maxhp), current = Number(mon.hp);
      if (Number.isFinite(max) && max > 0 && Number.isFinite(current)) hp.set(`${index}:${mon.uid}`, { hp: current, max });
    }
    return { active, hp, playerIndex };
  }

  function enter(arena, presentation, options = {}) {
    const document = arena?.ownerDocument || global?.document;
    if (!arena?.appendChild || !document?.createElement) return null;
    byArena.get(arena)?.stop();

    const descriptor = unwrap(presentation);
    if (!descriptor.important && !descriptor.importantKind && options.snapshot?.difficulty !== 'ai' && !options.snapshot?.aiDialogueEnabled) return null;
    const timing = resolveDuration(descriptor, options);
    const scene = String(descriptor.scene || (descriptor.importantKind === 'gym' ? `gym-${descriptor.key}` : descriptor.importantKind) || 'rival-diagonal');
    const replay = options.replay !== false && descriptor.important !== false;
    const root = createNode(document, 'section', `kanto-important-battle ${replay ? 'is-entering' : 'is-idle'}`);
    root.dataset.kind = String(descriptor.kind || descriptor.importantKind || 'rival');
    root.dataset.scene = scene;
    root.dataset.beat = 'entrance';
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    if (!replay) root.setAttribute('aria-hidden', 'true');
    root.style.setProperty('--important-accent', safeAccent(descriptor.accent));
    root.style.setProperty('--important-duration', `${timing.entrance}ms`);
    if (timing.reduced) root.classList.add('is-reduced');

    const visual = createNode(document, 'div', 'kanto-important-visual');
    visual.setAttribute('aria-hidden', 'true');
    const trainers = Array.isArray(presentation?.trainers) ? presentation.trainers : [];
    const opponentTrainer = trainerFor({ trainers }, options.opponentUid) ||
      trainerFor({ trainers }, presentation?.scene?.npcId || presentation?.opponentUid);
    const opponentImage = createNode(document, 'img', 'kanto-important-opponent');
    opponentImage.alt = '';
    opponentImage.draggable = false;
    const playerImage = createNode(document, 'img', 'kanto-important-player');
    playerImage.alt = '';
    playerImage.draggable = false;
    const opponentSrc = options.opponentFace || assetUrl(descriptor.reactions?.lines?.entrance?.portrait || descriptor.portrait || opponentTrainer?.art || opponentTrainer?.image || '', options.assetHref);
    const playerPortrait = options.playerPortrait || options.playerSide?.portrait || options.playerSide?.art ||
      (typeof options.playerSide === 'object' ? options.playerSide : options.playerSide);
    const team = options.snapshot?.sides?.[0]?.team || [];
    const lead = team.find(mon => mon.active && !mon.fainted) || team.find(mon => !mon.fainted);
    const partnerSrc = Number(lead?.id) > 0 ? assetUrl('assets/pokemon/' + (lead.shiny ? 'shiny/' : '') + 'back/' + Number(lead.id) + '.png', options.assetHref) : '';
    const playerSrc = imageSource(playerPortrait, trainers, options.assetHref) || partnerSrc;
    if (playerSrc && playerSrc === partnerSrc) playerImage.classList.add('is-partner');
    for (const [img, src, side] of [[opponentImage, opponentSrc, 'opponent'], [playerImage, playerSrc, 'player']]) {
      if (!src) img.hidden = true;
      img.onerror = () => {
        if (side === 'opponent' && opponentSrc && img.getAttribute('src') !== opponentSrc) {
          img.src = opponentSrc;
          return;
        }
        if(side==='player'&&img.classList.contains('is-partner')&&img.getAttribute('src')===partnerSrc){
          img.src=assetUrl('assets/pokemon/'+(lead.shiny?'shiny/':'')+Number(lead.id)+'.png',options.assetHref);return;
        }
        img.hidden = true; root.dataset[`${side}Portrait`] = 'missing';
      };
      if (src) img.src = src;
    }
    const crest = createNode(document, 'span', 'kanto-important-crest');
    crest.textContent = descriptor.badge || (descriptor.importantKind === 'rocket' ? 'R' : descriptor.importantKind === 'quest' ? '守' : 'VS');
    visual.append(opponentImage, playerImage, crest);

    const copy = createNode(document, 'div', 'kanto-important-copy');
    const eyebrow = createNode(document, 'small', 'kanto-important-eyebrow');
    eyebrow.textContent = descriptor.title || descriptor.opponent || '重要对战';
    const title = createNode(document, 'strong', 'kanto-important-title');
    title.textContent = descriptor.opponent || opponentTrainer?.name || '对手';
    const detail = createNode(document, 'span', 'kanto-important-detail');
    detail.textContent = options.onLine ? '' : descriptor.line || '做好准备，迎接这场挑战。';
    copy.append(eyebrow, title, detail);

    const beatLine = createNode(document, 'i', 'kanto-important-beat-line');
    beatLine.setAttribute('aria-hidden', 'true');
    root.append(visual, copy, beatLine);
    arena.appendChild(root);

    let storage;
    const seenKey = options.snapshot?.id ? `kanto-battle-reactions:${options.snapshot.id}` : '';
    let seen = [];
    const dialogueKey = seenKey && `${seenKey}:dialogue`;
    let dialogue = [];
    try {
      storage = document.defaultView?.sessionStorage || global?.sessionStorage;
      const savedDialogue = dialogueKey && JSON.parse(storage?.getItem(dialogueKey) || '[]');
      if (Array.isArray(savedDialogue)) dialogue = savedDialogue.filter(row => typeof row === 'string');
      const saved = seenKey && JSON.parse(storage?.getItem(seenKey) || '[]');
      if (Array.isArray(saved)) seen = saved.filter(key => typeof key === 'string');
    } catch { /* In-memory deduplication remains available. */ }
    const dialogueRow = text => {
      const row = createNode(document, 'li', 'battle-dialogue-record');
      row.textContent = text;
      return row;
    };
    if(!options.onLine)options.dialogueLog?.replaceChildren(...dialogue.map(dialogueRow));
    const state = {
      arena, root, detail, title, eyebrow, descriptor, options, timing,
      pending: [], reading: false,
      timers: new Set(), previous: options.snapshot ? snapshotState(options.snapshot, options) : null,
      seen: new Set(seen), battleId:options.snapshot?.id, seq:options.snapshot?.seq??0, stopped: false, pageView: document.defaultView || global?.window || null, onPageHide: null,
      stop() {
        if (state.stopped) return;
        state.stopped = true;
        for (const timer of state.timers) clearTimeout(timer);
        state.timers.clear();
        if (state.onPageHide) state.pageView?.removeEventListener?.('pagehide', state.onPageHide);
        opponentImage.onerror = null;
        playerImage.onerror = null;
        root.remove();
        controllers.delete(state);
        if (byArena.get(arena) === state) byArena.delete(arena);
      }
    };
    state.onPageHide = () => state.stop();
    state.pageView?.addEventListener?.('pagehide', state.onPageHide, { once: true });
    copy.addEventListener('click',()=>{if(state.reading)state.dismiss();});
    state.idle = () => {
      if (state.stopped) return;
      state.reading = false;
      const next = state.pending.shift();
      if (next) { next(); return; }
      root.classList.remove('is-entering', 'is-beat', 'is-paused');
      root.classList.add('is-idle');
      root.setAttribute('aria-hidden', 'true');
    };
    state.dismiss = () => {
      state.pending.length = 0;
      for (const timer of state.timers) clearTimeout(timer);
      state.timers.clear();
      state.idle();
    };
    state.timer = (fn, duration) => {
      const timer = setTimeout(() => { state.timers.delete(timer); if (!state.stopped) fn(); }, duration || (timing.reduced ? 330 : Math.min(920, 720 / timing.speed)));
      state.timers.add(timer);
      return timer;
    };
    state.showBeat = (key, beat, label, heading, description, reactionEvent, speech) => {
      if (state.stopped || state.seen.has(key)) return false;
      const authored = descriptor.reactions?.lines?.[reactionEvent];
      const reaction = speech || (authored?.alternatives?.length ? {...authored,text:authored.alternatives[(state.seq || 0) % authored.alternatives.length]} : authored);
      if(state.options.quiet&&!reaction)return false;
      state.seen.add(key);
      try { if (seenKey) storage?.setItem(seenKey, JSON.stringify([...state.seen])); } catch { /* Reads still deduplicate within this view. */ }
      const speaker = reaction?.speaker || descriptor.reactions?.name;
      if(reaction && options.onLine){
        options.onLine(state.snapshot,key,reactionEvent,{...reaction,speaker});
        return true;
      }
      if (reaction) {
        const line = `${speaker}：「${reaction.text}」`;
        dialogue.push(line);
        try { if (dialogueKey) storage?.setItem(dialogueKey, JSON.stringify(dialogue)); } catch { /* History remains available in this view. */ }
        options.dialogueLog?.appendChild(dialogueRow(line));
      }
      const display = () => {
          for (const timer of state.timers) clearTimeout(timer);
        state.timers.clear();
        root.dataset.beat = beat;
        eyebrow.textContent = label;
        title.textContent = reaction ? speaker : heading;
        state.reading = Boolean(reaction);
        detail.textContent = reaction ? reaction.text : description;
        root.classList.toggle('is-reaction', Boolean(reaction));
        if (reaction) {
          opponentImage.src = assetUrl(reaction.portrait, options.assetHref);
          opponentImage.hidden = false;
          root.dataset.emotion = reaction.emotion;
        } else {
          opponentImage.src = opponentSrc;
          opponentImage.hidden = !opponentSrc;
          root.dataset.emotion = '';
        }
        root.removeAttribute('aria-hidden');
        root.classList.remove('is-idle', 'is-entering', 'is-paused', 'is-beat');
        void root.offsetWidth;
        root.classList.add('is-beat');
        if (key === 'ace-reveal' && !timing.reduced) {
          root.classList.add('is-paused');
          state.timer(() => root.classList.remove('is-paused'));
        }
        // Battle dialogue stays beside the commands until the next action.
        if (!reaction) state.timer(state.idle);
      };
      if (state.reading) state.pending.push(display); else display();
      return true;
    };
    state.seed = snapshot => { state.previous = snapshotState(snapshot, state.options); };
    controllers.add(state);
    byArena.set(arena, state);
    if (replay) state.timer(state.idle);
    return { stop: state.stop, skip: state.idle, dismiss: state.dismiss, skipVisual:()=>{if(!state.reading)state.idle();}, node: root, update: (snapshot, nextOptions) => update(arena, snapshot, nextOptions) };
  }

  function update(arena, snapshot, options = {}) {
    const state = arena && byArena.get(arena);
    if (!state || state.stopped || !snapshot || !Array.isArray(snapshot.sides)) return false;
    if(state.battleId&&snapshot.id!==state.battleId)return false;
    if(Number.isSafeInteger(snapshot.seq)&&snapshot.seq<state.seq)return false;
    if(Number.isSafeInteger(snapshot.seq))state.seq=snapshot.seq;
    state.snapshot=snapshot;
    state.options = { ...state.options, ...options, quiet: options.quiet === true };
    state.timing = resolveDuration(state.descriptor, state.options);
    state.root.classList.toggle('is-reduced', state.timing.reduced);
    const current = snapshotState(snapshot, state.options);
    if (!state.previous) { state.previous = current; return false; }

    const playerIndex = current.playerIndex;
    const opponentIndex = playerIndex === 0 ? 1 : 0;
    const speech=snapshot.lastOpponentDecision?.speech;
    const validSpeech=(snapshot.aiDialogueEnabled??snapshot.difficulty==='ai')&&speech?.battleId===snapshot.id&&speech.seq===snapshot.seq&&
      speech.storyTurn===snapshot.storyTurn&&speech.textVersion===snapshot.textVersion&&
      typeof speech.text==='string'&&speech.text&&[...speech.text].length<=32&&
      typeof speech.speaker==='string'&&speech.speaker;
    if (snapshot.ended === true) {
      const rawWinner = String(snapshot.winner || '').trim();
      const compatWinner = rawWinner === 'p1' ? 0 : rawWinner === 'p2' ? 1 : -1;
      const namedWinner = compatWinner < 0 ? (snapshot.sides || []).findIndex(side => String(side?.name || '').trim().toLocaleLowerCase() === rawWinner.toLocaleLowerCase()) : compatWinner;
      const outcome = rawWinner === 'tie' ? 'draw' : namedWinner === playerIndex ? 'victory' : namedWinner === opponentIndex ? 'defeat' : 'ended';
      const heading = outcome === 'victory' ? '本场胜利' : outcome === 'defeat' ? '本场失利' : outcome === 'draw' ? '本场平局' : '战斗结束';
      const outcomeKey = `outcome:${snapshot.winner || 'ended'}`;
      if (state.seen.has(outcomeKey)) { state.previous = current; return false; }
      state.dismiss();
      if(validSpeech&&!state.seen.has(`ai:${speech.storyTurn}:${speech.seq}`)){
        state.seen.add(outcomeKey);
        state.showBeat(`ai:${speech.storyTurn}:${speech.seq}`, 'ai-speech', '本轮对白', speech.speaker, '', null, speech);
        state.previous = current;
        return outcome;
      }
      if (state.showBeat(outcomeKey, outcome, '战斗结果', heading, '结果以本场战斗记录为准。', outcome)) {
        state.previous = current;
        return outcome;
      }
      state.previous = current;
      return false;
    }

    if(validSpeech){
      if(state.showBeat(`ai:${speech.storyTurn}:${speech.seq}`, 'ai-speech', '本轮对白', speech.speaker, '', null, speech)){
        state.previous=current;
        return 'ai-speech';
      }
    }

    const opponentActive = current.active[opponentIndex];
    const previousOpponent = state.previous.active[opponentIndex];
    const aceId = Number(state.descriptor.aceSpeciesId || 0);
    if (aceId && opponentActive && previousOpponent) {
      const newlyActive = opponentActive.mons.find(mon => mon?.uid && !previousOpponent.activeUids.includes(String(mon.uid)) && Number(mon.id || mon.appearanceId) === aceId && !mon.fainted && Number(mon.hp) > 0);
      if (newlyActive && state.showBeat(`ace:${newlyActive.uid}`, 'ace-reveal', '王牌登场', newlyActive.name || '对手的宝可梦', '新的对手已经上场。', 'ownSwitch')) {
        state.previous = current;
        return 'ace-reveal';
      }
    }

    if (state.descriptor.reactions) {
      for (const sideIndex of [opponentIndex, playerIndex]) {
        const side = current.active[sideIndex], previous = state.previous.active[sideIndex];
        if (!side || !previous) continue;
        const own = sideIndex === opponentIndex;
        const switched = side.mons.find(mon => mon.uid && !previous.activeUids.includes(String(mon.uid)) && !mon.fainted && Number(mon.hp) > 0);
        if (switched && state.showBeat(`switch:${sideIndex}:${switched.uid}:${snapshot.seq ?? snapshot.turn}`, 'switch-turn', '场上换人', switched.name, '', own ? 'ownSwitch' : 'playerSwitch')) {
          state.previous = current;
          return 'switch-turn';
        }
        const fainted = side.mons.find(mon => mon.uid && Number(mon.hp) === 0 && state.previous.hp.get(`${sideIndex}:${mon.uid}`)?.hp > 0);
        if (fainted && state.showBeat(`faint:${sideIndex}:${fainted.uid}`, 'faint-turn', '伙伴倒下', fainted.name, '', own ? 'ownFaint' : 'playerFaint')) {
          state.previous = current;
          return 'faint-turn';
        }
      }
    }

    for (const [sideIndex, side] of snapshot.sides.entries()) {
      for (const mon of side?.team || []) {
        if (!mon?.uid) continue;
        const before = state.previous.hp.get(`${sideIndex}:${mon.uid}`), hp = Number(mon.hp), max = Number(mon.maxhp);
        if (!before || !Number.isFinite(hp) || !Number.isFinite(max) || max <= 0 || hp <= 0 || hp / max > .25 || before.hp / before.max <= .25) continue;
        if (!current.active[sideIndex]?.activeUids.includes(String(mon.uid))) continue;
        if (state.showBeat(`pressure:${sideIndex}:${mon.uid}`, 'pressure-turn', '战局转折', mon.name || '宝可梦体力告急', `当前体力 ${hp} / ${max}。`, sideIndex === opponentIndex ? 'ownLow' : 'playerLow')) {
          state.previous = current;
          return 'pressure-turn';
        }
      }
    }

    state.previous = current;
    return false;
  }

  function stopAll(arena) {
    if (arena) { byArena.get(arena)?.stop(); return; }
    for (const controller of [...controllers]) controller.stop();
  }

  return Object.freeze({ enter, update, stopAll });
});
