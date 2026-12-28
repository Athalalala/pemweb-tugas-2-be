const { Prisma } = require('@prisma/client');
const prisma = require('../lib/prisma');

function parseId(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateProduct(body, includeId = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Body harus berupa object JSON';
  }

  if (includeId && parseId(body.id) === null) {
    return 'id harus berupa bilangan bulat positif';
  }

  if (typeof body.name !== 'string' || !body.name.trim()) {
    return 'name wajib diisi dengan benar';
  }

  if (!Number.isSafeInteger(body.price) || body.price < 0) {
    return 'price harus berupa bilangan bulat non-negatif';
  }

  return null;
}

function isRecordNotFound(error) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025';
}

async function getProducts(req, res) {
  const products = await prisma.product.findMany({ orderBy: { id: 'asc' } });
  return res.status(200).json(products);
}

async function getProductById(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'id harus berupa bilangan bulat positif' });
  }

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) {
    return res.status(404).json({ message: 'Produk tidak ditemukan' });
  }

  return res.status(200).json(product);
}

async function createProduct(req, res) {
  const validationError = validateProduct(req.body);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  const product = await prisma.product.create({
    data: { name: req.body.name.trim(), price: req.body.price },
  });
  return res.status(201).json(product);
}

async function updateProduct(req, res) {
  const validationError = validateProduct(req.body, true);
  if (validationError) {
    return res.status(400).json({ message: validationError });
  }

  try {
    const product = await prisma.product.update({
      where: { id: parseId(req.body.id) },
      data: { name: req.body.name.trim(), price: req.body.price },
    });
    return res.status(200).json(product);
  } catch (error) {
    if (isRecordNotFound(error)) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
    throw error;
  }
}

async function deleteProduct(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    return res.status(400).json({ message: 'id harus berupa bilangan bulat positif' });
  }

  try {
    const product = await prisma.product.delete({ where: { id } });
    return res.status(200).json({ message: 'Produk berhasil dihapus', product });
  } catch (error) {
    if (isRecordNotFound(error)) {
      return res.status(404).json({ message: 'Produk tidak ditemukan' });
    }
    throw error;
  }
}

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct };
