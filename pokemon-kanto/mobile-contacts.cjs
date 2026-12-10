'use strict';

const original = require('./mobile-contacts.json');
const relationships = require('./relationships.cjs');
const directory=require('./phone-directory.json');
const DEFAULT_CONFIG={...original,contacts:{...original.contacts,...Object.fromEntries(
  Object.entries(directory).filter(([,entry])=>entry.number).map(([id,entry])=>[id,{name:entry.name,number:entry.number,callAffection:0,portrait:entry.portrait}])
)}};
const IDS=Object.keys(DEFAULT_CONFIG.contacts);
const defaultLimits=Object.freeze({...DEFAULT_CONFIG.limits});
const newContact=()=>({affection:0,appliedEvents:[],lastCallAt:null,missedCalls:0,unlockedAt:null});
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const MAX_EVENTS = 2000;

function normalizeConfig(raw = DEFAULT_CONFIG, discovered={}) {
  if (!isObject(raw) || raw.schemaVersion !== 1 || typeof raw.enabled !== 'boolean' || !isObject(raw.limits) || !isObject(raw.contacts)) return null;
  if (Object.keys(raw.contacts).some(id => !Object.hasOwn(DEFAULT_CONFIG.contacts,id))) return null;
  const limits = {};
  for (const key of ['recentCalls','callHistory','dialogueChars','eventIdChars']) {
    const value = raw.limits[key];
    const bounds = {recentCalls:[1,30],callHistory:[1,200],dialogueChars:[1,2000],eventIdChars:[1,1024]}[key];
    if (!Number.isInteger(value) || value < bounds[0] || value > bounds[1]) return null;
    limits[key] = value;
  }
  const contacts = {};
  for (const id of IDS) {
    const contact = raw.contacts[id] || DEFAULT_CONFIG.contacts[id];
    if (!isObject(contact) || contact.name !== DEFAULT_CONFIG.contacts[id].name || typeof contact.number !== 'string' || !contact.number || contact.number.length > 64 ||
        (contact.portrait !== undefined && (typeof contact.portrait !== 'string' || contact.portrait.length > 512)) ||
        !Number.isInteger(contact.callAffection) || contact.callAffection < 0 || contact.callAffection > 100) return null;
    contacts[id] = {...contact,fallback:contact.fallback || contact.name};
  }
  return {schemaVersion:1,enabled:raw.enabled,limits,contacts:{...contacts,...discovered}};
}

// The card owns its contact catalogue and limits. Only the public API accepts
// user-supplied config and needs to normalize every field on each call.
function cardContext(config,discovered,relationships,relationshipSettings){
  const context={config,discovered,relationships,relationshipSettings};
  normalizedCardContexts.set(context,{schemaVersion:1,enabled:config.enabled,limits:defaultLimits,
    contacts:{...config.contacts,...discovered}});
  return context;
}
const normalizedCardContexts=new WeakMap();

function createState(config) {
  const normalized = normalizeConfig(config);
  if (!normalized) throw Object.assign(new Error('联系人配置无效。'),{code:'INVALID_CONTACTS_CONFIG'});
  const contacts = {};
  for (const id of Object.keys(normalized.contacts)) contacts[id] = newContact();
  return {schemaVersion:1,enabled:normalized.enabled,contacts,recentCalls:[],callHistory:[],activeCall:null,nextCallId:1,processedEvents:[]};
}

function cleanState(raw, config) {
  if (raw === undefined || raw === null) return createState({...config,contacts:DEFAULT_CONFIG.contacts});
  if (!isObject(raw) || raw.schemaVersion !== 1 || typeof raw.enabled !== 'boolean' || !isObject(raw.contacts) || !Array.isArray(raw.recentCalls) ||
      !Array.isArray(raw.callHistory) || !Array.isArray(raw.processedEvents) || !Number.isInteger(raw.nextCallId) || raw.nextCallId < 1) {
    throw Object.assign(new Error('手机状态格式无效。'),{code:'INVALID_MOBILE_STATE'});
  }
  const active = raw.activeCall;
  if (active !== null && (!isObject(active) || typeof active.callId !== 'string' || !['dialing','active'].includes(active.status))) {
    throw Object.assign(new Error('手机状态格式无效。'),{code:'INVALID_MOBILE_STATE'});
  }
  const missing=Object.keys(config.contacts).filter(id=>!Object.hasOwn(raw.contacts,id));
  return missing.length?{...raw,contacts:{...raw.contacts,...Object.fromEntries(missing.map(id=>[id,newContact()]))}}:raw;
}

const clone = value => JSON.parse(JSON.stringify(value));
const fail = reason => ({ok:false,reason});
// A persisted enabled state remains usable without an adapter; omitted config
// never overrides an explicitly disabled state.
const effectiveConfig = (context, state) => normalizedCardContexts.get(context) ||
  (context.config === undefined?{...normalizeConfig(),enabled:state?.enabled === true}:normalizeConfig(context.config,context.discovered));

function assertRelationships(state, context, config) {
  const hasProfile=context.relationships!==undefined;
  const settings=relationships.normalizeSettings(context.relationshipSettings);
  const parsed=hasProfile?relationships.getProfile(context.relationships):relationships.getProfile({characters:state.contacts,settings});
  for (const id of Object.keys(config.contacts)) {
    const contact = state.contacts?.[id];
    if (!isObject(contact) || !Number.isInteger(contact.affection) || contact.affection < 0 || contact.affection > 100 ||
        !Array.isArray(contact.appliedEvents) || contact.appliedEvents.some(event => typeof event !== 'string') ||
        contact.lastCallAt !== null && typeof contact.lastCallAt !== 'string' || !Number.isInteger(contact.missedCalls) || contact.missedCalls < 0) {
      throw Object.assign(new Error('联系人状态格式无效。'),{code:'INVALID_MOBILE_STATE'});
    }
    if (Object.hasOwn(context,'relationships') && context.relationships === undefined) return fail('RELATIONSHIP_MISMATCH');
    const synced = relationships.CHARACTER_IDS.includes(id)&&(!hasProfile||settings?.enabled)?parsed.characters[id]?.affection||0:0;
    if (synced !== contact.affection) return fail('RELATIONSHIP_MISMATCH');
  }
  return null;
}

function listContacts(state, context = {}) {
  const config = normalizedCardContexts.get(context)||normalizeConfig(context.config,context.discovered);
  if (!config) return {ok:false,reason:'INVALID_CONFIG'};
  const current = cleanState(state,config);
  const mismatch = assertRelationships(current,context,config);
  if (mismatch) return mismatch;
  if (!config.enabled || !current.enabled) return {ok:false,reason:'DISABLED'};
  return {ok:true,contacts:Object.keys(config.contacts).map(id => {
    const contact = config.contacts[id],profile = current.contacts[id];
    const portrait = contact.portrait||relationships.portraitFor(id)?.src;
    return {id,name:contact.name,number:contact.number,affection:profile.affection,callAffection:contact.callAffection,
      canCall:profile.affection >= contact.callAffection,portrait:portrait||null,fallback:contact.fallback||contact.name,missedCalls:profile.missedCalls};
  })};
}

function syncRelationships(state, relationshipProfile, context = {}) {
  const config = effectiveConfig(context,state);
  if (!config) return fail('INVALID_CONFIG');
  const current = cleanState(state,config);
  const settings = relationships.normalizeSettings(context.relationshipSettings);
  if (!settings) return fail('INVALID_SETTINGS');
  // Initial synchronization adopts the authoritative relationship profile.
  // Subsequent mutations verify that the phone copy still matches it.
  if (!config.enabled || !current.enabled) return fail('DISABLED');
  const profile = relationships.getProfile(relationshipProfile);
  const changed=relationships.CHARACTER_IDS.flatMap(id=>{
    const contact=current.contacts[id],affection=settings.enabled?profile.characters[id]?.affection||0:0;
    return contact.affection===affection?[]:[[id,{...contact,affection}]];
  });
  return {ok:true,state:changed.length?{...current,contacts:{...current.contacts,...Object.fromEntries(changed)}}:current};
}

function call(state, characterId, request, context = {}) {
  const config = effectiveConfig(context,state);
  if (!config) return fail('INVALID_CONFIG');
  if (!isObject(request) || typeof request.eventId !== 'string' || !request.eventId || request.eventId.length > config.limits.eventIdChars) return fail('INVALID_EVENT');
  if (request.callId !== undefined && (typeof request.callId !== 'string' || !/^call-[1-9][0-9]{0,15}$/.test(request.callId))) return fail('INVALID_CALL_ID');
  const current = cleanState(state,config);
  if (!config.enabled || !current.enabled) return fail('DISABLED');
  const mismatch = assertRelationships(current,context,config);
  if (mismatch) return mismatch;
  if (!Object.hasOwn(config.contacts,characterId)) return fail('UNKNOWN_CONTACT');
  if (current.activeCall) return fail(request.busy === true ? 'BUSY' : 'ACTIVE_CALL');
  if (current.processedEvents.includes(request.eventId)) return fail('DUPLICATE_EVENT');
  const contact = current.contacts[characterId],definition = config.contacts[characterId];
  if (contact.affection < definition.callAffection) return fail('AFFECTION_LOCKED');
  const next = clone(current),callId = request.callId || 'call-'+next.nextCallId++;
  if (next.callHistory.some(row => row.callId === callId)) return fail('DUPLICATE_CALL_ID');
  const now = request.at;
  if (now !== undefined && (typeof now !== 'string' || now.length > 40 || Number.isNaN(Date.parse(now)))) return fail('INVALID_TIME');
  const timestamp = now || new Date().toISOString();
  let outcome;
  if (request.busy === true) outcome = 'busy';
  else if (request.outcome === 'missed') outcome = 'missed';
  else if (request.outcome === 'cancelled') outcome = 'cancelled';
  else if (request.outcome === 'dialed' || request.outcome === undefined) {
    outcome = 'dialing';
    next.activeCall = {callId,characterId,status:'dialing',startedAt:timestamp};
  } else return fail('INVALID_OUTCOME');
  const record = {callId,characterId,status:outcome,at:timestamp,eventId:request.eventId};
  next.callHistory.push(record);
  next.callHistory = next.callHistory.slice(-config.limits.callHistory);
  next.processedEvents = [...next.processedEvents,request.eventId].slice(-MAX_EVENTS);
  if (outcome !== 'dialing') {
    next.recentCalls = [{callId,characterId,status:outcome,at:timestamp},...next.recentCalls].slice(0,config.limits.recentCalls);
    if (outcome === 'missed') next.contacts[characterId].missedCalls += 1;
    next.contacts[characterId].lastCallAt = timestamp;
  }
  return {ok:true,reason:outcome === 'dialing' ? 'DIALING' : outcome.toUpperCase(),state:next,callId};
}

function updateCall(state, request, context = {}) {
  const config = effectiveConfig(context,state);
  if (!config) return fail('INVALID_CONFIG');
  if (!isObject(request) || typeof request.eventId !== 'string' || !request.eventId || request.eventId.length > config.limits.eventIdChars ||
      typeof request.callId !== 'string' || !['answer','hangup','missed','busy','cancel'].includes(request.action)) return fail('INVALID_CALL_EVENT');
  if (request.text !== undefined && (typeof request.text !== 'string' || !request.text.trim() || [...request.text].length > config.limits.dialogueChars || /[<>\u0000-\u001f]/.test(request.text))) return fail('INVALID_DIALOGUE');
  const current = cleanState(state,config);
  if (!config.enabled || !current.enabled) return fail('DISABLED');
  const mismatch = assertRelationships(current,context,config);
  if (mismatch) return mismatch;
  if (current.processedEvents.includes(request.eventId)) return fail('DUPLICATE_EVENT');
  if (!current.activeCall || current.activeCall.callId !== request.callId) return fail('NO_ACTIVE_CALL');
  const active = current.activeCall;
  let status;
  if (request.action === 'answer') {
    if (active.status !== 'dialing') return fail('INVALID_TRANSITION');
    status = 'active';
  } else if (request.action === 'hangup' ? active.status !== 'active' : active.status !== 'dialing') {
    return fail('INVALID_TRANSITION');
  } else {
    status = {hangup:'ended',missed:'missed',busy:'busy',cancel:'cancelled'}[request.action];
  }
  const now = request.at;
  if (now !== undefined && (typeof now !== 'string' || now.length > 40 || Number.isNaN(Date.parse(now)))) return fail('INVALID_TIME');
  const timestamp = now || new Date().toISOString();
  const next = clone(current);
  if (status === 'active') {
    next.activeCall.status = 'active';
    if (request.text) next.activeCall.text = request.text.trim();
  }
  else {
    const record = next.callHistory.find(row => row.callId === request.callId);
    if (!record) throw Object.assign(new Error('通话记录缺失。'),{code:'INVALID_MOBILE_STATE'});
    record.status = status;
    record.endedAt = timestamp;
    if (request.text || active.text) record.text = request.text?.trim() || active.text;
    next.activeCall = null;
    next.contacts[active.characterId].lastCallAt = timestamp;
    if (status === 'missed') next.contacts[active.characterId].missedCalls += 1;
    next.recentCalls = [{callId:request.callId,characterId:active.characterId,status,at:timestamp},...next.recentCalls].slice(0,config.limits.recentCalls);
  }
  next.processedEvents = [...next.processedEvents,request.eventId].slice(-MAX_EVENTS);
  return {ok:true,reason:status.toUpperCase(),state:next,callId:request.callId,...(request.text?{text:request.text.trim()}:{})};
}

function missCall(state, characterId, request, context = {}) {
  if (!isObject(request) || request.outcome !== 'missed') return fail('INVALID_OUTCOME');
  return call(state,characterId,request,context);
}

function getHistory(state, context = {}) {
  const config = effectiveConfig(context,state);
  const current = cleanState(state,config);
  if (!config.enabled || !current.enabled) return fail('DISABLED');
  const mismatch = assertRelationships(current,context,config);
  if (mismatch) return mismatch;
  return {ok:true,recentCalls:clone(current.recentCalls),history:clone(current.callHistory),activeCall:clone(current.activeCall)};
}

function markMissedSeen(state, characterId, context = {}) {
  const config = effectiveConfig(context,state);
  if (!config) return fail('INVALID_CONFIG');
  if (!Object.hasOwn(config.contacts,characterId)) return fail('UNKNOWN_CONTACT');
  const current = cleanState(state,config);
  if (!config.enabled || !current.enabled) return fail('DISABLED');
  const next = clone(current);
  next.contacts[characterId].missedCalls = 0;
  return {ok:true,state:next};
}

module.exports = {DEFAULT_CONFIG,normalizeConfig,cardContext,createState,cleanState,listContacts,syncRelationships,call,updateCall,missCall,getHistory,markMissedSeen};
