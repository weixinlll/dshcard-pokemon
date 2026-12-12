  const NATIVE_DOCK_CSS=`
.fork-gal-stage .kanto-stage-shell.is-embedded{--kanto-ink:#202329;--kanto-green:#a5251d;--kanto-green-dark:#792018;--kanto-paper:#fafafa;--kanto-panel:#f1f1f2;--kanto-line:#85858b;position:absolute;inset:0;z-index:18;background:transparent;pointer-events:none;display:flex;flex-direction:column;font-family:Georgia,"Noto Serif SC","Songti SC",SimSun,serif}
.kanto-stage-shell.is-embedded[data-kanto-mode="story"]{padding:52px 16px 16px;align-items:flex-end;gap:12px}
.kanto-stage-shell.is-embedded .kanto-native-toolbar{position:relative;max-width:100%;flex-shrink:0;display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:6px;padding:10px 12px;border:1px solid #85858b;border-radius:24px;background:#fafafa;color:#202329;pointer-events:auto;box-shadow:0 8px 28px #28322026}
.kanto-stage-shell.is-embedded .kanto-native-toolbar small{margin-right:8px;font-variant-numeric:tabular-nums;color:#a5251d}.kanto-stage-shell.is-embedded .kanto-native-toolbar button{padding:8px 14px;min-height:40px;font-size:14px;border:1px solid #85858b;border-radius:16px;background:#fafafa;color:#202329;box-shadow:none;transition:background .3s ease,border-color .3s ease}
.kanto-stage-shell.is-embedded .kanto-native-toolbar button:hover:not(:disabled){background:#f1f1f2;border-color:#a5251d}
.kanto-stage-shell.is-embedded .kanto-native-toolbar strong{display:flex;align-items:center;gap:8px}
.kanto-stage-shell.is-embedded .kanto-native-toolbar strong::before{content:'';display:block;flex:none;width:16px;height:16px;border:1px solid #a5251d;border-radius:50%;background:radial-gradient(circle at 50% 50%,#fafafa 0 3px,#a5251d 3px 4px,transparent 4px),linear-gradient(#b08b6e 0 43%,#a5251d 43% 57%,#fafafa 57%)}
.kanto-stage-shell.is-embedded .kanto-native-toolbar button:focus-visible,.kanto-stage-shell.is-embedded .kanto-starter:focus-visible,.kanto-stage-shell.is-embedded .kanto-stage-dock button:focus-visible{outline:2px solid #a5251d;outline-offset:3px}
.kanto-stage-shell.is-embedded .kanto-stage-starters{display:grid;grid-template-columns:1fr;gap:8px}
.kanto-stage-shell.is-embedded .kanto-stage-starters .kanto-starter{justify-content:flex-start;border:1px solid #85858b;border-radius:16px;background:#fafafa;box-shadow:none}
.fork-gal-stage:has([data-kanto-native-stage]) :is(.fork-gal-face-img,.fork-gal-side img,.fork-gal-side canvas,.fork-gal-standins img){image-rendering:pixelated}
.kanto-stage-shell.is-embedded .kanto-native-toolbar [data-stage-menu] button{font-weight:650}
.kanto-stage-shell.is-embedded .kanto-native-toolbar .is-primary{background:#a5251d;border-color:#a5251d;color:#fafafa}
.kanto-stage-shell.is-embedded[data-kanto-mode="story"]>.kanto-stage-header,.kanto-stage-shell.is-embedded[data-kanto-mode="story"]>.kanto-stage-viewport,.kanto-stage-shell.is-embedded[data-kanto-mode="story"]>.kanto-stage-dock{display:none}
.kanto-stage-shell.is-embedded.is-dock-open[data-kanto-mode="story"]>.kanto-stage-dock{display:block;position:relative;flex:0 1 auto;min-height:0;width:min(460px,100%);max-height:100%;overflow:auto;pointer-events:auto;padding:18px;background:#fafafa;border:1px solid #85858b;border-radius:24px;box-shadow:0 12px 36px #28322033}
.kanto-stage-shell.is-embedded .kanto-stage-dock{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='grain'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23a5251d' opacity='.02' filter='url(%23grain)' d='M0 0h160v160H0z'/%3E%3C/svg%3E")}
.kanto-stage-shell.is-embedded .kanto-stage-dock .kanto-action{border:1px solid #85858b;border-radius:16px;background:#fafafa;color:#202329;box-shadow:none;font-family:inherit;transition:background .3s ease,border-color .3s ease}
.kanto-stage-shell.is-embedded .kanto-stage-dock .kanto-action:hover:not(:disabled){border-color:#a5251d;background:#f1f1f2}
.kanto-stage-shell.is-embedded .kanto-stage-dock .kanto-action.is-primary{background:#a5251d;color:#fafafa;border-color:#a5251d}
.kanto-stage-shell.is-embedded .kanto-stage-prompt,.kanto-stage-shell.is-embedded .kanto-quest-offers article{background:#fafafa;border-color:#85858b;border-radius:16px}
.kanto-stage-shell.is-embedded .kanto-draft-label textarea{background:#fafafa;color:#202329;border-color:#85858b;border-radius:16px}
.kanto-stage-shell.is-embedded .kanto-action-group-label,.kanto-stage-shell.is-embedded .kanto-draft-label,.kanto-stage-shell.is-embedded .kanto-draft-actions small,.kanto-stage-shell.is-embedded .kanto-quest-offers small{color:#a5251d}
.kanto-stage-shell .kanto-unavailable-actions{flex:1 0 100%;font-size:13px;color:#a5251d}
.kanto-stage-shell .kanto-unavailable-actions>summary{width:max-content;padding:8px 0;cursor:pointer}
.kanto-stage-shell .kanto-unavailable-actions>div{display:grid;gap:10px;padding:8px 0}
.kanto-stage-shell .kanto-unavailable-actions>div>span{display:grid;justify-items:start;gap:4px}
.kanto-stage-shell .kanto-unavailable-actions small{font-size:12px;line-height:1.5;color:#a5251d}
.kanto-stage-shell.is-embedded .kanto-stage-dock .kanto-stage-nav{flex-wrap:wrap}.kanto-stage-shell.is-embedded .kanto-stage-dock .kanto-starter-grid{display:grid;grid-template-columns:1fr;gap:8px}
.kanto-stage-shell.is-embedded:not([data-kanto-mode="story"]){inset:104px 16px 16px;width:auto!important;height:auto!important;background:#fafafa;pointer-events:auto;border:1px solid #85858b;border-radius:24px;overflow:hidden;box-shadow:0 8px 36px #28322066}
.kanto-stage-shell.is-embedded:not([data-kanto-mode="story"])>.kanto-native-toolbar{position:static;max-width:none;border:0;border-bottom:1px solid #85858b;border-radius:0;flex-shrink:0;box-shadow:none}
.kanto-stage-shell.is-embedded:not([data-kanto-mode="story"])>.kanto-stage-header{display:none}.kanto-stage-shell.is-embedded:not([data-kanto-mode="story"])>.kanto-stage-dock{display:none}
.kanto-native-cutscene{position:absolute;inset:0;pointer-events:auto;background:#14262b;isolation:isolate}
.kanto-native-cutscene .kanto-theater-box{cursor:pointer;bottom:4%;max-height:48%;width:min(740px,92%);left:50%;right:auto;box-sizing:border-box;transform:translateX(-50%);background:#fafafa;color:#202329;border:1px solid #85858b;border-top:3px solid #a5251d;border-radius:20px;padding:clamp(10px,1.8vw,18px) clamp(14px,2.6vw,26px) 8px;box-shadow:0 12px 34px #2832206b;font-family:'Microsoft YaHei UI',system-ui,sans-serif}
.kanto-native-cutscene .kanto-theater-name{color:#a5251d;margin-bottom:3px}
.kanto-native-cutscene .kanto-service-summary{color:#3a4532;background:#8b9d833b;border-color:#85858b}
.kanto-native-cutscene .kanto-theater-text{min-height:0;font-size:clamp(15px,1.65vw,23px)}
.kanto-native-cutscene .kanto-theater-controls{background:#fafafa;margin-top:8px}
.kanto-native-cutscene .kanto-theater-controls button,.kanto-native-cutscene .kanto-story-choices .kanto-action{background:#fafafa;color:#202329;border:1px solid #85858b}
.kanto-native-cutscene .kanto-theater-controls button:hover,.kanto-native-cutscene .kanto-story-choices .kanto-action:hover{background:#f1f1f2}
.kanto-native-cutscene .kanto-screen-hint{color:#4b573b}
.kanto-native-cutscene .kanto-story-choices{display:flex;flex-wrap:wrap;margin:5px 0 0;max-height:min(26vh,220px)}
.kanto-tanoby-board{position:absolute;left:50%;bottom:calc(var(--kanto-dialogue-clearance,28%) + 80px);transform:translateX(-50%);margin:0;width:min(210px,26vw);z-index:6;pointer-events:none}
.kanto-tanoby-board svg{display:block;width:100%;max-height:35vh}
.kanto-tanoby-board figcaption{background:#f3e5c5ef;padding:5px;color:#413b2c;font-size:12px;text-align:center}
.kanto-field-response{display:flex;gap:8px;margin-top:9px}
.kanto-field-response input{flex:1;min-width:0;border:1px solid #85858b;border-radius:10px;padding:7px 10px;color:#202329;background:#fafafa;font:inherit}
.kanto-field-response input:focus-visible{outline:2px solid #a5251d;outline-offset:2px}
.kanto-field-response button{border:1px solid #a5251d;border-radius:10px;background:#a5251d;color:#fafafa}
.kanto-field-response button:disabled{opacity:.5}
.kanto-field-response .kanto-field-talk{display:grid;place-items:center;min-width:44px;min-height:44px;padding:0}
.kanto-native-cutscene .kanto-theater:has(.kanto-story-choices) .kanto-cast{bottom:var(--kanto-dialogue-clearance,31%)}
.kanto-native-cutscene .kanto-cast{inset:12% 11% var(--kanto-dialogue-clearance,25%);align-items:flex-end;transition:bottom .25s ease-out}
.kanto-native-cutscene .kanto-actor.is-pokemon{height:var(--pokemon-stage-size,47%);width:31%;max-height:380px;margin-bottom:0}
.kanto-native-cutscene .kanto-actor.is-staged-partner{opacity:.86}
.kanto-native-cutscene .kanto-actor.is-staged-partner img{transform:scaleX(-1)}
.kanto-native-cutscene .kanto-actor.is-encounter-wild,.kanto-native-cutscene .kanto-actor.is-encounter-send{width:31%}
.kanto-native-cutscene .kanto-actor.is-encounter-trainer{margin-inline-end:38%}
.kanto-native-cutscene .kanto-cue-wild .kanto-theater-bg{transform-origin:67% 63%;animation:kanto-wild-camera .82s ease-out}
.kanto-native-cutscene .kanto-cue-trainer .kanto-theater-bg{transform-origin:62% 58%;animation:kanto-wild-camera .95s ease-out}
@keyframes kanto-wild-camera{0%{transform:scale(1)}39%{transform:scale(1.055)}100%{transform:scale(1)}}
.kanto-native-cutscene .kanto-actor.is-pokemon img{object-fit:contain;image-rendering:pixelated}
.kanto-native-cutscene .kanto-actor.is-pokemon.is-entrance-ready::before{content:"";position:absolute;inset:65% -10% -12%;border-radius:50%;background:radial-gradient(ellipse,#fff9d4c9,transparent 62%);opacity:0;animation:kanto-mon-landing .7s .23s ease-out both}
.kanto-native-cutscene .kanto-scene-shiny .kanto-actor[data-shiny].is-entrance-ready::before{background:radial-gradient(ellipse,#fff5a6,#e9b94fa3 28%,transparent 68%)}
.kanto-native-cutscene .kanto-theater-bg{animation:kanto-reveal .48s ease,kanto-scene-focus .85s ease-out}
.kanto-native-cutscene .kanto-scene-promise .kanto-theater-box{border-top-color:#b08b6e}
.kanto-native-cutscene .kanto-scene-shiny .kanto-theater-box{border-top-color:#c08e3a}
.kanto-native-cutscene .kanto-skip-scene{position:absolute;top:54px;left:16px;z-index:1;background:#152934e8;color:#fff;border:1px solid #d4e4db77;border-radius:6px;padding:6px 12px;cursor:pointer}
.kanto-native-cutscene .kanto-scene-props{position:absolute;bottom:38%;left:8%;display:flex;gap:5px;pointer-events:none;animation:kanto-arrive .5s ease-out both}
.kanto-scene-props span{border:1px solid #ecd89980;border-radius:5px;padding:5px 9px;color:#fff4d2;background:#283b3ae8;font-size:12px}
.kanto-native-cutscene .kanto-field-prop{position:absolute;left:50%;bottom:calc(var(--kanto-dialogue-clearance,28%) + clamp(82px,18vh,175px));width:clamp(126px,16vw,198px);margin:0;translate:-50% 0;text-align:center;pointer-events:none;animation:kanto-field-reveal .38s ease-out both}
.kanto-field-prop svg{display:block;width:100%;overflow:visible;filter:drop-shadow(0 7px 7px #18292877)}
.kanto-field-prop figcaption{display:inline-block;padding:4px 10px;border-radius:4px;background:#f3e5c5f5;color:#413b2c;font-size:clamp(11px,1.3vw,14px);font-weight:650;box-shadow:0 2px 8px #18292849}
.kanto-item-prop img{width:clamp(60px,8vw,94px);aspect-ratio:1;object-fit:contain;display:block;margin:0 auto 4px;image-rendering:pixelated;filter:drop-shadow(0 8px 6px #12282099)}
.kanto-item-prop.is-inventory-use img{animation:kanto-item-restore .65s ease-out both}
.kanto-item-prop.is-inventory-take img{animation:kanto-item-return .5s ease-out both}
.kanto-field-rolling-stone{animation:kanto-field-roll .48s cubic-bezier(.15,.68,.33,1) both}
.kanto-native-cutscene .kanto-theater[data-field-prop="water"] .kanto-theater-bg{background-size:auto max(100%,130vh);background-position:center bottom}
@keyframes kanto-field-reveal{from{opacity:0;transform:translateY(12px) scale(.93)}to{opacity:1;transform:none}}
@keyframes kanto-field-roll{from{transform:translate(-25px,-4px)}to{transform:none}}
@keyframes kanto-item-restore{0%{scale:.72;opacity:.6}45%{scale:1.13;filter:drop-shadow(0 0 12px #b6ed9c)}100%{scale:1}}
@keyframes kanto-item-return{0%{translate:0 16px}100%{translate:none}}
@media(max-width:680px){.kanto-native-cutscene .kanto-field-prop{bottom:calc(var(--kanto-dialogue-clearance,34%) + 70px);left:55%}}
.kanto-stage-shell:has(>.kanto-native-cutscene)>.kanto-native-toolbar,.kanto-stage-shell:has(>.kanto-native-cutscene)>.kanto-stage-dock{display:none!important}
@keyframes kanto-mon-emerge{0%{opacity:0;transform:translateY(28px) scale(.76);filter:brightness(1.7)}70%{opacity:1;transform:translateY(-5px) scale(1.05)}100%{transform:none}}
@keyframes kanto-mon-landing{0%,25%{opacity:0;transform:scale(.5)}48%{opacity:.85}100%{opacity:0;transform:scale(1.3)}}
@keyframes kanto-scene-focus{from{transform:scale(1.045)}to{transform:scale(1)}}
.kanto-native-cutscene.is-reduced .kanto-theater *,.kanto-native-cutscene.is-reduced .kanto-theater *::before{animation:none!important;transition:none!important}
@media(prefers-reduced-motion:reduce){.kanto-native-cutscene .kanto-theater *,.kanto-native-cutscene .kanto-theater *::before{animation:none!important}}
.kanto-native-alert{position:absolute;top:112px;right:16px;max-width:min(500px,90%);pointer-events:auto;padding:12px;background:#fff1e9;border:2px solid #a51c30;color:#152940}.kanto-native-service{padding:10px;border-left:3px solid #a51c30;color:#152940}
.kanto-stage-shell.is-embedded[data-kanto-mode="battle"]{inset:0;width:auto!important;height:auto!important;display:flex;flex-direction:column;border:0;border-radius:0;background:#162b40}
.kanto-stage-shell.is-embedded[data-kanto-mode="battle"]>.kanto-stage-viewport{flex:1 1 auto;min-height:0;overflow:hidden}
.kanto-stage-shell.is-embedded[data-kanto-mode="battle"]>.kanto-native-toolbar{min-height:40px;padding:3px 12px;background:#193952;color:#fafafa;border:0;font-size:12px}
.kanto-stage-shell.is-embedded[data-kanto-mode="battle"]>.kanto-native-toolbar button{min-height:32px;padding:4px 12px;background:#f4f8fd;color:#23476b;border:1px solid #9ab4ce;border-radius:7px}
@media(max-width:700px){.kanto-stage-shell.is-embedded[data-kanto-mode="story"]{padding:46px 8px 8px;gap:8px}.kanto-stage-shell.is-embedded .kanto-native-toolbar{gap:3px;padding:5px}.kanto-stage-shell.is-embedded .kanto-native-toolbar button{padding:5px 8px}.kanto-stage-shell.is-embedded:not([data-kanto-mode="story"]):not([data-kanto-mode="battle"]){inset:102px 6px 6px}}
`;
