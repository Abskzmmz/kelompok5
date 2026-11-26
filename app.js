const express = require('express');
const animals = require('./animals');

const app = express();
app.use(express.json());

// CORS sederhana supaya API bisa dipanggil dari frontend di domain lain
app.use((req, res, next) => {
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const fail = (res, status, message, details) =>
  res.status(status).json({ error: { message, ...(details ? { details } : {}) } });

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    fail(res, 400, 'id harus berupa angka bulat positif');
    return null;
  }
  return id;
}

// --- Info & health check ---
app.get('/', (req, res) => {
  res.json({
    name: 'Animal API',
    description: 'REST API data hewan (nama, klasifikasi, habitat, status konservasi)',
    version: '1.0.0',
    endpoints: {
      'GET /api/animals': 'Daftar hewan (search, class, diet, status, habitat, sort, order, page, limit)',
      'GET /api/animals/random': 'Satu hewan acak',
      'GET /api/animals/:id': 'Detail satu hewan',
      'POST /api/animals': 'Tambah hewan',
      'PUT /api/animals/:id': 'Ubah hewan (semua field wajib)',
      'PATCH /api/animals/:id': 'Ubah sebagian field',
      'DELETE /api/animals/:id': 'Hapus hewan',
      'GET /api/stats': 'Statistik jumlah hewan',
    },
  });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// --- Animals ---
app.get('/api/animals', (req, res) => res.json(animals.list(req.query)));

// Harus di atas /:id supaya "random" tidak dianggap id
app.get('/api/animals/random', (req, res) => res.json({ data: animals.random() }));

app.get('/api/stats', (req, res) => res.json({ data: animals.stats() }));

app.get('/api/animals/:id', (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const animal = animals.getById(id);
  if (!animal) return fail(res, 404, `Hewan dengan id ${id} tidak ditemukan`);
  res.json({ data: animal });
});

app.post('/api/animals', (req, res) => {
  const result = animals.create(req.body);
  if (result.errors) return fail(res, 400, 'Data tidak valid', result.errors);
  res.status(201).location(`/api/animals/${result.animal.id}`).json({ data: result.animal });
});

const updateHandler = (partial) => (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const result = animals.update(id, req.body, partial);
  if (result.notFound) return fail(res, 404, `Hewan dengan id ${id} tidak ditemukan`);
  if (result.errors) return fail(res, 400, 'Data tidak valid', result.errors);
  res.json({ data: result.animal });
};
app.put('/api/animals/:id', updateHandler(false));
app.patch('/api/animals/:id', updateHandler(true));

app.delete('/api/animals/:id', (req, res) => {
  const id = parseId(req, res);
  if (id === null) return;
  const deleted = animals.remove(id);
  if (!deleted) return fail(res, 404, `Hewan dengan id ${id} tidak ditemukan`);
  res.json({ message: 'Hewan berhasil dihapus', data: deleted });
});

// --- 404 & error handler ---
app.use((req, res) => fail(res, 404, `Route ${req.method} ${req.path} tidak ditemukan`));

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return fail(res, 400, 'Format JSON tidak valid');
  console.error(error);
  fail(res, 500, 'Terjadi kesalahan pada server');
});

// Jalan lokal / Render / Railway: listen langsung.
// Di Vercel: app di-export dan dijalankan oleh Vercel.
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Animal API berjalan di http://localhost:${PORT}`));
}

module.exports = app;
