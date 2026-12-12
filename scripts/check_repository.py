"""Check current source versions, prepared media and public documentation."""
import json
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

if __package__:
    from . import build_card
else:
    import build_card

ROOT = Path(__file__).resolve().parent.parent
PLUGIN = ROOT / "pokemon-kanto"
NATIVE = ROOT / "resources/kanto-native-stage"


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def check():
    version = read(PLUGIN / "package.json")["version"]
    card = read(ROOT / "card-source/card.json")
    metadata = read(ROOT / "card-source/dsh.json")
    release = read(ROOT / "release-manifest.json")
    assert version == read(ROOT / 'package.json')['version']
    assert version == metadata["card"]["version"] == card["data"]["character_version"] == release["version"]
    assert build_card.TITLE == metadata["card"]["title"] == card["data"]["name"]
    assert metadata["requires"]["tavernApi"] == 4
    assert len(metadata["plugins"]) == len(metadata["packs"]) == 1
    assert (PLUGIN / "vendor/showdown/sim/battle.js").is_file(), "Vendored engine missing"

    with TemporaryDirectory() as workspace:
        client = Path(workspace) / "client.js"
        source = (PLUGIN / "client.js").read_bytes()
        assert b"// KANTO INCLUDE " in source, "Expected client source tree"
        client.write_bytes(source)
        build_card.update_client(client, PLUGIN)
        bundled = build_card.bundle_stage_renderer(client, PLUGIN)
        subprocess.run(["node", "--input-type=module", "--check", "-"],
                       input=bundled.encode("utf-8"), check=True)

    pack = read(NATIVE / "manifest.json")
    assert pack["contentHash"] == metadata["packs"][0]["contentHash"]
    for file in pack["files"]:
        path = NATIVE / file["path"]
        assert path.is_file() and path.stat().st_size == file["size"], f"Incomplete stage asset: {path}"
    for name, folder in [("native-assets", NATIVE), ("fx-assets", PLUGIN / "assets/kanto-fx")]:
        for target in read(PLUGIN / f"public/data/{name}.json").values():
            assert (folder / target).is_file(), f"Unresolved {name}: {target}"

    readme = ROOT / "README.md"
    screenshots = re.findall(r"!\[[^\]]*\]\((docs/images/[^)]+)\)", readme.read_text(encoding="utf-8"))
    assert screenshots, "README gameplay screenshots missing"
    for name in screenshots:
        assert (ROOT / name).read_bytes().startswith(b"\xff\xd8\xff"), f"Invalid gameplay JPEG: {name}"
    pages = ["README.md", "CONTRIBUTING.md", "SECURITY.md", "THIRD_PARTY_NOTICES.md",
             "docs/TESTING.md", "docs/ARCHITECTURE.md", "docs/UPDATING.md"]
    for name in pages:
        path = ROOT / name
        for match in re.finditer(r"!?\[[^\]]*\]\(([^)]+)\)", path.read_text(encoding="utf-8")):
            target = match.group(1).split("#", 1)[0]
            if target and "://" not in target and not target.startswith("mailto:"):
                assert (path.parent / target).exists(), f"{name}: broken local link {target}"
    print(json.dumps({"ok": True, "version": version, "nativeAssets": len(pack["files"]),
                      "screenshots": len(screenshots), "tavernApi": metadata["requires"]["tavernApi"]}))


if __name__ == "__main__":
    check()
