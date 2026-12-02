# Portfolio — Neo Kurniawan Samen Raaf

Portfolio statis, mobile-first, **tanpa gambar, tanpa framework, tanpa data rekaan**. Semua teks berasal dari data yang diberikan Neo atau sumber publik proyeknya.

Repo: `https://github.com/Kurniawan-Studio/Porto.git`

## Isi folder

```
index.html    halaman utama: hero, tentang, proyek, fokus, kontak
styles.css    tipografi editorial, spread asimetris, motion scroll-driven, shadow
main.js       tema 3-state, progress, menu, nav aktif, render proyek dari data.js
data.js       SATU-SATUNYA sumber data proyek & artikel
case.html     kerangka halaman case study, diisi dari data.js
article.html  kerangka halaman artikel lengkap, diisi dari data.js
404.html      halaman fallback
favicon.svg   monogram N
vercel.json   clean URL + cache font
DATA.md       form pengumpulan data asli
```

## Proyek yang ditampilkan

- **Rancang.ai** — https://kurniawan-studio.github.io/Rancang.AI/  
  Prompt Engineering Studio: wizard 7 langkah, pratinjau real-time, 8 lapisan instruksi, template, localStorage. (Sumber: halaman live + repo publik)
- **SelfLearn** — https://kurniawan-studio.github.io/SelfLearn/  
  Ruang belajar otodidak Neo: arsip kode/proyek latihan/catatan riset/eksperimen, UI dashboard + reader. (Sumber: repo publik + halaman live)

## Prinsip

- Nama, role, lokasi, pengalaman, dan kalimat khas sesuai yang disampaikan Neo.
- Tidak ada angka/klien/metrik karangan. Klaim README proyek tidak disalin mentah ke portofolio.
- Editorial spread, bukan kartu. Motion punya fungsi; `prefers-reduced-motion` dimatikan otomatis.
- Nol gambar, nol runtime dependency eksternal.

## Audit

Dijalankan 2× sebelum push: HTML validate, CSS parse, JS syntax, JSDOM runtime (tema, menu, progress, render proyek, link, reveal, jam), cek identitas & anti data rekaan.
