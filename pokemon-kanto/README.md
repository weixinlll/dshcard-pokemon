# 宝可梦·关都 2.0 插件

宿主入口是 `index.mjs`，客户端入口是 `client.js`。完整角色卡通过 DSH Tavern 导入，清单见 `../card-source/dsh.json`。普通玩家请从仓库首页下载发行卡。

开发使用 Node.js 22+、Python 3.10+。在仓库根目录执行 `python scripts/fetch_assets.py` 准备固定素材，运行 `npm test` 检查规则和宿主接口，运行 `npm run build` 构建。 `npm start` 打开独立规则预览，默认监听 `127.0.0.1:4177` 并使用 `pokemon-kanto/save/game.json`。可通过 `KANTO_PORT` 和 `KANTO_SAVE_PATH` 指定预览端口与存档。

完整开局、原生舞台和 Agent 联动在 Tavern 内验证。玩法和截图见仓库首页，技术细节见仓库的 `docs/`。
