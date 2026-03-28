import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ScreenHeader  from '../../components/ScreenHeader';
import PatientCard   from '../../components/PatientCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState    from '../../components/EmptyState';
import ErrorBanner   from '../../components/ErrorBanner';
import { usePatientStore } from '../../store/patientStore';

export default function PatientList() {
  const navigate = useNavigate();
  const { searchQuery, setSearchQuery, fetchPatients, filteredPatients } = usePatientStore();
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try { await fetchPatients(); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  const patients = filteredPatients();

  return (
    <div className="screen">
      <ScreenHeader
        title="Patients"
        backAction={false}
        rightAction={
          <button
            onClick={() => navigate('/patients/new')}
            style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 12px', fontWeight: 600, fontSize: 13 }}
          >
            + New
          </button>
        }
      />
      <div style={{ padding: '12px 16px 0', background: 'var(--primary)', flexShrink: 0 }}>
        <input
          type="search"
          placeholder="Search name or phone..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{
            width: '100%', padding: '10px 14px', border: 'none',
            borderRadius: 8, fontSize: 14, marginBottom: 12,
            background: 'rgba(255,255,255,0.15)', color: '#fff',
          }}
        />
      </div>
      <div className="screen-body" style={{ paddingTop: 16 }}>
        {error && <ErrorBanner message={error} onRetry={load} />}
        {loading ? (
          <LoadingSpinner inline />
        ) : patients.length === 0 ? (
          <EmptyState icon="👤" title="No patients found" message={searchQuery ? 'Try a different name or phone number.' : 'Add your first patient.'} action={
            !searchQuery && <button className="btn btn-primary" onClick={() => navigate('/patients/new')}>+ Add Patient</button>
          } />
        ) : (
          patients.map(p => (
            <PatientCard key={p.id} patient={p} onTap={() => navigate(`/patients/${p.id}`)} />
          ))
        )}
      </div>
    </div>
  );
}
