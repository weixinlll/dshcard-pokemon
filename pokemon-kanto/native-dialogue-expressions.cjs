'use strict';

// Adapter for a CURRENT, authority-selected scene's authored stageLines. The
// caller supplies the host's bound figure catalogue. This does not read a save,
// choose a story branch, modify prose/history, or manufacture director commands.
function normalizeEmotion(value, row) {
  const raw=String(value||'neutral').trim();
  const aliases={'微笑':'joy','关心':'affection','关切':'affection','温柔':'affection',curiosity:'neutral',curious:'neutral','好奇':'neutral','思索':'neutral',serious:'determined',focused:'determined','严肃':'determined','认真':'determined','凝重':'determined',happy:'joy',angry:'anger'};
  const mood=aliases[raw.toLowerCase()]||raw;
  const emotions=(row.figure||row).emotions||[];
  return emotions.find(item=>item.id===mood||item.label===mood||String(item.words||'').split(/\s+/).includes(mood))?.id||'neutral';
}
function compileNativeDialogue(scene, {characters, figures, packId} = {}) {
  if (!Array.isArray(characters) || !Array.isArray(figures)) throw new TypeError('Bound figures and character identities are required');
  const lines = [], diagnostics = [];
  const resolvePerson = line => {
    const named = characters.find(row => row.portraitSource && (row.name === line?.speaker || row.aliases?.includes(line?.speaker)) &&
      (!line.portraitId || [row.key,row.id,row.portraitSource,row.portraitSourceId].includes(line.portraitId)));
    const identity = named ? [named] : line?.portraitId
      ? characters.filter(row => row.trainerId === line.portraitId || row.key === line.portraitId || row.id === line.portraitId)
      : characters.filter(row => row.name === line?.speaker || row.aliases?.includes(line?.speaker));
    const matches = identity.length === 1 ? figures.filter(row => row.enabled !== false && row.figure?.enabled !== false && row.ref?.figureId === identity[0].id && (!packId || row.ref.packId === packId)) : [];
    return matches.length === 1 ? matches[0] : null;
  };
  for (const [index, line] of (Array.isArray(scene?.stageLines) ? scene.stageLines : []).entries()) {
    const row = resolvePerson(line);
    if (!row || !/^[a-z0-9_]+$/.test(row.actorKey || '')) {
      diagnostics.push({index, code:'speaker-unavailable', speaker:line?.speaker || '', portraitId:line?.portraitId || ''});
      continue;
    }
    const displayName = typeof line.speaker === 'string' && line.speaker.trim() ? line.speaker.trim() : row.name;
    const text = typeof line.text === 'string' ? line.text : '';
    const emotion = typeof line.emotion === 'string' && line.emotion.trim() ? line.emotion.trim() : 'neutral';
    // A bubble is one source line. Reject rather than silently changing authored
    // text, leaking a second source line, or allowing a delimiter to change identity.
    if (!text.trim() || /[\r\n]/.test(text) || /[|｜\r\n]/.test(displayName) || /[|｜\r\n]/.test(emotion)) {
      diagnostics.push({index, code:'invalid-dialogue-line'}); continue;
    }
    const result = {sourceIndex:index, speakerRef:{packId:row.ref.packId, figureId:row.ref.figureId}, actorKey:row.actorKey, displayName, text, emotion:normalizeEmotion(emotion,row)};
    // Only an exact, explicitly authored native outfit is actionable. poseIntent
    // remains prose; it never authorizes guessing a pose or inventing an outfit.
    if (line.outfitKey !== undefined) {
      if (!(row.figure || row).outfits?.some(outfit => outfit.enabled && outfit.key === line.outfitKey)) {
        diagnostics.push({index, code:'outfit-unavailable', outfitKey:line.outfitKey});
        result.outfitKey = (row.figure || row).outfits?.find(outfit => outfit.enabled && outfit.key === 'default')?.key;
      } else {
        result.outfitKey = line.outfitKey;
      }
    }
    const reactions = [];
    for (const reaction of (Array.isArray(line.reactions) ? line.reactions : [])) {
      const listener = resolvePerson(reaction);
      if (!listener || !/^[a-z0-9_]+$/.test(listener.actorKey || '')) {
        diagnostics.push({index, code:'listener-unavailable', portraitId:reaction?.portraitId || ''}); continue;
      }
      if (listener.actorKey === row.actorKey || reactions.some(value => value.actorKey === listener.actorKey)) continue;
      const mood = typeof reaction.emotion === 'string' ? reaction.emotion.trim() : 'neutral';
      if (!mood || /[|｜\r\n]/.test(mood)) {diagnostics.push({index, code:'invalid-reaction'}); continue;}
      reactions.push({actorKey:listener.actorKey, speakerRef:{packId:listener.ref.packId, figureId:listener.ref.figureId}, emotion:normalizeEmotion(mood,listener)});
    }
    if (reactions.length) result.reactions = reactions;
    lines.push(result);
  }
  const nativeUnits = lines.map(line => ({kind:'line', alias:line.actorKey, name:line.displayName, mood:line.emotion,
    text:`@bubble:${line.actorKey}|${line.displayName}|${line.emotion}|[${line.text}]`}));
  return {lines, nativeUnits, nativeSource:nativeUnits.map(unit => unit.text).join('\n\n'), diagnostics};
}

module.exports = {compileNativeDialogue,normalizeEmotion};
