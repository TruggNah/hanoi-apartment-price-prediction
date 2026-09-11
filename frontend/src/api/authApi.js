import client from './client';

export const authApi = {
  // Đăng nhập - gửi form data theo chuẩn OAuth2
  login: async (username, password) => {
    const params = new URLSearchParams();
    params.append('username', username);
    params.append('password', password);

    const response = await client.post('/auth/login', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  // Đăng ký tài khoản mới (JSON)
  register: async (userData) => {
    const response = await client.post('/auth/register', userData);
    return response.data;
  },

  // Lấy thông tin tài khoản hiện tại
  getMe: async () => {
    const response = await client.get('/auth/me');
    return response.data;
  },
};
