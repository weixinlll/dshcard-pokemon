'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const intents = require('../story-intents.cjs');
const campaign = require('../story-campaign.cjs');
const mvu = require('../mvu.cjs');
const runtime = require('../story-runtime.cjs');
const data = require('../public/data/kanto-campaign.json');
const badges = require('../scenes.cjs').gyms.map(row => row.badge);

function fixture(chapter) {
  const variables = mvu.chooseStarter(mvu.createInitialMvu(4), 4);
  const world = variables.stat_data.宝可梦;
  world.战斗.状态 = 'finished';
  world.遭遇 = null;
  world.剧情.关都主线.prologueSeen = true;
  world.地图.节点 = chapter.location;
  world.训练家.徽章 = badges.slice(0, chapter.badgeCount);
  return {variables, world};
}

function button(world, choice) {
  return campaign.options(world).find(option => option.id === 'campaign-choice');
}

function expectedPayload(world, choice) {
  return {...button(world, choice).payload, choiceId: choice.id};
}

test('all sixteen chapter choices accept exact text, 我选择 and 我决定 with the button payload', () => {
  assert.equal(data.chapters.length, 8);
  assert.equal(data.chapters.flatMap(chapter => chapter.choices).length, 16);
  for (const chapter of data.chapters) for (const choice of chapter.choices) {
    const {world} = fixture(chapter);
    const expected = expectedPayload(world, choice);
    for (const prefix of ['', '我选择', '我决定']) {
      const text = prefix + choice.label;
      const intent = intents.parseStoryIntent(text, world);
      assert.equal(intent?.action, 'campaign-choice', text);
      assert.deepEqual(intent.payload, expected, text);
      assert.deepEqual(intents.actionClauses(text, world), [text], text);
    }
  }
});

test('negated, hypothetical and reported chapter choices never execute', () => {
  for (const chapter of data.chapters) for (const choice of chapter.choices) {
    const {world} = fixture(chapter);
    const before = structuredClone(world);
    for (const prefix of ['我不', '我选择不', '我决定不', '如果', '假如我选择', '听说', '据说我决定', '他说']) {
      const text = prefix + choice.label;
      // Reported speech is clause-scoped in nonAction, but still cannot bind
      // a chapter choice: its label is not an exact request after the prefix.
      if (!/^(?:听说|据说|他说)/u.test(prefix)) assert.equal(intents.nonAction(text), true, text);
      assert.equal(intents.parseStoryIntent(text, world), null, text);
      assert.deepEqual(world, before, text);
    }
  }
});

test('a hypothetical or reported prefix is not stripped from a matching option label', () => {
  const chapter = data.chapters[0];
  const {world} = fixture(chapter);
  for (const choice of chapter.choices) {
    for (const text of [`如果${choice.label}`, `听说${choice.label}`, `据说${choice.label}`, `他说${choice.label}`]) {
      assert.equal(intents.parseStoryIntent(text, world), null, text);
    }
  }
});

test('an intact option is protected from comma splitting without recursive parsing', () => {
  const chapter = data.chapters[0];
  const choice = chapter.choices[0];
  const {world} = fixture(chapter);
  for (const text of [choice.label, `我选择${choice.label}`, `我决定${choice.label}`]) {
    assert.doesNotThrow(() => intents.nonAction(text), text);
    assert.deepEqual(intents.actionClauses(text, world), [text], text);
  }
});

test('the parsed choice and the button choice commit the same branch and one reward', () => {
  const chapter = data.chapters[0];
  for (const choice of chapter.choices) {
    const parsedFixture = fixture(chapter), clickedFixture = fixture(chapter);
    const parsed = intents.parseStoryIntent(`我决定${choice.label}`, parsedFixture.world);
    const clicked = expectedPayload(clickedFixture.world, choice);
    const fromText = campaign.apply(parsedFixture.world, parsed.action, parsed.payload);
    const fromButton = campaign.apply(clickedFixture.world, 'campaign-choice', clicked);
    assert.deepEqual(fromText.剧情.关都主线.choices, fromButton.剧情.关都主线.choices);
    assert.deepEqual(fromText.背包, fromButton.背包);
    assert.equal(fromText.剧情.关都主线.choices[chapter.id], choice.id);

    const claimed = fromText.剧情.关都主线.rewardClaims[chapter.id];
    assert.deepEqual(claimed.items, choice.reward?.items || {});
    assert.throws(() => campaign.apply(fromText, 'campaign-choice', clicked), /已经选择过分支/);
    assert.deepEqual(fromText.背包, fromButton.背包);
  }
});

test('the common runtime commits all sixteen choices from exact text, 我选择 and 我决定', () => {
  for (const chapter of data.chapters) for (const choice of chapter.choices) {
    const clickedFixture = fixture(chapter);
    const clicked = expectedPayload(clickedFixture.world, choice);
    const fromButton = runtime.applyAction(clickedFixture.variables, 'campaign-choice', clicked, 2);
    assert.deepEqual(fromButton.stat_data.宝可梦.剧情.关都主线.choices, {[chapter.id]: choice.id}, choice.id);
    for (const prefix of ['', '我选择', '我决定']) {
      const text = prefix + choice.label;
      const {variables} = fixture(chapter);
      const fromText = runtime.finishStoryAction(variables, text, 2);
      const world = fromText.stat_data.宝可梦;
      assert.deepEqual(world.剧情.关都主线.choices, fromButton.stat_data.宝可梦.剧情.关都主线.choices, text);
      assert.deepEqual(world.背包, fromButton.stat_data.宝可梦.背包, text);
      assert.deepEqual(world.剧情.关都主线.rewardClaims, fromButton.stat_data.宝可梦.剧情.关都主线.rewardClaims, text);
      const repeated = runtime.finishStoryAction(fromText, text, 3);
      assert.deepEqual(repeated.stat_data.宝可梦.剧情.关都主线.choices, fromButton.stat_data.宝可梦.剧情.关都主线.choices, text);
      assert.deepEqual(repeated.stat_data.宝可梦.背包, fromButton.stat_data.宝可梦.背包, text);
    }
  }
});

test('the common runtime never commits negated, hypothetical or reported choices', () => {
  for (const chapter of data.chapters) for (const choice of chapter.choices) {
    for (const prefix of ['我不', '我选择不', '我决定不', '如果', '假如我选择', '听说', '据说我决定', '他说']) {
      const {variables} = fixture(chapter);
      const before = structuredClone(variables);
      const result = runtime.finishStoryAction(variables, prefix + choice.label, 2);
      assert.deepEqual(result.stat_data.宝可梦.剧情.关都主线.choices, {}, prefix + choice.label);
      assert.deepEqual(result.stat_data.宝可梦.背包, before.stat_data.宝可梦.背包, prefix + choice.label);
    }
  }
});

test('委托续谈从接单到交付，读档后可回应博士赠球，接下一单不会误领礼物', async () => {
  const {variables,world}=fixture({location:'route1',badgeCount:0});
  world.地图.地点='1号道路';
  const questId='oak-route1-survey';
  let state=mvu.theaterAction(variables,'story-converse',{questId,storyTurn:2});
  const current=()=>state.stat_data.宝可梦;
  const play=(text,turn)=>{state=runtime.finishStoryAction(state,text,turn);};
  play('这件事交给我吧！',3);
  assert.equal(current().委托.记录[questId].status,'active');
  play('扶正通往常青的路牌',4);
  play('我来交任务',5);
  assert.equal(current().委托.记录[questId].status,'completed');
  state=mvu.ensureMvuDefaults(JSON.parse(JSON.stringify(state)));
  const count=current().背包.物品.pokeball;
  const next=runtime.finishStoryAction(state,'我接下第一声口令',6).stat_data.宝可梦;
  assert.equal(next.委托.记录['route1-youngster-first-call'].status,'active');
  assert.equal(next.背包.物品.pokeball,count);

  const sections=new Map();
  const {apply}=await import('../index.mjs');
  apply({tavern:{
    apiVersion:4,capabilities:{mvuSettlementProvider:1},mvuSettlementProvider(){},onTurnSettled(){},handle(){},
    getTurn:async()=>({variables:state}),setVariables(){},turnSection:row=>sections.set(row.name,row.text)
  }});
  const request={gameId:'gift',turn:6,input:'我给备用球腾个空位'};
  assert.match(await sections.get('pokemon-kanto-mvu-context')(request),/accept-gift/);
  assert.match(await sections.get('pokemon-kanto-story-director')(request),/收下私人赠礼「精灵球」/);
  play(request.input,6);
  assert.equal(current().背包.物品.pokeball,count+1);
  play('我收下精灵球',7);
  assert.equal(current().背包.物品.pokeball,count+1);
  mvu.validateMvu(state);
});

test('the scene interface preserves explicit choice ids and the legacy button payload', () => {
  const scenes = require('../scenes.cjs');
  for (const chapter of data.chapters) for (const choice of chapter.choices) {
    const {world} = fixture(chapter);
    const option = button(world, choice);
    const selected = scenes.applyTheaterChoice(world, 'campaign-choice', {...option.payload, choiceId: choice.id});
    assert.deepEqual(selected.payload, expectedPayload(world, choice));
    assert.deepEqual(scenes.applyTheaterChoice(world, 'campaign-choice', option.payload).payload, option.payload);
    assert.throws(() => scenes.applyTheaterChoice(world, 'campaign-choice', {...option.payload, choiceId: 'unknown'}), /当前场景不允许/);
  }
});
