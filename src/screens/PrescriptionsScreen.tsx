import React, { useMemo, useState } from 'react';
import { Check, MapPin, Pill, Plus, RefreshCw, X } from 'lucide-react';
import { ScreenName } from '../types';
import { useCareData } from '../context/CareDataContext';

interface PrescriptionsScreenProps {
  onNavigate?: (screen: ScreenName) => void;
}

const PrescriptionsScreen: React.FC<PrescriptionsScreenProps> = ({ onNavigate }) => {
  const {
    useFirestore,
    prescriptions,
    savedHospitals,
    togglePrescriptionRefill,
    addPrescription,
    updatePrescriptionPharmacy,
  } = useCareData();

  const [filter, setFilter] = useState<'all' | 'requested'>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    dosage: '',
    schedule: '',
    prescriber: '',
    pharmacyName: savedHospitals[0]?.name || '',
    date: new Date().toISOString().slice(0, 10),
    refillsLeft: '',
  });

  const visibleItems = useMemo(() => {
    if (filter === 'requested') {
      return prescriptions.filter((p) => p.refillRequested);
    }
    return prescriptions;
  }, [filter, prescriptions]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    try {
      await addPrescription({
        name: form.name.trim(),
        dosage: form.dosage.trim(),
        schedule: form.schedule.trim(),
        prescriber: form.prescriber.trim(),
        pharmacyName: form.pharmacyName.trim(),
        date: form.date || new Date().toISOString().slice(0, 10),
        refillsLeft: Math.max(0, Number(form.refillsLeft) || 0),
      });
      setModalOpen(false);
      setForm({
        name: '',
        dosage: '',
        schedule: '',
        prescriber: '',
        pharmacyName: savedHospitals[0]?.name || '',
        date: new Date().toISOString().slice(0, 10),
        refillsLeft: '',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Prescriptions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{prescriptions.length}</span> active medications
            <span aria-hidden="true"> · </span>
            <span>{useFirestore ? 'Synced with Firebase' : 'Saved locally'}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('NearbyHospitalsScreen')}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Find Pharmacy</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Prescription</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 self-start w-fit rounded-xl bg-slate-200/70 p-1">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          All Medications
        </button>
        <button
          type="button"
          onClick={() => setFilter('requested')}
          className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
            filter === 'requested' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          Refill Requested
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
        {visibleItems.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            <p className="text-sm font-medium text-slate-700">
              {filter === 'requested'
                ? 'No refill requests yet.'
                : 'No prescriptions added yet.'}
            </p>
            {filter === 'requested' ? (
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="text-xs font-semibold text-[#2260FF] hover:underline cursor-pointer"
              >
                View all medications
              </button>
            ) : (
              <>
                <p className="text-xs text-slate-500">
                  Add your real prescriptions prescribed by your doctor to track schedules and
                  refills.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Prescription</span>
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="divide-y divide-slate-200/80">
            {visibleItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 sm:px-6"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                    <Pill className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-base font-semibold text-slate-900">
                        {item.name}
                      </h3>
                      <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                        {item.dosage}
                      </span>
                    </div>
                    {(item.schedule || item.prescriber) && (
                      <p className="mt-0.5 text-xs text-slate-600">
                        {[item.schedule, item.prescriber].filter(Boolean).join(' · ')}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-500">
                      Prescribed <span className="font-mono tabular-nums">{item.date}</span>
                      <span aria-hidden="true"> · </span>
                      <span className="font-mono tabular-nums">{item.refillsLeft}</span> refills
                      remaining
                      {item.pharmacyName && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{item.pharmacyName}</span>
                        </>
                      )}
                    </p>

                    {savedHospitals.length > 0 && (
                      <div className="mt-2">
                        <select
                          aria-label={`Assign pharmacy or hospital for ${item.name}`}
                          value={item.pharmacyName}
                          onChange={(e) => updatePrescriptionPharmacy(item.id, e.target.value)}
                          className="rounded-lg border border-slate-200 bg-[#F6F8FB] px-2.5 py-1 text-xs text-slate-700 outline-none focus:border-[#2260FF]"
                        >
                          <option value={item.pharmacyName}>{item.pharmacyName || 'Select facility'}</option>
                          {savedHospitals
                            .filter((h) => h.name !== item.pharmacyName)
                            .map((h) => (
                              <option key={h.placeId} value={h.name}>
                                {h.name}
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => togglePrescriptionRefill(item)}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    item.refillRequested
                      ? 'border border-emerald-200 bg-emerald-50 text-emerald-700'
                      : 'border border-slate-200 bg-white text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF]'
                  }`}
                >
                  {item.refillRequested ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Refill Requested</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Request Refill</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAdd}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Add Prescription
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <input
              required
              placeholder="Medication name (e.g., Lisinopril)"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Dosage (e.g., 10mg)"
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
              />
              <input
                type="number"
                min={0}
                max={99}
                placeholder="Refills left"
                value={form.refillsLeft}
                onChange={(e) => setForm({ ...form, refillsLeft: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm outline-none focus:border-[#2260FF]"
              />
            </div>
            <input
              placeholder="Schedule (e.g., Once daily in morning)"
              value={form.schedule}
              onChange={(e) => setForm({ ...form, schedule: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              placeholder="Prescribing clinician"
              value={form.prescriber}
              onChange={(e) => setForm({ ...form, prescriber: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <input
              placeholder="Fulfillment pharmacy or hospital"
              value={form.pharmacyName}
              onChange={(e) => setForm({ ...form, pharmacyName: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] rounded-xl bg-[#2260FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Prescription'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default PrescriptionsScreen;
