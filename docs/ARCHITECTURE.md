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

[构建与测试](TESTING.md) · [第三方来源](../THIRD_PARTY_NOTICES.md)
