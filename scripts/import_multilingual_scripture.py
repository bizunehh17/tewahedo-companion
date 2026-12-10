#!/usr/bin/env python3
"""Import permitted publisher chapter-text archives without rewriting Scripture."""
import hashlib, io, json, pathlib, re, urllib.request, zipfile
from html.parser import HTMLParser

ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE=ROOT/"content"/"religious-languages"
CAT=json.loads((ROOT/"content/courses/religious-languages.json").read_text(encoding="utf-8"))
ALLOWED={"gaz","gaze","gax","dwrl","gofwftw","jnje","mdyeth"}

def download(url, limit):
    req=urllib.request.Request(url,headers={"User-Agent":"Tewahedo-One-Archive-Importer/1.0"})
    with urllib.request.urlopen(req,timeout=90) as res:
        if not res.geturl().startswith(("https://ebible.org/","https://www.ebible.org/")):
            raise ValueError("unexpected source redirect")
        data=res.read(limit+1)
        if len(data)>limit: raise ValueError("download too large")
        return data

class Notice(HTMLParser):
    def __init__(self):
        super().__init__(); self.parts=[]; self.hidden=0
    def handle_starttag(self,t,a):
        if t in ("script","style"): self.hidden+=1
        if t in ("p","div","h1","h2","h3","li","br"): self.parts.append("\n")
    def handle_endtag(self,t):
        if t in ("script","style"): self.hidden=max(0,self.hidden-1)
    def handle_data(self,d):
        if not self.hidden: self.parts.append(d)

for edition in CAT["editions"]:
    id=edition["id"]
    if id not in ALLOWED: continue
    archive_url=f"https://ebible.org/Scriptures/{id}_readaloud.zip"
    notice_url=f"https://ebible.org/{id}/copyright.htm"
    raw=download(archive_url,40*1024*1024)
    rights=download(notice_url,1024*1024)
    parser=Notice(); parser.feed(rights.decode("utf-8","strict"))
    notice="".join(parser.parts).strip()
    expected="creativecommons.org/licenses/by-sa/4.0" if "BY-SA" in edition["license"] else "creativecommons.org/licenses/by/4.0"
    if expected not in rights.decode("utf-8","strict"):
        raise ValueError(f"{id}: license marker changed; manual review required")
    chapters=[]
    total=0
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        for info in sorted(z.infolist(),key=lambda x:x.filename):
            name=pathlib.PurePosixPath(info.filename).name
            if info.is_dir() or not name.lower().endswith(".txt"): continue
            if info.file_size>1024*1024: raise ValueError("oversized chapter")
            total+=info.file_size
            if total>60*1024*1024: raise ValueError("oversized expanded archive")
            if re.search(r"readme|copyright|license|about",name,re.I): continue
            text=z.read(info).decode("utf-8-sig","strict")
            if not text.strip(): continue
            chapters.append({"name":name,"text":text})
    if len(chapters)<100 or len({x["name"] for x in chapters})!=len(chapters):
        raise ValueError(f"{id}: unexpected chapter inventory")
    BASE.mkdir(parents=True,exist_ok=True)
    target=BASE/id
    target.mkdir(exist_ok=True)
    # Preserve publisher archive separately; display chapter text without rewriting.
    (target/"source.zip").write_bytes(raw)
    (target/"copyright.txt").write_text(notice,encoding="utf-8")
    records=[]
    for n,c in enumerate(chapters):
        path=f"chapter-{n+1:04d}.json"
        (target/path).write_text(json.dumps(c,ensure_ascii=False),encoding="utf-8")
        records.append({"name":c["name"],"path":path})
    index={"id":id,"source":archive_url,"copyrightSource":notice_url,"copyright":notice,"license":edition["license"],"sha256":hashlib.sha256(raw).hexdigest(),"chapters":records,"format":"Publisher plain-text chapter archive; no verse numbering added; canon completeness not independently validated."}
    (target/"index.json").write_text(json.dumps(index,ensure_ascii=False),encoding="utf-8")
    print(id,len(records),index["sha256"])
