# Portfolio — Editorial Minimalism × Modern Engineering

Portfolio statis, mobile-first, tanpa framework dan **tanpa gambar sama sekali**. HTML + CSS + JavaScript murni, font di-host lokal. Seluruh konten dan data proyek tinggal di dua file: `index.html` dan `main.js`.

Repo: `https://github.com/Kurniawan-Studio/Porto.git` · Hosting: Vercel (import repo ini).

## Isi folder

```
index.html   8 section + 2 dialog + data 6 proyek & 4 catatan
styles.css   design tokens, grid, dark mode, 3 breakpoint, print styles
main.js      tema 3-state, progress, menu, filter, case dialog, command palette, form
assets/fonts font woff2 lokal (Instrument Serif, Inter Tight)
favicon.svg  ikon tab
404.html     halaman fallback
vercel.json  clean URL + cache font
deploy.sh    push GitHub sekali pakai memakai token dari environment
```

## Yang ada di website

| Section | Isi |
| --- | --- |
| Hero | Headline editorial, status, jam Jakarta live |
| 01 Work | 6 proyek, filter disiplin, case-study dialog dengan navigasi ←/→ dan deep-link `#work/slug` |
| 02 About | Bio, 4 fakta, 5 capabilities, 5 principles, timeline |
| 03 Method | 4 langkah dengan diagram CSS |
| 04 Notes | 4 tulisan + filter topik |
| 05 Lab | 6 eksperimen visual CSS |
| 06 Colophon | Tipografi, build, kolaborator, ukuran grid |
| 07 Contact | Email, social, form yang menyusun `mailto:` (tanpa backend) |

Interaksi global: theme **light → dark → system** (tersimpan), reading-progress bar, navaktif + rail samping di desktop, command palette `⌘K / Ctrl+K` dengan pencarian dan navigasi keyboard, menu mobile, filter, dialog case study, focus trap, skip link, dan dukungan `prefers-reduced-motion`.

## Cara edit konten

Semua penanda ada di `index.html` dalam bentuk komentar `<!-- EDIT: ... -->`.

| Mau ganti | Lokasi |
| --- | --- |
| Nama / monogram | `class="wordmark"` |
| Judul + intro hero | `<h1 class="hero-title">` dan `class="hero-lead"` |
| Proyek | `<!-- EDIT: project 01 -->` … `06`. Judul, deskripsi, tahun ada di dalam `data-*` **dan** teks kartu — ganti keduanya |
| Isi case study | Atribut `data-summary`, `data-problem`, `data-approach`, `data-outcome`, `data-metrics` pada `<article class="project">` |
| Filter proyek | `#work-filters` — jumlah di `<sup>` harus cocok dengan `data-tags` |
| Catatan | `#note-list` — `data-topic` harus cocok dengan chip `#note-filters` |
| Email & sosmedia | Cari `hello@rakapratama.com` dan ganti semua kemunculan |
| Teks about / method / lab / colophon | Section masing-masing |
| Judul & deskripsi tab | `<title>` dan `<meta name="description">` |
| Warna | `--accent` di `styles.css`, untuk `light` dan `[data-effective-theme="dark"]` |
| Domain untuk OG/JSON-LD | `https://example.com` di `<head>` (dua tempat) |

## Preview lokal

```bash
cd portfolio
python3 -m http.server 4173
```

Buka `http://localhost:4173`.

## Deploy

Sudah di-push ke repo GitHub di atas. Untuk Vercel:

1. Buka `https://vercel.com/new` → **Import** repo `Kurniawan-Studio/Porto`.
2. Framework: **Other**. Build command kosong, output directory `./`.
3. **Deploy**. Setiap push ke `main` otomatis deploy ulang.

`vercel.json` mengatur `cleanUrls`, `trailingSlash: false`, dan cache font 1 tahun. Update domain di JSON-LD setelah domain Vercel final diketahui.

## Audit & QA

Script audit dijalankan dua kali sebelum push. Pemeriksaannya:

- HTML: html-validate, duplicate ID, anchor internal, asset lokal, label form, nama button, dialog berlabel, komentar EDIT.
- CSS: parse PostCSS, brace balance, token dark mode, breakpoint, reduced motion, tanpa glassmorphism/gradient berwarna.
- JS: `node --check` + eksekusi di JSDOM dengan stub `matchMedia`, `IntersectionObserver`, `dialog`, `requestAnimationFrame`.
- Interaksi: theme cycle, menu + Escape, filter work/notes, buka/next/prev/tutup case study, command palette + Enter, validasi form, progress bar, reveal, jam, tahun.
- Anggaran: total aset dikirim **173 KB**, nol dependency, nol request eksternal saat runtime.

Terakhir: revoking token GitHub yang dipakai untuk push disarankan setelah deploy selesai.
