/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BookMarked,
  Users,
  Tags,
  BarChart3,
  ShieldCheck,
  Building2,
  Info
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.tsx';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  prestamosVencidosCount: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  prestamosVencidosCount
}) => {
  const { currentUser } = useAuth();

  const navItems = [
    {
      id: 'dashboard',
      label: 'Panel General',
      icon: LayoutDashboard,
      description: 'Métricas e indicadores clave'
    },
    {
      id: 'prestamos',
      label: 'Préstamos y Devoluciones',
      icon: ArrowLeftRight,
      badge: prestamosVencidosCount > 0 ? `${prestamosVencidosCount} por vencer` : undefined,
      badgeColor: 'text-amber-700 bg-amber-50',
      description: 'Control de circulación'
    },
    {
      id: 'catalogo',
      label: 'Catálogo de Libros',
      icon: BookMarked,
      description: 'Inventario bibliográfico'
    },
    {
      id: 'clientes',
      label: 'Lectores y Estudiantes',
      icon: Users,
      description: 'Registro de la comunidad escolar'
    },
    {
      id: 'maestros',
      label: 'Autores y Editoriales',
      icon: Tags,
      description: 'Categorías, sellos y creadores'
    },
    {
      id: 'reportes',
      label: 'Reportes y Actas',
      icon: BarChart3,
      description: 'Exportación y estadísticas'
    },
    {
      id: 'usuarios',
      label: 'Personal Bibliotecario',
      icon: ShieldCheck,
      description: 'Cuentas de administradores'
    }
  ];

  return (
    <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0 min-h-[calc(100vh-61px)] border-r border-slate-800">
      <div className="p-4 border-b border-slate-800/80">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg bg-slate-800/60 border border-slate-700/50">
          <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-white truncate">
              Control de Libros BDOO
            </span>
            <span className="text-[11px] text-slate-400 truncate">
              Base de Datos Orientada a Objetos
            </span>
          </div>
        </div>
      </div>

      <nav className="p-3 space-y-1 flex-1">
        <div className="px-3 py-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Módulos del Sistema
        </div>

        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${item.badgeColor}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Info Institucional en la base del sidebar */}
      <div className="p-4 border-t border-slate-800/80 bg-slate-950/40 text-[11px] text-slate-400 space-y-1">
        <div className="flex items-center gap-1.5 text-slate-300 font-medium">
          <Info className="w-3.5 h-3.5 text-blue-400" />
          <span>Atención al Usuario</span>
        </div>
        <p className="text-[10px] leading-relaxed text-slate-400">
          Turno Mañana: 7:30 am - 1:00 pm<br />
          Turno Tarde: 1:30 pm - 6:30 pm
        </p>
        {currentUser && (
          <div className="pt-2 text-[10px] text-slate-500 font-mono-numbers">
            Sesión: {currentUser.login} ({currentUser.dni})
          </div>
        )}
      </div>
    </aside>
  );
};
