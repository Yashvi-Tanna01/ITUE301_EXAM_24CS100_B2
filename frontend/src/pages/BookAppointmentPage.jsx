import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

// Page for patients to book a new appointment
export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorId, setDoctorId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [bookedNo, setBookedNo] = useState('');
  const [error, setError] = useState('');

  // Load doctors list on mount
  useEffect(() => {
    async function fetchDoctors() {
      try {
        const res = await fetch(`${API_URL}/doctors`);
        const data = await res.json();
        if (res.ok && data.data.length > 0) {
          setDoctors(data.data);
          setDoctorId(data.data[0]._id);
        }
      } catch (err) {
        setError('Failed to load doctors');
      } finally {
        setLoadingDoctors(false);
      }
    }
    fetchDoctors();
  }, []);

  // Derive selected doctor and payable fee during render
  const selectedDoctor = doctors.find((d) => d._id === doctorId);
  const payableFee = selectedDoctor
    ? visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  // Submit booking request to backend
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedNo('');

    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ doctorId, date, timeSlot, visitType })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Booking failed');
        return;
      }
      setBookedNo(data.data.appointmentNo);
    } catch (err) {
      setError('Network error while booking');
    }
  }

  return (
    <div className="container">
      <div className="card book-card">
        <h2>Book an Appointment</h2>
        <p className="subtitle">Choose your doctor, date, and preferred time slot.</p>
        {loadingDoctors ? (
          <p className="text-loading">⏳ Loading doctors...</p>
        ) : (
          <form onSubmit={handleSubmit} className="form-stack">
            <label className="form-label">
              Doctor
              <select value={doctorId} onChange={(e) => setDoctorId(e.target.value)} className="form-input">
                {/* Disable unavailable doctors in the dropdown */}
                {doctors.map((doc) => (
                  <option key={doc._id} value={doc._id} disabled={!doc.isAvailable}>
                    {doc.name} ({doc.specialization}) - ₹{doc.consultationFee} {doc.isAvailable ? '' : '(Unavailable)'}
                  </option>
                ))}
              </select>
            </label>
            {selectedDoctor && (
              <div className="doctor-meta">
                Specialization: {selectedDoctor.specialization} | Consultation Fee: ₹{selectedDoctor.consultationFee}
              </div>
            )}

            <label className="form-label">
              Date
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="form-input"
              />
            </label>

            <div className="form-label">
              Time Slot
              <div className="chip-grid">
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setTimeSlot(slot)}
                    className={`chip-btn ${timeSlot === slot ? 'selected' : ''}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-label">
              Visit Type
              <div className="toggle-row">
                <button
                  type="button"
                  onClick={() => setVisitType('in-person')}
                  className={`chip-btn ${visitType === 'in-person' ? 'selected' : ''}`}
                >
                  🏥 In-person
                </button>
                <button
                  type="button"
                  onClick={() => setVisitType('video')}
                  className={`chip-btn ${visitType === 'video' ? 'selected' : ''}`}
                >
                  🎥 Video
                </button>
              </div>
            </div>

            <div className="fee-box">Payable fee: ₹{payableFee}</div>

            <button type="submit" className="btn-primary">
              Confirm Booking
            </button>
          </form>
        )}

        {bookedNo && <div className="box-success">Booked! Appointment No: {bookedNo}</div>}
        {error && <div className="box-error">{error}</div>}
      </div>
    </div>
  );
}
