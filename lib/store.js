'use client';
import { create } from 'zustand';

export const useAdminStore = create((set) => ({
  user: null,
  token: null,

  init: () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('axp_admin_token');
      const user = localStorage.getItem('axp_admin_user');
      if (token && user) set({ token, user: JSON.parse(user) });
    }
  },

  setAuth: (token, user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('axp_admin_token', token);
      localStorage.setItem('axp_admin_user', JSON.stringify(user));
    }
    set({ token, user });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('axp_admin_token');
      localStorage.removeItem('axp_admin_user');
    }
    set({ user: null, token: null });
  },

  isAdmin: () => {
    if (typeof window !== 'undefined') {
      const user = localStorage.getItem('axp_admin_user');
      if (user) {
        const parsed = JSON.parse(user);
        return parsed.role === 'admin';
      }
    }
    return false;
  },
}));
