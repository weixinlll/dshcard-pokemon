'use strict';
const path=require('node:path');
const {readFileSync,existsSync}=require('node:fs');
const {createHash}=require('node:crypto');
const ROOT=__dirname;
const animationRuntimeFile=path.join(ROOT,'assets/web/data/frlg-animation-runtime.json');
const nativeAssets={
  ...require('./public/data/native-assets.json'),
  ...Object.fromEntries(require('./public/data/frlg-national-dex.json').species.flatMap(({sprites})=>
    [sprites['front-normal'],sprites['front-shiny']].map(({file,sha256})=>[file,'media/'+sha256+'.png']))),
};
let battleResources,stageResources;
let browserScripts;
const sourceDir=path.join(ROOT,'client-src','public');
const fromSource=existsSync(sourceDir);

// The host runs these scripts inside the trusted, isolated client. Serve the
// same source from the standalone and legacy endpoints in their original order.
function browserScript(name) {
  if(!/^[a-z-]+\.js$/u.test(name))return;
  if(fromSource){
    browserScripts??=new Map();
    if(!browserScripts.has(name)){
      const file=path.join(sourceDir,name);
      if(!existsSync(file))return;
      browserScripts.set(name,readFileSync(file,'utf8'));
    }
    return browserScripts.get(name);
  }
  if(!browserScripts){
    const client=readFileSync(path.join(ROOT,'client.js'),'utf8');
    browserScripts=new Map(Array.from(client.matchAll(/^\/\/ KANTO PUBLIC SCRIPT ([a-z-]+\.js)\r?\n([\s\S]*?)^\/\/ KANTO END PUBLIC SCRIPT$/gmu),
      ([,file,source])=>[file,source]));
  }
  return browserScripts.get(name);
}

function scriptRevision(name){
  const source=browserScript(name);
  if(!source)throw Error(`Missing shared browser script: ${name}`);
  // This is the release data's CRLF digest, independent of the local checkout.
  return createHash('sha256').update(source.replace(/\r?\n/g,'\r\n')).digest('hex').slice(0,16);
}

function battleView(){
  return battleResources??={
      html: readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8'),
      sourceAnimationRevision: scriptRevision('frlg-source-animation.js'),
      runtimeRevision: createHash('sha256').update(readFileSync(animationRuntimeFile)).digest('hex'),
      sourceCryRevision: scriptRevision('frlg-cry-audio.js'),
      sourceAdaptersBundled: true,
      nativeRuntimeData:{
        __KANTO_NATIVE_ASSETS__:nativeAssets,
        __KANTO_AUDIO_MANIFEST__:JSON.parse(readFileSync(path.join(ROOT,'public/data/audio.json'),'utf8')),
      },
      css: ['style.css','battle-theme.css','tools-panel.css','cosmetic-fx.css','shiny-fx.css','important-battle.css','battle-camera.css','doubles-ui.css','classic-services.css','map-panzoom.css','journey-ui.css','party-summary.css','battle-readability.css','journey-modern.css','field-guide.css'].map(file => readFileSync(path.join(ROOT, 'public', file), 'utf8')).join('\n'),
  };
}
function stageView(){
  if(stageResources)return stageResources;
  const {catalog}=require('./engine.cjs'),stageCast=require('./stage-cast.cjs');
  return stageResources={
      nativeAssets,
      castVoices:require('./public/data/cast-voices.json'),
      css: ['native-stage.css','shiny-fx.css','battle-camera.css'].map(file=>readFileSync(path.join(ROOT,'public',file),'utf8')).join('\n'),
      audio: JSON.parse(readFileSync(path.join(ROOT, 'public', 'data', 'story-audio.json'), 'utf8')),
      scenery:JSON.parse(readFileSync(path.join(ROOT,'public','data','backgrounds.json'),'utf8')).filter(item=>item.sceneTags?.length),
      trainers: stageCast.trainers,
      npcPortraits:{version:2,entries:stageCast.profiles},
      species: [...catalog.species.map(({id,name,english,heightMeters})=>({id,name,english,heightMeters})),
        ...require('./gen3-guest-species.cjs').appearances.map(({id,name,key})=>({id,name,english:key}))],
  };
}
module.exports={battleView,stageView,browserScript,nativeAssets,animationRuntimeFile};
