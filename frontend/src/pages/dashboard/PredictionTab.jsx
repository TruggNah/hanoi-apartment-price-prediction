import React, { useState, useEffect } from 'react';
import { predictApi } from '../../api/predictApi';
import {
  HANOI_DISTRICTS,
  DISTRICT_WARDS_MAP,
  HOUSING_TYPES,
  LEGAL_PAPERS,
  MARKET_STATS,
} from '../../data/hanoiData';
import {
  Calculator,
  Sparkles,
  MapPin,
  Home,
  Ruler,
  FileCheck,
  CheckCircle2,
  RotateCcw,
  AlertCircle,
  Building,
  Store,
  DoorClosed,
  Building2,
  Castle,
  ArrowRight,
} from 'lucide-react';

export const PredictionTab = ({ onPredictionSuccess }) => {
  const [formData, setFormData] = useState({
    district: 'Cầu Giấy',
    ward: 'Dịch Vọng',
    housing_type: 'Nhà ngõ, hẻm',
    legal_paper: 'Đã có sổ',
    num_floors: 4,
    num_bed_rooms: 3,
    squared_meter_area: 45,
    length_meter: 10,
    width_meter: 4.5,
  });

  const availableWards = DISTRICT_WARDS_MAP[formData.district] || [];
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [recentHistory, setRecentHistory] = useState([]);

  // Lấy lịch sử ban đầu
  const fetchHistory = async () => {
    try {
      const data = await predictApi.getHistory();
      if (Array.isArray(data)) {
        setRecentHistory(data.slice(-4).reverse());
      }
    } catch (err) {
      console.error('Không thể lấy lịch sử', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    if (name === 'district') {
      const nextWards = DISTRICT_WARDS_MAP[value] || [];
      setFormData((prev) => ({
        ...prev,
        district: value,
        ward: nextWards.length > 0 ? nextWards[0] : '',
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === 'number' ? (value === '' ? '' : parseFloat(value)) : value,
      }));
    }
  };

  const handlePredict = async (e) => {
    e.preventDefault();
    setError('');

    // Kiểm tra tính hợp lệ
    if (
      !formData.squared_meter_area ||
      formData.squared_meter_area <= 0 ||
      !formData.num_floors ||
      formData.num_floors <= 0
    ) {
      setError('Vui lòng điền diện tích và số tầng lớn hơn 0!');
      return;
    }

    try {
      setLoading(true);
      const payload = {
        district: formData.district,
        ward: formData.ward || 'Dịch Vọng',
        housing_type: formData.housing_type,
        legal_paper: formData.legal_paper,
        num_floors: Number(formData.num_floors),
        num_bed_rooms: Number(formData.num_bed_rooms),
        squared_meter_area: Number(formData.squared_meter_area),
        length_meter: Number(formData.length_meter),
        width_meter: Number(formData.width_meter),
      };

      const res = await predictApi.predictPrice(payload);
      setResult(res);
      fetchHistory();
      if (onPredictionSuccess) onPredictionSuccess();
    } catch (err) {
      console.error('Lỗi khi dự đoán:', err);
      const detail = err.response?.data?.detail;
      setError(
        typeof detail === 'string'
          ? detail
          : 'Có lỗi xảy ra khi dự đoán giá. Vui lòng kiểm tra lại thông số!'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleApplyHistory = (item) => {
    setFormData({
      district: item.district,
      ward: item.ward,
      housing_type: item.housing_type,
      legal_paper: item.legal_paper,
      num_floors: item.num_floors,
      num_bed_rooms: item.num_bed_rooms,
      squared_meter_area: item.squared_meter_area,
      length_meter: item.length_meter,
      width_meter: item.width_meter,
    });
    setResult({ gia_du_doan: item.predicted_price, don_vi: 'Tỷ VNĐ' });
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  // Tính đơn giá / m2
  const pricePerM2 =
    result && formData.squared_meter_area
      ? ((result.gia_du_doan * 1000) / formData.squared_meter_area).toFixed(1)
      : null;

  // Lấy giá tham chiếu thị trường quận
  const districtRef = MARKET_STATS.find((d) => d.district === formData.district);

  const getHousingIcon = (type) => {
    switch (type) {
      case 'Nhà ngõ, hẻm':
        return <DoorClosed size={18} color="#38bdf8" />;
      case 'Nhà mặt phố, mặt tiền':
        return <Store size={18} color="#38bdf8" />;
      case 'Nhà phố liền kề':
        return <Building2 size={18} color="#38bdf8" />;
      case 'Nhà biệt thự':
        return <Castle size={18} color="#38bdf8" />;
      default:
        return <Home size={18} color="#38bdf8" />;
    }
  };

  return (
    <div className="prediction-layout">
      {/* Cột trái: Form nhập liệu thông minh */}
      <div className="prediction-form-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Thông Số Bất Động Sản</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '13.5px' }}>
              Điền các thông số chi tiết để mô hình Random Forest phân tích
            </p>
          </div>
          <span className="badge badge-primary">
            <Sparkles size={13} /> AI ML RF
          </span>
        </div>

        {error && (
          <div className="auth-alert auth-alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePredict}>
          {/* 1. Vị trí bất động sản */}
          <div className="form-section-title">
            <MapPin size={16} />
            <span>1. Vị Trí Bất Động Sản Tại Hà Nội</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="form-group">
              <label className="form-label">Quận / Huyện</label>
              <select
                name="district"
                className="form-select"
                value={formData.district}
                onChange={handleChange}
              >
                {HANOI_DISTRICTS.map((dist) => (
                  <option key={dist} value={dist}>
                    Quận {dist}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Phường / Xã (Lọc động)</label>
              <select
                name="ward"
                className="form-select"
                value={formData.ward}
                onChange={handleChange}
              >
                {availableWards.length > 0 ? (
                  availableWards.map((w) => (
                    <option key={w} value={w}>
                      Phường {w}
                    </option>
                  ))
                ) : (
                  <option value={formData.ward}>{formData.ward || 'Toàn quận'}</option>
                )}
              </select>
            </div>
          </div>

          {/* 2. Loại hình nhà ở */}
          <div className="form-section-title">
            <Building size={16} />
            <span>2. Loại Hình Nhà Ở</span>
          </div>

          <div className="radio-cards-grid">
            {HOUSING_TYPES.map((type) => {
              const isSelected = formData.housing_type === type.value;
              return (
                <div
                  key={type.value}
                  className={`radio-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setFormData((prev) => ({ ...prev, housing_type: type.value }))}
                >
                  <div className="radio-card-header">
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {getHousingIcon(type.value)}
                      {type.label}
                    </span>
                    {isSelected && <CheckCircle2 size={16} color="#38bdf8" />}
                  </div>
                  <div className="radio-card-desc">{type.desc}</div>
                </div>
              );
            })}
          </div>

          {/* 3. Giấy tờ pháp lý */}
          <div className="form-section-title">
            <FileCheck size={16} />
            <span>3. Tình Trạng Pháp Lý</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
            {LEGAL_PAPERS.map((legal) => {
              const isSelected = formData.legal_paper === legal.value;
              return (
                <div
                  key={legal.value}
                  className={`radio-card ${isSelected ? 'selected' : ''}`}
                  onClick={() => setFormData((prev) => ({ ...prev, legal_paper: legal.value }))}
                  style={{ textAlign: 'center' }}
                >
                  <div style={{ fontWeight: 600, fontSize: '13px', color: isSelected ? '#38bdf8' : 'var(--text-main)' }}>
                    {legal.value}
                  </div>
                  <span
                    className={`badge ${legal.value === 'Đã có sổ' ? 'badge-success' : 'badge-warning'}`}
                    style={{ fontSize: '10px', margin: '4px auto 0', padding: '1px 6px' }}
                  >
                    {legal.badge}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 4. Kích thước & Kết cấu */}
          <div className="form-section-title">
            <Ruler size={16} />
            <span>4. Diện Tích & Kết Cấu Công Trình</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Diện tích (m²)</label>
              <input
                type="number"
                name="squared_meter_area"
                className="form-input"
                step="0.1"
                min="10"
                max="1000"
                value={formData.squared_meter_area}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Chiều dài (m)</label>
              <input
                type="number"
                name="length_meter"
                className="form-input"
                step="0.1"
                min="1"
                max="100"
                value={formData.length_meter}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mặt tiền / Rộng (m)</label>
              <input
                type="number"
                name="width_meter"
                className="form-input"
                step="0.1"
                min="1"
                max="50"
                value={formData.width_meter}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div className="form-group">
              <label className="form-label">Số tầng</label>
              <input
                type="number"
                name="num_floors"
                className="form-input"
                min="1"
                max="10"
                value={formData.num_floors}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Số phòng ngủ</label>
              <input
                type="number"
                name="num_bed_rooms"
                className="form-input"
                min="1"
                max="10"
                value={formData.num_bed_rooms}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? (
              <span>Đang tính toán với thuật toán Random Forest...</span>
            ) : (
              <>
                <Calculator size={18} />
                <span>Dự Đoán Giá Nhà Ngay Bằng AI</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      </div>

      {/* Cột phải: Thẻ kết quả AI và Mini lịch sử */}
      <div>
        <div className="result-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Kết Quả Định Giá AI</h3>
            <span className="badge badge-success">Live RF Model</span>
          </div>

          {result ? (
            <div className="animate-fade-in">
              <div className="result-price-highlight">
                <div style={{ fontSize: '13px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Tổng Giá Trị Ước Tính
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', marginTop: '6px' }}>
                  <span className="price-main">{result.gia_du_doan}</span>
                  <span className="price-unit">{result.don_vi || 'Tỷ VNĐ'}</span>
                </div>
                <div style={{ fontSize: '14px', color: '#34d399', marginTop: '6px', fontWeight: 600 }}>
                  ~ {pricePerM2} Triệu VNĐ / m²
                </div>
              </div>

              <div style={{ background: 'rgba(15, 24, 44, 0.6)', padding: '16px', borderRadius: 'var(--radius-md)', marginBottom: '16px' }}>
                <div className="result-metric-row">
                  <span className="result-metric-label">Vị trí BĐS:</span>
                  <span className="result-metric-val">{formData.ward}, {formData.district}</span>
                </div>
                <div className="result-metric-row">
                  <span className="result-metric-label">Loại hình:</span>
                  <span className="result-metric-val">{formData.housing_type}</span>
                </div>
                <div className="result-metric-row">
                  <span className="result-metric-label">Quy mô:</span>
                  <span className="result-metric-val">{formData.num_floors} tầng | {formData.num_bed_rooms} PN</span>
                </div>
                <div className="result-metric-row">
                  <span className="result-metric-label">Kích thước:</span>
                  <span className="result-metric-val">{formData.squared_meter_area}m² ({formData.width_meter}m x {formData.length_meter}m)</span>
                </div>
                <div className="result-metric-row" style={{ borderBottom: 'none' }}>
                  <span className="result-metric-label">Pháp lý:</span>
                  <span className="result-metric-val">{formData.legal_paper}</span>
                </div>
              </div>

              {districtRef && (
                <div style={{ background: 'rgba(2, 132, 199, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', padding: '12px 14px', borderRadius: 'var(--radius-md)', fontSize: '12.5px', color: 'var(--text-muted)' }}>
                  💡 <strong>Tham chiếu khu vực:</strong> Mặt bằng giá trung bình tại Quận {formData.district} hiện ở mức ~{districtRef.avgPrice} Tr/m². Căn nhà này có đơn giá ước tính <strong>{pricePerM2} Tr/m²</strong>.
                </div>
              )}
            </div>
          ) : (
            <div className="result-empty">
              <div className="result-empty-icon">
                <Calculator size={28} />
              </div>
              <h4 style={{ fontSize: '16px', marginBottom: '6px' }}>Chưa Có Kết Quả Định Giá</h4>
              <p style={{ fontSize: '13px', lineHeight: 1.5 }}>
                Vui lòng điền thông số nhà đất ở biểu mẫu bên cạnh và bấm nút <strong>"Dự Đoán Giá Nhà Ngay Bằng AI"</strong> để xem kết quả.
              </p>
            </div>
          )}
        </div>

        {/* Mini Lịch sử tra cứu gần đây */}
        {recentHistory.length > 0 && (
          <div className="card" style={{ marginTop: '20px', padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>
                Tra Cứu Gần Đây Của Bạn
              </h4>
              <button
                onClick={fetchHistory}
                style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
                title="Làm mới"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentHistory.map((h) => (
                <div
                  key={h.id}
                  onClick={() => handleApplyHistory(h)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    background: '#17233d',
                    cursor: 'pointer',
                    fontSize: '12.5px',
                    transition: 'background 0.2s',
                  }}
                  title="Bấm để nạp lại thông số này vào biểu mẫu"
                >
                  <div>
                    <div style={{ fontWeight: 600, color: '#ffffff' }}>
                      {h.ward}, {h.district}
                    </div>
                    <div style={{ color: 'var(--text-dim)', fontSize: '11.5px' }}>
                      {h.squared_meter_area}m² • {h.housing_type}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700, color: '#38bdf8' }}>
                      {h.predicted_price} Tỷ
                    </div>
                    <span style={{ fontSize: '10.5px', color: '#34d399' }}>Nạp lại</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
