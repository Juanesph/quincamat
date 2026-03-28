const express = require('express');
const router = express.Router();
const { pool } = require('../db');

// GET todos los proyectos (con nombre de cliente)
router.get('/', async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT p.*, c.nombre as cliente_nombre
      FROM proyectos p
      LEFT JOIN clientes c ON p.cliente_id = c.id
      ORDER BY p.created_at DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET proyecto por ID con sus piezas
router.get('/:id', async (req, res) => {
  try {
    const { rows: proyectos } = await pool.query(`
      SELECT p.*, c.nombre as cliente_nombre
      FROM proyectos p
      LEFT JOIN clientes c ON p.cliente_id = c.id
      WHERE p.id = $1
    `, [req.params.id]);

    if (!proyectos.length) return res.status(404).json({ error: 'Proyecto no encontrado' });

    const { rows: piezas } = await pool.query(
      'SELECT * FROM piezas WHERE proyecto_id = $1 ORDER BY created_at ASC',
      [req.params.id]
    );

    const { rows: optimizaciones } = await pool.query(
      'SELECT * FROM optimizaciones WHERE proyecto_id = $1 ORDER BY created_at DESC',
      [req.params.id]
    );

    res.json({ ...proyectos[0], piezas, optimizaciones });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST crear proyecto con piezas
router.post('/', async (req, res) => {
  const { nombre, descripcion, cliente_id, tipo_material, ancho_placa, alto_placa, kerf, tapacanto, piezas } = req.body;
  if (!nombre) return res.status(400).json({ error: 'El nombre del proyecto es requerido' });

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: proyectos } = await client.query(
      `INSERT INTO proyectos (nombre, descripcion, cliente_id, tipo_material, ancho_placa, alto_placa, kerf, tapacanto)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [nombre, descripcion, cliente_id || null, tipo_material, ancho_placa, alto_placa, kerf, tapacanto]
    );
    const proyecto = proyectos[0];

    if (piezas && piezas.length > 0) {
      for (const p of piezas) {
        await client.query(
          `INSERT INTO piezas (proyecto_id, ancho, alto, cantidad, veta, canto_sup, canto_inf, canto_izq, canto_der)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [proyecto.id, p.ancho, p.alto, p.cantidad, p.veta, p.canto_sup, p.canto_inf, p.canto_izq, p.canto_der]
        );
      }
    }

    await client.query('COMMIT');
    res.status(201).json(proyecto);
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// PUT actualizar estado del proyecto
router.put('/:id', async (req, res) => {
  const { nombre, descripcion, estado, tipo_material, ancho_placa, alto_placa, kerf, tapacanto, cliente_id } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE proyectos SET nombre=$1, descripcion=$2, estado=$3, tipo_material=$4,
       ancho_placa=$5, alto_placa=$6, kerf=$7, tapacanto=$8, cliente_id=$9, updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [nombre, descripcion, estado, tipo_material, ancho_placa, alto_placa, kerf, tapacanto, cliente_id || null, req.params.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE proyecto
router.delete('/:id', async (req, res) => {
  try {
    const { rowCount } = await pool.query('DELETE FROM proyectos WHERE id=$1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ error: 'Proyecto no encontrado' });
    res.json({ message: 'Proyecto eliminado correctamente' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
