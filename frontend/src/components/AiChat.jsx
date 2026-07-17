import React, { useState, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { MessageCircle, X, Send, Loader, RefreshCw, Bot, User, Sparkles } from 'lucide-react';

const SESSION_KEY = 'sgts_chat_session';

export default function AiChat() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Bonjour ! 👋 Je suis l\'assistant SGTS. Je peux vous aider à trouver des produits, vérifier les disponibilités et les prix. Comment puis-je vous aider ?',
      time: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
    const id = 'chat_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    sessionStorage.setItem(SESSION_KEY, id);
    return id;
  });

  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const sendMessage = useCallback(async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: 'user', text, time: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chat', {
        message: text,
        sessionId
      });
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: res.data.reply,
        time: new Date()
      }]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        text: '⚠️ Désolé, je rencontre une erreur. Veuillez réessayer dans un instant.',
        time: new Date(),
        isError: true
      }]);
    } finally {
      setLoading(false);
    }
  }, [input, loading, sessionId]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = async () => {
    try {
      await axios.post('http://localhost:5000/api/chat/clear', { sessionId });
    } catch {}
    setMessages([{
      role: 'assistant',
      text: 'Conversation réinitialisée. 👋 Comment puis-je vous aider ?',
      time: new Date()
    }]);
  };

  const formatTime = (d) => d.toLocaleTimeString('fr-TN', { hour: '2-digit', minute: '2-digit' });

  const quickQuestions = [
    '📦 Quels produits sont disponibles ?',
    '💰 Quels sont les prix ?',
    '🔴 Y a-t-il des ruptures de stock ?',
    '🏷️ Quelles catégories avez-vous ?'
  ];

  return (
    <>
      {/* ── Floating button ── */}
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          position: 'fixed', bottom: '28px', right: '28px', zIndex: 900,
          width: '58px', height: '58px', borderRadius: '50%', border: 'none',
          background: open
            ? 'linear-gradient(135deg, #ef4444, #dc2626)'
            : 'linear-gradient(135deg, #1d3557, #2563eb)',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 8px 28px rgba(37,99,235,0.45)',
          transition: 'all 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          transform: open ? 'rotate(0deg)' : 'scale(1)',
        }}
        title="Assistant SGTS"
      >
        {open ? <X size={22} /> : <MessageCircle size={24} />}
        {/* Pulse ring when closed */}
        {!open && (
          <span style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '2px solid rgba(37,99,235,0.4)',
            animation: 'chatPulse 2s ease-out infinite'
          }} />
        )}
      </button>

      {/* ── Chat Panel ── */}
      {open && (
        <div style={{
          position: 'fixed', bottom: '100px', right: '28px', zIndex: 900,
          width: '380px', height: '560px', maxHeight: '80vh',
          background: '#fff', borderRadius: '20px',
          boxShadow: '0 24px 80px rgba(15,23,42,0.2), 0 8px 32px rgba(15,23,42,0.12)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
          animation: 'chatSlideUp 0.3s cubic-bezier(0.34,1.56,0.64,1)',
          border: '1px solid #e2e8f0'
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #1d3557 0%, #1e4a7a 100%)',
            padding: '16px 18px', display: 'flex', alignItems: 'center', gap: '12px'
          }}>
            <div style={{
              width: '40px', height: '40px', borderRadius: '12px',
              background: 'rgba(255,255,255,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              <Sparkles size={18} color="#fff" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ color: '#fff', fontWeight: '800', fontSize: '14px' }}>Assistant SGTS</div>
              <div style={{ fontSize: '11px', color: '#93c5fd', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                Propulsé par Gemini AI
              </div>
            </div>
            <button onClick={clearChat} title="Nouvelle conversation" style={{
              background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
              borderRadius: '8px', padding: '6px', cursor: 'pointer'
            }}>
              <RefreshCw size={14} />
            </button>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ display: 'flex', gap: '8px', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', alignItems: 'flex-end' }}>
                {/* Avatar */}
                <div style={{
                  width: '28px', height: '28px', borderRadius: '8px', flexShrink: 0,
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                    : 'linear-gradient(135deg, #1d3557, #2563eb)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {msg.role === 'user'
                    ? <User size={14} color="#fff" />
                    : <Bot size={14} color="#fff" />
                  }
                </div>

                {/* Bubble */}
                <div style={{ maxWidth: '78%' }}>
                  <div style={{
                    padding: '10px 14px', borderRadius: msg.role === 'user' ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                    background: msg.role === 'user'
                      ? 'linear-gradient(135deg, #2563eb, #1d4ed8)'
                      : msg.isError ? '#fee2e2' : '#f8fafc',
                    color: msg.role === 'user' ? '#fff' : msg.isError ? '#991b1b' : '#1e293b',
                    fontSize: '13px', lineHeight: '1.6',
                    border: msg.role === 'assistant' && !msg.isError ? '1px solid #f1f5f9' : 'none',
                    boxShadow: '0 2px 8px rgba(15,23,42,0.06)',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {msg.text}
                  </div>
                  <div style={{
                    fontSize: '10px', color: '#94a3b8', marginTop: '3px',
                    textAlign: msg.role === 'user' ? 'right' : 'left'
                  }}>
                    {formatTime(msg.time)}
                  </div>
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {loading && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                <div style={{
                  width: '28px', height: '28px', borderRadius: '8px',
                  background: 'linear-gradient(135deg, #1d3557, #2563eb)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <Bot size={14} color="#fff" />
                </div>
                <div style={{
                  background: '#f8fafc', border: '1px solid #f1f5f9', borderRadius: '4px 16px 16px 16px',
                  padding: '12px 16px', display: 'flex', gap: '4px', alignItems: 'center'
                }}>
                  {[0, 0.15, 0.3].map((delay, i) => (
                    <span key={i} style={{
                      width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8',
                      animation: `typingDot 1.2s ease-in-out ${delay}s infinite`
                    }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick questions (only when no user messages) */}
          {messages.length === 1 && (
            <div style={{ padding: '0 12px 10px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
              {quickQuestions.map((q, i) => (
                <button key={i} onClick={() => { setInput(q.replace(/^[^a-zA-ZÀ-ÿ0-9]*/, '')); }}
                  style={{
                    background: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8',
                    padding: '5px 10px', borderRadius: '9999px', fontSize: '11px', fontWeight: '600',
                    cursor: 'pointer', whiteSpace: 'nowrap'
                  }}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: '12px 14px', borderTop: '1px solid #f1f5f9', background: '#fafafa', display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Posez votre question..."
              rows={1}
              disabled={loading}
              style={{
                flex: 1, resize: 'none', border: '1px solid #e2e8f0', borderRadius: '12px',
                padding: '10px 14px', fontSize: '13px', fontFamily: 'inherit',
                outline: 'none', background: '#fff', color: '#1e293b',
                maxHeight: '100px', overflowY: 'auto', lineHeight: '1.5'
              }}
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              style={{
                width: '40px', height: '40px', borderRadius: '12px', border: 'none',
                background: input.trim() && !loading
                  ? 'linear-gradient(135deg, #1d3557, #2563eb)'
                  : '#f1f5f9',
                color: input.trim() && !loading ? '#fff' : '#94a3b8',
                cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'all 0.2s'
              }}
            >
              {loading ? <Loader size={15} style={{ animation: 'spin 0.8s linear infinite' }} /> : <Send size={15} />}
            </button>
          </div>
        </div>
      )}

      <style>{`
        @keyframes chatPulse {
          0% { transform: scale(1); opacity: 0.7; }
          100% { transform: scale(1.6); opacity: 0; }
        }
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30% { transform: translateY(-5px); opacity: 1; }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </>
  );
}
