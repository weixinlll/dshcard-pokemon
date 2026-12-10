'use strict';

const data = file => require('../public/data/' + file + '.json');
const places = data('map');
const byPlace = new Map(places.map(row => [row.id, row]));
const placeName = id => byPlace.get(id)?.name || '';
const placeAliases = {
  pallet:['大木研究所','大木博士研究所','Pallet Town'],
  viridian:['常磐市','Viridian City'],
  'viridian-forest':['常磐森林','Viridian Forest'],
  pewter:['深灰市','Pewter City'],
  cerulean:['Cerulean City'],
  vermilion:['枯叶港','Vermilion City'],
  lavender:['紫苑镇','Lavender Town'],
  celadon:['彩虹市','Celadon City'],
  fuchsia:['浅红市','Fuchsia City'],
  saffron:['Saffron City'],
  cinnabar:['Cinnabar Island'],
  indigo:['石英高原','Indigo Plateau'],
};
const lines = values => values.filter(Boolean).join('\n\n');
const labelled = (label, value) => value ? label + '：' + value : '';
const values = rows => [...new Set(rows.filter(Boolean))];
const source = file => 'public/data/' + file + '.json';
const category = {location:'地点',quest:'委托',event:'剧情'};
const placeKind = {town:'城镇',route:'道路',cave:'洞窟',coast:'海岸',island:'岛屿'};

function firstScene(row) {
  return row.opening || row.summary || row.description || row.conversation?.focus ||
    row.stages?.[0]?.text || row.stages?.[0]?.description || '';
}

function journeyRows() {
  const rows = [];
  const add = (kind, file, row, context) => {
    const {places, actor, aliases=[], related=[], locked=false, body, summary}=context;
    rows.push({
      id:kind + ':' + row.id, kind, title:category[kind] + '｜' + row.title,
      aliases:values([row.id,row.title,...aliases]), places, actor, related:values(related), locked,
      summary, content:body, sources:[source(file)],
    });
  };
  for (const place of places) {
    const neighbors = place.links.map(placeName).filter(Boolean);
    const detail = placeKind[place.kind] || '旅行地点';
    add('location','map',{...place,title:place.name},{
      places:[place.id],aliases:placeAliases[place.id],
      summary:detail + (neighbors.length ? ' · 接邻 ' + neighbors.join('、') : ''),
      body:lines([place.name + '是旅行地图上的' + detail + '。',
        labelled('相邻地点',neighbors.join('、')),
        Number.isInteger(place.requiresBadges) && place.requiresBadges > 0 ? '地图基础门槛为 ' + place.requiresBadges + ' 枚徽章。' : '',
        '此处只列地理关系。跨区、秘传招式、剧情通行及野外相遇以当前舞台与存档为准。',
        '可按地点查阅委托和剧情；面对具体人物时，再按姓名查人物条目。']),
    });
  }
  for (const file of ['npc-quests','deep-quests','character-duel-quests','mythical-quest-stories','legendary-quest-stories','celebi-return-quest']) {
    for (const row of data(file)) {
      const primary=row.location || row.contact?.node;
      const actor=row.npcName || row.contact?.npcName || '';
      const premise=firstScene(row);
      const firstStep=row.stages?.[0];
      const objectiveNode=row.objective?.node || firstStep?.objective?.node;
      const placeList=values([primary,objectiveNode,row.encounterNode]);
      const related=[row.mergedInto,row.followupOf,row.fieldScene];
      add('quest',file,row,{
        places:placeList,actor,related,locked:Boolean(row.legacyOnly||row.mergedInto||row.gates?.nationalDex||row.followupOf),
        summary:[placeName(primary),actor,(premise||row.title).slice(0,94)].filter(Boolean).join(' · '),
        body:lines([labelled('委托人',actor),labelled('接洽地点',placeName(primary)),premise,
          firstStep?.title ? '第一步「' + firstStep.title + '」' + (firstStep.description ? '。'+firstStep.description : '') : '',
          labelled('关联地点',placeList.slice(1).map(placeName).filter(Boolean).join('、')),
          row.mergedInto ? '这段内容已并入委托「'+row.mergedInto+'」。' : '',
          '以上是预设开场。当前目标、阶段、交付条件与报酬以上一轮回执和本局 MVU 为准。']),
      });
    }
  }
  const campaign=data('kanto-campaign');
  const events=[
    ...['kanto-story-events','character-relationship-events','character-personal-events','character-city-events','route-sign-events','journey-short-scenes']
      .flatMap(file=>data(file).map(row=>[file,row])),
    ...[campaign.prologue,...campaign.chapters,campaign.tournament,...(campaign.ceruleanPostgame?.steps||[])]
      .map(row=>['kanto-campaign',row]),
  ];
  for (const [file,row] of events) {
    const location=row.node || row.location || row.entryNode;
    const actors=values([row.speaker,row.actor,...(row.speakers||[]).map(actor=>actor.name)]);
    const premise=firstScene(row);
    const related=[row.questId,row.mergedInto,row.requires?.completedOrdinaryQuest?.id,row.requires?.deliveredCharacterDuel?.questId,
      ...Object.keys(row.requires?.completedEventChoices||{})];
    add('event',file,row,{
      places:values([location]),actor:actors.join('、'),related,aliases:[row.followupLabel],
      locked:Boolean(row.hideUntilReady||row.mergedInto||row.prerequisites||Object.keys(row.requires||{}).length||
        file==='character-relationship-events'||file==='journey-short-scenes'||file==='kanto-campaign'&&row.id!==campaign.prologue.id),
      summary:[placeName(location),...actors,(premise||row.title).slice(0,94)].filter(Boolean).join(' · '),
      body:lines([labelled('发生地点',placeName(location)),labelled('当事人物',actors.join('、')),premise,
        '这一幕使用预设开场；是否已解锁、是否已发生，以及曾选过哪条分支，均以现场状态与存档为准。']),
    });
  }
  return rows;
}

module.exports={journeyRows};
