import { create } from 'zustand';
import { api } from '../api/client';

export const usePaymentStore = create((set) => ({
  payments:   {},  // keyed by patient_id
  balances:   {},  // keyed by patient_id

  fetchPayments: async (patientId) => {
    const res = await api.getPayments(patientId);
    set(s => ({
      payments: { ...s.payments, [patientId]: res.data },
      balances: { ...s.balances, [patientId]: res.meta.total_paid },
    }));
  },

  createPayment: async (body) => {
    const res = await api.createPayment(body);
    set(s => {
      const pid = body.patient_id;
      const existing = s.payments[pid] || [];
      return {
        payments: { ...s.payments, [pid]: [res.data, ...existing] },
        balances: { ...s.balances, [pid]: res.data.balance },
      };
    });
    return res.data;
  },
}));
