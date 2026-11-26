/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Layers } from 'lucide-react';
import { Cliente, ClienteTipo } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface ClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  clienteToEdit: Cliente | null;
  onSuccess: () => void;
}

export const ClienteModal: React.FC<ClienteModalProps> = ({
  isOpen,
  onClose,
  clienteToEdit,
  onSuccess
}) => {
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState<ClienteTipo>('estudiante');
  const [grado, setGrado] = useState('4to B');
  const [nivel, setNivel] = useState('Secundaria');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (clienteToEdit) {
      setNombre(clienteToEdit.nombre);
      setTipo(clienteToEdit.tipo === 'administrativo' ? 'publico_general' : clienteToEdit.tipo);
      setGrado(clienteToEdit.grado || '');
      setNivel(clienteToEdit.nivel || 'Secundaria');
      setTelefono(clienteToEdit.telefono || '');
      setEmail(clienteToEdit.email || '');
    } else {
      setNombre('');
      setTipo('estudiante');
      setGrado('1ro A');
      setNivel('Secundaria');
      setTelefono('');
      setEmail('');
    }
    setErrorMessage(null);
  }, [clienteToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      setErrorMessage('El nombre del lector es obligatorio.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: Partial<Cliente> = {
        nombre: nombre.trim(),
        tipo,
        grado: grado.trim(),
        nivel,
        telefono: telefono.trim(),
        email: email.trim()
      };

      if (clienteToEdit) {
        await api.updateCliente(clienteToEdit.idcliente, payload);
      } else {
        await api.createCliente(payload);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al guardar lector';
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
              {clienteToEdit ? 'Actualizar Objeto Lector' : 'Registrar Nuevo Lector en Biblioteca'}
            </h2>
            <p className="text-xs text-slate-500">
              Jerarquía de Usuarios BDOO: Estudiantes, Docentes y Público General (RF06)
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
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Subclase BDOO de Usuario */}
          <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <Layers className="w-3.5 h-3.5 text-indigo-700" />
                <span>Subclase de Usuario (Herencia BDOO) *</span>
              </label>
              <span className="text-[10px] font-mono-numbers font-semibold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded">
                extends LectorBase
              </span>
            </div>
            <select
              value={tipo}
              onChange={e => {
                const newTipo = e.target.value as ClienteTipo;
                setTipo(newTipo);
                if (newTipo === 'publico_general') {
                  setNivel('Comunidad');
                  setGrado('Lector Externo');
                }
              }}
              className="w-full text-xs bg-white border border-indigo-200 rounded-lg py-2 px-3 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
            >
              <option value="estudiante">Estudiante (LectorEstudiante · Plazo: 7 días · Máx. 2 libros)</option>
              <option value="docente">Docente (LectorDocente · Plazo: 15 días · Máx. 5 libros)</option>
              <option value="publico_general">Público General (LectorPublicoGeneral · Plazo: 5 días · Máx. 1 libro)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nombre Completo *
            </label>
            <input
              type="text"
              value={nombre}
              onChange={e => setNombre(e.target.value)}
              placeholder="Ej: Lucía Pacherres Gómez"
              required
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {tipo === 'estudiante' ? 'Grado y Sección' : tipo === 'docente' ? 'Área / Especialidad' : 'Ocupación / Referencia'}
              </label>
              <input
                type="text"
                value={grado}
                onChange={e => setGrado(e.target.value)}
                placeholder="Ej: 4to B, Área de Ciencias o Lector Externo"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nivel / Ámbito
              </label>
              <select
                value={nivel}
                onChange={e => setNivel(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="Secundaria">Secundaria</option>
                <option value="Primaria">Primaria</option>
                <option value="Comunidad">Comunidad / Externo</option>
                <option value="Institucional">Institucional</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Teléfono de Contacto
              </label>
              <input
                type="tel"
                value={telefono}
                onChange={e => setTelefono(e.target.value)}
                placeholder="Ej: 969123456"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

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
              {isSubmitting ? 'Guardando...' : clienteToEdit ? 'Actualizar Lector' : 'Registrar Lector'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
