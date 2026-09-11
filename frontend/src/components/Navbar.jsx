import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, Bot, Calculator, User, LogIn, LogOut, Sparkles } from 'lucide-react';

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isCurrent = (path) => location.pathname === path;

  return (
    <header className="navbar">
      <div className="container navbar-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <div className="logo-icon">
            <Building2 size={22} />
          </div>
          <div>
            <span>Hanoi<span className="gradient-text">PriceAI</span></span>
          </div>
        </Link>

        {/* Navigation links */}
        <nav className="nav-links">
          <Link to="/" className={`nav-link ${isCurrent('/') ? 'active' : ''}`}>
            <span>Trang chủ</span>
          </Link>
          <Link
            to="/dashboard?tab=predict"
            className={`nav-link ${location.search.includes('tab=predict') ? 'active' : ''}`}
          >
            <Calculator size={16} />
            <span>Dự đoán giá</span>
          </Link>
          <Link
            to="/dashboard?tab=chatbot"
            className={`nav-link ${location.search.includes('tab=chatbot') ? 'active' : ''}`}
          >
            <Bot size={16} />
            <span>Trợ lý AI</span>
            <span className="badge badge-primary" style={{ fontSize: '10px', padding: '1px 6px' }}>Mới</span>
          </Link>
          {isAuthenticated && (
            <Link
              to="/dashboard?tab=profile"
              className={`nav-link ${location.search.includes('tab=profile') ? 'active' : ''}`}
            >
              <User size={16} />
              <span>Tài khoản</span>
            </Link>
          )}
        </nav>

        {/* Actions & User State */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <>
              <div className="user-badge">
                <div className="user-avatar">
                  {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
                </div>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{user?.username || 'Thành viên'}</span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-secondary btn-sm"
                title="Đăng xuất khỏi tài khoản"
              >
                <LogOut size={15} />
                <span>Đăng xuất</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm">
                <LogIn size={15} />
                <span>Đăng nhập</span>
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                <Sparkles size={15} />
                <span>Đăng ký</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
