import json, pathlib, re, urllib.request, zipfile, io, hashlib
root=pathlib.Path(__file__).resolve().parents[1]
for lang in ("om","ti"):
    url=f"https://git.door43.org/DokuWiki/{lang}_obs/archive/v1.zip"
    with urllib.request.urlopen(url,timeout=90) as response:
        raw=response.read(12*1024*1024+1)
    if len(raw)>12*1024*1024: raise ValueError("archive too large")
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        files={}; licenses=[]
        for item in z.infolist():
            if item.is_dir(): continue
            if item.file_size>512*1024: continue
            path=item.filename
            if re.search(r"/(?:LICENSE(?:\.md|\.txt)?|manifest\.yaml)$",path,re.I):
                licenses.append(z.read(item).decode("utf-8"))
            match=re.search(r"/content/(\d{2})\.md$",path)
            if match:
                if match[1] in files: raise ValueError("duplicate story")
                files[match[1]]=z.read(item).decode("utf-8")
        notice="\n\n".join(licenses)
        if not re.search(r"CC BY-SA 4\.0|CC BY-SA|creativecommons.org/licenses/by-sa/4.0|Attribution.ShareAlike 4.0",notice,re.I): raise ValueError("license missing")
        if set(files)!={f"{i:02d}" for i in range(1,51)}: raise ValueError("incomplete story set")
        stories=[]
        for key,markdown in sorted(files.items()):
            title=next((line.lstrip("# ").strip() for line in markdown.splitlines() if line.startswith("# ")),"")
            if not title or len(markdown)<100: raise ValueError("empty story")
            text=re.sub(r"!\[[^\]]*\]\([^)]*\)","",markdown)
            stories.append({"id":key,"title":title,"text":text.strip()})
        data={"language":lang,"source":url,"license":"CC BY-SA 4.0","attribution":"The original work by unfoldingWord is available from https://openbiblestories.org. DokuWiki translation v1. Text-only presentation; image markup omitted. Not an official Orthodox catechism or Bible edition.","notice":notice,"sha256":hashlib.sha256(raw).hexdigest(),"stories":stories}
        dest=root/"content"/"religious-languages"/f"obs-{lang}.json"
        dest.parent.mkdir(parents=True,exist_ok=True)
        dest.write_text(json.dumps(data,ensure_ascii=False),encoding="utf-8")
        print(lang,len(stories))
