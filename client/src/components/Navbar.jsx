import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Navbar() {
  const { user, logout, count } = useApp();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <Link to="/" className="brand">🍛 Home Food</Link>
      <div className="links">
        <Link to="/">Menu</Link>
        <Link to="/cart">Cart ({count})</Link>
        {user && <Link to="/orders">My Orders</Link>}
        {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user ? (
          <>
            <span className="hello">Hi, {user.name}</span>
            <button className="btn small light" onClick={() => { logout(); navigate('/'); }}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}
