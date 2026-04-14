// =============================================
// RUTAS: /api/reservas
// =============================================
const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../database');

// GET /api/reservas — Listar todas las reservas
router.get('/', async (req, res, next) => {
    try {
        const pool   = getPool();
        const result = await pool.request().query(`
            SELECT
                r.id,
                r.fecha_reserva,
                r.fecha_devolucion,
                r.estado,
                u.nombre + ' ' + u.apellido AS usuario,
                u.email,
                l.titulo  AS libro,
                l.autor
            FROM reservas r
            JOIN usuarios u ON u.id = r.usuario_id
            JOIN libros   l ON l.id = r.libro_id
            ORDER BY r.fecha_reserva DESC
        `);
        res.json({ exito: true, datos: result.recordset });
    } catch (err) {
        next(err);
    }
});

// POST /api/reservas — Crear reserva
router.post('/', async (req, res, next) => {
    try {
        const { usuario_id, libro_id } = req.body;

        if (!usuario_id || !libro_id)
            return res.status(400).json({ exito: false, mensaje: 'usuario_id y libro_id son obligatorios' });

        const pool = getPool();

        // Verificar disponibilidad
        const libro = await pool.request()
            .input('libro_id', sql.Int, libro_id)
            .query('SELECT disponible FROM libros WHERE id = @libro_id');

        if (libro.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Libro no encontrado' });

        if (!libro.recordset[0].disponible)
            return res.status(400).json({ exito: false, mensaje: 'El libro no está disponible' });

        // Crear reserva y marcar libro como no disponible
        const result = await pool.request()
            .input('usuario_id', sql.Int, usuario_id)
            .input('libro_id',   sql.Int, libro_id)
            .query(`
                INSERT INTO reservas (usuario_id, libro_id)
                OUTPUT INSERTED.*
                VALUES (@usuario_id, @libro_id);

                UPDATE libros SET disponible = 0 WHERE id = @libro_id;
            `);

        res.status(201).json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// PUT /api/reservas/:id/devolver — Devolver un libro
router.put('/:id/devolver', async (req, res, next) => {
    try {
        const pool = getPool();

        const reserva = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM reservas WHERE id = @id');

        if (reserva.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Reserva no encontrada' });

        if (reserva.recordset[0].estado === 'Devuelto')
            return res.status(400).json({ exito: false, mensaje: 'La reserva ya fue devuelta' });

        const libro_id = reserva.recordset[0].libro_id;

        const result = await pool.request()
            .input('id',       sql.Int,      req.params.id)
            .input('libro_id', sql.Int,      libro_id)
            .query(`
                UPDATE reservas
                SET estado = 'Devuelto', fecha_devolucion = GETDATE()
                OUTPUT INSERTED.*
                WHERE id = @id;

                UPDATE libros SET disponible = 1 WHERE id = @libro_id;
            `);

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/reservas/:id — Eliminar reserva
router.delete('/:id', async (req, res, next) => {
    try {
        const pool = getPool();

        const reserva = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT * FROM reservas WHERE id = @id');

        if (reserva.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Reserva no encontrada' });

        // Si la reserva estaba activa, liberar el libro
        if (reserva.recordset[0].estado === 'Activa') {
            await pool.request()
                .input('libro_id', sql.Int, reserva.recordset[0].libro_id)
                .query('UPDATE libros SET disponible = 1 WHERE id = @libro_id');
        }

        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM reservas WHERE id = @id');

        res.json({ exito: true, mensaje: 'Reserva eliminada correctamente' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
