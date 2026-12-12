import json, wave, pathlib, struct, math, hashlib
root=pathlib.Path('content')
d=json.loads((root/'audio/fidel/synthetic/index.json').read_text())
assert len(d['records'])==238
rms=[]
for r in d['records']:
    path=root/r['file']
    assert hashlib.sha256(path.read_bytes()).hexdigest()==r['sha256'],path
    with wave.open(str(path),'rb') as w:
        assert w.getsampwidth()==2 and w.getnchannels()==1 and w.getframerate()==22050,path
        a=struct.unpack('<'+'h'*w.getnframes(),w.readframes(w.getnframes()))
        peak=max(map(abs,a));level=math.sqrt(sum(x*x for x in a)/len(a))
        assert peak>300 and level>100,(path,peak,level)
        rms.append(level)
print(f'Validated non-silent PCM in {len(rms)} synthetic WAV files. RMS range: {min(rms):.0f}–{max(rms):.0f}. Acoustic pronunciation and device speaker output not verified.')
