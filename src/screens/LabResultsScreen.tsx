import React, { useState } from 'react';
import { Activity, CheckCircle2, ChevronDown, ChevronUp, MapPin, Plus, X } from 'lucide-react';
import { useCareData } from '../context/CareDataContext';

const LabResultsScreen: React.FC = () => {
  const { useFirestore, labResults, savedHospitals, addLabResult } = useCareData();
  const [expandedId, setExpandedId] = useState<string | null>(labResults[0]?.id || null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    test: '',
    result: '',
    date: new Date().toISOString().slice(0, 10),
    clinician: '',
    facilityName: savedHospitals[0]?.name || '',
    reference: '',
    notes: '',
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.test.trim()) return;
    setSaving(true);
    try {
      await addLabResult({
        test: form.test.trim(),
        result: form.result.trim() || 'Recorded',
        date: form.date || new Date().toISOString().slice(0, 10),
        clinician: form.clinician.trim(),
        facilityName: form.facilityName.trim(),
        reference: form.reference.trim(),
        notes: form.notes.trim(),
      });
      setModalOpen(false);
      setForm({
        test: '',
        result: '',
        date: new Date().toISOString().slice(0, 10),
        clinician: '',
        facilityName: savedHospitals[0]?.name || '',
        reference: '',
        notes: '',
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
            Lab Results
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            <span className="font-mono tabular-nums">{labResults.length}</span> diagnostic reports
            reviewed
            <span aria-hidden="true"> · </span>
            <span>{useFirestore ? 'Synced with Firebase' : 'Saved locally'}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] transition-colors self-start sm:self-auto cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Add Lab Report</span>
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white divide-y divide-slate-200/80 overflow-hidden">
        {labResults.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            <p className="text-sm font-medium text-slate-700">No lab results recorded yet.</p>
            <p className="text-xs text-slate-500">
              Add your real lab reports and imaging results as you receive them from your hospital
              or clinic.
            </p>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#2260FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1a4fd6] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Lab Report</span>
            </button>
          </div>
        ) : (
          labResults.map((item) => {
            const isExpanded = expandedId === item.id;
            return (
              <div key={item.id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isExpanded ? null : item.id)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 sm:px-6 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EFF4FF] text-[#2260FF]">
                      <Activity className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-display text-base font-semibold text-slate-900">
                        {item.test}
                      </h3>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {item.result}
                        </span>
                        {item.date && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{item.date}</span>
                          </>
                        )}
                        {item.clinician && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.clinician}</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {isExpanded ? (
                    <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" />
                  ) : (
                    <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                  )}
                </button>

                {isExpanded && (
                  <div className="border-t border-slate-100 bg-[#FAFBFD] px-5 py-4 sm:px-6 pl-[74px] space-y-1.5">
                    {item.facilityName && (
                      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                        <MapPin className="h-3.5 w-3.5 text-[#2260FF]" />
                        <span>{item.facilityName}</span>
                      </p>
                    )}
                    {item.reference && (
                      <p className="font-mono text-xs text-slate-600 tabular-nums">
                        {item.reference}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-sm leading-relaxed text-slate-700">{item.notes}</p>
                    )}
                    {!item.facilityName && !item.reference && !item.notes && (
                      <p className="text-xs text-slate-500">No additional notes recorded.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })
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
                Add Lab Result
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
              placeholder="Test name (e.g., Lipid Panel)"
              value={form.test}
              onChange={(e) => setForm({ ...form, test: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                placeholder="Result summary (e.g., Normal)"
                value={form.result}
                onChange={(e) => setForm({ ...form, result: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
              />
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm outline-none focus:border-[#2260FF]"
              />
            </div>
            <input
              placeholder="Ordering clinician"
              value={form.clinician}
              onChange={(e) => setForm({ ...form, clinician: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            {savedHospitals.length > 0 ? (
              <select
                value={form.facilityName}
                onChange={(e) => setForm({ ...form, facilityName: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
              >
                <option value="">Select diagnostic hospital / lab</option>
                {savedHospitals.map((h) => (
                  <option key={h.placeId} value={h.name}>
                    {h.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                placeholder="Hospital or diagnostic center"
                value={form.facilityName}
                onChange={(e) => setForm({ ...form, facilityName: e.target.value })}
                className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
              />
            )}
            <input
              placeholder="Reference values (e.g., LDL 92 · HDL 58)"
              value={form.reference}
              onChange={(e) => setForm({ ...form, reference: e.target.value })}
              className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
            />
            <textarea
              rows={2}
              placeholder="Clinical summary notes"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-[#2260FF]"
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
                {saving ? 'Saving...' : 'Save Lab Report'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default LabResultsScreen;
