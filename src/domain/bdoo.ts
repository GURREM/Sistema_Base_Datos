/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Esquema de Clases Persistentes Orientadas a Objetos (BDOO)
 * Aplicando Encapsulamiento, Herencia y Polimorfismo para modelar
 * los distintos tipos de Libros, Usuarios (Lectores) y Préstamos con cálculo de multas.
 */

import {
  Libro,
  TipoObjetoLibro,
  Cliente,
  ClienteTipo,
  Prestamo
} from '../types/index.ts';

// ============================================================================
// 1. JERARQUÍA DE CLASES DE LIBROS (HERENCIA, ENCAPSULAMIENTO Y POLIMORFISMO)
// ============================================================================

export abstract class ObjetoLibroBase {
  protected _datos: Libro;

  constructor(datos: Libro) {
    this._datos = { ...datos };
  }

  // Getters encapsulados
  get idlibro(): number { return this._datos.idlibro; }
  get isbn(): string { return this._datos.isbn; }
  get titulo(): string { return this._datos.titulo; }
  get cantidadDisponible(): number { return this._datos.cantidad_disponible; }
  get condicion(): boolean { return this._datos.condicion; }

  // Métodos polimórficos que cada subclase redefine
  abstract getNombreClaseBDOO(): string;
  abstract getTipoObjeto(): TipoObjetoLibro;
  abstract getDiasMaximoPrestamoBase(): number;
  abstract getRecargoMultaDiaria(): number;
  abstract getComportamientoDescripcion(): string;

  // Comportamiento encapsulado de control de inventario
  public tieneDisponibilidad(cantidadSolicitada: number): boolean {
    return this._datos.condicion && this._datos.cantidad_disponible >= cantidadSolicitada;
  }

  public descontarEjemplares(cantidad: number): void {
    if (!this.tieneDisponibilidad(cantidad)) {
      throw new Error(`Stock insuficiente para "${this._datos.titulo}". Disponibles: ${this._datos.cantidad_disponible}`);
    }
    this._datos.cantidad_disponible -= cantidad;
  }

  public reponerEjemplares(cantidad: number): void {
    this._datos.cantidad_disponible += Math.max(0, cantidad);
  }

  public toPersistence(): Libro {
    return {
      ...this._datos,
      tipo_objeto: this.getTipoObjeto()
    };
  }
}

/**
 * Subclase 1: LibroAcademico (hereda de ObjetoLibroBase)
 * Representa textos escolares de ciencias, matemáticas, historia y gramática.
 */
export class LibroAcademico extends ObjetoLibroBase {
  getNombreClaseBDOO(): string {
    return 'LibroAcademico';
  }
  getTipoObjeto(): TipoObjetoLibro {
    return 'academico';
  }
  getDiasMaximoPrestamoBase(): number {
    return 7; // Préstamo estándar semanal para textos académicos
  }
  getRecargoMultaDiaria(): number {
    return 0.50; // Recargo adicional S/ 0.50 por alta demanda curricular
  }
  getComportamientoDescripcion(): string {
    return `Texto Académico (${this._datos.nivel_educativo || 'Currículo Escolar'}) · Plazo base: 7 días · Recargo mora: +S/ 0.50/día`;
  }
}

/**
 * Subclase 2: LibroLiteratura (hereda de ObjetoLibroBase)
 * Representa obras literarias, novelas, cuentos y plan lector.
 */
export class LibroLiteratura extends ObjetoLibroBase {
  getNombreClaseBDOO(): string {
    return 'LibroLiteratura';
  }
  getTipoObjeto(): TipoObjetoLibro {
    return 'literatura';
  }
  getDiasMaximoPrestamoBase(): number {
    return 14; // Mayor plazo para lectura de obras completas (Plan Lector)
  }
  getRecargoMultaDiaria(): number {
    return 0.00; // Sin recargo adicional sobre la tarifa base del lector
  }
  getComportamientoDescripcion(): string {
    return `Obra Literaria (${this._datos.genero_literario || 'Plan Lector'}) · Plazo extendido: 14 días · Tarifa mora estándar`;
  }
}

/**
 * Subclase 3: LibroReferencia (hereda de ObjetoLibroBase)
 * Representa compendios, enciclopedias, diccionarios y material de consulta rápida.
 */
export class LibroReferencia extends ObjetoLibroBase {
  getNombreClaseBDOO(): string {
    return 'LibroReferencia';
  }
  getTipoObjeto(): TipoObjetoLibro {
    return 'referencia';
  }
  getDiasMaximoPrestamoBase(): number {
    return 3; // Préstamo corto para no desabastecer consulta en sala
  }
  getRecargoMultaDiaria(): number {
    return 1.00; // Recargo mayor S/ 1.00 por día de retraso en obras de referencia
  }
  getComportamientoDescripcion(): string {
    return 'Material de Referencia / Compendio · Préstamo corto: 3 días · Recargo mora: +S/ 1.00/día';
  }
}

/**
 * Factory BDOO para instanciar la subclase polimórfica de Libro correspondiente
 */
export function instanciarObjetoLibro(libro: Libro): ObjetoLibroBase {
  const tipo = libro.tipo_objeto || inferirTipoObjetoLibro(libro.idcategoria, libro.titulo);
  const datosConTipo: Libro = { ...libro, tipo_objeto: tipo };

  switch (tipo) {
    case 'literatura':
      return new LibroLiteratura(datosConTipo);
    case 'referencia':
      return new LibroReferencia(datosConTipo);
    case 'academico':
    default:
      return new LibroAcademico(datosConTipo);
  }
}

export function inferirTipoObjetoLibro(idcategoria: number | null, titulo = ''): TipoObjetoLibro {
  const t = titulo.toLowerCase();
  if (t.includes('compendio') || t.includes('diccionario') || t.includes('enciclopedia')) {
    return 'referencia';
  }
  if (idcategoria === 1 || idcategoria === 2) {
    return 'literatura';
  }
  return 'academico';
}

// ============================================================================
// 2. JERARQUÍA DE CLASES DE LECTORES / USUARIOS (HERENCIA Y POLIMORFISMO)
// ============================================================================

export abstract class LectorBase {
  protected _datos: Cliente;

  constructor(datos: Cliente) {
    this._datos = { ...datos };
  }

  get idcliente(): number { return this._datos.idcliente; }
  get nombre(): string { return this._datos.nombre; }
  get tipo(): ClienteTipo { return this._datos.tipo; }
  get condicion(): boolean { return this._datos.condicion; }

  // Métodos polimórficos según el tipo de usuario de la biblioteca
  abstract getNombreClaseBDOO(): string;
  abstract getDiasMaximoPrestamo(): number;
  abstract getMaximoEjemplaresSimultaneos(): number;
  abstract getTarifaMultaDiariaBase(): number; // En Soles (S/) por día de retraso
  abstract getEtiquetaTipo(): string;

  /**
   * Polimorfismo combinado: Calcula los días sugeridos de préstamo combinando
   * la jerarquía del Lector con la jerarquía del Libro.
   */
  public calcularDiasPrestamoParaLibro(libroObj: ObjetoLibroBase): number {
    if (libroObj.getTipoObjeto() === 'referencia') {
      return Math.min(this.getDiasMaximoPrestamo(), libroObj.getDiasMaximoPrestamoBase());
    }
    return Math.max(this.getDiasMaximoPrestamo(), libroObj.getDiasMaximoPrestamoBase());
  }
}

/**
 * Subclase 1: LectorEstudiante (hereda de LectorBase)
 */
export class LectorEstudiante extends LectorBase {
  getNombreClaseBDOO(): string {
    return 'LectorEstudiante';
  }
  getDiasMaximoPrestamo(): number {
    return 7; // 7 días calendario
  }
  getMaximoEjemplaresSimultaneos(): number {
    return 2; // Hasta 2 ejemplares por préstamo
  }
  getTarifaMultaDiariaBase(): number {
    return 0.50; // Tarifa social estudiantil: S/ 0.50 por día de retraso
  }
  getEtiquetaTipo(): string {
    return 'Estudiante';
  }
}

/**
 * Subclase 2: LectorDocente (hereda de LectorBase)
 */
export class LectorDocente extends LectorBase {
  getNombreClaseBDOO(): string {
    return 'LectorDocente';
  }
  getDiasMaximoPrestamo(): number {
    return 15; // 15 días para planificación pedagógica
  }
  getMaximoEjemplaresSimultaneos(): number {
    return 5; // Hasta 5 ejemplares para trabajo en aula
  }
  getTarifaMultaDiariaBase(): number {
    return 1.00; // S/ 1.00 por día de retraso
  }
  getEtiquetaTipo(): string {
    return 'Docente';
  }
}

/**
 * Subclase 3: LectorPublicoGeneral (hereda de LectorBase)
 * Incluye público general externo y personal administrativo
 */
export class LectorPublicoGeneral extends LectorBase {
  getNombreClaseBDOO(): string {
    return 'LectorPublicoGeneral';
  }
  getDiasMaximoPrestamo(): number {
    return 5; // 5 días para público general
  }
  getMaximoEjemplaresSimultaneos(): number {
    return 1; // 1 ejemplar a la vez
  }
  getTarifaMultaDiariaBase(): number {
    return 1.50; // S/ 1.50 por día de retraso
  }
  getEtiquetaTipo(): string {
    return this._datos.tipo === 'administrativo' ? 'Administrativo' : 'Público General';
  }
}

/**
 * Factory BDOO para instanciar la subclase polimórfica de Lector correspondiente
 */
export function instanciarObjetoLector(cliente: Cliente): LectorBase {
  switch (cliente.tipo) {
    case 'estudiante':
      return new LectorEstudiante(cliente);
    case 'docente':
      return new LectorDocente(cliente);
    case 'publico_general':
    case 'administrativo':
    default:
      return new LectorPublicoGeneral(cliente);
  }
}

// ============================================================================
// 3. CLASE PERSISTENTE DE PRÉSTAMO Y CÁLCULO POLIMÓRFICO DE MULTAS (BDOO)
// ============================================================================

export class ObjetoPrestamo {
  private _prestamo: Prestamo;
  private _libroObj: ObjetoLibroBase | null;
  private _lectorObj: LectorBase | null;

  constructor(
    prestamo: Prestamo,
    libro?: Libro | null,
    cliente?: Cliente | null
  ) {
    this._prestamo = { ...prestamo };
    this._libroObj = libro ? instanciarObjetoLibro(libro) : null;
    this._lectorObj = cliente ? instanciarObjetoLector(cliente) : null;
  }

  /**
   * Calcula la tarifa diaria total combinando polimórficamente:
   * Tarifa base de la subclase Lector + Recargo de la subclase Libro.
   */
  public getTarifaDiariaPolimorfica(): number {
    const baseLector = this._lectorObj ? this._lectorObj.getTarifaMultaDiariaBase() : 1.00;
    const recargoLibro = this._libroObj ? this._libroObj.getRecargoMultaDiaria() : 0.00;
    return Number((baseLector + recargoLibro).toFixed(2));
  }

  /**
   * Calcula los días de retraso respecto a la fecha real de devolución (si ya se devolvió)
   * o respecto a la fecha actual (si sigue activo).
   */
  public calcularDiasRetraso(fechaReferenciaHoy?: string): number {
    const hoy = fechaReferenciaHoy || new Date().toISOString().split('T')[0];
    const fechaComparacion = !this._prestamo.condicion && this._prestamo.fecha_devolucion_real
      ? this._prestamo.fecha_devolucion_real
      : hoy;

    if (fechaComparacion <= this._prestamo.fecha_devolucion) {
      return 0;
    }

    const msLimite = new Date(this._prestamo.fecha_devolucion).getTime();
    const msComp = new Date(fechaComparacion).getTime();
    const diffDias = Math.ceil((msComp - msLimite) / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDias);
  }

  /**
   * Calcula automáticamente el monto de la multa por devolución fuera de la fecha límite.
   * Fórmula: Días de retraso × Tarifa diaria polimórfica × Cantidad de ejemplares
   */
  public calcularMulta(fechaReferenciaHoy?: string): number {
    const diasRetraso = this.calcularDiasRetraso(fechaReferenciaHoy);
    if (diasRetraso <= 0) return 0;

    const tarifa = this.getTarifaDiariaPolimorfica();
    const total = diasRetraso * tarifa * (this._prestamo.cantidad || 1);
    return Number(total.toFixed(2));
  }
}
