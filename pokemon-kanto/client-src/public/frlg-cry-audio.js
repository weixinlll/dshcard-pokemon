(function(root){
  'use strict';
  // Original PCM and sound.c cry parameters, adapted to WebAudio. This is not
  // an emulation of m4a's compressed decoder, mixer or GBA frequency rounding.
  const modes={
    highPitch:{length:50,release:200,pitch:15800,chorus:20,volume:90},
    echoStart:{length:25,release:100,pitch:15600,chorus:192,volume:90,reverse:true},
    echoEnd:{length:140,release:220,pitch:15555,chorus:192,volume:90},
    roar1:{length:10,release:100,pitch:14848,chorus:0,volume:120},
    roar2:{length:60,release:225,pitch:15616,chorus:0,volume:120},
    growl1:{length:15,release:125,pitch:15200,chorus:0,volume:120,reverse:true},
    growl2:{length:100,release:225,pitch:15200,chorus:0,volume:120}
  };
  function plan(row,mode){
    const params=modes[mode];if(!row||!params)throw new Error('Missing source cry '+mode);
    // SetPokemonCryPitch -> TIE key + signed TUNE * 4 in TrkVolPitSet.
    const pitch=params.pitch+128,key=(pitch>>8)&127,tune=(pitch>>1)&127;
    const rate=2**((key-60+(tune-64)/64)/12);
    const chorusRate=params.chorus?2**((key-60+(((params.chorus+tune)&127)-64)/64)/12):null;
    // The unlooped sample can end before xWAIT issues EOT. After EOT, m4a
    // applies floor(envelope * release / 256) each VBlank until it reaches 0.
    const envelope=[255];let value=255;
    while(value){value=(value*params.release)>>8;envelope.push(value);}
    const frames=Math.min(Math.ceil(row.samples/row.sampleRate/rate*60),params.length+envelope.length);
    return {...params,rate,chorusRate,envelope,frames,seconds:frames/60};
  }
  let audioContext=null;
  const pcmCache=new Map();
  function pcm(row,bytes){
    const raw=new Uint8Array(bytes,row.dataOffset,row.samples),out=new Float32Array(row.samples);
    for(let i=0;i<raw.length;i++)out[i]=(raw[i]-128)/128;
    return out;
  }
  async function prepare({data,species,speed=1,muted=false,signal,fetcher=root.fetch?.bind(root),context}={}){
    const ids=[...new Set(species)];
    for(const id of ids){
      const row=data.cries?.[id];if(!row)throw new Error('Missing original cry species '+id);
      if(!pcmCache.has(id)){
        const task=(async()=>{
          const href=root.KantoAssets?.href?root.KantoAssets.href(row.file):new URL(row.file,typeof document!=='undefined'?document.baseURI:'http://localhost/').href;
          const response=await fetcher(href,{signal});if(!response.ok)throw new Error('Cry WAV '+response.status);
          return pcm(row,await response.arrayBuffer());
        })();pcmCache.set(id,task);task.catch(()=>{if(pcmCache.get(id)===task)pcmCache.delete(id);});
      }
    }
    const buffers=new Map(await Promise.all(ids.map(async id=>[id,await pcmCache.get(id)])));
    if(signal?.aborted)throw new Error('Cry preload canceled');
    const AudioContext=root.AudioContext||root.webkitAudioContext;
    const ctx=context||(AudioContext?(audioContext||=new AudioContext()):null);
    // Autoplay rejection affects audibility, never the source sample timeline.
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{});
    const voices=new Set(),master=ctx?.createGain();let complete=false;
    if(master)master.connect(ctx.destination);
    const isMuted=()=>typeof muted==='function'?muted():muted;
    function stop(){for(const voice of voices){try{voice.source.stop();}catch{}voice.source.disconnect();voice.gain.disconnect();voice.pan?.disconnect();}voices.clear();master?.disconnect();}
    return {
      play({species:id,mode,pan=0,plan:voicePlan}){
        if(!ctx)return;
        const samples=buffers.get(id);if(!samples)throw new Error('Cry was not preloaded '+id);
        const p=voicePlan||plan(data.cries[id],mode),now=ctx.currentTime;
        for(const rate of [p.rate,...(p.chorusRate?[p.chorusRate]:[])]){
          const buffer=ctx.createBuffer(1,samples.length,data.cries[id].sampleRate),channel=buffer.getChannelData(0);
          if(p.reverse){for(let i=0;i<samples.length;i++)channel[i]=samples[samples.length-1-i];}else channel.set(samples);
          const source=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
          source.buffer=buffer;source.playbackRate.value=rate*speed;
          source.connect(gain);if(stereo){stereo.pan.value=Math.max(-1,Math.min(1,pan/64));gain.connect(stereo);stereo.connect(master);}else gain.connect(master);
          const volume=p.volume/127*.65/(p.chorusRate?2:1);
          master.gain.value=isMuted()?0:1;gain.gain.setValueAtTime(volume,now);
          for(let i=1;i<p.envelope.length;i++)gain.gain.setValueAtTime(volume*p.envelope[i]/255,now+(p.length+i)/60/speed);
          const voice={source,gain,pan:stereo};voices.add(voice);
          source.onended=()=>{voices.delete(voice);source.disconnect();gain.disconnect();stereo?.disconnect();if(complete&&!voices.size)master?.disconnect();};
          const channelFrames=Math.min(Math.ceil(samples.length/data.cries[id].sampleRate/rate*60),p.length+p.envelope.length);
          source.start(now);source.stop(now+channelFrames/60/speed);
        }
      },
      tick(){if(master)master.gain.value=isMuted()?0:1;},
      finish(){complete=true;if(!voices.size)master?.disconnect();},
      stop
    };
  }
  const api={modes,plan,prepare,pcm};root.KantoFrlgCryAudio=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
