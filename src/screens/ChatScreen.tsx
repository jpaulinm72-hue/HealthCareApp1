import React, { useEffect, useState } from 'react';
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

const ChatScreen: React.FC = () => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);

  const [messages, setMessages] = useState<ChatMessage[]>([DEFAULT_BOT_MESSAGE]);
  const [inputText, setInputText] = useState('');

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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputText.trim().slice(0, 2000);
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
          maxLength={2000}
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
