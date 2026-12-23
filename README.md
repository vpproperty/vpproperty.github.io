# VPProperty (IQI ACE VP Group) — Laman Web Statis

Laman web profil rasmi statis (HTML, CSS & JavaScript tulen) untuk **VPProperty (IQI ACE VP Group)** di bawah **Team ACE, IQI Realty Sdn Bhd**, diterajui oleh **Dr. Nik Mohd Izual bin Nik Ibrahim**.

## Struktur Fail
- `index.html` — Struktur halaman utama lengkap dengan SEO & data berstruktur JSON-LD (`RealEstateAgent`).
- `styles.css` — Gaya visual responsif (tema *Architectural Luxury*: Navy Obsidian, Ivory & Champagne Gold).
- `script.js` — Kalkulator pinjaman Bank & LPPSA, tab kawasan liputan, animasi skrol, dan borang konsultasi 4 laluan.
- `assets/favicon.svg` — Ikon tab pelayar rasmi monogram `VP`.
- `assets/images/hero-property.svg` & `assets/images/about-property.svg` — Ilustrasi seni bina hartanah beresolusi tinggi (boleh diganti dengan gambar sebenar pada bila-bila masa).

## Kemaskini Pantas (Sebelum Penerbitan)
1. **Nombor WhatsApp Rasmi:** Buka `script.js` dan masukkan nombor WhatsApp di dalam `SITE_CONFIG.whatsappNumber` (contoh: `"60123456789"`).
2. **Alamat Penuh Pejabat IQI Kuantan:** Kemaskini baris alamat di `index.html` (bahagian `#liputan`, `#hubungi`, footer, dan skrip `JSON-LD`).
3. **Gambar Sebenar (Pilihan):** Anda boleh menggantikan `assets/images/hero-property.svg` dan `assets/images/about-property.svg` dengan foto sebenar berformat `.jpg`/`.webp`.

## Penerbitan di GitHub Pages
Repositori ini (`vpproperty.github.io`) sedia untuk GitHub Pages secara terus tanpa sebarang proses *build*:
1. `git add .`
2. `git commit -m "Build VPProperty static HTML website"`
3. `git push origin main`
