import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Lock,
  MessageSquare,
  Users,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import chatService from '../services/chatService';

export default function TeamChatPanel({ projectId, project }) {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // 1. Initial REST fetch for message history
  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        setLoading(true);
        setAccessDenied(false);
        const res = await chatService.getMessages(projectId);
        if (isMounted && res.success) {
          setMessages(res.messages || []);
        }
      } catch (err) {
        if (err.response?.status === 403) {
          setAccessDenied(true);
        } else {
          setError(err.response?.data?.message || err.message || 'Failed to load chat history');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (projectId) {
      loadHistory();
    }

    return () => {
      isMounted = false;
    };
  }, [projectId]);

  // 2. Setup Socket.IO connection and room subscriptions
  useEffect(() => {
    if (!projectId || !token) return;

    const socket = chatService.createSocketConnection(token);
    socketRef.current = socket;

    socket.on('connect', () => {
      // Join the private project room
      socket.emit('join_project_chat', { projectId });
    });

    socket.on('chat_error', (data) => {
      console.warn('[Socket Chat Error]', data);
      if (data.message && data.message.includes('Access denied')) {
        setAccessDenied(true);
      } else {
        setError(data.message);
      }
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => {
        // Prevent duplicate messages if already appended
        if (prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
      scrollToBottom();
    });

    socket.on('user_typing', ({ userId, name }) => {
      if (userId === user?._id) return;
      setTypingUsers((prev) => ({ ...prev, [userId]: name }));
    });

    socket.on('user_stop_typing', ({ userId }) => {
      setTypingUsers((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
    });

    return () => {
      socket.emit('leave_project_chat', { projectId });
      socket.disconnect();
    };
  }, [projectId, token, user?._id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    if (socketRef.current) {
      socketRef.current.emit('typing', { projectId });

      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socketRef.current?.emit('stop_typing', { projectId });
      }, 1500);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || sending) return;

    setSending(true);
    setError('');

    // Emit via Socket.IO
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('send_message', {
        projectId,
        content: trimmed,
      });
      setInputText('');
      setSending(false);
      socketRef.current.emit('stop_typing', { projectId });
    } else {
      // Fallback via REST
      try {
        const res = await chatService.sendMessageRest(projectId, trimmed);
        if (res.success) {
          setMessages((prev) => [...prev, res.chatMessage]);
          setInputText('');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to send message');
      } finally {
        setSending(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="py-14 flex flex-col items-center justify-center text-slate-500">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mb-3" />
        <span className="text-xs font-semibold">Connecting to private team chat room...</span>
      </div>
    );
  }

  if (accessDenied) {
    return (
      <div className="py-12 px-6 text-center bg-slate-50 border border-slate-200 rounded-2xl">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
          <Lock className="w-6 h-6" />
        </div>
        <h4 className="text-base font-extrabold text-slate-900">Private Team Room</h4>
        <p className="text-xs text-slate-600 max-w-md mx-auto mt-1 leading-relaxed">
          Access to this chat is restricted. Only accepted team members and the project leader have
          permission to read and send messages in this project channel.
        </p>
      </div>
    );
  }

  const typingNames = Object.values(typingUsers);

  return (
    <div className="flex flex-col h-[500px] bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
      {/* Chat Room Subheader */}
      <div className="p-3.5 bg-white border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Team Collaboration Chat</h4>
            <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              Live & Encrypted Channel
            </span>
          </div>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/70">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-6">
            <MessageSquare className="w-10 h-10 mb-2 stroke-1" />
            <p className="text-xs font-semibold text-slate-600">No messages yet in this team chat</p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Coordinate tasks, share updates, and brainstorm with your teammates!
            </p>
          </div>
        ) : (
          messages.map((m) => {
            const sender = m.sender || {};
            const isMe = user?._id === sender._id;
            const timeStr = new Date(m.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={m._id}
                className={`flex items-end gap-2 ${isMe ? 'justify-end' : 'justify-start'}`}
              >
                {!isMe && (
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-[11px] flex items-center justify-center shrink-0">
                    {sender.name ? sender.name.charAt(0) : '?'}
                  </div>
                )}

                <div
                  className={`max-w-[78%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 text-xs shadow-2xs ${
                    isMe
                      ? 'bg-indigo-600 text-white rounded-br-xs'
                      : 'bg-white text-slate-800 border border-slate-200/90 rounded-bl-xs'
                  }`}
                >
                  {!isMe && (
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-[11px] text-slate-900">{sender.name}</span>
                      {sender.role && (
                        <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-medium">
                          {sender.role}
                        </span>
                      )}
                    </div>
                  )}

                  <p className="whitespace-pre-wrap leading-relaxed break-words">{m.content}</p>

                  <div
                    className={`text-[9px] mt-1 text-right ${
                      isMe ? 'text-indigo-200' : 'text-slate-400'
                    }`}
                  >
                    {timeStr}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Typing Indicator */}
      {typingNames.length > 0 && (
        <div className="px-4 py-1 text-[11px] text-slate-500 italic bg-slate-50">
          {typingNames.join(', ')} {typingNames.length === 1 ? 'is' : 'are'} typing...
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="px-4 py-1.5 bg-rose-50 text-[11px] text-rose-600 font-medium border-t border-rose-100 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Message Input Box */}
      <form
        onSubmit={handleSendMessage}
        className="p-3 bg-white border-t border-slate-200 flex items-center gap-2"
      >
        <input
          type="text"
          placeholder="Type message to team... (Press Enter to send)"
          value={inputText}
          onChange={handleInputChange}
          className="flex-1 px-3.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all font-normal"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || sending}
          className="p-2.5 bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-indigo-300 rounded-xl transition-colors cursor-pointer shrink-0"
          title="Send message"
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </button>
      </form>
    </div>
  );
}
