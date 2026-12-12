/* Finite presentation-only camera. Battle state, input and HP panels stay fixed. */
(function (global) {
  'use strict';
  const mounted = new WeakMap();
  function attach(stage, options = {}) {
    if (!stage) return null;
    const existing = mounted.get(stage);
    if (existing) { existing.configure(options); return existing; }
    const document = stage.ownerDocument || global.document;
    const pan = document.createElement('div'), world = document.createElement('div');
    pan.className = 'battle-camera-pan'; world.className = 'battle-camera-world';
    const nodes = [...stage.children].filter(node => node.matches?.('.battle-terrain,.arena-backdrop,.arena-sun,.arena-cloud,.arena-hills,.platform,.battle-single-shadow,.pokemon-sprite,#doubleActives,#effectLayer'));
    const positions = nodes.map(node => ({node, next: node.nextSibling}));
    for (const node of nodes) world.appendChild(node);
    pan.appendChild(world); stage.prepend(pan); stage.classList.add('camera-ready');
    let speed = 1, reduced = false, stopped = false, panAnimation = null, shakeAnimation = null;
    const neutral = 'translate(0%,0%) scale(1)';
    function reset() { panAnimation?.cancel(); shakeAnimation?.cancel(); panAnimation = shakeAnimation = null; }
    function configure(next = {}) {
      const nextSpeed = Math.max(1, Math.min(4, Number(next.speed) || 1));
      const nextReduced = Boolean(next.reduced) || Boolean(global.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
      if (nextSpeed !== speed || nextReduced !== reduced) reset();
      speed = nextSpeed;
      reduced = nextReduced;
    }
    function animate(node, frames, duration, channel) {
      if (stopped || reduced || document.hidden || typeof node.animate !== 'function') return;
      const previous = channel === 'pan' ? panAnimation : shakeAnimation;
      if (previous) {
        const displayed = global.getComputedStyle?.(node).transform;
        previous.cancel();
        if (displayed && displayed !== 'none') frames[0] = {...frames[0], transform: displayed};
      }
      let animation;
      try { animation = node.animate(frames, {duration: Math.max(60, duration / speed), easing: 'cubic-bezier(.2,.65,.3,1)', fill: 'none'}); } catch (_) { return; }
      if (channel === 'pan') panAnimation = animation; else shakeAnimation = animation;
      animation.onfinish = () => { if (channel === 'pan' && panAnimation === animation) panAnimation = null; if (channel === 'shake' && shakeAnimation === animation) shakeAnimation = null; };
    }
    function focus(side, scale, point) {
      const x = Number.isFinite(point?.x) ? point.x : side === 'player' ? .27 : .73;
      const y = Number.isFinite(point?.y) ? point.y : side === 'player' ? .63 : .38;
      const limit = (scale - 1) * 48;
      const clamp = value => Math.max(-limit, Math.min(limit, value));
      const panX = clamp((.5 - x) * 9), panY = clamp((.5 - y) * 6);
      return `translate(${panX}%,${panY}%) scale(${scale})`;
    }
    function entry() {
      animate(pan, [{transform:'translate(0%,1%) scale(1.045)'},{transform:neutral}], 520, 'pan');
    }
    function attack(attacker, target, details = {}) {
      const power=Number(details.power)||0;
      const from=focus(attacker,power?1.044:1.022,details.attackerPoint);
      if(details.self||details.miss){
        animate(pan,[{transform:neutral},{transform:from,offset:.4},{transform:neutral}],400,'pan');
        return;
      }
      if(!power){
        // Directed status moves let the eye follow the recipient's reaction.
        animate(pan,[{transform:neutral},{transform:from,offset:.28},
          {transform:focus(target,1.022,details.targetPoint),offset:.73},{transform:neutral}],480,'pan');
        return;
      }
      const contact=details.physical===true;
      animate(pan,[{transform:neutral},{transform:from,offset:contact ? .22:.32},
        {transform:focus(target,contact?1.04:1.025,details.targetPoint),offset:contact ? .56:.68},
        {transform:neutral}],contact?390:550,'pan');
    }
    function impact(side, details = {}) {
      const heavy=details.critical||Number(details.power)>=85;
      const amount=heavy?(details.critical?3:2):1;
      const direction=side==='player'?-1:1;
      animate(pan,[{transform:neutral},{transform:focus(side,heavy?1.065:1.035,details.targetPoint),offset:.24},
        {transform:neutral}],heavy?380:255,'pan');
      animate(world, [
        {transform:'translate(0px,0px)'},
        {transform:`translateX(${direction * amount}px)`,offset:.28},
        {transform:`translateX(${-direction * amount / 2}px)`,offset:.56},
        {transform:'translate(0px,0px)'}
      ], details.critical ? 185 : 135, 'shake');
    }
    function switchIn(side, point) {
      animate(pan, [{transform:neutral},{transform:focus(side,1.025,point),offset:.42},{transform:neutral}], 410, 'pan');
    }
    function finish() {
      animate(pan, [{transform:neutral},{transform:'scale(1.025)',offset:.38},{transform:neutral}], 430, 'pan');
    }
    function onHidden() { if (document.hidden) reset(); }
    function stop() {
      if (stopped) return; stopped = true; reset();
      document.removeEventListener?.('visibilitychange', onHidden); global.removeEventListener?.('pagehide', stop);
      for (const {node, next} of positions.reverse()) stage.insertBefore(node, next?.parentNode === stage ? next : null);
      pan.remove(); stage.classList.remove('camera-ready'); mounted.delete(stage);
    }
    const controller = {world, configure, entry, attack, impact, switchIn, finish, reset, stop};
    configure(options); mounted.set(stage, controller);
    document.addEventListener?.('visibilitychange', onHidden); global.addEventListener?.('pagehide', stop);
    return controller;
  }
  global.KantoBattleCamera = {attach};
})(typeof window === 'undefined' ? globalThis : window);
