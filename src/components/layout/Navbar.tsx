/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAuth } from '../../context/AuthContext.tsx';
import { BookOpen, User, LogOut, RefreshCw } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenNuevoPrestamo: () => void;
  onResetData: () => void;
  isResetting: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenNuevoPrestamo,
  onResetData,
  isResetting
}) => {
  const { currentUser, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-8 px-6 py-3.5 bg-white border-b border-slate-200 shadow-xs">
      {/* Zone 1: Brand Wordmark */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-900 text-white shadow-xs">
          <BookOpen className="w-5 h-5 text-blue-200" />
        </div>
        <div className="flex flex-col">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Sistema de Información Bibliotecario (BDOO)
          </span>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            Control y Registro de Libros · Base de Datos Orientada a Objetos
          </span>
        </div>
      </div>

      {/* Zone 2: Navigation Links */}
      <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'dashboard'
              ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
              : 'hover:text-slate-900'
          }`}
        >
          Resumen
        </button>
        <button
          onClick={() => setActiveTab('prestamos')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'prestamos'
              ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
              : 'hover:text-slate-900'
          }`}
        >
          Préstamos y Devoluciones
        </button>
        <button
          onClick={() => setActiveTab('catalogo')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'catalogo'
              ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
              : 'hover:text-slate-900'
          }`}
        >
          Catálogo Bibliográfico
        </button>
        <button
          onClick={() => setActiveTab('clientes')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'clientes'
              ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
              : 'hover:text-slate-900'
          }`}
        >
          Lectores
        </button>
        <button
          onClick={() => setActiveTab('reportes')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'reportes'
              ? 'text-blue-700 font-semibold border-b-2 border-blue-700'
              : 'hover:text-slate-900'
          }`}
        >
          Reportes y Estadísticas
        </button>
      </nav>

      {/* Zone 3: Actions & User Profile */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onClick={onResetData}
          disabled={isResetting}
          title="Restaurar datos de prueba institucionales"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isResetting ? 'animate-spin' : ''}`} />
          <span className="whitespace-nowrap">Reiniciar Datos</span>
        </button>

        <button
          onClick={onOpenNuevoPrestamo}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>+ Nuevo Préstamo</span>
        </button>

        {currentUser && (
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-900 truncate max-w-[130px]">
                {currentUser.nombre.split(' ')[0]} {currentUser.nombre.split(' ')[1] || ''}
              </span>
              <span className="text-[10px] text-slate-500 font-mono-numbers">
                DNI: {currentUser.dni}
              </span>
            </div>
            <button
              onClick={logout}
              title="Cerrar sesión"
              className="p-1.5 text-slate-500 hover:text-red-600 hover:bg-slate-100 rounded-md transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
