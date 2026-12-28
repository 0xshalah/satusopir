#!/usr/bin/env python3
"""SatuSopir diff visual: persen piksel berbeda antara dua screenshot.

Terinspirasi snapdiff (ZakariaDev000/snapdiff, MIT) yang ditemukan lewat
Agent Reach. Implementasi sendiri dengan Pillow, tanpa dependensi baru
di luar yang sudah dipakai shoot.py.

Pakai: python3 scripts/diff.py sebelum.png sesudah.png [--ambang 1.0]
Kode keluar 0 bila beda di bawah ambang persen, 1 bila di atasnya.
"""
import argparse
import json
import sys

try:
    from PIL import Image
except ImportError:
    print("Pillow belum ada. Pasang: pip install pillow", file=sys.stderr)
    sys.exit(2)


def main() -> int:
    p = argparse.ArgumentParser()
    p.add_argument("sebelum")
    p.add_argument("sesudah")
    p.add_argument("--ambang", type=float, default=1.0, help="persen beda maksimum")
    p.add_argument("--toleransi", type=int, default=16, help="selisih kanal per piksel yang diabaikan")
    args = p.parse_args()

    a = Image.open(args.sebelum).convert("RGB")
    b = Image.open(args.sesudah).convert("RGB")
    if a.size != b.size:
        print(json.dumps({"sama": False, "alasan": f"ukuran beda {a.size} vs {b.size}"}))
        return 1
    pa, pb = a.load(), b.load()
    lebar, tinggi = a.size
    beda = 0
    for y in range(tinggi):
        for x in range(lebar):
            if max(abs(pa[x, y][i] - pb[x, y][i]) for i in range(3)) > args.toleransi:
                beda += 1
    persen = beda / (lebar * tinggi) * 100
    print(json.dumps({
        "sama": persen <= args.ambang,
        "persenBeda": round(persen, 3),
        "pikselBeda": beda,
        "ukuran": [lebar, tinggi],
        "ambang": args.ambang,
    }))
    return 0 if persen <= args.ambang else 1


if __name__ == "__main__":
    sys.exit(main())
