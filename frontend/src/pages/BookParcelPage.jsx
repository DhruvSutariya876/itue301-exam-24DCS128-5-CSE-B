import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const response = await fetch(`${API_URL}/hubs`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load hubs');
        if (active) {
          setHubs(data.hubs.filter((hub) => hub.isOperational));
          if (data.hubs.find((hub) => hub.isOperational)) {
            setOriginHubId(data.hubs.find((hub) => hub.isOperational)._id);
          }
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHubs();
    return () => { active = false; };
  }, []);

  const weight = Number(weightKg);
  const estimate = Number.isFinite(weight) && weight > 0
    ? Math.round((50 + 20 * weight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/parcels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ originHubId, destinationCity, weightKg: Number(weightKg), serviceType }),
      });
      const data = await response.json();
      if (response.status === 401) {
        logout();
        return;
      }
      if (!response.ok) throw new Error(data.message || 'Unable to book parcel');
      setTrackingId(data.parcel.trackingId);
    } catch (requestError) {
      setError(requestError.message || 'Unable to book parcel. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="content-column">
      <div className="page-heading">
        <p className="eyebrow">NEW SHIPMENT</p>
        <h1>Book a parcel</h1>
        <p>Tell us where it starts and where it needs to go.</p>
      </div>
      <form className="panel booking-form" onSubmit={handleSubmit}>
        {loading ? <p role="status">Loading origin hubs…</p> : (
          <label>Origin hub
            <select required value={originHubId} onChange={(event) => setOriginHubId(event.target.value)}>
              {hubs.length === 0 && <option value="">No operational hubs available</option>}
              {hubs.map((hub) => <option value={hub._id} key={hub._id}>{hub.name} · {hub.city}</option>)}
            </select>
          </label>
        )}
        <label>Destination city<input required value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} /></label>
        <div className="form-grid">
          <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={weightKg} onChange={(event) => setWeightKg(event.target.value)} /></label>
          <label>Service type<select value={serviceType} onChange={(event) => setServiceType(event.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label>
        </div>
        <p className="estimate">Estimated charge: <strong>₹{estimate}</strong></p>
        {error && <p className="error-message" role="alert">{error}</p>}
        {trackingId && <p className="success-message" role="status">Parcel booked! Tracking ID: <strong>{trackingId}</strong></p>}
        <button className="button button-primary" disabled={loading || submitting || hubs.length === 0}>{submitting ? 'Booking…' : 'Book parcel'}</button>
      </form>
    </section>
  );
}
