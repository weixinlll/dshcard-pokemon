'use strict';

const {createHash} = require('node:crypto');

const NATIVE_PACK_ID = '833588b3-1d04-592d-91c0-670e1f19599b';
const PACK_NAMESPACE = Buffer.from(NATIVE_PACK_ID.replaceAll('-', ''), 'hex');
const guestSpecies = require('./gen3-guest-species.cjs');
const figureIds = new Map();

function pokemonFigureId(speciesId) {
  const id = Number(speciesId);
  if (!Number.isInteger(id) || id < 1 || (id > 386 && !guestSpecies.byId.has(id) && !guestSpecies.appearanceIds.has(id))) return null;
  const cached = figureIds.get(id);
  if (cached) return cached;
  const key = 'pokemon-' + String(id).padStart(3, '0');
  const digest = createHash('sha1').update(PACK_NAMESPACE).update(key).digest();
  digest[6] = (digest[6] & 15) | 80;
  digest[8] = (digest[8] & 63) | 128;
  const hex = digest.subarray(0, 16).toString('hex');
  const figureId = hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
  figureIds.set(id, figureId);
  return figureId;
}

/** Project battle snapshots or Chinese MVU individuals without collapsing same-species UIDs. */
function projectPokemonCast(monsters = [], {view = 'front'} = {}) {
  if (view !== 'front' && view !== 'back') throw new TypeError("view must be 'front' or 'back'");
  if (!Array.isArray(monsters)) return [];
  const seen = new Set();
  return monsters.flatMap(mon => {
    const uid = typeof mon?.uid === 'string' ? mon.uid.trim() : '';
    if (!uid || seen.has(uid)) return [];
    const id = Number(mon?.appearanceId ?? mon?.图鉴编号 ?? mon?.id);
    const figureId = pokemonFigureId(id);
    if (!figureId) return [];
    seen.add(uid);
    const shiny = Object.hasOwn(mon, 'shiny') ? mon.shiny === true : mon?.闪光 === true;
    const outfitKey = view === 'back' ? (shiny ? 'shiny-back' : 'back') : (shiny ? 'shiny' : 'default');
    return [{
      uid,
      id,
      appearanceId: id,
      shiny,
      name: String(mon?.name || mon?.昵称 || ''),
      figure: {packId: NATIVE_PACK_ID, figureId},
      outfitKey,
    }];
  });
}

module.exports = {NATIVE_PACK_ID, pokemonFigureId, projectPokemonCast};
