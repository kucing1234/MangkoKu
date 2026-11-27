# MangkoKu - Modul 4

Aplikasi MangkoKu kini memakai Supabase untuk autentikasi, sesi persisten, dan CRUD misi milik pengguna.

## Menyiapkan Supabase

1. Buat project di Supabase dan salin Project URL serta publishable/anon key.
2. Salin `.env.example` menjadi `.env`, lalu isi nilainya:

   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-public-anon-key
   ```

   Jangan masukkan `service_role` key ke aplikasi. Variabel `EXPO_PUBLIC_*` tertanam di bundle aplikasi dan bukan tempat untuk menyimpan secret.
3. Jalankan isi [`sql/missions_rls.sql`](./sql/missions_rls.sql) di Supabase SQL Editor.
4. Aktifkan provider Email di Authentication > Providers. Jika konfirmasi email aktif, verifikasi email setelah mendaftar.

## Menjalankan aplikasi

```bash
npm install
npx expo start
```

Token sesi pada Android dan iOS disimpan melalui `expo-secure-store`. Untuk target web, adapter menggunakan `localStorage` karena SecureStore tidak tersedia di browser.

## Fitur Modul 4

- Daftar dan masuk dengan email/password Supabase.
- Pemulihan sesi saat aplikasi dibuka kembali dan sinkronisasi perubahan status autentikasi.
- Rute aplikasi hanya dapat diakses setelah masuk.
- Buat, baca, ubah status, dan hapus misi dengan kebijakan RLS per pengguna.
