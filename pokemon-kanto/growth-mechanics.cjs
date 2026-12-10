'use strict';

// FRLG-only move and evolution rules. The battle simulator remains Gen 3, but
// party progression must use the FRLG learnset rather than the union of Gen 3.
const {Dex: BaseDex, toID} = require('./vendor/showdown/sim/dex.js');
const {createHash}=require('node:crypto');
const Dex = BaseDex.mod('gen3frlg');
const guestSpecies = require('./gen3-guest-species.cjs');
const byId = new Map(Dex.species.all().filter(species => species.exists && !species.forme).map(species => [species.num, species]));
const legalMovesBySpecies = new Map();
const sourceEvolutions=require('./public/data/frlg-evolutions.json').evolutions;
const eggMoves = require('./public/data/classic-egg-moves.json');
const machines = require('./public/data/tmhm.json').filter(entry => entry.id !== 'hm08');
const hmMoves = new Set(machines.filter(entry => entry.kind === 'hm').map(entry => entry.move));
const sourceLevelMoves = require('./public/data/frlg-national-dex.json').levelMoves;
const learnset = id => {
  const info = byId.get(id);
  if (!info) return {};
  return Dex.species.getLearnsetData(id===386?'deoxys':info.id).learnset || {};
};

function ancestry(id) {
  const result = [];
  const visited = new Set();
  let species = Dex.species.get(byId.get(id)?.id || String(id));
  while (species?.exists && !visited.has(species.id)) {
    visited.add(species.id);
    result.push(species);
    species = species.prevo ? Dex.species.get(species.prevo) : null;
  }
  return result;
}

function cachedLevelMoves(id) {
  return sourceLevelMoves[id]||[];
}

// Callers receive their own entries and cannot corrupt future learnsets.
function levelMoves(id) { return cachedLevelMoves(id).map(entry => ({...entry})); }

function canLearnMachine(id, move) {
  return machines.some(machine=>machine.move===move&&machine.learners.includes(id));
}

function canLearnLevelMove(id, move) {
  return ancestry(id).some(species=>(sourceLevelMoves[species.num]||[]).some(row=>row.move===move));
}

function canKnowMove(id, move) {
  let legal = legalMovesBySpecies.get(id);
  if (!legal) {
    legal = legalMoves(id);
    legalMovesBySpecies.set(id, legal);
  }
  return legal.has(move);
}

// The engine and MVU share this authority, including evolved and guest species.
function legalMoves(id) {
  const species = byId.get(id);
  if (!species) return new Set();
  // Sketch can learn any ordinary Gen III move; it has no source-entry table.
  if (id === 235) return new Set(Dex.moves.all().filter(move => move.exists && move.gen <= 3 && move.num >= 1 && move.num <= 354 && move.id !== 'struggle').map(move => move.id));
  if (guestSpecies.byId.has(id) || id === 386) {
    return new Set(id === 386 ? [...Object.keys(learnset(386)), ...sourceLevelMoves[386].map(row => row.move)] : guestSpecies.byId.get(id).moves);
  }
  const legal = new Set();
  for (const ancestor of ancestry(id)) {
    const moves = Dex.species.getLearnsetData(ancestor.id).learnset || {};
    for (const [name,sources] of Object.entries(moves)) {
      if (sources.some(source => /^3/.test(source))) legal.add(name);
    }
    for (const name of eggMoves[ancestor.num] || []) legal.add(name);
  }
  if (id === 292) for (const [name,sources] of Object.entries(learnset(id))) {
    if (sources.includes('3R')) legal.add(name);
  }
  return legal;
}

function levelMovesAt(id, level) {
  return cachedLevelMoves(id).filter(entry => entry.level === level).map(entry => entry.move);
}

function isHmMove(move) { return hmMoves.has(move); }

function personality(mon) {
  return Number.isInteger(mon.性格值)?mon.性格值:createHash('sha256').update(String(mon.uid)).digest().readUInt32LE(8);
}
function evolutionContext(mon,options={}){return {stats:mon.能力值,personality:personality(mon),beauty:mon.美丽度||0,...options};}
function evolutions(id){return (sourceEvolutions[id]||[]).map(row=>({...row}));}
function targetSpecies(id){const entry=byId.get(id);return entry?Dex.species.get(toID(entry.name)):null;}
function evolutionAtTrade(id,heldItem,{nationalDex=false}={}){
 if(heldItem==='everstone')return null;
 return evolutions(id).find(row=>(row.method==='EVO_TRADE'||row.method==='EVO_TRADE_ITEM'&&row.param===heldItem)&&
  (row.target<=151||nationalDex))||null;
}
function evolutionAtLevel(id,level,friendship,{nationalDex=false,stats={},personality:pid,beauty=0,timeOfDay='day'}={}){
  let target=null;
  for(const row of sourceEvolutions[id]||[]){
    if(row.target>151&&!nationalDex)continue;
    const eligible={
      EVO_FRIENDSHIP:friendship>=220,
      EVO_FRIENDSHIP_DAY:friendship>=220&&timeOfDay==='day',
      EVO_FRIENDSHIP_NIGHT:friendship>=220&&timeOfDay==='night',
      EVO_LEVEL:level>=row.param,
      EVO_LEVEL_ATK_GT_DEF:level>=row.param&&Number.isFinite(stats.atk)&&stats.atk>stats.def,
      EVO_LEVEL_ATK_EQ_DEF:level>=row.param&&Number.isFinite(stats.atk)&&stats.atk===stats.def,
      EVO_LEVEL_ATK_LT_DEF:level>=row.param&&Number.isFinite(stats.atk)&&stats.atk<stats.def,
      EVO_LEVEL_SILCOON:level>=row.param&&Number.isInteger(pid)&&((pid>>>16)%10)<=4,
      EVO_LEVEL_CASCOON:level>=row.param&&Number.isInteger(pid)&&((pid>>>16)%10)>4,
      EVO_LEVEL_NINJASK:level>=row.param,
      EVO_BEAUTY:beauty>=row.param,
      // Eevee's day/night friendship branches still require an explicit time.
    }[row.method];
    if(eligible)target=targetSpecies(row.target);
  }
  return target;
}

module.exports = {Dex, legalMoves, levelMoves, levelMovesAt, canLearnLevelMove, canLearnMachine, canKnowMove, evolutions, personality, evolutionContext, evolutionAtLevel, evolutionAtTrade, isHmMove};
