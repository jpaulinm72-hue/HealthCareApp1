import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Appointment } from '../types';

const STORAGE_KEY = 'drgpt_appointments';

const AppointmentsScreen: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [visible, setVisible] = useState(false);
  const [newAppointment, setNewAppointment] = useState({ title: '', date: '', time: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments]);

  const hideDialog = () => {
    setNewAppointment({ title: '', date: '', time: '' });
    setError('');
    setVisible(false);
  };

  const addAppointment = () => {
    if (!newAppointment.title.trim() || !newAppointment.date.trim() || !newAppointment.time.trim()) {
      setError('Please fill all fields');
      return;
    }

    setAppointments((prev) => [
      ...prev,
      { id: Date.now().toString(), ...newAppointment },
    ]);
    hideDialog();
  };

  const deleteAppointment = (id: string) => {
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F5F5F5] p-5">
      <h2 className="mb-5 text-center text-2xl font-bold text-[#2260FF]">Appointments</h2>

      <div className="flex-1 space-y-2.5 overflow-y-auto">
        {appointments.length === 0 ? (
          <p className="mt-5 text-center text-sm text-gray-400">
            No appointments yet. Add one!
          </p>
        ) : (
          appointments.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between rounded-[10px] bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-bold text-[#333]">{item.title}</p>
                <p className="text-sm text-[#666]">{`${item.date} at ${item.time}`}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteAppointment(item.id)}
                aria-label="Delete appointment"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FFCDD2] text-red-700 hover:bg-red-200 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>

      <button
        type="button"
        onClick={() => setVisible(true)}
        className="mt-5 w-full rounded-full bg-[#2260FF] py-3 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
      >
        Add Appointment
      </button>

      {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Add Appointment</h3>
            {error && <p className="mb-2 text-xs text-red-600">{error}</p>}

            <input
              type="text"
              placeholder="Title"
              value={newAppointment.title}
              onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
              className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              type="text"
              placeholder="Date (e.g., 2024-11-30)"
              value={newAppointment.date}
              onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
              className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              type="text"
              placeholder="Time (e.g., 14:30)"
              value={newAppointment.time}
              onChange={(e) => setNewAppointment({ ...newAppointment, time: e.target.value })}
              className="mb-4 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
            />

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={hideDialog}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={addAppointment}
                className="rounded-lg bg-[#2260FF] px-4 py-2 text-sm font-medium text-white hover:bg-[#1a4fd6] cursor-pointer"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsScreen;
