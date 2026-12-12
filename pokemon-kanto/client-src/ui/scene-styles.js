  const NATIVE_MANAGER_CSS=`
:host{display:block;height:100%;min-height:0;background:#f1f2f4;color:#202127;font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif}
.kanto-runtime-body{height:100%;min-height:0;margin:0;overflow:auto;background:#f1f2f4;color:#202127;font-family:inherit}
.kanto-runtime-body .app-shell{max-width:none;width:100%;padding:0 20px 24px;margin:0;box-sizing:border-box}
.kanto-runtime-body .topbar,.kanto-runtime-body .intro-row,.kanto-runtime-body .page-footer,.kanto-runtime-body .trainer-hud-heading,.kanto-runtime-body .scene-hud-toggle{display:none!important}
.kanto-runtime-body .battle-layout{display:block!important;padding:0;background:transparent;overflow:visible}
.kanto-runtime-body .side-column{display:block;min-width:0;width:100%}.kanto-runtime-body .setup-card{box-shadow:none;border-color:#d2d4da;border-radius:6px}
.kanto-runtime-body .hud-tabs{display:none!important}
.kanto-runtime-body .map-card{min-height:calc(100vh - 160px)}.kanto-runtime-body .map-wrap{max-height:70vh;min-height:400px}
@media(max-width:700px){.kanto-runtime-body .app-shell{padding:0 8px 16px}.kanto-runtime-body .map-wrap{min-height:320px}.kanto-runtime-body .hud-tabs button{padding:8px 12px}}
.kanto-runtime-body.roster-mode{background:#f1f2f4;color:#202127}
.kanto-runtime-body.roster-mode .app-shell{background:#f1f2f4;padding:0 14px 12px}
.kanto-runtime-body.roster-mode .battle-layout{background:transparent}
.kanto-runtime-body.roster-mode .trainer-hud{background:transparent;border:0;box-shadow:none}
.kanto-runtime-body.roster-mode .trainer-status-strip{background:#202127;color:#fff;border:0;border-radius:5px;padding:8px 12px}
.kanto-runtime-body.roster-mode .setup-card{border-color:#d2d4da;background:#fff;border-radius:6px;box-shadow:none}
`;
  const NATIVE_WORKSPACE_CSS=`
.kanto-workspace{position:absolute;inset:0;pointer-events:auto;display:flex;flex-direction:column;overflow:hidden;background:#f1f2f4;color:#24242a;font:15px/1.5 system-ui,"Microsoft YaHei",sans-serif;overscroll-behavior:contain}
.kanto-workspace *{box-sizing:border-box}.kanto-workspace-header{display:flex;align-items:center;gap:20px;min-height:60px;padding:10px 162px 10px 24px;background:#24242a;color:#fff;flex-shrink:0}.kanto-workspace-header>strong{font-size:17px;white-space:nowrap}.kanto-workspace-header nav{display:flex;gap:5px;flex:1}.kanto-workspace-header button{font:600 14px system-ui;background:transparent;color:#d2d2dc;border:0;border-radius:5px;padding:10px 16px;cursor:pointer;white-space:nowrap}.kanto-workspace-header button[aria-current=page]{background:#fff;color:#24242a}.kanto-workspace-header>button{border:1px solid #666672;color:white}
.kanto-workspace-content{flex:1;min-height:0;overflow:hidden}.kanto-workspace-page{height:100%;min-height:0;overflow:auto;padding:24px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}.kanto-workspace[data-mode=party] .kanto-workspace-page{padding:0}.kanto-workspace .kanto-scene-actions{display:flex;flex-wrap:wrap;gap:8px}.kanto-workspace button{cursor:pointer}.kanto-workspace button:disabled{opacity:.45;cursor:default}.kanto-workspace .kanto-scene-actions button{border:1px solid #d2d2dc;background:#fff;border-radius:5px;padding:9px 14px;color:#24242a;font:600 14px system-ui}.kanto-workspace .kanto-scene-row{background:transparent;padding:10px 0;border:0}.kanto-workspace .kanto-scene-row h3{margin:0 0 8px}
.kanto-quest-tabs{flex-wrap:wrap}.kanto-quest-tabs button[aria-pressed=true]{background:#24242a;color:#fff;border-color:#24242a}.kanto-quest-notice{max-width:850px;padding:10px 14px;border-radius:5px;background:#e3f0e9;color:#265643}.kanto-quest-offer-actions{display:grid;gap:8px;margin-top:10px}.kanto-quest-offer-actions button{width:100%;border:1px solid #a9c3d9;border-radius:8px;background:#e8f2fa;padding:9px 12px;text-align:left;color:#173f61;font-weight:650}.kanto-quest-offer-actions button.kanto-quest-read{width:max-content;border:0;background:transparent;padding-inline:0;font-weight:500;text-decoration:underline}.kanto-quest-offer-actions small{display:block;margin-top:4px}
.kanto-workspace[data-mode=quests] .kanto-workspace-page{padding:20px 24px 48px;scrollbar-gutter:stable}.kanto-workspace[data-mode=quests] .kanto-workspace-page>h2{max-width:1440px;margin:0 auto;font-size:22px}.kanto-workspace[data-mode=quests] .kanto-quest-tabs{max-width:1440px;margin:12px auto 18px}
@media(max-width:640px){.kanto-workspace[data-mode=quests] .kanto-workspace-page{padding:14px 12px 36px}.kanto-workspace[data-mode=quests] .kanto-quest-tabs{margin:10px 0 14px}.kanto-workspace[data-mode=quests] .kanto-quest-tabs button{padding:7px 11px}}
.kanto-quest-tabs{display:flex;gap:8px;margin:16px 0 24px}.kanto-quest-tabs button{border:1px solid #cedbe7;background:#fff;color:#30475f;border-radius:6px;padding:9px 18px}.kanto-quest-tabs button[aria-selected=true]{background:#24242a;color:#fff;border-color:#24242a}.kanto-quest-memory{border-top:1px solid #e2e9f0;padding-top:10px}.kanto-quest-memory summary{cursor:pointer;font-weight:650;color:#214b70}.kanto-quest-memory section{padding:12px 0;display:grid;gap:7px}.kanto-quest-memory section+section{border-top:1px solid #e2e9f0}.kanto-quest-memory section p+p{color:#5b7183;font-size:14px}.kanto-quest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:16px}.kanto-quest-card{background:#fff;border:1px solid #dbe3eb;border-radius:6px;padding:20px;display:flex;flex-direction:column;gap:10px}.kanto-quest-card header{display:flex;align-items:center;justify-content:space-between;gap:16px}.kanto-quest-card h3,.kanto-quest-card p{margin:0}.kanto-quest-card small{color:#5b7183}.kanto-quest-card progress{width:100%;height:6px;accent-color:#009baa}.kanto-quest-card .kanto-scene-actions{margin-top:auto}.kanto-quest-empty{padding:40px;color:#5b7183;text-align:center}.kanto-quest-discover{display:flex;align-items:center;gap:14px;flex-wrap:wrap;border-top:1px solid #dbe3eb;margin-top:24px;padding-top:20px}
@media(max-width:800px){.kanto-workspace-header{padding:8px 12px;gap:8px;flex-wrap:wrap;min-height:56px}.kanto-workspace-header>strong{display:none}.kanto-workspace-header nav{overflow:auto}.kanto-workspace-header button{padding:8px 11px}.kanto-workspace-page{padding:14px}.kanto-workspace[data-mode=quests] .kanto-workspace-page{padding:14px 12px 36px}}
.kanto-workspace{background:#f1f2f4;color:#24242a}
.kanto-workspace .kanto-workspace-header{background:#24242a;color:#fff}
.kanto-workspace .kanto-workspace-header button[aria-current=page]{background:#dc3469;color:#fff;border-color:#dc3469}
.kanto-workspace-page{background:#f1f2f4}
.kanto-workspace-content.has-route-preview{display:flex;flex-direction:column}
.kanto-workspace-content.has-route-preview>:last-child{flex:1;min-height:0}
.kanto-forest-preview{flex:none;padding:8px 16px;border-bottom:1px solid #d8dde4;background:#f5f7fa;color:#202a35}
.kanto-forest-preview summary{cursor:pointer;font-weight:650}
.kanto-forest-preview p{margin:8px 0;line-height:1.45}
.kanto-workspace-content>[role=status]{padding:20px}

`;
  const STAGE_ATLAS_CSS=`.kanto-scene-hud,.kanto-settings-card,.kanto-stage-shell,.kanto-workspace{
--atlas-reading:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%221280%22%20height%3D%22190%22%20viewBox%3D%220%200%201280%20190%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%221276%22%20height%3D%22186%22%20rx%3D%2221%22%20fill%3D%22%23fafafa%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%221268%22%20height%3D%22178%22%20rx%3D%2217%22%20fill%3D%22none%22%20stroke%3D%22%2385858b%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-name:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22260%22%20height%3D%2256%22%20viewBox%3D%220%200%20260%2056%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22256%22%20height%3D%2252%22%20rx%3D%2212%22%20fill%3D%22%23202329%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%22248%22%20height%3D%2244%22%20rx%3D%228%22%20fill%3D%22none%22%20stroke%3D%22%2385858b%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-option:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22680%22%20height%3D%2264%22%20viewBox%3D%220%200%20680%2064%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22676%22%20height%3D%2260%22%20rx%3D%2217%22%20fill%3D%22%23fafafa%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%22668%22%20height%3D%2252%22%20rx%3D%2213%22%20fill%3D%22none%22%20stroke%3D%22%2385858b%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-option-on:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22680%22%20height%3D%2264%22%20viewBox%3D%220%200%20680%2064%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22676%22%20height%3D%2260%22%20rx%3D%2217%22%20fill%3D%22%23202329%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%22668%22%20height%3D%2252%22%20rx%3D%2213%22%20fill%3D%22none%22%20stroke%3D%22%23a5251d%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22m16%2021%2015%2011-15%2011Z%22%20fill%3D%22%23a5251d%22%2F%3E%3C%2Fsvg%3E");
--atlas-option-off:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22680%22%20height%3D%2264%22%20viewBox%3D%220%200%20680%2064%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22676%22%20height%3D%2260%22%20rx%3D%2217%22%20fill%3D%22%23d9e3e5%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%22668%22%20height%3D%2252%22%20rx%3D%2213%22%20fill%3D%22none%22%20stroke%3D%22%23b0bec3%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-frame:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22500%22%20height%3D%22420%22%20viewBox%3D%220%200%20500%20420%22%3E%3Crect%20x%3D%222%22%20y%3D%222%22%20width%3D%22496%22%20height%3D%22416%22%20rx%3D%2218%22%20fill%3D%22%23fafafa%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Crect%20x%3D%226%22%20y%3D%226%22%20width%3D%22488%22%20height%3D%22408%22%20rx%3D%2214%22%20fill%3D%22none%22%20stroke%3D%22%2385858b%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-crest:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22100%22%20height%3D%22100%22%20viewBox%3D%220%200%20100%20100%22%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2241%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M10%2050a40%2040%200%200%201%2080%200Z%22%20fill%3D%22%23a5251d%22%2F%3E%3Cpath%20d%3D%22M9%2050h82%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2250%22%20r%3D%2211.48%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-switch:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2286%22%20height%3D%2242%22%20viewBox%3D%220%200%2086%2042%22%3E%3Crect%20x%3D%223%22%20y%3D%227%22%20width%3D%2280%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22%23aebec4%22%2F%3E%3Ccircle%20cx%3D%2223%22%20cy%3D%2221%22%20r%3D%2215%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M9%2021a14%2014%200%200%201%2028%200Z%22%20fill%3D%22%23a5251d%22%2F%3E%3Cpath%20d%3D%22M8%2021h30%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Ccircle%20cx%3D%2223%22%20cy%3D%2221%22%20r%3D%224.2%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
--atlas-switch-on:url("data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2286%22%20height%3D%2242%22%20viewBox%3D%220%200%2086%2042%22%3E%3Crect%20x%3D%223%22%20y%3D%227%22%20width%3D%2280%22%20height%3D%2228%22%20rx%3D%2214%22%20fill%3D%22%23a5251d%22%2F%3E%3Ccircle%20cx%3D%2263%22%20cy%3D%2221%22%20r%3D%2215%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M49%2021a14%2014%200%200%201%2028%200Z%22%20fill%3D%22%23a5251d%22%2F%3E%3Cpath%20d%3D%22M48%2021h30%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3Ccircle%20cx%3D%2263%22%20cy%3D%2221%22%20r%3D%224.2%22%20fill%3D%22%23fff%22%20stroke%3D%22%23202329%22%20stroke-width%3D%223%22%2F%3E%3C%2Fsvg%3E");
}
/* Tavern stage surfaces. The printed frame belongs to the card across host modes. */
.kanto-scene-hud,.kanto-workspace,.kanto-settings-card {
  --atlas-paper:#f1f1f2;--atlas-leaf:#fafafa;--atlas-ink:#202329;--atlas-muted:#51535a;
  --atlas-rule:#85858b;--atlas-red:#a5251d;--atlas-serif:"Microsoft YaHei UI","Microsoft YaHei",system-ui,sans-serif;
  --atlas-grain:none;
  --hud-paper:var(--atlas-paper);--hud-border:var(--atlas-rule);--hud-gold:var(--atlas-red);--hud-muted:var(--atlas-muted);
}
.kanto-scene-hud .kanto-scene-stack{width:min(940px,calc(100% - 64px));gap:12px}
.kanto-scene-hud .kanto-scene-stack>.kanto-reading-window {
  padding:16px clamp(22px,3vw,40px) 20px;gap:8px 0;border:1px solid #85858b;border-left:5px solid var(--atlas-red);border-radius:0;
  color:var(--atlas-ink);background-color:var(--atlas-leaf);background-image:var(--atlas-grain);background-size:4px 4px;
  box-shadow:0 3px 0 -1px #b2c9df,0 5px 0 -2px #556d86,0 10px 26px #16221f35;
}
.kanto-scene-hud .kanto-reading-head{gap:12px}
.kanto-scene-hud .kanto-reading-head:after{content:"";height:1px;background:var(--atlas-rule);flex:1}
.kanto-scene-hud .kanto-reading-head strong{padding:3px 10px 4px;background:var(--atlas-red);color:#ffffff;border:0;letter-spacing:.12em;font:700 14px/1.2 var(--atlas-serif);rotate:-2deg}
.kanto-scene-hud .kanto-reading-head h2{color:#51535a;letter-spacing:.08em;font:550 12px/1.5 var(--atlas-serif);padding:0;margin:0;border:0}
.kanto-scene-hud .kanto-reading-window .kanto-scene-dialogue p{font:550 clamp(17px,1.6vw,22px)/1.67 var(--atlas-serif);letter-spacing:.025em}
.kanto-scene-hud .kanto-reading-window .kanto-reading-next{color:var(--atlas-red);background:none}
.kanto-scene-hud .kanto-reading-window .kanto-scene-award{border-color:var(--atlas-rule);color:var(--atlas-ink)}
.kanto-scene-hud .kanto-scene-award>strong{font:700 13px/1.4 var(--atlas-serif);padding:2px 6px;rotate:-3deg;border:3px double var(--atlas-red);color:var(--atlas-red)}
.kanto-scene-hud .kanto-scene-award small{color:var(--atlas-muted)}
.kanto-scene-hud .kanto-scene-stack>.kanto-field-controls {
  align-self:flex-end;width:min(440px,100%);padding:6px 14px;color:var(--atlas-ink);background:var(--atlas-paper);
  border:1px solid #85858b;border-top:3px solid var(--atlas-ink);border-radius:0;box-shadow:3px 3px 0 #30453b3b;
}
.kanto-scene-hud .kanto-field-controls .kanto-scene-actions{display:grid;grid-template-columns:1fr;gap:0}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice+.kanto-scene-choice{border-top:1px solid var(--atlas-rule)}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button{width:100%;min-height:44px;padding:6px 2px;gap:9px;border:0;background:transparent;color:var(--atlas-ink);font:650 15px/1.5 var(--atlas-serif);border-radius:0}
.kanto-scene-hud .kanto-scene-choice button::before{content:attr(data-kanto-choice);flex:none;display:grid;place-items:center;transform:none;width:22px;height:22px;border:1px solid #8aacc9;border-radius:50%;font:italic 14px/1 Georgia,serif;color:var(--atlas-red);margin:0}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:is(:hover,:focus-visible):not(:disabled){color:var(--atlas-red);background:#e2f1ff}
.kanto-scene-hud .kanto-field-controls :is(summary,p,small){color:var(--atlas-muted)}
.kanto-scene-hud .kanto-field-controls .kanto-field-response input{color:var(--atlas-ink);background:var(--atlas-leaf);border-color:var(--atlas-rule)}
.kanto-scene-hud .kanto-field-controls .kanto-field-response input::placeholder{color:var(--atlas-muted)}
.kanto-scene-hud .kanto-menu>.kanto-menu-toggle,.kanto-scene-hud[data-kanto-passive] .kanto-scene-nav button{
  border:1px solid #6c8aa9;border-left:4px solid var(--atlas-red);border-radius:0;color:var(--atlas-ink);background:var(--atlas-leaf);
  box-shadow:2px 2px 0 #3b3d3138;min-height:44px;font:700 14px var(--atlas-serif)
}
.kanto-scene-hud .kanto-menu>.kanto-menu-toggle:before{content:"";width:13px;height:9px;border-block:1px solid currentColor;background:linear-gradient(currentColor,currentColor) center/100% 1px no-repeat}
.kanto-scene-hud .kanto-menu .kanto-menu-content{padding:12px 16px;gap:0 10px;border:1px solid #85858b;border-top:4px solid var(--atlas-ink);border-radius:0;background:var(--atlas-paper);color:var(--atlas-ink);box-shadow:4px 4px 0 #333a3038}
.kanto-scene-hud .kanto-menu .kanto-menu-content>strong{color:var(--atlas-red);font:760 21px/1.6 var(--atlas-serif);padding:0 0 5px;border-color:var(--atlas-rule)}
.kanto-scene-hud .kanto-menu .kanto-menu-content>button{min-height:44px;justify-content:start;padding:7px 3px;background:none;color:var(--atlas-ink);border:0;border-bottom:1px solid var(--atlas-rule);border-radius:0;box-shadow:none}
.kanto-scene-hud .kanto-menu .kanto-menu-content :is(p,details){color:var(--atlas-muted)}
.kanto-scene-hud .kanto-menu .kanto-menu-content>button:hover{color:var(--atlas-red);background:#e4f2ff}
.kanto-scene-hud[data-kanto-menu-layer]{--drawer-paper:var(--atlas-paper);--drawer-ink:var(--atlas-ink);--drawer-border:var(--atlas-rule)}
.kanto-scene-hud[data-kanto-menu-layer] :is(.kanto-stage-drawer,.kanto-scene-panel:not([data-dialogue]),.kanto-settings-card),.kanto-scene-hud .kanto-scene-panel:not(.kanto-reading-window,.kanto-field-controls),.kanto-workspace.kanto-workspace{
  border:1px solid #85858b;border-block-start:4px solid var(--atlas-ink);border-radius:0;background:var(--atlas-paper);color:var(--atlas-ink);box-shadow:3px 4px 0 #3b403655;
}
.kanto-scene-hud .kanto-scene-panel:not(.kanto-reading-window) :is(h2,h3),.kanto-settings-card.kanto-settings-card h2{font-family:var(--atlas-serif);color:var(--atlas-ink)}
.kanto-scene-hud .kanto-settings-card.kanto-settings-card{background:var(--atlas-paper);color:var(--atlas-ink)}
.kanto-scene-hud .kanto-settings-card :is(label,p,small,summary){color:var(--atlas-ink)}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{width:min(550px,calc(100% - 24px));max-height:40%;padding:12px 16px 8px}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] h2{color:var(--atlas-red);border-bottom:1px solid var(--atlas-rule);font:750 21px/1.5 var(--atlas-serif)}
.kanto-scene-hud [data-starter-picker] .kanto-starter{display:grid;justify-items:center;align-content:end;gap:2px;width:100%;padding:6px 3px;color:var(--atlas-ink);background:var(--atlas-leaf);border:0;border-bottom:2px solid var(--atlas-rule);border-radius:0;font:700 15px/1.4 var(--atlas-serif)}
.kanto-scene-hud [data-starter-picker] .kanto-starter img{height:clamp(48px,9vh,88px);width:100%;object-fit:contain;image-rendering:auto}
.kanto-scene-hud [data-starter-picker] .kanto-starter:is(:hover,:focus-visible){background:#e2f1ff!important;color:var(--atlas-red);border-color:var(--atlas-red)}
.kanto-scene-hud [data-starter-picker] :is(summary,details p){color:var(--atlas-muted);min-height:32px}
.kanto-scene-hud .kanto-scene-panel:not(.kanto-field-controls) :is(.kanto-action,.kanto-scene-actions button:not(.kanto-starter),select,input,textarea),.kanto-scene-hud .kanto-settings-card :is(select,button){
  border:1px solid var(--atlas-rule);background:var(--atlas-leaf);color:var(--atlas-ink);border-radius:2px;box-shadow:none;
}
.kanto-scene-hud .kanto-scene-panel[data-quest-journal] .kanto-quest-card{border:0;border-block-end:1px dashed var(--atlas-rule);border-radius:0;background:var(--atlas-leaf);box-shadow:none}
.kanto-workspace .kanto-workspace-header{background:var(--atlas-ink);color:var(--atlas-paper);border:0}
.kanto-workspace .kanto-workspace-header button{background:transparent;color:var(--atlas-leaf);border-radius:1px}
.kanto-workspace .kanto-workspace-header button[aria-current=page]{background:var(--atlas-paper);border-color:var(--atlas-paper);color:var(--atlas-ink)}
.kanto-workspace .kanto-workspace-page,.kanto-workspace:where(:not(.kanto-stage-fullscreen)) .kanto-companion-panel{background:var(--atlas-paper);color:var(--atlas-ink)}
.kanto-workspace:where(:not(.kanto-stage-fullscreen)) .kanto-companion-panel :is(h2,h3,strong){font-family:var(--atlas-serif)}
.kanto-workspace:where(:not(.kanto-stage-fullscreen)) :is(.kanto-companion-member,.kanto-companion-panel button){border-radius:2px;box-shadow:none}
.kanto-workspace .kanto-companion-member[aria-pressed=true]{border-color:var(--atlas-red);background:var(--atlas-leaf);color:var(--atlas-ink)}
.kanto-scene-hud :is(button,summary,input,textarea,select):focus-visible{outline:2px solid #a5251d;outline-offset:2px}
@media(max-width:650px){
  .kanto-scene-hud .kanto-scene-stack{width:calc(100% - 24px);bottom:max(14px,env(safe-area-inset-bottom))}
  .kanto-scene-hud .kanto-scene-stack>.kanto-reading-window{padding:11px 15px 13px}
  .kanto-scene-hud .kanto-reading-head strong{font-size:13px}
  .kanto-scene-hud .kanto-reading-window .kanto-scene-dialogue p{font-size:17px}
  .kanto-scene-hud .kanto-scene-stack>.kanto-field-controls{position:fixed;inset:112px 12px auto auto;width:min(308px,calc(100% - 38px));max-height:35dvh;overflow:auto}
  .kanto-scene-hud .kanto-dock-portrait:not(.is-pokemon){width:50%;max-width:52%;height:55%}
}
@media(max-height:520px){.kanto-scene-hud .kanto-scene-stack>.kanto-field-controls{position:relative;inset:auto;max-height:25vh}}
@media(prefers-reduced-motion:no-preference){
  .kanto-scene-hud:not([data-kanto-reduced]) .kanto-scene-award>strong{animation:kanto-ink-seal .36s cubic-bezier(.22,.76,.2,1) both}
  @keyframes kanto-ink-seal{from{opacity:0;transform:scale(1.3) rotate(-8deg)}to{opacity:1;transform:none}}
}/* The cards use the skin's actual engraved plates, including in the fallback stage. */
.kanto-scene-hud .kanto-scene-stack>.kanto-reading-window,.kanto-stage-shell .kanto-theater .kanto-theater-box{
  border:1px solid #7796b5;border-radius:0;background:var(--page-stock,#f5f9ff);
  border-image:var(--atlas-reading) 24 60 fill / 16px 38px / 0 stretch;
  padding-inline:clamp(24px,3vw,44px);padding-block:15px 20px;
}
.kanto-scene-hud .kanto-reading-head strong,.kanto-stage-shell .kanto-theater-box .kanto-theater-name{
  background:#162b45;border:0;border-image:var(--atlas-name) 0 28 fill / 0 17px / 0 stretch;color:#ffffff;
  padding:5px 21px;font-family:var(--atlas-serif);rotate:0deg
}
.kanto-scene-hud:where(:not(.kanto-integrated-stage *)) .kanto-scene-stack>.kanto-field-controls:has(.kanto-scene-choice):not(:has(details,input,figure)){
  background:none;border:0;padding:0;box-shadow:none;overflow:auto
}
.kanto-scene-hud .kanto-field-controls:has(.kanto-scene-choice) .kanto-scene-actions{gap:5px}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice+.kanto-scene-choice{border:0}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button{
  background:#162b45;border:0;color:#ffffff;border-image:var(--atlas-option) 10 56 fill / 8px 36px / 0 stretch;
  padding:8px 38px 8px 10px;gap:10px;min-height:46px
}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button::before{border:0;border-radius:0;color:#325a85;font:italic 16px Georgia,serif;width:17px}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:is(:hover,:focus-visible):not(:disabled){border-image-source:var(--atlas-option-on);background:#193854;color:#ffffff}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:disabled{border-image-source:var(--atlas-option-off);opacity:.8}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:focus-visible{outline-offset:-3px;outline-color:#a5251d}
.kanto-scene-hud .kanto-menu .kanto-menu-content,.kanto-scene-hud[data-kanto-menu-layer] .kanto-settings-card,.kanto-settings-card.kanto-settings-card,.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{
  border-image:var(--atlas-frame) 58 fill / 22px / 0 stretch;border-radius:0
}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{padding:13px 21px 10px}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] .kanto-starter{background:transparent;border:0;border-bottom:1px solid #adc4dc}
.kanto-scene-hud .kanto-menu .kanto-menu-content>strong,.kanto-scene-hud .kanto-menu .kanto-menu-content>p{display:flex;align-items:center}
.kanto-scene-hud .kanto-menu .kanto-menu-content>strong:before,.kanto-settings-card header h2:before{content:"";width:30px;height:30px;flex:none;margin-right:8px;background:var(--atlas-crest) center/contain no-repeat}
.kanto-settings-card.kanto-settings-card{padding:17px 20px;color:#162b45}
.kanto-settings-card.kanto-settings-card header h2{display:flex;align-items:center;color:#162b45;font:750 21px/1.35 var(--atlas-serif)}
.kanto-settings-card .kanto-settings-nav{display:flex;gap:0;margin:8px 0 10px;border-block:1px solid #85858b}
.kanto-settings-card .kanto-settings-nav button{flex:1;min-height:39px;background:transparent;color:#274660;border:0;border-radius:0;font:650 14px var(--atlas-serif)}
.kanto-settings-card .kanto-settings-nav button[aria-pressed=true]{background:#162b45;color:#ffffff;border-image:var(--atlas-name) 6 28 fill / 4px 12px}
.kanto-settings-card.kanto-settings-card .kanto-setting-row{border-color:#aac0d6;padding:7px 0;font-family:var(--atlas-serif);font-size:15px}
.kanto-settings-card.kanto-settings-card input[type=checkbox]{appearance:none;width:41px;height:22px;border:0;border-radius:0;box-shadow:none;background:var(--atlas-switch) center/contain no-repeat}
.kanto-settings-card.kanto-settings-card input[type=checkbox]:before{display:none}
.kanto-settings-card.kanto-settings-card input[type=checkbox]:checked{background-image:var(--atlas-switch-on)}
.kanto-settings-card.kanto-settings-card select{background:#f5f9ff;color:#202329;border:1px solid #85858b;border-radius:1px;min-height:38px}
.kanto-stage-shell :is(.kanto-theater-box,.kanto-stage-dock,.kanto-native-toolbar){--atlas-serif:"Noto Serif SC",SimSun,serif;font-family:var(--atlas-serif)}
.kanto-stage-shell .kanto-theater .kanto-theater-text{color:#202329;text-shadow:none;font-family:"Noto Serif SC",SimSun,serif}
.kanto-stage-shell.is-embedded .kanto-native-toolbar,.kanto-stage-shell .kanto-stage-dock .kanto-action,.kanto-stage-shell .kanto-stage-starters .kanto-starter{border-radius:1px;color:#202329;border:1px solid #9bb4ce;background:#edf5ff}
.kanto-puzzle-sheet{margin:4px 0 10px}.kanto-puzzle-sheet svg{display:block;width:100%;max-height:clamp(110px,24vh,225px)}
.kanto-puzzle-sheet figcaption{font-size:12px;line-height:1.45;margin-top:4px;color:#49584c}
@media(max-width:650px){.kanto-scene-hud .kanto-reading-head{gap:7px}.kanto-scene-hud .kanto-scene-stack>.kanto-reading-window{padding:13px 18px 16px}}
@media(forced-colors:active){.kanto-settings-card.kanto-settings-card input[type=checkbox]{appearance:auto}}

.kanto-scene-hud[data-kanto-menu-layer] .kanto-settings-card.kanto-settings-card,.kanto-scene-hud[data-kanto-menu-layer] .kanto-menu .kanto-menu-content{border-image:var(--atlas-frame) 58 fill / 22px / 0 stretch}
.kanto-scene-hud .kanto-reading-window::after{content:"";position:absolute;right:14px;bottom:8px;width:65px;height:65px;background:var(--atlas-crest) center/contain no-repeat;opacity:.055;pointer-events:none}

.kanto-scene-hud [data-starter-id]{--species-ink:#507450;--species-wash:#c2d1a6}
.kanto-scene-hud [data-starter-id="4"]{--species-ink:#9a4534;--species-wash:#e6af87}
.kanto-scene-hud [data-starter-id="7"]{--species-ink:#3d6778;--species-wash:#adcccf}
.kanto-scene-hud :is(.kanto-scene-panel,.kanto-field-controls) [data-starter-id] .kanto-starter{
 position:relative;isolation:isolate;display:grid;justify-items:center;gap:3px;width:100%;overflow:hidden;
 border:0;border-top:3px solid var(--species-ink);border-bottom:1px solid var(--species-ink);border-radius:0;
 padding:4px 3px 7px;background:#f2f8ff;color:#202329;font:700 clamp(14px,1.6vw,20px)/1.3 var(--atlas-serif)}
.kanto-scene-hud [data-starter-id] .kanto-starter:before{content:"";position:absolute;z-index:-1;inset:22% 8% 19%;width:auto;height:auto;border:0;border-radius:50%;margin:0;background:radial-gradient(circle closest-side,var(--species-wash) 94%,transparent 95%);opacity:.8;transform:none}
.kanto-scene-hud [data-starter-id] .kanto-dex-number{justify-self:start;margin-left:4px;font:650 10px/1.4 Consolas,monospace;color:var(--species-ink);letter-spacing:.05em}
.kanto-scene-hud [data-starter-id] .kanto-starter img{width:100%;height:clamp(60px,10vh,108px);object-fit:contain;filter:drop-shadow(1px 2px 0 #6b523633)}
.kanto-scene-hud [data-starter-id] .kanto-starter:is(:hover,:focus-visible){outline:2px solid var(--species-ink);outline-offset:-2px}
.kanto-scene-hud [data-starter-id] details summary{color:var(--species-ink);font-size:12px}

.kanto-scene-hud,.kanto-settings-card,.kanto-stage-shell,.kanto-workspace{--atlas-paper:#fafafa;--atlas-leaf:#fff;--atlas-ink:#243649;--atlas-muted:#4d616c;--atlas-rule:#9eb4c0;--atlas-red:#b82d47;--atlas-serif:"Microsoft YaHei UI","Microsoft YaHei",system-ui,sans-serif}
.kanto-scene-hud .kanto-reading-window::after{display:none}
.kanto-scene-hud .kanto-reading-window .kanto-scene-dialogue p{font:550 clamp(16px,1.5vw,21px)/1.55 var(--atlas-serif);color:#243648;letter-spacing:.012em}
.kanto-scene-hud .kanto-reading-head strong{rotate:0;background:#263d53;color:#fff;border-radius:4px 12px 4px 4px;padding:4px 10px}
.kanto-scene-hud .kanto-reading-head h2{color:#526e81;letter-spacing:0}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button{color:#23394b;line-height:1.35;background:#fafafa}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button::before{color:#3c6177;border:0;font:700 13px/1 var(--atlas-serif)}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button:is(:focus-visible,:hover){color:white;background:#202329}
.kanto-scene-hud .kanto-menu .kanto-menu-content>strong,.kanto-settings-card.kanto-settings-card header h2{color:#23384b;font-family:var(--atlas-serif)}
.kanto-scene-hud .kanto-settings-card .kanto-settings-nav button[aria-pressed=true]{color:white;background:#253d53}
.kanto-settings-card.kanto-settings-card .kanto-setting-row,.kanto-settings-card.kanto-settings-card select{color:#263b4a;font-family:var(--atlas-serif)}
.kanto-scene-hud .kanto-menu .kanto-menu-content,.kanto-scene-hud .kanto-settings-card.kanto-settings-card{background-color:#f5f8fa}
.kanto-scene-hud .kanto-menu>.kanto-menu-toggle,.kanto-scene-hud[data-kanto-passive] .kanto-scene-nav button{background:#f1f7ff;border:1px solid #728c9c;border-left:4px solid #bd3551;border-radius:4px 12px 4px 4px;color:#24394b}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] .kanto-starter{background:#edf5fd}

/* League travel menu, partner selection, and the in-stage settings sheet. */
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content,
.kanto-scene-hud[data-kanto-menu-layer] .kanto-settings-card.kanto-settings-card,
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] {
  background:#f8faf8;color:#213346;border:1px solid #b0bdc4;border-image:none;
  border-radius:3px 17px 4px 4px;box-shadow:0 4px 0 #192d4252;
}
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content {width:min(355px,calc(100vw - 32px));padding:11px;gap:5px}
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content>strong,
.kanto-scene-hud .kanto-settings-card.kanto-settings-card header,
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] h2 {
  margin:0 0 6px;padding:7px 12px;border:0;border-left:6px solid #f6ba58;
  color:#fff;background:linear-gradient(113deg,#b82d49 0 72%,#ca3b55 72%);font-weight:800;
}
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content>strong::before,
.kanto-scene-hud .kanto-settings-card.kanto-settings-card header h2::before {display:none}
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content>button {
  padding:8px 12px;gap:10px;background:white;border:1px solid #c7d2d7;border-radius:3px 10px 3px 3px;color:#23364b;
}
.kanto-scene-hud .kanto-scene-nav.kanto-menu .kanto-menu-content>button:is(:hover,:focus-visible) {background:#26394b;color:white}
.kanto-scene-hud .kanto-menu-content .kanto-menu-icon {width:24px;height:24px;flex:none}
.kanto-scene-hud .kanto-settings-card.kanto-settings-card header h2 {color:white;margin:0}
.kanto-scene-hud .kanto-settings-card .kanto-settings-nav {border:0;border-bottom:2px solid #c1cdd2;gap:4px}
.kanto-scene-hud .kanto-settings-card .kanto-settings-nav button {background:#e9eef0;color:#24384a;border-radius:4px 8px 0 0}
.kanto-scene-hud .kanto-settings-card .kanto-settings-nav button[aria-pressed=true] {background:#a5251d;border-image:none;color:white}
.kanto-scene-hud .kanto-settings-card.kanto-settings-card .kanto-setting-row {min-height:44px;padding-inline:7px;border-color:#d9e0e3}
.kanto-scene-hud .kanto-settings-card.kanto-settings-card select {background:#fff;color:#21364a;border:1px solid #9fb1ba;border-radius:3px}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{width:min(750px,calc(100% - 28px));padding:10px;max-height:55%;overflow-y:auto}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] h2{font-size:clamp(16px,2vw,24px)}
.kanto-scene-hud [data-starter-id]{--species-ink:#296254;--species-wash:#c8e8cf}
.kanto-scene-hud [data-starter-id="4"]{--species-ink:#983e30;--species-wash:#f7d4b9}
.kanto-scene-hud [data-starter-id="7"]{--species-ink:#305d85;--species-wash:#c8e2f1}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter{
  background:linear-gradient(112deg,#fff 0 42%,var(--species-wash) 42% 96%,#fff 96%);
  padding:5px 7px 9px;border:1px solid #b9c6cb;border-top:4px solid var(--species-ink);border-radius:3px 11px 3px 3px;
}
.kanto-scene-hud .kanto-scene-panel [data-starter-id] .kanto-starter:before{display:none}
.kanto-scene-hud .kanto-scene-panel [data-starter-id] .kanto-starter img{height:clamp(70px,14vh,142px)}
.kanto-scene-hud .kanto-scene-panel [data-starter-id] .kanto-dex-number{font-size:11px;font-variant-numeric:tabular-nums}
.kanto-scene-hud [data-starter-id] .starter-type{font-size:11px;background:var(--species-ink);color:white;border-radius:10px;padding:2px 9px;font-weight:650}
.kanto-scene-hud .kanto-scene-panel [data-starter-id] summary{min-height:30px;line-height:30px}
@media(max-width:640px){.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{padding:6px}.kanto-scene-hud .kanto-scene-panel [data-starter-id] .kanto-starter img{height:clamp(52px,9vh,80px)}}

.kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter {
  grid-template-columns:minmax(0,1fr);grid-auto-flow:row;justify-items:center;
}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter > * {grid-column:1;grid-row:auto}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter img{justify-self:center}
.kanto-scene-hud .kanto-settings-card.kanto-settings-card header h2 {color:#fff}
@media(min-width:900px){
  .kanto-scene-hud[data-kanto-menu-layer] .kanto-workspace.kanto-stage-drawer {
    left:auto;right:clamp(16px,3vw,52px);top:clamp(16px,4vh,52px);bottom:27%;
    width:min(1160px,calc(100% - 8vw));max-width:none;max-height:none;
    padding:0;border:1px solid #92a3af;border-radius:3px 16px 4px 4px;
    overflow:hidden;box-shadow:0 8px 24px #16283d38;
  }
  .kanto-scene-hud .kanto-stage-drawer .kanto-workspace-header {
    min-height:48px;padding:4px 16px;background:#203347;border:0;border-top:4px solid #c33250;
  }
  .kanto-scene-hud .kanto-stage-drawer .kanto-workspace-header button {font-size:15px;min-height:36px;padding-inline:16px}
  .kanto-scene-hud .kanto-stage-drawer .kanto-workspace-header button[aria-current=page] {color:#203347;background:#fff;border-bottom:3px solid #c83b53}
  .kanto-workspace.kanto-stage-drawer .kanto-companion-panel:not(.is-pc){
    background:linear-gradient(111deg,#c73750 0 23%,#eec6ca 23% 24.5%,#f0f4f3 24.5%);
    grid-template-columns:minmax(200px,24%) minmax(0,1fr);
  }
  .kanto-workspace.kanto-stage-drawer .kanto-companion-panel .kanto-companion-sheet {background:#fff;border:0}
}

/* The two standing trainers flank the selection area at one-quarter and three-quarters of the stage. */
@media(min-width:760px){
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker]{
    width:clamp(255px,min(36vw,calc(50vw - 20vh)),610px);
  }
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter img{
    height:clamp(65px,11vh,114px);
  }
}

@media(max-width:759px) and (orientation:portrait){
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker]{bottom:calc(21% + 22px);padding:4px;max-height:31%}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] h2{font-size:15px;line-height:1.25;padding:2px 8px;margin:0 0 3px}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter{
    grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"number type" "art art" "name name";
    gap:1px;padding:3px 4px;font-size:14px;line-height:1.2;
  }
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] .kanto-starter>.kanto-dex-number{grid-area:number;margin:0;font-size:9px}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] .kanto-starter>.starter-type{grid-area:type;padding:1px 5px;font-size:9px}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] .kanto-starter>img{grid-area:art;height:clamp(28px,3.7vh,38px)}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] .kanto-starter>span{grid-area:name}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] details{margin:0}
  .kanto-scene-hud .kanto-scene-panel[data-starter-picker] [data-starter-id] details summary{min-height:26px;line-height:26px}
}

.fork-gal-stage:has([data-kanto-opening],.kanto-journal-heading) :is(.fork-gal-box,.fork-gal-controls,.fork-stage-skin-buttons,.fork-gal-choices){visibility:hidden!important;pointer-events:none!important}
.fork-gal-stage:has([data-kanto-opening]) .kanto-scene-stack{
  bottom:max(16px,env(safe-area-inset-bottom));width:min(900px,calc(100% - 32px));max-height:48%;
}
.kanto-scene-hud[data-kanto-opening] .kanto-scene-stack>.kanto-reading-window{
  max-height:min(48dvh,410px);min-height:0;padding:12px 16px;gap:4px 8px;
  overflow:auto;overscroll-behavior:contain;border-top:3px solid #b73250;
}
.kanto-scene-hud .kanto-opening-choices,.kanto-scene-hud[data-kanto-opening] .kanto-naming-form,
.kanto-scene-hud .kanto-opening-actions{grid-column:1/-1;min-width:0}
.kanto-opening-choices h2{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%)}
.kanto-opening-choices .kanto-scene-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.kanto-scene-hud .kanto-opening-choices [data-starter-id] .kanto-starter{
  grid-template-columns:minmax(0,1fr);padding:4px 4px 6px;gap:2px;
  background:linear-gradient(115deg,#fff 40%,var(--species-wash) 40%);
}
.kanto-scene-hud .kanto-opening-choices [data-starter-id] .kanto-starter::before{display:none}
.kanto-scene-hud .kanto-opening-choices .kanto-starter img{height:clamp(30px,8vh,69px)}
.kanto-scene-hud .kanto-opening-choices details{margin:2px 0 0;color:#243649}
.kanto-scene-hud .kanto-opening-choices details summary{min-height:26px;line-height:26px;font-size:12px}
.kanto-scene-hud .kanto-opening-choices details p{color:#243649}
.kanto-scene-hud .kanto-opening-status{grid-column:1/-1;color:#425973}
.kanto-scene-hud .kanto-opening-actions h2:empty{display:none}
.kanto-scene-hud[data-kanto-opening] .kanto-dock-portrait{bottom:39%;height:48%}
@media(max-width:650px){
  .fork-gal-stage:has([data-kanto-opening]) .kanto-scene-stack{width:calc(100% - 16px);bottom:max(8px,env(safe-area-inset-bottom))}
  .kanto-scene-hud[data-kanto-opening] .kanto-scene-stack>.kanto-reading-window{padding:8px;max-height:46dvh}
  .kanto-scene-hud[data-kanto-opening] .kanto-reading-window .kanto-scene-dialogue p{font-size:14px;line-height:1.4}
  .kanto-scene-hud .kanto-opening-choices .kanto-starter img{height:clamp(27px,6vh,50px)}
}

.kanto-reading-window,.kanto-scene-tap{touch-action:manipulation}

.kanto-scene-hud [data-quest-journal] .kanto-journal-heading{display:flex;align-items:baseline;justify-content:space-between;gap:1rem;border-bottom:2px solid #233c52;padding-bottom:.45rem}
.kanto-journal-heading span{color:#405971;font-size:.85rem}
.kanto-scene-hud .kanto-scene-panel[data-quest-journal] .kanto-quest-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:10px;align-items:start}
.kanto-scene-hud .kanto-scene-panel[data-quest-journal] .kanto-quest-card{display:grid;gap:.45rem;background:#ffffff;border:1px solid #a3b5ba;border-inline-start:4px solid #397184;border-radius:5px;padding:12px 15px;color:#21384c}
.kanto-quest-card>header small{color:#435e6e;font-weight:650}
.kanto-quest-card h3,.kanto-quest-card p,.kanto-quest-memory blockquote{margin:0}
.kanto-quest-memory{border-block:1px solid #c5d2d1;padding-block:.4rem}
.kanto-quest-memory summary{cursor:pointer;color:#294e66;font-weight:650}
.kanto-quest-memory section{padding:.45rem 0}
.kanto-quest-memory blockquote{padding:.2rem .7rem;border-left:2px solid #9db8c2;color:#395970}
.kanto-scene-hud [data-quest-journal] :is(button,summary):focus-visible{outline:3px solid #066477;outline-offset:2px}

.kanto-stage-light,.kanto-gift-light,.kanto-curtain-call{position:absolute;pointer-events:none}
.kanto-stage-light{inset:0;z-index:0;overflow:hidden}
.kanto-stage-light::after{content:"";position:absolute;inset:0;animation:kanto-light-arrives .7s ease-out both}
.kanto-stage-light.is-laboratory::after{background:linear-gradient(121deg,transparent 29%,#eaf3ff12 37%,transparent 46%)}
.kanto-stage-light.is-challenge::after{background:linear-gradient(118deg,#18223f62,transparent 40%,#fece805c 67%,transparent 74%);animation:kanto-crosslight .85s ease-out both}
.kanto-stage-light.is-shiny::after{background:radial-gradient(ellipse at 56% 49%,#ffe9a980,transparent 37%);animation:kanto-crosslight .95s ease-out both}
.kanto-stage-light.is-evidence::after{background:radial-gradient(ellipse at 63% 45%,#fff4bd55,transparent 28%),linear-gradient(0deg,#1027352b,transparent 52%)}
@keyframes kanto-light-arrives{from{opacity:0}to{opacity:1}}
@keyframes kanto-crosslight{from{transform:translateX(-10%);opacity:0}65%{opacity:1}to{transform:none;opacity:.52}}
.kanto-gift-light{z-index:1;inset:0;display:grid;place-items:start center;padding-top:clamp(80px,22vh,210px);background:radial-gradient(ellipse at 50% 33%,#ffeeb851,transparent 33%)}
.kanto-gift-light>div{width:clamp(74px,10vw,118px);aspect-ratio:1;display:grid;place-items:center;border:1px solid #f9e1a5;border-radius:50%;background:radial-gradient(circle,#fff1bc,#b88948a8 60%,#514738ac 72%);outline:1px solid #fff1c37d;outline-offset:6px;box-shadow:0 5px 24px #412b1040;animation:kanto-hand-over .62s cubic-bezier(.18,.78,.18,1) both}
.kanto-gift-light img{width:65%;height:65%;object-fit:contain;image-rendering:pixelated}
@keyframes kanto-hand-over{from{transform:translate(-32px,16px) rotate(-15deg) scale(.72);opacity:.15}to{transform:none;opacity:1}}
.kanto-curtain-call{z-index:1;inset:0;box-sizing:border-box;text-align:center;padding:clamp(35px,7vh,95px) 3vw 0;color:#fff3cf;background:radial-gradient(ellipse at 50% 76%,#2a6a69 0,transparent 57%),repeating-conic-gradient(from -23deg at 50% -25%,#ffffff05 0deg 7deg,transparent 7deg 16deg),linear-gradient(135deg,#101f32,#194449 60%,#182331);overflow:hidden}
.kanto-curtain-call::before{content:"";position:absolute;inset:3% 2%;border:1px solid #e4c88466;outline:1px solid #ebd3972b;outline-offset:5px}
.kanto-hall-venue{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:.22;mask-image:linear-gradient(180deg,transparent,#000 28%,#000 75%,transparent)}
.kanto-curtain-call[data-honor=tournament]{background:radial-gradient(ellipse at 50% 67%,#8b6441,transparent 60%),linear-gradient(135deg,#2c1f34,#553342 63%,#202736)}
.kanto-curtain-call header{position:relative;display:grid;gap:4px}
.kanto-curtain-call h2{margin:0;color:#fff0bd;font:700 clamp(25px,4vw,53px)/1.24 Georgia,"Songti SC","SimSun",serif;letter-spacing:.12em;text-shadow:0 2px 8px #0b1e23}
.kanto-curtain-call header small{font-size:clamp(12px,1.3vw,16px);color:#e4d8af}
.kanto-hall-team{position:relative;display:flex;justify-content:center;align-items:end;gap:clamp(4px,1.5vw,22px);max-width:1050px;margin:clamp(12px,9vh,94px) auto 0}
.kanto-hall-team figure{margin:0;min-width:0;flex:0 1 170px;position:relative;padding-bottom:.45rem;border-bottom:1px solid #ddb96f88}
.kanto-hall-team figure[data-focus]{border-color:#ffe095;background:radial-gradient(ellipse at 50% 69%,#ffd98755,transparent 70%)}
.kanto-hall-team img{width:100%;height:clamp(56px,19vh,174px);object-fit:contain;image-rendering:pixelated;filter:drop-shadow(0 5px 3px #07252b);animation:kanto-light-arrives .55s ease-out both}
.kanto-hall-team figcaption{display:grid;line-height:1.35;overflow-wrap:anywhere;font-size:clamp(12px,1.5vw,18px);color:#fff4db}
.kanto-hall-team figcaption small{font-size:.78em;color:#dfd0a8}
.kanto-scene-hud .kanto-hall-exit{align-self:end;background:#16363f;color:#fff4d5;border:1px solid #d9bc7f;border-radius:4px;padding:6px 12px;pointer-events:auto}
.kanto-journal-route{padding:.65rem 0;color:#244651}.kanto-route-ticks{display:flex;gap:4px;margin:.4rem 0;max-width:18rem}.kanto-route-ticks i{height:6px;flex:1;background:#cedad8}.kanto-route-ticks [data-won]{background:#377c79}
@media(max-width:600px){.kanto-curtain-call{padding-top:max(108px,15dvh)}.kanto-hall-team{display:grid;grid-template-columns:repeat(3,minmax(0,100px));align-items:end;gap:7px 10px;margin:clamp(12px,3vh,27px) auto}.kanto-hall-team figure:only-child{grid-column:2}.kanto-hall-team img{height:clamp(42px,10vh,88px)}.kanto-hall-team figcaption{font-size:12px}}
.kanto-scene-hud[data-kanto-reduced] :is(.kanto-gift-light>div,.kanto-hall-team img){animation:none}
.kanto-scene-hud[data-kanto-reduced] .kanto-stage-light::after{animation:none}
@media(prefers-reduced-motion:reduce){.kanto-stage-light::after,.kanto-gift-light>div,.kanto-hall-team img{animation:none}}


.kanto-scene-hud,.kanto-settings-card,.kanto-stage-shell,.kanto-workspace{--atlas-paper:#fff;--atlas-leaf:#fff;--atlas-ink:#191c24;--atlas-muted:#59616c;--atlas-rule:#c6ccd4;--atlas-red:#da3152;--atlas-grain:none;--drawer-paper:#fff;--drawer-border:#c6ccd4;--drawer-ink:#191c24}
.kanto-scene-hud .kanto-scene-stack>.kanto-reading-window{background:#fff;color:#191c24;border:1px solid #24272e;border-bottom:4px solid #191c24;border-radius:2px 16px 2px 2px;box-shadow:0 5px 20px #12182730}
.kanto-scene-hud .kanto-reading-head strong{color:#fff;background:#191b22;letter-spacing:0;border-radius:0;padding:5px 18px 5px 10px;clip-path:polygon(0 0,100% 0,calc(100% - 9px) 100%,0 100%)}
.kanto-scene-hud .kanto-reading-window .kanto-scene-dialogue p{color:#191c24}
.kanto-scene-hud .kanto-field-controls .kanto-scene-choice button,.kanto-scene-hud .kanto-scene-panel [data-starter-id] .kanto-starter{background-color:#fff;color:#1c2028}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker] h2,.kanto-scene-hud .kanto-menu .kanto-menu-content>strong,.kanto-scene-hud .kanto-settings-card.kanto-settings-card header{border-left:5px solid #e43653;background:#20232b;color:#fff}
.kanto-scene-hud :is(.kanto-scene-stack,.kanto-menu-content) button:focus-visible{outline:2px solid #c62749;outline-offset:1px}
`;
  const NATIVE_SCENE_HUD_CSS=`
.fork-gal-stage>.fork-gal-plugin-dock:has([data-kanto-input-owner]){z-index:11}
.fork-gal-stage:has(>.fork-gal-plugin-dock [data-kanto-input-owner])>:is(.fork-gal-topbar,.fork-stage-skin-buttons,.fork-widget-source-controls,.fork-gal-notices,.fork-gal-choices){visibility:hidden!important;pointer-events:none!important}
.kanto-stage-input-shield{position:absolute;inset:0;pointer-events:auto}

.kanto-prep-dock{position:absolute;top:128px;left:16px;width:min(380px,calc(50% - 32px));max-height:calc(74% - 128px);box-sizing:border-box;overflow:auto;overscroll-behavior:contain;pointer-events:auto;background:var(--hud-paper);border:1px solid var(--hud-border);border-radius:6px;padding:10px 14px;box-shadow:0 8px 24px #142c2945;z-index:2}.kanto-prep-dock summary{cursor:pointer;line-height:1.6;color:#203b55}.kanto-prep-dock p{line-height:1.6;margin:7px 0}.kanto-prep-special{color:#b4551d;font-size:12px}.kanto-prep-dock label{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:8px 0}.kanto-prep-dock select{max-width:65%;padding:5px;background:#f7fbff;color:#203b55;border:1px solid var(--hud-border);border-radius:8px}.kanto-prep-dock .kanto-battle-preview{border:0!important;padding:0!important}.kanto-prep-dock small{color:var(--hud-muted)}
@media(max-width:640px){.kanto-prep-dock{top:116px;left:8px;width:min(320px,calc(100% - 16px));max-height:calc(68% - 116px);padding:8px 12px;z-index:3}}
.kanto-scene-hud{position:absolute;inset:0;pointer-events:none;color:#203b55;font-family:system-ui,"Microsoft YaHei",sans-serif;font-size:14px;--hud-paper:var(--gal-skin-bg,#f7fbff);--hud-border:var(--gal-skin-border,#456783);--hud-gold:var(--gal-skin-accent,#a82235);--hud-muted:#45576a}
.kanto-scene-hud button,.kanto-scene-hud input,.kanto-scene-hud select,.kanto-scene-hud textarea{font:inherit}.kanto-scene-hud button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:38px;padding:7px 13px;border:1px solid #d2d2dc70;border-radius:6px;background:#f7fbff;color:#203b55;cursor:pointer;box-shadow:inset 0 1px #24242a15;transition:background .3s ease,border-color .3s ease,transform .3s ease}.kanto-scene-hud button:hover:not(:disabled){background:#dc346935;border-color:#dc3469b0;transform:translateY(-1px)}.kanto-scene-hud button:disabled{opacity:.43;cursor:default}.kanto-scene-hud button.is-primary{background:var(--hud-gold);border-color:var(--hud-gold);color:#fff;box-shadow:inset 0 1px #24242a80,0 3px 12px #1a302440;font-weight:700}.kanto-scene-hud button:focus-visible{outline:3px solid #c08e3a;outline-offset:3px}.kanto-menu-icon{width:17px;height:17px;flex:none;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.kanto-scene-nav{position:absolute;top:56px;right:16px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100% - 32px);pointer-events:auto;padding:7px;border:1px solid var(--hud-border);border-radius:8px;background:var(--hud-paper);box-shadow:0 5px 22px #132b2940;backdrop-filter:blur(12px)}.kanto-scene-nav strong{display:flex;align-items:center;gap:7px;align-self:center;padding:4px 10px 4px 6px;color:var(--hud-gold);font-weight:600}.kanto-scene-nav button[aria-current=page]{background:#203b55;border-color:#203b55;color:#fff}
.kanto-scene-panel{position:absolute;right:16px;top:128px;bottom:auto;max-height:calc(74% - 128px);width:min(380px,calc(100% - 32px));overflow:auto;overscroll-behavior:contain;pointer-events:auto;padding:18px;border:1px solid var(--hud-border);border-radius:8px;background:var(--hud-paper);box-shadow:0 12px 36px #142c2945,inset 0 1px #dc346920;backdrop-filter:blur(14px);box-sizing:border-box;scrollbar-color:#b7b7c280 transparent}.kanto-scene-panel h2{font-size:19px;letter-spacing:.05em;color:var(--hud-gold);margin:0 0 14px;padding-bottom:11px;border-bottom:1px solid #d2d2dc45}.kanto-scene-panel h3{font-size:14px;color:var(--hud-gold);margin:14px 0 8px}.kanto-scene-panel p{margin:8px 0;line-height:1.75}.kanto-scene-panel textarea{box-sizing:border-box;width:100%;min-height:100px;background:#f1f1f5;color:#203b55;border:1px solid var(--hud-border);border-radius:6px;padding:11px}.kanto-scene-panel select,.kanto-scene-panel input{max-width:100%;background:#f7fbff;color:#203b55;border:1px solid var(--hud-border);border-radius:5px;padding:7px}.kanto-scene-panel option{background:#f7fbff;color:#203b55}
.kanto-scene-actions{display:flex;gap:8px;flex-wrap:wrap}.kanto-scene-actions button{flex:1 1 42%;justify-content:flex-start;text-align:left}.kanto-scene-row{border-bottom:1px solid #d2d2dc35;padding:13px 0}.kanto-scene-row:first-child{padding-top:0}.kanto-scene-row:last-child{border-bottom:0}.kanto-scene-row img{width:58px;height:58px;object-fit:contain;image-rendering:pixelated;float:left;margin-right:12px;filter:drop-shadow(0 3px 4px #172e2980)}.kanto-scene-row strong{display:block;color:#203b55}.kanto-scene-row small{display:block;margin:5px 0 9px;color:var(--hud-muted)}.kanto-scene-row select{max-width:100%;margin:5px 0}.kanto-scene-row::after{content:'';display:block;clear:both}
.kanto-scene-status{position:absolute;top:128px;left:16px;right:16px;display:flex;justify-content:space-between;gap:16px;pointer-events:none}.kanto-scene-hp{min-width:150px;max-width:260px;padding:11px 15px;border:1px solid var(--hud-border);border-radius:6px;background:var(--hud-paper)}.kanto-scene-hp strong,.kanto-scene-hp small{display:block}.kanto-scene-hp small{color:var(--hud-muted);margin:4px 0}.kanto-scene-hp progress{width:100%;height:9px;accent-color:#b7b7c2}.kanto-scene-hud[data-mode=battle] .kanto-scene-panel{top:auto;max-height:42%;bottom:25%;width:min(400px,calc(100% - 32px))}.kanto-scene-message{white-space:pre-wrap}.kanto-scene-error{color:#b42b50}.kanto-scene-panel details{margin:10px 0}.kanto-scene-panel summary{cursor:pointer;color:#45576a}
@media(max-width:640px){.kanto-scene-nav{top:58px;right:8px;gap:4px;padding:5px;border-radius:6px}.kanto-scene-nav button{padding:6px 9px;min-height:34px}.kanto-scene-nav strong{display:none}.kanto-scene-panel{right:8px;top:116px;bottom:auto;max-height:calc(68% - 116px);width:min(320px,calc(100% - 16px));padding:14px;border-radius:6px}.kanto-scene-status{top:116px;left:8px;right:8px;gap:8px}.kanto-scene-hp{min-width:100px;padding:7px 9px;font-size:12px}.kanto-scene-hud[data-mode=battle] .kanto-scene-panel{bottom:31%;max-height:39%;width:min(320px,calc(100% - 16px))}}
@media(prefers-reduced-motion:reduce){.kanto-scene-hud button{transition:none}.kanto-scene-hud button:hover:not(:disabled){transform:none}}
.kanto-scene-panel[data-mythic] .kanto-mythic-objective{font-size:13px;color:var(--hud-muted);line-height:1.4;margin:0 0 9px}
@media(max-width:640px){
  .kanto-scene-nav{box-sizing:border-box;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none}
  .kanto-scene-nav button{flex:none;white-space:nowrap}
  .kanto-scene-panel[data-mythic]{top:108px;width:min(420px,calc(100% - 16px));max-height:min(150px,23%);padding:10px 12px;border-radius:6px}
  .kanto-scene-panel[data-mythic] h2{font-size:15px;letter-spacing:0;padding:0;border:0;margin:0 0 5px}
  .kanto-scene-panel[data-mythic] .kanto-scene-actions{gap:6px}
  .kanto-scene-panel[data-mythic] .kanto-scene-actions button{min-height:36px;padding:5px 9px;border-radius:5px;flex:0 1 auto;line-height:1.35}
}
.kanto-scene-hud .kanto-scene-tap{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;pointer-events:auto;cursor:pointer}
.kanto-scene-hud .kanto-scene-tap:hover:not(:disabled){background:transparent}
.kanto-scene-nav,.kanto-scene-panel{z-index:2}
.kanto-scene-dialogue strong{display:block;color:var(--hud-gold);font:700 15px/1.4 system-ui}
.kanto-scene-dialogue p{font:500 16px/1.6 system-ui;margin:5px 0 0}
.kanto-scene-panel[data-quest-journal]{max-height:calc(100% - 150px);width:min(520px,calc(100% - 32px))}

.kanto-scene-hud{font-family:system-ui,"Microsoft YaHei",sans-serif}
.kanto-scene-nav{border-radius:6px;padding:6px}
.kanto-scene-nav button{border-radius:9px;min-height:34px;padding:5px 11px}
.kanto-scene-panel textarea{box-sizing:border-box;width:100%}
.kanto-scene-panel[data-quest-journal] article{padding:10px 0;border-bottom:1px solid #b7b7c240}
.kanto-scene-panel[data-quest-journal] h3{margin:4px 0;font-size:15px}
.kanto-scene-panel[data-quest-journal] p{margin:5px 0;line-height:1.6}
.kanto-scene-nav.kanto-menu{padding:0;border:0;background:transparent;box-shadow:none;overflow:visible;backdrop-filter:none}
.kanto-menu>.kanto-menu-toggle{background:#f7f7f8f5;border-color:#a0a78c90;padding:7px 15px;min-height:36px;box-shadow:0 3px 12px #172e2450}
.kanto-menu-content{position:absolute;right:0;top:calc(100% + 7px);display:grid;grid-template-columns:1fr 1fr;gap:6px;width:280px;padding:12px;background:#f7f7f8f5;border:1px solid #b7b7c280;border-radius:6px;box-shadow:0 8px 24px #172e2466;backdrop-filter:blur(12px)}
.kanto-menu-content[hidden]{display:none}.kanto-menu-content>strong{grid-column:1/-1;border-bottom:1px solid #b7b7c240;margin-bottom:2px;padding:2px 2px 8px;color:var(--hud-gold)}
.kanto-menu-content>button{min-width:0;min-height:36px;justify-content:flex-start;padding:6px 10px;background:#b7b7c210;white-space:nowrap}
.kanto-local-history{grid-column:1/-1;border-top:1px solid #b2cadb;padding-top:4px;color:#203b55}
.kanto-local-history summary{cursor:pointer;min-height:40px;align-content:center}
.kanto-local-history p{margin:0 4px 8px;white-space:pre-wrap;line-height:1.55}
.kanto-scene-hud[data-settings-open]>.kanto-scene-nav,.kanto-scene-hud[data-settings-open]>.kanto-scene-panel,.kanto-scene-hud[data-settings-open]>.kanto-prep-dock{display:none}
.kanto-scene-panel[data-quest-journal]{padding:14px 16px;max-height:calc(100% - 136px)}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs{gap:5px;margin:0 0 12px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs button{flex:1;min-width:0;padding:6px 8px;border-radius:8px;background:transparent;border-color:#b7b7c255;color:#45576a;font-size:13px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs button[aria-pressed=true]{background:#203b55;color:#fff;border-color:#203b55}
.kanto-scene-panel .kanto-quest-grid{grid-template-columns:1fr;gap:0}
.kanto-scene-panel .kanto-quest-card{background:transparent;border:0;border-radius:0;padding:12px 0;gap:6px;color:#203b55}
.kanto-scene-panel .kanto-quest-card header{gap:10px;align-items:flex-start}.kanto-scene-panel .kanto-quest-card header small{flex:none;color:var(--hud-gold);font-size:12px}
.kanto-scene-panel .kanto-quest-card small{color:#45576a;font-size:12px}.kanto-scene-panel .kanto-quest-card progress{accent-color:#b7b7c2}
.kanto-scene-panel .kanto-quest-memory summary{color:#45576a}.kanto-scene-panel .kanto-quest-empty{padding:20px 0;color:#45576a;font-size:14px}
.kanto-scene-panel .kanto-quest-offer-actions{gap:6px;margin-top:5px}.kanto-scene-panel .kanto-quest-offer-actions button{border-color:#b7b7c280;background:#b7b7c218;color:#203b55;padding:7px 10px;border-radius:8px;font-size:13px}
.kanto-scene-panel .kanto-quest-notice{padding:8px 10px;border:1px solid #b7b7c260;background:#b7b7c220;color:#203b55;border-radius:8px}
.kanto-scene-error{padding:8px 10px;border:1px solid #d2d2dc60;border-radius:8px;background:#d2d2dc15;line-height:1.55;font-size:13px}
@media(max-width:640px){
  .kanto-scene-nav.kanto-menu{top:58px;max-width:calc(100% - 16px)}
  .kanto-menu-content{width:min(280px,calc(100vw - 40px));max-height:calc(100dvh - 160px);overflow:auto}
  .kanto-scene-panel[data-quest-journal]{top:108px;width:calc(100% - 16px);max-height:calc(100% - 124px)}
}


.kanto-scene-hud button{box-shadow:none;transition:background .15s ease,border-color .15s ease}
.kanto-scene-hud button:hover:not(:disabled){background:#eeeef3;border-color:var(--hud-gold);transform:none}
.kanto-scene-hud button.is-primary:hover:not(:disabled){background:#89182b;color:#fff}
.kanto-menu>.kanto-menu-toggle{border-left:4px solid var(--hud-gold);color:#203b55;box-shadow:0 3px 12px #20202a25}
.kanto-menu-content{box-shadow:0 8px 24px #20202a30}.kanto-menu-content>strong{color:#203b55}
.kanto-scene-panel{box-shadow:0 6px 22px #20202a25;border-color:#b2cadb;background:var(--hud-paper);backdrop-filter:none}
.kanto-prep-dock{background:#f7f7f8ed;border-color:#b2cadb;box-shadow:0 3px 12px #20202a20}
.kanto-prep-dock summary,.kanto-prep-dock p,.kanto-prep-dock small{color:#484851}
.kanto-scene-error{color:#b42b50;background:#dc346908;border-color:#dc346940}
.kanto-scene-panel[data-quest-journal]{background:#f7fbff;backdrop-filter:none;z-index:3}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs{gap:5px;margin:10px 0 14px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs button{padding:6px 9px;border-radius:4px;font-size:13px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-tabs button{transition:none}
.kanto-scene-hud .kanto-scene-panel[data-quest-journal] .kanto-quest-tabs button[aria-pressed=true]{background:#172133!important;color:#fff!important;border-color:#172133!important;box-shadow:inset 0 -4px #f32961;clip-path:polygon(8px 0,100% 0,calc(100% - 8px) 100%,0 100%)}
.kanto-scene-panel[data-quest-journal] .kanto-quest-card{padding:14px;border-radius:8px;gap:7px;border-left:5px solid #0aaabf;background:linear-gradient(115deg,#fff 80%,#edf7fa 80%);content-visibility:auto;contain-intrinsic-size:auto 162px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-card header h3{color:#13233a;line-height:1.4}
.kanto-scene-panel[data-quest-journal] .kanto-quest-offer-actions button{background:#20283c;color:#fff;border-color:#20283c;border-radius:24px;padding:8px 14px;min-height:44px}
.kanto-scene-panel[data-quest-journal] .kanto-quest-offer-actions button:hover{background:var(--hud-gold);border-color:var(--hud-gold)}


.fork-gal-stage:has(>.fork-gal-plugin-dock [data-kanto-local-line])>.fork-gal-box{visibility:hidden!important;pointer-events:none!important}
.kanto-scene-stack{position:absolute;inset:auto 0 max(22px,env(safe-area-inset-bottom));margin-inline:auto;width:min(816px,calc(100% - 48px));max-height:62%;display:flex;flex-direction:column;gap:7px;justify-content:flex-end;pointer-events:none;z-index:2}
.kanto-safari-status{position:absolute;inset-block-start:max(16px,env(safe-area-inset-top));inset-inline:56px;z-index:2;display:flex;justify-content:center;flex-wrap:wrap;gap:4px;pointer-events:none;font:700 13px/1.3 system-ui,'Microsoft YaHei',sans-serif;font-variant-numeric:tabular-nums}
.kanto-safari-status span{padding:6px 10px;border-radius:4px;background:#fafafa;color:#202329;border-block-start:3px solid #a5251d}
.kanto-scene-stack[data-host-line]{bottom:25%;width:min(500px,calc(100% - 32px));margin-right:16px}
.kanto-scene-stack>.kanto-scene-panel{position:relative;inset:auto;width:100%;max-height:none;margin:0;overscroll-behavior:contain}
.kanto-scene-stack>.kanto-field-controls{flex:0 1 auto;min-height:0;padding:8px;background:#11232eea;color:#eaf0e9;border:1px solid #bed4d442;border-radius:7px;scrollbar-width:thin;box-shadow:0 6px 22px #08121a33}
.kanto-scene-hud .kanto-scene-panel[data-starter-picker]{inset:auto auto 26% 50%;translate:-50% 0;width:min(485px,calc(100% - 24px));max-height:32%;padding:12px;color:#f8f1e3;background:#132c38f0;border:1px solid #a5bfba85;border-radius:7px}
.kanto-scene-panel[data-starter-picker] h2{margin:0 0 8px;padding:0 0 7px;color:#f0caab;font-size:16px;border-bottom:1px solid #a5bfba66}
.kanto-scene-panel[data-starter-picker] .kanto-scene-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:start;gap:6px}
.kanto-scene-hud [data-starter-picker] .kanto-starter{width:100%;min-height:44px;padding-inline:4px;line-height:1.3;color:#f8f1e3;background:#254650;border-color:#a5bfba66}
.kanto-scene-hud [data-starter-picker] .kanto-starter:is(:hover,:focus-visible):not(:disabled){background:#355960;border-color:#d4e3d8;transform:none}
.kanto-scene-panel[data-starter-picker] summary{display:list-item;min-height:44px;align-content:center;padding-inline:6px;color:#d9e6df;font-size:12px}
.kanto-scene-panel[data-starter-picker] details p{margin:0;padding:4px 6px 8px;color:#d9e6df;font-size:12px}
.kanto-field-controls .kanto-scene-actions{gap:5px}
.kanto-field-controls .kanto-field-clue{margin:0 4px 5px}
.kanto-field-controls :is(summary,p,small){color:#ccd9db}
.kanto-field-controls .kanto-field-response{margin:6px 0 0}
.kanto-field-controls .kanto-field-response input{min-height:42px;background:#0b1c27;color:#f4f0e6;border-color:#61808c}
.kanto-field-controls .kanto-field-response input::placeholder{color:#abbfc4}
.kanto-field-controls .kanto-field-response button{min-height:42px}
.kanto-scene-stack>.kanto-reading-window{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1fr;gap:8px 0;flex:none;max-height:min(36vh,246px);color:#f8f1e3;background:linear-gradient(106deg,#102633f5,#11212cf5 73%,#132a37f2);border:1px solid #9fbbc266;border-top-color:#bbd6d58c;border-radius:8px;padding:13px 21px 16px;box-shadow:0 14px 46px #07151d59;font-family:system-ui,"Microsoft YaHei",sans-serif}
.kanto-reading-head{grid-column:1/-1;display:flex;align-items:center;gap:13px;min-width:0}
.kanto-reading-head h2{min-width:0;margin:0;padding:0;border:0;color:#bccbcc;font:500 12px/1.4 system-ui;letter-spacing:.065em}
.kanto-reading-head strong{flex:none;color:#ffdfbb;border-inline-start:2px solid #d88875;padding-inline-start:10px;font:680 14px/1.4 system-ui}
.kanto-scene-dialogue{grid-column:1/-1;grid-row:2;min-width:0}
.kanto-reading-window .kanto-scene-dialogue p{margin:0;color:inherit;font-size:clamp(16px,1.5vw,18px);line-height:1.64;white-space:pre-wrap;overflow-wrap:anywhere;text-wrap:pretty}
.kanto-reading-window .kanto-scene-dialogue p+p{margin-top:4px}
.kanto-reading-window .kanto-scene-award{display:flex;flex-wrap:wrap;align-items:center;gap:5px 11px;margin:10px 0 0;padding:8px 0 0;border-top:1px solid #7ca19c66;color:#e6eee1;font:550 12px/1.45 system-ui}
.kanto-scene-award>strong{color:#bad5ca;font-weight:650}
.kanto-scene-award ul{display:flex;flex-wrap:wrap;gap:4px 11px;margin:0;padding:0;list-style:none}
.kanto-scene-award li{white-space:nowrap}
.kanto-scene-award small{flex-basis:100%;font-size:12px;color:#adc2bb}
.kanto-reading-window:has(.kanto-reading-next) .kanto-scene-dialogue{padding-inline-end:31px}
.kanto-scene-hud .kanto-reading-next{grid-column:2;grid-row:2;align-self:end;min-width:44px;min-height:44px;margin:-5px -11px -9px 0;padding:0;border:0;background:transparent;color:#edc29a}
.kanto-scene-hud .kanto-reading-next:hover:not(:disabled){background:#b4d9d81c;color:#fff3d4}
.kanto-scene-hud .kanto-reading-next:disabled{opacity:.72;pointer-events:none}
.kanto-scene-choice{flex:1 1 220px;min-width:0;display:grid;gap:4px}
.kanto-scene-hud .kanto-scene-choice button{min-height:44px;justify-content:flex-start;text-align:left;color:#f6eee2;background:#203941;border-color:#abc3ba38;border-radius:4px;padding-inline:13px}
.kanto-scene-choice button::before{content:'';flex:none;width:6px;height:6px;border-right:1px solid #ebc5a0;border-top:1px solid #ebc5a0;transform:rotate(45deg);margin-inline-end:5px}
.kanto-scene-hud .kanto-scene-choice button:is(:hover,:focus-visible):not(:disabled){background:#315260;color:#fff;border-color:#abc3bac9}
.kanto-scene-hud :is(button,input,select,textarea,summary):focus-visible{outline:2px solid #2875ab;outline-offset:2px}
.kanto-scene-hud .kanto-menu{z-index:4}
.kanto-menu>.kanto-menu-toggle,.kanto-scene-hud[data-kanto-passive] .kanto-scene-nav button{background:#142b37e8;color:#f4f0e5;border:1px solid #abc3c45c;border-radius:6px;min-height:42px;box-shadow:0 5px 19px #0b1c2842}
.kanto-scene-hud[data-kanto-passive] .kanto-scene-nav{background:transparent;box-shadow:none;border:0;backdrop-filter:none;padding:0}
.kanto-menu>.kanto-menu-toggle:hover:not(:disabled){background:#244452;color:#fff;border-color:#abc3c4a0}
.kanto-menu-content>p{grid-column:1/-1;margin:0 0 3px;font-size:13px;white-space:normal;color:#b5c9cd}
.kanto-scene-hud .kanto-stage-prop[data-stage-prop=buoy]{inset:auto clamp(10px,8vw,100px) 35% auto;width:clamp(98px,15vw,178px);animation:none;z-index:1}
.kanto-scene-hud .kanto-stage-prop[data-stage-prop=buoy] svg{filter:drop-shadow(1px 3px 2px #00394e83)}
.kanto-scene-hud .kanto-stage-prop[data-stage-prop=cart]{inset:auto clamp(10px,9vw,100px) 32% auto;width:clamp(100px,20vw,190px);animation:none;z-index:1}
.kanto-stage-prop:is([data-stage-prop=buoy],[data-stage-prop=cart]) figcaption{position:absolute!important;width:1px;height:1px;margin:-1px!important;padding:0!important;clip-path:inset(50%);overflow:hidden}
@media(max-width:640px){
  .kanto-scene-stack{bottom:max(12px,env(safe-area-inset-bottom));width:calc(100% - 24px);max-height:56%}
  .kanto-scene-stack[data-host-line]{margin-right:8px}
  .kanto-scene-stack>.kanto-reading-window{padding:11px 15px 13px}
  .kanto-reading-window .kanto-scene-dialogue p{font-size:16px}
  .kanto-scene-hud :is(.kanto-menu-toggle,.kanto-menu-content>button,.kanto-workspace-header button){min-height:44px}
  .kanto-scene-hud .kanto-menu-content{max-height:54dvh}
}
@media(prefers-reduced-motion:reduce){.kanto-scene-hud button{transition:none!important;transform:none!important}}
.kanto-scene-hud[data-kanto-reduced] button,.kanto-scene-hud[data-kanto-reduced] .kanto-stage-prop{animation:none!important;transition:none!important;transform:none!important}
`;
  const STAGE_DRAWER_RUNTIME_CSS=`
:host{background:#edf1eb}
.kanto-runtime-body.native-mode.roster-mode.journey-modern,.kanto-runtime-body.native-mode.roster-mode.journey-modern .app-shell{background:#edf1eb;color:#213943;padding:0}
.kanto-runtime-body .trainer-status-strip,.kanto-runtime-body:not([data-hud-tab=shop]) #trainerHud{display:none!important}
.kanto-runtime-body[data-hud-tab=shop] #trainerHud{padding:5px 14px;background:#dce7df}
.kanto-runtime-body[data-hud-tab=shop] #trainerHud .trainer-hud-meta{display:block;color:#213943;text-align:right}
.kanto-runtime-body[data-hud-tab=shop] #trainerHud .trainer-hud-meta span:not(#hudBalance){display:none}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column :is(.inventory-card,.map-card,.center-card,.shop-card){min-height:0;background:#edf1eb;color:#213943}
.kanto-runtime-body.native-mode.roster-mode.journey-modern[data-hud-tab=bag] .setup-column .inventory-card>.section-title{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .section-title h2{font-size:21px;font-weight:710;color:#213943}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .inventory-workspace{padding:10px 14px 12px}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-pockets{gap:2px;padding-bottom:7px;flex-wrap:nowrap;scrollbar-width:thin}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-pocket{border-radius:4px;padding:5px 9px;min-height:42px;color:#213943}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-workspace{gap:12px}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-partner{min-height:47px;padding:3px 8px;border-radius:5px;background:#dce8e2;color:#18333d}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-partner img{width:36px;height:36px}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column :is(.bag-pocket,.bag-item-choice,.bag-partner)[aria-pressed=true]{background:#a5251d;color:#fff;border-color:#a5251d}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-item-choice{min-height:44px;border-radius:5px;padding:4px 9px}
.kanto-runtime-body.native-mode.roster-mode.journey-modern .setup-column .bag-list-heading{padding:3px 5px;color:#48616a}
.kanto-runtime-body .map-wrap{min-height:240px;max-height:54vh}
`;
  const STAGE_DRAWER_CSS=`
.fork-gal-stage:has(>.fork-gal-plugin-dock [data-kanto-menu-layer])>.fork-gal-box{pointer-events:none}
.kanto-scene-hud[data-kanto-menu-layer]{--drawer-paper:#edf1eb;--drawer-ink:#213943;--drawer-border:#8ba6a5;--drawer-top:108px;--drawer-bottom:28%;--drawer-edge:20px}
.kanto-scene-hud[data-kanto-menu-layer] :is(.kanto-stage-drawer,.kanto-scene-panel:not([data-dialogue]),.kanto-settings-card){background:var(--drawer-paper);color:var(--drawer-ink);border:1px solid var(--drawer-border);border-radius:8px;box-shadow:0 12px 38px #0c1c2a63;backdrop-filter:none}
.kanto-scene-hud[data-kanto-menu-layer] :is(.kanto-scene-panel:not([data-dialogue]),.kanto-settings-card) :is(h2,h3,strong){color:var(--drawer-ink)}
.kanto-scene-hud .kanto-menu-content{width:min(296px,calc(100vw - 44px));padding:10px;gap:5px;background:#142b36fa;color:#f7f1e4;border:1px solid #a5bfba66;border-radius:7px;box-shadow:0 10px 32px #0c1c2a69;backdrop-filter:none}
.kanto-scene-hud .kanto-menu-content>strong{display:block;color:#efc9a9;line-height:1.6;padding:1px 4px 7px;border-color:#9fb9b84d}
.kanto-menu-content>button{background:#223b44;color:#f7f1e4;border:1px solid transparent;border-radius:4px}
.kanto-menu-content>button:is(:hover,:focus-visible):not(:disabled){background:#30525c;color:#fff;border-color:#99b9b8}
.kanto-menu-content>button:first-of-type{grid-column:1/-1}
.kanto-menu-content .kanto-local-history{color:#e9eee5;border-color:#9fb9b84d}
.kanto-scene-hud[data-kanto-menu-layer] :is(.kanto-stage-drawer,.kanto-scene-panel:not([data-dialogue]),.kanto-settings-card){top:var(--drawer-top);right:var(--drawer-edge);bottom:var(--drawer-bottom);max-height:none;z-index:3}
.kanto-scene-hud[data-kanto-menu-layer] .kanto-settings-card{bottom:auto;max-height:calc(100% - var(--drawer-top) - var(--drawer-bottom))}
.kanto-stage-drawer{left:auto;width:min(570px,calc(100% - 32px));container-type:inline-size}
.kanto-stage-drawer .kanto-workspace-header{min-height:0;padding:7px 8px;gap:5px;flex-wrap:nowrap;background:#18323c;color:#f8f1e3;border-bottom:1px solid #9eb7ae}
.kanto-stage-drawer .kanto-workspace-header>strong{display:none}
.kanto-stage-drawer .kanto-workspace-header button{border:1px solid transparent;background:transparent;color:#e9eee5;padding:5px 9px;font-size:13px}
.kanto-stage-drawer .kanto-workspace-header button[aria-current=page]{background:#e7e8da;border-color:#e7e8da;color:#18333d}
.kanto-stage-drawer .kanto-workspace-header>button{border-color:#9db8b66b;background:#284650}
.kanto-stage-drawer .kanto-workspace-header button:hover:not(:disabled){background:#31525d;color:#fff;border-color:#a5c4bc}
.kanto-stage-drawer .kanto-workspace-page{background:var(--drawer-paper)}
@container(max-width:510px){.kanto-stage-drawer .kanto-companion-panel{grid-template-columns:1fr}.kanto-stage-drawer .kanto-companion-list{display:flex;overflow-x:auto}.kanto-stage-drawer .kanto-companion-member{min-width:116px}}
@media(min-width:641px){
 .kanto-scene-hud[data-kanto-conversation-menu] :is(.kanto-stage-drawer,.kanto-scene-panel:not([data-dialogue]),.kanto-settings-card){right:auto;left:var(--drawer-edge);width:min(43%,570px)}
 .kanto-scene-hud[data-kanto-conversation-menu] .kanto-menu-content{position:fixed;top:100px;right:auto;left:var(--drawer-edge);box-sizing:border-box}
}
@media(max-width:640px){
 .kanto-scene-hud[data-kanto-menu-layer]{--drawer-top:102px;--drawer-bottom:39%;--drawer-edge:8px}
 .kanto-stage-drawer{width:calc(100% - 16px)}
}
`;
