# 舞台、规则与内容

宿主通过 `pokemon-kanto/index.mjs` 注册 Tavern 插件接口，前端 `client.js` 将本地行动、剧情和选项接入舞台。构建时生成压缩数据视图并内嵌舞台样式与渲染器。原生背景、人物、对白、履历和音乐由 Tavern 的舞台管理，战场和全屏工具从舞台打开。

| 层 | 源文件 | 作用 |
| --- | --- | --- |
| 角色卡 | `card-source/`、`scripts/opening-page.html` | 声明宿主 API、开局内容、世界书和插件。 |
| 宿主适配 | `index.mjs`、`lazy-runtime.cjs`、`y328-runtime.cjs` | 注册原生 MVU 结算、读取投影、维护一局游戏的顺序。 |
| 规则 | `mvu.cjs`、`engine.cjs`、`settlement-provider.cjs` | 服务端校验队伍、回合、道具、任务和成长，保留稳定的状态标识。 |
| 叙事 | `story-*.cjs`、`quest-*.cjs`、`lore/` | 管理事件、关联角色、委托与回访。Agent 从地点、别名或条目 ID 找当前资料。 |
| 舞台 | `client.js`、`native-stage-state.cjs`、`ui-resources.cjs` | 生成选项、原生立绘、舞台对白、战斗界面和地图工具。 |
| 媒体 | `assets/kanto-native-stage/` 与插件内运行资源 | 导入同一张卡。可复用的角色立绘由素材引用共享。 |

状态以 `stat_data.宝可梦` 为准。写操作受正文轮次、版本与宿主忙碌状态约束。战斗演出读取结构化事件，播完下一条时不需要模型再生成战果。独立 Node 预览主要用于战斗和规则调试，完整开局、原生舞台和 Agent 联动应在 Tavern 内验证。

## 2.1 的维护入口

- `card-names.json` 首项是构建使用的标题，其余项兼容历史卡名。宿主立绘、对白和结算共享这份清单。修改首项时同步更新 `card-source/` 的两份元数据。
- 内嵌战斗从 `enter-battle` 接收初始战况，使用 `battle-frame.js` 驱动战斗、背包、地图与商店。战斗期间由专用窗口读取进度，返回剧情后再刷新舞台。伙伴和委托页由 `scene-hud.js` 渲染。
- 修改浏览器逻辑时，按功能编辑 `pokemon-kanto/client-src/public/`。战斗主循环在 `app.js`，对战和收藏共用的演出在 `cosmetic-fx.js`。手册中的研习面板在 `client-src/ui/study-ui.js`。宿主注册和装配顺序在 `client.js`。`client-src/ui/` 中的 `native-stage.js` 协调舞台状态，`stage-adapter.js` 对接宿主舞台，`scene-routing.js` 决定下一个场景，`quest-dialogue.js` 生成委托对白，`scene-hud.js` 负责交互，`battle-frame.js` 管理战斗窗口。
- `scripts/build_card.py` 在临时目录依次展开 `KANTO INCLUDE`、合入样式、检查语法、生成压缩视图，最后嵌入 Pixi。新增浏览器模块要在调用位置写入对应的 PUBLIC 或 UI 标记。共用的 `public/atelier-art.cjs` 使用 SHARED 标记。独立预览通过 `ui-resources.cjs` 读同源文件，发行卡从装配后的客户端读取脚本。
- `workshop-actions.cjs` 负责意图、装备与待装。自然语言、研习成果和手册调用同一套装备规则。预演使用伙伴副本。新增实战效果时在 `workshop.cjs` 声明参数、目标与回合行为。旧自创战技按规则内容计算 ID，新增可选字段应在玩家选择后才写入。跨物种许可只在学习时检查，出战根据已学记录恢复。
- `quest-scenes.cjs` 按地点、人物和委托索引现场。新增现场时保持已有场景和选项 ID 稳定。主线对现场的影响写在 `public/data/quest-campaign-echoes.json`，按已保存的章节选项 ID 读取。角色回应可进入舞台和故事上下文，奖励由原委托回执结算。
- 新委托收藏在 `public/atelier-art.cjs` 的 localPixels 或 deepPixels 登记。在 pairs 搭配近景物件和远景画法。由 `cosmetics.cjs` 校验领取与保存的调色、速度、风向等参数。舞台、领取回执和战斗共用绘制函数。短演出卸载时取消动画帧，舞台跟随「减少动态」设置。
- 电脑仓库的完整状态供存档和整理界面使用。只读投影通过 `storage-slots.cjs` 保留待命名伙伴和数量。对战及菜单禁止把精简投影写回存档。修改投影时，用带仓库和待命名伙伴的旧档检查一次往返。
- 委托续谈和赠礼沿用故事轮次。交付时将回执传给 `story-conversation.cjs`，同步对话焦点。专属赠礼的回应短语在 `quest-scenes.cjs` 的 `giftReplies` 中按现场 ID 登记。对白、报酬和物品仍从原来的现场数据读取。
- 战斗粒子的前后两层共用一份尺寸，布局改变时由 ResizeObserver 更新。像素图章按收藏缓存，调色时替换旧图。命中和受击沿用战斗事件的 strike 和 guard 通知，测试时可把委托演出装在光环栏查看。
- `item-catalog.cjs` 统一生成道具索引。新客户端在载入图鉴后请求 `battle-play-v2`，由 `lazy-runtime.cjs` 选择战斗投影，`app.js` 合并静态图鉴、额外道具与秘传机摘要。旧客户端请求 `battle-play` 时仍取得完整道具清单。

### 山路挑战的状态流

`trail-trial.cjs` 统一处理报名条件、选项有效性、对战接续和离场。舞台按钮由 `client-src/ui/trial-ui.js` 渲染，`trial-dialogue.cjs` 把玩家的话匹配到同一份可用选项。新增选项时应同时提供可读的名称、效果、禁用原因和对应的对白匹配方式。

三连战和星落山径共用 `rental-draft.cjs` 的租借池、选队与队伍校验。星落专属的抽取、星屑和奖励放在 `rogue-trail.cjs`。报名写入 `剧情.场地服务.trailTrial`，选队后进入对战，胜利后依次选星屑、选路、再开战。抽取依赖入场时保存的种子和已选星屑，刷新面板或读档会重现当时的选项。每日路线在报名时记录北京时间日期。

每场对战只更新租借队。末战胜利由结算入口一次性发放金币，登记 `cleared['star-trail']` 及每日奖励日期。首通光环由 `cosmetics.cjs` 读取成就决定领取资格。新增路线时，沿用这些入口，避免在 UI 或剧情回复内直接改队伍和发奖。

## 从源码包复建

使用 Node.js 22 或更高版本及 Python 3.11 以上版本。在源码包根目录依次运行以下命令。仓库检查会调用实际装配流程，检测未引入的文件、重复引入、缺失模块和最终客户端的语法错误。首行的文件路径指向同版本的完整卡包。省略 `--archive` 时，脚本从 GitHub 下载当前版本。已有 2.0.1 的完整卡时也可指定它，脚本会按 `mediaSource` 校验共用媒体。

```sh
python scripts/fetch_assets.py --archive ../Pokemon-Kanto-2.1.0.dshcard
python scripts/check_repository.py
npm test
python scripts/build_card.py dist/Pokemon-Kanto-2.1.0.dshcard
```

[构建与测试](TESTING.md) · [第三方来源](../THIRD_PARTY_NOTICES.md)
