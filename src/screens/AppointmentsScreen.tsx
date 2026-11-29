import React, { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { Appointment } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { loginWithGoogle } from '../services/authService';

const STORAGE_KEY = 'drgpt_appointments';

const AppointmentsScreen: React.FC = () => {
  const { user, authReady, ensureUserProfile } = useFirebase();
  const useFirestore = Boolean(authReady && user && user.emailVerified);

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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!useFirestore || !user) return;
    const appointmentsPath = `users/${user.uid}/appointments`;
    const q = query(
      collection(db, 'users', user.uid, 'appointments'),
      where('ownerId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: Appointment[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            date: String(data.date || ''),
            time: String(data.time || ''),
          };
        });
        setAppointments(docs);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, appointmentsPath);
      }
    );

    return () => unsubscribe();
  }, [useFirestore, user]);

  useEffect(() => {
    if (useFirestore) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch {
      // ignore
    }
  }, [appointments, useFirestore]);

  const hideDialog = () => {
    setNewAppointment({ title: '', date: '', time: '' });
    setError('');
    setVisible(false);
  };

  const addAppointment = async () => {
    const title = newAppointment.title.trim().slice(0, 160);
    const date = newAppointment.date.trim().slice(0, 32);
    const time = newAppointment.time.trim().slice(0, 32);

    if (!title || !date || !time) {
      setError('Please fill all fields');
      return;
    }

    const id = `apt_${Date.now()}`;

    if (useFirestore && user) {
      setSaving(true);
      const docPath = `users/${user.uid}/appointments/${id}`;
      try {
        await ensureUserProfile(user);
        await setDoc(doc(db, 'users', user.uid, 'appointments', id), {
          ownerId: user.uid,
          title,
          date,
          time,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        hideDialog();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, docPath);
      } finally {
        setSaving(false);
      }
      return;
    }

    setAppointments((prev) => [...prev, { id, title, date, time }]);
    hideDialog();
  };

  const deleteAppointment = async (id: string) => {
    if (useFirestore && user) {
      const docPath = `users/${user.uid}/appointments/${id}`;
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'appointments', id));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, docPath);
      }
      return;
    }

    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  return (
    <div className="flex flex-1 flex-col bg-[#F5F5F5] p-5">
      <h2 className="mb-3 text-center text-2xl font-bold text-[#2260FF]">Appointments</h2>

      {authReady && !useFirestore && (
        <div className="mb-4 flex items-center justify-between rounded-xl bg-blue-50 border border-blue-200 px-3.5 py-2.5 text-xs text-[#2260FF]">
          <span>Sign in to sync appointments to Firebase</span>
          <button
            type="button"
            onClick={() => loginWithGoogle().catch(() => {})}
            className="ml-2 shrink-0 rounded-full bg-[#2260FF] px-3 py-1 font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
          >
            Sign In
          </button>
        </div>
      )}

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
              maxLength={160}
              placeholder="Title"
              value={newAppointment.title}
              onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
              className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              type="text"
              maxLength={32}
              placeholder="Date (e.g., 2024-11-30)"
              value={newAppointment.date}
              onChange={(e) => setNewAppointment({ ...newAppointment, date: e.target.value })}
              className="mb-3 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              type="text"
              maxLength={32}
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
                disabled={saving}
                onClick={addAppointment}
                className="rounded-lg bg-[#2260FF] px-4 py-2 text-sm font-medium text-white hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsScreen;
