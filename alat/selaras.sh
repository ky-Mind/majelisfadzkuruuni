#!/usr/bin/env bash
# alat/selaras.sh - Selaraskan semua turunan setelah teks maulid/sholawat berubah: PDF maulid, kitab gambar Amaliyah
# (gambar + PDF, dengan nomor edisi baru supaya HP tidak memakai gambar lama), lalu catat dan periksa semuanya.
#   PC=<puppeteer-core> alat/selaras.sh [id maulid …]      (server lokal aplikasi harus menyala di :8766)
set -euo pipefail
cd "$(dirname "$0")/.."
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
node alat/buat-pdf-maulid.cjs http://localhost:8766/ "$@"
node alat/buat-kitab-amaliyah.cjs "$T/amaliyah.pdf"
python3 ../template-kitab/buat_halaman.py "$T/amaliyah.pdf" --kitab amaliyah --teks --tujuan kitab | head -1
E=$(cat data/maulid/amaliyah.js data/maulid/ma-fil-wujud.js data/sholawat/qad-kafani.js alat/buat-kitab-amaliyah.cjs | sha1sum | cut -c1-6)
sed -i "s|j1-{n}.webp[^\"]*\"|j1-{n}.webp?e=$E\"|; s|amaliyah/pdf/juz-1.pdf[^\"]*\"|amaliyah/pdf/juz-1.pdf?e=$E\"|" kitab/amaliyah/meta.json kitab/amaliyah/amaliyah.js
node alat/uji-selaras.cjs --catat
node alat/uji-selaras.cjs
