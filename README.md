# Portal Pencarian E-Sertifikat (Nuxt 3 + Tailwind CSS)

Aplikasi pencarian e-sertifikat peserta berbasis **Nuxt 3**, **Tailwind CSS**, dan **Nuxt Server API** dengan dukungan integrasi **Google Drive API** (termasuk scan otomatis subfolder seperti `A-E`, `F-J`, `K-O`, `P-T`, `U-Z`) serta **Google Sheets API** dan **in-memory server cache**.

## Fitur Utama

- **Pencarian Nama Peserta:** Minimal 3 karakter, mendukung pencarian multi-kata (case-insensitive) dengan highlight kata yang cocok.
- **Filter Kegiatan & Tahun:** Daftar filter dimuat otomatis dari data Google Drive / Google Sheets.
- **Tautan Lihat & Unduh Langsung:** Tombol buka file di Google Drive dan tautan unduh langsung.
- **Status Sertifikat Belum Tersedia:** Menampilkan kartu pemberitahuan khusus bila peserta tercatat di spreadsheet namun file sertifikat belum tersedia.
- **Server-Side Cache:** Mengurangi panggilan berulang ke Google API dengan TTL yang dapat dikonfigurasi (`CACHE_TTL_SECONDS`) serta endpoint `POST /api/cache/refresh`.
- **Mode Demo Otomatis:** Berjalan langsung dengan data contoh jika `GOOGLE_API_KEY` belum diisi di `.env`.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

## Menghubungkan ke Google Drive / Google Sheets

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Buat API Key di [Google Cloud Console](https://console.cloud.google.com/) dan aktifkan **Google Drive API** dan/atau **Google Sheets API**.
3. Pastikan folder Google Drive / Google Sheet dibagikan secara publik (*Anyone with the link can view*).
4. Isi `.env`:

### Opsi A: Satu Folder Google Drive (dengan Subfolder Otomatis)

```env
GOOGLE_API_KEY=your_api_key_here
GOOGLE_DRIVE_FOLDER_ID=1Knnan0fCb02Fx9Q8amh7M9L7cm272DI3
GOOGLE_DRIVE_FOLDER_NAME=Sertifikat
GOOGLE_DRIVE_FOLDER_YEAR=
```

Struktur subfolder di dalam folder `Sertifikat` otomatis dikenali sebagai filter **Kegiatan**, **Tahun**, dan **Folder A-Z**, misalnya:
- `Sertifikat/2026/Webinar Nasional AI/Budi Santoso.pdf`
- `Sertifikat/Webinar Nasional AI 2026/A-E/Budi Santoso.pdf`
- `Sertifikat/Workshop Pelayanan Publik 2025/Siti Aminah.pdf`

### Opsi B: Banyak Folder Google Drive (Multi Kegiatan / Tahun)

```env
GOOGLE_API_KEY=your_api_key_here
GOOGLE_DRIVE_FOLDERS=[{"folderId":"1Knnan0fCb02Fx9Q8amh7M9L7cm272DI3","kegiatan":"Sertifikat","tahun":""}]
```

### Opsi C: Google Sheets

Header baris pertama yang dikenali otomatis (urutan bebas): `Nama Peserta`, `Kegiatan`, `Tahun`, `Link Sertifikat` (atau `File ID`), `Status`.

```env
GOOGLE_API_KEY=your_api_key_here
GOOGLE_SHEET_ID=your_spreadsheet_id_here
GOOGLE_SHEET_RANGE=Sheet1!A:E
```

## Endpoint Server API

- `GET /api/filters` — Daftar kegiatan, daftar tahun, jumlah sertifikat terindeks, mode sumber data, dan waktu sinkronisasi terakhir.
- `GET /api/certificates?q=nama&kegiatan=...&tahun=...` — Pencarian sertifikat (wajib `q` minimal 3 karakter).
- `POST /api/cache/refresh` — Memaksa sinkronisasi ulang cache dari Google Drive / Sheets (kirim header `x-refresh-token` jika `CACHE_REFRESH_TOKEN` diatur).

## Deploy ke Vercel

Proyek ini sudah otomatis mendukung **Vercel Serverless Functions** (deteksi preset Nitro otomatis) dan Edge CDN caching (`s-maxage` + `stale-while-revalidate`).

1. Buka [Vercel Dashboard](https://vercel.com/new) dan impor repository GitHub `pujisubarkah/sertifikat`.
2. Framework Preset otomatis terdeteksi sebagai **Nuxt.js** (Build Command: `npm run build`).
3. Tambahkan **Environment Variables** berikut sebelum klik **Deploy**:
   - `GOOGLE_API_KEY` — API Key Google Cloud Anda (Google Drive API aktif)
   - `GOOGLE_DRIVE_FOLDER_ID` — `1Knnan0fCb02Fx9Q8amh7M9L7cm272DI3`
   - `GOOGLE_DRIVE_FOLDER_NAME` — `Sertifikat`
   - `GOOGLE_DRIVE_FOLDER_YEAR` — *(kosongkan agar otomatis baca dari nama subfolder tahun/kegiatan)*
   - `CACHE_TTL_SECONDS` — `300` *(opsional)*
4. Klik **Deploy**.
