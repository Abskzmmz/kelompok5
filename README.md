# 🐾 Animal API

REST API data hewan dibuat dengan **Node.js + Express**. Berisi 17 data hewan (nama, nama ilmiah, kelas, makanan, habitat, wilayah, status konservasi IUCN, usia hidup, deskripsi) dengan fitur pencarian, filter, sorting, pagination, dan CRUD lengkap.

> Data bersifat perkiraan untuk keperluan belajar. Verifikasi dulu ke sumber resmi (misalnya IUCN Red List) kalau dipakai untuk keperluan ilmiah.

## Menjalankan di komputer

Butuh Node.js versi 18 atau lebih baru.

```bash
npm install
npm start        # http://localhost:3000
npm test         # menjalankan unit test
```

## Endpoint

| Method | Path | Fungsi |
|--------|------|--------|
| GET | `/` | Info API |
| GET | `/health` | Cek server hidup |
| GET | `/api/animals` | Daftar hewan |
| GET | `/api/animals/random` | Satu hewan acak |
| GET | `/api/animals/:id` | Detail hewan |
| POST | `/api/animals` | Tambah hewan |
| PUT | `/api/animals/:id` | Ubah hewan (field wajib harus lengkap) |
| PATCH | `/api/animals/:id` | Ubah sebagian field |
| DELETE | `/api/animals/:id` | Hapus hewan |
| GET | `/api/stats` | Statistik jumlah hewan |

### Query parameter untuk `GET /api/animals`

| Parameter | Contoh | Keterangan |
|-----------|--------|------------|
| `search` | `?search=harimau` | Cari di nama, nama ilmiah, deskripsi |
| `class` | `?class=Mamalia` | Mamalia, Aves, Reptil, Amfibi, Pisces, Insekta |
| `diet` | `?diet=Herbivora` | Karnivora, Herbivora, Omnivora |
| `status` | `?status=CR` | Kode IUCN: EX, EW, CR, EN, VU, NT, LC, DD, NE |
| `habitat` | `?habitat=hutan` | Mengandung kata tersebut |
| `sort`, `order` | `?sort=name&order=desc` | sort: `id`, `name`, `lifespan_years` |
| `page`, `limit` | `?page=2&limit=5` | Default page 1, limit 10 (maks 100) |

Contoh gabungan: `/api/animals?class=Mamalia&status=CR&sort=name`

### Contoh body POST / PUT

```json
{
  "name": "Kukang Sumatra",
  "scientific_name": "Nycticebus coucang",
  "class": "Mamalia",
  "diet": "Omnivora",
  "habitat": "Hutan hujan tropis",
  "conservation_status": "EN",
  "region": "Pulau Sumatra, Indonesia",
  "lifespan_years": 20,
  "description": "Primata kecil aktif malam hari."
}
```

Field wajib: `name`, `scientific_name`, `class`, `diet`, `habitat`, `conservation_status`.

### Format respons

```json
// sukses (list)
{ "data": [ ... ], "meta": { "total": 17, "page": 1, "limit": 10, "total_pages": 2 } }
// error
{ "error": { "message": "Data tidak valid", "details": ["name wajib diisi"] } }
```

Contoh pakai curl:

```bash
curl http://localhost:3000/api/animals?class=Reptil
curl -X POST http://localhost:3000/api/animals -H "Content-Type: application/json" \
  -d '{"name":"Kukang","scientific_name":"Nycticebus coucang","class":"Mamalia","diet":"Omnivora","habitat":"Hutan","conservation_status":"EN"}'
```

## Deploy

### 1. Push ke GitHub (dibutuhkan semua opsi di bawah)

```bash
git init
git add .
git commit -m "Animal API"
git branch -M main
git remote add origin https://github.com/USERNAME/animal-api.git
git push -u origin main
```

### 2. Opsi A: Vercel (paling cepat)

Vercel mendeteksi Express otomatis, tanpa file konfigurasi tambahan.

1. Buka vercel.com, login dengan GitHub.
2. Klik **Add New → Project**, pilih repo `animal-api`.
3. Klik **Deploy**. Tunggu sekitar 1 menit, lalu kamu dapat URL seperti `https://animal-api-xxxx.vercel.app`.

Atau lewat CLI: `npm i -g vercel`, lalu jalankan `vercel` (dan `vercel --prod` untuk produksi).

### 3. Opsi B: Render / Railway

Buat **Web Service** dari repo GitHub, lalu isi:

- Build Command: `npm install`
- Start Command: `npm start`

Port dibaca otomatis dari environment variable `PORT`.

Cek ketentuan paket gratis masing-masing platform di situs resminya karena bisa berubah.

## ⚠️ Catatan penting: data tidak permanen

Data disimpan di memori. Artinya `POST`/`PUT`/`PATCH`/`DELETE` berjalan normal, tapi perubahan **hilang saat server restart atau redeploy**. Di Vercel (serverless), perubahan bahkan bisa tidak konsisten antar request. Endpoint `GET` tidak terpengaruh.

Kalau dosen meminta data yang tersimpan permanen, ganti isi `animals.js` agar membaca/menulis ke database (misalnya MongoDB Atlas, Supabase/PostgreSQL, atau Turso/SQLite). Struktur route di `app.js` tidak perlu diubah.

## Struktur project

```
animal-api/
├── app.js              # Express app & routes
├── animals.js          # Logika data, validasi, filter, CRUD
├── data/animals.json   # Data awal
├── test/animals.test.js
├── package.json
└── README.md
```
