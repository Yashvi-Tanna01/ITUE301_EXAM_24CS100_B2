import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

// Login and patient registration page with two-column card layout
export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  // Submit login or registration form
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setMessage('');

    try {
      if (isRegister) {
        const res = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, password })
        });
        const data = await res.json();
        if (!res.ok) {
          setError(data.message || 'Registration failed');
          return;
        }
        setMessage('Registration successful. Please log in.');
        setIsRegister(false);
        return;
      }

      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login failed');
        return;
      }

      login(data.data);
      if (data.data.user.role === 'doctor') {
        navigate('/doctor');
      } else {
        navigate('/book');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    }
  }

  return (
    <div className="container">
      <div className="login-card">
        <div className="login-left">
          <div className="login-emoji">🏥</div>
          <h2>Welcome to MediSlot</h2>
          <ul className="login-benefits">
            <li>✔ Book in seconds</li>
            <li>✔ Track your visits</li>
            <li>✔ Video consultations</li>
          </ul>
        </div>

        <div className="login-right">
          <h2>{isRegister ? 'Register Patient' : 'Login'}</h2>
          {error && <p className="box-error">{error}</p>}
          {message && <p className="box-success">{message}</p>}
          <form onSubmit={handleSubmit} className="form-stack">
            {isRegister && (
              <>
                <label className="form-label">
                  Full Name
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="form-input"
                  />
                </label>
                <label className="form-label">
                  Phone
                  <input
                    type="text"
                    placeholder="10-digit Phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="form-input"
                  />
                </label>
              </>
            )}
            <label className="form-label">
              Email
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="form-input"
              />
            </label>
            <label className="form-label">
              Password
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="form-input"
              />
            </label>
            <button type="submit" className="btn-primary">
              {isRegister ? 'Register' : 'Login'}
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setMessage('');
            }}
            className="btn-link"
          >
            {isRegister ? 'Already have an account? Login' : 'New patient? Register here'}
          </button>
        </div>
      </div>
    </div>
  );
}
