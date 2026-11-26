/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  UserPlus,
  GraduationCap,
  Briefcase,
  Globe,
  Edit2,
  Power,
  Phone,
  Mail,
  History,
  X,
  AlertTriangle,
  CheckCircle,
  Clock,
  Layers
} from 'lucide-react';
import { ClienteEnriquecido, PrestamoEnriquecido } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface ClientsViewProps {
  clientes: ClienteEnriquecido[];
  prestamos?: PrestamoEnriquecido[];
  isLoading: boolean;
  onOpenNuevoCliente: () => void;
  onEditCliente: (cliente: ClienteEnriquecido) => void;
  onRefresh: () => void;
}

export const ClientsView: React.FC<ClientsViewProps> = ({
  clientes,
  prestamos = [],
  isLoading,
  onOpenNuevoCliente,
  onEditCliente,
  onRefresh
}) => {
  const [selectedTipo, setSelectedTipo] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClienteHistorial, setSelectedClienteHistorial] = useState<ClienteEnriquecido | null>(null);

  const filtered = clientes.filter(c => {
    if (selectedTipo !== 'todos') {
      if (selectedTipo === 'publico_general') {
        if (c.tipo !== 'publico_general' && c.tipo !== 'administrativo') return false;
      } else if (c.tipo !== selectedTipo) {
        return false;
      }
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchNombre = c.nombre.toLowerCase().includes(term);
      const matchGrado = c.grado?.toLowerCase().includes(term);
      const matchEmail = c.email?.toLowerCase().includes(term);
      const matchTel = c.telefono?.includes(term);
      return matchNombre || matchGrado || matchEmail || matchTel;
    }
    return true;
  });

  const handleToggleCondicion = async (cliente: ClienteEnriquecido) => {
    try {
      await api.updateCliente(cliente.idcliente, {
        condicion: !cliente.condicion
      });
      onRefresh();
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    }
  };

  const estudiantesCount = clientes.filter(c => c.tipo === 'estudiante').length;
  const docentesCount = clientes.filter(c => c.tipo === 'docente').length;
  const publicoCount = clientes.filter(c => c.tipo === 'publico_general' || c.tipo === 'administrativo').length;

  const historialDelCliente = selectedClienteHistorial
    ? prestamos.filter(p => p.idcliente === selectedClienteHistorial.idcliente)
    : [];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Directorio de Usuarios de la Biblioteca (BDOO)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Jerarquía de clases: Estudiantes, Docentes y Público General con historial individual de préstamos (RF06)
          </p>
        </div>

        <button
          onClick={onOpenNuevoCliente}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Registrar Nuevo Lector</span>
        </button>
      </div>

      {/* Filtros por Subclase y Búsqueda */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setSelectedTipo('todos')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTipo === 'todos'
                ? 'bg-white text-slate-900 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos ({clientes.length})
          </button>
          <button
            onClick={() => setSelectedTipo('estudiante')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTipo === 'estudiante'
                ? 'bg-white text-blue-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Estudiantes ({estudiantesCount})
          </button>
          <button
            onClick={() => setSelectedTipo('docente')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTipo === 'docente'
                ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Docentes ({docentesCount})
          </button>
          <button
            onClick={() => setSelectedTipo('publico_general')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              selectedTipo === 'publico_general'
                ? 'bg-white text-amber-700 shadow-xs font-semibold'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Público General ({publicoCount})
          </button>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Buscar por nombre, grado, ocupación o teléfono..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Tabla de Lectores */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-3 px-4">Código</th>
                <th className="py-3 px-4">Nombre Completo</th>
                <th className="py-3 px-4">Tipo / Subclase BDOO</th>
                <th className="py-3 px-4">Grado / Referencia</th>
                <th className="py-3 px-4">Regla Polimórfica</th>
                <th className="py-3 px-4">Contacto</th>
                <th className="py-3 px-4 text-center">Historial</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Cargando padrón de lectores...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No se encontraron lectores registrados.
                  </td>
                </tr>
              ) : (
                filtered.map(cliente => (
                  <tr
                    key={cliente.idcliente}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      !cliente.condicion ? 'opacity-60 bg-slate-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono-numbers text-slate-500">
                      #{cliente.idcliente.toString().padStart(4, '0')}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{cliente.nombre}</div>
                      <div className="text-[10px] text-slate-400">
                        {cliente.condicion ? 'Cuenta habilitada' : 'Cuenta inactiva'}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="space-y-1">
                        {cliente.tipo === 'estudiante' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                            <GraduationCap className="w-3 h-3" />
                            Estudiante
                          </span>
                        ) : cliente.tipo === 'docente' ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                            <Briefcase className="w-3 h-3" />
                            Docente
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                            <Globe className="w-3 h-3" />
                            Público General
                          </span>
                        )}
                        <div className="text-[10px] font-mono-numbers text-indigo-700 flex items-center gap-1">
                          <Layers className="w-2.5 h-2.5" />
                          {cliente.clase_bdoo || 'LectorBase'}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-700">
                      {cliente.grado || '—'} {cliente.nivel && `(${cliente.nivel})`}
                    </td>
                    <td className="py-3 px-4 font-mono-numbers text-[11px] text-slate-600">
                      <div>Plazo base: <strong>{cliente.dias_max_prestamo || 7}d</strong></div>
                      <div>Máx. libros: <strong>{cliente.max_ejemplares || 2} ejem.</strong></div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 space-y-0.5">
                      {cliente.telefono && (
                        <div className="inline-flex items-center gap-1 font-mono-numbers block">
                          <Phone className="w-3 h-3 text-slate-400" />
                          {cliente.telefono}
                        </div>
                      )}
                      {cliente.email && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-500">
                          <Mail className="w-3 h-3 text-slate-400" />
                          {cliente.email}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setSelectedClienteHistorial(cliente)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <History className="w-3.5 h-3.5" />
                        <span>Ver Historial ({cliente.total_prestamos || 0})</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditCliente(cliente)}
                          title="Editar datos"
                          className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleCondicion(cliente)}
                          title={cliente.condicion ? 'Desactivar lector' : 'Habilitar lector'}
                          className={`p-1 rounded hover:bg-slate-100 cursor-pointer ${
                            cliente.condicion ? 'text-slate-400 hover:text-red-600' : 'text-emerald-600'
                          }`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Historial de Préstamos por Usuario */}
      {selectedClienteHistorial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Historial de Préstamos del Usuario: {selectedClienteHistorial.nombre}
                </h2>
                <p className="text-xs text-slate-500">
                  Subclase BDOO: <span className="font-mono-numbers font-semibold text-indigo-700">{selectedClienteHistorial.clase_bdoo}</span> · Plazo máximo: {selectedClienteHistorial.dias_max_prestamo || 7} días
                </p>
              </div>
              <button
                onClick={() => setSelectedClienteHistorial(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block">Total Préstamos</span>
                  <span className="text-lg font-bold text-slate-900 font-mono-numbers">
                    {historialDelCliente.length}
                  </span>
                </div>
                <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-200">
                  <span className="text-blue-700 block">Vigentes Actuales</span>
                  <span className="text-lg font-bold text-blue-900 font-mono-numbers">
                    {historialDelCliente.filter(p => p.condicion).length}
                  </span>
                </div>
                <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200">
                  <span className="text-emerald-700 block">Devueltos</span>
                  <span className="text-lg font-bold text-emerald-700 font-mono-numbers">
                    {historialDelCliente.filter(p => !p.condicion).length}
                  </span>
                </div>
              </div>

              {historialDelCliente.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  Este lector aún no registra historial de préstamos en la biblioteca.
                </div>
              ) : (
                <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                      <th className="py-2.5 px-3">Código</th>
                      <th className="py-2.5 px-3">Libro</th>
                      <th className="py-2.5 px-3">F. Préstamo</th>
                      <th className="py-2.5 px-3">F. Límite</th>
                      <th className="py-2.5 px-3">F. Devolución</th>
                      <th className="py-2.5 px-3 text-right">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {historialDelCliente.map(p => (
                      <tr key={p.idprestamo}>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-500">
                          #{p.idprestamo.toString().padStart(4, '0')}
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">
                          {p.libro_titulo}
                          <div className="text-[10px] font-mono-numbers text-indigo-600">{p.libro_clase_bdoo}</div>
                        </td>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_prestamo}</td>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-600">{p.fecha_devolucion}</td>
                        <td className="py-2.5 px-3 font-mono-numbers text-slate-600">
                          {p.fecha_devolucion_real || 'En préstamo'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          {p.condicion ? (
                            p.esta_vencido ? (
                              <span className="inline-flex items-center gap-1 text-red-700 font-semibold text-[11px]">
                                <AlertTriangle className="w-3 h-3" /> Vencido ({p.dias_retraso}d)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-blue-700 font-semibold text-[11px]">
                                <Clock className="w-3 h-3" /> Vigente
                              </span>
                            )
                          ) : (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold text-[11px]">
                              <CheckCircle className="w-3 h-3" /> Devuelto
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
              <button
                onClick={() => setSelectedClienteHistorial(null)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg cursor-pointer"
              >
                Cerrar Historial
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
