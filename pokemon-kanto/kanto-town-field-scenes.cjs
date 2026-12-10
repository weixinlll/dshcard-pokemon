'use strict';

// Optional alternatives to three catch objectives. Main-story gates and rewards
// stay in quest-gadgets; these authored encounters do not heal, battle or pay out.
const definitions=[
 {id:'erika-empty-chair',questId:'erika-garden-rest',stage:0,node:'celadon',
  title:'香气先坐上了空椅子',actor:'莉佳',portraitId:'erika',sceneTag:'gym:celadon',musicEvent:'quietReflection',
  description:'和莉佳试挪香囊与观赏椅，给庭园留一处可拒绝围观的位置，代替新收服草属性伙伴。',
  opening:'莉佳把香囊放在空椅上，刚说到“适合午睡”就打了个哈欠。蔓藤怪从椅脚伸过一根藤，把香囊拖进阴影。她眨眨眼：“它嫌我坐得太久，还是嫌香味？”',
  prop:{kind:'grass',name:'香囊压着的庭园小图',clues:{
   sachet:'椅子未动，香囊移远；藤蔓松开了。',chair:'香囊未动，椅子挪开；阴影旁露出一道通路。',
   'quiet-hour':'图边画出一小段不开放观察的午后。','move-seat':'观赏椅移向外缘，原位留白。'
  }},
  companions:[{id:114,uid:'field-erika-tangela',name:'蔓藤怪',shiny:false,owner:'莉佳'}],
  partnerText:'你和{name}停在空椅外侧。你把香囊移到自己身后，给它留着靠近和退开的两边，没有把它领到椅前。',
  partnerReply:'方才我还想把椅子摆正，让大家看得清楚。看来先要挪一挪的，是我们。',
  continuity:{probes:{
   sachet:'香囊一挪，藤就松了；可这还没告诉我们它喜不喜欢有人坐在这里。让你的伙伴自己挑个距离，我这回不招手了。',
   chair:'椅子让开以后才看见那道空隙。我把它当观赏位，它也许一直把这里当通路。请你的伙伴来看看，我会站在椅子外面。'
  },outcomes:{
   'quiet-hour':{stance:'给庭园留一段不用回应观众的午后',cost:'午后暂停观察，专程来访的人可能需要再等一趟。',promise:'莉佳答应亲自说明午后空档，也不把睡着的伙伴叫醒作示范。',question:'如果来客说自己很远才来一次，你会怎样帮莉佳解释这段空档？'},
   'move-seat':{stance:'让人的座位离开伙伴原先的通路',cost:'挪到外缘的座位少了树荫，仍要留意有没有新的遮挡。',promise:'莉佳答应先试挪自己的椅子，下次再看伙伴是否还绕行。',question:'如果伙伴仍然绕开，你会先改哪一点，而不是请它再试一次？'}
  }},
  campaignEcho:{chapterId:'celadon-greenhouse',lines:{
   'check-evidence':'青绿那次让你决定先核签收还是救苗床，你选了先核对。今天我也别急着替它说“喜欢香气”——先看我们究竟挪动了什么。',
   'protect-the-greenhouse':'那次你先修温室，武藏和小次郎也一起动了手。我很感激。可修好了，仍不等于伙伴愿意被大家看着；这把椅子也得重新想想。'
  },followThrough:{
   'check-evidence':'签收和损伤你愿意分开核对，香气和座位也一样。我还不能替蔓藤怪答应。你想先给庭园留午后空档，还是先挪观赏椅？',
   'protect-the-greenhouse':'那次我们忙着救苗床，今天总算能慢慢试一把椅子。你想先让午后安静下来，还是让人坐远一点？'
  }},
  steps:[
   {id:'scent',text:'“别靠猜的。你来动一样东西，我忍住不替它回答。”',emotion:'好奇',choices:[
    {id:'sachet',label:'只把香囊移远，椅子先不动',text:'你把香囊移到外侧。蔓藤怪松开藤蔓，却仍留在阴影里。莉佳把又要拿回香囊的手收了回去。',reply:'好，香囊可以挪。它没跟过来，咱们也别顺手把阴影里的位置占了。'},
    {id:'chair',label:'香囊先不动，把观赏椅挪开',text:'你把椅子挪向外缘，椅后露出一条窄窄的空隙。蔓藤怪把藤蔓从椅脚边收回。莉佳低头看了看自己刚才坐的位置。',reply:'……我还夸过这儿看花最方便。可能挡路的不是花，是看花的人。'}
   ]},
   {id:'partner',text:'“选你的伙伴来看看吧。它不必像蔓藤怪那样做。”',emotion:'关心',partner:true},
   {id:'decision',text:'莉佳把香囊系回自己袖边。“香气归我带着，空地不能也归我。先改一件，你替我挑？”',emotion:'期待',choices:[
    {id:'quiet-hour',label:'给午后留一段不开放观察的时间',text:'你在庭园小图边画出一小段午后空档。莉佳在旁边画了个打哈欠的小人，又认真补上开放时间。',reply:'这不是请假条。等你完成休整和外缘巡查，营地工具也该让伙伴有一段不用表演的时间。'},
    {id:'move-seat',label:'先把人的观赏椅搬到外缘',text:'你把椅子在小图上的位置移向外缘。莉佳拿起坐垫，试坐在离阴影更远的一边，笑着向蔓藤怪欠了欠身。',reply:'今天换我找座位。等营地工具真正交到你手里，也别忘了给不想凑热闹的伙伴留一角。'}
   ]}
  ]},
 {id:'koga-paper-shadow',questId:'koga-safari-watch',stage:1,node:'fuchsia',
  title:'阿桔的影子先认输了',actor:'阿桔',portraitId:'koga',sceneTag:'gym:fuchsia',musicEvent:'quietReflection',
  description:'回到浅红和阿桔拆穿一处忍术假线索，练习不追逐的观察，代替新收服地面属性伙伴。',
  opening:'一串三趾印直通竹帘，帘后阿桔的影子一动不动。“找到我，便算你会观察。”声音却从另一侧传来。地上有一根细绳，末端压在一只空鞋里。',
  prop:{kind:'map',name:'画着三趾印的练习折页',clues:{
   footprints:'三趾印间距齐整；空鞋底粘着刻好的木片。',shadow:'纸影与细绳一起晃动，竹帘后无人应声。',
   'show-trick':'折页先展示木片与纸影，再邀请新手尝试。','one-try':'练习先留一次安全猜错，再当面拆解。'
  }},
  partnerText:'你没有叫{name}追进竹帘，只和它换到空鞋旁边。阿桔示意你蹲低，鞋底那块刻着三趾印的木片便露在眼前。',
  partnerReply:'从刚才的高度只看见影子。它替你留了一个换位置的机会——别把每次看错都怪眼力。',
  continuity:{probes:{
   footprints:'你追着印子走，我就知道诱饵放对了。可你停下来找到了木片；现在换个观察位置，让伙伴来选，不让它追我。',
   shadow:'你没有冲到影子前面。好，不过我若收掉那根绳，你还看得出吗？先让伙伴替你选个不被竹帘挡住的位置。'
  },outcomes:{
   'show-trick':{stance:'先让新手知道忍术用什么骗过视线',cost:'先拆机关会少一次发现的惊喜，也需要讲清观察方法。',promise:'阿桔答应给新手先看木片和细绳，再请他们找另一处观察位置。',question:'如果新手以为知道机关就再不会被骗，你会让他换哪个位置重看？'},
   'one-try':{stance:'保留一次可以停下来的猜错，再一起拆穿',cost:'保留诱饵就有人会猜错，示范者必须留下来解释，不能拿失误取笑人。',promise:'阿桔答应始终在旁揭示机关，猜错不追加追赶或惩罚。',question:'如果新手不愿意再猜一次，你愿意直接陪他拆开机关吗？'}
  }},
  campaignEcho:{chapterId:'fuchsia-traces',lines:{
   'share-clue':'小蓝那次问先保护哪一边，你选择公布避让范围。今天这些印子只是练习机关，不是新的野生伙伴坐标；别把猜到的位置当成可公开的地点。',
   'follow-the-marks':'那次你先封存完整设备序号，巡查还用着临时边界。完整的号码也没有替人看完现场；就像这串齐整的脚印，先别追到帘后。'
  },followThrough:{
   'share-clue':'你曾把避让范围公开，却没把栖息点交给围观者。这回教新手，先告诉他机关在哪儿，还是让他在我身边安全地看错一次？',
   'follow-the-marks':'序号你留全了，现场却仍要复查。教新手辨认这类诱饵时，先拆机关，还是先陪他试一次再揭开？'
  }},
  steps:[
   {id:'decoy',text:'“只准观察，不准追。先信哪一条线索？”',emotion:'期待',choices:[
    {id:'footprints',label:'沿三趾印走到空鞋边再停下',text:'你沿印子走了几步，在空鞋旁停下。每一步的趾印连歪斜方向都一样；鞋底翻出一块刻好的木片。阿桔从侧面走出来，靴底还粘着一点纸屑。',reply:'本来想让你看帘后，结果先查到我的鞋。忍者也得自己收拾道具。'},
    {id:'shadow',label:'站在侧面，看影子是否跟绳子一起动',text:'你换到侧面，没有走向竹帘。阿桔轻拉细绳，纸剪的影子和绳结同时晃了两下。他只好先把纸影收下来。',reply:'影子还没摆好，你就不肯站在正面了。这招今天算我先认输。'}
   ]},
   {id:'partner',text:'“轮到你的伙伴选位置。它只要和你一起看，不用表演忍术。”',emotion:'好奇',partner:true},
   {id:'decision',text:'阿桔把空鞋和纸影摆到折页旁。“下次有新手来，我该怎样给他看这一招？”',emotion:'认真',choices:[
    {id:'show-trick',label:'先展示机关，再让新手换位置找破绽',text:'你把木片和细绳画在折页正面。阿桔把纸影提到灯前，自己站到侧面，留出一块能看见绳结的位置。',reply:'让他学会看第二眼，不靠我藏得有多深。完成后再拿到营地升级工具，也要会找一个能看清退路的位置。'},
    {id:'one-try',label:'留一次安全猜错，随后陪新手拆穿机关',text:'你把机关图折到背面，正面画了一个可以停步的位置。阿桔把空鞋放回原处，自己留在纸影旁，没有躲进帘后。',reply:'猜错也得有人接着讲，不能只留一句修行不足。营地升级靠的是准备，不是让伙伴硬撑到识破我。'}
   ]}
  ]},
 {id:'blaine-cold-demo',questId:'blaine-move-records',stage:1,node:'cinnabar',
  title:'夏伯把谜底放在了题目前',actor:'夏伯',portraitId:'blaine',sceneTag:'gym:cinnabar',musicEvent:'quietReflection',
  description:'和夏伯移动两层流程薄纸、调换继续与退出标签，拆开漂亮结果遮住的过程，代替新收服火属性伙伴。',
  opening:'夏伯把点火器罩好，将两张薄纸举到窗前。上层是鲜亮的成功图，下层的箭头透过来，恰好都藏进圆圈。“今天不点火。猜谜：写了退出，为什么还是走不出去？”他把“继续”和“退出”两片标签推到你面前。',
  prop:{kind:'ledger',name:'叠着彩色结果页的双层流程图',clues:{
   'lift-result':'结果页移开，两条箭头都回到成功圈；退出标签没有离开的线。','swap-labels':'继续与退出调换位置，箭头仍指向同一个圈；换字没有换掉流程。',
   'show-layers':'两层图分开摆放，来访者可以亲手叠起、移开。','draw-exit':'新图从最初的邀请处就分出离开的箭头，旧图折在旁边。'
  }},
  partnerText:'你和{name}换到窗光照不到背面的台侧。夏伯把两张纸一前一后分开，箭头便不再藏在彩色圆圈里；这次不需要伙伴点火或使用招式。',
  partnerReply:'分开举这么简单的事，我倒一直没做。结果一漂亮，人就很容易替过程把话说完。',
  continuity:{probes:{
   'lift-result':'你拿走结果页，才看见退出那一格根本没有离开的线。换个方向看还会被遮住吗？请伙伴选个位置，我把两层分开举。',
   'swap-labels':'换了名字，路还在原地绕圈。若我只把按钮换个字，来访者还是走不出去。请伙伴选个位置，我把两张纸分开给你们看。'
  },outcomes:{
   'show-layers':{stance:'让来访者亲手拆开结果与过程，不替漂亮图解隐去缺口',cost:'分开展示要花更多讲解时间，也会让来访者看见旧图的错误。',promise:'夏伯答应下次让来访者亲手移动两层图，不抢先替他们报出谜底。',question:'如果有人只拿走彩色结果页，你会怎样让他愿意再看下面那层？'},
   'draw-exit':{stance:'把可以离开的选择画在邀请开始时，旧图另留作对照',cost:'新图先讲退出，少了揭开机关的惊喜；旧图仍得保留，不能当作从未用过。',promise:'夏伯答应先让来访者指一次离开的路线，再邀请他们看结果页。',question:'如果来访者指完出口就决定离开，你愿意让这次演示到此结束吗？'}
  }},
  campaignEcho:{chapterId:'cinnabar-records',lines:{
   'rebuild-record':'红莲报告保留了我的签名。赤红要我说清当时知道什么；这两张纸也一样，不能只把后来改好的漂亮结果朝向客人。',
   'protect-private-data':'你保留了实验改写过程，封存的是受胁迫雇员的姓名。武藏担心他们又替人受过，我不能拿一句保密把自己的这段也遮掉。'
  },followThrough:{
   'rebuild-record':'报告里留下我的签名，演示里也该看得见我判断错过的地方。让来访者亲手拆这两层，还是先在新图上找出口？',
   'protect-private-data':'保护姓名没有删掉实验过程。这两张纸也不必藏起旧图：请来访者拆开两层，还是先拿新图走一遍退出路线？'
  }},
  steps:[
   {id:'model',text:'“别替我猜心思，动手试纸。拿走漂亮结果，还是先把两个标签调换？”',emotion:'好奇',choices:[
    {id:'lift-result',label:'移开彩色结果页，只沿下层箭头走',text:'你移开上层薄纸。下层两条箭头竟都绕回同一个圈，退出标签旁没有一条离开的线。夏伯把已经到嘴边的答对了咽了回去。',reply:'纸上答应可以退出，线却没给人留出来。谜底不是你发现了什么，是我以前没画什么。'},
    {id:'swap-labels',label:'调换继续和退出标签，再沿箭头走',text:'你把继续与退出换了位置。字变了，手指沿着箭头却仍回到同一个圆圈。夏伯将两片标签拿起，露出它们下面没有改变的线。',reply:'改名字没把出口改出来。我若只换一套好听的话，这张图还是原来那张。'}
   ]},
   {id:'partner',text:'“选一位同行者陪你换个位置看。今天它不用替任何机器证明本事。”',emotion:'关心',partner:true},
   {id:'decision',text:'夏伯没有把两层图叠回去。“下次怎么讲这道谜，才不会又让谜底盖住过程？”',emotion:'期待',choices:[
    {id:'show-layers',label:'保留两层，让来访者亲手叠起和拆开',text:'你把两张薄纸并排挂好，让各自的边角都能拿到。夏伯把谜底折到自己口袋里，留来访者自己移动那张鲜亮的结果图。',reply:'招式记忆检索也该拆开看：成长里确实错过的，和只是想学的，不是一回事。等后面的徽章复盘完成，检索仍认真实的合法记录。'},
    {id:'draw-exit',label:'先画一条真的离开路线，旧图留在旁边',text:'你在新纸的最初邀请处分出一条向外的线，把旧图折在一旁作对照。夏伯将退出标签放到分岔前，没有再贴到成功圆圈边。',reply:'这下先能选，才有后面的结果。等徽章记录核对、招式检索真正解锁，也让伙伴的合法成长决定能找回什么，不拿漂亮愿望盖过去。'}
   ]}
  ]},
 {id:'sabrina-bell-ledger',questId:'sabrina-focus-ledger',stage:0,node:'saffron',
  title:'娜姿的预言碰上了穿堂风',actor:'娜姿',portraitId:'sabrina',sceneTag:'gym:saffron',musicEvent:'quietReflection',
  description:'用换纸签、挡风板和一位同行伙伴查清铃声来源，代替接取后收服凯西。',
  opening:'娜姿把两只小铃挂在半开的窗边，在记录纸上写：“右铃先响，凯西随后转向窗户。”铃声先一步响了。她点头：“预言成功。”窗帘飘过，铃又响了一声。娜姿停笔：“补充条件：预言适用于窗户开着的房间。”',
  prop:{kind:'ledger',name:'双铃与预测记录页',clues:{
   'swap-tags':'东、西纸签交换后，响声仍跟着原来的铜铃；标签变了，发声位置没变。',
   'block-draft':'屏风挡住窗缝后，铃声停了；移开屏风，铜铃又轻轻响起来。',
   'record-order':'记录页先写预测，再写换签或挡风后亲眼观察到的结果。',
   'visitor-test':'访客亲手摆纸签和屏风；娜姿把答案栏合上，等对方先报结果。'
  }},
  partnerText:'你和{name}站到窗边安全的内侧。娜姿没有把它引向铃铛，只把记录页转过来，让它能从远近不同的位置看见两只铃。',
  partnerReply:'它看的是铃，不是我的预测。这个顺序我记下了。',
  continuity:{probes:{
   'swap-tags':'纸签换了位置，声音却留在原处。是铃的名字变了，还是窗边那阵风没有变？请伙伴从安全的位置看看。',
   'block-draft':'屏风挡上时铃停了，移开后又响。别急着写“心灵感应”；先选一位伙伴，看看它从哪里能看见这两样东西。'
  },outcomes:{
   'record-order':{stance:'公开先写预测、再记录机关变化的演示步骤',cost:'先亮出预测后，娜姿的判断可能当场出错，演示少了神秘感。',promise:'娜姿答应保留猜错的原页，并在下次演示前先写预测、后写观察。',question:'回访时，你愿意先核对她留下的预测，还是先看实际观察？'},
   'visitor-test':{stance:'让访客亲手摆纸签和屏风，再由自己说明观察',cost:'访客可能摆出没预料的情况，娜姿无法提前控制结论。',promise:'娜姿答应让访客自己换签或挡风，不替对方报出结果。',question:'下次若访客摆出铃仍响的情况，你会先补记条件还是先改预测？'}
  }},
  steps:[
   {id:'test',text:'“先别看凯西。换签，或挡住风。哪一个能让这张记录多一点证据？”',emotion:'好奇',choices:[
    {id:'swap-tags',label:'交换东、西纸签，再听铃声从哪里来',text:'你交换两张纸签。铃仍在窗边原处响，纸上的“东”“西”却换了位置。娜姿把“标签”划掉，补写“铜铃本身”。',reply:'位置没跟标签走。我刚才把纸条当成了方向……这张纸条的预测能力比我差。'},
    {id:'block-draft',label:'把屏风移到窗缝前，观察风停后铃的变化',text:'你把屏风挡在窗缝前。薄绸垂下来，铃声停了。屏风挪开，窗帘一动，铜铃又轻轻响起。娜姿在记录上画了一个窗户。',reply:'挡住风，铃就安静了。窗户刚才也在参加实验，只是没人给它发号码牌。'}
   ]},
   {id:'partner',text:'“选一位同行伙伴，从它愿意站的位置一起看。它不用碰铃，也不用配合我的预测。”',emotion:'关心',partner:true},
   {id:'decision',text:'娜姿把预测栏和观察栏分开，先遮住伙伴的名字。“这里只演示铃的机关，你的练习记录仍照接取时的方案收存。下次演示时，你要我先亮哪一页？”',emotion:'认真',choices:[
    {id:'record-order',label:'先公开预测，再按顺序记录观察',text:'你把“先预测、后观察”写在流程栏。娜姿合上结果页：“好。若我猜错了，也留原页。”',reply:'我习惯先展示结论。下次把顺序倒过来，错的地方也算记录。'},
    {id:'visitor-test',label:'让访客自己换纸签或挡风，再公布观察',text:'你把纸签和屏风移到访客那一侧。娜姿将答案页扣在桌上，等对方先看铃声有没有改变。',reply:'这次我不抢着说响了代表什么。访客先报观察，我再把预测栏翻开。'}
   ]}
  ]}
];

function campaignEcho(world,scene){
 const source=scene.campaignEcho;
 if(!source)return null;
 const choiceId=world?.剧情?.关都主线?.choices?.[source.chapterId];
 const chapter=require('./public/data/kanto-campaign.json').chapters.find(row=>row.id===source.chapterId);
 if(!chapter?.choices.some(choice=>choice.id===choiceId)||!Object.hasOwn(source.lines,choiceId))return null;
 // Chapter choices have no story-turn stamp. This is a current, read-only
 // response to a saved choice, never evidence that it was said in an old scene.
 return {chapterId:source.chapterId,choiceId,text:source.lines[choiceId],question:source.followThrough[choiceId]};
}

module.exports={definitions,campaignEcho};
