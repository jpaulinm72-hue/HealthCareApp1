import React from 'react';
import { BellRing } from 'lucide-react';

const notifications = [
  {
    id: '1',
    title: 'Appointment Reminder',
    description: 'You have an appointment with Dr. Smith at 10:00 AM tomorrow.',
  },
  {
    id: '2',
    title: 'Lab Results Ready',
    description: 'Your lab results are ready for viewing.',
  },
  {
    id: '3',
    title: 'Health Tip',
    description: 'Drink at least 8 glasses of water today for better hydration.',
  },
  {
    id: '4',
    title: 'Insurance Update',
    description: 'Your insurance policy has been updated successfully.',
  },
];

const NotificationScreen: React.FC = () => {
  return (
    <div className="flex-1 bg-[#F8F9FA] p-5">
      <h2 className="mb-5 text-2xl font-bold text-gray-900">Notifications</h2>
      <div className="divide-y divide-gray-200 rounded-xl bg-white shadow-sm">
        {notifications.map((item) => (
          <div key={item.id} className="flex items-start gap-3.5 p-4">
            <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-[#2260FF]" />
            <div>
              <h3 className="text-sm font-semibold text-gray-900">{item.title}</h3>
              <p className="text-xs text-gray-600 mt-0.5">{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default NotificationScreen;
