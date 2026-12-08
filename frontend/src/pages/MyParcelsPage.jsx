import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';
const statuses = ['All', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(`${API_URL}/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.status === 401) {
          logout();
          return;
        }
        if (!response.ok) throw new Error('Unable to load your parcels. Please try again.');
        const data = await response.json();
        if (active) setParcels(data.parcels);
      } catch {
        if (active) setError('Unable to load your parcels. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => { active = false; };
  }, [token, logout]);

  if (!token) return <Navigate to="/" replace />;

  async function cancelParcel(trackingId) {
    const parcel = parcels.find((item) => item.trackingId === trackingId);
    if (!parcel) return;
    try {
      const response = await fetch(`${API_URL}/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.status === 401) {
        logout();
        return;
      }
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to cancel parcel');
      setParcels((current) => current.map((item) => item._id === parcel._id ? data.parcel : item));
    } catch (requestError) {
      setError(requestError.message || 'Unable to cancel parcel. Please try again.');
    }
  }

  const visibleParcels = statusFilter === 'All'
    ? parcels
    : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="content-column">
      <div className="page-heading page-heading-row">
        <div><p className="eyebrow">SHIPMENT HISTORY</p><h1>My parcels</h1><p>Track every delivery in one place.</p></div>
        <label className="filter-label">Status
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {loading && <p className="notice" role="status">Loading your parcels…</p>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && visibleParcels.length === 0 && <div className="panel empty-state">No parcels match this view yet.</div>}
      <div className="parcel-list">
        {visibleParcels.map((parcel) => (
          <ParcelCard
            key={parcel._id}
            trackingId={parcel.trackingId}
            destinationCity={parcel.destinationCity}
            weightKg={parcel.weightKg}
            serviceType={parcel.serviceType}
            status={parcel.status}
            charge={parcel.charge}
            onCancel={cancelParcel}
          />
        ))}
      </div>
    </section>
  );
}
