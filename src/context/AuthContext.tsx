/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Usuario } from '../types/index.ts';
import { api } from '../services/api.ts';

interface AuthContextType {
  currentUser: Usuario | null;
  token: string | null;
  isLoading: boolean;
  login: (login: string, contrasena: string) => Promise<void>;
  logout: () => void;
  switchUser: (user: Usuario) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<Usuario | null>(() => {
    const saved = localStorage.getItem('biblio_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    // Usuario bibliotecario por defecto para inicio ágil
    return {
      idusuario: 1,
      dni: '02847192',
      nombre: 'Juan Carlos Morales Silva',
      direccion: 'Urb. Miraflores Mz. D Lote 14, Piura',
      fecha_nacimiento: '1984-05-18',
      telefono: '969451230',
      email: 'jmorales@rosalesortega.edu.pe',
      login: 'admin',
      condicion: true
    };
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('biblio_token') || 'demo-token');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('biblio_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('biblio_user');
    }
  }, [currentUser]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('biblio_token', token);
    } else {
      localStorage.removeItem('biblio_token');
    }
  }, [token]);

  const login = async (loginStr: string, pass: string) => {
    setIsLoading(true);
    try {
      const res = await api.login(loginStr, pass);
      setCurrentUser(res.usuario);
      setToken(res.token);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setToken(null);
    localStorage.removeItem('biblio_user');
    localStorage.removeItem('biblio_token');
  };

  const switchUser = (user: Usuario) => {
    setCurrentUser(user);
    setToken(`token-${user.idusuario}`);
  };

  return (
    <AuthContext.Provider value={{ currentUser, token, isLoading, login, logout, switchUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
};
