# Finza Portfolio

## Jalankan lokal
Buka `index.html` di browser, atau dari folder ini jalankan `python3 -m http.server 8000` lalu buka http://localhost:8000.

## Ganti screenshot proyek
1. Taruh gambar (16:9) di `assets/`, mis. `echoes-1.jpg`.
2. Di `index.html`, bagian `.shot`, ubah `src` dan `alt` gambar.

## Isi kontak & link proyek
- Di bagian `#contact`, ganti `<span class="todo">Belum diisi</span>` dengan
  `<a href="mailto:emailkamu@contoh.com">emailkamu@contoh.com</a>` (dst. untuk GitHub dan social media).
- Link proyek: ganti isi `<dd class="todo">` di panel `#details`.

## Tambah catatan Journey
Di `index.html`, bagian `#journey`, ganti `<li class="todo">` dengan entri sendiri, mis. `<li>Catatan kamu</li>`.

## Ganti foto
Timpa `assets/fin.jpg`. Atur posisi crop lewat `object-position` di `.portrait` (style.css).
