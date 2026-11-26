/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, Lock, User, AlertCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

export const LoginView: React.FC = () => {
  const { login, isLoading } = useAuth();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await login(username, password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al iniciar sesión';
      setError(msg);
    }
  };

  const handleQuickLogin = (u: string, p: string) => {
    setUsername(u);
    setPassword(p);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Banner institucional */}
        <div className="p-8 bg-blue-900 text-white text-center space-y-2">
          <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center mx-auto shadow-inner">
            <BookOpen className="w-6 h-6 text-blue-200" />
          </div>
          <div className="text-[11px] font-semibold tracking-widest uppercase text-blue-200">
            Base de Datos Orientada a Objetos (BDOO)
          </div>
          <h1 className="text-lg font-extrabold tracking-tight">
            Sistema de Control y Registro de Libros
          </h1>
          <p className="text-xs text-blue-200">
            Gestión de Inventario, Préstamos y Devoluciones
          </p>
        </div>

        {/* Formulario */}
        <div className="p-8 space-y-6">
          {error && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Usuario del Sistema (Login)
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  required
                  placeholder="admin o auxiliar"
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Contraseña de Acceso
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 text-xs font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer shadow-xs disabled:opacity-50"
            >
              {isLoading ? 'Verificando credenciales...' : 'Ingresar al Sistema'}
            </button>
          </form>

          {/* Accesos rápidos demostrativos */}
          <div className="pt-4 border-t border-slate-100 space-y-2">
            <span className="text-[11px] font-semibold text-slate-500 block text-center">
              Credenciales Demostrativas Institucionales:
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'admin123')}
                className="p-2 text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-bold text-slate-900">Bibliotecario Titular</div>
                <div className="text-[10px] text-slate-500 font-mono-numbers">admin / admin123</div>
              </button>
              <button
                type="button"
                onClick={() => handleQuickLogin('auxiliar', 'biblio2024')}
                className="p-2 text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors cursor-pointer"
              >
                <div className="text-[11px] font-bold text-slate-900">Auxiliar de Sala</div>
                <div className="text-[10px] text-slate-500 font-mono-numbers">auxiliar / biblio2024</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
