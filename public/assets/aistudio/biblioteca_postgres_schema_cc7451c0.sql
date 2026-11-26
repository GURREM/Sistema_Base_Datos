-- Script de Base de Datos para PostgreSQL (Sistema de Biblioteca)
-- Reemplaza el diseño original de MySQL de la tesis.

CREATE TABLE categoria (
    idcategoria SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion VARCHAR(500),
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE editorial (
    ideditorial SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion VARCHAR(500),
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE autor (
    idautor SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(500),
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE libro (
    idlibro SERIAL PRIMARY KEY,
    idcategoria INT REFERENCES categoria(idcategoria) ON DELETE SET NULL,
    ideditorial INT REFERENCES editorial(ideditorial) ON DELETE SET NULL,
    idautor INT REFERENCES autor(idautor) ON DELETE SET NULL,
    titulo VARCHAR(150) NOT NULL,
    year_edicion VARCHAR(4),
    numero_paginas INT,
    formato VARCHAR(50),
    peso DECIMAL(7,2),
    descripcion VARCHAR(800),
    imagen VARCHAR(100),
    cantidad_disponible INT NOT NULL DEFAULT 0,
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE usuario (
    idusuario SERIAL PRIMARY KEY,
    dni VARCHAR(15) UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    direccion VARCHAR(150),
    fecha_nacimiento DATE,
    telefono VARCHAR(20),
    email VARCHAR(100) UNIQUE,
    login VARCHAR(50) UNIQUE NOT NULL,
    contrasena VARCHAR(255) NOT NULL, -- Ampliado para encriptación (ej. BCrypt)
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE cliente (
    idcliente SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    tipo VARCHAR(50) NOT NULL, -- Ej: estudiante, docente, administrativo
    grado VARCHAR(50),
    nivel VARCHAR(50),
    telefono VARCHAR(20),
    email VARCHAR(100),
    condicion BOOLEAN DEFAULT TRUE
);

CREATE TABLE prestamo (
    idprestamo SERIAL PRIMARY KEY,
    idlibro INT REFERENCES libro(idlibro) ON DELETE RESTRICT,
    idcliente INT REFERENCES cliente(idcliente) ON DELETE RESTRICT,
    idusuario INT REFERENCES usuario(idusuario) ON DELETE RESTRICT, -- Bibliotecario que registra
    fecha_prestamo DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_devolucion DATE,
    cantidad INT NOT NULL,
    observacion VARCHAR(255),
    condicion BOOLEAN DEFAULT TRUE -- TRUE = En préstamo, FALSE = Devuelto
);
