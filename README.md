# 🕯️ La Bóveda Oscura

> Biblioteca de libros de terror — API REST con Node.js + SQL Server

![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=flat&logo=node.js)
![SQL Server](https://img.shields.io/badge/SQL%20Server-SSMS-CC2927?style=flat&logo=microsoftsqlserver)
![Express](https://img.shields.io/badge/Express-4.x-000000?style=flat&logo=express)

---

## 📁 Estructura del proyecto

```
boveda_oscura/
├── server.js               ← Punto de entrada
├── database.js             ← Conexión a SQL Server
├── base_de_datos.sql       ← Script SQL (ejecutar en SSMS)
├── package.json
├── .env.example            ← Plantilla de variables de entorno
├── .gitignore
├── middleware/
│   └── validaciones.js     ← Logger y manejo de errores
├── routes/
│   ├── libros.js           ← CRUD de libros
│   ├── usuarios.js         ← Registro, login, CRUD
│   └── reservas.js         ← CRUD de reservas
└── public/
    ├── index.html          ← Interfaz web
    └── estilo.css          ← Tema oscuro de terror
```

---

## 🚀 Pasos para ejecutar

### 1. Ejecutar el SQL en SSMS

- Abre **SQL Server Management Studio (SSMS)**
- Conéctate a tu servidor
- Abre el archivo `base_de_datos.sql`
- Presiona **F5** para ejecutarlo
- Esto crea la BD `boveda_oscura`, las tablas y los datos de prueba

### 2. Crear el archivo `.env`

```bash
cp .env.example .env
```

Edita `.env` con tus datos de conexión:

```env
DB_SERVER=localhost
DB_NAME=boveda_oscura

# Autenticación SQL Server (usuario/contraseña):
DB_USER=sa
DB_PASSWORD=TU_CONTRASEÑA

# Si usas Windows Authentication, deja DB_USER y DB_PASSWORD vacíos
PORT=3000
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Iniciar el servidor

```bash
# Producción
node server.js

# Desarrollo (recarga automática)
npm run dev
```

### 5. Abrir en el navegador

```
http://localhost:3000
```

---

## 👤 Usuarios de prueba

| Rol           | Email                  | Contraseña |
|---------------|------------------------|------------|
| Administrador | admin@boveda.com       | 123456     |
| Lector        | lector@boveda.com      | 123456     |

---

## 📡 Rutas de la API

### Libros
| Método | Ruta              | Descripción          |
|--------|-------------------|----------------------|
| GET    | /api/libros       | Listar todos          |
| GET    | /api/libros/:id   | Obtener uno          |
| POST   | /api/libros       | Crear libro          |
| PUT    | /api/libros/:id   | Actualizar libro     |
| DELETE | /api/libros/:id   | Eliminar libro       |

### Usuarios
| Método | Ruta                      | Descripción     |
|--------|---------------------------|-----------------|
| POST   | /api/usuarios/registro    | Registrar       |
| POST   | /api/usuarios/login       | Iniciar sesión  |
| GET    | /api/usuarios             | Listar todos    |
| GET    | /api/usuarios/:id         | Obtener uno     |
| PUT    | /api/usuarios/:id         | Actualizar      |
| DELETE | /api/usuarios/:id         | Eliminar        |

### Reservas
| Método | Ruta                         | Descripción      |
|--------|------------------------------|------------------|
| GET    | /api/reservas                | Listar todas     |
| POST   | /api/reservas                | Crear reserva    |
| PUT    | /api/reservas/:id/devolver   | Devolver libro   |
| DELETE | /api/reservas/:id            | Eliminar reserva |

---

## 🛠️ Tecnologías

- **Node.js** + **Express** — servidor HTTP
- **mssql** — conector para SQL Server
- **dotenv** — variables de entorno
- **cors** — Control de acceso
- **body-parser** — Parseo de JSON
- **nodemon** — recarga en desarrollo
