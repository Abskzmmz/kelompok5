// Logika data hewan: query, validasi, dan operasi CRUD.
// Dipisah dari app.js supaya mudah dites tanpa menjalankan server.

const seed = require('./data/animals.json');

const CLASSES = ['Mamalia', 'Aves', 'Reptil', 'Amfibi', 'Pisces', 'Insekta'];
const DIETS = ['Karnivora', 'Herbivora', 'Omnivora'];
// Kode status konservasi IUCN
const STATUSES = ['EX', 'EW', 'CR', 'EN', 'VU', 'NT', 'LC', 'DD', 'NE'];
const SORTABLE = ['id', 'name', 'lifespan_years'];

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isPositiveNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0;

// Aturan tiap field: wajib/tidak, cara cek, dan pesan error
const FIELDS = {
  name: { required: true, ok: isText, msg: 'name harus berupa teks yang tidak kosong' },
  scientific_name: { required: true, ok: isText, msg: 'scientific_name harus berupa teks yang tidak kosong' },
  class: { required: true, ok: (v) => CLASSES.includes(v), msg: `class harus salah satu dari: ${CLASSES.join(', ')}` },
  diet: { required: true, ok: (v) => DIETS.includes(v), msg: `diet harus salah satu dari: ${DIETS.join(', ')}` },
  habitat: { required: true, ok: isText, msg: 'habitat harus berupa teks yang tidak kosong' },
  conservation_status: { required: true, ok: (v) => STATUSES.includes(v), msg: `conservation_status harus salah satu dari: ${STATUSES.join(', ')}` },
  region: { required: false, ok: isText, msg: 'region harus berupa teks yang tidak kosong' },
  lifespan_years: { required: false, ok: isPositiveNumber, msg: 'lifespan_years harus berupa angka positif' },
  description: { required: false, ok: isText, msg: 'description harus berupa teks yang tidak kosong' },
};

let animals = [];
let nextId = 1;

function reset() {
  animals = seed.map((a) => ({ ...a }));
  nextId = Math.max(0, ...animals.map((a) => a.id)) + 1;
}
reset();

function validate(body, partial = false) {
  const errors = [];
  const data = body && typeof body === 'object' ? body : {};
  for (const [field, rule] of Object.entries(FIELDS)) {
    if (data[field] === undefined) {
      if (rule.required && !partial) errors.push(`${field} wajib diisi`);
    } else if (!rule.ok(data[field])) {
      errors.push(rule.msg);
    }
  }
  return errors;
}

// Ambil hanya field yang dikenal (id tidak boleh diubah lewat body)
function pick(body) {
  const out = {};
  for (const field of Object.keys(FIELDS)) {
    if (body[field] !== undefined) {
      out[field] = typeof body[field] === 'string' ? body[field].trim() : body[field];
    }
  }
  return out;
}

function list(query = {}) {
  const lower = (v) => String(v).toLowerCase();
  let result = animals;

  if (query.search) {
    const q = lower(query.search);
    result = result.filter((a) =>
      [a.name, a.scientific_name, a.description].some((f) => lower(f).includes(q))
    );
  }
  if (query.class) result = result.filter((a) => lower(a.class) === lower(query.class));
  if (query.diet) result = result.filter((a) => lower(a.diet) === lower(query.diet));
  if (query.status) result = result.filter((a) => lower(a.conservation_status) === lower(query.status));
  if (query.habitat) result = result.filter((a) => lower(a.habitat).includes(lower(query.habitat)));

  const key = SORTABLE.includes(query.sort) ? query.sort : 'id';
  const dir = lower(query.order || 'asc') === 'desc' ? -1 : 1;
  result = [...result].sort((a, b) =>
    typeof a[key] === 'string' ? a[key].localeCompare(b[key], 'id') * dir : (a[key] - b[key]) * dir
  );

  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const total = result.length;
  return {
    data: result.slice((page - 1) * limit, page * limit),
    meta: { total, page, limit, total_pages: Math.max(1, Math.ceil(total / limit)) },
  };
}

const getById = (id) => animals.find((a) => a.id === id);
const random = () => animals[Math.floor(Math.random() * animals.length)];

function create(body) {
  const errors = validate(body);
  if (errors.length) return { errors };
  const animal = { id: nextId++, region: '', lifespan_years: null, description: '', ...pick(body) };
  animals.push(animal);
  return { animal };
}

// partial = true untuk PATCH (boleh kirim sebagian field), false untuk PUT
function update(id, body, partial = false) {
  const index = animals.findIndex((a) => a.id === id);
  if (index === -1) return { notFound: true };
  const errors = validate(body, partial);
  if (errors.length) return { errors };
  animals[index] = { ...animals[index], ...pick(body) };
  return { animal: animals[index] };
}

function remove(id) {
  const index = animals.findIndex((a) => a.id === id);
  if (index === -1) return null;
  return animals.splice(index, 1)[0];
}

function stats() {
  const countBy = (key) =>
    animals.reduce((acc, a) => ((acc[a[key]] = (acc[a[key]] || 0) + 1), acc), {});
  return {
    total: animals.length,
    by_class: countBy('class'),
    by_diet: countBy('diet'),
    by_conservation_status: countBy('conservation_status'),
  };
}

module.exports = { list, getById, random, create, update, remove, stats, reset, validate };
