# read.py <dir with ours o-<k>.ppm and theirs h-<k>.png>: reads the frame number out of every clip in every picture and tells where the two films differ.
import json, sys, glob, numpy as np; from PIL import Image
d = sys.argv[1]; C = json.load(open('clips.json'))
def code(im, i):
    x, y = (i % 4) * 200, (i // 4) * 40; q = im[y+8:y+16]; v = [q[:, x+b*24+8:x+b*24+16].mean() for b in range(8)]
    return -1 if all(110 < a < 160 for a in v) else sum((a > 128) << b for b, a in enumerate(v))
read = lambda p: np.asarray(Image.open(p).convert('L')); H = [read(p) for p in sorted(glob.glob(d + '/h-*.png'))]; K = [read(f'{d}/o-{i}.ppm') for i in range(len(H))]; bad = 0
for i, c in enumerate(C):
    h, k = [[int(code(x, i)) for x in f] for f in (H, K)]
    if h != k: bad += 1; print(c, '\n hf  ', h[:22], '\n ours', k[:22])
print(len(H), 'frames, clips that differ:', bad, 'of', len(C)); sys.exit(bad > 0)
