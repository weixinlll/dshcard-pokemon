'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const path = require('node:path');
const {KantoGame, catalog} = require('../engine.cjs');
const growth = require('../growth-mechanics.cjs');
const mvu = require('../mvu.cjs');
const {catchOdds, captureThreshold, resolveCapture, resolveRun} = require('../capture-escape-rules.cjs');

const legalEntry = (id = 1, moves = ['sleeppowder']) => ({id, moves});

function coldLoad(order) {
  const script = order === 'engine-first'
    ? "require('./engine.cjs');require('./growth-mechanics.cjs')"
    : "require('./growth-mechanics.cjs');require('./engine.cjs')";
  const result = spawnSync(process.execPath, ['-e', script], {cwd: path.resolve(__dirname, '..'), encoding: 'utf8'});
  assert.equal(result.status, 0, result.stderr);
}

function battleFixture({holder = false, participantHolder = false, foeId = 19} = {}) {
  const variables = mvu.createInitialMvu(), w = variables.stat_data.宝可梦;
  const a = mvu.makeMon(1, 10, 'a');
  const b = mvu.makeMon(4, 10, 'b');
  const c = mvu.makeMon(7, 10, 'c');
  if (holder) b.携带道具 = 'expshare';
  if (participantHolder) c.携带道具 = 'expshare';
  w.队伍 = [a, b, c];
  w.地图 = {区域: '关都', 节点: 'pallet', 地点: '真新镇', 轮次: 1};
  w.战斗 = {轮次: 1, 状态: 'pending', 结果: '', 摘要: '', 操作序号: 0};
  w.遭遇 = {类型: 'wild', 训练家: '野生宝可梦', 队伍: [mvu.makeMon(foeId, 10, 'foe')]};
  mvu.validateMvu(variables);
  const game = new KantoGame();
  const snapshot = mvu.startFromMvu(game, variables);
  const record = game.battles.get(snapshot.id);
  assert(record);
  return {variables, w, game, record};
}

function settleFoe({holder = false, participantHolder = false, foeId = 19} = {}) {
  const fixture = battleFixture({holder, participantHolder, foeId});
  const {w, record} = fixture;
  record.participationByFoe = {foe: ['a', 'c']};
  record.livingByFoeAtDefeat = {foe: ['a', ...(holder ? ['b'] : [])]};
  record.heldItemsByFoeAtDefeat = {foe: {a: '', b: holder ? 'expshare' : '', c: participantHolder ? 'expshare' : ''}};
  const foe = record.battle.p2.pokemon[0];
  foe.hp = 0;
  foe.fainted = true;
  record.battle.p1.pokemon.find(p => p.set.slotId === 'c').hp = 0;
  const before = new Map(w.队伍.map(mon => [mon.uid, {exp: mon.经验, ev: {...mon.努力值}}]));
  fixture.variables = mvu.applyBattleResult(fixture.variables, record, {storyTurn: 1});
  fixture.w = fixture.variables.stat_data.宝可梦;
  return {...fixture, before};
}

test('engine and growth cold-load in either order', () => {
  coldLoad('engine-first');
  coldLoad('growth-first');
});

test('normal forest trainer uses Poison Sting after String Shot reaches the Speed floor', () => {
  const variables = mvu.createInitialMvu();
  const world = variables.stat_data.宝可梦;
  world.设置.aiDecisions = false;
  world.队伍 = [mvu.makeMon(4, 7, 'practice-charmander')];
  world.战斗.状态 = 'pending';
  world.遭遇 = {类型: 'trainer', 训练家: '捕虫少女杏', 队伍: [mvu.makeMon(13, 5, 'practice-weedle')]};
  const game = new KantoGame();
  const {id} = mvu.startFromMvu(game, variables);
  const {battle} = game.battles.get(id);
  const [starter] = battle.p1.active;
  starter.boosts.spe = -6;
  const growlSlot = starter.moveSlots.findIndex(move => move.id === 'growl') + 1;
  game.act({battleId: id, choice: `move ${growlSlot}`});
  assert.equal(battle.p2.active[0].lastMove.id, 'poisonsting');
});

test('all FRLG species and trainer guests have legal default moves', () => {
  assert.equal(catalog.species.length,386+require('../gen3-guest-species.cjs').ids.length);
  for (const species of catalog.species) {
    assert(species.moves.length > 0, `${species.id} has no legal moves`);
    assert(species.defaultMoves.length >= 1 && species.defaultMoves.length <= 4, `${species.id} default count`);
    assert.equal(new Set(species.defaultMoves).size, species.defaultMoves.length);
    for (const id of [...species.moves, ...species.defaultMoves]) {
      assert(growth.canKnowMove(species.id, id), `${species.id}: ${id}`);
    }
  }
  assert(growth.canKnowMove(19, 'tackle'));
  assert(growth.canKnowMove(1, 'sleeppowder'));
  assert(!growth.canKnowMove(1, 'sleeptalk'));
  assert(!growth.canKnowMove(1, 'surf'));
});

test('formal start accepts legal/default moves and rejects illegal FRLG combinations', () => {
  const base = {mode: 'practice', level: 10, opponent: [legalEntry(19, ['tackle'])]};
  const game = new KantoGame();
  const legal = game.start({...base, team: [legalEntry(1, ['sleeppowder', 'tackle'])]});
  assert(legal.id);
  game.battles.get(legal.id).battle.destroy();
  const defaults = game.start({...base, team: [{id: 1}]});
  assert(defaults.id);
  game.battles.get(defaults.id).battle.destroy();
  for (const moves of [['sleeptalk'], ['surf'], ['tackle', 'tackle'], []]) {
    assert.throws(() => game.start({...base, team: [legalEntry(1, moves)]}));
  }
  assert.throws(() => game.start({...base, team: [legalEntry(19, ['sleeppowder'])]}));
});

test('EXP divides by every participant; fainted participant gets no EXP or EV', () => {
  const {variables, w, record, before} = settleFoe();
  const a = w.队伍.find(mon => mon.uid === 'a');
  const b = w.队伍.find(mon => mon.uid === 'b');
  const c = w.队伍.find(mon => mon.uid === 'c');
  assert.equal(a.经验 - before.get('a').exp, 40);
  assert.equal(b.经验, before.get('b').exp);
  assert.equal(c.经验, before.get('c').exp);
  assert.deepEqual(a.努力值, {...before.get('a').ev, spe: 1});
  assert.equal(c.当前HP, 0);
  assert.deepEqual(a.努力值, {...before.get('a').ev, spe: 1});
  assert.deepEqual(b.努力值, before.get('b').ev);
  assert.deepEqual(c.努力值, before.get('c').ev);
  const afterA = {...a.努力值};
  mvu.applyBattleResult(variables, record, {storyTurn: 1});
  assert.deepEqual(a.努力值, afterA);
});

test('living Exp. Share holders split the half pool; fainted holders do not', () => {
  const {w, before} = settleFoe({holder: true, participantHolder: true, foeId: 39});
  assert.equal(w.队伍.find(mon => mon.uid === 'a').经验 - before.get('a').exp, 27);
  assert.equal(w.队伍.find(mon => mon.uid === 'b').经验 - before.get('b').exp, 54);
  assert.equal(w.队伍.find(mon => mon.uid === 'c').经验, before.get('c').exp);
  assert.deepEqual(w.队伍.find(mon => mon.uid === 'b').努力值, {...before.get('b').ev, hp: 2});
  assert.deepEqual(w.队伍.find(mon => mon.uid === 'a').努力值, {...before.get('a').ev, hp: 2});
  assert.deepEqual(w.队伍.find(mon => mon.uid === 'c').努力值, before.get('c').ev);
});

test('capture fixed vectors preserve integer odds, thresholds and four-check semantics', () => {
  assert.equal(catchOdds({catchRate: 255, maxHp: 100, hp: 1, ballId: 'pokeball'}), 253);
  assert.equal(catchOdds({catchRate: 255, maxHp: 100, hp: 1, status: 'slp', ballId: 'pokeball'}), 506);
  assert.equal(catchOdds({catchRate: 100, maxHp: 100, hp: 50, ballId: 'greatball'}), 100);
  assert.equal(catchOdds({catchRate: 100, maxHp: 100, hp: 50, status: 'par', ballId: 'ultraball'}), 199);
  assert.equal(Math.floor(Math.floor(100 * 20 / 10) * (3 * 100 - 2 * 50) / (3 * 100)), 133);
  assert.equal(Math.floor(133 * 15 / 10), 199);
  const odds = catchOdds({catchRate: 45, maxHp: 100, hp: 100, ballId: 'pokeball'});
  assert.equal(odds, 15);
  const threshold = captureThreshold(odds);
  assert.equal(threshold, 32767);
  assert.deepEqual(resolveCapture({catchRate: 45, maxHp: 100, hp: 100, ballId: 'pokeball'}, () => 0),
    {odds: 15, threshold, checks: 4, shakes: 3, success: true});
  let calls = 0;
  const failed = resolveCapture({catchRate: 45, maxHp: 100, hp: 100, ballId: 'pokeball'}, () => calls++ < 3 ? 0 : 65535);
  assert.deepEqual(failed, {odds: 15, threshold, checks: 3, shakes: 3, success: false});
  assert.equal(calls, 4);
  assert.deepEqual(resolveCapture({catchRate: 3, maxHp: 1, hp: 1, ballId: 'masterball', context: {}}, () => { throw Error('unexpected RNG'); }),
    {odds: 1, threshold: 65536, checks: 4, shakes: 3, success: true});
});

test('Dive Ball requires explicit reliable underwater context and never silently falls back', () => {
  const input = {catchRate: 255, maxHp: 100, hp: 1, ballId: 'diveball'};
  assert.equal(catchOdds({...input, context: {underwater: true}}), 886);
  assert.equal(catchOdds({...input, context: {underwater: false}}), 253);
  for (const context of [undefined, {}, {underwater: 'true'}, {underwater: 1}, null]) {
    let draws = 0;
    assert.throws(() => resolveCapture({...input, context}, () => { draws++; return 0; }));
    assert.equal(draws, 0);
  }
});

test('engine Dive Ball rejection preserves inventory, RNG state and turn', () => {
  const {game, record} = battleFixture();
  record.bag.diveball = 2;
  const before = {turn: record.battle.turn, rng: record.battle.prng.getSeed(), log: record.battle.log.length};
  assert.throws(() => game.act({battleId: record.id, choice: 'item diveball 1'}), /捕捉/);
  for (const battleContext of [undefined, {}, {underwater: 'yes'}]) {
    assert.throws(() => game.act({battleId: record.id, choice: 'capture diveball', ...(battleContext ? {battleContext} : {})}), /水下/);
    assert.equal(record.bag.diveball, 2);
    assert.equal(record.battle.turn, before.turn);
    assert.deepEqual(record.battle.prng.getSeed(), before.rng);
    assert.equal(record.battle.log.length, before.log);
  }
  const result = game.act({battleId: record.id, choice: 'capture diveball', battleContext: {underwater: true}});
  assert.equal(record.bag.diveball, 1);
  assert(result.ended || record.battle.turn > before.turn);
});

test('山路只有属性组锁定参赛属性，普通组保留背包限制', () => {
  const trial = require('../trail-trial.cjs');
  const record = {phase:'match', attempt:1, round:1};
  const world = {
    剧情:{场地服务:{trailTrial:record}}, 遭遇:{trailTrial:{attempt:1, round:1}},
    设置:{battleRules:'mono-ice'}
  };
  assert.equal(trial.battleRuleId(world), 'standard');
  world.设置.battleRules = 'one-item';
  assert.equal(trial.battleRuleId(world), 'one-item');
  record.ruleId = 'mono-fire';
  assert.equal(trial.battleRuleId(world), 'mono-fire');
});

test('escape fixed vectors include u8 wrap, attempts, guaranteed run and strict comparison', () => {
  assert.deepEqual(resolveRun({playerSpeed: 100, targetSpeed: 100}, () => 0),
    {success: true, attempt: 1, attempts: 1});
  assert.deepEqual(resolveRun({playerSpeed: 50, targetSpeed: 100, attempts: 2}, () => 99),
    {success: true, attempt: 3, attempts: 3, chance: 124});
  assert.deepEqual(resolveRun({playerSpeed: 1, targetSpeed: 100}, () => 2),
    {success: false, attempt: 1, attempts: 1, chance: 1});
  assert.deepEqual(resolveRun({playerSpeed: 1, targetSpeed: 1, alwaysRun: true}, () => 255),
    {success: true, attempt: 1, attempts: 0});
  assert.deepEqual(resolveRun({playerSpeed: 1, targetSpeed: 100, attempts: 5}, () => 255),
    {success: false, attempt: 6, attempts: 6, chance: 151});
});

test('evolution fixed vectors queue level moves and defer battle evolution', () => {
  const mon = mvu.makeMon(16, 18, 'evolve');
  assert.equal(mvu.grantLevel(mon, null, {nationalDex: true}), 1);
  assert.equal(mon.等级, 19);
  assert(mon.待进化.some(row => row.from === 16 && row.to === 17));
  assert([...mon.待学招式].includes('whirlwind'));
  assert(growth.canKnowMove(17, 'whirlwind'));
  const blocked = mvu.makeMon(16, 18, 'everstone', {heldItem: 'everstone'});
  mvu.grantLevel(blocked, null, {nationalDex: true});
  assert.equal(blocked.待进化, undefined);
  assert.equal(growth.evolutionAtLevel(16, 16, 0, {nationalDex: true}), null);
  assert.equal(growth.evolutionAtLevel(16, 17, 0, {nationalDex: true}), null);
  assert.equal(growth.evolutionAtLevel(16, 18, 0, {nationalDex: true}).num, 17);
  assert.equal(growth.evolutionAtLevel(16, 15, 0, {nationalDex: true}), null);
  assert.equal(growth.evolutionAtLevel(133, 20, 220, {nationalDex: true, timeOfDay: 'day'}).num, 196);
  assert.equal(growth.evolutionAtLevel(133, 20, 220, {nationalDex: true, timeOfDay: 'night'}).num, 197);
  assert.equal(growth.evolutionAtLevel(133, 20, 220, {nationalDex: true, timeOfDay: 'unknown'}), null);
  assert.equal(growth.evolutionAtLevel(133, 20, 219, {nationalDex: true, timeOfDay: 'day'}), null);
});
