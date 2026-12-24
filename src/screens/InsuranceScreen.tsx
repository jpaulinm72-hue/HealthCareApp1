import React, { useEffect, useState } from 'react';
import { Check, Copy, Pencil, ShieldCheck, X } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { useCareData } from '../context/CareDataContext';

const InsuranceScreen: React.FC = () => {
  const { user } = useFirebase();
  const { useFirestore, insurance, savedHospitals, saveInsurancePolicy } = useCareData();
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(insurance);

  useEffect(() => {
    setDraft(insurance);
  }, [insurance]);

  const handleCopyPolicy = async () => {
    try {
      await navigator.clipboard.writeText(insurance.policyNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.provider.trim() || !draft.policyNumber.trim()) return;
    setSaving(true);
    try {
      await saveInsurancePolicy(draft);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const hasPolicy = Boolean(insurance.provider.trim() || insurance.policyNumber.trim());

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Insurance Coverage
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Digital member identification and active coverage ·{' '}
            {useFirestore ? 'Synced with Firebase' : 'Saved locally'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors self-start sm:self-auto cursor-pointer"
        >
          {editing ? <X className="h-4 w-4" /> : <Pencil className="h-4 w-4" />}
          <span>{editing ? 'Cancel Edit' : hasPolicy ? 'Edit Policy' : 'Add Policy'}</span>
        </button>
      </div>

      {!hasPolicy && !editing ? (
        <div className="rounded-2xl border border-slate-200/90 bg-white p-10 text-center space-y-3">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EFF4FF] text-[#2260FF]">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h3 className="font-display text-lg font-semibold text-slate-900">
            No insurance policy added yet
          </h3>
          <p className="mx-auto max-w-md text-sm text-slate-500">
            Enter your real health insurance details so your digital member card is ready when you
            check in at a hospital or clinic.
          </p>
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#2260FF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1a4fd6] transition-colors cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
            <span>Add Insurance Policy</span>
          </button>
        </div>
      ) : (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Digital Member Card */}
        <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#132968] via-[#1C45B8] to-[#2260FF] p-6 sm:p-7 text-white shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-200">{insurance.planName || 'Health Plan'}</p>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">
                {insurance.provider || 'Not specified'}
              </h3>
            </div>
            <ShieldCheck className="h-7 w-7 text-blue-200 shrink-0" />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="text-[11px] text-blue-200">Member Name</p>
              <p className="mt-0.5 text-sm font-semibold truncate">
                {insurance.memberName || user?.displayName || '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Policy Number</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                {insurance.policyNumber || '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Group ID</p>
              <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                {insurance.groupNumber || '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Valid Until</p>
              <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                {insurance.validUntil || '—'}
              </p>
            </div>
          </div>
        </div>

        {/* Policy Details or Edit Form */}
        {editing ? (
          <form
            onSubmit={handleSave}
            className="lg:col-span-6 rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3.5"
          >
            <h3 className="font-display text-base font-semibold text-slate-900">
              Update Coverage Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Provider</label>
                <input
                  required
                  value={draft.provider}
                  onChange={(e) => setDraft({ ...draft, provider: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Plan Name</label>
                <input
                  value={draft.planName}
                  onChange={(e) => setDraft({ ...draft, planName: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Policy Number
                </label>
                <input
                  required
                  value={draft.policyNumber}
                  onChange={(e) => setDraft({ ...draft, policyNumber: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 font-mono text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Group ID</label>
                <input
                  value={draft.groupNumber}
                  onChange={(e) => setDraft({ ...draft, groupNumber: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 font-mono text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Member Name</label>
                <input
                  value={draft.memberName}
                  onChange={(e) => setDraft({ ...draft, memberName: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Valid Until</label>
                <input
                  type="date"
                  value={draft.validUntil}
                  onChange={(e) => setDraft({ ...draft, validUntil: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 font-mono text-sm outline-none focus:border-[#2260FF]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                In-Network / Preferred Hospital
              </label>
              {savedHospitals.length > 0 ? (
                <select
                  value={draft.preferredHospital}
                  onChange={(e) => setDraft({ ...draft, preferredHospital: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#2260FF]"
                >
                  <option value="">None selected</option>
                  {savedHospitals.map((h) => (
                    <option key={h.placeId} value={h.name}>
                      {h.name}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  placeholder="Preferred hospital (save hospitals on map to choose from list)"
                  value={draft.preferredHospital}
                  onChange={(e) => setDraft({ ...draft, preferredHospital: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-[#2260FF]"
                />
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="min-h-[42px] rounded-xl bg-[#2260FF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1a4fd6] disabled:opacity-60 cursor-pointer"
              >
                {saving ? 'Saving...' : 'Save Policy'}
              </button>
            </div>
          </form>
        ) : (
          <div className="lg:col-span-6 rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200/80 px-5 py-4">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Policy Information
              </h3>
              <button
                type="button"
                onClick={handleCopyPolicy}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#2260FF] hover:text-[#2260FF] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Policy ID</span>
                  </>
                )}
              </button>
            </div>

            <dl className="divide-y divide-slate-200/80 text-sm">
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Provider</dt>
                <dd className="font-medium text-slate-900">{insurance.provider}</dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Policy Number</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {insurance.policyNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Group Number</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {insurance.groupNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Valid Until</dt>
                <dd className="font-mono font-medium text-slate-900 tabular-nums">
                  {insurance.validUntil || '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Preferred Hospital</dt>
                <dd className="font-medium text-slate-900 truncate max-w-[220px]">
                  {insurance.preferredHospital || 'Not assigned'}
                </dd>
              </div>
              <div className="flex items-center justify-between px-5 py-3.5">
                <dt className="text-slate-500">Coverage Status</dt>
                <dd
                  className={`font-medium ${
                    insurance.validUntil && insurance.validUntil < new Date().toISOString().slice(0, 10)
                      ? 'text-red-600'
                      : 'text-emerald-700'
                  }`}
                >
                  {insurance.validUntil
                    ? insurance.validUntil < new Date().toISOString().slice(0, 10)
                      ? 'Expired'
                      : 'Active'
                    : 'Recorded'}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
      )}
    </div>
  );
};

export default InsuranceScreen;
