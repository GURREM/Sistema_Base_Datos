# Sistema de Información para el Control y Registro de Libros de Bibliotecas, Incorporando una Base de Datos Orientada a Objetos (BDOO)

Sistema de información integral para optimizar el control de inventario de libros, registro de préstamos y devoluciones en tiempo real, cálculo automático de multas por retraso y generación de reportes confiables para el personal bibliotecario, **incorporando una Base de Datos Orientada a Objetos (BDOO)** y su implementación Objeto-Relacional en **PostgreSQL**.

---

## 1. Objetivos y Alcances Implementados

- **Control de Inventario de Libros como Objetos:** Registro de libros con sus atributos (`isbn`, `titulo`, `autor`, `categoria`, `editorial`, `formato`, `ubicacion`, `cantidad_disponible`, `condicion`) y comportamientos encapsulados de verificación, descuento y reposición de stock.
- **Herencia, Encapsulamiento y Polimorfismo (BDOO):**
  - Modelado de distintos tipos de libros mediante herencia de clases (`LibroAcademico`, `LibroLiteratura`, `LibroReferencia`).
  - Modelado de usuarios/lectores de la biblioteca mediante herencia (`LectorEstudiante`, `LectorDocente`, `LectorPublicoGeneral`).
- **Gestión de Préstamos, Devoluciones y Multas por Retraso:**
  - Registro de préstamos indicando fecha de préstamo y fecha límite sugerida polimórficamente según el tipo de lector y tipo de libro.
  - Registro de devoluciones actualizando automáticamente la disponibilidad en el catálogo.
  - **Cálculo automático de multas** por devolución fuera de la fecha límite (de carácter informativo dentro del sistema, sin pasarela de pagos en línea).
- **Consultas y Reportes Especializados:**
  - Consultas de disponibilidad por título, autor, categoría, ISBN o subclase BDOO.
  - **Reporte diario de préstamos y devoluciones realizados** (filtrable por fecha).
  - **Reporte de libros con préstamo vencido** (no devueltos a tiempo) y sus multas acumuladas.
  - **Historial de préstamos por usuario/lector** (accesible desde el Directorio de Usuarios y desde el módulo de Reportes).

---

## 2. Esquema de Clases Persistentes (BDOO)

El diseño orientado a objetos está implementado en [src/domain/bdoo.ts](file:///D:/BaseDeDatos_3_Proyecto_2026/Sistema_Base_Datos/src/domain/bdoo.ts) y en el script SQL Objeto-Relacional para PostgreSQL en [database/postgresql_bdoo.sql](file:///D:/BaseDeDatos_3_Proyecto_2026/Sistema_Base_Datos/database/postgresql_bdoo.sql):

### 2.1. Jerarquía de Clases de Libros (`ObjetoLibroBase`)

| Subclase Persistente | Tabla PostgreSQL (`INHERITS`) | Plazo Base | Recargo Mora Diaria | Atributos / Comportamiento Especializado |
| :--- | :--- | :---: | :---: | :--- |
| **`LibroAcademico`** | `libro_academico INHERITS (libro_objeto)` | 7 días | `+S/ 0.50 / día` | `nivel_educativo`, `area_curricular` (alta demanda curricular) |
| **`LibroLiteratura`** | `libro_literatura INHERITS (libro_objeto)` | 14 días | `+S/ 0.00 / día` | `genero_literario`, `plan_lector_grado` (plazo extendido de lectura) |
| **`LibroReferencia`** | `libro_referencia INHERITS (libro_objeto)` | 3 días | `+S/ 1.00 / día` | `solo_consulta_sala` (compendios, enciclopedias y consulta rápida) |

- **Métodos encapsulados en `ObjetoLibroBase`:** `tieneDisponibilidad(cantidad)`, `descontarEjemplares(cantidad)`, `reponerEjemplares(cantidad)`, `toPersistence()`.

### 2.2. Jerarquía de Clases de Usuarios / Lectores (`LectorBase`)

| Subclase Persistente | Tabla PostgreSQL (`INHERITS`) | Tipo (`tipo`) | Plazo Máx. | Máx. Ejemplares | Tarifa Base de Multa |
| :--- | :--- | :--- | :---: | :---: | :---: |
| **`LectorEstudiante`** | `lector_estudiante INHERITS (lector_objeto)` | `estudiante` | 7 días | 2 ejem. | `S/ 0.50 / día` |
| **`LectorDocente`** | `lector_docente INHERITS (lector_objeto)` | `docente` | 15 días | 5 ejem. | `S/ 1.00 / día` |
| **`LectorPublicoGeneral`** | `lector_publico_general INHERITS (lector_objeto)` | `publico_general` | 5 días | 1 ejem. | `S/ 1.50 / día` |

### 2.3. Clase Transaccional `ObjetoPrestamo` y Cálculo Polimórfico de Multas

- **Método `getTarifaDiariaPolimorfica()`:** Suma polimórficamente la tarifa diaria base de la subclase del lector más el recargo diario de la subclase del libro.
- **Método `calcularDiasRetraso()`:** Compara la fecha límite (`fecha_devolucion`) contra la fecha real de entrega (`fecha_devolucion_real`) o la fecha actual si el préstamo continúa activo.
- **Método `calcularMulta()`:**
  ```text
  Multa (S/) = Días de Retraso × (Tarifa Base Subclase Lector + Recargo Subclase Libro) × Cantidad de Ejemplares
  ```

---

## 3. Requerimientos Funcionales del Sistema

| Código | Módulo / Funcionalidad | Descripción |
| :--- | :--- | :--- |
| **RF01** | **Autenticación y Seguridad** | Inicio de sesión de personal bibliotecario validando credenciales y estado activo de la cuenta. |
| **RF02** | **Gestión de Personal (Usuarios)** | Registro, edición y activación/desactivación de bibliotecarios y auxiliares con validación de DNI y login únicos. |
| **RF03** | **Gestión de Categorías** | Administración de categorías temáticas del material bibliográfico. |
| **RF04** | **Gestión de Editoriales y Autores** | Mantenimiento de catálogos maestros de casas editoriales y autores. |
| **RF05** | **Catálogo de Objetos Libro (BDOO)** | Registro y edición de libros seleccionando su subclase (`LibroAcademico`, `LibroLiteratura`, `LibroReferencia`), código **ISBN** único, control de stock y búsqueda de disponibilidad por título, autor, categoría o subclase. |
| **RF06** | **Directorio de Usuarios de Biblioteca** | Gestión de **Estudiantes, Docentes y Público General** con visualización de sus reglas polimórficas y modal de **Historial de Préstamos por Usuario**. |
| **RF07** | **Registro de Préstamos** | Emisión de préstamos con validación encapsulada de stock, descuento automático de ejemplares y generación de boleta/papeleta imprimible. |
| **RF08** | **Control de Devoluciones y Multas** | Recepción de libros prestados, reposición automática de stock y **cálculo automático de multas por devolución fuera de la fecha límite**. |
| **RF09** | **Reportes y Estadísticas** | **Reporte diario de préstamos y devoluciones**, **reporte de libros con préstamo vencido y multas**, **historial de préstamos por usuario**, inventario general y libros más solicitados (exportables a CSV e imprimibles). |

---

## 4. Stack Tecnológico

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React (iconografía)
- **Backend y Dominio BDOO:** Node.js, Express 4, TSX, Motor de Clases Orientadas a Objetos en TypeScript (`src/domain/bdoo.ts`)
- **Empaquetador / Dev Server:** Vite (integrado como middleware en Express)
- **Persistencia:**
  - Base de datos de objetos persistentes en disco (`data/database.json`) inicializada y migrada automáticamente desde `src/data/initialData.ts`.
  - Script de Base de Datos Objeto-Relacional en **PostgreSQL** (`database/postgresql_bdoo.sql`) con tipos compuestos (`CREATE TYPE`), herencia de tablas (`INHERITS`), función polimórfica en `PL/pgSQL` y vistas de reportes.

---

## 5. Estructura del Proyecto

```text
Sistema_Base_Datos/
├── data/
│   └── database.json               # Base de datos local de objetos persistentes
├── database/
│   └── postgresql_bdoo.sql         # Script PostgreSQL Objeto-Relacional (CREATE TYPE, INHERITS, PL/pgSQL)
├── src/
│   ├── domain/
│   │   └── bdoo.ts                 # Clases persistentes BDOO (Herencia, Encapsulamiento y Polimorfismo)
│   ├── components/
│   │   ├── auth/                   # Vista de inicio de sesión (LoginView)
│   │   ├── catalog/                # Catálogo de objetos libro y modal con selección de subclase BDOO
│   │   ├── clients/                # Directorio de lectores (Estudiante, Docente, Público General) e Historial
│   │   ├── dashboard/              # Panel principal con métricas, préstamos vencidos y multas acumuladas
│   │   ├── layout/                 # Barra de navegación superior y menú lateral
│   │   ├── loans/                  # Gestión de préstamos, devoluciones con cálculo de multa y comprobantes
│   │   ├── masters/                # Tablas maestras (Categorías, Editoriales, Autores)
│   │   ├── reports/                # Reporte diario, préstamos vencidos, historial por usuario e inventario
│   │   └── users/                  # Administración de personal bibliotecario
│   ├── context/
│   │   └── AuthContext.tsx         # Estado global de sesión de usuario
│   ├── data/
│   │   └── initialData.ts          # Semilla de objetos iniciales de la biblioteca
│   ├── services/
│   │   └── api.ts                  # Cliente HTTP para consumir la API REST
│   ├── types/
│   │   └── index.ts                # Interfaces TypeScript del modelo BDOO
│   ├── App.tsx                     # Componente raíz y sincronización de estados
│   └── main.tsx                    # Punto de entrada de React
├── index.html                      # Documento HTML raíz para Vite
├── server.ts                       # Servidor Express + Motor BDOO + API REST + Middleware Vite
├── Solicitud.txt                   # Especificación académica de requerimientos del proyecto BDOO
├── package.json                    # Scripts y dependencias del proyecto
└── vite.config.ts                  # Configuración de Vite y Tailwind CSS
```

---

## 6. Guía de Instalación y Ejecución (Desde GitHub)

Sigue estos pasos detallados si acabas de descargar o clonar el repositorio desde GitHub en otra computadora:

### 6.1. Software y Herramientas que Debes Instalar

Antes de iniciar el proyecto, asegúrate de tener instalado en tu sistema operativo (Windows, macOS o Linux):

1. **[Node.js](https://nodejs.org/) (Versión 20 LTS o superior recomendada):**
   - Al instalar Node.js se instala automáticamente **npm** (el gestor de paquetes de Node).
   - Para verificar que están instalados, abre tu terminal (PowerShell, CMD o Bash) y ejecuta:
     ```bash
     node -v
     npm -v
     ```
2. **[Git](https://git-scm.com/) (Opcional, si vas a clonar por consola):**
   - Permite clonar el repositorio directamente con `git clone`. También puedes descargar el proyecto como archivo `.zip` desde GitHub.
3. **[Visual Studio Code](https://code.visualstudio.com/) (Editor recomendado):**
   - Extensiones sugeridas: *ESLint*, *Tailwind CSS IntelliSense* y *Prettier*.
4. **[PostgreSQL](https://www.postgresql.org/) (v14 o superior - Opcional para ejecución SQL Objeto-Relacional):**
   - **Nota importante:** El sistema web funciona de forma inmediata y autónoma utilizando su motor BDOO persistente en disco (`data/database.json`), por lo que **no es obligatorio** tener PostgreSQL corriendo para levantar la aplicación con `npm run dev`.
   - Sin embargo, si deseas probar o evaluar el esquema Objeto-Relacional (`CREATE TYPE`, herencia `INHERITS`, funciones `PL/pgSQL` y vistas), instala **PostgreSQL + pgAdmin 4** y ejecuta el script [`database/postgresql_bdoo.sql`](database/postgresql_bdoo.sql).

---

### 6.2. Pasos para Instalar y Levantar el Sistema

#### Paso 1: Clonar o descargar el repositorio
Si usas Git en tu terminal:
```bash
git clone <URL_DEL_REPOSITORIO_EN_GITHUB>
cd Sistema_Base_Datos
```
*(Si lo descargaste como archivo `.zip` desde GitHub, descomprímelo, abre la carpeta en tu terminal o en VS Code y continúa con el Paso 2).*

#### Paso 2: Instalar las dependencias de Node.js (`node_modules`)
La carpeta `node_modules/` no se sube a GitHub (está en `.gitignore`). Para descargar e instalar automáticamente todas las librerías necesarias (**React 19**, **Express**, **Vite**, **Tailwind CSS**, **Lucide Icons**, **TypeScript**, **TSX**, etc.), ejecuta:
```bash
npm install
```

#### Paso 3: Configurar variables de entorno (Opcional)
El proyecto incluye una plantilla `.env.example`. Si necesitas configurar variables personalizadas (como el puerto o claves de API), crea una copia llamada `.env`:
- **En Windows (PowerShell):**
  ```powershell
  Copy-Item .env.example .env
  ```
- **En Linux / macOS / Git Bash:**
  ```bash
  cp .env.example .env
  ```
*(Por defecto el servidor se ejecuta en el puerto `3000` sin requerir configuración adicional).*

#### Paso 4: Iniciar el servidor de desarrollo (Backend + Frontend)
Ejecuta el siguiente comando para levantar simultáneamente el servidor Express (API REST + Motor BDOO) y Vite (interfaz React):
```bash
npm run dev
```

#### Paso 5: Abrir la aplicación en el navegador
Una vez que en la terminal aparezca `Servidor BDOO de Biblioteca ejecutándose en http://localhost:3000`, abre tu navegador en:
```text
http://localhost:3000
```

---

### 6.3. Resumen de Comandos (`package.json`)

| Comando | Descripción |
| :--- | :--- |
| `npm install` | Instala todas las dependencias y paquetes del proyecto definidos en `package.json`. |
| `npm run dev` | Inicia el servidor de desarrollo completo (Express + Vite con recarga en caliente) en `http://localhost:3000`. |
| `npm run build` | Compila y empaqueta la aplicación frontend para producción dentro de la carpeta `dist/`. |
| `npm start` | Ejecuta el servidor en modo producción. |
| `npm run lint` | Verifica que no existan errores de tipos en TypeScript (`tsc --noEmit`). |

---

## 7. Credenciales de Acceso por Defecto

| Rol | Usuario (`login`) | Contraseña | Responsable |
| :--- | :--- | :--- | :--- |
| **Administrador** | `admin` | `admin123` | Juan Carlos Morales Silva |
| **Auxiliar de Biblioteca** | `auxiliar` | `biblio2024` | María Elena Córdova Pintado |

---

## 8. Endpoints Principales de la API REST (BDOO)

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Autenticación de personal bibliotecario |
| `GET` | `/api/reportes/dashboard` | Métricas generales, préstamos vencidos, multas acumuladas y estadísticas por subclase |
| `GET / POST / PUT` | `/api/libros` (`/api/libros/:id`) | Consulta con filtros (título, autor, categoría, ISBN, `tipo_objeto`), creación y edición de instancias `ObjetoLibroBase` |
| `GET / POST` | `/api/prestamos` | Listado de préstamos (con filtros por `estado`, `idcliente`, `fecha` y cálculo polimórfico de multas) y registro de nuevo préstamo |
| `POST` | `/api/prestamos/:id/devolucion` | Registro de devolución, reposición encapsulada de stock y cálculo automático de multa por mora |
| `GET / POST / PUT` | `/api/clientes` (`/api/clientes/:id`) | Gestión de lectores (`estudiante`, `docente`, `publico_general`) enriquecidos con reglas polimórficas |
| `GET` | `/api/clientes/:id/historial` | Historial completo de préstamos, devoluciones y multas de un usuario específico |
| `GET / POST / PUT` | `/api/categorias` | Gestión de categorías bibliográficas |
| `GET / POST / PUT` | `/api/editoriales` | Gestión de editoriales |
| `GET / POST / PUT` | `/api/autores` | Gestión de autores |
| `GET / POST / PUT` | `/api/usuarios` | Gestión de personal bibliotecario |
| `POST` | `/api/reset` | Restaura la base de datos a los objetos iniciales de prueba |
