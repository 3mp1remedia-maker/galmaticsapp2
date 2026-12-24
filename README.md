# Galmatics — satu website, dua pilihan

Buka situsnya → halaman pilihan (`index.html`) → pengunjung pilih **Galmatics App** atau **Galmatics Case**.

```
galmatics-web/
├── index.html        halaman pilihan (awalan)
├── assets/           gambar untuk halaman pilihan
├── app/              website aplikasi Galmatics (versi laptop + HP, Media Empire, video)
├── case/             website Galmatics Case (3D, pakai three.js r160)
└── vercel.json
```

## Menjalankan di VS Code
Klik kanan `index.html` → **Open with Live Server**.

## Deploy ke Vercel
Di Terminal folder ini: `npx vercel --prod`

Tautan: `/` halaman pilihan, `/app/` aplikasi, `/case/` case. Logo "Galmatics" di website aplikasi kembali ke halaman pilihan.
