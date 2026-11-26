/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initialData } from './src/data/initialData.ts';
import {
  DatabaseState,
  Libro,
  Cliente,
  Prestamo,
  DashboardMetrics,
  LibroEnriquecido,
  ClienteEnriquecido,
  PrestamoEnriquecido
} from './src/types/index.ts';
import {
  instanciarObjetoLibro,
  instanciarObjetoLector,
  ObjetoPrestamo,
  inferirTipoObjetoLibro
} from './src/domain/bdoo.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.resolve(DATA_DIR, 'database.json');

// Inicializar base de datos persistente en disco con migración BDOO
function loadDatabase(): DatabaseState {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(DB_PATH)) {
      const content = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed: DatabaseState = JSON.parse(content);
      let migrated = false;

      if (parsed.libro) {
        parsed.libro = parsed.libro.map(l => {
          let updated = { ...l };
          if (!updated.isbn) {
            const initialBook = initialData.libro.find(ib => ib.idlibro === updated.idlibro);
            updated.isbn = initialBook ? initialBook.isbn : `978-612-0000-${String(updated.idlibro).padStart(2, '0')}-0`;
            migrated = true;
          }
          if (!updated.tipo_objeto) {
            updated.tipo_objeto = inferirTipoObjetoLibro(updated.idcategoria, updated.titulo);
            migrated = true;
          }
          return updated;
        });
      }

      if (parsed.cliente) {
        // Asegurar que exista al menos un lector de tipo publico_general si viene de versión previa
        const hasPublico = parsed.cliente.some(c => c.tipo === 'publico_general');
        if (!hasPublico) {
          parsed.cliente = parsed.cliente.map(c =>
            c.tipo === 'administrativo' ? { ...c, tipo: 'publico_general' as const } : c
          );
          migrated = true;
        }
      }

      if (migrated) {
        saveDatabase(parsed);
      }
      return parsed;
    }
  } catch (err) {
    console.error('Error leyendo base de datos, inicializando con valores predeterminados:', err);
  }

  // Guardar datos iniciales si no existe
  saveDatabase(initialData);
  return JSON.parse(JSON.stringify(initialData));
}

function saveDatabase(db: DatabaseState): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error guardando base de datos:', err);
  }
}

let db = loadDatabase();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Helper BDOO para enriquecer préstamos con cálculo polimórfico de multas
  const enrichPrestamo = (p: Prestamo): PrestamoEnriquecido => {
    const libro = db.libro.find(l => l.idlibro === p.idlibro);
    const cliente = db.cliente.find(c => c.idcliente === p.idcliente);
    const usuario = db.usuario.find(u => u.idusuario === p.idusuario);

    const libroObj = libro ? instanciarObjetoLibro(libro) : null;
    const lectorObj = cliente ? instanciarObjetoLector(cliente) : null;
    const prestamoObj = new ObjetoPrestamo(p, libro, cliente);

    const hoy = new Date().toISOString().split('T')[0];
    const fechaDev = p.fecha_devolucion;
    const esta_vencido = p.condicion && fechaDev < hoy;

    const diffTime = new Date(fechaDev).getTime() - new Date(hoy).getTime();
    const dias_restantes = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    const dias_retraso = prestamoObj.calcularDiasRetraso(hoy);
    const multa_calculada = prestamoObj.calcularMulta(hoy);
    const tarifa_diaria_aplicada = prestamoObj.getTarifaDiariaPolimorfica();

    return {
      ...p,
      libro_titulo: libro ? libro.titulo : 'Libro no encontrado',
      libro_isbn: libro ? libro.isbn : '',
      libro_imagen: libro ? libro.imagen : '',
      libro_clase_bdoo: libroObj ? libroObj.getNombreClaseBDOO() : 'ObjetoLibroBase',
      cliente_nombre: cliente ? cliente.nombre : 'Lector no encontrado',
      cliente_tipo: cliente ? cliente.tipo : undefined,
      cliente_clase_bdoo: lectorObj ? lectorObj.getNombreClaseBDOO() : 'LectorBase',
      cliente_grado: cliente ? `${cliente.grado || ''} ${cliente.nivel ? `(${cliente.nivel})` : ''}`.trim() : undefined,
      cliente_telefono: cliente ? cliente.telefono : '',
      usuario_nombre: usuario ? usuario.nombre : 'Usuario',
      esta_vencido,
      dias_restantes,
      dias_retraso,
      multa_calculada,
      tarifa_diaria_aplicada
    };
  };

  // Helper BDOO para enriquecer libros usando su subclase polimórfica
  const enrichLibro = (l: Libro): LibroEnriquecido => {
    const categoria = db.categoria.find(c => c.idcategoria === l.idcategoria);
    const editorial = db.editorial.find(e => e.ideditorial === l.ideditorial);
    const autor = db.autor.find(a => a.idautor === l.idautor);
    const libroObj = instanciarObjetoLibro(l);

    return {
      ...libroObj.toPersistence(),
      categoria_nombre: categoria ? categoria.nombre : 'Sin categoría',
      editorial_nombre: editorial ? editorial.nombre : 'Sin editorial',
      autor_nombre: autor ? autor.nombre : 'Sin autor',
      clase_bdoo: libroObj.getNombreClaseBDOO(),
      dias_max_prestamo_base: libroObj.getDiasMaximoPrestamoBase(),
      recargo_multa_diaria: libroObj.getRecargoMultaDiaria(),
      comportamiento_descripcion: libroObj.getComportamientoDescripcion()
    };
  };

  // Helper BDOO para enriquecer clientes/lectores con su subclase polimórfica e historial
  const enrichCliente = (c: Cliente): ClienteEnriquecido => {
    const lectorObj = instanciarObjetoLector(c);
    const prestamosLector = db.prestamo.filter(p => p.idcliente === c.idcliente).map(enrichPrestamo);
    const prestamosActivos = prestamosLector.filter(p => p.condicion).length;
    const multasAcumuladas = prestamosLector.reduce((sum, p) => sum + (p.multa_calculada || 0), 0);

    return {
      ...c,
      clase_bdoo: lectorObj.getNombreClaseBDOO(),
      dias_max_prestamo: lectorObj.getDiasMaximoPrestamo(),
      max_ejemplares: lectorObj.getMaximoEjemplaresSimultaneos(),
      tarifa_multa_diaria: lectorObj.getTarifaMultaDiariaBase(),
      total_prestamos: prestamosLector.length,
      prestamos_activos: prestamosActivos,
      multas_acumuladas: Number(multasAcumuladas.toFixed(2))
    };
  };

  // ---------------- API ROUTES ----------------

  // Reset base de datos
  app.post('/api/reset', (_req: Request, res: Response) => {
    db = JSON.parse(JSON.stringify(initialData));
    saveDatabase(db);
    res.json({ success: true, message: 'Base de datos Orientada a Objetos restaurada con datos iniciales.' });
  });

  // Autenticación (RF01)
  app.post('/api/auth/login', (req: Request, res: Response) => {
    const { login, contrasena } = req.body;
    if (!login || !contrasena) {
      return res.status(400).json({ error: 'Credenciales incompletas' });
    }

    const usuario = db.usuario.find(
      u => u.login.toLowerCase() === login.trim().toLowerCase() && u.contrasena === contrasena && u.condicion
    );

    if (!usuario) {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos o cuenta inactiva' });
    }

    const { contrasena: _, ...safeUser } = usuario;
    res.json({
      success: true,
      token: `token-session-${usuario.idusuario}-${Date.now()}`,
      usuario: safeUser
    });
  });

  // Métricas y Reportes (RF09)
  app.get('/api/reportes/dashboard', (_req: Request, res: Response) => {
    const totalLibros = db.libro.filter(l => l.condicion).length;
    const ejemplaresDisponibles = db.libro
      .filter(l => l.condicion)
      .reduce((sum, l) => sum + l.cantidad_disponible, 0);

    const ejemplaresPrestados = db.prestamo
      .filter(p => p.condicion)
      .reduce((sum, p) => sum + p.cantidad, 0);

    const prestamosActivos = db.prestamo.filter(p => p.condicion).length;

    const hoy = new Date().toISOString().split('T')[0];
    const prestamosEnriquecidos = db.prestamo.map(enrichPrestamo);

    const prestamosVencidos = prestamosEnriquecidos.filter(
      p => p.condicion && p.fecha_devolucion < hoy
    ).length;

    const totalMultasAcumuladas = Number(
      prestamosEnriquecidos.reduce((sum, p) => sum + (p.multa_calculada || 0), 0).toFixed(2)
    );
    const prestamosConMulta = prestamosEnriquecidos.filter(p => (p.multa_calculada || 0) > 0).length;

    const totalClientes = db.cliente.filter(c => c.condicion).length;
    const totalUsuarios = db.usuario.filter(u => u.condicion).length;

    // Conteo de préstamos por libro
    const prestamosPorLibroMap: Record<number, number> = {};
    db.prestamo.forEach(p => {
      prestamosPorLibroMap[p.idlibro] = (prestamosPorLibroMap[p.idlibro] || 0) + p.cantidad;
    });

    const librosMasPrestados = Object.entries(prestamosPorLibroMap)
      .map(([idlibroStr, count]) => {
        const idlibro = Number(idlibroStr);
        const libro = db.libro.find(l => l.idlibro === idlibro);
        const libroObj = libro ? instanciarObjetoLibro(libro) : null;
        const autor = libro ? db.autor.find(a => a.idautor === libro.idautor) : null;
        const categoria = libro ? db.categoria.find(c => c.idcategoria === libro.idcategoria) : null;

        return {
          idlibro,
          titulo: libro ? libro.titulo : 'Desconocido',
          autor: autor ? autor.nombre : 'Varios',
          categoria: categoria ? categoria.nombre : 'General',
          clase_bdoo: libroObj ? libroObj.getNombreClaseBDOO() : 'ObjetoLibroBase',
          prestamosCount: count,
          disponibles: libro ? libro.cantidad_disponible : 0
        };
      })
      .sort((a, b) => b.prestamosCount - a.prestamosCount)
      .slice(0, 5);

    // Préstamos por tipo de cliente (subclases BDOO)
    const tipoClienteMap: Record<string, number> = {
      estudiante: 0,
      docente: 0,
      publico_general: 0
    };

    db.prestamo.forEach(p => {
      const cliente = db.cliente.find(c => c.idcliente === p.idcliente);
      if (cliente && cliente.tipo) {
        const key = cliente.tipo === 'administrativo' ? 'publico_general' : cliente.tipo;
        tipoClienteMap[key] = (tipoClienteMap[key] || 0) + p.cantidad;
      }
    });

    const prestamosPorTipoCliente = [
      {
        tipo: 'Estudiantes',
        clase_bdoo: 'LectorEstudiante',
        cantidad: tipoClienteMap.estudiante || 0
      },
      {
        tipo: 'Docentes',
        clase_bdoo: 'LectorDocente',
        cantidad: tipoClienteMap.docente || 0
      },
      {
        tipo: 'Público General',
        clase_bdoo: 'LectorPublicoGeneral',
        cantidad: tipoClienteMap.publico_general || 0
      }
    ];

    const prestamosRecientes = prestamosEnriquecidos
      .slice(-6)
      .reverse();

    const metrics: DashboardMetrics = {
      totalLibros,
      ejemplaresDisponibles,
      ejemplaresPrestados,
      prestamosActivos,
      prestamosVencidos,
      totalClientes,
      totalUsuarios,
      totalMultasAcumuladas,
      prestamosConMulta,
      librosMasPrestados,
      prestamosPorTipoCliente,
      prestamosRecientes
    };

    res.json(metrics);
  });

  // Categorías (RF03)
  app.get('/api/categorias', (_req: Request, res: Response) => {
    res.json(db.categoria);
  });

  app.post('/api/categorias', (req: Request, res: Response) => {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    const newId = db.categoria.length > 0 ? Math.max(...db.categoria.map(c => c.idcategoria)) + 1 : 1;
    const item = {
      idcategoria: newId,
      nombre: nombre.trim(),
      descripcion: descripcion || '',
      condicion: true
    };
    db.categoria.push(item);
    saveDatabase(db);
    res.status(201).json(item);
  });

  app.put('/api/categorias/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.categoria.findIndex(c => c.idcategoria === id);
    if (idx === -1) return res.status(404).json({ error: 'Categoría no encontrada' });

    db.categoria[idx] = {
      ...db.categoria[idx],
      ...req.body,
      idcategoria: id
    };
    saveDatabase(db);
    res.json(db.categoria[idx]);
  });

  // Editoriales (RF04)
  app.get('/api/editoriales', (_req: Request, res: Response) => {
    res.json(db.editorial);
  });

  app.post('/api/editoriales', (req: Request, res: Response) => {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    const newId = db.editorial.length > 0 ? Math.max(...db.editorial.map(e => e.ideditorial)) + 1 : 1;
    const item = {
      ideditorial: newId,
      nombre: nombre.trim(),
      descripcion: descripcion || '',
      condicion: true
    };
    db.editorial.push(item);
    saveDatabase(db);
    res.status(201).json(item);
  });

  app.put('/api/editoriales/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.editorial.findIndex(e => e.ideditorial === id);
    if (idx === -1) return res.status(404).json({ error: 'Editorial no encontrada' });

    db.editorial[idx] = {
      ...db.editorial[idx],
      ...req.body,
      ideditorial: id
    };
    saveDatabase(db);
    res.json(db.editorial[idx]);
  });

  // Autores
  app.get('/api/autores', (_req: Request, res: Response) => {
    res.json(db.autor);
  });

  app.post('/api/autores', (req: Request, res: Response) => {
    const { nombre, descripcion } = req.body;
    if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' });

    const newId = db.autor.length > 0 ? Math.max(...db.autor.map(a => a.idautor)) + 1 : 1;
    const item = {
      idautor: newId,
      nombre: nombre.trim(),
      descripcion: descripcion || '',
      condicion: true
    };
    db.autor.push(item);
    saveDatabase(db);
    res.status(201).json(item);
  });

  app.put('/api/autores/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.autor.findIndex(a => a.idautor === id);
    if (idx === -1) return res.status(404).json({ error: 'Autor no encontrado' });

    db.autor[idx] = {
      ...db.autor[idx],
      ...req.body,
      idautor: id
    };
    saveDatabase(db);
    res.json(db.autor[idx]);
  });

  // Libros como Objetos Persistentes (RF05 + BDOO)
  app.get('/api/libros', (req: Request, res: Response) => {
    let result = db.libro.map(enrichLibro);

    const { q, idcategoria, tipo_objeto, soloDisponibles, estado } = req.query;

    if (estado === 'activo') {
      result = result.filter(l => l.condicion);
    } else if (estado === 'inactivo') {
      result = result.filter(l => !l.condicion);
    }

    if (idcategoria) {
      result = result.filter(l => l.idcategoria === Number(idcategoria));
    }

    if (tipo_objeto && typeof tipo_objeto === 'string') {
      result = result.filter(l => l.tipo_objeto === tipo_objeto);
    }

    if (soloDisponibles === 'true') {
      result = result.filter(l => l.cantidad_disponible > 0 && l.condicion);
    }

    if (q && typeof q === 'string') {
      const term = q.toLowerCase().trim();
      result = result.filter(l =>
        l.titulo.toLowerCase().includes(term) ||
        (l.isbn && l.isbn.toLowerCase().includes(term)) ||
        (l.autor_nombre && l.autor_nombre.toLowerCase().includes(term)) ||
        (l.categoria_nombre && l.categoria_nombre.toLowerCase().includes(term)) ||
        (l.clase_bdoo && l.clase_bdoo.toLowerCase().includes(term)) ||
        (l.descripcion && l.descripcion.toLowerCase().includes(term))
      );
    }

    res.json(result);
  });

  app.get('/api/libros/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const libro = db.libro.find(l => l.idlibro === id);
    if (!libro) return res.status(404).json({ error: 'Libro no encontrado' });
    res.json(enrichLibro(libro));
  });

  app.post('/api/libros', (req: Request, res: Response) => {
    const {
      isbn,
      tipo_objeto,
      titulo,
      idcategoria,
      ideditorial,
      idautor,
      year_edicion,
      numero_paginas,
      formato,
      peso,
      descripcion,
      imagen,
      cantidad_disponible,
      nivel_educativo,
      genero_literario,
      solo_consulta_sala
    } = req.body;

    if (!isbn || !String(isbn).trim()) {
      return res.status(400).json({ error: 'El código ISBN es obligatorio para registrar un libro' });
    }
    if (!titulo) return res.status(400).json({ error: 'El título del libro es obligatorio' });

    const cleanIsbn = String(isbn).trim();
    const isbnDuplicado = db.libro.some(
      l => l.isbn && l.isbn.replace(/[-\s]/g, '').toLowerCase() === cleanIsbn.replace(/[-\s]/g, '').toLowerCase()
    );
    if (isbnDuplicado) {
      return res.status(400).json({ error: `Ya existe un libro registrado con el ISBN "${cleanIsbn}"` });
    }

    const catNum = idcategoria ? Number(idcategoria) : null;
    const resolvedTipo = tipo_objeto || inferirTipoObjetoLibro(catNum, titulo);

    const newId = db.libro.length > 0 ? Math.max(...db.libro.map(l => l.idlibro)) + 1 : 1;
    const rawLibro: Libro = {
      idlibro: newId,
      isbn: cleanIsbn,
      tipo_objeto: resolvedTipo,
      titulo: titulo.trim(),
      idcategoria: catNum,
      ideditorial: ideditorial ? Number(ideditorial) : null,
      idautor: idautor ? Number(idautor) : null,
      year_edicion: year_edicion || new Date().getFullYear().toString(),
      numero_paginas: Number(numero_paginas) || 100,
      formato: formato || 'Rústica',
      peso: Number(peso) || 0.35,
      descripcion: descripcion || '',
      imagen: imagen || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600',
      cantidad_disponible: Math.max(0, Number(cantidad_disponible) || 1),
      condicion: true,
      nivel_educativo: nivel_educativo || undefined,
      genero_literario: genero_literario || undefined,
      solo_consulta_sala: Boolean(solo_consulta_sala)
    };

    // Instanciar mediante la jerarquía BDOO antes de persistir
    const libroObj = instanciarObjetoLibro(rawLibro);
    const persisted = libroObj.toPersistence();

    db.libro.push(persisted);
    saveDatabase(db);
    res.status(201).json(enrichLibro(persisted));
  });

  app.put('/api/libros/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.libro.findIndex(l => l.idlibro === id);
    if (idx === -1) return res.status(404).json({ error: 'Libro no encontrado' });

    if (req.body.isbn !== undefined) {
      const cleanIsbn = String(req.body.isbn).trim();
      if (!cleanIsbn) {
        return res.status(400).json({ error: 'El código ISBN no puede quedar vacío' });
      }
      const isbnDuplicado = db.libro.some(
        l =>
          l.idlibro !== id &&
          l.isbn &&
          l.isbn.replace(/[-\s]/g, '').toLowerCase() === cleanIsbn.replace(/[-\s]/g, '').toLowerCase()
      );
      if (isbnDuplicado) {
        return res.status(400).json({ error: `Otro libro ya utiliza el ISBN "${cleanIsbn}"` });
      }
      req.body.isbn = cleanIsbn;
    }

    const updatedRaw: Libro = {
      ...db.libro[idx],
      ...req.body,
      idlibro: id,
      cantidad_disponible: req.body.cantidad_disponible !== undefined ? Number(req.body.cantidad_disponible) : db.libro[idx].cantidad_disponible
    };

    const libroObj = instanciarObjetoLibro(updatedRaw);
    db.libro[idx] = libroObj.toPersistence();

    saveDatabase(db);
    res.json(enrichLibro(db.libro[idx]));
  });

  // Clientes / Lectores (RF06 + Herencia BDOO)
  app.get('/api/clientes', (req: Request, res: Response) => {
    let result = db.cliente.map(enrichCliente);
    const { tipo, q, soloActivos } = req.query;

    if (soloActivos === 'true') {
      result = result.filter(c => c.condicion);
    }
    if (tipo && typeof tipo === 'string') {
      result = result.filter(c => c.tipo === tipo);
    }
    if (q && typeof q === 'string') {
      const term = q.toLowerCase();
      result = result.filter(c =>
        c.nombre.toLowerCase().includes(term) ||
        (c.email && c.email.toLowerCase().includes(term)) ||
        (c.grado && c.grado.toLowerCase().includes(term))
      );
    }

    res.json(result);
  });

  // Historial de préstamos por usuario/lector
  app.get('/api/clientes/:id/historial', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const cliente = db.cliente.find(c => c.idcliente === id);
    if (!cliente) return res.status(404).json({ error: 'Lector no encontrado' });

    const historial = db.prestamo
      .filter(p => p.idcliente === id)
      .map(enrichPrestamo)
      .sort((a, b) => new Date(b.fecha_prestamo).getTime() - new Date(a.fecha_prestamo).getTime());

    res.json({
      cliente: enrichCliente(cliente),
      historial
    });
  });

  app.post('/api/clientes', (req: Request, res: Response) => {
    const { nombre, tipo, dni, grado, nivel, telefono, email } = req.body;
    if (!nombre || !tipo) {
      return res.status(400).json({ error: 'Nombre y tipo de lector son obligatorios' });
    }

    const newId = db.cliente.length > 0 ? Math.max(...db.cliente.map(c => c.idcliente)) + 1 : 1;
    const newCliente: Cliente = {
      idcliente: newId,
      nombre: nombre.trim(),
      tipo,
      dni: dni || '',
      grado: grado || '',
      nivel: nivel || '',
      telefono: telefono || '',
      email: email || '',
      condicion: true
    };

    db.cliente.push(newCliente);
    saveDatabase(db);
    res.status(201).json(enrichCliente(newCliente));
  });

  app.put('/api/clientes/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.cliente.findIndex(c => c.idcliente === id);
    if (idx === -1) return res.status(404).json({ error: 'Lector no encontrado' });

    db.cliente[idx] = {
      ...db.cliente[idx],
      ...req.body,
      idcliente: id
    };
    saveDatabase(db);
    res.json(enrichCliente(db.cliente[idx]));
  });

  // Usuarios / Personal (RF02)
  app.get('/api/usuarios', (_req: Request, res: Response) => {
    const safeUsers = db.usuario.map(({ contrasena, ...u }) => u);
    res.json(safeUsers);
  });

  app.post('/api/usuarios', (req: Request, res: Response) => {
    const { dni, nombre, direccion, fecha_nacimiento, telefono, email, login, contrasena } = req.body;
    if (!dni || !nombre || !login || !contrasena) {
      return res.status(400).json({ error: 'DNI, Nombre, Login y Contraseña son obligatorios' });
    }

    if (db.usuario.some(u => u.dni === dni)) {
      return res.status(400).json({ error: 'Ya existe un usuario con este DNI' });
    }
    if (db.usuario.some(u => u.login.toLowerCase() === login.trim().toLowerCase())) {
      return res.status(400).json({ error: 'El nombre de login ya está en uso' });
    }

    const newId = db.usuario.length > 0 ? Math.max(...db.usuario.map(u => u.idusuario)) + 1 : 1;
    const newUsuario = {
      idusuario: newId,
      dni: dni.trim(),
      nombre: nombre.trim(),
      direccion: direccion || '',
      fecha_nacimiento: fecha_nacimiento || '',
      telefono: telefono || '',
      email: email || '',
      login: login.trim().toLowerCase(),
      contrasena,
      condicion: true
    };

    db.usuario.push(newUsuario);
    saveDatabase(db);

    const { contrasena: _, ...safeUser } = newUsuario;
    res.status(201).json(safeUser);
  });

  app.put('/api/usuarios/:id', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const idx = db.usuario.findIndex(u => u.idusuario === id);
    if (idx === -1) return res.status(404).json({ error: 'Usuario no encontrado' });

    const updated = {
      ...db.usuario[idx],
      ...req.body,
      idusuario: id
    };

    if (!req.body.contrasena) {
      updated.contrasena = db.usuario[idx].contrasena;
    }

    db.usuario[idx] = updated;
    saveDatabase(db);

    const { contrasena: _, ...safeUser } = updated;
    res.json(safeUser);
  });

  // Préstamos (RF07 y RF08 + Cálculo automático de multas BDOO)
  app.get('/api/prestamos', (req: Request, res: Response) => {
    let result = db.prestamo.map(enrichPrestamo);
    const { estado, q, idcliente, fecha } = req.query;
    const hoy = new Date().toISOString().split('T')[0];

    if (estado === 'activos') {
      result = result.filter(p => p.condicion);
    } else if (estado === 'devueltos') {
      result = result.filter(p => !p.condicion);
    } else if (estado === 'vencidos') {
      result = result.filter(p => p.condicion && p.fecha_devolucion < hoy);
    }

    if (idcliente) {
      result = result.filter(p => p.idcliente === Number(idcliente));
    }

    if (fecha && typeof fecha === 'string') {
      result = result.filter(p => p.fecha_prestamo === fecha || p.fecha_devolucion_real === fecha);
    }

    if (q && typeof q === 'string') {
      const term = q.toLowerCase();
      result = result.filter(p =>
        (p.libro_titulo && p.libro_titulo.toLowerCase().includes(term)) ||
        (p.cliente_nombre && p.cliente_nombre.toLowerCase().includes(term)) ||
        (p.observacion && p.observacion.toLowerCase().includes(term))
      );
    }

    result.sort((a, b) => new Date(b.fecha_prestamo).getTime() - new Date(a.fecha_prestamo).getTime());
    res.json(result);
  });

  // Registrar Préstamo (RF07 usando comportamiento encapsulado en ObjetoLibroBase)
  app.post('/api/prestamos', (req: Request, res: Response) => {
    const { idlibro, idcliente, idusuario, fecha_prestamo, fecha_devolucion, cantidad, observacion } = req.body;

    if (!idlibro || !idcliente || !idusuario) {
      return res.status(400).json({ error: 'Libro, lector y bibliotecario son obligatorios' });
    }

    const cant = Math.max(1, Number(cantidad) || 1);

    // Validar Libro y disponibilidad mediante ObjetoLibroBase
    const libroIdx = db.libro.findIndex(l => l.idlibro === Number(idlibro));
    if (libroIdx === -1) {
      return res.status(404).json({ error: 'El libro seleccionado no existe' });
    }

    const libroObj = instanciarObjetoLibro(db.libro[libroIdx]);
    if (!libroObj.condicion) {
      return res.status(400).json({ error: 'El libro se encuentra inactivo en el catálogo' });
    }

    if (!libroObj.tieneDisponibilidad(cant)) {
      return res.status(400).json({
        error: `Stock insuficiente. Solo quedan ${libroObj.cantidadDisponible} ejemplar(es) disponible(s).`
      });
    }

    // Validar Lector activo mediante LectorBase
    const cliente = db.cliente.find(c => c.idcliente === Number(idcliente));
    if (!cliente || !cliente.condicion) {
      return res.status(400).json({ error: 'El lector no existe o se encuentra inactivo' });
    }
    const lectorObj = instanciarObjetoLector(cliente);

    // Descontar stock invocando método encapsulado del objeto libro
    libroObj.descontarEjemplares(cant);
    db.libro[libroIdx] = libroObj.toPersistence();

    const hoy = new Date().toISOString().split('T')[0];
    const diasSugeridos = lectorObj.calcularDiasPrestamoParaLibro(libroObj);
    const defaultDev = new Date(Date.now() + diasSugeridos * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    const newId = db.prestamo.length > 0 ? Math.max(...db.prestamo.map(p => p.idprestamo)) + 1 : 1;
    const newPrestamo: Prestamo = {
      idprestamo: newId,
      idlibro: Number(idlibro),
      idcliente: Number(idcliente),
      idusuario: Number(idusuario),
      fecha_prestamo: fecha_prestamo || hoy,
      fecha_devolucion: fecha_devolucion || defaultDev,
      fecha_devolucion_real: null,
      cantidad: cant,
      observacion: observacion || '',
      condicion: true
    };

    db.prestamo.push(newPrestamo);
    saveDatabase(db);

    res.status(201).json(enrichPrestamo(newPrestamo));
  });

  // Registrar Devolución de Libros y Cálculo Automático de Multa (RF08 + BDOO)
  app.post('/api/prestamos/:id/devolucion', (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const prestamoIdx = db.prestamo.findIndex(p => p.idprestamo === id);

    if (prestamoIdx === -1) {
      return res.status(404).json({ error: 'Préstamo no encontrado' });
    }

    const prestamo = db.prestamo[prestamoIdx];
    if (!prestamo.condicion) {
      return res.status(400).json({ error: 'Este préstamo ya fue registrado como devuelto con anterioridad' });
    }

    // Reintegrar stock al libro invocando método encapsulado en ObjetoLibroBase
    const libroIdx = db.libro.findIndex(l => l.idlibro === prestamo.idlibro);
    if (libroIdx !== -1) {
      const libroObj = instanciarObjetoLibro(db.libro[libroIdx]);
      libroObj.reponerEjemplares(prestamo.cantidad);
      db.libro[libroIdx] = libroObj.toPersistence();
    }

    // Marcar como devuelto y calcular multa final si se entregó fuera de la fecha límite
    const hoy = req.body.fecha_devolucion_real || new Date().toISOString().split('T')[0];
    db.prestamo[prestamoIdx].condicion = false;
    db.prestamo[prestamoIdx].fecha_devolucion_real = hoy;

    const libro = libroIdx !== -1 ? db.libro[libroIdx] : null;
    const cliente = db.cliente.find(c => c.idcliente === prestamo.idcliente) || null;
    const prestamoObj = new ObjetoPrestamo(db.prestamo[prestamoIdx], libro, cliente);

    const diasRetraso = prestamoObj.calcularDiasRetraso(hoy);
    const multaFinal = prestamoObj.calcularMulta(hoy);

    db.prestamo[prestamoIdx].dias_retraso = diasRetraso;
    db.prestamo[prestamoIdx].multa_calculada = multaFinal;
    db.prestamo[prestamoIdx].tarifa_diaria_aplicada = prestamoObj.getTarifaDiariaPolimorfica();

    if (req.body.observacion) {
      const notaMulta = multaFinal > 0 ? ` · Multa por ${diasRetraso}d de retraso: S/ ${multaFinal.toFixed(2)}` : '';
      db.prestamo[prestamoIdx].observacion = `${db.prestamo[prestamoIdx].observacion || ''} [Devolución: ${req.body.observacion}${notaMulta}]`.trim();
    }

    saveDatabase(db);
    res.json({
      success: true,
      message:
        multaFinal > 0
          ? `Devolución registrada con ${diasRetraso} día(s) de retraso. Multa calculada: S/ ${multaFinal.toFixed(2)}.`
          : 'Devolución registrada puntualmente sin cargos por mora y stock reincorporado.',
      prestamo: enrichPrestamo(db.prestamo[prestamoIdx])
    });
  });

  // ---------------- VITE MIDDLEWARE / STATIC FILES ----------------
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor BDOO de Biblioteca iniciado en http://0.0.0.0:${PORT}`);
  });
}

startServer();
