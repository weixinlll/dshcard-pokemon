"""Build the card from the complete unpacked working tree."""
from argparse import ArgumentParser
from base64 import b64encode
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo
import hashlib
import gzip
import json
import re
import subprocess
import os
import shutil
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
REPO = HERE.parent
VERSION = json.loads((REPO / "pokemon-kanto/package.json").read_text(encoding="utf-8"))["version"]
TITLE = json.loads((REPO / "pokemon-kanto/card-names.json").read_text(encoding="utf-8"))[0]
OPENING = (
    "摊开的地图被风掀起一角。有人在真新镇的北路画了个很小的箭头，箭头边上，出发人的名字还空着。\n\n"
    "你是谁？在哪里出发？谁会和你同行？也可以去大木研究所，看看桌上的三颗精灵球。\n\n"
    "可以打开「自定义开局」挑选，也可以直接写：开局：我是港口的见习船员，从枯叶市出发，带着杰尼龟。"
)
LORE_RULE = (
    "世界书保留已有叙事、状态与对话规则。缺少关于人物、宝可梦、地点或委托的具体资料时，"
    "用 kanto_lookup_lore 按标题、别名或 ID 读取。只知道当前地点时，用 list 加 location 和 kind；"
    "有当前委托或事件 ID 时优先查该 ID。只使用本轮需要的开场、人物动机和相关地名。"
    "人物的作品线与本局改编各自独立，进度、可用选项、关系与奖励来自本局 MVU。"
)


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write_json(path, value):
    path.write_text(json.dumps(value, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def free_opening(variables):
    world = variables["宝可梦"]
    world["剧情"].update(开局地点="pallet-outdoors", 开局模式="free-stage", 首只伙伴待获得=True, 初始御三家已选=False)
    world["队伍"] = []
    world["遭遇"] = None
    world["战斗"].update(状态="finished", 摘要="真新镇的早晨。你可以空手出发，也可以在旅途中结伴。", 结果="", 操作序号=0)
    for key in ("捕获图鉴", "见过图鉴", "闪光捕获图鉴", "闪光见过图鉴"):
        if key in world.get("统计", {}):
            world["统计"][key] = []


def update_opening(card):
    data = card["data"]
    greeting = data["first_mes"]
    match = re.search(r"<initvar>(.*?)</initvar>", greeting, flags=re.S)
    if not match:
        raise ValueError("Opening variable block missing")
    variables = json.loads(match[1])
    free_opening(variables)
    greeting = OPENING + "\n\n<initvar>\n" + json.dumps(variables, ensure_ascii=False, indent=2) + "\n</initvar>" + greeting[match.end():]
    data["first_mes"] = greeting
    data["scenario"] = data["scenario"].replace("故事从真新镇的大木研究所开始。", "").replace(
        "故事从真新镇的户外街道开始。研究所是玩家主动前往的地点。", "")
    setup_rule = "收到【自定义开局】后，按玩家填写的身份、地点、伙伴和场景写第一幕，留出接话或自主行动的余地。伙伴为无时，主角独自出发。地图落点用于出行，正文可以使用玩家的自定义地点名。"
    if setup_rule not in data["scenario"]:
        data["scenario"] = data["scenario"].rstrip() + "\n\n" + setup_rule
    book = data["character_book"]["entries"]
    for entry in book:
        if "content" in entry:
            entry["content"] = entry["content"].replace("开场位于大木研究所。", "").replace(
                "开场位于真新镇户外。玩家决定何时去研究所接触初始伙伴。", "")
        if entry.get("comment", "").startswith("[initvar]"):
            initial = json.loads(entry["content"])
            free_opening(initial)
            entry["content"] = json.dumps(initial, ensure_ascii=False, indent=2)
        elif entry.get("id") == 7:
            entry["content"] = ("开局先由舞台接收玩家输入。选择大木研究所时，沿用真新镇的经典开场，"
                "妙蛙种子、小火龙、杰尼龟等待玩家选择；允许先离开。伙伴性格、闪光与个体值由插件校验。"
                "选好后小茂可以邀战，玩家可以接受或日后回来。"
                "自定义路线按玩家填写的身份、地点和伙伴展开，独自出发也成立。")
    if not any(entry.get("comment") == "关都世界书按需检索" for entry in book):
        rule = next(entry for entry in book if entry["id"] == 1)
        book.append({**rule, "id": max(entry["id"] for entry in book) + 1, "keys": [], "secondary_keys": [],
                     "comment": "关都世界书按需检索", "constant": True, "enabled": True, "content": LORE_RULE})
    extension = data["extensions"]["dsh_tavern"]
    extension["openingSetup"] = {
        "version": 2, "title": "旅程的第一页", "intro": "写下身份、出发地点和同行伙伴。",
        "theme": {"accent": "#c90844", "background": "#eef3f7", "surface": "#ffffff", "text": "#171e2d", "font": "sans"},
        "fields": [{"key": "draft", "label": "开局输入", "type": "text", "required": True, "multiline": True,
                    "maxLength": 1200, "placeholder": "我是港口的见习船员，从枯叶市出发，带着杰尼龟。"}],
        "message": "【自定义开局】\n{draft}",
    }
    plugin = ROOT / "plugins/pokemon-kanto"
    options = json.loads(subprocess.check_output(
        ["node", "-e", "process.stdout.write(JSON.stringify(require('./opening-profile.cjs').options))"],
        cwd=plugin, encoding="utf-8"))
    sprites = plugin / "assets/kanto-media/assets/pokemon"
    options["starterIcons"] = {
        str(number): "data:image/png;base64," + b64encode((sprites / f"{number}.png").read_bytes()).decode("ascii")
        for number in (1, 4, 7)
    }
    town_backdrops = read_json(plugin / "opening-backdrops.json")
    primary = extension["openings"]["scenes"]["primary"]
    scenes, alternatives = {}, []
    for town in options["towns"]:
        node, name = town["id"], town["name"]
        key = "primary" if node == "pallet" else f"alternate:{len(alternatives)}"
        town["openingId"] = key
        text = greeting if key == "primary" else f"旅程从{name}开始。\n\n" + greeting[greeting.index("<initvar>"):]
        if key != "primary":
            alternatives.append(text)
        scenes[key] = {
            **primary, "greeting": hashlib.sha256(text.encode("utf-8")).hexdigest()[:16],
            "title": name, "summary": f"从{name}开始旅程。", "cast": [],
            "background": {**primary["background"], "assetId": town_backdrops[node]},
            "music": {**primary["music"], "assetId": "story-pallet"},
        }
    lab_id = f"alternate:{len(alternatives)}"
    initial = re.search(r"<initvar>(.*?)</initvar>", greeting, flags=re.S)
    lab_variables = subprocess.check_output([
        "node", "-e",
        "const values = JSON.parse(require('node:fs').readFileSync(0, 'utf8'));"
        "require('./free-opening.cjs').apply(values.宝可梦, {step:'lab'}, 1);"
        "process.stdout.write(JSON.stringify(values));",
    ], input=initial[1], cwd=plugin, encoding="utf-8")
    lab_text = ("三颗精灵球摆在桌上。大木博士问你想先认识哪一只。\n\n<initvar>\n"
                + lab_variables + "\n</initvar>" + greeting[initial.end():])
    alternatives.append(lab_text)
    options["labOpeningId"] = lab_id
    scenes[lab_id] = {
        **primary, "greeting": hashlib.sha256(lab_text.encode("utf-8")).hexdigest()[:16],
        "title": "大木研究所", "summary": "在真新镇研究所选择最初的伙伴。", "cast": [],
        "background": {**primary["background"], "assetId": "oak-lab"},
        "music": {**primary["music"], "assetId": "story-oak-lab"},
    }
    data["alternate_greetings"] = alternatives
    extension["openings"]["scenes"] = scenes
    pages = [page for page in extension["pages"] if page["id"] not in ("kanto-stage-entry", "kanto-opening")]
    html = (HERE / "opening-page.html").read_text(encoding="utf-8").replace(
        "__KANTO_OPENING_DATA__", json.dumps(options, ensure_ascii=False).replace("<", "\\u003c"))
    pages.append({"id": "kanto-opening", "label": "开局设定", "opening": True, "size": "full",
                  "closeControl": "page", "html": html})
    extension["pages"] = pages


def update_versions():
    manifest_path = ROOT / "dsh.json"
    card_path = ROOT / "card.json"
    package_path = ROOT / "plugins/pokemon-kanto/package.json"
    manifest = read_json(manifest_path)
    manifest["card"].update(version=VERSION, title=TITLE)
    write_json(manifest_path, manifest)
    card = read_json(card_path)
    card["data"]["character_version"] = VERSION
    card["data"]["name"] = TITLE
    update_opening(card)
    write_json(card_path, card)
    package = read_json(package_path)
    package["version"] = VERSION
    package.setdefault("scripts", {}).setdefault("test", "node --test test/*.test.*")
    write_json(package_path, package)


def assemble_sources(text, plugin):
    # The native host and standalone preview share the same public scripts.
    if "// KANTO INCLUDE " not in text:
        return text
    included = set()

    def inline_module(match):
        kind, name = match.groups()
        folder = plugin / "public" if kind == "SHARED" else plugin / "client-src" / kind.lower()
        path = folder / name
        if path in included:
            raise ValueError(f"Duplicate client module: {path}")
        included.add(path)
        source = path.read_text(encoding="utf-8").rstrip("\n")
        if kind == "PUBLIC":
            return f"// KANTO PUBLIC SCRIPT {name}\n{source}\n// KANTO END PUBLIC SCRIPT"
        return source

    text = re.sub(r"^// KANTO INCLUDE (PUBLIC|UI|SHARED) ([a-z-]+\.c?js)$", inline_module, text, flags=re.M)
    unbundled = set((plugin / "client-src").rglob("*.js")) - included
    if unbundled:
        raise ValueError(f"Client source missing from client.js: {sorted(unbundled)}")
    if "// KANTO INCLUDE " in text:
        raise ValueError("Unresolved client source module")
    return text


def update_client(client_path, plugin=None):
    plugin = plugin or client_path.parent
    text = assemble_sources(client_path.read_text(encoding="utf-8"), plugin)
    text = re.sub(
        r"    const y328Rules=document\.createElement\('style'\);\n"
        r"    y328Rules\.textContent=(?:\"(?:[^\"\\]|\\.)*\"|'(?:[^'\\]|\\.)*');\n"
        r"    document\.head\.append\(y328Rules\);\n"
        r"    ctx\.effect\?\.\(\(\)=>\(\)=>y328Rules\.remove\(\)\);\n",
        "", text,
    )
    css_marker = "    const stageRules=document.createElement('style');"
    if text.count(css_marker) != 1:
        raise ValueError("Unexpected Y3.28 style insertion point")
    panel_css = (plugin / "y328-panel.css").read_text(encoding="utf-8-sig")
    creator_css = (plugin / "creator-ui.css").read_text(encoding="utf-8-sig")
    text = text.replace(css_marker,
        "    const y328Rules=document.createElement('style');\n"
        "    y328Rules.textContent=" + json.dumps(panel_css + creator_css, ensure_ascii=False) + ";\n"
        "    document.head.append(y328Rules);\n"
        "    ctx.effect?.(()=>()=>y328Rules.remove());\n" + css_marker, 1)
    text, limit = re.subn(r"\bVERSION='\d+\.\d+\.\d+'", "VERSION='" + VERSION + "'", text)
    if limit != 1:
        raise ValueError("Unexpected client version declaration")
    client_path.write_text(text, encoding="utf-8")


def bundle_stage_renderer(client_path, plugin=None):
    client = client_path.read_text(encoding="utf-8")
    marker = "const loadBundledStagePixi=()=>null; // Filled by the release build."
    if client.count(marker) != 1:
        raise ValueError("Unexpected stage renderer insertion point")
    pixi = ((plugin or client_path.parent) / "vendor/pixi/pixi.min.js").read_text(encoding="utf-8")
    pixi = pixi.split("\n//# sourceMappingURL=", 1)[0]
    return client.replace(marker, "function loadBundledStagePixi(){\n" + pixi + "\nreturn PIXI;\n}", 1)


def shared_portrait_files(plugin):
    media = plugin / "assets/kanto-media"
    directories = ("assets/trainers/wardrobe-addon", "assets/trainers/compact-stage")
    native_pack = ROOT / "assets/kanto-native-stage"
    blobs = read_json(native_pack / "manifest.json")["blobs"]
    aliases_file = plugin / "public/data/native-assets.json"
    prefixes = tuple(directory + "/" for directory in directories)
    aliases = {key: value for key, value in read_json(aliases_file).items()
               if not key.startswith(prefixes) or (not (media / key).is_file() and (native_pack / value).is_file())}
    shared_files = set()
    for directory in directories:
        for file in sorted((media / directory).rglob("*.webp")):
            image = file.read_bytes()
            digest = hashlib.sha256(image).hexdigest()
            shared = f"media/{digest}.webp"
            packaged = native_pack / shared
            if blobs.get(digest, {}).get("ext") == "webp" and packaged.is_file() and packaged.read_bytes() == image:
                aliases[file.relative_to(media).as_posix()] = shared
                shared_files.add(file)
    write_json(aliases_file, aliases)
    return shared_files


def build(output):
    update_versions()
    update_client(ROOT / "plugins/pokemon-kanto/client.js")
    plugin = ROOT / "plugins/pokemon-kanto"
    subprocess.run(["node", "--check", "client.js"], cwd=plugin, check=True)
    shared_portraits = shared_portrait_files(plugin)
    animation_runtime = plugin / "assets/web/data/frlg-animation-runtime.json"
    animation_runtime.with_suffix(".json.gz").write_bytes(gzip.compress(animation_runtime.read_bytes(), mtime=0))
    for name, expression in {
        "battle": "require('./ui-resources.cjs').battleView()",
        "dex": "require('./engine.cjs').catalog",
        "figures": "require('./native-stage-state.cjs').stageFigures",
        "stage": "({...require('./ui-resources.cjs').stageView(),fxFiles:require('./public/data/fx-assets.json')})",
    }.items():
        data = subprocess.check_output(
            ["node", "-e", f"process.stdout.write(JSON.stringify({expression}))"], cwd=plugin
        )
        (plugin / f"assets/web/data/{name}.json.gz").write_bytes(gzip.compress(data, mtime=0))
    output.parent.mkdir(parents=True, exist_ok=True)
    temporary = output.with_suffix(".part")
    client_path = plugin / "client.js"
    pixi_source = plugin / "vendor/pixi/pixi.min.js"
    # The browser uses the compiled animation runtime. Keep the authoring data in source.
    skipped = shared_portraits | {pixi_source, plugin / "public/data/frlg-move-animation-source.json"}
    files = sorted(path for path in ROOT.rglob("*") if path.is_file() and path not in skipped
                   and not path.is_relative_to(plugin / "client-src"))
    with ZipFile(temporary, "w", ZIP_DEFLATED, compresslevel=6) as archive:
        for path in files:
            # Rebuilding from extracted media should not import local file timestamps.
            member = ZipInfo(path.relative_to(ROOT).as_posix())
            member.create_system = 3
            member.external_attr = 0o100644 << 16
            data = bundle_stage_renderer(path) if path == client_path else path.read_bytes()
            method = ZIP_STORED if path.suffix == ".webp" and len(data) >= 48 * 1024 else ZIP_DEFLATED
            archive.writestr(member, data, compress_type=method, compresslevel=6)
    with ZipFile(temporary) as archive:
        assert archive.testzip() is None, "corrupt archive member"
        assert len(archive.namelist()) == len(files)
        assert json.loads(archive.read("dsh.json"))["card"]["version"] == VERSION
    temporary.replace(output)
    checksum = hashlib.sha256()
    with output.open("rb") as file:
        while chunk := file.read(1024 * 1024):
            checksum.update(chunk)
    digest = checksum.hexdigest()
    (output.parent / "SHA256SUMS.txt").write_text(f"{digest}  {output.name}\n", encoding="ascii")
    print(json.dumps({"output": str(output.resolve()), "version": VERSION,
                      "files": len(files), "bytes": output.stat().st_size,
                      "sha256": digest}, ensure_ascii=False, indent=2))


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("output", nargs="?", type=Path, default=REPO / "dist" / f"pokemon-frlg-{VERSION}.dshcard")
    parser.add_argument("--standalone", action="store_true", help="Run the isolated local battle workbench")
    args = parser.parse_args()
    native = REPO / "resources" / "kanto-native-stage"
    plugin = REPO / "pokemon-kanto"
    if not (native / "manifest.json").is_file() or not (plugin / "assets/web/data/frlg-animation-runtime.json").is_file():
        parser.error("run python scripts/fetch_assets.py first")
    (REPO / "dist").mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="kanto-build-", dir=REPO / "dist") as temporary:
        global ROOT
        ROOT = Path(temporary) / "package"
        shutil.copytree(REPO / "card-source", ROOT)
        shutil.copytree(native, ROOT / "assets" / native.name)
        target = ROOT / "plugins/pokemon-kanto"
        shutil.copytree(plugin, target, ignore=shutil.ignore_patterns("__pycache__", "save", "node_modules"),
                        dirs_exist_ok=True)
        # The engine carries its fixed transitive dependency in the vendor tree.
        dependency = Path("vendor/showdown/node_modules")
        shutil.copytree(plugin / dependency, target / dependency)
        if args.standalone:
            env = {**os.environ}
            env.setdefault("KANTO_SAVE_PATH", str(plugin / "save/game.json"))
            subprocess.run(["node", str(target / "server.cjs")], cwd=target, env=env, check=True)
        else:
            build(args.output.resolve())


if __name__ == "__main__":
    main()
