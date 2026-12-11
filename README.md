<div align="center">

# 宝可梦·关东 · Pokémon Kanto · ポケットモンスター カントー

**专属于你的宝可梦故事**

**[简体中文](#zh-cn)** · **[English](#en)** · **[日本語](#ja)**

[**下载角色卡 / Download / ダウンロード**](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.0.1/Pokemon-Kanto.dshcard) · [**v2.0.1**](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.0.1) · [**DSH Tavern**](https://github.com/flizzywine/dsh-tavern)

</div>

![常青森林实机，小火龙对战独角虫 / Charmander vs. Weedle in Viridian Forest / トキワのもりでヒトカゲとビードルが対戦](docs/images/kanto-battle.jpg)

<p align="center">DSH Tavern 原生战斗画面 · In-game Tavern battle · Tavern の実機バトル</p>

---

<a id="zh-cn"></a>

# 简体中文

从真新镇的大木研究所出发，或者写下「我是枯叶港的见习船员，带着杰尼龟上路」。你可以打一场道馆战，也可以为了答应过的人绕一趟路。等你回到常青森林，小黄有机会接上上次聊过的话。你一路练出来的伙伴，也会跟你走进下一场对战。

**《宝可梦·关东》是 DSH Tavern 的非官方宝可梦同人角色卡。** 它保留第三世代的回合制和火红／叶绿的地图机关，让 AI 根据你写下的行动、走过的地方和已有的选择续写故事。你在对白里想出的招式，经工坊登记后也能实际打出伤害。

[下载与开玩](#zh-install) · [玩法与实机](#zh-gameplay) · [内容规模](#zh-scale) · [规则与叙事](#zh-architecture) · [工程细节](#zh-advantages) · [开发](#zh-dev) · [常见问题](#zh-faq)

<a id="zh-install"></a>

## 下载与开玩

1. [下载完整角色卡 `Pokemon-Kanto.dshcard`](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.0.1/Pokemon-Kanto.dshcard)（v2.0.1，约 457 MiB）。背景、立绘、音乐、音效、皮肤和插件都在同一文件中。校验文件 `SHA256SUMS.txt` 在 [发行页](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.0.1)。
2. 打开支持 **插件 API v4** 的 [DSH Tavern](https://github.com/flizzywine/dsh-tavern)，在人物卡页面导入 `.dshcard`。打开「**宝可梦·关东**」并创建新游玩。
3. 进入研究所后，等桌上的御三家出现，再点选想带走的伙伴。也可以用角色创建工作台写自己的开局。旧存档请先备份会话，再按升级说明操作。 [升级与回退](docs/UPDATING.md)

<a id="zh-gameplay"></a>

## 游玩体验与实机画面

### 从你选的地方出发

可以住在真新镇，回家和妈妈说完话再去看大木博士；也可以大致写下身份、城镇和想同行的伙伴，预览后启程。想独自旅行也可以，等到了草丛再试着接近或邀请遇见的宝可梦。中文输入会区分实际行动与回忆、假设、转述等表达，聊起「上次和小茂打过一场」时可以继续聊天。

| 大木研究所选择御三家 | 自定义身份、出发地和同行伙伴 |
| :---: | :---: |
| ![大木研究所选择御三家](docs/images/kanto-lab.jpg) | ![自定义身份、出发地和同行伙伴](docs/images/kanto-creator.jpg) |

### 让自己写的招式进回合

例如让杰尼龟学习「海风回环」。在工坊录入属性、威力、命中率和吸取效果，确认后分配给伙伴。出招时消耗 PP、对手扣血、杰尼龟回复体力，动作沿用原版战斗界面，水束与回血回流按实际结算出现。

![原生战斗实机，杰尼龟用自创水系招式海风回环命中独角虫](docs/images/kanto-custom-move.jpg)

| 原生战斗指令和招式 PP | 登记自创招式与特性的工坊 |
| :---: | :---: |
| ![原生战斗指令和招式 PP](docs/images/kanto-battle-commands.jpg) | ![登记自创招式与特性的工坊](docs/images/kanto-workshop.jpg) |

### 世界记得你做过什么

在常青森林听小黄说说调查，在华蓝道馆接受小霞的委托，或坐船去七岛。委托、图鉴、关系和队伍随这趟旅程保存。世界书让模型按需查一条人物资料，旅程记忆让它接上你们实际经历的事。洛托通讯器可查看历史、继续联络、触发角色扮演式视频通话，也可在支持的联系人处发起沿用此前剧情阵容的复战。

![在常青森林和小黄交谈](docs/images/kanto-story.jpg)

| 洛托通讯器里的联系人会话与复战入口 | 洛托通讯器中的小霞视频通话 |
| :---: | :---: |
| ![洛托通讯器里的联系人会话与复战入口](docs/images/kanto-rotom-chat.jpg) | ![洛托通讯器中的小霞视频通话](docs/images/kanto-rotom-video.jpg) |

### 26 幅重制像素风物志

雾灯星鲸在像素光点间游过，冰窟留声散开有棱角的雪花。风物志随旅途解锁，可在饰品页预览，也可按饰品设置带入战斗。

![新版像素演出：雾灯星鲸、冰窟留声和炉心试火](docs/images/kanto-pixel-fx.jpg)

<details>
<summary>展开更多实机：道馆、七岛、狩猎地带、队伍和窄屏</summary>

| 华蓝道馆池边的小霞委托 | 柚子岛海岸巡护员联络赛 |
| :---: | :---: |
| ![华蓝道馆池边的小霞委托](docs/images/kanto-misty-quest.jpg) | ![柚子岛海岸巡护员联络赛](docs/images/kanto-orange-coast.jpg) |

| 狩猎地带的蛋蛋遭遇、步数与狩猎球 | 走进友好商店的小火龙与训练家 |
| :---: | :---: |
| ![狩猎地带的蛋蛋遭遇、步数与狩猎球](docs/images/kanto-safari-zone.jpg) | ![走进友好商店的小火龙与训练家](docs/images/kanto-shop.jpg) |

| 可缩放的关都与七岛地图入口 | 队伍详情和个体值／努力值雷达图 |
| :---: | :---: |
| ![可缩放的关都与七岛地图入口](docs/images/kanto-map.jpg) | ![队伍详情和个体值／努力值雷达图](docs/images/kanto-party-stats.jpg) |

| 窄屏上的研究所开局 | 早期外观饰品界面存档 |
| :---: | :---: |
| ![窄屏上的研究所开局](docs/images/kanto-lab-mobile.jpg) | ![早期外观饰品界面存档](docs/images/kanto-cosmetics.jpg) |

</details>

<a id="zh-scale"></a>
## 成品卡内容与素材规模

| 模块 | 成品卡收录与源码定义 |
| --- | --- |
| **舞台人物** | **108 位可上台人物与职业角色**（84 位具名或固定身份角色 + 24 个通用职业角色）。 |
| **服装与动作** | **108 套默认造型、55 套额外服装、12 个独立场景动作**；20 位核心人物配有换装。 |
| **表情与头像差分** | **1,155 个立绘差分位、1,155 个头像差分位**（按内容去重后为 **934 张立绘图与 914 张头像图**）。 |
| **地点与舞台场景** | **111 个旅程地图节点**、**423 张 Brotli 压缩瓦片地图**、**57 个启用舞台背景**、**37 个对战场景配置**。 |
| **音乐与声效映射** | **87 个原生舞台音乐条目**（74 份去重音频素材），配置 **111 个地点配乐映射**与 **28 个事件配乐映射**；108 位角色配有独立语音配置（优先 Fish Audio）。 |
| **道具、演出与外观** | **307 个舞台道具条目**、**32 套舞台演出**、**248 项战斗外观饰品定义**（含 26 幅原生 Canvas 像素风物志与 41 类粒子主题索引）。 |
| **主线、支线与七岛** | **8 章原创关都主线**、**37 条精修关都地点剧情**（剧情事件模块共 204 项事件定义）、**21 项普通委托与 31 项独立深度委托**（模块共含 30/40 项委托定义与 47 段交互现场）、**35 条换装回访剧情**；七岛含 **60 个地点节点、7 条委托与 14 段可交互现场**。 |
| **图鉴、招式与世界书** | **386 种第三世代图鉴 + 客串物种**、**354 个第三世代招式**（177 个原版脚本级适配 + 全 354 招式家族编排）、**1,457 条可检索世界书**（413 人物 / 392 物种 / 354 招式 / 298 道具）。 |

111 个旅程节点用于带着故事在地区间旅行，423 张瓦片地图用于走格与机关。世界书的 413 条人物资料覆盖剧情资料与对战阵容，108 位是有舞台配型的登场范围。

<a id="zh-architecture"></a>

## AI 续写故事，本地引擎结算规则

- **叙事沿着你的经历走。** 对话模型根据当前地点、已有的选择和人物记忆写对白与情节，需要资料时调用 `kanto_lookup_lore`。108 位可登场的人物和职业角色可以随舞台切换立绘、表情与声音。
- **回合由本地规则推进。** Showdown 第三世代内核运行单双打，捕获、逃跑、成长与进化由项目的火红／叶绿规则模块处理。对战有 6 档战术 AI，最高档可由 DSHT 后台模型在合法候选中选指令。
- **同一份存档接住两边。** `stat_data.宝可梦` 保存队伍、HP、PP、背包和任务进度。对战、工坊、洛托通讯器和地图机关的实际结果通过 MVU 结算写回，后续故事可以引用这些记录。

<a id="zh-advantages"></a>
## 工程细节

### 1. 原生 Tavern API v4 MVU 结算与并发安全架构
- **宿主级 MVU Settlement Provider（[settlement-provider.cjs](pokemon-kanto/settlement-provider.cjs) / [index.mjs](pokemon-kanto/index.mjs)）**：完整实现 DSH Tavern API v4 的 `mvuSettlementProvider`、`turnSection`、`settlementSection` 与 `onTurnSettled` 生命周期，并通过代理兼容旧版回退路径。
- **幂等回执与防篡改校验**：每轮结算生成包含 `故事轮次`、`正文版本` 与 SHA-256 `输入哈希 / 正文哈希` 的 `本地结算回执`，用于防止刷新或重演时重复发奖，并校验结算所用的正文版本；`diffJson` 在键结构变化时整块替换容器，避免 `strictSet` 下的键删除拒绝；内置 `__proto__` / `prototype` / `constructor` 原型链污染防护。
- **每局串行队列与乐观并发控制（[game-queue.cjs](pokemon-kanto/game-queue.cjs) / [y328-runtime.cjs](pokemon-kanto/y328-runtime.cjs)）**：所有扩展路由（角色创建、洛托通讯器、图鉴查询、工坊提案等）均通过每局独立的异步读写队列串行化，并校验 `{ turn, textVersion, variablesHash }` 乐观锁令牌，用于处理窄屏双击和后台任务并发写入。
- **抗误触的自然语言意图解析（[story-intents.cjs](pokemon-kanto/story-intents.cjs)）**：针对中文多从句语境进行了精细化语法切分与保护，能够准确识别并过滤**否定句**（“不要/不打/算了”）、**假设句**（“如果/假如/总有一天”）、**回忆/过去时态**（“记得/上次/昨天”）以及**转述引语**（“听说/他说”），减少谈起旧事时误触发战斗或剧情分支。

### 2. 第三世代 Showdown 内核与卡带级 FRLG 数学复刻
- **本地嵌入 Pokémon Showdown 第三世代模拟器（[engine.cjs](pokemon-kanto/engine.cjs) / [vendor/showdown](pokemon-kanto/vendor/showdown)）**：使用 `Dex.mod('gen3')` 在本地 Node.js 中完整运行第三世代**单打与双打**回合结算，精确处理属性克制、命中判定、先制度、速度线、天气、反射壁/光墙、特性触发、携带道具、异常状态与换人逻辑。
- **对照 `pret/pokefirered` 反编译源码的捕获与逃跑数学（[capture-escape-rules.cjs](pokemon-kanto/capture-escape-rules.cjs)）**：
  - 捕获公式严格遵循原版 C 语言从左到右的整数除法顺序、双次整数开方阈值计算（`captureThreshold`）与 4 次摇晃独立判定。
  - 逃跑公式复刻原版 `u8 speedVar` 8 位无符号整数溢出回绕（`& 0xff`）逻辑。
  - 完整支持特殊精灵球上下文校验：捕网球（水/虫）、潜水球（强制校验真实水下场景标记，绝不静默回退）、巢穴球（按目标等级动态加成）、重复球（校验图鉴收服记录）、计时球（按回合数累计）、大师球必中及豪华球/纪念球。
- **严格的火红/叶绿成长与进化权威（[growth-mechanics.cjs](pokemon-kanto/growth-mechanics.cjs)）**：
  - 结合 `Dex.mod('gen3frlg')`、57 个招式学习器/秘传机（`tmhm.json`）与遗传招式表校验全员合法配招；图图犬（#235）支持素描全三代合法招式。
  - 精确实现经验值按参战宝可梦平分（濒死不获经验与努力值）、学习装置对存活持有者分配半数经验池的规则。
  - 覆盖全部第三世代进化条件：等级、进化之石、通信及携带道具通信进化、昼夜亲密度、性格值（PID）分歧（刺尾虫→甲壳茧/盾甲茧）、攻防能力比分支（无畏小子三分支）、脱壳忍者衍生、美丽度进化以及全国图鉴解锁门槛校验。

### 3. 六档战术 AI 与可选 DSHT 后台模型协作
- **多层次战术评估引擎（[opponent-ai.cjs](pokemon-kanto/opponent-ai.cjs)）**：内置 `easy`、`normal`、`hard`、`expert`、`hell`、`ai` 六档难度。高阶难度会进行只读第三世代有效性预判——规避属性免疫、隔音、不眠/干劲、引火/储水/蓄电等特性陷阱；在双打中主动规避误伤队友同时保留蓄电/储水喂招等战术配合；对撒菱、替身、守住、祈愿、接棒、黑雾、再来一次、睡觉+醒睡果/梦话等战术做出高分权衡。
- **受限上下文的 DSHT 模型协同**：当启用 `ai` 难度或后台模型决策时，插件通过 `T.member` / `T.runTask` 仅向模型暴露裁剪后的公开战局摘要与合法候选指令列表（绝不泄露底层 MVU 或凭据），并在超时或非法输出时自动回退至确定性算法候选，让回合继续结算。
- **分级头目与二周目强化阵容（[boss-profiles.cjs](pokemon-kanto/boss-profiles.cjs) / [league-rematches.cjs](pokemon-kanto/league-rematches.cjs)）**：道馆馆主、火箭队干部（阿波罗、雅典娜、兰斯、拉姆达、坂木）、四天王、冠军及“地狱”难度挑战各自维护独立阵容策略，随徽章数、剧情章节与再战阶段动态升级。

### 4. 受控共创工坊：让玩家“写出来的招式和特性”真正进回合制
- **双端校验与确定性编码（[workshop.cjs](pokemon-kanto/workshop.cjs) / [custom-content.cjs](pokemon-kanto/custom-content.cjs)）**：玩家在叙事中构想的新招式或新特性，不会只停留在文本修饰，而是可以提交至工坊，经过严格的数值上下限校验与安全字符过滤，生成基于规则 JSON 的 **SHA-256 内容寻址 ID**（`kantom*` / `kantoa*`）。
- **编译为真实的 Showdown 运行时对象**：经玩家批准后，自定义招式会被直接编译为 `DataMove` 实例（支持吸取体力、反伤、击中换人、连续攻击、守住防连发、异常/畏缩、能力升降、祈雨/大晴天/沙暴/冰雹、反射壁/光墙等）；自定义特性会被编译为 `Ability` 实例（支持属性增伤、属性减伤、属性吸收回血、入场提速、每回合回复、指定异常免疫或继承合法第三世代既有特性），并在战场上由引擎真实结算。

### 5. 423 张 FRLG 瓦片地图引擎 × 关都与七岛立体叙事
- **Brotli 压缩的 423 张真实瓦片地图（[tile-world.cjs](pokemon-kanto/tile-world.cjs)）**：内嵌源自火红/叶绿映射数据的 423 张瓦片地图（碰撞层、高程/地形行为码、传送门 `warp` 校验、强制滑行地格、可推动怪力岩石、寻宝机器隐藏道具）。
- **可交互的原版机关谜题**：真实还原**枯叶道馆双开关电网机关**、**西尔佛公司门卡门禁**、**宝可梦屋秘密开关切门**以及**七岛阿斯卡纳之室推石机关**，全部由服务端状态机严格校验，无法跳过前置条件。
- **纵深交叉的多层剧情网络（[story-campaign.cjs](pokemon-kanto/story-campaign.cjs) / [frlg-sevii-world.cjs](pokemon-kanto/frlg-sevii-world.cjs) / [quest-gadgets.cjs](pokemon-kanto/quest-gadgets.cjs)）**：
  - 覆盖 **111 个宏观旅程地图节点**（含 **60 个七岛生态与岛屿节点**）、**8 章原创主线《关都：路还很长》**、**204 条分支剧情事件**（含 **37 条精修关都地点剧情**）、**30 项普通委托定义**（21 项现行关都普通委托 + 经典扩展）、**40 项深度装置委托定义**、**47 段可交互委托现场**、**11 个特别邂逅**及**华蓝市二周目分支后日谈**。

### 6. 按需检索的世界书 Tool 与剧情导演系统
- **1,457 条结构化资料的 Agent 工具（[lore-tool.cjs](pokemon-kanto/lore-tool.cjs) / [lore/manifest.json](pokemon-kanto/lore/manifest.json)）**：向模型注册原生 `kanto_lookup_lore` 工具，支持 `read`、`search`、`list`（按地点节点、类别与 `focusIds` 精准过滤），涵盖 **392 种宝可梦**、**354 个招式**、**298 件道具**与 **413 位人物（含标准/再战阵容）**。模型无需把几十万字设定塞进上下文，只在需要时“翻手册”即可。
- **连续性记忆导演（[story-director.cjs](pokemon-kanto/story-director.cjs)）**：自动把已确认的主线选择回响（`canonicalEchoes`）、伙伴共同记忆与好感度、进行中委托、刚结束的战斗回执与本地可用事件注入当轮上下文，让模型写出连贯且贴合当前存档的细腻剧情。

### 7. PixiJS + Clean-Room Canvas 2D 视听舞台与洛托通讯器
- **原版脚本改编的战斗演出（[BATTLE-FX-SOURCES.md](pokemon-kanto/public/BATTLE-FX-SOURCES.md) / [battle-cinematics.cjs](pokemon-kanto/battle-cinematics.cjs)）**：客户端结合 **PixiJS** 与 Clean-Room **Canvas 2D**，在全 354 个第三世代招式上配置了可辨识的动效家族，其中 **177 个招式脚本** 深度适配自火红原版动画脚本与精灵表（如寄生种子抛物线、飞叶快刀聚叶与交叉斩、破坏光线分 orb 轨迹、大字爆炎五角星、日光束蓄力与 15 颗绕行光球、金属光泽原版索引蒙版等），配合动态战场镜头、1×/2×/4× 倍速与“减少动态”开关。
- **248 项外观饰品与 26 幅像素风物志（[cosmetics.cjs](pokemon-kanto/cosmetics.cjs) / [atelier-art.cjs](pokemon-kanto/public/atelier-art.cjs)）**：包含 30+ 语义化粒子轨迹形态与 26 套重做为像素演出的“田野观察风物志”（如旅行植物压册、山口救援滑轮、镜湖双鲤、雾灯星鲸等），原生 Canvas 2D 先绘制到 240 × 136 的透明画布，再关闭图像平滑放大，保留像素硬边。演出共用 `RAF`，设有单特效 24 粒子、同屏 8 叠层与隐藏标签页自动暂停的性能预算。
- **多路线角色创建与洛托通讯器（[creator.cjs](pokemon-kanto/creator.cjs) / [y328-adapters.cjs](pokemon-kanto/y328-adapters.cjs)）**：支持**御三家路线**、**先旅行路线**（允许真正空队伍开局并在野外观察收服首只伙伴）与**特别邂逅白名单路线**；洛托通讯器内置 **18 位预置联系人**，随剧情会面动态扩容，支持通过 DSHT 进行实时第一人称语音/视频通话模拟，并支持复用对方实际交过手的阵容发起在线切磋。

<a id="zh-dev"></a>

## 源码开发与验证

需要 **Node.js 22+** 和 **Python 3.10+**。资源提取脚本会验证固定发行卡的 SHA-256，并将素材解包到 Git 忽略目录。已有发行包时可传入 `python scripts/fetch_assets.py --archive <文件路径>`。

```bash
git clone https://github.com/weixinlll/dshcard-pokemon.git
cd dshcard-pokemon
python scripts/fetch_assets.py
python scripts/check_repository.py
npm test
npm run build
```

构建产物在 `dist/`。运行 `npm start` 可在 `127.0.0.1:4177` 打开独立规则预览。要检查卡片导入、舞台与宿主交互，请使用 Tavern。开发入口为 `pokemon-kanto/index.mjs` 与 `pokemon-kanto/client.js`。项目测试覆盖战斗与捕获、成长、工坊校验、中文意图和结算并发。 [架构](docs/ARCHITECTURE.md) · [测试](docs/TESTING.md) · [参与开发](CONTRIBUTING.md) · [版本记录](CHANGELOG.md)

<a id="zh-faq"></a>

## 常见问题

**导入后没有动作按钮？** 检查 Tavern 是否支持插件 API v4。全新 Tavern 3.5.0 配置在首次初始化插件目录时可能需要完整退出并重新打开，再进入同一张卡。 [兼容与验证范围](docs/TESTING.md)

**怎么开启配音？** 请在 Tavern 的配音设置中配置可用的 Fish Audio 服务及网络。人物语音优先采用 Fish Audio，随卡 BGM 和音效可在本地播放。叙事使用 Tavern 当前选择的对话模型。

**英文和日文是游戏内语言吗？** 这是项目说明的三语版本，随卡正文和界面以简体中文为主。

[简体中文](#zh-cn) · [English](#en) · [日本語](#ja)

---

<a id="en"></a>

# English

**Your own Pokémon story.** Take a starter from Professor Oak, or write your own first scene: “I'm a deckhand from Vermilion City, setting out with Squirtle.” Challenge a Gym, take a detour to keep a promise, then return to Viridian Forest and pick up a conversation with Yellow. The party you've raised along the way comes with you into the next battle.

**Pokémon Kanto is an unofficial fan-made RPG card for DSH Tavern.** It brings together Generation III turn-based battles, FireRed and LeafGreen map puzzles, and AI-assisted roleplay that draws on your actions and journey history. A move you dream up in dialogue can deal real damage after you register it in the Workshop.

[Download & play](#en-install) · [Gameplay & screenshots](#en-gameplay) · [What's included](#en-scale) · [Story & rules](#en-architecture) · [Engineering](#en-advantages) · [Development](#en-dev) · [FAQ](#en-faq)

<a id="en-install"></a>

## Download & play

1. [Download the complete `Pokemon-Kanto.dshcard`](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.0.1/Pokemon-Kanto.dshcard) (v2.0.1, about 457 MiB). It includes the plugin, art, music, sound effects, and skins. Find `SHA256SUMS.txt` on the [release page](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.0.1) to verify the download.
2. In [DSH Tavern](https://github.com/flizzywine/dsh-tavern) with **Plugin API v4** support, import the `.dshcard` from the character cards page. Open **宝可梦·关东** and start a new game.
3. When the starters appear in the lab, pick your partner. You can also use the character creator to write your own opening. For an existing save, back up the session before updating. [Updating and rollback](docs/UPDATING.md)

<a id="en-gameplay"></a>

## Gameplay & screenshots

### Start wherever your story begins

Visit your mom and walk over to Professor Oak’s Lab in Pallet Town, or write a trainer background, pick a hometown, and preview your opening. You can head out with an empty party and approach a wild Pokémon when you meet one. The Chinese intent parser handles phrases such as “I battled my rival last time” as recollections, so a casual mention can stay part of the conversation.

| Choosing a starter at Professor Oak’s Lab | Custom trainer, hometown, and companion |
| :---: | :---: |
| ![Choosing a starter at Professor Oak’s Lab](docs/images/kanto-lab.jpg) | ![Custom trainer, hometown, and companion](docs/images/kanto-creator.jpg) |

### Use your own move in a real turn

Teach Squirtle a Water-type move called Sea Breeze Loop. Set its type, power, accuracy, and drain in the Workshop, then approve the move and assign it to Squirtle. In the native battle screen the move spends PP, damages the target, and restores HP. The water beam and returning particles follow the resolved effects.

![Squirtle hits Weedle with the custom Water-type move Sea Breeze Loop in Tavern](docs/images/kanto-custom-move.jpg)

| Move commands and PP in the native battle screen | The custom move and ability Workshop |
| :---: | :---: |
| ![Move commands and PP in the native battle screen](docs/images/kanto-battle-commands.jpg) | ![The custom move and ability Workshop](docs/images/kanto-workshop.jpg) |

### Pick up where you left off

Hear about Yellow’s fieldwork in Viridian Forest, take on a quest with Misty at Cerulean Gym, or catch a ferry to the Sevii Islands. The same save tracks quests, Pokédex records, relationships, and your party. Lore lookup gives the model a reference for the present scene, while journey history gives it something specific to remember about you. The Rotom Phone keeps messages, supports in-character video calls, and lets you replay a match with an eligible contact’s previous story roster.

![Talking with Yellow in Viridian Forest](docs/images/kanto-story.jpg)

| Rotom Phone messages and the rematch button | An in-game video call with Misty |
| :---: | :---: |
| ![Rotom Phone messages and the rematch button](docs/images/kanto-rotom-chat.jpg) | ![An in-game video call with Misty](docs/images/kanto-rotom-video.jpg) |

### 26 field studies rebuilt in pixel art

Watch a whale swim through a constellation or snowflakes scatter in an ice cave. Unlock field studies as you travel, preview them in the cosmetics panel, and equip the ones you want to bring into battle.

![New pixel effects featuring a star whale, ice crystals, and a hearth fire](docs/images/kanto-pixel-fx.jpg)

<details>
<summary>More screenshots from Gyms, the Sevii Islands, the Safari Zone, and mobile</summary>

| Misty’s poolside quest at Cerulean Gym | A coastal ranger match in the Orange Islands |
| :---: | :---: |
| ![Misty’s poolside quest at Cerulean Gym](docs/images/kanto-misty-quest.jpg) | ![A coastal ranger match in the Orange Islands](docs/images/kanto-orange-coast.jpg) |

| Exeggcute in the Safari Zone with step and ball counters | A trainer and Charmander visit a Poké Mart |
| :---: | :---: |
| ![Exeggcute in the Safari Zone with step and ball counters](docs/images/kanto-safari-zone.jpg) | ![A trainer and Charmander visit a Poké Mart](docs/images/kanto-shop.jpg) |

| Zoomable Kanto map with Sevii navigation | Party details with an IV and EV radar chart |
| :---: | :---: |
| ![Zoomable Kanto map with Sevii navigation](docs/images/kanto-map.jpg) | ![Party details with an IV and EV radar chart](docs/images/kanto-party-stats.jpg) |

| The lab opening on a narrow screen | Archived view of the earlier cosmetics screen |
| :---: | :---: |
| ![The lab opening on a narrow screen](docs/images/kanto-lab-mobile.jpg) | ![Archived view of the earlier cosmetics screen](docs/images/kanto-cosmetics.jpg) |

</details>

<a id="en-scale"></a>
## What’s included

| Category | Packaged Card & Codebase Coverage |
| --- | --- |
| **Stage Cast** | **108 stage characters & trainer classes** (84 named/fixed-identity characters + 24 generic trainer classes). |
| **Outfits & Poses** | **108 default outfits, 55 extra outfits, 12 standalone scene poses** across 20 characters with outfit swaps. |
| **Portraits & Avatars** | **1,155 portrait slots & 1,155 avatar slots** (**934** deduplicated portraits & **914** deduplicated avatars). |
| **Maps & Backdrops** | **111 journey map nodes**, **423 Brotli-compressed FRLG tile maps**, **57 enabled stage backgrounds**, **37 battle backdrops**. |
| **Audio & Voice** | **87 native BGM entries** (74 deduplicated audio files), **111 location BGM mappings**, **28 event BGM mappings**, plus voice configs for all 108 cast members (Fish Audio prioritized). |
| **Props, VFX & Cosmetics** | **307 stage prop items**, **32 stage cinematics**, **248 cosmetic definitions**, **26 pixel-art field studies**. |
| **Story & Quests** | **8 original Kanto chapters**, **37 polished Kanto location stories** (204 total event definitions), **21 standard + 31 deep quests** (30/40 module definitions, 47 interactive scenes), **35 outfit revisits**, plus **60 Sevii locations, 7 Sevii quests & 14 interactive scenes**. |
| **Pokédex & Lore** | **386 Gen III species + guest species**, **354 Gen III moves** (177 source-script adaptations + animation families for all 354 moves), **1,457 searchable lore entries** (413 persons / 392 species / 354 moves / 298 items). |

The 111 journey nodes track travel between story locations. The 423 tile maps handle individual routes, interiors, and puzzles. The 413 lore profiles include trainer records and rosters. The 108 stage entries cover characters and trainer classes with stage assets.

<a id="en-architecture"></a>

## The model tells the story and the engine resolves the rules

- **Story follows your journey.** The dialogue model draws on your location, decisions, and character memories. It can call `kanto_lookup_lore` for a reference when a scene needs one. The stage can bring on 108 characters and trainer classes, with portraits, expressions, and voice settings.
- **Turns run locally.** Showdown resolves Gen III singles and doubles. The project’s FireRed and LeafGreen rules handle captures, fleeing, growth, and evolution. Six opponent tiers are available, with optional DSHT background decisions from a list of legal commands.
- **One save connects the systems.** `stat_data.宝可梦` stores the party, HP, PP, inventory, and quest progress. MVU settlement records the results of battles, Workshop changes, Rotom Phone actions, and map puzzles for future scenes.

<a id="en-advantages"></a>
## Engineering details

### 1. Native Tavern API v4 MVU Settlement & Concurrency Safety
- **Host-Native `mvuSettlementProvider` ([settlement-provider.cjs](pokemon-kanto/settlement-provider.cjs) / [index.mjs](pokemon-kanto/index.mjs))**: Integrates deeply with DSH Tavern API v4 (`mvuSettlementProvider`, `turnSection`, `settlementSection`, `onTurnSettled`, and legacy fallback adapters).
- **Idempotent Turn Receipts & Prototype Safety**: Every settled turn writes a cryptographic receipt (`故事轮次`, `正文版本`, and SHA-256 input/story hashes) to prevent double-settlement or duplicate rewards on page reloads or message replays. `diffJson` performs container-level replacements when object shapes change (avoiding `strictSet` key-deletion rejections) and guards every tree against `__proto__` / `prototype` / `constructor` pollution.
- **Per-Game Serialized Queues & Optimistic Concurrency ([game-queue.cjs](pokemon-kanto/game-queue.cjs) / [y328-runtime.cjs](pokemon-kanto/y328-runtime.cjs))**: All extension routes serialize per `gameId` and verify `{ turn, textVersion, variablesHash }` concurrency tokens to handle rapid taps and concurrent background writes.
- **Defensive Multi-Clause Intent Parser ([story-intents.cjs](pokemon-kanto/story-intents.cjs))**: Splits multi-clause Chinese player inputs while isolating **negations**, **hypotheticals**, **past-tense recollections**, and **reported speech**, to reduce unintended battles or story commitments from conversational mentions.

### 2. Local Pokémon Showdown Gen III Engine & `pret/pokefirered`-Verified Math
- **Embedded Showdown Gen III Simulator ([engine.cjs](pokemon-kanto/engine.cjs) / [vendor/showdown](pokemon-kanto/vendor/showdown))**: Runs `Dex.mod('gen3')` locally in Node.js for both **Singles and Doubles**, resolving type effectiveness, accuracy, priority brackets, speed order, weather, screens, abilities, held items, status conditions, and forced switches without a battle-server request.
- **Cartridge-Faithful Capture & Escape Math ([capture-escape-rules.cjs](pokemon-kanto/capture-escape-rules.cjs))**:
  - Capture odds replicate `pret/pokefirered`'s `Cmd_handleballthrow` left-to-right C integer divisions, double integer square-root thresholds, and 4-shake checks.
  - Escape odds reproduce the exact 8-bit `u8 speedVar` modulo-256 wraparound before RNG comparison.
  - Special Poké Balls enforce real battle context (Net, Nest, Repeat, Timer, Luxury, Premier, Master, plus strict underwater checks for Dive Ball that refuse silent fallback).
- **Strict FRLG Growth & Evolution Authority ([growth-mechanics.cjs](pokemon-kanto/growth-mechanics.cjs))**:
  - Enforces `gen3frlg` learnsets, egg moves, and 57 TM/HM compatibility rules (with Smeargle able to Sketch legal Gen III moves).
  - Implements participant EXP/EV division (excluding fainted Pokémon) and Exp. Share half-pool distribution across living holders.
  - Supports the full Gen III evolution matrix: level, stones, trade & held-item trade, day/night friendship, PID-based Silcoon/Cascoon split, stat-ratio Tyrogue branches, Shedinja spawning, beauty evolution, and National Pokédex gating.

### 3. Six-Tier Tactical Opponent AI & Bounded DSHT Model Collaboration
- **Gen III Viability-Aware AI ([opponent-ai.cjs](pokemon-kanto/opponent-ai.cjs))**: Features six difficulty tiers (`easy`, `normal`, `hard`, `expert`, `hell`, `ai`). Tactical tiers avoid type immunities, Soundproof, Insomnia/Vital Spirit, and Flash Fire/Water Absorb/Volt Absorb traps; prevent accidental friendly fire in Doubles while keeping deliberate ally-healing plays; and score Spikes, Substitute, Protect/Detect, Wish, Baton Pass, Haze, Encore, and Rest + Chesto/Lum Berry or Sleep Talk combos.
- **Bounded Background DSHT Decisions**: When `ai` difficulty is enabled, `T.member` / `T.runTask` receives only a sanitized battle summary and legal command candidates (never raw MVU secrets or credentials), with automatic deterministic fallback on timeout or malformed output.
- **Progressive Boss & Rematch Profiles ([boss-profiles.cjs](pokemon-kanto/boss-profiles.cjs) / [league-rematches.cjs](pokemon-kanto/league-rematches.cjs))**: Distinct team policies and scaling rosters for Gym Leaders, Team Rocket Executives (Archer, Ariana, Proton, Petrel, Giovanni), Elite Four, Champion, and Hell-tier challenges.

### 4. Controlled UGC Workshop: Turning Roleplay Ideas into Real Battle Mechanics
- **Schema-Validated, Content-Addressed Custom Moves & Abilities ([workshop.cjs](pokemon-kanto/workshop.cjs) / [custom-content.cjs](pokemon-kanto/custom-content.cjs))**: Moves and abilities conceived during story roleplay are validated against strict numeric bounds, hashed into deterministic SHA-256 IDs (`kantom*` / `kantoa*`), gated behind player approval, and compiled into genuine Showdown `DataMove` and `Ability` runtime objects (supporting drain, recoil, pivot switching, multi-hit, Protect stalling, weather, screens, stat stages, type resistance/absorption, entry speed boosts, passive regeneration, status immunity, and Gen III ability copying).

### 5. 423-Map FRLG Tile World & Multi-Layered Kanto + Sevii Narrative
- **Brotli-Compressed 423-Map Tile Engine ([tile-world.cjs](pokemon-kanto/tile-world.cjs))**: Embeds 423 FRLG tile maps with collision layers, elevation/tile behavior flags, warp validation, forced-movement tiles, pushable boulders, Itemfinder hidden items, Vermilion Gym twin electric switches, Silph Co. card-key doors, Pokémon Mansion secret switches, and Sevii Islands Tanoby Chambers boulder puzzles.
- **Rich Interlocking Quest & Story Graph**: Spans **111 macro journey nodes** (including **60 Sevii Islands locations**), **8 original Kanto chapters**, **204 story event definitions** (**37 polished Kanto location stories**), **30 standard NPC quest definitions** (**21 active Kanto quests**), **40 deep gadget quest definitions** (**31 standalone deep quests**), **47 interactive quest scenes**, **35 outfit-revisit scenes**, **11 special encounters**, **7 Sevii quests & 14 interactive island scenes**, and postgame Cerulean branches.

### 6. On-Demand Agent Lore Tool & Story Continuity Director
- **1,457-Entry `kanto_lookup_lore` Tool ([lore-tool.cjs](pokemon-kanto/lore-tool.cjs))**: Exposes **392 species**, **354 moves**, **298 items**, and **413 character profiles** (with trainer rosters) via `read`, `search`, and `list` (filtered by location, kind, and `focusIds`), so the model can look up references as needed.
- **Continuity Director ([story-director.cjs](pokemon-kanto/story-director.cjs))**: Injects verified campaign echoes, partner bond memories, active quests, and settled battle receipts directly into turn prompts.

### 7. PixiJS + Clean-Room Canvas 2D Cinematics, Cosmetics & Rotom Phone
- **FireRed-Inspired Battle VFX ([BATTLE-FX-SOURCES.md](pokemon-kanto/public/BATTLE-FX-SOURCES.md) / [battle-cinematics.cjs](pokemon-kanto/battle-cinematics.cjs))**: Combines **PixiJS** and clean-room **Canvas 2D** choreography across all 354 Gen III moves, with **177 move animation graphs** adapted from FireRed scripts and sprite sheets (e.g., Leech Seed arcs, Razor Leaf cutters, Hyper Beam orbs, Fire Blast ring/cross, Solar Beam charge + 15 orbiters, Metal Claw/Iron Defense indexed masks), dynamic battlefield camera motion, 1×/2×/4× playback speeds, and reduced-motion accessibility.
- **248 Cosmetic Definitions & 26 Pixel Field Studies ([cosmetics.cjs](pokemon-kanto/cosmetics.cjs) / [atelier-art.cjs](pokemon-kanto/public/atelier-art.cjs))**: Includes 30+ deterministic particle motion forms and 26 quest-linked field studies rebuilt as pixel effects. Canvas 2D draws on a 240 × 136 transparent surface and upscales it with image smoothing disabled. Effects are governed by strict frame budgets (max 24 particles/effect, 8 active overlays, shared RAF with hidden-tab pause).
- **3-Route Character Creator & Rotom Phone ([creator.cjs](pokemon-kanto/creator.cjs) / [y328-adapters.cjs](pokemon-kanto/y328-adapters.cjs))**: Supports Starter, Free Travel (starting with a true empty party in Pallet Town or a custom origin), and Special Encounter whitelist routes. The Rotom Phone ships with **18 preset contacts**, discovers new contacts from live story encounters, simulates in-character voice/video calls via DSHT, and enables online rematches reusing previously faced story teams.

<a id="en-dev"></a>

## Development & testing

Use **Node.js 22+** and **Python 3.10+**. The asset script verifies the pinned release archive by SHA-256 and extracts media into Git-ignored paths. If you already have the archive, run `python scripts/fetch_assets.py --archive <path>`.

```bash
git clone https://github.com/weixinlll/dshcard-pokemon.git
cd dshcard-pokemon
python scripts/fetch_assets.py
python scripts/check_repository.py
npm test
npm run build
```

The build writes to `dist/`. Run `npm start` for a standalone rules preview at `127.0.0.1:4177`. Use Tavern to check card import and native stage interactions. The plugin entry points are `pokemon-kanto/index.mjs` and `pokemon-kanto/client.js`. Tests cover battles, captures, growth, Workshop validation, Chinese intent parsing, and concurrent settlement. [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)

<a id="en-faq"></a>

## FAQ

**Where are the action buttons after import?** Check that your Tavern build supports Plugin API v4. A fresh Tavern 3.5.0 setup may need a full restart after the plugin directory is initialized. Reopen the same card after restarting. [Compatibility and test coverage](docs/TESTING.md)

**How do I enable voices?** Set up a working Fish Audio service and network access in Tavern’s voice settings. The bundled music and sound effects play locally. Narrative uses the dialogue model selected in Tavern.

**Can I play in English or Japanese?** This guide is available in three languages. The bundled story and game interface are primarily in Simplified Chinese.

[简体中文](#zh-cn) · [English](#en) · [日本語](#ja)

---

<a id="ja"></a>

# 日本語

**あなただけのポケモンの物語。** オーキド博士から最初の相棒を受け取ることも、「クチバの港で働く見習い船員。ゼニガメと旅に出る」と書いて始めることもできます。ジムを目指す途中、誰かとの約束を果たすために寄り道する。トキワのもりに戻れば、イエローと前に交わした話の続きをすることもあります。旅で育てた仲間は、次のバトルにも一緒に出られます。

**『ポケットモンスター カントー』は DSH Tavern 向けの非公式ファン制作 RPG カードです。** 第3世代のターン制バトルと『ファイアレッド・リーフグリーン』のマップギミックを遊びながら、これまでの行動や選択をもとに AI が物語を紡ぎます。会話から生まれた技も、工房で登録すればバトルで使えます。

[ダウンロードと遊び方](#ja-install) · [遊び方と実機画面](#ja-gallery) · [収録内容](#ja-scale) · [物語とルール](#ja-architecture) · [技術詳細](#ja-advantages) · [開発](#ja-dev) · [よくある質問](#ja-faq)

<a id="ja-install"></a>

## ダウンロードと遊び方

1. [完全版カード `Pokemon-Kanto.dshcard` をダウンロード](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.0.1/Pokemon-Kanto.dshcard)します（v2.0.1、約 457 MiB）。プラグイン、立ち絵、背景、BGM、効果音、スキンを同梱しています。`SHA256SUMS.txt` は [リリースページ](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.0.1)から取得できます。
2. **プラグイン API v4** 対応の [DSH Tavern](https://github.com/flizzywine/dsh-tavern)で、キャラクターカード一覧から `.dshcard` をインポートします。「**宝可梦·关东**」を開いて新しくプレイを開始します。
3. 研究所で最初の3匹が表示されたら、相棒を選びます。キャラクター作成画面から、オリジナルの出発シーンを設定することもできます。既存のセーブを更新する前にセッションをバックアップしてください。 [更新とロールバック](docs/UPDATING.md)

<a id="ja-gallery"></a>

## 遊び方と実機画面

### 出発地と最初の相棒を選ぶ

マサラタウンでお母さんと話してから研究所へ向かうことも、キャラクター作成画面で出身地や動機、相棒を決めることもできます。手持ちが空のまま旅に出て、草むらで出会ったポケモンに近づいてみるのも一つの始め方です。中国語の自由入力では、回想や仮定、伝聞といった表現を扱い、バトルの思い出を話しただけで対戦が始まるのを防ぎます。

| オーキド研究所で最初の3匹から選ぶ | トレーナーの設定、出発地、相棒を指定 |
| :---: | :---: |
| ![オーキド研究所で最初の3匹から選ぶ](docs/images/kanto-lab.jpg) | ![トレーナーの設定、出発地、相棒を指定](docs/images/kanto-creator.jpg) |

### 自分で考えた技をバトルで使う

ゼニガメにオリジナルのみず技「海風回環」を覚えさせてみましょう。工房でタイプ、威力、命中率、HP吸収効果を設定し、承認して相棒に割り当てます。Tavern のバトル画面で使うと PP が減り、相手にダメージを与え、ゼニガメの HP が回復します。水のビームと戻ってくる粒子は、ターンの処理結果に合わせて表示されます。

![ゼニガメがオリジナルのみず技でビードルに命中させる実機画面](docs/images/kanto-custom-move.jpg)

| バトル画面の技コマンドと PP | オリジナルの技や特性を登録する工房 |
| :---: | :---: |
| ![バトル画面の技コマンドと PP](docs/images/kanto-battle-commands.jpg) | ![オリジナルの技や特性を登録する工房](docs/images/kanto-workshop.jpg) |

### 前に出会った人と、話の続きを

トキワのもりでイエローの調査について聞き、ハナダジムではカスミの依頼を受け、船でナナシマへ向かえます。依頼や図鑑、人物との関係、手持ちは一つのセーブに残ります。AI は必要な設定を世界観資料から調べ、これまでの旅の記録を手がかりに会話を続けます。ロトム通信機では履歴の確認、キャラクターとのビデオ通話演出、対応する相手の以前のストーリー編成を使った再戦が楽しめます。

![トキワのもりでイエローと会話](docs/images/kanto-story.jpg)

| ロトム通信機のメッセージと再戦ボタン | ロトム通信機でカスミとビデオ通話 |
| :---: | :---: |
| ![ロトム通信機のメッセージと再戦ボタン](docs/images/kanto-rotom-chat.jpg) | ![ロトム通信機でカスミとビデオ通話](docs/images/kanto-rotom-video.jpg) |

### 26種類の観察画をドット演出に

星の粒の間を泳ぐクジラや、角ばった雪の結晶が散る氷の洞窟。旅の途中で解放した観察画は装飾画面で試せます。お気に入りを装備してバトルに持ち込めます。

![星のクジラ、氷の結晶、炉の炎を描く新しいドット演出](docs/images/kanto-pixel-fx.jpg)

<details>
<summary>ジム、ナナシマ、サファリゾーン、手持ち、縦長画面の実機ギャラリー</summary>

| ハナダジムのプールサイドでカスミから依頼 | オレンジ諸島の海岸でレンジャーと対戦 |
| :---: | :---: |
| ![ハナダジムのプールサイドでカスミから依頼](docs/images/kanto-misty-quest.jpg) | ![オレンジ諸島の海岸でレンジャーと対戦](docs/images/kanto-orange-coast.jpg) |

| サファリゾーンでのタマタマ遭遇と残り歩数・ボール数 | トレーナーとヒトカゲがフレンドリィショップへ |
| :---: | :---: |
| ![サファリゾーンでのタマタマ遭遇と残り歩数・ボール数](docs/images/kanto-safari-zone.jpg) | ![トレーナーとヒトカゲがフレンドリィショップへ](docs/images/kanto-shop.jpg) |

| カントーとナナシマを切り替えられる拡大マップ | 手持ちの詳細画面と個体値・努力値のレーダーチャート |
| :---: | :---: |
| ![カントーとナナシマを切り替えられる拡大マップ](docs/images/kanto-map.jpg) | ![手持ちの詳細画面と個体値・努力値のレーダーチャート](docs/images/kanto-party-stats.jpg) |

| 縦長画面での研究所の導入シーン | 旧版の装飾画面 |
| :---: | :---: |
| ![縦長画面での研究所の導入シーン](docs/images/kanto-lab-mobile.jpg) | ![旧版の装飾画面](docs/images/kanto-cosmetics.jpg) |

</details>

<a id="ja-scale"></a>
## 収録内容と素材

| カテゴリ | 完成版カードとソースコードの収録内容 |
| --- | --- |
| **舞台キャラクター** | **108名**（固有キャラクター84名＋汎用トレーナークラス24種） |
| **衣装・ポーズ** | **デフォルト衣装108着・追加衣装55着・独立シーンポーズ12種** |
| **立ち絵・アイコン差分** | **立ち絵枠 1,155種・アイコン枠 1,155種**（重複排除後：**立ち絵934枚・アイコン914枚**） |
| **マップ・背景** | **旅路ノード 111ヶ所・Brotli圧縮タイルマップ 423枚・舞台背景 57種・バトル背景 37種** |
| **BGM・ボイス** | **BGM 87エントリ**（74音声素材）、**地点マッピング 111件・イベントマッピング 28件**、全108名ボイス設定（Fish Audio優先） |
| **小道具・演出・装飾** | **舞台小道具 307種・舞台演出 32セット・バトル装飾 248種・ドット演出の観察画 26種** |
| **物語・クエスト** | **オリジナル8章・カントー地点物語37話**（全204イベント定義）・**通常21／深度31依頼**（モジュール定義30／40件、47インタラクティブ現場）・**衣装再訪35話**・**ナナシマ60地点／7依頼／14現場** |
| **図鑑・ロア辞書** | **第3世代図鑑 386種＋ゲスト種・第3世代技 354種・Agent検索ロア 1,457件**（人物413／種族392／技354／道具298） |

111か所の旅路ノードは物語上の移動先、423枚のタイルマップはフィールド内の移動やギミックに使います。世界観資料の人物413件には対戦編成も含みます。舞台の108人・職種には立ち絵などの登場用素材があります。

<a id="ja-architecture"></a>

## AI が物語を紡ぎ、ローカルエンジンがルールを処理

- **旅の記録から物語が続く。** 対話モデルは現在地や選択、人物との思い出を参照し、必要に応じて `kanto_lookup_lore` で設定を検索します。舞台には立ち絵、表情、ボイス設定を持つ108人・職種が登場します。
- **ターン進行はローカルで処理。** Showdown が第3世代のシングル・ダブルバトルを処理し、捕獲、逃走、成長、進化は『ファイアレッド・リーフグリーン』に沿ったルールモジュールが担当します。対戦相手の強さは6段階で、DSHT を使う難易度では有効なコマンド候補からモデルが選べます。
- **一つのセーブに結果が残る。** `stat_data.宝可梦` に手持ち、HP、PP、道具、依頼進捗を保存します。バトル、工房、ロトム通信機、マップギミックで確定した結果が MVU に記録され、次の物語の材料になります。

<a id="ja-advantages"></a>
## 実装と設計

### 1. DSH Tavern API v4 ネイティブ MVU 精算と並行安全設計
- **ネイティブ `mvuSettlementProvider` 実装（[settlement-provider.cjs](pokemon-kanto/settlement-provider.cjs) / [index.mjs](pokemon-kanto/index.mjs)）**：API v4 の公式ライフサイクル（`mvuSettlementProvider` / `turnSection` / `settlementSection` / `onTurnSettled`）に対応し、旧ホスト向けフォールバックも完備。
- **冪等レシートとプロトタイプ汚染防御**：ターン毎に `故事轮次`・`正文版本`・SHA-256 ハッシュを含む `本地结算回执` を記録し、リロードや再生成による重複報酬を防止。`diffJson` によるコンテナ単位置換と `__proto__` / `prototype` / `constructor` キー検証により安全性を確保しています。
- **ゲーム単位の直列キューと楽観的排他制御（[game-queue.cjs](pokemon-kanto/game-queue.cjs) / [y328-runtime.cjs](pokemon-kanto/y328-runtime.cjs)）**：すべての拡張ルートを `gameId` ごとに直列化し、`{ turn, textVersion, variablesHash }` トークンを検証することで、モバイルでの連打やバックグラウンド処理との競合を遮断します。
- **誤爆を防ぐ自然言語インテント解析（[story-intents.cjs](pokemon-kanto/story-intents.cjs)）**：複文を構文保護しながら分割し、**否定・仮定・過去回想・伝聞引用**を除外。「過去のバトルを思い出して話しただけ」で勝手にエンカウントや選択肢確定が走るのを防ぎます。

### 2. Pokémon Showdown 第3世代シミュレータ内蔵 & FRLG 原作準拠計算
- **ローカル Showdown 第3世代エンジン（[engine.cjs](pokemon-kanto/engine.cjs) / [vendor/showdown](pokemon-kanto/vendor/showdown)）**：`Dex.mod('gen3')` を Node.js 上で直接駆動し、**シングル・ダブルバトル**のタイプ相性、命中、優先度、素早さ順、天候、壁、特性、持ち物、状態異常、交代を完全決定論で処理します。
- **`pret/pokefirered` の逆コンパイルソースを参照した捕獲・逃走計算（[capture-escape-rules.cjs](pokemon-kanto/capture-escape-rules.cjs)）**：
  - 捕獲率は原作Cコードの整数除算順序・2段階整数平方根・4回揺れ判定を忠実に再現。
  - 逃走率は原作 `u8 speedVar` の 8bit 符号なし整数ラップアラウンド（`& 0xff`）まで一致。
  - ネットボール、ネストボール、リピートボール、タイマーボール、マスターボール等の特殊ボールに加え、ダイブボールは明示的な水中コンテキストがない限りサイレントなフォールバックを許さず厳格に判定します。
- **厳格な FRLG 習得技・進化ルール（[growth-mechanics.cjs](pokemon-kanto/growth-mechanics.cjs)）**：`gen3frlg` 準拠のレベル技・タマゴ技・57種わざマシン／ひでんマシン判定、瀕死除外とがくしゅうそうちの経験値分配、性格値（PID）によるケムッソ進化分岐、能力値比によるバルキー進化分岐、ヌケニン派生、昼夜なつき度、通信・道具交換進化、全国図鑑フラグ制御に対応します。

### 3. 6段階タクティカル AI と制御された DSHT バックグラウンド連携
- **第3世代実戦思考 AI（[opponent-ai.cjs](pokemon-kanto/opponent-ai.cjs)）**：`easy` から `hell`・`ai` まで6段階の難易度を用意。上位AIは無効タイプ・ぼうおん・ふみん／やるき・もらいび／ちょすい／ちくでんを事前評価し、ダブルバトルでの味方誤爆を防ぎつつ吸収コンボを許容。まきびし、みがわり、まもる、ねがいごと、バトンタッチ、くろいきり、アンコール、ねむる＋カゴのみ／ねごと等をスコア評価します。
- **安全な DSHT モデル判断**：`ai` 難易度では `T.member` / `T.runTask` に対し、公開盤面の要約と合法コマンド候補のみを渡して思考させ、タイムアウトや不正応答時は即座に決定論的アルゴリズムへフォールバックします。
- **強化ボス・再戦ロスター（[boss-profiles.cjs](pokemon-kanto/boss-profiles.cjs) / [league-rematches.cjs](pokemon-kanto/league-rematches.cjs)）**：ジムリーダー、ロケット団幹部、四天王、チャンピオン、さらに「地獄（Hell）」級チャレンジまで段階別の専用パーティ構成を保持します。

### 4. 管理型 UGC ワークショップ：ロールプレイで生み出したオリジナル技・特性を実戦投入
- **スキーマ検証 & SHA-256 決定論的ID（[workshop.cjs](pokemon-kanto/workshop.cjs) / [custom-content.cjs](pokemon-kanto/custom-content.cjs)）**：物語の中で考案したオリジナル技や特性を、数値レンジ検証とプレイヤー承認を経て Showdown の実効的な `DataMove` / `Ability` オブジェクトへコンパイル。ドレイン、反動、交代技、連続攻撃、まもる系、天候、壁、タイプ吸収・軽減、登場時素早さ上昇、毎ターン回復、状態異常免疫、既存第3世代特性コピーなどがバトル上で実際に発動します。

### 5. 423枚 FRLG タイルマップエンジン × カントー＆ナナシマ重層シナリオ
- **Brotli 圧縮 423 マップのタイル探索エンジン（[tile-world.cjs](pokemon-kanto/tile-world.cjs)）**：衝突判定、段差・床挙動、ワープ検証、強制移動床、かいりき岩押し、ダウジングマシン隠しアイテム、さらに**クチバジムのゴミ箱スイッチ**、**シルフカンパニーのカードキー扉**、**ポケモン屋敷の秘密スイッチ**、**ナナシマ・アスカナのかぎ（七つの石室）の岩押しギミック**までサーバー側状態機械で再現。
- **広大なクエスト・イベント網**：**111 旅路マップノード**（うち**ナナシマ 60 ロケーション**）、**オリジナル8章メインストーリー**、**204 イベント定義**（推敲を加えた37件の地点シナリオ含む）、**30 通常依頼 / 40 深度ガジェット依頼定義**、**47 インタラクティブ現場**、**35 衣装別再訪イベント**、**11 特別邂逅**、ハナダクリア後分岐を収録。

### 6. オンデマンド世界観検索ツール（Agent Lore Tool）と連続性ディレクター
- **1,457件をオンデマンド検索する `kanto_lookup_lore`（[lore-tool.cjs](pokemon-kanto/lore-tool.cjs)）**：**ポケモン 392種 / 技 354種 / 道具 298種 / 人物 413名（手持ちロスター付）** のインデックスを `read`・`search`・`list` で必要時のみ検索でき、プロンプト肥大化を抑えつつ設定準拠の描写を実現します。
- **ストーリーディレクター（[story-director.cjs](pokemon-kanto/story-director.cjs)）**：確定済みのメイン選択エコー、相棒との共同記憶、進行中クエスト、直近のバトル結果要約を各ターンの文脈に統合します。

### 7. PixiJS + Clean-Room Canvas 2D 演出、着せ替え & ロトム通信機
- **原作スクリプト着想のバトルVFX（[BATTLE-FX-SOURCES.md](pokemon-kanto/public/BATTLE-FX-SOURCES.md) / [battle-cinematics.cjs](pokemon-kanto/battle-cinematics.cjs)）**：**PixiJS** と独自 **Canvas 2D** を組み合わせ、全354技のモーション系統を定義。うち **177技のアニメーションスクリプト** はファイアレッド原作スクリプトとスプライトを解析・再構築し、動的カメラワーク、1×/2×/4× 再生速度、モーション軽減設定を備えます。
- **248種コスメティック & 26種のオリジナルピクセル観察画（[cosmetics.cjs](pokemon-kanto/cosmetics.cjs) / [atelier-art.cjs](pokemon-kanto/public/atelier-art.cjs)）**：30種以上の決定的パーティクル軌道と、依頼達成で解放される26種の観察画をピクセル演出に刷新。Canvas 2D の 240 × 136 透明キャンバスに描画し、補間を無効にして拡大（1エフェクト最大24粒子・同時8レイヤー・非表示タブ自動停止の軽量設計）。
- **3ルートキャラクリエイト & ロトム通信機（[creator.cjs](pokemon-kanto/creator.cjs) / [y328-adapters.cjs](pokemon-kanto/y328-adapters.cjs)）**：御三家・自由旅立ち（手持ちゼロ開始対応）・特別邂逅の3ルートをサポート。ロトム通信機は**18名のプリセット連絡先**と旅路での新規連絡先追加、DSHT による音声／ビデオ通話ロールプレイ、過去に対戦した手持ちでのオンライン再戦に対応しています。

<a id="ja-dev"></a>

## 開発と検証

**Node.js 22 以上**と **Python 3.10 以上**が必要です。素材取得スクリプトは指定されたリリースカードを SHA-256 で照合し、Git の管理対象外のディレクトリに展開します。ダウンロード済みの場合は `python scripts/fetch_assets.py --archive <パス>` を使えます。

```bash
git clone https://github.com/weixinlll/dshcard-pokemon.git
cd dshcard-pokemon
python scripts/fetch_assets.py
python scripts/check_repository.py
npm test
npm run build
```

成果物は `dist/` に生成されます。`npm start` で `127.0.0.1:4177` のルール確認用プレビューを起動できます。カードのインポートや舞台操作は Tavern 上で検証してください。プラグインの入口は `pokemon-kanto/index.mjs` と `pokemon-kanto/client.js` です。バトル、捕獲、成長、工房の検証、中国語の意図解析、並行処理は自動テストの対象です。 [設計](docs/ARCHITECTURE.md) · [テスト](docs/TESTING.md) · [開発への参加](CONTRIBUTING.md) · [変更履歴](CHANGELOG.md)

<a id="ja-faq"></a>

## よくある質問

**インポート後に操作ボタンが見つからない場合は？** Tavern がプラグイン API v4 に対応していることを確認してください。Tavern 3.5.0 の新規環境では、プラグインフォルダー作成後に完全終了と再起動が必要な場合があります。再起動したら同じカードを開いてください。 [互換性と検証範囲](docs/TESTING.md)

**キャラクターのボイスを有効にするには？** Tavern の音声設定で、利用可能な Fish Audio とネットワークを設定してください。同梱の BGM と効果音はローカルで再生できます。物語は Tavern で選択中の対話モデルが生成します。

**日本語や英語でプレイできますか？** このガイドは3言語で読めます。カード本体のシナリオと画面は主に簡体字中国語です。

[简体中文](#zh-cn) · [English](#en) · [日本語](#ja)

---

## Credits & License / 署名与许可 / クレジット・ライセンス

画面来自 DSH Tavern 的实机录制与项目素材预览。 / Images show Tavern gameplay and project asset previews. / 実機画面とプロジェクトの素材プレビューを掲載しています。

- This is an unofficial Pokémon fan project built for [DSH Tavern](https://github.com/flizzywine/dsh-tavern).
- Original source code and documentation are licensed under the **MIT License** ([LICENSE](LICENSE)).
- Pokémon names, characters, trademarks, third-party code, and bundled media remain the property of their respective owners and follow their respective licenses and attribution notices. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [pokemon-kanto/THIRD_PARTY_NOTICES.md](pokemon-kanto/THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).
