// routes/products.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET: listar productos
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM productos ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener productos' });
  }
});

// POST: agregar producto
router.post('/', async (req, res) => {
  try {
    const { nombre, descripcion, precio, cantidad } = req.body;
    if (!nombre || precio == null || cantidad == null) {
      return res.status(400).json({ error: 'Campos requeridos: nombre, precio, cantidad' });
    }
    const [result] = await pool.query(
      'INSERT INTO productos (nombre, descripcion, precio, cantidad) VALUES (?, ?, ?, ?)',
      [nombre, descripcion || null, precio, cantidad]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Error al agregar producto' });
  }
});

// DELETE: eliminar producto por id
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM productos WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Producto no encontrado' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar producto' });
  }
});

module.exports = router;
