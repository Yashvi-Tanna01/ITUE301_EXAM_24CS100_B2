const STATUS_COLORS = {
  booked: '#2563eb',
  'checked-in': '#0d9488',
  'in-consultation': '#ea580c',
  completed: '#16a34a',
  cancelled: '#6b7280'
};

// Format ISO date string as DD/MM/YYYY
function formatDate(dateString) {
  const d = new Date(dateString);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const year = d.getUTCFullYear();
  return `${day}/${month}/${year}`;
}

// Presentational card displaying a single appointment
export default function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const pillColor = STATUS_COLORS[status] || '#6b7280';
  const avatarLetter = doctorName ? doctorName.charAt(0).toUpperCase() : 'D';

  return (
    <div className="card" style={{ borderLeft: `4px solid ${pillColor}` }}>
      <div className="card-header">
        <span className="appt-no">{appointmentNo}</span>
        <span className="status-pill" style={{ backgroundColor: pillColor }}>
          {status}
        </span>
      </div>
      <div className="doctor-row">
        <div className="avatar-circle">{avatarLetter}</div>
        <strong>{doctorName}</strong>
      </div>
      <div>Date: {formatDate(date)} | Slot: {timeSlot}</div>
      <div>
        Visit Type: {visitType}{' '}
        {visitType === 'video' && (
          <span className="video-tag">VIDEO</span>
        )}
      </div>
      <div className="card-footer">
        <span className="fee-bold">₹{fee}</span>
        {status === 'booked' && (
          <button
            onClick={() => onCancel(appointmentNo)}
            className="btn-cancel"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}
