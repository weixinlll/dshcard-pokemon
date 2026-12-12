![宝可梦·关东，叶子、赤红和小茂站在夕阳下的山路上](docs/images/kanto-journey.jpg)

<div align="center">

# 宝可梦·关东 · Pokémon Kanto

**DSH Tavern 角色卡 · 关都与七岛冒险 · 第三世代回合制对战 · AI 互动剧情**

[**下载完整角色卡 · v2.1.0**](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [发行说明与校验文件](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0) · [旧存档升级](docs/UPDATING.md)

[简体中文](#zh-cn) · [English](#en) · [日本語](#ja)

</div>

<a id="zh-cn"></a>

在尼比道馆拿到第一枚徽章时，你的伙伴从石阶缝里扒出一枚封条。小刚认出上面的矿粉来自月见山。等你赶到华蓝市，小霞刚从水里捞起一个浮标，绳扣内侧也有一道灰蓝色的痕迹。月见山的货箱，怎么会漂到华蓝道馆的池边？

《宝可梦·关东》是一张为 DSH Tavern 制作的非官方同人冒险角色卡。你可以跟着八座道馆追查货箱的去向，也可以当一名港口见习船员，在海边认识第一位伙伴。用对白追问线索、邀请同行，开战后亲自选招、换人。游戏在本地结算每个回合，模型根据战果和你做过的选择续写下一幕。

| 想做什么 | 从这里开始 |
| --- | --- |
| 第一次来关都 | [安装与升级](#zh-install) · [选择开局](#zh-gameplay) · [第一份委托](#zh-quests) |
| 跟着故事旅行 | [八座道馆](#zh-campaign) · [故人回访与通讯器](#zh-contacts) · [关都与离岛](#zh-map) |
| 组一支自己的队伍 | [对战规则](#zh-battle) · [星落山径与每日星图](#zh-trail) · [让喷火龙学会储水](#zh-study) |
| 设计招式和演出 | [自创工坊](#zh-workshop) · [像素演出图鉴](#zh-effects) |
| 查阅项目资料 | [常见问题](#zh-faq) · [运行架构](#zh-architecture) · [源码构建](#zh-dev) · [版本记录](CHANGELOG.md) |

<a id="zh-install"></a>

## 安装与升级

1. 准备支持 **插件 API v4** 的 [DSH Tavern](https://github.com/flizzywine/dsh-tavern)。剧情使用宿主当前选择的对话模型，游戏界面与正文以简体中文为主。
2. 下载约 **456 MiB** 的 `Pokemon-Kanto-2.1.0.dshcard`。角色卡包含插件、地图、立绘、音乐和音效，游玩只需这一个文件。[下载角色卡](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [SHA-256](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/SHA256SUMS.txt)
3. 在 Tavern 的人物卡页面导入文件，打开「宝可梦·关东」并新建旅程。可直接选择研究所开局，也可在「旅程的第一页」填写自定义开局。

**继续旧旅程**　先备份原卡和会话。导入时选中原卡进行替换，重新打开原会话，核对队伍、位置和背包后继续。[升级与回退](docs/UPDATING.md)

<a id="zh-gameplay"></a>
<a id="gallery"></a>

## 从哪里出发

| 大木研究所 · 选择御三家 | 自定义开局 · 写下第一幕 |
| :---: | :---: |
| ![大木博士身后摆着妙蛙种子、小火龙和杰尼龟的选择卡](docs/images/kanto-lab.jpg) | ![在开局表单填写训练家身份、起点与同行伙伴](docs/images/kanto-creator.jpg) |

**第一次游玩**　选择「大木研究所 · 选择御三家」，在妙蛙种子、小火龙和杰尼龟中挑一只。打完与小茂的第一战，听听他和博士怎么说，再往北去 1 号道路。路边有个抱着空球盒的新手，正等人搭把手。

**带着自己的设定出发**　在「自定义开局」里填写姓名、身份、出发城镇和第一幕。按图鉴名称或编号查找伙伴，可以取昵称、选闪光个体。展开「补充人物设定」，还可以写下旅行的理由和说话习惯。用对白描述开局时，可以这样写。

> 开局：我是港口的见习船员，从枯叶市出发，带着杰尼龟。

**独自出门**　想把第一次相遇留给旅途，可以从真新镇只身出发。下面是遇到波波时的一组对白示例。每说一句，等舞台上的伙伴回应，再决定下一步。

> 前往1号道路<br>
> 观察波波<br>
> 在波波身旁坐一会儿<br>
> 邀请波波成为伙伴

### 在窄屏上操作

![2.1.0 窄屏实机，从左到右为开局设定、自由研习、战斗指令和粒子工坊](docs/images/kanto-210-mobile.jpg)

*2.1.0 窄屏实机 · 开局设定、自由研习、回合制对战、粒子工坊。点击图片可查看原图。*

<a id="zh-quests"></a>

## 第一份委托 · 先帮眼前这个人

> “博士，我站着看，常青市在那边。蹲下来捡球，它怎么就跑到草里了？”

1 号道路的临时路牌歪在泥里。新手刚蹲下去，箭头就晃了一下，草丛里也响了一声。接下大木博士的委托后，可以继续问他看到了什么，再选一位队里的伙伴到现场帮忙。

| 到了现场，你先做什么 | 新手看到了什么 |
| --- | --- |
| 扶正通往常青的路牌 | 你把箭头转向常青市，沿着刚走过的路给他指明方向。 |
| 找回落在草边的精灵球 | 你从草边捡回球，他这才抬起头，看清通往常青的路牌。 |

向博士交差可以拿到 **1,000 元和 3 个精灵球**。交单后别急着走。要是博士提出送你备用球，回一句「我给备用球腾个空位」就能收下这份私人赠礼。回到背包的「演出收藏」，可以按委托名找到对应的「路牌上的风」。

<details>
<summary>如果先扶正了路牌，再回来会听到什么？</summary>

> “昨天那个新手带别人看过你扶的牌子。他站的位置，和当时的你一模一样。”

</details>

关都与七岛共有 37 段委托现场。旅途中有六份私人赠礼需要在交单后回应邀请才能收下。读档回来，可以接着上次的谈话继续。

<a id="zh-campaign"></a>

## 八座道馆，一批失踪的货箱

![主线场景与人物立绘拼图，小刚在岩石道馆、小霞在泳池边、马志士在客轮旁](docs/images/kanto-evidence.jpg)

**尼比市 · 石阶缝里的封条**<br>
封条上的矿粉正在往下掉。把纸斜过来，请小刚替你挡住光，可以抄下箱号的末两位。要是先和他对照矿粉的颜色，下一次见到那道灰蓝色的痕迹，你就知道该往哪里看了。

**华蓝市 · 浮标上的绳扣**<br>
浮标上挂着一只货箱绳扣，小蓝认出了枯叶港的船运记号。把绳扣交给她辨认，能记住「两圈一扣」的收尾。问小霞它从哪段水流漂来，你们会在池边留下一条水线记录。

**枯叶市 · 港口熄灯的七分钟**<br>
移动货梯停在半空。马志士刚扶稳箱子，里面就传出叫声。是先固定货梯、检查电源，还是先把装着伙伴的箱子送回地面？

<details>
<summary>展开后五章的地点与抉择，含剧情线索</summary>

| 地点 | 章节 | 当场需要决定的事 |
| --- | --- | --- |
| 玉虹市 | 盆栽箱里有动静 | 掀开盖子看看，还是请莉佳用花香把受惊的伙伴引出来？ |
| 浅红市 | 被挪动的运输箱 | 顺着地上的拖痕找真箱子，还是翻看小蓝贴错的假货签？ |
| 金黄市 | 刷不开的那张门卡 | 走西尔佛的侧门，还是跟小智从楼梯进入避难层？ |
| 红莲岛 | 旧机器不该再响 | 先关掉失控的设备，还是移开挡住出口的架子？ |
| 常青市 | 回到最早的路口 | 先去安置点看看伙伴，还是跟着最后一批运输车的轮印走？ |

</details>

八章的选择会留到冠军回访。比如重返华蓝道馆，小霞已经把冠军横幅挂到了外面，却先把旧记录簿摊在池边。记下绳结的人会和她再画一遍绳结，追过水流的人会去核对旧刻线。复查之后，还能回真新镇，和大木博士一起把这页记录归档。

<a id="zh-contacts"></a>

## 旅途中认识的人

| 常青森林 · 林间相遇 | 华蓝道馆 · 桥边的水流课 |
| :---: | :---: |
| ![在常青森林的小径上和小黄交谈](docs/images/kanto-story.jpg) | ![小霞站在华蓝道馆泳池边交代委托](docs/images/kanto-misty-quest.jpg) |

路过熟悉的地方，可以停下来再问候一次。2 号道路有叶子的《树影下的第二张地图》，华蓝市有小霞的《桥边的水流课》，玉虹市还有莉佳的《花房门边的香草》。完成委托后再见面，留意对方提起的旧事和身上的衣服。旅程中有 35 条换装回访。

![人物立绘选集，叶子的春日同行装、拿着钓竿的小黄、小霞的海蓝水手领日常裙和莉佳的紫藤花园裙](docs/images/kanto-cast.jpg)

*项目立绘选集 · 叶子的春日同行装、带着钓竿的小黄、小霞的海蓝水手领日常裙和莉佳的紫藤花园裙。*

### 洛托通讯器

离开一座城后，打开通讯器就能翻看联络记录。部分联系人支持视频通话。想知道新练的招式能不能应付上次那支队伍，可以从联系人页面发起复战，重遇剧情里的阵容。

| 联系人、会话与复战 | 和小霞视频通话 |
| :---: | :---: |
| ![洛托通讯器左侧列出联系人，右侧显示对话和复战选项](docs/images/kanto-rotom-chat.jpg) | ![洛托通讯器竖屏视频通话中的小霞](docs/images/kanto-rotom-video.jpg) |

<a id="zh-map"></a>

## 从关都走到海上

| 关都与七岛地图 | 出发前的补给 |
| :---: | :---: |
| ![展开关都地图查看所在位置与七岛入口](docs/images/kanto-map.jpg) | ![小火龙跟随训练家进入友好商店](docs/images/kanto-shop.jpg) |

在地图上缩放查看道路、城镇和岛屿。准备出远门前，可以去友好商店补货，再到宝可梦中心恢复体力和招式 PP。沿途遇到下面两个地方，值得多留一会儿。

- **25 号道路 · 正辉的连线回送**　带上需要交换进化的伙伴，找正辉选「连线回送」。有些进化要求伙伴携带特定道具，操作前可以在列表里查看条件。有不变之石的话，记得先取下。
- **浅红市 · 狩猎地带**　付 500 元入场。留意剩余步数和狩猎球数量，遇到想带走的伙伴，可以直接投球，也可以先用诱饵或石头。别把最后几步都花在折返上。

| 狩猎地带 · 遭遇蛋蛋 | 柚子岛海岸 · 巡护员联络赛 |
| :---: | :---: |
| ![遇见蛋蛋时可查看步数、狩猎球和投掷选项](docs/images/kanto-safari-zone.jpg) | ![在柚子岛的海岸和巡护员阿澄交谈，准备参加联络赛](docs/images/kanto-orange-coast.jpg) |

### 七岛与橘子群岛

![项目场景素材拼图，依次为树果森林、肚脐岩和柚子岛海岸](docs/images/kanto-islands.jpg)

*场景素材选集 · 三之岛的树果森林、肚脐岩、柚子岛海岸*

1. **第一次上岛**　跟正辉前往一之岛，从阿锦手里接过三岛通行证。去二之岛送陨石时，游戏城店主正急着找女儿小迷。顺着线索去三之岛的树果森林。
2. **接通七岛网络**　取得全国图鉴后再找阿锦。带回红宝石，换取七岛通行证，再追查蓝宝石的下落。探索特殊地点时也记得看清岔路，肚脐岩的顶峰与底层各有一场相遇。
3. **乘联络船出海**　把两颗宝石交给阿锦、接通网络后，在一之岛向他询问橘子群岛联络航线。先打岱柑岛的港口联络赛，再去柚子岛挑战巡护员阿澄，最后驶向榴柑岛会场。中途可以乘船返航。

**再访柚子岛**　完成联络赛、领取奖励后，回到海岸和露璃娜商量潮汐双打的开局。约定抢攻，宝石海星与猎斑鱼会用高速星星和冰冻之风起手。约定稳守，就要对付守住与求雨的组合。

<a id="zh-battle"></a>

## 对战与队伍培养

| 常青森林 · 小火龙迎战独角虫 | 选择招式 · 查看剩余 PP |
| :---: | :---: |
| ![常青森林的战场上，小火龙与独角虫相对](docs/images/kanto-battle.jpg) | ![战斗指令展开招式列表，显示属性与剩余使用次数](docs/images/kanto-battle-commands.jpg) |

**先看属性，再看能力值。** 原版伤害招式按第三世代规则区分物理和特殊。例如「火焰拳」按火属性使用特攻，「暗影球」按幽灵属性使用攻击。给伙伴配招时，可以打开队伍详情，比一比攻击和特攻，再看招式威力。自创招式可以在工坊里单独指定类别。

![队伍详情中的小火龙、能力数值与个体值和努力值雷达图](docs/images/kanto-party-stats.jpg)

### 为这场比赛定规则

「对战设置」提供 **轻松、旅程、挑战、战术大师** 四档难度。AI 出招判断与 AI 即兴对白各有独立开关。想听对手在关键回合说什么，可以只开对白。想让模型参与选招，可以打开出招判断，模型会从当回合的合法行动中选择。

| 训练家战规则 | 对组队与操作的影响 |
| --- | --- |
| 旅程规则 | 按通常规则使用背包，适合带着沿途结识的伙伴一路挑战道馆。 |
| 每方一件 | 每方整场最多用一次背包道具，携带物照常生效。 |
| 禁用背包 | 双方都靠招式、换人和携带物应战。 |
| 限三对战 | 双方按队伍顺序各派最多三只可战伙伴。调整队列时把预定首发排在最前。 |
| 单属性挑战 | 自选一种属性或随机抽取。双属性伙伴只要符合其中一项即可参赛，例如水属性队可以带上水与冰属性的拉普拉斯。 |

拿到联盟冠军后，回到相应训练家所在的地点，可以继续挑战 **29 场地狱重赛**。想早点试试三只伙伴能走多远，拿到第一枚徽章就能上山。

<a id="zh-trail"></a>

## 星落山径与每日星图

拿到岩石徽章后，前往 **3 号道路 → 山路挑战**。选「星落山径」，每次报名都会生成一条新路线。选「每日星图」，同一天可以按同一张星图重新规划路线。星图在北京时间零点刷新，正在进行的挑战沿用报名当天的星图。

### 跟着一局实战走到第一处岔路

![同一局山径挑战的三个面板，先选快龙、拉普拉斯和胡地，再领取彗尾羽，最后比较缓坡与险路的对手等级](docs/images/kanto-star-trail.jpg)

1. **左图 · 选首发**　从 12 只租借伙伴中抽出 6 只，按出场顺序选 3 只。这一局先选快龙，再选拉普拉斯，最后选胡地。原队伍留在营地，接下来的五场单打都由租借队完成。
2. **中图 · 拿星屑**　第一战结束，三只伙伴的 HP 都是满的。面前有「彗尾羽」「萤石灯」「清辉铃」。这次选彗尾羽，让全队速度提高 15 点。要是主力招式已经快用完，另外两枚都能补 PP。
3. **右图 · 看下一战**　观星员小满将派出皮可西和胖可丁。走月光缓坡，对手基准等级为 Lv.48。走陡峭星脊，对手的基准等级升到 Lv.51，登顶奖金也随之增加。

五战之间会保留 **HP、异常状态和 PP**，途中禁用背包。前四场每赢一场都能从三枚星屑中选一枚，选过的星屑会从本次候选池移除。随后再看下一位对手，决定要不要扎营。

| 岔路 | 这一段的取舍 |
| --- | --- |
| 月光缓坡 · 扎营 | 存活伙伴恢复 35% HP，解除异常，每招恢复 3 PP。 |
| 陡峭星脊 · 加奖 | 放弃补给，下一战对手提高 3 级。成功登顶时，每走过一段险路多得 400 金币。 |

<details>
<summary>查看七枚星屑的效果，含复起和 PP 补给</summary>

| 星屑 | 对租借队的效果 |
| --- | --- |
| 双芒石 | 攻击、特攻各 +8。 |
| 琥珀甲 | 防御、特防各 +8。 |
| 彗尾羽 | 速度 +15。 |
| 月长石 | 最大 HP +15，存活伙伴同步回血。 |
| 星泉瓶 | 全队恢复一半 HP，倒下的伙伴也能复起。 |
| 清辉铃 | 解除异常，存活伙伴恢复 40% HP，每招恢复 5 PP。 |
| 萤石灯 | 速度、最大 HP 各 +7，每招恢复 3 PP。 |

</details>

第五战要面对守峰人弦月。胜利可得 **2,000 金币**，每日星图当天首次通关另加 800 金币。走完四段险路并拿到当日首通奖，一共可得 **4,400 金币**。首次登顶还可在演出收藏免费领取[「彗星罗盘」](#zh-effects)。

途中可以存档。**离开 3 号道路会结束本次挑战。** 想带自己的伙伴上山，可改报普通三连战或单属性三连战。

<details>
<summary>用对白完成报名、选队和选路</summary>

| 当前阶段 | 可以试着说 |
| --- | --- |
| 抵达 3 号道路并取得岩石徽章 | 「我报名每日星图。」 |
| 候选名单里有卡比兽 | 「我选择卡比兽。」 |
| 选满三只并排好顺序 | 「我确认租借队。」 |
| 战后候选里出现双芒石 | 「我拿走双芒石。」 |
| 决定走陡峭星脊 | 「我走险路。」 |

舞台对白和面板按钮共用同一组选项。看过当轮候选再开口，就能接着上一步走。

</details>

<a id="zh-study"></a>

## 自由研习 · 让喷火龙遇水回血

想试试「蓄水喷火龙」，再让它用冰冻光束还击？打开 **旅程手册 → 自创**，可以让伙伴跨物种学习图鉴中的 **353 个招式**，或装备 **76 项第三世代特性**中的一项。自由研习默认关闭。

![左侧在特性库为喷火龙装备储水，中间与右侧为同场战斗中喷火龙的 HP 从 20/81 上升到 40/81](docs/images/kanto-water-absorb.jpg)

*左图为 Lv.36 喷火龙的设置示例。中、右两图来自另一只 Lv.25 喷火龙与水箭龟的同一场对战。*

1. 在「自创」页选中喷火龙，打开「自由研习」。
2. 切到「特性库」，搜索「蓄水」。选中图鉴里的正式名称 **储水**，点击装备，确认当前特性已更新。
3. 切到「招式库」，搜索「冰冻光束」并学习。四个招式位已满时，可以先记入待装列表，之后再指定替换位置。要遗忘秘传招式，需要找遗忘爷爷。
4. 进入对战。图中水箭龟使出水枪，喷火龙凭储水免疫这次水属性攻击，回复最大 HP 的四分之一。第一回合开始时只剩 **20/81 HP**，第二回合已经回到 **40/81 HP**。冰冻光束也实际用掉了 1 PP。

也可以在舞台上说「我和喷火龙练习冰冻光束」。等正文确认伙伴学会招式，查看研习回执，再到队伍里核对。关闭自由研习后，伙伴会保留已学招式与当前特性。想换回原来的特性，在喷火龙旁点「恢复猛火」即可。

<a id="zh-workshop"></a>

## 自创工坊 · 从想法到出招

| 配置招式和特性 | 实战中的「海风回环」 |
| :---: | :---: |
| ![在自创工坊选择招式属性、类别、效果和演出](docs/images/kanto-workshop.jpg) | ![杰尼龟对独角虫使出水属性自创招式海风回环](docs/images/kanto-custom-move.jpg) |

给杰尼龟设计一个能边打边回复的招式，可以先套用「潮汐回响」，取名「海风回环」。保留水属性、特殊类别和吸取效果，挑好演出，再指定要替换的招式。打中独角虫时，先看水束和像素水弹落下，再看粒子回流。实际造成的伤害决定这次能回复多少 HP。

工坊提供 **12 套招式预设、40 种招式效果、11 种特性效果和 28 种指定演出**。可以从一套接近自己想法的预设开始，再改威力、命中率、PP、优先度、目标或演出。

| 预设 | 类型 | 可以从这里开始改 |
| --- | --- | --- |
| 潮汐回响 | 水 · 特殊 | 威力 70，吸取伤害回复体力。 |
| 霜风过境 | 冰 · 特殊 | 威力 65，攻击多个目标并降低速度。 |
| 星轨连斩 | 钢 · 物理 | 威力 35，连击，会心等级 2。 |
| 烬火折返 | 火 · 物理 | 威力 60，接触攻击之后换下使用者。 |
| 逆羽屏障 | 飞行 · 变化 | 优先度 +3，抢先展开防护。 |
| 星砂回春 | 超能力 · 变化 | 回复体力，初始 PP 为 5。 |

### 用一句话设计战技

想指定连击、会心、招式动画和替换位置，可以直接写出这些条件。

> 我为喷火龙创造招式「星轨连斩」，钢系物理，威力35，连击，会心等级2，特效用金属爪，替换第三招。

特性也可以按触发时机描述。

> 我为喷火龙创造特性「昂首」，入场提升攻击。

<a id="zh-effects"></a>

## 演出收藏 · 把旅途装进战场

打开 **背包 → 演出收藏**，输入委托名查找对应的像素演出。领取后可以调整颜色、风向和速度，再选择光环、登场、招式或胜利时机。想把 1 号道路上那阵风留给最初的伙伴，就搜《先帮眼前这个人》，试试「路牌上的风」在它登场时吹过的样子。

![像素风物志中的雾灯星鲸、冰窟留声与炉心试火三张演出卡片](docs/images/kanto-pixel-fx.jpg)

<details>
<summary>展开 39 款委托像素演出的静帧图鉴</summary>

![39 款委托像素演出图集，包含新朋友的爪印、路牌上的风、三颗球的旅行、折进地图的月牙与锅边留一盏火](docs/images/kanto-quest-pixels.jpg)

*图集取自项目的演出渲染画面。在收藏里选择对应条目，可以查看完整动效并调色。*

</details>

### 星落山径首通收藏 · 彗星罗盘

![彗星罗盘的四种效果合成预览，左上是基础配色，右上是调色，左下是命中时的流星，右下是受击时回护的双星](docs/images/kanto-comet.jpg)

*收藏效果合成预览 · 左上为基础配色，右上为自定义配色，左下为命中，右下为受击。*

第一次击败守峰人弦月后，在收藏里领取「彗星罗盘」，装到**光环栏**。命中时，流星划过山峰。受击时，双星回到伙伴身边。解锁方式见[星落山径](#zh-trail)。

<details>
<summary>界面沿革 · 窄屏研究所与早期外观饰品</summary>

| 窄屏研究所开局 | 早期外观饰品界面存档 |
| :---: | :---: |
| ![竖屏研究所中的大木博士、初始伙伴和对白框](docs/images/kanto-lab-mobile.jpg) | ![早期版本以小火龙为模特的外观饰品预览](docs/images/kanto-cosmetics.jpg) |

</details>

<a id="zh-faq"></a>

## 常见问题

**首次导入后看不到操作按钮，怎么办？**

确认宿主支持插件 API v4，检查插件启用状态。全新 Tavern 3.5.0 配置首次创建插件目录时，可能需要完整退出并重启宿主，再进入同一张卡。

**为什么对战时不能打开背包？**

查看本场规则。「每方一件」用完额度后不能再用道具，「禁用背包」与星落山径全程限制背包。山径途中可以靠星屑或扎营恢复，想救起倒下的伙伴就留意「星泉瓶」。

**重新报名每日星图，为什么还是这几只伙伴？**

当天的六只候选和沿途对手固定。按同样的顺序选择星屑，还会看到相同的候选。北京时间零点后重新报名，才会使用新一天的星图。

**为什么图鉴里有 354 招，研习库里只有 353 招？**

「挣扎」由战斗规则在无可用招式时触发，研习库收录其余 353 招。

**为什么在特性库里搜「蓄水」会显示「储水」？**

两种写法指向同一项特性。打开「自由研习」后搜索任一名称即可，在伙伴信息里会显示「储水」。[查看设置与实战](#zh-study)

**如何启用配音？**

在 Tavern 中配置可用的 Fish Audio 服务。背景音乐和游戏音效随卡提供。

<a id="zh-scale"></a>
<a id="zh-architecture"></a>
<a id="zh-advantages"></a>

## 运行架构

| 模块 | 职责 |
| --- | --- |
| 叙事与世界书 | 剧情导演根据地点、前置选择和已结算的回执组织上下文。模型可按需检索 1,457 条世界书资料，涵盖 413 条人物、392 条物种、354 条招式及 298 条道具记录。 |
| 本地规则 | Pokémon Showdown 第三世代内核处理战斗。项目的规则模块处理捕获、成长、进化、任务及挑战奖励。模型参与出招时从当前合法指令中选择。 |
| 存档与恢复 | Tavern 的 MVU 变量 `stat_data.宝可梦` 保存一局游戏的权威状态。写入前核对轮次和正文版本，按战斗检查点恢复进度，按回执防止重复领奖。 |
| 舞台与客户端 | 34 个前端模块在构建时组装。舞台和战斗共用演出资源，战斗按需读取队伍、待命名伙伴及图鉴补充信息。 |

### 一次选路如何保存

面板点选「陡峭星脊」和在舞台说「我走险路」，都会先匹配当前可选的岔路。规则模块校验本轮状态，把路线、星屑、租借队和奖金进度写入存档，再生成下一战。重新打开面板时，报名时保存的种子和已选星屑决定候选，读档可以回到同一组选择。

### 性能测量

测试使用同一份 2.0.1 存档，宝可梦仓库中有 100 只伙伴。图鉴加载后，将单次战斗状态视图序列化为 UTF-8 JSON。按需读取仓库信息后，单次传输体积减少了约 **87.6%**。

| 测量对象 | 优化前 | 优化后 |
| --- | ---: | ---: |
| 单次战斗状态视图 | 136,905 字节 | 16,996 字节 |

窄屏布局在 360 像素宽的浏览器中验证。装饰动画会按设备调整刷新频率，实际帧率取决于设备与宿主。

<a id="zh-dev"></a>

## 从源码构建

需要 **Node.js 22+** 和 **Python 3.11+**。固定版本的引擎依赖随源码提供。首次准备资源时会下载发行卡并校验 SHA-256。已有完整卡时可将资源准备命令换为 `python scripts/fetch_assets.py --archive ../Pokemon-Kanto-2.1.0.dshcard`。

```sh
git clone https://github.com/weixinlll/dshcard-pokemon.git
cd dshcard-pokemon
python scripts/fetch_assets.py
python scripts/check_repository.py
npm test
python scripts/build_card.py dist/Pokemon-Kanto-2.1.0.dshcard
```

运行 `npm start` 可在 `127.0.0.1:4177` 预览本地规则与对战。角色卡导入、原生舞台与模型联动需要 DSH Tavern。

### 按功能查找源码

| 要查看的内容 | 入口 |
| --- | --- |
| 一段主线怎样从选择走到回访 | [八章剧情数据](pokemon-kanto/public/data/kanto-campaign.json) · [主线逻辑](pokemon-kanto/story-campaign.cjs) · [换装回访](pokemon-kanto/public/data/character-wardrobe-revisits.json) |
| 选队、星屑和岔路怎样结算 | [山路挑战](pokemon-kanto/trail-trial.cjs) · [星落山径](pokemon-kanto/rogue-trail.cjs) · [对白匹配](pokemon-kanto/trial-dialogue.cjs) · [租借队面板](pokemon-kanto/client-src/ui/trial-ui.js) |
| 自创招式怎样从表单进入战斗 | [预设与界面](pokemon-kanto/client-src/ui/study-ui.js) · [工坊规则](pokemon-kanto/workshop.cjs) · [研习与对战用例](pokemon-kanto/test/free-stage-workshop.test.cjs) |
| 一款演出怎样领取与绘制 | [收藏与解锁条件](pokemon-kanto/cosmetics.cjs) · [像素演出绘制](pokemon-kanto/public/atelier-art.cjs) |

[模块职责与数据流](docs/ARCHITECTURE.md) · [测试和验收](docs/TESTING.md) · [贡献指南](CONTRIBUTING.md) · [版本记录](CHANGELOG.md)

---

<a id="en"></a>

## English

**Pokémon Kanto** is an unofficial adventure card for DSH Tavern. Start at Professor Oak’s lab or describe your own trainer, hometown and partner. The conversation model narrates the journey. A local Generation III battle engine resolves turns, and the host saves your team, inventory and quest progress. The game interface and story are primarily in Simplified Chinese.

1. Get [DSH Tavern](https://github.com/flizzywine/dsh-tavern) with Plugin API v4 and select a conversation model.
2. Import the complete `.dshcard` from the character card screen. Back up your card and session before upgrading. [Download v2.1.0](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [Release notes](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0)
3. Start a new journey or reopen your previous session. Check your party, location and inventory before continuing.

**A first stop on Route 1** · Look for a new trainer with an empty case beside a crooked sign. Choose a partner to help, then decide whether to straighten the sign or search the grass for a lost Poké Ball. Visit again to hear what happened after you left. Later, the clues you record in Cerulean City determine which page Misty brings out when you return as Champion.

**Star Trail and the daily challenge** · After earning the Boulder Badge, visit Route 3 for a five-battle rental run. Pick three of six partners, choose a relic after each of the first four wins, and decide whether to camp or take a tougher route. The daily challenge resets at 00:00 Beijing time (UTC+8). A run in progress keeps its original course after midnight. Your first summit unlocks a customizable comet effect. [Follow a run in three screenshots](#zh-trail)

**Free Study** · Open 旅程手册 → 自创 and enable 自由研习 to teach moves and abilities across species. This setting is off by default. Learned moves and equipped abilities persist when you turn it off. Try searching for 储水 (Water Absorb) in 特性库, then teach Charizard 冰冻光束 (Ice Beam) in 招式库. [See the battle example](#zh-study)

[Illustrated guide](#gallery) · [Quest example](#zh-quests) · [Effect gallery](#zh-effects) · [Build instructions](#zh-dev) · [Architecture](docs/ARCHITECTURE.md)

---

<a id="ja"></a>

## 日本語

**ポケットモンスター カントー** は、DSH Tavern 向けの非公式ファン作品です。オーキド研究所で相棒を選ぶほか、出発地や主人公の設定を自分で書いて旅を始められます。会話モデルが物語を進め、ローカルの第3世代バトルエンジンがターンごとの結果を判定します。ゲーム内の表示と本文は主に簡体字中国語です。

1. プラグイン API v4 に対応した [DSH Tavern](https://github.com/flizzywine/dsh-tavern) を用意し、会話モデルを選びます。
2. キャラクターカード画面から `.dshcard` をインポートします。更新する場合は、元のカードとプレイ中のセッションを先にバックアップしてください。[v2.1.0 をダウンロード](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [更新内容](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0)
3. 新しい旅を始めるか、以前のセッションを開きます。再開時には手持ち、現在地、バッグを確認してください。

**1番道路で最初の依頼を受ける**　傾いた道しるべのそばに、空のケースを抱えた新人トレーナーがいます。手持ちから一緒に行く相棒を選び、先に道しるべを直すか、草むらでモンスターボールを探すかを決めましょう。後でもう一度訪れると、その後の話が聞けます。

**星落山径と毎日の挑戦**　グレーバッジを入手して3番道路へ。候補の6匹から3匹を選び、レンタルチームで5連戦に挑みます。最初の4勝では星のかけらを一つずつ選び、休憩するか、賞金の増える険しい道を進むかを決めます。毎日のコースは日本時間の午前1時に更新されます。挑戦中に日付が変わっても、受付時のコースで続けられます。[チーム選びから分かれ道までの画面](#zh-trail)

**自由研習**　「旅程手册 → 自创」で「自由研习」を有効にすると、種族の枠を超えて技や特性を覚えられます。初期設定はオフです。オフに戻しても、覚えた技と装備中の特性は引き継がれます。リザードンに「ちょすい」を付けるには「特性库」で「储水」を、「れいとうビーム」を覚えさせるには「招式库」で「冰冻光束」を検索します。[設定とバトルの例](#zh-study)

[遊び方と画面](#gallery) · [依頼の例](#zh-quests) · [演出図鑑](#zh-effects) · [ビルド手順](#zh-dev) · [開発資料](docs/ARCHITECTURE.md)

---

## Credits & License

- The daily challenge takes inspiration from [PokéRogue](https://github.com/pagefaultgames/pokerogue).
- This is an unofficial Pokémon fan project built for [DSH Tavern](https://github.com/flizzywine/dsh-tavern).
- Original source code and documentation are licensed under the **MIT License** ([LICENSE](LICENSE)).
- Pokémon names, characters, trademarks, third-party code, and bundled media remain the property of their respective owners and follow their respective licenses and attribution notices. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [pokemon-kanto/THIRD_PARTY_NOTICES.md](pokemon-kanto/THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).
