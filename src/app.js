const path = require('path');
const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/request-logger');
const productsRouter = require('./routes/products.routes');

const app = express();

app.use(express.json());
app.use(cors());
app.use(requestLogger);
app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/products', productsRouter);
app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) {
    return next(error);
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Body JSON tidak valid' });
  }
  return res.status(500).json({ message: 'Terjadi kesalahan pada server' });
});

module.exports = app;
