/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  UserCheck,
  PlusCircle,
  FileSpreadsheet
} from 'lucide-react';
import { DashboardMetrics, PrestamoEnriquecido } from '../../types/index.ts';

interface DashboardViewProps {
  metrics: DashboardMetrics | null;
  isLoading: boolean;
  onNavigate: (tab: string) => void;
  onOpenNuevoPrestamo: () => void;
  onOpenDevolucion: (prestamo: PrestamoEnriquecido) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  metrics,
  isLoading,
  onNavigate,
  onOpenNuevoPrestamo,
  onOpenDevolucion
}) => {
  if (isLoading || !metrics) {
    return (
      <div className="p-8 space-y-6">
        <div className="h-8 w-64 bg-slate-200 animate-pulse rounded"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-28 bg-slate-200 animate-pulse rounded-xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header institucional */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Sistema de Información para el Control y Registro de Libros
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Base de Datos Orientada a Objetos (BDOO) · Control de inventario, préstamos y devoluciones
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenNuevoPrestamo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Registrar Préstamo</span>
          </button>
          <button
            onClick={() => onNavigate('reportes')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
            <span>Ver Reportes</span>
          </button>
        </div>
      </div>

      {/* Tarjetas Principales de Indicadores (Single Elevation Flat) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Libros */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Títulos en Catálogo</span>
            <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900 font-mono-numbers">
              {metrics.totalLibros}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono-numbers">
              {metrics.ejemplaresDisponibles + metrics.ejemplaresPrestados} ejemplares físicos inventariados
            </div>
          </div>
        </div>

        {/* Ejemplares Disponibles */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Disponibles en Estantería</span>
            <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-emerald-700 font-mono-numbers">
              {metrics.ejemplaresDisponibles}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              Listos para préstamo inmediato en sala o domicilio
            </div>
          </div>
        </div>

        {/* Préstamos Activos */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Préstamos en Curso</span>
            <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-indigo-700 font-mono-numbers">
              {metrics.prestamosActivos}
            </div>
            <div className="text-[11px] text-slate-500 mt-1 font-mono-numbers">
              {metrics.ejemplaresPrestados} libro(s) en posesión de lectores
            </div>
          </div>
        </div>

        {/* Préstamos Vencidos */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Préstamos Vencidos</span>
            <div className="p-2 bg-red-50 text-red-700 rounded-lg">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-red-600 font-mono-numbers">
              {metrics.prestamosVencidos}
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              {metrics.prestamosVencidos > 0
                ? 'Préstamos pendientes fuera de la fecha límite'
                : 'Todos los préstamos se encuentran al día'}
            </div>
          </div>
        </div>
      </div>

      {/* Grid de 2 columnas: Ranking de Libros + Distribución de Lectores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Libros Más Prestados (RF09) */}
        <div className="lg:col-span-2 p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Libros con Mayor Demanda en la Biblioteca
              </h2>
            </div>
            <button
              onClick={() => onNavigate('catalogo')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {metrics.librosMasPrestados.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                Aún no hay registros de préstamos acumulados.
              </p>
            ) : (
              metrics.librosMasPrestados.map((item, idx) => (
                <div key={item.idlibro} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-slate-400 font-mono-numbers w-5 text-center">
                      0{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 truncate">
                        {item.titulo}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.autor} · {item.categoria}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0 text-right">
                    <div className="text-right">
                      <span className="text-xs font-bold text-blue-700 font-mono-numbers">
                        {item.prestamosCount}
                      </span>
                      <span className="text-[10px] text-slate-500 ml-1">préstamos</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono-numbers">
                      {item.disponibles} disp.
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Préstamos por tipo de cliente */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <h2 className="text-sm font-semibold text-slate-900">
                Distribución de Lectores
              </h2>
            </div>
            <button
              onClick={() => onNavigate('clientes')}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 transition-colors cursor-pointer"
            >
              Directorio
            </button>
          </div>

          <div className="space-y-3 pt-1">
            {metrics.prestamosPorTipoCliente.map(pt => {
              const total = metrics.ejemplaresPrestados || 1;
              const percent = Math.round((pt.cantidad / total) * 100);
              return (
                <div key={pt.tipo} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{pt.tipo}</span>
                    <span className="font-semibold text-slate-900 font-mono-numbers">
                      {pt.cantidad} libros ({percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, percent)}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            Total lectores registrados: <span className="font-semibold text-slate-800 font-mono-numbers">{metrics.totalClientes}</span> usuarios activos en el padrón escolar.
          </div>
        </div>
      </div>

      {/* Préstamos Recientes y Vencidos en Mostrador */}
      <div className="p-5 bg-white rounded-xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Actividad Reciente en Mostrador de Préstamos
            </h2>
            <p className="text-xs text-slate-500">
              Seguimiento de las últimas transacciones registradas por el personal
            </p>
          </div>
          <button
            onClick={() => onNavigate('prestamos')}
            className="text-xs font-medium text-blue-700 hover:text-blue-800 transition-colors inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Ver todos los préstamos</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Código</th>
                <th className="py-2.5 px-3">Libro</th>
                <th className="py-2.5 px-3">Lector</th>
                <th className="py-2.5 px-3">Fecha Préstamo</th>
                <th className="py-2.5 px-3">Límite Devolución</th>
                <th className="py-2.5 px-3">Estado</th>
                <th className="py-2.5 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metrics.prestamosRecientes.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-6 text-slate-500">
                    No hay préstamos recientes.
                  </td>
                </tr>
              ) : (
                metrics.prestamosRecientes.map(p => (
                  <tr key={p.idprestamo} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 font-mono-numbers text-slate-500">
                      #{p.idprestamo.toString().padStart(4, '0')}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-900">{p.libro_titulo}</div>
                      <div className="text-[11px] text-slate-500 font-mono-numbers">
                        Cantidad: {p.cantidad} ejemplar(es)
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-800">{p.cliente_nombre}</div>
                      <div className="text-[11px] text-slate-500">
                        {p.cliente_grado || p.cliente_tipo}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono-numbers text-slate-600">
                      {p.fecha_prestamo}
                    </td>
                    <td className="py-3 px-3 font-mono-numbers">
                      <span className={p.esta_vencido ? 'text-red-600 font-semibold' : 'text-slate-600'}>
                        {p.fecha_devolucion}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {p.condicion ? (
                        p.esta_vencido ? (
                          <span className="inline-flex items-center gap-1 text-red-700 font-medium text-[11px]">
                            <AlertTriangle className="w-3 h-3" />
                            Vencido ({Math.abs(p.dias_restantes || 0)} d)
                          </span>
                        ) : (
                          <span className="text-blue-700 font-medium text-[11px]">
                            En curso ({p.dias_restantes} d)
                          </span>
                        )
                      ) : (
                        <span className="text-emerald-700 font-medium text-[11px]">
                          Devuelto
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {p.condicion ? (
                        <button
                          onClick={() => onOpenDevolucion(p)}
                          className="px-2.5 py-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded transition-colors cursor-pointer"
                        >
                          Devolver
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Completado</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
