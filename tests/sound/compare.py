"""compare.py <folder> <refs> <name...>: the sound of our films against that of HyperFrames."""
import subprocess, sys, os, re, math, tempfile
from array import array
def read(p):
    a = array('f'); a.frombytes(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', p, '-map', '0:a', '-f', 'f32le', '-ac', '2', '-ar', '48000', '-'], capture_output=True).stdout); return a
def peak(p):
    t = subprocess.run(['ffmpeg', '-nostdin', '-i', p, '-map', '0:a', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = re.findall(r'Peak:\s*(\S+) dBFS', t); return m[-1] if m else 'none'
db = lambda x: 10 * math.log10(max(1e-20, x))
folder, refs, names, bad = sys.argv[1], sys.argv[2], sys.argv[3:], 0
print('film'.ljust(22), 'samples ours, theirs   level ours, theirs    true peak   difference below the signal')
with tempfile.TemporaryDirectory(prefix='bm-compare-') as tmp:
  for n in names:
    ours, theirs = f'{folder}/{n}.mp4', f'{refs}/{n}.m4a'
    if not (os.path.exists(ours) and os.path.exists(theirs)): print(n.ljust(22), 'missing:', *[p for p in (ours, theirs) if not os.path.exists(p)]); bad += 1; continue
    # Ours is written by an encoder of its own, theirs by ffmpeg's, so the noise of the two has nothing in common. What ffmpeg's encoder does to ours tells how much noise is fair, and how much of the level it takes. A film over the ceiling is pressed until its own encoder's peak fits, which moves the level by up to 0.13 dB.
    twice = f'{tmp}/{n}.m4a'; subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y', '-i', ours, '-map', '0:a', '-c:a', 'aac', '-b:a', '192k', twice])
    a, b, c = read(ours), read(theirs), read(twice); k = min(len(a), len(b), len(c)); part = lambda v: db(sum(x * x for x in v) / max(1, len(v))); apart = lambda x, y, s, e: db(sum((x[i] - y[i]) ** 2 for i in range(s, e)) / max(1, e - s))
    la, lb, lc = part(a), part(b), part(c); q, fair = apart(a, b, 0, k), apart(a, c, 0, k); silent = lb < -90
    wrong = len(a) != len(b) or (la > -90 if silent else abs(lc - lb) > .15 or q > fair + 4); bad += wrong
    print(n.ljust(22), f'{len(a) // 2:8d} {len(b) // 2:8d}   {la:8.2f} {lb:8.2f}   {peak(ours):>6} {peak(theirs):>6}   {"silence" if silent else "%.1f dB, fair are %.1f, ffmpeg makes the level %.2f" % (lb - q, lb - fair - 4, lc)}{"  WRONG" if wrong else ""}')
    if wrong and not silent: # where it goes apart, per quarter of a second
        s = 24000; print('   per quarter second:', ' '.join('%.0f' % (part(b[i:i + s]) - apart(a, b, i, i + s)) for i in range(0, k - s + 1, s)))
print(len(names), 'films,', bad, 'differ by more than two encodings of one sound do'); sys.exit(bad > 0)
