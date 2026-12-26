#!/usr/bin/env python3
"""aac.py <file, folder or page>...  or  --films <list> <first> <every>: the AAC encoder against ffmpeg's at the same rate, 20 s of each file.
For both: bits per second, and how far the noise lies under what the sound covers (mean and worst 1 % of all bands of all moments, in dB; lower is better), by a
model that is none of the encoder's: Schroeder's spreading over Bark bands with tonality after Johnston. `same` says how far ffmpeg's decoder is from the sound the encoder says it gives."""
import math,os,struct,subprocess,sys,tempfile
from array import array
from concurrent.futures import ThreadPoolExecutor
import numpy as np
app=os.environ.get('APP') or os.path.dirname(os.path.abspath(__file__))+'/../../out/bloodmotion'; files=[]
keep=tempfile.TemporaryDirectory(prefix='bm-mixes-'); pages=[p for p in sys.argv[1:] if p.endswith('.html')]
if sys.argv[1]=='--films': pages=[l.split(None,1)[1].strip() for l in open(sys.argv[2])][int(sys.argv[3])::int(sys.argv[4])]; del sys.argv[1:]
def mix(j):
    # The mix of a film, as a file of its own.
    k,p=j; d='%s/%d'%(keep.name,k); os.makedirs(d); subprocess.run([app,'sound',p,d],capture_output=True); w='%s/%s.wav'%(d,'-'.join(x for x in p.split('/')[-5:-1] if x not in ('edit','hyperframes','pages'))[-30:])
    if not os.path.exists(d+'/mix.f32'): return None
    b=open(d+'/mix.f32','rb').read(); open(w,'wb').write(b'RIFF'+struct.pack('<I',36+len(b))+b'WAVEfmt '+struct.pack('<IHHIIHH',16,3,2,48000,384000,8,32)+b'data'+struct.pack('<I',len(b))+b); os.remove(d+'/mix.f32'); return w
with ThreadPoolExecutor(3) as e: files+=[w for w in e.map(mix,enumerate(pages)) if w]
for p in sys.argv[1:]:
    if p.endswith('.html'): continue
    if os.path.isfile(p): files.append(p)
    for a,_,fs in os.walk(p): files+=[a+'/'+x for x in sorted(fs) if x.endswith(('.wav','.mp3'))]
N=2048; H=512; win=np.hanning(N); f=np.fft.rfftfreq(N,1/48000); bark=13*np.arctan(.00076*f)+3.5*np.arctan((f/7500)**2); B=24; own=np.minimum(bark.astype(int),B-1)
P=np.zeros((B,len(f))); P[own,np.arange(len(f))]=1
d=np.arange(B)[:,None]-np.arange(B)[None,:]; S=10**((15.81+7.5*(d+.474)-17.5*np.sqrt(1+(d+.474)**2))/10); S/=S.sum(1,keepdims=True)
mid=np.array([f[own==b].mean() for b in range(B)])/1000; ath=3.64*mid**-.8-6.5*np.exp(-.6*(mid-3.3)**2)+.001*mid**4; full=(win.sum()/2)**2*1.5; ATH=full*10**((np.minimum(ath,40)-96)/10)
def spec(x):
    n=(len(x)-N)//H; i=np.arange(N)[None,:]+H*np.arange(n)[:,None]; return np.abs(np.fft.rfft(x[i]*win,axis=1))**2
def nmr(a,b):
    X=spec(a); E=X@P.T; D=spec(b-a)@P.T
    g=np.exp(np.log(X+1e-20)@P.T/P.sum(1)); flat=10*np.log10(np.maximum(1e-20,g)/(E/P.sum(1)+1e-20)); tone=np.clip(flat/-60*4,0,1)
    z=np.arange(B)+1; off=tone*(14.5+z)+(1-tone)*5.5
    T=np.maximum((E@S.T)*10**(-off/10),ATH); heard=E.sum(1)>ATH.sum(); r=10*np.log10((D+1e-9)/T)[heard]
    return (r.mean(),np.percentile(r,99),np.percentile(r,99.9)) if len(r) else (-99,-99,-99)
def one(p):
    with tempfile.TemporaryDirectory(prefix='bm-aac-') as t:
        r=subprocess.run([app,'sound',p,t+'/','0','20'],capture_output=True,text=True)
        if not os.path.exists(t+'/ms'): return p,None,r.stdout+r.stderr
        src=np.fromfile(t+'/source.f32','<f4').reshape(-1,2).astype('f8'); n=len(src)
        if n<48000//2: return p,None,'short'
        mine=np.fromfile(t+'/ours.f32','<f4').reshape(-1,2).astype('f8'); ms=int(open(t+'/ms').read())
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i',t+'/source.f32','-c:a','aac','-b:a','192k',t+'/theirs.aac'],check=True)
        def back(x):
            q=subprocess.run(['ffmpeg','-v','error','-i',x,'-f','f32le','-ac','2','-'],capture_output=True); v=np.frombuffer(q.stdout,'<f4').reshape(-1,2).astype('f8')[1024:]; o=np.zeros((n,2)); k=min(n,len(v)); o[:k]=v[:k]; return o,q.stderr.decode()[:200]
        a,e1=back(t+'/ours.aac'); b,_=back(t+'/theirs.aac'); sec=n/48000
        same=np.abs(a-mine).max(); q=lambda x:tuple(max(nmr(src[:,c],x[:,c])[i] for c in (0,1)) for i in range(3))
        snr=lambda x:10*math.log10(max(1e-20,(src**2).sum())/max(1e-20,((x-src)**2).sum()))
        return p,(os.path.getsize(t+'/ours.aac')*8/sec/1000,os.path.getsize(t+'/theirs.aac')*8/sec/1000,q(a),q(b),snr(a),snr(b),same,ms,sec),e1
with ThreadPoolExecutor(3) as e: got=list(e.map(one,files))
rows=[(p,r) for p,r,_ in got if r]
print('%-34s %6s %6s | %21s | %21s | %5s %5s | %8s %6s'%('file','kbit','theirs','ours: mean, 1%, 0.1%','theirs','SNR','their','same','ms'))
for p,r in rows: print('%-34s %6.1f %6.1f | %6.1f %6.1f %6.1f  | %6.1f %6.1f %6.1f  | %5.1f %5.1f | %.6f %5d'%(os.path.basename(p)[-34:],r[0],r[1],*r[2],*r[3],r[4],r[5],r[6],r[7]))
for p,r,e in got:
    if e and e!='short': print(os.path.basename(p),e.strip()[:200])
if rows:
    m=np.array([[r[0],r[1],*r[2],*r[3],r[4],r[5]] for _,r in rows]); print('mean of %d'%len(rows),np.round(m.mean(0),2)); print('ours better in mean %d, in the worst 1 %% %d of %d'%((m[:,2]<m[:,5]).sum(),(m[:,3]<m[:,6]).sum(),len(rows)))
