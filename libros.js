// =============================================
// RUTAS: /api/libros
// =============================================
const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../database');

// GET /api/libros — Listar todos los libros
router.get('/', async (req, res, next) => {
    try {
        const pool   = getPool();
        const result = await pool.request().query('SELECT * FROM libros ORDER BY id');
        res.json({ exito: true, datos: result.recordset });
    } catch (err) {
        next(err);
    }
});

// GET /api/libros/:id — Obtener un libro por ID
router.get('/:id', async (req, res, next) => {
    try {
        const pool   = getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM libros WHERE id = @id');

        if (result.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Libro no encontrado' });

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// POST /api/libros — Crear un libro
router.post('/', async (req, res, next) => {
    try {
        const { titulo, autor, genero, disponible, imagen_url } = req.body;

        if (!titulo || !autor)
            return res.status(400).json({ exito: false, mensaje: 'Título y autor son obligatorios' });

        const pool = getPool();
        const result = await pool.request()
            .input('titulo',     sql.VarChar(255), titulo)
            .input('autor',      sql.VarChar(255), autor)
            .input('genero',     sql.VarChar(100), genero    || 'Terror')
            .input('disponible', sql.Bit,          disponible !== undefined ? disponible : 1)
            .input('imagen_url', sql.Text,         imagen_url || null)
            .query(`
                INSERT INTO libros (titulo, autor, genero, disponible, imagen_url)
                OUTPUT INSERTED.*
                VALUES (@titulo, @autor, @genero, @disponible, @imagen_url)
            `);

        res.status(201).json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// PUT /api/libros/:id — Actualizar un libro
router.put('/:id', async (req, res, next) => {
    try {
        const { titulo, autor, genero, disponible, imagen_url } = req.body;
        const pool = getPool();

        const existe = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id FROM libros WHERE id = @id');

        if (existe.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Libro no encontrado' });

        const result = await pool.request()
            .input('id',         sql.Int,          req.params.id)
            .input('titulo',     sql.VarChar(255), titulo)
            .input('autor',      sql.VarChar(255), autor)
            .input('genero',     sql.VarChar(100), genero)
            .input('disponible', sql.Bit,          disponible)
            .input('imagen_url', sql.Text,         imagen_url || null)
            .query(`
                UPDATE libros
                SET titulo = @titulo, autor = @autor, genero = @genero,
                    disponible = @disponible, imagen_url = @imagen_url
                OUTPUT INSERTED.*
                WHERE id = @id
            `);

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/libros/:id — Eliminar un libro
router.delete('/:id', async (req, res, next) => {
    try {
        const pool = getPool();

        const existe = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id FROM libros WHERE id = @id');

        if (existe.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Libro no encontrado' });

        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM libros WHERE id = @id');

        res.json({ exito: true, mensaje: 'Libro eliminado correctamente' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
