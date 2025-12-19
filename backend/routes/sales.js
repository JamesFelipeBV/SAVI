// routes/sales.js
const express = require('express');
const router = express.Router();
const pool = require('../db');

// GET: ver ventas con join del detalle
router.get('/', async (req, res) => {
  try {
    const [ventas] = await pool.query('SELECT * FROM ventas ORDER BY id DESC');
    const [detalles] = await pool.query(`
      SELECT vd.*, p.nombre 
      FROM ventas_detalle vd 
      JOIN productos p ON p.id = vd.producto_id
      ORDER BY vd.venta_id DESC, vd.id ASC
    `);
    res.json({ ventas, detalles });
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener ventas' });
  }
});

// POST: registrar una venta (permite múltiple productos)
router.post('/', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    const { items, fecha } = req.body;
    // items: [{ producto_id, cantidad }]
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items de venta requeridos' });
    }

    await conn.beginTransaction();

    // obtener precios actuales y validar stock
    let total = 0;
    for (const it of items) {
      const [rows] = await conn.query('SELECT precio, cantidad FROM productos WHERE id = ?', [it.producto_id]);
      if (rows.length === 0) throw new Error(`Producto ${it.producto_id} no existe`);
      const { precio, cantidad } = rows[0];
      if (cantidad < it.cantidad) throw new Error(`Stock insuficiente para producto ${it.producto_id}`);
      total += Number(precio) * Number(it.cantidad);
    }

    const [ventaRes] = await conn.query(
      'INSERT INTO ventas (fecha, total) VALUES (?, ?)',
      [fecha || new Date(), total]
    );
    const ventaId = ventaRes.insertId;

    // registrar detalle y descontar stock
    for (const it of items) {
      const [[p]] = await Promise.all([
        conn.query('SELECT precio FROM productos WHERE id = ?', [it.producto_id])
      ]);
      const precioUnit = p[0].precio;
      const subtotal = Number(precioUnit) * Number(it.cantidad);

      await conn.query(
        'INSERT INTO ventas_detalle (venta_id, producto_id, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)',
        [ventaId, it.producto_id, it.cantidad, precioUnit, subtotal]
      );

      await conn.query(
        'UPDATE productos SET cantidad = cantidad - ? WHERE id = ?',
        [it.cantidad, it.producto_id]
      );
    }

    await conn.commit();
    res.status(201).json({ id: ventaId, total });
  } catch (err) {
    await conn.rollback();
    res.status(400).json({ error: err.message || 'Error al registrar venta' });
  } finally {
    conn.release();
  }
});

module.exports = router;
