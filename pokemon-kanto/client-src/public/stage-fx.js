(function(root){
  'use strict';
  const mounted=new WeakMap();
  const CSS=`
    .kanto-stage-performance{position:absolute;inset:0;z-index:5;overflow:hidden;pointer-events:none;isolation:isolate}
    .kanto-stage-performance[hidden]{display:none}
    .kanto-cinema-location{
      position:absolute;top:61px;left:24px;padding:7px 11px;border-left:2px solid #d88875;
      background:#142b37e0;color:#f8f1e3;font:650 14px/1.5 system-ui,"Microsoft YaHei",sans-serif;
      border-radius:0 4px 4px 0;opacity:0;transition:opacity .23s ease-out;
    }
    .kanto-cinema-location.is-visible{opacity:1;transform:none}
    .kanto-scene-hud .kanto-stage-prop{position:absolute;top:35%;left:55%;width:clamp(150px,19vw,245px);z-index:1;pointer-events:none;animation:kanto-evidence-in .48s cubic-bezier(.16,1,.3,1) both}
    .kanto-scene-hud .kanto-stage-prop .kanto-field-prop{position:static;margin:0;width:100%;translate:none;text-align:center}
    .kanto-scene-hud .kanto-stage-prop svg{display:block;width:100%;filter:drop-shadow(0 10px 10px #14203266)}
    .kanto-scene-hud .kanto-stage-prop figcaption{margin-top:7px;padding:6px 9px;border:1px solid #ffffff80;border-radius:5px;background:#162d38ea;color:#efe1c9;font:500 12px/1.5 system-ui}
    .kanto-prologue{position:absolute;inset:0;z-index:84;overflow:hidden;color:#fff;pointer-events:auto;isolation:isolate;font-family:system-ui,"Microsoft YaHei",sans-serif}
    .kanto-prologue .kanto-moment{position:absolute;inset:0;display:block;background:#121b2a;overflow:hidden;--intro-unit:1;--intro-time:6500ms}
    .kanto-prologue-map{position:absolute;inset:0 0 0 24%;width:76%;height:100%;object-fit:cover;object-position:center 67%;opacity:.72;animation:kanto-map-drift var(--intro-time) cubic-bezier(.2,.65,.25,1) both}
    .kanto-prologue-shade{position:absolute;inset:0;background:linear-gradient(90deg,#101927 4%,#101927e6 30%,#10192740 67%,#10192726),linear-gradient(0deg,#101927f5,transparent 52%)}
    .kanto-prologue-rule{position:absolute;left:7.5%;top:24%;width:48px;height:4px;background:#d75c7d;transform-origin:left;animation:kanto-rule .7s ease-out both}
    .kanto-prologue-title{position:absolute;z-index:2;left:7.5%;top:29%;margin:0;display:grid;gap:8px;line-height:1.05;letter-spacing:-.045em}
    .kanto-prologue-title span{display:block;overflow:hidden}
    .kanto-prologue-title b{display:block;font-size:clamp(25px,3.1vw,47px);font-weight:650;animation:kanto-type .9s cubic-bezier(.16,1,.3,1) both}
    .kanto-prologue-title strong{display:block;font-size:clamp(64px,10.5vw,146px);font-weight:820;animation:kanto-type 1.15s .14s cubic-bezier(.16,1,.3,1) both}
    .kanto-prologue-location{position:absolute;left:7.5%;top:66%;margin:0;color:#d5dfeb;font-size:clamp(12px,1.3vw,16px);animation:kanto-type .9s .45s cubic-bezier(.16,1,.3,1) both}
    .kanto-prologue-partners{position:absolute;inset:23% 4% 12% 40%;display:flex;align-items:end;justify-content:center;gap:0}
    .kanto-prologue-partner{position:relative;flex:1;min-width:0;margin:0 -4%;text-align:center;animation:kanto-partner 1.1s calc((.7s + var(--i)*.18s)*var(--intro-unit)) cubic-bezier(.16,1,.3,1) both}
    .kanto-prologue-partner::before{content:"";position:absolute;inset:44% 0 -10%;border-radius:50%;background:radial-gradient(ellipse,var(--partner-color),transparent 66%);filter:blur(14px);opacity:.52}
    .kanto-prologue-partner img{position:relative;display:block;width:100%;max-height:330px;aspect-ratio:1;object-fit:contain;filter:drop-shadow(0 16px 18px #101927a6);animation:kanto-partner-rest 4s calc(var(--i)*-.8s) ease-in-out infinite}
    .kanto-prologue-partner:nth-child(2){z-index:1;align-self:center;margin-top:12%}
    .kanto-prologue-partner figcaption{position:relative;margin-top:3px;font-size:12px;font-weight:650;color:#e9eff5}
    .kanto-prologue-skip{position:absolute;z-index:3;right:24px;bottom:23px;padding:8px 14px;border:1px solid #ffffff58;border-radius:5px;background:#162333d9;color:#fff;font:600 12px system-ui;cursor:pointer}
    .kanto-prologue-skip:focus-visible{outline:2px solid #fff;outline-offset:3px}
    .kanto-prologue-progress{position:absolute;bottom:0;left:0;width:100%;height:2px;background:#e99cb3;transform-origin:left;animation:kanto-intro-progress var(--intro-time) linear both}
    .kanto-prologue.is-leaving{opacity:0;transition:opacity .45s ease}
    .fork-gal-stage:has(.kanto-prologue) :is(.fork-gal-box,.fork-gal-choices,.kanto-scene-nav){visibility:hidden}
    @keyframes kanto-type{from{opacity:0;transform:translateY(110%)}to{opacity:1;transform:none}}
    @keyframes kanto-rule{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes kanto-map-drift{from{transform:scale(1.13) translateX(2%)}to{transform:scale(1.015) translateX(0)}}
    @keyframes kanto-partner{from{opacity:0;transform:translateY(32px) scale(.9)}to{opacity:1;transform:none}}
    @keyframes kanto-partner-rest{50%{transform:translateY(-7px) rotate(-1deg)}}
    @keyframes kanto-intro-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes kanto-evidence-in{from{opacity:.2}to{opacity:1}}
    .kanto-prologue.is-reduced *{animation:none!important}
    @media(max-width:700px){
      .kanto-cinema-location{top:62px;left:14px;font-size:13px}
      .kanto-prologue-rule{top:17%}.kanto-prologue-title{top:22%}.kanto-prologue-location{top:46%}
      .kanto-prologue-title{gap:3px}.kanto-prologue-title strong{font-size:clamp(58px,15vw,100px)}
      .kanto-prologue-partners{inset:47% 7% 13% 15%}.kanto-prologue-partner{margin:0 -3%}
      .kanto-prologue-map{left:0;width:100%;opacity:.54}.kanto-prologue-shade{background:linear-gradient(90deg,#101927d9,#10192730),linear-gradient(0deg,#101927,transparent 60%)}
    }
    @media(prefers-reduced-motion:reduce){.kanto-stage-performance *,.kanto-prologue *{animation:none!important;transition:none!important}}
    .kanto-cinema-location{border:1px solid #887b63;border-left:5px solid #a33629;border-radius:0;background:#eee3c9;color:#293f3b;font:700 16px/1.4 "Noto Serif SC",SimSun,serif;box-shadow:2px 2px 0 #293e3138}
    .kanto-prologue .kanto-moment{background:#ede4cf;color:#253e3c}
    .kanto-prologue .kanto-prologue-map{inset:0;width:100%;height:100%;opacity:.33;filter:grayscale(1) sepia(.55);mix-blend-mode:multiply}
    .kanto-prologue .kanto-prologue-shade{background:linear-gradient(90deg,#ede4cf 3%,#ede4cfb8 28%,transparent 68%),radial-gradient(#243a351f .65px,transparent .9px) 0 0/4px 4px;border:1px solid #8f846b;inset:2.4%}
    .kanto-prologue .kanto-prologue-rule{background:#a33629}
    .kanto-prologue .kanto-prologue-title{font-family:"Noto Serif SC","Songti SC",SimSun,serif;color:#263e39}
    .kanto-prologue .kanto-prologue-title strong{font-weight:900}
    .kanto-prologue .kanto-prologue-location{color:#92392e;font-family:"Noto Serif SC",SimSun,serif;font-weight:700}
    .kanto-prologue .kanto-prologue-partners{inset:25% 5% 11% 42%;align-items:center;gap:2%}
    .kanto-prologue .kanto-prologue-partner{margin:0;align-self:center;isolation:isolate}
    .kanto-prologue .kanto-prologue-partner:nth-child(2){align-self:center;margin-top:-16%}
    .kanto-prologue .kanto-prologue-partner:before{inset:8% 1% auto;width:98%;aspect-ratio:1;opacity:1;filter:none;border:1px solid #978969;border-radius:50%;background:radial-gradient(#574e331c 1px,transparent 1.3px) 0 0/4px 4px,#dfceb0;z-index:-1}
    .kanto-prologue .kanto-prologue-partner img{filter:drop-shadow(2px 2px 0 #bd9970);animation:none;object-fit:contain}
    .kanto-prologue .kanto-prologue-partner figcaption{display:inline-block;border-block:1px solid #867a60;color:#253c38;padding:3px 8px;background:#eee3c9;font:700 14px "Noto Serif SC",SimSun,serif}
    .kanto-prologue .kanto-prologue-skip{border:1px solid #716e56;border-radius:0;color:#253e3c;background:#eee4cd;right:4%;bottom:5%;min-height:40px}
    .kanto-prologue .kanto-prologue-progress{height:3px;background:#a33629}
    @media(max-width:700px){.kanto-prologue .kanto-prologue-partners{inset:49% 6% 12%}.kanto-prologue .kanto-prologue-shade{background:linear-gradient(160deg,#ede4cf 1%,#ede4cf99 40%,transparent 80%)}}

.kanto-prologue .kanto-moment.kind-opening{background:#f2f6ef;color:#20384d}
.kanto-prologue .kanto-prologue-shade{background:linear-gradient(90deg,#f1f5ee 0%,#eef5eddb 28%,#e5f1ed44 70%)}
.kanto-prologue .kanto-prologue-title :is(b,strong),.kanto-prologue .kanto-prologue-location,.kanto-prologue .kanto-prologue-partner figcaption{font-family:"Microsoft YaHei UI","Microsoft YaHei",sans-serif;color:#223d4d}
.kanto-prologue .kanto-prologue-partner figcaption{background:#f9fcfa;letter-spacing:0;padding:4px 9px;border-left:3px solid #3c7786;border-radius:3px 12px 3px 3px}
.kanto-prologue .kanto-prologue-rule{background:#bd3752}
`;
  function node(document,tag,className,parent,text){
    const element=document.createElement(tag);element.className=className;
    if(text)element.textContent=text;
    parent?.appendChild(element);return element;
  }
  function reduced(stage,value){return value===true||stage?.hasAttribute('data-reduced-motion')||root.matchMedia?.('(prefers-reduced-motion: reduce)').matches;}
  function mount(stage){
    mounted.get(stage)?.dispose();
    const document=stage.ownerDocument||root.document;
    const surface=node(document,'div','kanto-stage-performance',stage);
    surface.setAttribute('aria-hidden','true');
    node(document,'style','',surface,CSS);
    const location=node(document,'div','kanto-cinema-location',surface);
    let disposed=false,place='',labelTimer=0;
    const controller={
      update({mode,locationId,locationName,reduced:quiet}={}){
        if(disposed)return;
        surface.hidden=mode!=='story';
        if(surface.hidden||!locationName||place===locationId)return;
        place=locationId;
        location.textContent=locationName;
        location.style.transitionDuration=reduced(stage,quiet)?'0s':'';
        location.classList.add('is-visible');
        root.clearTimeout(labelTimer);
        labelTimer=root.setTimeout(()=>location.classList.remove('is-visible'),2400);
      },
      dispose(){
        if(disposed)return;
        disposed=true;root.clearTimeout(labelTimer);
        if(mounted.get(stage)===controller)mounted.delete(stage);
        surface.remove();
      }
    };
    mounted.set(stage,controller);return controller;
  }
  function opening(container,cue={},options={}){
    const document=container.ownerDocument||root.document;
    const stage=container.closest?.('.fork-gal-stage')||container;
    const quiet=reduced(stage,options.reduced),speed=Math.max(1,Number(options.speed)||1);
    const duration=quiet?2300:Math.max(2400,6500/speed);
    const shell=node(document,'div','kanto-prologue'+(quiet?' is-reduced':''),container);
    node(document,'style','',shell,CSS);
    const card=node(document,'section','kanto-moment kind-opening',shell);
    card.setAttribute('role','status');card.setAttribute('aria-live','polite');
    card.style.setProperty('--intro-time',duration+'ms');card.style.setProperty('--intro-unit',String(1/speed));
    const map=node(document,'img','kanto-prologue-map',card);map.alt='关都地区';map.hidden=true;
    node(document,'div','kanto-prologue-shade',card);
    node(document,'div','kanto-prologue-rule',card);
    const title=node(document,'h1','kanto-prologue-title',card);
    node(document,'b','',node(document,'span','',title),'宝可梦');
    node(document,'strong','',node(document,'span','',title),'关都');
    node(document,'p','kanto-prologue-location',card,cue.detail||'真新镇 · 大木研究所');
    const partners=node(document,'div','kanto-prologue-partners',card);
    node(document,'div','kanto-prologue-progress',card);
    const skip=node(document,'button','kanto-prologue-skip',card,'跳过演出');skip.type='button';
    let stopped=false,timer=0,leave=0;
    const stop=()=>{
      if(stopped)return;stopped=true;root.clearTimeout(timer);root.clearTimeout(leave);
      document.removeEventListener('keydown',escape);shell.remove();options.onEnd?.();
    };
    const escape=event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();stop();}};
    document.addEventListener('keydown',escape);skip.addEventListener('click',event=>{event.stopPropagation();stop();});
    shell.addEventListener('click',event=>{event.stopPropagation();stop();});
    Promise.resolve().then(()=>options.loadOpening?.()).then(assets=>{
      if(stopped||!assets)return;
      map.onload=()=>{if(!stopped)map.hidden=false;};map.src=assets.map;
      for(const [i,item]of (assets.partners||[]).entries()){
        const figure=node(document,'figure','kanto-prologue-partner',partners);
        figure.style.setProperty('--i',String(i));figure.style.setProperty('--partner-color',item.color);
        const image=node(document,'img','',figure);image.alt=item.name;image.src=item.src;
        node(document,'figcaption','',figure,item.name);
      }
    }).catch(()=>{});
    leave=root.setTimeout(()=>shell.classList.add('is-leaving'),duration-450);
    timer=root.setTimeout(stop,duration);return stop;
  }
  root.KantoStageFx={mount,opening};
})(typeof window!=='undefined'?window:globalThis);
