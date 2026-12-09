#!/usr/bin/env python3
"""Validate Fidel catalog and fail closed for complete-audio release."""
import argparse, json, pathlib, re
from urllib.parse import urlparse
p=argparse.ArgumentParser()
p.add_argument("--release", action="store_true")
a=p.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]
pack=json.loads((root/"content/courses/fidel.json").read_text(encoding="utf-8"))
forms=[g for f in pack["families"] for g in f["forms"]]
slots=pack["letterRecordings"]
assert len(pack["families"])==34 and len(forms)==len(set(forms))==238
assert len(slots)==238 and [s["glyph"] for s in slots]==forms
assert len(pack["lessons"])==9 and len({l["id"] for l in pack["lessons"]})==9
approved=0
for row in slots+pack.get("recordings",[]):
    status=row.get("status")
    if status not in ("open-license","written-permission"):
        assert not row.get("url") and not row.get("offlineFile"), "Unapproved media must not be distributed"
        continue
    assert all(row.get(k) for k in ("author","license","licenseUrl","source")), "Missing attribution"
    local=row.get("offlineFile")
    url=row.get("url")
    if local:
        assert re.fullmatch(r"audio/fidel/[A-Za-z0-9_.-]+\.(wav|mp3|m4a|ogg)",local)
        assert (root/"content"/local).is_file(), "Missing offline file"
    if url:
        u=urlparse(url)
        assert u.scheme=="https" and u.hostname in ("commons.wikimedia.org","upload.wikimedia.org")
    assert local or url, "Approved recording has no playable asset"
    if "glyph" in row:
        approved+=1
print(f"Fidel structure validated: {approved}/238 approved letter recordings")
if a.release:
    assert approved==238, "Complete pronunciation release blocked: missing approved recordings"
    assert all(s.get("offlineFile") for s in slots), "Offline pronunciation incomplete"
    assert pack.get("reviewStatus")=="Native-speaker review completed", "Linguistic review pending"
