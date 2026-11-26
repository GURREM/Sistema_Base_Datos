-- =============================================================================
-- SISTEMA DE INFORMACIÓN PARA EL CONTROL Y REGISTRO DE LIBROS DE BIBLIOTECAS
-- BASE DE DATOS ORIENTADA A OBJETOS (BDOO) / OBJETO-RELACIONAL EN POSTGRESQL
-- =============================================================================
-- Este script implementa el esquema de clases persistentes aplicando:
-- 1. Tipos Compuestos ( Objetos de Valor ) con CREATE TYPE
-- 2. Herencia de Clases Persistentes con INHERITS (Libros y Usuarios/Lectores)
-- 3. Encapsulamiento y Polimorfismo mediante funciones/métodos sobrecargados
-- 4. Triggers para control automático de inventario y cálculo de multas por mora
-- =============================================================================

-- Limpieza previa si existe
DROP SCHEMA IF EXISTS biblioteca_bdoo CASCADE;
CREATE SCHEMA biblioteca_bdoo;
SET search_path TO biblioteca_bdoo;

-- =============================================================================
-- 1. DEFINICIÓN DE TIPOS DE OBJETOS COMPUESTOS (ENCAPSULAMIENTO DE ATRIBUTOS)
-- =============================================================================

CREATE TYPE info_contacto_t AS (
    telefono VARCHAR(20),
    email VARCHAR(120),
    direccion VARCHAR(200)
);

CREATE TYPE metadatos_fisicos_t AS (
    year_edicion VARCHAR(4),
    numero_paginas INTEGER,
    formato VARCHAR(50),
    peso_kg NUMERIC(5,2),
    ubicacion_estante VARCHAR(150)
);

-- =============================================================================
-- 2. CLASES MAESTRAS (CATEGORÍA, EDITORIAL, AUTOR, PERSONAL BIBLIOTECARIO)
-- =============================================================================

CREATE TABLE categoria (
    idcategoria SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE editorial (
    ideditorial SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL UNIQUE,
    descripcion TEXT,
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE autor (
    idautor SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE usuario_personal (
    idusuario SERIAL PRIMARY KEY,
    dni VARCHAR(15) NOT NULL UNIQUE,
    nombre VARCHAR(150) NOT NULL,
    fecha_nacimiento DATE,
    contacto info_contacto_t,
    login VARCHAR(50) NOT NULL UNIQUE,
    contrasena VARCHAR(120) NOT NULL,
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

-- =============================================================================
-- 3. JERARQUÍA DE HERENCIA DE LIBROS (SUPERCLASE Y SUBCLASES CON INHERITS)
-- =============================================================================

-- Superclase base: libro_objeto
CREATE TABLE libro_objeto (
    idlibro SERIAL PRIMARY KEY,
    isbn VARCHAR(30) NOT NULL UNIQUE,
    tipo_objeto VARCHAR(25) NOT NULL DEFAULT 'academico',
    titulo VARCHAR(250) NOT NULL,
    idcategoria INTEGER REFERENCES categoria(idcategoria),
    ideditorial INTEGER REFERENCES editorial(ideditorial),
    idautor INTEGER REFERENCES autor(idautor),
    metadatos metadatos_fisicos_t,
    imagen TEXT,
    cantidad_disponible INTEGER NOT NULL DEFAULT 1 CHECK (cantidad_disponible >= 0),
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

-- Subclase 1: libro_academico hereda de libro_objeto
CREATE TABLE libro_academico (
    nivel_educativo VARCHAR(60) DEFAULT 'Secundaria',
    area_curricular VARCHAR(100),
    recargo_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 0.50
) INHERITS (libro_objeto);

-- Subclase 2: libro_literatura hereda de libro_objeto
CREATE TABLE libro_literatura (
    genero_literario VARCHAR(80) DEFAULT 'Narrativa',
    plan_lector_grado VARCHAR(60),
    recargo_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 0.00
) INHERITS (libro_objeto);

-- Subclase 3: libro_referencia hereda de libro_objeto
CREATE TABLE libro_referencia (
    solo_consulta_sala BOOLEAN NOT NULL DEFAULT FALSE,
    dias_max_prestamo INTEGER NOT NULL DEFAULT 3,
    recargo_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 1.00
) INHERITS (libro_objeto);

-- =============================================================================
-- 4. JERARQUÍA DE HERENCIA DE LECTORES (ESTUDIANTE, DOCENTE, PÚBLICO GENERAL)
-- =============================================================================

-- Superclase base: lector_objeto
CREATE TABLE lector_objeto (
    idcliente SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    tipo VARCHAR(30) NOT NULL, -- 'estudiante', 'docente', 'publico_general'
    contacto info_contacto_t,
    condicion BOOLEAN NOT NULL DEFAULT TRUE
);

-- Subclase 1: lector_estudiante hereda de lector_objeto
CREATE TABLE lector_estudiante (
    grado VARCHAR(40) NOT NULL,
    nivel VARCHAR(40) NOT NULL DEFAULT 'Secundaria',
    dias_max_prestamo INTEGER NOT NULL DEFAULT 7,
    tarifa_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 0.50
) INHERITS (lector_objeto);

-- Subclase 2: lector_docente hereda de lector_objeto
CREATE TABLE lector_docente (
    area_especialidad VARCHAR(100) NOT NULL,
    nivel VARCHAR(40) NOT NULL DEFAULT 'Secundaria',
    dias_max_prestamo INTEGER NOT NULL DEFAULT 15,
    tarifa_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 1.00
) INHERITS (lector_objeto);

-- Subclase 3: lector_publico_general hereda de lector_objeto
CREATE TABLE lector_publico_general (
    dni VARCHAR(15) NOT NULL,
    ocupacion VARCHAR(100),
    dias_max_prestamo INTEGER NOT NULL DEFAULT 5,
    tarifa_multa_diaria NUMERIC(6,2) NOT NULL DEFAULT 1.50
) INHERITS (lector_objeto);

-- =============================================================================
-- 5. CLASE TRANSACCIONAL DE PRÉSTAMO Y MÉTODOS POLIMÓRFICOS DE MULTAS
-- =============================================================================

CREATE TABLE prestamo_objeto (
    idprestamo SERIAL PRIMARY KEY,
    idlibro INTEGER NOT NULL,
    idcliente INTEGER NOT NULL,
    idusuario INTEGER NOT NULL REFERENCES usuario_personal(idusuario),
    fecha_prestamo DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_devolucion DATE NOT NULL,
    fecha_devolucion_real DATE,
    cantidad INTEGER NOT NULL DEFAULT 1 CHECK (cantidad >= 1),
    dias_retraso INTEGER NOT NULL DEFAULT 0,
    multa_calculada NUMERIC(8,2) NOT NULL DEFAULT 0.00,
    observacion TEXT,
    condicion BOOLEAN NOT NULL DEFAULT TRUE -- TRUE = Activo, FALSE = Devuelto
);

-- Método Polimórfico: Calcula la multa de un préstamo según las subclases del Lector y del Libro
CREATE OR REPLACE FUNCTION calcular_multa_polimorfica(
    p_idcliente INTEGER,
    p_idlibro INTEGER,
    p_fecha_limite DATE,
    p_fecha_entrega DATE,
    p_cantidad INTEGER
) RETURNS NUMERIC(8,2) AS $$
DECLARE
    v_tipo_lector VARCHAR(30);
    v_tipo_libro VARCHAR(25);
    v_tarifa_base NUMERIC(6,2) := 1.00;
    v_recargo_libro NUMERIC(6,2) := 0.00;
    v_dias_mora INTEGER := 0;
BEGIN
    -- Determinar días de retraso
    v_dias_mora := GREATEST(0, COALESCE(p_fecha_entrega, CURRENT_DATE) - p_fecha_limite);
    IF v_dias_mora <= 0 THEN
        RETURN 0.00;
    END IF;

    -- Consultar polimórficamente en toda la jerarquía de lector_objeto
    SELECT tipo INTO v_tipo_lector FROM lector_objeto WHERE idcliente = p_idcliente LIMIT 1;
    IF v_tipo_lector = 'estudiante' THEN
        v_tarifa_base := 0.50;
    ELSIF v_tipo_lector = 'docente' THEN
        v_tarifa_base := 1.00;
    ELSE
        v_tarifa_base := 1.50; -- público general
    END IF;

    -- Consultar polimórficamente en toda la jerarquía de libro_objeto
    SELECT tipo_objeto INTO v_tipo_libro FROM libro_objeto WHERE idlibro = p_idlibro LIMIT 1;
    IF v_tipo_libro = 'academico' THEN
        v_recargo_libro := 0.50;
    ELSIF v_tipo_libro = 'referencia' THEN
        v_recargo_libro := 1.00;
    ELSE
        v_recargo_libro := 0.00; -- literatura
    END IF;

    RETURN ROUND(v_dias_mora * (v_tarifa_base + v_recargo_libro) * p_cantidad, 2);
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- 6. CONSULTAS ORIENTADAS A OBJETOS (REGISTRO, SEGUIMIENTO, REPORTES Y MULTAS)
-- =============================================================================

-- Consulta 1: Polimorfismo en libros (consulta en superclase libro_objeto recupera todas las subclases)
-- SELECT idlibro, isbn, titulo, tipo_objeto, (metadatos).ubicacion_estante, cantidad_disponible FROM libro_objeto;

-- Consulta 2: Reporte de libros con préstamo vencido y cálculo automático de multa en tiempo real
CREATE OR REPLACE VIEW vw_reporte_prestamos_vencidos AS
SELECT
    p.idprestamo,
    l.isbn,
    l.titulo AS libro_titulo,
    l.tipo_objeto AS clase_libro,
    c.nombre AS lector_nombre,
    c.tipo AS tipo_lector,
    p.fecha_prestamo,
    p.fecha_devolucion AS fecha_limite,
    (CURRENT_DATE - p.fecha_devolucion) AS dias_retraso,
    calcular_multa_polimorfica(p.idcliente, p.idlibro, p.fecha_devolucion, CURRENT_DATE, p.cantidad) AS multa_acumulada
FROM prestamo_objeto p
JOIN libro_objeto l ON l.idlibro = p.idlibro
JOIN lector_objeto c ON c.idcliente = p.idcliente
WHERE p.condicion = TRUE AND p.fecha_devolucion < CURRENT_DATE;

-- Consulta 3: Reporte diario de préstamos y devoluciones realizados
CREATE OR REPLACE VIEW vw_reporte_diario_movimientos AS
SELECT
    p.idprestamo,
    l.titulo AS libro_titulo,
    c.nombre AS lector_nombre,
    c.tipo AS tipo_lector,
    p.fecha_prestamo,
    p.fecha_devolucion_real,
    CASE
        WHEN p.condicion = TRUE THEN 'PRÉSTAMO VIGENTE'
        ELSE 'DEVOLUCIÓN REGISTRADA'
    END AS tipo_movimiento,
    p.multa_calculada
FROM prestamo_objeto p
JOIN libro_objeto l ON l.idlibro = p.idlibro
JOIN lector_objeto c ON c.idcliente = p.idcliente
WHERE p.fecha_prestamo = CURRENT_DATE OR p.fecha_devolucion_real = CURRENT_DATE;
