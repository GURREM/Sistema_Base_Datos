/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  PlusCircle,
  AlertTriangle,
  Clock,
  Printer,
  BookOpen,
  User,
  Check
} from 'lucide-react';
import { PrestamoEnriquecido } from '../../types/index.ts';

interface LoansViewProps {
  prestamos: PrestamoEnriquecido[];
  isLoading: boolean;
  onOpenNuevoPrestamo: () => void;
  onOpenDevolucion: (prestamo: PrestamoEnriquecido) => void;
  onPrintComprobante: (prestamo: PrestamoEnriquecido) => void;
}

export const LoansView: React.FC<LoansViewProps> = ({
  prestamos,
  isLoading,
  onOpenNuevoPrestamo,
  onOpenDevolucion,
  onPrintComprobante
}) => {
  const [filterState, setFilterState] = useState<'todos' | 'activos' | 'vencidos' | 'devueltos'>('activos');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = prestamos.filter(p => {
    if (filterState === 'activos' && !p.condicion) return false;
    if (filterState === 'devueltos' && p.condicion) return false;
    if (filterState === 'vencidos' && (!p.condicion || !p.esta_vencido)) return false;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchLibro = p.libro_titulo?.toLowerCase().includes(term);
      const matchCliente = p.cliente_nombre?.toLowerCase().includes(term);
      const matchObs = p.observacion?.toLowerCase().includes(term);
      const matchId = p.idprestamo.toString().includes(term);
      return matchLibro || matchCliente || matchObs || matchId;
    }
    return true;
  });

  const activosCount = prestamos.filter(p => p.condicion).length;
  const vencidosCount = prestamos.filter(p => p.condicion && p.esta_vencido).length;
  const devueltosCount = prestamos.filter(p => !p.condicion).length;

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Control de Préstamos y Devoluciones (BDOO)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestión transaccional con descuento y reposición automática de stock en catálogo (RF07 y RF08)
          </p>
        </div>

        <button
          onClick={onOpenNuevoPrestamo}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Registrar Nuevo Préstamo</span>
        </button>
      </div>

      {/* Controles de Filtros y Búsqueda */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setFilterState('activos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              filterState === 'activos'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Vigentes ({activosCount})
          </button>
          <button
            onClick={() => setFilterState('vencidos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              filterState === 'vencidos'
                ? 'bg-white text-red-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-red-600'
            }`}
          >
            Vencidos ({vencidosCount})
          </button>
          <button
            onClick={() => setFilterState('devueltos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              filterState === 'devueltos'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Historial Devueltos ({devueltosCount})
          </button>
          <button
            onClick={() => setFilterState('todos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              filterState === 'todos'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos ({prestamos.length})
          </button>
        </div>

        {/* Buscador */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por libro, lector o código..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Tabla Principal */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4">Código</th>
                <th className="py-3 px-4">Objeto Libro</th>
                <th className="py-3 px-4">Lector / Subclase</th>
                <th className="py-3 px-4">F. Préstamo</th>
                <th className="py-3 px-4">F. Límite</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Cargando préstamos...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500">
                    <div className="max-w-xs mx-auto space-y-2">
                      <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                      <p className="font-semibold text-slate-700">No se encontraron préstamos</p>
                      <p className="text-[11px] text-slate-400">
                        {searchTerm ? 'Intenta modificar el término de búsqueda.' : 'No hay registros en este filtro.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map(p => (
                  <tr key={p.idprestamo} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 font-mono-numbers text-slate-500 font-semibold">
                      #{p.idprestamo.toString().padStart(4, '0')}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900 leading-snug">
                        {p.libro_titulo}
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono-numbers flex items-center gap-1.5">
                        <span>Cant: <strong className="text-slate-700">{p.cantidad}</strong></span>
                        <span>·</span>
                        <span className="text-indigo-700 font-semibold">{p.libro_clase_bdoo}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-900 flex items-center gap-1.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>{p.cliente_nombre}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        <span className="text-indigo-700 font-mono-numbers">{p.cliente_clase_bdoo}</span> · {p.cliente_grado || p.cliente_tipo}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono-numbers text-slate-600">
                      {p.fecha_prestamo}
                    </td>
                    <td className="py-3.5 px-4 font-mono-numbers">
                      {p.condicion ? (
                        <div className={p.esta_vencido ? 'text-red-600 font-semibold' : 'text-slate-700 font-medium'}>
                          {p.fecha_devolucion}
                          <div className="text-[10px]">
                            {p.esta_vencido ? (
                              <span className="text-red-600">Retraso: {p.dias_retraso} día(s)</span>
                            ) : (
                              <span className="text-blue-600">{p.dias_restantes} días restantes</span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="text-slate-500">
                          {p.fecha_devolucion}
                          <div className="text-[10px] text-emerald-600 font-medium">
                            Entregado: {p.fecha_devolucion_real || 'Completado'}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {p.condicion ? (
                        p.esta_vencido ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded">
                            <AlertTriangle className="w-3 h-3" />
                            Vencido
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                            <Clock className="w-3 h-3" />
                            Vigente
                          </span>
                        )
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          <Check className="w-3 h-3" />
                          Devuelto
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onPrintComprobante(p)}
                          title="Imprimir papeleta de préstamo"
                          className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded transition-colors cursor-pointer"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        {p.condicion && (
                          <button
                            onClick={() => onOpenDevolucion(p)}
                            className="px-2.5 py-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded transition-colors cursor-pointer shadow-xs"
                          >
                            Devolver
                          </button>
                        )}
                      </div>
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
