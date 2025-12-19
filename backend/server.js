// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const productsRouter = require('./routes/products');
const salesRouter = require('./routes/sales');

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/products', productsRouter);
app.use('/api/sales', salesRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SAVi backend escuchando en puerto ${PORT}`);
});


const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
