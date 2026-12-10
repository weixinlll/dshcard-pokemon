'use strict';

const { Dex: BaseDex } = require('./vendor/showdown/sim/dex.js');
const Dex = BaseDex.mod('gen3');

const DIFFICULTIES = Object.freeze(['easy', 'normal', 'hard', 'expert', 'hell', 'ai']);
const legalMoves = (request) => (request?.active?.[0]?.moves || [])
  .map((move, index) => ({ ...move, slot: index + 1 }))
  .filter(move => !move.disabled && move.pp !== 0);

// The simulator permits many ordinary moves to target a teammate. Exclude
// hostile direct targets from model choices while preserving deliberate support.
function modelCanTargetAlly(move, ally) {
  if (['adjacentAlly', 'adjacentAllyOrSelf'].includes(move.target)) return true;
  if (move.category !== 'Status') {
    return ally.ability === ({Electric:'voltabsorb', Water:'waterabsorb', Fire:'flashfire'})[move.type];
  }
  const boosts = Object.values(move.boosts || {});
  const givesBoost = boosts.some(delta => delta > 0) && boosts.every(delta => delta >= 0);
  return !move.status && !boosts.some(delta => delta < 0) &&
    (!move.volatileStatus || givesBoost);
}

function actorChoiceCandidates(battle, side, index, usedSwitches = new Set(), modelTargets = false) {
  const request = side?.activeRequest, actor = side?.active?.[index];
  if (!request || request.wait || !actor) return ['pass'];
  const forced = Array.isArray(request.forceSwitch) ? !!request.forceSwitch[index] : !!request.forceSwitch;
  const switches = !forced && (request.active?.[index]?.trapped || actor.trapped) ? [] : side.pokemon.flatMap((pokemon, slot) => !pokemon.isActive && !pokemon.fainted && pokemon.hp > 0 && !usedSwitches.has(slot + 1) ? [`switch ${slot + 1}`] : []);
  if (forced) return switches.length ? switches : ['pass'];
  // With no reserve left, a fainted doubles slot remains in active and its
  // request can still list the old moves. Keep its explicit pass so Showdown
  // does not apply that slot's move to the next living actor.
  if (actor.fainted || actor.hp <= 0) return ['pass'];
  const moveRequest = request.active?.[index];
  const moves = (moveRequest?.moves || []).map((move, slot) => ({...move,slot:slot+1})).filter(move=>!move.disabled&&move.pp!==0);
  if (!moves.length) return (moveRequest?.moves?.length ? ['move 1'] : ['pass']);
  const candidates=[];
  for(const move of moves){
    const targets=[];
    if(battle.activePerHalf>1&&battle.actions.targetTypeChoices(move.target)){
      const moveData = modelTargets ? Dex.moves.get(move.id) : null;
      for(const target of [...side.active,...(side.foe?.active||[])]){
        if(!target||target.fainted)continue;
        if (moveData && target.side === side && !modelCanTargetAlly(moveData, target)) continue;
        const loc=actor.getLocOf(target);
        if(battle.validTargetLoc(loc,actor,move.target))targets.push(loc);
      }
    } else targets.push(0);
    for(const loc of targets){
      const suffix=loc?(loc>0?` +${loc}`:` ${loc}`):'';
      candidates.push(`move ${move.slot}${suffix}`);
    }
  }
  if(!candidates.length&&moveRequest?.moves?.length)candidates.push('move 1');
  return [...candidates,...switches];
}

/** Legal individual and atomic joint choices from the simulator request. */
function getEnemyChoiceCandidates(battle, {modelTargets = false} = {}) {
  const side=battle?.p2,request=side?.activeRequest;
  if(!request||request.wait||battle?.ended)return [];
  if(battle.gameType==='singles')return actorChoiceCandidates(battle,side,0);
  const perSlot=side.active.map((_,index)=>actorChoiceCandidates(battle,side,index,undefined,modelTargets));
  const combinations=[];
  const walk=(index,commands,used=new Set())=>{
    if(index===perSlot.length){combinations.push(commands.join(', '));return;}
    for(const choice of perSlot[index]){
      const match=/^switch (\d+)$/.exec(choice),slot=match?Number(match[1]):null;
      if(slot&&used.has(slot))continue;
      const next=new Set(used);if(slot)next.add(slot);
      walk(index+1,[...commands,choice],next);
    }
  };
  walk(0,[]);return combinations;
}

function actorSummary(pokemon) {
  return { id: pokemon.baseSpecies.num, name: pokemon.name, hp: pokemon.hp, maxhp: pokemon.maxhp,
    status: pokemon.status || '', types: pokemon.getTypes(), active: pokemon.isActive, fainted: pokemon.fainted,
    actorSlot:pokemon.position,uid:pokemon.set?.slotId||'',
    moves: (pokemon.moveSlots || []).map(move => ({ id: move.id, pp: move.pp, maxpp: move.maxpp })) };
}

/** Bounded public battle context for a host model; never includes MVU variables or credentials. */
function getEnemyDecisionSummary(battle, { difficulty = 'normal', playerInput = '', candidates: suppliedCandidates } = {}) {
  const request = battle?.p2?.activeRequest;
  const side = battle?.p2;
  const active = side?.active || [];
  // This is also the command source for each move's target list below. Build it
  // once per actor instead of rebuilding the same legal command rows per move.
  const modelTargets = difficulty === 'ai';
  const actorCommands = active.map((_, actorSlot) => actorChoiceCandidates(battle, side, actorSlot, undefined, modelTargets));
  const summary = {
    difficulty: DIFFICULTIES.includes(difficulty) ? difficulty : 'normal',
    forcedSwitch: Array.isArray(request?.forceSwitch)?request.forceSwitch.map(Boolean):!!request?.forceSwitch,
    activeCommands:active.map((pokemon,actorSlot)=>({actorSlot,uid:pokemon?.set?.slotId||'',name:pokemon?.name||'',moves:(request?.active?.[actorSlot]?.moves||[]).map((move,slot)=>({...move,slot:slot+1,targets:actorCommands[actorSlot].filter(command=>new RegExp(`^move ${slot+1}(?: |$)`).test(command)).map(command=>command.replace(/^move \d+\s*/,''))}))})),
    candidates: suppliedCandidates || getEnemyChoiceCandidates(battle, {modelTargets}),
    enemy: battle?.p2?.pokemon?.map(actorSummary) || [],
    player: battle?.p1?.pokemon?.map(actorSummary) || [],
    turn: Number(battle?.turn) || 0,weather:battle?.field?.weather||'',
  };
  return summary;
}

function effectivePower(actor, target, move) {
  if (!move || move.category === 'Status') return 0;
  const immunity = !Dex.getImmunity(move.type, target);
  if (immunity) return 0;
  const effectiveness = 2 ** Dex.getEffectiveness(move.type, target);
  const category = move.category === 'Physical' ? ['atk', 'def'] : ['spa', 'spd'];
  const statRatio = actor.getStat(category[0]) / Math.max(1, target.getStat(category[1]));
  const power = move.basePower || (move.damage ? 65 : 0);
  return power * effectiveness * (actor.hasType(move.type) ? 1.5 : 1) * statRatio * (move.accuracy === true ? 1 : (move.accuracy || 100) / 100);
}

function immuneToAttack(target, move) {
  const ability = target.ability;
  return !Dex.getImmunity(move.type, target) ||
    move.type === 'Water' && ability === 'waterabsorb' ||
    move.type === 'Electric' && ability === 'voltabsorb' ||
    move.type === 'Fire' && ability === 'flashfire' ||
    move.type === 'Ground' && ability === 'levitate' ||
    move.flags?.sound && ability === 'soundproof' ||
    ability === 'wonderguard' && Dex.getEffectiveness(move.type, target) <= 0;
}

function expectedDamage(battle, actor, target, move) {
  if (move.category === 'Status' || immuneToAttack(target, move)) return 0;
  if (move.id === 'dreameater' && target.status !== 'slp') return 0;
  if (move.id === 'superfang') return Math.max(1, Math.floor(target.hp / 2)) * .9;
  if (move.damage === 'level') return actor.level;
  if (typeof move.damage === 'number') return move.damage;
  const [attack, defense] = move.category === 'Physical' ? ['atk', 'def'] : ['spa', 'spd'];
  let damage = ((2 * actor.level / 5 + 2) * (move.basePower || 0) *
    actor.getStat(attack) / Math.max(1, target.getStat(defense)) / 50 + 2);
  damage *= actor.hasType(move.type) ? 1.5 : 1;
  damage *= 2 ** Dex.getEffectiveness(move.type, target);
  damage *= (move.accuracy === true ? 1 : (move.accuracy || 100) / 100) * .925;
  if (actor.status === 'brn' && move.category === 'Physical' && actor.ability !== 'guts') damage *= .5;
  if (target.side.sideConditions[move.category === 'Physical' ? 'reflect' : 'lightscreen']) damage *= battle.gameType === 'singles' ? .5 : 2 / 3;
  if (battle.field.weather === 'sunnyday') damage *= move.type === 'Fire' ? 1.5 : move.type === 'Water' ? .5 : 1;
  if (battle.field.weather === 'raindance') damage *= move.type === 'Water' ? 1.5 : move.type === 'Fire' ? .5 : 1;
  return damage;
}

function visibleThreat(battle, actor, target) {
  // The last executed move is public. Before one is shown, estimate from the
  // visible species and typing rather than the player's pending choice.
  const previous = target.lastMove && Dex.moves.get(target.lastMove.id || target.lastMove);
  const move = previous?.category !== 'Status' && previous?.basePower ? previous : {
    type: target.getTypes()[0], category: target.getStat('atk') >= target.getStat('spa') ? 'Physical' : 'Special',
    basePower: 80, accuracy: true
  };
  return { damage: expectedDamage(battle, target, actor, move), category: move.category };
}

function tacticalStatusScore(battle, actor, target, move) {
  const threat = visibleThreat(battle, actor, target);
  const health = actor.hp / actor.maxhp;
  if(move.id==='spikes'){
    const layers=target.side.sideConditions.spikes?.layers||0;
    return layers<3 && target.side.pokemonLeft>1 && threat.damage<actor.hp ? 73-layers*18 : -1000;
  }
  if(move.id==='perishsong') return target.volatiles.perishsong ? -1000 : target.side.pokemonLeft===1&&actor.side.pokemonLeft>1||target.volatiles.trapped ? 94 : 15;
  if(move.id==='batonpass') return actor.side.pokemonLeft>1&&Object.values(actor.boosts).some(n=>n>=2)&&actor.hp>threat.damage ? 78 : 4;
  if(move.id==='encore'){
    const last=target.lastMove;
    return last&&!target.volatiles.encore&&last.category==='Status'?92:4;
  }
  if(move.id==='haze'||move.forceSwitch) return Object.values(target.boosts).some(n=>n>=2)?101:move.forceSwitch&&target.side.sideConditions.spikes?59:6;
  if (move.sideCondition) {
    const side = move.target === 'foeSide' ? target.side : actor.side;
    if (side.sideConditions[move.sideCondition]) return -1000;
    const category = {reflect: 'Physical', lightscreen: 'Special'}[move.sideCondition];
    if (category) return threat.category === category ? Math.min(88, 24 + threat.damage / actor.maxhp * 80) : 10;
  }
  if (move.weather) {
    if (battle.field.weather === move.weather) return -1000;
    const helpful = move.weather === 'sunnyday' ? ['Fire'] : move.weather === 'raindance' ? ['Water'] : [];
    const synergy = actor.side.active.some(ally => ally && !ally.fainted && ally.moveSlots.some(slot => {
      if (slot.pp <= 0) return false;
      const attack = Dex.moves.get(slot.id);
      return helpful.includes(attack.type) && attack.category !== 'Status' ||
        move.weather === 'sunnyday' && slot.id === 'solarbeam' ||
        move.weather === 'raindance' && slot.id === 'thunder';
    }));
    return synergy && health > .5 && threat.damage < actor.hp ? 64 : 8;
  }
  if (move.id === 'substitute') {
    if (actor.volatiles.substitute || actor.hp <= Math.floor(actor.maxhp / 4)) return -1000;
    return threat.damage < actor.maxhp / 4 && health > .5 ? 68 : 12;
  }
  if (move.id === 'meanlook') {
    if (target.trapped || target.volatiles.trapped) return -1000;
    return (target.status || actor.hasMove('toxic') || actor.hasMove('hypnosis')) && threat.damage < actor.hp * .45 ? 66 : 8;
  }
  if (move.id === 'leechseed') {
    return target.hasType('Grass') || target.volatiles.leechseed ? -1000 : health > .35 ? 58 : 20;
  }
  if (move.id === 'protect' || move.id === 'detect') {
    if (actor.volatiles.stall) return 2;
    if (actor.side.slotConditions[actor.position]?.wish&&health<.8) return 98;
    const residual = ['tox', 'psn', 'brn'].includes(target.status) || target.volatiles.leechseed;
    return residual ? 78 : 6;
  }
  if (move.id === 'wish') {
    if (actor.side.slotConditions[actor.position]?.wish||threat.damage>=actor.hp) return -1000;
    if (health<.72) return threat.damage<actor.hp/2||actor.hasMove('protect') ? 84 : 23;
    return actor.side.pokemon.some(ally=>!ally.isActive&&!ally.fainted&&ally.hp<ally.maxhp*.55) ? 48 : 8;
  }
  if (move.id === 'rest') {
    if (actor.status === 'slp' || actor.hp === actor.maxhp && !actor.status) return -1000;
    const wakes = actor.item === 'chestoberry' || actor.item === 'lumberry' || actor.hasMove('sleeptalk');
    if (actor.getStat('spe') < target.getStat('spe') && threat.damage >= actor.hp) return 4;
    return health < (wakes ? .6 : .4) ? Math.min(115, (1 - health) * 120 + (wakes ? 40 : 15)) : 6;
  }
  if (move.heal) {
    if (actor.hp === actor.maxhp) return -1000;
    const healing = actor.maxhp * move.heal[0] / move.heal[1];
    if (actor.hp + healing <= threat.damage) return 4;
    return health < .6 ? Math.min(110, (1 - health) * 120 + 30) : 8;
  }
  if (move.status) return move.status === 'slp' ? 76 : move.status === 'tox' ? 62 : 55;
  if (move.boosts) {
    const recipient = move.target === 'self' ? actor : target;
    const changes = Object.entries(move.boosts);
    if (threat.damage >= actor.hp * .6) return 12;
    const alreadyBoosted = changes.some(([stat, delta]) => delta > 0 && recipient.boosts[stat] > 0 || delta < 0 && recipient.boosts[stat] < 0);
    return alreadyBoosted ? 24 : 60;
  }
  return 8;
}

function moveScore(battle, actor, target, option, difficulty) {
  const move = Dex.moves.get(option.id);
  if (!move.exists) return 0;
  const opponentTarget = !['self','allySide','allyTeam','all','allies','adjacentAlly','adjacentAllyOrSelf'].includes(move.target);
  // Keep hostile moves away from partners even when every foe is immune.
  // Skip their damage/status scoring; explicit ally support still has its turn.
  if (actor.side === target.side && (move.category !== 'Status' || opponentTarget)) return -Infinity;
  if (move.category === 'Status' && move.boosts) {
    const recipient = move.target === 'self' ? actor : target;
    if (Object.entries(move.boosts).every(([stat, delta]) =>
      delta > 0 ? recipient.boosts[stat] >= 6 : recipient.boosts[stat] <= -6)) return -1000;
  }
  const tactical = ['hard', 'expert', 'hell', 'ai'].includes(difficulty);
  const damage = tactical ? expectedDamage(battle, actor, target, move) : 0;
  let score = tactical ? damage / target.maxhp * 100 : effectivePower(actor, target, move);
  // Read-only Gen III viability checks: do not run simulator events while planning.
  if(tactical&&target&&opponentTarget){
    const ability=target.ability,damaging=move.category!=='Status';
    if (move.id === 'fakeout' && actor.activeMoveActions > 0 || move.id === 'dreameater' && target.status !== 'slp') return -1000;
    if(damaging&&immuneToAttack(target,move)||move.flags?.sound&&ability==='soundproof')return -1000;
    if(move.category==='Status'){
      if(move.heal&&actor.hp===actor.maxhp)return -1000;
      if(move.status&&(target.status||move.status==='slp'&&['insomnia','vitalspirit'].includes(ability)||
        ['psn','tox'].includes(move.status)&&(target.hasType('Poison')||target.hasType('Steel')||ability==='immunity')||
        move.status==='brn'&&(target.hasType('Fire')||ability==='waterveil')||move.status==='par'&&target.hasType('Ground')))return -1000;
    }
  }
  if (move.category === 'Status') {
    if (tactical) {
      score = tacticalStatusScore(battle, actor, target, move);
    } else if (difficulty === 'normal') {
      score = move.heal && actor.hp < actor.maxhp * 0.45 ? 220 : move.status && !target.status ? 70 : move.boosts && battle.turn < 4 ? 65 : 12;
    } else if (move.heal) score = actor.hp < actor.maxhp * (difficulty === 'hard' ? 0.6 : 0.48) ? 125 + (1 - actor.hp / actor.maxhp) * 80 : 4;
    else if (move.status) score = !target.status ? 62 : 3;
    else if (move.boosts) score = battle.turn < 5 ? 52 : 18;
    else score = 8;
  } else {
    if (move.selfdestruct) score *= 0.35;
    if (move.recoil) score *= 0.8;
    if (move.flags?.charge && !(move.id === 'solarbeam' && battle.field.weather === 'sunnyday')) score *= 0.55;
    if (tactical) {
      if (move.id === 'fakeout' && target.ability !== 'innerfocus') score += 45;
      if (damage >= target.hp) score += 140;
      if (move.drain && actor.hp < actor.maxhp * .7) score += Math.min(damage * move.drain[0] / move.drain[1], actor.maxhp - actor.hp) / actor.maxhp * 70;
    }
  }
  return score;
}

function doublesMoveScore(battle, actor, target, option, difficulty, protectedAlly = null) {
  const move = Dex.moves.get(option.id);
  if (!['hard', 'expert', 'hell', 'ai'].includes(difficulty) || move.category === 'Status' ||
      !['allAdjacent', 'allAdjacentFoes'].includes(move.target)) return moveScore(battle, actor, target, option, difficulty);
  const opponents = actor.side.foe.active.filter(mon => mon && !mon.fainted && mon.hp > 0);
  // Gen III halves moves that hit both foes; Earthquake also hits the partner
  // and keeps full power. Planning reads the field without consuming events/RNG.
  const spread = move.target === 'allAdjacentFoes' && opponents.length > 1 ? .5 : 1;
  let score = opponents.reduce((sum, foe) => {
    const damage = expectedDamage(battle, actor, foe, move) * spread;
    return sum + damage / foe.maxhp * 100 + (damage > 0 && damage >= foe.hp ? 140 : 0);
  }, 0);
  if (move.selfdestruct) score *= .35;
  if (move.recoil) score *= .8;
  if (move.target === 'allAdjacent') for (const ally of actor.side.active) {
    if (!ally || ally === actor || ally === protectedAlly || ally.fainted || ally.hp <= 0) continue;
    const damage = expectedDamage(battle, actor, ally, move);
    score -= (damage / ally.maxhp * 100 + (damage > 0 && damage >= ally.hp ? 140 : 0)) * 1.25;
  }
  return score;
}

// Compare a real two-actor plan with the independent choices. Protection has
// higher priority than these attacks; planning never executes simulator events.
function coordinatedProtection(battle, commands, difficulty) {
  const side = battle.p2, request = side.activeRequest;
  if (side.active.length !== 2 || request.forceSwitch ||
      side.active.some(actor => !actor || actor.fainted || actor.hp <= 0)) return commands;
  const scoreChoice = (choice, index, protectedAlly = null) => {
    const actor = side.active[index], match = /^move (\d+)(?: ([+-]?\d+))?$/.exec(choice);
    if (!match) {
      const sw = /^switch (\d+)$/.exec(choice);
      return sw ? scoreSwitch(battle, actor, side.pokemon[Number(sw[1]) - 1]) : 0;
    }
    const option = request.active?.[index]?.moves?.[Number(match[1]) - 1];
    const target = match[2] ? actor.getAtLoc(Number(match[2])) : side.foe.active.find(mon => mon && !mon.fainted);
    return option && target ? doublesMoveScore(battle, actor, target, option, difficulty, protectedAlly) : -Infinity;
  };
  let result = commands, best = commands.reduce((sum, choice, index) => sum + scoreChoice(choice, index), 0);
  for (let guard = 0; guard < 2; guard++) {
    const defender = side.active[guard], attackerIndex = 1 - guard;
    if (defender.volatiles.stall || defender.status === 'slp' || defender.volatiles.recharge || defender.volatiles.twoturnmove) continue;
    const protections = actorChoiceCandidates(battle, side, guard).filter(choice => {
      const match = /^move (\d+)$/.exec(choice);
      return match && ['protect', 'detect'].includes(request.active?.[guard]?.moves?.[Number(match[1]) - 1]?.id);
    });
    for (const protection of protections) for (const attack of actorChoiceCandidates(battle, side, attackerIndex)) {
      const match = /^move (\d+)$/.exec(attack);
      const option = match && request.active?.[attackerIndex]?.moves?.[Number(match[1]) - 1];
      const move = option && Dex.moves.get(option.id);
      if (!move || move.category === 'Status' || move.target !== 'allAdjacent' || !move.flags.protect ||
          expectedDamage(battle, side.active[attackerIndex], defender, move) <= 0) continue;
      const score = scoreChoice(protection, guard) + scoreChoice(attack, attackerIndex, defender);
      if (score > best + 1) {
        best = score; result = guard === 0 ? [protection, attack] : [attack, protection];
      }
    }
  }
  return result;
}

function scoreSwitch(battle, actor, candidate) {
  const attackers = battle.p1.active?.filter(p=>p&&!p.fainted)||[];
  if (!attackers.length || !candidate) return -Infinity;
  const threat = defender => Math.max(0, ...attackers.map(attacker =>
    visibleThreat(battle, defender, attacker).damage / defender.maxhp * 100));
  const pressure = attacker => Math.max(0, ...attackers.flatMap(target =>
    attacker.moveSlots.filter(slot => slot.pp > 0).map(slot =>
      expectedDamage(battle, attacker, target, Dex.moves.get(slot.id)) / target.maxhp * 100)));
  const currentThreat = threat(actor), replacementThreat = threat(candidate);
  const hazards = (candidate.side.sideConditions.spikes && !candidate.hasType('Flying') && candidate.ability !== 'levitate') ? 18 : 0;
  const receiveWish=actor.side.slotConditions[actor.position]?.wish&&
    candidate.hp/candidate.maxhp*100>replacementThreat+hazards&&candidate.hp<candidate.maxhp*.65&&actor.hp>=actor.maxhp*.7;
  // Use the same HP-percentage scale as attacks and pay for the lost action.
  return (currentThreat - replacementThreat) * .8 + (pressure(candidate) - pressure(actor)) * .4 - hazards - 30 + (receiveWish ? 42 : 0);
}

function chooseReplacement(battle, choices, difficulty) {
  if (!['hard', 'expert', 'hell', 'ai'].includes(difficulty)) return choices[0];
  const opponents = battle.p1.active.filter(pokemon => pokemon && !pokemon.fainted);
  const score = choice => {
    const slot = /^switch (\d+)$/.exec(choice);
    if (!slot) return -Infinity;
    const candidate = battle.p2.pokemon[Number(slot[1]) - 1];
    const spikes = candidate.side.sideConditions.spikes?.layers || 0;
    const grounded = !candidate.hasType('Flying') && candidate.ability !== 'levitate';
    const entryDamage = grounded ? Math.floor(candidate.maxhp * ([0, 1 / 8, 1 / 6, 1 / 4][spikes] || 0)) : 0;
    const health = candidate.hp - entryDamage;
    if (health <= 0) return -1000;
    const incoming = opponents.reduce((sum, target) => sum + visibleThreat(battle, candidate, target).damage, 0);
    const offense = Math.max(0, ...opponents.flatMap(target => candidate.moveSlots.filter(move => move.pp > 0).map(slot => {
      const damage = expectedDamage(battle, candidate, target, Dex.moves.get(slot.id));
      const canFinish = damage >= target.hp && (candidate.getStat('spe') >= target.getStat('spe') || incoming < health);
      return Math.min(100, damage / target.maxhp * 100) + (canFinish ? 50 : 0);
    })));
    // A free replacement has no lost attack to pay for. Prefer a useful
    // matchup that survives entry over blindly following the party order.
    return offense + health / candidate.maxhp * 20 - Math.min(200, incoming / health * 50) - entryDamage / candidate.maxhp * 100;
  };
  return choices.map(choice => ({choice, score: score(choice)})).sort((a, b) => b.score - a.score)[0]?.choice;
}

function localChoice(battle, difficulty, { playerInput = '', rng = Math.random } = {}) {
  const side = battle.p2, request = side.activeRequest;
  if(battle.gameType!=='singles'){
    const commands=[],usedSwitches=new Set(),plannedFieldEffects=new Set();
    const tactical = ['hard', 'expert', 'hell', 'ai'].includes(difficulty);
    for(let index=0;index<side.active.length;index++){
      const actor=side.active[index],forced=Array.isArray(request.forceSwitch)?!!request.forceSwitch[index]:!!request.forceSwitch;
      const choices=actorChoiceCandidates(battle,side,index,usedSwitches);
      if(forced){const selected=chooseReplacement(battle,choices,difficulty)||'pass';commands.push(selected);const sw=/^switch (\d+)$/.exec(selected);if(sw)usedSwitches.add(Number(sw[1]));continue;}
      if (difficulty === 'easy') {
        // Match relaxed singles, choosing a move before its target so a move
        // with more legal targets is not more likely; never attack a partner.
        const moves = [...new Set(choices.filter(choice => /^move /.test(choice) && !/ -[1-3]$/.test(choice))
          .map(choice => /^move \d+/.exec(choice)[0]))];
        const move = rng() < .65 ? moves[0] : moves[Math.floor(rng() * moves.length)];
        const targets = choices.filter(choice => (choice === move || choice.startsWith(move + ' ')) && !/ -[1-3]$/.test(choice));
        commands.push(targets[Math.floor(rng() * targets.length)] || choices[0] || 'pass');
        continue;
      }
      const moveRows=request.active?.[index]?.moves||[];
      const scored=choices.map(choice=>{
        const moveMatch=/^move (\d+)(?: ([+-]?\d+))?$/.exec(choice),switchMatch=/^switch (\d+)$/.exec(choice);
        if (moveMatch) {
          const option = moveRows[Number(moveMatch[1]) - 1] || {};
          const move = Dex.moves.get(option.id);
          const target = moveMatch[2] ? actor.getAtLoc(Number(moveMatch[2])) :
            (side.foe.active.find(pokemon => pokemon && !pokemon.fainted) || side.foe.active[0]);
          const fieldEffect = tactical && move.category === 'Status' ? (move.weather ? 'weather' : move.sideCondition) : null;
          const score = fieldEffect && plannedFieldEffects.has(fieldEffect) ? -1000 :
            doublesMoveScore(battle, actor, target, option, difficulty);
          return {choice, score, fieldEffect};
        }
        if(switchMatch){const replacement=side.pokemon[Number(switchMatch[1])-1];return {choice,score:['expert','hell','ai'].includes(difficulty)?scoreSwitch(battle,actor,replacement):-Infinity};}
        return {choice,score:0};
      });
      if(difficulty==='normal')for(const row of scored)row.score*=0.7+Math.floor(rng()*31)/100;
      scored.sort((a,b)=>b.score-a.score);
      if (scored[0]?.fieldEffect) plannedFieldEffects.add(scored[0].fieldEffect);
      const selected=scored[0]?.choice||choices[0]||'pass';commands.push(selected);const sw=/^switch (\d+)$/.exec(selected);if(sw)usedSwitches.add(Number(sw[1]));
    }
    return (tactical ? coordinatedProtection(battle, commands, difficulty) : commands).join(', ');
  }
  const options = actorChoiceCandidates(battle, side, 0);
  if (request.forceSwitch) return chooseReplacement(battle, options, difficulty);
  const actor = side.active?.[0], target = battle.p1.active?.[0];
  const usable = legalMoves(request);
  if (!usable.length) return options.find(choice => choice === 'move 1') || options[0];
  if (difficulty === 'easy') {
    // Easy favors a varied first move and occasionally uses the other legal moves at random.
    const selected = rng() < 0.65 ? usable[0] : usable[Math.floor(rng() * usable.length)];
    return `move ${selected.slot}`;
  }
  const scored = usable.map(option => ({ choice: `move ${option.slot}`, score: moveScore(battle, actor, target, option, difficulty) }));
  if (['expert', 'hell'].includes(difficulty)) {
    for (const choice of options.filter(command => command.startsWith('switch '))) {
      const candidate = side.pokemon[Number(choice.slice(7)) - 1];
      scored.push({ choice, score: scoreSwitch(battle, actor, candidate) });
    }
  }
  if (difficulty === 'normal') {
    // Preserve the previous default heuristic and its mild randomness.
    for (const choice of scored) choice.score *= 0.7 + Math.floor(rng() * 31) / 100;
  }
  scored.sort((a, b) => b.score - a.score);
  return scored[0]?.choice || options[0];
}

function chooseEnemyChoice(battle, { difficulty = 'normal', enemyChoice, playerInput = '', rng = Math.random } = {}) {
  const level = DIFFICULTIES.includes(difficulty) ? difficulty : 'normal';
  const request = battle?.p2?.activeRequest;
  if (!request || request.wait || battle.ended) return { choice: null, source: 'none', fallbackReason: '' };
  if(level==='hell')return {choice:localChoice(battle,'expert',{rng}),source:'hell-tactical',fallbackReason:''};
  if (level === 'ai') {
    if (typeof enemyChoice === 'string' && getEnemyChoiceCandidates(battle, {modelTargets: true}).includes(enemyChoice)) return { choice: enemyChoice, source: 'host-ai', fallbackReason: '' };
    return { choice: localChoice(battle, 'expert', { playerInput, rng }), source: 'expert-fallback', fallbackReason: typeof enemyChoice === 'string' ? '模型选择不在当前合法候选内，已回退极难策略。' : '未提供模型选择，已回退极难策略。' };
  }
  return { choice: localChoice(battle, level, { playerInput, rng }), source: level, fallbackReason: '' };
}


module.exports = { DIFFICULTIES, getEnemyChoiceCandidates, getEnemyDecisionSummary, chooseEnemyChoice };
