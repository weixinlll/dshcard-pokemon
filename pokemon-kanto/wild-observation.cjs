'use strict';

// Authored encounter beats. These observations do not change capture odds,
// friendship, battle stats or ownership.
const reactions = {
  25: {
    observe:'竖起一只耳朵。旁边有片叶子落下来，它脸颊上闪过一点电光，前爪仍抱着啃了一半的果子。',
    approach:'把果子往怀里一拢，侧身让树干挡在你们中间，露在外面的耳尖还朝着你。',
    reassure:'从树干后探出半张脸，听了片刻，又咔嚓咬下一小口果子。',
  },
  56: {
    observe:'正把一粒硬果往石头上敲。听见脚步，它停了一下，换只手捏住果子。',
    approach:'一把收起硬果，脚掌在石面上蹬了两下。你在它起跳之前停下脚步。',
    reassure:'盯着你看了片刻，又低头敲起硬果。这回你听见了果壳裂开的声音。',
  },
  54: {
    observe:'把脑袋歪向水里的倒影。涟漪晃开时，它慢半拍地伸出一只蹼去碰。',
    approach:'听见你的脚步，收回脚蹼，抱着脑袋转了半圈。',
    reassure:'没有松开抱头的爪子，只把目光从水面移到了你的鞋尖。',
  },
  19: {
    observe:'前爪压着一粒草籽，耳朵却朝向你。它身后留着一条没被踩倒的窄缝。',
    approach:'叼起草籽退到那条窄缝旁，停下来嗅了嗅空气，没有朝你走来。',
    reassure:'耳朵转向你放低的声音，随后又低头碰了一下草籽。你们之间仍隔着原来的距离。',
  },
  16: {
    observe:'侧过头，用一只眼睛看着你，爪子没有离开原先落脚的地方。',
    approach:'张了一下翅膀，移到更远的落脚处；你停步后，它也没有继续远去。',
    reassure:'理了一下胸前的羽毛，仍旧留在自己的落脚处，等着你先动。',
  },
  10: {
    observe:'先用触角碰了碰叶缘，再沿着叶脉缓慢挪动。它没有因为你的目光改变方向。',
    approach:'停在叶缘，触角朝你这边探了一下。你没有伸手去把它从叶上摘下来。',
    reassure:'触角晃了一下，又朝叶片转回去。你把声音收住，留给它继续爬行的时间。',
  },
  13: {
    observe:'沿着叶柄转身，头上的角与尾尖都还朝着空出来的一侧。',
    approach:'把头上的角转向你，停住了爬行。你在碰到叶片之前停下，给它留下退路。',
    reassure:'没有向前爬，也没有放低头上的角。你保持原地，让这次回应停在声音上。',
  },
  41: {
    observe:'贴着阴影绕了一小圈，翅声从你身侧掠过去，又渐渐远了。',
    approach:'从你的脚步声前方绕开，重新落回较暗的一侧。你没有追进那片阴影。',
    reassure:'在声音停下后又绕了一圈，回到原来的阴影边。它的飞行还按自己的节奏继续。',
  },
  74: {
    observe:'手指抵着地面，慢慢换了一个支点。旁边的小石子顺着坡面滚了一小段。',
    approach:'把一只手撑在你们之间，挡住了继续靠近的方向。你停在那只手以外。',
    reassure:'没有挪开撑着地面的手，只把身体转了半边。你没有把这个动作当成邀请触碰。',
  },
  129: {
    observe:'尾鳍间隔着拍动水面，溅起的水纹比它移动得更远。',
    approach:'朝较深的水里挪了一截。你停在岸边，没有把手伸进水里去捞它。',
    reassure:'仍按原来的间隔拍动尾鳍。水纹散去后，你给它留着朝深处游去的方向。',
  },
};
const fallback = {
  observe:'看了你一阵，又把注意力转回身边。你记下它停留的位置，没有挡住离开的方向。',
  approach:'往旁边挪开，重新留出一段距离。你停在它挪开之前的位置，没有再追一步。',
  reassure:'朝声音的方向转了一下，仍然留在自己的位置。你放低声音，没有继续伸手。',
};
const actions = {observe:'停步观察，没有伸手',approach:'缓慢靠近半步，随后停步保持距离',reassure:'留在原地，放低声音回应'};

function view(mon) {
  const saved = mon?.野外初遇;
  if (!saved || saved.uid !== mon.uid || !Array.isArray(saved.beats)) return null;
  return saved;
}
function observedModes(mon) { return (view(mon)?.beats || []).map(beat => beat.mode); }
function remember(mon, {mode, node, place, turn} = {}) {
  if (!Object.hasOwn(actions, mode)) throw Error('请选择观察、靠近或轻声回应。');
  const saved = view(mon);
  const previous = saved?.beats.find(beat => beat.mode === mode);
  if (previous) return previous.reply;
  const reply = mon.昵称 + (reactions[mon.图鉴编号] || fallback)[mode];
  const memory = saved || {uid:mon.uid,speciesId:mon.图鉴编号,node,place,turn,beats:[]};
  memory.beats.push({mode,turn,player:actions[mode],reply});
  mon.野外初遇 = memory;
  return reply;
}
function context(mon) {
  const saved = view(mon);
  if (!saved?.beats.length) return null;
  return {
    uid: saved.uid, 初遇图鉴编号: saved.speciesId, 地点: saved.place, 轮次: saved.turn,
    片段: saved.beats.slice(-3).map(beat => ({玩家动作:beat.player,当时反应:beat.reply})),
    边界:'这是该UID实际初遇时的观察与回应；没有增加亲密度或捕获率，不代表已经信任、同意触碰或同意被收服。',
  };
}
module.exports = {remember,context,observedModes};
