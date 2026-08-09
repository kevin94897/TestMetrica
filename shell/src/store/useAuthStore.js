import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Login "fake": cualquier usuario y contraseña no vacíos sirven para entrar.
// La sesión se persiste en localStorage para que no se pierda al recargar.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (username) => set({ user: { name: username } }),
      logout: () => set({ user: null }),
    }),
    { name: 'pokedex:auth' }
  )
);
