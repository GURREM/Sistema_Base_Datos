# Especificaciones del Sistema de Control de Biblioteca (Arquitectura Moderna)

**Institución:** I.E. Víctor Francisco Rosales Ortega - Piura
**Objetivo:** Implementar un sistema informático para automatizar los procesos de la biblioteca, garantizando un control de información de fácil acceso, control estadístico, rapidez en búsquedas y mejora en la calidad de atención.

## 1. Arquitectura y Tecnologías

El sistema adopta una **arquitectura desacoplada (Cliente-Servidor)** orientada a microservicios/APIs REST, superando el modelo monolítico original.

* **Backend / API REST:** Java con framework **Spring Boot**.

* **Gestor de Base de Datos:** **PostgreSQL** (Mejor manejo de concurrencia y relaciones).

* **Mapeo Objeto-Relacional (ORM):** Spring Data JPA / Hibernate.

* **Seguridad:** Spring Security con autenticación basada en Tokens (JWT) y encriptación de contraseñas (BCrypt).

* **Despliegue / Infraestructura:** Ejecución local y nativa. La base de datos PostgreSQL se levanta como un servicio directo del sistema operativo, y la aplicación Spring Boot se ejecuta mediante Maven o su archivo `.jar` compilado, manteniendo un entorno ligero e ideal para demostraciones académicas.

* **Frontend (Recomendado):** Una SPA (Single Page Application) desarrollada en React, Angular o Vue.js, que consumirá la API de Spring Boot.

## 2. Actores del Sistema

* **Bibliotecario:** Usuario administrador del sistema. Interactúa con el cliente web para administrar los procesos, gestionar inventarios y registrar préstamos/devoluciones.

* **Cliente:** Persona que requiere los servicios de la biblioteca (Estudiantes, Profesores, Administrativos). No interactúan directamente con el sistema actual, sus datos y préstamos son administrados por el bibliotecario.

## 3. Requerimientos Funcionales (RF)

### RF01: Ingresar al sistema (Autenticación)

* **1.1:** Ingresar credenciales (login de usuario y contraseña).

* **1.2:** Validar el usuario y contraseña contra la base de datos.

* **1.3:** Retornar un Token JWT válido para las peticiones posteriores y permitir el acceso a la interfaz principal.

### RF02: Gestionar Usuario (Personal del sistema)

* **Registro:** Solicitar y almacenar DNI, nombres, dirección, fecha de nacimiento, email, teléfono, login y contraseña (almacenada de forma encriptada).

* **Recuperación/Modificación de contraseña:** Validar identidad y asignar nueva contraseña.

* **Eliminación Lógica:** Cambiar la condición/estado del usuario a inactivo para mantener la integridad referencial de los préstamos históricos.

### RF03: Gestionar Categoría (Materia)

* **Atributos:** Nombre y descripción.

* **Acciones:** CRUD (Crear, Leer/Listar, Actualizar, Desactivar).

### RF04: Gestionar Editorial

* **Atributos:** Nombre y descripción.

* **Acciones:** CRUD (Crear, Leer/Listar, Actualizar, Desactivar).

### RF05: Gestionar Libros (Catálogo)

* **Atributos:** Título, idcategoria, ideditorial, idautor, año de edición, número de páginas, formato, peso, descripción (ubicación), imagen (URL o Base64) y cantidad disponible.

* **Acciones:** Registrar libro, modificar metadatos, activar/desactivar.

* **Búsqueda:** Búsqueda paginada en el catálogo por título, autor o categoría.

### RF06: Gestionar Cliente (Lectores)

* **Atributos:** Nombre del cliente, tipo (administrativo, estudiante, profesor), grado, nivel académico, teléfono y email.

* **Acciones:** Registro, actualización de datos, activación y desactivación lógica.

### RF07: Registrar Préstamo de Libros

* **Datos requeridos:** ID Libro, ID Cliente, ID Usuario (Bibliotecario que registra), fecha de préstamo, fecha estimada de devolución, cantidad y observación.

* **Lógica de Negocio (Backend):** Validar que la `cantidad_disponible` sea mayor a 0. Al guardar el préstamo, restar la cantidad prestada del stock del libro.

### RF08: Registrar Devolución de Libros

* **Acción:** Seleccionar un préstamo activo y marcarlo como devuelto (`condicion = FALSE`).

* **Lógica de Negocio (Backend):** Sumar nuevamente la cantidad de vuelta a la `cantidad_disponible` del libro correspondiente.

### RF09: Generar Reportes

* **Acción:** Consultar métricas (ej. libros más prestados, préstamos vencidos).

* **Exportación:** El backend proveerá endpoints que retornen la data en formato JSON o generen directamente archivos PDF/Excel a través de librerías como JasperReports o Apache POI.

## 4. Requerimientos No Funcionales

* **Seguridad (Autenticación y Autorización):** Los endpoints REST deben estar protegidos. Sólo las peticiones con un encabezado `Authorization: Bearer <token>` válido serán procesadas.

* **Escalabilidad:** El backend en Spring Boot es stateless (sin estado), lo que facilita su mantenimiento y comprensión del flujo de datos.

* **Integridad de Datos:** Aprovechar las restricciones `FOREIGN KEY`, `UNIQUE` y los `ON DELETE SET NULL / RESTRICT` de PostgreSQL para evitar datos huérfanos.

* **Manejo de Errores (Excepciones):** La API debe retornar códigos de estado HTTP semánticos (400 Bad Request, 404 Not Found, 500 Internal Server Error) acompañados de un JSON con el detalle del error.

## 5. Estructura de la Base de Datos (PostgreSQL)

El modelo de datos se mapeará a Entidades JPA basado en el siguiente esquema relacional:

1. **categoria:** `idcategoria` (SERIAL PK), `nombre`, `descripcion`, `condicion` (BOOLEAN).

2. **editorial:** `ideditorial` (SERIAL PK), `nombre`, `descripcion`, `condicion`.

3. **autor:** `idautor` (SERIAL PK), `nombre`, `descripcion`, `condicion`.

4. **libro:** `idlibro` (SERIAL PK), `idcategoria` (FK), `ideditorial` (FK), `idautor` (FK), `titulo`, `cantidad_disponible`, metadatos físicos/edición, `condicion`.

5. **usuario (Administradores):** `idusuario` (SERIAL PK), `dni` (UNIQUE), `nombre`, contacto, `login` (UNIQUE), `contrasena` (VARCHAR(255) para BCrypt), `condicion`.

6. **cliente (Lectores):** `idcliente` (SERIAL PK), `nombre`, `tipo`, detalles escolares/contacto, `condicion`.

7. **prestamo (Transaccional):** `idprestamo` (SERIAL PK), `idlibro` (FK), `idcliente` (FK), `idusuario` (FK), fechas, `cantidad`, `condicion` (BOOLEAN para pendiente/devuelto).