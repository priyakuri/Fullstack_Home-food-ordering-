import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useApp } from '../context/AppContext';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useApp();
  const navigate = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <form className="box narrow" onSubmit={submit}>
      <h3>Create Account</h3>
      {error && <p className="error">{error}</p>}
      <input name="name" placeholder="Name" value={form.name} onChange={change} required />
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={change} required />
      <input name="phone" placeholder="Phone" value={form.phone} onChange={change} />
      <input name="password" type="password" placeholder="Password" value={form.password} onChange={change} required />
      <button className="btn">Register</button>
      <p className="muted">Already have an account? <Link to="/login"><u>Login</u></Link></p>
    </form>
  );
}
