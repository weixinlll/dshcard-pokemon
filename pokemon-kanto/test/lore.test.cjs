'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {lookup, attachLoreTool, kinds} = require('../lore.cjs');
const guests = require('../gen3-guest-species.cjs');

const plugin = path.resolve(__dirname, '..');
const index = JSON.parse(fs.readFileSync(path.join(plugin, 'lore-index.json'), 'utf8'));

test('index contains all four offline payloads without resident prompt bodies', () => {
  assert.deepEqual(Object.keys(kinds).sort(), ['event','item','location','move','person','quest','species']);
  assert.equal(index.counts.species, 386 + guests.data.species.length);
  assert.equal(index.counts.move, 354);
  assert.ok(index.counts.item >= 269);
  assert.ok(index.counts.person >= 259);
  for (const row of index.rows) assert.equal(typeof row.content, 'undefined');
  for (const [kind, file] of Object.entries(index.files)) {
    const rows = JSON.parse(fs.readFileSync(path.join(plugin, file), 'utf8'));
    assert.equal(rows.length, index.counts[kind]);
  }
});

test('reads Pikachu, Psyduck and Mewtwo by exact title, alias and number', async () => {
  for (const [query, name, id] of [['皮卡丘','皮卡丘',25], ['Psyduck','可达鸭',54], ['超梦','超梦',150], ['#0025','皮卡丘',25]]) {
    const result = await lookup({action:'read', query, kind:'species'});
    assert.equal(result.status, 'found');
    assert.equal(result.results.length, 1);
    assert.match(result.results[0].content, new RegExp(`编号：#${String(id).padStart(4, '0')}；中文名：${name}`));
  }
});

test('person entries show names, dialogue profiles and campaign teams', async () => {
  for (const name of ['小霞','小智']) {
    const result = await lookup({action:'read', query:name, kind:'person'});
    assert.equal(result.status, 'found');
    const content = result.results[0].content;
    assert.equal(result.results[0].title,name);
    assert.match(content, name === '小霞' ? /【标准阵容】/ : /【大会阵容】/);
    assert.match(content, /以本局 MVU 为准/);
  }
  const misty = await lookup({action:'read', query:'misty'});
  assert.match(misty.results[0].content, /海星星（#0120）/);
  assert.match(misty.results[0].content, /可达鸭/);
  const ash = await lookup({action:'read', query:'本局改编 小智'});
  assert.match(ash.results[0].content, /【大会阵容】/);
});

test('reads items and numbered moves', async () => {
  for (const [query, name] of [['大师球','大师球'], ['电气球','电气球']]) {
    const result = await lookup({action:'read', query, kind:'item'});
    assert.equal(result.status, 'found');
    assert.match(result.results[0].content, new RegExp(`道具：${name}`));
  }
  const move = await lookup({action:'read', query:'电击', kind:'move'});
  assert.equal(move.status, 'found');
  assert.match(move.results[0].content, /编号：#084/);
  assert.match(move.results[0].content, /威力：40/);
});

test('ambiguous names and numbers return candidates, not an arbitrary body', async () => {
  for (const [query, kind] of [['#1',undefined], ['妈妈','person'], ['竹兰','person']]) {
    const result = await lookup({action:'read', query, kind});
    assert.equal(result.status, 'ambiguous', `${query}/${kind}`);
    assert.ok(result.total >= 2);
    assert.ok(result.results.every(row => row.title && !row.content));
  }
  const exactSpecies = await lookup({action:'read', query:'#1', kind:'species'});
  assert.equal(exactSpecies.status, 'found');
  assert.equal(exactSpecies.results[0].title, '图鉴｜妙蛙种子');
  const exactMove = await lookup({action:'read', query:'#1', kind:'move'});
  assert.equal(exactMove.status, 'found');
  assert.equal(exactMove.results[0].title, '招式｜拍击');
  const green = await lookup({action:'read', query:'青绿', kind:'person'});
  assert.equal(green.status, 'found');
  assert.equal(green.results[0].title, '青绿');
  const red=await lookup({action:'read',query:'赤红（特别篇）',kind:'person'});
  assert.equal(red.status,'found');
  assert.equal(red.results[0].id,'person:red');
  assert.equal(red.results[0].title,'赤红');
  assert.doesNotMatch(red.results[0].content,/特别篇/);
  const ferry = await lookup({action:'read', query:'摆渡人·阿绘'});
  assert.equal(ferry.status, 'found');
});

test('search/list are filtered, paginated and return no body', async () => {
  const search = await lookup({action:'search', query:'皮卡', kind:'species'});
  assert.equal(search.status, 'found');
  assert.ok(search.total >= 1);
  assert.equal(search.results[0].title, '图鉴｜皮卡丘');
  assert.equal(search.results[0].content, undefined);
  const list = await lookup({action:'list', kind:'person', page:2});
  assert.equal(list.page, 2);
  assert.equal(list.results.length, 16);
  assert.equal(list.total, index.counts.person);
  assert.ok(list.results.every(row => !row.content));
  const body = await lookup({action:'search', query:'皮卡丘', kind:'person'});
  assert.equal(body.status, 'found');
  assert.ok(body.results.some(row => row.title === '小智'));
  const missing = await lookup({action:'search', query:'不存在的资料xyz'});
  assert.equal(missing.status, 'missing');
});

test('invalid arguments and aborts fail before reading a payload', async () => {
  await assert.rejects(lookup({action:'read', query:'皮卡丘', kind:'ability'}), /kind/);
  await assert.rejects(lookup({action:'read', query:''}), /查询/);
  await assert.rejects(lookup({action:'list', page:0}), /页码/);
  await assert.rejects(lookup({action:'unknown', query:'皮卡丘'}), /action/);
  const controller = new AbortController();
  controller.abort();
  await assert.rejects(lookup({query:'皮卡丘'}, controller.signal), {name:'AbortError'});
});

test('DSHT tool registration uses the CJS runtime and serializes lookup output', async () => {
  let definition;
  const remove = attachLoreTool({tavern:{registerTool(value) { definition = value; return () => {}; }}});
  assert.equal(definition.name, 'kanto_lookup_lore');
  assert.equal(typeof definition.execute, 'function');
  const result = await definition.execute({action:'read', query:'皮卡丘'}, {agent:{session:{id:'game-1'}}});
  assert.equal(JSON.parse(result).status, 'found');
  await assert.rejects(definition.execute({action:'read', query:'皮卡丘'}, {agent:{}}), /游玩会话/);
  assert.equal(remove, undefined);
  const call = async args=>JSON.parse(await definition.execute(args,{agent:{session:{id:'game-1'}}}));
  const local=await call({action:'list',kind:'quest',location:'大木研究所'});
  const quest=local.results.find(row=>row.id==='quest:oak-field-notes');
  assert.equal(quest.actor,'大木博士');
  assert.match((await call({query:quest.id})).results[0].content,/观察册/);
  const event=await call({query:'cynthia-between-the-lines',kind:'event'});
  assert.equal(event.results[0].title,'剧情｜合上笔记以后');
  assert.equal((await call({action:'list',kind:'event',location:'sevii-seven',focusIds:['cynthia-between-the-lines']})).results.some(row=>row.id===event.results[0].id),true);
});
