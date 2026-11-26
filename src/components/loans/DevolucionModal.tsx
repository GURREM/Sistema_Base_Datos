/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, CheckCircle, AlertTriangle } from 'lucide-react';
import { PrestamoEnriquecido } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface DevolucionModalProps {
  prestamo: PrestamoEnriquecido | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const DevolucionModal: React.FC<DevolucionModalProps> = ({
  prestamo,
  onClose,
  onSuccess
}) => {
  const [observacionDevolucion, setObservacionDevolucion] = useState('Devuelto en buen estado');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!prestamo) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      setIsSubmitting(true);
      await api.registrarDevolucion(prestamo.idprestamo, observacionDevolucion);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al procesar devolución';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Registrar Devolución de Libro
            </h2>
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
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg">
              {errorMessage}
            </div>
          )}

          <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Papeleta de Préstamo:</span>
              <span className="font-semibold text-slate-800 font-mono-numbers">
                #{prestamo.idprestamo.toString().padStart(4, '0')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Objeto Libro:</span>
              <span className="font-semibold text-slate-900 max-w-[220px] truncate text-right">
                {prestamo.libro_titulo} ({prestamo.libro_clase_bdoo})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Lector:</span>
              <span className="font-medium text-slate-800">
                {prestamo.cliente_nombre} ({prestamo.cliente_clase_bdoo})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cantidad prestada:</span>
              <span className="font-semibold text-blue-700 font-mono-numbers">
                +{prestamo.cantidad} ejemplar(es) al stock
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fecha Límite:</span>
              <span className={`font-mono-numbers font-semibold ${prestamo.esta_vencido ? 'text-red-600' : 'text-slate-700'}`}>
                {prestamo.fecha_devolucion} {prestamo.esta_vencido && `(${prestamo.dias_retraso}d de retraso)`}
              </span>
            </div>
          </div>

          {/* Estado del plazo de devolución */}
          {prestamo.esta_vencido ? (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-lg flex items-center justify-between text-xs text-red-800">
              <span className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                Devolución Fuera de Fecha Límite
              </span>
              <span className="font-mono-numbers font-semibold text-red-700">
                {prestamo.dias_retraso} día(s) de retraso
              </span>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between text-xs text-emerald-800">
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Devolución dentro del plazo límite
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Estado Físico del Ejemplar / Notas de Devolución
            </label>
            <input
              type="text"
              value={observacionDevolucion}
              onChange={e => setObservacionDevolucion(e.target.value)}
              placeholder="Ej: Devuelto en perfecto estado, páginas completas..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            Al confirmar, el estado del préstamo pasará a <span className="font-medium text-emerald-700">Devuelto</span> y se reincorporará automáticamente la cantidad prestada a la estantería del catálogo.
          </p>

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
              className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isSubmitting ? 'Procesando...' : 'Confirmar Devolución'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
