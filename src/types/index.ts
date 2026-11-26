/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Categoria {
  idcategoria: number;
  nombre: string;
  descripcion: string;
  condicion: boolean;
}

export interface Editorial {
  ideditorial: number;
  nombre: string;
  descripcion: string;
  condicion: boolean;
}

export interface Autor {
  idautor: number;
  nombre: string;
  descripcion: string;
  condicion: boolean;
}

// Subclases en la jerarquía de herencia de Libro (BDOO)
export type TipoObjetoLibro = 'academico' | 'literatura' | 'referencia';

export interface Libro {
  idlibro: number;
  isbn: string;
  tipo_objeto?: TipoObjetoLibro; // Discriminador de herencia BDOO
  idcategoria: number | null;
  ideditorial: number | null;
  idautor: number | null;
  titulo: string;
  year_edicion: string;
  numero_paginas: number;
  formato: string;
  peso: number;
  descripcion: string; // Ubicación física o referencia
  imagen: string;
  cantidad_disponible: number;
  condicion: boolean;
  // Atributos especializados de subclases BDOO
  nivel_educativo?: string; // LibroAcademico
  genero_literario?: string; // LibroLiteratura
  solo_consulta_sala?: boolean; // LibroReferencia
}

export interface Usuario {
  idusuario: number;
  dni: string;
  nombre: string;
  direccion: string;
  fecha_nacimiento: string;
  telefono: string;
  email: string;
  login: string;
  contrasena?: string;
  condicion: boolean;
}

// Subclases en la jerarquía de herencia de Usuario/Lector (BDOO)
export type ClienteTipo = 'estudiante' | 'docente' | 'publico_general' | 'administrativo';

export interface Cliente {
  idcliente: number;
  nombre: string;
  tipo: ClienteTipo;
  dni?: string; // Para Público General / Docentes
  grado?: string;
  nivel?: string;
  telefono: string;
  email: string;
  condicion: boolean;
}

export interface Prestamo {
  idprestamo: number;
  idlibro: number;
  idcliente: number;
  idusuario: number;
  fecha_prestamo: string;
  fecha_devolucion: string;
  fecha_devolucion_real?: string | null;
  cantidad: number;
  observacion: string;
  condicion: boolean; // TRUE = En préstamo (activo), FALSE = Devuelto
  dias_retraso?: number;
  multa_calculada?: number; // Monto informativo calculado polimórficamente (S/)
  tarifa_diaria_aplicada?: number;
}

// Modelos enriquecidos para vistas y reportes (con metadatos polimórficos BDOO)
export interface LibroEnriquecido extends Libro {
  categoria_nombre?: string;
  editorial_nombre?: string;
  autor_nombre?: string;
  clase_bdoo?: string;
  dias_max_prestamo_base?: number;
  recargo_multa_diaria?: number;
  comportamiento_descripcion?: string;
}

export interface ClienteEnriquecido extends Cliente {
  clase_bdoo?: string;
  dias_max_prestamo?: number;
  max_ejemplares?: number;
  tarifa_multa_diaria?: number;
  total_prestamos?: number;
  prestamos_activos?: number;
  multas_acumuladas?: number;
}

export interface PrestamoEnriquecido extends Prestamo {
  libro_titulo?: string;
  libro_isbn?: string;
  libro_imagen?: string;
  libro_clase_bdoo?: string;
  cliente_nombre?: string;
  cliente_tipo?: ClienteTipo;
  cliente_clase_bdoo?: string;
  cliente_grado?: string;
  cliente_telefono?: string;
  usuario_nombre?: string;
  esta_vencido?: boolean;
  dias_restantes?: number;
  dias_retraso: number;
  multa_calculada: number;
  tarifa_diaria_aplicada: number;
}

export interface DatabaseState {
  categoria: Categoria[];
  editorial: Editorial[];
  autor: Autor[];
  libro: Libro[];
  usuario: Usuario[];
  cliente: Cliente[];
  prestamo: Prestamo[];
}

export interface DashboardMetrics {
  totalLibros: number;
  ejemplaresDisponibles: number;
  ejemplaresPrestados: number;
  prestamosActivos: number;
  prestamosVencidos: number;
  totalClientes: number;
  totalUsuarios: number;
  totalMultasAcumuladas: number;
  prestamosConMulta: number;
  librosMasPrestados: {
    idlibro: number;
    titulo: string;
    autor: string;
    categoria: string;
    clase_bdoo: string;
    prestamosCount: number;
    disponibles: number;
  }[];
  prestamosPorTipoCliente: {
    tipo: string;
    clase_bdoo: string;
    cantidad: number;
  }[];
  prestamosRecientes: PrestamoEnriquecido[];
}
