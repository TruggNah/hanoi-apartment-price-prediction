import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { predictApi } from '../../api/predictApi';
import {
  ShieldCheck,
  History,
  TrendingUp,
  MapPin,
  RotateCcw,
  Search,
  LogOut,
  Award,
} from 'lucide-react';

export const ProfileTab = () => {
  const { user, logout } = useAuth();
  const [historyList, setHistoryList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchDistrict, setSearchDistrict] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchFullHistory = async () => {
    try {
      setLoading(true);
      const data = await predictApi.getHistory();
      if (Array.isArray(data)) {
        setHistoryList(data.reverse());
      }
    } catch (err) {
      console.error('Không thể tải lịch sử định giá', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFullHistory();
  }, []);

  // Thống kê cá nhân
  const totalPredictions = historyList.length;
  const avgPrice =
    totalPredictions > 0
      ? (
          historyList.reduce((acc, curr) => acc + (curr.predicted_price || 0), 0) /
          totalPredictions
        ).toFixed(2)
      : '0.00';

  // Quận quan tâm nhiều nhất
  const districtCounts = historyList.reduce((acc, curr) => {
    acc[curr.district] = (acc[curr.district] || 0) + 1;
    return acc;
  }, {});
  const topDistrict =
    Object.keys(districtCounts).length > 0
      ? Object.entries(districtCounts).sort((a, b) => b[1] - a[1])[0][0]
      : 'Chưa có';

  // Danh sách các quận đã có trong lịch sử để lọc
  const uniqueDistricts = Array.from(new Set(historyList.map((h) => h.district)));

  // Lọc dữ liệu hiển thị
  const filteredHistory = historyList.filter((item) => {
    const matchDistrict =
      searchDistrict === 'ALL' || item.district.toLowerCase() === searchDistrict.toLowerCase();
    const matchTerm =
      !searchTerm ||
      item.ward?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.housing_type?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchDistrict && matchTerm;
  });

  return (
    <div className="profile-grid">
      {/* Cột trái: Card thông tin cá nhân & Thống kê */}
      <div>
        <div className="profile-card">
          <div className="profile-avatar-large">
            {user?.username ? user.username.charAt(0).toUpperCase() : 'U'}
          </div>

          <h3 style={{ fontSize: '20px', fontWeight: 800 }}>{user?.username || 'Người dùng'}</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13.5px', marginTop: '2px' }}>
            {user?.email || 'Chưa cập nhật email'}
          </p>

          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center' }}>
            <span className="badge badge-success">
              <ShieldCheck size={13} /> Tài khoản đã xác thực
            </span>
          </div>

          <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.06)', textAlign: 'left' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Mã ID tài khoản:</span>
              <span style={{ fontWeight: 600, color: '#38bdf8' }}>#{user?.id || '1'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', fontSize: '13px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Cấp độ hội viên:</span>
              <span style={{ fontWeight: 600, color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Award size={14} /> VIP Investor
              </span>
            </div>
          </div>

          <button
            onClick={logout}
            className="btn btn-danger btn-sm"
            style={{ width: '100%', marginTop: '20px' }}
          >
            <LogOut size={15} />
            <span>Đăng xuất tài khoản</span>
          </button>
        </div>

        {/* 3 Metric Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
          <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(2, 132, 199, 0.15)', color: '#38bdf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <History size={20} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Tổng lượt định giá</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffffff' }}>{totalPredictions} lần</div>
            </div>
          </div>

          <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#34d399', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <TrendingUp size={20} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Giá trị định giá trung bình</div>
              <div style={{ fontSize: '20px', fontWeight: 800, color: '#34d399' }}>~{avgPrice} Tỷ VNĐ</div>
            </div>
          </div>

          <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <MapPin size={20} />
            </div>
            <div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Khu vực quan tâm nhiều nhất</div>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#ffffff' }}>Quận {topDistrict}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Cột phải: Toàn bộ lịch sử dự đoán từ CSDL */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Lịch Sử Định Giá Nhà Đất</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              Dữ liệu được lưu trữ tự động trong cơ sở dữ liệu PostgreSQL
            </p>
          </div>

          <button
            onClick={fetchFullHistory}
            className="btn btn-secondary btn-sm"
            disabled={loading}
          >
            <RotateCcw size={14} />
            <span>Làm mới</span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 200px', position: 'relative' }}>
            <input
              type="text"
              className="form-input"
              placeholder="Tìm theo Phường hoặc Loại nhà..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: '34px', fontSize: '13px' }}
            />
            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
          </div>

          <select
            className="form-select"
            value={searchDistrict}
            onChange={(e) => setSearchDistrict(e.target.value)}
            style={{ width: 'auto', minWidth: '160px', fontSize: '13px' }}
          >
            <option value="ALL">Tất cả quận ({historyList.length})</option>
            {uniqueDistricts.map((d) => (
              <option key={d} value={d}>
                Quận {d}
              </option>
            ))}
          </select>
        </div>

        {/* Data Table */}
        <div className="table-responsive">
          {filteredHistory.length > 0 ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Khu vực</th>
                  <th>Loại hình</th>
                  <th>Pháp lý</th>
                  <th>Diện tích</th>
                  <th>Quy mô</th>
                  <th>Giá dự đoán</th>
                </tr>
              </thead>
              <tbody>
                {filteredHistory.map((item, index) => (
                  <tr key={item.id || index}>
                    <td style={{ color: 'var(--text-dim)' }}>{item.id}</td>
                    <td>
                      <div style={{ fontWeight: 600, color: '#ffffff' }}>
                        Phường {item.ward}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#38bdf8' }}>
                        Quận {item.district}
                      </div>
                    </td>
                    <td>{item.housing_type}</td>
                    <td>
                      <span
                        className={`badge ${item.legal_paper === 'Đã có sổ' ? 'badge-success' : 'badge-warning'}`}
                        style={{ fontSize: '10px' }}
                      >
                        {item.legal_paper}
                      </span>
                    </td>
                    <td>
                      <div>{item.squared_meter_area} m²</div>
                      <div style={{ fontSize: '11.5px', color: 'var(--text-dim)' }}>
                        {item.width_meter}m x {item.length_meter}m
                      </div>
                    </td>
                    <td>{item.num_floors} tầng • {item.num_bed_rooms} PN</td>
                    <td>
                      <span style={{ fontWeight: 800, color: '#38bdf8', fontSize: '15px' }}>
                        {item.predicted_price} Tỷ
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-muted)' }}>
              <History size={36} style={{ color: 'var(--text-dim)', marginBottom: '12px' }} />
              <p style={{ fontSize: '14px' }}>Chưa có bản ghi định giá nào phù hợp với bộ lọc.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
