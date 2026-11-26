const { test, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const animals = require('../animals');

beforeEach(() => animals.reset());

const valid = {
  name: 'Kukang Sumatra',
  scientific_name: 'Nycticebus coucang',
  class: 'Mamalia',
  diet: 'Omnivora',
  habitat: 'Hutan hujan tropis',
  conservation_status: 'EN',
};

test('list: pagination dan meta', () => {
  const r = animals.list({ limit: 5, page: 2 });
  assert.equal(r.data.length, 5);
  assert.equal(r.meta.page, 2);
  assert.equal(r.meta.total, 17);
  assert.equal(r.meta.total_pages, 4);
});

test('list: filter class, diet, status (case-insensitive)', () => {
  assert.ok(animals.list({ class: 'aves' }).data.every((a) => a.class === 'Aves'));
  assert.ok(animals.list({ diet: 'HERBIVORA' }).data.every((a) => a.diet === 'Herbivora'));
  assert.equal(animals.list({ status: 'cr' }).meta.total, 4);
});

test('list: search dan sort', () => {
  assert.equal(animals.list({ search: 'harimau' }).data[0].name, 'Harimau Sumatra');
  const names = animals.list({ sort: 'name', limit: 100 }).data.map((a) => a.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, 'id')));
  assert.equal(animals.list({ sort: 'lifespan_years', order: 'desc' }).data[0].name, 'Paus Biru');
});

test('create: sukses dan id bertambah', () => {
  const { animal } = animals.create(valid);
  assert.equal(animal.id, 18);
  assert.equal(animals.getById(18).name, 'Kukang Sumatra');
});

test('create: validasi gagal', () => {
  const r = animals.create({ name: '', class: 'Naga', diet: 'Omnivora' });
  assert.ok(r.errors.length >= 3);
  assert.equal(animals.list().meta.total, 17);
});

test('create: field id dari body diabaikan', () => {
  const { animal } = animals.create({ ...valid, id: 1 });
  assert.equal(animal.id, 18);
});

test('update: PUT wajib lengkap, PATCH boleh sebagian', () => {
  assert.ok(animals.update(1, { name: 'Baru' }, false).errors);
  assert.equal(animals.update(1, { name: 'Baru' }, true).animal.name, 'Baru');
  assert.ok(animals.update(999, { name: 'X' }, true).notFound);
});

test('remove', () => {
  assert.equal(animals.remove(1).name, 'Harimau Sumatra');
  assert.equal(animals.getById(1), undefined);
  assert.equal(animals.remove(1), null);
});

test('stats', () => {
  const s = animals.stats();
  assert.equal(s.total, 17);
  assert.equal(s.by_class.Mamalia, 11);
});
