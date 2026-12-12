"""Generate clearly labelled approximate Amharic letter clips, not human recordings."""
import json, pathlib, subprocess, wave, hashlib, array
root=pathlib.Path("content")
out=root/"audio/fidel/synthetic";out.mkdir(parents=True,exist_ok=True)
pack=json.loads((root/"courses/fidel.json").read_text())
glyphs=list(dict.fromkeys(g for f in pack["families"] for g in f["forms"]))
assert len(glyphs)==238
voices=subprocess.check_output(["espeak-ng","--voices=am"],text=True)
assert any(line.split()[1]=="am" for line in voices.splitlines()[1:] if len(line.split())>2),voices
version=subprocess.check_output(["espeak-ng","--version"],text=True).strip()
records=[]
for glyph in glyphs:
    name=f"u{ord(glyph):04x}.wav"
    dest=out/name
    subprocess.run(["espeak-ng","-v","am","-s","125","-w",str(dest),glyph],check=True)
    with wave.open(str(dest),"rb") as f:
        assert f.getnframes()>0 and f.getsampwidth()==2
        duration=f.getnframes()/f.getframerate()
        samples=array.array("h",f.readframes(f.getnframes()))
        assert 0.08<duration<6 and max(map(abs,samples))>100, glyph
    records.append({"glyph":glyph,"file":"audio/fidel/synthetic/"+name,"kind":"synthetic","generator":"eSpeak NG Amharic","durationSeconds":round(duration,3),"sha256":hashlib.sha256(dest.read_bytes()).hexdigest(),"reviewStatus":"Not teacher-reviewed"})
assert len(records)==238
(out/"index.json").write_text(json.dumps({"generator":version,"source":"https://github.com/espeak-ng/espeak-ng","engineLicense":"GPL-3.0-or-later","reviewStatus":"Synthetic pronunciation; native-speaker review pending","records":records},ensure_ascii=False,indent=2)+"\n")
print(f"Generated {len(records)} synthetic Amharic clips")
