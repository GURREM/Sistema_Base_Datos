/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Layers } from 'lucide-react';
import { Libro, LibroEnriquecido, Categoria, Editorial, Autor, TipoObjetoLibro } from '../../types/index.ts';
import { api } from '../../services/api.ts';

interface LibroModalProps {
  isOpen: boolean;
  onClose: () => void;
  libroToEdit: LibroEnriquecido | null;
  categorias: Categoria[];
  editoriales: Editorial[];
  autores: Autor[];
  onSuccess: () => void;
}

export const LibroModal: React.FC<LibroModalProps> = ({
  isOpen,
  onClose,
  libroToEdit,
  categorias,
  editoriales,
  autores,
  onSuccess
}) => {
  const [isbn, setIsbn] = useState('');
  const [tipoObjeto, setTipoObjeto] = useState<TipoObjetoLibro>('academico');
  const [titulo, setTitulo] = useState('');
  const [idcategoria, setIdcategoria] = useState<number | ''>('');
  const [ideditorial, setIdeditorial] = useState<number | ''>('');
  const [idautor, setIdautor] = useState<number | ''>('');
  const [yearEdicion, setYearEdicion] = useState('2023');
  const [numeroPaginas, setNumeroPaginas] = useState<number>(200);
  const [formato, setFormato] = useState('Rústica');
  const [peso, setPeso] = useState<number>(0.4);
  const [descripcion, setDescripcion] = useState('');
  const [imagen, setImagen] = useState('');
  const [cantidadDisponible, setCantidadDisponible] = useState<number>(3);
  const [nivelEducativo, setNivelEducativo] = useState('Secundaria');
  const [generoLiterario, setGeneroLiterario] = useState('Narrativa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (libroToEdit) {
      setIsbn(libroToEdit.isbn || '');
      setTipoObjeto(libroToEdit.tipo_objeto || 'academico');
      setTitulo(libroToEdit.titulo);
      setIdcategoria(libroToEdit.idcategoria || '');
      setIdeditorial(libroToEdit.ideditorial || '');
      setIdautor(libroToEdit.idautor || '');
      setYearEdicion(libroToEdit.year_edicion || '2023');
      setNumeroPaginas(libroToEdit.numero_paginas || 200);
      setFormato(libroToEdit.formato || 'Rústica');
      setPeso(libroToEdit.peso || 0.4);
      setDescripcion(libroToEdit.descripcion || '');
      setImagen(libroToEdit.imagen || '');
      setCantidadDisponible(libroToEdit.cantidad_disponible || 1);
      setNivelEducativo(libroToEdit.nivel_educativo || 'Secundaria');
      setGeneroLiterario(libroToEdit.genero_literario || 'Narrativa');
    } else {
      setIsbn('');
      setTipoObjeto('academico');
      setTitulo('');
      setIdcategoria(categorias[0]?.idcategoria || '');
      setIdeditorial(editoriales[0]?.ideditorial || '');
      setIdautor(autores[0]?.idautor || '');
      setYearEdicion(new Date().getFullYear().toString());
      setNumeroPaginas(250);
      setFormato('Rústica');
      setPeso(0.45);
      setDescripcion('Estante A-1, Nivel 1');
      setImagen('https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600');
      setCantidadDisponible(5);
      setNivelEducativo('Secundaria');
      setGeneroLiterario('Narrativa');
    }
    setErrorMessage(null);
  }, [libroToEdit, isOpen, categorias, editoriales, autores]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isbn.trim()) {
      setErrorMessage('El código ISBN del libro es obligatorio.');
      return;
    }
    if (!titulo.trim()) {
      setErrorMessage('El título del libro es obligatorio.');
      return;
    }

    try {
      setIsSubmitting(true);
      const payload: Partial<Libro> = {
        isbn: isbn.trim(),
        tipo_objeto: tipoObjeto,
        titulo: titulo.trim(),
        idcategoria: idcategoria ? Number(idcategoria) : null,
        ideditorial: ideditorial ? Number(ideditorial) : null,
        idautor: idautor ? Number(idautor) : null,
        year_edicion: yearEdicion,
        numero_paginas: Number(numeroPaginas),
        formato,
        peso: Number(peso),
        descripcion: descripcion.trim(),
        imagen: imagen.trim() || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600',
        cantidad_disponible: Math.max(0, Number(cantidadDisponible)),
        nivel_educativo: tipoObjeto === 'academico' ? nivelEducativo : undefined,
        genero_literario: tipoObjeto === 'literatura' ? generoLiterario : undefined
      };

      if (libroToEdit) {
        await api.updateLibro(libroToEdit.idlibro, payload);
      } else {
        await api.createLibro(payload);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error al guardar libro';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
      <div className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              {libroToEdit ? 'Modificar Objeto Libro' : 'Registrar Nuevo Objeto Libro en Catálogo'}
            </h2>
            <p className="text-xs text-slate-500">
              Modelado BDOO con herencia de clases: LibroAcademico, LibroLiteratura, LibroReferencia
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="p-3 text-xs bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Selección de Subclase BDOO (Herencia) */}
          <div className="p-3 bg-indigo-50/70 border border-indigo-200 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold text-indigo-950">
                <Layers className="w-3.5 h-3.5 text-indigo-700" />
                <span>Subclase Persistente (Herencia BDOO) *</span>
              </label>
              <span className="text-[10px] font-mono-numbers font-semibold px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded">
                extends ObjetoLibroBase
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={tipoObjeto}
                onChange={e => setTipoObjeto(e.target.value as TipoObjetoLibro)}
                className="sm:col-span-2 text-xs bg-white border border-indigo-200 rounded-lg py-2 px-3 text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-600 cursor-pointer"
              >
                <option value="academico">LibroAcademico (Plazo base: 7 días)</option>
                <option value="literatura">LibroLiteratura (Plazo base: 14 días)</option>
                <option value="referencia">LibroReferencia (Plazo base: 3 días)</option>
              </select>

              {tipoObjeto === 'academico' && (
                <input
                  type="text"
                  value={nivelEducativo}
                  onChange={e => setNivelEducativo(e.target.value)}
                  placeholder="Nivel (ej. Secundaria)"
                  className="text-xs bg-white border border-indigo-200 rounded-lg py-2 px-3 text-slate-900"
                />
              )}
              {tipoObjeto === 'literatura' && (
                <input
                  type="text"
                  value={generoLiterario}
                  onChange={e => setGeneroLiterario(e.target.value)}
                  placeholder="Género (ej. Novela)"
                  className="text-xs bg-white border border-indigo-200 rounded-lg py-2 px-3 text-slate-900"
                />
              )}
              {tipoObjeto === 'referencia' && (
                <div className="text-[11px] text-indigo-800 flex items-center px-2 font-medium">
                  Compendio / Diccionario
                </div>
              )}
            </div>
          </div>

          {/* ISBN y Título */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Código ISBN (ID Libro) *
              </label>
              <input
                type="text"
                value={isbn}
                onChange={e => setIsbn(e.target.value)}
                placeholder="Ej: 978-612-4039-01-0"
                required
                className="w-full text-xs bg-blue-50/50 border border-blue-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título de la Obra *
              </label>
              <input
                type="text"
                value={titulo}
                onChange={e => setTitulo(e.target.value)}
                placeholder="Ej: Los ríos profundos"
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Categoría, Autor, Editorial */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Autor *
              </label>
              <select
                value={idautor}
                onChange={e => setIdautor(e.target.value ? Number(e.target.value) : '')}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="">-- Seleccionar Autor --</option>
                {autores.filter(a => a.condicion).map(a => (
                  <option key={a.idautor} value={a.idautor}>{a.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Materia / Categoría *
              </label>
              <select
                value={idcategoria}
                onChange={e => setIdcategoria(e.target.value ? Number(e.target.value) : '')}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="">-- Seleccionar Materia --</option>
                {categorias.filter(c => c.condicion).map(c => (
                  <option key={c.idcategoria} value={c.idcategoria}>{c.nombre}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Editorial *
              </label>
              <select
                value={ideditorial}
                onChange={e => setIdeditorial(e.target.value ? Number(e.target.value) : '')}
                required
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="">-- Seleccionar Sello --</option>
                {editoriales.filter(ed => ed.condicion).map(ed => (
                  <option key={ed.ideditorial} value={ed.ideditorial}>{ed.nombre}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Metadatos Físicos del Esquema */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Año Edición
              </label>
              <input
                type="text"
                maxLength={4}
                value={yearEdicion}
                onChange={e => setYearEdicion(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nº Páginas
              </label>
              <input
                type="number"
                min={1}
                value={numeroPaginas}
                onChange={e => setNumeroPaginas(Number(e.target.value))}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Formato
              </label>
              <select
                value={formato}
                onChange={e => setFormato(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Rústica">Rústica</option>
                <option value="Tapa dura">Tapa dura</option>
                <option value="Tapa blanda">Tapa blanda</option>
                <option value="Anillado">Anillado</option>
                <option value="Folleto">Folleto</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Stock Físico *
              </label>
              <input
                type="number"
                min={0}
                value={cantidadDisponible}
                onChange={e => setCantidadDisponible(Number(e.target.value))}
                required
                className="w-full text-xs bg-blue-50 border border-blue-200 rounded-lg py-2 px-3 text-blue-900 font-bold font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* Ubicación Física y Peso */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ubicación en Estantería (Descripción física)
              </label>
              <input
                type="text"
                value={descripcion}
                onChange={e => setDescripcion(e.target.value)}
                placeholder="Ej: Estante Literario A-1, Nivel 2"
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Peso (Kg)
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                value={peso}
                onChange={e => setPeso(Number(e.target.value))}
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 font-mono-numbers focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          {/* URL de Imagen de Portada */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              URL Imagen de Portada (Opcional)
            </label>
            <input
              type="url"
              value={imagen}
              onChange={e => setImagen(e.target.value)}
              placeholder="https://..."
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2 shrink-0">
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
              {isSubmitting ? 'Guardando...' : libroToEdit ? 'Actualizar Objeto Libro' : 'Registrar Objeto Libro'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
