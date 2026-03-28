import { create } from 'zustand';

export const useUiStore = create((set) => ({
  loading: {},
  errors: {},
  activeTab: '/',

  setLoading: (key, val) => set(s => ({ loading: { ...s.loading, [key]: val } })),
  setError:   (key, msg) => set(s => ({ errors:  { ...s.errors,  [key]: msg } })),
  clearError: (key)      => set(s => { const e = { ...s.errors }; delete e[key]; return { errors: e }; }),
  setActiveTab: (tab)    => set({ activeTab: tab }),
}));
