# make.py: 44 clips of numbered frames with every mix of start, media start and playback rate. index.html, clips.json and assets/ come from here, hyperframes.mp4 is what HyperFrames 0.10.69 makes of them.
import subprocess,numpy as np
W,H=192,24
for fps,name in((24,'a'),(30,'b'),(60,'c'),(25,'d')):
  p=subprocess.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt gray -s {W}x{H} -r {fps} -i - -pix_fmt yuv420p -c:v libx264 -crf 10 -g 24 assets/{name}.mp4'.split(),stdin=subprocess.PIPE)
  for n in range(fps*4):
    f=np.zeros((H,W),np.uint8)
    for b in range(8):
      if n>>b&1: f[:,b*24:b*24+24]=255
    p.stdin.write(f.tobytes())
  p.stdin.close();p.wait()
C=[]
for v in 'abcd':
  for st,ms,rate in((0,0,1),(0,1.3,1),(.067,1.3,1),(.1,1.3,1),(.15,0,1),(.133,.5,1),(.1,.4,1.5),(.067,1.0333,.775)): C.append((v,st,ms,rate))
# A start that is rounded up lies a little behind its frame, and the clip would have to begin before its file does.
for v in 'abcd':
  for st,ms,rate in((.1667,0,1),(.1667,1.3,1),(.1667,0,.775)): C.append((v,st,ms,rate))
h='<!doctype html><html><head><meta charset="utf-8"><script src="assets/gsap.min.js"></script><style>html,body{margin:0;background:#888}video{position:absolute;width:192px;height:24px}</style></head><body><div id="root" data-composition-id="main" data-start="0" data-width="800" data-height="440" data-duration="1.2" data-fps="30">'
for i,(v,st,ms,r) in enumerate(C):
  h+=f'<video id="v{i}" class="clip" src="assets/{v}.mp4" data-start="{st}" data-duration="1" data-media-start="{ms}" data-playback-rate="{r}" data-track-index="{i}" muted playsinline style="left:{(i%4)*200}px;top:{(i//4)*40}px"></video>'
h+="</div><script>window.__timelines=window.__timelines||{};const tl=gsap.timeline({paused:true});tl.to('#root',{opacity:1,duration:1.2},0);window.__timelines.main=tl;</script></body></html>"
open('index.html','w').write(h)
import json;json.dump(C,open('clips.json','w'))
