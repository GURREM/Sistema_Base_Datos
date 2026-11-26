/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, BookOpen, User, Calendar, AlertCircle } from 'lucide-react';
import { LibroEnriquecido, Cliente, Usuario } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface NuevoPrestamoModalProps {
  isOpen: boolean;
  onClose: () => void;
  libros: LibroEnriquecido[];
  clientes: Cliente[];
  currentUser: Usuario | null;
  onSuccess: () => void;
}

export const NuevoPrestamoModal: React.FC<NuevoPrestamoModalProps> = ({
  isOpen,
  onClose,
  libros,
  clientes,
  currentUser,
  onSuccess
}) => {
  const [selectedLibroId, setSelectedLibroId] = useState<number | ''>('');
  const [selectedClienteId, setSelectedClienteId] = useState<number | ''>('');
  const [cantidad, setCantidad] = useState<number>(1);

  const hoyStr = new Date().toISOString().split('T')[0];
  const defaultDevStr = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const [fechaPrestamo, setFechaPrestamo] = useState<string>(hoyStr);
  const [fechaDevolucion, setFechaDevolucion] = useState<string>(defaultDevStr);
  const [observacion, setObservacion] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const selectedLibro = libros.find(l => l.idlibro === Number(selectedLibroId));
  const maxDisponible = selectedLibro ? selectedLibro.cantidad_disponible : 1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedLibroId) {
      setErrorMessage('Por favor selecciona un libro disponible.');
      return;
    }
    if (!selectedClienteId) {
      setErrorMessage('Por favor selecciona un lector.');
      return;
    }
    if (!currentUser) {
      setErrorMessage('Sesión no válida para registrar el préstamo.');
      return;
    }

    if (selectedLibro && selectedLibro.cantidad_disponible < cantidad) {
      setErrorMessage(`Stock insuficiente. Solo quedan ${selectedLibro.cantidad_disponible} ejemplares.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await api.createPrestamo({
        idlibro: Number(selectedLibroId),
        idcliente: Number(selectedClienteId),
        idusuario: currentUser.idusuario,
        fecha_prestamo: fechaPrestamo,
        fecha_devolucion: fechaDevolucion,
        cantidad,
        observacion
      });
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al registrar préstamo';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Registrar Nuevo Préstamo de Libro
            </h2>
            <p className="text-xs text-slate-500">
              Control de salida y descuento automático de stock (RF07)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Selección de Libro */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Libro a Prestar (Solo ejemplares disponibles) *
            </label>
            <div className="relative">
              <select
                value={selectedLibroId}
                onChange={e => {
                  setSelectedLibroId(e.target.value ? Number(e.target.value) : '');
                  setCantidad(1);
                }}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="">-- Seleccionar Libro del Catálogo --</option>
                {libros
                  .filter(l => l.condicion)
                  .map(l => (
                    <option
                      key={l.idlibro}
                      value={l.idlibro}
                      disabled={l.cantidad_disponible <= 0}
                    >
                      [{l.isbn}] {l.titulo} — {l.autor_nombre} ({l.cantidad_disponible} disponibles)
                    </option>
                  ))}
              </select>
            </div>
            {selectedLibro && (
              <div className="mt-1.5 text-[11px] text-slate-600 flex items-center justify-between bg-blue-50/60 p-2 rounded border border-blue-100">
                <span>
                  Ubicación: <strong className="text-slate-800">{selectedLibro.descripcion || 'Estante General'}</strong>
                </span>
                <span className="font-semibold text-blue-700 font-mono-numbers">
                  Stock actual: {selectedLibro.cantidad_disponible} ejem.
                </span>
              </div>
            )}
          </div>

          {/* Selección de Lector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Lector / Beneficiario *
            </label>
            <select
              value={selectedClienteId}
              onChange={e => setSelectedClienteId(e.target.value ? Number(e.target.value) : '')}
              required
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="">-- Seleccionar Estudiante, Docente o Público General --</option>
              {clientes
                .filter(c => c.condicion)
                .map(c => (
                  <option key={c.idcliente} value={c.idcliente}>
                    {c.nombre} [{c.tipo === 'publico_general' ? 'PÚBLICO GENERAL' : c.tipo.toUpperCase()}: {c.grado || 'General'}]
                  </option>
                ))}
            </select>
          </div>

          {/* Cantidad y Fechas */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Cantidad
              </label>
              <input
                type="number"
                min={1}
                max={Math.max(1, maxDisponible)}
                value={cantidad}
                onChange={e => setCantidad(Number(e.target.value))}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fecha Préstamo
              </label>
              <input
                type="date"
                value={fechaPrestamo}
                onChange={e => setFechaPrestamo(e.target.value)}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Límite Devolución
              </label>
              <input
                type="date"
                value={fechaDevolucion}
                onChange={e => setFechaDevolucion(e.target.value)}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Observaciones del Préstamo
            </label>
            <input
              type="text"
              value={observacion}
              onChange={e => setObservacion(e.target.value)}
              placeholder="Ej: Para monografía de historia, Plan Lector, etc."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          {/* Footer de Acciones */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Registrando...' : 'Confirmar Préstamo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
