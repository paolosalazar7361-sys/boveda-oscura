-- =============================================
-- BASE DE DATOS: La Bóveda Oscura
-- Motor: Microsoft SQL Server
-- Ejecutar en SQL Server Management Studio
-- =============================================

-- 1. Crear la base de datos
CREATE DATABASE boveda_oscura;
GO

-- 2. Usarla
USE boveda_oscura;
GO

-- =============================================
-- TABLAS
-- =============================================

CREATE TABLE libros (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    titulo      VARCHAR(255) NOT NULL,
    autor       VARCHAR(255) NOT NULL,
    genero      VARCHAR(100) DEFAULT 'Terror',
    disponible  BIT DEFAULT 1,
    imagen_url  TEXT
);
GO

CREATE TABLE usuarios (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    nombre          VARCHAR(100) NOT NULL,
    apellido        VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,
    rol             VARCHAR(50) DEFAULT 'Lector',
    activo          BIT DEFAULT 1,
    fecha_registro  DATETIME DEFAULT GETDATE()
);
GO

CREATE TABLE reservas (
    id               INT IDENTITY(1,1) PRIMARY KEY,
    usuario_id       INT NOT NULL REFERENCES usuarios(id),
    libro_id         INT NOT NULL REFERENCES libros(id),
    fecha_reserva    DATETIME DEFAULT GETDATE(),
    fecha_devolucion DATETIME,
    estado           VARCHAR(50) DEFAULT 'Activa'
);
GO

-- =============================================
-- DATOS DE PRUEBA: Libros de Terror
-- =============================================
INSERT INTO libros (titulo, autor, genero, disponible, imagen_url) VALUES
('El Resplandor',            'Stephen King',         'Terror Psicológico', 1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/The_Shining_%281977%29_front_cover%2C_first_edition.jpg/800px-The_Shining_%281977%29_front_cover%2C_first_edition.jpg'),
('Drácula',                  'Bram Stoker',          'Vampírico',          1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Dracula_1st_ed_cover_reproduction.jpg/800px-Dracula_1st_ed_cover_reproduction.jpg'),
('Frankenstein',             'Mary Shelley',         'Terror Gótico',      1, 'https://upload.wikimedia.org/wikipedia/commons/3/35/Frankenstein_frontispiece_1831.jpg'),
('El llamado de Cthulhu',    'H.P. Lovecraft',       'Terror Cósmico',     1, 'https://m.media-amazon.com/images/I/71O2XIytBaL._AC_UF1000,1000_QL80_.jpg'),
('It',                       'Stephen King',         'Supernatural',       1, 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/It_%28Stephen_King%29.jpg/800px-It_%28Stephen_King%29.jpg'),
('El exorcista',             'William Peter Blatty', 'Supernatural',       1, 'https://m.media-amazon.com/images/I/71QKQ9mwV7L._AC_UF1000,1000_QL80_.jpg'),
('La casa de hojas',         'Mark Z. Danielewski',  'Terror Psicológico', 1, 'https://m.media-amazon.com/images/I/71kxa10XEFL._AC_UF1000,1000_QL80_.jpg'),
('American Psycho',          'Bret Easton Ellis',    'Slasher',            1, 'https://m.media-amazon.com/images/I/71Y3e7SROAL._AC_UF1000,1000_QL80_.jpg'),
('El perfume',               'Patrick Suskind',      'Terror Psicológico', 1, 'https://m.media-amazon.com/images/I/712xnSBm5KL._AC_UF1000,1000_QL80_.jpg'),
('Entrevista con el vampiro', 'Anne Rice',           'Vampírico',          1, 'https://m.media-amazon.com/images/I/71vFPMpBFNL._AC_UF1000,1000_QL80_.jpg');
GO

-- =============================================
-- DATOS DE PRUEBA: Usuarios
-- =============================================
INSERT INTO usuarios (nombre, apellido, email, password, rol, activo) VALUES
('Admin',  'Oscuro',  'admin@boveda.com',  '123456', 'Administrador', 1),
('Lector', 'Maldito', 'lector@boveda.com', '123456', 'Lector',        1);
GO
