import { create } from 'zustand';
import { api } from '../api/client';

// Dr. Pavethy's ID — will be set after doctors are fetched
let primaryDoctorId = null;

export const useAppointmentStore = create((set, get) => ({
  todayAppts:  [],
  selected:    null,

  setPrimaryDoctor: (id) => { primaryDoctorId = id; },

  fetchToday: async (doctorId) => {
    const id = doctorId || primaryDoctorId;
    if (!id) return;
    const res = await api.getTodayAppts(id);
    set({ todayAppts: res.data });
  },

  fetchAppointment: async (id) => {
    const res = await api.getAppointment(id);
    set({ selected: res.data });
    return res.data;
  },

  updateAppt: async (id, body) => {
    const res = await api.updateAppt(id, body);
    set(s => ({
      todayAppts: s.todayAppts.map(a => a.id === id ? res.data : a),
      selected: s.selected?.id === id ? res.data : s.selected,
    }));
    return res.data;
  },

  cancelAppt: async (id) => {
    await api.cancelAppt(id);
    set(s => ({
      todayAppts: s.todayAppts.map(a => a.id === id ? { ...a, status: 'cancelled' } : a),
    }));
  },

  createAppt: async (body) => {
    const res = await api.createAppt(body);
    return res.data;
  },
}));
