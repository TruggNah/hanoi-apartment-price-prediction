import React, { useState, useRef, useEffect, useCallback } from 'react';
import { chatApi } from '../../api/chatApi';
import { useAuth } from '../../context/AuthContext';
import { MarkdownRenderer } from '../../components/MarkdownRenderer';
import {
  Bot,
  User,
  Send,
  Sparkles,
  Plus,
  MessageSquare,
  Copy,
  Check,
  RotateCcw,
  Volume2,
  VolumeX,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  GraduationCap,
  Train,
  FileCheck2,
  Building,
  ChevronDown,
} from 'lucide-react';

const INITIAL_WELCOME = `Xin chào! Tôi là **Kazoku no Ya** 🤖 - Trợ lý AI tư vấn bất động sản và phòng trọ chuyên nghiệp tại Hà Nội.

Tôi có thể hỗ trợ bạn:
1. 🎓 **Tư vấn khu vực sống & phòng trọ sinh viên**: Khu vực gần các cụm trường ĐH Bách - Kinh - Xây, ĐH Quốc Gia Hà Nội, ĐH Thương Mại, ĐH Sư Phạm...
2. 🚇 **Thuê nhà tiện giao thông**: Các vị trí gần tuyến đường sắt đô thị Cát Linh - Hà Đông hoặc các tuyến xe bus lớn.
3. 📊 **Phân tích mức giá thị trường**: Giá trung bình phòng trọ giá rẻ, chung cư mini (CCMN), căn hộ dịch vụ và nhà nguyên căn.
4. 📋 **Kiểm tra pháp lý & chi phí**: Hướng dẫn xem hợp đồng thuê/cọc nhà, kiểm tra sổ đỏ, giá điện nước sinh hoạt (3.5k - 4k/số điện).

Bạn có thể bấm chọn các câu hỏi gợi ý bên dưới hoặc mô tả nhu cầu cụ thể của mình nhé!`;

const CATEGORY_PROMPTS = [
  {
    icon: GraduationCap,
    label: 'Sinh viên Bách-Kinh-Xây',
    prompt: 'Tư vấn thuê phòng trọ gần trường ĐH Bách Khoa, Kinh Tế Quốc Dân tầm tài chính 3 - 4.5 triệu/tháng?',
  },
  {
    icon: Train,
    label: 'Gần tàu Cát Linh - Hà Đông',
    prompt: 'Gợi ý các khu vực thuê nhà gần ga tàu điện Cát Linh - Hà Đông thuận tiện đi làm vào trung tâm?',
  },
  {
    icon: FileCheck2,
    label: 'Hợp đồng & Điện nước',
    prompt: 'Những điều khoản quan trọng cần lưu ý trong hợp đồng thuê nhà và chi phí dịch vụ tại Hà Nội?',
  },
  {
    icon: Building,
    label: 'So sánh CCMN vs Phòng trọ',
    prompt: 'So sánh ưu nhược điểm và chi phí thực tế giữa Chung cư mini và Phòng trọ khép kín tại Hà Nội?',
  },
];

export const ChatbotTab = () => {
  const { user } = useAuth();

  // Quản lý danh sách các đoạn chat
  const [conversations, setConversations] = useState(() => {
    const saved = localStorage.getItem('hanoi_housing_chats');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch {
        // ignore
      }
    }
    return [
      {
        id: 'default',
        title: 'Tư vấn BĐS & Phòng trọ',
        createdAt: new Date().toISOString(),
        messages: [
          {
            role: 'assistant',
            content: INITIAL_WELCOME,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ],
      },
    ];
  });

  const [activeChatId, setActiveChatId] = useState(() => conversations[0]?.id || 'default');
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [speakingIdx, setSpeakingIdx] = useState(null);
  const [feedback, setFeedback] = useState({}); // { [msgIndex]: 'like' | 'dislike' }
  const [showScrollBottom, setShowScrollBottom] = useState(false);
  const chatMessagesRef = useRef(null);

  const activeConversation = conversations.find((c) => c.id === activeChatId) || conversations[0];
  const messages = activeConversation ? activeConversation.messages : [];

  // Lưu conversations vào localStorage
  useEffect(() => {
    localStorage.setItem('hanoi_housing_chats', JSON.stringify(conversations));
  }, [conversations]);

  const scrollToBottom = useCallback((smooth = true) => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTo({
        top: chatMessagesRef.current.scrollHeight,
        behavior: smooth ? 'smooth' : 'auto',
      });
    }
  }, []);

  const handleScroll = () => {
    if (!chatMessagesRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = chatMessagesRef.current;
    // Hiển thị nút cuộn xuống nếu cách đáy > 100px
    const isFarFromBottom = scrollHeight - scrollTop - clientHeight > 100;
    setShowScrollBottom(isFarFromBottom);
  };

  // Cuộn xuống khi có tin nhắn mới hoặc đổi chat
  useEffect(() => {
    scrollToBottom(true);
  }, [activeChatId, messages.length, loading, scrollToBottom]);

  // Ngừng đọc khi unmount
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Gửi tin nhắn
  const handleSend = async (textToSend) => {
    const query = textToSend || inputValue;
    if (!query.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: query.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    // Cập nhật messages trong conversation hiện tại
    const updatedMessages = [...messages, userMessage];

    // Cập nhật tiêu đề nếu là tin nhắn đầu tiên của user
    const hasUserMsgBefore = messages.some((m) => m.role === 'user');
    const updatedTitle =
      !hasUserMsgBefore && query.length > 0
        ? query.slice(0, 28) + (query.length > 28 ? '...' : '')
        : activeConversation.title;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeChatId ? { ...c, title: updatedTitle, messages: updatedMessages } : c
      )
    );

    if (!textToSend) setInputValue('');
    setLoading(true);

    try {
      const res = await chatApi.sendMessage(query.trim());

      const aiReply = {
        role: 'assistant',
        content: res.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...updatedMessages, aiReply] } : c
        )
      );
    } catch (err) {
      console.error('Lỗi khi chat với AI:', err);
      const errorText = 'Máy chủ chưa phản hồi vui lòng thử lại';

      const errorReply = {
        role: 'assistant',
        content: errorText,
        isError: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeChatId ? { ...c, messages: [...updatedMessages, errorReply] } : c
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Tạo đoạn chat mới
  const handleNewChat = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingIdx(null);

    const newId = 'chat_' + Date.now();
    const newChat = {
      id: newId,
      title: 'Cuộc hội thoại mới',
      createdAt: new Date().toISOString(),
      messages: [
        {
          role: 'assistant',
          content: INITIAL_WELCOME,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    };

    setConversations((prev) => [newChat, ...prev]);
    setActiveChatId(newId);
    setInputValue('');
  };

  // Xóa một cuộc hội thoại
  const handleDeleteChat = (e, chatId) => {
    e.stopPropagation();
    if (conversations.length <= 1) {
      // Nếu chỉ còn 1 thì reset lại
      handleNewChat();
      return;
    }
    const filtered = conversations.filter((c) => c.id !== chatId);
    setConversations(filtered);
    if (activeChatId === chatId) {
      setActiveChatId(filtered[0]?.id || 'default');
    }
  };

  // Sao chép nội dung
  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  // Đọc to bằng giọng đọc Web Speech API
  const handleToggleSpeech = (text, idx) => {
    if (!('speechSynthesis' in window)) {
      alert('Trình duyệt của bạn chưa hỗ trợ tính năng đọc giọng nói Web Speech.');
      return;
    }

    if (speakingIdx === idx) {
      window.speechSynthesis.cancel();
      setSpeakingIdx(null);
      return;
    }

    window.speechSynthesis.cancel();
    // Làm sạch markdown tags đơn giản để đọc tự nhiên hơn
    const cleanText = text
      .replace(/[#*`_~[\]()]/g, '')
      .replace(/<[^>]*>/g, '')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'vi-VN';
    utterance.rate = 1.0;

    utterance.onend = () => setSpeakingIdx(null);
    utterance.onerror = () => setSpeakingIdx(null);

    setSpeakingIdx(idx);
    window.speechSynthesis.speak(utterance);
  };

  // Đánh giá thích/không thích
  const handleFeedback = (idx, type) => {
    setFeedback((prev) => ({
      ...prev,
      [idx]: prev[idx] === type ? null : type,
    }));
  };

  // Hỏi lại câu hỏi trước đó
  const handleRegenerate = (aiIndex) => {
    const prevUserMsg = messages
      .slice(0, aiIndex)
      .reverse()
      .find((m) => m.role === 'user');

    if (prevUserMsg) {
      handleSend(prevUserMsg.content);
    }
  };

  return (
    <div className="chatbot-container">
      {/* Sidebar danh sách các cuộc trò chuyện */}
      <div className="chat-sidebar">
        <div className="chat-sidebar-header">
          <button
            onClick={handleNewChat}
            className="btn btn-primary btn-sm"
            style={{ width: '100%', justifyContent: 'flex-start', gap: '8px' }}
          >
            <Plus size={16} />
            <span>Đoạn chat mới</span>
          </button>
        </div>

        <div style={{ fontSize: '11px', color: 'var(--text-dim)', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 700, letterSpacing: '0.04em' }}>
          Đoạn chat gần đây ({conversations.length})
        </div>

        <div className="chat-sidebar-list">
          {conversations.map((c) => {
            const isActive = c.id === activeChatId;
            return (
              <div
                key={c.id}
                className={`chat-history-item ${isActive ? 'active' : ''}`}
                onClick={() => setActiveChatId(c.id)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                  <MessageSquare size={14} style={{ flexShrink: 0, color: isActive ? '#38bdf8' : 'var(--text-dim)' }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</span>
                </div>
                {conversations.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteChat(e, c.id)}
                    style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer', padding: '2px', display: 'flex' }}
                    title="Xóa đoạn chat này"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <div style={{ paddingTop: '12px', borderTop: '1px solid var(--border-color)', marginTop: 'auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-dim)' }}>
            <span style={{ fontWeight: 600 }}>Kazoku no Ya</span>
          </div>
        </div>
      </div>

      {/* Khung chat chính */}
      <div className="chat-main">
        {/* Chat Header */}
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="message-avatar ai-avatar">
              <Bot size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontWeight: 800, fontSize: '15px' }}>Kazoku no Ya</span>
              </div>
              <div style={{ fontSize: '12px', color: '#34d399', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#34d399', display: 'inline-block' }} />
                <span>Trợ lý BĐS & Phòng trọ Hà Nội • Trực tuyến</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleNewChat}
              className="btn btn-secondary btn-sm"
              title="Tạo phiên hỏi đáp mới"
            >
              <RotateCcw size={14} />
              <span>Đoạn chat mới</span>
            </button>
          </div>
        </div>

        {/* Danh sách tin nhắn có thanh cuộn mượt mà */}
        <div className="chat-messages" ref={chatMessagesRef} onScroll={handleScroll}>
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            const isSpeaking = speakingIdx === index;
            const currentFeedback = feedback[index];

            return (
              <div key={index} className={`message-item ${isUser ? 'user' : 'assistant'}`}>
                <div className={`message-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}`}>
                  {isUser ? (
                    user?.username ? (
                      user.username.charAt(0).toUpperCase()
                    ) : (
                      <User size={16} />
                    )
                  ) : (
                    <Bot size={18} />
                  )}
                </div>

                <div
                  className="message-bubble"
                  style={
                    msg.isError
                      ? {
                          background: 'rgba(239, 68, 68, 0.1)',
                          borderColor: 'rgba(239, 68, 68, 0.3)',
                          color: '#fca5a5',
                        }
                      : {}
                  }
                >
                  {isUser ? (
                    <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                  ) : (
                    <div>
                      {/* Hiển thị Markdown chi tiết từ phản hồi Gemini */}
                      <MarkdownRenderer content={msg.content} />

                      {/* Thanh công cụ tương tác dưới mỗi phản hồi của AI */}
                      {!msg.isError && (
                        <div className="ai-message-footer">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-dim)' }}>
                              {msg.timestamp}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            {/* Nút sao chép */}
                            <button
                              onClick={() => handleCopy(msg.content, index)}
                              className="ai-action-btn"
                              title="Sao chép nội dung"
                            >
                              {copiedIdx === index ? (
                                <>
                                  <Check size={13} color="#34d399" />
                                  <span style={{ color: '#34d399' }}>Đã chép</span>
                                </>
                              ) : (
                                <>
                                  <Copy size={13} />
                                  <span>Sao chép</span>
                                </>
                              )}
                            </button>

                            {/* Nút đọc bằng giọng nói */}
                            <button
                              onClick={() => handleToggleSpeech(msg.content, index)}
                              className={`ai-action-btn ${isSpeaking ? 'active' : ''}`}
                              title={isSpeaking ? 'Dừng đọc' : 'Đọc câu trả lời'}
                            >
                              {isSpeaking ? (
                                <>
                                  <VolumeX size={13} color="#38bdf8" />
                                  <span style={{ color: '#38bdf8' }}>Dừng đọc</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 size={13} />
                                  <span>Đọc to</span>
                                </>
                              )}
                            </button>

                            {/* Nút thích / không thích */}
                            <button
                              onClick={() => handleFeedback(index, 'like')}
                              className={`ai-action-btn ${currentFeedback === 'like' ? 'active' : ''}`}
                              title="Câu trả lời hữu ích"
                            >
                              <ThumbsUp size={13} color={currentFeedback === 'like' ? '#34d399' : undefined} />
                            </button>
                            <button
                              onClick={() => handleFeedback(index, 'dislike')}
                              className={`ai-action-btn ${currentFeedback === 'dislike' ? 'active' : ''}`}
                              title="Chưa hài lòng"
                            >
                              <ThumbsDown size={13} color={currentFeedback === 'dislike' ? '#ef4444' : undefined} />
                            </button>

                            {/* Nút hỏi lại */}
                            <button
                              onClick={() => handleRegenerate(index)}
                              className="ai-action-btn"
                              title="Thử tạo lại câu trả lời này"
                            >
                              <RotateCcw size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Hiệu ứng đang chờ Gemini AI suy nghĩ */}
          {loading && (
            <div className="message-item assistant animate-fade-in">
              <div className="message-avatar ai-avatar">
                <Bot size={18} />
              </div>
              <div className="message-bubble" style={{ padding: '12px 16px' }}>
                <div className="thinking-box" style={{ padding: 0 }}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <span className="pulse-dot" />
                    <span className="pulse-dot" />
                    <span className="pulse-dot" />
                  </div>
                  <span style={{ color: '#38bdf8', fontSize: '13px', fontWeight: 500 }}>
                    Gemini AI đang phân tích dữ liệu thị trường BĐS Hà Nội...
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Nút nổi cuộn nhanh xuống tin nhắn mới nhất khi đang xem lại lịch sử */}
        {showScrollBottom && (
          <button
            onClick={() => scrollToBottom(true)}
            className="scroll-bottom-btn"
            title="Cuộn xuống tin nhắn mới nhất"
          >
            <ChevronDown size={16} />
            <span>Xuống dưới cùng</span>
          </button>
        )}

        {/* Khung nhập liệu và các Prompt Chips */}
        <div className="chat-input-container">
          {/* Hàng gợi ý chủ đề */}
          <div className="prompt-chips-row">
            {CATEGORY_PROMPTS.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <button
                  key={idx}
                  className="chip-btn"
                  onClick={() => handleSend(item.prompt)}
                  disabled={loading}
                >
                  <IconComp size={13} style={{ marginRight: '5px', display: 'inline', color: '#38bdf8' }} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Ô nhập tin nhắn */}
          <div className="chat-input-box">
            <input
              type="text"
              className="chat-input-field"
              placeholder="Hỏi Gemini AI về khu vực, mức giá, hợp đồng phòng trọ/nhà ở Hà Nội (Enter để gửi)..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              onClick={() => handleSend()}
              className="btn btn-primary btn-sm"
              disabled={loading || !inputValue.trim()}
              style={{ padding: '8px 14px' }}
              title="Gửi tin nhắn"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
