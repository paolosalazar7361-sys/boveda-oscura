// =============================================
// RUTAS: /api/usuarios
// =============================================
const express = require('express');
const router  = express.Router();
const { getPool, sql } = require('../database');

// POST /api/usuarios/registro — Registrar usuario
router.post('/registro', async (req, res, next) => {
    try {
        const { nombre, apellido, email, password, rol } = req.body;

        if (!nombre || !apellido || !email || !password)
            return res.status(400).json({ exito: false, mensaje: 'Todos los campos son obligatorios' });

        const pool = getPool();

        // Verificar email único
        const existe = await pool.request()
            .input('email', sql.VarChar(150), email)
            .query('SELECT id FROM usuarios WHERE email = @email');

        if (existe.recordset.length > 0)
            return res.status(409).json({ exito: false, mensaje: 'El email ya está registrado' });

        // ⚠️ En producción usa bcrypt para hashear la contraseña
        const result = await pool.request()
            .input('nombre',   sql.VarChar(100), nombre)
            .input('apellido', sql.VarChar(100), apellido)
            .input('email',    sql.VarChar(150), email)
            .input('password', sql.VarChar(255), password)
            .input('rol',      sql.VarChar(50),  rol || 'Lector')
            .query(`
                INSERT INTO usuarios (nombre, apellido, email, password, rol)
                OUTPUT INSERTED.id, INSERTED.nombre, INSERTED.apellido, INSERTED.email, INSERTED.rol
                VALUES (@nombre, @apellido, @email, @password, @rol)
            `);

        res.status(201).json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// POST /api/usuarios/login — Iniciar sesión
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ exito: false, mensaje: 'Email y contraseña son obligatorios' });

        const pool   = getPool();
        const result = await pool.request()
            .input('email',    sql.VarChar(150), email)
            .input('password', sql.VarChar(255), password)
            .query(`
                SELECT id, nombre, apellido, email, rol
                FROM usuarios
                WHERE email = @email AND password = @password AND activo = 1
            `);

        if (result.recordset.length === 0)
            return res.status(401).json({ exito: false, mensaje: 'Credenciales incorrectas' });

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// GET /api/usuarios — Listar todos los usuarios (solo admin)
router.get('/', async (req, res, next) => {
    try {
        const pool   = getPool();
        const result = await pool.request()
            .query('SELECT id, nombre, apellido, email, rol, activo, fecha_registro FROM usuarios ORDER BY id');
        res.json({ exito: true, datos: result.recordset });
    } catch (err) {
        next(err);
    }
});

// GET /api/usuarios/:id — Obtener usuario por ID
router.get('/:id', async (req, res, next) => {
    try {
        const pool   = getPool();
        const result = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id, nombre, apellido, email, rol, activo, fecha_registro FROM usuarios WHERE id = @id');

        if (result.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// PUT /api/usuarios/:id — Actualizar usuario
router.put('/:id', async (req, res, next) => {
    try {
        const { nombre, apellido, email, rol, activo } = req.body;
        const pool = getPool();

        const existe = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id FROM usuarios WHERE id = @id');

        if (existe.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });

        const result = await pool.request()
            .input('id',       sql.Int,          req.params.id)
            .input('nombre',   sql.VarChar(100), nombre)
            .input('apellido', sql.VarChar(100), apellido)
            .input('email',    sql.VarChar(150), email)
            .input('rol',      sql.VarChar(50),  rol)
            .input('activo',   sql.Bit,          activo)
            .query(`
                UPDATE usuarios
                SET nombre = @nombre, apellido = @apellido,
                    email  = @email,  rol = @rol, activo = @activo
                OUTPUT INSERTED.id, INSERTED.nombre, INSERTED.apellido,
                       INSERTED.email, INSERTED.rol, INSERTED.activo
                WHERE id = @id
            `);

        res.json({ exito: true, datos: result.recordset[0] });
    } catch (err) {
        next(err);
    }
});

// DELETE /api/usuarios/:id — Eliminar usuario
router.delete('/:id', async (req, res, next) => {
    try {
        const pool = getPool();

        const existe = await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('SELECT id FROM usuarios WHERE id = @id');

        if (existe.recordset.length === 0)
            return res.status(404).json({ exito: false, mensaje: 'Usuario no encontrado' });

        await pool.request()
            .input('id', sql.Int, req.params.id)
            .query('DELETE FROM usuarios WHERE id = @id');

        res.json({ exito: true, mensaje: 'Usuario eliminado correctamente' });
    } catch (err) {
        next(err);
    }
});

module.exports = router;
