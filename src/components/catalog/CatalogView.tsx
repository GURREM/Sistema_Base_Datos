/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Search,
  PlusCircle,
  LayoutGrid,
  List,
  Edit2,
  Power,
  BookOpen,
  MapPin,
  Layers
} from 'lucide-react';
import { LibroEnriquecido, Categoria } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface CatalogViewProps {
  libros: LibroEnriquecido[];
  categorias: Categoria[];
  isLoading: boolean;
  onOpenNuevoLibro: () => void;
  onEditLibro: (libro: LibroEnriquecido) => void;
  onPrestarLibroDirecto: (libro: LibroEnriquecido) => void;
  onRefresh: () => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  libros,
  categorias,
  isLoading,
  onOpenNuevoLibro,
  onEditLibro,
  onPrestarLibroDirecto,
  onRefresh
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategoria, setSelectedCategoria] = useState<string>('todas');
  const [selectedSubclase, setSelectedSubclase] = useState<string>('todas');
  const [soloDisponibles, setSoloDisponibles] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const filtered = libros.filter(l => {
    if (selectedCategoria !== 'todas' && l.idcategoria !== Number(selectedCategoria)) {
      return false;
    }
    if (selectedSubclase !== 'todas' && l.tipo_objeto !== selectedSubclase) {
      return false;
    }
    if (soloDisponibles && l.cantidad_disponible <= 0) {
      return false;
    }
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      const matchIsbn = l.isbn?.toLowerCase().includes(term);
      const matchTitulo = l.titulo.toLowerCase().includes(term);
      const matchAutor = l.autor_nombre?.toLowerCase().includes(term);
      const matchCat = l.categoria_nombre?.toLowerCase().includes(term);
      const matchEd = l.editorial_nombre?.toLowerCase().includes(term);
      const matchUb = l.descripcion?.toLowerCase().includes(term);
      const matchClase = l.clase_bdoo?.toLowerCase().includes(term);
      return matchIsbn || matchTitulo || matchAutor || matchCat || matchEd || matchUb || matchClase;
    }
    return true;
  });

  const handleToggleCondicion = async (libro: LibroEnriquecido) => {
    try {
      await api.updateLibro(libro.idlibro, {
        condicion: !libro.condicion
      });
      onRefresh();
    } catch (err) {
      console.error('Error al actualizar estado:', err);
    }
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Catálogo de Objetos Libro (BDOO)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Jerarquía de clases persistentes (LibroAcademico, LibroLiteratura, LibroReferencia), consultas por título/autor/categoría y stock (RF05)
          </p>
        </div>

        <button
          onClick={onOpenNuevoLibro}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors shadow-xs cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Registrar Objeto Libro</span>
        </button>
      </div>

      {/* Controles de Búsqueda y Filtros */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Input Buscador */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Consultar disponibilidad por título, autor, categoría, ISBN o subclase..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 transition-all"
            />
          </div>

          {/* Selectores de Subclase BDOO y Materia */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedSubclase}
              onChange={e => setSelectedSubclase(e.target.value)}
              className="text-xs bg-indigo-50/70 border border-indigo-200 rounded-lg py-2 px-3 text-indigo-950 font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
            >
              <option value="todas">Todas las Subclases BDOO</option>
              <option value="academico">LibroAcademico (7d)</option>
              <option value="literatura">LibroLiteratura (14d)</option>
              <option value="referencia">LibroReferencia (3d)</option>
            </select>

            <select
              value={selectedCategoria}
              onChange={e => setSelectedCategoria(e.target.value)}
              className="text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
            >
              <option value="todas">Todas las categorías ({categorias.length})</option>
              {categorias.map(c => (
                <option key={c.idcategoria} value={c.idcategoria}>
                  {c.nombre}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-1.5 text-xs text-slate-700 font-medium px-2 py-1.5 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100 transition-colors">
              <input
                type="checkbox"
                checked={soloDisponibles}
                onChange={e => setSoloDisponibles(e.target.checked)}
                className="rounded text-blue-600 focus:ring-blue-500"
              />
              <span className="whitespace-nowrap">Solo disponibles</span>
            </label>

            {/* Alternar Vista Cuadrícula / Tabla */}
            <div className="flex items-center p-1 bg-slate-100 rounded-lg">
              <button
                onClick={() => setViewMode('grid')}
                title="Vista en tarjetas"
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                title="Vista en tabla tabular"
                className={`p-1.5 rounded transition-colors cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Contenido Principal: Grid o Tabla */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="h-64 bg-slate-200 animate-pulse rounded-xl"></div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
          <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No se encontraron objetos libro</h3>
          <p className="text-xs text-slate-500 mt-1">
            Intenta cambiar los términos de búsqueda o filtros seleccionados.
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        /* VISTA EN TARJETAS */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(libro => {
            const disponible = libro.cantidad_disponible > 0 && libro.condicion;
            return (
              <div
                key={libro.idlibro}
                className={`bg-white rounded-xl border transition-all flex flex-col justify-between overflow-hidden shadow-xs ${
                  libro.condicion
                    ? 'border-slate-200 hover:border-slate-300'
                    : 'border-slate-200 opacity-60 bg-slate-50/60'
                }`}
              >
                <div className="p-4 space-y-3">
                  {/* Categoría y Subclase BDOO */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-700 truncate max-w-[140px]">
                      {libro.categoria_nombre}
                    </span>
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono-numbers text-[10px] font-semibold border border-indigo-100">
                      <Layers className="w-2.5 h-2.5" />
                      {libro.clase_bdoo || 'LibroAcademico'}
                    </span>
                  </div>

                  {/* ISBN Badge */}
                  {libro.isbn && (
                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-[10px] font-mono-numbers font-semibold text-slate-700 border border-slate-200/80">
                      <span>ISBN:</span>
                      <span>{libro.isbn}</span>
                    </div>
                  )}

                  {/* Título y Autor */}
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {libro.titulo}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5 truncate">
                      {libro.autor_nombre}
                    </p>
                  </div>

                  {/* Metadatos y comportamiento polimórfico */}
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
                    <span>{libro.editorial_nombre}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-numbers">Plazo base: {libro.dias_max_prestamo_base || 7}d</span>
                  </div>

                  {/* Ubicación Física */}
                  {libro.descripcion && (
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded border border-slate-100">
                      <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="truncate">{libro.descripcion}</span>
                    </div>
                  )}
                </div>

                {/* Footer de Tarjeta: Stock y Acciones */}
                <div className="px-4 py-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-500 block font-semibold">
                      Disponibilidad
                    </span>
                    <span
                      className={`text-xs font-bold font-mono-numbers ${
                        libro.cantidad_disponible > 0 ? 'text-emerald-700' : 'text-red-600'
                      }`}
                    >
                      {libro.cantidad_disponible} ejemplar(es)
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => onEditLibro(libro)}
                      title="Editar objeto libro"
                      className="p-1.5 text-slate-500 hover:text-slate-800 hover:bg-white rounded transition-colors cursor-pointer border border-transparent hover:border-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleToggleCondicion(libro)}
                      title={libro.condicion ? 'Desactivar del catálogo' : 'Reactivar libro'}
                      className={`p-1.5 rounded transition-colors cursor-pointer border border-transparent ${
                        libro.condicion
                          ? 'text-slate-400 hover:text-red-600 hover:bg-white'
                          : 'text-emerald-600 hover:bg-white'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>

                    {disponible && (
                      <button
                        onClick={() => onPrestarLibroDirecto(libro)}
                        className="px-2.5 py-1 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded transition-colors cursor-pointer shadow-xs"
                      >
                        Prestar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* VISTA EN TABLA TABULAR COMPACTA */
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <th className="py-3 px-4">ISBN</th>
                  <th className="py-3 px-4">Título de la Obra</th>
                  <th className="py-3 px-4">Subclase BDOO</th>
                  <th className="py-3 px-4">Autor</th>
                  <th className="py-3 px-4">Categoría</th>
                  <th className="py-3 px-4">Plazo Base</th>
                  <th className="py-3 px-4 text-center">Stock</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map(libro => (
                  <tr
                    key={libro.idlibro}
                    className={`hover:bg-slate-50/70 transition-colors ${
                      !libro.condicion ? 'opacity-60 bg-slate-50/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 font-mono-numbers text-slate-700 font-semibold whitespace-nowrap">
                      {libro.isbn || `#${libro.idlibro.toString().padStart(4, '0')}`}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900 max-w-[220px] truncate">
                      {libro.titulo}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-mono-numbers text-[10px] font-semibold">
                        {libro.clase_bdoo || 'LibroAcademico'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700">{libro.autor_nombre}</td>
                    <td className="py-3 px-4 text-slate-600">{libro.categoria_nombre}</td>
                    <td className="py-3 px-4 font-mono-numbers text-slate-600">
                      {libro.dias_max_prestamo_base || 7} días
                    </td>
                    <td className="py-3 px-4 text-center font-mono-numbers font-bold">
                      <span className={libro.cantidad_disponible > 0 ? 'text-emerald-700' : 'text-red-600'}>
                        {libro.cantidad_disponible}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onEditLibro(libro)}
                          title="Editar"
                          className="p-1 text-slate-500 hover:text-slate-800 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleToggleCondicion(libro)}
                          title={libro.condicion ? 'Desactivar' : 'Activar'}
                          className="p-1 text-slate-500 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer"
                        >
                          <Power className="w-3.5 h-3.5" />
                        </button>
                        {libro.cantidad_disponible > 0 && libro.condicion && (
                          <button
                            onClick={() => onPrestarLibroDirecto(libro)}
                            className="px-2 py-0.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded cursor-pointer shadow-xs"
                          >
                            Prestar
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
