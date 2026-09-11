import axios from 'axios';

// Dùng đường dẫn tương đối để tận dụng proxy Vite trong môi trường dev hoặc biến môi trường
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Tự động gắn Token vào Request nếu đã đăng nhập
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hanoi_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Xử lý phản hồi lỗi tập trung
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Nếu token hết hạn thì xóa thông tin và có thể thông báo
      if (localStorage.getItem('hanoi_token')) {
        localStorage.removeItem('hanoi_token');
        localStorage.removeItem('hanoi_user');
      }
    }
    return Promise.reject(error);
  }
);

export default client;
