'use strict';

// Playable native world rules for FRLG trades, day care, the Celadon slots,
// and the one-use Counter tutor. Mutations are clone-first transactions.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const clone = value => structuredClone(value);
const ROOT = __dirname;
const catalog = require('./vendor/showdown/data/pokedex.js').Pokedex;
const moves = require('./vendor/showdown/data/moves.js').Moves;
const biology = JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/classic-pokemon-biology.json'),'utf8'));
const biologyById=new Map(biology.map(x=>[x.id,x]));
const COUNTER_SPECIES=new Set(JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/classic-counter-species.json'),'utf8')));
const eggMoveTable=JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/classic-egg-moves.json'),'utf8'));
const growth=require('./growth-mechanics.cjs');
const tradeEvolution=require('./trade-evolution.cjs');
const {catalog:monCatalog} = require('./engine.cjs');
const monById = new Map(monCatalog.species.map(s=>[s.id,s]));
// Resolve canonical, non-form entries through the runtime catalog's species keys;
// raw Showdown iteration can leave a Mega/alternate form as the final entry for a dex number.
const dexByNum = new Map(monCatalog.species.map(s=>[s.id,catalog[String(s.key).toLowerCase()]]).filter(([,s])=>s));
const dexByKey = new Map(Object.entries(catalog).map(([key,s])=>[key.toLowerCase(),s]));
const genderCodes = {M:'male',F:'female',N:'genderless'};
const NATURES=['Hardy','Lonely','Brave','Adamant','Naughty','Bold','Docile','Relaxed','Impish','Lax','Timid','Hasty','Serious','Jolly','Naive','Modest','Mild','Quiet','Bashful','Rash','Calm','Gentle','Sassy','Careful','Quirky'];
const KEYS=['hp','atk','def','spa','spd','spe'];
const itemIds=new Set([...JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/items.json'),'utf8')),...JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/field-items.json'),'utf8')),...JSON.parse(fs.readFileSync(path.join(ROOT,'public/data/special-balls.json'),'utf8'))].map(i=>i.id));
const TRADE_LOCATIONS={'mr-mime':'route2',jynx:'cerulean',nidoran:'route5',farfetchd:'vermilion',nidorino:'route11',lickitung:'route18',electrode:'cinnabar',tangela:'cinnabar',seel:'cinnabar'};
const moveName=id=>monCatalog.moves[id]?.name||id;
function availability(w){return {linkReturn:w.地图?.节点===tradeEvolution.LOCATION,daycare:w.地图?.节点==='route5',slots:w.地图?.节点==='celadon',tutor:w.地图?.节点==='celadon'&&w.城市设施?.departmentStore?.floor==='3F',trades:TRADES.some(t=>TRADE_LOCATIONS[t.id]===w.地图?.节点)};}
function assertLocation(w,action,payload){
 const node=w.地图?.节点;
 if(action===tradeEvolution.ACTION&&node!==tradeEvolution.LOCATION)throw Error('请到25号道路拜访正辉。');
 if(action.startsWith('classic-trade-')){const id=payload.tradeId||action.slice(14);if(TRADE_LOCATIONS[id]&&node!==TRADE_LOCATIONS[id])throw Error('请前往这位交换训练家的所在地。');}
 else if(action.startsWith('classic-daycare-')&&node!=='route5')throw Error('请前往5号道路的培育屋。');
 else if(action.startsWith('classic-tutor-')&&(node!=='celadon'||w.城市设施?.departmentStore?.floor!=='3F'))throw Error('请前往玉虹百货大厦3F的导师处。');
 else if(action.startsWith('classic-slot-')&&node!=='celadon')throw Error('请前往玉虹市的对应设施。');
}
const TRADES=[
 {id:'mr-mime',requested:63,species:122,nickname:'MIMIEN',ot:'REYLEY',otId:1985,otGender:'male',ivs:[20,15,17,24,23,22],ability:0,personality:0x00009cae,held:'',contest:[5,5,5,30,5]},
 {id:'jynx',requested:61,species:124,nickname:'ZYNX',ot:'DONTAE',otId:36728,otGender:'male',ivs:[18,17,18,22,25,21],ability:0,personality:0x498a2e1d,held:'fabmail',contest:[5,30,5,5,5]},
 {id:'nidoran',requested:32,species:29,nickname:'MS. NIDO',ot:'SAIGE',otId:63184,otGender:'female',ivs:[22,18,25,19,15,22],ability:0,personality:0x4c970b89,held:'tinymushroom',contest:[5,5,5,5,30]},
 {id:'farfetchd',requested:21,species:83,nickname:"CH'DING",ot:'ELYSSA',otId:8810,otGender:'male',ivs:[20,25,21,24,15,20],ability:0,personality:0x151943d7,held:'stick',contest:[30,5,5,5,5]},
 {id:'nidorino',requested:33,species:30,nickname:'NINA',ot:'TURNER',otId:13637,otGender:'male',ivs:[22,25,18,19,22,15],ability:0,personality:0x00eeca15,held:'',contest:[5,5,30,5,5]},
 {id:'lickitung',requested:55,species:108,nickname:'MARC',ot:'HADEN',otId:1239,otGender:'male',ivs:[24,19,21,15,23,21],ability:0,personality:0x451308ab,held:'',contest:[5,5,5,5,30]},
 {id:'electrode',requested:26,species:101,nickname:'ESPHERE',ot:'CLIFTON',otId:50298,otGender:'male',ivs:[19,16,18,25,25,19],ability:1,personality:0x06341016,held:'',contest:[30,5,5,5,5]},
 {id:'tangela',requested:48,species:114,nickname:'TANGENY',ot:'NORMA',otId:60042,otGender:'female',ivs:[22,17,25,16,23,20],ability:0,personality:0x5c77ecfa,held:'stardust',contest:[5,5,30,5,5]},
 {id:'seel',requested:77,species:86,nickname:'SEELOR',ot:'GARETT',otId:9853,otGender:'male',ivs:[24,15,22,16,23,22],ability:0,personality:0x482cac89,held:'',contest:[5,5,5,5,30]},
];
function int(n,min,max,label){if(!Number.isInteger(n)||n<min||n>max)throw Error(`${label}须为${min}—${max}整数。`);return n;}
function party(world){return Array.isArray(world.队伍)?world.队伍:(world.队伍=[]);}
function box(world){return Array.isArray(world.电脑)?world.电脑:(world.电脑=[]);}
function initialState(){return {schemaVersion:1,revision:0,tradesUsed:[],daycare:{unlocked:false,mode:'single',parents:[],deposited:{},steps:0,turns:0,lastStoryTurn:null,eggs:[],ready:false,eggSeq:0},slot:{spin:0,active:null},tutorUsed:false,receipts:[]};}
function data(world){return world.经典设施 ||= initialState();}
function readData(world){return world?.经典设施||initialState();}
function ensure(world,{inPlace=false}={}){
 const next=inPlace?world:clone(world),s=data(next),d=s.daycare;
 d.deposited ||= {};d.parents ||= [];d.eggs ||= [];d.steps ||= 0;d.turns ||= 0;d.eggSeq ||= 0;
 if(!Object.hasOwn(d,'lastStoryTurn'))d.lastStoryTurn=null;
 for(const egg of d.eggs){
  if(!Number.isInteger(egg.turnsLeft)){
   const cycles=biologyById.get(egg.species)?.eggCycles||20;
   egg.turnsLeft=Number.isInteger(egg.stepsLeft)?Math.max(0,Math.ceil(egg.stepsLeft/Math.max(1,cycles*256/5))):0;
  }
  delete egg.stepsLeft;
 }
 s.tradesUsed ||= [];
 validate(next);
 return next;
}
function validate(world){const s=world?.经典设施;if(!s||s.schemaVersion!==1)throw Error('经典设施状态格式无效。');int(s.revision,0,Number.MAX_SAFE_INTEGER-1,'设施版本');if(!Array.isArray(s.tradesUsed)||s.tradesUsed.some(id=>!TRADES.some(t=>t.id===id)))throw Error('NPC交换记录无效。');const d=s.daycare;if(!d||!['single','double'].includes(d.mode)||!Array.isArray(d.parents)||d.parents.length>2||!Array.isArray(d.eggs)||d.eggs.length>99)throw Error('培育屋状态无效。');int(d.steps,0,Number.MAX_SAFE_INTEGER,'旧版步数');int(d.turns,0,Number.MAX_SAFE_INTEGER,'培育故事轮数');for(const e of d.eggs){if(!Number.isInteger(e.species)||e.species<1||e.species>386||!monById.has(e.species)||!Number.isInteger(e.turnsLeft)||e.turnsLeft<0||e.personality!==undefined&&(!Number.isSafeInteger(e.personality)||e.personality<0||e.personality>0xffffffff))throw Error('蛋资料无效。');if(e.moves!==undefined&&(!Array.isArray(e.moves)||e.moves.some(id=>!moves[id]||!monCatalog.moves[id])))throw Error('蛋招式资料无效。');}if(!Array.isArray(s.receipts)||s.receipts.length>100)throw Error('操作记录无效。');if(s.slot.active&&(![1,2,3].includes(s.slot.active.bet)||!Array.isArray(s.slot.active.reels)||s.slot.active.reels.length!==3))throw Error('老虎机转轮状态无效。');return true;}
function rec(w,action,detail){const s=data(w);s.revision++;s.receipts.push({id:`classic-${s.revision}`,action,detail,time:w.地图?.轮次||0});if(s.receipts.length>100)s.receipts.shift();}
function species(mon){return mon?.图鉴编号;}
function tradeIvs(iv){return {hp:iv[0],atk:iv[1],def:iv[2],spe:iv[3],spa:iv[4],spd:iv[5]};}
function sexFromPersonality(id,pid){const ratio=biologyById.get(id)?.genderRatio||'MON_GENDERLESS';if(ratio==='MON_GENDERLESS')return 'genderless';if(ratio==='MON_FEMALE')return 'female';if(ratio==='MON_MALE')return 'male';const match=/PERCENT_FEMALE\((\d+(?:\.\d+)?)\)/.exec(ratio);if(!match)return 'genderless';const threshold=Math.min(255,Math.floor(Number(match[1])*255/100));return (pid&255)<threshold?'female':'male';}
function tradeGender(id,pid){return sexFromPersonality(id,pid);}
function tradeForVersion(trade,world){const t={...trade};if(world?.设置?.版本!=='leafgreen')return t;if(t.id==='nidoran')Object.assign(t,{requested:29,species:32,nickname:'MR. NIDO',ivs:[19,25,18,22,22,15],personality:0x4c970b9e,contest:[30,5,5,5,5]});else if(t.id==='nidorino')Object.assign(t,{requested:30,species:33,nickname:'NINO',ivs:[19,18,25,22,15,22],personality:0x00eeca19,contest:[5,5,5,5,30]});else if(t.id==='lickitung')t.requested=80;return t;}
function tradeOffer(w,t){return [...(w.队伍||[]),...(w.电脑||[])].find(m=>species(m)===t.requested);}
function tradeView(w){const used=readData(w).tradesUsed||[];return TRADES.filter(base=>TRADE_LOCATIONS[base.id]===w.地图?.节点).map(base=>{const t=tradeForVersion(base,w),received=monById.get(t.species),requested=monById.get(t.requested);const offered=tradeOffer(w,t),reason=used.includes(t.id)?'已完成交换':!offered?'缺少交换对象':offered.携带道具||offered.持有邮件?'请先取下携带道具或邮件':'';return {id:t.id,nickname:t.nickname,species:t.species,speciesName:received?.name||String(t.species),requested:t.requested,requestedName:requested?.name||String(t.requested),label:`交换：${t.nickname}（收${received?.name||t.species}，交${requested?.name||t.requested}）`,used:used.includes(t.id),available:!reason,reason};});}
function femaleThreshold(id){const raw=biologyById.get(id)?.genderRatio||'MON_GENDERLESS';const match=/PERCENT_FEMALE\((\d+(?:\.\d+)?)\)/.exec(raw);if(match)return Math.min(254,Math.floor(Number(match[1])*255/100));if(raw==='MON_FEMALE')return 254;if(raw==='MON_MALE')return 0;return 255;}
function personality(mon){if(Number.isSafeInteger(mon?.性格值)&&mon.性格值>=0&&mon.性格值<=0xffffffff)return mon.性格值>>>0;if(typeof growth.personality==='function')return growth.personality(mon)>>>0;return hash32(mon?.uid||String(species(mon)))>>>0;}
function gender(mon){if(mon?.性别)return mon.性别;return sexFromPersonality(species(mon),personality(mon));}
function eligibleBreed(a,b){const x=dexByNum.get(species(a)),y=dexByNum.get(species(b));if(!x||!y)return false;const dittoA=species(a)===132,dittoB=species(b)===132;if(dittoA&&dittoB)return false;if(dittoA||dittoB){const other=dittoA?y:x;return !(other.eggGroups||[]).includes('Undiscovered');}const sexes=[gender(a),gender(b)];if(!sexes.includes('male')||!sexes.includes('female'))return false;return (x.eggGroups||[]).some(g=>g!=='Undiscovered'&&(y.eggGroups||[]).includes(g));}
function parentPair(d,w){return d.parents.map(uid=>d.deposited?.[uid]||w.队伍?.find(m=>m.uid===uid)||w.电脑?.find(m=>m.uid===uid)).filter(Boolean);}
function canDeposit(w,mon){return !party(w).includes(mon)||party(w).some(other=>other.uid!==mon.uid&&!other.isEgg&&!other.是蛋&&other.蛋!==true&&other.当前HP>0);}
function tutorOptions(mons,used){
 return mons.filter(mon=>!mon.招式.some(move=>move.id==='counter')).map(mon=>({
  id:`classic-tutor-counter-${mon.uid}`,
  label:`学习双倍奉还 · ${mon.昵称}`,
  enabled:!used&&COUNTER_SPECIES.has(species(mon)),
  reason:used?'已完成授课':COUNTER_SPECIES.has(species(mon))?'':'无法学习双倍奉还',
  payload:{uid:mon.uid,replaceMoves:mon.招式.length===4?mon.招式.map((move,index)=>({index,id:move.id,name:moveName(move.id)})):[]}
 }));
}
function tutorView(world){
 const used=readData(world).tutorUsed;
 const partners=party(world).filter(mon=>!mon.isEgg&&!mon.是蛋&&mon.蛋!==true);
 return {used,actions:used?[]:tutorOptions(partners,used)};
}
function options(world){const w=world, s=readData(w), d=s.daycare, trades=tradeView(w), mons=[...(w.队伍||[]),...(w.电脑||[])].filter(m=>!m.isEgg);return [
 ...(availability(w).linkReturn?tradeEvolution.view(w).actions:[]),
 ...trades.map(t=>({id:`classic-trade-${t.id}`,label:t.label,enabled:t.available,reason:t.reason,payload:{tradeId:t.id}})),
 ...mons.map(m=>({id:`classic-daycare-deposit-${m.uid}`,label:`寄存 ${m.昵称}（${m.uid}）`,enabled:!d.parents.includes(m.uid)&&d.parents.length<(d.mode==='single'?1:2)&&canDeposit(w,m),reason:canDeposit(w,m)?'':'队伍必须保留至少一只能够战斗的宝可梦',payload:{uid:m.uid}})),
 ...d.parents.map(uid=>({id:`classic-daycare-withdraw-${uid}`,label:`领回寄存宝可梦 ${uid}`,enabled:true,payload:{uid}})),
 ...(d.eggs.length?[{id:'classic-egg-hatch',label:`孵化准备好的蛋（${d.eggs.filter(e=>(e.turnsLeft??Math.max(0,Math.ceil((e.stepsLeft||0)/1024)))===0).length}）`,enabled:d.eggs.some(e=>(e.turnsLeft??Math.max(0,Math.ceil((e.stepsLeft||0)/1024)))===0)}]:[]),
 {id:'classic-daycare-unlock-double',label:'解锁第五徽章后的五岛分部双亲培育屋扩展',enabled:!d.unlocked&&((w.训练家?.徽章||[]).length>=5),payload:{}},
 {id:'classic-slot-start',label:'老虎机下注 1 枚',enabled:!!w.城市设施?.gameCorner?.coinCase&&w.城市设施.gameCorner.coins>=1&&!s.slot.active,payload:{bet:1}},
 {id:'classic-slot-start-2',label:'老虎机下注 2 枚',enabled:!!w.城市设施?.gameCorner?.coinCase&&w.城市设施.gameCorner.coins>=2&&!s.slot.active,payload:{bet:2}},
 {id:'classic-slot-start-3',label:'老虎机下注 3 枚',enabled:!!w.城市设施?.gameCorner?.coinCase&&w.城市设施.gameCorner.coins>=3&&!s.slot.active,payload:{bet:3}},
 ...(s.slot.active?[{id:'classic-slot-stop',label:`停止第 ${s.slot.active.reels.findIndex(x=>x===null)+1} 轴`,enabled:true}]:[]),
 ...(availability(w).tutor?tutorOptions(mons,s.tutorUsed):[])
 ].filter(a=>a.id===tradeEvolution.ACTION||a.id==='classic-egg-hatch'||(a.id.startsWith('classic-trade-')?availability(w).trades:a.id.startsWith('classic-daycare-')?availability(w).daycare:a.id.startsWith('classic-slot-')?availability(w).slots:availability(w).tutor));}
function view(world,{storyTurn}={}){const s=readData(world),d=s.daycare,pair=parentPair(d,world);return {availability:availability(world),revision:s.revision,storyTurn,transactions:(s.receipts||[]).slice(-12),trades:tradeView(world),daycare:{mode:d.mode,unlocked:d.unlocked,parents:pair.map(m=>({uid:m.uid,name:m.昵称,species:species(m),gender:gender(m),eggGroups:dexByNum.get(species(m))?.eggGroups||[]})),compatible:pair.length===2&&eligibleBreed(pair[0],pair[1]),turns:d.turns||0,eggs:d.eggs.map(e=>({id:e.id,species:e.species,turnsLeft:e.turnsLeft??Math.max(0,Math.ceil((e.stepsLeft||0)/1024)),ready:(e.turnsLeft??e.stepsLeft)===0,description:e.description||null})),pending:d.ready},slots:{coins:world.城市设施?.gameCorner?.coins||0,active:s.slot.active},tutor:{used:s.tutorUsed,move:'counter'},actions:options(world)};}
function hash32(seed){return crypto.createHash('sha256').update(String(seed)).digest().readUInt32LE(0);}
const FR_REELS=[['7','D','C','R','P','S','P','M','7','S','D','R','C','P','S','7','M','P','R','S','P'],['7','M','C','D','R','M','C','D','P','M','C','D','7','M','C','R','D','S','M','D','C'],['7','D','S','M','P','D','S','M','P','D','M','S','P','D','M','S','P','D','M','S','R']];
const LG_REELS=FR_REELS.map(reel=>reel.map(symbol=>symbol==='D'?'L':symbol==='M'?'V':symbol==='S'?'T':symbol));
const LINES=[[[0,0],[1,1],[2,2],3],[[0,0],[1,0],[2,0],2],[[0,1],[1,1],[2,1],1],[[0,2],[1,2],[2,2],2],[[0,2],[1,1],[2,0],3]];
function payout(columns,bet){if(!Array.isArray(columns?.[0]))return 0;let total=0;for(const [[c0,r0],[c1,r1],[c2,r2],minBet] of LINES){if(bet<minBet)continue;const [a,b,c]=[columns[c0][r0],columns[c1][r1],columns[c2][r2]];let amount=0;if(a==='C')amount=b==='C'?6:2;else if(a===b&&b===c)amount=({7:300,R:100,P:15,D:15,L:15,M:8,V:8,S:8,T:8})[a]||0;total+=amount;}return total;}
function apply(world,action,payload={},context={}){const next=ensure(world),w=next,s=data(w),d=s.daycare, turn=context.storyTurn??w.地图?.轮次??0;let detail='';assertLocation(w,action,payload);
 if(action===tradeEvolution.ACTION){
  const result=tradeEvolution.prepare(w,payload,{storyTurn:turn,serial:s.revision+1});
  if(!result.reused)rec(w,action,clone(result.receipt));
  validate(w);return next;
 }
 if(action.startsWith('classic-trade-')){const base=TRADES.find(x=>x.id===(payload.tradeId||action.slice(14)));if(!base)throw Error('找不到该原版交换。');const t=tradeForVersion(base,w);if(s.tradesUsed.includes(t.id))throw Error('这位训练家已经完成过交换。');const from=tradeOffer(w,t);if(!from)throw Error('队伍或电脑没有符合条件的宝可梦。');if(from.携带道具||from.持有邮件)throw Error('请先取下携带道具或邮件，再进行交换。');if(party(w).length>=6&&box(w).length>=420)throw Error('队伍已满且电脑容量已达420，不能安全完成交换。');const api=require('./mvu.cjs'),mon=api.makeMon(t.species,from.等级||from.level||5,`npc-trade-${t.id}-${t.personality.toString(16)}`);mon.昵称=t.nickname;mon.个体值=tradeIvs(t.ivs);mon.特性=monById.get(t.species).abilities[t.ability];mon.原训练家=t.ot;mon.原训练家编号=t.otId;mon.原训练家性别=t.otGender;mon.性别=tradeGender(t.species,t.personality);mon.性格=['Hardy','Lonely','Brave','Adamant','Naughty','Bold','Docile','Relaxed','Impish','Lax','Timid','Hasty','Serious','Jolly','Naive','Modest','Mild','Quiet','Bashful','Rash','Calm','Gentle','Sassy','Careful','Quirky'][t.personality%25];mon.交换来源='FRLG-NPC';mon.交换原始性格值=t.personality;mon.闪光=false;mon.华丽度=t.contest;mon.光泽度=10;if(t.held&&itemIds.has(t.held))mon.携带道具=t.held;if(t.id==='jynx'){mon.携带道具='fabmail';mon.持有邮件={kind:'fab-mail',itemId:'fabmail',message:'THAT’S A HEALTHY JYNX! BE KIND TO IT.'};}mon.能力值=api.stats(mon);mon.当前HP=mon.能力值.hp;if(party(w).includes(from))party(w)[party(w).indexOf(from)]=mon;else box(w)[box(w).indexOf(from)]=mon;s.tradesUsed.push(t.id);rec(w,action,{trade:t.id,from:from.uid,to:mon.uid});return next;}
 if(action==='classic-daycare-unlock-double'){if((w.训练家?.徽章||[]).length<5)throw Error('需要先获得五枚徽章。');d.unlocked=true;d.mode='double';detail='unlock-double';}
 else if(action.startsWith('classic-daycare-deposit-')){const uid=payload.uid||action.slice(24);const pi=party(w).findIndex(m=>m.uid===uid),bi=box(w).findIndex(m=>m.uid===uid);if(pi<0&&bi<0)throw Error('只能寄存队伍或电脑中的宝可梦。');if(pi>=0&&!canDeposit(w,party(w)[pi]))throw Error('队伍必须保留至少一只能够战斗的宝可梦。');if(d.parents.length>=(d.mode==='single'?1:2))throw Error('当前培育屋没有空位。');if(d.parents.includes(uid))throw Error('这只宝可梦已经寄存。');d.parents.push(uid);d.deposited[uid]=pi>=0?party(w).splice(pi,1)[0]:box(w).splice(bi,1)[0];detail={deposit:uid};}
 else if(action.startsWith('classic-daycare-withdraw-')){const uid=payload.uid||action.slice('classic-daycare-withdraw-'.length);const i=d.parents.indexOf(uid);if(i<0)throw Error('该宝可梦不在培育屋。');if(party(w).length>=6&&box(w).length>=420)throw Error('队伍与电脑均无空位，不能领回。');const mon=d.deposited[uid];if(mon){if(party(w).length<6)party(w).push(mon);else box(w).push(mon);}delete d.deposited[uid];d.parents.splice(i,1);detail={withdraw:uid};}
 else if(action==='classic-egg-hatch'){const ready=d.eggs.filter(e=>(e.turnsLeft??Math.max(0,Math.ceil((e.stepsLeft||0)/1024)))===0);if(!ready.length)throw Error('还没有准备好孵化的蛋。');if(ready.length>Math.max(0,6-party(w).length)+Math.max(0,420-box(w).length))throw Error('队伍和电脑没有足够空位，所有蛋都保留且没有孵化。');const api=require('./mvu.cjs'),maker=api.makeMon,hatched=[];for(const egg of ready){const pid=Number.isSafeInteger(egg.personality)&&egg.personality>=0&&egg.personality<=0xffffffff?egg.personality>>>0:hash32(`${egg.id}|legacy-egg-personality`)>>>0;const mon=maker(egg.species,5,egg.id,{personality:pid});if(mon.性格值===undefined)mon.性格值=pid;if(egg.ivs)mon.个体值={...egg.ivs};if(egg.moves?.length){const ids=mon.招式.map(m=>m.id);for(const id of egg.moves){if(ids.includes(id))continue;if(ids.length>=4)ids.shift();ids.push(id);}mon.招式=ids.map(id=>({id,PP:moves[id].pp,PP上限:moves[id].pp}));}mon.昵称=monById.get(egg.species).name;mon.性格=NATURES[pid%25];mon.性别=tradeGender(egg.species,pid);const ab=monById.get(egg.species).abilities;mon.特性=ab[(pid&1)?1:0]||ab[0];if(egg.sizeMark==='lighthouse-giant-dratini'&&egg.species===147)mon.体型标记='lighthouse-giant-dratini';mon.孵化来源={父母:egg.parents,...(egg.description?{说明:egg.description}: {})};mon.能力值=api.stats(mon);mon.当前HP=mon.能力值.hp;if(party(w).length<6)party(w).push(mon);else box(w).push(mon);hatched.push(egg.id);}d.eggs=d.eggs.filter(e=>!hatched.includes(e.id));detail={hatched};}
 else if(action.startsWith('classic-tutor-counter-')){const uid=payload.uid||action.slice(22),mon=[...party(w),...box(w)].find(m=>m.uid===uid);if(s.tutorUsed)throw Error('双倍奉还导师只授课一次。');if(!mon||!COUNTER_SPECIES.has(species(mon)))throw Error('该宝可梦不能学习双倍奉还。');if(mon.招式.some(m=>m.id==='counter'))throw Error('该宝可梦已经会双倍奉还。');if(mon.招式.length===4){const i=int(payload.replaceIndex,0,3,'要替换的招式栏');mon.招式.splice(i,1);}mon.招式.push({id:'counter',PP:moves.counter.pp,PP上限:moves.counter.pp});s.tutorUsed=true;detail={uid,move:'counter'};}
 else if(action.startsWith('classic-slot-start')){const bet=int(payload.bet??(action.endsWith('-3')?3:action.endsWith('-2')?2:1),1,3,'下注');const wallet=w.城市设施?.gameCorner;if(!wallet?.coinCase||wallet.coins<bet)throw Error('需要代币盒及足够游戏代币。');if(s.slot.active)throw Error('先完成当前这一局。');wallet.coins-=bet;s.slot.spin++;const seed=`${s.slot.spin}|${turn}|${w.训练家?.id||'trainer'}`;s.slot.active={bet,seed,stops:[0,1,2].map(i=>hash32(`${seed}|reel|${i}`)%21),reels:[null,null,null],columns:[null,null,null]};detail={start:true,bet,spin:s.slot.spin};}
 else if(action==='classic-slot-stop'){const g=s.slot.active;if(!g)throw Error('当前没有进行中的一局。');const i=g.reels.findIndex(x=>x===null);if(i<0)throw Error('三轴已全部停止。');const source=w.设置?.版本==='leafgreen'?LG_REELS:FR_REELS;g.columns[i]=[0,1,2].map(row=>source[i][(g.stops[i]+row)%21]);g.reels[i]=g.columns[i][1];detail={stop:i+1,symbol:g.reels[i]};if(g.reels.every(Boolean)){const gain=payout(g.columns,g.bet),wallet=w.城市设施?.gameCorner;if(!wallet)throw Error('代币盒状态缺失。');if(gain)wallet.coins=Math.min(9999,wallet.coins+gain);detail={...detail,result:gain?'win':'miss',payout:gain,reels:g.reels.slice()};s.slot.active=null;}}
 else throw Error('未知经典设施操作。');rec(w,action,detail);validate(w);return next;}
function advanceDaycareTurn(world,{storyTurn,ownedWorld=false}={}){
 const turn=storyTurn??world.地图?.轮次;
 if(!Number.isSafeInteger(turn)||turn<1)throw Error('培育需要有效的故事轮数。');
 const saved=world.经典设施?.daycare;
 if(saved){
  if(Number.isSafeInteger(saved.lastStoryTurn)&&turn<=saved.lastStoryTurn)return world;
  // Empty facilities and eggs already ready to hatch have no work this turn.
  const pendingEgg=saved.eggs?.some(egg=>egg.turnsLeft>0||egg.stepsLeft>0);
  const breedingPair=saved.mode==='double'&&saved.parents?.length===2;
  if(!pendingEgg&&!breedingPair)return world;
 }
 // Settlement owns the world already. Copy only the facility it can change,
 // and publish that copy after breeding and validation have succeeded.
 const w=ownedWorld?ensure({...world,经典设施:clone(world.经典设施)},{inPlace:true}):ensure(world);
 const d=data(w).daycare;
 d.lastStoryTurn=turn;d.turns++;
 for(const egg of d.eggs)egg.turnsLeft=Math.max(0,egg.turnsLeft-1);
 const pair=parentPair(d,w);
 if(d.mode==='double'&&pair.length===2&&eligibleBreed(pair[0],pair[1])&&d.eggs.length<99){
  const score=compatibility(pair[0],pair[1]),seed=`${d.turns}|${pair.map(m=>m.uid).join('|')}|${turn}`;
  if(hash32(seed)%100<score){const pid=hash32(seed+'|pid')>>>0,baby=eggSpeciesForParents(pair,pid);if(baby>=1&&baby<=386&&monById.has(baby)){const eggSeq=++d.eggSeq,bredMoves=breedMoves(baby,pair);d.eggs.push({id:`egg-${eggSeq}`,species:baby,turnsLeft:Math.max(3,Math.min(8,Math.ceil((biologyById.get(baby)?.eggCycles||20)/4))),parents:pair.map(m=>m.uid),ivs:inheritIVs(pair,seed),moves:bredMoves,personality:pid});d.ready=true;}}
 }
 data(w).revision++;validate(w);
 if(!ownedWorld)return w;
 world.经典设施=w.经典设施;
 return world;
}
function compatibility(a,b){if(a.uid===b.uid||!eligibleBreed(a,b))return 0;const owner=mon=>mon.原训练家编号??mon.训练家编号??'player';const same=String(owner(a))===String(owner(b));const sameSpecies=species(a)===species(b);return same?(sameSpecies?50:20):(sameSpecies?70:50);}
function babySpecies(id){let current=dexByNum.get(id),baby=id;for(let step=0;step<5&&current?.prevo;step++){const prevo=dexByKey.get(current.prevo.toLowerCase());if(!prevo?.num)break;baby=prevo.num;current=prevo;}return baby;}
function eggSpeciesForParents(parents,pid){const mother=parents.find(mon=>species(mon)!==132&&gender(mon)==='female')||parents.find(mon=>species(mon)!==132)||parents[0];if(!mother)return null;let eggSpecies=babySpecies(species(mother));if(eggSpecies===29&&(pid&0x8000))eggSpecies=32;else if(eggSpecies===314&&(pid&0x8000))eggSpecies=313;const incenseParents=parents.map(mon=>mon?.携带道具);if(eggSpecies===360&&!incenseParents.includes('laxincense'))eggSpecies=202;else if(eggSpecies===298&&!incenseParents.includes('seaincense'))eggSpecies=183;return eggSpecies;}
function inheritIVs(parents,seed){const vals=Object.fromEntries(KEYS.map((k,i)=>[k,hash32(`${seed}|iv|${i}`)%32]));const keys=KEYS.slice();for(let n=0;n<3;n++){const j=hash32(`${seed}|select|${n}`)%(keys.length-n),stat=keys[j];[keys[j],keys[keys.length-1-n]]=[keys[keys.length-1-n],keys[j]];const p=parents[hash32(`${seed}|parent|${n}`)%2];vals[stat]=p.个体值?.[stat]??vals[stat];}return vals;}
function breedMoves(speciesId,parents){const out=[],eggMoves=new Set(eggMoveTable[speciesId]||[]),ditto=parents.find(m=>species(m)===132),other=ditto&&parents.find(m=>m!==ditto),dad=ditto?(gender(other)==='female'?ditto:other):parents.find(m=>gender(m)==='male'),mom=ditto?(dad===ditto?other:ditto):parents.find(m=>gender(m)==='female'),fatherMoves=(dad?.招式||[]).map(m=>m.id),motherSet=new Set((mom?.招式||[]).map(m=>m.id)),add=id=>{if(id&&!out.includes(id))out.push(id);};for(const id of fatherMoves)if(eggMoves.has(id))add(id);for(const id of fatherMoves)if(growth.canLearnMachine(speciesId,id))add(id);for(const id of fatherMoves)if(motherSet.has(id)&&growth.canLearnLevelMove(speciesId,id))add(id);return out;}
function grantLighthouseEgg(world){world.经典设施=ensure(world).经典设施;const s=data(world),d=s.daycare;if(d.eggs.length>=99)throw Error('蛋的收容空间已满，请先孵化或腾出空间，再领取灯塔的蛋。');const id=`egg-${++d.eggSeq}`;d.eggs.push({id,species:147,turnsLeft:8,sizeMark:'lighthouse-giant-dratini',parents:[],personality:hash32(id+'|lighthouse'),description:'灯塔救护培育的迷你龙蛋：蛋壳较大，带海浪般的蓝色纹路；与雾中来客的关联未获证实。孵化后是巨型迷你龙，体型仅影响外观。'});s.revision++;validate(world);return id;}
function grantTogepiEgg(world){world.经典设施=ensure(world).经典设施;const s=data(world),d=s.daycare;if(d.eggs.length>=99)throw Error('蛋的收容空间已满，请先孵化或腾出空间，再接受托付。');const id=`egg-${++d.eggSeq}`;d.eggs.push({id,species:175,turnsLeft:3,parents:[],personality:hash32(id+'|oak-togepi'),description:'大木研究所助手托付的波克比蛋：保持温暖，等待它自己破壳。'});s.revision++;validate(world);return id;}
module.exports={ensure,validate,view,options,tutorView,apply,advanceDaycareTurn,grantLighthouseEgg,grantTogepiEgg,trades:TRADES,_breeding:{babySpecies,eggSpeciesForParents,breedMoves,sexFromPersonality}};
