"""Archive every eligible original WAV in the Lingua Libre Amharic category.
No synthetic audio, no inferred license, no changed audio bytes.
"""
import argparse, hashlib, json, pathlib, re, time, urllib.parse, urllib.request, urllib.error
from html.parser import HTMLParser

ROOT=pathlib.Path("content")
OUT=ROOT/"audio/fidel"
OUT.mkdir(parents=True,exist_ok=True)
API="https://commons.wikimedia.org/w/api.php"
CAT="Category:Lingua Libre pronunciation-amh"
UA="TewahedoOneAudioImporter/1.0 (https://github.com/bizunehh17/tewahedo-companion)"
LICENSES={
 "https://creativecommons.org/licenses/by-sa/4.0":"CC BY-SA 4.0",
 "https://creativecommons.org/licenses/by/4.0":"CC BY 4.0",
 "https://creativecommons.org/publicdomain/zero/1.0":"CC0 1.0",
}
class Plain(HTMLParser):
    def __init__(self): super().__init__(); self.parts=[]
    def handle_data(self,data): self.parts.append(data)
def plain(s):
    p=Plain(); p.feed(s or ""); return " ".join(" ".join(p.parts).split())
def get(url,limit=10_000_000):
    for attempt in range(5):
        try:
            req=urllib.request.Request(url,headers={"User-Agent":UA})
            with urllib.request.urlopen(req,timeout=45) as r:
                if urllib.parse.urlparse(r.geturl()).hostname not in {"commons.wikimedia.org","upload.wikimedia.org"}:
                    raise ValueError("Unexpected download host")
                buf=r.read(limit+1)
                if len(buf)>limit: raise ValueError("File too large")
                return buf
        except (urllib.error.URLError,TimeoutError):
            if attempt==4: raise
            time.sleep(3*2**attempt)
def api(**params):
    d=json.loads(get(API+"?"+urllib.parse.urlencode(dict(action="query",format="json",formatversion=2,maxlag=5,**params))))
    if "error" in d: raise RuntimeError(d["error"])
    return d
def members():
    all_pages=[]; continuation={}
    while True:
        data=api(list="categorymembers",cmtitle=CAT,cmtype="file",cmlimit=500,**continuation)
        all_pages.extend(data["query"]["categorymembers"])
        continuation=data.get("continue")
        if not continuation: return all_pages
def dump(path,value):
    path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def main():
    packfile=ROOT/"courses/fidel.json"
    pack=json.loads(packfile.read_text(encoding="utf-8"))
    glyphs={g for f in pack["families"] for g in f["forms"]}
    pages=members()
    if not pages: raise RuntimeError("Empty upstream category; refusing to overwrite catalog")
    parser=argparse.ArgumentParser()
    parser.add_argument("--batch",type=int,required=True)
    args=parser.parse_args()
    if args.batch<0: raise ValueError("Invalid batch")
    catalog_path=OUT/"lingualibre-index.json"
    previous=json.loads(catalog_path.read_text()) if catalog_path.exists() else {}
    pages=previous.get("sourcePages") or sorted(pages,key=lambda p:p["pageid"])
    records=list(previous.get("records",[])); failed=[]
    source_ids={p["title"]:str(p["pageid"]) for p in pages}
    skip_by_id={}
    for r in previous.get("skipped",[]):
        id=str(r.get("id") or source_ids.get(r["title"],""))
        if id: skip_by_id[id]={**r,"id":id}
    skipped=list(skip_by_id.values())
    done={str(r["id"]) for r in records}|{str(r.get("id")) for r in skipped}
    selected=[p for p in pages[args.batch*20:(args.batch+1)*20] if str(p["pageid"]) not in done]
    if not selected:
        print("Batch already processed or beyond archive");return
    for start in range(0,len(selected),20):
        batch=selected[start:start+20]
        result=api(pageids="|".join(str(x["pageid"]) for x in batch),prop="imageinfo",iiprop="url|mime|size|sha1|extmetadata",iiextmetadatafilter="Artist|LicenseShortName|LicenseUrl|Attribution|Copyrighted|Restrictions")
        for page in result["query"]["pages"]:
            title=page["title"]; pid=page["pageid"]
            try:
                info=page["imageinfo"][0]; md=info["extmetadata"]
                val=lambda k: md.get(k,{}).get("value","")
                license_url=val("LicenseUrl").replace("http://","https://",1).rstrip("/")
                author=plain(val("Artist")); credit=plain(val("Attribution"))
                m=re.fullmatch(r"File:LL-Q28244 \(amh\)-([^-]+)-(.+)\.wav",title,re.IGNORECASE)
                if not m or not author or license_url not in LICENSES or val("Restrictions").strip() or info["mime"] not in {"audio/wav","audio/x-wav","audio/vnd.wave","audio/wave"}:
                    skipped.append({"id":str(pid),"title":title,"reason":"Unrecognized transcription, missing author/license, restriction, or unsupported media type"});continue
                transcript=m.group(2)
                url=info["url"]
                if urllib.parse.urlparse(url).scheme!="https" or urllib.parse.urlparse(url).hostname!="upload.wikimedia.org":
                    skipped.append({"id":str(pid),"title":title,"reason":"Unrecognized media host"});continue
                expected=int(info["sha1"],36) if len(info["sha1"])!=40 else int(info["sha1"],16)
                name=f"lingualibre-{pid}.wav"; path=OUT/name
                raw=path.read_bytes() if path.exists() else b""
                if int(hashlib.sha1(raw).hexdigest(),16)!=expected or len(raw)!=info["size"]:
                    raw=get(url);time.sleep(.25)
                if int(hashlib.sha1(raw).hexdigest(),16)!=expected or len(raw)!=info["size"] or raw[:4]!=b"RIFF" or raw[8:12]!=b"WAVE":
                    raise ValueError("Original file checksum or format mismatch")
                path.write_bytes(raw)
                records.append({"id":str(pid),"word":transcript,"kind":"letter" if transcript in glyphs else "word","author":author,"attribution":credit or author,"license":LICENSES[license_url],"licenseUrl":license_url+"/","source":info["descriptionurl"],"url":url,"offlineFile":"audio/fidel/"+name,"status":"open-license","file":title.removeprefix("File:"),"sha1":hashlib.sha1(raw).hexdigest(),"bytes":len(raw),"changes":"None; original bytes","reviewStatus":"Source metadata checked; pronunciation not teacher-reviewed"})
            except Exception as e:
                failed.append({"id":str(pid),"title":title,"reason":str(e)})
        time.sleep(.5)
    if failed: print(json.dumps(failed,ensure_ascii=False))
    failure_map={str(r["id"]):r for r in previous.get("failed",[]) if "id" in r}
    for r in records+skipped: failure_map.pop(str(r.get("id")),None)
    for r in failed: failure_map[str(r["id"])]=r
    records.sort(key=lambda r:(r["word"],r["id"]))
    # Preserve non-imported manually approved assets; replace only our own import.
    is_imported=lambda r: str(r.get("offlineFile") or "").startswith("audio/fidel/lingualibre-")
    old=[r for r in pack.get("recordings",[]) if not is_imported(r) and r.get("file") not in {v["file"] for v in records}]
    pack["recordings"]=old+[r for r in records if r["kind"]=="word"]
    by_glyph={}
    for r in records:
        if r["kind"]=="letter": by_glyph.setdefault(r["word"],r)
    for slot in pack["letterRecordings"]:
        if slot.get("status")=="written-permission" or (slot.get("offlineFile") and not is_imported(slot)):continue
        if slot["glyph"] in by_glyph:
            r=by_glyph[slot["glyph"]];slot.update({k:v for k,v in r.items() if k!="word"})
        elif is_imported(slot):
            slot.update(status="permission-pending",author=None,license=None,licenseUrl=None,source=None,url=None,offlineFile=None)
    dump(packfile,pack)
    catalog={"source":"https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-amh","categoryCount":len(pages),"imported":len(records),"letterFiles":sum(r["kind"]=="letter" for r in records),"uniqueFidelLetters":len(by_glyph),"wordFiles":sum(r["kind"]=="word" for r in records),"skipped":skipped,"failed":list(failure_map.values()),"sourcePages":pages,"records":records,"complete":{str(r["id"]) for r in records+skipped}=={str(p["pageid"]) for p in pages}}
    dump(OUT/"lingualibre-index.json",catalog)
    # Never delete prior files during incremental import.
    print(json.dumps({k:v for k,v in catalog.items() if k not in {"records","skipped"}},ensure_ascii=False))
if __name__=="__main__": main()
