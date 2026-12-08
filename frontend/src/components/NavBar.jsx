import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Navigation bar with Home link, role-based links, and logout button
export default function NavBar() {
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();

  // Handle user logout and redirect to login page
  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <strong className="navbar-brand">🏥 MediSlot</strong>
      <div className="navbar-links">
        <NavLink to="/home" className="navbar-link">Home</NavLink>
        {token && (
          <>
            <NavLink to="/book" className="navbar-link">Book Appointment</NavLink>
            <NavLink to="/my-appointments" className="navbar-link">My Appointments</NavLink>
            {role === 'doctor' && <NavLink to="/doctor" className="navbar-link">Doctor Panel</NavLink>}
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
