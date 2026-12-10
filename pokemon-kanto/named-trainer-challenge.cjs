'use strict';

const specials = require('./special-encounters.cjs');
const campaign = require('./story-campaign.cjs');

const specialByName = new Map();
for (const row of specials.definitions()) {
  const rows = specialByName.get(row.trainer) || [];
  rows.push(row);
  specialByName.set(row.trainer, rows);
}
const tournament = require('./public/data/kanto-campaign.json').tournament;
const tournamentRounds = tournament.rounds;
const configuredNames = [...new Set([...specialByName.keys(), ...tournamentRounds.map(row => row.trainer)])]
  .sort((a, b) => b.length - a.length);

function mention(text) {
  const source = String(text || '');
  return configuredNames.find(name => source.includes(name)) || null;
}

function campaignRoundFor(world, trainerName) {
  if (world?.地图?.节点 !== tournament.entryNode) return null;
  const tour = world?.剧情?.关都主线?.tournament;
  if (tour?.status !== 'active') return null;
  const round = tournamentRounds.find(row => row.number === tour.round && row.trainer === trainerName);
  if (!round) return null;
  return {round, payload: {tournamentId: tournament.id, attempt: tour.attempt, round: tour.round}};
}

function available(world, trainerName) {
  const tournament = campaignRoundFor(world, trainerName);
  if (tournament) {
    const option = campaign.options(world).find(row => row.id === 'campaign-enter-round');
    return option?.enabled ? {kind: 'campaign', ...tournament} : null;
  }
  const item = (specialByName.get(trainerName) || []).find(row => row.location === world?.地图?.节点);
  if (!item && trainerName === '小智' && world?.地图?.节点 !== tournament.entryNode &&
      world?.剧情?.关都主线?.tournament?.status !== 'active' && world?.战斗?.状态 === 'finished' &&
      world?.队伍?.some(mon => mon.当前HP > 0)) return {kind: 'friendship'};
  if (!item) return null;
  const option = specials.options(world).find(row => row.payload?.encounterId === item.id);
  return option?.enabled ? {kind: 'special', item} : null;
}

function prepare(world, trainerName, {storyTurn} = {}) {
  const access = available(world, trainerName);
  if (!access) throw new Error(`${trainerName}当前不在可挑战地点，或挑战前置尚未满足。`);
  let next;
  if (access.kind === 'campaign') next = campaign.apply(world, 'campaign-enter-round', access.payload);
  else if (access.kind === 'friendship') {
    next = structuredClone(world);
    const badges = next.训练家?.徽章?.length || 0;
    const roster = require('./character-battle-profiles.cjs').ashFriendTeam(badges);
    const turn = next.地图.轮次 + 1;
    next.地图.轮次 = turn;
    next.遭遇 = {类型:'trainer',训练家:'小智',friendshipChallenge:true,chapterTeam:true,singleBattle:true,
      队伍:roster.map((member, index) => ({...member, uid:`ash-friend-${turn}-${index}`}))};
    next.战斗 = {轮次:turn,状态:'pending',结果:'',摘要:'小智和他的伙伴准备了一场友谊对战。',操作序号:0};
  } else {
    next = specials.apply(world, access.item.id, {storyTurn});
    next.战斗 = {轮次: next.地图.轮次, 状态: 'pending', 结果: '', 摘要: `${access.item.title}：${access.item.trainer}向你发起支线对战。`, 操作序号: 0};
  }
  const makeMon = require('./mvu.cjs').makeMon;
  next.遭遇.队伍 = next.遭遇.队伍.map(mon => makeMon(mon.speciesId, mon.level, mon.uid, mon));
  return next;
}

module.exports = {mention, available, prepare};
