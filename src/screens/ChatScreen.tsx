import React, { useState } from 'react';
import { ChatMessage } from '../types';

const ChatScreen: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'bot', text: 'Hello, how can I assist you today?' },
  ]);
  const [inputText, setInputText] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: trimmed,
    };

    const replyMsg: ChatMessage = {
      id: String(Date.now() + 1),
      sender: 'bot',
      text: 'Thank you for sharing your symptoms or question. For general wellness, stay hydrated and monitor how you feel. If symptoms are severe or urgent, please consult a licensed clinician or use the Emergency screen.',
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInputText('');
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F5F5F5] p-5">
      <h2 className="mb-4 text-2xl font-bold text-[#2260FF]">Chat with Dr. GPT</h2>

      <div className="flex-1 space-y-2.5 overflow-y-auto mb-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[80%] rounded-[15px] px-3.5 py-2.5 text-sm ${
              msg.sender === 'bot'
                ? 'bg-[#2260FF] text-white self-start'
                : 'bg-white text-gray-900 ml-auto border border-gray-200'
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <form onSubmit={handleSend} className="flex flex-col gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type your message"
          className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2260FF]"
        />
        <button
          type="submit"
          className="w-full rounded-lg bg-[#2260FF] py-2.5 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
};

export default ChatScreen;
