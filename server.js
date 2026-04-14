const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { conectar } = require('./database');
const { logger, manejarErrores } = require('./middleware/validaciones');

const rutasLibros   = require('./routes/libros');
const rutasUsuarios = require('./routes/usuarios');
const rutasReservas = require('./routes/reservas');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);

app.use('/api/libros',   rutasLibros);
app.use('/api/usuarios', rutasUsuarios);
app.use('/api/reservas', rutasReservas);

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((req, res) => {
    res.status(404).json({ exito: false, mensaje: 'Ruta no encontrada' });
});

app.use(manejarErrores);

// Primero conectar a la BD, luego levantar el servidor
conectar().then(() => {
    app.listen(PUERTO, () => {
        console.log(`🕯️  Servidor corriendo en http://localhost:${PUERTO}`);
    });
});

module.exports = app;
