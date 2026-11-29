import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, Plus, Search, Trash2, X } from 'lucide-react';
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
  const [searchQuery, setSearchQuery] = useState('');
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

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? appointments.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.date.toLowerCase().includes(q) ||
            a.time.toLowerCase().includes(q)
        )
      : appointments;
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [appointments, searchQuery]);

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
      setError('Please fill in appointment title, date, and time.');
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
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Appointments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{appointments.length}</span> scheduled{' '}
            {appointments.length === 1 ? 'visit' : 'visits'}
            <span aria-hidden="true"> · </span>
            <span>{useFirestore ? 'Synced with Firebase' : 'Saved locally'}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setVisible(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Schedule Appointment</span>
        </button>
      </div>

      {authReady && !useFirestore && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-[#2260FF]/20 bg-[#EFF4FF] px-4 py-3 text-sm text-slate-700">
          <span>Sign in with Google to sync your appointments securely to Firebase.</span>
          <button
            type="button"
            onClick={() => loginWithGoogle().catch(() => {})}
            className="min-h-[40px] self-start sm:self-auto rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In
          </button>
        </div>
      )}

      {/* Search Bar & Appointment List */}
      <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
        <div className="border-b border-slate-200/80 px-4 py-3 sm:px-6">
          <div className="relative max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by doctor, visit, or date..."
              aria-label="Filter appointments"
              className="min-h-[40px] w-full rounded-xl border border-slate-200 bg-[#F6F8FB] pl-9 pr-3 text-sm text-slate-900 placeholder-slate-400 outline-none focus:border-[#2260FF] focus:bg-white"
            />
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF4FF] text-[#2260FF] mb-3">
              <Calendar className="h-6 w-6" />
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              {appointments.length === 0 ? 'No appointments yet' : 'No matching appointments'}
            </h3>
            <p className="mt-1 max-w-xs text-sm text-slate-500">
              {appointments.length === 0
                ? 'Schedule your next consultation, checkup, or follow-up visit.'
                : 'Try adjusting your search query or schedule a new appointment.'}
            </p>
            {appointments.length === 0 && (
              <button
                type="button"
                onClick={() => setVisible(true)}
                className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Add First Appointment</span>
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80">
            {filteredAppointments.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 transition-colors hover:bg-slate-50/70"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm sm:text-base font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.time}
                      </span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => deleteAppointment(item.id)}
                  aria-label={`Delete ${item.title}`}
                  className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Appointment Modal */}
      {visible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Schedule Appointment
              </h3>
              <button
                type="button"
                onClick={hideDialog}
                aria-label="Close modal"
                className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Visit Title or Doctor
                </label>
                <input
                  type="text"
                  maxLength={160}
                  placeholder="e.g., Cardiology Follow-up with Dr. Smith"
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    maxLength={32}
                    value={newAppointment.date}
                    onChange={(e) =>
                      setNewAppointment({ ...newAppointment, date: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    maxLength={32}
                    value={newAppointment.time}
                    onChange={(e) =>
                      setNewAppointment({ ...newAppointment, time: e.target.value })
                    }
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={hideDialog}
                className="min-h-[44px] rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={addAppointment}
                className="min-h-[44px] rounded-xl bg-[#2260FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Appointment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentsScreen;
