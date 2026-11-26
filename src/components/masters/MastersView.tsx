/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Tags,
  Building,
  UserCheck,
  PlusCircle,
  Edit2,
  Power,
  X,
  BookOpen
} from 'lucide-react';
import { Categoria, Editorial, Autor, LibroEnriquecido } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface MastersViewProps {
  categorias: Categoria[];
  editoriales: Editorial[];
  autores: Autor[];
  libros: LibroEnriquecido[];
  onRefresh: () => void;
}

export const MastersView: React.FC<MastersViewProps> = ({
  categorias,
  editoriales,
  autores,
  libros,
  onRefresh
}) => {
  const [activeTab, setActiveTab] = useState<'categorias' | 'editoriales' | 'autores'>('categorias');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ id: number; nombre: string; descripcion: string } | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreateModal = () => {
    setEditingItem(null);
    setNombre('');
    setDescripcion('');
    setIsModalOpen(true);
  };

  const openEditModal = (item: { id: number; nombre: string; descripcion: string }) => {
    setEditingItem(item);
    setNombre(item.nombre);
    setDescripcion(item.descripcion);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    try {
      setIsSubmitting(true);
      if (activeTab === 'categorias') {
        if (editingItem) {
          await api.updateCategoria(editingItem.id, { nombre: nombre.trim(), descripcion: descripcion.trim() });
        } else {
          await api.createCategoria({ nombre: nombre.trim(), descripcion: descripcion.trim() });
        }
      } else if (activeTab === 'editoriales') {
        if (editingItem) {
          await api.updateEditorial(editingItem.id, { nombre: nombre.trim(), descripcion: descripcion.trim() });
        } else {
          await api.createEditorial({ nombre: nombre.trim(), descripcion: descripcion.trim() });
        }
      } else {
        if (editingItem) {
          await api.updateAutor(editingItem.id, { nombre: nombre.trim(), descripcion: descripcion.trim() });
        } else {
          await api.createAutor({ nombre: nombre.trim(), descripcion: descripcion.trim() });
        }
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err) {
      console.error('Error al guardar:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: number, currentCondicion: boolean) => {
    try {
      if (activeTab === 'categorias') {
        await api.updateCategoria(id, { condicion: !currentCondicion });
      } else if (activeTab === 'editoriales') {
        await api.updateEditorial(id, { condicion: !currentCondicion });
      } else {
        await api.updateAutor(id, { condicion: !currentCondicion });
      }
      onRefresh();
    } catch (err) {
      console.error('Error al cambiar condición:', err);
    }
  };

  // Conteo de libros asociados
  const getLibrosCount = (id: number, type: 'categoria' | 'editorial' | 'autor') => {
    if (type === 'categoria') return libros.filter(l => l.idcategoria === id).length;
    if (type === 'editorial') return libros.filter(l => l.ideditorial === id).length;
    return libros.filter(l => l.idautor === id).length;
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tablas Maestras y Clasificación Bibliográfica
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gestión de Categorías/Materias, Editoriales y Autores (RF03 y RF04)
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>
            + Registrar {activeTab === 'categorias' ? 'Categoría' : activeTab === 'editoriales' ? 'Editorial' : 'Autor'}
          </span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('categorias')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'categorias'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Tags className="w-3.5 h-3.5" />
          <span>Categorías / Materias ({categorias.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('editoriales')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'editoriales'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>Editoriales y Sellos ({editoriales.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('autores')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
            activeTab === 'autores'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          <span>Autores y Escritores ({autores.length})</span>
        </button>
      </div>

      {/* Tabla de Registros */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
              <th className="py-3 px-4 w-16">ID</th>
              <th className="py-3 px-4">Nombre Oficial</th>
              <th className="py-3 px-4">Descripción / Referencia</th>
              <th className="py-3 px-4 text-center">Títulos Vinculados</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {activeTab === 'categorias' &&
              categorias.map(cat => {
                const count = getLibrosCount(cat.idcategoria, 'categoria');
                return (
                  <tr
                    key={cat.idcategoria}
                    className={`hover:bg-slate-50/70 transition-colors ${!cat.condicion ? 'opacity-60 bg-slate-50/30' : ''}`}
                  >
                    <td className="py-3 px-4 font-mono-numbers text-slate-500">#{cat.idcategoria}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{cat.nombre}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-md truncate">{cat.descripcion || '—'}</td>
                    <td className="py-3 px-4 text-center font-mono-numbers font-medium text-blue-700">{count} libros</td>
                    <td className="py-3 px-4">
                      <span className={`text-[11px] font-semibold ${cat.condicion ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {cat.condicion ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal({ id: cat.idcategoria, nombre: cat.nombre, descripcion: cat.descripcion })}
                          className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggle(cat.idcategoria, cat.condicion)}
                          className={`p-1 rounded hover:bg-slate-100 cursor-pointer ${cat.condicion ? 'text-slate-400 hover:text-red-600' : 'text-emerald-600'}`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

            {activeTab === 'editoriales' &&
              editoriales.map(ed => {
                const count = getLibrosCount(ed.ideditorial, 'editorial');
                return (
                  <tr
                    key={ed.ideditorial}
                    className={`hover:bg-slate-50/70 transition-colors ${!ed.condicion ? 'opacity-60 bg-slate-50/30' : ''}`}
                  >
                    <td className="py-3 px-4 font-mono-numbers text-slate-500">#{ed.ideditorial}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{ed.nombre}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-md truncate">{ed.descripcion || '—'}</td>
                    <td className="py-3 px-4 text-center font-mono-numbers font-medium text-blue-700">{count} libros</td>
                    <td className="py-3 px-4">
                      <span className={`text-[11px] font-semibold ${ed.condicion ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {ed.condicion ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal({ id: ed.ideditorial, nombre: ed.nombre, descripcion: ed.descripcion })}
                          className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggle(ed.ideditorial, ed.condicion)}
                          className={`p-1 rounded hover:bg-slate-100 cursor-pointer ${ed.condicion ? 'text-slate-400 hover:text-red-600' : 'text-emerald-600'}`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

            {activeTab === 'autores' &&
              autores.map(aut => {
                const count = getLibrosCount(aut.idautor, 'autor');
                return (
                  <tr
                    key={aut.idautor}
                    className={`hover:bg-slate-50/70 transition-colors ${!aut.condicion ? 'opacity-60 bg-slate-50/30' : ''}`}
                  >
                    <td className="py-3 px-4 font-mono-numbers text-slate-500">#{aut.idautor}</td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{aut.nombre}</td>
                    <td className="py-3 px-4 text-slate-600 max-w-md truncate">{aut.descripcion || '—'}</td>
                    <td className="py-3 px-4 text-center font-mono-numbers font-medium text-blue-700">{count} libros</td>
                    <td className="py-3 px-4">
                      <span className={`text-[11px] font-semibold ${aut.condicion ? 'text-emerald-700' : 'text-slate-400'}`}>
                        {aut.condicion ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEditModal({ id: aut.idautor, nombre: aut.nombre, descripcion: aut.descripcion })}
                          className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggle(aut.idautor, aut.condicion)}
                          className={`p-1 rounded hover:bg-slate-100 cursor-pointer ${aut.condicion ? 'text-slate-400 hover:text-red-600' : 'text-emerald-600'}`}
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      {/* Modal Crear / Editar */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50">
              <h2 className="text-sm font-bold text-slate-900">
                {editingItem ? 'Modificar' : 'Registrar'}{' '}
                {activeTab === 'categorias' ? 'Categoría' : activeTab === 'editoriales' ? 'Editorial' : 'Autor'}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre Oficial *
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={e => setNombre(e.target.value)}
                  required
                  placeholder="Ej: Literatura Regional, Santillana, etc."
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Descripción o Alcance
                </label>
                <textarea
                  value={descripcion}
                  onChange={e => setDescripcion(e.target.value)}
                  rows={3}
                  placeholder="Detalles sobre el área o catálogo..."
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
                  {isSubmitting ? 'Guardando...' : 'Guardar Registro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
