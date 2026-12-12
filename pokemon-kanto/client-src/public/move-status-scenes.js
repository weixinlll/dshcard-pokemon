(function (root) {
  'use strict';

  // These are composed from the existing, bounded emitFx sprites. No timers or
  // nodes are owned here: the battle renderer controls speed and cleanup.
  const groups = {
    shield: ['protect', 'detect', 'endure'], screen: ['reflect', 'lightscreen', 'safeguard', 'mist'],
    swords: ['swordsdance'], sleepSound: ['sing', 'grasswhistle'], hypnosis: ['hypnosis', 'lovelykiss'],
    poison: ['toxic', 'poisongas', 'poisonpowder'], paralysis: ['thunderwave', 'stunspore', 'glare'],
    sleep: ['sleeppowder', 'spore', 'yawn'], weather: ['sunnyday', 'raindance', 'sandstorm', 'hail'],
    heal: ['recover', 'rest', 'softboiled', 'milkdrink', 'slackoff', 'synthesis', 'moonlight', 'morningsun', 'wish', 'aromatherapy', 'healbell', 'refresh', 'swallow'],
    substitute: ['substitute'], transform: ['transform'], teleport: ['teleport'],
    lock: ['lockon', 'mindreader'], double: ['doubleteam'], focus: ['focusenergy', 'calmmind', 'meditate'],
    web: ['spiderweb', 'stringshot', 'block', 'meanlook'], charm: ['attract', 'charm', 'sweetkiss']
  };
  const lookup = Object.create(null);
  for (const [group, ids] of Object.entries(groups)) for (const id of ids) lookup[id] = group;
  function play(profile, context) {
    if (!profile || String(profile.category || '').toLowerCase() !== 'status' || !context || typeof context.emitFx !== 'function') return false;
    const group = lookup[profile.id], from = context.from, hit = context.hit;
    if (!group || !from || !hit) return false;
    const emit = (name, point, dx = 0, dy = 0, duration = 560, delay = 0, options = undefined) =>
      context.emitFx(name, point.x, point.y, dx, dy, duration, delay, options);
    const spread = (name, point, count, duration, delay = 0, radius = .035) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count;
        emit(name, {x:point.x + Math.cos(angle) * radius, y:point.y + Math.sin(angle) * radius}, Math.cos(angle) * 12, Math.sin(angle) * 12, duration, delay + i * 35);
      }
    };
    // Windup is always on the actor. Confirmed visuals are withheld on failure.
    emit(group === 'sleepSound' ? 'sound-wave' : group === 'hypnosis' ? 'hypnosis-windup' : 'charge-glow', from, 0, -8, 300);
    if (!context.allowImpact) return true;
    const target = context.selfTarget ? from : hit;
    switch (group) {
      case 'shield': emit('protect-shield', from, 0, 0, 700, 100); emit('immune-ring', from, 0, 0, 580, 130); break;
      case 'screen': emit('protect-shield', from, 0, 0, 760, 100, {scale:1.35}); emit('mind-ripple', from, 0, 0, 650, 130); spread('spark', from, 4, 500, 160, .055); break;
      case 'swords': spread('sword-glint', from, 4, 650, 100, .055); emit('boost-up', from, 0, -24, 620, 240); break;
      case 'sleepSound': emit('sound-wave', from, 0, 0, 600, 100); emit('sound-wave', target, 0, 0, 570, 230); spread('status-zzz', target, 3, 620, 310); break;
      case 'hypnosis': emit('hypnosis-rings', from, 0, 0, 580, 100); emit('hypnosis-hit', target, 0, 0, 580, 240); spread('status-zzz', target, 3, 550, 320); break;
      case 'poison': spread('status-poison', target, 5, 650, 140); emit('status-pulse', target, 0, 0, 620, 220, {color:'#a552b8'}); break;
      case 'paralysis': spread('electric-arc', target, 4, 520, 140); emit('status-zap', target, 0, -10, 650, 180); break;
      case 'sleep': spread('sleep-spore', target, 5, 700, 120, .055); emit('status-zzz', target, 0, -22, 650, 280); break;
      case 'weather': {
        const kind = {sunnyday:'sunbeam', raindance:'drop', sandstorm:'shard', hail:'ice-crystal'}[profile.id];
        for (let i=0;i<7;i++) emit(kind, {x:.22+i*.095,y:.20+(i%3)*.09}, 0, 22, 720, i*55);
        emit('field-pulse', from, 0, 0, 760, 100); break;
      }
      case 'heal': emit('item-heal-glow', target, 0, -12, 720, 100); spread('spark', target, 5, 560, 150, .045); break;
      case 'substitute': emit('substitute-pop', from, 0, 0, 560, 100); emit('substitute-confirm', from, 0, 0, 650, 180); break;
      case 'transform': emit('morph-shift', from, 0, 0, 680, 100); emit('transform-confirm', from, 0, 0, 600, 200); break;
      case 'teleport': emit('phase-blink', from, 0, -18, 620, 100); emit('teleport-confirm', from, 0, 0, 600, 180); break;
      case 'lock': emit('mind-ripple', from, 0, 0, 450, 100); emit('hypnosis-rings', target, 0, 0, 650, 200); emit('mind-glint', target, 0, 0, 500, 280); break;
      case 'double': spread('double-team-afterimage', from, 3, 650, 100, .05); break;
      case 'focus': emit('charge-orbit', from, 0, 0, 700, 100); spread('charge-mote', from, 4, 550, 130, .05); break;
      case 'web': spread('vine', target, 4, 650, 100, .045); emit('status-pulse', target, 0, 0, 550, 220); break;
      case 'charm': emit('sound-wave', from, 0, 0, 450, 100); spread('status-star', target, 4, 650, 200); break;
    }
    return true;
  }
  root.KantoMoveStatusScenes = Object.freeze({ play });
})(typeof globalThis !== 'undefined' ? globalThis : window);
