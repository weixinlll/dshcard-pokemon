'use strict';

const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {Dex, catalog} = require('../engine.cjs');
const {profiles} = require('./canonical-profiles.cjs');

const ROOT = path.resolve(__dirname, '..');
const DATA = path.join(ROOT, 'public', 'data');
const OUT = path.join(ROOT, 'lore');
const read = name => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8').replace(/^\uFEFF/, ''));
const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim();
const slug = value => clean(value).replace(/[<>]/g, '').slice(0, 100);
const kinds = {species: '图鉴', move: '招式', item: '道具', person: '人物'};
const names = read('locales.json');
const species = new Map(catalog.species.map(row => [row.id, row]));
const locations = new Map(read('map.json').map(row => [row.id, row.name]));
const place = id => locations.get(id) || id || '资料未收录';
const unique = values => [...new Set((values || []).filter(Boolean))];
const entries = [];
function add(kind, title, options = {}) {
  const entry = {
    id: `${kind}:${options.id || title}`, kind, title,
    aliases: unique(options.aliases || []), summary: clean(options.summary || options.description || ''),
    places: options.places,
    data: options.data || {}, content: kind==='person'?options.content.trim():clean(options.content || options.description || ''),
    sources: unique(options.sources || []),
  };
  entries.push(entry);
  return entry;
}
function ref(row, count) {
  return {file: row.file, count: count || 1};
}
const sourceCache = new Map();
function refs(...rows) {
  for (const row of rows) {
    if (!row) continue;
    const file = Array.isArray(row) ? row[0] : row.file;
    if (!file || sourceCache.has(file)) continue;
    sourceCache.set(file, read(file));
  }
  return [...sourceCache.keys()].filter(file => rows.some(row => (Array.isArray(row) ? row[0] : row.file) === file)).map(file => ref({file}));
}

const locale = names;
const evolutions = read('frlg-evolutions.json');
const national = read('frlg-national-dex.json');
const encounters = read('frlg-encounters.json');
const held = read('frlg-held-items.json').species;
const guests = require('../gen3-guest-species.cjs');
const compatibility = read('frlg-machine-compatibility.json');
const eggMoves = read('classic-egg-moves.json');
const locationRows = read('map.json');
const scenes = require('../scenes.cjs');
const specials = require('../special-encounters.cjs');
const bossProfiles = require('../boss-profiles.cjs');
const bosses = bossProfiles.definitions();
const rematches = require('../league-rematches.cjs');
const executiveIds = { 'trainer-archer':'apollo', ariana:'athena', proton:'lance_rocket', petrel:'lambda', rival:'champion' };
const characterSets = require('../character-battle-profiles.json');
const campaign = read('kanto-campaign.json');
const trainers = read('trainers.json');
const cast = read('stage-cast.json').characters;
const typeZh = name => locale.types?.[name] || name;
const abilityZh = id => locale.abilities?.[Dex.toID(id)] || id;
const moveZh = id => catalog.moves[id]?.name || locale.moves?.[id] || id;
const speciesName = id => species.get(Number(id))?.name || `#${id}`;
const monList = ids => ids?.length ? ids.map(id => `${speciesName(id)}（#${String(id).padStart(4, '0')}）`).join('、') : '资料未收录';
const evolutionText = {
  EVO_LEVEL: row => `等级达到${row.param || '条件等级'}`,
  EVO_ITEM: row => `使用${itemZh(row.param)}`,
  EVO_TRADE: () => '通信交换',
  EVO_FRIENDSHIP_DAY: () => '亲密度足够且在白天升级',
  EVO_FRIENDSHIP_NIGHT: () => '亲密度足够且在夜晚升级',
  EVO_FRIENDSHIP: () => '亲密度足够后升级',
  EVO_LEVEL_DAY: () => `白天达到${row.param || '条件等级'}级`,
  EVO_LEVEL_NIGHT: () => `夜晚达到${row.param || '条件等级'}级`,
  EVO_LEVEL_DUSK: () => `黄昏达到${row.param || '条件等级'}级`,
  EVO_LEVEL_RAIN: () => `雨天达到${row.param || '条件等级'}级`,
};
const itemZh = id => itemNameMap.get(id) || id;
const itemNameMap = new Map();
const itemEntries = [...read('items.json'), ...read('field-items.json'), ...read('special-balls.json'), ...read('tmhm.json').filter(row => row.id !== 'hm08')];
for (const row of itemEntries) itemNameMap.set(row.id, row.name || row.nameZh || row.id);
const auditItems = read('gen3-item-audit.json').items;
for (const row of auditItems) if (!itemNameMap.has(row.id)) {
  const display = read('frlg-stage-item-catalog.json').items.find(item => item.gameplayItemId === row.id);
  itemNameMap.set(row.id, display?.name || row.id);
}

// 391 species, including the five trainer-only Gen IV guest species.
const habitat = new Map();
for (const [nodeId, versions] of Object.entries(encounters.nodes)) for (const version of Object.values(versions)) {
  for (const [method, pool] of Object.entries(version.pools || {})) for (const slot of pool.slots || []) {
    const rows = habitat.get(slot.id) || [];
    rows.push({node: nodeId, method, levels: [slot.minLevel, slot.maxLevel], rate: pool.rate, version: version === versions.firered ? '火红' : '叶绿'});
    habitat.set(slot.id, rows);
  }
}
const sceneBySpecies = new Map();
for (const [key, row] of Object.entries(scenes)) if (row?.speciesId) {
  const rows = sceneBySpecies.get(row.speciesId) || [];
  rows.push({scene: key, name: row.name, level: row.level});
  sceneBySpecies.set(row.speciesId, rows);
}
for (const s of catalog.species) {
  const dex = Dex.species.get(s.key);
  const nationalRow = Object.values(national.species).find(row => row.id === s.id);
  const learn = Dex.species.getLearnsetData(s.id).learnset || {};
  const levelMoves = national.levelMoves?.[s.id] || [];
  const sources = [];
  if (levelMoves.length) sources.push(`升级：${levelMoves.map(row => `Lv.${row.level} ${moveZh(row.move)}`).join('、')}`);
  const machine = read('tmhm.json').filter(row => row.learners?.includes(s.id));
  if (machine.length) sources.push(`招式学习器／秘传机：${machine.map(row => `${row.kind === 'hm' ? 'HM' : 'TM'}${String(row.number).padStart(2, '0')} ${moveZh(row.move)}`).join('、')}`);
  const tutors = Object.entries(learn).flatMap(([id, rows]) => rows.filter(row => String(row).startsWith('3T')).map(() => id));
  if (tutors.length) sources.push(`第三代招式教学：${unique(tutors).map(moveZh).join('、')}`);
  const eggs = [...(eggMoves[s.id] || [])];
  for (const [id, rows] of Object.entries(learn)) if (rows.some(row => String(row).startsWith('3E'))) eggs.push(id);
  if (eggs.length) sources.push(`蛋招式：${unique(eggs).map(moveZh).join('、')}`);
  const events = Object.entries(learn).flatMap(([id, rows]) => rows.filter(row => String(row).startsWith('3S')).map(() => id));
  if (events.length) sources.push(`第三代特殊来源：${unique(events).map(moveZh).join('、')}`);
  const guest = guests.byId.get(s.id);
  if (guest) {
    const groups = {};
    for (const [id, rows] of Object.entries(guest.moveSources || {})) for (const source of rows) (groups[source.replace(/[0-9]+$/, m => m === '0' ? '' : '')] ??= []).push(moveZh(id));
    for (const [source, ids] of Object.entries(groups)) sources.push(`${source}：${unique(ids).join('、')}`);
  }
  const evoRows = evolutions.evolutions[s.id] || [];
  const evo = evoRows.map(row => ({to: row.target, name: speciesName(row.target), condition: evolutionText[row.method]?.(row) || row.method}));
  const habitatRows = habitat.get(s.id) || [];
  const sceneRows = sceneBySpecies.get(s.id) || [];
  const wildText = habitatRows.length ? habitatRows.map(row => `${place(row.node)}（${row.method}，Lv.${row.levels[0]}${row.levels[0] === row.levels[1] ? '' : '–' + row.levels[1]}）`).join('、') : '资料未收录';
  const heldRow = held[String(s.id - 1)];
  const guestAppearance = guests.appearances?.find(row => row.speciesId === s.id);
  const english = s.english;
  const title = `图鉴｜${s.name}`;
  const alias = [s.name, english, `#${String(s.id).padStart(4, '0')}`, `#${s.id}`, `全国图鉴${s.id}`, ...(guestAppearance ? [guestAppearance.name] : [])];
  const stats = Object.entries(s.stats).map(([key, value]) => `${{hp:'HP',atk:'攻击',def:'防御',spa:'特攻',spd:'特防',spe:'速度'}[key]}${value}`).join('／');
  const content = [
    `编号：#${String(s.id).padStart(4, '0')}；中文名：${s.name}；日文名：资料未收录；英文名：${english}。`,
    `属性：${s.types.map(typeZh).join('／')}；特性：${s.abilities.map(abilityZh).join('／')}；种族值：${stats}。`,
    `身高：${s.heightMeters ?? '资料未收录'}米；体重：${dex.weightkg ?? '资料未收录'}kg；蛋群：${dex.eggGroups?.join('／') || '资料未收录'}；捕获度：${locale.catchRates?.[s.id] ?? nationalRow?.catchRate ?? '资料未收录'}。`,
    `进化：${evo.length ? evo.map(row => `${row.name}（#${String(row.to).padStart(4, '0')}，${row.condition}）`).join('；') : '资料未收录／无已收录进化'}。`,
    `野生栖息地：${wildText}。${sceneRows.length ? `本局固定剧情遭遇：${sceneRows.map(row => `${row.name}（${place(row.scene)}，Lv.${row.level}）`).join('、')}。` : ''}`,
    `野生携带物（火红叶绿源码，常见／稀有）：${heldRow ? `${itemZh(Dex.toID(heldRow.common))}／${itemZh(Dex.toID(heldRow.rare))}` : '资料未收录'}。`,
    `原创角色队伍／训练家信息：${s.trainerOnly ? `客串训练家专用；来源 ${guests.data.source.project}@${guests.data.source.revision.slice(0, 12)}；原作完整队伍资料未收录。` : '资料未收录；不可把野生携带物或本局对手配置当作原作训练家持有物。'}`,
    `招式学习来源（本作第三世代适配）：${sources.length ? sources.join('。') : '资料未收录'}。`,
    '数值规则以本插件MVU与第三世代结算为准；图鉴条目不直接改变当前队伍。',
  ].join('\n');
  add('species', title, {id: String(s.id), aliases: alias, summary: `${s.name}｜${s.types.map(typeZh).join('／')}｜${s.abilities.map(abilityZh).join('／')}｜#${s.id}`, content,
    data: {number: s.id, names: {zh: s.name, ja: null, en: english}, types: s.types.map(typeZh), stats: s.stats, abilities: s.abilities.map(abilityZh), catchRate: locale.catchRates?.[s.id] ?? nationalRow?.catchRate ?? null,
      evolution: evo, habitats: habitatRows.map(row => place(row.node)), heldItems: heldRow ? [heldRow.common, heldRow.rare].filter(id => id !== 'NONE').map(id => itemZh(Dex.toID(id))) : [], learnsetSources: sources},
    sources: ['public/data/locales.json', 'public/data/frlg-national-dex.json', 'public/data/frlg-evolutions.json', 'public/data/frlg-encounters.json', 'public/data/frlg-held-items.json', 'public/data/tmhm.json', 'public/data/classic-egg-moves.json', 'vendor/showdown/data/learnsets.js', ...(guest ? ['public/data/gen3-guest-species.json'] : [])]});
}

// All 354 numbered moves, including Struggle (which has no learnset entry).
for (const move of Object.values(catalog.moves).sort((a, b) => a.number - b.number)) {
  const learners = catalog.species.filter(row => row.moves.includes(move.id));
  const tm = read('tmhm.json').find(row => row.move === move.id);
  const content = [
    `编号：#${String(move.number).padStart(3, '0')}；中文名：${move.name}；日文名：资料未收录；英文名：${move.english}；属性：${typeZh(move.type)}；分类：${{Physical:'物理',Special:'特殊',Status:'变化'}[move.category] || move.category}。`,
    `威力：${move.power || 0}；命中：${move.accuracy === true ? '必中' : move.accuracy ?? '资料未收录'}；PP：${move.pp}；优先度：${move.priority}；世代：${move.generation}。`,
    `说明：${move.description || '资料未收录'}。`,
    `学习来源摘要：${learners.length}个本作目录物种的可学习集合包含此招式${tm ? `；对应${tm.kind.toUpperCase()}${String(tm.number).padStart(2, '0')}` : ''}。完整兼容表以物种条目与本地frlg-machine-compatibility.json为准。`,
    '实际威力、命中、PP与规则以本插件MVU和战斗结算为准。',
  ].join('\n');
  add('move', `招式｜${move.name}`, {id: move.id, aliases: [move.name, move.english, move.id, `#${move.number}`, `#${String(move.number).padStart(3, '0')}`], summary: `${move.name}｜${typeZh(move.type)}｜威力${move.power || 0}｜#${move.number}`, content,
    data: {number: move.number, names: {zh: move.name, ja: null, en: move.english}, type: typeZh(move.type), power: move.power || 0, accuracy: move.accuracy, pp: move.pp, category: move.category, priority: move.priority, generation: move.generation, description: move.description, machine: tm?.id || null, learnerCount: learners.length},
    sources: ['public/data/locales.json', 'vendor/showdown/data/moves.js', 'public/data/tmhm.json', 'public/data/frlg-machine-compatibility.json']});
}

// All gameplay-indexed items, plus source-indexed FRLG items that are display-only.
const stageItemRows = read('frlg-stage-item-catalog.json').items;
const stageByGameplay = new Map(stageItemRows.map(row => [row.gameplayItemId || row.id, row]));
const gameplay = new Map(itemEntries.map(row => [row.id, {...row, ...(stageByGameplay.get(row.id) || {})}]));
for (const row of auditItems) if (!gameplay.has(row.id) && !['POCKET_KEY_ITEMS', 'POCKET_TM_CASE'].includes(row.sourcePocket)) {
  const display = stageByGameplay.get(row.id) || stageItemRows.find(item => Dex.toID(item.name) === row.id);
  gameplay.set(row.id, {id: row.id, name: display?.name || itemNameMap.get(row.id) || row.id, category: row.heldAdapter ? 'held' : 'field', description: row.note, sourcePocket: row.sourcePocket, displayOnly: !row.gameplayAudit?.implemented});
}
for (const row of gameplay.values()) {
  const display = stageByGameplay.get(row.id);
  const tm = row.kind ? row : null;
  const content = [
    `道具：${row.name}；英文／源码名：${display?.english || row.english || row.moveName || row.id}；ID：${row.id}。`,
    `分类：${row.category || (tm ? '招式学习器' : '资料未收录')}；口袋：${row.sourcePocket || '资料未收录'}；价格：${row.sourcePrice ?? row.price ?? '资料未收录'}。`,
    `本作说明：${row.description || row.note || '资料未收录'}。`,
    tm ? `教授招式：${moveZh(row.move)}；兼容物种以本地第三代兼容表为准。` : '',
    row.displayOnly ? '本地仅收录源码展示资料，不代表当前背包可直接使用。' : '',
    '道具效果与可获得性以本插件当前规则和MVU为准。',
  ].filter(Boolean).join('\n');
  add('item', `道具｜${row.name}`, {id: row.id, aliases: unique([row.name, row.id, display?.id, display?.english, ...(display?.aliases || []), tm ? `TM${String(row.number).padStart(2, '0')}` : null, tm?.moveName]), summary: `${row.name}｜${row.category || '道具'}｜${row.id}`, content,
    data: {id: row.id, name: row.name, category: row.category || (tm ? 'machine' : null), pocket: row.sourcePocket || null, price: row.sourcePrice ?? row.price ?? null, description: row.description || row.note || null, displayOnly: Boolean(row.displayOnly), move: tm?.move || null},
    sources: ['public/data/items.json', 'public/data/field-items.json', 'public/data/special-balls.json', 'public/data/tmhm.json', 'public/data/gen3-item-audit.json', 'public/data/frlg-stage-item-catalog.json']});
}

// People: union cast, trainers and every referenced character event, with stable identities.
const personById = new Map();
function resolvePerson(key, name) {
  const normalized = String(key || '');
  const direct = personById.get(normalized);
  if (direct) return direct;
  const row = cast.find(item => item.key === normalized || item.trainerId === normalized || item.name === name || item.aliases?.includes(name));
  const trainer = trainers.find(item => item.id === normalized || item.name === name);
  const id = row?.key || trainer?.id || normalized || name;
  const existing = personById.get(id);
  if (existing) return existing;
  const person = {id, key: row?.key || id, name: row?.name || trainer?.name || name || id, aliases: unique([...(row?.aliases || []), ...(trainer?.aliases || [])]), trainerIds: unique([row?.trainerId, trainer?.id]), role: row?.role || trainer?.role || '', cast: row, trainer};
  personById.set(id, person);
  return person;
}
for (const row of cast) resolvePerson(row.key, row.name);
for (const row of trainers) {
  if (![...personById.values()].some(person => person.trainerIds.includes(row.id))) resolvePerson(row.id, row.name);
}
const {roleTeam,localTeams,hasProgression}=require('../road-trainers.cjs');
const orangeBattleProfiles=require('../orange-route.cjs').battleProfiles();
const {bikerTeams}=require('../frlg-sevii-services.cjs');
for(const {name} of bikerTeams)resolvePerson(name,name);
const roadTeamsByName=new Map();
for(const row of localTeams()){
  resolvePerson(row.name,row.name);
  const entries=roadTeamsByName.get(row.name)||[];
  entries.push(row);
  roadTeamsByName.set(row.name,entries);
}
const sourceTrainerFile='frlg-key-item-services.json';
const sourceTrainerData=read(sourceTrainerFile);
const sourceTrainersByPerson=new Map();
for(const row of sourceTrainerData.rematches){
  const trainer=sourceTrainerData.trainers[row.base];
  const person=resolvePerson(row.base,trainer.name);
  const records=sourceTrainersByPerson.get(person.id)||[];
  records.push(row);
  sourceTrainersByPerson.set(person.id,records);
}
const eventFiles = ['character-encounters.json','character-city-events.json','character-personal-events.json','character-wardrobe-revisits.json','character-relationship-events.json','character-duel-quests.json','kanto-story-events.json','lillie-care-observation.json','cynthia-after-tea.json','nessa-after-camera.json','sevii-lorelei-followup.json','celebi-return-quest.json','legendary-quest-stories.json','mythical-quest-stories.json'];
const eventsByPerson = new Map();
for (const file of eventFiles) {
  const rows = read(file);
  for (const event of Array.isArray(rows) ? rows : Object.values(rows)) {
    const key = event.npcId || event.portraitId || event.contact?.npcId || event.speaker || event.cast;
    const name = event.npcName || event.speaker || event.contact?.npcName || event.name;
    if (!key && !name) continue;
    const person=resolvePerson(key,name);
    const records=eventsByPerson.get(person.id)||[];
    records.push({file,event});
    eventsByPerson.set(person.id,records);
  }
}
function eventSummary(event) {
  const node = place(event.node || event.location || event.encounterNode);
  const opening = clean(event.opening || event.description || event.stages?.[0]?.text || event.conversation?.focus || event.title);
  const relations = unique(event.stages?.flatMap(stage => stage.choices || []).map(choice => choice.relationship?.label).filter(Boolean));
  const requirements = event.requires ? `前置：${JSON.stringify(event.requires)}。` : event.gates ? `开放条件：${JSON.stringify(event.gates)}。` : '';
  return `${event.title}（${node}）：${opening}${requirements}${relations.length ? `可选关系结果：${relations.join('；')}。` : ''}`;
}
function stageTeam(ids, levels, label, source, sets) {
  return {label, status: '本局改编', source, members: (ids || []).map((id, index) => ({speciesId: id, name: speciesName(id), level: levels?.[index] ?? null, item: sets?.[String(id)]?.item || null, moves: sets?.[String(id)]?.moves || []}))};
}
const rosterTitles={
  'ash-friendship':'友谊对战','ash-tournament':'大会阵容','rocket-duo':'双人行动',
  'red-seventh-island':'七之岛阵容','nessa-harbor-afterglow':'港口友谊战','cynthia-sevii-reading':'七岛再会',
  'manga-green-tournament':'大会阵容','gary-final':'决赛阵容','diantha-island-rehearsal':'岛上排练',
  'marnie-fuchsia-quiet-call':'浅红市再会','karen-lavender-favorite-partner':'紫苑镇友谊战',
  'gary-route':'旅途阵容','brock-road':'旅途中再会','misty-road':'旅途中再会','erika-road':'旅途中再会','sabrina-road':'旅途中再会',
};
function rostersByKey(characterSets, key, person) {
  const explicit = {
    misty: ['misty-road'], brock: ['brock-road'], erika: ['erika-road'], sabrina: ['sabrina-road'],
    nessa: ['nessa-harbor-afterglow'], cynthia: ['cynthia-sevii-reading'], trainer_diantha: ['diantha-island-rehearsal'],
    trainer_marnie: ['marnie-fuchsia-quiet-call'], trainer_karen: ['karen-lavender-favorite-partner'],
  }[key] || [];
  if (key === 'ash') return Object.keys(characterSets.rosters).filter(rosterKey => rosterKey.startsWith('ash-'));
  if (key === 'rival' || key === 'green' || person.name === '小茂') return Object.keys(characterSets.rosters).filter(rosterKey => rosterKey.startsWith('gary-'));
  if (key === 'red') return ['red-seventh-island'];
  if (key === 'manga-green') return ['manga-green-tournament'];
  if (key === 'trainer-jessie' || key === 'jessie') return ['rocket-duo'];
  return explicit;
}
function characterStages(person) {
  const stages = [];
  const key = person.key;
  const addStage = (line, label, source, team) => {
    const old = stages.find(stage => stage.line === line && stage.label === label);
    if (old) { if (team) old.teams.push(team); return; }
    stages.push({line, label, source, teams: team ? [team] : [], events: []});
  };
  const original = profiles[key] || profiles[person.trainerIds.find(id => profiles[id])];
  if (original?.adaptation) {
    const adaptation = original.adaptation;
    addStage('本局原创', '人物底色与成长', 'lore/canonical-profiles.cjs');
    const stage = stages.at(-1);
    stage.essence = adaptation.essence || '资料未收录';
    stage.voice = adaptation.voice || '资料未收录';
    stage.motivation = adaptation.motivation || '资料未收录';
    stage.partnerNotes = adaptation.partnerNotes || '资料未收录';
    stage.arc = adaptation.arc || [];
  }
  const bossId = executiveIds[key];
  const characterBosses = bosses.filter(row=>row.id===bossId||row.name===person.name);
  const stagesByProgress=[['early','旅程初期'],['mid','3 枚徽章或队伍最高 Lv.22'],['late','6 枚徽章或队伍最高 Lv.40']];
  const asRoadTeam=(team,label)=>stageTeam(team.map(row=>row.speciesId),[],label,'road-trainers.cjs',
    Object.fromEntries(team.map(row=>[row.speciesId,row])));
  for(const {node,team} of roadTeamsByName.get(person.name)||[]){
    const progressive=hasProgression(person.name);
    const label=progressive?'练习阵容 · 旅程初期':place(node)+' · 当地练习';
    addStage('本局改编',label,'road-trainers.cjs',asRoadTeam(team,progressive?'标准 · '+place(node):'阵容'));
  }
  const trainerSource='public/data/'+sourceTrainerFile;
  for(const {base,node,stages:rematchStages} of sourceTrainersByPerson.get(person.id)||[]){
    const seen=new Set([base]);
    const publish=(id,label)=>{
      const {team}=sourceTrainerData.trainers[id];
      addStage('本局改编',place(node)+' · 寻呼再战',trainerSource,
        stageTeam(team.map(mon=>mon.speciesId),team.map(mon=>mon.level),label,trainerSource));
    };
    publish(base,'首次挑战');
    for(const id of rematchStages){
      if(id==='SKIP'||seen.has(id))continue;
      publish(id,'再战 '+seen.size);
      seen.add(id);
    }
  }
  for(const [progress,label] of stagesByProgress){
    const tiers=[['normal','标准'],['hard','挑战']];
    if(progress==='late')tiers.push(['expert','战术大师']);
    for(const [difficulty,tier] of tiers){
      const team=roleTeam(person.name,difficulty,progress);
      if(team)addStage('本局改编','练习阵容 · '+label,'road-trainers.cjs',asRoadTeam(team,tier));
    }
  }
  const seviiSource='public/data/frlg-sevii-services.json';
  for(const {name,team} of bikerTeams.filter(row=>row.name===person.name)){
    addStage('本局改编','三之岛 · 赶走暴走族',seviiSource,
      stageTeam(team.map(row=>row.speciesId),team.map(row=>row.level),'阵容',seviiSource,
        Object.fromEntries(team.map(row=>[row.speciesId,row]))));
  }
  const orangeSource='orange-route.cjs';
  for(const {title,teams} of orangeBattleProfiles.filter(row=>row.portraitId===key)){
    for(const {label,team,plan} of teams)addStage('本局改编',title,orangeSource,
      {...stageTeam(team.map(mon=>mon.speciesId),team.map(mon=>mon.level),label,orangeSource,
        Object.fromEntries(team.map(mon=>[mon.speciesId,{...mon,item:mon.heldItem}]))),plan});
  }
  for (const boss of characterBosses) {
    const prefix=boss.id==='rocket_viridian'?'据点战 · ':boss.id==='giovanni'?'道馆战 · ':'';
    const publish=(rows,label,branch,source,levels)=>addStage('本局改编',prefix+label+'阵容',source,
      stageTeam(rows.map(row=>row.speciesId),levels?rows.map(row=>row.level):[],branch,source,
        Object.fromEntries(rows.map(row=>[row.speciesId,{...row,item:row.heldItem}]))));
    const starters=boss.id==='champion'?[1,4,7]:[undefined];
    for(const starterId of starters){
      const branch=starterId?'你的首只伙伴为'+speciesName(starterId):'';
      for(const [tier,label] of [['original','标准'],['enhanced','强化'],['extreme','极难']]){
        const {team}=bossProfiles.build(boss.id,tier,{starterId});
        publish(team,label,branch||label,'boss-profiles.cjs',true);
      }
      publish(rematches.teamFor(boss.id,starterId),'冠军后再战',branch?'按队伍最高等级 · '+branch:'按队伍最高等级',
        'league-rematches.cjs',false);
    }
  }
  const rosterKeys = new Set(rostersByKey(characterSets, key, person));
  for (const [rosterKey, sets] of Object.entries(characterSets.rosters)) {
    if (!rosterKeys.has(rosterKey)) continue;
    const label=rosterTitles[rosterKey]||'旅途阵容';
    addStage('本局改编', label, 'character-battle-profiles.json', stageTeam(Object.keys(sets).map(Number), [], '伙伴', 'character-battle-profiles.json', sets));
  }
  for (const row of characterSets.ashFriendProgression || []) if (key === 'ash') addStage('本局改编', `友谊对战进度（至少${row.minBadges}徽章）`, 'character-battle-profiles.json', stageTeam(row.species, row.levels, `至少${row.minBadges}徽章`, 'character-battle-profiles.json', row.sets));
  for (const row of specials.definitions()) {
    if(row.id==='rocket-celadon'||!(row.trainer===person.name||row.trainer.includes(person.name)&&row.trainer.length<person.name.length+6))continue;
    const source='special-encounters.cjs';
    const matchup=[1,4,7].map(id=>specials.team({剧情:{初始御三家编号:id}},row.id));
    if(matchup.every(team=>team.at(-1).speciesId===matchup[0].at(-1).speciesId)){
      const team=matchup[0];
      addStage('本局改编',row.title,source,stageTeam(team.map(mon=>mon.speciesId),team.map(mon=>mon.level),'阵容',source));
      continue;
    }
    for(const [index,team] of matchup.entries())addStage('本局改编',row.title,source,stageTeam(team.map(mon=>mon.speciesId),
      team.map(mon=>mon.level),'你的首只伙伴为'+speciesName([1,4,7][index]),source));
  }
  const duel = read('character-duel-quests.json').find(row => row.npcId === person.key || row.npcName === person.name || person.trainerIds.includes(row.npcId));
  if (duel) addStage('本局改编', '角色委托对战', 'character-duel-quests.json', stageTeam(duel.duel.team, [], duel.title, 'character-duel-quests.json'));
  for (const round of campaign.tournament.rounds) if (round.trainer.includes(person.name) || round.portraitId === person.key) addStage('本局改编', `${round.label}大会赛`, 'kanto-campaign.json', stageTeam(round.species, round.levels, round.label, 'kanto-campaign.json'));
  for (const {event, file} of eventsByPerson.get(person.id)||[]) {
    const line = file.includes('relationship') || file.includes('personal') || original?.[key] ? '本局改编' : '本局剧情';
    addStage(line,'剧情与关系',file);
    const stage=stages.find(row=>row.line===line&&row.label==='剧情与关系');
    stage.events.push({id:event.id,title:event.title,location:place(event.node || event.location || event.encounterNode),summary:eventSummary(event),source:`public/data/${file}`});
  }
  if (!stages.length) addStage('资料未收录', '原作与本局', '无可靠本地来源');
  return stages;
}
const displayName=name=>name.replace(/[（(](?:特别篇|游戏|动画无印)[）)]/gu,'');
const suppressSourceLabel=text=>text.replace(/特别篇(?:的)?/gu,'');
const personGroups=new Map();
for (const person of personById.values()) {
  const name=person.key==='trainer-archer'?'阿波罗':displayName(person.name);
  const group=personGroups.get(name)||[];
  group.push(person);
  personGroups.set(name,group);
}
for (const [name,group] of personGroups) {
  const person=group.find(row=>row.name===name)||group[0];
  const original = profiles[person.key];
  const stages = group.flatMap(characterStages).filter(stage=>stage.essence||stage.teams.length||stage.events.length);
  const known=unique(group.flatMap(row=>Object.values(profiles[row.key]?.canonicalTeams||{}).flat()));
  const stageText = stages.map(stage => {
    const teams = stage.teams.map(team => {
      const levels=team.members.some(row=>row.level!=null)?`；等级：${team.members.map(row=>row.level??'未收录').join('／')}`:'';
      return `${team.label}：${monList(team.members.map(row=>row.speciesId))}${levels}${team.plan?`\n${team.plan}`:''}`;
    }).join('\n');
    const members = stage.teams.flatMap(team => team.members);
    const items = unique(members.map(row => row.item).filter(Boolean)).map(itemZh).join('、');
    const adaptationLines = [
      stage.essence ? `人物底色：${stage.essence}` : '',
      stage.voice ? `说话方式：${stage.voice}` : '',
      stage.motivation ? `此刻想要什么：${stage.motivation}` : '',
      stage.partnerNotes ? `与精灵相处：${stage.partnerNotes}` : '',
      stage.arc?.length ? `成长脉络：\n${stage.arc.map((line, i) => `${i + 1}. ${line}`).join('\n')}` : '',
    ].filter(Boolean).join('\n');
    return [`【${stage.label}】`,adaptationLines,items?`持有物：${items}。`:'',teams,
      ...stage.events.map(event=>`${event.summary} [${event.source}]`)].filter(Boolean).join('\n');
  }).join('\n\n');
  const lookupNames=unique(group.flatMap(row=>[row.name,row.key,...row.aliases,...row.trainerIds,...(profiles[row.key]?.names||[])]));
  const places=unique([
    ...(roadTeamsByName.get(name)||[]).map(row=>row.node),
    ...group.flatMap(row=>[
      ...(sourceTrainersByPerson.get(row.id)||[]).map(record=>record.node),
      ...(eventsByPerson.get(row.id)||[]).map(({event})=>event.node||event.location||event.encounterNode)
    ])
  ]).filter(node=>locations.has(node));
  const shownNames=unique(lookupNames.filter(alias=>/[\p{Script=Han}]/u.test(alias)).map(alias=>suppressSourceLabel(displayName(alias)).trim())).filter(alias=>alias!==name);
  const content = [
    `人物：${name}；身份：${person.role || '训练家'}。`,
    shownNames.length?`别名：${shownNames.join('、')}。`:'',
    known.length?`历来搭档：${known.join('、')}。`:'',
    stageText,
    '本局实际队伍以本局 MVU 为准。',
  ].filter(Boolean).map(suppressSourceLabel).join('\n\n');
  const summary = suppressSourceLabel(person.role||'人物');
  const sources = unique(['public/data/trainers.json','public/data/stage-cast.json','public/data/npc-portraits.json', ...(original ? ['lore/canonical-profiles.cjs'] : []), ...stages.flatMap(stage => [stage.source, ...stage.events.map(event => event.source)])]);
  const rosters=stages.filter(stage=>stage.teams.length).map(({label,teams})=>({
    label:suppressSourceLabel(label),
    teams:teams.map(({label,members,plan})=>({label:suppressSourceLabel(label),...(plan?{plan}:{}),members:members.map(({speciesId,name,level})=>({
      speciesId,name,...(level!=null?{level}:{})
    }))}))
  }));
  add('person', name, {id:person.id,aliases:[name,...lookupNames,...group.map(row=>'person:'+row.id),
    ...group.map(row=>'人物｜'+row.name),...(original?['本局改编 '+name]:[])],summary,content,sources,data:rosters,
    ...(places.length?{places}:{})});
}

// Stable metadata and per-kind lazy payloads. The runtime never embeds bodies.
entries.sort((a, b) => a.kind.localeCompare(b.kind) || a.title.localeCompare(b.title, 'zh'));
const rows = entries.map((entry, index) => ({index, id:entry.id, kind:entry.kind, title:entry.title, aliases:entry.aliases, summary:entry.summary, file:`lore/${entry.kind}.json`, sources:entry.sources, places:entry.places}));
const index = {format:'dsh-kanto-lore-index/1', counts:Object.fromEntries(Object.keys(kinds).map(kind => [kind, entries.filter(row => row.kind === kind).length])), total:entries.length, rows, files:Object.fromEntries(Object.keys(kinds).map(kind => [kind, `lore/${kind}.json`]))};
const check = process.argv.includes('--check');
function emit(file, value, indent = 2) {
  const text = JSON.stringify(value, null, indent) + '\n';
  if (!check) return fs.writeFileSync(file, text);
  if (fs.readFileSync(file, 'utf8') !== text) throw Error('Outdated lore file: ' + path.relative(ROOT, file));
}
emit(path.join(ROOT, 'lore-index.json'), index);
for (const kind of Object.keys(kinds)) {
  emit(path.join(OUT, `${kind}.json`), entries.filter(row => row.kind === kind).map(row => row.content));
}
emit(path.join(OUT, 'person-rosters.json'), Object.fromEntries(entries
  .filter(row=>row.kind==='person'&&row.data.length).map(row=>[row.id,row.data])), 0);
const manifestPath = path.join(OUT, 'manifest.json');
const generatedAt = check ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).generatedAt : new Date().toISOString();
const manifest = {format:'dsh-kanto-lore-manifest/1', generatedAt, counts:index.counts, total:entries.length, sourceHashes:Object.fromEntries([...sourceCache.keys()].sort().map(file => [file, createHash('sha256').update(fs.readFileSync(path.join(ROOT, file))).digest('hex')]))};
emit(manifestPath, manifest);
console.log(JSON.stringify({counts:index.counts,total:entries.length,indexBytes:fs.statSync(path.join(ROOT,'lore-index.json')).size}, null, 2));
