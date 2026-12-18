# Kalkulator Matriks & Operasi Baris Elementer (OBE)

Aplikasi web interaktif berbasis **HTML, CSS, dan JavaScript** murni untuk menghitung operasi matriks dan **Operasi Baris Elementer (OBE)** dengan aritmatika rasional eksak (`Fraction` berbasis `BigInt`). Tampilannya mengusung mode gelap bernuansa kalkulator kapsul (*pill* buttons, latar hitam pekat, dan aksen oranye).

## Fitur Utama

* **Grid Matriks Dinamis:** Atur ukuran baris dan kolom (1–8), isi nilai secara manual (mendukung bilangan bulat, desimal, maupun pecahan seperti `1/3`), muat contoh SPL $3 \times 4$, atau kosongkan grid.
* **Eliminasi Gauss (REF):** Menghasilkan bentuk eselon baris beserta catatan langkah-demi-langkah.
* **Gauss-Jordan (RREF):** Menghasilkan bentuk eselon baris tereduksi beserta log transformasi baris.
* **Invers Matriks ($[A \mid I] \rightarrow [I \mid A^{-1}]$):** Memvalidasi matriks persegi, mendeteksi matriks singular, dan menampilkan invers dalam bentuk pecahan eksak.
* **Penyelesaian SPL (Augmented $[A \mid B]$):** Mendeteksi sistem inkonsisten (tidak ada solusi), solusi unik (menampilkan nilai variabel), maupun tak hingga solusi (beserta jumlah variabel bebas).
* **Operasi Baris Manual:** Tukar baris ($B_i \leftrightarrow B_j$), kali baris dengan skalar ($B_i \leftarrow k \cdot B_i$), dan tambah kelipatan baris ($B_i \leftarrow B_i + k \cdot B_j$) langsung pada grid aktif.
* **Aritmatika Pecahan Eksak:** Menghindari galat pembulatan *floating-point* selama eliminasi.

## Struktur Projek

```text
kalkulator-matriks-obe/
├── index.html   # Struktur halaman, kontrol matriks, grid input, dan panel output
├── style.css    # Tema gelap, tata letak responsif, dan gaya tombol kapsul
└── app.js       # Kelas Fraction, mesin OBE (REF/RREF/Invers/SPL), dan integrasi DOM
