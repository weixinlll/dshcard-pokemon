"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);
var moves_exports = {};
__export(moves_exports, {
  Moves: () => Moves
});
module.exports = __toCommonJS(moves_exports);
const frlgEnvironment = require('../../../../../battle-environment.cjs');
const { Moves: baseMoves } = require('../../moves.js');
const Moves = {
  camouflage: {
    inherit: true,
    onHit(target) {
      const type = frlgEnvironment.types[this.field.frlgTerrain ?? 8];
      if (target.hasType(type) || !target.setType(type)) return false;
      this.add('-start', target, 'typechange', type);
    }
  },
  secretpower: {
    inherit: true,
    onModifyMove(move) {
      move.secondaries = [{chance:30,...structuredClone(frlgEnvironment.secondaries[this.field.frlgTerrain ?? 8])}];
    }
  },
  absorb: {
    inherit: true,
    pp: 20
  },
  acid: {
    inherit: true,
    secondary: {
      chance: 10,
      boosts: {
        def: -1
      }
    }
  },
  ancientpower: {
    inherit: true,
    flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 }
  },
  assist: {
    inherit: true,
    flags: { metronome: 1, noassist: 1, nosleeptalk: 1 }
  },
  astonish: {
    inherit: true,
    flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, minimize: 1 }
  },
  beatup: {
    inherit: true,
    onModifyMove(move, pokemon) {
      pokemon.addVolatile("beatup");
      move.type = "???";
      move.category = "Special";
      move.allies = pokemon.side.pokemon.filter((ally) => ally.hp > 0 && !ally.status);
      move.multihit = move.allies.length;
    },
    condition: {
      duration: 1,
      onModifySpAPriority: -101,
      onModifySpA(atk, pokemon, defender, move) {
        if (!this.ruleTable.has("beatupnicknamesmod")) {
          this.add("-activate", pokemon, "move: Beat Up", "[of] " + move.allies[0].name);
        }
        this.event.modifier = 1;
        const ally = move.allies.shift();
        move.frlgBeatUpLevel = ally.level;
        move.frlgBeatUpAttack = this.dex.species.get(ally.set.species).baseStats.atk;
        return move.frlgBeatUpAttack;
      },
      onFoeModifySpDPriority: -101,
      onFoeModifySpD(def, pokemon) {
        this.event.modifier = 1;
        return this.dex.species.get(pokemon.set.species).baseStats.def;
      }
    }
  },
  bide: {
    inherit: true,
    accuracy: 100,
    priority: 0,
    condition: {
      inherit: true,
      onAfterSetStatus: void 0,
      // no inherit
      onBeforeMove(pokemon, target, move) {
        if (this.effectState.duration === 1) {
          this.add("-end", pokemon, "move: Bide");
          if (!this.effectState.totalDamage) {
            this.add("-fail", pokemon);
            return false;
          }
          target = this.effectState.lastDamageSource;
          if (!target) {
            this.add("-fail", pokemon);
            return false;
          }
          if (!target.isActive) {
            const possibleTarget = this.getRandomTarget(pokemon, this.dex.moves.get("pound"));
            if (!possibleTarget) {
              this.add("-miss", pokemon);
              return false;
            }
            target = possibleTarget;
          }
          const moveData = {
            id: "bide",
            name: "Bide",
            accuracy: 100,
            damage: this.effectState.totalDamage * 2,
            category: "Physical",
            priority: 0,
            flags: { contact: 1, protect: 1 },
            effectType: "Move",
            type: "Normal"
          };
          this.actions.tryMoveHit(target, pokemon, moveData);
          pokemon.removeVolatile("bide");
          return false;
        }
        this.add("-activate", pokemon, "move: Bide");
      }
    }
  },
  blizzard: {
    inherit: true,
    onModifyMove: void 0
    // no inherit
  },
  brickbreak: {
    inherit: true,
    onTryHit(target, source) {
      const foe = source.side.foe;
      foe.removeSideCondition("reflect");
      foe.removeSideCondition("lightscreen");
    }
  },
  charge: {
    inherit: true,
    boosts: void 0
    // no inherit
  },
  conversion: {
    inherit: true,
    onHit(target) {
      const possibleTypes = target.moveSlots.map((moveSlot) => {
        const move = this.dex.moves.get(moveSlot.id);
        if (move.id !== "curse" && !target.hasType(move.type)) {
          return move.type;
        }
        return "";
      }).filter((type2) => type2);
      if (!possibleTypes.length) {
        return false;
      }
      const type = this.sample(possibleTypes);
      if (!target.setType(type)) return false;
      this.add("-start", target, "typechange", type);
    }
  },
  conversion2: {
    inherit: true,
    onHit(pokemon) {
      const last = pokemon.frlgLastLanded;
      if (!last) return false;
      const attacker = this.getAtSlot(last.sourceSlot);
      if (attacker?.volatiles.twoturnmove?.move === last.move) return false;
      const possibleTypes = this.dex.types.names().filter(typeName => {
        const typeCheck = this.dex.types.get(typeName).damageTaken[last.type];
        return !pokemon.hasType(typeName) && (typeCheck === 2 || typeCheck === 3);
      });
      if (!possibleTypes.length) return false;
      const randomType = this.sample(possibleTypes);
      if (!pokemon.setType(randomType)) return false;
      this.add("-start", pokemon, "typechange", randomType);
    },
    target: "self"
  },
  counter: {
    inherit: true,
    condition: {
      inherit: true,
      onRedirectTarget(target, source, source2) {
        if (source !== this.effectState.target || !this.effectState.slot) return;
        return this.getAtSlot(this.effectState.slot);
      },
      onDamagingHit: void 0,
      // no inherit
      onDamagePriority: -101,
      onDamage(damage, target, source, effect) {
        if (effect.effectType === "Move" && !source.isAlly(target) && (effect.category === "Physical" || effect.id === "hiddenpower")) {
          this.effectState.slot = source.getSlot();
          this.effectState.damage = 2 * damage;
        }
      }
    }
  },
  covet: {
    inherit: true,
    flags: { protect: 1, mirror: 1, noassist: 1 },
    onAfterHit(target, source, move) {
      if (this.frlgSinglePlayer && source.side.id === "p2") return;
      return baseMoves.covet.onAfterHit.call(this, target, source, move);
    }
  },
  crunch: {
    inherit: true,
    secondary: {
      chance: 20,
      boosts: {
        spd: -1
      }
    }
  },
  dig: {
    inherit: true,
    basePower: 60
  },
  disable: {
    inherit: true,
    accuracy: 55,
    flags: { protect: 1, mirror: 1, bypasssub: 1, metronome: 1 },
    condition: {
      inherit: true,
      durationCallback() {
        return this.random(2, 6);
      },
      "onResidualOrder": void 0,
      // no inherit
      "onResidualSubOrder": void 0
      // no inherit
    }
  },
  dive: {
    inherit: true,
    basePower: 60
  },
  doomdesire: {
    inherit: true,
    onTry(source, target) {
      if (!target.side.addSlotCondition(target, "futuremove")) return false;
      const moveData = {
        name: "Doom Desire",
        basePower: 120,
        category: "Physical",
        flags: { metronome: 1, futuremove: 1 },
        willCrit: false,
        type: "???"
      };
      const damage = this.actions.getDamage(source, target, moveData, true);
      Object.assign(target.side.slotConditions[target.position]["futuremove"], {
        duration: 3,
        move: "doomdesire",
        source,
        moveData: {
          id: "doomdesire",
          name: "Doom Desire",
          accuracy: 85,
          basePower: 0,
          damage,
          category: "Physical",
          flags: { metronome: 1, futuremove: 1 },
          effectType: "Move",
          type: "???"
        }
      });
      this.add("-start", source, "Doom Desire");
      return null;
    }
  },
  encore: {
    inherit: true,
    volatileStatus: "encore",
    condition: {
      inherit: true,
      durationCallback() {
        return this.random(3, 7);
      }
    }
  },
  endure: {
    inherit: true,
    priority: 3,
    condition: {
      inherit: true,
      onDamage(damage, target, source, effect) {
        if (effect?.effectType === "Move" && damage >= target.hp) {
          this.add("-activate", target, "move: Endure");
          effect.frlgEndured = true;
          return target.hp - 1;
        }
      }
    }
  },
  extrasensory: {
    inherit: true,
    flags: { protect: 1, mirror: 1, metronome: 1, minimize: 1 }
  },
  fakeout: {
    inherit: true,
    flags: { protect: 1, mirror: 1, metronome: 1 }
  },
  feintattack: {
    inherit: true,
    flags: { protect: 1, mirror: 1, metronome: 1 }
  },
  flail: {
    inherit: true,
    basePowerCallback(pokemon) {
      const ratio = Math.max(Math.floor(pokemon.hp * 48 / pokemon.maxhp), 1);
      let bp;
      if (ratio < 2) {
        bp = 200;
      } else if (ratio < 5) {
        bp = 150;
      } else if (ratio < 10) {
        bp = 100;
      } else if (ratio < 17) {
        bp = 80;
      } else if (ratio < 33) {
        bp = 40;
      } else {
        bp = 20;
      }
      this.debug(`BP: ${bp}`);
      return bp;
    }
  },
  flash: {
    inherit: true,
    accuracy: 70
  },
  fly: {
    inherit: true,
    basePower: 70
  },
  followme: {
    inherit: true,
    volatileStatus: void 0,
    // no inherit
    slotCondition: "followme",
    condition: {
      inherit: true,
      onStart(target, source, effect) {
        this.add("-singleturn", target, "move: Follow Me");
        this.effectState.slot = target.getSlot();
      },
      onFoeRedirectTarget(target, source, source2, move) {
        const userSlot = this.getAtSlot(this.effectState.slot);
        if (this.validTarget(userSlot, source, move.target)) {
          return userSlot;
        }
      }
    }
  },
  foresight: {
    inherit: true,
    accuracy: 100
  },
  furycutter: {
    inherit: true,
    basePowerCallback(pokemon, target, move) {
      const chain = pokemon.volatiles.furycutter;
      const hits = chain?.frlgHits ?? (chain?.multiplier ? 1 + Math.log2(chain.multiplier) : 0);
      return move.basePower * 2 ** Math.min(4, hits);
    },
    onHit: undefined,
    onAfterMoveSecondarySelf(source) {
      source.addVolatile("furycutter");
    },
    onMoveFail(target, source) {
      source.removeVolatile("furycutter");
    },
    condition: {
      duration: 2,
      onStart() {
        this.effectState.frlgHits = 1;
      },
      onRestart() {
        const hits = this.effectState.frlgHits ?? (this.effectState.multiplier ? 1 + Math.log2(this.effectState.multiplier) : 0);
        this.effectState.frlgHits = Math.min(5, hits + 1);
        this.effectState.duration = 2;
      }
    }
  },
  gigadrain: {
    inherit: true,
    pp: 5
  },
  glare: {
    inherit: true,
    ignoreImmunity: false
  },
  haze: {
    inherit: true,
    onHitField() {
      this.add("-clearallboost");
      for (const pokemon of this.getAllActive()) {
        pokemon.clearBoosts();
      }
    }
  },
  helpinghand: {
    inherit: true,
    condition: {
      inherit: true,
      onBasePower: void 0
    }
  },
  hiddenpower: {
    inherit: true,
    category: "Physical",
    onModifyMove(move, pokemon) {
      move.type = pokemon.hpType || "Dark";
      const specialTypes = ["Fire", "Water", "Grass", "Ice", "Electric", "Dark", "Psychic", "Dragon"];
      move.category = specialTypes.includes(move.type) ? "Special" : "Physical";
    }
  },
  highjumpkick: {
    inherit: true,
    basePower: 85,
    onMoveFail(target, source, move) {
      if (target.runImmunity("Fighting")) {
        const damage = this.actions.getDamage(source, target, move, true);
        if (typeof damage !== "number") throw new Error("HJK recoil failed");
        this.damage(this.clampIntRange(damage / 2, 1, Math.floor(target.maxhp / 2)), source, source, move);
      }
    }
  },
  hypnosis: {
    inherit: true,
    accuracy: 60
  },
  jumpkick: {
    inherit: true,
    basePower: 70,
    onMoveFail(target, source, move) {
      if (target.runImmunity("Fighting")) {
        const damage = this.actions.getDamage(source, target, move, true);
        if (typeof damage !== "number") throw new Error("Jump Kick didn't recoil");
        this.damage(this.clampIntRange(damage / 2, 1, Math.floor(target.maxhp / 2)), source, source, move);
      }
    }
  },
  leafblade: {
    inherit: true,
    basePower: 70
  },
  lockon: {
    inherit: true,
    accuracy: 100
  },
  megadrain: {
    inherit: true,
    pp: 10
  },
  memento: {
    inherit: true,
    accuracy: true
  },
  mindreader: {
    inherit: true,
    accuracy: 100
  },
  mimic: {
    inherit: true,
    flags: { protect: 1, bypasssub: 1, allyanim: 1, failencore: 1, noassist: 1, failmimic: 1 }
  },
  mirrorcoat: {
    inherit: true,
    condition: {
      inherit: true,
      onRedirectTarget(target, source, source2) {
        if (source !== this.effectState.target || !this.effectState.slot) return;
        return this.getAtSlot(this.effectState.slot);
      },
      onDamagingHit: void 0,
      // no inherit
      onDamagePriority: -101,
      onDamage(damage, target, source, effect) {
        if (effect.effectType === "Move" && !source.isAlly(target) && effect.category === "Special" && effect.id !== "hiddenpower") {
          this.effectState.slot = source.getSlot();
          this.effectState.damage = 2 * damage;
        }
      }
    }
  },
  mirrormove: {
    inherit: true,
    flags: { metronome: 1, failencore: 1, nosleeptalk: 1, noassist: 1 },
    onTryHit: void 0,
    // no inherit
    onHit(pokemon) {
      const move = pokemon.getFrlgMirrorMove();
      if (!move) return false;
      this.actions.useMove(move, pokemon);
    },
    target: "self"
  },
  payday: {
    inherit: true,
    onHit(target, source) {
      this.add("-fieldactivate", "move: Pay Day");
      if (this.frlgSinglePlayer && source.side.id === "p1") {
        const previous = Number.isSafeInteger(this.frlgPayDayMoney) && this.frlgPayDayMoney >= 0 ? this.frlgPayDayMoney : 0;
        this.frlgPayDayMoney = Math.min(65535, previous + 5 * source.level);
      }
    }
  },
  reflect: {
    inherit: true,
    condition: {
      inherit: true,
      onAnyModifyDamagePhase1(damage, source, target, move) {
        if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === "Physical" &&
            !target.getMoveHitData(move).crit && !move.infiltrates) {
          return target.alliesAndSelf().length > 1 ? 2 * Math.floor(damage / 3) : Math.floor(damage / 2);
        }
      }
    }
  },
  lightscreen: {
    inherit: true,
    condition: {
      inherit: true,
      onAnyModifyDamagePhase1(damage, source, target, move) {
        if (target !== source && this.effectState.target.hasAlly(target) && this.getCategory(move) === "Special" &&
            !target.getMoveHitData(move).crit && !move.infiltrates) {
          return target.alliesAndSelf().length > 1 ? 2 * Math.floor(damage / 3) : Math.floor(damage / 2);
        }
      }
    }
  },
  naturepower: {
    inherit: true,
    accuracy: true,
    onHit(target) {
      this.actions.useMove(frlgEnvironment.natureMoves[this.field.frlgTerrain ?? 8], target);
    }
  },
  needlearm: {
    inherit: true,
    flags: { contact: 1, protect: 1, mirror: 1, metronome: 1, minimize: 1 }
  },
  nightmare: {
    inherit: true,
    accuracy: true
  },
  odorsleuth: {
    inherit: true,
    accuracy: 100
  },
  outrage: {
    inherit: true,
    basePower: 90
  },
  overheat: {
    inherit: true,
    flags: { contact: 1, protect: 1, mirror: 1, metronome: 1 }
  },
  petaldance: {
    inherit: true,
    basePower: 70
  },
  pursuit: {
    inherit: true,
    beforeTurnCallback(pokemon, target) {
      pokemon.addVolatile("pursuit", pokemon, this.dex.getActiveMove("pursuit"));
      pokemon.volatiles["pursuit"].targetLoc = pokemon.getLocOf(target);
    },
    condition: {
      inherit: true,
      onFoeBeforeSwitchOut(pokemon) {
        const source = this.effectState.source;
        this.debug("Pursuit start");
        if (this.effectState.targetLoc !== source.getLocOf(pokemon) || ["frz", "slp"].includes(source.status) || source.hasAbility("truant") && source.volatiles["truant"] || !source.isAdjacent(pokemon) || !source.hp || source.volatiles["encore"] && source.volatiles["encore"].move !== "pursuit" || !this.queue.cancelMove(source)) return;
        if (source.canMegaEvo || source.canUltraBurst) {
          for (const [actionIndex, action] of this.queue.entries()) {
            if (action.pokemon === source && action.choice === "megaEvo") {
              this.actions.runMegaEvo(source);
              this.queue.list.splice(actionIndex, 1);
              break;
            }
          }
        }
        const move = this.dex.getActiveMove("pursuit");
        source.deductPP(move.id);
        source.moveUsed(move, pokemon.position);
        if (this.actions.useMove(move, source, { target: pokemon }) && source.getItem().isChoice) {
          source.addVolatile("choicelock");
        }
      }
    }
  },
  rage: {
    inherit: true,
    condition: {
      inherit: true,
      onRestart() {},
      onBeforeMove: void 0,
      onBeforeTurn(pokemon) {
        if (this.queue.willMove(pokemon)?.move.id !== "rage") pokemon.removeVolatile("rage");
      },
      onHit(target, source, move) {
        if (target.hp && !source.isAlly(target) && this.dex.moves.get(move.id).basePower) {
          this.boost({atk: 1});
        }
      }
    }
  },
  recover: {
    inherit: true,
    pp: 20
  },
  reversal: {
    inherit: true,
    basePowerCallback(pokemon) {
      const ratio = Math.max(Math.floor(pokemon.hp * 48 / pokemon.maxhp), 1);
      let bp;
      if (ratio < 2) {
        bp = 200;
      } else if (ratio < 5) {
        bp = 150;
      } else if (ratio < 10) {
        bp = 100;
      } else if (ratio < 17) {
        bp = 80;
      } else if (ratio < 33) {
        bp = 40;
      } else {
        bp = 20;
      }
      this.debug(`BP: ${bp}`);
      return bp;
    }
  },
  rocksmash: {
    inherit: true,
    basePower: 20
  },
  sketch: {
    inherit: true,
    flags: { bypasssub: 1, failencore: 1, noassist: 1, failmimic: 1, nosketch: 1 }
  },
  sleeptalk: {
    inherit: true,
    onHit(pokemon) {
      const moves = [];
      for (const moveSlot of pokemon.moveSlots) {
        const moveid = moveSlot.id;
        const pp = moveSlot.pp;
        const move = this.dex.moves.get(moveid);
        if (moveid && !move.flags["nosleeptalk"] && !move.flags["charge"]) {
          moves.push({ move: moveid, pp });
        }
      }
      if (!moves.length) {
        return false;
      }
      const randomMove = this.sample(moves);
      if (!randomMove.pp) {
        this.add("cant", pokemon, "nopp", randomMove.move);
        return;
      }
      this.actions.useMove(randomMove.move, pokemon);
    }
  },
  spite: {
    inherit: true,
    onHit(target) {
      const roll = this.random(2, 6);
      if (target.lastMove && target.deductPP(target.lastMove.id, roll)) {
        this.add("-activate", target, "move: Spite", target.lastMove.id, roll);
        return;
      }
      return false;
    }
  },
  spitup: {
    inherit: true,
    basePower: 100,
    basePowerCallback: void 0,
    willCrit: false,
    // FRLG consumes the stockpile only after accuracy, including Protect.
    onAfterMove: void 0
  },
  stockpile: {
    inherit: true,
    pp: 10,
    condition: {
      noCopy: true,
      onStart(target) {
        this.effectState.layers = 1;
        this.add("-start", target, "stockpile" + this.effectState.layers);
      },
      onRestart(target) {
        if (this.effectState.layers >= 3) return false;
        this.effectState.layers++;
        this.add("-start", target, "stockpile" + this.effectState.layers);
      },
      onEnd(target) {
        this.effectState.layers = 0;
        this.add("-end", target, "Stockpile");
      }
    }
  },
  struggle: {
    inherit: true,
    flags: { contact: 1, protect: 1, noassist: 1, failencore: 1, failmimic: 1, nosketch: 1 },
    accuracy: 100,
    recoil: [1, 4],
    struggleRecoil: false
  },
  substitute: {
    inherit: true,
    condition: {
      inherit: true,
      onTryPrimaryHit(target, source, move) {
        if (target === source || move.flags["bypasssub"]) return;
        let damage = this.actions.getDamage(source, target, move);
        if (!damage && damage !== 0) {
          this.add("-fail", source);
          this.attrLastMove("[still]");
          return null;
        }
        damage = Math.min(damage, target.volatiles["substitute"].hp);
        target.volatiles["substitute"].hp -= damage;
        source.lastDamage = damage;
        if (target.volatiles["substitute"].hp <= 0) {
          target.removeVolatile("substitute");
          target.addVolatile("substitutebroken");
          if (target.volatiles["substitutebroken"]) target.volatiles["substitutebroken"].move = move.id;
        } else {
          this.add("-activate", target, "Substitute", "[damage]");
        }
        if (move.ohko) this.add("-ohko");
        if (damage) this.actions.applyRecoilDamage(damage, move, source);
        if (move.drain) {
          // Cmd_negativedamage uses integer division, with a minimum of 1 HP.
          this.heal(Math.max(1, Math.floor(damage * move.drain[0] / move.drain[1])), source, target, "drain");
        }
        this.runEvent("AfterSubDamage", target, source, move, damage);
        return this.HIT_SUBSTITUTE;
      }
    }
  },
  surf: {
    inherit: true,
    target: "allAdjacentFoes"
  },
  taunt: {
    inherit: true,
    flags: { protect: 1, bypasssub: 1, metronome: 1 },
    condition: {
      inherit: true,
      duration: 2,
      durationCallback: void 0,
      // no inherit
      onEnd(target) {
        this.add("-end", target, "move: Taunt", "[silent]");
      },
      onBeforeMovePriority: void 0
      // no inherit
    }
  },
  teeterdance: {
    inherit: true,
    flags: { protect: 1, metronome: 1 }
  },
  thief: {
    inherit: true,
    onAfterHit(target, source, move) {
      if (this.frlgSinglePlayer && source.side.id === "p2") return;
      return baseMoves.thief.onAfterHit.call(this, target, source, move);
    }
  },
  tickle: {
    inherit: true,
    flags: { protect: 1, reflectable: 1, mirror: 1, bypasssub: 1, metronome: 1 }
  },
  uproar: {
    inherit: true,
    condition: {
      inherit: true,
      durationCallback() {
        return this.random(2, 6);
      }
    }
  },
  vinewhip: {
    inherit: true,
    pp: 10
  },
  volttackle: {
    inherit: true,
    secondary: void 0
    // no inherit
  },
  waterfall: {
    inherit: true,
    secondary: void 0
    // no inherit
  },
  weatherball: {
    inherit: true,
    onModifyMove(move) {
      switch (this.field.effectiveWeather()) {
        case "sunnyday":
          move.type = "Fire";
          move.category = "Special";
          break;
        case "raindance":
          move.type = "Water";
          move.category = "Special";
          break;
        case "sandstorm":
          move.type = "Rock";
          break;
        case "hail":
          move.type = "Ice";
          move.category = "Special";
          break;
      }
      if (this.field.effectiveWeather()) move.basePower *= 2;
    }
  },
  zapcannon: {
    inherit: true,
    basePower: 100
  }
};
//# sourceMappingURL=moves.js.map
