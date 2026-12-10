'use strict';

const routes = {
  route1: ['短裤小子','路牌旁的冲刺','我吹口哨的时候，它可不会慢慢走过来。',19,'tackle tailwhip quickattack',16,'tackle sandattack gust'],
  route2: ['捕虫少年','脱壳之前','你猜先动的是吐丝的，还是等在后面的？',10,'stringshot tackle',13,'poisonsting stringshot'],
  route3: ['短裤小子','坡顶顺风','先用飞沙遮住视线，烈雀就敢贴近一点。',16,'sandattack gust tackle',21,'peck leer furyattack'],
  route4: ['登山男','落石之后','从山洞出来，最先要找回的是脚下的节奏。',74,'rockthrow defensecurl tackle',27,'sandattack scratch defensecurl'],
  route5: ['迷你裙','午睡轮班','胖丁一唱，走路草就该上工啦。',39,'sing pound disable',43,'absorb sweetscent acid'],
  route6: ['野餐少女','雨后野餐','脚边的水洼里也藏着搭档。',60,'bubble hypnosis watergun',270,'absorb astonish naturepower'],
  route7: ['香气姐姐','花圃轮值','先看脚下的种子，再看头顶那朵花。',187,'leechseed tackle synthesis',69,'vinewhip growth wrap'],
  route8: ['赌徒','猜拳摊','第一下我出快拳，你要不要接？',52,'fakeout bite growl',58,'bite ember roar'],
  route9: ['登山男','双层岩壁','别只盯着那条大蛇，小拳石也能卡住山口。',74,'rockthrow magnitude defensecurl',95,'bind rockthrow screech'],
  route10: ['工程师','蓄电站','雷电球先测速度，小磁怪再接上电路。',100,'spark screech tackle',81,'thundershock thunderwave sonicboom'],
  route11: ['工程师','交班铃','电灯闪过两次，接班的就知道该上了。',179,'thunderwave thundershock growl',309,'spark quickattack howl'],
  route12: ['垂钓者','浮标沉下去时','看起来平静的时候，鱼线往往已经绷紧了。',72,'supersonic acid constrict',118,'hornattack peck supersonic'],
  route13: ['养鸟人','长草上空','先用风探路，第二只才敢低飞。',17,'gust sandattack quickattack',277,'wingattack quickattack endeavor'],
  route14: ['养鸟人','窄路超车','两只都快，出手的习惯可不一样。',22,'aerialace pursuit leer',198,'pursuit nightshade peck'],
  route15: ['香气姐姐','午后花粉','给我一回合晴天，你就知道它晒太阳做什么了。',191,'sunnyday megadrain growth',44,'solarbeam acid sleeppowder'],
  route16: ['骑行者','刹车痕','别跟着烟走，先看看后面那家伙。',109,'smokescreen sludge selfdestruct',88,'pound sludgebomb disable'],
  route17: ['骑行者','自行车道冲线','我这队跑得快，长长的尾巴一甩就到了。',84,'pursuit triattack growl',264,'headbutt covet sandattack'],
  route18: ['养鸟人','逆风归巢','大嘴雀会追着背影跑，换人前看清楚。',22,'pursuit aerialace leer',227,'spikes peck swift'],
  route19: ['泳者','海面竞速','我把雨带过来，后半程交给它。',186,'raindance surf hypnosis',116,'watergun agility smokescreen'],
  route20: ['泳者','暗流双层','一只守水面，一只藏在浪底。',226,'surf protect confuseray',195,'earthquake yawn surf'],
  route21: ['垂钓者','落潮前收线','想用电招，要先猜我什么时候换沼王。',119,'waterfall supersonic hornattack',195,'yawn mudshot surf'],
  route22: ['短裤小子','路口约跑','别小看最后那一记电光一闪。',19,'quickattack tackle tailwhip',56,'scratch lowkick leer'],
  route23: ['精英训练家','徽章关口','我不拦路。你要是愿意，我们拿真本事过一招。',214,'brickbreak rockslide endure',310,'thunderbolt crunch protect'],
  route24: ['捕虫少年','桥头接棒','在桥上，吐丝慢一拍也会被追上。',167,'stringshot poisonsting constrict',12,'confusion gust sleeppowder'],
  route25: ['野餐少女','海岬水花','我的小鸭子最喜欢下雨的时候出门。',54,'waterpulse disable confusion',183,'rollout watergun defensecurl']
};
const cave=['遗迹调查员','回声定位','先听到的叫声未必来自要出招的那只。',41,'supersonic bite astonish',74,'rockthrow magnitude defensecurl'];
const forest=['捕虫少年','林下换羽','它们不必飞得最快。能让你慢下来，就追得上。',13,'stringshot poisonsting',10,'tackle stringshot'];
const habitats={
  'viridian-forest':forest,'berry-forest':routes.route24,'pattern-bush':routes.route24,
  'seafoam':routes.route20,'power-plant':routes.route10,'victory-road':routes.route23,
  'pokemon-tower':['灵媒','塔上的铃音','听见歌声，别忘了看看还有几回合。',92,'hypnosis nightshade confuseray',200,'psywave protect perishsong'],
  'mt-ember':['登山男','火山脚的午后','天气要变了。留意那家伙背上的两座山。',218,'sunnyday ember yawn',322,'magnitude ember protect'],
  'diglett-cave':['挖洞小子','松土下面','这条路的麻烦，有时候会从脚下钻出来。',50,'dig scratch mudslap',27,'sandattack defensecurl scratch']
};
const coast=routes.route20, town=['宝可梦爱好者','街角练习','一只有办法把你催眠，另一只会等你醒来。',39,'sing pound defensecurl',161,'quickattack scratch defensecurl'];
const joy=['乔伊小姐','休息时间的练习','波克比今天很想活动一下。只要我们都记得及时停手，就来练一小会儿。',175,'growl charm metronome',113,'pound softboiled growl'];
const biker=['暴走族','熄火之后','车先停稳。看见瓦斯弹放烟，你还猜得到臭泥从哪边出来吗？',109,'smokescreen sludge tackle',88,'pound disable sludge'];
const sailor=['水手','靠岸后的练习','我让长翅鸥看看风向。浪头起来以后，腕力那边就站稳了。',278,'watergun wingattack supersonic',66,'karatechop leer focusenergy'];
const scientist=['理科男','实验记录','我想量一下小磁怪出招后，对面多久能恢复动作。',81,'thundershock thunderwave sonicboom',137,'psybeam conversion recover'];
const sideOpponents={
  route16:[biker],route17:[biker],
  vermilion:[
    sailor,['君莎小姐','巡逻间歇','卡蒂狗只听我的口令。要切磋的话，我们先找块不会挡路的地方。',58,'ember roar bite',228,'ember smog roar'],
  ],
  'sevii-one':[sailor],
  'power-plant':[scientist],
  saffron:[
    ['超能力者（男）','越过车站的杂音','先听清凯西的位置。它一动，站台的回声会变。',63,'teleport hiddenpower reflect',96,'hypnosis pound disable'],
    ['超能力者（女）','玻璃上的倒影','拉鲁拉丝感觉得到你是不是着急。你想先出手，还是等它抬头？',280,'confusion growl reflect',325,'psywave splash odorsleuth'],
    ['空手道王','道场脚步','站稳再挥拳。你若想学怎么换步，就和幕下力士过一轮。',296,'armthrust fakeout sandattack',66,'karatechop leer focusenergy'],
  ],
  'victory-road':[
    ['精英训练家（男）','交错掩护','我会先守住换位的机会，再找你阵容里最薄的一边。',227,'spikes peck swift',79,'confusion yawn watergun'],
    ['精英训练家（女）','雨后的试阵','我在练雨天的换人。先看莲帽小童怎么读天色吧。',271,'raindance absorb naturepower',170,'spark watergun thunderwave'],
  ],
};
const roles={'捕虫少年':forest,'登山男':routes.route4,'短裤小子':routes.route1,'迷你裙':routes.route5,'乔伊小姐':joy};
const advanced={
  捕虫少年:[[167,'stringshot poisonsting constrict'],[283,'bubble quickattack sweetscent']],
  登山男:[[304,'mudslap headbutt protect'],[299,'rockthrow thunderwave tackle']],
  短裤小子:[[263,'tackle sandattack growl'],[276,'peck quickattack focusenergy']],
  迷你裙:[[300,'tackle tailwhip sing'],[183,'watergun defensecurl rollout']],
  乔伊小姐:[[176,'wish encore ancientpower'],[242,'pound softboiled healbell']],
};
const advancedDifficulty=['hard','expert','hell','ai'];
const trained={
  捕虫少年:[[12,'confusion gust sleeppowder'],[15,'twineedle pursuit agility']],
  登山男:[[75,'rockthrow magnitude defensecurl'],[28,'slash sandattack swift']],
  短裤小子:[[20,'quickattack bite hyperfang'],[17,'gust sandattack quickattack']],
  迷你裙:[[40,'sing bodyslam disable'],[44,'absorb sleeppowder acid']],
  乔伊小姐:[[175,'growl charm metronome'],[242,'pound softboiled growl']],
};
const veteran={
  捕虫少年:[[168,'spiderweb signalbeam toxic'],[284,'bubblebeam gust stunspore'],[214,'brickbreak megahorn endure']],
  登山男:[[306,'irontail protect rocktomb'],[299,'rockthrow thunderwave rest'],[76,'rockslide earthquake explosion']],
  短裤小子:[[264,'headbutt covet sandattack'],[277,'wingattack quickattack endeavor'],[22,'drillpeck pursuit agility']],
  迷你裙:[[301,'sing attract doubleedge'],[184,'surf rollout raindance'],[40,'sing bodyslam wish']],
  乔伊小姐:[[176,'wish protect thunderwave ancientpower'],[242,'softboiled healbell seismictoss'],[184,'surf encore protect']],
};
const experienced={
  捕虫少年:[[49,'silverwind sleeppowder psychic'],[212,'metalclaw furycutter agility']],
  登山男:[[76,'rockslide magnitude defensecurl'],[208,'irontail rockthrow screech']],
  短裤小子:[[20,'quickattack superfang hyperfang'],[18,'wingattack quickattack agility']],
  迷你裙:[[40,'sing bodyslam disable'],[45,'petaldance sleeppowder acid']],
  乔伊小姐:[[175,'charm metronome encore'],[242,'pound softboiled healbell']],
};
const localRoles={
  暴走族:[
    [[316,'yawn sludge pound'],[218,'ember smog yawn']],
    [[110,'haze sludge selfdestruct'],[89,'sludgebomb minimize acidarmor']],
    [[110,'haze sludgebomb explosion'],[89,'sludgebomb acidarmor screech'],[317,'yawn toxic protect']],
  ],
  '超能力者（男）':[
    [[177,'peck nightshade confuseray'],[63,'teleport hiddenpower reflect']],
    [[64,'psybeam recover reflect'],[97,'hypnosis dreameater disable']],
    [[65,'psychic recover reflect'],[97,'hypnosis dreameater lightscreen'],[178,'psychic confuseray wish']],
  ],
  '超能力者（女）':[
    [[325,'psywave confuseray odorsleuth'],[360,'counter encore safeguard']],
    [[281,'confusion reflect calmmind'],[326,'psybeam confuseray magiccoat']],
    [[282,'psychic calmmind lightscreen'],[326,'psychic confuseray magiccoat'],[124,'icepunch lovelykiss psychic']],
  ],
  野餐少女:[
    [[194,'mudshot yawn watergun'],[183,'watergun defensecurl rollout']],
    [[61,'bubblebeam hypnosis bodyslam'],[271,'absorb astonish naturepower']],
    [[272,'raindance surf gigadrain'],[184,'surf rollout raindance'],[195,'yawn earthquake surf']],
  ],
  香气姐姐:[
    [[285,'absorb stunspore megadrain'],[315,'absorb growth sweetscent']],
    [[70,'vinewhip growth acid'],[188,'leechseed megadrain synthesis']],
    [[192,'sunnyday solarbeam synthesis'],[45,'petaldance sleeppowder acid'],[315,'spikes gigadrain aromatherapy']],
  ],
  工程师:[
    [[81,'thundershock thunderwave sonicboom'],[170,'spark thunderwave supersonic']],
    [[82,'thunderbolt thunderwave sonicboom'],[180,'thundershock thunderwave cottonspore']],
    [[101,'raindance thunder explosion'],[310,'thunderbolt crunch protect'],[181,'thunderbolt thunderwave lightscreen']],
  ],
  垂钓者:[
    [[117,'watergun agility smokescreen'],[318,'bite scaryface rage']],
    [[119,'waterfall raindance hornattack'],[171,'spark watergun thunderwave']],
    [[319,'crunch surf protect'],[130,'dragondance hydropump bite'],[230,'raindance surf icebeam']],
  ],
  养鸟人:[
    [[276,'peck quickattack focusenergy'],[163,'hypnosis peck growl']],
    [[17,'gust sandattack quickattack'],[198,'pursuit nightshade wingattack']],
    [[277,'aerialace quickattack endeavor'],[164,'hypnosis reflect aerialace'],[227,'spikes drillpeck roar']],
  ],
  泳者:[
    [[118,'hornattack peck supersonic'],[278,'watergun wingattack supersonic']],
    [[195,'yawn mudshot surf'],[117,'watergun agility smokescreen']],
    [[226,'raindance surf confuseray'],[279,'surf protect wingattack'],[365,'surf icebeam encore']],
  ],
  灵媒:[
    [[355,'nightshade disable astonish'],[353,'knockoff screech nightshade']],
    [[93,'hypnosis nightshade confuseray'],[200,'psywave protect perishsong']],
    [[356,'willowisp nightshade painsplit'],[354,'shadowball knockoff willowisp'],[302,'fakeout recover shadowball']],
  ],
  赌徒:[
    [[96,'hypnosis disable confusion'],[52,'fakeout bite growl']],
    [[53,'fakeout bite payday'],[203,'agility confusion batonpass']],
    [[327,'hypnosis encore teeterdance'],[352,'substitute thunderwave shadowball'],[202,'encore counter mirrorcoat']],
  ],
  骑行者:[
    [[84,'quickattack pursuit furyattack'],[263,'headbutt sandattack covet']],
    [[85,'pursuit triattack agility'],[264,'headbutt covet surf']],
    [[264,'substitute bellydrum extremespeed'],[277,'aerialace quickattack endeavor'],[85,'drillpeck pursuit triattack']],
  ],
  精英训练家:[
    [[214,'brickbreak endure rocktomb'],[309,'thunderwave quickattack spark']],
    [[214,'brickbreak rockslide endure'],[310,'thunderbolt crunch protect']],
    [[214,'endure reversal megahorn'],[310,'thunderbolt crunch roar'],[227,'spikes drillpeck whirlwind']],
  ],
  挖洞小子:[
    [[50,'dig scratch mudslap'],[27,'sandattack scratch defensecurl']],
    [[51,'dig rocktomb sandattack'],[28,'slash dig sandattack']],
    [[51,'earthquake rockslide substitute'],[28,'sandstorm earthquake rockslide'],[329,'sandattack crunch sandtomb']],
  ],
  水手:[
    [[278,'watergun wingattack supersonic'],[296,'armthrust fakeout sandattack']],
    [[279,'surf protect wingattack'],[67,'karatechop seismictoss rocktomb']],
    [[279,'raindance surf protect'],[62,'raindance surf brickbreak'],[297,'fakeout knockoff brickbreak']],
  ],
  君莎小姐:[
    [[58,'ember bite roar'],[228,'ember smog roar']],
    [[59,'flamethrower roar extremespeed'],[229,'bite pursuit flamethrower']],
    [[59,'flamethrower roar extremespeed'],[310,'thunderwave thunderbolt roar'],[229,'flamethrower crunch taunt']],
  ],
  空手道王:[
    [[296,'armthrust fakeout sandattack'],[66,'karatechop leer focusenergy']],
    [[107,'machpunch firepunch thunderpunch'],[106,'brickbreak endure rocktomb']],
    [[237,'triplekick machpunch rapidspin'],[106,'brickbreak endure reversal'],[297,'knockoff fakeout brickbreak']],
  ],
  理科男:[
    [[81,'thundershock thunderwave sonicboom'],[137,'psybeam conversion recover']],
    [[82,'thunderbolt thunderwave substitute'],[233,'triattack recover thunderwave']],
    [[82,'thunderbolt substitute toxic'],[233,'triattack recover icebeam'],[101,'lightscreen thunderwave explosion']],
  ],
  '精英训练家（男）':[
    [[304,'rocktomb headbutt protect'],[79,'watergun confusion yawn']],
    [[227,'spikes whirlwind drillpeck'],[199,'yawn surf psychic']],
    [[227,'spikes whirlwind drillpeck'],[199,'yawn protect surf'],[306,'earthquake rockslide roar']],
  ],
  '精英训练家（女）':[
    [[270,'raindance absorb astonish'],[170,'spark watergun thunderwave']],
    [[271,'raindance absorb waterpulse'],[171,'thunderbolt surf confuseray']],
    [[272,'raindance surf gigadrain'],[171,'thunder surf confuseray'],[230,'raindance surf icebeam']],
  ],
};
// Late expert partners support the lead trio's plan and give it answers when
// the player breaks that plan. Earlier meetings keep their smaller teams.
const expertPartners={
  捕虫少年:[[205,'spikes rapidspin explosion'],[49,'sleeppowder silverwind psychic'],[212,'swordsdance steelwing batonpass']],
  登山男:[[232,'rapidspin earthquake rockslide'],[344,'reflect earthquake psychic'],[219,'yawn flamethrower lightscreen']],
  短裤小子:[[20,'superfang quickattack pursuit'],[162,'trick quickattack shadowball'],[291,'protect swordsdance batonpass']],
  迷你裙:[[45,'sleeppowder aromatherapy gigadrain'],[36,'thunderwave softboiled flamethrower'],[303,'toxic protect batonpass']],
  乔伊小姐:[[113,'softboiled thunderwave seismictoss'],[335,'return quickattack shadowball'],[202,'encore counter mirrorcoat']],
  暴走族:[[169,'taunt haze aerialace'],[24,'glare sludgebomb earthquake'],[262,'taunt crunch roar']],
  '超能力者（男）':[[344,'reflect rapidspin psychic'],[196,'calmmind psychic morningsun'],[121,'psychic surf recover']],
  '超能力者（女）':[[122,'encore barrier batonpass'],[337,'reflect hypnosis psychic'],[178,'wish psychic gigadrain']],
  野餐少女:[[186,'hypnosis raindance surf'],[321,'waterspout icebeam rest'],[154,'reflect synthesis gigadrain']],
  香气姐姐:[[189,'sleeppowder leechseed substitute'],[269,'lightscreen moonlight sludgebomb'],[357,'synthesis aerialace earthquake']],
  工程师:[[171,'thunder surf confuseray'],[82,'thunderbolt protect substitute'],[125,'crosschop icepunch thunderbolt']],
  垂钓者:[[195,'yawn earthquake surf'],[171,'thunder surf thunderwave'],[369,'rockslide earthquake yawn']],
  养鸟人:[[169,'haze aerialace toxic'],[334,'healbell aerialace dragondance'],[198,'pursuit taunt drillpeck']],
  泳者:[[272,'raindance surf gigadrain'],[119,'waterfall megahorn raindance'],[171,'thunder surf confuseray']],
  灵媒:[[94,'hypnosis thunderbolt haze'],[200,'meanlook perishsong protect'],[292,'toxic shadowball protect']],
  赌徒:[[53,'fakeout taunt payday'],[97,'hypnosis protect psychic'],[185,'counter rockslide explosion']],
  骑行者:[[162,'trick return quickattack'],[128,'return earthquake pursuit'],[78,'agility batonpass flamethrower']],
  精英训练家:[[121,'rapidspin recover surf'],[282,'wish calmmind psychic'],[330,'earthquake rockslide fireblast']],
  挖洞小子:[[344,'rapidspin reflect earthquake'],[232,'rapidspin earthquake rockslide'],[221,'icebeam earthquake rockslide']],
  水手:[[171,'thunder surf protect'],[73,'barrier rapidspin surf'],[186,'hypnosis raindance surf']],
  君莎小姐:[[210,'thunderwave return roar'],[232,'rapidspin earthquake rockslide'],[334,'safeguard aerialace healbell']],
  空手道王:[[107,'machpunch skyuppercut protect'],[62,'hypnosis brickbreak surf'],[286,'spore machpunch focuspunch']],
  理科男:[[125,'crosschop icepunch thunderbolt'],[344,'reflect rapidspin psychic'],[376,'meteormash earthquake agility']],
  '精英训练家（男）':[[248,'rockslide pursuit earthquake'],[344,'rapidspin reflect earthquake'],[212,'swordsdance steelwing batonpass']],
  '精英训练家（女）':[[279,'raindance surf protect'],[227,'spikes whirlwind drillpeck'],[310,'thunder roar protect']],
};
const localOpponent=node=>routes[node.id]||habitats[node.id]||sideOpponents[node.id]?.[0]||
  (node.kind==='cave'?cave:node.kind==='coast'?coast:node.kind==='route'?routes.route23:town);
const sideRows=Object.values(sideOpponents).flat();
const sideNames=new Set(sideRows.map(row=>row[0]));
const homeOpponents=new Map([...Object.values(routes),...Object.values(habitats),...sideRows].map(row=>[row[0],row]));
const hasProgression=name=>Object.hasOwn(roles,name)||Object.hasOwn(localRoles,name);
function speciesAndMoves(row){
  return buildRoster([[row[3],row[4]],[row[5],row[6]]]);
}
function buildRoster(rows){
  return rows.map(([speciesId,moves])=>({speciesId,moves:moves.split(' ')}));
}
function localTeams(){
  const local=Object.entries({...routes,...habitats}).map(([node,row])=>[node,[row]]);
  return [...local,...Object.entries(sideOpponents)].flatMap(([node,rows])=>rows.filter(row=>row!==roles[row[0]])
    .map(row=>({node,name:row[0],team:speciesAndMoves(row)})));
}
function roleTeam(name,difficulty,stage='early'){
  const challenge=advancedDifficulty.includes(difficulty);
  if(stage==='late'&&(difficulty==='expert'||difficulty==='hell')&&Object.hasOwn(expertPartners,name)){
    const starterTrio=name==='乔伊小姐'?[[468,'wish protect thunderwave ancientpower'],...veteran[name].slice(1)]:
      Object.hasOwn(localRoles,name)?localRoles[name][2]:veteran[name];
    return buildRoster([...starterTrio,...expertPartners[name]]);
  }
  if(Object.hasOwn(localRoles,name)){
    const [recruits,regulars,experts]=localRoles[name];
    if(stage==='early')return challenge?buildRoster(recruits):null;
    if(stage==='late')return buildRoster(challenge?experts:experts.slice(0,2));
    return buildRoster(challenge?[...regulars,...recruits.filter(([id])=>regulars.every(([seen])=>seen!==id)).slice(0,1)]:regulars);
  }
  if(!Object.hasOwn(roles,name))return null;
  const rows=stage==='late'?(challenge?veteran[name]:experienced[name]):stage==='mid'?
    (challenge?[...advanced[name],trained[name][0]]:trained[name]):challenge?advanced[name]:null;
  return rows?buildRoster(rows):speciesAndMoves(roles[name]);
}
function canChallengeRole(name,node){
  if(name==='乔伊小姐')return node.kind==='town'&&node.id!=='pallet';
  return Boolean(roleAt(name,node));
}
function roleAt(name,node){
  if(Object.hasOwn(roles,name))return roles[name];
  const local=localOpponent(node);
  return local[0]===name?local:sideOpponents[node.id]?.find(row=>row[0]===name);
}
const roleNames=Object.keys(localRoles).sort((a,b)=>b.length-a.length);
const mentionRole=text=>roleNames.find(name=>String(text||'').includes(name))||null;
function prepare(world,node,turn,makeMon,name){
  const local=localOpponent(node);
  if(name==='乔伊小姐'&&!canChallengeRole(name,node))throw Error('去有宝可梦中心的城镇，在乔伊小姐有空时再邀她练习。');
  const row=roleAt(name,node)||homeOpponents.get(name)||local;
  const [trainer,title,opening]=row;
  const anchor=require('./encounter-balance.cjs').matchLevel(world);
  const level=anchor??Math.max(3,node.level||5),short=level<8&&world.设置.battleMode!=='doubles';
  // Early roads alternate the lead for solo practice. Other teams train as a pair.
  const badges=world.训练家.徽章.length;
  const peak=Math.max(0,...world.队伍.map(mon=>mon.等级));
  const stage=badges>=6||peak>=40?'late':badges>=3||peak>=22?'mid':'early';
  const useRole=stage!=='early'||advancedDifficulty.includes(world.设置.对手难度)||row===roles[trainer];
  const configured=useRole?roleTeam(trainer,world.设置.对手难度,stage):null;
  const roster=configured||speciesAndMoves(row);
  const line=configured&&(stage!=='early'||advancedDifficulty.includes(world.设置.对手难度))?
    trainer==='乔伊小姐'&&roster[0].speciesId===468?'波克基斯会先照看队友。你可要留心，我们什么时候换位。':
      '我们练了些新配合。你准备好了，就来试试。':opening;
  const lead=trainer==='乔伊小姐'||sideNames.has(trainer)?0:turn%2;
  const team=(short?[roster[lead]]:roster).map(({speciesId,moves},i)=>
    makeMon(speciesId,Math.max(2,level-(i===0&&level>=8?1:0)),'road-'+node.id+'-'+turn+'-'+i,{moves}));
  return {类型:'trainer',训练家:name||trainer,trainerRole:trainer,title,队伍:team,singleBattle:short,
    openingLines:[{speaker:name||trainer,text:line}],tactic:line};
}
module.exports={prepare,routes,roleTeam,localTeams,canChallengeRole,hasProgression,mentionRole};
