#!/bin/sh
# Build the sound core: js/core/oxo_core.wasm (the Oxo Synth2 engine, MIT) for the AudioWorklet.
# Needs zig (pip install ziglang): its wasm32-wasi target ships libc++, which the engine uses (std::vector, <complex>, <mutex>).
# The built .wasm is committed, so players never need to build.
set -e
cd "$(dirname "$0")"
mkdir -p ../js/core
ZIG="${ZIG:-python3 -m ziglang}"
WANT=0.17.1   # the version the committed .wasm and core/licenses-wasm/ were made with (pip install ziglang==0.17.1)
[ "$($ZIG version)" = "$WANT" ] || { echo "needs Zig $WANT (found $($ZIG version)); set ALLOW_ZIG_ANY=1 to build anyway, then update core/licenses-wasm/"; [ -n "$ALLOW_ZIG_ANY" ] || exit 1; }
$ZIG c++ -target wasm32-wasi -mcpu=generic+bulk_memory -std=c++20 -O3 -DNDEBUG -fno-exceptions -fno-rtti -fno-math-errno \
  -mexec-model=reactor -Wall -Wextra -Wl,--export-dynamic -Wl,--initial-memory=33554432 -Wl,--strip-all \
  oxo_core.cpp -o ../js/core/oxo_core.wasm
ls -l ../js/core/oxo_core.wasm
