/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, Printer } from 'lucide-react';
import { PrestamoEnriquecido } from '../../types/index.ts';

interface ComprobanteModalProps {
  prestamo: PrestamoEnriquecido | null;
  onClose: () => void;
}

export const ComprobanteModal: React.FC<ComprobanteModalProps> = ({
  prestamo,
  onClose
}) => {
  if (!prestamo) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 no-print">
          <h2 className="text-sm font-bold text-slate-900">
            Boleta Oficial de Préstamo Bibliográfico
          </h2>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Formato de Impresión Formal */}
        <div className="p-8 space-y-6 text-slate-900 bg-white">
          <div className="text-center border-b border-slate-300 pb-4 space-y-1">
            <div className="text-xs uppercase tracking-widest text-slate-500 font-semibold">
              Base de Datos Orientada a Objetos (BDOO)
            </div>
            <div className="text-base font-extrabold text-slate-900">
              SISTEMA DE CONTROL Y REGISTRO DE LIBROS DE BIBLIOTECA
            </div>
            <div className="text-xs text-slate-600">
              Control de Inventario, Préstamos y Devoluciones
            </div>
            <div className="inline-block mt-2 px-3 py-1 bg-slate-100 rounded text-xs font-mono-numbers font-bold text-blue-900 border border-slate-200">
              PAPELETA DE PRÉSTAMO Nº {prestamo.idprestamo.toString().padStart(5, '0')}
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-4 pb-2 border-b border-slate-100">
              <div>
                <span className="text-slate-500 block text-[11px]">Fecha de Préstamo:</span>
                <span className="font-semibold text-slate-800 font-mono-numbers">
                  {prestamo.fecha_prestamo}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block text-[11px]">Fecha Límite Devolución:</span>
                <span className="font-semibold text-blue-800 font-mono-numbers">
                  {prestamo.fecha_devolucion}
                </span>
              </div>
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Usuario / Lector ({prestamo.cliente_clase_bdoo}):</span>
              <div className="font-bold text-slate-900 text-sm">{prestamo.cliente_nombre}</div>
              <div className="text-slate-600 text-[11px]">
                {prestamo.cliente_grado || prestamo.cliente_tipo} {prestamo.cliente_telefono && `· Tel: ${prestamo.cliente_telefono}`}
              </div>
            </div>

            <div>
              <span className="text-slate-500 block text-[11px]">Objeto Libro ({prestamo.libro_clase_bdoo}):</span>
              <div className="font-bold text-slate-900 text-sm">{prestamo.libro_titulo}</div>
              <div className="text-slate-600 text-[11px]">
                {prestamo.libro_isbn && (
                  <>
                    ISBN: <strong className="font-mono-numbers">{prestamo.libro_isbn}</strong> ·{' '}
                  </>
                )}
                Cantidad: <strong className="font-mono-numbers">{prestamo.cantidad}</strong> ejemplar(es)
              </div>
            </div>

            {prestamo.observacion && (
              <div>
                <span className="text-slate-500 block text-[11px]">Finalidad / Observación:</span>
                <div className="text-slate-700 italic">{prestamo.observacion}</div>
              </div>
            )}

            <div className="pt-2 text-[11px] text-slate-500">
              Registrado por: <strong>{prestamo.usuario_nombre}</strong> (Personal Bibliotecario)
            </div>
          </div>

          {/* Firmas */}
          <div className="pt-8 border-t border-dashed border-slate-300 grid grid-cols-2 gap-8 text-center text-[10px]">
            <div className="space-y-1">
              <div className="border-t border-slate-400 w-32 mx-auto pt-1"></div>
              <div className="font-semibold text-slate-800">Firma del Lector</div>
              <div className="text-slate-500">Estudiante / Docente / Público</div>
            </div>
            <div className="space-y-1">
              <div className="border-t border-slate-400 w-32 mx-auto pt-1"></div>
              <div className="font-semibold text-slate-800">Vº Bº Biblioteca</div>
              <div className="text-slate-500">Sistema Bibliotecario BDOO</div>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Cerrar
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir Papeleta</span>
          </button>
        </div>
      </div>
    </div>
  );
};
