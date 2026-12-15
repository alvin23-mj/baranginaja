# Panduan & Brief Presentasi — BaranginAja

Dokumen ini disusun sebagai **buku pegangan lengkap presenter** untuk mempresentasikan proyek **BaranginAja** (Kelompok BaranginAja — S1 Sistem Informasi UNESA).  
Setiap slide dibedah **bagian demi bagian dan poin demi poin** agar presenter tidak sekadar membaca teks di layar, tetapi benar-benar paham **konsep bisnis, alasan teknis, dan contoh nyatanya**.

> **Catatan Lampiran Slide:**  
> Dari gambar slide yang tersedia, slide yang terlampir adalah **Slide 02 s.d. Slide 06** (total 6 slide). Untuk **Slide 01 (Pembuka/Cover)** tetap disediakan panduan penyampaiannya di bagian awal agar alur presentasi lengkap dari awal sampai akhir.

---

## Ringkasan Konsep Inti (Wajib Hafal Sebelum Maju)

Sebelum masuk ke detail slide, pastikan presenter memahami 5 angka dan aturan inti yang menjadi fondasi sistem **BaranginAja**:

1. **Target Awal & Cakupan Wilayah:**
   - Fokus awal: Mahasiswa **UNESA** (Kampus 1 Ketintang & Kampus 2 Lidah Wetan, Surabaya).
   - Cakupan katalog & peta: **31 Kecamatan di Kota Surabaya**.
2. **Model Pendapatan (0% Potongan dari Harga Penjual):**
   - Penjual memasukkan harga yang ingin diterima bersih (`harga_input`).
   - Sistem menambahkan **markup platform** di atasnya menjadi `harga_jual`:
     - Harga `< Rp 100.000` → **+12%**
     - Harga `Rp 100.000 – < Rp 500.000` → **+10%**
     - Harga `≥ Rp 500.000` → **+8%**
   - Jadi jika penjual input **Rp 65.000**, pembeli melihat **Rp 72.800** (+12%), dan saat selesai penjual menerima **Rp 65.000 utuh (100%)**.
3. **Rumus Ongkos Kirim Kurir Platform vs COD:**
   - **COD / Ambil Sendiri:** **Rp 0 (Gratis)**.
   - **Kurir Platform:** Dihitung otomatis dari jarak koordinat (*Haversine*) dan berat barang:
     `ongkir = pembulatan ke atas kelipatan Rp 5.000 dari ((jarak_km × Rp 2.500) + (berat_kg × Rp 5.000))`.
4. **Anti-Rebutan (Hold Timer 10 Menit):**
   - Barang bekas hanya **1 unit**. Begitu pembeli klik pesan, status produk berubah secara atomik dari `Tersedia` → `Dipesan`, dan dikunci selama **10 menit** agar tidak bisa di-checkout orang lain. Jika 10 menit lewat tanpa konfirmasi bayar, stok otomatis kembali `Tersedia`.
5. **Peran Admin sebagai Penengah (Escrow Manual + SIM Operasional):**
   - Tidak langsung memakai payment gateway berbayar di MVP; pembayaran lewat transfer/QRIS terkonfirmasi via WhatsApp Admin, lalu admin mengontrol status order (`Menunggu Pembayaran` → `Dibayar` → `Dijemput` → `Dalam Pengiriman` → `Diterima` → `Selesai`), penugasan kurir, pencairan dana (`payouts`), hingga jejak audit (`activity_logs`).

---

## Slide 1 (01 / 06) — Pembuka / Cover *(Template Pengantar)*

> *(Catatan: Gambar Slide 01 tidak ikut terlampir. Sesuaikan poin di bawah dengan tampilan judul pada Slide 1 kalian.)*

### Tujuan Slide 1
Menarik perhatian audiens dalam 30 detik pertama, memperkenalkan nama platform (**BaranginAja**), identitas tim (**S1 Sistem Informasi UNESA**), dan masalah sehari-hari mahasiswa kos yang menjadi alasan proyek ini dibuat.

### Poin-Poin yang Harus Dijelaskan di Slide 1
1. **Identitas Tim & Judul Proyek:**
   - Sebutkan nama platform: **BaranginAja** — platform jual beli barang kos bekas khusus mahasiswa di Surabaya (fokus awal UNESA Ketintang & Lidah Wetan).
2. **Hook / Pancingan Pembuka:**
   - Ajak audiens membayangkan situasi nyata: mahasiswa semester akhir yang mau wisuda atau pindah kos, bingung mau jual kulkas mini, meja lipat, atau rice cooker ke mana; sementara mahasiswa baru mencari barang kos murah yang lokasinya dekat.
3. **One-Liner Value Proposition:**
   - *"BaranginAja hadir sebagai jembatan transaksi barang kos bekas yang terpetakan lokasinya, jelas ongkirnya, aman pembayarannya, dan bebas drama rebutan."*

### Contoh Naskah Penyampaian Slide 1
> *"Selamat pagi/siang Bapak/Ibu dosen dan teman-teman semua. Perkenalkan kami dari Kelompok BaranginAja, S1 Sistem Informasi UNESA. Pernah tidak kalian atau teman kos kalian mengalami situasi saat mau pindahan kos atau wisuda, barang-barang seperti meja belajar, kipas angin, atau magic com bingung mau dijual ke mana? Atau sebaliknya, pas awal masuk kos butuh barang murah tapi takut ketipu kalau beli dari orang asing? Dari keresahan itulah kami membangun **BaranginAja**."*

### Transisi ke Slide 2
> *"Untuk memahami kenapa cara jual beli yang ada sekarang belum efektif, mari kita lihat masalah utamanya di Slide 2."*

---

## Slide 2 (02 / 06) — Masalah & Konteks

**Judul Slide:** *"Jual Beli Barang Bekas Mahasiswa Kos Masih Berantakan"*  
**Subjudul:** *"Saat pindahan kos atau kelulusan, transaksi lewat grup chat sering gagal dan memicu drama."*

### Tujuan Slide 2
Meyakinkan audiens bahwa proyek ini berangkat dari **masalah nyata di lapangan**, bukan masalah yang dibuat-buat. Presenter harus membedah panel kiri dan keempat kartu masalah di kanan.

---

### Penjelasan Detail Bagian-Bagian Slide 2

#### Bagian A — Panel Kiri Gelap (`MASALAH UTAMA`)
- **Apa yang ditampilkan:** Ilustrasi mahasiswa kos kebingungan melihat tumpukan notifikasi chat di samping rice cooker, kutipan besar: *"Mahasiswa UNESA butuh cara jual beli barang kos yang aman, jelas ongkirnya, dan bebas rebutan"*, dan lokasi target: **Area Kampus 1 Ketintang & Kampus 2 Lidah Wetan, Surabaya**.
- **Apa yang harus dijelaskan:**
  - Tekankan bahwa pasar mahasiswa kos itu **musiman tapi masif** (terutama saat pergantian semester, KKN, pindahan kos, dan kelulusan).
  - Kenapa spesifik menyebut **Kampus 1 Ketintang** dan **Kampus 2 Lidah Wetan**? Karena UNESA punya dua klaster kos besar yang jaraknya berjauhan (Surabaya Selatan vs Surabaya Barat). Tanpa kejelasan lokasi, pembeli dari Ketintang bisa mengira barang ada di dekatnya padahal barangnya di Lidah Wetan.
  - Kutipan di bawah ilustrasi adalah **3 syarat minimum** yang dibutuhkan mahasiswa: **Aman** (uang tidak hilang), **Jelas Ongkirnya** (tidak tebak-tebakan), dan **Bebas Rebutan** (stok jelas).

#### Bagian B — Kartu `01`: **Info Tenggelam**
- **Teks di slide:** *"Tawaran barang tercecer di grup WA & IG Story tanpa filter lokasi kos."*
- **Apa yang harus dijelaskan:**
  - Selama ini mahasiswa jual barang lewat grup WhatsApp angkatan/kos, Telegram, atau IG Story.
  - Kelemahannya: postingan jual meja belajar baru 2 jam sudah **tenggelam** oleh ratusan chat lain.
  - Tidak ada fitur **filter kategori** (perabotan, elektronik, buku) maupun **filter kecamatan/lokasi kos**, sehingga pembeli harus scroll panjang atau bertanya satu-satu *"Ini kosnya di mana kak?"*.

#### Bagian C — Kartu `02`: **Ongkir Tidak Jelas**
- **Teks di slide:** *"Sulit menaksir ongkos kirim antarkos sehingga memicu nego ulang yang lama."*
- **Apa yang harus dijelaskan:**
  - Barang kos biasanya berukuran cukup besar/berat (rak buku, kursi, dispenser).
  - Kalau pakai ojol/kurir luar secara mendadak, pembeli baru tahu ongkirnya setelah deal harga barang—sering kali ongkirnya lebih mahal dari harga barangnya, lalu **batal di tengah jalan** atau harus nego ulang yang memakan waktu penjual.

#### Bagian D — Kartu `03`: **Rawan Pesanan Ganda**
- **Teks di slide:** *"Barang hanya ada 1 unit, tapi sering diklaim beberapa pembeli sekaligus."*
- **Apa yang harus dijelaskan:**
  - Barang bekas sifatnya **unik dan stoknya cuma 1**.
  - Di grup chat, 3 orang bisa mengirim *"Mau kak, saya ambil!"* di waktu hampir bersamaan. Akhirnya terjadi drama rebutan ("ditikung"), penjual bingung memprioritaskan siapa, dan pembeli lain kecewa karena merasa sudah duluan chat.

#### Bagian E — Kartu `04`: **Tanpa Penengah Aman**
- **Teks di slide:** *"Tidak ada pencatatan transaksi maupun bukti status pembayaran resmi."*
- **Apa yang harus dijelaskan:**
  - Transaksi langsung transfer ke orang tidak dikenal rawan penipuan (barang tidak dikirim setelah transfer, atau pembeli batal sepihak saat penjual sudah menunggu).
  - Dari sisi penjual/pengelola pun tidak ada histori transaksi yang rapi: mana yang sudah bayar, mana yang belum, dan bukti pembayarannya tercecer di chat pribadi.

### Contoh Naskah Penyampaian Slide 2
> *"Saat ini transaksi barang bekas antar mahasiswa masih mengandalkan grup WA atau IG Story, dan itu punya 4 masalah besar. Pertama, info cepat tenggelam dan tidak bisa difilter berdasarkan lokasi—padahal UNESA terbagi di Ketintang dan Lidah Wetan. Kedua, ongkir tidak jelas sejak awal, sering memicu drama batal beli. Ketiga, stok barang bekas hanya 1 unit sehingga sangat rawan diklaim lebih dari satu pembeli secara bersamaan. Keempat, tidak ada pihak penengah maupun bukti pencatatan pembayaran yang resmi. Jadi mahasiswa butuh platform yang aman, jelas ongkirnya, dan bebas rebutan."*

### Transisi ke Slide 3
> *"Untuk menjawab keempat masalah tadi secara langsung, di Slide 3 kami merangkum solusi dan 4 fitur utama BaranginAja."*

---

## Slide 3 (03 / 06) — Solusi & Fitur Utama BaranginAja

**Judul Slide:** *"Solusi BaranginAja: 4 Fitur Praktis Jual Beli Anak UNESA"*  
**Subjudul:** *"Dari cari barang kos terdekat sampai pembayaran aman via WhatsApp—semua beres tanpa drama!"*

### Tujuan Slide 3
Menunjukkan bagaimana **alur pengguna** berjalan dari awal mencari barang sampai selesai bayar, dan bagaimana setiap fitur langsung mematahkan masalah pada Slide 2.

---

### Penjelasan Detail Bagian-Bagian Slide 3

#### Bagian A — 3 Pill Keunggulan di Kanan Atas
1. **`✓ Verifikasi KTM UNESA`:**
   - Jelaskan bahwa pengguna yang mendaftar diverifikasi status mahasiswanya (upload foto KTM & pilih kampus/kecamatan) untuk membangun kepercayaan antar sesame mahasiswa (*trusted community*), bukan akun anonim sembarangan.
2. **`✓ 0% Komisi Penjual`:**
   - Jelaskan maksudnya agar penguji tidak salah paham: **harga yang dimasukkan penjual tidak dipotong sepeser pun**. Jika penjual input harga Rp 65.000, maka saat transaksi selesai uang yang cair ke rekening penjual tetap **Rp 65.000 utuh**. Biaya operasional platform ditanggung dari **markup transparan** di harga katalog (tier 8%–12%).
3. **`✓ Diawasi Admin`:**
   - Semua transaksi dicatat dan dimoderasi oleh Admin Operasional sebagai penengah (*escrow manual*), sehingga uang pembeli ditahan dulu di platform dan baru dicairkan ke penjual setelah barang beres diterima.

#### Bagian B — Banner Gelap (`ALUR BELANJA PRAKTIS`: *"Dari Peta Kos ke Checkout WA dalam 1 Alur"*)
- **Bagian Teks Kiri:**
  - Jelaskan bahwa pembeli tidak perlu pindah-pindah aplikasi: cukup buka peta/katalog → cek jarak dari kosnya → klik pesan untuk mengunci stok (`Hold Timer 10:00`) → konfirmasi ke WhatsApp Admin → penjual menerima dana **Cair 100% Utuh**.
- **Bagian Mockup Visual Kanan (Wajib Dijelaskan Contoh Angkanya):**
  - **Mockup Peta (Kiri):** Menampilkan cakupan **31 Kecamatan Surabaya** (contoh: barang berada di *Kec. Wonokromo*, berjarak *1,2 km dari Ketintang*). Ini menunjukkan pembeli langsung tahu posisi relatif barang sebelum klik beli.
  - **Mockup Detail Barang (Kanan):**
    - `Stok Dikunci: 09:59` → Menunjukkan timer hitung mundur 10 menit sedang berjalan untuk mencegah pembeli lain memesan barang yang sama.
    - `Meja Belajar Lipat — Rp 72.800` → Contoh nyata rumus platform: penjual input Rp 65.000, karena `< Rp 100.000` kena markup Tier 1 (+12% = Rp 7.800), maka tampil di katalog **Rp 72.800**.
    - `COD Rp 0` vs `Kurir Rp 15rb` → Pembeli bebas memilih ambil sendiri gratis atau diantar kurir dengan ongkir yang sudah pasti sebelum checkout.
    - `Stok: 1 Unit` & tombol **`Pesan via WhatsApp`** → Begitu diklik, data order tersimpan ke database sekaligus membuka `wa.me` dengan format pesan otomatis.

#### Bagian C — 4 Kartu Fitur Bawah (Hubungkan dengan 4 Masalah di Slide 2!)
1. **Kartu `01` — `Katalog & Peta` (*Cari Dekat Kos & Cek Peta*):**
   - Menjawab masalah #1 (*Info Tenggelam*). Produk tersusun rapi berdasarkan kategori dan dapat difilter di **31 kecamatan Surabaya** serta dilihat posisinya pada peta interaktif.
2. **Kartu `02` — `Anti-Tikung` (*Stok Terkunci 10 Menit*):**
   - Menjawab masalah #3 (*Pesanan Ganda*). Begitu tombol pesan diklik, sistem mengunci stok (`Tersedia` → `Dipesan`) selama **10 menit** untuk memberi waktu pembeli transfer/konfirmasi ke Admin tanpa takut diserobot orang lain.
3. **Kartu `03` — `Harga Jujur` (*Ongkir Jujur Otomatis*):**
   - Menjawab masalah #2 (*Ongkir Tidak Jelas*). Tidak ada lagi tawar-menawar ongkir di chat. Pembeli bisa memilih **COD / Ambil Sendiri (Rp 0)** atau **Kurir Platform** yang tarifnya dihitung otomatis secara objektif berdasarkan koordinat jarak dan berat barang.
4. **Kartu `04` — `WA & Payout` (*Checkout WA & Cair 100%*):**
   - Menjawab masalah #4 (*Tanpa Penengah Aman*). Order masuk ke sistem dan WA Admin dengan ID Order resmi. Dana pembeli ditahan admin sampai barang selesai diterima, lalu dicairkan (`payout`) **100% sesuai harga input** ke rekening penjual.

### Contoh Naskah Penyampaian Slide 3
> *"Di Slide 3 ini adalah alur solusi yang kami tawarkan. Dari satu tampilan, mahasiswa bisa melihat posisi barang di peta 31 kecamatan Surabaya—misalnya di Wonokromo berjarak 1,2 km dari Ketintang. Saat memilih Meja Belajar Lipat seharga Rp 72.800, sistem langsung memberi pilihan COD Rp 0 atau Kurir Rp 15.000 yang dihitung otomatis. Begitu tombol 'Pesan via WhatsApp' diklik, stok langsung dikunci selama 10 menit agar tidak ditikung pembeli lain. Pembayaran diawasi admin, sehingga penjual nantinya menerima dana cair 100% utuh sesuai harga yang ia input."*

### Transisi ke Slide 4
> *"Lalu teknologi apa yang membuat fitur peta, kunci stok 10 menit, dan alur WhatsApp ini bisa berjalan cepat dan ringan? Kita bahas di Slide 4."*

---

## Slide 4 (04 / 06) — Teknologi di Balik BaranginAja

**Judul Slide:** *"Teknologi Modern yang Bikin Pengalamanmu Cepat & Aman"*  
**Subjudul:** *"Dirancang agar tetap ringan di Wi-Fi kos, presisi menghitung ongkir, dan aman menjaga transaksimu."*

### Tujuan Slide 4
Menjelaskan **arsitektur teknologi** dengan bahasa yang mudah dipahami (tidak sekadar menyebut nama library, tapi menjelaskan **manfaatnya bagi mahasiswa dan pengelola**).

---

### Penjelasan Detail Bagian-Bagian Slide 4

#### Bagian A — Panel Tengah Gelap (`MOBILE-FIRST • INFRASTRUKTUR RP 0`: **Ekosistem Web Terintegrasi**)
- **Apa yang harus dijelaskan:**
  - **Mobile-First:** Mayoritas mahasiswa mengakses dari HP; tampilan didesain responsif di layar HP maupun desktop/laptop admin.
  - **Infrastruktur Rp 0 (Efisien untuk Skala Kampus/MVP):** Seluruh stack memakai layanan yang bisa berjalan gratis/hemat biaya (`Next.js 16` + `Supabase` + `Leaflet/OpenStreetMap` + `WhatsApp Click-to-Chat`), sehingga tidak membebani biaya server bulanan saat fase awal.
  - **Tanpa Install Aplikasi:** Berbasis web modern, mahasiswa cukup buka browser tanpa harus download APK/aplikasi dari Play Store/App Store.

#### Bagian B — Kiri Atas: **Katalog Mulus di Wi-Fi Kos** (`Next.js 16 SSR + Tailwind v4` | `⚡ Anti-Lemot`)
- **Apa yang harus dijelaskan:**
  - Menggunakan **Next.js 16 dengan Server-Side Rendering (SSR)** dan **Tailwind CSS v4**.
  - **Artinya bagi pengguna:** Halaman katalog dirender terlebih dahulu di server sebelum dikirim ke HP pengguna, dan ukuran CSS-nya sangat ramping. Hasilnya, website tetap cepat dibuka meski koneksi Wi-Fi kos atau kuota mahasiswa sedang pas-pasan.

#### Bagian C — Kiri Bawah: **Peta & Ongkir Objektif** (`Leaflet 1.9.4 + Haversine` | `31 Kec. Surabaya`)
- **Apa yang harus dijelaskan:**
  - Menggunakan **Leaflet 1.9.4** (peta interaktif berbasis *open-source*, tidak berbayar mahal seperti Google Maps API) dan **Formula Haversine**.
  - **Apa itu Formula Haversine?** Rumus matematika untuk menghitung jarak akurat antara dua titik koordinat bumi `(latitude, longitude)` milik kos penjual dan kos pembeli.
  - Dari jarak kilometer tersebut ditambah berat barang (`kg`), sistem menghitung tarif kurir otomatis (Rp 2.500/km + Rp 5.000/kg, dibulatkan ke kelipatan Rp 5.000 terdekat). Jadi ongkir **objektif, tidak bisa dimainkan sepihak**.

#### Bagian D — Kanan Atas: **Foto KTM & Stok Terjaga** (`Supabase PostgreSQL + RLS` | `🛡️ Terlindungi`)
- **Apa yang harus dijelaskan:**
  - Menggunakan **Supabase** (PostgreSQL + Auth + Storage) dengan **Row Level Security (RLS)**.
  - **Apa fungsi RLS?** Aturan keamanan di level database agar data sensitif seperti **foto KTM, nomor rekening penjual, dan data user lain** tidak bisa diakses sembarang orang—hanya pemilik akun dan admin yang berhak.
  - **Apa fungsi Kunci Atomik (*Atomic Lock*)?** Saat dua pembeli mengklik tombol pesan di detik yang persis sama, query update database hanya mengizinkan **satu transaksi** yang berhasil mengubah status produk `Tersedia → Dipesan`. Pembeli kedua otomatis ditolak sehingga mustahil terjadi *double order*.

#### Bagian E — Kanan Bawah: **Pakai Aplikasi Harianmu** (`WhatsApp Click-to-Chat` | `Auto-Format`)
- **Apa yang harus dijelaskan:**
  - Menggunakan mekanisme **WhatsApp Click-to-Chat (`wa.me`)** dengan pesan terformat otomatis (*auto-format*).
  - Begitu checkout dibuat, aplikasi menyusun rincian lengkap (Nama Barang, ID Barang, Nama Penjual, Opsi Pengiriman, Total Harga, ID Order) ke dalam teks WA yang siap dikirim ke Admin.
  - **Keuntungannya:** Mahasiswa tidak perlu registrasi akun dompet digital baru yang ribet—cukup pakai WhatsApp yang memang mereka buka setiap hari.

### Contoh Naskah Penyampaian Slide 4
> *"Untuk mendukung pengalaman yang cepat dan aman, kami membangun ekosistem web dengan 4 pilar teknologi utama yang semuanya mobile-first dan tanpa perlu install aplikasi. Pertama, Next.js 16 SSR dan Tailwind v4 agar katalog tetap ringan dibuka di Wi-Fi kos. Kedua, peta interaktif Leaflet 1.9.4 dan formula Haversine untuk menghitung jarak antar-koordinat di 31 kecamatan Surabaya secara objektif. Ketiga, Supabase PostgreSQL dengan Row Level Security untuk menjaga privasi foto KTM serta mekanisme kunci stok atomik agar dua pembeli tidak bisa memesan barang yang sama di detik bersamaan. Keempat, integrasi WhatsApp Click-to-Chat yang langsung menyusun detail order secara otomatis."*

### Transisi ke Slide 5
> *"Setelah melihat masalah, fitur, dan teknologinya, mari kita rangkum dampak nyata BaranginAja bagi masing-masing pihak pengguna di Slide 5."*

---

## Slide 5 (05 / 06) — Kesimpulan per Pengguna (Problem • Gap • Solution)

**Judul Slide:** *"Kesimpulan: Nilai Manfaat BaranginAja untuk Setiap Pengguna"*  
**Subjudul:** *"Bagaimana BaranginAja menutup celah cara lama dan menghadirkan solusi nyata bagi Pembeli, Penjual, serta Tim Operasional."*

### Tujuan Slide 5
Menyajikan **ringkasan terstruktur (matriks 3×3)** yang membandingkan kondisi sebelum dan sesudah ada BaranginAja untuk **3 aktor utama**: Pembeli, Penjual, dan Operasional (Admin & Kurir). Slide ini sangat penting untuk **ujian Sistem Informasi (SIM)** karena memperlihatkan pemetaan kebutuhan setiap *stakeholder*.

---

### Penjelasan Detail Matriks Slide 5

> **Tips Penyampaian:** Baca secara **horizontal per baris peran** (`Masalahnya apa` → `Kenapa cara lama gagal` → `Bagaimana BaranginAja menutup celah itu`), bukan dibaca ke bawah.

#### Baris 1 — `BUYER`: **Mahasiswa Pembeli** (*Cari barang kos murah & aman*)
1. **1. Problem (Masalah):**
   - Susah cari barang kos dekat kampus, takut barang diserobot saat masih chat, dan ragu transfer uang langsung ke orang asing.
2. **2. Gap (Celah Solusi Lama):**
   - Grup chat kampus tidak punya filter lokasi atau penguncian stok; sementara marketplace besar (Shopee/Tokopedia) ongkirnya mahal untuk barang bekas satuan/berat di dalam satu kota.
3. **3. Solution (Solusi BaranginAja):**
   - Katalog terfilter **31 kecamatan + peta Leaflet**, **Hold Timer 10 menit** anti-tikung, pilihan **COD Rp 0**, dan pembayaran aman lewat penengah Admin.

#### Baris 2 — `SELLER`: **Mahasiswa Penjual** (*Jual cepat saat pindahan/wisuda*)
1. **1. Problem (Masalah):**
   - Ingin cepat menjual barang saat pindahan/wisuda tanpa capek membalas pertanyaan ongkir berulang kali dan tanpa penghasilan terpotong komisi besar.
2. **2. Gap (Celah Solusi Lama):**
   - Postingan di grup WA cepat tenggelam oleh pesan baru; platform komersial memotong biaya admin/layanan langsung dari hasil penjualan penjual.
3. **3. Solution (Solusi BaranginAja):**
   - **Akun dual-role praktis** (1 akun bisa jadi pembeli sekaligus penjual), kalkulator ongkir & template WA otomatis, serta **payout cair 100% utuh** sesuai harga yang diinput penjual.

#### Baris 3 — `OPERASIONAL`: **Admin & Kurir** (*Kelola pesanan & pengantaran*)
1. **1. Problem (Masalah):**
   - Sulit merekap pesanan manual dari chat WA yang menumpuk dan rawan salah catat status bayar maupun pencairan dana ke penjual.
2. **2. Gap (Celah Solusi Lama):**
   - Chat biasa tidak punya alur status kerja yang terstruktur maupun rekam jejak audit keuangan yang jelas.
3. **3. Solution (Solusi BaranginAja):**
   - **Panel SIM Admin** lengkap dengan:
     - Rekap ID Order & statistik profit otomatis,
     - Progres pengantaran & penugasan kurir bertahap (`Dibayar` → `Dijemput` → `Dalam Pengiriman` → `Diterima` → `Selesai`),
     - Antrian pencairan dana (`payouts`),
     - Catatan audit permanen di tabel **`activity_logs`** (mencatat siapa admin yang mengubah status atau mencairkan dana dan kapan waktunya).

### Contoh Naskah Penyampaian Slide 5
> *"Slide ini merangkum manfaat BaranginAja untuk tiga pihak sekaligus. Pertama bagi Pembeli: grup chat lama tidak bisa mengunci stok dan marketplace besar mahal di ongkir; BaranginAja memberi katalog 31 kecamatan, peta Leaflet, hold timer 10 menit, COD Rp 0, dan bayar aman lewat admin. Kedua bagi Penjual: akun di BaranginAja bersifat dual-role, tidak perlu capek hitung ongkir manual, dan uang hasil penjualan cair 100% utuh sesuai harga input. Ketiga bagi Tim Operasional—Admin dan Kurir: tidak lagi merekap manual di chat yang rawan salah catat, karena sudah ada Panel SIM Admin dengan ID order otomatis, penugasan dan tracking kurir bertahap, antrian payout, serta jejak audit di activity_logs."*

### Transisi ke Slide 6
> *"Tentu versi saat ini adalah fondasi awal atau MVP. Bagaimana arah pengembangan BaranginAja ke depannya? Kita lihat di Slide 6."*

---

## Slide 6 (06 / 06) — Perbaikan di Masa Mendatang

**Judul Slide:** *"Langkah Selanjutnya: Pengalaman Jual Beli yang Makin Mulus"*  
**Subjudul:** *"Rencana pengembangan fitur lanjutan agar transaksi barang bekas antar-mahasiswa makin instan, otomatis, dan luas."*

### Tujuan Slide 6
Menunjukkan kepada audiens/dosen penguji bahwa tim sadar akan keterbatasan MVP saat ini dan sudah memiliki **roadmap pengembangan yang realistis** dari jangka pendek, menengah, hingga jangka panjang.

---

### Penjelasan Detail Bagian-Bagian Slide 6

#### Kolom 1 — `TAHAP 01 • VERIFIKASI & TRUST` (`@mhs.unesa.ac.id` | *Jangka Pendek*)
**Judul:** *Verifikasi Instan SSO & Rating Pengguna*  
**Fokus:** Kecepatan Onboarding

- **Poin 1:** *"Login otomatis pakai email kampus UNESA tanpa tunggu cek foto KTM manual."*
  - **Yang dijelaskan:** Saat ini admin masih memeriksa foto KTM secara manual (`pending` → `verified`). Di tahap berikutnya, cukup login SSO menggunakan domain resmi `@mhs.unesa.ac.id`, akun langsung terverifikasi otomatis sehingga proses masuk jauh lebih cepat.
- **Poin 2:** *"Fitur rating & ulasan setelah transaksi selesai untuk bangun reputasi penjual."*
  - **Yang dijelaskan:** Setelah order berstatus `Selesai`, pembeli dapat memberi bintang dan ulasan tentang kondisi barang serta keramahan penjual agar pembeli lain semakin percaya.

#### Kolom 2 — `TAHAP 02 • OTOMATISASI CHAT` (`WA Business API` | *Jangka Menengah*)
**Judul:** *Payment Gateway, Notifikasi WA & Chat In-App*  
**Fokus:** Pembayaran & Otomatisasi

- **Poin 1:** *"Integrasi Payment Gateway (QRIS, E-Wallet & VA) untuk verifikasi bayar instan & otomatis."*
  - **Yang dijelaskan:** Mengurangi beban admin yang sekarang masih memverifikasi bukti bayar QRIS satu per satu secara manual. Dengan Payment Gateway (seperti Midtrans/Xendit), begitu pembeli bayar, status langsung berubah menjadi `Dibayar` secara *real-time* (webhook).
- **Poin 2:** *"Update status bayar, kurir, hingga dana cair terkirim otomatis ke WhatsApp."*
  - **Yang dijelaskan:** Menggunakan **WA Business API** agar setiap perubahan status (pembayaran terkonfirmasi, kurir sedang menjemput, barang sampai, payout cair) langsung mengirim notifikasi otomatis ke WA pembeli & penjual.
- **Poin 3:** *"Simpan barang incaran (Wishlist) & tanya detail kondisi barang langsung di aplikasi."*
  - **Yang dijelaskan:** Menambah fitur simpan barang favorit (*Wishlist*) dan fitur tanya-jawab / chat in-app yang tetap terpantau agar pembeli bisa menanyakan detail cacat minor barang tanpa bocor keluar platform.

#### Kolom 3 — `TAHAP 03 • SKALA & PELUANG` (`Ekspansi Surabaya` | *Jangka Panjang*)
**Judul:** *Daftar Jadi Kurir & Ekspansi Kampus Surabaya*  
**Fokus:** Skala & Penghasilan

- **Poin 1:** *"User bisa mendaftar jadi kurir kampus untuk dapat uang tambahan selain menjual barang."*
  - **Yang dijelaskan:** Saat ini penugasan kurir sudah dikelola oleh admin. Ke depan, mahasiswa bisa mendaftar langsung sebagai **mitra kurir kampus** (punya dashboard kurir sendiri untuk mengambil order di area kosnya) sehingga tercipta peluang penghasilan tambahan bagi mahasiswa.
- **Poin 2:** *"Penyempurnaan skema markup progresif yang makin adil di setiap batas harga."*
  - **Yang dijelaskan:** Evaluasi tier markup (saat ini 12% / 10% / 8%) agar lebih halus di titik perbatasan harga (misal agar harga Rp 99.000 dengan +12% = Rp 110.880 tidak lebih mahal dari harga Rp 100.000 dengan +10% = Rp 110.000).
- **Poin 3:** *"Membuka ekosistem jual beli ke kampus sekitar Surabaya (ITS, UNAIR, UPN)."*
  - **Yang dijelaskan:** Karena sistem wilayah sudah siap untuk **31 Kecamatan di Surabaya**, ekspansi dari UNESA ke ITS, UNAIR, UPN Veteran Jatim, maupun kampus Surabaya lainnya dapat dilakukan tanpa merombak arsitektur dari nol.

#### Bagian Bawah — Banner Penutup (`SIAP DIGUNAKAN MAHASISWA UNESA`)
- **Teks utama:** *"Ubah Barang Kos Bekas Jadi Uang Tunai — Aman, Cepat & 100% Utuh!"*
- **Penutup & Ajakan:** Ucapkan terima kasih sebagai **Kelompok BaranginAja (S1 Sistem Informasi UNESA)** dan arahkan audiens ke sesi **Tanya Jawab & Demo** langsung aplikasi.

### Contoh Naskah Penyampaian Slide 6
> *"Untuk pengembangan ke depan, kami membagi roadmap dalam 3 tahap. Jangka pendek di Tahap 1, kami fokus mempercepat onboarding dan kepercayaan lewat login SSO email @mhs.unesa.ac.id serta sistem rating dan ulasan penjual. Jangka menengah di Tahap 2, kami mengotomatisasi transaksi melalui Payment Gateway agar verifikasi QRIS/VA berjalan instan, notifikasi otomatis lewat WhatsApp Business API, serta fitur Wishlist dan chat in-app. Jangka panjang di Tahap 3, kami membuka kesempatan mahasiswa mendaftar sebagai kurir kampus untuk penghasilan tambahan, menyempurnakan skema markup progresif, serta memperluas ekosistem dari UNESA ke kampus sekitar Surabaya seperti ITS, UNAIR, dan UPN. Sekian presentasi dari Kelompok BaranginAja—ubah barang kos bekas jadi uang tunai, aman, cepat, dan 100% utuh! Sekarang kami buka sesi tanya jawab dan demo langsung."*

---

## Bank Tanya Jawab (Antisipasi Pertanyaan Dosen / Audiens)

Berikut daftar pertanyaan yang paling sering muncul saat demo dan cara menjawabnya dengan tepat:

1. **Q: Katanya "0% Komisi Penjual", terus platform dapat untung dari mana?**
   - **Jawab:** Penjual menginput harga bersih yang ingin ia terima (`harga_input`), dan saat pencairan (`payout`), uang itu cair **100% utuh tanpa potongan**. Keuntungan platform berasal dari **markup transparan** yang ditambahkan di harga tampilan katalog: `+12%` untuk barang `< Rp 100.000`, `+10%` untuk `Rp 100.000 – < Rp 500.000`, dan `+8%` untuk `≥ Rp 500.000` (ditambah porsi kecil koordinasi kurir jika memakai kurir platform).

2. **Q: Kenapa belum langsung pakai Payment Gateway otomatis sekarang, malah pakai WhatsApp?**
   - **Jawab:** Karena ini tahap **MVP (Minimum Viable Product)** untuk komunitas kampus dengan infrastruktur berbiaya Rp 0. Menggunakan WhatsApp Click-to-Chat menghilangkan hambatan administrasi merchant/biaya transaksi payment gateway di awal, tetap sesuai dengan kebiasaan mahasiswa yang memakai WA setiap hari, sementara semua datanya tetap tercatat resmi di database dan SIM Admin. Integrasi Payment Gateway sudah masuk di **Tahap 02 Roadmap**.

3. **Q: Bagaimana mencegah dua orang checkout barang yang sama di waktu bersamaan?**
   - **Jawab:** Di kode checkout kami menerapkan **conditional atomic update** di PostgreSQL (`update products set status = 'Dipesan' where id = ... and status = 'Tersedia'`). Database hanya mengizinkan satu request yang berhasil mengubah status ke `Dipesan` dan langsung mengunci stok dengan **Hold Timer 10 menit**. Request kedua akan otomatis ditolak dengan pesan bahwa produk sudah dipesan orang lain.

4. **Q: Kalau pembeli klik pesan lalu menghilang tidak jadi bayar, apa barangnya terkunci selamanya?**
   - **Jawab:** Tidak. Setiap order `Menunggu Pembayaran` memiliki batas waktu `hold_expires_at` selama **10 menit**. Jika timer habis tanpa konfirmasi pembayaran oleh admin, sistem secara otomatis membatalkan order tersebut (`Dibatalkan`) dan mengembalikan status produk menjadi `Tersedia` agar bisa dibeli orang lain.

5. **Q: Kenapa masih ada anomali harga pada tier markup (misalnya Rp 99.000 jadi Rp 110.880, sedangkan Rp 100.000 jadi Rp 110.000)?**
   - **Jawab:** Itu adalah konsekuensi formula persentase flat per tier saat ini (`< 100rb` = +12%, `≥ 100rb` = +10%). Hal ini sudah kami sadari dan kami cantumkan secara eksplisit di **Slide 6 Tahap 03** (*"Penyempurnaan skema markup progresif yang makin adil di setiap batas harga"*), misalnya nanti bisa memakai skema margin bertingkat (*marginal brackets*) seperti pajak progresif.

6. **Q: Bagaimana kalau barang tidak sesuai atau bermasalah saat diantar kurir?**
   - **Jawab:** Pembeli punya mekanisme **Diawasi Admin** — dana pembayaran ditahan di platform sampai status barang dinyatakan `Diterima` / `Selesai`, baru admin mencairkan dana (`payout`) ke rekening penjual. Untuk pengiriman kurir, admin juga bisa menugaskan kurir secara spesifik dari panel **Kelola Order** dan memantau alur status bertahap (`Dijemput` → `Dalam Pengiriman` → `Diterima` → `Selesai`) lengkap dengan jejak audit di `activity_logs`.
