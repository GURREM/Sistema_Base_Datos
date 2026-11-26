/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DatabaseState } from '../types/index.ts';

export const initialData: DatabaseState = {
  categoria: [
    {
      idcategoria: 1,
      nombre: "Literatura Peruana",
      descripcion: "Obras clásicas y contemporáneas de la narrativa, poesía y ensayo peruano.",
      condicion: true
    },
    {
      idcategoria: 2,
      nombre: "Literatura Universal",
      descripcion: "Clásicos fundamentales de la literatura hispanoamericana y mundial.",
      condicion: true
    },
    {
      idcategoria: 3,
      nombre: "Matemáticas y Ciencias Exactas",
      descripcion: "Textos de aritmética, álgebra, geometría, trigonometría y física escolar.",
      condicion: true
    },
    {
      idcategoria: 4,
      nombre: "Historia y Ciencias Sociales",
      descripcion: "Historia del Perú, geografía, economía y formación cívica y ciudadana.",
      condicion: true
    },
    {
      idcategoria: 5,
      nombre: "Comunicación y Gramática",
      descripcion: "Comprensión lectora, redacción, lingüística y literatura para educación básica.",
      condicion: true
    },
    {
      idcategoria: 6,
      nombre: "Ciencia, Tecnología y Ambiente",
      descripcion: "Biología, química, ecología y experimentos de laboratorio escolar.",
      condicion: true
    }
  ],

  editorial: [
    {
      ideditorial: 1,
      nombre: "Santillana Perú",
      descripcion: "Textos escolares alineados al Currículo Nacional del Ministerio de Educación.",
      condicion: true
    },
    {
      ideditorial: 2,
      nombre: "Editorial Bruño",
      descripcion: "Material pedagógico y textos de lectura escolar y humanidades.",
      condicion: true
    },
    {
      ideditorial: 3,
      nombre: "Editorial Lumbreras",
      descripcion: "Colecciones de ciencias exactas, ciencias naturales y preparación preuniversitaria.",
      condicion: true
    },
    {
      ideditorial: 4,
      nombre: "Peisa (Promoción Editorial Inca)",
      descripcion: "Ediciones de alta calidad de la literatura peruana contemporánea.",
      condicion: true
    },
    {
      ideditorial: 5,
      nombre: "Alfaguara Juvenil",
      descripcion: "Narrativa para jóvenes lectores y fomento del plan lector.",
      condicion: true
    },
    {
      ideditorial: 6,
      nombre: "Editorial Navarrete",
      descripcion: "Diccionarios, enciclopedias y material didáctico escolar.",
      condicion: true
    }
  ],

  autor: [
    {
      idautor: 1,
      nombre: "Mario Vargas Llosa",
      descripcion: "Premio Nobel de Literatura 2010. Máximo exponente de la narrativa peruana e hispanoamericana.",
      condicion: true
    },
    {
      idautor: 2,
      nombre: "José María Arguedas",
      descripcion: "Escritor, antropólogo y poeta andino. Retrata la diversidad cultural y el indigenismo peruano.",
      condicion: true
    },
    {
      idautor: 3,
      nombre: "César Vallejo",
      descripcion: "Uno de los más grandes poetas universales del siglo XX, autor de Los Heraldos Negros y Trilce.",
      condicion: true
    },
    {
      idautor: 4,
      nombre: "Julio Ramón Ribeyro",
      descripcion: "Maestro del cuento peruano y latinoamericano, autor de La palabra del mudo.",
      condicion: true
    },
    {
      idautor: 5,
      nombre: "Clorinda Matto de Turner",
      descripcion: "Pionera de la novela indigenista peruana, autora insigne de Aves sin nido.",
      condicion: true
    },
    {
      idautor: 6,
      nombre: "Jorge Basadre Grohmann",
      descripcion: "Ilustre historiador tacneño, autor de la Historia de la República del Perú.",
      condicion: true
    },
    {
      idautor: 7,
      nombre: "Equipo Pedagógico Lumbreras",
      descripcion: "Especialistas en pedagogía de matemáticas y ciencias básicas.",
      condicion: true
    },
    {
      idautor: 8,
      nombre: "Antoine de Saint-Exupéry",
      descripcion: "Aviador y escritor francés, creador del clásico atemporal El Principito.",
      condicion: true
    }
  ],

  libro: [
    {
      idlibro: 1,
      isbn: "978-612-4039-01-0",
      tipo_objeto: "literatura",
      genero_literario: "Novela Indigenista",
      idcategoria: 1,
      ideditorial: 4,
      idautor: 2,
      titulo: "Los ríos profundos",
      year_edicion: "2018",
      numero_paginas: 290,
      formato: "Rústica",
      peso: 0.38,
      descripcion: "Estante Literario A-1, Nivel 2. Ejemplar del Plan Lector 4to de Secundaria.",
      imagen: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 5,
      condicion: true
    },
    {
      idlibro: 2,
      isbn: "978-612-4349-18-8",
      tipo_objeto: "literatura",
      genero_literario: "Narrativa Urbana",
      idcategoria: 1,
      ideditorial: 5,
      idautor: 1,
      titulo: "La ciudad y los perros",
      year_edicion: "2019",
      numero_paginas: 432,
      formato: "Tapa blanda",
      peso: 0.52,
      descripcion: "Estante Literario A-1, Nivel 1. Lectura recomendada para 5to de Secundaria.",
      imagen: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 3,
      condicion: true
    },
    {
      idlibro: 3,
      isbn: "978-9972-1-1942-2",
      tipo_objeto: "literatura",
      genero_literario: "Cuento Escolar",
      idcategoria: 1,
      ideditorial: 2,
      idautor: 3,
      titulo: "Paco Yunque y otros relatos",
      year_edicion: "2021",
      numero_paginas: 128,
      formato: "Rústica ilustrada",
      peso: 0.22,
      descripcion: "Estante Infantil/Juvenil B-1, Nivel 3. Lectura de 1ro y 2do de Secundaria.",
      imagen: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 8,
      condicion: true
    },
    {
      idlibro: 4,
      isbn: "978-612-4039-45-4",
      tipo_objeto: "literatura",
      genero_literario: "Antología de Cuentos",
      idcategoria: 1,
      ideditorial: 4,
      idautor: 4,
      titulo: "La palabra del mudo (Antología)",
      year_edicion: "2020",
      numero_paginas: 360,
      formato: "Tapa rústica",
      peso: 0.45,
      descripcion: "Estante Literario A-2, Nivel 2. Colección de cuentos de la costa y Lima.",
      imagen: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 4,
      condicion: true
    },
    {
      idlibro: 5,
      isbn: "978-612-307-891-1",
      tipo_objeto: "academico",
      nivel_educativo: "Secundaria / Preuniversitario",
      idcategoria: 3,
      ideditorial: 3,
      idautor: 7,
      titulo: "Álgebra Teórico-Práctica Tomo I",
      year_edicion: "2022",
      numero_paginas: 560,
      formato: "Tapa blanda",
      peso: 0.85,
      descripcion: "Estante Ciencias C-1, Nivel 1. Consulta matemática y olimpiadas escolares.",
      imagen: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 6,
      condicion: true
    },
    {
      idlibro: 6,
      isbn: "978-612-307-912-3",
      tipo_objeto: "academico",
      nivel_educativo: "Secundaria / Olimpiadas",
      idcategoria: 3,
      ideditorial: 3,
      idautor: 7,
      titulo: "Geometría Plana y del Espacio",
      year_edicion: "2021",
      numero_paginas: 620,
      formato: "Tapa blanda",
      peso: 0.90,
      descripcion: "Estante Ciencias C-1, Nivel 2. Incluye problemas resueltos y propuestos.",
      imagen: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 2,
      condicion: true
    },
    {
      idlibro: 7,
      isbn: "978-9972-847-55-4",
      tipo_objeto: "referencia",
      solo_consulta_sala: false,
      idcategoria: 4,
      ideditorial: 6,
      idautor: 6,
      titulo: "Historia de la República del Perú (Compendio Escolar)",
      year_edicion: "2019",
      numero_paginas: 480,
      formato: "Tapa dura",
      peso: 0.98,
      descripcion: "Estante Historia D-2, Nivel 2. Obra magna para consulta de Ciencias Sociales.",
      imagen: "https://images.unsplash.com/photo-1461360370896-922624d12aa1?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 4,
      condicion: true
    },
    {
      idlibro: 8,
      isbn: "978-612-01-0984-7",
      tipo_objeto: "academico",
      nivel_educativo: "3ro de Secundaria",
      idcategoria: 5,
      ideditorial: 1,
      idautor: 3,
      titulo: "Comunicación y Lenguaje 3º Secundaria",
      year_edicion: "2023",
      numero_paginas: 240,
      formato: "Anillado / Rústica",
      peso: 0.40,
      descripcion: "Estante Pedagógico B-3, Nivel 1. Guía escolar y actividades de redacción.",
      imagen: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 10,
      condicion: true
    },
    {
      idlibro: 9,
      isbn: "978-612-4349-62-1",
      tipo_objeto: "literatura",
      genero_literario: "Fábula Filosófica",
      idcategoria: 2,
      ideditorial: 5,
      idautor: 8,
      titulo: "El Principito",
      year_edicion: "2022",
      numero_paginas: 112,
      formato: "Tapa dura con acuarelas",
      peso: 0.28,
      descripcion: "Estante Clásicos A-3, Nivel 3. Lectura universal con ilustraciones originales.",
      imagen: "https://images.unsplash.com/photo-1532012164546-f432f2e3edd3?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 7,
      condicion: true
    },
    {
      idlibro: 10,
      isbn: "978-9972-1-2084-8",
      tipo_objeto: "literatura",
      genero_literario: "Novela Realista",
      idcategoria: 1,
      ideditorial: 2,
      idautor: 5,
      titulo: "Aves sin nido",
      year_edicion: "2020",
      numero_paginas: 224,
      formato: "Rústica",
      peso: 0.32,
      descripcion: "Estante Literatura Peruana A-2, Nivel 1. Novela fundamental del indigenismo.",
      imagen: "https://images.unsplash.com/photo-1476275466078-4007374efbbe?auto=format&fit=crop&q=80&w=600",
      cantidad_disponible: 3,
      condicion: true
    }
  ],

  usuario: [
    {
      idusuario: 1,
      dni: "02847192",
      nombre: "Juan Carlos Morales Silva",
      direccion: "Urb. Miraflores Mz. D Lote 14, Piura",
      fecha_nacimiento: "1984-05-18",
      telefono: "969451230",
      email: "jmorales@rosalesortega.edu.pe",
      login: "admin",
      contrasena: "admin123",
      condicion: true
    },
    {
      idusuario: 2,
      dni: "45912834",
      nombre: "María Elena Córdova Pintado",
      direccion: "Av. Grau 820, Piura Centro",
      fecha_nacimiento: "1992-11-24",
      telefono: "968312094",
      email: "mcordova@rosalesortega.edu.pe",
      login: "auxiliar",
      contrasena: "biblio2024",
      condicion: true
    }
  ],

  cliente: [
    {
      idcliente: 1,
      nombre: "Valeria Sofía Ramos Farfán",
      tipo: "estudiante",
      grado: "4to B",
      nivel: "Secundaria",
      telefono: "972104921",
      email: "valeria.ramos@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 2,
      nombre: "Diego Alonso Seminario Ruiz",
      tipo: "estudiante",
      grado: "5to A",
      nivel: "Secundaria",
      telefono: "956891204",
      email: "diego.seminario@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 3,
      nombre: "Lucía Fernanda Pacherres Gómez",
      tipo: "estudiante",
      grado: "3ro A",
      nivel: "Secundaria",
      telefono: "969324810",
      email: "lucia.pacherres@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 4,
      nombre: "Mateo Sebastián Albán Castillo",
      tipo: "estudiante",
      grado: "2do C",
      nivel: "Secundaria",
      telefono: "948120391",
      email: "mateo.alban@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 5,
      nombre: "Prof. Pedro Mendoza Chunga",
      tipo: "docente",
      grado: "Área de Comunicación",
      nivel: "Secundaria",
      telefono: "969012948",
      email: "pmendoza@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 6,
      nombre: "Prof. Rosa Yarlequé Huamán",
      tipo: "docente",
      grado: "Área de Matemáticas",
      nivel: "Secundaria",
      telefono: "958194022",
      email: "ryarleque@rosalesortega.edu.pe",
      condicion: true
    },
    {
      idcliente: 7,
      nombre: "Lic. Carmen Zapata Vílchez",
      tipo: "publico_general",
      grado: "Comunidad / Exalumna",
      nivel: "Externo",
      telefono: "968392019",
      email: "czapata@gmail.com",
      condicion: true
    },
    {
      idcliente: 8,
      nombre: "Sr. Roberto Carlos Valladolid Sosa",
      tipo: "publico_general",
      grado: "Padre de Familia / Lector Externo",
      nivel: "Comunidad",
      telefono: "973418290",
      email: "rvalladolid@hotmail.com",
      condicion: true
    }
  ],

  prestamo: [
    {
      idprestamo: 1,
      idlibro: 1, // Los ríos profundos
      idcliente: 1, // Valeria Ramos
      idusuario: 1,
      fecha_prestamo: "2026-11-20",
      fecha_devolucion: "2026-12-04",
      fecha_devolucion_real: null,
      cantidad: 1,
      observacion: "Préstamo para lectura del Plan Lector Bimestral.",
      condicion: true // Activo vigente
    },
    {
      idprestamo: 2,
      idlibro: 5, // Álgebra Tomo I
      idcliente: 6, // Prof. Rosa Yarlequé
      idusuario: 1,
      fecha_prestamo: "2026-11-18",
      fecha_devolucion: "2026-12-03",
      fecha_devolucion_real: null,
      cantidad: 2,
      observacion: "Material para preparación del equipo de Olimpiada Nacional Escolar de Matemática.",
      condicion: true // Activo vigente
    },
    {
      idprestamo: 3,
      idlibro: 7, // Historia de la República (Referencia)
      idcliente: 2, // Diego Seminario (Estudiante)
      idusuario: 2,
      fecha_prestamo: "2026-11-10",
      fecha_devolucion: "2026-11-18", // Vencido a fecha de hoy (7 días de retraso)
      fecha_devolucion_real: null,
      cantidad: 1,
      observacion: "Monografía sobre el centenario de la independencia. Notificado por WhatsApp.",
      condicion: true // Activo pero vencido
    },
    {
      idprestamo: 4,
      idlibro: 3, // Paco Yunque (Literatura)
      idcliente: 7, // Lic. Carmen Zapata (Público General)
      idusuario: 2,
      fecha_prestamo: "2026-11-12",
      fecha_devolucion: "2026-11-19", // Vencido a fecha de hoy (6 días de retraso)
      fecha_devolucion_real: null,
      cantidad: 1,
      observacion: "Consulta externa autorizada por biblioteca.",
      condicion: true // Activo pero vencido
    },
    {
      idprestamo: 5,
      idlibro: 2, // La ciudad y los perros
      idcliente: 5, // Prof. Pedro Mendoza
      idusuario: 1,
      fecha_prestamo: "2026-10-10",
      fecha_devolucion: "2026-10-24",
      fecha_devolucion_real: "2026-10-22",
      cantidad: 1,
      observacion: "Devuelto en excelente estado de conservación.",
      condicion: false // Devuelto a tiempo
    },
    {
      idprestamo: 6,
      idlibro: 9, // El Principito
      idcliente: 3, // Lucía Pacherres
      idusuario: 1,
      fecha_prestamo: "2026-10-12",
      fecha_devolucion: "2026-10-22",
      fecha_devolucion_real: "2026-10-25", // Devuelto con 3 días de retraso
      cantidad: 1,
      observacion: "Devuelto con 3 días de retraso.",
      condicion: false // Devuelto fuera de fecha (con multa histórica)
    },
    {
      idprestamo: 7,
      idlibro: 1, // Los ríos profundos
      idcliente: 2, // Diego Seminario
      idusuario: 2,
      fecha_prestamo: "2026-11-25",
      fecha_devolucion: "2026-11-30",
      fecha_devolucion_real: "2026-11-25",
      cantidad: 1,
      observacion: "Lectura rápida en sala devuelta el mismo día.",
      condicion: false // Devuelto hoy
    }
  ]
};
