import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartCount = getCartCount();

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-leaf">🪵</span> Parvati Shankar Oils
        </Link>
        
        <div className="nav-menu">
          <Link to="/" className="nav-item">Shop</Link>
          
          {user && user.role === 'CUSTOMER' && (
            <>
              <Link to="/orders" className="nav-item">My Orders</Link>
              <Link to="/cart" className="nav-item nav-cart-link">
                Cart <span className="cart-badge">{cartCount}</span>
              </Link>
            </>
          )}

          {user && user.role === 'ADMIN' && (
            <>
              <Link to="/admin/dashboard" className="nav-item admin-badge">Dashboard</Link>
              <Link to="/admin/products" className="nav-item">Manage Products</Link>
              <Link to="/admin/orders" className="nav-item">Manage Orders</Link>
            </>
          )}
        </div>

        <div className="nav-auth">
          {user ? (
            <div className="user-info">
              <span className="user-name">Hello, {user.name}</span>
              <button onClick={handleLogout} className="btn-logout">Logout</button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn-login-nav">Login</Link>
              <Link to="/signup" className="btn-signup-nav">Sign Up</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
