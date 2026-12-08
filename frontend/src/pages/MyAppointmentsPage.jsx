import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';

const API_URL = import.meta.env.VITE_API_URL;

// Page displaying the logged-in patient's appointments with filters and cancel action
export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');

  // Fetch patient's appointments on mount
  useEffect(() => {
    async function fetchAppointments() {
      try {
        const res = await fetch(`${API_URL}/appointments/my`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          setError('Unable to load your appointments. Please try again.');
          return;
        }

        const data = await res.json();
        setAppointments(data.data);
      } catch (err) {
        setError('Unable to load your appointments. Please try again.');
      } finally {
        setLoading(false);
      }
    }

    fetchAppointments();
  }, [token, logout, navigate]);

  // Cancel an appointment by _id and update it in state
  async function handleCancel(appointmentNo) {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setAppointments((prev) =>
          prev.map((a) => (a._id === target._id ? data.data : a))
        );
      }
    } catch (err) {
      setError('Unable to cancel appointment.');
    }
  }

  // Filter already-fetched appointments by status and visitType
  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (typeFilter === 'All' || a.visitType === typeFilter)
  );

  return (
    <div className="container">
      <div className="page-header">
        <h2>My Appointments</h2>
        <span className="count-badge">{filteredAppointments.length} shown</span>
      </div>

      <div className="card filters-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-input">
          <option value="All">All</option>
          <option value="booked">booked</option>
          <option value="checked-in">checked-in</option>
          <option value="in-consultation">in-consultation</option>
          <option value="completed">completed</option>
          <option value="cancelled">cancelled</option>
        </select>

        <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-input">
          <option value="All">All</option>
          <option value="in-person">in-person</option>
          <option value="video">video</option>
        </select>
      </div>

      {loading && <p className="text-loading">⏳ Loading...</p>}
      {error && <div className="box-error">{error}</div>}
      {!loading && !error && filteredAppointments.length === 0 && (
        <p className="text-loading">📭 No appointments found.</p>
      )}

      <div className="appointments-grid">
        {filteredAppointments.map((appt) => (
          <AppointmentCard
            key={appt._id}
            appointmentNo={appt.appointmentNo}
            doctorName={appt.doctorId?.name || 'Unknown'}
            date={appt.date}
            timeSlot={appt.timeSlot}
            visitType={appt.visitType}
            status={appt.status}
            fee={appt.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </div>
  );
}
