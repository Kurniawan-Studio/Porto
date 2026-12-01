# Portfolio — Editorial Minimalism

Portfolio statis, mobile-first, tanpa framework. HTML + CSS + JS murni, font di-host sendiri, tanpa gambar. Ringan, cepat, dan gampang di-edit dari HP lewat GitHub web editor.

## Isi folder

```
index.html          semua teks & struktur → ini yang lu edit
styles.css          desain, grid, warna, responsive
main.js             interaksi (tema, menu, nav aktif, waktu Jakarta)
assets/fonts/       font lokal (woff2)
favicon.svg         ikon tab
vercel.json         konfigurasi Vercel
```

## Cara ganti konten

Semua konten ada di **`index.html`** dan ditandai dengan komentar `<!-- EDIT: ... -->`.

| Mau ganti | Cari di `index.html` |
| --- | --- |
| Nama & monogram | `<!-- EDIT: name / monogram -->` |
| Judul & intro hero | `<!-- EDIT: intro copy -->` (judul ada di `<h1 class="hero-title">`) |
| 4 proyek | `<!-- EDIT: project 01 -->` sampai `04` — ganti `href`, judul, deskripsi, meta, tahun |
| Email & sosmed | `<!-- EDIT: email and social links -->` |
| Teks about | `<!-- EDIT: about copy -->` |
| Foto profil | `<!-- EDIT: portrait -->` — ganti placeholder dengan `<picture>`, file taruh di `assets/img/` (WebP/AVIF, `width`/`height` eksplisit, `loading="lazy"`) |
| Judul halaman & deskripsi | baris `<title>` dan `<meta name="description">` di `<head>` |
| Warna aksen | `--accent` di `styles.css` (`:root` dan `[data-theme="dark"]`) |

Alamat email juga muncul di menu mobile dan footer — cari `hello@rakapratama.com` lalu ganti semua (Ctrl/Cmd + F → replace all).

## Lihat preview lokal

```bash
cd portfolio
python3 -m http.server 4173
```

Buka `http://localhost:4173`. Atau tinggal buka `index.html` langsung di browser.

## Deploy ke GitHub

**Opsi 1 — gw yang push (kalau token tersedia)**
Environment saat ini belum punya credential GitHub/Vercel. Kalau lu punya *Personal Access Token* (scope: `repo`), taruh sebagai environment variable `GITHUB_TOKEN` (dan `GITHUB_USER`), lalu bilang gw — gw yang buat repo dan push. Atau jalankan sendiri:

```bash
GITHUB_USER=username GITHUB_TOKEN=ghp_xxx sh deploy.sh
```

Token cuma dipakai sekali saat push, tidak disimpan di `.git/config`.

**Opsi 2 — manual dari HP**
1. Buka GitHub → **+ → New repository**, nama misalnya `portfolio`, pilih **Public**, jangan centang README.
2. Unduh folder `portfolio` ke HP (gw bisa bikin zip kalau lu mau).
3. Di halaman repo (browser HP), **Add file → Upload files**, unggah isi folder termasuk folder `assets/fonts/`.
4. **Commit changes**.

Repo sudah gw init dengan satu commit awal, jadi kalau lu punya akses terminal tinggal:

```bash
git remote add origin https://github.com/USERNAME/portfolio.git
git branch -M main
git push -u origin main
```

## Deploy ke Vercel

1. Buka [vercel.com/new](https://vercel.com/new) → **Import** repo GitHub tadi.
2. Framework: **Other** (static). Build command dikosongin, output directory `./`.
3. Klik **Deploy**. Selesai — tiap push ke `main` otomatis deploy lagi.

`vercel.json` sudah mengatur clean URL dan cache font 1 tahun.

## Catatan desain

- Grid 12 kolom di desktop, 1 kolom di HP; hairline 1px sebagai pemisah, bukan shadow.
- Warna: kertas + tinta + satu aksen. Tanpa gradient, tanpa glassmorphism.
- Satu font serif untuk judul, satu sans variabel untuk teks, monospace sistem untuk label teknis. Total ±87 KB font, di-preload dua yang paling sering dipakai.
- JS ±4 KB, tanpa dependency. Semua konten tetap terbaca kalau JS mati.
- Theme mengikuti preferensi sistem, bisa diganti manual, dan disimpan di `localStorage`.
- `prefers-reduced-motion` dihormati; fokus keyboard terlihat jelas; ada skip link.

Font: Instrument Serif dan Inter Tight di bawah SIL Open Font License, di-host lokal (tidak ada request ke Google Fonts saat runtime).
