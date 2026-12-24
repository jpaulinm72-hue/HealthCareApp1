import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Calendar,
  MapPin,
  Pill,
  Send,
  ShieldAlert,
  Stethoscope,
} from 'lucide-react';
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
import { ChatMessage, ConsultSuggestedAction, ScreenName } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { useCareData } from '../context/CareDataContext';
import { db, handleFirestoreError, OperationType } from '../firebase';

interface ChatScreenProps {
  onNavigate?: (screen: ScreenName) => void;
}

const DEFAULT_BOT_MESSAGE: ChatMessage = {
  id: 'welcome_msg',
  sender: 'bot',
  text: 'Hello, I am Kimia Health. I can review your synced allergies, medications, prescriptions, lab results, and saved hospitals to give tailored wellness guidance. How can I help you today?',
  urgency: 'routine',
  suggestedAction: 'none',
};

const QUICK_PROMPTS = [
  'What helps with mild seasonal allergies?',
  'Check if my prescriptions need anything before my visit',
  'Where should I go for urgent care nearby?',
  'How should I prepare for a blood panel?',
];

const GUEST_CHATS_KEY = 'drgpt_consult_messages';

const ACTION_CONFIG: Record<
  Exclude<ConsultSuggestedAction, 'none'>,
  { label: string; screen: ScreenName; icon: React.ComponentType<{ className?: string }> }
> = {
  find_hospital: {
    label: 'Open Nearby Hospitals Map',
    screen: 'NearbyHospitalsScreen',
    icon: MapPin,
  },
  book_appointment: {
    label: 'Schedule Appointment',
    screen: 'AppointmentsScreen',
    icon: Calendar,
  },
  prescriptions: {
    label: 'Review Prescriptions',
    screen: 'PrescriptionsScreen',
    icon: Pill,
  },
  lab_results: {
    label: 'View Lab Results',
    screen: 'LabResultsScreen',
    icon: Activity,
  },
  emergency: {
    label: 'Emergency Help (112)',
    screen: 'EmergencyScreen',
    icon: AlertTriangle,
  },
};

const ChatScreen: React.FC<ChatScreenProps> = ({ onNavigate }) => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const {
    appointments,
    savedHospitals,
    prescriptions,
    intakeSummary,
    buildPatientConsultContext,
  } = useCareData();

  const useFirestore = Boolean(authReady && user && user.emailVerified);

  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_CHATS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [DEFAULT_BOT_MESSAGE];
  });
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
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
            urgency:
              data.urgency === 'urgent' || data.urgency === 'soon' ? data.urgency : 'routine',
            suggestedAction: (data.suggestedAction as ConsultSuggestedAction) || 'none',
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
    if (useFirestore) return;
    try {
      localStorage.setItem(GUEST_CHATS_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore
    }
  }, [messages, useFirestore]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const submitMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 2000);
    if (!trimmed || sending) return;

    const now = Date.now();
    const userMsg: ChatMessage = {
      id: `msg_u_${now}`,
      sender: 'user',
      text: trimmed,
    };

    setInputText('');
    setErrorMsg('');
    setSending(true);

    const historyPayload = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome_msg')
      .map((m) => ({ sender: m.sender, text: m.text }));

    if (!useFirestore) {
      setMessages((prev) => [...prev, userMsg]);
    } else if (user) {
      const userPath = `users/${user.uid}/chats/${userMsg.id}`;
      try {
        await ensureUserProfile(user);
        await setDoc(doc(db, 'users', user.uid, 'chats', userMsg.id), {
          ownerId: user.uid,
          sender: 'user',
          text: userMsg.text,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        setSending(false);
        handleFirestoreError(err, OperationType.CREATE, userPath);
        return;
      }
    }

    try {
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: historyPayload,
          patientContext: buildPatientConsultContext(),
        }),
      });

      const data = (await res.json()) as {
        reply?: string;
        urgency?: 'routine' | 'soon' | 'urgent';
        suggestedAction?: ConsultSuggestedAction;
        error?: string;
      };

      if (!res.ok || !data.reply) {
        setErrorMsg(
          data.error || 'Kimia Health is temporarily unavailable. Please try again in a moment.'
        );
        return;
      }

      const botMsg: ChatMessage = {
        id: `msg_b_${Date.now()}`,
        sender: 'bot',
        text: data.reply.slice(0, 2000),
        urgency: data.urgency || 'routine',
        suggestedAction: data.suggestedAction || 'none',
      };

      if (useFirestore && user) {
        const botPath = `users/${user.uid}/chats/${botMsg.id}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'chats', botMsg.id), {
            ownerId: user.uid,
            sender: 'bot',
            text: botMsg.text,
            urgency: botMsg.urgency,
            suggestedAction: botMsg.suggestedAction,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, botPath);
        }
      } else {
        setMessages((prev) => [...prev, botMsg]);
      }
    } catch {
      setErrorMsg('Unable to reach consultation server. Please check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage(inputText);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left Guidance + Live Patient Context Panel */}
      <aside className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5">
          <div className="flex items-center gap-3 mb-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
              <Stethoscope className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Kimia Health Consultation
              </h2>
              <p className="text-xs text-slate-500">
                {useFirestore ? 'Synced with Firebase records' : 'Synced with session records'}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-slate-600 mb-3">
            Responses adapt automatically to your portal records, active medications, and saved
            hospitals.
          </p>

          <dl className="mb-4 divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-[#F6F8FB] text-xs">
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-slate-500">Allergies</dt>
              <dd className="font-medium text-slate-800 truncate max-w-[160px]">
                {intakeSummary?.allergies || 'None recorded'}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-slate-500">Active Rx</dt>
              <dd className="font-mono font-medium text-slate-800 tabular-nums">
                {prescriptions.length}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-slate-500">Appointments</dt>
              <dd className="font-mono font-medium text-slate-800 tabular-nums">
                {appointments.length}
              </dd>
            </div>
            <div className="flex items-center justify-between px-3 py-2">
              <dt className="text-slate-500">Saved Hospitals</dt>
              <dd className="font-mono font-medium text-slate-800 tabular-nums">
                {savedHospitals.length}
              </dd>
            </div>
          </dl>

          <div className="space-y-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={sending}
                onClick={() => submitMessage(prompt)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 bg-[#F6F8FB] px-3.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:border-[#2260FF]/40 hover:bg-[#EFF4FF] hover:text-[#2260FF] disabled:opacity-60 cursor-pointer"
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
          Information provided here supports wellness navigation and does not replace an in-person
          clinical diagnosis. Call <span className="font-mono font-semibold">112</span> in an
          emergency.
        </div>
      </aside>

      {/* Conversation Workspace */}
      <section className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden min-h-[520px] max-h-[75vh]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            const actionCfg =
              isBot && msg.suggestedAction && msg.suggestedAction !== 'none'
                ? ACTION_CONFIG[msg.suggestedAction]
                : null;
            const ActionIcon = actionCfg?.icon;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}
              >
                <span className="mb-1 px-1 text-[11px] font-medium text-slate-400">
                  {isBot ? 'Kimia Health' : 'You'}
                  {isBot && msg.urgency === 'urgent' && (
                    <span className="ml-2 font-semibold text-red-600">· Urgent Care Advised</span>
                  )}
                </span>
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    isBot
                      ? msg.urgency === 'urgent'
                        ? 'border border-red-200 bg-red-50 text-slate-900 rounded-tl-sm'
                        : 'bg-[#F1F5F9] text-slate-900 rounded-tl-sm'
                      : 'bg-[#2260FF] text-white rounded-tr-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {actionCfg && ActionIcon && onNavigate && (
                  <button
                    type="button"
                    onClick={() => onNavigate(actionCfg.screen)}
                    className={`mt-2 inline-flex min-h-[38px] items-center gap-2 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      msg.suggestedAction === 'emergency'
                        ? 'border-red-300 bg-red-600 text-white hover:bg-red-700'
                        : 'border-[#2260FF]/30 bg-[#EFF4FF] text-[#2260FF] hover:bg-[#2260FF] hover:text-white'
                    }`}
                  >
                    <ActionIcon className="h-3.5 w-3.5" />
                    <span>{actionCfg.label}</span>
                  </button>
                )}
              </div>
            );
          })}

          {sending && (
            <div className="flex flex-col items-start">
              <span className="mb-1 px-1 text-[11px] font-medium text-slate-400">Kimia Health</span>
              <div className="rounded-2xl rounded-tl-sm bg-[#F1F5F9] px-4 py-3 text-sm text-slate-500">
                Reviewing your health context and preparing guidance...
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 border-t border-slate-200/80 bg-white p-3.5 sm:px-5"
        >
          <input
            type="text"
            maxLength={2000}
            disabled={sending}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe your symptoms or ask a health question..."
            aria-label="Consultation message"
            className="min-h-[44px] flex-1 rounded-xl border border-slate-300 bg-[#F6F8FB] px-4 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF] focus:bg-white disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={sending || !inputText.trim()}
            aria-label="Send message"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{sending ? 'Sending...' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};

export default ChatScreen;
