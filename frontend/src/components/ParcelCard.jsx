const statusColors = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey',
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  return (
    <article className="parcel-card">
      <div className="parcel-card-heading">
        <div>
          <p className="eyebrow">TRACKING ID</p>
          <h3>{trackingId}</h3>
        </div>
        <span className={`status-pill status-${statusColors[status] || 'grey'}`}>{status}</span>
      </div>
      <div className="parcel-details">
        <p><span>Destination</span><strong>{destinationCity}</strong></p>
        <p><span>Weight</span><strong>{weightKg} kg</strong></p>
        <p><span>Service</span><strong>{serviceType}{serviceType === 'express' && <em className="express-tag">EXPRESS</em>}</strong></p>
        <p><span>Charge</span><strong>₹{charge}</strong></p>
      </div>
      {status === 'booked' && (
        <button className="button button-muted cancel-button" onClick={() => onCancel(trackingId)}>
          Cancel
        </button>
      )}
    </article>
  );
}
