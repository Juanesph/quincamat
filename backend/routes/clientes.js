const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET todos los clientes
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM clientes ORDER BY nombre ASC'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET cliente por ID
router.get('/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM clientes WHERE id = $1', [req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST crear cliente
router.post('/', async (req, res) => {
  const { nombre, telefono, email, direccion, notas } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El nombre es requerido' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO clientes (nombre, telefono, email, direccion, notas)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [nombre, telefono, email, direccion, notas]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT actualizar cliente
router.put('/:id', async (req, res) => {
  const { nombre, telefono, email, direccion, notas } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE clientes SET nombre=$1, telefono=$2, email=$3, direccion=$4, notas=$5, updated_at=NOW()
       WHERE id=$6 RETURNING *`,
      [nombre, telefono, email, direccion, notas, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE cliente
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM clientes WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Cliente no encontrado' });
    res.json({ message: 'Cliente eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
