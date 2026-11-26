/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Printer,
  Download,
  AlertTriangle,
  TrendingUp,
  BookOpen,
  Calendar,
  History,
  Database
} from 'lucide-react';
import { DashboardMetrics, PrestamoEnriquecido, LibroEnriquecido, ClienteEnriquecido } from '../../types/index.ts';

interface ReportsViewProps {
  metrics: DashboardMetrics | null;
  prestamos: PrestamoEnriquecido[];
  libros: LibroEnriquecido[];
  clientes: ClienteEnriquecido[];
  isLoading: boolean;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  metrics,
  prestamos,
  libros,
  clientes
}) => {
  const [activeReport, setActiveReport] = useState<'diario' | 'vencidos' | 'historial_usuario' | 'inventario' | 'mas_prestados'>('diario');
  const hoy = new Date().toISOString().split('T')[0];
  const [selectedFechaDiaria, setSelectedFechaDiaria] = useState<string>(hoy);
  const [selectedClienteId, setSelectedClienteId] = useState<number>(clientes[0]?.idcliente || 1);

  const prestamosVencidos = prestamos.filter(p => p.condicion && p.fecha_devolucion < hoy);
  const movimientosDiarios = prestamos.filter(
    p => p.fecha_prestamo === selectedFechaDiaria || p.fecha_devolucion_real === selectedFechaDiaria
  );
  const historialUsuario = prestamos.filter(p => p.idcliente === Number(selectedClienteId));
  const clienteSeleccionado = clientes.find(c => c.idcliente === Number(selectedClienteId));

  // Función para exportar a CSV
  const handleExportCSV = () => {
    let csvContent = '';
    let fileName = '';

    if (activeReport === 'diario') {
      fileName = `reporte_diario_prestamos_devoluciones_${selectedFechaDiaria}.csv`;
      csvContent = 'ID,Movimiento,Libro,Subclase Libro,Lector,Subclase Lector,F. Prestamo,F. Limite,F. Devolucion Real\n';
      movimientosDiarios.forEach(p => {
        const mov = p.fecha_devolucion_real === selectedFechaDiaria ? 'DEVOLUCION' : 'PRESTAMO';
        csvContent += `"${p.idprestamo}","${mov}","${p.libro_titulo}","${p.libro_clase_bdoo}","${p.cliente_nombre}","${p.cliente_clase_bdoo}","${p.fecha_prestamo}","${p.fecha_devolucion}","${p.fecha_devolucion_real || ''}"\n`;
      });
    } else if (activeReport === 'vencidos') {
      fileName = `reporte_prestamos_vencidos_${hoy}.csv`;
      csvContent = 'ID,Libro,Subclase Libro,Lector,Subclase Lector,Telefono,Fecha Prestamo,Fecha Limite,Dias Retraso\n';
      prestamosVencidos.forEach(p => {
        csvContent += `"${p.idprestamo}","${p.libro_titulo}","${p.libro_clase_bdoo}","${p.cliente_nombre}","${p.cliente_clase_bdoo}","${p.cliente_telefono || ''}","${p.fecha_prestamo}","${p.fecha_devolucion}","${p.dias_retraso}"\n`;
      });
    } else if (activeReport === 'historial_usuario') {
      fileName = `historial_usuario_${selectedClienteId}_${hoy}.csv`;
      csvContent = 'ID,Libro,Subclase Libro,F. Prestamo,F. Limite,F. Devolucion Real,Estado,Dias Retraso\n';
      historialUsuario.forEach(p => {
        csvContent += `"${p.idprestamo}","${p.libro_titulo}","${p.libro_clase_bdoo}","${p.fecha_prestamo}","${p.fecha_devolucion}","${p.fecha_devolucion_real || ''}","${p.condicion ? 'Vigente' : 'Devuelto'}","${p.dias_retraso}"\n`;
      });
    } else if (activeReport === 'mas_prestados') {
      fileName = `reporte_libros_mas_solicitados_${hoy}.csv`;
      csvContent = 'Ranking,ID Libro,Titulo,Subclase BDOO,Autor,Materia,Veces Prestado,Stock Disponible\n';
      metrics?.librosMasPrestados.forEach((item, idx) => {
        csvContent += `"${idx + 1}","${item.idlibro}","${item.titulo}","${item.clase_bdoo}","${item.autor}","${item.categoria}","${item.prestamosCount}","${item.disponibles}"\n`;
      });
    } else {
      fileName = `inventario_objetos_libro_${hoy}.csv`;
      csvContent = 'ID,ISBN,Titulo,Subclase BDOO,Autor,Materia,Editorial,Ubicacion,Stock Disponible,Estado\n';
      libros.forEach(l => {
        csvContent += `"${l.idlibro}","${l.isbn}","${l.titulo}","${l.clase_bdoo}","${l.autor_nombre}","${l.categoria_nombre}","${l.editorial_nombre}","${l.descripcion || ''}","${l.cantidad_disponible}","${l.condicion ? 'Activo' : 'Inactivo'}"\n`;
      });
    }

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 no-print">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Reportes de Control Bibliográfico (BDOO)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Reporte diario de préstamos/devoluciones, préstamos vencidos, historial por usuario y disponibilidad (RF09)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-500" />
            <span>Descargar CSV</span>
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Informe Oficial</span>
          </button>
        </div>
      </div>

      {/* Selector de Tipo de Reporte */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2 no-print">
        <button
          onClick={() => setActiveReport('diario')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeReport === 'diario'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Reporte Diario de Préstamos y Devoluciones</span>
        </button>

        <button
          onClick={() => setActiveReport('vencidos')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeReport === 'vencidos'
              ? 'bg-red-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Libros con Préstamo Vencido ({prestamosVencidos.length})</span>
        </button>

        <button
          onClick={() => setActiveReport('historial_usuario')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeReport === 'historial_usuario'
              ? 'bg-indigo-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>Historial de Préstamos por Usuario</span>
        </button>

        <button
          onClick={() => setActiveReport('inventario')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeReport === 'inventario'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Disponibilidad e Inventario ({libros.length})</span>
        </button>

        <button
          onClick={() => setActiveReport('mas_prestados')}
          className={`flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeReport === 'mas_prestados'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Más Solicitados</span>
        </button>
      </div>

      {/* Contenedor del Reporte Formal */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-8 space-y-6">
        {/* Cabecera Membretada */}
        <div className="border-b border-slate-300 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-slate-500 font-semibold flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-indigo-600" />
                <span>Base de Datos Orientada a Objetos (BDOO)</span>
              </div>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                SISTEMA DE CONTROL Y REGISTRO DE LIBROS DE BIBLIOTECA
              </h2>
              <div className="text-xs text-slate-600">
                Control de Inventario, Préstamos y Devoluciones
              </div>
            </div>
            <div className="text-right text-xs text-slate-600 space-y-0.5">
              <div>Fecha de Emisión: <strong className="font-mono-numbers">{hoy}</strong></div>
              <div>Esquema: <strong>BDOO / PostgreSQL INHERITS</strong></div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-blue-900 uppercase tracking-wide">
              {activeReport === 'diario' && `Reporte Diario de Préstamos y Devoluciones Realizados (${selectedFechaDiaria})`}
              {activeReport === 'vencidos' && 'Reporte de Libros con Préstamo Vencido'}
              {activeReport === 'historial_usuario' && `Historial de Préstamos por Usuario: ${clienteSeleccionado?.nombre || ''}`}
              {activeReport === 'mas_prestados' && 'Informe de Rotación y Demanda del Fondo Bibliográfico'}
              {activeReport === 'inventario' && 'Reporte de Disponibilidad e Inventario de Objetos Libro'}
            </h3>

            {activeReport === 'diario' && (
              <div className="flex items-center gap-2 no-print">
                <label className="text-xs font-semibold text-slate-600">Fecha a consultar:</label>
                <input
                  type="date"
                  value={selectedFechaDiaria}
                  onChange={e => setSelectedFechaDiaria(e.target.value)}
                  className="text-xs bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-mono-numbers"
                />
              </div>
            )}

            {activeReport === 'historial_usuario' && (
              <div className="flex items-center gap-2 no-print">
                <label className="text-xs font-semibold text-slate-600">Seleccionar Lector:</label>
                <select
                  value={selectedClienteId}
                  onChange={e => setSelectedClienteId(Number(e.target.value))}
                  className="text-xs bg-slate-50 border border-slate-200 rounded px-2.5 py-1 font-semibold"
                >
                  {clientes.map(c => (
                    <option key={c.idcliente} value={c.idcliente}>
                      {c.nombre} ({c.clase_bdoo})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* 1. REPORTE DIARIO DE PRÉSTAMOS Y DEVOLUCIONES */}
        {activeReport === 'diario' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-blue-50/60 border border-blue-200 rounded-lg">
                <span className="text-blue-700 block">Préstamos Emitidos en la Fecha</span>
                <span className="text-lg font-bold text-blue-900 font-mono-numbers">
                  {movimientosDiarios.filter(p => p.fecha_prestamo === selectedFechaDiaria).length}
                </span>
              </div>
              <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-lg">
                <span className="text-emerald-700 block">Devoluciones Recibidas en la Fecha</span>
                <span className="text-lg font-bold text-emerald-900 font-mono-numbers">
                  {movimientosDiarios.filter(p => p.fecha_devolucion_real === selectedFechaDiaria).length}
                </span>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                <span className="text-slate-600 block">Total Movimientos del Día</span>
                <span className="text-lg font-bold text-slate-900 font-mono-numbers">
                  {movimientosDiarios.length}
                </span>
              </div>
            </div>

            {movimientosDiarios.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                No se registran préstamos ni devoluciones en la fecha seleccionada ({selectedFechaDiaria}).
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Tipo Operación</th>
                    <th className="py-2.5 px-3">Libro / Subclase BDOO</th>
                    <th className="py-2.5 px-3">Usuario / Subclase</th>
                    <th className="py-2.5 px-3">F. Préstamo</th>
                    <th className="py-2.5 px-3">F. Devolución Real</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {movimientosDiarios.map(p => {
                    const esDevolucionHoy = p.fecha_devolucion_real === selectedFechaDiaria;
                    return (
                      <tr key={p.idprestamo}>
                        <td className="py-2.5 px-3 font-mono-numbers font-semibold text-slate-600">
                          #{p.idprestamo.toString().padStart(4, '0')}
                        </td>
                        <td className="py-2.5 px-3">
                          {esDevolucionHoy ? (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-semibold text-[11px]">
                              Devolución
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-semibold text-[11px]">
                              Préstamo
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {p.libro_titulo}
                          <span className="block text-[10px] font-mono-numbers text-indigo-600">{p.libro_clase_bdoo}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-800">
                          {p.cliente_nombre}
                          <span className="block text-[10px] font-mono-numbers text-slate-500">{p.cliente_clase_bdoo}</span>
                        </td>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_prestamo}</td>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_devolucion_real || 'En curso'}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* 2. REPORTE DE LIBROS CON PRÉSTAMO VENCIDO */}
        {activeReport === 'vencidos' && (
          <div className="overflow-x-auto space-y-4">
            {prestamosVencidos.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                Excelente: En la fecha actual no se registran préstamos vencidos en la biblioteca.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Libro (Subclase)</th>
                    <th className="py-2.5 px-3">Lector Responsable</th>
                    <th className="py-2.5 px-3">Contacto</th>
                    <th className="py-2.5 px-3">F. Límite</th>
                    <th className="py-2.5 px-3 text-right">Días Retraso</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {prestamosVencidos.map(p => (
                    <tr key={p.idprestamo} className="hover:bg-red-50/40 transition-colors">
                      <td className="py-2.5 px-3 font-mono-numbers font-semibold text-slate-600">
                        #{p.idprestamo.toString().padStart(4, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">
                        {p.libro_titulo}
                        <div className="text-[10px] font-mono-numbers text-indigo-600">{p.libro_clase_bdoo}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-800 font-medium">
                        {p.cliente_nombre}
                        <div className="text-[10px] font-mono-numbers text-slate-500">{p.cliente_clase_bdoo}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono-numbers text-slate-600">
                        {p.cliente_telefono || '—'}
                      </td>
                      <td className="py-2.5 px-3 font-mono-numbers text-red-600 font-semibold">
                        {p.fecha_devolucion}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-numbers font-bold text-red-700">
                        {p.dias_retraso} días
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* 3. HISTORIAL DE PRÉSTAMOS POR USUARIO */}
        {activeReport === 'historial_usuario' && (
          <div className="space-y-4">
            {clienteSeleccionado && (
              <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Usuario / Lector:</span>
                  <strong className="text-slate-900 text-sm">{clienteSeleccionado.nombre}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Subclase Persistente BDOO:</span>
                  <strong className="font-mono-numbers text-indigo-700">{clienteSeleccionado.clase_bdoo}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Total Préstamos Registrados:</span>
                  <strong className="font-mono-numbers text-slate-900">{historialUsuario.length}</strong>
                </div>
              </div>
            )}

            {historialUsuario.length === 0 ? (
              <div className="py-8 text-center text-slate-500 text-xs">
                El lector seleccionado no registra préstamos en el historial.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                    <th className="py-2.5 px-3">Código</th>
                    <th className="py-2.5 px-3">Libro</th>
                    <th className="py-2.5 px-3">Subclase Libro</th>
                    <th className="py-2.5 px-3">F. Préstamo</th>
                    <th className="py-2.5 px-3">F. Límite</th>
                    <th className="py-2.5 px-3">F. Devolución</th>
                    <th className="py-2.5 px-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {historialUsuario.map(p => (
                    <tr key={p.idprestamo}>
                      <td className="py-2.5 px-3 font-mono-numbers text-slate-500">
                        #{p.idprestamo.toString().padStart(4, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{p.libro_titulo}</td>
                      <td className="py-2.5 px-3 font-mono-numbers text-indigo-700">{p.libro_clase_bdoo}</td>
                      <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_prestamo}</td>
                      <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_devolucion}</td>
                      <td className="py-2.5 px-3 font-mono-numbers text-slate-600">
                        {p.fecha_devolucion_real || 'En circulación'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {p.condicion ? (
                          p.esta_vencido ? (
                            <span className="text-red-700 font-semibold">Vencido ({p.dias_retraso}d)</span>
                          ) : (
                            <span className="text-blue-700 font-semibold">Vigente</span>
                          )
                        ) : (
                          <span className="text-emerald-700 font-semibold">Devuelto</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* 4. MÁS PRESTADOS */}
        {activeReport === 'mas_prestados' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <th className="py-2.5 px-3 w-16">Puesto</th>
                  <th className="py-2.5 px-3">Título de la Obra</th>
                  <th className="py-2.5 px-3">Subclase BDOO</th>
                  <th className="py-2.5 px-3">Autor</th>
                  <th className="py-2.5 px-3">Categoría</th>
                  <th className="py-2.5 px-3 text-center">Total Préstamos</th>
                  <th className="py-2.5 px-3 text-right">Disponibles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics?.librosMasPrestados.map((item, idx) => (
                  <tr key={item.idlibro} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono-numbers font-bold text-blue-800">
                      #{idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">
                      {item.titulo}
                    </td>
                    <td className="py-2.5 px-3 font-mono-numbers text-indigo-700">{item.clase_bdoo}</td>
                    <td className="py-2.5 px-3 text-slate-700">{item.autor}</td>
                    <td className="py-2.5 px-3 text-slate-600">{item.categoria}</td>
                    <td className="py-2.5 px-3 text-center font-mono-numbers font-bold text-blue-700">
                      {item.prestamosCount} salidas
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-numbers font-semibold text-slate-800">
                      {item.disponibles} ejem.
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. INVENTARIO Y DISPONIBILIDAD */}
        {activeReport === 'inventario' && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <th className="py-2.5 px-3">ISBN</th>
                  <th className="py-2.5 px-3">Título de la Obra</th>
                  <th className="py-2.5 px-3">Subclase BDOO</th>
                  <th className="py-2.5 px-3">Autor</th>
                  <th className="py-2.5 px-3">Categoría</th>
                  <th className="py-2.5 px-3 text-center">Stock</th>
                  <th className="py-2.5 px-3 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {libros.map(l => (
                  <tr key={l.idlibro} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-2.5 px-3 font-mono-numbers text-slate-600">
                      {l.isbn}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 max-w-[200px] truncate">
                      {l.titulo}
                    </td>
                    <td className="py-2.5 px-3 font-mono-numbers text-indigo-700">{l.clase_bdoo}</td>
                    <td className="py-2.5 px-3 text-slate-700">{l.autor_nombre}</td>
                    <td className="py-2.5 px-3 text-slate-600">{l.categoria_nombre}</td>
                    <td className="py-2.5 px-3 text-center font-mono-numbers font-bold text-slate-800">
                      {l.cantidad_disponible}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <span className={`text-[10px] font-semibold ${l.condicion ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {l.condicion ? 'Disponible' : 'Baja'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Bloque de Firmas */}
        <div className="pt-12 border-t border-dashed border-slate-300 grid grid-cols-2 gap-8 text-center text-xs">
          <div className="space-y-1">
            <div className="border-t border-slate-400 w-44 mx-auto pt-1"></div>
            <div className="font-semibold text-slate-800">Bibliotecario Responsable</div>
            <div className="text-[11px] text-slate-500">Control y Registro de Libros (BDOO)</div>
          </div>
          <div className="space-y-1">
            <div className="border-t border-slate-400 w-44 mx-auto pt-1"></div>
            <div className="font-semibold text-slate-800">Dirección General</div>
            <div className="text-[11px] text-slate-500">Sello y Firma de Conformidad</div>
          </div>
        </div>
      </div>
    </div>
  );
};
