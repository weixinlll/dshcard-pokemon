<div align="center">

# 宝可梦·关东 · Pokémon Kanto

**DSH Tavern 角色卡｜第三世代回合制对战、关都与七岛冒险、AI 互动剧情**

[**下载完整角色卡 · v2.1.0**](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [发行说明与校验文件](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0) · [旧存档升级](docs/UPDATING.md)

[简体中文](#zh-cn) · [English](#en) · [日本語](#ja)

</div>

![2.1.0 窄屏界面，从左到右依次为自定义开局、自由研习、回合制对战与粒子工坊](docs/images/kanto-210-mobile.jpg)

<a id="zh-cn"></a>

《宝可梦·关东》是为 DSH Tavern 制作的非官方同人冒险。你可以在大木研究所挑选第一位伙伴，也可以写下自己的身份，从枯叶港独自出发。遇到训练家时，可以先交谈、约定阵容，再进入单打或双打。模型根据你的选择和战斗结果续写故事，队伍、道具和委托进度随当前旅程保存。

[安装](#zh-install) · [玩法指南](#zh-gameplay) · [实机画面](#gallery) · [架构](#zh-architecture) · [开发](#zh-dev) · [常见问题](#zh-faq)

<a id="zh-install"></a>

## 安装与升级

1. 准备支持 **插件 API v4** 的 [DSH Tavern](https://github.com/flizzywine/dsh-tavern)。剧情使用宿主当前选择的对话模型，游戏界面与正文以简体中文为主。
2. 下载约 **456 MiB** 的 `Pokemon-Kanto-2.1.0.dshcard`。角色卡包含插件、地图、立绘、音乐和音效，游玩只需这一个文件。[下载角色卡](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [SHA-256](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/SHA256SUMS.txt)
3. 在 Tavern 的人物卡页面导入文件，打开「宝可梦·关东」并新建旅程。可直接选择研究所开局，也可在「旅程的第一页」填写自定义开局。

**继续旧旅程**　先备份原卡和会话。导入时选中原卡进行替换，重新打开原会话，核对队伍、位置和背包后继续。[升级与回退](docs/UPDATING.md)

<a id="zh-gameplay"></a>

## 玩法指南

### 星落山径与每日星图

拿到岩石徽章后，在 **3 号道路 → 山路挑战** 报名。星落山径每次生成新路线，每日星图在北京时间零点刷新，进行中的挑战沿用报名当天的星图。

| 阶段 | 选择与影响 |
| --- | --- |
| 租借队伍 | 从 12 位伙伴中抽出 6 位，按出场顺序选择 3 位。五战均为单打，原队留在营地。 |
| 前四战 | 体力、异常状态和 PP 延续，禁用背包。每胜一场，从三枚星屑中选一枚，已选的星屑不再出现。 |
| 岔路 | 月光缓坡为存活伙伴恢复 35% HP、解除异常并为每招恢复 3 PP。陡峭星脊让下一战对手提升 3 级，登顶奖金增加 400 金币。 |
| 守峰人弦月 | 第五战获胜获得 2,000 金币及沿途奖金。每日星图当日首次通关再得 800 金币。首次登顶后可在演出收藏免费领取「彗星罗盘」。 |

选「星泉瓶」可以救起倒下的伙伴，选「彗尾羽」能提升全队速度。途中可以存档，离开 3 号道路会结束本次挑战。想带自己的伙伴上山，可报名普通或单属性三连战。

### 自由研习与自创战技

自由研习**默认关闭**。开启后，伙伴可以跨物种学习 353 个图鉴招式和 76 项第三世代特性。只需三步就能让喷火龙遇水回血，还能用冰冻光束还击。

1. 打开 **旅程手册 → 自创**，选中喷火龙，开启「自由研习」。
2. 在「特性库」搜索“蓄水”，选择「储水」并装备。受到水属性招式攻击时，可回复最大 HP 的四分之一。
3. 在「招式库」选择冰冻光束。招式位已满时，可先记入待装列表，之后再指定替换位置。遗忘秘传招式需要找遗忘爷爷。

关闭开关后，伙伴会保留已经学会和装备的战技。若想换回原特性，可在伙伴信息旁选择「恢复猛火」等对应操作。

工坊另有 **12 套预设、40 种招式效果、11 种特性效果、28 种指定演出**。例如给杰尼龟设计「海风回环」，选水属性、特殊攻击和吸取效果。出招后，实际造成的伤害将决定回复量。

![杰尼龟用自创招式海风回环攻击独角虫](docs/images/kanto-custom-move.jpg)

### 用对白推进旅程

| 在舞台输入 | 游戏中的结果 |
| --- | --- |
| 「开局：我是港口的见习船员，从枯叶市出发，带着杰尼龟。」 | 登记角色身份、出发地点和伙伴。 |
| 「我和喷火龙练习冰冻光束。」 | 开启自由研习后，正文确认喷火龙学成时生成研习回执。 |
| 「我报名每日星图。」 | 满足报名条件时打开当天的租借队选择，可继续说「我选择卡比兽」或「我确认租借队」。 |
| 「我拿走双芒石。」 | 本轮提供双芒石时，全队攻击和特攻各提升 8 点。 |
| 「我走险路。」 | 选定岔路并准备下一场对战。 |

接下委托后可以继续追问线索。交单时留意委托人的最后一句话，有些赠礼需要你开口回应。再访道馆时，馆主也可能提起你在主线里做过的选择。洛托通讯器会保存联络记录，部分联系人可以视频通话或沿用剧情阵容复战。

### 对战与演出

- **对战设置**提供轻松、旅程、挑战、战术大师四档旅程难度。AI 出招判断和即兴对白可独立开启。取得联盟冠军后，可返回原地点挑战 29 场地狱重赛。
- **背包 → 演出收藏**可按委托名检索新增的 39 款像素演出。调节颜色、风向和速度，再选择光环、登场、招式或胜利时机。「彗星罗盘」装在光环栏时，命中会划出流星，受击时双星回护。

![像素风物志中的雾灯星鲸、冰窟留声与炉心试火](docs/images/kanto-pixel-fx.jpg)

<a id="gallery"></a>

## 实机画面

| 大木研究所 | 常青森林 |
| :---: | :---: |
| ![在研究所选择初始伙伴](docs/images/kanto-lab.jpg) | ![在常青森林和小黄交谈](docs/images/kanto-story.jpg) |

<details>
<summary>展开开局、道馆委托、地图、通讯器与对战画面</summary>

| 自定义开局 | 常青森林对战 |
| :---: | :---: |
| ![自定义身份与伙伴](docs/images/kanto-creator.jpg) | ![小火龙对战独角虫](docs/images/kanto-battle.jpg) |

| 招式选择与 PP | 自创工坊 |
| :---: | :---: |
| ![对战指令](docs/images/kanto-battle-commands.jpg) | ![自创招式与特性](docs/images/kanto-workshop.jpg) |

| 联系人与复战 | 视频通话 |
| :---: | :---: |
| ![洛托通讯器会话](docs/images/kanto-rotom-chat.jpg) | ![小霞视频通话](docs/images/kanto-rotom-video.jpg) |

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
<a id="zh-architecture"></a>
<a id="zh-advantages"></a>

## 运行架构

| 模块 | 职责 |
| --- | --- |
| 叙事与世界书 | 剧情导演根据地点、前置选择和已结算的回执组织上下文。模型可按需检索 1,457 条世界书资料，涵盖 413 条人物、392 条物种、354 条招式及 298 条道具记录。 |
| 本地规则 | Pokémon Showdown 第三世代内核处理战斗。项目的规则模块处理捕获、成长、进化、任务及挑战奖励。模型参与出招时从当前合法指令中选择。 |
| 存档与恢复 | Tavern 的 MVU 变量 `stat_data.宝可梦` 保存一局游戏的权威状态。写入前核对轮次和正文版本，按战斗检查点恢复进度，按回执防止重复领奖。 |
| 舞台与客户端 | 34 个前端模块在构建时组装。舞台和战斗共用演出资源，战斗按需读取队伍、待命名伙伴及图鉴补充信息。 |

**性能测量**　在同一份包含 100 只仓库伙伴的 2.0.1 测试存档上，图鉴加载后，战斗状态视图序列化为 UTF-8 JSON 的体积从 136,905 字节降至 16,996 字节，减少约 87.6%。该数据衡量单次状态传输量。移动端布局使用 360 像素宽浏览器验证，实际帧率取决于设备与宿主。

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

[模块职责与数据流](docs/ARCHITECTURE.md) · [测试和验收](docs/TESTING.md) · [贡献指南](CONTRIBUTING.md) · [版本记录](CHANGELOG.md)

<a id="zh-faq"></a>

## 常见问题

**首次导入后看不到操作按钮，怎么办？**

确认宿主支持插件 API v4，检查插件启用状态。全新 Tavern 3.5.0 配置首次创建插件目录时，可能需要完整退出并重启宿主，再进入同一张卡。

**为什么图鉴里有 354 招，研习库里只有 353 招？**

「挣扎」由战斗规则在无可用招式时触发，研习库收录其余 353 招。

**如何启用配音？**

在 Tavern 中配置可用的 Fish Audio 服务。背景音乐和游戏音效随卡提供。

---

<a id="en"></a>

## English

**Pokémon Kanto** is an unofficial adventure card for DSH Tavern. Start at Professor Oak’s lab or describe your own trainer, hometown and partner. The conversation model narrates the journey. A local Generation III battle engine resolves turns, and the host saves your team, inventory and quest progress. The game interface and story are primarily in Simplified Chinese.

1. Get [DSH Tavern](https://github.com/flizzywine/dsh-tavern) with Plugin API v4 and select a conversation model.
2. Import the complete `.dshcard` from the character card screen. Back up your card and session before upgrading. [Download v2.1.0](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [Release notes](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0)
3. Start a new journey or reopen your previous session. Check your party, location and inventory before continuing.

**New in 2.1.0** · After earning the Boulder Badge, visit Route 3 for a five-battle rental run. Pick three of six partners, choose a relic after each of the first four wins, and decide whether to camp or take a tougher route. The daily challenge resets at 00:00 Beijing time (UTC+8). Your first summit unlocks a customizable comet effect.

**Free Study** · Open 旅程手册 → 自创 and enable 自由研习 to teach moves and abilities across species. This setting is off by default. Learned moves and equipped abilities persist when you turn it off.

[Gameplay gallery](#gallery) · [Build instructions](#zh-dev) · [Architecture](docs/ARCHITECTURE.md)

---

<a id="ja"></a>

## 日本語

**ポケットモンスター カントー** は、DSH Tavern 向けの非公式ファン作品です。オーキド研究所で相棒を選ぶほか、出発地や主人公の設定を自分で書いて旅を始められます。会話モデルが物語を進め、ローカルの第3世代バトルエンジンがターンごとの結果を判定します。ゲーム内の表示と本文は主に簡体字中国語です。

1. プラグイン API v4 に対応した [DSH Tavern](https://github.com/flizzywine/dsh-tavern) を用意し、会話モデルを選びます。
2. キャラクターカード画面から `.dshcard` をインポートします。更新する場合は、元のカードとプレイ中のセッションを先にバックアップしてください。[v2.1.0 をダウンロード](https://github.com/weixinlll/dshcard-pokemon/releases/download/v2.1.0/Pokemon-Kanto-2.1.0.dshcard) · [更新内容](https://github.com/weixinlll/dshcard-pokemon/releases/tag/v2.1.0)
3. 新しい旅を始めるか、以前のセッションを開きます。再開時には手持ち、現在地、バッグを確認してください。

**星落山径と毎日の挑戦**　グレーバッジを入手して3番道路へ。候補の6匹から3匹を選び、レンタルチームで5連戦に挑みます。最初の4勝では星のかけらを一つずつ選び、休憩するか、賞金の増える険しい道を進むかを決めます。毎日のコースは日本時間の午前1時に更新されます。

**自由研習**　「旅程手册 → 自创」で「自由研习」を有効にすると、種族の枠を超えて技や特性を覚えられます。初期設定はオフです。オフに戻しても、覚えた技と装備中の特性は引き継がれます。

[画面一覧](#gallery) · [ビルド手順](#zh-dev) · [開発資料](docs/ARCHITECTURE.md)

---

## Credits & License

- The daily challenge takes inspiration from [PokéRogue](https://github.com/pagefaultgames/pokerogue).
- This is an unofficial Pokémon fan project built for [DSH Tavern](https://github.com/flizzywine/dsh-tavern).
- Original source code and documentation are licensed under the **MIT License** ([LICENSE](LICENSE)).
- Pokémon names, characters, trademarks, third-party code, and bundled media remain the property of their respective owners and follow their respective licenses and attribution notices. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), [pokemon-kanto/THIRD_PARTY_NOTICES.md](pokemon-kanto/THIRD_PARTY_NOTICES.md), and [SECURITY.md](SECURITY.md).
