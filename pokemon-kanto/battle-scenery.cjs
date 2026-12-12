'use strict';
const nodes=require('./public/data/map.json');
const catalog=require('./public/data/battle-scenes.json');
const byId=new Map(catalog.scenes.map(row=>[row.id,row]));
const nodeScenes={
 'viridian-forest':'forest-path','berry-forest':'forest-clearing','pattern-bush':'forest-clearing','mt-moon':'lunar-cave','rock-tunnel':'rock-tunnel','diglett-cave':'diglett-tunnel','dunsparce-tunnel':'diglett-tunnel',seafoam:'ice-cavern','icefall-cave':'ice-cavern','icefall-1f':'ice-cavern','icefall-b1f':'ice-cavern','icefall-back':'ice-cavern','victory-road':'victory-cavern','cerulean-cave':'cerulean-cavern','pokemon-tower':'haunted-tower','power-plant':'power-plant','rocket-warehouse':'rocket-hideout','mt-ember':'volcanic-island','mt-ember-summit':'volcanic-island','ruby-path':'volcanic-island',cinnabar:'volcanic-island','bond-bridge':'bridge',route24:'bridge',route25:'riverside',route12:'riverside',route13:'riverside','water-path':'riverside','green-path':'forest-path','tanoby-key':'tropical-ruins','tanoby-ruins':'tropical-ruins','dotted-hole':'tropical-ruins','ruin-valley':'tropical-ruins','sevault-canyon':'canyon','canyon-entrance':'canyon','navel-rock':'mountain-trail','birth-island':'tropical-ruins',route19:'open-sea',route20:'open-sea',route21:'open-sea','water-labyrinth':'open-sea',safari:'forest-clearing',indigo:'league-arena','trainer-tower':'league-arena','orange-pummelo':'league-arena','kindle-road':'beach','cape-brink':'mountain-trail','treasure-beach':'beach','memorial-pillar':'beach','resort-gorgeous':'beach','outcast-island':'beach'
};
const gyms={pewter:'rock-gym',cerulean:'water-gym',vermilion:'electric-gym',celadon:'grass-gym',fuchsia:'poison-gym',saffron:'psychic-gym',cinnabar:'fire-gym',viridian:'rock-gym'};
// The arena selected here is also used when previewing its trophy in the atelier.
const rematchFields={
 brock:'rock-gym',misty:'water-gym',lt_surge:'electric-gym',erika:'grass-gym',koga:'poison-gym',sabrina:'psychic-gym',blaine:'fire-gym',giovanni:'rock-gym',
 lorelei:'league-arena',bruno:'league-arena',agatha:'league-arena',lance:'league-arena',champion:'league-arena',
 rival:'research-lab','rival-route22':'meadow-day','rocket-bridge':'bridge','silph-showdown':'silph-office','rocket-moon':'lunar-cave',
 'ash-cerulean':'water-gym','ash-cinnabar':'fire-gym','brock-tunnel':'rock-tunnel','misty-cape':'riverside','erika-road':'meadow-day','sabrina-focus':'psychic-gym',
 apollo:'rocket-hideout',athena:'silph-office',lambda:'rocket-hideout',lance_rocket:'power-plant',rocket_viridian:'rocket-hideout'
};
const atelierFields={
 starfall:'mountain-trail',
 ...Object.fromEntries(Object.entries(rematchFields).map(([key,id])=>['hell-'+key.replaceAll('_','-'),id])),
 'hell-rocket-celadon':'rocket-hideout','hell-first-win':'league-arena',
 press:'forest-path',pulley:'victory-cavern',flag:'ship-deck',parcel:'rocket-hideout',meter:'volcanic-island',boot:'bridge',
 compass:'lab-courtyard',herb:'forest-path',tide:'open-sea',helix:'lunar-cave',lamp:'haunted-tower',switch:'power-plant',lotus:'grass-gym',
 bells:'city-plaza',frost:'ice-cavern',lock:'silph-office',tracks:'lunar-cave',beacon:'fire-gym',silk:'forest-clearing',echo:'riverside',
 flying:'mountain-trail',embers:'volcanic-island',veil:'poison-gym',koi:'riverside',whale:'open-sea',wings:'meadow-evening'
};
function battleSceneFor(world){
 const nodeId=world?.地图?.节点||'pallet',node=nodes.find(row=>row.id===nodeId),encounter=world?.遭遇||{},tag=String(encounter.sceneTag||world?.剧情?.剧场?.sceneTag||'');
 let id;
 if(rematchFields[encounter.hellRematchKey])id=rematchFields[encounter.hellRematchKey];
 else if(encounter.campaignId||Number.isInteger(encounter.联盟)||tag.startsWith('elite:')||tag==='tournament')id='league-arena';
 else if(encounter.类型==='gym')id=gyms[nodeId]||'league-arena';
 else if(tag==='ss-anne'||/圣特安努|圣安奴/.test(encounter.地点||''))id='ship-deck';
 else if(tag==='silph-company'||tag.includes('silph'))id='silph-office';
 else if(tag==='rocket-base'||encounter.rocketEventId||encounter.火箭队事件)id='rocket-hideout';
 else if(tag==='pokemon-mansion'||tag==='mansion')id='mansion';
 else if(['ash-cerulean','ash-cinnabar'].includes(encounter.specialId))id='league-arena';
 else if(nodeId==='pallet')id=require('./scene-context.cjs').isOpeningLab(world)?'research-lab':'lab-courtyard';
 else if(nodeId.startsWith('tanoby-'))id='tropical-ruins';
 else if(nodeId.startsWith('lost-cave')||nodeId==='altering-cave')id='cerulean-cavern';
 else id=nodeScenes[nodeId]||(node?.region==='orange'||node?.kind==='island'||node?.kind==='coast'?'beach':node?.kind==='cave'?'rock-tunnel':node?.kind==='interior'?'silph-office':node?.kind==='town'?'city-plaza':/^route(?:3|4|9|10|23)$/.test(nodeId)?'mountain-trail':'meadow-day');
 const time=String(encounter.时段||world?.地图?.时段||world?.时间?.时段||'').toLowerCase();
 if(/夜|night/.test(time)){if(id==='meadow-day')id='meadow-night';else if(['forest-path','forest-clearing'].includes(id))id='forest-night';}
 else if(/傍晚|黄昏|evening|dusk/.test(time)&&id==='meadow-day')id='meadow-evening';
 const row=byId.get(id);if(!row)throw Error('缺少战斗场景配置：'+id);
 return {id:row.id,name:row.name,image:row.image,platform:row.platform,ground:row.ground};
}
module.exports={battleSceneFor,atelierFields,fields:catalog.scenes};
