import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { PredictionTab } from './dashboard/PredictionTab';
import { ChatbotTab } from './dashboard/ChatbotTab';
import { ProfileTab } from './dashboard/ProfileTab';
import { Calculator, Bot, UserCheck } from 'lucide-react';

export const DashboardPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab');
  const activeTab = ['predict', 'chatbot', 'profile'].includes(rawTab) ? rawTab : 'predict';

  const handleTabChange = (tabKey) => {
    setSearchParams({ tab: tabKey });
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Navigation Tabs Bar (Tích chọn giữa 3 chức năng chính) */}
        <div className="dashboard-nav-tabs">
          <button
            className={`tab-btn ${activeTab === 'predict' ? 'active' : ''}`}
            onClick={() => handleTabChange('predict')}
          >
            <Calculator size={18} />
            <span>1. Dự Đoán Giá Nhà (ML)</span>
          </button>

          <button
            className={`tab-btn ${activeTab === 'chatbot' ? 'active' : ''}`}
            onClick={() => handleTabChange('chatbot')}
          >
            <Bot size={18} />
            <span>2. Trợ Lý AI</span>
            <span className="badge badge-success" style={{ fontSize: '10px', padding: '1px 6px' }}>
              AI 24/7
            </span>
          </button>

          <button
            className={`tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => handleTabChange('profile')}
          >
            <UserCheck size={18} />
            <span>3. Trang Cá Nhân & Lịch Sử</span>
          </button>
        </div>

        {/* Nội dung tương ứng theo Tab đã chọn */}
        {activeTab === 'predict' && <PredictionTab />}
        {activeTab === 'chatbot' && <ChatbotTab />}
        {activeTab === 'profile' && <ProfileTab />}
      </div>
    </div>
  );
};
