'use strict';

const {catalog}=require('./engine.cjs');
const {currentActionText}=require('./scene-action-text.cjs');
const townScenes=require('./kanto-town-field-scenes.cjs');
const mistyRelay=require('./misty-splash-relay.cjs');
const oldDefinitions=[...require('./public/data/sevii-field-scenes.json'),...require('./public/data/ordinary-field-scenes.json'),...require('./public/data/character-duel-scenes.json'),...townScenes.definitions,
 {id:'oak-forest-traces',questId:'oak-open-field',stage:1,node:'viridian-forest',title:'风停以后，留下了什么',
  description:'在常青森林与小黄完成一次脚印观察，代替再收服两只样本。',actor:'小黄（特别篇）',portraitId:'manga-yellow',sceneTag:'stage-grass',musicEvent:'quietReflection',
  prop:{kind:'grass',name:'草叶观察页',clues:{wait:'风停了，折痕还在',compare:'两簇草倒向不同方向',uncertainty:'物种栏留空',distance:'记下伙伴的停步点'}},
  continuity:{probes:{
   wait:'风歇了，声音也停了，可叶子还弯着。它们可能碰巧发生在一起。你会等到什么线索，才把两件事连起来？先让伙伴选个观察的位置。',
   compare:'一簇向内弯，别的草顺着风倒。宝可梦踩过会这样，落下的枝条也能压出这个弯。你会再看哪里？先给伙伴留出观察的位置。'
  },outcomes:{
   uncertainty:{stance:'把眼前的痕迹与物种猜测分开记',cost:'物种栏空着，下一位调查者得再找能辨认的痕迹。',promise:'小黄答应把空格连同观察页一起交给博士。',question:'下次再听到同样的声音，你会先比对哪一处痕迹？'},
   distance:{stance:'先保留伙伴自愿停下的位置',cost:'停步点能帮助复查，却不能用来判断是哪一种宝可梦经过。',promise:'小黄答应把停步点另记在图边，旁边注明那是同行伙伴留下的观察。',question:'如果换一位伙伴却在更近的地方停下，你会怎样记下两次观察？'}
  }},
  opening:'小黄停在一片被压弯的草叶旁。声音还在，可她指了指另一边完好的叶尖。',
  steps:[
   {id:'listen',text:'“先别追。你听见的是它，还是风把别处的声音送过来了？”',emotion:'好奇',choices:[
    {id:'wait',label:'先等风停下来',text:'你和伙伴在原地等了一阵。风弱下去以后，声音停了，那片压弯的草叶却没有弹回来。',reply:'这两件事可以分开记。声音走了，痕迹还在。'},
    {id:'compare',label:'对照两边草叶的方向',text:'你从两侧看过去。较远的草叶随风倒向同一边，眼前这一簇却向内弯着。',reply:'你没有只看最显眼的地方。那一簇和旁边确实不一样。'}
   ]},
   {id:'partner',text:'小黄退开一点，给你的伙伴留出观察的位置。“这次让它选靠近的方向吧。”',emotion:'关心',partner:true},
   {id:'note',text:'小黄拿出一张空白页。那一格原本只印着“发现的物种”。“要是有人只读这一格，会漏掉我们刚才看见什么？”',emotion:'认真',choices:[
    {id:'uncertainty',label:'写下两种解释，把物种栏留空',text:'你把声音和草叶的方向分别记下，在物种栏留下了一个空格。',reply:'我会记得这个空格。以后有人来核对，就知道我们在哪里还没弄明白。'},
    {id:'distance',label:'补记伙伴选择停下的距离',text:'你在记录边上标出伙伴停步的位置，没有把它再往草里推。',reply:'它停下来的地方，也是一条观察。博士的表格该留得下这一点。'}
   ]}
  ]},
 {id:'ash-rain-route',questId:'ash-path-notes',stage:1,node:'viridian-forest',title:'小智画错的那道箭头',
  description:'在森林和小智复核雨后的岔路，代替新收服一只飞行属性宝可梦。',actor:'小智',portraitId:'trainer_ash',sceneTag:'stage-grass',musicEvent:'forestPatrol',
  prop:{kind:'map',name:'雨后的岔路草图',clues:{ground:'脚印在树根前转弯',shade:'坡坎隔开两片空地','keep-error':'旧箭头保留，注明误差','safe-route':'只改核对过的一段，未走的岔口留白'}},
  echo:{from:'oak-forest-traces',lines:{
   uncertainty:'你和小黄这页笔记把物种栏空着。那我也先别在这儿写“能走”。皮卡丘，我们再看一眼。',
   distance:'你们这页还写了伙伴停下的位置。皮卡丘，你要是走到哪儿觉得不稳，就叫我一声。'
  },followThrough:{
   uncertainty:'小智用笔尖指着那道箭头。“小黄肯空着一格，我也给没走到的岔口留个问号。已核对的这一截，你会怎么改？”',
   distance:'小智沿着伙伴刚才观察的位置比了一下。“先把停步点标在图边，皮卡丘走到这儿也能照着看。至于箭头，你会怎么改？”'
  }},
  continuity:{probes:{
   ground:'脚印到了树根就转开，积水还在。它们能帮我们找回走过的地方。小智挪开一步：“那再往前呢？先让伙伴试试哪里能站稳。”',
   shade:'那道坡坎把两块空地分开了。从树影里看得出高低，还看不出脚底稳不稳。小智压平纸：“站在刚才的位置还会看错吗？先让伙伴找个能站住的位置。”'
  },outcomes:{
   'keep-error':{stance:'让后来者看得出旧箭头错在哪里',cost:'旧线和批注得一起读，接过图的人要多核对一眼。',promise:'小智答应再拿这张图带路时，先指给人看那道有批注的旧箭头。',question:'如果有人只看箭头就要迈过去，你会先指出哪条亲眼核对过的线索？'},
   'safe-route':{stance:'把可复查的这一段和未走到的岔口分开画',cost:'图在岔口断开，想继续走的人得自己到那里复查。',promise:'小智答应走过留白的那一段以后，再决定要不要把新线接上。',question:'等雨停了再来，你会先重看已画的路，还是从留白的岔口继续核对？'}
  }},
  opening:'小智把洇开的路线草图压在石头上。皮卡丘扒着纸角，正好挡住那道画得最肯定的箭头。',
  steps:[
   {id:'landmark',text:'“我记得从这里能绕过去。”小智说完，又看了看被雨水冲歪的路标。',emotion:'紧张',choices:[
    {id:'ground',label:'沿地面核对脚印和树根',text:'脚印在树根前折向另一边，箭头所指的空地上只有积水。小智顺着痕迹走了两步，停了下来。',reply:'……是我把直线画得太容易了。伙伴走的路和笔画出来的不一样。'},
    {id:'shade',label:'先看树冠投下的阴影',text:'你顺着树冠间的亮处观察。草图漏掉的一道坡坎，把两块看似相连的空地隔了开来。',reply:'从这里一眼看过去，真的很像连着。得换个位置才看得清。'}
   ]},
   {id:'partner',text:'小智收起急着带路的手势。“让你的伙伴试着选一条走得稳的路。我和皮卡丘跟着看。”',emotion:'期待',partner:true},
   {id:'revision',text:'小智把笔递到你面前，那道旧箭头还没有擦掉。',emotion:'认真',choices:[
    {id:'keep-error',label:'保留旧箭头，旁边标出走错的原因',text:'你保留了旧线，只在旁边批注刚才核对过的障碍。小智认真地又看了一遍。',legacyText:'你保留了旧线，在旁边补上坡坎和积水的位置。小智认真地又看了一遍。',legacyObserved:'你选择保留旧箭头，并在图边留下批注。',reply:'别替我擦得太干净。下一个拿到这张图的人，该知道我为什么画错。'},
    {id:'safe-route',label:'只重画已核对的一段，圈起还没走到的岔口',text:'你沿刚核对过的这一段改画短线，在未走到的岔口收笔。皮卡丘把压住纸的爪子挪开了。',legacyText:'新线绕过积水，停在你们尚未走到的岔口。皮卡丘把压住纸的爪子挪开了。',legacyObserved:'你选择重画一段路线，并在尚未走到的岔口收笔。',reply:'这里先不画了。等真的走过，再把它接上。'}
   ]}
  ]},
 {id:'rocket-missing-column',questId:'rocket-cargo-ledger',stage:1,node:'lavender',title:'货单上没有写的名字',
  description:'在紫苑镇核对货单、封条和运输说法，代替捕捉毒属性样本。',actor:'匿名线人',portraitId:'informant-closed-ledger',sceneTag:'rocket-base',musicEvent:'rocketInvestigation',
  prop:{kind:'ledger',name:'没有签名的货单',clues:{seal:'封条留着两次压痕',weight:'重量变化缺少开箱记录','separate-identity':'证据和姓名分开存放','mark-source':'注明匿名来源，保留未核部分'}},
  continuity:{probes:{seal:'两次压痕没有告诉我们是谁开的箱。有人催你交出名字时，你愿意先核对痕迹吗？先让伙伴留意走廊。',weight:'重量和时间对不上，去向仍不知道。有人催你写结论时，你会把那格留空吗？先让伙伴留意走廊。'},outcomes:{
   'separate-identity':{stance:'让证据独立接受核查，姓名另行保管',cost:'名字与证据分开，核对身份可能更慢，也需要有人保管另一页。',promise:'线人答应先保管姓名页，是否公开仍要再征求她的同意。',question:'如果调查者坚持先见姓名才肯看证据，你会怎样回应？'},
   'mark-source':{stance:'标明匿名来源，把口述与可复核部分分开',cost:'保留匿名和未核部分，副本暂时不能替代完整证言。',promise:'线人答应下次带来能核对的材料，不保证一定找得到。',question:'如果下一份材料也无法核实，你愿意让结论继续留空吗？'}}},
  opening:'线人把一张抹掉了姓名的货单放在灯下。数量和重量都齐全，领走货物的那一栏却是空的。',
  steps:[
   {id:'evidence',text:'“你先看哪里？”她的手还压着纸角，仿佛随时准备把它拿回去。',emotion:'紧张',choices:[
    {id:'seal',label:'先对照封条上的二次压痕',text:'封条边缘留着两道不同方向的压痕。第一次盖章之后，这只箱子又被打开过。',reply:'对。货单能照抄，压痕抄不了。先别替我写是谁开的。'},
    {id:'weight',label:'核对重量变化与装卸时间',text:'你把两次重量和装卸时间并排记下。重量变小的那一次，货单上没有对应的开箱记录。',reply:'少的那一截不是一句“正常损耗”就能解释的。但这还不能证明去了谁那里。'}
   ]},
   {id:'partner',text:'走廊传来脚步声。线人把纸放低一点，留出位置让你的伙伴先辨认动静。',emotion:'认真',partner:true},
   {id:'custody',text:'她指着那一栏空白。“下一份记录，会不会又只记住一个替人背锅的名字？”',emotion:'失落',choices:[
    {id:'separate-identity',label:'把证据和线人的姓名分开保存',text:'你分别记录了可复核的痕迹和材料来源，把她的姓名留在另一页。',reply:'那就先查箱子经过了哪里。等证据能自己站住，再来问我愿不愿意留下名字。'},
    {id:'mark-source',label:'保留匿名来源，并写清尚未核实的部分',text:'你在副本上写明“来源待核”，把已经核对和仍属口述的部分分开。',reply:'你没有拿“相信我”代替核对。我反而愿意把下一件事讲下去了。'}
   ]}
  ]},
 {id:'brock-balance-mark',questId:'brock-stone-practice',stage:1,node:'pewter',title:'滚石在哪条线停下',
  description:'在尼比道馆和小刚校准训练滚石，代替另行收服小拳石。',actor:'小刚',portraitId:'brock',sceneTag:'gym:pewter',musicEvent:'gymInterior',
  prop:{kind:'stone',name:'滚石训练台',clues:{slope:'坡度放缓，滚石停在线前',chalk:'沿磨痕补回粉线','stop-rule':'看不清停步线，就暂停','keep-attempts':'两次落点分别记录'}},
  continuity:{probes:{slope:'放缓坡度后石头停住了，但条件变了就不能假定还会停在这里。你会在什么情况下叫停？先让伙伴看看线。',chalk:'补线后才看见小拳石以前会伸手。训练不能总靠它补救；你觉得什么时候应该暂停？先让伙伴看看线。'},outcomes:{
   'stop-rule':{stance:'看不清停步线就暂停，给练习留退路',cost:'暂停会让等待练习的人多等一会，也需要有人重新标线。',promise:'小刚答应下次看不清线时先暂停，再和练习者核对。',question:'如果有人急着练完，坚持不用暂停，你会怎样解释这条规则？'},
   'keep-attempts':{stance:'保留不同条件的两次试验，不把结果混成一次',cost:'分开记录要花时间，旧表也不能直接拿来比较。',promise:'小刚答应下次调整条件时继续分开记录。',question:'如果下一次结果正好相反，你会保留它还是先当成偶然？'}}},
  opening:'小刚把两条浅色线画在石台上。最靠里的那条被磨掉一截。小拳石抱着一块练习用的圆石，等小刚移开脚。',
  steps:[
   {id:'test',text:'先看它怎么停。你想换坡度，还是先核对那条被磨浅的线？',emotion:'认真',choices:[
    {id:'slope',label:'换缓坡，再放一次练习石',text:'小刚抽掉一片垫石。圆石慢下来，在两条线之间摆了两下才停。小拳石这回没有伸手。',reply:'换的是坡，不是伙伴的力气。把两次分开写，才知道下次该调什么。'},
    {id:'chalk',label:'沿磨痕重画停步线',text:'你沿磨痕补上粉线。圆石刚滚过一半，小拳石就把手移到了那段断口上。',reply:'它已经知道那里容易滑。我以前把那一下补手，当成每次都能做到。'}
   ]},
   {id:'partner',text:'你来选一位伙伴。它只要帮我们看清哪儿该停，不必接住这块石头。',emotion:'关心',partner:true},
   {id:'record',text:'小刚把一张训练表翻到背面。正面有距离和次数，没有一栏写着什么时候该停。',emotion:'认真',choices:[
    {id:'stop-rule',label:'给训练表加一条暂停规则',text:'你在表背面写下：看不清停步线，就停下重新标线。小刚把这句话抄到了入口边的木牌上。',reply:'下一位练习的人也能照着做。规则应该给人留退路。'},
    {id:'keep-attempts',label:'留下两次测试和各自条件',text:'你把两次试验分开记录，写清坡度和粉线位置。小刚在两行旁各画了一个落点。',reply:'我会留着两行。下次有人问为什么改坡，我们手里有回答。'}
   ]}
  ]},
 {id:'misty-waterline',questId:'misty-water-memory',stage:0,node:'cerulean',title:'水线下的三寸',
  description:'在华蓝道馆和小霞校准浅水训练区，代替新收服水属性样本。',actor:'小霞',portraitId:'misty',sceneTag:'gym:cerulean',musicEvent:'gymInterior',
  prop:{kind:'water',name:'浅水区标牌',clues:{steps:'水线下还有一级台阶',duck:'可达鸭找到了浅水入口','water-marker':'标牌对准水深变化','shore-marker':'返岸箭头对准台阶'}},
  echo:{from:'brock-balance-mark',lines:{
   'stop-rule':'这条是你和小刚写的暂停规则？那这里也加一条。可达鸭一停，我们就把浮标往回挪。',
   'keep-attempts':'尼比道馆那页把两次滚石的条件分开记了。我也留两格，昨天的水位和今天的各写一边。'
  }},
  continuity:{probes:{steps:'台阶下藏着落差，水面上却看不出来。怎么让第一次来的伙伴也知道何时能退回去？先让你的伙伴决定在哪里观察。',duck:'可达鸭自己找到了台阶，但别的伙伴不一定会选同一条路。我们该怎样让它们知道还有退路？先让你的伙伴决定在哪里观察。'},outcomes:{
   'water-marker':{stance:'先让训练者看见水深变化，并留出可修改的水位',cost:'水位会变，标牌需要反复校准；返岸路线还要另行说明。',promise:'小霞答应下次训练前重新核对水位。',question:'如果水位突然变化，你愿意先停课重测，还是先带大家回岸？'},
   'shore-marker':{stance:'先让伙伴知道从哪里可以回岸',cost:'返回箭头不能代替水深标记，落差仍需口头提醒。',promise:'小霞答应下次先向新来的伙伴指出返岸台阶。',question:'如果伙伴不愿意靠近台阶，你会怎样给它留另一种选择？'}}},
  opening:'小霞把漂浮标牌捞到池边。可达鸭扶着栏杆，脚尖试了两次也没迈下去。标牌的箭头还指着深水。',
  steps:[
   {id:'measure',text:'这条线是昨天贴的。我想再试一次。先量台阶，还是看看它愿意从哪里下水？',emotion:'好奇',choices:[
    {id:'steps',label:'从台阶边量水深',text:'你顺着台阶一点点量。浅水下藏着一道短落差，水面上看不出来。小霞把原来的刻度抹掉。',reply:'地图少画了一级。有谁想跟着我走，我得先把这一级说清楚。'},
    {id:'duck',label:'在池边等可达鸭自己找入口',text:'可达鸭在深水箭头前停了一下，转向露出一点水面的台阶。它走下一级，回头看看你们。',reply:'原来它刚才在找脚能踩到的地方。好，我们把它走的这段记下来。'}
   ]},
   {id:'partner',text:'你的伙伴要不要也试试？在岸上看就可以。只要它想退，我就把浮标移开。',emotion:'关心',partner:true},
   {id:'marker',text:'小霞拿着两块标牌，一块可以移，另一块会钉在入水的栏杆边。你来决定第一块写什么。',emotion:'认真',choices:[
    {id:'water-marker',label:'先标出水深变化的位置',text:'你把可移动的标牌放在短落差前。小霞留了一格可以擦掉的水位数。',reply:'下场雨还得改。以后每次先校准，再教新来的伙伴。'},
    {id:'shore-marker',label:'先标出可以退回岸上的台阶',text:'你把返回箭头对准可达鸭找到的台阶。它顺着箭头晃回干地，自己抖掉了脚上的水。',reply:'从哪儿上岸也得有人教。下次我会把回来的路先指给大家看。'}
   ]}
  ]}

];
const phrasing={
 wait:['等风小一点','等风停','等风过去','先听一会','先别追'],
 compare:['比较草叶','对照草叶','看草叶方向','看看哪边草倒了'],
 uncertainty:['留空物种','物种栏留空','不写物种','不确定就留空'],
 distance:['记录停步距离','记它停在哪里','记伙伴停下的位置'],
 ground:['看脚印','查脚印','沿着树根看','跟着脚印'],
 shade:['看树荫','看树冠','看阴影','换个高处看看'],
 'keep-error':['留着旧箭头','保留旧线','保留旧箭头','留下画错的地方'],
 'safe-route':['重画路线','重画可走的路线','只改已核对的路','画一条安全的路','圈起没走过的地方','标出没核实的岔口'],
 seal:['先查封条','看压痕','查看封条','看看盖章痕迹'],
 weight:['核对重量','看重量','比对装卸时间','对一下称重'],
 'separate-identity':['把名字单独保存','把姓名另存','把名字分开记','把证据和名字分开'],
 'mark-source':['标成来源待核','保留匿名','记下还没核实的部分','不公开来源'],
 slope:['换个缓坡','把坡放缓','换缓坡','降低坡度'],
 chalk:['重画粉线','补上粉线','看磨痕','标出旧磨痕'],
 'stop-rule':['加一条暂停规则','看不清就停','写下暂停条件'],
 'keep-attempts':['记两次条件','保留两次记录','留下两次测试'],
 steps:['量台阶','量水深','先测水深','量台阶落差'],
 duck:['等可达鸭自己','让可达鸭找入口','看看可达鸭从哪下水'],
 'water-marker':['标水深','标落差','标出水深变化'],
 'shore-marker':['标回岸','画返回箭头','标出上岸位置','标出可以退回岸'],
 'swap-tags':['交换纸签','换一下纸签','把纸签对调','调换东和西的标签'],
 'block-draft':['挡住窗缝','先挡风','把屏风移到窗前','用屏风挡风'],
 'record-order':['先写预测再观察','先亮出预测页','先预测后观察','先把预测写下来'],
 'visitor-test':['让访客自己试','让访客先观察','把机关交给访客','让来访者换纸签']

};
const shortScenes=require('./public/data/journey-short-scenes.json');
const shortQuestIds=new Set(shortScenes.map(scene=>scene.questId));
const mergedQuestIds=new Set([...require('./public/data/npc-quests.json'),...require('./public/data/deep-quests.json')].filter(quest=>quest.mergedInto).map(quest=>quest.id));
const definitions=[...oldDefinitions.filter(scene=>!shortQuestIds.has(scene.questId)&&!mergedQuestIds.has(scene.questId)),...shortScenes];
const byId=new Map(definitions.map(scene=>[scene.id,scene]));
const copy=value=>structuredClone(value);
const recordFor=(world,id)=>world?.委托?.现场记录?.[id];
const questRecord=(world,scene)=>scene.questKind==='ordinary'?world?.委托?.记录?.[scene.questId]:world?.委托?.深度记录?.[scene.questId];
const questStage=(scene,quest)=>scene.questKind==='ordinary'?0:quest?.stage;
function matchesQuest(scene,quest){
 if(scene.questId==='misty-water-memory'&&quest?.mistyFlow===2)return false;
 return scene.questKind!=='ordinary'||
  scene.optional===true&&quest&&quest.flowVersion===undefined&&quest.fieldScene===undefined||
  quest?.flowVersion===scene.flowVersion&&quest?.fieldScene===scene.id;
}
const availableMons=world=>(world.队伍||[]).filter(mon=>mon.当前HP>0);
function alternativeFor(questId,stage){
 const scene=definitions.find(scene=>scene.questKind!=='ordinary'&&scene.questId===questId&&scene.stage===stage);
 return scene?{sceneId:scene.id,title:scene.title,description:scene.description}:null;
}
function eligible(world,scene){
 const quest=questRecord(world,scene);
 if(scene.requiresClear&&world.剧情?.场地服务?.cleared?.[scene.requiresClear]!==true)return false;
 if(scene.id==='oak-forest-traces')return false; // Merged into the actual Yellow rescue.
 if(scene.id==='oak-first-partner'&&require('./early-journey.cjs').careerCatches(world)<3)return false;
 return world?.剧情?.初始御三家已选===true&&world.战斗?.状态==='finished'&&world.地图?.节点===scene.node&&
  ['active','ready'].includes(quest?.status)&&matchesQuest(scene,quest)&&questStage(scene,quest)===scene.stage&&availableMons(world).length>0;
}
function validHistory(scene,record){
 if(scene.questKind==='ordinary'&&(record?.questKind!=='ordinary'||record.questFlowVersion!==scene.flowVersion||
  record.status==='completed'&&(!Number.isSafeInteger(record.completedEventSerial)||record.completedEventSerial<0)))return false;
 if(!record||record.version!==1||record.questId!==scene.questId||record.questStage!==scene.stage||
  !Number.isSafeInteger(record.questAcceptedTurn)||record.questAcceptedTurn<1||!Number.isSafeInteger(record.revision)||
  !Array.isArray(record.history)||record.history.length>scene.steps.length||record.revision!==record.history.length)return false;
 let turn=record.questAcceptedTurn;
 for(const [index,entry]of record.history.entries()){
  if(!entry||entry.stepId!==scene.steps[index].id||!Number.isSafeInteger(entry.turn)||entry.turn<turn||
   typeof entry.text!=='string'||entry.text.length>700||typeof entry.reply!=='string'||entry.reply.length>350)return false;
  turn=entry.turn;
  if(scene.steps[index].partner){
   if(entry.choiceId!=='partner'||typeof entry.uid!=='string'||!entry.uid||entry.uid!==record.partner?.uid||
    typeof record.partner.name!=='string'||!Number.isInteger(record.partner.speciesId)||
    !catalog.species.some(species=>species.id===record.partner.speciesId)||typeof record.partner.shiny!=='boolean')return false;
  }else{
   const authored=scene.steps[index].choices.find(choice=>choice.id===entry.choiceId);
   if(!authored||entry.uid!==undefined)return false;
  }
 }
 if(record.outcome!==undefined){
  const expected=scene.continuity?.outcomes?.[record.history.at(-1)?.choiceId];
  if(record.status!=='completed'||!expected||!record.outcome||Object.keys(record.outcome).length!==Object.keys(expected).length||
   Object.entries(expected).some(([key,value])=>record.outcome[key]!==value))return false;
 }
 return record.status==='active'&&record.history.length<scene.steps.length||
  record.status==='completed'&&record.history.length===scene.steps.length&&record.completedTurn===turn;
}
function completedRecord(world,scene,turn){
 if(!scene)return null;
 const record=recordFor(world,scene.id),quest=questRecord(world,scene);
 return matchesQuest(scene,quest)&&validHistory(scene,record)&&record.status==='completed'&&record.questAcceptedTurn===quest?.acceptedTurn&&questStage(scene,quest)>=scene.stage&&record.completedTurn<=turn?record:null;
}
function ordinaryCompletion(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=definitions.find(row=>row.questKind==='ordinary'&&row.questId===questId&&row.id===quest?.fieldScene);
 if(!scene||!matchesQuest(scene,quest))return null;
 const record=completedRecord(world,scene,turn);
 return record?{sceneId:scene.id,completedTurn:record.completedTurn,partner:copy(record.partner),choices:record.history.map(row=>row.choiceId)}:null;
}
const gymLessons=new Map([
 [1,{sceneId:'misty-pausing-place',badge:'蓝色徽章',review:'站在池边看，和站在对面等那一招，感觉不一样吧？下次示范，我会让来的人先挑好位置。',choices:{
  'tell-whole-class':{move:'waterpulse',reply:'轮到我们的道馆单打时，我会先用水之波动示范一遍。你可以先看看水花落在哪里，再决定怎么应对。'},
  'private-check':{move:'protect',reply:'轮到我们的道馆单打时，我先用守住留一拍。你可以趁这时候看看场地，再决定怎么打。'}
 }}],
 [3,{sceneId:'erika-garden-margins',badge:'彩虹徽章',review:'庭园里有些差异要慢慢看。在场上也一样。先看清光照和站位，再决定下一步。',choices:{
  'share-conditions':{move:'sunnyday',reply:'公开的记录先从光照说起吧。想打道馆单打的话，大食花会先用大晴天。你那边的火系招式也会变强，这点也该写上。',opening:'大食花，让日光照进来。晴天对我们双方都有影响，看看你会怎么用。'},
  'keep-open':{move:'protect',reply:'我们给还看不清的角落留一拍。想打道馆单打的话，大食花会先用守住。你可以趁这一拍观察，也可以按自己的节奏出手。',opening:'大食花，先守住。给对面的伙伴留一拍，让它自己决定怎么开场。'}
 }}],
 [5,{sceneId:'sabrina-unspoken-invitation',badge:'金色徽章',review:'我说的是我准备怎么出招。你和伙伴怎样应对，得等你们真的出手，我才知道。',
  opening:name=>`勇基拉，第一招用${name}。我会先按说好的做。你们怎样应对，由你们决定。`,choices:{
  'private-stop':{move:'reflect',reply:'停步牌就留在桌内侧。你愿意打道馆单打的话，我请勇基拉先用反射壁，挡住一部分物理攻势。第一拍留给你看看，再决定怎么应对。'},
  'public-pause':{move:'psybeam',reply:'既然把话写到了门口，我也把开场招式先说清楚。你愿意打道馆单打的话，勇基拉会先用幻象光线。知道我要做什么，你可以按自己的打法接。'}
 }}]
]);
const gymByLessonScene=new Map([...gymLessons].map(([gym,lesson])=>[lesson.sceneId,gym]));
function gymLesson(world,gym,turn=Number.MAX_SAFE_INTEGER){
 const lesson=gymLessons.get(gym);
 if(!lesson||world.设置?.battleMode==='doubles'||world.训练家?.徽章?.includes(lesson.badge))return null;
 const scene=byId.get(lesson.sceneId),record=completedRecord(world,scene,turn);
 const choice=lesson.choices[record?.history.at(-1).choiceId];
 if(!choice)return null;
 const name=catalog.moves[choice.move].name;
 const opening=choice.opening||lesson.opening?.(name);
 return {...choice,name,openingLine:opening?{speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:opening}:null};
}
function recordGymLesson(world,battle,turn){
 const encounter=world.遭遇;
 if(encounter.类型!=='gym'||!encounter.openingMove||!gymLessons.has(encounter.道馆))return;
 const first=require('./battle-report.cjs').duelMoments(battle).find(row=>row.side==='opponent'&&row.turn===1);
 if(first)world.战斗.道馆示范={gym:encounter.道馆,actor:first.actor,move:first.move,turn};
}
function gymLessonReview(world,turn){
 const round=world.战斗;
 if(round?.状态!=='finished')return null;
 const demo=round.道馆示范||(round.华蓝示范?{...round.华蓝示范,gym:1}:round.金黄示范?{...round.金黄示范,gym:5}:null);
 if(!demo||demo.turn!==turn)return null;
 const lesson=gymLessons.get(demo.gym),scene=byId.get(lesson?.sceneId);
 if(!scene||scene.node!==world.地图?.节点)return null;
 return {turn:demo.turn,questId:scene.questId,speaker:scene.actor,portraitId:scene.portraitId,sceneTag:scene.sceneTag,
  text:`刚才${demo.actor}先用了${demo.move}。`+lesson.review};
}
function echoRecord(world,scene,record,turn){
 const firstTurn=scene.echo?.followThrough&&record?.history[0]?.turn;
 return scene.echo&&completedRecord(world,byId.get(scene.echo.from),firstTurn?Math.min(turn,firstTurn):turn);
}
function availableChoices(step,history){
 return step.choices.filter(choice=>!choice.requires||history.some(entry=>entry.choiceId===choice.requires));
}
function stepQuestion(scene,step,record,earlier,campaign){
 if(step.partner)return scene.continuity?.probes?.[record?.history[0]?.choiceId]||step.text;
 if(campaign&&step===scene.steps.at(-1))return campaign.question;
 if(earlier&&step===scene.steps.at(-1))return scene.echo.followThrough?.[earlier.history.at(-1).choiceId]||step.text;
 return step.text;
}
function battleEcho(world,scene,turn){
 if(!scene.battleEcho)return null;
 const fact=require('./special-encounters.cjs').rivalBattleMemory(world,turn);
 if(!fact)return null;
 const attacker=catalog.species.find(species=>species.id===fact.attacker).name;
 const target=catalog.species.find(species=>species.id===fact.target).name;
 const move=catalog.moves[fact.moveId].name;
 return {...fact,encounterId:'rival-route22',text:scene.battleEcho.replace('{attacker}',attacker).replace('{target}',target).replace('{move}',move)};
}
function observedText(scene,entry){
 const authored=scene.steps.at(-1).choices?.find(choice=>choice.id===entry.choiceId);
 return entry.text===authored?.legacyText?authored.legacyObserved:entry.text;
}
function credit(world,questId,quest,turn=world?.地图?.轮次){
 if(questId==='misty-water-memory'&&quest?.mistyFlow===2)return mistyRelay.credit(world,turn);
 if(!quest||!Number.isSafeInteger(quest.acceptedTurn))return false;
 const scene=definitions.find(scene=>scene.questKind!=='ordinary'&&scene.questId===questId&&scene.stage===quest.stage),record=scene&&recordFor(world,scene.id);
 return Boolean(scene&&validHistory(scene,record)&&record.status==='completed'&&record.questAcceptedTurn===quest.acceptedTurn&&
  record.completedTurn>=Math.max(quest.acceptedTurn,quest.stageTurn||0));
}
// Only the explicitly versioned ordinary commission uses this follow-up. Scene
// completion records an event cursor, so earlier care (even in the same turn)
// cannot be credited after a player later finishes the observation.
function careFollowup(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=definitions.find(row=>row.questKind==='ordinary'&&row.questId===questId&&matchesQuest(row,quest));
 const record=scene&&completedRecord(world,scene,turn);
 if(!record||record.completedEventSerial<(quest.baseline?.eventSerial||0)||record.completedEventSerial>(world.委托?.事件序号||0))return null;
 const care=(world.委托?.事件||[]).find(event=>event.action==='care'&&event.sourceAction==='care'&&event.uid===record.partner.uid&&
  event.serial>record.completedEventSerial&&event.serial>(quest.baseline?.eventSerial||0)&&event.storyTurn>=record.completedTurn&&event.storyTurn<=turn);
 return {sceneId:scene.id,partner:copy(record.partner),completedTurn:record.completedTurn,...(care?{care:copy(care)}:{})};
}
function reaction(mon,scene){
 const {node,id}=scene;
 const species=catalog.species.find(species=>species.id===mon.图鉴编号),name=(mon.闪光?'闪光':'')+mon.昵称;
 if(mon.当前HP<mon.能力值.hp/2)return {text:name+'在近处停下，先把身体靠稳。你也停下来，给它留出休息的位置。',reply:'这也是结果。先照看它，我们用已经看清的部分继续。'};
 if(scene.partnerText)return {text:scene.partnerText.replaceAll('{name}',name),reply:scene.partnerReply};
 if(id==='brock-balance-mark')return {
  text:name+(species?.types.includes('Flying')?'飞到石台外沿，沿粉线掠过一圈，再落回安全的位置。':'在石台旁停下来。石块经过磨痕时，它朝外挪开，把停步线让出来。'),
  reply:'好，我看见它让开的那一下了。以后练习就从这条线外开始。'};
 if(id==='misty-waterline')return species?.types.includes('Water')?{
  text:name+'沿最浅的一级靠近。发现水深变化，它转回台阶边，停下来等你。',
  reply:'它记得退路。浮标再让开一点，这段才够两只伙伴并排回来。'
 }:{
  text:name+'在干燥的栏杆旁停下。水纹撞上台阶时，它往回退了一点，等你把视线移到那一级。',
  reply:'站岸上也能看出来。我把观察点留在这边，谁想看都可以。'
 };
 if(species?.types.includes('Flying'))return {text:name+'轻轻振翅，换到稍高的位置看了一眼，又落回你伸手够得到的地方。',reply:node==='lavender'?'它没有急着追那个声音。先确认这里安全，再收好记录。':'从高处看到的和地面不一样。两边都留着，比只认一条线强。'};
 if(species?.types.includes('Water'))return {text:name+'先试了试脚下的湿地，沿着边缘挪了半步。你顺着它留出的空隙看过去。',reply:'它在试脚下的条件。等它站稳，我们再往前一步。'};
 return {text:name+'在你面前走了两步，又回头看你。你放慢脚步，沿着它停下的位置重新观察。',reply:node==='lavender'?'你们都没有急着冲出去。把看见的和猜到的分开，接下来才有得查。':'它不是照着纸上的箭头走。先记下它在哪里停过。'};
}
function project(world,scene,{storyTurn=Number.MAX_SAFE_INTEGER}={}){
 const quest=questRecord(world,scene),saved=recordFor(world,scene.id);
 const record=matchesQuest(scene,quest)&&validHistory(scene,saved)&&saved.questAcceptedTurn===quest?.acceptedTurn&&saved.history.every(entry=>entry.turn<=storyTurn)?saved:null;
 const completed=record?.status==='completed';
 const nextIndex=record?.history.length||0;
 const step=scene.autoPartner&&scene.steps[nextIndex]?.partner&&scene.steps[nextIndex+1]?scene.steps[nextIndex+1]:scene.steps[nextIndex];
 const last=record?.history.at(-1),revision=record?.revision||0;
 const selected=record?.partner?.uid&&(world.队伍||[]).find(mon=>mon.uid===record.partner.uid);
 const partner=selected||availableMons(world)[0];
 const actorLine=(emotion,text,outfitKey=scene.outfitKey)=>({speaker:scene.actor,portraitId:scene.portraitId,emotion,
  ...(outfitKey?{outfitKey}:{}),text});
 const intro=record?.history.length?[]:[{speaker:'',text:scene.opening}];
 if(scene.questId==='oak-custodian-protocol'&&selected){
  const rescue=require('./early-journey.cjs').rescueMemory(world,selected.uid);
  const first=world.委托?.现场记录?.['oak-first-partner'];
  const champion=world.剧情?.殿堂记录?.league?.team?.find(row=>row.uid===selected.uid);
  if(first?.partner?.uid===selected.uid&&champion?.participated)intro.push(actorLine('微笑',require('./early-journey.cjs').oakPartner(world,selected).reply));
  else if(rescue)intro.push(actorLine('关心',selected.昵称+'，小黄那次解绳有你帮忙。今天也给你留个位置。'));
  else if(first?.status==='completed'&&first.partner?.uid===selected.uid)intro.push(actorLine('微笑',selected.昵称+'，上回来桌边介绍自己的也是你呀。'));
 }

 const earlier=echoRecord(world,scene,record,storyTurn);
 const campaign=townScenes.campaignEcho(world,scene);
 if(intro.length&&campaign)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:campaign.text});
 if(intro.length&&scene.echo){
  const echo=earlier&&scene.echo.lines[earlier.history.at(-1).choiceId];
  if(echo)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:echo});
 }
 const previousBattle=intro.length&&battleEcho(world,scene,storyTurn);
 if(previousBattle)intro.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:previousBattle.text});
 const cue=record?.history.findLast(entry=>scene.prop.clues[entry.choiceId])?.choiceId;
 const fieldCue=scene.id==='sabrina-bell-ledger'?record?.history.find(entry=>entry.choiceId==='swap-tags'||entry.choiceId==='block-draft')?.choiceId||cue:cue;
 const fieldEvidence=record?.history.map(entry=>entry.choiceId).filter(id=>scene.prop.clues[id])||[];
 const fieldProp={kind:scene.prop.kind,name:scene.prop.name,settled:completed,cue:fieldCue||'opening',detail:scene.prop.clues[fieldCue]||scene.prop.clues[cue]||'',evidence:fieldEvidence};
 const replyChoice=last&&scene.steps[record.history.length-1].choices?.find(choice=>choice.id===last.choiceId);
 const reply=last?.reply&&(replyChoice?.replySpeaker?{speaker:replyChoice.replySpeaker,text:last.reply}:
  actorLine(replyChoice?.replyEmotion||'关心',last.reply));
 const entrance=scene.autoPartner&&record?.history.length===2&&record.history[0].stepId==='partner'?record.history[0].text:'';
 const lines=last?[{speaker:'',text:[entrance,observedText(scene,last)].filter(Boolean).join('\n')},...(reply?[reply]:[])]:[];
 if(completed&&record.outcome)lines.push(actorLine('认真',record.outcome.cost+' '+record.outcome.promise));
 if(completed&&scene.id==='ash-rain-route'&&earlier&&world.委托?.记录?.['ash-between-commands']?.status!=='completed'){
  lines.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'好奇',text:'小黄的这页笔记我想再试一次。以后你路过常青市，来空地找我和皮卡丘吧。我们打一场，看看换成对战还有没有用。'});
 }
 const lessonGym=gymByLessonScene.get(scene.id),lesson=completed&&gymLesson(world,lessonGym,storyTurn);
 if(lesson)lines.push({speaker:scene.actor,portraitId:scene.portraitId,emotion:'认真',text:lesson.reply});
 if(step){
  const stakes=step.choices&&scene.continuity?.outcomes&&step.choices.every(choice=>scene.continuity.outcomes[choice.id])?step.choices.map(choice=>scene.continuity.outcomes[choice.id].cost).join(' '):'';
  lines.push(actorLine(step.emotion,[stepQuestion(scene,step,record,earlier,campaign),stakes].filter(Boolean).join(' '),step.outfitKey));
 }
 const choices=completed?[]:step.partner?availableMons(world).map(mon=>({
  id:'quest-scene-act',label:'让'+(mon.闪光?'闪光':'')+mon.昵称+'来试试',enabled:true,
  payload:{sceneId:scene.id,revision,choiceId:'partner',uid:mon.uid}
 })):availableChoices(step,record?.history||[]).map(choice=>({id:'quest-scene-act',label:choice.label,enabled:true,payload:{sceneId:scene.id,revision,choiceId:choice.id}}));
 if(completed&&scene.id==='oak-first-partner')choices.push({id:'quest-turn-in',label:'收下围巾与经验分享装置',enabled:true,payload:{questId:scene.questId}});
 if(completed&&scene.id!=='oak-first-partner'&&(scene.questKind==='ordinary'||shortScenes.some(row=>row.id===scene.id)||quest?.status==='ready')){
   const deep=scene.questKind!=='ordinary';
   const definition=deep?require('./public/data/deep-quests.json').find(q=>q.id===scene.questId):null;
   if(definition?.duel&&!require('./quest-duels.cjs').completed(world,definition,quest,storyTurn))choices.push(...require('./quest-duels.cjs').options(world,{storyTurn}).filter(option=>option.payload.questId===scene.questId));
   else choices.push({id:deep?'deep-quest-claim':'quest-turn-in',label:'收下谢礼',enabled:true,payload:deep?{deepQuestId:scene.questId,choiceId:quest.choiceId}:{questId:scene.questId}});
 }
 if(completed)choices.push({id:'story-converse',label:'和'+scene.actor+'聊聊刚才的选择（可选）',payload:{fieldSceneId:scene.id}});
 return {id:scene.id,questId:scene.questId,title:scene.title,...(scene.optional===true?{optional:true}:{}),kind:completed?'complete':'clue',summary:scene.title,
  speaker:scene.actor,portraitId:scene.portraitId,sceneTag:scene.sceneTag,musicEvent:scene.musicEvent,fieldProp,
  history:record?.history.map(entry=>({...entry,text:observedText(scene,entry)}))||[],text:step?.text||last?.reply||scene.opening,lines:[...intro,...lines],choices,status:completed?'completed':'active',revision,
  ...(lesson?{gymLesson:lessonGym}:{}),
  pokemon:[...(partner?[{id:partner.图鉴编号,uid:partner.uid,name:partner.昵称,shiny:partner.闪光===true,entryFx:false,entrance:last?.uid?'reaction':undefined}]:[]),...(scene.actor==='小智'?[{id:25,uid:'field-ash-pikachu',name:'皮卡丘',shiny:false,owner:'小智',entryFx:false,entrance:revision===0?'companion':undefined}]:[]),
    ...(scene.actor==='小刚'?[{id:74,uid:'field-brock-geodude',name:'小拳石',shiny:false,owner:'小刚',entryFx:false}]:[]),
    ...(scene.actor==='小霞'?[{id:54,uid:'field-misty-psyduck',name:'可达鸭',shiny:false,owner:'小霞',entryFx:false}]:[]),
    ...(scene.companions||[]).map(mon=>({...mon,entryFx:false}))],
  ...(completed?{memory:{actor:scene.actor,turn:record.completedTurn,node:scene.node,partner:record.partner,choices:record.history.map(row=>row.choiceId),text:last.reply}}:{})};
}
function view(world,options={}){
 const aftermath=localAftermath(world,options.storyTurn);
 return [...definitions.filter(scene=>eligible(world,scene)).map(scene=>project(world,scene,options)),
  ...mistyRelay.view(world,options),...aftermath];
}
function options(world,{storyTurn,fieldScenes}={}){
 return (fieldScenes??view(world,{storyTurn})).filter(scene=>scene.status!=='completed').map(scene=>({
  id:'quest-scene-open',label:scene.revisitLabel||(scene.status==='revisit'?'回到华蓝池边':(scene.optional?'可选：':'')+scene.title),
  enabled:true,payload:{sceneId:scene.id}}));
}
function aftermathFor(world,scene,turn){
 if(scene.node!==world.地图?.节点||world.战斗?.状态!=='finished')return null;
 const quest=questRecord(world,scene);
 if(quest?.status!=='completed'||quest.completedTurn>turn)return null;
 const record=completedRecord(world,scene,turn);
 if(!record)return null;
 const decision=record.history.findLast(entry=>entry.stepId==='act');
 const chosen=scene.steps.find(step=>step.id==='act')?.choices.find(choice=>choice.id===decision?.choiceId);
 const gift=scene.gift;
 const returning=(world.委托.探访次数[scene.node]||0)>record.completedVisit;
 if(!returning&&quest.completedTurn!==turn&&record.giftTurn!==turn&&(!gift||record.giftTurn))return null;
 const outcome=project(world,scene,{storyTurn:turn});
 const choices=outcome.choices.filter(choice=>choice.id==='story-converse');
 const revisit=returning&&chosen?.revisit;
 const text=revisit||decision?.reply||outcome.text;
 const lines=[!revisit&&chosen?.replySpeaker&&decision?.reply?{speaker:chosen.replySpeaker,text}:
  {speaker:scene.actor,portraitId:scene.portraitId,text}];
 if(gift){
  if(record.giftTurn){
   if(record.giftTurn===turn)lines.push({speaker:'',fieldProp:null,inventoryProp:{key:gift.item,kind:'gift',icon:'assets/items/'+gift.item+'.png',name:gift.name},text:gift.receipt+' 已收下'+gift.name+' ×1。'});
  }else{
   lines.push({speaker:scene.actor,portraitId:scene.portraitId,text:gift.offer});
   choices.unshift({id:'quest-scene-act',enabled:true,label:'收下'+gift.name,payload:{sceneId:scene.id,revision:record.revision,choiceId:'accept-gift'}});
  }
 }
 return {...outcome,kind:'clue',status:'revisit',revisitLabel:gift?(record.giftTurn?'回访'+scene.actor+' · 礼物已领取':'见'+scene.actor+' · 收下'+gift.name):'再见'+scene.actor+' · '+scene.title,text:lines.at(-1).text,lines,choices,
  revision:record.revision+(record.giftTurn?1:0)};
}
function localAftermath(world,turn=Number.MAX_SAFE_INTEGER){
 return shortScenes.filter(scene=>scene.node===world.地图?.节点).map(scene=>aftermathFor(world,scene,turn)).filter(Boolean);
}
function resolveResponse(world,{sceneId,revision,response,storyTurn,partnerUid}={}){
 if(sceneId===mistyRelay.ID)return mistyRelay.resolve(world,{revision,response,storyTurn});
 const scene=view(world,{storyTurn}).find(row=>row.id===sceneId);
 if(!scene||scene.revision!==revision||scene.status==='completed')throw Error('现场的选项已变化，请查看当前这一步。');
 const choices=scene.choices.filter(row=>row.id==='quest-scene-act'&&row.enabled);
 const clean=value=>String(value||'').normalize('NFKC').replace(/[\s，,。！!、]/gu,'');
 const text=currentActionText(response);
 const negatedBell=scene.id==='sabrina-bell-ledger'&&(/先别|别先/u.test(text)||/^(?:请你?|我)?别/u.test(text));
 if(!text||negatedBell)
  throw Error('请直接说你现在要做什么，或说“选第一个”。');
 const normalized=clean(text);
 const ordinal=/^(?:我)?(?:选|选择)?第([一二三四五六1-6])(?:个|项|种)$/u.exec(normalized);
 if(choices.length===1&&choices[0].payload.choiceId==='accept-gift'&&/收下|接过|接下|接住|我收了|我拿上|放进.*包/u.test(normalized))return choices[0];
 if(ordinal){
  const slot=Number(ordinal[1])||'一二三四五六'.indexOf(ordinal[1])+1;
  if(choices[slot-1])return choices[slot-1];
 }
 const localPhrasing=byId.get(sceneId)?.phrasing||{};
 let matches=choices.filter(row=>[row.label,...(localPhrasing[row.payload.choiceId]||phrasing[row.payload.choiceId]||[])].some(word=>normalized.includes(clean(word))));
 const {mentionedPartners,appearancePreference}=require('./partner-mentions.cjs');
 const appearance=appearancePreference(text),named=mentionedPartners(world.队伍||[],text);
 const selected=named.filter(mon=>appearance===undefined||(mon.闪光===true)===appearance);
 const partnerError=message=>{throw Object.assign(Error(message),{code:'SCENE_PARTNER_UNCLEAR'});};
 const selectedPartner=()=>{
  if(selected.length>1)partnerError('有几位同行伙伴都符合，请叫它的唯一昵称，或说明普通、闪光。');
  if(named.length&&!selected.length)partnerError('同行伙伴中没有符合普通或闪光描述的这一只，请叫它的昵称。');
  const mon=selected[0]||(partnerUid?(world.队伍||[]).find(mon=>mon.uid===partnerUid):null);
  if(mon&&mon.当前HP<=0)partnerError('这位伙伴需要先休息，请选择能够同行的伙伴。');
  return mon;
 };
 if(choices[0]?.payload.choiceId==='partner'&&named.length){
  const mon=selectedPartner();matches=choices.filter(row=>row.payload.uid===mon?.uid);
 }
 if(matches.length===1){
  if(byId.get(sceneId)?.autoPartner){
   const mon=selectedPartner();if(mon)return {...matches[0],payload:{...matches[0].payload,partnerUid:mon.uid}};
  }
  return matches[0];
 }
 throw Error(matches.length?'这句对应多个选择，请说出普通、闪光或选项次序。':'这句还不能确定选择。可以换个说法，或点下面的选项。');
}
function interpret(world,input,{storyTurn=world?.地图?.轮次,partnerUid}={}){
 const text=currentActionText(input);
 if(!text)return null;
 const active=view(world,{storyTurn}).filter(scene=>scene.status==='active'||scene.choices.some(option=>option.payload?.choiceId==='accept-gift'));
 const focus=world.剧情?.对话互动?.focus;
 const scoped=active.filter(scene=>focus?.id===scene.id||focus?.fieldSceneId===scene.id||text.includes(scene.title)||text.includes(scene.speaker));
 const pool=scoped.length?scoped:active.length===1?active:[];
 for(const scene of pool){try{const option=resolveResponse(world,{sceneId:scene.id,revision:scene.revision,response:text,storyTurn,partnerUid});return {action:option.id,payload:option.payload,playerText:text};}catch(error){if(error.code==='SCENE_PARTNER_UNCLEAR')return {action:null,payload:{},playerText:text,reason:error.message};}}
 return null;
}
function replayAutoPartner(world,payload,storyTurn){
 const scene=byId.get(payload?.sceneId);
 if(!scene?.autoPartner||payload.revision!==0||!Number.isSafeInteger(storyTurn)||!eligible(world,scene))return false;
 const record=completedRecord(world,scene,storyTurn);
 if(record?.revision!==2||record.completedTurn!==storyTurn||
    record.history.find(entry=>entry.choiceId!=='partner')?.choiceId!==payload.choiceId)return false;
 if(payload.partnerUid===undefined||payload.partnerUid===record.partner?.uid)return true;
 const partyIndex=(world.队伍||[]).findIndex(mon=>mon.uid===record.partner?.uid);
 const name=(record.partner?.shiny?'闪光':'')+(record.partner?.name||'原先的同行伙伴');
 const position=partyIndex>=0?`（队伍第 ${partyIndex+1} 位）`:'';
 throw Error(`这段现场已经由${name}${position}同行完成。请查看刚才的对白。`);
}
function apply(world,payload,{storyTurn}={}){
 if(payload?.sceneId===mistyRelay.ID)return mistyRelay.apply(world,payload,{storyTurn});
 const scene=byId.get(payload?.sceneId);
 if(payload?.choiceId==='accept-gift'&&scene?.gift){
  const offer=aftermathFor(world,scene,storyTurn)?.choices.find(option=>option.payload?.choiceId==='accept-gift');
  if(!offer||offer.payload.revision!==payload.revision)throw Error('这份礼物目前不能领取。');
  const gift=scene.gift,record=recordFor(world,scene.id);
  require('./journey-rewards.cjs').grant(world,'field-gift:'+scene.id,{[gift.item]:1});
  record.giftTurn=storyTurn;
  world.剧情.现场回执={sceneId:scene.id,turn:storyTurn,revision:record.revision+1,gift:{actor:scene.actor,item:gift.item,name:gift.name,count:1}};
  return world;
 }
 if(!scene||!eligible(world,scene))throw Error('这段现场调查当前不在这里开放。');
 if(!Number.isSafeInteger(storyTurn)||storyTurn<1||storyTurn<questRecord(world,scene).acceptedTurn)throw Error('现场互动需要当前故事轮次。');
 if(replayAutoPartner(world,payload,storyTurn))return world;
 const quest=questRecord(world,scene),prior=recordFor(world,scene.id);
 const record=validHistory(scene,prior)&&prior.questAcceptedTurn===quest.acceptedTurn?copy(prior):
  {version:1,questId:scene.questId,questStage:scene.stage,questAcceptedTurn:quest.acceptedTurn,status:'active',revision:0,history:[]};
 if(scene.questKind==='ordinary'){record.questKind='ordinary';record.questFlowVersion=scene.flowVersion;}
 if(payload.revision===record.revision-1&&record.history.at(-1)?.choiceId===payload.choiceId&&record.history.at(-1)?.uid===(payload.uid||undefined)&&record.history.at(-1)?.turn===storyTurn)return world;
 if(storyTurn<(record.history.at(-1)?.turn||0)||!Number.isInteger(payload.revision)||payload.revision!==record.revision||record.status==='completed')throw Error('现场已经有新的进展，请看当前的对白。');
 const enrollPartner=()=>{
  const step=scene.steps[record.history.length];if(!scene.autoPartner||!step?.partner)return;
  const mons=availableMons(world),mon=payload.partnerUid!==undefined?mons.find(mon=>mon.uid===payload.partnerUid):mons[0];
  if(!mon)throw Error('指定的伙伴当前无法同行，请重新选择能够同行的伙伴。');
  const reacted=reaction(mon,scene),last=record.history.at(-1);
  record.history.push({stepId:step.id,choiceId:'partner',turn:storyTurn,uid:mon.uid,text:last?last.text+'\n'+reacted.text:reacted.text,reply:last?.reply||reacted.reply});record.revision++;
  record.partner={uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true};
 };
 if(scene.steps[record.history.length]?.partner&&payload.choiceId!=='partner')enrollPartner();
 const step=scene.steps[record.history.length],mon=step?.partner?availableMons(world).find(mon=>mon.uid===payload.uid):null;
 const choice=step.partner?payload.choiceId==='partner'&&mon?(scene.id==='oak-first-partner'?require('./early-journey.cjs').oakPartner(world,mon):reaction(mon,scene)):null:availableChoices(step,record.history).find(choice=>choice.id===payload.choiceId);
 if(!choice)throw Error(step.partner?'请选择一位当前能够同行的伙伴。':'请选择眼前这一步的回应。');
 const entry={stepId:step.id,choiceId:payload.choiceId,turn:storyTurn,text:choice.text,reply:choice.reply,...(mon?{uid:mon.uid}:{})};
 record.history.push(entry);record.revision++;
 if(mon)record.partner={uid:mon.uid,name:mon.昵称,speciesId:mon.图鉴编号,shiny:mon.闪光===true};
 enrollPartner();
 if(record.history.length===scene.steps.length){
  record.status='completed';record.completedTurn=storyTurn;record.completedVisit=world.委托?.探访次数?.[scene.node]||0;
  if(record.partner)require('./journey-memory.cjs').event(world,record.partner.uid,{id:'scene:'+scene.id,title:scene.title||scene.id,actor:scene.speaker||scene.actor||'',quote:record.history.at(-1)?.reply||'',turn:storyTurn});
  if(scene.questKind==='ordinary')record.completedEventSerial=world.委托.事件序号||0;
  if(scene.continuity?.outcomes?.[payload.choiceId])record.outcome=copy(scene.continuity.outcomes[payload.choiceId]);
 }
 world.委托.现场记录={...(world.委托.现场记录||{}),[scene.id]:record};
 world.剧情.现场回执={sceneId:scene.id,turn:storyTurn,revision:record.revision};
 return world;
}
const kantoLegacyContinuity=new Set(['oak-forest-traces','ash-rain-route','rocket-missing-column','brock-balance-mark','misty-waterline']);
function consequenceFor(scene,record){
 if(record.outcome)return copy(record.outcome);
 if(record.status!=='completed'||!kantoLegacyContinuity.has(scene.id))return null;
 const authored=scene.continuity?.outcomes?.[record.history.at(-1)?.choiceId];
 return authored?{stance:authored.stance,question:authored.question,legacy:true}:null;
}
function memories(world,{questId,actor,turn=Number.MAX_SAFE_INTEGER}={}){
 return definitions.filter(scene=>(questId?scene.questId===questId:actor?scene.actor===actor:false)).flatMap(scene=>{
  const record=completedRecord(world,scene,turn);
  return record?[{
   sceneId:scene.id,questId:scene.questId,title:scene.title,actor:scene.actor,node:scene.node,turn:record.completedTurn,
   partner:copy(record.partner),choices:record.history.map(entry=>entry.choiceId),conclusion:observedText(scene,record.history.at(-1)),said:record.history.at(-1).reply,
   ...(consequenceFor(scene,record)?{consequence:consequenceFor(scene,record)}:{})
  }]:[];
 });
}
function context(world,{questId,actor,turn=Number.MAX_SAFE_INTEGER}={}){
 return [...mistyRelay.context(world,{questId,actor,turn}),...definitions.filter(scene=>(questId?scene.questId===questId:actor?scene.actor===actor:false)).flatMap(scene=>{
  const saved=recordFor(world,scene.id),quest=questRecord(world,scene);
  const current=eligible(world,scene)&&quest.acceptedTurn<=turn&&(quest.stageTurn||0)<=turn;
  const record=saved||current&&{status:'available',history:[]};
  if(!matchesQuest(scene,quest)||!record||saved&&(!validHistory(scene,record)||record.questAcceptedTurn!==quest?.acceptedTurn||questStage(scene,quest)<scene.stage||record.history.some(row=>row.turn>turn)))return [];
  if(!current&&!record.history.length)return [];
  const nextIndex=record.history.length;
  const step=scene.steps[nextIndex]?.partner&&scene.autoPartner?scene.steps[nextIndex+1]:scene.steps[nextIndex];
  const earlier=(current||scene.echo?.followThrough&&record.history.length)&&echoRecord(world,scene,record,turn);
  const echo=earlier&&scene.echo.lines[earlier.history.at(-1).choiceId];
  const previousBattle=current&&battleEcho(world,scene,turn);
  const campaign=current&&townScenes.campaignEcho(world,scene);
  return [{sceneId:scene.id,actor:scene.actor,node:scene.node,status:record.status,
   ...(record.history.length?{sceneOpening:scene.opening}:{}),
   ...(record.history.length&&scene.prop?.creator?{fieldObject:{name:scene.prop.name,creator:scene.prop.creator,recipient:scene.prop.recipient}}:{}),
   ...(scene.optional===true?{optional:true,boundaryForQuest:'这是自愿补充现场，不是委托交付门槛；委托目标与奖励仍按原记录核对。'}:{}),
   evidence:record.history.filter(row=>row.choiceId!=='partner').map(row=>({choiceId:row.choiceId,turn:row.turn,observed:observedText(scene,row),reply:row.reply})),
   ...(scene.gift&&quest?.status==='completed'?{personalGift:{from:scene.actor,item:scene.gift.name,count:1,
    status:record.giftTurn&&record.giftTurn<=turn?'已放入背包':'可以当面收下',words:record.giftTurn&&record.giftTurn<=turn?scene.gift.receipt:scene.gift.offer}}:{}),
   ...(record.partner?{partner:copy(record.partner)}:{}),
   ...(consequenceFor(scene,record)?{consequence:consequenceFor(scene,record)}:{}),
   ...(scene.questKind==='ordinary'&&record.status==='completed'?scene.questId==='lavender-care'?{followup:careFollowup(world,scene.questId,quest,turn),boundaryAfterScene:'现场观察已完成，可以就地交付。想照料伙伴或再和乔伊聊聊，可另行选择。'}:{boundaryAfterScene:'现场只记录实际选择、参与伙伴和约定，不改变归属、体力或物品；奖励仍需玩家正式交付后结算。'}:{}),
   ...(echo?{previousChoice:{sceneId:scene.echo.from,choiceId:earlier.history.at(-1).choiceId,question:echo}}:{}),
   ...(previousBattle?{previousBattle}:{}),
   ...(campaign?{previousCampaign:{...campaign,boundary:'仅承接当前已有主线选择；未记轮次，不补写为旧现场已经谈过。'}}:{}),
   ...(current&&step?{next:{question:stepQuestion(scene,step,record,earlier,campaign),choices:step.partner?'明确选择当前能同行的伙伴':availableChoices(step,record.history).map(row=>({id:row.id,label:row.label,...(scene.continuity?.outcomes?.[row.id]?{tradeoff:scene.continuity.outcomes[row.id].cost}:{})}))}}:{}),
   boundary:record.status==='completed'?(record.outcome||!kantoLegacyContinuity.has(scene.id)?'现场已完成；约定只是已说出的承诺，履约、回信、第三人反应和奖励均未因此自动发生。':'现场已完成；旧记录只确认所选行动，未保存的承诺不能补作已经说出。'):'只发生了evidence内动作；下一步尚未发生，口头补述不能补齐现场或结算。'}];
 })];
}
function deepPreparation(world,questId,quest,turn=Number.MAX_SAFE_INTEGER){
 const scene=definitions.find(row=>row.questKind!=='ordinary'&&row.questId===questId&&row.stage===quest.stage);
 const record=completedRecord(world,scene,turn);
 return record?{sceneId:scene.id,completedTurn:record.completedTurn,partner:copy(record.partner),choices:record.history.map(row=>row.choiceId)}:null;
}
function ambient(world,{turn=Number.MAX_SAFE_INTEGER}={}){
 return localAftermath(world,turn).slice(-2).map(scene=>scene.lines[0].text);
}
module.exports={ambient,interpret,deepPreparation,alternativeFor,credit,careFollowup,ordinaryCompletion,gymLesson,recordGymLesson,gymLessonReview,view,options,apply,memories,context,resolveResponse,replayAutoPartner,definitions:copy(definitions)};
