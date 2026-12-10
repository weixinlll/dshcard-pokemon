'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const campaign = require('../story-campaign.cjs');
const director = require('../story-director.cjs');
const data = campaign.data().ceruleanPostgame;
const badges = ['boulder','cascade','thunder','rainbow','soul','marsh','volcano','earth'];
const tracks = {
  'clear-the-bank': ['cerulean-knot-review', 'pallet-knot-archive'],
  'settle-by-match': ['cerulean-waterline-review', 'pallet-waterline-archive'],
};

function fixture(choiceId, location = 'cerulean') {
  return {
    地图: {节点: location, 轮次: 20},
    训练家: {徽章: [...badges]},
    队伍: [{uid: 'partner-1', 当前HP: 50}],
    背包: {物品: {superpotion: 0}, 关键物品: []},
    战斗: {状态: 'finished'},
    剧情: {
      联盟进度: 0,
      关都主线: {
        version: 1,
        prologueSeen: true,
        choices: choiceId ? {'cerulean-crossing': choiceId} : {},
        rewardClaims: {},
        bonds: {},
        echoes: [],
        flags: [],
        tournament: {attempts: 1, attempt: 1, round: 0, format: 'three-match', status: 'champion', champion: true, rewardClaimed: true, history: []},
        ceruleanPostgame: {completed: {}, rewardClaims: {}},
      },
    },
  };
}

function postgameOption(world) {
  const option = campaign.options(world).find(row => row.id === 'campaign-postgame-cerulean');
  assert(option, '冠军后日谈应提供候选');
  return option;
}

function complete(world, id) {
  return campaign.apply(world, 'campaign-postgame-cerulean', {postgameId: id});
}

test('authored 数据包含两条华蓝分支和旧存档替代，各两步', () => {
  assert.equal(data.sourceChapter, 'cerulean-crossing');
  assert.deepEqual(data.tracks.map(track => track.id), ['community-knot', 'waterline', 'legacy-survey']);
  assert.equal(data.steps.length, 6);
  for (const [choiceId, steps] of Object.entries(tracks)) {
    const track = data.tracks.find(row => row.choices?.includes(choiceId));
    assert(track, `缺少分支 ${choiceId}`);
    assert.deepEqual(track.steps, steps);
  }
  assert.equal(data.tracks.find(track => track.id === 'legacy-survey').steps.length, 2);
  for (const step of data.steps) {
    assert(step.prerequisites.length >= 2);
    assert(step.locationName);
    assert(step.speakers[0]?.portraitId);
    assert(step.lines.length >= 1);
    assert(Object.values(step.reward.items).every(count => Number.isSafeInteger(count) && count > 0));
  }
});

for (const [choiceId, [firstId, secondId]] of Object.entries(tracks)) {
  test(`华蓝分支 ${choiceId} 选择专属两步后日谈并返回正常冒险`, () => {
    const world = fixture(choiceId);
    const context = campaign.postgameCampaignContext(world);
    assert.equal(context.selectedChoiceId, choiceId);
    assert.equal(context.legacy, false);
    assert.deepEqual(context.tasks.map(task => task.id), [firstId, secondId]);
    assert.deepEqual(context.tasks.map(task => task.status), ['available', 'locked']);
    assert.equal(context.current.id, firstId);

    const before = structuredClone(world);
    const afterFirst = complete(world, firstId);
    assert.deepEqual(world, before, '查询和结算不得修改调用方存档');
    assert.equal(afterFirst.剧情.关都主线.ceruleanPostgame.completed[firstId], true);
    assert.deepEqual(afterFirst.剧情.关都主线.ceruleanPostgame.rewardClaims[firstId], {gadgetIds: [], items: {superpotion: 1}});
    assert.equal(afterFirst.地图.节点, 'cerulean');
    assert.equal(afterFirst.战斗.状态, 'finished');
    assert.equal(afterFirst.剧情.剧场.最近动作, 'campaign-postgame-cerulean');
    assert.equal(campaign.postgameCampaignContext(afterFirst).current.id, secondId);

    const disabled = postgameOption(afterFirst);
    assert.equal(disabled.enabled, false);
    assert.match(disabled.reason, /真新镇/);
    assert.throws(() => complete(afterFirst, secondId), /真新镇/);

    afterFirst.地图.节点 = 'pallet';
    const enabled = postgameOption(afterFirst);
    assert.equal(enabled.enabled, true);
    assert.equal(enabled.payload.postgameId, secondId);
    const afterSecond = complete(afterFirst, secondId);
    assert.equal(afterSecond.剧情.关都主线.ceruleanPostgame.completed[secondId], true);
    assert.equal(campaign.postgameCampaignContext(afterSecond).current, null);
    assert(campaign.postgameCampaignContext(afterSecond).tasks.every(task => task.status === 'completed'));
    assert.equal(campaign.options(afterSecond).some(row => row.id === 'campaign-postgame-cerulean'), false);
    assert.equal(afterSecond.地图.节点, 'pallet');
    assert.equal(afterSecond.战斗.状态, 'finished');
    assert.equal(campaign.validate(afterSecond), true);
  });
}

test('缺少华蓝分支的旧存档得到合理替代，不补写过去也不阻塞', () => {
  for (const choiceId of [undefined, 'removed-choice']) {
    const world = fixture(choiceId);
    if (choiceId) world.剧情.关都主线.choices['cerulean-crossing'] = choiceId;
    campaign.ensure(world);
    const context = campaign.postgameCampaignContext(world);
    assert.equal(context.legacy, true);
    assert.equal(context.trackId, 'legacy-survey');
    assert.equal(context.selectedChoiceId, null);
    assert.deepEqual(context.tasks.map(task => task.id), ['legacy-cerulean-survey', 'legacy-pallet-archive']);
    assert.equal(world.剧情.关都主线.choices['cerulean-crossing'], undefined);
    const afterFirst = complete(world, 'legacy-cerulean-survey');
    afterFirst.地图.节点 = 'pallet';
    const afterSecond = complete(afterFirst, 'legacy-pallet-archive');
    assert.equal(campaign.postgameCampaignContext(afterSecond).current, null);
    assert.equal(afterSecond.地图.节点, 'pallet');
    assert.equal(campaign.validate(afterSecond), true);
  }
});

test('未夺冠或不足八徽章不提供后日谈', () => {
  const notChampion = fixture('clear-the-bank');
  notChampion.剧情.关都主线.tournament.champion = false;
  notChampion.剧情.关都主线.tournament.status = 'active';
  assert.equal(campaign.postgameCampaignContext(notChampion), null);
  assert.equal(campaign.options(notChampion).some(row => row.id === 'campaign-postgame-cerulean'), false);
  assert.throws(() => complete(notChampion, 'cerulean-knot-review'), /冠军/);

  const missingBadge = fixture('clear-the-bank');
  missingBadge.训练家.徽章.pop();
  assert.equal(campaign.postgameCampaignContext(missingBadge), null);
  assert.equal(campaign.options(missingBadge).some(row => row.id === 'campaign-postgame-cerulean'), false);
});

test('地点、战斗、体力前置不满足时禁用且不能结算或领奖', () => {
  const cases = [
    ['wrong-location', world => { world.地图.节点 = 'pallet'; }, /华蓝市/],
    ['active-battle', world => { world.战斗.状态 = 'active'; }, /战斗/],
    ['no-party', world => { world.队伍 = [{uid: 'partner-1', 当前HP: 0}]; }, /体力/],
    ['empty-party', world => { world.队伍 = []; }, /体力/],
  ];
  for (const [name, mutate, reason] of cases) {
    const world = fixture('clear-the-bank');
    mutate(world);
    const before = structuredClone(world);
    const option = postgameOption(world);
    assert.equal(option.enabled, false, name);
    assert.match(option.reason, reason, name);
    assert.throws(() => complete(world, 'cerulean-knot-review'), reason, name);
    assert.deepEqual(world, before, name);
    assert.deepEqual(campaign.postgameCampaignContext(world).completed, {}, name);
    assert.deepEqual(world.剧情.关都主线.ceruleanPostgame.rewardClaims, {}, name);
    assert.equal(world.背包.物品.superpotion || 0, 0, name);
  }
});

test('第二步严格等待第一步，不能跳步或重复领奖', () => {
  const world = fixture('settle-by-match');
  assert.throws(() => complete(world, 'pallet-waterline-archive'), /当前后日谈步骤/);
  assert.throws(() => complete(world, 'not-authored'), /当前后日谈步骤/);

  const afterFirst = complete(world, 'cerulean-waterline-review');
  assert.throws(() => complete(afterFirst, 'cerulean-waterline-review'), /已经完成/);
  assert.equal(afterFirst.背包.物品.superpotion, 1);
  afterFirst.地图.节点 = 'pallet';
  const afterSecond = complete(afterFirst, 'pallet-waterline-archive');
  assert.equal(afterSecond.背包.物品.superpotion, 2);
  assert.throws(() => complete(afterSecond, 'pallet-waterline-archive'), /已经完成/);
  assert.equal(afterSecond.背包.物品.superpotion, 2);
  assert.equal(campaign.options(afterSecond).some(row => row.id === 'campaign-postgame-cerulean'), false);
});

test('已有奖励回执的步骤不会重复发放物品', () => {
  const world = fixture('clear-the-bank');
  const first = complete(world, 'cerulean-knot-review');
  const inventory = first.背包.物品.superpotion;
  const restored = structuredClone(first);
  delete restored.剧情.关都主线.ceruleanPostgame.completed['cerulean-knot-review'];
  const retried = complete(restored, 'cerulean-knot-review');
  assert.equal(retried.背包.物品.superpotion, inventory);
  assert.equal(retried.剧情.关都主线.ceruleanPostgame.completed['cerulean-knot-review'], true);
  assert.deepEqual(retried.剧情.关都主线.ceruleanPostgame.rewardClaims['cerulean-knot-review'], {gadgetIds: [], items: {superpotion: 1}});
});

test('规则化上下文和模型提示只使用 authored 候选', () => {
  const world = fixture('clear-the-bank', 'pallet');
  world.剧情.联盟进度 = 5;
  const before = structuredClone(world);
  const view = campaign.view(world);
  const context = view.postgameCampaign;
  assert.deepEqual(context.tasks.map(task => task.id), tracks['clear-the-bank']);
  assert.deepEqual(context.current.lines, data.steps.find(step => step.id === 'cerulean-knot-review').lines);
  assert.equal(context.current.reward.items.superpotion, 1);
  const prompt = campaign.prompt(world);
  assert.match(prompt, /已授权剧情/);
  assert.match(prompt, /campaign-postgame-cerulean/);
  assert.match(prompt, /不得新增任务/);
  assert.match(prompt, /cerulean-knot-review/);
  assert.doesNotMatch(prompt, /pallet-knot-archive.*当前步骤/);
  assert.deepEqual(world, before, '提示生成不得改写权威存档');

  const directorPrompt = director.prompt(world, null, '继续', 20);
  assert.match(directorPrompt, /冠军后日谈·规则约束/);
  assert.match(directorPrompt, /authored 数据/);
  assert.match(directorPrompt, /cerulean-knot-review/);
});
