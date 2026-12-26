#!/bin/sh
# Builds js/jsc.c, the glue to JavaScriptCore, into js/vendor/lib/libkjs.a. Only needed after a change to jsc.c or swap.h.
set -e
cd "$(dirname "$0")"; mkdir -p lib; rm -f lib/libkjs.a
${CC:-clang} -std=gnu11 -O2 -Ijsc/include -c ../jsc.c -o lib/jsc.o
ar rcs lib/libkjs.a lib/jsc.o; rm lib/jsc.o
