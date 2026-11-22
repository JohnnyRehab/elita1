# js/core/oxo_core.wasm に静的リンクされるランタイムのライセンス / Licenses of the runtime linked into oxo_core.wasm

`core/build_oxo.sh` は Zig（`zig c++ -target wasm32-wasi`）で `js/core/oxo_core.wasm` を作ります。このとき次のランタイムがバイナリに静的リンクされるため、ライセンス全文をここに置きます（ビルドに使った Zig 0.17.1 に同梱されていたもの）。
`js/core/oxo_core.wasm` is built with Zig; the runtimes below are statically linked into it, so their license texts are kept here (copied from the Zig 0.17.1 used for the build).

| 部品 / Component | ライセンス / License | ファイル / File |
| --- | --- | --- |
| libc++ / libc++abi / libunwind (LLVM) | Apache-2.0 with LLVM Exceptions | `LLVM-*-LICENSE.TXT` |
| wasi-libc | Apache-2.0 WITH LLVM-exception / Apache-2.0 / MIT | `wasi-libc-LICENSE*` |
| cloudlibc (in wasi-libc) | BSD-2-Clause | `wasi-libc-cloudlibc-LICENSE` |
| musl (in wasi-libc) | MIT | `wasi-libc-musl-COPYRIGHT` |
| Zig compiler-rt | MIT | `Zig-LICENSE` |

メモリの確保（malloc）は Zig の標準ライブラリ（`std.heap` の `BrkAllocator` など。Zig の MIT License、`Zig-LICENSE`）が行います。dlmalloc / emmalloc は含まれません。 / Memory allocation is done by the Zig standard library (`std.heap`, e.g. `BrkAllocator`; Zig's MIT License, `Zig-LICENSE`). dlmalloc and emmalloc are not included.
