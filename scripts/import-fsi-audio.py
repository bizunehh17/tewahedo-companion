"""Import the historical FSI recordings as compact, mono MP3 files.
Source attribution and transcoding details are retained in the index.
Never publish a partially downloaded archive or exceed the storage cap.
"""
import hashlib,json,pathlib,subprocess,tempfile,urllib.request,urllib.parse,re,time
OUT=pathlib.Path("content/audio/fsi")
INDEX=OUT/"index.json"
CAP=300*1024*1024
def main():
    data=json.loads(INDEX.read_text())
    assert len(data["records"])==61 and len({r["unit"] for r in data["records"]})==60
    with tempfile.TemporaryDirectory() as tmp:
        tmp=pathlib.Path(tmp);total=0
        for r in data["records"]:
            assert re.fullmatch(r"\d{2}[AB]?",r["id"])
            u=urllib.parse.urlparse(r["sourceUrl"])
            assert u.scheme=="https" and u.hostname=="fsi-languages.yojik.eu" and u.path.startswith("/languages/FSI/Amharic/Basic/")
            src=tmp/"original.mp3";dest=tmp/("unit-"+r["id"]+".mp3")
            req=urllib.request.Request(r["sourceUrl"],headers={"User-Agent":"TewahedoOne/1.0 (educational archive; github.com/bizunehh17/tewahedo-companion)"})
            for attempt in range(3):
                try:
                    with urllib.request.urlopen(req,timeout=90) as resp:
                        assert urllib.parse.urlparse(resp.geturl()).hostname=="fsi-languages.yojik.eu"
                        raw=resp.read(50*1024*1024+1)
                        assert 1024<len(raw)<=50*1024*1024
                        src.write_bytes(raw)
                    break
                except Exception:
                    if attempt==2:raise
                    time.sleep(5*(attempt+1))
            subprocess.run(["ffmpeg","-v","error","-y","-i",str(src),"-vn","-map_metadata","-1","-ac","1","-ar","22050","-b:a","24k",str(dest)],check=True)
            duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(dest)]))
            assert duration>1
            total+=dest.stat().st_size
            if total>CAP:raise RuntimeError("300 MiB archive cap exceeded")
            r.update(localFile="audio/fsi/"+dest.name,bytes=dest.stat().st_size,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),sourceSha256=hashlib.sha256(raw).hexdigest(),durationSeconds=round(duration,2),changes="Re-encoded to mono MP3, 22.05 kHz, 24 kbps; no intentional content edits.")
            print(r["id"],r["bytes"],flush=True)
            src.unlink();time.sleep(.5)
        for path in tmp.glob("unit-*.mp3"):path.replace(OUT/path.name)
    data.update(localCount=len(data["records"]),localBytes=total)
    INDEX.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__":main()
