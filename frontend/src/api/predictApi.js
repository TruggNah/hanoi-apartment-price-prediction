import client from './client';

export const predictApi = {
  // Gửi thông số dự đoán giá nhà
  predictPrice: async (payload) => {
    const response = await client.post('/predict/', payload);
    return response.data;
  },

  // Lấy lịch sử dự đoán của user hiện tại
  getHistory: async () => {
    const response = await client.get('/predict/history');
    return response.data;
  },

  // Lấy danh mục metadata
  getMetadata: async () => {
    const response = await client.get('/predict/metadata');
    return response.data;
  },
};
