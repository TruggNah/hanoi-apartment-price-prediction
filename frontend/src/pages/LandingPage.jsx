import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MARKET_STATS } from '../data/hanoiData';
import {
  Sparkles,
  Calculator,
  Bot,
  TrendingUp,
  ShieldCheck,
  MapPin,
  ArrowRight,
  Database,
  Sliders
} from 'lucide-react';

export const LandingPage = () => {
  const { isAuthenticated } = useAuth();
  const targetPath = isAuthenticated ? '/dashboard?tab=predict' : '/login';

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
            <span className="badge badge-primary">
              <Sparkles size={13} /> Đột phá Machine Learning Định giá Bất động sản
            </span>
          </div>

          <h1 className="hero-title">
            Định Giá Nhà Đất Hà Nội <br />
            Chuẩn Xác Với <span className="gradient-text">Trí Tuệ Nhân Tạo</span>
          </h1>

          <p className="hero-subtitle">
            Hệ thống ứng dụng thuật toán học máy <strong>Random Forest</strong> với 300 cây quyết định,
            phân tích 10 tiêu chuẩn thực tế giúp bạn nhanh chóng nắm bắt giá trị thực của bất kỳ căn nhà nào tại thủ đô.
          </p>

          <div className="hero-cta">
            <Link to={targetPath} className="btn btn-primary btn-lg">
              <Calculator size={18} />
              <span>Bắt đầu dự đoán giá ngay</span>
              <ArrowRight size={16} />
            </Link>
            <Link to={isAuthenticated ? '/dashboard?tab=chatbot' : '/login'} className="btn btn-secondary btn-lg">
              <Bot size={18} />
              <span>Hỏi đáp cùng Trợ lý AI</span>
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="hero-stats-grid">
            <div className="stat-card">
              <div className="stat-val">26</div>
              <div className="stat-lbl">Quận & Huyện được chuẩn hóa dữ liệu</div>
            </div>
            <div className="stat-card">
              <div className="stat-val">240+</div>
              <div className="stat-lbl">Phường / Xã phủ sóng tại Hà Nội</div>
            </div>
            <div className="stat-card">
              <div className="stat-val">300</div>
              <div className="stat-lbl">Estimators trong mô hình Random Forest</div>
            </div>
            <div className="stat-card">
              <div className="stat-val">100%</div>
              <div className="stat-lbl">Xử lý tự động theo thời gian thực</div>
            </div>
          </div>
        </div>
      </section>

      {/* Market Overview Section */}
      <section style={{ padding: '40px 0 70px' }}>
        <div className="container">
          <div className="section-title-wrap">
            <span className="badge badge-warning">
              <TrendingUp size={13} /> Tham khảo thị trường
            </span>
            <h2 className="section-title">Mặt Bằng Giá BĐS Các Quận Trọng Điểm</h2>
            <p className="section-desc">
              Khảo sát giá đất và nhà thổ cư trung bình tại các quận có lượng giao dịch và tìm kiếm lớn nhất
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
            {MARKET_STATS.map((item, idx) => (
              <div key={idx} className="card card-glass" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '16px', color: '#ffffff' }}>
                    <MapPin size={16} color="#38bdf8" />
                    <span>Quận {item.district}</span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'var(--text-dim)', marginTop: '4px' }}>
                    {item.label}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#38bdf8' }}>
                    ~{item.avgPrice} <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)' }}>Tr/m²</span>
                  </div>
                  <span className="badge badge-success" style={{ fontSize: '11px', padding: '2px 8px' }}>
                    {item.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Features Section */}
      <section style={{ padding: '60px 0', background: 'rgba(15, 23, 42, 0.4)', borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <div className="section-title-wrap">
            <span className="badge badge-primary">
              <ShieldCheck size={13} /> Giải pháp toàn diện
            </span>
            <h2 className="section-title">Tính Năng Vượt Trội Của Hệ Thống</h2>
            <p className="section-desc">
              Tích hợp công nghệ học máy hiện đại kết hợp trợ lý đàm thoại AI thông minh
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-box">
                <Calculator size={26} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Định Giá Đa Biến Chuyên Sâu</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                Không chỉ dựa trên diện tích đơn thuần, thuật toán tính toán kết hợp chiều dài, chiều rộng, số tầng, phòng ngủ, loại ngõ/mặt phố và pháp lý sổ đỏ.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-box" style={{ background: 'rgba(13, 148, 136, 0.15)', color: '#2dd4bf' }}>
                <Bot size={26} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Trợ Lý AI 24/7</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                Giao diện chat trực quan như ChatGPT giúp bạn giải đáp mọi thắc mắc về kinh nghiệm xem nhà, kiểm tra pháp lý quy hoạch và đàm phán giá cả.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-box" style={{ background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8' }}>
                <Database size={26} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Lưu Trữ Lịch Sử CSDL</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                Toàn bộ dữ liệu dự đoán của bạn được lưu trữ an toàn trong PostgreSQL, dễ dàng đối chiếu, so sánh giữa các căn nhà đã khảo sát.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon-box" style={{ background: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24' }}>
                <Sliders size={26} />
              </div>
              <h3 style={{ fontSize: '18px', marginBottom: '10px' }}>Lọc Phường Động Thông Minh</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: 1.6 }}>
                Khi bạn chọn Quận, hệ thống tự động cập nhật danh sách các Phường/Xã tương ứng giúp tăng tối đa tính chính xác và tiện lợi khi nhập liệu.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3-step How It Works */}
      <section style={{ padding: '70px 0 90px' }}>
        <div className="container">
          <div className="section-title-wrap">
            <h2 className="section-title">Quy Trình Định Giá Chỉ Với 3 Bước</h2>
            <p className="section-desc">Đơn giản, nhanh chóng và nhận kết quả tức thì</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
            <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#0284c7', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontWeight: 800, fontSize: '18px' }}>
                1
              </div>
              <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Chọn vị trí & loại nhà</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                Chọn Quận/Huyện, Phường/Xã tại Hà Nội và chọn loại hình (Ngõ, Mặt phố, Biệt thự, Liền kề).
              </p>
            </div>

            <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#0d9488', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontWeight: 800, fontSize: '18px' }}>
                2
              </div>
              <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Nhập kích thước & kết cấu</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                Điền diện tích (m²), chiều dài, chiều rộng, số tầng và số lượng phòng ngủ của bất động sản.
              </p>
            </div>

            <div className="card" style={{ textAlign: 'center', padding: '36px 24px' }}>
              <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontWeight: 800, fontSize: '18px' }}>
                3
              </div>
              <h4 style={{ fontSize: '16px', marginBottom: '8px' }}>Nhận kết quả AI phân tích</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
                Hệ thống tính toán ngay tổng giá (Tỷ VNĐ), đơn giá/m² và lưu vào hồ sơ cá nhân của bạn.
              </p>
            </div>
          </div>

          {/* CTA Banner */}
          <div
            className="card card-glass"
            style={{
              marginTop: '60px',
              padding: '48px',
              textAlign: 'center',
              border: '1px solid rgba(56, 189, 248, 0.3)',
              background: 'radial-gradient(ellipse at center, rgba(2, 132, 199, 0.15) 0%, rgba(19, 29, 51, 0.9) 70%)'
            }}
          >
            <h3 style={{ fontSize: '26px', marginBottom: '12px' }}>Trải Nghiệm Công Nghệ Định Giá Ngay Hôm Nay</h3>
            <p style={{ color: 'var(--text-muted)', maxWidth: '560px', margin: '0 auto 24px', fontSize: '15px' }}>
              Đăng ký tài khoản miễn phí để sử dụng không giới hạn tính năng dự đoán giá nhà và trò chuyện với trợ lý AI Bất động sản.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <Link to={targetPath} className="btn btn-primary btn-lg">
                <Calculator size={18} />
                <span>Thử nghiệm dự đoán</span>
              </Link>
              {!isAuthenticated && (
                <Link to="/register" className="btn btn-secondary btn-lg">
                  <Sparkles size={18} />
                  <span>Đăng ký thành viên</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
