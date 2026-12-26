#!/bin/sh
# Builds gl.c into gl/lib/libkgl.a and turns webgl.js into a Blood constant. Run it after every change to either. Needs the EGL and GLES headers (libegl-dev, libgles-dev), but links neither.
set -e
cd "$(dirname "$0")"; mkdir -p lib
${CC:-clang} -std=gnu11 -O2 -mavx2 -c gl.c -o lib/gl.o
rm -f lib/libkgl.a; ar rcs lib/libkgl.a lib/gl.o; rm lib/gl.o
python3 -I - <<'P'
esc = lambda t: t.replace('\\', '\\\\').replace('"', '\\"').replace('$', '$$').replace('\n', '\\n').replace('\t', '\\t').replace('\r', '')
open('webgl.blood', 'w').write('namespace kilat.gl\n\n/// Made by build.sh from webgl.js.\npub const WEBGL: str = "' + esc(open('webgl.js').read()) + '"\n')
P
