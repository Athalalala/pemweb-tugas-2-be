# Backend Pemweb Tugas 2

REST API produk menggunakan Express, Prisma, dan SQLite.

## Menjalankan

```powershell
npm install
Copy-Item .env.example .env
npm run db:setup
npm test
npm start
```

API berjalan di `http://localhost:3000`. Database lokal dibuat di
`prisma/dev.db` dan tidak disimpan ke Git.

## Endpoint

| Method | URL | Body | Hasil |
| --- | --- | --- | --- |
| GET | `/products` | - | Semua produk (`200`) |
| POST | `/products` | `{"name":"Penggaris","price":3500}` | Produk baru (`201`) |
| PUT | `/products` | `{"id":1,"name":"Buku Tulis","price":18000}` | Produk diubah (`200`) |
| DELETE | `/products/:id` | - | Produk dihapus (`200`) |

Input tidak valid menghasilkan `400`; produk yang tidak ditemukan menghasilkan
`404`. Harga harus berupa bilangan bulat non-negatif. CORS aktif untuk
frontend yang dijalankan pada origin berbeda.
