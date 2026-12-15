"""Build the standalone game and source archive with the Python standard library."""
import argparse
import base64
import re
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
HTML = DIST / "Sprout.html"
ZIP = DIST / "Sprout-source.zip"
PACKS = ("coast.js", "music.js", "forge.js", "forest.js", "galaxy.js")


def read(name):
    return (SRC / name).read_text(encoding="utf-8")


def standalone():
    page = read("index.html")
    font = base64.b64encode((SRC / "pixel.woff").read_bytes()).decode("ascii")
    css = read("style.css").replace("pixel.woff", "data:font/woff;base64," + font)
    page = page.replace('<link rel="stylesheet" href="style.css">', f"<style>{css}</style>")
    included = set()

    def inline(name):
        included.add(name)
        return "<script>\n" + read(name) + "\n</script>"

    def scripts(match):
        name = match.group(1)
        # Register the network-loaded chapters before the main game starts.
        if name == "game.js":
            return "\n".join(inline(n) for n in (*PACKS, name))
        return inline(name)

    page = re.sub(r'<script src="([\w.-]+\.js)"></script>', scripts, page)
    if included != {path.name for path in SRC.glob("*.js")}:
        raise SystemExit("Check PACKS and the script tags in src/index.html")
    if "<script src=" in page or 'rel="stylesheet"' in page or font not in page:
        raise SystemExit("Missing inline script, stylesheet or font")
    licenses = "\n\n".join(p.read_text(encoding="utf-8") for p in sorted(SRC.rglob("*.txt")))
    block = '<script type="text/plain" id="font-licenses">\n' + licenses + "\n</script>\n"
    return page.replace("</head>", block + "</head>").encode("utf-8")


def source_files():
    paths = [SRC / n for n in ("index.html", "style.css", "pixel.woff", "README.md", "OFL.txt")]
    paths.extend(SRC.glob("*.js"))
    paths.extend((SRC / "LICENSES").rglob("*.txt"))
    return {"Sprout/" + p.relative_to(SRC).as_posix(): p.read_bytes() for p in sorted(paths)}


def matches(files):
    with ZipFile(ZIP) as archive:
        return (sorted(archive.namelist()) == sorted(files)
                and all(archive.read(name) == data for name, data in files.items()))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify without writing any files")
    args = parser.parse_args()
    page, files = standalone(), source_files()
    if not args.check:
        DIST.mkdir(exist_ok=True)
        HTML.write_bytes(page)
        # Keep the original archive when only file timestamps changed after a clone.
        if not ZIP.exists() or not matches(files):
            with ZipFile(ZIP, "w") as archive:
                for name, data in files.items():
                    entry = ZipInfo(name)
                    entry.external_attr = 0o100644 << 16
                    archive.writestr(entry, data, compress_type=ZIP_DEFLATED)
    if not HTML.is_file() or HTML.read_bytes() != page:
        raise SystemExit("Run python3 build.py to refresh dist/Sprout.html")
    if not ZIP.is_file() or not matches(files):
        raise SystemExit("Run python3 build.py to refresh dist/Sprout-source.zip")
    print(f"OK: Sprout.html ({len(page)} bytes), Sprout-source.zip ({len(files)} files)")


if __name__ == "__main__":
    main()
