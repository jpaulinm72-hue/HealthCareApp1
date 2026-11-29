import React, { useState } from 'react';
import { BellRing, CheckCheck } from 'lucide-react';

const INITIAL_NOTIFICATIONS = [
  {
    id: '1',
    title: 'Appointment Reminder',
    category: 'Visits',
    time: 'Tomorrow · 10:00 AM',
    description: 'You have an upcoming appointment with Dr. John Smith.',
    read: false,
  },
  {
    id: '2',
    title: 'Lab Results Ready',
    category: 'Diagnostics',
    time: '2 hours ago',
    description: 'Your recent lab results are available for viewing.',
    read: false,
  },
  {
    id: '3',
    title: 'Daily Hydration Tip',
    category: 'Wellness',
    time: 'Yesterday',
    description: 'Drink at least 8 glasses of water today for steady hydration.',
    read: true,
  },
  {
    id: '4',
    title: 'Insurance Policy Verified',
    category: 'Coverage',
    time: '3 days ago',
    description: 'Your HealthSecure insurance details are up to date.',
    read: true,
  },
];

const NotificationScreen: React.FC = () => {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = items.filter((i) => !i.read).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, read: true })));
  };

  const toggleRead = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: !item.read } : item))
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{unreadCount}</span> unread updates
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors self-start sm:self-auto cursor-pointer"
          >
            <CheckCheck className="h-4 w-4" />
            <span>Mark all as read</span>
          </button>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => toggleRead(item.id)}
            className={`flex w-full items-start justify-between gap-4 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-slate-50 cursor-pointer ${
              item.read ? 'bg-white' : 'bg-[#FAFBFD]'
            }`}
          >
            <div className="flex items-start gap-3.5 min-w-0">
              <span
                className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  item.read ? 'bg-slate-100 text-slate-400' : 'bg-[#EFF4FF] text-[#2260FF]'
                }`}
              >
                <BellRing className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs text-slate-500">
                  <span>{item.category}</span>
                  <span aria-hidden="true"> · </span>
                  <span className="font-mono tabular-nums">{item.time}</span>
                  {!item.read && (
                    <>
                      <span aria-hidden="true"> · </span>
                      <span className="font-semibold text-[#2260FF]">Unread</span>
                    </>
                  )}
                </p>
                <h3 className="mt-0.5 font-display text-sm sm:text-base font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-0.5 text-sm text-slate-600">{item.description}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default NotificationScreen;
