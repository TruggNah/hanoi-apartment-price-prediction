import client from './client';

export const chatApi = {
  // Gửi tin nhắn đến Trợ lý AI Bất động sản (Gemini API qua FastAPI endpoint /chatbot/consult)
  sendMessage: async (message) => {
    const response = await client.post('/chatbot/consult', {
      message,
    });
    return response.data;
  },
};
