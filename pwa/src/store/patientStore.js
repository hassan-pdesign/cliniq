import { create } from 'zustand';
import { api } from '../api/client';

export const usePatientStore = create((set, get) => ({
  patients:    [],
  selected:    null,
  searchQuery: '',

  setSearchQuery: (q) => set({ searchQuery: q }),

  fetchPatients: async () => {
    const res = await api.getPatients();
    set({ patients: res.data });
  },

  fetchPatient: async (id) => {
    const res = await api.getPatient(id);
    set({ selected: res.data });
    return res.data;
  },

  createPatient: async (body) => {
    const res = await api.createPatient(body);
    set(s => ({ patients: [res.data, ...s.patients] }));
    return res.data;
  },

  filteredPatients: () => {
    const { patients, searchQuery } = get();
    if (!searchQuery) return patients;
    const q = searchQuery.toLowerCase();
    return patients.filter(p =>
      p.name?.toLowerCase().includes(q) || p.phone?.includes(q)
    );
  },
}));
