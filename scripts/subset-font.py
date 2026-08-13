#!/usr/bin/env python3
"""Subset Noto Serif SC to the CJK actually used on the site."""

from __future__ import annotations

import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "src"
OUT = ROOT / "public" / "fonts" / "noto-serif-sc.woff2"

CJK = re.compile(r"[\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]")
PUNCT = "。，、；：？！「」『』（）—…·《》-—–“”‘’　"


def collect_text() -> str:
    chars: set[str] = set(PUNCT)
    for path in SRC.rglob("*"):
        if path.suffix not in {".astro", ".md", ".ts", ".css"}:
            continue
        text = path.read_text(encoding="utf-8")
        chars.update(CJK.findall(text))
    return "".join(sorted(chars))


def main() -> int:
    source = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
    if source is None or not source.exists():
        print("usage: subset-font.py /path/to/NotoSerifSC-VF.ttf", file=sys.stderr)
        return 2
    text = collect_text()
    OUT.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "pyftsubset",
        str(source),
        f"--text={text}",
        "--layout-features=*",
        "--flavor=woff2",
        f"--output-file={OUT}",
        "--with-zopfli",
    ]
    print(f"subsetting {len(text)} chars from {source}")
    try:
        subprocess.run(cmd, check=True)
    except FileNotFoundError:
        cmd.remove("--with-zopfli")
        subprocess.run(cmd, check=True)
    print(f"wrote {OUT} ({OUT.stat().st_size} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
