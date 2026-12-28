const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');
const app = require('../src/app');
const prisma = require('../src/lib/prisma');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await prisma.$disconnect();
});

test('product endpoints support CRUD and reject invalid input', async () => {
  const listResponse = await fetch(`${baseUrl}/products`);
  assert.equal(listResponse.status, 200);
  assert.ok(Array.isArray(await listResponse.json()));

  const invalidResponse = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: '', price: -1 }),
  });
  assert.equal(invalidResponse.status, 400);

  const createResponse = await fetch(`${baseUrl}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Produk Tes', price: 1000 }),
  });
  assert.equal(createResponse.status, 201);
  const created = await createResponse.json();

  try {
    const updateResponse = await fetch(`${baseUrl}/products`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: created.id, name: 'Produk Diubah', price: 2000 }),
    });
    assert.equal(updateResponse.status, 200);
    assert.deepEqual(await updateResponse.json(), {
      id: created.id,
      name: 'Produk Diubah',
      price: 2000,
    });

    const missingUpdateResponse = await fetch(`${baseUrl}/products`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: 999999999, name: 'Tidak Ada', price: 1000 }),
    });
    assert.equal(missingUpdateResponse.status, 404);

    const deleteResponse = await fetch(`${baseUrl}/products/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteResponse.status, 200);

    const missingDeleteResponse = await fetch(`${baseUrl}/products/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(missingDeleteResponse.status, 404);
  } finally {
    await prisma.product.deleteMany({ where: { id: created.id } });
  }
});
