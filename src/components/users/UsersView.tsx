/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Edit2,
  Power,
  Key,
  X,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle2
} from 'lucide-react';
import { Usuario } from '../../types/index.ts';
import { api } from '../../services/api.ts';
import { useAuth } from '../../context/AuthContext.tsx';

interface UsersViewProps {
  usuarios: Usuario[];
  isLoading: boolean;
  onRefresh: () => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  usuarios,
  isLoading,
  onRefresh
}) => {
  const { currentUser, switchUser } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Usuario | null>(null);

  // Form states
  const [dni, setDni] = useState('');
  const [nombre, setNombre] = useState('');
  const [direccion, setDireccion] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [login, setLogin] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingUser(null);
    setDni('');
    setNombre('');
    setDireccion('Piura');
    setFechaNacimiento('1990-01-01');
    setTelefono('');
    setEmail('');
    setLogin('');
    setContrasena('');
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const openEditModal = (u: Usuario) => {
    setEditingUser(u);
    setDni(u.dni);
    setNombre(u.nombre);
    setDireccion(u.direccion || '');
    setFechaNacimiento(u.fecha_nacimiento || '');
    setTelefono(u.telefono || '');
    setEmail(u.email || '');
    setLogin(u.login);
    setContrasena('');
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    try {
      setIsSubmitting(true);
      if (editingUser) {
        const payload: Partial<Usuario> = {
          nombre: nombre.trim(),
          dni: dni.trim(),
          direccion: direccion.trim(),
          fecha_nacimiento: fechaNacimiento,
          telefono: telefono.trim(),
          email: email.trim(),
          login: login.trim()
        };
        if (contrasena.trim()) {
          payload.contrasena = contrasena.trim();
        }
        await api.updateUsuario(editingUser.idusuario, payload);
      } else {
        if (!contrasena.trim()) {
          setErrorMessage('La contraseña es obligatoria para nuevos usuarios.');
          setIsSubmitting(false);
          return;
        }
        await api.createUsuario({
          dni: dni.trim(),
          nombre: nombre.trim(),
          direccion: direccion.trim(),
          fecha_nacimiento: fechaNacimiento,
          telefono: telefono.trim(),
          email: email.trim(),
          login: login.trim(),
          contrasena: contrasena.trim()
        });
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al guardar usuario';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleCondicion = async (u: Usuario) => {
    try {
      await api.updateUsuario(u.idusuario, {
        condicion: !u.condicion
      });
      onRefresh();
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Personal Bibliotecario y Cuentas de Acceso
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Administración del personal encargado de prestar, catalogar y custodiar libros (RF02)
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>+ Registrar Nuevo Personal</span>
        </button>
      </div>

      {/* Grid de Personal */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {usuarios.map(u => {
          const isCurrent = currentUser?.idusuario === u.idusuario;
          return (
            <div
              key={u.idusuario}
              className={`bg-white rounded-xl border p-5 space-y-4 shadow-xs flex flex-col justify-between transition-all ${
                isCurrent ? 'border-blue-600 ring-1 ring-blue-600' : 'border-slate-200'
              } ${!u.condicion ? 'opacity-60 bg-slate-50' : ''}`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm">
                      {u.nombre.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-tight">
                        {u.nombre}
                      </h3>
                      <div className="text-xs text-slate-500 font-mono-numbers">
                        DNI: {u.dni} · Login: @{u.login}
                      </div>
                    </div>
                  </div>

                  {isCurrent && (
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full">
                      Sesión Activa
                    </span>
                  )}
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  {u.email && (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{u.email}</span>
                    </div>
                  )}
                  {u.telefono && (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono-numbers">{u.telefono}</span>
                    </div>
                  )}
                  {u.direccion && (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{u.direccion}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <div>
                  {!isCurrent && (
                    <button
                      onClick={() => switchUser(u)}
                      className="text-xs font-medium text-blue-700 hover:text-blue-800 transition-colors cursor-pointer"
                    >
                      Usar esta cuenta
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(u)}
                    title="Editar datos / Cambiar contraseña"
                    className="p-1.5 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleToggleCondicion(u)}
                    title={u.condicion ? 'Desactivar acceso' : 'Habilitar acceso'}
                    className={`p-1.5 rounded hover:bg-slate-100 cursor-pointer ${
                      u.condicion ? 'text-slate-400 hover:text-red-600' : 'text-emerald-600'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Crear / Editar Personal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">
                {editingUser ? 'Modificar Personal' : 'Registrar Personal de Biblioteca'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    DNI *
                  </label>
                  <input
                    type="text"
                    maxLength={15}
                    value={dni}
                    onChange={e => setDni(e.target.value)}
                    required
                    placeholder="02847192"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Login de Usuario *
                  </label>
                  <input
                    type="text"
                    value={login}
                    onChange={e => setLogin(e.target.value)}
                    required
                    placeholder="ej: jmorales"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombres y Apellidos Completos *
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  required
                  placeholder="Juan Carlos Morales Silva"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Teléfono
                  </label>
                  <input
                    type="tel"
                    value={telefono}
                    onChange={e => setTelefono(e.target.value)}
                    placeholder="969451230"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Correo Institucional
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="usuario@rosalesortega.edu.pe"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Dirección Domiciliaria
                </label>
                <input
                  type="text"
                  value={direccion}
                  onChange={e => setDireccion(e.target.value)}
                  placeholder="Urb. Miraflores Mz. D, Piura"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {editingUser ? 'Nueva Contraseña (dejar en blanco para conservar)' : 'Contraseña de Acceso *'}
                </label>
                <input
                  type="password"
                  value={contrasena}
                  onChange={e => setContrasena(e.target.value)}
                  placeholder={editingUser ? '••••••••' : 'Asignar contraseña segura'}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg cursor-pointer shadow-xs disabled:opacity-50"
                >
                  {isSubmitting ? 'Guardando...' : 'Guardar Datos'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
