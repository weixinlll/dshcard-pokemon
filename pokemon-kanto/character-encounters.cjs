'use strict';

const cast = new Map(require('./public/data/stage-cast.json').characters.map(row => [row.key, row]));
const places = new Map(require('./public/data/map.json').map(row => [row.id, row]));
const encounters = require('./public/data/character-encounters.json');

function stage(scene, suffix, opening, choices) {
  return {
    id: scene.id + '-' + suffix,
    text: opening,
    stageLines: [{speaker: scene.speaker, portraitId: scene.portraitId, text: opening}],
    conversation: {
      focus: opening + ' 先回应玩家实际说的话。只有玩家主动做出的有效选择才写进回执。'
    },
    choices
  };
}

function encounterEvents(row) {
  const profile = cast.get(row.cast);
  const place = places.get(row.node);
  if (!profile || !place || row.meeting && profile.age !== 'adult') throw new Error('人物互动资料无效：' + row.id);
  const speaker = row.name || profile.name;
  const scene = {
    id: row.id, node: row.node, speaker, portraitId: profile.trainerId || profile.key,
    canonicalIds: [row.cast], sceneTag: row.sceneTag || (place.kind === 'town' ? 'downtown' : undefined),
    hideUntilReady: true, authoredChoices: true, requires: row.requires
  };
  const choices = row.choices.map((choice, index) => ({
    id: 'try-' + (index + 1), ...choice, success: true
  }));
  const together = {...scene, title: row.title, revisitLabel: row.revisitLabel, stages: [stage(scene, 'together', row.opening, choices)]};
  if (!row.meeting) return [together];
  const result = (id, label, text, relationship) => ({
    id, label, text, success: true, relationship
  });
  const invitation = {
    ...scene, id: row.id + '-meeting', title: row.meeting.title,
    completionTalkLabel: '再聊聊约好的下次见面',
    followupPrompt: speaker + '，还记得「' + row.meeting.title + '」那天分别时提到的事吗？',
    requires: {completedEventChoices: {[row.id]: choices.map(choice => choice.id)}}
  };
  return [together, {...invitation, stages: [stage(invitation, 'meeting', row.meeting.opening, [
    result('choose-each-other', '我愿意和' + speaker + '正式交往', row.meeting.dating, {stage:'dating', label:'双方亲口确认交往。'}),
    result('choose-friendship', '我想继续和' + speaker + '做朋友', row.meeting.friends, {stage:'friends', label:'双方以朋友身份继续相处。'}),
    {id:'keep-learning', label:'我想再考虑一下', text:'她愿意等你自己作决定。想继续时，可以从舞台的旅行记录恢复。', success:false, defer:true}
  ])]}];
}

module.exports = encounters.flatMap(encounterEvents);
