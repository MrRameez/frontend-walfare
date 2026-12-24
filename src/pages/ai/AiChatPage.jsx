import { useEffect, useRef, useState } from 'react';
import { Send, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { aiService } from '../../services/appServices.js';
import { getErrorMessage } from '../../utils/formatters.js';

const SUGGESTIONS = [
  'What food donations are available right now?',
  'Which food categories can donors list?',
  'How do NGOs request and review a completed pickup?',
];

export default function AiChatPage() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am the FoodBridge AI Assistant. Ask me about currently available food donations, supported food categories, or how donor and receiver workflows operate.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const text = String(textToSend ?? input).trim();
    if (!text || loading) return;

    setError('');
    const historyPayload = messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const nextMessages = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);

    try {
      const data = await aiService.sendChat({
        message: text,
        history: historyPayload,
      });
      const reply = data?.reply || data?.message || '';
      if (!reply) throw new Error('Empty response received from AI assistant.');
      setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to reach AI assistant.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  const clearChat = () => {
    setError('');
    setMessages([
      {
        role: 'assistant',
        content: 'Conversation cleared. How can I help you with FoodBridge AI today?',
      },
    ]);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 flex flex-col min-h-[75vh]">
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            AI assistant
          </h1>
          <p className="mt-1 text-sm text-[#4B5563]">
            Get quick answers about available donations, categories, and platform workflows.
          </p>
        </div>
        <button
          type="button"
          onClick={clearChat}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#4B5563] bg-white border border-[#D4DDD8] hover:text-[#1F2937] rounded-lg whitespace-nowrap shrink-0"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear chat
        </button>
      </div>

      <div className="flex-1 flex flex-col bg-white rounded-xl border border-[#E2E8E4] overflow-hidden min-h-[460px]">
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-[#166534] text-white'
                    : 'bg-[#F4F7F5] text-[#1F2937] border border-[#E2E8E4]'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl px-4 py-3 bg-[#F4F7F5] border border-[#E2E8E4] text-sm text-[#6B7280]">
                Thinking...
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        <div className="px-4 py-3 border-t border-[#EEF2EF] bg-[#FAFCFB]">
          <div className="flex flex-wrap gap-2 mb-3">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={loading}
                onClick={() => sendMessage(s)}
                className="text-xs px-3 py-1.5 rounded-lg bg-white border border-[#D4DDD8] text-[#4B5563] hover:border-[#166534] hover:text-[#166534] transition-colors disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2.5">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about available donations, categories, or pickup steps..."
              disabled={loading}
              className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
