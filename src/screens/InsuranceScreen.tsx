import React, { useState } from 'react';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';

const insuranceDetails = {
  provider: 'HealthSecure',
  planName: 'Comprehensive Care PPO',
  policyNumber: 'HS123456789',
  groupNumber: 'GRP-4820',
  validUntil: '2025-12-31',
};

const InsuranceScreen: React.FC = () => {
  const { user } = useFirebase();
  const [copied, setCopied] = useState(false);

  const handleCopyPolicy = async () => {
    try {
      await navigator.clipboard.writeText(insuranceDetails.policyNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted frames
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Insurance Coverage
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Digital member identification and active coverage summary
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Digital Member Card */}
        <div className="lg:col-span-6 rounded-2xl bg-gradient-to-br from-[#132968] via-[#1C45B8] to-[#2260FF] p-6 sm:p-7 text-white shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-200">{insuranceDetails.planName}</p>
              <h3 className="mt-1 font-display text-2xl font-bold tracking-tight">
                {insuranceDetails.provider}
              </h3>
            </div>
            <ShieldCheck className="h-7 w-7 text-blue-200 shrink-0" />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-5">
            <div>
              <p className="text-[11px] text-blue-200">Member Name</p>
              <p className="mt-0.5 text-sm font-semibold truncate">
                {user?.displayName || 'Jane Doe'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Policy Number</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums">
                {insuranceDetails.policyNumber}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Group ID</p>
              <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                {insuranceDetails.groupNumber}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-blue-200">Valid Until</p>
              <p className="mt-0.5 font-mono text-sm font-medium tabular-nums">
                {insuranceDetails.validUntil}
              </p>
            </div>
          </div>
        </div>

        {/* Policy Details Table */}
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
              <dd className="font-medium text-slate-900">{insuranceDetails.provider}</dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <dt className="text-slate-500">Policy Number</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {insuranceDetails.policyNumber}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <dt className="text-slate-500">Group Number</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {insuranceDetails.groupNumber}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <dt className="text-slate-500">Valid Until</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums">
                {insuranceDetails.validUntil}
              </dd>
            </div>
            <div className="flex items-center justify-between px-5 py-3.5">
              <dt className="text-slate-500">Coverage Status</dt>
              <dd className="font-medium text-emerald-700">Active</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};

export default InsuranceScreen;
