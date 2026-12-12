'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const mvu = require('../mvu.cjs');
const trial = require('../trail-trial.cjs');
const {KantoGame} = require('../engine.cjs');

test('每日星图可以用对白选队，同日复挑战沿用路线且仅首通加奖',()=>{
  const {finishStoryAction}=require('../story-runtime.cjs');
  let save=mvu.chooseStarter(mvu.createInitialMvu(),4);
  const world=()=>save.stat_data.宝可梦;
  const state=()=>world().剧情.场地服务;
  Object.assign(world().地图,{节点:'route3',地点:'3号道路'});
  world().训练家.徽章.push('岩石徽章');
  world().战斗.状态='finished';
  world().遭遇=null;
  const say=(text,turn)=>{save=finishStoryAction(save,text,turn);};
  say('我报名每日星图',3);
  const offers=()=>trial.options(world()).filter(row=>row.candidate);
  const roster=offers().map(row=>row.label);
  assert.equal(roster.length,6);
  const stale=offers()[0].payload;
  for(let i=0;i<3;i++)say('我'+roster[i],i+4);
  assert.throws(()=>trial.resolveChoice(world(),stale),/进度已变化/);
  say('我确认租借队',7);
  assert.equal(world().战斗.状态,'pending');
  assert.equal(trial.view(world()).clearBonus,2800);
  const record=state().trailTrial;
  // The complete five-battle path is exercised below. Replay just the daily payout.
  Object.assign(record,{round:5,wins:4,route:'rest',relics:['双芒石','琥珀甲','月长石','清辉铃']});
  world().遭遇.trailTrial.round=5;
  Object.assign(world().战斗,{状态:'finished',结果:'win'});
  assert.equal(trial.onBattleEnd(world()),2800);
  save=mvu.ensureMvuDefaults(JSON.parse(JSON.stringify(save)));
  say('我报名每日星图',8);
  assert.deepEqual(offers().map(row=>row.label),roster);
  assert.equal(trial.view(world()).clearBonus,2000);
  say('我退出每日星图',9);
  assert.equal(trial.view(world()).phase,'withdrawn');
  say('我报名租借三连战',10);
  assert.equal(trial.view(world()).totalRounds,3);
  say('我退出星落山径',11);
  assert.equal(trial.view(world()).phase,'draft');
  say('我退出租借三连战',12);
  assert.equal(trial.view(world()).phase,'withdrawn');
});

test('星落山径读档保留星屑、路线和租借队，五场实战只发一次通关奖励', () => {
  let save = mvu.chooseStarter(mvu.createInitialMvu(),4);
  const world = () => save.stat_data.宝可梦;
  const run = () => world().剧情.场地服务.trailTrial;
  const menu = () => trial.options(world());
  function choose(step) {
    const action = menu().find(row => row.payload.step===step);
    assert(action?.enabled,step);
    save = mvu.theaterAction(save,action.id,action.payload);
  }
  Object.assign(world().地图,{节点:'route3',地点:'3号道路'});
  world().训练家.徽章.push('岩石徽章');
  world().战斗.状态 = 'finished';
  world().遭遇 = null;
  world().设置.对手难度 = 'easy';
  const {队伍, 背包, 训练家} = structuredClone(world());
  choose('start-moon');
  run().seed = 2;
  for (const step of ['pick-0','pick-5','pick-1','confirm-rental']) choose(step);
  for (let round=1; round<=5; round++) {
    const game = new KantoGame();
    const start = game.start.bind(game);
    game.start = input => start({...input,seed:[35,219,63,2]});
    const snapshot = mvu.startFromMvu(game,save);
    const record = game.battles.get(snapshot.id);
    assert.equal(record.battleRules,'no-items');
    assert.equal(record.doubleBattle,false);
    const {battle} = record;
    for (let i=0; i<30 && !battle.ended; i++) {
      const active = battle.p1.active[0], foe = battle.p2.active[0];
      const replacement = battle.p1.pokemon.findIndex(mon => !mon.isActive && !mon.fainted);
      let slot = 1;
      if (active.species.num===149 && [18,131,142].includes(foe.species.num)) slot = 3;
      if (active.species.num===131) slot = foe.species.num===131 ? 3 : 2;
      const choice = active.fainted ? 'switch '+(replacement+1) : 'move '+slot;
      game.act({battleId:record.id,choice});
      save = mvu.applyBattleResult(save,record);
    }
    assert.equal(run().wins,round,world().战斗.摘要);
    if (round===5) break;
    const offered = menu().filter(row=>row.payload.step.startsWith('moon-relic-'));
    assert.equal(offered.length,3);
    save = mvu.ensureMvuDefaults(JSON.parse(JSON.stringify(save)));
    assert.deepEqual(menu().slice(0,3),offered);
    const card = offered.find(row=>row.label==='双芒石') || offered[0];
    const before = run().rentalTeam[0].能力值;
    choose(card.payload.step);
    assert.equal(run().relics.at(-1),card.label);
    if (card.label==='双芒石') assert.equal(run().rentalTeam[0].能力值.atk,before.atk+8);
    if (card.label==='彗尾羽') assert.equal(run().rentalTeam[0].能力值.spe,before.spe+15);
    if (card.label==='月长石') assert.equal(run().rentalTeam[0].能力值.hp,before.hp+15);
    choose(round===1?'moon-press':'moon-rest');
  }
  assert.equal(run().phase,'cleared');
  assert.equal(trial.onBattleEnd(world()),0);
  assert.equal(world().剧情.场地服务.cleared['star-trail'],true);
  assert.equal(world().训练家.金钱,训练家.金钱+2400);
  assert.deepEqual(world().队伍,队伍);
  assert.deepEqual(world().背包,背包);
});
