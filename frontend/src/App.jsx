import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              {/* 1. Trang chủ giới thiệu về web */}
              <Route path="/" element={<LandingPage />} />

              {/* 2. Trang đăng nhập */}
              <Route path="/login" element={<LoginPage />} />

              {/* 3. Trang đăng ký tài khoản */}
              <Route path="/register" element={<RegisterPage />} />

              {/* 4. Trang chủ chính gồm các chức năng: Dự đoán giá, Chatbot AI, Trang cá nhân */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/app" element={<Navigate to="/dashboard" replace />} />

              {/* Bắt mọi route lạ về trang chủ */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
