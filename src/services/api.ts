/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  Categoria,
  Editorial,
  Autor,
  Libro,
  LibroEnriquecido,
  Cliente,
  ClienteEnriquecido,
  Usuario,
  PrestamoEnriquecido,
  DashboardMetrics
} from '../types/index.ts';

const API_BASE = '/api';

export const api = {
  // Auth
  async login(login: string, contrasena: string): Promise<{ success: boolean; token: string; usuario: Usuario }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, contrasena })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al iniciar sesión' }));
      throw new Error(err.error || 'Credenciales inválidas');
    }
    return res.json();
  },

  // Reset database
  async resetDatabase(): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
    return res.json();
  },

  // Dashboard & Metrics
  async getDashboardMetrics(): Promise<DashboardMetrics> {
    const res = await fetch(`${API_BASE}/reportes/dashboard`);
    if (!res.ok) throw new Error('Error al cargar métricas del sistema');
    return res.json();
  },

  // Libros
  async getLibros(params?: { q?: string; idcategoria?: number; tipo_objeto?: string; soloDisponibles?: boolean; estado?: string }): Promise<LibroEnriquecido[]> {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.idcategoria) query.set('idcategoria', params.idcategoria.toString());
    if (params?.tipo_objeto) query.set('tipo_objeto', params.tipo_objeto);
    if (params?.soloDisponibles) query.set('soloDisponibles', 'true');
    if (params?.estado) query.set('estado', params.estado);

    const res = await fetch(`${API_BASE}/libros?${query.toString()}`);
    if (!res.ok) throw new Error('Error al listar libros');
    return res.json();
  },

  async getLibro(id: number): Promise<LibroEnriquecido> {
    const res = await fetch(`${API_BASE}/libros/${id}`);
    if (!res.ok) throw new Error('Libro no encontrado');
    return res.json();
  },

  async createLibro(data: Partial<Libro>): Promise<LibroEnriquecido> {
    const res = await fetch(`${API_BASE}/libros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al registrar libro' }));
      throw new Error(err.error || 'Error al registrar libro');
    }
    return res.json();
  },

  async updateLibro(id: number, data: Partial<Libro>): Promise<LibroEnriquecido> {
    const res = await fetch(`${API_BASE}/libros/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al actualizar libro');
    return res.json();
  },

  // Préstamos
  async getPrestamos(params?: { estado?: 'activos' | 'devueltos' | 'vencidos'; q?: string; idcliente?: number; fecha?: string }): Promise<PrestamoEnriquecido[]> {
    const query = new URLSearchParams();
    if (params?.estado) query.set('estado', params.estado);
    if (params?.q) query.set('q', params.q);
    if (params?.idcliente) query.set('idcliente', params.idcliente.toString());
    if (params?.fecha) query.set('fecha', params.fecha);

    const res = await fetch(`${API_BASE}/prestamos?${query.toString()}`);
    if (!res.ok) throw new Error('Error al obtener préstamos');
    return res.json();
  },

  async createPrestamo(data: {
    idlibro: number;
    idcliente: number;
    idusuario: number;
    fecha_prestamo?: string;
    fecha_devolucion?: string;
    cantidad: number;
    observacion?: string;
  }): Promise<PrestamoEnriquecido> {
    const res = await fetch(`${API_BASE}/prestamos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al registrar préstamo' }));
      throw new Error(err.error || 'Error al registrar préstamo');
    }
    return res.json();
  },

  async registrarDevolucion(idprestamo: number, observacion?: string): Promise<{ success: boolean; message: string; prestamo: PrestamoEnriquecido }> {
    const res = await fetch(`${API_BASE}/prestamos/${idprestamo}/devolucion`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ observacion })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al procesar devolución' }));
      throw new Error(err.error || 'Error al procesar devolución');
    }
    return res.json();
  },

  // Clientes / Lectores
  async getClientes(params?: { tipo?: string; q?: string; soloActivos?: boolean }): Promise<ClienteEnriquecido[]> {
    const query = new URLSearchParams();
    if (params?.tipo) query.set('tipo', params.tipo);
    if (params?.q) query.set('q', params.q);
    if (params?.soloActivos) query.set('soloActivos', 'true');

    const res = await fetch(`${API_BASE}/clientes?${query.toString()}`);
    if (!res.ok) throw new Error('Error al obtener lectores');
    return res.json();
  },

  async getClienteHistorial(idcliente: number): Promise<{ cliente: ClienteEnriquecido; historial: PrestamoEnriquecido[] }> {
    const res = await fetch(`${API_BASE}/clientes/${idcliente}/historial`);
    if (!res.ok) throw new Error('Error al obtener historial del lector');
    return res.json();
  },

  async createCliente(data: Partial<Cliente>): Promise<ClienteEnriquecido> {
    const res = await fetch(`${API_BASE}/clientes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al guardar lector' }));
      throw new Error(err.error || 'Error al guardar lector');
    }
    return res.json();
  },

  async updateCliente(id: number, data: Partial<Cliente>): Promise<ClienteEnriquecido> {
    const res = await fetch(`${API_BASE}/clientes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al actualizar lector');
    return res.json();
  },

  // Categorías
  async getCategorias(): Promise<Categoria[]> {
    const res = await fetch(`${API_BASE}/categorias`);
    return res.json();
  },

  async createCategoria(data: Partial<Categoria>): Promise<Categoria> {
    const res = await fetch(`${API_BASE}/categorias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateCategoria(id: number, data: Partial<Categoria>): Promise<Categoria> {
    const res = await fetch(`${API_BASE}/categorias/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Editoriales
  async getEditoriales(): Promise<Editorial[]> {
    const res = await fetch(`${API_BASE}/editoriales`);
    return res.json();
  },

  async createEditorial(data: Partial<Editorial>): Promise<Editorial> {
    const res = await fetch(`${API_BASE}/editoriales`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateEditorial(id: number, data: Partial<Editorial>): Promise<Editorial> {
    const res = await fetch(`${API_BASE}/editoriales/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Autores
  async getAutores(): Promise<Autor[]> {
    const res = await fetch(`${API_BASE}/autores`);
    return res.json();
  },

  async createAutor(data: Partial<Autor>): Promise<Autor> {
    const res = await fetch(`${API_BASE}/autores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  async updateAutor(id: number, data: Partial<Autor>): Promise<Autor> {
    const res = await fetch(`${API_BASE}/autores/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.json();
  },

  // Usuarios
  async getUsuarios(): Promise<Usuario[]> {
    const res = await fetch(`${API_BASE}/usuarios`);
    return res.json();
  },

  async createUsuario(data: Partial<Usuario>): Promise<Usuario> {
    const res = await fetch(`${API_BASE}/usuarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Error al crear usuario' }));
      throw new Error(err.error || 'Error al crear usuario');
    }
    return res.json();
  },

  async updateUsuario(id: number, data: Partial<Usuario>): Promise<Usuario> {
    const res = await fetch(`${API_BASE}/usuarios/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Error al actualizar usuario');
    return res.json();
  }
};
