# NexaKey Store

Web toko API key. Pembeli register, pilih paket, bayar, API key langsung
dibuat di xrouter atas nama pembeli dan tampil sekali di halaman. Model
yang didapat: `deepseek-v4-1-flash` dan `mimo-v2-6-flash`, base URL
`https://rttjegg.abc-tunnel.us/v1`.

Stack: Next.js (App Router, TypeScript), deploy di Vercel, auth + database
di Supabase. Dependency hanya `@supabase/supabase-js` di luar Next.js.

## Halaman

- `/` Landing page
- `/models` Dua model, context window, kemampuan
- `/uptime` Status gateway (cek server-side, tanpa secret)
- `/price` Paket dan tombol beli (wajib login)
- `/register`, `/login` Akun pembeli
- `/dashboard` Daftar API key milik user (masked)

## Mode dummy (preview)

Kalau `PAYMENT_MODE=dummy` dan env Supabase kosong, web jalan penuh untuk
preview lokal:

- Register/login pakai akun dummy in-memory di server (password di-hash,
  data hilang saat server restart). Ditandai jelas di header.
- Tombol bayar mensimulasikan pembayaran lunas, lalu trigger fulfillment
  seperti webhook gateway valid.
- Kalau `XROUTER_MASTER_KEY` juga kosong, key yang dibuat adalah
  **key simulasi dummy** (`sk-dummy-...`) dan UI menandainya. Isi master
  key asli dan key beneran yang dibuat, kode tidak berubah.

## Alur beli

1. User register/login (Supabase Auth email + password di production).
2. User pilih paket di `/price`, browser memanggil `POST /api/checkout`.
3. Server memastikan user login, pembayaran valid (dummy: simulasi),
   lalu fulfillment di `lib/fulfill.ts` membuat key di xrouter:
   `POST {XROUTER_BASE_URL}/api/keys`, header
   `Authorization: Bearer {XROUTER_MASTER_KEY}`, `allowedModels` persis
   `deepseek-v4-1-flash,mimo-v2-6-flash`, `tokenLimit` sesuai paket,
   `rpmLimit` 60, nama key `<username>-<paket>-<kode pendek>`
   (username dari email sebelum @).
4. Order dicatat ke `orders`, key dicatat ke `user_keys` (hanya nama, id,
   dan masked; nilai lengkap tidak disimpan).
5. Key lengkap tampil sekali ke pembeli; setelah itu dashboard hanya
   menampilkan masked-nya.

Master key xrouter dan service role key Supabase hanya ada di server.

## Paket dan harga

Harga contoh di `lib/packages.ts` (10M token Rp10.000, 50M Rp40.000,
100M Rp70.000). Ubah di file itu saja.

## Jalan di komputer sendiri

```bash
npm install
cp .env.example .env.local   # untuk preview dummy, biarkan kosong selain PAYMENT_MODE
npm run dev
```

Buka http://localhost:3000, register akun dummy, lalu beli paket.

## Siapkan Supabase (production)

1. Buat project di https://supabase.com.
2. SQL Editor: jalankan `supabase/schema.sql` (tabel `profiles`,
   `orders`, `user_keys`).
3. Authentication -> Providers: pastikan Email aktif. Kalau konfirmasi
   email dinyalakan, user harus klik link di email sebelum bisa login.
4. Settings -> API: ambil Project URL, anon key, service role key.

## Deploy ke Vercel

1. Push folder ini ke GitHub, import di https://vercel.com.
2. Environment Variables:
   - `XROUTER_BASE_URL` = `https://rttjegg.abc-tunnel.us`
   - `XROUTER_MASTER_KEY` = API key xrouter berizin `manageApiKeys`
     (buat key khusus web ini, jangan pakai key yang dibagikan)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
     `SUPABASE_SERVICE_ROLE_KEY`
   - `PAYMENT_MODE` = `dummy` (selama gateway asli belum tersambung)
3. Deploy.

## Ganti dummy ke payment gateway asli

1. `POST /api/checkout` membuat order `pending` di Supabase, membuat
   transaksi di gateway (Tripay/Midtrans/Xendit), mengembalikan link/QR.
   Key belum dibuat.
2. Gateway webhook ke route baru `POST /api/webhook` saat lunas.
3. Verifikasi signature webhook, cocokkan nominal + order id, ubah
   status jadi `paid`, lalu panggil `fulfillPaidOrder` yang sama seperti
   mode dummy.
4. Idempotent: cek dulu order sudah punya `xrouter_key_name` atau belum;
   webhook bisa terkirim lebih dari sekali, jangan buat key kedua.
5. Set `PAYMENT_MODE` ke nama gateway supaya checkout dummy mati.
   Auth dummy juga otomatis mati begitu env Supabase terisi.

## Struktur file

```
app/
  layout.tsx              Kerangka + header navigasi
  page.tsx                Landing page
  models/page.tsx         Halaman Models
  uptime/page.tsx         Halaman Uptime (cek gateway)
  price/page.tsx          Halaman Price + beli
  login|register/page.tsx Form auth
  dashboard/page.tsx      Akun + daftar key user
  api/auth/*/route.ts     Register, login, logout
  api/checkout/route.ts   Checkout dummy (wajib login)
components/               Header, AuthForm, BuyPackages, LogoutButton
lib/
  auth.ts                 Supabase Auth + auth dummy preview
  fulfill.ts              Trigger pembayaran valid -> buat key
  xrouter.ts              POST /api/keys (+ simulasi dummy)
  store.ts                Catat order + user_keys
  supabase.ts             Client admin Supabase
  packages.ts             Paket dan harga
supabase/schema.sql       profiles, orders, user_keys
```
