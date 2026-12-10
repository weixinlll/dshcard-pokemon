'use strict';

const DEFAULT_CONFIG = require('./custom-content.json');
const TYPES = new Set(['normal','fire','water','electric','grass','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy']);
const CATEGORIES = new Set(['physical','special','status']);
const TARGETS = new Set(['self','normal','allAdjacent','allAdjacentFoes','ally','foe']);
const STATUSES = new Set(['brn','par','psn','tox','slp','frz','confusion']);
const EFFECT_KINDS = new Set(['none','status','stat','heal','drain','flinch']);
const STATS = new Set(['attack','defense','specialAttack','specialDefense','speed','accuracy','evasion']);
const ID = /^[a-z][a-z0-9-]{1,47}$/;
const MAX_STATE_ITEMS = 200;

const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const has = (object, key) => Object.hasOwn(object, key);
const fail = (reason, errors = []) => ({ok:false,reason,errors});
const text = (value, max) => typeof value === 'string' && value.trim().length > 0 && [...value.trim()].length <= max && !/[<>\u0000-\u001f\u007f]/u.test(value);

function normalizeConfig(raw = DEFAULT_CONFIG) {
  if (!isObject(raw)) return null;
  const keys = ['schemaVersion','enabled','maxPending','maxApprovedPerType','customMoves'];
  if (Object.keys(raw).some(key => !keys.includes(key)) || raw.schemaVersion !== 1 || typeof raw.enabled !== 'boolean' ||
      typeof raw.maxPending !== 'number' || !Number.isInteger(raw.maxPending)) return null;
  if (!Number.isInteger(raw.maxPending) || raw.maxPending < 1 || raw.maxPending > MAX_STATE_ITEMS ||
      !Number.isInteger(raw.maxApprovedPerType) || raw.maxApprovedPerType < 1 || raw.maxApprovedPerType > MAX_STATE_ITEMS || !isObject(raw.customMoves)) return null;
  const moves = raw.customMoves;
  const moveKeys = ['enabled','effectsEnabled','limits'];
  if (Object.keys(moves).some(key => !moveKeys.includes(key)) || typeof moves.enabled !== 'boolean' || typeof moves.effectsEnabled !== 'boolean' || !isObject(moves.limits)) return null;
  const limits = {nameChars:0,descriptionChars:0};
  const numeric = {nameChars:[1,60],descriptionChars:[1,1000],power:[0,200],accuracy:[1,100],maxPp:[1,40],priority:[-5,5],criticalHitStage:[0,3],effectChancePercent:[0,100]};
  if (Object.keys(moves.limits).some(key => !has(numeric, key))) return null;
  for (const [key, bounds] of Object.entries(numeric)) {
    const range = moves.limits[key];
    if (key === 'nameChars' || key === 'descriptionChars') {
      if (!Number.isInteger(moves.limits[key]) || moves.limits[key] < bounds[0] || moves.limits[key] > bounds[1]) return null;
      limits[key] = moves.limits[key];
      continue;
    }
    if (!isObject(range) || Object.keys(range).some(field => !['min','max'].includes(field)) ||
        !Number.isInteger(range.min) || !Number.isInteger(range.max) || range.min < bounds[0] || range.max > bounds[1] || range.min > range.max) return null;
    limits[key] = {min:range.min,max:range.max};
  }
  for (const [key, value] of Object.entries(DEFAULT_CONFIG.customMoves.limits)) {
    if (!limits[key]) limits[key] = value;
  }
  return {...raw,maxPending:raw.maxPending,maxApprovedPerType:raw.maxApprovedPerType,customMoves:{...moves,limits}};
}

function numberIn(value, limits, key) {
  return Number.isInteger(value) && value >= limits[key].min && value <= limits[key].max;
}

function validateAbility(value, config, {forApproval = false} = {}) {
  const errors = [];
  const clean = {};
  if (!isObject(value)) return fail('INVALID_ABILITY',['ability']);
  if (Object.keys(value).some(key => !['id','name','description','rating','proposedBy'].includes(key))) errors.push('ability.unknownField');
  if (typeof value.id !== 'string' || !ID.test(value.id)) errors.push('ability.id');
  if (!text(value.name, config.customMoves.limits.nameChars)) errors.push('ability.name');
  if (!text(value.description, config.customMoves.limits.descriptionChars)) errors.push('ability.description');
  if (!Number.isInteger(value.rating) || value.rating < 1 || value.rating > 5) errors.push('ability.rating');
  if (has(value,'proposedBy') && !['model','player'].includes(value.proposedBy)) errors.push('ability.proposedBy');
  if (errors.length) return fail('INVALID_ABILITY',errors);
  Object.assign(clean,{id:value.id,name:value.name.trim(),description:value.description.trim(),rating:value.rating});
  return {ok:true,value:clean};
}

function validateMoveEffect(effect, limits) {
  const errors = [];
  const clean = {};
  if (!isObject(effect)) return fail('INVALID_EFFECT',['effect']);
  if (Object.keys(effect).some(key => !['kind','status','chancePercent','stages','stat','target','healingPercent'].includes(key))) errors.push('effect.unknownField');
  if (!EFFECT_KINDS.has(effect.kind)) errors.push('effect.kind');
  const kind = effect.kind;
  if (kind === 'none') {
    if (Object.keys(effect).length !== 1) errors.push('effect.noneFields');
  } else {
    const allowed = {
      status:['kind','status','chancePercent','target'],
      stat:['kind','stages','stat','target','chancePercent'],
      heal:['kind','healingPercent','target'],
      drain:['kind','healingPercent','target'],
      flinch:['kind','chancePercent','target']
    }[kind];
    if (Object.keys(effect).some(key => !allowed.includes(key))) errors.push('effect.fields');
    if (!numberIn(effect.chancePercent, limits, 'effectChancePercent') && has(effect,'chancePercent')) errors.push('effect.chancePercent');
    if (has(effect,'status') && !STATUSES.has(effect.status)) errors.push('effect.status');
    if (has(effect,'stat') && !STATS.has(effect.stat)) errors.push('effect.stat');
    if (has(effect,'stages') && (!Number.isInteger(effect.stages) || effect.stages < -2 || effect.stages > 2 || effect.stages === 0)) errors.push('effect.stages');
    if (has(effect,'healingPercent') && (!Number.isInteger(effect.healingPercent) || effect.healingPercent < 1 || effect.healingPercent > 50)) errors.push('effect.healingPercent');
    if (has(effect,'target') && !TARGETS.has(effect.target)) errors.push('effect.target');
    if (kind === 'status' && !STATUSES.has(effect.status)) errors.push('effect.statusRequired');
    if (kind === 'stat' && (!STATS.has(effect.stat) || !Number.isInteger(effect.stages))) errors.push('effect.statRequired');
    if (['heal','drain'].includes(kind) && (!Number.isInteger(effect.healingPercent) || effect.healingPercent < 1 || effect.healingPercent > 50)) errors.push('effect.healingRequired');
    if (['status','stat','flinch'].includes(kind) && !numberIn(effect.chancePercent,limits,'effectChancePercent')) errors.push('effect.chanceRequired');
    // normal means the opposing target; user/self aliases are only legal for self-buffs/healing.
    const validTargets = {status:['normal','foe','allAdjacentFoes'],stat:['normal','foe','allAdjacentFoes','self','user'],heal:['self','user'],drain:['normal','foe'],flinch:['normal','foe']}[kind];
    if (!validTargets.includes(effect.target)) errors.push('effect.targetRequired');
    if (!errors.length) Object.assign(clean,effect);
  }
  if (!errors.length && kind === 'none') clean.kind = 'none';
  return errors.length ? fail('INVALID_EFFECT',errors) : {ok:true,value:clean};
}

function validateMove(value, config) {
  if (!isObject(value)) return fail('INVALID_MOVE',['move']);
  const errors = [];
  const limits = config.customMoves.limits;
  const fields = ['id','name','type','category','description','power','accuracy','maxPp','priority','criticalHitStage','effect','proposedBy'];
  if (Object.keys(value).some(key => !fields.includes(key))) errors.push('move.unknownField');
  if (typeof value.id !== 'string' || !ID.test(value.id)) errors.push('move.id');
  if (!text(value.name,limits.nameChars)) errors.push('move.name');
  if (!TYPES.has(value.type)) errors.push('move.type');
  if (!CATEGORIES.has(value.category)) errors.push('move.category');
  if (!text(value.description,limits.descriptionChars)) errors.push('move.description');
  if (value.category !== 'status' && !numberIn(value.power,limits,'power')) errors.push('move.power');
  if (value.category === 'status' && (!has(value,'power') || !Number.isInteger(value.power) || value.power < 0 || value.power > limits.power.max)) errors.push('move.statusPower');
  for (const key of ['accuracy','maxPp','priority','criticalHitStage']) if (!numberIn(value[key],limits,key)) errors.push('move.'+key);
  if (has(value,'proposedBy') && !['model','player'].includes(value.proposedBy)) errors.push('move.proposedBy');
  const effect = validateMoveEffect(value.effect,limits);
  if (!effect.ok) errors.push(...effect.errors);
  // Cross-field legality: healing/drain cannot be an empty status move; power moves need positive power.
  if (effect.ok && ['heal','drain'].includes(effect.value.kind) && value.category === 'status') errors.push('move.healingCategory');
  if (errors.length) return fail('INVALID_MOVE',[...new Set(errors)]);
  return {ok:true,value:{id:value.id,name:value.name.trim(),type:value.type,category:value.category,description:value.description.trim(),
    power:value.category === 'status' ? 0 : value.power,...(value.proposedBy?{proposedBy:value.proposedBy}:{}),accuracy:value.accuracy,maxPp:value.maxPp,priority:value.priority,
    criticalHitStage:value.criticalHitStage,effect:effect.value}};
}

function createState(config) {
  return {schemaVersion:1,pending:[],approved:{abilities:[],moves:[]},receipts:{},customMoveEffectsApplied:[]};
}

function cleanState(raw) {
  if (raw === undefined || raw === null) return createState();
  if (!isObject(raw) || raw.schemaVersion !== 1 || !isObject(raw.approved) || !Array.isArray(raw.pending) ||
      !Array.isArray(raw.approved.abilities) || !Array.isArray(raw.approved.moves) || !isObject(raw.receipts) || !Array.isArray(raw.customMoveEffectsApplied) ||
      raw.pending.length > MAX_STATE_ITEMS || raw.approved.abilities.length > MAX_STATE_ITEMS || raw.approved.moves.length > MAX_STATE_ITEMS) {
    throw Object.assign(new Error('自定义内容状态格式无效。'),{code:'INVALID_CUSTOM_CONTENT_STATE'});
  }
  return raw;
}

function clone(value) { return JSON.parse(JSON.stringify(value)); }

function stateStatus(state, config) {
  return {
    enabled:config.enabled,
    abilitiesEnabled:config.enabled,
    customMovesEnabled:config.enabled && config.customMoves.enabled,
    effectsEnabled:config.enabled && config.customMoves.enabled && config.customMoves.effectsEnabled
  };
}

function propose(state, type, proposal, context = {}) {
  const config = normalizeConfig(context.config);
  if (!config) return fail('INVALID_CONFIG');
  const status = stateStatus(state,config);
  if (type === 'ability' && !status.abilitiesEnabled || type === 'move' && !status.customMovesEnabled) return fail('DISABLED');
  if (!isObject(proposal) || !['model','player'].includes(proposal.proposedBy)) return fail('INVALID_PROPOSER');
  const candidate = {...proposal};
  const validation = type === 'ability' ? validateAbility(candidate,config) : validateMove(candidate,config);
  if (!validation.ok) return validation;
  if (type === 'move' && validation.value.effect.kind !== 'none' && !status.effectsEnabled) return fail('EFFECTS_DISABLED');
  const current = cleanState(state);
  if (current.pending.some(row => row.type === type && (row.proposal.id === candidate.id || row.proposalHash === proposalHash(candidate,type)))) return fail('DUPLICATE_PROPOSAL');
  const proposalId = type.slice(0,1)+'-'+candidate.id;
  if (current.receipts[proposalId]) return fail('DUPLICATE_PROPOSAL');
  if (current.pending.length >= config.maxPending) return fail('PENDING_LIMIT');
  const row = {proposalId,type,proposedBy:proposal.proposedBy,proposalHash:proposalHash(candidate,type),proposal:validation.value};
  const next = clone(current);
  next.pending.push(row);
  return {ok:true,reason:'PENDING_REVIEW',state:next,proposal:row};
}

function proposalHash(proposal, type) {
  const keys = type === 'ability' ? ['id','name','description','rating'] : ['id','name','type','category','description','power','accuracy','maxPp','priority','criticalHitStage','effect'];
  return require('node:crypto').createHash('sha256').update(JSON.stringify(keys.map(key => proposal[key]))).digest('hex');
}

function findProposal(state, proposalId) {
  const current = cleanState(state);
  return {current,row:current.pending.find(row => row.proposalId === proposalId)};
}

// Deterministic code, not the model, decides approval. Proposer cannot approve itself.
function approve(state, proposalId, context = {}) {
  const config = normalizeConfig(context.config);
  if (!config) return fail('INVALID_CONFIG');
  if (context.approvedBy !== 'code') return fail('UNAUTHORIZED_APPROVER');
  const {current,row} = findProposal(state,proposalId);
  if (!row) return fail('UNKNOWN_PROPOSAL');
  const status = stateStatus(state,config);
  if (row.type === 'ability' && !status.abilitiesEnabled || row.type === 'move' && !status.customMovesEnabled) return fail('DISABLED');
  const validated = row.type === 'ability' ? validateAbility(row.proposal,config) : validateMove(row.proposal,config);
  if (!validated.ok) return fail('INVALID_CONTENT',validated.errors);
  if (row.type === 'move' && validated.value.effect.kind !== 'none' && !status.effectsEnabled) return fail('EFFECTS_DISABLED');
  const approvedKey = row.type === 'ability' ? 'abilities' : 'moves';
  if (current.approved[approvedKey].some(entry => entry.id === row.proposal.id)) return fail('ALREADY_APPROVED');
  if (current.approved[approvedKey].length >= config.maxApprovedPerType) return fail('APPROVED_LIMIT');
  const next = clone(current);
  next.pending = next.pending.filter(entry => entry.proposalId !== proposalId);
  next.approved[approvedKey].push({...validated.value,approvedBy:'code',proposalId:row.proposalId});
  next.receipts[proposalId] = {status:'approved',contentId:row.proposal.id};
  return {ok:true,reason:'APPROVED',state:next,proposalId,content:next.approved[approvedKey].at(-1)};
}

function reject(state, proposalId, context = {}) {
  const config = normalizeConfig(context.config);
  if (!config) return fail('INVALID_CONFIG');
  if (context.approvedBy !== 'code') return fail('UNAUTHORIZED_APPROVER');
  const {current,row} = findProposal(state,proposalId);
  if (!row) return fail('UNKNOWN_PROPOSAL');
  const next = clone(current);
  next.pending = next.pending.filter(entry => entry.proposalId !== proposalId);
  next.receipts[proposalId] = {status:'rejected'};
  return {ok:true,reason:'REJECTED',state:next,proposalId};
}

function isApproved(state, type, id) {
  if (!ID.test(id || '')) return false;
  return cleanState(state).approved[type === 'ability' ? 'abilities' : 'moves'].some(entry => entry.id === id);
}

function battleEffect(state, moveId, context = {}) {
  const config = normalizeConfig(context.config);
  if (!config) return fail('INVALID_CONFIG');
  if (!config.enabled || !config.customMoves.enabled || !config.customMoves.effectsEnabled) return fail('EFFECTS_DISABLED');
  if (!isApproved(state,'move',moveId)) return fail('UNAPPROVED_MOVE');
  const current = cleanState(state);
  const move = current.approved.moves.find(entry => entry.id === moveId);
  const {approvedBy,proposalId,...proposal} = move;
  const validated = validateMove(proposal,config);
  if (!validated.ok) return fail('ILLEGAL_EFFECT',validated.errors);
  if (validated.value.effect.kind === 'none') return {ok:true,reason:'TEXT_ONLY',state:current,effect:{kind:'none'}};
  if (typeof context.gameId !== 'string' || !context.gameId || context.gameId.length > 256 ||
      typeof context.eventId !== 'string' || !/^battle:[A-Za-z0-9_-]{1,128}:round:[1-9][0-9]{0,9}$/.test(context.eventId) ||
      current.gameId !== undefined && current.gameId !== context.gameId ||
      current.eventId !== undefined && current.eventId !== context.eventId ||
      current.customMoveEffectsApplied.some(row=>row.gameId===context.gameId && row.eventId===context.eventId)) return fail('STALE_EVENT');
  const next = clone(current);
  next.gameId=context.gameId;next.eventId=context.eventId;
  next.customMoveEffectsApplied.push({gameId:context.gameId,eventId:context.eventId,moveId});
  return {ok:true,reason:'EFFECT_ELIGIBLE',state:next,effect:validated.value.effect};
}

function parseJsonObject(value) {
  if (isObject(value)) return value;
  if (typeof value !== 'string') throw new Error('INVALID_JSON');
  const raw = value.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
  if (raw.length > 12000) throw new Error('JSON_TOO_LARGE');
  const parsed = JSON.parse(raw);
  if (!isObject(parsed)) throw new Error('INVALID_JSON');
  return parsed;
}

function makePrompt(kind, payload) {
  const short = {kind,...payload};
  const encoded = JSON.stringify(short);
  if (encoded.length > 4000) throw new Error('PROMPT_TOO_LONG');
  return '你是宝可梦同人文本助手，不是规则引擎。只输出一个JSON对象，禁止Markdown、工具调用、HTML、状态字段。'+
    (kind === 'ability' ? '字段仅id,name,description(不超过80字),rating(1到5整数)，不要输出proposedBy。' :
     kind === 'move' ? '字段仅id,name,type,category(physical/special/status),description(不超过100字),power(0到120整数),accuracy(50到100整数),maxPp(5到20整数),priority(-3到3整数),criticalHitStage(0到2整数),effect:{kind:"none"}，不要输出proposedBy。不得增加其他效果。' :
     '字段仅text(不超过300字的中文台词)。')+'输入：'+encoded;
}

async function runTaskInterface(T, request = {}) {
  if (!T || !T.__customContentDshtEnabled) return {ok:false,reason:'DISABLED',text:''};
  const kind = ['ability','move','dialogue'].includes(request.kind) ? request.kind : 'dialogue';
  const timeoutMs = request.timeoutMs === undefined ? 4000 : request.timeoutMs;
  if (!Number.isInteger(timeoutMs) || timeoutMs < 100 || timeoutMs > 10000) return {ok:false,reason:'INVALID_TIMEOUT',text:''};
  let prompt;
  try {prompt = makePrompt(kind,isObject(request.payload) ? request.payload : {});} catch (error) {return {ok:false,reason:error.message,text:''};}
  const fallback = () => {
    try {
      const value = request.fallback?.();
      const result = isObject(value) ? value.text : value;
      const max = request.maxChars === undefined ? 600 : request.maxChars;
      return {ok:true,reason:'FALLBACK',text:typeof result === 'string' && [...result].length <= max ? result : '',source:'fallback'};
    } catch {return {ok:true,reason:'FALLBACK',text:'',source:'fallback'};}
  };
  if (typeof T.runTask !== 'function') return fallback();
  let dispose;
  try {
    let member = request.member === undefined ? 'custom-content-'+kind : request.member;
    if (request.member === undefined && typeof T.member === 'function') {
      dispose = T.member({name:'custom-content-'+kind,system:'只输出符合要求的短JSON文本，不修改任何游戏状态。',tools:[]});
      member = typeof dispose === 'string' ? dispose : 'custom-content-'+kind;
    }
    if (typeof member !== 'string' || !member) return fallback();
    const controller = new AbortController();
    let result, timer;
    try {
      const abort = new Promise((_, reject) => {
        timer = setTimeout(() => { controller.abort(); reject(Object.assign(new Error('TIMEOUT'),{code:'TIMEOUT'})); }, timeoutMs);
        timer.unref?.();
      });
      result = await Promise.race([T.runTask({gameId:request.gameId,member,prompt,tools:[],signal:controller.signal}), abort]);
    } finally {clearTimeout(timer);}
    const parsed = parseJsonObject(result?.text ?? result);
    if (kind === 'dialogue') {
      if (typeof parsed.text !== 'string' || !parsed.text.trim() || [...parsed.text].length > (request.maxChars || 600) || /[<>\u0000-\u001f]/.test(parsed.text)) throw new Error('INVALID_DIALOGUE');
      return {ok:true,reason:'GENERATED',text:parsed.text.trim(),source:'model',json:parsed};
    }
    const config = normalizeConfig(request.config);
    if (!config) throw new Error('INVALID_CONFIG');
    const proposedBy = request.proposedBy || 'model';
    const validated = kind === 'ability' ? validateAbility(parsed,config) : validateMove({...parsed,proposedBy},config);
    if (!validated.ok || kind === 'move' && validated.value.effect.kind !== 'none') throw new Error('INVALID_GENERATED_CONTENT');
    const proposal = {...validated.value,proposedBy};
    return {ok:true,reason:'GENERATED',text:JSON.stringify(proposal),source:'model',json:proposal,proposal};
  } catch {return fallback();}
  finally {if (typeof dispose === 'function') dispose();}
}

module.exports = {DEFAULT_CONFIG,TYPES,CATEGORIES,TARGETS,STATUSES,EFFECT_KINDS,STATS,normalizeConfig,validateAbility,validateMove,validateMoveEffect,
  createState,cleanState,stateStatus,propose,approve,reject,isApproved,battleEffect,parseJsonObject,makePrompt,runTaskInterface};
