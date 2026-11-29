import React, { useEffect, useRef, useState } from 'react';
import { Send, ShieldAlert, Stethoscope } from 'lucide-react';
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { ChatMessage } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

const DEFAULT_BOT_MESSAGE: ChatMessage = {
  id: 'welcome_msg',
  sender: 'bot',
  text: 'Hello, how can I assist you today?',
};

const QUICK_PROMPTS = [
  'What helps with mild seasonal allergies?',
  'How much water should I drink daily?',
  'How should I prepare for a blood test?',
  'Tips to improve sleep quality',
];

const ChatScreen: React.FC = () => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);

  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_BOT_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!useFirestore || !user) return;
    const chatsPath = `users/${user.uid}/chats`;
    const q = query(
      collection(db, 'users', user.uid, 'chats'),
      where('ownerId', '==', user.uid),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          setMessages([DEFAULT_BOT_MESSAGE]);
          return;
        }
        const docs: ChatMessage[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            sender: data.sender === 'user' ? 'user' : 'bot',
            text: String(data.text || ''),
          };
        });
        setMessages(docs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, chatsPath);
      }
    );

    return () => unsubscribe();
  }, [useFirestore, user]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const submitMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 2000);
    if (!trimmed) return;

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `msg_u_${now}`,
      sender: 'user',
      text: trimmed,
    };

    const replyMsg: ChatMessage = {
      id: `msg_b_${now + 1}`,
      sender: 'bot',
      text: 'Thank you for sharing your symptoms or question. For general wellness, stay hydrated and monitor how you feel. If symptoms are severe or urgent, please consult a licensed clinician or use the Emergency screen.',
    };

    setInputText('');

    if (useFirestore && user) {
      const userPath = `users/${user.uid}/chats/${userMsg.id}`;
      try {
        await ensureUserProfile(user);
        await setDoc(doc(db, 'users', user.uid, 'chats', userMsg.id), {
          ownerId: user.uid,
          sender: 'user',
          text: userMsg.text,
          createdAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', user.uid, 'chats', replyMsg.id), {
          ownerId: user.uid,
          sender: 'bot',
          text: replyMsg.text,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, userPath);
      }
      return;
    }

    setMessages((prev) => [...prev, userMsg, replyMsg]);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage(inputText);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left Guidance Panel */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Dr. GPT Consultation
              </h2>
              <p className="text-xs text-slate-500">
                {useFirestore ? 'Synced to your profile' : 'Session chat'}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 mb-4">
            Ask general wellness, preparation, or symptom-tracking questions. Choose a topic below
            or type your own question.
          </p>

          <div className="space-y-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => submitMessage(prompt)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F6F8FB] px-3.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-[#2260FF]/40 hover:bg-[#EFF4FF] hover:text-[#2260FF] cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
          <div className="flex items-center gap-2 font-semibold mb-1">
            <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
            <span>Medical Guidance Notice</span>
          </div>
          Information provided here supports general wellness only and does not replace an
          in-person clinical diagnosis.
        </div>
      </aside>

      {/* Conversation Workspace */}
      <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden min-h-[520px] max-h-[75vh]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
              >
                <span className="mb-1 px-1 text-[11px] font-medium text-slate-400">
                  {isBot ? 'Dr. GPT' : 'You'}
                </span>
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isBot
                      ? 'bg-[#F1F5F9] text-slate-900 rounded-tl-sm'
                      : 'bg-[#2260FF] text-white rounded-tr-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 border-t border-slate-200/80 bg-white p-3.5 sm:px-5"
        >
          <input
            type="text"
            maxLength={2000}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe your symptoms or ask a question..."
            aria-label="Consultation message"
            className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-[#F6F8FB] px-4 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF] focus:bg-white"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </section>
    </div>
  );
};

export default ChatScreen;
