'use strict';

const CHARACTER_IDS = Object.freeze(['misty', 'sabrina', 'lorelei', 'nessa', 'iris', 'cynthia']);
const NAMES = Object.freeze({misty:'小霞',sabrina:'娜姿',lorelei:'科拿',nessa:'露璃娜',iris:'梨花',cynthia:'竹兰'});
const PORTRAITS = Object.freeze(Object.fromEntries(
  CHARACTER_IDS.map(id => [id, `contact-portraits/${id}.webp`])
));
const LIMITS = Object.freeze({min:0,max:100,delta:20,eventIdChars:160});
const blank = () => ({affection:0,appliedEvents:[]});

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function normalizeSettings(raw) {
  if (raw === undefined) return {enabled:false,limits:{...LIMITS}};
  if (!isObject(raw) || raw.enabled !== true) return {enabled:false,limits:{...LIMITS}};
  if (!isObject(raw.limits)) return {enabled:false,limits:{...LIMITS}};
  const limits = {...LIMITS};
  for (const key of ['min','max','delta']) {
    const value = raw.limits[key];
    if (!Number.isInteger(value) || value < 0 || (key !== 'delta' && value > 100) || value > 100) return null;
    limits[key] = value;
  }
  if (limits.min >= limits.max) return null;
  limits.eventIdChars = raw.limits.eventIdChars === undefined ? LIMITS.eventIdChars : raw.limits.eventIdChars;
  if (!Number.isInteger(limits.eventIdChars) || limits.eventIdChars < 1 || limits.eventIdChars > 1024) return null;
  return {enabled:true,limits};
}

function getProfile(profile) {
  if (profile === undefined || profile === null) return {characters:{},settings:null};
  if (!isObject(profile) || !isObject(profile.characters)) throw Object.assign(new Error('好感档案格式无效。'),{code:'INVALID_RELATIONSHIPS'});
  const characters = {};
  for (const id of CHARACTER_IDS) {
    const row = profile.characters[id];
    if (row === undefined) {characters[id] = blank();continue;}
    if (!isObject(row) || !Number.isInteger(row.affection) || row.affection < 0 || row.affection > 100 ||
        !Array.isArray(row.appliedEvents) || row.appliedEvents.length > 2000 || row.appliedEvents.some(event => typeof event !== 'string' || !event.length || event.length > LIMITS.eventIdChars)) {
      throw Object.assign(new Error('好感档案格式无效。'),{code:'INVALID_RELATIONSHIPS'});
    }
    characters[id] = {affection:row.affection,appliedEvents:[...new Set(row.appliedEvents)]};
  }
  return {characters,settings:normalizeSettings(profile.settings)};
}

function portraitFor(id, assets = {}) {
  if (!CHARACTER_IDS.includes(id)) return null;
  const configured = assets.portraits?.[id];
  const src = typeof configured === 'string' && configured.length <= 512 ? configured : PORTRAITS[id];
  return {src:src || null,alt:NAMES[id],fallback:typeof assets.fallbacks?.[id] === 'string' && assets.fallbacks?.[id] ? assets.fallbacks[id] : NAMES[id]};
}

// Only eventId grants affection; prose is never inspected, so repeating a scene cannot grant twice.
function apply(profile, event, context = {}) {
  const parsed = getProfile(profile);
  if (!CHARACTER_IDS.includes(event?.characterId)) return {ok:false,reason:'UNKNOWN_CHARACTER',profile};
  const settings = normalizeSettings(context.settings);
  if (!settings) return {ok:false,reason:'INVALID_SETTINGS',profile};
  if (!settings.enabled) return {ok:false,reason:'DISABLED',profile};
  if (!isObject(event) || typeof event.eventId !== 'string' || !event.eventId.length || event.eventId.length > settings.limits.eventIdChars ||
      !CHARACTER_IDS.includes(event.characterId) || !Number.isInteger(event.delta) || event.delta === 0 || Math.abs(event.delta) > settings.limits.delta) {
    return {ok:false,reason:'INVALID_EVENT',profile};
  }
  const characters = parsed.characters;
  const characterId = event.characterId;
  if (!characters[characterId]) characters[characterId] = blank();
  const row = characters[characterId];
  if (row.appliedEvents.includes(event.eventId)) return {ok:false,reason:'DUPLICATE_EVENT',profile};
  const next = {affection:Math.max(settings.limits.min,Math.min(settings.limits.max,row.affection + event.delta)),appliedEvents:[...row.appliedEvents,event.eventId].slice(-2000)};
  characters[characterId] = next;
  return {ok:true,reason:'APPLIED',profile:{...profile,characters},characterId,delta:next.affection-row.affection,affection:next.affection};
}

function resolveAffection(profile, characterId, settings) {
  const parsed = getProfile(profile);
  if (!CHARACTER_IDS.includes(characterId)) return 0;
  const config = normalizeSettings(settings);
  if (!config?.enabled) return 0;
  return parsed.characters[characterId]?.affection || 0;
}

module.exports = {CHARACTER_IDS,NAMES,PORTRAITS,blank,getProfile,normalizeSettings,portraitFor,apply,resolveAffection};
