(function (root) {
  'use strict';

  // Source: pret/pokefirered ce6406d8. This is a bounded source-script port,
  // not a GBA emulator. Unsupported callbacks are never replaced by particles.
  const SCRIPT_URL = typeof document !== 'undefined' && document.currentScript?.src;
  const DATA_URL = SCRIPT_URL ? new URL('data/frlg-animation-runtime.json', SCRIPT_URL).href : 'data/frlg-animation-runtime.json';
  const cryAudio=root.KantoFrlgCryAudio||(typeof require==='function'?require('./frlg-cry-audio.js'):null);
  const CRY_TASKS=new Set(['SoundTask_PlayDoubleCry','SoundTask_WaitForCry','SoundTask_PlayCryWithEcho','SoundTask_PlayCryHighPitch']);
  const CONTROL = new Set(['call','return','goto','setarg','choosetwoturnanim','jumpifmoveturn','jumpifcontest','jumpargeq','jumpreteq','jumprettrue','jumpretfalse','delay','end','loadspritegfx','unloadspritegfx','waitforvisualfinish','waitsound','waitbgfadein','waitbgfadeout','nop','nop2','fadetobg','fadetobgfromset','restorebg','changebg']);
  const LAYERS = new Set(['monbg','monbg_static','clearmonbg','clearmonbg_static','setalpha','blendoff','splitbgprio','splitbgprio_all','splitbgprio_foes','invisible','visible']);
  const AUDIO = new Set(['playse','playsewithpan','panse','panse_adjustall','panse_adjustnone','setpan','loopsewithpan','waitplaysewithpan']);
  const CALLBACKS = new Set(['AnimConfuseRayBallBounce','AnimConfuseRayBallSpiral','AnimWillOWispOrb','AnimWillOWispFire','AnimGrowingChargeOrb','AnimElectricPuff','AnimGrowingShockWaveOrb','AnimVoltTackleOrbSlide','InitIceBallAnim','InitIceBallParticle','AnimPresent','AnimPresentHealParticle','AnimRedHeartProjectile','AnimRedHeartRising','AnimGreenStar','AnimMoon','AnimMoonlightSparkle','AnimHealBellMusicNote','AnimThrowMistBall','AnimFlyingMusicNotes','AnimCurseNail','AnimGhostStatusSprite','AnimFlyingSandCrescent','AnimWeatherBallUp','AnimWeatherBallDown','AnimSparklingStars','AnimBlendThinRing','AnimSkyAttackBird','AnimPerishSongMusicNote','AnimPerishSongMusicNote2','AnimLockOnTarget','AnimLockOnMoveTarget','InitPoisonGasCloudAnim','AnimSoftBoiledEgg','AnimMimicOrb','AnimPencil','AnimRapidSpin','AnimDirtPlumeParticle','AnimDigDirtMound','AnimRedX','AnimRockTomb','AnimSmellingSaltsHand','AnimSmellingSaltExclamation','AnimDiveBall','AnimDiveWaterSplash','AnimBounceBallShrink','AnimBounceBallLand','AnimDragonDanceOrb','AnimFlyBallUp','AnimFlyBallAttack','AnimAuroraBeamRings','AnimStringWrap','AnimBlackSmoke','AnimTriAttackTriangle','AnimSuperpowerOrb','AnimSuperpowerRock','AnimSuperpowerFireball','AnimBrickBreakWall','AnimBrickBreakWallShard','AnimFallingFeather','AnimHydroCannonCharge','AnimHydroCannonBeam','AnimAirCutterSlice','AnimFlyingParticle','AnimWaterPulseBubble','AnimWaterPulseRing','AnimSwirlingSnowball','AnimMoveParticleBeyondTarget','AnimWaveFromCenterOfTarget','AnimRockScatter','AnimPainSplitProjectile','AnimSlowFlyingMusicNotes','AnimWavyMusicNotes','AnimBellyDrumHand','AnimSpitUpOrb','AnimSwallowBlueOrb','AnimWeakFrustrationAngerMark','AnimAngel','AnimDevil','AnimPinkHeart','AnimParticleBurst','AnimMilkBottle','AnimLargeFlame','AnimFirePlume','AnimAcidPoisonBubble','AnimAcidPoisonDroplet','AnimTranslateWebThread','AnimSpiderWeb','AnimBreathPuff','AnimHelpingHandClap','AnimThoughtBubble','AnimMetronomeFinger','AnimTauntFinger','AnimYawnCloud','AnimCoinThrow','AnimFallingCoin','AnimIngrainRoot','AnimIngrainOrb','AnimFalseSwipeSlice','AnimFalseSwipePositionedSlice','AnimMudSportDirt','AnimBentSpoon','AnimKinesisZapEnergy','AnimWhiteHalo','AnimTealAlert','AnimPetalDanceBigFlower','AnimPetalDanceSmallFlower','AnimOrbitFast','AnimOrbitScatter','AnimMoveTwisterParticle','AnimConversion','AnimConversion2','AnimPsychoBoost','AnimMegahornHorn','AnimZapCannonSpark','AnimFocusPunchFist','AnimTrickBag','AnimForesightMagnifyingGlass','AnimMeanLookEye','AnimRecycle','AnimSmallDriftingBubbles','AnimRockBlastRock','AnimFollowMeFinger','AnimWishStar','AnimMeteorMashStar','AnimSprayWaterDroplet','AnimTearDrop','AnimBatonPassPokeball','AnimEyeSparkle','AnimMagentaHeart','AnimHitSplatBasic','AnimHitSplatRandom','AnimCrossImpact','AnimCrossChopHand','AnimHornHit','AnimBowMon','AnimHitSplatHandleInvert','AnimHitSplatPersistent','AnimSpriteOnMonPos','AnimBasicFistOrFoot','DoHorizontalLunge','DoVerticalDip','SlideMonToOffset','SlideMonToOffsetAndBack','SlideMonToOriginalPos','AnimCuttingSlice','AnimSlashSlice','AnimFlashingHitSplat',
    'TranslateAnimSpriteToTargetMonLocation','AnimMovePowderParticle','AnimParticleInVortex','AnimLick','AnimBite','AnimWhipHit','AnimViceGripPincer','AnimFurySwipes','AnimSleepLetterZ','AnimSlideHandOrFootToTarget','AnimJumpKick','AnimStompFoot','AnimSlidingKick','AnimToTargetInSinWave','AnimComplexPaletteBlend','AnimSimplePaletteBlend',
    'AnimAbsorptionOrb','AnimEndureEnergy','AnimBoneHitProjectile','AnimBubbleEffect','AnimEmberFlare','AnimSporeParticle','AnimConstrictBinding',
    'AnimSwordsDanceBlade','AnimRevengeScratch','AnimKnockOffStrike','AnimSunlight','AnimGrantingStars','AnimTailGlowOrb','AnimOutrageFlame','AnimLetterZ','AnimSweetScentPetal','AnimSpinningSparkle','AnimThrowProjectile','AnimDizzyPunchDuck','AnimDragonFireToTarget','AnimLeer','AnimAssistPawprint','AnimSpikes',
    'AnimPowerAbsorptionOrb','AnimGuardRing','AnimReversalOrb','AnimSharpenSphere','AnimDefensiveWall','AnimWallSparkle','AnimProtect',
    'AnimWaterGunDroplet','AnimWaterBubbleProjectile','AnimTranslateStinger','AnimMissileArc','AnimFrenzyPlantRoot','AnimFallingRock','AnimShakeMonOrBattleTerrain','AnimIceEffectParticle','AnimIceBeamParticle','AnimElectricity','AnimThunderboltOrb','AnimSparkElectricityFlashing','AnimThunderWave',
    'AnimLeechSeed','AnimDragonRageFirePlume','AnimSonicBoomProjectile','AnimSludgeProjectile','AnimClawSlash','AnimFang',
    'AnimSmallBubblePair','AnimRaiseSprite','AnimRockFragment','AnimLeechLifeNeedle','AnimSparkElectricity','AnimArmThrustHit',
    'AnimAngerMark','AnimBlockX','AnimBonemerangProjectile','AnimBulletSeed','AnimIcePunchSwirlingParticle',
    'AnimDirtScatter','AnimQuestionMark','AnimTranslateLinearSingleSineWave','AnimMovementWaves','AnimTravelDiagonally',
    'AnimNeedleArmSpike','AnimFistOrFootRandomPos','AnimWhirlwindLine','AnimRazorLeafParticle','AnimHyperBeamOrb',
    'AnimShadowBall','AnimSpinningKickOrPunch','AnimEllipticalGust','AnimGustToTarget','AnimAirWaveCrescent','AnimRazorWindTornado',
    'AnimFireSpread','AnimFireSpiralOutward','AnimFireSpiralInward','AnimFireRing','AnimFireCross','AnimSludgeBombHitParticle','AnimLightning','AnimSolarBeamBigOrb','AnimSolarBeamSmallOrb',
    'InitSwirlingFogAnim','AnimSuperFang','AnimGuillotinePincer']);
  const TASKS = new Set(['SoundTask_AdjustPanningVar','AnimTask_BlendColorCycleByTag','AnimTask_ElectricChargingParticles','AnimTask_ShockWaveProgressingBolt','AnimTask_ShockWaveLightning','AnimTask_VoltTackleBolt','AnimTask_VoltTackleAttackerReappear','GetIsDoomDesireHitTurn','AnimTask_SetAnimTargetToBattlerTarget','AnimTask_DoomDesireLightBeam','AnimTask_GetSeismicTossDamageLevel','AnimTask_MoveSeismicTossBg','AnimTask_SeismicTossBgAccelerateDownAtEnd','AnimTask_IsFuryCutterHitRight','AnimTask_GetFuryCutterHitCount','AnimTask_Rollout','AnimTask_GetRolloutCounter','AnimTask_IsHealingMove','AnimTask_HeartsBackground','AnimTask_MorningSunLightBeam','AnimTask_AlphaFadeIn','AnimTask_MoonlightEndFade','AnimTask_LoadMusicNotesPals','AnimTask_FreeMusicNotesPals','AnimTask_MistBallFog','AnimTask_TeeterDanceMovement','AnimTask_ExtrasensoryDistortion','AnimTask_TransparentCloneGrowAndShrink','AnimTask_FrozenIceCube','AnimTask_MoveSkyUppercutBg','AnimTask_SpiteTargetShadow','AnimTask_DestinyBondWhiteShadow','AnimTask_CurseStretchingBlackBg','AnimTask_DrawFallingWhiteLinesOnAttacker','AnimTask_InitMementoShadow','AnimTask_MoveAttackerMementoShadow','AnimTask_MementoHandleBg','AnimTask_MoveTargetMementoShadow','AnimTask_RolePlaySilhouette','AnimTask_SkillSwap','AnimTask_LoadSandstormBackground','AnimTask_BlendBackground','AnimTask_MoveHeatWaveTargets','AnimTask_Hail','AnimTask_GetWeather','AnimTask_StatusClearedEffect','AnimTask_SquishAndSweatDroplets','AnimTask_FacadeColorBlend','AnimTask_AcidArmor','AnimTask_AttackerFadeToInvisible','AnimTask_AttackerFadeFromInvisible','AnimTask_InitAttackerFadeFromInvisible','AnimTask_SetAttackerInvisibleWaitForSignal','AnimTask_GetTargetIsAttackerPartner','AnimTask_HazeScrollingFog','AnimTask_GlareEyeDots','AnimTask_ScaryFace','AnimTask_ShrinkTargetCopy','AnimTask_MonToSubstitute','AnimTask_TransformMon','AnimTask_SketchDrawMon','AnimTask_RapinSpinMonElevation','AnimTask_OdorSleuthMovement','AnimTask_PositionFissureBgOnBattler','AnimTask_DigDownMovement','AnimTask_DigUpMovement','AnimTask_BarrageBall','AnimTask_AttackerPunchWithTrace','AnimTask_GrudgeFlames','AnimTask_ImprisonOrbs','AnimTask_ShakeBattleTerrain','AnimTask_FakeOut','AnimTask_SmellingSaltsSquish','AnimTask_CycleMagicalLeafPal','AnimTask_DragonDanceWaver','AnimTask_BlendPalInAndOutByTag','AnimTask_WaterSport','AnimTask_ThrashMoveMonHorizontal','AnimTask_ThrashMoveMonVertical','AnimTask_RotateAuroraRingColors','AnimTask_Minimize','AnimTask_SmokescreenImpact','AnimTask_AirCutterProjectile','AnimTask_PainSplitMovement','AnimTask_MusicNotesRainbowBlend','AnimTask_MusicNotesClearRainbowBlend','AnimTask_SpitUpDeformMon','AnimTask_SwallowDeformMon','AnimTask_GetFrustrationPowerLevel','AnimTask_StrongFrustrationGrowAndShrink','AnimTask_GrowAndShrink','AnimTask_HelpingHandAttackerMovement','AnimTask_DeepInhale','AnimTask_NightShadeClone','AnimTask_NightmareClone','AnimTask_FlailMovement','AnimTask_SkullBashPosition','AnimTask_TormentAttacker','AnimTask_ConversionAlphaBlend','AnimTask_Conversion2AlphaBlend','AnimTask_MeditateStretchAttacker','AnimTask_Teleport','AnimTask_Splash','AnimTask_ShakeAndSinkMon','AnimTask_SlackOffSquish','AnimTask_StockpileDeformMon','AnimTask_CreateRaindrops','AnimTask_BlendNonAttackerPalettes','AnimTask_FadeScreenToWhite','AnimTask_GetReturnPowerLevel','AnimTask_ShakeMon','AnimTask_ShakeMon2','AnimTask_ShakeMonInPlace','AnimTask_TranslateMonElliptical','AnimTask_TranslateMonEllipticalRespectSide','AnimTask_IsContest','AnimTask_IsTargetSameSide',
    'AnimTask_SwayMon','AnimTask_StartSinAnimTimer','AnimTask_ShakeTargetBasedOnMovePowerOrDmg','AnimTask_HorizontalShake','AnimTask_BlendBattleAnimPal','AnimTask_BlendBattleAnimPalExclude','AnimTask_BlendParticle','AnimTask_ScaleMonAndRestore','AnimTask_BlendColorCycle','AnimTask_FlashAnimTagWithColor',
    'AnimTask_BlendColorCycleExclude','AnimTask_IsPowerOver99','AnimTask_RotateMonSpriteToSide','AnimTask_RotateMonToSideAndRestore','AnimTask_WindUpLunge','AnimTask_SlideOffScreen','AnimTask_TraceMonBlended','AnimTask_Withdraw','AnimTask_Flash',
    'AnimTask_StartSlidingBg','AnimTask_SetPsychicBackground','AnimTask_GetAttackerSide','AnimTask_GetTargetSide','AnimTask_CreateSurfWave','AnimTask_ElectricBolt','AnimTask_BlendMonInAndOut','AnimTask_IsTargetPlayerSide',
    'AnimTask_SporeDoubleBattle','AnimTask_SetAllNonAttackersInvisiblity','AnimTask_MetallicShine','AnimTask_SetGrayscaleOrOriginalPal','AnimTask_DefenseCurlDeformMon','AnimTask_StretchTargetUp','AnimTask_StretchAttackerUp','AnimTask_RockMonBackAndForth','AnimTask_DrillPeckHitSplats','AnimTask_LeafBlade','AnimTask_GrowAndGrayscale','AnimTask_DoubleTeam','AnimTask_CreateSmallSolarBeamOrbs','AnimTask_AnimateGustTornadoPalette','AnimTask_ShakeTargetInPattern','AnimTask_InvertScreenColor','SoundTask_PlaySE1WithPanning','SoundTask_PlaySE2WithPanning']);
  const SOUND_TASKS = new Set(['SoundTask_LoopSEAdjustPanning','SoundTask_FireBlast']);
  for(const name of ['AnimSpotlight','AnimClappingHand','AnimClappingHand2','AnimFlatterSpotlight','AnimFlatterConfetti','AnimOverheatFlame'])CALLBACKS.add(name);
  for(const name of ['AnimTask_CreateSpotlight','AnimTask_RemoveSpotlight','AnimTask_HardwarePaletteFade','AnimTask_AllocBackupPalBuffer','AnimTask_FreeBackupPalBuffer','AnimTask_CopyPalUnfadedToBackup','AnimTask_CopyPalUnfadedFromBackup','AnimTask_CopyPalFadedToUnfaded'])TASKS.add(name);
  for(const name of ['AnimUproarRing','AnimJaggedMusicNote','AnimHitSplatOnMonEdge'])CALLBACKS.add(name);
  for(const name of ['AnimTask_UproarDistortion','AnimTask_AttackerStretchAndDisappear','AnimTask_ExtremeSpeedImpact','AnimTask_ExtremeSpeedMonReappear','AnimTask_SpeedDust'])TASKS.add(name);
  CALLBACKS.add('AnimEruptionFallingRock');
  for(const name of ['AnimTask_EruptionLaunchRocks','AnimTask_WaterSpoutLaunch','AnimTask_WaterSpoutRain'])TASKS.add(name);
  for(const name of ['AnimTask_GetBattleTerrain','AnimTask_SetCamouflageBlend'])TASKS.add(name);
  for(const name of ['AnimRoarNoiseLine','AnimHyperVoiceRing'])CALLBACKS.add(name);
  for(const name of ['AnimBurnFlame','AnimConfusionDuck'])CALLBACKS.add(name);
  for(const name of CRY_TASKS)TASKS.add(name);
  const MUSIC_NOTE_COLORS = [
    [[31,31,31],[31,26,28],[31,22,26],[31,17,24],[31,13,22]],
    [[31,31,31],[25,31,26],[20,31,21],[15,31,16],[10,31,12]],
    [[31,31,31],[31,31,24],[31,31,17],[31,31,10],[31,31,3]],
    [[31,31,31],[26,28,31],[21,26,31],[16,24,31],[12,22,31]],
  ];
  const s16 = value => (Number(value) << 16) >> 16;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  let cachedData = null, pendingData = null;

  function validateRuntimeData(data){if(data.format!=='dsh-frlg-animation-runtime/1'||data.runtimeVersion!==2||data.source?.revision!=='ce6406d8c2eaf46d543c8a2606de0c3cb1951982')throw new Error('FRLG runtime schema/revision mismatch');cachedData=data;return data;}
  async function load() {
    if (cachedData) return cachedData;
    if (!pendingData) {
      const request=typeof root.__KANTO_FRLG_RUNTIME_REQUEST__==='function'
        ? Promise.resolve().then(()=>root.__KANTO_FRLG_RUNTIME_REQUEST__())
        : fetch(DATA_URL,{cache:'no-cache',signal:root.AbortSignal?.timeout?.(2500)}).then(response=>{if(!response.ok)throw new Error('FRLG source data '+response.status);return response.json();});
      pendingData=request.then(validateRuntimeData).catch(error=>{pendingData=null;throw error;});
    }
    return pendingData;
  }

  const nodeIndexes=new WeakMap();
  function nodeIndex(data){
    let nodes=nodeIndexes.get(data);
    if(!nodes){nodes=new Map(data.nodes.map(node=>[node.id,node]));nodeIndexes.set(data,nodes);}
    return nodes;
  }

  function moveFor(data, moveId) {
    const key = String(moveId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return data.moves.find(move => move.id === key || String(move.number) === String(moveId));
  }

  function inspect(data, moveId, statusId) {
    const move = statusId ? data.statuses?.find(row=>row.id===statusId) : moveFor(data, moveId);
    const unsupported = new Set(), limitations = new Set(),requiredContext=new Set();
    if (!move) return {handled:false, exact:false, unsupported:[statusId?'status:'+statusId:'move:'+moveId], limitations:[]};
    const nodes = nodeIndex(data);
    for (const id of [...move.timeline.nodeIds,...(move.followUp?.nodeIds||[])]) {
      const node = nodes.get(id);
      if (!node) { unsupported.add('node:' + id); continue; }
      if (node.op === 'createsprite') {
        const template = data.templates[node.args[0]];
        if (!template || !CALLBACKS.has(template.callback)) unsupported.add('callback:' + (template?.callback || node.args[0]));
        if (template?.tileTag !== '0' && !data.assets[template?.tileTag]) unsupported.add('asset:' + template?.tileTag);
        if (template?.tileTag !== '0' && (!template.width || !template.height)) unsupported.add('oam:' + template?.oam);
        if(template?.callback==='AnimArmThrustHit')requiredContext.add('moveTurn');
        if(['AnimFistOrFootRandomPos','AnimHitSplatRandom','AnimDirtScatter','AnimBulletSeed','AnimHyperBeamOrb','AnimSmallDriftingBubbles','AnimWishStar','AnimMeteorMashStar','AnimSprayWaterDroplet','AnimPinkHeart','AnimWaterPulseRing','AnimGreenStar','InitIceBallParticle'].includes(template?.callback))limitations.add('source-visual-rng-sequence-adapted');
      } else if (node.op === 'createsoundtask') {
        limitations.add('original-audio-not-ported');
        if(!SOUND_TASKS.has(node.args[0]))unsupported.add('soundtask:'+node.args[0]);
      } else if (node.op === 'createvisualtask') {
        if(['AnimTask_DigDownMovement','AnimTask_DigUpMovement','AnimTask_DragonDanceWaver','AnimTask_FakeOut','AnimTask_CreateSpotlight'].includes(node.args[0]))limitations.add('browser-scanline-and-window-composite');
        const taskName=node.args[0];
        if(CRY_TASKS.has(taskName)){
          limitations.add('source-cry-web-audio-adaptation-no-rom-audio-comparison');
          if(taskName!=='SoundTask_WaitForCry')requiredContext.add(taskName==='SoundTask_PlayCryWithEcho'?'cryDisplaySpecies':'crySpecies');
          if(!data.cries)unsupported.add('asset:original-cry-samples');
        }
        if(taskName==='AnimTask_GetBattleTerrain'||taskName==='AnimTask_SetCamouflageBlend')requiredContext.add('battleTerrain');
        if(taskName==='AnimTask_WaterSpoutLaunch'||taskName==='AnimTask_WaterSpoutRain'){requiredContext.add('attackerHp');requiredContext.add('attackerMaxHp');}
        if(taskName==='AnimTask_SquishAndSweatDroplets'&&!data.templates.gFacadeSweatDropSpriteTemplate)unsupported.add('template:facade-sweat-drop');
        if(taskName==='AnimTask_StatusClearedEffect'&&!data.taskBackgrounds?.cureBubbles)unsupported.add('asset:cure-bubbles-mask');
        const spawned={AnimTask_ElectricChargingParticles:'gElectricChargingParticlesSpriteTemplate',
          AnimTask_ShockWaveProgressingBolt:'sShockWaveProgressingBoltSpriteTemplate',
          AnimTask_ShockWaveLightning:'gLightningSpriteTemplate',AnimTask_VoltTackleBolt:'gVoltTackleBoltSpriteTemplate'}[taskName];
        if(spawned&&!data.templates[spawned])unsupported.add('template:'+spawned);
        if(taskName==='GetIsDoomDesireHitTurn')requiredContext.add('moveTurn');
        if(taskName==='AnimTask_DoomDesireLightBeam'&&!data.taskBackgrounds?.morningSun)unsupported.add('asset:doom-desire-light-beam');
        if(taskName==='AnimTask_GetSeismicTossDamageLevel')requiredContext.add('moveDamage');
        if(['AnimTask_IsFuryCutterHitRight','AnimTask_GetFuryCutterHitCount','AnimTask_Rollout','AnimTask_GetRolloutCounter'].includes(taskName))requiredContext.add('combo');
        if(taskName==='AnimTask_IsHealingMove')requiredContext.add('healing');
        if(taskName==='AnimTask_Rollout'&&!(data.templates.gRolloutMudSpriteTemplate&&data.templates.gRolloutRockSpriteTemplate))unsupported.add('template:rollout-dirt');
        if(taskName==='AnimTask_HeartsBackground'&&!data.taskBackgrounds?.hearts)unsupported.add('asset:hearts-background');
        if(taskName==='AnimTask_MorningSunLightBeam'&&!data.taskBackgrounds?.morningSun)unsupported.add('asset:morning-sun-background');
        if(taskName==='AnimTask_LoadMusicNotesPals'&&data.musicNoteBanks?.length!==3)unsupported.add('palette:heal-bell-music-notes');
        if(taskName==='AnimTask_FrozenIceCube'&&!data.templates.sFrozenIceCubeSpriteTemplate)unsupported.add('template:frozen-ice-cube');
        if(taskName==='AnimTask_DrawFallingWhiteLinesOnAttacker'&&!data.taskBackgrounds?.curse)unsupported.add('asset:curse-mask');
        if(taskName==='AnimTask_DestinyBondWhiteShadow'&&!data.templates.gDestinyBondWhiteShadowSpriteTemplate)unsupported.add('template:destiny-bond-shadow');
        if(taskName==='AnimTask_SkillSwap'&&!data.templates.sSkillSwapOrbSpriteTemplate)unsupported.add('template:skill-swap-orb');
        if(['AnimTask_SpiteTargetShadow','AnimTask_DrawFallingWhiteLinesOnAttacker','AnimTask_MoveAttackerMementoShadow','AnimTask_MoveTargetMementoShadow','AnimTask_RolePlaySilhouette'].includes(taskName))limitations.add('browser-battler-composite');
        if(taskName==='AnimTask_GetWeather')requiredContext.add('weather');
        if(taskName==='AnimTask_LoadSandstormBackground'&&!data.taskBackgrounds?.sandstorm)unsupported.add('asset:sandstorm');
        if(taskName==='AnimTask_Hail'&&!(data.templates.sHailParticleSpriteTemplate&&data.templates.gIceCrystalHitLargeSpriteTemplate))unsupported.add('template:hail-particle');
        if(['AnimTask_HazeScrollingFog','AnimTask_MistBallFog'].includes(taskName)&&!data.taskBackgrounds?.haze)unsupported.add('asset:haze');
        if(taskName==='AnimTask_ScaryFace'&&!(data.taskBackgrounds?.scaryFacePlayer&&data.taskBackgrounds?.scaryFaceOpponent))unsupported.add('asset:scary-face');
        if(taskName==='AnimTask_MonToSubstitute'&&!(data.dollSprites?.front&&data.dollSprites?.back))unsupported.add('asset:substitute-doll');
        if(['AnimTask_SketchDrawMon','AnimTask_RapinSpinMonElevation','AnimTask_TransformMon','AnimTask_MonToSubstitute','AnimTask_AcidArmor','AnimTask_StatusClearedEffect'].includes(taskName))limitations.add('browser-battler-composite');
        if(node.args[0]==='AnimTask_WaterSport')limitations.add('source-visual-rng-sequence-adapted');
        if(node.args[0]==='AnimTask_SmokescreenImpact'&&!data.assets.TAG_SMOKESCREEN)unsupported.add('asset:TAG_SMOKESCREEN');
        if(node.args[0]==='AnimTask_DrillPeckHitSplats'&&!data.assets[data.templates.gFlashingHitSplatSpriteTemplate?.tileTag])
          unsupported.add('asset:drill-peck-hit-splat');
        if(node.args[0]==='AnimTask_SetGrayscaleOrOriginalPal')limitations.add('browser-battler-grayscale');
        if(node.args[0]==='AnimTask_MetallicShine'){
          limitations.add('live-battler-alpha-mask-adaptation');
          if(!data.metalShine)unsupported.add('asset:metal-shine-mask');
        }
        if(node.args[0].startsWith('SoundTask_')&&!CRY_TASKS.has(node.args[0]))limitations.add('original-audio-not-ported');
        if (!TASKS.has(node.args[0])) unsupported.add('task:' + node.args[0]);
        if(['AnimTask_GetReturnPowerLevel','AnimTask_GetFrustrationPowerLevel'].includes(node.args[0]))requiredContext.add('friendship');
        if(['AnimTask_CreateRaindrops'].includes(node.args[0]))limitations.add('source-visual-rng-sequence-adapted');
        if(node.args[0]==='AnimTask_IsPowerOver99'||node.args[0]==='AnimTask_HorizontalShake'&&node.values?.[3]===0)requiredContext.add('movePower');
        if(node.args[0]==='AnimTask_ShakeTargetBasedOnMovePowerOrDmg')requiredContext.add(node.values?.[2]===0?'movePower':'moveDamage');
      } else if (AUDIO.has(node.op)) limitations.add('original-audio-not-ported');
      else if (LAYERS.has(node.op)) limitations.add('browser-layer-compositor-not-gba-bg-obj');
      else if (!CONTROL.has(node.op)) unsupported.add('command:' + node.op);
      if (node.op === 'loadspritegfx' && !data.assets[node.args[0]]) unsupported.add('asset:' + node.args[0]);
      if(['choosetwoturnanim','jumpifmoveturn'].includes(node.op))requiredContext.add('moveTurn');
    }
    // The adapter maps GBA 240x160 offsets onto live battler anchors. It does not
    // recreate GBA battler picture offsets, scanlines or the original sound driver.
    limitations.add('live-stage-anchor-adaptation');
    return {handled:unsupported.size === 0, exact:false, unsupported:[...unsupported], limitations:[...limitations],requiredContext:[...requiredContext],move};
  }

  function tableFor(template, field, index) {
    const tables = template.tables || {}, reference = template[field];
    const pointer=/^&?(\w+)(?:\[(\d+)\])?$/.exec(reference),name=pointer?.[1]||reference;
    index+=Number(pointer?.[2]||0);
    if (name === 'gDummySpriteAnimTable') return [{op:'frame',args:[0,1]},{op:'end',args:[]}];
    if (name === 'gDummySpriteAffineAnimTable') return [{op:'end',args:[]}];
    let table = tables[name];
    if (!table) throw new Error('Unsupported animation table:' + name);
    if (typeof table[0] === 'string') table = tables[table[index]];
    if (!table) throw new Error('Animation index outside source table:' + name + ':' + index);
    return table;
  }

  // ANIMCMD durations and tile offsets remain source values, including flips.
  function animation(commands, affine) {
    let pc = 0, delay = 0, ended = false, tile = 0, hFlip = false, vFlip = false;
    let sx = 256, sy = 256, rotation = 0, delta = [0,0,0], loopCounter = 0;
    function step() {
      if (ended) return;
      if (delay > 0) {
        if (affine) { sx = s16(sx + delta[0]); sy = s16(sy + delta[1]); rotation = (rotation + delta[2]) & 255; }
        delay--;
        return;
      }
      for (let budget = 0; budget < 128; budget++) {
        const command = commands[pc++];
        if (!command) throw new Error('Animation table missing end');
        const args = command.args || [];
        if (args.some(value => value === null)) throw new Error('Unknown source animation expression');
        if (command.op === 'end' || affine && command.op === 'end_alt') { ended = true; return; }
        if (command.op === 'jump') { pc = args[0]; continue; }
        if (command.op === 'loop') {
          if(loopCounter)loopCounter--;else loopCounter=args[0];
          if(loopCounter){let start=pc-2;while(start>0&&commands[start-1].op!=='loop')start--;pc=start;}
          continue;
        }
        if (command.op !== 'frame') throw new Error('Unsupported animation command:' + command.op);
        if (affine) {
          if (args[3] === 0) { sx = s16(args[0]); sy = s16(args[1]); rotation = args[2] & 255; return; }
          delta = args.slice(0,3).map(s16); delay = Math.max(0, args[3] - 1);
          sx = s16(sx + delta[0]); sy = s16(sy + delta[1]); rotation = (rotation + delta[2]) & 255;
        } else {
          tile = args[0]; hFlip = !!command.hFlip; vFlip = !!command.vFlip;
          delay = Math.max(0, args[1] - 1);
        }
        return;
      }
      throw new Error('Animation command budget exceeded');
    }
    step();
    return {step, get ended(){return ended;}, get state(){return {tile,hFlip,vFlip,sx,sy,rotation};}};
  }

  function createMachine({data, entry, context = {}, adapter = {}, maxFrames = 3600}) {
    const nodes = nodeIndex(data), args = new Int16Array(16);
    for (let i = 0; i < Math.min(16, context.args?.length || 0); i++) args[i] = s16(context.args[i]);
    let pc = entry, returnAddress = null, frame = 0, waitCounter = null, done = false, canceled = false;
    let serial = 0, failure = null, soundWaitFrames = 0;
    const jobs = [], sprites = [], loaded = new Set(), trace = [], unsupported = new Set();
    const cloneHandles=new Set();
    let cryVoice=null;
    const cryActive=()=>Boolean(cryVoice&&frame<cryVoice.endFrame);
    function playCry(species,mode){
      const row=data.cries?.[species];
      if(!cryAudio||!row)throw new Error('Missing authoritative source cry species '+species);
      const plan=cryAudio.plan(row,mode),pan=adjustSoundPan(-64);
      cryVoice={species,mode,plan,endFrame:frame+plan.frames};
      adapter.cry?.({species,mode,plan,pan,frame});
    }
    let visualRandomState=Number(context.visualRandomSeed)>>>0;
    const visualRandom=()=>{visualRandomState=(Math.imul(visualRandomState,0x41c64e6d)+0x6073)>>>0;return visualRandomState>>>16;};
    const battlers = [context.attacker || {side:'player'}, context.target || {side:'foe'}, context.attackerPartner || null, context.targetPartner || null];
    function adjustSoundPan(pan, simple = false) {
      const attackerIsPlayer = battlers[0].side === 'player';
      const targetIsPlayer = battlers[1].side === 'player';
      if (context.statusAnimation) return attackerIsPlayer ? -64 : 63;
      if (simple) return attackerIsPlayer ? pan : -pan;
      if (attackerIsPlayer && targetIsPlayer) {
        if (pan === 63) pan = -64;
        else if (pan !== -64) pan = -pan;
      } else if (!attackerIsPlayer && !targetIsPlayer) {
        if (pan === -64) pan = 63;
      } else if (!attackerIsPlayer) {
        pan = -pan;
      }
      return clamp(pan,-64,63);
    }
    const panIncrement = (from,to,step) => Math.sign(to-from)*Math.abs(step);
    function soundPanSweep(node, op) {
      let pan=value(node,1),target=value(node,2),step=value(node,3),timer=0;
      const interval=value(node,4);
      if (op === 'panse') {
        pan=adjustSoundPan(pan);
        target=adjustSoundPan(target);
        step=panIncrement(pan,target,step);
      } else if (op === 'panse_adjustall') {
        pan=adjustSoundPan(pan,true);
        target=adjustSoundPan(target,true);
        step=adjustSoundPan(step,true);
      }
      const increasing=pan<target;
      const job=addJob(()=>{
        if (timer++<interval) return;
        timer=0;
        pan+=step;
        if (step===0 || (increasing?pan>=target:pan<=target)) {
          pan=target;
          job.dead=true;
        }
        adapter.sound?.('setpan',[pan]);
      },'sound');
      adapter.sound?.('playsewithpan',[node.args[0],pan]);
    }
    const offsets = battlers.map(() => ({x:0,y:0}));
    const paletteStates=new Map();
    let rainbowNotes=false,healBellNotes=false,moonlightEnd=false,customPan=0;
    let normalFade=null;
    let backgroundFadeState=0,backgroundId=null;
    const backgroundOffset={x:0,y:0};
    const bgByValue=value=>Object.keys(data.backgrounds||{}).find(key=>data.constants[key]===value);
    function changeBackground(id){
      if(id!==null&&!data.backgrounds?.[id])throw new Error('Missing imported source background:'+id);
      backgroundId=id;adapter.background?.(id,id===null?null:data.backgrounds[id]);
    }
    function fadeBackground(id){
      backgroundFadeState=1;let phase=0,amount=0,timer=0;
      const job=addJob(()=>{
        if(phase===0){normalFade=null;amount=0;phase=1;return;}
        if(phase===1){if(++amount>16){amount=16;phase=2;}adapter.backgroundFade?.(amount);return;}
        if(phase===2){backgroundFadeState=2;phase=3;return;}
        if(phase===3){changeBackground(id);amount=16;phase=4;return;}
        if(phase===4){if(--amount<0){amount=0;phase=5;}adapter.backgroundFade?.(amount);return;}
        backgroundFadeState=0;job.dead=true;
      },'background');
    }
    const palette=(selector,amount,color)=>{
      const change={selector,amount:clamp(amount,0,16),color:color&32767};paletteStates.set(JSON.stringify(selector),change);adapter.palette?.(change);
    };
    function updateNormalFade(){
      const fade=normalFade;if(!fade)return;
      if(fade.finishing!==null){if(fade.finishing===4)normalFade=null;else fade.finishing++;return;}
      if(!fade.obj){if(fade.timer<fade.delay){fade.timer++;return;}fade.timer=0;}
      const selector=typeof fade.selector==='number'?(fade.obj?fade.selector&~97:fade.selector&97):fade.selector;
      if(typeof selector!=='number'||selector)palette(selector,fade.amount,fade.color);
      fade.obj^=1;
      if(!fade.obj){if(fade.amount===fade.target)fade.finishing=0;else fade.amount=fade.amount<fade.target?Math.min(fade.target,fade.amount+fade.delta):Math.max(fade.target,fade.amount-fade.delta);}
    }
    function beginNormalFade(selector,delay,start,target,color){
      if(normalFade)return false;
      const signedDelay=(delay<<24)>>24;
      normalFade={selector,delay:Math.max(0,signedDelay),timer:Math.max(0,signedDelay),amount:start,target,color,delta:2+Math.max(0,-signedDelay),obj:0,finishing:null};
      updateNormalFade();return true;
    }
    const coord = id => ({x:battlers[id]?.sourceX ?? battlers[id]?.x ?? (id===0?48:192),y:battlers[id]?.sourceY ?? battlers[id]?.y ?? (id===0?112:48)});
    const sin = (index,amplitude) => (data.sineTable[index&255]*amplitude)>>8;
    const targetFor = id => id === 8 ? 0 : id >= 0 && id < 4 ? id : ({4:context.playerLeft,5:context.playerRight,6:context.foeLeft,7:context.foeRight})[id];
    const offset = (id,x,y,recoilOrigin) => { if (offsets[id]) { offsets[id].x=s16(x); offsets[id].y=s16(y); adapter.offset?.(id,offsets[id],recoilOrigin); } };
    const value = (node,index) => {
      const val = node.values?.[index] ?? (Number.isFinite(Number(node.args[index])) ? Number(node.args[index]) : data.constants?.[node.args[index]]);
      if (!Number.isFinite(val)) throw new Error('Unknown expression:' + node.args[index]);
      return s16(val);
    };
    const transfer = (node,kind) => {
      const edge = node.edges.find(edge => edge.kind === kind);
      if (!edge) throw new Error('Missing ' + kind + ' edge at ' + node.id);
      return edge.to;
    };
    const advance = node => { pc = transfer(node,'next'); };
    const branch = (node,test) => { pc = transfer(node,test ? 'branch' : 'fallthrough'); };
    const assignArgs = (node,start) => { for (let i=start;i<node.args.length;i++) args[i-start]=value(node,i); };
    function addJob(step,kind='visual') {
      if (jobs.length + sprites.length >= 64) throw new Error('Source object limit exceeded');
      const job = {id:serial++,step,kind,dead:false}; jobs.push(job); return job;
    }
    function taskSprite(template,where,lifetime){
      const {who=1,x=0,y=0,tileBase=0,subpriority=2,detached=false,flicker=0,initialAge=0,animIndex=0,affineIndex=0}=where;
      const state={id:serial++,template,who,x,y,x2:0,y2:0,tileBase,subpriority,detached,hidden:false,dead:false,
        anim:animation(tableFor(template,'anims',animIndex),false),affine:animation(tableFor(template,'affineAnims',affineIndex),true)};
      let age=initialAge;
      state.step=()=>{if(++age===lifetime){state.dead=true;adapter.destroySprite?.(state);}else if(flicker&&age%flicker===0)state.hidden=!state.hidden;};
      if(sprites.length+jobs.length>=64)throw new Error('Source object limit exceeded');
      adapter.createSprite?.(state);sprites.push(state);return state;
    }
    function destroyTaskSprite(sprite){
      sprite.dead=true;adapter.destroySprite?.(sprite);
    }
    function taskArc(sprite,to,duration,amplitude){
      const origin=sprite.who===-1?{x:0,y:0}:coord(sprite.who);
      const dx=to.x-origin.x-sprite.x,dy=to.y-origin.y-sprite.y;
      const vx=Math.trunc(Math.abs(dx)*256/duration)&~1,vy=Math.trunc(Math.abs(dy)*256/duration)&~1;
      const angleStep=Math.trunc(32768/duration);let tick=0;
      return ()=>{
        if(tick===duration)return true;
        tick++;sprite.x2=(dx<0?-1:1)*((vx*tick)>>8);
        sprite.y2=(dy<0?-1:1)*((vy*tick)>>8)+sin((angleStep*tick)>>8,amplitude);
        return false;
      };
    }
    // Task affines advance on their own frame counter, separate from sprite OAM tables.
    function battlerAffine(id,frames,onStep) {
      let index=0,tick=0,age=0,sx=256,sy=256;
      const height=battlers[id]?.sourceHeight||64;
      const job=addJob(()=>{
        if(index>=frames.length){
          offset(id,0,0);adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});job.dead=true;return;
        }
        const [dx,dy,length]=frames[index];
        sx+=dx;sy+=dy;
        adapter.affineBattler?.(id,{sx,sy,rotation:0});
        offset(id,onStep?.(++age)??offsets[id].x,Math.trunc((height-Math.min(128,Math.trunc(height*256/sy)))/2));
        if(++tick===length){index++;tick=0;}
      });
      return job;
    }
    function miniStar(x,y,subpriority) {
      const tileBase=(visualRandom()&3)===0?4:5;
      const dy=visualRandom()&7;
      const star=taskSprite(data.templates.gMiniTwinklingStarSpriteTemplate,{who:-1,x,y,tileBase,subpriority,detached:true},61);
      star.y2=dy>3?-dy:dy;
      let age=0,timer=0;
      star.step=()=>{
        if(++age<30){if(++timer===2){star.hidden=!star.hidden;timer=0;}}
        else{
          if(timer===2)star.hidden=false;
          if(timer===3){star.hidden=true;timer=-1;}
          timer++;
        }
        if(age>60){star.dead=true;adapter.destroySprite?.(star);}
      };
    }
    function task(name) {
      if(CRY_TASKS.has(name)){
        if(name==='SoundTask_WaitForCry'){
          let age=0;const job=addJob(()=>{if(age<2)age++;else if(!cryActive())job.dead=true;});job.step();return;
        }
        const echo=name==='SoundTask_PlayCryWithEcho',id=echo?0:targetFor(args[0]);
        if((args[0]===1||args[0]===3)&&!echo&&!battlers[id])return;
        const species=echo?context.cryDisplaySpecies:(id===0?context.crySpecies:battlers[id]?.crySpecies);
        if(!Number.isInteger(species)||!data.cries?.[species])throw new Error('Missing authoritative '+(echo?'cryDisplaySpecies':'crySpecies'));
        if(name==='SoundTask_PlayCryHighPitch'){playCry(species,'highPitch');return;}
        const growl=args[1]===255;
        playCry(species,echo?'echoStart':growl?'growl1':'roar1');
        let age=0;const job=addJob(()=>{
          if(age<2){age++;return;}
          if(!cryActive()){playCry(species,echo?'echoEnd':growl?'growl2':'roar2');job.dead=true;}
        });return;
      }
      if(name==='AnimTask_GetBattleTerrain'){args[0]=context.battleTerrain??8;return;}
      if(name==='AnimTask_SetCamouflageBlend'){
        const colors=[[12,24,2],[0,15,2],[30,24,11],[0,0,18],[11,22,31],[11,22,31],[22,16,10],[14,9,3],[31,31,31],[31,31,31]];
        const rgb=colors[context.battleTerrain??8];args[4]=rgb[0]|rgb[1]<<5|rgb[2]<<10;
        beginNormalFade(args[0],args[1],args[2],args[3],args[4]);const job=addJob(()=>{if(!normalFade)job.dead=true;});return;
      }
      if(name==='AnimTask_EruptionLaunchRocks'||name==='AnimTask_WaterSpoutLaunch'){
        const water=name==='AnimTask_WaterSpoutLaunch',player=battlers[0]?.side==='player',center=coord(0);
        let phase=0,timer=0,toggles=0,age=0,baseY=0,active=0,sx=256,sy=256,squash=null;
        const foot=()=>Math.trunc(((battlers[0]?.sourceHeight||64)-Math.min(128,Math.trunc((battlers[0]?.sourceHeight||64)*256/sy)))/2);
        const prepare=(from,to,duration)=>{sx=from[0];sy=from[1];squash={to,left:duration,dx:Math.trunc((to[0]-sx)/duration),dy:Math.trunc((to[1]-sy)/duration)};};
        const deform=()=>{
          if(--squash.left){sx+=squash.dx;sy+=squash.dy;}else [sx,sy]=squash.to;
          adapter.affineBattler?.(0,{sx,sy,rotation:0});offset(0,offsets[0].x,baseY+(squash.left?foot():0));return squash.left;
        };
        const spawn=()=>{
          if(water){
            const quarter=Math.floor((context.attackerMaxHp??100)/4),hp=context.attackerHp??100;
            const level=[0,1,2].find(i=>hp<quarter*(i+1))??3,increment=4-level,template=data.templates.gSmallWaterOrbSpriteTemplate;
            let angle=172;
            for(let index=0;index<20;index+=increment){
              const orb=taskSprite(template,{who:-1,x:center.x,y:center.y+baseY,subpriority:1},240);
              let fx=orb.x*16,fy=orb.y*16;
              const vx=sin(angle+64,64)+(index%6)*3,vy=sin(angle,64)+(index%3)*3;
              angle=(angle+increment*2)&255;
              orb.step=()=>{fx=s16(fx+vx);fy=s16(fy+vy);orb.x=fx>>4;orb.y=fy>>4;
                if(orb.x<-8||orb.x>248||orb.y<-8||orb.y>120){active--;destroyTaskSprite(orb);}orb.anim.step();};
              if(active&1)orb.step();active++;
            }
          }else{
            const template=data.templates.gEruptionLaunchRockSpriteTemplate;
            const speeds=[[-2,-5],[-1,-1],[3,-6],[4,-2],[2,-8],[-5,-5],[4,-7]];
            for(let index=0;index<7;index++){
              const rock=taskSprite(template,{who:-1,x:center.x+(player?-12:16),y:center.y+baseY-64+(player?74:44),tileBase:(index%5)*4+64,subpriority:2},240);
              const [vx,vy]=speeds[index];let fx=rock.x*8,fy=rock.y*8,delay=0,stage=0;
              active++;
              rock.step=()=>{if(++delay>2){delay=0;stage++;fy=s16(fy+stage*stage);}fx=s16(fx+vx*8*(player?1:-1));fy=s16(fy+vy*8);rock.x=fx>>3;rock.y=fy>>3;
                if(rock.x<-8||rock.x>248||rock.y<-8||rock.y>120){active--;destroyTaskSprite(rock);}rock.anim.step();};
            }
          }
        };
        const job=addJob(()=>{
          if(phase===0){prepare([256,256],[224,512],32);phase=1;}
          if(phase===1){
            if(++timer>1){timer=0;toggles++;offset(0,toggles&1?3:-3,offsets[0].y);if(water&&(toggles&1))baseY++;}
            if(!water&&!player&&++age>4){age=0;baseY++;}
            if(!deform()){offset(0,0,baseY+(water?0:foot()));timer=toggles=age=0;phase=2;}
          }else if(phase===2){
            if(++timer>4){prepare([224,512],[384,water?224:player?192:240],water?8:6);timer=0;phase=3;}
          }else if(phase===3){
            if(!deform()){if(!water)spawn();timer=toggles=age=0;phase=4;}
          }else if(phase===4){
            if(water){spawn();phase=5;}
            else{
              if(++timer>1){timer=0;toggles++;offset(0,offsets[0].x,offsets[0].y+(toggles&1?3:-3));}
              if(++age>24){if(toggles&1)offset(0,offsets[0].x,offsets[0].y-3);prepare([384,player?192:240],[256,256],8);timer=toggles=0;phase=6;}
            }
          }else if(phase===5){
            if(++timer>1){timer=0;toggles++;offset(0,offsets[0].x,offsets[0].y+(toggles&1?2:-2));
              if(toggles===10){prepare([384,224],[256,256],8);timer=toggles=0;phase=6;}}
          }else if(phase===6){
            if(water||!player)baseY--;
            if(!deform()){baseY=0;offset(0,0,0);adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});phase=7;}
          }else if(!active)job.dead=true;
        });return;
      }
      if(name==='AnimTask_WaterSpoutRain'){
        const quarter=Math.floor((context.attackerMaxHp??100)/4),hp=context.attackerHp??100;
        const level=[0,1,2].find(i=>hp<quarter*(i+1))??3,total=level*5+5,player=battlers[0]?.side==='player';
        const left=player?136:16,baseY=player?40:80,template=data.templates.gSmallWaterOrbSpriteTemplate;
        let x=left+49,angle=0,timer=0,spawned=0,active=0,landed=false,shaken=false;
        const job=addJob(()=>{
          if(landed&&!shaken){shaken=true;args[0]=1;args[1]=0;args[2]=12;task('AnimTask_HorizontalShake');args[0]=3;task('AnimTask_HorizontalShake');}
          if(spawned===total){if(!active)job.dead=true;return;}
          if(++timer<=2)return;timer=0;spawned++;
          const end=((data.sineTable[angle]+3)>>4)+baseY,drop=taskSprite(template,{who:-1,x,y:0,subpriority:0},160);
          active++;angle=(angle+39)&255;x=((Math.imul(x,1103515245)+12345)|0)%98+left;
          drop.step=()=>{
            drop.y+=8;drop.anim.step();if(drop.y<end)return;
            landed=true;destroyTaskSprite(drop);
            const splash=taskSprite(data.templates.gWaterHitSplatSpriteTemplate,{who:-1,x:drop.x,y:drop.y,affineIndex:3,subpriority:1},24);
            let age=0;splash.step=()=>{if(++age%2===0)splash.hidden=!splash.hidden;if(age===24){active--;destroyTaskSprite(splash);}splash.anim.step();splash.affine.step();};
          };
        });return;
      }
      if(name==='AnimTask_UproarDistortion'){battlerAffine(args[0]?1:0,[[-12,8,4],[20,-20,4],[-8,12,4]]);return;}
      if(name==='AnimTask_AttackerStretchAndDisappear'){
        const job=battlerAffine(0,[[96,-13,8]]),step=job.step;
        job.step=()=>{step();if(job.dead)adapter.layer?.('invisible',[0]);};return;
      }
      if(name==='AnimTask_ExtremeSpeedImpact'){
        const shift=battlers[1]?.side==='player'?8:-8,direction=shift>0?-1:1;
        let phase=0,timer=0,toggles=0,remaining=3;
        const job=addJob(()=>{
          if(phase===0){offset(1,offsets[1].x+shift,offsets[1].y);timer=toggles=0;phase=1;}
          else if(phase===1){
            if(++timer>1){timer=0;toggles++;offset(1,offsets[1].x+(toggles&1?6:-6),offsets[1].y);
              if(toggles>4){offset(1,offsets[1].x-6,offsets[1].y);phase=2;}}
          }else if(phase===2)phase=--remaining?0:3;
          else{offset(1,offsets[1].x+direction,offsets[1].y);if(offsets[1].x===0)job.dead=true;}
        });return;
      }
      if(name==='AnimTask_ExtremeSpeedMonReappear'){
        let timer=0,toggles=0;
        const job=addJob(()=>{if(++timer>1){timer=0;toggles++;adapter.layer?.(toggles&1?'visible':'invisible',[0]);if(toggles>=14){adapter.layer?.('visible',[0]);job.dead=true;}}});return;
      }
      if(name==='AnimTask_SpeedDust'){
        const template=data.templates.gSpeedDustSpriteTemplate;
        const points=[[30,28],[-20,24],[16,26],[-10,28]];
        let timer=4,spawned=0,active=0,flickerTimer=0,toggles=0,hidden=false,phase=0,second=false;
        const job=addJob(()=>{
          if(phase===0){if(++flickerTimer>1){flickerTimer=0;hidden=!hidden;if(++toggles>20){if(!second){toggles=0;phase=1;}else phase=2;}}}
          else if(phase===1){hidden=false;if(++flickerTimer>20){second=true;phase=0;}}
          else hidden=true;
          if(spawned===24){if(!active)job.dead=true;return;}
          if(++timer<=4)return;timer=0;
          const [x,y]=points[spawned++%4],dust=taskSprite(template,{who:0,x,y,subpriority:0},90);active++;
          dust.step=()=>{dust.hidden=hidden;if(dust.anim.ended){active--;destroyTaskSprite(dust);}dust.anim.step();};
        });return;
      }
      if(name==='AnimTask_CreateSpotlight'||name==='AnimTask_RemoveSpotlight'){
        adapter.spotlight?.(name==='AnimTask_CreateSpotlight');return;
      }
      if(name==='AnimTask_HardwarePaletteFade'){
        const [,delay,initial,target,reset]=args;
        let coefficient=initial,timer=delay;
        adapter.hardwareBrightness?.(coefficient);
        const job=addJob(()=>{
          if(timer<delay){timer++;return;}timer=0;
          if(coefficient===target){if(reset)adapter.hardwareBrightness?.(0);job.dead=true;return;}
          coefficient+=Math.sign(target-coefficient);adapter.hardwareBrightness?.(coefficient);
        });return;
      }
      if(name==='AnimTask_AllocBackupPalBuffer'||name==='AnimTask_FreeBackupPalBuffer'){
        adapter.paletteBuffer?.(name==='AnimTask_AllocBackupPalBuffer'?'allocate':'free');return;
      }
      if(name==='AnimTask_CopyPalUnfadedToBackup'||name==='AnimTask_CopyPalUnfadedFromBackup'||name==='AnimTask_CopyPalFadedToUnfaded'){
        adapter.paletteBuffer?.(name==='AnimTask_CopyPalUnfadedToBackup'?'backup':name==='AnimTask_CopyPalUnfadedFromBackup'?'restore':'freeze',args[0],args[1]);return;
      }
      if(name==='AnimTask_SquishAndSweatDroplets'){
        const [who,repeats]=args,id=who?1:0;
        if(!repeats)return;
        const frames=Array.from({length:repeats},()=>[[-16,16,6],[16,-16,12],[-16,16,6]]).flat();
        const center=coord(id);
        battlerAffine(id,frames,age=>{
          const step=(age-1)%24+1;
          if(step===6||step===18){
            const dx=step===6?30:18,dy=step===6?20:-20;
            for(let index=0;index<4;index++){
              const sign=index<2?-1:1,outer=index%2;
              const drop=taskSprite(data.templates.gFacadeSweatDropSpriteTemplate,
                {who:-1,x:center.x+sign*(dx+4*outer),y:center.y+dy+6*outer},7);
              let left=7;
              drop.step=()=>{drop.x2+=sign*2;drop.y2--;if(--left===0)destroyTaskSprite(drop);};
            }
          }
          return 0;
        });
        return;
      }
      if(name==='AnimTask_FacadeColorBlend'){
        const colors=[[28,25,1],[28,21,5],[27,18,8],[27,14,11],[26,10,15],[26,7,18],
          [25,3,21],[25,0,25],[25,0,23],[25,0,20],[25,0,16],[25,0,13],
          [26,0,10],[26,0,6],[26,0,3],[27,0,0],[27,1,0],[27,5,0],
          [27,9,0],[27,12,0],[28,16,0],[28,19,0],[28,23,0],[29,27,0]];
        const [who,duration]=args,selector={battlers:[who?1:0],background:false};
        let age=0;
        const job=addJob(()=>{
          if(age===duration){palette(selector,0,0);job.dead=true;return;}
          const [r,g,b]=colors[age++%24];palette(selector,8,r|g<<5|b<<10);
        });return;
      }
      if(name==='SoundTask_AdjustPanningVar'){
        const [start,end,increment,delay]=args;
        const target=adjustSoundPan(end);
        let pan=adjustSoundPan(start),timer=0;
        const step=panIncrement(pan,target,increment);
        const job=addJob(()=>{
          if(timer++===delay){timer=0;pan=clamp(pan+step,-64,63);}
          customPan=pan;
          if(pan===target)job.dead=true;
        });job.step();return;
      }
      if(name==='AnimTask_BlendColorCycleByTag'){
        const [tagId,delay,count,initial,target,color]=args;
        const tag=Object.keys(data.assets).find(key=>data.constants[key]===tagId);
        if(!tag)throw new Error('Unknown source palette tag:'+tagId);
        let cycle=1;
        beginNormalFade({tag},delay,0,target,color);
        const job=addJob(()=>{
          if(normalFade)return;
          if(cycle===count){job.dead=true;return;}
          const reversed=cycle%2===1;
          beginNormalFade({tag},delay,reversed?target:initial,++cycle===count?0:reversed?initial:target,color);
        });return;
      }
      if(name==='AnimTask_ElectricChargingParticles'){
        const [who,count,delay,ramp]=args,center=coord(who?1:0);
        const template=data.templates.gElectricChargingParticlesSpriteTemplate;
        const points=[[58,-60],[-56,-36],[8,-56],[-16,56],[58,-10],[-58,10],[48,-18],[-8,56],
          [16,-56],[-58,-42],[58,30],[-48,40],[12,-48],[48,-12],[-56,18],[48,48]];
        let spawned=0,active=0,timer=0;
        const job=addJob(()=>{
          if(spawned===count){if(!active)job.dead=true;return;}
          if(++timer<=delay)return;
          timer=0;
          const [x,y]=points[spawned&15],duration=40-5*Math.min(6,Math.floor(spawned/ramp));
          const orb=taskSprite(template,{who:-1,x:center.x+x,y:center.y+y,subpriority:2},100);
          const travel=taskArc(orb,center,duration,0);
          spawned++;active++;
          let started=false;
          orb.step=()=>{
            if(!started){
              if(orb.anim.ended){started=true;orb.anim=animation(tableFor(template,'anims',1),false);}
            }else if(travel()){active--;destroyTaskSprite(orb);}
            orb.anim.step();orb.affine.step();
          };
        });return;
      }
      if(name==='AnimTask_ShockWaveProgressingBolt'){
        const from=coord(0),to=coord(1),stride=Math.trunc((to.x-from.x)/5);
        const template=data.templates.sShockWaveProgressingBoltSpriteTemplate;
        let line=0,y=Math.round(from.y),end=4,step=-1,tile=7,delay=0,active=0,age=0;
        const job=addJob(()=>{
          age++;
          if(line===5){if(!active)job.dead=true;return;}
          if(delay>0){delay--;return;}
          const bolt=taskSprite(template,{who:-1,x:from.x+line*stride,y,tileBase:tile,subpriority:35},13);
          let remaining=13;active++;
          bolt.step=()=>{if(--remaining===0){active--;destroyTaskSprite(bolt);}};
          tile=(tile+step)&7;
          if(step===1&&tile===0)adapter.sound?.('playsewithpan',['SE_M_THUNDERBOLT',Math.trunc((-64+line*42)*(battlers[0]?.side==='player'?1:-1))]);
          if(step===-1?y<=end:y>=end){
            line++;
            if(line<5){
              delay=Math.max(5,12-age);step=line%2?1:-1;
              y=step===1?4:68;end=step===1?68:4;tile=step===1?0:7;
            }
          }else y+=step*8;
        });return;
      }
      if(name==='AnimTask_ShockWaveLightning'){
        const target=coord(1),bottom=Math.round(target.y)+32,template=data.templates.gLightningSpriteTemplate;
        let y=((bottom-17)%32+32)%32-15,age=0,active=0;
        const job=addJob(()=>{
          if(y>bottom){if(!active)job.dead=true;return;}
          if(++age%2)return;
          const bolt=taskSprite(template,{who:-1,x:target.x,y,subpriority:4},90);y+=32;active++;
          bolt.step=()=>{if(bolt.anim.ended){active--;destroyTaskSprite(bolt);}bolt.anim.step();bolt.affine.step();};
        });return;
      }
      if(name==='AnimTask_VoltTackleBolt'){
        const wave=args[0],mirror=battlers[0]?.side==='player'?1:-1,from=coord(0),to=coord(1);
        const template=data.templates.gVoltTackleBoltSpriteTemplate;
        let x,y,end;
        if(wave===0){x=from.x;y=from.y;end=120+128*mirror;}
        else if(wave===4){x=120-128*mirror;y=to.y;end=to.x-32*mirror;}
        else{
          const positive=Boolean(wave%2)=== (mirror<0);
          x=positive?-16:256;end=positive?256:-16;y=mirror===1?80-wave*10:wave*10+40;
        }
        const direction=x<end?1:-1;
        let active=0,done=false;
        const job=addJob(()=>{
          if(done){if(!active)job.dead=true;return;}
          for(let n=0;n<2&&!done;n++){
            const bolt=taskSprite(template,{who:-1,x,y,subpriority:35},13);
            let remaining=13;active++;
            bolt.step=()=>{if(--remaining===0){active--;destroyTaskSprite(bolt);}bolt.anim.step();bolt.affine.step();};
            x+=16*direction;done=direction>0?x>=end:x<=end;
          }
        });return;
      }
      if(name==='AnimTask_VoltTackleAttackerReappear'){
        const sign=battlers[0]?.side==='player'?1:-1;
        offset(0,-32*sign,0);
        let age=0;
        const job=addJob(()=>{
          const tick=++age;
          if(tick===51){adapter.layer?.('visible',[0]);job.dead=true;return;}
          if(tick%2)return;
          offset(0,Math.min(0,-32+tick)*sign,0);
          adapter.layer?.((tick/2)%2?'invisible':'visible',[0]);
        });return;
      }
      if(name==='GetIsDoomDesireHitTurn'){args[7]=context.moveTurn===2?1:0;return;}
      if(name==='AnimTask_SetAnimTargetToBattlerTarget')return; // The delayed-hit entry is already passed the damaged slot.
      if(name==='AnimTask_DoomDesireLightBeam'){
        const mon=battlers[1],player=mon?.side==='player',double=Boolean(battlers[2]||battlers[3]);
        const base=double?(player?(mon?.right?-20:14):(mon?.right?-115:-155)):(player?-10:-135);
        const positions=[120,80,40,0],hold=[0,0,0,50];
        let position=0,phase=0,timer=0,back=0;
        const wave=()=>adapter.wave?.({x:base+(positions[position]||0)*(player?-1:1),y:0,coefficient:3});
        adapter.wave?.({asset:data.taskBackgrounds.morningSun,x:base,y:0,top:0,bottom:160,coefficient:3,ownPalette:true});
        const job=addJob(()=>{
          if(phase===0){wave();phase=1;return;}
          if(phase===1){
            back=Math.max(5,back-1);adapter.backgroundFade?.(16-Math.round(back*16/13));
            if(back===5){phase=2;timer=0;}
          }else if(phase===2){
            if(++timer>hold[position])phase=3;
          }else{
            back=Math.min(13,back+1);adapter.backgroundFade?.(16-Math.round(back*16/13));
            if(back===13){
              if(++position<positions.length)phase=0;
              else{adapter.wave?.({clear:true});adapter.backgroundFade?.(0);job.dead=true;}
            }
          }
        });return;
      }
      if(name==='AnimTask_GetSeismicTossDamageLevel'){
        const damage=context.moveDamage;
        args[7]=damage<33?0:damage<66?1:2;return;
      }
      if(name==='AnimTask_MoveSeismicTossBg'){
        let age=0,velocity=200;
        const job=addJob(()=>{
          backgroundOffset.y+=Math.trunc(velocity/10);velocity-=3;
          adapter.backgroundOffset?.(backgroundOffset);
          if(age++===120)job.dead=true;
        });job.step();return;
      }
      if(name==='AnimTask_SeismicTossBgAccelerateDownAtEnd'){
        const y=backgroundOffset.y;
        let amplitude=0;
        const job=addJob(()=>{
          amplitude=(amplitude+80)&255;
          backgroundOffset.y=y+sin(68,amplitude);
          if(args[7]===0xFFF){backgroundOffset.y=0;job.dead=true;}
          adapter.backgroundOffset?.(backgroundOffset);
        });job.step();return;
      }
      if(name==='AnimTask_IsFuryCutterHitRight'){args[7]=(context.combo??1)&1;return;}
      if(name==='AnimTask_GetFuryCutterHitCount'){args[7]=context.combo??1;return;}
      if(name==='AnimTask_GetRolloutCounter'){args[args[0]]=(context.combo??1)-1;return;}
      if(name==='AnimTask_IsHealingMove'){args[7]=context.healing?1:0;return;}
      if(name==='AnimTask_Rollout'){
        const count=clamp(context.combo??1,1,5),from=coord(0),to=coord(1);
        const duration=count===1?32:48-8*count;
        const dx=Math.trunc((to.x-from.x)*8/duration);
        const dy=battlers[0]?.side===battlers[1]?.side?0:Math.trunc((to.y-from.y)*8/duration);
        const template=count===1?data.templates.gRolloutMudSpriteTemplate:data.templates.gRolloutRockSpriteTemplate;
        const tileBase=count===1?0:count<=3?80:count===4?64:48;
        const interval=Math.max(1,(duration>>3)-1),mirror=battlers[0]?.side==='player'?1:-1;
        let age=0,sign=1,active=0,pan=-64*mirror;
        const panStep=Math.trunc(127*mirror/duration);
        const job=addJob(()=>{
          const frame=++age;
          if(frame<=10){
            offset(0,(-dx*frame)>>3,(-dy*frame)>>3);
            adapter.sound?.('playsewithpan',['SE_M_HEADBUTT',pan]);return;
          }
          if(frame<=30)return;
          if(frame<=40){offset(0,(-dx*(40-frame))>>3,(-dy*(40-frame))>>3);return;}
          const progress=frame-40;
          if(progress<=duration&&progress%interval===0){
            const x=((Math.round(from.x*8)+dx*progress)>>3)+sign*4;
            const y=(Math.round((from.y+24)*8)+dy*progress)>>3;
            const particle=taskSprite(template,{who:-1,x,y,tileBase,subpriority:35},19);
            const move=taskArc(particle,{x:x+sign*20+count*3,y},18,-16-count*2);
            active++;sign=-sign;pan+=panStep;
            adapter.sound?.('playsewithpan',['SE_M_DIG',pan]);
            particle.step=()=>{if(move()){active--;destroyTaskSprite(particle);}};
          }
          if(progress>duration&&!active)job.dead=true;
        });return;
      }
      if(name==='AnimTask_LoadMusicNotesPals'||name==='AnimTask_FreeMusicNotesPals'){
        healBellNotes=name==='AnimTask_LoadMusicNotesPals';return;
      }
      if(name==='AnimTask_AlphaFadeIn'){
        let [a,b,toA,toB,interval]=args;
        let timer=0,ticks=0;
        adapter.layer?.('setalpha',[a,b]);
        const job=addJob(()=>{
          if(++timer<=interval)return;
          timer=0;
          if(++ticks&1)a+=Math.sign(toA-a);
          else b+=Math.sign(toB-b);
          adapter.layer?.('setalpha',[a,b]);
          if(a===toA&&b===toB)job.dead=true;
        });return;
      }
      if(name==='AnimTask_MoonlightEndFade'){
        const color=27|(29<<5)|(31<<10),mask=1|30;
        const tags=['ANIM_TAG_MOON','ANIM_TAG_GREEN_SPARKLE'];
        let age=0,phase=0;
        beginNormalFade(30,0,0,16,color);
        const job=addJob(()=>{
          if(phase===0){
            const tick=++age;
            if(tick<=16){
              const background=tick===16?color:((13*tick)>>3)|(((14*tick)>>3)<<5)|(((15*tick)>>3)<<10);
              palette(1,16,background);
            }
            tags.forEach(tag=>palette({tag},normalFade?.amount??16,color));
            if(tick>=16&&!normalFade){moonlightEnd=true;phase=1;age=0;}
          }else if(phase===1){
            if(++age===31){beginNormalFade(mask,0,16,0,color);phase=2;}
          }else if(!normalFade)job.dead=true;
        });return;
      }
      if(name==='AnimTask_HeartsBackground'){
        let age=0;
        adapter.wave?.({asset:data.taskBackgrounds.hearts,x:0,y:0,top:0,bottom:160,coefficient:0,ownPalette:true,behind:true});
        const job=addJob(()=>{
          if(++age===270){adapter.wave?.({clear:true});return;}
          if(age===271){job.dead=true;return;}
          const coefficient=age<=205?Math.min(16,Math.floor(age/4)):16-Math.floor((age-205)/4);
          adapter.wave?.({x:0,y:0,coefficient});
        });return;
      }
      if(name==='AnimTask_MorningSunLightBeam'){
        const base=battlers[0]?.side==='player'?-10:-135;
        const positions=[0,-24,24,-4],phaseLength=40;
        let age=0;
        const sound=()=>adapter.sound?.('playsewithpan',['SE_M_MORNING_SUN',adjustSoundPan(-64)]);
        adapter.wave?.({asset:data.taskBackgrounds.morningSun,x:base,y:0,top:0,bottom:160,coefficient:0,ownPalette:true});
        sound();
        const job=addJob(()=>{
          const tick=++age;
          if(tick===157){adapter.wave?.({clear:true});job.dead=true;return;}
          const cycle=Math.floor((tick-1)/phaseLength),elapsed=(tick-1)%phaseLength+1;
          if(elapsed===1&&cycle)sound();
          const coefficient=elapsed<=24?Math.floor(elapsed/2):Math.max(0,36-elapsed);
          adapter.wave?.({x:base+positions[cycle],y:0,coefficient});
        });return;
      }
      if(name==='AnimTask_TeeterDanceMovement'){
        const sign=battlers[0]?.side==='player'?1:-1;
        let age=0;
        const job=addJob(()=>{
          if(++age===161){offset(0,0,0);job.dead=true;return;}
          const slow=age<=128?(data.sineTable[(age*2)&255]>>3)*sign:0;
          const fast=data.sineTable[(age*8)&255]>>5;
          offset(0,slow+fast,0);
        });return;
      }
      if(name==='AnimTask_ExtrasensoryDistortion'){
        const mode=args[0],y=Math.round(coord(1).y),top=Math.max(0,y-32);
        const rows=Array(y+33-top).fill(0),shift=mode===2?4:5,step=mode===2?4:2,start=[64,192,0][mode];
        let age=0;
        const job=addJob(()=>{
          if(age===24){adapter.battlerScanlines?.(1,null);age++;return;}
          if(age===25){job.dead=true;return;}
          for(let row=0;row<rows.length;row++){
            const wave=data.sineTable[(start+row*step)&255]>>shift;
            rows[row]=-wave-Math.sign(wave)*(age&3);
          }
          adapter.battlerScanlines?.(1,{top,rows});age++;
        });return;
      }
      if(name==='AnimTask_TransparentCloneGrowAndShrink'){
        const id=targetFor(args[0])??0,clone=adapter.cloneBattler?.(id);
        const height=battlers[id]?.sourceHeight||64;
        if(clone)cloneHandles.add(clone);
        let age=0;
        const job=addJob(()=>{
          if(++age<=24){
            const angle=Math.min(age,24-age)*4;
            const scale=256-(data.sineTable[angle]>>1);
            adapter.affineClone?.(clone,scale,scale);
            adapter.moveClone?.(clone,0,Math.trunc((height-height*256/scale)/2),12/16);
          }else if(age===25){adapter.destroyClone?.(clone);cloneHandles.delete(clone);}
          else job.dead=true;
        });return;
      }
      if(name==='AnimTask_MoveSkyUppercutBg'){
        const sign=battlers[1]?.side==='player'?1:-1,delay=args[0];
        let age=0;
        const job=addJob(()=>{
          if(args[7]===-1){backgroundOffset.x=backgroundOffset.y=0;job.dead=true;}
          else{
            if(age++>delay)backgroundOffset.x+=5*sign;
            backgroundOffset.y+=11;
          }
          adapter.backgroundOffset?.(backgroundOffset);
        });job.step();return;
      }
      if(name==='AnimTask_FrozenIceCube'){
        const template=data.templates.sFrozenIceCubeSpriteTemplate;
        const parts=[[-16,-20,64,64,0],[-16,28,64,32,64],[32,-20,32,64,96],[32,28,32,32,128]]
          .map(([x,y,width,height,tileBase])=>taskSprite({...template,width,height},{who:1,x,y,tileBase,subpriority:4},110));
        parts.forEach(part=>{part.opacity=0;});
        let age=0;
        const job=addJob(()=>{
          const tick=++age;
          if((tick>=27&&tick<=33&&(tick-27)%3===0)||(tick>=50&&tick<=56&&(tick-50)%3===0)){
            adapter.rotatePalette?.(template.paletteTag,13,15,-1);
          }
          const coefficient=tick<=9?tick:tick<=56?9:Math.max(0,65-tick);
          parts.forEach(part=>{part.opacity=coefficient/16;});
          if(tick===103)parts.forEach(destroyTaskSprite);
          if(tick===105)job.dead=true;
        });return;
      }
      if(name==='AnimTask_SpiteTargetShadow'){
        const top=Math.max(0,Math.round(coord(1).y)-32),rows=Array(64).fill(0);
        const config={top,rows,tint:13|(15<<10),amount:10,overlay:true,opacity:0};
        let age=0;
        const job=addJob(()=>{
          age++;
          if(age===134){adapter.battlerScanlines?.(1,null);job.dead=true;return;}
          if(age<5||age>=132)return;
          const time=age-4;
          for(let i=0;i<rows.length;i++)rows[i]=-Math.trunc(data.sineTable[((i+time+2)*2)&255]*6/256);
          config.opacity=Math.trunc(data.sineTable[time&255]/18)/16;
          adapter.battlerScanlines?.(1,config);
        });return;
      }
      if(name==='AnimTask_DestinyBondWhiteShadow'){
        const hold=args[0],duration=args[1],fadeOut=Math.max(48,hold)+1;
        const bottom=id=>Math.round(coord(id).y)+((battlers[id]?.sourceHeight||64)>>1);
        const from={x:Math.round(coord(0).x),y:bottom(0)};
        let age=0;
        const shadows=[1,3].filter(id=>battlers[id]&&!battlers[id].element?.hidden&&battlers[id].side!==battlers[0]?.side).map(id=>{
          const sprite=taskSprite(data.templates.gDestinyBondWhiteShadowSpriteTemplate,{who:-1,...from,subpriority:55},duration+120);
          sprite.opacity=0;
          const dx=Math.trunc((Math.round(coord(id).x)-from.x)*16/duration);
          const dy=Math.trunc((bottom(id)-from.y)*16/duration);
          sprite.step=()=>{
            const tick=Math.min(age,duration);
            sprite.x2=(dx*tick)>>4;sprite.y2=(dy*tick)>>4;
            sprite.opacity=(age<=fadeOut?Math.min(12,Math.floor((age+2)/4)):Math.max(0,12-Math.floor((age-fadeOut+2)/4)))/16;
          };
          return sprite;
        });
        const job=addJob(()=>{
          if(++age===fadeOut+48)shadows.forEach(destroyTaskSprite);
          if(age===fadeOut+50)job.dead=true;
        });return;
      }
      if(name==='AnimTask_CurseStretchingBlackBg'){
        const origin=battlers[0]?.side==='player'?200:40;
        let age=0;
        const job=addJob(()=>{
          const t=Math.min(16,age++)/16;
          if(age<=17)adapter.terrainRect?.(origin*(1-t),origin+(240-origin)*t,40*(1-t),40+72*t);
          if(age===17)beginNormalFade(1,0,16,16,0);
          if(age>17&&!normalFade){adapter.terrainRect?.(null);job.dead=true;}
        });return;
      }
      if(name==='AnimTask_DrawFallingWhiteLinesOnAttacker'){
        const origin=coord(0),x=32-Math.round(origin.x),y=32-Math.round(origin.y);
        adapter.battlerMask?.({asset:data.taskBackgrounds.curse,ids:[0],x,y,coefficient:8});
        let age=0;
        const job=addJob(()=>{
          if(++age===64){adapter.battlerMask?.(null);job.dead=true;return;}
          adapter.battlerMask?.({y:y-4*(age%16)});
        });return;
      }
      if(name==='AnimTask_InitMementoShadow'||name==='AnimTask_MementoHandleBg'){
        adapter.battlerScanlines?.(0,null);return;
      }
      if(name==='AnimTask_MoveAttackerMementoShadow'||name==='AnimTask_MoveTargetMementoShadow'){
        const leaving=name==='AnimTask_MoveAttackerMementoShadow',id=leaving?0:1,center=coord(id);
        const y=Math.round(center.y),top=y-((battlers[id]?.sourceHeight||64)>>1)-7,bottom=y+31;
        const threshold=battlers[id]?.side==='player'?-12:-64,origin=Math.round(center.x);
        let first=leaving?top:threshold,last=leaving?bottom:threshold,halfWidth=leaving?32:4;
        let age=0,phase=leaving?1:0,steps=0;
        const verticalRows=Array(160).fill(160);
        const draw=coefficient=>{
          const slope=last>first?Math.trunc(((bottom-top)<<8)/(last-first)):0;
          verticalRows.fill(160);
          for(let row=Math.max(0,first);row<=Math.min(159,last)&&slope;row++){
            verticalRows[row]=top+((slope*(row-first))>>8)-row;
          }
          adapter.battlerScanlines?.(id,{top:0,verticalRows,opacity:coefficient/16,tint:0,amount:16,
            overlay:true,range:[0,160],clipX:[origin-halfWidth,origin+halfWidth]});
        };
        const job=addJob(()=>{
          age++;
          if(phase===0){if(age>=5){phase=2;draw(12);}return;}
          if(phase===1){
            draw(Math.min(12,Math.floor((age+2)/4)));
            if(age===46)phase=2;
          }else if(phase===2){
            if(leaving){first-=8;if(first<threshold)phase=3;}
            else{last=Math.min(bottom,last+8);if(last===bottom)phase=3;}
            draw(12);
          }else if(phase===3){
            if(leaving){first-=8;halfWidth=Math.max(0,halfWidth-4);if(!halfWidth)phase=5;}
            else{first=Math.min(top,first+8);halfWidth=Math.min(32,halfWidth+4);if(first===top&&halfWidth===32)phase=4;}
            draw(12);
          }else if(phase===4){
            const coefficient=Math.max(0,12-Math.floor((++steps+2)/4));
            draw(coefficient);
            if(!coefficient)phase=5;
          }else{
            adapter.battlerScanlines?.(id,null);job.dead=true;
          }
        });return;
      }
      if(name==='AnimTask_RolePlaySilhouette'){
        const clone=adapter.cloneBattler?.(0,{rolePlay:true});
        if(clone)cloneHandles.add(clone);
        const x=battlers[0]?.side==='player'?-20:20;
        adapter.moveClone?.(clone,x,0,0);
        let age=0;
        const job=addJob(()=>{
          age++;
          if(age<=30)adapter.moveClone?.(clone,x,0,Math.floor(age/3)/16);
          else if(age<39)adapter.affineClone?.(clone,256-16*(age-30),256+128*(age-30));
          else{
            adapter.destroyClone?.(clone);cloneHandles.delete(clone);job.dead=true;
          }
        });return;
      }
      if(name==='AnimTask_SkillSwap'){
        const who=args[0]===1?1:0,sign=who?-1:1;
        const edge=id=>({x:coord(id).x+sign*((battlers[id]?.sourceWidth||64)/2-8),
          y:coord(id).y+sign*((battlers[id]?.sourceHeight||64)/2-8)});
        const from=edge(who),to=edge(1-who);
        let age=0;
        const job=addJob(()=>{
          const tick=++age-1;
          if(tick<=77&&tick%7===0){
            const orb=taskSprite(data.templates.sSkillSwapOrbSpriteTemplate,{who:-1,...from,subpriority:0,affineIndex:(tick/7)&3},17);
            const move=taskArc(orb,to,16,10*sign);
            orb.step=()=>{orb.affine.step();if(move())destroyTaskSprite(orb);};
          }
          if(tick===95)job.dead=true;
        });return;
      }
      if(name==='AnimTask_GetWeather'){
        args[7]=context.weather??data.constants.ANIM_WEATHER_NONE;return;
      }
      if(name==='AnimTask_LoadSandstormBackground'){
        const wind=args[0]&&battlers[0]?.side==='foe'?6:-6;
        const asset=data.taskBackgrounds.sandstorm;
        let age=0;
        adapter.wave?.({asset,x:0,y:0,top:0,bottom:160,coefficient:0,ownPalette:true});
        const job=addJob(()=>{
          if(++age===158)adapter.wave?.({clear:true});
          if(age===159){job.dead=true;return;}
          if(age>=158)return;
          const coefficient=age<=129?Math.min(7,Math.floor(age/4)):7-Math.floor((age-129)/4);
          adapter.wave?.({x:wind*age,y:-age,coefficient});
        });return;
      }
      if(name==='AnimTask_BlendBackground'){
        adapter.blendWavePalette?.(args[0],args[1]);return;
      }
      if(name==='AnimTask_MoveHeatWaveTargets'){
        const side=battlers[0]?.side==='player'?1:-1;
        const ids=battlers[3]?[1,3]:[1];
        let age=0,timer=0,position=0,shakes=0,wobble=0;
        const job=addJob(()=>{
          if(++age===129){ids.forEach(id=>offset(id,0,0));job.dead=true;return;}
          if(age<=16)position+=side*2;
          if(age>112)position-=side*2;
          if(++timer>=(age>16&&age<=112?5:2)){timer=0;wobble=++shakes%2?2:-2;}
          ids.forEach(id=>offset(id,position+wobble,0));
        });return;
      }
      if(name==='AnimTask_Hail'){
        const positions=[[100,'player',false,0],[85,'player',false,-1],[242,'foe',false,1],
          [66,'player',true,1],[182,'foe',true,-1],[60,'player',false,0],[214,'foe',false,-1],
          [113,'player',false,1],[210,'foe',true,1],[38,'player',true,-1]];
        let age=0;
        const job=addJob(()=>{
          const tick=++age-4;
          if(tick<0||tick%8>4||tick%2)return;
          const group=tick>>3,variant=(tick%8)>>1,[fallback,side,right,sign]=positions[group];
          const id=sign?battlers.findIndex(mon=>mon?.side===side&&Boolean(mon.right)===right):-1;
          const x=id<0?fallback:coord(id).x+sign*Math.trunc((battlers[id].sourceWidth||64)/6);
          const y=id<0?120:coord(id).y+sign*Math.trunc((battlers[id].sourceHeight||64)/6);
          const hail=taskSprite(data.templates.sHailParticleSpriteTemplate,
            {who:-1,x:x-Math.trunc((y+8)/2),y:-8,subpriority:18,affineIndex:variant},120);
          hail.step=()=>{
            hail.affine.step();
            hail.x+=4;hail.y+=8;
            if(hail.x<x&&hail.y<y)return;
            if(id>=0&&!variant){
              const crystal=taskSprite(data.templates.gIceCrystalHitLargeSpriteTemplate,{who:-1,x,y,subpriority:18},20);
              const lifetimeStep=crystal.step;
              crystal.step=()=>{crystal.anim.step();crystal.affine.step();lifetimeStep();};
            }
            destroyTaskSprite(hail);
          };
          if(group===9&&variant===2)job.dead=true;
        });return;
      }
      if(name==='AnimTask_StatusClearedEffect'){
        const ids=args[0]&&battlers[2]?[0,2]:[0];
        let age=0;
        adapter.battlerMask?.({asset:data.taskBackgrounds.cureBubbles,ids,y:0,coefficient:0});
        const job=addJob(()=>{
          const tick=++age;
          if(tick===90){adapter.battlerMask?.(null);job.dead=true;return;}
          const coefficient=tick<=60?Math.min(10,Math.floor(tick/3)):10-Math.floor((tick-60)/3);
          adapter.battlerMask?.({y:(tick*416)>>8,coefficient});
        });return;
      }
      if(name==='AnimTask_AcidArmor'){
        const id=args[0]===0?0:1,sign=battlers[id]?.side==='player'?1:-1;
        const edge=Math.max(0,Math.round(coord(id).y)-34),top=0,bottom=edge+66;
        const rows=Array(bottom+1).fill(240),verticalRows=Array(bottom+1).fill(0);
        let age=0;
        const job=addJob(()=>{
          age++;
          if(age<=63){
            const scale=Math.min(64,31+age),distance=Math.min(31,age-1)*24*sign;
            const drift=-Math.trunc(distance*2/Math.trunc(2016/scale));
            for(let row=bottom;row>edge;row--){
              const line=bottom-row;
              rows[row]=-((distance+drift*line)>>5)-sin(age*2+line*10,8);
              verticalRows[row]=line-((line*scale)>>5);
            }
            const opacity=(16-Math.ceil(Math.max(0,age-31)/2))/16;
            adapter.battlerScanlines?.(id,{top,rows,verticalRows,opacity});
          }else if(age===76){
            adapter.battlerScanlines?.(id,null);adapter.battlerOpacity?.(id,0);
          }else if(age>76){
            const alpha=Math.min(16,Math.ceil((age-76)/2));
            adapter.battlerOpacity?.(id,alpha/16);
            if(age===109){adapter.battlerOpacity?.(id,null);job.dead=true;}
          }
        });return;
      }
      if(name==='AnimTask_GetTargetIsAttackerPartner'){
        const [actor,defender]=battlers;
        args[7]=Number(Boolean(actor?.side===defender?.side&&
          (actor?.element&&defender?.element?actor.element!==defender.element:
            Number.isInteger(actor?.slot)&&Number.isInteger(defender?.slot)&&actor.slot!==defender.slot)));
        return;
      }
      if(name==='AnimTask_AttackerFadeToInvisible'||name==='AnimTask_AttackerFadeFromInvisible'){
        const hiding=name==='AnimTask_AttackerFadeToInvisible',interval=(args[0]&255)+1;
        let timer=0,coefficient=hiding?16:0;
        adapter.battlerOpacity?.(0,coefficient/16);
        if(!hiding)adapter.layer?.('visible',[0]);
        const job=addJob(()=>{
          if(++timer<interval)return;
          timer=0;coefficient+=hiding?-1:1;
          adapter.battlerOpacity?.(0,coefficient/16);
          if(coefficient===(hiding?0:16)){
            if(hiding)adapter.layer?.('invisible',[0]);
            else adapter.battlerOpacity?.(0,null);
            job.dead=true;
          }
        });return;
      }
      if(name==='AnimTask_InitAttackerFadeFromInvisible'){
        adapter.battlerOpacity?.(0,0);return;
      }
      if(name==='AnimTask_SetAttackerInvisibleWaitForSignal'){
        const job=addJob(()=>{if(args[7]===0x1000)job.dead=true;},'trace');return;
      }
      if(['AnimTask_HazeScrollingFog','AnimTask_MistBallFog','AnimTask_ScaryFace'].includes(name)){
        const haze=name==='AnimTask_HazeScrollingFog',mist=name==='AnimTask_MistBallFog';
        const fog=mist?[0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5]:
          [0,1,2,2,2,2,3,4,4,4,5,6,6,6,6,7,8,8,8,9];
        const side=battlers[1]?.side==='player'?'Opponent':'Player';
        const foggy=haze||mist;
        const asset=data.taskBackgrounds[foggy?'haze':'scaryFace'+side];
        const rise=haze?76:mist?17:28,hold=foggy?81:21,fall=haze?36:mist?20:28;
        let age=0;
        adapter.wave?.({asset,x:0,y:0,top:0,bottom:160,coefficient:0,ownPalette:true});
        const job=addJob(()=>{
          if(++age>rise+hold+fall){adapter.wave?.({clear:true});job.dead=true;return;}
          const elapsed=age-rise-hold;
          const coefficient=elapsed>0?(foggy?(haze?9:5)-Math.floor(elapsed/4):14-Math.floor(elapsed/2))
            :foggy?fog[Math.min(fog.length-1,Math.floor(age/(haze?4:1)))]:Math.min(14,Math.floor(age/2));
          adapter.wave?.({x:foggy?-age:0,y:0,coefficient});
        });return;
      }
      if(name==='AnimTask_GlareEyeDots'){
        const distance=(battlers[0]?.sourceHeight||64)>>2,from=coord(0),to=coord(1);
        const x=Math.round(from.x)+(battlers[0]?.side==='player'?distance:-distance),y=Math.round(from.y)-distance;
        const stepX=Math.trunc((Math.round(to.x)-x)*256/11),stepY=Math.trunc((Math.round(to.y)-y)*256/11);
        let age=0;
        const job=addJob(()=>{
          age++;
          if(age<=52&&age%4===0){
            const pair=age/4-1;
            const point=pair===12?to:{x:x+((stepX*pair)>>8),y:y+((stepY*pair)>>8)};
            for(const delta of [-3,3])taskSprite(data.templates.gGlareEyeDotSpriteTemplate,
              {who:-1,x:point.x+delta,y:point.y+delta,subpriority:35},37);
          }
          if(age===89)job.dead=true;
        });return;
      }
      if(name==='AnimTask_ShrinkTargetCopy'){
        const [speed,duration]=args,sign=battlers[1]?.side==='player'?1:-1;
        const height=battlers[1]?.sourceHeight||64;
        let age=0,restoring=0;
        const job=addJob(()=>{
          if(age<duration){
            const scale=256+16*++age;
            adapter.affineBattler?.(1,{sx:scale,sy:scale,rotation:0});
            offset(1,sign*((speed*age)>>8),Math.trunc((height-height*256/scale)/2));
          }else if(restoring||args[7]===-1){
            if(!restoring){adapter.affineBattler?.(1,{sx:256,sy:256,rotation:0});offset(1,0,0);}
            if(++restoring===3)job.dead=true;
          }
        });return;
      }
      if(name==='AnimTask_TransformMon'){
        let age=0;
        const job=addJob(()=>{
          if(++age>92){job.dead=true;return;}
          const changed=age>=47;
          const stretch=changed?15-Math.floor((age-47)/3):Math.min(15,Math.floor((age-1)/3));
          adapter.battlerScanlines?.(0,{mosaic:stretch+1,transform:changed});
        });return;
      }
      if(name==='AnimTask_MonToSubstitute'){
        let age=0,phase=0,velocity=0,y=-200;
        const job=addJob(()=>{
          if(++age<=10){
            const step=age-1;
            adapter.affineBattler?.(0,{sx:256+96*step,sy:256-13*step,rotation:0});return;
          }
          if(age===11)adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});
          if(age>=14){
            if(phase===1){
              velocity=Math.max(0,velocity-112);y-=velocity>>8;
              if(!velocity)phase=2;
            }else{
              velocity+=112;y=Math.min(0,y+(velocity>>8));
              if(y===0){
                adapter.sound?.('playsewithpan',['SE_M_BUBBLE2',adjustSoundPan(-64)]);
                if(phase===2)job.dead=true;
                else{velocity-=2048;phase=1;}
              }
            }
          }
          adapter.battlerScanlines?.(0,{doll:true,vertical:y});
        });return;
      }
      if(name==='AnimTask_SketchDrawMon'){
        const bottom=Math.round(coord(1).y)+32,top=bottom-64,rows=Array(65).fill(240);
        const height=battlers[1]?.sourceHeight||64,order=[0,-2,1,1];
        let age=0,reveal=0;
        adapter.battlerScanlines?.(1,{top,rows});
        const job=addJob(()=>{
          if(++age<22||(age-22)%4)return;
          const row=64-reveal+order[reveal%4];if(row>=0&&row<rows.length)rows[row]=0;
          if(++reveal>=height){adapter.battlerScanlines?.(1,null);job.dead=true;}
        });return;
      }
      if(name==='AnimTask_RapinSpinMonElevation'){
        const [who,speed,restore]=args,id=who?1:0;
        const center=Math.round(coord(id).y),top=Math.max(0,center-33),bottom=center+36;
        const rows=Array(bottom-top+1).fill(restore?240:0);
        let age=0,first=bottom,second=bottom;
        adapter.battlerScanlines?.(id,{top,rows});
        const job=addJob(()=>{
          age++;first=Math.max(top,first-speed);
          if(age>8)second-=speed;
          const boundary=Math.max(top,second)-top,flicker=Math.floor(age/2)%2?0:240;
          rows.fill(flicker,first-top,boundary);rows.fill(restore?0:240,boundary);
          if(second<top){if(restore)adapter.battlerScanlines?.(id,null);job.dead=true;}
        });return;
      }
      if(name==='AnimTask_OdorSleuthMovement'){
        const left=adapter.cloneBattler?.(1),right=adapter.cloneBattler?.(1);
        adapter.moveClone?.(left,-24,0,0);adapter.moveClone?.(right,24,0,1);
        let age=0;
        const job=addJob(()=>{
          const amplitude=24-2*Math.max(0,++age-60);
          if(amplitude<0){adapter.destroyClone?.(left);adapter.destroyClone?.(right);job.dead=true;return;}
          const alternate=Math.floor(age/2)%2;
          adapter.moveClone?.(left,sin(192-16*age,amplitude),0,alternate);
          adapter.moveClone?.(right,sin(64+16*age,amplitude),0,1-alternate);
        });return;
      }
      if(name==='AnimTask_MeditateStretchAttacker'){
        battlerAffine(0,[[-8,10,16],[18,-18,16],[-20,16,8]]);return;
      }
      if(name==='AnimTask_StockpileDeformMon'){
        const cycle=[[8,-8,12],[-16,16,12],[8,-8,12]];
        battlerAffine(0,[...cycle,[0,0,1],...cycle,[0,0,1]]);return;
      }
      if(name==='AnimTask_SlackOffSquish'){
        const id=targetFor(args[0]);if(!battlers[id])return;
        battlerAffine(id,[[0,16,4],[-2,0,8],[0,4,4],[0,0,24],[1,-5,16]],age=>{
          if(age<=16||age>=40)return 0;
          const shakes=Math.floor((age-16)/3);
          return shakes===0?0:shakes%2?1:-1;
        });
        return;
      }
      if(name==='AnimTask_Teleport'){
        const travel=battlers[0]?.side==='player'?8:4;
        const height=battlers[0]?.sourceHeight||64;
        let age=0;
        const job=addJob(()=>{
          age++;
          if(age<=20){
            const sy=256-4*age;
            adapter.affineBattler?.(0,{sx:256+64*age,sy,rotation:0});
            offset(0,offsets[0].x,Math.trunc((height-Math.trunc(height*256/sy))/2));
          }else if(age<=20+travel)offset(0,offsets[0].x,offsets[0].y-8);
          else{
            adapter.layer?.('invisible',[0]);
            adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});
            job.dead=true;
          }
        });return;
      }
      if(name==='AnimTask_Splash'){
        const id=targetFor(args[0]);let left=args[1];
        if(left<=0||!battlers[id])return;
        const height=battlers[id]?.sourceHeight||64;
        let phase=0,tick=0,velocity=0,sx=256,sy=256;
        const applyAffine=(dx,dy)=>{
          sx+=dx;sy+=dy;adapter.affineBattler?.(id,{sx,sy,rotation:0});
          return Math.trunc((height-Math.trunc(height*256/sy))/2);
        };
        const job=addJob(()=>{
          if(phase===0){
            offset(id,offsets[id].x,applyAffine(-6,4)+(velocity+=3));
            if(++tick===8){phase=1;tick=0;}
          }else if(phase===1){
            offset(id,offsets[id].x,applyAffine(10,-10)+velocity);
            if(++tick===8){phase=2;tick=0;}
          }else if(phase===2){
            if(velocity!==0){offset(id,offsets[id].x,offsets[id].y-2);velocity-=2;}
            else phase=3;
          }else if(tick<8){
            offset(id,offsets[id].x,applyAffine(-4,6));tick++;
          }else{
            offset(id,offsets[id].x,0);adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});
            if(--left===0)job.dead=true;else{phase=0;tick=0;sx=sy=256;}
          }
        });return;
      }
      if(name==='AnimTask_ShakeAndSinkMon'){
        const [which,initial,delay,dy,duration]=args,id=targetFor(which);
        if(!battlers[id]||duration<=0)return;
        let x=initial,dx=initial,y=0,tick=0,left=duration;
        offset(id,initial,offsets[id].y);
        const job=addJob(()=>{
          if(tick++===delay){tick=0;if(x===dx)dx=-dx;x+=dx;}
          y=s16(y+dy);offset(id,x,y>>8);
          if(--left===0)job.dead=true;
        });
        job.step();return;
      }
      if(name==='AnimTask_CreateRaindrops'){
        const interval=args[1],duration=args[2];let age=0;
        const job=addJob(()=>{
          if(++age%interval===1){
            const x=visualRandom()%240,y=visualRandom()%80;
            const drop=taskSprite(data.templates.gRainDropSpriteTemplate,{who:-1,x,y,subpriority:4,detached:true},18);
            let tick=0;
            drop.step=()=>{
              if(++tick<14&&tick>1){drop.x2++;drop.y2+=4;}
              if(drop.anim.ended){drop.dead=true;adapter.destroySprite?.(drop);}
              else drop.anim.step();
            };
          }
          if(age===duration)job.dead=true;
        });
        job.step();return;
      }
      if(name==='AnimTask_FadeScreenToWhite'){
        // FRLG's misleading name refers to cycling the current BG palette.
        let age=0;
        const job=addJob(()=>{
          if(++age===4){age=0;adapter.rotateBackgroundPalette?.(1,11,1);}
          if(args[7]===-1)job.dead=true;
        },'background');
        return;
      }
      if(name==='AnimTask_PositionFissureBgOnBattler'){
        const id=(args[0]&1)+(args[0]>1?2:0),point=coord(battlers[id]?id:id&1),finish=args[2];
        const x=(32-Math.trunc(point.x))&511,y=(64-Math.trunc(point.y))&255;
        const place=(x,y)=>{backgroundOffset.x=x;backgroundOffset.y=y;adapter.backgroundOffset?.(backgroundOffset);};
        place(x,y);
        const job=addJob(()=>{if(args[7]===finish){place(0,0);job.dead=true;}else place(x,y);},'background');
        return;
      }
      if(name==='AnimTask_DigDownMovement'){
        if(args[0]){
          adapter.layer?.('invisible',[0]);adapter.battlerScanlines?.(0,null);offset(0,0,0);return;
        }
        const ground=coord(0).y+32;
        let phase=0,angle=0,tick=0,depth=0;
        const job=addJob(()=>{
          if(phase<2){adapter.battlerScanlines?.(0,{bottom:ground,vertical:0});phase++;return;}
          if(phase===2){
            angle=(angle+6)&127;if(++tick===3){tick=0;depth++;}
            const vertical=depth+(data.sineTable[angle]>>4);
            adapter.battlerScanlines?.(0,{bottom:ground,vertical});
            if(vertical>63){adapter.layer?.('invisible',[0]);adapter.battlerScanlines?.(0,null);phase++;}
          }else if(++phase===5)job.dead=true;
        });job.step();return;
      }
      if(name==='AnimTask_DigUpMovement'){
        const ground=coord(0).y+32;
        adapter.layer?.('visible',[0]);
        if(!args[0]){
          adapter.battlerScanlines?.(0,{bottom:ground,vertical:160-coord(0).y});return;
        }
        let age=0,vertical=96;
        const job=addJob(()=>{
          if(++age<4){adapter.battlerScanlines?.(0,{bottom:ground,vertical});return;}
          vertical-=8;
          if(vertical>0)adapter.battlerScanlines?.(0,{bottom:ground,vertical});
          else{adapter.battlerScanlines?.(0,null);job.dead=true;}
        });job.step();return;
      }
      if(name==='AnimTask_BarrageBall'){
        const template=data.templates.gBarrageBallSpriteTemplate,from=coord(0),to=coord(1);
        const ball=taskSprite(template,{who:0,subpriority:25},80);
        if(battlers[0]?.side!=='player')ball.affine=animation(tableFor(template,'affineAnims',1),true);
        const travel=taskArc(ball,{x:to.x,y:to.y+Math.trunc((battlers[1]?.sourceHeight||64)/4)},16,-32);
        let age=0,phase=0,timer=0,flashes=0;
        ball.step=()=>{
          if(phase===0){if(++timer===2){timer=0;travel();if(++age===8)phase++;}}
          else if(phase===1){if(travel())phase++;}
          else if(++timer===2){timer=0;ball.hidden=Boolean(++flashes&1);if(flashes===16)destroyTaskSprite(ball);}
          ball.anim.step();ball.affine.step();
        };return;
      }
      if(name==='AnimTask_AttackerPunchWithTrace'){
        const color=args[0],blend=args[1],speed=battlers[0]?.side==='player'?8:-8;
        const traces=[];let age=0,x=0;
        const job=addJob(()=>{
          for(const row of traces){
            if(row.left&&!--row.left){adapter.destroyClone?.(row.handle);cloneHandles.delete(row.handle);}
          }
          if(age<9){
            const handle=adapter.cloneBattler?.(0,{color,blend});
            if(handle){cloneHandles.add(handle);adapter.moveClone?.(handle,x,0);traces.push({handle,left:8});}
            x=age<5?x+speed:x-speed;
            if(age===8)x=0;
            offset(0,x,0);age++;
          }else if(traces.every(row=>!row.left))job.dead=true;
        });return;
      }
      if(name==='AnimTask_GrudgeFlames'){
        const template=data.templates.gGrudgeFlameSpriteTemplate;
        const direction=battlers[0]?.side==='player'?-2:2;
        const radius=Math.trunc((battlers[0]?.sourceWidth||64)/2)+8;
        let age=0,first=0,second=16,phase=0,finishing=false;
        const flames=[];
        const job=addJob(()=>{
          if(phase===0){
            for(let index=0;index<6;index++){
              const flame=taskSprite(template,{who:0,y:12,subpriority:28},1000);
              let angle=index*42,tick=index*6;
              flame.opacity=0;
              flame.step=()=>{
                if(finishing){destroyTaskSprite(flame);return;}
                angle=(angle+direction)&255;flame.x2=sin(angle,radius);flame.y2=sin(++tick*8,7);
                flame.subpriority=angle>=65&&angle<192?29:28;flame.opacity=first/16;
                flame.anim.step();flame.affine.step();
              };flames.push(flame);
            }
            phase++;
          }else if(phase===1||phase===3){
            const fading=phase===3;
            if(++age&1)first=clamp(first+(fading?-1:1),0,14);
            else second=clamp(second+(fading?1:-1),4,16);
            if(first===(fading?0:14)&&second===(fading?16:4)){phase++;age=0;if(fading)finishing=true;}
          }else if(phase===2){if(++age>30){age=0;phase++;}}
          else if(phase===4){if(flames.every(flame=>flame.dead))phase++;}
          else job.dead=true;
        });return;
      }
      if(name==='AnimTask_ImprisonOrbs'){
        const template=data.templates.sImprisonOrbSpriteTemplate;
        const radius=Math.trunc(Math.max(battlers[0]?.sourceWidth||64,battlers[0]?.sourceHeight||64)/3);
        const positions=[[radius,-radius],[-radius,radius],[radius,radius],[-radius,-radius],[0,0]],orbs=[];
        let timer=0,phase=0,first=16;
        const job=addJob(()=>{
          if(phase===0){
            if(++timer>8){
              timer=0;const [x,y]=positions[orbs.length];
              const orb=taskSprite(template,{who:0,x,y},1000);
              orb.step=()=>{orb.anim.step();orb.affine.step();};orbs.push(orb);
              if(orbs.length===5)phase++;
            }
          }else if(phase===1){
            if(timer&1)first--;
            for(const orb of orbs)orb.opacity=first/16;
            if(++timer===32){orbs.forEach(destroyTaskSprite);phase++;}
          }else if(++phase===4)job.dead=true;
        });return;
      }
      if(name==='AnimTask_ShakeBattleTerrain'){
        const [dx,dy,count,delay]=args;
        let x=dx,y=dy,timer=delay,left=count;
        adapter.terrainOffset?.(-x,-y);
        const job=addJob(()=>{
          if(timer-->0)return;
          timer=delay;x=x===dx?-dx:dx;y=y===-dy?0:-dy;
          if(--left===0){adapter.terrainOffset?.(0,0);job.dead=true;}
          else adapter.terrainOffset?.(-x,-y);
        });job.step();return;
      }
      if(name==='AnimTask_FakeOut'){
        let left=0,right=240,phase=0,hold=0;
        const job=addJob(()=>{
          if(phase===0){
            left+=13;right-=13;
            if(left>=right){left=right=120;phase++;}
            adapter.terrainWindow?.(left,right);
          }else if(++hold===5){palette(1,16,32767);adapter.terrainWindow?.(null,null);}
          else if(hold>5)job.dead=true;
        });return;
      }
      if(name==='AnimTask_SmellingSaltsSquish'){
        const id=targetFor(args[0]);if(!id||!battlers[id])return;
        const count=args[1],pass=[[0,-16,6],[0,16,6],[0,0,1]];
        battlerAffine(id,Array.from({length:count},()=>pass).flat(),age=>age%13===1?0:2);return;
      }
      if(name==='AnimTask_CycleMagicalLeafPal'){
        const colors=[[31,0,0],[31,19,0],[31,31,0],[0,31,0],[5,14,31],[22,10,31],[22,21,31]].map(([r,g,b])=>r|(g<<5)|(b<<10));
        let tick=0;
        const job=addJob(()=>{
          const color=colors[Math.trunc(tick/17)%colors.length],amount=tick%17;
          for(const tag of ['ANIM_TAG_LEAF','ANIM_TAG_RAZOR_LEAF'])palette({tag},amount,color);
          tick++;if(args[7]===-1)job.dead=true;
        });return;
      }
      if(name==='AnimTask_BlendPalInAndOutByTag'){
        const [tagId,color,peak,delay,repeat]=args;
        const tag=Object.keys(data.assets).find(key=>data.constants[key]===tagId);
        if(!tag||!peak||!repeat)return;
        let amount=0,timer=0,left=repeat,step=1;
        const job=addJob(()=>{
          if(++timer<delay)return;
          timer=0;amount+=step;palette({tag},amount,color);
          if(amount===peak)step=-1;
          if(amount===0){step=1;if(--left===0)job.dead=true;}
        });return;
      }
      if(name==='AnimTask_DragonDanceWaver'){
        const center=coord(0).y,top=Math.max(0,Math.trunc(center)-32),bottom=Math.trunc(center)+32;
        let age=0,angle=0,amplitude=0;
        const job=addJob(()=>{
          age++;
          if(age<=6&&age%2===0)amplitude++;
          else if(age>67&&age<=73&&(age-67)%2===0)amplitude--;
          if(age>=74){adapter.battlerScanlines?.(0,null);if(age===75)job.dead=true;return;}
          const rows=Array.from({length:bottom-top+1},(_,index)=>(data.sineTable[(angle+index*8)&255]*amplitude)>>7);
          adapter.battlerScanlines?.(0,{top,bottom,rows});angle=(angle+9)&255;
        });return;
      }
      if(name==='AnimTask_WaterSport'){
        const from=coord(0),side=battlers[0]?.side==='player'?1:-1;
        const template=data.templates.gSmallWaterOrbSpriteTemplate;
        let x=from.x+side*8,y=from.y-side*8,phase=0,tick=0,spacing=0,passes=0,active=0,arrived=false;
        const spawn=()=>{
          if(++spacing!==2)return;
          spacing=0;active++;
          const drop=taskSprite(template,{who:-1,x:from.x,y:from.y,subpriority:10},1000);
          let travel=taskArc(drop,{x,y},16,-32),bounced=false;
          drop.step=()=>{
            if(!travel())return;
            if(bounced){arrived=true;active--;destroyTaskSprite(drop);return;}
            bounced=true;drop.x+=drop.x2;drop.y+=drop.y2;drop.x2=drop.y2=0;
            travel=taskArc(drop,{x:drop.x+(visualRandom()&31)-16,y:drop.y+(visualRandom()&31)-16},6,~(visualRandom()&7));
          };
        };
        const job=addJob(()=>{
          if(phase<6)spawn();
          if(phase===0){if(arrived)phase++;}
          else if(phase===1){if(++tick>16){tick=0;phase++;}}
          else if(phase===2){
            x+=side*6;
            if(x<-16||x>256){passes++;tick=0;phase=passes>2?6:3;}
          }else if(phase===3||phase===5){
            y-=side*2;if(++tick>7){tick=0;phase=phase===3?4:2;}
          }else if(phase===4){x-=side*6;if(x<-16||x>256){passes++;tick=0;phase++;}}
          else if(phase===6){if(!active)phase++;}
          else job.dead=true;
        });return;
      }
      if(name==='AnimTask_ThrashMoveMonHorizontal'){
        const pass=[[-10,9,7],[20,-20,7],[-20,20,7],[10,-9,7],[0,0,1]];
        battlerAffine(0,[...pass,...pass,...pass]);return;
      }
      if(name==='AnimTask_ThrashMoveMonVertical'){
        const sign=battlers[0]?.side==='player'?1:-1;let age=0,x=0;
        const job=addJob(()=>{
          const tick=age%28;x+=sign*(tick<7||tick>=21?4:-4);
          age++;offset(0,x,age<84&&Math.trunc(age/3)%2?2:0);
          if(age===84)job.dead=true;
        });return;
      }
      if(name==='AnimTask_RotateAuroraRingColors'){
        const duration=args[0];let age=0;
        const job=addJob(()=>{
          if(++age%3===0)adapter.rotatePalette?.('ANIM_TAG_RAINBOW_RINGS',1,8,-1);
          if(age===duration)job.dead=true;
        });return;
      }
      if(name==='AnimTask_Minimize'){
        const ghosts=[];let age=0,phase=0,cycles=0,scale=256;
        const height=battlers[0]?.sourceHeight||64;
        const place=()=>{
          adapter.affineBattler?.(0,{sx:scale,sy:scale,rotation:0});
          offset(0,0,Math.trunc((height-Math.trunc(height*256/scale))/2));
        };
        const job=addJob(()=>{
          for(const row of ghosts){if(row.left&&!--row.left){adapter.destroyClone?.(row.handle);cloneHandles.delete(row.handle);}}
          if(phase===0){
            if(age===0||age===3||age===6){const handle=adapter.cloneBattler?.(0);if(handle)cloneHandles.add(handle);ghosts.push({handle,left:16});}
            scale+=40;place();if(++age===32){cycles++;phase=1;age=0;}
          }else if(phase===1){
            if(ghosts.some(row=>row.left))return;
            if(cycles<3){scale=256;place();phase=2;}else phase=3;
          }else if(phase===2)phase=0;
          else if(phase===3){if(++age>32){phase=4;age=0;}}
          else if(phase===4){scale-=80;place();if(++age===16)phase=5;}
          else{scale=256;place();job.dead=true;}
        });return;
      }
      if(name==='AnimTask_SmokescreenImpact'){
        const template=data.templates.sSmokescreenImpactSpriteTemplate;
        for(const [index,[x,y]] of [[-8,-8],[8,-8],[-8,8],[8,8]].entries()){
          const puff=taskSprite(template,{who:1,x,y,animIndex:index,detached:true},13);
          puff.anim.step();puff.step=()=>{
            if(puff.anim.ended){puff.dead=true;adapter.destroySprite?.(puff);}
            else puff.anim.step();
          };
        }return;
      }
      if(name==='AnimTask_AirCutterProjectile'){
        const [dx,dy,speed,spacing,priority]=args;
        const from=coord(0),target=coord(1),partner=battlers[3]?coord(3):target,mirror=battlers[1]?.side==='player'?-1:1;
        const to={x:Math.trunc((target.x+partner.x)/2)+mirror*dx,y:Math.trunc((target.y+partner.y)/2)+mirror*dy};
        const distance=Math.abs(to.x-from.x),duration=Math.max(1,Math.trunc(distance*256/(speed&~1)));
        const travel=duration-Math.trunc(duration/2),vy=Math.trunc(Math.abs(to.y-from.y)*256/duration)&~1;
        const template=data.templates.gAirWaveProjectileSpriteTemplate,projectiles=[];
        let wait=0,count=0;
        const job=addJob(()=>{
          if(count===3){if(projectiles.every(row=>row.dead))job.dead=true;return;}
          if(wait-->0)return;
          const state=taskSprite(template,{who:0,subpriority:Math.max(3,30-(priority&127)-count)},1000);
          projectiles.push(state);state.flipX=state.flipY=mirror<0;
          adapter.sound?.('playsewithpan',['SE_M_BLIZZARD2',-63*mirror]);
          let left=travel,phase=0,x=0,y=0,vx2=0,vy2=0,ax=0,ay=0;
          const ySign=to.y<from.y?-1:1;
          state.step=()=>{
            if(phase===0){
              x+=(speed&~1);y+=vy;state.x2=mirror*(x>>8);state.y2=ySign*(y>>8);
              if(left--<=0){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;x=y=0;left=8;phase=1;
                ax=(Math.trunc(Math.abs(to.x-from.x-state.x)*16)*146)>>8;ay=(Math.trunc(Math.abs(to.y-from.y-state.y)*16)*146)>>8;}
            }else if(phase===1){
              vx2+=left>4?ax:-ax;vy2+=left>4?ay:-ay;x+=vx2;y+=vy2;
              state.x2=mirror*((x&65535)>>8);state.y2=ySign*((y&65535)>>8);
              if(left--<=0){left=30;phase=2;}
            }else if(left--<=0){state.dead=true;adapter.destroySprite?.(state);}
            state.anim.step();
          };
          wait=spacing;count++;
        });return;
      }
      if(name==='AnimTask_MusicNotesRainbowBlend'||name==='AnimTask_MusicNotesClearRainbowBlend'){
        rainbowNotes=name==='AnimTask_MusicNotesRainbowBlend';return;
      }
      if(name==='AnimTask_SpitUpDeformMon'){
        battlerAffine(0,[[0,6,20],[0,0,20],[0,-18,6],[-18,-18,3],[0,0,15],[4,4,13]]);return;
      }
      if(name==='AnimTask_SwallowDeformMon'){
        battlerAffine(0,[[0,6,20],[0,0,20],[7,-30,6],[0,0,20],[-2,3,20]]);return;
      }
      if(name==='AnimTask_GetFrustrationPowerLevel'){
        const friendship=context.friendship;
        if(!Number.isInteger(friendship))throw new Error('Missing authoritative friendship');
        args[7]=friendship<=30?0:friendship<=100?1:friendship<=200?2:3;return;
      }
      if(name==='AnimTask_StrongFrustrationGrowAndShrink'){
        const cycle=[[0,-15,7],[0,15,7],[0,0,1]];
        battlerAffine(0,[...cycle,...cycle,...cycle]);return;
      }
      if(name==='AnimTask_PainSplitMovement'){
        const id=targetFor(args[0])??0,pose=args[1],sy=pose?304:320;
        let age=0,x=2;
        const height=battlers[id]?.sourceHeight||64,y=Math.trunc((height-Math.trunc(height*256/sy))/2)+(pose&&battlers[id]?.side==='player'?16:0);
        adapter.affineBattler?.(id,{sx:pose?208:224,sy,rotation:pose===1?3840:pose===2?-3840:0});offset(id,x,y);
        const job=addJob(()=>{
          if(++age%3===0){x=-x;offset(id,x,y);}
          if(age===13){adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});offset(id,0,0);job.dead=true;}
        });return;
      }
      if(name==='AnimTask_GrowAndShrink'){battlerAffine(0,[[-4,-5,12],[0,0,24],[4,5,12]]);return;}
      if(name==='AnimTask_DeepInhale'){
        const id=targetFor(args[0])??0;let timer=0,toggles=0;
        battlerAffine(id,[[16,0,4],[0,-3,16],[4,0,4],[0,0,24],[-5,3,16]],age=>age>=21&&age<=43?(++timer>1?(timer=0,++toggles%2?1:-1):offsets[id].x):0);return;
      }
      if(name==='AnimTask_HelpingHandAttackerMovement'){
        const sign=battlers[2]?(coord(0).x>coord(2).x?1:-1):battlers[0]?.side==='player'?-1:1;
        const phases=[[13,0],[6,-3],[6,3],[2,0],[6,-3],[6,3],[2,0],[3,1],[6,0],[5,-4],[5,4]];
        let phase=0,tick=0,x=0;const job=addJob(()=>{
          if(phase===phases.length){offset(0,0,offsets[0].y);job.dead=true;return;}
          const [length,delta]=phases[phase];x+=delta*sign;offset(0,x,offsets[0].y);
          if(++tick===length){tick=0;phase++;}
        });return;
      }
      if(name==='AnimTask_NightShadeClone'){
        let phase=0,timer=0,coefficient=0,wait=args[0],scale=128;
        adapter.affineBattler?.(0,{sx:scale,sy:scale,rotation:0});adapter.battlerOpacity?.(0,0);
        const job=addJob(()=>{
          if(phase===0){if(++timer===3){timer=0;coefficient++;adapter.battlerOpacity?.(0,coefficient/16);if(coefficient===9)phase=1;}}
          else if(wait>0)wait--;
          else{scale+=8;if(scale<=255)adapter.affineBattler?.(0,{sx:scale,sy:scale,rotation:0});
            else{adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});adapter.battlerOpacity?.(0,null);job.dead=true;}}
        });return;
      }
      if(name==='AnimTask_NightmareClone'){
        const clone=adapter.cloneBattler?.(1);if(clone)cloneHandles.add(clone);
        const sign=battlers[1]?.side==='player'?-1:1;let age=0,first=15,second=2,phase=0;
        const job=addJob(()=>{
          if(phase===0){
            age++;if((age&3)===1&&first>0)first--;if((age&3)===3&&second<=15)second++;
            adapter.moveClone?.(clone,sign*((144*Math.min(age,80))>>8),-sign*((112*Math.min(age,80))>>8),first/16);
            if(first===0&&second===16&&age>80){adapter.destroyClone?.(clone);cloneHandles.delete(clone);phase=1;age=0;}
          }else if(++age>2)job.dead=true;
        });return;
      }
      if(name==='AnimTask_FlailMovement'){
        const id=targetFor(args[0])??0;let phase=0,rotation=0,age=0,limit=2048,reductions=32;
        const job=addJob(()=>{
          if(phase===2){adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});offset(id,0,0);job.dead=true;return;}
          rotation+=phase===0?512:-512;
          if(phase===0&&rotation>=limit||phase===1&&rotation<=-limit){
            const diff=limit-rotation,div=Math.trunc(diff/(limit*2)),mod=diff%(limit*2);
            if(phase===0){rotation=(div&1)?mod-limit:limit-mod;if(!(div&1))phase=1;}
            else{rotation=(div&1)?limit-mod:mod-limit;if(!(div&1))phase=0;}
          }
          adapter.affineBattler?.(id,{sx:256,sy:256,rotation});offset(id,-Math.trunc(rotation/64),0);
          if(++age>8){if(reductions){reductions--;limit=Math.max(16,limit-64);}else phase=2;}
        });return;
      }
      if(name==='AnimTask_SkullBashPosition'){
        const sign=battlers[0]?.side==='player'?-1:1;
        let phase=0,remaining=8,value=0,toggle=1,base=0,rotation=args[0]===1?sign*1536:0;
        const resetting=args[0]===1;
        const job=addJob(()=>{
          if(resetting){if(remaining--){rotation-=sign*192;adapter.affineBattler?.(0,{sx:256,sy:256,rotation});}else{adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});job.dead=true;}return;}
          if(phase===0){if(remaining){value+=sign*3;offset(0,value,0);remaining--;}else{phase=1;remaining=8;value=0;}}
          else if(phase===1){if(remaining){rotation+=sign*192;adapter.affineBattler?.(0,{sx:256,sy:256,rotation});remaining--;}else{phase=2;remaining=8;base=offsets[0].x;}}
          else if(phase===2){if(remaining){if(toggle)toggle--;else{offset(0,base+(remaining&1?-sign*2:sign*2),0);toggle=1;remaining--;}}else{offset(0,base,0);phase=3;remaining=12;}}
          else if(phase===3){if(remaining)remaining--;else{phase=4;remaining=3;value=offsets[0].x;}}
          else if(remaining){value-=sign*8;offset(0,value,0);remaining--;}else job.dead=true;
        });return;
      }
      if(name==='AnimTask_TormentAttacker'){
        const bubbles=[],template=data.templates.gThoughtBubbleSpriteTemplate;
        let phase=0,count=0,dx=32,dy=-20,wait=0,affine=null,finishing=false;
        const job=addJob(()=>{
          if(phase===0){
            const bubble=taskSprite(template,{who:0,x:count&1?-dx:dx,y:dy,subpriority:6-count,detached:true},10000);
            bubble.flipX=Boolean(count&1);bubble.step=()=>{bubble.anim.step();if(finishing&&bubble.anim.ended){bubble.dead=true;adapter.destroySprite?.(bubble);}};bubbles.push(bubble);
            adapter.sound?.('playsewithpan',['SE_M_METRONOME',adjustSoundPan(-64)]);
            if(count&1){dx-=6;dy-=6;}count++;affine=battlerAffine(0,[[-12,8,4],[20,-20,4],[-8,12,4]]);phase=1;
          }else if(phase===1){if(affine.dead){wait=count===6?8:count<=2?10:0;phase=2;}}
          else if(phase===2){if(wait)wait--;else if(count<6)phase=0;else{finishing=true;for(const bubble of bubbles)bubble.anim=animation(tableFor(template,'anims',2),false);phase=3;}}
          else if(bubbles.every(bubble=>bubble.dead))job.dead=true;
        });return;
      }
      if(name==='AnimTask_ConversionAlphaBlend'||name==='AnimTask_Conversion2AlphaBlend'){
        let tick=0,coefficient=0,phase=0;
        const job=addJob(()=>{
          if(phase===1){args[7]=-1;phase=2;return;}
          if(phase===2){job.dead=true;return;}
          if(++tick===4){
            tick=0;coefficient++;
            adapter.layer?.('setalpha',name==='AnimTask_ConversionAlphaBlend'?[16-coefficient,coefficient]:[coefficient,16-coefficient]);
            if(coefficient===16){if(name==='AnimTask_ConversionAlphaBlend')phase=1;else job.dead=true;}
          }
        });return;
      }
      if(name==='AnimTask_GetReturnPowerLevel'){
        const friendship=context.friendship;
        if(!Number.isInteger(friendship))throw new Error('Missing authoritative friendship');
        args[7]=friendship>200?3:friendship>91?2:friendship>60?1:0;return;
      }
      if(name==='AnimTask_GrowAndGrayscale'){
        adapter.grayscaleBattler?.(1,true);
        adapter.affineBattler?.(1,{sx:208,sy:208,rotation:0});
        let frames=81;
        const job=addJob(()=>{
          if(--frames!==0)return;
          adapter.affineBattler?.(1,{sx:256,sy:256,rotation:0});
          adapter.grayscaleBattler?.(1,false);
          job.dead=true;
        });
        return;
      }
      if(name==='AnimTask_DoubleTeam'){
        const clones=[0,128].map(angle=>{
          const handle=adapter.cloneBattler?.(0,{shade:11/16});
          if(handle)cloneHandles.add(handle);
          return {angle,handle};
        });
        let ticks=0;
        const job=addJob(()=>{
          const age=++ticks>>1;
          if(age>64){
            for(const {handle} of clones){adapter.destroyClone?.(handle);cloneHandles.delete(handle);}
            job.dead=true;
            return;
          }
          const sine=data.sineTable[age];
          for(const clone of clones){
            clone.angle=(clone.angle+Math.trunc(sine/13))&255;
            adapter.moveClone?.(clone.handle,sin(clone.angle,Math.trunc(sine/6)),0);
          }
        });
        return;
      }
      if(name==='AnimTask_LeafBlade'){
        const template=data.templates.gLeafBladeSpriteTemplate;
        const target=coord(1),side=battlers[1]?.side==='player'?-1:1;
        const dx=(Math.trunc((battlers[1]?.sourceWidth||32)/2)+10)*side;
        const dy=(Math.trunc((battlers[1]?.sourceHeight||32)/2)+10)*side;
        const startY=56-side*64,startX=target.x+target.y-startY;
        // AnimTask_LeafBlade traverses seven arcs. The center passes and
        // the return leg use separate original leaf frames and priorities.
        const path=[
          [target.x-dx,target.y+dy,29],[target.x,target.y,31],
          [target.x-dx,target.y-dy,31],[target.x+dx,target.y+dy,29],
          [target.x,target.y,31],[target.x-dx,target.y+dy,31],[startX,startY,29]
        ];
        const leaf=taskSprite(template,{who:-1,x:startX,y:startY,subpriority:path[0][2]},Infinity);
        let segment=0,age=0,pause=0,trailParity=0;
        const job=addJob(()=>{
          if(pause>0){
            if(--pause===0){
              const next=path[++segment];
              leaf.subpriority=next[2];
              leaf.anim=animation(tableFor(template,'anims',segment),false);
              age=0;
            }
            return;
          }
          const [x,y]=path[segment];
          taskSprite(template,{who:-1,x:leaf.x+leaf.x2,y:leaf.y+leaf.y2,subpriority:leaf.subpriority,
            animIndex:segment,flicker:2,initialAge:trailParity++&1},18);
          if(age===10&&segment===path.length-1){
            leaf.dead=true;adapter.destroySprite?.(leaf);job.dead=true;
            return;
          }
          if(age===10){
            leaf.x+=leaf.x2;leaf.y+=leaf.y2;leaf.x2=leaf.y2=0;
            pause=7;
            return;
          }
          const distanceX=Math.trunc(Math.abs(x-leaf.x)*256/10)&~1;
          const distanceY=Math.trunc(Math.abs(y-leaf.y)*256/10)&~1;
          age++;
          leaf.x2=Math.sign(x-leaf.x)*((distanceX*age)>>8);
          leaf.y2=Math.sign(y-leaf.y)*((distanceY*age)>>8)+sin((3276*age)>>8,y<leaf.y?-8:8);
        });
        return;
      }
      if(name==='AnimTask_SetGrayscaleOrOriginalPal'){
        const id=targetFor(args[0]);
        if(battlers[id])adapter.grayscaleBattler?.(id,args[1]===0);
        return;
      }
      if(name==='AnimTask_DefenseCurlDeformMon'){
        // DefenseCurlDeformMonAffineAnimCmds. Task loops occupy their own tick.
        let command=0,elapsed=0,loops=2,sx=256,sy=256;
        const job=addJob(()=>{
          if(command===2){
            command=loops-- > 0 ? 0 : 3;
            return;
          }
          if(command===3){
            adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});
            job.dead=true;
            return;
          }
          sx+=command===0?-12:12;
          sy+=command===0?20:-20;
          adapter.affineBattler?.(0,{sx,sy,rotation:0});
          if(++elapsed===8){elapsed=0;command++;}
        });
        return;
      }
      if(name==='AnimTask_DrillPeckHitSplats'){
        let angle=0;
        const job=addJob(()=>{
          if(angle%32===0){
            args[0]=sin(angle,-13);args[1]=sin(angle+64,-13);args[2]=1;args[3]=3;
            const key='gFlashingHitSplatSpriteTemplate';
            sprite(data.templates[key],{args:[key,'ANIM_TARGET','3'],values:[null,1,3]});
          }
          angle+=8;
          if(angle>255)job.dead=true;
        });
        job.step();
        return;
      }
      if(name==='AnimTask_StretchTargetUp'||name==='AnimTask_StretchAttackerUp'){
        const id=name==='AnimTask_StretchTargetUp'?1:0;
        let age=0,sx=256,sy=256,x=4;
        offset(id,x,0);
        const job=addJob(()=>{
          if(age===20){
            offset(id,0,0);
            adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});
            job.dead=true;
            return;
          }
          sx+=age<10?10:-10;
          sy+=age<10?-13:13;
          x=-x;
          offset(id,x,0);
          adapter.affineBattler?.(id,{sx,sy,rotation:0});
          age++;
        });
        return;
      }
      if(name==='AnimTask_RockMonBackAndForth'){
        const id=targetFor(args[0]);
        if(!battlers[id]||args[1]<=0)return;
        const speed=clamp(args[2],0,2),span=8-2*speed;
        const sign=battlers[id].side==='player'?1:-1;
        const angle=(256+speed*128)*sign,shift=(speed+2)*sign;
        let cycles=args[1],step=0,age=0,rotation=0;
        const job=addJob(()=>{
          if(cycles===0){
            adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});
            job.dead=true;
            return;
          }
          const direction=step===1?-1:1;
          rotation-=angle*direction;
          offset(id,offsets[id].x+shift*direction,Math.abs(sin(rotation>>8,256))>>3);
          adapter.affineBattler?.(id,{sx:256,sy:256,rotation});
          if(++age>=span*(step===1?2:1)){
            age=0;
            if(++step===3){step=0;cycles--;}
          }
        });
        return;
      }
      if(name==='AnimTask_MetallicShine'){
        if(!data.metalShine)throw new Error('Missing imported source metal shine mask');
        const keepGray=args[0]!==0,tint=args[1]!==0,color=args[2];let x=-coord(0).x+96,y=-coord(0).y+32,ticks=0,cycles=0;
        adapter.metalShine?.({active:true,asset:data.metalShine,x,y,gray:!tint,color:tint?color:null,keepGray});
        const job=addJob(()=>{ticks+=4;x-=4;if(ticks===128){ticks=0;x+=128;cycles++;}
          if(cycles===2&&ticks===0)adapter.metalShine?.({active:false,gray:keepGray&&!tint,color:null});
          else if(cycles<2)adapter.metalShine?.({x,y});
          if(cycles===3)job.dead=true;
        });return;
      }
      if(name==='AnimTask_CreateSmallSolarBeamOrbs'){
        let timer=0,created=0;
        const job=addJob(()=>{if(--timer===-1){timer=6;created++;args[0]=15;args[1]=0;args[2]=80;args[3]=0;
          const prior=sprites.length;
          sprite(data.templates.gSolarBeamSmallOrbSpriteTemplate,{args:['gSolarBeamSmallOrbSpriteTemplate','ANIM_ATTACKER','3'],values:[null,0,3]});
          if(sprites.length>prior)sprites.at(-1).detached=true;
        }if(created===15)job.dead=true;});job.step();return;
      }
      if(name==='AnimTask_AnimateGustTornadoPalette'){
        let timer=0,left=args[1];const delay=args[0];
        const job=addJob(()=>{if(timer++===delay){timer=0;adapter.rotatePalette?.('ANIM_TAG_GUST',1,8,-1);}if(--left===0)job.dead=true;});return;
      }
      if(name==='AnimTask_ShakeTargetInPattern'){
        const patterns=[[-1,-1,0,1,1,0,0,-1,-1,1],[-1,0,1,0,-1,1,0,-1,0,1]];
        const max=args[0],vertical=args[2]===1,pattern=patterns[args[3]===0?0:1];let shakes=0;
        const job=addJob(()=>{const amount=args[1]*pattern[++shakes%10];offset(1,vertical?0:amount,vertical?Math.abs(amount):0,{x:0,y:0});if(shakes===max){offset(1,0,0);job.dead=true;}});job.step();return;
      }
      if(name==='AnimTask_InvertScreenColor'){
        adapter.invert?.({background:Boolean(args[0]&256),battlers:[...(args[1]&256?[0]:[]),...(args[2]&256?[1]:[])]});return;
      }
      if(name==='SoundTask_PlaySE1WithPanning'||name==='SoundTask_PlaySE2WithPanning'){
        const op=name==='SoundTask_PlaySE1WithPanning'?'playse1withpan':'playse2withpan';
        adapter.sound?.(op,[args[0],adjustSoundPan(args[1])]);return;
      }
      if(name==='AnimTask_IsTargetPlayerSide'){args[7]=battlers[1]?.side==='player'?1:0;return;}
      if(name==='AnimTask_SporeDoubleBattle'){adapter.layer?.('spore-double-priority',[],[]);return;}
      if(name==='AnimTask_SetAllNonAttackersInvisiblity'){
        for(let id=1;id<battlers.length;id++)if(battlers[id])adapter.layer?.(args[0]?'invisible':'visible',[id]);return;
      }
      if(name==='AnimTask_BlendMonInAndOut'){
        const id=targetFor(args[0]);if(id===undefined||!battlers[id])return;
        const color=args[1],peak=args[2],delay=args[3];
        let amount=0,timer=0,cycles=args[4],falling=false;
        const job=addJob(()=>{
          if(++timer<delay)return;timer=0;
          amount+=falling?-1:1;palette({battlers:[id]},amount,color);
          if(amount===peak)falling=true;
          if(amount===0){if(--cycles===0)job.dead=true;else falling=false;}
        });return;
      }
      if(name==='AnimTask_ElectricBolt'){
        const [x,y,variant]=args;
        const template={...data.templates.sElectricBoltSegmentSpriteTemplate,width:variant?16:8,height:16};
        let age=0;
        const job=addJob(()=>{
          if(age===10){job.dead=true;return;}
          if(age%2===0){
            const index=age/2,base=variant?8:0;
            const part=taskSprite(template,{x,y:y+(index+1)*16,tileBase:base+(index===4?0:index*(variant?4:1)),detached:true},15);
            part.step();
          }
          age++;
        });return;
      }
      if (name === 'AnimTask_IsContest') { args[7]=0; return; } // FireRed IsContest() is FALSE.
      if (name === 'AnimTask_IsTargetSameSide') { args[7]=battlers[0]?.side===battlers[1]?.side ? 1 : 0; return; }
      if(name==='AnimTask_CreateSurfWave'){
        const foe=battlers[0]?.side!=='player',key=(foe?'Opponent':'Player')+(args[0]===0?'Surf':'MuddyWater'),asset=data.surfBackgrounds?.[key];
        if(!asset)throw new Error('Missing imported surf background:'+key);
        let x=foe?-224:0,y=foe?256:-48,top=foe?0:48,bottom=foe?0:112,scanState=1,phase=0,colorTimer=0,fadeTimer=1,fadeStep=0,coefficient=0,hold=0;
        adapter.wave?.({asset,key,x,y,top,bottom,coefficient});
        const job=addJob(()=>{
          if(phase===1){phase=2;adapter.wave?.({clear:true});return;}
          if(phase===2){job.dead=true;return;}
          x=s16(x+(foe?2:-2));y=s16(y+(foe?-1:1));
          if(++colorTimer===4){colorTimer=0;adapter.rotateBackgroundPalette?.(1,7,-1);}
          if(++fadeTimer>1){fadeTimer=0;fadeStep++;if(fadeStep<14){coefficient=fadeStep;hold++;}if(fadeStep>54){hold--;coefficient=hold;}}
          if(scanState===0)scanState=1;
          else if(scanState===1){if(!foe){if(--top<=0){top=0;scanState=2;}}else if(++bottom>111)scanState=2;}
          adapter.wave?.({x,y,top,bottom,coefficient});
          if(coefficient===0)phase=1;
        });return;
      }
      if(name==='AnimTask_GetAttackerSide'||name==='AnimTask_GetTargetSide'){args[7]=battlers[name==='AnimTask_GetAttackerSide'?0:1]?.side==='player'?0:1;return;}
      if(name==='AnimTask_StartSlidingBg'){
        const a=Array.from(args),mirror=a[2]&&battlers[0]?.side!=='player'?-1:1;
        if(mirror===-1){args[0]=-args[0];args[1]=-args[1];}
        let x=0,y=0;const job=addJob(()=>{
          x=s16(x+a[0]*mirror);y=s16(y+a[1]*mirror);backgroundOffset.x+=x>>8;backgroundOffset.y+=y>>8;x&=255;y&=255;
          adapter.backgroundOffset?.(backgroundOffset);
          if(args[7]===a[3]){backgroundOffset.x=0;backgroundOffset.y=0;adapter.backgroundOffset?.(backgroundOffset);job.dead=true;}
        },'ambient');return;
      }
      if(name==='AnimTask_SetPsychicBackground'){
        let timer=0;const job=addJob(()=>{if(++timer===4){timer=0;adapter.rotateBackgroundPalette?.(1,11,-1);}if(args[7]===-1)job.dead=true;},'ambient');return;
      }
      if(name==='AnimTask_Flash'){
        const selector={battlers:battlers.map((row,id)=>row?id:null).filter(id=>id!==null),background:false};palette(selector,16,0);palette(1,16,32767);
        let phase=0,timer=0,amount=16;const job=addJob(()=>{
          if(phase===0){if(++timer>6){timer=0;phase=1;}}
          else if(phase===1){if(++timer>1){timer=0;amount--;palette(selector,amount,0);palette(1,amount,32767);if(amount===0)phase=2;}}
          else job.dead=true;
        });return;
      }
      if(name==='AnimTask_Withdraw'){
        let angle=0,phase=0,timer=0;const sign=battlers[0]?.side==='player'?-1:1;
        const job=addJob(()=>{
          const displayed=angle*sign;adapter.affineBattler?.(0,{sx:256,sy:256,rotation:displayed});
          if(phase===0)angle=s16(angle+176);else if(phase===1){if(++timer===30)phase=2;return;}else angle=s16(angle-176);
          offset(0,offsets[0].x,Math.abs(data.sineTable[(displayed>>8)&255])>>3);
          if(angle===3872||angle===0){if(phase===2){adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});offset(0,offsets[0].x,0);job.dead=true;}else phase++;}
        });return;
      }
      if(name==='AnimTask_TraceMonBlended'){
        const a=Array.from(args),id=targetFor(a[0]);if(id===undefined||!battlers[id])return;
        let left=a[3],timer=0,clones=0;
        const job=addJob(()=>{
          if(left>0){if(timer>0){timer--;return;}
            const handle=adapter.cloneBattler?.(id);if(handle)cloneHandles.add(handle);let life=a[2];clones++;
            const clone=addJob(()=>{if(life>0)life--;else{adapter.destroyClone?.(handle);cloneHandles.delete(handle);clones--;clone.dead=true;}},'trace');
            left--;timer=a[1];
          }else if(clones===0)job.dead=true;
        });return;
      }
      if(name==='AnimTask_WindUpLunge'){
        const a=Array.from(args),id=targetFor(a[0]);if(id===undefined||!battlers[id])return;if(a[3]<=0||a[6]<=0)throw new Error('Invalid source lunge duration');
        const mirror=battlers[0]?.side==='player'?1:-1;if(mirror===-1){args[1]=-args[1];args[5]=-args[5];}
        let left=a[3],wait=a[4],lunge=a[6],phase=0,x=0,extra=0,angle=0;
        const dx=Math.trunc(a[1]*mirror*256/a[3]),vx=Math.trunc(a[5]*mirror*256/a[6]),wave=Math.trunc(32768/a[3]);
        const job=addJob(()=>{if(phase===0){x=s16(x+dx);offset(id,x>>8,sin(angle>>8,a[2]));angle=s16(angle+wave);if(--left===0)phase=1;}
          else if(wait>0)wait--;else{extra=s16(extra+vx);offset(id,(extra>>8)+(x>>8),offsets[id].y);if(--lunge===0)job.dead=true;}
        });return;
      }
      if(name==='AnimTask_SlideOffScreen'){
        const a=Array.from(args),id=targetFor(a[0]);if(id===undefined||!battlers[id])return;
        const speed=a[1]*(battlers[1]?.side==='player'?-1:1);const job=addJob(()=>{offset(id,offsets[id].x+speed,offsets[id].y);const x=coord(id).x+offsets[id].x;if(x< -32||x>272)job.dead=true;});return;
      }
      if(name==='AnimTask_IsPowerOver99'){if(!Number.isFinite(context.movePower))throw new Error('Missing authoritative movePower');args[15]=context.movePower>99?1:0;return;}
      if(name==='AnimTask_RotateMonSpriteToSide'||name==='AnimTask_RotateMonToSideAndRestore'){
        const a=Array.from(args),id=targetFor(a[2]);if(id===undefined||!battlers[id])return;
        const special=name==='AnimTask_RotateMonToSideAndRestore',adjust=special||battlers[id].side==='player';
        if(special&&battlers[id].side!=='player'){a[1]=-a[1];args[1]=a[1];}
        let angle=a[3]===1?a[0]*a[1]:0,delta=a[1],left=a[0],mode=a[3];if(adjust){angle=-angle;delta=-delta;}
        const job=addJob(()=>{
          angle=s16(angle+delta);adapter.affineBattler?.(id,{sx:256,sy:256,rotation:angle});
          if(adjust){const sine=data.sineTable[(angle>>8)&255];offset(id,offsets[id].x,Math.abs(sine)>>3);}
          if(--left<=0){if(mode===2){left=a[0];delta=-delta;mode=1;}else{if(mode===1){adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});offset(id,offsets[id].x,0);}job.dead=true;}}
        });return;
      }
      if(name==='AnimTask_BlendColorCycle'||name==='AnimTask_BlendColorCycleExclude'){
        const a=Array.from(args);let left=a[2],restore=false;
        const selector=name==='AnimTask_BlendColorCycle'?a[0]:{battlers:battlers.map((row,id)=>row&&id>1?id:null).filter(id=>id!==null),background:a[0]===1};
        beginNormalFade(selector,a[1],0,a[4],a[5]);left--;restore=!restore;
        const job=addJob(()=>{
          if(normalFade)return;
          if(left>0){const start=restore?a[4]:a[3],target=left===1?0:restore?a[3]:a[4];beginNormalFade(selector,a[1],start,target,a[5]);left--;restore=!restore;}
          else job.dead=true;
        });return;
      }
      if(name==='AnimTask_FlashAnimTagWithColor'){
        const a=Array.from(args),tag=Object.keys(data.assets).find(tag=>data.constants[tag]===a[0]);if(!tag)throw new Error('Unknown palette tag:'+a[0]);
        let timer=a[1],flag=a[1],left=a[2],finishing=false;beginNormalFade({tag},0,a[4],a[4],a[3]);
        const job=addJob(()=>{
          if(finishing){if(!normalFade){beginNormalFade({tag},0,0,0,0);job.dead=true;}return;}
          if(timer>0){timer--;return;}if(normalFade)return;if(left===0){finishing=true;return;}
          const amount=flag&256?a[4]:a[6],color=flag&256?a[3]:a[5];beginNormalFade({tag},0,amount,amount,color);flag^=256;timer=flag&255;left--;
        });return;
      }
      if(['AnimTask_BlendBattleAnimPal','AnimTask_BlendBattleAnimPalExclude','AnimTask_BlendParticle','AnimTask_BlendNonAttackerPalettes'].includes(name)){
        if(name==='AnimTask_BlendNonAttackerPalettes')for(let i=5;i>0;i--)args[i]=args[i-1];
        const a=Array.from(args);let selector=a[0];
        if(name==='AnimTask_BlendNonAttackerPalettes')selector={battlers:[1,2,3].filter(id=>battlers[id])};
        if(name==='AnimTask_BlendParticle'){
          const tag=Object.keys(data.assets).find(tag=>data.constants[tag]===a[0]);if(!tag)throw new Error('Unknown palette tag:'+a[0]);selector={tag};
        }else if(name==='AnimTask_BlendBattleAnimPalExclude'){
          const excludes={0:[0],1:[1],2:[0],3:[1],4:[0,1],5:[],6:[2],7:[3]};
          selector={battlers:battlers.map((row,id)=>row&&!excludes[a[0]]?.includes(id)?id:null).filter(id=>id!==null),background:![2,3,6,7].includes(a[0])};
        }
        let timer=0,amount=a[2];const job=addJob(()=>{
          if(timer===a[1]){timer=0;palette(selector,amount,a[4]);if(amount<a[3])amount++;else if(amount>a[3])amount--;else job.dead=true;}else timer++;
        });job.step();return;
      }
      if(name==='AnimTask_ScaleMonAndRestore'){
        const a=Array.from(args),id=targetFor(a[3]);if(id===undefined||!battlers[id])return;
        let sx=256,sy=256,dx=a[0],dy=a[1],left=a[2],back=a[2];
        const job=addJob(()=>{sx=s16(sx+dx);sy=s16(sy+dy);adapter.affineBattler?.(id,{sx,sy,rotation:0});if(--left===0){if(back>0){dx=-dx;dy=-dy;left=back;back=0;}else{adapter.affineBattler?.(id,{sx:256,sy:256,rotation:0});job.dead=true;}}});return;
      }
      if (name === 'AnimTask_StartSinAnimTimer') {
        let left=args[0];args[7]=0;
        const job=addJob(()=>{args[7]=(args[7]+3)&255;if(--left===0)job.dead=true;});return;
      }
      if (name === 'AnimTask_SwayMon') {
        const a=Array.from(args),id=targetFor(a[4]);if(id===undefined||!battlers[id])return;
        const amplitude=a[1]*(battlers[0]?.side!=='player'?-1:1);
        let angle=0,loops=a[3],flagA=0,flagB=1;
        const job=addJob(()=>{
          angle=(angle+a[2])&65535;const wave=angle>>8,value=sin(wave,amplitude);
          if(a[0]===0)offset(id,value,offsets[id].y);else offset(id,offsets[id].x,Math.abs(value)*(battlers[id].side==='player'?1:-1));
          if((wave>127&&flagA===0&&flagB===1)||(wave<127&&flagA===1&&flagB===0)){
            flagA^=1;flagB^=1;if(--loops===0){offset(id,0,0);job.dead=true;}
          }
        });return;
      }
      if(name==='AnimTask_ShakeTargetBasedOnMovePowerOrDmg'){
        const a=Array.from(args),power=a[0]===0?context.movePower:context.moveDamage;
        if(!Number.isFinite(power))throw new Error('Missing authoritative '+(a[0]===0?'movePower':'moveDamage'));
        const amount=clamp(Math.trunc(power/12),1,16),low=Math.trunc(amount/2),high=low+(amount&1),original={...offsets[1]};
        let timer=0,toggle=0,left=a[2];const job=addJob(()=>{
          if(++timer>a[1]){
            timer=0;toggle^=1;offset(1,a[3]?original.x+(toggle?high:-low):offsets[1].x,a[4]?(toggle?amount:0):offsets[1].y,original);
            if(--left===0){offset(1,0,0);job.dead=true;}
          }
        });return;
      }
      if(name==='AnimTask_HorizontalShake'){
        const a=Array.from(args);if(a[1]===0&&!Number.isFinite(context.movePower))throw new Error('Missing authoritative movePower');
        const initial=a[1]!==0?a[1]+3:Math.trunc(context.movePower/10)+3;
        const ids=a[0]===4?battlers.map((b,id)=>b?id:null).filter(id=>id!==null):[targetFor(a[0])].filter(id=>id!==undefined);
        const terrain=a[0]===5;let amount=initial,phase=0,timer=0,delay=0;
        const job=addJob(()=>{
          if(phase===2){if(terrain)adapter.terrainOffset?.(0);else ids.forEach(id=>offset(id,0,offsets[id].y));job.dead=true;return;}
          if(++delay<=1)return;delay=0;
          const x=terrain?(timer&1?-amount:amount):(timer&1?-Math.trunc(amount/2):Math.trunc(amount/2)+(amount&1));
          if(terrain)adapter.terrainOffset?.(x);else ids.forEach(id=>offset(id,x,offsets[id].y,{x:0,y:offsets[id].y}));
          if(++timer===(phase===0?a[2]:4)){timer=0;if(--amount===0)phase=2;else if(phase===0)phase=1;}
        });return;
      }
      const a = Array.from(args), id=targetFor(a[0]);
      if (id === undefined || !battlers[id]) return;
      if (name.startsWith('AnimTask_ShakeMon')) {
        let remaining=a[3], timer=name==='AnimTask_ShakeMonInPlace'?0:a[4], flips=0;
        const original={...offsets[id]}, inPlace=name==='AnimTask_ShakeMonInPlace';
        offset(id,inPlace?original.x+a[1]:a[1],inPlace?original.y+a[2]:a[2],original);
        const job=addJob(() => {
          if(timer!==0){timer--;return;}
          if(inPlace){
            offset(id,offsets[id].x+(flips&1?a[1]*2:-a[1]*2),offsets[id].y+(flips&1?a[2]*2:-a[2]*2),original);
            flips++;timer=a[4];
            if(flips>=remaining){offset(id,original.x,original.y);job.dead=true;}
          }else{
            const signed=name==='AnimTask_ShakeMon2';
            offset(id,signed?(offsets[id].x===a[1]?-a[1]:a[1]):(offsets[id].x===0?a[1]:0),signed?(offsets[id].y===a[2]?-a[2]:a[2]):(offsets[id].y===0?a[2]:0),original);
            timer=a[4];if(--remaining===0){offset(id,0,0);job.dead=true;}
          }
        });
        job.step(); return; // The source calls its first task step immediately.
      }
      if (name === 'AnimTask_TranslateMonElliptical' || name === 'AnimTask_TranslateMonEllipticalRespectSide') {
        if(!data.sineTable?.length)throw new Error('Missing source sine table');
        const width=a[1]*(name.endsWith('RespectSide')&&battlers[0]?.side!=='player'?-1:1),height=a[2],period=1<<clamp(a[4],0,5);
        let angle=0,loops=a[3];
        const job=addJob(()=>{
          offset(id,(data.sineTable[angle]*width)>>8,-((data.sineTable[angle+64]*height)>>8)+height);
          angle=(angle+period)&255;if(angle===0)loops--;if(loops===0){offset(id,0,0);job.dead=true;}
        });job.step();return;
      }
      throw new Error('Unsupported task:' + name);
    }
    function moveSprite(callback,a) {
      let id=a[0]===0?0:1, duration, x=0,y=0,restore=false;
      if(callback==='DoHorizontalLunge'||callback==='DoVerticalDip'){
        id=callback==='DoVerticalDip'?targetFor(a[2]):0;
        if(id===undefined||!battlers[id])return;
        duration=a[0];let tick=0, direction=1;
        const amount=a[1]*(callback==='DoHorizontalLunge'&&battlers[0]?.side!=='player'?-1:1);
        const job=addJob(()=>{
          if(tick===duration){tick=0;if(direction===-1){job.dead=true;return;}direction=-1;return;}
          offset(id,offsets[id].x+(callback==='DoHorizontalLunge'?amount*direction:0),offsets[id].y+(callback==='DoVerticalDip'?amount*direction:0));tick++;
        });return;
      }
      if(!battlers[id])return;
      const original={...offsets[id]};
      if(callback==='SlideMonToOriginalPos'){
        duration=a[2];x=a[1]===2?original.x:0;y=a[1]===1?original.y:0;
      }else{
        duration=a[4];x=a[1];y=a[2];
        if(battlers[id].side!=='player'){x=-x;if(a[3]===1)y=-y;}
        if(callback==='SlideMonToOffsetAndBack'){x+=original.x;y+=original.y;restore=a[5]!==0;}
      }
      if(duration<=0)throw new Error('Invalid source translation duration');
      let fixedX=original.x<<8,fixedY=original.y<<8,left=duration;
      const dx=Math.trunc((x-original.x)*256/duration),dy=Math.trunc((y-original.y)*256/duration);
      const job=addJob(()=>{
        if(left>0){left--;fixedX=s16(fixedX+dx);fixedY=s16(fixedY+dy);offset(id,fixedX>>8,fixedY>>8);}
        else{if(callback==='SlideMonToOriginalPos')offset(id,x,y);if(restore)offset(id,0,0);job.dead=true;}
      });
    }
    function sprite(template,node) {
      const a=Array.from(args),callback=template.callback;
      if(callback==='AnimBurnFlame'){a[0]=-a[0];a[2]=-a[2];}
      if(callback==='AnimNeedleArmSpike'&&a[4]===0||callback==='AnimMovementWaves'&&a[2]===0)return;
      if(callback==='AnimSimplePaletteBlend'){
        beginNormalFade(a[0],a[1],a[2],a[3],a[4]);const job=addJob(()=>{if(!normalFade)job.dead=true;});return;
      }
      if(callback==='AnimComplexPaletteBlend'){
        let timer=a[1],flag=a[1],left=a[2],finishing=false;palette(a[0],a[4],a[3]);
        const job=addJob(()=>{
          if(finishing){palette(a[0],0,0);job.dead=true;return;}
          if(timer>0){timer--;return;}if(normalFade)return;
          if(left===0){finishing=true;return;}
          palette(a[0],flag&256?a[4]:a[6],flag&256?a[3]:a[5]);flag^=256;timer=flag&255;left--;
        });return;
      }
      if(callback==='AnimShakeMonOrBattleTerrain'){
        const [amplitude,delay,duration,selector]=a,axis=selector%2,terrain=selector<2;
        const prior=offsets.map(point=>({...point}));
        let tick=delay,left=duration,step=-amplitude,shift=0;
        const apply=amount=>{
          if(terrain)adapter.terrainOffset?.(axis===0?amount:0,axis===1?amount:0);
          else battlers.forEach((mon,id)=>{if(mon)offset(id,prior[id].x+(axis===0?amount:0),prior[id].y+(axis===1?amount:0),prior[id]);});
        };
        const job=addJob(()=>{if(left--<=0){apply(0);job.dead=true;return;}if(tick--<=0){tick=delay;shift+=step;step=-step;apply(shift);}});
        return;
      }
      if(['DoHorizontalLunge','DoVerticalDip','SlideMonToOffset','SlideMonToOffsetAndBack','SlideMonToOriginalPos'].includes(callback)){moveSprite(callback,a);return;}
      if(callback==='AnimBowMon'){
        const side=battlers[0]?.side==='player'?1:-1;
        const phase=a[0];
        const start={...offsets[0]};
        let age=0;
        const rotate=angle=>{
          adapter.affineBattler?.(0,{sx:256,sy:256,rotation:angle});
          offset(0,offsets[0].x,Math.abs(sin(angle>>8,256))>>3);
        };
        const job=addJob(()=>{
          age++;
          if(phase===0){
            if(age>=2&&age<=7)offset(0,start.x-2*side*(age-1),start.y);
            else if(age>=9&&age<=12)rotate(-768*side*(age-8));
            else if(age===13)job.dead=true;
          }else if(phase===1){
            if(age>=2&&age<=5)offset(0,start.x+3*side*(age-1),start.y);
            else if(age===7)job.dead=true;
          }else if(phase===2){
            if(age>=10&&age<=12)rotate(side*(-3072+1024*(age-9)));
            else if(age===13)job.dead=true;
          }else job.dead=true;
        });
        return;
      }
      let who=1,ax=a[0],ay=a[1],animIndex=0,affineIndex=0,lifetime=null,special=null;
      if(callback==='AnimSolarBeamBigOrb'||callback==='AnimSolarBeamSmallOrb'){
        who=0;if(callback==='AnimSolarBeamBigOrb')animIndex=a[3];
      }else if(['AnimSludgeBombHitParticle','AnimFireSpread','AnimFireCross','AnimLightning'].includes(callback)){
        who=targetFor(value(node,1))??1;
        if(callback==='AnimSludgeBombHitParticle'){ax=0;ay=0;}
        if(callback==='AnimFireCross'){ax=a[0];ay=a[1];}
      }else if(['AnimRazorLeafParticle','AnimHyperBeamOrb','AnimRazorWindTornado','AnimFireSpiralOutward','AnimFireRing'].includes(callback)){
        who=0;
        if(callback==='AnimHyperBeamOrb'){animIndex=visualRandom()%8;ax=20;ay=0;}
        if(callback==='AnimRazorLeafParticle'){ax=0;ay=0;}
        if(callback==='AnimRazorWindTornado'&&battlers[0]?.side==='player')ay+=16;
      }else if(callback==='AnimEyeSparkle'||callback==='AnimMagentaHeart'){
        who=0;
      }else if(callback==='AnimHornHit'){
        const target=coord(1),side=battlers[0]?.side==='player'?1:-1;
        who=-1;ax=target.x+a[0]-40*side;ay=target.y+a[1]+20*side;
      }else if(callback==='AnimHitSplatRandom'){
        who=a[0]===0?0:1;
        affineIndex=a[1]===-1?visualRandom()&3:a[1];args[1]=affineIndex;
        ax=visualRandom()%48-24;ay=visualRandom()%24-12;
      }else if(callback==='AnimCrossImpact'){
        who=a[2]===0?0:1;lifetime=a[3]+1;
      }else if(callback==='AnimCrossChopHand'){
        who=1;animIndex=a[2]===0?0:1;
      }else if(callback==='AnimFireSpiralInward'||callback==='AnimSuperFang'){
        who=1;ax=ay=0;
      }else if(callback==='AnimGuillotinePincer'){
        who=1;animIndex=a[0];ax=a[0]?-32:32;ay=-ax;
      }else if(callback==='InitSwirlingFogAnim'){
        const side=a[4]===0?0:1,partner=side+2,origin=coord(side);
        who=-1;
        ax=(a[5]&&battlers[partner]?(origin.x+coord(partner).x)/2:origin.x)+a[0]*(battlers[side]?.side==='player'?1:-1);
        ay=(a[5]&&battlers[partner]?(origin.y+coord(partner).y)/2:origin.y)+a[1]+(battlers[1]?.side==='player'?8:0);
      }else if(callback==='AnimShadowBall'){who=0;ax=0;ay=0;}
      else if(callback==='AnimSpinningKickOrPunch'){who=1;animIndex=a[2];}
      else if(callback==='AnimEllipticalGust'){who=1;ax=a[0];ay=a[1]+20;}
      else if(callback==='AnimGustToTarget'||callback==='AnimAirWaveCrescent'){
        who=0;
        if(callback==='AnimAirWaveCrescent'&&battlers[0]?.side!=='player'){ay=-a[1];args[1]=ay;a[2]=-a[2];a[3]=-a[3];args[2]=a[2];args[3]=a[3];}
      }
      else if(['AnimFang','AnimClawSlash','AnimRockFragment','AnimIcePunchSwirlingParticle','AnimBulletSeed'].includes(callback)){
        who=targetFor(value(node,1))??1;
        if(callback==='AnimFang'){ax=0;ay=0;}
        if(callback==='AnimClawSlash')animIndex=a[2];
        if(callback==='AnimRockFragment')animIndex=a[5];
        if(callback==='AnimIcePunchSwirlingParticle'){ax=0;ay=0;}
        if(callback==='AnimBulletSeed')who=0;
      }else if(['AnimLeechSeed','AnimSludgeProjectile','AnimDirtScatter','AnimSonicBoomProjectile','AnimTranslateLinearSingleSineWave','AnimRaiseSprite'].includes(callback)){
        who=0;
        if(callback==='AnimSludgeProjectile'&&!a[3])animIndex=2;
        if(callback==='AnimRaiseSprite')animIndex=a[4];
        if(callback==='AnimSonicBoomProjectile'&&battlers[0]?.side!=='player'){ay=-a[1];args[1]=ay;args[2]=-args[2];args[3]=-args[3];a[2]=-a[2];a[3]=-a[3];}
      }else if(callback==='AnimSmallBubblePair'){who=a[3]===0?0:1;}
      else if(callback==='AnimDragonRageFirePlume'||callback==='AnimAngerMark'){
        who=a[0]===0?0:1;ax=a[1];ay=a[2];
      }else if(callback==='AnimSparkElectricity'){
        who=a[4]===2?(battlers[2]?2:0):a[4]===3?(battlers[3]?3:1):a[4]===0?0:1;ax=0;ay=0;lifetime=a[3]+1;
      }else if(callback==='AnimLeechLifeNeedle'){
        who=1;if(battlers[1]?.side==='player'){a[0]=-a[0];a[1]=-a[1];args[0]=a[0];args[1]=a[1];}ax=a[0];ay=a[1];
      }else if(callback==='AnimArmThrustHit'){
        who=1;const reversed=(Number(context.moveTurn)+(battlers[1]?.side==='player'?1:0))&1;
        ax=reversed?-a[0]:a[0];ay=a[1];animIndex=a[3]+reversed;lifetime=a[2]+1;
      }else if(callback==='AnimBlockX'){who=1;ax=0;ay=0;}
      else if(callback==='AnimBonemerangProjectile'){who=0;ax=0;ay=0;}
      else if(callback==='AnimQuestionMark'){who=0;ax=(battlers[0]?.width||64)/2;ay=-(battlers[0]?.height||64)/2;}
      else if(callback==='AnimNeedleArmSpike'){who=a[0]===0?0:1;ax=a[1]===0?a[2]:0;ay=a[1]===0?a[3]:0;}
      else if(callback==='AnimMovementWaves'){who=a[0]===0?0:1;ax=a[1]?-32:32;ay=0;animIndex=a[1];}
      else if(callback==='AnimTravelDiagonally'||callback==='AnimBurnFlame'){who=1;}
      else if(callback==='AnimConfusionDuck'){who=1;animIndex=battlers[0]?.side==='player'?1:0;}
      else if(callback==='AnimWhirlwindLine'){who=a[2]===0?0:1;ax=a[0]-32+(battlers[who]?.side==='player'?8:0);ay=a[1];}
      else if(callback==='AnimFistOrFootRandomPos'){
        who=a[0]===0?0:1;animIndex=a[2]<0?visualRandom()%5:a[2];args[2]=animIndex;
        const width=Math.max(1,Math.trunc((battlers[who]?.width||64)/2)),height=Math.max(1,Math.trunc((battlers[who]?.height||64)/4));
        ax=visualRandom()%width;ay=visualRandom()%height;if(visualRandom()&1)ax=-ax;if(visualRandom()&1)ay=-ay;
        if(battlers[who]?.side==='player')ay-=16;lifetime=a[1]+1;
      }
      else if(callback==='AnimBasicFistOrFoot'){who=a[3]===0?0:1;animIndex=a[4];lifetime=a[2]+2;}
      else if(callback==='AnimSlashSlice'){who=a[0]===0?0:1;ax=a[1];ay=a[2];}
      else if(callback==='AnimCuttingSlice'){who=1;ax=a[2]===0?a[0]:-a[0];ay=a[1]+(battlers[1]?.side==='player'?8:0);}
      else if(['TranslateAnimSpriteToTargetMonLocation','AnimSlideHandOrFootToTarget','AnimJumpKick','AnimEmberFlare','AnimToTargetInSinWave','AnimSleepLetterZ','AnimSwordsDanceBlade','AnimOutrageFlame','AnimLetterZ','AnimSpinningSparkle','AnimThrowProjectile','AnimDragonFireToTarget','AnimLeer','AnimSpikes','AnimPowerAbsorptionOrb','AnimDefensiveWall','AnimProtect'].includes(callback)){
        who=0;
        if(callback==='AnimSlideHandOrFootToTarget'||callback==='AnimJumpKick'){animIndex=a[6];if(a[7]===1&&battlers[0]?.side!=='player'){a[1]=-a[1];a[3]=-a[3];args[1]=a[1];args[3]=a[3];}args[6]=0;}
        if(callback==='AnimSleepLetterZ'&&battlers[0]?.side!=='player')affineIndex=1;
        if(callback==='AnimDragonFireToTarget'){if(battlers[0]?.side!=='player'){affineIndex=1;ax=a[1];}else animIndex=1;}
        if(callback==='AnimLetterZ')ay=0;
      }
      else if(['AnimMovePowderParticle','AnimLick','AnimBite','AnimWhipHit','AnimFurySwipes','AnimStompFoot','AnimSlidingKick','AnimViceGripPincer','AnimAbsorptionOrb','AnimBoneHitProjectile','AnimBubbleEffect','AnimSporeParticle','AnimConstrictBinding','AnimKnockOffStrike','AnimDizzyPunchDuck'].includes(callback)){
        who=1;
        if(callback==='AnimBite')affineIndex=a[2];
        if(callback==='AnimWhipHit'&&battlers[0]?.side==='player')animIndex=1;
        if(callback==='AnimFurySwipes')animIndex=a[2];
        if(callback==='AnimViceGripPincer'){animIndex=a[0]?1:0;ax=a[0]?-32:32;ay=a[0]?32:-32;}
        if(callback==='AnimSporeParticle')animIndex=a[4];
        if(callback==='AnimConstrictBinding')affineIndex=a[2];
        if(callback==='AnimKnockOffStrike'&&battlers[1]?.side==='player')affineIndex=1;
      }
      else if(callback==='AnimRevengeScratch'){who=a[2]===0?0:1;if(battlers[0]?.side!=='player')animIndex=1;}
      else if(callback==='AnimElectricity'){who=1;ax=a[0];ay=a[1];lifetime=a[2]+2;}
      else if(callback==='AnimThunderboltOrb'){who=1;ax=a[1]*(battlers[1]?.side==='player'?-1:1);ay=a[2];}
      else if(callback==='AnimSparkElectricityFlashing'){who=(a[7]&0x8000)?1:0;ax=a[0]*(battlers[who]?.side==='player'?-1:1);ay=a[1];}
      else if(callback==='AnimThunderWave'){who=1;ax=a[0];ay=a[1];}
      else if(['AnimWaterGunDroplet','AnimIceEffectParticle'].includes(callback)){who=1;ax=a[0];ay=a[1];}
      else if(['AnimWaterBubbleProjectile','AnimTranslateStinger','AnimMissileArc','AnimIceBeamParticle'].includes(callback)){
        who=0;ax=a[0];ay=callback==='AnimTranslateStinger'&&battlers[0]?.side!=='player'?-a[1]:a[1];
      }else if(callback==='AnimFrenzyPlantRoot'){
        who=0;const from=coord(0),to=coord(1);
        ax=Math.trunc((to.x-from.x)*a[0]/100)+a[1];ay=Math.trunc((to.y-from.y)*a[0]/100)+a[2];animIndex=a[4];
      }else if(callback==='AnimFallingRock'){who=1;ax=a[0];ay=14;animIndex=a[1];}
      else if(callback==='AnimGrantingStars')who=a[2]===0?0:1;
      else if(callback==='AnimWallSparkle')who=a[2]===0?0:1;
      else if(callback==='AnimGuardRing'){who=0;ax=0;ay=40;}
      else if(callback==='AnimReversalOrb'){who=0;ax=0;ay=0;}
      else if(callback==='AnimSharpenSphere'){who=0;ax=0;ay=-12;}
      else if(callback==='AnimTailGlowOrb'){who=a[0]===0?0:1;ax=0;ay=18;}
      else if(callback==='AnimSunlight'){who=-1;ax=0;ay=0;}
      else if(callback==='AnimAssistPawprint'){who=-1;ax=a[0];ay=a[1];}
      else if(callback==='AnimSweetScentPetal'){who=-1;ax=battlers[0]?.side==='player'?0:240;ay=a[0]-(battlers[0]?.side==='player'?0:30);animIndex=a[1];}
      else if(callback==='AnimEndureEnergy'){who=a[0]===0?0:1;ax=a[1];ay=a[2];}
      else if(callback==='AnimParticleInVortex'){who=a[6]===0?0:1;}
      else if(callback==='AnimRoarNoiseLine'){who=-1;const from=coord(0);ax=from.x+a[0]*(battlers[0]?.side==='player'?1:-1);ay=from.y+a[1];animIndex=a[2]===2?1:0;}
      else if(callback==='AnimHyperVoiceRing'){who=-1;const id=a[5]?1:0,from=coord(id);ax=from.x+a[0]*(battlers[id]?.side==='player'?-1:1);ay=from.y+a[1];}
      else if(callback==='AnimEruptionFallingRock'){who=-1;ax=a[0];ay=a[1];}
      else if(callback==='AnimUproarRing'){who=a[2]?1:0;ax=a[0];ay=a[1];affineIndex=1;}
      else if(callback==='AnimJaggedMusicNote'){who=-1;const center=coord(a[0]?1:0);ax=center.x+a[1]*(battlers[a[0]?1:0]?.side==='player'?1:-1);ay=center.y+a[2];}
      else if(callback==='AnimHitSplatOnMonEdge'){
        who=-1;const id=targetFor(a[0]),center=coord(id);ax=center.x+(offsets[id]?.x||0)+a[1];ay=center.y+(offsets[id]?.y||0)+a[2];affineIndex=a[3];
      }
      else if(callback==='AnimOverheatFlame'){who=0;ax=ay=0;}
      else if(callback==='AnimSpotlight'||callback==='AnimFlatterSpotlight'){who=1;ax=a[0];ay=a[1];}
      else if(callback==='AnimClappingHand'||callback==='AnimClappingHand2'){who=a[3]===0?0:targetFor(value(node,1))??1;ax=a[0];ay=a[1];}
      else if(callback==='AnimFlatterConfetti'){who=-1;ax=a[0]?248:-8;ay=104;}
      else if(callback==='AnimConfuseRayBallBounce'||callback==='AnimWillOWispOrb'){
        who=0;ax=a[0];ay=a[1];if(callback==='AnimWillOWispOrb')animIndex=a[2];
      }else if(callback==='AnimConfuseRayBallSpiral'){who=1;ax=a[0];ay=a[1];}
      else if(callback==='AnimWillOWispFire'){who=1;ax=ay=0;}
      else if(callback==='AnimGrowingChargeOrb'||callback==='AnimElectricPuff'){
        who=a[0]?1:0;ax=callback==='AnimElectricPuff'?a[1]:0;ay=callback==='AnimElectricPuff'?a[2]:0;
      }else if(callback==='AnimGrowingShockWaveOrb'){who=0;ax=ay=0;affineIndex=2;}
      else if(callback==='AnimVoltTackleOrbSlide'){who=-1;({x:ax,y:ay}=coord(0));affineIndex=1;}
      else if(callback==='InitIceBallAnim'){who=0;ax=a[0];ay=a[1];affineIndex=clamp((context.combo??1)-1,0,4);}
      else if(callback==='InitIceBallParticle'||callback==='AnimPresentHealParticle'){who=1;ax=a[0];ay=a[1];}
      else if(callback==='AnimPresent'){who=0;ax=a[0];ay=a[1];}
      else if(callback==='AnimRedHeartProjectile'||callback==='AnimHealBellMusicNote'){who=0;ax=a[0];ay=a[1];}
      else if(callback==='AnimRedHeartRising'||callback==='AnimMoon'){who=-1;ax=a[0];ay=callback==='AnimMoon'?a[1]:160;}
      else if(callback==='AnimMoonlightSparkle'){who=-1;ax=coord(0).x+a[0];ay=a[1];}
      else if(callback==='AnimGreenStar'){
        const random=visualRandom()&63;
        who=-1;ax=coord(0).x+(random>31?32-random:random);ay=coord(0).y+32;
      }
      else if(callback==='AnimThrowMistBall'){who=0;ax=a[0];ay=a[1];}
      else if(callback==='AnimFlyingMusicNotes'){
        const origin=coord(0),sign=battlers[0]?.side==='player'?1:-1;
        who=-1;ax=origin.x+a[1]*sign;ay=origin.y+a[2];animIndex=a[0];
      }
      else if(callback==='AnimCurseNail'){
        who=0;ax=battlers[0]?.side==='player'?24:-24;ay=0;
      }else if(callback==='AnimGhostStatusSprite'){who=1;ax=ay=0;}
      else if(callback==='AnimFlyingSandCrescent'){
        who=-1;ax=a[3]&&battlers[0]?.side==='foe'?304:-64;ay=a[0];
      }else if(callback==='AnimWeatherBallUp'){who=0;ax=ay=0;}
      else if(callback==='AnimWeatherBallDown'){
        const player=battlers[1]?.side==='player',to=coord(1);
        who=-1;ax=to.x+a[4]+(player?30:-30);ay=a[5]-(player?20:80);
      }
      else if(callback==='AnimSparklingStars'||callback==='AnimBlendThinRing'){
        who=a[2]?1:0;ax=a[0];ay=a[1];
        const partner=battlers[who+2];
        if(partner&&partner.side===battlers[who]?.side){
          const center=coord(who),other=coord(who+2);
          const relativeX=(other.x-center.x)/2,relativeY=(other.y-center.y)/2;
          const direction=coord(0).x===coord(1).x?(battlers[0]?.side==='player'?1:-1):Math.sign(coord(1).x-coord(0).x);
          if(callback==='AnimSparklingStars'){ax=ax*direction+relativeX;ay+=relativeY;}
          else ax=battlers[who]?.side==='player'?relativeX:relativeX-2*ax;
        }else if(coord(0).x>coord(1).x||coord(0).x===coord(1).x&&battlers[0]?.side!=='player')ax=-ax;
      }
      else if(callback==='AnimSkyAttackBird'){who=-1;({x:ax,y:ay}=coord(0));}
      else if(callback==='AnimPerishSongMusicNote'||callback==='AnimPerishSongMusicNote2'){who=-1;ax=120;ay=Math.trunc(a[0]/2)-15;animIndex=a[1];}
      else if(callback==='AnimLockOnTarget'||callback==='AnimLockOnMoveTarget'){
        who=1;ax=-32;ay=-32;
        if(callback==='AnimLockOnMoveTarget'){ax+=a[0]>2?24:-24;ay+=a[0]%2?-24:24;}
      }
      else if(callback==='InitPoisonGasCloudAnim'){who=-1;({x:ax,y:ay}=coord(0));}
      else if(callback==='AnimSoftBoiledEgg'){who=0;ax=a[0];ay=a[1];}
      else if(callback==='AnimMimicOrb'){who=1;ax=battlers[1]?.side==='player'?-a[0]:a[0];ay=a[1];}
      else if(callback==='AnimPencil'){who=1;ax=-16;ay=16;}
      else if(callback==='AnimRapidSpin'){who=a[0]?1:0;ax=a[1];ay=0;}
      else if(callback==='AnimDirtPlumeParticle'){
        who=a[0]===0?0:1;ax=a[1]===1?-24:24;ay=30;
      }else if(callback==='AnimDigDirtMound'){
        who=a[0]===0?0:1;ax=-16+a[1]*32;ay=32;
      }else if(callback==='AnimRedX'){who=a[0]===0?0:1;ax=ay=0;}
      else if(callback==='AnimRockTomb'){who=1;ax=ay=0;animIndex=a[4];}
      else if(callback==='AnimSmellingSaltsHand'){
        who=targetFor(a[0])??1;ax=(Math.trunc((battlers[who]?.sourceWidth||64)/2)+8)*(a[1]===0?-1:1);ay=0;
      }else if(callback==='AnimSmellingSaltExclamation'){
        who=targetFor(a[0])??1;ax=0;ay=Math.max(8,coord(who).y-Math.trunc((battlers[who]?.sourceHeight||64)/2))-coord(who).y;
      }else if(['AnimDiveBall','AnimBounceBallShrink','AnimDragonDanceOrb'].includes(callback)){
        who=0;if(callback==='AnimDragonDanceOrb')ax=ay=0;
      }else if(callback==='AnimDiveWaterSplash'){who=a[0]===0?0:1;ax=ay=0;}
      else if(callback==='AnimBounceBallLand'){who=1;ax=ay=0;}
      else if(['AnimFlyBallUp','AnimAuroraBeamRings','AnimTriAttackTriangle','AnimHydroCannonBeam','AnimWaterPulseRing'].includes(callback))who=0;
      else if(callback==='AnimFlyBallAttack'){
        who=-1;ax=battlers[0]?.side==='player'?-32:272;ay=-32;affineIndex=battlers[0]?.side==='player'?0:1;
      }else if(callback==='AnimHydroCannonCharge'){who=0;ax=battlers[0]?.side==='player'?10:-10;ay=-10;}
      else if(callback==='AnimBlackSmoke')who=1;
      else if(callback==='AnimStringWrap'){
        who=1;ay+=battlers[1]?.side==='player'?8:0;
        if(battlers[3]){ax+=Math.trunc((coord(3).x-coord(1).x)/2)*(battlers[0]?.side==='player'?1:-1);ay+=Math.trunc((coord(3).y-coord(1).y)/2);}
      }else if(['AnimSuperpowerOrb','AnimSuperpowerFireball'].includes(callback)){who=a[0]===0?0:1;ax=ay=0;}
      else if(callback==='AnimSuperpowerRock'){who=-1;ax=a[0];ay=120;}
      else if(callback==='AnimBrickBreakWall'){who=a[0]===0?0:1;ax=a[1];ay=a[2];}
      else if(callback==='AnimBrickBreakWallShard'){who=a[0]===0?0:1;ax=a[2];ay=a[3];}
      else if(callback==='AnimFallingFeather'){
        who=a[7]&256?0:1;ax=a[0]*(battlers[who]?.side==='player'?-1:1);ay=a[1];
        const behind=(a[2]&255)>=64&&(a[2]&255)<=191;
        animIndex=Number(behind!==Boolean(a[3]&32768));
      }else if(callback==='AnimFlyingParticle'){
        const actor=a[6]===0?0:1;
        who=-1;ax=battlers[actor]?.side==='player'?256:-16;
        ay=a[0]+(a[5]===2?coord(actor).y:a[5]===3?coord(1).y:0);
      }else if(callback==='AnimWaterPulseBubble')who=-1;
      else if(callback==='AnimAirCutterSlice'){
        who=a[3]===1&&battlers[3]?3:1;ax=a[0]*(a[2]?-1:1);ay=a[1]+(battlers[1]?.side==='player'?8:0);
        if(a[3]===2&&battlers[3]){ax+=Math.trunc((coord(3).x-coord(1).x)/2);ay+=Math.trunc((coord(3).y-coord(1).y)/2);}
      }
      else if(['AnimSwirlingSnowball','AnimMoveParticleBeyondTarget','AnimSwallowBlueOrb','AnimWeakFrustrationAngerMark','AnimFirePlume'].includes(callback))who=0;
      else if(['AnimSpitUpOrb','AnimWavyMusicNotes','AnimSlowFlyingMusicNotes','AnimBellyDrumHand'].includes(callback)){
        who=0;ax=ay=0;
        if(callback==='AnimWavyMusicNotes')animIndex=a[0];
        if(callback==='AnimSlowFlyingMusicNotes'){animIndex=a[1];ay=8;}
        if(callback==='AnimBellyDrumHand'){ax=a[0]===1?16:-16;ay=8;}
      }else if(['AnimWaveFromCenterOfTarget','AnimRockScatter','AnimPainSplitProjectile','AnimAngel','AnimDevil','AnimPinkHeart','AnimParticleBurst','AnimMilkBottle','AnimLargeFlame'].includes(callback)){
        who=callback==='AnimPainSplitProjectile'&&a[2]===0?0:1;
        if(callback==='AnimRockScatter')animIndex=a[3];
        if(callback==='AnimMilkBottle'){ax=0;ay=-24;}
        if(['AnimPinkHeart','AnimParticleBurst'].includes(callback))ax=ay=0;
        if(callback==='AnimWaveFromCenterOfTarget'&&a[2]&&battlers[3]){ax+=Math.trunc((coord(3).x-coord(1).x)/2)*(battlers[0]?.side==='player'?1:-1);ay+=Math.trunc((coord(3).y-coord(1).y)/2);}
      }
      else if(['AnimAcidPoisonBubble','AnimTranslateWebThread','AnimBreathPuff','AnimYawnCloud'].includes(callback)){
        who=0;
        if(callback==='AnimAcidPoisonBubble'&&!a[3])animIndex=2;
        if(callback==='AnimBreathPuff'){ax=battlers[0]?.side==='player'?32:-32;ay=0;animIndex=battlers[0]?.side==='player'?0:1;}
        if(callback==='AnimYawnCloud'){ax=ay=0;affineIndex=a[0];}
      }else if(callback==='AnimAcidPoisonDroplet'){
        who=1;ax=a[0]*(battlers[0]?.side==='player'?1:-1);ay=a[1];
        if(battlers[3]){ax+=(coord(3).x-coord(1).x)/2;ay+=(coord(3).y-coord(1).y)/2;}
      }else if(callback==='AnimSpiderWeb'){who=1;ax=ay=0;}
      else if(callback==='AnimHelpingHandClap'){who=-1;ax=a[0]===0?100:140;ay=56;}
      else if(['AnimThoughtBubble','AnimMetronomeFinger','AnimTauntFinger'].includes(callback)){
        who=a[0]===0?0:1;const side=battlers[who]?.side==='player';
        ax=(Math.trunc((battlers[who]?.sourceWidth||64)/2)+8)*(side?1:-1);ay=-Math.trunc((battlers[who]?.sourceHeight||64)/4);
        animIndex=callback==='AnimMetronomeFinger'?0:side?0:1;
      }
      else if(['AnimCoinThrow','AnimIngrainRoot','AnimIngrainOrb','AnimBentSpoon','AnimKinesisZapEnergy','AnimPetalDanceBigFlower','AnimPetalDanceSmallFlower','AnimOrbitFast','AnimOrbitScatter','AnimConversion','AnimPsychoBoost'].includes(callback)){
        who=0;
        if(['AnimOrbitFast','AnimOrbitScatter','AnimPsychoBoost','AnimBentSpoon'].includes(callback))ax=ay=0;
        if(callback==='AnimBentSpoon'){ax=battlers[0]?.side==='player'?40:-40;ay=battlers[0]?.side==='player'?-10:10;animIndex=battlers[0]?.side==='player'?0:1;}
        if(callback==='AnimIngrainRoot')animIndex=a[3];
      }else if(['AnimFalseSwipeSlice','AnimFalseSwipePositionedSlice','AnimMoveTwisterParticle','AnimTealAlert','AnimConversion2'].includes(callback)){
        who=1;
        if(callback==='AnimFalseSwipeSlice'){ax=-48;ay=0;}
        if(callback==='AnimFalseSwipePositionedSlice'){ax=-48+a[0];ay=0;animIndex=1;}
        if(callback==='AnimMoveTwisterParticle'){ax=0;ay=32;}
      }else if(callback==='AnimWhiteHalo'){who=1;ax=ay=0;}
      else if(callback==='AnimFallingCoin'){who=1;ax=0;ay=8;}
      else if(callback==='AnimMudSportDirt'){
        who=a[0]===0?0:-1;ax=a[1];ay=a[2];
      }
      else if(callback==='AnimMegahornHorn'){
        who=1;const mirror=battlers[1]?.side==='player'?-1:1;
        ax=a[0]*mirror;ay=a[1]*mirror;affineIndex=mirror===-1?1:0;
      }else if(callback==='AnimZapCannonSpark'){who=0;}
      else if(['AnimFocusPunchFist','AnimMeanLookEye','AnimForesightMagnifyingGlass','AnimRecycle'].includes(callback)){
        who=['AnimMeanLookEye','AnimRecycle'].includes(callback)||callback==='AnimForesightMagnifyingGlass'&&a[0]===0?0:1;
        ax=0;ay=callback==='AnimRecycle'?Math.max(16,coord(who).y-Math.trunc((battlers[who]?.sourceHeight||32)/2))-coord(who).y:0;
      }else if(callback==='AnimTrickBag'){who=-1;ax=120;ay=a[0];}
      else if(callback==='AnimSmallDriftingBubbles'){who=1;}
      else if(callback==='AnimRockBlastRock'){who=0;affineIndex=battlers[0]?.side==='player'?0:1;}
      else if(callback==='AnimFollowMeFinger'){
        who=a[0]===0?0:1;ax=0;const origin=coord(who);
        ay=Math.max(10,origin.y-Math.trunc((battlers[who]?.sourceHeight||32)/2))-origin.y;
      }else if(callback==='AnimWishStar'){who=-1;ax=ay=0;}
      else if(callback==='AnimMeteorMashStar'){who=1;ax=ay=0;}
      else if(callback==='AnimSprayWaterDroplet'){who=a[1]===0?0:1;ax=0;ay=32;}
      else if(callback==='AnimTearDrop'){
        who=a[0]===0?0:1;
        const left=a[1]>=2,inner=a[1]%2;
        ax=(left?-1:1)*(Math.trunc((battlers[who]?.sourceWidth||32)/2)-(inner?14:8));
        ay=-Math.trunc((battlers[who]?.sourceHeight||32)/2)+(inner?16:8);
        affineIndex=left?1:0;
      }else if(callback==='AnimBatonPassPokeball'){who=0;ax=ay=0;}
      else {who=a[2]===0?0:1;affineIndex=callback==='AnimSpriteOnMonPos'?0:a[3];}
      if(callback==='AnimHitSplatHandleInvert'&&battlers[0]?.side!=='player'){ay=-ay;args[1]=-args[1];}
      if(callback==='AnimFlashingHitSplat')lifetime=14;
      const direction=coord(0).x>coord(1).x?-1:coord(0).x<coord(1).x?1:(battlers[0]?.side==='player'?1:-1);
      if(!['AnimRoarNoiseLine','AnimHyperVoiceRing','AnimClappingHand','AnimClappingHand2','AnimFlatterConfetti','AnimJaggedMusicNote','AnimHitSplatOnMonEdge','AnimEruptionFallingRock','AnimElectricPuff','AnimVoltTackleOrbSlide','AnimRedHeartRising','AnimMoon','AnimMoonlightSparkle','AnimGreenStar','AnimFlyingMusicNotes','AnimCurseNail','AnimGhostStatusSprite','AnimFlyingSandCrescent','AnimWeatherBallUp','AnimWeatherBallDown','AnimSparklingStars','AnimBlendThinRing','AnimSkyAttackBird','AnimPerishSongMusicNote','AnimPerishSongMusicNote2','AnimLockOnTarget','AnimLockOnMoveTarget','InitPoisonGasCloudAnim','AnimMimicOrb','AnimPencil','AnimRapidSpin','AnimSlashSlice','AnimCuttingSlice','AnimMovePowderParticle','AnimBite','AnimFurySwipes','AnimViceGripPincer','AnimEndureEnergy','AnimSweetScentPetal','AnimSunlight','AnimAssistPawprint','AnimProtect','AnimFrenzyPlantRoot','AnimFallingRock','AnimThunderboltOrb','AnimSparkElectricityFlashing','AnimThunderWave','AnimLeechLifeNeedle','AnimSparkElectricity','AnimArmThrustHit','AnimBlockX','AnimMovementWaves','AnimWhirlwindLine','AnimNeedleArmSpike','AnimFistOrFootRandomPos','AnimSonicBoomProjectile','AnimFireCross','AnimHornHit','AnimHitSplatRandom','AnimGuillotinePincer','InitSwirlingFogAnim','AnimFallingCoin','AnimIngrainRoot','AnimIngrainOrb','AnimFalseSwipeSlice','AnimFalseSwipePositionedSlice','AnimMudSportDirt','AnimBentSpoon','AnimWhiteHalo','AnimOrbitFast','AnimOrbitScatter','AnimMoveTwisterParticle','AnimConversion','AnimPsychoBoost','AnimBreathPuff','AnimYawnCloud','AnimAcidPoisonDroplet','AnimSpiderWeb','AnimHelpingHandClap','AnimThoughtBubble','AnimMetronomeFinger','AnimTauntFinger','AnimRockScatter','AnimPainSplitProjectile','AnimAngel','AnimDevil','AnimPinkHeart','AnimParticleBurst','AnimMilkBottle','AnimBellyDrumHand','AnimFlyBallAttack','AnimHydroCannonCharge','AnimBlackSmoke','AnimSuperpowerRock','AnimBrickBreakWall','AnimBrickBreakWallShard','AnimFallingFeather','AnimFlyingParticle','AnimWaterPulseBubble','AnimAirCutterSlice','AnimDirtPlumeParticle','AnimDigDirtMound','AnimSmellingSaltsHand'].includes(callback))ax*=direction;
      if(callback==='AnimDragonRageFirePlume'||callback==='AnimAngerMark')ax=a[1]*(battlers[who]?.side==='player'?1:-1);
      if(['AnimTearDrop','AnimTrickBag','AnimMegahornHorn'].includes(callback))ax*=direction;
      if(callback==='AnimAngerMark')ay=Math.max(8,coord(who).y+ay)-coord(who).y;
      if(callback==='AnimQuestionMark')ay=Math.max(16,coord(who).y+ay)-coord(who).y;
      // These source callbacks use the battler's base coordinates independently of its recoil.
      if(callback==='AnimBite'||callback==='AnimHitSplatBasic'){
        const origin=coord(who);ax+=origin.x;ay+=origin.y;who=-1;
      }
      const state={id:serial++,template,who,x:ax,y:ay,x2:0,y2:0,hidden:false,subpriority:value(node,2),dead:false};
      state.anim=animation(tableFor(template,'anims',animIndex),false);
      state.affine=animation(tableFor(template,'affineAnims',affineIndex),true);
      function linear(destination,duration,after,bits=8){
        if(duration<=0)throw new Error('Invalid source linear duration');
        const origin=state.who===-1?{x:0,y:0}:coord(state.who),startX=origin.x+state.x,startY=origin.y+state.y;
        const dx=destination.x-startX,dy=destination.y-startY;
        let vx=Math.trunc(((Math.abs(dx)<<bits)&65535)/duration),vy=Math.trunc(((Math.abs(dy)<<bits)&65535)/duration),fx=0,fy=0,left=duration;
        vx=dx<0?vx|1:vx&~1;vy=dy<0?vy|1:vy&~1;
        return ()=>{
          if(left===0){if(after)after();else state.dead=true;return true;}
          fx=(fx+vx)&65535;fy=(fy+vy)&65535;
          state.x2=(vx&1?-1:1)*(fx>>bits);state.y2=(vy&1?-1:1)*(fy>>bits);left--;return false;
        };
      }
      if(callback==='AnimRoarNoiseLine'){
        const sign=battlers[0]?.side==='player'?1:-1;state.flipX=sign<0;state.flipY=a[2]===1;
        let age=0,fx=0,fy=0;special=()=>{fx=s16(fx+640*sign);fy=s16(fy+(a[2]===0?-640:a[2]===1?640:0));state.x2=fx>>8;state.y2=fy>>8;if(++age===14)state.dead=true;};
      }else if(callback==='AnimHyperVoiceRing'){
        const from=a[5]?1:0,to=a[5]?0:1,partner=to===0?2:3,target=coord(to),other=battlers[partner]?coord(partner):target;
        state.subpriority=battlers[from]?.side==='player'?(battlers[from===0?2:3]?Math.max(battlers[from]?.subpriority??20,battlers[from===0?2:3]?.subpriority??20)+1:(battlers[from]?.subpriority??20)-1):(battlers[partner]?.subpriority??battlers[to]?.subpriority??20)-1;
        special=linear({x:Math.trunc((target.x+other.x)/2)+a[3]*(battlers[to]?.side==='player'?-1:1),y:Math.trunc((target.y+other.y)/2)+a[4]},a[0]);special();
      }else if(callback==='AnimEruptionFallingRock'){
        state.tileBase=a[4]*16;let delay=a[2],phase=0,timer=0,toggles=0,age=0;
        special=()=>{
          if(phase===0){if(delay){delay--;return;}phase=1;}
          if(phase===1){state.y+=8;if(state.y>=a[3]){state.y=a[3];phase=2;}}
          else{if(++timer>1){timer=0;state.y2=++toggles&1?-3:3;}if(++age>16)state.dead=true;}
        };
      }else if(callback==='AnimUproarRing'){
        palette({tag:'ANIM_TAG_THIN_RING'},a[5],a[4]);special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimJaggedMusicNote'){
        state.tileBase=a[3]*16;
        const velocityX=a[1]*(battlers[a[0]?1:0]?.side==='player'?1:-1),velocityY=a[2];
        let fx=state.x*8,fy=state.y*8,age=0;
        special=()=>{fx+=velocityX;fy+=velocityY;state.x=fx>>3;state.y=fy>>3;if(++age>16)state.dead=true;};
      }else if(callback==='AnimHitSplatOnMonEdge'){
        special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimOverheatFlame'){
        const vx=sin(a[1]+64,a[2]),vy=sin(a[1],Math.trunc(a[2]*3/5));
        state.x=vx*a[0];state.y=vy*a[0]+a[4];
        let age=0,fx=0,fy=0;
        special=()=>{fx+=vx;fy+=vy;state.x2=Math.trunc(fx/10);state.y2=Math.trunc(fy/10);if(++age>a[3])state.dead=true;};
      }else if(callback==='AnimSpotlight'||callback==='AnimFlatterSpotlight'){
        state.windowMask=true;state.hidden=true;
        let phase=0,age=0,fixed=0,hold=a[2];
        special=()=>{
          if(phase===0){state.hidden=false;if(state.affine.ended)phase=1;return;}
          if(callback==='AnimFlatterSpotlight'){
            if(phase===1){if(--hold===0){state.affine=animation(tableFor(template,'affineAnims',1),true);phase=2;}}
            else if(phase===2){if(state.affine.ended){state.hidden=true;phase=3;}}
            else state.dead=true;
          }else{
            if(phase===1||phase===2||phase===3){
              fixed+=phase===2?-117:117;state.x2=fixed>>8;
              if(++age===(phase===2?41:21)){age=0;phase++;}
            }else if(phase===4){state.affine=animation(tableFor(template,'affineAnims',1),true);phase++;}
            else if(phase===5){if(state.affine.ended){state.hidden=true;phase++;}}
            else state.dead=true;
          }
        };
      }else if(callback==='AnimClappingHand'||callback==='AnimClappingHand2'){
        state.tileBase=16;state.flipX=!a[2];state.x2=a[2]?12:-12;state.windowMask=callback==='AnimClappingHand2';
        const velocity=a[2]?-2:2;let opening=false,count=a[4];
        special=()=>{
          state.x2+=opening?-velocity:velocity;
          if(!opening&&state.x2===0){opening=true;if(!a[2]&&!state.windowMask)adapter.sound?.('playsewithpan',['SE_M_ENCORE',battlers[0]?.side==='player'?-64:63]);}
          else if(opening&&Math.abs(state.x2)===12){opening=false;if(--count===0)state.dead=true;}
        };
      }else if(callback==='AnimFlatterConfetti'){
        // The dummy ANIMCMD begins with END, so the callback's tile survives.
        state.tileBase=visualRandom()%12;
        const randX=visualRandom()&511,randY=visualRandom()&255;
        let vx=1504+(randX&1?randX:-randX),vy=1152+(randY&1?randY:-randY),age=0;
        special=()=>{state.x2+=(a[0]?-1:1)*(vx>>8);state.y2-=vy>>8;vx=Math.max(0,vx-22);vy-=48;if(++age===31)state.dead=true;};
      }else if(callback==='AnimGrowingChargeOrb'||callback==='AnimGrowingShockWaveOrb'){
        special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimElectricPuff'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimVoltTackleOrbSlide'){
        const sign=battlers[0]?.side==='player'?1:-1;
        let age=0,shift=0;
        special=()=>{
          if(++age<=41)return;
          state.x+=16*sign;shift+=16*sign;offset(0,shift,0);
          if(state.x<-80||state.x>320)state.dead=true;
        };
      }else if(callback==='AnimWillOWispOrb'){
        const sign=battlers[0]?.side==='player'?1:-1,from=coord(0),to=coord(1);
        let age=0,angle=0,travel=null;
        special=()=>{
          if(++age<=32){
            state.x2=sin((age-1)*4,-4*sign);
            if(age===32){
              state.x+=state.x2;state.x2=0;
              travel=linear(to,Math.max(1,Math.trunc(Math.abs(to.x-from.x-state.x))));
            }
          }else if(!travel()){
            state.x2+=sin(angle,16);
            if(!a[2]&&(angle===0||angle>196)&&((angle+4)&255))adapter.sound?.('playsewithpan',['SE_M_FLAME_WHEEL',customPan]);
            angle=(angle+4)&255;
          }
        };
      }else if(callback==='AnimWillOWispFire'){
        let age=0,angle=a[0];
        special=()=>{
          const tick=++age;
          state.x2=sin(angle,(384*tick)>>8);state.y2=sin(angle+64,(160*tick)>>8);angle=(angle+7)&255;
          state.subpriority=angle<64||angle>195?2:3;
          if(tick>20)state.hidden=!state.hidden;
          if(tick===30)state.dead=true;
        };
      }else if(callback==='AnimConfuseRayBallBounce'){
        const from=coord(0),to=coord(1),dx=to.x-from.x-state.x,dy=to.y-from.y-state.y;
        const duration=Math.max(1,Math.trunc(Math.abs(dx)*256/a[2]));
        const vx=Math.trunc(Math.abs(dx)*256/duration)&~1,vy=Math.trunc(Math.abs(dy)*256/duration)&~1;
        let age=0,angle=0,coefficient=16,step=-1,hold=0;
        special=()=>{
          if(age>=duration&&coefficient===0&&!hold){state.dead=true;return;}
          if(hold)hold--;
          else{
            coefficient+=step;
            if(coefficient===0||coefficient===16)step=-step;
            if(coefficient===0)hold=13;
          }
          const tick=++age;
          state.x2=Math.sign(dx)*((vx*tick&65535)>>8)+sin(angle,10);
          state.y2=Math.sign(dy)*((vy*tick&65535)>>8)+sin(angle+64,15);
          state.opacity=coefficient/16;
          if((angle===0||angle>196)&&((angle+5)&255))adapter.sound?.('playsewithpan',['SE_M_CONFUSE_RAY',tick<=duration?customPan:0]);
          angle=(angle+5)&255;
        };
      }else if(callback==='AnimConfuseRayBallSpiral'){
        let age=0,angle=0;
        special=()=>{
          const tick=++age;
          state.x2=sin(angle,32);state.y2=sin(angle+64,8)+((80*tick)>>8);
          state.subpriority=angle>=65&&angle<=195?3:2;
          angle=(angle+19)&255;
          if(tick===61)state.dead=true;
        };
        special();
      }else if(callback==='InitIceBallAnim'){
        const to=coord(1),sign=battlers[0]?.side==='player'?1:-1;
        const move=taskArc(state,{x:to.x+a[2]*sign,y:to.y+a[3]},a[4],a[5]);
        let impact=false;
        special=()=>{
          if(impact){if(state.anim.ended)state.dead=true;return;}
          if(move()){impact=true;state.anim=animation(tableFor(template,'anims',1),false);}
        };
      }else if(callback==='InitIceBallParticle'){
        // CreateSpriteAndAnimate invokes this callback before BeginAnim overwrites the OAM tile with frame 6.
        const dx=(visualRandom()&255)+256,roll=visualRandom()&511,dy=roll>255?256-roll:roll;
        let age=0;
        special=()=>{const tick=++age;state.x2=((dx*tick)>>8)*(dx&1?-1:1);state.y2=(dy*tick)>>8;if(tick===21)state.dead=true;};
      }else if(callback==='AnimPresent'){
        const origin=coord(0),to=coord(1),x=state.x,y=state.y;
        const step=battlers[0]?.side===battlers[1]?.side?2:6;
        let age=0,angle=0,bounces=0;
        special=()=>{
          const tick=age++;
          if(tick<60){
            state.x=x+Math.trunc((to.x-origin.x-x)*tick/60);
            state.y=y+Math.trunc((to.y+10-origin.y-y)*tick/60);
            angle+=step;if(angle>=128){angle=0;bounces++;}
            state.y2=sin(angle+128,30-8*bounces);
          }else{
            state.y2=0;
            if(tick===70)state.affine=animation(tableFor(template,'affineAnims',1),true);
            if(tick===110)state.dead=true;
          }
        };
      }else if(callback==='AnimPresentHealParticle'){
        let age=0;
        special=()=>{state.y2=a[2]*++age;if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimHealBellMusicNote'){
        const sign=battlers[0]?.side==='player'?1:-1,from=coord(0);
        if(healBellNotes)state.noteBank=a[6]>>1;
        state.tileBase=((a[6]&1)?32:0)+(a[5]<<2);
        special=linear({x:from.x+a[2]*sign,y:from.y+a[3]},a[4]);
      }else if(callback==='AnimRedHeartProjectile'){
        const travel=linear(coord(1),95);let angle=0;
        special=()=>{if(!travel()){state.y2+=sin(angle,14);angle+=4;}};
      }else if(callback==='AnimRedHeartRising'){
        let delay=a[2]+1,age=0;
        special=()=>{
          if(delay>0){delay--;return;}
          state.y2=-((++age*a[1])>>8);state.x2=sin(age*3-3,4);
          const y=state.y+state.y2;
          if(y<=72){state.hidden=Boolean(age&1);if(y<=64)state.dead=true;}
        };
      }else if(callback==='AnimMoon'||callback==='AnimMoonlightSparkle'){
        let age=0;
        special=()=>{
          if(callback==='AnimMoonlightSparkle')state.y2=Math.min(120,++age>>1);
          if(moonlightEnd)state.dead=true;
        };
      }else if(callback==='AnimGreenStar'){
        const delay=[Math.floor(8*256/a[1])+1,Math.floor(16*256/a[1])+1];
        const children=delay.map((wait,index)=>{
          const star=taskSprite(template,{who:-1,x:state.x,y:state.y,animIndex:index+1,subpriority:state.subpriority+1},a[0]+wait+3);
          star.hidden=true;star.step=()=>{};return star;
        });
        let age=0;
        special=()=>{
          const tick=++age;
          state.y2=-((tick*a[1])>>8);
          if(tick>a[0])state.hidden=true;
          for(let i=0;i<children.length;i++){
            const star=children[i],rise=tick-delay[i]+1;
            star.hidden=rise<=0||rise>a[0];
            star.y2=-((Math.max(0,rise)*a[1])>>8);
          }
          if(tick>a[0]+delay[1]){children.forEach(destroyTaskSprite);state.dead=true;}
        };
      }else if(callback==='AnimThrowMistBall'){
        const sign=battlers[0]?.side==='player'?1:-1,to=coord(1);
        special=linear({x:to.x+a[2]*sign,y:to.y+a[3]},a[4]);
      }else if(callback==='AnimFlyingMusicNotes'){
        const sign=battlers[0]?.side==='player'?1:-1,vx=Math.trunc(a[1]*16*sign/5),vy=Math.trunc(a[2]*128/5);
        let age=0,x=Math.round(state.x*16),y=Math.round(state.y*16);
        special=()=>{
          state.x=(x+=vx)>>4;state.y=(y+=vy)>>4;
          if(age>5&&age<=21){const angle=(age-5)*16;state.x2=sin(angle+64,18);state.y2=sin(angle,18);}
          if(++age===48)state.dead=true;
        };
      }else if(callback==='AnimCurseNail'){
        const step=battlers[0]?.side==='player'?-2:2;
        state.flipX=step<0;
        let wait=60,blows=0,fade=0;
        special=()=>{
          if(wait>0){wait--;return;}
          if(blows<3){
            state.x2+=step;
            if(Math.abs(state.x2)===8){
              state.x+=state.x2;state.x2=0;state.tileBase=8*++blows;wait=blows===3?30:40;
            }
          }else{
            state.opacity=Math.max(0,16-Math.floor(fade++/3))/16;
            if(fade===50)state.dead=true;
          }
        };
      }else if(callback==='AnimGhostStatusSprite'){
        const sign=battlers[0]?.side==='player'?1:-1;let age=0;
        special=()=>{
          state.x2=sign*sin(age*6,12);state.y2=-(++age);
          state.opacity=Math.max(0,11-Math.max(0,age-30))/16;
          if(age===42)state.dead=true;
        };
      }else if(callback==='AnimFlyingSandCrescent'){
        const center=state.x,sign=center<0?1:-1;
        const other=taskSprite(template,{who:-1,x:center+16*sign,y:state.y,tileBase:8,subpriority:state.subpriority},1000);
        state.x-=16*sign;state.flipX=other.flipX=sign<0;
        let x=0,y=0;
        special=()=>{
          x+=sign*a[1];y+=a[2];state.x2=other.x2=x>>8;state.y2=other.y2=y>>8;
          if(sign>0?center+state.x2>272:center+state.x2<-32){destroyTaskSprite(other);state.dead=true;}
        };
      }else if(callback==='AnimWeatherBallUp'){
        const dx=battlers[0]?.side==='player'?5:-10;
        let x=0,y=0,dy=-40;
        special=()=>{
          state.x2=Math.trunc((x+=dx)/10);state.y2=Math.trunc((y+=dy)/10);
          dy=Math.min(-20,dy+1);
          if(coord(0).y+state.y2<-32)state.dead=true;
        };
      }else if(callback==='AnimWeatherBallDown'){
        const to=coord(1);
        special=linear({x:to.x+a[4],y:to.y+a[5]},a[2]);
      }else if(callback==='AnimSparklingStars'){
        let age=0,x=0,y=0;
        special=()=>{
          if(age++>=a[5]){state.dead=true;return;}
          state.x2=(x=s16(x+a[3]))>>8;state.y2=(y=s16(y+a[4]))>>8;
        };
      }else if(callback==='AnimBlendThinRing'){
        special=()=>{if(state.anim.ended||state.affine.ended)state.dead=true;};
      }else if(callback==='AnimSkyAttackBird'){
        const to=coord(1),dx=to.x-state.x,dy=to.y-state.y;
        let fixedX=Math.round(state.x*16),fixedY=Math.round(state.y*16);
        const vx=Math.trunc(dx*16/12),vy=Math.trunc(dy*16/12);
        const singlePosition=!vx&&!vy;
        state.rotation=Math.atan2(dy,dx)+Math.PI/2;
        let age=0;
        special=()=>{
          state.x=(fixedX+=vx)>>4;state.y=(fixedY+=vy)>>4;
          if((singlePosition&&++age>=12)||state.x>285||state.x<-45||state.y>157||state.y<-45)state.dead=true;
        };
      }else if(callback==='AnimPerishSongMusicNote'){
        let age=0,phase=0,velocity=5,dy=0,bounces=0;
        special=()=>{
          age++;
          if(phase===0){
            const angle=age*3+a[2];
            state.x2=sin(angle+64,100);
            state.y2=(age>>1)+sin(angle,10)+sin(age*10+64,4);
            if(age===121){
              state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;age=0;phase=1;
              state.affine=animation(tableFor(template,'affineAnims',1),true);
            }
          }else if(phase===1){if(age===11)phase=2;}
          else{
            dy+=velocity++;state.y2=dy;
            if(dy>48&&velocity>0){velocity=bounces-5;if(++bounces===4)state.dead=true;}
          }
        };
      }else if(callback==='AnimPerishSongMusicNote2'){
        const colorFrame=120-a[0];let age=0;state.hidden=true;
        special=()=>{
          if(++age===colorFrame)adapter.spritePalette?.(template.paletteTag,{grayscale:true});
          if(age===colorFrame+80)state.dead=true;
        };
      }else if(callback==='AnimLockOnTarget'||callback==='AnimLockOnMoveTarget'){
        const corner=callback==='AnimLockOnMoveTarget'?a[0]:0;
        const incline=[[64,64],[0,-64],[-64,64],[32,-32]],origin=coord(1);
        let leg=0,wait=21,phase=0,translate=null,amount=0,back=false,age=0;
        if(corner){state.tileBase=16;state.flipX=corner>2;state.flipY=corner%2===0;}
        const settle=()=>{state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;};
        special=()=>{
          if(translate){if(translate()){translate=null;settle();}return;}
          if(wait>0){wait--;return;}
          if(phase===0){
            const [x,y]=incline[leg++];
            translate=linear({x:origin.x+state.x+x,y:origin.y+state.y+y},8,()=>{});
            adapter.sound?.('playsewithpan',['SE_M_LOCK_ON',adjustSoundPan(63)]);
            wait=leg===4?11:3;
            if(leg===4)phase=1;
          }else if(phase===1){
            if(corner)translate=linear({x:origin.x+(corner>2?8:-8),y:origin.y+(corner%2?-8:8)},6,()=>{});
            else wait=4;
            phase=corner?3:2;
          }else if(phase===2){
            amount=clamp(amount+(back?-3:3),0,16);
            palette({battlers:[0,1,2,3],background:true},amount,32767);
            if(amount===16){back=true;adapter.spritePalette?.(template.paletteTag,{copy:[1,8,2]});adapter.sound?.('playsewithpan',['SE_M_LEER',adjustSoundPan(63)]);}
            else if(back&&!amount)phase=3;
          }else if(phase===3){
            if(args[7]===-1)phase=4;
          }else if(age++%3===0){
            state.hidden=!state.hidden;if(age===22)state.dead=true;
          }
        };
      }else if(callback==='InitPoisonGasCloudAnim'){
        const player=battlers[1]?.side==='player',sign=player?-1:1,to=coord(1),subpriority=state.subpriority;
        let phase=0,age=0,angle=0;
        let travel=linear({x:to.x+(a[3]-a[1])*sign,y:to.y+a[4]-a[2]},a[0],()=>{});
        special=()=>{
          travel();age++;
          if(phase===0){
            state.x2+=sin(angle,16);angle=(angle+8*sign)&255;
            if(age===a[0]){
              phase=1;age=0;angle=player?80:204;state.x=to.x;state.y+=state.y2;
              state.x2=sin(angle,32);state.y2=0;angle+=2;
              travel=linear({x:state.x,y:state.y+29},80,()=>{});
            }
          }else if(phase===1){
            state.x2+=sin(angle,32);state.y2+=sin(angle+64,-3);
            state.subpriority=subpriority+(angle>=64&&angle<192?0:1);angle=(angle+4)&255;
            if(age===80){
              phase=2;state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;
              const x=player?-16:256;
              travel=linear({x,y:state.y+4},Math.max(1,Math.floor(Math.abs(x-state.x)/3)));
            }
          }
        };
      }else if(callback==='AnimSoftBoiledEgg'){
        const dx=battlers[0]?.side==='player'?160:-160;
        let x=dx,velocity=896,phase=0,timer=0;
        const affine=index=>{state.affine=animation(tableFor(template,'affineAnims',index),true);};
        special=()=>{
          if(phase===0){
            state.x2=x>>8;state.y2-=velocity>>8;velocity-=32;x+=dx;
            if(state.y2>0){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;affine(1);phase=1;}
          }else if(phase===1){
            if(++timer===21){timer=0;affine(2);phase=2;}
          }else if(phase===2){
            if(state.affine.ended){affine(1);state.tileBase=a[2]?32:16;phase=a[2]?5:3;}
          }else if(phase===3){
            state.y2-=2;if(++timer===9){timer=0;phase=4;}
          }else if(phase===4){
            const coefficient=15-Math.floor(timer++/3);state.opacity=coefficient/16;
            if(!coefficient)phase=5;
          }else if(args[7]===-1){
            state.hidden=true;phase=6;
            if(timer===-1)state.dead=true;else timer=-1;
          }
        };
      }else if(callback==='AnimMimicOrb'){
        let phase=0;
        state.hidden=true;
        special=()=>{
          if(!phase++){return;}
          state.hidden=false;
          if(state.affine.ended){state.affine=animation(tableFor(template,'affineAnims',1),true);special=linear(coord(0),25,undefined,4);}
        };
      }else if(callback==='AnimPencil'){
        const height=(battlers[1]?.sourceHeight||64)+2;
        let phase=0,age=0,rise=0,dx=16;
        special=()=>{
          age++;
          if(phase===1){
            state.x2+=dx;
            if(state.x2>31){state.x2=64-state.x2;dx=-dx;}
            else if(state.x2<=-32){state.x2=-64-state.x2;dx=-dx;}
            if(age%4===1){
              state.y--;
              if(++rise%10===0)adapter.sound?.('playsewithpan',['SE_M_SKETCH',adjustSoundPan(63)]);
              if(rise===height){phase=2;age=0;}
            }
          }else{
            if(age%2===0)state.hidden=!state.hidden;
            if(age===17){if(phase===2)state.dead=true;else{phase=1;age=0;state.hidden=false;}}
          }
        };
      }else if(callback==='AnimRapidSpin'){
        let angle=0;state.y2=a[2];
        special=()=>{
          angle=(angle+a[4])&255;state.x2=sin(angle,16);state.y2+=a[5];
          if(a[2]>a[3]?state.y2<a[3]:state.y2>a[3])state.dead=true;
        };
      }else if(callback==='AnimDirtPlumeParticle'){
        const origin=coord(who);
        special=taskArc(state,{x:origin.x+state.x+a[2]*(a[1]===1?-1:1),y:origin.y+state.y+a[3]},a[5],a[4]);
        const travel=special;special=()=>{if(travel())state.dead=true;};
      }else if(callback==='AnimDigDirtMound'){
        state.tileBase=a[1]*8;let left=a[2]+1;
        special=()=>{if(--left===0)state.dead=true;};
      }else if(callback==='AnimRedX'){
        let age=0;special=()=>{if(age>a[1]-10)state.hidden=Boolean(age&1);if(age++===a[1])state.dead=true;};
      }else if(callback==='AnimRockTomb'){
        let speed=3,delta=-a[2],left=a[3];state.x2=a[0];state.hidden=true;
        special=()=>{
          state.hidden=false;
          if(delta!==0){state.y2=a[1]+delta;delta=Math.min(0,delta+speed++);}
          else if(--left===0)state.dead=true;
        };
      }else if(callback==='AnimSmellingSaltsHand'){
        const sign=a[1]===0?-1:1;
        state.tileBase=16;state.flipX=sign<0;
        let phase=0,timer=0,repeats=a[2];
        special=()=>{
          if(phase===0){if(++timer%2===0){state.x2+=sign;if(timer===24){phase++;timer=0;}}}
          else if(phase===1){if(++timer===8){phase++;timer=0;}}
          else if(phase===2){state.x2-=sign*4;if(++timer===6){phase++;timer=0;}}
          else{state.x2+=sign*3;if(++timer===8){if(--repeats){phase=2;timer=0;}else state.dead=true;}}
        };
      }else if(callback==='AnimSmellingSaltExclamation'){
        let tick=0,left=a[2];
        special=()=>{if(++tick>=a[1]){tick=0;state.hidden=!state.hidden;if(state.hidden&&--left===0)state.dead=true;}};
      }else if(callback==='AnimDiveBall'){
        let wait=a[2],velocity=0,hold=0,phase=0;
        adapter.layer?.('invisible',[0]);
        special=()=>{
          if(phase===0){
            if(wait>0){wait--;return;}
            if(coord(0).y+state.y+state.y2>-32){velocity+=a[3];state.y2-=velocity>>8;}
            else{state.hidden=true;if(hold++>20)phase++;}
          }else{
            state.y2+=velocity>>8;
            if(coord(0).y+state.y+state.y2>-32)state.hidden=false;
            if(state.y2>0)state.dead=true;
          }
        };
      }else if(callback==='AnimDiveWaterSplash'){
        let age=0,sy=512;
        state.matrixScale={sx:256,sy};
        special=()=>{
          sy+=age<12?-40:40;state.matrixScale={sx:256,sy};
          state.y2=Math.trunc((64-Math.min(128,Math.trunc(15616/sy)+1))/2);
          if(++age===24)state.dead=true;
        };
      }else if(callback==='AnimBounceBallShrink'){
        adapter.layer?.('invisible',[0]);special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimBounceBallLand'){
        const target=coord(1);state.y2=-Math.trunc(target.y)-32;
        let phase=0;
        adapter.layer?.('invisible',[0]);
        special=()=>{
          if(phase===0){state.y2+=10;if(state.y2>=0)phase++;}
          else{state.y2-=10;if(target.y+state.y2<-32){adapter.layer?.('visible',[0]);state.dead=true;}}
        };
      }else if(callback==='AnimDragonDanceOrb'){
        let age=0,timer=0,speed=1,angle=a[0];
        let radius=Math.trunc(Math.max(battlers[0]?.sourceWidth||64,battlers[0]?.sourceHeight||64)/2);
        const position=()=>{state.x2=sin(angle+64,radius);state.y2=sin(angle,radius);};position();
        special=()=>{
          angle=(angle-speed)&255;
          if(age>=61)radius=Math.min(150,radius+8);
          position();if(++timer>5){timer=0;speed=Math.min(16,speed+1);}
          if(++age>=82)state.dead=true;
        };
      }
      else if(callback==='AnimFlyBallUp'){
        let wait=a[2],velocity=0;
        adapter.layer?.('invisible',[0]);
        special=()=>{if(wait>0)wait--;else{velocity+=a[3];state.y2-=velocity>>8;}if(coord(0).y+state.y+state.y2<-32)state.dead=true;};
      }else if(callback==='AnimFlyBallAttack'){
        const to=coord(1),vx=Math.trunc(Math.abs(to.x-state.x)*256/a[0])&~1,vy=Math.trunc(Math.abs(to.y-state.y)*256/a[0])&~1;
        const dx=to.x<state.x?-1:1,dy=to.y<state.y?-1:1;let x=0,y=0;
        adapter.layer?.('invisible',[0]);
        special=()=>{
          x+=vx;y+=vy;state.x2=dx*(x>>8);state.y2=dy*(y>>8);
          if(state.x+state.x2<-32||state.x+state.x2>272||state.y+state.y2>160){adapter.layer?.('visible',[0]);state.dead=true;}
        };
      }else if(callback==='AnimAuroraBeamRings'){
        const to=coord(1),sign=battlers[0]?.side==='player'?1:-1;
        const travel=linear({x:to.x+a[2]*sign,y:to.y+a[3]},a[4]);state.affinePaused=true;
        special=()=>{
          if(args[7]===-1){state.anim=animation(tableFor(template,'anims',1),false);state.affinePaused=false;}
          travel();
        };special();
      }else if(callback==='AnimStringWrap'){
        let age=0;special=()=>{if(++age%3===0)state.hidden=!state.hidden;if(age===51)state.dead=true;};
      }else if(callback==='AnimBlackSmoke'){
        let age=0;const vx=a[2]*(a[3]?-1:1);
        special=()=>{if(age===a[4]){state.dead=true;return;}state.x2=(age++*vx)>>8;state.hidden=!state.hidden;};
      }else if(callback==='AnimTriAttackTriangle'){
        let age=0,travel=null;special=()=>{if(travel){travel();return;}age++;state.hidden=age<=30&&!(age&1);if(age===61)travel=linear(coord(1),20);};
      }else if(callback==='AnimSuperpowerOrb'||callback==='AnimSuperpowerFireball'){
        const to=who===0?1:0;
        if(callback==='AnimSuperpowerFireball'){state.flipX=state.flipY=battlers[to]?.side==='player';special=linear(coord(to),16);}
        else{
          let age=0,travel=null;special=()=>{if(travel)travel();else if(++age===180){adapter.layer?.('blendoff',[]);travel=linear(coord(to),16);}};
        }
      }else if(callback==='AnimSuperpowerRock'){
        state.tileBase=a[2]*4;let left=a[3],x=state.x<<4,y=state.y<<8;
        const from=coord(0),to=coord(1),vx=to.x-from.x,vy=to.y-from.y;
        special=()=>{
          if(left>0){left--;y-=a[1];state.y=y>>8;if(state.y<-8)state.dead=true;if(left===0)y=state.y<<4;return;}
          if(left===0){left=-1;return;}
          x+=vx;y+=vy;state.x=x>>4;state.y=y>>4;
          if(state.x<-8||state.x>248||state.y<-8||state.y>120)state.dead=true;
        };
      }else if(callback==='AnimBrickBreakWall'){
        let wait=a[3],left=a[4],tick=0,toggles=0;
        special=()=>{if(wait>0){if(--wait===0&&!left)state.dead=true;return;}if(++tick%2===0)state.x2=++toggles%2?2:-2;if(--left===0)state.dead=true;};
      }else if(callback==='AnimBrickBreakWallShard'){
        state.tileBase=a[1]*16;let age=0;
        const vx=a[1]&1?3:-3,vy=a[1]&2?3:-3;
        special=()=>{state.x+=vx;state.y+=vy;if(++age>40)state.dead=true;};
      }else if(callback==='AnimFallingFeather'){
        let angle=a[2]&255,previous=angle>>6,y=state.y<<8,amplitude=0,pause=false,flipNext=false,pose=animIndex;
        const step=(a[3]&32767)*(a[3]&32768?-1:1),tilt=(a[2]>>8)&255,priority=state.subpriority;
        const radii=[a[5]&255,(a[5]>>8)&255];
        const place=()=>{state.x2=sin(angle,radii[amplitude]);state.rotation=(((-state.x2)>>1)+tilt)*Math.PI/128;};place();
        special=()=>{
          if(pause){pause=false;return;}
          const quadrant=angle>>6;
          if(quadrant!==previous){
            const reversals=[1,0,3,2],other=[3,2,1,0];
            if(previous===reversals[quadrant]){flipNext=true;pause=quadrant!==3;}
            else if(previous===other[quadrant]){if(quadrant===0||quadrant===3)amplitude^=1;pause=true;}
          }else if(flipNext){pose^=1;state.anim=animation(tableFor(template,'anims',pose),false);state.subpriority=priority+(pose?1:0);flipNext=false;}
          previous=quadrant;place();y+=a[4];state.y=y>>8;angle=(angle+step)&255;
          if(state.y>=a[6])state.dead=true;
        };
      }else if(callback==='AnimHydroCannonCharge'){
        special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimHydroCannonBeam'){
        const to=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        if(battlers[0]?.side===battlers[1]?.side&&battlers[0]?.right)state.x=-state.x;
        special=linear({x:to.x+mirror*a[2],y:to.y+a[3]},a[4]);
      }else if(callback==='AnimAirCutterSlice'){
        state.flipX=Boolean(a[2]);let age=0,fx=0,fy=0,vx=a[2]?1024:-1024,vy=1024;
        special=()=>{
          if(age<20){fx+=vx;fy+=vy;vx+=a[2]?-24:24;vy-=24;state.x2=s16(fx)>>8;state.y2=s16(fy)>>8;}
          if(++age>=24)state.dead=true;
        };
      }else if(callback==='AnimFlyingParticle'){
        const sign=state.x<0?1:-1;let age=0,angle=a[2];
        special=()=>{state.y2=sin(angle,a[1]);state.x2=sign*a[3]*age;angle=(a[4]*age++)&255;if(sign>0?state.x+state.x2>247:state.x+state.x2<=-16)state.dead=true;};
      }else if(callback==='AnimWaterPulseBubble'){
        let age=0,angle=0;special=()=>{age++;angle=(angle+a[3])&255;state.x2=sin(angle,a[4]);state.y2=Math.trunc(-a[2]*age/10);if(age===a[5])state.dead=true;};
      }else if(callback==='AnimWaterPulseRing'){
        const from=coord(0),to=coord(1),dx=to.x-from.x-state.x,dy=to.y-from.y-state.y;
        let age=0,timer=0;
        special=()=>{
          state.x2=Math.trunc(age*dx/a[2]);state.y2=Math.trunc(age*dy/a[2]);
          if(++timer===a[3]){
            timer=0;const vx=dy+visualRandom()%10-5,vy=Math.abs(-dx+visualRandom()%10-5);
            for(const sign of [-1,1]){
              const bubble=taskSprite(data.templates.gWaterPulseRingBubbleSpriteTemplate,{who:0,x:state.x+state.x2,y:state.y+state.y2+sign*(age>>1),subpriority:29,detached:true},20);
              let tick=0;bubble.step=()=>{tick++;bubble.x2=(tick*vx)>>7;bubble.y2=(sign*tick*vy)>>7;bubble.affine.step();if(tick===20){bubble.dead=true;adapter.destroySprite?.(bubble);}};
            }
          }
          if(age++===a[2])state.dead=true;
        };
      }
      else if(callback==='AnimMoveParticleBeyondTarget'||callback==='AnimSwirlingSnowball'){
        const origin=coord(0),target=coord(1),large=callback==='AnimSwirlingSnowball';
        const averaged=(large?a[5]:a[7])&&battlers[3],other=averaged?coord(3):target;
        const to={x:Math.trunc((target.x+other.x)/2)+a[2]*(battlers[0]?.side==='player'?1:-1),y:Math.trunc((target.y+other.y)/2)+(large&&averaged?0:a[3])};
        let x=origin.x+state.x,y=origin.y+state.y;
        const velocity=(start,end)=>{
          const duration=Math.max(1,Math.trunc(Math.abs(end.x-start.x)*16/a[4]));
          const fixed=(delta)=>(Math.trunc(Math.abs(delta)*16/duration)&~1)*(delta<0?-1:1);
          return {x:fixed(end.x-start.x),y:fixed(end.y-start.y),duration};
        };
        const offscreen=(x,y)=>x<-16||x>256||y<-16||y>160;
        const reverse=velocity({x,y},to);
        if(!reverse.x&&!reverse.y)reverse.x=battlers[0]?.side==='player'?16:-16;
        let past=0;
        while(!offscreen(x,y)&&past<1024){past++;x=origin.x+state.x-Math.trunc(reverse.x*past/16);y=origin.y+state.y-Math.trunc(reverse.y*past/16);}
        const forward=velocity({x,y},to);if(!forward.x&&!forward.y)forward.x=battlers[0]?.side==='player'?16:-16;
        state.who=-1;state.x=x;state.y=y;
        let age=0,phase=0,angle=large?128:0;
        special=()=>{
          if(phase===0||phase===2){
            age++;state.x2=Math.trunc(forward.x*age/16);state.y2=Math.trunc(forward.y*age/16);
            if(!large){state.y2+=sin(angle,a[5]);angle=(angle+a[6])&255;}
            if(large&&phase===0&&age>=forward.duration){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;phase=1;age=0;}
            else if((!large&&age>=forward.duration||phase===2)&&offscreen(state.x+state.x2,state.y+state.y2))state.dead=true;
          }else{
            const radius=battlers[0]?.side==='player'?-20:20;
            state.x2=sin(angle,radius);state.y2=sin(angle+64,15)+15;angle=(angle+16)&255;
            if(++age===32){state.x+=state.x2;state.y+=state.y2;phase=2;age=0;}
          }
        };
      }else if(callback==='AnimWaveFromCenterOfTarget'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimRockScatter'){
        let angle=0,delta=0;special=()=>{angle+=8;delta+=a[0];state.x2+=Math.trunc(delta/40);state.y2-=sin(angle,a[2]);if(angle>140)state.dead=true;};
      }else if(callback==='AnimPainSplitProjectile'){
        let vx=128,vy=768,bounced=false;special=()=>{
          state.x2=vx>>8;state.y2+=vy>>8;
          if(!bounced&&state.y2>-a[1]){bounced=true;vy=Math.trunc(-vy/3)*2;}
          vx+=192;vy+=128;if(state.anim.ended)state.dead=true;
        };
      }else if(callback==='AnimSlowFlyingMusicNotes'||callback==='AnimWavyMusicNotes'){
        const slow=callback==='AnimSlowFlyingMusicNotes',from=coord(0),to=coord(1);
        let shade=slow?a[2]:a[1],timer=0,angle=slow?a[3]:0;
        if(rainbowNotes)state.notePalette=shade;
        if(slow){
          const translate=linear({x:from.x+(a[0]===0?-32:32),y:from.y-32},40);
          special=()=>{if(translate())return;state.x2+=sin(angle,8)*(state.x2<0?-1:1);state.y2+=sin(angle,4);angle=(angle+8)&255;};
        }else{
          const duration=Math.max(1,Math.trunc(Math.abs(to.x-from.x)*256/40));
          const vx=Math.trunc((to.x-from.x)*256/duration),vy=Math.trunc((to.y-from.y)*256/duration);
          let x=from.x<<4,y=from.y<<4;
          special=()=>{
            x+=vx;y+=vy;state.x=(x>>4)-from.x;state.y=(y>>4)-from.y;angle=(angle+5)&255;state.y2=sin(angle,15);
            if((x>>4)<-16||(x>>4)>256||(y>>4)<-16||(y>>4)>128||!vx&&!vy){state.dead=true;return;}
            if(a[2]&&++timer>a[2]){timer=0;shade=(shade+1)&3;if(rainbowNotes)state.notePalette=shade;}
          };
        }
      }else if(callback==='AnimBellyDrumHand'){
        state.flipX=a[0]===1;let left=9;special=()=>{if(--left===0)state.dead=true;};
      }else if(callback==='AnimSpitUpOrb'){
        const vx=sin(a[0],10),vy=sin(a[0]+64,7);let age=0;
        special=()=>{state.x2+=vx;state.y2+=vy;if(age++>=a[1])state.dead=true;};
      }else if(callback==='AnimSwallowBlueOrb'){
        let vy=2304;special=()=>{state.y2-=vy>>8;vy-=96;if(state.y+state.y2>0)state.dead=true;};
      }else if(callback==='AnimWeakFrustrationAngerMark'){
        const side=battlers[0]?.side==='player'?1:-1;let age=0,vx=0,vy=0;
        special=()=>{if(age++<=20)return;vx+=160;vy+=128;state.x2=side*(vx>>8);state.y2+=vy>>8;if(state.y2>64)state.dead=true;};
      }else if(callback==='AnimAngel'){
        let age=0,drift=0;special=()=>{
          age++;const angle=(age*10)&255;state.x2=sin(angle,80)>>8;
          if(age<80)state.y2=(age>>1)+(sin(angle+64,80)>>8);
          if(age>90)state.x2-=(++drift)>>1;if(age>100)state.dead=true;
        };
      }else if(callback==='AnimDevil'){
        let age=0,cycle=0,sign=1;state.subpriority=29;
        special=()=>{
          cycle+=sign;const angle=Math.max(0,(cycle*4)%256);
          state.x2=sin(angle+64,30-Math.trunc(cycle/4));state.y2=sin(angle,10-Math.trunc(cycle/8));
          if(angle>128&&sign>0)sign=-1;if(angle===0&&sign<0)sign=1;
          age++;state.hidden=(age<10||age>80)&&Boolean(cycle%2);if(age>90)state.dead=true;
        };
      }else if(callback==='AnimPinkHeart'||callback==='AnimParticleBurst'){
        let x=0,angle=0,age=0,phase=0;
        special=()=>{
          if(!phase){
            x+=a[0];state.x2=x>>8;state.y2=sin(angle,a[1]);angle=(angle+3)&255;
            if(callback==='AnimPinkHeart'&&angle>70){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;phase=1;angle=visualRandom()%180;}
            else if(callback==='AnimParticleBurst'){if(angle>100)state.hidden=Boolean(angle%2);if(angle>120)state.dead=true;}
          }else{
            age++;state.x2=sin(angle,5);state.y2=age>>1;angle=(angle+3)&255;
            if(age>20)state.hidden=Boolean(age%2);if(age>30)state.dead=true;
          }
        };
      }else if(callback==='AnimMilkBottle'){
        let phase=0,age=0,coefficient=0,secondary=16,position=0,curve=0;state.opacity=0;
        special=()=>{
          age++;
          if(phase===0){
            if(age&1)coefficient++;else secondary--;state.opacity=coefficient/16;
            if(coefficient===16&&secondary===0){age=0;phase=1;}
          }else if(phase===1){
            if(age>8){state.affine=animation(tableFor(template,'affineAnims',1),true);age=0;phase=2;}
          }else if(phase===2){
            if(curve<=11||curve>47)position+=2;else if(curve>=18&&curve<=41)position-=2;
            curve=(curve+1)%60;state.x2=Math.trunc(position/9);state.y2=Math.abs(Math.trunc(position/14));
            if(age%3===0)state.y++;
            if(age>29){if(age&1)coefficient=Math.max(0,coefficient-1);else secondary=Math.min(16,secondary+1);state.opacity=coefficient/16;}
            if(coefficient===0&&secondary===16){state.hidden=true;phase=3;}
          }else state.dead=true;
        };
      }else if(callback==='AnimLargeFlame'||callback==='AnimFirePlume'){
        let age=0;const side=battlers[0]?.side==='player'?1:-1,vx=a[4]*side*(callback==='AnimLargeFlame'?-1:1);
        special=()=>{if(++age<a[3]){state.x2+=vx;state.y2+=a[5];}if(age===a[2])state.dead=true;};
      }
      else if(callback==='AnimAcidPoisonBubble'){
        const target=coord(1),partner=battlers[3]?coord(3):target,mirror=battlers[0]?.side==='player'?1:-1;
        const translate=linear({x:(target.x+partner.x)/2+a[4]*mirror,y:(target.y+partner.y)/2+a[5]},a[2]);let angle=0;
        special=()=>{if(translate())return;angle+=Math.trunc(32768/a[2]);state.y2+=sin(angle>>8,-30);};
      }else if(callback==='AnimAcidPoisonDroplet'){
        const origin=coord(1);special=linear({x:origin.x+state.x+a[2],y:origin.y+state.y+a[4]},a[4]);
      }else if(callback==='AnimTranslateWebThread'){
        const target=coord(1),partner=a[4]&&battlers[3]?coord(3):target,origin=coord(0);
        const to={x:(target.x+partner.x)/2,y:(target.y+partner.y)/2};
        const translate=linear(to,Math.max(1,Math.trunc((Math.abs(to.x-origin.x-state.x)<<8)/a[2])));let angle=0;
        special=()=>{if(translate())return;state.x2+=sin(angle,a[3]);angle=(angle+13)&255;};
      }else if(callback==='AnimSpiderWeb'){
        let age=0,timer=0,coefficient=16;state.opacity=1;
        special=()=>{if(age++<20)return;if(timer++&1){state.opacity=--coefficient/16;if(coefficient===0){state.hidden=true;state.dead=true;}}};
      }else if(callback==='AnimBreathPuff'){
        let age=0;const sign=battlers[0]?.side==='player'?1:-1;
        special=()=>{if(age<52){age++;state.x2=(sign*64*age)>>8;}else state.dead=true;};
      }else if(callback==='AnimHelpingHandClap'){
        const sign=a[0]===0?1:-1;state.flipX=a[0]===0;
        let phase=0,tick=0;const lengths=[9,4,12,2,12,6,9,1,5];
        special=()=>{
          if(phase===0){state.y-=sign*2;if(tick&1)state.x-=sign*2;}
          else if(phase===2||phase===4||phase===5){
            const count=phase===5?tick+13:tick+1;state.y+=(phase===4?-3:3)*sign;state.x2=sign*(data.sineTable[(count*10)&255]>>3);
            if(phase===5&&count===15)state.tileBase=16;
          }else if(phase>=6)state.x+=sign*(phase===6?6:phase===7?2:-3);
          if(++tick===lengths[phase]){tick=0;if(++phase===lengths.length)state.dead=true;}
        };
      }else if(callback==='AnimThoughtBubble'){
        let phase=0,left=a[1];special=()=>{
          if(phase===0){if(state.anim.ended)phase=1;}
          else if(phase===1){if(--left===0){state.anim=animation(tableFor(template,'anims',battlers[who]?.side==='player'?2:3),false);phase=2;}}
          else if(state.anim.ended)state.dead=true;
        };
      }else if(callback==='AnimMetronomeFinger'){
        let phase=0,age=0;special=()=>{
          if(phase===0){if(state.affine.ended)phase=1;}
          else if(phase===1){if(++age>16){state.affine=animation(tableFor(template,'affineAnims',1),true);phase=2;}}
          else if(state.affine.ended)state.dead=true;
        };
      }else if(callback==='AnimTauntFinger'){
        let phase=0,age=0;special=()=>{
          if(phase===0){if(++age>10){state.anim=animation(tableFor(template,'anims',battlers[who]?.side==='player'?2:3),false);phase=1;age=0;}}
          else if(phase===1){if(state.anim.ended)phase=2;}
          else if(++age>5)state.dead=true;
        };
      }else if(callback==='AnimYawnCloud'){
        const from=coord(0),to=coord(1),vx=Math.trunc(((to.x-from.x)<<4)/64),vy=Math.trunc(((to.y-from.y)<<4)/64);let x=from.x<<4,y=from.y<<4,age=0,timer=0,toggles=0;
        special=()=>{
          age++;x=s16(x+vx);y=s16(y+vy);state.x=(x>>4)-from.x;state.y=(y>>4)-from.y;state.y2=sin(age*8,8);
          if(age>58&&++timer>1){timer=0;state.hidden=Boolean(++toggles&1);if(toggles>3)state.dead=true;}
        };
      }
      else if(callback==='AnimCoinThrow'){
        const origin=coord(0),target=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        const to={x:target.x+a[2]*mirror,y:target.y+a[3]};
        state.rotation=Math.atan2(to.y-origin.y-state.y,to.x-origin.x-state.x)+Math.PI/2;
        const duration=Math.max(1,Math.trunc((Math.abs(to.x-origin.x-state.x)<<8)/a[4]));
        special=linear(to,duration);special();
      }else if(callback==='AnimFallingCoin'){
        let x=0,angle=0,amplitude=-16,bounces=0;
        special=()=>{
          x+=128;state.x2=(battlers[0]?.side==='player'?-1:1)*(x>>8);state.y2=sin(angle,amplitude);angle+=5;
          if(angle>126){angle=0;amplitude=Math.trunc(amplitude/2);if(++bounces===2)state.dead=true;}
        };
      }else if(callback==='AnimIngrainRoot'){
        state.subpriority=a[2]+30;
        const origin=coord(0);if(origin.y+state.y>120)state.y+=origin.y+state.y-120;
        let tick=1;special=()=>{if(++tick>a[4]-10)state.hidden=Boolean(tick%2);if(tick>a[4])state.dead=true;};
      }else if(callback==='AnimIngrainOrb'){
        let tick=0;special=()=>{tick++;state.x2=a[2]*tick;state.y2=sin(tick*20,a[3]);if(tick>a[4])state.dead=true;};special();
      }else if(callback==='AnimBentSpoon'||callback==='AnimKinesisZapEnergy'){
        if(callback==='AnimKinesisZapEnergy'){state.flipX=battlers[0]?.side!=='player';state.flipY=Boolean(a[2]);}
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimFalseSwipeSlice'||callback==='AnimFalseSwipePositionedSlice'){
        let phase=callback==='AnimFalseSwipeSlice'?0:3,tick=0,flashes=0;
        special=()=>{
          if(phase===0){if(state.anim.ended){phase=1;tick=0;}}
          else if(phase===1){if(++tick>8){phase=2;tick=0;}}
          else if(phase===2){if(tick++<12)state.x2+=8;else{phase=3;tick=0;}}
          else if(++tick>1){tick=0;state.hidden=!state.hidden;if(++flashes>8)state.dead=true;}
        };
      }else if(callback==='AnimMudSportDirt'){
        state.tileBase=1;let phase=0,tick=0,flashes=0;
        if(a[0]!==0)state.y2=-a[2];
        special=()=>{
          if(a[0]===0){if(++tick>1){tick=0;state.x+=a[1]>0?1:-1;}state.y-=4;if(coord(0).y+state.y<-4)state.dead=true;}
          else if(phase===0){state.y2+=4;if(state.y2>=0){state.y2=0;phase=1;}}
          else{state.hidden=!state.hidden;if(++flashes===10)state.dead=true;}
        };
      }else if(callback==='AnimPetalDanceBigFlower'||callback==='AnimPetalDanceSmallFlower'){
        const origin=coord(0),translate=linear({x:origin.x+state.x,y:origin.y+a[2]},a[3]);let angle=64;
        special=()=>{
          if(translate())return;
          if(callback==='AnimPetalDanceBigFlower'){
            state.x2+=sin(angle,32);state.y2+=sin(angle+64,-5);state.subpriority=angle>=64&&angle<192?29:31;
          }else{state.x2+=sin(angle,8);if(angle>=59&&angle<64||angle>=187&&angle<192)state.flipX=!state.flipX;}
          angle=(angle+5)&255;
        };special();
      }else if(callback==='AnimOrbitFast'){
        state.affinePaused=true;let angle=a[1],rx=0,ry=0,tick=0,phase=0;const priority=state.subpriority;
        special=()=>{
          state.subpriority=priority+(angle>=64&&angle<=191?1:-1);state.x2=sin(angle,rx>>8);state.y2=sin(angle+64,ry>>8);angle=(angle+9)&255;
          if(phase<2){rx+=phase===0?1024:-1024;ry+=phase===0?256:-256;if(++tick===a[0]){tick=0;phase++;if(phase===2)return;}}
          if(args[7]===-1)state.dead=true;
        };special();
      }else if(callback==='AnimOrbitScatter'){
        const vx=sin(a[0],10),vy=sin(a[0]+64,7),origin=coord(0);
        special=()=>{state.x2+=vx;state.y2+=vy;const x=origin.x+state.x2,y=origin.y+state.y2;if(x<-16||x>256||y>160||y<-16)state.dead=true;};
      }else if(callback==='AnimMoveTwisterParticle'){
        if(battlers[3]){const target=coord(1),partner=coord(3);state.x+=(partner.x-target.x)/2;state.y+=(partner.y-target.y)/2;}
        let left=a[0],rise=a[1],angle=0;const priority=state.subpriority;
        special=()=>{
          if(rise===255||rise>0){state.y-=2;if(rise!==255)rise-=2;}
          angle=(angle+a[2]*(left<a[4]?2:1))&255;state.x2=sin(angle+64,a[3]);state.y2=sin(angle,5);state.subpriority=priority+(angle<128?-1:1);
          if(--left===0)state.dead=true;
        };
      }else if(callback==='AnimConversion'){
        special=()=>{if(args[7]===-1)state.dead=true;};
      }else if(callback==='AnimConversion2'){
        state.animPaused=true;let wait=a[2],translate=null;
        special=()=>{if(wait){wait--;return;}if(!translate){state.animPaused=false;translate=linear(coord(0),30);return;}translate();};
      }else if(callback==='AnimPsychoBoost'){
        let phase=0,coefficient=8,tick=0,velocity=0;state.opacity=.5;
        special=()=>{
          if(phase===0){
            if(!state.affine.ended)return;
            adapter.sound?.('playsewithpan',['SE_M_TELEPORT',adjustSoundPan(-64)]);
            state.affine=animation(tableFor(template,'affineAnims',1),true);
            phase=1;
          }
          else if(phase===1){
            if(tick++>1){tick=0;state.opacity=--coefficient/16;if(coefficient===0){state.hidden=true;phase=2;}}
            velocity+=896;state.y2-=velocity>>8;velocity&=255;
          }else state.dead=true;
        };
      }else if(callback==='AnimWhiteHalo'){
        let wait=90,coefficient=7;state.opacity=7/16;
        special=()=>{if(wait-->0)return;state.opacity=Math.max(0,coefficient--)/16;if(coefficient<0)state.dead=true;};
      }else if(callback==='AnimTealAlert'){
        const origin=coord(1);state.rotation=Math.atan2(state.y,state.x)-3*Math.PI/4;
        special=linear(origin,a[2]);
      }
      else if(callback==='AnimMegahornHorn'){
        const target=coord(1),mirror=battlers[1]?.side==='player'?-1:1;
        special=linear({x:target.x+a[2]*mirror,y:target.y+a[3]*mirror},a[4]);
      }else if(callback==='AnimZapCannonSpark'){
        state.tileBase=a[6]*4;
        const translate=linear(coord(1),a[3]);let angle=a[4];
        special=()=>{
          if(translate())return;
          state.x2+=sin(angle,a[2]);state.y2+=sin(angle+64,a[2]);angle=(angle+a[5])&255;
          if(angle%3===0)state.hidden=!state.hidden;
        };special();
      }else if(callback==='AnimFocusPunchFist'){
        let age=0,angle=0;
        special=()=>{
          if(!state.affine.ended)return;
          angle=(angle+40)&255;state.x2=sin(angle,2);
          if(++age>40)state.dead=true;
        };
      }else if(callback==='AnimTrickBag'){
        const arc=[[5,24],[0,4],[-8,16],[0,2],[8,16],[0,2],[8,16],[0,2],[8,16],[0,16]];
        let phase=0,age=0,speed=20,angle=a[1],segment=0;
        const place=()=>{
          state.x2=sin(angle+64,60);state.y2=sin(angle,20);state.subpriority=angle>0&&angle<192?31:29;
        };place();
        special=()=>{
          if(phase===0){
            if(state.y>78){state.affine=animation(tableFor(template,'affineAnims',1),true);phase=1;}
            else{state.y+=Math.trunc(speed/10);speed+=3;}
          }else if(phase===1){if(state.affine.ended)phase=2;}
          else if(phase===2){
            if(segment===arc.length){phase=3;age=1;return;}
            const [delta,length]=arc[segment];
            if(age++===length){segment++;age=0;}
            else{angle=(angle+delta)&255;place();}
          }else{state.hidden=Boolean(age%2);if(age++>20)state.dead=true;}
        };
      }else if(callback==='AnimForesightMagnifyingGlass'){
        const width=Math.trunc((battlers[who]?.sourceWidth||32)/2),height=Math.trunc((battlers[who]?.sourceHeight||32)/2);
        const origin=coord(who),right=width-4,left=-width+4,bottom=height-4,top=-height;
        const path=[[right,bottom,12],[right,top+4,12],[left,bottom,12],[left,top-4,12],[right,bottom,24],[0,0,6]];
        let index=0,wait=0,translate=null,fade=16,age=0;
        state.flipX=battlers[who]?.side!=='player';state.opacity=1;
        special=()=>{
          if(index>=path.length){
            if(!(age&1))state.opacity=--fade/16;
            if(++age===32)state.dead=true;
            return;
          }
          if(wait>0){wait--;return;}
          if(!translate){
            const [x,y,frames]=path[index];
            translate=linear({x:origin.x+x,y:origin.y+y},frames,()=>{});return;
          }
          if(translate()){
            state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;
            wait=index<4?4:0;translate=null;index++;
          }
        };
      }else if(callback==='AnimMeanLookEye'){
        let age=0,phase=0,coefficient=4,step=1;
        state.opacity=0;
        special=()=>{
          if(phase===0){
            state.opacity=coefficient/16;coefficient+=step;
            if(coefficient===15||coefficient===4)step=-step;
            if(age++>70){
              phase=1;age=0;state.hidden=true;state.affinePaused=true;
              state.affine=animation(tableFor(template,'affineAnims',1),true);
            }
          }else if(phase===1){
            if(age++>9){
              state.hidden=false;state.affinePaused=false;state.opacity=1;
              if(state.affine.ended){phase=2;age=0;}
            }
          }else if(phase===2){
            const direction=(age>>1)%4;
            state.x2=direction<2?(direction===0?1:-1):0;
            state.y2=direction>=2?(direction===2?1:-1):0;
            if(age++>15){phase=3;age=0;coefficient=16;}
          }else{
            state.opacity=Math.max(0,coefficient)/16;
            if(++age%3===0)coefficient--;
            if(coefficient<0)state.dead=true;
          }
        };
      }else if(callback==='AnimRecycle'){
        let age=0,phase=0,coefficient=0;
        state.opacity=0;
        special=()=>{
          age++;
          if(phase===1){
            if(age===10){phase=2;age=0;}
          }else if(age%4===2){
            coefficient+=phase===0?1:-1;state.opacity=coefficient/16;
          }else if(age===64){
            if(phase===0){phase=1;age=0;}
            else state.dead=true;
          }
        };
      }else if(callback==='AnimSmallDriftingBubbles'){
        state.tileBase=8;
        const vx=(visualRandom()&255)|256;
        const roll=visualRandom()&511,vy=roll>255?256-roll:roll;
        let x=0,y=0,age=0;
        special=()=>{
          x=s16(x+vx);y=s16(y+vy);
          state.x2=(vx&1)?-(x>>8):x>>8;state.y2=y>>8;
          if(++age===21)state.dead=true;
        };
      }else if(callback==='AnimRockBlastRock'){
        const target=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        special=linear({x:target.x+a[2]*mirror,y:target.y+a[3]},a[4]);
      }else if(callback==='AnimFollowMeFinger'){
        let phase=0,tick=0,angle=0;
        const priority=state.subpriority;
        special=()=>{
          if(phase===0){
            if(state.affine.ended&&++tick===14){phase=1;tick=0;}
          }else if(phase===1){
            angle+=4;
            if(angle>254){state.x2=0;phase=2;return;}
            state.subpriority=angle>79&&angle<=159?priority+4:priority;
            const wave=data.sineTable[angle]>>3;
            state.x2=wave+(wave>>1);
          }else if(phase===2){
            if(++tick>16){state.affine=animation(tableFor(template,'affineAnims',1),true);phase=3;}
          }else if(state.affine.ended)state.dead=true;
        };
      }else if(callback==='AnimWishStar'){
        const mirror=battlers[0]?.side==='player'?-1:1;
        state.x=mirror===1?-16:256;
        let age=0;
        special=()=>{
          age++;state.x2=mirror*((72*age)>>4);state.y2+=age>>4;
          const x=state.x+state.x2,y=state.y+state.y2;
          if(age%3===0)miniStar(x,y,state.subpriority+1);
          if(x<-32||x>272)state.dead=true;
        };
      }else if(callback==='AnimMeteorMashStar'){
        const mirror=battlers[1]?.side==='player'?-1:1,target=coord(1);
        state.x=a[0]*mirror;state.y=a[1];
        let age=0;
        special=()=>{
          state.x2=Math.trunc((a[2]-a[0])*mirror*age/a[4]);state.y2=Math.trunc((a[3]-a[1])*age/a[4]);
          if(!(age&1))miniStar(target.x+state.x+state.x2,target.y+state.y+state.y2,5);
          if(age++===a[4])state.dead=true;
        };
      }else if(callback==='AnimSprayWaterDroplet'){
        const x=visualRandom()&511,y=visualRandom()&127;
        const vx=736+(x%2?x:-x),mirror=a[0]?-1:1;
        let vy=896+(y%2?y:-y),age=0;state.flipX=Boolean(a[0]);
        special=()=>{
          state.x2+=mirror*(vx>>8);state.y2-=vy>>8;vy-=32;
          if(++age===31)state.dead=true;
        };
      }else if(callback==='AnimTearDrop'){
        state.tileBase=4;
        const start=coord(who),dir=a[1]>=2?-1:1;
        const translate=linear({x:start.x+state.x+20*dir,y:start.y+state.y+12},32);
        let angle=0;
        special=()=>{if(!translate()){angle+=1024;state.y2+=sin(angle>>8,-12);}};
      }else if(callback==='AnimBatonPassPokeball'){
        let phase=0,age=0,sx=256,sy=256;
        special=()=>{
          if(phase===0){phase=1;return;}
          if(phase===1){
            sx+=96;sy-=26;
            adapter.affineBattler?.(0,{sx,sy,rotation:0});
            if(++age===5)phase=2;
          }
          if(phase<3){
            sx+=96;sy+=48;adapter.affineBattler?.(0,{sx,sy,rotation:0});
            if(++age===9){
              adapter.layer?.('invisible',[0]);
              adapter.affineBattler?.(0,{sx:256,sy:256,rotation:0});
              phase=3;
            }
          }else{
            state.y2-=6;
            if(coord(0).y+state.y2<-32)state.dead=true;
          }
        };
      }else if(callback==='AnimGuillotinePincer'){
        const center=coord(1),start={x:center.x+state.x,y:center.y+state.y};
        const finish={x:center.x+(a[0]?-16:16),y:center.y+(a[0]?16:-16)};
        special=linear(finish,6,()=>{
          if(!state.anim.ended)return;
          state.anim=animation(tableFor(template,'anims',animIndex),false);
          state.anim.step();state.animPaused=true;
          state.x+=state.x2;state.y+=state.y2;state.x2=2;state.y2=-2;
          let age=0;
          special=()=>{
            if(age%2===1){state.x2=-state.x2;state.y2=-state.y2;}
            if(++age!==51)return;
            state.x2=state.y2=0;state.animPaused=false;
            state.anim=animation(tableFor(template,'anims',animIndex^1),false);
            special=linear(start,6);
          };
        });
      }else if(callback==='InitSwirlingFogAnim'){
        const radius=a[5]&&battlers[(a[4]===0?0:1)+2]?64:32;
        const drift=linear({x:state.x,y:state.y+a[2]},a[3]);
        let angle=64;
        special=()=>{
          if(drift())return;
          state.x2+=sin(angle,radius);state.y2+=sin(angle+64,-6);
          state.subpriority=angle>=64&&angle<192?29:31;
          angle=(angle+3)&255;
        };
        special();
      }else if(callback==='AnimFireSpiralInward'){
        let angle=a[0],radius=60;
        special=()=>{
          if(radius<=0){state.dead=true;return;}
          state.x2=sin(angle,radius);state.y2=sin(angle+64,radius);
          radius-=2;angle=(angle+9)&255;
        };
        special();
      }else if(callback==='AnimSuperFang'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimCrossChopHand'){
        const center=coord(1),origin={x:center.x+state.x,y:center.y+state.y};
        special=linear({x:origin.x+(a[2]===0?-20:20),y:origin.y-20},30,()=>{
          let pause=11;
          special=()=>{
            if(--pause!==0)return;
            const destination={x:origin.x-state.x2,y:origin.y-state.y2};
            state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;
            special=linear(destination,8);
          };
        });
      }else if(callback==='AnimSolarBeamBigOrb'||callback==='AnimSolarBeamSmallOrb'){
        const translate=linear(coord(1),a[2]);
        let angle=a[3];
        special=()=>{
          if(translate()||callback==='AnimSolarBeamBigOrb')return;
          state.subpriority=angle>127?31:36;
          state.x2+=sin(angle,5);state.y2+=sin(angle+64,14);
          angle=(angle+15)&255;
        };
        if(callback==='AnimSolarBeamSmallOrb')special();
      }else if(callback==='AnimEyeSparkle'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimMagentaHeart'){
        let age=0,angle=0,y=0;
        special=()=>{
          state.x2=sin(angle,8);state.y2=y>>8;
          angle=(angle+7)&255;y-=128;
          if(++age===60)state.dead=true;
        };
      }else if(callback==='AnimHornHit'){
        const side=battlers[0]?.side==='player'?1:-1,target=coord(1);
        let left=clamp(a[2],2,127),x=s16(state.x<<7),y=s16(state.y<<7);
        const dx=Math.trunc(5120*side/left),dy=Math.trunc(-2560*side/left);
        state.flipX=state.flipY=side<0;
        special=()=>{
          x=s16(x+dx);y=s16(y+dy);state.x=x>>7;state.y=y>>7;
          if(--left===1){state.x=target.x+a[0];state.y=target.y+a[1];}
          if(left===0)state.dead=true;
        };
      }else if(callback==='AnimRazorLeafParticle'){
        let left=a[2],phase=0,angle=0,ticks=0;
        special=()=>{if(phase===0){if(left){left--;state.x+=a[0];state.y+=a[1];}else{angle=a[1]&1?128:0;phase=1;}}
          else{state.x2=sin(angle,25)*(battlers[0]?.side==='player'?1:-1);angle=(angle+2)&255;if(++ticks%2===0)state.y2++;if(ticks>80)state.dead=true;}};
      }else if(callback==='AnimHyperBeamOrb'){
        const from=coord(0),to=coord(1),speed=(visualRandom()&31)+64,duration=Math.max(1,Math.trunc((Math.abs(to.x-from.x-state.x)<<4)/speed));
        const translate=linear(to,duration,null,4);let angle=visualRandom()&255;
        special=()=>{if(!translate()){state.y2+=sin(angle+64,12);state.subpriority=value(node,2)+(angle<127?0:1);angle=(angle+24)&255;}};special();
      }else if(callback==='AnimShadowBall'){
        const from=coord(0),to=coord(1);let phase=0,left=a[0],hold=a[1],duration=a[2],x=from.x<<4,y=from.y<<4;
        let vx=Math.trunc(((to.x-from.x)<<4)/(a[0]<<1)),vy=Math.trunc(((to.y-from.y)<<4)/(a[0]<<1));
        special=()=>{if(phase===0){x=s16(x+vx);y=s16(y+vy);state.x=(x>>4)-from.x;state.y=(y>>4)-from.y;if(--left<=0)phase=1;}
          else if(phase===1){if(--hold<=0){vx=Math.trunc(((to.x-from.x-state.x)<<4)/duration);vy=Math.trunc(((to.y-from.y-state.y)<<4)/duration);phase=2;}}
          else if(phase===2){x=s16(x+vx);y=s16(y+vy);state.x=(x>>4)-from.x;state.y=(y>>4)-from.y;if(--duration<=0){state.x=to.x-from.x;state.y=to.y-from.y;phase=3;}}
          else state.dead=true;};
      }else if(callback==='AnimSpinningKickOrPunch'){
        let phase=0,left=a[3];special=()=>{if(left>0){left--;return;}if(phase===0){state.affine=animation(tableFor(template,'affineAnims',0),true);state.affinePaused=true;left=20;phase=1;}else state.dead=true;};
      }else if(callback==='AnimEllipticalGust'){
        let angle=191,ticks=0;special=()=>{state.x2=sin(angle,32);state.y2=sin(angle+64,8);angle=(angle+5)&255;if(++ticks===71)state.dead=true;};special();
      }else if(callback==='AnimGustToTarget'||callback==='AnimAirWaveCrescent'){
        const to={...coord(1)},mirror=battlers[0]?.side==='player'?1:-1;
        if(callback==='AnimAirWaveCrescent'&&a[6]&&battlers[3]){const partner=coord(3);to.x=Math.trunc((to.x+partner.x)/2);to.y=Math.trunc((to.y+partner.y)/2);}
        to.x+=a[2]*(callback==='AnimGustToTarget'?mirror:1);to.y+=a[3];const translate=linear(to,a[4]);
        if(callback==='AnimGustToTarget'){let ready=false;special=()=>{if(!ready){if(state.affine.ended)ready=true;}else translate();};}
        else{for(let tick=0;tick<a[5];tick++)state.anim.step();special=translate;}
      }else if(callback==='AnimRazorWindTornado'){
        let angle=a[2],left=a[4];special=()=>{if(left){state.x2=sin(angle,a[6]);state.y2=sin(angle+64,a[6]);angle=(angle+a[5])&255;left--;}else state.dead=true;};special();
      }else if(callback==='AnimFireSpread'||callback==='AnimFireCross'){
        let left=callback==='AnimFireSpread'?a[4]:a[2],x=0,y=0;const vx=callback==='AnimFireSpread'?a[2]:a[3],vy=callback==='AnimFireSpread'?a[3]:a[4];
        special=()=>{if(left--<=0){state.dead=true;return;}if(callback==='AnimFireSpread'){x=s16(x+vx);y=s16(y+vy);state.x2=x>>8;state.y2=y>>8;}else{state.x2+=vx;state.y2+=vy;}};
      }else if(callback==='AnimFireSpiralOutward'){
        let wait=a[3],left=a[2],angle=0,radius=0;state.hidden=true;
        special=()=>{if(wait>0){wait--;return;}state.hidden=false;state.x2=sin(angle,radius>>8);state.y2=sin(angle+64,radius>>8);angle=(angle+10)&255;radius=s16(radius+208);if(--left===-1)state.dead=true;};
      }else if(callback==='AnimFireRing'){
        let phase=0,ticks=0,angle=a[2],translate=null;
        const circle=()=>{state.x2=sin(angle,28);state.y2=sin(angle+64,28);angle=(angle+20)&255;};
        special=()=>{if(phase===0){circle();if(++ticks===18){phase=1;translate=linear(coord(1),25,()=>{phase=2;ticks=0;const to=coord(1),from=coord(0);state.x=to.x-from.x;state.y=to.y-from.y;state.x2=state.y2=0;});}}
          else if(phase===1){if(!translate()){state.x2+=sin(angle,28);state.y2+=sin(angle+64,28);angle=(angle+20)&255;}else{circle();ticks++;}}
          else{circle();if(++ticks===31)state.dead=true;}};
      }else if(callback==='AnimSludgeBombHitParticle'){
        let left=a[2],vx=Math.trunc((a[0]<<8)/a[2]),vy=Math.trunc((a[1]<<8)/a[2]),x=0,y=0;const dx=Math.trunc(vx/a[2]),dy=Math.trunc(vy/a[2]);
        special=()=>{if(left>0){left--;x=s16(x+vx);y=s16(y+vy);state.x2=x>>8;state.y2=y>>8;}vx=s16(vx-dx);vy=s16(vy-dy);if(left===0)state.dead=true;};
      }else if(callback==='AnimLightning'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimFistOrFootRandomPos'){
        taskSprite(data.templates.gBasicHitSplatSpriteTemplate,{who,x:state.x,y:state.y,subpriority:state.subpriority+1},lifetime);
      }else if(callback==='AnimDragonRageFirePlume'||callback==='AnimFang'||callback==='AnimClawSlash'){
        special=()=>{if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimSparkElectricity'){
        state.x2=sin(a[0],a[1]);state.y2=sin(a[0]+64,a[1]);state.rotation=-(a[2]&255)*Math.PI/128;
      }else if(callback==='AnimSmallBubblePair'){
        let angle=0,vertical=0,left=a[2];
        special=()=>{angle=(angle+11)&255;state.x2=sin(angle,4);vertical=s16(vertical+48);state.y2=-(vertical>>8);if(left--===0)state.dead=true;};
      }else if(callback==='AnimAngerMark'){
        special=()=>{if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimIcePunchSwirlingParticle'){
        let left=a[0],angle=60,delta=0;
        special=()=>{if(left){const radius=(delta>>8)+30;state.x2=sin(angle,radius);state.y2=sin(angle+64,radius);angle=(angle+9)&255;delta=s16(delta-512);left--;}else state.dead=true;};special();
      }else if(callback==='AnimDirtScatter'){
        const target=coord(1);let x=visualRandom()&31,y=visualRandom()&31;if(x>16)x=16-x;if(y>16)y=16-y;
        special=linear({x:target.x+x,y:target.y+y},a[2]);
      }else if(callback==='AnimRaiseSprite'){
        const origin=coord(0);special=linear({x:origin.x+state.x,y:origin.y+state.y+a[2]},a[3]);
      }else if(callback==='AnimRockFragment'){
        const startX=state.x,startY=state.y,vx=Math.trunc((a[2]<<8)/a[4]),vy=Math.trunc((a[3]<<8)/a[4]);let x=0,y=0,left=a[4];
        state.anim.step();special=()=>{if(left--===0){state.dead=true;return;}x=s16(x+vx);y=s16(y+vy);state.x2=x>>8;state.y2=y>>8;};
      }else if(callback==='AnimLeechLifeNeedle'){
        special=linear(coord(1),a[2]);
      }else if(callback==='AnimSonicBoomProjectile'){
        const target=coord(1),point={x:target.x+a[2],y:target.y+a[3]};
        const from=coord(0);state.rotation=Math.atan2(point.y-from.y-state.y,point.x-from.x-state.x)+Math.PI/8;
        special=linear(point,a[4]);
      }else if(callback==='AnimNeedleArmSpike'){
        const origin=coord(who),destination={x:origin.x+(a[1]===0?0:a[2]),y:origin.y+(a[1]===0?0:a[3])};
        state.rotation=Math.atan2(destination.y-origin.y-state.y,destination.x-origin.x-state.x)+Math.PI/2;
        special=linear(destination,a[4],null,4);
      }else if(callback==='AnimMovementWaves'){
        let cycles=a[2];special=()=>{if(state.anim.ended){if(--cycles)state.anim=animation(tableFor(template,'anims',a[1]),false);else state.dead=true;}};
      }else if(callback==='AnimTravelDiagonally'||callback==='AnimBurnFlame'){
        const destination=coord(a[5]===0?0:1);special=linear({x:destination.x+a[2]*(battlers[0]?.side==='player'?1:-1),y:destination.y+a[3]},a[4]);
      }else if(callback==='AnimConfusionDuck'){
        const increment=battlers[0]?.side==='player'?a[3]:-a[3];
        let angle=a[2],left=a[4];
        special=()=>{
          state.x2=sin(angle+64,30);
          state.y2=sin(angle,10);
          state.subpriority=angle<128?1:3;
          angle=(angle+increment)&255;
          if(--left===0)state.dead=true;
        };
        special();
      }else if(callback==='AnimWhirlwindLine'){
        let phase=a[4],left=a[3];state.x2=12*a[4];
        for(let step=0;step<a[4];step++)state.anim.step();
        special=()=>{state.x2+=12;if(++phase===6){phase=0;state.x2=0;state.anim=animation(tableFor(template,'anims',0),false);}if(--left===-1)state.dead=true;};
      }else if(['AnimLeechSeed','AnimSludgeProjectile','AnimBonemerangProjectile','AnimBulletSeed','AnimTranslateLinearSingleSineWave'].includes(callback)){
        const target=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        let duration=callback==='AnimBonemerangProjectile'||callback==='AnimBulletSeed'?20:callback==='AnimSludgeProjectile'?a[2]:a[4];
        const destination=callback==='AnimBonemerangProjectile'||callback==='AnimBulletSeed'||callback==='AnimSludgeProjectile'?{...target}:
          {x:target.x+a[2]*mirror,y:target.y+a[3]};
        if(callback==='AnimTranslateLinearSingleSineWave'&&a[6]&&battlers[3]){const partner=coord(3);destination.x=Math.trunc((destination.x+partner.x+a[2]*mirror)/2);destination.y=Math.trunc((destination.y+partner.y+a[3])/2);}
        const amplitude=callback==='AnimBonemerangProjectile'?-40:callback==='AnimSludgeProjectile'?-30:callback==='AnimBulletSeed'?0:a[5];
        let angle=0,phase=0,timer=0,translate=linear(destination,duration,()=>{phase=1;});
        if(callback==='AnimBulletSeed')state.affinePaused=true;
        if(callback==='AnimTranslateLinearSingleSineWave'){
          const from=coord(0),dx=destination.x-from.x-state.x,dy=destination.y-from.y-state.y;
          let vx=Math.trunc(((Math.abs(dx)<<8)&65535)/duration),vy=Math.trunc(((Math.abs(dy)<<8)&65535)/duration),fx=0,fy=0,blink=0;
          vx=dx<0?vx|1:vx&~1;vy=dy<0?vy|1:vy&~1;
          special=()=>{const before=angle>>8;fx=(fx+vx)&65535;fy=(fy+vy)&65535;state.x2=(vx&1?-1:1)*(fx>>8);state.y2=(vy&1?-1:1)*(fy>>8);
            angle=(angle+Math.trunc(32768/duration))&65535;state.y2+=sin(angle>>8,amplitude);
            if(before>200&&(angle>>8)<56&&!blink)blink=1;
            if(blink&&battlers[0]?.side===battlers[1]?.side){state.hidden=!state.hidden;if(++blink===30)state.dead=true;}
            const x=from.x+state.x+state.x2,y=from.y+state.y+state.y2;if(x>256||x< -16||y>160||y< -16)state.dead=true;};
        }else special=()=>{
          if(phase===0){if(!translate()){angle=s16(angle+Math.trunc(32768/duration));state.y2+=sin(angle>>8,amplitude);}return;}
          if(callback==='AnimLeechSeed'){
            if(phase===1){state.hidden=true;if(++timer===10){state.hidden=false;state.anim=animation(tableFor(template,'anims',1),false);phase=2;timer=0;}}
            else if(++timer===60)state.dead=true;
          }else if(callback==='AnimBonemerangProjectile'){
            if(phase===1){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;state.who=0;phase=2;angle=0;
              const end=coord(0);translate=linear(end,20,()=>{state.dead=true;});}
            else if(!translate()){angle=s16(angle+Math.trunc(32768/20));state.y2+=sin(angle>>8,40);}
          }else if(callback==='AnimBulletSeed'){
            if(phase===1){state.x+=state.x2;state.y+=state.y2;state.x2=state.y2=0;state.affinePaused=false;
              state.seedHeight=-12-(visualRandom()&7);state.seedSpeed=visualRandom()%160+160;phase=2;timer=0;angle=0;adapter.sound?.('playsewithpan',['SE_M_HORN_ATTACK',adjustSoundPan(63)]);}
            else{timer=s16(timer+state.seedSpeed);state.x2=(timer>>8)*(state.seedSpeed&1?-1:1);state.y2=sin(angle,state.seedHeight);angle+=8;if(angle>126)state.dead=true;}
          }else state.dead=true;
        };
      }else if(callback==='AnimQuestionMark'){
        let phase=0,left=18;
        special=()=>{if(phase===0&&state.anim.ended){state.affine=animation(tableFor({...template,affineAnims:'sAffineAnims_QuestionMark'},'affineAnims',0),true);phase=1;}
          else if(phase===1&&state.affine.ended){phase=2;state.affine=animation([{op:'end',args:[]}],true);}
          else if(phase===2&&--left===-1)state.dead=true;};
      }else if(callback==='AnimBlockX'){
        let phase=0,angle=0,timer=0,blink=0;state.y2=battlers[1]?.side==='player'?-144:-96;
        special=()=>{if(phase===0){state.y2+=10;if(state.y2>=0){state.y2=0;phase=1;adapter.sound?.('playsewithpan',['SE_M_SKETCH',adjustSoundPan(63)]);}}
          else if(phase===1||phase===2){angle+=phase===1?4:6;state.y2=-(data.sineTable[angle&255]>>(phase===1?3:4));if(angle>127){state.y2=0;angle=0;if(phase===1)adapter.sound?.('playsewithpan',['SE_M_SKETCH',adjustSoundPan(63)]);phase++;}}
          else if(phase===3){if(++timer>8){timer=0;phase=4;adapter.sound?.('playsewithpan',['SE_M_LEER',adjustSoundPan(63)]);}}
          else if(++timer>8){timer=0;state.hidden=Boolean(++blink&1);if(blink===7)state.dead=true;}};
      }else if(callback==='AnimElectricity'){
        state.tileBase=a[3]*4;state.flipX=a[3]===1;state.flipY=a[3]===2;
      }else if(callback==='AnimThunderboltOrb'){
        let left=a[0],timer=a[3];special=()=>{if(--timer===-1){state.hidden=!state.hidden;timer=a[3];}if(left--<=0)state.dead=true;};
      }else if(callback==='AnimSparkElectricityFlashing'){
        let angle=a[4]&255,left=a[3];const interval=a[7]&0x7fff;
        state.tileBase=a[6]*4;
        special=()=>{state.x2=sin(angle,a[2]);state.y2=sin(angle+64,a[2]);angle=(angle+a[5])&255;
          if(interval&&angle%interval===0)state.hidden=!state.hidden;if(left--<=0)state.dead=true;};special();
      }else if(callback==='AnimThunderWave'){
        taskSprite(template,{x:state.x+32,y:state.y,tileBase:8,subpriority:state.subpriority,flicker:3},51);
        let age=0;special=()=>{if(++age===51)state.dead=true;else if(age%3===0)state.hidden=!state.hidden;};
      }else if(callback==='AnimFrenzyPlantRoot'){
        state.subpriority=a[3]+30;let age=0;
        special=()=>{age++;if(age>a[5]-10)state.hidden=Boolean(age&1);if(age>a[5])state.dead=true;};
      }else if(callback==='AnimWaterGunDroplet'){
        const target=coord(1);special=linear({x:target.x+state.x+a[2],y:target.y+state.y+a[4]},a[4]);
      }else if(callback==='AnimWaterBubbleProjectile'){
        const mirror=battlers[0]?.side==='player'?1:-1;
        let angle=(a[4]&255)<<8,left=a[6],tail=0,phase=0;
        const horizontal=a[2]*mirror,translate=linear(coord(1),a[6]);
        state.x-=sin(angle>>8,horizontal);state.y-=sin((angle>>8)+64,a[3]);state.animPaused=true;
        special=()=>{
          if(phase===0){
            translate();state.x2+=sin(angle>>8,horizontal);state.y2+=sin((angle>>8)+64,a[3]);angle=(angle+a[5])&65535;
            if(--left<=0)phase=1;
          }else if(phase===1){state.animPaused=false;phase=2;}
          else if(state.anim.ended&&++tail>10)state.dead=true;
        };special();
      }else if(['AnimTranslateStinger','AnimMissileArc','AnimIceBeamParticle'].includes(callback)){
        const target=coord(1),from=coord(0),mirror=battlers[0]?.side==='player'?1:-1;
        const targetPoint={x:target.x+a[2]*mirror,y:target.y+a[3]*(callback==='AnimTranslateStinger'?mirror:1)};
        if(callback==='AnimTranslateStinger'&&battlers[0]?.side===battlers[1]?.side&&!battlers[1]?.right){state.x=-state.x;targetPoint.x=target.x-a[2]*mirror;}
        const translate=linear(targetPoint,a[4]);
        if(callback==='AnimMissileArc'){
          let angle=0,lastX=0,lastY=0;const delta=Math.trunc(32768/a[4]);state.hidden=true;
          special=()=>{state.hidden=false;if(!translate()){angle=s16(angle+delta);state.y2+=sin(angle>>8,a[5]);
            if(lastX!==state.x2||lastY!==state.y2)state.rotation=Math.atan2(state.y2-lastY,state.x2-lastX)+Math.PI/2;
            lastX=state.x2;lastY=state.y2;}};
        }else{
          if(callback==='AnimTranslateStinger')state.rotation=Math.atan2(targetPoint.y-from.y-state.y,targetPoint.x-from.x-state.x)+Math.PI/2;
          special=translate;
        }
      }else if(callback==='AnimIceEffectParticle'){
        if(a[2]&&battlers[3]){const target=coord(1),partner=coord(3);state.x+=Math.trunc((partner.x-target.x)/2);state.y+=Math.trunc((partner.y-target.y)/2);}
        let tail=0;special=()=>{if(state.affine.ended){state.hidden=!state.hidden;if(++tail>=20)state.dead=true;}};
      }else if(callback==='AnimFallingRock'){
        if(a[3]&&battlers[3]){const target=coord(1),partner=coord(3);state.x+=Math.trunc((partner.x-target.x)/2);state.y+=Math.trunc((partner.y-target.y)/2);}
        let age=0,angle=0,phase=0;special=()=>{
          state.x2=sin(angle,phase?a[2]:0);state.y2=sin(angle+64,phase?-24:-70);angle=(angle+4)&255;
          if(++age===(phase?32:16)){if(phase)state.dead=true;else{phase=1;age=0;angle=192;state.x+=a[2];}}
        };special();
      }else if(callback==='TranslateAnimSpriteToTargetMonLocation'){
        const destination=coord(1),mirror=battlers[0]?.side!=='player'?-1:1;
        special=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4]);
      }else if(callback==='AnimPowerAbsorptionOrb')special=linear(coord(0),a[2]);
      else if(callback==='AnimGuardRing'){
        const destination=coord(0);special=linear({x:destination.x,y:destination.y-32},13);
      }else if(callback==='AnimReversalOrb'){
        let angle=a[1],x=0,y=0,count=0,phase=0;
        special=()=>{state.x2=sin(angle,x>>8);state.y2=sin(angle+64,y>>8);angle=(angle+9)&255;state.behindBattler=angle<64||angle>195;x=s16(x+(phase?-1024:1024));y=s16(y+(phase?-256:256));if(++count===a[0]){if(phase)state.dead=true;else{phase=1;count=0;}}};special();
      }else if(callback==='AnimSharpenSphere'){
        let timer=0,delay=2,count=0,flashes=0;special=()=>{if(++timer>=delay){state.hidden=!state.hidden;if(!state.hidden){if(++flashes%2===0)adapter.sound?.('playsewithpan',['SE_M_SWAGGER2',adjustSoundPan(-64)]);}timer=0;if(++count>1){count=0;delay++;}}if(state.anim.ended&&delay>16&&state.hidden)state.dead=true;};
      }else if(callback==='AnimWallSparkle')special=()=>{if(state.anim.ended||(template.affineAnims!=='gDummySpriteAffineAnimTable'&&state.affine.ended))state.dead=true;};
      else if(callback==='AnimDefensiveWall'){
        let phase=0,amount=0,timer=0,rotations=0,tail=0;const tag=Object.keys(data.assets).find(tag=>data.constants[tag]===a[2])||template.paletteTag;
        special=()=>{
          if(phase===0){adapter.layer?.('setalpha',[amount,16-amount]);if(amount===13)phase=1;else amount++;}
          else if(phase===1){if(++timer===2){timer=0;adapter.rotatePalette?.(tag,1,8,-1);if(++rotations===16)phase=2;}}
          else if(phase===2){adapter.layer?.('setalpha',[amount,16-amount]);if(--amount===-1){state.hidden=true;phase=3;}}
          else if(++tail===2)state.dead=true;
        };special();
      }else if(callback==='AnimProtect'){
        let left=a[2],vertical=0,timer=0,fadeTimer=0,blend=16,finish=false;
        adapter.layer?.('setalpha',[0,16]);
        special=()=>{
          if(finish){state.dead=true;adapter.layer?.('blendoff',[]);return;}
          vertical=s16(vertical+96);state.x2=-(vertical>>8);
          if(++timer>1){timer=0;adapter.rotatePalette?.('ANIM_TAG_PROTECT',1,7,1);}
          if(blend>6&&left>0&&++fadeTimer>1){fadeTimer=0;blend--;adapter.layer?.('setalpha',[16-blend,blend]);}
          if(left>0)left--;else if(++fadeTimer>1){fadeTimer=0;blend++;adapter.layer?.('setalpha',[16-blend,blend]);if(blend===16){state.hidden=true;finish=true;}}
        };
      }else if(callback==='AnimSunlight')special=linear({x:140,y:80},60);
      else if(callback==='AnimSpinningSparkle'||callback==='AnimRevengeScratch'||callback==='AnimLeer')special=()=>{if(state.anim.ended)state.dead=true;};
      else if(callback==='AnimAssistPawprint')special=linear({x:a[2],y:a[3]},a[4],null,4);
      else if(callback==='AnimSpikes'){
        const destination=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        let phase=0,angle=0,timer=0,blink=0;
        const translate=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4],()=>{phase=1;timer=32;});
        special=()=>{if(phase===0){if(!translate()){angle=s16(angle+Math.trunc(32768/a[4]));state.y2+=sin(angle>>8,-50);}}else if(phase===1){if(--timer===0)phase=2;}else{if(blink&1)state.hidden=!state.hidden;if(++blink===16)state.dead=true;}};
      }
      else if(callback==='AnimSwordsDanceBlade')special=()=>{if(state.affine.ended){const origin=coord(0);special=linear({x:origin.x+state.x,y:origin.y+state.y-32},6);}};
      else if(callback==='AnimTailGlowOrb')special=()=>{if(state.affine.ended)state.dead=true;};
      else if(callback==='AnimKnockOffStrike'){
        let angle=192;special=()=>{angle=(angle+(battlers[1]?.side==='player'?-11:11))&255;state.x2=sin(angle+64,20);state.y2=sin(angle,20);if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimGrantingStars'){
        let left=a[5],x=0,y=0;special=()=>{if(left>0){left--;x=s16(x+a[3]);y=s16(y+a[4]);state.x2=x>>8;state.y2=y>>8;}else state.dead=true;};
      }else if(callback==='AnimOutrageFlame'){
        let left=a[2],x=0,y=0;const mirror=battlers[0]?.side==='player'?1:-1;state.hidden=true;
        if(mirror===-1){args[3]=-args[3];args[4]=-args[4];}
        special=()=>{if(left>0){left--;state.x2=x>>8;x=s16(x+a[3]*mirror);state.y2=y>>8;y=s16(y+a[4]*mirror);if(a[5]!==0&&left%a[5]===0)state.hidden=!state.hidden;}else state.dead=true;};
      }else if(callback==='AnimLetterZ'){
        let age=0,x=0,y=0;const mirror=battlers[0]?.side==='player'?1:-1;
        special=()=>{age++;x=s16(x+a[2]*mirror);y=s16(y+a[3]*mirror);state.x2=Math.trunc(x/2);state.y2=sin(age*20&255,5)+Math.trunc(y/2);if(((coord(0).x+state.x+state.x2)&65535)>240)state.dead=true;};
      }else if(callback==='AnimSweetScentPetal'){
        let angle=0;const mirror=battlers[0]?.side==='player'?1:-1;
        special=()=>{angle=s16(angle+3);state.x+=5*mirror;state.y-=mirror;state.y2=sin(angle+(mirror===1?0:64),16);if(state.x>240||state.x<0)state.dead=true;};
      }else if(callback==='AnimDizzyPunchDuck'){
        let angle=0,x=0;special=()=>{x=s16(x+a[2]);state.x2=x>>8;state.y2=sin(angle,a[3]);angle=(angle+3)&255;if(angle>100)state.hidden=!!(angle%2);if(angle>120)state.dead=true;};
      }else if(callback==='AnimDragonFireToTarget'){
        const destination=coord(1),mirror=battlers[0]?.side==='player'?1:-1;
        special=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4]);
      }else if(callback==='AnimThrowProjectile'){
        const destination=coord(1),mirror=battlers[0]?.side==='player'?1:-1,translate=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4]);let angle=0;
        special=()=>{if(!translate()){angle=s16(angle+Math.trunc(32768/a[4]));state.y2+=sin((angle>>8)&255,a[5]);}};
      }else if(['AnimSlideHandOrFootToTarget','AnimJumpKick','AnimEmberFlare'].includes(callback)){
        state.who=a[5]===0?0:1;state.x=ax*2;state.y=ay*2;
        const destination=coord(state.who),mirror=battlers[0]?.side!=='player'?-1:1;
        special=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4]);
      }else if(callback==='AnimBoneHitProjectile'){
        const destination=coord(1),mirror=battlers[0]?.side!=='player'?-1:1;
        special=linear({x:destination.x+a[2]*mirror,y:destination.y+a[3]},a[4]);
      }else if(callback==='AnimAbsorptionOrb'){
        const translate=linear(coord(0),a[3]);let angle=0;const increment=Math.trunc(32768/a[3]);
        special=()=>{if(!translate()){angle=s16(angle+increment);state.y2+=sin((angle>>8)&255,a[2]);}};
      }else if(callback==='AnimEndureEnergy'){
        let timer=0;special=()=>{if(++timer>a[3]){timer=0;state.y--;}state.y-=timer;if(state.anim.ended)state.dead=true;};
      }else if(callback==='AnimBubbleEffect'){
        let angle=0,vertical=0;special=()=>{angle=(angle+11)&255;state.x2=sin(angle,4);vertical=s16(vertical+48);state.y2=-(vertical>>8);if(state.affine.ended)state.dead=true;};
      }else if(callback==='AnimSporeParticle'){
        let left=a[3],angle=a[2],vertical=0;special=()=>{state.x2=sin(angle,32);vertical=s16(vertical+24);state.y2=sin(angle+64,-3)+(vertical>>8);state.behindBattler=((angle-64)&65535)>=128;angle=(angle+2)&255;if(--left===-1)state.dead=true;};special();
      }else if(callback==='AnimConstrictBinding'){
        let phase=0,left=a[3];special=()=>{if(phase===0){if(args[7]===-1)phase=1;return;}if(state.affine.ended){if(--left>0)state.affine=animation(tableFor(template,'affineAnims',a[2]),true);else state.dead=true;}};
        state.affinePaused=true;
      }else if(callback==='AnimMovePowderParticle'){
        let left=a[2],vertical=0,angle=0;const amplitude=a[4]*(battlers[0]?.side!=='player'?-1:1);
        special=()=>{if(left>0){left--;state.y2=vertical>>8;vertical=s16(vertical+a[3]);state.x2=sin(angle,amplitude);angle=(angle+a[5])&255;}else state.dead=true;};
      }else if(callback==='AnimParticleInVortex'){
        let left=a[3],vertical=0,angle=0;
        special=()=>{vertical=s16(vertical+a[2]);state.y2=-(vertical>>8);state.x2=sin(angle,a[5]);angle=(angle+a[4])&255;if(--left===-1)state.dead=true;};
      }else if(callback==='AnimBite'){
        let fx=0,fy=0,count=0,phase=0;
        special=()=>{fx=s16(fx+(phase?-a[3]:a[3]));fy=s16(fy+(phase?-a[4]:a[4]));state.x2=fx>>8;state.y2=fy>>8;if(!phase){if(++count===a[5])phase=1;}else if(--count===0)state.dead=true;};
      }else if(callback==='AnimWhipHit'||callback==='AnimFurySwipes')special=()=>{if(state.anim.ended)state.dead=true;};
      else if(callback==='AnimLick'){
        let phase=0,timer=0,count=0;special=()=>{
          if(!state.anim.ended)return;if(!state.hidden)state.hidden=true;
          if(phase>1){state.dead=true;return;}
          if(timer===(phase===0?2:4)){state.hidden=!state.hidden;count++;timer=0;if(count===5){count=0;phase++;}}else timer++;
        };
      }else if(callback==='AnimSleepLetterZ'){
        let vertical=0,accel=0,horizontal=0;special=()=>{state.y2=-Math.trunc(vertical/40);state.x2=Math.trunc(horizontal/10);horizontal=s16(horizontal+(battlers[0]?.side==='player'?2:-2));vertical=s16(vertical+accel);if(++accel>60)state.dead=true;};
      }else if(callback==='AnimViceGripPincer'){
        const destination=coord(1),sign=a[0]?-1:1;
        special=linear({x:destination.x+16*sign,y:destination.y-16*sign},6,()=>{special=()=>{if(state.anim.ended)state.dead=true;};});
      }else if(callback==='AnimStompFoot'){
        let left=a[2];special=()=>{if(--left===-1){special=linear(coord(1),6,()=>{let timer=17;special=()=>{if(--timer===0)state.dead=true;};});}};
      }else if(callback==='AnimSlidingKick'){
        const origin=coord(1),mirror=battlers[0]?.side!=='player'?-1:1;
        const translate=linear({x:origin.x+state.x+a[2]*mirror,y:origin.y+state.y},a[3]);let angle=0;
        special=()=>{if(!translate()){state.y2+=sin(angle>>8,a[5]);angle=s16(angle+a[4]);}};
      }else if(callback==='AnimToTargetInSinWave'){
        const translate=linear(coord(1),30);let angle=a[7]>127?(a[7]-127)*256:a[7]*256,amplitude=a[7]>127?-a[3]:a[3];
        let travelFrame=0;
        special=()=>{translate();state.jetProgress=Math.min(1,++travelFrame/30);state.y2+=sin(angle>>8,amplitude);if((angle+1792)>>8>127){angle=0;amplitude=-amplitude;}else angle=s16(angle+1792);};
        special(); // This source callback initializes and steps immediately.
      }
      adapter.createSprite?.(state);
      let age=0,tail=0,velX=a[2]===0?-1024:1024,velY=1024,fx=0,fy=0;
      state.step=()=>{
        age++;
        if(callback==='AnimFlashingHitSplat')state.hidden=!state.hidden;
        if(special)special();
        else if(callback==='AnimCuttingSlice'){
          if(age<=20){fx=s16(fx+velX);fy=s16(fy+velY);velX=s16(velX+(a[2]===0?24:-24));velY=s16(velY-24);state.x2=fx>>8;state.y2=fy>>8;}
          if(age>=25)state.dead=true;
        }else if(callback==='AnimSlashSlice'){
          if(state.anim.ended){tail++;if(tail%2===0)state.hidden=!state.hidden;if(tail>=18)state.dead=true;}
        }else if(lifetime!==null){if(age>=lifetime)state.dead=true;}
        else if(callback==='AnimSpriteOnMonPos'){
          // Dummy affine END is ignored here: this source template's visible
          // animation is its ANIMCMD sequence; no invented affine motion.
          if(state.anim.ended||(template.affineAnims!=='gDummySpriteAffineAnimTable'&&state.affine.ended))state.dead=true;
        }else if(state.affine.ended){
          if(callback==='AnimHitSplatPersistent'){if(++tail>=a[4]+2)state.dead=true;}
          else state.dead=true;
        }
        if(!state.animPaused)state.anim.step();if(callback==='AnimConstrictBinding'?args[7]===-1:!state.affinePaused)state.affine.step();
        if(state.dead)adapter.destroySprite?.(state);
      };
      sprites.push(state);
      if(sprites.length+jobs.length>64)throw new Error('Source object limit exceeded');
    }
    function execute(node) {
      trace.push({frame,node:node.id,op:node.op});
      const op=node.op;
      if(op==='delay'){advance(node);waitCounter=value(node,0)===0?-1:value(node,0)&255;return false;}
      if(op==='loadspritegfx'){loaded.add(node.args[0]);adapter.loadAsset?.(node.args[0]);advance(node);waitCounter=1;return false;}
      if(op==='fadetobg'||op==='fadetobgfromset'||op==='restorebg'||op==='changebg'){
        const index=op==='fadetobgfromset'&&battlers[1]?.side==='player'?1:0;
        const id=op==='restorebg'?null:bgByValue(value(node,index));
        if(op!=='restorebg'&&!id)throw new Error('Unknown source background:'+node.args[index]);
        if(op==='changebg')changeBackground(id);else fadeBackground(id);advance(node);return true;
      }
      if(op==='unloadspritegfx'){loaded.delete(node.args[0]);adapter.unloadAsset?.(node.args[0]);advance(node);return true;}
      if(op==='call'){returnAddress=transfer(node,'continuation');pc=transfer(node,'call');return true;}
      if(op==='return'){if(returnAddress===null)throw new Error('Source return without call');pc=returnAddress;return true;}
      if(op==='goto'){pc=transfer(node,'jump');return true;}
      if(op==='setarg'){args[value(node,0)]=value(node,1);advance(node);return true;}
      if(op==='choosetwoturnanim'){
        if(!Number.isInteger(context.moveTurn))throw new Error('Missing authoritative moveTurn');
        const branches=node.edges.filter(edge=>edge.kind==='branch');pc=branches[context.moveTurn&1].to;return true;
      }
      if(op==='jumpifmoveturn'){if(!Number.isInteger(context.moveTurn))throw new Error('Missing authoritative moveTurn');branch(node,context.moveTurn===value(node,0));return true;}
      if(op==='jumpifcontest'){branch(node,false);return true;}
      if(op==='jumpargeq'){branch(node,args[value(node,0)]===value(node,1));return true;}
      if(op==='jumpreteq'){branch(node,args[7]===value(node,0));return true;}
      if(op==='jumprettrue'||op==='jumpretfalse'){branch(node,args[7]===(op==='jumprettrue'?1:0));return true;}
      if(op==='createsprite'){
        assignArgs(node,3);const template=data.templates[node.args[0]];
        if(!template||!CALLBACKS.has(template.callback))throw new Error('Unsupported callback:'+(template?.callback||node.args[0]));
        sprite(template,node);advance(node);return true;
      }
      if(op==='createvisualtask'){assignArgs(node,2);task(node.args[0]);advance(node);return true;}
      if(op==='createsoundtask'){
        if(!SOUND_TASKS.has(node.args[0]))throw new Error('Unsupported sound task:'+node.args[0]);
        assignArgs(node,1);
        if(node.args[0]==='SoundTask_FireBlast'){
          const first=args[0],last=args[1],target=adjustSoundPan(63);
          let phase=0,age=0,timer=10,pan=adjustSoundPan(-64);
          const step=panIncrement(pan,target,2);
          const job=addJob(()=>{if(phase===0){if(++age===111){phase=1;timer=5;age=0;}else{if(++timer===11){timer=0;adapter.sound?.('playsewithpan',[first,pan]);}pan=clamp(pan+step,-64,63);}}
            else if(++timer===6){timer=0;adapter.sound?.('playsewithpan',[last,adjustSoundPan(63)]);if(++age===2)job.dead=true;}},'sound');advance(node);return true;
        }
        const [song,sourcePan,targetPan,increment,count,panDelay,soundDelay]=args;
        const from=adjustSoundPan(sourcePan),to=adjustSoundPan(targetPan);
        const step=panIncrement(from,to,increment);
        let pan=from,left=count,panTimer=0,soundTimer=soundDelay;
        const job=addJob(()=>{
          if(soundTimer++===soundDelay){soundTimer=0;adapter.sound?.('playsewithpan',[song,pan]);if(--left===0){job.dead=true;return;}}
          if(panTimer++===panDelay){panTimer=0;pan=clamp(pan+step,-64,63);}
        },'sound');job.step();advance(node);return true;
      }
      if(op==='waitforvisualfinish'){if(jobs.some(x=>!x.dead&&x.kind==='visual')||sprites.some(x=>!x.dead&&!x.detached))return false;advance(node);return true;}
      if(op==='end'){
        if(jobs.some(x=>!x.dead&&['visual','sound','trace'].includes(x.kind))||sprites.some(x=>!x.dead)){soundWaitFrames=0;return false;}
        if(adapter.soundActive?.()){
          if(++soundWaitFrames<=90)return false;
          adapter.stopSound?.();
        }
        done=true;return false;
      }
      if(op==='waitsound'){
        if(jobs.some(x=>!x.dead&&x.kind==='sound')){soundWaitFrames=0;return false;}
        if(adapter.soundActive?.()){
          if(++soundWaitFrames>90){adapter.stopSound?.();soundWaitFrames=0;}
          return false;
        }
        soundWaitFrames=0;advance(node);return true;
      }
      if(op==='waitbgfadein'||op==='waitbgfadeout'){
        if((op==='waitbgfadein'?backgroundFadeState!==0:backgroundFadeState!==2)||adapter.backgroundBusy?.(op))return false;advance(node);return true;
      }
      if(LAYERS.has(op)){adapter.layer?.(op,node.values,node.args);advance(node);return true;}
      if(AUDIO.has(op)){
        unsupported.add('original-audio-not-ported');
        if(op==='panse'||op==='panse_adjustnone'||op==='panse_adjustall')soundPanSweep(node,op);
        else if(op==='setpan')adapter.sound?.('setpan',[adjustSoundPan(value(node,0))]);
        else if(op==='playse')adapter.sound?.('playse',[node.args[0]]);
        else if(op==='playsewithpan')adapter.sound?.(op,[node.args[0],adjustSoundPan(value(node,1))]);
        else if(op==='waitplaysewithpan'){
          // Despite its name this starts an async SOUND task. It does not
          // block source-script execution; only waitsound/end gate on it.
          let left=value(node,2);
          const song=node.args[0],pan=adjustSoundPan(value(node,1));
          const job=addJob(()=>{if(left--<=0){adapter.sound?.('playsewithpan',[song,pan]);job.dead=true;}},'sound');
        }
        else if(op==='loopsewithpan'){
          const song=node.args[0],pan=adjustSoundPan(value(node,1));
          let timer=value(node,2),left=value(node,3);const delay=timer;
          const job=addJob(()=>{if(timer++>=delay){timer=0;adapter.sound?.('playsewithpan',[song,pan]);if(--left===0)job.dead=true;}},'sound');
          job.step();
        }
        advance(node);return true;
      }
      if(op==='nop'||op==='nop2'){throw new Error('Source NOP does not advance its pointer');}
      throw new Error('Unsupported command:'+op);
    }
    function finish() {
      cryVoice=null;adapter.stopCry?.({cancel:!done});
      for(const item of sprites)if(!item.dead){item.dead=true;adapter.destroySprite?.(item);}
      for(const item of jobs)item.dead=true;
      cloneHandles.forEach(handle=>adapter.destroyClone?.(handle));cloneHandles.clear();
      sprites.length=0;jobs.length=0;
      for(const tag of loaded)adapter.unloadAsset?.(tag);
      loaded.clear();paletteStates.clear();normalFade=null;backgroundFadeState=0;backgroundId=null;battlers.forEach((_,id)=>offset(id,0,0));adapter.wave?.({clear:true});adapter.backgroundFade?.(0);adapter.cleanup?.();
    }
    return {
      step({render=true}={}){
        if(done||canceled||failure)return false;
        try{
          adapter.tickCry?.(frame);
          adapter.tickSound?.(frame);
          if(frame>=maxFrames)throw new Error('Source frame budget exceeded');
          for(const item of [...jobs,...sprites])if(!item.dead)item.step();
          for(let i=jobs.length-1;i>=0;i--)if(jobs[i].dead)jobs.splice(i,1);
          for(let i=sprites.length-1;i>=0;i--)if(sprites[i].dead)sprites.splice(i,1);
          if(waitCounter!==null){if(waitCounter<=0)waitCounter=null;else waitCounter--;}
          else for(let budget=0;budget<2048;budget++){
            const node=nodes.get(pc);if(!node)throw new Error('Missing source node:'+pc);
            if(!execute(node))break;
            if(budget===2047)throw new Error('Source instruction budget exceeded');
          }
          updateNormalFade();
          if(render)adapter.render?.(sprites,offsets);
          frame++;
          if(done)finish();
        }catch(error){failure=error.message;unsupported.add(error.message);finish();}
        return !done&&!canceled&&!failure;
      },
      cancel(){if(!canceled&&!done){canceled=true;finish();}},
      get defenderOffset(){return offsets[1];},
      get state(){return {frame,pc,args:Array.from(args),done,canceled,failure,visualCount:jobs.filter(x=>x.kind==='visual').length+sprites.length,loaded:[...loaded],unsupported:[...unsupported],trace:trace.slice(),offsets:offsets.map(x=>({...x})),palettes:[...paletteStates.values()],background:{id:backgroundId,fadeState:backgroundFadeState,...backgroundOffset}};}
    };
  }

  function decodeTiles(asset) {
    const raw=atob(asset.tiles4bpp), pixels=new Uint8Array(raw.length*2);
    for(let i=0;i<raw.length;i++){const byte=raw.charCodeAt(i);pixels[i*2]=byte&15;pixels[i*2+1]=byte>>4;}
    return pixels;
  }

  // OBJ 1D mapping: tile offset is measured in 8x8 tiles, not PNG rectangles.
  function framePixels(asset,width,height,tileOffset,blend=null) {
    const tiles=decodeTiles(asset),out=new Uint8ClampedArray(width*height*4);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const tile=tileOffset+(y>>3)*(width>>3)+(x>>3),index=tiles[tile*64+(y&7)*8+(x&7)];
      if(index===undefined)throw new Error('Source OAM reads beyond imported tiles');
      if(index===0)continue;
      let rgb=asset.palette[index];if(!rgb)throw new Error('Source palette index missing');
      if(blend)rgb=rgb.map((channel,i)=>{const original=Math.round(channel*31/255),target=(blend.color>>(i*5))&31;return Math.floor((original+((target-original)*blend.amount>>4))*255/31);});
      const p=(y*width+x)*4;out[p]=rgb[0];out[p+1]=rgb[1];out[p+2]=rgb[2];out[p+3]=255;
    }
    return out;
  }

  function backgroundPixels(asset){
    const tiles=decodeTiles(asset),raw=atob(asset.tilemap16),entries=[];
    for(let i=0;i<raw.length;i+=2)entries.push(raw.charCodeAt(i)|raw.charCodeAt(i+1)<<8);
    const width=asset.screenblocks>1?512:256,height=asset.screenblocks>2?512:256,out=new Uint8ClampedArray(width*height*4);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const tx=x>>3,ty=y>>3,screen=(ty>>5)*(width>>8)+(tx>>5),entry=entries[screen*1024+(ty&31)*32+(tx&31)]??0;
      const sx=entry&1024?7-(x&7):x&7,sy=entry&2048?7-(y&7):y&7;
      const index=tiles[(entry&1023)*64+sy*8+sx];if(index===undefined)throw new Error('Source BG tilemap reads beyond tiles');
      if(index===0&&asset.transparentZero)continue;
      const rgb=asset.palette[index];if(!rgb)throw new Error('Source BG palette missing');
      const p=(y*width+x)*4;out[p]=rgb[0];out[p+1]=rgb[1];out[p+2]=rgb[2];out[p+3]=255;
    }
    return {width,height,pixels:out};
  }

  function sortSpritesForCanvas(sprites){
    const ordered=[...sprites].sort((a,b)=>b.subpriority-a.subpriority||a.id-b.id);
    // Source OAM uses screen Y only after priority/subpriority ties. Reorder
    // only identical templates, whose OAM size and center offset also match.
    for(let start=0;start<ordered.length;){
      let end=start+1;
      while(end<ordered.length&&ordered[end].subpriority===ordered[start].subpriority)end++;
      const positions=new Map();
      for(let index=start;index<end;index++){
        const sprite=ordered[index],template=sprite.template;
        if(!template?.oam||!Number.isFinite(template.width)||!Number.isFinite(template.height))continue;
        const key=template;
        const byWho=positions.get(key)||new Map(),slots=byWho.get(sprite.who)||[];
        slots.push(index);byWho.set(sprite.who,slots);positions.set(key,byWho);
      }
      for(const byWho of positions.values())for(const slots of byWho.values()){
        if(slots.length<2)continue;
        const group=slots.map(index=>ordered[index]).sort((a,b)=>(a.y+a.y2)-(b.y+b.y2)||a.id-b.id);
        slots.forEach((index,offset)=>{ordered[index]=group[offset];});
      }
      start=end;
    }
    return ordered;
  }

  function browserAdapter(data,options) {
    const {stage,attacker,target,reducedMotion}=options;
    if(!stage?.appendChild)throw new Error('Missing live battle stage');
    const doc=stage.ownerDocument||document, canvas=doc.createElement('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)throw new Error('Canvas 2D unavailable');
    const rect=stage.getBoundingClientRect(),width=rect.width||stage.clientWidth||240,height=rect.height||stage.clientHeight||160;
    canvas.width=Math.ceil(width);canvas.height=Math.ceil(height);
    canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:32';
    const layerRoot=stage.querySelector?.('.battle-camera-world')||stage;
    canvas.dataset.frlgSourceAnimation='true';layerRoot.appendChild(canvas);
    let windowCanvas=null,windowContext=null,hardwareBrightness=0,spotlight=false;
    function ensureWindow(){
      if(windowCanvas)return;
      windowCanvas=doc.createElement('canvas');windowCanvas.width=canvas.width;windowCanvas.height=canvas.height;
      windowCanvas.style.cssText=canvas.style.cssText;windowCanvas.style.zIndex='33';windowCanvas.dataset.frlgSourceWindow='true';layerRoot.appendChild(windowCanvas);
      windowContext=windowCanvas.getContext('2d');
    }
    const bgCanvas=doc.createElement('canvas'),fade=doc.createElement('div');bgCanvas.width=240;bgCanvas.height=160;
    bgCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated;z-index:1;display:none';
    fade.style.cssText='position:absolute;inset:0;pointer-events:none;background:#000;opacity:0;z-index:2';
    bgCanvas.dataset.frlgSourceBackground='true';fade.dataset.frlgSourceFade='true';layerRoot.appendChild(bgCanvas);layerRoot.appendChild(fade);
    const bgContext=bgCanvas.getContext('2d');let currentBackground=null,bgImage=null,bgOffset={x:0,y:0},waveMode=null;
    function rebuildBackground(){
      if(!currentBackground){bgCanvas.style.display='none';bgImage=null;return;}
      const rendered=backgroundPixels(currentBackground),image=doc.createElement('canvas');image.width=rendered.width;image.height=rendered.height;
      const imageContext=image.getContext('2d'),pixels=imageContext.createImageData(image.width,image.height);pixels.data.set(rendered.pixels);imageContext.putImageData(pixels,0,0);bgImage=image;bgCanvas.style.display='block';
    }
    const anchors=[attacker,target,options.attackerPartner||options.context?.attackerPartner,options.targetPartner||options.context?.targetPartner], originals=anchors.map(row=>row?.element?{translate:row.element.style.translate,visibility:row.element.style.visibility,scale:row.element.style.scale,rotate:row.element.style.rotate,opacity:row.element.style.opacity,filter:row.element.style.filter}:null),cache=new Map(),paletteByTag=new Map(),rotatedPalettes=new Map(),clones=new Set();
    const grounded=stage.classList.contains('field-footing');
    const displayedOffsets=[];
    function moveBattler(element,x,y){
      if(grounded){
        element.style.setProperty('--frlg-dx',x+'px');
        element.style.setProperty('--frlg-dy',y+'px');
      }else element.style.translate=x+'px '+y+'px';
    }
    function scaleBattler(element,x,y){
      if(grounded){
        element.style.setProperty('--frlg-scale-x',x);
        element.style.setProperty('--frlg-scale-y',y);
      }else element.style.scale=x+' '+y;
    }
    const terrain=stage.querySelector?.('.battle-terrain'),terrainOriginal=terrain?{translate:terrain.style.translate,filter:terrain.style.filter}:null;
    const ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.cssText='position:absolute;pointer-events:none';layerRoot.appendChild(svg);
    const filtered=new Map(),inverted=new Set(),inversionOriginals=new Map(),paletteBackups=new Map();
    const grayscaleOriginals=new Map();
    const scanlines=new Map(),tintedPictures=new Map();
    function tintedPicture(id,element,config){
      if(config.tint===undefined)return element;
      const key=id+':'+config.tint+':'+config.amount;
      if(!tintedPictures.has(key)){
        const image=doc.createElement('canvas');image.width=element.naturalWidth;image.height=element.naturalHeight;
        const paint=image.getContext('2d');paint.drawImage(element,0,0);
        paint.globalCompositeOperation='source-atop';paint.globalAlpha=config.amount/16;
        const channels=[0,5,10].map(shift=>((config.tint>>shift)&31)*255/31);
        paint.fillStyle='rgb('+channels.join(',')+')';paint.fillRect(0,0,image.width,image.height);
        tintedPictures.set(key,image);
      }
      return tintedPictures.get(key);
    }

    const mosaicCanvas=doc.createElement('canvas'),mosaicContext=mosaicCanvas.getContext('2d');
    let dollCanvas=null;
    function dollImage(id){
      if(!dollCanvas){
        const asset=data.dollSprites[anchors[id]?.side==='player'?'back':'front'];
        dollCanvas=doc.createElement('canvas');dollCanvas.width=asset.width;dollCanvas.height=asset.height;
        const dollContext=dollCanvas.getContext('2d'),pixels=dollContext.createImageData(asset.width,asset.height);
        pixels.data.set(framePixels(asset,asset.width,asset.height,0));dollContext.putImageData(pixels,0,0);
      }
      return dollCanvas;
    }

    let maskState=null,maskCanvas=null,maskContext=null,maskPattern=null;
    let terrainShade=null;
    const grayscaleId='frlg-grayscale-'+Math.random().toString(36).slice(2);
    function grayscaleBattler(id,enabled){
      const element=anchors[id]?.element;
      if(!element)return;
      if(!enabled){
        if(grayscaleOriginals.has(element))element.style.filter=grayscaleOriginals.get(element);
        grayscaleOriginals.delete(element);
        return;
      }
      if(grayscaleOriginals.has(element))return;
      if(!svg.querySelector('[data-frlg-grayscale]')){
        const filter=doc.createElementNS(ns,'filter'),matrix=doc.createElementNS(ns,'feColorMatrix');
        filter.id=grayscaleId;
        filter.setAttribute('data-frlg-grayscale','');
        filter.setAttribute('color-interpolation-filters','sRGB');
        matrix.setAttribute('type','matrix');
        matrix.setAttribute('values','0.33333 0.33333 0.33333 0 0  0.33333 0.33333 0.33333 0 0  0.33333 0.33333 0.33333 0 0  0 0 0 1 0');
        filter.appendChild(matrix);
        svg.appendChild(filter);
      }
      grayscaleOriginals.set(element,element.style.filter);
      element.style.filter=[element.style.filter,'url(#'+grayscaleId+')'].filter(Boolean).join(' ');
    }

    function colorFilter(element,amount,color){
      if(!element)return;
      let row=filtered.get(element);
      if(!row){const filter=doc.createElementNS(ns,'filter'),transfer=doc.createElementNS(ns,'feComponentTransfer'),id='frlg-palette-'+Math.random().toString(36).slice(2);filter.setAttribute('id',id);filter.setAttribute('color-interpolation-filters','sRGB');filter.appendChild(transfer);svg.appendChild(filter);row={id,channels:['R','G','B'].map(channel=>{const fn=doc.createElementNS(ns,'feFunc'+channel);fn.setAttribute('type','linear');transfer.appendChild(fn);return fn;}),original:element.style.filter};filtered.set(element,row);}
      const baseline=row.baseline||[[1,0],[1,0],[1,0]];
      row.faded=baseline.map(([slope,intercept],i)=>[slope*(1-amount/16),intercept*(1-amount/16)+((color>>(i*5))&31)/31*amount/16]);
      row.channels.forEach((fn,i)=>{fn.setAttribute('slope',String(row.faded[i][0]));fn.setAttribute('intercept',String(row.faded[i][1]));});
      element.style.filter=(row.original||'')+' url(#'+row.id+')'+(inverted.has(element)?' invert(1)':'');
    }
    let alpha=null,metal=null,metalTexture=null,metalBattler=null;
    let metalCanvas=null,metalContext=null;
    function prepareMetalBattler(gray,color){
      const element=attacker?.element;if(!element?.naturalWidth||!element.naturalHeight)return null;
      const image=doc.createElement('canvas');image.width=element.naturalWidth;image.height=element.naturalHeight;
      const imageContext=image.getContext('2d');imageContext.drawImage(element,0,0);
      if(gray||color!==null){const bytes=imageContext.getImageData(0,0,image.width,image.height);
        for(let i=0;i<bytes.data.length;i+=4){if(!bytes.data[i+3])continue;
          const channels=[bytes.data[i]>>3,bytes.data[i+1]>>3,bytes.data[i+2]>>3],average=Math.trunc((channels[0]+channels[1]+channels[2])/3);
          for(let channel=0;channel<3;channel++){const value=gray?average:channels[channel]+(((color>>(channel*5))&31)-channels[channel])*11/16;bytes.data[i+channel]=Math.trunc(value)*255/31;}
        }imageContext.putImageData(bytes,0,0);}
      return image;
    }
    const scaleX=width/240,scaleY=height/160;
    const waterJet=options.moveId==='hydropump';
    const waterOrb=data.templates.gHydroPumpOrbSpriteTemplate;
    const waterSplash=data.templates.gWaterHitSplatSpriteTemplate;
    let waterFrame=0;
    function drawWaterJet(sprites){
      waterFrame++;
      let front=0, back=1, emitting=false, splashing=false;
      for(const sprite of sprites){
        if(sprite.hidden||sprite.dead)continue;
        if(sprite.template===waterSplash)splashing=true;
        if(sprite.template!==waterOrb)continue;
        emitting=true;
        front=Math.max(front,sprite.jetProgress);
        back=Math.min(back,sprite.jetProgress);
      }
      if(!emitting&&!splashing)return;
      const points=options.waterJetAnchors?.();
      const start=points?{x:points[0].x*width,y:points[0].y*height}:anchor(0);
      const end=points?{x:points[1].x*width,y:points[1].y*height}:anchor(1);
      const dx=end.x-start.x,dy=end.y-start.y,distance=Math.hypot(dx,dy);
      if(distance<1)return;
      const unit=clamp(Math.min(width/900,height/520),.52,1.8);
      const wave=waterFrame*.43;
      ctx.save();ctx.translate(start.x,start.y);ctx.rotate(Math.atan2(dy,dx));
      if(emitting){
        const tail=Math.max(0,back-.13)*distance;
        const tip=(splashing?1:front)*distance;
        const span=tip-tail;
        // The tight centre and irregular edges share one silhouette from mouth to impact.
        const edge=(x,side)=>{
          const t=x/distance;
          return side*unit*(3+7*t+(1.4+1.8*t)*Math.sin(t*26-wave+side))+
            unit*2.1*Math.sin(t*15-wave*.64)*t;
        };
        const ribbon=(upper,lower,color)=>{
          ctx.beginPath();
          for(let i=0;i<=30;i++){
            const x=tail+span*i/30,y=edge(x,-1)*upper;
            if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
          }
          for(let i=30;i>=0;i--){
            const x=tail+span*i/30;ctx.lineTo(x,edge(x,1)*lower);
          }
          ctx.closePath();ctx.fillStyle=color;ctx.fill();
        };
        ribbon(1,1,'#1689b9');ribbon(.86,.57,'#55d3ed');ribbon(.47,.21,'#d9ffff');
        ctx.save();ctx.beginPath();ctx.rect(tail,-24*unit,span,48*unit);ctx.clip();
        for(let i=0;i<9;i++){
          const t=((i/9+waterFrame*.022)%1),x=t*distance,y=edge(x,i%2?1:-1)*1.22;
          ctx.beginPath();ctx.moveTo(x-24*unit,y);ctx.quadraticCurveTo(x-4*unit,y-1.8*unit,x+5*unit,y);
          ctx.lineTo(x-2*unit,y+unit);ctx.fillStyle=i%2?'#93e6fa':'#edffff';ctx.fill();
        }
        ctx.restore();
      }
      if(splashing){
        ctx.translate(distance,0);ctx.scale(unit,unit);
        for(let i=0;i<8;i++){
          const phase=(waterFrame*.067+i*.27)%1,angle=-2.25+i*.64;
          const radius=5+phase*(i%2?24:34),length=3+7*Math.sin(phase*Math.PI);
          ctx.save();ctx.rotate(angle);ctx.translate(radius,0);ctx.globalAlpha=1-phase*.85;
          ctx.fillStyle=i%3?'#bff6ff':'#57ceeb';ctx.beginPath();ctx.moveTo(-length,0);
          ctx.quadraticCurveTo(2,-3,3,0);ctx.quadraticCurveTo(2,3,-length,0);ctx.fill();ctx.restore();
        }
      }
      ctx.restore();
    }
    function anchor(id){const row=anchors[id]||anchors[0];return {x:Number.isFinite(row?.x)?row.x:(id===0?width*.26:width*.75),y:Number.isFinite(row?.y)?row.y:(id===0?height*.70:height*.33)};}
    return {
      spotlight(enabled){spotlight=enabled;},
      hardwareBrightness(amount){hardwareBrightness=amount;if(amount)ensureWindow();},
      paletteBuffer(op,who,slot){
        if(op==='allocate'||op==='free'){paletteBackups.clear();return;}
        const elements=who===0?[terrain,bgCanvas]:[anchors[who===1?0:1]?.element];
        if(op==='backup')paletteBackups.set(slot,elements.map(element=>filtered.get(element)?.baseline?.map(row=>row.slice())||[[1,0],[1,0],[1,0]]));
        else elements.forEach((element,index)=>{
          if(!element)return;
          let row=filtered.get(element);if(!row){colorFilter(element,0,0);row=filtered.get(element);}
          row.baseline=(op==='restore'?paletteBackups.get(slot)?.[index]:row.faded)?.map(channel=>channel.slice())||[[1,0],[1,0],[1,0]];
        });
      },
      metalShine(state){
        if(!metalCanvas){metalCanvas=doc.createElement('canvas');metalCanvas.width=canvas.width;metalCanvas.height=canvas.height;metalContext=metalCanvas.getContext('2d');if(!metalContext)throw new Error('Source mask Canvas 2D unavailable');}
        metal={...(metal||{}),...state};
        if(state.asset){const pixels=backgroundPixels(state.asset);metalTexture=doc.createElement('canvas');metalTexture.width=pixels.width;metalTexture.height=pixels.height;
          const textureContext=metalTexture.getContext('2d'),image=textureContext.createImageData(pixels.width,pixels.height);image.data.set(pixels.pixels);textureContext.putImageData(image,0,0);}
        if(state.gray!==undefined||state.color!==undefined)metalBattler=prepareMetalBattler(Boolean(metal.gray),metal.color??null);
      },
      invert({background,battlers:ids}){
        const elements=[...ids.map(id=>anchors[id]?.element),...(background?[terrain,bgCanvas]:[])].filter(Boolean);
        for(const element of elements){if(!inversionOriginals.has(element))inversionOriginals.set(element,element.style.filter);
          if(inverted.has(element))inverted.delete(element);else inverted.add(element);
          const row=filtered.get(element),base=row?(row.original||'')+' url(#'+row.id+')':inversionOriginals.get(element)||'';
          element.style.filter=base+(inverted.has(element)?' invert(1)':'');}
      },
      offset(id,offset,recoilOrigin){
        const element=anchors[id]?.element;if(!element||reducedMotion)return;
        let x=offset.x*scaleX,y=offset.y*scaleY;
        if(recoilOrigin && (id===1||id===3)){
          const ox=recoilOrigin.x*scaleX,oy=recoilOrigin.y*scaleY;
          x=ox+clamp(x-ox,-2,2);y=oy+clamp(y-oy,-1,1);
        }
        displayedOffsets[id]={x:x/scaleX,y:y/scaleY};
        moveBattler(element,x,y);
      },
      battlerScanlines(id,config){
        const element=anchors[id]?.element;
        if(!element?.naturalWidth||!element?.naturalHeight)return;
        if(config===null){
          const saved=scanlines.get(id);if(saved){element.style.opacity=saved.opacity;scanlines.delete(id);}
          return;
        }
        if(!scanlines.has(id))scanlines.set(id,{opacity:element.style.opacity});
        const row=scanlines.get(id);row.config=config;element.style.opacity=config.overlay?row.opacity:'0';
      },
      battlerMask(state){
        if(!state){maskState=null;maskPattern=null;return;}
        if(state.asset){
          if(!maskCanvas){
            maskCanvas=doc.createElement('canvas');maskCanvas.width=canvas.width;maskCanvas.height=canvas.height;
            maskContext=maskCanvas.getContext('2d');
          }
          const {width,height,pixels}=backgroundPixels(state.asset);
          const texture=doc.createElement('canvas');texture.width=width;texture.height=height;
          const textureContext=texture.getContext('2d'),image=textureContext.createImageData(width,height);
          image.data.set(pixels);textureContext.putImageData(image,0,0);
          maskPattern=maskContext.createPattern(texture,'repeat');
        }
        maskState={...(maskState||{}),...state};
      },
      terrainRect(left,right,top,bottom){
        if(left===null){terrainShade?.remove();terrainShade=null;return;}
        if(!terrainShade){
          terrainShade=doc.createElement('div');terrainShade.dataset.frlgSourceWindow='true';
          terrainShade.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:1;background:#000';layerRoot.appendChild(terrainShade);
        }
        terrainShade.style.clipPath=`inset(${top/1.6}% ${100-right/2.4}% ${100-bottom/1.6}% ${left/2.4}%)`;
      },
      terrainWindow(left,right){
        if(left===null){terrainShade?.remove();terrainShade=null;return;}
        if(!terrainShade){
          terrainShade=doc.createElement('div');terrainShade.dataset.frlgSourceWindow='true';
          terrainShade.style.cssText='position:absolute;inset:0;pointer-events:none;z-index:3';layerRoot.appendChild(terrainShade);
        }
        const a=left/2.4,b=right/2.4;
        terrainShade.style.background=`linear-gradient(90deg,#000 ${a}%,transparent ${a}%,transparent ${b}%,#000 ${b}%)`;
      },
      terrainOffset(x,y=0){if(terrain&&!reducedMotion)terrain.style.translate=`${x*scaleX}px ${y*scaleY}px`;},
      background(id,asset){currentBackground=asset?{...asset,palette:asset.palette.map(rgb=>rgb.slice())}:null;rebuildBackground();},
      wave(state){
        if(state.clear){if(waveMode?.ownPalette)bgCanvas.style.filter=waveMode.priorFilter;waveMode=null;currentBackground=null;bgImage=null;bgCanvas.style.display='none';bgCanvas.style.zIndex='1';return;}
        if(state.asset){currentBackground={...state.asset,palette:state.asset.palette.map(rgb=>rgb.slice())};rebuildBackground();bgCanvas.style.zIndex=state.behind?'1':'4';}
        waveMode={...(waveMode||{}),...state};
        if(state.ownPalette){waveMode.priorFilter=bgCanvas.style.filter;bgCanvas.style.filter='';}
        bgOffset={x:state.x,y:state.y};
      },
      blendWavePalette(amount,color){
        if(!currentBackground||!waveMode?.asset)return;
        currentBackground.palette=waveMode.asset.palette.map(rgb=>rgb.map((channel,index)=>{
          const from=channel>>3,to=(color>>(index*5))&31;
          return (from+(((to-from)*amount)>>4))*255/31;
        }));
        rebuildBackground();
      },
      backgroundOffset(offset){bgOffset={...offset};},
      backgroundFade(amount){fade.style.opacity=String(clamp(amount/16,0,1));},
      rotateBackgroundPalette(start,end,direction){if(currentBackground){const colors=currentBackground.palette.slice(start,end+1);if(direction>0)colors.push(colors.shift());else colors.unshift(colors.pop());currentBackground.palette.splice(start,colors.length,...colors);rebuildBackground();}},
      cloneBattler(id,{shade,color,blend,rolePlay}={}){
        const element=anchors[id]?.element;if(!element||reducedMotion)return null;
        const clone=element.cloneNode(true);clone.removeAttribute('id');clone.querySelectorAll?.('[id]').forEach(node=>node.removeAttribute('id'));
        const double=element.classList.contains('double-active-sprite');
        const parent=double?element.offsetParent||layerRoot:layerRoot;
        if(double){
          clone.style.position='absolute';clone.style.left=element.offsetLeft+'px';clone.style.top=element.offsetTop+'px';
          clone.style.width=element.offsetWidth+'px';clone.style.height=element.offsetHeight+'px';clone.style.margin='0';
        }
        if(rolePlay){
          const image=options.rolePlayImage||target?.element;
          if(image?.currentSrc||image?.src)clone.src=image.currentSrc||image.src;
          clone.style.filter='brightness(0) invert(1)';
        }
        if(Number.isFinite(shade))clone.style.filter=(clone.style.filter?clone.style.filter+' ':'')+'brightness('+(1-shade)+')';
        if(Number.isFinite(color)&&Number.isFinite(blend))colorFilter(clone,blend,color);
        clone.style.pointerEvents='none';clone.style.opacity=String(alpha??.5);clone.setAttribute('aria-hidden','true');clone.dataset.frlgTrace='true';parent.appendChild(clone);clones.add(clone);return clone;
      },
      moveClone(clone,x,y,opacity){if(clone){moveBattler(clone,x*scaleX,y*scaleY);if(opacity!==undefined)clone.style.opacity=String(opacity);}},
      affineClone(clone,sx,sy){if(clone)scaleBattler(clone,256/sx,256/sy);},
      destroyClone(clone){if(clone){clone.remove();clones.delete(clone);filtered.delete(clone);}},
      battlerOpacity(id,opacity){const element=anchors[id]?.element;if(element)element.style.opacity=opacity===null?originals[id].opacity:String(opacity);},
      grayscaleBattler,
      affineBattler(id,state){const element=anchors[id]?.element;if(element&&!reducedMotion){scaleBattler(element,256/state.sx,256/state.sy);element.style.rotate=`${-state.rotation*360/65536}deg`;}},
      palette({selector,amount,color}){
        if(typeof selector==='object'&&selector.tag){paletteByTag.set(selector.tag,{amount,color});cache.clear();return;}
        let ids=[],background=false;
        if(typeof selector==='number'){
          ids=[0,1,2,3].filter(id=>selector&(1<<(id+1)));background=!!(selector&1);
          for(const [bit,side,right] of [[7,'player',false],[8,'player',true],[9,'foe',false],[10,'foe',true]])if(selector&(1<<bit)){const id=anchors.findIndex(row=>row?.side===side&&!!row?.right===right);if(id>=0)ids.push(id);}
        }else{ids=selector.battlers||[];background=selector.background;}
        ids.forEach(id=>colorFilter(anchors[id]?.element,amount,color));if(background){colorFilter(terrain,amount,color);if(!waveMode?.ownPalette)colorFilter(bgCanvas,amount,color);}
      },
      spritePalette(tag,{grayscale,copy}){
        const base=rotatedPalettes.get(tag)||data.assets[tag]?.palette?.map(rgb=>rgb.slice());
        if(!base)throw new Error('Missing source sprite palette:'+tag);
        if(grayscale)for(let index=0;index<base.length;index++){
          const gray=Math.trunc(base[index].reduce((sum,channel)=>sum+(channel>>3),0)/3)*255/31;
          base[index]=[gray,gray,gray];
        }
        if(copy){const [to,from,count]=copy;base.splice(to,count,...base.slice(from,from+count));}
        rotatedPalettes.set(tag,base);cache.clear();
      },
      rotatePalette(tag,start,end,direction){
        const base=rotatedPalettes.get(tag)||data.assets[tag]?.palette?.map(rgb=>rgb.slice());if(!base)throw new Error('Missing rotating source palette:'+tag);
        const colors=base.slice(start,end+1);if(direction>0)colors.push(colors.shift());else colors.unshift(colors.pop());
        base.splice(start,colors.length,...colors);rotatedPalettes.set(tag,base);cache.clear();
      },
      layer(op,values){
        if(op==='setalpha')alpha=clamp((values[0]??16)/16,0,1);
        if(op==='blendoff')alpha=null;
        if(op==='invisible'||op==='visible'){const element=anchors[values[0]]?.element;if(element)element.style.visibility=op==='invisible'?'hidden':originals[values[0]]?.visibility||'';}
      },
      render(sprites,offsets){
        ctx.clearRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;
        if(windowContext){windowContext.clearRect(0,0,windowCanvas.width,windowCanvas.height);windowContext.imageSmoothingEnabled=false;}
        if(hardwareBrightness){windowContext.save();windowContext.globalAlpha=hardwareBrightness/16;windowContext.fillStyle='#000';windowContext.fillRect(0,0,width,(spotlight?120:160)*scaleY);windowContext.restore();}
        if(bgImage){
          bgContext.clearRect(0,0,240,160);bgContext.imageSmoothingEnabled=false;
          const x=((bgOffset.x%bgImage.width)+bgImage.width)%bgImage.width,y=((bgOffset.y%bgImage.height)+bgImage.height)%bgImage.height;
          if(waveMode){bgContext.save();bgContext.beginPath();bgContext.rect(0,waveMode.top,240,Math.max(0,waveMode.bottom-waveMode.top));bgContext.clip();bgContext.globalAlpha=clamp(waveMode.coefficient/16,0,1);}
          for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++)bgContext.drawImage(bgImage,col*bgImage.width-x,row*bgImage.height-y);
          if(waveMode)bgContext.restore();
        }
        if(metal&&metalBattler&&attacker?.element){
          const bounds=attacker.element.getBoundingClientRect(),stageBounds=layerRoot.getBoundingClientRect();
          const zoomX=stageBounds.width/(layerRoot.clientWidth||width),zoomY=stageBounds.height/(layerRoot.clientHeight||height);
          const ratio=Math.min(bounds.width/zoomX/metalBattler.width,bounds.height/zoomY/metalBattler.height);
          const bw=metalBattler.width*ratio,bh=metalBattler.height*ratio;
          const x=(bounds.left-stageBounds.left)/zoomX+(bounds.width/zoomX-bw)/2,y=(bounds.top-stageBounds.top)/zoomY+(bounds.height/zoomY-bh);
          metalContext.clearRect(0,0,metalCanvas.width,metalCanvas.height);metalContext.imageSmoothingEnabled=false;metalContext.globalCompositeOperation='source-over';metalContext.globalAlpha=1;
          metalContext.drawImage(metalBattler,x,y,bw,bh);
          if(metal.active&&metalTexture){metalContext.globalCompositeOperation='source-atop';metalContext.globalAlpha=.5;
            for(let row=-1;row<2;row++)for(let col=-1;col<2;col++)metalContext.drawImage(metalTexture,(col*metalTexture.width-metal.x)*scaleX,(row*metalTexture.height-metal.y)*scaleY,metalTexture.width*scaleX,metalTexture.height*scaleY);
            metalContext.globalCompositeOperation='source-over';metalContext.globalAlpha=1;}
          if(metal.active||metal.gray)ctx.drawImage(metalCanvas,0,0);
        }
        if(maskState&&maskPattern&&maskState.coefficient>0){
          maskContext.clearRect(0,0,maskCanvas.width,maskCanvas.height);maskContext.imageSmoothingEnabled=false;
          const stageBounds=layerRoot.getBoundingClientRect(),zoomX=stageBounds.width/(layerRoot.clientWidth||width),zoomY=stageBounds.height/(layerRoot.clientHeight||height);
          for(const id of maskState.ids){
            const element=anchors[id]?.element;
            if(!element?.naturalWidth||!element.naturalHeight||element.hidden)continue;
            const bounds=element.getBoundingClientRect();
            const ratio=Math.min(bounds.width/zoomX/element.naturalWidth,bounds.height/zoomY/element.naturalHeight);
            const w=element.naturalWidth*ratio,h=element.naturalHeight*ratio;
            maskContext.drawImage(element,(bounds.left-stageBounds.left)/zoomX+(bounds.width/zoomX-w)/2,
              (bounds.bottom-stageBounds.top)/zoomY-h,w,h);
          }
          maskPattern.setTransform(new DOMMatrix().translate(-(maskState.x||0)*scaleX,-maskState.y*scaleY).scale(scaleX,scaleY));
          maskContext.save();maskContext.globalCompositeOperation='source-in';maskContext.fillStyle=maskPattern;
          maskContext.fillRect(0,0,maskCanvas.width,maskCanvas.height);maskContext.restore();
          ctx.save();ctx.globalAlpha=maskState.coefficient/16;ctx.drawImage(maskCanvas,0,0);ctx.restore();
        }
        for(const [id,{config}] of scanlines){
          const element=anchors[id].element,bounds=element.getBoundingClientRect(),stageBounds=layerRoot.getBoundingClientRect();
          const zoomX=stageBounds.width/(layerRoot.clientWidth||width),zoomY=stageBounds.height/(layerRoot.clientHeight||height);
          const ratio=Math.min(bounds.width/zoomX/element.naturalWidth,bounds.height/zoomY/element.naturalHeight);
          const w=element.naturalWidth*ratio,h=element.naturalHeight*ratio;
          const x=(bounds.left-stageBounds.left)/zoomX+(bounds.width/zoomX-w)/2;
          const y=(bounds.top-stageBounds.top)/zoomY+bounds.height/zoomY-h;
          if(config.verticalRows){
            const image=tintedPicture(id,element,config);
            ctx.save();ctx.globalAlpha=config.opacity;
            if(config.clipX){
              const [left,right]=config.clipX;
              ctx.beginPath();ctx.rect(left*scaleX,0,(right-left)*scaleX,height);ctx.clip();
            }
            const [start,end]=config.range||[Math.max(0,Math.floor(y/scaleY)),Math.min(160,Math.ceil((y+h)/scaleY))];
            for(let line=start;line<end;line++){
              const index=line-config.top;
              const row=Math.floor(((line+(config.verticalRows[index]||0))*scaleY-y)/ratio);
              if(row>=0&&row<element.naturalHeight)ctx.drawImage(image,0,row,element.naturalWidth,1,
                x+(config.rows?.[index]||0)*scaleX,line*scaleY,w,Math.ceil(scaleY));
            }
            ctx.restore();
          }else if(config.doll){
            const image=dollImage(id);
            ctx.drawImage(image,x+w/2-image.width*scaleX/2,y+h/2-image.height*scaleY/2+config.vertical*scaleY,image.width*scaleX,image.height*scaleY);
          }else if(config.mosaic){
            const replacement=config.transform&&(options.transformImage||target?.element);
            const image=replacement?.naturalWidth?replacement:element;
            const imageRatio=Math.min(bounds.width/zoomX/image.naturalWidth,bounds.height/zoomY/image.naturalHeight);
            const iw=image.naturalWidth*imageRatio,ih=image.naturalHeight*imageRatio;
            const ix=x+w/2-iw/2,iy=y+h-ih;
            if(config.mosaic===1||!mosaicContext)ctx.drawImage(image,ix,iy,iw,ih);
            else{
              mosaicCanvas.width=Math.max(1,Math.ceil(iw/scaleX/config.mosaic));
              mosaicCanvas.height=Math.max(1,Math.ceil(ih/scaleY/config.mosaic));
              mosaicContext.imageSmoothingEnabled=false;
              mosaicContext.drawImage(image,0,0,mosaicCanvas.width,mosaicCanvas.height);
              ctx.drawImage(mosaicCanvas,ix,iy,iw,ih);
            }
          }else if(config.rows){
            const image=tintedPicture(id,element,config);
            ctx.save();ctx.globalAlpha=config.opacity??1;
            for(let row=0;row<element.naturalHeight;row++){
              const rowY=y+row*ratio,index=Math.floor(rowY/scaleY)-config.top;
              const shift=(config.rows[index]||0)*scaleX;
              ctx.drawImage(image,0,row,element.naturalWidth,1,x+shift,rowY,w,ratio);
            }
            ctx.restore();
          }else{
            ctx.save();ctx.beginPath();ctx.rect(0,0,width,config.bottom*scaleY);ctx.clip();
            ctx.drawImage(element,x,y+config.vertical*scaleY,w,h);ctx.restore();
          }
        }
        if(waterJet)drawWaterJet(sprites);
        for(const sprite of sortSpritesForCanvas(sprites)){
          if(waterJet&&(sprite.template===waterOrb||sprite.template===waterSplash))continue;
          if(sprite.hidden||sprite.dead)continue;
          const template=sprite.template,asset=data.assets[template.tileTag];if(!asset)continue;
          const frame=sprite.anim.state,affine=sprite.affine.state,tile=frame.tile+(sprite.tileBase||0),key=template.tileTag+':'+template.paletteTag+':'+template.width+':'+template.height+':'+tile+':'+(sprite.notePalette??'base')+':'+(sprite.noteBank??'base');
          if(!cache.has(key)){
            const tileCanvas=doc.createElement('canvas');tileCanvas.width=template.width;tileCanvas.height=template.height;
            const tileContext=tileCanvas.getContext('2d'),basePalette=data.musicNoteBanks?.[sprite.noteBank]||rotatedPalettes.get(template.paletteTag)||data.assets[template.paletteTag]?.palette||asset.palette,colors=MUSIC_NOTE_COLORS[sprite.notePalette],palette=colors?basePalette.map((rgb,index)=>colors[index-1]||rgb):basePalette,rgba=framePixels({...asset,palette},template.width,template.height,tile,paletteByTag.get(template.paletteTag));
            const image=tileContext.createImageData(template.width,template.height);image.data.set(rgba);tileContext.putImageData(image,0,0);cache.set(key,tileCanvas);
          }
          const point=sprite.who===-1?{x:0,y:0}:anchor(sprite.who),offset=displayedOffsets[sprite.who]||offsets[sprite.who]||{x:0,y:0};
          if(sprite.windowMask)ensureWindow();
          const paint=sprite.windowMask?windowContext:ctx;
          paint.save();paint.globalAlpha=sprite.windowMask?1:sprite.opacity??(template.semitransparent?(alpha??1):1);
          if(sprite.windowMask)paint.globalCompositeOperation='destination-out';
          paint.translate(point.x+(sprite.x+sprite.x2+offset.x)*scaleX,point.y+(sprite.y+sprite.y2+offset.y)*scaleY);
          paint.rotate(sprite.rotation??-affine.rotation*Math.PI/128);
          // ANIMCMD state stores visual scale; sprite.c ConvertScaleParam then
          // inverts it for OAM. Canvas consumes the visual scale directly.
          paint.scale(scaleX*(frame.hFlip||sprite.flipX?-1:1)*(sprite.matrixScale?256/sprite.matrixScale.sx:affine.sx/256),scaleY*(frame.vFlip||sprite.flipY?-1:1)*(sprite.matrixScale?256/sprite.matrixScale.sy:affine.sy/256));
          paint.drawImage(cache.get(key),-template.width/2,-template.height/2);paint.restore();
        }
      },
      cleanup(){canvas.remove();windowCanvas?.remove();if(windowCanvas){windowCanvas.width=0;windowCanvas.height=0;}bgCanvas.remove();fade.remove();svg.remove();terrainShade?.remove();terrainShade=null;scanlines.clear();tintedPictures.clear();maskState=null;maskPattern=null;if(maskCanvas){maskCanvas.width=0;maskCanvas.height=0;}clones.forEach(clone=>clone.remove());clones.clear();cache.clear();paletteByTag.clear();rotatedPalettes.clear();filtered.forEach((row,element)=>{element.style.filter=row.original;});filtered.clear();inversionOriginals.forEach((value,element)=>{element.style.filter=value;});inversionOriginals.clear();inverted.clear();grayscaleOriginals.clear();anchors.forEach((row,id)=>{if(row?.element&&originals[id]){if(grounded)for(const prop of ['--frlg-dx','--frlg-dy','--frlg-scale-x','--frlg-scale-y'])row.element.style.removeProperty(prop);row.element.style.filter=originals[id].filter;row.element.style.translate=originals[id].translate;row.element.style.visibility=originals[id].visibility;row.element.style.scale=originals[id].scale;row.element.style.rotate=originals[id].rotate;row.element.style.opacity=originals[id].opacity;}});if(terrain&&terrainOriginal){terrain.style.translate=terrainOriginal.translate;terrain.style.filter=terrainOriginal.filter;}canvas.width=0;canvas.height=0;bgCanvas.width=0;bgCanvas.height=0;bgImage=null;currentBackground=null;metal=null;metalTexture=null;metalBattler=null;if(metalCanvas){metalCanvas.width=0;metalCanvas.height=0;}metalCanvas=null;metalContext=null;}
    };
  }

  async function play(options={}) {
    if(options.reducedMotion)return {handled:false,exact:false,unsupported:['reduced-motion-use-existing-static-presentation']};
    let data;
    try{data=options.data||await load();}catch(error){return {handled:false,exact:false,unsupported:['data:'+error.message]};}
    if(options.signal?.aborted)return {handled:false,exact:false,canceled:true,unsupported:[]};
    const check=inspect(data,options.moveId,options.statusId);if(!check.handled)return {...check,move:undefined};
    const missingContext=check.requiredContext.filter(key=>key==='healing'?typeof options.context?.healing!=='boolean':
      key==='crySpecies'||key==='cryDisplaySpecies'?(!Number.isInteger(options.context?.[key])||!data.cries?.[options.context[key]]):
      key==='combo'?(!Number.isInteger(options.context?.combo)||options.context.combo<1||options.context.combo>5):
      key==='battleTerrain'?(!Number.isInteger(options.context?.battleTerrain)||options.context.battleTerrain<0||options.context.battleTerrain>9):
      key==='attackerHp'||key==='attackerMaxHp'?(!Number.isInteger(options.context?.[key])||options.context[key]<=0):
      key==='moveTurn'?!Number.isInteger(options.context?.[key]):!Number.isFinite(options.context?.[key]));
    if(missingContext.length)return {handled:false,exact:false,unsupported:missingContext.map(key=>'missing-authoritative-'+key)};
    // A source target animation cannot manufacture hit confirmation. The caller
    // retains its existing failure/miss presentation when impact is not authorized.
    // These source setup branches only animate the actor's confirmed charge.
    const chargeOnly=['solarbeam','fly','skullbash','razorwind','bide','dig','dive','bounce','skyattack'].includes(check.move.id)&&options.context?.charging===true&&options.context?.moveTurn===0;
    if(options.context?.allowImpact===false&&!chargeOnly)return {handled:false,exact:false,unsupported:['authoritative-impact-not-confirmed']};
    const stageRect=options.stage?.getBoundingClientRect?.(),stageWidth=stageRect?.width||240,stageHeight=stageRect?.height||160;
    const sourceBattler=row=>{
      if(!row)return row;
      const rect=row.element?.getBoundingClientRect?.();
      return {...row,sourceX:row.x*240/stageWidth,sourceY:row.y*160/stageHeight,
        sourceWidth:rect?.width?clamp(Math.round(rect.width*240/stageWidth),8,64):undefined,
        sourceHeight:rect?.height?clamp(Math.round(rect.height*160/stageHeight),8,64):undefined};
    };
    const context={...options.context,...(options.statusId?{statusAnimation:true}:{}),
      attacker:sourceBattler(options.attacker),target:sourceBattler(options.target),
      attackerPartner:sourceBattler(options.attackerPartner||options.context?.attackerPartner),targetPartner:sourceBattler(options.targetPartner||options.context?.targetPartner)};
    const speed=clamp(Number(options.speed)||1,.25,8);
    const audioLimitations=new Set();
    const deadline=AbortSignal.timeout(options.audioWaitMs??1800);
    const signal=options.signal?AbortSignal.any([options.signal,deadline]):deadline;
    async function prepareAudio(prepare,limitation,dispose){
      let onAbort;
      try{
        if(signal.aborted)throw signal.reason;
        const canceled=new Promise((_,reject)=>{
          onAbort=()=>reject(signal.reason);
          signal.addEventListener('abort',onAbort,{once:true});
        });
        const prepared=prepare().then(session=>{
          if(signal.aborted&&session){dispose(session);return null;}
          return session;
        });
        return await Promise.race([prepared,canceled]);
      }catch{audioLimitations.add(limitation);return null;}
      finally{if(onAbort)signal.removeEventListener('abort',onAbort);}
    }
    const species=check.requiredContext.filter(key=>key==='crySpecies'||key==='cryDisplaySpecies').map(key=>context[key]);
    const audioOptions={speed,muted:options.muted??false,signal};
    const [crySession,seSession]=await Promise.all([
      species.length?prepareAudio(()=>cryAudio.prepare({data,species,...audioOptions}),
        'source-cry-sample-playback-unavailable',session=>session.stop()):null,
      root.KantoFrlgSeAudio&&!options.adapter?prepareAudio(()=>root.KantoFrlgSeAudio.prepare({
        moveId:check.move.id,scoreIds:options.statusId?check.move.dependencies.sounds:undefined,...audioOptions
      }),'source-se-score-playback-unavailable',session=>session.dispose()):null,
    ]);
    if(options.signal?.aborted){
      crySession?.stop();seSession?.dispose();
      return {handled:false,exact:false,canceled:true,unsupported:[]};
    }
    let adapter;
    try{adapter=options.adapter||browserAdapter(data,options);}catch(error){crySession?.stop();seSession?.dispose();return {handled:false,exact:false,unsupported:['adapter:'+error.message]};}
    if(crySession){const original=adapter;adapter={...adapter,cry(event){original.cry?.(event);crySession.play(event);},tickCry(frame){original.tickCry?.(frame);crySession.tick();},stopCry(event){original.stopCry?.(event);if(event.cancel)crySession.stop();else crySession.finish();}};}
    if(seSession){
      const cleanup=adapter.cleanup;
      Object.assign(adapter,{
        sound(op,args){
          try{
            if(!seSession.sound(op,args))audioLimitations.add('source-se-score-not-prepared');
          }catch{
            audioLimitations.add('source-se-score-playback-unavailable');
            seSession.stop();
          }
        },
        tickSound:frame=>seSession.tick(frame),
        soundActive:()=>seSession.active(),
        stopSound:()=>seSession.stop(),
        cleanup(){seSession.dispose();cleanup?.();},
      });
    }
    try{options.onAudioReady?.(Boolean(crySession||seSession));}catch{/* Feedback cannot alter script execution. */}
    const entry=context.moveTurn===2&&check.move.followUp?check.move.followUp.entry:check.move.entry;
    const machine=createMachine({data,entry,context,adapter,maxFrames:options.maxFrames||3600});
    const scheduler=options.scheduler||{
      now:()=>performance.now(),request:callback=>requestAnimationFrame(callback),cancel:id=>cancelAnimationFrame(id)
    };
    const frameDuration=1000/60,stepBudget=options.adapter?120:12;
    // On touch displays keep all 60 Hz script and audio steps, paint at most every other frame.
    const compactMotion=!options.adapter&&globalThis.matchMedia?.('(pointer: coarse)')?.matches;
    let lastPaint=-Infinity;
    return await new Promise(resolve=>{
      let raf=null,last=scheduler.now(),accumulator=0,settled=false;
      const finish=()=>{
        if(settled)return;settled=true;if(raf!==null)scheduler.cancel(raf);options.signal?.removeEventListener('abort',abort);
        const state=machine.state;
        const unsupported=new Set([...check.limitations,...state.unsupported,...audioLimitations]);
        if(seSession&&!audioLimitations.size)unsupported.delete('original-audio-not-ported');
        if(seSession)unsupported.add('source-se-web-audio-adaptation-no-rom-comparison');
        resolve({handled:!state.failure,exact:false,canceled:state.canceled,frames:state.frame,sourceLabel:entry===check.move.followUp?.entry?check.move.followUp.sourceLabel:check.move.sourceLabel,
          unsupported:[...unsupported],failure:state.failure,trace:state.trace});
      };
      const abort=()=>{machine.cancel();finish();};options.signal?.addEventListener('abort',abort,{once:true});
      const tick=now=>{
        if(settled)return;
        if(options.signal?.aborted){abort();return;}
        // Keep every scripted step, but don't rush through seconds of offscreen
        // playback in a single paint when the tab resumes.
        accumulator+=Math.max(0,now-last)*speed;
        if(!options.adapter)accumulator=Math.min(accumulator,stepBudget*frameDuration);
        last=now;
        for(let step=0;step<stepBudget&&accumulator>=frameDuration;step++){
          accumulator-=frameDuration;
          // The canvas can only show the last simulated frame of this refresh.
          // Custom adapters still receive every frame for recording and inspection.
          const paintDue=!compactMotion||now-lastPaint>=frameDuration*2-1;
          const render=Boolean(options.adapter)||paintDue&&(accumulator<frameDuration||step===stepBudget-1);
          if(render)lastPaint=now;
          const active=machine.step({render});
          try{options.onDefenderMotion?.(machine.defenderOffset);options.onFrame?.(machine.state);}catch(error){machine.cancel();finish();return;}
          if(!active){finish();return;}
        }
        raf=scheduler.request(tick);
      };
      raf=scheduler.request(tick);
    });
  }

  function coverage(data){
    const moves=data.moves.map(move=>{const result=inspect(data,move.id);return {id:move.id,number:move.number,sourceLabel:move.sourceLabel,handled:result.handled,exact:false,unsupported:result.unsupported,limitations:result.limitations,requiredContext:result.requiredContext};});
    return {total:moves.length,handled:moves.filter(move=>move.handled).length,exact:0,moves,portedCallbacks:[...CALLBACKS],portedTasks:[...TASKS],portedSoundTasks:[...SOUND_TASKS]};
  }
  const api={play,load,inspect,coverage,createMachine,framePixels,backgroundPixels,animation,sortSpritesForCanvas,
    configure({data}={}){cachedData=data||null;pendingData=null;},
    capabilities:{hz:60,callbacks:[...CALLBACKS],tasks:[...TASKS],soundTasks:[...SOUND_TASKS],exactOriginalPlayback:false,
      missing:['original-audio-driver','gba-priority-and-scanline-hardware-emulation']}};
  root.KantoFrlgAnimation=api;
  if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
