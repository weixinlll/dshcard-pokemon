'use strict';

const DATA = require('./character-battle-profiles.json');
const {catalog} = require('./engine.cjs');
const growth = require('./growth-mechanics.cjs');
const species = new Map(catalog.species.map(row => [row.id, row]));
const items = new Set([...require('./public/data/items.json'), ...require('./public/data/field-items.json')]
  .filter(row => row.category === 'held').map(row => row.id));

function ashFriendTeam(badges) {
  const stage = DATA.ashFriendProgression.findLast(row => badges >= row.minBadges);
  const lateSets = DATA.rosters['ash-friendship'];
  return stage.species.map((speciesId, index) => ({
    speciesId,
    level: stage.levels[index],
    ...memberSet(stage.sets ? stage.sets[speciesId] : lateSets[speciesId])
  }));
}

function memberSet(set) {
  if (!set) return {};
  return {moves:set.moves, ...(set.item ? {heldItem:set.item} : {})};
}

function questTeamLength(id, badges) {
  const stage = DATA.duelLengths[id];
  if (stage) return badges >= stage.lateBadges ? stage.late : stage.first;
}

function questMemberSet(id, speciesId, badges) {
  if (id === 'ash-between-commands') {
    return memberSet(DATA.ashFriendProgression[badges < 2 ? 0 : 1].sets[speciesId]);
  }
  return memberSet(DATA.rosters[id]?.[speciesId]);
}

const tournamentKey = {4:'ash-tournament', 5:'manga-green-tournament', 6:'gary-final'};

function tournamentMemberSet(round, speciesId) {
  return memberSet(DATA.rosters[tournamentKey[round]][speciesId]);
}

function rosterKey(encounter) {
  if (encounter?.friendshipChallenge || encounter?.chapterTeam) return null;
  if (encounter?.questDuelId === 'ash-between-commands') return 'ash-friendship';
  if (encounter?.questDuelId === 'jessie-two-spotlights') return 'rocket-duo';
  if (encounter?.questDuelId === 'red-seventh-island-pause') return 'red-seventh-island';
  if (encounter?.questDuelId === 'nessa-harbor-afterglow') return 'nessa-harbor-afterglow';
  if (encounter?.questDuelId === 'cynthia-sevii-reading') return 'cynthia-sevii-reading';
  if (encounter?.questDuelId === 'marnie-fuchsia-quiet-call') return 'marnie-fuchsia-quiet-call';
  if (encounter?.questDuelId === 'karen-lavender-favorite-partner') return 'karen-lavender-favorite-partner';
  if (encounter?.questDuelId === 'diantha-island-rehearsal') return 'diantha-island-rehearsal';
  if (encounter?.campaignId === 'indigo-tournament') {
    return tournamentKey[encounter.tournamentRound];
  }
  if (encounter?.battleProfile) return encounter.battleProfile;
  if (encounter?.specialId === 'rival-route22') return 'gary-route';
  if (encounter?.specialId === 'silph-showdown') return 'gary-final';
  return null;
}

function apply(encounter, difficulty) {
  if (!DATA.tiers.includes(difficulty)) return false;
  const key = rosterKey(encounter), roster = key && DATA.rosters[key];
  if (!roster || !Array.isArray(encounter?.队伍)) return false;
  for (const [index,mon] of encounter.队伍.entries()) {
    const set = roster[String(mon.图鉴编号)];
    if (!set) continue;
    const opening = encounter.openingMoves?.[index] || (index===0 ? encounter.openingMove : null);
    const moves = opening && !set.moves.includes(opening) ? [...set.moves.slice(0,3),opening] : set.moves;
    if (!moves.every(move => catalog.moves[move] && catalog.moves[move].generation <= 3 && growth.canKnowMove(mon.图鉴编号, move))) {
      throw new Error(`角色阵容 ${key} 含非法招式：${mon.图鉴编号}`);
    }
    if (!items.has(set.item)) throw new Error(`角色阵容 ${key} 含非法携带物：${set.item}`);
    mon.招式 = moves.map(id => ({id, PP:catalog.moves[id].pp, PP上限:catalog.moves[id].pp}));
    mon.携带道具 = set.item;
  }
  encounter.角色战术 = key;
  encounter.itemInventory = {...(encounter.itemInventory || {}), superpotion:Math.max(1, encounter.itemInventory?.superpotion || 0)};
  encounter.itemPolicy = {...(encounter.itemPolicy || {}), maxUses:Math.min(2,encounter.itemPolicy?.maxUses ?? 1),
    allowed:[...new Set([...(encounter.itemPolicy?.allowed || []), 'superpotion'])], canRevive:false};
  if (difficulty === 'expert') {
    encounter.itemInventory.fullrestore = 1;
    encounter.itemPolicy.maxUses = 2;
    encounter.itemPolicy.allowed = [...new Set([...encounter.itemPolicy.allowed, 'fullrestore'])];
  }
  return true;
}

function validate() {
  for (const [key, roster] of Object.entries(DATA.rosters)) for (const [id, set] of Object.entries(roster)) {
    if (!species.has(Number(id)) || !items.has(set.item) || !Array.isArray(set.moves) || set.moves.length !== 4 ||
        set.moves.some(move => !catalog.moves[move] || catalog.moves[move].generation > 3 || !growth.canKnowMove(Number(id), move))) {
      throw new Error(`角色战术阵容无效：${key}/${id}`);
    }
  }
  return true;
}

module.exports = {ashFriendTeam, questTeamLength, questMemberSet, tournamentMemberSet, rosterKey, apply, validate, data:DATA};
