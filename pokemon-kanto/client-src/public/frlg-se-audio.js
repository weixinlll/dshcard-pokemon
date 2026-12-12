(function(root){
  'use strict';
  const revision='ce6406d8c2eaf46d543c8a2606de0c3cb1951982';
  const buffers=new Map();
  let context, manifestRequest;

  function load(signal){
    if(!manifestRequest){
      const url=new URL('./data/frlg-move-sfx.json',document.baseURI);
      manifestRequest=root.fetch(url,{signal:signal||root.AbortSignal?.timeout?.(2500)}).then(response=>{
        if(!response.ok)throw new Error('FRLG sound scores '+response.status);
        return response.json();
      }).then(manifest=>{
        if(manifest.format!=='frlg-source-sfx-adaptation-v1'||manifest.sourceRevision!==revision)throw new Error('FRLG sound score revision mismatch');
        return manifest;
      }).catch(error=>{
        manifestRequest=null;
        throw error;
      });
    }
    return manifestRequest;
  }

  function mixer({manifest, scores, audio, output, speed, muted}){
    const players=new Map(), numericIds=new Map();
    for(const [symbol,row] of scores)numericIds.set(row.songId,symbol);
    let frame=0;
    const panValue=pan=>Math.max(-1,Math.min(1,pan<0?pan/64:pan/63));
    const isMuted=()=>typeof muted==='function'?muted():muted;
    const isActive=voice=>voice&&frame<voice.endFrame;

    function stopVoice(voice){
      try{voice.source.stop();}catch{}
      voice.source.disconnect();
      voice.pan.disconnect();
      if(players.get(voice.player)===voice)players.delete(voice.player);
    }

    function setPan(pan,onlyPlayer){
      for(const [player,voice] of players){
        if((!onlyPlayer||player===onlyPlayer)&&isActive(voice))voice.pan.pan.value=panValue(pan);
      }
    }

    return {
      sound(op,[id,pan]){
        if(op==='setpan'){setPan(id);return true;}
        const symbol=typeof id==='number'?numericIds.get(id):id;
        const score=scores.get(symbol);
        if(!score)return false;
        const prior=players.get(score.player);
        // SE1 and SE2 honor the priority in the original song header.
        if(!isActive(prior)||prior.priority<=score.priority){
          if(prior)stopVoice(prior);
          const source=audio.createBufferSource(), panner=audio.createStereoPanner();
          source.buffer=score.buffer;
          source.playbackRate.value=speed*60/manifest.sourceHz;
          const looping=score.activeFrames===null;
          if(looping){
            source.loop=true;
            source.loopStart=score.loopStart;
            source.loopEnd=score.loopEnd;
          }
          source.connect(panner);
          panner.connect(output);
          const voice={source,pan:panner,player:score.player,priority:score.priority,
            endFrame:looping?Infinity:frame+score.activeFrames};
          players.set(score.player,voice);
          source.start();
        }
        if(op!=='playse'){
          const onlyPlayer=op==='playse1withpan'?1:op==='playse2withpan'?2:undefined;
          setPan(pan,onlyPlayer);
        }
        return true;
      },
      tick(nextFrame){
        frame=nextFrame;
        output.gain.value=isMuted()?0:.75;
      },
      active(){return [...players.values()].some(isActive);},
      stop(){for(const voice of players.values())stopVoice(voice);},
      dispose(){this.stop();output.disconnect();}
    };
  }

  async function prepare({moveId,scoreIds,speed=1,muted=false,signal,manifest,audio,fetcher=root.fetch?.bind(root)}){
    manifest ||= await load(signal);
    const needed=scoreIds||manifest.moves[moveId];
    if(!needed?.length||signal?.aborted)return null;
    const AudioContext=root.AudioContext||root.webkitAudioContext;
    audio ||= AudioContext ? (context ||= new AudioContext()) : null;
    if(!audio)return null;
    const scores=new Map(await Promise.all(needed.map(async symbol=>{
      const row=manifest.scores[symbol];
      const validLength=row?.activeFrames===null
        ? Number.isFinite(row.loopStart)&&Number.isFinite(row.loopEnd)&&row.loopStart>=0&&row.loopStart<row.loopEnd&&row.loopEnd<=row.seconds
        : Number.isInteger(row?.activeFrames)&&row.activeFrames>0;
      if(!validLength||!Number.isInteger(row.songId)||
        !Number.isInteger(row.priority)||![1,2].includes(row.player)||!/^se_[a-z0-9_]+\.wav$/.test(row.file)){
        throw new Error('Invalid FRLG sound score '+symbol);
      }
      const relative='assets/audio/frlg-move-sfx/'+row.file;
      const href=root.KantoAssets?.href(relative)||new URL(relative,document.baseURI).href;
      const key=href+'#'+row.sha256;
      let buffer=buffers.get(key);
      if(!buffer){
        const response=await fetcher(href,{signal,priority:'low'});
        if(!response.ok)throw new Error('FRLG sound WAV '+response.status);
        buffer=await audio.decodeAudioData(await response.arrayBuffer());
        buffers.set(key,buffer);
        if(buffers.size>32)buffers.delete(buffers.keys().next().value);
      }
      return [symbol,{...row,buffer}];
    })));
    if(signal?.aborted)return null;
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const output=audio.createGain();
    output.gain.value=(typeof muted==='function'?muted():muted)?0:.75;
    output.connect(audio.destination);
    return mixer({manifest,scores,audio,output,speed,muted});
  }

  const api={load,prepare,mixer};
  root.KantoFrlgSeAudio=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis==='object'?globalThis:window);
