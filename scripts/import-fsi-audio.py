"""Import the historical FSI recordings as compact, mono MP3 files.
Source attribution and transcoding details are retained in the index.
Never publish a partially downloaded archive or exceed the storage cap.
"""
import argparse,hashlib,json,pathlib,subprocess,tempfile,urllib.request,urllib.parse,re,time
OUT=pathlib.Path("content/audio/fsi")
INDEX=OUT/"index.json"
CAP=300*1024*1024
def main():
    data=json.loads(INDEX.read_text())
    assert len(data["records"])==61 and len({r["unit"] for r in data["records"]})==60
    parser=argparse.ArgumentParser()
    parser.add_argument("--batch",type=int,required=True)
    args=parser.parse_args()
    if args.batch<0: raise ValueError("Invalid batch")
    total=sum(r.get("bytes",0) for r in data["records"] if r.get("localFile"))
    failures={str(r["id"]):r for r in data.get("failed",[])}
    selected=data["records"][args.batch*5:(args.batch+1)*5]
    with tempfile.TemporaryDirectory() as tmp:
        tmp=pathlib.Path(tmp)
        for r in selected:
            if r.get("localFile") and (pathlib.Path("content")/r["localFile"]).exists():
                continue
            try:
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
                if total+dest.stat().st_size>CAP:raise RuntimeError("300 MiB archive cap exceeded")
                total+=dest.stat().st_size
                r.update(localFile="audio/fsi/"+dest.name,bytes=dest.stat().st_size,sha256=hashlib.sha256(dest.read_bytes()).hexdigest(),sourceSha256=hashlib.sha256(raw).hexdigest(),durationSeconds=round(duration,2),changes="Re-encoded to mono MP3, 22.05 kHz, 24 kbps; no intentional content edits.")
                print(r["id"],r["bytes"],flush=True)
                dest.replace(OUT/dest.name)
                failures.pop(r["id"],None)
                src.unlink();time.sleep(.5)
            except Exception as e:
                failures[r["id"]]={"id":r["id"],"reason":str(e)}
                print("FAILED",r["id"],str(e),flush=True)
                (tmp/("unit-"+r["id"]+".mp3")).unlink(missing_ok=True)
                (tmp/"original.mp3").unlink(missing_ok=True)
    data.update(localCount=sum(bool(r.get("localFile")) for r in data["records"]),localBytes=total,failed=list(failures.values()))
    INDEX.write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
if __name__=="__main__":main()
