# Galmatics — Website

Website Galmatics (desain 2560 × 1600), dipisah per bagian supaya rapi dan ringan.

## Cara membuka
Website ini memuat file per bagian, jadi harus dibuka lewat server:
- **VS Code:** klik kanan `index.html` → *Open with Live Server*.
- **Online:** `npx vercel --prod`.
(Membuka `index.html` dengan klik dua kali tidak akan memuat isinya.)

## Struktur
- `index.html` — kerangka halaman dan menu atas.
- `sections/` — isi tiap bagian website, berurutan (16 file). Edit teks dan tata letak di sini.
- `sections-m/` — versi HP (dipakai otomatis kalau lebar layar di bawah 900px). Versi laptop tidak terpengaruh.
- `screens/` — isi tiap tampilan HP (26 file). Dimuat hanya saat HP-nya hampir terlihat di layar, lalu dilepas lagi saat sudah jauh, supaya hemat memori.
- `js/sections.js` — urutan bagian. Ubah urutan atau hapus bagian di sini.
- `js/app.js` — logika interaksi (tab, mode gelap, efek kamera, profil, HP "Coba").
- `js/runtime.js` — mesin kecil yang memuat bagian, memuat HP saat dibutuhkan, dan mengisi data.
- `css/style.css` — animasi dan efek.
- `assets/img/` — semua foto.
- `assets/video/` — 6 video contoh konten Media Empire.
