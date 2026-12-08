#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p Resources
rm -rf Resources/content
ditto ../content Resources/content
python3 - <<'PY'
import json,pathlib
root=pathlib.Path("Resources/content")
books=json.loads((root/"bible/all_books.json").read_text())
assert books, "Bible catalog empty"
for b in books:
    p=root/"bible"/b["file"]
    assert p.is_file(), f"Missing Bible file: {p}"
    assert json.loads(p.read_text()).get("chapters"), f"No chapters: {p}"
print(f"Validated {len(books)} Bible index entries; licensing and canonical completeness require separate review.")
PY
xcodegen generate
