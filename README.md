# Portfolio — Neo Kurniawan Samen Raaf

Portfolio statis, mobile-first, **tanpa gambar, tanpa framework, tanpa data rekaan**. Semua teks berasal dari data yang benar-benar diberikan Neo. Angka, klien, dan metrik yang tidak disediakan sengaja tidak ditampilkan.

Repo: `https://github.com/Kurniawan-Studio/Porto.git`

## Isi folder

```
index.html    halaman utama: hero, tentang, fokus, arsip, kontak
styles.css    tipografi editorial, spread asimetris, motion scroll-driven, shadow
main.js       tema 3-state, progress, menu, nav aktif, jam Jakarta
data.js       SATU-SATUNYA sumber data proyek & artikel (kosong = tidak ditampilkan)
case.html     kerangka halaman case study, diisi dari data.js
article.html  kerangka halaman artikel lengkap, diisi dari data.js
404.html      halaman fallback
favicon.svg   monogram N
vercel.json   clean URL + cache font
DATA.md       form pengumpulan data asli (untuk melengkapi yang belum ada)
```

## Prinsip revisi terbaru

- Nama, role, lokasi, pengalaman, dan kalimat khas **persis seperti yang disampaikan Neo**.
- Tidak ada "7 tahun", tidak ada "24 proyek", tidak ada klien/judul/Metrik karangan.
- Tidak ada kotak-kartu. Komposisi memakai baris hairline, spread asimetris, dan skala tipografi besar.
- Motion: entrance bertahap, scroll-driven reveal, transisi state, hover dengan shadow berlapis. Tetap ringan dan mati otomatis dengan `prefers-reduced-motion`.

## Cara mengisi data asli

Buka `DATA.md`. Field bertanda `[BUTUH]` belum diterima. Isi lewat GitHub web editor atau paste ke chat. Untuk proyek dan artikel, isi array di `data.js`:

```js
projects: [{
  id: "nama-proyek",
  title: "Nama Proyek",
  summary: "...",
  problem: "...",
  approach: "...",
  outcome: "..."
}],
articles: [{
  id: "judul-artikel",
  title: "Judul",
  date: "2026-01-01",
  paragraphs: ["...", "..."]
}]
```

Halaman `case.html?id=...` dan `article.html?id=...` otomatis menampilkan isinya. Selama array kosong, kedua halaman jujur mengatakan belum ada konten.

## Preview lokal

```bash
cd portfolio
python3 -m http.server 4173
```

## Deploy

Repo GitHub sudah berisi commit terbaru. Untuk Vercel: import repo, framework **Other**, build command kosong, output `./`. Atau kasih `VERCEL_TOKEN` kalau mau gw yang deploy.

## Audit

Script audit dijalankan dua kali sebelum push: validasi HTML, parse CSS, syntax JS, eksekusi JSDOM (tema, menu, progress, reveal, jam), pengecekan identitas, larangan data rekaan, larangan gambar/glassmorphism/gradient warna, dan anggaran ukuran.
