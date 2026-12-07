"""Import the licensed source records without reconstructing missing text."""
import json, pathlib, hashlib, shutil, yaml
src=pathlib.Path("upstream-melkiat")
out=pathlib.Path("content/prayers/melkiat")
idx=json.loads((out/"source-index.json").read_text(encoding="utf-8"))
records=idx["records"]
assert len(records)==720 and len({r["id"] for r in records})==720
works=src/"_works"
archive=out/"upstream"
archive.mkdir(exist_ok=True)
shutil.copyfile(src/"LICENSE",archive/"LICENSE")
shutil.copyfile(src/"CITATION.cff",archive/"CITATION.cff")
groups=("masgabbiya","stanzas","tarafa_malke")
count=0
errors=[]
for r in records:
    path=src/r["path"]
    raw=path.read_bytes()
    blob=hashlib.sha1(b"blob "+str(len(raw)).encode()+b"\0"+raw).hexdigest()
    assert blob==r["sha"],r["id"]
    (archive/(r["id"]+".md")).write_bytes(raw)
    r["local"]=True
    try:
        text=raw.decode("utf-8")
        front=text.split("---",2)[1]
        data=yaml.safe_load(front) or {}
        subjects=data.get("subjects",[])
        r["subjects"]=subjects if isinstance(subjects,list) else [str(subjects)]
        r["type"]=str(data.get("type",""))
        titles=data.get("titles",[])
        r["titles"]=[str(t.get("en") or t.get("gez") or "") if isinstance(t,dict) else str(t) for t in titles] if isinstance(titles,list) else [str(titles)]
        sections=[]
        for group in groups:
            stanza_map=data.get(group) or {}
            if not isinstance(stanza_map,dict): continue
            for number,content in stanza_map.items():
                lines=content if isinstance(content,list) else [content]
                lines=[v if isinstance(v,str) else yaml.safe_dump(v,allow_unicode=True,sort_keys=False).strip() for v in lines]
                sections.append({"group":group,"number":str(number),"lines":lines})
        r["sectionCount"]=len(sections)
        (archive/(r["id"]+".json")).write_text(json.dumps({"id":r["id"],"sections":sections},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
        r["normalizedLocal"]=True
        if r["sectionCount"]: count+=1
    except Exception as e:
        r["parseError"]=type(e).__name__
        errors.append(r["id"])
idx["archiveComplete"]=True
idx["recordsWithNumberedSections"]=count
idx["totalNumberedSections"]=sum(r.get("sectionCount",0) for r in records)
idx["normalizedRecords"]=sum(bool(r.get("normalizedLocal")) for r in records)
idx["metadataParseErrors"]=errors
(out/"source-index.json").write_text(json.dumps(idx,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
assert len(list(archive.glob("*.md")))==720
print(json.dumps({"archived":len(records),"withNumberedSections":count,"metadataParseErrors":errors}))
