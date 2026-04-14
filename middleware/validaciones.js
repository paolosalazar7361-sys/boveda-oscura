// =============================================
// MIDDLEWARE: Logger y Manejo de Errores
// =============================================

/**
 * Registra en consola cada petición HTTP recibida.
 */
function logger(req, res, next) {
    const ahora  = new Date().toISOString();
    const metodo = req.method.padEnd(7);
    console.log(`[${ahora}]  ${metodo}  ${req.originalUrl}`);
    next();
}

/**
 * Manejador global de errores.
 * Se activa cuando se llama next(err) en alguna ruta.
 */
function manejarErrores(err, req, res, _next) {
    console.error('💀 Error interno:', err.message);
    res.status(err.status || 500).json({
        exito:   false,
        mensaje: err.message || 'Error interno del servidor'
    });
}

module.exports = { logger, manejarErrores };
