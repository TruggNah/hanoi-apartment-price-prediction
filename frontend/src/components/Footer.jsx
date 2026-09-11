import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Cpu, Database } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-logo" style={{ marginBottom: '14px' }}>
              <div className="logo-icon" style={{ width: '32px', height: '32px' }}>
                <Building2 size={18} />
              </div>
              <span style={{ fontSize: '17px' }}>Hanoi<span className="gradient-text">PriceAI</span></span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', maxWidth: '360px', lineHeight: 1.6 }}>
              Nền tảng trí tuệ nhân tạo định giá bất động sản Hà Nội dựa trên mô hình học máy Random Forest với dữ liệu thị trường thực tế từ hàng chục nghìn tin đăng.
            </p>
            <div style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
              <span className="badge badge-primary" style={{ fontSize: '11px' }}>
                <Cpu size={12} /> Random Forest
              </span>
              <span className="badge badge-success" style={{ fontSize: '11px' }}>
                <Database size={12} /> FastAPI + PostgreSQL
              </span>
            </div>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', marginBottom: '14px', color: 'var(--text-main)' }}>Chức năng chính</h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px' }}>
              <li>
                <Link to="/dashboard?tab=predict" style={{ color: 'var(--text-muted)' }}>Dự đoán giá nhà Hà Nội</Link>
              </li>
              <li>
                <Link to="/dashboard?tab=chatbot" style={{ color: 'var(--text-muted)' }}>Trợ lý AI Bất động sản</Link>
              </li>
              <li>
                <Link to="/dashboard?tab=profile" style={{ color: 'var(--text-muted)' }}>Lịch sử & Thống kê cá nhân</Link>
              </li>
              <li>
                <Link to="/register" style={{ color: 'var(--text-muted)' }}>Tạo tài khoản miễn phí</Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 style={{ fontSize: '14px', marginBottom: '14px', color: 'var(--text-main)' }}>Tiêu chí định giá</h4>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.6 }}>
              Định giá đa biến: 26 Quận/Huyện, 240+ Phường/Xã, Loại nhà (Ngõ, Mặt phố, Biệt thự, Liền kề), Pháp lý, Diện tích, Số tầng, Kích thước Dài x Rộng.
            </p>
            <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: '#34d399', fontSize: '12.5px' }}>
              <ShieldCheck size={16} />
              <span>Dữ liệu được làm sạch loại trừ ngoại lai (IQR)</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} HanoiPriceAI. Phát triển phục vụ mục đích nghiên cứu & học máy ứng dụng.</p>
        </div>
      </div>
    </footer>
  );
};
