import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TodaySchedule   from './screens/TodaySchedule/TodaySchedule';
import PatientList     from './screens/PatientList/PatientList';
import PatientDetail   from './screens/PatientDetail/PatientDetail';
import AddPatient      from './screens/AddPatient/AddPatient';
import AppointmentDetail from './screens/AppointmentDetail/AppointmentDetail';
import AddAppointment  from './screens/AddAppointment/AddAppointment';
import RecordPayment   from './screens/RecordPayment/RecordPayment';
import DoctorSchedule  from './screens/DoctorSchedule/DoctorSchedule';
import Settings        from './screens/Settings/Settings';
import TabBar          from './components/TabBar';

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh' }}>
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <Routes>
            <Route path="/"                     element={<TodaySchedule />} />
            <Route path="/patients"             element={<PatientList />} />
            <Route path="/patients/new"         element={<AddPatient />} />
            <Route path="/patients/:id"         element={<PatientDetail />} />
            <Route path="/appointments/new"     element={<AddAppointment />} />
            <Route path="/appointments/:id"     element={<AppointmentDetail />} />
            <Route path="/payments/new"         element={<RecordPayment />} />
            <Route path="/schedule"             element={<DoctorSchedule />} />
            <Route path="/settings"             element={<Settings />} />
            <Route path="*"                     element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <TabBar />
      </div>
    </BrowserRouter>
  );
}
