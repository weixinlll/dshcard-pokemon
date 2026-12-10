const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

const plugin = path.resolve(__dirname, '..');

function entries() {
  const rows = JSON.parse(fs.readFileSync(path.join(plugin, 'lore/person.json'), 'utf8'));
  return {rows, byName: name => rows.find(row => row.startsWith(`人物：${name}；`))};
}

test('core character profiles contain narrative identity and staged growth', () => {
  const {byName} = entries();
  for (const name of ['小智','小霞','小刚','赤红','小茂','竹兰','露璃娜','科拿','梨花','玛俐','卡露乃','雅典娜','大木博士']) {
    const row = byName(name);
    assert.ok(row, `missing person ${name}`);
    assert.match(row, /人物底色：\S/, `${name}: missing essence`);
    assert.match(row, /说话方式：\S/, `${name}: missing voice`);
    assert.match(row, /成长脉络：\s+1\. /, `${name}: missing staged arc`);
  }
});

test('gym and league stages retain separate standard, enhanced, extreme and rematch teams', () => {
  const {byName} = entries();
  for (const name of ['小刚','小霞','马志士','莉佳','阿桔','娜姿','夏伯','科拿','希巴','菊子','渡']) {
    const row = byName(name);
    for (const label of ['标准阵容','强化阵容','极难阵容','冠军后再战阵容']) {
      assert.ok(row.includes(`【${label}】`), `${name}: missing ${label}`);
    }
  }
});

test('Rocket executive encyclopedia teams use the live chapter and rematch rosters', () => {
  const {byName}=entries(),bosses=require('../boss-profiles.cjs'),{teamFor}=require('../league-rematches.cjs');
  const seen=new Set();
  for(const [name,id] of [['阿波罗','apollo'],['雅典娜','athena'],['兰斯','lance_rocket'],['拉姆达','lambda']]){
    const text=byName(name);
    assert.ok(text.includes('【标准阵容】')&&text.includes('【冠军后再战阵容】'));
    const roster=rows=>rows.map(row=>'#'+String(row.speciesId).padStart(4,'0'));
    for(const number of roster(bosses.build(id).team))assert.ok(text.includes(number),name+' chapter '+number);
    const rematch=text.split('【冠军后再战阵容】')[1].split('\n\n')[0];
    for(const number of roster(teamFor(id))){
      assert.ok(rematch.includes(number),name+' rematch '+number);
      assert.ok(!seen.has(number),name+' shared executive rematch species '+number);
      seen.add(number);
    }
  }
});

test('team text includes names, levels and authoritative source without claiming canon', () => {
  const {byName} = entries();
  const misty = byName('小霞');
  assert.match(misty, /海星星（#0120）/);
  assert.match(misty, /等级：18／21/);
  assert.match(misty, /以本局 MVU 为准/);
});

test('lore index and person payload agree on person count and aliases', () => {
  const {rows, byName} = entries();
  const index = JSON.parse(fs.readFileSync(path.join(plugin, 'lore-index.json'), 'utf8'));
  assert.equal(rows.length, index.counts.person);
  for (const name of ['小智','小霞','竹兰','露璃娜','科拿','梨花']) {
    const person = index.rows.find(row => row.kind === 'person' && row.title === name);
    assert.ok(person, `missing indexed person ${name}`);
    assert.ok(person.aliases.includes(name));
    assert.ok(byName(name));
  }
});

test('lore generation is deterministic apart from manifest timestamp', () => {
  const files = ['lore-index.json','lore/person.json','lore/person-rosters.json'];
  const before = Object.fromEntries(files.map(file => [file, fs.readFileSync(path.join(plugin, file), 'utf8')]));
  execFileSync(process.execPath, [path.join(plugin, 'lore/build-lore.cjs')], {stdio:'pipe'});
  for (const file of files) assert.equal(fs.readFileSync(path.join(plugin, file), 'utf8'), before[file], `${file}: unstable output`);
});
