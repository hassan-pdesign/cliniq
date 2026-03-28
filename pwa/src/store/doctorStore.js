import { create } from 'zustand';
import { api } from '../api/client';

export const useDoctorStore = create((set) => ({
  doctors:       [],
  primaryDoctor: null,  // Dr. Pavethy

  fetchDoctors: async () => {
    const res = await api.getDoctors();
    const doctors = res.data;
    // Primary doctor = first non-visiting doctor
    const primary = doctors.find(d => !d.is_visiting) || doctors[0] || null;
    set({ doctors, primaryDoctor: primary });
    return { doctors, primary };
  },
}));
