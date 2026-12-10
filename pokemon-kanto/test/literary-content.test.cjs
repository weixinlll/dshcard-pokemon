const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');

const plugin = path.resolve(__dirname, '..');
// These twelve authored content tables are the original Y3.27 comparison baseline.
const baseline = JSON.parse(gunzipSync(fs.readFileSync(path.join(__dirname, 'fixtures/y327-story-content.json.gz'))));

const textKeys = new Set([
  'title', 'description', 'opening', 'text', 'reply', 'revisit', 'ending',
  'afterimage', 'focus', 'beats', 'questions', 'pacing', 'stageLines', 'echo', 'aftermath',
  'approachText', 'observeText', 'leaveText', 'returnText', 'reportPrompt',
  'fieldReportPrompt', 'followupPrompt', 'partnerText', 'partnerReply', 'clues',
  'completionTalkLabel', 'memoryBoundary', 'character', 'followupLabel', 'offer', 'receipt',
  'cue', 'detail', 'name',
]);
const structuralContainers = new Set([
  'stages', 'steps', 'choices', 'relationship', 'reward', 'gift', 'requires', 'flags',
  'payload', 'existingEncounter', 'performance', 'variants', 'fieldProp', 'eventEchoes',
  'chapterEchoes', 'aftermath', 'clues', 'gates', 'objective', 'duel', 'encounter',
  'stageLines', 'conversation', 'prop', 'phrasing', 'intentPhrases', 'contact', 'aftermathEmotions',
]);
const choicesContainer = /^(?:\$|\.*\.)?(?:stages|steps|choices|variants)(?:\]|$)/;
const sceneContainer = /(?:conversation|encounter|aftermath|stageLines|fieldProp|clues)$/;

function allowed(p) {
  p = p.replace(/\[\d+\]/g, '[]');
  if (p === '$' || /^\$\[\]$/.test(p) || /\[\]$/.test(p) || structuralContainers.has(p.split('.').at(-1))) return true;
  const parts = p.split('.').slice(1);
  const parent = parts.slice(0, -1);
  const key = parts.at(-1);
  if (['requires', 'flags', 'payload', 'existingEncounter', 'reward', 'gates', 'objective', 'performance', 'relationship', 'intentPhrases'].some((v) => parent.includes(v))) return false;
  if (key === 'id') return false;
  // Option labels and phrase intent are structural/input data, never prose.
  if (choicesContainer.test(p) && ['label', 'id', 'success', 'defer', 'nextStage'].includes(key)) return false;
  if (key === 'label' || key === 'intentPhrases') return false;
  if (sceneContainer.test(p) && !['speaker', 'portraitId', 'emotion', 'outfitKey'].includes(key)) return true;
  if (['eventEchoes', 'chapterEchoes', 'lines'].some((v) => parent.includes(v))) return true;
  return textKeys.has(key);
}

function compare(before, after, p, file, violations) {
  if (JSON.stringify(before) === JSON.stringify(after)) return;
  if (!allowed(p)) {
    violations.push({ file, path: p, before, after });
    return;
  }
  if (Array.isArray(before) && Array.isArray(after)) {
    assert.equal(after.length, before.length, `${file} ${p}: array length changed`);
    before.forEach((v, i) => compare(v, after[i], `${p}[${i}]`, file, violations));
    return;
  }
  if (before && after && typeof before === 'object' && typeof after === 'object') {
    assert.deepEqual(Object.keys(after).sort(), Object.keys(before).sort(), `${file} ${p}: keys changed`);
    for (const key of Object.keys(before)) compare(before[key], after[key], `${p}.${key}`, file, violations);
  }
}

for (const [file, before] of Object.entries(baseline)) {
  test(`${file}: prose-only changes; schema and mechanics match Y3.27`, (t) => {
    const after = JSON.parse(fs.readFileSync(path.join(plugin, 'public/data', `${file}.json`), 'utf8'));
    const violations = [];
    compare(before, after, '$', file, violations);
    assert.deepEqual(violations, [], `Non-whitelisted changes in ${file}:\n${JSON.stringify(violations, null, 2)}`);
    assert.equal(after.length, before.length, `${file}: entry count changed`);
    let polished = 0;
    before.forEach((old, i) => {
      const item = after[i];
      const titleChanged = item.title !== old.title;
      const core = (x) => [x.opening, x.description, x.stages?.[0]?.text, x.stages?.[0]?.stageLines?.[0]?.text, x.steps?.[0]?.text];
      if (!titleChanged || !core(item).some((v, j) => v && v !== core(old)[j])) return;
      assert.equal(item.id, old.id, `${file}[${i}]: ID changed`);
      polished += 1;
    });
    if (!polished) {
      t.skip('No polished entries yet; schema/mechanics still checked against Y3.27.');
      return;
    }
    t.diagnostic(`${polished}/${after.length} entries polished`);
  });
}
