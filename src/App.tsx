/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { api } from './services/api.ts';
import {
  DashboardMetrics,
  LibroEnriquecido,
  PrestamoEnriquecido,
  ClienteEnriquecido,
  Categoria,
  Editorial,
  Autor,
  Usuario
} from './types/index.ts';

import { Navbar } from './components/layout/Navbar.tsx';
import { Sidebar } from './components/layout/Sidebar.tsx';
import { DashboardView } from './components/dashboard/DashboardView.tsx';
import { LoansView } from './components/loans/LoansView.tsx';
import { NuevoPrestamoModal } from './components/loans/NuevoPrestamoModal.tsx';
import { DevolucionModal } from './components/loans/DevolucionModal.tsx';
import { ComprobanteModal } from './components/loans/ComprobanteModal.tsx';
import { CatalogView } from './components/catalog/CatalogView.tsx';
import { LibroModal } from './components/catalog/LibroModal.tsx';
import { ClientsView } from './components/clients/ClientsView.tsx';
import { ClienteModal } from './components/clients/ClienteModal.tsx';
import { MastersView } from './components/masters/MastersView.tsx';
import { ReportsView } from './components/reports/ReportsView.tsx';
import { UsersView } from './components/users/UsersView.tsx';
import { LoginView } from './components/auth/LoginView.tsx';

function MainApp() {
  const { currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Application Data States
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [libros, setLibros] = useState<LibroEnriquecido[]>([]);
  const [prestamos, setPrestamos] = useState<PrestamoEnriquecido[]>([]);
  const [clientes, setClientes] = useState<ClienteEnriquecido[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [editoriales, setEditoriales] = useState<Editorial[]>([]);
  const [autores, setAutores] = useState<Autor[]>([]);
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isResetting, setIsResetting] = useState<boolean>(false);

  // Modal States
  const [isNuevoPrestamoOpen, setIsNuevoPrestamoOpen] = useState(false);
  const [selectedPrestamoParaDevolver, setSelectedPrestamoParaDevolver] = useState<PrestamoEnriquecido | null>(null);
  const [selectedPrestamoComprobante, setSelectedPrestamoComprobante] = useState<PrestamoEnriquecido | null>(null);
  const [isLibroModalOpen, setIsLibroModalOpen] = useState(false);
  const [libroToEdit, setLibroToEdit] = useState<LibroEnriquecido | null>(null);
  const [isClienteModalOpen, setIsClienteModalOpen] = useState(false);
  const [clienteToEdit, setClienteToEdit] = useState<ClienteEnriquecido | null>(null);

  // Carga global sincronizada
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [m, l, p, c, cats, eds, auts, usrs] = await Promise.all([
        api.getDashboardMetrics().catch(() => null),
        api.getLibros().catch(() => []),
        api.getPrestamos().catch(() => []),
        api.getClientes().catch(() => []),
        api.getCategorias().catch(() => []),
        api.getEditoriales().catch(() => []),
        api.getAutores().catch(() => []),
        api.getUsuarios().catch(() => [])
      ]);

      if (m) setMetrics(m);
      setLibros(l);
      setPrestamos(p);
      setClientes(c);
      setCategorias(cats);
      setEditoriales(eds);
      setAutores(auts);
      setUsuarios(usrs);
    } catch (err) {
      console.error('Error cargando datos del sistema:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, loadData]);

  const handleResetData = async () => {
    if (window.confirm('¿Deseas restaurar la Base de Datos Orientada a Objetos (BDOO) con los registros iniciales de prueba?')) {
      try {
        setIsResetting(true);
        await api.resetDatabase();
        await loadData();
      } catch (err) {
        console.error('Error al resetear datos:', err);
      } finally {
        setIsResetting(false);
      }
    }
  };

  const handlePrestarLibroDirecto = (libro: LibroEnriquecido) => {
    setIsNuevoPrestamoOpen(true);
  };

  if (!currentUser) {
    return <LoginView />;
  }

  const prestamosVencidosCount = prestamos.filter(p => p.condicion && p.esta_vencido).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Bar Contract (1 row, 3 zones) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNuevoPrestamo={() => setIsNuevoPrestamoOpen(true)}
        onResetData={handleResetData}
        isResetting={isResetting}
      />

      <div className="flex flex-1">
        {/* Sidebar Navigation */}
        <div className="no-print hidden md:block">
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            prestamosVencidosCount={prestamosVencidosCount}
          />
        </div>

        {/* Contenido Principal según Módulo Activo */}
        <main className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <DashboardView
              metrics={metrics}
              isLoading={isLoading}
              onNavigate={setActiveTab}
              onOpenNuevoPrestamo={() => setIsNuevoPrestamoOpen(true)}
              onOpenDevolucion={p => setSelectedPrestamoParaDevolver(p)}
            />
          )}

          {activeTab === 'prestamos' && (
            <LoansView
              prestamos={prestamos}
              isLoading={isLoading}
              onOpenNuevoPrestamo={() => setIsNuevoPrestamoOpen(true)}
              onOpenDevolucion={p => setSelectedPrestamoParaDevolver(p)}
              onPrintComprobante={p => setSelectedPrestamoComprobante(p)}
            />
          )}

          {activeTab === 'catalogo' && (
            <CatalogView
              libros={libros}
              categorias={categorias}
              isLoading={isLoading}
              onOpenNuevoLibro={() => {
                setLibroToEdit(null);
                setIsLibroModalOpen(true);
              }}
              onEditLibro={l => {
                setLibroToEdit(l);
                setIsLibroModalOpen(true);
              }}
              onPrestarLibroDirecto={handlePrestarLibroDirecto}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'clientes' && (
            <ClientsView
              clientes={clientes}
              prestamos={prestamos}
              isLoading={isLoading}
              onOpenNuevoCliente={() => {
                setClienteToEdit(null);
                setIsClienteModalOpen(true);
              }}
              onEditCliente={c => {
                setClienteToEdit(c);
                setIsClienteModalOpen(true);
              }}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'maestros' && (
            <MastersView
              categorias={categorias}
              editoriales={editoriales}
              autores={autores}
              libros={libros}
              onRefresh={loadData}
            />
          )}

          {activeTab === 'reportes' && (
            <ReportsView
              metrics={metrics}
              prestamos={prestamos}
              libros={libros}
              clientes={clientes}
              isLoading={isLoading}
            />
          )}

          {activeTab === 'usuarios' && (
            <UsersView
              usuarios={usuarios}
              isLoading={isLoading}
              onRefresh={loadData}
            />
          )}
        </main>
      </div>

      {/* Modales Transaccionales */}
      <NuevoPrestamoModal
        isOpen={isNuevoPrestamoOpen}
        onClose={() => setIsNuevoPrestamoOpen(false)}
        libros={libros}
        clientes={clientes}
        currentUser={currentUser}
        onSuccess={loadData}
      />

      <DevolucionModal
        prestamo={selectedPrestamoParaDevolver}
        onClose={() => setSelectedPrestamoParaDevolver(null)}
        onSuccess={loadData}
      />

      <ComprobanteModal
        prestamo={selectedPrestamoComprobante}
        onClose={() => setSelectedPrestamoComprobante(null)}
      />

      <LibroModal
        isOpen={isLibroModalOpen}
        onClose={() => setIsLibroModalOpen(false)}
        libroToEdit={libroToEdit}
        categorias={categorias}
        editoriales={editoriales}
        autores={autores}
        onSuccess={loadData}
      />

      <ClienteModal
        isOpen={isClienteModalOpen}
        onClose={() => setIsClienteModalOpen(false)}
        clienteToEdit={clienteToEdit}
        onSuccess={loadData}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
