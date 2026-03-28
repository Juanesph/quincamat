const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET historial de optimizaciones (todas)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT o.*, p.nombre as proyecto_nombre, c.nombre as cliente_nombre
      FROM optimizaciones o
      LEFT JOIN proyectos p ON o.proyecto_id = p.id
      LEFT JOIN clientes c ON p.cliente_id = c.id
      ORDER BY o.created_at DESC
      LIMIT 100
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET optimizaciones de un proyecto
router.get('/proyecto/:proyectoId', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM optimizaciones WHERE proyecto_id = $1 ORDER BY created_at DESC',
      [req.params.proyectoId]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST guardar resultado de optimización
router.post('/', async (req, res) => {
  const { proyecto_id, total_placas, total_tapacanto_metros, resultado_json } = req.body;
  if (!proyecto_id) return res.status(400).json({ error: 'proyecto_id es requerido' });
  try {
    const { rows } = await pool.query(
      `INSERT INTO optimizaciones (proyecto_id, total_placas, total_tapacanto_metros, resultado_json)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [proyecto_id, total_placas, total_tapacanto_metros, JSON.stringify(resultado_json)]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE optimización
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM optimizaciones WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Optimización no encontrada' });
    res.json({ message: 'Optimización eliminada' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
