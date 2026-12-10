'use strict';
// pret/pokefirered ce6406d8, battle_script_commands.c and BattleSetup_GetTerrainId.
// The stage has macro locations, so their terrain is an explicit adaptation.
const nodes=require('./public/data/map.json');
const byId=new Map(nodes.map(node=>[node.id,node]));
const types=['Grass','Grass','Ground','Water','Water','Water','Rock','Rock','Normal','Normal'];
const natureMoves=['stunspore','razorleaf','earthquake','hydropump','surf','bubblebeam','rockslide','shadowball','swift','swift'];
const secondaries=[{status:'psn'},{status:'slp'},{boosts:{accuracy:-1}},{boosts:{def:-1}},{boosts:{atk:-1}},{boosts:{spe:-1}},{volatileStatus:'confusion'},{volatileStatus:'flinch'},{status:'par'},{status:'par'}];
const ocean=new Set(['route19','route20','route21','treasure-beach','kindle-road','memorial-pillar','water-labyrinth','resort-gorgeous','water-path','green-path','outcast-island','trainer-tower','tanoby-ruins','navel-rock','birth-island']);
const buildings=new Set(['pokemon-tower','power-plant','rocket-warehouse','ember-spa']);
const mountain=new Set(['mt-ember','mt-ember-summit','canyon-entrance','sevault-canyon','ruin-valley']);
function valid(value){return Number.isInteger(value)&&value>=0&&value<10;}
function forWorld(world){
  const encounter=world?.遭遇||{},node=byId.get(world?.地图?.节点),id=node?.id;
  if(valid(encounter.battleTerrain))return encounter.battleTerrain;
  if(encounter.类型==='gym'||encounter.联盟!==undefined||buildings.has(id)||node?.kind==='interior')return 8;
  const method=encounter.方法;
  if(method==='water'||['oldrod','goodrod','superrod'].includes(method))return ocean.has(id)?4:5;
  if(['viridian-forest','berry-forest','pattern-bush'].includes(id))return 0;
  if(node?.kind==='cave'||id?.startsWith('tanoby-chamber-'))return 7;
  if(mountain.has(id))return 6;
  if(encounter.类型==='wild'&&node&&['route','coast'].includes(node.kind))return 0;
  if(node?.kind==='coast')return 2;
  return 9;
}
module.exports={valid,forWorld,types,natureMoves,secondaries};
