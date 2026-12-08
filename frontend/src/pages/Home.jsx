import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Public Home page with hero, info cards, how it works, specialities, and footer
export default function Home() {
  const { token } = useAuth();

  return (
    <div className="container">
      <section className="hero">
        <div className="hero-emoji">🩺</div>
        <h1>MediSlot Clinic</h1>
        <p>
          Book doctor appointments online, track them in one place and skip the waiting-room queue.
        </p>
        <div className="stat-badges">
          <span className="stat-badge">50+ Doctors</span>
          <span className="stat-badge">8 Slots Daily</span>
          <span className="stat-badge">Video Visits Available</span>
        </div>
        <div className="hero-actions">
          <Link to="/book" className="btn-hero-primary">
            Book Appointment
          </Link>
          {token ? (
            <Link to="/my-appointments" className="btn-hero-secondary">
              My Appointments
            </Link>
          ) : (
            <Link to="/" className="btn-hero-secondary">
              Login
            </Link>
          )}
        </div>
      </section>

      <section className="info-grid">
        <div className="card">
          <div className="icon-circle icon-teal">📅</div>
          <h3>Easy Booking</h3>
          <p>Pick a doctor, date and time slot in seconds.</p>
        </div>
        <div className="card">
          <div className="icon-circle icon-blue">📋</div>
          <h3>Track Appointments</h3>
          <p>See your booking status from booked to completed.</p>
        </div>
        <div className="card">
          <div className="icon-circle icon-purple">🎥</div>
          <h3>Video Visits</h3>
          <p>Consult online at 20% lower fee.</p>
        </div>
      </section>

      <section className="home-section">
        <h2>How it works</h2>
        <div className="info-grid">
          <div className="card">
            <div className="step-circle">1</div>
            <h3>Login or Register</h3>
            <p>Sign in with your account or register as a new patient.</p>
          </div>
          <div className="card">
            <div className="step-circle">2</div>
            <h3>Pick doctor and slot</h3>
            <p>Choose your preferred doctor, date, time slot, and visit type.</p>
          </div>
          <div className="card">
            <div className="step-circle">3</div>
            <h3>Get your appointment number</h3>
            <p>Receive your confirmation number and track your visit status.</p>
          </div>
        </div>
      </section>

      <section className="home-section">
        <h2>Our Specialities</h2>
        <div className="specialities-row">
          <span className="speciality-chip">Cardiology ❤️</span>
          <span className="speciality-chip">Dermatology 🧴</span>
          <span className="speciality-chip">Orthopedics 🦴</span>
          <span className="speciality-chip">Pediatrics 🧒</span>
          <span className="speciality-chip">ENT 👂</span>
          <span className="speciality-chip">General Medicine 🩺</span>
        </div>
      </section>

      <footer className="home-footer">MediSlot Clinic - CSPIT, CHARUSAT</footer>
    </div>
  );
}
