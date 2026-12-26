#!/usr/bin/env python3
"""hear.py [file or folder]...: what the engine hears of WAV and MP3 files against ffmpeg, from the start and from a place in the middle.
Without a file it takes every one of the 70 productions."""
import subprocess,sys,os,json,collections,time
from array import array
from operator import sub
from concurrent.futures import ThreadPoolExecutor
app=os.environ.get('APP') or os.path.dirname(os.path.abspath(__file__))+'/../../out/bloodmotion'; files=[]
for p in sys.argv[1:] or sorted({'/'.join(l.split(None,1)[1].split('/')[:-1]) for l in open(os.environ.get('REF','/opt/judge/refs')+'/list.txt')}):
    if os.path.isfile(p): files.append(p)
    for a,_,fs in os.walk(p): files+=[a+'/'+x for x in sorted(fs) if x.endswith(('.wav','.mp3'))]
seen={}; 
for f in files:
    if not os.path.exists(f): continue
    k=(os.path.basename(f),os.path.getsize(f)); seen.setdefault(k,f)
files=list(seen.values())
def one(job):
    f,frm,much,k=job; o=f'/tmp/hear-{k}'
    said=subprocess.run([app,'sound',f,o,repr(frm),repr(much)],capture_output=True,text=True); w=said.stdout.split()
    if not w or w[0]=='ffmpeg': return f,frm,'not here '+said.stderr[-200:]
    p=subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=channels:format=duration','-of','json',f],capture_output=True,text=True).stdout; p=json.loads(p)
    ch=p['streams'][0]['channels']; dur=float(p['format']['duration'])
    af='anull'+(',pan=stereo|FL=FL+FC|FR=FR+FC' if ch==1 else '')
    raw=subprocess.run(['ffmpeg','-v','error','-nostdin','-ss',repr(frm),'-t',repr(much),'-i',f,'-map','0:a:0','-vn','-af',af]+([] if ch==1 else ['-ac','2'])+['-ar','48000','-c:a','pcm_s16le','-f','s16le','-'],capture_output=True).stdout
    a=array('f'); a.frombytes(open(o,'rb').read()); os.remove(o); b=array('h'); b.frombytes(raw)
    n=min(len(a),len(b)); d=[abs(x*32768-y) for x,y in zip(a,b)] or [0.0]; off=sum(x>0.5 for x in d)/len(d); far=sum(x>1.5 for x in d)/len(d)
    return f,frm,(w[0],int(w[1].split('.')[0]),abs(float(w[2])-dur)<2e-6,len(a)//2-len(b)//2,max(d),off,far,dur,float(w[2]))
jobs=[]
for k,f in enumerate(files): jobs+= [(f,0.0,20.0,2*k),(f,0.313,1.25,2*k+1)]
t=time.time()
with ThreadPoolExecutor(int(os.environ.get('N','8'))) as e: got=list(e.map(one,jobs))
c=collections.Counter(); bad=[]
for f,frm,r in got:
    if isinstance(r,str): c['not here']+=1; bad.append((r[:80],f)); continue
    kind,ch,same,dn,most,share,two,dur,mine=r
    c[(kind,'start' if frm==0 else 'middle','samples ok' if dn==0 else 'length off','within 1' if most<1.5 else 'MORE')]+=1
    if not same or dn or most>1.5: bad.append(((kind,ch,'duration %.6f %.6f'%(mine,dur) if not same else '',dn,most,round(share,5),round(two,5)),frm,f[-90:]))
for k,v in sorted(c.items(),key=str): print(v,k)
print('%d jobs, %.0f s'%(len(jobs),time.time()-t))
for b in bad[:int(os.environ.get('SHOW','40'))]: print(b)
shares=[r[5] for _,_,r in got if not isinstance(r,str)]; print('samples off by one, mean share',sum(shares)/max(1,len(shares)))
