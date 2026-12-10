# Dokumentasi Alur Logika Modul 5

**Mata kuliah:** Pemrograman Mobile - Device Access  
**Aplikasi:** MangkoKu, aplikasi pemesanan warung bakso  
**SDK:** Expo SDK 58  
**Fitur yang dibahas:** lokasi pengantaran dan umpan balik haptic

> **Panduan ekspor PDF:** gunakan kertas A4, huruf 11 pt, margin sekitar 2,5 cm,
> dan spasi 1,15. Penanda `\newpage` memisahkan bagian saat diekspor dengan
> Pandoc/LaTeX. Dengan pengaturan tersebut, dokumen ditargetkan menjadi 5-10
> halaman. Jumlah halaman akhirnya bergantung pada aplikasi yang digunakan.

## 1. Tema dan tujuan

MangkoKu membantu pengguna memesan bakso, minuman, dan menu tambahan. Modul 5
menambahkan akses perangkat pada alur yang sudah ada, bukan mengganti alur
login, menu, keranjang, resep, atau misi.

Ada dua interaksi perangkat:

1. **Lokasi pengantaran (`expo-location`)**: pengguna dapat mengambil koordinat
   perangkat saat berada di halaman keranjang. Fitur ini opsional; pesanan tetap
   dapat dibuat jika pengguna menolak izin atau tidak mengambil lokasi.
2. **Umpan balik sentuh (`expo-haptics`)**: perangkat memberikan getaran singkat
   setelah menu ditambahkan dan getaran sukses saat checkout.

Tema warna aplikasi menggunakan merah `#B91C1C`, oranye `#EA580C`, dan krem
`#FFF7ED`. Pesan izin lokasi di `app.json` menjelaskan bahwa lokasi digunakan
untuk menentukan alamat pengiriman.

## 2. Struktur folder yang relevan

```text
mangkoku/
|-- app.json                         # Plugin Expo dan teks izin berbahasa Indonesia
|-- package.json                     # Dependensi Expo SDK 58
|-- docs/
|   `-- alur-logika-modul5.md        # Dokumen ini
`-- src/
    |-- app/
    |   |-- _layout.tsx              # Auth guard dan Stack Expo Router
    |   |-- index.tsx                # Beranda, menu, tambah item
    |   |-- menu/[id].tsx            # Detail menu dan tambah item
    |   |-- keranjang.tsx            # Lokasi opsional dan checkout
    |   |-- login.tsx                # Login
    |   |-- resep/                   # Resep dari API
    |   `-- missions.tsx             # Misi pengguna
    |-- context/
    |   |-- AuthContext.tsx          # Sesi autentikasi Supabase
    |   `-- CartContext.tsx          # State item, jumlah, dan total keranjang
    |-- constants/styles.ts          # Gaya dan palet aplikasi
    |-- data/menus.ts                # Data menu lokal
    `-- services/recipeService.ts    # Akses data resep
```

Komponen akses kamera, dokumen, lokasi, dan informasi perangkat yang telah
dibawa dari versi sebelumnya tetap berada di `src/app/`. Perubahan Modul 5 ini
tidak menggantikan rute-rute tersebut.

## 3. Alur navigasi dan state keranjang

`RootLayout` memasang `AuthProvider`. `RootNavigator` membaca sesi dan status
loading dari `AuthContext`. Selama sesi diperiksa, layar indikator loading
ditampilkan. Jika belum login, router mengarahkan pengguna ke `/login`. Setelah
login, pengguna diarahkan ke beranda `/`.

Di dalam navigator, `CartProvider` membungkus `Stack`. Beranda dan detail menu
memanggil `addToCart` dari `CartContext`; provider menghitung jumlah item dan
total harga. Tombol keranjang membuka `/keranjang`. Checkout memanggil
`clearCart()` dan `router.replace("/")`, sehingga keranjang dibersihkan dan
halaman beranda menggantikan halaman checkout di riwayat navigasi.

```text
Mulai
  |
AuthProvider memeriksa sesi
  +-- loading --> indikator loading
  +-- tidak ada sesi --> /login --> login berhasil --> /
  `-- ada sesi -------------------------------> /
                                                  |
                                       pilih menu / detail menu
                                                  |
                                      CartContext.addToCart()
                                                  |
                                      buka /keranjang
                                                  |
                                     lokasi opsional
                                                  |
                         checkout --> Alert --> clearCart() --> /
```

Fitur lokasi disimpan sebagai state lokal layar keranjang. State ini dimulai
dengan `null` dan tidak mengubah model item pada `CartContext`.

## 4. Fitur lokasi pengantaran

### PSD

| Bagian | Uraian |
|---|---|
| **FITUR** | Mengambil koordinat perangkat untuk informasi pengantaran. |
| **TUJUAN** | Membantu pengguna menyertakan titik lokasi saat memesan. |
| **INPUT** | Tekanan tombol "Gunakan Lokasi Saya" dan keputusan izin sistem. |
| **PROSES** | Minta izin foreground, cek `status`, lalu ambil posisi terkini. |
| **OUTPUT** | Koordinat dan akurasi tampil pada keranjang dan pesan checkout. |
| **BATASAN** | Opsional; tidak melakukan geocoding/alamat jalan atau pelacakan latar belakang. |

### Urutan logika

```text
Tekan "Gunakan Lokasi Saya"
              |
requestForegroundPermissionsAsync()
              |
      status granted?
        /          \
      tidak        ya
       |            |
Alert "Izin lokasi  getCurrentPositionAsync({})
ditolak" dan berhenti        |
                     berhasil? -- tidak --> Alert lokasi tidak tersedia
                         |
                        ya
                         |
               setLocation(LocationObject)
                         |
               render jika location ada
                         |
          checkout sertakan koordinat dan akurasi
```

State dideklarasikan dengan tipe `Location.LocationObject | null`. Pada awalnya
nilainya `null`, sehingga informasi koordinat belum ditampilkan. Fungsi
`handleUseLocation` memanggil `Location.requestForegroundPermissionsAsync()`.
Fungsi ini asynchronous dan mengembalikan
`Promise<LocationPermissionResponse>`; objek respons memiliki properti
`status`. Jika nilainya bukan `"granted"`, aplikasi menampilkan alert
"Izin lokasi ditolak" lalu menghentikan proses.

Jika izin diberikan, `Location.getCurrentPositionAsync({})` meminta satu posisi
terkini dan mengembalikan `Promise<LocationObject>`. Pemanggilan ini berada di
dalam `try/catch` karena posisi GPS dapat gagal diperoleh. Hasilnya disimpan
dengan `setLocation`. UI menggunakan conditional rendering `location && (...)`.

`LocationObject.coords` bertipe `LocationObjectCoords`. `latitude` dan
`longitude` adalah angka; `accuracy` adalah `number | null` dalam meter.
Koordinat diformat enam angka desimal. Jika akurasi bernilai `null`, UI
menampilkan "tidak tersedia", bukan angka akurasi yang dikarang.

Saat checkout, koordinat dan akurasi ditambahkan ke teks Alert hanya jika state
lokasi berisi nilai. Jika lokasi belum diambil, checkout tetap menampilkan pesan
pesanan yang sama seperti sebelumnya. `clearCart()` dan navigasi tidak
bergantung pada izin lokasi.

### Penanganan izin dan error lokasi

- Izin ditolak: tampilkan Alert dan hentikan pengambilan posisi; aplikasi tidak
  keluar/crash dan pesanan masih dapat dilanjutkan tanpa lokasi.
- GPS mati, posisi gagal, atau permintaan gagal: tangkap error pengambilan posisi
  dan tampilkan Alert "Lokasi tidak tersedia".
- Belum meminta lokasi: state `null`, bagian informasi lokasi tidak dirender.
- Izin lokasi hanya diminta saat pengguna menekan tombol, bukan otomatis saat
  halaman dibuka.

### API dan izin

`expo-location` SDK 58 direkomendasikan pada versi `~58.0.24` dan dokumentasinya
menandai dukungan Android, iOS, Web, serta Expo Go. Plugin
`expo-location` sudah ada di `app.json` dengan teks izin berbahasa Indonesia.
Tidak ada folder native `ios/` atau `android/` yang dibuat atau diedit.

## 5. Fitur umpan balik haptic

### PSD

| Bagian | Uraian |
|---|---|
| **FITUR** | Getaran singkat untuk penambahan item dan konfirmasi checkout. |
| **TUJUAN** | Memberi konfirmasi sentuhan tanpa menambah langkah visual. |
| **INPUT** | Pengguna menekan tombol tambah menu atau checkout. |
| **PROSES** | Selesaikan aksi keranjang, lalu panggil fungsi `expo-haptics`. |
| **OUTPUT** | Impact ringan setelah tambah item; notifikasi sukses saat checkout. |
| **BATASAN** | Getaran bergantung pada perangkat, pengaturan, browser, dan hardware. |

### Urutan logika

```text
Beranda / detail menu
        |
   addToCart(item)
        |
 impactAsync(Light) --> jika gagal, catat warning; item tetap masuk keranjang

Tombol checkout
        |
notificationAsync(Success)
        |
Alert pesanan --> clearCart() --> kembali ke beranda
```

Pada beranda (`index.tsx`) dan detail menu (`menu/[id].tsx`), state keranjang
diperbarui lebih dahulu. Setelah itu aplikasi memanggil
`Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)`. Pada checkout,
aplikasi memanggil
`Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)`.
Kegagalan promise haptic ditangani dengan `catch` dan dicatat melalui
`console.warn`; kegagalan getaran tidak membatalkan tambah item ataupun checkout.

Dokumentasi SDK 58 menyatakan `impactAsync(style)` dan `notificationAsync(type)`
masing-masing mengembalikan `Promise<void>`. Tipe yang digunakan adalah enum
`ImpactFeedbackStyle` dan `NotificationFeedbackType`. Halaman Haptics mendukung
Android, iOS, dan Web; di Web, hasil getaran bergantung pada dukungan Web
Vibration API, izin browser, serta hardware. Karena Web didukung oleh library,
tidak diperlukan guard `Platform` khusus. Expo Go SDK 58 juga memasukkan
`expo-haptics` dalam dependensi aplikasinya.

## 6. Hasil pengujian

Pemeriksaan statis dilakukan pada folder `DEMO/modul5/mangkoku`:

| Pemeriksaan | Hasil |
|---|---|
| `npx tsc --noEmit` | Lulus |
| `npx expo lint` | Lulus |
| `npx expo-doctor` | 20/20 pemeriksaan lulus setelah dependensi diselaraskan dengan SDK 58 |

Pengujian berikut memerlukan perangkat/Expo Go dan perlu dilakukan saat demo:

- [ ] Kondisi awal: halaman keranjang tidak menampilkan lokasi.
- [ ] Berikan izin: lokasi dan akurasi tampil setelah proses berhasil.
- [ ] Tolak izin: Alert penolakan tampil; checkout tetap bisa dilakukan.
- [ ] Matikan layanan lokasi: Alert error tampil; aplikasi tetap dapat digunakan.
- [ ] Checkout tanpa lokasi: pesanan berhasil diproses.
- [ ] Checkout dengan lokasi: pesan pesanan menyertakan latitude, longitude,
  dan akurasi.
- [ ] Tambah menu dari beranda dan detail: jumlah keranjang bertambah dan
  perangkat memberi feedback haptic bila tersedia.
- [ ] Checkout: feedback sukses diberikan bila perangkat mendukung haptic.
- [ ] Web: alur pesanan tetap berjalan; getaran dapat tidak terasa jika browser
  atau perangkat tidak mendukung Web Vibration API.

### Menjalankan di Expo Go

Dari folder proyek:

```powershell
npx expo start --go
```

Buka QR code dengan Expo Go. Untuk mengulang pengujian izin yang sudah pernah
dipilih, ubah izin lokasi aplikasi dari pengaturan perangkat atau gunakan
instalasi/simulator yang bersih. Pengujian getaran harus menggunakan perangkat
yang memiliki hardware haptic; emulator atau browser desktop bisa tidak memberi
getaran.

## 7. Placeholder dokumentasi demo

[SCREENSHOT: layar login sebelum autentikasi]

[SCREENSHOT: beranda dan daftar menu setelah login]

[SCREENSHOT: keranjang sebelum lokasi diambil]

[SCREENSHOT: dialog izin lokasi]

[SCREENSHOT: keranjang dengan koordinat dan akurasi]

[SCREENSHOT: Alert checkout dengan dan tanpa koordinat]

[SCREENSHOT: tambah menu dan indikator haptic pada perangkat]

## 8. Referensi API

- [Expo SDK 58 - Location](https://docs.expo.dev/versions/v58.0.0/sdk/location.md):
  izin foreground, pengambilan posisi, tipe `LocationObject`, dan plugin
  konfigurasi.
- [Expo SDK 58 - Haptics](https://docs.expo.dev/versions/v58.0.0/sdk/haptics.md):
  jenis feedback, promise, dan dukungan platform.
- [Manifest Expo Go pada SDK 58](https://github.com/expo/expo/blob/sdk-58/apps/expo-go/package.json):
  daftar dependensi native Expo Go termasuk `expo-haptics`.
