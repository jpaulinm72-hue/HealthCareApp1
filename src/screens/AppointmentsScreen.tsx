import React, { useEffect, useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, Search, Trash2, X } from 'lucide-react';
import { AppointmentPrefill, ScreenName } from '../types';
import { useFirebase } from '../context/FirebaseContext';
import { useCareData } from '../context/CareDataContext';
import { loginWithGoogle } from '../services/authService';

interface AppointmentsScreenProps {
  prefill?: AppointmentPrefill | null;
  onClearPrefill?: () => void;
  onNavigate?: (screen: ScreenName) => void;
}

const AppointmentsScreen: React.FC<AppointmentsScreenProps> = ({
  prefill,
  onClearPrefill,
  onNavigate,
}) => {
  const { authReady } = useFirebase();
  const {
    useFirestore,
    appointments,
    savedHospitals,
    saveAppointment,
    removeAppointment,
  } = useCareData();

  const [visible, setVisible] = useState(false);
  const [form, setForm] = useState({
    title: '',
    date: '',
    time: '',
    hospitalName: '',
    hospitalAddress: '',
    hospitalPlaceId: '',
    doctorName: '',
    notes: '',
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!prefill) return;
    setForm({
      title: prefill.title || (prefill.hospitalName ? `Visit at ${prefill.hospitalName}` : ''),
      date: '',
      time: '',
      hospitalName: prefill.hospitalName || '',
      hospitalAddress: prefill.hospitalAddress || '',
      hospitalPlaceId: prefill.hospitalPlaceId || '',
      doctorName: prefill.doctorName || '',
      notes: prefill.notes || '',
    });
    setVisible(true);
    onClearPrefill?.();
  }, [prefill, onClearPrefill]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = q
      ? appointments.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.date.toLowerCase().includes(q) ||
            a.time.toLowerCase().includes(q) ||
            (a.hospitalName || '').toLowerCase().includes(q) ||
            (a.doctorName || '').toLowerCase().includes(q)
        )
      : appointments;
    return [...list].sort((a, b) => a.date.localeCompare(b.date));
  }, [appointments, searchQuery]);

  const hideDialog = () => {
    setForm({
      title: '',
      date: '',
      time: '',
      hospitalName: '',
      hospitalAddress: '',
      hospitalPlaceId: '',
      doctorName: '',
      notes: '',
    });
    setError('');
    setVisible(false);
  };

  const handleSelectSavedHospital = (placeId: string) => {
    if (!placeId) {
      setForm((prev) => ({
        ...prev,
        hospitalPlaceId: '',
        hospitalName: '',
        hospitalAddress: '',
      }));
      return;
    }
    const found = savedHospitals.find((h) => h.placeId === placeId);
    if (found) {
      setForm((prev) => ({
        ...prev,
        hospitalPlaceId: found.placeId,
        hospitalName: found.name,
        hospitalAddress: found.address,
      }));
    }
  };

  const addAppointment = async () => {
    const title = form.title.trim().slice(0, 160);
    const date = form.date.trim().slice(0, 32);
    const time = form.time.trim().slice(0, 32);

    if (!title || !date || !time) {
      setError('Please fill in appointment title, date, and time.');
      return;
    }

    setSaving(true);
    try {
      await saveAppointment({
        title,
        date,
        time,
        hospitalName: form.hospitalName.trim() || undefined,
        hospitalAddress: form.hospitalAddress.trim() || undefined,
        hospitalPlaceId: form.hospitalPlaceId.trim() || undefined,
        doctorName: form.doctorName.trim() || undefined,
        notes: form.notes.trim() || undefined,
      });
      hideDialog();
    } catch {
      setError('Could not save appointment. Please verify your connection and try again.');
    } finally {
      setSaving(false);
    }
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

        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('NearbyHospitalsScreen')}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors whitespace-nowrap cursor-pointer"
            >
              <MapPin className="h-4 w-4" />
              <span>Pick Real Hospital</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setVisible(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2260FF] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#1a4fd6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Schedule Appointment</span>
          </button>
        </div>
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
              placeholder="Filter by hospital, doctor, visit, or date..."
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
                ? 'Schedule a clinical visit manually or book directly from Nearby Hospitals.'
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
                className="flex items-start sm:items-center justify-between gap-4 px-4 py-4 sm:px-6 transition-colors hover:bg-slate-50/70"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                    <Calendar className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm sm:text-base font-semibold text-slate-900">
                      {item.title}
                    </p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{item.date}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {item.time}
                      </span>
                      {item.doctorName && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{item.doctorName}</span>
                        </>
                      )}
                    </p>
                    {(item.hospitalName || item.hospitalAddress) && (
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2260FF]" />
                        <span className="truncate">
                          {[item.hospitalName, item.hospitalAddress].filter(Boolean).join(' · ')}
                        </span>
                      </p>
                    )}
                    {item.notes && (
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.notes}</p>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeAppointment(item.id)}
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
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto">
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
                  Visit Title or Consultation Reason
                </label>
                <input
                  type="text"
                  maxLength={160}
                  placeholder="e.g., Cardiology Follow-up"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    maxLength={32}
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Time</label>
                  <input
                    type="time"
                    maxLength={32}
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm tabular-nums text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
              </div>

              {savedHospitals.length > 0 && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Select Saved Real Hospital (Optional)
                  </label>
                  <select
                    value={form.hospitalPlaceId}
                    onChange={(e) => handleSelectSavedHospital(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                  >
                    <option value="">Enter hospital / clinic manually</option>
                    {savedHospitals.map((h) => (
                      <option key={h.placeId} value={h.placeId}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Hospital / Clinic Name
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    placeholder="e.g., UCSF Medical Center"
                    value={form.hospitalName}
                    onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Clinician (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    placeholder="e.g., Dr. John Smith"
                    value={form.doctorName}
                    onChange={(e) => setForm({ ...form, doctorName: e.target.value })}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Facility Address (Optional)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  placeholder="Street address or clinic suite"
                  value={form.hospitalAddress}
                  onChange={(e) => setForm({ ...form, hospitalAddress: e.target.value })}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Visit Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  maxLength={500}
                  placeholder="Bring recent lab panel or symptom notes..."
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-[#2260FF]"
                />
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
