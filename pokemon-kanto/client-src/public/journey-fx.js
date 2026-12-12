(function(root){
  'use strict';
  const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const history=new Map();
  const presented=new Set();

  const badgeNames=['岩石徽章','蓝色徽章','橙色徽章','彩虹徽章','粉红徽章','金色徽章','深红徽章','绿色徽章'];
  const badgeColors=['#d5deeb','#74dfff','#ffc552','#f28cd6','#ed93bb','#f4d668','#ff775d','#78edba'];
  const trailProfiles={
    'journey-firstlight':{shape:'star',flow:'orbit',count:13},
    'journey-routeone':{shape:'leaf',flow:'wind',count:12},
    'journey-fieldnotes':{shape:'star',flow:'orbit',count:14},
    'journey-forestcare':{shape:'star',flow:'rise',count:12},
    'journey-stoneledger':{shape:'crystal',flow:'rise',count:12},
    'journey-waterstudy':{shape:'drop',flow:'wave',count:14}
  };
  function fleck(ctx,shape,size){
    ctx.beginPath();
    if(shape==='leaf'){
      ctx.moveTo(-size,0);ctx.quadraticCurveTo(0,-size,size,0);ctx.quadraticCurveTo(0,size,-size,0);
    }else if(shape==='drop'){
      ctx.moveTo(0,-size);ctx.quadraticCurveTo(size*1.25,size*.55,0,size);ctx.quadraticCurveTo(-size*1.25,size*.55,0,-size);
    }else if(shape==='crystal'){
      ctx.moveTo(0,-size);ctx.lineTo(size*.62,0);ctx.lineTo(0,size);ctx.lineTo(-size*.62,0);
    }else{
      for(let i=0;i<8;i++){
        const angle=i*TAU/8,length=i%2?size*.22:size;
        ctx.lineTo(Math.cos(angle)*length,Math.sin(angle)*length);
      }
    }
    ctx.closePath();ctx.fill();
  }
  function journeyTrail(ctx,profile,colors,t,cx,cy,r,alpha,count,variant){
    const glow=colors[1]||colors[0];
    for(let i=0;i<count;i++){
      const seed=((i*97+variant*13)%127)/127,age=(t*.52+seed)%1,a=i*2.39996+t*.8+variant*.01;
      let x=Math.cos(a)*r*(.55+seed*.53),y=Math.sin(a)*r*.23-age*r*.74;
      if(profile.flow==='wind'){x=(age-.5)*r*2.05;y=-r*(seed*.58+Math.sin(age*Math.PI)*.37);}
      if(profile.flow==='wave'){x=Math.cos(a)*r*(.55+age*.52);y=Math.sin(a)*r*.26-Math.sin(age*Math.PI)*r*.56;}
      ctx.save();ctx.translate(cx+x,cy+y);ctx.rotate(a+age);
      ctx.globalAlpha=alpha*Math.sin(Math.PI*age)*(.55+seed*.43);
      ctx.fillStyle=i%3?colors[0]:glow;
      fleck(ctx,profile.shape,2.5+seed*4);
      ctx.restore();
    }
    if(profile.flow==='wave'||profile.flow==='orbit'){
      for(let i=0;i<2;i++){
        const beat=(t*.52+i*.5)%1;
        ctx.globalAlpha=alpha*(1-beat)*.58;ctx.strokeStyle=i?glow:colors[0];ctx.lineWidth=1.45;
        ctx.beginPath();ctx.ellipse(cx,cy,r*(.38+beat*.61),r*(.11+beat*.2),-.13,beat*.9,TAU*.87);ctx.stroke();
      }
    }
  }
  function field(ctx,effect,time,width,height,style='aura'){
    const id=String(effect.particleId||'');
    const hell=id.startsWith('hell-'),profile=trailProfiles[id],colors=effect.colors||['#9dccf8','#f1f4ff','#b98af3'];
    if(!hell&&!profile)return;
    const scale=clamp(Number(effect.scale)||1,.7,1.8),speed=clamp(Number(effect.speed)||1,.5,1.8),t=time*speed;
    const loop=style==='aura'||style==='thumbnail',bloom=loop?1:smooth(t/.28),release=loop?1:1-smooth((t-1.02)/.53);
    const alpha=bloom*release;if(alpha<=0)return;
    const cx=width*.5,cy=height*.73,r=Math.min(width*.43,height*.48)*scale,phase=t*.72;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    const count=Math.min(40,Math.max(6,Math.round((effect.particleCount||24)*(profile?profile.count/24:.65))));
    if(profile){journeyTrail(ctx,profile,colors,t,cx,cy,r,alpha,count,effect.seed||1);ctx.restore();return;}
    for(let n=0;n<2;n++){
      ctx.save();ctx.translate(cx,cy);ctx.scale(1,.28+n*.07);ctx.rotate(phase*(n%2?-1:1));
      ctx.globalAlpha=alpha*(n?.42:.72);ctx.strokeStyle=colors[n%colors.length];ctx.lineWidth=n?1.1:2.2;
      const radius=r*(.58+n*.15)*(.55+.45*bloom);
      for(let arc=0;arc<3;arc++){ctx.beginPath();ctx.arc(0,0,radius,arc*TAU/3,arc*TAU/3+1.48);ctx.stroke();}
      ctx.restore();
    }
    for(let n=0;n<count;n++){
      const seed=((n*97+(effect.seed||1)*13)%997)/997,a=n*2.399963+phase*(n%2?-1:1),age=(t*.31+seed)%1;
      const orbit=r*(.66+seed*.43),x=cx+Math.cos(a)*orbit,y=cy+Math.sin(a)*orbit*.32-age*r*1.35;
      const strength=Math.sin(age*Math.PI)*alpha;
      ctx.globalAlpha=strength*.9;ctx.strokeStyle=colors[n%colors.length];ctx.fillStyle=ctx.strokeStyle;ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(x-Math.cos(a+.2)*10,y+8);ctx.lineTo(x,y);ctx.stroke();
      ctx.save();ctx.translate(x,y);ctx.rotate(a);fleck(ctx,n%4?'crystal':'star',2.1+seed*3.4);ctx.restore();
    }
    ctx.restore();
  }
  function strike(container,{x=.5,y=.5,type='Normal',angle=-.65,critical=false,power=40,speed=1}={}){
    if(!container||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return()=>{};
    const palettes={Fire:['#ff693c','#ffdb77'],Water:['#55cfff','#e0f8ff'],Electric:['#ffce3b','#fff8bc'],Grass:['#74e3a3','#d6ffb7'],Ice:['#8beeff','#f4ffff'],Psychic:['#df7dff','#ffe6ff'],Ghost:['#a78bff','#eadbff'],Poison:['#ce80ef','#f8b6ed'],Dragon:['#9486ff','#ffb1e0'],Dark:['#a79bcb','#e4d0fa'],Fighting:['#ed9677','#ffdfb5'],Rock:['#d6b38e','#fff0cc'],Ground:['#d6b38e','#fff0cc'],Steel:['#c8e6ee','#f6ffff']};
    const colors=palettes[type]||['#d6e8ff','#fff5df'],canvas=root.document.createElement('canvas');
    const radius=Math.min(container.clientWidth,container.clientHeight)*(.075+Math.min(120,power)*.00035)*(critical?1.32:1);
    const size=Math.max(24,Math.ceil(radius*3+20)),dpr=Math.min(1.5,root.devicePixelRatio||1);
    canvas.width=canvas.height=Math.ceil(size*dpr);
    canvas.className='kanto-hit-lens';canvas.setAttribute('aria-hidden','true');
    Object.assign(canvas.style,{position:'absolute',left:(x*100)+'%',top:(y*100)+'%',width:size+'px',height:size+'px',transform:'translate(-50%,-50%)',zIndex:'35',pointerEvents:'none'});
    container.appendChild(canvas);
    const ctx=canvas.getContext('2d');
    let raf=0,elapsed=0,last=0,done=false;const duration=(critical?370:235)/Math.max(1,speed);
    const stop=()=>{if(done)return;done=true;root.cancelAnimationFrame(raf);canvas.remove();};
    const tick=now=>{
      if(done)return;elapsed+=last?Math.min(now-last,60):0;last=now;const t=clamp(elapsed/duration),fade=(1-t)**1.5;
      if(ctx){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,size,size);ctx.translate(size/2,size/2);
        const r=radius*(.22+.78*(1-(1-t)**3));
        const shape=({Grass:'leaf',Ice:'crystal',Water:'drop',Rock:'crystal',Steel:'crystal'})[type]||'star';
        ctx.globalCompositeOperation='source-over';ctx.lineCap='round';
        // Register the contact point in dark ink before the coloured accent travels outward.
        ctx.save();ctx.rotate(angle);ctx.globalAlpha=fade*.71;ctx.fillStyle='#263d3b';
        ctx.beginPath();ctx.moveTo(-r*.84,r*.18);ctx.lineTo(r*.58,-r*.18);
        ctx.lineTo(r*.85,-r*.15);ctx.lineTo(-r*.52,r*.23);ctx.closePath();ctx.fill();
        ctx.restore();
        ctx.strokeStyle=colors[0];ctx.lineWidth=critical?2.3:1.4;ctx.globalAlpha=fade*.87;
        if(type==='Water'){
          ctx.beginPath();ctx.ellipse(0,0,r,r*.43,angle,0,TAU);ctx.stroke();
        }else if(type==='Electric'){
          for(let n=0;n<3;n++){
            const a=angle+n*TAU/3;ctx.save();ctx.rotate(a);
            ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(r*.36,-r*.18);ctx.lineTo(r*.45,r*.12);ctx.lineTo(r,0);ctx.stroke();ctx.restore();
          }
        }else if(type!=='Fire'){
          ctx.save();ctx.rotate(angle);ctx.beginPath();ctx.moveTo(-r*.64,r*.14);
          ctx.quadraticCurveTo(0,-r*.16,r*.78,0);ctx.stroke();ctx.restore();
        }
        for(let n=0;n<(critical?12:7);n++){
          const a=n*2.399963+angle,seed=(n*47%101)/101,reach=r*(.55+seed*.63);
          const py=Math.sin(a)*reach*(type==='Water'?.63:.81)-(type==='Fire'?t*radius*.65:0);
          ctx.save();ctx.translate(Math.cos(a)*reach,py);ctx.rotate(a+t);ctx.globalAlpha=fade*(.4+seed*.58);ctx.fillStyle=colors[n%2];
          fleck(ctx,shape,2+seed*(critical?5:3));
          ctx.restore();
        }
        if(critical){
          ctx.globalAlpha=(1-smooth(t/.48))*.88;ctx.fillStyle=colors[1];fleck(ctx,'star',r*.55);
        }
      }
      if(t<1&&!root.document.hidden)raf=root.requestAnimationFrame(tick);else stop();
    };
    raf=root.requestAnimationFrame(tick);return stop;
  }
  const CSS=`
  .kanto-moment-host{position:absolute;inset:0;pointer-events:none;z-index:18}
  .kanto-moment-host .kanto-moment{position:absolute;inset:114px auto auto max(22px,env(safe-area-inset-left));max-inline-size:min(326px,calc(100% - 44px));font:14px/1.5 system-ui,"Microsoft YaHei",sans-serif;color:#f8f1e3}
  .kanto-moment-host .kanto-moment-main{display:grid;grid-template-columns:30px minmax(0,1fr);gap:1px 11px;align-items:center;padding:10px 14px 11px;background:#162d38f7;border:1px solid #a7bfbb68;border-radius:6px;box-shadow:0 8px 24px #10252b40;animation:moment-enter .24s ease-out both}
  .kanto-moment-host .kanto-moment-emblem{width:27px;height:27px;color:var(--moment-accent);grid-row:1/4;align-self:start;margin-top:2px}
  .kanto-moment-host .kanto-moment-eyebrow{grid-column:2;color:#bacbc9;font-size:11px;letter-spacing:.04em}
  .kanto-moment-host .kanto-moment-title{grid-column:2;margin:0;color:#f9e7ce;font-size:16px;line-height:1.4;font-weight:680}
  .kanto-moment-host .kanto-moment-detail{grid-column:2;margin:3px 0 0;color:#d9e3dd;font-size:12px;white-space:pre-line}
  .kanto-moment-host .kanto-moment-thumbnail{width:28px;height:28px;grid-row:1/4;background-size:400% 300%;background-position:33.333% 0}
  .kanto-moment-host .kanto-moment.is-leaving .kanto-moment-main{animation:moment-leave .2s ease-in both}
  .kanto-moment-host .kanto-moment.is-reduced .kanto-moment-main{animation:none}
  @keyframes moment-enter{from{opacity:0;translate:0 4px}to{opacity:1;translate:none}}
  @keyframes moment-leave{to{opacity:0}}
  @media(max-width:640px){.kanto-moment-host .kanto-moment{inset:110px auto auto 12px;max-inline-size:min(304px,calc(100% - 24px))}}
  @media(prefers-reduced-motion:reduce){.kanto-moment-host .kanto-moment-main{animation:none!important}}
  .kanto-moment-host .kanto-moment-main{grid-template-columns:48px minmax(0,1fr);padding:11px 16px 12px 12px;border:1px solid #81755c;border-left:4px solid #9b382b;border-radius:0;background:#ede4cf;box-shadow:3px 3px 0 #28382d4f;color:#283f3a}
  .kanto-moment-host .kanto-moment-emblem{width:43px;height:43px;color:#a03a2b;rotate:-7deg}
  .kanto-moment-host .kanto-moment-eyebrow{color:#794735}
  .kanto-moment-host .kanto-moment-title{color:#263d38;font:760 20px/1.5 "Noto Serif SC",SimSun,serif}
  .kanto-moment-host .kanto-moment-detail{color:#4d584e}
  @media(prefers-reduced-motion:no-preference){.kanto-moment:not(.is-reduced) .kanto-moment-emblem{animation:kanto-stamp-settle .4s ease-out both}@keyframes kanto-stamp-settle{from{opacity:0;transform:scale(1.4) rotate(-8deg)}to{opacity:1;transform:none}}}
  `;
  function emblem(document,kind,index=0){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 120 120');svg.classList.add('kanto-moment-emblem');svg.setAttribute('aria-hidden','true');
    const add=(tag,attrs)=>{const node=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))node.setAttribute(k,String(v));svg.appendChild(node);return node;};
    if(kind==='quest'){
      add('rect',{x:21,y:21,width:78,height:78,rx:14,fill:'none',stroke:'currentColor','stroke-width':5,opacity:.7});
      add('path',{d:'m39 60 14 14 27-27',fill:'none',stroke:'currentColor','stroke-width':7,'stroke-linecap':'round','stroke-linejoin':'round'});
      return svg;
    }
    if(kind==='opening'){add('circle',{cx:60,cy:60,r:44,fill:'none',stroke:'currentColor','stroke-width':3});add('path',{d:'M17 60H103',stroke:'currentColor','stroke-width':3});add('circle',{cx:60,cy:60,r:14,fill:'#100923',stroke:'currentColor','stroke-width':3});return svg;}
    const shapes=[
      'M60 10 96 32 108 70 78 108 42 108 12 70 24 32Z',
      'M60 8C60 8 98 54 98 76A38 38 0 0 1 22 76C22 54 60 8 60 8Z',
      'M60 6 72 39 108 24 86 56 114 78 80 80 84 114 60 90 36 114 40 80 6 78 34 56 12 24 48 39Z',
      'M60 10C78-3 92 13 87 32C110 26 122 48 102 60C122 78 110 96 89 90C95 111 75 124 60 104C44 124 25 111 31 90C8 96-2 77 18 60C-2 44 9 25 32 31C26 10 45-2 60 10Z',
      'M60 10 106 57 60 111 14 57Z',
      'M38 10H82L108 36V84L82 110H38L12 84V36Z',
      'M60 8 102 38 106 82 60 112 14 82 18 38Z',
      'M98 10C108 65 78 108 25 108C16 59 42 20 98 10Z'
    ];
    add('circle',{cx:60,cy:60,r:55,fill:'#ede1bb',stroke:'#92533a','stroke-width':3,'stroke-dasharray':'218 4 78 3'});
    add('circle',{cx:60,cy:60,r:48,fill:'none',stroke:'#ab8055','stroke-width':1.5});
    const silhouette=kind==='badge'?shapes[clamp(index,0,7)]:'M60 8 77 38 111 44 88 70 92 107 60 91 28 107 32 70 9 44 43 38Z';
    add('path',{d:silhouette,transform:'translate(15 15) scale(.75)',fill:kind==='badge'?badgeColors[index]||'#be9b68':'#c4955d',stroke:'#34483f','stroke-width':4,'stroke-linejoin':'round'});
    if(kind==='badge'&&index===1)add('path',{d:'M55 40C50 64 39 73 47 86',fill:'none',stroke:'#efffff','stroke-width':5,'stroke-linecap':'round'});
    else if(kind==='badge'&&index===7)add('path',{d:'M30 101 84 28M51 78 47 50M63 64 87 63',fill:'none',stroke:'#194e4b','stroke-width':4,'stroke-linecap':'round'});
    else add('path',{d:'M35 35 60 25 85 40 75 81 46 90 30 65Z',fill:'none',stroke:'#596653','stroke-width':3});
    return svg;
  }
  function play(container,cue={},options={}){
    if(!container||!root.document)return()=>{};
    const document=container.ownerDocument||root.document,kind=cue.kind||'quest';
    const reduced=options.reduced===true||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const speed=Math.max(1,Number(options.speed)||1),duration=Math.max(1800,(cue.detail?3200:2600)/speed);
    const shell=document.createElement('div');shell.className='kanto-moment-host';
    const style=document.createElement('style');style.textContent=CSS;shell.appendChild(style);
    const card=document.createElement('section');card.className='kanto-moment kind-'+kind+(reduced?' is-reduced':'');card.setAttribute('role','status');
    const accent=cue.colors?.[0]||(kind==='badge'?badgeColors[cue.badgeIndex||0]:'#e8c5a4');
    card.style.setProperty('--moment-accent',accent);
    const main=document.createElement('div');main.className='kanto-moment-main';
    const study=kind==='quest'&&root.KantoAtelier?.questProfiles[cue.identity];
    let animation=0;
    if(study){
      const panel=document.createElement('canvas');panel.width=240;panel.height=122;panel.className='kanto-study-imprint';
      panel.style.cssText='display:block;width:100%;height:auto;image-rendering:pixelated;grid-column:1/-1;grid-row:1;background:#203642;border-radius:3px;margin:0 0 5px;';
      panel.setAttribute('aria-hidden','true');main.appendChild(panel);main.style.gridTemplateColumns='1fr';
      const context=panel.getContext('2d'),epoch=root.performance.now();
      let last=-Infinity;
      const paint=now=>{
        if(now-last<49){
          animation=root.requestAnimationFrame(paint);
          return;
        }
        last=now;
        const time=reduced?.78:Math.min(1.18,(now-epoch)/1000*speed);
        context.clearRect(0,0,240,122);
        root.KantoAtelier.draw(context,{particleId:'atelier-'+study.key,particleCount:40,seed:17,scale:.85},time,240,122,'entry');
        if(!reduced&&time<1.18)animation=root.requestAnimationFrame(paint);
      };
      paint(epoch);
    }else if(kind==='hell'&&cue.artwork){
      const thumb=document.createElement('div');thumb.className='kanto-moment-thumbnail';
      thumb.setAttribute('aria-hidden','true');thumb.style.backgroundImage=`url(${JSON.stringify(cue.artwork)})`;
      main.appendChild(thumb);
    }else main.appendChild(emblem(document,kind,cue.badgeIndex));
    const label=cue.subtitle??({badge:'徽章已收入徽章盒',quest:'委托完成',hell:'地狱首胜'})[kind];
    for(const [tag,name,text]of [['small','eyebrow',label],['h2','title',cue.title],['p','detail',cue.detail]]){
      if(!text)continue;
      const node=document.createElement(tag);node.className='kanto-moment-'+name;node.textContent=text;if(study)node.style.gridColumn="1";main.appendChild(node);
    }
    card.appendChild(main);shell.appendChild(card);container.appendChild(shell);
    let stopped=false;
    const stop=()=>{if(stopped)return;stopped=true;if(animation)root.cancelAnimationFrame(animation);root.clearTimeout(leave);root.clearTimeout(timer);shell.remove();options.onEnd?.();};
    const leave=reduced?0:root.setTimeout(()=>card.classList.add('is-leaving'),duration-200);
    const timer=root.setTimeout(stop,duration);
    return stop;
  }
  function snapshot(world){
    const completed={};for(const records of [world?.委托?.记录,world?.委托?.深度记录,world?.剧情?.幻兽委托])for(const [id,row]of Object.entries(records||{}))if(row?.status==='completed')completed[id]=true;
    return {badges:[...(world?.训练家?.徽章||[])],completed,owned:[...(world?.外观?.已拥有||[])]};
  }
  function watch(container,gameId,options={}){
    let stop=null,queue=[],disposed=false,current=options,loading=false;
    const next=async()=>{
      if(disposed||stop||loading||!queue.length)return;
      const cue=queue.shift();
      if(!claim(gameId,cue)){next();return;}
      if(cue.kind==='hell'&&current.loadArtwork){
        loading=true;
        try{cue.artwork=await current.loadArtwork(cue.identity);}catch{}
        loading=false;
        if(disposed||current.enabled===false)return;
      }
      const presenter=cue.kind==='opening'&&root.KantoStageFx?.opening||play;
      stop=presenter(container,cue,{...current,onEnd:()=>{stop=null;next();}});
    };
    return {
      update(world,settings={}){
        if(!world||disposed)return;current={...current,...settings};
        const before=history.get(gameId),after=snapshot(world);history.set(gameId,after);
        if(history.size>32)history.delete(history.keys().next().value);
        if(current.enabled===false){queue=[];stop?.();return;}
        if(!before){
          if(current.opening!==false&&world.剧情?.初始御三家已选===false){let seen=false;try{seen=root.sessionStorage?.getItem('kanto-opening:'+gameId)==='1';root.sessionStorage?.setItem('kanto-opening:'+gameId,'1');}catch{}if(!seen)queue.push({kind:'opening',title:'宝可梦 · 关都',detail:'真新镇 · 大木研究所'});}
        }else{
          for(const badge of after.badges.filter(name=>!before.badges.includes(name)&&!current.battleResult?.徽章?.includes(name))){const index=Math.max(0,badgeNames.indexOf(badge));queue.push({kind:'badge',title:badge,badgeIndex:index,badges:after.badges,detail:'已收入徽章盒'});}
          for(const id of Object.keys(after.completed).filter(id=>!before.completed[id])){
            if(id===current.questOnStage&&!root.KantoAtelier?.questProfiles[id])continue;
            const task=world.任务?.find(row=>row.questId===id||row.id==='deep-quest:'+id);
            const record=world.委托?.深度记录?.[id]||world.委托?.记录?.[id]||world.剧情?.幻兽委托?.[id];
            const receipt=world.剧情?.委托回执;
            const unlock=current.catalog?.find(item=>!item.archived&&!item.owned&&item.unlock?.id===id&&['quest','local-quest'].includes(item.unlock.kind));
            const reward=receipt?.questId===id&&typeof receipt.rewardPreview==='string'?receipt.rewardPreview:'';
            queue.push({kind:'quest',identity:id,title:task?.标题||record?.title||current.questTitle||'委托已完成',
              detail:[reward,unlock&&'解锁「'+unlock.name+'」'].filter(Boolean).join('\n')||'奖励已记入旅程'});
          }
          for(const id of after.owned.filter(id=>id.startsWith('hell-')&&!before.owned.includes(id)&&!current.battleResult?.外观?.some(item=>item?.id===id))){const item=current.catalog?.find(row=>row.id===id);queue.push({kind:'hell',identity:id,title:item?.name?.replace('地狱首胜·','')||'地狱首胜纪念',detail:'专属领域已收入幻彩工坊',colors:item?.effect?.colors});}
        }
        next();
      },
      dispose(){disposed=true;queue=[];stop?.();}
    };
  }
  function claim(gameId,cue){const key=gameId+':'+cue.kind+':'+(cue.identity||cue.title);if(presented.has(key))return false;presented.add(key);if(presented.size>256)presented.delete(presented.values().next().value);return true;}
  function present(container,gameId,cue,options){return claim(gameId,cue)?play(container,cue,options):()=>{};}
  root.KantoJourneyFx={emblem,field,strike,play,watch,present,badgeNames};
})(typeof window!=='undefined'?window:globalThis);
