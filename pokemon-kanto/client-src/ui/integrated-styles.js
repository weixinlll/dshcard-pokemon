  const INTEGRATED_STAGE_CSS=`
@media(pointer:coarse){.fork-gal-stage:has(>.kanto-integrated-stage){-webkit-tap-highlight-color:transparent}}
.kanto-dock-backdrop{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none;z-index:0}
.kanto-dock-cast{position:absolute;inset:0;pointer-events:none;z-index:0}
.kanto-dock-portrait{position:absolute;bottom:20%;height:65%;width:min(34%,450px);max-width:45%;object-fit:contain;object-position:center bottom;translate:-50% 0;image-rendering:pixelated;filter:drop-shadow(0 9px 12px #10172564)}
.kanto-dock-portrait.is-pokemon{bottom:23%;height:var(--kanto-cast-height);width:min(44%,420px);object-fit:contain}
.kanto-scene-hud[data-kanto-opening] .kanto-dock-portrait.is-pokemon{bottom:38%;height:min(38%,var(--kanto-cast-height));width:min(44%,300px)}
@media(max-width:640px){.kanto-dock-portrait:not(.is-pokemon){bottom:26%;width:42%;height:55%}}
.fork-gal-stage .kanto-integrated-stage{position:absolute;inset:0;z-index:30;pointer-events:none}
.kanto-lab-choices{position:absolute;inset:46% auto auto 50%;transform:translate(-50%,-50%);width:min(92%,29rem);display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;pointer-events:auto}
.kanto-lab-choices button{display:grid;justify-items:center;align-content:center;gap:3px;width:100%;min-height:44px;padding:7px 3px;color:#202329;background:#fafafa;border:1px solid #85858b;border-radius:6px;font:650 13px/1.2 system-ui,sans-serif;cursor:pointer}
.kanto-lab-choices button:is(:hover,:focus-visible){border-color:#a5251d;background:#faeeec}
.kanto-lab-choices button:disabled{opacity:.65;cursor:default}
.kanto-lab-choices img{width:100%;height:clamp(32px,13dvh,88px);object-fit:contain}
.kanto-lab-choices p{grid-column:1/-1;margin:0;padding:6px;color:#8c1d18;background:#fafafa}
.fork-gal-stage:has(>.kanto-integrated-stage [data-kanto-local-line])>.fork-gal-box{visibility:hidden;pointer-events:none}
.fork-gal-stage>.kanto-opening-backdrop{display:none}
.fork-gal-stage:not(:has(>.fork-gal-scene[data-canvas-ready=true]))>.kanto-opening-backdrop:not([hidden]){display:block;position:absolute;inset:0;z-index:1;width:100%;height:100%;object-fit:cover;pointer-events:none}
.kanto-opening-lab{position:absolute;inset:0;overflow:hidden;z-index:1;pointer-events:none}
.fork-gal-stage:is([data-cg-visible],.is-picture)>.kanto-opening-lab{display:none}
.kanto-opening-lab .kanto-dock-portrait:not(.is-pokemon){bottom:-9%;height:var(--kanto-cast-height);object-fit:cover;object-position:center top}
.fork-gal-stage:has(.fork-gal-status-sheet[aria-label="开局设定"]) .kanto-stage-tools{visibility:hidden}
.fork-gal-stage:has(>.kanto-integrated-stage){
  --kanto-stage-ink:#202329;--kanto-stage-accent:#a5251d;--kanto-stage-red:#a5251d;
  --kanto-stage-paper:#fafafa;--kanto-stage-border:#85858b;
}
.fork-gal-stage:is(.is-menu,.is-config,.is-backlog,.is-film,.is-picture,.is-ui-hidden)>.kanto-integrated-stage{visibility:hidden}
/* Tavern hides HUD controls in film mode. Keep its own exit button available on this card. */
.fork-gal-stage.is-film:has(>.kanto-integrated-stage) .fork-gal-topbar button.fork-gal-film{pointer-events:auto!important;clip-path:none!important}
.fork-gal-stage:has(>.kanto-integrated-stage) :is([data-item^="page:kanto-"],.fork-gal-page-entry[data-page^="kanto-"]){display:none!important}
/* The director can grade the scene and dialogue together. Keep its grade on the scene, outside the reading controls. */
.fork-gal-stage[data-look-ui]:has(>.kanto-integrated-stage) :is(.fork-gal-box,.fork-gal-choices > *){filter:none!important}
.fork-gal-stage:has(>.kanto-integrated-stage) .fork-gal-endpanel:not(.is-lease)>:is(.fork-gal-choice[data-index],.fork-gal-choice:has(>[data-action="generate"],>[data-action="retry"])){display:none!important}
.fork-gal-stage[data-stage-lease]:has(>.kanto-integrated-stage) .fork-gal-choices.is-lease{
  top:46%!important;bottom:auto!important;left:50%;transform:translate(-50%,-50%);min-width:0;width:min(90%,38rem);max-height:42%;overflow:auto;padding:3px
}
.fork-gal-stage[data-stage-lease]:has(>.kanto-integrated-stage) .fork-gal-choices.is-lease>.fork-gal-choice{
  --gal-ui-veil:var(--kanto-stage-paper);mask:none;border-radius:6px
}
.fork-gal-stage[data-stage-lease]:has(>.kanto-integrated-stage) .fork-gal-choices.is-lease .fork-gal-choice-main{
  width:100%;min-height:44px;white-space:normal;justify-content:flex-start;text-align:start;
  padding-inline:clamp(12px,2dvw,24px);font-size:clamp(1rem,1.8dvh,1.2rem)
}
.fork-gal-stage:has(>.kanto-integrated-stage) .fork-gal-endpanel:has(:is([data-kanto-section^="story-battle:"],[data-stage-command^="story-battle:"])){
  top:46%!important;bottom:auto!important;left:50%;transform:translate(-50%,-50%);
  width:min(75%,30rem);min-width:0;max-width:none;gap:6px
}
.fork-gal-endpanel:has([data-kanto-section^="story-battle:"]) .kanto-stage-action{
  min-height:44px;border-inline-start:3px solid var(--kanto-stage-accent);
  background:var(--kanto-stage-paper);text-align:center
}
.fork-gal-endpanel:has([data-kanto-section^="story-battle:"])>.kanto-stage-options{width:100%}
.kanto-story-standby .kanto-dock-portrait.is-pokemon{bottom:27%}
.fork-gal-stage:has(>.kanto-integrated-stage) .fork-gal-endpanel [data-action=regenerate]{display:none!important}
.fork-gal-stage:has(>.kanto-integrated-stage) .fork-gal-endpanel .fork-gal-choice.is-free.is-compact:not(:has([data-action=send])){display:none!important}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"]:not([data-fk-skin-choices]):has(>.kanto-integrated-stage) .fork-gal-endpanel[data-stage-command-menu]{
  width:min(calc(100% - 24px),40rem);min-width:0;max-width:none;--gal-ui-ribbon-fade:clamp(4px,2vw,28px)
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"]:not([data-fk-skin-choices]):has(>.kanto-integrated-stage) .fork-gal-endpanel[data-stage-command-menu] .fork-gal-choice-main{
  min-height:44px;padding:8px clamp(8px,2vw,28px);font-size:clamp(1rem,2.2dvh,1.35rem)
}
.fork-gal-stage:not([data-fk-skin-choices]):has(>.kanto-integrated-stage) .fork-gal-endpanel[data-stage-command-menu]>.fork-gal-choice{
  --gal-ui-veil:var(--kanto-stage-paper);mask:none;border-radius:var(--gal-ui-radius,8px)
}
.fork-gal-stage:not([data-fk-skin-choices]):has(>.kanto-integrated-stage) .fork-gal-endpanel[data-stage-command-menu]>.fork-gal-choice.is-editing{
  background:var(--kanto-stage-paper);color:var(--kanto-stage-ink);box-shadow:inset 0 0 0 1px var(--kanto-stage-accent)
}
.fork-gal-stage:has(>.kanto-integrated-stage [data-kanto-input-owner]) :is(.fork-gal-endpanel,.fork-gal-box,.fork-gal-topbar,.fork-stage-skin-buttons){visibility:hidden;pointer-events:none}
.fork-gal-stage:has(>.kanto-integrated-stage [data-kanto-input-owner])>.kanto-integrated-stage :is(input,textarea,select,button){visibility:visible}

.kanto-stage-tools{
  position:absolute;inset:max(62px,calc(env(safe-area-inset-top) + 50px)) auto auto max(14px,calc(env(safe-area-inset-left) + 10px));
  display:flex;align-items:center;padding:3px;gap:1px;z-index:6;pointer-events:auto;
  background:#202329;color:#eef5ff;border:1px solid #565960;border-radius:12px;
  box-shadow:0 2px 8px #101f3540;
}
.kanto-stage-tools>button{
  display:grid;place-items:center;box-sizing:border-box;width:38px;min-height:38px;padding:0;
  border:0;border-radius:8px;background:transparent;color:inherit;cursor:pointer;
}
.kanto-stage-tools>button:hover{background:#2d4b6a;color:white}
.kanto-stage-tools>button[aria-expanded=true]{background:#2d4b6a;color:white}
.fork-gal-stage:not(:has(.fork-gal-endpanel:not([data-hidden]))) .kanto-stage-tools>button[data-stage-key=actions]{display:none}
.kanto-stage-tools button:focus-visible{outline:2px solid #7bd2ff;outline-offset:-2px}
.kanto-stage-tools .kanto-menu-icon{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.kanto-stage-tool-label{display:none}
.kanto-stage-return{padding:0}
.kanto-stage-return>button:active:not(:disabled){background:#203b55}
.kanto-stage-return>button:disabled{opacity:.6;cursor:default}
.fork-gal-endpanel>.kanto-stage-options{
  order:-1;margin:0 auto;width:min(100%,440px);color:var(--kanto-stage-ink);
  font:14px/1.4 system-ui,sans-serif;pointer-events:auto;
}
.fork-gal-endpanel>.kanto-stage-options.is-native{position:sticky;top:0;z-index:1}
.kanto-stage-options:empty,.fork-gal-endpanel:has(.fork-gal-choice.is-free.is-editing)>.kanto-stage-options{display:none}
.kanto-stage-action-list{
  position:absolute;inset:max(112px,calc(env(safe-area-inset-top) + 100px)) auto auto max(14px,calc(env(safe-area-inset-left) + 10px));
  width:min(328px,calc(100% - 28px));max-height:min(56dvh,400px,calc(100% - 120px));
  display:flex;flex-direction:column;overflow:hidden;z-index:6;pointer-events:auto;
  color:var(--kanto-stage-ink);background:var(--kanto-stage-paper);
  border:1px solid var(--kanto-stage-border);border-radius:10px;box-shadow:0 8px 24px #101f354d;
  font:14px/1.35 system-ui,sans-serif;
}
.fork-gal-stage:not(:has(.fork-gal-endpanel:not([data-hidden]))) .kanto-stage-action-list,
.fork-gal-stage:has(.fork-gal-choice.is-free.is-editing) .kanto-stage-action-list{display:none}
.kanto-stage-action-list header{
  display:flex;align-items:center;justify-content:space-between;padding:0 4px 0 14px;
  background:#202329;color:#eef5ff;
}
.kanto-stage-action-rows{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;padding:2px 6px 6px}
.kanto-stage-action-rows h3{margin:8px 8px 2px;font-size:12px;color:#51535a}
.kanto-stage-action-list button,.kanto-stage-options button{
  appearance:none;box-sizing:border-box;min-height:36px;border:0;border-radius:5px;
  background:transparent;color:inherit;font:650 14px/1.35 system-ui,sans-serif;cursor:pointer;
}
.kanto-stage-options .kanto-stage-action,.kanto-stage-action-rows .kanto-stage-action{
  display:block;width:100%;padding:8px 10px;text-align:start;overflow-wrap:anywhere;background:white;
  box-shadow:inset 0 -1px #d9e4f0;
}
.kanto-stage-action-rows summary{padding:10px 8px;color:#51535a;cursor:pointer}
.kanto-stage-action-rows small{display:block;margin-top:2px;font-weight:400}
.kanto-stage-action-list button:disabled,.kanto-stage-options button:disabled{color:#566b84;cursor:default}
.kanto-stage-action-list button:hover:not(:disabled),.kanto-stage-options button:hover:not(:disabled){background:#f8e7e5;color:#153653}
.kanto-stage-action-list button:focus-visible,.kanto-stage-options button:focus-visible{outline:2px solid var(--kanto-stage-accent);outline-offset:-3px}
.kanto-stage-action-list header button,.kanto-stage-pagination button{min-width:36px;font-size:21px;line-height:1}
.kanto-stage-pagination{
  display:flex;align-items:center;gap:2px;width:max-content;max-width:100%;margin:0 0 4px auto;
  padding:1px 4px;background:var(--kanto-stage-paper);border:1px solid var(--kanto-stage-border);border-radius:7px;
}
.kanto-stage-pagination span{padding-inline:7px}
@media(pointer:coarse){
  .kanto-stage-action-list button,.kanto-stage-options button{min-height:44px}
  .kanto-stage-action-list header button,.kanto-stage-pagination button{min-width:44px}
}

.kanto-scene-return button{
  min-height:40px;padding:7px 11px;border-radius:6px;background:var(--kanto-stage-ink);color:white;
  border:1px solid var(--kanto-stage-border);font:650 14px/1.3 system-ui,sans-serif;cursor:pointer;
}
.kanto-scene-return button:is(:hover,:focus-visible){background:var(--kanto-stage-accent)}
.fork-gal-lease-hud .kanto-native-scene-actions{
  margin-block-start:auto;align-self:center;display:grid;gap:5px;width:min(100%,480px);
  color:var(--kanto-stage-ink);font:14px/1.4 system-ui,sans-serif;pointer-events:none;
}
.fork-gal-stage:is(.is-menu,.is-config,.is-backlog,.is-film,.is-picture,.is-ui-hidden) .kanto-native-scene-actions{visibility:hidden}
.kanto-native-scene-actions>*{pointer-events:auto}
.kanto-native-scene-actions :is(.kanto-native-scene-choices,p){
  padding:7px;background:var(--kanto-stage-paper);border:1px solid var(--kanto-stage-border);border-radius:8px;
}
.kanto-integrated-stage [data-kanto-lease-props]{pointer-events:none}
.kanto-lease-standby{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.fork-gal-stage:has(.fork-gal-scene[data-canvas-ready]) .kanto-lease-standby{display:none}
.kanto-lease-companions .kanto-dock-portrait.is-pokemon{bottom:21%}
.kanto-native-unavailable{padding:4px 2px}
.kanto-native-unavailable summary{cursor:pointer}
.kanto-native-scene-actions .kanto-native-scene-choices{max-height:min(25dvh,205px);overflow:auto;overscroll-behavior:contain}
.fork-gal-lease-hud .kanto-native-scene-choices:has(.kanto-scene-choice){
  position:absolute;inset:60% auto auto 50%;translate:-50% -50%;width:min(calc(100% - 24px),480px);
}
.kanto-native-scene-actions :is(.kanto-scene-actions,.kanto-native-scene-footer){display:flex;flex-wrap:wrap;gap:5px}
.kanto-native-scene-actions .kanto-scene-choice{flex:1 1 100%}
.kanto-native-scene-actions .kanto-native-scene-footer{justify-content:flex-end}
.fork-gal-stage .kanto-native-scene-actions button{
  min-height:40px;padding:6px 11px;background:#fff!important;color:#15253d!important;
  font:650 14px/1.35 system-ui,sans-serif;border:1px solid #a1b6cc!important;border-radius:6px;cursor:pointer;
}
.fork-gal-stage .kanto-native-scene-actions .kanto-scene-choice button{width:100%;text-align:start;border-inline-start:4px solid #1e6097!important}
.fork-gal-stage .kanto-native-scene-actions button:is(:focus-visible,:hover){background:#e1efff!important;outline-offset:-2px}
.fork-gal-stage .kanto-native-scene-actions button:disabled{background:#e6edf6!important;color:#536681!important;opacity:1;cursor:default}
.kanto-native-scene-actions p{margin:0;overflow-wrap:anywhere}
.kanto-integrated-stage .kanto-scene-hud .kanto-scene-stack>:is(.kanto-reading-window,.kanto-field-controls){
  background:#fff;color:#191c24;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-field-controls .kanto-scene-choice button{
  background:#f6f7fa;border:1px solid #aab3bd;border-radius:4px;color:#23394b;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:is(:hover,:focus-visible):not(:disabled){
  background:#202329;border-color:#202329;color:#fff;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:disabled{
  background:#f1f1f2;color:#59616c;opacity:1;
}
.kanto-scene-return{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:6px}
.kanto-integrated-stage .kanto-scene-hud .kanto-scene-stack>.kanto-centered-choices{
  position:fixed;left:50%;top:46%;bottom:auto;translate:-50% -50%;width:min(70vw,660px);max-height:42vh;margin:0;overflow:auto;padding:0;border:0;background:transparent;box-shadow:none
}
.kanto-centered-choices .kanto-scene-actions{display:grid;grid-template-columns:minmax(0,1fr);gap:6px}
.kanto-centered-choices .kanto-scene-choice button{width:100%;min-height:44px}
:is(.kanto-integrated-stage .kanto-scene-hud:not([data-kanto-opening]),.kanto-lease-standby) .kanto-dock-portrait:not(.is-pokemon){
  bottom:-18%;height:var(--kanto-cast-height);max-width:70%;width:min(52%,640px);object-fit:cover;object-position:center top
}
@media(max-width:640px){.kanto-integrated-stage .kanto-scene-hud .kanto-scene-stack>.kanto-centered-choices{width:calc(100vw - 28px)}}
.kanto-integrated-stage .kanto-scene-hud .kanto-reading-window[data-counter]{max-height:min(62dvh,450px);overflow:auto}
.kanto-facility-counter{grid-column:1/-1;display:grid;gap:7px;padding-block:7px 0;border-top:1px solid #d5d6da;color:#202329}
.kanto-facility-counter{container:kanto-counter / inline-size}
.kanto-counter-nav,.kanto-counter-nav>[role=group],.kanto-counter-pages{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.kanto-counter-nav{justify-content:space-between}
.kanto-counter-nav button,.kanto-counter-nav [aria-current]{min-width:42px;text-align:center}
.kanto-counter-nav [aria-current]{padding:8px;background:#202329;color:white;border-radius:4px;font-weight:700}
.kanto-counter-nav button[aria-pressed=true]{background:#a5251d!important;color:#fff!important;border-color:#a5251d!important}
.kanto-counter-balance{margin:0;font-size:14px;font-weight:750}
.kanto-floor-guide{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px 10px;margin:0;padding:0;list-style:none}
.kanto-floor-guide li{padding:6px 8px;border-inline-start:3px solid #a5251d;background:#eff0f2}
.kanto-tutor-replacement{grid-column:1/-1;min-inline-size:0;margin:3px 0 0;border:1px solid #d5d6da}
.kanto-rooftop-counter{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.kanto-rooftop-counter h3{margin:0 0 4px;padding:4px 8px;background:#202329;color:white;font-size:14px}
.kanto-rooftop-counter .kanto-counter-choices{grid-template-columns:minmax(0,1fr)}
@container kanto-counter (max-width:460px){.kanto-rooftop-counter{grid-template-columns:minmax(0,1fr)}}
.kanto-counter-choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
.kanto-integrated-stage .kanto-counter-choices button{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:2px;min-width:0;min-height:38px;text-align:left;padding:5px 8px;line-height:1.25;overflow-wrap:break-word}
.kanto-integrated-stage .kanto-counter-choices button:disabled{opacity:1;background:#eff0f2;color:#555a64}
.kanto-counter-choices small{display:block;color:inherit;font-size:.8em}
.kanto-counter-pages{justify-content:flex-end}
.kanto-counter-pages button{width:40px;padding:0;font-size:19px}
@media(max-width:520px),(pointer:coarse){.kanto-counter-nav{gap:6px}.kanto-counter-nav button,.kanto-integrated-stage .kanto-counter-choices button{min-height:44px;min-width:44px}.kanto-integrated-stage .kanto-counter-choices button{font-size:13px}}
.kanto-integrated-stage .kanto-workspace.kanto-stage-fullscreen{position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;border:0;border-radius:0;margin:0;overflow:hidden;z-index:7;box-shadow:none}
.kanto-integrated-stage>.kanto-scene-hud[data-settings-open][data-kanto-menu-layer]>.kanto-settings-card{inset:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;border:0;border-radius:0;margin:0;padding:clamp(12px,3vw,36px);overflow:auto;pointer-events:auto}
.kanto-integrated-stage .kanto-settings-card>*{max-width:800px;margin-inline:auto}
.kanto-stage-fullscreen .kanto-workspace-header{padding:8px max(12px,env(safe-area-inset-right)) 8px max(12px,env(safe-area-inset-left));gap:10px;color:#fff;background:#202329}
.kanto-stage-fullscreen .kanto-companion-panel.is-pc{overflow:auto;overscroll-behavior:contain}
.kanto-stage-fullscreen .kanto-workspace-header nav{flex-wrap:wrap}
.kanto-stage-fullscreen .kanto-workspace-header button{min-height:42px;padding:6px 11px}
.kanto-integrated-stage .kanto-writing-wrap{min-height:0;height:100%;overflow:auto;overscroll-behavior:contain}
@media(max-width:640px){.kanto-stage-fullscreen .kanto-companion-panel:not(.is-pc) .kanto-companion-switch button[aria-pressed=false]{background:#9e3141!important}}
@media(max-width:560px){.kanto-stage-fullscreen .kanto-workspace-header>strong{display:none}.kanto-integrated-stage .kanto-stage-fullscreen .kanto-workspace-header{gap:5px}}
@media(max-width:600px),(pointer:coarse){
  .kanto-stage-tools:not(.kanto-stage-return){
    inset-inline-start:max(4px,env(safe-area-inset-left));
    max-inline-size:calc(100% - max(4px,env(safe-area-inset-left)) - max(4px,env(safe-area-inset-right)));
    box-sizing:border-box;padding:1px;gap:0;flex-wrap:wrap
  }
  .kanto-stage-tools:not(.kanto-stage-return)>button{
    width:44px;min-height:44px;grid-template-rows:auto auto;align-content:center;gap:2px
  }
  .kanto-stage-tool-label{display:block;font:600 10px/1 system-ui,sans-serif;white-space:nowrap}
  .kanto-stage-return>button{width:44px;min-height:44px}
}
@media(max-width:319px){
  .kanto-stage-action-list{top:max(160px,calc(env(safe-area-inset-top) + 148px));max-height:min(56dvh,400px,calc(100% - 168px))}
}
      .kanto-writing-layer{position:absolute;inset:0;pointer-events:auto;z-index:6}
      .fork-gal-stage>.fork-gal-status:has(.kanto-writing),.fork-gal-stage>.fork-gal-status:has(.kanto-encounter){animation:none}
      .kanto-writing-wrap{height:100%;min-height:0;box-sizing:border-box;display:flex;flex-direction:column;justify-content:safe flex-end;align-items:center;overflow:auto;overscroll-behavior:contain;padding:52px clamp(10px,3vw,44px) max(16px,env(safe-area-inset-bottom));background:linear-gradient(0deg,#11151e4d,transparent 52%)}
      .kanto-writing-partner{display:flex;align-items:flex-end;justify-content:center;pointer-events:none;position:relative;width:min(100%,810px);height:clamp(82px,25vh,240px);min-height:0;flex:0 1 auto;margin:0 auto -1px}
      .kanto-writing-partner::before{content:"";position:absolute;bottom:3%;width:clamp(65px,12vh,115px);height:12px;border-radius:50%;background:radial-gradient(ellipse,#10121859,transparent 70%)}
      .kanto-writing-partner img{position:relative;display:block;max-width:95%;height:100%;object-fit:contain;filter:drop-shadow(1px 2px 1px #21191140)}
      @media(max-height:540px){.kanto-writing-partner{display:none}}
      .kanto-writing{flex:0 0 auto;width:min(100%,810px);box-sizing:border-box;margin:0;position:relative;display:grid;grid-template-columns:minmax(0,.92fr) minmax(0,1.2fr);grid-template-areas:"heading label" "scene input" "scene submit";gap:9px 26px;padding:20px 25px 18px;border:1px solid #1c2028;border-bottom:4px solid #191c23;border-radius:2px 16px 2px 2px;background:#fff;color:#1c2028;box-shadow:0 6px 20px #0e152635;text-align:left;font:16px/1.5 system-ui,"Microsoft YaHei",sans-serif}
      .kanto-writing::before,.kanto-encounter::before{position:absolute;content:"";width:42px;height:4px;top:-1px;left:17px;background:#e33351;transform:skewX(-32deg)}
      .kanto-writing header{grid-area:heading;display:flex;align-items:center;gap:12px}.kanto-writing header img{width:52px;height:52px;object-fit:contain;image-rendering:pixelated}
      .kanto-writing h2,.kanto-writing h3,.kanto-writing p{margin:0}.kanto-writing h2{font:800 clamp(20px,2.25vw,28px)/1.2 system-ui;color:#171921}
      .kanto-writing small,.kanto-writing h3{font:650 12px/1.45 system-ui;color:#525c69}.kanto-writing h3{margin-bottom:3px}
      .kanto-writing-scene{grid-area:scene;border-top:1px solid #d7dbe0;padding-top:8px}.kanto-writing-scene p{white-space:pre-line;max-height:6.2em;overflow:auto;overflow-wrap:anywhere;font-size:15px}
      .kanto-writing>label[for]{grid-area:label;align-self:end;font-weight:650}.kanto-writing :is(select,textarea){box-sizing:border-box;width:100%;color:#171921;border:1px solid #a4acb6;border-radius:3px;background:#f5f7fa;font:inherit}
      .kanto-writing textarea{grid-area:input;min-height:5.5em;padding:10px 13px;resize:vertical}
      .kanto-writing textarea:focus,.kanto-encounter textarea:focus{outline:2px solid #202634;outline-offset:0;background:white}
      .kanto-writing>label:has(select),.kanto-writing>[role=alert]{grid-column:1/-1;grid-row:auto}.kanto-writing select{padding:8px}
      .kanto-writing-actions{grid-area:submit;display:flex;gap:8px;justify-content:flex-end}.kanto-writing button,.kanto-aftertalk{min-height:44px;padding:6px 17px;color:#222732;background:#fff;border:1px solid #adb5be;border-radius:2px 12px 2px 2px;font:650 15px/1.3 system-ui;cursor:pointer}
      .kanto-writing button[type=submit],.kanto-aftertalk{color:white;background:#191b22;border-color:#191b22}.kanto-writing button:focus-visible,.kanto-aftertalk:focus-visible{outline:2px solid #bf163d;outline-offset:2px}
      .kanto-writing button:disabled{opacity:.6}.kanto-aftertalk{grid-column:1/-1;justify-self:end;position:relative;z-index:1}
      @media(max-width:650px){.kanto-writing{display:flex;flex-direction:column;gap:8px;padding:14px 16px 12px}.kanto-writing>label[for]{align-self:start}.kanto-writing header img{width:40px;height:40px}.kanto-writing-scene p{max-height:4.6em}.kanto-writing textarea{min-height:5em}.kanto-writing-actions{justify-content:space-between}}
      @media(max-height:480px){.kanto-writing-wrap{padding:5px 8px;align-items:center}.kanto-writing{margin-block:auto;gap:5px 14px;padding:9px 13px}.kanto-writing header img{height:32px;width:32px}.kanto-writing-scene p{max-height:3em}}

/* Kanto's stage chrome. The native stage still owns dialogue and commands. */
.fork-gal-stage:has(>.kanto-integrated-stage),
.kanto-stage-shell,
.kanto-settings-fallback {
  --kanto-stage-ink: #202329;
  --kanto-stage-paper: #fafafa;
  --kanto-stage-border: #85858b;
  --kanto-stage-red: #a5251d;
  --kanto-stage-accent: #a5251d;
  accent-color: var(--kanto-stage-red);
}

.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] {
  --kanto-vermilion: #a5251d;
  --kanto-carbon: #202329;
}

.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-box {
  border-radius: 5px;
  box-shadow: 0 3px 0 #20232938, 0 8px 24px #20232933;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] :is(.fork-gal-backlog-plate,.fork-gal-backlog-col) {
  background-color: #fafafa;
  background-image: none;
  color: var(--kanto-carbon);
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-backlog-head {
  border-bottom: 1px solid var(--kanto-vermilion);
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] :is(.fork-gal-backlog-title,.fork-gal-backlog-turn) {
  color: var(--kanto-vermilion);
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-backlog-bubble {
  background: #f1f1f2;
  border-color: #d2d2d5;
  color: var(--kanto-carbon);
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-config {
  background: #202329f5;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-config-sheet {
  background-color: #fafafa;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-endpanel[data-stage-command-menu]>.fork-gal-choice {
  --gal-ui-veil: #fafafa;
  --gal-ui-hover: #f8e7e5;
  --gal-ui-line: #85858b;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-endpanel[data-stage-command-menu] .fork-gal-choice-main {
  border-inline-start: 3px solid var(--kanto-vermilion);
  border-radius: 4px;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-endpanel>.fork-gal-choice.is-free {
  width: min(100%, 40rem);
  margin-inline: auto;
  background: #fafafa;
  border: 1px solid #85858b;
  border-radius: 4px;
  mask: none;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-endpanel>.fork-gal-choice.is-editing {
  --gal-ui-focus: 2px solid var(--kanto-vermilion);
}

.kanto-stage-tools {
  color: #fff;
  background: #202329;
  border-color: #565960;
  border-radius: 5px;
}
.kanto-stage-tools>button { border-radius: 3px; }
.kanto-stage-tools>button:hover,
.kanto-stage-tools>button[aria-expanded=true] {
  color: #fff;
  background: #a5251d;
}
.kanto-stage-tools button:focus-visible { outline-color: #ffaaa2; }
.kanto-stage-action-list {
  background: #fafafa;
  border: 1px solid #85858b;
  border-radius: 5px;
}
.kanto-stage-action-list header {
  color: #fff;
  background: #202329;
  border-bottom: 2px solid #a5251d;
}
.kanto-stage-action-list header button { color: #fff; }
.kanto-stage-action-list header button:hover:not(:disabled) {
  background: #a5251d;
  color: #fff;
}
.kanto-stage-action-rows :is(h3, summary) { color: #51535a; }
.kanto-stage-action-rows section:not(:last-child) { border-bottom: 1px solid #dedee0; }
.kanto-stage-action-rows .kanto-stage-action {
  border-radius: 3px;
  border-inline-start: 2px solid #d2d2d5;
}
.kanto-stage-action-rows .kanto-stage-action:hover:not(:disabled),
.kanto-stage-action-rows .kanto-stage-action:focus-visible:not(:disabled) {
  background: #f8e7e5;
  color: #792018;
  border-inline-start-color: #a5251d;
}
.kanto-stage-pagination {
  background: #fafafa;
  color: #202329;
  border-color: #85858b;
}

.kanto-integrated-stage .kanto-scene-hud,
.kanto-workspace,
.kanto-settings-card,
.kanto-stage-shell {
  --atlas-paper: #f1f1f2;
  --atlas-leaf: #fafafa;
  --atlas-ink: #202329;
  --atlas-muted: #51535a;
  --atlas-rule: #85858b;
  --atlas-red: #a5251d;
  --hud-paper: var(--atlas-leaf);
  --hud-border: var(--atlas-rule);
  --hud-gold: var(--atlas-red);
  --hud-muted: var(--atlas-muted);
}
.kanto-integrated-stage .kanto-scene-hud .kanto-scene-stack>.kanto-reading-window,
.kanto-integrated-stage .kanto-scene-hud .kanto-scene-stack>.kanto-field-controls {
  color: var(--atlas-ink);
  background: var(--atlas-leaf);
  border-color: var(--atlas-rule);
  border-top: 2px solid var(--atlas-red);
  border-radius: 5px;
  box-shadow: 0 4px 16px #20232930;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-reading-window[data-counter] .kanto-reading-head h2 {
  padding: 4px 14px 4px 8px;
  color: #fff;
  background: #202329;
  border-inline-start: 3px solid #a5251d;
  font: 650 14px/1.4 system-ui;
  letter-spacing: 0;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-reading-head strong {
  rotate: none;
  border-radius: 2px;
}
.kanto-integrated-stage .kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:is(:hover,:focus-visible):not(:disabled) {
  background: var(--atlas-red);
  border-color: var(--atlas-red);
}
.kanto-integrated-stage :is(.kanto-encounter,.kanto-writing,.kanto-naming-form) {
  background: #fafafa;
  color: #202329;
  border-color: #85858b;
  border-radius: 5px;
}
.kanto-integrated-stage :is(.kanto-encounter,.kanto-writing)::before { background: #a5251d; }
.kanto-integrated-stage :is(.kanto-encounter,.kanto-writing,.kanto-naming-form) button[type=submit] {
  background: #a5251d;
  border-color: #a5251d;
  color: #fff;
}
.kanto-stage-fullscreen .kanto-workspace-header,
.kanto-stage-drawer .kanto-workspace-header {
  color: #fff;
  background: #202329;
  border-bottom: 2px solid #a5251d;
}
.kanto-workspace-header button[aria-current=page] {
  background: #fafafa;
  color: #202329;
  box-shadow: inset 0 -3px #a5251d;
}
.kanto-workspace .kanto-companion-panel {
  --kp-ink: #202329;
  --kp-paper: #fafafa;
  --kp-muted: #51535a;
  --kp-blue: #51535a;
  --kp-red: #a5251d;
  background: #f1f1f2;
}
.kanto-workspace .kanto-companion-panel .kanto-companion-roster {
  color: #202329;
}
.kanto-workspace .kanto-companion-panel .kanto-companion-switch button[aria-pressed=false] {
  background: #fafafa !important;
  color: #202329 !important;
}
.kanto-workspace .kanto-companion-panel .kanto-companion-switch button[aria-pressed=true],
.kanto-workspace .kanto-companion-panel .kanto-companion-member[aria-pressed=true] {
  background: #a5251d !important;
  border-color: #a5251d !important;
  color: #fff !important;
}
.kanto-workspace .kanto-companion-member[aria-pressed=true] :is(small,span,strong) { color: #fff; }
.kanto-workspace .kanto-companion-sheet { border-radius: 5px; }
.kanto-workspace .kanto-companion-panel .kanto-companion-hero {
  background: linear-gradient(112deg, #eeeef0 0 35%, #fafafa 35%);
  border-bottom-color: #a5251d;
}
.kanto-workspace .kanto-pc-grid {
  background: repeating-linear-gradient(0deg,#d2d2d5 0 1px,transparent 1px 20%),
    repeating-linear-gradient(90deg,#d2d2d5 0 1px,#f1f1f2 1px 16.666%);
}
.kanto-integrated-stage .kanto-settings-card {
  background: #fafafa;
  color: #202329;
  border-color: #85858b;
}
.kanto-integrated-stage .kanto-settings-card header {
  border-bottom: 2px solid #a5251d;
}
.kanto-integrated-stage .kanto-settings-card button[aria-pressed=true] {
  background: #a5251d;
  color: #fff;
  border-color: #a5251d;
}
.kanto-integrated-stage :is(.kanto-settings-card,.kanto-workspace,.kanto-encounter,.kanto-writing) :is(button,input,select,textarea,summary):focus-visible {
  outline: 2px solid #a5251d;
  outline-offset: 2px;
}
/* The short action tray belongs to the stage, beside the native choices. */
.kanto-stage-action-list {
  width: min(370px, calc(100% - 28px));
  max-height: min(46dvh, 365px, calc(100% - 124px));
  border-radius: 5px;
  box-shadow: 0 8px 24px #10121742;
}
.kanto-stage-action-list header {
  min-height: 38px;
  padding-inline-start: 15px;
  border-bottom-width: 0;
  box-shadow: inset 4px 0 #a5251d;
}
.kanto-stage-action-list header strong { font-weight: 730; }
.kanto-action-filters {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  background: #f0f0f2;
  border-bottom: 1px solid #c8c9ce;
  padding: 0 5px;
}
.kanto-stage-action-list .kanto-action-filters button {
  flex: 1 0 auto;
  min-width: 44px;
  border-radius: 0;
  padding: 5px 7px;
  font-size: 13px;
}
.kanto-stage-action-list .kanto-action-filters button[aria-pressed=true] {
  background: #a5251d;
  color: #fff;
}
.kanto-stage-action-rows { padding: 4px 6px 6px; }
.kanto-stage-action-rows .kanto-stage-action {
  position: relative;
  padding-inline: 10px 24px;
  border-inline-start: 0;
  border-radius: 3px;
  background: #fafafa;
  box-shadow: none;
}
.kanto-stage-action-rows .kanto-stage-action+.kanto-stage-action {
  border-top: 1px solid #e1e1e4;
}
.kanto-stage-action-rows .kanto-stage-action:enabled::after {
  content: "";
  position: absolute;
  inset: 50% 10px auto auto;
  width: 5px;
  height: 5px;
  border-top: 1.5px solid #6b6d74;
  border-right: 1.5px solid #6b6d74;
  transform: translateY(-50%) rotate(45deg);
}
.kanto-stage-action-rows .kanto-stage-action:disabled small { color: #555962; }
.kanto-stage-action-rows details {border-top:1px solid #dedee0;margin-top:3px}
.kanto-stage-action-list header button:focus-visible {
  outline-color: #ffb0a7;
}
@media (max-width: 520px) {
  .kanto-stage-action-list {
    width: min(340px, calc(100% - 28px));
    max-height: min(42dvh, 365px);
  }
  .kanto-stage-action-list :is(header,.kanto-action-filters,.kanto-stage-action-rows) button {
    min-height: 44px;
  }
}

.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-box {
  box-shadow: 0 3px 0 #20232936, 0 7px 20px #20232929;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] :is(.fork-gal-backlog-head,.fork-gal-config-head) {
  border-bottom: 2px solid #a5251d;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-backlog-col {
  mask: none;
}
.fork-gal-stage[data-fk-skin="kanto-trainer-stage"] .fork-gal-choice.is-editing [data-action=send] {
  background-color: #a5251d;
  color: #fff;
}
.kanto-stage-pagination {
  border-radius: 4px;
  box-shadow: inset 2px 0 #a5251d;
}
.kanto-integrated-stage .kanto-reading-window .kanto-reading-next:enabled {
  color: #a5251d;
}
.kanto-integrated-stage :is(.kanto-encounter,.kanto-writing) footer {
  gap: 8px;
}
.kanto-integrated-stage .kanto-workspace-header,
.kanto-integrated-stage .kanto-settings-card header {
  border-bottom-color: #a5251d;
}
.kanto-stage-fullscreen .kanto-workspace-header nav { gap: 3px; }
.kanto-stage-fullscreen .kanto-workspace-header button {
  border-radius: 3px;
}
.kanto-stage-fullscreen .kanto-workspace-header>button:hover:enabled {
  background: #373a42;
  color: #fff;
}
.kanto-workspace .kanto-companion-panel .kanto-companion-member {
  border-radius: 5px !important;
}
.kanto-workspace .kanto-companion-panel .kanto-companion-tabs button[aria-pressed=true] {
  background:#171e2d!important;color:#fff!important;
  clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%);
  box-shadow: inset 0 -4px #ef215a !important;
}
.kanto-integrated-stage .kanto-settings-card nav button {
  border-radius: 4px;
}
`;
