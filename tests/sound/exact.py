"""exact.py <folder> <pcm> <name...>: our mixes before they are encoded against those of HyperFrames, sample by sample."""
import subprocess, sys, os, math
from array import array
db = lambda x: 10 * math.log10(max(1e-20, x))
def floats(b): a = array('f'); a.frombytes(b); return a
folder, pcm, names, bad = sys.argv[1], sys.argv[2], sys.argv[3:], 0
print('film'.ljust(22), 'samples ours, theirs   their gain   difference below the signal, all and per half second')
for n in names:
    wav = f'{pcm}/{n}.wav'
    if not os.path.exists(wav): print(n.ljust(22), 'no mix of HyperFrames'); continue
    a = floats(open(f'{folder}/{n}/mix.f32', 'rb').read()); b = floats(subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-i', wav, '-f', 'f32le', '-ac', '2', '-'], capture_output=True).stdout)
    k = min(len(a), len(b)); aa = sum(x * x for x in a) or 1; g = sum(a[i] * b[i] for i in range(k)) / aa  # the delivery guard has lowered theirs, not ours
    off = lambda i, j: db(sum(x * x for x in b[i:j])) - db(sum((x * g - y) ** 2 for x, y in zip(a[i:j], b[i:j])))
    if not any(b): bad += any(a); print(n.ljust(22), 'silence in both' if not any(a) else 'theirs is silent, ours is not  WRONG'); continue
    q = off(0, k); lowered = abs(g - 1) > .001; wrong = len(a) != len(b) or q < 60 and not lowered; bad += wrong
    print(n.ljust(22), f'{len(a) // 2:8d} {len(b) // 2:8d}   {g:8.4f}   {q:5.0f} |', *('%.0f' % off(i, i + 48000) for i in range(0, k - 47999, 48000)), ' WRONG' if wrong else ' too loud: this is their mix after the delivery limiter, see mixes' if lowered else '')
print(len(names), 'films,', bad, 'differ by more than 60 dB below the signal'); sys.exit(bad > 0)
