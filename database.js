require('dotenv').config();
const sql = require('mssql');

const config = {
    server:   process.env.DB_SERVER || 'localhost',
    database: process.env.DB_NAME   || 'boveda_oscura',
    user:     process.env.DB_USER   || undefined,
    password: process.env.DB_PASSWORD || undefined,
    options: {
        encrypt:                false,
        trustServerCertificate: true,
        // Si usas autenticación de Windows, pon trustedConnection: true
        // y elimina user/password del .env
        trustedConnection: !process.env.DB_USER
    },
    pool: {
        max:               10,
        min:               0,
        idleTimeoutMillis: 30000
    }
};

let pool;

async function conectar() {
    try {
        pool = await sql.connect(config);
        console.log('🩸 Conexión establecida con SQL Server');
        return pool;
    } catch (err) {
        console.error('💀 Error de conexión:', err.message);
        process.exit(1);
    }
}

function getPool() {
    if (!pool) throw new Error('La base de datos no está conectada. Llama a conectar() primero.');
    return pool;
}

module.exports = { sql, conectar, getPool };
