import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, ArrowUpRight } from 'lucide-react';
import { useSendSupportMessage } from '@workspace/api-client-react';
import MobileLayout from '@/components/MobileLayout';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const INITIAL_MESSAGE: Message = {
  role: 'assistant',
  content: 'Hi there! 👋\nThanks for reaching out to SPCX Support.\nHow can we assist you today?',
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

const QUICK_ACTIONS = [
  { label: 'Account', message: 'I have a question about my SPCX account.' },
  { label: 'Orders', message: 'I need help understanding my order status.' },
  { label: 'Payments', message: 'I have a question about a deposit or payment.' },
];

function AgentAvatar() {
  return (
    <div className="w-8 h-8 rounded-full bg-zinc-700 border-2 border-zinc-600 flex items-center justify-center shrink-0 text-xs font-bold text-white/60">
      AI
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2">
      <AgentAvatar />
      <div className="bg-zinc-800 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '150ms' }} />
        <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '300ms' }} />
      </div>
    </div>
  );
}

export default function Support() {
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const sendMessage = useSendSupportMessage();

  const now = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sendMessage.isPending) return;

    const userMsg: Message = { role: 'user', content: trimmed, timestamp: now() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');

    // Build the history for the API (exclude initial greeting from payload)
    const history = updatedMessages
      .filter((m) => !(m === INITIAL_MESSAGE))
      .map((m) => ({ role: m.role, content: m.content }));

    sendMessage.mutate(
      { data: { messages: history } },
      {
        onSuccess: (data) => {
          setMessages((prev) => [
            ...prev,
            { role: 'assistant', content: data.reply, timestamp: now() },
          ]);
        },
        onError: () => {
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content:
                'Sorry, I lost the connection. Please try again or email ir@spcxipo.live.',
              timestamp: now(),
            },
          ]);
        },
      }
    );
  };

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendMessage.isPending]);

  return (
    <MobileLayout showBg={false} notificationCount={2}>
      {/* Agent header */}
      <div className="flex flex-col items-center pt-8 pb-6 px-4 border-b border-white/8 bg-zinc-950">
        <div className="relative mb-3">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-zinc-600 to-zinc-800 border-2 border-zinc-600 flex items-center justify-center">
            <span className="text-2xl">🤖</span>
          </div>
          <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-emerald-500 border-2 border-zinc-950 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white" />
          </div>
        </div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-lg font-bold">Live Support</h1>
          <span className="flex items-center gap-1 text-[10px] font-semibold text-emerald-400 border border-emerald-400/40 bg-emerald-400/10 px-2 py-0.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            ONLINE
          </span>
        </div>
        <p className="text-xs text-white/40 text-center max-w-xs">
          We're here to help with your SPCX account and investments.
        </p>
      </div>

      {/* Messages */}
      <div className="flex flex-col flex-1 bg-black min-h-[calc(100dvh-14rem)]">
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-4">
          {/* TODAY label */}
          <div className="text-center">
            <span className="text-[10px] font-semibold tracking-widest text-white/25 uppercase">Today</span>
          </div>

          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex items-end gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && <AgentAvatar />}
              <div
                className={`max-w-[78%] ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white rounded-2xl rounded-br-sm'
                    : 'bg-zinc-800 text-white rounded-2xl rounded-bl-sm'
                } px-4 py-3 text-sm leading-relaxed`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>
                <p className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-white/60' : 'text-white/35'}`}>
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {sendMessage.isPending && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Escalation note */}
        <div className="px-4 pb-2">
          <a
            href="mailto:ir@spcxipo.live"
            className="inline-flex items-center gap-1 text-[10px] text-white/25 hover:text-white/50 transition-colors"
          >
            Escalate to human agent <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>

        {/* Quick actions */}
        <div className="px-4 py-2 flex gap-2 overflow-x-auto border-t border-white/8 bg-zinc-950/80">
          {QUICK_ACTIONS.map(({ label, message }) => (
            <button
              key={label}
              onClick={() => send(message)}
              disabled={sendMessage.isPending}
              className="flex items-center gap-1.5 px-3 py-2 border border-white/15 text-white/60 text-xs font-medium rounded-full whitespace-nowrap hover:border-white/30 hover:text-white/90 transition-colors disabled:opacity-40"
            >
              {label === 'Account' && <span>👤</span>}
              {label === 'Orders' && <span>📋</span>}
              {label === 'Payments' && <span>💳</span>}
              {label}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-white/8 bg-zinc-950 flex items-center gap-3">
          <button className="text-white/30 hover:text-white/60 transition-colors">
            <Paperclip className="w-5 h-5" />
          </button>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && send(input)}
            placeholder="Type your message..."
            disabled={sendMessage.isPending}
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/25 focus:outline-none disabled:opacity-60"
          />
          <button
            onClick={() => send(input)}
            disabled={!input.trim() || sendMessage.isPending}
            className="w-9 h-9 rounded-full bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 flex items-center justify-center transition-colors shrink-0"
          >
            {sendMessage.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
      </div>
    </MobileLayout>
  );
}
